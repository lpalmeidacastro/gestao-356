# Lançamento dividido + conferência do pedido pela loja · Plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** dividir um gasto (Empresa e Pessoal) em partes com subsetor/categoria próprios, e deixar um funcionário sem conta conferir um pedido por um link do WhatsApp, com aprovação do dono.

**Architecture:** tudo no `index.html` (JS puro) + `sw.js` (versão) + regras do Firestore. Parte 1: campo `partes` no lançamento e uma função `expandePartes` que transforma cada lançamento dividido em "partes virtuais" antes de qualquer soma por subsetor/categoria. Parte 2: coleção `conferencias/{código}` com regra própria (sem login, só aquela ficha), página do funcionário pela rota `?conferir=CÓDIGO`, e janela de aprovação que preenche a conferência de entrega que já existe.

**Tech Stack:** JS puro, Firebase compat 10.13.0, testes no Chrome sem tela (`testes/mock.js`, `build.py`, `lib.js`, `suite.sh`).

**Spec:** `docs/superpowers/specs/2026-12-01-divisao-e-conferencia-design.md`

## Global Constraints
- Toda gravação em `empresas/356/*` e `pessoal/356/*` passa pela camada de histórico (nada de `Rede.cru`).
- Pessoal nunca se mistura com a empresa; o gerente nunca vê o Pessoal.
- Divisão: 2 a 10 partes, cada valor > 0, soma == total em centavos (`Math.round(x*100)`).
- `setor`/`categoria` do topo = parte de maior valor (empate: a primeira).
- Juros só na 1ª parte virtual (as outras com `juros:0`), para o quadro de juros não dobrar.
- Ficha de conferência sem preços; código com 32+ caracteres de `crypto.getRandomValues` (alfabeto `[A-Za-z0-9]`); validade 7 dias; nome até 60; observações até 500.
- Trocar `VERSAO` (sw.js) e `APP_VERSAO` (index.html) juntos; `bash testes/versao.sh`.
- Kit visual do app (tokens existentes, sem animação nova); campos 16 px no celular; toque ≥ 44 px.

## Review Focus
1. Lançamento dividido com uma parte num subsetor **arquivado**: editar deve manter o subsetor e o relatório deve mostrar a parte nele.
2. Editar um lançamento dividido mudando o valor total sem mexer nas partes: deve recusar ("soma não confere"), nunca gravar partes que não fecham.
3. Contagem de "Lançamentos" no mês: o total do mês conta o lançamento uma vez; por subsetor conta 1 em cada subsetor que ele toca.
4. Ficha de conferência aberta no celular do funcionário depois de o dono gerar um link novo (cancelada): a tela diz "link cancelado", não grava.
5. Conferência com texto malicioso (`<img onerror>`) no nome/observação: aparece como texto no app do dono.

---

## Parte 1 · Lançamento dividido

### Task 1: funções de partes

**Files:** Modify `index.html` (perto de `porLancamento`/`msCriado`); Test: `testes/test_div.js` (novo, `// HOJE=2026-11-20`)

**Interfaces — Produces:**
- `partesDe(l) -> [{ setor, categoria, valor }]` (sem `partes`: `[{ setor:l.setor, categoria:l.categoria, valor:Number(l.valor)||0 }]`; Pessoal: `setor` fica `undefined`).
- `expandePartes(lista) -> lista` (cada lançamento com `partes` vira N itens `{ ...l, setor, categoria, valor, juros:(k===0 ? l.juros : 0), _parteDe:l.id, _total:l.valor, _nPartes:N }`; sem `partes` volta igual).
- `validaPartes(partes, total, pes) -> { erro } | { partes, topo:{ setor, categoria } }`.

- [ ] Teste `div: partesDe de lançamento simples` → 1 parte igual ao lançamento.
- [ ] Teste `div: expandePartes 500 = 200+180+120` → 3 itens, soma 500, juros só no 1º, `_parteDe` igual ao id.
- [ ] Teste `div: validaPartes recusa soma 499,99`, `recusa 1 parte`, `recusa 11 partes`, `recusa valor 0`, `aceita e devolve topo = maior parte`.
- [ ] Rodar `bash testes/suite.sh test_div` → FAIL (funções não existem).
- [ ] Implementar as 3 funções.
- [ ] Rodar → PASS. Commit.

### Task 2: formulário (Empresa, Pessoal, ícone Lançar, painel)

**Files:** Modify `index.html`: `formLanc`, `salvarLanc`, `formPes`, `salvarPes`, ações; CSS das linhas. Test: `testes/test_div.js`.

**Interfaces — Consumes:** Task 1. **Produces:** `partesEditorHTML(partes, pes) -> html`, `lerPartesForm(f, pes) -> [{setor?, categoria, valor}]` (valor já em número), ações `divLigar`, `divAdd`, `divDel`, `divDesfazer`; recalcular a soma no `input` do formulário (`divSoma(f)` escreve "Divididos R$ X de R$ Y · faltam R$ Z" / "Soma confere").

