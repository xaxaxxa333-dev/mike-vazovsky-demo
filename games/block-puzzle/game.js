(function(){
var W=400,H=700,N=10,CS=34,X0=30,Y0=92,TY=548,SW=W/3,TS=.55,LIFT=70;
var C=[["#ff5d6c","#c9184a"],["#ffd23f","#e09a00"],["#4cc9f0","#1f6fc1"],["#7ae582","#25a244"],["#c77dff","#7b2cbf"],["#ff9f45","#e0601a"],["#ff7eb6","#d6336c"]];
var SH=[
 [[0,0]],
 [[0,0],[1,0]],[[0,0],[0,1]],
 [[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],
 [[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],
 [[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[0,1],[0,2],[0,3],[0,4]],
 [[0,0],[1,0],[0,1],[1,1]],
 [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],
 [[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],
 [[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[2,1],[2,2]],[[0,0],[0,1],[0,2],[1,2],[2,2]],[[2,0],[2,1],[0,2],[1,2],[2,2]],
 [[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[1,1],[1,2]],[[2,0],[0,1],[1,1],[2,1]],
 [[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1]],
 [[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]]
];
var WT=[3,4,4,4,4,3,3,2,2,4,1.5,2,2,2,2,1.5,1.5,1.5,1.5,1.5,1.5,1.5,1.5,2,2,1.5,1.5];
var b,pcs,drag,ghost,fx,t,overT,streak,kb,skipDown,pulse;
function tr2(r,e){return E.lang==="ru"?r:e;}
function rndShape(){var s=0,i;for(i=0;i<WT.length;i++)s+=WT[i];var x=Math.random()*s;for(i=0;i<WT.length;i++){x-=WT[i];if(x<=0)return SH[i];}return SH[0];}
function mkPiece(sh){var w=0,h=0;sh.forEach(function(p){w=Math.max(w,p[0]+1);h=Math.max(h,p[1]+1);});return{s:sh,w:w,h:h,c:E.ri(0,C.length-1)};}
function deal(){pcs=[mkPiece(rndShape()),mkPiece(rndShape()),mkPiece(rndShape())];pulse=.3;}
function fits(p,gx,gy){for(var i=0;i<p.s.length;i++){var x=gx+p.s[i][0],y=gy+p.s[i][1];if(x<0||y<0||x>=N||y>=N||b[y][x]>=0)return false;}return true;}
function canPlace(p){for(var y=0;y<=N-p.h;y++)for(var x=0;x<=N-p.w;x++)if(fits(p,x,y))return true;return false;}
function anyFits(){for(var i=0;i<3;i++)if(pcs[i]&&canPlace(pcs[i]))return true;return false;}
function lines(p,gx,gy){
 var tmp=b.map(function(r){return r.slice();}),rs=[],cs=[],x,y;
 if(p)p.s.forEach(function(q){tmp[gy+q[1]][gx+q[0]]=1;});
 for(y=0;y<N;y++){var f=true;for(x=0;x<N;x++)if(tmp[y][x]<0)f=false;if(f)rs.push(y);}
 for(x=0;x<N;x++){f=true;for(y=0;y<N;y++)if(tmp[y][x]<0)f=false;if(f)cs.push(x);}
 return{r:rs,c:cs};
}
function clearCell(x,y,d){var v=b[y][x];if(v<0)return;b[y][x]=-1;fx.push({x:X0+x*CS+CS/2,y:Y0+y*CS+CS/2,c:v,t:.35+d});}
function place(i,gx,gy){
 var p=pcs[i],k;if(!p||!fits(p,gx,gy))return false;
 p.s.forEach(function(q){b[gy+q[1]][gx+q[0]]=p.c;});
 pcs[i]=null;var L=lines(null),n=L.r.length+L.c.length,pts=p.s.length;
 L.r.forEach(function(y){for(var x=0;x<N;x++)clearCell(x,y,x*.02);});
 L.c.forEach(function(x){for(var y=0;y<N;y++)clearCell(x,y,y*.02);});
 if(n){streak++;var add=10*n*n*Math.min(streak,5);pts+=add;
  E.beep(520+n*90,.2,"triangle",.2,1.8);E.shake(.12+n*.05);
  if(n>=2)E.toast((E.lang==="ru"?"Комбо ×":"Combo ×")+n+"!");else if(streak>=2)E.toast((E.lang==="ru"?"Серия ×":"Streak ×")+Math.min(streak,5));
  var empty=true;for(var y=0;y<N;y++)for(var x=0;x<N;x++)if(b[y][x]>=0)empty=false;
  if(empty){pts+=300;E.addCoins(5);E.toast(tr2("Поле чистое! +300","Board clear! +300"));}
 } else {streak=0;E.beep(300,.06,"sine",.12,1.3);}
 E.add(pts);
 if(!pcs[0]&&!pcs[1]&&!pcs[2])deal();
 if(!anyFits())overT=.8;
 return true;
}
function slotX(i){return SW*i+SW/2;}
function inBoard(x,y){return x>=X0&&x<X0+N*CS&&y>=Y0&&y<Y0+N*CS;}
function gridPos(p,px,py){
 var lx=px-p.w*CS/2,ly=py-LIFT-p.h*CS/2;
 return[Math.round((lx-X0)/CS),Math.round((ly-Y0)/CS)];
}
function cell(cx,x,y,s,v,a){
 var c=C[v];cx.globalAlpha=a==null?1:a;
 var gr=cx.createLinearGradient(x,y,x,y+s);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);
 cx.fillStyle=gr;E.rr(x+1,y+1,s-2,s-2,s*.22);cx.fill();
 cx.fillStyle="rgba(255,255,255,.45)";E.rr(x+s*.18,y+s*.12,s*.64,s*.18,s*.09);cx.fill();
 cx.fillStyle="rgba(0,0,0,.12)";E.rr(x+s*.12,y+s*.78,s*.76,s*.1,s*.05);cx.fill();
 cx.globalAlpha=1;
}
function drawPiece(cx,p,x,y,s,a){for(var i=0;i<p.s.length;i++)cell(cx,x+p.s[i][0]*s,y+p.s[i][1]*s,s,p.c,a);}
function updGhost(){
 ghost=null;if(!drag)return;var p=pcs[drag.i];if(!p)return;
 var gp=gridPos(p,drag.x,drag.y);if(fits(p,gp[0],gp[1]))ghost={x:gp[0],y:gp[1],L:lines(p,gp[0],gp[1])};
}
function kbGhost(){
 if(!kb||!pcs[kb.i]){ghost=null;return;}var p=pcs[kb.i];
 kb.x=E.clamp(kb.x,0,N-p.w);kb.y=E.clamp(kb.y,0,N-p.h);
 ghost={x:kb.x,y:kb.y,L:fits(p,kb.x,kb.y)?lines(p,kb.x,kb.y):{r:[],c:[]},bad:!fits(p,kb.x,kb.y),kb:true};
}
E.game({id:"block-puzzle",w:W,h:H,coinDiv:40,
 title:{ru:"Блокомания 10×10",en:"Blockmania 10x10"},
 desc:{ru:"Перетаскивай фигуры на поле 10×10. Заполни целый ряд или столбец — и он исчезнет! Чем больше линий сразу, тем больше очков. Игра окончена, когда ни одна фигура не помещается.",en:"Drag the pieces onto the 10×10 board. Fill a whole row or column to clear it! More lines at once give more points. The game ends when no piece fits."},
 buttons:[{label:{ru:"Обновить фигуры",en:"New pieces"},ad:true,use:function(){drag=null;ghost=null;kb=null;deal();overT=anyFits()?0:.8;E.beep(600,.2,"sine",.15,2);}}],
 init:function(){E.G.reset();},
 reset:function(){
  b=[];for(var y=0;y<N;y++){b.push([]);for(var x=0;x<N;x++)b[y].push(-1);}
  fx=[];t=0;overT=0;streak=0;drag=null;ghost=null;kb=null;skipDown=false;deal();
 },
 cont:function(){
  overT=0;drag=null;ghost=null;kb=null;
  var rows=[],y,x;for(y=0;y<N;y++){var n=0;for(x=0;x<N;x++)if(b[y][x]>=0)n++;if(n)rows.push([y,n+Math.random()*4]);}
  rows.sort(function(a,c){return c[1]-a[1];});
  for(var k=0;k<Math.min(4,rows.length);k++)for(x=0;x<N;x++)clearCell(x,rows[k][0],x*.02);
  for(k=0;k<20&&!anyFits();k++)deal();
  if(!anyFits())pcs=[mkPiece(SH[0]),mkPiece(SH[1]),mkPiece(SH[2])];
 },
 onDown:function(x,y){
  if(skipDown){skipDown=false;return;}
  if(overT>0)return;
  if(y>TY-90&&y<TY+90){var i=E.clamp(Math.floor(x/SW),0,2);if(pcs[i]){drag={i:i,x:x,y:y};kb=null;updGhost();E.beep(500,.04,"sine",.08,1.2);}}
 },
 onMove:function(x,y,down){if(drag&&down){drag.x=x;drag.y=y;updGhost();}},
 onUp:function(x,y){
  if(!drag)return;drag.x=x;drag.y=y;updGhost();
  if(ghost&&!place(drag.i,ghost.x,ghost.y))E.beep(180,.08,"square",.08,.8);
  drag=null;ghost=null;
 },
 onKey:function(k){
  if(overT>0)return;
  var d={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2}[k];
  if(d!==undefined&&pcs[d]){kb={i:d,x:kb?kb.x:3,y:kb?kb.y:3};drag=null;kbGhost();return;}
  if(k==="Tab"||k==="KeyQ"||k==="KeyE"){var st=kb?kb.i:-1;for(var j=1;j<=3;j++){var c=(st+j+3)%3;if(pcs[c]){kb={i:c,x:kb?kb.x:3,y:kb?kb.y:3};break;}}kbGhost();return;}
  if(!kb){if({ArrowLeft:1,ArrowRight:1,ArrowUp:1,ArrowDown:1,Space:1,Enter:1}[k]){for(j=0;j<3;j++)if(pcs[j]){kb={i:j,x:3,y:3};break;}kbGhost();if(k==="Space"||k==="Enter")skipDown=true;}return;}
  if(k==="ArrowLeft"||k==="KeyA")kb.x--;if(k==="ArrowRight"||k==="KeyD")kb.x++;
  if(k==="ArrowUp"||k==="KeyW")kb.y--;if(k==="ArrowDown"||k==="KeyS")kb.y++;
  if(k==="Space"||k==="Enter"){skipDown=true;if(!place(kb.i,kb.x,kb.y))E.beep(180,.08,"square",.08,.8);
   else{var ox=kb.x,oy=kb.y;kb=null;for(j=0;j<3;j++)if(pcs[j]){kb={i:j,x:ox,y:oy};break;}}}
  kbGhost();
 },
 update:function(dt){
  t+=dt;if(pulse>0)pulse-=dt;
  for(var i=fx.length-1;i>=0;i--){fx[i].t-=dt;if(fx[i].t<=0)fx.splice(i,1);}
  if(overT>0){overT-=dt;if(overT<=0&&!anyFits()){E.shake(.25);E.over();}}
 },
 draw:function(cx){
  var bg=cx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#3a7bd5");bg.addColorStop(1,"#6f3fd8");cx.fillStyle=bg;cx.fillRect(0,0,W,H);
  for(var k=0;k<12;k++){cx.fillStyle="rgba(255,255,255,.07)";var sx=(k*131+t*6)%480-40,sy=(k*197)%H,ss=14+k%4*9;
   cx.save();cx.translate(sx,sy);cx.rotate(k+t*.2);E.rr(-ss/2,-ss/2,ss,ss,5);cx.fill();cx.restore();}
  cx.fillStyle="rgba(10,10,50,.35)";E.rr(X0-8,Y0-8,N*CS+16,N*CS+16,16);cx.fill();
  var hl={},x,y;
  if(ghost&&!ghost.bad){ghost.L.r.forEach(function(r){for(var q=0;q<N;q++)hl[r*N+q]=1;});ghost.L.c.forEach(function(c){for(var q=0;q<N;q++)hl[q*N+c]=1;});}
  for(y=0;y<N;y++)for(x=0;x<N;x++){var px=X0+x*CS,py=Y0+y*CS,v=b[y][x];
   if(v>=0){cell(cx,px,py,CS,v);if(hl[y*N+x]){cx.fillStyle="rgba(255,255,255,"+(.35+.2*Math.sin(t*12))+")";E.rr(px+1,py+1,CS-2,CS-2,7);cx.fill();}}
   else{cx.fillStyle=hl[y*N+x]?"rgba(255,255,255,.35)":"rgba(255,255,255,.1)";E.rr(px+2,py+2,CS-4,CS-4,6);cx.fill();}}
  if(ghost){var gp=pcs[ghost.kb?kb.i:drag.i];if(gp){
   if(ghost.bad){for(k=0;k<gp.s.length;k++){cx.strokeStyle="rgba(255,80,80,.9)";cx.lineWidth=3;E.rr(X0+(ghost.x+gp.s[k][0])*CS+3,Y0+(ghost.y+gp.s[k][1])*CS+3,CS-6,CS-6,6);cx.stroke();}}
   else drawPiece(cx,gp,X0+ghost.x*CS,Y0+ghost.y*CS,CS,ghost.kb?.85:.45);}}
  for(k=0;k<fx.length;k++){var f=fx[k],s=Math.min(1,f.t/.35);if(f.t>.35)s=1;
   if(f.t<=.35&&f.t>.33)E.burst(f.x,f.y,C[f.c][0],3,.6);
   var sz=CS*s;cell(cx,f.x-sz/2,f.y-sz/2,sz,f.c,s);}
  // tray
  cx.fillStyle="rgba(255,255,255,.14)";E.rr(8,TY-78,W-16,156,20);cx.fill();
  for(var i=0;i<3;i++){var p=pcs[i];if(!p)continue;if(drag&&drag.i===i)continue;
   var sc=TS*(pulse>0?1-pulse:1),ok=canPlace(p),cs=CS*sc;
   drawPiece(cx,p,slotX(i)-p.w*cs/2,TY-p.h*cs/2,cs,ok?1:.35);
   if(kb&&kb.i===i){cx.strokeStyle="#ffd54a";cx.lineWidth=3;E.rr(slotX(i)-58,TY-64,116,128,14);cx.stroke();}}
  if(drag&&pcs[drag.i]){var dp=pcs[drag.i];cx.globalAlpha=.25;cx.fillStyle="#000";
   E.rr(drag.x-dp.w*CS/2+4,drag.y-LIFT-dp.h*CS/2+6,dp.w*CS,dp.h*CS,8);cx.fill();cx.globalAlpha=1;
   drawPiece(cx,dp,drag.x-dp.w*CS/2,drag.y-LIFT-dp.h*CS/2,CS,.95);}
  if(overT>0)E.text(tr2("Нет места!","No room!"),W/2,Y0+N*CS/2,40,"#fff");
  else if(E.score===0&&!drag&&!kb)E.text(tr2("Перетащи фигуру на поле","Drag a piece onto the board"),W/2,TY-96+4,15,"rgba(255,255,255,.9)");
 }
});
})();
