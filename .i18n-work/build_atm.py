import re,json,os
from bs4 import BeautifulSoup
AR=re.compile(r'[\u0600-\u06FF]')
def els(p):
    s=BeautifulSoup(open(p,encoding='utf-8').read(),'html.parser')
    return s.find_all(True)
pairs=[]
for f in sorted(os.listdir('standards')):
    if f.endswith('.html') and os.path.exists('en/standards/'+f):
        pairs.append(('standards/'+f,'en/standards/'+f))
atm={};conf=0;mismatch=0
for a,b in pairs:
    ea,eb=els(a),els(b)
    if len(ea)!=len(eb):
        print('element count differs',a,len(ea),len(eb)); continue
    for x,y in zip(ea,eb):
        if x.name!=y.name: mismatch+=1; continue
        for k,v in x.attrs.items():
            if k not in y.attrs: continue
            vals=v if isinstance(v,list) else [v]
            yvals=y.attrs[k] if isinstance(y.attrs[k],list) else [y.attrs[k]]
            if len(vals)!=len(yvals): continue
            for u,w in zip(vals,yvals):
                if isinstance(u,str) and AR.search(u) and isinstance(w,str):
                    u=u.strip()
                    if u in atm and atm[u]!=w: conf+=1; continue
                    atm[u]=w
print('attr tm',len(atm),'conflicts',conf,'tag mismatches',mismatch)
json.dump(atm,open('/tmp/atm.json','w'),ensure_ascii=False,indent=0)
for k in list(atm)[:6]: print('  ',k[:50],'=>',atm[k][:50])
