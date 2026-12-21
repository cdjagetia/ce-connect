/* CE Connect — 📒 रोजमेल v2 (चौधरी जी का रोज़ का हिसाब · एंट्री: देवराज, बोलकर)
   बिक्री · खर्च · खरीद बिल (GST) · नकद इधर-उधर · स्टॉक · नोट-वार गल्ला · PDF + WhatsApp
   Plugs into app.js via window.CE — app.js / labour.js / site.js are not edited. System by P Jagetia & Associates · v2 */

// ═════════════ Voice / text parser (also runs in Node for tests) ═════════════
(function (root) {
'use strict';
const U = {
  'शून्य': 0, 'जीरो': 0, 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाच': 5, 'छह': 6, 'छः': 6, 'छे': 6, 'छै': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'नो': 9, 'दस': 10,
  'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'पन्द्रह': 15, 'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20,
  'इक्कीस': 21, 'बाईस': 22, 'बाइस': 22, 'तेईस': 23, 'तेइस': 23, 'चौबीस': 24, 'पच्चीस': 25, 'छब्बीस': 26, 'सत्ताईस': 27, 'सताइस': 27, 'अट्ठाईस': 28, 'अठाईस': 28, 'अट्ठाइस': 28, 'उनतीस': 29, 'तीस': 30,
  'इकतीस': 31, 'इकत्तीस': 31, 'बत्तीस': 32, 'तैंतीस': 33, 'तेंतीस': 33, 'चौंतीस': 34, 'चौतीस': 34, 'पैंतीस': 35, 'पैतीस': 35, 'छत्तीस': 36, 'सैंतीस': 37, 'सेंतीस': 37, 'अड़तीस': 38, 'अडतीस': 38, 'उनतालीस': 39, 'चालीस': 40,
  'इकतालीस': 41, 'बयालीस': 42, 'बियालीस': 42, 'तैंतालीस': 43, 'तेंतालीस': 43, 'तैतालीस': 43, 'चवालीस': 44, 'चौवालीस': 44, 'चौंवालीस': 44, 'पैंतालीस': 45, 'पैतालीस': 45, 'छियालीस': 46, 'सैंतालीस': 47, 'अड़तालीस': 48, 'अडतालीस': 48, 'उनचास': 49, 'पचास': 50,
  'इक्यावन': 51, 'बावन': 52, 'तिरपन': 53, 'त्रेपन': 53, 'चौवन': 54, 'चव्वन': 54, 'पचपन': 55, 'छप्पन': 56, 'सत्तावन': 57, 'अट्ठावन': 58, 'अठावन': 58, 'उनसठ': 59, 'साठ': 60,
  'इकसठ': 61, 'बासठ': 62, 'तिरसठ': 63, 'चौंसठ': 64, 'चौसठ': 64, 'पैंसठ': 65, 'छियासठ': 66, 'सड़सठ': 67, 'सडसठ': 67, 'अड़सठ': 68, 'अडसठ': 68, 'उनहत्तर': 69, 'सत्तर': 70,
  'इकहत्तर': 71, 'बहत्तर': 72, 'तिहत्तर': 73, 'चौहत्तर': 74, 'पचहत्तर': 75, 'छिहत्तर': 76, 'सतहत्तर': 77, 'अठहत्तर': 78, 'उन्यासी': 79, 'उनासी': 79, 'अस्सी': 80,
  'इक्यासी': 81, 'बयासी': 82, 'तिरासी': 83, 'चौरासी': 84, 'पचासी': 85, 'छियासी': 86, 'सत्तासी': 87, 'अट्ठासी': 88, 'अठासी': 88, 'नवासी': 89, 'नब्बे': 90,
  'इक्यानवे': 91, 'बानवे': 92, 'बानबे': 92, 'तिरानवे': 93, 'चौरानवे': 94, 'पचानवे': 95, 'पंचानवे': 95, 'छियानवे': 96, 'सत्तानवे': 97, 'अट्ठानवे': 98, 'अठानवे': 98, 'निन्यानवे': 99, 'निन्यानबे': 99
};
const M = { 'सौ': 100, 'सो': 100, 'हजार': 1000, 'हज़ार': 1000, 'हजा': 1000, 'लाख': 100000, 'लाक': 100000, 'करोड': 10000000 };
const FR = { 'सवा': 0.25, 'डेढ': 1.5, 'डेड': 1.5, 'ढाई': 2.5, 'ढाइ': 2.5, 'अढाई': 2.5, 'साढे': 0.5, 'साडे': 0.5, 'पौने': -0.25, 'पोने': -0.25 };
const nk = s => String(s || '').replace(/\u093C/g, '').replace(/\u0901/g, '\u0902');   // remove nukta, chandrabindu → anusvara
const UN = {}; Object.keys(U).forEach(k => UN[nk(k)] = U[k]);
const MN = {}; Object.keys(M).forEach(k => MN[nk(k)] = M[k]);
const FN = {}; Object.keys(FR).forEach(k => FN[nk(k)] = FR[k]);

const DEF_ITEMS = [{ name: 'पावर', alias: 'power, पॉवर, पोवर' }, { name: 'DF Roll', alias: 'df, डीएफ, डी एफ, डीएफ रोल, डिफ' }, { name: 'AED', alias: 'aed, एईडी, ए ई डी, एइडी' }];
const esc_ = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function itemRegexes(items) {
  return (items && items.length ? items : DEF_ITEMS).map((it, i) => {
    const names = [it.name].concat(String(it.alias || '').split(/[,;]/)).map(x => nk(x).toLowerCase().trim()).filter(x => x.length >= 2).sort((a, b) => b.length - a.length);
    return { i, name: it.name, re: new RegExp('(?<=^|\\s|,)(' + names.map(n => esc_(n).replace(/\\? /g, '\\s?')).join('|') + ')(?=\\s|,|$)', 'g') };
  });
}
function norm(s, ctx) {
  s = nk(String(s || '')).toLowerCase();
  s = s.replace(/(\d),(?=\d)/g, '$1').replace(/₹|rs\.?/g, ' ').replace(/[।|;:]/g, ' , ').replace(/,/g, ' , ').replace(/[×x\*]/g, ' ');
  const B = '(?<=^|\\s|,)', E = '(?=\\s|,|$)';
  s = s.replace(new RegExp(B + '(फोन\\s?पे|फ़ोन\\s?पे|phone\\s?pe|phonepe|पेटीएम|paytm|गूगल\\s?पे|gpay|upi|यूपीआई|ऑनलाइन)' + E, 'g'), ' §UPI ');
  s = s.replace(new RegExp(B + '(बैंक|bank|neft|rtgs|imps|चेक)' + E, 'g'), ' §BANK ');
  s = s.replace(new RegExp(B + '(नकद|नगद|नगदी|कैश|केश|cash|रोकड)' + E, 'g'), ' §CASH ');
  (ctx && ctx.itemRe || itemRegexes()).forEach(r => { s = s.replace(r.re, ' §I' + r.i + ' '); });
  return s.replace(/\s+/g, ' ').trim();
}
const FILL = new Set(['पेटी', 'पेटियां', 'पेटिया', 'नग', 'बॉक्स', 'बाक्स', 'बोक्स', 'पीस', 'रेट', 'रुपये', 'रुपए', 'रूपये', 'रूपए', 'रु', 'रुपया', 'का', 'की', 'के', 'में', 'वाला', 'वाले', 'आया', 'आए', 'आये', 'जमा', 'दिया', 'दिए', 'दिये', 'गया', 'गए', 'और', 'रोल', 'माल', 'से', 'खाते', 'खाता', 'अकाउंट', 'बंडल', 'बोरी']);

function tokens(text, ctx) {
  const raw = norm(text, ctx).split(' ').filter(Boolean);
  const out = []; let total = 0, cur = 0, active = false, frac = null, last = '';
  const isKW = w => w && w[0] === '§';
  const isItem = w => isKW(w) && w[1] === 'I';
  const flush = () => { if (active) out.push({ t: 'N', v: Math.round(total + cur), s: last }); total = 0; cur = 0; active = false; frac = null; last = ''; };
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i], nx = raw[i + 1];
    let u = null;
    if (/^\d+(\.\d+)?$/.test(w)) u = parseFloat(w); else if (w in UN) u = UN[w];
    if (u !== null) {
      if (active && (cur > 0 && cur < 100 && frac === null)) flush();
      else if (active && (total > 0 || cur >= 100) && isItem(nx) && u < 100) flush();
      else if (active && (total > 0 || cur >= 100) && /^\d+$/.test(w) && u >= 100) flush();
      if (frac !== null) { u = frac === 0.5 ? u + 0.5 : frac === -0.25 ? u - 0.25 : frac === 0.25 ? u + 0.25 : u; frac = null; }
      cur += u; active = true; last += (last ? ' ' : '') + w; continue;
    }
    if (w in FN) { if (active && total + cur >= 100) flush(); const f = FN[w]; if (f >= 1) cur = f; else frac = f; active = true; last += (last ? ' ' : '') + w; continue; }
    if (w in MN && (active || frac !== null)) { const m = MN[w]; if (frac !== null && cur === 0) { cur = 1 + frac; frac = null; } if (m === 100) cur = (cur || 1) * 100; else { total += (cur || 1) * m; cur = 0; } active = true; last += ' ' + w; continue; }
    if (w in MN && !active) { out.push({ t: 'N', v: MN[w], s: w }); continue; }
    flush();
    if (w === ',') { out.push({ t: ',' }); continue; }
    if (isKW(w)) { out.push({ t: 'K', v: w.slice(1) }); continue; }
    out.push({ t: 'W', v: w });
  }
  flush();
  return out;
}
function ctxOf(opts) { opts = opts || {}; return { itemRe: itemRegexes(opts.items), items: (opts.items && opts.items.length ? opts.items : DEF_ITEMS), accts: (opts.accts || []).map(a => a.name || a) }; }
function acctFromWord(w, accts) { const x = nk(w).toLowerCase(); return accts.find(a => nk(a).toLowerCase() === x || (x.length >= 3 && nk(a).toLowerCase().indexOf(x) === 0)) || ''; }

// "संजु भाव पीपलगांव, चार पेटी पावर तीन हज़ार, दो डीएफ तैंतालीस सौ, नकद दस हज़ार, फोनपे पाँच हज़ार मुकेश"
function parseSale(text, opts) {
  const ctx = ctxOf(opts), tk = tokens(text, ctx), res = { party: '', items: [], pays: [], note: '', warn: [] };
  let i = 0; const nameW = [];
  while (i < tk.length && tk[i].t === 'W') { nameW.push(tk[i].v); i++; }
  res.party = nameW.join(' ').trim();
  const rest = tk.slice(i), used = new Set(), noteW = [];
  const nextNum = j => { for (let k = j + 1; k < rest.length; k++) { if (rest[k].t === 'N') return used.has(k) ? -1 : k; if (rest[k].t === 'K' || rest[k].t === ',') return -1; } return -1; };
  const prevNum = j => { for (let k = j - 1; k >= 0; k--) { if (rest[k].t === 'N') return used.has(k) ? -1 : k; if (rest[k].t === 'K' || rest[k].t === ',') return -1; } return -1; };
  const qtyOfNext = k => k >= 0 && rest[k + 1] && rest[k + 1].t === 'K' && rest[k + 1].v[0] === 'I';
  rest.forEach((x, j) => {
    if (x.t !== 'K') return;
    if (x.v === 'CASH' || x.v === 'UPI' || x.v === 'BANK') {
      let a = nextNum(j); if (a < 0) a = prevNum(j);
      const mode = x.v === 'CASH' ? 'CASH' : x.v;
      if (a >= 0) {
        used.add(a); let acct = '';
        if (mode !== 'CASH') for (let k = Math.max(0, j - 2); k < Math.min(rest.length, a + 4); k++) if (rest[k].t === 'W') { const ac = acctFromWord(rest[k].v, ctx.accts); if (ac) { acct = ac; used.add('w' + k); break; } }
        res.pays.push({ mode, amt: rest[a].v, acct });
      } else res.warn.push((mode === 'CASH' ? 'नकद' : mode === 'UPI' ? 'PhonePe' : 'बैंक') + ' की रकम नहीं सुनी');
      return;
    }
    if (x.v[0] !== 'I') return;
    const item = ctx.items[+x.v.slice(1)].name;
    let q = prevNum(j), r = nextNum(j), qty = null, rate = null;
    if (qtyOfNext(r)) r = -1;
    if (q >= 0) { qty = rest[q].v; used.add(q); if (r >= 0) { rate = rest[r].v; used.add(r); } }
    else if (r >= 0) {
      const n2 = nextNum(r), r2 = qtyOfNext(n2) ? -1 : n2;
      if (r2 >= 0 && rest[r].v < 1000) { qty = rest[r].v; rate = rest[r2].v; used.add(r); used.add(r2); }
      else if (rest[r].v < 100) { qty = rest[r].v; used.add(r); }
      else { rate = rest[r].v; used.add(r); }
    }
    if (qty === null) { qty = 1; res.warn.push(item + ' के नग नहीं सुने — 1 माना'); }
    res.items.push({ item, qty, rate });
  });
  rest.forEach((x, j) => { if (x.t === 'W' && !FILL.has(x.v) && !used.has('w' + j)) noteW.push(x.v); if (x.t === 'N' && !used.has(j)) noteW.push(String(x.v)); });
  res.note = noteW.join(' ').trim();
  return res;
}

const WHO_MAP = { 'एन': 'N', 'n': 'N', 'डी': 'D', 'd': 'D', 'एम': 'M', 'm': 'M', 'बी': 'B', 'b': 'B', 'पी': 'P', 'p': 'P' };
const HEAD_KW = [
  [/दूध|सब्जी|सब्ज़ी|किराणा|किराना|राशन|आटा|घर|गैस|बिजली|पानी|टैंकर|दवा|दवाई/, 'घर'],
  [/डीजल|डीज़ल|पेट्रोल|तेल|पंप/, 'डीज़ल / पेट्रोल'],
  [/गाडी|गाड़ी|मशीन|टायर|रिपेयर|मिस्त्री|पार्ट|सर्विस|ट्रैक्टर|जेसीबी|पोकलेन|कम्प्रेसर/, 'गाड़ी / मशीन'],
  [/पगार|तनख्वाह|तनखा|मजदूरी|मज़दूरी|स्टाफ|ड्राइवर|हेल्पर|सैलरी|वेतन/, 'स्टाफ'],
  [/सरपंच|चुनाव|पंचायत|नाला|सड़क|सडक|वोट/, 'सरपंच / चुनाव']
];
// "नेमीनाथ बाबा पेट्रोल नब्बे हज़ार एन" · "7600 पर ग्यारह सौ" · "मजदूरी फोनपे से बीस हजार मुकेश"
function parseExpense(text, set) {
  set = set || {}; const vehicles = (set.vehicles || []).map(String), whoList = set.who || [], heads = set.heads || [], accts = (set.accts || []).map(a => a.name || a);
  const tk = tokens(text, ctxOf({ items: set.items, accts })), res = { desc: '', amount: 0, who: '', vehicle: '', head: '', mode: '', acct: '', warn: [] };
  const nums = tk.map((x, j) => x.t === 'N' ? j : -1).filter(j => j >= 0), used = new Set();
  if (nums.length > 1) { const vj = nums.find(j => vehicles.indexOf(String(tk[j].v)) >= 0); if (vj !== undefined) { res.vehicle = String(tk[vj].v); used.add(vj); } }
  const left = nums.filter(j => !used.has(j)); if (left.length) { const j = left[left.length - 1]; res.amount = tk[j].v; used.add(j); } else res.warn.push('रकम नहीं सुनी');
  const words = [];
  tk.forEach((x, j) => {
    if (x.t === 'W') {
      const w = x.v, wl = w.toLowerCase(), named = whoList.find(n => nk(n).toLowerCase() === wl);
      if (res.mode && res.mode !== 'CASH' && !res.acct) { const ac = acctFromWord(w, accts); if (ac) { res.acct = ac; return; } }
      if (!res.who && WHO_MAP[wl] && (whoList.indexOf(WHO_MAP[wl]) >= 0 || !whoList.length)) { res.who = WHO_MAP[wl]; return; }
      if (!res.who && named) { res.who = named; return; }
      words.push(w);
    } else if (x.t === 'K') { if (x.v === 'UPI' || x.v === 'BANK') res.mode = x.v; else if (x.v === 'CASH') res.mode = 'CASH'; else words.push(((set.items && set.items.length ? set.items : DEF_ITEMS)[+x.v.slice(1)] || {}).name || ''); }
    else if (x.t === 'N' && !used.has(j)) words.push(String(x.v));
  });
  if (res.mode && res.mode !== 'CASH' && !res.acct && res.who) { const ac = acctFromWord(res.who, accts); if (ac) res.acct = ac; }
  res.desc = words.filter(w => !['रुपये', 'रुपए', 'रु', 'का', 'के', 'दिया', 'दिए', 'दिये', 'खर्च', 'से'].includes(w)).join(' ').replace(/\s+,/g, ',').replace(/^,|,$/g, '').trim();
  if (res.vehicle && res.desc.indexOf(res.vehicle) < 0) res.desc = (res.vehicle + ' ' + res.desc).trim();
  for (const [re, h] of HEAD_KW) if (re.test(nk(text)) || re.test(text)) { res.head = h; break; }
  if (!res.head && res.vehicle) res.head = 'गाड़ी / मशीन';
  if (res.head && heads.length && heads.indexOf(res.head) < 0) res.head = '';
  return res;
}

