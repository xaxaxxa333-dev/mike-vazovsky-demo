(function(){
var W=400,H=700,LH=22,BY=560,MAXW=240,L,cur,deb,cam,combo,t,side;
var C=["#f7c76a","#efb257","#f9d68f","#f4a7b9","#c98b5a","#ffd98a"];
E.game({id:"pancake-stack",w:W,h:H,coinDiv:5,
 title:{ru:"Башня из блинов",en:"Pancake Tower"},
 desc:{ru:"Блинчик ездит над башней — тапни, чтобы уронить его. Всё, что свисает, отрезается. Попади точно — получишь бонус и блин станет шире. Промахнёшься — игра окончена!",en:"A pancake slides above the tower — tap to drop it. Overhangs get cut off. Perfect drops give a bonus and a wider pancake. Miss and it's over!"},
 buttons:[{label:{ru:"Шире",en:"Wider"},ad:true,use:widen}],
 init:function(){E.G.reset();},
 reset:function(){L=[{x:W/2,w:MAXW,c:C[0]}];deb=[];cam=0;combo=0;t=0;side=1;next();},
 cont:function(){var tp=L[L.length-1];tp.w=Math.max(tp.w,150);tp.x=E.clamp(tp.x,tp.w/2,W-tp.w/2);next();},
 onDown:function(){if(cur.f)return;cur.f=true;cur.vy=0;E.beep(330,.06,"sine",.1,1.3);},
 update:function(dt){
  t+=dt;var n=L.length,tp=L[n-1],ty=BY-(n-1)*LH;
  cam+=(Math.max(0,(n-1)*LH-170)-cam)*Math.min(1,dt*5);
  if(!cur.f){cur.x+=cur.d*cur.s*dt;if(cur.x>W-30){cur.x=W-30;cur.d=-1;}if(cur.x<30){cur.x=30;cur.d=1;}}
  else{cur.vy+=2600*dt;cur.y+=cur.vy*dt;if(cur.y>=ty-LH)land(tp,ty);}
  for(var i=deb.length-1;i>=0;i--){var d=deb[i];d.vy+=1500*dt;d.y+=d.vy*dt;d.x+=d.vx*dt;d.r+=d.vr*dt;if(d.y-cam>H+300)deb.splice(i,1);}
 },
 draw:function(cx){
  var h=Math.min(1,cam/2500),g=cx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,mix([255,214,165],[40,30,90],h));g.addColorStop(1,mix([255,240,214],[120,90,170],h));cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.fillStyle="rgba(255,255,255,"+(.25+h*.5)+")";for(var s=0;s<30;s++){var sy=((s*97+cam*.3)%(H+40))-20;cx.fillRect((s*137)%W,sy,3,3);}
  for(var k=0;k<3;k++){var cy=((k*260+cam*.5)%(H+200))-100,ccx=(k*150+60)%W;E.circle(ccx,cy,30,"rgba(255,255,255,.5)");E.circle(ccx+30,cy+5,24,"rgba(255,255,255,.5)");E.circle(ccx-28,cy+8,20,"rgba(255,255,255,.5)");}
  cx.save();cx.translate(0,cam);
  var pg=cx.createLinearGradient(0,BY+LH,0,BY+LH+30);pg.addColorStop(0,"#ffffff");pg.addColorStop(1,"#c9d6e8");cx.fillStyle=pg;
  cx.beginPath();cx.ellipse(W/2,BY+LH+8,170,22,0,0,6.283);cx.fill();cx.fillStyle="#8fb4e0";cx.beginPath();cx.ellipse(W/2,BY+LH+4,130,10,0,0,6.283);cx.fill();
  cx.fillStyle="#b08968";cx.fillRect(0,BY+LH+30,W,600);cx.fillStyle="#8d6b4f";cx.fillRect(0,BY+LH+30,W,8);
  for(var i=0;i<L.length;i++)cake(cx,L[i].x,BY-i*LH,L[i].w,L[i].c,0);
  var tp=L[L.length-1];
  cx.fillStyle="#fff3a0";E.rr(tp.x-12,BY-(L.length-1)*LH-8,24,10,3);cx.fill();
  for(i=0;i<deb.length;i++){var d=deb[i];cx.save();cx.translate(d.x,d.y);cx.rotate(d.r);cake(cx,0,-LH/2,d.w,d.c,0);cx.restore();}
  if(E.state!=="menu")cake(cx,cur.x,cur.y,cur.w,cur.c,1);
  cx.restore();
  if(combo>1)E.text((E.lang==="ru"?"Идеально x":"Perfect x")+combo,W/2,130,26,"#ff5d8f");
  if(L.length<2&&E.state==="play")E.text(E.lang==="ru"?"Тапни, чтобы уронить блин":"Tap to drop the pancake",W/2,170,20,"#7a4a1d");
 }
});
function mix(a,b,k){return "rgb("+Math.round(a[0]+(b[0]-a[0])*k)+","+Math.round(a[1]+(b[1]-a[1])*k)+","+Math.round(a[2]+(b[2]-a[2])*k)+")";}
function cake(cx,x,y,w,c,face){
 var g=cx.createLinearGradient(0,y,0,y+LH);g.addColorStop(0,"#fff1c9");g.addColorStop(.3,c);g.addColorStop(1,"#a8652a");
 cx.fillStyle=g;E.rr(x-w/2,y,w,LH-2,10);cx.fill();
 cx.fillStyle="rgba(255,255,255,.35)";E.rr(x-w/2+8,y+3,Math.max(0,w-16),4,2);cx.fill();
 if(face&&w>30)E.face(x,y+LH/2,13);
}
function next(){
 var tp=L[L.length-1],n=L.length,ty=BY-(n-1)*LH;side=-side;
 cur={x:side>0?40:W-40,y:ty-LH-90,w:tp.w,c:C[n%C.length],d:side,s:Math.min(430,150+n*7),f:false,vy:0};
}
function widen(){var tp=L[L.length-1];tp.w=MAXW;tp.x=W/2;cur.w=MAXW;E.burst(tp.x,BY-(L.length-1)*LH+cam,"#ffd54a",16);}
function land(tp,ty){
 var dx=cur.x-tp.x,l=Math.max(cur.x-cur.w/2,tp.x-tp.w/2),r=Math.min(cur.x+cur.w/2,tp.x+tp.w/2),ov=r-l,y=ty-LH;
 if(Math.abs(dx)<6){combo++;var w=Math.min(MAXW,tp.w+(combo>=3?10:0));L.push({x:tp.x,w:w,c:cur.c});E.add(1+combo);
  E.beep(600+combo*80,.15,"triangle",.18,1.5);E.burst(tp.x,y+cam,"#fff59d",14);if(combo>=3)E.toast(E.lang==="ru"?"Шире!":"Wider!");}
 else if(ov<=0){deb.push({x:cur.x,y:y+LH/2,w:cur.w,c:cur.c,vx:dx>0?120:-120,vy:-100,r:0,vr:dx>0?3:-3});E.shake(.3);E.beep(200,.3,"sawtooth",.15,.5);cur.y=-9999;E.over();return;}
 else{combo=0;L.push({x:(l+r)/2,w:ov,c:cur.c});E.add(1);E.beep(440,.08,"square",.1,1.2);
  var cw=cur.w-ov,cxp=dx>0?r+cw/2:l-cw/2;deb.push({x:cxp,y:y+LH/2,w:cw,c:cur.c,vx:dx>0?90:-90,vy:-80,r:0,vr:dx>0?2.5:-2.5});}
 if(L.length%10===1)E.addCoins(1);
 next();
}
})();
