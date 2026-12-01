(function(){
var W=400,H=700,MX0=10,MY0=118,MW=380,MH=520;
var D={up:[0,-1,1,4],right:[1,0,2,8],down:[0,1,4,1],left:[-1,0,8,2]},DK=["up","right","down","left"];
var C,R,cs,ox,oy,wl,coins,lvl,tl,maxT,p,mv,prog,buf,pathT,next,t,bump;
function tr2(r,e){return E.lang==="ru"?r:e;}
function gen(){
 wl=[];for(var i=0;i<C*R;i++)wl[i]=15;
 var seen=[],st=[0];seen[0]=true;
 while(st.length){var c=st[st.length-1],x=c%C,y=Math.floor(c/C),opts=[];
  for(var k=0;k<4;k++){var d=D[DK[k]],nx=x+d[0],ny=y+d[1];if(nx>=0&&ny>=0&&nx<C&&ny<R&&!seen[ny*C+nx])opts.push(d);}
  if(!opts.length){st.pop();continue;}
  var o=E.pick(opts),ni=(y+o[1])*C+x+o[0];wl[c]&=~o[2];wl[ni]&=~o[3];seen[ni]=true;st.push(ni);}
 /* a few extra openings so there are loops on bigger mazes */
 var extra=Math.floor(C*R/30);
 for(i=0;i<extra;i++){var q=E.ri(0,C*R-1),qx=q%C,qy=Math.floor(q/C);
  if(qx<C-1&&Math.random()<.5){wl[q]&=~2;wl[q+1]&=~8;}else if(qy<R-1){wl[q]&=~4;wl[q+C]&=~1;}}
}
function level(l){
 lvl=l;C=Math.min(5+l,16);R=Math.min(Math.round(C*1.4),22);
 cs=Math.floor(Math.min(MW/C,MH/R));ox=Math.round((W-cs*C)/2);oy=Math.round(MY0+(MH-cs*R)/2);
 gen();coins={};var nc=Math.floor(C*R/7),guard=0;
 while(nc>0&&guard++<999){var i=E.ri(1,C*R-2);if(!coins[i]){coins[i]=1;nc--;}}
 maxT=Math.round(10+C*R*(.16-Math.min(l,20)*.003));tl=maxT;p=0;mv=null;prog=0;buf=null;pathT=0;next=0;bump=0;
}
function open(c,d){return !(wl[c]&D[d][2]);}
function exits(c){var a=[];for(var k=0;k<4;k++)if(open(c,DK[k]))a.push(DK[k]);return a;}
function opp(d){return d==="up"?"down":d==="down"?"up":d==="left"?"right":"left";}
function nb(c,d){return c+D[d][0]+D[d][1]*C;}
function cen(c){return[ox+(c%C)*cs+cs/2,oy+Math.floor(c/C)*cs+cs/2];}
function go(d){
 if(next>0)return;
 if(mv){if(d===opp(mv)){p=nb(p,mv);mv=d;prog=1-prog;buf=null;}else buf=d;return;}
 if(open(p,d)){mv=d;prog=0;buf=null;}else{bump=.15;E.beep(160,.05,"square",.06,.8);}
}
function arrive(){
 if(coins[p]){delete coins[p];E.add(1);var q=cen(p);E.burst(q[0],q[1],"#ffd54a",8,.5);E.beep(900,.08,"sine",.15,1.4);}
 if(p===C*R-1){mv=null;prog=0;var bonus=5*lvl+Math.ceil(tl/3);E.add(bonus);E.addCoins(1);next=1.3;
  var e=cen(p);E.burst(e[0],e[1],"#7ef0a0",30);E.beep(660,.35,"sine",.2,2);E.toast(tr2("Выход! +","Exit! +")+bonus);return;}
 if(buf&&open(p,buf)){mv=buf;buf=null;return;}
 var ex=exits(p);
 if(ex.length===2){var back=opp(mv);if(ex.indexOf(back)>=0){mv=ex[0]===back?ex[1]:ex[0];return;}}
 mv=null;prog=0;buf=null;
}
function path(){
 var goal=C*R-1,prev=[],q=[p],h=0;prev[p]=-1;
 while(h<q.length){var c=q[h++];if(c===goal)break;
  for(var k=0;k<4;k++){var d=DK[k];if(open(c,d)){var m=nb(c,d);if(prev[m]===undefined){prev[m]=c;q.push(m);}}}}
 var r=[];if(prev[goal]===undefined)return r;for(var x=goal;x!==-1;x=prev[x])r.push(x);return r.reverse();
}
E.game({id:"maze-run",w:W,h:H,coinDiv:10,
 title:{ru:"Лабиринтус",en:"Mazetopia"},
 desc:{ru:"Смахивай, жми стрелки или тапай рядом с героем, чтобы бежать по коридорам. Собирай монетки и найди выход, пока не кончилось время! Каждый уровень — лабиринт больше.",en:"Swipe, press arrows or tap next to the hero to run through the corridors. Grab coins and find the exit before time runs out! Every level the maze grows."},
 buttons:[{label:{ru:"Показать путь",en:"Show path"},ad:true,use:function(){pathT=4;}}],
 init:function(){E.G.reset();},
 reset:function(){t=0;level(1);},
 cont:function(){tl+=20;maxT=Math.max(maxT,tl);},
 onSwipe:function(d){go(d);},
 onUp:function(x,y){
  if(Math.abs(x-E.pointer.sx)+Math.abs(y-E.pointer.sy)>30)return;
  var q=cen(p),dx=x-q[0],dy=y-q[1];if(Math.abs(dx)<cs*.3&&Math.abs(dy)<cs*.3)return;
  go(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));},
 update:function(dt){
  t+=dt;if(bump>0)bump-=dt;if(pathT>0)pathT-=dt;
  if(next>0){next-=dt;if(next<=0){level(lvl+1);E.toast(tr2("Уровень ","Level ")+lvl);}return;}
  tl-=dt;if(tl<=0){tl=0;mv=null;prog=0;E.shake(.3);E.over();return;}
  if(mv){prog+=dt*11;var g=0;while(mv&&prog>=1&&g++<20){prog-=1;p=nb(p,mv);arrive();}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#5ec8ff");g.addColorStop(1,"#8f6bff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<12;k++)E.circle((k*97+t*9)%460-30,(k*173)%H,7+k%4*4,"rgba(255,255,255,.15)");
  E.text(tr2("Уровень ","Level ")+lvl,20,82,20,"#fff","left");
  var low=tl<6;E.text(Math.ceil(tl)+tr2(" с"," s"),380,82,20,low&&Math.floor(t*4)%2?"#ffe066":"#fff","right");
  var pr=maxT?Math.min(1,tl/maxT):0;cx.fillStyle="rgba(0,0,0,.25)";E.rr(20,98,360,12,6);cx.fill();
  cx.fillStyle=pr>.25?"#7ef0a0":"#ff5a5a";E.rr(20,98,Math.max(12,360*pr),12,6);cx.fill();
  /* floor */
  cx.fillStyle="rgba(40,20,90,.3)";E.rr(ox-8,oy-4,cs*C+16,cs*R+16,14);cx.fill();
  cx.fillStyle="#fff3d6";E.rr(ox-8,oy-8,cs*C+16,cs*R+16,14);cx.fill();
  var ex=cen(C*R-1);cx.fillStyle="#7ef0a0";E.rr(ex[0]-cs/2+2,ex[1]-cs/2+2,cs-4,cs-4,cs*.2);cx.fill();
  /* exit flag */
  cx.fillStyle="#6b4226";cx.fillRect(ex[0]-cs*.18,ex[1]-cs*.32,Math.max(2,cs*.07),cs*.64);
  cx.fillStyle="#ff4d6d";cx.beginPath();cx.moveTo(ex[0]-cs*.12,ex[1]-cs*.32);cx.lineTo(ex[0]+cs*.28,ex[1]-cs*.18+Math.sin(t*6)*cs*.03);cx.lineTo(ex[0]-cs*.12,ex[1]-cs*.04);cx.fill();
  if(pathT>0){var pa=path();cx.globalAlpha=Math.min(1,pathT)*(.65+Math.sin(t*8)*.25);
   cx.strokeStyle="#ff4d9a";cx.lineWidth=Math.max(3,cs*.16);cx.lineCap="round";cx.lineJoin="round";cx.setLineDash([cs*.15,cs*.3]);cx.beginPath();
   for(var j=0;j<pa.length;j++){var a=cen(pa[j]);if(j)cx.lineTo(a[0],a[1]);else cx.moveTo(a[0],a[1]);}cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;}
  for(var c in coins){var q=cen(+c),bb=Math.sin(t*4+(+c))*cs*.04;E.ball(q[0],q[1]+bb,cs*.2,"#ffd54a","#e09a00");E.circle(q[0]+cs*.05,q[1]+bb-cs*.05,cs*.05,"#fff8");}
  /* walls */
  cx.strokeStyle="#5b3cc4";cx.lineWidth=Math.max(3,cs*.15);cx.lineCap="round";cx.beginPath();
  for(var i=0;i<C*R;i++){var x=ox+(i%C)*cs,y=oy+Math.floor(i/C)*cs;
   if(wl[i]&1){cx.moveTo(x,y);cx.lineTo(x+cs,y);}if(wl[i]&8){cx.moveTo(x,y);cx.lineTo(x,y+cs);}
   if(wl[i]&2&&i%C===C-1){cx.moveTo(x+cs,y);cx.lineTo(x+cs,y+cs);}if(wl[i]&4&&Math.floor(i/C)===R-1){cx.moveTo(x,y+cs);cx.lineTo(x+cs,y+cs);}}
  cx.stroke();
  /* hero */
  var hp=cen(p),hx=hp[0],hy=hp[1];if(mv){hx+=D[mv][0]*cs*prog;hy+=D[mv][1]*cs*prog;}
  if(bump>0)hx+=Math.sin(bump*80)*2;
  var r=cs*.36,sq=mv?1+Math.sin(t*25)*.06:1;
  cx.fillStyle="rgba(0,0,0,.15)";cx.beginPath();cx.ellipse(hx,hy+r*.85,r*.8,r*.25,0,0,6.2832);cx.fill();
  E.ball(hx,hy,r*sq,"#ffb347","#ff7a00");E.face(hx+(mv?D[mv][0]*r*.15:0),hy+(mv?D[mv][1]*r*.15:0),r*.95,tl<6?"sad":"");
  if(t<3&&lvl===1&&E.state==="play"){cx.fillStyle="rgba(40,20,90,.7)";E.rr(60,oy+cs*R/2-24,280,48,16);cx.fill();
   E.text(tr2("Смахни — и беги!","Swipe to run!"),W/2,oy+cs*R/2,22,"#fff");}
  if(next>0){cx.fillStyle="rgba(255,255,255,.9)";E.rr(50,oy+cs*R/2-28,300,56,18);cx.fill();E.text(tr2("Уровень пройден!","Level complete!"),W/2,oy+cs*R/2,28,"#ff4d9a");}
 }
});
})();
