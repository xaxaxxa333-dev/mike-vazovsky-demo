(function(){
var W=400,H=700,dots,lives,combo,spawnT,t,flash,pops;
var C=[["#ff8fab","#e0507a"],["#ffd166","#e09a10"],["#8ecae6","#3a86c0"],["#b5e48c","#4fa83a"],["#cdb4db","#8a5fb0"],["#ffb070","#e0702a"]];
function tr2(r,e){return E.lang==="ru"?r:e;}
function mult(){return Math.min(5,1+Math.floor(combo/5));}
function spawn(){
 var x,y,ok,n=0,r=E.rnd(30,44);
 do{x=E.rnd(55,W-55);y=E.rnd(130,H-130);ok=true;
  for(var i=0;i<dots.length;i++)if(E.dist(x,y,dots[i].x,dots[i].y)<dots[i].r+r+6)ok=false;n++;}while(!ok&&n<12);
 if(!ok)return;
 var life=Math.max(1.1,2.4-t*.012);
 dots.push({x:x,y:y,r:r,life:life,max:life,c:E.pick(C),bad:Math.random()<Math.min(.32,.15+t*.002),a:0});
}
function lose(x,y){lives--;combo=0;flash=.3;E.shake(.25);E.beep(140,.25,"sawtooth",.15,.6);E.burst(x,y,"#555",14);if(lives<=0){lives=0;E.over();}}
E.game({id:"tap-circles",w:W,h:H,coinDiv:10,
 title:{ru:"Тапай кружки",en:"Tap the Dots"},
 desc:{ru:"Тапай по цветным кружкам, пока они не исчезли. Не трогай тёмные кружки с крестиком! Серия попаданий увеличивает множитель.",en:"Tap the colorful dots before they vanish. Don't touch dark dots with an X! Hit streaks raise your multiplier."},
 buttons:[{label:{ru:"+1 жизнь",en:"+1 life"},ad:true,use:function(){lives=Math.min(5,lives+1);}}],
 reset:function(){dots=[];pops=[];lives=3;combo=0;spawnT=.5;t=0;flash=0;},
 cont:function(){dots=[];lives=3;combo=0;spawnT=1;},
 onDown:function(x,y){
  for(var i=dots.length-1;i>=0;i--){var d=dots[i],r=d.r*Math.min(1,d.a*5)*(d.life/d.max);
   if(E.dist(x,y,d.x,d.y)<r+10){dots.splice(i,1);
    if(d.bad){lose(d.x,d.y);return;}
    combo++;var m=mult(),p=m;E.add(p);E.burst(d.x,d.y,d.c[0],12);
    pops.push({x:d.x,y:d.y,s:"+"+p,t:.7});E.beep(500+Math.min(combo,20)*30,.08,"sine",.18,1.3);
    if(combo%10===0)E.addCoins(1);return;}}
 },
 update:function(dt){
  t+=dt;if(flash>0)flash-=dt;
  spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.32,1-t*.01)*E.rnd(.7,1.2);}
  for(var i=dots.length-1;i>=0;i--){var d=dots[i];d.a+=dt;d.life-=dt;
   if(d.life<=0){dots.splice(i,1);if(!d.bad){lose(d.x,d.y);if(E.state!=="play")return;}}}
  for(i=pops.length-1;i>=0;i--){pops[i].t-=dt;pops[i].y-=40*dt;if(pops[i].t<=0)pops.splice(i,1);}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffe5ec");g.addColorStop(1,"#c3f0ff");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<10;k++)E.circle((k*131+t*12)%460-30,(k*211)%H,20+k%3*10,"rgba(255,255,255,.35)");
  if(flash>0){cx.fillStyle="rgba(255,0,0,"+flash+")";cx.fillRect(0,0,W,H);}
  for(var i=0;i<dots.length;i++){var d=dots[i],s=Math.min(1,d.a*5),r=d.r*s*(d.life/d.max);if(r<2)continue;
   cx.strokeStyle="rgba(0,0,0,.12)";cx.lineWidth=3;cx.beginPath();cx.arc(d.x,d.y,d.r*s,0,6.2832);cx.stroke();
   if(d.bad){E.ball(d.x,d.y,r,"#5a4a6a","#1e1528");cx.strokeStyle="#ff4d6d";cx.lineWidth=r*.18;cx.lineCap="round";
    cx.beginPath();cx.moveTo(d.x-r*.4,d.y-r*.4);cx.lineTo(d.x+r*.4,d.y+r*.4);cx.moveTo(d.x+r*.4,d.y-r*.4);cx.lineTo(d.x-r*.4,d.y+r*.4);cx.stroke();}
   else{E.ball(d.x,d.y,r,d.c[0],d.c[1]);if(r>12)E.face(d.x,d.y,r,d.life<.5?"sad":"");}}
  for(i=0;i<pops.length;i++){cx.globalAlpha=Math.min(1,pops[i].t*2);E.text(pops[i].s,pops[i].x,pops[i].y,24,"#ff3d7f");}
  cx.globalAlpha=1;
  for(i=0;i<5;i++){var hx=30+i*30,hy=86;if(i>=Math.max(3,lives))break;
   cx.fillStyle=i<lives?"#ff4d6d":"rgba(0,0,0,.15)";cx.beginPath();cx.moveTo(hx,hy+9);cx.bezierCurveTo(hx-16,hy-3,hx-7,hy-14,hx,hy-5);cx.bezierCurveTo(hx+7,hy-14,hx+16,hy-3,hx,hy+9);cx.fill();}
  if(combo>=5)E.text("x"+mult()+" "+tr2("комбо","combo"),W-20,86,20,"#7b2cbf","right");
 }
});
})();
