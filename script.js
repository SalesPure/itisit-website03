/* It's IT Inc. — site script: background dots, section reveals, language switch, contact form */
(function () {
'use strict';
class DCLogic {}
class Component extends DCLogic {
componentDidMount() {
this.tries = 0; this.mx = 0; this.my = 0;
this.onMove = (e) => {
this.mx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
this.my = e.clientY / Math.max(1, window.innerHeight) - 0.5;
};
document.addEventListener('mousemove', this.onMove);
document.documentElement.classList.add('m');
this.boot();
}
componentWillUnmount() {
this.stopped = true;
if (this.raf) cancelAnimationFrame(this.raf);
document.removeEventListener('mousemove', this.onMove);
}
boot() {
if (this.stopped) return;
var q = (x) => document.querySelector(x);
var el = { cv: q('[data-bg]'), wrap: q('[data-stage-wrap]'), stage: q('[data-stage]'), hero: q('[data-hero-layer]'), form: q('[data-form-layer]'), word: q('[data-wordmark]'), clock: q('[data-clock]'), secs: document.querySelectorAll('[data-form]') };
if (!el.cv || !el.wrap || !el.stage || !el.hero || !el.form || !el.word || !el.secs.length) {
if (this.tries++ < 200) this.raf = requestAnimationFrame(() => this.boot());
return;
}
this.run(el);
}
run(el) {
var small = window.innerWidth < 760, cv = el.cv, ctx = cv.getContext('2d'), N = small ? 7000 : 10000, LAT = small ? 17 : 21, HALF = (LAT - 1) / 2, ROWS = N / 125 - 1, dots = [], i, PI = Math.PI;
var clamp = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
for (i = 0; i < N; i++) {
var ph = (Math.random() - 0.5) * PI * 0.9, th = Math.random() * PI * 2;
dots.push({ b: Math.random() < 0.05, R: 150 + Math.random() * 700, th: th, th0: th, cp: Math.cos(ph), sp: Math.sin(ph), v: 0.0001 + Math.random() * 0.0004, a: 0.16 + Math.random() * 0.5, z0: 0.5 + Math.random() * 0.5, dl: Math.random() * 0.25, u: Math.random(), zz: Math.random() * 1600, tx: 0, ty: 0, has: false, wx: 0, wy: 0, whas: false, lx: 0, ly: 0, la: 0, ls: 1, ox: 0, oy: 0, oa: 0, os: 1 });
}
var forms = [];
for (i = 0; i < el.secs.length; i++) forms.push({ el: el.secs[i], f: +el.secs[i].getAttribute('data-form'), hd: el.secs[i].querySelector('.hd') });
var W = 0, H = 0, baseH = 0, stat = null, dpr = 1, fontsOk = false, needHero = true, needWord = true, sx = 0, sy = 0, ps = 0, last = 0, T = 0, clockAt = -1000, cur = 0, tr = 2, placed = false, gain = 1;
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fontsOk = true; needHero = needWord = true; });
else fontsOk = true;
window.addEventListener('resize', () => { needHero = needWord = true; });
window.__itisitRebuild = () => { needHero = needWord = true; };
var sample = (els, org, w, h) => {
w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
var tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
var tc = tmp.getContext('2d');
tc.fillStyle = '#fff'; tc.textAlign = 'center'; tc.textBaseline = 'middle';
for (var e = 0; e < els.length; e++) {
var r = els[e].getBoundingClientRect(), cs = getComputedStyle(els[e]), txt = els[e].textContent;
if (cs.textTransform === 'uppercase') txt = txt.toUpperCase();
tc.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
if ('letterSpacing' in tc) tc.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
tc.fillText(txt, r.left - org.left + r.width / 2, r.top - org.top + r.height / 2);
}
var data = tc.getImageData(0, 0, w, h).data, t = [];
for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 90) t.push(x, y);
var n = t.length / 2, order = [];
for (var a = 0; a < n; a++) order.push(a);
for (var b = n - 1; b > 0; b--) { var c = Math.floor(Math.random() * (b + 1)); var sw = order[b]; order[b] = order[c]; order[c] = sw; }
return { t: t, order: order, n: Math.min(n, Math.floor(N * 0.94)) };
};
var buildHero = () => {
var r = el.stage.getBoundingClientRect(), g = sample(el.form.querySelectorAll('[data-stat]'), r, r.width, r.height);
for (var d = 0; d < N; d++) { if (d < g.n) { dots[d].tx = g.t[g.order[d] * 2]; dots[d].ty = g.t[g.order[d] * 2 + 1]; dots[d].has = true; } else dots[d].has = false; }
};
var buildWord = () => {
var r = el.word.getBoundingClientRect(), g = sample([el.word], r, r.width, r.height);
for (var d = 0; d < N; d++) { var o = dots[N - 1 - d]; if (d < g.n) { o.wx = g.t[g.order[d] * 2]; o.wy = g.t[g.order[d] * 2 + 1]; o.whas = true; } else o.whas = false; }
};
var hm = 0, hs = 0, stageTop = 0, wTop = 0, wLeft = 0, wOp = 0, k = 1, vh = 0;
var cay = 1, say = 0, cax = 1, sax = 0, q1 = { x: 0, y: 0, a: 0, s: 0 }, q2 = { x: 0, y: 0, a: 0, s: 0 };
var RT = [0.22, -0.16, 0.11], RR = [300, 430, 560];
var P = (f, o, idx, q) => {
var x, y, z, y1, z1, x1, z2, den, sc, ang;
if (f === 0) {
var R = o.R * k, ct = Math.cos(o.th), sn = Math.sin(o.th);
x = R * o.cp * ct; y = R * o.sp; z = R * o.cp * sn;
x1 = x * cay + z * say; z1 = -x * say + z * cay; y1 = y * cax - z1 * sax; z2 = y * sax + z1 * cax;
den = 1100 + z2;
if (den < 260) { q.a = 0; q.x = W * 0.56; q.y = stageTop + baseH * 0.5; q.s = 1; return; }
sc = 1100 / den;
q.x = W * 0.56 + x1 * sc + sx * 40 * sc; q.y = stageTop + baseH * 0.5 + y1 * sc + sy * 40 * sc;
q.a = o.a * Math.min(sc, 1.5); q.s = Math.min(3.4, (0.7 + o.z0) * sc);
if (hm > 0.001) {
var raw = clamp((hm - o.dl) / (1 - o.dl)), ez = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
if (o.has) { q.x += (o.tx - q.x) * ez; q.y += (stageTop + o.ty - q.y) * ez; q.a += (0.95 - q.a) * ez; q.s = q.s * (1 - ez) + 1.7 * ez; }
else { var fd = Math.max(0, 1 - ez * 2.5); q.a *= fd; q.s *= fd; }
}
q.a *= 1 - hs;
} else if (f === 1) {
var gx, gz;
if (small) { gx = ((idx % 70) / 69 - 0.5) * 1700 * k; gz = ((idx / 70) | 0) / 99 * 1150 + 80; y = (580 + Math.sin(gx * 0.016 + T * 0.9) * 54 + Math.cos(gz * 0.012 + T * 0.7) * 54) * k; }
else { gx = ((idx % 125) / 124 - 0.5) * 2600 * k; gz = ((idx / 125) | 0) / ROWS * 1700 + 80; y = (250 + Math.sin(gx * 0.0055 + T * 0.9) * 46 + Math.cos(gz * 0.007 + T * 0.7) * 46) * k; }
sc = 640 / (640 + gz);
q.x = W * 0.5 + gx * sc + sx * 70 * sc; q.y = vh * 0.5 + y * sc + sy * 24;
q.a = o.a * 0.95 * Math.min(1, sc * 1.6) * gain * (small ? 1.25 : 1); q.s = 0.6 + sc * 1.7;
} else if (f === 2) {
if (idx >= LAT * LAT * LAT) { q.a = 0; q.x = W * 0.8; q.y = vh * 0.5; q.s = 1; return; }
var ck = (small ? 38 : 29) * k; x = (idx % LAT - HALF) * ck; y = (((idx / LAT) | 0) % LAT - HALF) * ck; z = (((idx / (LAT * LAT)) | 0) - HALF) * ck;
ang = T * 0.22 + sx * 1.1; var c1 = Math.cos(ang), s1 = Math.sin(ang), ax2 = 0.5 + sy * 0.7, c2 = Math.cos(ax2), s2 = Math.sin(ax2);
x1 = x * c1 + z * s1; z1 = -x * s1 + z * c1; y1 = y * c2 - z1 * s2; z2 = y * s2 + z1 * c2;
sc = 1100 / (1100 + z2);
q.x = W * (small ? 0.5 : 0.76) + x1 * sc; q.y = vh * 0.5 + y1 * sc;
q.a = o.a * 1.15 * Math.min(sc, 1.4) * (0.55 + 0.45 * Math.sin(x * 0.02 + T * 2)) * gain * (small ? 1.5 : 1); q.s = 1.7 * sc * (small ? 1.5 : 1);
} else if (f === 3) {
var rr = (200 + o.u * 560) * k; z = (((o.zz - T * 240) % 1600) + 1600) % 1600; sc = 420 / (z + 70);
q.x = W * 0.5 + Math.cos(o.th0) * rr * sc + sx * 60; q.y = vh * 0.5 + Math.sin(o.th0) * rr * sc + sy * 60;
q.a = Math.min(1, o.a * 1.9 * (1 - z / 1600)) * Math.min(1, z / 160) * gain; q.s = Math.min(3.8, 0.6 + sc * 1.0);
} else if (f === 4) {
var ri = idx % 3, rad = RR[ri] * k; ang = o.th0 + T * RT[ri];
x = Math.cos(ang) * rad; z = Math.sin(ang) * rad; y = o.sp * 16;
y1 = y * 0.4085 - z * 0.9128; z1 = y * 0.9128 + z * 0.4085;
if (ri) { var za = ri === 1 ? 1.05 : -1.05, cz = Math.cos(za), sz2 = Math.sin(za), xx = x * cz - y1 * sz2; y1 = x * sz2 + y1 * cz; x = xx; }
x1 = x * cay + z1 * say; z2 = -x * say + z1 * cay; var y2 = y1 * cax - z2 * sax; z2 = y1 * sax + z2 * cax;
sc = 1100 / (1100 + z2);
q.x = W * 0.82 + x1 * sc; q.y = vh * 0.48 + y2 * sc;
q.a = o.a * 1.1 * Math.min(sc, 1.4) * gain; q.s = 1.5 * sc;
} else if (f === 5) {
var st = idx % 6, env = Math.sin(o.u * PI);
q.x = (o.u * 1.3 - 0.15) * W + sx * 40; q.y = vh * 0.8 + Math.sin(o.u * 9 + T * 1.1 + st * 0.55) * (60 + st * 22) * env * k + o.sp * 10;
q.a = o.a * 0.8; q.s = 1.4;
} else {
q.x = wLeft + o.wx; q.y = wTop + o.wy; q.a = o.whas ? 0.95 * (1 - wOp) : 0; q.s = 1.9;
}
};
var frame = (now) => {
if (this.stopped) return;
this.raf = requestAnimationFrame(frame);
vh = window.innerHeight;
var nb = vh, ns = false, j;
if (nb !== baseH || ns !== stat || cv.clientWidth !== W) {
baseH = nb; stat = ns; dpr = Math.min(window.devicePixelRatio || 1, 1.5);
el.wrap.style.height = (stat ? baseH + 240 : Math.round(baseH * 3)) + 'px';
el.stage.style.height = (stat ? baseH + 240 : baseH) + 'px';
el.hero.style.height = baseH + 'px';
el.form.style.top = stat ? baseH + 'px' : '0px';
cv.style.position = stat ? 'absolute' : 'fixed';
cv.style.height = stat ? baseH + 'px' : '100vh';
W = cv.clientWidth; H = cv.clientHeight;
cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
needHero = needWord = true;
if (!placed) { placed = true; for (j = 0; j < N; j++) { dots[j].lx = W * 0.5; dots[j].ly = vh * 0.5; } }
}
var rv = document.querySelectorAll('.rv:not(.in),.hd:not(.in),.stag:not(.in)');
for (j = 0; j < rv.length; j++) if (rv[j].getBoundingClientRect().top < vh * 0.8) rv[j].classList.add('in');
var dt = last ? Math.min(now - last, 50) / 16.7 : 1; last = now; T += dt * 0.0167;
if (el.clock && now - clockAt > 500) { clockAt = now; try { el.clock.textContent = 'KST ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Seoul' }); } catch (err) {} }
var rect = el.wrap.getBoundingClientRect();
var pt = stat ? 0 : clamp(-rect.top / Math.max(1, rect.height - baseH));
ps += (pt - ps) * (1 - Math.pow(0.9, dt));
if (Math.abs(pt - ps) < 0.0005) ps = pt;
hm = stat ? 0 : clamp((ps - 0.06) / 0.6); hs = stat ? 0 : clamp((ps - 0.66) / 0.14);
el.hero.style.opacity = stat ? 1 : clamp(1 - ps * 4.5);
el.hero.style.transform = 'translateY(' + (-ps * 90) + 'px)';
el.hero.style.pointerEvents = ps > 0.2 ? 'none' : 'auto';
el.form.style.opacity = stat ? 1 : hs;
stageTop = stat ? 0 : el.stage.getBoundingClientRect().top;
if (fontsOk && !stat && W > 0) {
if (needHero) { buildHero(); needHero = false; }
if (needWord) { buildWord(); needWord = false; }
}
var tf = 0, hdEl = null;
if (!stat) for (j = 0; j < forms.length; j++) {
var fe = forms[j].el, ft = fe.getBoundingClientRect().top;
if (forms[j].f === 6 ? (vh - ft) > Math.min(vh, fe.offsetHeight) * 0.3 : ft < vh * (forms[j].f === 3 ? 0.42 : 0.8)) { tf = forms[j].f; hdEl = forms[j].hd; }
}
var gT = 1;
if (hdEl && tf > 0 && tf < 5) { var hr = hdEl.getBoundingClientRect(); gT = ((small ? 0.16 : 0.26) + (small ? 0.84 : 0.74) * clamp(hr.bottom / (vh * 0.5))) * (0.45 + 0.55 * clamp((vh * 0.9 - hr.top) / (vh * 0.3))); }
if (!hdEl && tf === 2) gT = small ? 0.66 : 0.5;
gain += (gT - gain) * (1 - Math.pow(0.94, dt));
if (tf !== cur) {
for (j = 0; j < N; j++) { var d0 = dots[j]; d0.ox = d0.lx; d0.oy = d0.ly; d0.oa = d0.la; d0.os = d0.ls; }
cur = tf; tr = 0;
}
if (tr < 2) tr += dt / 115;
var wr = el.word.getBoundingClientRect(); wTop = wr.top; wLeft = wr.left;
var wT = stat ? 1 : (cur === 6 && tr >= 1 ? 1 : 0);
wOp += (wT - wOp) * (1 - Math.pow(0.93, dt));
if (Math.abs(wT - wOp) < 0.003) wOp = wT;
el.word.style.opacity = wOp;
sx += (this.mx - sx) * 0.05; sy += (this.my - sy) * 0.05;
var ay = sx * 1.1, ax = sy * 0.7; cay = Math.cos(ay); say = Math.sin(ay); cax = Math.cos(ax); sax = Math.sin(ax);
k = Math.max(0.5, Math.min(1.2, W / 1400));
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, W, H);
ctx.fillStyle = '#E6EAF0';
var moving = tr < 1, wasB = false;
for (j = 0; j < N; j++) {
var o = dots[j];
o.th += o.v * dt;
P(cur, o, j, q1);
var x = q1.x, y = q1.y, al = q1.a, sz = q1.s;
if (moving) {
var raw = clamp((tr - o.dl * 1.2) / 0.7);
if (raw < 1) {
var e = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
var dx = x - o.ox, dy = y - o.oy, len = Math.sqrt(dx * dx + dy * dy) || 1, arc = Math.sin(PI * e), bend = arc * (o.u - 0.5) * Math.min(260, len * 0.5);
x = o.ox + dx * e - dy / len * bend; y = o.oy + dy * e + dx / len * bend;
al = (o.oa + (al - o.oa) * e) * (1 - 0.4 * arc); sz = o.os + (sz - o.os) * e;
}
}
o.lx = x; o.ly = y; o.la = al; o.ls = sz;
if (al < 0.012 || y < -4 || y > H + 4) continue;
if (small) { sz = Math.max(0.7, sz * 0.6); al *= 0.8; }
if (o.b !== wasB) { wasB = o.b; ctx.fillStyle = wasB ? '#5B7BFF' : '#E6EAF0'; }
if (o.b) { al *= 1.6; sz *= 1.35; }
ctx.globalAlpha = al > 1 ? 1 : al;
ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
}
ctx.globalAlpha = 1;
};
this.raf = requestAnimationFrame(frame);
}
renderVals() {
return {};
}
}

