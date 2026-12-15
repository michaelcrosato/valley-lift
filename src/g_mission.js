// ---------------------------------------------------------------- contracts: work for the factions, or against them
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const towns=()=>SITES.filter(s=>s.type==='town'),camps=()=>SITES.filter(s=>s.type==='camp');
const campAlive=s=>G.ents.some(e=>e.site===s.id&&(e.k==='aa'||e.k==='sam')&&e.hp>0);
const pick=a=>a[Math.random()*a.length|0];
const round50=v=>Math.round(v/50)*50;
const segD=(a,b,p)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/l,0,1);return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)};
const routeRisk=(a,b)=>camps().some(c=>campAlive(c)&&entHostile({fac:c.own,site:c.id})&&segD(a,b,c)<1800);
function place(p,nameFn,r){return{x:p.x,z:p.z,get name(){return nameFn?nameFn():p.name},r:r||60,site:p.site||p}}
const basePlace=(k,key)=>{const b=SITE.base;return{x:b[k][0],z:b[k][1],get name(){return t(key)},r:60,site:b}};
const JOBS=['supply','troops','extract','strike','convoy','escort','recon','smuggle','hunt'];
// which jobs each faction tends to offer
const FJOBS={auth:['supply','troops','strike','convoy','escort','recon','hunt'],front:['troops','extract','strike','convoy','smuggle','hunt'],corv:['supply','escort','convoy','strike','recon'],
  relief:['supply','extract','escort','supply','extract'],salt:['smuggle','smuggle','convoy','hunt','escort','recon']};
const enemiesOf=f=>FACS.filter(o=>o!==f&&rel(f,o)<-.2);
function nearLZ(p,maxD,minD){const c=LZS.filter(z=>{const d=dist2(z,p);return d<maxD&&d>(minD||0)});return c.length?pick(c):pick(LZS)}
function payK(f){const st=standing(f);return (st==='allied'?1.25:st==='friendly'?1.1:st==='wary'?.85:1)*wevPayK()*nmPayK()*callK('soldier')*arcK(f)*homeK()}
function makeOffer(type,opt){opt=opt||{};const base=SITE.base,lvl=CAR.pilot.lvl,lk=1+lvl*.08;
  const pool=FACS.filter(f=>rep(f)>-40&&(FJOBS[f].includes(type))&&!(CAR.grudge&&CAR.grudge[f]>CAR.day));const client=opt.client||(pool.length?pick(pool):null);if(!client)return null;
  const own=f=>SITES.filter(s=>s.own===f&&s.type!=='base');const mine=own(client);const home=mine.filter(s=>s.type==='town');
  const o={type,client,id:(CAR.uid=(CAR.uid||1)+1),rep:{},xp:0,loot:0,v:{}};const K=payK(client)*lk;
  const enemySite=()=>{const es=enemiesOf(client).flatMap(own).filter(s=>s.type==='camp');return opt.site||(es.length?pick(es):null)};
  if(type==='supply'){const tgt=home.length?pick(home):pick(towns().filter(s=>s.own!=='you'));const n=1+(Math.random()<.5?1:0),d=dist2(base,tgt);
    Object.assign(o,{n,src:basePlace('depot','place.depot'),dest:place(tgt.pads[0],()=>siteName(tgt.id)),reward:round50((700+d*.45+n*220)*K),xp:60+d*.02});o.rep[client]=5;o.v={n,count:n,place:siteName(tgt.id)};o.risky=routeRisk(base,tgt)}
  else if(type==='troops'){const from=home.length?pick(home):null;const es=enemySite();const lz=es?nearLZ(es,1600,700):pick(LZS);const n=3+(Math.random()*4|0),hot=Math.random()<.5;
    Object.assign(o,{n,hot,src:from?place(from.pads[0],()=>siteName(from.id)):basePlace('muster','place.muster'),dest:place(lz),reward:round50((1000+dist2(from||base,lz)*.55+(hot?900:0))*K),xp:90});o.rep[client]=7;o.v={n,count:n,place:from?siteName(from.id):t('place.muster'),to:lz.name}}
  else if(type==='extract'){const lz=pick(LZS),to=home.length?pick(home):null;const n=2+(Math.random()*3|0),hot=Math.random()<.55;
    Object.assign(o,{n,hot,surv:true,src:place(lz),dest:to?place(to.pads[0],()=>siteName(to.id)):basePlace('hospital','place.medpad'),reward:round50((1200+dist2(base,lz)*.6+(hot?1000:0))*K),xp:110});o.rep[client]=9;o.v={n,count:n,place:lz.name,to:to?siteName(to.id):t('place.medpad')}}
  else if(type==='strike'){const s=enemySite();if(!s)return null;const n=G.ents.filter(e=>e.site===s.id&&(e.k==='aa'||e.k==='sam')&&e.hp>0).length;if(!n)return null;
    Object.assign(o,{camp:s.id,tgt:s.own,dest:place(s,()=>siteName(s.id),140),reward:round50((2200+n*420)*K*(opt.war?1.3:1)),xp:220,loot:.4,war:opt.war});o.rep[client]=10;o.rep[s.own]=-8;o.v={place:siteName(s.id),tgt:facName(s.own),count:n}}
  else if(type==='convoy'){const ef=pick(enemiesOf(client).filter(f=>own(f).length>1&&f!=='relief'));if(!ef)return null;const ss=own(ef);const a=pick(ss),b=pick(ss.filter(x=>x!==a));
    Object.assign(o,{tgt:ef,a:a.id,b:b.id,dest:place({x:(a.x+b.x)/2,z:(a.z+b.z)/2},()=>t('place.road',{a:siteName(a.id),b:siteName(b.id)}),300),reward:round50((1800+dist2(a,b)*.3)*K),xp:180,loot:.5});
    o.rep[client]=8;o.rep[ef]=-7;o.v={tgt:facName(ef),a:siteName(a.id),b:siteName(b.id)}}
  else if(type==='escort'){if(mine.length<2)return null;const a=pick(mine),b=pick(mine.filter(x=>x!==a));
    Object.assign(o,{a:a.id,b:b.id,dest:place(a,()=>siteName(a.id),200),reward:round50((1500+dist2(a,b)*.35)*K),xp:160,loot:.3});o.rep[client]=8;o.v={a:siteName(a.id),b:siteName(b.id)}}
  else if(type==='recon'){const s=enemySite();if(!s)return null;const pts=[];for(let i=0;i<3;i++){const a=rnd(0,TAU),d=rnd(250,700);pts.push({x:s.x+Math.cos(a)*d,z:s.z+Math.sin(a)*d,done:false})}
    Object.assign(o,{tgt:s.own,camp:s.id,pts,dest:place(s,()=>siteName(s.id)),reward:round50((1400+dist2(base,s)*.3)*K),xp:150});o.rep[client]=6;o.rep[s.own]=-2;o.v={place:siteName(s.id),tgt:facName(s.own)}}
  else if(type==='smuggle'){const from=home.length?pick(home):null;if(!from)return null;const lz=nearLZ(from,4200,1500);
    Object.assign(o,{n:1,smug:1,src:place(from.pads[0],()=>siteName(from.id)),dest:place(lz),reward:round50((2400+dist2(from,lz)*.6)*K),xp:120});o.rep[client]=8;o.rep.auth=-4;o.v={place:siteName(from.id),to:lz.name}}
  else if(type==='hunt'){const ef=pick(enemiesOf(client).filter(f=>own(f).length&&f!=='relief'));if(!ef)return null;const s=pick(own(ef)),who=pick(NAMES1)+' '+pick(NAMES2);
    Object.assign(o,{tgt:ef,camp:s.id,who,dest:place(s,()=>siteName(s.id),600),reward:round50(3000*K),xp:260,loot:1});o.rep[client]=7;o.rep[ef]=-6;o.v={name:tn(who),tgt:facName(ef),place:siteName(s.id)}}
  return o}
