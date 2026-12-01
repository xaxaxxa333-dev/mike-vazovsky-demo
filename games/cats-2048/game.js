(function(){
var W=400,H=700,N=4,CS=82,GP=8,BX=16,BY=180,g,tiles,ghosts,moves,ot;
var C=["#ffd6e0","#ffc8a2","#ffe08a","#c8f08f","#9ee6cf","#9fd3ff","#b9a8ff","#f5a3e6","#ff8fa3","#ff9f43","#feca57","#1dd1a1","#54a0ff","#a374ff"];
function px(c){return BX+GP+c*(CS+GP);}
function py(r){return BY+GP+r*(CS+GP);}
E.game({id:"cats-2048",w:W,h:H,coinDiv:50,
 title:{ru:"2048: Котомания",en:"2048: Catmania"},
 desc:{ru:"Смахивай котиков в любую сторону. Два одинаковых котика сливаются в одного побольше! Собери котика 2048. Игра закончится, когда ходов не останется.",en:"Swipe the kitties in any direction. Two equal kitties merge into a bigger one! Reach the 2048 kitty. The game ends when no moves are left."},
 buttons:[{label:{ru:"Убрать двойки",en:"Remove 2s"},ad:true,use:function(){ot=0;removeIf(function(t){return t.v===2;});}}],
 init:function(){E.G.reset();},
 reset:function(){g=[];for(var r=0;r<N;r++)g.push([0,0,0,0]);tiles=[];ghosts=[];moves=0;ot=0;spawn();spawn();},
 cont:function(){var a=tiles.slice().sort(function(x,y){return x.v-y.v;}).slice(0,4);ot=0;removeIf(function(t){return a.indexOf(t)>=0;});},
 onSwipe:function(d){move(d);},
 update:function(dt){
  var k=Math.min(1,dt*18),i,t;
  if(ot>0){ot-=dt;if(ot<=0){if(canMove())ot=0;else{E.shake(.2);E.over();}}}
  for(i=0;i<tiles.length;i++){t=tiles[i];t.x+=(px(t.c)-t.x)*k;t.y+=(py(t.r)-t.y)*k;if(t.p<1)t.p=Math.min(1,t.p+dt*6);}
  for(i=ghosts.length-1;i>=0;i--){t=ghosts[i];t.x+=(t.tx-t.x)*k;t.y+=(t.ty-t.y)*k;t.l-=dt;if(t.l<=0)ghosts.splice(i,1);}
 },
 draw:function(cx){
  var bg=cx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#ffe3ec");bg.addColorStop(1,"#d9e7ff");cx.fillStyle=bg;cx.fillRect(0,0,W,H);
  for(var k=0;k<14;k++){var x=(k*73)%W,y=(k*131+performance.now()/60)%H;paw(cx,x,y);}
  E.text(E.lang==="ru"?"2048: Котомания":"2048: Catmania",W/2,120,34,"#d6578a",null,900);
  cx.fillStyle="#c9a9d6";E.rr(BX,BY,368,368,18);cx.fill();
  for(var r=0;r<N;r++)for(var c=0;c<N;c++){cx.fillStyle="rgba(255,255,255,.35)";E.rr(px(c),py(r),CS,CS,14);cx.fill();}
  for(k=0;k<ghosts.length;k++)cat(cx,ghosts[k]);
  for(k=0;k<tiles.length;k++)cat(cx,tiles[k]);
  if(moves<1&&E.state==="play")E.text(E.lang==="ru"?"Смахни котиков в сторону":"Swipe the kitties",W/2,BY+400,20,"#8a5fa8");
 }
});
function paw(cx,x,y){E.circle(x,y,7,"rgba(255,255,255,.45)");E.circle(x-7,y-8,3,"rgba(255,255,255,.45)");E.circle(x,y-11,3,"rgba(255,255,255,.45)");E.circle(x+7,y-8,3,"rgba(255,255,255,.45)");}
function cat(cx,t){
 var i=Math.min(C.length-1,Math.round(Math.log(t.v)/Math.LN2)-1),col=C[i],s=t.p<1?.4+.6*t.p+Math.sin(t.p*3.14)*.15:1;
 cx.save();cx.translate(t.x+CS/2,t.y+CS/2);cx.scale(s,s);
 cx.fillStyle="#fff";E.rr(-CS/2,-CS/2,CS,CS,14);cx.fill();
 cx.fillStyle=col;cx.globalAlpha=.35;E.rr(-CS/2,-CS/2,CS,CS,14);cx.fill();cx.globalAlpha=1;
 cx.fillStyle=col;cx.beginPath();cx.moveTo(-24,-14);cx.lineTo(-20,-36);cx.lineTo(-4,-24);cx.moveTo(24,-14);cx.lineTo(20,-36);cx.lineTo(4,-24);cx.fill();
 cx.fillStyle="#ffb3c7";cx.beginPath();cx.moveTo(-19,-20);cx.lineTo(-18,-30);cx.lineTo(-10,-24);cx.moveTo(19,-20);cx.lineTo(18,-30);cx.lineTo(10,-24);cx.fill();
 E.ball(0,-6,24,col,col);E.face(0,-6,22);
 cx.strokeStyle="rgba(80,50,40,.5)";cx.lineWidth=1.5;cx.beginPath();cx.moveTo(-12,0);cx.lineTo(-26,-3);cx.moveTo(-12,3);cx.lineTo(-26,5);cx.moveTo(12,0);cx.lineTo(26,-3);cx.moveTo(12,3);cx.lineTo(26,5);cx.stroke();
 var s2=t.v<100?18:t.v<1000?16:t.v<10000?14:12;cx.fillStyle="#5b3a6e";E.rr(-22,21,44,17,8);cx.fill();E.text(""+t.v,0,30,s2,"#fff");
 cx.restore();
}
function empties(){var a=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++)if(!g[r][c])a.push([r,c]);return a;}
function spawn(){var e=empties();if(!e.length)return;var q=E.pick(e),t={v:Math.random()<.9?2:4,r:q[0],c:q[1],p:0};t.x=px(t.c);t.y=py(t.r);g[t.r][t.c]=t;tiles.push(t);}
function removeIf(f){
 for(var i=tiles.length-1;i>=0;i--){var t=tiles[i];if(f(t)){g[t.r][t.c]=0;tiles.splice(i,1);E.burst(t.x+CS/2,t.y+CS/2,"#ffb3c7",8);}}
 if(tiles.length<2){spawn();spawn();}E.beep(700,.2,"triangle",.15,1.6);
}
function move(d){
 var dr=d==="up"?-1:d==="down"?1:0,dc=d==="left"?-1:d==="right"?1:0,moved=false,gain=0,best=0,i,j;
 for(i=0;i<tiles.length;i++)tiles[i].m=false;
 for(i=0;i<N;i++)for(j=0;j<N;j++){
  var r=dr>0?N-1-i:i,c=dc>0?N-1-j:j,t=g[r][c];if(!t)continue;
  var nr=r,nc=c;while(nr+dr>=0&&nr+dr<N&&nc+dc>=0&&nc+dc<N&&!g[nr+dr][nc+dc]){nr+=dr;nc+=dc;}
  var br=nr+dr,bc=nc+dc,o=(br>=0&&br<N&&bc>=0&&bc<N)?g[br][bc]:0;
  g[r][c]=0;
  if(o&&o.v===t.v&&!o.m){o.v*=2;o.m=true;o.p=.3;gain+=o.v;best=Math.max(best,o.v);tiles.splice(tiles.indexOf(t),1);
   ghosts.push({v:t.v,x:t.x,y:t.y,tx:px(bc),ty:py(br),l:.1,p:1});moved=true;}
  else{g[nr][nc]=t;if(nr!==r||nc!==c){t.r=nr;t.c=nc;moved=true;}}
 }
 if(!moved)return;
 moves++;spawn();
 if(gain){E.add(gain);E.beep(300+Math.log(best)*60,.12,"sine",.18,1.5);if(best>=128&&best>=maxTile()){E.addCoins(best>=1024?5:1);}}
 else E.beep(220,.05,"triangle",.07,1.2);
 if(best===2048)E.toast(E.lang==="ru"?"Котик 2048!":"2048 Kitty!");
 if(!canMove())ot=.4;
}
function maxTile(){var m=0;for(var i=0;i<tiles.length;i++)m=Math.max(m,tiles[i].v);return m;}
function canMove(){
 for(var r=0;r<N;r++)for(var c=0;c<N;c++){var t=g[r][c];if(!t)return true;
  if(c<N-1&&g[r][c+1]&&g[r][c+1].v===t.v)return true;if(r<N-1&&g[r+1][c]&&g[r+1][c].v===t.v)return true;}
 return false;
}
})();
