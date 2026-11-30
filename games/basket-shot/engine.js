/* Mini game engine for Yandex Games: SDK, ads, saves, audio, HUD, menus. */
(function(){
"use strict";
var E=window.E={};
var G=null,W=400,H=700,cv,cx,sc=1,dpr=1,ox=0,oy=0;
E.lang="ru";
function tr(o){return o?(o[E.lang]||o.ru||o.en||""):"";}
E.tr=tr;
var TX={
 ru:{score:"Счёт",best:"Рекорд",coins:"Монеты",play:"Играть",over:"Игра окончена",yourScore:"Твой счёт",cont:"Продолжить",x2:"×2 монеты",again:"Заново",newBest:"Новый рекорд!",earned:"Монет",adFail:"Реклама недоступна, попробуй позже",got:"Бонус получен!"},
 en:{score:"Score",best:"Best",coins:"Coins",play:"Play",over:"Game over",yourScore:"Your score",cont:"Continue",x2:"×2 coins",again:"Restart",newBest:"New record!",earned:"Coins",adFail:"Ad unavailable, try later",got:"Bonus received!"}
};
function T(k){return (TX[E.lang]||TX.ru)[k];}
E.T=T;
function setLang(l){E.lang=(["ru","be","kk","uk","uz"].indexOf(l)>=0)?"ru":"en";document.documentElement.lang=E.lang;}
setLang((navigator.language||"ru").slice(0,2));

/* ---------- SDK ---------- */
var ysdk=null,player=null,lastFs=0;
E.adOpen=false;E.paused=false;
E.sdkStart=function(){try{ysdk&&ysdk.features.GameplayAPI&&ysdk.features.GameplayAPI.start();}catch(e){}};
E.sdkStop=function(){try{ysdk&&ysdk.features.GameplayAPI&&ysdk.features.GameplayAPI.stop();}catch(e){}};
function adOn(){E.adOpen=true;audioPause(true);E.sdkStop();}
function adOff(){E.adOpen=false;audioPause(false);}
E.fullscreen=function(done){
 var now=Date.now();
 if(!ysdk||now-lastFs<65000){done&&done();return;}
 lastFs=now;
 ysdk.adv.showFullscreenAdv({callbacks:{onOpen:adOn,
  onClose:function(){adOff();done&&done();},onError:function(){adOff();done&&done();},onOffline:function(){adOff();done&&done();}}});
};
E.rewarded=function(onReward,onDone){
 if(!ysdk){onReward();onDone&&onDone();return;}
 var got=false;
 ysdk.adv.showRewardedVideo({callbacks:{onOpen:adOn,onRewarded:function(){got=true;},
  onClose:function(){adOff();if(got)onReward();onDone&&onDone();},
  onError:function(){adOff();E.toast(T("adFail"));onDone&&onDone();}}});
};
E.data={best:0,coins:0,sound:true};
E.save=function(){
 try{localStorage.setItem("g_"+E.id,JSON.stringify(E.data));}catch(e){}
 try{player&&player.setData(E.data,false);}catch(e){}
};
function load(cb){
 var local={};try{local=JSON.parse(localStorage.getItem("g_"+E.id)||"{}");}catch(e){}
 function done(d){for(var k in d)if(d[k]!==undefined&&d[k]!==null)E.data[k]=d[k];cb();}
 if(!player){done(local);return;}
 player.getData().then(function(d){d=d||{};
  if((d.best||0)<(local.best||0))d=local;done(d);}).catch(function(){done(local);});
}
E.lb=function(s){
 try{if(ysdk&&ysdk.leaderboards&&ysdk.leaderboards.setScore)ysdk.leaderboards.setScore("score",s).catch(function(){});
  else if(ysdk&&ysdk.getLeaderboards)ysdk.getLeaderboards().then(function(l){return l.setLeaderboardScore("score",s);}).catch(function(){});}catch(e){}
};

/* ---------- audio ---------- */
var AC=null,master=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.45;master.connect(AC.destination);}catch(e){}}return AC;}
function audioPause(p){if(!AC)return;try{p?AC.suspend():(E.data.sound&&!document.hidden&&!E.adOpen&&AC.resume());}catch(e){}}
E.beep=function(f,d,type,vol,slide){
 if(!E.data.sound||E.adOpen||!ac())return;
 try{var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f*(slide||1.5)),t+d);
 g.gain.setValueAtTime(vol||.25,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02);}catch(e){}
};
document.addEventListener("visibilitychange",function(){audioPause(document.hidden);});

