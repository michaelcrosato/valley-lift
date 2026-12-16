// ---------------------------------------------------------------- campaign data: factions, vehicles, items, buildings, crew and perks (all original)
const FACS=['auth','front','corv','relief','salt'];
const FAC={auth:{col:'#5aa8ff',rgb:[.35,.62,1]},front:{col:'#ff5f52',rgb:[1,.36,.3]},corv:{col:'#ffb347',rgb:[1,.68,.26]},relief:{col:'#6fffd2',rgb:[.42,1,.82]},salt:{col:'#c98bff',rgb:[.78,.52,1]}};
// how the factions feel about each other, -1 to 1
const REL={auth:{front:-.9,corv:.5,relief:.2,salt:-.6},front:{auth:-.9,corv:-.6,relief:.3,salt:.3},corv:{auth:.5,front:-.6,relief:-.2,salt:-.4},relief:{auth:.2,front:.3,corv:-.2,salt:-.3},salt:{auth:-.6,front:.3,corv:-.4,relief:-.3}};
const CHRON=new Set(['log.start','log.nm_new','log.dip_peace','log.dip_planted','log.dip_caught','log.rv_heli','log.rv_bought','log.rv_war','log.leader_dead','log.claimed','log.died','log.payroll_robbed','log.tw_crushed','log.tw_left','log.tw_gave','log.salv_rebuilt','log.goal_farewell','log.raid_beaten','log.raid_lost','log.inj_scar','log.life_deserted','log.pris_turned','log.retired','log.rum_relic','log.rum_lost','log.arc_end']);
let DREL=null;const relKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const rel=(a,b)=>a===b?1:Math.max(-1,Math.min(1,((REL[a]&&REL[a][b])||0)+((DREL&&DREL[relKey(a,b)])||0)));
// vehicles the player can own. kind: heli, car, plane
const VEH={
  heron:{kind:'heli',seats:8,crates:2,hull:100,mass:4200,tmax:2.05,agil:1,price:0,slots:['gun','pod','armor','engine','avion','counter','door'],fuel:840},
  wren:{kind:'heli',seats:3,crates:0,hull:70,mass:1500,tmax:2.45,agil:1.55,price:15000,req:['hangar',1],slots:['gun','engine','avion','counter'],fuel:520},
  magpie:{kind:'heli',seats:5,crates:1,hull:85,mass:2600,tmax:2.3,agil:1.3,price:22000,req:['hangar',1],ward:1,slots:['gun','engine','avion','counter','door'],fuel:640},
  kestrel:{kind:'heli',seats:6,crates:1,hull:125,mass:3900,tmax:2.2,agil:1.15,price:30000,req:['hangar',1],slots:['gun','pod','armor','engine','avion','counter','door'],fuel:800},
  shrike:{kind:'heli',seats:2,crates:0,hull:150,mass:3400,tmax:2.3,agil:1.3,price:42000,req:['hangar',1],dmg:1.25,slots:['gun','pod','armor','engine','avion','counter'],fuel:780,kit:['hmg','rp7','flr']},
  stork:{kind:'heli',seats:2,crates:6,hull:120,mass:5000,tmax:2.55,agil:.8,price:38000,req:['hangar',2],slots:['armor','engine','avion','counter'],fuel:950},
  ox:{kind:'heli',seats:16,crates:4,hull:190,mass:7600,tmax:2.0,agil:.72,price:56000,req:['hangar',2],slots:['gun','armor','engine','avion','counter','door'],fuel:1000,kit:['flr']},
  mule:{kind:'car',seats:3,crates:0,hull:70,vmax:30,accel:7,turn:1.15,price:6000,req:['motor',1],slots:['turret','armor','engine','smoke'],kit:['tmg']},
  hare:{kind:'car',seats:2,crates:0,hull:48,vmax:38,accel:9.5,turn:1.35,price:4500,req:['motor',1],slots:['turret','engine','smoke']},
  jackal:{kind:'car',seats:4,crates:1,hull:95,vmax:31,accel:7.2,turn:1.05,price:11000,req:['motor',1],slots:['turret','armor','engine','smoke','door'],kit:['tmg']},
  dray:{kind:'car',seats:10,crates:3,hull:110,vmax:22,accel:4.5,turn:.8,price:9000,req:['motor',1],slots:['armor','engine','smoke']},
  bulwark:{kind:'car',seats:8,crates:0,hull:240,vmax:19,accel:3.6,turn:.75,dr:.25,price:28000,req:['motor',2],slots:['turret','launcher','armor','engine','smoke'],kit:['tac']},
  ironside:{kind:'car',seats:0,crates:0,hull:460,vmax:13,accel:2.6,turn:.6,dr:.5,price:64000,req:['motor',3],slots:['turret','launcher','armor','engine','smoke'],kit:['tcan']},
  lark:{kind:'plane',seats:4,crates:1,hull:70,vmin:27,vmax:78,price:18000,req:['strip',1],slots:['gun','armor','engine','avion','counter'],fuel:1400},
  swift:{kind:'plane',seats:2,crates:3,hull:55,vmin:24,vmax:70,price:12000,req:['strip',1],slots:['armor','engine','avion','counter'],fuel:1900},
  talon:{kind:'plane',seats:0,crates:0,hull:140,vmin:40,vmax:150,price:72000,req:['strip',2],slots:['gun','pod','armor','engine','avion','counter'],fuel:1000,dmg:1.2,kit:['can','rp19']}};
