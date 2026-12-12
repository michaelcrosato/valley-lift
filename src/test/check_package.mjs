// My own mirror of the 52in1 catalogue checks, written from catalogue.md and languages.md (the official checker host can't be reached from here).
import fs from 'fs';import path from 'path';
const root=process.argv[2];const fails=[],warns=[];const F=m=>fails.push(m),Wn=m=>warns.push(m);
const games=fs.readdirSync(path.join(root,'games')).filter(f=>f.endsWith('.html'));
if(games.length!==1)F('PACKAGE/games must hold exactly one .html, found '+games.length);
const extra=fs.readdirSync(root).filter(f=>!['games','covers'].includes(f));if(extra.length)F('unexpected entries in PACKAGE: '+extra.join(','));
for(const g of games){const slug=g.replace(/\.html$/,'');const file=path.join(root,'games',g);const html=fs.readFileSync(file,'utf8');const size=fs.statSync(file).size;
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))F('slug not kebab case: '+slug);
  if(size>25*1024*1024)F('game over 25 MiB: '+size);
  const head=html.slice(0,html.indexOf('</head>'));
  const lang=html.match(/<html\b[^>]*\blang="([^"]+)"/);if(!lang)F('<html lang> missing');
  const title=(head.match(/<title>([^<]*)<\/title>/)||[])[1];if(!title)F('title missing');else{const p=title.split(' — ');if(p.length!==2)F('title must be "NAME — TAGLINE"');else{if(p[0].length>40)F('name over 40');if(p[1].length>60)F('tagline over 60')}}
  const meta=n=>{const m=head.match(new RegExp('<meta name="'+n.replace(/[:]/g,'\\:')+'" content="([^"]*)"'));return m?m[1]:null};
  const desc=meta('description');if(desc===null)F('description missing');else if(desc.length>200)F('description over 200: '+desc.length);
  const tc=meta('theme-color');if(!tc||!/^#[0-9a-fA-F]{6}$/.test(tc))F('theme-color must be #RRGGBB');
  const icon=(head.match(/<link rel="icon" href="([^"]+)"/)||[])[1];if(!icon||!icon.startsWith('data:image/'))F('icon must be a data:image URI');else if(icon.length>32*1024)F('icon over 32 KB');
  const req=['hub:catalogue','hub:type','hub:genre','hub:tags','hub:controls','hub:model','hub:harness','hub:session'];
  for(const r of req)if(meta(r)===null)F('missing '+r);
  const allowed=new Set([...req,'hub:effort','hub:dualsense']);
  for(const m of head.matchAll(/<meta name="(hub:[^"]+)"/g))if(!allowed.has(m[1]))F('unknown tag '+m[1]);
  if(meta('hub:catalogue')!=='1')F('hub:catalogue must be 1');if(meta('hub:type')!=='Game')F('hub:type must be Game');
  const GEN=['Action','Adventure','Fighting','Flight','Horror','Kids & Learning','Life Sim','Platformer','Puzzle','Racing','RPG','Shooter','Simulation','Sports','Stealth','Strategy'];
  if(!GEN.includes(meta('hub:genre')))F('genre not in list');
  const TAGS=['2d','2.5d','3d','pixel art','low-poly','retro','first-person','third-person','top-down','side-scrolling','isometric','rail-shooter','arcade','story','exploration','open world','sandbox','combat','boss fights','stealth','physics','vehicles','demolition','turn-based','action-rpg','dungeon crawler','loot','tycoon','procedural','party','music','educational','cozy','comedy','space','sci-fi','fantasy','military','crime','co-op','versus','race','touch','gamepad','vr'];
  const tags=(meta('hub:tags')||'').split(',').map(s=>s.trim()).filter(Boolean);if(tags.length<2||tags.length>5)F('2 to 5 tags');for(const t of tags)if(!TAGS.includes(t))F('unknown tag value '+t);
  const ctl=meta('hub:controls')||'';if(ctl.length>160)F('controls over 160');
  const DS=['light bar','adaptive triggers','haptics','motion','touchpad','speaker','microphone'];const ds=meta('hub:dualsense');
  if(ds!==null){for(const d of ds.split(',').map(s=>s.trim()))if(!DS.includes(d))F('unknown dualsense value '+d);if(!tags.includes('gamepad'))F('dualsense needs gamepad tag')}
  if(!/^\d+$/.test(meta('hub:session')||''))F('hub:session must be a whole number');
  if(!meta('hub:model'))Wn('hub:model is empty: fill in the model name and version before handing in');
  // order: lang, title, description, theme-color, icon, hub tags, then game-lines
  const pos=s=>html.indexOf(s);const order=['<title>','name="description"','name="theme-color"','rel="icon"','name="hub:catalogue"','id="game-lines"'];
  for(let i=1;i<order.length;i++)if(!(pos(order[i-1])>=0&&pos(order[i-1])<pos(order[i])))F('head order wrong at '+order[i]);
  const lastHub=[...head.matchAll(/<meta name="hub:/g)].pop();if(lastHub&&pos('id="game-lines"')<lastHub.index)F('game-lines must follow the hub tags');
  // languages v1
  const gl=html.match(/<script type="application\/json" id="game-lines">([\s\S]*?)<\/script>/);
  if(!gl)F('game-lines block missing');else{let j;try{j=JSON.parse(gl[1])}catch(e){F('game-lines is not JSON')}
    if(j){if(j.version!==1)F('lines version must be 1');if(!j.source)F('lines source missing');const ids=Object.keys(j.lines||{});if(!ids.length)F('no lines');
      for(const id of ids)if(!/^[a-z0-9_]+(\.[a-z0-9_]+)*$/.test(id))F('bad id '+id);
      for(const [id,v] of Object.entries(j.lines)){if(typeof v==='object'){if(!v.other)F('plural without other: '+id)}else if(typeof v!=='string'||!v)F('empty line '+id)}
      for(const [id,m] of Object.entries(j.max||{})){const v=j.lines[id];const s=typeof v==='object'?v.other:v;if(s.replace(/\{[^}]*\}/g,'').length>m)F('line over its own max: '+id)}
      for(const id of Object.keys(j.notes||{}))if(!(id in j.lines))F('note for unknown id '+id)}}
  if(!/URLSearchParams\(location\.search\)\.get\('lang'\)/.test(html))F('does not read ?lang=');
  // banned
  const code=html.replace(/<script type="application\/json"[\s\S]*?<\/script>/g,'');
  const ban=[[/\bwindow\.open\s*\(/,'window.open'],[/(^|[^.\w])alert\s*\(/,'alert'],[/(^|[^.\w])confirm\s*\(/,'confirm'],[/(^|[^.\w$])prompt\s*\(/,'prompt'],[/location\.(href|assign|replace|reload)\s*[=(]/,'navigation'],
    [/navigator\.hid/,'navigator.hid'],[/localStorage\.clear/,'localStorage.clear'],[/['"]ai-hub:/,'ai-hub: key'],[/\bfetch\s*\(/,'fetch'],[/XMLHttpRequest/,'XMLHttpRequest'],[/WebSocket/,'WebSocket'],[/EventSource/,'EventSource'],
    [/sendBeacon/,'sendBeacon'],[/\bimport\s*\(/,'dynamic import'],[/<script[^>]+src=/,'external script'],[/<link[^>]+rel="stylesheet"/,'external stylesheet'],[/https?:\/\/(?!www\.w3\.org)/,'web address'],[/\.key\b(?!s|board|Label|Map|code)/,'event.key']];
  for(const [re,n] of ban){const m=code.match(re);if(m)F('banned: '+n+' near "'+code.slice(Math.max(0,m.index-40),m.index+40).replace(/\s+/g,' ')+'"')}
  const stores=[...code.matchAll(/localStorage\.(?:setItem|getItem|removeItem)\(([^,)]+)/g)].map(m=>m[1].trim());
  if(stores.length)Wn('storage keys: '+[...new Set(stores)].join(' '));
  // covers
  const cdir=path.join(root,'covers',slug);
  for(const n of ['0.jpg','1.jpg','2.jpg']){const f=path.join(cdir,n);if(!fs.existsSync(f)){F('missing cover '+n);continue}const b=fs.readFileSync(f);
    if(b[0]!==0xff||b[1]!==0xd8)F(n+' is not JPEG');let i=2,sof=null,prog=false;while(i<b.length){if(b[i]!==0xff){i++;continue}const mk=b[i+1];if(mk===0xc0||mk===0xc1){sof=i}if(mk===0xc2)prog=true;if(mk===0xda)break;const len=b.readUInt16BE(i+2);i+=2+len}
    if(prog)F(n+' is progressive; must be baseline');if(sof===null)F(n+' has no baseline frame');else{const h=b.readUInt16BE(sof+5),w=b.readUInt16BE(sof+7);if(w!==1920||h!==1440)F(n+' is '+w+'x'+h+', must be 1920x1440')}}
  const hashes=['0.jpg','1.jpg','2.jpg'].map(n=>{try{return fs.readFileSync(path.join(cdir,n)).toString('base64').slice(200,2000)}catch(e){return n}});if(new Set(hashes).size<3)F('covers must all differ');
  console.log(slug,'size',size,'lines',gl?Object.keys(JSON.parse(gl[1]).lines).length:0);
}
console.log(fails.length?'FAIL\n - '+fails.join('\n - '):'PASS');if(warns.length)console.log('NOTES\n - '+warns.join('\n - '));process.exit(fails.length?1:0);
