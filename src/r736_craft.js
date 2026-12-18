// Round 736: local crafts. Every town is known for one good it makes itself. There it is cheaper and there is twice as much of it in stock. Carry it to a town far from anyone who makes it, and people pay a little extra for the real thing. The market page names each town's craft.
const TLC_G=['food','meds','fuel','parts','ore','timber'],TLC_HOME=.85,TLC_FAR=1.1,TLC_DIST=8000;
function tlcOf(sid){const s=SITE[sid];if(!s||s.type!=='town')return null;const h=hash2((s.x|0)*3+7,(s.z|0)*5+11);return TLC_G[Math.floor(Math.abs(h)*TLC_G.length)%TLC_G.length]}
function tlcFar(s,g){if(!s||!TLC_G.includes(g))return false;let best=Infinity;for(const t of towns())if(t!==s&&tlcOf(t.id)===g)best=Math.min(best,Math.hypot(t.x-s.x,t.z-s.z));return tlcOf(s.id)!==g&&best>TLC_DIST}
function tlcK(s,g){if(!s||s.type!=='town')return 1;if(tlcOf(s.id)===g)return TLC_HOME;return tlcFar(s,g)?TLC_FAR:1}
{const mp0=midPrice;midPrice=function(s,g){return mp0.apply(this,arguments)*tlcK(s,g)}}
{const st0=stock;stock=function(s){const q=st0.apply(this,arguments);const k=CAR&&CAR.stk&&CAR.stk[s.id];const g=tlcOf(s.id);if(k&&g&&k.tlcD!==k.day){k.tlcD=k.day;if(q[g]!==undefined)q[g]=Math.round(q[g]*2)}return q}}
{const tl0=tglList;tglList=function(sid){const L=tl0.apply(this,arguments);const g=sid&&tlcOf(sid);if(L.length&&g)L.splice(1,0,['tlc.here',{good:goodName(g)}]);return L}}
