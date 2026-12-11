# 使い方: python3 mkunit.py 1-2 ファイル名.html "題"
import sys,subprocess,os
pre,out,title=sys.argv[1:4]
b=open(f'{pre}_body.html',encoding='utf-8').read()
b=b.replace('@@TAIL@@',open('tail_common.html',encoding='utf-8').read())
open(f'/tmp/{pre}_full.html','w',encoding='utf-8').write(b)
subprocess.run(['python3','assemble.py','base.html',f'/tmp/{pre}_full.html',f'{pre}_data.js',title,pre,'../'+out],check=True)
