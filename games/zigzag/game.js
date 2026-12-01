(function(){
var W=400,H=700,HW=26,segs,gems,b,cam,started,slowT,t,lx,ly,ld;
function tr2(r,e){return E.lang==="ru"?r:e;}
function addSeg(){
 var room=ld>0?340-lx:lx-60,L=E.rnd(35,Math.min(190,Math.max(35,room)));
 if(!segs.length)L=110;
 var s={ax:lx,ay:ly,bx:lx+ld*L,by:ly-L,d:ld};segs.push(s);
 if(segs.length>3&&Math.random()<.4){var k=E.rnd(.3,.7);gems.push({x:s.ax+(s.bx-s.ax)*k,y:s.ay+(s.by-s.ay)*k});}
 lx=s.bx;ly=s.by;ld=-ld;
}
function segDist(s,x,y){
 var dx=s.bx-s.ax,dy=s.by-s.ay,k=E.clamp(((x-s.ax)*dx+(y-s.ay)*dy)/(dx*dx+dy*dy),0,1);
 return {d:E.dist(x,y,s.ax+dx*k,s.ay+dy*k),k:k};
}
function nearest(){var best=null,bd=1e9;for(var i=0;i<segs.length;i++){var r=segDist(segs[i],b.x,b.y);if(r.d<bd){bd=r.d;best={s:segs[i],k:r.k,d:r.d};}}return best;}
function spd(){return Math.min(330,150+E.score*2.2)*(slowT>0?.6:1);}
E.game({id:"zigzag",w:W,h:H,coinDiv:5,
 title:{ru:"Шарик на изломе",en:"Edge Roller"},
 desc:{ru:"Шарик катится по извилистой дорожке. Тапай, чтобы сменить направление, и не упади с края! Собирай кристаллы.",en:"The ball rolls along a winding path. Tap to change direction and don't fall off! Collect gems."},
 buttons:[{label:{ru:"Медленнее",en:"Slower"},ad:true,use:function(){slowT=8;}}],
 reset:function(){segs=[];gems=[];lx=W/2;ly=560;ld=1;t=0;slowT=0;started=false;
  for(var i=0;i<12;i++)addSeg();b={x:W/2,y:560,d:1,fall:0};cam=b.y-480;},
 cont:function(){var n=nearest(),s=n.s,L=E.dist(s.ax,s.ay,s.bx,s.by),k=Math.max(0,n.k-40/L);
  b.x=s.ax+(s.bx-s.ax)*k;b.y=s.ay+(s.by-s.ay)*k;b.d=s.d;b.fall=0;started=false;},
 onDown:function(){
  if(b.fall>0)return;
  if(!started){started=true;return;}
  b.d=-b.d;E.add(1);E.beep(500+(E.score%8)*40,.06,"triangle",.12,1.3);
 },
 update:function(dt){
  t+=dt;if(slowT>0)slowT-=dt;
  cam+=(b.y-480-cam)*Math.min(1,dt*6);
  if(b.fall>0){b.fall+=dt;b.y+=300*dt*b.fall;if(b.fall>.6){b.fall=0;E.over();}return;}
  if(!started)return;
  var v=spd()*.7071*dt;b.x+=b.d*v;b.y-=v;
  while(ly>cam-150)addSeg();
  while(segs.length&&segs[0].by>cam+H+120)segs.shift();
  for(var i=gems.length-1;i>=0;i--){var g=gems[i];
   if(E.dist(g.x,g.y,b.x,b.y)<22){gems.splice(i,1);E.add(3);E.addCoins(1);E.burst(g.x,g.y-cam,"#c77dff",14);E.beep(1000,.12,"sine",.18,1.4);}
   else if(g.y>cam+H+50)gems.splice(i,1);}
  var n=nearest();
  if(!n||n.d>HW){b.fall=.01;E.shake(.3);E.beep(200,.4,"sine",.2,.4);}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffb3c6");g.addColorStop(1,"#a2d2ff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<12;k++){var yy=((k*97-cam*.3)%H+H)%H;E.circle((k*151)%W,yy,8+k%4*5,"rgba(255,255,255,.3)");}
  cx.save();cx.translate(0,-cam);cx.lineJoin="round";cx.lineCap="round";
  function path(col,off,w){cx.strokeStyle=col;cx.lineWidth=w;cx.beginPath();
   for(var i=0;i<segs.length;i++){var s=segs[i];if(!i)cx.moveTo(s.ax,s.ay+off);cx.lineTo(s.bx,s.by+off);}cx.stroke();}
  if(segs.length){path("#6c4ab6",16,HW*2);path("#8d6ce6",8,HW*2);path("#f8f4ff",0,HW*2);path("rgba(180,160,255,.25)",0,HW*1.1);}
  for(var i=0;i<gems.length;i++){var q=gems[i],bob=Math.sin(t*4+i)*3;cx.fillStyle="#c77dff";cx.beginPath();cx.moveTo(q.x,q.y-14+bob);cx.lineTo(q.x+10,q.y+bob);cx.lineTo(q.x,q.y+14+bob);cx.lineTo(q.x-10,q.y+bob);cx.fill();
   cx.fillStyle="rgba(255,255,255,.6)";cx.beginPath();cx.moveTo(q.x,q.y-14+bob);cx.lineTo(q.x+4,q.y+bob);cx.lineTo(q.x-10,q.y+bob);cx.fill();}
  var rb=b.fall>0?12*(1-b.fall):12;
  if(b.fall<=0)E.circle(b.x+3,b.y+6,12,"rgba(0,0,0,.2)");
  E.ball(b.x,b.y,Math.max(1,rb),"#ff5d8f","#c9184a");if(rb>8)E.face(b.x,b.y,rb,b.fall>0?"sad":"");
  cx.restore();
  if(slowT>0)E.text(tr2("Медленно ","Slow ")+Math.ceil(slowT),W/2,90,18,"#fff");
  if(!started&&E.state==="play")E.text(tr2("Тапни, чтобы начать","Tap to start"),W/2,H-150,24,"#5a189a");
 }
});
})();
