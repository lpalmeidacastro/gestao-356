// Testes do calendário assinado (funcoes/calendario/lib.js). Uso: node testes/calendario.test.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../funcoes/calendario/lib.js');
let ok = 0, ruim = 0;
const T = (n, c) => { if (c) ok++; else { ruim++; console.log('FAIL ' + n); } };
const ms = (d, h) => Date.parse(`${d}T${h}:00-03:00`);
const agora = ms('2026-12-02', '20:00');
const tar = [
  { id:'t1', titulo:'Pagar Enel', prazo:'2026-12-02', feita:false, responsavel:'Lucas', setor:'bebidas' },
  { id:'t2', titulo:'Inventário', prazo:'2026-11-28', feita:false },
  { id:'t3', titulo:'Feita', prazo:'2026-12-02', feita:true },
  { id:'t4', titulo:'Sem prazo', prazo:'', feita:false },
  { id:'t5', titulo:'Daqui 1 ano', prazo:'2027-12-30', feita:false },
  { id:'t6', titulo:'Semana que vem', prazo:'2026-12-09', feita:false },
];
const lem = [
  { id:'l1', titulo:'Reunião, banco; ok', notas:'levar\ndocs', quando:ms('2026-12-03','14:30'), para:['u1'], concluido:false },
  { id:'l2', titulo:'Só da Eliana', quando:ms('2026-12-03','10:00'), para:['u2'], concluido:false },
  { id:'l3', titulo:'Concluído', quando:ms('2026-12-03','11:00'), para:['u1'], concluido:true },
  { id:'l4', titulo:'Antigo', quando:ms('2026-10-01','11:00'), para:['u1'], concluido:false, seNao:'some' },
  { id:'l5', titulo:'Ficou pendente', quando:ms('2026-12-01','09:00'), para:['u1'], concluido:false, seNao:'fica' },
];
const ev = C.eventos({ tarefas:tar, lembretes:lem, uid:'u1', agora });
const by = id => ev.find(e => e.uid.startsWith(id + '@'));
T('tarefa do dia entra no dia, dia inteiro', by('t1') && by('t1').dia === '2026-12-02' && by('t1').titulo === 'Pagar Enel');
T('tarefa atrasada aparece hoje marcada', by('t2') && by('t2').dia === '2026-12-02' && /^Atrasada/.test(by('t2').titulo));
T('tarefa feita não entra', !by('t3'));
T('tarefa sem prazo não entra', !by('t4'));
T('tarefa além de 120 dias não entra', !by('t5'));
T('tarefa futura entra no prazo', by('t6') && by('t6').dia === '2026-12-09');
T('lembrete meu entra com hora', by('l1') && by('l1').inicio === ms('2026-12-03','14:30'));
T('lembrete de outra pessoa não entra', !by('l2'));
T('lembrete concluído não entra', !by('l3'));
T('lembrete antigo que some não entra', !by('l4'));
T('lembrete pendente que fica aparece hoje', by('l5') && by('l5').dia === '2026-12-02' && /^Pendente/.test(by('l5').titulo));
const ics = C.ics(ev, agora);
T('ics começa e termina certo', ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'));
T('ics tem nome do calendário', /X-WR-CALNAME:356 · Tarefas/.test(ics));
T('ics escapa vírgula, ponto e vírgula e quebra', ics.includes('SUMMARY:Reunião\\, banco\; ok') && ics.includes('levar\\ndocs'));
T('ics dia inteiro', ics.includes('DTSTART;VALUE=DATE:20261202') && ics.includes('DTEND;VALUE=DATE:20261203'));
T('ics hora em UTC', ics.includes('DTSTART:20261203T173000Z'));
T('ics linhas até 75 bytes', ics.split('\r\n').every(l => Buffer.byteLength(l) <= 75));
T('ics sem alarme (o app já avisa)', !ics.includes('VALARM'));
T('token novo é longo e aleatório', C.novoToken().length >= 40 && C.novoToken() !== C.novoToken());
T('hash do token é estável', C.hashToken('abc') === C.hashToken('abc') && C.hashToken('abc') !== 'abc');
console.log(`${ok} ok, ${ruim} falhas`); process.exit(ruim ? 1 : 0);
