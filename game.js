(function(){
"use strict";
var G=CASE.G,S=CASE.S,M=CASE.M,scenes=G.scenes,langs=['zh-Hant','zh-Hans','ja','en'],el=document.getElementById('app'),ov=document.getElementById('overlay'),warning=document.getElementById('warning');
var pref=(navigator.language||'').toLowerCase(),locale=pref.indexOf('ja')===0?'ja':pref.indexOf('zh')===0?(/hans|cn|sg/.test(pref)?'zh-Hans':'zh-Hant'):pref.indexOf('en')===0?'en':'zh-Hant';
var words={
 volume:['音量','音量','音量','Volume'], master:['總音量','总音量','マスター音量','Master volume'],
 store:['存檔','存档','セーブ','Save'],saved:['已即時存檔','已即时存档','セーブしました','Game saved'],
 saving:['即時存檔','即时存档','クイックセーブ','Quick save'],
 fetch:['讀檔','读档','ロード','Load'], replace:['覆蓋存檔','覆盖存档','上書きする','Overwrite'],
 loadText:['讀取後會取代目前的自動存檔。已解鎖的圖片和結局會保留。','读取后会替换当前的自动存档。已解锁的图片和结局会保留。','ロードすると、現在のオートセーブが上書きされます。解放済みの画像とエンディングは残ります。','Loading replaces your autosave. Unlocked images and endings will stay.'],
 overwriteText:['要將目前進度寫入這個存檔嗎？原有進度會被覆蓋。','要将当前进度写入这个存档吗？原有进度会被覆盖。','現在の進行状況でこのセーブデータを上書きしますか？','Overwrite this save with your current progress?'],
 manual:['手動存檔','手动存档','セーブデータ','Manual save'],
 audioOff:['已靜音','已静音','消音中','Muted'],

 bgm:['音樂','音乐','音楽','Music'],fx:['音效','音效','効果音','Sound effects'],atmo:['環境音','环境音','環境音','Ambience'],
 mute:['全部靜音','全部静音','ミュート','Mute all'],listen:['開啟聲音','开启声音','音を出す','Unmute'],test:['試聽按鍵','试听按键','試し聴き','Test click'],

start:['開始調查','开始调查','調査を始める','Start investigation'],resume:['繼續調查','继续调查','続きから','Continue'],again:['重玩','重玩','最初から','Restart'],home:['主畫面','主画面','タイトルへ','Title'],settings:['設定','设置','設定','Settings'],close:['關閉','关闭','閉じる','Close'],ok:['確定','确定','決定','OK'],cancel:['取消','取消','キャンセル','Cancel'],album:['收藏','收藏','アルバム','Album'],type:['字級','字号','文字サイズ','Text size'],offline:['本機自動存檔','本机自动存档','オートセーブ','Autosave on device'],error:['存檔失敗','存档失败','保存できませんでした','Save failed'],end:['結局','结局','エンディング','Endings'],reset:['重新開始會取代目前進度，已解鎖的結局和圖片會保留。','重新开始会替换当前进度，已解锁的结局和图片会保留。','現在の進行状況を上書きします。解放した結末と画像は残ります。','Restarting replaces your progress. Unlocked endings and art will stay.'],cover:['1998 年，遊戲要我插入第二張光碟。\\n可那個盒子裡，從來都只有一張。','1998 年，游戏要我插入第二张光盘。\\n可那个盒子里，从来都只有一张。','1998年、画面に「2枚目のディスクを入れてください」と出た。\\n箱には、最初から1枚しかなかった。','In 1998, the game asked me to insert Disc 2.\\nThere was only ever one disc in the box.'],fit:['適合螢幕','适合屏幕','全体表示','Fit'],zoom:['放大圖片','放大图片','画像を拡大','Enlarge image'],prev:['上一步','上一步','一つ戻る','Back'],to:['收件人','收件人','宛先','To'],subject:['主旨','主题','件名','Subject'],letter:['陳小滿，讀者信箱 417，列印後寄','陈小满，读者信箱 417，打印后寄','陳小満　読者係417　印刷して郵送','Chen Xiaoman, Readers’ Desk 417. Print and mail.'],person:['陳小滿','陈小满','陳小満','Chen Xiaoman'],lang:['語言','语言','言語','Language'],read:['已讀','已读','既読','Read'],size:['這一回，由你來選。','这一回，由你来选。','今度は、自分で選ぶ。','This time, you get to choose.']};
var state={lang:locale,size:19,found:['cover'],ends:[],pos:null,trail:[]},mode='home',modal='',returnY=0,scale=1,oldY=0,timer=0;
function load(){try{var v=window.RetroSave?RetroSave.read():localStorage.getItem('mail1998.auto');if(!v)return;var x=JSON.parse(v);if(langs.indexOf(x.lang)>=0&&Array.isArray(x.found)&&Array.isArray(x.trail)&&Array.isArray(x.ends)&&(!x.pos||scenes[x.pos.k]))state=x}catch(e){}}
function t(k){return words[k][langs.indexOf(state.lang)].replace(/\\n/g,'\n')}
function txt(x){return x[state.lang]}
function esc(a){return a.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function save(record){if(record&&mode==='read'&&state.pos)state.pos.y=window.scrollY;
 try{var v=JSON.stringify(state);if(window.RetroSave){if(!RetroSave.write(v))throw Error('save')}else localStorage.setItem('mail1998.auto',v);warning.hidden=true}catch(e){warning.innerText=t('error');warning.hidden=false}}
window.saveGame=function(){save(true)};
function allowed(a){var f=state.pos.flags;return (a.requires||[]).every(function(k){return f.indexOf(k)>=0})&&!(a.forbids||[]).some(function(k){return f.indexOf(k)>=0})}
function go(index){var a=scenes[state.pos.k].actions[index];if(!a||!allowed(a))return;state.pos.y=scrollY;
 state.trail.push(state.pos);if(state.trail.length>180)state.trail.shift();var f=state.pos.flags.slice();(a.set||[]).forEach(function(k){if(f.indexOf(k)<0)f.push(k)});f=f.filter(function(k){return (a.clear||[]).indexOf(k)<0});
 state.pos={k:a.goto,flags:f,y:0};draw(0)}
function start(){state.trail=[];state.pos={k:G.start,flags:[],y:0};mode='read';draw(0)}
function btn(cmd,label,cl){return '<button class="'+(cl||'')+'" data-c="'+cmd+'">'+esc(label)+'</button>'}
function selector(){return '<select aria-label="'+t('lang')+'">'+langs.map(function(x,i){return '<option value="'+x+'"'+(x===state.lang?' selected':'')+'>'+['繁體中文','简体中文','日本語','English'][i]+'</option>'}).join('')+'</select>'}
var urls={};
function src(n){
 var id=M[n][state.lang]||M[n].shared;
 if(!urls[id]){
  var d=atob(window.art[id]),ar=new Uint8Array(d.length);
  for(var i=0;i<d.length;i++)ar[i]=d.charCodeAt(i);
  urls[id]=URL.createObjectURL(new Blob([ar],{type:'image/webp'}));delete window.art[id]
 }
 return urls[id]
}
function unlock(n){if(state.found.indexOf(n)<0)state.found.push(n)}
var spots=CASE.spots,activeArt='',focusPoint=null;
function jword(k){return txt(CASE.journal[k])}
function kicker(k,x){
 if(x.ending)return txt(x.ending);
 if(x.docs)return jword('note');
 if(/^box/.test(k))return jword('file');
 if(/^M/.test(k))return jword('file');
 if(/^(A|H|lastH)/.test(k))return jword('extra');
 if(/^q/.test(k))return jword('hold');
 if(/^u/.test(k))return jword('need');
 return 'RETROCASE　/　1998'
}
function fold(name,body,attr){
 return '<details class="fold '+(attr||'')+'"><summary>'+esc(name)+'</summary><div class="excerpt">'+body+'</div></details>'
}
function documentList(ds){
 return ds.map(function(id){
  var v=scenes[id],pic=S[id].illustration;
  return fold(txt(v.title),'<div class="leaf">'+esc(txt(v.text))+'</div>'+(pic?btn('img/'+pic,jword('see'),'inspectlink'):''),'filefold')
 }).join('')
}
function solved(){
 var k=state.pos?state.pos.k:'',n=/^end/.test(k)?[0,5,3,8,8,8][+k.slice(-1)]:0,list=[];
 if(!state.pos)return list;
 for(var i=1;i<=8;i++){
  if((n&&i<=n)||(!n&&(state.pos.flags.indexOf('note'+i)>=0||state.pos.flags.indexOf('d'+i)>=0||k==='v'+i||k==='B'+i)))list.push(scenes['v'+i])
 }
 return list
}
function recap(){
 return solved().map(function(v){return fold(txt(v.title),esc(txt(v.text)),'leafnote')}).join('')
}
function caseNotes(k,scene){
 if(scene.docs)return '<div class="notehead">'+jword('proof')+'</div>'+documentList(scene.docs);
 if(scene.ending)return '<div class="rule">◇</div>'+fold(jword('trace'),'<div class="leaf">'+esc(txt(scene.aside))+'</div>'+recap(),'after');
 if(/^u[1-8]$/.test(k)){
  var docs=[];scene.actions.forEach(function(a){(a.docs||[]).forEach(function(q){if(docs.indexOf(q)<0)docs.push(q)})});
  return fold(jword('recall'),documentList(docs.sort()),'after')
 }
 return ''
}
function journal(){
 var obs=state.looked.filter(function(a){return spots[a.n]&&spots[a.n][a.i]}).slice().reverse();
 return '<section class="panel pages"><div class="bookbar"><h2>'+jword('journal')+'</h2>'+btn('close',t('close'))+'</div>'+recap()+'<h3>'+jword('details')+'</h3>'+(obs.length?obs.map(function(a){
  var d=txt(spots[a.n][a.i][2]).split('~');return fold(d[0],esc(d[1])+btn('img/'+a.n,jword('see'),'inspectlink'))
 }).join(''):'<p>'+jword('empty')+'</p>')+'</section>'
}
function inspect(n){
 activeArt=n;focusPoint=null;
 var a=spots[n];
 return '<div class="controls">'+btn('close',t('close'))+btn('minus','−')+btn('fit',t('fit'))+btn('plus','＋')+'</div><div class="pan"><div class="stage"><div class="canvas"><img id="enlarge" alt="'+jword('see')+'" data-c="toggle" src="'+src(n)+'">'+a.map(function(d,i){
 return '<button class="pin" data-c="spot/'+i+'" style="left:'+d[0]+'%;top:'+d[1]+'%" aria-label="'+esc(txt(d[2]).split('~')[0])+'" aria-pressed="false"></button>'
 }).join('')+'</div></div></div><div class="caption"><div class="targets">'+a.map(function(d,i){return btn('spot/'+i,txt(d[2]).split('~')[0],'target')}).join('')+'</div><div id="what" aria-live="polite">'+jword('how')+'</div></div>'
}
function fitArt(){
 var im=document.getElementById('enlarge');if(!im)return;
 if(im.naturalWidth)zoom(1);else im.onload=function(){if(im===document.getElementById('enlarge'))zoom(1)}
}
function zoom(z,e,at){
 var pan=ov.querySelector('.pan'),art=ov.querySelector('.canvas'),im=document.getElementById('enlarge');if(!im||!im.naturalWidth)return;
 var r=art.getBoundingClientRect(),s=pan.getBoundingClientRect(),m=Math.min((pan.clientWidth-12)/im.naturalWidth,(pan.clientHeight-12)/im.naturalHeight);
 var fx=at?at[0]/100:((e?e.clientX:s.left+s.width/2)-r.left)/Math.max(1,r.width);
 var fy=at?at[1]/100:((e?e.clientY:s.top+s.height/2)-r.top)/Math.max(1,r.height);
 scale=Math.min(5,Math.max(1,z));art.style.width=Math.round(m*im.naturalWidth*scale)+'px';art.style.height=Math.round(m*im.naturalHeight*scale)+'px';
 pan.scrollLeft=art.offsetWidth*fx-pan.clientWidth/2;pan.scrollTop=art.offsetHeight*fy-pan.clientHeight/2
}
function selectSpot(i){
 var n=activeArt,d=spots[n][i];if(!d)return;
 var parts=txt(d[2]).split('~');
 if(!state.looked.some(function(a){return a.n===n&&a.i===i})){state.looked.push({n:n,i:i});save(false)}
 var pins=ov.querySelectorAll('[data-c^="spot/"]');
 for(var j=0;j<pins.length;j++)pins[j].setAttribute('aria-pressed',pins[j].dataset.c==='spot/'+i?'true':'false');
 document.getElementById('what').innerHTML='<b>'+esc(parts[0])+'</b>　'+esc(parts[1]);
 focusPoint=d;zoom(Math.max(2.25,scale),null,d);rcSound.test();
 var foot=ov.querySelector('.caption');foot.scrollTop=0
}
window.addEventListener('resize',function(){if(modal==='image')zoom(scale,null,focusPoint)});


function image(n){return '<button data-c="img/'+n+'" class="art" aria-label="'+jword('see')+'" data-hint="'+jword('see')+'"><img alt="" style="aspect-ratio:'+(['paper','memo','notes'].indexOf(n)>=0?(state.lang==='en'?'760/1300':'760/1130'):n==='photo'?'760/557':'760/506')+'" src="'+src(n)+'"></button>'}
// Manual checkpoint is separate from autosave and never rolls back preferences or unlocks.
var checkpoint=null,noticeTimer=0;
function getSlot(){
 try{
  var raw=window.RetroSave&&RetroSave.readSlot?RetroSave.readSlot():localStorage.getItem('mail1998.slot');
  if(!raw)return;
  var a=JSON.parse(raw);
  if(a&&a.pos&&scenes[a.pos.k]&&Array.isArray(a.pos.flags)&&Array.isArray(a.trail)&&a.trail.every(function(x){return x&&scenes[x.k]&&Array.isArray(x.flags)}))checkpoint=a
 }catch(e){}
}
function notice(line){
 var v=document.getElementById('notice');clearTimeout(noticeTimer);v.textContent=line;v.hidden=false;
 noticeTimer=setTimeout(function(){v.hidden=true},1900)
}
function writeSlot(){
 if(mode!=='read'||!state.pos)return;
 close();save(true);
 var ps=[].slice.call(document.querySelectorAll('article p')),i=ps.findIndex(function(p){return p.getBoundingClientRect().bottom>82});
 var a={pos:state.pos,trail:state.trail,time:Date.now(),lang:state.lang,width:innerWidth,size:state.size,anchor:i,
  offset:i>=0?ps[i].getBoundingClientRect().top:0,atEnd:document.documentElement.scrollHeight-innerHeight-scrollY<8&&scrollY>0};
 try{
  var raw=JSON.stringify(a);
  if(window.RetroSave&&RetroSave.writeSlot){if(!RetroSave.writeSlot(raw))throw Error('write')}
  else localStorage.setItem('mail1998.slot',raw);
  checkpoint=JSON.parse(raw);notice(t('saved'));rcSound.test()
 }catch(e){notice(t('error'))}
}
function restore(){
 if(!checkpoint)return;
 close();var q=JSON.parse(JSON.stringify(checkpoint));
 state.pos=q.pos;state.trail=q.trail;mode='read';
 draw(q.pos.y,q);save(true)
}
function slotUI(kind){
 var a=checkpoint,date=new Date(a.time),pad=function(n){return ('0'+n).slice(-2)};
 var when=date.getFullYear()+' / '+pad(date.getMonth()+1)+' / '+pad(date.getDate())+'　'+pad(date.getHours())+':'+pad(date.getMinutes());
 var line=esc(txt(scenes[a.pos.k].title));
 var opts=kind==='slots'?btn('askWrite',t('replace'),'nav gold')+btn('askRead',t('fetch'),'nav')+btn('close',t('close'),'nav'):
 '<p>'+t(kind==='askWrite'?'overwriteText':'loadText')+'</p><div class="flex">'+btn('close',t('cancel'))+btn(kind==='askWrite'?'write':'readslot',t(kind==='askWrite'?'replace':'fetch'),'gold')+'</div>';
 return '<section class="panel"><h2>'+t('manual')+'</h2><div class="slotcard"><div class="id">'+when+'</div>'+line+'</div>'+opts+'</section>'
}
function align(q,y){
 if(q&&(q.width!==innerWidth||q.size!==state.size||q.lang!==state.lang)){
  var p=document.querySelectorAll('article p')[q.anchor];
  if(q.atEnd)y=document.documentElement.scrollHeight;
  else if(p&&y>0)y=p.getBoundingClientRect().top+scrollY-Math.max(15,Math.min(112,q.offset))
 }
 window.scrollTo(0,y||0)
}
function audioBtn(){return btn('audio',state.muted||state.master===0?t('audioOff'):t('volume'),'soundbtn')}
function soundLabel(){var b=el.querySelector('.soundbtn');if(b)b.textContent=state.muted||state.master===0?t('audioOff'):t('volume')}


function applyVolumes(){rcSound.vol(state.sound.concat(state.muted?0:state.master));soundLabel()}

function audioUI(){return '<div class="soundbox">'+['master','bgm','fx','atmo'].map(function(w,j){var i=j-1,v=i<0?state.master:state.sound[i];return '<label class="soundline"'+(i<0?' data-master':'')+'>'+t(w)+'<span>'+v+'%</span><input data-mix="'+i+'" type="range" min="0" max="100" value="'+v+'"></label>'}).join('')+'<div class="flex">'+btn('mute',t(state.muted?'listen':'mute'))+btn('test',t('test'))+'</div></div>'}
document.addEventListener('input',function(e){
 if(e.target.dataset.mix===undefined)return;
 rcSound.wake();var i=Number(e.target.dataset.mix);if(i<0)state.master=Number(e.target.value);else state.sound[i]=Number(e.target.value);
 e.target.previousElementSibling.textContent=e.target.value+'%';applyVolumes();save(false)
});
function header(){return '<header class="playing">'+btn('home',t('home'))+(mode==='read'?btn('slot',t('store')):'')+audioBtn()+btn('settings',t('settings'))+'</header>'}
function home(){
 var has=state.pos;return '<header class="mainhead"><span class="id">RETROCASE<small>　/　01</small></span>'+audioBtn()+selector()+'</header><div class="home"><div class="splash"><img alt="'+esc(txt(G.title))+'" src="'+src('cover')+'"></div><section class="menu"><p class="intro">'+esc(t('cover'))+'</p>'+
 (has?'<div class="sub">'+esc(txt(scenes[has.k].title))+'</div>':'')+btn(has?'continue':'start',t(has?'resume':'start'),'nav gold')+
 '<div class="flex" style="margin-top:10px">'+(has?btn('reset',t('again')):'')+btn('album',t('album'))+btn('settings',t('settings'))+'</div>'+(checkpoint?btn('askRead',t('fetch')+'　·　'+txt(scenes[checkpoint.pos.k].title),'nav slotlink'):'')+'<div class="stripe"><span>'+t('end')+'　'+state.ends.length+' / 5</span><span>'+t('offline')+'</span></div></section></div><footer>RETROCASE　·　1998　/　v1.2.0</footer>'
}
function album(){return header()+'<h1>'+t('album')+'　'+state.found.length+' / '+Object.keys(M).length+'</h1><div class="stripe">'+t('end')+'　'+state.ends.length+' / 5</div>'+state.ends.map(function(k){return '<div>'+esc(txt(scenes[k].ending||scenes[k].title))+'</div>'}).join('')+(state.looked.length?btn('book',jword('journal'),'nav binder'):'')+'<div class="grid" style="margin-top:16px">'+state.found.filter(function(n){return !!M[n]}).map(image).join('')+'</div>'}
function reading(){
 var pos=state.pos,k=pos.k,scene=scenes[k],v=S[k],pic=v.illustration,parts=txt(scene.text).split('\n\n'),ending=!scene.actions.length;
 if(ending&&state.ends.indexOf(k)<0)state.ends.push(k);
 if(pic)unlock(pic);
 var html=header(),box=/^box[1-8]$/.test(k);
 var read=pos.flags.filter(function(f){return /^r[1-4]$/.test(f)}).length;
 if(box&&pos.flags.indexOf('d'+k.slice(-1))>=0)read=4;
 if(box)html+='<div class="stripe">'+t('read')+'　'+read+' / 4</div><div class="bar"><i style="width:'+read*25+'%"></i></div>';
 html+='<div class="reading'+(pic?' pictured':'')+'">'+(pic?'<div class="view">'+image(pic)+'</div>':'')+'<section class="page"><article class="paper '+v.layout+'"><span class="id">'+esc(kicker(k,scene))+'</span><h1>'+esc(txt(scene.title).replace(/^[MAH]\d+\s+/,''))+'</h1>';
 if(k==='M20'||k==='M31')html+='<div class="mail">'+t('to')+'　'+(k==='M20'?'':t('person'))+'<br>'+t('subject')+'　'+(k==='M31'?'':t('letter'))+'</div>';
 parts.forEach(function(p,i){html+='<p'+(!i&&parts.length>1&&!/^(v\d|end\d)/.test(k)?' class="dateline"':'')+'>'+esc(p)+'</p>';var j=(v.afterParagraphs||[]).indexOf(i);if(j>=0)html+=image(v.details[j])});
 if(!v.afterParagraphs)v.details.forEach(function(n){html+=image(n)});
 html+=caseNotes(k,scene)+'</article>';scene.actions.forEach(function(a,i){if(allowed(a))html+='<button data-c="act/'+i+'" class="option '+(/^q\d$/.test(a.goto)&&box?'gold':(a.requires||[]).some(function(f){return /^r\d$/.test(f)})?'read':'')+'"><span>'+esc(txt(a.label))+'</span></button>'});
 if(ending)html+='<aside class="fiction">'+jword('fiction')+'</aside>';html+=btn('book',jword('journal'),'nav binder');if(ending)html+=btn('home',t('home'),'nav gold')+btn('reset',t('again'),'nav');
 if(state.trail.length)html+='<div style="margin-top:18px">'+btn('back',t('prev'))+'</div>';return html+'</section></div>';
}
function reveal(){if(mode!=='read')return;rcSound.see();var d=S[state.pos.k].details;if(!d.length)return;var pics=el.querySelectorAll('article .art');for(var i=0;i<pics.length;i++){var box=pics[i].getBoundingClientRect();if(box.top<innerHeight*.9&&box.bottom>0)unlock(d[i])}}
function draw(y,q){document.title=txt(G.title);clearTimeout(timer);document.documentElement.lang=state.lang;document.documentElement.style.setProperty('--size',state.size+'px');el.innerHTML=mode==='home'?home():mode==='album'?album():reading();align(q,y);rcSound.sync(mode==='read'?state.pos.k:'@title');reveal();save(false)}
function panel(kind,arg){modal=kind;ov.hidden=false;ov.className='';document.body.style.overflow='hidden';var html='';
 if(kind==='image'){ov.className='zoom';scale=1;unlock(arg);save(false);html=inspect(arg)}
 if(kind==='book')html=journal();
 if(kind==='settings')html='<section class="panel"><h2>'+t('settings')+'</h2><div class="flex"><span>'+t('lang')+'</span>'+selector()+'</div><div class="flex">'+btn('size-','A−')+'<b>'+t('type')+' '+state.size+'</b>'+btn('size+','A＋')+'</div>'+audioUI()+'<p>'+t('size')+'</p>'+btn('close',t('close'),'nav gold')+'</section>';
 if(kind==='audio')html='<section class="panel mixer"><h2>'+t('volume')+'</h2>'+audioUI()+btn('close',t('close'),'nav gold')+'</section>';
 if(kind==='slots'||kind==='askRead'||kind==='askWrite')html=slotUI(kind);
 if(kind==='confirm')html='<section class="panel"><p>'+t('reset')+'</p><div class="flex">'+btn('close',t('cancel'))+btn('start',t('ok'),'gold')+'</div></section>';
 ov.innerHTML=html;ov.scrollTop=0;if(kind==='image')fitArt();
}
var bookY=null;function close(){if(modal==='image'&&bookY!==null){panel('book');ov.scrollTop=bookY;bookY=null;return}modal='';ov.hidden=true;ov.innerHTML='';document.body.style.overflow=''}
function goHome(){save(true);mode='home';draw(0)}
function back(){if(modal){close();return true}if(mode==='home')return false;if(mode==='read'&&state.trail.length){state.pos=state.trail.pop();draw(state.pos.y)}else goHome();return true}
window.backGame=back;
document.addEventListener('click',function(e){var target=e.target.closest('[data-c]');if(!target){if(e.target===ov)close();return}var a=target.dataset.c.split('/');switch(a[0]){
case 'spot':selectSpot(+a[1]);break;
case 'book':panel('book');break;
case 'audio':panel('audio');break;
case 'slot':if(checkpoint)panel('slots');else writeSlot();break;
case 'askRead':case 'askWrite':if(checkpoint)panel(a[0]);break;
case 'write':writeSlot();break;case 'readslot':restore();break;
case 'mute':state.muted=!state.muted;applyVolumes();save(false);panel(modal);break;case 'test':rcSound.test();break;case 'start':close();start();break;case 'continue':mode='read';draw(state.pos.y);break;case 'home':goHome();break;case 'album':mode='album';draw(0);break;case 'act':go(+a[1]);break;case 'img':if(modal==='book')bookY=ov.scrollTop;panel('image',a[1]);break;case 'settings':panel('settings');break;case 'close':close();break;case 'reset':panel('confirm');break;case 'back':back();break;case 'size-':case 'size+':state.size=Math.max(16,Math.min(30,state.size+(a[0]==='size+'?2:-2)));draw(scrollY);panel('settings');break;case 'toggle':zoom(scale===1?2.3:1,e);break;case 'minus':zoom(scale-.5);break;case 'plus':zoom(scale+.5);break;case 'fit':zoom(1);break}});
document.addEventListener('change',function(e){if(e.target.tagName==='SELECT'){state.lang=e.target.value;draw(scrollY);if(modal)panel('settings')}});
window.addEventListener('scroll',function(){if(mode!=='read')return;clearTimeout(timer);timer=setTimeout(function(){reveal();save(true)},220)},{passive:true});
document.addEventListener('visibilitychange',function(){if(document.hidden)save(true)});
load();if(!Array.isArray(state.sound)||state.sound.length!==3)state.sound=[62,68,46];state.muted=!!state.muted;
state.master=typeof state.master==='number'?Math.max(0,Math.min(100,state.master)):100;
if(!Array.isArray(state.looked))state.looked=[];getSlot();applyVolumes();draw(0);window.addEventListener('pagehide',function(){save(true)});
document.addEventListener('keydown',function(e){
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT')return;
 if(e.key==='Escape'){e.preventDefault();back()}
 else if(!modal&&e.key==='F5'&&mode==='read'){e.preventDefault();if(checkpoint)panel('askWrite');else writeSlot()}
 else if(!modal&&e.key==='F9'&&checkpoint){e.preventDefault();panel('askRead')}
 else if(!modal&&(e.key==='v'||e.key==='V')){e.preventDefault();panel('audio')}
});
})();
