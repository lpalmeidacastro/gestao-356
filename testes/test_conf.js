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
  // ---------- Task 7: tela do funcionário ----------
  const abre=async id=>{CONFERIR=id; confEst=null; delete document.getElementById('root').dataset.confk; render(); await espera(()=>confEst&&confEst.estado!=='carregando');};
  const raiz=()=>document.getElementById('root');
  await abre(nova.id);
  let f=raiz().querySelector('form[data-form=confFunc]');
  T('funcionário: abre com nome, produtos e sem preço', !!f && /Seu nome/.test(raiz().textContent) && /Saquê 720 ml/.test(raiz().textContent) && /pedido 10/.test(raiz().textContent) && !/R\$/.test(raiz().textContent));
  T('funcionário: não mostra o menu do app', !raiz().querySelector('nav, .side, [data-act=sair]'));
  sub(f); await wait(300);
  T('funcionário: exige o nome', /nome/i.test(f.querySelector('.alert').textContent) && fichas().find(x=>x.id===nova.id).situacao==='aberta');
  f.querySelector('[name=nome]').value='<img src=x onerror="window.__xss=1">João';
  f.querySelector('[name=st_0][value=ok]').checked=true;
  sub(f); await wait(300);
  T('funcionário: exige marcar todos os produtos', /todos os produtos|Shoyu/i.test(f.querySelector('.alert').textContent));
  const r1=f.querySelector('[name=st_1][value=qtd]'); r1.checked=true; r1.dispatchEvent(new Event('change',{bubbles:true}));
  f.querySelector('[name=qtd_1]').value='8'; f.querySelector('[name=obs_1]').value='caixa amassada'; f.querySelector('[name=obs]').value='chegou às 10h';
  sub(f); await wait(300);
  T('funcionário: pede confirmação antes de enviar', /Confirmar/i.test(f.querySelector('button[type=submit]').textContent) && fichas().find(x=>x.id===nova.id).situacao==='aberta');
  sub(f); await espera(()=>fichas().find(x=>x.id===nova.id).situacao==='enviada');
  const E=fichas().find(x=>x.id===nova.id);
  T('funcionário: envia nome e marcações', E.situacao==='enviada' && E.resposta.nome.includes('João') && E.resposta.itens[0].st==='ok' && E.resposta.itens[0].qtd===10 && E.resposta.itens[1].st==='qtd' && E.resposta.itens[1].qtd===8 && E.resposta.itens[1].obs==='caixa amassada' && E.resposta.obs==='chegou às 10h' && typeof E.resposta.enviadoEmMs==='number');
  await espera(()=>/obrigad/i.test(raiz().textContent));
  T('funcionário: mostra obrigado', /obrigad/i.test(raiz().textContent));
  await abre(nova.id);
  T('funcionário: segunda abertura mostra já enviada', /já foi enviada/i.test(raiz().textContent) && !raiz().querySelector('form[data-form=confFunc]'));
  window.__M['conferencias/VENCIDAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx']={empresaId:'356',pedidoId:'A1',fornecedorNome:'X',dataPedido:'2026-11-01',itens:[{i:0,nome:'a',qtd:1}],expiraEmMs:Date.now()-1000,situacao:'aberta'};
  await abre('VENCIDAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx');
  T('funcionário: link vencido', /venceu/i.test(raiz().textContent) && !raiz().querySelector('form[data-form=confFunc]'));
  await abre(velha.id);
  T('funcionário: link cancelado', /cancelad/i.test(raiz().textContent));
  await abre('naoexiste');
  T('funcionário: link não encontrado', /não encontrad/i.test(raiz().textContent));
  CONFERIR=null; delete raiz().dataset.confk; render(); await wait(600);
}catch(e){T('ERRO '+e.message,false);} fim();})();
