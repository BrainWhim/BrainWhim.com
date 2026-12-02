/* bw-skywrite.js: a little comet writes one word across the hero sky (Judy, Dec 2).
   BWSky.write(host, word): host is an empty positioned box; the word fills its width.
   The letters are the real Pacifico word (the font the page already loads), uncovered in
   writing order by a mask that follows each word's centerline; the comet rides that line.
   Writes once per visit (sessionStorage "bwSky:<word>"), then the word stays softly glowing.
   Reduced motion: the word is simply there. Paths: tools/skywrite (Pacifico centerlines). */
(function(){
var P=__PATHS__;
var NS="http://www.w3.org/2000/svg";
function el(t,a,p){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; }
function write(host,word){
  var o=P[word]; if(!host||!o) return;
  var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seen=false; try{ seen=sessionStorage.getItem("bwSky:"+word)==="1"; }catch(e){}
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
  var id="bwsk"+Math.random().toString(36).slice(2,7);
  host.innerHTML=""; host.setAttribute("aria-label",word); host.setAttribute("role","img");
  var svg=el("svg",{viewBox:"-20 -20 "+(o.w+40)+" "+(o.h+40),width:"100%",preserveAspectRatio:"xMidYMid meet","aria-hidden":"true"},host);
  svg.style.cssText="display:block;overflow:visible";
  var df=el("defs",{},svg);
  var lg=el("linearGradient",{id:id+"g",gradientUnits:"userSpaceOnUse",x1:"0",y1:"40",x2:"0",y2:"200"},df);
  el("stop",{offset:"0","stop-color":"#fff1c4"},lg); el("stop",{offset:".55","stop-color":"#f6cd62"},lg); el("stop",{offset:"1","stop-color":"#e7a93a"},lg);
  var rg=el("radialGradient",{id:id+"h"},df);
  el("stop",{offset:"0","stop-color":"#fff"},rg); el("stop",{offset:".35","stop-color":"#fff4cf"},rg); el("stop",{offset:".7","stop-color":"#f2be45","stop-opacity":".55"},rg); el("stop",{offset:"1","stop-color":"#f2be45","stop-opacity":"0"},rg);
  var parts=o.d.split("M").filter(function(s){return s.trim();});
  var segs, gw=el("g",{"class":"bwsky-word"},svg), txt=null, mk=null;
  if(hasFont){
    /* the real word, in the page's Pacifico, uncovered through a mask */
    mk=el("mask",{id:id+"m",maskUnits:"userSpaceOnUse",x:"-40",y:"-40",width:String(o.w+80),height:String(o.h+80)},df);
    el("rect",{x:"-40",y:"-40",width:String(o.w+80),height:String(o.h+80),fill:"#000"},mk);
    segs=parts.map(function(s){ return el("path",{d:"M"+s,fill:"none",stroke:"#fff","stroke-width":"40","stroke-linecap":"round","stroke-linejoin":"round"},mk); });
    txt=el("text",{x:String(o.tx),y:String(o.ty),fill:"url(#"+id+"g)","font-family":"Pacifico, cursive","font-size":"160"},gw);
    txt.textContent=word;
    txt.style.fontKerning="normal";
    /* a soft warm starlight halo behind the letters (Judy, Dec 2) */
    var bl=el("filter",{id:id+"b",x:"-20%",y:"-40%",width:"140%",height:"180%"},df); el("feGaussianBlur",{stdDeviation:"9"},bl);
    var halo=el("text",{x:String(o.tx),y:String(o.ty),fill:"#ffc95a","font-family":"Pacifico, cursive","font-size":"160",filter:"url(#"+id+"b)",opacity:".5"},gw);
    halo.textContent=word; gw.insertBefore(halo,txt); txt.halo=halo;
  } else {
    /* no Pacifico (blocked font): draw the centerline itself */
    segs=parts.map(function(s){ var q=el("path",{d:"M"+s,fill:"none",stroke:"url(#"+id+"g)","stroke-width":"11","stroke-linecap":"round","stroke-linejoin":"round"},gw);
      if(q.getTotalLength()<4) q.setAttribute("stroke-width","15"); return q; });
  }
  host.classList.add("bwsky-on");
  function finish(){ if(txt){ txt.removeAttribute("mask"); txt.halo.removeAttribute("mask"); } trail(); host.classList.add("bwsky-done"); }
  /* the comet's stardust trail stays behind: a tapering wisp off the last letter, up and out, with a few twinkles */
  function trail(){
    if(svg.querySelector(".bwsky-trail")) return;
    var e=segs[segs.length-1], q=e.getPointAtLength(Math.max(0,e.getTotalLength()-0.5));
    var d=segs.filter(function(p){ return p.getTotalLength()>=4; }); if(d.length){ e=d[d.length-1]; q=e.getPointAtLength(e.getTotalLength()); }
    var tg=el("linearGradient",{id:id+"t",gradientUnits:"userSpaceOnUse",x1:String(q.x),y1:String(q.y),x2:String(q.x+150),y2:String(q.y-112)},df);
    el("stop",{offset:"0","stop-color":"#ffd77a","stop-opacity":".75"},tg); el("stop",{offset:".55","stop-color":"#ffe9b0","stop-opacity":".28"},tg); el("stop",{offset:"1","stop-color":"#fff","stop-opacity":"0"},tg);
    var g=el("g",{"class":"bwsky-trail"},svg); g.style.cssText="opacity:0;transition:opacity 1.4s";
    /* a tapered wisp: a thin crescent that narrows to nothing */
    el("path",{d:"M"+q.x+","+(q.y-5)+" C"+(q.x+50)+","+(q.y-24)+" "+(q.x+100)+","+(q.y-62)+" "+(q.x+150)+","+(q.y-112)+" C"+(q.x+96)+","+(q.y-56)+" "+(q.x+48)+","+(q.y-14)+" "+q.x+","+(q.y+5)+"Z",fill:"url(#"+id+"t)"},g);
    var st=[[.22,-.2,3.4],[.45,-.5,2.4],[.66,-.78,2.8],[.86,-1.02,1.8],[.34,-.05,1.6],[.58,-.36,1.5]];
    st.forEach(function(a,k){ var c=el("g",{"class":"bwsky-tw",transform:"translate("+(q.x+150*a[0]).toFixed(1)+","+(q.y+112*a[1]+ (k%2?7:-6)).toFixed(1)+")"},g);
      c.style.animationDelay=(k*.7).toFixed(1)+"s";
      el("path",{d:"M0,"+(-a[2]*2.4)+" L"+(a[2]*.5)+",0 L0,"+(a[2]*2.4)+" L"+(-a[2]*.5)+",0Z M"+(-a[2]*2.4)+",0 L0,"+(a[2]*.5)+" L"+(a[2]*2.4)+",0 L0,"+(-a[2]*.5)+"Z",fill:"#fff4d2"},c); });
    requestAnimationFrame(function(){ g.style.opacity="1"; });
  }
  if(still){ finish(); return; }
  if(txt){ txt.setAttribute("mask","url(#"+id+"m)"); txt.halo.setAttribute("mask","url(#"+id+"m)"); }
  /* lengths and timeline: write at a steady speed, fly gaps faster */
  var L=segs.map(function(p){ return Math.max(1,p.getTotalLength()); }), T=[], t=0, SP=0.62, GS=1.8, i;
  for(i=0;i<segs.length;i++){
    if(i){ var a=segs[i-1].getPointAtLength(L[i-1]), b=segs[i].getPointAtLength(0); t+=Math.hypot(b.x-a.x,b.y-a.y)/GS; }
    T.push([t,t+L[i]/SP]); t+=L[i]/SP;
    segs[i].style.strokeDasharray=L[i]+" "+(L[i]+2); segs[i].style.strokeDashoffset=L[i];
    if(txt&&L[i]<4) segs[i].style.opacity="0";   /* i-dots appear when the comet taps them */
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
    if(!p){ /* fly off up and to the right, fading */
      if(!endPt){ endPt=segs[segs.length-1].getPointAtLength(L[L.length-1]); finish(); }
      var f=Math.min(1,(tt-total)/FLY); fade=1-f;
      p={x:endPt.x+f*f*160, y:endPt.y-f*f*120};
      if(f>=1){ svg.removeChild(head); svg.removeChild(tail); setTimeout(function(){ if(spark.parentNode) svg.removeChild(spark); },900); return; }
    }
    head.setAttribute("transform","translate("+p.x.toFixed(1)+","+p.y.toFixed(1)+")"); head.setAttribute("opacity",fade.toFixed(2));
    hist.unshift(p); if(hist.length>N*2) hist.pop();
    for(var k=0;k<N;k++){ var h=hist[Math.min(hist.length-1,k*2)]; dots[k].setAttribute("cx",h.x.toFixed(1)); dots[k].setAttribute("cy",h.y.toFixed(1)); dots[k].setAttribute("opacity",((1-k/N)*.7*fade).toFixed(2)); }
    if(now-lastSp>45&&fade>.2){ lastSp=now;
      var c=el("circle",{cx:p.x+(Math.random()-.5)*8,cy:p.y+(Math.random()-.5)*8,r:(1+Math.random()*1.8).toFixed(1),fill:"#fff3c8"},spark);
      sp.push({c:c,b:now,vx:(Math.random()-.5)*.03,vy:.01+Math.random()*.03,x:+c.getAttribute("cx"),y:+c.getAttribute("cy")}); }
    for(k=sp.length-1;k>=0;k--){ var s=sp[k], age=(now-s.b)/700; if(age>=1){ spark.removeChild(s.c); sp.splice(k,1); continue; }
      s.c.setAttribute("cx",(s.x+s.vx*(now-s.b)).toFixed(1)); s.c.setAttribute("cy",(s.y+s.vy*(now-s.b)).toFixed(1)); s.c.setAttribute("opacity",(1-age).toFixed(2)); }
    requestAnimationFrame(frame);
  }
  setTimeout(function(){ requestAnimationFrame(frame); },700);
}
window.BWSky={write:write, words:Object.keys(P), size:function(w){ var o=P[w]; return o?{w:o.w+40,h:o.h+40}:null; }};
})();
