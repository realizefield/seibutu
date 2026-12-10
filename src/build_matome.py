import json,re,sys
base=open('/home/user/seibutu/src/base.html',encoding='utf-8').read()
head=base.split('<body>',1)[0]
head=re.sub(r'<title>.*?</title>','<title>第2章 赤シートまとめ</title>',head)
units=json.load(open('/tmp/sum.json',encoding='utf-8'))
cross={"f":"","t":"6 章をまたぐ比較（入試によく出る）","names":{},"S":[
 ["2-2_kokyu.html#s4","ATPのつくり方：呼吸は{酸化的リン酸化}、光合成は{光リン酸化}"],
 ["2-4_kougousei.html#s4","H⁺がたまる所：呼吸は{膜間}、光合成は{チラコイドの内側}"],
 ["2-2_kokyu.html#s2","水素の運び屋：呼吸は{NAD⁺}・FAD、光合成は{NADP⁺}"],
 ["2-2_kokyu.html#s3","CO₂が出る：{クエン酸回路}　CO₂を取りこむ：{カルビン・ベンソン回路}"],
 ["2-4_kougousei.html#s3","O₂を使う：呼吸の{電子伝達系}　O₂が出る：光化学系{Ⅱ}（水の分解）"],
 ["2-3_hakkou.html#s5","グルコース1分子のATP：呼吸 最大{38}、発酵 {2}"],
 ["2-5_kagakugousei-chisso.html#s1","炭酸同化のエネルギー：光合成は{光}、化学合成は無機物の{酸化}"],
 ["2-1_taisha-atp.html#s1","呼吸・発酵は{異化}、光合成・化学合成・窒素同化は{同化}"]]}
data=[]
for u in units:
    data.append({"t":u["t"],"rows":[[f'{u["f"]}#{s}',f'{u["names"].get(s,s)}',txt] for s,txt in u["S"]]})
data.append({"t":cross["t"],"rows":[[h,"比較",txt] for h,txt in cross["S"]]})
body=open('/tmp/mk/matome_body.html',encoding='utf-8').read().replace('/*DATA*/',json.dumps(data,ensure_ascii=False))
open(sys.argv[1],'w',encoding='utf-8').write(head+'<body>\n'+body)
