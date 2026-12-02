// HOJE=2026-12-01
// Layout das janelas: medidas e estilos (a parte visual completa é conferida com telas/fotos.mjs)
const P='empresas/356/';
window.__M[P+'fornecedores/F1']={nome:'Distribuidora Sol',tipos:['Bebidas']};
window.__M[P+'fornProdutos/FP1']={fornecedorId:'F1',nome:'Heineken long neck 330 ml',preco:6.9};
const PD={id:'A1',fornecedorNome:'Distribuidora Sol',data:'2026-11-30',itens:[{nome:'Absolut 1 L',qtd:6,preco:90,total:540},{nome:'Busca Brisa',qtd:12,preco:10,total:120}]};
const CF={id:'C',dataPedido:'2026-11-30',itens:[{i:0,nome:'Absolut 1 L',qtd:6},{i:1,nome:'Busca Brisa',qtd:12}],resposta:{nome:'Rodrigo',itens:[{i:0,st:'qtd',qtd:4,tipo:'',obs:'amassada'},{i:1,st:'tipo',qtd:0,tipo:'Busca Brisa Maracujá',obs:''}],obs:'',enviadoEmMs:Date.now()}};
const R=e=>e.getBoundingClientRect();
const dentro=(e,md)=>{const a=R(e),b=R(md),cs=getComputedStyle(md);return a.left>=b.left+parseFloat(cs.paddingLeft)-1&&a.right<=b.right-parseFloat(cs.paddingRight)+1;};
(async()=>{try{
  for(let k=0;k<60&&!(Store.s.user&&Store.s.perfil);k++)await wait(100);
  location.hash='#/empresa'; await wait(800);
  // conferência da loja (aprovação no app)
  abrirModal('Conferência da loja', verConfHTML(PD,CF)); await wait(100);
  let md=document.querySelector('#modal .md'), it=md.querySelectorAll('[data-conf]');
  const ck=it[0].querySelector('.ckl'), rec=it[0].querySelector('[name=rec_0]');
  T('conf loja: "Conferido" e "Chegou" na mesma linha', Math.abs(R(ck).top+R(ck).height/2-(R(rec).top+R(rec).height/2))<4);
  T('conf loja: nome do produto ocupa a largura toda', R(it[0].querySelector('.cfmarca')).width>R(it[0]).width-30);
  const sq=md.querySelector('[name=sq_1]'), sp=md.querySelector('[name=sp_1]');
  T('conf loja: qtd e preço do que veio no lugar com a mesma altura e largura', sq&&sp&&Math.abs(R(sq).top-R(sp).top)<2&&Math.abs(R(sq).width-R(sp).width)<2&&R(sq).width>120);
  T('conf loja: tudo dentro da janela', [...md.querySelectorAll('input:not([type=hidden]),button,.badge')].every(e=>dentro(e,md)));
  // conferir entrega: visto e quantidade alinhados
  abrirModal('Conferir entrega', formEntrega(PD)); await wait(100);
  md=document.querySelector('#modal .md'); it=md.querySelector('[data-conf]');
  T('entrega: visto e quantidade na mesma altura', Math.abs(R(it.querySelector('.ckl')).top+R(it.querySelector('.ckl')).height/2-(R(it.querySelector('input[name=rec_0]')).top+R(it.querySelector('input[name=rec_0]')).height/2))<4);
  // textarea com o mesmo visual dos campos
  const ta=document.createElement('textarea'); md.appendChild(ta); const ts=getComputedStyle(ta), is=getComputedStyle(md.querySelector('input[name=rec_0]'));
  T('textarea: mesmo fundo, borda e canto dos campos', ts.backgroundColor===is.backgroundColor&&ts.borderTopColor===is.borderTopColor&&ts.borderTopLeftRadius===is.borderTopLeftRadius&&ta.getBoundingClientRect().width>R(md).width-60);
  // botões com alvo de toque de 44 px
  fecharModal(); abrirModal('Fornecedores', fornModalHTML()); await wait(100);
  const et=[...document.querySelectorAll('#modal button')].find(b=>/Editar tipos/.test(b.textContent));
  T('fornecedores: "Editar tipos" com 44 px', et&&R(et).height>=44);
  fecharModal(); abrirModal('Novo gasto', formPes(null,'gasto')); await wait(100);
  T('pessoal: Gasto/Entrada com 44 px', [...document.querySelectorAll('#modal .fseg button')].every(b=>R(b).height>=44));
  // produtos do fornecedor: campo do nome com espaço
  fecharModal(); Store.s.ped={...Store.s.ped,prods:[{id:'FP1',fornecedorId:'F1',nome:'Heineken long neck 330 ml',preco:6.9}]}; abrirModal('Produtos do fornecedor', fornProdHTML('F1')); await wait(100);
  md=document.querySelector('#modal .md'); const nm=md.querySelector('form[data-form=fornProd] [name=nome]');
  T('produtos do fornecedor: nome com ao menos 60% da janela', nm&&R(nm).width>=R(md).width*0.6);
  fecharModal(); abrirModal('Subsetores', subsModalHTML()); await wait(100);
  md=document.querySelector('#modal .md'); const sn=md.querySelector('form[data-form=subsetRen] [name=nome]');
  T('subsetores: nome com ao menos 50% da janela', sn&&R(sn).width>=R(md).width*0.5);
  fecharModal();
  // tela do funcionário: opção marcada fica destacada
  window.__M['conferencias/'+'R'.repeat(40)]={empresaId:'356',pedidoId:'A1',fornecedorNome:'X',dataPedido:'2026-11-30',itens:[{i:0,nome:'Absolut 1 L',qtd:6}],expiraEmMs:Date.now()+1e6,situacao:'aberta'};
  CONFERIR='R'.repeat(40); confEst=null; delete document.getElementById('root').dataset.confk; render();
  for(let k=0;k<40&&!(confEst&&confEst.estado!=='carregando');k++)await wait(100);
  const op=document.querySelector('.cfop'), op2=document.querySelectorAll('.cfop')[1], bg0=getComputedStyle(op).backgroundColor;
  op.querySelector('input').checked=true; op.querySelector('input').dispatchEvent(new Event('change',{bubbles:true})); await wait(50);
  T('funcionário: opção marcada muda de cor', getComputedStyle(op).backgroundColor!==bg0 && getComputedStyle(op).borderTopColor!==getComputedStyle(op2).borderTopColor);
  const tg=document.querySelector('.cfpag textarea[name=obs]');
  T('funcionário: observação geral na largura toda', R(tg).width>R(document.querySelector('.cfpag [name=nome]')).width-2);
  CONFERIR=null;
}catch(e){T('erro: '+e.message,false);} fim();})();