// ── fuzzy party search (spelling-tolerant: संजु/संजू, काकडे/काकड़े) + mobile
const STOP = new Set(['जी', 'भाव', 'भाउ', 'भाऊ', 'सेठ', 'साहब', 'साब', 'श्री', 'मामाजी', 'मामा', 'c/o', '–', '-', '/', 'का', 'की', 'के', 'हिसाब', 'माल']);
function sk(s) { return nk(String(s || '')).toLowerCase().replace(/ू/g, 'ु').replace(/ी/g, 'ि').replace(/ं|ँ|्/g, '').replace(/ॉ/g, 'ो').replace(/ै/g, 'े').replace(/ौ/g, 'ो').replace(/ण/g, 'न').replace(/श|ष/g, 'स').replace(/व/g, 'ब').replace(/[()\[\]"'.,]/g, ' '); }
function words(s) { return sk(s).split(/\s+/).filter(w => w && !STOP.has(w)); }
function grams(w) { const g = new Set(); const x = ' ' + w + ' '; for (let i = 0; i < x.length - 1; i++) g.add(x.slice(i, i + 2)); return g; }
function dice(a, b) { if (a === b) return 1; const A = grams(a), B = grams(b); let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return 2 * n / (A.size + B.size); }
function scoreParty(q, p) {
  const digits = String(q).replace(/\D/g, ''); if (digits.length >= 4 && p.mobile && p.mobile.indexOf(digits) >= 0) return 1.4;
  const qw = words(q); if (!qw.length) return 0;
  const names = [p.name].concat(String(p.alias || '').split(/[,;]/)).filter(Boolean); let best = 0;
  names.forEach(nm => { const pw = words(nm); if (!pw.length) return; let tot = 0;
    qw.forEach(w => { let b = 0; pw.forEach(x => { let s = dice(w, x); if (x.indexOf(w) === 0 && w.length >= 2) s = Math.max(s, 0.6 + 0.4 * w.length / x.length); b = Math.max(b, s); }); tot += b; });
    best = Math.max(best, tot / qw.length); });
  if (String(p.id).toLowerCase() === String(q).trim().toLowerCase()) best = 1.5;
  return best;
}
function searchParties(q, list, n) { q = String(q || '').trim(); if (q.length < 2) return []; return list.map(p => ({ p, s: scoreParty(q, p) })).filter(x => x.s >= 0.5).sort((a, b) => b.s - a.s).slice(0, n || 8).map(x => Object.assign({ score: Math.round(x.s * 100) / 100 }, x.p)); }
root.RJParse = { tokens, parseSale, parseParty: parseSale, parseExpense, searchParties, scoreParty, norm };
})(typeof window !== 'undefined' ? window : module.exports);

// ═════════════ UI ═════════════
(function () {
'use strict';
if (typeof window === 'undefined') return;
const CE = window.CE; if (!CE) return;
const { api, routes, esc, toast, go, Q, refreshQueueBar, openFile, store } = CE;
const P = window.RJParse;
const $app = document.getElementById('app');
const $ = id => document.getElementById(id);
const val = id => { const el = $(id); return el ? String(el.value).trim() : ''; };
const todayL = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const inr = n => { n = Math.round(Number(n) || 0); const neg = n < 0, s = String(Math.abs(n)); const o = s.length <= 3 ? s : s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3); return (neg ? '−' : '') + o; };
const inr2 = n => { const v = Math.round((Number(n) || 0) * 100) / 100; return Number.isInteger(v) ? inr(v) : inr(Math.trunc(v)) + '.' + String(Math.abs(Math.round((v % 1) * 100))).padStart(2, '0'); };
const dmy = d => d ? d.slice(8, 10) + '-' + d.slice(5, 7) + '-' + d.slice(0, 4) : '';
const dayName = d => ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'][new Date(d + 'T12:00').getDay()];
const hm = ts => String(ts || '').slice(11, 16);
const cid = () => 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const me = () => CE.state.user || {};
const can = p => (me().perms || []).indexOf(p) >= 0;
const num = v => Number(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')) || 0;
const DEN = [500, 200, 100, 50, 20, 10];
const nSum = n => { n = n || {}; let s = num(n.c); DEN.forEach(d => s += d * num(n[d])); return Math.round(s); };
const nTxt = n => { n = n || {}; const p = []; DEN.forEach(d => { if (num(n[d])) p.push(d + '×' + n[d]); }); if (num(n.c)) p.push('सिक्के ₹' + n.c); return p.join(', '); };
const MOVES = { BANK_DEP: '🏦 गल्ले से बैंक में जमा', TO_OWNER: '👤 चौधरी जी को नकद दिया', FROM_STAFF: '💵 लड़के से नकद लिया', STAFF_SEND: '📲 लड़के ने खाते से आगे भेजा', EXCHANGE: '🔁 नोट बदली' };
const MODE_TXT = { CASH: '💵 नकद', UPI: '📱 PhonePe', BANK: '🏦 बैंक' };

// ── styles (navy & gold, big buttons, Tiro / Noto)
const css = `
.rj-top{background:radial-gradient(120% 150% at 100% 0%,var(--navy3),var(--navy2) 40%,var(--navy));color:#fff;border-radius:var(--radius);padding:15px 15px 13px;margin-bottom:12px;position:relative;overflow:hidden}
.rj-top:after{content:'';position:absolute;right:-46px;top:-60px;width:170px;height:170px;border-radius:50%;border:1px solid rgba(200,162,74,.3)}
.rj-top .eb{font:700 10.5px var(--num);letter-spacing:2px;color:var(--gold2)}
.rj-top .dt{display:flex;justify-content:space-between;align-items:center;margin-top:2px;font:700 17px var(--num);position:relative;z-index:1}
.rj-top .dt input{width:auto;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:5px 8px;font:700 13px var(--num)}
.rj-kp{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:11px;position:relative;z-index:1}
.rj-kp div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:8px 10px}
.rj-kp small{display:block;font-size:11.5px;opacity:.78}.rj-kp b{font:700 19px var(--num);letter-spacing:-.3px}
.rj-kp .now{background:linear-gradient(135deg,var(--gold),var(--gold2));color:var(--navy);border-color:var(--gold)}.rj-kp .now small{opacity:.85}
.rj-notes{display:flex;gap:6px;overflow-x:auto;margin-top:9px;position:relative;z-index:1;padding-bottom:2px}
.rj-notes span{flex:none;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:4px 8px;font:700 12px var(--num);white-space:nowrap}
.rj-notes span i{font-style:normal;color:var(--gold2)}
.rj-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
.rj-big{display:flex;flex-direction:column;align-items:flex-start;gap:6px;width:100%;border:0;border-radius:18px;padding:14px 13px;font:700 16.5px var(--font);cursor:pointer;text-align:left;box-shadow:var(--shadow-sm);min-height:104px}
.rj-big .i{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:21px;background:rgba(255,255,255,.6)}
.rj-big small{display:block;font:400 12px var(--font);opacity:.82}
.rj-g{background:linear-gradient(135deg,#E8F7EE,#D3F0DF);color:#065F46;border:1px solid #A7E3C0}
.rj-r{background:linear-gradient(135deg,#FDEDED,#FAD9D9);color:#991B1B;border:1px solid #F5B5B5}
.rj-b{background:linear-gradient(135deg,#EEF2F8,#E1E8F3);color:var(--navy);border:1px solid #CBD5E1}
.rj-y{background:linear-gradient(135deg,#FFF8E6,#FBEBC2);color:#7A5C14;border:1px solid #EBCB78}
.rj-line{display:flex;gap:10px;align-items:flex-start;padding:10px 2px;border-bottom:1px solid var(--line)}.rj-line:last-child{border-bottom:0}
.rj-line .m{flex:1;min-width:0}.rj-line .m b{font:700 15px var(--num)}.rj-line .m small{display:block;color:var(--muted);font-size:12.5px;line-height:1.4}
.rj-line .a{text-align:right;font:700 15px var(--num);white-space:nowrap}.rj-line .a.in{color:var(--green)}.rj-line .a.out{color:var(--red)}
.rj-line .act{display:flex;gap:4px;margin-top:5px;justify-content:flex-end}.rj-line .act button{border:1px solid var(--line);background:#fff;border-radius:9px;padding:4px 9px;font:700 12px var(--font);color:var(--navy);cursor:pointer}
.rj-line.del{opacity:.55}.rj-line.del b{text-decoration:line-through;color:var(--red)}
.rj-mic{display:flex;align-items:center;gap:13px;background:#fff;border:1.5px dashed #CBD5E1;border-radius:18px;padding:11px;margin-bottom:12px}
.rj-mic button{width:68px;height:68px;border-radius:50%;border:0;flex:none;font-size:29px;cursor:pointer;background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;box-shadow:0 10px 22px rgba(11,31,58,.25)}
.rj-mic button.on{background:linear-gradient(135deg,#DC2626,#F87171);animation:rjp 1.1s infinite}
@keyframes rjp{0%{box-shadow:0 0 0 0 rgba(220,38,38,.45)}70%{box-shadow:0 0 0 16px rgba(220,38,38,0)}100%{box-shadow:0 0 0 0 rgba(220,38,38,0)}}
.rj-mic .tx{flex:1;font-size:14.5px;color:var(--ink);min-height:40px}.rj-mic .tx i{color:var(--muted);font-style:normal;font-size:13px}
.rj-sug{border:1px solid var(--line);border-radius:14px;overflow:hidden;margin:6px 0 4px}
.rj-sug div{padding:10px 12px;border-bottom:1px solid var(--line);cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center;background:#fff}
.rj-sug div:last-child{border-bottom:0}.rj-sug b{font:700 15px var(--num)}.rj-sug small{color:var(--muted);font-size:12px}.rj-sug .bal{font:700 13px var(--num);white-space:nowrap}
.rj-pick{background:#FFF8E6;border:1.5px solid var(--gold);border-radius:14px;padding:10px 12px;margin:6px 0}
.rj-pick .x{border:0;background:#fff;border-radius:9px;padding:6px 10px;font:700 13px var(--font);cursor:pointer;color:var(--navy)}
.rj-ph{font-size:12.5px;color:var(--muted);margin-top:6px}.rj-ph div{display:flex;justify-content:space-between;border-top:1px dashed #EBCB78;padding:3px 0}
.rj-item{border:1px solid var(--line);border-radius:14px;padding:9px;margin-bottom:8px;background:#fff}
.rj-item .r1{display:flex;gap:6px;align-items:center}.rj-item .r1 input{font:700 15px var(--num)}.rj-item .r1 .unit{width:84px;flex:none}
.rj-item .r2{display:grid;grid-template-columns:1.25fr 1fr;gap:8px;margin-top:7px;align-items:center}
.rj-item .amt{display:flex;justify-content:space-between;margin-top:6px;font:700 13.5px var(--num);color:var(--navy)}
.rj-item .x{border:0;background:#FEF2F2;color:var(--red);border-radius:9px;width:34px;height:34px;flex:none;font-size:15px;cursor:pointer}
.rj-step{display:flex;align-items:center;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}
.rj-step button{width:38px;height:40px;border:0;background:#F1F5F9;font:700 20px var(--num);color:var(--navy);cursor:pointer;flex:none}
.rj-step input{border:0;text-align:center;font:700 16px var(--num);padding:0;height:40px;min-width:0;width:100%}
.rj-chips{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 8px}
.rj-chips span{padding:8px 12px;border:1.5px solid var(--line);border-radius:24px;font:700 13.5px var(--font);background:#fff;cursor:pointer;color:var(--ink)}
.rj-chips span.on{background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;border-color:var(--navy)}
.rj-pay{border:1.5px solid var(--line);border-radius:16px;padding:10px;margin-bottom:9px;background:#fff}
.rj-pay.CASH{border-color:#A7E3C0;background:#F4FBF7}.rj-pay.UPI{border-color:#C7D2FE;background:#F5F7FF}.rj-pay.BANK{border-color:#CBD5E1;background:#F8FAFC}
.rj-pay .hd{display:flex;justify-content:space-between;align-items:center;gap:8px}
.rj-np{margin-top:8px;border-top:1px dashed var(--line);padding-top:7px}
.rj-np .row1{display:grid;grid-template-columns:58px 1fr 76px;gap:6px;align-items:center;margin-bottom:5px}
.rj-np .d{font:700 14px var(--num);color:var(--navy)}.rj-np .s{text-align:right;font:700 13px var(--num);color:var(--muted)}
.rj-np .av{font:400 10.5px var(--font);color:var(--muted);display:block}
.rj-np .tot{display:flex;justify-content:space-between;font:700 14px var(--num);padding:6px 2px;border-top:1px solid var(--line)}
.rj-tot{background:#F8FAFC;border:1px solid var(--line);border-radius:14px;padding:9px 12px;margin:10px 0;font:700 14.5px var(--num)}
.rj-tot div{display:flex;justify-content:space-between;padding:2px 0}.rj-tot .big{font-size:17px;border-top:2px solid var(--navy);margin-top:4px;padding-top:6px}
.rj-warn{background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:8px 11px;font-size:13.5px;color:#92400E;margin:6px 0}
.rj-bad{background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C}.rj-ok{background:#ECFDF5;border:1px solid #A7F3D0;color:#047857}
.rj-save{position:sticky;bottom:10px;display:flex;gap:10px;margin-top:14px;z-index:5}
.rj-save .btn{flex:1;font-size:18px;padding:15px}.rj-save .btn.ghost{flex:0 0 auto;background:#fff}
.rj-tag{display:inline-block;font:700 11px var(--font);padding:2px 8px;border-radius:20px;background:#EEF2F8;color:var(--navy);margin-left:4px;vertical-align:1px}
.rj-tag.new{background:#FEF3C7;color:#92400E}.rj-tag.ed{background:#E0E7FF;color:#3730A3}.rj-tag.red{background:#FEE2E2;color:#B91C1C}
.rj-sec{font:700 12.5px var(--num);color:var(--muted);margin:14px 2px 6px;letter-spacing:.3px}
.rj-qr{text-align:center;background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px;margin-top:8px}.rj-qr img{width:190px;height:190px;image-rendering:pixelated}
.rj-tb{width:100%;border-collapse:collapse;font-size:13.5px}.rj-tb th{background:var(--navy);color:#fff;font:700 12px var(--num);padding:6px 5px;text-align:left}.rj-tb td{padding:6px 5px;border-bottom:1px solid var(--line)}.rj-tb td.n,.rj-tb th.n{text-align:right;font-family:var(--num)}
.rj-sw{display:flex;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;margin:4px 0 8px}.rj-sw span{flex:1;text-align:center;padding:8px;font:700 13px var(--font);cursor:pointer;background:#fff}.rj-sw span.on{background:var(--navy);color:#fff}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

// ── meta
let META = store.get('rjMeta2', null);
async function meta(force) {
  if (META && !force && META._at && Date.now() - META._at < 300000) return META;
  try { META = await api('rjMeta'); META._at = Date.now(); store.set('rjMeta2', META); } catch (e) { if (!META || e.message === 'AUTH') throw e; }
  return META;
}
const SET = () => (META && META.set) || { heads: [], who: [], vehicles: [], accts: [], bigAmt: 100000 };
const ITEMS = () => (META && META.items) || [];
const itemOf = n => ITEMS().find(i => i.name === n) || null;
const ctx = () => ({ items: ITEMS(), accts: SET().accts, vehicles: SET().vehicles, who: SET().who, heads: SET().heads });
const today = () => (META && META.today) || todayL();

// ── offline-aware send
async function send(action, payload) {
  payload.clientId = payload.clientId || cid();
  try { if (!navigator.onLine) throw new TypeError('offline'); return { r: await api(action, payload), queued: false }; }
  catch (e) { if (e instanceof TypeError || !navigator.onLine) { await Q.add({ action, payload, at: Date.now() }); refreshQueueBar(); return { r: {}, queued: true }; } throw e; }
}
async function queued(date) { try { return (await Q.all()).filter(q => q.action === 'rjSave' && q.payload && !q.payload.id).map(q => q.payload); } catch (e) { return []; } }
function busy(btn, on, txt) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.t = btn.innerHTML; btn.innerHTML = txt || 'भेज रहे हैं…'; } else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; }

// ── photo
function pickPhoto(cb) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { const m = 1600, s = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', 0.82)); };
    img.src = url; };
  inp.click();
}
function photoBtn(id, label) { return `<div class="row" style="margin-top:8px;align-items:center"><button type="button" class="btn ghost sm" id="${id}Btn" style="flex:0 0 auto">📷 ${esc(label)}</button><span id="${id}Th" class="small muted"></span></div>`; }
function bindPhoto(id, holder, key) {
  key = key || 'photo';
  const draw = () => { const d = holder[key]; $(id + 'Th').innerHTML = d ? `<img src="${d}" style="height:42px;border-radius:8px;vertical-align:middle"> <a href="#" id="${id}X">हटाएँ</a>` : ''; if (d) $(id + 'X').onclick = e => { e.preventDefault(); holder[key] = ''; draw(); }; };
  $(id + 'Btn').onclick = () => pickPhoto(d => { holder[key] = d; draw(); }); draw();
}

// ── speech
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function micBox(hint) { return `<div class="rj-mic"><button type="button" id="micBtn" aria-label="बोलें">🎤</button><div class="tx" id="micTx"><i>${esc(hint)}</i></div></div>`; }
function bindMic(onText) {
  const b = $('micBtn'), tx = $('micTx'); let rec = null;
  b.onclick = () => {
    if (!SR) { toast('इस फ़ोन/ब्राउज़र में माइक नहीं चलता — Chrome में खोलें या हाथ से भरें', 5000); return; }
    if (!navigator.onLine) { toast('माइक को इंटरनेट चाहिए — अभी हाथ से भरें', 4000); return; }
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = 'hi-IN'; rec.interimResults = true; rec.continuous = false; let fin = '';
    rec.onstart = () => { b.classList.add('on'); tx.innerHTML = '<i>सुन रहे हैं… बोलिए</i>'; };
    rec.onresult = e => { let it = ''; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' '; else it += e.results[i][0].transcript; } tx.textContent = (fin + it).trim(); };
    rec.onerror = e => toast(e.error === 'not-allowed' ? 'माइक की इजाज़त दें (Chrome सेटिंग)' : e.error === 'no-speech' ? 'आवाज़ नहीं आई — दोबारा बोलें' : 'माइक: ' + e.error, 4000);
    rec.onend = () => { b.classList.remove('on'); rec = null; const t = fin.trim(); if (t) { tx.textContent = t; onText(t); } };
    try { rec.start(); } catch (e) { rec = null; toast(e.message); }
  };
}
function say(text) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'hi-IN'; u.rate = 0.95; const v = speechSynthesis.getVoices().find(x => /hi/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {} }

// ── QR (UPI)
function upiQr(upi, name, amt, note) {
  if (!upi || !window.qrcode) return '';
  const url = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(name || '')}&am=${Math.round(amt)}&cu=INR&tn=${encodeURIComponent(note || 'रोजमेल')}`;
  try { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); return q.createDataURL(6, 8); } catch (e) { return ''; }
}
function loadQr() { return window.qrcode ? Promise.resolve() : new Promise(r => { const s = document.createElement('script'); s.src = './lib/qrcode.js'; s.onload = r; s.onerror = r; document.head.appendChild(s); }); }

// ── notes pad: counts → totals; avail = galla notes (for paying out)
function notesPad(holder, key, opts) {
  opts = opts || {}; holder[key] = holder[key] || {};
  const id = 'np' + Math.random().toString(36).slice(2, 7);
  const rows = DEN.map(d => `<div class="row1"><span class="d">₹${d}${opts.avail ? `<span class="av">गल्ले में ${num(opts.avail[d])}</span>` : ''}</span>
    <div class="rj-step"><button type="button" data-m="${d}">−</button><input data-q="${d}" type="number" inputmode="numeric" min="0" placeholder="0"><button type="button" data-p="${d}">+</button></div><span class="s" data-s="${d}"></span></div>`).join('');
  return {
    html: `<div class="rj-np" id="${id}">${opts.title ? `<div class="small" style="font-weight:700;margin-bottom:6px">${esc(opts.title)}</div>` : ''}${rows}
      <div class="row1"><span class="d">सिक्के</span><input data-q="c" type="number" inputmode="numeric" placeholder="₹" style="font:700 15px var(--num)"><span class="s" data-s="c"></span></div>
      <div class="tot"><span id="${id}N">0 नोट</span><span id="${id}T">₹ 0</span></div>${opts.split ? `<button type="button" class="btn ghost sm" data-split="1">⚡ रकम से अपने-आप बाँटें</button>` : ''}</div>`,
    bind(onChange) {
      const host = $(id), n = holder[key];
      const draw = () => { let cnt = 0; DEN.forEach(d => { const i = host.querySelector(`[data-q="${d}"]`); i.value = num(n[d]) || ''; host.querySelector(`[data-s="${d}"]`).textContent = num(n[d]) ? '₹' + inr(d * n[d]) : ''; cnt += num(n[d]); });
        host.querySelector('[data-q="c"]').value = num(n.c) || ''; host.querySelector('[data-s="c"]').textContent = num(n.c) ? '₹' + inr(n.c) : '';
        $(id + 'N').textContent = cnt + ' नोट'; $(id + 'T').textContent = '₹ ' + inr(nSum(n)); onChange && onChange(nSum(n)); };
      host.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const d = b.dataset.m; n[d] = Math.max(0, num(n[d]) - 1); draw(); });
      host.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const d = b.dataset.p; n[d] = num(n[d]) + 1; draw(); });
      host.querySelectorAll('[data-q]').forEach(i => i.oninput = () => { n[i.dataset.q] = Math.max(0, num(i.value)); let cnt = 0; DEN.forEach(d => cnt += num(n[d])); DEN.concat(['c']).forEach(d => host.querySelector(`[data-s="${d}"]`).textContent = num(n[d]) ? '₹' + inr((d === 'c' ? 1 : d) * n[d]) : ''); $(id + 'N').textContent = cnt + ' नोट'; $(id + 'T').textContent = '₹ ' + inr(nSum(n)); onChange && onChange(nSum(n)); });
      const sp = host.querySelector('[data-split]');
      if (sp) sp.onclick = () => { let left = Math.round(num(opts.amount ? opts.amount() : 0)); if (!left) return toast('पहले रकम लिखें'); DEN.forEach(d => delete n[d]); delete n.c;
        DEN.forEach(d => { let k = Math.floor(left / d); if (opts.avail) k = Math.min(k, Math.max(0, num(opts.avail[d]))); if (k > 0) { n[d] = k; left -= k * d; } }); if (left) n.c = left; draw(); };
      draw();
      return draw;
    }
  };
}

