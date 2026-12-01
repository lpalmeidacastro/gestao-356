# Lançamento dividido + conferência do pedido pela loja (design)

Data: 01/12/2026 · App 356 Gestão (v41) · Pedido do dono (Luiz Paulo), decidido em conversa.

São duas partes independentes, feitas nesta ordem: **Parte 1** (lançamento dividido) e **Parte 2** (conferência do pedido pelo WhatsApp).

---

## Parte 1 · Lançamento dividido entre subsetores e categorias

### Por quê
Uma mesma nota (ex.: compra no mercado) tem itens de áreas diferentes: bebidas, cozinha, material de limpeza. Hoje o lançamento vai para um subsetor e uma categoria só, e os relatórios ficam errados. O dono quer dividir a nota em partes, cada uma no seu lugar, com a soma igual ao total.

### O que o dono decidiu
- **Empresa:** cada parte tem **subsetor + categoria + valor**.
- **Pessoal:** também divide, **só por categoria** (Pessoal não tem subsetor).
- A soma das partes tem que dar **exatamente** o valor total; sem isso não salva.
- Abordagem **A**: **um lançamento só, com as partes dentro** (não vários lançamentos ligados).

### Como funciona para quem usa
- O formulário de gasto (Empresa, Pessoal, ícone "Lançar" e o "Novo lançamento" do painel) continua igual, com um botão **"Dividir entre setores"** (no Pessoal: **"Dividir entre categorias"**).
- Ao tocar, aparecem linhas **Subsetor · Categoria · Valor** (Pessoal: **Categoria · Valor**) e "+ Outra parte"; mínimo 2 partes, máximo 10; cada parte com "remover".
- Abaixo, a conta ao vivo: "Divididos R$ X de R$ Y · faltam R$ Z" / "Soma confere"; o botão Salvar só grava com a soma exata (centavos).
- "Desfazer divisão" volta ao lançamento simples (usa o subsetor/categoria da 1ª parte).
- Data, descrição, forma de pagamento, fornecedor, juros, foto/anexos são do **lançamento inteiro**.
- Se alguma parte for do subsetor **Fornecedores**, o fornecedor é obrigatório (mesma regra de hoje).
- O subsetor "Pessoal" (atalho do painel) **não** pode ser parte de uma divisão da empresa (o Pessoal nunca se mistura com a empresa).
- Pagamento de pedido (`pagForn`) não se divide.

### Onde aparece
- **Lista "Todos" da Empresa / lista do Pessoal:** uma linha, valor total, com a marca "dividido em N" (e no detalhe da linha as partes).
- **Filtro de um subsetor (ex.: Bebidas):** o lançamento aparece com **o valor da parte daquele subsetor** e o aviso "parte de R$ total". Se o lançamento tiver duas partes no mesmo subsetor, mostra a soma delas.
- **Cartões do mês, painel (gasto por subsetor, % dos gastos, gastos por semana), Relatórios (por subsetor, por categoria, por fornecedor, linha por dia/mês, tabela), análise do Pessoal, PDFs:** cada parte conta no seu subsetor e categoria; o total do mês não muda (nada em dobro).
- **Análise por fornecedor:** o fornecedor do lançamento leva o valor de todas as partes.
- **Juros:** continuam do lançamento inteiro (quadro "Juros pagos no mês" igual a hoje).
- **Busca:** acha o lançamento inteiro (valor total).
- **Editar** abre o lançamento com as partes; **apagar** apaga o lançamento todo. Editar não muda a posição na lista (regra de 26/11).

### Dados
- Campo novo opcional `partes`: Empresa `[{ setor, categoria, valor }]`, Pessoal `[{ categoria, valor }]`. Só existe quando há 2+ partes.
- `setor` e `categoria` do topo continuam preenchidos com os da **parte de maior valor** (compatibilidade: versões antigas do app, backup, busca, avisos). `valor` = total.
- Lançamentos antigos não mudam (sem `partes` = uma parte só).
- Uma função única `partesDe(l)` devolve sempre a lista de partes (`[{setor, categoria, valor}]`), e **todo** lugar que soma por subsetor ou categoria passa a usar ela (hoje ~26 leituras de `setor`).
- Regras do banco: sem mudança (o `valor` total continua validado; as partes são validadas pelo app: valor > 0, soma = total, até 10 partes).

### Fora desta parte
- Dividir boletos, contas agendadas e pagamentos de pedido.
- Dividir por porcentagem (só valor em R$).

---

## Parte 2 · Conferência do pedido pelo funcionário da loja (WhatsApp)

### Por quê
Quem recebe a mercadoria na loja é um funcionário. O dono quer mandar o pedido para a loja pelo WhatsApp, o funcionário confere item por item e o resultado aparece no app do dono, que aprova antes de mexer no saldo.

### O que o dono decidiu
- Quem confere são **funcionários sem conta no app**.
- A tela **pede o nome de quem está conferindo**; o nome fica gravado.
- Por item: **OK**, **Não veio**, **Quantidade diferente** (quanto veio), **Tipo diferente** (o que veio) e uma **observação**; observação geral também.
- A conferência **chega ao vivo** no app e **fica esperando aprovação**; só ao aprovar ela muda o pedido e o saldo.
- Abordagem **A**: **link secreto + regra do banco só para a ficha de conferência** (sem conta, sem servidor).