/* ---------- helpers ---------- */
E.rnd=function(a,b){return a+Math.random()*(b-a);};
E.ri=function(a,b){return Math.floor(a+Math.random()*(b-a+1));};
E.pick=function(a){return a[Math.floor(Math.random()*a.length)];};
E.clamp=function(v,a,b){return v<a?a:v>b?b:v;};
E.dist=function(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy);};
E.rr=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath();};
E.circle=function(x,y,r,c){cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fill();};
E.text=function(s,x,y,size,c,align,weight){cx.fillStyle=c||"#fff";cx.font=(weight||800)+" "+size+"px system-ui,-apple-system,Segoe UI,Roboto,sans-serif";cx.textAlign=align||"center";cx.textBaseline="middle";cx.fillText(s,x,y);};
/* cute face for round characters */
E.face=function(x,y,r,mood){
 var e=r*.13;cx.fillStyle="#2b1a12";cx.beginPath();cx.arc(x-r*.3,y-r*.05,e,0,6.2832);cx.arc(x+r*.3,y-r*.05,e,0,6.2832);cx.fill();
 cx.fillStyle="#fff";cx.beginPath();cx.arc(x-r*.27,y-r*.1,e*.4,0,6.2832);cx.arc(x+r*.33,y-r*.1,e*.4,0,6.2832);cx.fill();
 cx.strokeStyle="#2b1a12";cx.lineWidth=Math.max(1.5,r*.07);cx.lineCap="round";cx.beginPath();
 if(mood==="sad")cx.arc(x,y+r*.35,r*.15,3.5,5.9);else cx.arc(x,y+r*.12,r*.17,.3,2.84);cx.stroke();
};
E.ball=function(x,y,r,c,d){var g=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,"#fff");g.addColorStop(.25,c);g.addColorStop(1,d||c);cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fill();};
var parts=[];
E.burst=function(x,y,c,n,sp){for(var i=0;i<(n||12);i++){var a=Math.random()*6.2832,s=(sp||1)*(60+Math.random()*180);parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:.6,c:c});}};
var shk=0;E.shake=function(t){shk=Math.max(shk,t||.2);};

