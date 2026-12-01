(function(){
var W=400,H=700,p,pl,cam,top,maxH,rocket,keyDir,t;
var PC=["#7bd389","#4cc9f0","#ffb3c6"];
E.game({id:"jump-up",w:W,h:H,coinDiv:50,scoreLabel:{ru:"Высота",en:"Height"},
 title:{ru:"Прыг-скок до облаков",en:"Cloud Hopper"},
 desc:{ru:"Прыгай всё выше по платформам! Держи палец слева или справа от героя (или жми стрелки). Не падай вниз!",en:"Bounce higher and higher! Hold your finger left or right of the hero (or use arrow keys). Don't fall!"},
 buttons:[{label:{ru:"Ракета",en:"Rocket"},ad:true,use:function(){rocket=3;}}],
 reset:function(){p={x:W/2,y:H-120,vx:0,vy:-700,r:18,f:1};pl=[{x:0,y:H-90,w:W,t:0,vx:0}];cam=0;top=H-90;maxH=0;rocket=0;keyDir=0;t=0;gen();},
 cont:function(){p.x=E.clamp(p.x,40,W-40);p.y=cam+H*.55;rocket=0;p.vy=-720;p.vx=0;pl.push({x:E.clamp(p.x-45,0,W-90),y:p.y+40,w:90,t:0,vx:0});},
 onKey:function(c){if(c==="ArrowLeft"||c==="KeyA")keyDir=-1;if(c==="ArrowRight"||c==="KeyD")keyDir=1;},
 onKeyUp:function(c){if((c==="ArrowLeft"||c==="KeyA")&&keyDir<0)keyDir=0;if((c==="ArrowRight"||c==="KeyD")&&keyDir>0)keyDir=0;},
 update:function(dt){
  t+=dt;
  var dir=keyDir;
  if(E.pointer.down){var dx=E.pointer.x-p.x;if(Math.abs(dx)>12)dir=dx>0?1:-1;}
  p.vx+=(dir*330-p.vx)*Math.min(1,dt*10);if(dir)p.f=dir;
  p.x+=p.vx*dt;if(p.x<-p.r)p.x+=W+p.r*2;if(p.x>W+p.r)p.x-=W+p.r*2;
  if(rocket>0){rocket-=dt;p.vy=-950;if(Math.random()<.6)E.burst(p.x,p.y+22,"#ffb703",1,.4);}
  else p.vy+=1250*dt;
  var oy=p.y;p.y+=p.vy*dt;
  for(var i=pl.length-1;i>=0;i--){var q=pl[i];
   if(q.vx){q.x+=q.vx*dt;if(q.x<0||q.x+q.w>W){q.vx=-q.vx;q.x=E.clamp(q.x,0,W-q.w);}}
   if(q.br){q.br+=dt;q.y+=300*dt;}
   if(q.y-cam>H+40){pl.splice(i,1);continue;}
   if(p.vy>0&&rocket<=0&&!q.br&&oy+p.r<=q.y+2&&p.y+p.r>=q.y&&p.x>q.x-8&&p.x<q.x+q.w+8){
    if(q.t===2){q.br=.01;E.beep(200,.15,"square",.1,.6);E.burst(p.x,q.y,"#b08968",8);}
    else{p.y=q.y-p.r;p.vy=-720;E.beep(420,.08,"triangle",.13,1.8);}}
  }
  if(p.y<cam+H*.4)cam=p.y-H*.4;
  var h=Math.floor((H-120-p.y)/10);if(h>maxH){E.add(h-maxH);maxH=h;}
  gen();
  if(p.y-cam>H+40){E.shake(.3);E.over();}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H),k=Math.min(1,maxH/3000);
  g.addColorStop(0,k>.5?"#3a2d7a":"#6ec6ff");g.addColorStop(1,k>.5?"#8e7dff":"#e0f7ff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var s=0;s<6;s++){var sy=((s*150-cam*.25)%(H+100)+H+100)%(H+100)-50;E.circle((s*137)%W,sy,22,"rgba(255,255,255,.55)");E.circle((s*137)%W+24,sy+4,16,"rgba(255,255,255,.55)");}
  cx.save();cx.translate(0,-cam);
  for(var i=0;i<pl.length;i++){var q=pl[i];cx.globalAlpha=q.br?Math.max(0,1-q.br*2):1;
   cx.fillStyle=q.t===2?"#c08552":PC[q.vx?1:q.y%3<1.5?0:2];E.rr(q.x,q.y,q.w,14,7);cx.fill();
   cx.fillStyle="rgba(255,255,255,.4)";E.rr(q.x+5,q.y+2,q.w-10,4,2);cx.fill();
   if(q.t===2){cx.strokeStyle="#7f5539";cx.lineWidth=2;cx.beginPath();cx.moveTo(q.x+q.w/2-4,q.y);cx.lineTo(q.x+q.w/2+3,q.y+7);cx.lineTo(q.x+q.w/2-2,q.y+14);cx.stroke();}}
  cx.globalAlpha=1;
  if(rocket>0){cx.fillStyle="#ff595e";E.rr(p.x-10,p.y+8,20,22,6);cx.fill();E.circle(p.x,p.y+34,7+Math.random()*4,"#ffd166");}
  var sq=p.vy<0?1:.9;cx.save();cx.translate(p.x,p.y);cx.scale(1/sq,sq);
  E.ball(0,0,p.r,"#ffca3a","#f08a00");E.circle(-p.r*.55,p.r*.25,4,"rgba(255,120,120,.6)");E.circle(p.r*.55,p.r*.25,4,"rgba(255,120,120,.6)");
  E.face(p.f*3,0,p.r,p.vy>500?"sad":"");cx.restore();
  cx.restore();
  if(t<3&&E.state==="play")E.text(E.lang==="ru"?"Держи палец сбоку от героя":"Hold left or right of the hero",W/2,150,20,"#1d3557");
 }
});
function gen(){
 while(top>cam-200){
  var d=Math.min(1,maxH/2500),gap=E.rnd(55,90)+d*80;
  top-=gap;var w=E.rnd(85,70)-d*15,mv=Math.random()<.1+d*.35;
  pl.push({x:E.rnd(0,W-w),y:top,w:w,t:0,vx:mv?E.pick([-1,1])*E.rnd(50,90+d*60):0});
  if(Math.random()<.15+d*.25)pl.push({x:E.rnd(0,W-70),y:top-gap*.5,w:70,t:2,vx:0});
 }
}
})();
