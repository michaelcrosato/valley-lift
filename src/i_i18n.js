// ---------------------------------------------------------------- text: lines, translations, plurals, numbers and button symbols
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GL=(()=>{try{return JSON.parse($('game-lines').textContent)}catch(e){return{version:1,source:'en',lines:{}}}})();
const TRS=(()=>{const el=$('game-translations');if(!el)return{};try{const j=JSON.parse(el.textContent)||{};return j.translations||j.languages||j}catch(e){return{}}})();
const PSEUDO=['en-XA','zh-XC','ar-XB'];
function langMatch(want,avail){const lc=s=>String(s).toLowerCase();const ex=avail.find(a=>lc(a)===lc(want));if(ex)return ex;
  let wl,ws;try{const L=new Intl.Locale(want).maximize();wl=L.language;ws=L.script}catch(e){return null}
  let best=null;for(const a of avail){if(PSEUDO.includes(a))continue;try{const L=new Intl.Locale(a).maximize();if(L.language===wl&&L.script===ws)return a;if(L.language===wl&&!best)best=a}catch(e){}}return best}
function pickLang(){const src=GL.source||'en',avail=[src,...Object.keys(TRS).filter(k=>k!==src)];let q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}
  if(q){const m=langMatch(q,avail.concat(PSEUDO));if(m)return m}
  if(SET.lang){const m=langMatch(SET.lang,avail);if(m)return m}
  for(const l of(navigator.languages||[navigator.language||src])){const m=langMatch(l,avail);if(m)return m}return src}
let LANG='en',LOC='en',TRX=null,RTL=false,NF=null,NF1=null,PR_=null;
function setLang(l){LANG=l;TRX=TRS[l]||null;LOC=PSEUDO.includes(l)?'en':l;RTL=l==='ar-XB'||/^(ar|he|fa|ur|ps|yi|dv|ckb)\b/i.test(l);
  try{NF=new Intl.NumberFormat(LOC);NF1=new Intl.NumberFormat(LOC,{maximumFractionDigits:1,minimumFractionDigits:1});PR_=new Intl.PluralRules(LOC)}catch(e){NF=new Intl.NumberFormat('en');NF1=NF;PR_=new Intl.PluralRules('en')}
  document.documentElement.lang=l;document.documentElement.dir=RTL?'rtl':'ltr'}
const nf=n=>NF.format(Math.round(n)),nf1=n=>NF1.format(n);
// pseudo languages for testing: accented and longer, Chinese characters, and right to left
const PSA={a:'á',b:'ƀ',c:'ç',d:'ð',e:'é',f:'ƒ',g:'ĝ',h:'ĥ',i:'í',j:'ĵ',k:'ķ',l:'ĺ',m:'ɱ',n:'ñ',o:'ó',p:'þ',q:'ǫ',r:'ŕ',s:'š',t:'ţ',u:'ú',v:'ṽ',w:'ŵ',x:'ẋ',y:'ý',z:'ž',
  A:'Á',B:'Ɓ',C:'Ç',D:'Ð',E:'É',F:'Ƒ',G:'Ĝ',H:'Ĥ',I:'Í',J:'Ĵ',K:'Ķ',L:'Ĺ',M:'Ṁ',N:'Ñ',O:'Ó',P:'Þ',Q:'Ǫ',R:'Ŕ',S:'Š',T:'Ţ',U:'Ú',V:'Ṽ',W:'Ŵ',X:'Ẋ',Y:'Ý',Z:'Ž'};
