/* Scrollytelling for the home page: scenes reuse the theme's own art (doom-fx.js, doom-glass.js). */
(function(){
var S=window.SITE,root=document.documentElement,K=S.key+":";
var RM={get on(){return root.classList.contains("rm");}};
function get(k,d){try{var v=JSON.parse(localStorage.getItem(K+k));return v==null?d:v;}catch(e){return d;}}
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};

/* ---- the seven layers: one line each that must not be forgotten ---- */
var LAYERS=[
 ["Ch3","Agile Software Development","Manifesto coi trọng vế trái <b>hơn</b> vế phải, không bỏ vế phải. XP giao increment mỗi <b>2 tuần</b>; slide nói team <b>≤ 7</b>, sprint <b>2–4 tuần</b>."],
 ["Scrum Guide","Scrum Guide 2020","Ba trụ cột <b>Transparency · Inspection · Adaptation</b>. Planning 8h, Daily 15', Review 4h, Retro 3h. Chỉ <b>Product Owner</b> được hủy Sprint."],
 ["Ch10","Dependable systems","Availability và Reliability là <b>xác suất</b>; Safety, Security, Resilience là <b>judgment</b>. Redundancy là nhiều bản, diversity là nhiều cách."],
 ["Ch11","Reliability engineering","<b>Fault → Error → Failure</b>. POFOD cho hệ bảo vệ, ROCOF cho giao dịch dày đặc, MTTF cho giao dịch dài, AVAIL cho hệ chạy liên tục."],
 ["Ch12","Safety engineering","Hazard là <b>điều kiện</b>, accident là <b>sự kiện</b>. Fault tree là deductive, top-down. Safety argument dùng <b>proof by contradiction</b>."],
 ["Ch13","Security engineering","CIA. Bốn loại threat: <b>Interception, Interruption, Modification, Fabrication</b>. Gây tắt hệ thống có thể chính là mục tiêu tấn công."],
 ["Ch14","Resilience engineering","4R: <b>Recognition → Resistance → Recovery → Reinstatement</b>. Resilience là judgment, không có metric để đo."]
];
var done=get("done",{}),wrong=get("wrong",[]),best=get("best",{});
var nDone=LAYERS.filter(function(_,i){return done[i+1];}).length;
var bestVals=Object.keys(best).map(function(k){return +best[k];}).filter(function(v){return !isNaN(v);});
var top=bestVals.length?Math.max.apply(null,bestVals):null;
var fmt=function(v){return String(v).replace(".",",");};

/* ---- progress shown on the entry cards ---- */
$$('[data-meta="kt"]').forEach(function(e){e.textContent=nDone?"Đã ôn "+nDone+"/"+LAYERS.length+" phần":"Chưa đánh dấu phần nào là đã ôn";});
$$('[data-meta="ld"]').forEach(function(e){e.textContent=top==null?"Chưa làm bài nào":"Điểm cao nhất "+fmt(top)+"/10"+(wrong.length?" · còn "+wrong.length+" câu sai":" · không còn câu sai");});

/* ---- art from the theme ---- */
var art=window.DoomFX&&DoomFX.art;
if(art)$$("[data-art]").forEach(function(h){h.innerHTML=art[h.dataset.art]||"";});
if(window.DoomGlass&&!document.getElementById("gl1"))document.body.insertAdjacentHTML("beforeend",DoomGlass.defs);

var list=$("#layers");
if(list)list.innerHTML=LAYERS.map(function(l,i){var n=i+1,on=!!done[n];
  return '<li class="layer"><a class="pane'+(on?" lit":"")+'" href="on-tap-kien-thuc.html#c'+n+'" aria-label="'+S.donVi+" "+n+(on?", đã ôn":", chưa ôn")+'">'+(window.DoomGlass?DoomGlass.svg(n):"")+'</a>'+
  '<div><span class="kick">Lớp '+n+" · "+l[0]+'</span><h3>'+l[1]+'</h3><p>'+l[2]+'</p>'+
  '<a class="go" href="on-tap-kien-thuc.html#c'+n+'">Ôn phần này → <span class="st-chip'+(on?" on":"")+'">'+(on?"Đã ôn":"Chưa ôn")+'</span></a></div></li>';}).join("");
var litN=$("#litN");if(litN)litN.textContent=nDone===LAYERS.length?"Cả bảy lớp đã sáng. Ra trận thôi.":"Đã thắp "+nDone+"/"+LAYERS.length+" lớp";

/* ---- the trap-setter knows your record ---- */
var ty=$("#tyStat"),tb=$("#tyBest"),go=$("#tyGo");
if(ty&&wrong.length)ty.innerHTML="Hắn đang giữ <b>"+wrong.length+" câu</b> bạn từng trả lời sai. Trả lời đúng câu nào, câu đó được gỡ khỏi tay hắn.";
if(tb&&top!=null){tb.hidden=false;tb.innerHTML="Điểm cao nhất của bạn: <b>"+fmt(top)+"/10</b>. Cần từ <b>"+S.diemThang+"</b> để đẩy lùi hắn.";}
if(go&&wrong.length){go.href="on-tap-cau-hoi.html#wrong";go.textContent="Phục thù: ôn "+wrong.length+" câu sai →";}

/* ---- live numbers ---- */
var hasQ=typeof EXAMS!=="undefined",hasF=typeof FLASH!=="undefined";
var nQ=hasQ?EXAMS.reduce(function(a,e){return a+e.qs.length;},0):270,nF=hasF?FLASH.reduce(function(a,s){return a+s.cards.length;},0):37;
var COUNT={q:nQ,p:LAYERS.length,f:nF};
$$("[data-qn]").forEach(function(e){e.textContent=nQ;});
var EXAM=Date.parse(S.thi);
function left(){var ms=EXAM-Date.now();if(!(ms>0))return null;var d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;
  return d?d+" ngày "+h+" giờ":h?h+" giờ "+m+" phút":m+" phút";}
function tickLeft(){var t=left();$$("[data-left]").forEach(function(e){e.textContent=t||"0 phút";});
  var sr=$("#leftSr");if(sr)sr.textContent=t?"Còn "+t+" đến giờ thi.":"";}
tickLeft();setInterval(tickLeft,30000);
function countUp(el){var to=COUNT[el.dataset.count]||0;if(RM.on||el._c){el.textContent=to;return;}el._c=1;var t0=performance.now();
  (function f(t){var k=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-k,4);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f);})(t0);}

