(function(){
var W=400,H=700,GR=620;
var items,halves,splats,trail,swipe,t,spawn,lives,slow,combo,comboT,comboTxt,flash,lv,inv;
/* outer, dark, flesh, seed */
var FR=[["#3fae49","#1f6b2a","#ff4d6d","#2b1a12"],["#ff9f1c","#e36414","#ffd29d","#fff3e0"],["#ef233c","#9d0208","#fff1c1","#6b3e1e"],
 ["#8ac926","#4f772d","#e9f5c9","#fff"],["#9b5de5","#5a189a","#ffd166","#7b2cbf"],["#ffd60a","#e0a800","#fff7c2","#b08900"],["#ff8fab","#d6336c","#ffe5ec","#8b2c4a"]];
function tr2(r,e){return E.lang==="ru"?r:e;}
function toss(bomb){
 var x=E.rnd(60,W-60),h=E.rnd(330,520),vy=-Math.sqrt(2*GR*h);
 var vx=(W/2-x)*E.rnd(.35,.9)+E.rnd(-40,40);
 items.push({x:x,y:H+40,vx:vx,vy:vy,r:bomb?24:E.ri(26,32),bomb:bomb,c:E.pick(FR),rot:E.rnd(0,6.28),vr:E.rnd(-3,3)});
}
function wave(){
 var n=1+Math.floor(Math.random()*Math.min(5,1+lv*.6));
 for(var i=0;i<n;i++)toss(false);
 if(Math.random()<Math.min(.55,.15+lv*.06))toss(true);
}
/* distance from point to segment */
function segD(px,py,ax,ay,bx,by){var dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,u=l?E.clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;return E.dist(px,py,ax+u*dx,ay+u*dy);}
function cut(o,ang){
 var sp=90,nx=Math.cos(ang+1.5708),ny=Math.sin(ang+1.5708);
 for(var s=-1;s<=1;s+=2)halves.push({x:o.x+nx*s*4,y:o.y+ny*s*4,vx:o.vx*.6+nx*s*sp,vy:o.vy*.4+ny*s*sp-60,r:o.r,c:o.c,a:ang,side:s,rot:0,vr:s*E.rnd(1.5,4)});
 E.burst(o.x,o.y,o.c[2],14,1.1);E.burst(o.x,o.y,o.c[0],6,.8);
 splats.push({x:o.x,y:o.y,r:o.r*E.rnd(1,1.5),c:o.c[2],t:2.5,a:E.rnd(0,6.28)});
}
function endSwipe(){
 if(swipe&&swipe.n>=3){var b=swipe.n*2;E.add(b);comboTxt=tr2("Комбо ×","Combo ×")+swipe.n+"  +"+b;comboT=1.4;
  E.beep(880,.25,"triangle",.2,1.8);if(swipe.n>=4)E.addCoins(1);}
 swipe=null;
}
function moveTo(x,y){
 if(!swipe)return;
 var lx=swipe.x,ly=swipe.y;if(E.dist(lx,ly,x,y)<1)return;
 trail.push({x:x,y:y,t:.25});swipe.x=x;swipe.y=y;
 var ang=Math.atan2(y-ly,x-lx);
 for(var i=items.length-1;i>=0;i--){var o=items[i];
  if(segD(o.x,o.y,lx,ly,x,y)>o.r)continue;
  items.splice(i,1);
  if(o.bomb){
   if(inv>0){E.burst(o.x,o.y,"#adb5bd",12);continue;}
   E.burst(o.x,o.y,"#ff7b00",30,1.6);E.burst(o.x,o.y,"#ffd60a",20,1.2);E.shake(.5);flash=.5;
   E.beep(90,.5,"sawtooth",.3,.4);swipe=null;E.over();return;}
  cut(o,ang);swipe.n++;E.add(1);E.beep(500+swipe.n*90,.09,"triangle",.15,1.7);
 }
}
E.game({id:"fruit-slice",w:W,h:H,coinDiv:10,
 title:{ru:"Фруктовый ниндзя",en:"Fruit Slice"},
 desc:{ru:"Проводи пальцем по фруктам, чтобы разрезать их. Режь несколько сразу ради комбо! Не задень бомбу и не упусти три фрукта.",en:"Swipe across fruit to slice it. Cut several at once for combos! Don't touch the bombs and don't miss three fruits."},
 buttons:[{label:{ru:"Замедление",en:"Slow-mo"},ad:true,use:function(){slow=6;}}],
 reset:function(){items=[];halves=[];splats=[];trail=[];swipe=null;t=0;spawn=1;lives=3;slow=0;combo=0;comboT=0;comboTxt="";flash=0;lv=0;inv=0;},
 cont:function(){lives=3;inv=1.5;flash=0;swipe=null;items=items.filter(function(o){return !o.bomb;});spawn=Math.max(spawn,1);},
 onDown:function(x,y){swipe={x:x,y:y,n:0};trail.push({x:x,y:y,t:.25,start:true});},
 onMove:function(x,y,d){if(d)moveTo(x,y);},
 onUp:function(x,y){if(swipe){moveTo(x,y);endSwipe();}},
 update:function(dt){
  t+=dt;if(slow>0)slow-=dt;if(inv>0)inv-=dt;if(comboT>0)comboT-=dt;
  var k=slow>0?.4:1,d=dt*k;lv=Math.min(10,t/14);
  spawn-=d;if(spawn<=0){wave();spawn=E.rnd(1.3,2)-lv*.07;}
  for(var i=items.length-1;i>=0;i--){var o=items[i];o.vy+=GR*d;o.x+=o.vx*d;o.y+=o.vy*d;o.rot+=o.vr*d;
   if(o.x<o.r&&o.vx<0)o.vx=-o.vx;if(o.x>W-o.r&&o.vx>0)o.vx=-o.vx;
   if(o.vy>0&&o.y>H+o.r+10){items.splice(i,1);
    if(!o.bomb&&inv<=0){lives--;E.beep(200,.25,"square",.12,.6);E.shake(.15);if(lives<=0){E.over();return;}}}}
  for(i=halves.length-1;i>=0;i--){var hh=halves[i];hh.vy+=GR*d;hh.x+=hh.vx*d;hh.y+=hh.vy*d;hh.rot+=hh.vr*d;if(hh.y>H+60)halves.splice(i,1);}
  for(i=splats.length-1;i>=0;i--){splats[i].t-=dt;if(splats[i].t<=0)splats.splice(i,1);}
  if(splats.length>20)splats.shift();
 },
 draw:function(cx,dt){
  dt=dt||0;if(flash>0)flash-=dt;
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffe0b5");g.addColorStop(1,"#ffb38a");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  /* wooden board planks */
  for(var p=0;p<6;p++){cx.fillStyle=p%2?"rgba(160,90,40,.10)":"rgba(160,90,40,.05)";cx.fillRect(p*67,0,67,H);cx.fillStyle="rgba(120,60,20,.18)";cx.fillRect(p*67,0,3,H);}
  for(p=0;p<8;p++){cx.strokeStyle="rgba(120,60,20,.12)";cx.lineWidth=2;cx.beginPath();cx.ellipse(33+(p%6)*67,90+p*83,6,14,0,0,6.28);cx.stroke();}
  for(var i=0;i<splats.length;i++){var s=splats[i];cx.globalAlpha=Math.min(1,s.t)*.55;cx.fillStyle=s.c;cx.beginPath();
   for(var q=0;q<10;q++){var a=s.a+q*.628,rr=s.r*(q%2?.65:1);cx.lineTo(s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr);}cx.closePath();cx.fill();}
  cx.globalAlpha=1;
  for(i=0;i<halves.length;i++){var hh=halves[i];cx.save();cx.translate(hh.x,hh.y);cx.rotate(hh.a+hh.rot);
   var a0=hh.side>0?0:3.1416;
   cx.fillStyle=hh.c[1];cx.beginPath();cx.arc(0,0,hh.r,a0,a0+3.1416);cx.closePath();cx.fill();
   cx.fillStyle=hh.c[0];cx.beginPath();cx.arc(0,0,hh.r-3,a0,a0+3.1416);cx.closePath();cx.fill();
   cx.fillStyle=hh.c[2];cx.beginPath();cx.ellipse(0,0,hh.r-6,(hh.r-6)*.45,0,a0,a0+3.1416);cx.closePath();cx.fill();
   cx.fillStyle=hh.c[3];for(var sd=-1;sd<=1;sd++){E.circle(sd*hh.r*.35,hh.side*hh.r*.18,2.5,hh.c[3]);}
   cx.restore();}
  for(i=0;i<items.length;i++){var o=items[i];cx.save();cx.translate(o.x,o.y);cx.rotate(Math.sin(o.rot)*.4);
   if(o.bomb){E.ball(0,0,o.r,"#4a4e69","#1b1b2f");cx.strokeStyle="#8d6e63";cx.lineWidth=4;cx.lineCap="round";cx.beginPath();cx.moveTo(0,-o.r);cx.quadraticCurveTo(10,-o.r-10,5,-o.r-16);cx.stroke();
    E.circle(5,-o.r-17,5+Math.random()*3,"#ffbe0b");E.circle(5,-o.r-17,2.5,"#fff");
    cx.strokeStyle="#ef233c";cx.lineWidth=4;cx.beginPath();cx.moveTo(-8,-2);cx.lineTo(8,12);cx.moveTo(8,-2);cx.lineTo(-8,12);cx.stroke();
    cx.fillStyle="#fff";cx.beginPath();cx.arc(-o.r*.32,-o.r*.38,o.r*.12,0,6.28);cx.fill();}
   else{E.ball(0,0,o.r,o.c[0],o.c[1]);
    if(o.c[0]==="#3fae49"){cx.strokeStyle="#1f6b2a";cx.lineWidth=3;for(var st=-1;st<=1;st++){cx.beginPath();cx.ellipse(st*o.r*.45,0,o.r*.12,o.r*.92,0,0,6.28);cx.stroke();}}
    cx.fillStyle="#6a994e";cx.beginPath();cx.ellipse(7,-o.r-3,10,5,-.5,0,6.28);cx.fill();
    cx.strokeStyle="#6b3e1e";cx.lineWidth=3;cx.beginPath();cx.moveTo(0,-o.r+2);cx.lineTo(-2,-o.r-7);cx.stroke();
    E.face(0,4,o.r*.75);}
   cx.restore();}
  /* blade trail */
  for(i=trail.length-1;i>=0;i--){trail[i].t-=dt;if(trail[i].t<=0)trail.splice(i,1);}
  if(trail.length>1){cx.lineCap="round";cx.lineJoin="round";
   for(i=1;i<trail.length;i++){var a1=trail[i-1],b1=trail[i];if(b1.start)continue;var f=b1.t/.25;
    cx.strokeStyle="rgba(120,200,255,"+(.5*f)+")";cx.lineWidth=14*f+2;cx.beginPath();cx.moveTo(a1.x,a1.y);cx.lineTo(b1.x,b1.y);cx.stroke();
    cx.strokeStyle="rgba(255,255,255,"+f+")";cx.lineWidth=6*f+1;cx.beginPath();cx.moveTo(a1.x,a1.y);cx.lineTo(b1.x,b1.y);cx.stroke();}}
  /* lives: crosses */
  for(var l=0;l<3;l++){var on=l>=lives,xx=W-30-l*34,yy=82;cx.strokeStyle=on?"#ef233c":"rgba(90,40,10,.25)";cx.lineWidth=7;cx.lineCap="round";
   cx.beginPath();cx.moveTo(xx-10,yy-10);cx.lineTo(xx+10,yy+10);cx.moveTo(xx+10,yy-10);cx.lineTo(xx-10,yy+10);cx.stroke();}
  if(slow>0){cx.fillStyle="rgba(100,180,255,.15)";cx.fillRect(0,0,W,H);E.text((E.lang==="ru"?"Замедление ":"Slow-mo ")+Math.ceil(slow),16,82,18,"#1d4ed8","left");}
  if(comboT>0){cx.globalAlpha=Math.min(1,comboT*2);E.text(comboTxt,W/2+2,182,32,"#7a2e00");E.text(comboTxt,W/2,180,32,"#ffd60a");cx.globalAlpha=1;}
  if(flash>0){cx.fillStyle="rgba(255,255,255,"+flash*1.6+")";cx.fillRect(0,0,W,H);}
  if(t<3&&E.state==="play")E.text(tr2("Режь фрукты, не бомбы!","Slice fruit, not bombs!"),W/2,H/2,24,"#9d0208");
 }
});
})();