const offerTitle=o=>t('job.'+o.type+'.title',o.v);
const offerBrief=o=>t('job.'+o.type+'.brief',o.v);
function genOffers(keep){const n=boardSize();const out=keep?G.offers.filter(o=>o.war):[];let tries=0;
  if(CAR.first&&!out.length){const o=makeOffer('supply',{client:'relief'});if(o){o.reward+=500;o.first=1;out.push(o)}}
  while(out.length<n&&tries++<40){const ty=pick(JOBS),o=makeOffer(ty);if(o&&!out.some(x=>x.type===o.type&&x.client===o.client))out.push(o)}G.offers=out;arcOffers()}
function accept(id){const i=G.offers.findIndex(o=>o.id===id),o=G.offers[i];if(!o||G.mission)return false;G.mission=o;o.stage='go';o.t=0;G.offers.splice(i,1);SFX.ok&&SFX.ok();
  const fv=Object.assign({fac:facName(o.client)},o.v);
  if(o.type==='supply'){spawnCrates(o);radio('ops','ops.job_supply',fv)}
  else if(o.type==='smuggle'){spawnCrates(o);radio('fac:'+o.client,'fac.job_smuggle',fv)}
  else if(o.type==='troops'){spawnSquad(o,o.src.x,o.src.z,false);radio('fac:'+o.client,'fac.job_troops',fv);if(o.hot)o.hotPending=1}
  else if(o.type==='extract'){spawnSquad(o,o.src.x,o.src.z,true);radio('fac:'+o.client,'fac.job_extract',fv);if(o.hot)spawnHot(o.src,pick(enemiesOf(o.client).filter(f=>f!=='relief'))||'front')}
  else if(o.type==='strike'){radio('fac:'+o.client,'fac.job_strike',fv)}
  else if(o.type==='convoy'){const a=SITE[o.a],b=SITE[o.b];o.items=spawnConvoy(o.tgt,[{x:a.x,z:a.z},{x:(a.x+b.x)/2+rnd(-200,200),z:(a.z+b.z)/2+rnd(-200,200)},{x:b.x,z:b.z}],{n:3,armed:1,spd:7,flags:{mt:1}});
    for(const e of o.items)e.hunt=0;radio('fac:'+o.client,'fac.job_convoy',fv)}
  else if(o.type==='escort'){const a=SITE[o.a],b=SITE[o.b];o.items=spawnConvoy(o.client,[{x:a.x,z:a.z},{x:(a.x+b.x)/2+rnd(-150,150),z:(a.z+b.z)/2+rnd(-150,150)},{x:b.x,z:b.z}],{n:3,armed:0,spd:0,flags:{esc:1,keep:1}});
    o.raidAt=rnd(.35,.6);radio('fac:'+o.client,'fac.job_escort',fv)}
  else if(o.type==='recon'){radio('fac:'+o.client,'fac.job_recon',fv)}
  else if(o.type==='hunt'){const s=SITE[o.camp];const pts=[];for(let i=0;i<5;i++){const a=rnd(0,TAU),d=rnd(300,900);pts.push({x:s.x+Math.cos(a)*d,z:s.z+Math.sin(a)*d})}
    o.items=spawnConvoy(o.tgt,pts.concat(pts.slice().reverse()),{n:2,armed:2,spd:6,flags:{hunt:1,keep:1}});o.items[0].hp=o.ldr?950:420;o.items[0].boss=1;radio('fac:'+o.client,'fac.job_hunt',fv)}
  saveCareer();return true}
