/* RetroCase / 1998 • interactive sound engine. All synthesis uses Web Audio. */
(function(root){
'use strict';
function Engine(c,seed){
 var self=this,cache={},gain=function(to,n){var a=c.createGain();a.gain.value=n;a.connect(to);return a},
 master=c.createDynamicsCompressor();master.threshold.value=-12;master.knee.value=8;master.ratio.value=5;master.attack.value=.005;master.release.value=.24;master.connect(c.destination);
 var music=gain(master,0),fx=gain(master,0),wash=gain(master,0),msend=gain(music,.8),dry=gain(fx,.78);
 var echo=c.createDelay(1),echoF=c.createBiquadFilter();echo.delayTime.value=.392;echoF.frequency.value=1640;
 msend.connect(echo);echo.connect(echoF);var fb=gain(echoF,.205);fb.connect(echo);fb.connect(music);
 var plate=c.createDelay(1);plate.delayTime.value=.215;dry.connect(plate);var rv=gain(plate,.245);rv.connect(fx);rv.connect(plate);
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 var noise=c.createBuffer(1,Math.ceil(c.sampleRate*3.35),c.sampleRate),a=noise.getChannelData(0);
 for(var i=0;i<a.length;i++)a[i]=rnd()*2-1;
 function pan(to,x){if(!c.createStereoPanner||!x)return to;var p=c.createStereoPanner();p.pan.value=x;p.connect(to);return p}
 function env(to,t,d,v,attack,hold,expo,x){
  var a=gain(pan(to,x),0),g=a.gain;g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+attack);
  if(hold>0)g.linearRampToValueAtTime(v*.89,t+attack+hold);
  if(expo)g.exponentialRampToValueAtTime(.00002,t+d-.005);else g.linearRampToValueAtTime(.00001,t+d-.005);
  g.linearRampToValueAtTime(0,t+d);return a
 }
 function hiss(to,t,d,fr,end,w,v,x,at,h){
  var n=c.createBufferSource(),b=c.createBiquadFilter();n.buffer=noise;n.loop=true;b.type='bandpass';b.Q.value=w;b.frequency.setValueAtTime(fr,t);b.frequency.exponentialRampToValueAtTime(end,t+d);
  n.connect(b);b.connect(env(to,t,d,v,at||d*.2,h||0,false,x));n.start(t,rnd()*2);n.stop(t+d+.01)
 }
 function wave(to,t,d,f,f2,v,at,h,x,partials,expo){
  var o=c.createOscillator(),key=partials.join('_');
  if(!cache[key])cache[key]=c.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0].concat(partials)));
  o.setPeriodicWave(cache[key]);o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+d*.8);
  o.connect(env(to,t,d,v,at,h,expo,x));o.start(t);o.stop(t+d+.015)
 }
 function strike(to,t,d,f,v,x){wave(to,t,d,f,f*.998,v,.004,0,x,[1,.24,.08,.03],true);wave(to,t,d*.31,f*2.72,f*2.71,v*.24,.003,0,x,[1],true)}
 function motor(to,t){
  hiss(to,t,2.22,480,1720,1.1,.055,-.12,.5,.53);
  [[74,.094],[147,.043],[387,.018]].forEach(function(a){wave(to,t,1.98,a[0],a[0]*2.2,a[1],.32,.62,-.11,[1,.32,.14,.05],false)});
  [0,.155,.89,1.04,1.33].forEach(function(s,j){hiss(to,t+s,.076,2410,560,1,.113,-.1,.003);strike(to,t+s,.1,j===0?272:490,.049,-.1)})
 }
 function sheet(to,t,s){
  hiss(to,t,.46*s,1300,3900,.8,.095,.25,.08*s);hiss(to,t+.08*s,.4*s,2100,650,1,.141,-.18,.06*s);
  for(var i=0;i<8;i++)hiss(to,t+(.03+i*.039)*s,.034,1800+rnd()*3300,1440,1.2,.023+rnd()*.053,.21,.002)
 }
 function key(to,t,x){strike(to,t,.095,468,.068,x);hiss(to,t,.033,3200,1020,.8,.074,x,.001);hiss(to,t+.048,.021,1100,2700,.6,.04,x,.002)}
 function horn(to,t,d){
  var f=149.1;[1,1.497,2.006].forEach(function(r,j){
   var b=c.createOscillator(),g=env(to,t+j*.012,d,[.153,.095,.042][j],.109,d-.278,false,-.13);
   b.type='triangle';b.frequency.setValueAtTime(f*r*.936,t);b.frequency.exponentialRampToValueAtTime(f*r,t+.082);b.frequency.linearRampToValueAtTime(f*r*.991,t+d-.22);b.frequency.exponentialRampToValueAtTime(f*r*.946,t+d);b.connect(g);b.start(t);b.stop(t+d+.02);
   wave(to,t+.19,d+.85,f*r*.997,f*r*.99,.025/(j+1),.23,d-.32,.31,[1,.13,.02],false)
  });hiss(to,t,d+.12,428,568,.85,.054,-.14,.115,d-.27)
 }
 this.vol=function(m,s,b,level){var trim=level==null?1:Math.pow(level/100,1.5);[[music,m],[fx,s],[wash,b]].forEach(function(a){a[0].gain.setTargetAtTime(Math.pow(a[1]/100,1.6)*1.45*trim,c.currentTime,.036)})};
 this.bus=function(type){return gain(type==='music'?msend:type==='sea'?wash:type==='space'?dry:fx,1)};
 this.effect=function(n,t,b){
  b=b||fx;
  switch(n){
   case 'lift':
    sheet(b,t,.6);strike(b,t+.23,.102,253,.033,-.18);break;
   case 'bag':
    hiss(b,t,.26,980,2800,.9,.122,-.11,.013);sheet(b,t+.15,.84);key(b,t+.47,.15);break;
   case 'tin':
    [0,.067,.159,.213].forEach(function(z,i){strike(b,t+z,.23,1710-i*94,.036/(i+1),-.12+i*.04)});
    strike(b,t,.52,842,.033,-.04);break;
   case 'cloth':
    hiss(b,t,.43,374,1382,.75,.074,-.21,.094);hiss(b,t+.14,.47,1132,399,.82,.043,.12,.13);break;
   case 'chair':
    hiss(b,t,.37,560,218,.61,.107,-.15,.034);wave(b,t+.04,.43,155,102,.033,.041,.05,-.21,[.82,.31,.06,.09],false);
    strike(b,t+.42,.13,134,.053,.12);break;
   case 'steps':
    [0,.44,.98,1.48].forEach(function(z,i){var a=.082-.008*i,p=i%2?.21:-.18;
     wave(b,t+z,.28,129,74,a,.008,.02,p,[1,.14,.25],true);hiss(b,t+z,.23,830,320,.6,a,p,.009)});
    key(b,t+.77,-.19);break;
   case 'knock':
    [0,.203,.472].forEach(function(z,i){wave(b,t+z,.233,201,146,.10-i*.009,.005,.008,-.12,[1,.28,.19,.034],true);hiss(b,t+z,.076,1600,310,.82,.067,.1,.004)});break;
   case 'empty':
    key(b,t,.03);wave(b,t+.1,.09,499,498,.041,.005,.028,0,[1,.23,.09],true);break;
   case 'spinErr':case 'spinOK':
    key(b,t,-.22);hiss(b,t+.07,.62,161,1380,.85,.098,-.15,.15);
    wave(b,t+.04,.69,96,310,.035,.17,.14,.05,[1,.18,.22,.06],false);
    if(n==='spinOK'){horn(b,t+.7,1.13);horn(b,t+2.64,.84)}else{key(b,t+.72,.1);key(b,t+.83,.12)}break;
   case 'print':
    for(var j=0;j<7;j++){hiss(b,t+j*.055,.049,1100,2530,.53,.093,.11,.003);strike(b,t+j*.055,.052,416,.024,-.12)}
    sheet(b,t+.33,.48);break;
   case 'magazines':sheet(b,t,.92);sheet(b,t+.51,.82);sheet(b,t+1,1.22);break;
   case 'door':
    [0,.08,.13,.233].forEach(function(z,i){strike(b,t+z,.29,1712+i*197,.024,.15);strike(b,t+z,.16,713+i*79,.023,.12)});
    hiss(b,t+.18,.23,974,346,.84,.098,.17,.02);key(b,t+.38,.03);strike(b,t+.49,.31,146,.076,-.12);break;
   case 'key':key(b,t,0);break;
   case 'paper':sheet(b,t,.82);break;
   case 'drive':motor(b,t);break;
   case 'printer':for(var i=0;i<3;i++){var z=t+.3*i;hiss(b,z,.24,1260,2650,.73,.073,-.08);wave(b,z,.23,247+i*12,303,.029,.03,.115,-.08,[.15,1,.1,.5,.27,.25],false);for(var j=0;j<7;j++)hiss(b,z+j*.029,.019,2500,978,1,.066,0,.002)}
    sheet(b,t+.87,1.29);break;
   case 'pencil':hiss(b,t,.355,1600,4900,1.35,.147,.04,.025,.18);strike(b,t+.34,.074,406,.05,-.09);break;
   case 'saucers':[0,.382,.812,1.347].forEach(function(d,i){var f=[1231,1522,1370,1049][i];strike(b,t+d,.94,f,.038+i*.003,i*.18-.32);strike(b,t+d+.013,.42,f*1.39,.017,.01);hiss(b,t+d,.073,3250,4400,1,.037,.06,.003)});break;
   case 'seal':wave(b,t,.197,190,67,.148,.004,.009,.04,[1,.15,.12,.06],true);hiss(b,t,.081,1340,480,.69,.124,.21,.003);hiss(b,t+.12,.047,642,1732,1.21,.055,.1,.003);break;
   case 'horns':horn(b,t,1.51);horn(b,t+2.46,.94);break;
   case 'boot':
    // One soft disk seek on a cold start, never repeated on theme loops.
    [.02,.087,.159,.49,.56].forEach(function(offset,i){
     var v=[.044,.029,.022,.037,.024][i];
     hiss(b,t+offset,.055,1680,480,.92,v,-.12,.004);strike(b,t+offset,.082,219+i*12,v*.88,-.12)
    });break;
   case 'fan':
    hiss(b,t,12.6,272,301,.57,.030,-.17,3.2,1.28);
    hiss(b,t,12.7,910,758,.82,.009,.29,3.31,1.43);
    wave(b,t,12.35,98.07,98.45,.006,3.14,1.72,-.08,[1,.2,.18],false);break;
   case 'sea':
    hiss(b,t,7.41,262,539,.68,.144,-.33,2.31,.36);hiss(b,t+.31,6.26,1347,627,.71,.049,.42,1.74);
    hiss(b,t+2.82,5.14,643,270,.83,.127,.32,1.07);hiss(b,t+2.79,3.5,2540,1368,.95,.048,-.13,.86);break;
   case 'line':hiss(b,t,1.53,367,1276,.56,.118,.26,.33);hiss(b,t+.15,1.07,1230,428,.79,.076,-.28,.26);wave(b,t+.11,.411,368,187,.047,.016,.035,-.26,[1,.27,.14,.03],true);break;
   case 'snip':key(b,t,-.23);hiss(b,t+.11,.138,3987,948,.83,.089,.07,.003);break
  }
 };
 // Each event is one phrase. Readers advance independently of the score.
 var grids={
  "lamp":{"beat":0.84,"step":6,"chords":[[48,55,60,64,69],[47,55,59,62,67],[45,52,60,64,67],[43,50,59,62,67],[41,48,57,60,64],[40,47,55,59,64],[38,45,53,60,65],[43,50,57,60,64]],"leads":[[[1,64],[2.5,69],[4,67]],[[0.5,62],[2,59]],[[1,60],[3,64],[4.5,62]],[[1,59]],[[0.5,60],[1.5,64],[3,69],[4,72]],[[1,71],[3,67]],[[1.5,65],[3,64],[4.5,60]],[[0.5,62],[2,55]]]},"scan":{"beat":0.63,"step":8,"chords":[[40,47,54,59,62],[38,45,53,59,64],[41,48,55,60,64],[45,52,59,60,67],[43,50,57,59,62],[40,47,55,59,64]],"leads":[[[1,59],[3,62],[6,66]],[[2,65],[3.5,64]],[[1,60],[4,64],[6.5,67]],[[0.5,64],[3.5,60],[7,59]],[[1.5,57],[5,62]],[[2.5,59],[4,55]]]},"press":{"beat":0.755,"step":6,"chords":[[45,52,60,64,71],[41,48,55,59,64],[40,47,55,60,64],[38,45,53,60,65],[41,48,57,60,64],[40,47,55,59,64],[43,50,55,59,62],[40,47,56,62,64]],"leads":[[[0.25,64],[1.25,71],[3,69]],[[1.5,67],[3.75,64]],[[0.25,60],[2,59]],[[0.5,57],[4,53]],[[2,60],[3.5,64]],[[1,67],[2.75,64],[4.5,59]],[[3,62]],[[0.5,59],[2.5,56]]]},"doorstep":{"beat":0.968,"step":6,"chords":[[48,55,60,64,67],[43,50,59,62,69],[45,52,60,64,69],[40,47,55,62,67],[41,48,57,60,64],[38,45,53,60,65],[43,50,57,60,62],[36,48,55,60,64]],"leads":[[[1,64],[2.5,69],[4,67]],[[0.25,62],[3.5,59]],[[1,60],[2,64],[3.5,69],[4.5,72]],[[1,71],[2.5,67]],[[0.5,69],[2.5,64],[4.5,60]],[[1.5,57],[3,60]],[[1,62],[2.5,67],[4,64]],[[0.75,60]]]},

  table:{beat:.825,step:6,chords:[[48,55,62,64,71],[45,52,59,60,67],[41,48,57,64,67],[43,50,57,60,62],[40,47,55,62,67],[41,48,55,57,64],[38,45,53,60,64],[43,50,55,62,69]],leads:[
    [[0,67],[.75,72],[2,71],[3.5,64],[4,62]],[[.5,60],[2.5,64],[3.5,67]],[[0,69],[1.5,72],[2,76],[4.5,67]],[[.5,64],[2,62]],[[0,59],[1.5,64],[3,67],[3.75,71],[4.75,69]],[[.5,67],[2,64],[3.5,60]],[[0,65],[.75,69],[1.5,72],[3.5,71],[4,64]],[[1,62],[3,55]]]},
  desk:{beat:.682,step:8,chords:[[45,52,59,60,67],[42,48,57,60,64],[41,48,55,59,64],[40,47,55,59,62],[38,45,52,57,65],[40,47,56,62,64]],
    leads:[[[1,76],[1.5,72],[3.5,71],[6,67]],[[2,69],[5,64]],[[.5,64],[2.5,67],[3,71],[5.5,72]],[[1,71],[2,67],[5.5,62]],[[1,65],[3,64],[3.5,60],[6,57]],[[.5,59],[1.5,62],[4,68]]]},
  alone:{beat:.913,step:6,chords:[[45,52,60,64,71],[38,45,53,60,64],[43,50,57,60,62],[40,47,55,59,62],[41,48,55,62,64],[45,52,59,60,64]],
    leads:[[[.5,67],[1,72],[2.5,71]],[[1.5,69],[4,64]],[[.5,62],[2.5,57]],[[2,59],[3,62]],[[0,60],[2.5,64],[4,67]],[[2,59]]]},
  return:{beat:.865,step:6,chords:[[48,55,60,64,67],[47,55,62,67,69],[45,52,60,64,71],[43,50,59,62,67],[41,48,55,57,64],[38,45,53,60,64],[43,50,57,60,65],[36,48,55,62,64]],
    leads:[[[0,67],[.75,72],[2,71],[3.5,76],[4.5,79]],[[0,74],[1.5,71],[3,67],[3.75,69]],[[0,72],[2,76],[2.75,74],[4,71]],[[.5,67],[2,62]],[[0,64],[.75,69],[2,72],[3.5,76]],[[.5,74],[2,69],[4,65]],[[0,60],[1.5,62],[3.5,67],[4.5,71]],[[0,72],[2,64],[3,60]]]}
 };
 function hz(n){return 440*Math.pow(2,(n-69)/12)}
 function string(bus,t,d,n,v,x){
  var f=hz(n);
  wave(bus,t,d,f,f*.9996,v,.028,.034,x,[1,.25,.104,.042,.026,.014],true);
  wave(bus,t+.019,d*.93,f*1.0022,f*1.0006,v*.32,.036,.042,x+.085,[1,.2,.068,.016],true);
  wave(bus,t+.004,d*.24,f*3.002,f*3.001,v*.105,.011,0,x,[1,.17],true)
 }
 function air(bus,t,d,n,v,x,slow){
  var f=hz(n),a=slow?1.53:.89;
  wave(bus,t,d,f*.999,f,v,a,d*.20,x,[1,.125,.046],false);
  wave(bus,t+.115,d,f*1.0018,f*.9998,v*.46,a+.1,d*.21,-x,[1,.068,.04],false)
 }
 // Chords run on one continuous clock. At each turnaround, sustain a shared
 // pitch, thin the right hand and delay the next bass attack slightly.
 this.phrase=function(n,k,t,b,title){
  var p=grids[n],len=p.chords.length,j=k%len,beat=p.beat,d=p.step*beat,notes=p.chords[j],rep=Math.floor(k/len);
  var desk=n==='desk'||n==='scan',solo=n==='alone'||n==='press',first=k===0,seam=j===0&&!first,last=j===len-1;
  var pattern=rep%4,weight=[1,.86,.79,.92][pattern],width=Math.sin(.58*k),breath=.94+.06*Math.cos(.93*k);
  var quiet=title||pattern===2,bridge=desk?64:n==='table'?55:64;
  var hold=last?d+2.65:d+1.75;
  // The open fifth and inner voices outlive the bar. No gated rests.
  air(b,t+.02,hold,notes[1],(desk?.031:.029)*breath,.21+.04*width,false);
  air(b,t+.135,d+1.81,notes[2],(desk?.014:.021)*breath,-.24,true);
  if(last)air(b,t+d-2.26,5.18,bridge,desk?.017:.020,-.08,false);
  if(desk){
   var steps=[0,1.5,3,4,5.5,7];
   steps.forEach(function(step,z){
    if(z&&((z+j+pattern)%5===3||quiet&&z%2||last&&z===5))return;
    var m=notes[[0,1,2,0,3,1][z]];
    string(b,t+step*beat+(seam&&!z?.13:0),z?1.82:2.95,m,(z===0?.084:.037)*weight,[-.21,.15,.25,-.15,.19,.11][z])
   })
  }else{
   string(b,t+(seam?.147:.035),5.73,notes[0],(seam?.065:.085)*breath,-.15);
   [1.5,3,4.5].forEach(function(step,z){
    if(solo&&z||quiet&&z===1||last&&z===2||pattern===1&&z===0&&j%2)return;
    var m=notes[(pattern===3?[3,2,1]:[2,3,1])[z]];
    string(b,t+step*beat+.013*width,3.95,m,.037*weight,z===0?.24:-.19)
   });
   if(n==='doorstep'&&!quiet&&j>=4){air(b,t+.2,d+.83,notes[4],.016,.17,true)}
   if(n==='return'){
    air(b,t+.39,d+1.25,notes[4],.021,.24,false);
    if(!quiet)string(b,t+beat*1.5,4.73,notes[2]-12,.051,-.26)
   }
  }
  p.leads[j].forEach(function(a,z){
   if(title&&(z>2||j%2&&z>0))return;
   if(pattern===1&&z%2||pattern===2&&z!==(j%2?1:0)||pattern===3&&z===1&&j%2)return;
   var shift=seam?.24:first?.31:.046, note=a[1];
   if(quiet&&note>=72&&j!==0)note-=12;
   var at=t+a[0]*beat+shift+.012*Math.sin(1.8*z+j);
   var amp=(desk?.056:.079)*(1-z*.059)*weight*(seam?.77:1)*(title?.89:1);
   string(b,at,desk?3.01:4.58,note,amp,.055+.076*width);
   if(n==='lamp'&&z===0&&!quiet)strike(b,at+.02,1.83,hz(note)*2,.0046,.1);
   if(n==='table'&&z===0&&!quiet&&!seam)strike(b,at+.021,1.62,hz(note)*2,.005,.22)
  });
  return d
 };

}
root.RCInstruments=Engine
})(window);
