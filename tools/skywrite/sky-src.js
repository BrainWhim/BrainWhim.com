/* bw-skywrite.js: a little comet writes one word across the hero sky (Judy, Dec 2).
   BWSky.write(host, word): host is an empty positioned box; the word fills its width.
   Writes once per visit (sessionStorage "bwSky:<word>"), then the word stays softly glowing.
   Reduced motion: the word is simply there. Paths: Pacifico centerlines (tools: _to_delete/comet-1202). */
(function(){
var P=__PATHS__;
var NS="http://www.w3.org/2000/svg";
function el(t,a,p){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; }
function write(host,word){
  var o=P[word]; if(!host||!o) return;
  var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seen=false; try{ seen=sessionStorage.getItem("bwSky:"+word)==="1"; sessionStorage.setItem("bwSky:"+word,"1"); }catch(e){}
  var id="bwsk"+Math.random().toString(36).slice(2,7);
  host.innerHTML=""; host.setAttribute("aria-label",word); host.setAttribute("role","img");
  var svg=el("svg",{viewBox:"-20 -20 "+(o.w+40)+" "+(o.h+40),width:"100%",preserveAspectRatio:"xMidYMid meet","aria-hidden":"true"},host);
  svg.style.cssText="display:block;overflow:visible";
  var df=el("defs",{},svg);
  var lg=el("linearGradient",{id:id+"g",gradientUnits:"userSpaceOnUse",x1:"0",y1:"40",x2:"0",y2:"200"},df);
  el("stop",{offset:"0","stop-color":"#fff1c4"},lg); el("stop",{offset:".55","stop-color":"#f6cd62"},lg); el("stop",{offset:"1","stop-color":"#e7a93a"},lg);
  var rg=el("radialGradient",{id:id+"h"},df);
  el("stop",{offset:"0","stop-color":"#fff"},rg); el("stop",{offset:".35","stop-color":"#fff4cf"},rg); el("stop",{offset:".7","stop-color":"#f2be45","stop-opacity":".55"},rg); el("stop",{offset:"1","stop-color":"#f2be45","stop-opacity":"0"},rg);
  var gw=el("g",{"class":"bwsky-word"},svg);
  var glow=el("path",{d:o.d,fill:"none",stroke:"#f2be45","stroke-width":"20","stroke-linecap":"round","stroke-linejoin":"round",opacity:".09"},gw);
  var segs=o.d.split("M").filter(function(s){return s.trim();}).map(function(s){
    var q=el("path",{d:"M"+s,fill:"none",stroke:"url(#"+id+"g)","stroke-width":"11","stroke-linecap":"round","stroke-linejoin":"round"},gw);
    if(q.getTotalLength()<4) q.setAttribute("stroke-width","15"); /* i-dots */
    return q; });
  host.classList.add("bwsky-on");
  if(RM||seen){ host.classList.add("bwsky-done"); return; }
  /* lengths and timeline: write at a steady speed, fly gaps faster */
  var L=segs.map(function(p){ return Math.max(1,p.getTotalLength()); }), T=[], t=0, SP=0.62, GS=1.8, i;
  for(i=0;i<segs.length;i++){
    if(i){ var a=segs[i-1].getPointAtLength(L[i-1]), b=segs[i].getPointAtLength(0); t+=Math.hypot(b.x-a.x,b.y-a.y)/GS; }
    T.push([t,t+L[i]/SP]); t+=L[i]/SP;
    segs[i].style.strokeDasharray=L[i]+" "+(L[i]+2); segs[i].style.strokeDashoffset=L[i];
  }
  glow.style.opacity="0";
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
        return {x:a.x+(b.x-a.x)*pr, y:a.y+(b.y-a.y)*pr, draw:false}; }
      if(tt<=s[1]){ segs[k].style.strokeDashoffset=L[k]*(1-(tt-s[0])/(s[1]-s[0])); var q=segs[k].getPointAtLength(L[k]*(tt-s[0])/(s[1]-s[0])); return {x:q.x,y:q.y,draw:true}; }
      segs[k].style.strokeDashoffset=0;
    }
    return null;
  }
  function frame(now){
    if(!t0) t0=now; var tt=now-t0, p=at(tt), fade=1;
    if(!p){ /* fly off up and to the right, fading */
      if(!endPt) endPt=segs[segs.length-1].getPointAtLength(L[L.length-1]);
      var f=Math.min(1,(tt-total)/FLY); fade=1-f;
      p={x:endPt.x+f*f*160, y:endPt.y-f*f*120, draw:false};
      glow.style.transition="opacity 1.2s"; glow.style.opacity=".09";
      if(f>=1){ svg.removeChild(head); svg.removeChild(tail); setTimeout(function(){ if(spark.parentNode) svg.removeChild(spark); },900); host.classList.add("bwsky-done"); return; }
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
window.BWSky={write:write, words:Object.keys(P)};
})();
