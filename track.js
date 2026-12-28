// VIP 使用紀錄：只送名字、工具包、動作、按鈕名稱。不送密語，也不送填寫的內容。
(() => {
  const LIVE = 'https://script.google.com/macros/s/AKfycbxQ2AAjmrc1WhpJZAUXuS7taM798J265h0pIj0G_OTon2WIes10A8npUnDVOzs8kc3-yQ/exec';
  const h = location.hostname;
  const URL_ = /(^|\.)barbielin\.tw$/.test(h) ? LIVE : /^(localhost|127\.0\.0\.1)$/.test(h) ? '/log' : '';
  const kit = document.currentScript.dataset.kit;
  if (!URL_ || !kit) return;
  const mem = {};
  const get = k => { try { return localStorage.getItem(k) || mem[k] || '' } catch { return mem[k] || '' } };
  const set = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v) } catch {} };
  let vid = get('vip-vid');
  if (!vid) { vid = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join(''); set('vip-vid', vid) }
  const send = (act, item) => {
    try {
      fetch(URL_, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ vid, kit, act, name: get('vip-nick'), item: String(item || '').slice(0, 60) }) }).catch(() => {});
    } catch {}
  };

  // 進場／回訪
  let typed = null, opened = false;
  document.addEventListener('submit', e => { if (e.target.id === 'gf') typed = document.getElementById('nick').value.trim().slice(0, 12) }, true);
  const onOpen = () => {
    if (opened || !document.body.classList.contains('open')) return;
    opened = true;
    if (typed) set('vip-nick', typed);
    send(typed === null ? '回訪' : '進場');
    if (typed === null && !get('vip-notice')) {
      const p = document.createElement('p');
      p.className = 'vip-notice bar'; p.textContent = document.querySelector('.vip-notice')?.textContent || '';
      document.getElementById('box').prepend(p);
    }
    set('vip-notice', '1');
  };
  new MutationObserver(onOpen).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // 記住剛按的按鈕，在按鈕文字變成「已複製」之前先讀
  let label = '', at = 0;
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button,a,[role=button],summary');
    if (b) { label = (b.getAttribute('aria-label') || b.textContent || '').trim().replace(/\s+/g, ' '); at = Date.now();
      // 只寫「複製」的按鈕分不出是哪顆，加上所在區塊的標題
      if (label.length <= 4) { const t = b.closest('article,li,section')?.querySelector('h2,h3,h4')?.textContent.trim(); if (t) label = t.slice(0, 40) + '：' + label } }
    const a = e.target.closest?.('a[download]');
    if (a) file(a);
  }, true);
  const last = () => Date.now() - at < 15000 ? label : '';
  const recent = {};
  const once = (act, item) => { const k = act + item, n = Date.now(); if (n - (recent[k] || 0) < 1500) return; recent[k] = n; send(act, item) };
  const file = a => once('下載', a.getAttribute('download') || last() || '檔案');

  const cb = navigator.clipboard;
  for (const m of ['writeText', 'write']) if (cb?.[m]) {
    const f = cb[m].bind(cb);
    try { cb[m] = (...x) => { const n = last() || '指令', r = f(...x); r.then(() => once('複製', n), () => {}); return r } } catch {}
  }
  // 按鈕用舊式複製，或同學自己選字複製
  document.addEventListener('copy', () => { if (opened) once('複製', Date.now() - at < 1000 && label ? label : '自己選字複製') });
  // 程式產生的下載連結不在頁面上，要從這裡接
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute('download') && !this.isConnected) file(this); return click.call(this) };
})();
