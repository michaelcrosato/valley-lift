# Checks that every t()/th() call passes the {placeholders} its English line needs. Run from the source folder: python3 test/scan_placeholders.py
import re,glob,json,subprocess
src=open('lines_en.mjs').read()
keys={}
for m in re.finditer(r'"([\w.]+)"\s*:\s*(P\((?:[^()]|\([^()]*\))*\)|\[(?:[^\[\]])*\]|"(?:[^"\\]|\\.)*")',src):
  keys[m.group(1)]=set(re.findall(r'\{(\w+)\}',m.group(2)))
bad=[]
for f in sorted(glob.glob('*.js')):
  s=open(f).read()
  for m in re.finditer(r"\b(t|th)\('([\w.]+)'\s*(\)|,)",s):
    k=m.group(2);need=keys.get(k)
    if need and m.group(3)==')':bad.append((f[-25:],k,sorted(need)))
print(len(bad))
for b in bad[:40]:print(b)
miss=[]
for f in sorted(glob.glob('*.js')):
  s=open(f).read()
  for m in re.finditer(r"\b(t|th)\('([\w.]+)',\{",s):
    k=m.group(2);need=keys.get(k)
    if not need:continue
    i=m.end();d=1;j=i
    while d and j<len(s):
      c=s[j];d+= c=='{' or c=='(' or c=='[';d-= c=='}' or c==')' or c==']';j+=1
    body=s[i:j-1];have=set()
    dd=0;tok=''
    for part in re.split(r'(,)',body):pass
    # collect keys at depth0
    depth=0;cur=''
    for c in body+',':
      if c in '{([':depth+=1
      if c in '})]':depth-=1
      if c==',' and depth==0:
        mm=re.match(r'\s*(\w+)\s*(:|$)',cur)
        if mm:have.add(mm.group(1))
        cur=''
      else:cur+=c
    lack=need-have-{'count'} if 'count' in have else need-have
    if lack:miss.append((f[-22:],k,sorted(lack),sorted(have)))
print('missing vars',len(miss))
for x in miss[:40]:print(x)
