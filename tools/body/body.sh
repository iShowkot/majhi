# body.sh PORT names OUTDIR : makes the map of each named model from the running game. Start the game first: node d.mjs PORT menu 0 0 0 (needs three 0.170.0 in /tmp/st/node_modules, see lib.mjs)
# example: node d.mjs 9100 menu 0 0 0 & then bash body.sh 9100 bepari,nana ../../cast/body ; measure.js (posted the same way) says how much of a forearm and hand lies inside the body
D=$(cd "$(dirname "$0")"; pwd);P=$1;OUT=$3;mkdir -p $OUT;for n in $(echo $2|tr , ' ');do sed "s/NAME/$n/" $D/body.js > /tmp/b_$P.js; curl -s --noproxy localhost -m 100 --data-binary @/tmp/b_$P.js localhost:$((P+1000))/ev > /tmp/b_$P.out; python3 - $OUT /tmp/b_$P.out <<'Y'
import sys
s=open(sys.argv[2]).read();p=s.split('|')
if len(p)<3: print(s[:400])
else: open(f'{sys.argv[1]}/{p[0]}.txt','w').write(p[1]); h=p[1].split('\n')[0]; print(p[0],len(p[1]),h[:20],h[h.index('"r"'):][:70],p[2])
Y
done
