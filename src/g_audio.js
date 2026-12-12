// ---------------------------------------------------------------- sound: rotor, turbine, wind and effects, all made in code
const AU={ctx:null};
function auInit(){if(AU.ctx){if(AU.ctx.state!=='running')AU.ctx.resume().catch(()=>{});return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;let c;try{c=new AC()}catch(e){return}AU.ctx=c;
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.6+b*3}AU.nb=nb;
  AU.master=c.createGain();AU.master.gain.value=masterVol();const comp=c.createDynamicsCompressor();AU.master.connect(comp);comp.connect(c.destination);
  const src=()=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.start(0,Math.random()*1.5);return s};
  // rotor: low noise chopped by the blade passes
  const r=src(),rf=c.createBiquadFilter();rf.type='lowpass';rf.frequency.value=180;rf.Q.value=.7;const rg=c.createGain();rg.gain.value=0;const rv=c.createGain();rv.gain.value=0;
  const lfo=c.createOscillator();lfo.type='sawtooth';lfo.frequency.value=20;const lg=c.createGain();lg.gain.value=0;lfo.connect(lg);lg.connect(rg.gain);lfo.start();
  r.connect(rf);rf.connect(rg);rg.connect(rv);rv.connect(AU.master);
  // blade slap: higher band, same chop, louder with collective and speed
  const s2=src(),sf=c.createBiquadFilter();sf.type='bandpass';sf.frequency.value=520;sf.Q.value=.9;const sg=c.createGain();sg.gain.value=0;const sl=c.createGain();sl.gain.value=0;lg.connect(sg.gain);
  s2.connect(sf);sf.connect(sg);sg.connect(sl);sl.connect(AU.master);
  // turbine whine
  const t=c.createOscillator();t.type='sawtooth';t.frequency.value=900;const tf=c.createBiquadFilter();tf.type='bandpass';tf.frequency.value=2400;tf.Q.value=3;const tg=c.createGain();tg.gain.value=0;
  t.connect(tf);tf.connect(tg);tg.connect(AU.master);t.start();
  // wind
  const w=src(),wf=c.createBiquadFilter();wf.type='highpass';wf.frequency.value=700;const wg=c.createGain();wg.gain.value=0;w.connect(wf);wf.connect(wg);wg.connect(AU.master);
  // warning tones
  const wo=c.createOscillator();wo.type='square';wo.frequency.value=1000;const wog=c.createGain();wog.gain.value=0;const wlp=c.createBiquadFilter();wlp.type='lowpass';wlp.frequency.value=2500;wo.connect(wlp);wlp.connect(wog);wog.connect(AU.master);wo.start();
  Object.assign(AU,{lfo,lg,rg,rv,sg,sl,t,tg,wg,wo,wog})}
