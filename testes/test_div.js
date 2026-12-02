// HOJE=2026-11-20
// Lançamento dividido entre subsetores/categorias (Empresa) e categorias (Pessoal)
window.__M['pessoal/356/categorias/c1']={nome:'Mercado',tipo:'gasto',ordem:1}; window.__M['pessoal/356/categorias/c2']={nome:'Casa',tipo:'gasto',ordem:2};
(async()=>{try{
  await wait(300);
  // ---------- Task 1: funções ----------
  const simples={id:'s1',setor:'bebidas',categoria:'Mercadoria',valor:80,juros:0};
  const p1=partesDe(simples);
  T('div: partesDe de lançamento simples', p1.length===1 && p1[0].setor==='bebidas' && p1[0].categoria==='Mercadoria' && p1[0].valor===80);
  const div={id:'d1',setor:'bebidas',categoria:'Mercadoria',valor:500,juros:12,partes:[{setor:'bebidas',categoria:'Mercadoria',valor:200},{setor:'cozinha',categoria:'Mercadoria',valor:180},{setor:'geral',categoria:'Material de limpeza',valor:120}]};
  const ex=expandePartes([simples,div]);
  T('div: expandePartes 500 = 200+180+120', ex.length===4 && ex.slice(1).reduce((a,x)=>a+x.valor,0)===500 && ex[1].setor==='bebidas' && ex[2].setor==='cozinha' && ex[3].categoria==='Material de limpeza');
  T('div: juros só na 1ª parte', ex[1].juros===12 && ex[2].juros===0 && ex[3].juros===0);
  T('div: partes guardam de onde vieram', ex[2]._parteDe==='d1' && ex[2]._total===500 && ex[2]._nPartes===3 && !ex[0]._parteDe);
  const pp=[{setor:'bebidas',categoria:'Mercadoria',valor:200},{setor:'cozinha',categoria:'Mercadoria',valor:180},{setor:'geral',categoria:'Material de limpeza',valor:119.99}];
  T('div: validaPartes recusa soma 499,99', !!validaPartes(pp,500,false).erro);
  T('div: validaPartes recusa 1 parte', !!validaPartes([{setor:'bebidas',categoria:'X',valor:500}],500,false).erro);
  T('div: validaPartes recusa 11 partes', !!validaPartes(Array.from({length:11},()=>({setor:'bebidas',categoria:'X',valor:1})),11,false).erro);
  T('div: validaPartes recusa valor 0', !!validaPartes([{setor:'bebidas',categoria:'X',valor:500},{setor:'cozinha',categoria:'X',valor:0}],500,false).erro);
  T('div: validaPartes recusa parte sem subsetor na empresa', !!validaPartes([{setor:'',categoria:'X',valor:250},{setor:'cozinha',categoria:'X',valor:250}],500,false).erro);
  T('div: validaPartes recusa parte sem categoria', !!validaPartes([{setor:'bebidas',categoria:'',valor:250},{setor:'cozinha',categoria:'X',valor:250}],500,false).erro);
  pp[2].valor=120;
  const ok=validaPartes(pp,500,false);
  T('div: validaPartes aceita e devolve topo = maior parte', !ok.erro && ok.partes.length===3 && ok.topo.setor==='bebidas' && ok.topo.categoria==='Mercadoria');
  const okP=validaPartes([{categoria:'Mercado',valor:30.1},{categoria:'Casa',valor:69.9}],100,true);
  T('div: Pessoal só com categoria', !okP.erro && okP.topo.categoria==='Casa' && okP.partes.every(x=>!('setor' in x)));
  T('form: pagamento de pedido não divide', !formLanc({id:'g',tipo:'custo',setor:'fornecedores',valor:10,data:'2026-11-20',categoria:'Mercadoria',pagForn:true}).includes('divLigar'));
  // ---------- Task 2: formulário ----------
  const P='empresas/356/', PM='pessoal/356/';
  const docs=pre=>Object.entries(window.__M).filter(([k])=>k.startsWith(pre)&&k.split('/').length===pre.split('/').length).map(([k,v])=>({k,...v}));
  const espera=async(c,n=30)=>{for(let k=0;k<n&&!c();k++)await wait(200);};
  const linhas=f=>Array.from(f.querySelectorAll('[data-parte]'));
  const preenche=(L,setor,cat,valor)=>{const s=L.querySelector('[data-k=setor]'); if(s&&setor)chg(s,setor); const c=L.querySelector('[data-k=cat]'); if(cat)chg(c,cat); const v=L.querySelector('[data-k=valor]'); v.value=valor; v.dispatchEvent(new Event('input',{bubbles:true}));};
  location.hash='#/empresa'; await wait(1200);
  let f=await clicaAte('[data-act=lancNovo]','form[data-form=lancamento]');
  T('form: botão Dividir entre setores', !!f.querySelector('[data-act=divLigar]'));
  f.querySelector('[name=valor]').value='500'; f.querySelector('[name=descricao]').value='Mercado dividido';
  click('[data-act=divLigar]'); await wait(100);
  T('form: abre com 2 partes', linhas(f).length===2);
  T('form: esconde subsetor e categoria do topo', f.querySelector('select[name=setor]').closest('label').classList.contains('hide') && f.querySelector('[data-catemp]').classList.contains('hide'));
  T('form: partes não oferecem Pessoal', !f.querySelector('[data-parte] [data-k=setor] option[value="__pes"]'));
  click('[data-act=divAdd]'); await wait(50);
  T('form: + Outra parte', linhas(f).length===3);
  preenche(linhas(f)[0],'bebidas','Mercadoria','200'); preenche(linhas(f)[1],'cozinha','Mercadoria','180'); preenche(linhas(f)[2],'cozinha','Manutenção','110');
  T('form: conta ao vivo mostra quanto falta', /faltam R\$\s?10,00/.test(f.querySelector('[data-divsoma]').textContent));
  sub(f); await wait(500);
  T('form: soma errada não salva (mensagem)', /precisa dar o valor total/.test(f.querySelector('.alert').textContent) && !docs(P+'lancamentos/').some(x=>x.descricao==='Mercado dividido'));
  preenche(linhas(f)[2],'cozinha','Manutenção','120');
  T('form: soma confere', /confere/i.test(f.querySelector('[data-divsoma]').textContent));
  sub(f); await espera(()=>docs(P+'lancamentos/').some(x=>x.descricao==='Mercado dividido'));
  let L=docs(P+'lancamentos/').find(x=>x.descricao==='Mercado dividido');
  T('form: grava partes e topo = maior parte', !!L && L.partes.length===3 && L.valor===500 && L.setor==='bebidas' && L.categoria==='Mercadoria' && L.partes[2].categoria==='Manutenção' && L.partes[2].valor===120);
  // Fornecedores numa parte exige fornecedor
  f=await clicaAte('[data-act=lancNovo]','form[data-form=lancamento]');
  f.querySelector('[name=valor]').value='100'; f.querySelector('[name=descricao]').value='Com fornecedor';
  click('[data-act=divLigar]'); await wait(100);
  preenche(linhas(f)[0],'fornecedores','Mercadoria','60'); preenche(linhas(f)[1],'cozinha','Mercadoria','40');
  sub(f); await wait(500);
  T('form: parte em Fornecedores exige fornecedor', /fornecedor/i.test(f.querySelector('.alert').textContent) && !docs(P+'lancamentos/').some(x=>x.descricao==='Com fornecedor'));
  click('[data-act=divDesfazer]'); await wait(100);
  T('form: desfazer divisão volta ao simples', !f.querySelector('[data-parte]') && !f.querySelector('select[name=setor]').closest('label').classList.contains('hide'));
  document.querySelector('[data-act=fecharModal]') ? click('[data-act=fecharModal]') : fecharModal(); await wait(200);
  // editar: abre com as partes, mantém posição, desfazer remove
  const idL=L.k.split('/').pop();
  await wait(300);
  f=await clicaAte('[data-act=lancEditar][data-id="'+idL+'"]','form[data-form=lancamento]');
  T('editar: abre com as 3 partes', !!f && linhas(f).length===3);
  click('[data-act=divDesfazer]'); await wait(100);
  sub(f); await espera(()=>{const x=window.__M[P+'lancamentos/'+idL]; return x && x.partes===null;});
  L=window.__M[P+'lancamentos/'+idL];
  T('editar: desfazer divisão grava sem partes', L.partes===null && L.setor==='bebidas');
  // Pessoal
  location.hash='#/pessoal'; await wait(1300);
  f=await clicaAte('[data-act=pesNovo][data-t=gasto]','form[data-form=pessoal]');
  T('pessoal: botão Dividir entre categorias', !!f.querySelector('[data-act=divLigar]'));
  f.querySelector('[name=valor]').value='100'; f.querySelector('[name=descricao]').value='Compra dividida';
  click('[data-act=divLigar]'); await wait(100);
  T('pessoal: partes só com categoria', linhas(f).length===2 && !f.querySelector('[data-parte] [data-k=setor]'));
  const cs=Array.from(linhas(f)[0].querySelectorAll('[data-k=cat] option')).map(o=>o.value).filter(v=>v&&v!=='__nova');
  preenche(linhas(f)[0],null,cs[0],'30,10'); preenche(linhas(f)[1],null,cs[1],'69,90');
  sub(f); await espera(()=>docs(PM+'movimentos/').some(x=>x.descricao==='Compra dividida'));
  const M=docs(PM+'movimentos/').find(x=>x.descricao==='Compra dividida');
  T('pessoal: grava partes por categoria', !!M && M.partes.length===2 && M.partes[0].categoria===cs[0] && M.categoria===cs[1] && M.partes.every(x=>!('setor' in x)));
  f=await clicaAte('[data-act=pesNovo][data-t=entrada]','form[data-form=pessoal]');
  T('pessoal: entrada não divide', !f || f.querySelector('[data-act=divLigar]').closest('.hide') || f.querySelector('[data-act=divLigar]').classList.contains('hide'));
}catch(e){T('ERRO '+e.message,false);} fim();})();
