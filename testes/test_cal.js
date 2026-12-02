// HOJE=2026-12-02
// Calendário no Apple Watch: gerar, mostrar, trocar e desligar o link
const URLF='https://southamerica-east1-gestao-356.cloudfunctions.net/calendario';
const chamadas=[]; let n=0;
window.fetch=async(u,o)=>{chamadas.push({u,o,body:o&&o.body?JSON.parse(o.body):null});const b=chamadas[chamadas.length-1].body;
  return {ok:true,status:200,json:async()=>b&&b.acao==='desligar'?{ok:true}:{url:URLF+'?t=TOKEN'+(++n)+'x'.repeat(40)}};};
(async()=>{try{
  localStorage.removeItem('g356-cal-url-u1');
  for(let k=0;k<60&&!(Store.s.user&&Store.s.perfil);k++)await wait(100);
  location.hash='#/lembretes'; await wait(900);
  T('botão Apple Watch nos Lembretes', !!document.querySelector('[data-act=calAbrir]'));
  click('[data-act=calAbrir]'); await wait(200);
  let md=document.querySelector('#modal .md');
  T('janela explica e oferece gerar', /Apple Watch/.test(md.textContent) && md.querySelector('[data-act=calGerar]'));
  click('[data-act=calGerar]'); await wait(400);
  md=document.querySelector('#modal .md');
  T('chamou o servidor com login', chamadas.length===1 && chamadas[0].u===URLF && chamadas[0].o.method==='POST' && /^Bearer /.test(chamadas[0].o.headers.Authorization) && chamadas[0].body.acao==='gerar');
  const a=md.querySelector('a[href^="webcal://"]');
  T('botão assinar com webcal', a && a.getAttribute('href')==='webcal://southamerica-east1-gestao-356.cloudfunctions.net/calendario?t=TOKEN1'+'x'.repeat(40));
  T('link guardado no aparelho', /TOKEN1/.test(localStorage.getItem('g356-cal-url-u1')||''));
  fecharModal(); click('[data-act=calAbrir]'); await wait(200);
  T('reabrir mostra o mesmo link sem gerar outro', chamadas.length===1 && document.querySelector('#modal a[href*="TOKEN1"]'));
  click('[data-act=calTrocar]'); await wait(200);
  T('trocar pede confirmação', chamadas.length===1 && document.querySelector('[data-act=calTrocarOk]'));
  click('[data-act=calTrocarOk]'); await wait(400);
  T('trocar gera link novo', chamadas.length===2 && document.querySelector('#modal a[href*="TOKEN2"]'));
  click('[data-act=calDesligar]'); await wait(200); click('[data-act=calDesligarOk]'); await wait(400);
  T('desligar avisa o servidor e esquece o link', chamadas.length===3 && chamadas[2].body.acao==='desligar' && !localStorage.getItem('g356-cal-url-u1') && document.querySelector('[data-act=calGerar]'));
  window.fetch=async()=>({ok:false,status:500,json:async()=>({erro:'Erro no servidor.'})});
  click('[data-act=calGerar]'); await wait(400);
  T('erro do servidor aparece na janela', /servidor/i.test(document.querySelector('#modal .md').textContent));
  fim();
}catch(e){out.push('ERR '+e.message+' '+(e.stack||'').split('\n')[1]);fim();}})();
