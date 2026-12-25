/* 単元別確認問題（A4裏表）のPDFを作る。
 *   表：【1】要点の穴埋め（単元ページの赤シートまとめ S から）【2】選択問題（練習問題 Q から）
 *   裏：【3】図の問題（単元ページの図の言葉をかくす）【4】説明・計算（mondai_*.txt）
 * 使い方:
 *   npm i playwright qrcode   （このフォルダの外でよい。NODE_PATH で指定）
 *   KAKUNIN_FONT=BIZ UDPゴシックを r.ttf（Regular）・b.ttf（Bold）の名前で置いたフォルダ
 *   node build_kakunin.js [単元番号 ...]     … 番号なしなら全単元
 * 問題文の書き方（mondai_*.txt）:
 *   #単元番号 / F 図の番号(0から) 説明 / B 図でかくす言葉 | …（「図の文字>答え」「=完全一致」「A+B>答え」も可）
 *   N 図から消す言葉 | … / f 図の下の注意書き
 *   T 短い答え / K 説明（記述） / C 計算 … どれも「問題//答え//考え方」
 */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), QR = require('qrcode');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.resolve(__dirname, '..');
const FONT = process.env.KAKUNIN_FONT, SITE = 'https://realizefield.github.io/seibutu/';
const KANA = 'アイウエオカキクケコサシスセソ';
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* 語群につけるふりがな（読みにくい専門用語だけ） */
const RUBY = {閾値:'いきち',髄鞘:'ずいしょう',軸索:'じくさく',糊粉層:'こふんそう',脊索:'せきさく',脊髄:'せきずい',延髄:'えんずい',背根:'はいこん',腹根:'ふっこん',桿体:'かんたい',錐体:'すいたい',盲斑:'もうはん',黄斑:'おうはん',虹彩:'こうさい',瞳孔:'どうこう',耳小骨:'じしょうこつ',原口背唇部:'げんこうはいしんぶ',胞胚:'ほうはい',原腸胚:'げんちょうはい',尾芽胚:'びがはい',卵割:'らんかつ',割球:'かっきゅう',珠皮:'しゅひ',離層:'りそう',馴化:'じゅんか',孔辺細胞:'こうへんさいぼう',春化:'しゅんか',傾性:'けいせい',屈性:'くっせい',膨圧:'ぼうあつ',刷込み:'すりこみ',走性:'そうせい',臨界期:'りんかいき',齢構成:'れいこうせい',撹乱:'かくらん',宿主:'しゅくしゅ',拇指対向性:'ぼしたいこうせい',類人猿:'るいじんえん',猿人:'えんじん',棘皮動物:'きょくひどうぶつ',刺胞動物:'しほうどうぶつ',冠輪動物:'かんりんどうぶつ',担子菌類:'たんしきんるい',渦鞭毛藻類:'うずべんもうそうるい',胞子体:'ほうしたい',解糖系:'かいとうけい',代謝:'たいしゃ',同化:'どうか',異化:'いか',基質:'きしつ',溶血:'ようけつ',鋳型:'いがた',糸球体:'しきゅうたい',細尿管:'さいにょうかん',洞房結節:'どうぼうけっせつ',恒常性:'こうじょうせい',胆汁:'たんじゅう',肝門脈:'かんもんみゃく',拮抗的:'きっこうてき',胸腺:'きょうせん',骨髄:'こつずい',食作用:'しょくさよう',極相:'きょくそう',優占種:'ゆうせんしゅ',相観:'そうかん',林床:'りんしょう',硬葉樹林:'こうようじゅりん',夏緑樹林:'かりょくじゅりん',照葉樹林:'しょうようじゅりん',雨緑樹林:'うりょくじゅりん',里山:'さとやま',対合:'たいごう',出芽:'しゅつが',鎌状赤血球症:'かまじょうせっけっきゅうしょう',転流:'てんりゅう',師管:'しかん',硝化菌:'しょうかきん',根粒菌:'こんりゅうきん',脱窒:'だっちつ'};
const RKEY = Object.keys(RUBY).sort((a, b) => b.length - a.length);
const ruby = t => { let out = '', i = 0; while (i < t.length) { const k = RKEY.find(k => t.startsWith(k, i)); if (k) { out += `<ruby>${k}<rt>${RUBY[k]}</rt></ruby>`; i += k.length; } else out += esc(t[i++]); } return out; };

