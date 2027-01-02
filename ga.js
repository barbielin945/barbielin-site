// Google Analytics：只統計人次、來源、頁面和按鈕，不送名字，不做廣告追蹤。
(() => {
  if (!/(^|\.)barbielin\.tw$/.test(location.hostname)) return;
  const ID = 'G-C4F8FZKYDZ', s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments) };
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  document.addEventListener('click', e => {
    if (e.target.closest?.('a[href^="mailto:"]')) { gtag('event', 'contact_click'); return }
    const b = e.target.closest?.('button'); if (!b) return;
    const t = b.textContent.trim().replace(/\s+/g, ' '), act = /複製/.test(t) ? 'copy_click' : /下載/.test(t) ? 'download_click' : '';
    if (!act) return;
    const h = t.length <= 4 ? b.closest('article,li,section')?.querySelector('h2,h3,h4')?.textContent.trim() : '';
    gtag('event', act, { button_name: ((h ? h + '：' : '') + t).slice(0, 90) });
  }, true);
})();
