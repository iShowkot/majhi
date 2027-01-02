import sys,json
for n in sys.argv[1:]:
    f=f'/home/user/majhi/cast/body/{n}.txt'; t=open(f).read(); i=t.index('\n'); d=json.loads(t[:i]); d.pop('s',None); open(f,'w').write(json.dumps(d,separators=(',',':'))+t[i:])