/* 単元ページから S・Q・題を読む */
function unit(id) {
  const f = fs.readdirSync(ROOT).find(f => f.startsWith(id + '_') && f.endsWith('.html') && !/_(akasheet|nyushi)/.test(f));
  const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const g = n => { const m = h.match(new RegExp('const ' + n + '\\s*=\\s*([\\[{][\\s\\S]*?\\n?[\\]}]);\\s*\\n')); if (!m) throw Error(f + ' に ' + n + ' がない'); return eval('(' + m[1] + ')'); };
  const strip = t => t.replace(/<rt>.*?<\/rt>/g, '').replace(/<.*?>/g, '').trim();
  return { id, f, Q: g('Q'), S: g('S'), names: g('names'), title: strip(h.match(/<h1>([\s\S]*?)<\/h1>/)[1]), crumb: strip(h.match(/class="crumb">([\s\S]*?)<\/div>/)[1]) };
}
/* 問題文を読む */
function mondai() {
  const M = {}; let u;
  for (const fn of fs.readdirSync(__dirname).filter(f => /^mondai_.*\.txt$/.test(f)).sort())
    fs.readFileSync(path.join(__dirname, fn), 'utf8').split('\n').forEach((l, n) => {
      l = l.trim(); if (!l) return;
      if (l[0] === '#') { u = M[l.slice(1).trim()] = { B: [], N: [], f: [], q: [] }; return; }
      const k = l[0], t = l.slice(1).trim();
      if (k === 'F') { const m = t.match(/^(\d+)\s*(.*)$/); u.fig = +m[1]; u.figText = m[2]; }
      else if (k === 'B') u.B.push(...t.split(' | ').map(s => s.trim()).filter(Boolean));
      else if (k === 'N') u.N.push(...t.split(' | ').map(s => s.trim()).filter(s => s && s !== '_'));
      else if (k === 'f') u.f.push(t);
      else if ('TKC'.includes(k)) { const p = t.split('//'); if (p.length < 2 || !p[1]) throw Error(fn + ':' + (n + 1) + ' 答えがない'); u.q.push({ k, q: p[0], a: p[1], e: p[2] || '' }); }
      else throw Error(fn + ':' + (n + 1) + ' 読めない行 ' + l);
    });
  return M;
}
const seeded = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 | 0) >>> 0) / 4294967296; };
const shuffle = (a, s) => { const r = seeded(s); a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cnt = t => (t.match(/\{/g) || []).length;
/* 穴埋めの行を、どの節も残るように max 個までしぼる */
function pickS(S, max) {
  S = S.map((s, i) => ({ s: s[0], t: s[1], i }));
  while (S.reduce((n, x) => n + cnt(x.t), 0) > max) {
    const by = {}; S.forEach(x => (by[x.s] = by[x.s] || []).push(x));
    const g = Object.values(by).filter(v => v.length > 1).sort((a, b) => b.length - a.length || b[0].i - a[0].i)[0];
    if (!g) break; const d = g[g.length - 1]; S = S.filter(x => x !== d);
  }
  return S;
}
/* 選択問題を、穴埋めと答えが重ならないもの・ちがう節のものから順に */
function orderQ(Q, S) {
  const used = new Set(S.flatMap(x => [...x.t.matchAll(/\{(.+?)\}/g)].map(m => m[1]))), n = {}, out = [];
  let rest = Q.map((q, i) => ({ ...q, i, dup: used.has(q.c[q.a]) ? 1 : 0 }));
  while (rest.length) { rest.sort((a, b) => a.dup - b.dup || (n[a.s] || 0) - (n[b.s] || 0) || a.i - b.i); const q = rest.shift(); n[q.s] = (n[q.s] || 0) + 1; out.push(q); }
  return out;
}

const CSS = `
@font-face{font-family:B;src:url(r.ttf)}@font-face{font-family:B;font-weight:700;src:url(b.ttf)}
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box}
:root{color-scheme:light;--ink:#1b2622;--green:#118a55;--red:#d4142a}
body{margin:0;font:10.5pt/1.6 B,IPAPGothic,sans-serif;color:#1b2622;-webkit-print-color-adjust:exact}
.pg{width:210mm;height:297mm;padding:9mm 12mm 7mm;position:relative;overflow:hidden;break-after:page;display:flex;flex-direction:column}
.pg:last-child{break-after:auto}.main{flex:1;min-height:0;display:flex;flex-direction:column}
.hd{display:flex;gap:4mm;align-items:flex-end;border-bottom:.7mm solid #118a55;padding-bottom:1.6mm;margin-bottom:2mm}
.hd .t{flex:1}.cr{font-size:8pt;color:#55635d;line-height:1.3}.hd h1{font-size:15pt;line-height:1.25;margin:.4mm 0 0}
.side{display:inline-block;background:#118a55;color:#fff;border-radius:1mm;padding:0 2mm;font-size:9pt;margin-right:2mm;vertical-align:.6mm}
.ans .side{background:#d4142a}
.nm{font-size:9.5pt;white-space:nowrap;line-height:1.9}.nm i{display:inline-block;border-bottom:.25mm solid #555;font-style:normal}
.qr{width:15mm;text-align:center;font-size:5.8pt;line-height:1.1}.qr svg{width:14mm;height:14mm;display:block;margin:0 auto .4mm}
h2{font-size:11pt;margin:0 0 1mm;display:flex;align-items:baseline;gap:2mm;line-height:1.4}h2 b{background:#e3f5eb;border-left:1.4mm solid #118a55;padding:0 2.5mm 0 1.5mm}
h2 span{font-weight:400;font-size:9pt;flex:1}h2 em{font-style:normal;font-weight:400;font-size:9pt;white-space:nowrap}
.bank{border:.3mm solid #8aa79a;border-radius:1.5mm;padding:1mm 2.5mm;font-size:9.6pt;line-height:1.75;margin:0 0 1mm}
.bank span{display:inline-block;margin-right:4.2mm}rt{font-size:5pt}
.fill{margin:0;padding:0;list-style:none}.fill li{line-height:var(--lh);padding-left:3.4mm;text-indent:-3.4mm}
.fill li:before{content:"・"}
.bx{display:inline-block;text-indent:0;border:.3mm solid #444;border-radius:.8mm;height:6.1mm;line-height:5.6mm;vertical-align:middle;padding:0 1mm;margin:0 .6mm;min-width:var(--w);background:#fff}
.bx small{font-size:7.5pt;color:#333}.ans .bx b,.red{color:#d4142a}.ans .bx b{font-size:9.5pt;margin-left:.6mm}
.sel{columns:2;column-gap:7mm;margin-top:.5mm}.sel div{break-inside:avoid;margin-bottom:1.6mm;font-size:9.8pt;line-height:1.5}
.sel .c{margin:0;padding-left:5mm;font-size:9.5pt}.sel .c span{display:inline-block;margin-right:3mm}.sel .p{float:right}
.sel .ok{color:#d4142a;font-weight:700}
.figw{border:.3mm solid #b9cbc2;border-radius:1.5mm;padding:1.5mm;text-align:center;margin:.5mm 0 1.5mm}
.figw svg{display:block;margin:0 auto;overflow:visible}
.ag{display:flex;flex-wrap:wrap;gap:1.6mm 4mm;margin:0 0 1.5mm}.ag div{display:flex;align-items:flex-end;gap:1mm}.ag i{font-style:normal;display:inline-block;min-width:var(--aw);height:7mm;border-bottom:.3mm solid #444;line-height:7.5mm;padding:0 1mm;white-space:nowrap}
.note{font-size:9pt;color:#444;margin:0 0 1mm}
.w{margin:0 0 1.5mm;display:flex;flex-direction:column}.w.g{flex:1 1 0}.w .q{padding-left:6mm;text-indent:-6mm;line-height:1.55}
.ln{margin-left:6mm;flex:1;display:flex;flex-direction:column}.ln i{flex:1;min-height:var(--g);max-height:12mm;border-bottom:.25mm solid #8b9992}.ln.t{flex:none}.ln.t i{flex:none;height:var(--g)}
.cal{margin-left:6mm;flex:1;min-height:14mm;max-height:34mm;border:.25mm dashed #9aaba2;border-radius:1mm;margin-top:.8mm;position:relative;font-size:8.5pt;color:#55635d;padding:.3mm 1.5mm}
.cal u{position:absolute;right:1.5mm;bottom:1.2mm;text-decoration:none;border-bottom:.3mm solid #444;width:68mm;text-align:left;color:#1b2622;font-size:9.5pt}
.a{margin-left:6mm;color:#d4142a;font-weight:700;line-height:1.55}.e{margin-left:6mm;font-size:9pt;color:#2a5bb8;line-height:1.5}
.ft{display:flex;justify-content:space-between;font-size:8pt;color:#55635d;border-top:.25mm solid #b9cbc2;padding-top:.8mm;margin-top:1mm;line-height:1.3}
.abc b{display:inline-block;border:.25mm solid #777;border-radius:50%;width:4.4mm;height:4.4mm;text-align:center;line-height:4mm;margin:0 .6mm;font-weight:400}`;

function pages(u, m, S, Q, svg, letters, qr, ans, o) {
  const heads = (side) => `<div class="hd"><div class="t"><div class="cr">${u.id[0] === 'K' ? '' : '生物　'}${esc(u.crumb)}</div><h1><span class="side">${ans ? '解答 ' : ''}${side}</span>${esc(u.title)}</h1></div>` +
    (ans ? '' : side === '表' ? `<div class="nm">　　月　　日<br>名前<i style="width:44mm"></i></div>` : `<div class="nm">名前<i style="width:44mm"></i></div>`) + `<div class="qr">${qr}解説ページ</div></div>`;
  const foot = side => `<div class="ft"><span>江原予備校　高校生物プログラム　確認問題 ${u.id}（${side}）</span>` + (ans ? '<span>赤＝答え　青＝考え方。説明の問題は、同じ意味が書けていれば正解です。</span>' : side === '裏' ? '<span class="abc">ふり返り　<b>A</b>わかった <b>B</b>もう少し <b>C</b>解説を見直す</span>' : '<span>わからない所は、右上のQRコードから解説にもどれます。</span>') + '</div>';
  let n = 0; const words = [];
  const li = S.map(x => `<li>${esc(x.t).replace(/\{(.+?)\}/g, (_, w) => { n++; const raw = w.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); words.push(raw); const L = [...raw].length; return `<span class="bx" style="--w:${L > 7 ? 38 : L > 3 ? 30 : 22}mm"><small>${n}</small>${ans ? `<b>${w}</b>` : ''}</span>`; })}</li>`).join('');
  const uniq = [...new Set(words)], dup = uniq.length < words.length;
  const bank = shuffle(uniq, u.id).map(w => `<span>${ruby(w)}</span>`).join('');
  const sel = Q.map((q, i) => `<div><span class="p">（${ans ? `<b class="red">${KANA[q.a]}</b>` : '　　'}）</span>(${i + 1}) ${esc(q.q)}<p class="c">${q.c.map((c, j) => `<span${ans && j === q.a ? ' class="ok"' : ''}>${KANA[j]} ${esc(c)}</span>`).join('')}</p></div>`).join('');
  const p1 = `<section class="pg${ans ? ' ans' : ''}">${heads('表')}<div class="main" style="--lh:${o.lh}mm"><h2><b>【1】要点の穴埋め</b><span>□に入る言葉を、下の語群から選んで書きなさい。${dup ? '同じ言葉を2回以上使うこともあります。' : ''}</span><em>　　／${n}</em></h2><div class="bank">${bank}</div><ul class="fill">${li}</ul><h2 style="margin-top:2.5mm"><b>【2】選択問題</b><span>正しいものを1つ選び、記号で答えなさい。</span><em>　　／${Q.length}</em></h2><div class="sel">${sel}</div></div>${foot('表')}</section>`;
  const maxL = Math.max(0, ...letters.map(l => [...l].length));
  const ag = letters.length ? `<div class="ag" style="--aw:${maxL > 8 ? 46 : maxL > 5 ? 36 : 28}mm">${letters.map((l, i) => `<div>（${KANA[i]}）<i>${ans ? `<b class="red">${esc(l)}</b>` : ''}</i></div>`).join('')}</div>` : '';
  const wr = m.q.map((q, i) => {
    const t = `<div class="q">(${i + 1}) ${esc(q.q)}</div>`;
    if (ans) return `<div class="w">${t}<div class="a">${esc(q.a)}</div>${q.e ? `<div class="e">${esc(q.e)}</div>` : ''}</div>`;
    if (q.k === 'C') return `<div class="w g">${t}<div class="cal">計算<u>答え</u></div></div>`;
    const len = [...q.a].length, nl = q.k === 'T' ? (len > 34 ? 2 : 1) : len > 68 ? 3 : 2;
    return `<div class="w ${q.k === 'K' ? 'g' : ''}">${t}<div class="ln${q.k === 'T' ? ' t' : ''}" style="--g:${o.g}mm">${'<i></i>'.repeat(nl)}</div></div>`;
  }).join('');
  const p2 = `<section class="pg${ans ? ' ans' : ''}">${heads('裏')}<div class="main"><h2><b>【3】図の問題</b><span>${esc(m.figText)}</span></h2><div class="figw">${svg}</div>${m.f.map(f => `<p class="note">※ ${esc(f)}</p>`).join('')}${ag}<h2 style="margin-top:1mm"><b>【4】考える問題</b><span>図や学んだことをもとに答えなさい。</span><em>　　／${m.q.length}</em></h2>${wr}</div>${foot('裏')}</section>`;
  return p1 + p2;
}

(async () => {
  const M = mondai(), ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(M);
  const b = await chromium.launch(); const warn = [];
  const work = fs.mkdtempSync(path.join(require('os').tmpdir(), 'kk-'));
  fs.copyFileSync(path.join(FONT, 'r.ttf'), work + '/r.ttf'); fs.copyFileSync(path.join(FONT, 'b.ttf'), work + '/b.ttf');
  const queue = ids.slice();
  const worker = async w => {
    const ctx = await b.newContext({ colorScheme: 'light', viewport: { width: 900, height: 1200 } }), pg = await ctx.newPage();
    await ctx.route('**/*', r => /^https?:/.test(r.request().url()) ? r.abort() : r.continue());
    for (let id; (id = queue.shift());) {
      const u = unit(id), m = M[id];
      await pg.goto('file://' + path.join(ROOT, u.f), { waitUntil: 'domcontentloaded' });
      const r = await pg.evaluate(({ fig, B, N, KANA }) => {
        const s = [...document.querySelectorAll('main .fig svg, header svg')][fig]; if (!s) return { err: ['図がない'] };
        /* CSS変数やクラスの見た目を、図の中に書きこむ */
        const P = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'opacity', 'dominant-baseline'];
        const all = [...s.querySelectorAll('*')].filter(e => !e.closest('defs'));
        const st = all.map(e => { const c = getComputedStyle(e); return P.map(p => [p, c.getPropertyValue(p)]); });
        all.forEach((e, i) => { if (!(e instanceof SVGElement)) return; e.removeAttribute('class'); st[i].forEach(([p, v]) => e.style.setProperty(p, v)); });
        const err = [], ans = [], rules = [], gone = [];
        B.forEach((b, i) => { let [f, a] = b.split('>'); let ex = f[0] === '='; if (ex) f = f.slice(1); const parts = a ? f.split('+') : [f]; ans.push(a || f); rules.push({ f: parts[0], ex, to: '\u0001' + i + '\u0002', i }); parts.slice(1).forEach(p => rules.push({ f: p, ex: false, to: '', i })); });
        N.forEach(n => rules.push({ f: n, to: '', n: 1 }));
        rules.sort((a, b) => b.f.length - a.f.length || (a.n ? 1 : -1)); const hit = new Set();
        s.querySelectorAll('text').forEach(t => {
          const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
          nodes.forEach(nd => {
            let v = nd.nodeValue; const full = t.textContent.trim();
            rules.forEach(r => { if (r.ex ? full === r.f : v.includes(r.f)) { v = v.split(r.f).join(r.to); hit.add(r); } });
            if (v === nd.nodeValue) return; if (!v.trim()) { const b = t.getBoundingClientRect(); gone.push([b.x + b.width / 2, b.y + b.height / 2]); }
            const fr = document.createDocumentFragment();
            v.split(/(\u0001\d+\u0002)/).forEach(p => { const k = p.match(/^\u0001(\d+)\u0002$/); if (k) { const sp = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); sp.textContent = '（' + KANA[+k[1]] + '）'; sp.setAttribute('style', 'fill:#111;font-weight:700;font-size:1.15em'); fr.append(sp); t.dataset.k = 1; } else if (p) fr.append(p); });
            nd.replaceWith(fr);
          });
        });
        /* 記号の下だけを白くして読みやすくする */
        s.querySelectorAll('text[data-k]').forEach(t => { let n = 0; const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const nd = w.currentNode, L = nd.nodeValue.length; if (/^（[ア-ン]）$/.test(nd.nodeValue)) { const p = t.getStartPositionOfChar(n), q = t.getEndPositionOfChar(n + L - 1), e = t.getExtentOfChar(n), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); Object.entries({ x: p.x, y: e.y, width: Math.max(0, q.x - p.x) * .84, height: e.height, rx: 4, fill: '#fff', 'fill-opacity': .9 }).forEach(([k, v]) => r.setAttribute(k, v)); if (t.hasAttribute('transform')) r.setAttribute('transform', t.getAttribute('transform')); r.dataset.b = 1; t.before(r); } n += L; } });
        /* 文字を全部消して空になった囲みは取る */
        const mid = e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, inn = (r, [x, y]) => x > r.x && x < r.right && y > r.y && y < r.bottom;
        s.querySelectorAll('rect:not([data-b])').forEach(e => { const r = e.getBoundingClientRect(), S = s.getBoundingClientRect(); if (r.width * r.height > S.width * S.height * .45) return; if (gone.some(p => inn(r, p)) && ![...s.querySelectorAll('text')].some(t => t.textContent.trim() && inn(r, mid(t)))) e.remove(); });
        rules.forEach(r => { if (!hit.has(r) && !rules.some(q => q !== r && q.f === r.f && hit.has(q))) err.push('図に「' + r.f + '」がない'); });
        const left = [...s.querySelectorAll('text')].map(t => t.textContent).join('\n'); ans.forEach(a => { if (a.length > 2 && left.includes(a)) err.push('図に答え「' + a + '」が残っている'); });
        s.style.filter = 'none'; s.querySelectorAll('*').forEach(e => { e.style.filter = 'none'; });
        s.removeAttribute('aria-label'); const vb = (s.getAttribute('viewBox') || '0 0 760 200').split(/\s+/).map(Number);
        return { err, ans, vb, svg: s.outerHTML };
      }, { fig: m.fig, B: m.B, N: m.N, KANA });
      r.err.forEach(e => warn.push(id + ' ' + e)); if (!r.svg) continue;
      const qr = (await QR.toString(SITE + u.f, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' })).replace(/<\?xml.*?\?>/, '');
      const file = `${work}/${w}.html`;
      const load = async (S, Q, h, ans, o) => { const W = Math.min(182, h * r.vb[2] / r.vb[3]); const svg = r.svg.replace(/<svg([^>]*)>/, (x, a) => `<svg${a.replace(/\s(width|height|style)="[^"]*"/g, '')} width="${W}mm" height="${W * r.vb[3] / r.vb[2]}mm">`);
        fs.writeFileSync(file, `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><title>確認問題${ans ? '解答' : ''} ${u.id} ${esc(u.title)}</title><style>${CSS}</style>${pages(u, m, S, Q, svg, r.ans, qr, ans, o)}`);
        await pg.goto('file://' + file); await pg.evaluate(() => document.fonts.ready);
        return pg.evaluate(() => [...document.querySelectorAll('.main')].map(e => { const b = e.getBoundingClientRect(); let y = b.top, x = 0; e.querySelectorAll(':scope>*, .sel>div, .fill li').forEach(c => { const k = c.getBoundingClientRect(); y = Math.max(y, k.bottom); x = Math.max(x, k.right - b.right); }); return { over: (y - b.bottom) / 3.7795, wide: x / 3.7795 }; })); };
      /* 表：入るだけ選択問題を入れる（多くて12問）。あまったら行の間を広げる */
      let S, Q, lh, fit; const ok = () => fit[0].over <= 0;
      outer: for (const [mx, L, min] of [[24, 8.2, 8], [22, 7.9, 8], [20, 7.7, 6], [18, 7.6, 6], [16, 7.6, 5], [14, 7.6, 4]]) { S = pickS(u.S, mx); const oq = orderQ(u.Q, S); lh = L;
        for (let k = Math.min(12, oq.length); k >= Math.min(min, oq.length); k--) { Q = oq.slice(0, k).sort((a, b) => a.i - b.i); fit = await load(S, Q, 60, false, { lh, g: 8 }); if (ok()) break outer; } }
      if (ok()) { let d = lh; while (d < 10) { fit = await load(S, Q, 60, false, { lh: d + .3, g: 8 }); if (!ok()) break; d += .3; } lh = d; fit = await load(S, Q, 60, false, { lh, g: 8 }); }
      if (fit[0].over > 0) warn.push(id + ' 表があふれる ' + fit[0].over.toFixed(1));
      let h, g; for ([h, g] of [[72, 8.5], [66, 8.2], [60, 8], [54, 7.6], [48, 7.4], [42, 7.2]]) { fit = await load(S, Q, h, false, { lh, g }); if (fit[1].over <= 0) break; }
      if (fit[1].over > 0) warn.push(id + ' 裏があふれる ' + fit[1].over.toFixed(1));
      const pdf = async n => pg.pdf({ path: path.join(OUT, n), width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
      await pdf(`${id}_mondai.pdf`);
      let ah = h, al = lh; for (;;) { fit = await load(S, Q, ah, true, { lh: al, g }); if (fit[0].over <= 0 && fit[1].over <= 0) break; if (fit[0].over > 0) al -= .3; if (fit[1].over > 0) ah -= 4; if (ah < 30 || al < 6) { warn.push(id + ' 解答があふれる'); break; } }
      await pdf(`${id}_kaitou.pdf`);
      console.log(id, '穴埋め' + S.reduce((n, x) => n + cnt(x.t), 0), '選択' + Q.length, '図' + h, '考える' + m.q.length);
    }
  };
  await Promise.all([0, 1, 2].map(worker)); await b.close(); fs.rmSync(work, { recursive: true });
  console.log(warn.length ? '注意:\n' + warn.join('\n') : '注意なし');
})();
