// Regras do calendário assinado (iPhone / Apple Watch). Sem Firebase: dá para testar no computador.
const crypto = require('crypto');
const TZ = 'America/Sao_Paulo';
const DIAS_FRENTE = 120, DIA = 86400000;
const diaISO = ms => new Intl.DateTimeFormat('en-CA', { timeZone:TZ, year:'numeric', month:'2-digit', day:'2-digit' }).format(ms);
const maisUm = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };

// Monta a lista de eventos: tarefas da empresa abertas com prazo (atrasadas vão para hoje) e lembretes para este usuário.
function eventos({ tarefas = [], lembretes = [], uid, agora }) {
  const hoje = diaISO(agora), limite = diaISO(agora + DIAS_FRENTE * DIA), out = [];
  for (const t of tarefas) {
    if (!t || t.feita || !/^\d{4}-\d{2}-\d{2}$/.test(t.prazo || '') || t.prazo > limite) continue;
    const atrasada = t.prazo < hoje;
    out.push({ uid:t.id + '@tarefa.g356', dia:atrasada ? hoje : t.prazo,
      titulo:(atrasada ? 'Atrasada: ' : '') + String(t.titulo || 'Tarefa'),
      notas:[t.responsavel ? 'Responsável: ' + t.responsavel : '', atrasada ? 'Prazo era ' + t.prazo.split('-').reverse().join('/') : ''].filter(Boolean).join('\n') });
  }
  for (const l of lembretes) {
    if (!l || l.concluido || !Array.isArray(l.para) || !l.para.includes(uid)) continue;
    const q = Number(l.quando); if (!q) continue;
    if (diaISO(q) < hoje) {
      if (l.seNao !== 'fica') continue;
      out.push({ uid:l.id + '@lembrete.g356', dia:hoje, titulo:'Pendente: ' + String(l.titulo || 'Lembrete'), notas:String(l.notas || '') });
    } else if (diaISO(q) <= limite) out.push({ uid:l.id + '@lembrete.g356', inicio:q, fim:q + 30 * 60000, titulo:String(l.titulo || 'Lembrete'), notas:String(l.notas || '') });
  }
  return out;
}
const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const utc = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
// dobra linha em 75 bytes sem quebrar caractere (regra do formato de calendário)
function dobra(l) {
  const out = []; let cur = '', lim = 75;
  for (const ch of l) { if (Buffer.byteLength(cur + ch) > lim) { out.push(cur); cur = ' '; lim = 75; } cur += ch; }
  out.push(cur); return out.join('\r\n');
}
function ics(evs, agora) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//356 Gestao//Calendario//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:356 · Tarefas', 'X-WR-TIMEZONE:' + TZ, 'REFRESH-INTERVAL;VALUE=DURATION:PT15M', 'X-PUBLISHED-TTL:PT15M'];
  for (const e of evs) {
    L.push('BEGIN:VEVENT', 'UID:' + e.uid, 'DTSTAMP:' + utc(agora));
    if (e.dia) { const d = e.dia.replace(/-/g, ''); L.push('DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + maisUm(e.dia).replace(/-/g, ''), 'TRANSP:TRANSPARENT'); }
    else L.push('DTSTART:' + utc(e.inicio), 'DTEND:' + utc(e.fim));
    L.push('SUMMARY:' + esc(e.titulo.slice(0, 200)));
    if (e.notas) L.push('DESCRIPTION:' + esc(e.notas.slice(0, 500)));
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(dobra).join('\r\n') + '\r\n';
}
const novoToken = () => crypto.randomBytes(30).toString('base64url');
const hashToken = t => crypto.createHash('sha256').update(String(t)).digest('hex');
module.exports = { eventos, ics, novoToken, hashToken, diaISO };
