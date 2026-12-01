(function(){
var acc=0,W=400,H=700,RL=40,LW=80,NL=4,PY=H-190,CW=48,CH=84,p,cars,coins,deco,t,spd,road,gapLeft,inv,shield,hint;
var COLS=[["#ff6b6b","#c92a2a"],["#4dabf7","#1864ab"],["#ffd43b","#e67700"],["#b197fc","#6741d9"],["#63e6be","#0ca678"],["#ffa94d","#d9480f"]];
function lx(l){return RL+LW*l+LW/2;}
E.game({id:"lane-racer",w:W,h:H,coinDiv:20,
 title:{ru:"Гонка по полосам",en:"Lane Racer"},
 desc:{ru:"Тапай слева или справа (или смахивай, или жми стрелки), чтобы перестраиваться. Объезжай машины и собирай монетки. Скорость растёт — не врежься!",en:"Tap left or right (or swipe, or use arrow keys) to change lanes. Dodge the traffic and grab coins. The speed keeps rising — don't crash!"},
 buttons:[{label:{ru:"Щит",en:"Shield"},ad:true,use:function(){shield=5;}}],
 init:function(){E.G.reset();},
 reset:function(){p={l:1,x:lx(1),tilt:0};cars=[];coins=[];t=0;spd=330;road=0;gapLeft=420;inv=0;shield=0;hint=3.5;acc=0;
  deco=[];for(var i=0;i<12;i++)deco.push({s:i%2,y:i*120+E.rnd(0,60),k:E.ri(0,2)});},
 cont:function(){cars=cars.filter(function(c){return c.y<PY-380;});inv=2;},
 onUp:function(x,y){
  var dx=x-E.pointer.sx,dy=y-E.pointer.sy;
  if(Math.abs(dx)+Math.abs(dy)>30){if(Math.abs(dx)>Math.abs(dy)*.7)move(dx>0?1:-1);return;}
  move(x<W/2?-1:1);
 },
 onKey:function(c){if(c==="ArrowLeft"||c==="KeyA")move(-1);if(c==="ArrowRight"||c==="KeyD")move(1);},
 update:function(dt){
  t+=dt;if(inv>0)inv-=dt;if(shield>0)shield-=dt;if(hint>0)hint-=dt;
  spd=Math.min(900,330+t*7);road+=spd*dt;
  acc+=spd*dt/90;if(acc>=1){var n=Math.floor(acc);acc-=n;E.add(n);}
  var tx=lx(p.l);p.tilt=E.clamp((tx-p.x)/120,-.35,.35);p.x+=(tx-p.x)*Math.min(1,dt*14);
  for(var d=0;d<deco.length;d++){deco[d].y+=spd*dt;if(deco[d].y>H+60){deco[d].y-=12*120;deco[d].k=E.ri(0,2);}}
  var rel=spd*.55;
  gapLeft-=rel*dt;if(gapLeft<=0)spawn();
  for(var i=cars.length-1;i>=0;i--){var c=cars[i];c.y+=rel*dt;if(c.hit){c.x+=c.vx*dt;c.a+=c.va*dt;}
   if(c.y>H+150){cars.splice(i,1);continue;}
   if(!c.hit&&Math.abs(c.x-p.x)<CW-8&&Math.abs(c.y-PY)<(c.h+CH)/2-10){
    if(shield>0||inv>0){c.hit=true;c.vx=c.x<p.x?-400:400;c.va=c.vx/80;E.burst(c.x,c.y,"#fff",14);E.beep(260,.15,"square",.12,.5);E.shake(.15);}
    else{E.burst(p.x,PY,"#ff922b",28);E.burst(p.x,PY,"#ffe066",16);E.shake(.45);E.over();return;}}}
  for(var j=coins.length-1;j>=0;j--){var q=coins[j];q.y+=spd*dt;
   if(q.y>H+30){coins.splice(j,1);continue;}
   if(Math.abs(q.x-p.x)<40&&Math.abs(q.y-PY)<55){coins.splice(j,1);E.add(5);E.addCoins(1);E.burst(q.x,q.y,"#ffd43b",10);E.beep(990,.09,"sine",.15,1.4);}}
 },
 draw:function(cx){
  cx.fillStyle="#69db7c";cx.fillRect(0,0,W,H);
  cx.fillStyle="#51cf66";for(var y=-(80-road%80);y<H;y+=80){cx.fillRect(0,y,RL,40);cx.fillRect(W-RL,y,RL,40);}
  for(var d=0;d<deco.length;d++){var o=deco[d],dx=o.s?W-RL/2:RL/2;
   if(o.k===0){E.circle(dx,o.y+6,16,"rgba(0,0,0,.12)");E.ball(dx,o.y,15,"#8ce99a","#2b8a3e");}
   else if(o.k===1){E.circle(dx-6,o.y,9,"#40c057");E.circle(dx+6,o.y+2,9,"#40c057");E.circle(dx,o.y-6,9,"#69db7c");E.circle(dx+2,o.y-2,3,"#ff6b6b");}
   else{E.circle(dx,o.y,6,"#fff");E.circle(dx,o.y,3,"#fcc419");}}
  cx.fillStyle="#495057";cx.fillRect(RL,0,W-RL*2,H);
  cx.fillStyle="#fff";cx.fillRect(RL,0,6,H);cx.fillRect(W-RL-6,0,6,H);
  cx.fillStyle="#f03e3e";for(y=-(40-road%40);y<H;y+=40){cx.fillRect(RL,y,6,20);cx.fillRect(W-RL-6,y,6,20);}
  cx.fillStyle="rgba(255,255,255,.85)";
  for(var l=1;l<NL;l++){var x=RL+LW*l;for(y=-(90-road%90);y<H;y+=90){E.rr(x-3,y,6,46,3);cx.fill();}}
  for(var j=0;j<coins.length;j++){var q=coins[j],s=Math.abs(Math.cos(t*5+q.y*.01));cx.save();cx.translate(q.x,q.y);cx.scale(.3+.7*s,1);
   E.ball(0,0,14,"#ffe066","#f08c00");cx.fillStyle="#e67700";cx.fillRect(-2.5,-7,5,14);cx.restore();}
  for(var i=0;i<cars.length;i++){var c=cars[i];drawCar(cx,c.x,c.y,c.h,c.col,c.a||0,c.truck,false);}
  if(!(inv>0&&shield<=0&&Math.floor(t*12)%2))drawCar(cx,p.x,PY,CH,["#ff4d6d","#c9184a"],p.tilt,false,true);
  if(shield>0){cx.globalAlpha=shield<1.5?.4+.4*Math.sin(t*20):.85;cx.strokeStyle="#66d9ff";cx.lineWidth=5;cx.beginPath();cx.ellipse(p.x,PY,42,58,0,0,6.283);cx.stroke();cx.globalAlpha=1;}
  if(hint>0&&E.state==="play"){cx.fillStyle="rgba(0,0,0,.35)";E.rr(30,250,W-60,54,16);cx.fill();
   E.text(E.lang==="ru"?"Тапай слева / справа":"Tap left / right",W/2,277,22,"#fff");}
 }
});
function move(d){var n=E.clamp(p.l+d,0,NL-1);if(n!==p.l){p.l=n;E.beep(520+d*60,.06,"triangle",.1,1.3);}}
function spawn(){
 var n=t<8?1:(Math.random()<Math.min(.65,.25+t/120)?2:1);
 if(t>50&&Math.random()<.2)n=3;
 var lanes=[0,1,2,3].sort(function(){return Math.random()-.5;}),truck=false;
 for(var i=0;i<n;i++){var tr=Math.random()<.2,h=tr?130:CH;if(tr)truck=true;
  cars.push({x:lx(lanes[i]),y:-h/2-10,h:h,col:E.pick(COLS),truck:tr,a:0});}
 if(Math.random()<.55){var fl=lanes[n]!==undefined?lanes[n]:lanes[0];var k=E.ri(2,4);
  for(var j=0;j<k;j++)coins.push({x:lx(fl),y:-200-j*46});}
 var g=Math.max(190,330-t*2.2)+(truck?50:0);gapLeft=g*E.rnd(.95,1.3)+CH;
}
function drawCar(cx,x,y,h,col,a,truck,me){
 cx.save();cx.translate(x,y);cx.rotate(a);var w=CW,hh=h/2;
 cx.fillStyle="rgba(0,0,0,.25)";E.rr(-w/2+4,-hh+6,w,h,12);cx.fill();
 cx.fillStyle="#222";E.rr(-w/2-4,-hh+12,8,18,3);cx.fill();E.rr(w/2-4,-hh+12,8,18,3);cx.fill();E.rr(-w/2-4,hh-30,8,18,3);cx.fill();E.rr(w/2-4,hh-30,8,18,3);cx.fill();
 var g=cx.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,col[1]);g.addColorStop(.35,col[0]);g.addColorStop(.65,col[0]);g.addColorStop(1,col[1]);
 cx.fillStyle=g;E.rr(-w/2,-hh,w,h,12);cx.fill();
 if(truck){cx.fillStyle="#f1f3f5";E.rr(-w/2+3,-hh+38,w-6,h-44,6);cx.fill();cx.fillStyle="rgba(0,0,0,.1)";for(var i=0;i<3;i++)cx.fillRect(-w/2+6,-hh+52+i*22,w-12,3);
  cx.fillStyle="#a5d8ff";E.rr(-w/2+6,hh-hh*2+8,w-12,14,4);cx.fill();}
 else{
  cx.fillStyle="#a5d8ff";E.rr(-w/2+6,-hh+18,w-12,16,5);cx.fill();cx.fillStyle="#74c0fc";E.rr(-w/2+7,hh-24,w-14,11,4);cx.fill();
  cx.fillStyle="rgba(255,255,255,.35)";E.rr(-w/2+8,-hh+38,w-16,h-76,6);cx.fill();}
 if(me){E.circle(-w/2+9,-hh+4,5,"#fff9db");E.circle(w/2-9,-hh+4,5,"#fff9db");cx.fillStyle="#fff";E.rr(-3,-hh+2,6,h-6,3);cx.globalAlpha=.5;cx.fill();cx.globalAlpha=1;
  E.ball(0,4,11,"#ffd8a8","#f08c00");E.face(0,5,10);}
 else{E.circle(-w/2+9,hh-4,4,"#ff8787");E.circle(w/2-9,hh-4,4,"#ff8787");}
 cx.restore();
}
})();
