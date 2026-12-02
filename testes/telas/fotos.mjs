// Fotos de todas as janelas (modais) + tela do funcionário, no celular e no computador.
// Uso: node testes/telas/fotos.mjs [filtro]   → testes/.saida/telas/*.png + relatorio.txt
import { createRequire } from 'module'; const { chromium } = createRequire(process.env.NODE_PATH + '/')('playwright');
import { execSync } from 'child_process';
import fs from 'fs'; import path from 'path';
const aqui = path.dirname(new URL(import.meta.url).pathname), saida = path.join(aqui, '../.saida/telas');
fs.mkdirSync(saida, { recursive:true });
const pag = path.join(saida, 'pagina.html');
execSync(`python3 ${aqui}/../build.py ${aqui}/setup.js ${pag}`);
const filtro = process.argv[2] || '';
const P = `const S=Store.s,F=(S.forn.lista||[])[0],PD=(S.ped.pedidos||[]).find(x=>x.id==='A1');`;
const casos = [
 ['conf-loja', `abrirModal('Conferência da loja', verConfHTML(PD, (S.ped.confs||[]).find(c=>c.situacao==='enviada')||{id:'x',itens:[],resposta:{}}))`],
 ['conferir-entrega', `abrirModal('Conferir entrega', formEntrega(PD))`],
 ['enviar-loja', `abrirModal('Enviar para a loja', \`<p style="font-size:14px;margin-bottom:12px">O link de conferência do pedido de <b style="color:var(--t1)">X</b> está pronto. Vale 7 dias e pode ser usado uma vez. O funcionário não vê preços.</p><p class="muted" style="font-size:12px;word-break:break-all;margin-bottom:16px">https://lpalmeidacastro.github.io/gestao-356/?conferir=\${'Q'.repeat(40)}</p><div class="acoes"><a class="btn pri full" data-whats href="#">Abrir WhatsApp</a><button type="button" class="btn full">Copiar link</button><button type="button" class="btn full" data-act="fecharModal">Fechar</button></div>\`)`],
 ['novo-pedido', `abrirModal('Novo pedido', formPedido(null))`],
 ['editar-pedido', `abrirModal('Editar pedido', formPedido(PD))`],
 ['pagamento', `abrirModal('Registrar pagamento', formPagForn(null))`],
 ['prod-fornecedor', `abrirModal('Produtos do fornecedor', fornProdHTML('F1'))`],
 ['pdf-pedidos', `abrirModal('Baixar PDF dos pedidos', pedPdfHTML())`],
 ['fornecedores', `abrirModal('Fornecedores', fornModalHTML())`],
 ['tipos', `abrirModal('Tipos de produto', fornTiposHTML(F))`],
 ['subsetores', `abrirModal('Subsetores', subsModalHTML())`],
 ['cats-emp', `abrirModal('Categorias de gastos', catsEmpModalHTML())`],
 ['novo-lanc', `abrirModal('Novo lançamento', formLanc(null,'bebidas'))`],
 ['novo-boleto', `abrirModal('Novo boleto', formBoleto(null))`],
 ['nova-conta', `abrirModal('Nova conta agendada', formConta(null))`],
 ['conta-paga', `abrirModal('Marcar como paga', formContaPag({contaId:'c1',mes:mesAtual(),descricao:'Conta de luz',valor:289.9,venc:mesAtual()+'-10',setor:'geral',conta:{descricao:'Conta de luz',valor:289.9}}))`],
 ['novo-free', `abrirModal('Novo freelancer', formFree(null))`],
 ['novo-prod', `abrirModal('Novo produto', formProd(null,'bebidas'))`],
 ['meta', `abrirModal('Meta de vendas', formMeta({id:'loja',nome:'a loja'}, mesAtual(), 20000))`],
 ['venda-mes', `abrirModal('Venda do mês', formVendaMes(mesAtual()))`],
 ['nova-tarefa', `abrirModal('Nova tarefa', formTar(null,'bebidas'))`],
 ['novo-lembrete', `S.lemb.membros=S.lemb.membros||[{uid:'u1',nome:'Luiz Paulo'},{uid:'u2',nome:'Eliana'}];abrirModal('Novo lembrete', formLemb(null))`],
 ['energia', `abrirModal('Registrar mês de energia', formEnergia(null, mesAtual(), 'loja1'))`],
 ['pes-gasto', `abrirModal('Novo gasto', formPes(null,'gasto'))`],
 ['pes-cats', `abrirModal('Categorias', catsModalHTML())`],
 ['busca', `abrirModal('Buscar', buscaHTML())`],
 ['apagar', `abrirModal('Apagar boleto', \`<p style="font-size:14px;margin-bottom:16px">Apagar <b style="color:var(--t1)">Aluguel</b> (R$ 3.000,00)? Isso não dá para desfazer.</p><div class="acoes"><button class="btn danger full">Apagar</button><button class="btn full" data-act="fecharModal">Cancelar</button></div>\`)`],
 ['pdf-pronto', `abrirModal('PDF pronto', \`<p style="font-size:14px;margin-bottom:16px">O arquivo <b style="color:var(--t1)">pedidos-356.pdf</b> está pronto.</p><div class="acoes"><button class="btn pri full">Salvar ou enviar PDF</button><button class="btn full" data-act="fecharModal">Fechar</button></div>\`)`],
];
const medir = () => {
  const md = document.querySelector('#modal .md') || document.querySelector('.cfpag'); if (!md) return ['sem janela'];
  const r = md.getBoundingClientRect(), cs = getComputedStyle(md), pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight), out = [];
  if (md.scrollWidth > md.clientWidth + 1) out.push(`rolagem horizontal (${md.scrollWidth}>${md.clientWidth})`);
  const desc = e => (e.tagName.toLowerCase() + (e.name ? '[' + e.name + ']' : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') + ' "' + (e.textContent || e.value || '').trim().slice(0, 30) + '"');
  for (const e of md.querySelectorAll('*')) {
    const b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).display === 'none' || e.closest('.hide')) continue;
    if (b.right > r.right - pr + 1.5 || b.left < r.left + pl - 1.5) { if (!e.closest('.mh') && !['OPTION'].includes(e.tagName)) out.push('fora da margem: ' + desc(e) + ` [${Math.round(b.left - r.left)}..${Math.round(b.right - r.left)} de ${Math.round(r.width)}]`); }
    if (/^(BUTTON|A|SELECT)$/.test(e.tagName) || (e.tagName === 'INPUT' && !/checkbox|radio|hidden/.test(e.type)) || e.tagName === 'TEXTAREA') {
      if (b.height < 43.5 && e.offsetParent) out.push('alvo baixo ' + Math.round(b.height) + 'px: ' + desc(e));
    }
    if (!/INPUT|TEXTAREA|SELECT|svg|path/i.test(e.tagName) && e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') out.push('texto cortado: ' + desc(e));
  }
  return [...new Set(out)].slice(0, 25);
};
const browser = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--allow-file-access-from-files'] });
const rel = [];
for (const [vn, vw, vh] of [['cel', 390, 844], ['pc', 1280, 900]]) {
  for (const tema of ['escuro']) {
    const ctx = await browser.newContext({ viewport:{ width:vw, height:vh }, deviceScaleFactor:1, hasTouch:vn === 'cel', isMobile:vn === 'cel', colorScheme:process.env.TEMA === 'escuro' ? 'dark' : 'light' });
    const pg = await ctx.newPage(); pg.on('pageerror', e => rel.push(`[${vn}] ERRO JS: ${e.message}`));
    await pg.goto('file://' + pag); await pg.waitForFunction(() => window.__pronto, null, { timeout:20000 });
    for (const [nome, js] of casos) {
      if (filtro && !nome.includes(filtro)) continue;
      try {
        await pg.evaluate(c => { try { fecharModal(); } catch (e) {} ; eval(c); }, P + js);
        await pg.waitForTimeout(350);
        const m = await pg.evaluate(medir);
        rel.push(`[${vn}] ${nome}: ${m.length ? '\n   - ' + m.join('\n   - ') : 'ok'}`);
        // foto com a janela inteira: deixa a altura livre só para a foto
        const h = await pg.evaluate(() => { const md = document.querySelector('#modal .md'); return md ? md.scrollHeight + 40 : 900; });
        await pg.setViewportSize({ width:vw, height:Math.max(vh, h) }); await pg.waitForTimeout(150);
        await pg.screenshot({ path:path.join(saida, `${vn}${process.env.TEMA ? "-" + process.env.TEMA : ""}-${nome}.png`) });
        await pg.setViewportSize({ width:vw, height:vh });
      } catch (e) { rel.push(`[${vn}] ${nome}: FALHOU ${e.message.split('\n')[0]}`); }
    }
    // tela do funcionário (formulário aberto)
    if (!filtro || 'funcionario'.includes(filtro)) {
      await pg.evaluate(async () => { fecharModal(); CONFERIR = 'R'.repeat(40); confEst = null; delete document.getElementById('root').dataset.confk; render(); for (let k = 0; k < 40 && !(confEst && confEst.estado !== 'carregando'); k++) await wait(100); window.scrollTo(0, 0); });
      await pg.waitForTimeout(300);
      rel.push(`[${vn}] funcionario: ` + (await pg.evaluate(medir)).join(' | '));
      await pg.screenshot({ path:path.join(saida, `${vn}${process.env.TEMA ? "-" + process.env.TEMA : ""}-funcionario.png`), fullPage:true });
      await pg.evaluate(async () => { const f = document.querySelector('form[data-form=confFunc]'); f.querySelector('[name=nome]').value = 'Rodrigo'; f.querySelectorAll('.cfit').forEach((x, i) => { const r = x.querySelector('input[value=' + (i === 1 ? 'qtd' : i === 2 ? 'tipo' : 'ok') + ']'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles:true })); }); f.querySelector('[name=qtd_1]').value = '36'; f.querySelector('[name=tipo_2]').value = 'Beats GT'; f.dispatchEvent(new Event('submit', { cancelable:true, bubbles:true })); await wait(300); });
      await pg.screenshot({ path:path.join(saida, `${vn}${process.env.TEMA ? "-" + process.env.TEMA : ""}-funcionario-confirmar.png`), fullPage:true });
    }
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(path.join(saida, 'relatorio.txt'), rel.join('\n'));
console.log(rel.join('\n'));
