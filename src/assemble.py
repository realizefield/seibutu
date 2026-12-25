import os,sys
base,body,data,title,prefix,out=sys.argv[1:7]
s=open(base,encoding='utf-8').read()
head=s.split('<body>',1)[0]
import re
head=re.sub(r'<title>.*?</title>',f'<title>{title}</title>',head)
tail='const $=s'+s.split('const $=s',1)[1]
tail=re.sub(r'abc-[0-9]-[0-9]-',f'abc-{prefix}-',tail)
html=head+'<body>\n'+open(body,encoding='utf-8').read()+'\n<script>\n{\n'+open(data,encoding='utf-8').read()+'\n'+tail
# 四国めたんのポップ解説（koe/data に台本データがある単元だけ）
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','koe','tools'))
from ireru import ireru
html=ireru(html,prefix)
open(out,'w',encoding='utf-8').write(html)
