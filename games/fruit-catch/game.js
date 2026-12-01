(function(){
var W=400,H=700,bk,items,t,lives,spawn,mag,keyDir,inv;
var FR=[["#ff4d6d","#c9184a"],["#ffb703","#fb8500"],["#8ac926","#4f772d"],["#c77dff","#7b2cbf"],["#ffd60a","#e0a800"]];
E.game({id:"fruit-catch",w:W,h:H,coinDiv:5,
 title:{ru:"Ловкая корзинка",en:"Nimble Basket"},
 desc:{ru:"Двигай корзинку пальцем или стрелками. Лови фрукты и уворачивайся от бомб — у тебя три жизни!",en:"Drag the basket or use arrow keys. Catch fruit and avoid bombs — you have three lives!"},
 buttons:[{label:{ru:"Магнит",en:"Magnet"},ad:true,use:function(){mag=8;}}],
 reset:function(){bk={x:W/2,w:96,tx:W/2};items=[];t=0;lives=3;spawn=0;mag=0;keyDir=0;inv=0;},
 cont:function(){lives=1;inv=2;items=items.filter(function(o){return !o.bomb;});},
 onDown:function(x){bk.tx=x;},
 onMove:function(x,y,d){if(d)bk.tx=x;},
 onKey:function(c){if(c==="ArrowLeft"||c==="KeyA")keyDir=-1;if(c==="ArrowRight"||c==="KeyD")keyDir=1;},
 onKeyUp:function(c){if((c==="ArrowLeft"||c==="KeyA")&&keyDir<0)keyDir=0;if((c==="ArrowRight"||c==="KeyD")&&keyDir>0)keyDir=0;},
 update:function(dt){
  t+=dt;if(mag>0)mag-=dt;if(inv>0)inv-=dt;
  if(keyDir)bk.tx=bk.x+keyDir*60;
  bk.tx=E.clamp(bk.tx,bk.w/2,W-bk.w/2);bk.x+=(bk.tx-bk.x)*Math.min(1,dt*14);
  var lv=Math.min(1,t/120),sp=150+lv*230;
  spawn-=dt;
  if(spawn<=0){spawn=E.rnd(.95,1.3)-lv*.6;
   var bomb=Math.random()<.18+lv*.17;items.push({x:E.rnd(24,W-24),y:-30,v:sp*E.rnd(.85,1.15),bomb:bomb,c:E.pick(FR),r:bomb?20:18,rot:0});}
  var by=H-110;
  for(var i=items.length-1;i>=0;i--){var o=items[i];o.y+=o.v*dt;o.rot+=dt*2;
   if(mag>0&&!o.bomb&&o.y>120){o.x+=(bk.x-o.x)*Math.min(1,dt*4);}
   if(o.y>by-10&&o.y<by+18&&Math.abs(o.x-bk.x)<bk.w/2+o.r*.4){
    items.splice(i,1);
    if(o.bomb){if(inv>0)continue;lives--;inv=1;E.burst(o.x,o.y,"#ff7b00",22);E.shake(.35);E.beep(120,.3,"sawtooth",.2,.5);if(lives<=0){E.over();return;}}
    else{E.add(1);E.burst(o.x,by,o.c[0],10);E.beep(600+Math.random()*300,.08,"triangle",.15,1.6);}
    continue;}
   if(o.y>H+30)items.splice(i,1);
  }
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffd6e8");g.addColorStop(1,"#c3f0ff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  E.circle(320,90,40,"rgba(255,240,150,.8)");
  for(var k=0;k<3;k++){var x=((k*170+t*15)%560)-80;E.circle(x,170+k*70,24,"rgba(255,255,255,.75)");E.circle(x+26,165+k*70,18,"rgba(255,255,255,.75)");}
  cx.fillStyle="#7bd389";cx.fillRect(0,H-70,W,70);cx.fillStyle="#57b36a";cx.fillRect(0,H-70,W,8);
  for(var i=0;i<items.length;i++){var o=items[i];cx.save();cx.translate(o.x,o.y);cx.rotate(Math.sin(o.rot)*.3);
   if(o.bomb){E.ball(0,0,o.r,"#4a4e69","#1b1b2f");cx.strokeStyle="#8d6e63";cx.lineWidth=3;cx.beginPath();cx.moveTo(0,-o.r);cx.quadraticCurveTo(8,-o.r-10,4,-o.r-14);cx.stroke();
    E.circle(4,-o.r-15,4+Math.random()*2,"#ffbe0b");E.face(0,3,o.r*.8,"sad");}
   else{E.ball(0,0,o.r,o.c[0],o.c[1]);cx.fillStyle="#6a994e";cx.beginPath();cx.ellipse(6,-o.r-2,8,4,-.5,0,6.28);cx.fill();E.face(0,3,o.r*.8);}
   cx.restore();}
  var by=H-110;
  if(mag>0){cx.strokeStyle="rgba(255,80,160,"+(.3+.2*Math.sin(t*10))+")";cx.lineWidth=4;cx.beginPath();cx.arc(bk.x,by,70,3.3,6.1);cx.stroke();}
  if(!(inv>0&&Math.floor(t*12)%2)){
   cx.fillStyle="#c68642";E.rr(bk.x-bk.w/2,by,bk.w,46,14);cx.fill();
   cx.fillStyle="#a0672e";for(var s=0;s<3;s++){cx.fillRect(bk.x-bk.w/2+6,by+10+s*12,bk.w-12,3);}
   cx.fillStyle="#e0a060";E.rr(bk.x-bk.w/2-6,by-6,bk.w+12,14,7);cx.fill();
   E.face(bk.x,by+26,24);}
  for(var l=0;l<3;l++){E.circle(24+l*30,H-30,11,l<lives?"#ff4d6d":"rgba(0,0,0,.2)");}
  if(mag>0)E.text((E.lang==="ru"?"Магнит ":"Magnet ")+Math.ceil(mag),W-14,H-30,18,"#fff","right");
  if(t<3&&E.state==="play")E.text(E.lang==="ru"?"Лови фрукты, не бомбы!":"Catch fruit, not bombs!",W/2,H/2,24,"#7b2cbf");
 }
});
})();
