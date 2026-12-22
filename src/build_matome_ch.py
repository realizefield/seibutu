# 章ごとの赤シートまとめを作る（第3章以降用）
# 使い方: python3 build_matome_ch.py 章番号  → ../{章}-0_akasheet-matome.html
import json,re,subprocess,sys,os
here=os.path.dirname(os.path.abspath(__file__))
CH={
 '3':dict(name='第3章 遺伝情報の発現',crumb='第2編 遺伝情報の発現と発生 ／ 第3章 遺伝情報の発現',
  units=[('3-1','3-1_dna-fukusei.html','1 DNAの構造と複製'),('3-2','3-2_tensha-honyaku.html','2 転写と翻訳'),
         ('3-3','3-3_totsuzen-hen-i.html','3 突然変異とゲノムの多様性'),('3-4','3-4_hatsugen-chousetsu.html','4 遺伝子の発現調節'),
         ('3-5','3-5_biotech.html','5 バイオテクノロジー')],
  cross=[('3-2_tensha-honyaku.html#s1','遺伝情報の流れ：DNA →（{転写}）→ mRNA →（{翻訳}）→ タンパク質＝{セントラルドグマ}'),
   ('3-1_dna-fukusei.html#s4','DNAの合成は{5′→3′}方向だけ。転写のRNA合成も同じ向き'),
   ('3-1_dna-fukusei.html#s1','DNAの糖は{デオキシリボース}・塩基T／RNAの糖は{リボース}・塩基{U}'),
   ('3-2_tensha-honyaku.html#s6','原核細胞は核膜がなく、転写と翻訳が{同時}に進む。スプライシングは{ない}'),
   ('3-5_biotech.html#s3','DNAを合成する酵素：複製は{DNAポリメラーゼ}、PCRは{耐熱性}DNAポリメラーゼ'),
   ('3-1_dna-fukusei.html#s4','DNA断片をつなぐ：複製では岡崎フラグメントを、組換えでは切り口を{DNAリガーゼ}がつなぐ'),
   ('3-3_totsuzen-hen-i.html#s3','1塩基の挿入・欠失＝{フレームシフト}で影響大／置換は{1}つのアミノ酸だけ変わるか変わらない'),
   ('3-4_hatsugen-chousetsu.html#s1','原核はオペロン単位で{リプレッサー}が調節／真核は{基本転写因子}と調節タンパク質')]),
 '4':dict(name='第4章 生殖',crumb='第2編 遺伝情報の発現と発生 ／ 第4章 生殖',
  units=[('4-1','4-1_senshokutai-idenshi.html','1 染色体と遺伝子'),('4-2','4-2_gensuu-bunretsu.html','2 減数分裂'),
         ('4-3','4-3_idenshi-kumiawase.html','3 遺伝子の多様な組み合わせ'),('4-4','4-4_iroiro-iden.html','4 いろいろな遺伝')],
  cross=[('4-1_senshokutai-idenshi.html#s5','一遺伝子雑種 F₂＝{3：1}　検定交雑（ヘテロ×劣性ホモ）＝{1：1}'),
   ('4-3_idenshi-kumiawase.html#s1','独立した二遺伝子雑種 F₂＝{9：3：3：1}　検定交雑＝{1：1：1：1}'),
   ('4-3_idenshi-kumiawase.html#s3','検定交雑の結果から：組換え価（％）＝組換えで生じた個体数÷{全体}×100'),
   ('4-4_iroiro-iden.html#s1','比で見分ける：{1：2：1}は不完全優性、{2：1}は致死遺伝子'),
   ('4-4_iroiro-iden.html#s4','比の合計が{16}→独立した2組。9：7・9：3：4・13：3 は9：3：3：1の変形'),
   ('4-4_iroiro-iden.html#s2','正逆交雑で結果がちがう→{伴性遺伝}（X上の遺伝子）'),
   ('4-2_gensuu-bunretsu.html#s2','遺伝子の組み合わせが多様になる2つのしくみ：染色体の{独立}な分配と{乗換え}')]),
 '1':dict(name='第1章 細胞と分子',crumb='第1編 生命現象と物質 ／ 第1章 細胞と分子',
  units=[('1-0','1-0_busshitsu.html','0 細胞を構成する物質'),('1-1','1-1_saibou-kouzou.html','1 細胞の構造と働き'),
         ('1-2','1-2_saibou-kokkaku.html','2 細胞骨格'),('1-3','1-3_saibou-maku.html','3 細胞膜'),
         ('1-4','1-4_maku-hataraki.html','4 細胞膜の働き'),('1-5','1-5_tanpakushitsu.html','5 タンパク質'),
         ('1-6','1-6_meneki.html','6 生体防御に働くタンパク質'),('1-7','1-7_kouso.html','7 酵素')],
  cross=[('1-1_saibou-kouzou.html#s4','二重膜で独自のDNAをもつ＝{ミトコンドリア}と{葉緑体}（もとは取りこまれた原核生物）'),
   ('1-1_saibou-kouzou.html#s2','原核細胞にも真核細胞にもある：細胞膜・DNA・{リボソーム}'),
   ('1-3_saibou-maku.html#s3','エネルギー不要で高→低＝{受動輸送}（チャネル・担体）／ATPで低→高＝{能動輸送}（ポンプ）'),
   ('1-4_maku-hataraki.html#s3','膜のタンパク質のはたらき：運ぶ（{チャネル}・担体・ポンプ）・受けとる（{受容体}）・つなぐ（接着）'),
   ('1-5_tanpakushitsu.html#s4','熱で立体構造がくずれる＝{変性}→酵素は{失活}、抗体も働けなくなる'),
   ('1-7_kouso.html#s2','形がぴったり合うものにだけ結合：酵素と{基質}、抗体と{抗原}、受容体と{ホルモン}'),
   ('1-2_saibou-kokkaku.html#s4','ATPを使って動くタンパク質：{ミオシン}（アクチン上）・{キネシン}と{ダイニン}（微小管上）'),
   ('1-1_saibou-kouzou.html#s4','分泌タンパク質の道すじ：リボソーム→{小胞体}→{ゴルジ体}→{エキソサイトーシス}で細胞外')]),
 '5':dict(name='第5章 発生',crumb='第2編 遺伝情報の発現と発生 ／ 第5章 発生',
  units=[('5-1','5-1_haigushi-jusei.html','1 動物の配偶子形成と受精'),('5-2','5-2_shoki-hassei.html','2 初期発生'),
         ('5-3','5-3_yudou-keiseitai.html','3 誘導と形成体'),('5-4','5-4_keitai-keisei.html','4 形態形成を調節する遺伝子'),
         ('5-5','5-5_shokubutsu-hassei.html','5 植物の配偶子形成と発生'),('5-6','5-6_hassei-jikken.html','6 発生の実験を読みとく')],
  cross=[('5-1_haigushi-jusei.html#s2','1個の母細胞からできる配偶子：動物の精子{4}個・卵{1}個／植物の花粉{4}個・胚のう{1}個'),
   ('5-5_shokubutsu-hassei.html#s2','受精卵は{2n}。被子植物の胚乳だけは{3n}'),
   ('5-2_shoki-hassei.html#s1','卵黄が多い側は卵割が{おそい}（植物極）。卵黄の量と分布で卵割のしかたが決まる'),
   ('5-3_yudou-keiseitai.html#s2','{形成体}（原口背唇部）は脊索になり、接する外胚葉を{神経}に誘導'),
   ('5-4_keitai-keisei.html#s2','位置の情報＝タンパク質の{濃度勾配}（ビコイド／BMP）'),
   ('5-4_keitai-keisei.html#s4','器官の種類を決める調節遺伝子：動物は{ホメオティック遺伝子}、植物の花は{ABC}遺伝子'),
   ('5-3_yudou-keiseitai.html#s4','形をつくるために予定された細胞死＝{アポトーシス}')]),
 '6':dict(name='第6章 動物の反応と行動',crumb='第3編 生物の環境応答 ／ 第6章 動物の反応と行動',
  units=[('6-1','6-1_neuron.html','1 ニューロンとその興奮'),('6-2','6-2_juyouki.html','2 刺激の受容（目と耳）'),
         ('6-3','6-3_shinkeikei.html','3 神経系と情報の統合'),('6-4','6-4_kinniku.html','4 筋肉と効果器'),
         ('6-5','6-5_koudou.html','5 動物の行動'),('6-6','6-6_shinkei-jikken.html','6 神経と感覚の実験・計算'),
         ('6-7','6-7_kinniku-koudou-jikken.html','7 筋肉と行動の実験・計算')],
  cross=[('6-3_shinkeikei.html#s4','情報の流れ：受容器→{感覚}神経→中枢→{運動}神経→効果器'),
   ('6-1_neuron.html#s4','伝導は{両方向}・伝達は{一方向}（シナプス小胞は軸索の末端だけ）'),
   ('6-1_neuron.html#s5','シナプスでも筋肉でも、興奮で{Ca²⁺}がふえて次の反応が始まる（伝達物質の放出／筋収縮）'),
   ('6-4_kinniku.html#s3','ATPを使う：{ナトリウムポンプ}（静止電位を保つ）・ミオシン頭部（筋収縮）'),
   ('6-2_juyouki.html#s1','刺激の強さは興奮の{頻度}で伝え、感覚は{大脳}で生じる'),
   ('6-5_koudou.html#s1','生まれつきの行動＝{生得的行動}（かぎ刺激・走性）／経験による＝{学習}（慣れ・条件づけ・刷込み）')]),
 '7':dict(name='第7章 植物の環境応答',crumb='第3編 生物の環境応答 ／ 第7章 植物の環境応答',
  units=[('7-1','7-1_kankyou-outou.html','1 植物の環境応答と光受容体'),('7-2','7-2_hatsuga.html','2 発芽の調節'),
         ('7-3','7-3_seichou.html','3 成長の調節（オーキシンなど）'),('7-4','7-4_kaga-keisei.html','4 花芽形成の調節'),
         ('7-5','7-5_stress-outou.html','5 環境の変化やストレスへの応答'),('7-6','7-6_hormone-jikken.html','6 植物ホルモンのしくみと実験')],
  cross=[('7-1_kankyou-outou.html#s2','{フィトクロム}（赤色光・遠赤色光）：光発芽・光中断／{フォトトロピン}（青色光）：光屈性・気孔の開口'),
   ('7-1_kankyou-outou.html#s3','{アブシシン酸}：休眠を保つ・気孔を閉じる　{ジベレリン}：発芽・伸長を進める（たがいに逆）'),
   ('7-5_stress-outou.html#s2','{エチレン}：気体。果実の成熟・落葉・茎を太くする'),
   ('7-3_seichou.html#s4','{オーキシン}：光屈性・重力屈性・頂芽優勢・落葉をおさえる'),
   ('7-2_hatsuga.html#s3','赤色光と遠赤色光を交互に当てる→{最後}の光で決まる（光発芽・光中断どちらも）'),
   ('7-4_kaga-keisei.html#s3','葉で受けた情報が他の場所へ：{フロリゲン}は{師管}を通って茎頂へ')]),
 '8':dict(name='第8章 生物群集と生態系',crumb='第4編 生態と環境 ／ 第8章 生物群集と生態系',
  units=[('8-1','8-1_kotaigun.html','1 個体群とその構造'),('8-2','8-2_kotaigun-kankei.html','2 個体群の中の関係'),
         ('8-3','8-3_seibutsu-gunshuu.html','3 異なる種の関係と生物群集'),('8-4','8-4_busshitsu-seisan.html','4 物質生産とエネルギーの流れ'),
         ('8-5','8-5_tayousei-hozen.html','5 生物多様性と生態系の保全')],
  cross=[('8-1_kotaigun.html#s3','同じ種の中＝{種内競争}（密度効果）／ちがう種の間＝{種間競争}（ニッチが似ているほど強い）'),
   ('8-2_kotaigun-kankei.html#s1','群れ・なわばりの大きさは、{利益}－{コスト}が最大になるところ'),
   ('8-1_kotaigun.html#s1','標識再捕法の式：全体の数N＝（1回目の標識数M）×（2回目の捕獲数n）÷（2回目の標識数{m}）'),
   ('8-4_busshitsu-seisan.html#s1','生産者：{総生産量}→呼吸量を引く→純生産量→被食量・枯死量を引く→{成長量}'),
   ('8-4_busshitsu-seisan.html#s4','窒素：大気のN₂→{窒素固定}→NH₄⁺→{硝化}→NO₃⁻→植物（窒素同化）'),
   ('8-3_seibutsu-gunshuu.html#s4','1つの種が群集全体に大きく影響＝{キーストーン種}（ラッコ→ウニ→ケルプのような{間接効果}）')]),
 '9':dict(name='第9章 生命の起源と進化',crumb='第5編 生物の進化と系統 ／ 第9章 生命の起源と進化',
  units=[('9-1','9-1_seimei-kigen.html','1 生命の起源と初期の生物'),('9-2','9-2_chishitsu-jidai.html','2 地質時代と生物の変遷'),
         ('9-3','9-3_jinrui.html','3 人類の進化'),('9-4','9-4_idenshi-hindo.html','4 進化のしくみ（遺伝子頻度）'),
         ('9-5','9-5_shinka-shikumi.html','5 自然選択と種分化')],
  cross=[('9-1_seimei-kigen.html#s3','{シアノバクテリア}の光合成→O₂がふえる→{オゾン層}→生物が陸上へ（古生代）'),
   ('9-1_seimei-kigen.html#s4','ミトコンドリア・葉緑体が独自の{DNA}と{二重膜}をもつ＝細胞内共生説の証拠'),
   ('9-4_idenshi-hindo.html#s2','遺伝子頻度を変える要因：{突然変異}・{自然選択}・{遺伝的浮動}・移出入'),
   ('9-4_idenshi-hindo.html#s4','有利・不利に関係なく偶然で変わる＝{遺伝的浮動}／有利なものがふえる＝{自然選択}'),
   ('9-2_chishitsu-jidai.html#s4','共通祖先が同じ＝{相同器官}（ヒトの腕とクジラの胸びれ）／働きが同じ＝{相似器官}（鳥と昆虫の翅）'),
   ('9-5_shinka-shikumi.html#s4','分子時計：ちがいの数は2つの系統で起きた合計なので、分岐年代は{÷2}して求める')]),
 '10':dict(name='第10章 生物の系統',crumb='第5編 生物の進化と系統 ／ 第10章 生物の系統',
  units=[('10-1','10-1_bunrui.html','1 生物の分類と系統樹'),('10-2','10-2_3domain.html','2 3ドメインと原核生物'),
         ('10-3','10-3_genseiseibutsu-kinrui.html','3 原生生物と菌類'),('10-4','10-4_shokubutsu-keitou.html','4 植物の系統'),
         ('10-5','10-5_doubutsu-keitou.html','5 動物の系統')],
  cross=[('10-2_3domain.html#s2','分子系統樹は{rRNA}の配列で比べる→3ドメイン（細菌・古細菌・真核生物）'),
   ('10-2_3domain.html#s3','細胞壁：細菌は{ペプチドグリカン}・植物は{セルロース}・菌類は{キチン}'),
   ('10-4_shokubutsu-keitou.html#s1','陸上植物の祖先に近い＝{シャジクモ類}（クロロフィルaと{b}をもつ）'),
   ('10-4_shokubutsu-keitou.html#s2','本体：コケ植物は{配偶体}（n）、シダ植物・種子植物は{胞子体}（2n）'),
   ('10-5_doubutsu-keitou.html#s1','旧口動物：原口が{口}（節足・軟体・環形）／新口動物：原口が{肛門}（棘皮・脊索）'),
   ('10-3_genseiseibutsu-kinrui.html#s1','原生生物＝動物・植物・菌類の{どれにも入らない}真核生物')])}