const VEH_ORDER=['heron','wren','magpie','kestrel','shrike','stork','ox','mule','hare','jackal','dray','bulwark','ironside','lark','swift','talon'];
// item bases: slot, which vehicle kinds take it, and base stats
const IB={
  dg:{slot:'gun',k:'heli plane',dmg:9,rof:10,spd:900,spread:.004,ammo:500,cost:900},
  hmg:{slot:'gun',k:'heli plane',dmg:16,rof:7,spd:880,spread:.005,ammo:400,heat:.02,cost:1600},
  rot:{slot:'gun',k:'heli plane',dmg:8,rof:28,spd:900,spread:.009,ammo:1600,heat:.006,cost:3400},
  wmg:{slot:'gun',k:'heli plane',dmg:14,rof:8,spd:880,spread:.005,ammo:520,cost:2300},
  can:{slot:'gun',k:'heli plane',dmg:30,rof:5,spd:820,spread:.004,ammo:260,heat:.03,splash:3,cost:3000},
  gl:{slot:'gun',k:'heli',dmg:40,rof:2,spd:240,spread:.012,ammo:90,splash:6,cost:2400},
  door:{slot:'door',k:'heli car',dmg:12,rof:5,spread:.02,ammo:400,cost:1400},
  tmg:{slot:'turret',k:'car',dmg:12,rof:9,spd:850,spread:.006,ammo:600,cost:900},
  tac:{slot:'turret',k:'car',dmg:34,rof:3,spd:800,spread:.003,ammo:200,splash:3.5,cost:2600},
  tcan:{slot:'turret',k:'car',v:'ironside',dmg:260,rof:.4,spd:700,spread:.0015,ammo:40,splash:8,cost:6000},
  rp7:{slot:'pod',k:'heli plane',dmg:120,splash:10,ammo:14,rof:4,cost:1400},
  rp19:{slot:'pod',k:'heli plane',dmg:110,splash:10,ammo:38,rof:6,cost:3200},
  dart:{slot:'pod',k:'heli plane',dmg:10,splash:2.5,ammo:24,rof:1.4,fan:5,cost:1700},
  smkr:{slot:'pod',k:'heli plane',dmg:6,splash:3,ammo:12,rof:3,smoke:1,cost:900},
  atgm:{slot:'pod',k:'heli plane',dmg:320,splash:6,ammo:8,rof:1,guided:1,cost:4600},
  bomb:{slot:'pod',k:'plane',dmg:420,splash:18,ammo:6,rof:2,bomb:1,cost:3800},
  lat:{slot:'launcher',k:'car',dmg:300,splash:6,ammo:4,rof:.5,guided:1,cost:3600},
  plate:{slot:'armor',k:'heli car plane',hull:25,dr:.04,cost:1100},
  cer:{slot:'armor',k:'heli car plane',hull:12,dr:.1,cost:2000},
  reac:{slot:'armor',k:'heli car plane',hull:45,dr:.06,speed:-.05,cost:2600},
  guard:{slot:'armor',k:'heli',hull:10,sys:.5,cost:1900},
  ferry:{slot:'armor',k:'heli',fuel:.3,cost:1300},
  hot:{slot:'engine',k:'heli plane',power:.2,thirst:.2,cost:2800},
  tune:{slot:'engine',k:'heli car plane',power:.06,fuel:.05,cost:1000},
  turb:{slot:'engine',k:'heli car plane',power:.12,cost:2400},
  econ:{slot:'engine',k:'heli car plane',fuel:.22,cost:1300},
  rad:{slot:'avion',k:'heli plane',radar:2200,cost:1600},
  tgt:{slot:'avion',k:'heli',aim:1,lock:.15,cost:2200},
  scan:{slot:'avion',k:'heli',loot:.3,cost:1800},
  liai:{slot:'avion',k:'heli plane',rep:.15,cost:2000},
  nvg:{slot:'avion',k:'heli plane',nv:1,cost:2200},howl:{slot:'avion',k:'heli',howl:1,cost:1300},jam:{slot:'avion',k:'heli plane',jam:1,cost:1600},
  auto:{slot:'avion',k:'plane',fuel:.12,stab:1,cost:1900},
  nav:{slot:'avion',k:'heli plane',stab:1,pay:.04,cost:1500},
  flr:{slot:'counter',k:'heli plane',flares:12,fe:.75,cost:700},
  flr2:{slot:'counter',k:'heli plane',flares:24,fe:.8,cost:1700},
  ecm:{slot:'counter',k:'heli plane',flares:8,fe:.78,lock:.4,cost:2600},
  smk:{slot:'smoke',k:'car',flares:4,fe:.7,cost:800}};
