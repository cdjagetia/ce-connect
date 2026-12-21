/* CE Connect — 📔 Site module (साइट डायरी · काम · कागज़ · ई-वे बिल · टैंकर · बारूद · स्टोर · ख़र्च · हैंडओवर · कंट्रोल रूम · रिपोर्ट · सेटिंग)
   Plugs into app.js via window.CE — app.js / labour.js are not edited. System by P Jagetia & Associates · v1 */
(function () {
'use strict';
const CE = window.CE; if (!CE) return;
const { api, routes, esc, inr, fmtDate, fmtDT, can, toast, spinner, go, render, Q, refreshQueueBar, openFile, store, CFG } = CE;
const $app = document.getElementById('app');
const $ = id => document.getElementById(id);
const val = id => { const el = $(id); return el ? String(el.value).trim() : ''; };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const month0 = () => today().slice(0, 7);
const n2 = x => (Math.round((Number(x) || 0) * 100) / 100).toLocaleString('en-IN');
const cid = () => 'C' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const me = () => CE.state.user || {};

// ── styles (fonts come from style.css: Tiro Devanagari Hindi + Noto Serif Devanagari)
const css = `
.stabs{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px;margin:0 -2px 6px;scrollbar-width:none}.stabs::-webkit-scrollbar{display:none}
.stabs a,.stabs span{flex:none;text-decoration:none;font:700 13.5px var(--font);padding:8px 14px;border-radius:30px;background:#fff;border:1px solid var(--line);color:var(--navy);cursor:pointer}
.stabs .on{background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;border-color:var(--navy)}
.agrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
.agrid a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-decoration:none;background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 6px;font:700 13.5px var(--font);color:var(--navy);text-align:center;box-shadow:var(--shadow-sm);min-height:86px}
.agrid a .ic{font-size:26px}.agrid a.gold{background:linear-gradient(135deg,#FFF9EC,#FCEFD0);border-color:#EED9A5}.agrid a.done{background:#F0FDF4;border-color:#BBF7D0}
.dchips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.dchips span{font:700 12px var(--font);padding:5px 10px;border-radius:20px;border:1px solid var(--line);background:#fff}
.dchips .ok{background:#DCFCE7;border-color:#86EFAC;color:#047857}.dchips .no{background:#FEE2E2;border-color:#FCA5A5;color:#B91C1C}
.flag{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:12px;background:#FEF2F2;border:1px solid #FECACA;margin:6px 0;font-size:14px}.flag.w{background:#FFFBEB;border-color:#FDE68A}
.pbox{border:1.5px dashed #CBD5E1;border-radius:16px;padding:10px;background:#FAFBFD;margin:6px 0}
.pbtns{display:flex;gap:8px;flex-wrap:wrap}.pbtns button{flex:1 1 130px}
.pthumbs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.pthumbs:empty{display:none}
.pthumbs figure{margin:0;position:relative;border-radius:12px;overflow:hidden;background:#E2E8F0;aspect-ratio:3/4}.pthumbs img{width:100%;height:100%;object-fit:cover}
.pthumbs .x{position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(220,38,38,.9);color:#fff;font:700 14px var(--num);cursor:pointer}
.pthumbs .r{position:absolute;top:4px;left:4px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(11,31,58,.85);color:#fff;font:700 13px var(--num);cursor:pointer}
.pthumbs figcaption{position:absolute;left:0;right:0;bottom:0;font:700 10px var(--font);padding:3px;text-align:center;color:#fff;background:rgba(11,31,58,.72)}
.pthumbs figcaption.g{background:rgba(234,179,8,.92);color:#422006}
.phint{font-size:12px;color:var(--muted);margin-top:6px}
.seg{display:flex;gap:6px;flex-wrap:wrap}.seg span{flex:1 1 auto;text-align:center;padding:10px 8px;border:1.5px solid var(--line);border-radius:12px;font-weight:700;cursor:pointer;background:#fff;font-size:14px}.seg span.on{border-color:var(--navy);background:var(--navy);color:#fff}
.scard{border-left:5px solid var(--line)}.scard.RED{border-left-color:var(--red)}.scard.AMBER{border-left-color:var(--amber)}.scard.GREEN{border-left-color:var(--green)}
.mini{font-size:12.5px;color:var(--muted)}.n{text-align:right}.right{text-align:right}
.ewbst{display:inline-block;font:700 11.5px var(--font);padding:3px 9px;border-radius:20px}.ewbst.REQUESTED{background:#FEF3C7;color:#92400E}.ewbst.READY{background:#DBEAFE;color:#1D4ED8}.ewbst.GENERATED{background:#E0E7FF;color:#3730A3}.ewbst.ARRIVED{background:#DCFCE7;color:#047857}.ewbst.CANCELLED{background:#F1F5F9;color:#64748B}
.ent{display:flex;gap:10px;align-items:flex-start;padding:10px 2px;border-bottom:1px solid var(--line)}.ent:last-child{border-bottom:0}.ent .ic{font-size:20px;flex:none}.ent .main{flex:1;min-width:0}.ent .del{flex:none;border:0;background:none;color:var(--red);font-size:18px;cursor:pointer}
.lockbar{background:#F1F5F9;border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-weight:700;color:#334155;margin:8px 0}
@media print{.stabs,.noprint,.agrid{display:none!important}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

// ── meta (cached 2 min, works offline from last copy)
let META = store.get('siteMeta', null);
async function meta(force) {
  if (META && !force && META._at && Date.now() - META._at < 120000) return META;
  try { META = await api('siteMeta'); META._at = Date.now(); store.set('siteMeta', META); } catch (e) { if (!META || e.message === 'AUTH') throw e; }
  return META;
}
const siteName = c => { const s = (META && (META.allSites || META.sites) || []).find(x => x.code === c) || (META && META.sites || []).find(x => x.code === c); return s ? s.name : c || ''; };
const partyName = c => { const p = (META && META.parties || []).find(x => x.code === c); return p ? p.name : c || ''; };
const unitName = c => { const u = (META && META.units || []).find(x => x[0] === c); return u ? u[1] : c || ''; };
const curSite = p => p.site || store.get('siteCur', '') || ((META && META.sites[0]) || {}).code || '';
const backTo = (site, date) => `site?site=${encodeURIComponent(site)}&date=${date}`;

// ── offline-aware send (same queue as rest of the app)
async function send(action, payload, okFn) {
  payload.clientId = payload.clientId || cid();
  try {
    if (!navigator.onLine) throw new TypeError('offline');
    const r = await api(action, payload); okFn(r, false);
  } catch (e) {
    if (e instanceof TypeError || !navigator.onLine) { await Q.add({ action, payload, at: Date.now() }); refreshQueueBar(); okFn({}, true); }
    else { toast(e.message, 5000); throw e; }
  }
}
function busy(btn, on, txt) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.t = btn.textContent; btn.textContent = txt || 'भेज रहे हैं…'; } else if (btn.dataset.t) btn.textContent = btn.dataset.t; }

// ── GPS
function gps() {
  return new Promise(res => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) }), () => res(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
}
let GPS = null; gps().then(p => GPS = p);

// ═════════════════ PHOTO / DOCUMENT CAPTURE ═════════════════
// mode 'live'  → only camera, watermark (site · time · GPS), fresh photo only
// mode 'gallery' → camera + gallery (+ PDF when doc)
// doc:true → auto-cut background, straighten contrast, combined into one PDF; original kept separately
function loadImg(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); }
function fileUrl(f) { return URL.createObjectURL(f); }
async function watermark(file, label) {
  const img = await loadImg(fileUrl(file));
  let w = img.width, h = img.height; const max = 1280;
  if (w >= h && w > max) { h = Math.round(h * max / w); w = max; } else if (h > max) { w = Math.round(w * max / h); h = max; }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
  const bar = Math.max(32, Math.round(w * 0.05)); x.fillStyle = 'rgba(11,31,58,.82)'; x.fillRect(0, h - bar, w, bar);
  x.fillStyle = '#E6C674'; x.font = '700 ' + Math.round(bar * 0.34) + 'px "Noto Serif Devanagari", serif';
  x.fillText('CE SITE · ' + label, 10, h - Math.round(bar * 0.56));
  x.fillStyle = '#fff'; x.font = '500 ' + Math.round(bar * 0.27) + 'px sans-serif';
  x.fillText(new Date().toLocaleString('en-IN') + (GPS ? ' · ' + GPS.lat.toFixed(5) + ', ' + GPS.lng.toFixed(5) : ' · NO GPS'), 10, h - Math.round(bar * 0.16));
  URL.revokeObjectURL(img.src); return c.toDataURL('image/jpeg', 0.72);
}
async function shrink(file, max, q) {
  const img = await loadImg(fileUrl(file)); let w = img.width, h = img.height; max = max || 1400;
  const s = Math.min(1, max / Math.max(w, h)); w = Math.round(w * s); h = Math.round(h * s);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(img.src); return c.toDataURL('image/jpeg', q || 0.75);
}
// auto document cleanup: find paper against background → crop → auto-levels
async function scanDoc(file) {
  const img = await loadImg(fileUrl(file));
  const W = img.width, H = img.height;
  const sw = 180, sh = Math.max(1, Math.round(H * sw / W));
  const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh; const sx = sc.getContext('2d'); sx.drawImage(img, 0, 0, sw, sh);
  const px = sx.getImageData(0, 0, sw, sh).data, g = new Float32Array(sw * sh);
  for (let i = 0; i < sw * sh; i++) g[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
  const bw = Math.max(2, Math.round(sw * 0.04)), bh = Math.max(2, Math.round(sh * 0.04));
  let bs = 0, bq = 0, bn = 0, cs = 0, cn = 0;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const v = g[y * sw + x];
    if (x < bw || x >= sw - bw || y < bh || y >= sh - bh) { bs += v; bq += v * v; bn++; }
    if (x > sw * 0.3 && x < sw * 0.7 && y > sh * 0.3 && y < sh * 0.7) { cs += v; cn++; } }
  const bm = bs / bn, bsd = Math.sqrt(Math.max(0, bq / bn - bm * bm)), cm = cs / cn, thr = Math.max(22, bsd * 2.2), bright = cm > bm;
  const isPaper = v => bright ? v > bm + thr : Math.abs(v - bm) > thr;
  const rowOk = [], colOk = [];
  for (let y = 0; y < sh; y++) { let n = 0; for (let x = 0; x < sw; x++) if (isPaper(g[y * sw + x])) n++; rowOk.push(n / sw > 0.22); }
  for (let x = 0; x < sw; x++) { let n = 0; for (let y = 0; y < sh; y++) if (isPaper(g[y * sw + x])) n++; colOk.push(n / sh > 0.22); }
  const run = a => { let best = [0, a.length - 1, 0], s = -1; for (let i = 0; i <= a.length; i++) { if (i < a.length && a[i]) { if (s < 0) s = i; } else if (s >= 0) { if (i - s > best[2]) best = [s, i - 1, i - s]; s = -1; } } return best; };
  const [y0, y1] = run(rowOk), [x0, x1] = run(colOk);
  let cx = 0, cy = 0, cw = W, ch = H;
  const area = ((x1 - x0 + 1) * (y1 - y0 + 1)) / (sw * sh);
  if (area > 0.18 && area < 0.97) { const pad = 0.012; cx = Math.max(0, (x0 / sw - pad) * W); cy = Math.max(0, (y0 / sh - pad) * H); cw = Math.min(W - cx, ((x1 - x0 + 1) / sw + 2 * pad) * W); ch = Math.min(H - cy, ((y1 - y0 + 1) / sh + 2 * pad) * H); }
  const max = 1700, s = Math.min(1, max / Math.max(cw, ch)), ow = Math.round(cw * s), oh = Math.round(ch * s);
  const c = document.createElement('canvas'); c.width = ow; c.height = oh; const x = c.getContext('2d'); x.drawImage(img, cx, cy, cw, ch, 0, 0, ow, oh);
  const id = x.getImageData(0, 0, ow, oh), d = id.data, hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) hist[Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])]++;
  const tot = ow * oh; let lo = 0, hi = 255, acc = 0; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc > tot * 0.02) { lo = i; break; } } acc = 0; for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc > tot * 0.04) { hi = i; break; } }
  const span = Math.max(40, hi - lo), lut = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) lut[i] = Math.pow(Math.min(1, Math.max(0, (i - lo) / span)), 0.9) * 255;
  for (let i = 0; i < d.length; i += 4) { d[i] = lut[d[i]]; d[i + 1] = lut[d[i + 1]]; d[i + 2] = lut[d[i + 2]]; }
  x.putImageData(id, 0, 0);
  URL.revokeObjectURL(img.src);
  return { clean: c.toDataURL('image/jpeg', 0.82), orig: await shrink(file, 1600, 0.78), cropped: cw < W * 0.97 || ch < H * 0.97 };
}
async function rotate(dataUrl) {
  const img = await loadImg(dataUrl); const c = document.createElement('canvas'); c.width = img.height; c.height = img.width;
  const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2); x.rotate(Math.PI / 2); x.drawImage(img, -img.width / 2, -img.height / 2); return c.toDataURL('image/jpeg', 0.85);
}
let jsPdfP = null;
function loadJsPdf() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  if (!jsPdfP) jsPdfP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = './lib/jspdf.umd.min.js'; s.onload = () => ok(window.jspdf); s.onerror = () => { jsPdfP = null; no(new Error('PDF मॉड्यूल लोड नहीं हुआ — ऐप एक बार नेटवर्क में खोलें')); }; document.head.appendChild(s); });
  return jsPdfP;
}
async function makePdf(pages) {
  const { jsPDF } = await loadJsPdf();
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (let i = 0; i < pages.length; i++) {
    const img = await loadImg(pages[i]); if (i) pdf.addPage();
    const m = 6, pw = 210 - 2 * m, ph = 297 - 2 * m, r = Math.min(pw / img.width, ph / img.height), w = img.width * r, h = img.height * r;
    pdf.addImage(pages[i], 'JPEG', (210 - w) / 2, (297 - h) / 2, w, h);
  }
  return pdf.output('datauristring');
}
function readAsDataUrl(file) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); }); }

// photo box: holder[key] = [{data, orig, source, pdf}]
function photoBox(key, label, opts) {
  opts = opts || {};
  const mode = opts.mode || ((META && META.photoModes && META.photoModes[opts.modeKey || key]) || 'gallery');
  const live = mode === 'live';
  return `<div class="pbox" id="pb_${key}">
    <div class="pbtns"><button type="button" class="btn sm ${live ? 'alt' : 'ghost'}" data-cam="${key}">📷 ${esc(opts.camText || 'कैमरा से फ़ोटो')}</button>${live ? '' : `<button type="button" class="btn sm ghost" data-gal="${key}">🖼️ गैलरी${opts.doc ? ' / PDF' : ''}</button>`}</div>
    <input type="file" id="pc_${key}" accept="image/*" capture="environment" hidden>
    ${live ? '' : `<input type="file" id="pg_${key}" accept="image/*${opts.doc ? ',application/pdf' : ''}" ${opts.multi === false ? '' : 'multiple'} hidden>`}
    <div class="pthumbs" id="pt_${key}"></div>
    <div class="phint">${live ? '🔒 सिर्फ़ लाइव कैमरा — फ़ोटो पर समय + लोकेशन छपेगी' : opts.doc ? '📄 कागज़ अपने-आप कटकर साफ़ होगा और PDF बनेगी · गैलरी की फ़ोटो पर "गैलरी" टैग लगेगा' : '📷 कैमरा या गैलरी — गैलरी की फ़ोटो पर "गैलरी" टैग लगेगा'}${label ? ' · ' + esc(label) : ''}</div></div>`;
}
function bindPhotoBox(key, holder, opts) {
  opts = opts || {}; holder[key] = holder[key] || [];
  const mode = opts.mode || ((META && META.photoModes && META.photoModes[opts.modeKey || key]) || 'gallery');
  const thumbs = () => {
    $('pt_' + key).innerHTML = holder[key].map((p, i) => `<figure>${p.pdf ? '<div style="display:grid;place-items:center;height:100%;font-size:34px">📄</div>' : `<img src="${p.data}">`}<button type="button" class="x" data-i="${i}">×</button>${opts.doc && !p.pdf ? `<button type="button" class="r" data-i="${i}">⟳</button>` : ''}<figcaption class="${p.source === 'gallery' ? 'g' : ''}">${p.pdf ? 'PDF' : (p.source === 'gallery' ? 'गैलरी' : 'कैमरा') + (opts.doc ? ' · ' + (i + 1) : '')}</figcaption></figure>`).join('');
    $('pt_' + key).querySelectorAll('.x').forEach(b => b.onclick = () => { holder[key].splice(+b.dataset.i, 1); thumbs(); });
    $('pt_' + key).querySelectorAll('.r').forEach(b => b.onclick = async () => { const p = holder[key][+b.dataset.i]; p.data = await rotate(p.data); thumbs(); });
  };
  const take = async (files, source) => {
    for (const f of files) {
      if (opts.max && holder[key].length >= opts.max) { toast('ज़्यादा से ज़्यादा ' + opts.max + ' फ़ोटो'); break; }
      try {
        if (f.type === 'application/pdf') { if (!opts.doc) { toast('यहाँ सिर्फ़ फ़ोटो'); continue; } holder[key].push({ pdf: await readAsDataUrl(f), source: 'pdf', name: f.name }); continue; }
        if (source === 'camera' && mode === 'live' && f.lastModified && Date.now() - f.lastModified > 3 * 60 * 1000) { toast('⚠️ पुरानी फ़ोटो नहीं चलेगी — अभी कैमरा से नई फ़ोटो लें', 4500); continue; }
        if (opts.doc) { toast('कागज़ साफ़ किया जा रहा है…', 1500); const r = await scanDoc(f); holder[key].push({ data: r.clean, orig: r.orig, source }); }
        else if (mode === 'live' || source === 'camera') holder[key].push({ data: await watermark(f, (opts.label ? opts.label() : '') || key), source });
        else holder[key].push({ data: await shrink(f, 1280, 0.72), source });
      } catch (e) { toast('फ़ोटो नहीं ली जा सकी'); }
    }
    thumbs(); opts.onChange && opts.onChange();
  };
  const pc = $('pc_' + key), pg = $('pg_' + key);
  document.querySelector(`[data-cam="${key}"]`).onclick = () => pc.click();
  pc.onchange = e => { const f = [...e.target.files]; e.target.value = ''; take(f, 'camera'); };
  if (pg) { document.querySelector(`[data-gal="${key}"]`).onclick = () => pg.click(); pg.onchange = e => { const f = [...e.target.files]; e.target.value = ''; take(f, 'gallery'); }; }
  thumbs();
}
async function docPayload(list) {   // → {pdf, originals, pages, source}
  if (!list.length) return null;
  const pdfs = list.filter(p => p.pdf);
  if (pdfs.length && list.length === 1) return { pdf: pdfs[0].pdf, originals: [], pages: 1, source: 'pdf' };
  const imgs = list.filter(p => !p.pdf);
  if (!imgs.length) return { pdf: pdfs[0].pdf, originals: [], pages: 1, source: 'pdf' };
  const pdf = await makePdf(imgs.map(p => p.data));
  return { pdf, originals: imgs.map(p => p.orig || p.data), pages: imgs.length, source: imgs.some(p => p.source === 'gallery') ? 'gallery' : 'camera' };
}

// ── small UI helpers
function seg(id, items, sel) { return `<div class="seg" id="${id}">${items.map(x => `<span data-v="${esc(x[0])}" class="${x[0] === sel ? 'on' : ''}">${esc(x[1])}</span>`).join('')}</div>`; }
function bindSeg(id, cb) { const el = $(id); el.querySelectorAll('span').forEach(s => s.onclick = () => { el.querySelectorAll('span').forEach(x => x.classList.remove('on')); s.classList.add('on'); el.dataset.v = s.dataset.v; cb && cb(s.dataset.v); }); const on = el.querySelector('.on'); el.dataset.v = on ? on.dataset.v : ''; }
function vehOptions(site, sel) {
  const vs = (META.vehicles || []).filter(v => !site || v.site === site || !v.site);
  return `<datalist id="vehList">${vs.map(v => `<option value="${esc(v.no)}">${esc(v.type || '')}</option>`).join('')}</datalist>`;
}
function siteHeader(title, site, date) { return `<div class="row" style="align-items:center;margin-bottom:6px"><h2 style="margin:0;flex:1">${title}</h2><a class="btn sm ghost" href="#${backTo(site, date)}" style="flex:0 0 auto">‹ डायरी</a></div><div class="mini" style="margin-bottom:8px">📍 ${esc(siteName(site))} · 📅 ${fmtDate(date)}</div>`; }
function csv(name, head, rows) {
  const q = v => { const s = String(v === undefined || v === null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const txt = '﻿' + [head].concat(rows).map(r => r.map(q).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' })); a.download = name + '.csv'; document.body.appendChild(a); a.click(); a.remove();
}
function letterhead(title) { return `<div class="print-only lh"><div><b>Choudhary Enterprises</b><div class="small muted">${esc(title)}</div></div><div class="small">${new Date().toLocaleString('en-IN')}<br>System by ${esc(CFG.FIRM_NAME || 'P Jagetia & Associates')}</div></div>`; }
function needSitePick(sites) { return !sites.length ? '<div class="card center muted">आपके नाम कोई साइट नहीं है — ऑफिस से साइट जुड़वाएँ।</div>' : ''; }

// ═════════════════ 📔 SITE DIARY ═════════════════
routes.site = async function (p) {
  if (!can('siteEntry') && !can('siteView')) return go('home');
  spinner(); await meta();
  const sites = META.sites.filter(s => s.status !== 'HOLD' || can('siteView'));
  if (!sites.length) { $app.innerHTML = '<h2>📔 साइट डायरी</h2>' + needSitePick(sites); return; }
  const site = sites.some(s => s.code === curSite(p)) ? curSite(p) : sites[0].code, date = p.date || today();
  store.set('siteCur', site);
  const d = await api('siteDay', { site, date });
  const isToday = date === today(), canEdit = can('siteEntry') && !d.locked;
  const ent = (ic, main, sub, id, by) => `<div class="ent"><span class="ic">${ic}</span><div class="main"><div><b>${main}</b></div><div class="mini">${sub}</div></div>${canEdit && id && (by === me().name || can('siteAdmin')) ? `<button class="del" data-del="${id}" title="हटाएँ">🗑</button>` : ''}</div>`;
  const tkName = { IN: 'टैंकर में आया', OUT: 'गाड़ी में डाला', DIP: 'डिप रीडिंग' };
  const qs = `site=${encodeURIComponent(site)}&date=${date}`;
  const doneTypes = d.docs.map(x => x.type);
  $app.innerHTML = `
    <h2>📔 साइट डायरी</h2>
    ${sites.length > 1 ? `<div class="stabs">${sites.map(s => `<a class="${s.code === site ? 'on' : ''}" href="#site?site=${encodeURIComponent(s.code)}&date=${date}">${esc(s.name)}${s.status === 'HOLD' ? ' (होल्ड)' : ''}</a>`).join('')}</div>` : `<div class="mini" style="margin-bottom:6px">📍 ${esc(d.site.name)}</div>`}
    <div class="row" style="gap:8px;margin-bottom:6px"><input type="date" id="dDate" value="${date}" max="${today()}" style="flex:1"><button class="btn sm ghost" id="dToday" style="flex:0 0 auto">आज</button></div>
    ${d.locked ? '<div class="lockbar">🔒 यह महीना बंद है — सिर्फ़ देख सकते हैं</div>' : ''}
    ${d.closed ? `<div class="health ok"><span class="dot"></span>✅ दिन बंद किया — ${esc(d.closed.byName)} · ${fmtDT(d.closed.ts)}${d.closed.missing ? '<div class="small">बाक़ी कागज़: ' + esc(d.closed.missing) + '</div>' : ''}</div>` : ''}
    <div class="card">
      <div class="sec">आज की स्थिति</div>
      <div class="sumrow" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">
        <span class="pill">👷 हाज़िर ${d.att.present}/${d.att.total}</span><span class="pill">⛏️ काम ${d.work.length}</span><span class="pill">📄 कागज़ ${d.docs.length}</span>
        <span class="pill">⛽ पंप ${n2(d.fuel.reduce((a, f) => a + f.litres, 0))} L</span>${d.site.tankerL || d.tank.length ? `<span class="pill">🛢️ टैंकर ${n2(d.tankBook)} L</span>` : ''}${d.cash !== null ? `<span class="pill">💵 साइट नक़द ${inr(d.cash)}${d.cash < 0 ? ' (−)' : ''}</span>` : ''}
      </div>
      ${d.required.length ? `<div class="mini">ज़रूरी कागज़ (काम वाले दिन):</div><div class="dchips">${d.required.map(r => `<span class="${r.done ? 'ok' : 'no'}">${r.done ? '✔' : '✖'} ${esc(r.name)}</span>`).join('')}</div>` : ''}
      ${Object.keys(d.exploStock || {}).length ? `<div class="mini" style="margin-top:6px">💥 बारूद स्टॉक: ${Object.keys(d.exploStock).map(k => esc(k) + ' <b>' + n2(d.exploStock[k]) + '</b>').join(' · ')}</div>` : ''}
      ${d.flags.map(f => `<div class="flag ${f.red ? '' : 'w'}">${f.red ? '🔴' : '🟠'} <div><b>${esc(f.label)}</b>${f.text ? '<div class="mini">' + esc(f.text) + '</div>' : ''}</div></div>`).join('')}
    </div>
    ${canEdit ? `<div class="agrid">
      <a href="#sitework?${qs}" class="gold"><span class="ic">⛏️</span>काम / उत्पादन</a>
      <a href="#sitedoc?${qs}" class="${d.required.length && d.required.every(r => r.done) ? 'done' : ''}"><span class="ic">📄</span>कागज़ लगाएँ</a>
      <a href="#sitetank?${qs}"><span class="ic">🛢️</span>डीज़ल टैंकर</a>
      <a href="#siteexplo?${qs}"><span class="ic">💥</span>बारूद</a>
      <a href="#sitestore?${qs}"><span class="ic">🔩</span>स्टोर / बिट</a>
      <a href="#sitecash?${qs}"><span class="ic">💸</span>साइट ख़र्च</a>
      <a href="#sitenowork?${qs}"><span class="ic">🌧️</span>काम नहीं हुआ</a>
      ${can('fuelEntry') ? `<a href="#fuel"><span class="ic">⛽</span>पंप डीज़ल</a>` : `<a href="#ewbnew?from=${encodeURIComponent(site)}"><span class="ic">🚛</span>ई-वे बिल</a>`}
      <a href="#handover?site=${encodeURIComponent(site)}"><span class="ic">🔄</span>हैंडओवर</a>
    </div>
    ${!d.closed ? `<button class="btn block ${isToday ? 'alt' : ''}" id="dClose">✅ आज का दिन बंद करें</button>` : ''}` : ''}
    <h3>⛏️ काम / उत्पादन</h3><div class="card">${d.work.map(w => ent('⛏️', `${esc(w.work)} · ${n2(w.qty)} ${esc(w.unitName)}`, `${esc(w.partyName)}${w.vehicle ? ' · 🚜 ' + esc(w.vehicle) : ''}${w.trips ? ' · ' + esc(w.trips) + ' ट्रिप' : ''}${w.meterStart !== '' ? ' · मीटर ' + esc(w.meterStart) + '→' + esc(w.meterEnd) : ''} · ${esc(w.byName)} ${fmtDT(w.ts).slice(11)}${w.photos ? ' · 📷' + w.photos.split(',').length : ' · ⚠️ फ़ोटो नहीं'}`, w.id, w.byName)).join('') || '<div class="mini">अभी कोई एंट्री नहीं</div>'}</div>
    <h3>📄 कागज़</h3><div class="card">${d.docs.map(x => `<div class="ent"><span class="ic">📄</span><div class="main"><div><b>${esc(x.typeName)}</b> ${x.ref ? '· ' + esc(x.ref) : ''}</div><div class="mini">${x.pages} पेज · ${x.source === 'gallery' ? '🟡 गैलरी' : x.source === 'pdf' ? 'PDF' : '📷 कैमरा'} · ${esc(x.byName)} ${fmtDT(x.ts).slice(11)}</div></div><button class="btn sm ghost" data-open="${esc(x.fileId)}" style="flex:none">खोलें</button></div>`).join('') || '<div class="mini">अभी कोई कागज़ नहीं</div>'}</div>
    ${d.tank.length ? `<h3>🛢️ टैंकर</h3><div class="card">${d.tank.map(x => ent('🛢️', `${tkName[x.type] || x.type} · ${n2(x.litres)} L`, `${x.vehicle ? '🚜 ' + esc(x.vehicle) + ' · ' : ''}${x.meter ? 'मीटर ' + esc(x.meter) + ' · ' : ''}${x.supplier ? esc(x.supplier) + ' · ' : ''}${esc(x.byName)}`, x.id, x.byName)).join('')}</div>` : ''}
    ${d.explo.length ? `<h3>💥 बारूद</h3><div class="card">${d.explo.map(x => ent('💥', `${x.type === 'IN' ? 'आया' : 'इस्तेमाल'} · ${esc(x.item)} · ${n2(x.qty)} ${esc(x.unit)}`, `${x.holes ? esc(x.holes) + ' होल · ' : ''}${esc(x.byName)}`, x.id, x.byName)).join('')}</div>` : ''}
    ${d.store.length ? `<h3>🔩 स्टोर</h3><div class="card">${d.store.map(x => ent('🔩', `${x.type === 'FIT' ? 'लगाया' : 'आया'} · ${esc(x.item)} · ${n2(x.qty)} ${esc(x.unit)}`, `${x.vehicle ? '🚜 ' + esc(x.vehicle) + ' · ' : ''}${x.tagNo ? 'टैग ' + esc(x.tagNo) + ' · ' : ''}${esc(x.byName)}`, x.id, x.byName)).join('')}</div>` : ''}
    ${d.cash.length ? `<h3>💸 ख़र्च / नक़द</h3><div class="card">${d.cash.map(x => ent(x.type === 'CASH_IN' ? '💵' : '💸', `${x.type === 'CASH_IN' ? 'नक़द मिला' : esc(x.head)} · ${inr(x.amount)}`, `${x.payee ? esc(x.payee) + ' · ' : ''}${{ PENDING: '⏳ मंज़ूरी बाक़ी', APPROVED: '✅ मंज़ूर', REJECTED: '❌ नामंज़ूर' }[x.status] || ''} · ${esc(x.byName)}`, x.id, x.byName)).join('')}</div>` : ''}
    ${d.nowork.length ? `<h3>🌧️ काम नहीं हुआ</h3><div class="card">${d.nowork.map(x => ent('🌧️', esc(x.reasonName), `${x.vehicle ? '🚜 ' + esc(x.vehicle) + ' · ' : ''}${esc(x.note)} · ${esc(x.byName)}`, x.id, x.byName)).join('')}</div>` : ''}
    <div class="foot">System by <b>${esc(CFG.FIRM_NAME)}</b></div>`;
  $('dDate').onchange = () => go(`site?site=${encodeURIComponent(site)}&date=${$('dDate').value}`);
  $('dToday').onclick = () => go(`site?site=${encodeURIComponent(site)}&date=${today()}`);
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openFile(b.dataset.open, 'open'));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!confirm('यह एंट्री हटाएँ?')) return; try { await api('siteDelete', { id: b.dataset.del }); toast('हटा दी'); render(); } catch (e) { toast(e.message, 5000); } });
  const cl = $('dClose'); if (cl) cl.onclick = async () => {
    const miss = d.required.filter(r => !r.done).map(r => r.name);
    if (miss.length && d.work.length && !confirm('ये कागज़ अभी नहीं लगे:\n• ' + miss.join('\n• ') + '\n\nफिर भी दिन बंद करें? (ऑफिस को रिमाइंडर जाएगा)')) return;
    busy(cl, true); try { await api('siteCloseDay', { site, date }); toast('✅ दिन बंद हुआ'); render(); } catch (e) { busy(cl, false); toast(e.message); }
  };
};

// ═════════════════ ⛏️ WORK / PRODUCTION ═════════════════
routes.sitework = async function (p) {
  await meta(); const site = curSite(p), date = p.date || today(), s = META.sites.find(x => x.code === site) || {};
  const H = {};
  const works = [...new Set(META.rates.filter(r => (!r.site || r.site === site)).map(r => r.work).concat(META.works))];
  $app.innerHTML = siteHeader('⛏️ काम / उत्पादन', site, date) + `
    <div class="card">
      <label>पार्टी</label><select id="wParty">${META.parties.filter(x => x.active !== 'N').map(x => `<option value="${esc(x.code)}" ${x.code === s.party ? 'selected' : ''}>${esc(x.name)}${x.billing === 'CASH' ? ' (नक़द)' : ''}</option>`).join('')}</select>
      <label>काम</label><select id="wWork"><option value="">— काम चुनें —</option>${works.map(w => `<option>${esc(w)}</option>`).join('')}</select>
      <label>इकाई (माप)</label><select id="wUnit">${META.units.map(u => `<option value="${u[0]}">${esc(u[1])}</option>`).join('')}</select>
      <div class="mini" id="wUnitHint"></div>
      <div class="row" style="gap:10px"><div style="flex:1"><label>मात्रा</label><input id="wQty" type="number" inputmode="decimal" step="any" placeholder="जैसे 820"></div><div style="flex:1"><label>ट्रिप (अगर हो)</label><input id="wTrips" type="number" inputmode="numeric" placeholder="जैसे 41"></div></div>
      <label>गाड़ी / मशीन</label><input id="wVeh" list="vehList" placeholder="नंबर चुनें या लिखें" autocomplete="off">${vehOptions(site)}
      <div id="wMeterBox" hidden><div class="row" style="gap:10px"><div style="flex:1"><label>मीटर शुरू</label><input id="wMs" type="number" inputmode="decimal" step="any"></div><div style="flex:1"><label>मीटर बंद</label><input id="wMe" type="number" inputmode="decimal" step="any"></div></div><div class="mini">घंटे अपने-आप निकलेंगे (बंद − शुरू)</div></div>
      <label>काम की फ़ोटो (मशीन/माल/जगह)</label>${photoBox('work', '', { modeKey: 'work' })}
      <label>नोट</label><input id="wNote" placeholder="जैसे बेंच नंबर, माल का प्रकार">
      <div style="height:12px"></div><button class="btn block alt" id="wGo">✅ सेव करें</button>
    </div>`;
  bindPhotoBox('work', H, { modeKey: 'work', max: 4, label: () => siteName(site) + ' · ' + (val('wVeh') || val('wWork')) });
  const syncUnit = () => {
    const r = META.rates.filter(x => x.party === val('wParty') && x.work === val('wWork') && (!x.site || x.site === site));
    if (r.length) $('wUnit').value = r.sort((a, b) => (b.site ? 1 : 0) - (a.site ? 1 : 0))[0].unit;
    const u = val('wUnit'); $('wMeterBox').hidden = !(u === 'HR' || u === 'SHIFT');
    const conv = META.conv[u]; $('wUnitHint').textContent = conv ? 'बदलाव: ' + Object.keys(conv).map(k => '1 ' + unitName(u) + ' = ' + conv[k] + ' ' + unitName(k)).join(' · ') : '';
  };
  ['wParty', 'wWork', 'wUnit'].forEach(id => $(id).onchange = syncUnit); syncUnit();
  const fillQty = () => { if (val('wUnit') === 'HR' && val('wMs') && val('wMe')) $('wQty').value = Math.max(0, Math.round((+val('wMe') - +val('wMs')) * 100) / 100); };
  $('wMs').oninput = fillQty; $('wMe').oninput = fillQty;
  $('wGo').onclick = async () => {
    if (!val('wWork')) return toast('काम चुनें'); if (!(+val('wQty') > 0)) return toast('मात्रा डालें');
    if (!H.work.length && !confirm('फ़ोटो नहीं लगाई — बिना फ़ोटो एंट्री पर झंडा लगेगा। फिर भी सेव करें?')) return;
    const b = $('wGo'); busy(b, true);
    try { await send('siteSaveWork', { site, date, party: val('wParty'), work: val('wWork'), unit: val('wUnit'), qty: val('wQty'), trips: val('wTrips'), vehicle: val('wVeh'), meterStart: val('wMs'), meterEnd: val('wMe'), note: val('wNote'), photos: H.work.map(x => x.data) },
      (r, q) => { toast(q ? '📶 नेटवर्क नहीं — फ़ोन में सुरक्षित, बाद में अपने-आप जाएगी' : '✅ काम दर्ज हुआ', 3500); go(backTo(site, date)); }); } catch (e) { busy(b, false); }
  };
};

// ═════════════════ 📄 DOCUMENTS ═════════════════
routes.sitedoc = async function (p) {
  await meta(); const site = curSite(p), date = p.date || today(), s = META.sites.find(x => x.code === site) || {};
  const H = {}; let type = p.type || (s.dailyDocs || '').split(',')[0] || 'KANTA';
  const draw = () => {
    $app.innerHTML = siteHeader('📄 कागज़ लगाएँ', site, date) + `
      <div class="card">
        <label>कौन-सा कागज़?</label><select id="cType">${Object.keys(META.docs).map(k => `<option value="${k}" ${k === type ? 'selected' : ''}>${esc(META.docs[k])}</option>`).join('')}</select>
        <label>पार्टी</label><select id="cParty"><option value="">—</option>${META.parties.map(x => `<option value="${esc(x.code)}" ${x.code === s.party ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
        <label>${type === 'PURCHASE_BILL' ? 'बिल नंबर' : type === 'VEHICLE_DOC' ? 'गाड़ी नंबर' : 'रेफ़रेंस / नंबर (अगर हो)'}</label><input id="cRef" ${type === 'VEHICLE_DOC' ? 'list="vehList"' : ''}>${type === 'VEHICLE_DOC' ? vehOptions('') : ''}
        ${type === 'PURCHASE_BILL' ? `<label>सप्लायर / दुकान</label><input id="cSup"><label>राशि (₹)</label><input id="cAmt" type="number" inputmode="decimal">` : ''}
        <label>फ़ोटो / पेज (कई पेज हों तो सब एक-एक करके)</label>${photoBox('doc', '', { doc: true, modeKey: 'doc_' + type })}
        <div style="height:12px"></div><button class="btn block alt" id="cGo">📄 PDF बनाकर सेव करें</button>
      </div>`;
    bindPhotoBox('doc', H, { doc: true, modeKey: 'doc_' + type, max: 12 });
    $('cType').onchange = () => { type = val('cType'); H.doc = []; draw(); };
    $('cGo').onclick = async () => {
      if (!H.doc.length) return toast('पहले फ़ोटो या PDF लगाएँ');
      const b = $('cGo'); busy(b, true, 'PDF बन रही है…');
      try {
        const dp = await docPayload(H.doc);
        await send('siteSaveDoc', Object.assign({ site, date, type, party: val('cParty'), ref: val('cRef'), supplier: val('cSup'), amount: val('cAmt') }, dp), (r, q) => { toast(q ? '📶 नेटवर्क नहीं — कागज़ फ़ोन में सुरक्षित, बाद में अपने-आप जाएगा' : '✅ कागज़ PDF बनकर Drive में सेव हुआ', 4000); go(backTo(site, date)); });
      } catch (e) { busy(b, false); toast(e.message, 5000); }
    };
  };
  draw();
};

// ═════════════════ 🛢️ TANKER ═════════════════
routes.sitetank = async function (p) {
  await meta(); const site = curSite(p), date = p.date || today(); const H = {}; let type = p.type || 'OUT';
  const draw = () => {
    const mk = type === 'DIP' ? 'tankDip' : type === 'OUT' ? 'tankOut' : 'tankIn';
    $app.innerHTML = siteHeader('🛢️ डीज़ल टैंकर', site, date) + `
      <div class="card">${seg('tType', [['IN', '⬇️ टैंकर में आया'], ['OUT', '🚜 गाड़ी में डाला'], ['DIP', '📏 डिप रीडिंग']], type)}
        <label>${type === 'DIP' ? 'टैंकर में अभी कितना है (लीटर)' : 'लीटर'}</label><input id="tL" type="number" inputmode="decimal" step="any">
        ${type === 'OUT' ? `<label>गाड़ी / मशीन</label><input id="tVeh" list="vehList" autocomplete="off">${vehOptions(site)}<label>गाड़ी का मीटर (KM/घंटे)</label><input id="tM" type="number" inputmode="decimal" step="any">` : ''}
        ${type === 'IN' ? `<label>कहाँ से आया (पंप / सप्लायर)</label><input id="tSup">` : ''}
        <label>${type === 'DIP' ? 'डिप-रॉड की फ़ोटो' : type === 'OUT' ? 'गाड़ी के मीटर की फ़ोटो' : 'स्लिप / बिल की फ़ोटो'}</label>${photoBox('tank', '', { modeKey: mk, multi: false })}
        <label>नोट</label><input id="tN">
        <div style="height:12px"></div><button class="btn block alt" id="tGo">✅ सेव करें</button></div>`;
    bindSeg('tType', v => { type = v; H.tank = []; draw(); });
    bindPhotoBox('tank', H, { modeKey: mk, max: 2, label: () => siteName(site) + ' · टैंकर ' + type });
    $('tGo').onclick = async () => {
      if (val('tL') === '') return toast('लीटर डालें'); if (type === 'OUT' && !val('tVeh')) return toast('गाड़ी चुनें');
      if (!H.tank.length && !confirm('फ़ोटो नहीं लगाई। फिर भी सेव करें?')) return;
      const b = $('tGo'); busy(b, true);
      try { await send('siteSaveTank', { site, date, type, litres: val('tL'), vehicle: val('tVeh'), meter: val('tM'), supplier: val('tSup'), note: val('tN'), photo: (H.tank[0] || {}).data || '' }, (r, q) => { toast(q ? '📶 फ़ोन में सुरक्षित' : '✅ सेव हुआ' + (r.book !== undefined ? ' · टैंकर किताब ' + n2(r.book) + ' L' : ''), 3500); go(backTo(site, date)); }); } catch (e) { busy(b, false); }
    };
  };
  draw();
};

// ═════════════════ 💥 EXPLOSIVES ═════════════════
routes.siteexplo = async function (p) {
  await meta(); const site = curSite(p), date = p.date || today(); const H = {}; let type = 'USE';
  $app.innerHTML = siteHeader('💥 बारूद', site, date) + `
    <div class="card">${seg('eType', [['USE', '💥 इस्तेमाल हुआ'], ['IN', '⬇️ आया (स्टॉक में)']], type)}
      <label>आइटम</label><select id="eItem">${META.explo.map(x => `<option>${esc(x)}</option>`).join('')}</select>
      <div class="row" style="gap:10px"><div style="flex:1"><label>मात्रा</label><input id="eQ" type="number" inputmode="decimal" step="any"></div><div style="flex:1"><label>इकाई</label><select id="eU">${['BOX', 'MTR', 'NOS', 'KG', 'ROLL'].map(u => `<option>${u}</option>`).join('')}</select></div></div>
      <div id="eHolesBox"><label>कितने होल में (ब्लास्ट)</label><input id="eH" type="number" inputmode="numeric"></div>
      <div id="eSupBox" hidden><label>सप्लायर</label><input id="eS" placeholder="जैसे Shree Nath Explosives"></div>
      <label>फ़ोटो</label>${photoBox('explo', '', { modeKey: 'explo' })}
      <label>नोट</label><input id="eN">
      <div style="height:12px"></div><button class="btn block alt" id="eGo">✅ सेव करें</button></div>`;
  bindSeg('eType', v => { type = v; $('eHolesBox').hidden = v !== 'USE'; $('eSupBox').hidden = v !== 'IN'; });
  const syncU = () => { const m = val('eItem').match(/\((\w+)\)/); if (m) $('eU').value = m[1]; }; $('eItem').onchange = syncU; syncU();
  bindPhotoBox('explo', H, { modeKey: 'explo', max: 3, label: () => siteName(site) + ' · बारूद ' + type });
  $('eGo').onclick = async () => {
    if (!(+val('eQ') > 0)) return toast('मात्रा डालें');
    const b = $('eGo'); busy(b, true);
    try { await send('siteSaveExplo', { site, date, item: val('eItem'), type, qty: val('eQ'), unit: val('eU'), holes: val('eH'), supplier: val('eS'), note: val('eN'), photo: (H.explo[0] || {}).data || '' }, (r, q) => { toast(q ? '📶 फ़ोन में सुरक्षित' : '✅ सेव हुआ', 3000); go(backTo(site, date)); }); } catch (e) { busy(b, false); }
  };
};

// ═════════════════ 🔩 STORE / BIT ═════════════════
routes.sitestore = async function (p) {
  await meta(); const site = curSite(p), date = p.date || today(); const H = {}; let type = 'FIT';
  const draw = () => {
    const mk = type === 'FIT' ? 'storeFit' : 'store';
    $app.innerHTML = siteHeader('🔩 स्टोर / बिट', site, date) + `
      <div class="card">${seg('sType', [['FIT', '🔧 मशीन में लगाया'], ['IN', '⬇️ साइट पर आया']], type)}
        <label>सामान</label><select id="sCat">${Object.keys(META.storeCat).map(k => `<option value="${k}">${esc(META.storeCat[k])}</option>`).join('')}</select>
        <label>नाम / साइज़</label><input id="sItem" placeholder="जैसे 115mm बटन बिट">
        <div class="row" style="gap:10px"><div style="flex:1"><label>मात्रा</label><input id="sQ" type="number" inputmode="decimal" step="any" value="1"></div><div style="flex:1"><label>इकाई</label><select id="sU">${['NOS', 'LTR', 'KG', 'SET'].map(u => `<option>${u}</option>`).join('')}</select></div></div>
        ${type === 'FIT' ? `<label>किस मशीन में</label><input id="sVeh" list="vehList" autocomplete="off">${vehOptions(site)}<div class="row" style="gap:10px"><div style="flex:1"><label>टैग / सीरियल</label><input id="sTag"></div><div style="flex:1"><label>मशीन का मीटर</label><input id="sM" type="number" inputmode="decimal" step="any"></div></div><div class="mini">बिट/हैमर: अगली बार इसी मशीन में नया लगने पर पुराने के चले मीटर अपने-आप निकलेंगे</div>` : ''}
        <label>फ़ोटो</label>${photoBox('store', '', { modeKey: mk })}
        <label>नोट</label><input id="sN">
        <div style="height:12px"></div><button class="btn block alt" id="sGo">✅ सेव करें</button></div>`;
    bindSeg('sType', v => { type = v; H.store = []; draw(); });
    bindPhotoBox('store', H, { modeKey: mk, max: 3, label: () => siteName(site) + ' · स्टोर' });
    $('sGo').onclick = async () => {
      if (!(+val('sQ') > 0)) return toast('मात्रा डालें'); if (type === 'FIT' && !val('sVeh')) return toast('मशीन चुनें');
      const b = $('sGo'); busy(b, true);
      try { await send('siteSaveStore', { site, date, type, category: val('sCat'), item: val('sItem'), qty: val('sQ'), unit: val('sU'), vehicle: val('sVeh'), tagNo: val('sTag'), meter: val('sM'), note: val('sN'), photo: (H.store[0] || {}).data || '' }, (r, q) => { toast(q ? '📶 फ़ोन में सुरक्षित' : '✅ सेव हुआ', 3000); go(backTo(site, date)); }); } catch (e) { busy(b, false); }
    };
  };
  draw();
};

// ═════════════════ 💸 SITE EXPENSE / CASH ═════════════════
routes.sitecash = async function (p) {
  await meta(); const site = curSite(p), date = p.date || today(); const H = {}; let type = 'EXPENSE';
  const giver = can('siteAdmin') || can('siteApprove');
  const draw = () => {
    $app.innerHTML = siteHeader('💸 साइट ख़र्च', site, date) + `
      <div class="card">${giver ? seg('cT', [['EXPENSE', '💸 ख़र्च'], ['CASH_IN', '💵 मुनीम को नक़द दिया']], type) : ''}
        ${type === 'EXPENSE' ? `<label>किस काम का ख़र्च</label><select id="cH">${META.cashHeads.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : ''}
        <label>राशि (₹)</label><input id="cA" type="number" inputmode="decimal">
        <label>${type === 'EXPENSE' ? 'किसको दिया' : 'किस मुनीम को'}</label><input id="cP">
        ${type === 'EXPENSE' ? `<label>रसीद / पर्ची</label>${photoBox('rcpt', '', { doc: true, modeKey: 'expense' })}` : ''}
        <label>नोट</label><input id="cN">
        <div class="mini" style="margin-top:8px">${type === 'EXPENSE' ? 'ख़र्च चौधरी जी / ऑफिस की मंज़ूरी के बाद पक्का होगा।' : ''}</div>
        <div style="height:12px"></div><button class="btn block alt" id="cGo">✅ सेव करें</button></div>`;
    if (giver) bindSeg('cT', v => { type = v; H.rcpt = []; draw(); });
    if (type === 'EXPENSE') bindPhotoBox('rcpt', H, { doc: true, modeKey: 'expense', max: 3 });
    $('cGo').onclick = async () => {
      if (!(+val('cA') > 0)) return toast('राशि डालें');
      if (type === 'EXPENSE' && !(H.rcpt || []).length && !confirm('रसीद नहीं लगाई। फिर भी सेव करें?')) return;
      const b = $('cGo'); busy(b, true);
      try {
        const dp = type === 'EXPENSE' && (H.rcpt || []).length ? await docPayload(H.rcpt) : null;
        await send('siteSaveCash', { site, date, type, head: val('cH'), amount: val('cA'), payee: val('cP'), note: val('cN'), receiptPdf: dp ? dp.pdf : '' }, (r, q) => { toast(q ? '📶 फ़ोन में सुरक्षित' : '✅ सेव हुआ' + (r.balance !== undefined ? ' · साइट नक़द ' + inr(r.balance) : ''), 3500); go(backTo(site, date)); });
      } catch (e) { busy(b, false); toast(e.message); }
    };
  };
  draw();
};

// ═════════════════ 🌧️ NO WORK ═════════════════
routes.sitenowork = async function (p) {
  await meta(); const site = curSite(p), date = p.date || today(); const H = {};
  const keys = Object.keys(META.nowork);
  $app.innerHTML = siteHeader('🌧️ आज काम क्यों नहीं हुआ', site, date) + `
    <div class="card"><label>कारण</label>${seg('nR', keys.map(k => [k, META.nowork[k]]), '')}
      <label>गाड़ी / मशीन (अगर किसी एक की बात है)</label><input id="nV" list="vehList" autocomplete="off">${vehOptions(site)}
      <label>पूरी बात</label><input id="nN" placeholder="जैसे बिजली नहीं थी, पार्टी ने 2 बजे तक रोका">
      <label>फ़ोटो (अगर हो)</label>${photoBox('nowork', '', { modeKey: 'nowork' })}
      <div style="height:12px"></div><button class="btn block alt" id="nGo">✅ सेव करें</button></div>`;
  bindSeg('nR'); bindPhotoBox('nowork', H, { modeKey: 'nowork', max: 3, label: () => siteName(site) + ' · काम बंद' });
  $('nGo').onclick = async () => {
    const reason = $('nR').dataset.v; if (!reason) return toast('कारण चुनें');
    const b = $('nGo'); busy(b, true);
    try { await send('siteSaveNoWork', { site, date, reason, vehicle: val('nV'), note: val('nN'), photo: (H.nowork[0] || {}).data || '' }, (r, q) => { toast(q ? '📶 फ़ोन में सुरक्षित' : '✅ सेव हुआ', 3000); go(backTo(site, date)); }); } catch (e) { busy(b, false); }
  };
};

// ═════════════════ 🚛 E-WAY BILL ═════════════════
routes.ewb = async function (p) {
  if (!can('ewbRequest') && !can('ewbManage')) return go('home');
  spinner(); await meta();
  const r = await api('ewbList', { open: p.all ? 0 : 1 });
  const mgr = can('ewbManage');
  $app.innerHTML = `<h2>🚛 ई-वे बिल</h2>
    <a class="btn alt block" href="#ewbnew">➕ नया ई-वे बिल (मशीन भेजनी है)</a>
    <div class="stabs" style="margin-top:12px"><a class="${p.all ? '' : 'on'}" href="#ewb">चालू</a><a class="${p.all ? 'on' : ''}" href="#ewb?all=1">सभी</a></div>
    ${mgr ? `<div class="mini" style="margin-bottom:8px">आख़िरी चालान: <b>${esc(r.lastChallan || '—')}</b> · अगला: <b>${esc(r.nextChallan)}</b> <a href="#" id="setCh">बदलें</a></div>` : ''}
    <div>${r.items.map(e => `<div class="card">
      <div class="row"><div><b>${esc(e.machine || 'मशीन पहचाननी है')}</b> <span class="mini">${esc(e.machineNo)}</span><div class="mini">${esc(e.fromName)} → ${esc(e.toName)} · ${fmtDT(e.ts)} · ${esc(e.byName)}</div></div><span class="ewbst ${esc(e.status)}" style="flex:none">${esc(e.statusName)}</span></div>
      <div class="mini" style="margin-top:6px">🚚 ${esc(e.trailerNo)} · ${esc(e.driverName)} ${esc(e.driverMobile)}${e.challanNo ? ' · चालान <b>' + esc(e.challanNo) + '</b>' : ''}${e.ewbNo ? ' · EWB <b>' + esc(e.ewbNo) + '</b>' : ''}${e.validTill ? ' · वैध ' + esc(e.validTill) : ''}${e.value ? ' · ' + inr(e.value) + ' · HSN ' + esc(e.hsn) : ''}</div>
      <div class="row wrap" style="gap:6px;margin-top:8px">
        ${(e.photos || '').split(',').filter(String).map((f, i) => `<button class="btn sm ghost" data-open="${f}">📷 ${i + 1}</button>`).join('')}
        ${e.challanFileId ? `<button class="btn sm ghost" data-open="${e.challanFileId}">📄 चालान</button>` : ''}${e.ewbFileId ? `<button class="btn sm ghost" data-open="${e.ewbFileId}">📄 EWB</button>` : ''}
        ${e.status === 'GENERATED' || (e.status === 'READY' && !mgr) ? `<button class="btn sm" data-arr="${e.id}">✅ पहुँच गई</button>` : ''}
        ${mgr && e.status !== 'ARRIVED' && e.status !== 'CANCELLED' ? `<button class="btn sm alt" data-mg="${e.id}">⚙️ ऑफिस</button>` : ''}
      </div>
      <div id="mg_${e.id}"></div></div>`).join('') || '<div class="card center muted">कोई ई-वे बिल नहीं</div>'}</div>`;
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openFile(b.dataset.open, 'open'));
  document.querySelectorAll('[data-arr]').forEach(b => b.onclick = async () => { if (!confirm('मशीन नई साइट पर पहुँच गई? (मशीन की साइट बदल जाएगी)')) return; try { await api('ewbUpdate', { id: b.dataset.arr, action: 'arrived' }); toast('✅ दर्ज हुआ'); render(); } catch (e) { toast(e.message); } });
  const sc = $('setCh'); if (sc) sc.onclick = async ev => { ev.preventDefault(); const v = prompt('आख़िरी इस्तेमाल हुआ चालान नंबर (जैसे DC/2026-27/014):', r.lastChallan || ''); if (v === null) return; await api('ewbSetChallan', { last: v }); render(); };
  document.querySelectorAll('[data-mg]').forEach(b => b.onclick = () => {
    const e = r.items.find(x => x.id === b.dataset.mg), box = $('mg_' + e.id); const H = {};
    box.innerHTML = `<div style="border-top:1px solid var(--line);margin-top:10px;padding-top:8px">
      ${!e.assetId ? `<label>मशीन पहचानें</label><input id="ma_${e.id}" list="assetList" placeholder="Asset / गाड़ी नंबर / सीरियल"><datalist id="assetList">${META.assets.map(a => `<option value="${esc(a.id)}">${esc(a.name)} ${esc(a.regNo || a.serial || '')}</option>`).join('')}</datalist>` : ''}
      <div class="row" style="gap:8px"><div style="flex:1"><label>EWB नंबर</label><input id="mn_${e.id}" value="${esc(e.ewbNo)}" inputmode="numeric"></div><div style="flex:1"><label>वैध तक</label><input id="mv_${e.id}" type="date" value="${esc(e.validTill)}"></div></div>
      <label>पोर्टल से डाउनलोड हुई EWB PDF</label>${photoBox('ewbpdf_' + e.id, '', { doc: true, mode: 'gallery', multi: false })}
      <div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm alt" id="ms_${e.id}">💾 सेव</button>${e.assetId ? `<button class="btn sm ghost" id="mc_${e.id}">📄 चालान ${e.challanNo ? 'दोबारा' : ''} बनाएँ</button>` : ''}<button class="btn sm danger" id="mx_${e.id}">रद्द करें</button></div>
      <div class="mini" style="margin-top:6px">पोर्टल पर Generate आप ख़ुद करेंगे (लॉगिन आपका)। DSC + गोल मोहर वाला पैक ऑफिस में लगेगा।</div></div>`;
    bindPhotoBox('ewbpdf_' + e.id, H, { doc: true, mode: 'gallery', max: 3 });
    $('ms_' + e.id).onclick = async () => {
      try { const dp = (H['ewbpdf_' + e.id] || []).length ? await docPayload(H['ewbpdf_' + e.id]) : null;
        await api('ewbUpdate', { id: e.id, assetId: val('ma_' + e.id) || undefined, ewbNo: val('mn_' + e.id) || undefined, validTill: val('mv_' + e.id) || undefined, ewbPdf: dp ? dp.pdf : undefined }); toast('✅ सेव हुआ'); render(); } catch (x) { toast(x.message); }
    };
    const mc = $('mc_' + e.id); if (mc) mc.onclick = async () => { try { await api('ewbUpdate', { id: e.id, makeChallan: true }); toast('📄 चालान बना'); render(); } catch (x) { toast(x.message); } };
    $('mx_' + e.id).onclick = async () => { if (!confirm('यह ई-वे बिल अनुरोध रद्द करें?')) return; await api('ewbUpdate', { id: e.id, action: 'cancel' }); render(); };
  });
};
routes.ewbnew = async function (p) {
  if (!can('ewbRequest') && !can('ewbManage')) return go('home');
  await meta(); const H = {};
  const from = p.from || curSite(p);
  $app.innerHTML = `<div class="row" style="align-items:center"><h2 style="margin:0;flex:1">🚛 नया ई-वे बिल</h2><a class="btn sm ghost" href="#ewb" style="flex:0 0 auto">‹ सूची</a></div>
    <div class="card">
      <div class="row" style="gap:10px"><div style="flex:1"><label>कहाँ से</label><select id="xF">${META.sites.map(s => `<option value="${esc(s.code)}" ${s.code === from ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
      <div style="flex:1"><label>कहाँ तक</label><select id="xT"><option value="">— चुनें —</option>${(META.allSites || META.sites).map(s => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join('')}</select></div></div>
      <label>कौन-सी मशीन (अगर पता हो)</label><input id="xA" list="assetList2" placeholder="चुनें — या नीचे सिर्फ़ फ़ोटो लगाएँ"><datalist id="assetList2">${META.assets.map(a => `<option value="${esc(a.id)}">${esc(a.name)} ${esc(a.regNo || a.serial || '')}</option>`).join('')}</datalist>
      <label>मशीन की प्लेट / नंबर प्लेट की फ़ोटो</label>${photoBox('ewbM', '', { modeKey: 'ewbMachine' })}
      <div class="mini">फ़ोटो से मशीन अपने-आप पहचानी जाएगी (सीरियल / चेसिस / नंबर)। ग्रुप में आई फ़ोटो भी गैलरी से लगा सकते हैं।</div>
      <label>ले जाने वाली गाड़ी (ट्रेलर/ट्रक) का नंबर</label><input id="xV" placeholder="जैसे GJ05AB1234" style="text-transform:uppercase">
      <label>उस गाड़ी की फ़ोटो</label>${photoBox('ewbT', '', { modeKey: 'ewbTrailer' })}
      <div class="row" style="gap:10px"><div style="flex:1"><label>ड्राइवर का नाम</label><input id="xD"></div><div style="flex:1"><label>ड्राइवर मोबाइल</label><input id="xDM" inputmode="tel"></div></div>
      <label>नोट</label><input id="xN" placeholder="जैसे आज रात निकलेगी">
      <div style="height:12px"></div><button class="btn block alt" id="xGo">🚛 ऑफिस को भेजें</button></div>`;
  bindPhotoBox('ewbM', H, { modeKey: 'ewbMachine', max: 3, label: () => 'EWB मशीन' });
  bindPhotoBox('ewbT', H, { modeKey: 'ewbTrailer', max: 2, label: () => 'EWB गाड़ी ' + val('xV') });
  $('xGo').onclick = async () => {
    if (!val('xT')) return toast('कहाँ तक जाना है चुनें'); if (val('xT') === val('xF')) return toast('दोनों साइट एक ही है'); if (!val('xV')) return toast('ले जाने वाली गाड़ी का नंबर डालें');
    if (!val('xA') && !H.ewbM.length) return toast('मशीन चुनें या उसकी फ़ोटो लगाएँ');
    const a = META.assets.find(x => x.id === val('xA'));
    const b = $('xGo'); busy(b, true);
    try { await send('ewbRequest', { fromSite: val('xF'), toSite: val('xT'), assetId: a ? a.id : '', machineNo: a ? '' : val('xA'), trailerNo: val('xV'), driverName: val('xD'), driverMobile: val('xDM'), note: val('xN'), photos: H.ewbM.map(x => x.data), trailerPhotos: H.ewbT.map(x => x.data) },
      (r, q) => { toast(q ? '📶 फ़ोन में सुरक्षित — नेटवर्क आते ही जाएगा' : (r.ewb && r.ewb.status === 'READY' ? '✅ चालान तैयार — ऑफिस EWB बनाएगा' : '✅ भेज दिया — ऑफिस मशीन पहचानकर EWB बनाएगा'), 4500); go('ewb'); }); } catch (e) { busy(b, false); }
  };
};

// ═════════════════ 🔄 HANDOVER ═════════════════
routes.handover = async function (p) {
  if (!can('siteEntry') && !can('siteView')) return go('home');
  spinner(); await meta(); const site = curSite(p);
  const r = await api('handoverList', {});
  const H = {};
  const items = [['cash', '💵 नक़द गिनकर दिया'], ['explo', '💥 बारूद स्टॉक मिलाया'], ['dip', '🛢️ टैंकर डिप ली'], ['store', '🔩 स्टोर का सामान'], ['machines', '🚜 मशीनें + मीटर रीडिंग'], ['docs', '📄 बाक़ी कागज़ / खुले मामले']];
  $app.innerHTML = `<h2>🔄 साइट हैंडओवर</h2>
    ${r.items.filter(h => h.status === 'PENDING' && h.fromName !== me().name && can('siteEntry')).map(h => `<div class="card" style="border:2px solid var(--gold)"><b>${esc(h.fromName)}</b> ने ${esc(siteName(h.site))} आपको सौंपी है · नक़द ${inr(h.cash)}<div class="mini">${items.map(i => (h.checklist[i[0]] ? '✔ ' : '✖ ') + i[1]).join(' · ')}${h.note ? '<br>' + esc(h.note) : ''}</div>
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-acc="${h.id}">✅ सब सही — साइट ली</button><button class="btn sm danger" data-dis="${h.id}">⚠️ कुछ कम है</button></div></div>`).join('')}
    ${can('siteEntry') ? `<div class="card"><div class="sec">नया हैंडओवर (साइट सौंपें)</div>
      <label>साइट</label><select id="hS">${META.sites.map(s => `<option value="${esc(s.code)}" ${s.code === site ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
      <label>किसको सौंप रहे हैं</label><input id="hT" placeholder="नए मुनीम का नाम">
      <label>नक़द (₹)</label><input id="hC" type="number" inputmode="decimal">
      ${items.map(i => `<label class="chk" style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" data-ck="${i[0]}" style="width:22px;height:22px;flex:none"> ${i[1]}</label>`).join('')}
      <label class="chk" style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" data-ck="leaving" style="width:22px;height:22px;flex:none"> 🚪 मैं यह साइट छोड़ रहा हूँ</label>
      <label>फ़ोटो (नक़द, स्टॉक)</label>${photoBox('ho', '', { modeKey: 'handover' })}
      <label>नोट</label><input id="hN">
      <div style="height:12px"></div><button class="btn block alt" id="hGo">🔄 हैंडओवर भेजें</button></div>` : ''}
    <h3>पिछले हैंडओवर</h3><div class="card">${r.items.map(h => `<div class="ent"><span class="ic">🔄</span><div class="main"><b>${esc(siteName(h.site))}</b> · ${esc(h.fromName)} → ${esc(h.toName || '—')}<div class="mini">${fmtDT(h.ts)} · नक़द ${inr(h.cash)} · ${{ PENDING: '⏳ बाक़ी', ACCEPTED: '✅ पूरा', DISPUTED: '⚠️ आपत्ति' }[h.status] || h.status}</div></div></div>`).join('') || '<div class="mini">कोई नहीं</div>'}</div>`;
  if ($('hGo')) {
    bindPhotoBox('ho', H, { modeKey: 'handover', max: 4, label: () => 'हैंडओवर' });
    $('hGo').onclick = async () => {
      const ck = {}; document.querySelectorAll('[data-ck]').forEach(c => ck[c.dataset.ck] = c.checked);
      const b = $('hGo'); busy(b, true);
      try { await api('handoverCreate', { site: val('hS'), toName: val('hT'), cash: val('hC'), checklist: ck, note: val('hN'), photos: H.ho.map(x => x.data) }); toast('✅ हैंडओवर भेजा — नया मुनीम ऐप में मंज़ूर करेगा', 4000); render(); } catch (e) { busy(b, false); toast(e.message); }
    };
  }
  document.querySelectorAll('[data-acc]').forEach(b => b.onclick = async () => { try { await api('handoverAccept', { id: b.dataset.acc, ok: true }); toast('✅ साइट ले ली'); render(); } catch (e) { toast(e.message); } });
  document.querySelectorAll('[data-dis]').forEach(b => b.onclick = async () => { const n = prompt('क्या कम है?'); if (!n) return; try { await api('handoverAccept', { id: b.dataset.dis, ok: false, note: n }); toast('ऑफिस को बता दिया'); render(); } catch (e) { toast(e.message); } });
};

// ═════════════════ 🏗️ CONTROL ROOM (Owner / Admin) ═════════════════
routes.siteroom = async function (p) {
  if (!can('siteView')) return go('home');
  spinner(); await meta(true);
  const date = p.date || today();
  const d = await api('siteDashboard', { date, all: p.all ? 1 : 0 });
  const docTxt = { GREEN: '✅ कागज़ पूरे', AMBER: '🟡 कागज़ बाक़ी', RED: '🔴 कागज़ गायब', NA: '— काम नहीं' };
  $app.innerHTML = letterhead('साइट कंट्रोल रूम · ' + fmtDate(date)) + `
    <h2>🏗️ साइट कंट्रोल रूम</h2>
    <div class="row noprint" style="gap:8px;margin-bottom:10px"><input type="date" id="rD" value="${date}" max="${today()}" style="flex:1"><button class="btn sm ghost" id="rP" style="flex:0 0 auto">🖨️ प्रिंट</button></div>
    <div class="kpis">
      <div class="kpi gold"><div class="l">चालू साइटें</div><div class="v">${d.sites.length}</div></div>
      <div class="kpi out"><div class="l">🔴 गड़बड़ी के झंडे</div><div class="v">${d.sites.reduce((a, s) => a + s.red, 0)}</div></div>
      <div class="kpi"><div class="l">👷 हाज़िर</div><div class="v">${d.sites.reduce((a, s) => a + s.present, 0)}</div></div>
      <div class="kpi"><div class="l">⛽ डीज़ल (L)</div><div class="v">${n2(d.sites.reduce((a, s) => a + s.dieselL, 0))}</div></div>
      <div class="kpi" style="grid-column:1/-1"><div class="l">💸 मंज़ूरी बाक़ी ${d.pendingCash.length} · 🚛 चालू EWB ${d.ewbOpen} · 🔄 हैंडओवर ${d.handovers}</div><div class="v">${inr(d.pendingCash.reduce((a, c) => a + c.amount, 0))}</div></div>
    </div>
    ${d.sites.map(s => `<a class="card scard ${s.docState === 'NA' ? '' : s.docState}" href="#site?site=${encodeURIComponent(s.code)}&date=${date}" style="display:block;text-decoration:none;color:inherit">
      <div class="row"><div><b style="font-size:17px">${esc(s.name)}</b><div class="mini">${esc(s.party)}${s.status === 'HOLD' ? ' · होल्ड' : ''}</div></div><div style="flex:0 0 auto;text-align:right">${s.red ? `<span class="badge RED">🔴 ${s.red}</span>` : '<span class="badge OK">ठीक</span>'}<div class="mini" style="margin-top:4px">${s.closed ? '✅ दिन बंद' : s.entries ? '⏳ डायरी खुली' : 'कोई एंट्री नहीं'}</div></div></div>
      <div class="mini" style="margin-top:6px">${s.work.map(w => `⛏️ ${esc(w.work)} <b>${n2(w.qty)}</b> ${esc(w.unit)}`).join(' · ') || (s.nowork.length ? '🌧️ ' + s.nowork.map(esc).join(', ') : '—')}</div>
      <div class="mini">👷 ${s.present}/${s.attTotal} · ⛽ ${n2(s.dieselL)} L · 💸 ${inr(s.expense)} · ${docTxt[s.docState]}${s.docsReq && s.docState !== 'NA' ? ' (' + s.docsHave + '/' + s.docsReq + ')' : ''}</div>
      ${s.flags.filter(f => f.red).map(f => `<div class="flag">🔴 <div><b>${esc(f.label)}</b>${f.text ? ' — ' + esc(f.text) : ''}</div></div>`).join('')}
    </a>`).join('')}
    ${d.pendingCash.length ? `<h3>💸 ख़र्च मंज़ूरी</h3><div class="card">${d.pendingCash.map(c => `<div class="ent"><span class="ic">💸</span><div class="main"><b>${esc(c.head)} · ${inr(c.amount)}</b><div class="mini">${esc(siteName(c.site))} · ${fmtDate(c.date)} · ${esc(c.payee)} · ${esc(c.byName)}${c.note ? ' · ' + esc(c.note) : ''}</div>
      <div class="row wrap" style="gap:6px;margin-top:6px">${c.photo ? `<button class="btn sm ghost" data-open="${esc(c.photo)}">रसीद</button>` : ''}${can('siteApprove') ? `<button class="btn sm" data-ap="${c.id}">✅ मंज़ूर</button><button class="btn sm danger" data-rj="${c.id}">❌ नहीं</button>` : ''}</div></div></div>`).join('')}</div>` : ''}
    <h3>📊 रिपोर्ट</h3><div class="agrid noprint">
      <a href="#sitereport?type=work"><span class="ic">⛏️</span>काम रजिस्टर</a><a href="#sitereport?type=bill"><span class="ic">🧾</span>बिल ड्राफ़्ट</a><a href="#sitereport?type=missing"><span class="ic">📄</span>बाक़ी कागज़</a>
      <a href="#sitereport?type=flags"><span class="ic">🔴</span>झंडे</a><a href="#sitereport?type=tank"><span class="ic">🛢️</span>टैंकर</a><a href="#sitereport?type=explo"><span class="ic">💥</span>बारूद</a>
      <a href="#sitereport?type=store"><span class="ic">🔩</span>स्टोर / बिट</a><a href="#sitereport?type=cash"><span class="ic">💸</span>ख़र्च</a><a href="#sitereport?type=nowork"><span class="ic">🌧️</span>काम बंद</a>
      <a href="#sitereport?type=docs"><span class="ic">🗂️</span>कागज़ रजिस्टर</a><a href="#sitereport?type=ewb"><span class="ic">🚛</span>ई-वे बिल</a>${can('siteAdmin') ? '<a href="#siteadmin"><span class="ic">⚙️</span>सेटिंग</a>' : '<a href="#handover"><span class="ic">🔄</span>हैंडओवर</a>'}
    </div>
    <div class="foot">रिपोर्ट समय: ${esc(d.generated)} · System by <b>${esc(CFG.FIRM_NAME)}</b></div>`;
  $('rD').onchange = () => go('siteroom?date=' + $('rD').value); $('rP').onclick = () => window.print();
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = ev => { ev.preventDefault(); openFile(b.dataset.open, 'open'); });
  document.querySelectorAll('[data-ap],[data-rj]').forEach(b => b.onclick = async () => { const ok = !!b.dataset.ap; const note = ok ? '' : (prompt('क्यों नहीं?') || ''); try { await api('siteApproveCash', { id: b.dataset.ap || b.dataset.rj, ok, note }); toast(ok ? '✅ मंज़ूर' : '❌ नामंज़ूर'); render(); } catch (e) { toast(e.message); } });
};

// ═════════════════ 📊 REPORTS ═════════════════
routes.sitereport = async function (p) {
  if (!can('siteView') && !can('siteEntry')) return go('home');
  spinner(); await meta();
  const type = p.type || 'work', m = p.m || month0(), site = p.site || '';
  const types = [['work', 'काम'], ['bill', 'बिल ड्राफ़्ट'], ['missing', 'बाक़ी कागज़'], ['flags', 'झंडे'], ['tank', 'टैंकर'], ['explo', 'बारूद'], ['store', 'स्टोर/बिट'], ['cash', 'ख़र्च'], ['nowork', 'काम बंद'], ['docs', 'कागज़'], ['ewb', 'ई-वे बिल']].filter(x => x[0] !== 'bill' || can('siteView'));
  let r; try { r = await api('siteReport', { type, month: m, site }); } catch (e) { $app.innerHTML = `<div class="card center">${esc(e.message)}</div>`; return; }
  const fileCol = r.head.indexOf('fileId');
  const numCols = r.head.map((h, i) => r.rows.length && r.rows.every(x => x[i] === '' || typeof x[i] === 'number'));
  const totals = r.head.map((h, i) => numCols[i] && /मात्रा|राशि|लीटर|कुल/.test(h) ? r.rows.reduce((a, x) => a + (Number(x[i]) || 0), 0) : null);
  $app.innerHTML = letterhead(r.title + ' · ' + m + (site ? ' · ' + siteName(site) : '')) + `
    <h2>📊 ${esc(r.title)}</h2>
    <div class="stabs noprint">${types.map(x => `<a class="${x[0] === type ? 'on' : ''}" href="#sitereport?type=${x[0]}&m=${m}&site=${encodeURIComponent(site)}">${x[1]}</a>`).join('')}</div>
    <div class="row wrap noprint" style="gap:8px;margin-bottom:10px"><input type="month" id="pM" value="${m}" style="flex:1 1 140px"><select id="pS" style="flex:1 1 160px"><option value="">सभी साइट</option>${META.sites.map(s => `<option value="${esc(s.code)}" ${s.code === site ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
      <button class="btn sm ghost" id="pX" style="flex:0 0 auto">⬇️ Excel</button><button class="btn sm ghost" id="pP" style="flex:0 0 auto">🖨️</button></div>
    <div class="card" style="padding:0"><div class="tw"><table class="led"><thead><tr>${r.head.map((h, i) => i === fileCol ? '<th></th>' : `<th class="${numCols[i] ? 'n' : ''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>
      ${r.rows.map(x => `<tr>${x.map((c, i) => i === fileCol ? `<td><button class="btn sm ghost" data-open="${esc(c)}">खोलें</button></td>` : `<td class="${numCols[i] ? 'n' : ''}">${typeof c === 'number' ? n2(c) : esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.head.length}" class="center muted">इस महीने कुछ नहीं</td></tr>`}
      ${totals.some(x => x !== null) && r.rows.length ? `<tr style="font-weight:800;background:#F8FAFC">${totals.map((t, i) => `<td class="n">${i === 0 ? 'कुल' : t !== null ? n2(t) : ''}</td>`).join('')}</tr>` : ''}
    </tbody></table></div></div>
    <div class="foot">${r.rows.length} पंक्तियाँ · ${esc(r.generated)} · System by <b>${esc(CFG.FIRM_NAME)}</b></div>`;
  const nav = () => go(`sitereport?type=${type}&m=${$('pM').value}&site=${encodeURIComponent($('pS').value)}`);
  $('pM').onchange = nav; $('pS').onchange = nav; $('pP').onclick = () => window.print();
  $('pX').onclick = () => csv(r.title.replace(/\W+/g, '_') + '_' + m, r.head.filter((h, i) => i !== fileCol), r.rows.map(x => x.filter((c, i) => i !== fileCol)));
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openFile(b.dataset.open, 'open'));
};

// ═════════════════ ⚙️ ADMIN ═════════════════
routes.siteadmin = async function (p) {
  if (!can('siteAdmin')) return go('home');
  spinner();
  const d = await api('siteAdminData'), tab = p.tab || 'rates';
  const tabs = [['rates', 'रेट कार्ड'], ['sites', 'साइटें'], ['parties', 'पार्टियाँ'], ['photo', 'फ़ोटो नियम'], ['lock', 'महीना बंद']];
  const unit = c => (d.units.find(u => u[0] === c) || [c, c])[1], pn = c => (d.parties.find(x => x.code === c) || {}).name || c;
  let body = '';
  if (tab === 'rates') body = `<div class="card"><div class="sec">नया रेट</div>
      <div class="row" style="gap:8px"><div style="flex:1"><label>पार्टी</label><select id="aP">${d.parties.map(x => `<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('')}</select></div><div style="flex:1"><label>साइट (ख़ाली = सभी)</label><select id="aS"><option value="">सभी</option>${d.sites.map(s => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join('')}</select></div></div>
      <label>काम</label><input id="aW" list="workList"><datalist id="workList">${d.works.map(w => `<option>${esc(w)}</option>`).join('')}</datalist>
      <div class="row" style="gap:8px"><div style="flex:1"><label>इकाई</label><select id="aU">${d.units.map(u => `<option value="${u[0]}">${esc(u[1])}</option>`).join('')}</select></div><div style="flex:1"><label>रेट (₹)</label><input id="aR" type="number" step="any" inputmode="decimal"></div><div style="flex:1"><label>कब से</label><input id="aF" type="date"></div></div>
      <div style="height:10px"></div><button class="btn block alt" id="aGo">➕ रेट जोड़ें</button></div>
    <div class="card" style="padding:0"><div class="tw"><table class="led"><thead><tr><th>पार्टी</th><th>साइट</th><th>काम</th><th>इकाई</th><th class="n">रेट</th><th>कब से</th><th></th></tr></thead><tbody>
      ${d.rates.filter(r => String(r.active || 'Y').toUpperCase() !== 'N').map(r => `<tr><td>${esc(pn(r.party))}</td><td>${esc(r.site || 'सभी')}</td><td>${esc(r.work)}</td><td>${esc(unit(r.unit))}</td><td class="n">${n2(r.rate)}</td><td>${fmtDate(r.fromDate)}</td><td><button class="btn sm danger" data-rm="${r.id}">हटाएँ</button></td></tr>`).join('') || '<tr><td colspan="7" class="center muted">अभी कोई रेट नहीं — ऊपर से जोड़ें</td></tr>'}
    </tbody></table></div></div>`;
  if (tab === 'sites') body = d.sites.map(s => `<div class="card"><div class="row"><b>${esc(s.code)}</b><span class="badge ${s.status === 'HOLD' ? 'WATCH' : 'OK'}" style="flex:none">${s.status === 'HOLD' ? 'होल्ड' : 'चालू'}</span></div>
      <label>नाम</label><input data-s="${s.code}" data-k="name" value="${esc(s.name)}">
      <div class="row" style="gap:8px"><div style="flex:1"><label>पार्टी</label><select data-s="${s.code}" data-k="party"><option value="">—</option>${d.parties.map(x => `<option value="${esc(x.code)}" ${x.code === s.party ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div><div style="flex:1"><label>स्थिति</label><select data-s="${s.code}" data-k="status"><option value="ACTIVE">चालू</option><option value="HOLD" ${s.status === 'HOLD' ? 'selected' : ''}>होल्ड (बंद)</option></select></div></div>
      <label>काम</label><input data-s="${s.code}" data-k="work" value="${esc(s.work)}">
      <label>रोज़ ज़रूरी कागज़ (कोड, कॉमा से)</label><input data-s="${s.code}" data-k="dailyDocs" value="${esc(s.dailyDocs)}" placeholder="KANTA,DIESEL_SLIP"><div class="mini">${Object.keys(d.docs).map(k => k + ' = ' + esc(d.docs[k])).join(' · ')}</div>
      <div class="row" style="gap:8px"><div style="flex:1"><label>टैंकर क्षमता (L)</label><input data-s="${s.code}" data-k="tankerL" value="${esc(s.tankerL || '')}" inputmode="decimal"></div><div style="flex:1"><label>राज्य</label><input data-s="${s.code}" data-k="state" value="${esc(s.state)}"></div></div>
      <div class="row" style="gap:8px"><div style="flex:1"><label>लोकेशन lat</label><input data-s="${s.code}" data-k="lat" value="${esc(s.lat || '')}"></div><div style="flex:1"><label>lng</label><input data-s="${s.code}" data-k="lng" value="${esc(s.lng || '')}"></div></div>
      <div style="height:8px"></div><button class="btn sm alt" data-save="${s.code}">💾 सेव</button> <button class="btn sm ghost" data-here="${s.code}">📍 अभी की लोकेशन</button></div>`).join('') +
    `<div class="card"><div class="sec">नई साइट</div><div class="row" style="gap:8px"><input id="nsC" placeholder="कोड (जैसे NEWSITE)"><input id="nsN" placeholder="नाम"></div><div style="height:8px"></div><button class="btn sm alt" id="nsGo">➕ जोड़ें</button></div>
    <div class="card small">👥 साइट स्टाफ़: ${d.users.map(u => `<b>${esc(u.name)}</b> (${esc(u.site || '—')})${u.active === 'Y' ? '' : ' — <span style="color:var(--red)">मोबाइल+PIN डालकर चालू करें</span>'}`).join(' · ')} · <a href="#users">यूज़र्स खोलें</a></div>`;
  if (tab === 'parties') body = d.parties.map(x => `<div class="card"><b>${esc(x.code)}</b>
      <label>नाम</label><input data-p="${x.code}" data-k="name" value="${esc(x.name)}"><div class="row" style="gap:8px"><div style="flex:1"><label>GSTIN</label><input data-p="${x.code}" data-k="gstin" value="${esc(x.gstin)}"></div><div style="flex:1"><label>बिलिंग</label><select data-p="${x.code}" data-k="billing"><option value="GST">GST बिल</option><option value="CASH" ${x.billing === 'CASH' ? 'selected' : ''}>सिर्फ़ नक़द</option></select></div></div>
      <label>पता</label><input data-p="${x.code}" data-k="address" value="${esc(x.address)}"><div class="row" style="gap:8px"><div style="flex:1"><label>राज्य</label><input data-p="${x.code}" data-k="state" value="${esc(x.state)}"></div><div style="flex:1"><label>TDS</label><input data-p="${x.code}" data-k="tds" value="${esc(x.tds)}"></div></div>
      <div style="height:8px"></div><button class="btn sm alt" data-psave="${x.code}">💾 सेव</button></div>`).join('') +
    `<div class="card"><div class="sec">नई पार्टी</div><div class="row" style="gap:8px"><input id="npC" placeholder="कोड"><input id="npN" placeholder="पूरा नाम"></div><div style="height:8px"></div><button class="btn sm alt" id="npGo">➕ जोड़ें</button></div>`;
  if (tab === 'photo') body = `<div class="card"><div class="mini" style="margin-bottom:8px">🔒 लाइव = सिर्फ़ कैमरा (समय + लोकेशन छपेगी) · 🖼️ गैलरी = कैमरा + गैलरी। जिस साइट/काम पर गड़बड़ दिखे, वहाँ लाइव कर दें — कोड बदलने की ज़रूरत नहीं।</div>
      ${Object.keys(d.photoDefault).map(k => `<div class="row" style="align-items:center;padding:6px 0;border-bottom:1px solid var(--line)"><div style="flex:1">${esc(k.startsWith('doc_') ? '📄 ' + (d.docs[k.slice(4)] || k) : ({ work: '⛏️ काम की फ़ोटो', tankDip: '🛢️ टैंकर डिप', tankOut: '🛢️ गाड़ी में डीज़ल (मीटर)', tankIn: '🛢️ टैंकर में आया (स्लिप)', explo: '💥 बारूद', store: '🔩 स्टोर में आया', storeFit: '🔩 मशीन में लगाया', expense: '💸 ख़र्च रसीद', nowork: '🌧️ काम नहीं हुआ', ewbMachine: '🚛 EWB मशीन प्लेट', ewbTrailer: '🚛 EWB ट्रेलर', handover: '🔄 हैंडओवर', breakdown: '🔧 ब्रेकडाउन' }[k] || k))}</div>
      <select data-pm="${k}" style="width:auto;flex:0 0 auto"><option value="live" ${d.photoModes[k] === 'live' ? 'selected' : ''}>🔒 लाइव</option><option value="gallery" ${d.photoModes[k] === 'gallery' ? 'selected' : ''}>🖼️ गैलरी भी</option></select></div>`).join('')}
      <div style="height:10px"></div><button class="btn block alt" id="pmGo">💾 फ़ोटो नियम सेव करें</button></div>`;
  if (tab === 'lock') body = `<div class="card"><div class="sec">महीना बंद / खोलें</div>
      <div class="row" style="gap:8px"><input type="month" id="lM" value="${month0()}"><select id="lS"><option value="ALL">सभी साइट</option>${d.sites.map(s => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join('')}</select></div>
      <div class="mini" style="margin:6px 0">बंद होने के बाद उस महीने की कोई एंट्री नहीं बदलेगी (लेबर की हाज़िरी भी)। बिल बनने के बाद ही बंद करें।</div>
      <div class="row" style="gap:8px"><button class="btn sm alt" id="lGo">🔒 बंद करें</button><button class="btn sm ghost" id="lUn">🔓 खोलें</button></div></div>
    <div class="card" id="lList"><div class="spinner"></div></div>`;
  $app.innerHTML = `<h2>⚙️ साइट सेटिंग</h2><div class="stabs">${tabs.map(x => `<a class="${x[0] === tab ? 'on' : ''}" href="#siteadmin?tab=${x[0]}">${x[1]}</a>`).join('')}</div>` + body;
  const g = (sel, k) => { const o = {}; document.querySelectorAll(`[${sel}="${k}"]`).forEach(el => o[el.dataset.k] = el.value.trim()); return o; };
  if (tab === 'rates') {
    $('aGo').onclick = async () => { try { await api('rateSave', { rate: { party: val('aP'), site: val('aS'), work: val('aW'), unit: val('aU'), rate: val('aR'), fromDate: val('aF') } }); toast('✅ रेट जुड़ा'); META = null; render(); } catch (e) { toast(e.message); } };
    document.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { if (!confirm('यह रेट हटाएँ?')) return; await api('rateSave', { rate: { id: b.dataset.rm, remove: true } }); META = null; render(); });
  }
  if (tab === 'sites') {
    document.querySelectorAll('[data-save]').forEach(b => b.onclick = async () => { const o = g('data-s', b.dataset.save); o.code = b.dataset.save; try { await api('siteSave', { site: o }); toast('✅ सेव'); META = null; } catch (e) { toast(e.message); } });
    document.querySelectorAll('[data-here]').forEach(b => b.onclick = async () => { const p2 = await gps(); if (!p2) return toast('लोकेशन नहीं मिली'); document.querySelector(`[data-s="${b.dataset.here}"][data-k="lat"]`).value = p2.lat.toFixed(6); document.querySelector(`[data-s="${b.dataset.here}"][data-k="lng"]`).value = p2.lng.toFixed(6); toast('📍 भर दी — सेव दबाएँ'); });
    $('nsGo').onclick = async () => { try { await api('siteSave', { site: { code: val('nsC'), name: val('nsN') } }); META = null; render(); } catch (e) { toast(e.message); } };
  }
  if (tab === 'parties') {
    document.querySelectorAll('[data-psave]').forEach(b => b.onclick = async () => { const o = g('data-p', b.dataset.psave); o.code = b.dataset.psave; try { await api('partySave', { party: o }); toast('✅ सेव'); META = null; } catch (e) { toast(e.message); } });
    $('npGo').onclick = async () => { try { await api('partySave', { party: { code: val('npC'), name: val('npN') } }); META = null; render(); } catch (e) { toast(e.message); } };
  }
  if (tab === 'photo') $('pmGo').onclick = async () => { const modes = {}; document.querySelectorAll('[data-pm]').forEach(s => modes[s.dataset.pm] = s.value); try { await api('sitePhotoModes', { modes }); META = null; toast('✅ फ़ोटो नियम सेव'); } catch (e) { toast(e.message); } };
  if (tab === 'lock') {
    const list = async () => { const r = await api('siteLocks'); $('lList').innerHTML = r.items.map(l => `<div class="ent"><span class="ic">🔒</span><div class="main"><b>${esc(l.month)} · ${esc(l.site === 'ALL' ? 'सभी साइट' : l.site)}</b><div class="mini">${esc(l.by)} · ${fmtDT(l.ts)}</div></div></div>`).join('') || '<div class="mini">कोई महीना बंद नहीं</div>'; };
    list();
    $('lGo').onclick = async () => { try { let r = await api('siteLockMonth', { month: val('lM'), site: val('lS') }); if (r.warn) { if (!confirm('इन साइटों पर अभी कागज़/डायरी बाक़ी है:\n' + r.open.join('\n') + '\n\nफिर भी बंद करें?')) return; r = await api('siteLockMonth', { month: val('lM'), site: val('lS'), force: true }); } toast('🔒 बंद'); list(); } catch (e) { toast(e.message); } };
    $('lUn').onclick = async () => { const n = prompt('क्यों खोल रहे हैं?'); if (n === null) return; try { await api('siteLockMonth', { month: val('lM'), site: val('lS'), unlock: true, note: n }); toast('🔓 खुला'); list(); } catch (e) { toast(e.message); } };
  }
};

// ═════════════════ HOME integration ═════════════════
const prevHome = routes.home;
routes.home = async function () {
  await prevHome();
  const u = me(); if (u.role === 'WORKER') return;
  const tiles = document.querySelector('.tiles'); if (!tiles || tiles.querySelector('[href="#site"],[href="#siteroom"],[href="#ewb"],[href="#siteadmin"]')) return;
  const add = [];
  if (can('siteEntry')) add.push(['site', '📔', 'साइट डायरी', 'काम, कागज़, टैंकर, बारूद, ख़र्च', 'gold']);
  if (can('siteView')) add.push(['siteroom', '🏗️', 'साइट कंट्रोल रूम', 'सब साइटें एक नज़र में', can('siteEntry') ? '' : 'gold']);
  if (can('ewbRequest') || can('ewbManage')) add.push(['ewb', '🚛', 'ई-वे बिल', 'मशीन भेजनी है']);
  if (can('siteAdmin')) add.push(['siteadmin', '⚙️', 'साइट सेटिंग', 'रेट कार्ड, साइटें, महीना बंद']);
  tiles.insertAdjacentHTML('afterbegin', add.map(x => `<a class="tile ${x[4] || ''}" href="#${x[0]}"><span class="ic">${x[1]}</span>${esc(x[2])}<small>${esc(x[3])}</small></a>`).join(''));
  if (can('siteView')) {
    try {
      const d = await api('siteDashboard', {}); const host = document.getElementById('homeKpi'); if (!host || document.querySelector('.sitecard')) return;
      const red = d.sites.reduce((a, s) => a + s.red, 0), open = d.sites.filter(s => !s.closed && s.entries).length;
      host.insertAdjacentHTML('beforebegin', `<a class="card sitecard" href="#siteroom" style="display:block;text-decoration:none;color:inherit;background:linear-gradient(135deg,#FFF9EC,#FCEFD0);border:1px solid #EED9A5"><div class="row"><div><div class="sec">🏗️ साइटें · आज</div><div class="big" style="font-size:20px">${d.sites.length} साइट · 👷 ${d.sites.reduce((a, s) => a + s.present, 0)} हाज़िर</div><div class="small muted">${d.sites.map(s => esc(s.name.split(' ')[0]) + (s.red ? ' 🔴' + s.red : ' ✅')).join(' · ')}</div></div><div style="flex:0 0 auto;text-align:right">${red ? `<span class="badge RED">🔴 ${red}</span><br>` : ''}${d.pendingCash.length ? `<span class="badge WATCH" style="margin-top:4px">💸 ${d.pendingCash.length}</span>` : ''}${open ? `<div class="mini">${open} डायरी खुली</div>` : ''}</div></div></a>`);
    } catch (e) {}
  }
};

// flushQueue in app.js handles queued site actions (generic action + payload) — toast text there is generic
})();
