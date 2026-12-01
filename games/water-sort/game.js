(function(){
var W=400,H=700,CAP=4,UH=30,TW=42,NECK=16;
var COL=[["#ff4d6d","#c9184a"],["#ffb703","#e07b00"],["#ffe14d","#d4b000"],["#4ade80","#16a34a"],["#38bdf8","#0369a1"],["#a78bfa","#6d28d9"],["#f472b6","#be185d"],["#2dd4bf","#0f766e"],["#a3e635","#4d7c0f"],["#fb923c","#9a3412"],["#93c5fd","#3b5bdb"]];
var kbArrow=false,tubes,lvl,sel,hist,anim,extra,winT,stuckT,cur,kb,kbFlag,t,lay,bub;
function tr2(r,e){return E.lang==="ru"?r:e;}
function top(a){return a[a.length-1];}
function uni(a){for(var i=1;i<a.length;i++)if(a[i]!==a[0])return false;return true;}
function full1(a){return a.length===CAP&&uni(a);}
function canPour(a,b){return a.length>0&&b.length<CAP&&(!b.length||top(b)===top(a));}
function solved(ts){for(var i=0;i<ts.length;i++){var a=ts[i];if(a.length&&!full1(a))return false;}return true;}
function clone(ts){return ts.map(function(a){return a.slice();});}
function key(ts){return ts.map(function(a){return a.join(",");}).sort().join("|");}
function solve(ts,lim){
 var seen={},nodes=0,st=clone(ts);
 function dfs(){
  if(solved(st))return true;if(++nodes>lim)return false;
  var k=key(st);if(seen[k])return false;seen[k]=1;
  for(var a=0;a<st.length;a++){var A=st[a];if(!A.length||full1(A))continue;var emptied=false;
   for(var b=0;b<st.length;b++){if(a===b)continue;var B=st[b];if(!canPour(A,B))continue;
    if(!B.length){if(uni(A)||emptied)continue;emptied=true;}
    var c=top(A),n=0;while(A.length&&top(A)===c&&B.length<CAP){B.push(A.pop());n++;}
    var r=dfs();for(var i=0;i<n;i++)A.push(B.pop());if(r)return true;if(nodes>lim)return false;}}
  return false;}
 return dfs();
}
function nColors(l){return Math.min(10,3+Math.floor((l-1)/2));}
function gen(){
 var n=nColors(lvl),ts,tries=0;
 do{var a=[],c,i;for(c=0;c<n;c++)for(i=0;i<CAP;i++)a.push(c);
  for(i=a.length-1;i>0;i--){var j=E.ri(0,i),x=a[i];a[i]=a[j];a[j]=x;}
  ts=[];for(c=0;c<n;c++)ts.push(a.slice(c*CAP,c*CAP+CAP));ts.push([]);ts.push([]);
  var bad=false;for(c=0;c<n;c++)if(uni(ts[c]))bad=true;tries++;
 }while((bad||!solve(ts,40000))&&tries<60);
 if(tries>=60){ts=[];for(c=0;c<n;c++){ts.push([c,c,c,c]);}ts.push([]);ts.push([]);
  // fallback: scramble by legal forward moves from solved (always reversible-solvable via undo logic of pours of 1 unit)
  for(var s=0;s<400;s++){var p=E.ri(0,ts.length-1),q=E.ri(0,ts.length-1);if(p!==q&&ts[p].length&&ts[q].length<CAP)ts[q].push(ts[p].pop());}
  if(!solve(ts,200000)){ts=[];for(c=0;c<n;c++)ts.push([c,c,c,c]);ts.push([]);ts.push([]);var z=ts[0].pop();ts[n].push(z);}}
 return ts;
}
function layout(){
 var n=tubes.length,rows=n>6?2:1,per=Math.ceil(n/rows),th=CAP*UH+NECK+10,sp=Math.min(62,(W-20)/per);lay=[];
 var y0=rows===1?270:180,gapY=th+60;
 for(var i=0;i<n;i++){var r=rows===1?0:(i<per?0:1),inRow=rows===1?n:(r===0?per:n-per),k=r===0?i:i-per;
  var x=W/2+(k-(inRow-1)/2)*sp-TW/2;lay.push({x:x,y:y0+r*gapY,h:th});}
}
function startLevel(){tubes=gen();extra=0;hist=[];sel=-1;anim=null;winT=0;stuckT=0;cur=0;layout();}
function addTube(){
 if(extra>=2){E.toast(tr2("Больше нельзя","No more room"));return false;}
 extra++;tubes.push([]);for(var i=0;i<hist.length;i++)hist[i].push([]);layout();stuckT=0;
 E.beep(660,.2,"sine",.18,1.6);E.burst(lay[tubes.length-1].x+TW/2,lay[tubes.length-1].y+60,"#fff",14);return true;
}
function finishAnim(){if(!anim)return;anim=null;}
function anyMove(){
 for(var a=0;a<tubes.length;a++){var A=tubes[a];if(!A.length||full1(A))continue;
  for(var b=0;b<tubes.length;b++){if(a!==b&&canPour(A,tubes[b])&&!(uni(A)&&!tubes[b].length))return true;}}
 return false;
}
function tap(i){
 if(winT>0)return;finishAnim();
 if(i<0){sel=-1;return;}
 if(sel<0){if(tubes[i].length){sel=i;E.beep(520,.05,"triangle",.1);}return;}
 if(sel===i){sel=-1;return;}
 var A=tubes[sel],B=tubes[i];
 if(!canPour(A,B)){if(tubes[i].length){sel=i;E.beep(200,.08,"square",.06,.8);}else sel=-1;return;}
 hist.push(clone(tubes));if(hist.length>60)hist.shift();
 var c=top(A),n=0;while(A.length&&top(A)===c&&B.length<CAP){B.push(A.pop());n++;}
 anim={a:sel,b:i,c:c,n:n,t:0};sel=-1;
 E.beep(380+B.length*70,.18,"sine",.16,1.4);
 if(full1(B)){var L=lay[i];E.burst(L.x+TW/2,L.y+20,COL[c][0],16);E.beep(880,.2,"triangle",.15,1.5);}
 if(solved(tubes)){winT=1.3;E.add(1);E.data.lvl=lvl+1;E.data.coins+=2;E.save();E.lb(Math.floor(E.data.best));E.hud();
  E.toast(tr2("Уровень пройден!","Level complete!"));E.beep(700,.4,"sine",.2,2);
  for(var k=0;k<tubes.length;k++)E.burst(lay[k].x+TW/2,lay[k].y+40,COL[k%COL.length][0],8,1.3);}
 else if(!anyMove())stuckT=1.2;
}
function hit(x,y){
 for(var i=0;i<lay.length;i++){var L=lay[i];if(x>L.x-8&&x<L.x+TW+8&&y>L.y-30&&y<L.y+L.h+20)return i;}
 return -1;
}
function init(){lvl=E.data.lvl||1;t=0;kb=false;kbFlag=false;bub=[];for(var i=0;i<16;i++)bub.push({x:Math.random()*W,y:Math.random()*H,r:4+Math.random()*10,s:10+Math.random()*25});startLevel();}
E.game({id:"water-sort",w:W,h:H,coinDiv:1,
 title:{ru:"Радужные колбы",en:"Rainbow Flasks"},
 desc:{ru:"Нажми на пробирку, потом на другую — вода перельётся, если сверху тот же цвет или пробирка пуста. Собери в каждой пробирке один цвет!",en:"Tap a tube, then another to pour — water flows onto the same color or into an empty tube. Make every tube hold a single color!"},
 scoreLabel:{ru:"Уровни",en:"Levels"},
 overText:{ru:"Ходов больше нет",en:"No moves left"},
 buttons:[
  {label:{ru:"Отменить",en:"Undo"},use:function(){if(winT>0)return;finishAnim();if(!hist.length){E.toast(tr2("Нечего отменять","Nothing to undo"));return;}tubes=hist.pop();sel=-1;stuckT=0;E.beep(300,.08,"triangle",.1,.8);}},
  {label:{ru:"Заново",en:"Restart"},use:function(){if(winT>0)return;if(hist.length)tubes=clone(hist[0]);hist=[];sel=-1;anim=null;stuckT=0;layout();E.beep(400,.1,"triangle",.1);}},
  {label:{ru:"Ещё пробирка",en:"Extra tube"},ad:true,use:function(){addTube();}}],
 init:init,
 reset:function(){init();},
 cont:function(){stuckT=0;sel=-1;anim=null;if(!addTube()&&hist.length){tubes=clone(hist[0]);hist=[];}},
 onKey:function(k){
  var d=k.match(/^Digit(\d)$/)||k.match(/^Numpad(\d)$/);
  if(d){var i=(+d[1]+9)%10;if(i<tubes.length){kb=true;cur=i;tap(i);}return;}
  if(k==="Space"||k==="Enter"){kb=true;kbFlag=true;tap(cur);}
  if(/^(Arrow|Key[WASD]$)/.test(k))kbArrow=true;
  if(k==="KeyZ"||k==="Backspace"){if(hist.length&&winT<=0){finishAnim();tubes=hist.pop();sel=-1;stuckT=0;}}
 },
 onSwipe:function(d){
  if(!kbArrow)return;kbArrow=false;kb=true;var n=tubes.length,per=n>6?Math.ceil(n/2):n;
  if(d==="left")cur=(cur+n-1)%n;else if(d==="right")cur=(cur+1)%n;
  else if(n>6){cur=cur<per?Math.min(n-1,cur+per):cur-per;}
 },
 onDown:function(x,y){if(kbFlag){kbFlag=false;return;}kb=false;tap(hit(x,y));},
 update:function(dt){
  t+=dt;
  for(var i=0;i<bub.length;i++){var b=bub[i];b.y-=b.s*dt;if(b.y<-20){b.y=H+20;b.x=Math.random()*W;}}
  if(anim){anim.t+=dt/.35;if(anim.t>=1)anim=null;}
  if(winT>0){winT-=dt;if(winT<=0){lvl++;startLevel();}return;}
  if(stuckT>0){stuckT-=dt;if(stuckT<=0){if(!anyMove()&&!solved(tubes)){E.shake(.2);E.over();}}}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#5ec8ff");g.addColorStop(.55,"#8f7bff");g.addColorStop(1,"#ff8ad8");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var i=0;i<bub.length;i++){var b=bub[i];cx.strokeStyle="rgba(255,255,255,.35)";cx.lineWidth=2;cx.beginPath();cx.arc(b.x,b.y,b.r,0,6.2832);cx.stroke();E.circle(b.x-b.r*.35,b.y-b.r*.35,b.r*.22,"rgba(255,255,255,.5)");}
  E.text(tr2("Уровень ","Level ")+lvl,W/2,92,30,"#fff",null,900);
  E.text(tr2("Цветов: ","Colors: ")+nColors(lvl),W/2,124,15,"rgba(255,255,255,.85)",null,700);
  for(i=0;i<tubes.length;i++)drawTube(cx,i);
  if(anim)drawStream(cx);
  var msg=hist.length===0&&lvl===1?tr2("Нажми на пробирку, затем на другую","Tap a tube, then another one"):"";
  if(stuckT>0)msg=tr2("Ходов нет!","No moves!");
  if(msg){cx.fillStyle="rgba(0,0,0,.25)";E.rr(30,590,W-60,36,18);cx.fill();E.text(msg,W/2,608,16,"#fff",null,800);}
 }
});
function amt(i){ // visual units per tube during animation
 var a=tubes[i].length;if(!anim)return a;var p=Math.min(1,anim.t*1.4);
 if(i===anim.a)return a+anim.n*(1-p);if(i===anim.b)return a-anim.n*(1-p);return a;
}
function drawTube(cx,i){
 var L=lay[i],x=L.x,y=L.y,a=tubes[i],lift=(i===sel?-22:0);
 if(winT>0)lift=Math.sin(t*10+i)*4;
 y+=lift;var bot=y+L.h,inner=TW-8,ix=x+4;
 if(kb&&i===cur){cx.strokeStyle="#ffe14d";cx.lineWidth=4;E.rr(x-8,y-12,TW+16,L.h+20,18);cx.stroke();}
 cx.fillStyle="rgba(0,0,0,.15)";cx.beginPath();cx.ellipse(x+TW/2,L.y+L.h+10,TW*.6,6,0,0,6.2832);cx.fill();
 // glass back
 tubePath(cx,x,y,L.h);cx.fillStyle="rgba(255,255,255,.22)";cx.fill();
 cx.save();tubePath(cx,x+4,y,L.h-4,TW-8);cx.clip();
 var v=amt(i),units=a.slice();
 if(anim&&i===anim.a){for(var k=0;k<anim.n;k++)units.push(anim.c);}
 var yy=bot-4;
 for(k=0;k<units.length;k++){
  var h=UH;if(k>=v)break;if(k+1>v)h=UH*(v-k);
  var c=COL[units[k]],gg=cx.createLinearGradient(ix,0,ix+inner,0);gg.addColorStop(0,c[1]);gg.addColorStop(.35,c[0]);gg.addColorStop(1,c[1]);
  cx.fillStyle=gg;cx.fillRect(ix,yy-h,inner,h+1);
  if(k===Math.ceil(v)-1||k===units.length-1){cx.fillStyle="rgba(255,255,255,.35)";cx.fillRect(ix,yy-h,inner,3);}
  yy-=h;}
 cx.restore();
 // glass outline + shine
 tubePath(cx,x,y,L.h);cx.strokeStyle="rgba(255,255,255,.9)";cx.lineWidth=3;cx.stroke();
 cx.fillStyle="rgba(255,255,255,.45)";E.rr(x+7,y+NECK+4,5,L.h-NECK-26,3);cx.fill();
 cx.fillStyle="rgba(255,255,255,.95)";E.rr(x-5,y-2,TW+10,8,4);cx.fill();
 if(full1(a)&&!(anim&&anim.b===i&&anim.t<.7))E.face(x+TW/2,bot-UH*1.6,15);
}
function tubePath(cx,x,y,h,w){w=w||TW;var r=w/2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+w,y);cx.lineTo(x+w,y+h-r);cx.arc(x+r,y+h-r,r,0,Math.PI);cx.closePath();}
function drawStream(cx){
 var A=lay[anim.a],B=lay[anim.b],p=anim.t;if(p>.75)return;
 var x1=A.x+TW/2,y1=A.y-26,x2=B.x+TW/2,yb=B.y+B.h-4-tubes[anim.b].length*UH;
 cx.strokeStyle=COL[anim.c][0];cx.lineWidth=7;cx.lineCap="round";cx.beginPath();cx.moveTo(x1,y1);
 cx.quadraticCurveTo((x1+x2)/2,Math.min(y1,B.y)-70,x2,B.y-4);cx.lineTo(x2,Math.max(B.y,yb));cx.stroke();
 E.circle(x1,y1,7,COL[anim.c][0]);
}
})();