function spawnCrates(o){const[bx,bz]=[o.src.x,o.src.z];o.items=[];for(let i=0;i<o.n;i++){const e={k:'crate',x:bx-6+i*2.2,z:bz+8,y:0,mission:true,smug:o.smug};e.y=groundAt(e.x,e.z);G.ents.push(e);o.items.push(e)}}
function spawnSquad(o,x,z,surv){o.items=[];for(let i=0;i<o.n;i++){const a=i/o.n*TAU,e=infantry(x+Math.cos(a)*5,z+Math.sin(a)*5,'f');e.surv=surv;e.st='wait';e.fac=o.client;G.ents.push(e);o.items.push(e)}if(surv)o.smoke=true}
function spawnHot(p,fac){const a0=rnd(0,TAU);for(let i=0;i<6;i++){const a=a0+rnd(-.7,.7),d=rnd(140,230),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1)continue;const e=infantry(x,z,'e',null);e.fac=fac;e.grp='hot';G.ents.push(e)}G.prov.hot=900}
// where the marker points
function objective(){const m=G.mission;if(!m)return null;const st=m.stage;
  if(m.type==='strike')return{x:m.dest.x,z:m.dest.z,label:m.dest.name,y:SITE[m.camp].h};
  if(m.type==='convoy'||m.type==='escort'||m.type==='hunt'){const live=(m.items||[]).filter(e=>e.hp>0&&!e.arrived);const e=m.type==='hunt'?live.find(e=>e.boss)||live[0]:live[0];
    if(e&&(m.type!=='hunt'||Math.hypot(e.x-HL.x,e.z-HL.z)<1500||m.spotted)){if(m.type==='hunt')m.spotted=1;return{x:e.x,z:e.z,label:t(m.type==='escort'?'mark.escort':'mark.target'),y:e.y+2}}return{x:m.dest.x,z:m.dest.z,label:m.dest.name}}
  if(m.type==='recon'){const p=m.pts.find(p=>!p.done);return p?{x:p.x,z:p.z,label:t('mark.recon',{count:m.pts.filter(p=>p.done).length+1})}:null}
  if(m.type==='supply'||m.type==='smuggle')return st==='go'||st==='loading'?{x:m.src.x,z:m.src.z+8,label:t('mark.load')}:{x:m.dest.x,z:m.dest.z,label:m.dest.name};
  if(m.type==='troops')return st==='go'||st==='loading'?{x:m.src.x,z:m.src.z,label:t('mark.squad')}:{x:m.dest.x,z:m.dest.z,label:m.dest.name};
  return st==='go'||st==='loading'?{x:m.src.x,z:m.src.z,label:m.src.name}:{x:m.dest.x,z:m.dest.z,label:m.dest.name}}
