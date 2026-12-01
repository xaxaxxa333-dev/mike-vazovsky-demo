(function(){
var W=400,H=700,b,obs,cam,inv,started,t,nextY,lastSafe;
var C=["#ff4d8d","#ffd23f","#3bceac","#7b6cff"];
var GAP=420,R=88,TH=18;
E.game({id:"color-ball",w:W,h:H,coinDiv:2,
 title:{ru:"Шар сквозь цвета",en:"Through the Colors"},
 desc:{ru:"Тапай, чтобы шарик подпрыгивал. Проходить можно только через свой цвет! Звёздочка меняет цвет шарика.",en:"Tap to bounce the ball up. Pass only through your own color! Stars change the ball's color."},
 buttons:[{label:{ru:"Неуязвимость",en:"Invincible"},ad:true,use:function(){inv=5;}}],
 reset:function(){b={y:H-140,vy:0,r:13,c:0};obs=[];cam=0;inv=0;started=false;t=0;nextY=H-140-330;lastSafe=H-140;gen();},
 cont:function(){b.y=lastSafe;b.vy=0;cam=b.y-H*.6;inv=1.5;started=false;},
 onDown:function(){started=true;b.vy=-430;E.beep(500,.07,"triangle",.12,1.5);},
 update:function(dt){
  t+=dt;gen();
  if(!started){return;}
  if(inv>0)inv-=dt;
  b.vy+=1150*dt;b.y+=b.vy*dt;
  if(b.y-H*.5<cam)cam=b.y-H*.5;
  if(b.y-cam>H+b.r){if(inv>0){b.vy=-600;}else{die();return;}}
  var sp=1+Math.min(1.2,E.score*.04);
  for(var i=obs.length-1;i>=0;i--){var o=obs[i];
   if(o.y-cam>H+200){obs.splice(i,1);continue;}
   if(o.star){if(!o.used&&Math.abs(b.y-o.y)<b.r+14){o.used=1;lastSafe=o.y;var n=b.c;while(n===b.c)n=E.ri(0,3);b.c=n;E.burst(W/2,o.y,C[n],16);E.beep(900,.12,"sine",.15,1.5);}continue;}
   o.rot+=o.spd*sp*dt;
   if(!o.p&&b.y<o.y-(o.ring?R:0)-TH){o.p=1;E.add(1);E.beep(760,.1,"sine",.15);}
   if(inv>0)continue;
   var seg=-1;
   if(o.ring){var d=Math.abs(b.y-o.y);if(Math.abs(d-R)<b.r+TH/2-2){var a=(b.y<o.y?-Math.PI/2:Math.PI/2)-o.rot;a=((a%6.2832)+6.2832)%6.2832;seg=Math.floor(a/(Math.PI/2))%4;}}
   else if(Math.abs(b.y-o.y)<b.r+TH/2-2){var off=((W/2-o.rot*60)%400+400)%400;seg=Math.floor(off/100)%4;}
   if(seg>=0&&seg!==b.c){die();return;}
  }
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1b1036");g.addColorStop(1,"#3a1d6e");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var s=0;s<30;s++){var sy=((s*97-cam*.3)%H+H)%H;E.circle((s*53)%W,sy,1.5+(s%3)*.6,"rgba(255,255,255,.5)");}
  cx.save();cx.translate(0,-cam);
  if(H-140+b.r-cam<H+10){cx.fillStyle="#5b3fa8";E.rr(W/2-60,H-140+b.r,120,14,7);cx.fill();}
  cx.lineCap="butt";
  for(var i=0;i<obs.length;i++){var o=obs[i];
   if(o.star){if(!o.used){cx.save();cx.translate(W/2,o.y);cx.rotate(t*2);for(var q=0;q<4;q++){cx.fillStyle=C[q];cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,14,q*1.5708,(q+1)*1.5708);cx.fill();}cx.restore();E.circle(W/2,o.y,5,"#fff");}continue;}
   if(o.ring){cx.lineWidth=TH;for(var k=0;k<4;k++){cx.strokeStyle=C[k];cx.beginPath();cx.arc(W/2,o.y,R,o.rot+k*1.5708+.03,o.rot+(k+1)*1.5708-.03);cx.stroke();}}
   else{var off=o.rot*60;for(var x=-1;x<6;x++){var px=((off%400)+400)%400+x*100-400;var ci=((x%4)+4)%4;cx.fillStyle=C[ci];E.rr(px+2,o.y-TH/2,96,TH,8);cx.fill();}}
  }
  if(inv>0){cx.strokeStyle="rgba(255,255,255,"+(.4+.3*Math.sin(t*15))+")";cx.lineWidth=3;cx.beginPath();cx.arc(W/2,b.y,b.r+7,0,6.28);cx.stroke();}
  E.ball(W/2,b.y,b.r,C[b.c],"#222");E.face(W/2,b.y+1,b.r*.85);
  cx.restore();
  if(!started&&E.state==="play")E.text(E.lang==="ru"?"Тапни, чтобы прыгать":"Tap to jump",W/2,H*.75,24,"#fff");
 }
});
function gen(){
 while(nextY>cam-500){
  var ring=Math.random()<.65,dir=Math.random()<.5?-1:1;
  obs.push({y:nextY,ring:ring,rot:Math.random()*6.28,spd:dir*(ring?E.rnd(1.1,1.6):E.rnd(1.6,2.4)),p:0});
  obs.push({y:nextY-GAP/2,star:1,used:0});
  nextY-=GAP;}
}
function die(){E.burst(W/2,b.y-cam,C[b.c],24);E.shake(.3);E.over();}
})();
