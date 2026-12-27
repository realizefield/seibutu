# 共通テスト対策編の入口ページ。使い方: python3 build_taisaku.py（T0_kyoutsu-taisaku.html を書く）
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, os.path.join(HERE, '..', 'ruidai'))
from rcommon import tb
base = open(os.path.join(ROOT, 'src', 'base.html'), encoding='utf-8').read()
head = re.sub(r'<title>.*?</title>', '<title>共通テスト「生物」対策｜高校生物プログラム</title>', base.split('<body>', 1)[0])
# 回をふやしたら、ここに1行足す
KAI = [(1, '島のトカゲの進化／ミトコンドリアと呼吸／神経と表皮をわけるしくみ／神経の伝わり方と花芽形成／湖の生き物のつながり')]
BUNYA = [('生物の進化', '進化・遺伝子頻度・系統樹・減数分裂と遺伝', ['4-2', '4-3', '9-1', '9-3', '9-4', '9-5', '9-6', '10-1', '10-5']),
         ('生命現象と物質', '細胞・タンパク質と酵素・呼吸・光合成', ['1-1', '1-4', '1-5', '1-7', '2-2', '2-4', '2-6']),
         ('遺伝情報の発現と発生', '複製・転写と翻訳・調節・発生・バイオテクノロジー', ['3-1', '3-2', '3-4', '3-5', '5-3', '5-4', '5-6']),
         ('生物の環境応答', '受容器・神経・筋肉・行動・植物ホルモン・花芽形成', ['6-1', '6-2', '6-4', '6-5', '6-6', '7-3', '7-4', '7-6']),
         ('生態と環境', '個体群・種間関係・物質生産・物質の循環', ['8-1', '8-3', '8-4', '8-5', '8-6', '8-7'])]
import glob
def unit(u):
    f = [p for p in glob.glob(os.path.join(ROOT, u + '_*.html'))][0]
    n = re.search(r'<title>(.*?)</title>', open(f, encoding='utf-8').read()).group(1).split('｜')[0]
    n = re.sub(r'^\d+[.．]\s*', '', n)
    return f'<a class="go" href="{os.path.basename(f)}">{u} {n}</a>'
kata = [('問いを先に読む', '長い文章を読む前に「何を聞かれているか」を見る。読むときに、さがす物が決まります。'),
        ('ちがいが1つの実験をくらべる', '表の中で、条件が1つだけちがう2つをさがす。結果のちがいは、その1つが原因です。'),
        ('グラフは「たて・よこ・単位」から', '線を見る前に、軸が何を表すかを声に出してみる。次に、傾きが変わる所を見ます。'),
        ('選択肢を1つずつ消す', '表や図と合わないものに×をつける。「必ず」「だけ」がある選択肢は、合わない例を1つさがします。'),
        ('とまったら次へ', '1つの大問は10分がめやす。まよったら印をつけて進み、最後の10分でもどります。')]
toi = [('適当でないものを選ぶ', '正しい文が3つか4つ、まちがいが1つ。「適当でない」に線を引いてから、選択肢に○×をつけよう。○を選んでしまうミスがとても多い形です。'),
       ('過不足なくふくむものを選ぶ', 'ⓐ・ⓑ・ⓒに1つずつ○×をつけ、○が全部そろっている番号を選びます。○が1つとはかぎりません。'),
       ('ア・イ・ウの組み合わせを選ぶ', '全部わからなくても大丈夫。わかる所から決めて、合わない行を消すと、2つか3つにしぼれます。'),
       ('考えを確かめる実験を選ぶ', '確かめたいことの「ある・なし」だけがちがい、ほかは同じ条件になっている実験を選びます。')]
body = f'''<header class="top"><div class="wrap">
<div class="crumb"><a href="index.html" style="color:inherit">目次</a> ／ 共通テスト対策</div>
<h1>共通テスト「生物」対策</h1>
<p>共通テストは、覚えた量よりも「はじめて見る実験や図を、落ち着いて読めるか」を試すテストです。読み方には型があります。型を知って、類題で練習しよう。</p>
</div></header>
<style>
.kai a.u{{display:flex;gap:14px;align-items:center;text-decoration:none;color:var(--ink);background:var(--paper);border:2px solid var(--green);border-radius:14px;padding:14px 16px;margin:12px 0}}
.kai a.u:hover,.kai a.u:focus-visible{{outline:3px solid var(--green)}}
.kai .n{{flex:none;display:grid;place-items:center;min-width:64px;height:44px;border-radius:10px;background:var(--green);color:var(--bg);font-weight:700}}
.kai b.t{{font:700 20px "Zen Maru Gothic",sans-serif}}
.kata{{padding-left:1.4em}}.kata li{{margin:10px 0}}.kata b{{font:700 19px "Zen Maru Gothic",sans-serif;color:var(--green);display:block}}
.us{{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 20px}}.us .go{{white-space:normal;min-height:44px;flex:0 1 auto}}
h3{{margin:18px 0 2px;font-size:20px}}
</style>
<main class="wrap">
<section class="kai"><h2>類題で練習する</h2>
{''.join(f'<a class="u" href="T{k}_kyoutsu-ruidai.html"><span class="n">第{k}回</span><span><b class="t">類題 25問・100点</b><br><span class="note">{t}</span></span></a>' for k, t in KAI)}
<p class="note">練習モード（1問ずつ答え合わせ・ヒントつき）と、本番モード（60分タイマー）があります。まちがえた問題から、もとの単元へもどれます。</p></section>
<section><h2>どんなテスト？</h2>
{tb(['', '2025年度', '2026年度'], [['時間・満点', '60分・100点', '60分・100点'], ['大問の数', '5題', '5題'], ['答える数（マーク）', '25', '25'], ['大問ごとの配点', '18・20・20・18・24', '5題とも20点']])}
<div class="point"><b class="lbl">最近の傾向</b>知識だけで答えられる問題は少なくなり、<span class="mk">図や表を見て、選択肢を1つずつ確かめる問題</span>が多くなっています。大問は5つの分野から広く出るので、苦手な分野を1つずつ減らすのが近道です。</div>
<p class="note">大問の数や配点は、年によって変わることがあります。</p></section>
<section><h2>読み方の5つの型</h2><ol class="kata">{''.join(f'<li><b>{a}</b>{b}</li>' for a, b in kata)}</ol></section>
<section><h2>よく出る4つの問い方</h2><p class="note">過去の共通テストで、くり返し使われている形です。</p><ol class="kata">{''.join(f'<li><b>{a}</b>{b}</li>' for a, b in toi)}</ol></section>
<section><h2>5つの分野と、もどる単元</h2>
{''.join(f'<h3>{a}</h3><p class="note" style="margin:0">{b}</p><div class="us">{"".join(unit(u) for u in us)}</div>' for a, b, us in BUNYA)}
<div class="us"><a class="go" href="11-0_sougou-mondai.html">章をまたぐ総合問題も解いてみる →</a></div></section>
</main>
<footer class="wrap">江原予備校 高校生物プログラム ／ 共通テスト「生物」対策　※類題は、出題傾向をもとに本教材で作成したオリジナルの問題です。</footer>
</body>
</html>
'''
open(os.path.join(ROOT, 'T0_kyoutsu-taisaku.html'), 'w', encoding='utf-8').write(head + '<body>\n' + body)
