(function(){
var W=400,H=700,CX=200,CY=250,R=85,KL=96;
var lvl,rot,rs,stuck,apples,left,fly,dead,clearT,t,slow,fall;
function tr2(r,e){return E.lang==="ru"?r:e;}
function ad(a,b){var d=Math.abs(((a-b)%6.2832+6.2832)%6.2832);return Math.min(d,6.2832-d);}
function setup(){
 left=Math.min(10,5+lvl);stuck=[];apples=[];fly=null;dead=0;clearT=0;slow=false;rot=0;t=0;
 rs=(1.4+Math.min(lvl,10)*.18)*(lvl%2?1:-1);
 var n=Math.min(lvl-1,4),i,a;
 for(i=0;i<n;i++){a=i*6.2832/n+E.rnd(-.3,.3);stuck.push(a);}
 for(i=0;i<1+lvl%3;i++){a=E.rnd(0,6.2832);var ok=true;for(var j=0;j<stuck.length;j++)if(ad(a,stuck[j])<.4)ok=false;if(ok)apples.push(a);}
}
function knife(x,y,ang){
 var cx=E.cx;cx.save();cx.translate(x,y);cx.rotate(ang);
 cx.fillStyle="#dfe6ee";cx.beginPath();cx.moveTo(0,0);cx.lineTo(-7,12);cx.lineTo(-7,52);cx.lineTo(7,52);cx.lineTo(7,8);cx.closePath();cx.fill();
 cx.fillStyle="#fff";cx.fillRect(-5,14,3,36);
 cx.fillStyle="#555";E.rr(-11,50,22,6,3);cx.fill();
 cx.fillStyle="#8b4a2b";E.rr(-6,56,12,40,5);cx.fill();cx.fillStyle="#b06a3e";cx.fillRect(-4,60,3,32);
 cx.restore();
}
E.game({id:"knife-hit",w:W,h:H,coinDiv:5,
 title:{ru:"Точный бросок: ножи",en:"Knife Precision"},
 desc:{ru:"Тапай, чтобы бросить нож в крутящееся бревно. Не попади в другой нож! Сбивай яблоки ради монет.",en:"Tap to throw a knife into the spinning log. Don't hit another knife! Hit apples for coins."},
 buttons:[{label:{ru:"Медленнее",en:"Slower"},ad:true,use:function(){slow=true;}}],
 reset:function(){lvl=1;fall=null;setup();},
 cont:function(){fly=null;dead=0;fall=null;left++;},
 onDown:function(){
  if(fly||dead>0||clearT>0||left<=0)return;
  fly={y:H-170};left--;E.beep(400,.07,"triangle",.12,2);
 },
 update:function(dt){
  t+=dt;var sp=rs*(lvl>2?1+.6*Math.sin(t*(.8+lvl*.1)):1)*(slow?.45:1);rot+=sp*dt;
  if(fall){fall.y+=fall.vy*dt;fall.vy+=1400*dt;fall.a+=8*dt;if(fall.y>H+100)fall=null;}
  if(dead>0){dead-=dt;if(dead<=0)E.over();return;}
  if(clearT>0){clearT-=dt;if(clearT<=0){lvl++;setup();}return;}
  if(!fly)return;
  fly.y-=2200*dt;
  if(fly.y<=CY+R){
   var a=Math.PI/2-rot;
   for(var i=0;i<stuck.length;i++)if(ad(a,stuck[i])<.2){
    fly=null;fall={x:CX,y:CY+R+10,vy:-300,a:0};dead=.6;E.shake(.3);E.beep(150,.3,"sawtooth",.2,.5);E.burst(CX,CY+R,"#dfe6ee",12);return;}
   for(i=apples.length-1;i>=0;i--)if(ad(a,apples[i])<.25){apples.splice(i,1);E.addCoins(2);E.burst(CX,CY+R+15,"#ff4d4d",14);E.beep(900,.12,"sine",.2,1.4);}
   stuck.push(a);fly=null;E.add(1);E.burst(CX,CY+R,"#c98a4b",6);E.beep(220,.06,"square",.1,.8);
   if(left<=0){clearT=1;E.add(5);E.shake(.25);E.burst(CX,CY,"#c98a4b",30,1.5);E.toast(tr2("Уровень ","Level ")+lvl+"!");E.beep(660,.3,"sine",.2,2);}
  }
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#2b2d6e");g.addColorStop(1,"#6a3f9e");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<20;k++)E.circle((k*83)%W,(k*137)%H,1.5+k%3,"rgba(255,255,255,"+(.2+.2*Math.sin(t*2+k))+")");
  E.text(tr2("Уровень ","Level ")+lvl,W/2,85,22,"#fff");
  var sh=clearT>0?(1-clearT)*40:0,i,a;
  for(i=0;i<apples.length;i++){a=apples[i]+rot;var ax=CX+Math.cos(a)*(R+16),ay=CY+Math.sin(a)*(R+16);
   E.ball(ax,ay,14,"#ff4d4d","#c41e3a");E.circle(ax+Math.cos(a)*12,ay+Math.sin(a)*12,4,"#4caf50");}
  for(i=0;i<stuck.length;i++){a=stuck[i]+rot;knife(CX+Math.cos(a)*(R-18+sh),CY+Math.sin(a)*(R-18+sh),a-Math.PI/2);}
  if(clearT<=0||clearT>.85){
   E.circle(CX,CY+6,R,"rgba(0,0,0,.25)");E.ball(CX,CY,R,"#e8b070","#a8642e");
   cx.strokeStyle="rgba(120,60,20,.35)";cx.lineWidth=3;
   for(var r=20;r<R;r+=20){cx.beginPath();cx.arc(CX,CY,r,rot,rot+5.5);cx.stroke();}
   E.face(CX,CY+8,40,dead>0?"sad":"");}
  if(fly)knife(CX,fly.y,0);
  else if(left>0&&dead<=0&&clearT<=0)knife(CX,H-170,0);
  if(fall)knife(fall.x,fall.y,fall.a);
  for(i=0;i<Math.min(10,5+lvl);i++){cx.fillStyle=i<left?"#fff":"rgba(255,255,255,.25)";E.rr(24,H-110-i*22,10,18,4);cx.fill();}
  if(slow)E.text(tr2("Медленно","Slow"),W-30,H-100,16,"#8ecae6","right");
 }
});
})();
