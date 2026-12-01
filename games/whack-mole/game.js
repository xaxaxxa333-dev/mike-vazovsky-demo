(function(){
var W=400,H=700,holes,t,lives,spawn,frz,hits,flash;
E.game({id:"whack-mole",w:W,h:H,coinDiv:5,
 title:{ru:"Кроты-шалуны",en:"Sneaky Moles"},
 desc:{ru:"Тапай по кротам, пока они не спрятались! Зайчиков не трогай. Пропустишь крота — потеряешь жизнь.",en:"Tap the moles before they hide! Don't touch the bunnies. Miss a mole and you lose a life."},
 buttons:[{label:{ru:"Заморозка",en:"Freeze"},ad:true,use:function(){frz=8;}}],
 reset:function(){holes=[];for(var i=0;i<9;i++)holes.push({x:80+(i%3)*120,y:250+Math.floor(i/3)*140,k:0,a:0,up:0,hit:0});t=0;lives=3;spawn=1;frz=0;hits=0;flash=0;},
 cont:function(){lives=1;spawn=1.2;for(var i=0;i<9;i++){holes[i].k=0;holes[i].a=0;}},
 onDown:function(x,y){
  for(var i=0;i<9;i++){var h=holes[i];if(h.k&&h.a>.4&&!h.hit&&Math.abs(x-h.x)<52&&y>h.y-80&&y<h.y+30){
   h.hit=1;h.up=Math.min(h.up,.25);
   if(h.k===1){hits++;E.add(1+Math.floor(hits/15));E.burst(h.x,h.y-30,"#ffd166",14);E.beep(700,.09,"square",.12,.6);}
   else{lives--;flash=.3;E.burst(h.x,h.y-30,"#ff8fab",14);E.shake(.3);E.beep(180,.3,"sawtooth",.18,.5);if(lives<=0){E.over();}}
   return;}}
 },
 update:function(dt){
  t+=dt;if(frz>0)frz-=dt;if(flash>0)flash-=dt;
  var lv=Math.min(1,t/100),stay=(1.5-lv*.85)*(frz>0?2.2:1);
  spawn-=dt;
  if(spawn<=0){spawn=E.rnd(.75,1.05)-lv*.45;
   var free=[];for(var i=0;i<9;i++)if(!holes[i].k)free.push(holes[i]);
   if(free.length){var h=E.pick(free);h.k=Math.random()<.2?2:1;h.a=0;h.up=stay;h.hit=0;}}
  for(var j=0;j<9;j++){var o=holes[j];if(!o.k)continue;
   if(o.up>0){o.up-=dt;o.a=Math.min(1,o.a+dt*6);}
   else{o.a-=dt*6;if(o.a<=0){
    if(o.k===1&&!o.hit){lives--;flash=.3;E.shake(.2);E.beep(220,.25,"triangle",.18,.6);o.k=0;if(lives<=0){E.over();return;}}
    o.k=0;o.a=0;}}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#8ee3ff");g.addColorStop(.25,"#c8f7c5");g.addColorStop(1,"#6fcf6a");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  E.circle(60,80,34,"#fff3a0");
  for(var f=0;f<14;f++){var fx=(f*67)%W+10,fy=170+(f*131)%480;E.circle(fx,fy,4,f%2?"#ff8fab":"#fff");}
  for(var i=0;i<9;i++){var h=holes[i];
   cx.fillStyle="#5a3825";cx.beginPath();cx.ellipse(h.x,h.y,50,18,0,0,6.28);cx.fill();
   cx.fillStyle="#2d1a10";cx.beginPath();cx.ellipse(h.x,h.y+2,42,13,0,0,6.28);cx.fill();
   if(h.k){var a=Math.max(0,h.a),py=h.y+10-a*60;
    cx.save();cx.beginPath();cx.rect(h.x-60,h.y-130,120,130);cx.clip();
    if(h.k===1){E.ball(h.x,py,34,"#a47148","#6f4518");E.circle(h.x,py+12,10,"#ffb4a2");E.circle(h.x,py+8,5,"#ff5d8f");
     E.face(h.x,py-4,30,h.hit?"sad":"");}
    else{cx.fillStyle="#fff";cx.beginPath();cx.ellipse(h.x-12,py-44,8,22,-.2,0,6.28);cx.ellipse(h.x+12,py-44,8,22,.2,0,6.28);cx.fill();
     cx.fillStyle="#ffc8dd";cx.beginPath();cx.ellipse(h.x-12,py-44,4,15,-.2,0,6.28);cx.ellipse(h.x+12,py-44,4,15,.2,0,6.28);cx.fill();
     E.ball(h.x,py,32,"#ffffff","#e0d6ee");E.circle(h.x-18,py+8,5,"#ffc8dd");E.circle(h.x+18,py+8,5,"#ffc8dd");E.face(h.x,py,28);}
    cx.restore();
    cx.fillStyle="#7a4a2e";cx.beginPath();cx.ellipse(h.x,h.y+8,50,10,0,0,3.1416);cx.fill();
    if(frz>0&&h.k===1){cx.strokeStyle="rgba(150,220,255,.8)";cx.lineWidth=3;cx.beginPath();cx.arc(h.x,py,40,0,6.28);cx.stroke();}}}
  for(var l=0;l<3;l++)E.circle(W/2-30+l*30,H-90,11,l<lives?"#ff4d6d":"rgba(0,0,0,.2)");
  if(frz>0){cx.fillStyle="rgba(160,220,255,.15)";cx.fillRect(0,0,W,H);E.text((E.lang==="ru"?"Заморозка ":"Freeze ")+Math.ceil(frz),W/2,140,22,"#1d6fa5");}
  if(flash>0){cx.fillStyle="rgba(255,0,60,"+flash+")";cx.fillRect(0,0,W,H);}
  if(t<3&&E.state==="play")E.text(E.lang==="ru"?"Зайчиков не бей!":"Don't hit bunnies!",W/2,110,24,"#7b2cbf");
 }
});
})();
