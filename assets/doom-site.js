/* Chạy trước khi vẽ trang: sáng/tối, chuyển động, điền tên môn từ config.js */
(function(){
var d=document.documentElement,S=window.SITE,K=S.key+":";
function get(k){try{return localStorage.getItem(K+k);}catch(e){return null;}}
d.dataset.theme=get("theme")||"dark";
var m=get("motion");d.classList.toggle("rm",m?m==="off":matchMedia("(prefers-reduced-motion: reduce)").matches);
document.title=(d.dataset.title||"Ôn thi")+" "+S.ten;
document.addEventListener("DOMContentLoaded",function(){
  document.querySelectorAll("[data-site]").forEach(function(e){e.textContent=S[e.dataset.site]||"";});
  document.getElementById("themeBtn").onclick=function(){var t=d.dataset.theme==="dark"?"light":"dark";d.dataset.theme=t;try{localStorage.setItem(K+"theme",t);}catch(e){}};
});
})();
