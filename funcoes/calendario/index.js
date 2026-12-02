// Cloud Function (2ª geração, HTTP) do calendário assinado.
// GET  ?t=TOKEN  -> devolve o calendário (.ics) da pessoa dona do link (tarefas da empresa + lembretes dela; nada do Pessoal).
// POST {acao:'gerar'|'desligar'} com "Authorization: Bearer <token de login>" -> cria/troca ou desliga o link da pessoa.
// O link fica guardado só como hash em sistema/calendarios (o app e o navegador não leem sistema/).
const functions = require('@google-cloud/functions-framework');
const admin = require('firebase-admin');
const lib = require('./lib');
admin.initializeApp();
const db = admin.firestore();
const EMPRESA = '356';
const ORIGENS = ['https://lpalmeidacastro.github.io'];
const URL_BASE = 'https://southamerica-east1-gestao-356.cloudfunctions.net/calendario';

async function gerarOuDesligar(req, res) {
  const m = /^Bearer (.+)$/.exec(req.get('Authorization') || '');
  if (!m) return res.status(401).json({ erro:'Faça login de novo.' });
  let u; try { u = await admin.auth().verifyIdToken(m[1]); } catch (e) { return res.status(401).json({ erro:'Faça login de novo.' }); }
  const perfil = await db.doc(`usuarios/${u.uid}`).get();
  if (!perfil.exists || perfil.data().empresaId !== EMPRESA) return res.status(403).json({ erro:'Sem acesso.' });
  const refUid = db.doc(`sistema/calendariosUid/lista/${u.uid}`), antigo = await refUid.get();
  const b = db.batch();
  if (antigo.exists && antigo.data().hash) b.delete(db.doc(`sistema/calendarios/lista/${antigo.data().hash}`));
  const acao = (req.body && req.body.acao) || 'gerar';
  if (acao === 'desligar') { b.delete(refUid); await b.commit(); return res.json({ ok:true }); }
  const token = lib.novoToken(), hash = lib.hashToken(token), em = admin.firestore.FieldValue.serverTimestamp();
  b.set(db.doc(`sistema/calendarios/lista/${hash}`), { uid:u.uid, criadoEm:em });
  b.set(refUid, { hash, criadoEm:em });
  await b.commit();
  res.json({ url:`${URL_BASE}?t=${token}` });
}

async function calendario(req, res) {
  const t = String(req.query.t || '');
  if (t.length < 30) return res.status(404).send('Link inválido.');
  const reg = await db.doc(`sistema/calendarios/lista/${lib.hashToken(t)}`).get();
  if (!reg.exists) return res.status(404).send('Este link foi trocado ou desligado. Gere um novo no app.');
  const uid = reg.data().uid, agora = Date.now();
  const [tq, lq] = await Promise.all([
    db.collection(`empresas/${EMPRESA}/tarefas`).where('feita', '==', false).get(),
    db.collection(`empresas/${EMPRESA}/lembretes`).where('para', 'array-contains', uid).get(),
  ]);
  const evs = lib.eventos({ tarefas:tq.docs.map(d => ({ id:d.id, ...d.data() })), lembretes:lq.docs.map(d => ({ id:d.id, ...d.data() })), uid, agora });
  res.set('Content-Type', 'text/calendar; charset=utf-8').set('Cache-Control', 'private, max-age=300').send(lib.ics(evs, agora));
}

functions.http('calendario', async (req, res) => {
  const o = req.get('Origin');
  if (ORIGENS.includes(o)) { res.set('Access-Control-Allow-Origin', o).set('Vary', 'Origin'); }
  if (req.method === 'OPTIONS') return res.set('Access-Control-Allow-Methods', 'GET, POST').set('Access-Control-Allow-Headers', 'Authorization, Content-Type').set('Access-Control-Max-Age', '3600').status(204).send('');
  try {
    if (req.method === 'POST') return await gerarOuDesligar(req, res);
    if (req.method === 'GET') return await calendario(req, res);
    res.status(405).send('');
  } catch (e) { console.error(e); res.status(500).send('Erro no servidor. Tente de novo.'); }
});