var page = new Component();
function start() { page.componentDidMount(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

/* ---- language: one address per language ("/" English, "/ko/" Korean; ko/index.html is built by tools/build_ko.py) ---- */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('a[data-lang]');
  if (!b || !location.hash) return;
  e.preventDefault();
  location.href = b.getAttribute('href') + location.hash;
});

/* ---- count-up for plain-text numbers (not the dot-formed hero numbers) ---- */
(function () {
  var els = document.querySelectorAll('[data-count]');
  if (!els.length || !('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; io.unobserve(el);
      var m = /^(\d+)(.*)$/.exec(el.textContent.trim()); if (!m) return;
      var to = +m[1], suf = m[2], dur = to > 50 ? 1500 : 900, t0 = 0;
      el.textContent = '0' + suf;
      setTimeout(function () {
        requestAnimationFrame(function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(to * e) + suf;
          if (p < 1) requestAnimationFrame(step);
        });
      }, 350);
    });
  }, { threshold: 0.6 });
  els.forEach(function (el) { io.observe(el); });
})();

/* ---- contact form ---- */
var MSG = {
  en: { sending: 'Sending…', ok: 'Thank you. We will reply within one business day.', missing: 'Please fill in your name, email and message.', fail: 'Sorry, that did not send. Please email salespure@itisitinc.com.' },
  ko: { sending: '보내는 중…', ok: '감사합니다. 영업일 기준 하루 안에 답변드리겠습니다.', missing: '이름, 이메일, 내용을 입력해 주세요.', fail: '전송에 실패했습니다. salespure@itisitinc.com 으로 메일 부탁드립니다.' }
};
document.addEventListener('submit', function (e) {
  var form = e.target;
  if (!form || form.id !== 'contact-form') return;
  e.preventDefault();
  var t = MSG[document.documentElement.lang === 'ko' ? 'ko' : 'en'], status = document.getElementById('form-status');
  var data = Object.fromEntries(new FormData(form));
  if (!data.name || !data.email || !data.message || !form.checkValidity()) { status.textContent = t.missing; return; }
  var btn = form.querySelector('button[type=submit]');
  btn.disabled = true; status.textContent = t.sending;
  fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
    .then(function (r) { if (!r.ok) throw new Error(String(r.status)); status.textContent = t.ok; form.reset(); })
    .catch(function () { status.textContent = t.fail; })
    .then(function () { btn.disabled = false; });
});
})();
