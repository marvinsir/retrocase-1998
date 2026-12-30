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
function save(record){if(record&&mode==='read'&&state.pos){state.pos.y=window.scrollY;rememberLine()}
 try{var v=JSON.stringify(state);if(window.RetroSave){if(!RetroSave.write(v))throw Error('save')}else localStorage.setItem('mail1998.auto',v);warning.hidden=true}catch(e){warning.innerText=t('error');warning.hidden=false}}
window.saveGame=function(){save(true)};

// Long-form chapter reader. Keep the same scene keys and evidence flags as the file desk.
function rollActive(){
 return mode==='read'&&state.pos&&!state.single&&/^C[1-8]$/.test(state.pos.k)&&!flag('d'+state.pos.k.slice(1))
}
function fiction(key,cl){
 if(!key||!CASE.reader[key])return '';
 return '<div class="exchange '+(cl||'')+'">'+w(key).split('~').map(para).join('')+'</div>'
}
function echo(key){
 var a=(state.pos.choices||{})[key];
 return a?fiction('echo'+key+a,'echo'):''
}
function phone(){
 var a=state.pos.called;
 return '<div class="callTitle">'+esc(w('caller'))+'</div>'+fiction('call')+
 '<div class="callOptions">'+['A','B'].map(function(q){return '<button data-c="phone/'+q+'" aria-pressed="'+(q===a)+'">'+esc(w('ask'+q))+'</button>'}).join('')+'</div>'+
 '<div aria-live="polite">'+(a?fiction('phone'+a,'answer'):'')+'</div>'+fiction('onbus')
}
function outOfLetter(k){
 if(k==='M20')return fiction('readline','voice')+echo(2);
 if(k==='M22')return fiction('afterbus');
 if(k==='M23')return fiction('leavecall')+fiction('yao','voice');
 if(k==='M24')return fiction('lead6');
 return ''
}
function beforeLetter(k){
 if(k==='M22')return '<div id="call">'+phone()+'</div>';
 if(k==='M31')return echo(7);
 if(k==='M32')return echo(4);
 return ''
}
function goTo(place,offset){
 if(place)window.scrollBy(0,place.getBoundingClientRect().top-(offset||76))
}
function bookDoc(id,slot,complete){
 var scene=scenes[id],art=S[id],parts=txt(scene.text).split('\n\n'),images=[art.illustration].concat(art.details||[]).filter(Boolean);
 var artThumb=images.map(function(pic){
  return '<button class="thumb" data-c="img/'+pic+'" aria-label="'+esc(w('pictures'))+'">'+(state.focus?esc(w('pictures')):'<img alt="" src="'+src(pic)+'"><i>＋</i>')+'</button>'
 }).join('');
 var attach=id[0]==='A';
 var html='<section class="rollDoc'+(attach?' attachment':'')+(id==='M20'||id==='M31'?' dear':'')+'" data-letter="'+id+'">'+beforeLetter(id)+
 '<div class="sheet"><div class="filehead"><div><small>'+esc(attach?w('readplus'):parts[0])+'</small><h2>'+esc(txt(scene.title))+'</h2></div><div class="thumbs">'+artThumb+'</div></div>';
 if(attach)html+='<small>'+esc(parts[0])+'</small>';
 for(var i=1;i<parts.length;i++){
  if(!parts[i])continue;
  var kept=marks().indexOf(markID(id,i))>=0;
  html+='<p data-doc="'+id+'" data-row="'+i+'" class="'+(kept?'kept':'')+'">'+esc(parts[i])+'</p>'
 }
 html+='</div>'+outOfLetter(id)+(complete?'<div class="checkpoint" data-read="'+slot+'"></div>':'')+'</section>';
 return html
}
function extras(n){
 var x='';
 scenes['box'+n].actions.forEach(function(a){
  var id=a.goto;if(!/^H\d/.test(id)||!allowed(a))return;
  var s=scenes[id],pic=S[id].illustration;
  x+='<details class="enclosure" data-extra="'+id+'" '+(state.pos.unfold&&state.pos.unfold[id]?'open':'')+'><summary>'+esc(txt(s.title))+'</summary><div class="inside">'+(pic&&!state.focus?image(pic):'')+
   txt(s.text).split('\n\n').map(function(x,i){if(!i)return '<small>'+esc(x)+'</small>';return '<p data-doc="'+id+'" data-row="'+i+'" class="'+(marks().indexOf(markID(id,i))>=0?'kept':'')+'">'+esc(x)+'</p>'}).join('')+(pic&&state.focus?btn('img/'+pic,w('pictures'),'smallPic'):'')+'</div></details>'
 });
 return x?'<section class="envelopes"><div class="cap">'+esc(w('extra'))+'</div>'+x+'</section>':''
}
function dock(n){
 return '<div class="reed"><b>'+esc(chapter(n))+'</b><span id="count">'+tally(n)+' / 4</span>'+btn('desk14',w('desk14'))+btn('book',w('diary'))+btn('pace14',w('auto14'))+'</div>'
}
function roll(n){
 var scene=scenes['C'+n],art=S['C'+n].illustration;
 var html='<div class="volume">'+dock(n)+'<article class="paper chapterRoll">'+
 '<div class="chapterTitle"><h1>'+esc(txt(scene.title))+'</h1><strong>'+esc(w('a'+n))+'</strong></div>'+
 '<div class="opening">'+txt(scene.text).split('\n\n').slice(1).map(para).join('')+'</div>'+
 (art&&!state.focus?'<div class="firstview">'+image(art)+'</div>':'')+
 (n===1?'<div class="learnRoll">'+esc(w('filehint')+' '+w('prompt14'))+'</div>':'');
 for(var i=1;i<=4;i++){
  var id='M'+('0'+((n-1)*4+i)).slice(-2);
  while(id){
   var dest=scenes[id].actions[0].goto;
   var next=/^A/.test(dest)?dest:'';
   html+=bookDoc(id,i,!next);id=next
  }
 }
 html+=extras(n)+'</article><div class="endstrip">'+btn('deduce',w('nextcase'),'nav gold')+
 (n===4?'<div class="asideTip">'+esc(w('ending'))+'</div>'+btn('early',txt(scenes.box4.actions.find(function(a){return a.goto==='E2'}).label),'nav'):'')+
 btn('desk14',w('desk14'),'nav')+foot(false)+'</div></div>';return html
}
function setFlag(k){
 if(!flag(k))state.pos.flags.push(k)
}
function fileTo(i){
 for(var j=1;j<=i;j++)setFlag('r'+j);
 var m=el.querySelector('#count');if(m)m.textContent=tally(+state.pos.k.slice(1))+' / 4'
}
function scrollRoll(){
 if(!rollActive())return;
 var n=+state.pos.k.slice(1),last='C'+n,limit=innerHeight*.55,max=0;
 var list=el.querySelectorAll('.rollDoc');
 for(var j=0;j<list.length;j++){
  var block=list[j],r=block.getBoundingClientRect(),id=block.dataset.letter;
  if(r.top<limit)last=id;
  if(r.top<innerHeight&&r.bottom>0){
   var v=S[id];[v.illustration].concat(v.details).forEach(function(f){if(f)unlock(f)})
  }
 }
 var checks=el.querySelectorAll('[data-read]');
 for(var j=0;j<checks.length;j++)if(checks[j].getBoundingClientRect().top<=innerHeight-8)max=+checks[j].dataset.read;
 if(max)fileTo(max);
 if(last!==state.pos.at){state.pos.at=last;rcSound.sync(last)}
}
function rollAction(cmd){
 if(!rollActive())return;
 var n=+state.pos.k.slice(1);
 if(cmd==='desk14'){go(0);return}
 fileTo(4);
 var next=cmd==='early'?'E2':'q'+n,box=scenes['box'+n];
 var link=box.actions.find(function(a){return a.goto===next&&allowed(a)});
 if(link)jump(link)
}
function jump(a){
 state.pos.y=scrollY;
 rememberLine();
 state.trail.push(state.pos);if(state.trail.length>180)state.trail.shift();
 var f=state.pos.flags.slice();(a.set||[]).forEach(function(k){if(f.indexOf(k)<0)f.push(k)});
 f=f.filter(function(k){return (a.clear||[]).indexOf(k)<0});
 var next=a.goto,lead=false;
 if(/^v[1-8]$/.test(next)&&!state.single){
  var t=scenes[next].actions[0];(t.set||[]).forEach(function(k){if(f.indexOf(k)<0)f.push(k)});
  next=t.goto;lead=true
 }
 state.pos={k:next,flags:f,y:0,lead:lead,choices:Object.assign({},state.pos.choices||{}),called:state.pos.called||''};
 draw(0)
}
function summary14(n){
 var s=scenes['v'+n];
 return '<div class="recap14"><small>'+esc(w('keep'))+'</small><h2>'+esc(txt(s.title))+'</h2>'+txt(s.text).split('\n\n').map(para).join('')+fold(w('review'),documentList(s.docs),'filefold')+'</div>'
}
function rememberLine(){
 if(mode!=='read'||!state.pos)return;
 var p=state.pos;
 p.line=null;if(scrollY<50)return;
 var list=el.querySelectorAll('article p');
 for(var i=0;i<list.length;i++){
  var y=list[i].getBoundingClientRect();
  if(y.height&&y.bottom>(rollActive()?126:86)){p.line={idx:i,id:list[i].dataset.doc,row:list[i].dataset.row,offset:y.top,width:innerWidth,lang:state.lang,size:state.size};break}
 }
}
function resumeLine(p){
 if(!p||!p.line||p.y<50)return;
 var ref=p.line;
 var node=ref.id?Array.from(el.querySelectorAll('[data-doc]')).find(function(x){return x.dataset.doc===ref.id&&x.dataset.row===ref.row}):el.querySelectorAll('article p')[ref.idx];
 if(node&&node.getBoundingClientRect().height)goTo(node,ref.width===innerWidth&&ref.lang===state.lang&&ref.size===state.size?ref.offset:Math.max(-80,Math.min(rollActive()?130:86,ref.offset)))
}
function pinsUI(){
 if(mode!=='read')return '';
 return '<div class="pins">'+btn('leave14',w('leave'),'nav gold')+
 ((state.pins||[]).length?'<h3>'+esc(w('mem'))+'</h3><p>'+esc(w('pinhelp'))+'</p>'+state.pins.map(function(p,i){
  var v=scenes[p.at]||scenes[p.k],n=v.chapter;
  return btn('pin14/'+i,(n?chapter(n)+' · ':'')+txt(v.title),'nav')
 }).join(''):'')+'</div>'
}
function pin(){
 save(true);state.pins=state.pins||[];
 var p=JSON.parse(JSON.stringify(state.pos));p.single=!!state.single;
 state.pins=state.pins.filter(function(x){return x.k!==p.k||x.at!==p.at||Math.abs(p.y-x.y)>80});
 state.pins.unshift(p);state.pins.length=Math.min(6,state.pins.length);save(false);panel('book');notice(w('pinok'))
}
function resumePin(n){
 if(!state.pins||!state.pins[n])return;
 close();state.pos=JSON.parse(JSON.stringify(state.pins[n]));state.single=state.pos.single;state.trail=[];mode='read';draw(state.pos.y)
}
function holdLine(p){
 if(!p||modal||mode!=='read'||state.pos.pen)return;
 var id=markID(p.dataset.doc||state.pos.k,+p.dataset.row);markLine(id,false);p.classList.toggle('kept',marks().indexOf(id)>=0);
 var sel=window.getSelection();if(sel&&sel.removeAllRanges)sel.removeAllRanges()
}
var pressTimer=0,held=false,topY=0,scrollFrame=0,downX=0,downY=0;
function pressed(e){
 if(e.button!==0||modal||!e.isPrimary||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
 var p=e.target.closest('article p[data-row]');if(!p)return;
 clearTimeout(pressTimer);held=false;downX=e.clientX;downY=e.clientY;
 pressTimer=setTimeout(function(){held=true;holdLine(p)},540)
}
function cancelPress(e){if(e.type!=='pointermove'||Math.abs(e.clientX-downX)+Math.abs(e.clientY-downY)>10)clearTimeout(pressTimer)}
document.addEventListener('pointerdown',pressed);
['pointerup','pointercancel','pointermove'].forEach(function(k){document.addEventListener(k,cancelPress,{passive:true})});
document.addEventListener('contextmenu',function(e){if(e.target.closest('article p[data-row]'))e.preventDefault()});
document.addEventListener('dblclick',function(e){if(!held)holdLine(e.target.closest('article p[data-row]'));held=false});
document.addEventListener('pointerdown',function(e){if(!e.target.closest('article p[data-row]'))held=false});
document.addEventListener('toggle',function(e){
 var d=e.target;if(!d.dataset||!d.dataset.extra||!rollActive()||!el.contains(d))return;
 var id=d.dataset.extra;var p=state.pos;p.unfold=p.unfold||{};p.unfold[id]=d.open;
 if(d.open){setFlag(id);if(S[id].illustration)unlock(S[id].illustration)}
 save(true)
},true);
window.addEventListener('scroll',function(){
 if(mode!=='read'||modal||scrollFrame)return;
 scrollFrame=requestAnimationFrame(function(){
  scrollFrame=0;if(mode!=='read'||modal)return;
  var h=el.querySelector('header.playing');
  if(h&&scrollY>topY+7&&document.activeElement&&document.activeElement.closest('.reed,.playing'))document.activeElement.blur();
  if(h&&(Math.abs(scrollY-topY)>6||scrollY<60)){
   h.classList.toggle('tucked',scrollY>80&&scrollY>topY);topY=scrollY
  }
  scrollRoll()
 })
},{passive:true});
document.addEventListener('click',function(e){
 if(!turnPress&&!modal&&e.target.closest('main')&&!e.target.closest('button,summary,a')){
  var h=el.querySelector('header.playing');if(h)h.classList.remove('tucked')
 }
});
function quietEnd(){
 var end=el.querySelector('#coda');
 if(!end||!state.pos.done)return;
 var stage=end.closest('.page');
 stage.classList.add('closedStory');if(stage.querySelector('[data-c="quiet14"]'))return;
 end.insertAdjacentHTML('afterend',btn('quiet14',w('quiet'),'soft curtain'));
 if(!state.pos.exit)stage.classList.add('quietStory')
}



var glide=0,aim=0,clock=0,speed=0,limit14=0;
function paceMenu(){
 return '<section class="panel pages"><h2>'+esc(w('speed14'))+'</h2><p>'+esc(w('hold14'))+'</p>'+
 ['slow14','normal14','quick14'].map(function(x,i){return btn('glide/'+i,w(x),'nav'+(state.pace===i?' gold':''))}).join('')+
 '<div class="line"></div>'+btn('page14/down',w('page14'),'nav')+btn('page14/up',w('back14'),'nav')+btn('close',t('close'),'nav')+'</section>'
}
function stop14(){
 if(!glide)return;
 cancelAnimationFrame(glide);glide=0;el.classList.remove('inMotion');queueArrows();
 var h=el.querySelector('.playing');if(h)h.classList.remove('tucked');
 topY=scrollY;scrollRoll();save(true)
}
function paceTick(t){
 if(!glide||!rollActive()||modal||document.hidden)return stop14();
 var delta=Math.min(72,clock?t-clock:0);
 clock=t;aim+=delta/1000*speed;
 var end=Math.min(document.documentElement.scrollHeight-innerHeight,limit14);
 window.scrollTo(0,Math.min(end,aim));
 if(aim>=end-.4){stop14();return}
 glide=requestAnimationFrame(paceTick)
}
function start14(i){
 if(!rollActive())return;
 state.pace=i;aim=scrollY;clock=0;
 speed=[14,25,40][i]*state.size/19*(state.spacious?1.24:1);
 var controls=el.querySelectorAll('.callOptions,.envelopes,.endstrip');
 limit14=document.documentElement.scrollHeight;
 for(var j=0;j<controls.length;j++){
   var bottom=controls[j].getBoundingClientRect().bottom;
   if(bottom>innerHeight-8){limit14=scrollY+Math.max(90,bottom-innerHeight+60);break}
 }
 el.classList.add('inMotion');glide=requestAnimationFrame(paceTick);
 notice(w('stop14'))
}
var skipOneTap=0;
document.addEventListener('pointerdown',function(e){
 if(glide){skipOneTap=Date.now()+550;stop14();e.stopImmediatePropagation()}
},true);
document.addEventListener('click',function(e){
 if(glide||Date.now()<skipOneTap){stop14();skipOneTap=0;e.preventDefault();e.stopImmediatePropagation()}
},true);
['wheel','keydown','visibilitychange'].forEach(function(k){document.addEventListener(k,stop14,true)});
window.addEventListener('resize',stop14);


// Keep the input preference on the device, independent of the story and its bookmarks.
var pageModes=['auto','tap','slide'],pagePointer=window.matchMedia('(pointer:fine)').matches?'mouse':'touch';
var turnPress=null,turnWait=0,arrowFrame=0;
function pageMode(){return pageModes.indexOf(state.navigation)>=0?state.navigation:'auto'}
function canPage(source){return pageMode()==='tap'||(pageMode()==='auto'&&source==='mouse')}
function modeHelp(){return w(pageMode()+'Explain')}
function navText(){return w(pageMode()==='tap'?'navTap':pageMode()==='slide'?'navSlide':'navAuto')}
function navSettings(){
 return '<div class="navPref" role="group" aria-labelledby="prefTitle"><strong id="prefTitle">'+esc(w('pageMode'))+'</strong><div class="navGroup">'+
 pageModes.map(function(v){return '<button data-c="nav15/'+v+'" aria-pressed="'+(pageMode()===v)+'">'+esc(w(v+'Mode'))+'</button>'}).join('')+
 '</div><p role="status">'+esc(modeHelp())+'</p></div>'
}
function chooseMode(v){
 if(pageModes.indexOf(v)<0)return;
 state.navigation=v;
 el.dataset.edge='';
 ov.querySelectorAll('.navGroup button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.c==='nav15/'+v))});
 ov.querySelector('.navPref p').textContent=modeHelp();
 var intro=el.querySelector('[data-nav-hint]');
 if(intro)intro.textContent=navText();
 save(true);queueArrows()
}
function addArrows(){
 if(mode!=='read'||!el.querySelector('article.paper'))return;
 var group=document.createElement('div');group.className='turnArrows'+(rollActive()?' compactArrows':'');group.hidden=true;
 ['previous15','next15'].forEach(function(k,i){
  var b=document.createElement('button');b.dataset.c='step15/'+(i?'next':'prev');
  b.setAttribute('aria-label',w(k));b.title=w(k);b.textContent=i?'›':'‹';group.appendChild(b)
 });
 el.appendChild(group);updateArrows()
}
function updateArrows(){
 arrowFrame=0;
 var bar=el.querySelector('.turnArrows');if(!bar)return;
 var end=document.documentElement.scrollHeight-innerHeight;
 bar.hidden=!!(mode!=='read'||!canPage(pagePointer)||end<2||glide||state.pos.pen||el.querySelector('.quietStory'));
 if(bar.hidden)return;
 bar.firstChild.disabled=scrollY<1;bar.lastChild.disabled=scrollY>=end-1
}
function queueArrows(){if(!arrowFrame)arrowFrame=requestAnimationFrame(updateArrows)}
function setPointer(e){
 if(!e.pointerType||pagePointer===e.pointerType)return;
 pagePointer=e.pointerType;queueArrows()
}
function dropTurn(){clearTimeout(turnWait);turnWait=0;turnPress=null}
function showNav(){
 var head=el.querySelector('header.playing');if(head)head.classList.remove('tucked')
}
function stepPage(dir){
 dropTurn();
 if(modal||mode!=='read'||glide)return;
 // Keep the last lines visible, including when a sticky toolbar returns going up.
 var head=el.querySelector('header.playing'),dock=el.querySelector('.volume .reed');
 var tools=(head?head.offsetHeight:0)+(dock?dock.offsetHeight:0);
 var over=Math.min(innerHeight*.62,tools+Math.max(46,state.size*(state.spacious?3.3:2.9)));
 var step=Math.max(1,Math.floor(innerHeight-over));
 var end=Math.max(0,document.documentElement.scrollHeight-innerHeight);
 var target=Math.max(0,Math.min(end,scrollY+dir*step));
 if(Math.abs(target-scrollY)<1){showNav();return}
 window.scrollTo(0,target);queueArrows()
}
function pageZone(e){
 if(mode!=='read'||modal||glide||!state.pos||state.pos.pen||!canPage(e.pointerType||pagePointer))return 0;
 if(e.target.closest('button,[data-c],a,input,select,textarea,summary,label,[role="button"],[contenteditable],.art,.penBar,.talk,.callOptions'))return 0;
 var paper=e.target.closest('article.paper');if(!paper||!el.contains(paper))return 0;
 var r=paper.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
 if(x<0||x>1)return 0;
 return x<.34?-1:x>.66?1:0
}
document.addEventListener('pointerdown',function(e){
 dropTurn();setPointer(e);
 if(!e.isPrimary||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||glide){clearTimeout(pressTimer);return}
 var dir=pageZone(e);if(!dir)return;
 turnPress={dir:dir,x:e.clientX,y:e.clientY,top:scrollY,id:e.pointerId,node:e.target,at:Date.now()}
},true);
document.addEventListener('pointermove',function(e){
 setPointer(e);
 if(turnPress&&(turnPress.id!==e.pointerId||Math.abs(e.clientX-turnPress.x)+Math.abs(e.clientY-turnPress.y)>9))dropTurn();
 if(e.pointerType!=='mouse'||mode!=='read'||modal||e.buttons)return;
 var side=pageZone(e);
 if(document.documentElement.scrollHeight<=innerHeight+1||(side<0&&scrollY<=0)||(side>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-1))side=0;
 var cursor=side<0?'prev':side>0?'next':'';
 if(el.dataset.edge!==cursor)el.dataset.edge=cursor
},{passive:true});
document.addEventListener('click',function(e){
 var d=turnPress;turnPress=null;
 if(!d||e.defaultPrevented||e.button!==0||modal||mode!=='read'||glide||held||Date.now()-d.at>=530)return;
 if(d.dir!==pageZone(e)||Math.abs(scrollY-d.top)>3||Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y)>9)return;
 var line=e.target.closest('p[data-row]');
 if(line&&e.detail>1)return;
 var selection=window.getSelection();if(selection&&!selection.isCollapsed)return;
 var run=function(){if(!modal&&mode==='read'&&el.contains(d.node)&&Math.abs(scrollY-d.top)<=3)stepPage(d.dir)};
 if(line)turnWait=setTimeout(run,295);else run()
});
document.addEventListener('keydown',function(e){
 dropTurn();
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.repeat||modal||mode!=='read'||!el.querySelector('article.paper')||state.pos.pen||pageMode()==='slide')return;
 if(e.target.closest('input,select,textarea,[contenteditable],[role="slider"]'))return;
 e.preventDefault();stepPage(e.key==='ArrowRight'?1:-1)
});
['pointercancel','dblclick','contextmenu','wheel','visibilitychange'].forEach(function(k){document.addEventListener(k,dropTurn,true)});
window.addEventListener('blur',dropTurn);
window.addEventListener('scroll',queueArrows,{passive:true});
window.addEventListener('resize',queueArrows);
document.addEventListener('toggle',queueArrows,true);
if(window.ResizeObserver)new ResizeObserver(queueArrows).observe(el)

