(function(){
var W=400,H=700,sk=false,tm,boost,acc,bob,fl,st,t,stars=[];
var U=[
 {n:{ru:"Щедрые чаевые",en:"Bigger tips"},b:15,g:1.5,v:1,c:"#ffd166"},
 {n:{ru:"Продавец",en:"Seller"},b:40,g:1.15,v:1,c:"#ff8fab"},
 {n:{ru:"Кофемашина",en:"Coffee machine"},b:250,g:1.15,v:5,c:"#c08552"},
 {n:{ru:"Гриль для хот-догов",en:"Hot-dog grill"},b:1500,g:1.15,v:22,c:"#ff7b54"},
 {n:{ru:"Неоновая вывеска",en:"Neon sign"},b:9000,g:1.15,v:90,c:"#c77dff"},
 {n:{ru:"Банкомат у ларька",en:"ATM nearby"},b:60000,g:1.15,v:400,c:"#4cc9f0"}];
var RY=392,RH=36;
for(var i=0;i<40;i++)stars.push([Math.random()*W,Math.random()*300,Math.random()*1.8+.5,Math.random()*6]);
function D(){return E.data;}
function lv(i){return D().lv[i]||0;}
function price(i){return Math.floor(U[i].b*Math.pow(U[i].g,lv(i)));}
function ips(){var s=0;for(var i=1;i<U.length;i++)s+=lv(i)*U[i].v;return s;}
function mult(){return boost>0?2:1;}
function perTap(){return (1+lv(0)+Math.floor(ips()*.05))*mult();}
function fmt(n){n=Math.floor(n);return n<1e4?""+n:n<1e6?(n/1e3).toFixed(1)+"K":n<1e9?(n/1e6).toFixed(1)+"M":(n/1e9).toFixed(1)+"B";}
function earn(n){D().money+=n;E.add(n);}
function buy(i){var p=price(i);
 if(D().money<p){E.beep(160,.12,"square",.1,.8);E.toast(E.lang==="ru"?"Не хватает рублей":"Not enough rubles");return;}
 D().money-=p;D().lv[i]=lv(i)+1;E.save();E.burst(W/2,RY+i*(RH+2)+RH/2,U[i].c,14);E.beep(660,.15,"triangle",.2,2);}
function tap(x,y){var n=perTap();earn(n);bob=1;fl.push({x:x+E.rnd(-20,20),y:y-10,t:1,s:"+"+fmt(n)});
 if(fl.length>20)fl.shift();E.burst(x,y,"#ffd54a",5,.6);E.beep(700+Math.random()*200,.06,"triangle",.12,1.3);}
E.game({id:"kiosk-clicker",w:W,h:H,coinDiv:100,scoreLabel:{ru:"Рубли",en:"Rubles"},
 title:{ru:"Кликер: Ночной ларёк",en:"Clicker: Night Kiosk"},
 desc:{ru:"Тапай по ларьку и зарабатывай рубли. Покупай улучшения — они приносят доход сами. Каждый час пик длится 3 минуты, а прогресс сохраняется!",en:"Tap the kiosk to earn rubles. Buy upgrades that earn money on their own. Each rush hour lasts 3 minutes, and your progress is saved!"},
 overText:{ru:"Час пик окончен!",en:"Rush hour is over!"},
 buttons:[{label:{ru:"×2 доход 60 с",en:"×2 income 60 s"},ad:true,use:function(){boost=60;}}],
 init:function(){if(!D().lv||!D().lv.length)D().lv=[0,0,0,0,0,0];if(typeof D().money!=="number")D().money=0;tm=180;boost=0;acc=0;bob=0;fl=[];st=0;t=0;},
 reset:function(){this.init();},
 cont:function(){tm=60;},
 onDown:function(x,y){if(sk){sk=false;return;}
  if(x>70&&x<330&&y>130&&y<375){tap(x,y);return;}
  for(var i=0;i<U.length;i++){var ry=RY+i*(RH+2);if(y>ry&&y<ry+RH&&x>12&&x<W-12){buy(i);return;}}},
 onKey:function(c){if(c==="Space"||c==="Enter"){sk=true;tap(200,260);}var m=/^Digit([1-6])$/.exec(c);if(m)buy(+m[1]-1);},
 update:function(dt){
  t+=dt;tm-=dt;if(boost>0)boost-=dt;bob=Math.max(0,bob-dt*5);
  acc+=ips()*mult()*dt;if(acc>=1){var k=Math.floor(acc);acc-=k;earn(k);}
  for(var i=fl.length-1;i>=0;i--){fl[i].t-=dt;fl[i].y-=60*dt;if(fl[i].t<=0)fl.splice(i,1);}
  st+=dt;if(st>3){st=0;E.save();}
  if(tm<=0){tm=0;E.over();}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1b1046");g.addColorStop(.55,"#3d2a7a");g.addColorStop(1,"#2a1d52");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var i=0;i<stars.length;i++){var s=stars[i];cx.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.5+s[3]));E.circle(s[0],s[1],s[2],"#fff");}
  cx.globalAlpha=1;E.circle(340,70,26,"#fff3c4");E.circle(352,62,24,"#2a1d6a");
  cx.fillStyle="#3a3358";cx.fillRect(0,360,W,40);cx.fillStyle="#4b4470";cx.fillRect(0,360,W,5);
  var sc=1+bob*.06;cx.save();cx.translate(200,365);cx.scale(2-sc,sc);cx.translate(-200,-365);
  if(lv(4)>0){cx.shadowColor="#ff4fd8";cx.shadowBlur=18;E.text("24/7",200,118,30,"#ff8bea",0,900);cx.shadowBlur=0;}
  var kg=cx.createLinearGradient(0,170,0,365);kg.addColorStop(0,"#5fd4c8");kg.addColorStop(1,"#2a9d8f");cx.fillStyle=kg;E.rr(90,170,220,195,18);cx.fill();
  for(var j=0;j<6;j++){cx.fillStyle=j%2?"#fff":"#ff5d73";E.rr(82+j*39.3,140,40,42,10);cx.fill();}
  cx.fillStyle="#ff5d73";E.rr(80,134,240,14,7);cx.fill();
  var wg=cx.createLinearGradient(0,195,0,280);wg.addColorStop(0,"#fff6b8");wg.addColorStop(1,"#ffc95c");cx.fillStyle=wg;E.rr(108,195,184,85,10);cx.fill();
  if(lv(1)>0){E.ball(200,252,26,"#ffcf9e","#e8a06a");cx.fillStyle="#6b3e26";E.rr(176,222,48,14,7);cx.fill();E.face(200,256,22);}
  else{E.text(E.lang==="ru"?"ОТКРЫТО":"OPEN",200,238,22,"#c0392b",0,900);}
  cx.fillStyle="#e9c46a";E.rr(98,276,204,14,6);cx.fill();
  if(lv(2)>0){cx.fillStyle="#6d4c41";E.rr(112,252,30,26,5);cx.fill();E.circle(127,262,5,"#fff");cx.strokeStyle="rgba(255,255,255,.6)";cx.lineWidth=3;cx.beginPath();for(var q=0;q<2;q++){var sy=Math.sin(t*3+q)*4;cx.moveTo(122+q*10,248);cx.quadraticCurveTo(116+q*10+sy,238,124+q*10,228);}cx.stroke();}
  if(lv(3)>0){cx.fillStyle="#555";E.rr(252,262,36,16,4);cx.fill();for(var h=0;h<3;h++){cx.fillStyle="#d9634a";E.rr(255+h*11,256+Math.sin(t*6+h)*1.2,8,10,4);cx.fill();}}
  E.face(200,325,40);
  E.circle(160,335,6,"rgba(255,120,150,.5)");E.circle(240,335,6,"rgba(255,120,150,.5)");
  cx.restore();
  if(lv(5)>0){cx.fillStyle="#4cc9f0";E.rr(326,300,46,64,8);cx.fill();cx.fillStyle="#1d3557";E.rr(334,308,30,18,4);cx.fill();E.text("ATM",349,345,12,"#fff");}
  E.text((E.lang==="ru"?"Касса: ":"Cash: ")+fmt(D().money)+" ₽",W/2,66,26,"#ffd54a");
  var mm=Math.floor(Math.max(0,tm)/60),ss=Math.floor(Math.max(0,tm)%60);
  E.text((E.lang==="ru"?"Час пик ":"Rush hour ")+mm+":"+(ss<10?"0":"")+ss+"   "+fmt(ips()*mult())+(E.lang==="ru"?" ₽/с":" ₽/s"),W/2,96,16,tm<20?"#ff8a8a":"#d9d2ff",0,700);
  if(boost>0)E.text("×2  "+Math.ceil(boost)+(E.lang==="ru"?" с":" s"),W-46,124,18,"#7ef0a0");
  for(i=0;i<fl.length;i++){cx.globalAlpha=Math.max(0,fl[i].t);E.text(fl[i].s,fl[i].x,fl[i].y,22,"#ffe066");}
  cx.globalAlpha=1;
  for(i=0;i<U.length;i++){var u=U[i],ry=RY+i*(RH+2),p=price(i),ok=D().money>=p;
   cx.fillStyle=ok?"rgba(255,255,255,.16)":"rgba(255,255,255,.07)";E.rr(12,ry,W-24,RH,12);cx.fill();
   E.ball(34,ry+RH/2,13,u.c);E.text(""+(i+1),34,ry+RH/2+1,12,"#2b1a12");
   E.text(E.tr(u.n)+"  "+(E.lang==="ru"?"ур.":"lv.")+lv(i),56,ry+12,14,"#fff","left",800);
   E.text(i===0?"+1 ₽ "+(E.lang==="ru"?"за тап":"per tap"):"+"+fmt(u.v)+(E.lang==="ru"?" ₽/с":" ₽/s"),56,ry+27,11,"#c9c2f0","left",600);
   cx.fillStyle=ok?"#2fc76a":"#6c6590";E.rr(W-110,ry+5,88,RH-10,10);cx.fill();E.text(fmt(p)+" ₽",W-66,ry+RH/2,14,"#fff");}
  if(E.state==="play"&&E.score===0)E.text(E.lang==="ru"?"Тапай по ларьку!":"Tap the kiosk!",W/2,380,18,"#fff");
 }
});
})();