const landedOK=h=>h.alive&&h.onGround&&h.landT>.4&&Math.hypot(h.vx,h.vz)<1.6;
const nearP=(p,r)=>Math.hypot(HL.x-p.x,HL.z-p.z)<r;
// what the interact button would do right now, for the prompt and for the button itself
function interactAction(){const h=HL,m=G.mission;if(!h||!h.alive||state!=='play')return null;
  if(stranded())return{k:'act.recover',fn:()=>respawn(400)};
  const lr=h.kind==='plane'?170:1;
  if(m&&(m.type==='supply'||m.type==='smuggle')){
    if(m.stage==='go'&&nearP({x:m.src.x,z:m.src.z+8},45*lr))return landedOK(h)?{k:'act.load',fn:()=>{if(paxN(h)>h.S.seats-CRATE_SEATS*m.n||h.S.crates<m.n){G.prompt={k:'ui.no_room_cargo',age:0};return}m.stage='loading';m.lt=0;radio('ground','ground.loading')}}:{k:'act.land_load',wait:1};
    if(m.stage==='carry'&&nearP(m.dest,55*lr))return landedOK(h)?{k:'act.unload',fn:()=>{m.stage='unloading';m.lt=0;radio('ground','ground.unloading',{place:m.dest.name})}}:{k:'act.land_unload',wait:1};
    if(m.stage==='carry'&&!h.onGround&&h.agl<260&&nearP(m.dest,320)&&h.crates>0)return{k:'act.airdrop',fn:()=>airDrop(m)}}
  if(m&&(m.type==='troops'||m.type==='extract')){
    if(m.stage==='go'&&nearP(m.src,65*lr))return landedOK(h)?{k:m.type==='troops'?'act.board_squad':'act.board_survivors',fn:()=>{const free=h.S.seats-paxN(h)-h.crates*CRATE_SEATS;if(free<m.n){G.prompt={k:'ui.no_seats',age:0};return}
      m.stage='loading';for(const e of m.items)if(!e.gone)e.st='board';radio(m.surv?'survivor':'fac:'+m.client,m.surv?'ground.coming':'ground.mount_up')}}:{k:'act.land_board',wait:1};
    if(m.stage==='carry'&&nearP(m.dest,(m.type==='extract'?55:70)*lr))return landedOK(h)?{k:'act.drop_off',fn:()=>{m.stage='unloading';m.lt=0}}:{k:'act.land_drop',wait:1}}
  {const sl=liftAction(h);if(sl)return sl}{const pa=prisAction(h);if(pa)return pa}{const sa=salvAction(h);if(sa)return sa}{const ra=rumAction(h);if(ra)return ra}{const pa2=pirAction(h);if(pa2)return pa2}{const so=sosAction(h);if(so)return so}{const ba=btyAction(h);if(ba)return ba}{const ho=hostAction(h);if(ho)return ho}{const la=lendAction(h);if(la)return la}{const ra=retAction(h);if(ra)return ra}{const pa2=poiAction(h);if(pa2)return pa2}{const va=voteAction(h);if(va)return va}{const da=defAction(h);if(da)return da}{const st=stealAction(h);if(st)return st}{const fa=farpAction(h);if(fa)return fa}{const pr=prosAction(h);if(pr)return pr}{const md=medAction(h);if(md)return md}{const tu=tourAction(h);if(tu)return tu}{const ml=mailAction(h);if(ml)return ml}{const av=avAction(h);if(av)return av}{const wl=wildAction(h);if(wl)return wl}{const dk=darkAction(h);if(dk)return dk}{const rd=rdAction(h);if(rd)return rd}{const fe=festAction(h);if(fe)return fe}{const hs=hstAction(h);if(hs)return hs}{const ls=lostAction(h);if(ls)return ls}{const fl=fldAction(h);if(fl)return fl}{const sp=sprAction(h);if(sp)return sp}{const ln=lnAction(h);if(ln)return ln}{const mt=metAction(h);if(mt)return mt}{const fa=fltAction(h);if(fa)return fa}{const hd=hdAction(h);if(hd)return hd}{const jm=jmpAction(h);if(jm)return jm}{const rl=railAction(h);if(rl)return rl}{const sd=seedAction(h);if(sd)return sd}{const lg=logAction(h);if(lg)return lg}{const fm=flmAction(h);if(fm)return fm}{const pc=pchAction(h);if(pc)return pc}{const dg=digAction(h);if(dg)return dg}{const bl=balAction(h);if(bl)return bl}{const ms=mastAction(h);if(ms)return ms}{const tg=tagAction(h);if(tg)return tg}{const fg=fgAction(h);if(fg)return fg}{const sk=skAction(h);if(sk)return sk}{const sf=sfAction(h);if(sf)return sf}{const ij=ijAction(h);if(ij)return ij}{const nd=ndAction(h);if(nd)return nd}{const bt=btAction(h);if(bt)return bt}{const hc=hcAction(h);if(hc)return hc}{const hv=hvAction(h);if(hv)return hv}{const rw=rwAction(h);if(rw)return rw}{const sw=shwAction(h);if(sw)return sw}{const hg=hgtAction(h);if(hg)return hg}{const lk=lkAction(h);if(lk)return lk}{const fh=fshAction(h);if(fh)return fh}{const hy=hyAction(h);if(hy)return hy}{const sq=sqAction(h);if(sq)return sq}{const ob=obAction(h);if(ob)return ob}{const lf=lfAction(h);if(lf)return lf}{const eq=eqAction(h);if(eq)return eq}{const ou=ouAction(h);if(ou)return ou}{const sg=sgAction(h);if(sg)return sg}{const sb=sbAction(h);if(sb)return sb}{const px=pxAction(h);if(px)return px}{const df=dfAction(h);if(df)return df}{const lg=lgAction(h);if(lg)return lg}{const cn=cnAction(h);if(cn)return cn}{const ec=ecAction(h);if(ec)return ec}{const wk=wkAction(h);if(wk)return wk}{const br=brAction(h);if(br)return br}{const rp=rpAction(h);if(rp)return rp}{const rf=rfAction(h);if(rf)return rf}{const og=ogAction(h);if(og)return og}{const tn=tnAction(h);if(tn)return tn}{const cb=cbAction(h);if(cb)return cb}{const mn=mnAction(h);if(mn)return mn}{const ar=arAction(h);if(ar)return ar}{const bm=bmAction(h);if(bm)return bm}{const sd=sdAction(h);if(sd)return sd}{const ha=haAction(h);if(ha)return ha}{const pc=pcAction(h);if(pc)return pc}{const kr=krAction(h);if(kr)return kr}{const rg=rgAction(h);if(rg)return rg}{const xf=xfAction(h);if(xf)return xf}{const cv=cvAction(h);if(cv)return cv}{const sw=swAction(h);if(sw)return sw}{const zo=zoAction(h);if(zo)return zo}{const ti=tiAction(h);if(ti)return ti}{const wy=wyAction(h);if(wy)return wy}{const ry=ryAction(h);if(ry)return ry}{const ib=ibAction(h);if(ib)return ib}{const pp=ppAction(h);if(pp)return pp}{const bl=blAction(h);if(bl)return bl}{const fb=fbAction(h);if(fb)return fb}{const ps=psAction(h);if(ps)return ps}{const ac=acAction(h);if(ac)return ac}{const el=elAction(h);if(el)return el}{const gp=gpAction(h);if(gp)return gp}{const cp=cpAction(h);if(cp)return cp}{const tb=tbAction(h);if(tb)return tb}{const vb=vbAction(h);if(vb)return vb}{const pk=pkAction(h);if(pk)return pk}{const fw=fwAction(h);if(fw)return fw}{const tc=tcAction(h);if(tc)return tc}{const eg=egAction(h);if(eg)return eg}{const hj=hjAction(h);if(hj)return hj}{const pn=pnAction(h);if(pn)return pn}{const lq=lqAction(h);if(lq)return lq}{const wq=wqAction(h);if(wq)return wq}{const vg=vgAction(h);if(vg)return vg}{const sm=smAction(h);if(sm)return sm}{const zp=zpAction(h);if(zp)return zp}{const ic=icAction(h);if(ic)return ic}{const qp=qpAction(h);if(qp)return qp}{const xd=xdAction(h);if(xd)return xd}{const jq=jqAction(h);if(jq)return jq}{const zd=zdAction(h);if(zd)return zd}{const nq=nqAction(h);if(nq)return nq}{const jx=jxAction(h);if(jx)return jx}{const kv=kvAction(h);if(kv)return kv}{const kj=kjAction(h);if(kj)return kj}{const ri=riAction(h);if(ri)return ri}{const qv=qvAction(h);if(qv)return qv}{const vq=vqAction(h);if(vq)return vq}{const wj=wjAction(h);if(wj)return wj}{const kq=kqAction(h);if(kq)return kq}{const jy=jyAction(h);if(jy)return jy}{const zk=zkAction(h);if(zk)return zk}{const vw=vwAction(h);if(vw)return vw}{const jh=jhAction(h);if(jh)return jh}{const xg=xgAction(h);if(xg)return xg}{const zt=ztAction(h);if(zt)return zt}{const qt=qtAction(h);if(qt)return qt}{const yk=ykAction(h);if(yk)return yk}{const jv=jvAction(h);if(jv)return jv}{const cq=cqAction(h);if(cq)return cq}{const qc=qcAction(h);if(qc)return qc}{const xn=xnAction(h);if(xn)return xn}{const qj=qjAction(h);if(qj)return qj}{const yj=yjAction(h);if(yj)return yj}{const jb=jbAction(h);if(jb)return jb}{const yh=yhAction(h);if(yh)return yh}{const xj=xjAction(h);if(xj)return xj}{const jf=jfAction(h);if(jf)return jf}{const zv=zvAction(h);if(zv)return zv}{const xk=xkAction(h);if(xk)return xk}{const jg=jgAction(h);if(jg)return jg}{const xm=xmAction(h);if(xm)return xm}{const zn=znAction(h);if(zn)return zn}{const jr=jrAction(h);if(jr)return jr}
  if(landedOK(h)){const s=SITES.find(s=>s.type!=='base'&&dist2(s,h)<s.ro+30);
    if(s&&s.type==='camp'&&s.own!=='you'&&!campAlive(s)&&G.ents.some(e=>e.k==='merc'&&!e.down&&dist2(e,s)<160))return{k:'act.claim',v:{place:siteName(s.id)},fn:()=>claimSite(s)};
    if(s&&s.type==='town'&&dist2(s.pads[0],h)<40&&(s.own==='you'||!hostileTo(s.own)))return{k:'act.trade',v:{place:siteName(s.id)},fn:()=>openTrader(s)};
    if(dist2(SITE.base,h)<320)return{k:'act.base',fn:()=>openHub('base')}}
  return null}
