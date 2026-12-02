// HOJE=2026-11-20
// Lançamento dividido entre subsetores/categorias (Empresa) e categorias (Pessoal)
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
}catch(e){T('ERRO '+e.message,false);} fim();})();
