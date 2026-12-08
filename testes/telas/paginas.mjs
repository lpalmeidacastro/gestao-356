// Fotos das páginas principais (claro e escuro, celular e computador) + conferência de layout.
// Uso: NODE_PATH=$(npm root -g) node testes/telas/paginas.mjs [prefixo]  → testes/.saida/paginas/*.png + relatorio.txt
import { createRequire } from 'module'; const { chromium } = createRequire(process.env.NODE_PATH + '/')('playwright');
import { execSync } from 'child_process';
import fs from 'fs'; import path from 'path';
const aqui = path.dirname(new URL(import.meta.url).pathname), saida = path.join(aqui, '../.saida/paginas');
fs.mkdirSync(saida, { recursive:true });
const pag = path.join(saida, 'pagina.html');
execSync(`python3 ${aqui}/../build.py ${aqui}/setup.js ${pag}`);
const pre = process.argv[2] || '';
const rotas = ['painel', 'empresa', 'pessoal', 'boletos', 'lembretes', 'freelancers', 'energia', 'relatorios', 'equipe', 'diag', 'mais', 'setores'];
const medir = (cel) => {
  const out = [];
  const d = document.documentElement;
  if (d.scrollWidth > d.clientWidth + 1) out.push(`rolagem horizontal da página (${d.scrollWidth}>${d.clientWidth})`);
  if (cel) for (const e of document.querySelectorAll('#page button, #page a, #page select, #page input:not([type=checkbox]):not([type=radio]):not([type=hidden]), .mhead button, .mhead a, .tabbar a')) {
    const b = e.getBoundingClientRect(); if (!b.width || !e.offsetParent) continue;
    if (b.height < 43.5) out.push('alvo baixo ' + Math.round(b.height) + 'px: ' + e.tagName.toLowerCase() + '.' + (e.className || '') + ' "' + (e.textContent || '').trim().slice(0, 24) + '"');
  }
  for (const e of document.querySelectorAll('input, select, textarea')) {
    if (cel && e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16) { out.push('campo com letra < 16px (zoom no iPhone): ' + (e.name || e.id || e.type)); break; }
  }
  return [...new Set(out)].slice(0, 15);
};
const browser = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--allow-file-access-from-files'] });
const rel = [];
for (const [vn, vw, vh] of [['cel', 390, 844], ['pc', 1440, 900]]) {
  for (const tema of ['escuro', 'claro']) {
    const ctx = await browser.newContext({ viewport:{ width:vw, height:vh }, deviceScaleFactor:1, hasTouch:vn === 'cel', isMobile:vn === 'cel', colorScheme:tema === 'escuro' ? 'dark' : 'light' });
    const pg = await ctx.newPage(); pg.on('pageerror', e => rel.push(`[${vn}-${tema}] ERRO JS: ${e.message}`));
    await pg.addInitScript(t => { try { localStorage.setItem('g356-tema', t); } catch (e) {} }, tema);
    await pg.goto('file://' + pag); await pg.waitForFunction(() => window.__pronto, null, { timeout:30000 });
    for (const r of rotas) {
      await pg.evaluate(r => { try { fecharModal(); } catch (e) {} location.hash = '#/' + r; window.scrollTo(0, 0); }, r);
      await pg.waitForTimeout(700);
      const m = await pg.evaluate(medir, vn === 'cel');
      rel.push(`[${vn}-${tema}] ${r}: ${m.length ? '\n   - ' + m.join('\n   - ') : 'ok'}`);
      await pg.screenshot({ path:path.join(saida, `${pre}${vn}-${tema}-${r}.png`), fullPage:vn === 'pc' ? false : false });
    }
    // uma janela (modal) para ver o visual dela
    await pg.evaluate(() => { location.hash = '#/boletos'; });
    await pg.waitForTimeout(500);
    await pg.evaluate(() => abrirModal('Novo boleto', formBoleto(null)));
    await pg.waitForTimeout(400);
    await pg.screenshot({ path:path.join(saida, `${pre}${vn}-${tema}-janela.png`) });
    await ctx.close();
  }
}
// tela de entrada (login)
for (const [vn, vw, vh] of [['cel', 390, 844], ['pc', 1440, 900]]) for (const tema of ['escuro', 'claro']) {
  const ctx = await browser.newContext({ viewport:{ width:vw, height:vh }, isMobile:vn === 'cel', hasTouch:vn === 'cel' });
  const pg = await ctx.newPage();
  await pg.addInitScript(t => { try { localStorage.setItem('g356-tema', t); } catch (e) {} }, tema);
  await pg.goto('file://' + pag); await pg.waitForFunction(() => window.__pronto, null, { timeout:30000 });
  await pg.evaluate(() => { document.getElementById('root').innerHTML = V.login('entrar', ''); });
  await pg.waitForTimeout(400);
  rel.push(`[${vn}-${tema}] login: ` + ((await pg.evaluate(medir, vn === 'cel')).join(' | ') || 'ok'));
  await pg.screenshot({ path:path.join(saida, `${pre}${vn}-${tema}-login.png`) });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(saida, pre + 'relatorio.txt'), rel.join('\n'));
console.log(rel.join('\n'));
