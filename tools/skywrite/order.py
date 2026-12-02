import json,math
S=json.load(open('segs.json'));OUT={}
def rdp(P,e):
    if len(P)<3: return P
    a,b=P[0],P[-1];dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy)
    best,k=0,0
    for i in range(1,len(P)-1):
        d=abs(dy*P[i][0]-dx*P[i][1]+b[0]*a[1]-b[1]*a[0])/L if L>0 else math.hypot(P[i][0]-a[0],P[i][1]-a[1])
        if d>best: best,k=d,i
    return rdp(P[:k+1],e)[:-1]+rdp(P[k:],e) if best>e else [a,b]
def smooth(P,n=3):
    if len(P)<5: return P
    Q=[]
    for i in range(len(P)):
        lo,hi=max(0,i-n),min(len(P),i+n+1)
        if i<2 or i>len(P)-3: Q.append(P[i]);continue
        Q.append((sum(p[0] for p in P[lo:hi])/(hi-lo),sum(p[1] for p in P[lo:hi])/(hi-lo)))
    return Q
for w,segs in S.items():
    segs=[list(map(tuple,s)) for s in segs]
    def ck(p): return (round(p[0]/4),round(p[1]/4))
    # node = endpoints within 4px
    ends=[]
    def node(p):
        for i,q in enumerate(ends):
            if math.hypot(p[0]-q[0],p[1]-q[1])<=4.5: return i
        ends.append(p); return len(ends)-1
    E=[(node(s[0]),node(s[-1]),s) for s in segs]
    # components
    par=list(range(len(ends)))
    def f(x):
        while par[x]!=x: par[x]=par[par[x]];x=par[x]
        return x
    for a,b,_ in E: par[f(a)]=f(b)
    comp={}
    for i,(a,b,s) in enumerate(E): comp.setdefault(f(a),[]).append(i)
    small=set()
    for c,ids in comp.items():
        xs=[p[0] for i in ids for p in E[i][2]];ys=[p[1] for i in ids for p in E[i][2]]
        if max(xs)-min(xs)<34 and max(ys)-min(ys)<34: small|=set(ids)
    used=set();strokes=[]
    deg=lambda n:sum(1 for a,b,_ in E if a==n)+sum(1 for a,b,_ in E if b==n)
    def dirv(P,rev=False):
        P=P[::-1] if rev else P
        q=P[min(len(P)-1,8)];return math.atan2(q[1]-P[0][1],q[0]-P[0][0])
    def pick_start():
        cand=[i for i in range(len(E)) if i not in used and i not in small] or [i for i in range(len(E)) if i not in used]
        if not cand: return None
        best=None
        for i in cand:
            a,b,s=E[i]
            for rev in (False,True):
                st=s[-1] if rev else s[0]; n=b if rev else a
                score=st[0]-(30 if deg(n)==1 else 0)
                if best is None or score<best[0]: best=(score,i,rev)
        return best[1:]
    while True:
        r=pick_start()
        if r is None: break
        i,rev=r; path=[]
        while True:
            used.add(i);a,b,s=E[i];s=s[::-1] if rev else s
            path+= s if not path else s[1:]
            n=a if rev else b
            # heading at end
            q=path[max(0,len(path)-9)];h=math.atan2(path[-1][1]-q[1],path[-1][0]-q[0])
            opts=[]
            for j,(a2,b2,s2) in enumerate(E):
                if j in used or j in small: continue
                for r2,nn in ((False,a2),(True,b2)):
                    if nn==n:
                        d=dirv(s2,r2);t=abs((d-h+math.pi)%(2*math.pi)-math.pi);opts.append((t,j,r2))
            if not opts: break
            opts.sort(); 
            if opts[0][0]>2.4: break
            _,i,rev=opts[0]
        strokes.append(path)
    res=[]
    for p in strokes:
        L=sum(math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]) for i in range(len(p)-1))
        if L<7 and not (min(q[1] for q in p)<172): continue
        p=rdp(smooth(p),0.6)
        if len(p)==1 or L<1: p=[p[0],(p[0][0]+1,p[0][1])]
        res.append(p)
    allp=[q for s in res for q in s];x0=min(q[0] for q in allp);y0=92
    x1=max(q[0] for q in allp);y1=328
    OUT[w]={'tx':round(40-x0+6,1),'ty':250-y0+6,'w':round(x1-x0+12),'h':round(y1-y0+12),'d':' '.join('M'+' '.join('%g,%g'%(round(q[0]-x0+6,1),round(q[1]-y0+6,1)) for q in s) for s in res)}
    print(w,len(strokes),[len(s) for s in res],OUT[w]['w'],OUT[w]['h'],len(OUT[w]['d']))
json.dump(OUT,open('paths.json','w'))