/* ---------- DOM / UI ---------- */
var css="*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}html,body{width:100%;height:100%;overflow:hidden;background:#111;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#fff;touch-action:none}#wrap{position:fixed;inset:0}canvas{position:absolute;display:block;touch-action:none}.ui{position:absolute;left:0;right:0;pointer-events:none}#top{top:0;display:flex;justify-content:space-between;align-items:flex-start;padding:calc(8px + env(safe-area-inset-top)) 10px 0;gap:6px}.pill{background:rgba(0,0,0,.35);border-radius:14px;padding:5px 11px;font-weight:800;font-size:15px;line-height:1.2}.pill small{display:block;font-size:9px;font-weight:700;opacity:.75;text-transform:uppercase;letter-spacing:.06em}.btns{display:flex;gap:6px}.ib{pointer-events:auto;border:0;background:rgba(0,0,0,.35);color:#fff;width:40px;height:40px;border-radius:12px;font-size:18px;font-weight:800;cursor:pointer}#bottom{bottom:0;display:flex;justify-content:center;gap:10px;padding:0 10px calc(10px + env(safe-area-inset-bottom))}.bb{pointer-events:auto;border:0;border-radius:14px;padding:10px 14px;font-weight:800;font-size:14px;color:#2a1a00;background:linear-gradient(#ffd54a,#ffb300);box-shadow:0 3px 0 #b37400;cursor:pointer;font-family:inherit}.bb.v{background:linear-gradient(#7ef0a0,#2fc76a);box-shadow:0 3px 0 #1c7d42;color:#062b14}.bb.g{background:rgba(255,255,255,.14);box-shadow:none;color:#fff}.bb[disabled]{opacity:.45}#ov{position:absolute;inset:0;background:rgba(5,5,20,.7);display:none;align-items:center;justify-content:center;padding:20px}#ov.show{display:flex}.card{background:#26204a;border-radius:22px;padding:24px 20px;width:100%;max-width:340px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.5)}.card h2{font-size:26px;margin-bottom:8px;line-height:1.15}.card p{opacity:.88;margin-bottom:12px;font-size:15px;line-height:1.4}.big{font-size:44px;font-weight:900;color:#ffd54a;margin:2px 0}.card .bb{width:100%;margin-top:10px;font-size:17px;padding:14px}#toast{position:absolute;top:28%;left:50%;transform:translate(-50%,-50%);font-weight:900;font-size:26px;color:#ffd54a;text-shadow:0 3px 0 #000;pointer-events:none;opacity:0;transition:opacity .3s;text-align:center;white-space:nowrap}";
function el(i){return document.getElementById(i);}
E.el=el;
function buildDom(){
 var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 document.body.setAttribute("oncontextmenu","return false");
 document.body.innerHTML='<div id="wrap"><canvas id="c"></canvas></div><div class="ui" id="top"><div class="pill"><small id="lS"></small><span id="sS">0</span></div><div class="btns"><div class="pill"><small id="lB"></small><span id="sB">0</span></div><div class="pill"><small id="lC"></small><span id="sC">0</span></div><button class="ib" id="snd"></button></div></div><div class="ui" id="bottom"></div><div id="toast"></div><div id="ov"><div class="card" id="card"></div></div>';
 cv=el("c");cx=cv.getContext("2d");E.cx=cx;
 el("snd").onclick=function(){E.data.sound=!E.data.sound;if(E.data.sound){ac();audioPause(false);}else audioPause(true);E.hud();E.save();};
}
E.toast=function(t){var e=el("toast");if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(function(){e.style.opacity=0;},1300);};
E.score=0;E.state="menu";var usedCont=false,bonusCoins=0;
E.hud=function(){
 el("lS").textContent=G&&G.scoreLabel?tr(G.scoreLabel):T("score");el("lB").textContent=T("best");el("lC").textContent=T("coins");
 el("sS").textContent=Math.floor(E.score);el("sB").textContent=Math.floor(E.data.best);el("sC").textContent=E.data.coins;el("snd").textContent=E.data.sound?"♪":"✕";
};
E.add=function(n){E.score+=n;if(E.score>E.data.best)E.data.best=E.score;E.hud();};
E.addCoins=function(n){bonusCoins+=n;};
function showOv(h){el("card").innerHTML=h;el("ov").classList.add("show");}
function hideOv(){el("ov").classList.remove("show");}
function bottom(){
 var b=el("bottom");b.innerHTML="";
 (G.buttons||[]).forEach(function(bt,i){
  var x=document.createElement("button");x.className="bb"+(bt.ad?" v":"");x.textContent=tr(bt.label)+(bt.ad?" ▶":"")+(bt.cost?" ("+bt.cost+")":"");
  x.onclick=function(){if(E.state!=="play")return;
   if(bt.ad){E.rewarded(function(){bt.use();E.toast(T("got"));},function(){if(E.state==="play")E.sdkStart();});}
   else if(bt.cost){if(E.data.coins<bt.cost){E.toast(tr(G.noCoins)||(E.lang==="ru"?"Мало монет":"Not enough coins"));return;}E.data.coins-=bt.cost;E.save();E.hud();bt.use();}
   else bt.use();};
  b.appendChild(x);});
 b.style.display=E.state==="play"?"flex":"none";
}
E.menu=function(){
 E.state="menu";bottom();
 showOv('<h2>'+tr(G.title)+'</h2><p>'+tr(G.desc)+'</p><button class="bb" id="go">'+T("play")+'</button>');
 el("go").onclick=function(){ac();audioPause(false);E.newGame();};
};
E.newGame=function(){
 E.score=0;usedCont=false;bonusCoins=0;parts=[];E.state="play";hideOv();G.reset&&G.reset();E.hud();bottom();E.sdkStart();
};
E.over=function(){
 if(E.state!=="play")return;
 E.state="over";E.sdkStop();bottom();
 var earned=Math.floor(E.score/(G.coinDiv||10))+bonusCoins;E.data.coins+=earned;
 var isBest=E.score>=E.data.best&&E.score>0;E.data.best=Math.max(E.data.best,E.score);E.save();E.lb(Math.floor(E.data.best));E.hud();
 E.beep(160,.45,"sawtooth",.15,.5);
 var h='<h2>'+(G.overText?tr(G.overText):T("over"))+'</h2>'+(isBest?'<p style="color:#7ef0a0;font-weight:800">'+T("newBest")+'</p>':'<p>'+T("yourScore")+'</p>')+'<div class="big">'+Math.floor(E.score)+'</div><p>'+T("earned")+': <b>+'+earned+'</b></p>';
 if(!usedCont&&G.cont)h+='<button class="bb v" id="cont">▶ '+T("cont")+'</button>';
 if(earned>0)h+='<button class="bb v" id="x2">▶ '+T("x2")+' (+'+earned+')</button>';
 h+='<button class="bb g" id="again">'+T("again")+'</button>';
 showOv(h);
 if(el("cont"))el("cont").onclick=function(){E.rewarded(function(){usedCont=true;E.data.coins-=earned;E.save();bonusCoins=0;G.cont();E.state="play";hideOv();bottom();E.hud();E.sdkStart();});};
 if(el("x2"))el("x2").onclick=function(){var b=this;E.rewarded(function(){E.data.coins+=earned;E.save();E.hud();b.disabled=true;E.toast(T("got"));});};
 el("again").onclick=function(){E.fullscreen(function(){E.newGame();});};
};

