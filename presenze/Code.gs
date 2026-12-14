/**
 * PRESENZE CANTIERE AKANTHOS — archivio su Foglio Google (Apps Script)
 * © 2026 Nicola Fadini – Tutti i diritti riservati
 *
 * Fogli:
 *   Utenti     nome utente | PIN | nome | ruolo | attivo (sì/no)
 *   Giornate   elenco leggibile delle giornate, riscritto a ogni modifica
 *   Cantieri   elenco leggibile dei cantieri con tariffe
 *   Dati       dati completi usati dall'app (non modificare a mano)
 *
 * Lettura dei preventivi e delle determine (facoltativa): in Apps Script,
 * Impostazioni progetto → Proprietà script, aggiungi ANTHROPIC_API_KEY.
 * Facoltativo: ANTHROPIC_MODEL (predefinito claude-sonnet-5-5).
 *
 * Pubblicazione: Esegui il deployment → Nuovo deployment → Applicazione web,
 * Esegui come: Me, Chi ha accesso: Chiunque.
 */

var APP = 'Presenze cantiere';
var TOKEN_DAYS = 90;
var SH_USERS = 'Utenti', SH_DATA = 'Dati', SH_GIORNATE = 'Giornate', SH_CANT = 'Cantieri';

function setup() {
  var ss = SpreadsheetApp.getActive();
  var u = ss.getSheetByName(SH_USERS) || ss.insertSheet(SH_USERS);
  if (u.getLastRow() === 0) {
    u.appendRow(['nome utente', 'PIN', 'nome', 'ruolo', 'attivo']);
    u.appendRow(['fadini', '1234', 'Fadini Nicola', 'responsabile', 'sì']);
    u.getRange('B:B').setNumberFormat('@');
    u.setFrozenRows(1); u.getRange(1, 1, 1, 5).setFontWeight('bold');
  }
  var d = ss.getSheetByName(SH_DATA) || ss.insertSheet(SH_DATA);
  if (d.getLastRow() === 0) {
    d.appendRow(['percorso', 'dati', 'aggiornato', 'da', 'eliminato']);
    d.setFrozenRows(1); d.getRange(1, 1, 1, 5).setFontWeight('bold');
  }
  if (!ss.getSheetByName(SH_GIORNATE)) ss.insertSheet(SH_GIORNATE);
  if (!ss.getSheetByName(SH_CANT)) ss.insertSheet(SH_CANT);
  var def = ss.getSheetByName('Foglio1') || ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);
  rebuildLists_();
  return 'Pronto: ' + ss.getName();
}

/* ---------------------------------------------------------------- HTTP */
function doGet() { return json_({ ok: true, app: APP, foglio: SpreadsheetApp.getActive().getName() }); }

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return json_({ error: 'Richiesta non valida', code: 'bad_request' }); }
  try {
    if (req.action === 'login') return json_(login_(req));
    var user = auth_(req.token);
    switch (req.action) {
      case 'pull': return json_(pull_(req, user));
      case 'push': return json_(push_(req, user));
      case 'chiedi': return json_({ json: chiedi_(req) });
      case 'logout': PropertiesService.getScriptProperties().deleteProperty('tok_' + req.token); return json_({ ok: true });
      default: return json_({ error: 'Azione sconosciuta', code: 'bad_request' });
    }
  } catch (x) {
    return json_({ error: String(x.message || x), code: x.code || 'error' });
  }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail_(msg, code) { var e = new Error(msg); e.code = code; throw e; }

/* ---------------------------------------------------------------- utenti */
function users_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(SH_USERS);
  if (!sh) fail_('Archivio non inizializzato: esegui setup', 'error');
  var v = sh.getDataRange().getDisplayValues(), out = {};
  for (var i = 1; i < v.length; i++) {
    var name = String(v[i][0]).trim().toLowerCase();
    if (!name) continue;
    out[name] = { username: name, pin: String(v[i][1]).trim(), nome: String(v[i][2]).trim() || v[i][0],
      ruolo: String(v[i][3]).trim().toLowerCase() || 'responsabile', attivo: !/^(no|n|false|0)$/i.test(String(v[i][4]).trim()) };
  }
  return out;
}
function login_(req) {
  var name = String(req.username || '').trim().toLowerCase(), pin = String(req.pin || '').trim();
  var cache = CacheService.getScriptCache(), key = 'fail_' + name, fails = Number(cache.get(key) || 0);
  if (fails >= 8) fail_('Troppi tentativi: riprova tra qualche minuto', 'rate_limited');
  var u = users_()[name];
  if (!u || !u.attivo || u.pin !== pin) { cache.put(key, String(fails + 1), 600); fail_('Nome utente o PIN non corretti', 'unauthenticated'); }
  cache.remove(key);
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('tok_' + token, JSON.stringify({ u: name, exp: Date.now() + TOKEN_DAYS * 864e5 }));
  return { token: token, user: pub_(u), archivio: SpreadsheetApp.getActive().getName(), ai: hasAi_() };
}
function pub_(u) { return { username: u.username, nome: u.nome, ruolo: u.ruolo }; }
function auth_(token) {
  if (!token) fail_('Accesso richiesto', 'unauthenticated');
  var raw = PropertiesService.getScriptProperties().getProperty('tok_' + token);
  if (!raw) fail_('Accesso scaduto', 'unauthenticated');
  var t = JSON.parse(raw);
  if (t.exp < Date.now()) { PropertiesService.getScriptProperties().deleteProperty('tok_' + token); fail_('Accesso scaduto', 'unauthenticated'); }
  var u = users_()[t.u];
  if (!u || !u.attivo) fail_('Utente non più attivo', 'unauthenticated');
  return pub_(u);
}