// the 52in1 hub's own sound settings: everything this game plays is a sound effect, so its effects level and mute apply
const HUBS=()=>{try{return typeof window.AIHubSettings==='object'&&window.AIHubSettings?window.AIHubSettings:null}catch(e){return null}};
function masterVol(){const h=HUBS();if(SET.muted||(h&&h.muted))return 0;const fx=h&&typeof h.effects==='number'?clamp(h.effects,0,1):1;return SET.vol*fx}
function applyVol(){if(AU.master)AU.master.gain.value=masterVol()}
try{window.addEventListener('ai-hub-settings',applyVol);if(HUBS()&&HUBS().addEventListener)HUBS().addEventListener('change',applyVol)}catch(e){}
function setMute(m){SET.muted=m;saveSet();applyVol()}
function updAudio(dt,camDist){const c=AU.ctx;if(!c||c.state!=='running'||!AU.lfo)return;const T=c.currentTime,h=HL,on=state==='play'||state==='title';
  const rpm0=h&&h.alive&&on?h.rpm:0,hk=h?h.kind:'heli',rpm=hk==='heli'?rpm0:0,col=h?h.col:0,sp=h?Math.hypot(h.vx,h.vy,h.vz):0,near=clamp(1.4-camDist/60,.25,1);
  const set=(p,v,k)=>p.setTargetAtTime(v,T,k||.05);
  set(AU.lfo.frequency,Math.max(2,rpm*20.5));set(AU.lg.gain,rpm>.05?.5:0);set(AU.rg.gain,rpm>.05?.55:0);set(AU.rv.gain,rpm*rpm*(.55+col*.5)*near*1.3);
  set(AU.sg.gain,rpm>.05?.5:0);set(AU.sl.gain,rpm*rpm*(.04+col*col*.25+sstep((sp-25)/40)*.12)*near);
  if(hk==='heli'){set(AU.t.frequency,500+rpm*1100+col*120);set(AU.tg.gain,(h&&h.eng&&h.alive&&on?.012+col*.012:0)*rpm)}else{set(AU.t.frequency,(hk==='car'?90:180)+rpm0*(hk==='car'?260:700));set(AU.tg.gain,(h&&h.eng&&h.alive&&on?(hk==='car'?.03:.02)+col*.02:0)*Math.min(1,rpm0+.2)*near)}
  set(AU.wg.gain,on&&h&&h.alive?sstep((sp-10)/60)*.12:0,.2);
  // warning tone: missile launch beats a lock, a lock beats low rotor speed
  let wv=0,wf=1000;if(state==='play'&&h&&h.alive){const bt=T*1000;if(G.launch>0){wv=(bt/90|0)%2?.05:0;wf=1500}else if(G.lock>.05){wv=(bt/(G.lock>=1?60:260)|0)%2?.035:0;wf=1100}else if(hk==='heli'&&h.rpm<.86&&!h.onGround){wv=(bt/400|0)%2?.03:0;wf=600}}
  set(AU.wo.frequency,wf,.01);set(AU.wog.gain,wv,.005)}
function osc(type,f0,f1,dur,vol,t){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+dur+.05)}
function nz(dur,vol,ft,f0,f1,t,q){const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.nb;f.type=ft;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q||1;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(AU.master);s.start(t,Math.random());s.stop(t+dur+.05)}
const SFX={last:{}};
const sfx=(n,gap,fn)=>{SFX[n]=(...a)=>{const c=AU.ctx;if(!c||c.state!=='running'||!AU.master)return;const t=c.currentTime;if(t-(SFX.last[n]||0)<gap)return;SFX.last[n]=t;fn(t,...a)}};
sfx('gun',.03,t=>{nz(.07,.22,'highpass',1200,500,t,.7);osc('square',110,55,.06,.12,t)});
sfx('rocket',.05,t=>{nz(.7,.25,'bandpass',1800,300,t,.8);osc('sawtooth',90,40,.3,.08,t)});
sfx('flare',.1,t=>{for(let i=0;i<4;i++)nz(.12,.1,'bandpass',2600,1200,t+i*.06,2)});
sfx('boom',.06,(t,s)=>{s=s||1;nz(1.6*s,.6*s,'lowpass',900,60,t,.7);osc('sine',70,28,.9*s,.4*s,t)});
sfx('thump',.15,(t,s)=>{osc('sine',80,40,.25,.35*(s||1),t);nz(.15,.15*(s||1),'lowpass',400,100,t)});
sfx('clank',.05,t=>{osc('square',1400,700,.05,.07,t);nz(.06,.12,'highpass',2500,0,t)});
sfx('aa',.09,(t,d)=>{const v=clamp(1-d/1400,.02,.25);nz(.12,v,'lowpass',600,150,t)});
sfx('launch',.5,t=>{nz(1.5,.25,'bandpass',600,200,t,.6)});
sfx('board',.12,t=>{osc('sine',660,880,.08,.05,t)});
sfx('ok',.2,t=>{osc('sine',660,660,.12,.08,t);osc('sine',990,990,.16,.08,t+.1)});
sfx('win',.5,t=>{[523,659,784,1047].forEach((f,i)=>osc('triangle',f,f,.35,.09,t+i*.11))});
sfx('radio',.3,t=>{nz(.08,.06,'bandpass',1800,0,t,4)});
sfx('click',.15,t=>{osc('square',300,200,.04,.05,t)});
sfx('alarm',1,t=>{for(let i=0;i<3;i++)osc('square',900,900,.15,.06,t+i*.3)});

sfx('tick',.05,t=>osc('sine',1400,1400,.03,.05,t));