// ── party picker (search by name / village / mobile / ID; never auto-picks)
function partyPicker(state, onPick, opts) {
  opts = opts || {};
  return {
    html: `<label>${esc(opts.label || 'पार्टी')}</label><div id="pkSel"></div><input id="pkQ" placeholder="नाम / गाँव / मोबाइल / L-171 — 2–3 अक्षर" autocomplete="off"><div id="pkList"></div>`,
    bind() {
      const draw = () => {
        const sel = $('pkSel'), q = $('pkQ'), list = $('pkList'), p = state.party;
        if (p) {
          const bal = state.balance === undefined ? p.bal : state.balance;
          sel.innerHTML = `<div class="rj-pick"><div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1"><b style="font:700 16px var(--num)">${esc(p.name)}</b> <span class="rj-tag">${esc(p.id)}</span>${/नई/.test(p.status || '') ? '<span class="rj-tag new">नई</span>' : ''}
            <div class="small" style="margin-top:3px">${bal >= 0 ? 'पिछला बकाया (लेना)' : 'देना है'}: <b style="font-family:var(--num)">₹ ${inr(Math.abs(bal))}</b>${p.limit ? ` · सीमा ₹${inr(p.limit)}` : ''}</div>
            <div class="small">${p.mobile ? '📞 ' + esc(p.mobile) : `<a href="#" id="pkMob">📞 मोबाइल जोड़ें</a>`}${opts.noName ? '' : ` · <a href="#" id="pkNm">✏️ पूरा नाम</a>`}</div></div><button type="button" class="x" id="pkX">बदलें</button></div>
            ${state.history && state.history.length ? `<div class="rj-ph"><b>पिछली एंट्री</b>${state.history.map(h => `<div><span>${dmy(h.date)} · ${esc(h.desc)}${h.qty ? ' ' + h.qty + '×' + inr(h.rate) : ''}</span><span>${h.dr ? '+' + inr(h.dr) : '−' + inr(h.cr)}</span></div>`).join('')}</div>` : ''}</div>`;
          q.style.display = 'none'; list.innerHTML = '';
          $('pkX').onclick = () => { state.party = null; state.balance = undefined; state.history = null; draw(); onPick && onPick(null); q.focus(); };
          const mb = $('pkMob'); if (mb) mb.onclick = async e => { e.preventDefault(); const m = prompt('पार्टी का 10 अंक का मोबाइल नंबर:'); if (!m) return; try { const r = await api('rjPartyUpdate', { id: p.id, mobile: m }); Object.assign(state.party, r.party); patchParty(r.party); toast('✔ मोबाइल जुड़ गया'); draw(); } catch (err) { toast(err.message, 4000); } };
          const nm = $('pkNm'); if (nm) nm.onclick = async e => { e.preventDefault(); const n = prompt('पार्टी का पूरा नाम (ऑफिस पक्का करेगा):', p.name); if (!n || n === p.name) return; try { const r = await api('rjPartyUpdate', { id: p.id, name: n }); toast(r.out && r.out.suggested ? '✔ सुझाव ऑफिस को भेजा' : '✔ नाम बदला'); if (r.party) { Object.assign(state.party, r.party); patchParty(r.party); } draw(); } catch (err) { toast(err.message, 4000); } };
        } else { sel.innerHTML = ''; q.style.display = ''; }
      };
      const show = text => {
        const list = $('pkList'); if (!String(text).trim() || String(text).trim().length < 2) { list.innerHTML = ''; return; }
        const hits = P.searchParties(text, (META && META.parties) || [], 7);
        list.innerHTML = `<div class="rj-sug">${hits.map((p, i) => `<div data-i="${i}"><span><b>${esc(p.name)}</b><br><small>${esc(p.id)} · ${esc(p.kind || '')}${p.mobile ? ' · 📞 ' + esc(p.mobile) : ''}${p.alias ? ' · दूसरा नाम: ' + esc(p.alias) : ''}</small></span><span class="bal">${p.bal ? (p.bal >= 0 ? '₹' + inr(p.bal) : 'देना ₹' + inr(-p.bal)) : ''}</span></div>`).join('')}
          ${opts.noNew ? '' : `<div data-new="1" style="background:#F8FAFC"><span><b>➕ ${opts.supplier ? 'नया सप्लायर' : 'नई पार्टी'}</b><br><small>"${esc(text)}" सूची में नहीं है तो बनाएँ</small></span></div>`}</div>
          ${hits.length > 1 ? '<div class="small muted" style="margin:2px 4px 8px">एक से ज़्यादा खाते मिले — सही वाला छूकर चुनें।</div>' : ''}`;
        list.querySelectorAll('[data-i]').forEach(el => el.onclick = () => pick(hits[+el.dataset.i]));
        const nw = list.querySelector('[data-new]'); if (nw) nw.onclick = () => newParty(text, p => pick(p), opts.supplier);
      };
      const pick = async p => {
        state.party = p; state.balance = p.bal; state.history = null; draw(); onPick && onPick(p, null);
        try { const r = await api('rjPartyInfo', { id: p.id }); if (state.party && state.party.id === p.id) { state.balance = r.balance; state.lastRates = r.lastRates; state.history = r.history; draw(); onPick && onPick(p, r); } } catch (e) {}
        if (!p.mobile && !opts.supplier) setTimeout(() => { const mb = $('pkMob'); if (mb) mb.style.cssText = 'color:var(--red);font-weight:700'; }, 50);
      };
      $('pkQ').oninput = e => show(e.target.value);
      state._search = t => { if (state.party) return; $('pkQ').value = t; show(t); };
      draw();
    }
  };
}
function patchParty(p) { if (!META || !p) return; const i = META.parties.findIndex(x => x.id === p.id); if (i >= 0) META.parties[i] = Object.assign(META.parties[i], p); else META.parties.push(p); store.set('rjMeta2', META); }
function modal(html) { const w = document.createElement('div'); w.innerHTML = `<div style="position:fixed;inset:0;background:rgba(11,31,58,.55);z-index:60;display:flex;align-items:flex-end;justify-content:center"><div class="card" style="width:100%;max-width:560px;margin:0;border-radius:22px 22px 0 0;padding:18px 16px 22px;max-height:92vh;overflow:auto">${html}</div></div>`; document.body.appendChild(w); return w; }
function newParty(text, cb, supplier) {
  const w = modal(`<h2 style="margin-top:0">➕ ${supplier ? 'नया सप्लायर' : 'नई पार्टी'}</h2>
      <label>पूरा नाम</label><input id="npN" value="${esc(text || '')}">
      <label>गाँव / शहर</label><input id="npV" placeholder="जैसे: पीपलगांव">
      <label>मोबाइल ${supplier ? '(वैकल्पिक)' : '(ज़रूरी)'}</label><input id="npM" type="tel" inputmode="numeric" maxlength="10">
      ${supplier ? '<label>GSTIN (वैकल्पिक — GST अपने-आप लगेगा)</label><input id="npG" maxlength="15" style="text-transform:uppercase">' : ''}
      <div class="rj-warn">यह "पार्टी सूची" में <b>नई – पक्का करना</b> के साथ जुड़ेगी। ऑफिस बाद में पक्का करेगा।</div>
      <div class="row" style="margin-top:10px"><button class="btn ghost" id="npC">रहने दें</button><button class="btn" id="npS">✔ बनाएँ</button></div>`);
  w.querySelector('#npC').onclick = () => w.remove();
  w.querySelector('#npS').onclick = async e => {
    if (!navigator.onLine) return toast('नई पार्टी बनाने के लिए इंटरनेट चाहिए');
    const b = e.target, body = { name: w.querySelector('#npN').value, village: w.querySelector('#npV').value, mobile: w.querySelector('#npM').value, kind: supplier ? 'SUPPLIER' : '', requireMobile: !supplier, gstin: supplier ? w.querySelector('#npG').value : '' };
    busy(b, true, 'बना रहे हैं…');
    try {
      let r; try { r = await api('rjNewParty', body); } catch (err) { if (/पहले से है/.test(err.message) && confirm(err.message + '\n\nफिर भी नई बनाएँ?')) r = await api('rjNewParty', Object.assign(body, { force: 1 })); else throw err; }
      patchParty(r.party); toast('✔ बनी: ' + r.party.id); w.remove(); cb(r.party);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
}

// ── share (WhatsApp with PDF file)
async function shareFile(fileId, name, text, phone) {
  try {
    toast('PDF तैयार…');
    const r = await api('getFile', { fileId });
    const bin = atob(r.data), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const file = new File([arr], name || r.name || 'hisab.pdf', { type: r.mimeType || 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
    const url = URL.createObjectURL(file), a = document.createElement('a'); a.href = url; a.download = file.name; a.click();
    if (text) window.open('https://wa.me/' + (phone ? '91' + phone : '') + '?text=' + encodeURIComponent(text), '_blank');
  } catch (e) { if (e && e.name !== 'AbortError') toast(e.message || 'शेयर नहीं हुआ', 4000); }
}
function waText(phone, text) { window.open('https://wa.me/' + (phone ? '91' + String(phone).slice(-10) : '') + '?text=' + encodeURIComponent(text), '_blank'); }

// ── day data
async function loadDay(date) {
  let d;
  try { d = await api('rjDay', { date }); store.set('rjDay2_' + date, d); } catch (e) { if (e.message === 'AUTH') throw e; d = store.get('rjDay2_' + date, null); if (!d) throw e; d._offline = true; }
  d.queued = (await queued(date)).filter(q => (q.date || today()) === date);
  return d;
}
const curDate = p => (can('rojmelAdmin') && p && p.date) || (can('rojmelView') && !can('rojmel') && p && p.date) || (p && p.date && p.date === today() ? p.date : '') || (can('rojmelAdmin') ? store.get('rjDate', '') : '') || today();

function lineHtml(l, opts) {
  opts = opts || {}; const d = l.d || {}; let main = '', sub = [], amt = '', cls = '';
  if (l.type === 'SALE') {
    main = esc(l.partyName) + ` <span class="rj-tag">${esc(l.partyId)}</span>`;
    const it = (d.items || []).map(i => `${esc(i.item)} ${i.qty}${i.unit ? ' ' + esc(i.unit) : ''}×${inr(i.rate)}`).join(' · '); if (it) sub.push(it + ` = ₹${inr(l.total)}`);
    const pays = (d.pays || []).map(p => `${p.mode === 'CASH' ? '💵' : p.mode === 'UPI' ? '📱' : '🏦'} ${inr(p.amt)}${p.acct ? ' → ' + esc(p.acct) : ''}${p.shot ? ' 🧾' : ''}`).join(' · '); if (pays) sub.push(pays);
    if (d.newBal !== undefined) sub.push(`बकाया ₹${inr(d.newBal)}`);
    amt = num(l.cashIn) ? '+' + inr(l.cashIn) : (num(l.upiIn) ? '📱' + inr(l.upiIn) : '—'); cls = num(l.cashIn) ? 'in' : '';
  } else if (l.type === 'EXP') {
    main = esc(d.desc) + (d.vehicle ? ` <span class="rj-tag">${esc(d.vehicle)}</span>` : '');
    sub.push([d.head, d.who ? 'किसने: ' + d.who : '', d.mode !== 'CASH' ? MODE_TXT[d.mode] + (d.acct ? ' ' + d.acct : '') : nTxt(d.notes)].filter(Boolean).map(esc).join(' · '));
    amt = (d.mode === 'CASH' ? '−' : '📱') + inr(l.total); cls = d.mode === 'CASH' ? 'out' : '';
  } else if (l.type === 'BUY') {
    main = '📦 ' + esc(l.partyName) + (d.billNo ? ` <span class="rj-tag">बिल ${esc(d.billNo)}</span>` : '');
    sub.push((d.items || []).map(i => `${esc(i.item)} ${i.qty}×${inr2(i.rate)}`).join(' · ') + ` · GST ₹${inr((d.cgst || 0) + (d.sgst || 0) + (d.igst || 0))} · कुल ₹${inr(d.billTotal)}`);
    sub.push((d.pays || []).length ? 'दिया: ' + d.pays.map(p => MODE_TXT[p.mode] + ' ' + inr(p.amt)).join(', ') : 'उधार');
    amt = num(l.cashOut) ? '−' + inr(l.cashOut) : '—'; cls = num(l.cashOut) ? 'out' : '';
  } else if (l.type === 'MOVE') {
    main = esc(MOVES[d.kind] || d.kind) + (d.acct ? ` <span class="rj-tag">${esc(d.acct)}</span>` : '');
    sub.push(d.kind === 'EXCHANGE' ? 'दिए ' + nTxt(d.notes) + ' · लिए ' + nTxt(d.notesIn) : nTxt(d.notes));
    amt = d.kind === 'FROM_STAFF' ? '+' + inr(l.total) : d.kind === 'EXCHANGE' || d.kind === 'STAFF_SEND' ? '⇄' + inr(l.total) : '−' + inr(l.total); cls = d.kind === 'FROM_STAFF' ? 'in' : d.kind === 'BANK_DEP' || d.kind === 'TO_OWNER' ? 'out' : '';
  } else if (l.type === 'ADJ') { main = '⚖️ स्टॉक मिलान: ' + esc(d.item); sub.push((d.qty > 0 ? '+' : '') + d.qty + ' · ' + esc(d.reason || '')); amt = ''; }
  if (l.note) sub.push('📝 ' + esc(l.note));
  if (d.notesMissing) sub.push('<span style="color:#B45309">नोट-वार नहीं (पुरानी एंट्री)</span>');
  const tags = (num(l.edits) && l.status !== 'DELETED' ? '<span class="rj-tag ed">✏️ बदली गई</span>' : '') + (l.status === 'DELETED' ? '<span class="rj-tag red">🗑️ हटाई</span>' : '') + (l._q ? '<span class="rj-tag new">⏳ फ़ोन में</span>' : '');
  return `<div class="rj-line ${l.status === 'DELETED' ? 'del' : ''}"><div class="m"><b>${main}</b> ${tags}<small>${hm(l.ts)}${l.byName ? ' · ' + esc(l.byName) : ''}${opts.showDate ? ' · ' + dmy(l.date) : ''}</small>${sub.map(s => `<small>${s}</small>`).join('')}
    ${l.photo || (d.pays || []).some(p => p.shot) || d.shot ? `<small>${l.photo ? `<a href="#" data-ph="${esc(l.photo)}">📷 फोटो</a> ` : ''}${(d.pays || []).filter(p => p.shot).map(p => `<a href="#" data-ph="${esc(p.shot)}">🧾 स्क्रीनशॉट</a>`).join(' ')}${d.shot ? `<a href="#" data-ph="${esc(d.shot)}">🧾 स्क्रीनशॉट</a>` : ''}</small>` : ''}</div>
    <div><div class="a ${cls}">${amt}</div>${opts.noAct || l._q ? '' : `<div class="act">${l.canEdit && l.status !== 'DELETED' ? `<button data-ed="${esc(l.id)}">✏️</button><button data-dl="${esc(l.id)}">🗑️</button>` : ''}<button data-hi="${esc(l.id)}">📜</button></div>`}</div></div>`;
}
const EDIT_ROUTE = { SALE: 'rjsale', EXP: 'rjexp', BUY: 'rjbuy', MOVE: 'rjmove' };
function bindLines(lines, date) {
  $app.querySelectorAll('[data-ph]').forEach(a => a.onclick = e => { e.preventDefault(); openFile(a.dataset.ph); });
  $app.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const l = lines.find(x => x.id === b.dataset.ed); if (!can('rojmelAdmin') && !confirm('यह एंट्री सिर्फ़ एक बार बदली जा सकती है। अभी बदलनी है?')) return; store.set('rjEdit', l); go(`${EDIT_ROUTE[l.type]}?date=${date}&id=${l.id}`); });
  $app.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => {
    const l = lines.find(x => x.id === b.dataset.dl); if (!confirm('यह एंट्री हटानी है?\n\n' + (l.partyName || (l.d && l.d.desc) || '') + '\n\nहटाना भी "एक बार बदलाव" गिना जाएगा और हिस्ट्री में दिखता रहेगा।')) return;
    try { await api('rjDelete', { id: l.id }); toast('हटा दी'); routes.rojmel({ date }); } catch (e) { toast(e.message, 5000); }
  });
  $app.querySelectorAll('[data-hi]').forEach(b => b.onclick = () => showHistory(b.dataset.hi));
}
async function showHistory(lineId) {
  const w = modal('<h2 style="margin-top:0">📜 बदलाव की हिस्ट्री</h2><div id="hiB">⏳</div><button class="btn ghost block" id="hiC" style="margin-top:12px">बंद करें</button>');
  w.querySelector('#hiC').onclick = () => w.remove();
  try {
    const r = await api('rjHistory', { lineId }), f = s => { try { const o = JSON.parse(s); const d = JSON.parse(o.data || '{}'); return `₹${inr(o.total)} · ${esc(o.partyName || d.desc || '')} ${d.items ? '· ' + d.items.map(i => i.item + ' ' + i.qty + '×' + i.rate).join(', ') : ''} ${d.pays ? '· ' + d.pays.map(p => p.mode + ' ' + p.amt).join(', ') : ''}`; } catch (e) { return ''; } };
    w.querySelector('#hiB').innerHTML = r.items.length ? r.items.map(h => `<div class="rj-line"><div class="m"><b>${{ ADD: '➕ बनी', EDIT: '✏️ बदली', DELETE: '🗑️ हटाई' }[h.action] || esc(h.action)}</b><small>${esc(h.ts)} · ${esc(h.userName)}</small>${h.before ? `<small><b>पहले:</b> ${f(h.before)}</small>` : ''}${h.after ? `<small><b>बाद में:</b> ${f(h.after)}</small>` : ''}</div></div>`).join('') : '<div class="muted">कोई बदलाव नहीं</div>';
  } catch (e) { w.querySelector('#hiB').textContent = e.message; }
}

// ═════════════ 📒 HOME (day) ═════════════
routes.rojmel = async function (p) {
  if (!can('rojmel') && !can('rojmelView')) return go('home');
  $app.innerHTML = '<div class="card center">⏳</div>';
  await meta();
  const date = curDate(p); if (can('rojmelAdmin')) store.set('rjDate', date);
  const d = await loadDay(date), admin = can('rojmelAdmin'), entry = can('rojmel') && d.editable;
  const all = (d.lines || []).slice().sort((a, b) => a.ts < b.ts ? 1 : -1), q = (d.queued || []).map(x => Object.assign({ _q: true, d: x, ts: '', type: x.type, partyName: x.partyName || '', total: 0 }, x));
  const n = d.notesNow || {}, closed = d.closed;
  $app.innerHTML = `
  <div class="rj-top"><div class="eb">चौधरी जी · रोजमेल</div>
    <div class="dt"><span>${dmy(date)} · ${dayName(date)}</span>${admin || (can('rojmelView') && !can('rojmel')) ? `<input type="date" id="rjD" value="${date}" max="${today()}">` : ''}</div>
    <div class="rj-kp"><div><small>सुबह की बाकी</small><b>₹ ${inr(d.opening)}</b></div><div class="now"><small>${closed ? 'शाम की बाकी (गिनी)' : 'अभी गल्ले में'}</small><b>₹ ${inr(closed ? closed.counted : d.balance)}</b></div>
      <div><small>📱 PhonePe / बैंक आया</small><b>₹ ${inr(d.totals.upiIn)}</b></div><div><small>माल गया (बिक्री)</small><b>₹ ${inr(d.totals.sales)}</b></div></div>
    ${d.notesKnown ? `<div class="rj-notes">${DEN.map(x => `<span><i>₹${x}</i> × ${num(n[x])}</span>`).join('')}${num(n.c) ? `<span><i>सिक्के</i> ₹${inr(n.c)}</span>` : ''}</div>` : `<div class="small" style="margin-top:8px;color:var(--gold2);position:relative;z-index:1">ℹ️ नोट-वार गल्ला ${admin ? '— सेटिंग में "शुरू के नोट" डालें' : 'अभी चालू नहीं (ऑफिस सेट करेगा)'}</div>`}
    ${d._offline ? '<div class="small" style="margin-top:8px;color:var(--gold2)">📴 नेट नहीं — पिछली कॉपी दिख रही है</div>' : ''}</div>
  ${d.inSheet ? `<div class="rj-warn">यह दिन (${dmy(date)}) शीट में पहले से चढ़ा है।</div>` : ''}
  ${(d.pendingDays || []).length ? `<div class="rj-warn rj-bad">पिछला दिन बंद नहीं हुआ: ${d.pendingDays.map(x => `<a href="#rojmel?date=${x}">${dmy(x)}</a>`).join(', ')} — ${admin ? 'पहले उसे बंद करें' : 'ऑफिस को बताएँ'}।</div>` : ''}
  ${closed ? `<div class="rj-warn ${Number(closed.diff) ? 'rj-bad' : 'rj-ok'}">🔒 दिन बंद (${esc(closed.closedBy)}) · ${Number(closed.diff) ? 'फर्क ₹' + inr(closed.diff) + ' — ' + esc(closed.reason) : '✔ मिलान सही'}
     <div class="row" style="margin-top:8px"><button class="btn sm" id="rjPdf">📄 PDF</button>${can('rojmelView') ? '<button class="btn sm gold" id="rjWa">📤 WhatsApp पर भेजें</button>' : ''}${admin ? '<button class="btn ghost sm" id="rjReopen">↺ दोबारा खोलें</button>' : ''}</div></div>` : ''}
  ${!closed && !d.inSheet && date !== today() && !admin ? '<div class="rj-warn rj-bad">🔒 रात 12 बजे के बाद यह दिन बंद — बदलाव सिर्फ़ ऑफिस से</div>' : ''}
  ${entry ? `<div class="rj-grid">
    <button class="rj-big rj-g" onclick="location.hash='rjsale?date=${date}'"><span class="i">🟢</span>बिक्री<small>माल गया / पैसा आया · 🎤</small></button>
    <button class="rj-big rj-r" onclick="location.hash='rjexp?date=${date}'"><span class="i">🔴</span>खर्च / दिया<small>घर, डीज़ल, गाड़ी, स्टाफ</small></button>
    <button class="rj-big rj-b" onclick="location.hash='rjbuy?date=${date}'"><span class="i">📦</span>माल आया<small>खरीद बिल · GST अपने-आप</small></button>
    <button class="rj-big rj-y" onclick="location.hash='rjmove?date=${date}'"><span class="i">🔁</span>नकद इधर-उधर<small>बैंक जमा · लड़के से · नोट बदली</small></button></div>` : ''}
  <div class="card">
    <div class="row" style="align-items:center"><h3 style="margin:0">${date === today() ? 'आज' : dmy(date)} की एंट्री <span class="muted small">(${all.filter(x => x.status !== 'DELETED').length})</span></h3><a href="#rjhist" class="small" style="flex:0 0 auto">📜 पिछले दिन</a></div>
    ${q.length ? `<div class="rj-sec">⏳ फ़ोन में रुकी — नेट आते ही जाएँगी</div>${q.map(l => `<div class="rj-line"><div class="m"><b>${esc({ SALE: 'बिक्री', EXP: 'खर्च', BUY: 'खरीद', MOVE: 'नकद इधर-उधर' }[l.type] || l.type)} · ${esc(l.partyName || (l.d && l.d.desc) || '')}</b><small>⏳ फ़ोन में</small></div></div>`).join('')}` : ''}
    ${all.length ? all.map(l => lineHtml(l)).join('') : '<div class="center muted" style="padding:16px">अभी कोई एंट्री नहीं</div>'}
  </div>
  ${Object.keys(d.stockNow || {}).length ? `<div class="card"><div class="row" style="align-items:center"><h3 style="margin:0">📦 स्टॉक</h3><a href="#rjstock" class="small" style="flex:0 0 auto">पूरा रजिस्टर →</a></div>
    <table class="rj-tb" style="margin-top:8px"><tr><th>माल</th><th class="n">सुबह</th><th class="n">+आया</th><th class="n">−गया</th><th class="n">अभी</th></tr>${Object.keys(d.stockNow).filter(k => num(d.stockOpen[k]) || num(d.stockNow[k]) || d.totals.qtyIn[k] || d.totals.qtyOut[k]).map(k => { const it = itemOf(k) || {}; const low = it.minStock && d.stockNow[k] < it.minStock; return `<tr><td>${esc(k)}${low ? ' <span class="rj-tag red">कम</span>' : ''}</td><td class="n">${num(d.stockOpen[k])}</td><td class="n">${d.totals.qtyIn[k] || 0}</td><td class="n">${d.totals.qtyOut[k] || 0}</td><td class="n"><b>${num(d.stockNow[k])}</b></td></tr>`; }).join('')}</table></div>` : ''}
  ${entry ? `<button class="btn gold block" style="font-size:18px;padding:16px" onclick="location.hash='rjclose?date=${date}'">🔒 शाम को — दिन बंद करें</button>` : ''}
  ${can('rojmelView') ? `<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><a class="btn ghost" href="#rjdash">📊 डैशबोर्ड</a><a class="btn ghost" href="#rjparty">👥 पार्टी खाता</a>${admin ? '<a class="btn ghost" href="#rjset">⚙️ सेटिंग</a>' : ''}</div>` : ''}
  <div class="foot">System by <b>P Jagetia &amp; Associates</b></div>`;
  bindLines(all, date);
  const dI = $('rjD'); if (dI) dI.onchange = () => go('rojmel?date=' + dI.value);
  if ($('rjPdf')) $('rjPdf').onclick = async () => { try { const r = await api('rjPdf', { date }); openFile(r.fileId); } catch (e) { toast(e.message, 5000); } };
  if ($('rjWa')) $('rjWa').onclick = async () => { try { const r = await api('rjPdf', { date }); shareFile(r.fileId, r.name, r.share, SET().ownerMobile); } catch (e) { toast(e.message, 5000); } };
  if ($('rjReopen')) $('rjReopen').onclick = async () => { if (!confirm(dmy(date) + ' का दिन दोबारा खोलना है?\nशीट से इस दिन की ऐप वाली लाइनें, मिलान और स्टॉक की row हट जाएँगी; ठीक करके फिर से बंद करें।')) return; try { await api('rjReopen', { date }); toast('दिन खुल गया'); routes.rojmel({ date }); } catch (e) { toast(e.message, 6000); } };
};

// ── payments block (sale / buy)
function paysBlock(S, opts) {
  opts = opts || {};
  return {
    html: `<div class="card"><h3 style="margin-top:0">${opts.title || '💰 पैसा कैसे आया'}</h3><div id="pays"></div>
      <div class="rj-chips" style="margin-top:4px"><span data-add="CASH">+ 💵 नकद</span><span data-add="UPI">+ 📱 PhonePe</span><span data-add="BANK">+ 🏦 बैंक</span></div>
      ${opts.out ? '<div class="small muted">कुछ नहीं दिया तो खाली छोड़ें — पूरा उधार माना जाएगा</div>' : '<div class="small muted">पैसा नहीं आया तो खाली छोड़ें — पूरा बकाया में जुड़ेगा</div>'}</div>`,
    bind(onChange) {
      const draw = () => {
        const host = $('pays'), accts = SET().accts || [];
        host.innerHTML = S.pays.map((p, i) => `<div class="rj-pay ${p.mode}"><div class="hd"><b>${MODE_TXT[p.mode]}</b><input data-amt="${i}" type="number" inputmode="numeric" value="${p.amt || ''}" placeholder="रकम" style="max-width:140px;font:700 18px var(--num);text-align:right" ${p.mode === 'CASH' ? 'readonly' : ''}><button type="button" class="x" data-rm="${i}" style="border:0;background:#FEF2F2;color:var(--red);border-radius:9px;width:34px;height:34px;flex:none">✕</button></div>
          ${p.mode === 'CASH' ? `<div id="npw${i}"></div>${opts.out ? '' : `<details style="margin-top:6px"><summary class="small" style="cursor:pointer">↩️ खुल्ले लौटाए? ${nSum(p.change) ? '(₹' + inr(nSum(p.change)) + ')' : ''}</summary><div id="npc${i}"></div></details>`}` :
          `<label style="margin-top:6px">${opts.out ? 'किस खाते से गया' : 'किसके खाते में आया'}</label>${accts.length ? `<div class="rj-chips">${accts.map(a => `<span data-ac="${i}" data-v="${esc(a.name)}" class="${p.acct === a.name ? 'on' : ''}">${esc(a.name)}<br><small style="font-weight:400;opacity:.8">${esc(a.upi || '')}</small></span>`).join('')}</div>` : '<div class="rj-warn">⚙️ सेटिंग में "पैसा लेने वाले खाते" (नाम + UPI ID) नहीं डाले — ऑफिस डालेगा</div>'}
           <div class="row"><input data-ref="${i}" placeholder="UTR / रेफ़रेंस (वैकल्पिक)" value="${esc(p.ref || '')}"></div>
           <div class="row" style="margin-top:6px;gap:8px"><button type="button" class="btn ghost sm" data-shot="${i}">🧾 ${p.shot || p.shotId ? 'स्क्रीनशॉट बदलें' : 'स्क्रीनशॉट जोड़ें'}</button>${!opts.out && p.mode === 'UPI' ? `<button type="button" class="btn ghost sm" data-qr="${i}">▦ QR दिखाएँ</button>` : ''}</div>
           ${p.shot ? `<img src="${p.shot}" style="height:60px;border-radius:8px;margin-top:6px">` : p.shotId ? '<div class="small muted">🧾 स्क्रीनशॉट लगा है</div>' : (p.mode === 'UPI' ? '<div class="small" style="color:#B45309;margin-top:4px">⚠️ PhonePe का स्क्रीनशॉट ज़रूरी</div>' : '')}<div id="qr${i}"></div>`}</div>`).join('');
        S.pays.forEach((p, i) => {
          if (p.mode === 'CASH') {
            const pad = notesPad(p, 'notes', { split: true, amount: () => prompt('कितने रुपये? (नोट अपने-आप बँटेंगे)', '') , avail: opts.out ? S.avail : null });
            $('npw' + i).innerHTML = pad.html; pad.bind(() => { p.amt = nSum(p.notes) - nSum(p.change); const a = host.querySelector(`[data-amt="${i}"]`); if (a) a.value = p.amt || ''; onChange && onChange(); });
            if (!opts.out) { const pc = notesPad(p, 'change', { avail: S.avail }); $('npc' + i).innerHTML = pc.html; pc.bind(() => { p.amt = nSum(p.notes) - nSum(p.change); const a = host.querySelector(`[data-amt="${i}"]`); if (a) a.value = p.amt || ''; onChange && onChange(); }); }
          }
        });
        host.querySelectorAll('[data-amt]').forEach(x => x.oninput = () => { S.pays[+x.dataset.amt].amt = num(x.value); onChange && onChange(); });
        host.querySelectorAll('[data-rm]').forEach(x => x.onclick = () => { S.pays.splice(+x.dataset.rm, 1); draw(); onChange && onChange(); });
        host.querySelectorAll('[data-ac]').forEach(x => x.onclick = () => { S.pays[+x.dataset.ac].acct = x.dataset.v; draw(); });
        host.querySelectorAll('[data-ref]').forEach(x => x.oninput = () => { S.pays[+x.dataset.ref].ref = x.value; });
        host.querySelectorAll('[data-shot]').forEach(x => x.onclick = () => pickPhoto(dd => { S.pays[+x.dataset.shot].shot = dd; draw(); }));
        host.querySelectorAll('[data-qr]').forEach(x => x.onclick = async () => { const p = S.pays[+x.dataset.qr], a = (SET().accts || []).find(z => z.name === p.acct); if (!a || !a.upi) return toast('पहले खाता चुनें'); if (!num(p.amt)) return toast('पहले रकम डालें'); await loadQr(); const src = upiQr(a.upi, a.name, p.amt, (S.party ? S.party.name : '') + ' रोजमेल'); $('qr' + x.dataset.qr).innerHTML = src ? `<div class="rj-qr"><img src="${src}" alt="UPI QR"><div class="small"><b>₹ ${inr(p.amt)}</b> → ${esc(a.name)} (${esc(a.upi)})<br>पार्टी स्कैन करे · पैसा आने पर फ़ोन में पक्का करके ही सेव करें</div></div>` : '<div class="rj-warn">QR नहीं बना</div>'; });
      };
      document.querySelectorAll('[data-add]').forEach(x => x.onclick = () => { S.pays.push({ mode: x.dataset.add, amt: 0, notes: {}, change: {}, acct: (SET().accts || []).length === 1 ? SET().accts[0].name : '' }); draw(); });
      S._drawPays = draw; draw();
    }
  };
}
function paysPayload(pays) { return pays.filter(p => num(p.amt)).map(p => ({ mode: p.mode, amt: num(p.amt), notes: p.notes, change: p.change, acct: p.acct, ref: p.ref, shot: p.shot, shotId: p.shotId })); }
function paysCheck(pays, out) {
  for (const p of pays.filter(x => num(x.amt))) {
    if (p.mode === 'CASH' && nSum(p.notes) - nSum(p.change) !== num(p.amt)) return 'नकद और नोटों का जोड़ नहीं मिलता';
    if (p.mode !== 'CASH' && (SET().accts || []).length && !p.acct) return (p.mode === 'UPI' ? 'PhonePe' : 'बैंक') + ' — खाता चुनें';
    if (!out && p.mode === 'UPI' && !p.shot && !p.shotId && !confirm('PhonePe का स्क्रीनशॉट नहीं लगाया। बिना स्क्रीनशॉट सेव करें?')) return 'स्क्रीनशॉट जोड़ें';
  }
  return '';
}
const availFrom = d => d && d.notesKnown ? d.notesNow : null;

// ═════════════ 🟢 SALE ═════════════
routes.rjsale = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  await meta(); const date = curDate(p), edit = p.id ? store.get('rjEdit', null) : null, dd = store.get('rjDay2_' + date, null);
  const S = { party: null, balance: undefined, history: null, lastRates: null, rows: [], pays: [], photo: '', voice: '', disc: 0, avail: availFrom(dd) };
  const blank = () => ({ item: '', unit: '', qty: 0, rate: 0, auto: true });
  if (edit) {
    const ed = edit.d || {}; S.party = (META.parties || []).find(x => x.id === edit.partyId) || { id: edit.partyId, name: edit.partyName };
    S.rows = (ed.items || []).map(i => Object.assign({}, i)); S.pays = JSON.parse(JSON.stringify(ed.pays || [])).map(p => Object.assign(p, { shotId: p.shot, shot: '' })); S.disc = num(ed.disc);
  }
  if (!S.rows.length) S.rows = ITEMS().slice(0, 3).map(i => ({ item: i.name, unit: i.unit, qty: 0, rate: i.rate, auto: true }));
  const pk = partyPicker(S, (party, info) => { if (info && info.lastRates) S.rows.forEach(r => { if (r.auto && info.lastRates[r.item]) r.rate = info.lastRates[r.item]; }); drawItems(); recalc(); });
  const pb = paysBlock(S);
  $app.innerHTML = `<h2>🟢 बिक्री · ${dmy(date)}</h2>
    ${edit ? '<div class="rj-warn">✏️ एंट्री बदल रहे हैं — यह एक ही बार होगा, पुराना रिकॉर्ड हिस्ट्री में रहेगा</div>' : micBox('बोलें: "संजु भाव पीपलगांव, चार पेटी पावर तीन हज़ार, दो डीएफ तैंतालीस सौ, नकद दस हज़ार, फोनपे पाँच हज़ार मुकेश"')}
    <div id="pWarn"></div>
    <div class="card">${pk.html}</div>
    <div class="card"><h3 style="margin-top:0">📦 माल गया</h3><div id="items"></div>
      <button type="button" class="btn ghost sm" id="addRow">➕ और माल</button>
      <datalist id="rjItemsDl">${ITEMS().map(i => `<option value="${esc(i.name)}">`).join('')}</datalist>
      <div class="row" style="margin-top:8px"><div><label>छूट / कटौती ₹</label><input id="disc" type="number" inputmode="numeric" value="${S.disc || ''}" placeholder="0"></div></div></div>
    ${pb.html}
    <div class="card"><label>नोट</label><input id="note" value="${esc(edit ? edit.note : '')}" placeholder="जैसे: बाकी अगले हफ़्ते देगा">${photoBtn('ph', 'पर्ची / बिल की फोटो')}</div>
    <div class="rj-tot" id="sum"></div><div id="dupW"></div>
    <div class="rj-save"><button class="btn ghost" id="speak" type="button" aria-label="सुनें">🔊</button><button class="btn" id="save">✔ सेव</button></div>`;
  pk.bind(); bindPhoto('ph', S);
  function drawItems() {
    $('items').innerHTML = S.rows.map((r, i) => `<div class="rj-item"><div class="r1"><input list="rjItemsDl" data-it="${i}" value="${esc(r.item)}" placeholder="माल का नाम"><input class="unit" data-un="${i}" value="${esc(r.unit || '')}" placeholder="इकाई"><button type="button" class="x" data-x="${i}">✕</button></div>
      <div class="r2"><div class="rj-step"><button type="button" data-m="${i}">−</button><input data-q="${i}" type="number" inputmode="decimal" value="${r.qty || ''}" placeholder="नग"><button type="button" data-p="${i}">+</button></div>
      <input data-r="${i}" type="number" inputmode="decimal" value="${r.rate || ''}" placeholder="रेट ₹" style="text-align:right;font:700 16px var(--num)"></div>
      <div class="amt"><span>${r.qty ? r.qty + ' × ' + inr2(r.rate) : ''}</span><span>${r.qty ? '₹ ' + inr(num(r.qty) * num(r.rate)) : ''}</span></div></div>`).join('');
    const I = $('items');
    I.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const r = S.rows[+b.dataset.m]; r.qty = Math.max(0, num(r.qty) - 1); drawItems(); recalc(); });
    I.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const r = S.rows[+b.dataset.p]; r.qty = num(r.qty) + 1; drawItems(); recalc(); });
    const amtTxt = i => { const r = S.rows[i], el = I.querySelectorAll('.rj-item')[i].querySelector('.amt'); el.innerHTML = `<span>${r.qty ? r.qty + ' × ' + inr2(r.rate) : ''}</span><span>${r.qty ? '₹ ' + inr(num(r.qty) * num(r.rate)) : ''}</span>`; };
    I.querySelectorAll('[data-q]').forEach(x => x.oninput = () => { S.rows[+x.dataset.q].qty = num(x.value); amtTxt(+x.dataset.q); recalc(); });
    I.querySelectorAll('[data-r]').forEach(x => x.oninput = () => { const r = S.rows[+x.dataset.r]; r.rate = num(x.value); r.auto = false; amtTxt(+x.dataset.r); recalc(); });
    I.querySelectorAll('[data-un]').forEach(x => x.oninput = () => { S.rows[+x.dataset.un].unit = x.value.trim(); });
    I.querySelectorAll('[data-it]').forEach(x => x.onchange = () => { const k = +x.dataset.it, r = S.rows[k], m = itemOf(x.value.trim()); r.item = x.value.trim(); if (m) { r.unit = m.unit; if (!num(r.rate) || r.auto) r.rate = (S.lastRates && S.lastRates[m.name]) || m.rate; I.querySelector(`[data-un="${k}"]`).value = r.unit || ''; I.querySelector(`[data-r="${k}"]`).value = r.rate || ''; } amtTxt(k); recalc(); });
    I.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { S.rows.splice(+b.dataset.x, 1); drawItems(); recalc(); });
  }
  const goods = () => S.rows.reduce((a, r) => a + Math.round(num(r.qty) * num(r.rate)), 0);
  function recalc() {
    const g = goods(), disc = num(val('disc')), tot = g - disc, cash = S.pays.filter(p => p.mode === 'CASH').reduce((a, p) => a + num(p.amt), 0), upi = S.pays.filter(p => p.mode !== 'CASH').reduce((a, p) => a + num(p.amt), 0);
    const prev = S.balance === undefined ? (S.party ? S.party.bal : 0) : S.balance - (edit ? (num(edit.total) - num(edit.cashIn) - num(edit.upiIn)) : 0), nb = prev + tot - cash - upi;
    const lim = S.party && S.party.limit;
    $('sum').innerHTML = `<div><span>आज का माल</span><span>₹ ${inr(g)}</span></div>${disc ? `<div><span>− छूट</span><span>₹ ${inr(disc)}</span></div>` : ''}
      <div><span>− 💵 नकद आया</span><span>₹ ${inr(cash)}</span></div><div><span>− 📱 PhonePe / बैंक</span><span>₹ ${inr(upi)}</span></div>
      ${S.party ? `<div><span>पिछला बकाया</span><span>₹ ${inr(prev)}</span></div><div class="big" style="color:${nb > 0 ? 'var(--red)' : 'var(--green)'}"><span>= नया बकाया</span><span>₹ ${inr(nb)}</span></div>` : ''}
      ${lim && nb > lim ? `<div class="rj-warn rj-bad" style="margin-top:6px">⚠️ उधार सीमा ₹${inr(lim)} पार — बकाया ₹${inr(nb)} हो जाएगा</div>` : ''}`;
    S._nb = nb; S._tot = tot;
  }
  drawItems(); pb.bind(recalc); $('disc').oninput = recalc; recalc();
  $('addRow').onclick = () => { S.rows.push(blank()); drawItems(); };
  if (!edit) bindMic(text => {
    S.voice = text; const r = P.parseSale(text, ctx()), w = r.warn.slice();
    S.rows = r.items.map(it => { const m = itemOf(it.item) || {}, rate = it.rate || (S.lastRates && S.lastRates[it.item]) || m.rate || 0; if (!it.rate) w.push(it.item + ' का रेट नहीं सुना — ₹' + inr(rate) + ' भरा'); return { item: it.item, unit: m.unit || '', qty: it.qty, rate, auto: !it.rate }; });
    if (!S.rows.length) S.rows = [blank()];
    S.pays = r.pays.map(p => { const o = { mode: p.mode, amt: p.amt, notes: {}, change: {}, acct: p.acct || ((SET().accts || []).length === 1 ? SET().accts[0].name : '') }; return o; });
    S.pays.forEach(p => { if (p.mode === 'CASH') { let left = p.amt; DEN.forEach(d => { const k = Math.floor(left / d); if (k > 0) { p.notes[d] = k; left -= k * d; } }); if (left) p.notes.c = left; w.push('नकद ₹' + inr(p.amt) + ' के नोट अपने-आप भरे — असली नोट देखकर ठीक करें'); } if (p.mode === 'UPI' && !p.acct) w.push('PhonePe किसके खाते में — चुनें'); });
    if (r.note) $('note').value = r.note;
    drawItems(); S._drawPays(); recalc();
    if (r.party && !S.party) S._search(r.party);
    $('pWarn').innerHTML = (r.party ? '' : '<div class="rj-warn">पार्टी का नाम नहीं सुना — नीचे लिखकर चुनें</div>') + w.map(x => `<div class="rj-warn">${esc(x)}</div>`).join('') + (S.party ? '' : '<div class="rj-warn">👇 नीचे सही पार्टी छूकर चुनें — अपने-आप नहीं चुनी जाती</div>');
  });
  $('speak').onclick = () => say([(S.party ? S.party.name : 'पार्टी नहीं चुनी')].concat(S.rows.filter(r => num(r.qty)).map(r => `${r.item} ${r.qty} ${r.unit || 'नग'}, रेट ${r.rate}`)).concat(S.pays.filter(p => num(p.amt)).map(p => (p.mode === 'CASH' ? 'नकद ' : p.mode === 'UPI' ? 'फोनपे ' + (p.acct || '') + ' ' : 'बैंक ') + num(p.amt) + ' रुपये')).concat(S.party ? ['नया बकाया ' + Math.round(S._nb) + ' रुपये'] : []).join('। '));
  $('save').onclick = async e => {
    if (!S.party) return toast('पहले पार्टी चुनें', 3500);
    const items = S.rows.filter(r => num(r.qty) > 0 && String(r.item).trim()).map(r => ({ item: String(r.item).trim(), unit: r.unit, qty: num(r.qty), rate: num(r.rate) }));
    if (items.some(i => !i.rate)) return toast('हर माल का रेट डालें', 3500);
    const pays = paysPayload(S.pays); if (!items.length && !pays.length) return toast('माल या पैसा — कुछ तो डालें', 3500);
    const pe = paysCheck(S.pays); if (pe) return toast(pe, 4000);
    const big = Math.max(goods(), ...pays.map(p => p.amt), 0);
    if (big >= SET().bigAmt && !confirm(`बड़ी रकम — एक बार देख लें:\n\n${S.party.name}\nमाल: ₹ ${inr(goods())}\nआया: ₹ ${inr(pays.reduce((a, p) => a + p.amt, 0))}\nनया बकाया: ₹ ${inr(S._nb)}\n\nसही है?`)) return;
    if (!edit) { try { const rr = await api('rjRecent', { partyId: S.party.id, days: 3 }); const same = rr.lines.find(l => l.status !== 'DELETED' && l.type === 'SALE' && (Math.abs(num(l.total) - (goods() - num(val('disc')))) < 1 && goods()) || (l.type === 'SALE' && pays.length && Math.abs(num(l.cashIn) + num(l.upiIn) - pays.reduce((a, p) => a + p.amt, 0)) < 1));
      if (same && !confirm(`⚠️ इसी पार्टी की ऐसी ही एंट्री पहले भी है:\n${dmy(same.date)} ${hm(same.ts)} · माल ₹${inr(same.total)} · आया ₹${inr(num(same.cashIn) + num(same.upiIn))}\n\nफिर भी नई एंट्री सेव करें?`)) return; } catch (err) {} }
    const b = e.target; busy(b, true);
    try {
      const res = await send('rjSave', { id: edit ? edit.id : '', date, type: 'SALE', partyId: S.party.id, partyName: S.party.name, items, disc: num(val('disc')), pays, note: val('note'), photo: S.photo, voice: S.voice });
      store.del('rjEdit');
      if (res.queued) { toast('⏳ फ़ोन में रख ली — नेट आते ही जाएगी'); return go('rojmel?date=' + date); }
      afterSale(res.r.line, S.party, date);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};
function afterSale(l, party, date) {
  const d = l.d || {}, mob = party.mobile;
  const txt = `🙏 नमस्ते ${party.name} जी\n📒 *${dmy(l.date)} का हिसाब*\n` + (d.items || []).map(i => `• ${i.item} ${i.qty} ${i.unit || ''} × ₹${inr(i.rate)} = ₹${inr(i.amt)}`).join('\n') +
    (d.disc ? `\nछूट: ₹${inr(d.disc)}` : '') + `\n*माल: ₹${inr(l.total)}*` + ((d.pays || []).length ? '\nआया: ' + d.pays.map(p => (p.mode === 'CASH' ? 'नकद' : p.mode === 'UPI' ? 'PhonePe' : 'बैंक') + ' ₹' + inr(p.amt)).join(', ') : '') +
    `\n\nपिछला बकाया: ₹${inr(d.prevBal)}\n*अब कुल बकाया: ₹${inr(d.newBal)}*\n\n— चौधरी जी (रामस्वरूप जी)`;
  $app.innerHTML = `<div class="rj-top"><div class="eb">✔ सेव हो गई</div><div class="dt"><span>${esc(party.name)}</span></div>
    <div class="rj-kp"><div><small>आज का माल</small><b>₹ ${inr(l.total)}</b></div><div class="now"><small>नया बकाया</small><b>₹ ${inr(d.newBal)}</b></div></div></div>
    <div class="card"><pre style="white-space:pre-wrap;font:15px var(--font);margin:0">${esc(txt)}</pre></div>
    <button class="btn block" id="wa" style="background:#16A34A">📤 पार्टी को WhatsApp रसीद${mob ? ' (' + esc(mob) + ')' : ''}</button>
    <a class="btn ghost block" style="margin-top:10px" href="#rjsale?date=${date}">🟢 अगली बिक्री</a><a class="btn ghost block" style="margin-top:10px" href="#rojmel">📒 आज का रोजमेल</a>`;
  $('wa').onclick = () => { if (!mob) toast('पार्टी का मोबाइल नहीं है — WhatsApp में नंबर चुनें', 4000); waText(mob, txt); };
}

// ═════════════ 🔴 EXPENSE ═════════════
routes.rjexp = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  await meta(); const date = curDate(p), set = SET(), edit = p.id ? store.get('rjEdit', null) : null, dd = store.get('rjDay2_' + date, null), ed = edit ? edit.d || {} : {};
  const S = { head: ed.head || '', who: ed.who || '', vehicle: ed.vehicle || '', mode: ed.mode || 'CASH', acct: ed.acct || '', notes: Object.assign({}, ed.notes || {}), shot: '', shotId: ed.shot || '', photo: '', voice: '', avail: availFrom(dd) };
  const heads = set.heads.length ? set.heads : ['घर', 'डीज़ल / पेट्रोल', 'गाड़ी / मशीन', 'स्टाफ', 'सरपंच / चुनाव', 'अन्य'];
  $app.innerHTML = `<h2>🔴 खर्च / दिया · ${dmy(date)}</h2>
    ${edit ? '<div class="rj-warn">✏️ एंट्री बदल रहे हैं — एक ही बार</div>' : micBox('बोलें: "नेमीनाथ बाबा पेट्रोल नब्बे हज़ार एन"  ·  "7600 पर ग्यारह सौ"  ·  "मजदूरी फोनपे बीस हज़ार मुकेश"')}
    <div id="eWarn"></div>
    <div class="card"><label>विवरण</label><input id="desc" value="${esc(ed.desc || '')}" placeholder="जैसे: दूध, पानी टैंकर, नेमीनाथ बाबा पेट्रोल">
      <label>पैसा कहाँ से</label><div class="rj-sw" id="mode"><span data-v="CASH">💵 नकद (गल्ला)</span><span data-v="UPI">📱 PhonePe</span><span data-v="BANK">🏦 बैंक</span></div>
      <div id="amtBox"></div></div>
    <div class="card"><label>मद</label><div class="rj-chips" id="heads">${heads.map(h => `<span data-v="${esc(h)}">${esc(h)}</span>`).join('')}</div>
      <label>किसने दिया / किसके हाथ</label><div class="rj-chips" id="who">${set.who.map(h => `<span data-v="${esc(h)}">${esc(h)}</span>`).join('')}<span data-v="__">दूसरा…</span></div><input id="whoO" placeholder="नाम लिखें" style="display:none">
      <label>गाड़ी / मशीन नं. (वैकल्पिक)</label><div class="rj-chips" id="veh">${set.vehicles.map(h => `<span data-v="${esc(h)}">${esc(h)}</span>`).join('')}</div>
      <label>नोट</label><input id="note" value="${esc(edit ? edit.note : '')}">${photoBtn('ph', 'पर्ची / बिल की फोटो')}</div>
    <div class="rj-save"><button class="btn ghost" id="speak" type="button">🔊</button><button class="btn" id="save">✔ सेव</button></div>`;
  bindPhoto('ph', S);
  let amt = num(ed.amt);
  const drawAmt = () => {
    $('mode').querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.v === S.mode));
    if (S.mode === 'CASH') { const pad = notesPad(S, 'notes', { avail: S.avail, split: true, amount: () => prompt('कितने रुपये?', amt || '') });
      $('amtBox').innerHTML = `<div class="rj-tot"><div class="big"><span>रकम (नोटों से)</span><span id="eAmt">₹ ${inr(nSum(S.notes))}</span></div></div>${pad.html}`; pad.bind(t => { amt = t; $('eAmt').textContent = '₹ ' + inr(t); }); }
    else { const accts = SET().accts || [];
      $('amtBox').innerHTML = `<label>रकम ₹</label><input id="amt" type="number" inputmode="numeric" value="${amt || ''}" style="font:700 22px var(--num)">
        <label>किस खाते से</label>${accts.length ? `<div class="rj-chips" id="acc">${accts.map(a => `<span data-v="${esc(a.name)}" class="${S.acct === a.name ? 'on' : ''}">${esc(a.name)}</span>`).join('')}</div>` : '<div class="rj-warn">सेटिंग में खाते नहीं डाले</div>'}
        <div class="row" style="margin-top:6px"><button type="button" class="btn ghost sm" id="shotB">🧾 ${S.shot || S.shotId ? 'स्क्रीनशॉट बदलें' : 'स्क्रीनशॉट जोड़ें'}</button></div>${S.shot ? `<img src="${S.shot}" style="height:60px;border-radius:8px;margin-top:6px">` : ''}`;
      $('amt').oninput = () => amt = num($('amt').value);
      if ($('acc')) $('acc').querySelectorAll('span').forEach(s => s.onclick = () => { S.acct = s.dataset.v; drawAmt(); });
      $('shotB').onclick = () => pickPhoto(d => { S.shot = d; drawAmt(); }); }
  };
  $('mode').querySelectorAll('span').forEach(s => s.onclick = () => { S.mode = s.dataset.v; drawAmt(); }); drawAmt();
  const chips = (id, key) => { const host = $(id); const draw = () => host.querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.v === S[key] || (s.dataset.v === '__' && S[key] && ![...host.querySelectorAll('span')].some(x => x.dataset.v === S[key]))));
    host.querySelectorAll('span').forEach(s => s.onclick = () => { if (s.dataset.v === '__') { $('whoO').style.display = ''; $('whoO').focus(); S[key] = $('whoO').value || ''; } else { S[key] = S[key] === s.dataset.v ? '' : s.dataset.v; if (key === 'who') $('whoO').style.display = 'none'; } draw(); }); draw(); return draw; };
  const dH = chips('heads', 'head'), dW = chips('who', 'who'), dV = chips('veh', 'vehicle');
  $('whoO').oninput = () => { S.who = $('whoO').value.trim(); dW(); };
  if (edit && S.who && !set.who.includes(S.who)) { $('whoO').style.display = ''; $('whoO').value = S.who; dW(); }
  if (!edit) bindMic(text => {
    S.voice = text; const r = P.parseExpense(text, Object.assign({}, set, { items: ITEMS() }));
    $('desc').value = r.desc || text; amt = r.amount || amt;
    if (r.mode) S.mode = r.mode; if (r.acct) S.acct = r.acct; if (r.head) S.head = r.head; if (r.who) S.who = r.who; if (r.vehicle) S.vehicle = r.vehicle;
    if (S.mode === 'CASH' && amt) { S.notes = {}; let left = amt; DEN.forEach(d => { let k = Math.floor(left / d); if (S.avail) k = Math.min(k, Math.max(0, num(S.avail[d]))); if (k > 0) { S.notes[d] = k; left -= k * d; } }); if (left) S.notes.c = left; }
    drawAmt(); dH(); dW(); dV();
    $('eWarn').innerHTML = r.warn.map(x => `<div class="rj-warn">${esc(x)}</div>`).join('') + (S.mode === 'CASH' && amt ? '<div class="rj-warn">नोट अपने-आप भरे — जो नोट सच में दिए, वही रखें</div>' : '') + (r.head ? '' : '<div class="rj-warn">मद चुनें</div>');
  });
  $('speak').onclick = () => say(`${val('desc')}। ${amt} रुपये। ${S.head || 'मद नहीं चुना'}। ${S.who ? 'किसने: ' + S.who : ''}। ${MODE_TXT[S.mode].slice(2)} ${S.acct || ''}`);
  $('save').onclick = async e => {
    if (!val('desc')) return toast('विवरण डालें'); if (!(amt > 0)) return toast('रकम डालें'); if (!S.head) return toast('मद चुनें');
    if (S.mode === 'CASH' && nSum(S.notes) !== amt) return toast('नोटों का जोड़ रकम से नहीं मिलता');
    if (S.mode !== 'CASH' && (SET().accts || []).length && !S.acct) return toast('किस खाते से — चुनें');
    if (amt >= SET().bigAmt && !confirm(`बड़ी रकम — एक बार देख लें:\n\n${val('desc')}\n₹ ${inr(amt)} · ${MODE_TXT[S.mode]}\n\nसही है?`)) return;
    const b = e.target; busy(b, true);
    try {
      const res = await send('rjSave', { id: edit ? edit.id : '', date, type: 'EXP', desc: val('desc'), amt, head: S.head, who: S.who, vehicle: S.vehicle, mode: S.mode, acct: S.acct, notes: S.notes, shot: S.shot, note: val('note'), photo: S.photo, voice: S.voice });
      toast(res.queued ? '⏳ फ़ोन में रख ली — नेट आते ही जाएगी' : '✔ सेव हो गई'); store.del('rjEdit'); go('rojmel?date=' + date);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ 📦 PURCHASE BILL (GST) ═════════════
routes.rjbuy = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  await meta(); const date = curDate(p), edit = p.id ? store.get('rjEdit', null) : null, ed = edit ? edit.d || {} : {}, dd = store.get('rjDay2_' + date, null);
  const S = { party: null, rows: [], pays: [], photo: '', voice: '', gstMode: ed.gstMode || 'EXCL', inter: ed.inter, freightIn: ed.freightIn !== false, avail: availFrom(dd) };
  if (edit) { S.party = (META.parties || []).find(x => x.id === edit.partyId) || { id: edit.partyId, name: edit.partyName }; S.rows = (ed.items || []).map(i => ({ item: i.item, unit: i.unit, qty: i.qty, rate: i.rate, gst: i.gstPct })); S.pays = JSON.parse(JSON.stringify(ed.pays || [])).map(p => Object.assign(p, { shotId: p.shot, shot: '' })); }
  if (!S.rows.length) S.rows = [{ item: '', unit: '', qty: 0, rate: 0, gst: 18 }];
  const own = String(SET().ownGstin || '').slice(0, 2);
  const pk = partyPicker(S, party => { if (party && party.gstin) $('gstin').value = party.gstin; autoInter(); recalc(); }, { label: 'सप्लायर (किससे आया)', supplier: true, noName: true });
  const pb = paysBlock(S, { title: '💸 अभी कुछ दिया?', out: true });
  $app.innerHTML = `<h2>📦 माल आया · खरीद बिल · ${dmy(date)}</h2>
    <div class="card">${pk.html}
      <div class="row"><div><label>बिल नंबर</label><input id="billNo" value="${esc(ed.billNo || '')}"></div><div><label>बिल की तारीख</label><input id="billDate" type="date" value="${esc(ed.billDate || date)}"></div></div>
      <label>सप्लायर GSTIN</label><input id="gstin" maxlength="15" value="${esc(ed.gstin || '')}" style="text-transform:uppercase" placeholder="वैकल्पिक — राज्य से GST तय होगा">
      <label>रेट कैसे लिखा है</label><div class="rj-sw" id="gm"><span data-v="EXCL">रेट + GST अलग</span><span data-v="INCL">रेट GST सहित</span></div>
      <label>GST का प्रकार</label><div class="rj-sw" id="it"><span data-v="N">CGST + SGST</span><span data-v="Y">IGST</span></div><div class="small muted" id="itH"></div></div>
    <div class="card"><h3 style="margin-top:0">माल</h3><div id="items"></div><button type="button" class="btn ghost sm" id="addRow">➕ और माल</button>
      <datalist id="rjItemsDl">${ITEMS().map(i => `<option value="${esc(i.name)}">`).join('')}</datalist>
      <div class="row" style="margin-top:8px"><div><label>भाड़ा / गाड़ी ₹</label><input id="fr" type="number" inputmode="numeric" value="${ed.freight || ''}"></div><div><label>भाड़ा</label><div class="rj-sw" id="fin"><span data-v="Y">बिल में जुड़ा</span><span data-v="N">अलग दिया</span></div></div></div>
      <label>बिल पर लिखा कुल ₹ (मिलान के लिए)</label><input id="seen" type="number" inputmode="numeric" placeholder="वैकल्पिक"></div>
    <div class="rj-tot" id="sum"></div>
    ${pb.html}
    <div class="card"><label>नोट</label><input id="note" value="${esc(edit ? edit.note : '')}">${photoBtn('ph', 'बिल / बिल्टी की फोटो')}</div>
    <div class="rj-save"><button class="btn" id="save">✔ सेव</button></div>`;
  pk.bind(); bindPhoto('ph', S);
  function autoInter() { const g = val('gstin').toUpperCase(); if (S.inter === undefined || S._autoInter) { if (own && g.length >= 2) { S.inter = g.slice(0, 2) !== own; S._autoInter = true; $('itH').textContent = 'सप्लायर का राज्य ' + g.slice(0, 2) + (S.inter ? ' ≠ ' : ' = ') + own + ' → ' + (S.inter ? 'IGST' : 'CGST + SGST') + ' अपने-आप'; } } sw(); }
  const sw = () => { $('gm').querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.v === S.gstMode)); $('it').querySelectorAll('span').forEach(s => s.classList.toggle('on', (s.dataset.v === 'Y') === !!S.inter)); $('fin').querySelectorAll('span').forEach(s => s.classList.toggle('on', (s.dataset.v === 'Y') === S.freightIn)); };
  $('gm').querySelectorAll('span').forEach(s => s.onclick = () => { S.gstMode = s.dataset.v; sw(); drawItems(); recalc(); });
  $('it').querySelectorAll('span').forEach(s => s.onclick = () => { S.inter = s.dataset.v === 'Y'; S._autoInter = false; $('itH').textContent = ''; sw(); recalc(); });
  $('fin').querySelectorAll('span').forEach(s => s.onclick = () => { S.freightIn = s.dataset.v === 'Y'; sw(); recalc(); });
  $('gstin').oninput = () => { autoInter(); recalc(); };
  const calcRow = r => { const g = num(r.gst), gross = num(r.qty) * num(r.rate), tx = S.gstMode === 'INCL' ? gross / (1 + g / 100) : gross, gs = tx * g / 100; return { tx, gs, tot: tx + gs }; };
  function drawItems() {
    $('items').innerHTML = S.rows.map((r, i) => { const c = calcRow(r); return `<div class="rj-item"><div class="r1"><input list="rjItemsDl" data-it="${i}" value="${esc(r.item)}" placeholder="माल"><input class="unit" data-un="${i}" value="${esc(r.unit || '')}" placeholder="इकाई"><button type="button" class="x" data-x="${i}">✕</button></div>
      <div class="r2" style="grid-template-columns:1fr 1fr 70px"><input data-q="${i}" type="number" inputmode="decimal" value="${r.qty || ''}" placeholder="नग" style="font:700 16px var(--num)"><input data-r="${i}" type="number" inputmode="decimal" value="${r.rate || ''}" placeholder="रेट ₹" style="text-align:right;font:700 16px var(--num)"><input data-g="${i}" type="number" inputmode="decimal" value="${r.gst}" title="GST %" style="text-align:center;font:700 15px var(--num)"></div>
      <div class="amt"><span>टैक्सेबल ₹${inr2(c.tx)} + GST ${num(r.gst)}% ₹${inr2(c.gs)}</span><span>₹ ${inr2(c.tot)}</span></div></div>`; }).join('');
    const I = $('items');
    const amtTxt = i => { const c = calcRow(S.rows[i]), r = S.rows[i]; I.querySelectorAll('.rj-item')[i].querySelector('.amt').innerHTML = `<span>टैक्सेबल ₹${inr2(c.tx)} + GST ${num(r.gst)}% ₹${inr2(c.gs)}</span><span>₹ ${inr2(c.tot)}</span>`; };
    I.querySelectorAll('[data-q]').forEach(x => x.oninput = () => { S.rows[+x.dataset.q].qty = num(x.value); amtTxt(+x.dataset.q); recalc(); });
    I.querySelectorAll('[data-r]').forEach(x => x.oninput = () => { S.rows[+x.dataset.r].rate = num(x.value); amtTxt(+x.dataset.r); recalc(); });
    I.querySelectorAll('[data-g]').forEach(x => x.oninput = () => { S.rows[+x.dataset.g].gst = num(x.value); amtTxt(+x.dataset.g); recalc(); });
    I.querySelectorAll('[data-un]').forEach(x => x.oninput = () => { S.rows[+x.dataset.un].unit = x.value.trim(); });
    I.querySelectorAll('[data-it]').forEach(x => x.onchange = () => { const k = +x.dataset.it, r = S.rows[k], m = itemOf(x.value.trim()); r.item = x.value.trim(); if (m) { r.unit = m.unit; r.gst = m.gst || 18; I.querySelector(`[data-un="${k}"]`).value = r.unit || ''; I.querySelector(`[data-g="${k}"]`).value = r.gst; } amtTxt(k); recalc(); });
    I.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { S.rows.splice(+b.dataset.x, 1); drawItems(); recalc(); });
  }
  function recalc() {
    let tx = 0, gs = 0; S.rows.forEach(r => { const c = calcRow(r); tx += c.tx; gs += c.gs; });
    const fr = num(val('fr')), raw = tx + gs + (S.freightIn ? fr : 0), tot = Math.round(raw), ro = tot - raw, paid = S.pays.reduce((a, p) => a + num(p.amt), 0), seen = num(val('seen'));
    $('sum').innerHTML = `<div><span>टैक्सेबल वैल्यू</span><span>₹ ${inr2(tx)}</span></div>${S.inter ? `<div><span>IGST</span><span>₹ ${inr2(gs)}</span></div>` : `<div><span>CGST</span><span>₹ ${inr2(gs / 2)}</span></div><div><span>SGST</span><span>₹ ${inr2(gs / 2)}</span></div>`}
      ${fr ? `<div><span>भाड़ा ${S.freightIn ? '(बिल में)' : '(अलग — बिल में नहीं)'}</span><span>₹ ${inr(fr)}</span></div>` : ''}${Math.abs(ro) >= 0.01 ? `<div><span>राउंड ऑफ़</span><span>${ro > 0 ? '+' : ''}${inr2(ro)}</span></div>` : ''}
      <div class="big"><span>= बिल का कुल</span><span>₹ ${inr(tot)}</span></div><div><span>अभी दिया</span><span>₹ ${inr(paid)}</span></div><div style="color:var(--red)"><span>सप्लायर को बाकी देना</span><span>₹ ${inr(tot - paid)}</span></div>
      ${seen && Math.abs(seen - tot) >= 1 ? `<div class="rj-warn rj-bad" style="margin-top:6px">⚠️ बिल पर ₹${inr(seen)} लिखा है, ऐप का कुल ₹${inr(tot)} — रेट / GST / भाड़ा जाँचें</div>` : seen ? '<div class="rj-warn rj-ok" style="margin-top:6px">✔ बिल का कुल मिल गया</div>' : ''}`;
  }
  sw(); drawItems(); pb.bind(recalc); $('fr').oninput = recalc; $('seen').oninput = recalc; recalc();
  $('addRow').onclick = () => { S.rows.push({ item: '', unit: '', qty: 0, rate: 0, gst: 18 }); drawItems(); };
  $('save').onclick = async e => {
    if (!S.party) return toast('सप्लायर चुनें'); const items = S.rows.filter(r => num(r.qty) && String(r.item).trim()).map(r => ({ item: String(r.item).trim(), unit: r.unit, qty: num(r.qty), rate: num(r.rate), gst: num(r.gst) }));
    if (!items.length) return toast('कम से कम एक माल डालें'); if (items.some(i => !i.rate)) return toast('हर माल का रेट डालें');
    const pe = paysCheck(S.pays, true); if (pe) return toast(pe, 4000);
    const b = e.target; busy(b, true);
    try {
      const res = await send('rjSave', { id: edit ? edit.id : '', date, type: 'BUY', supplierId: S.party.id, gstin: val('gstin'), billNo: val('billNo'), billDate: val('billDate'), gstMode: S.gstMode, inter: !!S.inter, items, freight: num(val('fr')), freightIn: S.freightIn, billTotalSeen: num(val('seen')), pays: paysPayload(S.pays), note: val('note'), photo: S.photo });
      toast(res.queued ? '⏳ फ़ोन में रख ली' : '✔ बिल सेव — स्टॉक और सप्लायर खाते में जुड़ेगा'); store.del('rjEdit'); go('rojmel?date=' + date);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ 🔁 CASH MOVES / NOTE EXCHANGE ═════════════
routes.rjmove = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  await meta(); const date = curDate(p), edit = p.id ? store.get('rjEdit', null) : null, ed = edit ? edit.d || {} : {}, dd = store.get('rjDay2_' + date, null);
  const S = { kind: ed.kind || '', acct: ed.acct || '', notes: Object.assign({}, ed.notes || {}), notesIn: Object.assign({}, ed.notesIn || {}), shot: '', photo: '', avail: availFrom(dd) };
  $app.innerHTML = `<h2>🔁 नकद इधर-उधर · ${dmy(date)}</h2>
    <div class="card"><label>क्या हुआ</label><div class="rj-chips" id="kind">${Object.keys(MOVES).map(k => `<span data-v="${k}">${MOVES[k]}</span>`).join('')}</div><div id="kHint" class="small muted"></div></div>
    <div id="mBody"></div>
    <div class="card"><label>नोट</label><input id="note" value="${esc(edit ? edit.note : '')}"></div>
    <div class="rj-save"><button class="btn" id="save">✔ सेव</button></div>`;
  const HINT = { BANK_DEP: 'गल्ले की नकदी बैंक में जमा कराई — खर्च नहीं, सिर्फ़ रोकड़ घटेगी', TO_OWNER: 'चौधरी जी को गल्ले से नकद दिया — खर्च नहीं', FROM_STAFF: 'लड़के के खाते में PhonePe आया था, उसने नकद लाकर गल्ले में दिया — गल्ला बढ़ेगा, उसका बाकी घटेगा', STAFF_SEND: 'लड़के ने अपने खाते से पैसा चौधरी जी/बैंक को भेजा — गल्ले में कोई फर्क नहीं, उसका बाकी घटेगा', EXCHANGE: 'जितने के नोट दिए उतने के लिए — रकम वही रहेगी' };
  let amt = num(ed.amt);
  const draw = () => {
    $('kind').querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.v === S.kind)); $('kHint').textContent = HINT[S.kind] || '';
    const accts = SET().accts || [], acc = `<label>किस लड़के / खाते का</label><div class="rj-chips" id="acc">${accts.map(a => `<span data-v="${esc(a.name)}" class="${S.acct === a.name ? 'on' : ''}">${esc(a.name)}</span>`).join('')}</div>`;
    if (!S.kind) { $('mBody').innerHTML = ''; return; }
    if (S.kind === 'EXCHANGE') { const a = notesPad(S, 'notes', { title: '➖ गल्ले से दिए नोट', avail: S.avail }), b = notesPad(S, 'notesIn', { title: '➕ बदले में लिए नोट' });
      $('mBody').innerHTML = `<div class="card">${a.html}</div><div class="card">${b.html}</div><div class="rj-tot" id="exT"></div>`;
      const t = () => { const x = nSum(S.notes), y = nSum(S.notesIn); $('exT').innerHTML = `<div class="big" style="color:${x === y && x ? 'var(--green)' : 'var(--red)'}"><span>दिए ₹${inr(x)} · लिए ₹${inr(y)}</span><span>${x === y && x ? '✔ बराबर' : '✖ बराबर नहीं'}</span></div>`; };
      a.bind(t); b.bind(t); t(); return; }
    if (S.kind === 'STAFF_SEND') { $('mBody').innerHTML = `<div class="card">${acc}<label>रकम ₹</label><input id="amt" type="number" inputmode="numeric" value="${amt || ''}" style="font:700 22px var(--num)"><div class="row" style="margin-top:8px"><button type="button" class="btn ghost sm" id="shotB">🧾 स्क्रीनशॉट</button></div>${S.shot ? `<img src="${S.shot}" style="height:60px;border-radius:8px;margin-top:6px">` : ''}</div>`;
      $('amt').oninput = () => amt = num($('amt').value); $('shotB').onclick = () => pickPhoto(d => { S.shot = d; draw(); }); }
    else { const pad = notesPad(S, 'notes', { avail: S.kind === 'FROM_STAFF' ? null : S.avail, split: S.kind !== 'FROM_STAFF', amount: () => prompt('कितने रुपये?', amt || '') });
      $('mBody').innerHTML = `<div class="card">${S.kind === 'FROM_STAFF' || S.kind === 'BANK_DEP' ? acc : ''}<div class="rj-tot"><div class="big"><span>रकम (नोटों से)</span><span id="mA">₹ ${inr(nSum(S.notes))}</span></div></div>${pad.html}</div>`;
      pad.bind(t => { amt = t; $('mA').textContent = '₹ ' + inr(t); }); }
    if ($('acc')) $('acc').querySelectorAll('span').forEach(s => s.onclick = () => { S.acct = s.dataset.v; draw(); });
  };
  $('kind').querySelectorAll('span').forEach(s => s.onclick = () => { if (edit) return toast('प्रकार नहीं बदल सकते'); S.kind = s.dataset.v; draw(); }); draw();
  $('save').onclick = async e => {
    if (!S.kind) return toast('क्या हुआ — चुनें');
    const b = e.target; busy(b, true);
    try { const res = await send('rjSave', { id: edit ? edit.id : '', date, type: 'MOVE', kind: S.kind, acct: S.acct, amt: S.kind === 'STAFF_SEND' ? amt : nSum(S.notes), notes: S.notes, notesIn: S.notesIn, shot: S.shot, note: val('note') });
      toast(res.queued ? '⏳ फ़ोन में रख ली' : '✔ सेव हो गई'); store.del('rjEdit'); go('rojmel?date=' + date); }
    catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ 🔒 CLOSE DAY ═════════════
routes.rjclose = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  if (!navigator.onLine) { $app.innerHTML = '<div class="card center">📴 दिन बंद करने के लिए इंटरनेट चाहिए</div>'; return; }
  $app.innerHTML = '<div class="card center">⏳</div>';
  await meta(); const date = curDate(p), d = await loadDay(date);
  if (d.closed) return go('rojmel?date=' + date);
  if ((d.queued || []).length) { $app.innerHTML = '<div class="card center">⏳ कुछ एंट्री अभी फ़ोन में रुकी हैं — पहले नेट से भेज दें, फिर दिन बंद करें।<br><br><a class="btn ghost" href="#rojmel">वापस</a></div>'; return; }
  const calc = d.balance, exp = d.notesNow || {}, S = { photo: '', denoms: d.notesKnown ? Object.assign({}, exp) : {}, stock: {} };
  const items = Object.keys(d.stockNow || {}).filter(k => num(d.stockNow[k]) || num(d.stockOpen[k]));
  $app.innerHTML = `<h2>🔒 दिन बंद · ${dmy(date)}</h2>
    <div class="card"><table class="rj-tb"><tr><td>सुबह की बाकी (श्री पोता)</td><td class="n">₹ ${inr(d.opening)}</td></tr><tr><td>+ नकद आया</td><td class="n" style="color:var(--green)">₹ ${inr(d.totals.cashIn)}</td></tr>
      <tr><td>− नकद गया</td><td class="n" style="color:var(--red)">₹ ${inr(d.totals.cashOut)}</td></tr><tr><td><b>= हिसाब से गल्ले में</b></td><td class="n"><b>₹ ${inr(calc)}</b></td></tr></table>
      <div class="small muted" style="margin-top:6px">📱 PhonePe / बैंक आया ₹${inr(d.totals.upiIn)} — गल्ले में नहीं गिना</div></div>
    <div class="card"><h3 style="margin-top:0">💵 गल्ले के नोट गिनें</h3>${d.notesKnown ? '<div class="small muted" style="margin-bottom:6px">हिसाब से जितने होने चाहिए, उतने पहले से भरे हैं — गिनकर जहाँ अलग हो वहाँ बदलें</div>' : '<div class="rj-warn">नोट-वार ओपनिंग नहीं है — सब नोट गिनकर भरें</div>'}
      <table class="rj-tb" id="den"><tr><th>नोट</th><th class="n">हिसाब से</th><th class="n">गिने</th><th class="n">फर्क</th></tr>${DEN.concat(['c']).map(x => `<tr><td><b>${x === 'c' ? 'सिक्के ₹' : '₹' + x}</b></td><td class="n">${d.notesKnown ? num(exp[x]) : '—'}</td><td class="n"><input data-d="${x}" type="number" inputmode="numeric" value="${S.denoms[x] || ''}" style="width:86px;text-align:right;font:700 15px var(--num);padding:6px"></td><td class="n" data-f="${x}"></td></tr>`).join('')}</table>
      <div class="rj-tot"><div class="big"><span>गिनी हुई नकदी</span><span id="cnt">₹ 0</span></div></div><div id="diff"></div></div>
    ${items.length ? `<div class="card"><h3 style="margin-top:0">📦 स्टॉक गिनती (वैकल्पिक)</h3><table class="rj-tb"><tr><th>माल</th><th class="n">हिसाब से</th><th class="n">गिना</th></tr>${items.map(k => `<tr><td>${esc(k)}</td><td class="n">${num(d.stockNow[k])}</td><td class="n"><input data-s="${esc(k)}" type="number" inputmode="numeric" placeholder="—" style="width:80px;text-align:right;font:700 15px var(--num);padding:6px"></td></tr>`).join('')}</table><div id="sdiff"></div></div>` : ''}
    <div class="card" id="rsnBox" style="display:none"><label>फर्क का कारण (ज़रूरी)</label><input id="rsn" placeholder="जैसे: 500 का नोट कम, 1 पेटी टूटी"></div>
    <div class="card">${photoBtn('reg', 'रजिस्टर के पन्ने की फोटो (वैकल्पिक)')}</div>
    <div class="rj-save"><button class="btn gold" id="close" style="font-size:18px">🔒 दिन बंद करें</button></div>`;
  bindPhoto('reg', S);
  const upd = () => {
    const c = nSum(S.denoms), diff = calc - c; $('cnt').textContent = '₹ ' + inr(c);
    DEN.concat(['c']).forEach(x => { const f = num(S.denoms[x]) - num(exp[x]); $app.querySelector(`[data-f="${x}"]`).innerHTML = d.notesKnown && f ? `<b style="color:var(--red)">${f > 0 ? '+' : ''}${f}</b>` : d.notesKnown ? '✔' : ''; });
    $('diff').innerHTML = diff === 0 ? '<div class="rj-warn rj-ok">✔ मिलान सही — फर्क 0</div>' : `<div class="rj-warn rj-bad" style="font-size:15px">✖ फर्क ₹ ${inr(diff)} — ${diff > 0 ? 'गल्ले में कम है' : 'गल्ले में ज़्यादा है'}</div>`;
    const sd = Object.keys(S.stock).filter(k => S.stock[k] !== '' && num(S.stock[k]) !== num(d.stockNow[k]));
    if ($('sdiff')) $('sdiff').innerHTML = sd.length ? `<div class="rj-warn rj-bad">स्टॉक फर्क: ${sd.map(k => esc(k) + ' ' + (num(S.stock[k]) - num(d.stockNow[k]))).join(', ')}</div>` : '';
    $('rsnBox').style.display = diff !== 0 || sd.length ? '' : 'none';
  };
  $app.querySelectorAll('[data-d]').forEach(i => i.oninput = () => { S.denoms[i.dataset.d] = num(i.value); upd(); });
  $app.querySelectorAll('[data-s]').forEach(i => i.oninput = () => { S.stock[i.dataset.s] = i.value === '' ? '' : num(i.value); upd(); });
  upd();
  $('close').onclick = async e => {
    const c = nSum(S.denoms), diff = calc - c, sd = Object.keys(S.stock).filter(k => S.stock[k] !== '' && num(S.stock[k]) !== num(d.stockNow[k]));
    if ((diff !== 0 || sd.length) && val('rsn').length < 3) return toast('फर्क का कारण लिखें', 4000);
    if (!confirm(`${dmy(date)} का दिन बंद करना है?\n\nहिसाब से: ₹ ${inr(calc)}\nगिनी हुई: ₹ ${inr(c)}\nफर्क: ${inr(diff)}\n\nबंद होने के बाद बदलाव सिर्फ़ ऑफिस से होगा।`)) return;
    const b = e.target; busy(b, true, 'बंद कर रहे हैं… (PDF बन रही है)');
    try {
      const r = await api('rjClose', { date, denoms: S.denoms, stockCount: S.stock, reason: val('rsn'), photo: S.photo });
      store.del('rjDay2_' + date);
      $app.innerHTML = `<div class="rj-top"><div class="eb">दिन बंद</div><div class="dt"><span>${dmy(date)} · ${dayName(date)}</span></div>
        <div class="rj-kp"><div><small>शाम की बाकी</small><b>₹ ${inr(r.day.counted)}</b></div><div class="now"><small>${Number(r.day.diff) ? 'फर्क' : 'मिलान'}</small><b>${Number(r.day.diff) ? '₹ ' + inr(r.day.diff) : '✔ सही'}</b></div></div></div>
        <div class="card">✔ शीट में चढ़ गया: एंट्री ${r.posted.entry || 0} · खर्च ${r.posted.kharch || 0}${r.posted.bank ? ' · बैंक ' + r.posted.bank : ''} · स्टॉक ${r.posted.stock || 0} · मिलान 1<br>${r.day.pdfId ? '📄 डे बुक PDF बन गई और ईमेल से भेज दी।' : '⚠️ PDF नहीं बनी — ऑफिस दोबारा बना देगा।'}</div>
        ${r.day.pdfId ? `<button class="btn block" id="op">📄 डे बुक PDF देखें</button>${can('rojmelView') ? '<button class="btn gold block" id="wa" style="margin-top:10px">📤 चौधरी जी को WhatsApp</button>' : ''}` : ''}
        <a class="btn ghost block" style="margin-top:10px" href="#rojmel">वापस</a>`;
      if ($('op')) $('op').onclick = () => openFile(r.day.pdfId);
      if ($('wa')) $('wa').onclick = () => shareFile(r.day.pdfId, 'रोज़नामचा_' + date + '.pdf', r.share, SET().ownerMobile);
    } catch (err) { toast(err.message, 6000); busy(b, false); }
  };
};

