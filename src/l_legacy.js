// ---------------------------------------------------------------- your story: a chronicle of the big moments, retirement, and what the next pilot inherits
function chronHTML(){const c=(CAR.chron||[]).slice(-10).reverse(),L=CAR.lineage||[],open=UI.open.story;
  let h=`<div class="item"><div class="tags"><b>${th('lg.story')}</b>${chip(th('lg.days',{count:CAR.day}))}</div>`;
  if(open){h+=c.map(x=>`<p class="small"><span class="dim">${th('m.day',{day:x.d})}</span> ${th(x.k,x.v||{})}</p>`).join('')||`<p class="small dim">${th('lg.nothing')}</p>`;
    if(L.length)h+=`<p class="small"><b>${th('lg.before')}</b></p>`+L.slice(-5).reverse().map(p=>`<p class="small">${th('lg.past',{name:p.name,title:t('nmt.'+p.title),days:p.days})}</p>`).join('')}
  h+=`<div class="row">${B(th(open?'m.less':'lg.read'),()=>{UI.open.story=!open;renderUI()},{k:'story'})}${B(th('lg.retire'),()=>openScreen('confirm',{q:t('lg.retire_q'),yes:()=>{retire();UI.stack=[];openScreen('epilogue',{noBack:true})}}),{k:'retire',cls:'danger'})}</div></div>`;return h}
// what the valley says once you hang up the headset
function epilogue(){const N=ensureName(),held=heldTowns().length,alive=CAR.crew.filter(m=>m.st!=='dead').length,lines=[];
  lines.push(['epi.t.'+N.title,{name:CAR.pilot.name}]);
  lines.push(held?['epi.towns',{count:held}]:['epi.no_towns',{}]);
  lines.push(alive?['epi.crew',{count:alive}]:['epi.alone',{}]);
  lines.push([CAR.cr>=50000?'epi.rich':CAR.cr>=10000?'epi.comfy':'epi.poor',{cr:nf(CAR.cr)}]);
  const peace=(CAR.chron||[]).filter(x=>x.k==='log.dip_peace').length;if(peace)lines.push(['epi.peace',{count:peace}]);
  if(CAR.rv&&CAR.rv.gone)lines.push(['epi.rival',{co:rvCo()}]);
  lines.push(['epi.stats',{jobs:nf(CAR.st.jobs),kills:nf(CAR.st.kills),days:CAR.day}]);return lines}
// retire: write down the story, pick an heirloom, and remember the most loyal hand
function retire(){if(!CAR||CAR.retired)return;syncVeh&&syncVeh();const N=ensureName();
  const best=Object.values(CAR.items).sort((a,b)=>itemValue(b)-itemValue(a))[0];
  const friend=CAR.crew.filter(m=>m.st!=='dead').sort((a,b)=>(b.loy||0)-(a.loy||0))[0];
  CAR.retired={day:CAR.day,lines:epilogue(),sum:{name:CAR.pilot.name,title:N.title,days:CAR.day},
    cash:Math.min(8000,Math.round(CAR.cr*.1/50)*50),heir:best?JSON.parse(JSON.stringify(best)):null,
    friend:friend&&(friend.loy||0)>=50?JSON.parse(JSON.stringify(friend)):null};
  logE('log.retired',{name:CAR.pilot.name});saveCareer()}
// the next pilot starts with what was left to them
function inherit(old){if(!old||!old.retired||!CAR)return;const R=old.retired;
  CAR.lineage=(old.lineage||[]).concat([R.sum]);if(R.cash)CAR.cr+=R.cash;
  if(R.heir){const it=R.heir;it.u=uid();CAR.items[it.u]=it;CAR.heir=it.u}
  if(R.friend){const m=R.friend;m.id=uid();m.fee=0;m.lvl=Math.max(1,m.lvl-1);m.rel={};m.partner=null;m.goal=null;m.loy=60;m.st='ok';m.assign='squad';m.hist=[{d:1,k:'hist.came_back',v:{name:R.sum.name}}];CAR.cands.unshift(m)}
  chron('log.inherit',{name:R.sum.name,cr:nf(R.cash||0)})}
function chron(k,v){if(!CAR)return;CAR.chron=CAR.chron||[];CAR.chron.push({d:CAR.day,k,v:v||{}});if(CAR.chron.length>120)CAR.chron.shift()}
SCR.epilogue=()=>{const R=CAR&&CAR.retired;if(!R)return`<div class="card-c"><p>${th('lg.nothing')}</p>${B(th('m.no'),back,{k:'no'})}</div>`;
  return`<div class="sheet"><div class="bar-top"><h2>${th('lg.epi_head',{name:R.sum.name})}</h2></div><div class="scroll"><p class="lede">${th('nmt.'+R.sum.title)}</p>`+
    R.lines.map(([k,v])=>`<p>${th(k,v)}</p>`).join('')+
    `<p class="small dim">${th(R.heir?'lg.leaves_item':'lg.leaves',{cr:nf(R.cash),item:R.heir?itemName(R.heir):''})}${R.friend?' '+th('lg.friend_waits',{name:mercName(R.friend)}):''}</p>`+
    `<div class="col">${B(th('lg.next'),()=>{toTitle();openScreen('create')},{cls:'primary',k:'next'})}</div></div></div>`};
