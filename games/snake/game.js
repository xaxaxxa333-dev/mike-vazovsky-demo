(function(){
var W=400,H=700,CO=20,RO=26,CS=20,OY=80,s,dir,q,acc,food,grow,slow,grace,eaten,t;
var D={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
E.game({id:"snake",w:W,h:H,coinDiv:3,
 title:{ru:"Ненасытный Ужик",en:"Hungry Wiggle"},
 desc:{ru:"Смахивай или нажимай стрелки, чтобы поворачивать. Тапни сбоку от головы — змейка повернёт туда. Ешь фрукты и расти, но не врезайся в стены и в свой хвост!",en:"Swipe or use arrow keys to turn. Tap beside the head to turn that way. Eat fruit and grow, but don't hit the walls or your own tail!"},
 buttons:[{label:{ru:"Замедлить",en:"Slow-mo"},ad:true,use:function(){slow=8;}}],
 init:function(){E.G.reset();},
 reset:function(){s=[];for(var i=0;i<4;i++)s.push({x:8-i,y:13});dir=D.right;q=[];acc=0;grow=0;slow=0;grace=0;eaten=0;t=0;place();},
 cont:function(){
  s.length=Math.max(3,Math.ceil(s.length/2));q=[];grow=0;var best=null,bn=-1;
  for(var k in D){var d=D[k],n=0;if(s[1].x===s[0].x+d.x&&s[1].y===s[0].y+d.y)continue;
   while(n<12&&free(s[0].x+d.x*(n+1),s[0].y+d.y*(n+1),true))n++;if(n>bn){bn=n;best=d;}}
  dir=best;grace=1.2;acc=0;
 },
 onSwipe:function(d){turn(D[d]);},
 onUp:function(x,y){
  if(Math.abs(x-E.pointer.sx)+Math.abs(y-E.pointer.sy)>30)return;
  var l=q.length?q[q.length-1]:dir,h=s[0],hx=h.x*CS+CS/2,hy=OY+h.y*CS+CS/2;
  if(l.x)turn(y<hy?D.up:D.down);else turn(x<hx?D.left:D.right);
 },
 update:function(dt){
  t+=dt;if(slow>0)slow-=dt;if(grace>0){grace-=dt;return;}
  var iv=Math.max(.06,.15-eaten*.0025)*(slow>0?1.9:1);acc+=dt;
  while(acc>=iv){acc-=iv;if(!step())return;}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#5ed16a");g.addColorStop(1,"#2e9c5a");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.fillStyle="#3a8a4b";E.rr(-6,OY-6,W+12,RO*CS+12,14);cx.fill();
  for(var y=0;y<RO;y++)for(var x=0;x<CO;x++){cx.fillStyle=(x+y)%2?"#b9f0a0":"#a8e68e";cx.fillRect(x*CS,OY+y*CS,CS,CS);}
  var fx=food.x*CS+CS/2,fy=OY+food.y*CS+CS/2,b=1+Math.sin(t*6)*.08;
  if(food.k===2){E.ball(fx,fy,9*b,"#ffd54a","#e09a00");E.circle(fx+3,fy-3,2,"#fff");}
  else{E.ball(fx,fy+1,8*b,food.k?"#ff4f9a":"#ff4d4d",food.k?"#b0105a":"#b81d1d");cx.fillStyle="#2e9c3a";cx.beginPath();cx.ellipse(fx+3,fy-8,5,2.5,-.5,0,6.283);cx.fill();}
  for(var i=s.length-1;i>0;i--){var p=s[i],k=i/s.length;E.ball(p.x*CS+CS/2,OY+p.y*CS+CS/2,CS*.5-k*3,i%2?"#ffb347":"#ff9f1c","#e0700a");}
  var h=s[0],hx=h.x*CS+CS/2,hy=OY+h.y*CS+CS/2;
  if(!(grace>0&&Math.floor(t*8)%2)){E.ball(hx,hy,CS*.62,"#ffc857","#e0700a");E.face(hx+dir.x*3,hy+dir.y*3,CS*.55,grace>0?"sad":"");}
  cx.fillStyle="#ff5f7e";if(Math.floor(t*3)%3===0){cx.save();cx.translate(hx+dir.x*14,hy+dir.y*14);cx.rotate(Math.atan2(dir.y,dir.x));cx.fillRect(0,-1.5,7,3);cx.restore();}
  if(slow>0)E.text((E.lang==="ru"?"Замедление ":"Slow-mo ")+Math.ceil(slow),W/2,OY+RO*CS+22,18,"#fff");
  if(t<2.5&&E.state==="play")E.text(E.lang==="ru"?"Смахни, чтобы повернуть":"Swipe to turn",W/2,OY+90,20,"#2e6b3a");
 }
});
function turn(d){var l=q.length?q[q.length-1]:dir;if(q.length>2||(d.x===-l.x&&d.y===-l.y)||(d.x===l.x&&d.y===l.y))return;q.push(d);}
function free(x,y,tail){if(x<0||y<0||x>=CO||y>=RO)return false;for(var i=0;i<s.length-(tail?1:0);i++)if(s[i].x===x&&s[i].y===y)return false;return true;}
function place(){var e=[];for(var y=0;y<RO;y++)for(var x=0;x<CO;x++)if(free(x,y))e.push([x,y]);if(!e.length)return;var p=E.pick(e);food={x:p[0],y:p[1],k:Math.random()<.12?2:E.ri(0,1)};}
function step(){
 if(q.length)dir=q.shift();
 var nx=s[0].x+dir.x,ny=s[0].y+dir.y;
 if(!free(nx,ny,grow===0)){E.burst(s[0].x*CS+CS/2,OY+s[0].y*CS+CS/2,"#ff9f1c",18);E.shake(.3);E.over();return false;}
 s.unshift({x:nx,y:ny});if(grow>0)grow--;else s.pop();
 if(nx===food.x&&ny===food.y){var v=food.k===2?3:1;E.add(v);grow+=v;eaten++;if(v>1)E.addCoins(1);
  E.burst(nx*CS+CS/2,OY+ny*CS+CS/2,food.k===2?"#ffd54a":"#ff4d4d",10,.6);E.beep(500+eaten*8,.1,"sine",.18,1.6);place();}
 return true;
}
})();
