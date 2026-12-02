import json,numpy as np,math,sys
from skimage.morphology import skeletonize
from PIL import Image,ImageDraw
raw=json.load(open(sys.argv[1]))[0]['text']; raw=raw[:raw.rindex(chr(34))+1]; D=json.loads(json.loads(raw))
W,H=1500,380
OUT={}
def decode(s):
    g=np.zeros((H,W),bool)
    for row in s.split(';'):
        y,r=row.split(':');y=int(y);r=list(map(int,r.split(',')))
        for i in range(0,len(r),2): g[y,r[i]:r[i]+r[i+1]]=1
    return g
N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
for word in ["wonder","game on","discover","thrive","imagine"]:
    g=decode(D[word]); sk=skeletonize(g)
    P=set(zip(*np.nonzero(sk)))
    def nb(p): return [(p[0]+a,p[1]+b) for a,b in N8 if (p[0]+a,p[1]+b) in P]
    # build segments between nodes (deg!=2); treat clustered junction pixels
    deg={p:len(nb(p)) for p in P}
    nodes={p for p in P if deg[p]!=2}
    used=set(); segs=[]
    def k(a,b): return (a,b) if a<b else (b,a)
    def walk(a,b):
        path=[a,b]; used.add(k(a,b)); prev,cur=a,b
        while cur not in nodes:
            n=[q for q in nb(cur) if q!=prev and k(cur,q) not in used]
            if not n: break
            prev,cur=cur,n[0]; used.add(k(prev,cur)); path.append(cur)
        return path
    for p in nodes:
        for q in nb(p):
            if k(p,q) not in used: segs.append(walk(p,q))
    for p in P:
        for q in nb(p):
            if k(p,q) not in used: segs.append(walk(p,q))
    # merge junction clusters: map node pixels to cluster ids
    nodeL=list(nodes); cid={}
    for p in nodeL:
        if p in cid: continue
        st=[p]; cid[p]=p
        while st:
            c=st.pop()
            for q in nb(c):
                if q in nodes and q not in cid: cid[q]=p; st.append(q)
    def endc(p): return cid.get(p,p)
    segs=[s for s in segs if not (len(s)<=3 and endc(s[0])==endc(s[-1]) and s[0] in nodes and s[-1] in nodes)]
    # prune spurs: segments with a free end (deg1) shorter than 12 px
    for it in range(3):
        cnt={}
        for s in segs:
            for e in (endc(s[0]),endc(s[-1])): cnt[e]=cnt.get(e,0)+1
        segs=[s for s in segs if not (len(s)<14 and (cnt[endc(s[0])]==1 or cnt[endc(s[-1])]==1) and max(cnt[endc(s[0])],cnt[endc(s[-1])])>=3)]
    OUT[word]=[[(int(x),int(y)) for y,x in s] for s in segs]
    print(word,len(segs),[len(s) for s in segs])
json.dump(OUT,open('segs.json','w'))
