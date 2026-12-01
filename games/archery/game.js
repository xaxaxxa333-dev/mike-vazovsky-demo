(function(){
var W=400,H=700,FL=H-100,BX=62,BY=H-210,GR=520,K=7.2,MD=110,TR=46;
var lastHit,ar,tg,drag,mode,misses,aim,wind,level,endT,t,kb,kbA,kbP,skip,stuck,hitTxt,hitT,clouds;
function tr2(r,e){return E.lang==="ru"?r:e;}
function newTarget(){
 level++;
 tg={x:E.rnd(Math.min(330,230+level*8),360),y:E.rnd(Math.max(170,330-level*12),FL-90),by:0,mv:0,ph:0};
 tg.by=tg.y;if(level>=4)tg.mv=Math.min(110,30+level*7)*(Math.random()<.5?1:.6);
 wind=level<2?0:Math.round(E.rnd(-1,1)*Math.min(4,.5+level*.35)*10)/10;
 stuck=[];
}
function rest(){ar={x:BX,y:BY,vx:0,vy:0};mode="rest";drag=null;}
function vel(){
 if(kb&&!drag)return{x:Math.cos(kbA)*kbP*MD*K,y:-Math.sin(kbA)*kbP*MD*K};
 if(!drag)return null;var dx=drag.sx-drag.x,dy=drag.sy-drag.y,l=Math.sqrt(dx*dx+dy*dy);if(l<14)return null;
 if(l>MD){dx*=MD/l;dy*=MD/l;}return{x:dx*K,y:dy*K};
}
function shoot(){var v=vel();drag=null;if(!v||mode!=="rest")return;
 ar.vx=v.x;ar.vy=v.y;mode="fly";if(aim>0)aim--;E.beep(520,.12,"triangle",.18,.5);}
function endShot(hit){mode="done";lastHit=hit;endT=hit?.9:.7;
 if(!hit){misses++;E.beep(170,.3,"sawtooth",.12,.6);E.shake(.15);hitTxt=tr2("Мимо!","Miss!");hitT=1;if(misses>=3)E.over();}}
function ringOf(dy){var r=Math.abs(dy)/TR;return r<.2?10:r<.4?8:r<.6?6:r<.8?4:2;}
E.game({id:"archery",w:W,h:H,coinDiv:10,
 title:{ru:"Стрела в яблочко",en:"Bullseye Arrow"},
 desc:{ru:"Потяни назад и отпусти, чтобы выстрелить. Учитывай ветер и силу притяжения! Чем ближе к центру — тем больше очков. Три промаха — конец игры.",en:"Drag back and release to shoot. Mind the wind and gravity! The closer to the center, the more points. Three misses and the game is over."},
 buttons:[{label:{ru:"Прицел",en:"Long aim"},ad:true,use:function(){aim=3;}}],
 reset:function(){lastHit=false;misses=0;aim=0;level=0;kb=false;kbA=.6;kbP=.8;skip=false;t=0;hitT=0;hitTxt="";
  clouds=[{x:60,y:150,s:1},{x:260,y:230,s:.8},{x:180,y:110,s:.6}];rest();newTarget();},
 cont:function(){misses=0;rest();},
 onDown:function(x,y){if(skip){skip=false;return;}if(mode==="rest"){kb=false;drag={sx:x,sy:y,x:x,y:y};}},
 onMove:function(x,y,d){if(drag&&d){drag.x=x;drag.y=y;}},
 onUp:function(){if(drag)shoot();},
 onKey:function(c){
  if(c==="ArrowUp"||c==="KeyW"){kb=true;kbA=Math.min(1.45,kbA+.03);}
  if(c==="ArrowDown"||c==="KeyS"){kb=true;kbA=Math.max(-.5,kbA-.03);}
  if(c==="ArrowRight"||c==="KeyD"){kb=true;kbP=Math.min(1,kbP+.02);}
  if(c==="ArrowLeft"||c==="KeyA"){kb=true;kbP=Math.max(.25,kbP-.02);}
  if(c==="Space"||c==="Enter"){skip=true;if(mode==="rest"){kb=true;shoot();}}},
 update:function(dt){
  t+=dt;if(hitT>0)hitT-=dt;
  for(var c=0;c<clouds.length;c++){clouds[c].x+=(8+wind*12)*clouds[c].s*dt;if(clouds[c].x>W+80)clouds[c].x=-80;if(clouds[c].x<-80)clouds[c].x=W+80;}
  if(tg.mv&&mode!=="done"){tg.ph+=dt*(1+level*.04);var lim=Math.min(tg.mv,tg.by-170,FL-60-tg.by);tg.y=tg.by+Math.sin(tg.ph)*Math.max(0,lim);}
  if(mode==="fly"){
   var n=6,h=dt/n;
   for(var i=0;i<n;i++){var px=ar.x,py=ar.y;
    ar.vy+=GR*h;ar.vx+=wind*28*h;ar.x+=ar.vx*h;ar.y+=ar.vy*h;
    var ang=Math.atan2(ar.vy,ar.vx),tx=ar.x+Math.cos(ang)*22,ty=ar.y+Math.sin(ang)*22,ptx=px+Math.cos(ang)*22;
    if(ptx<tg.x&&tx>=tg.x){var yy=ty+(ar.vy/ar.vx||0)*(tg.x-tx);
     if(Math.abs(yy-tg.y)<TR){var p=ringOf(yy-tg.y);E.add(p);
      stuck.push({dy:yy-tg.y,a:ang});ar.x=tg.x-Math.cos(ang)*22;ar.y=yy-Math.sin(ang)*22;ar.ang=ang;
      E.burst(tg.x,yy,p>=10?"#ffd60a":"#fff",p>=10?24:12);E.beep(p>=10?990:500+p*30,.2,"sine",.22,1.5);
      if(p>=10){hitTxt=tr2("В яблочко! +","Bullseye! +")+p;E.addCoins(1);if(misses>0){misses--;}}else hitTxt="+"+p;
      hitT=1.1;endShot(true);return;}}
    if(ty>=FL){ar.y=FL-Math.sin(ang)*22;ar.ang=ang;endShot(false);return;}
    if(ar.x>W+40||ar.x<-40){endShot(false);return;}
   }
   ar.ang=Math.atan2(ar.vy,ar.vx);
  } else if(mode==="done"&&E.state==="play"){endT-=dt;if(endT<=0){if(lastHit)newTarget();rest();}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,FL);g.addColorStop(0,"#7fd3ff");g.addColorStop(1,"#d8f3ff");cx.fillStyle=g;cx.fillRect(0,0,W,FL);
  E.circle(330,120,34,"rgba(255,236,120,.9)");
  for(var c=0;c<clouds.length;c++){var cl=clouds[c],s=cl.s;cx.fillStyle="rgba(255,255,255,.9)";
   E.circle(cl.x,cl.y,22*s,"#fff");E.circle(cl.x+24*s,cl.y-8*s,26*s,"#fff");E.circle(cl.x+50*s,cl.y,20*s,"#fff");}
  /* hills */
  cx.fillStyle="#a7e08a";cx.beginPath();cx.moveTo(0,FL);cx.quadraticCurveTo(110,FL-120,230,FL);cx.fill();
  cx.fillStyle="#8fd16f";cx.beginPath();cx.moveTo(150,FL);cx.quadraticCurveTo(310,FL-150,W+40,FL);cx.fill();
  cx.fillStyle="#6cc24a";cx.fillRect(0,FL,W,H-FL);cx.fillStyle="#58a83a";cx.fillRect(0,FL,W,8);
  for(var k=0;k<14;k++){cx.fillStyle="#4f9a33";cx.beginPath();var gx=k*31+8;cx.moveTo(gx,FL+30);cx.lineTo(gx+5,FL+18);cx.lineTo(gx+10,FL+30);cx.fill();}
  /* target stand */
  cx.strokeStyle="#8b5a2b";cx.lineWidth=6;cx.lineCap="round";cx.beginPath();cx.moveTo(tg.x,tg.y+TR-4);cx.lineTo(tg.x-16,FL);cx.moveTo(tg.x,tg.y+TR-4);cx.lineTo(tg.x+16,FL);cx.stroke();
  /* stuck arrows (behind target face) */
  for(k=0;k<stuck.length;k++){var sa=stuck[k];arrow(cx,tg.x-Math.cos(sa.a)*16,tg.y+sa.dy-Math.sin(sa.a)*16,sa.a,1);}
  /* target face, slightly turned */
  var cols=["#ffffff","#222b45","#2f80ed","#ef233c","#ffd60a"];
  for(k=0;k<5;k++){cx.fillStyle=cols[k];cx.beginPath();cx.ellipse(tg.x,tg.y,TR*.34*(1-k*.2),TR*(1-k*.2),0,0,6.28);cx.fill();}
  cx.strokeStyle="#5a3a1a";cx.lineWidth=3;cx.beginPath();cx.ellipse(tg.x,tg.y,TR*.34,TR,0,0,6.28);cx.stroke();
  /* trajectory preview */
  var v=vel();if(v&&mode==="rest"){var full=aim>0,tm=full?3:.32,x=ar.x,y=ar.y,vx=v.x,vy=v.y,st=1/60,dd=0,cnt=0;
   for(var tt=0;tt<tm;tt+=st){vy+=GR*st;vx+=wind*28*st;x+=vx*st;y+=vy*st;dd+=1;
    if(y>FL||x>W+10||(full&&x>tg.x&&Math.abs(y-tg.y)<TR))break;
    if(dd%3===0){cx.globalAlpha=full?.95:1-tt/tm*.8;E.circle(x,y,full?3.5:4.5,full?"#06d6a0":"#fff");cnt++;}}
   cx.globalAlpha=1;}
  /* archer */
  var a=mode==="rest"&&v?Math.atan2(v.y,v.x):-.35,pull=v?Math.min(1,Math.sqrt(v.x*v.x+v.y*v.y)/(MD*K)):0;
  if(mode!=="rest")a=-.35;
  cx.fillStyle="#2a9d8f";E.rr(BX-40,BY+8,30,FL-BY-8,10);cx.fill();
  cx.fillStyle="#264653";cx.fillRect(BX-38,FL-12,12,12);cx.fillRect(BX-24,FL-12,12,12);
  E.ball(BX-25,BY-14,22,"#ffcf9e","#e09b62");
  cx.fillStyle="#2a9d8f";cx.beginPath();cx.moveTo(BX-48,BY-22);cx.quadraticCurveTo(BX-25,BY-58,BX-2,BY-22);cx.closePath();cx.fill();
  cx.fillStyle="#e9c46a";cx.beginPath();cx.moveTo(BX-6,BY-36);cx.lineTo(BX+12,BY-46);cx.lineTo(BX+2,BY-30);cx.fill();
  E.face(BX-22,BY-10,17,mode==="done"&&!lastHit?"sad":"");
  cx.save();cx.translate(BX,BY);cx.rotate(a);
  var sx=-8-pull*34;
  cx.strokeStyle="#7f4f24";cx.lineWidth=6;cx.beginPath();cx.arc(-14,0,44,-1.15,1.15);cx.stroke();
  var ex=-14+Math.cos(1.15)*44,ey=Math.sin(1.15)*44;
  cx.strokeStyle="#fff";cx.lineWidth=1.8;cx.beginPath();cx.moveTo(ex,-ey);cx.lineTo(sx,0);cx.lineTo(ex,ey);cx.stroke();
  cx.restore();
  /* arm */
  cx.strokeStyle="#ffcf9e";cx.lineWidth=7;cx.beginPath();cx.moveTo(BX-22,BY+14);cx.lineTo(BX+Math.cos(a)*14,BY+Math.sin(a)*14);cx.stroke();
  if(mode==="rest"){var ax=BX+Math.cos(a)*(sx+40),ay=BY+Math.sin(a)*(sx+40);arrow(cx,ax,ay,a,0);}
  else if(mode==="fly"||!lastHit)arrow(cx,ar.x,ar.y,ar.ang||0,0);
  /* HUD: arrows left, wind, level */
  for(k=0;k<3;k++){var on=k<3-misses;cx.save();cx.translate(22+k*24,84);cx.rotate(-1.5708);arrow(cx,0,0,0,on?0:2);cx.restore();}
  cx.fillStyle="rgba(255,255,255,.75)";E.rr(W-150,64,138,48,14);cx.fill();
  E.text(tr2("Ветер ","Wind ")+Math.abs(wind).toFixed(1),W-81,77,13,"#264653");
  var wl=Math.min(1,Math.abs(wind)/4)*46,wd=wind>0?1:-1;
  if(wind===0)E.text("—",W-81,98,16,"#264653");
  else{cx.strokeStyle="#2f80ed";cx.lineWidth=5;cx.lineCap="round";cx.beginPath();cx.moveTo(W-81-wd*wl,98);cx.lineTo(W-81+wd*wl,98);cx.stroke();
   cx.fillStyle="#2f80ed";cx.beginPath();cx.moveTo(W-81+wd*(wl+10),98);cx.lineTo(W-81+wd*wl,90);cx.lineTo(W-81+wd*wl,106);cx.fill();}
  E.text(tr2("Мишень ","Target ")+level,W/2,128,16,"#264653");
  if(aim>0)E.text(tr2("Прицел: ","Aim: ")+aim,22,118,15,"#047857","left");
  if(hitT>0){cx.globalAlpha=Math.min(1,hitT*2);E.text(hitTxt,W/2+2,232,30,"rgba(0,0,0,.35)");E.text(hitTxt,W/2,230,30,!lastHit?"#ef233c":"#ffb703");cx.globalAlpha=1;}
  if(mode==="rest"&&!drag&&!kb&&E.state==="play"&&level<=2)E.text(tr2("Потяни назад и отпусти","Drag back and release"),W/2,FL+50,18,"#1b4332");
 }
});
function arrow(cx,x,y,a,st){
 cx.save();cx.translate(x,y);cx.rotate(a);
 cx.strokeStyle=st===2?"rgba(60,60,60,.3)":"#8b5a2b";cx.lineWidth=3;cx.lineCap="round";cx.beginPath();cx.moveTo(-26,0);cx.lineTo(18,0);cx.stroke();
 cx.fillStyle=st===2?"rgba(60,60,60,.3)":"#9aa5b1";cx.beginPath();cx.moveTo(24,0);cx.lineTo(15,-5);cx.lineTo(15,5);cx.fill();
 cx.fillStyle=st===2?"rgba(60,60,60,.3)":"#ef476f";cx.beginPath();cx.moveTo(-18,0);cx.lineTo(-28,-6);cx.lineTo(-24,0);cx.lineTo(-28,6);cx.closePath();cx.fill();
 cx.restore();
}
})();
