(function(){if(location.pathname.indexOf('gloss-detailing')>-1)return;document.querySelectorAll('footer span').forEach(function(s){if(s.textContent.indexOf('Mike Vazovsky')>-1)s.textContent='Демо-версия сайта · студия «Произошло по делу»'})})();
(function(){var f=document.getElementById('bf');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f),L=[];L.push(f.dataset.h);
f.querySelectorAll('[name]').forEach(function(el){var v=(d.get(el.name)||'').toString().trim();if(v)L.push(el.dataset.l+': '+v)});
var u='https://wa.me/'+f.dataset.wa+'?text='+encodeURIComponent(L.join('\n'));window.open(u,'_blank')});
var t=f.querySelector('input[type=date]');if(t){var n=new Date();t.min=n.toISOString().slice(0,10)}})();