### Fluxo
1. No pedido (aba Pedidos), botão **"Enviar para a loja"**. O app cria a ficha de conferência e abre o WhatsApp com o texto pronto (fornecedor, data, produtos e quantidades, e o link). O dono escolhe o contato/grupo da loja. Também há "Copiar link".
2. O funcionário abre o link (no navegador do celular ou dentro do WhatsApp). Tela simples, **sem login, sem preços**: nome do fornecedor, data do pedido, campo **"Seu nome"** (obrigatório) e a lista de produtos com quantidade pedida e as 4 opções + observação por item; observação geral; botão **"Enviar conferência"** (pede confirmação; avisa se algum item ficou sem marcar).
3. Depois de enviada, a tela mostra "Conferência enviada, obrigado" e o link **não aceita mais mudanças**.
4. No app do dono, o pedido ganha o selo **"Conferência recebida"** (nome, data e hora) assim que chega (atualização ao vivo enquanto o app está aberto; ao abrir o app, aparece).
5. O dono toca em **"Ver conferência"**: janela com cada produto, o que foi pedido e o que o funcionário marcou, já preenchendo a conferência de entrega de hoje (visto + "chegou"): OK → chegou = pedido; Não veio → 0; Qtd diferente → a quantidade informada; Tipo diferente → 0 e a descrição do que veio, com campos para o dono informar **quantidade e preço** do que veio, se quiser que conte. O dono pode ajustar qualquer linha e a data da entrega.
6. **"Aplicar conferência"** grava a entrega no pedido (como a conferência de hoje: selo, valor do que chegou, diferença no saldo) e marca a ficha como aplicada. **"Descartar"** marca a ficha como descartada sem mexer no pedido.
7. Um pedido pode ter um link novo (ex.: o funcionário errou); o link anterior em aberto é cancelado.

### Segurança (o que o link pode e não pode)
- A ficha fica numa coleção própria, fora da empresa: `conferencias/{código}`. O código tem 32+ caracteres aleatórios (gerados com `crypto.getRandomValues`), impossível de adivinhar.
- A ficha contém só: empresa, id do pedido, nome do fornecedor, data do pedido, lista de produtos (nome e quantidade, **sem preço**), validade, situação e a resposta.
- Sem login, com o código: **ler aquela ficha** e **preenchê-la uma vez** (situação `aberta` → `enviada`), **antes de vencer** (7 dias), mexendo só em `situacao` e `resposta`, com tamanhos limitados (nome até 60, observações até 500, quantidade de itens igual à da ficha). **Não** dá para listar fichas, criar, apagar, nem ler qualquer outra coisa do banco.
- Membros da empresa (Luiz, Eliana, gerente) criam fichas, listam as da empresa e mudam a situação para `aplicada`/`descartada`/`cancelada`. Ninguém apaga.
- O que o funcionário escreve é tratado como texto (nunca como código) ao aparecer no app.
- Antes de publicar as regras: testes novos no Diagnóstico rodados com a regra antiga (devem falhar) e com a nova (todos ok), incluindo: sem login não lista; não lê pedido; não preenche ficha vencida, já enviada ou com campos extras; não muda `pedidoId`.

### Dados
- `conferencias/{código}`: `empresaId`, `pedidoId`, `fornecedorNome`, `dataPedido`, `itens:[{ i, nome, qtd }]`, `criadoPorUid`, `criadoEm`, `expiraEmMs`, `situacao` (`aberta|enviada|aplicada|descartada|cancelada`), `resposta:{ nome, itens:[{ i, st:'ok'|'falta'|'qtd'|'tipo', qtd, tipo, obs }], obs, enviadoEmMs }`, `aplicadaPorUid`, `aplicadaEm`.
- Pedido ganha `confId` (ficha atual) e `confSituacao` (para o selo).
- Ao aplicar, a gravação do pedido passa pelo histórico (jornal) como toda edição. A ficha em si (fora da empresa) não entra no histórico; entra no backup diário (o backup lê o banco inteiro) e na cópia completa.

### Fora desta parte
- Aviso no celular quando a conferência chega (dá para fazer depois, aproveitando a função dos Lembretes).
- Número de WhatsApp da loja fixo no app (o dono escolhe o contato ao enviar).
- Foto da mercadoria na conferência.
- Conferência mexer no Estoque (continua fora, como hoje).

---

## Decisões que o Claude tomou (o dono pode mudar)
1. Divisão: mínimo 2, máximo 10 partes; valor em R$, sem porcentagem.
2. `setor`/`categoria` do topo = parte de maior valor (compatibilidade).
3. Na lista de um subsetor aparece só o valor daquela parte, com "parte de R$ total".
4. Link vale 7 dias; um link aberto por pedido; link novo cancela o anterior.
5. Quem pode aprovar a conferência: qualquer membro da empresa (Luiz, Eliana e o gerente), como já é com a conferência de entrega de hoje.
6. "Tipo diferente" entra como "não chegou" até o dono informar quantidade e preço na aprovação.
7. O WhatsApp abre para o dono escolher o contato (sem número fixo).

## Testes
- Parte 1: formulário (dividir, soma, desfazer, Fornecedores exige fornecedor, Pessoal sem subsetor), listas (Todos e filtro por subsetor), cartões do mês, relatórios por subsetor/categoria/fornecedor, painel, análise do Pessoal, PDF, editar sem mudar posição, lançamentos antigos iguais.
- Parte 2: criar ficha e texto do WhatsApp; tela do funcionário sem login (nome obrigatório, 4 opções, enviar uma vez, vencida, já enviada); chegada ao vivo no app; aplicar (pedido e saldo) e descartar; testes das regras no Diagnóstico.
- Suíte inteira verde, versão trocada, conferência ao vivo no site depois de publicar.
