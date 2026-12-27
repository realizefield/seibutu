# 共通テスト対策編の入口ページ。使い方: python3 build_taisaku.py（生物 T0_… と生物基礎 KT0_… の両方を書く）
import glob, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, os.path.join(HERE, '..', 'ruidai'))
from rcommon import tb
base = open(os.path.join(ROOT, 'src', 'base.html'), encoding='utf-8').read()

# 科目ごとの内容。回をふやしたら、KAI に1行足す
SEIBUTSU = dict(
    out='T0_kyoutsu-taisaku.html', name='生物', other=('KT0_kyoutsu-kiso-taisaku.html', '「生物基礎」の対策はこちら'),
    KAI=[('T1_kyoutsu-ruidai.html', '第1回', '類題 25問・100点', '島のトカゲの進化／ミトコンドリアと呼吸／神経と表皮をわけるしくみ／神経の伝わり方と花芽形成／湖の生き物のつながり')],
    minutes=60,
    lead='共通テストは、覚えた量よりも「はじめて見る実験や図を、落ち着いて読めるか」を試すテストです。読み方には型があります。型を知って、類題で練習しよう。',
    hyou=[['時間・満点', '60分・100点', '60分・100点'], ['大問の数', '5題', '5題'], ['答える数（マーク）', '25', '25'], ['大問ごとの配点', '18・20・20・18・24', '5題とも20点']],
    keikou='知識だけで答えられる問題は少なくなり、<span class="mk">図や表を見て、選択肢を1つずつ確かめる問題</span>が多くなっています。大問は5つの分野から広く出るので、苦手な分野を1つずつ減らすのが近道です。',
    tomattara='1つの大問は10分がめやす。まよったら印をつけて進み、最後の10分でもどります。',
    bunya_title='5つの分野と、もどる単元',
    BUNYA=[('生物の進化', '進化・遺伝子頻度・系統樹・減数分裂と遺伝', ['4-2', '4-3', '9-1', '9-3', '9-4', '9-5', '9-6', '10-1', '10-5']),
           ('生命現象と物質', '細胞・タンパク質と酵素・呼吸・光合成', ['1-1', '1-4', '1-5', '1-7', '2-2', '2-4', '2-6']),
           ('遺伝情報の発現と発生', '複製・転写と翻訳・調節・発生・バイオテクノロジー', ['3-1', '3-2', '3-4', '3-5', '5-3', '5-4', '5-6']),
           ('生物の環境応答', '受容器・神経・筋肉・行動・植物ホルモン・花芽形成', ['6-1', '6-2', '6-4', '6-5', '6-6', '7-3', '7-4', '7-6']),
           ('生態と環境', '個体群・種間関係・物質生産・物質の循環', ['8-1', '8-3', '8-4', '8-5', '8-6', '8-7'])],
    more=[('11-0_sougou-mondai.html', '章をまたぐ総合問題も解いてみる')])
KISO = dict(
    out='KT0_kyoutsu-kiso-taisaku.html', name='生物基礎', other=('T0_kyoutsu-taisaku.html', '「生物」の対策はこちら'),
    KAI=[('KT1_kyoutsu-kiso-ruidai.html', '第1回', '類題 16問・50点', '細胞の観察と、遺伝情報／血糖値の調節と、からだを守るしくみ／森のうつり変わりと、川の生態系')],
    minutes=30,
    lead='生物基礎は、教科書の言葉を<b>正しく</b>覚えているかと、図や表を落ち着いて読めるかを試すテストです。範囲は4章だけ。1つずつ確かめれば、点につながります。',
    hyou=[['時間・満点', '2科目で60分・50点', '2科目で60分・50点'], ['大問の数', '3題', '3題'], ['答える数（マーク）', '17', '16'], ['大問ごとの配点', '16・18・16', '16・18・16']],
    keikou='2026年度は、知識の問題と、実験や図表を読む問題が、およそ半分ずつでした。知識の問題は<span class="mk">選択肢の文がくわしく、「だいたい合っている」では選べない</span>ことがあります。用語だけでなく、「どこで・何が・どうなる」まで文で言えるようにしよう。免疫は毎年のように出ています。',
    tomattara='生物基礎に使える時間は30分くらい。大問1つに8分をめやすにし、残りの5分ほどで、まよった問題にもどります。',
    bunya_title='3つの大問の分野と、もどる単元',
    BUNYA=[('第1問　生物の特徴', '細胞・酵素とATP・光合成と呼吸・DNA・細胞周期・遺伝情報とタンパク質', ['K1-1', 'K1-2', 'K1-3', 'K1-4', 'K2-1', 'K2-2', 'K2-3']),
           ('第2問　ヒトの体の調節', '血液・肝臓と腎臓・自律神経・ホルモン・血糖値・免疫', ['K3-1', 'K3-2', 'K3-3', 'K3-4', 'K3-5', 'K3-6', 'K3-7', 'K3-9']),
           ('第3問　生物の多様性と生態系', '植生と遷移・バイオーム・食物網・生態系の保全', ['K4-1', 'K4-2', 'K4-3', 'K4-4'])],
    more=[(f'K{i}-0_akasheet-matome.html', f'第{i}章 赤シートまとめ') for i in range(1, 5)])


