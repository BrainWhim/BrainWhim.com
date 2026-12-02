/* bw-skywrite.js: a little comet writes one word across the hero sky in gold stardust (Judy, Dec 2).
   BWSky.write(host, word): host is an empty positioned box; the word fills its width.
   The letters are the real Pacifico word (the font the page already loads): a soft gold base, filled
   with glitter, stardust spilling past the edges and a few twinkling stars; uncovered in writing order
   by a mask that follows each word's centerline, which the comet rides. A sparkle trail stays behind.
   Writes once per visit (sessionStorage "bwSky:<word>"). Reduced motion: the word is simply there.
   If Pacifico isn't really loaded, the centerline (drawn thick) stands in for the letters.
   Paths: tools/skywrite (Pacifico centerlines). */
(function(){
var P=__PATHS__;
var NS="http://www.w3.org/2000/svg";
function el(t,a,p){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; }
function rng(seed){ var s=0; for(var i=0;i<seed.length;i++) s=(s*31+seed.charCodeAt(i))>>>0; s=s||1;
  return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function gauss(R){ return (R()+R()+R()-1.5)*1.15; }
function write(host,word){
  var o=P[word]; if(!host||!o) return;
  var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seen=false; try{ seen=sessionStorage.getItem("bwSky:"+word)==="1"; }catch(e){}
  /* the layout box is the word; the drawing runs past it (room for the dust and the trail) */
  host.style.aspectRatio=(o.w+40)+" / "+(o.h+40);
  var fontP=(document.fonts&&document.fonts.load)?document.fonts.load('160px "Pacifico"',word):Promise.resolve();
  var started=false;
  function go(){
    if(started) return; started=true;
    /* is Pacifico really here? (fonts.check says yes when no @font-face loaded at all) */
    var hasFont=false; try{ var cx=document.createElement("canvas").getContext("2d"); cx.font='80px "Pacifico", monospace'; var a=cx.measureText(word).width; cx.font="80px monospace"; hasFont=Math.abs(a-cx.measureText(word).width)>2; }catch(e){}
    try{ sessionStorage.setItem("bwSky:"+word,"1"); }catch(e){}
    build(host,word,o,RM||seen,hasFont);
  }
  fontP.then(go,go); setTimeout(go,2500);   /* never wait forever for the font */
}
function build(host,word,o,still,hasFont){
  var id="bwsk"+Math.random().toString(36).slice(2,7), R=rng(word);
  var X0=-70, Y0=-120, VW=o.w+250, VH=o.h+170;   /* drawing box, in word units */
  host.innerHTML=""; host.setAttribute("aria-label",word); host.setAttribute("role","img");
  var svg=el("svg",{viewBox:X0+" "+Y0+" "+VW+" "+VH,preserveAspectRatio:"xMidYMid meet","aria-hidden":"true"},host);
  var BW=o.w+40, BH=o.h+40;
  svg.style.cssText="position:absolute;display:block;overflow:visible;pointer-events:none;left:"+((X0+20)/BW*100)+"%;top:"+((Y0+20)/BH*100)+"%;width:"+(VW/BW*100)+"%;height:"+(VH/BH*100)+"%";
  var df=el("defs",{},svg);
  var lg=el("linearGradient",{id:id+"g",gradientUnits:"userSpaceOnUse",x1:"0",y1:"40",x2:"0",y2:"200"},df);
  el("stop",{offset:"0","stop-color":"#fff3cf"},lg); el("stop",{offset:".55","stop-color":"#f4c24f"},lg); el("stop",{offset:"1","stop-color":"#d9932a"},lg);
  var rg=el("radialGradient",{id:id+"h"},df);
  el("stop",{offset:"0","stop-color":"#fff"},rg); el("stop",{offset:".35","stop-color":"#fff4cf"},rg); el("stop",{offset:".7","stop-color":"#f2be45","stop-opacity":".55"},rg); el("stop",{offset:"1","stop-color":"#f2be45","stop-opacity":"0"},rg);
  var bl=el("filter",{id:id+"b",filterUnits:"userSpaceOnUse",x:String(X0),y:String(Y0),width:String(VW),height:String(VH)},df); el("feGaussianBlur",{stdDeviation:"10"},bl);
  /* glitter: two dot tiles of different sizes, so no repeat shows */
  function tile(n,sz,cnt){ var p=el("pattern",{id:id+n,width:String(sz),height:String(sz),patternUnits:"userSpaceOnUse"},df);
    for(var i=0;i<cnt;i++){ var b=R(); el("circle",{cx:(R()*sz).toFixed(1),cy:(R()*sz).toFixed(1),r:(.8+R()*1.6).toFixed(1),fill:b>.62?"#fffaf0":b>.25?"#ffe08a":"#e9ad3c",opacity:(.55+R()*.45).toFixed(2)},p); } }
  tile("p1",37,20); tile("p2",53,30);
  /* the letters, made as often as needed */
  var parts=o.d.split("M").filter(function(s){return s.trim();});
  /* the word painted once in Pacifico on a canvas and placed as a picture: Safari crops SVG <text>
     at each letter's box, which cut off Pacifico's curly ends (Judy, Dec 2) */
  var PIC={};
  if(hasFont){ try{ var K=1.4;
    ["gold","white"].forEach(function(kind){ var cv=document.createElement("canvas"); cv.width=Math.ceil(VW*K); cv.height=Math.ceil(VH*K);
      var c=cv.getContext("2d"); c.font=(160*K)+'px "Pacifico"'; c.textBaseline="alphabetic";
      if(kind==="gold"){ var gr=c.createLinearGradient(0,(40-Y0)*K,0,(200-Y0)*K); gr.addColorStop(0,"#fff3cf"); gr.addColorStop(.55,"#f4c24f"); gr.addColorStop(1,"#d9932a"); c.fillStyle=gr; }
      else c.fillStyle="#fff";
      c.fillText(word,(o.tx-X0)*K,(o.ty-Y0)*K); PIC[kind]=cv.toDataURL("image/png"); }); }catch(e){ hasFont=false; } }
  function letters(parent,attrs){
    if(hasFont){ var im=el("image",{x:String(X0),y:String(Y0),width:String(VW),height:String(VH),preserveAspectRatio:"none"},parent);
      im.setAttributeNS("http://www.w3.org/1999/xlink","href",PIC[attrs.fill==="#fff"?"white":"gold"]); im.setAttribute("href",PIC[attrs.fill==="#fff"?"white":"gold"]);
      for(var k in attrs) if(k!=="fill") im.setAttribute(k,attrs[k]); return im; }
    var g=el("g",{},parent); parts.forEach(function(s){ var q=el("path",{d:"M"+s,fill:"none","stroke-width":"17","stroke-linecap":"round","stroke-linejoin":"round"},g);
      q.setAttribute("stroke",attrs.fill||"#fff"); if(q.getTotalLength()<4) q.setAttribute("stroke-width","21"); });
    for(var k2 in attrs) if(k2!=="fill") g.setAttribute(k2,attrs[k2]); return g; }
  var lm=el("mask",{id:id+"l",maskUnits:"userSpaceOnUse",x:String(X0),y:String(Y0),width:String(VW),height:String(VH)},df);
  letters(lm,{fill:"#fff"});
  /* the writing mask: thick strokes along the centerline, uncovered as the comet goes */
  var wm=el("mask",{id:id+"m",maskUnits:"userSpaceOnUse",x:String(X0),y:String(Y0),width:String(VW),height:String(VH)},df);
  el("rect",{x:String(X0),y:String(Y0),width:String(VW),height:String(VH),fill:"#000"},wm);
  var segs=parts.map(function(s){ return el("path",{d:"M"+s,fill:"none",stroke:"#fff","stroke-width":"58","stroke-linecap":"round","stroke-linejoin":"round"},wm); });
  var gw=el("g",{"class":"bwsky-word"},svg);
  letters(gw,{fill:"#ffc95a",filter:"url(#"+id+"b)",opacity:".42"});           /* warm starlight halo */
  letters(gw,{fill:"url(#"+id+"g)",opacity:".62"});                             /* soft gold base */
  var gl=el("g",{mask:"url(#"+id+"l)"},gw);                                     /* glitter inside the letters */
  el("rect",{x:String(X0),y:String(Y0),width:String(VW),height:String(VH),fill:"url(#"+id+"p1)"},gl);
  el("rect",{x:String(X0),y:String(Y0),width:String(VW),height:String(VH),fill:"url(#"+id+"p2)"},gl);
  /* stardust spilling past the edges, and a few twinkling stars */
  var dust=el("g",{},gw), L=segs.map(function(p){ return Math.max(1,p.getTotalLength()); });
  function star(par,x,y,s,delay){ var c=el("g",{"class":"bwsky-tw",transform:"translate("+x.toFixed(1)+","+y.toFixed(1)+")"},par); c.style.animationDelay=delay.toFixed(1)+"s";
    el("path",{d:"M0,"+(-s*2.5)+" L"+(s*.45)+",0 L0,"+(s*2.5)+" L"+(-s*.45)+",0Z M"+(-s*2.5)+",0 L0,"+(s*.45)+" L"+(s*2.5)+",0 L0,"+(-s*.45)+"Z",fill:"#fff6d8"},c);
    el("circle",{r:String(s*.7),fill:"#fff"},c); }
  segs.forEach(function(p,i){ for(var d=0;d<L[i];d+=5){ if(R()>.62) continue; var q=p.getPointAtLength(d), j=gauss(R)*13, k=gauss(R)*13;
    el("circle",{cx:(q.x+j).toFixed(1),cy:(q.y+k).toFixed(1),r:(.7+R()*1.9).toFixed(1),fill:R()>.5?"#fff3c8":"#f5c75a",opacity:(.25+R()*.6).toFixed(2)},dust); } });
  for(var n=0;n<13;n++){ var si=Math.floor(R()*segs.length); if(L[si]<20){ n--; continue; } var q=segs[si].getPointAtLength(R()*L[si]);
    star(dust,q.x+gauss(R)*16,q.y+gauss(R)*16,1.6+R()*2.2,R()*3); }
  host.classList.add("bwsky-on");
  /* the comet's sparkle trail: stardust that sweeps up and away from the last letter and thins out */
  function trail(){
    if(svg.querySelector(".bwsky-trail")) return;
    var d=segs.filter(function(p){ return p.getTotalLength()>=4; }), e=d[d.length-1], q=e.getPointAtLength(e.getTotalLength());
    var g=el("g",{"class":"bwsky-trail"},svg); g.style.cssText="opacity:0;transition:opacity 1.4s";
    var ax=q.x, ay=q.y, c1x=ax+55, c1y=ay-6, c2x=ax+110, c2y=ay-38, bx=ax+150, by=ay-88, T=rng(word+"t");
    function pt(t){ var u=1-t; return [u*u*u*ax+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*bx, u*u*u*ay+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*by]; }
    for(var i=0;i<95;i++){ var t=Math.pow(T(),1.35), p=pt(t), w=(1-t)*9+2;
      el("circle",{cx:(p[0]+gauss(T)*w).toFixed(1),cy:(p[1]+gauss(T)*w).toFixed(1),r:((1-t)*1.9+.5+T()*.9).toFixed(1),fill:T()>.45?"#fff3c8":"#f5c75a",opacity:((1-t)*.75+.12).toFixed(2)},g); }
    [.12,.33,.55,.8].forEach(function(t,k){ var p=pt(t); star(g,p[0]+(k%2?6:-5),p[1]+(k%2?-6:5),2.6-t*1.4,k*.8); });
    requestAnimationFrame(function(){ g.style.opacity="1"; });
  }
  function finish(){ gw.removeAttribute("mask"); trail(); host.classList.add("bwsky-done"); }
  if(still){ finish(); return; }
  gw.setAttribute("mask","url(#"+id+"m)");
  /* lengths and timeline: write at a steady speed, fly gaps faster */
  var T=[], t=0, SP=0.62, GS=1.8, i;
  for(i=0;i<segs.length;i++){
    if(i){ var a=segs[i-1].getPointAtLength(L[i-1]), b=segs[i].getPointAtLength(0); t+=Math.hypot(b.x-a.x,b.y-a.y)/GS; }
    T.push([t,t+L[i]/SP]); t+=L[i]/SP;
    segs[i].style.strokeDasharray=L[i]+" "+(L[i]+2); segs[i].style.strokeDashoffset=L[i];
    if(L[i]<4) segs[i].style.opacity="0";   /* i-dots appear when the comet taps them */
  }
  var total=t, FLY=650;
  var tail=el("g",{},svg), spark=el("g",{},svg), head=el("g",{},svg);
  el("circle",{r:"15",fill:"url(#"+id+"h)"},head); el("circle",{r:"3.6",fill:"#fff"},head);
  var hist=[], dots=[], N=16;
  for(i=0;i<N;i++) dots.push(el("circle",{r:String(6.5*(1-i/N)+.6),fill:i<3?"#fff6da":"#f6cd62",opacity:"0"},tail));
  var sp=[], lastSp=0, t0=0, endPt=null;
  function at(tt){
    for(var k=0;k<segs.length;k++){
      var s=T[k];
      if(tt<s[0]){ var a=k?segs[k-1].getPointAtLength(L[k-1]):segs[0].getPointAtLength(0), b=segs[k].getPointAtLength(0), pr=k?(tt-T[k-1][1])/(s[0]-T[k-1][1]):1;
        return {x:a.x+(b.x-a.x)*pr, y:a.y+(b.y-a.y)*pr}; }
      if(tt<=s[1]){ var f=(tt-s[0])/(s[1]-s[0]); segs[k].style.opacity=""; segs[k].style.strokeDashoffset=L[k]*(1-f); var q=segs[k].getPointAtLength(L[k]*f); return {x:q.x,y:q.y}; }
      segs[k].style.opacity=""; segs[k].style.strokeDashoffset=0;
    }
    return null;
  }
  function frame(now){
    if(!t0) t0=now; var tt=now-t0, p=at(tt), fade=1;
    if(!p){ /* fly off up and to the right, fading, along the trail */
      if(!endPt){ var d=segs.filter(function(q){ return q.getTotalLength()>=4; }); endPt=d[d.length-1].getPointAtLength(d[d.length-1].getTotalLength()); finish(); }
      var f=Math.min(1,(tt-total)/FLY); fade=1-f;
      p={x:endPt.x+f*f*150, y:endPt.y-f*f*88};
      if(f>=1){ svg.removeChild(head); svg.removeChild(tail); setTimeout(function(){ if(spark.parentNode) svg.removeChild(spark); },900); return; }
    }
    head.setAttribute("transform","translate("+p.x.toFixed(1)+","+p.y.toFixed(1)+")"); head.setAttribute("opacity",fade.toFixed(2));
    hist.unshift(p); if(hist.length>N*2) hist.pop();
    for(var k=0;k<N;k++){ var h=hist[Math.min(hist.length-1,k*2)]; dots[k].setAttribute("cx",h.x.toFixed(1)); dots[k].setAttribute("cy",h.y.toFixed(1)); dots[k].setAttribute("opacity",((1-k/N)*.7*fade).toFixed(2)); }
    if(now-lastSp>40&&fade>.2){ lastSp=now;
      var c=el("circle",{cx:p.x+(Math.random()-.5)*10,cy:p.y+(Math.random()-.5)*10,r:(1+Math.random()*1.8).toFixed(1),fill:"#fff3c8"},spark);
      sp.push({c:c,b:now,vx:(Math.random()-.5)*.03,vy:.01+Math.random()*.03,x:+c.getAttribute("cx"),y:+c.getAttribute("cy")}); }
    for(k=sp.length-1;k>=0;k--){ var s=sp[k], age=(now-s.b)/700; if(age>=1){ spark.removeChild(s.c); sp.splice(k,1); continue; }
      s.c.setAttribute("cx",(s.x+s.vx*(now-s.b)).toFixed(1)); s.c.setAttribute("cy",(s.y+s.vy*(now-s.b)).toFixed(1)); s.c.setAttribute("opacity",(1-age).toFixed(2)); }
    requestAnimationFrame(frame);
  }
  setTimeout(function(){ requestAnimationFrame(frame); },700);
}
/* pixie-dust name labels under the room moons (Judy, Dec 2): the same gold stardust as the comet's word,
   painted once on a canvas (no writing animation). The name stays in the page for screen readers. */
function label(lb,px){
  if(!lb||lb.getAttribute("data-px")) return;
  var name=lb.textContent.trim(); if(!name) return;
  var dpr=Math.min(4,(window.devicePixelRatio||1)*1.5), F=px*dpr, cv=document.createElement("canvas"), c=cv.getContext("2d");
  var FS=F+'px "Pacifico"'; c.font=FS; var m=c.measureText(name), asc=m.actualBoundingBoxAscent||F*.95, des=m.actualBoundingBoxDescent||F*.45;
  var pad=Math.round(F*.42), W=Math.ceil((m.actualBoundingBoxRight||m.width)+(m.actualBoundingBoxLeft||0)+pad*2), H=Math.ceil(asc+des+pad*2), x0=pad+(m.actualBoundingBoxLeft||0), y0=pad+asc;
  cv.width=W; cv.height=H; c.font=FS;   /* resizing a canvas resets its font */
  /* the letters alone (for the glitter and the dust) */
  var lt=document.createElement("canvas"); lt.width=W; lt.height=H; var l=lt.getContext("2d"); l.font=FS; l.fillStyle="#fff"; l.fillText(name,x0,y0);
  var A=l.getImageData(0,0,W,H).data;
  function on(x,y){ x=x|0; y=y|0; return x>=0&&y>=0&&x<W&&y<H&&A[(y*W+x)*4+3]>110; }
  var R=rng(name), gr=c.createLinearGradient(0,y0-asc,0,y0+des*.4); gr.addColorStop(0,"#fff3cf"); gr.addColorStop(.55,"#f4c24f"); gr.addColorStop(1,"#d9932a");
  /* sharper for reading (Judy, Dec 2): a tight glow, a fine dark edge, solid gold letters */
  c.save(); c.shadowColor="rgba(255,196,80,.55)"; c.shadowBlur=F*.16; c.fillStyle="rgba(244,194,79,.5)"; c.fillText(name,x0,y0); c.restore();   /* warm glow */
  c.lineJoin="round"; c.lineWidth=F*.075; c.strokeStyle="rgba(46,26,6,.7)"; c.strokeText(name,x0,y0);                                          /* fine dark edge */
  c.fillStyle=gr; c.fillText(name,x0,y0);                                                                                                    /* solid gold */
  var gl=document.createElement("canvas"); gl.width=W; gl.height=H; var g=gl.getContext("2d"); g.drawImage(lt,0,0); g.globalCompositeOperation="source-in";
  var n=Math.round(W*H/(60*dpr*dpr)), cols=["#fffdf6","#fff4cc"];
  for(var i=0;i<n;i++){ g.globalAlpha=.45+R()*.5; g.fillStyle=cols[(R()*2)|0]; g.beginPath(); g.arc(R()*W,R()*H,(.3+R()*.45)*dpr,0,7); g.fill(); }
  c.drawImage(gl,0,0);                                                                                                                        /* glitter in the letters */
  var k=0, want=Math.round((W/dpr)*.55);
  for(var t=0;t<want*30&&k<want;t++){ var x=R()*W, y=R()*H, a=R()*6.283, r=(2+R()*4.5)*dpr;
    if(on(x,y)||on(x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45)||!on(x+Math.cos(a)*r,y+Math.sin(a)*r)) continue; k++;   /* clear of the letters */
    c.globalAlpha=.3+R()*.5; c.fillStyle=R()>.5?"#fff3c8":"#f5c75a"; c.beginPath(); c.arc(x,y,(.35+R()*.6)*dpr,0,7); c.fill(); }      /* stardust past the edges */
  c.globalAlpha=1;
  cv.style.cssText="display:block;width:"+(W/dpr)+"px;height:"+(H/dpr)+"px;pointer-events:none";
  cv.setAttribute("aria-hidden","true");
  lb.setAttribute("data-px","1"); lb.classList.add("pixie");
  lb.innerHTML='<span class="pixie-sr">'+name.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</span>'; lb.appendChild(cv);
  [[.08,.18],[.93,.3]].forEach(function(p,j){ var s=document.createElement("i"); s.className="pixie-tw"; s.style.left=(p[0]*100)+"%"; s.style.top=(p[1]*100)+"%"; s.style.animationDelay=(R()*2.4).toFixed(1)+"s"; lb.appendChild(s); });
}
function labels(sel){
  var go=function(){ var px=innerWidth<=900?14:17;
    if(!document.fonts||!document.fonts.check) return;
    var cx=document.createElement("canvas").getContext("2d"); cx.font='40px "Pacifico", monospace'; var a=cx.measureText("Room").width; cx.font="40px monospace"; if(Math.abs(a-cx.measureText("Room").width)<2) return;   /* no Pacifico: keep the plain pills */
    [].forEach.call(document.querySelectorAll(sel),function(lb){ label(lb,px); }); };
  if(document.fonts&&document.fonts.load) document.fonts.load('17px "Pacifico"').then(go,go); else go();
}
window.BWSky={write:write, labels:labels, words:Object.keys(P), size:function(w){ var o=P[w]; return o?{w:o.w+40,h:o.h+40}:null; }};
})();