/* ---------------------------------------------------------------- dati */
function dataSheet_() { return SpreadsheetApp.getActive().getSheetByName(SH_DATA); }
function readAll_() {
  var sh = dataSheet_(), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 5).getValues().map(function (r, i) {
    return { row: i + 2, path: String(r[0]), json: String(r[1]), updated: Number(r[2]) || 0, by: String(r[3]), deleted: r[4] === true || r[4] === 'TRUE' };
  });
}
function pull_(req, user) {
  var since = Number(req.since) || 0, now = Date.now();
  var docs = readAll_().filter(function (r) { return r.path && r.updated > since; }).map(function (r) {
    var o = { path: r.path, updated: r.updated };
    if (r.deleted) o.deleted = true; else { try { o.data = JSON.parse(r.json); } catch (x) { o.deleted = true; } }
    return o;
  });
  return { docs: docs, now: now, user: user, ai: hasAi_() };
}
function push_(req, user) {
  var ops = req.ops || [], refused = [];
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = dataSheet_(), idx = {};
    readAll_().forEach(function (r) { idx[r.path] = r.row; });
    var now = Date.now(), touched = false;
    ops.forEach(function (op, i) {
      var path = String(op.path || '');
      if (!/^(presenze|giorni|config)\/[A-Za-z0-9_\-]+$/.test(path)) { refused.push(path); return; }
      var json = op.del ? '' : JSON.stringify(op.data || {});
      if (json.length > 49000) { refused.push(path); return; }
      var vals = [[path, json, now + i, user.username, !!op.del]];
      if (idx[path]) sh.getRange(idx[path], 1, 1, 5).setValues(vals);
      else { sh.appendRow(vals[0]); idx[path] = sh.getLastRow(); }
      touched = true;
    });
    if (touched) { try { rebuildLists_(); } catch (x) {} }
  } finally { lock.releaseLock(); }
  return { refused: refused, now: Date.now() };
}

/* ---------------------------------------------------------------- fogli leggibili */
function rebuildLists_() {
  var ss = SpreadsheetApp.getActive(), cfg = {}, pres = [];
  readAll_().forEach(function (r) {
    if (r.deleted) return;
    var d; try { d = JSON.parse(r.json); } catch (x) { return; }
    if (r.path === 'config/principale') cfg = d;
    else if (r.path.indexOf('presenze/') === 0) pres.push(d);
  });
  var cant = {}; (cfg.cantieri || []).forEach(function (c) { cant[c.id] = c; });
  var rows = pres.sort(function (a, b) { return String(b.data).localeCompare(String(a.data)); }).map(function (e) {
    var c = cant[e.cantiereId] || {};
    return [e.data || '', c.nome || e.cantiere || '', c.committente || '', e.attivita || '',
      (e.righe || []).map(function (p) { return (p.nome || '') + ' ' + (p.livello || '') + ' liv. ' + p.ore; }).join('; '),
      (e.voci || []).map(function (v) { return v.nome + ' ' + v.q + ' ' + (v.unita || ''); }).join('; '),
      e.orario && e.orario.inizio ? e.orario.inizio + '–' + e.orario.fine : '', e.contabilizzato ? 'sì' : '', e.note || ''];
  });
  writeSheet_(ss.getSheetByName(SH_GIORNATE) || ss.insertSheet(SH_GIORNATE),
    ['Data', 'Cantiere', 'Committente', 'Attività', 'Persone', 'Altre voci', 'Orario', 'Contabilizzata', 'Note'], rows);
  var t = function (c, k) { return c.tariffe && c.tariffe[k] ? c.tariffe[k] : ''; };
  var rows2 = (cfg.cantieri || []).map(function (c) {
    return [c.nome || '', c.committente || '', c.responsabile || '', c.tariffazione || 'ore', t(c, 'I'), t(c, 'III'), t(c, 'gI'), t(c, 'gIII'),
      (c.fattura && c.fattura.importo) || '', (c.fattura && c.fattura.cig) || '', c.chiuso ? 'chiuso' : ''];
  });
  writeSheet_(ss.getSheetByName(SH_CANT) || ss.insertSheet(SH_CANT),
    ['Cantiere', 'Committente', 'Responsabile', 'Tariffazione', 'I liv €/h', 'III liv €/h', 'I liv €/gg', 'III liv €/gg', 'Importo affidato', 'CIG', 'Stato'], rows2);
}
function writeSheet_(sh, head, rows) {
  sh.clearContents();
  var all = [head].concat(rows);
  sh.getRange(1, 1, all.length, head.length).setValues(all);
  sh.getRange(1, 1, 1, head.length).setFontWeight('bold');
  sh.setFrozenRows(1);
}

/* ---------------------------------------------------------------- lettura documenti con Claude */
function hasAi_() { return !!PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY'); }
function chiedi_(req) {
  var key = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!key) fail_('Lettura automatica non attiva: manca la chiave nelle Proprietà script', 'no_ai');
  var prompt = String(req.prompt || '');
  if (!prompt || prompt.length > 300000) fail_('Testo non valido', 'bad_request');
  var model = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_MODEL') || 'claude-sonnet-5-5';
  var res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    payload: JSON.stringify({ model: model, max_tokens: 4000, messages: [{ role: 'user', content: prompt }] })
  });
  var code = res.getResponseCode(), body = res.getContentText();
  if (code !== 200) fail_('La richiesta a Claude non è riuscita (' + code + ')', 'ai_error');
  var out = JSON.parse(body), text = (out.content || []).map(function (c) { return c.text || ''; }).join('');
  var a = text.indexOf('{'), z = text.lastIndexOf('}');
  if (a < 0 || z < a) fail_('Risposta non leggibile', 'ai_error');
  return JSON.parse(text.slice(a, z + 1));
}
