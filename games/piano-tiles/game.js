(function(){
var W=400,H=700,NC=4,CWD=100,RH=150,Y0=H-70-RH,rows,next,scroll,rate,started,slow,pause,t,bad,keySkip,fx;
var N={C4:261.63,D4:293.66,E4:329.63,F4:349.23,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,G3:196};
var MEL=("E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4 "+
 "C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4 G4 G4 F4 F4 E4 E4 D4 G4 G4 F4 F4 E4 E4 D4 "+
 "C5 B4 A4 G4 A4 B4 C5 E5 D5 C5 B4 A4 G4 E4 G4 C5").split(" ");
var TC=["#ff6b9d","#ffa94d","#4dabf7","#69db7c","#b197fc","#ffd43b"];
function top(i){return Y0-i*RH+scroll;}
E.game({id:"piano-tiles",w:W,h:H,coinDiv:10,
 title:{ru:"Клавишный спринт",en:"Key Sprint"},
 desc:{ru:"Нажимай чёрные клавиши по порядку снизу вверх — и зазвучит мелодия! Не пропускай клавиши и не нажимай на белые. Темп всё быстрее! На клавиатуре: D F J K или 1–4.",en:"Tap the black tiles in order from the bottom up and a melody will play! Don't miss a tile and don't tap the white ones. The tempo keeps rising! Keyboard: D F J K or 1–4."},
 scoreLabel:{ru:"Клавиши",en:"Tiles"},
 buttons:[{label:{ru:"Медленнее",en:"Slow down"},ad:true,use:function(){slow=6;}}],
 init:function(){E.G.reset();},
 reset:function(){rows=[];next=0;scroll=0;rate=2;started=false;slow=0;pause=0;t=0;bad=null;keySkip=false;fx=[];fill();},
 cont:function(){bad=null;scroll=Math.max(0,(next-1)*RH);rate=Math.max(2,rate*.85);pause=1.6;started=true;fx=[];fill();},
 onKey:function(c){
  if(c==="Space"||c==="Enter"){keySkip=true;return;}
  var m={KeyD:0,KeyF:1,KeyJ:2,KeyK:3,Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3};
  if(m[c]!==undefined)press(next,m[c]);
 },
 onDown:function(x,y){
  if(keySkip){keySkip=false;return;}
  var c=E.clamp(Math.floor(x/CWD),0,NC-1);
  for(var i=Math.max(0,next-2);i<rows.length;i++){var ty=top(i);if(y>=ty&&y<ty+RH){if(i>=next)press(i,c);return;}}
 },
 update:function(dt){
  t+=dt;if(slow>0)slow-=dt;
  for(var k=fx.length-1;k>=0;k--){fx[k].t-=dt;if(fx[k].t<=0)fx.splice(k,1);}
  if(pause>0){pause-=dt;return;}
  if(!started)return;
  scroll+=RH*rate*(slow>0?.55:1)*dt;fill();
  if(top(next)>H-60){bad={i:next,c:rows[next].c,miss:true};scroll-=top(next)-(H-RH-80);fail();}
 },
 draw:function(cx){
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffe3f1");g.addColorStop(.5,"#e7f0ff");g.addColorStop(1,"#e3fff3");cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var c=0;c<NC;c++){cx.fillStyle=c%2?"rgba(255,255,255,.55)":"rgba(255,255,255,.8)";cx.fillRect(c*CWD,0,CWD,H);}
  var i0=Math.max(0,Math.floor((scroll+Y0-H)/RH)),i;
  cx.fillStyle="rgba(120,130,190,.25)";
  for(i=i0;i<rows.length;i++){var ty=top(i);if(ty>H)continue;if(ty+RH<0)break;cx.fillRect(0,ty+RH-1,W,2);}
  for(c=1;c<NC;c++)cx.fillRect(c*CWD-1,0,2,H);
  for(i=i0;i<rows.length;i++){ty=top(i);if(ty>H)continue;if(ty+RH<0)break;var r=rows[i],x=r.c*CWD;
   if(r.done){cx.globalAlpha=.55;cx.fillStyle=TC[i%TC.length];E.rr(x+5,ty+5,CWD-10,RH-10,14);cx.fill();cx.globalAlpha=1;
    E.text("♪",x+CWD/2,ty+RH/2,40,"#fff");}
   else{var tg=cx.createLinearGradient(0,ty,0,ty+RH);tg.addColorStop(0,"#3d4166");tg.addColorStop(1,"#15172b");
    cx.fillStyle="rgba(0,0,0,.18)";E.rr(x+7,ty+10,CWD-10,RH-10,14);cx.fill();
    cx.fillStyle=tg;E.rr(x+4,ty+4,CWD-8,RH-8,14);cx.fill();
    cx.fillStyle="rgba(255,255,255,.12)";E.rr(x+12,ty+12,CWD-24,22,10);cx.fill();
    if(i===0&&!started){E.text(E.lang==="ru"?"СТАРТ":"START",x+CWD/2,ty+RH/2,E.lang==="ru"?21:22,"#ffd43b");}
    else E.circle(x+CWD/2,ty+RH-30,6,i===next?"#ffd43b":"rgba(255,255,255,.25)");}
  }
  for(var k=0;k<fx.length;k++){var f=fx[k],fy=top(f.i);cx.globalAlpha=f.t/.35;cx.strokeStyle="#fff";cx.lineWidth=6;
   var s=(1-f.t/.35)*14;E.rr(f.c*CWD+4-s,fy+4-s,CWD-8+s*2,RH-8+s*2,16);cx.stroke();cx.globalAlpha=1;}
  if(bad){ty=top(bad.i);cx.fillStyle=bad.miss?"rgba(255,60,80,.85)":"#ff4d6d";E.rr(bad.c*CWD+4,ty+4,CWD-8,RH-8,14);cx.fill();E.text("✕",bad.c*CWD+CWD/2,ty+RH/2,44,"#fff");}
  if(slow>0&&E.state==="play"){cx.fillStyle="rgba(77,171,247,.85)";E.rr(W/2-70,70,140,32,16);cx.fill();E.text((E.lang==="ru"?"Медленно ":"Slow ")+Math.ceil(slow),W/2,86,17,"#fff");}
  if(pause>0&&E.state==="play"){cx.fillStyle="rgba(20,20,50,.45)";cx.fillRect(0,0,W,H);E.text(String(Math.ceil(pause)),W/2,H/2-60,90,"#ffd43b");
   E.text(E.lang==="ru"?"Приготовься!":"Get ready!",W/2,H/2+10,26,"#fff");}
  if(!started&&E.state==="play"){cx.fillStyle="rgba(0,0,0,.4)";E.rr(30,180,W-60,58,18);cx.fill();
   E.text(E.lang==="ru"?"Жми чёрные клавиши!":"Tap the black tiles!",W/2,209,22,"#fff");}
 }
});
function fill(){
 while(rows.length<next+3||top(rows.length-1)>-RH){var l=rows.length,c=E.ri(0,NC-1);
  if(l&&c===rows[l-1].c&&Math.random()<.6)c=(c+E.ri(1,NC-1))%NC;rows.push({c:c,done:false});}
}
function press(i,c){
 if(E.state!=="play"||pause>0||bad)return;
 if(i!==next){if(rows[i]&&rows[i].c!==c){bad={i:i,c:c};fail();}return;}
 if(rows[i].c!==c){bad={i:i,c:c};fail();return;}
 rows[i].done=true;next++;started=true;fx.push({i:i,c:c,t:.35});
 var f=N[MEL[i%MEL.length]];E.beep(f,.45,"triangle",.32,1);E.beep(f*2,.25,"sine",.07,1);
 E.add(1);rate=Math.min(7,rate+.03);
 if(next%50===0){E.addCoins(2);E.burst(c*CWD+CWD/2,top(i)+RH/2,"#ffd43b",16);}
}
function fail(){E.shake(.3);E.over();}
})();