function interact(){const a=interactAction();if(!a){G.prompt={k:HL.onGround?'ui.nothing_here':'ui.land_first',age:0};return}if(a.wait){G.prompt={k:'ui.settle',age:0};return}a.fn()}
function airDrop(m){const h=HL;h.crates--;G.ents.push({k:'drop',x:h.x,y:h.y-2,z:h.z,vx:h.vx,vz:h.vz,vy:h.vy,mission:true,smug:m.smug});SFX.thump&&SFX.thump(.5);radio('pilot','pilot.cargo_away')}
function updDrops(dt){const m=G.mission;for(const e of G.ents){if(e.k!=='drop')continue;const chute=e.y-groundAt(e.x,e.z)<120;e.vy=chute?Math.max(e.vy-GRAV*dt,-7):e.vy-GRAV*dt;e.vx*=Math.exp(-dt*(chute?1.2:.1));e.vz*=Math.exp(-dt*(chute?1.2:.1));
    e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;const g=groundAt(e.x,e.z);
    if(e.y<=g){e.k='crate';e.y=g;e.life=90;if(m&&(m.type==='supply'||m.type==='smuggle')&&m.stage==='carry'){if(dist2(e,m.dest)<90){m.dropped=(m.dropped||0)+1;radio('ground','ground.drop_ok');m.reward=Math.round(m.reward*.95)}
        else{m.lost=(m.lost||0)+1;radio('ground','ground.drop_miss');if(Math.random()<.4)e.y-=5}
        if(HL.crates<=0){if(m.dropped)complete(m);else fail(m,'fail.drop')}}}}}
