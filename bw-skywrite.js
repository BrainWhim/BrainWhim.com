/* bw-skywrite.js: a little comet writes one word across the hero sky in gold stardust (Judy, Dec 2).
   BWSky.write(host, word): host is an empty positioned box; the word fills its width.
   The letters are the real Pacifico word (the font the page already loads): a soft gold base, filled
   with glitter, stardust spilling past the edges and a few twinkling stars; uncovered in writing order
   by a mask that follows each word's centerline, which the comet rides. A sparkle trail stays behind.
   Writes once per visit (sessionStorage "bwSky:<word>"). Reduced motion: the word is simply there.
   If Pacifico isn't really loaded, the centerline (drawn thick) stands in for the letters.
   Paths: tools/skywrite (Pacifico centerlines). */
(function(){
var P={"wonder":{"tx":-11,"ty":164,"w":466,"h":248,"d":"M6,101 7,132 8.6,145 11.1,149.4 15,150.4 21,148.4 24.4,145.9 32.6,130 44,120.9 48,96 49,95 M44,122 46.3,124.5 47.9,128 49.6,146 50.9,148.9 52.1,150.3 55,151.1 63,148.9 68.7,143 82.6,120.6 85.1,108 88,102 M84,121 86.5,123.3 91,125 105,126 115,124.7 117.3,122 118.3,116 120.6,110 126.3,102.4 134,98.3 144,97.6 149,101 159.3,122.1 157.4,138 155.7,143 152.6,147.9 149,151 143,153.4 133,154.3 128,153 123,149 119.3,144 117.6,139 116,127 M161,125 162,126 170,125 184,125 189.6,123.9 191.4,121 192.7,110 196.3,100 199.6,95.1 204,92 M192,153 192.3,139 190.1,131 190,125 M193,135 204.7,127.6 212,115 217,109.3 223,106 231,103.9 233.1,105.1 234,108 231,139 231.4,148 232.7,150.9 236,153.6 241,154.1 250,152 264,145.9 267.1,141.1 268.6,129 271.1,120 277.3,109 287,100.3 295,97.7 304.1,96.9 307.3,94.9 312.4,61 319,35 324.3,25.3 330,22.6 336,23 340.3,28 341.7,38 341,50 335.7,74 324.4,102 321.9,105.1 311.1,110.9 308.3,115 308.1,139.1 310.4,144.1 316,151.7 322,154 332,152.1 346,144.4 358,134.1 368,132 376,128.1 380,125 384.3,120 386,116 386.7,106 385.1,102 382,98.7 378,97.1 373,97 367,98.1 361,102 354.9,109 352.3,115 349.4,135 356.7,148.7 362,152.7 367,154.4 379,155 389,153.1 401,147.9 412,145 415.4,142.1 416.7,139 416,121 417.4,109 423,96 M268,145 274,152.4 277,154.1 281,154.9 291,152.6 307,142 M307,98 307,107 309,112 M418,133 429.7,125.7 437.4,114 442.3,108.6 453,104.3 456.1,104.1 458.7,106.9 459,120 460,121"},"game on":{"tx":-2.0,"ty":164,"w":514,"h":248,"d":"M49,154 46.9,167 43.6,177.7 42.6,187 38.7,201 35.6,209 28.7,221 24,225.1 18,227.3 13,227.1 9.1,225.4 6.7,222 6,218 7.9,205 15.6,192 27,180 32,176.9 43,174 M49,150 39,152.4 23,154.6 19,152.6 16.7,150 14.6,144 14,132 15.4,124 17.7,118 24.4,107 35,98.7 40,96.9 44,97 53,100.4 55.6,104 56,109 51.7,133 50.4,146 51.3,149.9 55,152.6 65,150 73,145.3 84,142.1 86.6,140.1 88.3,137.1 89.7,127 92.7,118 98.6,108 104,102.7 110,98.7 116,96.7 127,99.9 130.6,104 131,110 127,133 126.9,140.1 130.6,150 134,153 138,154 144,152.9 154,148 163,145 166.1,142.1 167.6,137 166,129 166,124 167.7,110 171.9,99 175.4,94.3 179,92 M88,141 91.7,150 95,153.3 99,154.9 111,152 125,143 M168,134 179.7,126.6 186.1,115 191,109.3 200,105 205.1,104.3 206.7,105.3 207.6,108 207,127 208.1,136 207,144 207,153 M210,131 220.7,124.4 227.4,114 232,109.1 240,105.3 245,103.9 247.6,104.1 248.9,106 249,109 245,142 245.9,148 248.3,151.9 251,153.6 256,154 262,152.9 280,144.4 290,134.1 303,130.9 309,127.9 313.9,124 316.6,120 318.4,115 318.6,105 315,99.3 309,97 301,97.6 296,99.6 289.3,106 284.9,114 282.9,122 282,134 283.7,139.9 288.7,149 292,152.1 298,154.6 308,155 316,153.6 321,151.3 326,147 329.1,143 332,137 M434,127 432.6,136 429.7,144 426.9,148 423,151.3 418,153.4 407,154.1 403,153.3 399,150.9 393.6,144 391.7,138 391,125 393,115 397,107 401,102.3 407,98.9 416,97.1 420,97.9 422.9,100.1 433.9,122 436.7,125.1 460,125 464.3,123.9 464.1,131 466.7,137 466,153 467,154 M474,95 470.4,100 467.4,108 466.6,118 467.3,119.6 469.9,120.9 480.7,123.1 488.4,112 492,108.6 505,103.7 508,104.4 508,119 505,152 M467,135 477,129.1 480,125"},"discover":{"tx":-10.0,"ty":164,"w":516,"h":248,"d":"M44,97 38,97 28,98.7 23,101.1 18.1,105 12,113 8.1,121 6,132 6,140 7.1,146 9.3,150 13,153.4 17,154.9 30,151.9 37,146.7 42,144.3 44.6,141.6 46,137 45.4,118 46.1,114 45,107 46,89 49.4,63 56.3,36 61.3,26.1 68,22.4 72,22.3 74.9,23.6 77.4,27 78.7,31 78.4,52 75.6,66 71.9,78 61.3,103 58,106.1 47,112 M46,142 53,150.9 56,153 60,154 69,152.1 86.9,143.7 89.1,139 90.3,124 93.6,108 98,96 M90,144 92.6,150 95,152.4 98,153.7 105,153.4 114,149.6 125.4,137 135.4,122.1 144.6,115.3 146.3,112.1 149.6,98 151.4,95 156,91 M144,156 145,155 178,150.6 192,143.6 194.9,138.1 195,131 197.9,115 202.4,106 210,99.1 214,97.6 220,97 224,97.7 227.6,100.1 229.4,104 229.7,108 228,116 227,117 M146,116 151.4,121 158.3,131 161.4,139 163,150 M195,142 206,152.1 216,155 221,155 231,153 249,144.9 251.9,142.6 253.6,139.3 255.9,118 259.7,108 266,101 270,98.9 278,97.3 283,97.9 286.4,100.1 297,121 297.4,125.6 296.3,134 293.7,143 290.6,147.9 286,151.6 281,153.4 271,154.3 264,151.7 254,142 M299,125 300,126 315,125 326,123.9 327.9,122.9 329.9,119.1 330,99 331,98 M330,123 331,124 331.7,141 333.9,148.9 336,150.7 339,151.1 347,148.7 351.7,144 365.6,121.6 366.9,118.1 367.6,111 371,101 M368,122 373,124.9 385,126 397.1,124.6 400.3,122 402,114 404.1,109 411,101.3 419,97.6 426,97 430,98 433.7,101 435.7,105 435.3,116 433.3,121 430,125 424,129.3 418,131.9 406,134.7 403.3,139.7 405.1,147 409,151.4 417,154.6 429,155 439,153 452,146.9 463,143.1 465.6,140.4 468.4,134.6 477,129.1 480,126 489.3,111 495,107 504,104 506.6,104.6 507.9,106.9 508.1,117 510,121 M399,126 400.5,134.5 402,137 M474,95 470.4,100 467.4,108 465,125 465.1,131 467,135 M467,121 475,121.6 480,125 M100,66 103,65"},"thrive":{"tx":1,"ty":164,"w":400,"h":248,"d":"M6,97 12,95.6 22,96.1 30.9,94 37,94 46,95.9 63,94 64,93 M24,97 24,117 25.4,131 29.3,144 35,150.7 41,153.4 49,154.6 58,152.7 80,144.7 82.4,142.3 83.9,138 82,129 83,104 84.7,95.9 86.9,74 91.6,54 98.6,35 103.3,27 109,23.1 115,22 118.9,23 121.1,25.1 124,35 122.6,49 118.9,61 109,79 101.6,89 97,92.7 86,97 M27,93 28.4,76 32.1,61 36.4,49 40.7,41 44,37 48,34 53,32.4 58,33.6 60.6,37 62,45 60.6,57 57.3,67 48,81 44.3,89 41,93 M85,134 96.7,126.6 103,116 109,109.1 114,106.3 123,103.7 125.1,104.6 126,107 123,137 123.3,148 125.3,151.9 130,154 137,153.3 159,145 161.6,143 163.3,139 162,124 165.1,105 169.9,96 174,92 175,92 M164,135 175.7,127.6 183,115 188,109.3 194,106 201,103.9 202.9,104.1 204.6,105.9 205.7,122 206.7,126 209.1,129.3 214,131 226,131 231.1,129.9 234.4,126 240,100 241,99 M233,131 235.6,147 238.1,151 242,153.6 245,154 254,152.1 262,147.3 273,142.7 275.1,140.3 276,137 275,101 M276,142 279,148.9 282,151.1 290,149.7 294.7,146.9 303,135 311.1,120.4 313.1,109 317,100 M313,122 318,124.9 330,126 343.6,124.7 345.3,123 348.6,111 354,103.1 362,98.1 368,97 373,97.3 378.7,101 381,106 381.1,112 379,120 375,125 369,129.3 363,131.9 351,134.7 348.3,139.7 350,147 355,152.1 361,154.6 370,155 376,154.1 381,152.6 384,150.6 389,146 394,139 M344,126 345.5,134.5 347,137 M245,66 248,64"},"imagine":{"tx":-11.0,"ty":164,"w":487,"h":248,"d":"M13,99 12,100 10.6,106 6,129 6.7,144 8.6,149 12,152.6 16,154 22,153.3 42,146 45.6,143.1 47.6,137 46,129 46,124 47.7,110 51.9,99 55.4,94.3 59,92 M48,134 59.7,126.6 66.1,115 71,109.3 80,105 85.1,104.3 86.7,105.3 87.6,108 87,127 88.1,136 87,144 87,153 M90,131 100.7,124.4 107.4,114 112,109.1 120,105.3 125,103.9 127.6,104.1 128.9,106 129,109 125,142 125.9,148 128.3,151.9 131,153.6 136,154 142,152.9 159.9,145 162.1,141.1 163.6,130 166,121 171.3,111 176,105 182,100 190,96.7 194,96.9 202,100.4 204.9,105 205,113 201.4,139 203.4,145.9 205.4,150 208,152.4 212,153.9 216,153.4 234.9,146 237.3,141 240,124 246.3,111 251,105 257,100 263,97.3 267,96.6 277,100.4 279.9,105 280,112 276,136 275,149 M163,145 169,152.7 172,154.4 175,154.9 184,152.6 200,143 M238,146 244,152.7 247,154.4 250,154.7 264,152.4 271,150.3 280,152.4 289,150.1 299,144.3 311,140.6 314.4,136.1 315.7,121 319.9,103 323,96 M267,174 266,175 254,178.6 248,183 238.6,194 232.1,205 230,217 231.1,222 234,225.4 239,227.1 245,226.6 250,224.3 253.3,221 259.6,210 263.9,199 266.4,189 267.9,178 271.9,166 273,155 274,154 M314,140 315,141 317.6,150 321,153 325,154 334,152.3 352.9,144.7 355.3,141.1 356,137 355,121 356.4,109 362,96 M357,133 369.7,124.9 375,116 381.3,108.6 386,106.3 395.9,103.7 396.9,104.4 397.3,107 394,141 394.7,148 398,152.7 401,154 413,152.1 428,144.3 439,134.1 452,130.9 458,127.9 462.9,124 465.6,120 467.4,115 467.6,105 464,99.3 458,97 450,97.6 445,99.6 438.3,106 433.9,114 431.9,122 431,134 437.7,149 441,152.1 447,154.6 457,155 465,153.6 470,151.3 475,147 478.1,143 481,137 M17,66 20,64 M325,66 328,65"}};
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
