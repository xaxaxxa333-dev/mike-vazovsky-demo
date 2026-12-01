(function(){
var W=400,H=700,cards,lvl,time,maxT,open,wait,peek,clearT,cols,rows,t;
var COL=[["#ff8fab","#e0507a"],["#ffd166","#e0a020"],["#8ecae6","#3f8fc0"],["#b5e48c","#5fae3a"],["#cdb4db","#9269b0"],["#ffb070","#e0702a"]];
function tr2(r,e){return E.lang==="ru"?r:e;}
function setup(){
 cols=4;rows=Math.min(6,2+lvl);var n=cols*rows/2,ids=[],i;
 for(i=0;i<n;i++){ids.push(i,i);}
 for(i=ids.length-1;i>0;i--){var j=E.ri(0,i),x=ids[i];ids[i]=ids[j];ids[j]=x;}
 var cw=360/cols,ch=Math.min(110,480/rows),oy=130+(480-ch*rows)/2;cards=[];
 for(i=0;i<ids.length;i++){var c=i%cols,r=Math.floor(i/cols);
  cards.push({id:ids[i],x:20+c*cw+4,y:oy+r*ch+4,w:cw-8,h:ch-8,up:false,done:false,f:0});}
 maxT=Math.max(14,n*5-(lvl-1)*2);time=maxT;open=[];wait=0;clearT=0;peek=1.2;
}
function animal(x,y,r,id){
 var k=id%4,c=COL[id%6];cx=E.cx;cx.fillStyle=c[1];
 if(k===0){for(var s=-1;s<2;s+=2){cx.beginPath();cx.moveTo(x+s*r*.95,y-r*.2);cx.lineTo(x+s*r*.75,y-r*1.25);cx.lineTo(x+s*r*.2,y-r*.8);cx.fill();}}
 else if(k===1){E.circle(x-r*.7,y-r*.7,r*.38,c[1]);E.circle(x+r*.7,y-r*.7,r*.38,c[1]);E.circle(x-r*.7,y-r*.7,r*.2,"#fff3");E.circle(x+r*.7,y-r*.7,r*.2,"#fff3");}
 else if(k===2){cx.beginPath();cx.ellipse(x-r*.35,y-r*1.05,r*.2,r*.55,-.15,0,6.3);cx.ellipse(x+r*.35,y-r*1.05,r*.2,r*.55,.15,0,6.3);cx.fill();}
 else{E.circle(x-r*.5,y-r*.75,r*.33,c[1]);E.circle(x+r*.5,y-r*.75,r*.33,c[1]);}
 E.ball(x,y,r,c[0],c[1]);E.face(x,y+r*.08,r*.9);
 E.circle(x-r*.55,y+r*.25,r*.12,"rgba(255,80,120,.45)");E.circle(x+r*.55,y+r*.25,r*.12,"rgba(255,80,120,.45)");
}
var cx;
E.game({id:"memory-pairs",w:W,h:H,coinDiv:10,
 title:{ru:"Карточки-близнецы",en:"Twin Cards"},
 desc:{ru:"Переворачивай карточки и находи одинаковых зверят. Успей до конца таймера — с каждым уровнем карточек больше!",en:"Flip the cards and match identical animals. Beat the timer — every level has more cards!"},
 buttons:[{label:{ru:"Подсказка",en:"Hint"},ad:true,use:function(){peek=2;}}],
 reset:function(){lvl=1;t=0;setup();},
 cont:function(){time+=20;wait=0;for(var i=0;i<open.length;i++)open[i].up=false;open=[];},
 onDown:function(x,y){
  if(peek>0||wait>0||clearT>0||open.length>=2)return;
  for(var i=0;i<cards.length;i++){var c=cards[i];
   if(!c.up&&!c.done&&x>c.x&&x<c.x+c.w&&y>c.y&&y<c.y+c.h){c.up=true;open.push(c);E.beep(600,.06,"triangle",.12);
    if(open.length===2){if(open[0].id===open[1].id){open[0].done=open[1].done=true;open=[];E.add(10);
      E.burst(c.x+c.w/2,c.y+c.h/2,COL[c.id%6][0],14);E.beep(880,.15,"sine",.2,1.3);
      var left=0;for(var j=0;j<cards.length;j++)if(!cards[j].done)left++;
      if(!left){clearT=1.2;var b=Math.ceil(time);E.add(b);E.toast(tr2("Уровень пройден! +"+b,"Level clear! +"+b));E.beep(700,.3,"sine",.2,2);}
     }else{wait=.7;}}
    return;}}
 },
 update:function(dt){
  t+=dt;
  for(var i=0;i<cards.length;i++){var c=cards[i],tg=(c.up||c.done||peek>0)?1:0;c.f+=E.clamp(tg-c.f,-dt*5,dt*5);}
  if(clearT>0){clearT-=dt;if(clearT<=0){lvl++;setup();}return;}
  if(peek>0){peek-=dt;return;}
  if(wait>0){wait-=dt;if(wait<=0){open[0].up=open[1].up=false;open=[];E.beep(250,.1,"square",.08,.8);}}
  time-=dt;if(time<=0){time=0;E.shake(.3);E.over();}
 },
 draw:function(c2){
  cx=c2;var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#7b5cff");g.addColorStop(1,"#ff7eb6");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var k=0;k<14;k++)E.circle((k*97+t*8)%440-20,(k*173)%H,6+k%4*3,"rgba(255,255,255,.12)");
  E.text(tr2("Уровень ","Level ")+lvl,40,82,20,"#fff","left");E.text(Math.ceil(time)+tr2(" с"," s"),360,82,20,"#fff","right");
  var p=maxT?time/maxT:0;cx.fillStyle="rgba(0,0,0,.25)";E.rr(40,100,320,14,7);cx.fill();
  cx.fillStyle=p>.25?"#7ef0a0":"#ff5a5a";E.rr(40,100,Math.max(14,320*p),14,7);cx.fill();
  for(var i=0;i<cards.length;i++){var c=cards[i],s=Math.abs(Math.cos(c.f*Math.PI)),fr=c.f>.5,mx=c.x+c.w/2,my=c.y+c.h/2;
   if(c.done&&clearT<=0&&c.f>=1){cx.globalAlpha=.45;}
   cx.save();cx.translate(mx,my);cx.scale(Math.max(.02,s),1);
   cx.fillStyle="rgba(0,0,0,.2)";E.rr(-c.w/2,-c.h/2+4,c.w,c.h,12);cx.fill();
   if(fr){cx.fillStyle="#fffaf0";E.rr(-c.w/2,-c.h/2,c.w,c.h,12);cx.fill();animal(0,c.h*.08,Math.min(c.w,c.h)*.28,c.id);}
   else{var g2=cx.createLinearGradient(0,-c.h/2,0,c.h/2);g2.addColorStop(0,"#ffd54a");g2.addColorStop(1,"#ff9f1c");cx.fillStyle=g2;E.rr(-c.w/2,-c.h/2,c.w,c.h,12);cx.fill();
    E.text("?",0,2,Math.min(c.w,c.h)*.45,"rgba(255,255,255,.85)");}
   cx.restore();cx.globalAlpha=1;}
 }
});
})();