ch=sys.argv[1];C=CH[ch]
base=open(os.path.join(here,'base.html'),encoding='utf-8').read()
head=re.sub(r'<title>.*?</title>',f'<title>{C["name"]} 赤シートまとめ｜高校生物プログラム</title>',base.split('<body>',1)[0])
data=[]
for p,f,t in C['units']:
    js=open(os.path.join(here,f'{p}_data.js'),encoding='utf-8').read()
    out=subprocess.run(['node','-e',js.replace('const ','var ')+';console.log(JSON.stringify({S,names}))'],capture_output=True,text=True,check=True).stdout
    d=json.loads(out)
    data.append({"t":t,"rows":[[f'{f}#{s}',d['names'].get(s,s),txt] for s,txt in d['S']]})
n=len(C['units'])+1
data.append({"t":f"{n} 単元をまたぐ比較（入試によく出る）","rows":[[h,"比較",txt] for h,txt in C['cross']]})
body=open(os.path.join(here,'matome_body.html'),encoding='utf-8').read()
body=body.replace('第1編 生命現象と物質 ／ 第2章 代謝とエネルギー',C['crumb']).replace('第2章 赤シートまとめ',C['name']+' 赤シートまとめ').replace('第2章 代謝とエネルギー ／ 赤シートまとめ',C['name']+' ／ 赤シートまとめ')
body=body.replace('const KEY="matome2-got"',f'const KEY="matome{ch}-got"')
assert '第2章' not in body, re.findall('.{20}第2章.{20}',body)
body=body.replace('/*DATA*/',json.dumps(data,ensure_ascii=False))
outp=os.path.join(here,'..',f'{ch}-0_akasheet-matome.html')
open(outp,'w',encoding='utf-8').write(head+'<body>\n'+body)
print(outp,sum(len(g['rows']) for g in data),'rows')