/* ---- reveals ---- */
var IO="IntersectionObserver" in window;
function reveal(el){el.classList.add("in");$$("[data-count]",el).forEach(countUp);}
var revealables=$$(".beat-card,.layer");
if(IO&&!RM.on){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){reveal(e.target);io.unobserve(e.target);}});},{threshold:.25,rootMargin:"0px 0px -8% 0px"});revealables.forEach(function(el){io.observe(el);});}
else revealables.forEach(reveal);
var dawn=$("#s5");
if(dawn){var dscene=$(".scene",dawn);
  var dio=IO&&new IntersectionObserver(function(es){if(es[0].isIntersecting){dawn.classList.add("in");dscene&&dscene.classList.add("in");dio.disconnect();}},{threshold:.35});
  if(dio&&!RM.on)dio.observe(dawn);else{dawn.classList.add("in");dscene&&dscene.classList.add("in");}}

/* ---- scroll-scrubbed stages: --p runs 0→1 while the stage is pinned ---- */
var scrubs=$$("[data-scrub]"),ecl=$("#s2 .scene"),ticking=false;
function frame(){ticking=false;var vh=innerHeight;
  scrubs.forEach(function(s){var r=s.getBoundingClientRect();if(r.bottom<-vh||r.top>vh*2)return;
    var p=RM.on?1:Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-vh)));s.style.setProperty("--p",p.toFixed(4));});
  if(ecl){var r=$("#s2").getBoundingClientRect(),p=-r.top/Math.max(1,r.height-vh);ecl.classList.toggle("in",RM.on||p>.42);}
}
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(frame);}}
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);
new MutationObserver(onScroll).observe(root,{attributes:true,attributeFilter:["class"]});
frame();

/* ---- where am I: side rail on wide screens, quick pill on phones ---- */
var rail=$$(".rail a"),pill=$(".pill"),secs=rail.map(function(a){return $(a.getAttribute("href"));});
function where(){var vh=innerHeight,cur=0;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<vh*.5)cur=i;});
  rail.forEach(function(a,i){a.classList.toggle("on",i===cur);if(i===cur)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");});
  var dark=secs[cur]&&secs[cur].classList.contains("st");$(".rail")&&$(".rail").style.setProperty("--rail",dark?"#f1ebe7":"");
  if(pill){var h=secs[0].getBoundingClientRect().bottom>vh*.35,d=secs[4]&&secs[4].getBoundingClientRect().top<vh*.85;if(h||d)pill.setAttribute("data-hide","");else pill.removeAttribute("data-hide");}}
addEventListener("scroll",function(){requestAnimationFrame(where);},{passive:true});where();
})();