// ═════════════ 📜 HISTORY (last 7 days, read-only) ═════════════
routes.rjhist = async function () {
  if (!can('rojmel') && !can('rojmelView')) return go('home');
  $app.innerHTML = '<div class="card center">⏳</div>'; await meta();
  const r = await api('rjRecent', { days: 7 }), by = {};
  r.lines.forEach(l => { (by[l.date] = by[l.date] || []).push(l); });
  $app.innerHTML = `<h2>📜 पिछले 7 दिन की एंट्री</h2><div class="small muted" style="margin-bottom:8px">सिर्फ़ देखने के लिए — डबल एंट्री न हो, इसलिए</div>
    ${Object.keys(by).sort().reverse().map(dt => `<div class="card"><h3 style="margin-top:0">${dmy(dt)} · ${dayName(dt)} <span class="muted small">(${by[dt].length})</span></h3>${by[dt].map(l => lineHtml(l, { noAct: false })).join('')}</div>`).join('') || '<div class="card center muted">कोई एंट्री नहीं</div>'}`;
  r.lines.forEach(l => l.canEdit = false); bindLines(r.lines, '');
};

// ═════════════ 📦 STOCK ═════════════
routes.rjstock = async function (p) {
  if (!can('rojmel') && !can('rojmelView')) return go('home');
  $app.innerHTML = '<div class="card center">⏳</div>'; await meta();
  const from = p.from || today().slice(0, 8) + '01', to = p.to || today(), r = await api('rjStock', { from, to, item: p.item || '' });
  const one = p.item ? r.rows.find(x => x.item === p.item) : null;
  $app.innerHTML = `<h2>📦 स्टॉक रजिस्टर</h2>
    <div class="row"><input type="date" id="sf" value="${from}"><input type="date" id="stt" value="${to}"></div>
    <div class="card"><table class="rj-tb"><tr><th>माल</th><th class="n">शुरू</th><th class="n">+आया</th><th class="n">−गया</th><th class="n">±</th><th class="n">अब</th></tr>
      ${r.rows.map(x => `<tr><td><a href="#rjstock?from=${from}&to=${to}&item=${encodeURIComponent(x.item)}">${esc(x.item)}</a> <small class="muted">${esc(x.unit || '')}</small>${x.low ? ' <span class="rj-tag red">कम</span>' : ''}</td><td class="n">${x.open}</td><td class="n">${x.in}</td><td class="n">${x.out}</td><td class="n">${x.adj || ''}</td><td class="n"><b>${x.close}</b></td></tr>`).join('')}</table>
      ${can('rojmelView') ? `<div class="small" style="margin-top:8px">गोदाम में माल की कीमत (औसत खरीद लागत GST सहित): <b>₹ ${inr(r.value)}</b></div>` : ''}</div>
    ${one ? `<div class="card"><h3 style="margin-top:0">${esc(one.item)} — आया / गया</h3>${(one.moves || []).slice().reverse().map(m => `<div class="rj-line"><div class="m"><b>${m.type === 'BUY' ? '➕ आया' : m.type === 'SALE' ? '➖ गया' : '⚖️ मिलान'} · ${esc(m.party)}</b><small>${dmy(m.date)}${m.rate ? ' · ₹' + inr2(m.rate) : ''}</small></div><div class="a ${m.type === 'BUY' ? 'in' : 'out'}">${m.type === 'SALE' ? '−' : '+'}${Math.abs(m.qty)}</div></div>`).join('') || '<div class="muted">कुछ नहीं</div>'}</div>` : ''}`;
  const ch = () => go(`rjstock?from=${$('sf').value}&to=${$('stt').value}${p.item ? '&item=' + encodeURIComponent(p.item) : ''}`); $('sf').onchange = ch; $('stt').onchange = ch;
};