function allowed(a){var f=state.pos.flags;return (a.requires||[]).every(function(k){return f.indexOf(k)>=0})&&!(a.forbids||[]).some(function(k){return f.indexOf(k)>=0})}
function go(index){var a=scenes[state.pos.k].actions[index];if(a&&allowed(a))jump(a)}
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
 if(/^u[1-8]$/.test(k))return referenceDocs(scene.chapter);
 return ''
}
function journal(){
 var obs=state.looked.filter(function(a){return spots[a.n]&&spots[a.n][a.i]}).slice().reverse();
 return '<section class="panel pages"><div class="bookbar"><h2>'+jword('journal')+'</h2>'+btn('close',t('close'))+'</div>'+pinsUI()+noteList(0)+recap()+'<h3>'+jword('details')+'</h3>'+(obs.length?obs.map(function(a){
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
 var a={single:!!state.single,pos:state.pos,trail:state.trail,time:Date.now(),lang:state.lang,width:innerWidth,size:state.size,anchor:i,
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
 state.single=!!q.single;state.pos=q.pos;state.trail=q.trail;mode='read';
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
function header(){return '<header class="playing">'+btn('home',t('home'))+(mode==='read'?btn('guide',w('goal'),'helpbtn')+btn('slot',t('store')):'')+audioBtn()+btn('settings',t('settings'))+'</header>'}
function home(){
 var has=state.pos;return '<header class="mainhead"><span class="id">RETROCASE<small>　/　01</small></span>'+audioBtn()+selector()+'</header><div class="home"><div class="splash"><img alt="'+esc(txt(G.title))+'" src="'+src('cover')+'"></div><section class="menu"><p class="intro">'+esc(t('cover'))+'</p><div class="mission">'+esc(w('mission'))+'</div>'+
 (has?'<div class="sub">'+esc(txt(scenes[has.k].title))+'</div>':'')+btn(has?'continue':'start',t(has?'resume':'start'),'nav gold')+
 '<div class="flex" style="margin-top:10px">'+(has?btn('reset',t('again')):'')+btn('guide',w('how'))+btn('album',t('album'))+btn('settings',t('settings'))+'</div>'+(checkpoint?btn('askRead',t('fetch')+'　·　'+txt(scenes[checkpoint.pos.k].title),'nav slotlink'):'')+'<div class="stripe"><span>'+t('end')+'　'+state.ends.length+' / 5</span><span>'+t('offline')+'</span></div></section></div><footer>RETROCASE　·　1998　/　v1.4.1</footer>'
}
function album(){return header()+'<h1>'+t('album')+'　'+state.found.length+' / '+Object.keys(M).length+'</h1><div class="stripe">'+t('end')+'　'+state.ends.length+' / 5</div>'+endingList()+(state.looked.length||marks().length?btn('book',jword('journal'),'nav binder'):'')+'<div class="grid" style="margin-top:16px">'+state.found.filter(function(n){return !!M[n]}).map(image).join('')+'</div>'}
function w(k){return txt(CASE.reader[k])}
function flag(k){return state.pos.flags.indexOf(k)>=0}
function chapter(n){return txt(scenes['C'+n].text).split('\n\n')[0]}
function tally(n){return flag('d'+n)?4:[1,2,3,4].filter(function(i){return flag('r'+i)}).length}
function nextFile(n,exclude){
 if(flag('d'+n))return '';
 for(var i=1;i<5;i++)if(i!==exclude&&!flag('r'+i))return 'M'+('0'+(4*n-4+i)).slice(-2);
 return ''
}
function preferences(){
 return '<div class="prefs">'+[['single','flow'],['focus','focus'],['spacious','space'],['steady','anim']].map(function(pair){
  var k=pair[0];return btn('pref/'+k,w(pair[1])+'　'+w(((k==='steady'||k==='single')?!state[k]:state[k])?'on':'off'),'pref')
 }).join('')+'</div>'
}
function hint(n){
 return '<details class="little"><summary>'+esc(w('tip'))+'</summary><div>'+esc(w('h'+n))+'</div></details>'
}
function nextTip(k,n){
 if(rollActive())return w('filehint')+' '+w('prompt14');
 if(/^P/.test(k))return navText()+' '+w('learn');
 if(/^end/.test(k))return state.pos.done?w('credits'):w('goodbye');
 if(/^(B5|B8|D0|lastH|waitpaper|E|H6)/.test(k))return w('ending');
 if(/^box/.test(k)&&flag('d'+n))return txt(scenes.idx.text);
 if(/^q/.test(k))return w('compare');
 if(/^u/.test(k))return w('why');
 if(/^B/.test(k))return w('againask');
 if(/^v/.test(k))return w('mood');
 if(k==='idx')return txt(scenes.idx.text);
 if(/^H/.test(k))return w('extra');
 if(/^[MA]/.test(k))return scenes[k].actions.some(function(a){return /^A/.test(a.goto)})?w('more'):w('mark');
 return tally(n)===4?w('ready'):n===1?w('hintdesk'):w('slip')
}
function glossary(n){return '<details class="little glossary"><summary>'+esc(w('mean'))+'</summary><div>'+esc(w('def'+n))+'</div></details>'}
function manual(){
 var pos=mode==='read'?state.pos:null,n=pos?scenes[pos.k].chapter:0;
 var x='<section class="panel pages howto"><div class="bookbar"><h2>'+esc(w('help'))+'</h2>'+btn('close',t('close'))+'</div>';
 if(pos)x+='<div class="context">'+(n?'<strong>'+esc(chapter(n)+'　'+w('a'+n))+'</strong>':'')+'<p>'+esc(nextTip(pos.k,n))+'</p>'+(n?hint(n)+glossary(n):'')+'</div>';
 x+='<div class="mission">'+esc(w('mission'))+'</div>';
 return x+'<p>'+esc(w('pageMode')+' · '+w(pageMode()+'Mode'))+'</p><p>'+esc(modeHelp())+'</p>'+['plan','steps','toolhelp','why','later'].map(function(a){return '<p>'+esc(w(a))+'</p>'}).join('')+btn('close',t('close'),'nav gold')+'</section>'
}
function face(age,x){
 if(state.focus)return '';
 var n='cast'+age;
 if(!M[n])Object.defineProperty(M,n,{value:{shared:'shared/'+n+'.webp'},enumerable:false});
 return '<div role="img" aria-label="'+esc(age==='Final'?w('detail'+(x+1)).split('~')[0]:w('portrait'))+'" class="still" data-frame="'+x+'" style="background-image:url('+src(n)+');background-position:'+(x%2?100:0)+'% '+(x>1?100:0)+'%"></div>'
}
function speak(){
 var k=state.pos.k,n=+k.slice(-1),past=k==='P0',choice=state.pos.talk,
 a=w(k+'a').split('~'),b=w(k+'b').split('~');
 var f=choice==='a'?[3,1,2,1,1,2,3,3,2][n]:choice==='b'?[2,3,1,3,3,3,1,2,3][n]:state.pos.replied&&past?1:0;
 return face(past?'98':'26',f)+'<div class="atHome"><div class="cap">'+esc(w('opt'))+'</div>'+
 (choice?'<div class="said" aria-live="polite"><strong>'+esc((choice==='a'?a:b)[0])+'</strong><div>'+esc((choice==='a'?a:b)[1])+'</div></div>'+btn('talk/clear',w('replay'),'soft'):
 '<div class="asideTip">'+esc(w('againask'))+'</div>'+btn('talk/a',a[0],'nav')+btn('talk/b',b[0],'nav'))+'</div>'
}
function scenelet(n,side){
 if(!side||state.focus)return '';
 var b=side==='b',symbol='';
 if(n===1||n===5||n===6||n===7){
  var pairs={1:['06　 /　 R6','07　 /　 A17'],5:['FOG.TXT<br>PIER.TBL','FOG.TXT<br><s>PIER.TBL</s>'],6:['D30','J04'],7:['<s>A17</s>　J04','19 : 12　　╳']};
  symbol='<div class="cardfile">'+pairs[n][b?1:0]+'</div>'
 }else if(n===3||n===2){
  var ok=n===3?b:!b;
  symbol=(n===2?'<i class="cd"></i>':'')+'<strong>'+(n===2?(b?'A17':'R6'):(b?'FOG<em>0</em>2.VOC':'FOG2.VOC'))+'</strong>'+
  (ok?'<span class="signal"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>':'<span class="notfound">×</span>')
 }else{
  symbol='<div class="tide"></div><div class="skiff"><i></i>'+(n===8&&b?'<i class="keeper"></i>':'')+'</div>'
 }
 return '<div class="sample scene'+n+'" aria-hidden="true">'+symbol+'</div>'
}
function bench(n){
 var a=w('t'+n+'a').split('~'),b=w('t'+n+'b').split('~'),pick=state.pos.tryIt;
 return '<div class="cap">'+esc(w('test'))+'</div><strong>'+esc(w('t'+n))+'</strong><div class="compare">'+
 btn('lab/a',a[0],pick==='a'?'selected':'pick')+btn('lab/b',b[0],pick==='b'?'selected':'pick')+'</div>'+
 (pick?'<div class="result" aria-live="polite">'+scenelet(n,pick)+'<div>'+esc((pick==='a'?a:b)[1])+'</div></div>':'')
}
function para(p){return '<p>'+esc(p)+'</p>'}
function finale(){
 var pos=state.pos,scene=scenes[pos.k],n=+pos.k.slice(-1),a=txt(scene.text).split('\n\n');
 var x=n===5?face('26',pos.turn?2:0):'';
 x+='<div class="lastLines">'+a.slice(0,n===4?3:2).map(para).join('')+'</div>';
 if(!pos.turn&&!pos.done)return x+btn('turn',txt(scene.turn),'nav gold');
 var last=n===5?-3:a.length;
 x+='<div class="lastLines reply">'+a.slice(n===4?3:2,last).map(para).join('')+'</div>';
 if(!pos.done&&n===5)return x+btn('finish',w('act5'),'nav gold');
 if(n===5)x+='<div class="lastLines arrival">'+a.slice(-3).map(para).join('')+'</div>';
 var line=w('detail'+n).split('~');
 var still=n===5?face('26',3):face('Final',n-1);
 if(state.focus)x+=fold(line[0],esc(line[1]),'souvenir');
 else x+='<div class="souvenir"><button class="touchFrame" aria-expanded="'+!!pos.closeup+'" data-c="remember">'+still+'<span>'+esc(line[0])+'</span></button><div class="memory" aria-live="polite"'+(pos.closeup?'':' hidden')+'>'+esc(line[1])+'</div></div>';
 return x+'<div class="theEnd">'+esc(w('savedend'))+'</div>'
}
function rerenderBlock(id,body,select){
 var node=document.getElementById(id);
 node.innerHTML=body;
 var top=node.getBoundingClientRect().top;
 if(select&&id!=='coda'){
  var q=node.querySelector(select);
  if(q)q.focus({preventScroll:true})
 }
 var Y=node.getBoundingClientRect(),b=el.querySelector('header').getBoundingClientRect().bottom+9;
 if(id==='coda'){
  var last=node.querySelector('.arrival')||node.querySelector('.reply');
  if(last)window.scrollBy(0,last.getBoundingClientRect().top-b-18)
 }else if(top<b||Y.bottom>innerHeight)window.scrollBy(0,top-b);
 rcSound.see();save(true)
}
function actionBtn(i,name,gold,read){
 return '<button data-c="act/'+i+'" class="option'+(gold?' gold':'')+(read?' read':'')+'"><span>'+esc(name)+'</span></button>'
}
function board(n,scene){
 var count=tally(n),done=flag('d'+n),first=nextFile(n),main='',extra='',reason='',links='',warning='';
 scene.actions.forEach(function(a,i){
  if(!allowed(a))return;
  var id=a.goto,j=+id.slice(1)-(n-1)*4;
  if(/^M/.test(id)){
   var read=done||flag('r'+j);
   main+=actionBtn(i,(read?'✓　':'')+txt(scenes[id].title),first===id,read)
  }else if(/^H/.test(id))extra+=actionBtn(i,(flag(id)?'✓　':'')+txt(scenes[id].title),false,false);
  else if(/^q/.test(id))reason=actionBtn(i,txt(a.label),true);
  else if(id==='E2')warning='<div class="asideTip">'+esc(w('ending'))+'</div>'+actionBtn(i,txt(a.label));
  else links+=actionBtn(i,txt(a.label),done&&id==='idx')
 });
 return '<div class="reading desk"><section class="page"><article class="paper"><span class="id">'+esc(chapter(n))+'　·　'+esc(txt(scene.title))+'</span><h1>'+esc(w('a'+n))+'</h1><div class="meter"><span>'+esc(w('filed'))+'</span><b>'+count+' / 4</b></div><div class="bar"><i style="width:'+count*25+'%"></i></div><div class="brief">'+esc(done?txt(scenes.idx.text):count===4?w('ready'):count===0&&n===1?w('readfirst'):w('slip'))+'</div>'+hint(n)+glossary(n)+'</article>'+
 reason+(count===4?'<div class="group">'+esc(w('archive'))+'</div>':'')+main+
 (extra?'<div class="group">'+esc(w('extra'))+'</div>'+extra:'')+warning+'<div class="line"></div>'+links+foot(false)+'</section></div>'
}
function foot(ending){
 var x=btn('book',jword('journal'),'nav binder');
 if(ending)x+='<aside class="fiction">'+esc(w('credits'))+' '+jword('fiction')+'</aside>'+btn('home',t('home'),'nav gold')+btn('reset',t('again'),'nav');
 if(state.trail.length)x+='<div class="prev">'+btn('back',t('prev'))+'</div>';
 return x
}
function choices(k,scene,n){
 var x='',available=scene.actions.filter(allowed);
 if(/^(B[58]|D0|E[1-4])$/.test(k))x+='<div class="asideTip">'+esc(w('ending'))+'</div>';
 scene.actions.forEach(function(a,i){
  if(!allowed(a))return;
  var gold=available.length===1||/^end/.test(a.goto)||/err/.test(k)&&i===0;
  var file=/^[MA]/.test(k)&&/^box/.test(a.goto)&&!flag('d'+n),label=txt(a.label);
  if(file){
   var d=+(a.set||['r0'])[0].slice(1),id=nextFile(n,d);
   if(id){
    x+=btn('forward/'+i,w('forward')+'　'+txt(scenes[id].title),'nav gold');
    gold=false;
   }
   label=w('return')
  }
  if(k==='B5'&&a.goto==='C6')gold=false;
  x+=actionBtn(i,label,gold)
 });
 return x
}
function reading(){
 var pos=state.pos,k=pos.k,scene=scenes[k],v=S[k],pic=v.illustration,parts=txt(scene.text).split('\n\n'),ending=!scene.actions.length,n=scene.chapter;
 if(ending&&state.ends.indexOf(k)<0)state.ends.push(k);
 if(pic)unlock(pic);
 var html=header(),c=/^C[1-8]$/.test(k),doc=/^[MA]\d/.test(k),q=/^q[1-8]$/.test(k),u=/^u[1-8]$/.test(k),solved=/^v[1-8]$/.test(k);
 if(rollActive())return html+roll(n);
 if(/^box/.test(k))return html+board(n,scene);
 if(k==='B8'&&pos.called&&!pos.lead)html+='<div class="paper volume">'+fiction('post'+pos.called,'echo')+'</div>';if(k==='P0'||c)html+='<div class="lead"><div class="cap">'+esc(c?chapter(n)+'　·　'+w('aim'):w('pre'))+'</div><strong>'+(c?esc(w('a'+n)):'<span data-nav-hint>'+esc(navText())+'</span> '+esc(w('learn')))+'</strong>'+(c?'<div class="direction">'+esc(n===1?w('hintdesk'):w('h'+n))+'</div>':'')+'</div>';
 if(doc)html+='<div class="docbar">'+esc(chapter(n)+'　'+w('a'+n))+'</div>';
 var joined=pos.lead&&/^B[1-8]$/.test(k);var large=pic&&!state.focus,compact=doc&&['bench','editorial','west-night','west-room','memo','notes','paper'].indexOf(pic)>=0;
 html+='<div class="reading'+(joined?' withLead':'')+(compact?' shortdoc':'')+(large?' pictured':'')+'">'+(large?'<div class="view">'+image(pic)+'</div>':'')+'<section class="page">';
 html+='<article class="paper '+v.layout+'">'+(joined?summary14(n)+(n===8&&pos.called?fiction('post'+pos.called,'echo'):'')+(large?'<div class="insertArt">'+image(pic)+'</div>':''):'')+'<span class="id">'+esc((n&&!c?chapter(n)+'　·　':'')+(q?w('phase1'):u?w('phase2'):kicker(k,scene)))+'</span><h1>'+esc(txt(scene.title).replace(/^[MAH]\d+\s+/,''))+'</h1>';
 if(pic&&state.focus)html+=btn('img/'+pic,w('showpic'),'smallPic');
 if(k==='M20'||k==='M31')html+='<div class="mail">'+t('to')+'　'+(k==='M20'?'':t('person'))+'<br>'+t('subject')+'　'+(k==='M31'?'':t('letter'))+'</div>';
 function detail(id){if(k==='P0'&&id==='father-1998'){unlock(id);return btn('img/'+id,w('original'),'orig')}return state.focus?btn('img/'+id,w('showpic'),'smallPic'):image(id)}
 var writable=doc||/^H[1-5]$/.test(k);if(writable)html+='<div class="penArea"></div>';
 if(ending)html+='<div id="coda">'+finale()+'</div>';
 else{
  if(doc)html+=beforeLetter(k);
  if(/^E[34]$/.test(k)||k==='waitpaper')html+=echo(8);
  parts.forEach(function(p,i){
   if(!p||c&&i===0)return;
   html+='<p'+(writable&&i>0?' data-row="'+i+'"':'')+(!i&&parts.length>1&&!/^(v|q|u|end|idx)/.test(k)?' class="dateline"':'')+'>'+esc(p)+'</p>';
   var j=(v.afterParagraphs||[]).indexOf(i);if(j>=0)html+=detail(v.details[j])
  });
  if(doc&&(k==='M20'||k==='M22'||pos.called))html+=outOfLetter(k);
  
  if(!v.afterParagraphs)v.details.forEach(function(id){html+=detail(id)});
 }
 if(q||u||/err/.test(k))html+=hint(n)+glossary(n);
 if(q||u||/err/.test(k))html+='<div class="myNotes">'+noteList(n)+'</div>';
 if(q||/err/.test(k))html+=referenceDocs(n);
 html+=caseNotes(k,scene)+'</article>';
 if(q)html+='<div class="interactive lab" id="lab">'+bench(n)+'</div>';
 if(k==='P0'||/^B[1-8]$/.test(k))html+='<div class="interactive" id="talk">'+speak()+'</div>';
 if(doc&&(/^[MA]0[12]$/.test(k)||/^A/.test(scene.actions[0].goto)))html+='<div class="asideTip">'+esc(nextTip(k,n))+'</div>';
 if(q)html+='<div class="group">'+esc(w('stageq'))+'</div>';
 html+=choices(k,scene,n)+foot(ending);
 return html+'</section></div>'
}


function reveal(){if(mode!=='read')return;scrollRoll();rcSound.see();var d=S[state.pos.k].details;if(!d.length)return;var pics=el.querySelectorAll('article .art');for(var i=0;i<pics.length;i++){var box=pics[i].getBoundingClientRect();if(box.top<innerHeight*.9&&box.bottom>0)unlock(pics[i].dataset.c.split('/')[1])}}
function marks(){
 if(!Array.isArray(state.marks))state.marks=[];
 return state.marks
}
function markID(k,i){return k+'|'+state.lang+'|'+i}
function noteList(n){
 var keep=marks().filter(function(id){return !n||scenes[id.split('|')[0]].chapter===n}).reverse();
 if(!keep.length)return '';
 return fold(w(n?'labelmark':'marks')+'　'+keep.length,keep.map(function(id){
  var v=id.split('|'),rec=scenes[v[0]],heading=txt(rec.title),quote=rec.text[v[1]].split('\n\n')[+v[2]];
  return '<div class="scrap"><span>'+esc(chapter(rec.chapter)+'　'+heading)+'</span><div>'+esc(quote)+'</div>'+(n?'':btn('rub/'+id,w('rub'),'erase'))+'</div>'
 }).join(''),'highlights')
}
function penBar(){
 return '<div class="penBar">'+btn('pen',w(state.pos.pen?'donepen':'pen'),'pen')+btn('book',w('allnotes'),'peek')+'</div>'+(state.pos.pen?'<div class="pencue">'+esc(w('peninfo'))+'</div>':state.pos.k==='M01'?'<div class="pencue">'+esc(w('caption'))+'</div>':'')
}
function prepPen(){queueArrows();
 if(rollActive()){el.querySelectorAll('[data-doc]').forEach(function(p){p.classList.toggle('kept',marks().indexOf(markID(p.dataset.doc,+p.dataset.row))>=0)});return}
 var v=document.querySelector('.penArea');
 if(!v)return;
 v.innerHTML=penBar();
 document.querySelectorAll('article [data-row]').forEach(function(p){
  var j=+p.dataset.row,kept=marks().indexOf(markID(state.pos.k,j))>=0;
  p.classList.toggle('kept',kept);p.classList.toggle('pencil',!!state.pos.pen);
  if(state.pos.pen){
   p.setAttribute('role','button');p.setAttribute('tabindex','0');p.setAttribute('aria-pressed',String(kept));p.dataset.c='mark/'+j
  }else ['role','tabindex','aria-pressed','data-c'].forEach(function(s){p.removeAttribute(s)})
 })
}
function markLine(id,erase){
 var data=marks(),idx=data.indexOf(id);
 if(idx===-1&&!erase)data.push(id);
 if(idx!==-1)data.splice(idx,1);
 rcSound.cue(idx<0?'pencil':'cloth');
 var f=el.querySelector('[data-c="mark/'+id.split('|')[2]+'"]');
 if(!erase&&f){
  f.classList.toggle('kept',idx<0);
  f.setAttribute('aria-pressed',String(idx<0))
 }
 save(true);
 if(erase){
  var scroll=ov.scrollTop;panel('book');var notes=ov.querySelector('.highlights');if(notes)notes.open=true;ov.scrollTop=scroll;
  var q=el.querySelector('.myNotes');if(q)q.innerHTML=noteList(scenes[state.pos.k].chapter);prepPen()
 }
 notice(w(idx<0?'kept':'erased'))
}
document.addEventListener('keydown',function(e){
 if(!modal&&(e.key===' '||e.key==='Enter')&&e.target.classList.contains('pencil')){e.preventDefault();e.target.click()}
});
function referenceDocs(n){
 var list=[];
 for(var a=1;a<=4;a++){
  var id='M'+('0'+(4*n-4+a)).slice(-2);list.push(id);
  while(/^A/.test(scenes[id].actions[0].goto)){id=scenes[id].actions[0].goto;list.push(id)}
 }
 scenes['u'+n].actions.forEach(function(a){(a.docs||[]).forEach(function(id){if(list.indexOf(id)<0)list.push(id)})});
 return fold(w('review'),documentList(list),'after')
}
function endingList(){
 return state.ends.map(function(k){
  var scene=scenes[k];
  if(!scene||!scene.ending)return '';
  var n=+k.slice(-1);return fold(txt(scene.ending)+'　'+txt(scene.title),(n===5?face('26',3):face('Final',n-1))+'<div class="leaf">'+esc(txt(scene.text))+'</div><div class="theEnd">'+esc(txt(scene.aside))+'</div>','epilogues')
 }).join('')
}

function draw(y,q){document.title=txt(G.title);dropTurn();el.dataset.edge="";stop14();document.documentElement.classList.toggle('steady',!!state.steady);document.documentElement.classList.toggle('spacious',!!state.spacious);clearTimeout(timer);document.documentElement.lang=state.lang;document.documentElement.style.setProperty('--size',state.size+'px');el.innerHTML=mode==='home'?home():mode==='album'?album():reading();prepPen();if(mode==='read')quietEnd();align(q,y);if(y&&mode==='read')resumeLine(state.pos);
 addArrows();topY=scrollY;rcSound.sync(mode==='read'?(rollActive()&&state.pos.at||state.pos.k):'@title');if(mode==='read'&&state.pos.done)rcSound.rest();scrollRoll();reveal();save(false)}
function panel(kind,arg){dropTurn();modal=kind;ov.hidden=false;ov.className='';document.body.style.overflow='hidden';var html='';
 if(kind==='guide')html=manual();if(kind==='pace')html=paceMenu();
 if(kind==='image'){ov.className='zoom';scale=1;unlock(arg);save(false);html=inspect(arg)}
 if(kind==='book')html=journal();
 if(kind==='settings')html='<section class="panel"><div class="bookbar settingsHead"><h2>'+t('settings')+'</h2>'+btn('close',t('close'),'gold')+'</div><div class="flex"><span>'+t('lang')+'</span>'+selector()+'</div><div class="flex">'+btn('size-','A−')+'<b>'+t('type')+' '+state.size+'</b>'+btn('size+','A＋')+'</div>'+navSettings()+preferences()+audioUI()+'<p>'+t('size')+'</p></section>';
 if(kind==='audio')html='<section class="panel mixer"><h2>'+t('volume')+'</h2>'+audioUI()+btn('close',t('close'),'nav gold')+'</section>';
 if(kind==='slots'||kind==='askRead'||kind==='askWrite')html=slotUI(kind);
 if(kind==='confirm')html='<section class="panel"><p>'+t('reset')+'</p><div class="flex">'+btn('close',t('cancel'))+btn('start',t('ok'),'gold')+'</div></section>';
 ov.innerHTML=html;ov.scrollTop=0;if(kind==='image')fitArt();
}
var bookY=null;function close(){if(modal==='image'&&bookY!==null){panel('book');ov.scrollTop=bookY;bookY=null;return}modal='';ov.hidden=true;ov.innerHTML='';document.body.style.overflow=''}
function goHome(){save(true);mode='home';draw(0)}
function back(){if(glide){stop14();return true}if(modal){close();return true}if(mode==='home')return false;if(mode==='read'&&state.trail.length){state.pos=state.trail.pop();draw(state.pos.y)}else goHome();return true}
window.backGame=back;
document.addEventListener('toggle',function(e){if(e.target.open&&e.target.tagName==='DETAILS')rcSound.cue('lift')},true);
document.addEventListener('click',function(e){var target=e.target.closest('[data-c]');if(!target){if(e.target===ov)close();return}var a=target.dataset.c.split('/');switch(a[0]){
case 'pace14':panel('pace');break;
case 'glide':close();start14(+a[1]);break;
case 'page14':close();stepPage(a[1]==='up'?-1:1);break;
case 'nav15':chooseMode(a[1]);break;
case 'step15':stepPage(a[1]==='prev'?-1:1);break;
case 'quiet14':
 state.pos.exit=true;el.querySelector('.page').classList.remove('quietStory');rcSound.cue('lift');save(true);
 var pic=el.querySelector('.souvenir');if(pic)goTo(pic,92);break;
case 'desk14':case 'deduce':case 'early':rollAction(a[0]);break;
case 'leave14':pin();break;
case 'pin14':resumePin(+a[1]);break;
case 'phone':
 state.pos.called=a[1];var oldTop=target.getBoundingClientRect().top;
 var call=document.getElementById('call');call.innerHTML=phone();var same=call.querySelector('[aria-pressed=true]');same.focus({preventScroll:true});window.scrollBy(0,same.getBoundingClientRect().top-oldTop);rcSound.cue('key');save(true);break;
case 'remember':
 state.pos.closeup=!state.pos.closeup;
 target.setAttribute('aria-expanded',String(state.pos.closeup));
 target.nextElementSibling.hidden=!state.pos.closeup;
 if(state.pos.closeup){rcSound.cue([null,'saucers','pencil','steps','cloth','lift'][+state.pos.k.slice(-1)]);target.nextElementSibling.scrollIntoView({block:'nearest'})}
 save(true);break;
case 'pen':state.pos.pen=!state.pos.pen;prepPen();rcSound.cue('tin');save(true);break;
case 'mark':markLine(markID(state.pos.k,+a[1]),false);break;
case 'rub':markLine(a[1],true);break;
case 'guide':panel('guide');break;
case 'pref':
 var before=document.querySelectorAll('article p'),ref=Array.prototype.find.call(before,function(p){return p.getBoundingClientRect().bottom>76}),refTop=ref&&ref.getBoundingClientRect().top,refIdx=Array.prototype.indexOf.call(before,ref);
 state[a[1]]=!state[a[1]];var old=scrollY;
 if(a[1]==='single'&&mode==='read'&&/^C[1-8]$/.test(state.pos.k)){old=0;state.pos.at=null}
 draw(old);
 var after=document.querySelectorAll('article p')[refIdx];if(after&&old>70)window.scrollBy(0,after.getBoundingClientRect().top-refTop);
 save(true);panel('settings');break;
case 'talk':
 state.pos.talk=a[1]==='clear'?'':a[1];state.pos.replied=true;
 if(state.pos.talk){state.pos.choices=state.pos.choices||{};state.pos.choices[state.pos.k.slice(1)]=state.pos.talk}
 rcSound.cue(!state.pos.talk?'lift':state.pos.k==='P0'&&a[1]==='b'?'tin':a[1]==='a'?'chair':'cloth');
 rerenderBlock('talk',speak(),state.pos.talk?'button':'button');break;
case 'lab':
 var sceneNo=scenes[state.pos.k].chapter;state.pos.tryIt=a[1];
 rcSound.cue([null,['lift','lift'],['spinOK','spinErr'],['empty','horns'],['line','line'],['print','print'],['bag','bag'],['lift','seal'],['line','horns']][sceneNo][a[1]==='a'?0:1]);
 rerenderBlock('lab',bench(sceneNo),'.selected');break;
case 'forward':
 var oldk=state.pos.k;
 go(+a[1]);if(oldk!==state.pos.k&&/^box/.test(state.pos.k)){
 var curr=scenes[state.pos.k],to=nextFile(curr.chapter);
 if(to)go(curr.actions.findIndex(function(a){return a.goto===to&&allowed(a)}))
 }break;
case 'turn':case 'finish':
 var eNo=+state.pos.k.slice(-1);
 state.pos.turn=true;state.pos.done=eNo!==5||a[0]==='finish';
 rcSound.cue(a[0]==='finish'?'door':[null,'knock','pencil','steps','cloth','magazines'][eNo]);
 quietEnd();rerenderBlock('coda',finale(),'button');if(state.pos.done){rcSound.rest();quietEnd()}break;

case 'spot':selectSpot(+a[1]);break;
case 'book':panel('book');break;
case 'audio':panel('audio');break;
case 'slot':if(checkpoint)panel('slots');else writeSlot();break;
case 'askRead':case 'askWrite':if(checkpoint)panel(a[0]);break;
case 'write':writeSlot();break;case 'readslot':restore();break;
case 'mute':state.muted=!state.muted;applyVolumes();save(false);panel(modal);break;case 'test':rcSound.test();break;case 'start':close();start();break;case 'continue':mode='read';draw(state.pos.y);break;case 'home':goHome();break;case 'album':mode='album';draw(0);break;case 'act':go(+a[1]);break;case 'img':if(modal==='book')bookY=ov.scrollTop;panel('image',a[1]);break;case 'settings':panel('settings');break;case 'close':close();break;case 'reset':panel('confirm');break;case 'back':back();break;case 'size-':case 'size+':save(true);state.size=Math.max(16,Math.min(30,state.size+(a[0]==='size+'?2:-2)));draw(scrollY);panel('settings');break;case 'toggle':zoom(scale===1?2.3:1,e);break;case 'minus':zoom(scale-.5);break;case 'plus':zoom(scale+.5);break;case 'fit':zoom(1);break}});
document.addEventListener('change',function(e){if(e.target.tagName==='SELECT'){save(true);state.lang=e.target.value;draw(scrollY);if(modal)panel('settings')}});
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
