(function(){
var W=400,H=700,NC=7,NR=8,CS=52,X0=18,Y0=150,NT=5;
var g,sel,down,swap,phase,timer,chain,moves,lvl,lscore,target,queue,t,cleared;
var C=[["#ff5d8f","#c9184a"],["#ffd23f","#e09a00"],["#4cc9f0","#1f78c1"],["#7ae582","#25a244"],["#c77dff","#7b2cbf"],["#ff9f45","#e0601a"]];
function tr2(r,e){return E.lang==="ru"?r:e;}
function at(c,r){return c>=0&&c<NC&&r>=0&&r<NR?g[c][r]:null;}
function ty(c,r){var o=at(c,r);return o?o.t:-1;}
function findM(){
 var m=[],c,r,k;
 for(r=0;r<NR;r++)for(c=0;c<NC;c++){m[c]=m[c]||[];
  var v=ty(c,r);if(v<0)continue;
  if(ty(c+1,r)===v&&ty(c+2,r)===v)for(k=0;k<3;k++){m[c+k]=m[c+k]||[];m[c+k][r]=1;}
  if(ty(c,r+1)===v&&ty(c,r+2)===v)for(k=0;k<3;k++)m[c][r+k]=1;}
 var n=0;for(c=0;c<NC;c++)for(r=0;r<NR;r++)if(m[c]&&m[c][r])n++;
 return n?m:null;
}
function sw(a,b){var x=g[a[0]][a[1]];g[a[0]][a[1]]=g[b[0]][b[1]];g[b[0]][b[1]]=x;}
function hasMove(){
 for(var c=0;c<NC;c++)for(var r=0;r<NR;r++){
  var d=[[1,0],[0,1]];for(var i=0;i<2;i++){var b=[c+d[i][0],r+d[i][1]];if(!at(b[0],b[1]))continue;
   sw([c,r],b);var m=findM();sw([c,r],b);if(m)return true;}}
 return false;
}
function fill(){
 for(var c=0;c<NC;c++){g[c]=[];for(var r=0;r<NR;r++){var v;
  do{v=E.ri(0,NT-1);}while((c>1&&g[c-1][r].t===v&&g[c-2][r].t===v)||(r>1&&g[c][r-1].t===v&&g[c][r-2].t===v));
  g[c][r]={t:v,oy:-(NR*CS)-(NR-r)*6,s:1};}}
}
function shuffle(){
 var a=[],c,r,n=0;for(c=0;c<NC;c++)for(r=0;r<NR;r++)a.push(g[c][r].t);
 do{for(var i=a.length-1;i>0;i--){var j=E.ri(0,i),x=a[i];a[i]=a[j];a[j]=x;}
  for(c=0;c<NC;c++)for(r=0;r<NR;r++)g[c][r].t=a[c*NR+r];n++;}while((findM()||!hasMove())&&n<60);
 if(findM()||!hasMove()){do fill();while(!hasMove());}
 E.beep(500,.2,"sine",.15,2);
}
function clearCells(m){
 var n=0;for(var c=0;c<NC;c++)for(var r=0;r<NR;r++)if(m[c]&&m[c][r]){g[c][r].s=.99;n++;
  E.burst(X0+c*CS+CS/2,Y0+r*CS+CS/2,C[g[c][r].t][0],4);}
 var p=n*10*chain;E.add(p);lscore+=p;cleared=m;phase="clear";timer=.22;
 E.beep(500+chain*120,.12,"triangle",.18,1.5);if(chain>2)E.toast(tr2("Каскад x","Cascade x")+chain);
}
function drop(){
 for(var c=0;c<NC;c++){var col=[];for(var r=NR-1;r>=0;r--)if(!(cleared[c]&&cleared[c][r]))col.push(g[c][r]);
  var miss=NR-col.length;
  for(r=NR-1;r>=0;r--){var i=NR-1-r;
   if(i<col.length)g[c][r]=col[i];
   else g[c][r]={t:E.ri(0,NT-1),oy:0,s:1,nw:miss};}}
 for(c=0;c<NC;c++)for(r=0;r<NR;r++){var q=g[c][r];if(q.py!==undefined)q.oy=(q.py-r)*CS;else if(q.nw)q.oy=-q.nw*CS-20;q.nw=0;delete q.py;}
 phase="fall";
}
function settle(){
 var m=findM();if(m){chain++;clearCells(m);return;}
 phase="idle";chain=1;
 if(lscore>=target){lvl++;moves=15+Math.min(lvl,5);lscore=0;target=1500+(lvl-1)*700;E.addCoins(3);E.toast(tr2("Уровень ","Level ")+lvl+"!");E.beep(660,.4,"sine",.2,2);}
 else if(moves<=0){E.over();return;}
 if(!hasMove()){E.toast(tr2("Нет ходов — перемешиваю","No moves — shuffling"));shuffle();}
}
function cellAt(x,y){var c=Math.floor((x-X0)/CS),r=Math.floor((y-Y0)/CS);return at(c,r)?[c,r]:null;}
function trySwap(a,b){
 if(phase!=="idle"||!a||!b||!at(b[0],b[1])||Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])!==1)return false;
 sel=null;swap={a:a,b:b,back:false};phase="swap";timer=.15;E.beep(420,.05,"triangle",.1);return true;
}
E.game({id:"match3",w:W,h:H,coinDiv:50,
 title:{ru:"Три в ряд: конфеты",en:"Candy Match"},
 desc:{ru:"Меняй соседние конфеты местами (свайпом или двумя тапами), собирай по 3 и больше в ряд. Неудачный обмен тоже тратит ход. Набери нужные очки, пока не кончились ходы!",en:"Swap neighboring candies (swipe or tap two), line up 3 or more. A failed swap also costs a move. Reach the target score before you run out of moves!"},
 buttons:[{label:{ru:"Перемешать",en:"Shuffle"},ad:true,use:function(){queue="shuffle";}},
  {label:{ru:"Бомба",en:"Bomb"},cost:30,use:function(){queue="bomb";}}],
 reset:function(){g=[];fill();while(!hasMove())fill();sel=null;down=null;swap=null;phase="fall";chain=1;lvl=1;moves=15;lscore=0;target=1500;queue=null;t=0;},
 cont:function(){moves+=5;phase="fall";},
 onDown:function(x,y){
  var p=cellAt(x,y);down=p;
  if(!p||phase!=="idle"){return;}
  if(sel&&trySwap(sel,p)){down=null;return;}
  sel=(sel&&sel[0]===p[0]&&sel[1]===p[1])?null:p;
 },
 onSwipe:function(d){
  var a=down;down=null;if(!a)return;
  var b=[a[0]+(d==="left"?-1:d==="right"?1:0),a[1]+(d==="up"?-1:d==="down"?1:0)];trySwap(a,b);
 },
 update:function(dt){
  t+=dt;var c,r,q,busy=false;
  for(c=0;c<NC;c++)for(r=0;r<NR;r++){q=g[c][r];if(q.oy<0){q.oy=Math.min(0,q.oy+1300*dt);busy=true;}}
  if(phase==="fall"){if(!busy)settle();return;}
  if(phase==="swap"){timer-=dt;if(timer<=0){
    if(swap.back){swap=null;phase="fall";}
    else{sw(swap.a,swap.b);var m=findM();if(m){moves--;swap=null;chain=1;clearCells(m);}else{moves--;sw(swap.a,swap.b);swap.back=true;timer=.15;E.beep(200,.1,"square",.08,.8);}}}
   return;}
  if(phase==="clear"){timer-=dt;for(c=0;c<NC;c++)for(r=0;r<NR;r++)if(cleared[c]&&cleared[c][r])g[c][r].s=Math.max(0,timer/.22);
   if(timer<=0){for(c=0;c<NC;c++)for(r=0;r<NR;r++)g[c][r].py=r;drop();}return;}
  if(phase==="idle"&&queue){var qq=queue;queue=null;
   if(qq==="shuffle"){sel=null;shuffle();}
   else{var bc=E.ri(1,NC-2),br=E.ri(1,NR-2),m2=[];for(c=bc-1;c<=bc+1;c++){m2[c]=[];for(r=br-1;r<=br+1;r++)m2[c][r]=1;}
    sel=null;chain=1;E.shake(.3);E.beep(120,.4,"sawtooth",.2,.5);clearCells(m2);}}
 },
 draw:function(cx){
  var bg=cx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#ffafcc");bg.addColorStop(1,"#bde0fe");cx.fillStyle=bg;cx.fillRect(0,0,W,H);
  for(var k=0;k<10;k++)E.circle((k*113+t*10)%460-30,(k*191)%H,10+k%3*8,"rgba(255,255,255,.3)");
  E.text(tr2("Уровень ","Level ")+lvl,24,82,18,"#5a189a","left");
  E.text(tr2("Ходы: ","Moves: ")+moves,W-24,82,18,"#5a189a","right");
  var p=Math.min(1,lscore/target);cx.fillStyle="rgba(255,255,255,.5)";E.rr(24,104,W-48,16,8);cx.fill();
  cx.fillStyle="#ff5d8f";E.rr(24,104,Math.max(16,(W-48)*p),16,8);cx.fill();
  E.text(lscore+" / "+target,W/2,113,12,"#fff");
  cx.fillStyle="rgba(255,255,255,.45)";E.rr(X0-6,Y0-6,NC*CS+12,NR*CS+12,16);cx.fill();
  cx.save();cx.beginPath();cx.rect(X0-6,Y0-6,NC*CS+12,NR*CS+12);cx.clip();
  for(var c=0;c<NC;c++)for(var r=0;r<NR;r++){var q=g[c][r],x=X0+c*CS+CS/2,y=Y0+r*CS+CS/2+q.oy;
   if(swap){var a=swap.a,b=swap.b,f=1-timer/.15;if(swap.back)f=1-f;
    if(a[0]===c&&a[1]===r){x+=(b[0]-a[0])*CS*f;y+=(b[1]-a[1])*CS*f;}
    else if(b[0]===c&&b[1]===r){x+=(a[0]-b[0])*CS*f;y+=(a[1]-b[1])*CS*f;}}
   if(sel&&sel[0]===c&&sel[1]===r){cx.fillStyle="rgba(255,255,255,.8)";E.rr(x-CS/2+2,y-CS/2+2,CS-4,CS-4,12);cx.fill();}
   candy(cx,x,y,19*q.s*(sel&&sel[0]===c&&sel[1]===r?1+.08*Math.sin(t*10):1),q.t);}
  cx.restore();
 }
});
function candy(cx,x,y,r,v){
 if(r<1)return;var c=C[v];
 if(v===0)E.ball(x,y,r,c[0],c[1]);
 else{var gr=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.2);gr.addColorStop(0,"#fff");gr.addColorStop(.3,c[0]);gr.addColorStop(1,c[1]);cx.fillStyle=gr;cx.beginPath();
  if(v===1){E.rr(x-r,y-r,r*2,r*2,r*.45);}
  else if(v===2){cx.moveTo(x,y-r*1.1);cx.lineTo(x+r*1.05,y);cx.lineTo(x,y+r*1.1);cx.lineTo(x-r*1.05,y);cx.closePath();}
  else if(v===3){cx.ellipse(x,y,r*1.1,r*.8,0,0,6.2832);}
  else if(v===4){for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.5:r*1.1;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}cx.closePath();}
  else{cx.moveTo(x,y+r);cx.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.6,y-r*1.4,x,y-r*.5);cx.bezierCurveTo(x+r*.6,y-r*1.4,x+r*1.6,y-r*.2,x,y+r);}
  cx.fill();}
 E.circle(x-r*.35,y-r*.4,r*.18,"rgba(255,255,255,.8)");
 if(r>12)E.face(x,y+r*.1,r*.7);
}
})();
