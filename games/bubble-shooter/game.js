(function(){
var W=400,H=700,R=19,D=38,RH=32.91,X0=10,TOP=58,DEAD=540,SX=200,SY=598,SPD=950;
var C=[["#ff5d6c","#c9184a"],["#ffd23f","#e09a00"],["#4cc9f0","#1f6fc1"],["#7ae582","#25a244"],["#c77dff","#7b2cbf"],["#ff9f45","#e0601a"]];
var g,shift,cur,nxt,ball,ang,aiming,keys,skipDown,shots,per,added,ncol,anim,pops,falls,bomb,t,overT,guide;
function tr2(r,e){return E.lang==="ru"?r:e;}
function odd(r){return (r+shift)%2===1;}
function rl(r){return odd(r)?9:10;}
function cxp(r,c){return X0+R+c*D+(odd(r)?R:0);}
function cyp(r){return TOP+R+r*RH;}
function get(r,c){return r>=0&&r<g.length&&c>=0&&c<rl(r)?g[r][c]:-1;}
function nb(r,c){var o=odd(r)?1:0;return [[r,c-1],[r,c+1],[r-1,c-1+o],[r-1,c+o],[r+1,c-1+o],[r+1,c+o]];}
function newRow(r,rnd){var a=[];for(var c=0;c<rl(r);c++){var v=E.ri(0,ncol-1);
 if(rnd&&c>0&&Math.random()<.35)v=a[c-1];a.push(v);}return a;}
function count(){var n=0;for(var r=0;r<g.length;r++)for(var c=0;c<g[r].length;c++)if(g[r][c]>=0)n++;return n;}
function present(){var s=[];for(var r=0;r<g.length;r++)for(var c=0;c<g[r].length;c++){var v=g[r][c];if(v>=0&&s.indexOf(v)<0)s.push(v);}return s;}
function rndColor(){var s=present();return s.length?E.pick(s):E.ri(0,ncol-1);}
function trim(){while(g.length&&g[g.length-1].every(function(v){return v<0;}))g.pop();}
function addRow(){
 shift^=1;var row=newRow(0,true);
 for(var c=0;c<row.length;c++){var up=get(0,c);if(up>=0&&Math.random()<.3)row[c]=up;}
 g.unshift(row);added++;anim=RH;
 if(added%6===0&&per>3)per--;
 if(added%10===0&&ncol<6)ncol++;
 E.beep(220,.15,"triangle",.12,.8);
}
function lowest(){for(var r=g.length-1;r>=0;r--)for(var c=0;c<g[r].length;c++)if(g[r][c]>=0)return r;return -1;}
function danger(){var r=lowest();return r>=0&&cyp(r)+R>DEAD;}
function hit(x,y,lim){
 if(y<=TOP+R)return true;
 var r0=Math.round((y-TOP-R)/RH);
 for(var r=Math.max(0,r0-1);r<=Math.min(g.length-1,r0+1);r++)for(var c=0;c<g[r].length;c++)
  if(g[r][c]>=0&&E.dist(x,y,cxp(r,c),cyp(r))<lim)return true;
 return false;
}
function snap(x,y){
 var best=null,bd=1e9,r0=Math.round((y-TOP-R)/RH);
 for(var pass=0;pass<2&&!best;pass++)
 for(var r=Math.max(0,r0-1-pass*2);r<=r0+1+pass*2;r++){
  for(var c=0;c<rl(r);c++){if(get(r,c)>=0)continue;
   var ok=r===0;if(!ok){var n=nb(r,c);for(var k=0;k<6;k++)if(get(n[k][0],n[k][1])>=0)ok=true;}
   if(!ok)continue;var d=E.dist(x,y,cxp(r,c),cyp(r));if(d<bd){bd=d;best=[r,c];}}}
 if(!best)best=[0,Math.max(0,Math.min(9,Math.round((x-X0-R)/D)))];
 while(g.length<=best[0])g.push(newRowEmpty(g.length));
 return best;
}
function newRowEmpty(r){var a=[];for(var c=0;c<rl(r);c++)a.push(-1);return a;}
function remove(r,c,fall){var x=cxp(r,c),y=cyp(r),v=g[r][c];g[r][c]=-1;
 if(fall)falls.push({x:x,y:y,vx:E.rnd(-60,60),vy:E.rnd(-120,0),c:v});
 else{pops.push({x:x,y:y,c:v,t:.25});E.burst(x,y,C[v][0],5,.6);}}
function dropFloat(){
 var seen={},st=[],r,c,n=0;
 for(c=0;c<rl(0)&&g.length;c++)if(g[0][c]>=0){seen[0+","+c]=1;st.push([0,c]);}
 while(st.length){var p=st.pop(),q=nb(p[0],p[1]);for(var k=0;k<6;k++){var a=q[k];
  if(get(a[0],a[1])>=0&&!seen[a[0]+","+a[1]]){seen[a[0]+","+a[1]]=1;st.push(a);}}}
 for(r=0;r<g.length;r++)for(c=0;c<g[r].length;c++)if(g[r][c]>=0&&!seen[r+","+c]){remove(r,c,true);n++;}
 return n;
}
function place(r,c,v,isBomb){
 var pts=0,n=0,k;
 if(isBomb){
  var bx=cxp(r,c),by=cyp(r);
  for(var rr=0;rr<g.length;rr++)for(var cc=0;cc<g[rr].length;cc++)
   if(g[rr][cc]>=0&&E.dist(bx,by,cxp(rr,cc),cyp(rr))<D*2.3){remove(rr,cc,false);n++;}
  E.shake(.35);E.beep(90,.5,"sawtooth",.22,.4);E.burst(bx,by,"#ffb300",24,1.3);pts=n*10;
 } else {
  g[r][c]=v;
  var seen={},st=[[r,c]],grp=[];seen[r+","+c]=1;
  while(st.length){var p=st.pop();grp.push(p);var q=nb(p[0],p[1]);for(k=0;k<6;k++){var a=q[k];
   if(get(a[0],a[1])===v&&!seen[a[0]+","+a[1]]){seen[a[0]+","+a[1]]=1;st.push(a);}}}
  if(grp.length>=3){for(k=0;k<grp.length;k++)remove(grp[k][0],grp[k][1],false);n=grp.length;pts=n*10;
   E.beep(520+Math.min(n,8)*50,.14,"triangle",.18,1.6);}
  else E.beep(330,.06,"sine",.12,1.2);
 }
 if(n){var f=dropFloat();if(f){pts+=f*20;E.beep(700,.2,"sine",.15,2);if(f>=5)E.toast(tr2("Обвал! +","Avalanche! +")+f*20);}}
 if(pts)E.add(pts);
 trim();
 if(!count()){E.add(100);E.addCoins(3);E.toast(tr2("Чисто! +100","Clear! +100"));E.beep(880,.4,"sine",.2,2);
  for(k=0;k<5;k++)addRow();}
 else if(!n){shots--;if(shots<=0){shots=per;addRow();}}
 else {shots--;if(shots<=0){shots=per;addRow();}}
 if(danger()){overT=.5;}
}
function shoot(){
 if(ball||overT>0||E.state!=="play")return;
 ball={x:SX,y:SY,vx:Math.cos(ang)*SPD,vy:-Math.sin(ang)*SPD,c:cur,b:bomb};
 bomb=false;cur=nxt;nxt=rndColor();
 E.beep(440,.07,"triangle",.12,1.6);
}
function setAim(x,y){
 var dy=SY-y,dx=x-SX;if(dy<8)dy=8;
 ang=E.clamp(Math.atan2(dy,dx),.13,Math.PI-.13);
}
function calcGuide(){
 var pts=[],x=SX,y=SY,vx=Math.cos(ang)*6,vy=-Math.sin(ang)*6,dd=0;
 for(var i=0;i<260;i++){x+=vx;y+=vy;dd+=6;
  if(x<X0+R){x=X0+R;vx=-vx;}if(x>W-X0-R){x=W-X0-R;vx=-vx;}
  if(dd%18===0)pts.push([x,y]);
  if(hit(x,y,D-4))break;}
 guide=pts;
}
E.game({id:"bubble-shooter",w:W,h:H,coinDiv:50,
 title:{ru:"Пузырьковый залп",en:"Bubble Volley"},
 desc:{ru:"Тяни пальцем или мышкой, чтобы прицелиться, и отпусти — пузырь полетит. Собирай 3 и больше одного цвета, чтобы лопнуть их. Пузыри опускаются — не дай им дойти до черты! Тап по запасному пузырю меняет его местами.",en:"Drag to aim and release to shoot. Match 3 or more of one color to pop them. Bubbles keep coming down — don't let them reach the line! Tap the spare bubble to swap it."},
 buttons:[{label:{ru:"Бомба",en:"Bomb"},ad:true,use:function(){bomb=true;E.beep(200,.3,"square",.12,2);}}],
 init:function(){E.G.reset();},
 reset:function(){
  g=[];shift=0;ncol=4;per=7;added=0;shots=per;anim=0;pops=[];falls=[];bomb=false;ball=null;aiming=false;keys={};skipDown=false;t=0;overT=0;guide=[];
  for(var r=0;r<6;r++){var row=newRow(r,true);if(r>0)for(var c=0;c<row.length;c++){var u=get(r-1,c);if(u>=0&&Math.random()<.3)row[c]=u;}g.push(row);}
  ang=Math.PI/2;cur=rndColor();nxt=rndColor();
 },
 cont:function(){
  ball=null;overT=0;anim=0;
  var n=Math.min(g.length-1,5);for(var k=0;k<n;k++){var r=g.length-1;for(var c=0;c<g[r].length;c++)if(g[r][c]>=0)remove(r,c,true);g.pop();}
  trim();shots=per;if(!count())for(k=0;k<4;k++)addRow();
  cur=rndColor();nxt=rndColor();
 },
 onDown:function(x,y){
  if(skipDown){skipDown=false;return;}
  if(E.dist(x,y,70,622)<34){var s=cur;cur=nxt;nxt=s;E.beep(600,.06,"sine",.1,1.3);aiming=false;return;}
  aiming=true;setAim(x,y);
 },
 onMove:function(x,y,down){if(down&&!aiming)return;if(down||y<SY-20)setAim(x,y);},
 onUp:function(x,y){if(!aiming)return;aiming=false;setAim(x,y);shoot();},
 onKey:function(k){keys[k]=1;
  if(k==="Space"||k==="Enter"||k==="ArrowUp"||k==="KeyW"){skipDown=k==="Space"||k==="Enter";shoot();}
  if(k==="ArrowDown"||k==="KeyS"||k==="ShiftLeft"){var s=cur;cur=nxt;nxt=s;}},
 onKeyUp:function(k){keys[k]=0;},
 update:function(dt){
  t+=dt;
  var kv=(keys.ArrowLeft||keys.KeyA?1:0)-(keys.ArrowRight||keys.KeyD?1:0);
  if(kv)ang=E.clamp(ang+kv*1.8*dt,.13,Math.PI-.13);
  if(anim>0)anim=Math.max(0,anim-RH*5*dt);
  for(var i=pops.length-1;i>=0;i--){pops[i].t-=dt;if(pops[i].t<=0)pops.splice(i,1);}
  for(i=falls.length-1;i>=0;i--){var f=falls[i];f.vy+=1400*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.y>H+30)falls.splice(i,1);}
  if(overT>0){overT-=dt;if(overT<=0){if(danger()){E.shake(.3);E.over();}}return;}
  if(ball){
   var steps=Math.ceil(SPD*dt/6);
   for(var s=0;s<steps;s++){
    ball.x+=ball.vx*dt/steps;ball.y+=ball.vy*dt/steps;
    if(ball.x<X0+R){ball.x=X0+R;ball.vx=Math.abs(ball.vx);E.beep(800,.03,"sine",.06);}
    if(ball.x>W-X0-R){ball.x=W-X0-R;ball.vx=-Math.abs(ball.vx);E.beep(800,.03,"sine",.06);}
    if(hit(ball.x,ball.y,D-6)){var p=snap(ball.x,ball.y),b=ball;ball=null;place(p[0],p[1],b.c,b.b);break;}
   }
  }
 },
 draw:function(cx){
  var bg=cx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#6a4cff");bg.addColorStop(.6,"#a35cff");bg.addColorStop(1,"#ff8ac2");
  cx.fillStyle=bg;cx.fillRect(0,0,W,H);
  for(var k=0;k<14;k++)E.circle((k*97+t*8)%460-30,(k*151+t*(6+k%4*3))%H,6+k%4*7,"rgba(255,255,255,.12)");
  cx.fillStyle="rgba(255,255,255,.12)";cx.fillRect(0,TOP-4,W,DEAD-TOP+4);
  var lowR=lowest(),warn=lowR>=0&&cyp(lowR)+R>DEAD-RH*2;
  cx.strokeStyle=warn?"rgba(255,60,90,"+(.6+.4*Math.sin(t*10))+")":"rgba(255,255,255,.6)";cx.lineWidth=3;cx.setLineDash([10,8]);
  cx.beginPath();cx.moveTo(0,DEAD);cx.lineTo(W,DEAD);cx.stroke();cx.setLineDash([]);
  for(var r=0;r<g.length;r++)for(var c=0;c<g[r].length;c++){var v=g[r][c];if(v<0)continue;
   bub(cx,cxp(r,c),cyp(r)-anim,R-1,v);}
  for(k=0;k<pops.length;k++){var p=pops[k],a=p.t/.25;cx.globalAlpha=a;bub(cx,p.x,p.y,(R-1)*(1.5-a*.5),p.c);cx.globalAlpha=1;}
  for(k=0;k<falls.length;k++)bub(cx,falls[k].x,falls[k].y,R-1,falls[k].c);
  // aim guide
  if(!ball&&overT<=0&&E.state==="play"){calcGuide();
   for(k=0;k<guide.length;k++){var q=guide[k];E.circle(q[0],q[1],4-k*.05>1.5?4-k*.05:1.5,"rgba(255,255,255,"+Math.max(.2,.9-k*.025)+")");}}
  if(ball){if(ball.b)bombDraw(cx,ball.x,ball.y,R-1);else bub(cx,ball.x,ball.y,R-1,ball.c);}
  // shooter
  cx.fillStyle="rgba(0,0,0,.15)";cx.beginPath();cx.ellipse(SX,SY+38,52,10,0,0,6.2832);cx.fill();
  cx.save();cx.translate(SX,SY);cx.rotate(Math.PI/2-ang);
  var tg=cx.createLinearGradient(-12,0,12,0);tg.addColorStop(0,"#5a189a");tg.addColorStop(.5,"#9d4edd");tg.addColorStop(1,"#5a189a");
  cx.fillStyle=tg;E.rr(-13,-44,26,40,8);cx.fill();cx.restore();
  E.ball(SX,SY+14,30,"#ffcf5a","#f08a00");E.face(SX,SY+20,22);
  if(!ball){var lx=SX+Math.cos(ang)*26,ly=SY-Math.sin(ang)*26;if(bomb)bombDraw(cx,lx,ly,R-1);else bub(cx,lx,ly,R-1,cur);}
  // spare
  cx.fillStyle="rgba(255,255,255,.25)";cx.beginPath();cx.arc(70,622,26,0,6.2832);cx.fill();
  bub(cx,70,622,15,nxt);
  E.text(tr2("Смена","Swap"),70,656,12,"rgba(255,255,255,.85)");
  // shots until next row
  E.text(tr2("Новый ряд","New row"),330,598,13,"#fff");
  for(k=0;k<per;k++)E.circle(330+(k-(per-1)/2)*13,620,5,k<shots?"#ffd54a":"rgba(255,255,255,.3)");
  if(bomb&&!ball)E.text(tr2("Бомба заряжена!","Bomb loaded!"),SX,SY-62,16,"#ffd54a");
 }
});
function bub(cx,x,y,r,v){var c=C[v]||C[0];E.ball(x,y,r,c[0],c[1]);
 cx.strokeStyle="rgba(0,0,0,.12)";cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.stroke();
 E.circle(x-r*.38,y-r*.42,r*.2,"rgba(255,255,255,.85)");}
function bombDraw(cx,x,y,r){E.ball(x,y,r,"#555","#111");
 cx.strokeStyle="#c08040";cx.lineWidth=3;cx.beginPath();cx.moveTo(x+r*.5,y-r*.7);cx.quadraticCurveTo(x+r,y-r*1.4,x+r*1.2,y-r*1.2);cx.stroke();
 E.circle(x+r*1.2,y-r*1.2,4+2*Math.sin(t*20),"#ffd54a");E.circle(x-r*.35,y-r*.4,r*.2,"rgba(255,255,255,.6)");}
})();