function claimSite(s){const old=s.own;setOwner(s,'you');addRep(old,-14);G.ents=G.ents.filter(e=>!(e.site===s.id&&(e.k==='inf')));spawnCampDefences(s);
  radio('ops','ops.claimed',{place:siteName(s.id),fac:facName(old)});logE('log.claimed',{place:siteName(s.id)});addXP(200);SFX.win&&SFX.win();
  G.banner={t:t('ui.claimed_title'),s:t('ui.claimed_sub',{place:siteName(s.id)}),age:0,dur:5};saveCareer()}
function updMission(dt){const h=HL,m=G.mission;updDrops(dt);if(!m)return;m.t+=dt;
  if(m.smoke&&m.stage!=='carry'&&m.stage!=='done'&&Math.random()<dt*14){const y=groundAt(m.src.x+3,m.src.z+3);emit(m.src.x+3,y+.5,m.src.z+3,rnd(-.6,.6)+1.2,rnd(2,4),rnd(-.6,.6),rnd(5,8),1,8,.2,.75,.3,.3,2,-.3)}
  if(m.hotPending&&m.stage==='carry'&&nearP(m.dest,1400)){m.hotPending=0;spawnHot(m.dest,pick(enemiesOf(m.client).filter(f=>f!=='relief'))||'front')}
  if(m.type==='strike'){if(!G.prov[m.camp]&&nearP(m.dest,1300))G.prov[m.camp]=600;if(!campAlive(SITE[m.camp]))complete(m);return}
  if(m.type==='convoy'){const live=m.items.filter(e=>e.k==='truck'&&e.hp>0);if(nearP(m.items[0]||m.dest,1300))G.prov[m.items[0].grp]=600;
    if(!live.length)complete(m);else if(live.some(e=>e.arrived))fail(m,'fail.convoy');return}
  if(m.type==='escort'){const live=m.items.filter(e=>e.hp>0);if(!live.length)return fail(m,'fail.escort');
    if(m.stage==='go'){if(nearP(SITE[m.a],500)){m.stage='carry';for(const e of m.items)e.spd=7;radio('fac:'+m.client,'fac.escort_go')}return}
    const lead=live[0],prog=lead.pi/lead.path.length;if(m.raidAt&&prog>=m.raidAt){m.raidAt=0;const ef=pick(enemiesOf(m.client).filter(f=>f!=='relief'))||'front';
      const a=rnd(0,TAU);const r=spawnConvoy(ef,[{x:lead.x+Math.cos(a)*600,z:lead.z+Math.sin(a)*600},{x:lead.x,z:lead.z}],{n:2,armed:2,spd:10,flags:{raid:1}});for(const e of r)e.grp=null;
      for(let i=0;i<5;i++){const e=infantry(lead.x+Math.cos(a)*rnd(150,250),lead.z+Math.sin(a)*rnd(150,250),'e',null);e.fac=ef;e.raid=0;e.grp='hot';G.ents.push(e)}G.prov.hot=900;radio('fac:'+m.client,'fac.escort_ambush',{fac:facName(ef)})}
    // raiders shoot the trucks
    for(const e of G.ents)if(e.raid!==undefined&&e.hp>0&&Math.random()<dt*.5){const tr=live.find(x=>dist2(x,e)<300);if(tr){tr.hp-=rnd(8,20);tr.fl=.1}}
    if(live.some(e=>e.arrived)){m.reward=Math.round(m.reward*(.5+.5*live.length/m.items.length));complete(m)}return}
  if(m.type==='hunt'){const boss=m.items.find(e=>e.boss);if(!boss||boss.hp<=0)complete(m);return}
  if(m.type==='recon'){const p=m.pts.find(p=>!p.done);if(!p)return complete(m);if(nearP(p,140)&&h.agl<220){p.t=(p.t||0)+dt;if(p.t>2){p.done=true;SFX.ok&&SFX.ok();radio('pilot','pilot.photo',{count:m.pts.filter(p=>p.done).length})}}return}
  if(m.type==='smuggle'&&m.stage==='carry'&&!m.spotted){const auth=SITES.find(s=>s.own==='auth'&&dist2(s,h)<900);if(auth){m.spotted=1;addRep('auth',-10);radio('fac:auth','fac.spotted',{place:siteName(auth.id)})}}
  if(m.stage==='loading'){
    if(!landedOK(h)){if(m.type==='supply'||m.type==='smuggle'){m.stage='go';G.prompt={k:'ui.load_stopped',age:0}}else if(m.items.some(e=>!e.gone)){for(const e of m.items)if(!e.gone)e.st='wait';m.stage='go';G.prompt={k:'ui.they_wait',age:0}}}
    else if(m.type==='supply'||m.type==='smuggle'){m.lt+=dt*(1+pstat('hands'));const left=m.items.filter(e=>!e.gone);if(m.lt>1.5&&left.length){m.lt=0;left[0].gone=true;h.crates++;SFX.thump&&SFX.thump(.6)}
      if(!m.items.some(e=>!e.gone)){m.stage='carry';radio('ops','ops.cargo_aboard',{place:m.dest.name,count:m.n})}}
    else if(!m.items.some(e=>!e.gone)){m.stage='carry';radio('ops',m.type==='troops'?'ops.squad_aboard':'ops.all_aboard',{place:m.dest.name})}
    return}
  if(m.stage==='unloading'){if(!landedOK(h)){m.stage='carry';G.prompt={k:'ui.land_finish',age:0};return}m.lt+=dt*(1+pstat('hands'));
    if(m.lt>1.2){m.lt=0;
      if((m.type==='supply'||m.type==='smuggle')&&h.crates>0){h.crates--;const side=h.crates%2?1:-1,[x,z]=doorPos(h,side);G.ents.push({k:'crate',x:x+h.ax[0]*side*2,z:z+h.ax[2]*side*2,y:0,mission:false,life:90});SFX.thump&&SFX.thump(.6)}
      else if(m.type==='troops'||m.type==='extract'){if(m.type==='troops')h.troops--;else h.surv--;const side=Math.random()<.5?1:-1,[x,z]=doorPos(h,side),e=infantry(x,z,'f');e.fac=m.client;e.surv=m.type==='extract';e.st='out';
        const a=Math.atan2(z-h.z,x-h.x)+rnd(-.5,.5),d=m.type==='troops'?rnd(18,28):rnd(14,20);e.tx=h.x+Math.cos(a)*d;e.tz=h.z+Math.sin(a)*d;e.cx=h.x;e.cz=h.z;e.life=m.type==='extract'?40:0;G.ents.push(e);SFX.board&&SFX.board()}
      const left=m.type==='supply'||m.type==='smuggle'?h.crates:m.type==='troops'?h.troops:h.surv;if(left<=0)complete(m)}}}
