import re,json,os
from bs4 import BeautifulSoup
AR=re.compile(r'[\u0600-\u06FF]')
pairs=[]
for f in sorted(os.listdir('standards')):
    if not f.endswith('.html'): continue
    a='standards/'+f; b='en/standards/'+f
    if os.path.exists(b): pairs.append((a,b))
print('pairs:',len(pairs))
def vis(path):
    s=BeautifulSoup(open(path,encoding='utf-8').read(),'html.parser')
    return [(t.parent.name,str(t).strip()) for t in s.find_all(string=True) if t.parent.name not in ('script','style') and str(t).strip()]
tm={}
conflicts=0
for a,b in pairs:
    na,nb=vis(a),vis(b)
    assert len(na)==len(nb),(a,len(na),len(nb))
    for (ta,x),(tb,y) in zip(na,nb):
        if not AR.search(x): continue
        if x in tm and tm[x]!=y:
            conflicts+=1
            continue
        tm[x]=y
print('tm entries:',len(tm),'conflicts:',conflicts)
json.dump(tm,open('/tmp/tm.json','w'),ensure_ascii=False,indent=0)
# script arabic strings
def scripts(path):
    s=BeautifulSoup(open(path,encoding='utf-8').read(),'html.parser')
    out=[]
    for sc in s.find_all('script'):
        t=sc.string or ''
        out.extend(re.findall(r'"([^"\\]*[\u0600-\u06FF][^"\\]*)"',t))
        out.extend(re.findall(r"'([^'\\]*[\u0600-\u06FF][^'\\]*)'",t))
        out.extend(re.findall(r'>([^<>{]*[\u0600-\u06FF][^<>{]*)<',t))
    return out
for a,b in pairs:
    sa=set(x.strip() for x in scripts(a) if x.strip())
    miss=[x for x in sa if x not in tm]
    print(f'{a}: script-ar-strings {len(sa)} not-in-visible-tm {len(miss)}')
    if miss[:3]: print('   e.g.',miss[:3])
