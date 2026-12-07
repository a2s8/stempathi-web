var GF='all',GA='';function tog(tr){var d=tr.nextElementSibling;d.style.display=d.style.display=='none'?'':'none'}
function gapply(){document.querySelectorAll('#GRID tbody tr.r').forEach(function(tr){var have=/c-(green)\b/.test(tr.className),gap=tr.classList.contains('k8')&&!have;
var ok=(GF=='all'||(GF=='gap'&&gap)||(GF=='have'&&(have||/c-(yellow|blue)/.test(tr.className)))||(GF=='bug'&&tr.classList.contains('hasbug')))&&(!GA||tr.classList.contains('a-'+GA));
tr.style.display=ok?'':'none';if(!ok)tr.nextElementSibling.style.display='none'});
document.querySelectorAll('#GRID tr.sh').forEach(function(sh){var n=sh.nextElementSibling,any=false;while(n&&!n.classList.contains('sh')){if(n.classList.contains('r')&&n.style.display!='none')any=true;n=n.nextElementSibling}sh.style.display=any?'':'none'})}
function gf(m,b){GF=m;document.querySelectorAll('.gbtns button:not(.ab)').forEach(function(x){x.classList.remove('on')});b.classList.add('on');gapply()}
function ga(m,b){GA=m;document.querySelectorAll('.gbtns button.ab').forEach(function(x){x.classList.remove('on')});b.classList.add('on');gapply()}
document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('#GRID tr.r').forEach(function(tr){tr.setAttribute('tabindex','0');tr.addEventListener('click',function(){tog(tr)});tr.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(tr)}})});
document.querySelectorAll('#GRID [data-gf]').forEach(function(b){b.addEventListener('click',function(){gf(b.getAttribute('data-gf'),b)})})});