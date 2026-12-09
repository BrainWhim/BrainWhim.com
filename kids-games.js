/* Shared by The Outpost's quick games (Nov 10). window.BWG: little sounds of their own, the seat name, patches. */
(function(){
  "use strict";
  var AC=null, LS=BWK.store;
  /* Dec 4: wake from iPhone's "interrupted" state too (a voice clip pauses Web Audio there), not only "suspended";
     every tap plays a 1-sample silent buffer and asks for the "playback" audio session (the PhoneSound recipe). */
  function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } }
    if(AC.state!=="running"){ try{ AC.resume(); }catch(e){} } return AC; }
  function unlock(){ try{ if(navigator.audioSession&&navigator.audioSession.type!=="playback") navigator.audioSession.type="playback"; }catch(e){}
    var a=ac(); if(!a) return; try{ var b=a.createBuffer(1,1,22050), s=a.createBufferSource(); s.buffer=b; s.connect(a.destination); s.start(0); }catch(e){} }
  ["pointerdown","pointerup","touchend","click","keydown"].forEach(function(ev){ document.addEventListener(ev,unlock,{capture:true,passive:true}); });
  function on(){ return LS.get("sound",true)!==false; }
  function tone(f,at,d,v,type,f2){ var a=ac(); if(!a||!on()) return; var t=a.currentTime+(at||0), o=a.createOscillator(), g=a.createGain();
    o.type=type||"sine"; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v||.06,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+d+.05); }
  var NB=null;
  function noise(at,d,v,lo,hi){ var a=ac(); if(!a||!on()) return; if(!NB){ NB=a.createBuffer(1,a.sampleRate,a.sampleRate); var c=NB.getChannelData(0); for(var i=0;i<c.length;i++) c[i]=Math.random()*2-1; }
    var t=a.currentTime+(at||0), s=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain(); s.buffer=NB;
    f.type="bandpass"; f.frequency.value=Math.sqrt(lo*hi); f.Q.value=Math.max(.3,Math.sqrt(lo*hi)/(hi-lo));
    g.gain.setValueAtTime(v||.1,t); g.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t+d+.02); }
  function who(def){ var s=BWK.seat(); return (s&&s.name?s.name:def).replace(/[<>&"]/g,""); }
  /* marks this game played (a finished game); returns its corner's key the first time that corner's patch is earned
     (every game in the corner played, Judy Nov 10), else "" */
  function patch(id){ return BWK.played(id); }
  var CN={lab:"The Lab",tele:"The Telescope",joke:"The Joke Shack",work:"The Workshop",mission:"Mission Control"};
  /* Dec 9: a new patch shows the patch itself (its badge-wall photo), not just a line of text */
  function patchLine(k){ return k?'<div class="bwg-patch"><img src="oh/p-'+k+'.png?v=1116a" alt=""><div><span class="bwg-new">New patch!</span><p>You played every game in '+CN[k]+'. Its patch is on your badge wall.</p></div></div>':""; }
  function toOutpost(){ BWK.closeSheet(true); BWK.sfx("whoosh"); setTimeout(function(){ location.href="outpost.html"; },200); }
  /* Dec 9 (Outpost review round 2): result stars are drawn, never the \u2605 glyph. Any <div class="stars"> made of
     \u2605 (filled) + <i>\u2605</i> (empty) turns into drawn gold stars as soon as it lands on the page. */
  var SP=(function(){ var p=[]; for(var i=0;i<10;i++){ var r=i%2?7.6:17.5, a=-Math.PI/2+i*Math.PI/5; p.push((20+r*Math.cos(a)).toFixed(2)+" "+(21+r*Math.sin(a)).toFixed(2)); } return "M"+p.join("L")+"Z"; })(), SN=0;
  function starSvg(on){ SN++; var id="bwgStG"+SN;
    return '<svg class="bwg-st'+(on?' on':'')+'" viewBox="0 0 40 42" aria-hidden="true">'+(on?
      '<defs><linearGradient id="'+id+'" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#f6c64f"/><stop offset="1" stop-color="#c98a1c"/></linearGradient></defs>'+
      '<path d="'+SP+'" transform="translate(0 2.2)" fill="#7a5110" stroke="#7a5110" stroke-width="2.4" stroke-linejoin="round"/>'+
      '<path d="'+SP+'" fill="url(#'+id+')" stroke="#a8761a" stroke-width="1.6" stroke-linejoin="round"/>'+
      '<path d="M20 7.5L16.9 16.4 11 16.8" fill="none" stroke="rgba(255,252,236,.85)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
      :'<path d="'+SP+'" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.34)" stroke-width="1.6" stroke-linejoin="round"/>')+'</svg>'; }
  function starRow(el){ if(el.dataset.bwgSt) return; var t=el.textContent; if(!t||t.replace(/\u2605/g,"").trim()) return;
    var off=0; el.querySelectorAll("i").forEach(function(i){ off+=(i.textContent.match(/\u2605/g)||[]).length; });
    var all=t.match(/\u2605/g).length, h=""; for(var k=0;k<all;k++) h+=starSvg(k<all-off);
    var ta=getComputedStyle(el).textAlign; el.style.justifyContent=ta==="center"?"center":(ta==="right"||ta==="end")?"flex-end":"flex-start";
    el.dataset.bwgSt="1"; el.classList.add("bwg-stars"); el.setAttribute("role","img"); el.setAttribute("aria-label",(all-off)+" of "+all+" stars"); el.innerHTML=h; }
  /* Dec 9: "Brody-Bot" never breaks at its hyphen (a non-breaking hyphen on screen; norm() reads it the same for clips) */
  function nbName(n){ if(n.nodeType===3){ if(n.nodeValue.indexOf("Brody-Bot")>=0) n.nodeValue=n.nodeValue.replace(/Brody-Bot/g,"Brody\u2011Bot"); return; }
    if(n.nodeType!==1||n.tagName==="SCRIPT"||n.tagName==="STYLE") return; var w=document.createTreeWalker(n,4), t, a=[]; while((t=w.nextNode())) if(t.nodeValue.indexOf("Brody-Bot")>=0) a.push(t); a.forEach(nbName); }
  /* Dec 9: drawn marks for the Outpost (never a glyph): BWG.mk(kind) -> an inline SVG that sizes with the text.
     done = a gold coin with a dark check; undo, turnL, turnR, speak, up/down/left/right, star, spark */
  var MN=0;
  function mk(k){ MN++; var g="bwgMk"+MN, ln=' fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
    if(k==="done") return '<svg class="bwg-mk bwg-ok" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="'+g+'" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff0b8"/><stop offset=".55" stop-color="#f2be45"/><stop offset="1" stop-color="#b47c16"/></radialGradient></defs>'+
      '<circle cx="12" cy="13" r="10.2" fill="#3a2306" opacity=".45"/><circle cx="12" cy="12" r="10" fill="url(#'+g+')" stroke="#8a5f12" stroke-width="1.2"/><circle cx="12" cy="12" r="7.6" fill="none" stroke="rgba(255,248,220,.55)" stroke-width=".8"/>'+
      '<path d="M7.4 12.3l3.1 3.2 6.2-6.9" fill="none" stroke="#3a2306" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if(k==="undo") return '<svg class="bwg-mk" viewBox="0 0 24 24"'+ln+' aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
    if(k==="turnL"||k==="turnR") return '<svg class="bwg-mk" viewBox="0 0 24 24"'+ln+' stroke-width="2.6" aria-hidden="true"'+(k==="turnR"?' style="transform:scaleX(-1)"':'')+'><path d="M5.2 13.5A7.2 7.2 0 1 0 8 6.4"/><path d="M8.6 2.6 8 6.4l3.8.8"/></svg>';
    if(k==="speak") return '<svg class="bwg-mk" viewBox="0 0 24 24"'+ln+' aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    if(k==="up"||k==="down"||k==="left"||k==="right") return '<svg class="bwg-mk" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate('+({up:0,right:90,down:180,left:270})[k]+'deg)"><path d="M12 5.2 20 17.4H4z" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
    if(k==="star") return '<svg class="bwg-mk bwg-st1" viewBox="0 0 40 42" aria-hidden="true"><path d="'+SP+'" transform="translate(0 2)" fill="#7a5110"/><path d="'+SP+'" fill="#f4c24a" stroke="#a8761a" stroke-width="2" stroke-linejoin="round"/></svg>';
    if(k==="spark") return '<svg class="bwg-mk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.7 4.6 2.4 6.6 7.5 7.5-5.1.9-6.8 2.9-7.5 7.5-.7-4.6-2.4-6.6-7.5-7.5 5.1-.9 6.8-2.9 7.5-7.5z" fill="currentColor"/><path d="M19 15.5c.3 1.9 1 2.7 3 3-2 .3-2.7 1.1-3 3-.3-1.9-1-2.7-3-3 2-.3 2.7-1.1 3-3z" fill="currentColor" opacity=".8"/></svg>';
    return ""; }
  /* any \u2713 that lands in a kids'-games page as text becomes the drawn gold check (menu buttons, "set", lists) */
  /* any \u2713 or loose \u2605 that lands on a kids'-games page as text becomes a drawn mark (menu buttons "Today's ... \u2713",
     "\u2713 set", schedule cells, Style Studio's statement-piece star); result rows (div.stars) are drawn first by starRow */
  function okMarks(t){ var p=t.parentNode; if(!p||(p.closest&&p.closest("svg,script,style,textarea,div.stars"))) return;
    var parts=t.nodeValue.split(/([\u2713\u2605])/); if(parts.length<2) return; var f=document.createDocumentFragment();
    parts.forEach(function(x){ if(x==="\u2713"||x==="\u2605"){ var sp=document.createElement("span"); sp.className=x==="\u2713"?"bwg-okw":"bwg-stw"; sp.innerHTML=mk(x==="\u2713"?"done":"star"); f.appendChild(sp); }
      else if(x) f.appendChild(document.createTextNode(x)); });
    p.replaceChild(f,t); }
  /* Dec 9 (Judy): every sheet in an Outpost game is an object from its corner (drawn stand-ins until the photos come):
     Mission Control a screen in a steel bezel, The Lab a slate in a beech frame, The Telescope a star chart in brass,
     The Joke Shack painted planks in a coral frame, The Workshop a blueprint in walnut */
  var CORNER=({"circuit":"mission","launchtimer":"mission","chorechart":"mission","readingrocket":"mission",
    "printshop-jr":"lab","colorsort":"lab","slimelab":"lab","zchallenge":"lab",
    "treasure-map":"tele","space-snake":"tele","moonrover":"tele","starstickers":"tele",
    "tictactoe":"joke","war":"joke","jokeaday":"joke","crazy-eights-jr":"joke","fourinarow":"joke",
    "stylestudio":"work","beegarden":"work","smoothie":"work","marblerun":"work"})[(location.pathname.split("/").pop()||"").replace(/\.html$/,"")]||"";
  function moreCue(sh){ if(sh._bwgMore) return; sh._bwgMore=1;
    function up(){ sh.classList.toggle("bwg-more",sh.scrollHeight-sh.clientHeight-sh.scrollTop>14); }
    sh.addEventListener("scroll",up,{passive:true}); window.addEventListener("resize",up); setTimeout(up,60); setTimeout(up,600); }
  function hasMk(v){ return /[\u2713\u2605]/.test(v||""); }
  function starScan(n){ if(!n) return; nbName(n);
    if(n.nodeType===3){ if(hasMk(n.nodeValue)) okMarks(n); return; }
    if(n.nodeType!==1||n.tagName==="SCRIPT"||n.tagName==="STYLE") return;
    if(n.matches("div.stars")) starRow(n); n.querySelectorAll("div.stars").forEach(starRow);
    /* a sheet taller than the screen shows a soft fade + a bobbing gold chevron at its bottom until it's scrolled down */
    [].forEach.call(n.matches(".k-sheet")?[n]:n.querySelectorAll(".k-sheet"),function(sh){ moreCue(sh); if(CORNER&&!sh.classList.contains("k-lock")) sh.classList.add("bwg-c","bwg-c-"+CORNER); });
    /* keyboard tips ("On a computer, press ...") only where there is a mouse and keyboard (the Dec 3 rule) */
    [].forEach.call(n.matches("p,small,div.mfoot")?[n]:n.querySelectorAll("p,small,.mfoot"),function(e){ if(/^\s*On a computer\b/.test(e.textContent)) e.classList.add("bwg-kb"); });
    var w=document.createTreeWalker(n,4), t, a=[]; while((t=w.nextNode())) if(hasMk(t.nodeValue)) a.push(t); a.forEach(okMarks); }
  (function(){ var st=document.createElement("style");
    st.textContent=".stars.bwg-stars{display:flex;gap:.14em;align-items:center;letter-spacing:0;text-shadow:none;line-height:1}"+
      ".bwg-patch{display:flex;align-items:center;gap:12px;margin:6px 0 10px;padding:9px 12px;border-radius:16px;background:rgba(255,231,166,.1);border:1px solid rgba(233,196,106,.42);text-align:left}"+
      ".bwg-patch img{width:66px;height:66px;flex:none;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))}"+
      ".bwg-patch p{margin:3px 0 0;font-size:15px;line-height:1.35}"+
      ".bwg-new{display:inline-block;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#3a2306;background:linear-gradient(180deg,#ffe7a6,#e9c46a);border-radius:20px;padding:2px 9px}"+
      "@media (orientation:landscape) and (max-height:560px){.bwg-patch{padding:6px 10px;margin:4px 0 6px}.bwg-patch img{width:48px;height:48px}}"+
      ".k-sheet.bwg-more::after{content:\"\";position:sticky;display:block;bottom:-22px;height:54px;margin:-54px -24px -22px;pointer-events:none;border-radius:0 0 26px 26px;"+
      "background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 8.5l7 7 7-7' fill='none' stroke='%23f2be45' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\") center bottom 8px/26px 26px no-repeat,linear-gradient(rgba(16,29,61,0),rgba(16,29,61,.92) 62%,#101d3d);animation:bwgBob 1.3s ease-in-out infinite}"+
      "@keyframes bwgBob{0%,100%{background-position:center bottom 9px,0 0}50%{background-position:center bottom 3px,0 0}}"+
      "@media (prefers-reduced-motion:reduce){.k-sheet.bwg-more::after{animation:none}}"+
      ".k-sheet.bwg-c{border:10px solid transparent;border-radius:28px;background-repeat:no-repeat}"+
      ".k-sheet.bwg-c-mission{background:radial-gradient(circle at 50% 42%,#f4f6f7 0 1.2px,#a9b1b6 2.4px,#59636a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#f4f6f7 0 1.2px,#a9b1b6 2.4px,#59636a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#f4f6f7 0 1.2px,#a9b1b6 2.4px,#59636a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px bottom 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#f4f6f7 0 1.2px,#a9b1b6 2.4px,#59636a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px bottom 6px/12px 12px no-repeat padding-box,repeating-linear-gradient(180deg,rgba(120,230,220,.035) 0 2px,transparent 2px 4px) padding-box,radial-gradient(130% 70% at 25% 0%,rgba(95,209,193,.16),transparent 60%) padding-box,linear-gradient(180deg,#12303a,#0a1c24) padding-box,linear-gradient(135deg,#c3cace,#6c757b 30%,#aab3b8 52%,#4f585e 78%,#949da2) border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),inset 0 3px 14px rgba(0,0,0,.55),0 2px 0 #4b545a,0 24px 60px rgba(0,0,0,.6)}"+
      ".k-sheet.bwg-c-lab{background:radial-gradient(circle at 50% 42%,#fff6dc 0 1.2px,#c9a56a 2.4px,#7a5a2a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff6dc 0 1.2px,#c9a56a 2.4px,#7a5a2a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff6dc 0 1.2px,#c9a56a 2.4px,#7a5a2a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px bottom 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff6dc 0 1.2px,#c9a56a 2.4px,#7a5a2a 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px bottom 6px/12px 12px no-repeat padding-box,radial-gradient(90% 60% at 70% 20%,rgba(255,255,255,.07),transparent 70%) padding-box,radial-gradient(60% 40% at 20% 85%,rgba(255,255,255,.05),transparent 70%) padding-box,linear-gradient(180deg,#323d40,#232c2f) padding-box,repeating-linear-gradient(92deg,rgba(120,80,30,.13) 0 3px,transparent 3px 9px) border-box,linear-gradient(135deg,#f0d7a6,#d1a96c 45%,#e8c78f 70%,#b98b4e) border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),inset 0 3px 14px rgba(0,0,0,.55),0 2px 0 #8a6532,0 24px 60px rgba(0,0,0,.6)}"+
      ".k-sheet.bwg-c-tele{background:radial-gradient(circle at 50% 42%,#fff3c4 0 1.2px,#d6a83e 2.4px,#7a5812 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff3c4 0 1.2px,#d6a83e 2.4px,#7a5812 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff3c4 0 1.2px,#d6a83e 2.4px,#7a5812 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px bottom 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff3c4 0 1.2px,#d6a83e 2.4px,#7a5812 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px bottom 6px/12px 12px no-repeat padding-box,radial-gradient(1.4px 1.4px at 12% 18%,rgba(255,255,255,.75),transparent 2px) padding-box,radial-gradient(1.4px 1.4px at 78% 12%,rgba(255,255,255,.6),transparent 2px) padding-box,radial-gradient(1.6px 1.6px at 88% 64%,rgba(255,240,200,.75),transparent 2px) padding-box,radial-gradient(1.4px 1.4px at 30% 92%,rgba(255,255,255,.5),transparent 2px) padding-box,radial-gradient(1.2px 1.2px at 58% 40%,rgba(255,255,255,.35),transparent 2px) padding-box,repeating-radial-gradient(circle at 50% 120%,transparent 0 46px,rgba(233,196,106,.07) 46px 47px) padding-box,linear-gradient(180deg,#16285a,#0b1636) padding-box,linear-gradient(135deg,#fff0b8,#c8932e 32%,#f3d27a 55%,#9a6b1c 80%,#e2b65a) border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),inset 0 3px 14px rgba(0,0,0,.55),0 2px 0 #7a5410,0 24px 60px rgba(0,0,0,.6)}"+
      ".k-sheet.bwg-c-joke{background:radial-gradient(circle at 50% 42%,#fff1e6 0 1.2px,#e9a07f 2.4px,#8a3f26 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff1e6 0 1.2px,#e9a07f 2.4px,#8a3f26 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff1e6 0 1.2px,#e9a07f 2.4px,#8a3f26 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px bottom 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#fff1e6 0 1.2px,#e9a07f 2.4px,#8a3f26 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px bottom 6px/12px 12px no-repeat padding-box,repeating-linear-gradient(180deg,transparent 0 54px,rgba(0,0,0,.35) 54px 56px,rgba(255,255,255,.05) 56px 57px) padding-box,repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 2px,transparent 2px 11px) padding-box,linear-gradient(180deg,#1d4a52,#123238) padding-box,repeating-linear-gradient(90deg,rgba(90,30,15,.14) 0 2px,transparent 2px 10px) border-box,linear-gradient(135deg,#f08a6a,#c4502f 45%,#e47552 70%,#a23d22) border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),inset 0 3px 14px rgba(0,0,0,.55),0 2px 0 #7e2f19,0 24px 60px rgba(0,0,0,.6)}"+
      ".k-sheet.bwg-c-work{background:radial-gradient(circle at 50% 42%,#f1e0c6 0 1.2px,#a77a4c 2.4px,#4e3018 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#f1e0c6 0 1.2px,#a77a4c 2.4px,#4e3018 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px top 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#f1e0c6 0 1.2px,#a77a4c 2.4px,#4e3018 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) left 6px bottom 6px/12px 12px no-repeat padding-box,radial-gradient(circle at 50% 42%,#f1e0c6 0 1.2px,#a77a4c 2.4px,#4e3018 3.6px,rgba(0,0,0,.35) 4.2px,transparent 5px) right 6px bottom 6px/12px 12px no-repeat padding-box,repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 1px,transparent 1px 22px) padding-box,repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,transparent 1px 22px) padding-box,radial-gradient(120% 80% at 30% 0%,rgba(255,255,255,.08),transparent 60%) padding-box,linear-gradient(180deg,#1f5592,#173f70) padding-box,repeating-linear-gradient(95deg,rgba(0,0,0,.16) 0 2px,transparent 2px 8px) border-box,linear-gradient(135deg,#8a5a33,#5a3519 45%,#7b4c2a 70%,#44270f) border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),inset 0 3px 14px rgba(0,0,0,.55),0 2px 0 #2e1a09,0 24px 60px rgba(0,0,0,.6)}"+
      ".k-sheet.bwg-c .k-x{top:6px;right:6px;background:rgba(0,0,0,.25)}"+
      ".k-sheet.bwg-c.bwg-more::after{border-radius:0 0 18px 18px}"+
      "@media (hover:none),(pointer:coarse){.bwg-kb{display:none!important}}"+
      ".bwg-mk{width:1.05em;height:1.05em;display:inline-block;vertical-align:-.17em;flex:none;overflow:visible}.bwg-okw{display:inline-flex;vertical-align:middle;margin:0 .12em}.bwg-stw{display:inline-flex;vertical-align:middle}.bwg-okw .bwg-mk{vertical-align:0;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}"+
      ".how .bwg-hp{display:block;width:min(290px,100%);height:auto;margin:2px auto 12px;overflow:visible}"+
      "@media (orientation:landscape) and (max-height:560px){.how .bwg-hp{float:left;width:min(240px,44%);margin:2px 16px 8px 0}.how h2{margin-bottom:6px}}"+
      ".bwg-st{width:1em;height:1.05em;display:block;overflow:visible}.bwg-st.on{filter:drop-shadow(0 0 6px rgba(246,198,79,.35))}";
    document.head.appendChild(st);
    new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.type==="characterData"){ nbName(m.target); if(hasMk(m.target.nodeValue)) okMarks(m.target); } else m.addedNodes.forEach(starScan); }); }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
    function first(){ if(document.body) starScan(document.body); } if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',first); else first(); })();
  /* Dec 9 (round 2): How to Play pictures. One look for every Outpost game's look-only picture of its first trap:
     the game's own photos and drawings, gold arrows, cream labels with a dark edge, drawn right/wrong coins. */
  var HN=0;
  var HP={
    svg:function(w,h,s){ return '<svg class="bwg-hp" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+s+'</svg>'; },
    img:function(src,x,y,w,h,o){ o=o||''; return '<image href="'+src+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(/preserveAspectRatio/.test(o)?'':' preserveAspectRatio="none"')+o+'/>'; },
    at:function(svg,x,y,w,h){ return svg.replace(/^<svg/,'<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'); },
    /* a gold arrow from (x1,y1) to (x2,y2), bent sideways by b; o.dash = dotted path, o.both = heads at both ends */
    arrow:function(x1,y1,x2,y2,b,o){ o=o||{}; var mx=(x1+x2)/2, my=(y1+y2)/2, dx=x2-x1, dy=y2-y1, L=Math.sqrt(dx*dx+dy*dy)||1,
        cx=mx-dy/L*(b||0), cy=my+dx/L*(b||0), col=o.col||"#ffe08a", w=o.w||3.2;
      function head(px,py,qx,qy){ var a=Math.atan2(qy-py,qx-px), h=w*2.6; return "M"+(qx-h*Math.cos(a-.5)).toFixed(1)+" "+(qy-h*Math.sin(a-.5)).toFixed(1)+"L"+qx+" "+qy+"L"+(qx-h*Math.cos(a+.5)).toFixed(1)+" "+(qy-h*Math.sin(a+.5)).toFixed(1); }
      var d="M"+x1+" "+y1+"Q"+cx.toFixed(1)+" "+cy.toFixed(1)+" "+x2+" "+y2, hd=head(cx,cy,x2,y2)+(o.both?head(cx,cy,x1,y1):""), da=o.dash?' stroke-dasharray="'+o.dash+'"':'';
      return '<path d="'+d+'" fill="none" stroke="rgba(30,18,4,.55)" stroke-width="'+(w+3)+'" stroke-linecap="round"'+da+'/><path d="'+hd+'" fill="none" stroke="rgba(30,18,4,.55)" stroke-width="'+(w+3)+'" stroke-linecap="round" stroke-linejoin="round"/>'+
        '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"'+da+'/><path d="'+hd+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'; },
    label:function(x,y,t,a,sz,col){ return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||"middle")+'" font-size="'+(sz||11)+'" font-weight="800" fill="'+(col||"#fff6d8")+'" stroke="#1d130a" stroke-width="3" stroke-linejoin="round" paint-order="stroke" font-family="Outfit,system-ui,sans-serif">'+t+'</text>'; },
    /* the drawn gold "yes" coin and the cherry "no" coin, centered on (x,y), radius r */
    ok:function(x,y,r){ HN++; var g="bwgHpO"+HN, k=r/10;
      return '<g transform="translate('+x+' '+y+') scale('+k+')"><defs><radialGradient id="'+g+'" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff0b8"/><stop offset=".55" stop-color="#f2be45"/><stop offset="1" stop-color="#b47c16"/></radialGradient></defs>'+
        '<circle cy="1.4" r="10.3" fill="#2a1804" opacity=".5"/><circle r="10" fill="url(#'+g+')" stroke="#8a5f12" stroke-width="1.2"/><circle r="7.6" fill="none" stroke="rgba(255,248,220,.55)" stroke-width=".8"/>'+
        '<path d="M-4.6 .3l3.1 3.2 6.2-6.9" fill="none" stroke="#3a2306" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>'; },
    no:function(x,y,r){ HN++; var g="bwgHpN"+HN, k=r/10;
      return '<g transform="translate('+x+' '+y+') scale('+k+')"><defs><radialGradient id="'+g+'" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ff9a8a"/><stop offset=".55" stop-color="#d8382b"/><stop offset="1" stop-color="#8c1a12"/></radialGradient></defs>'+
        '<circle cy="1.4" r="10.3" fill="#2a0804" opacity=".5"/><circle r="10" fill="url(#'+g+')" stroke="#6e130c" stroke-width="1.2"/><circle r="7.6" fill="none" stroke="rgba(255,230,220,.45)" stroke-width=".8"/>'+
        '<path d="M-3.6-3.6l7.2 7.2M3.6-3.6l-7.2 7.2" stroke="#fff3e6" stroke-width="2.6" stroke-linecap="round"/></g>'; },
    /* a soft gold glow ring around a box (a "tap this" piece) */
    glow:function(x,y,w,h,r){ return '<rect x="'+(x-2.5)+'" y="'+(y-2.5)+'" width="'+(w+5)+'" height="'+(h+5)+'" rx="'+((r||4)+2.5)+'" fill="none" stroke="#ffe27a" stroke-width="5" opacity=".35"/><rect x="'+(x-1.2)+'" y="'+(y-1.2)+'" width="'+(w+2.4)+'" height="'+(h+2.4)+'" rx="'+((r||4)+1.2)+'" fill="none" stroke="#ffe27a" stroke-width="2.4"/>'; },
    shadow:function(cx,cy,rx,ry,o){ return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#000" opacity="'+(o||.35)+'"/>'; }
  };
  window.BWG={hp:HP,mk:mk,ac:ac,on:on,tone:tone,noise:noise,who:who,patch:patch,patchLine:patchLine,toOutpost:toOutpost,store:LS};
})();
