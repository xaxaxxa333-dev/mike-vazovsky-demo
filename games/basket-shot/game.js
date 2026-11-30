(function(){
var W=400,H=700,FL=H-90,BX=200,BY=H-140,GR=900,K=10,MD=105;
var b,hp,drag,mode,misses,hint,scored,touched,ft,endT,streak,kb,kbA,kbP,skip,t;
function newHoop(){var s=E.score;hp={x:E.rnd(85,315),y:E.rnd(Math.max(150,260-s*4),340),vx:0};
 hp.side=hp.x<W/2?-1:1;if(s>=10)hp.vx=E.pick([-1,1])*Math.min(150,30+(s-10)*4);}
function rest(){b={x:BX,y:BY,vx:0,vy:0,r:16,rot:0};mode="rest";drag=null;}
function vel(){if(kb&&!drag)return{x:Math.sin(kbA)*kbP*MD*K,y:-Math.cos(kbA)*kbP*MD*K};
 if(!drag)return null;var dx=drag.sx-drag.x,dy=drag.sy-drag.y,l=Math.sqrt(dx*dx+dy*dy);if(l<15)return null;
 if(l>MD){dx*=MD/l;dy*=MD/l;}return{x:dx*K,y:dy*K};}
function shoot(){var v=vel();drag=null;if(!v||mode!=="rest")return;b.vx=v.x;b.vy=v.y;mode="fly";touched=false;scored=false;ft=0;
 if(hint>0)hint--;E.beep(300,.15,"triangle",.18,2);}
function bounce(px,py,rr){var dx=b.x-px,dy=b.y-py,d=Math.sqrt(dx*dx+dy*dy);if(d>=b.r+rr||d<.01)return;
 var nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x=px+nx*(b.r+rr);b.y=py+ny*(b.r+rr);
 if(vn<0){b.vx-=1.6*vn*nx;b.vy-=1.6*vn*ny;if(!touched||vn<-80)E.beep(220,.06,"square",.08,1);touched=true;}}
function endShot(){mode="done";endT=.6;
 if(!scored){misses++;streak=0;E.beep(180,.3,"sawtooth",.12,.6);E.shake(.2);
  if(misses>=3){E.over();}}}
E.game({id:"basket-shot",w:W,h:H,coinDiv:3,
 title:{ru:"Бросок в кольцо",en:"Basket Shot"},
 desc:{ru:"Потяни назад от мяча и отпусти, чтобы бросить. Чистое попадание даёт бонус. Три промаха — и игра окончена!",en:"Drag back from the ball and release to throw. A clean swish gives a bonus. Three misses and the game is over!"},
 buttons:[{label:{ru:"Подсказка",en:"Hint"},ad:true,use:function(){hint=3;}}],
 reset:function(){misses=0;hint=0;streak=0;kb=false;kbA=0;kbP=.8;skip=false;t=0;rest();newHoop();},
 cont:function(){misses=0;rest();},
 onDown:function(x,y){if(skip){skip=false;return;}if(mode==="rest"){kb=false;drag={sx:x,sy:y,x:x,y:y};}},
 onMove:function(x,y,d){if(drag&&d){drag.x=x;drag.y=y;}},
 onUp:function(){if(drag)shoot();},
 onKey:function(c){
  if(c==="ArrowLeft"||c==="KeyA"){kb=true;kbA=Math.max(-1.2,kbA-.04);}
  if(c==="ArrowRight"||c==="KeyD"){kb=true;kbA=Math.min(1.2,kbA+.04);}
  if(c==="ArrowUp"||c==="KeyW"){kb=true;kbP=Math.min(1,kbP+.02);}
  if(c==="ArrowDown"||c==="KeyS"){kb=true;kbP=Math.max(.2,kbP-.02);}
  if(c==="Space"||c==="Enter"){skip=true;if(mode==="rest"){kb=true;shoot();}}},
 update:function(dt){
  t+=dt;hp.x+=hp.vx*dt;if(hp.x<75){hp.x=75;hp.vx=Math.abs(hp.vx);}if(hp.x>325){hp.x=325;hp.vx=-Math.abs(hp.vx);}
  if(mode==="rest")return;
  var n=5,h=dt/n;
  for(var i=0;i<n;i++){var py=b.y;b.vy+=GR*h;b.x+=b.vx*h;b.y+=b.vy*h;b.rot+=b.vx*h/b.r;
   if(mode==="done"){if(b.y+b.r>FL){b.y=FL-b.r;b.vy*=-.45;b.vx*=.8;}continue;}
   if(b.vy>0&&b.y<hp.y&&b.y>hp.y-70&&Math.abs(b.x-hp.x)<55)b.vx+=(hp.x-b.x)*4*h;
   bounce(hp.x-40,hp.y,5);bounce(hp.x+40,hp.y,5);
   var bx=hp.x+hp.side*52;bounce(bx,E.clamp(b.y,hp.y-100,hp.y+8),4);
   if(!scored&&py<hp.y&&b.y>=hp.y&&b.vy>0&&Math.abs(b.x-hp.x)<36){scored=true;streak++;
    var p=touched?2:3;if(streak>=3)p++;E.add(p);b.vx*=.3;b.vy*=.6;
    E.burst(hp.x,hp.y+20,touched?"#ffb703":"#7ef0a0",18);E.beep(touched?660:880,.2,"sine",.2,1.6);
    E.toast(touched?"+"+p:(E.lang==="ru"?"Чисто! +":"Swish! +")+p);}
   if(b.y+b.r>FL||b.x<-b.r||b.x>W+b.r){endShot();break;}}
  if(mode==="fly"){ft+=dt;if(ft>6)endShot();}
  else if(mode==="done"&&E.state==="play"){endT-=dt;if(endT<=0){if(scored)newHoop();rest();}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ff9a76");g.addColorStop(1,"#ffd3a5");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<5;k++)E.circle(40+k*80,40,16,"rgba(255,255,255,.35)");
  cx.fillStyle="#d08c4c";cx.fillRect(0,FL,W,H-FL);cx.fillStyle="#b8733a";for(k=0;k<8;k++)cx.fillRect(k*52,FL,3,H-FL);cx.fillStyle="#fff";cx.fillRect(0,FL,W,4);
  var bx=hp.x+hp.side*52;cx.fillStyle="#fff";E.rr(bx-5,hp.y-100,10,112,4);cx.fill();cx.fillStyle="#ef476f";cx.fillRect(bx-5,hp.y-60,10,30);
  cx.fillStyle="#8d99ae";cx.fillRect(hp.x+(hp.side>0?42:-52),hp.y-3,10,6);
  var v=vel();if(v&&mode==="rest"){var tm=hint>0?1.6:.42;
   for(var s=1;s*0.04<tm;s++){var tt=s*.04;cx.globalAlpha=1-tt/tm*.7;E.circle(b.x+v.x*tt,b.y+v.y*tt+GR*tt*tt/2,hint>0?3.5:4.5,hint>0?"#06d6a0":"#fff");}cx.globalAlpha=1;}
  E.ball(b.x,b.y,b.r,"#ff8c42","#d9480f");
  cx.save();cx.translate(b.x,b.y);cx.rotate(b.rot);cx.strokeStyle="rgba(90,30,0,.6)";cx.lineWidth=1.5;cx.beginPath();cx.moveTo(-b.r,0);cx.lineTo(b.r,0);cx.moveTo(0,-b.r);cx.lineTo(0,b.r);cx.stroke();cx.restore();
  E.face(b.x,b.y+3,b.r*.7,mode==="done"&&!scored?"sad":"");
  cx.strokeStyle="rgba(255,255,255,.9)";cx.lineWidth=2;cx.beginPath();
  for(k=0;k<=4;k++){var nx=hp.x-40+k*20;cx.moveTo(nx,hp.y);cx.lineTo(hp.x-22+k*11,hp.y+42);}
  cx.moveTo(hp.x-33,hp.y+14);cx.lineTo(hp.x+33,hp.y+14);cx.moveTo(hp.x-27,hp.y+28);cx.lineTo(hp.x+27,hp.y+28);cx.stroke();
  cx.strokeStyle="#e63946";cx.lineWidth=6;cx.lineCap="round";cx.beginPath();cx.moveTo(hp.x-42,hp.y);cx.lineTo(hp.x+42,hp.y);cx.stroke();
  for(k=0;k<3;k++)E.ball(30+k*30,80,10,k<3-misses?"#ff8c42":"#9a8c98",k<3-misses?"#d9480f":"#6c6575");
  if(hint>0)E.text((E.lang==="ru"?"Подсказка: ":"Hint: ")+hint,W-70,80,16,"#06d6a0");
  if(streak>=2)E.text((E.lang==="ru"?"Серия ×":"Streak ×")+streak,W/2,120,20,"#fff");
  if(mode==="rest"&&!drag&&!kb&&E.state==="play")E.text(E.lang==="ru"?"Потяни назад и отпусти":"Drag back and release",W/2,FL+34,18,"#5a2a00");
 }
});
})();
