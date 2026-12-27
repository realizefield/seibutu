/* 単元別テキスト（印刷用・A4）のPDFを作る。
 *   単元ページの本文（解説・図・必須ポイント）と赤シートまとめ S を、そのまま紙の形に組みなおす。
 *   文章は単元ページから取るので、ここには書かない。直すときは単元ページを直して作り直す。
 *   赤い字は、市販の赤シートを重ねると消える色にしてある。
 * 使い方:
 *   npm i playwright qrcode   （このフォルダの外でよい。NODE_PATH で指定）
 *   KAKUNIN_FONT=BIZ UDPゴシックを r.ttf（Regular）・b.ttf（Bold）の名前で置いたフォルダ
 *   node build_text.js [単元番号 ...]     … 番号なしなら全単元
 */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), QR = require('qrcode');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.resolve(__dirname, '..');
const FONT = process.env.KAKUNIN_FONT, SITE = 'https://realizefield.github.io/seibutu/';
const IMG_W = 1100; /* 写真・イラストの横幅（印刷に足りる大きさまで小さくする） */
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const units = () => fs.readdirSync(ROOT).filter(f => /^K?\d+-[1-9]\d*_.*\.html$|^1-0_busshitsu\.html$/.test(f));

const CSS = (foot) => `
@font-face{font-family:B;src:url(r.ttf)}@font-face{font-family:B;font-weight:700;src:url(b.ttf)}
@page{size:A4;margin:12mm 14mm 15mm;
 @bottom-left{content:"${foot}";font:8pt B;color:#55635d}
 @bottom-right{content:counter(page) " / " counter(pages);font:9pt B;color:#55635d}}
*{box-sizing:border-box}
:root{color-scheme:light;--bg:#fff;--paper:#f4f7f5;--ink:#1b2622;--sub:#55635d;--green:#118a55;--red:#f0324b;--mark:#fff1a8;--line:#cfdad4}
body{margin:0;font:10.5pt/1.75 B,IPAPGothic,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;line-break:strict}
p{margin:1.6mm 0;orphans:2;widows:2}rt{font-size:5.5pt}ul,ol{margin:1.5mm 0;padding-left:6mm}
.hd{display:flex;gap:5mm;align-items:flex-end;border-bottom:.8mm solid var(--green);padding-bottom:2mm}
.hd .t{flex:1}.cr{font-size:8.5pt;color:var(--sub)}.hd h1{font-size:20pt;line-height:1.3;margin:.5mm 0 0;color:var(--green)}
.nm{font-size:9.5pt;white-space:nowrap}.nm i{display:inline-block;width:38mm;border-bottom:.25mm solid #555}
.qr{width:19mm;text-align:center;font-size:6.5pt;line-height:1.2}.qr svg{width:17mm;height:17mm;display:block;margin:0 auto 1mm}
.lead{margin:2.5mm 0}
.toc{display:flex;flex-wrap:wrap;gap:.5mm 5mm;border:.3mm solid var(--green);border-radius:2mm;padding:1.5mm 3mm;font-size:9.5pt;margin:2mm 0}.toc b{color:var(--green)}
section{padding-top:4mm}
.sec-head{display:flex;justify-content:space-between;align-items:center;background:#e3f5eb;border-left:2mm solid var(--green);padding:1mm 3mm;break-after:avoid;break-inside:avoid}
h2{font-size:13.5pt;line-height:1.4;margin:0}h2 .no{color:var(--green);margin-right:2.5mm}
.abc{font-size:8.5pt;color:var(--sub);white-space:nowrap}.abc b{display:inline-block;width:5mm;height:5mm;border:.25mm solid #777;border-radius:50%;text-align:center;line-height:4.6mm;font-weight:400;margin-left:1mm}
h3{font-size:11.5pt;margin:0 0 .5mm;color:var(--green);break-after:avoid}
.bl,.rs{color:var(--red);font-weight:700;border-bottom:.25mm solid #9aaba2;padding:0 .5mm}
.mk{background:var(--mark);font-weight:700;padding:0 .4mm;border-radius:.6mm}
.point{background:#fffdf5;border:.4mm solid #f0c33c;border-radius:2mm;padding:1.5mm 3.5mm;margin:2.5mm 0;break-inside:avoid}.point .lbl{display:block;color:#9a6a00;font-size:9.5pt}
.fig{border:.3mm solid var(--line);border-radius:2mm;padding:2mm;margin:2.5mm 0;break-inside:avoid;background:#fff!important}
.fig svg{display:block;width:var(--w,100%);height:auto;margin:0 auto}.cap{font-size:8.8pt;color:var(--sub);text-align:center;line-height:1.5;margin-top:1mm}
.fig.im{display:flex;gap:4mm;align-items:stretch}.fig.im img{width:100mm!important;max-height:88mm;object-fit:contain;object-position:left top;display:block;margin:0!important;border-radius:1.5mm;flex:none}
.fig:not(.im) img{display:block;width:100%;max-width:130mm;height:auto;margin:0 auto}
.side{flex:1;display:flex;flex-direction:column}.side .cap{text-align:left;margin:0 0 2mm;font-size:9.3pt;color:var(--ink)}
.memo{flex:1;min-height:14mm;border:.25mm dashed #9aaba2;border-radius:1.5mm;font-size:8pt;color:var(--sub);padding:.5mm 2mm}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3mm;margin:2.5mm 0}.card{border:.35mm solid var(--line);border-radius:2mm;padding:2mm 3mm;break-inside:avoid}.card p{margin:.5mm 0}
.tb{width:100%;border-collapse:collapse;margin:2.5mm 0;font-size:9.6pt;line-height:1.6}.tb th,.tb td{border:.25mm solid #9aaba2;padding:1mm 2mm;text-align:left;vertical-align:top}.tb thead th{background:#e3f5eb}.tb tr{break-inside:avoid}.tb thead{break-after:avoid}
.nw{white-space:nowrap}.keep{break-inside:avoid}
.note{font-size:9.3pt;color:#44534c;margin:1.5mm 0}
.sum{list-style:none;padding:0;margin:2mm 0}.sum li{display:flex;gap:2.5mm;border-bottom:.2mm solid var(--line);padding:1mm 0;break-inside:avoid;line-height:1.65}.sum li>span{flex:1}
.sum i{flex:none;width:4mm;height:4mm;border:.3mm solid #777;border-radius:.8mm;margin-top:1.2mm}.sum em{flex:none;font-style:normal;font-size:8.5pt;color:var(--green)}
.red .sec-head{background:#ffeaed;border-color:var(--red)}
.next{display:flex;gap:4mm;align-items:center;border:.4mm solid var(--green);border-radius:2mm;padding:2mm 3mm;margin-top:4mm;break-inside:avoid;font-size:9.8pt}.next .qr{flex:none}
.tight section{padding-top:2.5mm}.tight .fig.im img{width:88mm!important}.tight .sum li{padding:.6mm 0;line-height:1.5}.tight .next{margin-top:2.5mm;padding:1mm 3mm}.tight .fig svg{max-width:138mm}.tight .fig,.tight .point,.tight .tb{margin:2mm 0}
`;