const ZHC='的一是不了人我在有他这中大来上个国到说们为子和你地出道也时年得就那要下以生会自着去之过家学对可她里后小么心多天而能好都然没日于起还发成事只作当想看文无开手十用主行方又如前所本见经头面公同三已老从动两长知民样现分将外但身些与高意进把法此实回二理美点月明其种声全工己话儿者向情部正名定女问力机给等几很业最间新什打便位因重被走电四第门相次东政海口使教西再平真听世气信北少关并内加化由却代军产入先山五太水万市眼体别处总才场师书比住员九笑性通目华报立马命张活难神数件安表原车白应路期叫死常提感金何更反合放做系计或司利受光王果亲界及今京务制解各任至清物台象记边共风战干接它许八特觉望直服毛林题建南度统色字请交爱让认算论百吃义科怎元社术结六功指思非流每青管夫连远资队跟带花快条院变联言权往展该领传近留红治决周保达办运武半候七必城父强步完革深区即求品士转量空甚众技轻程告江语英基派满式李息写呢识极令黄德收脸钱党倒未持取设始版双历越史商千片容研像找友孩站广改议形委早房音火际则首单据导影失拿网香似斯专石若兵弟谁校读志飞观争究包组造落视济喜离虽坏兴底';
const ARC='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
function pseudo(s){if(typeof s!=='string')return s;const parts=s.split(/(\{[^}]*\})/);
  if(LANG==='en-XA'){let n=0;const o=parts.map(p=>p[0]==='{'?p:p.replace(/[A-Za-z]/g,c=>{n++;return PSA[c]||c})).join('');return '['+o+' '+'~'.repeat(Math.ceil(n*.35))+']'}
  if(LANG==='zh-XC')return parts.map(p=>p[0]==='{'?p:p.replace(/[A-Za-z]+/g,w=>{let o='';for(let i=0;i<Math.max(1,Math.ceil(w.length/2));i++)o+=ZHC[(w.charCodeAt(i)*31+w.length*7+i*13)%ZHC.length];return o}).replace(/ /g,'').replace(/\./g,'。').replace(/,/g,'，')).join('');
  if(LANG==='ar-XB')return parts.map(p=>p[0]==='{'?p:p.replace(/[A-Za-z]/g,c=>ARC[(c.toLowerCase().charCodeAt(0)-97)%ARC.length]).replace(/\?/g,'؟').replace(/,/g,'،')).join('');
  return s}
const tagsOf=s=>(String(s).match(/\{[^}]*\}/g)||[]).sort().join('|');
function okTr(tr,src){if(tr==null||tr==='')return false;if(typeof src==='object'){if(typeof tr!=='object'||!tr.other)return false;return Object.values(tr).every(v=>typeof v==='string'&&v&&tagsOf(v)===tagsOf(src.other))}
  return typeof tr==='string'&&tagsOf(tr)===tagsOf(src)}
function rawLine(id){const src=GL.lines[id];if(src===undefined){try{(self.__vlMissing||(self.__vlMissing=new Set)).add(id);if(id==null)(self.__vlMissStack=self.__vlMissStack||[]).push(new Error().stack.split("\n").slice(1,6).join(" < "))}catch(e){}return id}let s=src;if(TRX&&TRX.lines&&okTr(TRX.lines[id],src))s=TRX.lines[id];
  if(PSEUDO.includes(LANG)){if(typeof s==='object'){const o={};for(const k in s)o[k]=pseudo(s[k]);return o}return pseudo(s)}return s}
// proper nouns: a translation may give its own spelling
function tn(n){if(TRX&&TRX.names&&typeof TRX.names[n]==='string'&&TRX.names[n])return TRX.names[n];return PSEUDO.includes(LANG)?pseudo(n):n}
function fill(s,v,mode){return s.replace(/\{([a-z_]+)(?::([a-z_0-9]+))?\}/g,(all,a,b)=>{
  if(a==='key'&&b)return mode==='html'?glyphHTML(b):mode==='canvas'?'\u0001'+glyphText(b)+'\u0002':glyphText(b);
  if(!v||v[a]===undefined)return all;const x=v[a];const out=typeof x==='number'?(Number.isInteger(x)?nf(x):nf1(x)):String(x);return mode==='html'?esc(out):out})}
