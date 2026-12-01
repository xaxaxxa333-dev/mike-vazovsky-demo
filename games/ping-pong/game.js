(function(){
var W=400,H=700,L=24,R=376,PY=590,AY=130,PH=14;
var p,a,b,ps,as,lvl,st,big,kd,err,spd,trail,t,mood;
function serve(dir){b={x:W/2,y:360,vx:0,vy:0,r:10,dir:dir};st=.9;trail=[];spd=Math.min(560,290+lvl*30);err=0;}
function hit(pd,y,up){var off=E.clamp((b.x-pd.x)/(pd.w/2),-1,1),an=off*.95;spd=Math.min(spd*1.04,900);
 b.vx=Math.sin(an)*spd;b.vy=(up?-1:1)*Math.cos(an)*spd;b.y=y;E.burst(b.x,y,up?"#ff6fa5":"#7ad3ff",6,.5);E.beep(up?520:440,.06,"square",.12,1.2);
 if(up){var m=Math.max(28,70-lvl*6);err=E.rnd(-m,m);}}
function point(me){
 if(me){ps++;E.add(1);E.beep(880,.2,"sine",.2,1.5);E.burst(b.x,AY,"#ffd54a",18);mood=1;
  if(ps>=5){lvl++;ps=0;as=0;E.toast((E.lang==="ru"?"Победа! Уровень ":"You win! Level ")+(lvl+1));E.beep(990,.3,"triangle",.2,1.8);}
  serve(-1);}
 else{as++;E.shake(.25);E.beep(200,.25,"sawtooth",.12,.6);mood=-1;
  if(as>=5){E.over();return;}serve(1);}}
E.game({id:"ping-pong",w:W,h:H,coinDiv:2,
 title:{ru:"Пинг-понг: Молния",en:"Lightning Ping Pong"},
 desc:{ru:"Води пальцем, чтобы двигать ракетку. Обыграй милого соперника до 5 очков — следующий будет быстрее!",en:"Drag to move your paddle. Beat the cute rival to 5 points — the next one will be faster!"},
 buttons:[{label:{ru:"Большая ракетка",en:"Big paddle"},ad:true,use:function(){big=15;}}],
 reset:function(){p={x:W/2,w:84};a={x:W/2,w:80};ps=0;as=0;lvl=0;big=0;kd=0;t=0;mood=0;serve(1);},
 cont:function(){ps=0;as=0;serve(1);},
 onDown:function(x){p.tx=x;},
 onMove:function(x,y,d){if(d)p.tx=x;},
 onKey:function(c){if(c==="ArrowLeft"||c==="KeyA")kd=-1;if(c==="ArrowRight"||c==="KeyD")kd=1;},
 onKeyUp:function(c){if((c==="ArrowLeft"||c==="KeyA")&&kd<0||(c==="ArrowRight"||c==="KeyD")&&kd>0)kd=0;},
 update:function(dt){
  t+=dt;if(big>0)big-=dt;p.w=big>0?136:84;a.w=Math.max(64,80-lvl*2);mood*=Math.pow(.3,dt);
  if(kd){p.x+=kd*480*dt;p.tx=null;}else if(p.tx!=null)p.x+=(p.tx-p.x)*Math.min(1,dt*25);
  p.x=E.clamp(p.x,L+p.w/2,R-p.w/2);
  var tg=b.vy<0?b.x+err:W/2,as2=Math.min(520,210+lvl*40);a.x+=E.clamp(tg-a.x,-as2*dt,as2*dt);a.x=E.clamp(a.x,L+a.w/2,R-a.w/2);
  if(st>0){st-=dt;if(st<=0){var an=E.rnd(-.45,.45);b.vx=Math.sin(an)*spd;b.vy=b.dir*Math.cos(an)*spd;}return;}
  var py=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;
  trail.push([b.x,b.y]);if(trail.length>8)trail.shift();
  if(b.x<L+b.r){b.x=L+b.r;b.vx=Math.abs(b.vx);E.beep(300,.04,"sine",.08);}
  if(b.x>R-b.r){b.x=R-b.r;b.vx=-Math.abs(b.vx);E.beep(300,.04,"sine",.08);}
  if(b.vy>0&&py+b.r<=PY+2&&b.y+b.r>=PY-PH/2&&Math.abs(b.x-p.x)<p.w/2+b.r)hit(p,PY-PH/2-b.r,true);
  else if(b.vy<0&&py-b.r>=AY-2&&b.y-b.r<=AY+PH/2&&Math.abs(b.x-a.x)<a.w/2+b.r)hit(a,AY+PH/2+b.r,false);
  if(b.y<AY-60)point(true);else if(b.y>PY+60)point(false);
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffb5c2");g.addColorStop(1,"#ffd9a0");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  var tg=cx.createLinearGradient(0,70,0,650);tg.addColorStop(0,"#3a86ff");tg.addColorStop(1,"#4361ee");cx.fillStyle=tg;E.rr(L-6,64,R-L+12,590,18);cx.fill();
  cx.strokeStyle="#fff";cx.lineWidth=4;E.rr(L,70,R-L,578,12);cx.stroke();
  cx.lineWidth=2;cx.beginPath();cx.moveTo(W/2,70);cx.lineTo(W/2,648);cx.stroke();
  cx.fillStyle="rgba(255,255,255,.85)";for(var x=L;x<R;x+=16)cx.fillRect(x,357,9,6);
  E.text(""+as,W/2,250,90,"rgba(255,255,255,.22)",0,900);E.text(""+ps,W/2,470,90,"rgba(255,255,255,.22)",0,900);
  E.text((E.lang==="ru"?"Уровень ":"Level ")+(lvl+1),W-70,92,15,"#fff");
  E.ball(a.x,AY-34,24,"#b5e48c","#52b788");E.face(a.x,AY-32,20,mood<-.2?"":mood>.2?"sad":"");
  cx.fillStyle="#2d6a4f";E.rr(a.x-a.w/2,AY-PH/2,a.w,PH,7);cx.fill();cx.fillStyle="#95d5b2";E.rr(a.x-a.w/2+3,AY-PH/2+2,a.w-6,4,2);cx.fill();
  var pg=cx.createLinearGradient(0,PY-PH/2,0,PY+PH/2);pg.addColorStop(0,"#ff8fab");pg.addColorStop(1,"#e5386d");cx.fillStyle=pg;E.rr(p.x-p.w/2,PY-PH/2,p.w,PH,7);cx.fill();
  if(big>0)E.text(Math.ceil(big)+"",p.x,PY+22,13,"#fff");
  for(var i=0;i<trail.length;i++){cx.globalAlpha=i/trail.length*.4;E.circle(trail[i][0],trail[i][1],b.r*(i/trail.length),"#fff");}
  cx.globalAlpha=1;E.ball(b.x,b.y,b.r,"#fff3b0","#f4a261");
  if(st>0&&E.state==="play")E.text(E.lang==="ru"?"Подача!":"Serve!",W/2,410,22,"#fff");
  if(E.state==="play"&&ps+as===0&&lvl===0&&st>0)E.text(E.lang==="ru"?"Води пальцем по экрану":"Drag to move the paddle",W/2,PY+40,16,"#7a3b4c");
 }
});
})();
