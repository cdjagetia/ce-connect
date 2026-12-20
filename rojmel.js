/* CE Connect — 📒 रोजमेल (चौधरी जी का रोज़ का नकद हिसाब · एंट्री: देवराज, बोलकर)
   Plugs into app.js via window.CE — app.js / labour.js / site.js are not edited. System by P Jagetia & Associates · v1 */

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

function norm(s) {
  s = nk(String(s || '')).toLowerCase();
  s = s.replace(/(\d),(?=\d)/g, '$1').replace(/₹|rs\.?/g, ' ').replace(/[।|;:]/g, ' , ').replace(/,/g, ' , ').replace(/[×x\*]/g, ' ');
  const B = '(?<=^|\\s|,)', E = '(?=\\s|,|$)';
  s = s.replace(new RegExp(B + '(डी\\s?एफ(\\s?रोल)?|डीएफ(\\s?रोल)?|दी\\s?एफ|डिफ|df|d\\.\\s?f\\.?)' + E, 'g'), ' §DF ');
  s = s.replace(new RegExp(B + '(ए\\s?ई\\s?डी|एईडी|ए\\.ई\\.डी\\.?|aed|a\\.e\\.d\\.?|एइडी)' + E, 'g'), ' §AED ');
  s = s.replace(new RegExp(B + '(पावर|पॉवर|पोवर|power)' + E, 'g'), ' §POW ');
  s = s.replace(new RegExp(B + '(नकद|नगद|नगदी|कैश|केश|cash|रोकड)' + E, 'g'), ' §CASH ');
  return s.replace(/\s+/g, ' ').trim();
}
const ITEM = { DF: 'DF Roll', AED: 'AED', POW: 'पावर' };
const FILL = new Set(['पेटी', 'पेटियां', 'पेटिया', 'नग', 'बॉक्स', 'बाक्स', 'बोक्स', 'पीस', 'रेट', 'भाव से', 'रुपये', 'रुपए', 'रूपये', 'रूपए', 'रु', 'रुपया', 'का', 'की', 'के', 'में', 'वाला', 'वाले', 'आया', 'आए', 'आये', 'जमा', 'दिया', 'दिए', 'दिये', 'गया', 'गए', 'और', 'रोल', 'माल', 'से']);

// words → tokens with numbers grouped
function tokens(text) {
  const raw = norm(text).split(' ').filter(Boolean);
  const out = []; let total = 0, cur = 0, active = false, frac = null, last = '';
  const isKW = w => w && w[0] === '§';
  const isItem = w => isKW(w) && w !== '§CASH';
  const flush = () => { if (active) { const v = Math.round(total + cur); out.push({ t: 'N', v, s: last }); } total = 0; cur = 0; active = false; frac = null; last = ''; };
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i], nx = raw[i + 1];
    let u = null;
    if (/^\d+(\.\d+)?$/.test(w)) u = parseFloat(w);
    else if (w in UN) u = UN[w];
    if (u !== null) {
      if (active && (cur > 0 && cur < 100 && frac === null)) flush();                 // "चार तीन" → two numbers
      else if (active && (total > 0 || cur >= 100) && isItem(nx) && u < 100) flush();   // "4300 दस AED"
      else if (active && (total > 0 || cur >= 100) && /^\d+$/.test(w) && u >= 100) flush();
      if (frac !== null) { u = frac === 0.5 ? u + 0.5 : frac === -0.25 ? u - 0.25 : frac === 0.25 ? u + 0.25 : u; frac = null; }
      cur += u; active = true; last += (last ? ' ' : '') + w; continue;
    }
    if (w in FN) { if (active && (cur > 0 || total > 0) && total + cur >= 100 && !(w in MN)) flush(); const f = FN[w]; if (f >= 1) { cur = f; active = true; } else frac = f; active = true; last += (last ? ' ' : '') + w; continue; }
    if (w in MN && (active || frac !== null)) {
      const m = MN[w];
      if (frac !== null && cur === 0) { cur = 1 + frac; frac = null; }
      if (m === 100) cur = (cur || 1) * 100; else { total += (cur || 1) * m; cur = 0; }
      active = true; last += ' ' + w; continue;
    }
    if (w in MN && !active) { out.push({ t: 'N', v: MN[w], s: w }); continue; }
    flush();
    if (w === ',') { out.push({ t: ',' }); continue; }
    if (isKW(w)) { out.push({ t: 'K', v: w.slice(1) }); continue; }
    out.push({ t: 'W', v: w });
  }
  flush();
  return out;
}