// ═════════════ 👥 PARTY STATEMENT ═════════════
routes.rjparty = async function (p) {
  if (!can('rojmelView') && !can('rojmel')) return go('home');
  await meta(); const S = { party: null };
  $app.innerHTML = `<h2>👥 पार्टी खाता</h2><div class="card" id="pkW"></div><div class="row"><div><label>से</label><input type="date" id="f"></div><div><label>तक</label><input type="date" id="t" value="${today()}"></div></div><div id="st"></div>`;
  const pk = partyPicker(S, party => party && load(), { noNew: true }); $('pkW').innerHTML = pk.html; pk.bind();
  if (p.id) { const x = (META.parties || []).find(z => z.id === p.id); if (x) { S.party = x; pk.bind(); load(); } }
  $('f').onchange = () => S.party && load(); $('t').onchange = () => S.party && load();
  async function load() {
    $('st').innerHTML = '<div class="card center">⏳</div>';
    try {
      const r = await api('rjStatement', { id: S.party.id, from: val('f'), to: val('t') });
      $('st').innerHTML = `<div class="rj-top"><div class="eb">खाता विवरण</div><div class="dt"><span>${esc(r.party.name)}</span></div><div class="rj-kp"><div><small>शुरू की बाकी</small><b>₹ ${inr(r.opening)}</b></div><div class="now"><small>${r.closing >= 0 ? 'लेना बाकी' : 'देना बाकी'}</small><b>₹ ${inr(Math.abs(r.closing))}</b></div></div></div>
        <div class="card"><table class="rj-tb"><tr><th>तारीख</th><th>विवरण</th><th class="n">नामे</th><th class="n">जमा</th><th class="n">बाकी</th></tr>${r.rows.slice(-60).map(x => `<tr><td>${dmy(x.date).slice(0, 5)}</td><td>${esc(x.desc)}${x.qty ? ' ' + x.qty + '×' + inr2(x.rate) : ''}</td><td class="n">${x.dr ? inr(x.dr) : ''}</td><td class="n">${x.cr ? inr(x.cr) : ''}</td><td class="n">${inr(x.bal)}</td></tr>`).join('')}</table></div>
        <button class="btn block" id="spdf" style="background:#16A34A">📤 पार्टी को खाता PDF (WhatsApp)</button><button class="btn ghost block" id="rem" style="margin-top:8px">🔔 बकाया याद दिलाएँ (संदेश)</button>`;
      $('spdf').onclick = async () => { try { const x = await api('rjStatement', { id: S.party.id, from: val('f'), to: val('t'), pdf: true }); shareFile(x.fileId, 'खाता_' + S.party.id + '.pdf', `🙏 नमस्ते ${S.party.name} जी, आपका खाता विवरण PDF में है।\nकुल बकाया: ₹${inr(r.closing)}\n— चौधरी जी`, S.party.mobile); } catch (e) { toast(e.message, 4000); } };
      $('rem').onclick = () => waText(S.party.mobile, `🙏 नमस्ते ${S.party.name} जी,\nआपका बकाया ₹${inr(r.closing)} है। सुविधा अनुसार जल्दी जमा करवाने की कृपा करें।\nधन्यवाद 🙏\n— चौधरी जी (रामस्वरूप जी)`);
    } catch (e) { $('st').innerHTML = `<div class="card">${esc(e.message)}</div>`; }
  }
};

