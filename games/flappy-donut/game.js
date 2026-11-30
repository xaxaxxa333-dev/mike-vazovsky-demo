(function(){
var W=400,H=700,b,pipes,t,spd,gap,started;
var C=["#ff8fab","#ffd166","#8ecae6","#b5e48c","#cdb4db"];
E.game({id:"flappy-donut",w:W,h:H,coinDiv:1,
 title:{ru:"Летучий пончик",en:"Flappy Donut"},
 desc:{ru:"Тапай, чтобы пончик взлетал. Пролетай между трубами и не задень их!",en:"Tap to flap. Fly between the pipes and don't hit them!"},
 buttons:[{label:{ru:"Щит",en:"Shield"},ad:true,use:function(){b.shield=6;}}],
 reset:function(){b={x:120,y:H/2,vy:0,r:20,rot:0,shield:0};pipes=[];t=0;spd=170;gap=200;started=false;},
 cont:function(){pipes=pipes.filter(function(p){return p.x>b.x+150;});b.y=H/2;b.vy=0;b.shield=2;started=false;},
 onDown:function(){started=true;b.vy=-430;E.beep(520,.08,"triangle",.15,1.4);},
 update:function(dt){
  if(!started){b.y=H/2+Math.sin(performance.now()/250)*8;return;}
  t+=dt;spd=170+Math.min(130,E.score*2);gap=Math.max(150,200-E.score*1.2);
  b.vy+=1300*dt;b.y+=b.vy*dt;b.rot=E.clamp(b.vy/600,-.6,1.2);if(b.shield>0)b.shield-=dt;
  if(!pipes.length||pipes[pipes.length-1].x<W-220){pipes.push({x:W+40,y:E.rnd(140,H-140-gap*.2),c:E.pick(C),p:false});}
  for(var i=pipes.length-1;i>=0;i--){var p=pipes[i];p.x-=spd*dt;
   if(!p.p&&p.x+35<b.x){p.p=true;E.add(1);E.beep(880,.1,"sine",.18);}
   if(p.x<-80){pipes.splice(i,1);continue;}
   if(b.shield<=0&&b.x+b.r-4>p.x-35&&b.x-b.r+4<p.x+35&&(b.y-b.r+4<p.y-gap/2||b.y+b.r-4>p.y+gap/2)){hit();return;}
  }
  if(b.y>H-60-b.r||b.y<-40){if(b.shield>0){b.y=E.clamp(b.y,0,H-60-b.r);b.vy=-300;}else hit();}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#4cc9f0");g.addColorStop(1,"#a0e7ff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<4;k++){var x=((k*130-(t*30))%520+520)%520-60;E.circle(x,120+k*60,26,"rgba(255,255,255,.7)");E.circle(x+28,120+k*60,20,"rgba(255,255,255,.7)");}
  for(var i=0;i<pipes.length;i++){var p=pipes[i];cx.fillStyle=p.c;E.rr(p.x-35,-20,70,p.y-gap/2+20,12);cx.fill();E.rr(p.x-35,p.y+gap/2,70,H,12);cx.fill();
   cx.fillStyle="rgba(0,0,0,.12)";cx.fillRect(p.x+18,-20,17,p.y-gap/2+10);cx.fillRect(p.x+18,p.y+gap/2+10,17,H);}
  cx.fillStyle="#7bc950";cx.fillRect(0,H-60,W,60);cx.fillStyle="#5a9e3a";cx.fillRect(0,H-60,W,8);
  cx.save();cx.translate(b.x,b.y);cx.rotate(b.rot);
  E.circle(0,0,b.r,"#e9a15d");E.circle(0,0,b.r*.82,"#ff6fa5");
  cx.fillStyle="#fff";for(var s=0;s<6;s++){cx.fillRect(Math.cos(s)*b.r*.5-2,Math.sin(s*2)*b.r*.5-1,5,2);}
  E.face(0,2,b.r*.8);cx.restore();
  if(b.shield>0){cx.strokeStyle="rgba(120,220,255,.8)";cx.lineWidth=4;cx.beginPath();cx.arc(b.x,b.y,b.r+10,0,6.28);cx.stroke();}
  if(!started&&E.state==="play")E.text(E.lang==="ru"?"Тапни, чтобы лететь":"Tap to fly",W/2,H/2+80,24,"#fff");
 }
});
function hit(){E.burst(b.x,b.y,"#ff6fa5",20);E.shake(.3);E.over();}
})();
