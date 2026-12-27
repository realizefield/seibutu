# 高校生物 プログラム（江原予備校）

ブラウザで開く高校生物の教材です。各単元は「解説（はじめは答えが入っていて、はがして練習）→ 練習問題（すぐ答え合わせ・解説へもどる）→ 赤シートまとめ（タップで表示・解説へリンク）」の3部構成です。

- `index.html` … 目次
- 第1章：`1-0_busshitsu.html` 〜 `1-8_saibou-jikken.html`（細胞を構成する物質・細胞の構造・細胞骨格・細胞膜・細胞膜の働き・タンパク質・生体防御・酵素・細胞と膜の実験）
- `2-1_taisha-atp.html` 代謝とATP / `2-2_kokyu.html` 呼吸 / `2-3_hakkou.html` 発酵 / `2-4_kougousei.html` 光合成 / `2-5_kagakugousei-chisso.html` 化学合成と窒素同化 / `2-6_taisha-jikken.html` 代謝の計算と実験 / `2-0_akasheet-matome.html` 第2章 赤シートまとめ / `2-0_nyushi-ruidai.html` 第2章 入試問題（類題・オリジナル）
- 第3章〜第10章：`章番号-単元番号_*.html`（基本の単元と、実験・計算の単元）
- 生物基礎：`K章番号-単元番号_*.html`
- 章ごとの復習：`*-0_akasheet-matome.html`（赤シートまとめ）/ `*-0_nyushi-ruidai.html`（入試問題の類題・オリジナル）
- `11-0_sougou-mondai.html` … 章をまたぐ総合問題（オリジナル）
- `T0_kyoutsu-taisaku.html` … 共通テスト「生物」対策の入口 / `T1_kyoutsu-ruidai.html` … 第1回の類題（25問・オリジナル）。問題は `src/kyoutsu/kai1.py`、図は `zu.py`。直したら `python3 src/kyoutsu/build_kyoutsu.py 1` と `python3 src/kyoutsu/build_taisaku.py` を動かす
- `KT0_kyoutsu-kiso-taisaku.html` … 共通テスト「生物基礎」対策の入口 / `KT1_kyoutsu-kiso-ruidai.html` … 第1回の類題（16問・50点・オリジナル）。問題は `src/kyoutsu/kaiK1.py`、図は `zuK.py`。直したら `python3 src/kyoutsu/build_kyoutsu.py K1` と `python3 src/kyoutsu/build_taisaku.py`
- `kakunin/` … 単元別 確認問題（A4裏表のPDF・全88単元）。`単元番号_mondai.pdf` が問題、`単元番号_kaitou.pdf` が解答
- `text/` … 単元別テキスト（印刷用A4のPDF・全88単元）。`単元番号_text.pdf`
- `src/` … 作成用の部品（本文・問題データと組み立てスクリプト）
- `koe/` … 四国めたんのポップ解説（生物・生物基礎の全88単元）。音声：VOICEVOX 四国めたん

## 四国めたんのポップ解説を直すとき

1. 台本 `koe/tools/daihon/章番号.txt`（生物基礎は `K.txt`）を直す。書き方は `koe/tools/build_koe.py` のはじめの説明を見る。読みまちがいは `koe/tools/yomi.json` に「言葉: カタカナ」で足す。
2. VOICEVOX（エンジン）を起動し、`python3 koe/tools/build_koe.py` を動かす。変わった場面の音声だけが作り直され、`koe/data/`・`koe/goku.js` も新しくなる。
3. 新しい単元のときは `python3 koe/tools/ireru.py` でページに読みこみの行を入れる（`src/assemble.py` で組み立てたときは自動で入る）。

## 「詳しく知る」（呼吸・光合成の動く回路図）を直すとき

- 免疫（`meneki`、K3-6・1-6 のページ）と遺伝（`iden`、4-1〜4-4 のページ）の図は `koe/kairo/zu-meneki.js`・`zu-iden.js`。かけ合わせ・組換え価・合うB細胞さがしのように自分で動かす場面は、同じファイルの `PLAY` にある。
- ボタンは K1-4・2-2・2-4 のページにある（`data-kairo="kokyu"` または `"kougousei"`、`data-ch` は開く章の番号。0がはじめ）。
- せりふと「どの言葉で図のどこを動かすか」は `koe/tools/kairo/*.txt`、図と画面は `koe/kairo/kairo.js`。
- 台本を直したら、VOICEVOX を起動して `python3 koe/tools/build_kairo.py` を動かす。書き方はそのファイルのはじめの説明を見る。

音声は VOICEVOX の四国めたんで作っています。「音声：VOICEVOX 四国めたん」の表示は消さないでください。

## 単元別 確認問題（A4裏表PDF）を直すとき

- 表の「要点の穴埋め」「選択問題」は、単元ページの赤シートまとめと練習問題から自動でつくる。裏の「図の問題」「考える問題」は `kakunin/tools/mondai_*.txt` に書く（書き方は `kakunin/tools/build_kakunin.js` のはじめの説明）。
- `node kakunin/tools/build_kakunin.js 6-1` のように単元番号をつけると、その単元だけ作り直す。BIZ UDPゴシック（`r.ttf`＝Regular、`b.ttf`＝Bold）を置いたフォルダを `KAKUNIN_FONT` で指定する。
- 新しい単元をふやしたら、`python3 kakunin/tools/ireru_index.py` で目次にボタンを入れる。

## 単元別テキスト（印刷用PDF）を直すとき

- 文章・図・赤シートまとめは、すべて単元ページから自動でとる。直すときは単元ページを直してから、`node text/tools/build_text.js 6-1` のように単元番号をつけて作り直す（番号なしなら全単元）。
- フォントの用意（`KAKUNIN_FONT`）と必要な npm の部品は、上の「単元別 確認問題」と同じ。
- 新しい単元をふやしたら、`python3 text/tools/ireru.py` で単元ページに、`python3 kakunin/tools/ireru_index.py` で目次に、「閲覧」「印刷」ボタンを入れる（動きは `text/insatsu.js`）。
