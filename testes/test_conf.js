// HOJE=2026-11-20
// Conferência do pedido pela loja (link sem login) + aprovação no app
(async()=>{try{
  await wait(600);
  // ---------- Task 5: Diagnóstico ----------
  const nomes=suiteDeTestes(Store.s.perfil, Store.s.user).map(t=>t.nome);
  const esperados=['Conferência: membro cria ficha','Conferência sem login: listar fichas','Conferência sem login: ler a ficha pelo código','Conferência sem login: ler um pedido','Conferência sem login: mudar o pedido da ficha','Conferência sem login: enviar a ficha aberta','Conferência sem login: reenviar ficha já enviada','Conferência sem login: enviar ficha vencida','Conferência: membro descarta a ficha'];
  T('diagnóstico: 9 testes da conferência', esperados.every(n=>nomes.includes(n)));
}catch(e){T('ERRO '+e.message,false);} fim();})();