function pickForm(o,v){const c=v&&typeof v.count==='number'?v.count:0;if(c===0&&o.zero)return o.zero;let f='other';try{f=PR_.select(c)}catch(e){}return o[f]||o.other}
function t(id,v){let s=rawLine(id);if(typeof s==='object')s=pickForm(s,v);return fill(s,v,'text')}
function th(id,v){let s=rawLine(id);if(typeof s==='object')s=pickForm(s,v);return fill(esc(s),v,'html')}
function tc(id,v){let s=rawLine(id);if(typeof s==='object')s=pickForm(s,v);return fill(s,v,'canvas')}
const plain=s=>s.replace(/[\u0001\u0002]/g,'');
// typewriter: whole graphemes
const SEG=(()=>{try{return new Intl.Segmenter(undefined,{granularity:'grapheme'})}catch(e){return null}})();
const graphemes=s=>SEG?[...SEG.segment(s)].map(x=>x.segment):[...s];
// ---------------------------------------------------------------- input devices and button symbols
let LASTDEV='kbm';
function setDev(d){if(d===LASTDEV)return;LASTDEV=d;document.body.dataset.dev=d;if(typeof onDevChange==='function')onDevChange()}
let KLM=null;try{navigator.keyboard&&navigator.keyboard.getLayoutMap&&navigator.keyboard.getLayoutMap().then(m=>{KLM=m}).catch(()=>{})}catch(e){}
function keyLabel(code){const sp={Space:'key.space',Escape:'key.esc',Tab:'key.tab',Enter:'key.enter',ShiftLeft:'key.shift',ControlLeft:'key.ctrl',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backspace:'key.back'};
  if(sp[code])return sp[code].startsWith('key.')?t(sp[code]):sp[code];const k=KLM&&KLM.get(code);if(k&&k.length===1)return k.toUpperCase();return code.replace(/^Key|^Digit/,'')}
// bindings: keyboard codes, mouse buttons, pad buttons (standard mapping)
const BIND={up:{k:['KeyW']},down:{k:['KeyS']},yawl:{k:['KeyA']},yawr:{k:['KeyD']},fire:{m:0,p:5},fire2:{m:2,p:4},flares:{k:['KeyX'],p:1},interact:{k:['KeyE'],p:0},
  squad:{k:['KeyG'],p:2},camera:{k:['KeyC'],p:3},map:{k:['KeyM'],p:17},pause:{k:['Escape'],p:9},assist:{k:['KeyH'],p:12},recover:{k:['KeyR'],p:0},
  confirm:{k:['Enter'],p:0},back:{k:['Escape'],p:1},tabl:{k:['KeyQ'],p:4},tabr:{k:['KeyE'],p:5},alt:{k:['KeyF'],p:3},alt2:{k:['KeyR'],p:2},
  stick:{x:'mouse',p:'ls'},look:{x:'mouse',p:'rs'},yaw:{k:['KeyA','KeyD'],p:'rs'},pup:{k:['KeyW'],p:7},pdown:{k:['KeyS'],p:6}};
const PSG={0:'✕',1:'○',2:'□',3:'△',4:'L1',5:'R1',6:'L2',7:'R2',8:'Create',9:'Options',10:'L3',11:'R3',12:'↑',13:'↓',14:'←',15:'→',17:'Touchpad'};
const XBG={0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT',8:'View',9:'Menu',10:'LS',11:'RS',12:'↑',13:'↓',14:'←',15:'→',17:'View'};
function padBtn(a){const b=BIND[a];if(!b)return null;let p=b.p;if(SET.layout==='classic'&&LASTDEV==='pad'){if(a==='up'||a==='pup')p='ly';if(a==='down'||a==='pdown')p='ly';if(a==='yaw')p='lx';if(a==='stick')p='rs'}
  if((a==='up'||a==='pup')&&SET.layout!=='classic')p=7;if((a==='down'||a==='pdown')&&SET.layout!=='classic')p=6;return p}
function glyphParts(a){const b=BIND[a]||{};
  if(LASTDEV==='pad'){const p=padBtn(a);if(p==='ls'||p==='lx'||p==='ly')return[['pad',t('glyph.lstick')]];if(p==='rs')return[['pad',t('glyph.rstick')]];if(p===undefined||p===null)return[['pad','?']];
    const xb=SET.glyphs==='xbox',s=(xb?XBG:PSG)[p];return[['pad'+(p<4?' f'+p:''),p===8||p===9||p===17?tn(s):s]]}
  if(LASTDEV==='touch')return[['tch',t('touch.'+a)]];
  if(b.x==='mouse')return[['kc m',t('glyph.mouse')]];if(b.m!==undefined&&!b.k)return[['kc m',t(b.m===0?'glyph.lmb':'glyph.rmb')]];
  if(b.k)return b.k.map(c=>['kc',keyLabel(c)]);return[['kc','?']]}
function glyphText(a){return glyphParts(a).map(p=>p[1]).join(' ')}
function glyphHTML(a){return glyphParts(a).map(p=>`<span class="gl ${p[0]}${SET.glyphs==='xbox'?' xb':''}">${esc(p[1])}</span>`).join('')}