Regras do formulário: botão "Dividir entre setores" (Empresa) / "Dividir entre categorias" (Pessoal) só em gasto; ao ligar, esconde os campos Subsetor/Categoria do topo e cria 2 linhas (1ª com o subsetor/categoria atuais); opção `__pes` e "+ Nova categoria" não aparecem nas linhas (categoria nova: criar antes pelo campo normal); se alguma parte tem `setor === ID_FORN`, fornecedor obrigatório; editar lançamento dividido abre com as partes; "Desfazer divisão" usa a 1ª parte; `pagForn` não mostra o botão. Gravação: `mud.partes = partes` (ou `firebase.firestore.FieldValue.delete()` ao desfazer na edição) + `setor/categoria = topo`.

- [ ] Testes: `form empresa: dividir em 3 e salvar grava partes e topo`, `não salva com soma errada (mensagem)`, `Fornecedores numa parte exige fornecedor`, `editar abre com as partes e salva sem mudar a posição`, `desfazer divisão na edição remove partes`, `pessoal: dividir em 2 categorias`, `pagamento de pedido não tem botão dividir`, `opção Pessoal não aparece nas partes`.
- [ ] Rodar → FAIL. Implementar. Rodar → PASS. `bash testes/suite.sh` inteira. Commit.

### Task 3: listas

**Files:** Modify `index.html`: lista de lançamentos da Empresa (`selS`, linhas ~2030–2075), lista do Pessoal (~3040). Test: `testes/test_div.js`.

- Lista **Todos**: 1 linha, valor total, sub-linha com "dividido em N".
- Filtro de subsetor: aparece se alguma parte é daquele subsetor; valor = soma das partes dele; sub-linha "parte de R$ total". Cartões do filtro usam os valores das partes.
- Pessoal: linha com total e "dividido em N"; categoria mostrada = "N categorias".

- [ ] Testes: `todos mostra 500 e "dividido em 3"`, `filtro Bebidas mostra 200 e "parte de R$ 500"`, `cartão Gastos do filtro Cozinha = 180`, `pessoal mostra dividido`.
- [ ] FAIL → implementar → PASS → suíte → commit.

### Task 4: somas (painel, relatórios, análise, Pessoal)

**Files:** Modify `index.html` nos pontos que somam por subsetor/categoria: painel (~946), relatórios (`relatoriosHTML` ~2917–2972, `agregarGastos`/ângulos ~2849), análise do Pessoal (~3031). Regra: passar `expandePartes(lista)` antes de filtrar/somar por subsetor ou categoria; contagem total do mês sobre a lista original.

- [ ] Testes: `painel: gasto por subsetor com dividido`, `relatório geral: Gastos por subsetor 200/180/120 e total 500`, `análise por categoria com dividido`, `relatório de Bebidas lista a parte (200)`, `juros não dobra`, `pessoal: análise por categoria com dividido`, `subsetor arquivado numa parte aparece no relatório`, `PDF da tela de lançamentos mostra o dividido` (via `pdfDaTela`, texto no PDF).
- [ ] FAIL → implementar → PASS → suíte → commit.

---

## Parte 2 · Conferência pela loja

### Task 5: regras do banco + Diagnóstico

**Files:** Modify `testes/.saida/firestore.rules` (cópia local de `claude/firestore.rules`), `index.html` (`suiteDeTestes`).

Bloco novo nas regras (fora de `empresas`):
```
match /conferencias/{id} {
  allow get: if true;
  allow list: if isMembroDaEmpresa(resource.data.empresaId);
  allow create: if isMembroDaEmpresa(request.resource.data.empresaId) && request.resource.data.situacao == "aberta" && id.size() >= 32;
  allow update: if
    (resource.data.situacao == "aberta" && request.time.toMillis() < resource.data.expiraEmMs &&
     request.resource.data.diff(resource.data).affectedKeys().hasOnly(["situacao", "resposta"]) &&
     request.resource.data.situacao == "enviada" && respostaOk(resource.data))
    || (isMembroDaEmpresa(resource.data.empresaId) &&
     request.resource.data.diff(resource.data).affectedKeys().hasOnly(["situacao", "aplicadaPorUid", "aplicadaEm"]) &&
     request.resource.data.situacao in ["aplicada", "descartada", "cancelada"]);
  allow delete: if false;
}
```
`respostaOk(r0)`: `resposta` é map com `nome` string 1–60, `obs` string ≤ 500, `itens` list com `size() == r0.itens.size()`, `enviadoEmMs` int.

