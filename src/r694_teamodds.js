// Round 694: what shapes the odds. The team picker now explains itself. Under the chance of success it lists what is helping or hurting: who leads, crew who are shaken by this kind of job, crew with a knack for it, pairs who work well together or clash, backup rifles and gunners, whether the client asked for someone by name, and whether hazard pay is on for a risky job.
function tpbLines(o,ids){if(!CAR||!o)return[];const ms=(ids||[]).map(crewById).filter(Boolean);const L=[];if(!ms.length)return L;
  if(ms.length>=2){const e=tldEdge(ms[0],o.type);L.push(th(e>0?'tpb.lead_good':e<0?'tpb.lead_bad':'tpb.lead',{name:mercName(ms[0])}))}
  for(const m of ms){if(m.nrv&&m.nrv.type===o.type)L.push(th('tpb.shaken',{name:mercName(m)}));const k=knkLv(m,o.type);if(k)L.push(th('tpb.knack',{name:mercName(m),n:k}));
    if(m.role2&&['rifle','gunner'].includes(m.role2)&&!['rifle','gunner'].includes(m.role))L.push(th('tpb.backup',{name:mercName(m)}))}
  const T=CAR.tdm||{};for(let i=0;i<ms.length;i++)for(let j=i+1;j<ms.length;j++){const a=ms[i],b=ms[j];if((T[tdmKey(a.id,b.id)]||0)>=TDM_NEED)L.push(th('tpb.pair',{a:mercName(a),b:mercName(b)}));if(tdmFoes(a,b))L.push(th('tpb.clash',{a:mercName(a),b:mercName(b)}))}
  if(o.want){const w=crewById(o.want);if(w)L.push(th(ids.includes(o.want)?'tpb.want_in':'tpb.want_out',{name:mercName(w)}))}
  if(hzpRisky(o))L.push(th(CAR.hzp?'tpb.hzp_on':'tpb.hzp_off'));
  return L}
{const s0=SCR.team;SCR.team=function(s){const h=s0.apply(this,arguments);const o=G&&G.offers?G.offers.find(x=>x.id===s.o):null;if(!o)return h;const L=tpbLines(o,UI.sel.team||[]);if(!L.length)return h;
  const mark='</b></p><div class="row">';const i=h.lastIndexOf(mark);if(i<0)return h;return h.slice(0,i)+'</b></p><p class="small">'+L.join(' · ')+'</p><div class="row">'+h.slice(i+mark.length)}}
