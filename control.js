(function(){
'use strict';
var c,engine,scene='',mode='',paused=false,away=false,settings=[62,68,46,100],sfx,water,music,live={},pno=0,ms=0,sea=0,wet=false,fan=null,wind=0,waves=0,cold=true;
function now(){return c.currentTime}
function active(){return c&&!paused&&!away&&!document.hidden}
function wake(){
 try{
  if(!c){
   c=new (window.AudioContext||window.webkitAudioContext)();engine=new RCInstruments(c,417);sfx=engine.bus('space');water=engine.bus('sea');music=engine.bus('music');
   engine.vol.apply(engine,settings);
   var n=c.createBufferSource();n.buffer=c.createBuffer(1,1,c.sampleRate);n.connect(c.destination);n.start();setInterval(tick,150)
  }
  if(active()&&c.state==='suspended')c.resume().catch(function(){});
 }catch(e){console.warn('Audio unavailable')}
}
function sleep(){
 if(!c)return;
 if(!active()){if(c.state==='running')c.suspend().catch(function(){})}
 else if(c.state==='suspended'&&scene)c.resume().catch(function(){});
}
function retire(bus,time){
 var g=bus.gain;g.cancelScheduledValues(now());g.setTargetAtTime(0,now(),time/5);
 setTimeout(function(){bus.disconnect()},time*1000+150)
}
function vol(prefs){settings=prefs.slice();if(engine)engine.vol.apply(engine,settings)}
function audible(i){return settings[3]>0&&settings[i]>0}
function tick(){
 if(!active()||!engine||c.state!=='running')return;
 var t=now();
 if(mode&&ms<=t+.54&&audible(0)){
  if(ms<t)ms=t+.04;
  ms+=engine.phrase(mode,pno++,ms,music,scene==='@title')
 }
 if(fan&&wind<t+.42&&audible(2)){
  wind=Math.max(t+.016,wind);engine.effect('fan',wind,fan);wind+=7.44
 }
 if(wet&&sea<t+.44&&audible(2)){
  if(sea<t)sea=t+.03;
  engine.effect('sea',sea,water);sea+=5.22+.32*Math.sin(1.74*waves++);
 }
}
function switchTo(m,after,level){
 if(mode!==m){
  var had=!!mode;
  retire(music,had?1.93:.24);music=engine.bus('music');mode=m;pno=0;
  ms=now()+Math.max(had?.57:.08,after||0);
  music.gain.setValueAtTime(had?0:.45,now());
  music.gain.linearRampToValueAtTime(level||1,ms+(had?1.30:.55));
 }else{
  var g=music.gain,t=now(),v=g.value;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
  else{g.cancelScheduledValues(t);g.setValueAtTime(v,t)}
  g.setTargetAtTime(level||1,t,.42)
 }
}
function event(n,after){if(active()&&engine&&audible(1))engine.effect(n,now()+(after||.018),sfx)}
function cue(n){
 wake();if(!active()||!engine||!audible(1))return;
 retire(sfx,.12);sfx=engine.bus('space');event(n);tick()
}
function sync(k){
 if(!engine)wake();
 if(!engine||scene===k)return;
 scene=k;live={};retire(sfx,.15);sfx=engine.bus('space');
 if(fan){retire(fan,1.96);fan=null}
 var atSea=/^(B8|D0|E3|E4|waitpaper)$/.test(k);
 if(atSea!==wet){retire(water,.95);water=engine.bus('sea');sea=now()+.04;wet=atSea}
 if(k==='@title'){
  fan=engine.bus('sea');wind=now()+.02;
  if(cold&&audible(1)){event('boot',.48)}
  switchTo('table',cold?1.96:.67,.69);cold=false;tick();return
 }
 if(/^end/.test(k)){switchTo(k==='end2'?'press':k==='end3'?'lamp':'doorstep',.64,.81);event('lift');tick();return}
 if(!k||k==='M20'||k==='M31'){switchTo('');if(k)event('paper');return}
 if(atSea){switchTo(k==='E3'?'alone':'',1.73);if(k==='E3')event('line');tick();return}
 if(k==='H6'){switchTo('return',.35,.72);event('paper');return}
 if(k==='E1'||k==='E2'){switchTo(k==='E1'?'table':'desk',.87,.82);event(k==='E1'?'printer':'paper');return}
 var table=/^(P|B|C8|M29|M30|M32)/.test(k),file=/^[MAH]/.test(k);
 var part=window.CASE.G.scenes[k],ch=part?part.chapter:0;
 var score=table?'table':ch===3||ch===4?'scan':ch>=5&&ch<=7?'press':'desk';
 if(/^B[1-7]$/.test(k)||k==='P1')score='lamp';
 switchTo(score,k==='P0'?1.92:k==='C1'?1.62:.37,file ? .65 : 1);
 if(k==='P0')event('saucers');
 else if(k==='C1'||k==='M07')event('drive');
 else if(k==='A08')event('printer');
 else if(k==='M22')event('lift');
 else if(/^q[1-8]$/.test(k))event('bag');
 else if(/^u[1-8]$/.test(k))event('lift');
 else if(/err/.test(k))event('empty');
 else if(/^v\d/.test(k))event('seal');
 else if(/^A/.test(k))event('lift');
 else if(/^([MH]|last)/.test(k)||k==='P1')event('paper');
 else if(/^B[137]$/.test(k))event('pencil');
 else event('key');
 tick()
}
function see(){
 if(!active()||!engine||!scene)return;
 var ps=document.querySelectorAll(scene.indexOf('end')===0?'article p':'article>p');
 function reached(i){return ps[i]&&ps[i].getBoundingClientRect().top<window.innerHeight*.9}
 if(scene==='E4'||scene==='waitpaper'){
  if(reached(7)&&!live.h){
   live.h=true;live.finish=now()+3.95;
   if(!reached(14))event('horns')
  }
  if(reached(11)&&!live.r){live.r=true;switchTo('return',Math.max(.15,(live.finish||0)-now()),.95)}
  if(reached(14)&&!live.p){live.p=true;event('pencil',Math.max(.2,(live.finish||0)-now()+.23))}
 }else if(scene==='end5'&&ps.length>=10&&reached(ps.length-2)&&!live.chair){live.chair=true;event('chair',.67)}
 else if(scene==='E3'&&reached(6)&&!live.s){live.s=true;event('snip')}
 else if(scene==='H6'&&reached(8)&&!live.end){live.end=true;switchTo('')}
}
function pause(v){paused=v;sleep();if(!v)tick()}
function onHide(){away=document.hidden;sleep()}
document.addEventListener('visibilitychange',onHide);
document.addEventListener('click',wake,true);
document.addEventListener('touchend',wake,{passive:true});
function rest(){if(engine&&mode)switchTo('')}
window.rcSound={rest:rest,cue:cue,sync:sync,see:see,pause:pause,wake:wake,vol:vol,test:function(){wake();event('key')}};
})();
