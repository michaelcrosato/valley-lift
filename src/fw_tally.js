// ---------------------------------------------------------------- guns with a history: weapons count their kills, earn a name, and get better in your hands
const TALLY=[25,75,150,300];
{const he=hitEnt;hitEnt=function(e,n,me){const was=e.hp>0;he(e,n,me);if(me&&was&&e.hp<=0&&CAR)tallyKill()}}
function tallyKill(){const g=activeVeh();if(!g)return;for(const u of Object.values(g.eq)){const it=CAR.items[u];if(!it||!IB[it.b]||!IB[it.b].dmg)continue;it.kc=(it.kc||0)+1;
    const rk=TALLY.filter(x=>it.kc>=x).length;if(rk>(it.vk||0)){it.vk=rk;if(typeof refreshStats==='function'&&HL)refreshStats();
      if(rk===1&&!it.nick){const names=[0,1,2].map(()=>[Math.random()*10|0,Math.random()*10|0]);addDecision('gunname',{item:itemName(it),a:nickTxt(names[0]),b:nickTxt(names[1]),c:nickTxt(names[2])},{u:it.u,names},['a','b','c'])}
      else logE('log.gun_rank',{item:itemName(it),count:it.kc})}}}
const nickTxt=n=>t('nick.fmt',{a:t('nick.a.'+n[0]),b:t('nick.b.'+n[1])});
EVR.gunname=(o,d)=>{const it=CAR.items[d.u];if(!it)return;it.nick=d.names[{a:0,b:1,c:2}[o]];logE('log.gun_named',{name:nickTxt(it.nick),count:it.kc||0});radio('ops','ops.gun_named',{name:nickTxt(it.nick)})};
{const inm=itemName;itemName=function(it){const s=inm(it);return it&&it.nick?t('nick.item',{name:nickTxt(it.nick),item:s}):s}}
{const ist=itemStats;itemStats=function(it){const S=ist(it);if(it&&it.vk){const k=1+.04*it.vk;if(S.dmg)S.dmg*=k;if(S.spread)S.spread*=1-.03*it.vk}return S}}
{const sl=statLines;statLines=function(it){const L=sl(it);if(it&&it.kc)L.push(t('stat.tally',{count:it.kc}));return L}}
