/* Doomsday clock: counts down to SITE.thi (config.js) */
(function(){
var EXAM=Date.parse(SITE.thi), LENGTH=SITE.phut*60e3;
var host=document.getElementById("clock"); if(!host)return; if(!EXAM){host.hidden=true;return;}
function f(o){o.timeZone="Asia/Ho_Chi_Minh";return new Intl.DateTimeFormat("vi-VN",o).format(EXAM);}
var DAY=f({day:"2-digit",month:"2-digit",year:"numeric"}),WHEN=f({hour:"2-digit",minute:"2-digit",hour12:false})+" "+f({weekday:"long"}).replace(/^./,function(c){return c.toLowerCase();})+", "+DAY;
var RM={get matches(){return document.documentElement.classList.contains("rm");}},root=document.documentElement;
var U=[["d","ngày"],["h","giờ"],["m","phút"],["s","giây"]];
host.innerHTML='<div class="ck-row" aria-hidden="true">'+U.map(function(u){return '<div class="ck-unit"><div class="ck-num" data-u="'+u[0]+'">'+(u[0]==="d"&&EXAM-Date.now()>=100*864e5?"<i>0</i>":"")+'<i>0</i><i>0</i></div><span>'+u[1]+'</span></div>';}).join("")+'</div><p class="ck-cap"></p>';
var cap=host.querySelector(".ck-cap"),wrap=document.querySelector(".sigil-wrap"),ticks=[],hand;
if(wrap){
  var t="";for(var i=0;i<60;i++)t+='<line x1="300" y1="'+(i%5?-18:-28)+'" x2="300" y2="-6" transform="rotate('+i*6+' 300 300)"/>';
  wrap.insertAdjacentHTML("beforeend",'<svg class="dial" viewBox="0 0 600 600" aria-hidden="true">'+t+'<path class="ck-hand" d="M300 44L308 250L300 300L292 250Z"/></svg>');
  ticks=[].slice.call(wrap.querySelectorAll("line"));hand=wrap.querySelector(".ck-hand");
}
var nums={};U.forEach(function(u){nums[u[0]]=[].slice.call(host.querySelectorAll('[data-u="'+u[0]+'"] i'));});
function put(k,v){var s=String(Math.min(Math.pow(10,nums[k].length)-1,v)).padStart(nums[k].length,"0");nums[k].forEach(function(el,i){
  if(el.textContent===s[i])return;el.textContent=s[i];
  if(!RM.matches&&!document.hidden)el.animate([{transform:"translateY(-22%)",opacity:.25},{transform:"none",opacity:1}],{duration:220,easing:"cubic-bezier(.16,1,.3,1)"});});}
var said="";function say(t){if(t!==said){said=t;cap.textContent=t;}}
function tick(){
  var left=EXAM-Date.now(),s=Math.max(0,Math.ceil(left/1000));
  put("d",Math.floor(s/86400));put("h",Math.floor(s/3600)%24);put("m",Math.floor(s/60)%60);put("s",s%60);
  root.classList.toggle("doom-crit",left<=864e5&&left>-LENGTH);
  say(left>0?"Giờ thi: "+WHEN:left>-LENGTH?"Giờ thi đã điểm. Bình tĩnh và làm thật tốt!":"Kỳ thi "+DAY+" đã kết thúc.");
  ticks.forEach(function(l,i){l.classList.toggle("on",i<s%60);});
  if(hand)hand.style.transform="rotate("+(-Math.min(1,Math.max(0,left)/(7*864e5))*330)+"deg)";
  setTimeout(tick,left>0?(left%1000||1000)+8:1000);
}
tick();
setInterval(function(){if(document.hidden||RM.matches)return;host.classList.add("glitch");setTimeout(function(){host.classList.remove("glitch");},480);},10000);
})();
