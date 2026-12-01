(function(){
var W=400,H=700,BX=20,BY=158,BS=360,GP=8;
var N,b,tiles,lvl,moves,time,started,winT,plan,flash,lastDrag,t,stars;
var RC=[["#ff6b8b","#e03a62"],["#ffb347","#e57d00"],["#7bd389","#2f9e52"],["#5ab8ff","#2a76d2"]];
function tr2(r,e){return E.lang==="ru"?r:e;}
function ts(){return (BS-GP*(N+1))/N;}
function tx(i){return BX+GP+(i%N)*(ts()+GP);}
function ty(i){return BY+GP+Math.floor(i/N)*(ts()+GP);}
function solvable(a){var inv=0,i,j;for(i=0;i<a.length;i++)for(j=i+1;j<a.length;j++)if(a[i]&&a[j]&&a[i]>a[j])inv++;
 if(N%2)return inv%2===0;return (inv+Math.floor(a.indexOf(0)/N))%2===(N-1)%2;}
function isSolved(a){for(var i=0;i<a.length-1;i++)if(a[i]!==i+1)return false;return true;}
function nb(z){var r=Math.floor(z/N),c=z%N,o=[];if(r>0)o.push(z-N);if(r<N-1)o.push(z+N);if(c>0)o.push(z-1);if(c<N-1)o.push(z+1);return o;}
function heur(a){var s=0,i,r,c,k,v,u;
 for(i=0;i<a.length;i++){v=a[i];if(!v)continue;s+=Math.abs(i%N-(v-1)%N)+Math.abs(Math.floor(i/N)-Math.floor((v-1)/N));}
 for(r=0;r<N;r++)for(c=0;c<N;c++){v=a[r*N+c];if(!v||Math.floor((v-1)/N)!==r)continue;for(k=c+1;k<N;k++){u=a[r*N+k];if(u&&Math.floor((u-1)/N)===r&&u<v)s+=2;}}
 for(c=0;c<N;c++)for(r=0;r<N;r++){v=a[r*N+c];if(!v||(v-1)%N!==c)continue;for(k=r+1;k<N;k++){u=a[k*N+c];if(u&&(u-1)%N===c&&u<v)s+=2;}}
 return s;}
function astar(a0,w,lim){
 var heap=[],seen={},nodes=0;
 function push(n){heap.push(n);var i=heap.length-1;while(i>0){var p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;}
 function pop(){var top=heap[0],l=heap.pop();if(heap.length){var i=0,n=heap.length;for(;;){var x=2*i+1,y=x+1,m=i,fm=l.f;if(x<n&&heap[x].f<fm){m=x;fm=heap[x].f;}if(y<n&&heap[y].f<fm)m=y;if(m===i)break;heap[i]=heap[m];i=m;}heap[i]=l;}return top;}
 var h0=heur(a0);push({b:a0,z:a0.indexOf(0),g:0,f:w*h0,h:h0,p:null});seen[a0.join(",")]=0;
 while(heap.length){var n=pop();
  if(n.h===0){var path=[];while(n.p){path.push(n.z);n=n.p;}return path.reverse();}
  if(++nodes>lim)return null;
  var ns=nb(n.z);for(var i=0;i<ns.length;i++){var q=ns[i];if(n.p&&q===n.p.z)continue;
   var a=n.b.slice();a[n.z]=a[q];a[q]=0;var k=a.join(","),g=n.g+1;if(seen[k]!==undefined&&seen[k]<=g)continue;seen[k]=g;
   var hh=heur(a);push({b:a,z:q,g:g,f:g+w*hh,h:hh,p:n});}}
 return null;
}
function newBoard(){
 N=lvl<=1?3:4;var i,j,x;
 do{b=[];for(i=1;i<N*N;i++)b.push(i);b.push(0);
  for(i=b.length-1;i>0;i--){j=E.ri(0,i);x=b[i];b[i]=b[j];b[j]=x;}
  if(!solvable(b)){var nz=[];for(i=0;i<b.length&&nz.length<2;i++)if(b[i])nz.push(i);x=b[nz[0]];b[nz[0]]=b[nz[1]];b[nz[1]]=x;}
 }while(isSolved(b)||!solvable(b)||heur(b)<N*3);
 tiles={};for(i=0;i<b.length;i++)if(b[i])tiles[b[i]]={x:tx(i),y:ty(i),f:0};
 moves=0;time=0;started=false;winT=0;plan=null;flash=0;
}
function stepTo(q){ // move tile at q into blank (q must neighbor blank)
 var z=b.indexOf(0);b[z]=b[q];b[q]=0;moves++;started=true;
}
function after(){
 E.beep(330+Math.random()*80,.07,"triangle",.12,1.3);
 if(isSolved(b)){
  var pts=N===3?50+Math.max(0,100-moves-Math.floor(time)):200+Math.max(0,500-moves-Math.floor(time));
  winT=1.6;E.add(pts);E.data.lvl=lvl+1;E.data.coins+=N===3?1:3;E.save();E.lb(Math.floor(E.data.best));E.hud();
  E.toast(tr2("Собрано! +","Solved! +")+pts);E.beep(660,.4,"sine",.2,2);
  for(var i=0;i<b.length-1;i++)E.burst(tx(i)+ts()/2,ty(i)+ts()/2,RC[Math.floor(i/N)%4][0],4,1.2);
 }
}
function slideTo(i){ // tap: slide a row/column segment toward the blank
 if(winT>0||i<0)return false;var z=b.indexOf(0);if(i===z)return false;
 var zr=Math.floor(z/N),zc=z%N,r=Math.floor(i/N),c=i%N,d;
 if(r===zr)d=c>zc?1:-1;else if(c===zc)d=c===zc&&r>zr?N:-N;else{E.beep(160,.06,"square",.05,.8);return false;}
 while(z!==i){stepTo(z+d);z+=d;}
 after();return true;
}
function moveDir(d){ // tile moves in direction d into the blank
 if(winT>0)return;var z=b.indexOf(0),r=Math.floor(z/N),c=z%N,q=-1;
 if(d==="left"&&c<N-1)q=z+1;if(d==="right"&&c>0)q=z-1;if(d==="up"&&r<N-1)q=z+N;if(d==="down"&&r>0)q=z-N;
 if(q<0){E.beep(160,.06,"square",.05,.8);return;}
 stepTo(q);after();
}
function cellAt(x,y){var s=ts();for(var i=0;i<N*N;i++){if(x>=tx(i)-GP/2&&x<tx(i)+s+GP/2&&y>=ty(i)-GP/2&&y<ty(i)+s+GP/2)return i;}return -1;}
function hint(){
 if(winT>0)return;var key=b.join(",");
 if(!plan||plan.key!==key){var p=N===3?astar(b.slice(),1,200000):astar(b.slice(),2,150000);
  if(!p)p=astar(b.slice(),4,150000);
  if(!p){var z=b.indexOf(0),ns=nb(z),best=-1,bh=1e9;for(var i=0;i<ns.length;i++){var a=b.slice();a[z]=a[ns[i]];a[ns[i]]=0;var hh=heur(a)+Math.random();if(hh<bh){bh=hh;best=ns[i];}}p=[best];}
  plan={p:p,i:0};}
 var q=plan.p[plan.i++];var v=b[q];stepTo(q);flash=v;tiles[v].f=1;after();
 plan.key=plan.i<plan.p.length?b.join(","):null;
}
function init(){lvl=E.data.lvl||1;t=0;lastDrag=0;stars=[];for(var i=0;i<18;i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:3+Math.random()*6,s:.5+Math.random()});newBoard();}
E.game({id:"slide-puzzle",w:W,h:H,coinDiv:50,
 title:{ru:"Пятнашки: Мастер ходов",en:"Slide Master 15"},
 desc:{ru:"Двигай плитки в пустую клетку — нажатием или свайпом. Расставь числа по порядку: 1, 2, 3… Чем меньше ходов и времени, тем больше очков!",en:"Slide tiles into the empty cell by tapping or swiping. Put the numbers in order: 1, 2, 3… Fewer moves and less time give more points!"},
 buttons:[
  {label:{ru:"Перемешать",en:"New board"},use:function(){if(winT<=0){newBoard();E.beep(500,.15,"sine",.12,1.5);}}},
  {label:{ru:"Подсказка",en:"Hint"},ad:true,use:function(){hint();}}],
 init:init,
 reset:function(){init();},
 onUp:function(x,y){
  if(winT>0)return;var sx=E.pointer.sx,sy=E.pointer.sy,dx=x-sx,dy=y-sy;
  if(Math.abs(dx)+Math.abs(dy)<30){slideTo(cellAt(x,y));return;}
  lastDrag=performance.now();
  var d=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
  var i=cellAt(sx,sy),z=b.indexOf(0);
  if(i>=0&&i!==z){var zr=Math.floor(z/N),zc=z%N,r=Math.floor(i/N),c=i%N;
   if((r===zr&&((d==="left"&&zc<c)||(d==="right"&&zc>c)))||(c===zc&&((d==="up"&&zr<r)||(d==="down"&&zr>r)))){slideTo(i);return;}}
  moveDir(d);
 },
 onSwipe:function(d){if(performance.now()-lastDrag<50)return;moveDir(d);},
 update:function(dt){
  t+=dt;if(started&&winT<=0)time+=dt;
  var k=Math.min(1,dt*20);
  for(var i=0;i<b.length;i++){var v=b[i];if(!v)continue;var q=tiles[v];q.x+=(tx(i)-q.x)*k;q.y+=(ty(i)-q.y)*k;if(q.f>0)q.f=Math.max(0,q.f-dt*1.2);}
  if(winT>0){winT-=dt;if(winT<=0){lvl++;newBoard();E.toast(tr2("Уровень ","Level ")+lvl);}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffe29a");g.addColorStop(.5,"#ffb4a2");g.addColorStop(1,"#b8a6ff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var i=0;i<stars.length;i++){var s=stars[i];E.circle(s.x,(s.y+t*12*s.s)%(H+20)-10,s.r,"rgba(255,255,255,.35)");}
  E.text(tr2("Уровень ","Level ")+lvl+"  ·  "+N+"×"+N,W/2,78,26,"#5b2a86",null,900);
  var sec=Math.floor(time),ts2=Math.floor(sec/60)+":"+(sec%60<10?"0":"")+sec%60;
  cx.fillStyle="rgba(255,255,255,.55)";E.rr(BX,102,170,38,14);cx.fill();E.rr(W-BX-170,102,170,38,14);cx.fill();
  E.text(tr2("Ходы: ","Moves: ")+moves,BX+85,121,18,"#5b2a86");
  E.text(tr2("Время: ","Time: ")+ts2,W-BX-85,121,18,"#5b2a86");
  cx.fillStyle="rgba(0,0,0,.12)";E.rr(BX,BY+6,BS,BS,22);cx.fill();
  cx.fillStyle="#6c4bb8";E.rr(BX,BY,BS,BS,22);cx.fill();
  var sz=ts();
  for(i=0;i<N*N;i++){cx.fillStyle="rgba(255,255,255,.12)";E.rr(tx(i),ty(i),sz,sz,14);cx.fill();}
  for(i=0;i<b.length;i++){var v=b[i];if(v)tile(cx,v,tiles[v],sz,i===v-1);}
  if(winT>0){var z=N*N-1,a=Math.min(1,(1.6-winT)*3);cx.globalAlpha=a;tile(cx,N*N,{x:tx(z),y:ty(z),f:0},sz,true);cx.globalAlpha=1;}
  var msg=moves===0?tr2("Нажми или смахни плитку","Tap or swipe a tile"):tr2("Собери по порядку: 1, 2, 3…","Put them in order: 1, 2, 3…");
  E.text(msg,W/2,BY+BS+30,17,"#5b2a86",null,800);
  mini(cx,W/2-28,BY+BS+56,56);
 }
});
function tile(cx,v,q,sz,ok){
 var row=Math.floor((v-1)/N),c=RC[row%4],x=q.x,y=q.y,r=Math.max(10,sz*.18);
 cx.fillStyle=c[1];E.rr(x,y+5,sz,sz,r);cx.fill();
 var gr=cx.createLinearGradient(0,y,0,y+sz);gr.addColorStop(0,"#fff");gr.addColorStop(.18,c[0]);gr.addColorStop(1,c[1]);
 cx.fillStyle=gr;E.rr(x,y,sz,sz-2,r);cx.fill();
 cx.fillStyle="rgba(255,255,255,.35)";E.rr(x+sz*.12,y+sz*.08,sz*.76,sz*.14,sz*.07);cx.fill();
 if(q.f>0){cx.strokeStyle="rgba(255,255,120,"+q.f+")";cx.lineWidth=5;E.rr(x-2,y-2,sz+4,sz+2,r);cx.stroke();}
 var fs=Math.floor(sz*.46);
 E.text(""+v,x+sz/2,y+sz/2+2,fs,"rgba(0,0,0,.25)");E.text(""+v,x+sz/2,y+sz/2-1,fs,"#fff");
 if(ok){E.circle(x+sz-12,y+12,5,"rgba(255,255,255,.85)");}
}
function mini(cx,x,y,s){ // small goal preview
 var c=s/N;cx.fillStyle="rgba(255,255,255,.5)";E.rr(x-4,y-4,s+8,s+8,8);cx.fill();
 for(var i=0;i<N*N-1;i++){cx.fillStyle=RC[Math.floor(i/N)%4][0];E.rr(x+(i%N)*c+1,y+Math.floor(i/N)*c+1,c-2,c-2,3);cx.fill();E.text(""+(i+1),x+(i%N)*c+c/2,y+Math.floor(i/N)*c+c/2,Math.floor(c*.5),"#fff",null,800);}
}
})();
