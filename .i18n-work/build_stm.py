import re,json,os,difflib
from bs4 import BeautifulSoup
AR=re.compile(r'[\u0600-\u06FF]')
SEG=re.compile(r'"((?:[^"\\]|\\.)*)"|\'((?:[^\'\\]|\\.)*)\'',re.S)
def skel(line):
    parts=[];lits=[];pos=0
    for m in SEG.finditer(line):
        parts.append(line[pos:m.start()]); parts.append('\x00')
        lits.append(m.group(1) if m.group(1) is not None else m.group(2)); pos=m.end()
    parts.append(line[pos:])
    return ''.join(parts),lits
def script_lines(p):
    s=BeautifulSoup(open(p,encoding='utf-8').read(),'html.parser')
    out=[]
    for sc in s.find_all('script'):
        if (sc.get('type') or '')=='application/ld+json': continue
        out.extend((sc.string or '').split('\n'))
    return out
pairs=[]
for f in sorted(os.listdir('standards')):
    if not f.endswith('.html'): continue
    if os.path.exists('en/standards/'+f): pairs.append(('standards/'+f,'en/standards/'+f))
stm={};conf=0;skipped=0
for a,b in pairs:
    la,lb=script_lines(a),script_lines(b)
    sm=difflib.SequenceMatcher(None,la,lb,autojunk=False)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag!='replace' or (i2-i1)!=(j2-j1): skipped+=1; continue
        for k in range(i2-i1):
            sx,lx=skel(la[i1+k]); sy,ly=skel(lb[j1+k])
            if sx!=sy or len(lx)!=len(ly): continue
            for u,v in zip(lx,ly):
                if AR.search(u):
                    if u in stm and stm[u]!=v: conf+=1; continue
                    stm[u]=v
print('script tm',len(stm),'conflicts',conf,'skipped blocks',skipped)
json.dump(stm,open('/tmp/stm.json','w'),ensure_ascii=False,indent=0)
for k in list(stm)[:5]: print('  ',k[:60],'=>',stm[k][:60])
