(function(){
var W=400,H=700,s,mets,stars,t,spawn,sspawn,shield,lx,ly,kx,ky,bg;
E.game({id:"space-dodge",w:W,h:H,coinDiv:3,
 title:{ru:"Космический уклон",en:"Cosmic Swerve"},
 desc:{ru:"Веди кораблик пальцем, собирай звёзды и уворачивайся от метеоритов. Один удар — и полёт окончен!",en:"Drag your ship, collect stars and dodge the meteors. One hit and the flight is over!"},
 buttons:[{label:{ru:"Щит",en:"Shield"},ad:true,use:function(){shield=8;}}],
 init:function(){bg=[];for(var i=0;i<50;i++)bg.push({x:Math.random()*W,y:Math.random()*H,z:E.rnd(.3,1)});},
 reset:function(){s={x:W/2,y:H-150};mets=[];stars=[];t=0;spawn=1;sspawn=.5;shield=0;kx=0;ky=0;lx=null;},
 cont:function(){mets=[];shield=2;},
 onDown:function(x,y){lx=x;ly=y;},
 onMove:function(x,y,d){if(!d)return;if(lx==null){lx=x;ly=y;}s.x+=x-lx;s.y+=y-ly;lx=x;ly=y;clampS();},
 onUp:function(){lx=null;},
 onKey:function(c){if(c==="ArrowLeft"||c==="KeyA")kx=-1;if(c==="ArrowRight"||c==="KeyD")kx=1;if(c==="ArrowUp"||c==="KeyW")ky=-1;if(c==="ArrowDown"||c==="KeyS")ky=1;},
 onKeyUp:function(c){if(c==="ArrowLeft"||c==="KeyA"||c==="ArrowRight"||c==="KeyD")kx=0;if(c==="ArrowUp"||c==="KeyW"||c==="ArrowDown"||c==="KeyS")ky=0;},
 update:function(dt){
  t+=dt;if(shield>0)shield-=dt;
  s.x+=kx*320*dt;s.y+=ky*320*dt;clampS();
  var lv=Math.min(1,t/90);
  spawn-=dt;if(spawn<=0){spawn=E.rnd(.55,.85)-lv*.42;var r=E.rnd(16,30);
   mets.push({x:E.rnd(r,W-r),y:-r,r:r,v:E.rnd(170,240)+lv*220,vx:E.rnd(-30,30),a:0,va:E.rnd(-2,2)});}
  sspawn-=dt;if(sspawn<=0){sspawn=E.rnd(.9,1.4);stars.push({x:E.rnd(25,W-25),y:-15,v:150+lv*80,a:0});}
  for(var i=mets.length-1;i>=0;i--){var m=mets[i];m.y+=m.v*dt;m.x+=m.vx*dt;m.a+=m.va*dt;
   if(m.y>H+40){mets.splice(i,1);continue;}
   if(E.dist(m.x,m.y,s.x,s.y)<m.r+16){
    if(shield>0){mets.splice(i,1);E.burst(m.x,m.y,"#a68a64",14);E.beep(300,.12,"square",.12,.5);continue;}
    E.burst(s.x,s.y,"#ff6b6b",26);E.shake(.4);E.over();return;}}
  for(var j=stars.length-1;j>=0;j--){var q=stars[j];q.y+=q.v*dt;q.a+=dt*3;
   if(q.y>H+20){stars.splice(j,1);continue;}
   if(E.dist(q.x,q.y,s.x,s.y)<34){stars.splice(j,1);E.add(1);E.burst(q.x,q.y,"#ffd60a",10);E.beep(880+Math.random()*200,.1,"sine",.15,1.5);}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0b0630");g.addColorStop(1,"#3b1c6e");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var i=0;i<bg.length;i++){var b=bg[i];var y=(b.y+t*60*b.z)%H;E.circle(b.x,y,b.z*2,"rgba(255,255,255,"+b.z*.8+")");}
  E.circle(70,140,46,"rgba(255,140,200,.25)");E.circle(70,140,30,"rgba(255,140,200,.35)");
  cx.fillStyle="rgba(255,255,255,.05)";cx.fillRect(0,H/2,W,H/2);
  for(var j=0;j<stars.length;j++){var q=stars[j];cx.save();cx.translate(q.x,q.y);cx.rotate(q.a);starPath(cx,14,6);cx.fillStyle="#ffd60a";cx.fill();cx.restore();}
  for(var k=0;k<mets.length;k++){var m=mets[k];cx.save();cx.translate(m.x,m.y);cx.rotate(m.a);
   E.ball(0,0,m.r,"#b08968","#5e3d24");E.circle(m.r*.35,-m.r*.3,m.r*.22,"rgba(60,30,10,.35)");E.circle(-m.r*.4,m.r*.35,m.r*.15,"rgba(60,30,10,.35)");cx.restore();
   cx.fillStyle="rgba(255,150,60,.25)";cx.beginPath();cx.moveTo(m.x-m.r*.7,m.y-m.r*.4);cx.lineTo(m.x,m.y-m.r*2.4);cx.lineTo(m.x+m.r*.7,m.y-m.r*.4);cx.fill();}
  var x=s.x,y=s.y;
  E.circle(x,y+30,7+Math.random()*4,"#ff9f1c");E.circle(x,y+28,4,"#fff3b0");
  cx.fillStyle="#ff5d8f";cx.beginPath();cx.moveTo(x-16,y+6);cx.lineTo(x-28,y+26);cx.lineTo(x-8,y+20);cx.fill();cx.beginPath();cx.moveTo(x+16,y+6);cx.lineTo(x+28,y+26);cx.lineTo(x+8,y+20);cx.fill();
  cx.fillStyle="#e9ecff";cx.beginPath();cx.ellipse(x,y,17,26,0,0,6.28);cx.fill();
  E.ball(x,y-4,12,"#8ecae6","#219ebc");E.face(x,y-3,11);
  if(shield>0){cx.strokeStyle="rgba(120,230,255,"+(.5+.3*Math.sin(t*12))+")";cx.lineWidth=4;cx.beginPath();cx.arc(x,y,36,0,6.28);cx.stroke();}
  if(t<3&&E.state==="play")E.text(E.lang==="ru"?"Веди пальцем, лови звёзды":"Drag to fly, catch stars",W/2,H/3,22,"#fff");
 }
});
function clampS(){s.x=E.clamp(s.x,24,W-24);s.y=E.clamp(s.y,H/2,H-100);}
function starPath(cx,R,r){cx.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,d=i%2?r:R;cx.lineTo(Math.cos(a)*d,Math.sin(a)*d);}cx.closePath();}
})();
