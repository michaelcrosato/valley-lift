// ---------------------------------------------------------------- marksmen: tougher outposts post a rifleman with a scoped rifle. One slow, careful shot at a time from much farther out, and it hurts. Pin or kill them first
const SN_RNG=750,SN_DMG=6,SN_HP=14;
function snCount(s){if(!CAR||!s||s.own==='you'||s.own==='relief')return 0;const lv=CAR.pilot.lvl,str=(CAR.fac[s.own]||{}).str||50;return lv>=8&&str>55?2:lv>=3||str>60?1:0}
function snPost(s){const n=snCount(s);if(!n)return 0;let k=0;for(const e of G.ents){if(k>=n)break;if(e.k==='inf'&&e.site===s.id&&!e.sn&&e.fac===s.own){e.sn=1;e.hp=SN_HP;k++}}return k}
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G)snPost(s);return r}}
function snShot(e,v){if(!G)return;if(v==='p'&&!G.snSaid){G.snSaid=1;radio('pilot','pilot.sniper')}CAR&&(CAR.snN=(CAR.snN||0)+1)}
