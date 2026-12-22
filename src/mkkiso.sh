# 生物基礎の単元を src から作り直す（使い方: cd src; bash mkkiso.sh K1-2 K4-1 …）
for n in "$@"; do f=$(cd ..; ls ${n}_*.html); t=$(grep -o '<title>[^<]*' ../$f | sed 's/<title>//'); python3 mkunit.py $n $f "$t"; done
