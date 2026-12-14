(() => {
'use strict';
const WA = '27736796299';
const SERVICES = [
  { id: 'braids', name: 'Box braids & knotless', img: 'braids.jpg', price: 'from R600', note: 'Short thick R600 · knotless R700 · long thin R1,500' },
  { id: 'cornrows', name: 'Cornrows', img: 'cornrows.jpg', price: 'Quote at booking', note: 'Price confirmed by your stylist' },
  { id: 'styling', name: 'Wash, treatment & styling', img: 'styling.jpg', price: 'Quote at booking', note: 'Price confirmed by your stylist' },
  { id: 'wigs', name: 'Wigs & dreads', img: 'wigs.jpg', price: 'Quote at booking', note: 'Price confirmed by your stylist' },
  { id: 'lashes', name: 'Lashes & brows', img: 'lashes.jpg', price: 'Quote at booking', note: 'Price confirmed by your stylist' },
  { id: 'nails', name: 'Nails & pedicure', img: 'nails.jpg', price: 'Quote at booking', note: 'Price confirmed by your stylist' },
];
// names taken from public Google reviews; specialities are placeholders to confirm with the salon
const STYLISTS = [
  { id: 'neo', name: 'Neo', does: ['braids', 'cornrows'], line: 'Braids & cornrows' },
  { id: 'pretty', name: 'Pretty', does: ['braids', 'styling'], line: 'Knotless & styling' },
  { id: 'agnes', name: 'Agnes', does: ['cornrows', 'styling', 'braids'], line: 'Cornrows & treatments' },
  { id: 'tinashe', name: 'Tinashe', does: ['wigs', 'styling'], line: 'Wigs & dreads' },
  { id: 'mimi', name: 'Mimi', does: ['lashes'], line: 'Lashes & brows' },
  { id: 'bella', name: 'Bella', does: ['nails'], line: 'Nails & pedicure' },
];
const TIMES = ['08:30', '10:00', '11:30', '13:00', '14:30', '16:00'];
const HOURS = [['Monday', 'Closed'], ['Tuesday', '08:30 to 18:00'], ['Wednesday', '08:30 to 18:00'], ['Thursday', '08:30 to 18:00'], ['Friday', '08:30 to 18:00'], ['Saturday', '08:30 to 18:00'], ['Sunday', '08:30 to 18:00']];
const OPEN = d => d !== 1; // JS getDay(): 1 = Monday

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'afrihair-demo-bookings';
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const taken = (sid, date, t) => hash(sid + date + t) % 3 === 0 || saved().some(b => b.sid === sid && b.date === date && b.t === t);
const passed = (date, t) => { const n = new Date(); return date === iso(n) && t <= `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`; };
const openSlots = (sid, date) => TIMES.filter(t => !taken(sid, date, t) && !passed(date, t));
const nextDays = () => Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
const status = s => { const d = new Date(); if (!OPEN(d.getDay())) return ['off', 'Closed today']; return openSlots(s.id, iso(d)).length ? ['free', 'Free today'] : ['busy', 'Fully booked today']; };

// page content
$('#svcGrid').innerHTML = SERVICES.map((s, i) => `<button class="svc rv" data-d="${i % 3}" data-book data-svc="${s.id}"><img src="assets/${s.img}" alt="${s.name}" loading="lazy"><span class="go">Book this</span><span class="t"><b>${s.name}</b><small>${s.price}</small></span></button>`).join('');
$('#styGrid').innerHTML = STYLISTS.map((s, i) => `<article class="sty rv" data-d="${i % 3}"><div class="av">${s.name[0]}</div><b>${s.name}</b><small>${s.line}</small><span class="pill" data-st="${s.id}"><i></i></span><button class="btn btn-purple btn-sm" data-book data-sty="${s.id}">Book ${s.name}</button></article>`).join('');
const today = new Date().getDay();
$('#hours').innerHTML = HOURS.map(([d, h], i) => `<li class="${(i + 1) % 7 === today ? 'today' : ''}"><span>${d}</span><span>${h}</span></li>`).join('');
function paint() {
  STYLISTS.forEach(s => { const [c, l] = status(s); const p = $(`[data-st="${s.id}"]`); p.className = 'pill ' + c; p.innerHTML = `<i></i>${l}`; });
}
paint();

// nav, reveal, mobile bar
const nav = $('.nav'), mbar = $('.mbar');
addEventListener('scroll', () => { nav.classList.toggle('solid', scrollY > 40); mbar.classList.toggle('show', scrollY > innerHeight * .6); }, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv').forEach(el => io.observe(el));

// booking modal
const M = $('#modal'), body = $('#mBody'), nextBtn = $('#mNext'), backBtn = $('#mBack');
const STEPS = ['Service', 'Stylist', 'Time', 'Your details', 'Confirm'];
let st = {}, step = 0, lastFocus;
function open(pre = {}) {
  lastFocus = document.activeElement;
  st = { svc: pre.svc || null, sty: pre.sty || null, date: null, t: null, name: '', phone: '' };
  if (st.sty && st.sty !== 'any' && !st.svc) st.svc = null;
  step = 0; M.hidden = false; document.body.style.overflow = 'hidden'; render(); $('#mClose').focus();
}
function close() { M.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); paint(); }
const stylistsFor = svc => STYLISTS.filter(s => !svc || s.does.includes(svc));
function render() {
  $('#mStep').textContent = `Step ${Math.min(step + 1, 5)} of 5`;
  $('#mTitle').textContent = ['What are you booking?', 'Who would you like?', 'Pick a time', 'Your details', 'Check and confirm'][step];
  $('#mDots').innerHTML = STEPS.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('');
  backBtn.style.visibility = step === 0 ? 'hidden' : 'visible';
  nextBtn.textContent = step === 4 ? 'Confirm on WhatsApp' : 'Next';
  nextBtn.hidden = false; backBtn.hidden = false;
  if (step === 0) body.innerHTML = SERVICES.map(s => `<button class="opt ${st.svc === s.id ? 'sel' : ''}" data-svc="${s.id}"><span><b>${s.name}</b><small>${s.note}</small></span><em>${s.price}</em></button>`).join('');
  if (step === 1) body.innerHTML = `<button class="opt ${st.sty === 'any' ? 'sel' : ''}" data-sty="any"><span><b>First available</b><small>We'll find you the earliest slot</small></span></button>` +
    stylistsFor(st.svc).map(s => { const [c, l] = status(s); return `<button class="opt ${st.sty === s.id ? 'sel' : ''}" data-sty="${s.id}"><span><b>${s.name}</b><small>${s.line}</small></span><span class="pill ${c}" style="margin:0"><i></i>${l}</span></button>`; }).join('');
  if (step === 2) renderTime();
  if (step === 3) body.innerHTML = `<label class="field"><span>Your name</span><input id="fName" autocomplete="name" value="${st.name.replace(/"/g, '&quot;')}"></label><label class="field"><span>Cell number</span><input id="fPhone" inputmode="tel" autocomplete="tel" value="${st.phone.replace(/"/g, '&quot;')}"></label><p class="err" id="fErr" hidden></p><p class="note">Used only to open your WhatsApp message. Nothing is stored on a server.</p>`;
  if (step === 4) { const s = SERVICES.find(x => x.id === st.svc), y = STYLISTS.find(x => x.id === st.sty); body.innerHTML = `<div class="sum"><div><span>Service</span><b>${s.name}</b></div><div><span>Stylist</span><b>${y.name}</b></div><div><span>When</span><b>${fmtDate(st.date)} · ${st.t}</b></div><div><span>Price</span><b>${s.price}</b></div><div><span>Name</span><b>${st.name}</b></div></div><p class="note">Press confirm and WhatsApp opens with this booking ready to send. Price is confirmed by the salon.</p>`; }
  gate();
}
const fmtDate = ds => new Date(ds + 'T00:00').toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' });
function renderTime() {
  const pool = st.sty === 'any' ? stylistsFor(st.svc) : [STYLISTS.find(s => s.id === st.sty)];
  const days = nextDays();
  if (!st.date) st.date = iso(days.find(d => OPEN(d.getDay()) && pool.some(s => openSlots(s.id, iso(d)).length)) || days[1]);
  const slotsFor = date => TIMES.map(t => { const who = pool.find(s => !taken(s.id, date, t) && !passed(date, t)); return { t, who }; });
  body.innerHTML = `<div class="days">${days.map(d => { const i = iso(d), ok = OPEN(d.getDay()) && pool.some(s => openSlots(s.id, i).length); return `<button class="day ${i === st.date ? 'sel' : ''}" data-date="${i}" ${ok ? '' : 'disabled'}><small>${d.toLocaleDateString('en-ZA', { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-ZA', { month: 'short' })}</small></button>`; }).join('')}</div><div class="slots">${slotsFor(st.date).map(({ t, who }) => `<button class="slot ${st.t === t ? 'sel' : ''}" data-t="${t}" ${who ? '' : 'disabled'}>${t}</button>`).join('')}</div><p class="note" style="margin-top:12px">Greyed times are taken. Sample availability for this demo.</p>`;
  st._who = slotsFor(st.date);
}
function gate() { nextBtn.disabled = [!st.svc, !st.sty, !(st.date && st.t), false, false][step]; }

body.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.svc) { st.svc = b.dataset.svc; if (st.sty && st.sty !== 'any' && !STYLISTS.find(s => s.id === st.sty).does.includes(st.svc)) st.sty = null; st.t = null; render(); }
  else if (b.dataset.sty) { st.sty = b.dataset.sty; st.t = null; st.date = null; render(); }
  else if (b.dataset.date) { st.date = b.dataset.date; st.t = null; renderTime(); gate(); }
  else if (b.dataset.t) { st.t = b.dataset.t; $$('.slot', body).forEach(x => x.classList.toggle('sel', x === b)); gate(); }
});
nextBtn.onclick = () => {
  if (step === 3) {
    st.name = $('#fName').value.trim(); st.phone = $('#fPhone').value.trim();
    const err = $('#fErr'); const digits = st.phone.replace(/\D/g, '');
    if (st.name.length < 2 || digits.length < 9) { err.hidden = false; err.textContent = 'Please add your name and a valid cell number.'; return; }
  }
  if (step === 2 && st.sty === 'any') { const hit = st._who.find(x => x.t === st.t); st.sty = hit.who.id; }
  if (step === 4) return finish();
  step++; render();
};
backBtn.onclick = () => { if (step === 2 && st.sty && STYLISTS.length) { /* keep choice */ } step--; render(); };
function finish() {
  const s = SERVICES.find(x => x.id === st.svc), y = STYLISTS.find(x => x.id === st.sty);
  const list = saved(); list.push({ sid: y.id, date: st.date, t: st.t }); localStorage.setItem(KEY, JSON.stringify(list));
  const msg = `Hi Afrihair, I'd like to book:\n${s.name}\nStylist: ${y.name}\n${fmtDate(st.date)} at ${st.t}\nName: ${st.name}\nCell: ${st.phone}\nThank you!`;
  const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  $('#mTitle').textContent = 'Almost done'; $('#mStep').textContent = 'Booked'; $('#mDots').innerHTML = STEPS.map(() => '<i class="on"></i>').join('');
  body.innerHTML = `<div class="done"><div class="tick">✓</div><p><b>${y.name} · ${fmtDate(st.date)} at ${st.t}</b></p><p class="note" style="margin:8px 0 18px">Press send in WhatsApp to lock it in.</p><a class="btn btn-pink" href="${url}" target="_blank" rel="noopener">Open WhatsApp</a></div>`;
  nextBtn.hidden = true; backBtn.hidden = true; paint();
}
$('#mClose').onclick = close;
M.addEventListener('click', e => { if (e.target === M) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !M.hidden) close(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-book]'); if (!b || b.closest('#modal')) return;
  e.preventDefault();
  open({ svc: b.dataset.svc, sty: b.dataset.sty || (b.dataset.book === 'any' ? 'any' : null) });
  if (st.svc && st.sty) { step = 2; render(); } else if (st.svc) { step = 1; render(); } else if (st.sty) { step = 0; render(); }
});
})();