Diagnóstico (admin): testes novos — `conferência: membro cria ficha`, `sem login não lista fichas`, `sem login lê a ficha pelo código`, `sem login envia a ficha aberta`, `sem login não reenvia ficha enviada`, `sem login não envia ficha vencida`, `sem login não muda pedidoId`, `sem login não lê pedidos`. (Os testes "sem login" usam uma 2ª instância do Firebase sem usuário: `firebase.initializeApp(firebaseConfig, 'semLogin')`.)

- [ ] Escrever os testes no `suiteDeTestes` e as regras na cópia local. Verificação real só ao vivo (Task 9).
- [ ] `test_conf.js`: o Diagnóstico lista os 8 testes novos. Commit.

### Task 6: enviar para a loja

**Files:** Modify `index.html` (Pedidos). Test: `testes/test_conf.js` (novo).

**Produces:** `novoCodigo(n=40) -> string`, `criarConferencia(p) -> Promise<{ id, url }>` (cancela a ficha aberta anterior do pedido; grava a ficha e `pedido.confId`/`confSituacao:'aberta'` no mesmo lote), `textoWhatsConf(p, url) -> string`, ação `pedEnviarLoja` (abre `https://wa.me/?text=` + texto; janela com "Copiar link"). URL: `location.origin + location.pathname + '?conferir=' + id`.

- [ ] Testes: `ficha criada sem preços`, `código com 40 caracteres`, `texto do WhatsApp com produtos e link`, `link novo cancela o anterior`, `pedido ganha selo "Enviado para a loja"`.
- [ ] FAIL → implementar → PASS → commit.

### Task 7: tela do funcionário (sem login)

**Files:** Modify `index.html` (início do app: rota `?conferir=` antes do login, como `RAPIDO`). Test: `testes/test_conf.js`.

**Produces:** `CONFERIR = código | null`, `renderConferir()`, `confFuncHTML(c)`, `enviarConfFunc(f, d)`.

Tela: logo 356, "Conferência do pedido · fornecedor · data", "Seu nome" (obrigatório), por item: nome + "pedido N" + 4 opções (OK / Não veio / Qtd diferente [número] / Tipo diferente [texto]) + observação; observação geral; "Enviar conferência" com confirmação (avisa itens sem marcar → contam como "sem marcação" e não deixa enviar até marcar todos). Estados: carregando, não encontrada, vencida, cancelada, já enviada ("obrigado"), erro de rede (tentar de novo).

- [ ] Testes: `abre sem login e não mostra preço`, `exige nome`, `exige marcar todos`, `envia e mostra obrigado`, `segunda abertura mostra já enviada`, `vencida`, `cancelada`.
- [ ] FAIL → implementar → PASS → commit.

### Task 8: chegada e aprovação

**Files:** Modify `index.html` (Pedidos, `formEntrega`/`salvarEntrega`). Test: `testes/test_conf.js`.

**Produces:** `carregarConfs() -> Promise` (lê `conferencias` where `empresaId==EMPRESA` and `situacao=='enviada'`; chamada ao abrir Pedidos, ao voltar o foco do app e a cada 30 s enquanto a aba Pedidos estiver aberta — o "ao vivo"), selo no pedido "Conferência recebida · nome · data hora", `verConfHTML(p, c)` (tabela pedido × marcado, campos de ajuste por item: chegou, e para "tipo diferente" qtd e preço; data da entrega), `aplicarConf(f, d)` (grava a entrega no pedido pelo mesmo caminho do `salvarEntrega`, ficha → `aplicada`), ação `confDescartar` (ficha → `descartada`, pedido sem mudança). Mapeamento: ok → chegou = pedido; falta → 0; qtd → informado; tipo → 0 (ou o que o dono preencher).

- [ ] Testes: `conferência enviada aparece no pedido`, `ver conferência mostra o que o funcionário marcou`, `aplicar muda o saldo (faltou)`, `tipo diferente com qtd e preço do dono`, `descartar não muda o pedido`, `nome com HTML aparece como texto`.
- [ ] FAIL → implementar → PASS → suíte inteira → commit.

### Task 9: publicar

- [ ] Trocar versão (sw.js + index.html), `bash testes/suite.sh`, `node testes/backup.test.mjs`, `node testes/lembretes.test.mjs`, `bash testes/versao.sh`; commit + push; conferir site ao vivo.
- [ ] **Pedir permissão ao dono** para publicar as regras novas no console (produção). Com a permissão: rodar o Diagnóstico com a regra antiga (testes de conferência falham), publicar, rodar de novo (todos ok), salvar `claude/firestore.rules` no Projeto.
- [ ] Teste real: gerar link de um pedido, abrir em aba anônima, enviar, aprovar/descartar (com dados de teste, apagados depois).
- [ ] Atualizar mapa do projeto, registro de erros e a pasta `Documentos/ECOM/Saas 356 Gestão`.
