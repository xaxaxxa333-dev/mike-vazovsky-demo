(function(){
var W=400,H=700,BX=20,BY=150,BS=360;
var STG=[[3,3],[5,4],[7,4]],DIRS=[[1,0],[0,1],[1,1],[1,-1]];
var n,K,b,pop,phase,timer,result,winLine,stage,cur,kbd,hint,hintT,t,rn,last,ai;
function tr2(r,e){return E.lang==="ru"?r:e;}
function stageOf(s){return s<3?0:s<6?1:2;}
function newRound(same){
 if(!same)rn++;
 stage=stageOf(E.score);n=STG[stage][0];K=STG[stage][1];
 b=[];pop=[];for(var i=0;i<n*n;i++){b[i]=0;pop[i]=0;}
 winLine=null;result=-1;hint=-1;hintT=0;last=-1;cur=Math.floor(n*n/2);
 if(rn%2===1)phase="player";else{phase="ai";timer=.6;}
}
function lineAt(bd,i,p){
 var r=Math.floor(i/n),c=i%n;
 for(var d=0;d<4;d++){var dx=DIRS[d][0],dy=DIRS[d][1],ln=[i],k;
  for(k=1;k<K;k++){var rr=r+dy*k,cc=c+dx*k;if(rr<0||rr>=n||cc<0||cc>=n||bd[rr*n+cc]!==p)break;ln.push(rr*n+cc);}
  for(k=1;k<K;k++){rr=r-dy*k;cc=c-dx*k;if(rr<0||rr>=n||cc<0||cc>=n||bd[rr*n+cc]!==p)break;ln.unshift(rr*n+cc);}
  if(ln.length>=K)return ln;}
 return null;
}
function empties(){var e=[];for(var i=0;i<n*n;i++)if(!b[i])e.push(i);return e;}
/* negamax for 3x3: value for side p to move */
function nm(p,left){
 if(!left)return 0;var best=-99;
 for(var i=0;i<9;i++)if(!b[i]){b[i]=p;var v=lineAt(b,i,p)?left:-nm(3-p,left-1);b[i]=0;if(v>best)best=v;}
 return best;
}
function bestSmall(p){
 var e=empties(),best=-99,bs=[];
 for(var j=0;j<e.length;j++){var i=e[j];b[i]=p;var v=lineAt(b,i,p)?e.length:-nm(3-p,e.length-1);b[i]=0;
  if(v>best){best=v;bs=[i];}else if(v===best)bs.push(i);}
 return E.pick(bs);
}
var ATT=[1,12,140,1e6],DEF=[1,9,110,5e5];
function cellScore(i,p){
 var r=Math.floor(i/n),c=i%n,s=0,o=3-p;
 for(var d=0;d<4;d++){var dx=DIRS[d][0],dy=DIRS[d][1];
  for(var st=-(K-1);st<=0;st++){var mine=0,opp=0,ok=true;
   for(var k=0;k<K;k++){var rr=r+dy*(st+k),cc=c+dx*(st+k);
    if(rr<0||rr>=n||cc<0||cc>=n){ok=false;break;}
    var v=b[rr*n+cc];if(v===p)mine++;else if(v===o)opp++;}
   if(!ok)continue;
   if(!opp)s+=ATT[mine];if(!mine)s+=DEF[opp];}}
 var m=(n-1)/2;s+=(n-Math.abs(r-m)-Math.abs(c-m))*.3;
 return s;
}
function scored(p){var e=empties(),a=[];for(var j=0;j<e.length;j++)a.push({i:e[j],s:cellScore(e[j],p)+Math.random()*.5});a.sort(function(x,y){return y.s-x.s;});return a;}
function bestMove(p,smart){
 var e=empties();if(!e.length)return -1;
 if(n===3){
  if(!smart&&Math.random()<Math.max(.12,.3-.06*E.score)){
   /* a "mistake": random move, but still grab an immediate win */
   for(var j=0;j<e.length;j++){b[e[j]]=p;var w=lineAt(b,e[j],p);b[e[j]]=0;if(w)return e[j];}
   return E.pick(e);}
  return bestSmall(p);}
 var a=scored(p);
 if(!smart&&a.length>2&&a[0].s<4e5&&Math.random()<(stage===1?.18:.12))return a[E.ri(0,Math.min(2,a.length-1))].i;
 return a[0].i;
}
function cen(i){var cs=BS/n;return[BX+(i%n)*cs+cs/2,BY+Math.floor(i/n)*cs+cs/2];}
function at(x,y){var cs=BS/n,c=Math.floor((x-BX)/cs),r=Math.floor((y-BY)/cs);return(x>=BX&&y>=BY&&c>=0&&c<n&&r>=0&&r<n)?r*n+c:-1;}
function place(i,p){
 b[i]=p;pop[i]=.01;last=i;hint=-1;hintT=0;var q=cen(i);
 E.beep(p===1?620:420,.09,"triangle",.15,1.3);
 var w=lineAt(b,i,p);
 if(w){winLine=w;result=p;phase="end";timer=1.4;
  if(p===1){E.add(1);E.addCoins(stage);E.burst(q[0],q[1],"#ffd54a",26);E.beep(784,.35,"sine",.2,2);E.toast(tr2("Победа!","You win!"));}
  else{E.shake(.3);E.beep(180,.4,"sawtooth",.15,.6);}
  return;}
 if(!empties().length){result=0;phase="end";timer=1.2;E.toast(tr2("Ничья — ещё раз!","Draw — again!"));E.beep(330,.2,"square",.1,1);return;}
 if(p===1){phase="ai";timer=.45+Math.random()*.3;}else phase="player";
}
function drawX(x,y,r,a){var cx=E.cx;cx.save();cx.translate(x,y);cx.scale(a,a);cx.lineCap="round";
 cx.strokeStyle="rgba(150,20,50,.35)";cx.lineWidth=r*.42;cx.beginPath();cx.moveTo(-r,-r+3);cx.lineTo(r,r+3);cx.moveTo(r,-r+3);cx.lineTo(-r,r+3);cx.stroke();
 cx.strokeStyle="#ff4d6d";cx.lineWidth=r*.38;cx.beginPath();cx.moveTo(-r,-r);cx.lineTo(r,r);cx.moveTo(r,-r);cx.lineTo(-r,r);cx.stroke();
 cx.strokeStyle="rgba(255,255,255,.45)";cx.lineWidth=r*.1;cx.beginPath();cx.moveTo(-r*.8,-r*.9);cx.lineTo(-r*.3,-r*.4);cx.stroke();cx.restore();}
function drawO(x,y,r,a){var cx=E.cx;cx.save();cx.translate(x,y);cx.scale(a,a);
 cx.lineWidth=r*.4;cx.strokeStyle="rgba(20,60,150,.35)";cx.beginPath();cx.arc(0,3,r,0,6.2832);cx.stroke();
 cx.strokeStyle="#3a86ff";cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.stroke();
 cx.strokeStyle="rgba(255,255,255,.5)";cx.lineWidth=r*.1;cx.beginPath();cx.arc(0,0,r,3.6,4.4);cx.stroke();cx.restore();}
E.game({id:"tic-tac-toe",w:W,h:H,coinDiv:1,
 title:{ru:"Крестики-нолики: Дуэль умов",en:"Tic-Tac-Toe: Mind Duel"},
 desc:{ru:"Обыграй хитрого робота! Сначала поле 3×3, потом 5×5 и 7×7 — там нужно собрать 4 в ряд. Ничья — переигровка, поражение — конец игры.",en:"Beat the clever robot! Start on 3×3, then 5×5 and 7×7 where you need 4 in a row. A draw is replayed, a loss ends the game."},
 scoreLabel:{ru:"Победы",en:"Wins"},
 buttons:[{label:{ru:"Подсказка",en:"Hint"},ad:true,use:function(){
  if(phase!=="player")return;var m=bestMove(1,true);if(m>=0){hint=m;hintT=4;cur=m;}}}],
 init:function(){E.G.reset();},
 reset:function(){rn=0;t=0;kbd=false;newRound();},
 cont:function(){newRound(true);},
 onUp:function(x,y){
  if(Math.abs(x-E.pointer.sx)+Math.abs(y-E.pointer.sy)>30)return;
  kbd=false;var i=at(x,y);if(phase==="player"&&i>=0&&!b[i])place(i,1);},
 onKey:function(c){var r=Math.floor(cur/n),k=cur%n;
  if(c==="ArrowLeft"||c==="KeyA")k=Math.max(0,k-1);if(c==="ArrowRight"||c==="KeyD")k=Math.min(n-1,k+1);
  if(c==="ArrowUp"||c==="KeyW")r=Math.max(0,r-1);if(c==="ArrowDown"||c==="KeyS")r=Math.min(n-1,r+1);
  cur=r*n+k;kbd=true;
  if((c==="Space"||c==="Enter")&&phase==="player"&&!b[cur])place(cur,1);},
 update:function(dt){
  t+=dt;for(var i=0;i<pop.length;i++)if(pop[i]>0&&pop[i]<1)pop[i]=Math.min(1,pop[i]+dt*6);
  if(hintT>0){hintT-=dt;if(hintT<=0)hint=-1;}
  if(phase==="ai"){timer-=dt;if(timer<=0){var m=bestMove(2,false);if(m>=0)place(m,2);}}
  else if(phase==="end"){timer-=dt;if(timer<=0){
   if(result===2){E.over();return;}
   var old=stage;newRound();
   if(stage!==old)E.toast(tr2("Новое поле ","New board ")+n+"×"+n+"!");}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffafcc");g.addColorStop(1,"#a2d2ff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<12;k++)E.circle((k*97+t*10)%460-30,(k*157)%H,8+k%4*4,"rgba(255,255,255,.18)");
  E.text(tr2("Поле ","Board ")+n+"×"+n+" · "+K+tr2(" в ряд"," in a row"),W/2,92,22,"#3d2c8d");
  drawX(W/2-70,125,8,1);E.text(tr2("ты","you"),W/2-52,125,16,"#3d2c8d","left",700);
  drawO(W/2+30,125,8,1);E.text(tr2("робот","robot"),W/2+48,125,16,"#3d2c8d","left",700);
  var cs=BS/n;
  cx.fillStyle="rgba(61,44,141,.25)";E.rr(BX-6,BY-2,BS+12,BS+12,22);cx.fill();
  cx.fillStyle="#fffaf0";E.rr(BX-6,BY-6,BS+12,BS+12,22);cx.fill();
  for(var i=0;i<n*n;i++){var q=cen(i),x=q[0]-cs/2,y=q[1]-cs/2;
   cx.fillStyle=(Math.floor(i/n)+i%n)%2?"#ffe8f0":"#e8f3ff";E.rr(x+2,y+2,cs-4,cs-4,Math.min(12,cs*.2));cx.fill();
   if(i===hint&&hintT>0){cx.fillStyle="rgba(126,240,160,"+(.5+Math.sin(t*8)*.3)+")";E.rr(x+2,y+2,cs-4,cs-4,Math.min(12,cs*.2));cx.fill();cx.globalAlpha=.45;drawX(q[0],q[1],cs*.26,1);cx.globalAlpha=1;}
   if(winLine&&winLine.indexOf(i)>=0){cx.fillStyle=result===1?"rgba(255,213,74,.8)":"rgba(255,90,90,.45)";E.rr(x+2,y+2,cs-4,cs-4,Math.min(12,cs*.2));cx.fill();}
   var a=pop[i]>=1?1:pop[i]+Math.sin(pop[i]*Math.PI)*.25;
   if(b[i]===1)drawX(q[0],q[1],cs*.26,a);else if(b[i]===2)drawO(q[0],q[1],cs*.28,a);
   if(i===last&&b[i]===2&&phase==="player")E.circle(q[0]+cs*.36,q[1]-cs*.36,Math.max(3,cs*.06),"#3a86ff");
   if(kbd&&i===cur&&phase==="player"){cx.strokeStyle="#ff006e";cx.lineWidth=3;E.rr(x+2,y+2,cs-4,cs-4,Math.min(12,cs*.2));cx.stroke();}}
  if(winLine){var p1=cen(winLine[0]),p2=cen(winLine[winLine.length-1]);cx.lineCap="round";
   cx.strokeStyle=result===1?"rgba(255,160,0,.85)":"rgba(220,30,60,.75)";cx.lineWidth=Math.max(6,cs*.12);
   cx.beginPath();cx.moveTo(p1[0],p1[1]);cx.lineTo(p2[0],p2[1]);cx.stroke();}
  /* robot + speech bubble */
  var mood=result===1?"sad":"",by=572;
  cx.fillStyle="#fff";E.rr(24,by-28,272,56,20);cx.fill();
  cx.beginPath();cx.moveTo(290,by-10);cx.lineTo(318,by);cx.lineTo(290,by+10);cx.fill();
  var msg=phase==="player"?tr2("Твой ход!","Your move!"):phase==="ai"?tr2("Хм, думаю...","Hmm, thinking..."):result===1?tr2("Ты победил!","You won!"):result===2?tr2("Я победил!","I won!"):tr2("Ничья!","Draw!");
  E.text(msg,160,by+1,22,phase==="player"?"#e0307a":"#3d2c8d");
  var rx=352,ry=by+(phase==="ai"?Math.sin(t*10)*3:0);
  cx.strokeStyle="#3d2c8d";cx.lineWidth=3;cx.beginPath();cx.moveTo(rx,ry-30);cx.lineTo(rx,ry-42);cx.stroke();E.circle(rx,ry-44,5,"#ff4d6d");
  E.ball(rx,ry,30,"#8ecae6","#3a86ff");E.face(rx,ry+2,28,mood);
  var left=stage===0?3-E.score:stage===1?6-E.score:0;
  E.text(stage<2?tr2("Побед до поля "+STG[stage+1][0]+"×"+STG[stage+1][0]+": "+left,"Wins to "+STG[stage+1][0]+"×"+STG[stage+1][0]+" board: "+left):tr2("Самое большое поле!","The biggest board!"),W/2,626,17,"#3d2c8d",0,700);
 }
});
})();
