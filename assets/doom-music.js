/* Background music through the official YouTube player (no audio file is stored here). Off until the visitor turns it on. */
(function(){
var VIDEO=SITE.nhac&&SITE.nhac.id,KEY=SITE.key+":music",themeBtn=document.getElementById("themeBtn"); if(!themeBtn||!VIDEO)return;
var b=document.createElement("button");b.type="button";b.id="musicBtn";b.className="theme-btn music-btn";
b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path class="m-on" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/><path class="m-off" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
themeBtn.before(b);
var panel,msg,player,ready=false,on=false,wait=null;
function read(){try{return JSON.parse(sessionStorage.getItem(KEY))||{};}catch(e){return {};}}
function save(){var t=read().t||0;try{if(ready)t=player.getCurrentTime()||t;}catch(e){}try{sessionStorage.setItem(KEY,JSON.stringify({on:on,t:t}));}catch(e){}}
function ui(){b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"Tắt nhạc":"Bật nhạc");b.title=on?"Tắt nhạc":"Bật nhạc";document.documentElement.classList.toggle("music-on",on);}
function note(h){msg.innerHTML=h;msg.hidden=!h;}
var LINK='<a href="https://www.youtube.com/watch?v='+VIDEO+'" target="_blank" rel="noopener">Mở trên YouTube</a>';
function build(){
  panel=document.createElement("aside");panel.className="music-panel";panel.setAttribute("aria-label","Trình phát nhạc");
  panel.innerHTML='<div class="mp-bar"><span></span></div><div class="mp-video"><div id="ytp"></div></div><p class="mp-msg" hidden></p>';
  panel.querySelector(".mp-bar span").textContent=SITE.nhac.ten||"Nhạc nền";document.body.appendChild(panel);msg=panel.querySelector(".mp-msg");
  if(location.protocol==="file:"){note("YouTube chỉ phát khi mở trang qua mạng, không phát từ tệp trên máy. "+LINK);return;}
  window.onYouTubeIframeAPIReady=function(){
    player=new YT.Player("ytp",{width:"100%",height:"200",videoId:VIDEO,
      playerVars:{autoplay:1,playsinline:1,rel:0,start:Math.floor(read().t||0)},
      events:{
        onReady:function(){ready=true;player.setVolume(60);if(on)play();else player.pauseVideo();},
        onStateChange:function(e){if(e.data===YT.PlayerState.PLAYING){clearTimeout(wait);note("");if(!on)player.pauseVideo();}
          if(e.data===YT.PlayerState.ENDED&&on)player.loadVideoById(VIDEO,0);},
        onError:function(){note("Không phát được video này. "+LINK);}}});
  };
  var s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=function(){note("Không tải được YouTube. Kiểm tra mạng rồi thử lại.");};document.head.appendChild(s);
}
var restarted=false;
function play(){
  player.playVideo();clearTimeout(wait);
  // browsers may block sound until the first tap on a new page
  wait=setTimeout(function(){if(!on||player.getPlayerState()===1||player.getPlayerState()===3)return;
    note("Chạm vào trang để phát tiếp nhạc.");
    document.addEventListener("pointerdown",function(){if(on)restart();},{once:true});
    if(!restarted&&read().t>0)restart();},3000);
}
// resuming mid-song can stall, so fall back to the beginning
function restart(){if(player.getPlayerState()===1)return;restarted=true;player.loadVideoById(VIDEO,0);}
function set(v){on=v;if(on){if(!panel)build();else if(ready)play();}else if(ready){clearTimeout(wait);player.pauseVideo();}
  if(panel)panel.hidden=!on;save();ui();}
b.onclick=function(){set(!on);};
addEventListener("pagehide",save);
ui();if(read().on)set(true);
})();