// ═════════════ 📊 DASHBOARD (admin / owner) ═════════════
routes.rjdash = async function (p) {
  if (!can('rojmelView')) return go('rojmel');
  $app.innerHTML = '<div class="card center">⏳</div>'; await meta();
  const month = p.month || today().slice(0, 7), admin = can('rojmelAdmin');
  const [d, ag] = await Promise.all([api('rjDash', { month }), api('rjAgeing', {}).catch(() => null)]); const t = d.totals;
  $app.innerHTML = `<h2>📊 रोजमेल डैशबोर्ड</h2>
    <div class="row"><input type="month" id="mon" value="${month}"><a class="btn ghost sm" href="#rojmel" style="flex:0 0 auto">📒 दिन</a></div>
    <div class="rj-top" style="margin-top:12px"><div class="eb">${month} · ऐप की एंट्री</div>
      <div class="rj-kp"><div><small>बिक्री (माल)</small><b>₹ ${inr(t.sales)}</b></div><div><small>नकद आया</small><b>₹ ${inr(t.partyCash)}</b></div><div><small>PhonePe / बैंक आया</small><b>₹ ${inr(t.upiIn)}</b></div><div><small>खरीद</small><b>₹ ${inr(t.buys)}</b></div><div><small>खर्च</small><b>₹ ${inr(t.exp)}</b></div><div class="now"><small>कुल बकाया (सब पार्टी)</small><b>₹ ${inr(ag ? ag.total : 0)}</b></div></div></div>
    <div class="card"><h3 style="margin-top:0">📤 हिसाब भेजें</h3><div class="row"><div><label>से</label><input type="date" id="rf" value="${today().slice(0, 8)}01"></div><div><label>तक</label><input type="date" id="rt" value="${today()}"></div></div>
      <div class="row" style="margin-top:8px"><button class="btn" id="rpdf">📄 PDF</button><button class="btn gold" id="rwa">📤 चौधरी जी को WhatsApp</button></div><div class="small muted">एक दिन के लिए दोनों तारीख एक जैसी रखें</div></div>
    <div class="card"><h3 style="margin-top:0">📅 दिन</h3>${d.days.length ? d.days.map(x => `<div class="rj-line"><div class="m"><b><a href="#rojmel?date=${x.date}">${dmy(x.date)}</a></b> <small>${x.n} एंट्री · ${x.rec ? (Number(x.rec.diff) ? '<span style="color:var(--red)">फर्क ₹' + inr(x.rec.diff) + '</span>' : '✔ बंद') : '<span style="color:var(--amber)">खुला</span>'}</small></div>
      <div><div class="a">${x.rec ? '₹ ' + inr(x.rec.counted) : ''}</div>${x.rec ? `<div class="act"><button data-pdf="${x.date}">📄</button><button data-wa="${x.date}">📤</button></div>` : ''}</div></div>`).join('') : '<div class="muted">कोई एंट्री नहीं</div>'}
      <div class="small muted" style="margin-top:6px">शीट में आख़िरी चढ़ा दिन: ${dmy(d.lastSheetDay) || '—'}</div></div>
    <div class="card"><h3 style="margin-top:0">📱 लड़कों / खातों में पड़ा पैसा</h3>${Object.keys(d.accts || {}).length ? Object.keys(d.accts).map(a => `<div class="rj-line"><div class="m"><b>${esc(a)}</b><small>${esc(((SET().accts || []).find(x => x.name === a) || {}).upi || '')}</small></div><div class="a ${d.accts[a] > 0 ? 'in' : ''}">₹ ${inr(d.accts[a])}</div></div>`).join('') : '<div class="muted">कोई नहीं</div>'}<div class="small muted">आया PhonePe − नकद लाए − आगे भेजा − खाते से खर्च</div></div>
    ${d.upi.length ? `<div class="card"><h3 style="margin-top:0">🧾 PhonePe मिलान ${admin ? '<small class="muted">(स्टेटमेंट देखकर ✔ करें)</small>' : ''}</h3>${d.upi.slice(0, 40).map(u => `<div class="rj-line"><div class="m"><b>${esc(u.party)}</b><small>${dmy(u.date)} · → ${esc(u.acct || '')}${u.ref ? ' · ' + esc(u.ref) : ''}${u.shot ? ` · <a href="#" data-ph="${esc(u.shot)}">🧾</a>` : ' · <span style="color:#B45309">स्क्रीनशॉट नहीं</span>'}</small></div><div><div class="a">₹ ${inr(u.amt)}</div>${admin ? `<div class="act"><button data-tick="${esc(u.lineId)}|${u.idx}|${u.ok ? 0 : 1}">${u.ok ? '✔ मिला' : '☐ जाँचें'}</button></div>` : (u.ok ? '<small>✔</small>' : '')}</div></div>`).join('')}</div>` : ''}
    ${ag ? `<div class="card"><h3 style="margin-top:0">⏳ बकाया कितना पुराना</h3><div class="rj-kp" style="grid-template-columns:repeat(4,1fr)">${['0-30', '31-60', '61-90', '90+'].map(b => `<div style="background:${b === '90+' ? '#FEF2F2' : '#F8FAFC'};border-color:var(--line);color:var(--ink)"><small>${b} दिन</small><b style="font-size:14px">₹${inr(ag.buckets[b])}</b></div>`).join('')}</div>
      ${ag.rows.slice(0, 15).map(x => `<div class="rj-line"><div class="m"><b><a href="#rjparty?id=${esc(x.id)}">${esc(x.name)}</a></b>${x.over ? ' <span class="rj-tag red">सीमा पार</span>' : ''}<small>${esc(x.id)} · ${x.lastPay ? 'आख़िरी जमा ' + dmy(x.lastPay) : 'कोई जमा नहीं'} · ${x.days < 999 ? x.days + ' दिन' : ''}</small></div><div><div class="a out">₹ ${inr(x.bal)}</div>${x.mobile ? `<div class="act"><button data-rem="${esc(x.id)}">🔔</button></div>` : ''}</div></div>`).join('')}</div>` : ''}
    ${d.lowStock.length ? `<div class="card"><h3 style="margin-top:0">⚠️ कम स्टॉक</h3>${d.lowStock.map(x => `<div class="rj-line"><div class="m"><b>${esc(x.item)}</b><small>न्यूनतम ${x.min}</small></div><div class="a out">${x.close}</div></div>`).join('')}</div>` : ''}
    <div class="card"><div class="row"><a class="btn ghost" href="#rjstock">📦 स्टॉक</a><a class="btn ghost" href="#rjparty">👥 पार्टी खाता</a>${admin ? '<a class="btn ghost" href="#rjset">⚙️ सेटिंग</a>' : ''}</div></div>
    ${admin ? `<div class="card"><h3 style="margin-top:0">🆕 नई पार्टियाँ / नाम सुधार <span class="rj-tag new">${d.newParties.length + d.nameSuggest.length}</span></h3>
      ${d.newParties.map(n => `<div class="rj-line"><div class="m"><b>${esc(n.name)}</b> <span class="rj-tag">${esc(n.id)}</span><small>${dmy(n.date)} · ${esc(n.byName)}${n.mobile ? ' · 📞 ' + esc(n.mobile) : ''}</small><div class="row" style="margin-top:6px"><button class="btn sm" data-ok="${esc(n.id)}">✔ पक्का</button><button class="btn ghost sm" data-mg="${esc(n.id)}">⇄ पुराने खाते में मिलाएँ</button></div><div id="mg_${esc(n.id)}"></div></div></div>`).join('')}
      ${d.nameSuggest.map(n => `<div class="rj-line"><div class="m"><b>${esc(n.suggest)}</b> <span class="rj-tag">${esc(n.id)}</span><small>अभी: ${esc(n.old || '')} · देवराज का सुझाव</small><div class="row" style="margin-top:6px"><button class="btn sm" data-nok="${esc(n.id)}">✔ नाम बदलें</button><button class="btn ghost sm" data-nno="${esc(n.id)}">✕ रहने दें</button></div></div></div>`).join('')}
      ${!d.newParties.length && !d.nameSuggest.length ? '<div class="muted">कुछ नहीं ✔</div>' : ''}</div>` : ''}`;
  $('mon').onchange = () => go('rjdash?month=' + $('mon').value);
  const pdfFor = (from, to) => api('rjPdf', { from, to });
  $('rpdf').onclick = async () => { try { const r = await pdfFor(val('rf'), val('rt')); openFile(r.fileId); } catch (e) { toast(e.message, 5000); } };
  $('rwa').onclick = async () => { try { const r = await pdfFor(val('rf'), val('rt')); shareFile(r.fileId, r.name, r.share, SET().ownerMobile); } catch (e) { toast(e.message, 5000); } };
  $app.querySelectorAll('[data-pdf]').forEach(b => b.onclick = async () => { try { const r = await api('rjPdf', { date: b.dataset.pdf }); openFile(r.fileId); } catch (e) { toast(e.message, 5000); } });
  $app.querySelectorAll('[data-wa]').forEach(b => b.onclick = async () => { try { const r = await api('rjPdf', { date: b.dataset.wa }); shareFile(r.fileId, r.name, r.share, SET().ownerMobile); } catch (e) { toast(e.message, 5000); } });
  $app.querySelectorAll('[data-ph]').forEach(a => a.onclick = e => { e.preventDefault(); openFile(a.dataset.ph); });
  $app.querySelectorAll('[data-tick]').forEach(b => b.onclick = async () => { const [lineId, idx, ok] = b.dataset.tick.split('|'); try { await api('rjUpiTick', { lineId, idx: +idx, ok: ok === '1' }); b.textContent = ok === '1' ? '✔ मिला' : '☐ जाँचें'; b.dataset.tick = [lineId, idx, ok === '1' ? 0 : 1].join('|'); } catch (e) { toast(e.message); } });
  $app.querySelectorAll('[data-rem]').forEach(b => b.onclick = () => { const x = ag.rows.find(r => r.id === b.dataset.rem); waText(x.mobile, `🙏 नमस्ते ${x.name} जी,\nआपका बकाया ₹${inr(x.bal)} है। सुविधा अनुसार जल्दी जमा करवाने की कृपा करें।\nधन्यवाद 🙏\n— चौधरी जी (रामस्वरूप जी)`); });
  $app.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { const n = d.newParties.find(x => x.id === b.dataset.ok), nm = prompt('नाम पक्का करें (ज़रूरत हो तो सुधारें):', n.name); if (nm === null) return; try { await api('rjPartyFix', { id: n.id, mode: 'ok', name: nm }); toast('✔ पक्का'); await meta(true); routes.rjdash({ month }); } catch (e) { toast(e.message, 5000); } });
  $app.querySelectorAll('[data-nok]').forEach(b => b.onclick = async () => { try { await api('rjPartyFix', { id: b.dataset.nok, mode: 'name' }); toast('✔ नाम बदला'); await meta(true); routes.rjdash({ month }); } catch (e) { toast(e.message, 5000); } });
  $app.querySelectorAll('[data-nno]').forEach(b => b.onclick = async () => { try { await api('rjPartyFix', { id: b.dataset.nno, mode: 'rejectName' }); routes.rjdash({ month }); } catch (e) { toast(e.message, 5000); } });
  $app.querySelectorAll('[data-mg]').forEach(b => b.onclick = () => {
    const id = b.dataset.mg, host = $('mg_' + id), S = {};
    const pk = partyPicker(S, async party => { if (!party) return; if (party.id === id) return toast('यही खाता है'); if (!confirm(`${id} की सारी एंट्री ${party.id} · ${party.name} में चली जाएँगी। ठीक है?`)) return; try { await api('rjPartyFix', { id, mode: 'merge', into: party.id }); toast('✔ मिला दिया'); await meta(true); routes.rjdash({ month }); } catch (e) { toast(e.message, 5000); } }, { label: 'किस पुराने खाते में मिलाना है', noNew: true, noName: true });
    host.innerHTML = pk.html; pk.bind();
  });
};

