/* PREVIEW ONLY: accent color switcher for emphasized words. Not for the live site. */
(function () {
  var A = [['0', '포인트 없음', ''], ['1', '아이스 실버', '#9DB3C8'], ['2', '시안', '#6FD3D8'], ['3', '시그널 그린', '#86E0A0'], ['4', '샴페인', '#D8C6A2'], ['5', '앰버', '#E0A24A']];
  var st = document.createElement('style'); document.head.appendChild(st);
  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;gap:4px;padding:5px;border-radius:999px;background:#111;border:1px solid #444;font:12px/1 system-ui,sans-serif;max-width:96vw;overflow-x:auto;white-space:nowrap';
  function set(k) {
    var c = ''; A.forEach(function (a) { if (a[0] === k) c = a[2]; });
    st.textContent = c ? 'html .it,html[lang=ko] .it{color:' + c + ' !important}' : '';
    try { sessionStorage.setItem('acc', k); } catch (e) {}
    [].forEach.call(bar.children, function (b) { var on = b.dataset.k === k; b.style.background = on ? '#fff' : 'transparent'; b.style.color = on ? '#000' : '#ccc'; });
  }
  A.forEach(function (a) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = a[0];
    b.innerHTML = (a[2] ? '<i style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:' + a[2] + '"></i>' : '') + a[1];
    b.style.cssText = 'border:0;border-radius:999px;padding:9px 13px;cursor:pointer;font:inherit';
    b.onclick = function () { set(a[0]); };
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
  var k = '0'; try { k = sessionStorage.getItem('acc') || '0'; } catch (e) {}
  set(k);
})();
