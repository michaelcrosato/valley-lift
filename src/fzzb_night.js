// ---------------------------------------------------------------- day and night: the sun crosses the sky each day; dusk and night hide you from gunners, and the valley keeps its own hours
const SUN0=SUND.slice(),SUNAZ0=Math.atan2(SUN0[2],SUN0[0]);const DN={el:SUN0[1],t:0,k:0,phase:''};
const todOf=()=>CAR?((CAR.dayT/DAYLEN)+.27)%1:.5;
const clockOf=()=>{const m=Math.floor(todOf()*1440);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const nightK=()=>SET.noDN?0:clamp((.12-DN.el)/.2,0,1);
function dnSun(tod){const el=.24*Math.sin((tod-.25)*TAU)+.14,az=SUNAZ0+(tod-.5)*Math.PI;return[Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)]}
function updDayNight(dt){if(!CAR||!G)return;DN.t-=dt;if(DN.t>0)return;DN.t=1;const d=SET.noDN?SUN0:dnSun(todOf());const ch=Math.abs(d[0]-SUND[0])+Math.abs(d[1]-SUND[1])+Math.abs(d[2]-SUND[2]);
  if(ch>.002){SUND[0]=d[0];SUND[1]=d[1];SUND[2]=d[2];if(typeof ATM!=='undefined')ATM.alt=-1}DN.el=SUND[1];
  const ph=SET.noDN?'day':DN.el<-.02?'night':DN.el<.08?(todOf()<.5?'dawn':'dusk'):'day';if(ph!==DN.phase){const was=DN.phase;DN.phase=ph;if(was&&state==='play'&&(ph==='dusk'||ph==='dawn'||ph==='night'))radio('ops','ops.dn_'+ph)}}
// the dark spoils the aim of anyone shooting at you
{const ue=updEnts;updEnts=function(dt){const n0=G.eshots.length;const r=ue.apply(this,arguments);const k=nightK();if(k>0)for(let i=n0;i<G.eshots.length;i++){const s=G.eshots[i];if(s.at==='m'||s.tgt)continue;const v=Math.hypot(s.vx,s.vy,s.vz),sp=k*.07*v;s.vx+=rnd(-sp,sp);s.vy+=rnd(-sp,sp);s.vz+=rnd(-sp,sp)}return r}}
function dnPilotHTML(){return `<div class="item"><b>${th('dn.title')}</b> ${chip(clockOf(),'#9fd8ff')} ${chip(th('dn.'+(DN.phase||'day')),DN.phase==='night'?'#b7a6ff':'#ffd27a')}<p class="small">${th('dn.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+dnPilotHTML()}
{const ss=SCR.settings;SCR.settings=()=>{const h=ss();const k='<h3>'+th('m.s_features');const i=h.indexOf(k);if(i<0)return h;
  const row=setRow(th('m.s_daynight'),onoff(!SET.noDN),...tog('noDN'),'dn');return h.slice(0,i)+row+h.slice(i)}}
