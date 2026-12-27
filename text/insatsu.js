/* 単元別テキスト（PDF）の「閲覧」「印刷」ボタン。
 *   単元ページ：<script src="text/insatsu.js" data-unit="6-1"></script> で、題の下にボタンを出す。
 *   目次：data-insatsu="PDFの場所" のリンクが、印刷ボタンになる。
 *   パソコンの Chrome・Edge では、押すとそのまま印刷の画面が開く。
 *   スマホ・タブレットやほかのブラウザでは、PDFを開く（そこから印刷する）。 */
(() => {
  const me = document.currentScript, unit = me.dataset.unit;
  const direct = !!window.chrome && /Chrome\//.test(navigator.userAgent) && navigator.pdfViewerEnabled !== false && !/Android|iPhone|iPad|Mobile/.test(navigator.userAgent);
  let frame;
  const print = (a) => {
    const url = a.getAttribute('data-insatsu'), label = a.textContent;
    if (frame) frame.remove();
    a.textContent = '🖨 じゅんび中…';
    const back = () => { a.textContent = label; };
    frame = document.createElement('iframe');
    frame.title = '印刷用テキスト'; frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
    frame.onload = () => setTimeout(() => { back(); try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { location.href = url; } }, 300);
    frame.src = url; document.body.append(frame);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[data-insatsu]');
    if (!a || !direct || e.ctrlKey || e.metaKey || e.shiftKey) return; /* ふつうのリンクとしてPDFを開く */
    e.preventDefault(); print(a);
  });
  if (!unit) return;
  const pdf = new URL(unit + '_text.pdf', me.src).href, box = document.createElement('div');
  box.className = 'txbtn';
  box.innerHTML = `<b>📘 印刷用テキスト</b><a href="${pdf}" target="_blank" rel="noopener" aria-label="この単元のテキストを閲覧（PDF）">👀 閲覧</a><a href="${pdf}" target="_blank" rel="noopener" data-insatsu="${pdf}" aria-label="この単元のテキストを印刷（A4のPDF）">🖨 印刷</a>`;
  const css = document.createElement('style');
  css.textContent = '.txbtn{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin:0 0 16px}.txbtn b{font-size:15px}.txbtn a{display:inline-flex;align-items:center;min-height:44px;padding:6px 18px;border:2px solid var(--green);border-radius:22px;background:var(--bg);color:var(--green);font-size:16px;font-weight:700;text-decoration:none}.txbtn a:hover,.txbtn a:focus-visible{background:var(--green);color:var(--bg);outline:2px solid var(--green);outline-offset:2px}@media print{.txbtn{display:none}}';
  document.head.append(css);
  const h = document.querySelector('header.top .wrap'), hero = h && h.querySelector('.hero');
  if (h) h.insertBefore(box, hero);
})();