def unit(u):
    f = glob.glob(os.path.join(ROOT, u + '_*.html'))[0]
    n = re.search(r'<title>(.*?)</title>', open(f, encoding='utf-8').read()).group(1).split('｜')[0]
    n = re.sub(r'^\d+[.．]\s*', '', n)
    return f'<a class="go" href="{os.path.basename(f)}">{u} {n}</a>'


KATA = [('問いを先に読む', '長い文章を読む前に「何を聞かれているか」を見る。読むときに、さがす物が決まります。'),
        ('ちがいが1つの実験をくらべる', '表の中で、条件が1つだけちがう2つをさがす。結果のちがいは、その1つが原因です。'),
        ('グラフは「たて・よこ・単位」から', '線を見る前に、軸が何を表すかを声に出してみる。次に、傾きが変わる所を見ます。'),
        ('選択肢を1つずつ消す', '表や図と合わないものに×をつける。「必ず」「だけ」がある選択肢は、合わない例を1つさがします。')]
TOI = [('適当でないものを選ぶ', '正しい文が3つか4つ、まちがいが1つ。「適当でない」に線を引いてから、選択肢に○×をつけよう。○を選んでしまうミスがとても多い形です。'),
       ('過不足なくふくむものを選ぶ', 'ⓐ・ⓑ・ⓒに1つずつ○×をつけ、○が全部そろっている番号を選びます。○が1つとはかぎりません。'),
       ('ア・イ・ウの組み合わせを選ぶ', '全部わからなくても大丈夫。わかる所から決めて、合わない行を消すと、2つか3つにしぼれます。'),
       ('考えを確かめる実験を選ぶ', '確かめたいことの「ある・なし」だけがちがい、ほかは同じ条件になっている実験を選びます。')]
CSS = '''<style>
.kai a.u{display:flex;gap:14px;align-items:center;text-decoration:none;color:var(--ink);background:var(--paper);border:2px solid var(--green);border-radius:14px;padding:14px 16px;margin:12px 0}
.kai a.u:hover,.kai a.u:focus-visible{outline:3px solid var(--green)}
.kai .n{flex:none;display:grid;place-items:center;min-width:64px;height:44px;border-radius:10px;background:var(--green);color:var(--bg);font-weight:700}
.kai b.t{font:700 20px "Zen Maru Gothic",sans-serif}
.kata{padding-left:1.4em}.kata li{margin:10px 0}.kata b{font:700 19px "Zen Maru Gothic",sans-serif;color:var(--green);display:block}
.us{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 20px}.us .go{white-space:normal;min-height:44px;flex:0 1 auto}
h3{margin:18px 0 2px;font-size:20px}
</style>'''


def li(rows):
    return ''.join(f'<li><b>{a}</b>{b}</li>' for a, b in rows)


for c in (SEIBUTSU, KISO):
    title = f"共通テスト「{c['name']}」対策"
    head = re.sub(r'<title>.*?</title>', f'<title>{title}｜高校生物プログラム</title>', base.split('<body>', 1)[0])
    kai = ''.join(f'<a class="u" href="{u}"><span class="n">{k}</span><span><b class="t">{b}</b><br><span class="note">{t}</span></span></a>' for u, k, b, t in c['KAI'])
    bunya = ''.join(f'<h3>{a}</h3><p class="note" style="margin:0">{b}</p><div class="us">{"".join(unit(u) for u in us)}</div>' for a, b, us in c['BUNYA'])
    more = ''.join(f'<a class="go" href="{u}">{t} →</a>' for u, t in c['more'])
    body = f'''<header class="top"><div class="wrap">
<div class="crumb"><a href="index.html" style="color:inherit">目次</a> ／ 共通テスト対策</div>
<h1>{title}</h1>
<p>{c['lead']}</p>
</div></header>
{CSS}
<main class="wrap">
<section class="kai"><h2>類題で練習する</h2>
{kai}
<p class="note">練習モード（1問ずつ答え合わせ・ヒントつき）と、本番モード（{c['minutes']}分タイマー）があります。まちがえた問題から、もとの単元へもどれます。</p></section>
<section><h2>どんなテスト？</h2>
{tb(['', '2025年度', '2026年度'], c['hyou'])}
<div class="point"><b class="lbl">最近の傾向</b>{c['keikou']}</div>
<p class="note">大問の数や配点は、年によって変わることがあります。</p></section>
<section><h2>読み方の5つの型</h2><ol class="kata">{li(KATA + [('とまったら次へ', c['tomattara'])])}</ol></section>
<section><h2>よく出る4つの問い方</h2><p class="note">過去の共通テストで、くり返し使われている形です。</p><ol class="kata">{li(TOI)}</ol></section>
<section><h2>{c['bunya_title']}</h2>
{bunya}
<div class="us">{more}</div>
<p><a href="{c['other'][0]}" style="color:var(--green);font-weight:700">{c['other'][1]} →</a></p></section>
</main>
<footer class="wrap">江原予備校 高校生物プログラム ／ {title}　※類題は、出題傾向をもとに本教材で作成したオリジナルの問題です。</footer>
</body>
</html>
'''
    open(os.path.join(ROOT, c['out']), 'w', encoding='utf-8').write(head + '<body>\n' + body)
