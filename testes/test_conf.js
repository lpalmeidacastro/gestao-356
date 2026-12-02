// HOJE=2026-11-20
// Conferência do pedido pela loja (link sem login) + aprovação no app
const P='empresas/356/';
window.__M[P+'fornecedores/F1']={nome:'Distribuidora Sol',tipos:[]};
window.__M[P+'pedidos/A1']={fornecedorId:'F1',fornecedorNome:'Distribuidora Sol',data:'2026-11-19',valor:620,itens:[{prodId:'x',nome:'Saquê 720 ml',qtd:10,preco:50,total:500,recebido:false,qtdRecebida:0},{prodId:'y',nome:'Shoyu 1 L',qtd:10,preco:12,total:120,recebido:false,qtdRecebida:0}],entregue:false,obs:'',criadoEm:{toMillis:()=>1}};
const espera=async(c,n=30)=>{for(let k=0;k<n&&!c();k++)await wait(200);};
const fichas=()=>Object.entries(window.__M).filter(([k])=>k.startsWith('conferencias/')).map(([k,v])=>({id:k.split('/')[1],...v}));
(async()=>{try{
  await espera(()=>Store.s.user && Store.s.perfil, 50);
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
  // ---------- Task 8: chegada e aprovação ----------
  location.hash='#/empresa'; await wait(800);
  Store.set({ped:{...Store.s.ped, pedidos:null, confs:null}});
  await clicaAte('[data-act=setorTab][data-t=pedidos]','#pedForn'); await wait(800);
  T('chegada: aviso de conferência recebida com o nome', /Conferência recebida/.test(raiz().textContent) && /João/.test(raiz().textContent));
  T('chegada: nome com HTML aparece como texto', !window.__xss && !raiz().querySelector('img[src=x]'));
  chg(document.querySelector('#pedForn'),'F1'); await wait(500);
  let fa=await clicaAte('[data-act=pedEntrega][data-id=A1]','form[data-form=confAplicar]');
  T('ver: abre a conferência do funcionário', !!fa && /João/.test(fa.textContent) && /Quantidade diferente/.test(fa.textContent) && /caixa amassada/.test(fa.textContent) && /chegou às 10h/.test(fa.textContent));
  T('ver: já preenche o que chegou', fa.querySelector('[name=ok_0]').checked && fa.querySelector('[name=rec_0]').value==='10' && fa.querySelector('[name=ok_1]').checked && fa.querySelector('[name=rec_1]').value==='8');
  T('aplicar: saldo ainda não mudou antes de aprovar', valorReal(Store.s.ped.pedidos.find(x=>x.id==='A1'))===620);
  sub(fa); await espera(()=>window.__M[P+'pedidos/A1'].entregue===true);
  const A=window.__M[P+'pedidos/A1'];
  T('aplicar: grava a entrega no pedido', A.itens[0].recebido && A.itens[0].qtdRecebida===10 && A.itens[1].qtdRecebida===8 && A.confSituacao==='aplicada');
  T('aplicar: valor do que chegou = 596', valorReal(Store.s.ped.pedidos.find(x=>x.id==='A1'))===596);
  T('aplicar: ficha marcada como aplicada', fichas().find(x=>x.id===nova.id).situacao==='aplicada');
  T('aplicar: aviso some', !/Conferência recebida de/.test(raiz().textContent));
  // tipo diferente com qtd e preço do dono + descartar
  window.__M[P+'pedidos/A2']={fornecedorId:'F1',fornecedorNome:'Distribuidora Sol',data:'2026-11-20',valor:90,itens:[{prodId:'z',nome:'Missô 500 g',qtd:3,preco:30,total:90,recebido:false,qtdRecebida:0}],entregue:false,obs:'',confId:'T'.repeat(40),confSituacao:'aberta',criadoEm:{toMillis:()=>2}};
  window.__M['conferencias/'+'T'.repeat(40)]={empresaId:'356',pedidoId:'A2',fornecedorNome:'Distribuidora Sol',dataPedido:'2026-11-20',itens:[{i:0,nome:'Missô 500 g',qtd:3}],expiraEmMs:Date.now()+1e6,situacao:'enviada',resposta:{nome:'Ana',itens:[{i:0,st:'tipo',qtd:0,tipo:'Missô branco 500 g',obs:''}],obs:'',enviadoEmMs:Date.now()}};
  window.__M[P+'pedidos/A3']={fornecedorId:'F1',fornecedorNome:'Distribuidora Sol',data:'2026-11-20',valor:45,itens:[{prodId:'w',nome:'Lámen',qtd:5,preco:9,total:45,recebido:false,qtdRecebida:0}],entregue:false,obs:'',confId:'D'.repeat(40),confSituacao:'aberta',criadoEm:{toMillis:()=>3}};
  window.__M['conferencias/'+'D'.repeat(40)]={empresaId:'356',pedidoId:'A3',fornecedorNome:'Distribuidora Sol',dataPedido:'2026-11-20',itens:[{i:0,nome:'Lámen',qtd:5}],expiraEmMs:Date.now()+1e6,situacao:'enviada',resposta:{nome:'Ana',itens:[{i:0,st:'falta',qtd:0,tipo:'',obs:''}],obs:'',enviadoEmMs:Date.now()}};
  Store.set({ped:{...Store.s.ped, pedidos:null, confs:null}}); await wait(1200);
  fa=await clicaAte('[data-act=pedEntrega][data-id=A2]','form[data-form=confAplicar]');
  T('tipo diferente: mostra o que veio e pede qtd e preço', !!fa && /Missô branco 500 g/.test(fa.textContent) && !!fa.querySelector('[name=sq_0]') && !!fa.querySelector('[name=sp_0]'));
  fa.querySelector('[name=sq_0]').value='3'; fa.querySelector('[name=sp_0]').value='28';
  sub(fa); await espera(()=>window.__M[P+'pedidos/A2'].confSituacao==='aplicada');
  T('tipo diferente: conta qtd × preço informados (84)', valorReal(Store.s.ped.pedidos.find(x=>x.id==='A2'))===84 && window.__M[P+'pedidos/A2'].itens[0].subst.nome==='Missô branco 500 g');
  fa=await clicaAte('[data-act=pedEntrega][data-id=A3]','form[data-form=confAplicar]');
  click('[data-act=confDescartar]'); await espera(()=>window.__M['conferencias/'+'D'.repeat(40)].situacao==='descartada');
  T('descartar: ficha descartada e pedido sem mudança', window.__M['conferencias/'+'D'.repeat(40)].situacao==='descartada' && window.__M[P+'pedidos/A3'].entregue===false && !window.__M[P+'pedidos/A3'].itens[0].recebido);
  // ---------- revisão final ----------
  // (3) link cancelado depois de aberto: o envio é recusado e a tela mostra o estado real
  const CC='C'.repeat(40);
  window.__M['conferencias/'+CC]={empresaId:'356',pedidoId:'A1',fornecedorNome:'Distribuidora Sol',dataPedido:'2026-11-19',itens:[{i:0,nome:'Saquê 720 ml',qtd:10}],expiraEmMs:Date.now()+1e6,situacao:'aberta'};
  await abre(CC);
  window.__M['conferencias/'+CC].situacao='cancelada';
  const orig=window.confGravar; window.confGravar=()=>Promise.reject({code:'permission-denied',message:'Missing or insufficient permissions.'});
  let fc=raiz().querySelector('form[data-form=confFunc]'); fc.querySelector('[name=nome]').value='Ana'; fc.querySelector('[name=st_0][value=ok]').checked=true;
  sub(fc); await wait(200); sub(fc); await espera(()=>/cancelad/i.test(raiz().textContent));
  T('revisão: envio recusado mostra "cancelado" (não "obrigado")', /cancelad/i.test(raiz().textContent) && !/obrigad/i.test(raiz().textContent));
  // enquanto o servidor não confirma, não diz "obrigado"
  window.__M['conferencias/'+CC].situacao='aberta'; let solta; window.confGravar=()=>new Promise(r=>{solta=r;});
  await abre(CC); fc=raiz().querySelector('form[data-form=confFunc]'); fc.querySelector('[name=nome]').value='Ana'; fc.querySelector('[name=st_0][value=ok]').checked=true;
  sub(fc); await wait(200); sub(fc); await wait(500);
  T('revisão: sem confirmação do servidor não diz obrigado', !/obrigad/i.test(raiz().textContent) && /enviando/i.test(raiz().textContent));
  solta(); await espera(()=>/obrigad/i.test(raiz().textContent));
  T('revisão: com confirmação diz obrigado', /obrigad/i.test(raiz().textContent));
  window.confGravar=orig; CONFERIR=null; delete raiz().dataset.confk; render(); await wait(800);
  // (4) pedido editado depois do envio: respostas casam pelo nome do produto, não pela posição
  const pe={id:'PE',fornecedorNome:'X',data:'2026-11-20',itens:[{nome:'Shoyu 1 L',qtd:10,preco:12,total:120},{nome:'Saquê 720 ml',qtd:10,preco:50,total:500}]};
  const ce={id:'CE',dataPedido:'2026-11-20',itens:[{i:0,nome:'Saquê 720 ml',qtd:10},{i:1,nome:'Shoyu 1 L',qtd:10}],resposta:{nome:'Ana',itens:[{i:0,st:'qtd',qtd:7,tipo:'',obs:''},{i:1,st:'ok',qtd:10,tipo:'',obs:''}],obs:'',enviadoEmMs:Date.now()}};
  const dv=document.createElement('div'); dv.innerHTML=verConfHTML(pe,ce);
  T('revisão: casa pelo nome (Shoyu ok=10, Saquê veio 7)', dv.querySelector('[name=rec_0]').value==='10' && dv.querySelector('[name=rec_1]').value==='7');
  T('revisão: resposta com i estranho não quebra', (()=>{ try{ const c2={...ce,resposta:{...ce.resposta,itens:[{i:'__proto__',st:'ok'}]}}; const d2=document.createElement('div'); d2.innerHTML=verConfHTML(pe,c2); return !d2.querySelector('[name=ok_0]').checked; }catch(e){return false;} })());
  // editar o pedido mantém o "tipo diferente" já aplicado
  const fx=document.createElement('form'); fx.innerHTML=itemPedHTML('F1',{nome:'Missô 500 g',qtd:3,preco:30,prodId:'z'},0);
  const rr=lerItensPed(fx,'F1',{itens:[{prodId:'z',nome:'Missô 500 g',qtd:3,preco:30,total:90,recebido:true,qtdRecebida:0,subst:{nome:'Missô branco',qtd:3,preco:28}}]},false);
  T('revisão: editar pedido mantém o produto trocado', !rr.erro && rr.itens[0].subst && rr.itens[0].subst.preco===28);
  // ---------- correção: aviso perto do botão (celular: o topo do formulário fica fora da tela) ----------
  const CB='B'.repeat(40);
  window.__M['conferencias/'+CB]={empresaId:'356',pedidoId:'A1',fornecedorNome:'X',dataPedido:'2026-11-19',itens:[{i:0,nome:'P1',qtd:1},{i:1,nome:'P2',qtd:2}],expiraEmMs:Date.now()+1e6,situacao:'aberta'};
  await abre(CB); const fb=raiz().querySelector('form[data-form=confFunc]');
  const av=fb.querySelector('.alert'), bt=fb.querySelector('button[type=submit]');
  T('correção: aviso fica logo acima do botão de enviar', !!av && av.nextElementSibling && av.nextElementSibling.contains(bt));
  let rolou=false; av.scrollIntoView=()=>{rolou=true;};
  fb.querySelector('[name=nome]').value='Ana'; fb.querySelector('[name=st_0][value=ok]').checked=true; sub(fb); await wait(200);
  T('correção: erro aparece e a tela rola até ele', rolou && /P2/.test(av.textContent));
  fb.querySelector('[name=st_1][value=ok]').checked=true; rolou=false; sub(fb); await wait(200);
  T('correção: pedido de confirmação diz que ainda não foi enviado', rolou && /ainda não foi enviad/i.test(av.textContent));
  CONFERIR=null; delete raiz().dataset.confk; render(); await wait(500);
}catch(e){T('ERRO '+e.message,false);} fim();})();
