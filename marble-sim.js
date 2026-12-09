/* marble-sim.js: Zayden's Marble Run (rebuilt Dec 9, 2026). The marble's physics (a fixed 1/240 s step, so a run always rolls the same way)
   and the daily build challenges. Cell units: x across, y down; row 0 is the top row of holes, the chute sits above it, the cup row below row H-1.
   Only + - * / and sqrt in anything the run depends on (no sin/cos), so the same board rolls the same way every time.
   Pieces {t, c, r, f, fx}: t = ramp | funnel | spiral | loop | saw | bounce | block; (c,r) = top-left hole; f = which way it faces
   (+1 right, -1 left; a bouncer also 0 = flat); fx = glued down. */
(function(root){
"use strict";
var DT=1/240, G=14, R=.2, TH=.035, E=.24, MU=.3, VMAX=11, MAXT=22, GEMR=.36, VLOOP=3.4;
var SIZE={ramp:[2,1],funnel:[2,1],spiral:[1,2],loop:[2,2],saw:[2,1],bounce:[1,1],block:[1,1]};
var KINDS=["ramp","funnel","bounce","saw","spiral","loop"];

/* ---------- colliders ---------- */
function seg(L,ax,ay,bx,by,o){ var s={ax:ax,ay:ay,bx:bx,by:by,e:E,pid:-1}; if(o) for(var k in o) s[k]=o[k]; L.push(s); return s; }
function box(L,x0,y0,x1,y1,o){ seg(L,x0,y0,x1,y0,o); seg(L,x1,y0,x1,y1,o); seg(L,x1,y1,x0,y1,o); seg(L,x0,y1,x0,y0,o); }
function sawEnds(p,s){ var px=p.c+1, py=p.r+.62, h=.9, n=Math.sqrt(1+.33*.33), dx=h/n, dy=h*.33/n*s; return [px-dx,py-dy,px+dx,py+dy]; }
function pieceCols(p,i,L,C){ var c=p.c, r=p.r, f=p.f, o={pid:i};
  if(p.t==="block"){ box(L,c+.05,r+.05,c+.95,r+.95,o); }
  else if(p.t==="ramp"){ if(f>0){ seg(L,c+.06,r+.3,c+1.94,r+.7,o); seg(L,c+.07,r+.06,c+.07,r+.3,o); }
    else { seg(L,c+1.94,r+.3,c+.06,r+.7,o); seg(L,c+1.93,r+.06,c+1.93,r+.3,o); } }
  else if(p.t==="funnel"){ seg(L,c+.03,r+.08,c+.76,r+.92,o); seg(L,c+1.97,r+.08,c+1.24,r+.92,o); }
  else if(p.t==="spiral"){ box(L,c+.16,r+.22,c+.84,r+1.94,o); }
  else if(p.t==="loop"){ seg(L,c+.02,r+1.94,c+1.98,r+1.94,o); C.push({x:c+1,y:r+1.04,rad:.92,pid:i}); }
  else if(p.t==="saw"){ var e=sawEnds(p,f>=0?1:-1); seg(L,e[0],e[1],e[2],e[3],{pid:i,saw:1}); }
  else if(p.t==="bounce"){ var a=f>0?[c+.12,r+.42,c+.88,r+.66]:f<0?[c+.12,r+.66,c+.88,r+.42]:[c+.12,r+.54,c+.88,r+.54];
    seg(L,a[0],a[1],a[2],a[3],{pid:i,spring:1}); box(L,c+.24,r+.72,c+.76,r+.96,o); } }
function colliders(B,pcs){ var L=[], C=[], W=B.W, H=B.H;
  seg(L,0,-4,0,H+1.2); seg(L,W,-4,W,H+1.2);                                     /* the frame's sides */
  seg(L,B.g+.08,B.H+.22,B.g+.08,B.H+.98); seg(L,B.g+.92,B.H+.22,B.g+.92,B.H+.98);  /* the cup's sides */
  pcs.forEach(function(p,i){ pieceCols(p,i,L,C); }); return {L:L,C:C}; }

/* ---------- capture pieces: the funnel, the spiral and the loop take the marble for a while, then let it go ---------- */
function capOf(p,x,y,vx,vy){ var c=p.c, r=p.r;
  if(p.t==="funnel") return vy>0&&x>c+.2&&x<c+1.8&&y>r+.1&&y<r+.5 ? {T:1.05,x:c+1,y:r+1.04,vx:0,vy:1.1} : null;
  if(p.t==="spiral"){ if(!(vy>0&&x>c+.12&&x<c+.88&&y>r-.04&&y<r+.3)) return null; var d=p.f>=0?1:-1;
    return {T:1.7,x:d>0?c+1+R+.04:c-R-.04,y:r+1.78,vx:2.5*d,vy:.2}; }
  if(p.t==="loop"){ var d2=p.f>=0?1:-1, inx=d2>0?(x>c-.08&&x<c+.42):(x>c+1.58&&x<c+2.08);
    if(!(inx&&y>r+1.15&&y<r+1.86&&vx*d2>.25)) return null; var s=Math.sqrt(vx*vx+vy*vy);
    if(s>=VLOOP) return {T:.35+4.6/s,x:d2>0?c+1.9:c+.1,y:r+1.94-TH-R,vx:d2*s*.86,vy:0,full:1,s:s};
    return {T:.5+1.6/s,x:d2>0?c+.1:c+1.9,y:r+1.94-TH-R,vx:-d2*s*.72,vy:0,full:0,s:s}; }
  return null; }

/* ---------- one run ---------- */
function Run(B,pcs){ this.B=B; this.pcs=pcs; this.saw={}; var self=this;
  pcs.forEach(function(p,i){ if(p.t==="saw") self.saw[i]=p.f>=0?1:-1; });
  var cl=colliders(B,pcs); this.L=cl.L; this.C=cl.C;
  this.x=B.s+.5; this.y=-.55; this.vx=0; this.vy=0; this.t=0; this.cap=null; this.got={}; this.end=null; this.still=0; this.touch=null; this.hit={}; this.spin=0; }
Run.prototype.setSaw=function(i,s){ this.saw[i]=s; var e=sawEnds(this.pcs[i],s); for(var k=0;k<this.L.length;k++){ var q=this.L[k]; if(q.saw&&q.pid===i){ q.ax=e[0]; q.ay=e[1]; q.bx=e[2]; q.by=e[3]; } } };
/* one fixed step; events go into ev (an array) when given */
Run.prototype.step=function(ev){ if(this.end) return; var B=this.B; this.t+=DT; this.touch=null;
  if(this.cap){ var cp=this.cap; cp.left-=DT; if(cp.left>0) return; this.cap=null; this.x=cp.x; this.y=cp.y; this.vx=cp.vx; this.vy=cp.vy; this.still=0;
    if(ev) ev.push({k:"out",pid:cp.pid}); return; }
  this.vy+=G*DT; var sp=Math.sqrt(this.vx*this.vx+this.vy*this.vy); if(sp>VMAX){ this.vx*=VMAX/sp; this.vy*=VMAX/sp; }
  this.x+=this.vx*DT; this.y+=this.vy*DT;
  /* a capture piece takes the marble */
  for(var i=0;i<this.pcs.length;i++){ var p=this.pcs[i]; if(p.t!=="funnel"&&p.t!=="spiral"&&p.t!=="loop") continue;
    var c=capOf(p,this.x,this.y,this.vx,this.vy); if(c){ c.pid=i; c.left=c.T; c.fx=this.x; c.fy=this.y; c.ivx=this.vx; c.ivy=this.vy; this.cap=c; this.hit[i]=1; if(ev) ev.push({k:"cap",pid:i,t:p.t,c:c}); return; } }
  var contact=false, imp=0, rr=R+TH;
  for(var it=0;it<2;it++){
    for(var k=0;k<this.L.length;k++){ var s=this.L[k], ex=s.bx-s.ax, ey=s.by-s.ay, ll=ex*ex+ey*ey, u=((this.x-s.ax)*ex+(this.y-s.ay)*ey)/ll;
      if(u<0) u=0; else if(u>1) u=1; var qx=s.ax+ex*u, qy=s.ay+ey*u, dx=this.x-qx, dy=this.y-qy, d2=dx*dx+dy*dy; if(d2>=rr*rr||d2<1e-12) continue;
      var d=Math.sqrt(d2), nx=dx/d, ny=dy/d; this.x+=nx*(rr-d); this.y+=ny*(rr-d); var vn=this.vx*nx+this.vy*ny;
      if(s.saw&&s.pid>=0){ var sd=this.saw[s.pid], px=this.pcs[s.pid].c+1; if((this.x-px)*sd<-.12){ this.setSaw(s.pid,-sd); if(ev) ev.push({k:"saw",pid:s.pid,s:-sd}); } }
      if(vn<0){ if(s.spring){ var out=Math.max(-vn*.9,6.1); this.vx+=(out-vn)*nx; this.vy+=(out-vn)*ny; if(ev) ev.push({k:"boing",pid:s.pid,v:-vn}); }
        else { if(-vn>imp) imp=-vn; this.vx-=(1+s.e)*vn*nx; this.vy-=(1+s.e)*vn*ny; } }
      var tx=this.vx-(this.vx*nx+this.vy*ny)*nx, ty=this.vy-(this.vx*nx+this.vy*ny)*ny; this.vx-=tx*MU*DT; this.vy-=ty*MU*DT;
      contact=true; if(s.pid>=0){ this.hit[s.pid]=1; this.touch=s.pid; } }
    for(var j=0;j<this.C.length;j++){ var q=this.C[j], ddx=this.x-q.x, ddy=this.y-q.y, dd=Math.sqrt(ddx*ddx+ddy*ddy), lim=q.rad+R; if(dd>=lim||dd<1e-9) continue;
      var mx=ddx/dd, my=ddy/dd; this.x=q.x+mx*lim; this.y=q.y+my*lim; var v2=this.vx*mx+this.vy*my; if(v2<0){ if(-v2>imp) imp=-v2; this.vx-=(1+E)*v2*mx; this.vy-=(1+E)*v2*my; }
      contact=true; this.hit[q.pid]=1; this.touch=q.pid; } }
  this.contact=contact; if(ev&&imp>.9) ev.push({k:"hit",v:imp,pid:this.touch});
  for(var g=0;g<B.gems.length;g++){ if(this.got[g]) continue; var gx=this.x-B.gems[g][0], gy=this.y-B.gems[g][1]; if(gx*gx+gy*gy<GEMR*GEMR){ this.got[g]=1; if(ev) ev.push({k:"gem",i:g}); } }
  var spd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
  if(this.y>B.H+.3&&this.x>B.g+.08&&this.x<B.g+.92){ this.end="cup"; if(ev) ev.push({k:"cup"}); return; }
  if(this.y>B.H+.62){ this.end="floor"; if(ev) ev.push({k:"floor"}); return; }
  if(contact&&spd<.16){ this.still+=DT; if(this.still>.7){ this.end="stop"; if(ev) ev.push({k:"stop"}); return; } } else this.still=0;
  if(this.t>MAXT){ this.end="stop"; if(ev) ev.push({k:"stop"}); } };
Run.prototype.win=function(){ return this.end==="cup"&&Object.keys(this.got).length===this.B.gems.length; };
/* the whole run at once (for the generator, the hint and tests): the end, gems, pieces touched, and the path every 6 steps */
function play(B,pcs,keepPath){ var r=new Run(B,pcs), path=keepPath?[]:null, n=0, tl={}, used={}, ev=[];
  while(!r.end){ ev.length=0; r.step(ev); for(var e=0;e<ev.length;e++){ var q=ev[e]; if(q.k==="boing") used[q.pid]=1; else if(q.k==="cap"){ if(q.t!=="loop"||q.c.full) used[q.pid]=1; else if(!used[q.pid]) used[q.pid]=-1; } } if(r.touch!=null&&tl[r.touch]==null) tl[r.touch]=r.t; if(r.cap&&tl[r.cap.pid]==null) tl[r.cap.pid]=r.t;
    if(path&&(n++%6===0)) path.push([r.x,r.y,r.cap?1:0,r.contact?1:0,r.t,r.vx,r.vy]); }
  return {end:r.end,win:r.win(),got:r.got,hit:r.hit,used:used,first:tl,t:r.t,x:r.x,y:r.y,path:path}; }

/* ---------- the board's holes ---------- */
function cellsOf(p){ var s=SIZE[p.t], out=[]; for(var dr=0;dr<s[1];dr++) for(var dc=0;dc<s[0];dc++) out.push([p.r+dr,p.c+dc]); return out; }
function fits(B,pcs,p,skip){ var s=SIZE[p.t]; if(p.c<0||p.r<0||p.c+s[0]>B.W||p.r+s[1]>B.H) return false;
  if(p.t==="spiral"){ var ex=p.f>=0?p.c+1:p.c-1; if(ex<0||ex>=B.W) return false; }
  var mine={}; cellsOf(p).forEach(function(q){ mine[q[0]*B.W+q[1]]=1; });
  for(var g=0;g<B.gems.length;g++){ var gc=Math.floor(B.gems[g][0]), gr=Math.floor(B.gems[g][1]); if(mine[gr*B.W+gc]) return false; }
  for(var i=0;i<pcs.length;i++){ if(i===skip) continue; var cs=cellsOf(pcs[i]); for(var j=0;j<cs.length;j++) if(mine[cs[j][0]*B.W+cs[j][1]]) return false; }
  return true; }

/* ---------- the daily challenges ---------- */
function rng(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
/* Monday..Sunday: board size, the pieces in play (the newest one is the day's star), pieces to place, glued pieces, extras you won't need, gems */
var LV=[
  {W:5,H:7, kinds:["ramp"], k:2, fx:0, dec:0, gems:1},
  {W:5,H:8, kinds:["ramp","funnel"], k:2, fx:1, dec:0, gems:1},
  {W:6,H:8, kinds:["ramp","funnel","bounce"], k:3, fx:1, dec:0, gems:2},
  {W:6,H:9, kinds:["ramp","funnel","bounce","saw"], k:3, fx:1, dec:1, gems:2},
  {W:6,H:9, kinds:["ramp","funnel","bounce","saw","spiral"], k:4, fx:1, dec:1, gems:2},
  {W:7,H:10,kinds:["ramp","funnel","bounce","saw","spiral","loop"], k:4, fx:2, dec:1, gems:3},
  {W:7,H:10,kinds:["ramp","funnel","bounce","saw","spiral","loop"], k:5, fx:2, dec:2, gems:3}];
function pick(rn,a){ return a[Math.floor(rn()*a.length)]; }
function kindFor(rn,lv,need){ var ks=LV[lv].kinds; if(need&&ks.length>1&&rn()<.5) return ks[ks.length-1]; if(rn()<.42) return "ramp"; return pick(rn,ks); }
/* anchors that put a piece's catching part under the marble at (x,y) */
function anchors(t,x,y){ var c=Math.floor(x), r=Math.floor(y), A=[];
  if(t==="ramp"||t==="saw"||t==="funnel"){ A.push([c-1,r],[c,r],[c-1,r+1],[c,r+1]); }
  else if(t==="bounce"){ A.push([c,r],[c,r+1]); }
  else if(t==="spiral"){ A.push([c,r+1],[c,r+2],[c,r]); }
  return A; }
/* a loop must meet a fast marble at its open side, rolling the right way */
function loopAnchors(x,y,d){ var A=[], cs=d>0?[Math.floor(x+.1),Math.floor(x)+1,Math.floor(x)+2]:[Math.ceil(x-.1)-2,Math.floor(x)-2,Math.floor(x)-3], r0=Math.floor(y-1.62);
  for(var i=0;i<3;i++) for(var j=0;j<3;j++) A.push([cs[j],r0+i]); return A; }
function good(pcs,res,upto){ for(var j=0;j<=upto;j++){ var t=pcs[j].t; if(!res.hit[j]) return false;
    if((t==="funnel"||t==="spiral"||t==="loop"||t==="bounce")&&res.used[j]!==1) return false; } return true; }
function attempt(lv,rn){ var L=LV[lv], W=L.W, H=L.H, s=1+Math.floor(rn()*(W-2)), B={W:W,H:H,s:s,g:-9,gems:[]}, pcs=[], total=L.k+L.fx, hasNew=L.kinds.length===1;
  for(var i=0;i<total;i++){ var res=play(B,pcs,true), tail=res.path.filter(function(q){ return !q[2]&&!q[3]&&q[1]>.4&&q[1]<H-1.2&&q[4]>(i?res.first[i-1]||0:0); });
    if(tail.length<3) return null; var ok=false;
    var fast=tail.filter(function(q){ return Math.abs(q[5])>2.2&&q[5]*q[5]+q[6]*q[6]>3.7*3.7; });
    for(var tries=0;tries<26&&!ok;tries++){ var q=tail[Math.floor(rn()*tail.length)], t=kindFor(rn,lv,!hasNew&&i>=total-2);
      if(t==="loop"){ if(!fast.length) t="ramp"; else q=fast[Math.floor(rn()*fast.length)]; }
      var fs=t==="bounce"?[-1,0,1]:[-1,1], f=t==="loop"?(q[5]>0?1:-1):pick(rn,fs), A=t==="loop"?loopAnchors(q[0],q[1],f):anchors(t,q[0],q[1]);
      for(var a=0;a<A.length&&!ok;a++){ var p={t:t,c:A[a][0],r:A[a][1],f:f}; if(!fits(B,pcs,p)) continue;
        var nx=pcs.concat([p]), r2=play(B,nx,false); if(!good(nx,r2,i)||r2.end==="stop") continue;
        pcs=nx; ok=true; if(t===L.kinds[L.kinds.length-1]) hasNew=true; } }
    if(!ok) return null; }
  if(!hasNew) return null;
  var fin=play(B,pcs,true); if(fin.end!=="floor"||!good(pcs,fin,pcs.length-1)) return null;
  /* the cup goes where the marble lands */
  var last=fin.path[fin.path.length-1], lx=fin.x, gc=Math.floor(lx), fr=lx-gc; if(gc<0||gc>=W||fr<.24||fr>.76) return null;
  B.g=gc; fin=play(B,pcs,true); if(fin.end!=="cup"||!good(pcs,fin,pcs.length-1)) return null; if(fin.t<2.2||fin.t>15) return null;
  /* roles: glued pieces stay on the board; the rest go in the tray */
  var idx=pcs.map(function(p,i){ return i; }), fxd={}; for(var n=0;n<L.fx;n++){ var cand=idx.filter(function(i){ return !fxd[i]; }); fxd[pick(rn,cand)]=1; }
  /* gems: on the marble's way, after a tray piece has sent it there, clear of every piece */
  var player=idx.filter(function(i){ return !fxd[i]; }), lastP=-1; player.forEach(function(i){ var tt=fin.first[i]; if(tt!=null&&tt>lastP) lastP=tt; });
  var firstP=1e9; player.forEach(function(i){ var tt=fin.first[i]; if(tt!=null&&tt<firstP) firstP=tt; });
  var spots=fin.path.filter(function(q){ if(q[2]||q[4]<=firstP+.15||q[1]<.3||q[1]>H-.35) return false; var gc2=Math.floor(q[0]), gr2=Math.floor(q[1]);
    for(var k=0;k<pcs.length;k++){ var cs=cellsOf(pcs[k]); for(var m=0;m<cs.length;m++) if(cs[m][0]===gr2&&cs[m][1]===gc2) return false; }
    var fx2=q[0]-gc2, fy2=q[1]-gr2; return fx2>.22&&fx2<.78&&fy2>.2&&fy2<.8; });
  if(spots.length<L.gems) return null;
  var lateOK=spots.filter(function(q){ return q[4]>=lastP; }); var gems=[];
  if(lateOK.length) gems.push(pick(rn,lateOK));
  for(var tries2=0;tries2<60&&gems.length<L.gems;tries2++){ var q2=pick(rn,spots), far=true;
    gems.forEach(function(g){ var a2=g[0]-q2[0], b2=g[1]-q2[1]; if(a2*a2+b2*b2<1.6*1.6||(Math.floor(g[0])===Math.floor(q2[0])&&Math.floor(g[1])===Math.floor(q2[1]))) far=false; }); if(far) gems.push(q2); }
  if(gems.length<L.gems) return null;
  B.gems=gems.map(function(g){ return [Math.round(g[0]*100)/100,Math.round(g[1]*100)/100]; });
  var chk=play(B,pcs,true); if(!chk.win) return null;
  /* wooden blocks where the marble never goes (they shut some other ways and make the board a place) */
  var blocks=[], nb=1+Math.floor(rn()*(lv>=3?3:2));
  for(var tries3=0;tries3<40&&blocks.length<nb;tries3++){ var bp={t:"block",c:Math.floor(rn()*W),r:1+Math.floor(rn()*(H-1)),f:0};
    if(!fits(B,pcs.concat(blocks),bp)) continue; var near=false;
    chk.path.forEach(function(q){ if(q[0]>bp.c-.65&&q[0]<bp.c+1.65&&q[1]>bp.r-.65&&q[1]<bp.r+1.65) near=true; }); if(near) continue; blocks.push(bp); }
  var fixed=blocks.concat(pcs.filter(function(p,i){ return fxd[i]; }).map(function(p){ return {t:p.t,c:p.c,r:p.r,f:p.f,fx:1}; }));
  var sol=pcs.filter(function(p,i){ return !fxd[i]; }).map(function(p){ return {t:p.t,c:p.c,r:p.r,f:p.f}; });
  if(!play(B,fixed.concat(sol),false).win) return null;
  if(play(B,fixed,false).win) return null;
  /* nothing already in the right place may win without the player: and one-piece-short must not win either */
  for(var d=0;d<sol.length;d++){ var less=sol.filter(function(p,i){ return i!==d; }); if(play(B,fixed.concat(less),false).win) return null; }
  var inv={}; sol.forEach(function(p){ inv[p.t]=(inv[p.t]||0)+1; });
  for(var e=0;e<L.dec;e++){ var dk=pick(rn,L.kinds); inv[dk]=(inv[dk]||0)+1; }
  B.fixed=fixed; B.sol=sol; B.inv=inv; B.lv=lv; B.newKind=L.kinds.length>1?L.kinds[L.kinds.length-1]:"ramp"; return B; }
function make(lv,seed){ var rn=rng(seed*2654435761+lv*97+11);
  for(var n=0;n<900;n++){ var b=attempt(lv,rn); if(b){ b.tries=n+1; return b; } }
  return lv>0?make(lv-1,seed+1):null; }
function day(lv,dayN){ var out=[]; for(var i=0;i<3;i++) out.push(make(lv,dayN*31+i*7919+3)); return out; }

root.MRS={DT:DT,G:G,R:R,TH:TH,VLOOP:VLOOP,SIZE:SIZE,KINDS:KINDS,LV:LV,Run:Run,play:play,fits:fits,cellsOf:cellsOf,sawEnds:sawEnds,make:make,day:day,rng:rng};
})(typeof window!=="undefined"?window:globalThis);