const IB_ORDER=Object.keys(IB);
// affixes: stat, value range at item level 1 and at item level 20
const AFX={
  dmg:{r:[.05,.3],for:'gun turret pod launcher door'},rof:{r:[.05,.25],for:'gun turret door'},ammo:{r:[.2,.8],for:'gun turret pod launcher door'},acc:{r:[.1,.4],for:'gun turret door'},
  splash:{r:[.1,.4],for:'pod launcher'},crit:{r:[.02,.1],for:'gun turret pod launcher'},leech:{r:[2,8],for:'gun turret pod'},
  hull:{r:[10,60],for:'armor engine'},dr:{r:[.02,.1],for:'armor'},regen:{r:[.3,1.5],for:'armor'},
  power:{r:[.03,.12],for:'engine'},fuel:{r:[.05,.25],for:'engine'},speed:{r:[.03,.1],for:'engine'},
  flares:{r:[2,8],for:'counter smoke'},lock:{r:[.1,.4],for:'counter avion'},
  radar:{r:[200,1200],for:'avion'},loot:{r:[.05,.25],for:'avion engine counter armor'},pay:{r:[.03,.12],for:'avion'},rep:{r:[.05,.15],for:'avion counter'}};
const RARITY=[{col:'#d9ddd2',n:0,w:55},{col:'#6fe36b',n:1,w:28},{col:'#58a8ff',n:2,w:12},{col:'#c77dff',n:3,w:4},{col:'#ffb347',n:3,w:1}];
// legendary items: a fixed base and one special effect each
const LEG={widow:{b:'hmg',fx:'blast'},choir:{b:'rp19',fx:'split'},halo:{b:'flr2',fx:'autoflare'},faith:{b:'econ',fx:'faith'},skin:{b:'plate',fx:'skin'},ear:{b:'rad',fx:'ear'},maul:{b:'tac',fx:'blast'},hands:{b:'door',fx:'twin'},kiln:{b:'hot',fx:'cool'},slide:{b:'gl',fx:'quake'},veil:{b:'smkr',fx:'veil'},owl:{b:'nvg',fx:'owl'},nest:{b:'dart',fx:'swarm'},collar:{b:'guard',fx:'iron'},frost:{b:'rot',fx:'cold'}};
// base buildings: costs and build times per level
const BLD={
  hq:{max:3,cost:[0,4000,9000,18000],time:[0,60,120,180]},
  bunk:{max:3,cost:[0,2500,6000,12000],time:[0,45,90,150]},
  fuel:{max:3,cost:[0,2000,5000,10000],time:[0,45,90,150]},
  shop:{max:3,cost:[0,3000,7000,14000],time:[0,60,110,170]},
  armory:{max:3,cost:[0,3500,8000,15000],time:[0,60,110,170]},
  hangar:{max:3,cost:[0,9000,18000,30000],time:[0,90,150,220]},
  motor:{max:3,cost:[0,5000,12000,24000],time:[0,60,120,200]},
  strip:{max:2,cost:[0,12000,26000],time:[0,120,200]},
  med:{max:3,cost:[0,2500,6000,12000],time:[0,45,90,150]},
  guns:{max:3,cost:[0,4000,9000,16000],time:[0,60,110,170]}};
const BLD_ORDER=['hq','bunk','fuel','shop','armory','hangar','motor','strip','med','guns'];
// crew
const ROLES=['rifle','gunner','medic','engineer','mechanic','qm'];
const TRAITS=['sharp','tough','cheap','swift','lucky','greedy'];
const NAMES1=['Ada','Bram','Cass','Dario','Edda','Fenna','Gil','Hana','Ivo','Jory','Kesh','Lio','Mira','Nils','Odile','Pavo','Runa','Sefa','Tobin','Ula','Vesna','Yuki','Zane','Imre','Tove','Bastien','Marek','Inka','Oren','Teodora'];
const NAMES2=['Ashgrove','Brandt','Calloway','Dunmore','Ekwueme','Falk','Garrow','Hesketh','Ilves','Juarez','Kovac','Lindqvist','Nakamura','Okonjo','Petrov','Rask','Salgado','Thorne','Ulrich','Varga','Whitlow','Yilmaz','Zoric','Moreau','Halloran','Sato','Achterberg','Brisk','Mendez','Quist'];
const PILOT_NAMES=['Rook Calder','Sable Okafor','Jonah Vance','Tamsin Reyes','Ilya Marsh','Noor Haddad','Kit Ellery','Dee Arkwright'];
// pilot perks: each has three ranks
const PERKS={nerves:{v:.08},trigger:{v:.07},tongue:{v:.08},sipper:{v:.1},scrounge:{v:.15},friend:{v:.1},hands:{v:.25},leader:{v:.1}};
const PERK_ORDER=Object.keys(PERKS);
const ATT={bitter:{dmg:.1},steady:{hull:.15},sunny:{rep:.1}};
