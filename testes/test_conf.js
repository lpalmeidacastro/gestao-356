// HOJE=2026-11-20
// Conferência do pedido pela loja (link sem login) + aprovação no app
const P='empresas/356/';
window.__M[P+'fornecedores/F1']={nome:'Distribuidora Sol',tipos:[]};
window.__M[P+'pedidos/A1']={fornecedorId:'F1',fornecedorNome:'Distribuidora Sol',data:'2026-11-19',valor:620,itens:[{prodId:'x',nome:'Saquê 720 ml',qtd:10,preco:50,total:500,recebido:false,qtdRecebida:0},{prodId:'y',nome:'Shoyu 1 L',qtd:10,preco:12,total:120,recebido:false,qtdRecebida:0}],entregue:false,obs:'',criadoEm:{toMillis:()=>1}};
const espera=async(c,n=30)=>{for(let k=0;k<n&&!c();k++)await wait(200);};
const fichas=()=>Object.entries(window.__M).filter(([k])=>k.startsWith('conferencias/')).map(([k,v])=>({id:k.split('/')[1],...v}));
(async()=>{try{
  await wait(600);
  // ---------- Task 5: Diagnóstico ----------
  const nomes=suiteDeTestes(Store.s.perfil, Store.s.user).map(t=>t.nome);
  const esperados=['Conferência: membro cria ficha','Conferência sem login: listar fichas','Conferência sem login: ler a ficha pelo código','Conferência sem login: ler um pedido','Conferência sem login: mudar o pedido da ficha','Conferência sem login: enviar a ficha aberta','Conferência sem login: reenviar ficha já enviada','Conferência sem login: enviar ficha vencida','Conferência: membro descarta a ficha'];
  T('diagnóstico: 9 testes da conferência', esperados.every(n=>nomes.includes(n)));
  // ---------- Task 6: enviar para a loja ----------
  let aberto=null;
  location.hash='#/empresa'; await wait(1000);
  await clicaAte('[data-act=setorTab][data-t=pedidos]','#pedForn');
  chg(document.querySelector('#pedForn'),'F1'); await wait(500);
  T('pedido: botão Enviar para a loja', !!document.querySelector('[data-act=pedEnviarLoja][data-id=A1]'));
  click('[data-act=pedEnviarLoja][data-id=A1]'); await espera(()=>fichas().length===1 && document.querySelector('#modal a[data-whats]')); aberto=(document.querySelector('#modal a[data-whats]')||{}).href;
  let F=fichas()[0];
  T('ficha: código com 40 caracteres', F && F.id.length===40 && /^[A-Za-z0-9]+$/.test(F.id));
  T('ficha: sem preços', F && F.itens.length===2 && F.itens.every(x=>!('preco' in x)&&!('total' in x)) && !('valor' in F) && F.itens[0].nome==='Saquê 720 ml' && F.itens[0].qtd===10);
  T('ficha: aberta, vale 7 dias, do pedido A1', F && F.situacao==='aberta' && F.pedidoId==='A1' && Math.abs(F.expiraEmMs-(Date.now()+7*864e5))<60000);
  const txtW=decodeURIComponent((aberto||'').split('text=')[1]||'');
  T('WhatsApp: botão abre com produtos e link', /^https:\/\/wa\.me\/\?text=/.test(aberto||'') && txtW.includes('Saquê 720 ml') && txtW.includes('?conferir='+F.id) && !/R\$/.test(txtW));
  T('pedido: guarda a ficha e mostra "Enviado para a loja"', window.__M[P+'pedidos/A1'].confId===F.id && /Enviado para a loja/.test(document.getElementById('root').textContent));
  T('janela com Copiar link', !!document.querySelector('#modal [data-act=confCopiar]'));
  if(document.querySelector('#modal')) fecharModal(); await wait(200);
  click('[data-act=pedEnviarLoja][data-id=A1]'); await espera(()=>fichas().length===2 && document.querySelector('#modal a[data-whats]'));
  const velha=fichas().find(x=>x.id===F.id), nova=fichas().find(x=>x.id!==F.id);
  T('link novo cancela o anterior', velha.situacao==='cancelada' && nova.situacao==='aberta' && window.__M[P+'pedidos/A1'].confId===nova.id);
  if(document.querySelector('#modal')) fecharModal(); await wait(200);
}catch(e){T('ERRO '+e.message,false);} fim();})();