(async () => {
  const want = process.argv.slice(2), files = units().filter(f => !want.length || want.includes(f.split('_')[0]));
  const b = await chromium.launch(), warn = [], queue = files.slice();
  const work = fs.mkdtempSync(path.join(require('os').tmpdir(), 'tx-'));
  for (const f of ['r.ttf', 'b.ttf']) fs.copyFileSync(path.join(FONT, f), path.join(work, f));
  const qr = async u => (await QR.toString(SITE + u, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' })).replace(/<\?xml.*?\?>/, '');
  const worker = async w => {
    const ctx = await b.newContext({ colorScheme: 'light', viewport: { width: 900, height: 1200 } }), pg = await ctx.newPage();
    await ctx.route('**/*', r => /^https?:|\/koe\//.test(r.request().url()) ? r.abort() : r.continue());
    for (let f; (f = queue.shift());) {
      const id = f.split('_')[0], src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const S = eval('(' + src.match(/const S\s*=\s*(\[[\s\S]*?\n?\]);\s*\n/)[1] + ')');
      const extra = [...src.matchAll(/<style id="(?!tbcss)[^"]*">([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
      await pg.goto('file://' + path.join(ROOT, f), { waitUntil: 'domcontentloaded' });
      const imgs = await pg.evaluate(() => [...document.querySelectorAll('main .fig img')].map(i => i.getAttribute('src')));
      const data = {};
      for (const s of new Set(imgs)) {
        const raw = fs.readFileSync(path.join(ROOT, s)).toString('base64');
        data[s] = await pg.evaluate(async ({ raw, W }) => {
          const i = new Image(); i.src = 'data:image/jpeg;base64,' + raw; await i.decode();
          const k = Math.min(1, W / i.naturalWidth), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k;
          const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82);
        }, { raw, W: IMG_W });
      }
      const d = await pg.evaluate(({ data }) => {
        const NS = 'http://www.w3.org/2000/svg', P = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'opacity', 'dominant-baseline'];
        document.querySelectorAll('header svg, main .fig svg').forEach(s => {
          /* 見た目を図の中に書きこむ */
          const all = [...s.querySelectorAll('*')].filter(e => !e.closest('defs') && e.tagName !== 'style');
          const st = all.map(e => { const c = getComputedStyle(e); return P.map(p => [p, c.getPropertyValue(p)]); });
          /* 黄色の光（ぼかし）は印刷であらくなるので、うしろに黄色の太い線をしいて表す */
          const keys = [...s.querySelectorAll('.key')];
          all.forEach((e, i) => st[i].forEach(([p, v]) => e.style.setProperty(p, v)));
          keys.forEach(k => {
            const g = k.cloneNode(true); g.querySelectorAll('text').forEach(t => t.remove());
            [g, ...g.querySelectorAll('*')].forEach(e => { e.removeAttribute('id'); if (e.tagName === 'text' || e.tagName === 'g') return; const sw = e.style.stroke !== 'none' ? parseFloat(e.style.strokeWidth) || 1 : 0; e.style.stroke = '#ffe066'; e.style.strokeWidth = sw + 7; e.style.strokeDasharray = 'none'; e.style.strokeLinejoin = 'round'; if (e.style.fill !== 'none') e.style.fill = '#ffe066'; e.removeAttribute('marker-end'); e.removeAttribute('marker-start'); });
            if (k.tagName !== 'text') k.before(g);
          });
          s.querySelectorAll('*').forEach(e => { e.style.filter = 'none'; e.removeAttribute('class'); });
          s.style.filter = 'none'; s.removeAttribute('width'); s.removeAttribute('height'); s.style.width = ''; s.style.height = '';
          const v = (s.getAttribute('viewBox') || '0 0 760 200').split(/\s+/).map(Number);
          /* たてに長い図は、高さ 95mm までにおさめる */
          s.style.setProperty('--w', Math.min(150, 95 * v[2] / v[3]) + 'mm');
        });
        const secs = [...document.querySelectorAll('main > section')].filter(s => !['renshu', 'akasheet'].includes(s.id));
        secs.forEach(s => {
          s.querySelectorAll('.tool, .krbox, script').forEach(e => e.remove());
          s.querySelectorAll('.abc').forEach(e => { e.innerHTML = '理解度<b>A</b><b>B</b><b>C</b>'; });
          s.querySelectorAll('button.bl').forEach(e => { const n = document.createElement('span'); n.className = 'bl'; n.textContent = e.dataset.a; e.replaceWith(n); });
          s.querySelectorAll('.fig img').forEach(i => {
            const g = i.closest('.fig'); i.src = data[i.getAttribute('src')]; i.removeAttribute('loading'); i.removeAttribute('style');
            if (g.querySelector('svg') || g.closest('.two, .card')) return;
            const a = document.createElement('div'); a.className = 'side'; const c = [...g.querySelectorAll('.cap')]; c.forEach(x => a.append(x));
            const m = document.createElement('div'); m.className = 'memo'; m.textContent = 'メモ'; a.append(m); g.append(a); g.classList.add('im');
          });
          /* 短い言葉や表の見出しが、とちゅうで改行されないようにする。短い表はページで切らない */
          s.querySelectorAll('.bl, .mk, .tb td:first-child').forEach(e => { if ([...e.textContent.trim()].length <= 8) e.classList.add('nw'); });
          s.querySelectorAll('.tb').forEach(e => { if (e.rows.length <= 6) e.classList.add('keep'); });
          s.querySelectorAll('a').forEach(a => { const n = document.createElement('span'); n.innerHTML = a.innerHTML; a.replaceWith(n); });
        });
        const h = document.querySelector('header.top'), hero = h.querySelector('.hero svg'), T = e => { const c = e.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.trim(); };
        return { h1: h.querySelector('h1').innerHTML, title: T(h.querySelector('h1')), crumb: T(h.querySelector('.crumb')), lead: [...h.querySelectorAll('.wrap > p')].map(p => p.outerHTML).join(''), hero: hero ? hero.outerHTML : '',
          toc: secs.map(s => [T(s.querySelector('.no')), T(s.querySelector('h2')).replace(T(s.querySelector('.no')), '').trim()]), body: secs.map(s => s.outerHTML).join('\n'), left: secs.flatMap(s => [...s.querySelectorAll('button,input,select')].map(e => e.outerHTML.slice(0, 80))), web: secs.map(T).join('\n').split('\n').filter(l => /タップ|クリックす|クリックし|ボタン|スライダ|画面/.test(l)).map(l => l.trim()) };
      }, { data });
      d.left.forEach(e => warn.push(id + ' 操作部品が残っている ' + e)); d.web.forEach(e => warn.push(id + ' 画面用の言葉 ' + e.slice(0, 90)));
      const sum = S.map(([s, t]) => `<li><i></i><span>${esc(t).replace(/\{(.+?)\}/g, '<b class="rs">$1</b>')}</span><em>→ ${s.slice(1)}</em></li>`).join('');
      const kk = fs.existsSync(path.join(ROOT, 'kakunin', id + '_mondai.pdf'));
      const html = `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><title>テキスト ${id} ${esc(d.title)}</title><style>${CSS(`江原予備校　高校生物テキスト　${id}　${d.title.replace(/["\\]/g, '')}`)}${extra}</style>
<div class="hd"><div class="t"><div class="cr">${id[0] === 'K' ? '' : '生物　'}${esc(d.crumb)}</div><h1>${d.h1}</h1></div><div class="nm">　　月　　日<br>名前<i></i></div><div class="qr">${await qr(f)}プログラム</div></div>
<div class="lead">${d.lead}</div>${d.hero ? `<div class="fig">${d.hero}</div>` : ''}
<div class="toc"><b>この単元の内容</b>${d.toc.map(([n, t]) => `<span><b>${esc(n)}</b> ${esc(t)}</span>`).join('')}</div>
<div class="note">赤い字は覚える言葉です。赤シートを重ねると隠れます。はじめは読み、次に隠して言えるか試しましょう。</div>
${d.body}
<section class="red"><div class="sec-head"><h2>赤シートまとめ</h2><div class="abc">言えたら □ に✓　　→ の数字は解説の番号</div></div><ul class="sum">${sum}</ul></section>
<div class="next"><div class="qr">${await qr(f + '#renshu')}練習問題</div><div><b>読み終わったら、プログラムで練習しよう。</b><br>QRコードから、この単元の練習問題が開きます。答え合わせがすぐできます。${kk ? '<br>力だめしは、紙の「確認問題 ' + id + '」へ。' : ''}</div></div>`;
      const file = path.join(work, w + '.html'); fs.writeFileSync(file, html);
      await pg.goto('file://' + file); await pg.evaluate(() => document.fonts.ready);
      /* 紙の幅（182mm）からはみ出すもの、読めない画像がないか */
      await pg.setViewportSize({ width: 688, height: 1000 });
      (await pg.evaluate(() => [...[...document.querySelectorAll('body *')].filter(e => !e.closest('svg') && e.getBoundingClientRect().right > 690).slice(0, 3).map(e => 'はみ出し ' + e.className + ' ' + e.textContent.slice(0, 30)), ...[...document.images].filter(i => !i.naturalWidth).map(() => '画像が読めない'),
        ...[...document.querySelectorAll('svg text')].filter(t => { const a = t.getBoundingClientRect(), s = t.closest('svg').getBoundingClientRect(); return a.right > s.right + 3 || a.left < s.left - 3 || a.bottom > s.bottom + 3; }).map(t => '図から文字が出ている ' + t.textContent)])).forEach(e => warn.push(id + ' ' + e));
      const out = path.join(OUT, id + '_text.pdf');
      /* 行の間を少しつめるとページがへるなら、つめる（最後のページに少しだけ残るのを防ぐ） */
      let best, n = 99;
      for (const [lh, tight] of [[1.75], [1.66], [1.58], [1.66, 1], [1.56, 1]]) {
        await pg.evaluate(([lh, tight]) => { document.body.style.lineHeight = lh; document.body.classList.toggle('tight', !!tight); }, [lh, tight]);
        const buf = await pg.pdf({ preferCSSPageSize: true, printBackground: true }), k = (buf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
        if (k < n) { n = k; best = buf; }
      }
      fs.writeFileSync(out, best);
      console.log(id, n + 'ページ', (fs.statSync(out).size / 1024 | 0) + 'KB');
    }
  };
  await Promise.all([0, 1, 2].map(worker)); await b.close(); fs.rmSync(work, { recursive: true });
  console.log(warn.length ? '注意:\n' + warn.join('\n') : '注意なし');
})();