function complete(m){if(m.stage==='done')return;m.stage='done';const pay=Math.round(m.reward*(1+HL.S.pay));money(pay);CAR.st.jobs++;CAR.first=0;SFX.win&&SFX.win();rumble(.3,.3);
  for(const f in m.rep)addRep(f,m.rep[f]);addXP(m.xp);if(m.ldr)leaderKilled(m);ldrMem(m.client,m.fav?'mem.fav':'mem.job',{job:offerTitle(m)});if(m.fav)ldrOp(m.client,12);deed('honor',1);if(m.client==='relief')deed('mercy',1);if(m.ldr)deed('dare',3);advanceJob(m);arcDone(m);
  const sq=G.ents.filter(e=>e.k==='merc').map(e=>e.m).concat(HL.mercs);for(const x of sq){x.jobs++;mercXP(x,40);x.mood=clamp(x.mood+4,0,100)}bond(sq,4);lifeJob(sq);goalsJob(m,sq);
  let gift=null;if(m.loot&&Math.random()<m.loot+.15){gift=rollItem(CAR.pilot.lvl+1,{boost:m.loot});if(!gainItem(gift))gift=null}
  G.banner={t:t('ui.job_done'),s:t('ui.job_done_sub',{title:offerTitle(m),cr:nf(pay)}),age:0,dur:5};
  radio('fac:'+m.client,gift?'fac.thanks_gift':'fac.thanks',{item:gift?itemName(gift):'',fac:facName(m.client)});
  if(gift)toast(t('ui.reward_item',{item:itemName(gift)}),'r'+gift.r);
  logE('log.job',{title:offerTitle(m),fac:facName(m.client),cr:nf(pay)});
  if(m.type==='strike'){const s=SITE[m.camp];if(s.own!=='you'&&rel(m.client,s.own)<-.3&&Math.random()<.65){G.later.push({t:50,fn:()=>{if(s.own!=='you'&&!campAlive(s)){setOwner(s,m.client);radio('ops','ops.moved_in',{fac:facName(m.client),place:siteName(s.id)})}}})}
    else G.respawnCamp.push({id:s.id,t:480})}
  G.mission=null;if(G.offers.length<boardSize()){const o=makeOffer(pick(JOBS));if(o)G.offers.push(o)}saveCareer()}