/* ---------- scaling / loop / input ---------- */
function resize(){
 dpr=Math.min(window.devicePixelRatio||1,2);
 var vw=window.innerWidth,vh=window.innerHeight;
 sc=Math.min(vw/W,vh/H);ox=(vw-W*sc)/2;oy=(vh-H*sc)/2;
 cv.style.left=ox+"px";cv.style.top=oy+"px";cv.style.width=(W*sc)+"px";cv.style.height=(H*sc)+"px";
 cv.width=Math.round(W*sc*dpr);cv.height=Math.round(H*sc*dpr);
}
var last=0;
function loop(t){
 var dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 var run=E.state==="play"&&!E.adOpen&&!E.paused;
 try{if(run&&G.update)G.update(dt);}catch(e){}
 for(var k=parts.length-1;k>=0;k--){var p=parts[k];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;if(p.t<=0)parts.splice(k,1);}
 if(shk>0)shk-=dt;
 cx.setTransform(sc*dpr,0,0,sc*dpr,0,0);
 cx.save();if(shk>0)cx.translate((Math.random()-.5)*14*shk,(Math.random()-.5)*14*shk);
 try{if(G.draw)G.draw(cx,dt);}catch(e){}
 for(var i=0;i<parts.length;i++){var q=parts[i];cx.globalAlpha=Math.max(0,q.t/.6);E.circle(q.x,q.y,4,q.c);}
 cx.globalAlpha=1;cx.restore();
 requestAnimationFrame(loop);
}
function pos(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc};}
E.pointer={x:0,y:0,down:false};
function bindInput(){
 cv.addEventListener("pointerdown",function(e){ac();audioPause(false);var p=pos(e);E.pointer.x=p.x;E.pointer.y=p.y;E.pointer.down=true;E.pointer.sx=p.x;E.pointer.sy=p.y;E.pointer.st=performance.now();
  if(E.state==="play"&&!E.adOpen&&G.onDown)G.onDown(p.x,p.y);});
 window.addEventListener("pointermove",function(e){if(!cv)return;var p=pos(e);E.pointer.x=p.x;E.pointer.y=p.y;if(E.state==="play"&&!E.adOpen&&G.onMove)G.onMove(p.x,p.y,E.pointer.down);});
 window.addEventListener("pointerup",function(e){if(!E.pointer.down)return;E.pointer.down=false;var p=pos(e);
  if(E.state==="play"&&!E.adOpen){
   if(G.onUp)G.onUp(p.x,p.y);
   var dx=p.x-E.pointer.sx,dy=p.y-E.pointer.sy;
   if(G.onSwipe&&Math.abs(dx)+Math.abs(dy)>30&&performance.now()-E.pointer.st<600){
    G.onSwipe(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));}
  }});
 window.addEventListener("keydown",function(e){
  if(E.state!=="play"||E.adOpen)return;
  var m={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",KeyA:"left",KeyD:"right",KeyW:"up",KeyS:"down"};
  if(G.onKey)G.onKey(e.code);
  if(G.onSwipe&&m[e.code])G.onSwipe(m[e.code]);
  if((e.code==="Space"||e.code==="Enter")&&G.onDown)G.onDown(E.pointer.x||W/2,E.pointer.y||H/2);
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code)>=0)e.preventDefault();});
 window.addEventListener("keyup",function(e){if(E.state!=="play"||E.adOpen)return;if(G.onKeyUp)G.onKeyUp(e.code);if((e.code==="Space"||e.code==="Enter")&&G.onUp)G.onUp(E.pointer.x||W/2,E.pointer.y||H/2);});
}

/* ---------- boot ---------- */
var booted=false;
function boot(){
 if(booted)return;booted=true;
 load(function(){
  document.title=tr(G.title);
  E.hud();try{G.init&&G.init();G.reset&&G.reset();}catch(e){}E.menu();
  try{ysdk&&ysdk.features.LoadingAPI&&ysdk.features.LoadingAPI.ready();}catch(e){}
  requestAnimationFrame(function(t){last=t;loop(t);});
 });
}
function initSdk(){
 if(!window.YaGames){boot();return;}
 YaGames.init().then(function(s){ysdk=s;
  try{setLang(ysdk.environment.i18n.lang);}catch(e){}
  try{ysdk.on("game_api_pause",function(){E.paused=true;audioPause(true);E.sdkStop();});
   ysdk.on("game_api_resume",function(){E.paused=false;audioPause(false);if(E.state==="play")E.sdkStart();});}catch(e){}
  return ysdk.getPlayer({scopes:false}).then(function(p){player=p;}).catch(function(){});
 }).catch(function(){}).then(boot);
}
E.game=function(g){
 G=g;E.G=g;E.id=g.id||"game";W=g.w||400;H=g.h||700;E.W=W;E.H=H;
 buildDom();resize();window.addEventListener("resize",resize);bindInput();
 var s=document.createElement("script");s.src="/sdk.js";s.onload=initSdk;s.onerror=boot;document.head.appendChild(s);
 setTimeout(boot,6000);
};
})();
