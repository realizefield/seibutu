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
   ('4-2_gensuu-bunretsu.html#s2','遺伝子の組み合わせが多様になる2つのしくみ：染色体の{独立}な分配と{乗換え}')])}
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
