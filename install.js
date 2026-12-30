(function(){
var labels=[['正在儲存離線資料…','已可離線遊玩','離線資料未備妥，請連網重新開啟'],['正在保存离线数据…','已可离线游玩','离线数据尚未就绪，请联网重新打开'],['オフライン用データを保存中…','オフラインで遊べます','オンラインでもう一度開いてください'],['Saving for offline play…','Ready to play offline','Offline files unavailable. Reopen while online.']];
var n=0,msg=document.getElementById('offline');
function show(){var l=['zh-Hant','zh-Hans','ja','en'].indexOf(document.documentElement.lang);msg.textContent=labels[l<0?3:l][n];msg.hidden=!document.querySelector('.home')}
new MutationObserver(show).observe(document.getElementById('app'),{childList:true});show();
var timeout=setTimeout(function(){n=2;show()},120000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(){clearTimeout(timeout);n=1;show()}).catch(function(){n=2;show()});else{n=2;show()}
})();