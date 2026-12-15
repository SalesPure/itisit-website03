/* PREVIEW ONLY: color scheme switcher. Not for the live site. */
(function () {
  var T = {
    a: { name: 'A 현재(흑백)' },
    b: { name: 'B 쿨 그래파이트', dot: '#E6EAF0', bgRgb: '10,11,13', surf: '17,19,23',
      map: { '070707': '0A0B0D', '0E0E0D': '121418', '1C1B1A': '1B1E23', '222120': '22252B', '2A2927': '2B2F36', '3A3835': '3A3F47', '55524E': '565C66', '5F5C58': '616772',
        'EFEDE8': 'F1F3F6', 'D6D3CD': 'D5D9DF', 'BDBAB4': 'BEC3CB', 'B9B6B0': 'B6BBC4', 'A6A39D': 'A2A8B1', '8E8B85': '878D97' } },
    c: { name: 'C 블루 포인트', accent: '#4A6CF7', accentText: '#FFFFFF', it: '#6F8BFF' },
    d: { name: 'D 라이트', dot: '#141413', bgRgb: '243,241,236', surf: '252,251,248',
      map: { '070707': 'F3F1EC', '0E0E0D': 'FBFAF7', '1C1B1A': 'E2DFD8', '222120': 'D9D6CF', '2A2927': 'CFCBC3', '3A3835': 'BDB9B1', '55524E': '8F8B84', '5F5C58': '86827B',
        'EFEDE8': '0B0B0A', 'D6D3CD': '2A2927', 'BDBAB4': '3A3936', 'B9B6B0': '45433F', 'A6A39D': '56544F', '8E8B85': '76736D' } },
    e: { name: 'E 앰버 포인트', accent: '#E0A24A', accentText: '#070707', it: '#E0A24A', dot: '#F0E6D2' }
  };
  var key = (new URLSearchParams(location.search).get('t') || '').toLowerCase();
  try { if (T[key]) sessionStorage.setItem('t', key); else key = sessionStorage.getItem('t') || 'a'; } catch (e) { if (!T[key]) key = 'a'; }
  var th = T[key] || T.a, map = th.map || {};
  function swap(s) {
    s = s.replace(/#([0-9A-Fa-f]{6})\b/g, function (m, h) { var n = map[h.toUpperCase()]; return n ? '#' + n : m; });
    if (th.bgRgb) s = s.replace(/rgba\(7,\s*7,\s*7,/g, 'rgba(' + th.bgRgb + ',');
    if (th.surf) s = s.replace(/rgba\(15,\s*15,\s*14,/g, 'rgba(' + th.surf + ',');
    return s;
  }
  if (th.dot) window.__dot = th.dot;
  document.querySelectorAll('[style]').forEach(function (el) {
    var s = el.getAttribute('style');
    var n = swap(s); if (n !== s) el.setAttribute('style', n);
  });
  var link = document.querySelector('link[rel=stylesheet][href$="style.css"]');
  var extra = '';
  if (th.it) extra += 'html .it,html[lang=ko] .it{color:' + th.it + ' !important}';
  if (key === 'd') extra += '.ph img{filter:grayscale(.88) contrast(1.05) brightness(1)}';
  if (link && (th.map || th.bgRgb)) fetch(link.href).then(function (r) { return r.text(); }).then(function (css) {
    var st = document.createElement('style'); st.textContent = swap(css) + extra; document.head.appendChild(st); link.disabled = true;
  }); else if (extra) { var st = document.createElement('style'); st.textContent = extra; document.head.appendChild(st); }
  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;gap:4px;padding:5px;border-radius:999px;background:#111;border:1px solid #444;font:12px/1 system-ui,sans-serif;max-width:96vw;overflow-x:auto;white-space:nowrap';
  Object.keys(T).forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = T[k].name;
    b.style.cssText = 'border:0;border-radius:999px;padding:9px 13px;cursor:pointer;font:inherit;' + (k === key ? 'background:#fff;color:#000' : 'background:transparent;color:#ccc');
    b.onclick = function () { location.href = location.pathname + '?t=' + k + location.hash; };
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
})();
