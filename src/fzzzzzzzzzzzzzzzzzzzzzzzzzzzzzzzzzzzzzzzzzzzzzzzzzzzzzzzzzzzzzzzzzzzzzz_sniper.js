// ---------------------------------------------------------------- marksmen: tougher outposts post a rifleman with a scoped rifle. One slow, careful shot at a time from much farther out, and it hurts. Pin or kill them first
const SN_RNG=750,SN_DMG=6,SN_HP=14;
function snCount(s){if(!CAR||!s||s.own==='you'||s.own==='relief')return 0;const lv=CAR.pilot.lvl,str=(CAR.fac[s.own]||{}).str||50;return lv>=8&&str>55?2:lv>=3||str>60?1:0}
function snPost(s){const n=snCount(s);if(!n)return 0;let k=0;for(const e of G.ents){if(k>=n)break;if(e.k==='inf'&&e.site===s.id&&!e.sn&&e.fac===s.own){e.sn=1;e.hp=SN_HP;k++}}return k}
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G)snPost(s);return r}}
function snShot(e,v){if(!G)return;if(v==='p'&&!G.snSaid){G.snSaid=1;radio('pilot','pilot.sniper')}CAR&&(CAR.snN=(CAR.snN||0)+1)}
// a scope catches the light just before the shot. A spotter riding with you also marks marksmen on your map, even without other gear
const SN_GLINT=1.5;
function snSpot(h){return !!(h&&h.mercs&&h.mercs.some(m=>m&&m.role==='spotter'&&m.st==='ok'))}
function snGlint(e,dt){if(!e.sn||e.hp<=0||!e.seen||!(e.cd<SN_GLINT))return false;e.glT=(e.glT||0)-dt;if(e.glT>0)return false;e.glT=.35;emit(e.x,e.y+1.55,e.z,0,0,0,.05,1.2,.5,3,3,2.4,0);return true}
function updSniper(dt){if(!G||state!=='play')return;for(const e of G.ents)if(e.sn)snGlint(e,dt)}
// downing a marksman is worth more experience, and the first one each day gets a word on the radio
const SN_XP=24;
function snDown(e){if(!CAR)return;CAR.snK=(CAR.snK||0)+1;if(CAR.snD!==CAR.day){CAR.snD=CAR.day;radio('pilot','pilot.sniper_down')}}