// ═════════════ ⚙️ SETTINGS + ITEM MASTER (admin) ═════════════
routes.rjset = async function () {
  if (!can('rojmelAdmin')) return go('rojmel');
  await meta(true); const s = SET(), items = ITEMS().map(i => Object.assign({ oldName: i.name }, i));
  const list = a => (a || []).join(', '), on = s.openNotes || {}, os = s.openStock || {};
  const accts = (s.accts || []).slice(); while (accts.length < 4) accts.push({ name: '', upi: '' });
  $app.innerHTML = `<h2>⚙️ रोजमेल सेटिंग</h2>
    <div class="card"><h3 style="margin-top:0">📱 पैसा लेने वाले खाते (PhonePe / बैंक)</h3>${accts.map((a, i) => `<div class="row"><input data-an="${i}" value="${esc(a.name)}" placeholder="नाम (जैसे मुकेश)"><input data-au="${i}" value="${esc(a.upi)}" placeholder="UPI ID (जैसे mukesh@ybl)"></div>`).join('')}<button class="btn ghost sm" id="addAc">+ और खाता</button></div>
    <div class="card"><h3 style="margin-top:0">📦 माल की सूची (आइटम मास्टर)</h3><div class="small muted" style="margin-bottom:6px">नाम · इकाई · बिक्री रेट · GST% (खरीद पर) · HSN · कम स्टॉक की सीमा · दूसरे नाम (बोलने के लिए, कॉमा से)</div><div id="its"></div><button class="btn ghost sm" id="addIt">+ नया माल</button></div>
    <div class="card"><h3 style="margin-top:0">🏁 शुरुआत (एक बार)</h3><label>किस तारीख की सुबह से</label><input id="od" type="date" value="${s.openDate || today()}">
      <label>उस सुबह गल्ले के नोट</label><div class="row" style="flex-wrap:wrap">${DEN.map(x => `<div style="flex:1 1 30%"><label>₹${x} ×</label><input data-on="${x}" type="number" value="${num(on[x]) || ''}"></div>`).join('')}<div style="flex:1 1 30%"><label>सिक्के ₹</label><input data-on="c" type="number" value="${num(on.c) || ''}"></div></div><div class="small" id="onT"></div>
      <label>उस सुबह का स्टॉक</label><div class="row" style="flex-wrap:wrap">${items.map(i => `<div style="flex:1 1 45%"><label>${esc(i.name)} (${esc(i.unit || '')})</label><input data-os="${esc(i.name)}" type="number" value="${os[i.name] !== undefined ? os[i.name] : ''}"></div>`).join('')}</div></div>
    <div class="card"><label>मद (कॉमा से)</label><input id="heads" value="${esc(list(s.heads))}"><label>"किसने" वाले नाम</label><input id="who" value="${esc(list(s.who))}"><label>गाड़ी / मशीन नंबर</label><input id="veh" value="${esc(list(s.vehicles))}">
      <label>बड़ी रकम (इससे ऊपर दो बार पूछे) ₹</label><input id="big" type="number" value="${s.bigAmt}">
      <label>चौधरी जी का WhatsApp नंबर</label><input id="om" type="tel" value="${esc(s.ownerMobile || '')}">
      <label>अपनी GSTIN (खरीद पर CGST+SGST / IGST तय करने के लिए)</label><input id="og" value="${esc(s.ownGstin || '')}" style="text-transform:uppercase">
      <label>ऐप से एंट्री किस तारीख से</label><input id="start" type="date" value="${s.start || ''}"><div class="small muted">शीट में आख़िरी चढ़ा दिन: ${dmy(META.lastSheetDay) || '—'}</div>
      <label>PDF और किन ईमेल पर जाए (कॉमा से)</label><input id="mail" value="${esc(s.mailTo || '')}"></div>
    <button class="btn block" id="sv">✔ सब सेव करें</button>`;
  const drawIt = () => { $('its').innerHTML = items.map((i, k) => `<div class="rj-item"><div class="r1"><input data-f="name" data-k="${k}" value="${esc(i.name)}" placeholder="नाम"><input class="unit" data-f="unit" data-k="${k}" value="${esc(i.unit || '')}" placeholder="इकाई"></div>
    <div class="r2" style="grid-template-columns:repeat(4,1fr)"><input data-f="rate" data-k="${k}" type="number" value="${i.rate || ''}" placeholder="रेट"><input data-f="gst" data-k="${k}" type="number" value="${i.gst}" placeholder="GST%"><input data-f="hsn" data-k="${k}" value="${esc(i.hsn || '')}" placeholder="HSN"><input data-f="minStock" data-k="${k}" type="number" value="${i.minStock || ''}" placeholder="कम सीमा"></div>
    <input data-f="alias" data-k="${k}" value="${esc(i.alias || '')}" placeholder="दूसरे नाम: power, पॉवर" style="margin-top:6px"></div>`).join('');
    $('its').querySelectorAll('[data-f]').forEach(x => x.oninput = () => { items[+x.dataset.k][x.dataset.f] = x.value; }); };
  drawIt(); $('addIt').onclick = () => { items.push({ name: '', unit: 'नग', rate: 0, gst: 18, hsn: '', minStock: 0, alias: '' }); drawIt(); };
  $('addAc').onclick = () => { $('addAc').insertAdjacentHTML('beforebegin', `<div class="row"><input data-an="${accts.length}" placeholder="नाम"><input data-au="${accts.length}" placeholder="UPI ID"></div>`); accts.push({ name: '', upi: '' }); };
  const onT = () => { const n = {}; $app.querySelectorAll('[data-on]').forEach(i => n[i.dataset.on] = num(i.value)); $('onT').textContent = 'नोटों का जोड़: ₹ ' + inr(nSum(n)); return n; };
  $app.querySelectorAll('[data-on]').forEach(i => i.oninput = onT); onT();
  $('sv').onclick = async e => {
    const sp = id => val(id).split(/[,،]/).map(x => x.trim()).filter(Boolean);
    const ac = []; $app.querySelectorAll('[data-an]').forEach(i => { const u = $app.querySelector(`[data-au="${i.dataset.an}"]`); if (i.value.trim()) ac.push({ name: i.value.trim(), upi: u ? u.value.trim() : '' }); });
    const osv = {}; $app.querySelectorAll('[data-os]').forEach(i => { if (i.value !== '') osv[i.dataset.os] = num(i.value); });
    const b = e.target; busy(b, true, 'सेव…');
    try {
      await api('rjItems', { save: items.filter(i => String(i.name).trim()) });
      const r = await api('rjSettings', { set: { accts: ac, heads: sp('heads'), who: sp('who'), vehicles: sp('veh'), bigAmt: num(val('big')), ownerMobile: val('om'), ownGstin: val('og'), start: val('start'), mailTo: val('mail'), openDate: val('od'), openNotes: onT(), openStock: osv } });
      await meta(true); if (r.warn) alert('⚠️ ' + r.warn); toast('✔ सेव'); go('rojmel');
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ HOME integration ═════════════
const prevHome = routes.home;
routes.home = async function (p) {
  const u = me();
  if (u.role === 'ROJMEL') return routes.rojmel(p || {});        // देवराज: सिर्फ़ रोजमेल
  await prevHome(p);
  if (!can('rojmel') && !can('rojmelView')) return;
  const tiles = document.querySelector('.tiles'); if (tiles && !tiles.querySelector('[href="#rojmel"]')) tiles.insertAdjacentHTML('afterbegin', `<a class="tile gold" href="#rojmel"><span class="ic">📒</span>रोजमेल<small>चौधरी जी का रोज़ का हिसाब</small></a>`);
  try {   // owner / admin card
    const c = await api('rjOwnerCard'), host = document.createElement('div');
    host.innerHTML = `<a href="#rojmel" style="text-decoration:none;color:inherit;display:block"><div class="rj-top"><div class="eb">📒 रोजमेल · आज ${c.closed ? '· 🔒 बंद' : ''}</div>
      <div class="rj-kp"><div class="now"><small>गल्ले में</small><b>₹ ${inr(c.balance)}</b></div><div><small>आज बिक्री</small><b>₹ ${inr(c.sales)}</b></div><div><small>नकद / PhonePe आया</small><b style="font-size:15px">₹${inr(c.cashIn)} / ₹${inr(c.upiIn)}</b></div><div><small>कुल बकाया</small><b>₹ ${inr(c.udhaar)}</b></div></div>
      ${c.top.length ? `<div class="small" style="margin-top:8px;position:relative;z-index:1;opacity:.9">सबसे बड़े बकाया: ${c.top.slice(0, 3).map(x => esc(x.name.split(' ').slice(0, 2).join(' ')) + ' ₹' + inr(x.bal)).join(' · ')}</div>` : ''}
      ${c.low.length ? `<div class="small" style="margin-top:4px;position:relative;z-index:1;color:var(--gold2)">⚠️ कम स्टॉक: ${c.low.map(x => esc(x.item) + ' ' + x.close).join(', ')}</div>` : ''}</div></a>`;
    const anchor = document.querySelector('.tiles'); if (anchor && !document.getElementById('rjCard')) { host.id = 'rjCard'; anchor.parentNode.insertBefore(host, anchor); }
  } catch (e) {}
};
window.addEventListener('hashchange', () => { const u = me(); if (u.role !== 'ROJMEL') return; const h = location.hash.replace(/^#\/?/, '').split('?')[0]; if (h && !/^(rojmel|rjsale|rjexp|rjbuy|rjmove|rjclose|rjhist|rjstock|profile)$/.test(h)) location.hash = 'rojmel'; });
})();