function fail(m,why){if(m.stage==='done')return;m.stage='done';addRep(m.client,-4);deed('honor',-1);G.banner={t:t('ui.job_failed'),s:t(why),age:0,dur:5};radio('fac:'+m.client,'fac.failed');logE('log.failed',{title:offerTitle(m)});
  for(const e of m.items||[])if(e.k==='crate'||e.st==='wait'||e.st==='board'||e.esc)e.gone=true;G.mission=null;saveCareer()}
function abandon(){const m=G.mission;if(!m)return;const kept=(m.type==='supply'||m.type==='smuggle')&&m.stage==='carry'&&keepCargo(m);for(const e of m.items||[])if(!e.gone&&(e.k==='crate'||e.st==='wait'||e.st==='board'||e.esc||e.hunt||e.mt))e.gone=true;
  if(m.type==='supply'||m.type==='smuggle')HL.crates=0;if(m.type==='troops')HL.troops=0;if(m.type==='extract')HL.surv=0;if(!kept){addRep(m.client,-2);radio('ops','ops.cancelled')}G.mission=null;saveCareer()}
function missionCrash(){const m=G.mission;if(!m)return;const h=HL;
  if(h.troops+h.surv>0){fail(m,'fail.crash');return}
  if(h.crates>0&&(m.type==='supply'||m.type==='smuggle')){m.stage='go';for(const e of m.items)e.gone=true;spawnCrates(m);radio('ops','ops.cargo_lost')}}
function missionKill(e){const m=G.mission;if(!m)return;if(m.type==='escort'&&e.esc)addRep(m.client,-5)}
function updCamps(dt){for(const r of G.respawnCamp){r.t-=dt;const s=SITE[r.id];if(r.t<=0&&Math.hypot(HL.x-s.x,HL.z-s.z)>2600){G.ents=G.ents.filter(e=>e.site!==r.id||e.k==='loot');spawnCampDefences(s);r.done=true}}
  G.respawnCamp=G.respawnCamp.filter(r=>!r.done);for(const l of G.later){l.t-=dt;if(l.t<=0){l.done=1;l.fn()}}G.later=G.later.filter(l=>!l.done)}
// servicing: the base pads (free fuel and repairs, faster with upgrades) and friendly towns (paid fuel)
function updService(dt){const h=HL;G.service=false;if(!landedOK(h))return;const S=h.S;
  const atBase=dist2(SITE.base,h)<(h.kind==='plane'?340:200),town=!atBase&&SITES.find(s=>(s.type==='town'||s.own==='you')&&dist2(s,h)<s.ro&&(s.own==='you'||!hostileTo(s.own)));if(!atBase&&!town)return;
  const need=h.fuel<.999||h.hull<S.hull||(S.gun&&h.gun<S.gun.ammo)||(S.pod&&h.rkt<S.pod.ammo)||h.flr<S.flares||h.engHP<100||h.tailHP<100||!h.eng;if(!need)return;G.service=true;
  const fk=atBase?1+bldLv('fuel')*.6:.6;h.fuel=Math.min(1,h.fuel+dt*.07*fk);if(!atBase&&s_pay(dt*6))0;
  if(atBase){const rk=(1+staffN('mechanic')*.5+bldLv('motor')*.2)*S.hull/100;h.hull=Math.min(S.hull,h.hull+dt*7*rk);
    if(S.gun){G.gnAcc=(G.gnAcc||0)+dt*S.gun.ammo/5;const gk=G.gnAcc|0;G.gnAcc-=gk;h.gun=Math.min(S.gun.ammo,h.gun+gk)}
    G.flAcc=(G.flAcc||0)+dt*6;while(G.flAcc>1){G.flAcc--;h.flr=Math.min(S.flares,h.flr+1)}
    if(S.pod){G.rkAcc=(G.rkAcc||0)+dt*Math.max(1,S.pod.ammo/7);while(G.rkAcc>1){G.rkAcc--;h.rkt=Math.min(S.pod.ammo,h.rkt+1)}}
    if(h.col<.15||h.kind!=='heli'){h.engHP=Math.min(100,h.engHP+dt*20);h.tailHP=Math.min(100,h.tailHP+dt*20);if(h.engHP>=100)h.eng=true}}}
function s_pay(n){G.fuelBill=(G.fuelBill||0)+n;if(G.fuelBill>=50){money(-50);G.fuelBill-=50}return true}
