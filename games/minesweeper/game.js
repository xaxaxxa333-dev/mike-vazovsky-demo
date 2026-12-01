(function(){
var W=400,H=700,C=9,R=12,N=C*R,CS=42,OX=11,OY=106;
var NC=["","#4cc9f0","#52b788","#ff6b6b","#c77dff","#ffa62b","#2ec4b6","#ff5d8f","#6c757d"];
var mine,op,fl,cnt,placed,M,lvl,opened,fm,pd,hit,next,cur,kbd,skip,t;
function nb(i,f){var r=Math.floor(i/C),c=i%C;for(var dr=-1;dr<2;dr++)for(var dc=-1;dc<2;dc++){var rr=r+dr,cc=c+dc;if((dr||dc)&&rr>=0&&rr<R&&cc>=0&&cc<C)f(rr*C+cc);}}
function level(l){lvl=l;M=Math.min(10+(l-1)*3,34);mine=[];op=[];fl=[];cnt=[];for(var i=0;i<N;i++){mine[i]=op[i]=fl[i]=false;cnt[i]=0;}placed=false;opened=0;hit=-1;next=0;pd=null;}
function place(s){var ban={};ban[s]=1;nb(s,function(j){ban[j]=1;});var c=[];for(var i=0;i<N;i++)if(!ban[i])c.push(i);
 for(i=c.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=c[i];c[i]=c[j];c[j]=x;}
 for(i=0;i<M;i++)mine[c[i]]=true;for(i=0;i<N;i++)nb(i,function(j){if(mine[j])cnt[i]++;});placed=true;}
function open(i){if(op[i]||fl[i]||next>0)return;if(!placed)place(i);
 if(mine[i]){hit=i;var p=cen(i);E.burst(p[0],p[1],"#ffd166",24);E.shake(.35);E.beep(120,.4,"sawtooth",.2,.5);E.over();return;}
 var st=[i],n=0;while(st.length){var k=st.pop();if(op[k]||fl[k])continue;op[k]=true;n++;if(cnt[k]===0)nb(k,function(j){if(!op[j]&&!mine[j])st.push(j);});}
 opened+=n;E.add(n);E.beep(500+Math.min(n,20)*20,.07,"triangle",.15,1.4);
 if(opened>=N-M){next=1.3;E.add(10+lvl*10);var q=cen(i);E.burst(q[0],q[1],"#ff8fab",30);E.beep(784,.35,"sine",.2,2);
  E.toast((E.lang==="ru"?"Поляна чиста! +":"Field clear! +")+(10+lvl*10));}}
function flag(i){if(op[i]||next>0)return;fl[i]=!fl[i];E.beep(fl[i]?700:400,.06,"square",.1,1.2);}
function cen(i){return[OX+(i%C)*CS+CS/2,OY+Math.floor(i/C)*CS+CS/2];}
function at(x,y){var c=Math.floor((x-OX)/CS),r=Math.floor((y-OY)/CS);return c>=0&&c<C&&r>=0&&r<R?r*C+c:-1;}
function flower(x,y,n){var col=NC[n];for(var k=0;k<n;k++){var a=k/n*6.2832-1.57;E.circle(x+Math.cos(a)*9,y+Math.sin(a)*9,n>5?5:6.5,col);}
 E.circle(x,y,8,"#ffe066");E.text(""+n,x,y+1,11,"#5a3a00",0,900);}
function bee(x,y){E.ball(x,y,14,"#ffd166","#f4a261");E.cx.fillStyle="#3d2b1f";E.cx.fillRect(x-3,y-13,4,26);E.cx.fillRect(x+6,y-11,3,22);
 E.circle(x-8,y-14,6,"rgba(255,255,255,.8)");E.circle(x+8,y-14,6,"rgba(255,255,255,.8)");E.face(x-3,y+2,10,"sad");}
E.game({id:"minesweeper",w:W,h:H,coinDiv:10,
 title:{ru:"Сапёр в цветнике",en:"Flower Bed Sweeper"},
 desc:{ru:"Открывай клетки и выращивай цветы — число лепестков подскажет, сколько рядом спрятано пчёл. Ставь флажки долгим нажатием или в режиме флажка. Не разбуди пчелу!",en:"Open tiles to grow flowers — the petal count tells how many bees hide nearby. Place flags with a long press or flag mode. Don't wake a bee!"},
 buttons:[{label:{ru:"Подсказка",en:"Hint"},ad:true,use:function(){
  if(next>0)return;var c=[];for(var i=0;i<N;i++)if(!op[i]&&!mine[i])c.push(i);if(!c.length)return;
  var k=E.pick(c);fl[k]=false;open(k);var p=cen(k);E.burst(p[0],p[1],"#7ef0a0",14);}}],
 reset:function(){level(1);fm=false;cur=40;kbd=false;skip=false;t=0;},
 cont:function(){if(hit>=0)fl[hit]=true;hit=-1;pd=null;},
 onDown:function(x,y){if(skip){skip=false;return;}kbd=false;
  if(y>64&&y<98&&x>236){fm=!fm;E.beep(600,.06,"triangle",.12);return;}
  var i=at(x,y);if(i>=0)pd={i:i,t:performance.now(),done:false};},
 onUp:function(x,y){if(pd&&!pd.done&&at(x,y)===pd.i){if(fm)flag(pd.i);else open(pd.i);}pd=null;},
 onKey:function(c){var r=Math.floor(cur/C),k=cur%C;
  if(c==="ArrowLeft"||c==="KeyA")k=Math.max(0,k-1);if(c==="ArrowRight"||c==="KeyD")k=Math.min(C-1,k+1);
  if(c==="ArrowUp"||c==="KeyW")r=Math.max(0,r-1);if(c==="ArrowDown"||c==="KeyS")r=Math.min(R-1,r+1);
  cur=r*C+k;kbd=true;if(c==="KeyF")flag(cur);if(c==="Space"||c==="Enter"){skip=true;open(cur);}},
 update:function(dt){t+=dt;
  if(pd&&!pd.done&&E.pointer.down){if(at(E.pointer.x,E.pointer.y)!==pd.i)pd.done=true;
   else if(performance.now()-pd.t>400){pd.done=true;flag(pd.i);}}
  if(next>0){next-=dt;if(next<=0){level(lvl+1);E.toast((E.lang==="ru"?"Уровень ":"Level ")+lvl);}}},
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#a8e6cf");g.addColorStop(1,"#dcedc1");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var s=0;s<6;s++)E.circle((s*83+t*8)%460-30,640+Math.sin(s)*14,22,"rgba(255,255,255,.35)");
  var left=M;for(var i=0;i<N;i++)if(fl[i])left--;
  E.text((E.lang==="ru"?"Уровень ":"Level ")+lvl,16,81,18,"#2d6a4f","left");
  E.ball(130,81,9,"#ffd166","#f4a261");E.text(""+left,145,81,18,"#2d6a4f","left");
  cx.fillStyle=fm?"#ff6b6b":"#52b788";E.rr(236,64,150,34,12);cx.fill();
  E.text(fm?(E.lang==="ru"?"Режим: флажок":"Mode: flag"):(E.lang==="ru"?"Режим: открыть":"Mode: open"),311,82,14,"#fff");
  cx.fillStyle="rgba(45,106,79,.25)";E.rr(OX-5,OY-5,C*CS+10,R*CS+10,14);cx.fill();
  for(i=0;i<N;i++){var p=cen(i),x=p[0]-CS/2+2,y=p[1]-CS/2+2;
   if(op[i]){cx.fillStyle="#fff4e0";E.rr(x,y,CS-4,CS-4,9);cx.fill();if(cnt[i])flower(p[0],p[1],cnt[i]);else E.circle(p[0],p[1],3,"#f6d6ad");}
   else{var gg=cx.createLinearGradient(0,y,0,y+CS);gg.addColorStop(0,"#80ed99");gg.addColorStop(1,"#38a169");cx.fillStyle=gg;E.rr(x,y,CS-4,CS-4,9);cx.fill();
    cx.fillStyle="rgba(255,255,255,.3)";E.rr(x+4,y+3,CS-14,6,3);cx.fill();
    if(i===hit)bee(p[0],p[1]);
    else if(fl[i]){cx.fillStyle="#6b4226";cx.fillRect(p[0]-6,p[1]-12,3,24);cx.fillStyle="#ff4d6d";cx.beginPath();cx.moveTo(p[0]-3,p[1]-12);cx.lineTo(p[0]+12,p[1]-6);cx.lineTo(p[0]-3,p[1]);cx.fill();}}
   if(pd&&pd.i===i&&!pd.done&&E.pointer.down){var k=Math.min(1,(performance.now()-pd.t)/400);cx.strokeStyle="#fff";cx.lineWidth=3;cx.beginPath();cx.arc(p[0],p[1],17,-1.57,-1.57+k*6.28);cx.stroke();}
   if(kbd&&i===cur){cx.strokeStyle="#ff006e";cx.lineWidth=3;E.rr(x-1,y-1,CS-2,CS-2,9);cx.stroke();}}
  if(!placed&&E.state==="play")E.text(E.lang==="ru"?"Долгое нажатие — флажок":"Long press — flag",W/2,OY+R*CS+22,15,"#2d6a4f",0,700);
 }
});
})();