// "संजु भाव पीपलगांव, चार पेटी पावर तीन हज़ार, दो डीएफ तैंतालीस सौ, नकद दस हज़ार"
function parseParty(text) {
  const tk = tokens(text), res = { party: '', items: [], cash: 0, note: '', warn: [] };
  let i = 0; const nameW = [];
  while (i < tk.length && tk[i].t === 'W') { nameW.push(tk[i].v); i++; }
  res.party = nameW.join(' ').replace(/\s*,\s*$/, '').trim();
  const rest = tk.slice(i), used = new Set(), noteW = [];
  const numAt = j => rest[j] && rest[j].t === 'N' && !used.has(j) ? rest[j].v : null;
  const nextNum = j => { for (let k = j + 1; k < rest.length; k++) { if (rest[k].t === 'N') return used.has(k) ? -1 : k; if (rest[k].t === 'K' || rest[k].t === ',') return -1; } return -1; };
  const prevNum = j => { for (let k = j - 1; k >= 0; k--) { if (rest[k].t === 'N') return used.has(k) ? -1 : k; if (rest[k].t === 'K' || rest[k].t === ',') return -1; } return -1; };
  rest.forEach((x, j) => {
    if (x.t !== 'K') return;
    if (x.v === 'CASH') {
      let a = nextNum(j); if (a < 0) a = prevNum(j);
      if (a >= 0) { res.cash += rest[a].v; used.add(a); } else res.warn.push('नकद की रकम नहीं सुनी');
      return;
    }
    const item = ITEM[x.v]; let q = prevNum(j), r = nextNum(j), qty = null, rate = null;
    const qtyOfNext = k => k >= 0 && rest[k + 1] && rest[k + 1].t === 'K' && rest[k + 1].v !== 'CASH';
    if (qtyOfNext(r)) r = -1;
    if (q >= 0) { qty = rest[q].v; used.add(q); if (r >= 0) { rate = rest[r].v; used.add(r); } }
    else if (r >= 0) {
      const r2 = qtyOfNext(nextNum(r)) ? -1 : nextNum(r);
      if (r2 >= 0 && rest[r].v < 1000) { qty = rest[r].v; rate = rest[r2].v; used.add(r); used.add(r2); }
      else if (rest[r].v < 100) { qty = rest[r].v; used.add(r); }
      else { rate = rest[r].v; used.add(r); }
    }
    if (qty === null) { qty = 1; res.warn.push(item + ' के नग नहीं सुने — 1 माना'); }
    res.items.push({ item, qty, rate });
  });
  rest.forEach((x, j) => { if (x.t === 'W' && !FILL.has(x.v)) noteW.push(x.v); if (x.t === 'N' && !used.has(j)) noteW.push(String(x.v)); });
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
// "नेमीनाथ बाबा पेट्रोल नब्बे हज़ार एन"  /  "7600 पर ग्यारह सौ"
function parseExpense(text, set) {
  set = set || {}; const vehicles = (set.vehicles || []).map(String), whoList = set.who || [], heads = set.heads || [];
  const tk = tokens(text), res = { desc: '', amount: 0, who: '', vehicle: '', head: '', mode: '', warn: [] };
  const nums = tk.map((x, j) => x.t === 'N' ? j : -1).filter(j => j >= 0), used = new Set();
  if (nums.length > 1) { const vj = nums.find(j => vehicles.indexOf(String(tk[j].v)) >= 0); if (vj !== undefined) { res.vehicle = String(tk[vj].v); used.add(vj); } }
  else if (nums.length === 1 && vehicles.indexOf(String(tk[nums[0]].v)) >= 0 && /पर|गाडी|गाड़ी|मशीन/.test(text) && nums.length > 1) { res.vehicle = String(tk[nums[0]].v); used.add(nums[0]); }
  const left = nums.filter(j => !used.has(j)); if (left.length) { const j = left[left.length - 1]; res.amount = tk[j].v; used.add(j); } else res.warn.push('रकम नहीं सुनी');
  const words = [];
  tk.forEach((x, j) => {
    if (x.t === 'W') {
      const w = x.v, wl = w.toLowerCase();
      const named = whoList.find(n => nk(n).toLowerCase() === wl);
      if (!res.who && (WHO_MAP[wl] && (whoList.indexOf(WHO_MAP[wl]) >= 0 || !whoList.length))) { res.who = WHO_MAP[wl]; return; }
      if (!res.who && named) { res.who = named; return; }
      if (/^बैंक$|^bank$|^ऑनलाइन$|^फोनपे$|^phonepe$/.test(wl)) { res.mode = 'BANK'; return; }
      words.push(w);
    } else if (x.t === 'N' && !used.has(j)) words.push(String(x.v));
    else if (x.t === 'K') words.push(x.v === 'CASH' ? 'नकद' : ITEM[x.v]);
  });
  res.desc = words.filter(w => !['रुपये', 'रुपए', 'रु', 'का', 'के', 'दिया', 'दिए', 'दिये', 'खर्च', 'से'].includes(w)).join(' ').replace(/\s+,/g, ',').replace(/^,|,$/g, '').trim();
  if (res.vehicle && res.desc.indexOf(res.vehicle) < 0) res.desc = (res.vehicle + ' ' + res.desc).trim();
  for (const [re, h] of HEAD_KW) if (re.test(nk(text)) || re.test(text)) { res.head = h; break; }
  if (!res.head && res.vehicle) res.head = 'गाड़ी / मशीन';
  if (res.head && heads.length && heads.indexOf(res.head) < 0) res.head = '';
  return res;
}

// ── fuzzy party search (spelling-tolerant: संजु/संजू, काकडे/काकड़े)
const STOP = new Set(['जी', 'भाव', 'भाउ', 'भाऊ', 'सेठ', 'साहब', 'साब', 'श्री', 'मामाजी', 'मामा', 'c/o', '–', '-', '/', 'का', 'की', 'के', 'हिसाब', 'माल']);
function sk(s) {
  return nk(String(s || '')).toLowerCase().replace(/ू/g, 'ु').replace(/ी/g, 'ि').replace(/ं|ँ|्/g, '').replace(/ॉ/g, 'ो').replace(/ै/g, 'े').replace(/ौ/g, 'ो').replace(/ण/g, 'न').replace(/श|ष/g, 'स').replace(/व/g, 'ब').replace(/[()\[\]"'.,]/g, ' ');
}
function words(s) { return sk(s).split(/\s+/).filter(w => w && !STOP.has(w)); }
function grams(w) { const g = new Set(); const x = ' ' + w + ' '; for (let i = 0; i < x.length - 1; i++) g.add(x.slice(i, i + 2)); return g; }
function dice(a, b) { if (a === b) return 1; const A = grams(a), B = grams(b); let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return 2 * n / (A.size + B.size); }
function scoreParty(q, p) {
  const qw = words(q); if (!qw.length) return 0;
  const names = [p.name].concat(String(p.alias || '').split(/[,;]/)).filter(Boolean);
  let best = 0;
  names.forEach(nm => {
    const pw = words(nm); if (!pw.length) return;
    let tot = 0;
    qw.forEach(w => { let b = 0; pw.forEach(x => { let s = dice(w, x); if (x.indexOf(w) === 0 && w.length >= 2) s = Math.max(s, 0.6 + 0.4 * w.length / x.length); b = Math.max(b, s); }); tot += b; });
    best = Math.max(best, tot / qw.length);
  });
  if (String(p.id).toLowerCase() === String(q).trim().toLowerCase()) best = 1.5;
  return best;
}
function searchParties(q, list, n) {
  q = String(q || '').trim(); if (q.length < 2) return [];
  return list.map(p => ({ p, s: scoreParty(q, p) })).filter(x => x.s >= 0.5).sort((a, b) => b.s - a.s).slice(0, n || 8).map(x => Object.assign({ score: Math.round(x.s * 100) / 100 }, x.p));
}
root.RJParse = { tokens, parseParty, parseExpense, searchParties, scoreParty, norm };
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
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const inr = n => { n = Math.round(Number(n) || 0); const neg = n < 0, s = String(Math.abs(n)); const o = s.length <= 3 ? s : s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3); return (neg ? '−' : '') + o; };
const dmy = d => d ? d.slice(8, 10) + '-' + d.slice(5, 7) + '-' + d.slice(0, 4) : '';
const dayName = d => ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'][new Date(d + 'T12:00').getDay()];
const cid = () => 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const me = () => CE.state.user || {};
const can = p => (me().perms || []).indexOf(p) >= 0;
const num = v => Number(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')) || 0;

// ── styles
const css = `
.rj-top{background:radial-gradient(120% 150% at 100% 0%,var(--navy3),var(--navy2) 40%,var(--navy));color:#fff;border-radius:var(--radius);padding:16px 16px 14px;margin-bottom:14px;position:relative;overflow:hidden}
.rj-top:after{content:'';position:absolute;right:-46px;top:-60px;width:170px;height:170px;border-radius:50%;border:1px solid rgba(200,162,74,.3)}
.rj-top .eb{font:700 10.5px var(--num);letter-spacing:2px;color:var(--gold2)}
.rj-top .dt{display:flex;justify-content:space-between;align-items:center;margin-top:2px;font:700 17px var(--num)}
.rj-top .dt input{width:auto;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:5px 8px;font:700 13px var(--num)}
.rj-kp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;position:relative;z-index:1}
.rj-kp div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:9px 11px}
.rj-kp small{display:block;font-size:12px;opacity:.75}.rj-kp b{font:700 21px var(--num);letter-spacing:-.3px}
.rj-kp .now{background:linear-gradient(135deg,var(--gold),var(--gold2));color:var(--navy);border-color:var(--gold)}.rj-kp .now small{opacity:.8}
.rj-big{display:flex;align-items:center;gap:14px;width:100%;border:0;border-radius:18px;padding:17px 16px;margin:0 0 11px;font:700 18px var(--font);cursor:pointer;text-align:left;box-shadow:var(--shadow-sm)}
.rj-big .i{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:24px;flex:none;background:rgba(255,255,255,.55)}
.rj-big small{display:block;font:400 13px var(--font);opacity:.8;margin-top:2px}
.rj-g{background:linear-gradient(135deg,#E8F7EE,#D3F0DF);color:#065F46;border:1px solid #A7E3C0}
.rj-r{background:linear-gradient(135deg,#FDEDED,#FAD9D9);color:#991B1B;border:1px solid #F5B5B5}
.rj-b{background:linear-gradient(135deg,#EEF2F8,#E1E8F3);color:var(--navy);border:1px solid #CBD5E1}
.rj-line{display:flex;gap:10px;align-items:flex-start;padding:10px 2px;border-bottom:1px solid var(--line)}.rj-line:last-child{border-bottom:0}
.rj-line .m{flex:1;min-width:0}.rj-line .m b{font:700 15px var(--num)}.rj-line .m small{display:block;color:var(--muted);font-size:12.5px;line-height:1.35}
.rj-line .a{text-align:right;font:700 15px var(--num);white-space:nowrap}.rj-line .a.in{color:var(--green)}.rj-line .a.out{color:var(--red)}
.rj-line .act{display:flex;gap:4px;margin-top:4px;justify-content:flex-end}.rj-line .act button{border:1px solid var(--line);background:#fff;border-radius:9px;padding:3px 9px;font:700 12px var(--font);color:var(--navy);cursor:pointer}
.rj-mic{display:flex;align-items:center;gap:14px;background:#fff;border:1.5px dashed #CBD5E1;border-radius:18px;padding:12px;margin-bottom:12px}
.rj-mic button{width:74px;height:74px;border-radius:50%;border:0;flex:none;font-size:32px;cursor:pointer;background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;box-shadow:0 10px 22px rgba(11,31,58,.25)}
.rj-mic button.on{background:linear-gradient(135deg,#DC2626,#F87171);animation:rjp 1.1s infinite}
@keyframes rjp{0%{box-shadow:0 0 0 0 rgba(220,38,38,.45)}70%{box-shadow:0 0 0 16px rgba(220,38,38,0)}100%{box-shadow:0 0 0 0 rgba(220,38,38,0)}}
.rj-mic .tx{flex:1;font-size:15px;color:var(--ink);min-height:40px}.rj-mic .tx i{color:var(--muted);font-style:normal;font-size:13.5px}
.rj-sug{border:1px solid var(--line);border-radius:14px;overflow:hidden;margin:6px 0 4px}
.rj-sug div{padding:10px 12px;border-bottom:1px solid var(--line);cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center;background:#fff}
.rj-sug div:last-child{border-bottom:0}.rj-sug div.on{background:#FFF8E6;outline:2px solid var(--gold);outline-offset:-2px}
.rj-sug b{font:700 15px var(--num)}.rj-sug small{color:var(--muted);font-size:12px}.rj-sug .bal{font:700 13px var(--num);white-space:nowrap}
.rj-pick{display:flex;align-items:center;gap:10px;background:#FFF8E6;border:1.5px solid var(--gold);border-radius:14px;padding:10px 12px;margin:6px 0}
.rj-pick .x{margin-left:auto;border:0;background:#fff;border-radius:9px;padding:6px 10px;font:700 13px var(--font);cursor:pointer;color:var(--navy)}
.rj-item{display:grid;grid-template-columns:78px 1fr 1fr;gap:8px;align-items:center;padding:9px 0;border-bottom:1px dashed var(--line)}
.rj-item .nm{font:700 15px var(--num);color:var(--navy)}.rj-item .amt{grid-column:2/4;text-align:right;font:700 13px var(--num);color:var(--muted);margin-top:-4px}
.rj-step{display:flex;align-items:center;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}
.rj-step button{width:40px;height:42px;border:0;background:#F1F5F9;font:700 20px var(--num);color:var(--navy);cursor:pointer}
.rj-step input{border:0;text-align:center;font:700 17px var(--num);padding:0;height:42px;min-width:0;width:100%}
.rj-chips{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 8px}
.rj-chips span{padding:9px 13px;border:1.5px solid var(--line);border-radius:24px;font:700 14px var(--font);background:#fff;cursor:pointer;color:var(--ink)}
.rj-chips span.on{background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;border-color:var(--navy)}
.rj-tot{display:flex;justify-content:space-between;align-items:center;background:#F8FAFC;border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:10px 0;font:700 15px var(--num)}
.rj-warn{background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:8px 11px;font-size:13.5px;color:#92400E;margin:6px 0}
.rj-bad{background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C}
.rj-ok{background:#ECFDF5;border:1px solid #A7F3D0;color:#047857}
.rj-save{position:sticky;bottom:12px;display:flex;gap:10px;margin-top:14px;z-index:5}
.rj-save .btn{flex:1;font-size:18px;padding:16px}.rj-save .btn.ghost{flex:0 0 auto}
.rj-cl td{padding:7px 2px;border-bottom:1px solid var(--line);font-size:15px}.rj-cl td:last-child{text-align:right;font:700 16px var(--num)}.rj-cl tr.t td{border-top:2px solid var(--navy);font-weight:700}
.rj-den{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.rj-den label{margin:0}.rj-den div{display:flex;align-items:center;gap:6px}.rj-den span{font:700 14px var(--num);width:64px;flex:none;white-space:nowrap;color:var(--navy)}.rj-den input{padding:8px;font:700 15px var(--num)}
.rj-tag{display:inline-block;font:700 11px var(--font);padding:2px 8px;border-radius:20px;background:#EEF2F8;color:var(--navy);margin-left:4px;vertical-align:1px}
.rj-tag.new{background:#FEF3C7;color:#92400E}.rj-tag.q{background:#E0E7FF;color:#3730A3}
.rj-sec{font:700 13px var(--num);color:var(--muted);margin:16px 2px 6px;letter-spacing:.3px}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

// ── meta (cached, works offline from last copy)
let META = store.get('rjMeta', null);
async function meta(force) {
  if (META && !force && META._at && Date.now() - META._at < 300000) return META;
  try { META = await api('rjMeta'); META._at = Date.now(); store.set('rjMeta', META); } catch (e) { if (!META || e.message === 'AUTH') throw e; }
  return META;
}
const SET = () => (META && META.set) || { rates: { 'पावर': 3000, 'DF Roll': 4200, 'AED': 150 }, heads: [], who: [], vehicles: [], bigAmt: 100000 };

// ── offline-aware send
async function send(action, payload) {
  payload.clientId = payload.clientId || cid();
  try {
    if (!navigator.onLine) throw new TypeError('offline');
    return { r: await api(action, payload), queued: false };
  } catch (e) {
    if (e instanceof TypeError || !navigator.onLine) { await Q.add({ action, payload, at: Date.now() }); refreshQueueBar(); return { r: {}, queued: true }; }
    throw e;
  }
}
async function queuedLines(date) {
  try { return (await Q.all()).filter(q => q.action === 'rjSave' && q.payload && q.payload.date === date && !q.payload.id).map(q => Object.assign({ _q: true, id: q.qid, partyName: q.payload.partyName, goodsAmt: (q.payload.items || []).reduce((a, x) => a + num(x.qty) * num(x.rate), 0) }, q.payload)); } catch (e) { return []; }
}
function busy(btn, on, txt) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.t = btn.innerHTML; btn.innerHTML = txt || 'भेज रहे हैं…'; } else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; }

// ── photo (compress to jpeg)
function pickPhoto(cb) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { const m = 1600, s = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', 0.8)); };
    img.src = url; };
  inp.click();
}
function photoBox(id, label) { return `<div class="row" style="margin-top:8px"><button type="button" class="btn ghost sm" id="${id}Btn">📷 ${esc(label)}</button><span id="${id}Th" class="small muted"></span></div>`; }
function bindPhoto(id, holder) {
  $(id + 'Btn').onclick = () => pickPhoto(d => { holder.photo = d; $(id + 'Th').innerHTML = `<img src="${d}" style="height:44px;border-radius:8px;vertical-align:middle"> <a href="#" id="${id}X">हटाएँ</a>`; $(id + 'X').onclick = e => { e.preventDefault(); holder.photo = ''; $(id + 'Th').textContent = ''; }; });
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
    rec = new SR(); rec.lang = 'hi-IN'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    let fin = '';
    rec.onstart = () => { b.classList.add('on'); tx.innerHTML = '<i>सुन रहे हैं… बोलिए</i>'; };
    rec.onresult = e => { let it = ''; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' '; else it += e.results[i][0].transcript; } tx.textContent = (fin + it).trim(); };
    rec.onerror = e => { toast(e.error === 'not-allowed' ? 'माइक की इजाज़त दें (Chrome सेटिंग)' : e.error === 'no-speech' ? 'आवाज़ नहीं आई — दोबारा बोलें' : 'माइक: ' + e.error, 4000); };
    rec.onend = () => { b.classList.remove('on'); rec = null; const t = fin.trim(); if (t) { tx.textContent = t; onText(t); } };
    try { rec.start(); } catch (e) { rec = null; toast(e.message); }
  };
}
function say(text) {
  try { if (!window.speechSynthesis) return toast('इस फ़ोन में सुनाने की सुविधा नहीं'); speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'hi-IN'; u.rate = 0.95; const v = speechSynthesis.getVoices().find(x => /hi/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
}

// ── party picker (search + choose; never auto-picks)
function partyPicker(state, onPick, opts) {
  opts = opts || {};
  return {
    html: `<label>${esc(opts.label || 'पार्टी')}</label><div id="pkSel"></div><input id="pkQ" placeholder="2–3 अक्षर लिखें या बोलें… (नाम / गाँव / L-171)" autocomplete="off"><div id="pkList"></div>`,
    bind() {
      const draw = () => {
        const sel = $('pkSel'), q = $('pkQ'), list = $('pkList');
        if (state.party) {
          sel.innerHTML = `<div class="rj-pick"><div><b style="font:700 16px var(--num)">${esc(state.party.name)}</b> <span class="rj-tag">${esc(state.party.id)}</span>${/नई/.test(state.party.status || '') ? '<span class="rj-tag new">नई</span>' : ''}<br><small class="muted">बाकी: ${state.balance === undefined ? '…' : (state.balance >= 0 ? 'लेना ₹ ' + inr(state.balance) : 'देना ₹ ' + inr(-state.balance))}</small></div><button type="button" class="x" id="pkX">बदलें</button></div>`;
          q.style.display = 'none'; list.innerHTML = '';
          $('pkX').onclick = () => { state.party = null; state.balance = undefined; draw(); q.focus(); };
        } else { sel.innerHTML = ''; q.style.display = ''; }
      };
      const show = text => {
        const list = $('pkList'); const hits = P.searchParties(text, (META && META.parties) || [], 7);
        if (!String(text).trim() || String(text).trim().length < 2) { list.innerHTML = ''; return; }
        list.innerHTML = `<div class="rj-sug">${hits.map((p, i) => `<div data-i="${i}"><span><b>${esc(p.name)}</b><br><small>${esc(p.id)} · ${esc(p.kind || '')}${p.alias ? ' · दूसरा नाम: ' + esc(p.alias) : ''}</small></span><span class="bal ${p.bal >= 0 ? '' : 'muted'}">${p.bal ? (p.bal >= 0 ? '₹' + inr(p.bal) : 'देना ₹' + inr(-p.bal)) : ''}</span></div>`).join('')}
          ${opts.noNew ? '' : `<div data-new="1" style="background:#F8FAFC"><span><b>➕ नई पार्टी</b><br><small>"${esc(text)}" सूची में नहीं है तो बनाएँ</small></span></div>`}</div>
          ${hits.length > 1 ? '<div class="small muted" style="margin:2px 4px 8px">एक से ज़्यादा खाते मिले — सही वाला छूकर चुनें।</div>' : ''}`;
        list.querySelectorAll('[data-i]').forEach(el => el.onclick = () => pick(hits[+el.dataset.i]));
        const nw = list.querySelector('[data-new]'); if (nw) nw.onclick = () => newParty(text, p => pick(p));
      };
      const pick = async p => {
        state.party = p; state.balance = p.bal; draw(); onPick && onPick(p, null);
        try { const r = await api('rjPartyInfo', { id: p.id }); if (state.party && state.party.id === p.id) { state.balance = r.balance; state.lastRates = r.lastRates; draw(); onPick && onPick(p, r); } } catch (e) {}
      };
      $('pkQ').oninput = e => show(e.target.value);
      state._search = t => { if (state.party) return; $('pkQ').value = t; show(t); };
      draw();
    }
  };
}
function newParty(text, cb) {
  const w = document.createElement('div');
  w.innerHTML = `<div style="position:fixed;inset:0;background:rgba(11,31,58,.55);z-index:60;display:flex;align-items:flex-end;justify-content:center">
    <div class="card" style="width:100%;max-width:560px;margin:0;border-radius:22px 22px 0 0;padding:18px 16px 22px">
      <h2 style="margin-top:0">➕ नई पार्टी</h2>
      <label>नाम</label><input id="npN" value="${esc(text || '')}">
      <label>गाँव</label><input id="npV" placeholder="जैसे: पीपलगांव">
      <label>मोबाइल (वैकल्पिक)</label><input id="npM" type="tel" inputmode="numeric" maxlength="10">
      <div class="rj-warn">यह पार्टी "पार्टी सूची" में <b>नई – पक्का करना</b> के साथ जुड़ेगी। ऑफिस बाद में पक्का करेगा।</div>
      <div class="row" style="margin-top:10px"><button class="btn ghost" id="npC">रहने दें</button><button class="btn" id="npS">✔ बनाएँ</button></div>
    </div></div>`;
  document.body.appendChild(w);
  const close = () => w.remove();
  w.querySelector('#npC').onclick = close;
  w.querySelector('#npS').onclick = async e => {
    if (!navigator.onLine) return toast('नई पार्टी बनाने के लिए इंटरनेट चाहिए');
    const b = e.target; busy(b, true, 'बना रहे हैं…');
    try {
      let r;
      try { r = await api('rjNewParty', { name: w.querySelector('#npN').value, village: w.querySelector('#npV').value, mobile: w.querySelector('#npM').value, date: today() }); }
      catch (err) { if (/पहले से है/.test(err.message) && confirm(err.message + '\n\nफिर भी नई बनाएँ?')) r = await api('rjNewParty', { name: w.querySelector('#npN').value, village: w.querySelector('#npV').value, mobile: w.querySelector('#npM').value, date: today(), force: 1 }); else throw err; }
      META.parties.push(r.party); store.set('rjMeta', META); toast('✔ बनी: ' + r.party.id); close(); cb(r.party);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
}

// ── day data
async function loadDay(date) {
  let d;
  try { d = await api('rjDay', { date }); store.set('rjDay_' + date, d); } catch (e) { if (e.message === 'AUTH') throw e; d = store.get('rjDay_' + date, null); if (!d) throw e; d._offline = true; }
  const q = await queuedLines(date); d.queued = q;
  const qIn = q.reduce((a, l) => a + (l.type === 'PARTY' ? num(l.cash) : 0), 0), qOut = q.reduce((a, l) => a + (l.type === 'EXP' && l.mode !== 'BANK' ? num(l.amount) : l.type === 'BUY' ? num(l.paid) : 0), 0);
  d.balanceNow = d.balance + qIn - qOut;
  return d;
}
const curDate = p => (p && p.date) || store.get('rjDate', '') || today();

function lineHtml(l, d, editable) {
  let main = '', sub = '', amt = '', cls = '';
  if (l.type === 'PARTY') {
    const items = l._q ? (l.items || []) : (() => { try { return JSON.parse(l.items || '[]'); } catch (e) { return []; } })();
    main = esc(l.partyName || '') + ` <span class="rj-tag">${esc(l.partyId || '')}</span>`;
    sub = items.filter(i => num(i.qty)).map(i => `${esc(i.item === 'DF Roll' ? 'DF' : i.item)} ${i.qty}×${inr(i.rate)}`).join(' · ') + (num(l.goodsAmt) ? ` = ₹${inr(l.goodsAmt)} माल` : '');
    amt = num(l.cash) ? '+' + inr(l.cash) : '—'; cls = num(l.cash) ? 'in' : '';
  } else if (l.type === 'EXP') {
    main = esc(l.desc) + (l.vehicle ? ` <span class="rj-tag">${esc(l.vehicle)}</span>` : '');
    sub = [l.head, l.who ? 'किसने: ' + l.who : '', l.mode === 'BANK' ? '🏦 बैंक से' : ''].filter(Boolean).map(esc).join(' · ');
    amt = (l.mode === 'BANK' ? '' : '−') + inr(l.amount); cls = l.mode === 'BANK' ? '' : 'out';
  } else {
    main = '📦 ' + esc(l.buyItem) + (l.buyQty ? ' · ' + esc(l.buyQty) : '') + ' <small class="muted">' + esc(l.supplier || '') + '</small>';
    sub = (num(l.amount) ? 'रकम ₹' + inr(l.amount) : 'रकम पता नहीं') + (num(l.paid) ? ' · नकद दिया' : ' · नकद नहीं दिया');
    amt = num(l.paid) ? '−' + inr(l.paid) : '—'; cls = num(l.paid) ? 'out' : '';
  }
  if (l.note) sub += (sub ? ' · ' : '') + '📝 ' + esc(l.note);
  return `<div class="rj-line"><div class="m"><b>${main}</b><small>${sub}</small>${l.photo && !l._q ? `<small><a href="#" data-ph="${esc(l.photo)}">📷 फोटो</a></small>` : ''}${l._q ? '<small>⏳ फ़ोन में रुकी है — नेट आते ही जाएगी</small>' : ''}</div>
    <div><div class="a ${cls}">${amt}</div>${editable && !l._q ? `<div class="act"><button data-ed="${esc(l.id)}">✏️</button><button data-dl="${esc(l.id)}">🗑️</button></div>` : ''}</div></div>`;
}
function bindLines(d, date) {
  $app.querySelectorAll('[data-ph]').forEach(a => a.onclick = e => { e.preventDefault(); openFile(a.dataset.ph); });
  $app.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const l = d.lines.find(x => x.id === b.dataset.ed); store.set('rjEdit', l); go(`${l.type === 'PARTY' ? 'rjparty' : l.type === 'EXP' ? 'rjexp' : 'rjbuy'}?date=${date}&id=${l.id}`); });
  $app.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => {
    const l = d.lines.find(x => x.id === b.dataset.dl); if (!confirm('यह लाइन हटानी है?\n\n' + (l.partyName || l.desc || l.buyItem) + '\n\n(हटाने का भी रिकॉर्ड रहेगा)')) return;
    try { await api('rjDelete', { id: l.id }); toast('हटा दी'); routes.rojmel({ date }); } catch (e) { toast(e.message, 5000); }
  });
}

// ═════════════ 📒 HOME (day view) ═════════════
routes.rojmel = async function (p) {
  if (!can('rojmel') && !can('rojmelView')) return go('home');
  $app.innerHTML = '<div class="card center">⏳</div>';
  await meta();
  const date = curDate(p); store.set('rjDate', date);
  const d = await loadDay(date);
  const entry = can('rojmel'), closed = !!d.closed, locked = closed || d.inSheet, editable = entry && !locked;
  const lines = (d.lines || []).slice().reverse(), q = d.queued || [];
  const ins = lines.filter(l => l.type === 'PARTY'), outs = lines.filter(l => l.type !== 'PARTY');
  const isAdmin = can('rojmelAdmin');
  $app.innerHTML = `
  <div class="rj-top"><div class="eb">चौधरी जी · रोजमेल</div>
    <div class="dt"><span>${dmy(date)} · ${dayName(date)}</span>${isAdmin || can('rojmelView') ? `<input type="date" id="rjD" value="${date}" max="${today()}">` : (date !== today() ? `<a href="#rojmel?date=${today()}" style="color:var(--gold2);font-size:13px">आज पर जाएँ</a>` : '')}</div>
    <div class="rj-kp"><div><small>सुबह की बाकी</small><b>₹ ${inr(d.opening)}</b></div><div class="now"><small>${closed ? 'शाम की बाकी (गिनी)' : 'अभी की रोकड़ बाकी'}</small><b>₹ ${inr(closed ? d.closed.counted : d.balanceNow)}</b></div></div>
    ${d._offline ? '<div class="small" style="margin-top:8px;color:var(--gold2)">📴 नेट नहीं — पिछली कॉपी दिख रही है</div>' : ''}
  </div>
  ${d.inSheet ? `<div class="rj-warn">यह दिन (${dmy(date)}) शीट में पहले से चढ़ा है — ऐप से एंट्री नहीं होगी।</div>` : ''}
  ${(d.pendingDays || []).length ? `<div class="rj-warn rj-bad">पिछला दिन बंद नहीं हुआ: ${d.pendingDays.map(x => `<a href="#rojmel?date=${x}">${dmy(x)}</a>`).join(', ')} — पहले उसे बंद करें।</div>` : ''}
  ${closed ? `<div class="rj-warn ${Number(d.closed.diff) ? 'rj-bad' : 'rj-ok'}">🔒 दिन बंद (${esc(d.closed.closedBy)}) · ${Number(d.closed.diff) ? 'फर्क ₹' + inr(d.closed.diff) + ' — ' + esc(d.closed.reason) : '✔ मिलान सही'}
     ${d.closed.pdfId ? ` · <a href="#" id="rjPdf">📄 डे बुक PDF</a>` : ''}${isAdmin ? ` · <a href="#" id="rjPdfRe">PDF दोबारा बनाएँ</a> · <a href="#" id="rjReopen">दिन दोबारा खोलें</a>` : ''}</div>` : ''}
  ${editable ? `
  <button class="rj-big rj-g" onclick="location.hash='rjparty?date=${date}'"><span class="i">🟢</span><span>पार्टी<small>माल गया / नकद आया · 🎤 बोलकर</small></span></button>
  <button class="rj-big rj-r" onclick="location.hash='rjexp?date=${date}'"><span class="i">🔴</span><span>खर्च / दिया<small>घर, डीज़ल, गाड़ी, स्टाफ…</small></span></button>
  <button class="rj-big rj-b" onclick="location.hash='rjbuy?date=${date}'"><span class="i">📦</span><span>माल आया (खरीद)<small>जीतुर, बिजासन…</small></span></button>` : ''}
  <div class="card">
    <div class="row"><h3 style="margin:0">आज की एंट्री <span class="muted small">(${lines.length + q.length})</span></h3><div style="flex:0;white-space:nowrap" class="small"><b style="color:var(--green)">+${inr(d.totals.cashIn)}</b> · <b style="color:var(--red)">−${inr(d.totals.cashOut)}</b></div></div>
    ${q.length ? `<div class="rj-sec">⏳ फ़ोन में रुकी</div>${q.map(l => lineHtml(l, d, false)).join('')}` : ''}
    ${ins.length ? `<div class="rj-sec">आवक — पार्टी</div>${ins.map(l => lineHtml(l, d, editable)).join('')}` : ''}
    ${outs.length ? `<div class="rj-sec">खर्च / दिया / खरीद</div>${outs.map(l => lineHtml(l, d, editable)).join('')}` : ''}
    ${!lines.length && !q.length ? '<div class="center muted" style="padding:18px">अभी कोई एंट्री नहीं</div>' : ''}
    ${d.totals.goods ? `<div class="rj-tot"><span>आज माल गया</span><span>₹ ${inr(d.totals.goods)}</span></div>` : ''}
  </div>
  ${editable ? `<button class="btn gold block" style="font-size:18px;padding:16px" onclick="location.hash='rjclose?date=${date}'">🔒 शाम को — दिन बंद करें</button>` : ''}
  ${can('rojmelView') ? `<div class="row" style="margin-top:12px"><a class="btn ghost" href="#rjdash">📊 रोजमेल डैशबोर्ड</a>${isAdmin ? '<a class="btn ghost" href="#rjset">⚙️ सेटिंग</a>' : ''}</div>` : ''}
  <div class="foot">System by <b>P Jagetia &amp; Associates</b></div>`;
  bindLines(d, date);
  const dI = $('rjD'); if (dI) dI.onchange = () => go('rojmel?date=' + dI.value);
  const pdf = $('rjPdf'); if (pdf) pdf.onclick = e => { e.preventDefault(); openFile(d.closed.pdfId); };
  const re = $('rjPdfRe'); if (re) re.onclick = async e => { e.preventDefault(); toast('PDF बन रही है…'); try { const r = await api('rjPdf', { date }); openFile(r.fileId); } catch (err) { toast(err.message, 5000); } };
  const ro = $('rjReopen'); if (ro) ro.onclick = async e => { e.preventDefault(); if (!confirm(dmy(date) + ' का दिन दोबारा खोलना है?\n\nशीट से इस दिन की ऐप वाली लाइनें और मिलान की row हट जाएँगी; ठीक करके फिर से बंद करें।')) return; try { await api('rjReopen', { date }); toast('दिन खुल गया'); routes.rojmel({ date }); } catch (err) { toast(err.message, 6000); } };
};

// ═════════════ 🟢 PARTY ENTRY ═════════════
routes.rjparty = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  await meta(); const date = curDate(p), set = SET();
  const edit = p.id ? store.get('rjEdit', null) : null;
  const S = { party: null, balance: undefined, lastRates: null, rows: [], photo: '', voice: '' };
  const baseRows = () => (META.items || ['पावर', 'DF Roll', 'AED']).map(i => ({ item: i, qty: 0, rate: set.rates[i] || 0, auto: true }));
  S.rows = baseRows();
  if (edit) {
    S.party = (META.parties || []).find(x => x.id === edit.partyId) || { id: edit.partyId, name: edit.partyName };
    let its = []; try { its = JSON.parse(edit.items || '[]'); } catch (e) {}
    its.forEach(it => { const r = S.rows.find(x => x.item === it.item && !x.qty); if (r) { r.qty = it.qty; r.rate = it.rate; r.auto = false; } else S.rows.push({ item: it.item, qty: it.qty, rate: it.rate }); });
  }
  const pk = partyPicker(S, (party, info) => { if (info && info.lastRates) S.rows.forEach(r => { if (r.auto && info.lastRates[r.item]) r.rate = info.lastRates[r.item]; }); drawItems(); });
  $app.innerHTML = `<h2>🟢 पार्टी · ${dmy(date)}</h2>
    ${edit ? '<div class="rj-warn">✏️ पुरानी लाइन बदल रहे हैं — पुराना रिकॉर्ड log में रहेगा</div>' : micBox('बोलें: "संजु भाव पीपलगांव, चार पेटी पावर तीन हज़ार, दो डीएफ तैंतालीस सौ, नकद दस हज़ार"')}
    <div id="pWarn"></div>
    <div class="card">${pk.html}</div>
    <div class="card"><h3 style="margin-top:0">माल गया</h3><div id="items"></div>
      <button type="button" class="btn ghost sm" id="addRow" style="margin-top:8px">➕ एक और माल / अलग रेट</button></div>
    <div class="card"><label>💵 नकद आया (₹)</label><input id="cash" type="number" inputmode="numeric" value="${edit ? num(edit.cash) || '' : ''}" placeholder="0" style="font:700 22px var(--num)">
      <label>नोट</label><input id="note" value="${esc(edit ? edit.note : '')}" placeholder="जैसे: बाकी कल देगा">
      ${photoBox('ph', 'पर्ची / बिल की फोटो')}</div>
    <div class="rj-tot"><span>माल की रकम</span><span id="gTot">₹ 0</span></div>
    <div class="rj-save"><button class="btn ghost" id="speak" type="button" aria-label="सुनें">🔊</button><button class="btn" id="save">✔ सेव</button></div>`;
  pk.bind(); bindPhoto('ph', S);
  function drawItems() {
    $('items').innerHTML = S.rows.map((r, i) => `<div class="rj-item"><div class="nm">${esc(r.item === 'DF Roll' ? 'DF Roll' : r.item)}</div>
      <div class="rj-step"><button type="button" data-m="${i}">−</button><input data-q="${i}" type="number" inputmode="numeric" value="${r.qty || ''}" placeholder="0"><button type="button" data-p="${i}">+</button></div>
      <div><input data-r="${i}" type="number" inputmode="numeric" value="${r.rate || ''}" placeholder="रेट" style="text-align:right;font:700 16px var(--num)"></div>
      <div class="amt">${r.qty ? r.qty + ' × ' + inr(r.rate) + ' = ₹ ' + inr(num(r.qty) * num(r.rate)) : ''}</div></div>`).join('');
    $('items').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const r = S.rows[+b.dataset.m]; r.qty = Math.max(0, num(r.qty) - 1); drawItems(); });
    $('items').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const r = S.rows[+b.dataset.p]; r.qty = num(r.qty) + 1; drawItems(); });
    $('items').querySelectorAll('[data-q]').forEach(x => x.onchange = () => { S.rows[+x.dataset.q].qty = num(x.value); drawItems(); });
    $('items').querySelectorAll('[data-r]').forEach(x => x.onchange = () => { const r = S.rows[+x.dataset.r]; r.rate = num(x.value); r.auto = false; drawItems(); });
    $('gTot').textContent = '₹ ' + inr(S.rows.reduce((a, r) => a + num(r.qty) * num(r.rate), 0));
  }
  drawItems();
  $('addRow').onclick = () => { const it = prompt('कौन सा माल? (पावर / DF Roll / AED)', 'पावर'); if (!it) return; const item = /df|डी/i.test(it) ? 'DF Roll' : /aed|ए/i.test(it) ? 'AED' : 'पावर'; S.rows.push({ item, qty: 1, rate: set.rates[item] || 0 }); drawItems(); };
  if (!edit) bindMic(text => {
    S.voice = text; const r = P.parseParty(text), w = r.warn.slice();
    // fill items: first parsed of each kind goes into base row, extras as new rows
    S.rows = baseRows();
    if (S.lastRates) S.rows.forEach(x => { if (S.lastRates[x.item]) x.rate = S.lastRates[x.item]; });
    r.items.forEach(it => { const row = S.rows.find(x => x.item === it.item && !x.qty); const rate = it.rate || (row ? row.rate : set.rates[it.item]); if (!it.rate) w.push(it.item + ' का रेट नहीं सुना — ' + inr(rate) + ' भरा'); if (row) { row.qty = it.qty; row.rate = rate; row.auto = !it.rate; } else S.rows.push({ item: it.item, qty: it.qty, rate }); });
    drawItems();
    $('cash').value = r.cash || '';
    if (r.note) $('note').value = r.note;
    if (r.party && !S.party) S._search(r.party);
    $('pWarn').innerHTML = (r.party ? '' : '<div class="rj-warn">पार्टी का नाम नहीं सुना — नीचे लिखकर चुनें</div>') + w.map(x => `<div class="rj-warn">${esc(x)}</div>`).join('') + (S.party ? '' : '<div class="rj-warn">👇 नीचे सही पार्टी छूकर चुनें — अपने-आप नहीं चुनी जाती</div>');
  });
  const summary = () => { const its = S.rows.filter(r => num(r.qty)); return [(S.party ? S.party.name : 'पार्टी नहीं चुनी')].concat(its.map(r => `${r.item === 'DF Roll' ? 'डी एफ' : r.item === 'AED' ? 'ए ई डी' : 'पावर'} ${r.qty} नग, रेट ${r.rate}`)).concat(num(val('cash')) ? ['नकद ' + num(val('cash')) + ' रुपये'] : ['नकद नहीं']).join('। '); };
  $('speak').onclick = () => say(summary());
  $('save').onclick = async e => {
    if (!S.party) return toast('पहले पार्टी चुनें', 3500);
    const items = S.rows.filter(r => num(r.qty) > 0).map(r => ({ item: r.item, qty: num(r.qty), rate: num(r.rate) }));
    if (items.some(i => !i.rate)) return toast('हर माल का रेट डालें', 3500);
    const cash = num(val('cash')); if (!items.length && !cash) return toast('माल या नकद — कुछ तो डालें', 3500);
    const goods = items.reduce((a, i) => a + i.qty * i.rate, 0);
    if (Math.max(cash, goods) >= SET().bigAmt && !confirm(`बड़ी रकम — एक बार देख लें:\n\n${S.party.name}\nमाल: ₹ ${inr(goods)}\nनकद: ₹ ${inr(cash)}\n\nसही है?`)) return;
    if (!edit) { const dd = store.get('rjDay_' + date, null); const dup = dd && (dd.lines || []).find(l => l.type === 'PARTY' && l.partyId === S.party.id && num(l.cash) === cash && num(l.goodsAmt) === goods); if (dup && !confirm('इसी पार्टी की बिल्कुल यही एंट्री आज पहले भी है। फिर भी दोबारा सेव करें?')) return; }
    const b = e.target; busy(b, true);
    try {
      const res = await send('rjSave', { id: edit ? edit.id : '', date, type: 'PARTY', partyId: S.party.id, partyName: S.party.name, items, cash, note: val('note'), photo: S.photo, voice: S.voice });
      toast(res.queued ? '⏳ फ़ोन में रख ली — नेट आते ही जाएगी' : '✔ सेव हो गई'); store.del('rjEdit'); go('rojmel?date=' + date);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ 🔴 EXPENSE ═════════════
routes.rjexp = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  await meta(); const date = curDate(p), set = SET();
  const edit = p.id ? store.get('rjEdit', null) : null;
  const S = { head: edit ? edit.head : '', who: edit ? edit.who : '', vehicle: edit ? edit.vehicle : '', mode: edit ? edit.mode : 'CASH', photo: '', voice: '' };
  const heads = set.heads.length ? set.heads : ['घर', 'डीज़ल / पेट्रोल', 'गाड़ी / मशीन', 'स्टाफ', 'सरपंच / चुनाव', 'अन्य'];
  $app.innerHTML = `<h2>🔴 खर्च / दिया · ${dmy(date)}</h2>
    ${edit ? '<div class="rj-warn">✏️ पुरानी लाइन बदल रहे हैं</div>' : micBox('बोलें: "नेमीनाथ बाबा पेट्रोल नब्बे हज़ार एन"  या  "7600 पर ग्यारह सौ"')}
    <div id="eWarn"></div>
    <div class="card"><label>विवरण</label><input id="desc" value="${esc(edit ? edit.desc : '')}" placeholder="जैसे: दूध, पानी टैंकर, नेमीनाथ बाबा पेट्रोल">
      <label>रकम (₹)</label><input id="amt" type="number" inputmode="numeric" value="${edit ? num(edit.amount) : ''}" placeholder="0" style="font:700 22px var(--num)"></div>
    <div class="card"><label>मद</label><div class="rj-chips" id="heads">${heads.map(h => `<span data-v="${esc(h)}">${esc(h)}</span>`).join('')}</div>
      <label>किसने दिया / किसके हाथ</label><div class="rj-chips" id="who">${set.who.map(h => `<span data-v="${esc(h)}">${esc(h)}</span>`).join('')}<span data-v="__">दूसरा…</span></div>
      <input id="whoO" placeholder="नाम लिखें" style="display:none">
      <label>गाड़ी / मशीन नं. (वैकल्पिक)</label><div class="rj-chips" id="veh">${set.vehicles.map(h => `<span data-v="${esc(h)}">${esc(h)}</span>`).join('')}</div>
      <label>पैसा कहाँ से</label><div class="rj-chips" id="mode"><span data-v="CASH">💵 नकद (गल्ले से)</span><span data-v="BANK">🏦 बैंक से</span></div>
      <div class="small muted" id="modeHint"></div>
      <label>नोट</label><input id="note" value="${esc(edit ? edit.note : '')}">
      ${photoBox('ph', 'पर्ची / बिल की फोटो')}</div>
    <div class="rj-save"><button class="btn ghost" id="speak" type="button">🔊</button><button class="btn" id="save">✔ सेव</button></div>`;
  bindPhoto('ph', S);
  const chips = (id, key, onAfter) => { const host = $(id); const draw = () => host.querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.v === S[key] || (s.dataset.v === '__' && S[key] && ![...host.querySelectorAll('span')].some(x => x.dataset.v === S[key])))); host.querySelectorAll('span').forEach(s => s.onclick = () => { if (s.dataset.v === '__') { $('whoO').style.display = ''; $('whoO').focus(); S[key] = $('whoO').value || ''; } else { S[key] = S[key] === s.dataset.v && key !== 'mode' ? '' : s.dataset.v; if (key === 'who') $('whoO').style.display = 'none'; } draw(); onAfter && onAfter(); }); draw(); return draw; };
  const dH = chips('heads', 'head'), dW = chips('who', 'who'), dV = chips('veh', 'vehicle'), dM = chips('mode', 'mode', () => { $('modeHint').textContent = S.mode === 'BANK' ? 'बैंक से दिया — गल्ले की रोकड़ में नहीं घटेगा ("बैंक से खर्च" टैब में जाएगा)' : ''; });
  $('whoO').oninput = () => { S.who = $('whoO').value.trim(); dW(); };
  if (edit && S.who && !set.who.includes(S.who)) { $('whoO').style.display = ''; $('whoO').value = S.who; dW(); }
  if (!edit) bindMic(text => {
    S.voice = text; const r = P.parseExpense(text, set);
    $('desc').value = r.desc || text; if (r.amount) $('amt').value = r.amount;
    if (r.head) S.head = r.head; if (r.who) S.who = r.who; if (r.vehicle) S.vehicle = r.vehicle; if (r.mode) S.mode = r.mode;
    dH(); dW(); dV(); dM();
    $('eWarn').innerHTML = r.warn.map(x => `<div class="rj-warn">${esc(x)}</div>`).join('') + (r.head ? '' : '<div class="rj-warn">मद चुनें</div>');
  });
  $('speak').onclick = () => say(`${val('desc')}। ${num(val('amt'))} रुपये। ${S.head || 'मद नहीं चुना'}। ${S.who ? 'किसने: ' + S.who : ''}। ${S.mode === 'BANK' ? 'बैंक से' : 'नकद'}`);
  $('save').onclick = async e => {
    const amount = num(val('amt')); if (!val('desc')) return toast('विवरण डालें'); if (!(amount > 0)) return toast('रकम डालें'); if (!S.head) return toast('मद चुनें');
    if (amount >= SET().bigAmt && !confirm(`बड़ी रकम — एक बार देख लें:\n\n${val('desc')}\n₹ ${inr(amount)} · ${S.mode === 'BANK' ? 'बैंक से' : 'नकद'}\n\nसही है?`)) return;
    const b = e.target; busy(b, true);
    try {
      const res = await send('rjSave', { id: edit ? edit.id : '', date, type: 'EXP', desc: val('desc'), amount, head: S.head, who: S.who, vehicle: S.vehicle, mode: S.mode, note: val('note'), photo: S.photo, voice: S.voice });
      toast(res.queued ? '⏳ फ़ोन में रख ली — नेट आते ही जाएगी' : '✔ सेव हो गई'); store.del('rjEdit'); go('rojmel?date=' + date);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ 📦 PURCHASE ═════════════
routes.rjbuy = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  await meta(); const date = curDate(p);
  const edit = p.id ? store.get('rjEdit', null) : null;
  const S = { party: null, balance: undefined, photo: '', voice: '', paidOn: edit ? !!num(edit.paid) : false };
  if (edit && edit.supplierId) S.party = (META.parties || []).find(x => x.id === edit.supplierId) || null;
  const pk = partyPicker(S, null, { label: 'किससे (सूची में हो तो चुनें)', noNew: true });
  $app.innerHTML = `<h2>📦 माल आया · ${dmy(date)}</h2>
    ${edit ? '' : micBox('बोलें: "जीतुर से दस पेटी पावर आई, पैंतीस हज़ार, नकद दिया"')}
    <div class="card">${pk.html}
      <label>या नाम लिखें (सूची में न हो तो)</label><input id="sup" value="${esc(edit && !edit.supplierId ? edit.supplier : '')}" placeholder="जैसे: बिजासन">
      <label>क्या माल आया</label><input id="what" value="${esc(edit ? edit.buyItem : '')}" placeholder="जैसे: पावर, DF Roll, AED">
      <div class="row"><div><label>कितने नग</label><input id="qty" type="number" inputmode="numeric" value="${edit ? edit.buyQty : ''}"></div><div><label>रकम ₹ (पता हो तो)</label><input id="amt" type="number" inputmode="numeric" value="${edit ? num(edit.amount) || '' : ''}"></div></div>
      <label>नकद दिया?</label><div class="rj-chips" id="paidC"><span data-v="0">नहीं (उधार)</span><span data-v="1">हाँ, गल्ले से नकद दिया</span></div>
      <div id="paidBox" style="display:none"><label>कितना नकद दिया ₹</label><input id="paid" type="number" inputmode="numeric" value="${edit ? num(edit.paid) || '' : ''}"></div>
      <label>नोट</label><input id="note" value="${esc(edit ? edit.note : '')}">
      ${photoBox('ph', 'बिल / बिल्टी की फोटो')}
      <div class="small muted" style="margin-top:8px">रोकड़ में तभी घटेगा जब "नकद दिया" चुना हो।</div></div>
    <div class="rj-save"><button class="btn" id="save">✔ सेव</button></div>`;
  pk.bind(); bindPhoto('ph', S);
  const drawPaid = () => { $('paidC').querySelectorAll('span').forEach(s => s.classList.toggle('on', (s.dataset.v === '1') === S.paidOn)); $('paidBox').style.display = S.paidOn ? '' : 'none'; if (S.paidOn && !val('paid') && val('amt')) $('paid').value = val('amt'); };
  $('paidC').querySelectorAll('span').forEach(s => s.onclick = () => { S.paidOn = s.dataset.v === '1'; drawPaid(); }); drawPaid();
  if (!edit) bindMic(text => {
    S.voice = text; const tk = P.tokens(text), nums = tk.filter(x => x.t === 'N').map(x => x.v), kw = tk.find(x => x.t === 'K' && x.v !== 'CASH');
    const name = []; for (const x of tk) { if (x.t !== 'W') break; name.push(x.v); }
    const sup = name.join(' ').replace(/\s+से$/, ''); if (sup) { S._search(sup); $('sup').value = sup; }
    if (kw) $('what').value = { DF: 'DF Roll', AED: 'AED', POW: 'पावर' }[kw.v];
    if (nums.length) { const small = nums.filter(n => n < 1000), big = nums.filter(n => n >= 1000); if (small.length) $('qty').value = small[0]; if (big.length) $('amt').value = big[big.length - 1]; }
    if (/नकद|नगद|कैश|केश|cash/i.test(text)) { S.paidOn = !/उधार/.test(text); drawPaid(); }
  });
  $('save').onclick = async e => {
    const supplier = S.party ? S.party.name : val('sup'); if (!supplier) return toast('किससे आया — चुनें या लिखें'); if (!val('what')) return toast('क्या माल आया — लिखें');
    const paid = S.paidOn ? num(val('paid')) : 0; if (S.paidOn && !paid) return toast('कितना नकद दिया — लिखें');
    const b = e.target; busy(b, true);
    try {
      const res = await send('rjSave', { id: edit ? edit.id : '', date, type: 'BUY', supplierId: S.party ? S.party.id : '', supplier, buyItem: val('what'), buyQty: val('qty'), amount: num(val('amt')), paid, note: val('note'), photo: S.photo, voice: S.voice });
      toast(res.queued ? '⏳ फ़ोन में रख ली' : '✔ सेव हो गई'); store.del('rjEdit'); go('rojmel?date=' + date);
    } catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ 🔒 CLOSE DAY ═════════════
routes.rjclose = async function (p) {
  if (!can('rojmel')) return go('rojmel');
  if (!navigator.onLine) { $app.innerHTML = '<div class="card center">📴 दिन बंद करने के लिए इंटरनेट चाहिए</div>'; return; }
  $app.innerHTML = '<div class="card center">⏳</div>';
  await meta(); const date = curDate(p); const d = await loadDay(date);
  if (d.closed) return go('rojmel?date=' + date);
  if ((d.queued || []).length) { $app.innerHTML = '<div class="card center">⏳ कुछ एंट्री अभी फ़ोन में रुकी हैं — पहले नेट से भेज दें, फिर दिन बंद करें।<br><br><a class="btn ghost" href="#rojmel">वापस</a></div>'; return; }
  const calc = d.balance, S = { photo: '' };
  const den = [2000, 500, 200, 100, 50, 20, 10];
  $app.innerHTML = `<h2>🔒 दिन बंद · ${dmy(date)}</h2>
    <div class="card"><table class="rj-cl" style="width:100%;border-collapse:collapse">
      <tr><td>सुबह की बाकी (श्री पोता)</td><td>₹ ${inr(d.opening)}</td></tr>
      <tr><td>+ नकद आया</td><td style="color:var(--green)">₹ ${inr(d.totals.cashIn)}</td></tr>
      <tr><td>− खर्च / दिया</td><td style="color:var(--red)">₹ ${inr(d.totals.cashOut)}</td></tr>
      <tr class="t"><td>= हिसाब की बाकी</td><td>₹ ${inr(calc)}</td></tr></table>
      ${d.totals.bank ? `<div class="small muted" style="margin-top:6px">बैंक से दिया ₹${inr(d.totals.bank)} — रोकड़ में नहीं घटा</div>` : ''}</div>
    <div class="card"><h3 style="margin-top:0">गल्ले की गिनी हुई नकदी</h3>
      <div class="small muted" style="margin-bottom:8px">नोट गिनकर भरें (वैकल्पिक) — जोड़ अपने-आप नीचे आएगा</div>
      <div class="rj-den">${den.map(v => `<div><span>₹${v} ×</span><input data-d="${v}" type="number" inputmode="numeric" placeholder="0"></div>`).join('')}<div><span>सिक्के</span><input data-d="1" type="number" inputmode="numeric" placeholder="₹"></div></div>
      <label style="margin-top:12px">कुल गिनी हुई नकदी ₹</label><input id="cnt" type="number" inputmode="numeric" style="font:700 24px var(--num)">
      <div id="diff"></div>
      <div id="rsnBox" style="display:none"><label>फर्क का कारण (ज़रूरी)</label><input id="rsn" placeholder="जैसे: 500 का नोट कम, सुबह गिनती में गलती"></div>
      ${photoBox('reg', 'रजिस्टर के पन्ने की फोटो (वैकल्पिक)')}</div>
    <div class="rj-save"><button class="btn gold" id="close" style="font-size:18px">🔒 दिन बंद करें</button></div>`;
  bindPhoto('reg', S);
  const denoms = {};
  const upd = () => {
    const c = $('cnt').value === '' ? null : num($('cnt').value);
    if (c === null) { $('diff').innerHTML = ''; $('rsnBox').style.display = 'none'; return; }
    const diff = calc - c;
    $('diff').innerHTML = diff === 0 ? '<div class="rj-warn rj-ok" style="margin-top:10px">✔ मिलान सही — फर्क 0</div>' : `<div class="rj-warn rj-bad" style="margin-top:10px;font-size:15px">✖ फर्क ₹ ${inr(diff)} — ${diff > 0 ? 'गल्ले में कम है' : 'गल्ले में ज़्यादा है'}</div>`;
    $('rsnBox').style.display = diff === 0 ? 'none' : '';
  };
  $app.querySelectorAll('[data-d]').forEach(i => i.oninput = () => { denoms[i.dataset.d] = num(i.value); const t = Object.keys(denoms).reduce((a, k) => a + (k === '1' ? denoms[k] : denoms[k] * +k), 0); $('cnt').value = t || ''; upd(); });
  $('cnt').oninput = upd;
  $('close').onclick = async e => {
    if ($('cnt').value === '') return toast('गिनी हुई नकदी डालें');
    const c = num($('cnt').value), diff = calc - c;
    if (diff !== 0 && val('rsn').length < 3) return toast('फर्क का कारण लिखें', 4000);
    if (!confirm(`${dmy(date)} का दिन बंद करना है?\n\nहिसाब की बाकी: ₹ ${inr(calc)}\nगिनी हुई: ₹ ${inr(c)}\nफर्क: ${inr(diff)}\n\nबंद होने के बाद बदलाव सिर्फ़ ऑफिस से होगा।`)) return;
    const b = e.target; busy(b, true, 'बंद कर रहे हैं… (PDF बन रही है)');
    try {
      const r = await api('rjClose', { date, counted: c, reason: val('rsn'), denoms, photo: S.photo });
      store.del('rjDay_' + date);
      $app.innerHTML = `<div class="rj-top"><div class="eb">दिन बंद</div><div class="dt"><span>${dmy(date)} · ${dayName(date)}</span></div>
        <div class="rj-kp"><div><small>शाम की बाकी</small><b>₹ ${inr(r.day.counted)}</b></div><div class="now"><small>${Number(r.day.diff) ? 'फर्क' : 'मिलान'}</small><b>${Number(r.day.diff) ? '₹ ' + inr(r.day.diff) : '✔ सही'}</b></div></div></div>
        <div class="card">✔ शीट में चढ़ गया: एंट्री ${r.posted.entry || 0} · खर्च ${r.posted.kharch || 0}${r.posted.bank ? ' · बैंक ' + r.posted.bank : ''} · मिलान 1 row<br>
        ${r.day.pdfId ? '📄 डे बुक PDF बन गई और ईमेल से भेज दी।' : '⚠️ PDF नहीं बनी — ऑफिस दोबारा बना देगा।'}</div>
        ${r.day.pdfId ? `<button class="btn block" id="op">📄 डे बुक PDF देखें</button>` : ''}
        <a class="btn ghost block" style="margin-top:10px" href="#rojmel">वापस</a>`;
      const op = $('op'); if (op) op.onclick = () => openFile(r.day.pdfId);
    } catch (err) { toast(err.message, 6000); busy(b, false); }
  };
};

// ═════════════ 📊 DASHBOARD (admin / owner) ═════════════
routes.rjdash = async function (p) {
  if (!can('rojmelView')) return go('rojmel');
  $app.innerHTML = '<div class="card center">⏳</div>';
  await meta(); const month = p.month || today().slice(0, 7);
  const d = await api('rjDash', { month }), t = d.totals, admin = can('rojmelAdmin');
  $app.innerHTML = `<h2>📊 रोजमेल डैशबोर्ड</h2>
    <div class="row"><input type="month" id="mon" value="${month}"><a class="btn ghost sm" href="#rojmel" style="flex:0 0 auto">📒 दिन देखें</a></div>
    <div class="rj-top" style="margin-top:12px"><div class="eb">इस महीने (ऐप की एंट्री)</div>
      <div class="rj-kp"><div><small>नकद आया</small><b>₹ ${inr(t.cashIn)}</b></div><div><small>खर्च / दिया (रोकड़)</small><b>₹ ${inr(t.cashOut)}</b></div>
      <div><small>माल गया</small><b>₹ ${inr(t.goods)}</b></div><div><small>बैंक से खर्च</small><b>₹ ${inr(t.bank)}</b></div></div>
      <div class="small" style="margin-top:8px;opacity:.85">पावर ${t.qty['पावर'] || 0} · DF ${t.qty['DF Roll'] || 0} · AED ${t.qty['AED'] || 0} नग</div></div>
    ${Object.keys(d.heads).length ? `<div class="card"><h3 style="margin-top:0">मद-वार खर्च</h3>${Object.keys(d.heads).sort((a, b) => d.heads[b] - d.heads[a]).map(h => `<div class="rj-line"><div class="m"><b>${esc(h)}</b></div><div class="a">₹ ${inr(d.heads[h])}</div></div>`).join('')}</div>` : ''}
    <div class="card"><h3 style="margin-top:0">दिन</h3>${d.days.length ? d.days.map(x => `<div class="rj-line"><div class="m"><b><a href="#rojmel?date=${x.date}">${dmy(x.date)}</a></b> <small>${x.n} एंट्री · ${x.rec ? (Number(x.rec.diff) ? '<span style="color:var(--red)">फर्क ₹' + inr(x.rec.diff) + '</span>' : '✔ बंद') : '<span style="color:var(--amber)">खुला</span>'}</small></div>
      <div class="a">${x.rec ? '₹ ' + inr(x.rec.counted) : ''}${x.rec && x.rec.pdfId ? `<div class="act"><button data-pdf="${esc(x.rec.pdfId)}">📄 PDF</button>${admin ? `<button data-re="${x.date}">↻</button>` : ''}</div>` : (x.rec && admin ? `<div class="act"><button data-re="${x.date}">📄 बनाएँ</button></div>` : '')}</div></div>`).join('') : '<div class="muted center">इस महीने ऐप से कोई एंट्री नहीं</div>'}
      <div class="small muted" style="margin-top:8px">शीट में आख़िरी चढ़ा दिन: ${dmy(d.lastSheetDay) || '—'}</div></div>
    <div class="card"><h3 style="margin-top:0">नई पार्टियाँ — पक्की करनी हैं <span class="rj-tag new">${d.newParties.length}</span></h3>
      ${d.newParties.length ? d.newParties.map(n => `<div class="rj-line"><div class="m"><b>${esc(n.name)}</b> <span class="rj-tag">${esc(n.id)}</span><small>${dmy(n.date)} · ${esc(n.byName)}${n.mobile ? ' · 📞 ' + esc(n.mobile) : ''}</small>
        ${admin ? `<div class="row" style="margin-top:6px"><button class="btn sm" data-ok="${esc(n.id)}">✔ पक्का</button><button class="btn ghost sm" data-mg="${esc(n.id)}">⇄ पुराने खाते में मिलाएँ</button></div><div id="mg_${esc(n.id)}"></div>` : ''}</div></div>`).join('') : '<div class="muted">कोई नहीं ✔</div>'}</div>`;
  $('mon').onchange = () => go('rjdash?month=' + $('mon').value);
  $app.querySelectorAll('[data-pdf]').forEach(b => b.onclick = () => openFile(b.dataset.pdf));
  $app.querySelectorAll('[data-re]').forEach(b => b.onclick = async () => { b.disabled = true; toast('PDF बन रही है…'); try { const r = await api('rjPdf', { date: b.dataset.re }); openFile(r.fileId); routes.rjdash({ month }); } catch (e) { toast(e.message, 5000); b.disabled = false; } });
  $app.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { const n = d.newParties.find(x => x.id === b.dataset.ok); const nm = prompt('नाम पक्का करें (ज़रूरत हो तो सुधारें):', n.name); if (nm === null) return; try { await api('rjPartyFix', { id: n.id, mode: 'ok', name: nm }); toast('✔ पक्का'); meta(true); routes.rjdash({ month }); } catch (e) { toast(e.message, 5000); } });
  $app.querySelectorAll('[data-mg]').forEach(b => b.onclick = () => {
    const id = b.dataset.mg, host = $('mg_' + id), S = { party: null };
    host.innerHTML = `<div id="pkWrap"></div>`;
    const pk = partyPicker(S, async party => { if (party.id === id) return toast('यही खाता है — दूसरा चुनें'); if (!confirm(`${id} की सारी एंट्री ${party.id} · ${party.name} में चली जाएँगी। ठीक है?`)) return; try { await api('rjPartyFix', { id, mode: 'merge', into: party.id }); toast('✔ मिला दिया'); await meta(true); routes.rjdash({ month }); } catch (e) { toast(e.message, 5000); } }, { label: 'किस पुराने खाते में मिलाना है', noNew: true });
    $('pkWrap').innerHTML = pk.html; pk.bind();
  });
};

// ═════════════ ⚙️ SETTINGS (admin) ═════════════
routes.rjset = async function () {
  if (!can('rojmelAdmin')) return go('rojmel');
  await meta(true); const s = SET();
  const list = a => (a || []).join(', ');
  $app.innerHTML = `<h2>⚙️ रोजमेल सेटिंग</h2>
    <div class="card"><h3 style="margin-top:0">आज के डिफ़ॉल्ट रेट</h3>
      <div class="row">${(META.items || []).map(i => `<div><label>${esc(i)}</label><input data-rate="${esc(i)}" type="number" value="${s.rates[i] || ''}"></div>`).join('')}</div>
      <div class="small muted">पार्टी चुनने पर उसका पिछला रेट अपने-आप आएगा; न हो तो यह।</div></div>
    <div class="card"><label>मद (कॉमा से अलग)</label><input id="heads" value="${esc(list(s.heads))}">
      <label>"किसने" वाले नाम</label><input id="who" value="${esc(list(s.who))}">
      <label>गाड़ी / मशीन नंबर</label><input id="veh" value="${esc(list(s.vehicles))}">
      <label>बड़ी रकम (इससे ऊपर दो बार पूछे) ₹</label><input id="big" type="number" value="${s.bigAmt}">
      <label>ऐप से एंट्री किस तारीख से</label><input id="start" type="date" value="${s.start || ''}">
      <div class="small muted">शीट में आख़िरी चढ़ा दिन: ${dmy(META.lastSheetDay) || '—'} — उससे पहले के दिनों में ऐप एंट्री नहीं लेगा।</div>
      <label>PDF और कौन-कौन से ईमेल पर जाए (कॉमा से)</label><input id="mail" value="${esc(s.mailTo || '')}" placeholder="जैसे: choudhary@gmail.com"></div>
    <button class="btn block" id="sv">✔ सेव</button>`;
  $('sv').onclick = async e => {
    const rates = {}; $app.querySelectorAll('[data-rate]').forEach(i => rates[i.dataset.rate] = num(i.value));
    const sp = id => val(id).split(/[,،]/).map(x => x.trim()).filter(Boolean);
    const b = e.target; busy(b, true, 'सेव…');
    try { await api('rjSettings', { set: { rates, heads: sp('heads'), who: sp('who'), vehicles: sp('veh'), bigAmt: num(val('big')), start: val('start'), mailTo: val('mail') } }); await meta(true); toast('✔ सेव'); go('rojmel'); }
    catch (err) { toast(err.message, 5000); busy(b, false); }
  };
};

// ═════════════ HOME integration ═════════════
const prevHome = routes.home;
routes.home = async function (p) {
  const u = me();
  if (u.role === 'ROJMEL') return routes.rojmel(p || {});        // देवराज: सिर्फ़ रोजमेल
  await prevHome(p);
  if (!can('rojmel') && !can('rojmelView')) return;
  const tiles = document.querySelector('.tiles'); if (!tiles || tiles.querySelector('[href="#rojmel"]')) return;
  tiles.insertAdjacentHTML('afterbegin', `<a class="tile gold" href="#rojmel"><span class="ic">📒</span>रोजमेल<small>चौधरी जी का रोज़ का नकद हिसाब</small></a>`);
};
// देवराज को बाकी मॉड्यूल न दिखें
window.addEventListener('hashchange', () => { const u = me(); if (u.role !== 'ROJMEL') return; const h = location.hash.replace(/^#\/?/, '').split('?')[0]; if (h && !/^(rojmel|rjparty|rjexp|rjbuy|rjclose|profile)$/.test(h)) location.hash = 'rojmel'; });
})();
