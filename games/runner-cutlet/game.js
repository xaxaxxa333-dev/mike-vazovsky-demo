(function(){
var W=400,H=700,GY=530,p,obs,coins,t,spd,dist,nx,scroll,hold;
function rr(){return E.rnd(0,1);}
E.game({id:"runner-cutlet",w:W,h:H,coinDiv:20,
 title:{ru:"Беги, Котлета!",en:"Run, Cutlet!"},
 desc:{ru:"Котлета сбежала со сковородки! Тапай, чтобы прыгать, тапни ещё раз в воздухе — двойной прыжок. Держи палец — прыжок выше. Собирай монетки и не врезайся в вилки и кастрюли!",en:"The cutlet escaped the pan! Tap to jump, tap again in the air for a double jump. Hold for a higher jump. Grab coins and dodge forks and pots!"},
 buttons:[{label:{ru:"Щит",en:"Shield"},ad:true,use:function(){p.shield=8;}}],
 init:function(){E.G.reset();},
 reset:function(){p={x:90,y:GY-22,vy:0,r:22,j:0,g:true,shield:0,a:0};obs=[];coins=[];t=0;spd=280;dist=0;nx=300;scroll=0;hold=false;},
 cont:function(){obs=obs.filter(function(o){return o.x>p.x+320;});p.y=GY-p.r;p.vy=0;p.g=true;p.j=0;p.shield=Math.max(p.shield,2.5);hold=false;},
 onDown:function(){if(hold)return;hold=true;
  if(p.g){p.vy=-760;p.j=1;p.g=false;E.beep(440,.12,"triangle",.15,1.6);}
  else if(p.j<2){p.vy=-680;p.j=2;E.beep(620,.12,"triangle",.15,1.6);E.burst(p.x,p.y+p.r,"#fff3d6",6,.5);}},
 onUp:function(){hold=false;},
 onKeyUp:function(c){if(c==="Space"||c==="Enter"||c==="ArrowUp"||c==="KeyW")hold=false;},
 onKey:function(c){if(c==="ArrowUp"||c==="KeyW")G.onDown();},
 update:function(dt){
  t+=dt;spd=280+Math.min(340,t*7);var d=spd*dt;scroll+=d;dist+=d;
  if(dist>45){dist-=45;E.add(1);}
  p.vy+=(hold&&p.vy<0?1700:3000)*dt;p.y+=p.vy*dt;p.a+=dt*spd/25;
  if(p.y>=GY-p.r){p.y=GY-p.r;p.vy=0;if(!p.g){p.g=true;p.j=0;E.burst(p.x,GY,"#d9a066",5,.4);}}
  if(p.shield>0)p.shield-=dt;
  nx-=d;if(nx<=0)spawn();
  for(var i=obs.length-1;i>=0;i--){var o=obs[i];o.x-=d;
   if(o.x<-90){obs.splice(i,1);continue;}
   var hx=o.k===0?o.x+5:o.x+4,hw=o.k===0?12:o.w-8,hy=GY-o.h+4;
   if(p.x+p.r*.75>hx&&p.x-p.r*.75<hx+hw&&p.y+p.r*.7>hy){
    if(p.shield>0){E.burst(o.x+o.w/2,GY-o.h/2,"#8fd3ff",14);E.beep(300,.15,"square",.12,.5);obs.splice(i,1);E.add(2);}
    else{E.burst(p.x,p.y,"#a0522d",22);E.shake(.35);E.over();return;}}
  }
  for(i=coins.length-1;i>=0;i--){var c=coins[i];c.x-=d;
   if(c.x<-20){coins.splice(i,1);continue;}
   if(E.dist(c.x,c.y,p.x,p.y)<p.r+12){coins.splice(i,1);E.add(5);E.addCoins(1);E.beep(1050,.08,"sine",.15,1.5);E.burst(c.x,c.y,"#ffd54a",6,.5);}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,GY);g.addColorStop(0,"#ffe7c2");g.addColorStop(1,"#ffc7a8");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  var o0=(scroll*.25)%44;cx.strokeStyle="rgba(255,255,255,.55)";cx.lineWidth=3;cx.beginPath();
  for(var x=-o0;x<W+44;x+=44){cx.moveTo(x,0);cx.lineTo(x,GY-60);}for(var y=0;y<GY-60;y+=44){cx.moveTo(0,y);cx.lineTo(W,y);}cx.stroke();
  var wx=((-scroll*.4)%700+700)%700-150;cx.fillStyle="#fff";E.rr(wx,90,150,130,16);cx.fill();
  var sg=cx.createLinearGradient(0,95,0,215);sg.addColorStop(0,"#7fd8ff");sg.addColorStop(1,"#c8f1ff");cx.fillStyle=sg;E.rr(wx+10,100,130,110,10);cx.fill();
  E.circle(wx+105,135,16,"#fff59d");cx.fillStyle="#fff";cx.fillRect(wx+72,100,6,110);
  cx.fillStyle="#f4a261";cx.fillRect(0,GY-60,W,60);cx.fillStyle="#e07b39";cx.fillRect(0,GY-60,W,8);
  var wg=cx.createLinearGradient(0,GY,0,H);wg.addColorStop(0,"#c98a4b");wg.addColorStop(1,"#8a5a2b");cx.fillStyle=wg;cx.fillRect(0,GY,W,H-GY);
  cx.fillStyle="#e0a868";cx.fillRect(0,GY,W,10);cx.fillStyle="rgba(0,0,0,.12)";
  for(x=-(scroll%80);x<W;x+=80)cx.fillRect(x,GY+10,3,H-GY);
  for(var i=0;i<coins.length;i++){var c=coins[i],s=Math.abs(Math.cos(t*5+c.x*.02));cx.save();cx.translate(c.x,c.y);cx.scale(.3+.7*s,1);E.ball(0,0,11,"#ffd54a","#e09a00");cx.fillStyle="#c77d00";cx.fillRect(-2,-6,4,12);cx.restore();}
  for(i=0;i<obs.length;i++)drawObs(cx,obs[i]);
  cx.fillStyle="rgba(0,0,0,.18)";cx.beginPath();cx.ellipse(p.x,GY+3,p.r*(1-(GY-p.r-p.y)/400),5,0,0,6.283);cx.fill();
  var lg=p.g?Math.sin(p.a)*7:4;cx.fillStyle="#6b3a17";
  E.rr(p.x-12+lg,p.y+p.r*.6,9,14,4);cx.fill();E.rr(p.x+3-lg,p.y+p.r*.6,9,14,4);cx.fill();
  cx.save();cx.translate(p.x,p.y);cx.rotate(p.g?Math.sin(p.a)*.05:E.clamp(p.vy/2000,-.3,.3));
  var bg=cx.createRadialGradient(-8,-10,3,0,0,p.r*1.3);bg.addColorStop(0,"#e3a063");bg.addColorStop(.5,"#b8682e");bg.addColorStop(1,"#7a3f16");
  cx.fillStyle=bg;cx.beginPath();cx.ellipse(0,0,p.r*1.2,p.r*.92,0,0,6.283);cx.fill();
  cx.fillStyle="rgba(255,220,160,.6)";for(var k=0;k<9;k++)cx.fillRect(Math.cos(k*2.4)*p.r*.85-1.5,Math.sin(k*1.7)*p.r*.65-1.5,3,3);
  E.circle(-p.r*.55,p.r*.25,4,"rgba(255,120,120,.5)");E.circle(p.r*.55,p.r*.25,4,"rgba(255,120,120,.5)");
  E.face(0,0,p.r*.95);cx.restore();
  if(p.shield>0){cx.globalAlpha=p.shield<1.5?.4+.4*Math.sin(t*20):.8;cx.strokeStyle="#6fd3ff";cx.lineWidth=4;cx.beginPath();cx.arc(p.x,p.y,p.r+12,0,6.283);cx.stroke();cx.globalAlpha=1;}
  if(t<3&&E.state==="play")E.text(E.lang==="ru"?"Тапай — прыжок, два тапа — двойной":"Tap to jump, tap twice for double",W/2,300,18,"#7a3f16");
 }
});
var G=E.G;
function spawn(){
 var k=E.ri(0,2),o={k:k,x:W+40};
 if(k===0){o.w=22;o.h=E.ri(62,82);}else if(k===1){o.w=66;o.h=30;}else{o.w=52;o.h=E.ri(46,60);}
 var ex=0;if(t>25&&rr()<.3){obs.push({k:1,x:o.x+o.w+20,w:66,h:30});ex=86;}
 obs.push(o);
 var gap=spd*E.rnd(.85,1.55)+o.w+ex;nx=gap;
 if(rr()<.6){var n=E.ri(3,5),arc=rr()<.5;for(var i=0;i<n;i++){var cx0=o.x+o.w/2+(i-(n-1)/2)*30;
  coins.push({x:arc?cx0:o.x+o.w+gap*.45+i*30,y:arc?GY-o.h-55-Math.sin((i+.5)/n*3.14)*35:GY-30});}}
}
function drawObs(cx,o){var x=o.x,top=GY-o.h,g;
 if(o.k===0){g=cx.createLinearGradient(x,0,x+22,0);g.addColorStop(0,"#d7dee6");g.addColorStop(.5,"#ffffff");g.addColorStop(1,"#9aa7b4");cx.fillStyle=g;
  E.rr(x+7,top+26,8,o.h-26,4);cx.fill();E.rr(x,top+14,22,16,6);cx.fill();for(var i=0;i<3;i++){E.rr(x+1+i*8,top,5,20,2.5);cx.fill();}}
 else if(o.k===1){cx.fillStyle="#3d3d4f";E.rr(x-26,top+8,30,8,4);cx.fill();g=cx.createLinearGradient(0,top,0,GY);g.addColorStop(0,"#5b5b72");g.addColorStop(1,"#26263a");cx.fillStyle=g;
  E.rr(x,top,o.w,o.h,10);cx.fill();cx.fillStyle="#8a8aa8";E.rr(x+4,top,o.w-8,6,3);cx.fill();}
 else{g=cx.createLinearGradient(x,0,x+o.w,0);g.addColorStop(0,"#ff7b7b");g.addColorStop(1,"#d63d4f");cx.fillStyle=g;E.rr(x,top+8,o.w,o.h-8,10);cx.fill();
  cx.fillStyle="#b02a3c";E.rr(x-5,top+4,o.w+10,9,4);cx.fill();E.circle(x+o.w/2,top+2,5,"#b02a3c");E.circle(x+o.w/2,top+o.h*.55,6,"#fff");}
}
})();
