(function(){
var W=400,H=700,PY=560,TOP=60,R=8,pad,balls,br,lvl,keys,t,stk;
var C=["#ff6b81","#ff9f43","#feca57","#7bed9f","#48dbfb","#a29bfe","#f78fb3","#55efc4","#fd79a8","#74b9ff"];
function sp(){return Math.min(620,360+lvl*25+t*1.5);}
E.game({id:"bricks",w:W,h:H,coinDiv:10,
 title:{ru:"Кирпичный штурм",en:"Brick Storm"},
 desc:{ru:"Води пальцем, чтобы двигать платформу, и отбивай мячик. Разбей все кирпичики — и начнётся новый уровень, ещё сложнее. Не урони мяч!",en:"Drag to move the paddle and bounce the ball. Smash all the bricks to reach a new, harder level. Don't drop the ball!"},
 buttons:[{label:{ru:"Мульти-мяч",en:"Multi-ball"},ad:true,use:multi}],
 init:function(){E.G.reset();},
 reset:function(){pad={x:W/2,w:90};lvl=1;keys={};t=0;build();serve();},
 cont:function(){serve();},
 onDown:function(x){pad.x=E.clamp(x,pad.w/2,W-pad.w/2);launch();},
 onMove:function(x){pad.x=E.clamp(x,pad.w/2,W-pad.w/2);},
 onKey:function(c){keys[c]=1;},
 onKeyUp:function(c){keys[c]=0;},
 update:function(dt){
  t+=dt;var kv=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
  if(kv)pad.x=E.clamp(pad.x+kv*520*dt,pad.w/2,W-pad.w/2);
  stk-=dt;if(stk<=0)launch();
  for(var i=balls.length-1;i>=0;i--){var b=balls[i];
   if(b.s){b.x=pad.x;b.y=PY-R-1;continue;}
   for(var n=0;n<4;n++){if(!move(b,dt/4))break;}
   if(b.y>H+20)balls.splice(i,1);}
  if(!balls.length){E.shake(.3);E.over();return;}
  if(!br.length){lvl++;E.add(10);E.addCoins(2);E.toast((E.lang==="ru"?"Уровень ":"Level ")+lvl);E.beep(660,.3,"triangle",.2,2);build();serve();}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#3b2a7a");g.addColorStop(1,"#1a7fb8");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<25;k++){var a=.3+.3*Math.sin(t*2+k);E.circle((k*89)%W,(k*157)%H,1.5+(k%3),"rgba(255,255,255,"+a+")");}
  cx.fillStyle="rgba(255,255,255,.15)";cx.fillRect(0,TOP-4,W,4);
  for(var i=0;i<br.length;i++){var o=br[i],bg=cx.createLinearGradient(0,o.y,0,o.y+o.h);bg.addColorStop(0,"#fff");bg.addColorStop(.25,o.c);bg.addColorStop(1,o.hp>1?"#333":o.c);
   cx.fillStyle=bg;E.rr(o.x,o.y,o.w,o.h,6);cx.fill();
   if(o.hp>1){for(var d=0;d<o.hp;d++)E.circle(o.x+o.w/2+(d-(o.hp-1)/2)*9,o.y+o.h/2,3,"#fff");}}
  var pg=cx.createLinearGradient(0,PY,0,PY+18);pg.addColorStop(0,"#fff");pg.addColorStop(.3,"#ffd54a");pg.addColorStop(1,"#ff8f00");
  cx.fillStyle=pg;E.rr(pad.x-pad.w/2,PY,pad.w,18,9);cx.fill();E.face(pad.x,PY+9,11);
  for(i=0;i<balls.length;i++){var b=balls[i];E.circle(b.x-b.vx*.02,b.y-b.vy*.02,R*.8,"rgba(255,255,255,.25)");E.ball(b.x,b.y,R,"#ff6fa5","#c2185b");}
  E.text((E.lang==="ru"?"Уровень ":"Level ")+lvl,W/2,PY+50,16,"rgba(255,255,255,.7)");
  if(balls.length===1&&balls[0].s&&E.state==="play")E.text(E.lang==="ru"?"Тапни, чтобы запустить":"Tap to launch",W/2,PY-60,20,"#fff");
 }
});
function build(){
 br=[];var rows=Math.min(10,3+lvl),bw=(W-20-6*6)/7;
 for(var r=0;r<rows;r++)for(var c=0;c<7;c++){if(lvl>2&&Math.random()<.12)continue;
  var hp=1;if(lvl>=2&&Math.random()<Math.min(.5,lvl*.08))hp=2;if(lvl>=4&&Math.random()<lvl*.03)hp=3;
  br.push({x:10+c*(bw+6),y:TOP+30+r*26,w:bw,h:20,hp:hp,c:C[r%C.length]});}
 if(!br.length)br.push({x:W/2-25,y:TOP+30,w:50,h:20,hp:1,c:C[0]});
 pad.w=Math.max(66,90-lvl*3);
}
function serve(){balls=[{x:pad.x,y:PY-R-1,vx:0,vy:0,s:true}];stk=2;}
function launch(){for(var i=0;i<balls.length;i++){var b=balls[i];if(b.s){b.s=false;var a=E.rnd(-.4,.4);b.vx=Math.sin(a)*sp();b.vy=-Math.cos(a)*sp();E.beep(520,.08,"triangle",.12,1.4);}}}
function multi(){launch();var b=balls[0]||{x:pad.x,y:PY-20,vx:0,vy:-1};
 for(var k=-1;k<=1;k+=2){var a=Math.atan2(b.vx,-b.vy)+k*.5;a=E.clamp(a,-1.1,1.1);balls.push({x:b.x,y:Math.min(b.y,PY-R-2),vx:Math.sin(a)*sp(),vy:-Math.cos(a)*sp(),s:false});}}
function move(b,dt){
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(b.x<R){b.x=R;b.vx=Math.abs(b.vx);}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx);}if(b.y<TOP+R){b.y=TOP+R;b.vy=Math.abs(b.vy);}
 if(b.vy>0&&b.y+R>=PY&&b.y<PY+14&&Math.abs(b.x-pad.x)<pad.w/2+R){
  var a=E.clamp((b.x-pad.x)/(pad.w/2),-1,1)*1.05,v=sp();b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v;b.y=PY-R;E.beep(380,.06,"sine",.12,1.3);return true;}
 for(var i=0;i<br.length;i++){var o=br[i],nx=E.clamp(b.x,o.x,o.x+o.w),ny=E.clamp(b.y,o.y,o.y+o.h),dx=b.x-nx,dy=b.y-ny;
  if(dx*dx+dy*dy<R*R){
   if(Math.abs(dx)>Math.abs(dy)){b.vx=dx>0?Math.abs(b.vx):-Math.abs(b.vx);}else{b.vy=dy>0?Math.abs(b.vy):-Math.abs(b.vy);}
   if(Math.abs(b.vy)<sp()*.3){b.vy=(b.vy<0?-1:1)*sp()*.3;}
   o.hp--;if(o.hp<=0){br.splice(i,1);E.add(1);E.burst(o.x+o.w/2,o.y+o.h/2,o.c,10,.7);E.beep(600+Math.random()*300,.07,"square",.1,1.5);}
   else E.beep(300,.06,"square",.1,1);
   return false;}
 }
 return true;
}
})();
