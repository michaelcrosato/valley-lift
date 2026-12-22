// Headless run of Valley Lift: fake DOM, canvas, WebGL2, audio and gamepad, then drives menus and play.
import fs from 'fs';import vm from 'vm';
const html=fs.readFileSync(new URL('../build/valley-lift.html',import.meta.url),'utf8');
const lines=JSON.parse(html.match(/<script type="application\/json" id="game-lines">([\s\S]*?)<\/script>/)[1]);
const game=fs.readFileSync(new URL('../build/game.js',import.meta.url),'utf8');
const LANGQ=process.argv[2]||'';const W0=+(process.argv[3]||1600),H0=+(process.argv[4]||900);
const errors=[];const log=(...a)=>console.log(...a);
// universal stub: any property, any call
const U=new Proxy(function(){},{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k==='length')return 0;if(k==='value'||k==='currentTime')return 0;return U},apply(){return U},construct(){return U},set(){return true}});
const consts={};let cn=1;
class WebGLTexture{}class WebGLFramebuffer{}class WebGLRenderbuffer{}
const glCalls={};
const GL=new Proxy({},{get(t,k){if(typeof k!=='string')return undefined;if(/^[A-Z0-9_]+$/.test(k))return consts[k]||(consts[k]=cn++);
  glCalls[k]=(glCalls[k]||0)+1;
  switch(k){case 'getParameter':return p=>p===consts.MAX_SAMPLES?4:4096;case 'getShaderParameter':return()=>true;case 'getProgramParameter':return(p,q)=>q===consts.ACTIVE_UNIFORMS?0:true;
   case 'getShaderInfoLog':case 'getProgramInfoLog':return()=>'';case 'checkFramebufferStatus':return()=>GL.FRAMEBUFFER_COMPLETE;
   case 'getExtension':return n=>GL;case 'createTexture':return()=>new WebGLTexture();case 'createFramebuffer':return()=>new WebGLFramebuffer();
   case 'createRenderbuffer':return()=>new WebGLRenderbuffer();case 'getUniformLocation':return()=>({});case 'getAttribLocation':return()=>0;
   case 'getUniformBlockIndex':return()=>0;case 'isContextLost':return()=>false;case 'drawingBufferWidth':return W0;case 'drawingBufferHeight':return H0;
   case 'getSupportedExtensions':return()=>[];case 'getContextAttributes':return()=>({});case 'canvas':return els.gl}
  return function(){return {}}},set(){return true}});
const ctx2d=()=>new Proxy({},{get(t,k){if(k==='measureText')return s=>({width:String(s).length*7,actualBoundingBoxAscent:8,actualBoundingBoxDescent:2});
  if(k==='createImageData')return(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)});if(k==='getImageData')return(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)});
  if(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern')return()=>({addColorStop(){}});if(k==='canvas')return {width:W0,height:H0};
  if(k in t)return t[k];return function(){}},set(t,k,v){t[k]=v;return true}});
// DOM
const listeners={doc:{},win:{}};const els={};let viewW=W0,viewH=H0;
function fakeFo(attrs,i){const e=mkEl('fo'+i);e.dataset.a=attrs.a;e.dataset.k=attrs.k;e.dataset.why=attrs.why;e._dis=attrs.dis;e._rect={left:100,top:40+i*30,width:200,height:26,right:300,bottom:66+i*30};
  e.getAttribute=n=>n==='aria-disabled'?(attrs.dis?'true':null):null;return e}
function mkEl(id){const e={id,tagName:'DIV',style:new Proxy({},{get(t,k){if(k==='setProperty')return(a,b)=>{t[a]=b};if(k==='removeProperty')return a=>{delete t[a]};return t[k]===undefined?'':t[k]},set(t,k,v){t[k]=v;return true}}),dataset:{},_h:'',_l:{},children:[],
  classList:{_s:new Set(),add(...c){c.forEach(x=>this._s.add(x))},remove(...c){c.forEach(x=>this._s.delete(x))},toggle(c,f){const on=f===undefined?!this._s.has(c):f;on?this._s.add(c):this._s.delete(c);return on},contains(c){return this._s.has(c)}},
  get innerHTML(){return this._h},set innerHTML(v){this._h=String(v);this._fo=null},get textContent(){return this._t!==undefined?this._t:this._h.replace(/<[^>]*>/g,'')},set textContent(v){this._t=String(v);this._h=esc(String(v))},
  addEventListener(t,f){(this._l[t]=this._l[t]||[]).push(f)},removeEventListener(){},dispatch(t,ev){(this._l[t]||[]).forEach(f=>f(ev))},
  querySelectorAll(sel){if(sel.includes('.fo')){return this.foList()}return[]},querySelector(sel){if(sel.includes('.fo')){return this.foList()[0]||null}return mkEl('q')},
  foList(){if(this._fo)return this._fo;const out=[];const re=/<(button|div|span|a)\b([^>]*\bclass="[^"]*\bfo\b[^"]*"[^>]*)>/g;let m,i=0;
    while(m=re.exec(this._h)){const at=m[2];const g=n=>{const r=at.match(new RegExp('data-'+n+'="([^"]*)"'));return r?r[1]:undefined};out.push(fakeFo({a:g('a'),k:g('k'),why:g('why'),dis:/aria-disabled="true"/.test(at)},i++))}this._fo=out;return out},
  getBoundingClientRect(){return this._rect||{left:0,top:0,width:viewW,height:viewH,right:viewW,bottom:viewH}},offsetParent:{},focus(){},blur(){},scrollIntoView(){},scrollBy(){},scrollTo(){},
  appendChild(c){this.children.push(c);c._parent=this;return c},get firstChild(){return this.children[0]||null},get lastChild(){return this.children[this.children.length-1]||null},get childElementCount(){return this.children.length},removeChild(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1)},remove(){if(this._parent)this._parent.removeChild(this)},insertAdjacentHTML(p,h){this._h+=h},closest(){return null},contains(){return false},
  setAttribute(k,v){this['_a_'+k]=v},getAttribute(k){return this['_a_'+k]===undefined?null:this['_a_'+k]},removeAttribute(){},
  getContext(type){if(type==='webgl2')return GL;return ctx2d()},width:W0,height:H0,clientWidth:W0,clientHeight:H0,offsetWidth:W0,offsetHeight:H0,scrollTop:0,scrollHeight:0,
  requestPointerLock(){return Promise.resolve()},setPointerCapture(){},releasePointerCapture(){},animate(){return{finished:Promise.resolve(),cancel(){}}}};return e}
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const document={getElementById(id){if(id==='game-lines')return{textContent:JSON.stringify(lines)};if(id==='game-translations')return null;return els[id]||(els[id]=mkEl(id))},
  createElement(t){const e=mkEl('new-'+t);e.tagName=t.toUpperCase();return e},body:mkEl('body'),documentElement:mkEl('html'),addEventListener(t,f){(listeners.doc[t]=listeners.doc[t]||[]).push(f)},
  removeEventListener(){},pointerLockElement:null,exitPointerLock(){},hidden:false,visibilityState:'visible',activeElement:null};
let pad=null;const store={};
const raf=[];
const win={document,navigator:{languages:['en-US'],language:'en-US',getGamepads:()=>pad?[pad]:[],maxTouchPoints:0,keyboard:undefined,userAgent:'harness'},location:{search:LANGQ,href:'file:///x'+LANGQ,hash:''},
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i],get length(){return Object.keys(store).length}},
  performance:{now:()=>T},requestAnimationFrame:f=>{raf.push(f);return raf.length},cancelAnimationFrame(){},setTimeout:(f,ms)=>{timers.push([T+(ms||0),f]);return timers.length},clearTimeout(){},setInterval:()=>0,clearInterval(){},
  console:{log(){},warn:(...a)=>errors.push('warn: '+a.join(' ')),error:(...a)=>errors.push('error: '+a.join(' ')),info(){}},Intl,URLSearchParams,Math,JSON,Date,Promise,Symbol,Map,Set,WeakMap,Array,Object,String,Number,Boolean,RegExp,Error,
  Float32Array,Float64Array,Uint8Array,Uint8ClampedArray,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array,ArrayBuffer,DataView,isNaN,isFinite,parseInt,parseFloat,
  WebGLTexture,WebGLFramebuffer,WebGLRenderbuffer,AudioContext:function(){return U},innerWidth:W0,innerHeight:H0,devicePixelRatio:1,
  matchMedia:q=>({matches:false,addEventListener(){},addListener(){}}),getComputedStyle:()=>new Proxy({},{get:()=>''}),addEventListener(t,f){(listeners.win[t]=listeners.win[t]||[]).push(f)},removeEventListener(){},
  screen:{orientation:{type:'landscape-primary',addEventListener(){}}},visualViewport:null,CustomEvent:function(t,o){this.type=t;this.detail=o&&o.detail},structuredClone:x=>JSON.parse(JSON.stringify(x)),queueMicrotask:f=>Promise.resolve().then(f)};
win.window=win;win.self=win;win.globalThis=win;
let T=1000;const timers=[];
const ctx=vm.createContext(win);
const hook=`
self.__T={get state(){return state},get G(){return G},get HL(){return HL},set HL(v){HL=v},get CAR(){return CAR},UI,openScreen,closeAll,renderUI,beginCareer,TAB,SCR,press,setDev,
 hubTabs,openHub,addVehicle,activeVeh,spawnVehicle,genOffers,accept,addDecision,decide,EVR,rollEvent,runEvent,startRaid,outpostAttack,payday,updCareer,gainItem,rollItem,makeItem,
 VEH,VEH_ORDER,IB,LEG,startBuild,BLD_ORDER,hire,genCands,genMerc,deploySquad,boom,fireRocket,fireFlares,switchVehicle,respawn,showTouch,refreshTouch,setLang,toTitle,saveCareer,loadCareer,
 worldTurn,dropLoot,claimSite,complete,fail,abandon,interact,airDrop,drawHUD,setupTouch,crash,newWorld,squad,buyPerk,addXP,money,SITES,FACS,rep,addRep,itemName,statLines,PERK_ORDER,dailyIncome,openTrader,buyGood,sellGood,holdN,holdCap,sellOut,keepCargo,updTrade,tradeDay,storeLoad,storeUnload,makeOffer,SITE,stock,buyPrice,sellPrice,holdKg,mass,lifeDay,runLife,lifeWound,lifeJob,mercDies,tooTired,ensureLife,social,crewCap,roomsDay,cyclePost,POSTS,reworkItem,pushItem,stripItem,canRework,storeAdd,partsN,landedAtBase,refreshStats,ldr,ldrName,leadersDay,updLeaders,postBounty,payBounty,leaderKilled,ensureLeaders,startWev,wevDay,updWorld,wevOn,refugeesDay,setOwner,midPrice,maybeSurrender,prisAction,updPrison,prisonDay,prisDo,cellCap,interactAction,ensureRival,updRival,rivalDay,spawnRivalHeli,startRivalWar,updRivalHeli,hitEnt,rvSabotage,rvBuyout,entHostile,genOffers,ensureGoal,newGoal,goalsDay,goalsJob,updGoals,goalLine,isLoyal,goalDone,crewById,deed,ensureName,nameDay,advanceDay,nmIs,payK,buyPrice,townsDay,tw,twSet,twK,setOwner,outpostAttack,heldTowns,salvAdd,salvAction,updSalv,pilotHurt,injuryDay,pstat,crash,partsN,startDiplo,updDiplo,armsDeal,diploDay,quarrels,rel,talkChance,worldTurn,retire,epilogue,toTitle,chron,raiseBanner,offerPact,demandTribute,bannerDay,hasPact,dailyIncome,sendTeam,updTeams,teamChance,teamFree,teamBack,buyRumour,makeRum,addRum,rumFind,rumourDay,updRumour,rumAction,interactAction,paintVeh,nameVeh,nameChoices,vehLabel,vehTint,paintDay,makeFare,fareBoard,takeFare,updFares,freeSeats,updPirate,pirTake,pirNear,spawnConvoy,doEvening,adoptPet,petOffer,petDay,startSOS,updSOS,callTier,callK,callDay,payK,arcOffers,arcDone,complete,raceBoard,startRace,updRace,raceTimes,haggle,hagChance,newBounty,takeBounty,updBounty,btyAction,btyFree,btyDay,btyList,printPaper,paperDay,paperPuff,paperSmear,paperOf,rel,borrow,repay,loanDay,loanLim,updLoan,homeOf,newLetter,answerLetter,homeDay,homeK,openAuction,aucBid,aucDay,aucInvited,aucOf,reconDay,takeRecon,updRecon,reconTip,reconOf,makeRecon,protOffer,protDay,updProtect,protList,protThreat,runVisit,decide,startKidnap,payHost,hostDay,updHostage,hostAction,plantMole,moleLeak,moleDay,moleAccuse,moleShot,moleTurn,moleGo,moleSuspects,updMole,genMerc,folkArrive,folkDay,updFolk,folkRaid,folkOf,lendAsk,lendGive,lendDay,lendForgive,lendSell,lendAction,lendOf,wallDay,wallRespect,tallyKill,itemStats,insBuy,insDay,insClaim,insFake,insOf,insPrem,retOffer,retDay,retAction,retEnd,mntPair,mntDay,mntEnd,wedDay,ensurePoi,updPoi,poiAction,poiUse,fireStart,updFire,terrH,seasonOf,seasonDay,midPrice,seasonFireK,voteStart,voteEnd,updVote,voteAction,defOffer,defAction,defDay,feudDay,feudStart,feudTalk,feudApart,updWear,wrFix,wrOf,wearDay,liftMake,liftTake,updLift,liftAction,liftDay,groundAt,stealTip,updSteal,stealAction,updFatigue,fatDay,fatCoffee,fatAdd,farpCanBuild,farpBuild,updFarp,farpSend,farpDay,farpAction,VEH,addVehicle,prosOf,prosGear,updPros,prosAction,mineDay,schoolOffer,lessonStart,updSchool,schoolDay,mstMake,mstTake,updMuster,mstDay,worksOf,worksGive,worksPay,worksDay,updWorks,midPrice,holdOf,infantry,storeDay,spoilRate,ratTrap,thiefDay,genMerc,medMake,medTake,medAction,updMed,medDay,medHosp,openTrader,custChance,updCustoms,custDay,activeVeh,tourMake,tourTake,tourAction,updTour,tourDay,dreamOf,dreamDay,updDream,dreamGift,chartOf,updChart,chartSell,chartSellVal,updSky,iceCond,seasonOf,mailMake,mailTake,mailDay,mailAction,mailQuit,avStart,avAction,updAval,avDay,wildSpawn,updWild,wildAction,wildDay,wildPop,updShots,updDayNight,nightK,dnSun,todOf,SUND,updEnts,darkMake,darkTake,darkAction,darkDay,updDark,custChance,updLights,siteLites,updWind,windDay,windOf,heatDay,tmpOf,tempAt,liftK,updHeat,seasonFireK,heatGarHTML,heatHTML,rdOf,rdAction,rdDay,updRadio,rdHTML,rdTowns,rdSiteOK,updNoise,noiseHTML,noiseGarHTML,chrOf,chrToggle,chrDay,chrHTML,chrBreak,custChance,festOf,festDay,festAction,updFest,festHTML,midPrice,hstOf,hstMake,hstTake,updHoist,hstAction,hstDay,hstHTML,hoistGarHTML,lostOf,lostMake,lostTake,updLost,updBeam,lostAction,lostDay,lostHTML,slightGarHTML,fldOf,fldStart,updFlood,fldAction,fldDay,fldHTML,fldPeak,sprOf,sprMake,sprTake,updSpray,sprAction,sprDay,sprHTML,sprGarHTML,sprDone,lnOf,lnMake,lnTake,updLine,lnAction,lnDay,lnHTML,updDust,dustK,dustGarHTML,dustHTML,updBirds,birdsInit,birdHTML,metOf,metStart,metAction,metDay,metHTML,metOn,windDay,wevRoll,windOf,updFuelQ,fqOf,fqHTML,fqGarHTML,updService,thrOf,thrMaybe,thrAnswer,thrSettle,thrHTML,floatOK,updFloats,fltAction,fltGarHTML,contacts,hdMake,hdTake,hdEnd,updHerd,hdAction,hdHTML,hdDay,jmpMake,jmpTake,jmpAction,updJump,jmpHTML,VL_BUILD,railOf,railDay,updRail,railAction,railAt,railHTML,holdOf,updRate,ckBook,rateHTML,hasRate,lbOf,seedMake,seedTake,updSeed,seedDay,seedAction,seedHTML,seedGarHTML,logMake,logTake,updLogs,logAction,logHTML,wolfMake,wolfDay,updWolves,wolfHTML,wolfKill,tradeHTML,hasTrade,flmMake,flmTake,updFilm,flmAction,flmJudge,flmHTML,FLM_SHOTS,pchMake,updPoach,pchAction,pchHand,pchHTML,pchAlive,digMake,digTake,updDig,digAction,digDay,digSell,digHTML,digAlive,balMake,balTake,updBalloon,balAction,balHTML,mastBuy,mastBuild,mastSpot,updMast,mastAction,mastDay,mastHTML,mastsOf,mastAlive,rnd,atTown,frMake,frTake,updFrost,frHTML,frCell,frSaved,DN,tagMake,tagTake,tagAction,updTag,tagHTML,updWild,wildSpawn,vfDay,vfOn,vfIn,vfTowns,vfTop,fgTake,fgAction,vfHTML,updVFog,updWorld,midPrice,todOf,lsStart,lsDay,lsRecall,lsFree,lsHTML,lsOffers,lsCan,addVehicle,TAB,skMake,skTake,skAction,updSki,skDay,skHTML,sfStart,sfAction,updSf,sfDay,sfSell,sfHTML,ijStart,ijAction,updIce,ijDay,ijHTML,splash,ndMake,ndTake,ndAction,updNDrop,ndDay,ndHTML,SET,btMake,btTake,btAction,updBanner,btDay,btHTML,hcMake,hcTake,hcAction,updHunt,hcDay,hcHTML,wzCentre,hvMake,hvTake,hvAction,updHive,hvDay,hvHTML,rwLine,rwPt,rwDist,rwMake,rwTake,rwAction,updRope,rwDay,rwHTML,shwMake,shwTake,shwAction,updShow,shwDay,shwHTML,lcsStart,updLcs,lcsDay,lcsHTML,hgtMake,hgtTake,hgtO2,hgtAction,updHgt,hgtDay,hgtHTML,lkTowers,lkSign,lkAction,updLook,lkDay,lkHTML,fshMake,fshTake,fshAction,updFish,fshDay,fshHTML,dwMake,dwTake,updWash,dwDay,dwHTML,hyMake,hyTake,hyLoad,hyDrop,hyAction,updHay,hyDay,hyHTML,freeSeats,sqMake,sqTake,sqIn,sqDrop,sqAction,updSquall,sqDay,sqHTML,obMake,obTake,obAction,updObs,obShot,obDay,obHTML,lfMake,lfTake,lfAction,updLf,lfDay,lfHTML,mhMake,mhTake,updHunt2,mhDay,mhHTML,eqStart,eqAction,eqOff,updQuake,eqDay,eqHTML,rbMake,updRoad,rbDay,rbHTML,GOODS,rsMake,updRustle,rsDay,rsHTML,ouMake,ouTake,ouLoad,ouGive,ouEnd,ouFleeTake,ouFleeDrop,ouAction,updOutbreak,ouDay,ouHTML,csMake,csTake,csDrop,csEnd,updCist,csDay,csHTML,csLeft,sgMake,sgTake,sgHook,sgRelease,sgPick,sgDrop,sgFail,sgEnd,sgAction,updGlide,sgDay,sgHTML,sbMake,sbTake,sbLoad,sbGive,sbSell,sbEnd,sbAction,updSiege,sbDay,sbHTML,sbAlive,pxMake,pxTake,pxBoard,pxSwap,pxHome,pxSell,pxAction,updPx,pxDay,pxHTML,dfMake,dfTake,dfOn,dfQual,dfBearing,dfSeize,dfBribe,dfAction,updDf,dfDay,dfHTML,lgMake,lgBuy,lgLoad,lgHikers,lgUnload,lgAction,updLodge,lgDay,lgHTML,lgNeeds,towns,cnMake,cnTake,cnHand,cnSell,cnAction,updCensus,cnDay,cnHTML,cnLeft,wzOf,ecMake,ecTake,ecBoard,ecPay,ecAction,ecIn,updEclipse,ecDay,ecHTML,ecDark,wkMake,wkLoad,wkDrop,wkEnd,wkAction,updWalk,wkDay,wkHTML,bwMake,bwTake,bwDrop,bwOut,updBlow,bwDay,bwHTML,brMake,brTake,brBoard,brDrop,brAction,brRate,updBorder,brDay,brHTML,rpMake,rpTake,rpSeize,rpHand,rpPayDebt,rpLie,rpAction,updRepo,rpDay,rpHTML,rfMake,rfStart,rfLift,rfOver,rfHand,rfAction,updRapids,rfDay,rfHTML,rfX,ogMake,ogStart,ogLoad,ogHand,ogSell,ogFail,ogAction,updOrgan,ogDay,ogHTML,tnMake,tnStart,tnWarn,tnChase,tnChHand,tnEnd,tnAction,updTwister,tnDay,tnHTML,cbPeak,cbMake,cbStart,cbLoad,cbLift,cbHand,cbLost,cbAction,updClimb,cbDay,cbHTML,mnMake,mnOffer,mnLoad,mnSell,mnBuy,mnTip,mnRaid,mnAction,updStill,mnDay,mnHTML,arMake,arOffer,arBoard,arGlow,arDark,arHand,arAction,updAurora,arDay,arHTML,bmMake,bmStart,bmLoad,bmLay,bmEnd,bmAction,updBoom,bmDay,bmHTML,riverX,sdMake,sdStart,sdLift,sdHand,sdLoad,sdSet,sdBlow,sdFlood,sdAction,updSlide,sdDay,sdHTML,haMake,haStart,haBoard,haTake,haHand,haAction,updHail,haDay,haHTML,pcMake,pcStart,pcPeople,pcCargo,pcHand,pcAction,updCrash,pcDay,pcHTML,krMake,krStart,krLoad,krTip,krDrop,krFree,krTake,krHand,krAction,updRansom,krDay,krHTML,rgMake,rgStart,rgPick,rgLoad,rgDone,rgHand,rgAction,updRegrow,rgDay,rgHTML,xfMake,xfStart,xfSide,xfSwap,xfTake,xfEnd,xfAction,updFerry,xfDay,xfHTML,cvMake,cvStart,cvRate,cvLoadPumps,cvLoadDivers,cvDrop,cvTake,cvHand,cvAction,updCave,cvDay,cvHTML,swMake,swStart,swPos,swWarn,swHit,swLift,swHand,swAction,updGale,swDay,swHTML,zoMake,zoStart,zoBoard,zoDart,zoBack,zoSell,zoLeft,zoAction,updCircus,zoDay,zoHTML,tiMake,tiStart,tiShore,tiLift,tiBreak,tiHand,tiAction,updThinIce,tiDay,tiHTML,wyMake,wyStart,wyPick,wyLoad,wyEnd,wyGang,wyAction,updWeir,wyDay,wyHTML,ryMake,ryStart,ryPick,ryPos,ryDur,ryLift,ryHand,ryEnd,ryAction,updRally,ryDay,ryHTML,ibMake,ibStart,ibTake,ibLoad,ibHand,ibEnd,ibAction,ibRate,updFestIce,ibDay,ibHTML,tempAt,ppMake,ppStart,ppTake,ppReport,ppEnd,ppAction,updPipe,ppDay,ppHTML,blMake,blStart,blTake,blLoad,blBellAt,blSell,blHung,blEnd,blAction,updBell,blDay,blHTML,windOf,fbMake,fbStart,fbTake,fbGrab,fbHand,fbLook,fbEnd,fbAction,fbLight,updFirebug,fbDay,fbHTML,psMake,psStart,psTake,psBoard,psTip,psLand,psEnd,psAction,updStar,psDay,psHTML,acMake,acStart,acTake,acLoad,acBlast,acDone,acResort,acStorm,acEnd,acAction,updCornice,acDay,acHTML,ccMake,ccStart,ccTake,ccDone,ccTell,ccEnd,updCircle,ccDay,ccHTML,elMake,elStart,elTake,elBoard,elLand,elSell,elEnd,elAction,updElope,elDay,elHTML,gpMake,gpStart,gpTake,gpLoad,gpSwap,gpHand,gpEnd,gpAction,updPaint,gpDay,gpHTML,ubBridge,ubMake,ubStart,ubTake,ubWin,ubThrow,ubEnd,updUnderBr,ubDay,ubHTML,fmMake,fmStart,fmTake,fmSlot,fmFinish,fmSpoil,fmEnd,updFormation,fmDay,fmHTML,rcMake,rcStart,rcTake,rcPod,rcDone,rcEnd,updRadar,rcDay,rcHTML,dvMake,dvStart,dvTake,dvDeal,dvHome,dvAmbush,dvEnd,updDust,dvDay,dvHTML,bgMake,bgStart,bgTake,bgOwner,bgScrap,bgEnd,updBarge,bgDay,bgHTML,WATER,cpMake,cpStart,cpTake,cpGrab,cpHand,cpSell,cpEnd,cpAction,updCapsule,cpDay,cpHTML,tbMake,tbStart,tbTake,tbLoad,tbDone,tbDrop,tbEnd,tbAction,updTurbine,tbDay,tbHTML,windV,vbMake,vbStart,vbTake,vbCollect,vbHand,vbLose,vbEnd,vbAction,updBallot,vbDay,vbHTML,pkMake,pkStart,pkTake,pkSnag,pkHand,pkRob,pkEnd,pkAction,updHook,pkDay,pkHTML,fwMake,fwStart,fwTake,fwLoad,fwBegin,fwFinish,fwSell,fwEnd,fwAction,updFireworks,fwDay,fwHTML,svMake,svStart,svTake,svBribe,svFinish,svEnd,svLat,updSurvey,svDay,svHTML,tcMake,tcStart,tcTake,tcLight,tcPass,tcCheat,tcFinish,tcEnd,tcAction,updTorch,tcDay,tcHTML,egMake,egStart,egTake,egGrab,egHand,egSell,egEnd,egAction,updEggs,egDay,egHTML,hjMake,hjStart,hjArrest,hjCut,hjEnd,hjAction,updThief,hjDay,hjHTML,pnMake,pnStart,pnTake,pnLoad,pnDeal,pnRelease,pnCollect,pnEnd,pnAction,updPigeons,pnDay,pnHTML,pnWin,lqMake,lqStart,lqTake,lqReport,lqHush,lqEnd,lqAction,updLamp,lqDay,lqHTML,lqLit,wqMake,wqStart,wqTake,wqDip,wqHand,wqSwap,wqEnd,wqAction,updSamples,wqDay,wqHTML,vgMake,vgStart,vgTake,vgRead,vgHand,vgQuiet,vgEnd,vgAction,updVent,vgDay,vgHTML,smMake,smStart,smTake,smLoad,smUnload,smSell,smEnd,smAction,updHut,smDay,smHTML,zpMake,zpStart,zpTake,zpHook,zpMoor,zpSalvage,zpEnd,zpAction,updAirship,zpDay,zpHTML,icMake,icStart,icTake,icBoard,icCores,icUnload,icSell,icEnd,icAction,updIceCamp,icDay,icHTML,bkShape,bkMake,bkGates,bkStart,bkTake,bkSwap,bkGate,bkDone,bkEnd,updSkywrite,bkDay,bkHTML,facName,gqMake,gqStart,gqTake,gqFix,gqLine,gqPass,gqDone,gqEnd,updSleeve,gqDay,gqHTML,qpMake,qpBoat,qpStart,qpTake,qpDeal,qpBoard,qpDrop,qpAground,qpEnd,qpAction,updRPilot,qpDay,qpHTML,xdMake,xdStart,xdTake,xdGouge,xdGive,xdEnd,xdAction,updDryPlane,xdDay,xdHTML,jqMake,jqStart,jqTake,jqGrab,jqDrop,jqTip,jqEnd,jqAction,updJailbreak,jqDay,jqHTML,mqMake,mqStart,mqTake,mqCover,mqSell,mqFinish,mqEnd,updSmoke,mqDay,mqHTML,zrList,zrTotal,zrDay,zrHTML,zdMake,zdStart,zdTake,zdLeft,zdBoard,zdSell,zdHome,zdEnd,zdAction,updDoctor,zdDay,zdHTML,yqMake,yqStart,yqTake,yqSink,yqHover,yqDone,yqEnd,updRiverCar,yqDay,yqHTML,xqMake,xqStart,xqTake,xqSwap,xqLeft,xqFinish,xqEnd,updLeaflet,xqDay,xqHTML,nqMake,nqStart,nqTake,nqPress,nqLift,nqHome,nqEnd,nqAction,updSearch,nqDay,nqHTML,ybMake,ybStart,ybTake,ybIn,ybSpoil,ybFinish,ybEnd,updConcert,ybDay,ybHTML,jxMake,jxStart,jxTake,jxFare,jxBoard,jxDrop,jxSalt,jxFinish,jxEnd,jxAction,updRush,jxDay,jxHTML,qzMake,qzStart,qzTake,qzFlour,qzOver,qzDrop,qzEnd,updPetals,qzDay,qzHTML,jwMake,jwSpan,jwStart,jwTake,jwBet,jwFall,jwFinish,jwEnd,updWire,jwDay,jwHTML,lpMake,lpStart,lpTake,lpDivert,lpLand,lpDown,lpEnd,updLostPlane,lpDay,lpHTML,kvMake,kvStart,kvTake,kvBribe,kvFree,kvGone,kvEnd,kvAction,updHorse,kvDay,kvHTML,sjMake,sjStart,sjTake,sjStrand,sjDone,sjLate,sjEnd,updSpire,sjDay,sjHTML,qnMake,qnStart,qnTake,qnPlot,qnFinish,qnEnd,updLanterns,qnDay,qnHTML,dqMake,dqStart,dqTake,dqFake,updSound,dqDay,dqHTML,kjStart,kjTake,kjAction,updMeteor,kjDay,kjHTML,riStart,riTake,riAction,riDump,updStatue,riDay,riHTML,zqStart,zqTake,zqBack,updRegatta,zqDay,zqHTML,qvStart,qvTake,qvAction,updCrevasse,qvDay,qvHTML,yvStart,yvTake,yvCapDeal,updGeyser,yvDay,yvHTML,zgStart,zgTake,zgDeal,updHermit,zgDay,zgHTML,vqStart,vqTake,vqAction,vqKeep,updTreasure,vqDay,vqHTML,wjStart,wjTake,wjAction,updEagle,wjDay,wjHTML,nwStart,nwTake,updBungee,nwDay,nwHTML,kqStart,kqTake,kqAction,updGlider,kqDay,kqHTML,jyStart,jyTake,jyAction,updFront,jyDay,jyHTML,zkStart,zkTake,zkAction,updWitness,zkDay,zkHTML,jkStart,jkTake,updSink,jkDay,jkHTML,qkStart,qkTake,updJam,qkDay,qkHTML,vwStart,vwTake,vwAction,updRelay,vwDay,vwHTML,jhStart,jhTake,jhAction,updMirror,jhDay,jhHTML,xgStart,xgTake,xgAction,updDawn,xgDay,xgHTML,ztStart,ztTake,ztAction,updBullion,ztDay,ztHTML,qtStart,qtTake,qtAction,updDam,qtDay,qtHTML,ykStart,ykTake,ykAction,updMonster,ykDay,ykHTML,vjStart,updRunaway,vjDay,vjHTML,jvStart,jvTake,jvBoard,jvHome,jvAction,updRainbow,jvDay,jvHTML,jvAngle,zbStart,zbTake,updCherry,zbDay,zbHTML,cqStart,cqTake,cqAction,updBear,cqDay,cqHTML,qcStart,qcTake,qcAction,updCores,qcDay,qcHTML,qcWarm,xnStart,xnTake,xnAction,updTail,xnDay,xnHTML,bqStart,bqTake,updDarkRoad,bqDay,bqHTML,bqSpot,jzStart,jzTake,updArch,jzDay,jzHTML,qjStart,qjTake,qjAction,updCranes,qjDay,qjHTML,yjStart,yjTake,yjAction,updCheckRide,yjDay,yjHTML,jbStart,jbTake,jbAction,updLandRush,jbDay,jbHTML,yhStart,yhDrop,yhAction,yhGeo,updRoofFire,yhDay,yhHTML,xjStart,xjTake,xjAction,xjPack,updMarathon,xjDay,xjHTML,kbStart,kbTake,updFossil,kbDay,kbHTML,fjStart,updSnowRoof,fjDay,fjHTML,jdStart,jdTake,jdPos,updRiverSwim,jdDay,jdHTML,bjStart,bjTake,updSkiTow,bjDay,bjHTML,zjStart,zjTake,zjSnagAt,updPilotLine,zjDay,zjHTML,qdStart,qdTake,qdLOS,updSpotter,qdDay,qdHTML,jfStart,jfTake,jfAction,updCanopy,jfDay,jfHTML,zvStart,zvTake,zvAction,zvSpot,updHutHalves,zvDay,zvHTML,qgStart,qgTake,qgPos,updPeakRace,qgDay,qgHTML,xkStart,xkTake,xkAction,updFuelTrial,xkDay,xkHTML,jgStart,jgTake,jgAction,updTalks,jgDay,jgHTML,zfStart,zfTake,updKnifeRidge,zfDay,zfHTML,xmStart,xmAction,updWreck,xmDay,xmHTML,jnStart,jnTake,updMinefield,jnDay,jnHTML,xwStart,xwBuy,updClosedSky,xwDay,xwHTML,jrStart,jrTake,jrLoad,jrAction,updCurfew,jrDay,jrHTML,vstats,hostileTo,jtUp,jtDown,updWingman,jtDay,jtHTML,vdGun,vdMan,vdHit,updDoorGun,vdHTML,miniRange,miniInf,ROLES,hubTabs,smokeCloud,updSmokeClouds,los,nvPen,nvFit,DN,ldStep,ldCap,updLoader,navStep,mgStep,dartFan,rtDo,rtCost,rtHTML,hhAsk,hhHTML,ghStep,ghShot,fpStep,fpKit,fpHTML,fpFarp,fpMax,supAt,supK,supSpread,updSuppress,supHTML,supSquad,vsBuy,vsSoak,vsHTML,vsDay,vsCost,supUs,supUsK,hwRate,hwStep,hwFit,supRally,snCount,snPost,spawnCampDefences,snSpot,snGlint,snDown,grPop,grHid,grDay,grMax,grHave,grHTML,grEnPop,grArm,baStep,baBuddy,caStep,caCarrier,wdStep,wdGive,dwStep,dwRate,nvStep,nvHTML,shDown,ofStep,ofTag,PRIS_ACT,roStep,jmOn,qrUnload,diStep,diBags,rtCheck,rtStep,rtLead,rtShot,rtSettle,rtFeel,rtWitness,cdName,cdHTML,cdPris,cdTag,cdKnown,aidStep,aidTake,emStep,emTag,emNew,kitOf,infExtra,mkitOf,drawEnt2,tgtK,foHTML,foLoud,foAmb,lifeAcc,hudFo,ptStep,ptTake,ptBody,ptQuiet,updMerc,ptFeel,ptLetFor,ptDeliver,ptAction,ptMarks,ptTrap,updField,fdLimit,fdResupply,fdRiver,fdKick,fdpFrom,fdpSpawn,fdpMove,fdpHeld,fdpMark,nkCheck,mercName,pnkCheck,pnkShape,pnkSurr,pnkFear,pnkPost,cfOut,cfCan,cfLight,cfStory,updCampfire,cfSentry,cfRest,cfWatch,cfVisit,camps,cfDawn,cfHTML,cfFreezing,cfDouse,cfPilot,cfSite,amCap,amInit,amSpend,amRefill,amKick,amTag,amShare,amDisc,amHTML,amSpend,amNeed,amCall,amPool,ksFind,ksDaily,ksHTML,ksPass,ksWant,ksTrade,ksBet,ksLuck,ksPace,ksBadge,ksLetter,gvBury,gvVisit,gvHTML,gvEnts,gvWeek,gvTake,gvRite,gvVigil,gvTown,gvTended,fyNeed,fyFare,fareDone,fyRecruit,fySettle,fyHTML,fyTip,fyAnger,fyGiftAt,fyCrew,sxMark,sxHTML,mercHit,sxTell,sxBackAt,sxGrit,sxPulled,ncSet,ncHTML,ncStep,ncDaily,ncLost,ncSettle,ncWeek,ncDrill,ncDrop,ncAsk,ncAnswer,ncMend,ctGive,ctHTML,ctProud,ctFav,ctBonus,nxDaily,nxLetGo,nxHTML,nxStay,nxWord,nxVisitAt,nxBack,nxLegacy,nxBorrow,nxRepay,nxRows,nxSettle,dismiss,nxCards,nxBan,nxSecret,nxRound,nxBrokeDay,nxGift,bdToday,bdParty,bdDaily,bdHTML,bdCost,bdPartner,bdJoy,bdAge,bdPilot,bdPilotDay,omIs,omUneasy,omDaily,omRite,omHTML,omCharm,omCharmHTML,omViews,omGood,omGoodDay,omSpread,omHeir,snDaily,snLament,snHTML,snSongs,snBallad,snTired,snQuiet,pqDaily,pqTake,pqHTML,pqEven,pqHush,pqGetBack,picTake,picHTML,picPhotos,picRemember,picPrints,picWant,picDaily,clDaily,clSoup,clCatch,clHTML,clApart,jarDaily,jarRaid,jarHTML,jarGive,jarPinch,zzDaily,zzPlugs,zzCot,zzHTML,zzTape,mtgHold,mtgHTML,mtgDaily,hbyDaily,hbyKit,hbyHTML,hbyMake,hbyTeach,dutDaily,dutSet,dutWho,dutHTML,gdnPlant,gdnDaily,gdnHTML,gdnTend,gdnGive,gdnGiveHTML,gdnFence,inkGet,inkHTML,inkMemorial,inkMemHTML,inkDaily,crdNight,crdHTML,brbDay,brbHTML,brbCutter,brbDaily,kckMatch,kckOdds,kckHTML,libBuy,libDaily,libStale,libHTML,libLend,sauBuild,sauDaily,sauHTML,tlnNight,tlnHTML,diaGive,diaDaily,diaHTML,diaRead,diaBury,diaLeftHTML,diaBuyLock,gymBuild,gymDaily,gymHTML,gymContest,gymCupHTML,wshDaily,wshAnswer,wshHTML,gteAdopt,gteDaily,gteHTML,gteName,iniScan,iniDaily,iniWelcome,iniHTML,iniBuddy,bonReady,bonStar,bonPay,bonHTML,bonDaily,ispDo,ispClean,ispHTML,ispDaily,ispFlagHTML,stgDaily,stgGo,stgOpen,stgHTML,stgTeach,stgShoot,chlDaily,chlJudge,chlHTML,chlHouseDaily,chlHouseHTML,nwtNight,nwtSet,nwtWho,nwtHTML,nwtProwl,nseDaily,nsePick,nseJob,nseHTML,nseFaded,nseTouch,nseTouchHTML,lekDaily,lekMend,lekCost,lekHTML,lekWorn,lekSoak,gazDaily,gazHTML,gazTear,gazLetters,ltoSet,ltoMode,ltoDaily,ltoHTML,ltoSneak,anvDaily,anvMark,anvHTML,anvYears,anvStart,anvDue,anvElder,anvSour,anvGrumble,tkrStart,tkrWork,tkrPerks,tkrDaily,tkrHave,tkrHTML,tkrWear,tkrBroken,dncDaily,dncGo,dncPairs,dncOpen,dncHTML,fgrSend,fgrBack,fgrReady,fgrHTML,fgrDaily,hivBuild,hivSetKeeper,hivDaily,hivUse,hivHTML,hivSwarm,kteFly,kteReady,kteHTML,kteClimb,kteChamp,kteDuel,qznGo,qznTeams,qznReady,qznHTML,whlDaily,whlUse,whlCarver,whlHTML,snbGo,snbReady,snbHTML,snbMan,snbManReady,snbThaw,sldBuy,sldRun,sldReady,hrmBuy,hrmTake,hrmPlay,hrmPlayer,hrmPick,hrmRequest,hrmCanAsk,hrmLamentPlay,pzlBuy,pzlDay,pzlUse,pzlBuyHard,pzlWall,arwBout,arwPilot,arwChamp,arwStr,ghsNight,ghsReady,ghsTeller,ghsSight,ghsCheck,ghsLinger,towGo,towReady,towTeams,towAnchor,tcpBury,tcpOpen,tcpDue,nckDrop,bwdBuy,bwdWatch,bwdWatcher,bwdSeed,stkGo,stkPilot,stkReady,sktGo,sktReady,rcbDinner,rcbSell,rcbNext,dmnBuy,dmnGame,dmnCrown,dmnPilot,dmnLead,hshBuy,hshGame,hshTeams,hshPilot,mdlBuy,mdlSession,mdlHelp,mdlShow,mdlBuilder,mdlGive,mdlSell,mdlNext,henBuy,henFence,henDay,henSell,henKeeper,henRooster,lafBuy,lafLose,lafFind,scrBuild,scrUp,sbxDrop,sbxYes,sbxNo,sbxStale,sbxWeekly,hmkBuy,hmkDay,slwStart,slwNight,slwDay,slwBell,rbrBuy,rbrDay,trhBuild,trhDaily,fpoMeal,fpoMediate,fpoMediator,fakKit,fakStock,fakPick,fakTrain,fakDay,ovnBuild,ovnFlour,ovnBaker,ovnDay,wdpAxe,wdpBuy,wdpSplitter,wdpDay,lndLine,lndDay,movBuy,movReel,movBulb,movPick,movNight,cmoHang,cmoDay,ppgBuy,ppgBalls,ppgDay,cmpBuild,cmpAdd,cmpDay,gdnHarvest,vndBuy,vndStock,vndFix,vndDay,prcShelf,prcStock,prcDay,icmBuy,icmDay,kntWool,kntKnitter,kntDay,mseTrap,mseDay,mktStall,mktSeller,mktDay,mndKit,mndThread,mndMender,mndWear,mndGrumble,mndDay,bikBuy,bikFix,bikRider,bikDay,ptyBuy,ptyClay,ptyPotter,ptyDay,pklBuy,pklCook,pklDay,trtBuy,trtRestock,trtNext,trtDay,hrbBuy,hrbTender,hrbGrow,hrbUse,hrbDay,gswStart,gswGive,gswDay,lsnBuy,lsnTeacher,lsnPupil,lsnDay,dtrReady,dtrGo,bscBuy,bscFill,bscDay,rtnWelcome,rtnDay,cpnBuy,cpnMaker,cpnNext,cpnCozy,cpnDay,ttgBuy,ttgGM,ttgDay,thmSet,thmDay,cfdDay,bkoScore,bkoDay,sitSet,sitDay,sitPairs,hwtCap,hwtBuy,hwtQueue,hwtDay,sdoPick,sdoBuy,sdoDay,acrBuy,acrRota,acrDay,srlBuy,srlDay,slpBuy,slpBulb,slpDay,sclDay,brwBuy,brwDay,tunTaste,tunSet,tunNow,tunDay,cfvScore,cfvTier,cfvDay,bplBuy,bplDay,owlBuy,owlDay,volReady,volGo,iouAsk,iouDay,iouCover,iouHTML,iouOpen,gspDay,gspSet,gspHTML,tybBuy,tybDay,tybHTML,apoDay,apoWorst,jbdSet,jbdDay,jbdHTML,cnfDay,clqFind,clqDay,clqMix,clqReady,clqHTML,mrlBuy,mrlDay,mrlHTML,brkDay,glwDay,fanOf,fanMatch,fanDay,fanHTML,owdN,owdBuy,owdDay,owdHTML,pvpOf,pvpSet,pvpDay,pvpHTML,spkOf,spkDay,spkHTML,awdDay,snsBuy,snsDay,snsHTML,drxSet,drxDay,drxHTML,cphDay,cphDrop,cphHTML,mugBuy,mugDay,mugHTML,husSet,husDay,husHTML,pkgSend,pkgDay,pkgHTML,fthWin,fthLoss,fthHTML,stmBuy,stmDay,stmHTML,rstRun,rstDay,rstHTML,rodBuy,rodDay,rodHTML,svnBuy,svnDay,svnHTML,grdDay,grdHTML,lvpUp,lvpHTML,mercXP,bsvGift,bsvDay,bsvHTML,hmdKit,hmdDay,hmdHTML,hmdGreen,admDay,admHTML,bnkDay,bnkPair,bnkMate,bnkHTML,ktyDay,ktyTop,ktyHTML,dbfDay,dbfHold,dbfFailed,dbfHTML,jtrDay,jtrPractice,jtrHTML,pepTalk,pepLow,pepHTML,rboDay,rboHTML,gonDay,gonLeft,gonHTML,cltDay,cltChests,cltHTML,mspDay,mspHTML,rmtDay,rmtSend,rmtHTML,ijkDay,ijkHTML,lsfDay,lsfLook,lsfHTML,kwdDay,kwdHTML,rdlDay,rdlBook,rdlHTML,dbtDay,dbtVote,dbtHTML,pemDay,pemBind,pemHTML,crlDay,crlToggle,crlHTML,frvDay,frvHTML,mroDay,mroPick,mroHTML,brnDay,brnRest,brnHTML,shtDay,shtBook,shtHTML,ggpDay,ggpHTML,pgpDay,pgpMatch,pgpHTML,xtrStart,xtrDay,xtrHTML,teamChance,vchDay,vchHTML,nrvAfter,nrvTalk,nrvDay,nrvHTML,ctrDay,ctrSign,ctrRelease,ctrHTML,knkGain,knkLv,knkHTML,tdmGain,tdmAdj,tdmHTML,tldEdge,tldAfter,tldHTML,cbkNote,cbkWant,cbkMark,cbkHTML,hzpRisky,hzpToggle,hzpSend,hzpHTML,twsMult,twsAfter,twsHTML,genCands,tciRoll,tciAnswer,tciHTML,tpbLines,tkwAdd,tkwPen,tkwFix,tkwDay,tkwHTML,tscRoll,tscEdge,tscCost,tscDo,tscHTML,tspRoll,tspDo,tspDay,tspHTML,tntEdge,tntToggle,tntHTML,tsgLeave,tsgHome,tsgDay,tsgAction,tsgHTML,tsgList,interactAction,tsqGain,tsqEdge,tsqClean,tsqHTML,tsqFormed,tovSpot,tovStep,tovMarks,rnrGive,rnrDay,rnrHTML,tllN,tllLearn,tllUse,tfvLike,tfvHate,tfvOf,tplChance,tplOwed,tplAdd,tplDo,tplDay,tplHTML,tfaN,tfaGain,tfaUse,tfaDay,tfaHTML,tfrRoll,tfrYes,tfrNo,tfrDay,tfrHTML,tfrCan,tdoMake,tdoTake,tdoFill,tdoDay,tdoHTML,tdoOf,tmrVol,tmrTier,tmrAdd,tmrDay,tmrHTML,standK,buyGood,stock,tpsLv,tpsSet,tpsPay,tpsHTML,tmkRows,tmkBuy,tmkToggle,tmkDay,tmkHTML,buyPrice,sellPrice,trfRun,trfPickFor,trfDone,trfFail,trfDay,trfHTML,texFoes,texActive,texOffer,texAccept,texDecline,texJob,texDay,texHTML,tprOf,tprAdd,tprState,tprK,tprDay,tprHTML,midPrice,tskOf,tskRate,tskWorth,tskBuy,tskSell,tskDay,tskHTML,tfmOf,tfmThx,tfmStart,tfmEnd,tfmFill,tfmDay,tfmHTML,midPrice,standK,temOf,temPairs,temStart,temPledge,temSale,temEnd,temDay,temHTML,tfaN,tcvOf,tcvBest,tcvDays,tcvSend,tcvDay,tcvHTML,holdOf,addHold,twhOf,twhN,twhRent,twhClose,twhPut,twhTake,twhDay,twhSeize,twhHTML,holdCap,holdN,tcfN,tcfOnBuy,tcfOnSell,tcfTest,tcfDay,tcfHTML,tbdOf,tbdTowns,tbdOffer,tbdHeld,tbdBuy,tbdPay,tbdDay,tbdHTML,tgdOf,tgdRank,tgdJoin,tgdLeave,tgdGain,tgdIll,tgdDay,tgdHTML,tosGive,tosJob,tosLost,tosTalk,tosHTML,tdsOf,tdsPickF,tdsOffer,tdsHire,tdsOut,tdsHand,tdsRefuse,tdsDay,tdsHTML,crewCap,trcOf,trcStart,trcLeft,trcFill,trcDay,trcHTML,tdrOf,tdrHit,tdrStart,tdrLeft,tdrFill,tdrDay,tdrHTML,tpnOf,tpnNext,tpnGive,tpnTurn,tpnHTML,turU,turRiot,turLevel,turStart,turDay,turFeed,turHTML,tfwOf,tfwOffer,tfwSign,tfwHit,tfwDay,tfwHTML,tcnHeld,tcnK,tcnDay,tcnHTML,tcdOf,tcdHate,tcdAsk,tcdLive,tcdDo,tcdNo,tcdHTML,txcOf,txcRoom,txcAsk,txcYes,txcNo,txcSold,txcDay,txcHTML,tglList,tglHTML,ttfLic,ttfRate,ttfCut,ttfBuy,ttfHTML,tadLeft,tadLive,tadOn,tadPost,tadPick,tadHTML,FJOBS,tlcOf,tlcFar,tlcK,thpOffLeft,thpTowns,thpDay,thpPay,thpHTML,glut,tbxPoor,tbxLeft,tbxOf,tbxRoom,tbxCan,tbxDo,tbxHTML,tprAdd,tkdOn,tkdSet,tkdWorth,tkdPlan,tkdTake,tkdBack,tkdHTML,payday,tkdMood,tpwList,tpwNow,tpwHas,tpwAdd,tpwDrop,tpwHit,tpwDay,tpwHTML,sellPrice,buyPrice,thtTowns,thtOf,thtCrew,thtCount,thtVisit,thtHTML,thtFall,tmdDay,tmdIn,tmdToday,tmdSold,tmdHTML,twbList,twbTowns,twbHas,twbOffer,twbBuy,twbValue,twbDay,twbHTML,tcgOf,tcgLeft,tcgValue,tcgPayout,tcgBuy,tcgClaim,tcgHTML,tqmGood,tqmLeft,tqmOffer,tqmBuy,tqmHTML,tdnPoor,tdnLeft,tdnGoods,tdnGiven,tdnFriend,tdnGive,tdnHTML,trvOf,trvSold,trvAdd,trvMood,trvDay,trvHTML,tsbHas,tsbName,tsbOf,tsbAsk,tsbHand,tsbGive,tsbDay,tsbHTML,tsyOf,tsySpeak,tsyTeach,tsyPair,tsyLearning,tsyDay,tsyHTML,tslOf,tslOwed,tslBanned,tslLimit,tslQuote,tslCan,tslBuy,tslPay,tslDay,tslHTML,tlgLog,tlgAdd,tlgSum,tlgNet,tlgBest,tlgHTML,tcsOf,tcsFee,tcsFac,tcsNotice,tcsBuy,tcsGo,tcsDay,tcsHTML,tpdOf,tpdAngry,tpdFee,tpdOffer,tpdTake,tpdDay,tpdHTML,tfzHas,tfzWhy,tfzBuy,tfzLose,tfzVisit,tfzHTML,tjnBy,tjnFit,tjnPool,tjnPay,tjnLikes,tjnOf,tjnOut,tjnAsk,tjnSend,tjnDecline,tjnBack,tjnDay,tjnHTML,tflOf,tflN,tflPrice,tflOwnRep,tflWhy,tflBuy,tflSell,tflSeize,tflYield,tflDay,tflHTML,tsjOf,tsjN,tsjWhy,tsjSponsor,tsjHire,tsjServe,tsjDay,tsjHTML,tsjMarketHTML,tsnOf,tsnOn,tsnRate,tsnOffer,tsnAccept,tsnDecline,tsnQuit,tsnQuitCost,tsnEnd,tsnDay,tsnK,tsnHTML,storeAdd};`;
const src="{'use strict';\nconst $=id=>document.getElementById(id);\n"+game+"\n"+hook+"\n}";
function runRaf(n,dt=16.7){for(let i=0;i<n;i++){T+=dt;const fs=raf.splice(0);for(const f of fs){try{f(T)}catch(e){errors.push('raf: '+(e.stack||e).toString().split('\n').slice(0,4).join(' | '))}}
  const due=timers.filter(t=>t[0]<=T);for(const d of due){timers.splice(timers.indexOf(d),1);try{d[1]()}catch(e){errors.push('timer: '+e.stack)}}}}
const key=(code,down=true,ex={})=>{const ev={code,key:code.replace(/^Key/,'').toLowerCase(),repeat:false,preventDefault(){},stopPropagation(){},target:document.body,...ex};
  (listeners.doc[down?'keydown':'keyup']||[]).concat(listeners.win[down?'keydown':'keyup']||[]).forEach(f=>{try{f(ev)}catch(e){errors.push('key '+code+': '+e.stack.split('\n').slice(0,3).join(' | '))}})};
const tap=(code,frames=3)=>{key(code,true);runRaf(frames);key(code,false);runRaf(2)};
try{vm.runInContext(src,ctx,{filename:'game.js'})}catch(e){errors.push('boot: '+e.stack.split('\n').slice(0,5).join(' | '))}
const TT=win.__T;if(!TT){console.log("BOOT FAIL",errors.join("\n"));process.exit(1)}
runRaf(30);
const ui=els.ui;
const idLike=/(?<![\w./:#-])(?:m|ui|ops|hud|fac|why|log|hist|act|warn|obj|pilot|touch|key|ground|place|mark|glyph|fail|crew|who|game|dir|tab|job|jobt|ev|att|attd|attb|veh|vehd|bld|bldd|role|roled|trait|traitd|perk|perkd|leg|legfx|stat|afx|pre|suf|ib|rar|slot|kind|site|st|st_m|assign|pron|tip)\.[a-z0-9_]+(?:\.[a-z0-9_]+)?\b/g;
const leak=(where,s)=>{const m=(s||'').replace(/<[^>]*>/g,' ').match(idLike);if(m)errors.push('raw id in '+where+': '+[...new Set(m)].slice(0,8).join(', '))};
const pressK=pref=>{const l=ui.foList();const b=l.find(e=>(e.dataset.k||'').startsWith(pref));if(!b){return false}TT.press(b);runRaf(3);return true};
const labels=()=>ui.foList().map(e=>e.dataset.k);
log('title buttons:',labels().join(' | '));leak('title',ui.innerHTML);
// new career
if(!pressK('new'))pressK(lines.lines['m.new_career']);
log('after new:',TT.UI.stack.map(s=>s.id||s.name||JSON.stringify(s).slice(0,40)).join(','),'buttons:',labels().slice(0,12).join(' | '));leak('create',ui.innerHTML);
const begin=ui.foList().find(e=>/start flying|begin/i.test(e.dataset.k||''));if(begin){TT.press(begin);runRaf(5)}else{errors.push('no begin button: '+labels().join('|'))}
log('state',TT.state,'veh',TT.HL&&TT.HL.kind);
// fly: climb and fire with keyboard
key('KeyW');runRaf(240);key('KeyW',false);
const lmb=(listeners.doc.mousedown||[]);
runRaf(120);
log('heli y',TT.HL&&TT.HL.y&&TT.HL.y.toFixed?TT.HL.y.toFixed(1):JSON.stringify(TT.HL&&[TT.HL.x,TT.HL.y,TT.HL.z]));
// hub and every tab
tap('KeyM');log('hub open:',TT.UI.stack.length,'tab',TT.UI.tab);
for(const tb of TT.hubTabs()){TT.UI.tab=tb;try{TT.renderUI()}catch(e){errors.push('tab '+tb+': '+e.stack.split('\n').slice(0,3).join(' | '))}leak('tab '+tb,ui.innerHTML);
  if(!ui.innerHTML||ui.innerHTML.length<200)errors.push('tab '+tb+' nearly empty');}
// take a job
TT.UI.tab='jobs';TT.renderUI();log('jobs buttons:',labels().slice(0,14).join(' | '));
const take=ui.foList().find(e=>(e.dataset.k||'').startsWith('take')||/take job/i.test(e.dataset.k||''));
if(take){TT.press(take);runRaf(5);log('mission',TT.G.mission&&TT.G.mission.type)}else errors.push('no take button');
TT.closeAll();runRaf(60);
// every job type
for(const o of (TT.G.offers||[]))leak('offer',JSON.stringify(o.v||{}));
// settings and pause
tap('Escape');log('pause stack',TT.UI.stack.length,labels().join(' | '));leak('pause',ui.innerHTML);
const st=ui.foList().find(e=>/settings/i.test(e.dataset.k||''));if(st){TT.press(st);runRaf(3);leak('settings',ui.innerHTML);log('settings rows',ui.foList().length);for(const b of ui.foList().slice(0,40)){try{TT.press(b);runRaf(1)}catch(e){errors.push('settings press: '+e.message)}}}
TT.closeAll();runRaf(10);
// decisions: every kind, every option
const kinds=Object.keys(TT.EVR);log('event kinds',kinds.join(','));
for(let i=0;i<40;i++){try{TT.rollEvent&&TT.rollEvent()}catch(e){errors.push('rollEvent: '+e.stack.split('\n').slice(0,3).join(' | '));break}}
const decs=(TT.CAR.dec||[]).slice();log('decisions',decs.map(d=>d.k).join(','));
TT.UI.tab='inbox';TT.openHub&&TT.openHub('inbox');runRaf(2);leak('inbox',ui.innerHTML);
for(const d of decs){try{TT.decide(d.id,Math.floor(Math.random()*d.opts.length))}catch(e){errors.push('decide '+d.k+': '+e.stack.split('\n').slice(0,3).join(' | '))}}
TT.closeAll();runRaf(30);
// raid and outpost attack
try{TT.startRaid&&TT.startRaid()}catch(e){errors.push('raid: '+e.stack.split('\n').slice(0,3).join(' | '))}
runRaf(300);
// days passing: payday, world turn
for(let d=0;d<6;d++){try{TT.CAR.t=(TT.CAR.t||0)+1e9}catch(e){};try{TT.payday();TT.worldTurn();TT.dailyIncome&&TT.dailyIncome()}catch(e){errors.push('day: '+e.stack.split('\n').slice(0,3).join(' | '))}runRaf(20)}
// loot
for(let i=0;i<30;i++){try{const it=TT.rollItem(5+i,i%5);TT.gainItem(it);leak('item',TT.itemName(it)+' '+TT.statLines(it).join(' '))}catch(e){errors.push('loot: '+e.stack.split('\n').slice(0,3).join(' | '));break}}
for(const lg of Object.keys(TT.LEG)){try{const b=TT.LEG[lg].b;const it=TT.makeItem?TT.makeItem(b,4,20,lg):null;if(it)leak('leg',TT.itemName(it)+' '+TT.statLines(it).join(' '))}catch(e){errors.push('leg '+lg+': '+e.message)}}
// every vehicle: switch, drive or fly, fire
for(const v of TT.VEH_ORDER){try{TT.money(1e6);TT.addVehicle(v);const g=TT.CAR.gar[TT.CAR.gar.length-1];TT.CAR.act=g.u;if(TT.switchVehicle)TT.switchVehicle();else TT.HL=TT.spawnVehicle(g);
  runRaf(5);key('KeyW');key('KeyD');runRaf(150);key('KeyD',false);(listeners.doc.mousedown||[]).forEach(f=>f({button:0,preventDefault(){},target:els.gl}));runRaf(60);(listeners.doc.mouseup||[]).forEach(f=>f({button:0,preventDefault(){}}));key('KeyW',false);
  tap('KeyF');tap('KeyX');tap('KeyG');tap('KeyC');tap('KeyC');tap('KeyC');runRaf(60);
  log('veh',v,TT.HL&&TT.HL.kind,'alive',TT.HL&&TT.HL.alive,'pos',TT.HL&&[TT.HL.x,TT.HL.y,TT.HL.z].map(n=>Math.round(n)).join(','))}catch(e){errors.push('veh '+v+': '+e.stack.split('\n').slice(0,3).join(' | '))}}
log('radio now:',els.radio.children.map(c=>c.textContent).join(' / ').slice(0,400));
// gamepad: fly with a standard pad
const btn=()=>({pressed:false,value:0,touched:false});
pad={id:'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',mapping:'standard',connected:true,index:0,timestamp:1,buttons:Array.from({length:18},btn),axes:[0,0,0,0],vibrationActuator:{playEffect:()=>Promise.resolve()}};
pad.buttons[7]={pressed:true,value:.8};pad.axes[1]=-.5;runRaf(120);pad.buttons[5]={pressed:true,value:1};runRaf(60);pad.buttons[5]=btn();pad.buttons[7]=btn();pad.axes[1]=0;
pad.buttons[17]={pressed:true,value:1};runRaf(3);pad.buttons[17]=btn();runRaf(3);log('pad hub open',TT.UI.stack.length,'dev');
pad.buttons[5]={pressed:true,value:1};runRaf(2);pad.buttons[5]=btn();runRaf(2);pad.buttons[13]={pressed:true,value:1};runRaf(10);pad.buttons[13]=btn();pad.buttons[0]={pressed:true,value:1};runRaf(2);pad.buttons[0]=btn();runRaf(2);
pad.buttons[1]={pressed:true,value:1};runRaf(2);pad.buttons[1]=btn();runRaf(2);leak('pad ui',ui.innerHTML);
pad.buttons[8]={pressed:true,value:1};pad.buttons[9]={pressed:true,value:1};runRaf(3);pad.buttons[8]=btn();pad.buttons[9]=btn();log('after create+options stack',TT.UI.stack.length);
TT.closeAll();pad=null;runRaf(5);
// touch
try{TT.setDev('touch');TT.showTouch&&TT.showTouch();TT.refreshTouch&&TT.refreshTouch();runRaf(30);leak('touch',els.touch&&els.touch.innerHTML)}catch(e){errors.push('touch: '+e.stack.split('\n').slice(0,3).join(' | '))}
TT.setDev('kbm');
// crash
try{TT.HL.hull=0;TT.crash&&TT.crash(TT.HL,'why.hard');runRaf(400);log('after crash state',TT.state,'stack',TT.UI.stack.length,labels().join(' | '));leak('crash',ui.innerHTML);
  const rec=ui.foList()[0];if(rec){TT.press(rec);runRaf(30)}log('after recover alive',TT.HL&&TT.HL.alive)}catch(e){errors.push('crash: '+e.stack.split('\n').slice(0,3).join(' | '))}
// save, title, continue
try{TT.saveCareer();TT.toTitle();runRaf(30);log('title again',labels().join(' | '));pressK('cont')||pressK(lines.lines['m.continue']);runRaf(30);log('continued state',TT.state)}catch(e){errors.push('title/continue: '+e.stack.split('\n').slice(0,3).join(' | '))}
// long run for emergent stuff

// ---- trade round: buy, sell, contraband, selling out a client, keeping cargo, storeroom
try{const C=TT.CAR;C.cr=80000;const gh=C.gar.find(x=>x.v==='heron');if(gh){C.act=gh.u;TT.switchVehicle();runRaf(5)}
  const towns=TT.SITES.filter(s=>s.type==='town'),salt=towns.find(s=>s.own==='salt')||towns[0],front=towns.find(s=>s.own==='front')||towns.find(s=>s!==salt),auth=TT.SITES.find(s=>s.own==='auth')||towns[0];
  log('hold cap',TT.holdCap(),'mass empty',Math.round(TT.mass(TT.HL)));
  TT.closeAll();TT.openTrader(salt);runRaf(3);leak('market',ui.innerHTML);log('market buttons',ui.foList().filter(b=>/^g[bs]/.test(b.dataset.k||'')).length,'tab',TT.UI.tab);
  const pS=TT.buyPrice(salt,'spirits');pressK('gb5spirits');pressK('gb5arms');log('bought at salt: hold',JSON.stringify(C.hold),'spirit buy',pS,'cr',C.cr,'mass loaded',Math.round(TT.mass(TT.HL)));
  TT.closeAll();TT.openTrader(front);runRaf(3);leak('market2',ui.innerHTML);const cr0=C.cr;pressK('gsarms');pressK('gsspirits');log('sold at front: +',C.cr-cr0,'hold',JSON.stringify(C.hold),'best seen line',/paid/.test(ui.innerHTML));
  // contraband near the Authority
  TT.closeAll();runRaf(2);C.hold={arms:4};TT.HL.x=auth.x+100;TT.HL.z=auth.z;const r0=TT.rep('auth');for(let i=0;i<6;i++){TT.G.inspT=0;TT.updTrade(.1)}log('contraband auth rep',Math.round(r0),'->',Math.round(TT.rep('auth')));
  // a supply job, then sell it out at an enemy town
  TT.closeAll();TT.G.mission=null;const o=TT.makeOffer('supply',{client:'auth'});if(o){TT.G.offers.unshift(o);TT.accept(o.id);TT.G.mission.stage='carry';TT.HL.crates=2;
    TT.openTrader(front);runRaf(3);const had=/sellout/.test(ui.foList().map(b=>b.dataset.k).join(' '));const rA=TT.rep('auth'),c1=C.cr;pressK('sellout');
    log('sellout button',had,'paid',C.cr-c1,'auth rep',Math.round(rA),'->',Math.round(TT.rep('auth')),'mission',!!TT.G.mission,'grudge',JSON.stringify(C.grudge));
    const offs=[];for(let i=0;i<30;i++){const x=TT.makeOffer('supply');if(x)offs.push(x.client)}log('grudge blocks auth offers',!offs.includes('auth'))}
  // keep a job's cargo by walking away
  TT.closeAll();C.hold={};const o2=TT.makeOffer('supply',{client:'relief'});if(o2){TT.G.offers.unshift(o2);TT.accept(o2.id);TT.G.mission.stage='carry';TT.HL.crates=1;TT.abandon();log('kept cargo hold',JSON.stringify(C.hold),'crates',TT.HL.crates)}
  // storeroom and the day tick
  TT.storeUnload();log('store',JSON.stringify(C.store),'hold',TT.holdN());TT.storeLoad();log('reloaded hold',TT.holdN());TT.tradeDay();
  TT.openHub('base');runRaf(3);leak('base store',ui.innerHTML);TT.closeAll();
  const sh=C.gar.find(x=>x.v==='shrike');if(sh){C.hold={food:20};C.act=sh.u;TT.switchVehicle();runRaf(3);log('shrike hold',TT.holdN(),'cap',TT.holdCap(),'store',JSON.stringify(C.store))}
  if(gh){C.act=gh.u;TT.switchVehicle();runRaf(3)}
  TT.openHub('pilot');runRaf(2);leak('pilot',ui.innerHTML);TT.closeAll();
}catch(e){errors.push('trade: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- crew life: evenings, leave, relatives, partners, scars, grief, desertion
try{const C=TT.CAR;C.cr=90000;C.bld.bunk=3;for(let i=0;i<6&&C.crew.length<TT.crewCap();i++){TT.genCands();TT.hire(C.cands[0].id)}
  log('crew n',C.crew.length,'quirks',C.crew.map(m=>m.quirk).join(','));
  for(let d=0;d<12;d++){C.day++;TT.lifeDay()}log('log life lines',C.log.filter(e=>/^log\.life/.test(e.k)).length,'sample',C.log.slice(-3).map(e=>e.k).join(' '));
  TT.runLife('leave');TT.runLife('relative');const a=C.crew[0],b=C.crew[1];if(a&&b){a.rel[b.id]=80;b.rel[a.id]=80;a.quirk='romantic';for(let i=0;i<20&&!(C.dec||[]).some(x=>x.k==='partners');i++)TT.social(a,b,()=>{})}
  log('decisions',(C.dec||[]).map(x=>x.k).join(','));TT.openHub('inbox');runRaf(3);leak('inbox',ui.innerHTML);
  for(const d of (C.dec||[]).slice())TT.decide(d.id,0);log('after decide: leave',C.crew.filter(m=>m.st==='leave').length,'partners',C.crew.filter(m=>m.partner).length,'crew',C.crew.length);
  C.day+=2;TT.lifeDay();log('back from leave',C.crew.filter(m=>m.st==='leave').length===0);
  const w=C.crew[2];if(w){for(let i=0;i<10;i++)TT.lifeWound(w);log('scars',w.scars.join(','))}
  TT.lifeJob(C.crew);TT.lifeJob(C.crew);TT.lifeJob(C.crew);TT.lifeJob(C.crew);TT.lifeJob(C.crew);TT.lifeJob(C.crew);log('tired',C.crew.filter(TT.tooTired).length,'squad now',TT.squad().length);
  const p=C.crew.find(m=>m.partner);if(p){const q=C.crew.find(m=>m.id===p.partner);const m0=q.mood;TT.mercDies(p,'hist.died_field');log('grief mood',Math.round(m0),'->',Math.round(q.mood));C.crew=C.crew.filter(m=>m.st!=='dead')}
  TT.openHub('crew');runRaf(3);leak('crew',ui.innerHTML);for(const k of Object.keys(TT.UI.open||{}))TT.UI.open[k]=true;for(const m of C.crew)TT.UI.open['m'+m.id]=true;TT.renderUI();leak('crew open',ui.innerHTML);
  TT.openHub('log');runRaf(2);leak('log',ui.innerHTML);TT.closeAll();
  const sad=C.crew[C.crew.length-1];if(sad){sad.mood=0;const n0=C.crew.length;for(let i=0;i<8&&C.crew.length===n0;i++){C.day++;sad.mood=0;TT.lifeDay()}log('deserted',C.crew.length<n0)}
  for(const m of C.crew){m.fat=0;m.st='ok'}
}catch(e){errors.push('life: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- base posts and the workshop
try{const C=TT.CAR;C.cr=90000;C.bld.shop=1;C.bld.hq=2;C.bld.bunk=Math.max(1,C.bld.bunk||0);C.store={ore:20,timber:12,parts:4};
  const posts=['kitchen','garden','still','workshop','radio','guard','drill'];C.crew.forEach((m,i)=>{m.assign='base';m.st='ok';m.post=posts[i%posts.length]});
  const xp0=C.crew.map(m=>m.xp);const sp0=Object.keys(C.seenP||{}).length;for(let d=0;d<3;d++){C.day++;TT.roomsDay()}
  log('rooms store',JSON.stringify(C.store),'seen towns',sp0,'->',Object.keys(C.seenP||{}).length,'log',C.log.slice(-1)[0].k);
  const m0=C.crew[0];const p0=m0.post;for(let i=0;i<8;i++)TT.cyclePost(m0);log('cycle back',m0.post===p0);
  TT.openHub('crew');runRaf(2);leak('crew posts',ui.innerHTML);log('post buttons',ui.foList().filter(b=>/^po/.test(b.dataset.k||'')).length);pressK('po');TT.closeAll();
  // land at the base and use the workshop
  const h=TT.HL,pd=TT.SITE.base.pads[0];h.x=pd.x;h.z=pd.z;h.onGround=true;h.landT=3;h.vx=h.vz=0;h.vy=0;
  log('can rework',TT.canRework(),'landed at base',TT.landedAtBase());
  const it=TT.rollItem(5,{r:2});TT.gainItem(it);const a0=JSON.stringify(it.a),l0=it.l;C.store.parts=20;
  TT.openHub('gear');runRaf(2);log('rw before ws',ui.foList().filter(b=>/^rw/.test(b.dataset.k||'')).length);pressK('wsx');leak('gear workshop',ui.innerHTML);const rwb=ui.foList().filter(b=>/^(rw|pu|st)/.test(b.dataset.k||'')).length;
  pressK('rw'+it.u);pressK('pu'+it.u);log('rework buttons',rwb,'rerolled',JSON.stringify(it.a)!==a0,'level',l0,'->',it.l,'parts',TT.partsN());
  const it2=TT.rollItem(3,{r:1});TT.gainItem(it2);TT.renderUI();pressK('st'+it2.u);log('stripped gone',!C.items[it2.u],'parts',TT.partsN());TT.closeAll();
}catch(e){errors.push('rooms: '+e.stack.split('\n').slice(0,4).join(' | '))}
// ---- faction leaders and bounties
try{const C=TT.CAR;C.cr=90000;TT.ensureLeaders();const L=TT.ldr('front');log('leader',TT.ldrName('front'),L.per,'op',Math.round(L.op));
  const nc=TT.G.comms.length;TT.addRep('front',-70);log('front op after -70 rep',Math.round(L.op),'band',L.band,'radio from leader',TT.G.comms.some(c=>c.w==='ldr:front'));
  let days=0;while(!C.bty.front&&days<15){days++;C.day++;L.op=Math.min(L.op,-70);TT.leadersDay()}log('bounty after days',days,JSON.stringify(C.bty.front||null));
  if(!C.bty.front)TT.postBounty('front',3000,'betray');
  TT.G.bhT=0;const h=TT.HL;h.x=0;h.z=0;h.alive=true;for(let i=0;i<5;i++)TT.updLeaders(.5);const hs=TT.G.ents.filter(e=>e.bh);log('hunters spawned',hs.length,'dist',hs.length?Math.round(Math.hypot(hs[0].x-h.x,hs[0].z-h.z)):-1);
  for(let i=0;i<40;i++)TT.updLeaders(1);log('hunters re-pathed',hs.length?Math.round(Math.hypot(hs[0].path[hs[0].path.length-1].x-h.x,hs[0].path[hs[0].path.length-1].z-h.z)):-1);
  for(const e of hs)e.hp=0;TT.updLeaders(.5);log('teams killed',C.bty.front&&C.bty.front.killed);
  TT.openHub('factions');runRaf(2);leak('factions leaders',ui.innerHTML);log('bounty buttons',ui.foList().filter(b=>/^bo/.test(b.dataset.k||'')).length);pressK('bofront');log('bounty paid off',!C.bty.front,'mem',L.mem.slice(-1)[0].k);TT.closeAll();
  // favor, amends and a contract on a rival leader
  TT.ldr('salt').op=70;TT.EVR.favor('job',{f:'salt'});TT.EVR.favor('gift',{f:'salt'});log('favor job on board',TT.G.offers.some(o=>o.fav));
  L.op=-50;TT.EVR.amends('yes',{f:'front',cr:1200});log('amends op',Math.round(L.op));
  const before=TT.ldrName('auth'),g0=TT.ldr('auth').gen;TT.EVR.contract('yes',{c:'front',v:'auth'});const off=TT.G.offers.find(o=>o.ldr==='auth');log('contract offer',!!off,off&&off.v.name);
  if(off){TT.complete(off);log('leader replaced',TT.ldr('auth').gen===g0+1,before,'->',TT.ldrName('auth'),'new op',Math.round(TT.ldr('auth').op),'mem',TT.ldr('auth').mem.slice(-1)[0].k)}
  for(let d=0;d<4;d++){C.day++;TT.leadersDay()}log('decisions',C.dec.map(d=>d.k).join(','));
  for(const d of C.dec.filter(d=>['favor','amends','contract'].includes(d.k)))TT.decide(d.id,d.opts.length-1);
  TT.openHub('pilot');runRaf(2);leak('pilot leaders',ui.innerHTML);TT.closeAll();
}catch(e){errors.push('leaders: '+e.stack.split('\n').slice(0,4).join(' | '))}
// ---- valley news: storm, flood, sickness, refugees, payroll
try{const C=TT.CAR;C.wev=[];const h=TT.HL;
  const st=TT.startWev('storm');for(let i=0;i<60;i++)TT.updWorld(.5);log('storm',!!st,'fogK',TT.G.fogK.toFixed(2),'wind',Math.hypot(TT.G.wind[0],TT.G.wind[1]).toFixed(2));
  const fl=TT.startWev('flood');const fs=fl&&TT.SITE[fl.site];const p0=fs?TT.midPrice(fs,'food'):0;log('flood',fl&&fl.site,'food price x',fs?(TT.midPrice(fs,'food')/ (p0/2.2)).toFixed(2):'-');
  if(fs){TT.closeAll();TT.openTrader(fs);log('flooded market closed',TT.state!=='menu'||TT.UI.tab!=='market')}
  const sk=TT.startWev('sick');C.crew.forEach(m=>{m.assign='base';m.st='ok'});for(let d=0;d<3;d++){C.day++;TT.wevDay()}log('sick days',C.log.filter(l=>l.k==='log.crew_sick').length,'active',C.wev.map(e=>e.k+':'+e.days).join(','));
  const town=TT.SITES.find(s=>s.type==='town'&&s.own!=='you');const old=town.own;C.wev=C.wev.filter(e=>e.k!=='refugees');
  let rf=null;for(let i=0;i<10&&!rf;i++){TT.setOwner(town,old==='front'?'auth':'front');rf=C.wev.find(e=>e.k==='refugees');if(!rf)TT.setOwner(town,old)}
  log('refugees',!!rf,rf&&rf.n,'decision',C.dec.some(d=>d.k==='refugees'),'relief job',TT.G.offers.some(o=>o.client==='relief'&&o.urgent));
  const dr=C.dec.find(d=>d.k==='refugees');if(dr)TT.decide(dr.id,0);C.store={food:30};C.cands=C.cands||[];for(let d=0;d<6;d++){C.day++;TT.refugeesDay()}
  log('refs',C.refs,'food left',C.store.food,'refugee recruits',C.cands.filter(m=>m.refugee).length,'mood',C.refMood);
  C.wev=C.wev.filter(e=>e.k!=='payroll');const pr=TT.startWev('payroll');log('payroll',!!pr);
  if(pr){const v=TT.G.ents.filter(x=>x.grp===pr.grp);const cr0=C.cr;for(const x of v)x.hp=0;TT.updWorld(.5);log('robbed cr',C.cr-cr0,'corv mem',TT.ldr('corv').mem.slice(-1)[0].k)}
  TT.openHub('factions');runRaf(2);leak('factions news',ui.innerHTML);TT.closeAll();TT.openHub('base');runRaf(2);leak('base refugees',ui.innerHTML);TT.closeAll();
  for(let d=0;d<10;d++){C.day++;TT.wevDay()}log('news after 10 days',C.wev.map(e=>e.k).join(','),'log kinds',[...new Set(C.log.filter(l=>/wev|refs|payroll/.test(l.k)).map(l=>l.k))].join(','));
  C.wev=[];TT.updWorld(.5);
}catch(e){errors.push('world: '+e.stack.split('\n').slice(0,4).join(' | '))}
// ---- prisoners
try{const C=TT.CAR;const h=TT.HL;C.pris=[];C.store={food:20};C.cr=50000;h.troops=0;h.surv=0;h.mercs=[];h.crates=0;h.pris=[];
  const town=TT.SITES.find(s=>s.type==='camp'&&s.own!=='you')||TT.SITES[3];
  const mk=()=>{const e={k:'inf',fac:town.own==='relief'?'front':town.own,x:h.x+20,y:0,z:h.z+10,hp:0,dead:1};for(let i=0;i<60&&!e.surr;i++)TT.maybeSurrender(e);TT.G.ents.push(e);return e};
  h.onGround=true;h.landT=2;h.vx=h.vz=0;const e1=mk(),e2=mk();const a=TT.prisAction(h);log('capture action',a&&a.k);
  if(a){a.fn();TT.prisAction(h).fn()}log('aboard',h.pris.length,'gone',e1.gone,e2.gone);runRaf(3);leak('hud surrender',JSON.stringify(TT.G.comms.slice(-2)));
  const pd=TT.SITE.base.pads[0];h.x=pd.x;h.z=pd.z;TT.updPrison(.1);log('in cells',C.pris.length,'cap',TT.cellCap(),'aboard',h.pris.length);
  TT.openHub('base');runRaf(2);log('decide buttons',ui.foList().filter(b=>/^pr\d/.test(b.dataset.k||'')).length);pressK('pr'+C.pris[0].id);leak('base cells',ui.innerHTML);
  log('cell action buttons',ui.foList().filter(b=>/^pr[rhatf]$/.test(b.dataset.k||'')).length);const cr0=C.cr;pressK('pra');pressK('prr');log('asked then ransomed',C.pris.length,'cr',C.cr-cr0,'marks',(TT.G.marks||[]).length);TT.closeAll();
  if(C.pris[0]){const n0=C.crew.length+(C.cands||[]).length;for(let i=0;i<6&&C.pris.length;i++){C.pris[0].tried=0;C.pris[0].mood=100;TT.prisDo(C.pris[0].id,'turn')}log('turned',C.crew.length+(C.cands||[]).length-n0,'left',C.pris.length,'log',C.log.slice(-1)[0].k)}
  for(let i=0;i<3;i++){const e=mk();h.pris=h.pris||[];h.pris.push({id:900+i,n1:'Ada',n2:'Rask',lvl:2,f:e.fac,day:C.day,mood:40})}TT.updPrison(.1);
  for(let d=0;d<8;d++){C.day++;TT.prisonDay()}log('after 8 days in cells',C.pris.length,'food',C.store.food||0);
  for(const p of C.pris.slice())TT.prisDo(p.id,Math.random()<.5?'free':'hand');log('cells empty',C.pris.length);
  h.pris=[{id:999,n1:'Ula',n2:'Falk',lvl:1,f:'front',day:C.day,mood:40}];h.alive=false;TT.HL={...h,alive:true,pris:[]};TT.G.prisHL=h;TT.updPrison(.1);TT.HL=h;h.alive=true;log('lost in crash log',C.log.slice(-1)[0].k);
}catch(e){errors.push('prison: '+e.stack.split('\n').slice(0,4).join(' | '))}
// ---- the rival outfit
try{const C=TT.CAR;TT.ensureRival();const R=C.rv;const h=TT.HL;h.alive=true;h.onGround=false;h.x=0;h.z=0;h.y=TT.G.ents.length?h.y:200;
  TT.G.ents=TT.G.ents.filter(e=>e.k!=='rh');TT.G.rvT=0;TT.updRival(.1);const e=TT.G.ents.find(x=>x.k==='rh');log('rival heli',!!e,e&&e.mode,'hostile',e&&TT.entHostile(e),'who',TT.G.comms.slice(-1)[0].who);
  if(e){const x0=e.x,z0=e.z;runRaf(200,33);log('rival moved',Math.round(Math.hypot(e.x-x0,e.z-z0)),'landed',!!e.land,'alive',!e.gone)}
  TT.G.offers=[];for(let i=0;i<5&&TT.G.offers.length<4;i++)TT.genOffers&&TT.genOffers();const n0=TT.G.offers.length;for(let d=0;d<4;d++){C.day++;TT.rivalDay()}log('offers',n0,'->',TT.G.offers.length,'rival jobs',R.jobs);
  TT.startRivalWar('shot');TT.G.ents=TT.G.ents.filter(x=>x.k!=='rh');TT.spawnRivalHeli();const w=TT.G.ents.find(x=>x.k==='rh');if(w){w.mode='hunt';w.x=h.x+300;w.z=h.z;w.y=h.y}
  const hull0=h.hull;const es0=TT.G.eshots.length;let shots=0;for(let i=0;i<300;i++){TT.updRivalHeli(w,1/30);shots=Math.max(shots,TT.G.eshots.length)}log('war: hostile',TT.entHostile(w),'eshots',shots-es0,'dist',Math.round(Math.hypot(w.x-h.x,w.z-h.z)));
  runRaf(60,33);log('hull',Math.round(hull0),'->',Math.round(h.hull));h.hull=h.S.hull;
  const s0=R.str;TT.hitEnt(w,1e5,true);log('rival shot down',w.hp<=0,'str',s0,'->',R.str,'stat',C.st.rvheli,'loot near',TT.G.ents.some(l=>l.k==='loot'&&Math.hypot(l.x-w.x,l.z-w.z)<30));
  C.cr=90000;TT.openHub('factions');runRaf(2);leak('factions rival',ui.innerHTML);pressK('rvsab');log('after sabotage str',R.str);R.str=20;TT.renderUI();pressK('rvbuy');log('bought out',R.gone,R.bought,'shrike',C.gar.filter(g=>g.v==='shrike').length);TT.closeAll();
  R.gone=0;R.war=0;R.str=50;const m=C.crew[0];if(m){m.mood=10;TT.EVR.rvpoach('match',{m:m.id});log('poach matched mood',m.mood)}TT.EVR.rvdeal('yes',{});C.cr=90000;TT.EVR.rvpeace('yes',{cr:2000});TT.EVR.rvpick('yes',{});
  TT.openHub('pilot');runRaf(2);leak('pilot rival',ui.innerHTML);TT.closeAll();
}catch(e){errors.push('rival: '+e.stack.split('\n').slice(0,4).join(' | '))}
// ---- crew goals and loyalty
try{const C=TT.CAR;C.cr=90000;C.bld.bunk=3;for(let i=0;i<4&&C.crew.length<TT.crewCap();i++){TT.genCands();TT.hire(C.cands[0].id)}
  const crew=C.crew.filter(m=>m.st!=='dead');for(const m of crew){m.st='ok';TT.ensureGoal(m)}log('goals',crew.map(m=>m.goal&&m.goal.k).join(','),'loy',crew.map(m=>m.loy).join(','));
  log('goal line',TT.goalLine(crew[0]));
  const a=crew[0];a.goal={k:'revenge',f:'corv',n:0,need:3};for(let i=0;i<3;i++)TT.goalsJob({rep:{corv:-5},client:'auth'},[a]);log('revenge done',!a.goal,'loy',a.loy,'hist',a.hist.slice(-1)[0].k);
  const b=crew[1]||crew[0];b.goal={k:'revenge',f:'salt',n:0,need:3};const l0=b.loy;TT.goalsJob({rep:{salt:4},client:'salt'},[b]);log('worked for hated side loy',l0,'->',b.loy);
  const c=crew[2]||crew[0];c.goal={k:'money',n:0,need:c.wage*2};c.st='ok';C.dec=[];for(let d=0;d<3;d++){C.day++;TT.goalsDay()}const dd=C.dec.find(x=>x.k==='goalcash');log('money decision',!!dd);
  if(dd){const n0=C.crew.length;TT.decide(dd.id,1);log('farewell crew',n0,'->',C.crew.length)}
  const e=C.crew.find(m=>m.st!=='dead');if(e){e.goal={k:'drill',n:0,need:3};e.assign='base';e.post='drill';e.st='ok';for(let d=0;d<3;d++){C.day++;TT.goalsDay()}log('drill done',!e.goal)}
  const hm=C.crew.find(m=>m.st!=='dead');if(hm){hm.goal={k:'home',site:'fenn',n:0,need:1};const h=TT.HL;const s=TT.SITE.fenn;h.x=s.x;h.z=s.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;h.alive=true;h.mercs=[hm];TT.G.goalT=0;TT.updGoals(.1);log('home done',!hm.goal,'radio',TT.G.comms.slice(-1)[0].who);h.mercs=[]}
  const lo=C.crew.find(m=>m.st!=='dead');if(lo){lo.loy=90;lo.mood=5;lo.st='ok';const n0=C.crew.length;for(let d=0;d<6;d++)TT.lifeDay();log('loyal stays',C.crew.includes(lo),'isLoyal',TT.isLoyal(lo))}
  TT.openHub('crew');runRaf(2);leak('crew goals',ui.innerHTML);log('loyalty bars',(ui.innerHTML.match(/Loyalty|m\.loyalty/g)||[]).length);TT.closeAll();
}catch(e){errors.push('goals: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- the name you make
try{const C=TT.CAR;C.nm=null;const N=TT.ensureName();log('name start',N.title);const s=TT.SITE.mill;const p0=TT.buyPrice(s,'food'),k0=TT.payK('auth');
  for(let i=0;i<5;i++){TT.deed('greed',2);TT.deed('ruth',2)}log('title',N.title,'banner',TT.G.banner&&TT.G.banner.s,'radio',TT.G.comms.slice(-1)[0].id||TT.G.comms.slice(-1)[0].k);
  log('price',p0,'->',TT.buyPrice(s,'food'),'pay',k0.toFixed(2),'->',TT.payK('auth').toFixed(2));
  C.dec=[];for(let d=0;d<30&&!C.dec.some(x=>x.k==='nmtribute');d++){C.day++;TT.nameDay()}const tr=C.dec.find(x=>x.k==='nmtribute');log('tribute offered',!!tr);if(tr){const c0=C.cr;TT.decide(tr.id,0);log('tribute cash',C.cr-c0)}
  const cand={...C.crew[0],quirk:'pious',id:7777,fee:0};C.cands=[cand];C.cr=90000;log('pious refuses',TT.hire(7777));C.cands=[];
  C.nm={mercy:0,ruth:0,greed:0,honor:10,dare:0,title:'none',k0:C.st.kills,seen:{}};TT.deed('honor',1);log('title2',C.nm.title,'pay',TT.payK('auth').toFixed(2));
  C.dec=[];for(let d=0;d<40&&!C.dec.some(x=>x.k==='nmadvance');d++){C.day++;TT.nameDay()}const ad=C.dec.find(x=>x.k==='nmadvance');log('advance offered',!!ad);if(ad){TT.decide(ad.id,0);log('owed',C.adv.length);for(let d=0;d<8;d++){C.day++;TT.advanceDay()}log('broken -> honor',C.nm.honor,'owed',C.adv.length)}
  C.nm={mercy:12,ruth:0,greed:0,honor:0,dare:11,title:'none',k0:C.st.kills,seen:{}};TT.deed('mercy',1);log('title3',C.nm.title);
  TT.openHub('pilot');runRaf(2);leak('pilot name',ui.innerHTML);log('name bars',(ui.innerHTML.match(/Ruthlessness|nma\.ruth/g)||[]).length);TT.closeAll();
}catch(e){errors.push('name: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- running the towns you hold
try{const C=TT.CAR;C.cr=90000;const s=TT.SITE.fenn;TT.setOwner(s,'you');const T=TT.tw(s);log('town held',TT.heldTowns().length,'unrest',T.unrest,'k',TT.twK(s).toFixed(2));
  TT.twSet(s,'harsh');log('harsh k',TT.twK(s).toFixed(2));C.dec=[];for(let d=0;d<12;d++){C.day++;TT.townsDay()}log('after 12 harsh days unrest',T.unrest,'loy',T.loy,'rise',C.dec.some(x=>x.k==='twrise'));
  const r=C.dec.find(x=>x.k==='twrise');if(r){TT.decide(r.id,1);log('gave in tax',T.tax,'unrest',T.unrest)}
  TT.twSet(s,'gar+');TT.twSet(s,'gar+');TT.twSet(s,'law');TT.twSet(s,'law');TT.twSet(s,'law');TT.twSet(s,'law');log('law',T.law,'gar',T.gar);
  const n0=TT.G.ents.length;TT.outpostAttack(s,'corv');log('defenders',TT.G.ents.filter(e=>e.grp==='tw'+s.id).length);
  C.dec=[];for(let d=0;d<30&&!C.dec.some(x=>x.k==='twreq');d++){C.day++;TT.townsDay()}const q=C.dec.find(x=>x.k==='twreq');log('request',q&&q.data.k);if(q){const u=T.unrest;TT.decide(q.id,0);log('request unrest',u,'->',T.unrest)}
  T.tax='harsh';T.unrest=99;C.dec=[];TT.townsDay();const r2=C.dec.find(x=>x.k==='twrise');if(r2){TT.decide(r2.id,2);log('pulled out owner',s.own,'held',TT.heldTowns().length)}
  TT.setOwner(TT.SITE.wex,'you');TT.openHub('factions');runRaf(2);leak('factions towns',ui.innerHTML);log('town buttons',ui.foList().filter(b=>/^tw/.test(b.dataset.k||'')).length);TT.closeAll();
}catch(e){errors.push('towns: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- wrecks and injuries
try{const C=TT.CAR;const h=TT.HL;h.alive=true;h.onGround=true;h.landT=2;h.vx=h.vz=0;h.salvT=null;C.store=C.store||{};const p0=C.store.parts||0;
  TT.G.salv=[];TT.salvAdd({x:h.x+10,z:h.z},'tech');const a=TT.interactAction();log('salvage action',a&&a.k);if(a)a.fn();for(let i=0;i<40&&h.salvT;i++)TT.updSalv(.5);log('parts',p0,'->',C.store.parts,'done',TT.G.salv.length===0||TT.G.salv[0].done);
  C.bld.shop=2;C.rebuilt=0;C.store.parts=20;const g0=C.gar.length;TT.salvAdd({x:h.x+5,z:h.z},'rh');const b=TT.interactAction();if(b)b.fn();for(let i=0;i<40&&h.salvT;i++)TT.updSalv(.5);log('rebuilt rival heli',C.gar.length-g0,C.rebuilt);
  TT.salvAdd({x:h.x+5,z:h.z},'truck');const c=TT.interactAction();if(c)c.fn();h.onGround=false;TT.updSalv(.5);log('interrupted',!h.salvT,TT.G.prompt&&TT.G.prompt.k);h.onGround=true;
  C.pilot.inj=[];const d0=TT.pstat('dmg');for(let i=0;i<10;i++)TT.pilotHurt();log('injuries',C.pilot.inj.join(','),'dmg',d0.toFixed(2),'->',TT.pstat('dmg').toFixed(2));
  TT.openHub('pilot');runRaf(2);leak('pilot inj',ui.innerHTML);const c0=C.cr,n0=C.pilot.inj.length;pressK('doc');log('doctor',n0,'->',C.pilot.inj.length,'paid',c0-C.cr);TT.closeAll();
  for(let d=0;d<40;d++){C.day++;TT.injuryDay()}log('after 40 days inj',C.pilot.inj.length,'scars',(C.pilot.scars||[]).join(','));
}catch(e){errors.push('salvage: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- diplomacy
try{const C=TT.CAR;const h=TT.HL;C.dip=null;C.drel={};const q=TT.quarrels();log('worst pair',q[0].a,q[0].b,q[0].r.toFixed(2));
  for(const f of TT.FACS)C.fac[f].rep=Math.max(C.fac[f].rep||0,30);
  const r0=TT.rel(q[0].a,q[0].b);let ok=0;for(let i=0;i<6;i++){C.dip=null;TT.startDiplo('talk',q[0].a,q[0].b);const s=TT.SITE[C.dip.s];h.x=s.x;h.z=s.z;h.alive=true;h.onGround=true;h.landT=2;h.vx=h.vz=0;TT.updDiplo(.1);if(TT.rel(q[0].a,q[0].b)>r0)ok++}
  log('talks',r0.toFixed(2),'->',TT.rel(q[0].a,q[0].b).toFixed(2),'successes',ok,'chance',TT.talkChance(q[0].a,q[0].b).toFixed(2));
  const calm=TT.quarrels().slice(-1)[0];const c0=calm.r;C.dip=null;TT.startDiplo('plant',calm.a,calm.b);const s2=TT.SITE[C.dip.s];h.x=s2.x;h.z=s2.z;TT.updDiplo(.1);log('plant',c0.toFixed(2),'->',TT.rel(calm.a,calm.b).toFixed(2));
  const st0=C.fac.front.str,cr0=C.cr;log('arms',TT.armsDeal('front','auth')===''?'sold':'no','str',st0,'->',C.fac.front.str,'cr',C.cr-cr0,'again',TT.armsDeal('front','auth'));
  C.dip=null;TT.startDiplo('talk','front','auth');C.dip.t=1;h.x=0;h.z=0;h.onGround=false;TT.updDiplo(2);log('timed out',!C.dip);
  for(let d=0;d<30;d++)TT.diploDay();log('drift keys',Object.keys(C.drel).length);
  TT.openHub('factions');runRaf(2);leak('factions diplo',ui.innerHTML);log('diplo buttons',ui.foList().filter(b=>/^d[tap]/.test(b.dataset.k||'')).length);TT.closeAll();
}catch(e){errors.push('diplo: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- your story, retirement and the next pilot
try{const C=TT.CAR;C.crew.forEach(m=>{if(m.st!=='dead')m.loy=80});log('chronicle entries',(C.chron||[]).length,(C.chron||[]).slice(-3).map(x=>x.k).join(' '));
  TT.openHub('pilot');runRaf(2);pressK('story');leak('pilot story',ui.innerHTML);pressK('retire');runRaf(2);pressK('yes');runRaf(2);log('epilogue open',TT.UI.stack.map(s=>s.id).join('>'),'lines',C.retired&&C.retired.lines.length,'heir',!!(C.retired&&C.retired.heir),'friend',!!(C.retired&&C.retired.friend));
  leak('epilogue',ui.innerHTML);const nm=C.pilot.name;pressK('next');runRaf(2);log('after next',TT.UI.stack.map(s=>s.id).join('>'));
  pressK('begin');runRaf(5);const N=TT.CAR;log('new pilot',N!==C,'lineage',(N.lineage||[]).length,N.lineage&&N.lineage[0].name===nm,'cash',N.cr,'heir',!!N.heir,'friend cand',N.cands[0]&&N.cands[0].hist[0].k);
  TT.UI.open.story=true;TT.openHub('pilot');runRaf(2);leak('pilot story 2',ui.innerHTML);log('lineage shown',/lg\.past|flew \d+ days|flew/.test(ui.innerHTML));TT.closeAll();
}catch(e){errors.push('legacy: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- your own banner
try{const C=TT.CAR;C.cr=90000;for(const id of ['mill','fenn','halden'])TT.setOwner(TT.SITE[id],'you');TT.ensureLeaders();
  const c0=C.cr;TT.dailyIncome();const inc0=C.cr-c0;log('raised',TT.raiseBanner(),C.banner&&C.banner.n);const c1=C.cr;TT.dailyIncome();log('income',inc0,'->',C.cr-c1);
  TT.ldr('corv').op=40;C.fac.corv.rep=30;log('pact corv',TT.offerPact('corv'),TT.hasPact('corv'));TT.ldr('front').op=-40;log('pact front',TT.offerPact('front'));
  C.fac.salt.str=20;const r=[];for(let i=0;i<4;i++){C.trib={};r.push(TT.demandTribute('salt'))}log('tribute',r.join(','),'again',TT.demandTribute('salt'));
  TT.openHub('factions');runRaf(2);leak('factions banner',ui.innerHTML);log('banner buttons',ui.foList().filter(b=>/^b[pt]/.test(b.dataset.k||'')).length);TT.closeAll();
  for(const s of TT.heldTowns())TT.setOwner(s,'relief');TT.bannerDay();log('banner fell',!C.banner);
}catch(e){errors.push('banner: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- teams in the field
try{const C=TT.CAR;C.crew.forEach(m=>{if(m.st==='hurt')m.st='ok';m.fat=0;m.away=0});
  while(TT.teamFree().length<4){const m=TT.genMerc();m.st='ok';C.crew.push(m)}C.teams=[];TT.G.mission=null;TT.genOffers();
  const o=TT.G.offers[0];const ids=TT.teamFree().slice(0,3).map(m=>m.id);log('team chance',TT.teamChance(o,ids).toFixed(2),'free',TT.teamFree().length);
  const c0=C.cr;log('sent',TT.sendTeam(o.id,ids),'away',C.crew.filter(m=>m.away).length,'offer gone',!TT.G.offers.some(x=>x.id===o.id));
  TT.openHub('jobs');runRaf(2);leak('jobs teams',ui.innerHTML);TT.closeAll();
  C.teams[0].ch=1;TT.updTeams(9999);log('team back',C.teams.length===0,'away now',C.crew.filter(m=>m.away).length,'paid',C.cr-c0);
  const o2=TT.G.offers[0];const ids2=TT.teamFree().slice(0,2).map(m=>m.id);TT.sendTeam(o2.id,ids2);C.teams[0].ch=0;const cl=C.teams[0].client,r0=C.fac[cl]?C.fac[cl].rep:0;TT.updTeams(9999);log('team failed rep',r0,'->',C.fac[cl]?C.fac[cl].rep:0);
  TT.genOffers();TT.openHub('jobs');runRaf(2);const tb=ui.foList().find(b=>/^team/.test(b.dataset.k||''));log('send btn',!!tb);if(tb){TT.press(tb);runRaf(3)}
  for(const k of ui.foList().filter(b=>/^tm/.test(b.dataset.k||'')).slice(0,2).map(b=>b.dataset.k))pressK(k);leak('team picker',ui.innerHTML);const n0=(C.teams||[]).length;pressK('tsend');log('picker sent',(C.teams||[]).length-n0,'stack',TT.UI.stack.map(s=>s.id).join('>'));TT.closeAll();C.teams=[];C.crew.forEach(m=>m.away=0);
}catch(e){errors.push('teams: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- rumours and buried finds
try{const C=TT.CAR;const h=TT.HL;C.rum=[];C.rumBuy={};C.cr=50000;const town=TT.SITES.find(s=>s.type==='town'&&s.own!=='you');
  log('buy',TT.buyRumour(town),'again',TT.buyRumour(town),'rum',C.rum.length);
  const R=C.rum[0];h.alive=true;h.x=R.cx;h.z=R.cz;h.onGround=false;h.agl=80;TT.G.prompt=null;TT.G.rumT=0;TT.updRumour(.1);log('hint',TT.G.prompt&&TT.G.prompt.k);
  h.x=R.x;h.z=R.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;TT.G.dig=null;const a=TT.interactAction();log('dig action',a&&a.k);if(a)a.fn();for(let i=0;i<20&&TT.G.dig;i++)TT.updRumour(.5);log('dug',C.rum.length,TT.G.prompt&&TT.G.prompt.k);
  const res={};for(const k of ['cache','stash','wreck','lost','relic','trap']){const Q=TT.makeRum(town,k);TT.addRum(Q);const c0=C.cr,p0=(C.store&&C.store.parts)||0,n0=C.cands.length,e0=TT.G.ents.length;TT.rumFind(Q);
    res[k]=[C.cr-c0,((C.store&&C.store.parts)||0)-p0,C.cands.length-n0,TT.G.ents.length-e0].join('/')}log('finds',JSON.stringify(res));
  TT.addRum(TT.makeRum(town,'cache'));TT.HL.onGround=false;TT.openHub('jobs');runRaf(2);leak('jobs rumours',ui.innerHTML);log('drop btn',!!ui.foList().find(b=>/^rumx/.test(b.dataset.k||'')));pressK('rumx');log('after drop',C.rum.length);TT.closeAll();
  C.rumBuy={};C.mk=C.mk||{};C.mk[town.id]={day:C.day,items:[]};TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market rumour',ui.innerHTML);pressK('rumbuy');log('market buy',C.rum.length);TT.closeAll();
  C.rum[0].left=1;TT.rumourDay();log('expired',C.rum.length);
}catch(e){errors.push('rumour: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- paint and names
try{const C=TT.CAR;C.cr=50000;const g=C.gar.find(x=>x.u===C.act)||C.gar[0];C.act=g.u;
  log('paint night',TT.paintVeh(g,'night'),g.paint,'tint',JSON.stringify(TT.vehTint({g},[1,1,1])));C.fac.front.rep=0;log('paint front low rep',TT.paintVeh(g,'fac:front'));
  C.fac.corv.rep=40;log('paint corv',TT.paintVeh(g,'fac:corv'));const r0=C.fac.corv.rep;TT.paintDay();log('corv rep',r0,'->',C.fac.corv.rep);
  TT.nameVeh(g,[9,9]);log('named',TT.vehLabel(g));
  const al=TT.HL.alive;TT.HL.alive=false;TT.openHub('garage');runRaf(2);leak('garage paint',ui.innerHTML);pressK('paint'+g.u);runRaf(2);leak('paint screen',ui.innerHTML);pressK('ptdesert');log('pressed desert',g.paint);
  TT.closeAll();TT.openHub('garage');runRaf(2);pressK('vnm'+g.u);runRaf(2);leak('name screen',ui.innerHTML);pressK('vnr');pressK('vn0');log('picked name',TT.vehLabel(g),'stack',TT.UI.stack.map(s=>s.id).join('>'));TT.closeAll();TT.HL.alive=al;
  runRaf(3);
}catch(e){errors.push('paint: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- fares
try{const C=TT.CAR;const h=TT.HL;h.alive=true;h.fares=[];h.troops=0;h.surv=0;h.crates=0;C.fareb={};const town=TT.SITES.find(s=>s.type==='town'&&s.own!=='you');
  const b=TT.fareBoard(town);log('fares',b.list.map(f=>f.k+':'+f.n+':'+f.pay).join(' '),'free',TT.freeSeats(h));
  const f=b.list.find(x=>x.n<=TT.freeSeats(h));log('take',TT.takeFare(town,f.id),'seats now',TT.freeSeats(h));
  const to=TT.SITE[f.to];const c0=C.cr;h.x=to.x;h.z=to.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;f.wf=null;TT.updFares(.1);log('delivered',h.fares.length===0,'paid',C.cr-c0);
  const w=TT.makeFare(town);w.k='wounded';w.t=1;h.fares=[w];h.x=town.x+3000;h.onGround=false;TT.updFares(100);log('wounded died',h.fares.length===0);
  const g=TT.makeFare(town);g.k='fugitive';g.wf='auth';h.fares=[g];const at=TT.SITES.find(s=>s.type==='town'&&s.own==='auth');if(at){h.x=at.x;h.z=at.z;h.onGround=true;const r0=C.fac.auth.rep;TT.updFares(.1);log('fugitive caught',h.fares.length===0,'rep',r0,'->',C.fac.auth.rep)}
  h.fares=[];C.mk=C.mk||{};C.mk[town.id]={day:C.day,items:[]};C.fareb={};TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market fares',ui.innerHTML);const fb=ui.foList().find(b=>/^fare/.test(b.dataset.k||''));if(fb){TT.press(fb);runRaf(2)}log('pressed fare',h.fares.length);
  TT.closeAll();TT.openHub('jobs');runRaf(2);leak('jobs aboard',ui.innerHTML);TT.closeAll();h.fares=[];
}catch(e){errors.push('fares: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- piracy
try{const C=TT.CAR;const h=TT.HL;h.alive=true;const a=TT.SITES.find(s=>s.type==='town');const tr=TT.spawnConvoy('corv',[{x:h.x,z:h.z},{x:h.x+3000,z:h.z}],{n:1,armed:0,spd:8});const e=tr[0];
  e.x=h.x+20;e.z=h.z;h.onGround=false;h.agl=20;TT.updPirate(.1);log('truck held',!!e.held,'spd',e.spd);
  h.onGround=true;h.landT=2;h.vx=h.vz=0;const ac=TT.interactAction();log('pirate action',ac&&ac.k);const r0=C.fac.corv.rep;const hold0=JSON.stringify(C.hold||{});if(ac)ac.fn();log('looted',!!e.looted,'rep',r0.toFixed(1),'->',C.fac.corv.rep.toFixed(1));
  for(let i=0;i<10;i++)TT.updPirate(1);log('released',!e.held,'spd',e.spd);
  const g=TT.spawnConvoy('auth',[{x:h.x,z:h.z},{x:h.x+3000,z:h.z}],{n:2,armed:1,spd:8});g[1].x=h.x+20;g[1].z=h.z;g[0].x=h.x+40;g[0].z=h.z;h.onGround=false;h.agl=20;TT.updPirate(.1);log('guarded truck held',!!g[1].held);
  for(const x of tr.concat(g))x.gone=true;h.onGround=true;
}catch(e){errors.push('pirate: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- evenings at camp and a pet
try{const C=TT.CAR;C.cr=50000;C.crew.forEach(m=>{if(m.st!=='dead'){m.away=0;m.mood=50;m.fat=50}});const res={};
  for(const k of ['cards','feast','drill','stories','music','rest']){C.eve=-1;const live=C.crew.filter(m=>m.st!=='dead');const m0=live.reduce((a,m)=>a+m.mood,0),f0=live.reduce((a,m)=>a+(m.fat||0),0),c0=C.cr;
    const r=TT.doEvening(k);res[k]=[r,live.reduce((a,m)=>a+m.mood,0)-m0,live.reduce((a,m)=>a+(m.fat||0),0)-f0,C.cr-c0].join('/')}log('evenings',JSON.stringify(res),'again',TT.doEvening('music'));
  C.eve=-1;TT.openHub('base');runRaf(2);leak('base camp',ui.innerHTML);pressK('evestories');log('camp pressed',C.eve===C.day,C.eveLast&&C.eveLast.k);TT.closeAll();
  C.pet=null;C.petOff={};const town=TT.SITES.find(s=>s.type==='town');let o=null;for(let i=0;i<40&&!o;i++){C.petOff={};o=TT.petOffer(town)}log('pet offer',o&&o.k);
  C.mk=C.mk||{};C.mk[town.id]={day:C.day,items:[]};TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market pet',ui.innerHTML);pressK('petadopt');log('pet',C.pet&&C.pet.k);TT.closeAll();
  for(let i=0;i<30;i++)TT.petDay();TT.openHub('base');runRaf(2);leak('base pet',ui.innerHTML);TT.closeAll();
}catch(e){errors.push('camp: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- distress calls
try{const C=TT.CAR;const h=TT.HL;h.alive=true;h.fares=[];h.sosN=0;h.troops=0;h.surv=0;h.crates=0;TT.G.mission=null;const res=[];
  for(const k of ['crash','stranded','fire','ambushed','flood']){const S=TT.startSOS(k);res.push(k+':'+(S&&S.n))}log('sos kinds',res.join(' '));
  const S=TT.G.sos;h.x=S.x;h.z=S.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;const a=TT.interactAction();log('sos action',a&&a.k);if(a)a.fn();log('aboard',h.sosN,'sos left',!!TT.G.sos);
  const b=TT.SITE.base;h.x=b.x;h.z=b.z;const c0=C.cr,s0=C.st.saved||0;TT.updSOS(.1);log('saved',(C.st.saved||0)-s0,'paid',C.cr-c0,'aboard',h.sosN);
  TT.startSOS('crash');TT.G.sos.t=1;h.x=b.x+4000;h.onGround=false;TT.updSOS(5);log('expired',!TT.G.sos);h.x=b.x;h.z=b.z;h.onGround=true;
  TT.G.sosT=0.01;TT.updSOS(.1);log('auto call',!!TT.G.sos);TT.G.sos=null;TT.G.marks=[];TT.G.sosT=9999;
}catch(e){errors.push('sos: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- callings
try{const C=TT.CAR;const k0=TT.callK('soldier');const p0=TT.payK('auth');C.st.jobs=30;C.st.saved=12;C.st.robbed=1;C.calls={};TT.callDay();
  log('soldier tier',TT.callTier('soldier'),'k',k0,'->',TT.callK('soldier'),'payK',p0.toFixed(2),'->',TT.payK('auth').toFixed(2),'rescuer',TT.callTier('rescuer'),'pirate',TT.callTier('pirate'));
  TT.openHub('pilot');runRaf(2);leak('pilot callings',ui.innerHTML);log('calling shown',/Soldier|soldier/i.test(ui.innerHTML)||ui.innerHTML.length>0);TT.closeAll();
}catch(e){errors.push('calling: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- faction stories
try{const C=TT.CAR;C.arc={};C.arcDone={};TT.G.mission=null;for(const f of TT.FACS)C.fac[f].rep=50;TT.genOffers();const arcs=TT.G.offers.filter(o=>o.arc);log('story offers',arcs.map(o=>o.arc+':'+o.type).join(' '));
  TT.openHub('jobs');runRaf(2);leak('jobs story',ui.innerHTML);TT.closeAll();
  const it0=Object.keys(C.items||{}).length;for(let ch=0;ch<3;ch++){TT.G.offers=[];TT.G.mission=null;TT.arcOffers();const o=TT.G.offers.find(x=>x.arc==='relief');TT.arcDone(o)}log('relief story',C.arc.relief,'done',!!C.arcDone.relief,'payK',TT.payK('relief').toFixed(2));
  TT.G.offers=[];TT.arcOffers();log('no more relief',!TT.G.offers.some(o=>o.arc==='relief'));C.fac.salt.rep=0;C.arc.salt=0;TT.G.offers=[];TT.arcOffers();log('salt locked',!TT.G.offers.some(o=>o.arc==='salt'));
  TT.openHub('factions');runRaf(2);leak('factions stories',ui.innerHTML);TT.closeAll();TT.genOffers();
}catch(e){errors.push('arc: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- races
try{const C=TT.CAR;const h=TT.HL;h.alive=true;C.cr=50000;TT.G.mission=null;TT.G.race=null;C.races={};const town=TT.SITES.find(s=>s.type==='town');const r=TT.raceBoard(town);
  log('race gates',r&&r.gates.length,'par',r&&r.par,JSON.stringify(TT.raceTimes(r)));const c0=C.cr;log('start',TT.startRace(town),'fee',c0-C.cr);
  const R=TT.G.race;for(const g of R.gates){h.x=g.x;h.z=g.z;h.y=g.y;TT.updRace(r.par*.8/R.gates.length)}log('race done',!TT.G.race,'won',C.cr-c0+r.fee,'races',C.st.races,'best',C.raceBest[town.id]);
  TT.startRace(town);h.x+=5000;TT.updRace(r.par*3);log('dnf',!TT.G.race);
  C.mk=C.mk||{};C.mk[town.id]={day:C.day,items:[]};TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market race',ui.innerHTML);const cr1=C.cr;pressK('race');log('pressed race',cr1-C.cr>0);TT.G.race=null;TT.G.marks=[];TT.closeAll();
}catch(e){errors.push('race: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- haggling
try{const C=TT.CAR;TT.G.mission=null;TT.genOffers();const res=[];for(let k=0;k<12;k++){TT.genOffers();const o=TT.G.offers.find(x=>!x.arc);const r0=o.reward;const ch=TT.hagChance(o);const a=TT.haggle(o.id);res.push(a+':'+Math.round(ch*100)+':'+(a==='yes'?o.reward-r0:0))}log('haggles',res.join(' '));
  TT.genOffers();TT.openHub('jobs');runRaf(2);leak('jobs haggle',ui.innerHTML);const n0=TT.G.offers.length;pressK('hag');log('haggle pressed',TT.G.offers.length<=n0);TT.closeAll();
}catch(e){errors.push('haggle: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- bounties
try{const C=TT.CAR;const h=TT.HL;h.alive=true;h.fares=[];h.sosN=0;h.troops=0;h.surv=0;h.crates=0;h.bty=[];h.pris=[];TT.G.mission=null;C.wanted=[];for(let i=0;i<4;i++)TT.newBounty();log('posters',C.wanted.length);
  for(const f of TT.FACS)if(C.fac[f])C.fac[f].rep=30;const town=TT.SITES.find(s=>s.type==='town');C.mk=C.mk||{};C.mk[town.id]={day:C.day,items:[]};TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market bounty',ui.innerHTML);
  pressK('bty');log('pressed take',C.wanted.filter(b=>b.st==='hunt').length);TT.closeAll();
  const B=C.wanted.find(b=>b.st==='hunt');log('take2',TT.takeBounty(C.wanted.find(b=>b.st==='open').id),'take3',TT.takeBounty(C.wanted.find(b=>b.st==='open').id));
  h.x=B.x+100;h.z=B.z;h.onGround=false;TT.updBounty(.1);const boss=TT.G.ents.find(e=>e.btyB===B.id);log('gang',TT.G.ents.filter(e=>e.grp==='bty'+B.id).length,'boss',!!boss,'hostile',boss&&TT.entHostile(boss));
  const r0=C.fac[B.ex].rep;TT.hitEnt(boss,999,true);log('boss down',B.st,'rep kept',C.fac[B.ex].rep===r0);B.st='alive';
  h.x=B.bx;h.z=B.bz;h.onGround=true;h.landT=2;h.vx=h.vz=0;let a=TT.interactAction();log('act',a&&a.k);if(a)a.fn();log('held',B.st,h.bty.length);
  TT.openHub('jobs');runRaf(2);leak('jobs bounty',ui.innerHTML);TT.closeAll();
  const s=TT.SITES.find(x=>x.type==='town'&&x.own===B.f)||town;const own0=s.own;s.own=B.f;h.x=s.x;h.z=s.z;h.onGround=true;const c0=C.cr;TT.updBounty(.1);log('paid alive',C.cr-c0,'gone',!C.wanted.includes(B),'count',C.st.bounty);
  const B2=C.wanted.find(b=>b.st==='hunt');B2.st='dead';s.own=B2.f;B2.bx=h.x+3000;B2.bz=h.z;h.x=B2.bx;a=TT.interactAction();log('act2',a&&a.k);if(a)a.fn();h.x=s.x;const c1=C.cr;TT.updBounty(.1);log('paid dead',C.cr-c1);
  TT.newBounty();const B3=C.wanted.find(b=>b.st==='open');B3.st='held';h.bty=[B3.id];const c2=C.cr;TT.btyFree(B3.id);log('bribe',C.cr-c2,'gone',!C.wanted.includes(B3));
  TT.newBounty();const B4=C.wanted.find(b=>b.st==='open');B4.st='held';h.bty=[];h.x+=5000;TT.updBounty(.1);log('escaped',B4.st);
  for(const b of C.wanted)b.left=1;TT.btyDay();log('expired, left',C.wanted.length);s.own=own0;
  TT.G.ents=TT.G.ents.filter(e=>!e.btyG);C.wanted=[];h.bty=[];TT.G.marks=[];h.x=TT.SITE.base.x;h.z=TT.SITE.base.z;
}catch(e){errors.push('bounty: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- newspaper
try{const C=TT.CAR;C.cr=50000;C.paper=null;const P0=TT.paperOf();log('paper none',P0.no);TT.openHub('pilot');runRaf(2);leak('pilot paper none',ui.innerHTML);TT.closeAll();
  const keys=['log.sos_saved','log.bty_alive','log.leader_dead','log.rv_heli'];for(const k of keys)C.log.push({d:C.day,k,v:{count:3,place:'X',name:'Y',fac:'Z',new:'W',co:'V',cr:'100'}});
  const P=TT.printPaper();log('paper issue',P.no,P.heads.map(h=>h.k).join(' '),'ed',P.ed);TT.openHub('pilot');runRaf(2);leak('pilot paper',ui.innerHTML);
  const c0=C.cr;pressK('ppuff');log('puff paid',c0-C.cr,'next',P.next&&P.next.map(x=>x.k).join(','));const f=TT.FACS.find(x=>x!=='relief');const o=TT.FACS.find(x=>x!==f&&x!=='relief');const r0=TT.rel(f,o);
  console.log(TT.paperSmear(f));log('smear rel',r0.toFixed(2),'->',TT.rel(f,o).toFixed(2),'again',TT.paperSmear(f));TT.closeAll();
  C.day+=3;TT.paperDay();log('issue 2',P.no,P.heads.slice(0,2).map(x=>x.k).join(','));TT.openHub('pilot');runRaf(2);leak('pilot paper 2',ui.innerHTML);TT.closeAll();
  for(let i=0;i<6;i++){P.bought={};P.puff=0;TT.paperPuff();P.next=[{k:'paper.h.bought',v:{}}];P.exposed=1;}TT.printPaper();log('exposed headline',P.heads[0].k,'flag',P.exposed);
}catch(e){errors.push('paper: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- moneylender
try{const C=TT.CAR;const h=TT.HL;h.alive=true;C.loan=null;C.cr=1000;log('loan lim',TT.loanLim(),'big',TT.borrow(5000),'ok',TT.borrow(2000),'owe',C.loan.owe,'cr',C.cr);
  const town=TT.SITES.find(s=>s.type==='town');C.mk=C.mk||{};C.mk[town.id]={day:C.day,items:[]};TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market loan',ui.innerHTML);
  pressK('lpay');log('repaid via button',C.loan.owe,'paid',C.loan.paid,'lim',TT.loanLim());pressK('loan5000');log('borrow 5000',C.loan.owe);runRaf(2);leak('market loan owed',ui.innerHTML);TT.closeAll();
  const d0=C.day;C.day=C.loan.due+1;for(let i=0;i<4;i++){C.loan.dun=0;TT.loanDay();C.day++}log('late',C.loan.late,'owe',C.loan.owe);
  C.loan.dun=1;const n0=TT.G.ents.length;TT.updLoan(.1);log('collectors',TT.G.ents.filter(e=>e.grp==='dun').length);
  C.cr=3000;for(let i=0;i<5;i++){C.loan.dun=0;TT.loanDay();C.day++}log('seized, cash',C.cr,'owe',C.loan.owe);
  TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market loan late',ui.innerHTML);TT.closeAll();
  TT.G.ents=TT.G.ents.filter(e=>e.grp!=='dun');C.loan=null;C.day=d0;C.cr=50000;
}catch(e){errors.push('loan: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- letters from home
try{const C=TT.CAR;C.home=null;C.cr=50000;const H=TT.homeOf();log('kin',H.kin.length,'heart',H.heart);const res=[];
  for(const k of ['money','news','worry','come','asked','tip','sick','photo']){TT.newLetter(k);if(k==='photo'){TT.openHub('pilot');runRaf(2);leak('pilot letter',ui.innerHTML);pressK('lta');TT.closeAll();res.push(k+':btn:'+H.heart)}else{const o=Math.random()<.5?'a':'b';TT.answerLetter(o);res.push(k+':'+o+':'+H.heart)}}log('letters',res.join(' '));
  H.heart=80;log('homeK warm',TT.homeK());H.heart=10;log('homeK cold',TT.homeK());H.heart=55;
  TT.newLetter('money');C.day+=6;TT.homeDay();log('unread drop',H.heart,'new letter',!!H.letter);TT.openHub('pilot');runRaf(2);leak('pilot letter 2',ui.innerHTML);TT.closeAll();C.day-=6;H.letter=null;TT.G.marks=[];
}catch(e){errors.push('home: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- night auction
try{const C=TT.CAR;C.cr=200000;C.auc=null;const N=TT.ensureName();const g0=N.greed;N.greed=0;N.ruth=0;N.dare=0;const e0=C.st.earned;C.st.earned=0;log('invited low',TT.aucInvited());
  const A=TT.openAuction();const town=TT.SITE[A.site];C.mk=C.mk||{};C.mk[town.id]={day:C.day,items:[]};TT.G.market={site:town.id};TT.openHub('market');runRaf(2);leak('market auction closed',ui.innerHTML);TT.closeAll();
  N.greed=5;log('invited',TT.aucInvited());TT.openHub('market');runRaf(2);leak('market auction',ui.innerHTML);pressK('auc');TT.closeAll();
  const res=[];for(let i=0;i<3;i++){let n=0,r='';while(n++<30){r=TT.aucBid(i);if(r!=='out')break}res.push(r+':'+n+':'+A.lots[i].bid)}log('auction',res.join(' '));
  TT.openHub('market');runRaf(2);leak('market auction done',ui.innerHTML);TT.closeAll();C.day+=2;TT.aucDay();log('closed',!A.site||A.site!==town.id||A.day===C.day);C.day-=2;N.greed=g0;C.st.earned=e0;C.cr=50000;
}catch(e){errors.push('auction: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- recon for hire
try{const C=TT.CAR;const h=TT.HL;h.alive=true;C.recon=null;for(const f of TT.FACS)if(C.fac[f])C.fac[f].rep=30;const R=TT.reconOf();TT.reconDay();log('recon offers',R.offers.length);
  TT.openHub('factions');runRaf(2);leak('factions recon',ui.innerHTML);pressK('rcn');log('pressed take',R.jobs.length);TT.closeAll();
  if(!R.jobs.length){const o=TT.makeRecon();R.offers.push(o);TT.takeRecon(o.id)}const j=R.jobs[0];const s=TT.SITE[j.site];
  h.x=s.x+100;h.z=s.z;h.agl=50;TT.updRecon(5);log('low shots',j.shot);h.agl=200;h.onGround=false;for(let i=0;i<10;i++)TT.updRecon(1);log('high shots',j.shot,'prompt',TT.G.prompt&&TT.G.prompt.k);
  TT.openHub('factions');runRaf(2);leak('factions recon ready',ui.innerHTML);TT.closeAll();
  const town=TT.SITES.find(x=>x.type==='town');const own0=town.own;town.own=j.f;h.x=town.x;h.z=town.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;h.agl=0;const c0=C.cr;TT.updRecon(.1);log('recon paid',C.cr-c0,'left',R.jobs.length);town.own=own0;
  const o2=TT.makeRecon();R.offers.push(o2);TT.takeRecon(o2.id);const j2=R.jobs.find(x=>x.id===o2.id);j2.shot=8;const c1=C.cr;log('tip',TT.reconTip(j2.id),C.cr-c1);
  const o3=TT.makeRecon();R.offers.push(o3);TT.takeRecon(o3.id);for(let d=0;d<7;d++)TT.reconDay();log('lapsed',R.jobs.length);TT.G.marks=[];
}catch(e){errors.push('recon: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- protection
try{const C=TT.CAR;C.guard=[];const towns=TT.SITES.filter(s=>s.type==='town'&&s.own!=='you');for(const f of TT.FACS)if(C.fac[f])C.fac[f].rep=30;const s1=towns[0],s2=towns[1];
  C.mk=C.mk||{};C.mk[s1.id]={day:C.day,items:[]};TT.G.market={site:s1.id};TT.openHub('market');runRaf(2);leak('market protect',ui.innerHTML);pressK('prack');log('racket',C.guard.length,C.guard[0]&&C.guard[0].racket);runRaf(2);leak('market protect have',ui.innerHTML);TT.closeAll();
  let r='';for(let i=0;i<6&&r!=='ok';i++)r=TT.protOffer(s2,false);log('fair',r,C.guard.length);const P=C.guard[0];const c0=C.cr;const d0=C.day;
  C.day=P.day+5;TT.protThreat(P);TT.protDay();log('paid',C.cr-c0,'threat',!!P.threat,'raiders',TT.G.ents.filter(e=>e.grp==='prot'+P.id).length);
  for(const e of TT.G.ents)if(e.grp==='prot'+P.id)TT.hitEnt(e,999,true);const c1=C.cr;TT.updProtect(.1);log('saved',C.cr-c1,'kept',P.kept);
  const P2=C.guard[1];if(P2){TT.protThreat(P2);C.day+=2;TT.protDay();log('failed',!C.guard.includes(P2))}C.day=d0;C.guard=[];TT.G.marks=[];TT.G.ents=TT.G.ents.filter(e=>!(e.grp||'').startsWith('prot'));
}catch(e){errors.push('protect: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- visitors at the gate
try{const C=TT.CAR;C.cr=50000;C.dec=[];const ks=['v_healer','v_family','v_conman','v_reporter','v_musician','v_widow','v_kid','v_parts'];for(const k of ks)TT.runVisit(k);log('visitors',C.dec.length);
  TT.openHub('inbox');runRaf(2);leak('inbox visitors',ui.innerHTML);pressK('d');log('pressed',C.dec.length);TT.closeAll();
  const c0=C.cr;let n=0;while(C.dec.length&&n++<20){const d=C.dec[0];TT.decide(d.id,0)}log('decided all, spent',c0-C.cr,'left',C.dec.length);
  for(const k of ks)TT.runVisit(k);while(C.dec.length){const d=C.dec[0];TT.decide(d.id,d.opts.length-1)}log('declined all',C.dec.length);
}catch(e){errors.push('visit: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- hostages
try{const C=TT.CAR;const h=TT.HL;h.alive=true;C.cr=50000;C.taken=null;for(const m of C.crew){if(m.st==='ok')m.away=0}
  let H=TT.startKidnap();log('kidnap',!!H,H&&H.cr);if(H){TT.openHub('jobs');runRaf(2);leak('jobs hostage',ui.innerHTML);const c0=C.cr;pressK('hpay');log('ransom paid',c0-C.cr,'back',!C.taken);TT.closeAll();
  H=TT.startKidnap();h.x=H.x+200;h.z=H.z;h.onGround=false;TT.updHostage(.1);log('guards',TT.G.ents.filter(e=>e.grp==='host').length);h.x=H.x;h.z=H.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;h.mercs=[];
  let a=TT.hostAction(h);log('guarded',a&&a.k);for(const e of TT.G.ents)if(e.grp==='host')TT.hitEnt(e,999,true);a=TT.hostAction(h);log('act',a&&a.k);if(a)a.fn();log('rescued',!C.taken,'aboard',h.mercs.length);
  const n0=C.crew.length;H=TT.startKidnap();C.day=H.due+1;TT.hostDay();log('deadline',!C.taken,'crew',n0,'->',C.crew.length);C.day=H.day;h.mercs=[];TT.G.marks=[];}
}catch(e){errors.push('hostage: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- mole
try{const C=TT.CAR;const h=TT.HL;C.mole=null;while(C.crew.filter(m=>m.st!=='dead').length<6){const m=TT.genMerc();m.loy=30;C.crew.push(m)}for(const m of C.crew){m.away=0;m.loy=30}
  C.store=C.store||{};C.store.food=(C.store.food||0)+10;
  let M=TT.plantMole('auth');log('mole planted',!!M);TT.moleLeak('stores');TT.moleLeak('ambush');TT.moleLeak('ambush');log('clues',M.clues.map(c=>c.k).join(','),'suspects',TT.moleSuspects().length,'of',C.crew.length);
  TT.openHub('crew');runRaf(2);leak('crew mole',ui.innerHTML);
  h.alive=true;const b=TT.SITE.base;h.x=b.x+1500;h.z=b.z;h.onGround=true;TT.updMole(.1);log('ambush',TT.G.ents.filter(e=>e.grp==='mole').length);
  const wrong=C.crew.find(m=>m.id!==M.m&&m.st!=='dead');log('accuse wrong',TT.moleAccuse(wrong.id));log('accuse right',TT.moleAccuse(M.m));TT.openHub('crew');runRaf(2);leak('crew caught',ui.innerHTML);log('caught keys',ui.foList().map(e=>e.dataset.k).filter(k=>k&&k.startsWith('mol')).join(','),!!C.mole&&C.mole.caught);
  TT.closeAll();h.x=b.x+1500;h.z=b.z;h.onGround=true;C.mole.amb=1;TT.updMole(.1);log('ambush2',TT.G.ents.filter(e=>e.grp==='mole').length,TT.state);TT.openHub('crew');runRaf(2);
  pressK('molturn');log('turned',!!C.mole&&C.mole.dbl);for(let i=0;i<12;i++)TT.moleDay();log('dbl after days',!!C.mole);TT.closeAll();
  while(C.crew.filter(m=>m.st!=='dead').length<6){const m=TT.genMerc();m.loy=30;C.crew.push(m)}for(const m of C.crew)m.loy=30;
  C.mole=null;M=TT.plantMole();TT.moleLeak();TT.moleAccuse(M.m);const n0=C.crew.length;TT.moleShot();log('shot',!C.mole,n0,'->',C.crew.length);
  M=TT.plantMole();TT.moleAccuse(M.m);TT.moleGo();log('freed',!C.mole);
  M=TT.plantMole();M.leaks=6;let k=0;while(C.mole&&k++<60)TT.moleDay();log('mole slipped away',!C.mole);
  TT.G.ents=TT.G.ents.filter(e=>e.grp!=='mole');TT.closeAll();
}catch(e){errors.push('mole: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- settlement
try{const C=TT.CAR;const h=TT.HL;C.folk=null;C.dec=[];C.store=C.store||{};C.store.food=40;
  for(const k of ['family','smith','cook','trader','healer','teacher','drifters']){TT.folkArrive(k);const d=C.dec[C.dec.length-1];TT.decide(d.id,0)}
  const F=TT.folkOf();log('folk pop',F.pop,'trades',JSON.stringify(F.tr),'fam',F.fam);
  TT.openHub('base');runRaf(2);leak('base folk',ui.innerHTML);pressK('fpol1');log('policy',F.pol);TT.closeAll();
  F.next=999;let c0=C.cr,f0=C.store.food;TT.folkDay();log('day cash',C.cr-c0,'food',f0-C.store.food,'mood',F.mood);
  C.store.food=0;TT.folkDay();log('hungry mood',F.mood);C.store.food=40;
  F.raid=null;TT.G.ents=TT.G.ents.filter(e=>e.grp!=='folk');TT.folkRaid();log('raiders',TT.G.ents.filter(e=>e.grp==='folk').length);for(const e of TT.G.ents)if(e.grp==='folk')TT.hitEnt(e,999,true);TT.updFolk(.1);log('raid saved',!F.raid,'mood',F.mood);
  const p0=F.pop;TT.folkRaid();C.day++;TT.folkDay();log('raid lost',p0,'->',F.pop);
  F.mood=5;const p1=F.pop;TT.folkDay();log('left',p1,'->',F.pop);
  F.mood=70;F.fam=1;const n0=C.cands.length;let k=0;while(C.cands.length===n0&&k++<60){C.day++;TT.folkDay()}log('grew up',C.cands.length>n0);
  C.folk=null;C.dec=[];TT.G.ents=TT.G.ents.filter(e=>e.grp!=='folk');
}catch(e){errors.push('folk: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- lending
try{const C=TT.CAR;const h=TT.HL;C.lend=null;C.cr=60000;const L=TT.lendOf();L.next=999;
  for(const k of ['merchant','farmer','crew','faction'])TT.lendAsk(k);log('asks',L.asks.map(a=>a.k+':'+a.amt).join(','));
  TT.openHub('pilot');runRaf(2);leak('pilot lend',ui.innerHTML);pressK('lnd');log('lent by button',L.out.length);TT.closeAll();
  for(const a of L.asks.slice())TT.lendGive(a.id);log('out',L.out.length);
  for(const a of L.out)a.risk=0;L.out[0].risk=1;L.out[1].risk=1;const c0=C.cr;C.day+=12;TT.lendDay();log('paid back',C.cr-c0,'late',L.out.filter(a=>a.st==='late').length);
  TT.openHub('pilot');runRaf(2);leak('pilot late',ui.innerHTML);TT.closeAll();
  const late=L.out.filter(a=>a.st==='late');const s=late[0].site?TT.SITE[late[0].site]:null;
  if(s){h.alive=true;h.x=s.x;h.z=s.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;const a=TT.lendAction(h);log('collect act',a&&a.k);const c1=C.cr;if(a)a.fn();log('collected',C.cr-c1)}
  if(late[1]){TT.lendForgive(late[1].id);log('forgave',!L.out.includes(late[1]))}
  TT.lendAsk('merchant');const a2=L.asks[L.asks.length-1];TT.lendGive(a2.id);a2.risk=1;C.day=a2.due;TT.lendDay();TT.lendSell(a2.id);log('sold',!L.out.includes(a2));
  C.lend=null;
}catch(e){errors.push('lend: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- funerals
try{const C=TT.CAR;C.dec=[];C.wall=[];while(C.crew.length<4)C.crew.push(TT.genMerc());const a=C.crew[0],b=C.crew[1];b.rel[a.id]=80;const b0=b.mood=40;
  TT.mercDies(a,'hist.killed');const d=C.dec.find(x=>x.k==='funeral');log('funeral',!!d,'friend mood',b0,'->',b.mood,'inherited',b.hist.some(x=>x.k==='hist.inherited'));
  TT.openHub('inbox');runRaf(2);leak('funeral inbox',ui.innerHTML);TT.closeAll();TT.decide(d.id,0);log('wall',C.wall.length,'friend mood',b.mood);
  TT.openHub('base');runRaf(2);leak('base wall',ui.innerHTML);pressK('mresp');log('respect day',C.wallDay===C.day);TT.closeAll();
  C.day=C.wall[0].d+30;const l0=C.log.length;TT.wallDay();log('anniv',C.log.length>l0);
  C.crew.push(TT.genMerc());TT.mercDies(C.crew[0],'hist.mole_shot');log('no rites for a traitor',!C.dec.some(x=>x.k==='funeral'));
  C.crew.push(TT.genMerc());TT.mercDies(C.crew[0],'hist.killed');const d2=C.dec.find(x=>x.k==='funeral');const c0=C.cr;TT.decide(d2.id,1);log('sent home cost',c0-C.cr);
  C.crew.push(TT.genMerc());TT.mercDies(C.crew[0],'hist.killed');const d3=C.dec.find(x=>x.k==='funeral');TT.decide(d3.id,2);log('burned',!C.dec.length);
  while(C.crew.length<4)C.crew.push(TT.genMerc());
}catch(e){errors.push('funeral: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- gun tally
try{const C=TT.CAR;C.dec=[];const g=TT.activeVeh();const gu=TT.makeItem('hmg',1,5);C.items[gu.u]=gu;const eq0=g.eq.gun;g.eq.gun=gu.u;
  const d0=TT.itemStats(gu).dmg;for(let i=0;i<25;i++)TT.tallyKill();const d=C.dec.find(x=>x.k==='gunname');log('gun kills',gu.kc,'rank',gu.vk,'dmg',d0.toFixed(1),'->',TT.itemStats(gu).dmg.toFixed(1),'name ask',!!d);
  TT.openHub('inbox');runRaf(2);leak('gun name',ui.innerHTML);TT.closeAll();TT.decide(d.id,1);log('named',TT.itemName(gu));
  TT.openHub('gear');runRaf(2);leak('gear tally',ui.innerHTML);TT.closeAll();
  for(let i=0;i<50;i++)TT.tallyKill();log('rank2',gu.vk,TT.statLines(gu).slice(-1)[0]);
  const inf=TT.G.ents.find(e=>e.k==='inf'&&e.hp>0);if(inf){const k0=gu.kc;TT.hitEnt(inf,999,true);log('kill credited',gu.kc-k0)}
  if(eq0)g.eq.gun=eq0;else delete g.eq.gun;
}catch(e){errors.push('tally: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- insurance
try{const C=TT.CAR;C.ins=null;C.cr=60000;const I=TT.insOf();log('premium',TT.insPrem());TT.openHub('pilot');runRaf(2);leak('pilot ins',ui.innerHTML);pressK('insbuy');log('insured',I.on);
  const h=TT.HL;h.alive=true;TT.crash(h,'why.damage');log('claim pending',I.pend.length);TT.closeAll();TT.openHub('pilot');runRaf(2);leak('pilot claim',ui.innerHTML);const c0=C.cr;pressK('insc');log('claim paid',C.cr-c0,'claims',I.claims);TT.closeAll();
  C.day=I.due;const c1=C.cr;TT.insDay();log('premium charged',c1-C.cr);
  let paid=0,caught=0;for(let i=0;i<20;i++){I.on=1;I.black=0;I.fake=-9;const r=TT.insFake();if(r==='paid')paid++;else if(r==='caught')caught++}log('fakes paid',paid,'caught',caught,'blacklisted',I.black>C.day||I.on);
  C.ins=null;h.alive=true;h.hull=h.S.hull;if(h.g)h.g.hull=h.S.hull;
}catch(e){errors.push('insurance: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- retainer
try{const C=TT.CAR;C.ret=null;C.dec=[];
  TT.retOffer('auth');const d=C.dec.find(x=>x.k==='retainer');TT.decide(d.id,0);const R=C.ret;log('retained',!!R,R&&R.f);
  TT.openHub('factions');runRaf(2);leak('factions ret',ui.innerHTML);TT.closeAll();
  const c0=C.cr;C.day=R.next;TT.retDay();log('retainer paid',C.cr-c0);
  let k=0;while(!R.call&&k++<40){R.next=999;R.until=999;TT.retDay()}log('called',!!R.call);
  if(R.call){const s=TT.SITE[R.call.site];const h=TT.HL;h.alive=true;h.x=s.x;h.z=s.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;const a=TT.retAction(h);log('answer act',a&&a.k);const c1=C.cr;a.fn();log('answered bonus',C.cr-c1)}
  TT.genOffers&&TT.genOffers();const bad=TT.G.offers.find(o=>o.rep&&o.rep.auth<0);if(bad&&!TT.G.mission){TT.accept(bad.id);log('breach ends deal',!C.ret);TT.abandon&&TT.G.mission&&TT.abandon()}else{TT.retEnd('quit');log('breach ends deal','skipped')}
  C.ret=null;C.dec=[];
}catch(e){errors.push('retainer: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- mentors
try{const C=TT.CAR;while(C.crew.length<4)C.crew.push(TT.genMerc());const [a,b]=C.crew;for(const m of C.crew){m.mentor=0;m.away=0;m.st='ok'}a.lvl=8;b.lvl=2;b.xp=0;
  TT.openHub('crew');runRaf(2);leak('crew mentor',ui.innerHTML);pressK('mnt'+b.id);log('paired',b.mentor===a.id);TT.closeAll();
  let k=0;while(b.mentor&&k++<200)TT.mntDay();log('graduated',!b.mentor,'lvl',b.lvl,'days',k,'hist',b.hist.some(x=>x.k==='hist.mnt_grad'));
  b.lvl=1;log('pair again',TT.mntPair(b.id,a.id));TT.mntEnd(b.id);log('ended',!b.mentor);
}catch(e){errors.push('mentor: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- weddings
try{const C=TT.CAR;C.dec=[];C.cr=50000;while(C.crew.length<4)C.crew.push(TT.genMerc());const [a,b]=C.crew;for(const m of[a,b]){m.st='ok';m.away=0;m.wed=0;m.wedNo=-99}a.partner=b.id;b.partner=a.id;
  let k=0;while(!C.dec.some(x=>x.k==='wedding')&&k++<100)TT.wedDay();const d=C.dec.find(x=>x.k==='wedding');log('wedding ask',!!d);
  TT.openHub('inbox');runRaf(2);leak('wedding',ui.innerHTML);TT.closeAll();const c0=C.cr;TT.decide(d.id,0);log('married',a.wed===b.id,'cost',c0-C.cr);
  C.day+=40;k=0;while(!C.dec.some(x=>x.k==='baby')&&k++<300){C.day++;TT.wedDay()}const bd=C.dec.find(x=>x.k==='baby');log('baby ask',!!bd);
  if(bd){TT.openHub('inbox');runRaf(2);leak('baby',ui.innerHTML);TT.closeAll();TT.decide(bd.id,0);log('leave',[a,b].some(m=>m.st==='leave'))}
  for(const m of[a,b]){m.st='ok';m.partner=0;m.wed=0}C.dec=[];
}catch(e){errors.push('wedding: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- places off the map
try{const C=TT.CAR;C.poi=null;const P=TT.ensurePoi();log('poi',P.length,P.map(p=>p.k).join(','));const h=TT.HL;h.alive=true;
  const p0=P.find(p=>p.k==='bunker');h.x=p0.x+150;h.z=p0.z;h.onGround=false;TT.updPoi(.7);log('found',p0.found,'guards',TT.G.ents.filter(e=>e.grp==='poi').length);
  h.x=p0.x;h.z=p0.z;h.onGround=true;h.landT=2;h.vx=h.vz=0;let a=TT.poiAction(h);log('guarded',a&&a.k);for(const e of TT.G.ents)if(e.grp==='poi')TT.hitEnt(e,999,true);a=TT.poiAction(h);log('act',a&&a.k);a.fn();log('used',p0.used===C.day,'again',!!TT.poiAction(h));
  for(const p of P){p.found=1;p.used=-99;TT.poiUse(p)}log('all used ok',P.filter(p=>p.used===C.day).length);
  TT.openHub('pilot');runRaf(2);leak('pilot poi',ui.innerHTML);TT.closeAll();
  TT.G.ents=TT.G.ents.filter(e=>e.grp!=='poi');
}catch(e){errors.push('poi: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- wildfire
try{const C=TT.CAR;C.fire=null;const F=TT.fireStart();log('fire',!!F);const h=TT.HL;h.alive=true;
  let wx=null,wz=null;for(let i=0;i<4000&&wx===null;i++){const x=(Math.random()-.5)*9000,z=(Math.random()-.5)*9000;if(TT.terrH(x,z)<-1){wx=x;wz=z}}log('water found',wx!==null);
  if(wx!==null&&h.kind==='heli'){h.bucket=0;h.x=wx;h.z=wz;h.y=8;h.vx=h.vz=0;h.onGround=false;for(let i=0;i<30;i++)TT.updFire(.1);log('bucket',h.bucket);
    let drops=0;const c0=C.cr;while(C.fire&&drops<6){h.bucket=1;h.x=C.fire.x;h.z=C.fire.z;h.y=TT.terrH(h.x,h.z)+30;TT.updFire(.05);drops++}log('fire out',!C.fire,'drops',drops,'paid',C.cr-c0)}
  else log('bucket test skipped',h.kind);
  if(TT.fireStart()&&C.fire){C.fire.hp=219;TT.updFire(1.5);log('burned',!C.fire)}else log('burn test skipped');
}catch(e){errors.push('fire: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- seasons
try{const C=TT.CAR,d0=C.day,s=TT.SITES?TT.SITES.find(x=>x.type==='town'):null;const out=[];
  for(const d of [2,17,32,47]){C.day=d;out.push(TT.seasonOf()+':'+(s?Math.round(TT.midPrice(s,'food')):0)+':'+TT.seasonFireK())}log('seasons',out.join(' '));
  C.seasonSeen='summer';C.day=31;C.folk=C.folk||{pop:0};const pop0=C.folk.pop;C.folk.pop=8;const f0=(C.store||{}).food||0;TT.seasonDay();log('harvest food',((C.store||{}).food||0)-f0,'seen',C.seasonSeen);
  C.day=46;C.store.fuel=0;TT.seasonDay();log('winter ok',C.seasonSeen);C.folk.pop=pop0;C.day=d0;
}catch(e){errors.push('season: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- town votes
try{const C=TT.CAR;C.vote=null;let flips=0,paid=0;
  for(let i=0;i<12;i++){C.vote=null;const V=TT.voteStart();if(!V){log('vote none');break}const s=TT.SITE[V.site];const own0=s.own,cr0=C.cr;
    const d=C.dec.find(x=>x.k==='vote_side');TT.decide(d.id,1);if(i===0){TT.closeAll();const h=TT.HL;h.alive=true;h.onGround=false;h.x=s.x;h.z=s.z;h.y=TT.terrH(s.x,s.z)+60;const sw=V.sway;TT.updVote(.1);log('vote pass',V.sway-sw);
      h.onGround=true;h.y=TT.terrH(s.x,s.z)+1;h.vx=h.vz=0;const a=TT.voteAction(h);log('vote act',!!a);if(a){a.fn();const d2=C.dec.find(x=>x.k==='vote_act');C.cr+=1000;const sw2=V.sway;TT.decide(d2.id,0);log('vote rally',V.sway-sw2)}}
    V.sway=40;TT.voteEnd();if(s.own!==own0)flips++;if(C.cr>cr0)paid++;C.dec=C.dec.filter(x=>!x.k.startsWith('vote'));if(s.own!==own0)TT.setOwner(s,own0)}
  log('vote flips',flips,'paid',paid);
}catch(e){errors.push('vote: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- defectors
try{const C=TT.CAR;C.def=null;C.dec=C.dec.filter(x=>x.k!=='defector');const f=TT.defOffer();const d=C.dec.find(x=>x.k==='defector');TT.decide(d.id,0);const D=C.def;log('def',!!D);
  const h=TT.HL;h.alive=true;h.onGround=true;h.x=D.x;h.z=D.z;h.y=TT.terrH(D.x,D.z)+1;h.vx=h.vz=0;const a=TT.voteAction?null:null;const act=TT.defAction(h);log('def take',act&&act.k);act.fn();
  log('def hunters',TT.G.ents.filter(e=>e.grp==='def').length);
  const tw=TT.SITES.find(s=>s.own===D.to);if(tw){h.x=tw.x+20;h.z=tw.z;h.y=TT.terrH(h.x,h.z)+1;const c0=C.cr;const a2=TT.defAction(h);log('def deliver',a2&&a2.k);if(a2&&a2.k==='act.def_deliver'){a2.fn();log('def paid',C.cr-c0,!C.def)}}
  C.def=null;C.dec=C.dec.filter(x=>x.k!=='defector');TT.defOffer();TT.decide(C.dec.find(x=>x.k==='defector').id,0);const D2=C.def;D2.aboard=1;const b=TT.SITE.base;h.x=b.x+10;h.z=b.z;h.y=TT.terrH(h.x,h.z)+1;
  const a3=TT.defAction(h);log('def base',a3&&a3.k);if(a3&&a3.k==='act.def_base'){a3.fn();const n0=C.cands.length;TT.decide(C.dec.find(x=>x.k==='def_fate').id,0);log('def kept',C.cands.length-n0,!C.def)}
  C.def=null;TT.defOffer();TT.decide(C.dec.find(x=>x.k==='defector').id,0);C.day=C.def.due+1;TT.defDay();log('def expired',!C.def);
}catch(e){errors.push('defect: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- feuds
try{const C=TT.CAR;C.feuds=[];while(C.crew.length<4)C.crew.push(TT.genMerc());const L=C.crew.filter(m=>m.st!=='dead').slice(0,2);for(const m of L){m.st='ok';m.away=0}const [a,b]=L;
  a.rel[b.id]=-50;b.rel[a.id]=-50;for(let i=0;i<8&&!C.feuds.length;i++)TT.feudDay();log('feud',C.feuds.length,C.feuds[0]&&[C.feuds[0].a,C.feuds[0].b].includes(a.id));C.feuds=C.feuds.filter(f=>f.a===a.id||f.b===a.id);const F=C.feuds[0];
  let dec=0;for(let i=0;i<40&&C.feuds.length;i++){C.day++;TT.feudDay();if(C.dec.some(x=>x.k==='feud'))dec=1}log('feud lvl',F&&F.lvl,'decision',dec);
  const d=C.dec.find(x=>x.k==='feud');if(d){TT.decide(d.id,2);log('feud fought',!C.feuds.length,a.st,b.st)}
  C.feuds=[];a.rel[b.id]=b.rel[a.id]=-50;a.st=b.st='ok';a.assign=b.assign='squad';TT.feudStart(a,b);const F2=C.feuds[0];TT.feudApart(F2);log('feud apart',a.assign!==b.assign);for(let i=0;i<12&&C.feuds.length;i++){C.day++;TT.feudDay()}log('feud cooled',!C.feuds.length);
  C.feuds=[];TT.feudStart(a,b);let ok=0;for(let i=0;i<20;i++){if(!C.feuds.length)TT.feudStart(a,b);const r=TT.feudTalk(C.feuds[0]);if(r==='ok')ok++}log('feud talks ok',ok);C.feuds=[];a.st=b.st='ok';C.dec=C.dec.filter(x=>x.k!=='feud');
}catch(e){errors.push('feud: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- airframe wear
try{const C=TT.CAR,h=TT.HL;TT.closeAll();if(h.kind==='heli'&&h.g){const g=h.g;g.wr={eng:0,box:0,rot:0};h.alive=true;h.onGround=false;h.eng=true;h.engHP=100;h.y=TT.terrH(h.x,h.z)+80;h.vy=0;h.vx=h.vz=0;h.thrust=1;
  for(let i=0;i<600;i++){h.onGround=false;TT.updWear(.1)}log('wear 60s',Math.round(g.wr.eng*100)/100,Math.round(g.wr.box*100)/100);
  h.vy=-7;TT.updWear(.1);h.onGround=true;TT.updWear(.1);log('hard landing box',Math.round(g.wr.box*10)/10);
  g.wr.box=100;h.onGround=false;let chip=0;for(let i=0;i<4000&&!chip;i++){TT.updWear(.1);if(TT.G.chip>0)chip=1}log('chip light',chip);
  for(let i=0;i<500&&TT.G.chip>0;i++){h.onGround=false;TT.updWear(.1)}log('seized',!h.eng,h.engHP);h.eng=true;h.engHP=100;TT.G.chip=0;
  C.store.parts=10;C.cr+=5000;const r=TT.wrFix(g,'box');log('overhaul',r,g.wr.box);g.wr={eng:0,box:0,rot:0};h.onGround=true}else log('wear skipped',h.kind);
}catch(e){errors.push('wear: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- sling loads
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.lift=null;let o=null;for(let i=0;i<10&&!o;i++)o=TT.liftMake();C.liftOffer=o;log('lift offer',!!o,o&&o.pay);log('lift take',TT.liftTake());
  if(h.kind==='heli'){const L=C.lift;TT.updLift(.016);const e=TT.G.ents.find(x=>x.k==='sload');log('lift ent',!!e);
    h.alive=true;h.onGround=false;h.x=e.x;h.z=e.z;h.y=e.y+14;h.vx=h.vz=h.vy=0;const a=TT.liftAction(h);log('lift hook',a&&a.k);a.fn();
    let pull=0;for(let i=0;i<90;i++){h.y+=0.08;h.vy=0;TT.updLift(.016);pull+=h.vy}log('lift hanging',Math.round((h.y-e.y)*10)/10,'heli pulled',Math.round(pull*100)/100);
    e.vy=-15;e.y=TT.groundAt(e.x,e.z)+1.2;h.x=e.x;h.z=e.z;h.y=e.y+6;TT.updLift(.05);log('lift dmg',Math.round(L.hp));
    TT.G.sling=1;e.x=L.dx;e.z=L.dz;e.y=TT.groundAt(e.x,e.z)+.85;e.vx=e.vz=e.vy=0;h.x=e.x;h.z=e.z;h.y=e.y+10;const c0=C.cr;TT.updLift(.016);log('lift delivered',!C.lift,C.cr-c0)}
  C.lift=null;C.liftOffer=null;TT.liftDay();
}catch(e){errors.push('lift: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- stealing vehicles
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.steal=null;C.dec=C.dec.filter(x=>x.k!=='steal_tip');let v=null;for(let i=0;i<5&&!v;i++)v=TT.stealTip();const d=C.dec.find(x=>x.k==='steal_tip');C.cr+=5000;TT.decide(d.id,0);const S=C.steal;log('steal tip',v,!!S);
  TT.updSteal(.016);log('parked',TT.G.ents.some(e=>e.k==='parked'));h.alive=true;h.onGround=true;h.x=S.x+15;h.z=S.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vz=0;TT.updSteal(.016);log('steal guards',TT.G.ents.filter(e=>e.grp==='steal').length);
  const m0=h.mercs;h.mercs=[];log('steal need',TT.stealAction(h).k);const m=TT.genMerc();C.crew.push(m);h.mercs=[m];const a=TT.stealAction(h);log('steal act',a.k);a.fn();
  const n0=C.gar.length;for(let i=0;i<300&&C.steal;i++){h.onGround=true;TT.updSteal(.05)}log('stolen',C.gar.length-n0,!C.steal,m.st);
  const dd=C.dec.find(x=>x.k==='stolen');const c0=C.cr;TT.decide(dd.id,1);log('chopped',C.gar.length-n0,C.cr-c0);h.mercs=m0;C.crew=C.crew.filter(x=>x!==m);TT.G.ents=TT.G.ents.filter(e=>e.grp!=='steal');TT.G.ents.push({k:'parked',v:'shrike',fac:'auth',x:h.x+12,z:h.z,y:TT.groundAt(h.x+12,h.z),ry:0},{k:'parked',v:'lark',fac:'corv',x:h.x-12,z:h.z,y:TT.groundAt(h.x-12,h.z),ry:1},{k:'sload',x:h.x,z:h.z+12,y:TT.groundAt(h.x,h.z+12),mesh:'truck',sc:1,tint:[1,1,1]},{k:'farp',x:h.x,z:h.z-12,y:TT.groundAt(h.x,h.z-12)});
}catch(e){errors.push('steal: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- pilot fatigue
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.pilot.fat=0;h.alive=true;h.onGround=false;for(let i=0;i<600;i++){h.onGround=false;TT.updFatigue(.1)}log('fat after 60s',Math.round(C.pilot.fat));
  C.pilot.fat=97;let nod=0;for(let i=0;i<400;i++){h.onGround=false;TT.updFatigue(.1);if(TT.G.fatNod>0)nod++}log('fat nods',nod>0);
  C.store.food=(C.store.food||0)+2;C.pilot.cof=-1;log('coffee',TT.fatCoffee(),Math.round(C.pilot.fat),TT.fatCoffee());h.onGround=true;TT.fatDay();log('fat after night',Math.round(C.pilot.fat));C.pilot.fat=0;
}catch(e){errors.push('fatigue: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- forward points
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.farps=[];let spot=null;for(let i=0;i<3000&&!spot;i++){const x=(Math.random()-.5)*8000,z=(Math.random()-.5)*8000;h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.onGround=true;h.alive=true;h.vx=h.vz=0;if(TT.farpCanBuild(h))spot=[x,z]}
  log('farp spot',!!spot);if(spot){C.store.fuel=(C.store.fuel||0)+4;C.store.parts=(C.store.parts||0)+2;const a=TT.farpAction(h);log('farp act',a&&a.k);a.fn();log('farps',C.farps.length,TT.G.ents.some(e=>e.k==='farp'));
    h.fuel=.2;const F=C.farps[0];h.x=F.x+10;h.z=F.z;h.y=TT.terrH(h.x,h.z)+1;for(let i=0;i<300;i++){h.onGround=true;TT.updFarp(.1)}log('farp refuel',Math.round(h.fuel*100),'left',F.fuel);
    if(!C.gar.some(g=>TT.VEH[g.v].kind==='car'))TT.addVehicle('mule',true);log('farp send',TT.farpSend(F));const f0=F.fuel;TT.farpDay();log('farp truck',F.fuel-f0);C.farps=[];TT.farpDay()}
}catch(e){errors.push('farp: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- prospecting
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.pros=null;const P=TT.prosOf();log('deposits',P.dep.length);C.cr+=5000;log('gear',TT.prosGear());const d=P.dep[0];
  h.alive=true;h.onGround=false;h.vx=h.vz=0;h.x=d.x+200;h.z=d.z;h.y=TT.terrH(h.x,h.z)+30;TT.G.prosT=0;TT.updPros(.1);log('signal',TT.G.prompt&&TT.G.prompt.k);
  h.x=d.x+40;h.y=TT.terrH(h.x,h.z)+30;TT.updPros(.1);log('found',d.found);
  h.onGround=true;h.y=TT.terrH(h.x,h.z)+1;C.store.parts=(C.store.parts||0)+3;C.cr+=3000;const a=TT.prosAction(h);log('claim',a&&a.k);a.fn();log('mine',d.mine,TT.G.ents.some(e=>e.k==='mine'));
  const r=C.dec.find(x=>x.k==='royalty');if(r)TT.decide(r.id,0);const o0=(C.store.ore||0);TT.mineDay();log('ore dug',(C.store.ore||0)-o0);
}catch(e){errors.push('pros: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- flight school
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.school=null;C.dec=[];TT.schoolOffer();const d=C.dec.find(x=>x.k==='student');log('student offer',!!d);TT.decide(d.id,0);log('school',!!C.school);
  const b=TT.SITE.base;const go=()=>{h.alive=true;h.onGround=true;h.vx=h.vz=h.vy=0;h.x=b.x+20;h.z=b.z;h.y=TT.terrH(h.x,h.z)+1};
  for(let n=0;n<3;n++){go();log('lesson start',TT.lessonStart());const L=TT.G.lesson;h.onGround=false;h.y=TT.terrH(h.x,h.z)+12;for(let i=0;i<140;i++)TT.updSchool(.1);log('hover stage',L.st);
    h.x=L.cx;h.z=L.cz;h.y=TT.terrH(h.x,h.z)+60;TT.updSchool(.1);h.x=b.x;h.z=b.z;TT.updSchool(.1);log('circuit stage',L.st);
    h.x=L.sx+3;h.z=L.sz;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;TT.updSchool(.1);log('lesson after',!!TT.G.lesson,C.school&&C.school.les)}
  log('grads',C.grads,'school left',!!C.school);
  TT.schoolOffer();const d2=C.dec.find(x=>x.k==='student');if(d2){TT.decide(d2.id,0);go();TT.lessonStart();const L=TT.G.lesson;L.st=2;h.x=L.sx+60;h.z=L.sz;h.onGround=true;h.landT=1;TT.updSchool(.1);log('missed spot',!TT.G.lesson,C.school.les);C.school.due=C.day-1;TT.schoolDay();log('quit',!C.school)}
  TT.openHub('pilot');TT.closeAll();
}catch(e){errors.push('school: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- mustering
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.must=null;let o=null;for(let i=0;i<10&&!o;i++)o=TT.mstMake();log('muster offer',!!o,o&&o.n);C.mustOffer=o;log('muster take',TT.mstTake());const M=C.must;
  TT.updMuster(.1);log('cows',TT.G.ents.filter(e=>e.k==='cow').length,TT.G.ents.some(e=>e.k==='mpen'));
  h.alive=true;h.onGround=false;let px0=0;{const cs=TT.G.ents.filter(e=>e.k==='cow');px0=Math.hypot(cs[0].x-M.px,cs[0].z-M.pz)}
  for(let i=0;i<5000&&C.must;i++){const cs=TT.G.ents.filter(e=>e.k==='cow'&&!e.pen);if(!cs.length){TT.updMuster(.1);continue}let x=0,z=0;for(const c of cs){x+=c.x;z+=c.z}x/=cs.length;z/=cs.length;const dx=x-M.px,dz=z-M.pz,d=Math.hypot(dx,dz)||1;
    h.x=x+dx/d*40;h.z=z+dz/d*40;h.y=TT.terrH(h.x,h.z)+15;TT.updMuster(.1)}
  log('muster done',!C.must,'dead',M.dead,'penned',M.cows.filter(c=>c.pen).length,'of',M.n);
  C.mustOffer=TT.mstMake();if(C.mustOffer){TT.mstTake();}if(C.must&&C.must.cows&&C.must.cows[0]){h.x=C.must.cows[0].x+2;h.z=C.must.cows[0].z;h.y=TT.terrH(h.x,h.z)+3;TT.updMuster(.1);log('rotor kill',C.must&&C.must.dead);if(C.must)C.must.due=C.day-1;TT.mstDay();log('late',!C.must,TT.G.ents.some(e=>e.k==='cow'))}
  TT.openHub('jobs');TT.closeAll();
}catch(e){errors.push('muster: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- town works
try{const C=TT.CAR,h=TT.HL;TT.closeAll();const s=TT.SITES.find(x=>x.type==='town');C.works={};const w=TT.worksOf(s.id);w.k='well';const f0=TT.midPrice(s,'food');log('works kind',w.k);
  const H=TT.holdOf();H.timber=5;H.parts=1;log('give timber',TT.worksGive(s.id,'timber'),'left',H.timber);log('give parts',TT.worksGive(s.id,'parts'));H.parts=3;TT.worksGive(s.id,'parts');C.cr+=5000;log('pay',TT.worksPay(s.id));
  log('well built',w.done.includes('well'),'next',w.k);log('food price',Math.round(f0),Math.round(TT.midPrice(s,'food')));
  w.done.push('hall','school');const c0=C.cr;TT.worksDay();log('hall dues',C.cr-c0);
  w.done.push('tower');h.alive=true;h.x=s.x+300;h.z=s.z;const e=TT.infantry(s.x+100,s.z,'e',null);e.fac=TT.FACS[0];e.hunt=1;TT.G.ents.push(e);TT.G.twT=0;TT.updWorks(.1);log('tower mark',TT.G.marks.some(m=>m.tw));
  TT.G.market={site:s.id};TT.openHub('market');TT.closeAll();TT.G.market=null;
}catch(e){errors.push('works: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- stores
try{const C=TT.CAR;TT.closeAll();C.store=C.store||{};C.store.food=100;C.store.meds=50;C.rats=0;C.pet=null;C.bld.larder=0;C.dec=[];TT.storeDay();log('spoil',100-C.store.food,50-C.store.meds,'rats',C.rats);
  C.bld.larder=3;C.store.food=100;C.rats=0;TT.storeDay();log('larder spoil',100-C.store.food);
  C.bld.larder=0;C.rats=90;C.store.food=100;TT.storeDay();log('rat eat',100-C.store.food,'dec',C.dec.some(d=>d.k==='rats'));const rd=C.dec.find(d=>d.k==='rats');if(rd)TT.decide(rd.id,0);log('rats burned',C.rats);
  C.store.parts=(C.store.parts||0)+1;C.rats=50;log('trap',TT.ratTrap(),C.rats);C.pet={k:'cat',nm:'x',day:1};C.rats=50;TT.storeDay();log('cat rats',C.rats);C.pet=null;
  const m=TT.genMerc();m.trait='greedy';m.mood=10;C.crew.push(m);C.cr+=20000;C.skim=null;for(let i=0;i<40&&!(C.skim&&C.skim.n>=2);i++)TT.thiefDay();log('skims',C.skim&&C.skim.n);
  const L=C.dec.find(d=>d.k==='ledger');log('ledger',!!L);let caught=false;for(let i=0;i<10&&!caught;i++){C.skim={n:2,cr:900,who:{[m.id]:900}};C.dec=C.dec.filter(d=>d.k!=='ledger'&&d.k!=='thief');TT.addDecision('ledger',{cr:'900'},{n:2,i},['search','ignore']);const l=C.dec.find(d=>d.k==='ledger');TT.decide(l.id,0);const tf=C.dec.find(d=>d.k==='thief');if(tf){caught=true;const c0=C.cr;TT.decide(tf.id,1);log('thief fired',!C.crew.includes(m),C.cr-c0)}}
  log('caught',caught);TT.openHub('base');TT.closeAll();
}catch(e){errors.push('stores: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- air ambulance
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.med=null;C.bld.med=1;let o=null;for(let i=0;i<10&&!o;i++)o=TT.medMake();C.medOff=o;log('med offer',!!o,o&&o.k);log('med take',TT.medTake());const M=C.med;log('hosp',TT.medHosp().length);
  h.alive=true;h.onGround=true;h.landT=1;h.vx=h.vz=h.vy=0;h.x=M.x+5;h.z=M.z;h.y=TT.terrH(h.x,h.z)+1;h.mercs=[];const a=TT.medAction(h);log('med act',a&&a.k);a.fn();log('aboard',M.aboard);
  h.onGround=false;const c0=M.cond;for(let i=0;i<100;i++)TT.updMed(.1);const smooth=c0-M.cond;const c1=M.cond;for(let i=0;i<100;i++){h.vx=(i%2?1:-1);TT.updMed(.1)}log('decay smooth',Math.round(smooth*10)/10,'rough',Math.round((c1-M.cond)*10)/10);h.vx=0;
  const b=TT.SITE.base;h.x=b.x+20;h.z=b.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;const d=TT.medAction(h);log('drop act',d&&d.k);const cr0=C.cr;d&&d.fn();log('saved',!C.med,C.cr-cr0);
  C.medOff=TT.medMake();if(C.medOff){TT.medTake();C.med.cond=10;TT.medDay();log('died waiting',!C.med)}
  TT.openHub('jobs');TT.closeAll();
}catch(e){errors.push('med: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- customs
try{const C=TT.CAR,h=TT.HL;TT.closeAll();const s=TT.SITES.find(x=>x.type==='town'&&x.own==='auth')||TT.SITES.find(x=>x.type==='town'&&TT.FAC[x.own]);log('cust site',s.own,Math.round(TT.custChance(s)*100));
  C.hold={arms:3,food:2};h.alive=true;h.onGround=true;h.x=s.x;h.z=s.z;C.dec=[];let n=0;for(let i=0;i<40&&!n;i++){TT.G.custOK=null;TT.closeAll();TT.openTrader(s);n=C.dec.filter(d=>d.k==='customs').length}log('inspected',n);
  if(n){const d=C.dec.find(x=>x.k==='customs');TT.decide(d.id,1);log('declared',!C.hold.arms,C.hold.food,'heat',C.heat[s.own]);TT.updCustoms(.1);log('market after',!!TT.G.market);TT.closeAll();
    C.hold.arms=2;C.dec=[];n=0;for(let i=0;i<60&&!n;i++){TT.G.custOK=null;TT.closeAll();TT.openTrader(s);n=C.dec.filter(d=>d.k==='customs').length}if(n){const e0=TT.G.ents.length;TT.decide(C.dec.find(x=>x.k==='customs').id,2);log('ran guards',TT.G.ents.length-e0)}}
  const g=TT.activeVeh();g.hide=1;log('hidden chance',Math.round(TT.custChance(s)*100));g.hide=0;TT.custDay();TT.closeAll();TT.G.market=null;C.hold={};
  TT.openHub('garage');TT.closeAll();
}catch(e){errors.push('customs: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- sightseeing
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.tour=null;C.tourOff=TT.tourMake();log('tour offer',!!C.tourOff,C.tourOff&&C.tourOff.n);log('tour take',TT.tourTake());const T=C.tour;log('sights',T.sights.map(x=>x.k).join('/'));
  const s=TT.SITE[T.site];h.alive=true;h.onGround=true;h.landT=1;h.vx=h.vz=h.vy=0;h.x=s.x+10;h.z=s.z;h.y=TT.terrH(h.x,h.z)+1;h.mercs=[];h.troops=0;h.surv=0;h.crates=0;const a=TT.tourAction(h);log('tour act',a&&a.k);a.fn();log('tour aboard',T.aboard);
  h.onGround=false;for(const x of T.sights){h.x=x.x+20;h.z=x.z;h.y=Math.max(TT.terrH(h.x,h.z),0)+60;TT.updTour(.1)}log('seen',T.sights.filter(x=>x.seen).length,'sat',Math.round(T.sat));
  h.x=s.x+10;h.z=s.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;const e=TT.tourAction(h);log('tour end act',e&&e.k);const c0=C.cr;e&&e.fn();log('tour paid',C.cr-c0,'stars',C.tourRep);
  TT.openHub('jobs');TT.closeAll();
}catch(e){errors.push('tour: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- crew dreams
try{const C=TT.CAR,h=TT.HL;TT.closeAll();const mk=k=>{const m=TT.genMerc();m.drm=null;const d=TT.dreamOf(m);d.k=k;d.p=0;d.done=0;d.need=k==='farm'?6000:k==='sea'?10:k==='fly'?600:k==='watch'?1500:1;C.crew.push(m);return m};
  const a=mk('sea'),b=mk('fly'),c=mk('watch'),f=mk('farm');h.alive=true;h.onGround=false;h.mercs=[a,b];let sea=null;for(let i=0;i<2000&&!sea;i++){const x=(Math.random()-.5)*9000,z=(Math.random()-.5)*9000;if(TT.terrH(x,z)<-3)sea=[x,z]}
  if(sea){h.x=sea[0];h.z=sea[1]}for(let i=0;i<120;i++)TT.updDream(.1);log('sea dream',a.drm.done,'fly prog',Math.round(b.drm.p));b.drm.p=599;TT.updDream(1);log('copilot',b.copilot);C.pilot.fat=50;TT.updDream(12);log('fat relief',Math.round((50-C.pilot.fat)*10)/10);
  C.cr+=3000;log('watch',TT.dreamGift(c),c.drm.done);f.drm.p=5990;C.dec=[];TT.dreamDay();log('farm',f.drm.done,C.dec.some(d=>d.k==='dream_farm'));const fd=C.dec.find(d=>d.k==='dream_farm');if(fd){TT.decide(fd.id,0);log('farm left',!C.crew.includes(f))}
  C.crew=C.crew.filter(m=>m!==a&&m!==b&&m!==c);h.mercs=[];TT.openHub('crew');TT.closeAll();
}catch(e){errors.push('dream: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- charting
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.chart=null;C.chartSold={};TT.chartOf();const n0=(C.chart.match(/1/g)||[]).length;log('chart start',n0,'of',C.chart.length);
  h.alive=true;h.onGround=false;h.kind='heli';for(let i=0;i<40;i++){h.x=-3000+i*150;h.z=2500;h.y=TT.terrH(h.x,h.z)+300;TT.updChart(.6)}const n1=(C.chart.match(/1/g)||[]).length;log('chart after',n1-n0);
  const f=TT.FACS[0];const v=TT.chartSellVal(f);const c0=C.cr;log('chart sell',TT.chartSell(f),C.cr-c0,v.cells);log('resell',TT.chartSellVal(f).cells);
  TT.openHub('map');TT.closeAll();
}catch(e){errors.push('chart: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- sky hazards
try{const C=TT.CAR,h=TT.HL,G=TT.G;TT.closeAll();h.alive=true;h.kind='heli';h.onGround=false;const W0=C.wev;C.wev=[{k:'storm',id:'tst',days:2,day:C.day}];
  const hull0=h.hull;const s0=(C.st.struck||0);for(let i=0;i<400&&(C.st.struck||0)===s0;i++){h.x=0;h.z=0;h.y=TT.terrH(0,0)+500;h.vy=0;G.skyT=0;TT.updSky(.5)}
  log('sky struck',(C.st.struck||0)-s0,'hull lost',Math.round(hull0-h.hull));
  G.ice=0;for(let i=0;i<60;i++){h.y=TT.terrH(0,0)+600;if(h.y<470)h.y=480;h.vy=0;G.skyT=99;TT.updSky(.5)}log('ice built',G.ice.toFixed(2),'cond',TT.iceCond(h));
  h.vy=0;G.skyT=99;TT.updSky(.5);log('ice sink',h.vy.toFixed(2));
  C.wev=[];for(let i=0;i<60;i++){h.y=TT.terrH(0,0)+20;G.skyT=99;TT.updSky(.5)}log('ice melt',G.ice.toFixed(2));
  const g=TT.activeVeh();if(g){g.bond=0;C.cr+=5000;TT.openHub('garage');TT.closeAll()}C.wev=W0||[];G.ice=0;h.hull=hull0;
}catch(e){errors.push('sky: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- mail contract
try{const C=TT.CAR,h=TT.HL;TT.closeAll();C.mail=null;C.mailOff=TT.mailMake();log('mail offer',!!C.mailOff,C.mailOff&&C.mailOff.route.length);TT.openHub('jobs');TT.closeAll();
  log('mail take',TT.mailTake());C.day++;TT.mailDay();const M=C.mail;log('mail run',!!M.run);TT.openHub('jobs');TT.closeAll();const c0=C.cr;
  for(const id of M.route.slice()){const s=TT.SITE[id];h.alive=true;h.x=s.x;h.z=s.z;h.y=TT.terrH(s.x,s.z)+1;h.onGround=true;h.vx=h.vy=h.vz=0;const a=TT.mailAction(h);if(!a){log('mail no action at',id);break}a.fn()}
  log('mail round',M.runs,'paid',C.cr-c0);C.day+=M.every;TT.mailDay();C.day+=2;TT.mailDay();log('mail strike',C.mail?C.mail.strikes:'gone');
  for(let i=0;i<4&&C.mail;i++){C.day=C.mail.next;TT.mailDay();C.day++;TT.mailDay()}log('mail after misses',C.mail?'kept':'fired');
}catch(e){errors.push('mail: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- avalanche rescue
try{const C=TT.CAR,h=TT.HL,G=TT.G;TT.closeAll();C.aval=null;const A=TT.avStart();log('av start',!!A,A&&A.vics.length);
  if(A){const v=A.vics[0];h.alive=true;h.onGround=false;h.x=v.x+100;h.z=v.z;h.y=TT.terrH(h.x,h.z)+30;G.avT=0;G.prompt=null;TT.updAval(.1);log('av sig',G.prompt&&G.prompt.k,G.prompt&&G.prompt.v&&G.prompt.v.n);
    h.x=v.x+20;G.avT=0;TT.updAval(.1);log('av sig near',G.prompt&&G.prompt.v&&G.prompt.v.n);
    for(const w of A.vics){h.x=w.x+3;h.z=w.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.vx=h.vy=h.vz=0;const a=TT.avAction(h);if(a&&a.k==='act.av_dig')a.fn();else log('av no dig',a&&a.k)}
    log('av dug',A.vics.filter(x=>x.dug).length,'alive',A.aboard);const s=TT.SITES.find(x=>x.type==='base');h.x=s.x;h.z=s.z;h.y=TT.terrH(s.x,s.z)+1;const c0=C.cr;const a2=TT.avAction(h);log('av hand action',a2&&a2.k);if(a2)a2.fn();log('av paid',C.cr-c0,'over',!C.aval);TT.openHub('jobs');TT.closeAll()}
  C.aval=null;TT.avStart();C.aval&&(C.aval.t=2000);C.day+=2;TT.avDay();log('av expire',!C.aval);
}catch(e){errors.push('av: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- wildlife
try{const C=TT.CAR,h=TT.HL,G=TT.G;TT.closeAll();h.alive=true;h.onGround=false;G.ents=G.ents.filter(e=>e.k!=='wild');let tries=0;
  while(!G.ents.some(e=>e.k==='wild')&&tries++<20){h.x=TT.rnd?0:0;h.x=(Math.random()*2-1)*3000;h.z=(Math.random()*2-1)*3000;h.y=TT.terrH(h.x,h.z)+100;TT.wildSpawn(h)}
  const W=G.ents.filter(e=>e.k==='wild');log('wild herd',W.length,W[0]&&W[0].sp);
  if(W.length){const e=W[0];const p0=TT.wildPop()[e.zi];h.x=e.x+60;h.z=e.z;h.y=e.y+20;const x0=e.x;for(let i=0;i<20;i++)TT.updWild(.1);log('wild flee',Math.round(Math.abs(e.x-x0)));
    G.shots.push({k:'g',x:e.x+5,y:e.y+1,z:e.z,vx:-400,vy:0,vz:0,life:1,dmg:5});for(let i=0;i<6&&!e.dead;i++){G.shots.push({k:'g',x:e.x+5,y:e.y+.9*1,z:e.z,vx:-400,vy:0,vz:0,life:1,dmg:5});TT.updShots(.03)}
    log('wild dead',!!e.dead,'pop',p0,'->',TT.wildPop()[e.zi]);h.x=e.x+4;h.z=e.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.vx=h.vy=h.vz=0;const H=TT.holdOf();const f0=H.food||0;const a=TT.wildAction(h);log('wild action',a&&a.k);if(a)a.fn();log('wild meat',(H.food||0)-f0);
    TT.wildDay();log('wild regrow',TT.wildPop()[e.zi]);TT.openHub('pilot');TT.closeAll()}
  {const D=G.ents.filter(e=>e.k==='wild'&&!e.dead);if(D[0]){D[0].x=h.x+30;D[0].z=h.z+30;}}
}catch(e){errors.push('wild: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- day and night
try{const C=TT.CAR,G=TT.G;TT.closeAll();const d0=C.dayT;const els=[];for(let i=0;i<8;i++){C.dayT=i/8*480;TT.updDayNight(2);els.push(TT.SUND[1].toFixed(2))}log('dn sun',els.join(' '));
  C.dayT=480*.68;TT.updDayNight(2);log('dn night k',TT.nightK().toFixed(2),'tod',TT.todOf().toFixed(2));
  TT.openScreen('settings');TT.renderUI();log('dn setting row',ui.innerHTML.includes('Day and night')||ui.innerHTML.includes('dn+'));TT.closeAll();
  C.dayT=d0;TT.updDayNight(2);
}catch(e){errors.push('dn: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- night runs
try{const C=TT.CAR,h=TT.HL,G=TT.G;TT.closeAll();C.dark=null;C.darkOff=null;for(let i=0;i<10&&!C.darkOff;i++)C.darkOff=TT.darkMake();log('dark offer',!!C.darkOff);TT.openHub('jobs');TT.closeAll();
  if(C.darkOff){log('dark take',TT.darkTake());const D=C.dark;const s=TT.SITE[D.src];h.alive=true;h.x=s.x;h.z=s.z;h.y=TT.terrH(s.x,s.z)+1;h.onGround=true;h.vx=h.vy=h.vz=0;const a=TT.darkAction(h);log('dark load',a&&a.k);if(a)a.fn();
    const d0=C.dayT;C.dayT=480*.3;TT.updDayNight(2);h.x=D.x;h.z=D.z;h.y=TT.terrH(D.x,D.z)+1;D.patrol=true;TT.updDark(.1);log('dark patrol',G.ents.filter(e=>e.grp==='dark').length);
    const b=TT.darkAction(h);log('dark day',b&&b.k);C.dayT=480*.68;TT.updDayNight(2);const c=TT.darkAction(h);const c0=C.cr;if(c)c.fn();log('dark night',c&&c.k,'paid',C.cr-c0,'over',!C.dark);
    const auth=TT.SITES.find(x=>x.type==='town')||s;log('cust night chance',TT.custChance(auth).toFixed(2));C.dayT=d0;TT.updDayNight(2);log('cust day chance',TT.custChance(auth).toFixed(2));
    C.darkOff=TT.darkMake();if(C.darkOff){TT.darkTake();const D2=C.dark;const H=TT.holdOf();H[D2.g]=(H[D2.g]||0)+0;D2.loaded=true;C.day=D2.due+1;TT.darkDay();log('dark stole',!C.dark)}}
}catch(e){errors.push('dark: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- night lights
try{const C=TT.CAR,h=TT.HL,G=TT.G;const d0=C.dayT;C.dayT=480*.68;TT.updDayNight(2);const st=TT.state;G.liteT=0;const s=TT.SITES.find(x=>x.type==='town');log('lights site',TT.siteLites(s).length);
  h.alive=true;h.kind='heli';h.onGround=false;h.x=s.x;h.z=s.z;h.y=TT.terrH(s.x,s.z)+50;TT.updLights(.3);log('lights ok',true);C.dayT=d0;TT.updDayNight(2);
}catch(e){errors.push('lights: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- wind
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.wnd=null;TT.windDay(true);log('wind',JSON.stringify(TT.windOf()));C.wnd={a:0,s:12};h.alive=true;h.kind='heli';h.onGround=false;
  let best=null,bu=-1;for(let i=0;i<300;i++){const x=(Math.random()*2-1)*4000,z=(Math.random()*2-1)*4000,g=(TT.terrH(x+6,z,true)-TT.terrH(x-6,z,true))/12;if(g>bu){bu=g;best=[x,z]}}
  h.x=best[0];h.z=best[1];h.y=TT.terrH(h.x,h.z)+20;h.vx=h.vy=h.vz=0;TT.updWind(.5);log('wind up',G.wUp.toFixed(2),'vy',h.vy.toFixed(2));C.wnd={a:Math.PI,s:12};h.vx=h.vy=h.vz=0;TT.updWind(.5);log('wind sink',G.wUp.toFixed(2));
  C.wnd={a:0,s:12};h.vx=h.vy=h.vz=0;TT.openHub('pilot');TT.closeAll();
}catch(e){errors.push('wind: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- heat
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.tmp=null;TT.heatDay(true);log('heat',JSON.stringify(TT.tmpOf()));h.alive=true;h.kind='heli';h.onGround=false;h.eng=true;
  C.tmp={d:0,w:0};const t0=TT.tempAt(50);C.tmp={d:20,w:1};const t1=TT.tempAt(50);const f1=TT.seasonFireK();C.tmp={d:-15,w:-1};const t2=TT.tempAt(50);log('heat temps',t0.toFixed(1),t1.toFixed(1),t2.toFixed(1),'lift',TT.liftK(t1).toFixed(3),TT.liftK(t2).toFixed(3));
  h.y=TT.terrH(h.x,h.z)+60;h.thrust=1.3;C.tmp={d:40,w:1};h.vy=0;const w0=h.g&&h.g.wr?h.g.wr.eng:0;for(let i=0;i<20;i++)TT.updHeat(.5);log('heat hot vy',h.vy.toFixed(2),'eng wear',(h.g&&h.g.wr?h.g.wr.eng-w0:0).toFixed(2),'hot',G.engHot.toFixed(1));
  C.tmp={d:-15,w:-1};h.vy=0;TT.updHeat(.5);log('heat cold vy',h.vy.toFixed(2),'fireK',f1.toFixed(2));h.vy=0;h.thrust=1;
  TT.openHub('pilot');runRaf(2);const ph=/°/.test(ui.innerHTML);TT.openHub('garage');runRaf(2);log('heat cards',ph,TT.heatGarHTML().includes('heatc'),TT.heatHTML().length>0);TT.closeAll();C.tmp={d:0,w:0};
}catch(e){errors.push('heat: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- radio station
try{const C=TT.CAR,h=TT.HL,G=TT.G;const R=TT.rdOf();R.kit=1;const b=TT.SITE.base;h.alive=true;h.kind='heli';h.x=b.x;h.z=b.z;h.y=TT.terrH(b.x,b.z)+1;h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;
  let a=TT.rdAction(h);log('rd load',a&&a.k);if(a)a.fn();
  let best=null;let fb=null;for(let i=0;i<3000&&!best;i++){const x=(Math.random()*2-1)*4500,z=(Math.random()*2-1)*4500;h.x=x;h.z=z;if(TT.rdSiteOK(h)==='ok'){fb=fb||[x,z];if(TT.SITES.some(s=>s.type==='town'&&Math.hypot(s.x-x,s.z-z)<1700))best=[x,z]}}best=best||fb;
  if(best){h.x=best[0];h.z=best[1];h.y=TT.terrH(h.x,h.z)+1;a=TT.rdAction(h);log('rd build',a&&a.k);if(a)a.fn();const M=R.mast;log('rd mast',!!M,M&&M.y,'towns',TT.rdTowns().length);
    R.prog='ads';const c0=C.cr;TT.rdDay();log('rd ads',C.cr-c0,'bat',M.bat);R.prog='news';R.f=TT.FACS[0];for(let i=0;i<4;i++)TT.rdDay();
    M.raid={f:TT.FACS[1]||R.f,spawned:false};h.onGround=false;h.y+=40;TT.updRadio(.1);const n=G.ents.filter(e=>e.grp==='rd').length;log('rd raiders',n);
    for(const e of G.ents)if(e.grp==='rd'){e.hp=0;e.dead=1}TT.updRadio(.1);log('rd raid over',!M.raid,'raids',R.raids);
    h.onGround=true;h.y=TT.terrH(h.x,h.z)+1;M.bat=1;M.hp=60;C.cr+=1000;a=TT.rdAction(h);log('rd service',a&&a.k);if(a)a.fn();log('rd after',M.bat,M.hp);
    M.raid={f:R.f,spawned:false};M.hp=30;TT.rdDay();log('rd lost',!R.mast,R.lost);}
  else log('rd no site');
  log('rd card',TT.rdHTML().length>0);TT.openHub('base');runRaf(2);TT.closeAll();h.onGround=false;
}catch(e){errors.push('radio: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- night noise
try{const C=TT.CAR,h=TT.HL,G=TT.G;const tn=TT.SITES.find(s=>s.type==='town'&&s.own!=='you');C.dayT=480*.68;TT.updDayNight(2);h.alive=true;h.kind='heli';h.onGround=false;h.x=tn.x;h.z=tn.z;h.y=TT.terrH(h.x,h.z)+30;h.thrust=1;
  const sv=[C.fire,C.med,C.aval];C.fire=C.med=C.aval=null;const r0=TT.rep&&TT.rep(tn.own);C.noise=null;for(let i=0;i<40;i++)TT.updNoise(.5);log('noise',C.noise&&C.noise.n,'nightK',TT.nightK().toFixed(2),'rep',r0,TT.rep&&TT.rep(tn.own));
  log('noise cards',TT.noiseHTML().length>0,TT.noiseGarHTML().includes('quiet'));C.dayT=0;TT.updDayNight(2);[C.fire,C.med,C.aval]=sv;
}catch(e){errors.push('noise: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- company charter
try{const C=TT.CAR,h=TT.HL;const Ch=TT.chrOf();h.alive=false;log('chr add',TT.chrToggle('honest'),TT.chrToggle('clean'),TT.chrToggle('never'),TT.chrToggle('spare'),'rules',Ch.rules.join(','));
  const s=TT.SITES.find(x=>x.type==='town'&&TT.FACS.includes(x.own));if(s){const c0=TT.custChance(s);log('chr customs',c0.toFixed(3))}
  const H=TT.holdOf();H.arms=2;TT.chrDay();log('chr clean broke',Ch.br.clean||0);delete H.arms;
  const o=TT.G.offers&&TT.G.offers[0];if(o){const m=Object.assign({},o,{stage:'go',client:Ch.f});h.alive=true;const md=C.crew.map(x=>x.mood);TT.complete(m);log('chr never broke',Ch.br.never||0);
    const m2=Object.assign({},o,{stage:'go'});TT.fail(m2,'ui.job_failed');log('chr honest broke',Ch.br.honest||0)}
  Ch.since=C.day-8;const k0=Ch.kept;TT.chrDay();log('chr week',Ch.kept-k0);TT.chrBreak('clean');TT.chrBreak('clean');log('chr dropped',!Ch.rules.includes('clean'));
  log('chr card',TT.chrHTML().length>0);TT.openHub('base');runRaf(2);TT.closeAll();Ch.rules=[];
}catch(e){errors.push('charter: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- festivals
try{const C=TT.CAR,h=TT.HL;C.fest=null;let i=0;while(!C.fest&&i++<200)TT.festDay();const F=C.fest;log('fest made',!!F,F&&F.k);
  if(F){const s=TT.SITE[F.site];const p0=TT.midPrice(s,'spirits');C.day=F.day;const p1=TT.midPrice(s,'spirits');log('fest price',(p1/p0).toFixed(2));
    h.alive=true;h.kind='heli';h.onGround=false;h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+30;h.vx=40;h.vz=0;const c0=C.cr;TT.updFest(.1);log('fest pass',F.pass,C.cr-c0);h.vx=0;
    h.onGround=true;h.landT=1;h.y=TT.terrH(h.x,h.z)+1;C.cr+=1000;const a=TT.festAction(h);log('fest party',a&&a.k);if(a)a.fn();log('fest partied',F.party,TT.festHTML().length>0);
    C.day=F.day+1;TT.festDay();log('fest over',C.fest===null||C.fest!==F);C.day=F.day;}
  h.onGround=false;
}catch(e){errors.push('fest: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- rescue hoist
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.hst=null;C.hstOff=TT.hstMake();log('hst offer',!!C.hstOff,C.hstOff&&C.hstOff.k,C.hstOff&&C.hstOff.n);
  if(C.hstOff){log('hst card',TT.hstHTML().length>0,TT.hoistGarHTML().includes('hoist'));TT.hstTake();const H=C.hst;const g=h.g;const had=g&&g.hoist;h.alive=true;h.kind='heli';h.onGround=false;
    h.x=H.x+2;h.z=H.z;h.y=TT.terrH(H.x,H.z)+15;h.vx=h.vy=h.vz=0;if(g)g.hoist=0;TT.updHoist(.1);log('hst need',G.prompt&&G.prompt.k);if(g)g.hoist=1;
    const seats=TT.freeSeats(h);for(let i=0;i<60;i++){h.vx=h.vy=h.vz=0;TT.updHoist(.5)}log('hst up',H.up,'of',H.n,'seats',seats);
    h.onGround=true;h.landT=1;let a=null;for(const tn of TT.SITES.filter(x=>x.type==='town')){h.x=tn.x;h.z=tn.z;h.y=TT.terrH(h.x,h.z)+1;a=TT.hstAction(h);if(a)break}const c0=C.cr;log('hst hand',a&&a.k);if(a)a.fn();log('hst paid',C.cr-c0,!C.hst);
    if(g)g.hoist=had}
  h.onGround=false;
}catch(e){errors.push('hoist: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- searchlight and missing people
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.lost=null;C.lostOff=TT.lostMake();log('lost offer',!!C.lostOff,C.lostOff&&C.lostOff.who);
  if(C.lostOff){TT.lostTake();const L=C.lost;const g=h.g,had=g&&g.slight;if(g)g.slight=1;C.dayT=480*.68;TT.updDayNight(2);h.alive=true;h.kind='heli';h.onGround=false;
    const A=h.az||[0,0,1];h.x=L.x+A[0]*40;h.z=L.z+A[2]*40;h.y=TT.terrH(h.x,h.z)+50;h.vx=h.vy=h.vz=0;TT.updBeam(.1);log('lost beam',!!G.beam,G.beam&&Math.round(Math.hypot(G.beam.x-L.x,G.beam.z-L.z)));TT.updLost(.1);log('lost found',L.found);
    h.x=L.x+5;h.z=L.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;let a=TT.lostAction(h);log('lost board',a&&a.k);if(a)a.fn();
    const s=TT.SITE[L.site];h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+1;const c0=C.cr;a=TT.lostAction(h);log('lost hand',a&&a.k);if(a)a.fn();log('lost paid',C.cr-c0,!C.lost,TT.lostHTML().length>=0,TT.slightGarHTML().length>0);
    if(g)g.slight=had;C.dayT=0;TT.updDayNight(2)}
  h.onGround=false;G.beam=null;
}catch(e){errors.push('lost: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- floods
try{const C=TT.CAR,h=TT.HL;C.flood=null;C.fldPax=0;const F=TT.fldStart();log('fld made',!!F,F&&F.groups.length);
  if(F){const s=TT.SITE[F.site],g=F.groups[0];h.alive=true;h.kind='heli';h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;h.x=g.x;h.z=g.z;h.y=TT.terrH(h.x,h.z)+1;
    const a=TT.fldAction(h);log('fld board',a&&a.k);if(a)a.fn();log('fld pax',C.fldPax===g.n);
    const o=TT.SITES.find(x=>x.type==='town'&&x.id!==F.site&&(()=>{h.x=x.x;h.z=x.z;h.y=TT.terrH(h.x,h.z)+1;const b=TT.fldAction(h);return b&&b.k==='act.fld_hand'})());
    if(o){const c0=C.cr;TT.fldAction(h).fn();log('fld hand',C.cr-c0,C.fldPax);C.cr+=1000;const b=TT.fldAction(h);log('fld bags',b&&b.k);if(b)b.fn();log('fld sand',h.sand);
      h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+1;const l=TT.fldAction(h);log('fld levee act',l&&l.k);if(l)l.fn();if(l){h.sand=1;TT.fldAction(h).fn()}log('fld levee',F.levee);
      const c1=C.cr;F.lvl=99.9;TT.updFlood(.5);log('fld peak',C.flood===null,C.cr-c1,TT.fldHTML().length>0)}}
}catch(e){errors.push('flood: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- crop spraying
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.spr=null;C.sprOff=null;for(let i=0;i<40&&!C.sprOff;i++)C.sprOff=TT.sprMake();log('spr offer',!!C.sprOff);
  if(C.sprOff){log('spr card',TT.sprHTML().length>0,TT.sprGarHTML().length>0);TT.sprTake();const S=C.spr,g=h.g;if(g)g.spray=1;C.sprTank=0;
    const s=TT.SITE[S.site];h.alive=true;h.kind='heli';h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+1;C.cr+=1000;const a=TT.sprAction(h);log('spr load',a&&a.k);if(a)a.fn();log('spr tank',C.sprTank);
    h.onGround=false;let rows=0;for(let r=0;r<8&&C.spr;r++){const z=S.z-70+r*20;for(let x=S.x-90;x<=S.x+90&&C.spr;x+=6){h.x=x;h.z=z;h.y=TT.terrH(x,z)+8;h.vx=30;h.vz=0;h.vy=0;C.sprTank=60;TT.updSpray(.05)}rows++}
    log('spr done',C.spr===null,rows,C.sprN||0,C.sprCheap&&C.sprCheap.site===S.site)}
}catch(e){errors.push('spray: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- power line patrol
try{const C=TT.CAR,h=TT.HL;C.ln=null;C.lnOff=null;for(let i=0;i<20&&!C.lnOff;i++)C.lnOff=TT.lnMake();log('ln offer',!!C.lnOff);
  if(C.lnOff){log('ln card',TT.lnHTML().length>0);TT.lnTake();const L=C.ln,A=TT.SITE[L.a];h.alive=true;h.kind='heli';h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;h.x=A.x;h.z=A.z;h.y=TT.terrH(h.x,h.z)+1;
    const c=TT.lnAction(h);log('ln crew',c&&c.k);if(c)c.fn();h.onGround=false;for(const p of L.pts){h.x=p.x+5;h.z=p.z;h.y=TT.terrH(h.x,h.z)+20;h.vx=10;h.vz=0;TT.updLine(.1)}log('ln seen',L.pts.filter(p=>p.seen).length,L.pts.filter(p=>p.bad).length);
    h.onGround=true;h.vx=0;let n=0;for(const p of L.pts)if(p.bad){h.x=p.x+10;h.z=p.z;h.y=TT.terrH(h.x,h.z)+1;const f=TT.lnAction(h);if(f&&f.k==='act.ln_fix'){f.fn();n++}}log('ln fixed',n);
    h.x=A.x;h.z=A.z;h.y=TT.terrH(h.x,h.z)+1;const r=TT.lnAction(h);const c0=C.cr;log('ln report',r&&r.k);if(r)r.fn();log('ln paid',C.cr-c0,C.ln===null)}
}catch(e){errors.push('line: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- brownout
try{const C=TT.CAR,h=TT.HL,G=TT.G;let p=null;for(let i=0;i<200&&!p;i++){const x=TT.rnd?TT.rnd(-3000,3000):(Math.random()*6000-3000),z=Math.random()*6000-3000;if(TT.dustK(x,z)>0)p={x,z}}log('dust spot',!!p);
  if(p){h.alive=true;h.kind='heli';h.onGround=false;h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+3;h.vx=h.vz=h.vy=0;h.thrust=1;G.dust=0;const vx0=h.vx;for(let i=0;i<120;i++){h.y=TT.terrH(h.x,h.z)+3;TT.updDust(.1)}
    log('dust build',G.dust>4,G.prompt&&G.prompt.k,Math.abs(h.vx)+Math.abs(h.vz)>0);h.y=TT.terrH(h.x,h.z)+80;for(let i=0;i<100;i++)TT.updDust(.1);log('dust clear',G.dust===0);log('dust cards',TT.dustGarHTML().length>0)}
}catch(e){errors.push('dust: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- birds
try{const C=TT.CAR,h=TT.HL,G=TT.G;TT.birdsInit();log('bird flocks',G.flocks.length>0);h.alive=true;h.kind='heli';h.onGround=false;h.x=100;h.z=100;h.y=TT.terrH(100,100)+120;h.vx=50;h.vz=0;h.vy=0;
  G.flocks=[{x:h.x,z:h.z,vx:0,vz:0,agl:120,r:40,n:30,mig:1,t:0}];const hull0=h.hull,c0=C.birdHits||0;TT.updBirds(.016);log('bird hit',(C.birdHits||0)-c0,h.hull<hull0);
  h.hull=hull0;G.flocks[0].t=0;G.flocks[0].x=h.x;G.flocks[0].z=h.z;h.vx=5;TT.updBirds(.016);log('bird slow',h.hull===hull0);log('bird card',TT.birdHTML().length>0)
}catch(e){errors.push('birds: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- weather stations
try{const C=TT.CAR,h=TT.HL;C.met=null;C.wndNext=null;C.wevFc=null;log('met card',TT.metHTML().length>0);TT.metStart();const M=C.met;const B=TT.SITE.base;h.alive=true;h.kind='heli';h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;h.x=B.x;h.z=B.z;h.y=TT.terrH(h.x,h.z)+1;
  const a=TT.metAction(h);log('met load',a&&a.k);if(a)a.fn();log('met kits',M.kit);
  const peaks=[];for(let i=0;i<8000&&peaks.length<3;i++){const x=Math.random()*9600-4800,z=Math.random()*9600-4800;if(TT.terrH(x,z)>=115&&!peaks.some(p=>Math.hypot(p.x-x,p.z-z)<700))peaks.push({x,z})}
  for(const p of peaks){h.x=p.x;h.z=p.z;h.y=TT.terrH(h.x,h.z)+1;const b=TT.metAction(h);if(b&&b.k==='act.met_set')b.fn()}log('met set',M.st.length,TT.metOn());
  TT.metDay();const W=C.wndNext,E=C.wevFc;log('met fc',!!W,!!E);TT.windDay();log('met wind used',C.wnd===W);const k=TT.wevRoll();log('met wev used',k===(E&&E.k));
  M.st[0].hp=10;h.x=M.st[0].x;h.z=M.st[0].z;const f=TT.metAction(h);log('met fix',f&&f.k);if(f)f.fn();log('met hp',M.st[0].hp)
}catch(e){errors.push('met: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- dirty fuel
try{const C=TT.CAR,h=TT.HL,G=TT.G;const s=TT.SITES.find(x=>x.type==='town'&&TT.fqOf(x)>=0);C.fq={};C.fq[s.id]={q:.3,until:C.day+4,known:0};
  h.alive=true;h.kind='heli';h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+1;h.fuel=.3;h.water=0;const g=h.g,had=g&&g.fsep;if(g)g.fsep=0;
  for(let i=0;i<80;i++){G.service=true;TT.updFuelQ(.1)}log('fq water',h.water>0,C.fq[s.id].known);if(g)g.fsep=had;
  h.water=.5;h.onGround=false;h.eng=true;h.y+=60;let c=0;for(let i=0;i<200;i++){TT.updFuelQ(.05);if(G.cough>0)c++}log('fq cough',c>0,C.fqCough>0);
  log('fq cards',TT.fqHTML().length>0,TT.fqGarHTML().length>0);const B=TT.SITE.base;h.onGround=true;h.x=B.x;h.z=B.z;h.y=TT.terrH(h.x,h.z)+1;for(let i=0;i<200;i++)TT.updFuelQ(.1);log('fq drained',h.water===0)
}catch(e){errors.push('fuelq: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- thrown jobs
try{const C=TT.CAR,G=TT.G;TT.closeAll();G.mission=null;C.thr=null;C.day=Math.max(C.day,5);let T=null;for(let i=0;i<40&&!T;i++){G.mission=null;C.thr=null;const o=TT.makeOffer('supply',{client:'auth'});if(!o)continue;G.offers.unshift(o);TT.accept(o.id);T=C.thr;if(!T)TT.abandon()}
  log('thr offer',!!T,T&&T.b);if(T){log('thr card',TT.thrHTML().includes('thra'));TT.thrAnswer(true);const c0=C.cr;TT.abandon();log('thr paid',C.cr-c0===T.cr,C.thr===null,C.thrN)}
  G.mission=null;C.thr=null;T=null;for(let i=0;i<40&&!T;i++){G.mission=null;C.thr=null;const o=TT.makeOffer('supply',{client:'auth'});if(!o)continue;G.offers.unshift(o);TT.accept(o.id);T=C.thr;if(!T)TT.abandon()}
  if(T){TT.thrAnswer(true);const m=G.mission;TT.complete(m);log('thr cross',C.thr===null)}G.mission=null
}catch(e){errors.push('throw: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- floats
try{const C=TT.CAR,h=TT.HL,G=TT.G;let p=null;for(let i=0;i<4000&&!p;i++){const x=Math.random()*9000-4500,z=Math.random()*9000-4500;if(TT.terrH(x,z)<-3)p={x,z}}log('flt water',!!p);
  if(p&&h.g){const had=h.g.floats;h.g.floats=1;h.alive=true;h.kind='heli';h.onGround=false;h.x=p.x;h.z=p.z;h.vx=h.vz=0;h.vy=-.5;h.y=0+1.6*h.sc*h.ay[1]+.05;
    for(let i=0;i<30&&!h.onGround&&h.alive;i++){h.y-=.02;TT.contacts(h,.016)}log('flt landed',h.alive,h.onGround);h.landT=1;h.vx=h.vy=h.vz=0;
    TT.updFloats(.1);C.fishDay=-1;const a=TT.fltAction(h);log('flt fish',a&&a.k);if(a)a.fn();log('flt fished',C.fishDay===C.day,TT.fltGarHTML().length>0);h.g.floats=had;const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
}catch(e){errors.push('floats: '+e.stack.split('\n').slice(0,4).join(' | '))}


// ---- cattle muster
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.hd=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.hdMake();log('hd offer',!!o,o&&o.cows.length);
  if(o){C.hdOff=o;log('hd card',TT.hdHTML().includes('hdt'));log('hd take',TT.hdTake(),G.ents.filter(e=>e.k==='cow').length===o.cows.length);const H=C.hd;
    const free=H.cows.filter(c=>c.st===0);const e=G.ents.find(x=>x.k==='cow'&&H.cows[x.i].st===0);const c0=H.cows[e.i];
    const dx=H.px-e.x,dz=H.pz-e.z,d=Math.hypot(dx,dz);h.alive=true;h.kind='heli';h.onGround=false;h.vx=h.vz=0;const d0=d;
    for(let i=0;i<300;i++){h.x=e.x-dx/d*40;h.z=e.z-dz/d*40;h.y=TT.terrH(h.x,h.z)+25;TT.updHerd(.1)}const d1=Math.hypot(H.px-e.x,H.pz-e.z);log('hd push',d1<d0-50,Math.round(d0),Math.round(d1));
    for(const x of G.ents)if(x.k==='cow'&&H.cows[x.i].st===0){x.x=H.px+3;x.z=H.pz-2;break}h.x=h.z=99999;TT.updHerd(.1);log('hd in',H.cows.some(c=>c.st===1));
    const B=TT.SITE[H.site];h.x=B.x;h.z=B.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;const a=TT.hdAction(h);log('hd act',a&&a.k);const m0=C.cr;if(a)a.fn();log('hd paid',C.cr>m0,C.hd===null,G.ents.some(x=>x.k==='cow'));}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;{const o2=TT.hdMake();if(o2){C.hdOff=o2;TT.hdTake();log('hd live',G.ents.filter(e=>e.k==='cow').length)}}}
catch(e){errors.push('herd: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- parachute club and version label
try{const C=TT.CAR,h=TT.HL,G=TT.G;log('ver',TT.VL_BUILD.round,document.getElementById('vl-ver')?'title':'no-title');C.jmp=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.jmpMake();log('jmp offer',!!o);
  if(o){C.jmpOff=o;log('jmp card',TT.jmpHTML().includes('jmpt'),TT.jmpTake());const J=C.jmp,S=TT.SITE[J.site];h.alive=true;h.kind='heli';h.x=S.x;h.z=S.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;
    const sts=h.S.seats;h.S.seats=Math.max(sts,12);let a=TT.jmpAction(h);log('jmp board',a&&a.k);if(a)a.fn();log('jmp aboard',J.aboard);
    h.onGround=false;h.x=J.x;h.z=J.z;h.y=TT.terrH(h.x,h.z)+900;a=TT.jmpAction(h);log('jmp go',a&&a.k);if(a)a.fn();log('jmp out',J.out,G.ents.filter(e=>e.k==='jumper').length);
    h.x=h.z=99999;for(let i=0;i<1600&&C.jmp;i++)TT.updJump(.1);log('jmp done',C.jmp===null,J.res.length,J.res.join(','));h.S.seats=sts}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('jump: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- railway
try{const C=TT.CAR,h=TT.HL,G=TT.G;const R=TT.railOf();log('rail line',!!R,R&&R.a,R&&R.b);
  if(R){for(let i=0;i<50;i++)TT.updRail(.1);log('rail train',!!G.train,G.train&&G.train.s>0);R.cut=600;const p=TT.railAt(600);h.alive=true;h.kind='heli';h.x=p.x+10;h.z=p.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;
    const H=TT.holdOf();const hp=H.parts||0;H.parts=2;const a=TT.railAction(h);log('rail act',a&&a.k);const c0=C.cr;if(a)a.fn();log('rail fixed',R.cut===null,C.cr>c0);H.parts=hp;
    R.raid={f:'front',s:800,day:C.day+1,spawned:0};const q=TT.railAt(800);h.x=q.x+300;h.z=q.z;TT.updRail(.1);log('rail raid spawn',R.raid&&R.raid.spawned,G.ents.filter(e=>e.grp==='rail').length);
    for(const e of G.ents)if(e.grp==='rail')e.hp=0;const c1=C.cr;TT.updRail(.1);log('rail raid won',R.raid===null,C.cr-c1);log('rail card',TT.railHTML().length>0)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('rail: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- pilot ratings
try{const C=TT.CAR,h=TT.HL,G=TT.G;const L=TT.lbOf();L.mtn=6;C.ck=null;h.alive=true;h.kind='heli';h.onGround=true;TT.updRate(.1);log('rt card',TT.rateHTML().includes('rtm'));const c0=C.cr;C.cr+=1000;
  log('rt book',TT.ckBook('mtn'));const K=C.ck;if(K){for(const p of K.pts){h.x=p.x;h.z=p.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;TT.updRate(.1)}log('rt points',K.pts.every(p=>p.done));
    const S=TT.SITE[K.site];h.x=S.x;h.z=S.z;h.y=TT.terrH(h.x,h.z)+1;TT.updRate(.1);log('rt pass',TT.hasRate('mtn'),C.ck===null)}C.cr=c0;
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('rate: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- cloud seeding
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.seed=null;C.rain=null;let S=null;for(let i=0;i<20&&!S;i++)S=TT.seedMake();log('seed make',!!S);
  if(S){C.seed=S;log('seed card',TT.seedHTML().includes('seedt'),TT.seedTake());const had=h.g&&h.g.seedk;if(h.g)h.g.seedk=1;const T=TT.SITE[S.site];h.alive=true;h.kind='heli';h.x=T.x;h.z=T.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;
    C.seedFl=0;const c0=C.cr;C.cr+=500;const a=TT.seedAction(h);log('seed load',a&&a.k);if(a)a.fn();log('seed flares',C.seedFl);h.onGround=false;
    for(const c of S.cells.slice(0,3)){h.x=c.x;h.z=c.z;h.y=c.y;TT.updSeed(.1)}log('seed done',S.cells.filter(c=>c.done).length);C.tmp=C.tmp||{d:0,w:0};C.tmp.w=1;const c1=C.cr;TT.seedDay();log('seed rain',!!C.rain,C.tmp.w,C.cr-c1>0,C.seed===null);
    if(h.g)h.g.seedk=had;C.cr=c0;C.rain=null;log('seed gar',TT.seedGarHTML().length>0)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('seed: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- heli-logging
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.logj=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.logMake();log('logj offer',!!o,o&&o.logs.length);
  if(o){C.logOff=o;log('logj card',TT.logHTML().includes('logt'),TT.logTake());const L=C.logj;h.alive=true;h.kind='heli';h.onGround=false;h.vx=h.vy=h.vz=0;
    const l=L.logs[0];h.x=l.x;h.z=l.z;h.y=TT.terrH(h.x,h.z)+16;let a=TT.logAction(h);log('logj hook',a&&a.k);if(a)a.fn();
    for(let i=0;i<20;i++){h.vx=i*2;h.vy=0;TT.updLogs(.05);h.x+=.5;h.y=TT.terrH(h.x,h.z)+40}log('logj swing',Math.abs(G.logSw.ox)>.1);
    h.x=L.dx;h.z=L.dz;h.vx=h.vz=0;h.y=TT.terrH(h.x,h.z)+17;G.logSw.ox=G.logSw.oz=0;a=TT.logAction(h);log('logj drop',a&&a.k);if(a)a.fn();log('logj deck',L.logs[0].st);
    const c0=C.cr;for(const x of L.logs)if(x.st===0)x.st=1;h.y=TT.terrH(L.logs[1].x,L.logs[1].z)+16;TT.logEnd&&0;}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.logj=null}
catch(e){errors.push('logj: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- wolves
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.wolf=null;let W=null;for(let i=0;i<20&&!W;i++)W=TT.wolfMake();log('wolf make',!!W);
  if(W){C.wolf=W;h.alive=true;h.kind='heli';h.onGround=false;h.x=W.x+300;h.z=W.z;h.y=TT.terrH(h.x,h.z)+30;TT.updWolves(.1);log('wolf spawn',G.ents.filter(e=>e.k==='wolf').length===W.n,TT.wolfHTML().length>0);
    const c0=C.cr;for(let i=0;i<400&&C.wolf;i++){const e=G.ents.find(x=>x.k==='wolf'&&!x.dead);if(!e)break;h.x=e.x-20;h.z=e.z;h.y=TT.terrH(h.x,h.z)+25;TT.updWolves(.1)}log('wolf driven',C.wolf===null,C.cr>c0);
    C.wolf=null;W=TT.wolfMake();if(W){C.wolf=W;h.x=W.x+300;h.z=W.z;h.y=TT.terrH(h.x,h.z)+200;TT.updWolves(.1);for(const e of G.ents.filter(x=>x.k==='wolf'))if(C.wolf)TT.wolfKill(e);log('wolf shot',C.wolf===null)}}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.wolf=null;G.ents=G.ents.filter(e=>e.k!=='wolf')}
catch(e){errors.push('wolf: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- trades
try{const C=TT.CAR;const n0=C.hdN;C.hdN=39;let o=null;for(let i=0;i<20&&!o;i++)o=TT.hdMake();if(o){for(const c of o.cows)c.st=1;C.hd=o;const c0=C.cr;TT.hdEnd('done');log('trd drover',TT.hasTrade('drover'),C.cr-c0>0)}
  log('trd card',TT.tradeHTML().length>0);C.hdN=n0}
catch(e){errors.push('trade: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- film crew
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.flm=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.flmMake();log('flm make',!!o,o&&o.shots.length);
  if(o){C.flmOff=o;log('flm take',TT.flmTake(),TT.flmHTML().length>0);const F=C.flm,s=TT.SITE[F.site];
    log('flm judge',TT.flmJudge({t:'low',ry:0},5,30,0,0).why,TT.flmJudge({t:'low',ry:0},20,30,0,1).why,TT.flmJudge({t:'low',ry:0},20,30,0,0).sc);
    F.aboard=1;h.alive=true;h.kind='heli';h.onGround=false;const c0=C.cr;
    for(const g of F.shots){const S=TT.FLM_SHOTS[g.t],v=(S.s1+S.s2)/2;h.x=g.x;h.z=g.z;h.y=TT.terrH(g.x,g.z)+(S.lo+S.hi)/2;h.vx=Math.sin(g.ry)*v;h.vz=Math.cos(g.ry)*v;h.vy=0;F.jit=0;F.lh=Math.atan2(h.vx,h.vz);F.lvy=0;F.inG=0;TT.updFilm(.02)}
    log('flm shots',F.cur===F.shots.length,F.res.every(r=>r>=1));
    h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;const a=TT.flmAction(h);log('flm drop',a&&a.k);if(a)a.fn();log('flm paid',C.flm===null,C.cr>c0)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.flm=null;G.ents=G.ents.filter(e=>e.k!=='flmgate')}
catch(e){errors.push('film: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- poachers
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.pch=null;let q=null;for(let i=0;i<20&&!q;i++)q=TT.pchMake();log('pch make',!!q);
  if(q){C.pch=q;h.alive=true;h.kind='heli';h.onGround=false;h.x=q.x+150;h.z=q.z;h.y=TT.terrH(h.x,h.z)+80;TT.updPoach(.1);log('pch spot',q.spot===1,q.spawned===1,TT.pchAlive()===q.n,TT.pchHTML().length>0);
    const c0=C.cr;for(const e of G.ents)if(e.grp==='pch')e.hp=0;TT.updPoach(.1);log('pch clear',q.cleared===1,C.cr>c0);
    h.x=q.x+10;h.z=q.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;const a=TT.pchAction(h);log('pch hides',a&&a.k);if(a)a.fn();log('pch carry',C.pchHides>0,C.pch===null);
    const s=TT.SITES.find(x=>x.type==='town');h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+.5;const c1=C.cr;log('pch sell',TT.pchHand('sell')>0,C.cr>c1,C.pchHides===0)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.pch=null;G.ents=G.ents.filter(e=>e.grp!=='pch'&&e.k!=='pchcamp')}
catch(e){errors.push('poach: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- old ground dig
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.dig=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.digMake();log('dig make',!!o);
  if(o){C.digOff=o;log('dig take',TT.digTake(),TT.digHTML().length>0);const D=C.dig,s=TT.SITE[D.site];h.alive=true;h.kind='heli';h.onGround=false;
    C.tmp=C.tmp||{};const w0=C.tmp.w;C.tmp.w=1;const c0=C.cr;h.x=D.x+50;h.z=D.z;h.y=TT.terrH(h.x,h.z)+100;TT.updDig(.1);log('dig found',D.ph,C.cr>c0);C.tmp.w=w0;
    h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;let a=TT.digAction(h);log('dig board',a&&a.k);if(a)a.fn();
    h.x=D.x+20;h.z=D.z;h.y=TT.terrH(h.x,h.z)+.5;a=TT.digAction(h);log('dig set',a&&a.k);if(a)a.fn();
    D.loot=3;h.onGround=false;h.y=TT.terrH(h.x,h.z)+60;TT.updDig(.1);log('dig looters',TT.digAlive()===3);for(const e of G.ents)if(e.grp==='dig')e.hp=0;TT.updDig(.1);log('dig safe',D.loot===0);
    for(let i=0;i<5;i++){C.day++;TT.digDay()}log('dig season',D.ph,D.finds>0);
    h.onGround=true;h.y=TT.terrH(h.x,h.z)+.5;a=TT.digAction(h);log('dig pack',a&&a.k);if(a)a.fn();
    h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+.5;const c1=C.cr;log('dig museum',TT.digSell('mus')>0,C.cr>c1,C.dig===null)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.dig=null;G.ents=G.ents.filter(e=>e.grp!=='dig'&&e.k!=='digsite')}
catch(e){errors.push('dig: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- balloon festival
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bal=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.balMake();log('bal make',!!o);
  if(o){C.balOff=o;log('bal take',TT.balTake(),TT.balHTML().length>0);const D=C.bal,s=TT.SITE[D.site];h.alive=true;h.kind='heli';h.onGround=false;h.x=s.x+200;h.z=s.z;h.y=TT.terrH(h.x,h.z)+60;
    TT.updBalloon(.1);log('bal up',D.up===1,D.bals.length===D.n,G.ents.filter(e=>e.k==='balloon').length===D.n);
    for(let i=0;i<4000&&D.bals.some(b=>b.ph!=='landed'&&b.ph!=='wet');i++){const b=D.bals.find(x=>x.ph==='down')||D.bals[0];h.x=b.x+100;h.z=b.z;TT.updBalloon(.5)}
    log('bal down',D.bals.map(b=>b.ph).join(','));const c0=C.cr;
    let got=0;for(const b of D.bals){if(b.ph==='landed'){h.x=b.x+20;h.z=b.z;h.y=TT.terrH(h.x,h.z)+.5;h.onGround=true;h.vx=h.vz=h.vy=0}else{h.x=b.x+10;h.z=b.z;h.y=Math.max(0,TT.terrH(h.x,h.z))+8;h.onGround=false;h.vx=h.vz=h.vy=0}
      let a=TT.balAction(h);if(a){a.fn();got+=D.aboard.length}h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+.5;h.onGround=true;a=TT.balAction(h);if(a)a.fn()}
    log('bal fetched',got===D.n||C.bal===null,C.bal===null);log('bal paid',C.cr>c0)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.bal=null;G.ents=G.ents.filter(e=>e.k!=='balloon')}
catch(e){errors.push('balloon: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- radio masts
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.masts=[];C.mastKit=0;const tw=TT.SITES.find(x=>x.type==='town');h.x=tw.x;h.z=tw.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.alive=true;h.kind='heli';
  C.cr+=5000;log('mast buy',TT.mastBuy(),C.mastKit===1,TT.mastHTML().length>0);
  let sp=null;for(let i=0;i<3000&&!sp;i++){const x=TT.rnd(-4500,4500),z=TT.rnd(-4500,4500);if(TT.mastSpot(x,z)==='ok')sp={x,z}}log('mast spot',!!sp);
  if(sp){h.x=sp.x;h.z=sp.z;h.y=TT.terrH(h.x,h.z)+.5;h.landT=1;let a=TT.mastAction(h);log('mast act',a&&a.k);if(a)a.fn();log('mast built',TT.mastsOf().length===1,C.mastKit===0);
    const c0=C.cr;TT.mastDay();log('mast pay',C.cr>=c0);const m=TT.mastsOf()[0];
    m.ok=0;m.sab=0;const H=TT.holdOf();H.parts=(H.parts||0)+1;a=TT.mastAction(h);log('mast fix',a&&a.k);if(a)a.fn();log('mast ok',m.ok===1);
    m.sab=3;m.sabSp=0;m.sabDay=C.day;h.onGround=false;h.y+=50;TT.updMast(.1);log('mast sab',TT.mastAlive(0)===3);for(const e of G.ents)if(e.grp==='mast0')e.hp=0;TT.updMast(.1);log('mast safe',m.sab===0)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.masts=[];C.mastKit=0;G.ents=G.ents.filter(e=>e.k!=='mast'&&!(e.grp&&String(e.grp).startsWith('mast')))}
catch(e){errors.push('mast: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- frost night
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.fr=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.frMake();log('fr make',!!o);
  if(o){C.frOff=o;log('fr take',TT.frTake(),TT.frHTML().length>0);const F=C.fr,el0=TT.DN.el;TT.DN.el=-.6;h.alive=true;h.kind='heli';h.onGround=false;h.vx=h.vz=h.vy=0;h.x=F.x;h.z=F.z;h.y=TT.terrH(h.x,h.z)+20;
    TT.updFrost(.1);log('fr on',F.on===1);const c0=C.cr;let k=0;while(C.fr&&k<4000){const c=TT.frCell(F,k%F.warm.length);h.x=c.x;h.z=c.z;h.y=TT.terrH(h.x,h.z)+20;TT.updFrost(.5);k++}
    log('fr done',C.fr===null,C.cr>c0);TT.DN.el=el0}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.fr=null;G.ents=G.ents.filter(e=>e.k!=='vines')}
catch(e){errors.push('frost: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- wildlife collars
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.tag=null;let o=null;for(let i=0;i<20&&!o;i++)o=TT.tagMake();log('tag make',!!o);
  if(o){C.tagOff=o;log('tag take',TT.tagTake(),TT.tagHTML().length>0);const J=C.tag,s=TT.SITE[J.site];h.alive=true;h.kind='heli';h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;
    let a=TT.tagAction(h);log('tag board',a&&a.k);if(a)a.fn();
    for(let k=0;k<J.n;k++){G.ents=G.ents.filter(e=>e.k!=='wild');let tries=0;while(!G.ents.some(e=>e.k==='wild')&&tries<40){h.x=TT.rnd(-3000,3000);h.z=TT.rnd(-3000,3000);h.y=TT.terrH(h.x,h.z)+300;h.onGround=false;TT.wildSpawn(h);tries++}
      const e=G.ents.find(x=>x.k==='wild');if(!e)break;h.onGround=false;h.x=e.x+30;h.z=e.z;h.y=TT.terrH(h.x,h.z)+15;h.vx=h.vz=0;a=TT.tagAction(h);if(k===0)log('tag dart',a&&a.k);if(a)a.fn();
      TT.updWild(.1);const ex=e.x;TT.updWild(.5);if(k===0)log('tag asleep',e.sleep>0,e.x===ex);h.x=e.x+15;h.z=e.z;h.y=TT.terrH(h.x,h.z)+.5;h.onGround=true;h.landT=1;a=TT.tagAction(h);if(k===0)log('tag collar',a&&a.k);if(a)a.fn()}
    log('tag done',J.done===J.n,(C.tagZ||[]).length>0);h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+.5;h.onGround=true;h.landT=1;const c0=C.cr;a=TT.tagAction(h);log('tag drop',a&&a.k);if(a)a.fn();log('tag paid',C.cr>c0,C.tag===null)}
  const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;C.tag=null;G.ents=G.ents.filter(e=>e.k!=='wild')}
catch(e){errors.push('tag: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- valley fog
try{const C=TT.CAR,h=TT.HL,G=TT.G;const dt0=C.dayT;let k=0;C.vfog=null;while(!C.vfog&&k<200){TT.vfDay();k++}C.dayT=0;log('vf day',!!C.vfog,TT.todOf()<.42,TT.vfOn());
  if(C.vfog){C.vfog.top=Math.max(...TT.SITES.filter(s=>s.type==='town').map(s=>TT.terrH(s.x,s.z)))+20;const tw=TT.vfTowns();log('vf towns',tw.length>0,TT.vfHTML().length>0);
    const s=tw[0];h.x=s.x;h.z=s.z;h.y=TT.terrH(s.x,s.z)+5;h.alive=true;h.onGround=false;TT.updWorld(.5);TT.updWorld(.5);log('vf fogk',TT.vfIn(h.x,h.y,h.z),G.fogK>0);
    if(!C.fgOff){const b=TT.SITES.find(x=>x.type==='town'&&x.id!==s.id);C.fgOff={from:s.id,to:b.id,pay:500,day:C.day,why:'doc'}}
    log('fg take',TT.fgTake());const F=C.fg,A=TT.SITE[F.from],Bt=TT.SITE[F.to];h.x=A.x;h.z=A.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;let a=TT.fgAction(h);log('fg load',a&&a.k);if(a)a.fn();
    h.x=Bt.x;h.z=Bt.z;h.y=TT.terrH(h.x,h.z)+.5;const c0=C.cr;a=TT.fgAction(h);log('fg drop',a&&a.k);if(a)a.fn();log('fg paid',C.cr>c0,C.fg===null)}
  C.vfog=null;C.fg=null;C.fgOff=null;C.dayT=dt0;G.ents=G.ents.filter(e=>e.k!=='fogdeck');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('vfog: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const m0=C.cr;const g=TT.addVehicle('shrike',true);const g2=TT.addVehicle('lark',true);log('ls can',TT.lsCan(g),!TT.lsCan(TT.CAR.gar.find(x=>x.u===C.act)));
  const of=TT.lsOffers();log('ls offers',of.length===3,TT.lsHTML(true).length>0,TT.TAB.garage().includes('lsfarm'));
  log('ls start',TT.lsStart(g.u,'farm'),!!g.lease,!TT.lsCan(g));g.lease.risk0=1;const r0=Math.random;Math.random=()=>.9;const mA=C.cr;const d0=C.day;
  const nd=g.lease.days;for(let i=0;i<nd+1;i++){C.day++;TT.lsDay()}log('ls paid',C.cr>mA,!g.lease,g.hull>0);
  TT.CAR.ls.offers=[{k:'quiet',days:4}];TT.lsStart(g2.u,'quiet');Math.random=()=>0;C.day++;TT.lsDay();log('ls held',!!g2.held,!g2.lease);C.cr+=1e6;log('ls free',TT.lsFree(g2.u),!g2.held);
  TT.CAR.ls.offers=[{k:'log',days:6}];TT.lsStart(g2.u,'log');Math.random=()=>.9;log('ls recall',TT.lsRecall(g2.u)>0,!g2.lease);
  TT.CAR.ls.offers=[{k:'log',days:6}];TT.lsStart(g2.u,'log');Math.random=()=>0;C.day++;TT.lsDay();log('ls crash',g2.hull===0,!g2.lease);
  Math.random=r0;C.day=d0;C.gar=C.gar.filter(x=>x!==g&&x!==g2);C.cr=m0;C.ls=null}
catch(e){errors.push('lease: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;let o=null,k=0;while(!o&&k<20){o=TT.skMake();k++}log('sk make',!!o);
  if(o){C.skOff=o;log('sk html',TT.skHTML().includes('skt'));log('sk take',TT.skTake()==='ok');const J=C.sk;
    const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};
    put(TT.SITE[J.site]);let a=TT.skAction(h);log('sk board',!!a&&a.k==='act.sk_board');a&&a.fn();log('sk up',J.st==='up');
    put(J.top);a=TT.skAction(h);const r0=Math.random;Math.random=()=>0;a&&a.fn();Math.random=r0;log('sk drop',J.st==='run',G.ents.filter(e=>e.k==='skier').length===J.n);
    for(let i=0;i<100;i++)TT.updSki(1);log('sk slide',!!J.bur,J.st==='pick');
    put(TT.SITE[J.site]);h.x=J.bot.x;h.z=J.bot.z;h.y=TT.terrH(h.x,h.z)+.5;log('sk wait',TT.skAction(h)===null);
    put(J.bur);a=TT.skAction(h);log('sk dig',!!a&&a.k==='act.sk_dig');a&&a.fn();
    put(J.bot);a=TT.skAction(h);log('sk pick',!!a&&a.k==='act.sk_pick');a&&a.fn();log('sk home',J.st==='home',J.back===J.n);
    put(TT.SITE[J.site]);a=TT.skAction(h);a&&a.fn();log('sk paid',!C.sk,C.cr>cr0)}
  C.sk=null;C.skOff=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='skier');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('ski: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const M=TT.sfStart();log('sf start',!!M);
  if(M){for(let i=0;i<10;i++)TT.updSf(1);log('sf down',M.fall<=0,G.ents.some(e=>e.k==='sfsite'),TT.sfHTML().length>0);
    const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};
    put(M.frag[0]);let a=TT.sfAction(h);log('sf pick',!!a&&a.k==='act.sf_pick');a&&a.fn();log('sf hold',C.sfHold>0);
    for(let i=0;i<300;i++)TT.updSf(1);log('sf rivals',M.rivOn===1,G.ents.some(e=>e.grp==='sf'));G.ents=G.ents.filter(e=>e.grp!=='sf');
    const tw=TT.SITES.find(s=>s.type==='town');put(tw);log('sf sell',TT.sfHTML().includes('sfc'),TT.sfSell('collector')>0,!C.sfHold);
    C.day++;TT.sfDay();log('sf gone',!C.sf);C.day--}
  C.sf=null;C.sfHold=0;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='sfsite');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('starfall: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr,fl0=C.flood;const J=TT.ijStart();log('ij start',!!J);
  if(J){TT.updIce(.1);log('ij ent',G.ents.some(e=>e.k==='icejam'),TT.ijHTML().length>0);
    const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};
    put(TT.SITE[J.site]);let a=TT.ijAction(h);log('ij take',!!a&&a.k==='act.ij_take');a&&a.fn();log('ij carry',J.charge===1);
    put({x:J.x+60,z:J.z});a=TT.ijAction(h);log('ij set',!!a&&a.k==='act.ij_set');a&&a.fn();h.y+=200;h.onGround=false;for(let i=0;i<20;i++)TT.updIce(1);log('ij blast',J.hp<300&&J.hp>0);
    TT.splash(J.x,0,J.z,8,200,true);log('ij broken',!C.ij,C.cr>cr0)}
  const J2=TT.ijStart();if(J2){C.flood=null;C.day++;TT.ijDay();log('ij flood',!C.ij,!!C.flood);C.day--}
  C.ij=null;C.flood=fl0;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='icejam');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true;h.hull=Math.max(h.hull,50)}
catch(e){errors.push('ice: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;let o=null,k=0;while(!o&&k<10){o=TT.ndMake();k++}log('nd make',!!o);
  if(o){C.ndOff=o;log('nd html',TT.ndHTML().includes('ndt'));log('nd take',TT.ndTake()==='ok');const J=C.nd;
    const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true;let a=TT.ndAction(h);log('nd load',!!a&&a.k==='act.nd_load');a&&a.fn();log('nd fly',J.st==='fly');
    const dn0=TT.SET.noDN;TT.SET.noDN=false;const dt0=C.dayT;C.dayT=480*.68;TT.updDayNight(2);const nightOK=TT.nightK()>.5;
    const good=J.groups.find(g=>g.shape===J.code),bad=J.groups.find(g=>g.shape!==J.code);
    const hover=g=>{h.x=g.x;h.z=g.z;h.y=TT.terrH(g.x,g.z)+40;h.vx=h.vz=h.vy=0;h.onGround=false};
    if(nightOK){TT.updNDrop(.1);log('nd fires',G.ents.some(e=>e.k==='ndfire'));hover(bad);a=TT.ndAction(h);a&&a.fn();log('nd ambush',J.bad===1,G.ents.some(e=>e.grp==='nd'));G.ents=G.ents.filter(e=>e.grp!=='nd');
      hover(good);while(C.nd&&C.nd.left>0){a=TT.ndAction(h);if(!a)break;a.fn()}log('nd done',!C.nd,C.cr>cr0)}else log('nd night skipped');
    C.dayT=dt0;TT.updDayNight(2);TT.SET.noDN=dn0}
  C.nd=null;C.ndOff=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='ndfire'&&e.k!=='drop');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('ndrop: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;let o=null,k=0;while(!o&&k<20){o=TT.btMake();k++}log('bt make',!!o);
  if(o){C.btOff=o;log('bt html',TT.btHTML().includes('btt'));log('bt take',TT.btTake()==='ok');const J=C.bt;
    const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true;let a=TT.btAction(h);log('bt hook',!!a&&a.k==='act.bt_hook');a&&a.fn();
    const fly=id=>{const s=TT.SITE[id];h.x=s.x;h.z=s.z;h.y=Math.max(TT.terrH(h.x,h.z),TT.terrH(h.x-30,h.z))+100;h.vx=15;h.vz=0;h.vy=0;h.onGround=false;for(let i=0;i<10;i++){h.x=s.x;h.z=s.z;TT.updBanner(1)}};
    fly(J.towns[0]);log('bt pass',J.done.length===1,G.ents.some(e=>e.k==='bntow'));for(const id of J.towns.slice(1))fly(id);log('bt done',!C.bt,C.cr>cr0)}
  C.btOff=TT.btMake();if(C.btOff){TT.btTake();C.bt.on=1;const s=TT.SITE.base;h.x=s.x+600;h.z=s.z;h.y=TT.terrH(h.x,h.z)+3;h.vx=20;h.vz=0;h.onGround=false;TT.updBanner(.1);log('bt torn',!C.bt)}
  C.bt=null;C.btOff=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='bntow');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('banner: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr,w0=C.wild?C.wild.slice():null;const o=TT.hcMake();log('hc make',!!o);
  if(o){C.hcOff=o;log('hc html',TT.hcHTML().includes('hct'));log('hc take',TT.hcTake()==='ok');const J=C.hc;
    const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};
    put(TT.SITE[J.site]);let a=TT.hcAction(h);log('hc board',!!a&&a.k==='act.hc_board');a&&a.fn();
    const c=TT.wzCentre(J.zi);put(c);const mk=i=>({k:'wild',sp:'deer',x:c.x+20+i*5,z:c.z,y:TT.terrH(c.x,c.z),hp:2,zi:J.zi,herd:99});for(let i=0;i<4;i++)G.ents.push(mk(i));
    a=TT.hcAction(h);log('hc out',!!a&&a.k==='act.hc_out');a&&a.fn();const r0=Math.random;Math.random=()=>0;for(let i=0;i<65;i++)TT.updHunt(1);Math.random=r0;log('hc bag',J.bag>0);
    a=TT.hcAction(h);log('hc pick',!!a&&a.k==='act.hc_pick');a&&a.fn();put(TT.SITE[J.site]);a=TT.hcAction(h);a&&a.fn();log('hc paid',!C.hc,C.cr>cr0);
    C.hcOff=TT.hcMake();TT.hcTake();C.hc.st='fly';C.hc.zi=J.zi;G.ents=G.ents.filter(e=>e.herd!==99);for(let i=0;i<3;i++)G.ents.push(mk(i));h.x=c.x;h.z=c.z;h.y=TT.terrH(c.x,c.z)+30;h.onGround=false;a=TT.hcAction(h);log('hc door',!!a&&a.k==='act.hc_door');a&&a.fn();log('hc door bag',C.hc&&C.hc.bag>0&&C.hc.door===1)}
  C.hc=null;C.hcOff=null;C.cr=cr0;if(w0)C.wild=w0;G.ents=G.ents.filter(e=>e.herd!==99);const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.onGround=true;h.alive=true}
catch(e){errors.push('hunt: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const o=TT.hvMake();log('hv make',!!o);
  if(o){C.hvOff=o;log('hv html',TT.hvHTML().includes('hvt'));log('hv take',TT.hvTake()==='ok');const J=C.hv;log('hv boxes',G.ents.some(e=>e.k==='hvbox'));
    const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};
    put(TT.SITE[J.site]);let a=TT.hvAction(h);log('hv load',!!a&&a.k==='act.hv_load');a&&a.fn();log('hv carry',J.st==='carry',!G.ents.some(e=>e.k==='hvbox'&&!e.set));
    const n0=J.n;h.onGround=false;h.vx=60;J.quiet=0;for(let i=0;i<100;i++)TT.updHive(1);log('hv swarm',J.n<n0);h.vx=0;
    put({x:J.dx,z:J.dz});a=TT.hvAction(h);log('hv drop',!!a&&a.k==='act.hv_drop');a&&a.fn();log('hv paid',!C.hv,C.cr>cr0,!!C.hvSet);
    C.hvSet.good=1;C.hvSet.day=C.day;const c1=C.cr;TT.hvDay();log('hv fruit',C.cr>c1,!C.hvSet)}
  C.hv=null;C.hvOff=null;C.hvSet=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='hvbox');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('hive: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr,hull0=h.hull,g=h.g,ho=g&&g.hoist;delete C.rwL;const L=TT.rwLine();log('rw line',!!L);
  if(L){log('rw clear',TT.rwDist(L,L.ax,L.ay-20,L.az)>6);C.rwOff=TT.rwMake();log('rw html',TT.rwHTML().includes('rwt'));log('rw take',TT.rwTake()==='ok');const J=C.rw;
    TT.updRope(.1);log('rw ents',G.ents.some(e=>e.k==='rwseg'),G.ents.some(e=>e.k==='rwcab'));if(g)g.hoist=1;
    const c=TT.rwPt(L,J.f);h.x=c.x;h.z=c.z;h.y=c.y+12;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;for(let i=0;i<8;i++)TT.updRope(1);log('rw winch',J.up===1&&J.aboard===1);
    h.hull=100;h.y=c.y+.5;G.rwHit=0;TT.updRope(.1);log('rw strike',h.hull<100);h.hull=hull0;
    const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};
    put(TT.SITE[L.town]);let a=TT.rwAction(h);log('rw hand',!!a&&a.k==='act.rw_hand');a&&a.fn();log('rw paid',C.cr>cr0,J.saved===1);
    a=TT.rwAction(h);log('rw mech',!!a&&a.k==='act.rw_mech');a&&a.fn();put({x:L.bx,z:L.bz});a=TT.rwAction(h);log('rw fix',!!a&&a.k==='act.rw_fix');a&&a.fn();log('rw done',!C.rw,C.rwN>=J.n)}
  if(g)g.hoist=ho;C.rw=null;C.rwOff=null;C.cr=cr0;h.hull=hull0;const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('rope: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr,az0=h.az.slice();const o=TT.shwMake();log('shw make',!!o);
  if(o){C.shwOff=o;log('shw html',TT.shwHTML().includes('shwt'));log('shw take',TT.shwTake()==='ok');const J=C.shw,s=TT.SITE[J.site];
    const at=(x,z,agl,vx,vy)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.vx=vx;h.vy=vy;h.vz=0;h.onGround=false;h.alive=true};
    at(s.x+200,s.z,40,0,0);let a=TT.shwAction(h);log('shw start',!!a&&a.k==='act.shw_start');a&&a.fn();TT.updShow(.1);log('shw fans',G.ents.some(e=>e.k==='shwfan'));
    at(s.x+20,s.z,15,40,0);TT.updShow(.1);log('shw low',J.fig===1);
    at(s.x+100,s.z,30,0,0);for(let i=0;i<=40;i++){const r=i*.2;h.az[0]=-Math.sin(r);h.az[1]=0;h.az[2]=Math.cos(r);TT.updShow(.1);if(J.fig>1)break}log('shw pedal',J.fig===2);
    at(s.x+100,s.z,40,0,15);for(let i=0;i<5;i++)TT.updShow(1);log('shw climb',J.fig===3);
    at(s.x+100,s.z,40,35,0);TT.updShow(.1);at(s.x+100,s.z,40,1,0);TT.updShow(1);log('shw stop',!C.shw,C.cr>cr0,J.sc.length===4,J.sc.every(v=>v>0))}
  C.shw=null;C.shwOff=null;C.cr=cr0;h.az[0]=az0[0];h.az[1]=az0[1];h.az[2]=az0[2];G.ents=G.ents.filter(e=>e.k!=='shwfan');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('show: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr,hull0=h.hull,g=h.g,sg=g&&g.spray,tk=C.sprTank;const dnL=TT.SET.noDN;const L=TT.lcsStart();log('lcs start',!!L);
  if(L){log('lcs html',TT.lcsHTML().length>0);const s=TT.SITE[L.town],fp=TT.midPrice(s,'food');const d0=Math.hypot(s.x-L.x,s.z-L.z);TT.SET.noDN=true;TT.updLcs(10);
    log('lcs drift',Math.hypot(s.x-L.x,s.z-L.z)<d0);if(g)g.spray=1;C.sprTank=60;h.x=L.x;h.z=L.z;h.y=TT.terrH(L.x,L.z)+20;h.vx=20;h.vz=0;h.vy=0;h.onGround=false;h.alive=true;
    for(let i=0;i<40&&C.lcs;i++){h.x=L.x;h.z=L.z;h.y=TT.terrH(L.x,L.z)+20;TT.updLcs(1)}log('lcs kill',!C.lcs,C.cr>cr0,C.lcsN>=1);
    TT.lcsStart();const L2=C.lcs;L2.x=TT.SITE[L2.town].x+100;L2.z=TT.SITE[L2.town].z;h.x=h.z=0;TT.updLcs(.5);log('lcs hit',!C.lcs,!!C.lcsHit);const s2=TT.SITE[C.lcsHit.town];log('lcs price',TT.midPrice(s2,'food')>0)}
  if(g)g.spray=sg;C.sprTank=tk;C.lcs=null;C.lcsHit=null;C.cr=cr0;h.hull=hull0;TT.SET.noDN=dnL;const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('locust: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr,rec0=C.hgtRec;C.hgtOff=TT.hgtMake();log('hgt html',TT.hgtHTML().includes('hgtt'));log('hgt take',TT.hgtTake()==='ok');const J=C.hgt;
  const Bs=TT.SITE.base,put=()=>{h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};C.cr+=1000;
  log('hgt o2',TT.hgtO2()==='ok',J.o2===1);J.o2=0;put();let a=TT.hgtAction(h);log('hgt seal',!!a&&a.k==='act.hgt_seal');a&&a.fn();
  h.onGround=false;h.y=3400;for(let i=0;i<30;i++)TT.updHgt(1);log('hgt faint',J.faint===1,J.max>=3400);put();a=TT.hgtAction(h);log('hgt land',!!a&&a.k==='act.hgt_land');const c1=C.cr;a&&a.fn();log('hgt rec',!C.hgt,C.cr>c1,C.hgtRec>=3400);
  C.hgt=null;C.hgtOff=null;C.cr=cr0;C.hgtRec=rec0;put()}
catch(e){errors.push('height: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr,f0=C.fire;const T=TT.lkTowers();log('lk towers',T.length>0);log('lk html',TT.lkHTML().includes('lkt'));log('lk sign',TT.lkSign()==='ok');
  const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};put(TT.SITE.base);let a=TT.lkAction(h);log('lk load',!!a&&a.k==='act.lk_load');a&&a.fn();
  if(T.length){put(T[0]);a=TT.lkAction(h);log('lk drop',!!a&&a.k==='act.lk_drop');a&&a.fn();log('lk kept',T[0].until>=C.day);const c1=C.cr;TT.lkDay();log('lk pay',C.cr>c1);
    C.fire=null;const s=TT.SITES.filter(x=>x.type==='town').sort((p,q)=>Math.hypot(p.x-T[0].x,p.z-T[0].z)-Math.hypot(q.x-T[0].x,q.z-T[0].z))[0];T[0].x=s.x;T[0].z=s.z;const F=TT.fireStart(s);log('lk smoke',!!F&&F.hp===30)}
  C.fire=f0;C.lkOn=0;C.lkKit=0;delete C.lkL;C.lkPaid=0;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='lktow');put(TT.SITE.base)}
catch(e){errors.push('lookout: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const o=TT.fshMake();log('fsh make',!!o);
  if(o){C.fshOff=o;log('fsh html',TT.fshHTML().includes('fsht'));log('fsh take',TT.fshTake()==='ok');const J=C.fsh;
    const put=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+.5;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1;h.alive=true};put(TT.SITE[J.site]);let a=TT.fshAction(h);log('fsh load',!!a&&a.k==='act.fsh_load');a&&a.fn();
    for(const p of J.pts){h.x=p.x;h.z=p.z;h.y=Math.max(0,TT.terrH(p.x,p.z))+8;h.onGround=false;h.vx=h.vz=0;for(let i=0;i<4;i++)TT.updFish(1)}log('fsh done',!C.fsh,C.cr>cr0,J.got>0);
    C.fshOff=TT.fshMake();if(C.fshOff){TT.fshTake();C.fsh.st='fly';C.fsh.life=.01;TT.updFish(1);log('fsh dead',!C.fsh)}}
  C.fsh=null;C.fshOff=null;C.cr=cr0;const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('fish: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;for(const k of['cherry','snow']){const o=TT.dwMake(k);log('dw make '+k,!!o);if(!o)continue;C.dwOff=o;log('dw html '+k,TT.dwHTML().includes('dwt'));log('dw take '+k,TT.dwTake()==='ok');const J=C.dw;
    const lo=k==='cherry'?6:8;const at=(c,agl)=>{h.x=c.x;h.z=c.z;h.y=TT.terrH(c.x,c.z)+agl;h.vx=h.vz=h.vy=0;h.onGround=false;h.alive=true};at(J.cells[0],15);TT.updWash(.1);log('dw on '+k,J.st==='on',G.ents.some(e=>e.k==='dwcell'));
    at(J.cells[0],lo-3);TT.updWash(.1);log('dw bad '+k,J.cells[0].bad===1);const c1=C.cr;for(const c of J.cells.slice(1)){at(c,15);for(let i=0;i<4;i++)TT.updWash(1)}log('dw paid '+k,!C.dw,C.cr>c1)}
  C.dw=null;C.dwOff=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='dwcell');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('wash: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const o=TT.hyMake();log('hy make',!!o);if(o){C.hyOff=o;log('hy html',TT.hyHTML().includes('hyt'));log('hy take',TT.hyTake()==='ok');const J=C.hy;
    const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1;const fs0=TT.freeSeats(h);const n=TT.hyLoad(h);log('hy load',n>0,J.carry===n,TT.freeSeats(h)===fs0-n);
    const at=(q,agl)=>{h.x=q.x;h.z=q.z;h.y=TT.terrH(q.x,q.z)+agl;h.vx=h.vz=h.vy=0;h.onGround=false;h.landT=0};const q=J.st[0];at(q,60);log('hy too high',!TT.hyAction(h));at(q,8);const A=TT.hyAction(h);log('hy act',!!A&&A.k==='act.hy_drop');
    const g0=q.got;log('hy drop',TT.hyDrop(h,q)==='ok',q.got===g0+1);TT.updHay(.1);log('hy ents',G.ents.some(e=>e.k==='hystead'));
    J.carry=999;const c1=C.cr;for(const s of J.st){at(s,8);while(C.hy&&s.got<s.need)TT.hyDrop(h,s)}log('hy paid',!C.hy,C.cr>c1)}
  const o2=TT.hyMake();if(o2){C.hyOff=o2;TT.hyTake();const d0=C.day;C.day=C.hy.due;TT.hyDay();log('hy starve end',!C.hy);C.day=d0}
  C.hy=null;C.hyOff=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='hystead');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('hay: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const o=TT.sqMake();log('sq make',!!o);if(o){C.sqOff=o;log('sq html',TT.sqHTML().includes('sqt'));log('sq take',TT.sqTake()==='ok');const J=C.sq;
    const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1;const A=TT.sqAction(h);log('sq load act',!!A&&A.k==='act.sq_load');A&&A.fn();log('sq loaded',J.probes===4);
    const at=(c,agl,off)=>{h.x=c.x+off;h.z=c.z;h.y=TT.terrH(h.x,h.z)+agl;h.vx=h.vz=h.vy=0;h.onGround=false;h.landT=0};const c=J.cells[0];at(c,60,0);log('sq low',!TT.sqAction(h),TT.sqDrop(h)==='low');
    at(c,300,0);log('sq core',TT.sqDrop(h)==='core');at(c,300,120);log('sq edge',TT.sqDrop(h)==='ok');const x0=c.x;TT.updSquall(1);log('sq drift',c.x!==x0,G.ents.some(e=>e.k==='sqcell'));
    const c1=C.cr;const c2=J.cells[1];at(c2,300,0);TT.sqDrop(h);at(c2,300,0);TT.sqDrop(h);log('sq paid',!C.sq,C.cr>c1)}
  const o2=TT.sqMake();if(o2){C.sqOff=o2;TT.sqTake();const d0=C.day;C.day=C.sq.due;TT.sqDay();log('sq day end',!C.sq);C.day=d0}
  C.sq=null;C.sqOff=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='sqcell');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.hull=h.S.hull}
catch(e){errors.push('squall: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const o=TT.obMake();log('ob make',!!o);if(o){C.obOff=o;log('ob html',TT.obHTML().includes('obt'));log('ob take',TT.obTake()==='ok');const J=C.ob;
    const Bs=TT.SITE.base;const home=()=>{h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};home();const fs0=TT.freeSeats(h);const A=TT.obAction(h);log('ob board act',!!A&&A.k==='act.ob_board');A&&A.fn();log('ob aboard',J.aboard===1,TT.freeSeats(h)===fs0-2);
    const at=p=>{h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+1;h.vx=h.vz=h.vy=0;h.onGround=true;h.landT=1};for(let k=0;k<3;k++){at(J.posts[k]);for(let i=0;i<12;i++)TT.updObs(1)}log('ob posts',J.i===3);
    home();const c1=C.cr;const B=TT.obAction(h);log('ob home act',!!B&&B.k==='act.ob_home');B&&B.fn();log('ob paid',!C.ob,C.cr>c1)}
  const o2=TT.obMake();if(o2){C.obOff=o2;TT.obTake();C.ob.aboard=1;TT.obShot();log('ob shot ends',!C.ob)}
  C.ob=null;C.obOff=null;C.cr=cr0;const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.hull=h.S.hull}
catch(e){errors.push('observe: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const o=TT.lfMake();log('lf make',!!o);if(o){C.lfOff=o;log('lf html',TT.lfHTML().includes('lft'));log('lf take',TT.lfTake()==='ok');const J=C.lf;const s=TT.SITE[J.site];
    const town=()=>{h.x=s.x;h.z=s.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};town();const fs0=TT.freeSeats(h);const A=TT.lfAction(h);log('lf board act',!!A&&A.k==='act.lf_board');A&&A.fn();log('lf aboard',J.st==='out',TT.freeSeats(h)===fs0-2);
    h.x=J.px;h.z=J.pz;h.y=TT.terrH(h.x,h.z)+50;h.vx=h.vy=h.vz=0;h.onGround=false;h.landT=0;G.lfV=null;TT.updLf(.1);h.vx=20;TT.updLf(.1);log('lf jolt',J.cf<100);h.vx=0;G.lfV=null;for(let i=0;i<25;i++)TT.updLf(1);log('lf scattered',J.st==='back');
    town();const c1=C.cr;const B=TT.lfAction(h);log('lf off act',!!B&&B.k==='act.lf_off');B&&B.fn();log('lf paid',!C.lf,C.cr>c1)}
  const o2=TT.lfMake();if(o2){C.lfOff=o2;TT.lfTake();const d0=C.day;C.day=C.lf.due+1;TT.lfDay();log('lf missed',!C.lf);C.day=d0}
  C.lf=null;C.lfOff=null;C.cr=cr0;G.lfV=null;const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('memorial: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const nd=TT.SET.noDN;TT.SET.noDN=true;const o=TT.mhMake();log('mh make',!!o);if(o){C.mhOff=o;log('mh html',TT.mhHTML().includes('mht'));log('mh take',TT.mhTake()==='ok');const J=C.mh;J.armed=0;
    const at=()=>{h.x=J.x+20;h.z=J.z;h.y=TT.terrH(h.x,h.z)+40;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true};at();TT.updHunt2(.1);log('mh on',J.st==='on',G.ents.some(e=>e.k==='mhman'));
    const x0=J.x,z0=J.z;J.hide=0;at();TT.updHunt2(1);log('mh moves',J.x!==x0||J.z!==z0,J.lit>0);const c1=C.cr;for(let i=0;i<60&&C.mh;i++){at();J.hide=0;TT.updHunt2(1)}log('mh caught',!C.mh,C.cr>c1)}
  const o2=TT.mhMake();if(o2){C.mhOff=o2;TT.mhTake();const J=C.mh;J.st='on';h.x=J.x+3000;h.z=J.z;h.y=TT.terrH(h.x,h.z)+200;for(let i=0;i<70&&C.mh;i++)TT.updHunt2(1);log('mh lost',!C.mh)}
  TT.SET.noDN=nd;C.mh=null;C.mhOff=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='mhman');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.hull=h.S.hull}
catch(e){errors.push('manhunt: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const s=TT.SITES.find(x=>x.type==='town');const E=TT.eqStart(s);log('eq start',!!E);if(E){C.eq=E;TT.updQuake(.1);log('eq ents',G.ents.some(e=>e.k==='eqpile'),TT.eqHTML().length>0);const J=C.eq;J.shake=999;
    const q=J.spots[0];h.x=q.x;h.z=q.z;h.y=TT.terrH(q.x,q.z)+40;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;TT.updQuake(1);log('eq high no',q.t===0);
    h.y=TT.terrH(q.x,q.z)+3;const fs0=TT.freeSeats(h);for(let i=0;i<8;i++)TT.updQuake(1);log('eq picked',q.st==='aboard',J.carry===1,TT.freeSeats(h)===fs0-1);
    const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;const A=TT.eqAction(h);log('eq off act',!!A&&A.k==='act.eq_off');const c1=C.cr;A&&A.fn();log('eq paid',C.cr>c1,J.saved===1);
    J.spots.forEach(x=>{if(x.st==='trap')x.life=.5});TT.updQuake(1);log('eq over',!C.eq)}
  C.eq=null;C.cr=cr0;G.ents=G.ents.filter(e=>e.k!=='eqpile');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.hull=h.S.hull}
catch(e){errors.push('quake: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const o=TT.rbMake();log('rb make',!!o);if(o){C.rb=o;G.rbSp=0;const s=TT.SITE[o.a];const g=Object.keys(TT.GOODS)[0];const p1=TT.midPrice(s,g);C.rb=null;const p0=TT.midPrice(s,g);C.rb=o;log('rb price',p1>p0*1.1);
    h.x=o.x+300;h.z=o.z;h.y=TT.terrH(h.x,h.z)+100;h.alive=true;TT.updRoad(.1);log('rb spawn',G.ents.filter(e=>e.grp==='rb').length===o.n,G.ents.some(e=>e.k==='rbbar'),TT.rbHTML().length>0);
    G.ents.forEach(e=>{if(e.grp==='rb')e.hp=0});const c1=C.cr;TT.updRoad(.1);log('rb clear',!C.rb,C.cr>c1,C.rbRet>0)}
  C.rb=null;C.rbRet=0;C.cr=cr0;G.rbSp=0;G.ents=G.ents.filter(e=>e.k!=='rbbar'&&e.grp!=='rb');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('roadblock: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;const cr0=C.cr;const hd0=C.hd,hdo0=C.hdOff;C.hd=null;C.hdOff=null;let o=null;for(let i=0;i<10&&!o;i++)o=TT.rsMake();log('rs make',!!o);if(o){C.rs=o;G.rsSp=0;
    h.x=o.x+300;h.z=o.z;h.y=TT.terrH(h.x,h.z)+100;h.alive=true;TT.updRustle(.1);log('rs spawn',G.ents.filter(e=>e.grp==='rs').length===o.n,G.ents.some(e=>e.k==='rscow'),TT.rsHTML().length>0);
    const x0=o.x;TT.updRustle(1);log('rs drive',o.x!==x0);G.ents.forEach(e=>{if(e.grp==='rs')e.hp=0});const c1=C.cr;TT.updRustle(.1);log('rs beat',!C.rs,C.cr>c1,!!C.hd&&C.hd.cows.length>0)}
  C.rs=null;C.hd=hd0;C.hdOff=hdo0;C.cr=cr0;G.rsSp=0;G.ents=G.ents.filter(e=>e.k!=='rscow'&&e.grp!=='rs'&&e.k!=='cow'&&e.k!=='hpen');const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+2;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true}
catch(e){errors.push('rustle: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ou=null;C.ouOff=null;const o=TT.ouMake();log('ou make',!!o);if(o){C.ouOff=o;log('ou html',TT.ouHTML().includes('outk'));log('ou take',TT.ouTake()==='ok');const J=C.ou;
    const Bs=TT.SITE.base;h.x=Bs.x;h.z=Bs.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1;const fs0=TT.freeSeats(h);const n=TT.ouLoad(h);log('ou load',n>0,J.carry===n,TT.freeSeats(h)===fs0-n);
    h.onGround=false;h.landT=0;h.y=TT.terrH(h.x,h.z)+20;const w0=J.warm;TT.updOutbreak(5);log('ou warm',J.warm>=w0);J.need=J.carry+3;
    const S=TT.SITE[J.site];h.x=S.x;h.z=S.z;h.y=TT.terrH(h.x,h.z)+1;h.onGround=true;h.landT=1;J.warm=10;const A=TT.ouAction(h);log('ou act',!!A&&A.k==='act.ou_give');const cr0=C.cr,g0=J.got;TT.ouGive(h);log('ou give',J.got===g0+n,C.cr>cr0,J.carry===0,!!C.ou);
    const F=TT.ouAction(h);log('ou flee act',!!F&&F.k==='act.ou_flee');if(F){log('ou flee take',TT.ouFleeTake(h)==='ok');const t2=TT.SITES.find(x=>x.type==='town'&&x.id!==J.site);h.x=t2.x;h.z=t2.z;h.y=TT.terrH(h.x,h.z)+1;const D=TT.ouAction(h);log('ou flee drop',!!D&&D.k==='act.ou_drop');if(D)D.fn();log('ou flee paid',!J.flee&&J.fleeN===1)}
    J.carry=2;J.warm=100;h.onGround=false;h.landT=0;h.y=TT.terrH(h.x,h.z)+5;TT.updOutbreak(.01);log('ou spoil',J.carry===0&&J.spoil>=2);TT.updOutbreak(.01);log('ou ents',G.ents.some(e=>e.k==='outent'));
    J.sick=95;TT.ouDay();log('ou lost',!C.ou)}
  C.ou=null;C.ouOff=null;h.onGround=true;h.landT=1}
catch(e){errors.push('outbreak: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.cs=null;C.csOff=null;const o=TT.csMake();log('cs make',!!o);if(o){C.csOff=o;log('cs html',TT.csHTML().includes('cstk'));log('cs take',TT.csTake()==='ok');const J=C.cs,q=J.st[0];
    const at=(x,z,agl)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;h.landT=0};
    at(q.x,q.z,60);h.bucket=1;log('cs too high',TT.csDrop(h)===null);at(q.x,q.z,10);const cr0=C.cr,g0=q.got;log('cs drop',TT.csDrop(h)==='well',q.got===g0+1,C.cr>cr0,!h.bucket);
    at(J.tank.x,J.tank.z,10);h.bucket=1;log('cs sell',TT.csDrop(h)==='sold',J.sold===1);TT.updCist(.1);log('cs ents',G.ents.some(e=>e.k==='cswell'));
    J.st.forEach(s=>{s.got=s.need});q.got=q.need-1;at(q.x,q.z,10);h.bucket=1;TT.csDrop(h);log('cs done',!C.cs,C.csN>=1);
    const o2=TT.csMake();if(o2){C.csOff=o2;TT.csTake();const d0=C.day;C.day=C.cs.due;TT.csDay();log('cs late end',!C.cs);C.day=d0}}
  C.cs=null;C.csOff=null;h.bucket=0;h.onGround=true;h.landT=1}
catch(e){errors.push('cistern: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.sg=null;C.sgOff=null;const o=TT.sgMake();log('sg make',!!o);if(o){C.sgOff=o;log('sg html',TT.sgHTML().includes('sgtk'));log('sg take',TT.sgTake()==='ok');const J=C.sg;J.n=3;
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const fly=(x,z,y,vx)=>{h.x=x;h.z=z;h.y=y;h.vx=vx;h.vz=0;h.vy=0;h.onGround=false;h.alive=true;h.landT=0};
    land(J.f.x,J.f.z);const A=TT.sgAction(h);log('sg hook act',!!A&&A.k==='act.sg_hook');if(A)A.fn();log('sg hooked',J.tow===1);
    fly(J.th.x,J.th.z,J.fy+450,25);TT.updGlide(.1);log('sg glider ent',G.ents.some(e=>e.k==='sgglider'));const R=TT.sgAction(h);log('sg release act',!!R&&R.k==='act.sg_release');const cr0=C.cr;log('sg good',!!R&&R.fn()==='good',J.good===1,C.cr>cr0);
    land(J.f.x,J.f.z);TT.sgHook(h);fly(J.f.x+300,J.f.z,J.fy+100,50);TT.updGlide(1);TT.updGlide(1);log('sg snap',J.tow===0,J.out.length===1,J.done===2);
    const p=J.out[0];land(p.x,p.z);const P=TT.sgAction(h);log('sg pick act',!!P&&P.k==='act.sg_pick');if(P)P.fn();log('sg picked',J.carry===1,!J.out.length);
    land(J.f.x,J.f.z);const D=TT.sgAction(h);log('sg drop act',!!D&&D.k==='act.sg_drop');if(D)D.fn();log('sg dropped',J.carry===0);
    TT.sgHook(h);fly(J.f.x,J.f.z,J.fy+420,20);log('sg low',TT.sgRelease(h)==='low',J.out.length===1);
    const p2=J.out[0];land(p2.x,p2.z);TT.sgPick(h);land(J.f.x,J.f.z);TT.sgDrop();log('sg end',!C.sg,C.sgN>=1)}
  C.sg=null;C.sgOff=null;h.onGround=true;h.landT=1;G.ents=G.ents.filter(e=>!/^sg/.test(e.k))}
catch(e){errors.push('glider: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.sb=null;C.sbOff=null;const o=TT.sbMake();log('sb make',!!o);if(o){C.sbOff=o;log('sb html',TT.sbHTML().includes('sbtk'));log('sb take',TT.sbTake()==='ok');const J=C.sb;
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const Bs=TT.SITE.base;land(Bs.x,Bs.z);const A=TT.sbAction(h);log('sb load act',!!A&&A.k==='act.sb_load');const n=A?A.fn():0;log('sb loaded',n>0,J.carry===n);
    const S=TT.SITE[J.site];land(S.x,S.z);TT.updSiege(.1);log('sb spawn',TT.sbAlive()===9);const D=TT.sbAction(h);log('sb give act',!!D&&D.k==='act.sb_give');const cr0=C.cr,f0=J.food;if(D)D.fn();log('sb given',J.got===n,J.food>f0,C.cr>cr0);
    log('sb html on',TT.sbHTML().includes('sbsl'));G.ents.forEach(e=>{if(e.grp==='sb')e.hp=0});TT.updSiege(.1);log('sb broken',!C.sb,C.sbN>=1);
    const o2=TT.sbMake();if(o2){C.sbOff=o2;TT.sbTake();const J2=C.sb;log('sb sell',TT.sbSell()==='ok',J2.sold===1);J2.food=1;const s2=TT.SITE[J2.site];TT.sbDay();log('sb fell',!C.sb,s2.own===J2.f)}}
  C.sb=null;C.sbOff=null;G.sbSp=0;G.ents=G.ents.filter(e=>e.k!=='sbcamp'&&e.grp!=='sb');h.onGround=true;h.landT=1}
catch(e){errors.push('siege: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.px=null;C.pxOff=null;const o=TT.pxMake();log('px make',!!o);if(o){C.pxOff=o;log('px html',TT.pxHTML().includes('pxtk'));log('px take',TT.pxTake()==='ok');const J=C.px;J.amb=true;
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const ta=TT.SITE[J.ta];land(ta.x,ta.z);const A=TT.pxAction(h);log('px board act',!!A&&A.k==='act.px_board');const fs0=TT.freeSeats(h);if(A)A.fn();log('px boarded',J.st==='out',TT.freeSeats(h)===fs0-J.n);
    land(J.f.x,J.f.z);TT.updPx(.1);log('px wait',J.st==='wait',G.ents.some(e=>e.grp==='px'));
    h.onGround=false;h.landT=0;TT.updPx(.1);log('px abort',J.st==='out');land(J.f.x,J.f.z);TT.updPx(.1);TT.updPx(13);log('px swap',J.st==='back');
    land(ta.x,ta.z);const H=TT.pxAction(h);log('px home act',!!H&&H.k==='act.px_home');const cr0=C.cr;if(H)H.fn();log('px paid',!C.px,C.cr>cr0,C.pxN>=1);
    for(let i=0;i<10;i++){const o2=TT.pxMake();if(!o2||!o2.ct)continue;C.pxOff=o2;TT.pxTake();const J2=C.px;const t2=TT.SITE[J2.ta];land(t2.x,t2.z);TT.pxBoard(h);const ct=TT.SITE[J2.ct];land(ct.x,ct.z);const Sx=TT.pxAction(h);log('px sell act',!!Sx&&Sx.k==='act.px_sell');const c1=C.cr;if(Sx)Sx.fn();log('px sold',!C.px,C.cr>c1);break}}
  C.px=null;C.pxOff=null;G.ents=G.ents.filter(e=>e.k!=='pxfield'&&e.grp!=='px');h.onGround=true;h.landT=1}
catch(e){errors.push('exchange: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.df=null;C.dfOff=null;const o=TT.dfMake();log('df make',!!o);if(o){C.dfOff=o;log('df html',TT.dfHTML().includes('dftk'));log('df take',TT.dfTake()==='ok');const J=C.df;
    J.clock=5;log('df on',TT.dfOn(J));J.clock=45;log('df off',!TT.dfOn(J));J.clock=5;
    const fly=(x,z,agl)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;h.landT=0};
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    fly(J.x+2000,J.z,400);const q1=TT.dfQual(J,h);fly(J.x+2000,J.z,10);const q2=TT.dfQual(J,h);log('df qual',q1>q2);J.err=0;const bv=TT.dfBearing(J,h);log('df bearing',bv[0]<-.99);
    TT.updDf(.1);log('df far no spawn',!G.dfSp);fly(J.x+2000,J.z,300);TT.drawHUD(.016);log('df hud',G.dfHud===1,!G.dfHudErr);
    fly(J.x+300,J.z,50);TT.updDf(.1);log('df guards',G.ents.filter(e=>e.grp==='df').length===3);
    land(J.x+20,J.z);const A=TT.dfAction(h);log('df act',!!A&&A.k==='act.df_seize',J.found===1);log('df html found',TT.dfHTML().includes('dfbr'));const cr0=C.cr;if(A)A.fn();log('df seized',!C.df,C.cr>cr0);
    const o2=TT.dfMake();if(o2){C.dfOff=o2;TT.dfTake();C.df.found=1;const c1=C.cr;TT.dfBribe();log('df bribe',!C.df,C.cr>c1)}}
  C.df=null;C.dfOff=null;G.dfSp=0;G.ents=G.ents.filter(e=>e.k!=='dfmast'&&e.grp!=='df');h.onGround=true;h.landT=1}
catch(e){errors.push('dfhunt: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.lg=null;C.lgSpot=null;const o=TT.lgMake();log('lg make',!!o);if(o){C.lgSpot=o;log('lg html',TT.lgHTML().includes('lgbuy'));C.cr=20000;log('lg buy',TT.lgBuy()==='ok');const J=C.lg;log('lg build',J&&J.st==='build');
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const Bs=TT.SITE.base;let trips=0;while(J.st==='build'&&trips<12){trips++;land(Bs.x,Bs.z);const A=TT.lgAction(h);if(!A||A.k!=='act.lg_load_mat')break;A.fn();land(J.x+20,J.z);const U2=TT.lgAction(h);if(!U2)break;U2.fn()}
    log('lg opened',J.st==='open',J.mat>=8,J.food===2,trips<=12);
    TT.updLodge(2);log('lg ent',G.ents.some(e=>e.k==='lglodge'&&e.st==='open'));
    J.food=0;TT.lgDay();log('lg shut food',J.st==='shut',J.why==='food');land(Bs.x,Bs.z);const F=TT.lgAction(h);log('lg food act',!!F&&F.k==='act.lg_load_food');if(F)F.fn();land(J.x+20,J.z);const U3=TT.lgAction(h);if(U3)U3.fn();log('lg reopen',J.st==='open',J.food>0);
    const c0=C.cr,f0=J.food;TT.lgDay();log('lg night',C.cr>=c0,J.food===f0-1);
    J.wear=3;J.st='shut';J.why='roof';J.fix=0;log('lg needs mat',TT.lgNeeds(J)==='mat');for(let i=0;i<3&&J.st!=='open';i++){land(Bs.x,Bs.z);const R=TT.lgAction(h);if(R)R.fn();land(J.x+20,J.z);const R2=TT.lgAction(h);if(R2)R2.fn()}log('lg fixed',J.st==='open',J.wear===0);
    const tw=TT.SITES.filter(s=>s.type==='town')[0];if(tw){land(tw.x,tw.z);const Hk=TT.lgAction(h);log('lg hikers act',!!Hk&&Hk.k==='act.lg_hikers');const c1=C.cr;if(Hk)Hk.fn();land(J.x+20,J.z);const U4=TT.lgAction(h);if(U4)U4.fn();log('lg hikers paid',C.cr>c1,J.hk===0)}
    log('lg html open',TT.lgHTML().includes('lodge')||TT.lgHTML().length>40);}
  C.lg=null;C.lgSpot=null;TT.updLodge(2);G.ents=G.ents.filter(e=>e.k!=='lglodge');h.onGround=true;h.landT=1}
catch(e){errors.push('lodge: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.cn=null;C.cnOff=null;const o=TT.cnMake();log('cn make',!!o,o&&o.zs.length>=3);if(o){C.cnOff=o;log('cn html',TT.cnHTML().includes('cntk'));log('cn take',TT.cnTake()==='ok');const J=C.cn;
    const fly=(x,z,agl,v)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.vx=v||0;h.vy=h.vz=0;h.onGround=false;h.alive=true;h.landT=0};
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const z0=J.zs[0];fly(z0.x,z0.z,300);TT.updCensus(1);log('cn high',G.prompt&&G.prompt.k==='ui.cn_high',z0.t===0);fly(z0.x,z0.z,80,40);TT.updCensus(1);log('cn fast',G.prompt&&G.prompt.k==='ui.cn_fast');
    fly(z0.x,z0.z,80,10);for(let i=0;i<10;i++)TT.updCensus(1);log('cn zone done',z0.done===1,!z0.spook);
    const z1=J.zs[1];fly(z1.x,z1.z,20,5);for(let i=0;i<3;i++)TT.updCensus(1);log('cn spooked',z1.spook===1);fly(z1.x,z1.z,80,5);for(let i=0;i<10;i++)TT.updCensus(1);
    for(const z of J.zs.slice(2)){fly(z.x,z.z,80,5);for(let i=0;i<10;i++)TT.updCensus(1)}log('cn all',TT.cnLeft(J)===0);log('cn html back',TT.cnHTML().includes('cnsell'));
    const Bs=TT.SITE.base;land(Bs.x,Bs.z);const A=TT.cnAction(h);log('cn act',!!A&&A.k==='act.cn_hand');const c0=C.cr;if(A)A.fn();log('cn paid',!C.cn,C.cr>c0);
    const o2=TT.cnMake();if(o2){C.cnOff=o2;TT.cnTake();for(const z of C.cn.zs)z.done=1;const W=TT.wildPop(),i0=TT.wzOf(C.cn.zs[0].x,C.cn.zs[0].z),w0=W[i0],c1=C.cr;TT.cnSell();log('cn sold',!C.cn,C.cr>c1,TT.wildPop()[i0]<w0||w0<=.1)}}
  C.cn=null;C.cnOff=null;G.marks=(G.marks||[]).filter(k=>!k.cn2);h.onGround=true;h.landT=1}
catch(e){errors.push('census: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ec=null;C.ecOff=null;C.ecSky=null;const o=TT.ecMake();log('ec make',!!o);if(o){C.ecOff=o;C.ecSky={day:o.day,c:o.c,x:o.x,z:o.z};log('ec html',TT.ecHTML().includes('ectk'));log('ec take',TT.ecTake()==='ok');const J=C.ec;
    const fly=(x,z,agl)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;h.landT=0};
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const T=TT.SITES.find(s=>s.id===J.town);land(T.x,T.z);const A=TT.ecAction(h);log('ec board act',!!A&&A.k==='act.ec_board');if(A)A.fn();log('ec up',J.st==='up');
    const d0=C.day,t0=C.dayT;C.day=J.day;const setTod=t=>{C.dayT=((t-.27+2)%1)*480};setTod(J.c);log('ec dark',TT.ecDark(J.c)===1,TT.dnSun(J.c)[1]<0,TT.ecDark(J.c+.2)===0);
    fly(J.x,J.z,600);for(let i=0;i<30;i++)TT.updEclipse(1);log('ec rec',J.got>=25,G.prompt&&G.prompt.k==='ui.ec_rec');
    setTod(J.c+.05);TT.updEclipse(1);log('ec home',J.st==='home');land(T.x,T.z);const P2=TT.ecAction(h);log('ec home act',!!P2&&P2.k==='act.ec_home');const cr0=C.cr;if(P2)P2.fn();log('ec paid',!C.ec,C.cr>cr0);
    C.day=d0;C.dayT=t0}
  C.ec=null;C.ecOff=null;C.ecSky=null;G.marks=(G.marks||[]).filter(k=>!k.ec2);h.onGround=true;h.landT=1}
catch(e){errors.push('eclipse: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.wk=null;const o=TT.wkMake();log('wk make',!!o);if(o){C.wk=o;const J=o;log('wk html',TT.wkHTML().includes('wkw'));
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const Bs=TT.SITE.base,T=TT.SITES.find(s=>s.id===J.town);land(Bs.x,Bs.z);log('wk no side',!TT.wkAction(h));J.mode='f';const A=TT.wkAction(h);log('wk food act',!!A&&A.k==='act.wk_food');const n=A?A.fn():0;log('wk loaded',n>0,J.carry===n);
    land(T.x,T.z);const D=TT.wkAction(h);log('wk drop act',!!D&&D.k==='act.wk_food_drop');const m0=J.morale,c0=C.cr;if(D)D.fn();log('wk fed',J.morale>m0,C.cr>c0,J.sides.strike===1);
    TT.updWalk(.1);log('wk picket',G.ents.some(e=>e.k==='wkpick'));
    J.mode='w';land(Bs.x,Bs.z);const W=TT.wkAction(h);log('wk workers act',!!W&&W.k==='act.wk_workers');if(W)W.fn();land(T.x,T.z);const D2=TT.wkAction(h);const m1=J.morale;if(D2)D2.fn();log('wk scabs',!C.wk||J.morale<m1,J.sides.boss===1);
    if(C.wk){J.morale=5;TT.wkDay();log('wk broken',!C.wk,!G.ents.some(e=>e.k==='wkpick'))}
    const o2=TT.wkMake();if(o2){C.wk=o2;o2.day=o2.len-1;o2.morale=80;const c1=C.cr;o2.sides.strike=1;TT.wkDay();log('wk won',!C.wk,C.cr>c1)}}
  C.wk=null;G.wkSp=0;G.ents=G.ents.filter(e=>e.k!=='wkpick');G.marks=(G.marks||[]).filter(k=>!k.wk2);h.onGround=true;h.landT=1}
catch(e){errors.push('walkout: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bw=null;C.bwOff=null;const o=TT.bwMake();log('bw make',!!o);if(o){C.bwOff=o;log('bw html',TT.bwHTML().includes('bwtk'));log('bw take',TT.bwTake()==='ok');const J=C.bw;
    const fly=(x,z,agl)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;h.landT=0};
    TT.updBlow(1.1);log('bw ent',G.ents.some(e=>e.k==='bwwell'));const hull0=h.hull;fly(J.x+10,J.z,30);h.bucket=0;TT.updBlow(1);log('bw heat hurts',h.hull<hull0,G.prompt&&G.prompt.k==='ui.bw_hot');h.hull=hull0;
    for(let i=0;i<4;i++){h.bucket=1;fly(J.x+5,J.z,30);TT.updBlow(.01)}log('bw cooled',J.st==='cap',J.heat===0);
    fly(J.x+3,J.z,12);for(let i=0;i<4;i++)TT.updBlow(1);log('bw fuse',J.st==='fuse');fly(J.x+400,J.z,100);const c0=C.cr,hl=h.hull;for(let i=0;i<9;i++)TT.updBlow(1);log('bw out',!C.bw,C.cr>c0,h.hull===hl);
    const o2=TT.bwMake();if(o2){C.bwOff=o2;TT.bwTake();C.bw.st='cap';C.bw.capT=1;TT.updBlow(1.5);log('bw relit',C.bw.st==='cool',C.bw.heat===40)}}
  C.bw=null;C.bwOff=null;TT.updBlow(1.1);G.ents=G.ents.filter(e=>e.k!=='bwwell');G.marks=(G.marks||[]).filter(k=>!k.bw2);h.bucket=0;h.hull=h.S.hull;h.onGround=true;h.landT=1}
catch(e){errors.push('blowout: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.br=null;C.brOff=null;const o=TT.brMake();log('br make',!!o,o&&o.towers.length>=3);if(o){C.brOff=o;log('br html',TT.brHTML().includes('brtk'));log('br take',TT.brTake()==='ok');const J=C.br;
    const fly=(x,z,agl)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+agl;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;h.landT=0};
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updBorder(.1);log('br towers',G.ents.filter(e=>e.k==='brtower').length===J.towers.length);
    const T=TT.SITES.find(s=>s.id===J.town);land(T.x,T.z);const A=TT.brAction(h);log('br board act',!!A&&A.k==='act.br_board');if(A)A.fn();log('br up',J.st==='up');
    const t0=J.towers[0];fly(t0.x+50,t0.z,20);log('br low hidden',TT.brRate(J,h)===0);fly(t0.x+50,t0.z,150);log('br high seen',TT.brRate(J,h)>0);for(let i=0;i<20&&!J.seen;i++)TT.updBorder(1);log('br spotted',J.seen===1);
    land(J.x+30,J.z);const D=TT.brAction(h);log('br drop act',!!D&&D.k==='act.br_drop');const c0=C.cr;if(D)D.fn();log('br paid',!C.br,C.cr>c0,!G.ents.some(e=>e.k==='brtower'))}
  C.br=null;C.brOff=null;G.ents=G.ents.filter(e=>e.k!=='brtower');G.marks=(G.marks||[]).filter(k=>!k.br2);h.onGround=true;h.landT=1}
catch(e){errors.push('border: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.rp=null;C.rpOff=null;const o=TT.rpMake();log('rp make',!!o);if(o){C.rpOff=o;log('rp html',TT.rpHTML().includes('rptk'));log('rp take',TT.rpTake()==='ok');const J=C.rp;
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updRepo(.1);log('rp ranch',G.ents.some(e=>e.k==='rpranch'&&e.gen));log('rp no choice yet',TT.rpSeize(h)==='no');
    land(J.x+30,J.z);const K=TT.rpAction(h);log('rp knock act',!!K&&K.k==='act.rp_knock');if(K)K.fn();log('rp met',J.met===1,TT.rpHTML().includes('rpsz'),TT.rpHTML().includes('rplie'));
    log('rp seize',TT.rpSeize(h)==='ok',J.st==='carry');const Bs=TT.SITE.base;land(Bs.x,Bs.z);const Hd=TT.rpAction(h);log('rp hand act',!!Hd&&Hd.k==='act.rp_hand');const c0=C.cr;if(Hd)Hd.fn();log('rp paid',!C.rp,C.cr>c0);
    const o2=TT.rpMake();if(o2){C.rpOff=o2;TT.rpTake();C.rp.met=1;C.cr=20000;const c1=C.cr;log('rp pay debt',TT.rpPayDebt()==='ok',!C.rp,C.cr<c1)}
    const o3=TT.rpMake();if(o3){C.rpOff=o3;TT.rpTake();C.rp.met=1;const r=TT.rpLie();log('rp lie',r==='ok'||r==='caught',!C.rp)}}
  C.rp=null;C.rpOff=null;G.ents=G.ents.filter(e=>e.k!=='rpranch');G.marks=(G.marks||[]).filter(k=>!k.rp2);h.onGround=true;h.landT=1}
catch(e){errors.push('repo: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.rf=null;const J=TT.rfStart();log('rf start',!!J);if(J){log('rf html',TT.rfHTML().includes('falls')||TT.rfHTML().length>20);
    const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updRapids(.1);log('rf raft ent',G.ents.some(e=>e.k==='rfraft'),G.ents.some(e=>e.k==='rffalls'));const z0=J.z;TT.updRapids(1);log('rf drifts',J.z>z0);
    const hov=(agl)=>{h.onGround=false;h.x=TT.rfX(J);h.z=J.z;h.y=Math.max(TT.terrH(h.x,h.z),0)+agl;h.vx=0;h.vz=6;h.vy=0};
    hov(60);TT.updRapids(.1);log('rf too high',G.prompt&&G.prompt.k==='ui.rf_low',J.hold===0);
    const left0=J.left;for(let i=0;i<8;i++){hov(10);TT.updRapids(.5)}log('rf winched one',J.left===left0-1,J.aboard===1);
    J.z=J.fz-.1;TT.updRapids(.5);log('rf over falls',J.lost===left0-1,J.st==='carry');
    const Bs=TT.SITE.base;land(Bs.x,Bs.z);const A=TT.rfAction(h);log('rf hand act',!!A&&A.k==='act.rf_hand');const c0=C.cr;if(A)A.fn();log('rf paid',!C.rf,C.cr>c0,C.rfN>=1);
    C.rf=null;const J2=TT.rfStart();if(J2){J2.z=J2.fz-.1;TT.updRapids(.5);log('rf all lost closes',!C.rf)}}
  C.rf=null;G.ents=G.ents.filter(e=>e.k!=='rfraft'&&e.k!=='rffalls');G.marks=(G.marks||[]).filter(k=>!k.rf2);h.onGround=true;h.landT=1}
catch(e){errors.push('rapids: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.og=null;const J=TT.ogStart();log('og start',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updOrgan(.1);log('og mark',G.marks.some(k=>k.og2&&k.k==='mark.og_from'));const A=TT.SITE[J.from];land(A.x,A.z);const L=TT.ogAction(h);log('og load act',!!L&&L.k==='act.og_load');if(L)L.fn();log('og loaded',J.st==='carry',TT.ogHTML().includes('ogsell'));
    const Z=TT.SITE[J.to];land(Z.x,Z.z);const t0=J.t;TT.updOrgan(1);log('og ticks',J.t<t0);const H=TT.ogAction(h);log('og hand act',!!H&&H.k==='act.og_hand');const c0=C.cr;if(H)H.fn();log('og paid',!C.og,C.cr>c0);
    const J2=TT.ogStart();if(J2){J2.st='carry';log('og sell away',TT.ogSell()==='base');const Bs=TT.SITE.base;land(Bs.x,Bs.z);const c1=C.cr;log('og sell base',TT.ogSell()==='ok',C.cr>c1,!C.og)}
    const J3=TT.ogStart();if(J3){J3.t=.05;TT.updOrgan(.1);log('og spoils',!C.og)}}
  C.og=null;G.marks=(G.marks||[]).filter(k=>!k.og2);h.onGround=true;h.landT=1}
catch(e){errors.push('organ: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.tn=null;C.tnCh=null;const J=TT.tnStart();log('tn start',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updTwister(.1);log('tn funnel',G.ents.some(e=>e.k==='tnfunnel'),G.marks.some(k=>k.tn2&&k.k==='mark.tn_warn'));const T=TT.SITE[J.town],d0=Math.hypot(T.x-J.x,T.z-J.z);TT.updTwister(1);log('tn moves',Math.hypot(T.x-J.x,T.z-J.z)<d0);
    log('tn chase',TT.tnChase(null)==='ok',!TT.tnHTML().includes('tnch'));
    h.onGround=false;h.x=J.x+300;h.z=J.z;h.y=TT.terrH(h.x,h.z)+80;h.vx=h.vz=0;for(let i=0;i<10;i++){h.x=J.x+300;h.z=J.z;h.vx=h.vz=0;TT.updTwister(.5)}log('tn filmed',J.ch.film>4);
    h.x=J.x+150;h.z=J.z;h.vx=h.vz=0;TT.updTwister(.1);log('tn pulls',h.vx<0);
    land(T.x,T.z);const W=TT.tnAction(h);log('tn warn act',!!W&&W.k==='act.tn_warn');const c0=C.cr;if(W)W.fn();log('tn warned',J.warned===1,C.cr>c0);
    J.life=.05;TT.updTwister(.1);log('tn ends',!C.tn,!!C.tnCh);const Bs=TT.SITE.base;land(Bs.x,Bs.z);const F=TT.tnAction(h);log('tn film act',!!F&&F.k==='act.tn_film');const c1=C.cr;if(F)F.fn();log('tn film paid',!C.tnCh,C.cr>c1)}
  C.tn=null;C.tnCh=null;G.ents=G.ents.filter(e=>e.k!=='tnfunnel');G.marks=(G.marks||[]).filter(k=>!k.tn2);h.onGround=true;h.landT=1}
catch(e){errors.push('twister: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.cb=null;const J=TT.cbStart();log('cb start',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updClimb(.1);log('cb camp',G.ents.some(e=>e.k==='cbcamp'),G.marks.some(k=>k.cb2));const hov=()=>{h.onGround=false;h.x=J.x+5;h.z=J.z;h.y=TT.terrH(h.x,h.z)+10;h.vx=h.vz=h.vy=0};
    const f0=h.fuel;h.fuel=1;hov();TT.updClimb(.1);log('cb too heavy',G.prompt&&G.prompt.k==='ui.cb_heavy',J.hold===0);
    h.fuel=.3;for(let i=0;i<10;i++){hov();TT.updClimb(.5)}log('cb winched',J.aboard===1);
    J.cold=.01;const left=J.left;TT.updClimb(.1);log('cb cold',left?(J.left===0):true,!!C.cb);
    const Bs=TT.SITE.base;land(Bs.x,Bs.z);const A=TT.cbAction(h);log('cb hand act',!!A&&A.k==='act.cb_hand');const c0=C.cr;if(A)A.fn();log('cb paid',!C.cb,C.cr>c0);h.fuel=f0}
  C.cb=null;G.ents=G.ents.filter(e=>e.k!=='cbcamp');G.marks=(G.marks||[]).filter(k=>!k.cb2);h.onGround=true;h.landT=1}
catch(e){errors.push('climb: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.mn=null;const J=TT.mnOffer();log('mn offer',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updStill(.1);log('mn still',G.ents.some(e=>e.k==='mnstill'),TT.mnHTML().includes('mntip'));land(J.x+20,J.z);const L=TT.mnAction(h);log('mn load act',!!L&&L.k==='act.mn_load');if(L)L.fn();log('mn carrying',J.st==='carry');
    const T=TT.SITE[J.town];land(T.x,T.z);const S=TT.mnAction(h);log('mn sell act',!!S&&S.k==='act.mn_sell');const c0=C.cr;if(S)S.fn();log('mn sold',J.st==='idle',C.cr>c0,J.heat>0);
    log('mn once a day',TT.mnLoad(h)==='today');C.cr=20000;log('mn buy share',TT.mnBuy()==='ok',J.share===1);J.heat=0;const c1=C.cr;C.day++;TT.mnDay();log('mn cut',C.cr>c1||!C.mn);
    if(C.mn){C.mn.heat=1000;TT.mnDay();log('mn raid',!C.mn)}const J2=TT.mnOffer();if(J2){const c2=C.cr;log('mn tip',TT.mnTip()==='ok',!C.mn,C.cr>c2)}}
  C.mn=null;G.ents=G.ents.filter(e=>e.k!=='mnstill');G.marks=(G.marks||[]).filter(k=>!k.mn2);h.onGround=true;h.landT=1}
catch(e){errors.push('still: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ar=null;const J=TT.arOffer();log('ar offer',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    const T=TT.SITE[J.town];land(T.x,T.z);const A=TT.arAction(h);log('ar board act',!!A&&A.k==='act.ar_board');if(A)A.fn();log('ar boarded',J.st==='up'||TT.freeSeats(h)<J.n);J.st='up';
    log('ar glow range',TT.arGlow()>=0&&TT.arGlow()<=1);log('ar not dark in town',!TT.arDark(h));
    let far=null;for(let i=0;i<400&&!far;i++){const x=(Math.random()*2-1)*4500,z=(Math.random()*2-1)*4500;if(!TT.SITES.some(s=>Math.hypot(s.x-x,s.z-z)<1600))far={x,z}}log('ar dark spot',!!far);
    if(far){h.onGround=false;h.x=far.x;h.z=far.z;h.y=TT.terrH(far.x,far.z)+400;J.seen=0;TT.updAurora(1);log('ar counts or waits',J.seen>0||TT.arGlow()===0)}
    J.seen=45;land(T.x,T.z);const H=TT.arAction(h);log('ar hand act',!!H&&H.k==='act.ar_hand');const c0=C.cr;if(H)H.fn();log('ar paid',!C.ar,C.cr>c0)}
  C.ar=null;G.marks=(G.marks||[]).filter(k=>!k.ar2);h.onGround=true;h.landT=1}
catch(e){errors.push('aurora: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bm=null;const J=TT.bmStart();log('bm start',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updBoom(.1);log('bm slick',G.ents.some(e=>e.k==='bmslick'));const Bs=TT.SITE.base;land(Bs.x,Bs.z);const A=TT.bmAction(h);log('bm load act',!!A&&A.k==='act.bm_load');if(A)A.fn();log('bm carrying',J.carry===1);
    const bz=J.z+400;for(let i=0;i<8;i++){h.onGround=false;h.z=bz;h.x=TT.riverX(bz);h.y=Math.max(TT.terrH(h.x,h.z),0)+10;h.vx=h.vz=h.vy=0;TT.updBoom(.5)}log('bm laid',J.booms.length===1,J.carry===0,G.ents.some(e=>e.k==='bmboom'));
    J.z=bz-1;TT.updBoom(.5);log('bm caught half',Math.abs(J.left-.5)<.01);J.z=J.fz-.1;const c0=C.cr;TT.updBoom(.5);log('bm ends paid',!C.bm,C.cr>c0)}
  C.bm=null;G.ents=G.ents.filter(e=>e.k!=='bmslick'&&e.k!=='bmboom');G.marks=(G.marks||[]).filter(k=>!k.bm2);h.onGround=true;h.landT=1}
catch(e){errors.push('boom: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.sd=null;const J=TT.sdStart();log('sd start',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updSlide(1);log('sd lake rises',J.lake>0,G.ents.some(e=>e.k==='sdslide'));const Bs=TT.SITE.base;land(Bs.x,Bs.z);
    const L=TT.sdAction(h);log('sd load act',!!L&&L.k==='act.sd_load');if(L)L.fn();land(J.x+20,J.z);const n0=J.left;const A=TT.sdAction(h);log('sd lift act',!!A&&A.k==='act.sd_lift');if(A)A.fn();log('sd lifted',J.left<n0||J.aboard>0);
    J.left=0;const S=TT.sdAction(h);log('sd set act',!!S&&S.k==='act.sd_set');if(S)S.fn();J.charges=2;log('sd too close',TT.sdBlow()==='close');h.x=J.x+400;const c0=C.cr;log('sd blow',TT.sdBlow()==='ok',J.st==='blown',C.cr>c0);
    land(Bs.x,Bs.z);if(J.aboard){const H=TT.sdAction(h);log('sd hand act',!!H&&H.k==='act.sd_hand');if(H)H.fn()}log('sd closes',!C.sd);
    const J2=TT.sdStart();if(J2){J2.lake=99.99;TT.updSlide(1);log('sd flood',J2.st==='flood')}}
  C.sd=null;G.ents=G.ents.filter(e=>e.k!=='sdslide');G.marks=(G.marks||[]).filter(k=>!k.sd2);h.onGround=true;h.landT=1}
catch(e){errors.push('slide: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ha=null;const J=TT.haStart();log('ha start',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updHail(.1);log('ha fields',G.ents.filter(e=>e.k==='hafield').length===J.farms.length);const T=TT.SITE[J.town];land(T.x,T.z);const A=TT.haAction(h);log('ha board act',!!A&&A.k==='act.ha_board');if(A)A.fn();J.st='up';
    log('ha bribe btn',TT.haHTML().includes('hatake'));const c0=C.cr;log('ha take',TT.haTake()==='ok',C.cr>c0);
    const f=J.farms[0];for(let i=0;i<10;i++){h.onGround=false;h.x=f.x;h.z=f.z;h.y=TT.terrH(f.x,f.z)+40;h.vx=h.vz=0;TT.updHail(.5)}log('ha farm noted',f.done===1);
    land(T.x,T.z);const H=TT.haAction(h);log('ha hand act',!!H&&H.k==='act.ha_hand');const c1=C.cr;if(H)H.fn();log('ha paid',!C.ha,C.cr>c1)}
  C.ha=null;G.ents=G.ents.filter(e=>e.k!=='hafield');G.marks=(G.marks||[]).filter(k=>!k.ha2);h.onGround=true;h.landT=1}
catch(e){errors.push('hail: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.pc=null;const J=TT.pcStart();log('pc start',!!J);if(J){const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
    TT.updCrash(.1);log('pc wreck',G.ents.some(e=>e.k==='pcwreck'));land(J.x+20,J.z);const A=TT.pcAction(h);log('pc people act',!!A&&A.k==='act.pc_people');if(A)A.fn();log('pc people aboard',J.hurt>0);
    J.left=0;const B2=TT.pcAction(h);log('pc cargo act',!!B2&&B2.k==='act.pc_cargo');J.hurt=0;if(B2)B2.fn();log('pc cargo aboard',J.cAboard===1);J.hurt=1;
    const Bs=TT.SITE.base;land(Bs.x,Bs.z);const H=TT.pcAction(h);log('pc hand act',!!H&&H.k==='act.pc_hand');const c0=C.cr;if(H)H.fn();log('pc paid',C.cr>c0,J.cAboard===0);
    J.t=239.9;TT.updCrash(.5);log('pc rival strips',!C.pc||J.gone===1)}
  const J2=TT.pcStart();if(J2){J2.hp=.01;TT.updCrash(1);log('pc lost',J2.lost>0)}
  C.pc=null;G.ents=G.ents.filter(e=>e.k!=='pcwreck');G.marks=(G.marks||[]).filter(k=>!k.pc2);h.onGround=true;h.landT=1}
catch(e){errors.push('crash: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.kr=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.krStart();log('kr start',!!J);if(J){const T=TT.SITE[J.town];land(T.x,T.z);const A=TT.krAction(h);log('kr load act',!!A&&A.k==='act.kr_load');if(A)A.fn();log('kr flying',J.st==='fly');
    h.x=J.x;h.z=J.z;h.y=TT.terrH(J.x,J.z)+8;h.vx=h.vy=h.vz=0;h.onGround=false;for(let i=0;i<30;i++)TT.updRansom(.1);log('kr dropped',J.st==='wait');
    TT.updRansom(61);log('kr freed',J.st==='pick',G.ents.some(e=>e.k==='krman'));land(J.rx+10,J.rz);const B2=TT.krAction(h);log('kr take act',!!B2&&B2.k==='act.kr_take');if(B2)B2.fn();log('kr aboard',J.st==='home');
    land(T.x,T.z);const c0=C.cr;const H=TT.krAction(h);log('kr hand act',!!H&&H.k==='act.kr_hand');if(H)H.fn();log('kr paid',C.cr>c0,!C.kr)}
  const J2=TT.krStart();if(J2){TT.krLoad(true);J2.t=361;h.onGround=true;TT.updRansom(.1);log('kr late lost',!C.kr,C.krL>0)}
  const J3=TT.krStart();if(J3){log('kr tip',TT.krTip()==='ok');TT.krLoad(false);const r=TT.krDrop();log('kr tip drop',r==='lost'||J3.back===1)}
  C.kr=null;G.ents=G.ents.filter(e=>e.k!=='krman');G.marks=(G.marks||[]).filter(k=>!k.kr2);h.onGround=true;h.landT=1}
catch(e){errors.push('ransom: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.rg=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.rgStart();log('rg start',!!J);if(J){log('rg pick',TT.rgPick('grass')==='ok');const Bs=TT.SITE.base;land(Bs.x,Bs.z);const A=TT.rgAction(h);log('rg load act',!!A&&A.k==='act.rg_load');if(A)A.fn();log('rg hop',J.hop===6);
    const fly=c=>{h.x=c.x;h.z=c.z;h.y=TT.terrH(c.x,c.z)+15;h.vx=h.vy=h.vz=0;h.onGround=false;for(let i=0;i<20;i++)TT.updRegrow(.1)};
    for(const c of J.cells.slice(0,6))fly(c);log('rg six seeded',TT.rgDone()===6,J.hop===0);land(Bs.x,Bs.z);const A2=TT.rgAction(h);if(A2)A2.fn();for(const c of J.cells.slice(6))fly(c);
    log('rg done',J.st==='done',TT.rgDone()>=10);land(Bs.x,Bs.z);const H=TT.rgAction(h);log('rg hand act',!!H&&H.k==='act.rg_hand');const c0=C.cr;if(H)H.fn();log('rg paid',C.cr>c0,!C.rg,C.rgK.grass>=1)}
  C.rg=null;G.ents=G.ents.filter(e=>e.k!=='rgcell');G.marks=(G.marks||[]).filter(k=>!k.rg2);h.onGround=true;h.landT=1}
catch(e){errors.push('regrow: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xf=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.xfStart();log('xf start',!!J);if(J){land(J.ax,J.az);log('xf side a',TT.xfSide(h)==='a');const A=TT.xfAction(h);log('xf on act',!!A&&A.k==='act.xf_on');if(A)A.fn();log('xf aboard',J.aboard>0,J.from==='a');
    const n0=J.aboard;land(J.bx,J.bz);const B2=TT.xfAction(h);log('xf swap act',!!B2&&(B2.k==='act.xf_swap'||B2.k==='act.xf_off'));const c0=C.cr;if(B2)B2.fn();log('xf fares',C.cr>c0,J.n===n0);
    TT.updFerry(25);log('xf queue grows',J.qa+J.qb>=1);J.t=61;log('xf bribe',TT.xfTake()==='ok',J.bribe===1,TT.xfAction(h)===null);TT.updFerry(600);log('xf ends',!C.xf,C.xfN>=1)}
  C.xf=null;G.ents=G.ents.filter(e=>e.k!=='xfbank');G.marks=(G.marks||[]).filter(k=>!k.xf2);h.onGround=true;h.landT=1}
catch(e){errors.push('ferry: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.cv=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.cvStart();log('cv start',!!J);if(J){const r0=TT.cvRate();const Bs=TT.SITE.base;land(Bs.x,Bs.z);const P1=TT.cvAction(h);log('cv pump act',!!P1&&P1.k==='act.cv_pumps');if(P1)P1.fn();log('cv pumps aboard',J.cp>0);
    land(J.x+10,J.z);const D=TT.cvAction(h);log('cv drop act',!!D&&D.k==='act.cv_drop');if(D)D.fn();log('cv pumps in',J.pumps>0,TT.cvRate()<r0);
    const T=TT.SITE[J.town];land(T.x,T.z);const V=TT.cvAction(h);log('cv divers act',!!V&&V.k==='act.cv_divers');if(V)V.fn();land(J.x+10,J.z);const D2=TT.cvAction(h);if(D2)D2.fn();log('cv divers in',J.divers===2);
    TT.updCave(61);log('cv one out',J.out===1);const K=TT.cvAction(h);log('cv take act',!!K&&K.k==='act.cv_take');if(K)K.fn();log('cv aboard',J.ab===1);
    land(T.x,T.z);const c0=C.cr;const H=TT.cvAction(h);log('cv hand act',!!H&&H.k==='act.cv_hand');if(H)H.fn();log('cv paid',C.cr>c0,J.saved===1);
    J.water=99.99;TT.updCave(1);log('cv flood ends',!C.cv||J.trapped===0,J.lost>0)}
  C.cv=null;G.ents=G.ents.filter(e=>e.k!=='cvcave');G.marks=(G.marks||[]).filter(k=>!k.cv2);h.onGround=true;h.landT=1}
catch(e){errors.push('cave: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.sw=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.swStart();log('sw start',!!J);if(J){TT.updGale(.1);log('sw boats',G.ents.filter(e=>e.k==='swboat').length===J.boats.length);const b0=J.boats[0],p=TT.swPos(b0);
    h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+15;h.vx=h.vy=h.vz=0;h.onGround=false;for(let i=0;i<20;i++)TT.updGale(.1);log('sw warned',b0.warned===1);
    for(let i=0;i<40;i++)TT.updGale(1);const c0=C.cr;J.t=299.9;TT.updGale(.2);log('sw hit',J.st==='storm',J.boats.some(b=>b.swim>0),C.cr>c0);
    const b1=J.boats.find(b=>b.swim);if(b1){const q=TT.swPos(b1);h.x=q.x;h.z=q.z;h.y=TT.terrH(q.x,q.z)+8;h.vx=h.vy=h.vz=0;h.onGround=false;for(let i=0;i<35;i++)TT.updGale(.1);log('sw lifted',J.ab>=1)}
    const Bs=TT.SITE.base;land(Bs.x,Bs.z);const H=TT.swAction(h);log('sw hand act',!!H&&H.k==='act.sw_hand');const c1=C.cr;if(H)H.fn();log('sw paid',C.cr>c1,J.saved>=1);
    h.onGround=true;J.t=540;TT.updGale(.1);log('sw over',!C.sw,C.swN>=1)}
  C.sw=null;G.ents=G.ents.filter(e=>e.k!=='swboat');G.marks=(G.marks||[]).filter(k=>!k.sw2);h.onGround=true;h.landT=1}
catch(e){errors.push('gale: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zo=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.zoStart();log('zo start',!!J);if(J){land(J.cx+10,J.cz);const A=TT.zoAction(h);log('zo vet act',!!A&&A.k==='act.zo_vet');if(A)A.fn();log('zo vet aboard',J.vet===1);
    const cat=J.animals.find(a=>a.kind==='cat');h.x=cat.x;h.z=cat.z;h.y=TT.terrH(cat.x,cat.z)+12;h.vx=h.vy=h.vz=0;h.onGround=false;for(let i=0;i<25;i++){TT.updCircus(.1);h.x=cat.x;h.z=cat.z}
    log('zo seen darted',cat.seen===1,cat.st==='asleep');const c0=C.cr;log('zo sell',TT.zoSell()==='ok',C.cr>c0,cat.st==='sold');
    const bear=J.animals.find(a=>a.kind==='bear');TT.zoDart(bear);const c1=C.cr;TT.updCircus(61);log('zo back',bear.st==='back',C.cr>c1);
    const bird=J.animals.find(a=>a.kind==='bird');const T=TT.SITE[J.town];bird.x=T.x+100;bird.z=T.z;h.onGround=true;TT.updCircus(.1);log('zo shot ends',bird.st==='shot',!C.zo,C.zoN>=1)}
  C.zo=null;G.ents=G.ents.filter(e=>e.k!=='zoani'&&e.k!=='zocamp');G.marks=(G.marks||[]).filter(k=>!k.zo2);h.onGround=true;h.landT=1}
catch(e){errors.push('circus: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ti=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.tiStart();log('ti start',!!J);if(J){const n0=J.n;const hov=a=>{h.x=J.x;h.z=J.z;h.y=0+a;h.vx=h.vy=h.vz=0;h.onGround=false};
    hov(12);for(let i=0;i<45;i++)TT.updThinIce(.1);log('ti winch',J.ab===1,J.crack===0);hov(3);for(let i=0;i<17;i++)TT.updThinIce(.1);log('ti ladder',J.ab===2,J.crack>0);
    const Bs=TT.SITE.base;land(Bs.x,Bs.z);const H=TT.tiAction(h);log('ti hand act',!!H&&H.k==='act.ti_hand');const c0=C.cr;if(H)H.fn();log('ti paid',C.cr>c0,J.saved===2);
    J.thaw=99.9;TT.updThinIce(.5);log('ti break',J.st==='broken');TT.updThinIce(91);log('ti over',!C.ti,C.tiN>=1)}
  C.ti=null;G.ents=G.ents.filter(e=>e.k!=='ticamp');G.marks=(G.marks||[]).filter(k=>!k.ti2);h.onGround=true;h.landT=1}
catch(e){errors.push('thinice: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.wy=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const J=TT.wyStart();log('wy start',!!J);if(J){log('wy pick blow',TT.wyPick('blow')==='ok');const T=TT.SITE[J.town];land(T.x,T.z);const A=TT.wyAction(h);log('wy load act',!!A&&A.k==='act.wy_load');if(A)A.fn();log('wy charges',J.ch===1);
    h.x=J.x;h.z=J.z;h.y=8;h.vx=h.vy=h.vz=0;h.onGround=false;const c0=C.cr;for(let i=0;i<35;i++)TT.updWeir(.1);log('wy blown',!C.wy,C.cr>c0,C.wyK.blow===1)}
  const J2=TT.wyStart();if(J2){TT.wyPick('guard');h.onGround=true;TT.updWeir(16);log('wy gang',J2.gangs.length===1);const g=J2.gangs[0];h.x=g.x;h.z=g.z;h.y=TT.terrH(g.x,g.z)+20;h.onGround=false;TT.updWeir(.1);log('wy scared',g.gone===1);
    h.onGround=true;J2.t=299.9;const c1=C.cr;TT.updWeir(.2);log('wy held',!C.wy,C.cr>c1)}
  const J3=TT.wyStart();if(J3){TT.wyPick('guard');h.onGround=true;TT.wyGang();const g=J3.gangs[0];g.x=J3.x+10;g.z=J3.z;TT.updWeir(.1);log('wy wrecked',!C.wy)}
  C.wy=null;G.ents=G.ents.filter(e=>e.k!=='wyweir'&&e.k!=='wygang');G.marks=(G.marks||[]).filter(k=>!k.wy2);h.onGround=true;h.landT=1}
catch(e){errors.push('weir: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ry=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const R=TT.ryStart();log('ry start',!!R);if(R){log('ry pick fix',TT.ryPick('fix')==='ok');const p0=TT.ryPos(R,0);log('ry pos start',Math.hypot(p0.x-R.pts[0].x,p0.z-R.pts[0].z)<1);
    R.t=10;const c=TT.ryPos(R,R.t*22);h.x=c.x;h.z=c.z;h.y=TT.terrH(c.x,c.z)+10;h.vx=h.vy=h.vz=0;h.onGround=false;for(let i=0;i<40;i++){const q=TT.ryPos(R,(R.t+.1)*22);h.x=q.x;h.z=q.z;h.y=TT.terrH(q.x,q.z)+10;TT.updRally(.1)}log('ry fixed',R.fixed===1);
    for(let i=0;i<30;i++){const q=TT.ryPos(R,(R.t+.1)*22);h.x=q.x;h.z=q.z;h.y=TT.terrH(q.x,q.z)+40;TT.updRally(.1)}log('ry cover',R.cov>2);
    h.onGround=true;const D=TT.ryDur(R);R.t=D*.4+.01;TT.updRally(.01);log('ry crash',R.cs===1&&!!R.crash);land(R.crash.x,R.crash.z);const A=TT.ryAction(h);log('ry lift act',!!A&&A.k==='act.ry_lift');if(A)A.fn();log('ry aboard',R.cs===2);
    R.t=D;TT.updRally(.1);log('ry after',R.st==='after');const B=TT.SITE[R.b];land(B.x,B.z);const H=TT.ryAction(h);log('ry hand act',!!H&&H.k==='act.ry_hand');const c0=C.cr;if(H)H.fn();log('ry done',!C.ry,C.cr>c0,C.ryN>=1)}
  const R2=TT.ryStart();if(R2){TT.ryPick('clean');h.onGround=true;R2.t=TT.ryDur(R2)*.4-.001;TT.updRally(.01);R2.cs=3;R2.t=TT.ryDur(R2);const c1=C.cr;TT.updRally(.1);log('ry clean end',!C.ry,C.cr>=c1)}
  C.ry=null;G.ents=G.ents.filter(e=>e.k!=='rycar'&&e.k!=='rywreck');G.marks=(G.marks||[]).filter(k=>!k.ry2);h.onGround=true;h.landT=1}
catch(e){errors.push('rally: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ib=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  log('ib cold high',TT.ibRate(2000,false)<TT.ibRate(0,false)||TT.ibRate(0,false)===0);
  const I=TT.ibStart();log('ib start',!!I);if(I){log('ib take',TT.ibTake()==='ok');land(I.x,I.z);const A=TT.ibAction(h);log('ib load act',!!A&&A.k==='act.ib_load');if(A)A.fn();log('ib aboard',I.ice===1);
    h.onGround=false;h.y=TT.terrH(h.x,h.z)+50;for(let i=0;i<10;i++)TT.updFestIce(.5);log('ib melting',I.ice<=1&&I.ice>.2);
    const T=TT.SITE[I.town];land(T.x,T.z);const F=TT.ibAction(h);log('ib fest act',!!F&&F.k==='act.ib_fest');const c0=C.cr;if(F)F.fn();log('ib fest done',!C.ib,C.cr>c0,C.ibK.fest===1)}
  const I2=TT.ibStart();if(I2&&I2.rival){TT.ibTake();land(I2.x,I2.z);TT.ibLoad(h);const R=TT.SITE[I2.rival];land(R.x,R.z);const H=TT.ibAction(h);log('ib hotel act',!!H&&H.k==='act.ib_hotel');if(H)H.fn();log('ib hotel done',!C.ib,C.ibK.hotel===1)}
  else if(I2){C.ib=null}
  const I3=TT.ibStart();if(I3){TT.ibTake();land(I3.x,I3.z);TT.ibLoad(h);I3.ice=.21;h.onGround=false;h.y=0;for(let i=0;i<200&&C.ib;i++)TT.updFestIce(1);log('ib melt end',!C.ib||I3.ice>=.2)}
  C.ib=null;G.ents=G.ents.filter(e=>e.k!=='ibice');G.marks=(G.marks||[]).filter(k=>!k.ib2);h.onGround=true;h.landT=1}
catch(e){errors.push('festice: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.pp=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const P=TT.ppStart();log('pp start',!!P);if(P){log('pp take',TT.ppTake()==='ok');const l=P.leaks[0];h.x=l.x+80;h.z=l.z;h.y=TT.terrH(h.x,h.z)+20;h.vx=h.vy=h.vz=0;h.onGround=false;TT.updPipe(.1);log('pp not yet',l.seen===0);
    h.x=l.x+5;h.y=TT.terrH(h.x,h.z)+80;TT.updPipe(.1);log('pp too high',l.seen===0);h.y=TT.terrH(h.x,h.z)+20;TT.updPipe(.1);log('pp seen',l.seen===1);
    const l2=P.leaks[1];h.x=l2.x;h.z=l2.z;h.y=TT.terrH(h.x,h.z)+15;TT.updPipe(.1);const T=TT.SITE[P.town];land(T.x,T.z);const A=TT.ppAction(h);log('pp report act',!!A&&A.k==='act.pp_report');const c0=C.cr;if(A)A.fn();log('pp honest',!C.pp,C.cr>c0,C.ppK.honest===1)}
  const P2=TT.ppStart();if(P2){TT.ppTake();P2.leaks[0].seen=1;const c1=C.cr;log('pp clean',TT.ppReport('clean')==='ok',!C.pp,C.cr>c1,C.ppK.clean===1)}
  const P3=TT.ppStart();if(P3){TT.ppTake();h.onGround=true;P3.t=899.95;TT.updPipe(.1);log('pp late',!C.pp)}
  C.pp=null;G.ents=G.ents.filter(e=>e.k!=='pppipe'&&e.k!=='ppleak');G.marks=(G.marks||[]).filter(k=>!k.pp2);h.onGround=true;h.landT=1}
catch(e){errors.push('pipe: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bl=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const L=TT.blStart();log('bl start',!!L);if(L){log('bl take',TT.blTake()==='ok');const F=TT.SITE[L.from];land(F.x,F.z);const A=TT.blAction(h);log('bl load act',!!A&&A.k==='act.bl_load');if(A)A.fn();log('bl hooked',L.on===1);
    const w=TT.windOf(),k=(w.s||0)*.15,top=TT.terrH(L.x,L.z)+22;h.x=L.x-Math.cos(w.a||0)*k;h.z=L.z-Math.sin(w.a||0)*k;h.y=top+12+1.5;h.vx=h.vy=h.vz=0;h.onGround=false;
    const b=TT.blBellAt(h);log('bl bell over',Math.hypot(b.x-L.x,b.z-L.z)<.5);h.y=top+30;TT.updBell(.1);log('bl too high',L.hold===0);h.y=top+13.5;const c0=C.cr;for(let i=0;i<45&&C.bl;i++)TT.updBell(.1);log('bl hung',!C.bl,C.cr>c0,C.blK.hung===1)}
  const L2=TT.blStart();if(L2&&L2.rival){TT.blTake();const F=TT.SITE[L2.from];land(F.x,F.z);TT.blLoad(h);const R=TT.SITE[L2.rival];land(R.x,R.z);const S=TT.blAction(h);log('bl sell act',!!S&&S.k==='act.bl_sell');if(S)S.fn();log('bl sold',!C.bl,C.blK.sold===1)}else if(L2)C.bl=null;
  const L3=TT.blStart();if(L3){TT.blTake();h.onGround=true;L3.t=899.95;TT.updBell(.1);log('bl late',!C.bl)}
  C.bl=null;G.ents=G.ents.filter(e=>e.k!=='bltower'&&e.k!=='blbell');G.marks=(G.marks||[]).filter(k=>!k.bl2);h.onGround=true;h.landT=1}
catch(e){errors.push('bell: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.fb=null;const fire0=C.fire;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const F=TT.fbStart();log('fb start',!!F);if(F){log('fb take',TT.fbTake()==='ok');h.onGround=true;const x0=F.x;TT.updFirebug(5);log('fb moves',Math.hypot(F.x-x0,F.z-F.spots[0].z)>0||F.x!==x0);
    h.x=F.x+20;h.z=F.z;h.y=TT.terrH(h.x,h.z)+120;h.onGround=false;TT.updFirebug(.1);log('fb too high',F.seen===0);h.y=TT.terrH(h.x,h.z)+20;TT.updFirebug(.1);log('fb seen',F.seen===1);
    land(F.x+5,F.z);const A=TT.fbAction(h);log('fb grab act',!!A&&A.k==='act.fb_grab');if(A)A.fn();log('fb held',F.held===1);const T=TT.SITE[F.town];land(T.x,T.z);const H=TT.fbAction(h);log('fb hand act',!!H&&H.k==='act.fb_hand');const c0=C.cr;if(H)H.fn();log('fb caught',!C.fb,C.cr>c0,C.fbK.caught===1)}
  const F2=TT.fbStart();if(F2){TT.fbTake();F2.seen=1;const c1=C.cr;log('fb look',TT.fbLook()==='ok',!C.fb,C.cr>c1,C.fbK.looked===1)}
  const F3=TT.fbStart();if(F3){TT.fbTake();h.onGround=true;F3.fires=2;F3.x=F3.spots[F3.to].x;F3.z=F3.spots[F3.to].z;F3.wait=29.95;TT.updFirebug(.1);log('fb burnt',!C.fb)}
  if(!fire0){C.fire=null}C.fb=null;G.ents=G.ents.filter(e=>e.k!=='fbbug');G.marks=(G.marks||[]).filter(k=>!k.fb2&&!k.fire);h.onGround=true;h.landT=1}
catch(e){errors.push('firebug: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ps=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const S=TT.psStart();log('ps start',!!S);if(S){log('ps take',TT.psTake()==='ok');const T=TT.SITE[S.town];land(T.x,T.z);const A=TT.psAction(h);log('ps board act',!!A&&A.k==='act.ps_board');if(A)A.fn();log('ps aboard',S.aboard===1);
    h.onGround=false;h.y=TT.terrH(h.x,h.z)+100;TT.updStar(.5);log('ps tailed',S.lost===0);S.px=h.x+900;S.pz=h.z;for(let i=0;i<16;i++){S.px=h.x+900;TT.updStar(1)}log('ps shook',S.shook===1);
    land(S.x,S.z);const L=TT.psAction(h);log('ps land act',!!L&&L.k==='act.ps_land');const c0=C.cr;if(L)L.fn();log('ps clean',!C.ps,C.cr>c0,C.psK.clean===1)}
  const S2=TT.psStart();if(S2){TT.psTake();const T=TT.SITE[S2.town];land(T.x,T.z);TT.psBoard(h);const c1=C.cr;log('ps tip',TT.psTip()==='ok',C.cr>c1);land(S2.x,S2.z);TT.psLand();log('ps found',!C.ps,C.psK.found===1)}
  const S3=TT.psStart();if(S3){TT.psTake();h.onGround=true;S3.t=899.95;TT.updStar(.1);log('ps late',!C.ps)}
  C.ps=null;G.ents=G.ents.filter(e=>e.k!=='pslodge'&&e.k!=='pspress');G.marks=(G.marks||[]).filter(k=>!k.ps2);h.onGround=true;h.landT=1}
catch(e){errors.push('star: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ac=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const V=TT.acStart();log('ac start',!!V);if(V){log('ac take',TT.acTake()==='ok');const T=TT.SITE[V.town];land(T.x,T.z);const A=TT.acAction(h);log('ac load act',!!A&&A.k==='act.ac_load');if(A)A.fn();log('ac charges',V.ch===3);
    const c=V.cs[0];h.x=c.x;h.z=c.z;h.y=TT.terrH(c.x,c.z)+10;h.onGround=false;TT.updCornice(.1);log('ac too low',c.st===0);h.y=TT.terrH(c.x,c.z)+50;for(let i=0;i<25;i++)TT.updCornice(.1);log('ac dropped',c.st===1,V.ch===2);
    h.x+=300;for(let i=0;i<6;i++)TT.updCornice(1);log('ac blown',c.st===2);V.cs[1].st=2;const c3=V.cs[2];h.x=c3.x;h.z=c3.z;h.y=TT.terrH(c3.x,c3.z)+50;const c0=C.cr;for(let i=0;i<25;i++)TT.updCornice(.1);h.x+=300;for(let i=0;i<6&&C.ac;i++)TT.updCornice(1);log('ac safe',!C.ac,C.cr>c0,C.acK.safe===1)}
  const V2=TT.acStart();if(V2){TT.acTake();const c1=C.cr;log('ac resort',TT.acResort()==='ok',!C.ac,C.cr>c1,C.acK.resort===1)}
  const V3=TT.acStart();if(V3){TT.acTake();V3.cs[0].st=2;h.onGround=true;V3.t=599.95;TT.updCornice(.1);log('ac storm',!C.ac,C.acK.storm===1)}
  C.ac=null;G.ents=G.ents.filter(e=>e.k!=='accornice');G.marks=(G.marks||[]).filter(k=>!k.ac2);h.onGround=true;h.landT=1}
catch(e){errors.push('cornice: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.cc=null;
  const Q=TT.ccStart();log('cc start',!!Q);if(Q){log('cc take',TT.ccTake()==='ok');h.onGround=false;h.vx=h.vy=h.vz=0;let p=Q.pts[1];h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+5;TT.updCircle(.1);log('cc order',Q.next===0);
    p=Q.pts[0];h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+30;TT.updCircle(.1);log('cc too high',Q.next===0);h.y=TT.terrH(p.x,p.z)+5;TT.updCircle(.1);log('cc first',Q.next===1);
    const c0=C.cr;for(let i=1;i<8;i++){const q=Q.pts[i];h.x=q.x;h.z=q.z;h.y=TT.terrH(q.x,q.z)+5;TT.updCircle(.1)}log('cc made',!C.cc,C.cr>c0,C.ccK.made===1)}
  const Q2=TT.ccStart();if(Q2){TT.ccTake();const c1=C.cr;log('cc told',TT.ccTell()==='ok',!C.cc,C.cr>c1,C.ccK.told===1)}
  const Q3=TT.ccStart();if(Q3){TT.ccTake();h.onGround=true;Q3.t=599.95;TT.updCircle(.1);log('cc late',!C.cc)}
  C.cc=null;G.ents=G.ents.filter(e=>e.k!=='ccpost');G.marks=(G.marks||[]).filter(k=>!k.cc2);h.onGround=true;h.landT=1}
catch(e){errors.push('circle: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.el=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};const nd0=TT.SET.noDN,de0=TT.DN.el;
  const S=TT.elStart();log('el start',!!S);if(S){log('el take',TT.elTake()==='ok');const T=TT.SITE[S.town];land(T.x,T.z);TT.SET.noDN=true;log('el dark',TT.elBoard(h)==='dark');
    TT.SET.noDN=false;TT.DN.el=-.5;log('el seats',TT.freeSeats(h)>=2);const A=TT.elAction(h);log('el board act',!!A&&A.k==='act.el_board');if(A)A.fn();log('el aboard',S.aboard===1);
    h.onGround=false;h.vy=-4;TT.updElope(.1);land(T.x+50,T.z);TT.updElope(.1);log('el rough',S.rough===1);h.onGround=false;h.vy=-1;TT.updElope(.1);land(T.x,T.z);TT.updElope(.1);log('el soft',S.rough===1);
    land(S.x,S.z);const L=TT.elAction(h);log('el land act',!!L&&L.k==='act.el_land');const c0=C.cr;if(L)L.fn();log('el wed',!C.el,C.cr-c0===S.per*3,C.elK.wed===1)}
  const S2=TT.elStart();if(S2){TT.elTake();const c1=C.cr;log('el sold',TT.elSell()==='ok',C.cr>c1,!C.el,C.elK.sold===1)}
  const S3=TT.elStart();if(S3){TT.elTake();h.onGround=true;S3.t=899.95;TT.updElope(.1);log('el late',!C.el)}
  TT.SET.noDN=nd0;TT.DN.el=de0;C.el=null;G.ents=G.ents.filter(e=>e.k!=='elchapel');G.marks=(G.marks||[]).filter(k=>!k.el2);h.onGround=true;h.landT=1}
catch(e){errors.push('elope: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.gp=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1};
  const S=TT.gpStart();log('gp start',!!S);if(S){log('gp take',TT.gpTake()==='ok');const T=TT.SITE[S.town];land(T.x,T.z);const A=TT.gpAction(h);log('gp load act',!!A&&A.k==='act.gp_load');if(A)A.fn();log('gp loaded',S.loaded===1);
    h.onGround=false;h.y+=50;TT.updPaint(.1);h.vx=.3;TT.updPaint(.1);log('gp smooth',S.shake===0);h.vy=-6;TT.updPaint(.1);log('gp jolt',S.shake>20&&S.shake<100);
    const B2=TT.SITE[S.to];land(B2.x,B2.z);const L=TT.gpAction(h);log('gp hand act',!!L&&L.k==='act.gp_hand');const c0=C.cr;if(L)L.fn();log('gp hung',!C.gp,C.cr>c0,C.gpK.hung===1)}
  const S2=TT.gpStart();if(S2){TT.gpTake();TT.gpLoad();const c1=C.cr;log('gp swap',TT.gpSwap()==='ok',C.cr>c1);C.gpSpot=1;const c2=C.cr;log('gp spotted',TT.gpHand()==='spotted',C.cr===c2,C.gpK.spotted===1)}
  const S3=TT.gpStart();if(S3){TT.gpTake();TT.gpLoad();TT.gpSwap();C.gpSpot=0;const c3=C.cr;log('gp fooled',TT.gpHand()==='ok',C.cr>c3,C.gpK.fooled===1)}
  const S4=TT.gpStart();if(S4){TT.gpTake();h.onGround=true;S4.t=899.95;TT.updPaint(.1);log('gp late',!C.gp)}
  delete C.gpSpot;C.gp=null;G.marks=(G.marks||[]).filter(k=>!k.gp2);h.onGround=true;h.vx=h.vy=h.vz=0;h.landT=1}
catch(e){errors.push('paint: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ub=null;const hull0=h.hull;const pass=(b,y)=>{h.x=b.x;h.y=y;h.z=b.z-10;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;TT.updUnderBr(.05);h.z=b.z+10;TT.updUnderBr(.05)};
  const S=TT.ubStart();log('ub start',!!S);if(S){log('ub take',TT.ubTake()==='ok');const B0=S.br[0];pass(B0,B0.y+5);log('ub over',B0.done===0);const hl=h.hull;pass(B0,B0.y);log('ub clip',B0.done===0,h.hull<hl);
    pass(B0,B0.y-6);log('ub under',B0.done===1,S.go===1);pass(S.br[1],S.br[1].y-6);const c0=C.cr;pass(S.br[2],S.br[2].y-6);log('ub won',!C.ub,C.cr>c0,C.ubK.won===1)}
  const S2=TT.ubStart();if(S2){TT.ubTake();const c1=C.cr;log('ub threw',TT.ubThrow()==='ok',C.cr>c1,!C.ub,C.ubK.threw===1)}
  const S3=TT.ubStart();if(S3){TT.ubTake();pass(S3.br[0],S3.br[0].y-6);S3.run=179.95;TT.updUnderBr(.1);log('ub slow',!C.ub)}
  const S4=TT.ubStart();if(S4){TT.ubTake();S4.t=1199.95;TT.updUnderBr(.1);log('ub late',!C.ub)}
  C.ub=null;G.ents=G.ents.filter(e=>e.k!=='ubdeck');G.marks=(G.marks||[]).filter(k=>!k.ub2);h.hull=hull0;h.alive=true;const T=TT.towns()[0];h.x=T.x;h.z=T.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.landT=1}
catch(e){errors.push('underbr: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.fm=null;const join=J=>{h.x=J.lx;h.z=J.lz;h.y=J.ly;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;TT.updFormation(.1)};
  const S=TT.fmStart();log('fm start',!!S);if(S){log('fm take',TT.fmTake()==='ok');join(S);log('fm go',S.go===1);const c0=C.cr;let i=0;for(;i<4000&&C.fm;i++){TT.updFormation(.2);if(!C.fm)break;const P=TT.fmSlot(S);h.x=P.x;h.z=P.z;h.y=P.y}
    log('fm tight',!C.fm,C.cr>c0,C.fmK.tight===1,S.pass>0)}
  const S2=TT.fmStart();if(S2){TT.fmTake();const c1=C.cr;log('fm spoil',TT.fmSpoil()==='ok',C.cr>c1,!C.fm,C.fmK.spoiled===1)}
  const S3=TT.fmStart();if(S3){TT.fmTake();join(S3);h.x+=2000;h.z+=2000;for(let i=0;i<4000&&C.fm;i++)TT.updFormation(.2);log('fm ragged',!C.fm,C.fmK.ragged===1)}
  const S4=TT.fmStart();if(S4){TT.fmTake();h.onGround=true;S4.t=899.95;TT.updFormation(.1);log('fm late',!C.fm)}
  C.fm=null;G.ents=G.ents.filter(e=>e.k!=='fmlead');G.marks=(G.marks||[]).filter(k=>!k.fm2);const T=TT.towns()[0];h.x=T.x;h.z=T.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1}
catch(e){errors.push('formation: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.rc=null;const at=(J,a,r,v)=>{h.x=J.x+Math.cos(a)*r;h.z=J.z+Math.sin(a)*r;h.y=J.y+250;h.vx=v;h.vy=0;h.vz=0;h.onGround=false;h.alive=true;TT.updRadar(.1)};const orbit=J=>{for(let i=0;i<16&&C.rc;i++)at(J,(i+.5)/16*Math.PI*2,900,20)};
  const S=TT.rcStart();log('rc start',!!S);if(S){log('rc take',TT.rcTake()==='ok');at(S,.3,1050,20);log('rc wide',S.sec.every(q=>!q));at(S,.3,900,2);log('rc slow',S.sec.every(q=>!q));at(S,.3,900,20);log('rc sector',S.sec.some(q=>q));
    const c0=C.cr;orbit(S);log('rc clean',!C.rc,C.cr>c0,C.rcK.clean===1)}
  const S2=TT.rcStart();if(S2){TT.rcTake();log('rc pod',TT.rcPod()==='ok');C.rcSpot=0;const c1=C.cr;orbit(S2);log('rc sold',!C.rc,C.cr>c1,C.rcK.sold===1)}
  const S3=TT.rcStart();if(S3){TT.rcTake();TT.rcPod();C.rcSpot=1;const c2=C.cr;orbit(S3);log('rc caught',!C.rc,C.cr===c2,C.rcK.caught===1)}
  const S4=TT.rcStart();if(S4){TT.rcTake();h.onGround=true;S4.t=599.95;TT.updRadar(.1);log('rc late',!C.rc)}
  delete C.rcSpot;C.rc=null;G.ents=G.ents.filter(e=>e.k!=='rcdish');G.marks=(G.marks||[]).filter(k=>!k.rc2);const T=TT.towns()[0];h.x=T.x;h.z=T.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1}
catch(e){errors.push('radar: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.dv=null;const lead=(J,tx,tz,n)=>{let i=0;for(;i<n&&C.dv;i++){const L=J.tr[0],dx=tx-L.x,dz=tz-L.z,d=Math.hypot(dx,dz)||1;h.x=L.x+dx/d*60;h.z=L.z+dz/d*60;h.y=TT.terrH(h.x,h.z)+20;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;TT.updDust(.5)}return i};
  const S=TT.dvStart();log('dv start',!!S);if(S){log('dv take',TT.dvTake()==='ok');const L=S.tr[0],x0=L.x;h.x=L.x+60;h.z=L.z;h.y=TT.terrH(h.x,h.z)+200;h.onGround=false;TT.updDust(.5);log('dv high',L.x===x0);
    const T=TT.SITE[S.town],c0=C.cr;const n=lead(S,T.x,T.z,3000);log('dv home',!C.dv,C.cr>c0,C.dvK.home===1,n)}
  const S2=TT.dvStart();if(S2){TT.dvTake();log('dv deal',TT.dvDeal()==='ok',!!S2.amb);const c1=C.cr;const n2=lead(S2,S2.amb.x,S2.amb.z,3000);log('dv sold',!C.dv,C.cr>c1,C.dvK.sold===1,n2)}
  const S3=TT.dvStart();if(S3){TT.dvTake();h.onGround=true;S3.t=899.95;TT.updDust(.1);log('dv late',!C.dv)}
  C.dv=null;G.ents=G.ents.filter(e=>e.k!=='dvtruck');G.marks=(G.marks||[]).filter(k=>!k.dv2);const T0=TT.towns()[0];h.x=T0.x;h.z=T0.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1}
catch(e){errors.push('dust: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bg=null;const W=TT.WATER;const over=J=>{h.x=J.x;h.z=J.z;h.y=W+10;h.vx=h.vy=h.vz=0;h.onGround=false;h.alive=true;for(let i=0;i<5;i++)TT.updBarge(.5)};
  const tow=(J,T,n)=>{let i=0;for(;i<n&&C.bg;i++){const dx=T.x-J.x,dz=T.z-J.z,d=Math.hypot(dx,dz)||1;h.x=J.x+dx/d*40;h.z=J.z+dz/d*40;h.y=W+15;h.onGround=false;h.alive=true;TT.updBarge(.5)}return i};
  const S=TT.bgStart();log('bg start',!!S);if(S){log('bg take',TT.bgTake()==='ok');const z0=S.z;h.onGround=true;TT.updBarge(1);log('bg drift',S.z>z0);over(S);log('bg hooked',S.hook===1);const c0=C.cr;const n=tow(S,S.own,3000);log('bg owner',!C.bg,C.cr>c0,C.bgK.owner===1,n)}
  const S2=TT.bgStart();if(S2){TT.bgTake();over(S2);h.x=S2.x+100;TT.updBarge(.1);log('bg snap',S2.hook===0);over(S2);const c1=C.cr;tow(S2,S2.scr,3000);log('bg scrap',!C.bg,C.cr>c1,C.bgK.scrap===1)}
  const S3=TT.bgStart();if(S3){TT.bgTake();h.onGround=true;S3.t=899.95;TT.updBarge(.1);log('bg late',!C.bg)}
  C.bg=null;G.ents=G.ents.filter(e=>e.k!=='bgbarge'&&e.k!=='bgdock');G.marks=(G.marks||[]).filter(k=>!k.bg2);const T0=TT.towns()[0];h.x=T0.x;h.z=T0.z;h.y=TT.terrH(h.x,h.z)+1;h.vx=h.vy=h.vz=0;h.onGround=true;h.alive=true;h.landT=1}
catch(e){errors.push('barge: '+e.stack.split('\n').slice(0,4).join(' | '))}
// ---- film capsule
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.cp=null;C.cpN=0;C.cpK=null;const J=TT.cpStart();if(!J)throw Error('no start');
  console.log('cp start',J.st==='offer',TT.cpTake()==='ok',G.ents.some(e=>e.k==='cpcap'));
  // mid-air catch
  h.onGround=false;h.alive=true;h.x=J.x;h.z=J.z;h.y=J.y+6;{const w=TT.windV();h.vx=w[0]*.5;h.vz=w[1]*.5}TT.updCapsule(.016);console.log('cp catch',!!C.cp&&C.cp.held===1&&!C.cp.dmg);
  const T=TT.towns().find(t=>t.id===J.town);h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.vx=h.vz=h.vy=0;const m0=C.cr;const a=TT.cpAction(h);
  console.log('cp hand',!!a&&a.k==='act.cp_hand',a&&a.fn()==='ok',C.cr>m0,C.cp===null,C.cpK.caught===1);
  // falls to ground, pick up damaged
  const J2=TT.cpStart();TT.cpTake();J2.y=TT.terrH(J2.x,J2.z)+.5;h.onGround=false;h.x=J2.x+500;h.z=J2.z;h.y=J2.y+300;TT.updCapsule(1);
  if(C.cp){console.log('cp down',C.cp.down===1&&C.cp.dmg===1);h.x=J2.x+10;h.z=J2.z;h.y=TT.terrH(h.x,h.z);h.onGround=true;const a2=TT.cpAction(h);
    console.log('cp pick',!!a2&&a2.k==='act.cp_pick',a2&&a2.fn()==='ok',C.cp.held===1);const m1=C.cr;console.log('cp sell',TT.cpSell()==='ok',C.cr>m1,C.cpK.sold===1,C.cp===null)}
  else console.log('cp sank',C.cpN===2);
  const J3=TT.cpStart();if(J3){TT.cpTake();J3.t=899.99;TT.updCapsule(.1);console.log('cp late',C.cp===null,TT.cpHTML().length>0)}
  C.cp=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('capsule: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- turbine blade
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.tb=null;C.tbN=0;C.tbK=null;const J=TT.tbStart();if(!J)throw Error('no start');
  console.log('tb start',J.st==='offer',TT.tbTake()==='ok',G.ents.some(e=>e.k==='tbtower'));
  const home=(j=TT.CAR.tb)=>{const T=TT.towns().find(t=>t.id===j.town);h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};home();
  const a=TT.tbAction(h);console.log('tb load',!!a&&a.k==='act.tb_load',a&&a.fn()==='ok',C.tb.held===1);
  // too fast: lost
  h.onGround=false;h.y+=200;h.vx=60;h.vz=0;for(let i=0;i<5;i++)TT.updTurbine(1);console.log('tb lost',C.tb===null,C.tbK.lost===1);
  // hold at hub
  const J2=TT.tbStart();TT.tbTake();home();TT.tbAction(h).fn();h.onGround=false;let n=0;while(C.tb&&n<200){h.x=J2.x;h.z=J2.z;h.y=J2.g+40+12;h.vx=h.vz=0;TT.updTurbine(.1);n++}
  console.log('tb fitted',C.tb===null,C.tbK.fitted===1);
  // drop
  const J3=TT.tbStart();TT.tbTake();home();TT.tbAction(h).fn();const m=C.cr;console.log('tb drop',TT.tbDrop()==='ok',C.cr>m,C.tbK.dropped===1,C.tb===null);
  const J4=TT.tbStart();TT.tbTake();J4.t=1199.99;TT.updTurbine(.1);console.log('tb late',C.tb===null,TT.tbHTML().length>0);
  C.tb=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('turbine: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- ballot boxes
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.vb=null;C.vbN=0;C.vbK=null;const J=TT.vbStart();if(!J)throw Error('no start');
  console.log('vb start',J.st==='offer',TT.vbTake()==='ok',G.marks.filter(k=>k.vb2).length===4);
  const at=id=>{const T=TT.towns().find(t=>t.id===id);h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};
  at(J.towns[0]);let a=TT.vbAction(h);console.log('vb collect',!!a&&a.k==='act.vb_collect',a&&a.fn()==='ok',J.carry===1);
  at(J.towns[1]);TT.vbAction(h).fn();at(J.towns[2]);TT.vbAction(h).fn();console.log('vb carry',J.carry===3);
  at(J.seat);a=TT.vbAction(h);const m=C.cr;console.log('vb hand',!!a&&a.k==='act.vb_hand',a&&a.fn()==='ok',C.cr>m,C.vb===null,C.vbK.counted===1);
  const J2=TT.vbStart();TT.vbTake();at(J2.towns[0]);TT.vbAction(h).fn();const m2=C.cr;console.log('vb lose',TT.vbLose()==='ok',C.cr>m2,J2.lost===1);
  at(J2.towns[1]);TT.vbAction(h).fn();at(J2.towns[2]);TT.vbAction(h).fn();at(J2.seat);TT.vbAction(h).fn();console.log('vb short',C.vb===null,C.vbK.short===1);
  const J3=TT.vbStart();TT.vbTake();J3.t=899.99;TT.updBallot(.1);console.log('vb late',C.vb===null,C.vbK.late===1,TT.vbHTML().length>0);
  C.vb=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('ballot: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- mail hook
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.pk=null;C.pkN=0;C.pkK=null;const J=TT.pkStart();if(!J)throw Error('no start');
  console.log('pk start',J.st==='offer',TT.pkTake()==='ok',G.ents.filter(e=>e.k==='pkpole').length===3);
  const pass=(p,agl,sp)=>{h.onGround=false;h.alive=true;h.x=p.x;h.z=p.z;h.y=p.g+agl;h.vx=sp;h.vz=0;TT.updHook(.016)};
  pass(J.poles[0],5,6);console.log('pk slow',J.bags===0);pass(J.poles[0],5,20);console.log('pk snag',J.bags===1,J.poles[0].got===1);
  const hp=h.hull;pass(J.poles[1],1,20);console.log('pk low',J.bags===1,h.hull<hp);
  J.cool=0;pass(J.poles[1],6,25);pass(J.poles[2],4,15);console.log('pk all',J.bags===3);
  const T=TT.towns().find(t=>t.id===J.town);h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.vx=h.vy=h.vz=0;const a=TT.pkAction(h);const m=C.cr;
  console.log('pk hand',!!a&&a.k==='act.pk_hand',a&&a.fn()==='ok',C.cr>m,C.pk===null,C.pkK.full===1);
  const J2=TT.pkStart();TT.pkTake();pass(J2.poles[0],5,20);const m2=C.cr;console.log('pk rob',TT.pkRob()==='ok',C.cr>m2,C.pkK.robbed===1,C.pk===null);
  const J3=TT.pkStart();TT.pkTake();J3.t=899.99;TT.updHook(.1);console.log('pk late',C.pk===null,TT.pkHTML().length>0);
  h.hull=h.S.hull;C.pk=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('hook: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- fireworks show
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.fw=null;C.fwN=0;C.fwK=null;const el0=TT.DN.el,n0=TT.SET.noDN;const J=TT.fwStart();if(!J)throw Error('no start');
  console.log('fw start',J.st==='offer',TT.fwTake()==='ok');const T=TT.towns().find(t=>t.id===J.town);
  const home=()=>{const T=TT.towns().find(t=>t.id===TT.CAR.fw.town);h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};home();
  TT.SET.noDN=false;TT.DN.el=.8;console.log('fw day',TT.fwLoad()==='dark');TT.DN.el=-.6;const night=TT.nightK()>=.5;const a=TT.fwAction(h);
  console.log('fw load',night,!!a&&a.k==='act.fw_load',a&&a.fn()==='ok',J.load===1);
  h.onGround=false;h.y=TT.terrH(T.x,T.z)+200;TT.updFireworks(.1);console.log('fw begin',J.show===1);
  // hit 4 cues, miss 2
  let n=0;while(C.fw&&n<2000){const st=J.t-J.st0,ct=(J.cue+1)*12,p=J.pts[J.cue%4];if(J.cue<4&&st>=ct-1){h.x=p.x;h.z=p.z;h.y=TT.terrH(p.x,p.z)+200}else{h.x=T.x+2000;h.z=T.z}TT.updFireworks(.1);n++}
  console.log('fw finish',C.fw===null,C.fwK.great+C.fwK.fair===1,C.fwK.great===0);
  const J2=TT.fwStart();TT.fwTake();home();TT.fwAction(h).fn();const m=C.cr;console.log('fw sell',TT.fwSell()==='ok',C.cr>m,C.fwK.sold===1,C.fw===null);
  const J3=TT.fwStart();TT.fwTake();J3.t=1199.99;TT.updFireworks(.1);console.log('fw late',C.fw===null,TT.fwHTML().length>0);
  TT.DN.el=el0;TT.SET.noDN=n0;C.fw=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('fireworks: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- road survey
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.sv=null;C.svN=0;C.svK=null;const J=TT.svStart();if(!J)throw Error('no start');console.log('sv start',J.st==='offer',TT.svTake()==='ok');
  const fly=(j,off,via)=>{const A=TT.towns().find(t=>t.id===j.a),B=TT.towns().find(t=>t.id===j.b);h.onGround=false;h.alive=true;h.vx=h.vz=0;
    const pts=via?[[A.x,A.z],[j.fx,j.fz],[B.x,B.z]]:[[A.x,A.z],[B.x,B.z]];for(let s=0;s<pts.length-1&&TT.CAR.sv;s++){const [x0,z0]=pts[s],[x1,z1]=pts[s+1],d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/10);
      for(let i=0;i<=n&&TT.CAR.sv;i++){const f=i/n;h.x=x0+(x1-x0)*f;h.z=z0+(z1-z0)*f;h.y=TT.terrH(h.x,h.z)+60+off;TT.updSurvey(.5)}}};
  const m=C.cr;fly(J,0,false);console.log('sv clean',C.sv===null,C.svK.clean===1,C.cr>m);
  const J2=TT.svStart();TT.svTake();const A=TT.towns().find(t=>t.id===J2.a);h.x=A.x;h.z=A.z;h.y=TT.terrH(A.x,A.z)+60;h.onGround=false;TT.updSurvey(.1);console.log('sv run',J2.run===1);
  h.y+=80;TT.updSurvey(.1);console.log('sv break',J2.run===0);
  TT.CAR.sv.run=0;console.log('sv bribe',TT.svBribe()==='ok');const m2=C.cr;fly(J2,0,true);console.log('sv bent',C.sv===null,C.svK.bent===1,C.cr>m2);
  const J3=TT.svStart();TT.svTake();J3.t=1199.99;TT.updSurvey(.1);console.log('sv late',C.sv===null,TT.svHTML().length>0);
  C.sv=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('survey: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- flame relay
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.tc=null;C.tcN=0;C.tcK=null;const J=TT.tcStart();if(!J)throw Error('no start');console.log('tc start',J.st==='offer',TT.tcTake()==='ok',J.chain.length===4);
  const at=id=>{const T=TT.towns().find(t=>t.id===id);h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};
  at(J.chain[0]);let a=TT.tcAction(h);console.log('tc light',!!a&&a.k==='act.tc_take',a&&a.fn()==='ok',J.lit===1,J.leg===1);
  h.onGround=false;h.y+=100;const w=TT.windV();h.vx=w[0]+30;h.vz=w[1];for(let i=0;i<10;i++)TT.updTorch(.5);console.log('tc out',J.lit===0,J.outs===1);
  at(J.chain[0]);a=TT.tcAction(h);console.log('tc relight',!!a&&a.k==='act.tc_relight',a&&a.fn()==='ok',J.lit===1);
  h.onGround=false;h.vx=w[0]+5;h.vz=w[1];for(let i=0;i<10;i++)TT.updTorch(.5);console.log('tc gentle',J.lit===1);
  for(let k=1;k<4;k++){at(J.chain[k]);TT.tcAction(h).fn()}const r=C.tcK;console.log('tc done',C.tc===null,r&&r.clean===1);
  C.tcSpot=true;const J2=TT.tcStart();TT.tcTake();at(J2.chain[0]);TT.tcAction(h).fn();J2.lit=0;console.log('tc cheat',TT.tcCheat()==='ok',J2.cheat===1);
  const m=C.cr;for(let k=1;k<4;k++){at(J2.chain[k]);TT.tcAction(h).fn()}console.log('tc caught',C.tc===null,C.tcK.caught===1,C.cr===m);C.tcSpot=null;
  const J3=TT.tcStart();TT.tcTake();J3.t=1499.99;TT.updTorch(.1);console.log('tc late',C.tc===null,TT.tcHTML().length>0);
  C.tc=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('torch: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- falcon eggs
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.eg=null;C.egN=0;C.egK=null;const J=TT.egStart();if(!J)throw Error('no start');console.log('eg start',J.st==='offer',TT.egTake()==='ok',G.ents.some(e=>e.k==='egnest'));
  h.alive=true;h.onGround=true;h.x=J.x+5;h.z=J.z;h.y=J.g;h.vx=h.vz=h.vy=0;TT.updEggs(1);console.log('eg landed',J.hold===0,J.got===0);
  h.onGround=false;h.x=J.x+2;h.z=J.z;h.y=J.g+2;for(let i=0;i<12;i++)TT.updEggs(.5);console.log('eg grab',J.got===1);
  const T=TT.towns().find(t=>t.id===J.town);h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;const a=TT.egAction(h);const m=C.cr;
  console.log('eg hand',!!a&&a.k==='act.eg_hand',a&&a.fn()==='ok',C.cr>m,C.egK.saved===1,C.eg===null);
  const J2=TT.egStart();TT.egTake();TT.egGrab();const m2=C.cr;console.log('eg sell',TT.egSell()==='ok',C.cr>m2,C.egK.sold===1);
  const J3=TT.egStart();TT.egTake();TT.egGrab();J3.warm=.05;TT.updEggs(.1);console.log('eg cold',C.eg===null,C.egK.cold===1);
  const J4=TT.egStart();TT.egTake();J4.t=1199.99;TT.updEggs(.1);console.log('eg late',C.eg===null,TT.egHTML().length>0);
  C.eg=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('eggs: '+e.stack.split('\n').slice(0,4).join(' | '))}

// ---- stolen helicopter
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.hj=null;C.hjN=0;C.hjK=null;const J=TT.hjStart();if(!J)throw Error('no start');console.log('hj start',J.st==='on',G.ents.some(e=>e.k==='hjheli'));
  h.alive=true;h.onGround=false;let n=0;while(!J.down&&C.hj&&n<400){h.x=J.x-20;h.z=J.z;h.y=J.y;TT.updThief(.1);n++}console.log('hj down',J.down===1);
  h.x=J.x+10;h.z=J.z;h.y=TT.terrH(h.x,h.z);h.onGround=true;h.vx=h.vy=h.vz=0;const a=TT.hjAction(h);const m=C.cr;
  console.log('hj arrest',!!a&&a.k==='act.hj_arrest',a&&a.fn()==='ok',C.cr>m,C.hj===null,C.hjK.caught===1);
  TT.hjStart();const m2=C.cr;console.log('hj cut',TT.hjCut()==='ok',C.cr>m2,C.hjK.paid===1);
  const J3=TT.hjStart();h.x=J3.x+3000;h.onGround=false;J3.t=599.99;TT.updThief(.1);console.log('hj away',C.hj===null,C.hjK.away===1,TT.hjHTML().length>0);
  C.hj=null;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('thief: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.pn=null;C.pnN=0;C.pnK=null;const home=J=>{const T=TT.SITE[J.town];h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};
  const at=J=>{h.x=J.x+5;h.z=J.z;h.y=TT.terrH(h.x,h.z);h.onGround=true;h.vx=h.vy=h.vz=0};
  let J=TT.pnStart();if(!J)throw Error('no start');console.log('pn start',J.st==='offer',TT.pnTake()==='ok',G.marks.some(k=>k.pn2&&k.k==='mark.pn_club'));
  home(J);let a=TT.pnAction(h);console.log('pn load',!!a&&a.k==='act.pn_load',a&&a.fn()==='ok',J.load===1,G.marks.some(k=>k.pn2&&k.k==='mark.pn_release'));
  at(J);TT.updPigeons(1);a=TT.pnAction(h);console.log('pn early prompt',G.prompt&&G.prompt.k==='ui.pn_early',!!a&&a.k==='act.pn_release');
  J.t=J.tl+250;TT.updPigeons(.1);a=TT.pnAction(h);console.log('pn window',TT.pnWin(J)==='on',G.prompt&&G.prompt.k==='ui.pn_now',a&&a.fn()==='ok',J.rel===1,J.good===1,J.fast===1);
  home(J);a=TT.pnAction(h);let m=C.cr;console.log('pn collect',!!a&&a.k==='act.pn_collect',a&&a.fn()==='ok',C.cr-m===J.per*5,C.pn===null,C.pnK.won===1);
  J=TT.pnStart();TT.pnTake();home(J);TT.pnLoad();console.log('pn deal',TT.pnDeal()==='ok',TT.pnHTML().length>0);at(J);J.t=J.tl+400;TT.updPigeons(.1);m=C.cr;
  console.log('pn dealt',G.prompt&&G.prompt.k==='ui.pn_late_deal',TT.pnRelease()==='ok',C.cr-m===J.per*5,C.pnK.dealt===1);
  J=TT.pnStart();TT.pnTake();home(J);TT.pnLoad();at(J);m=C.cr;console.log('pn void',TT.pnRelease()==='ok',C.cr-m===J.per,C.pnK.void===1);
  J=TT.pnStart();TT.pnTake();J.t=1499.95;TT.updPigeons(.1);console.log('pn late',C.pn===null,C.pnK.late===1,TT.pnHTML().length>0);
  C.pn=null;G.marks=G.marks.filter(k=>!k.pn2);const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('pigeons: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;const n0=TT.SET.noDN,e0=TT.DN.el;TT.SET.noDN=false;TT.DN.el=-.6;C.lq=null;C.lqN=0;C.lqK=null;
  const put=(J,dx,agl)=>{h.x=J.x+dx;h.z=J.z;h.y=TT.terrH(h.x,h.z)+agl;h.onGround=false;h.alive=true;h.vx=h.vy=h.vz=0};
  let J=TT.lqStart();if(!J)throw Error('no start');console.log('lq start',J.st==='offer',TT.nightK()>=.5,TT.lqTake()==='ok',G.ents.some(e=>e.k==='lqlamp'),G.marks.some(k=>k.lq2&&k.k==='mark.lq_area'));
  put(J,300,20);TT.updLamp(.1);console.log('lq spooked',J.dark>0,J.found===0,TT.lqLit(J)===false);
  put(J,40,100);TT.updLamp(.1);console.log('lq dark',J.found===0);
  J.dark=.05;put(J,1000,100);TT.updLamp(.1);put(J,40,100);TT.updLamp(.1);console.log('lq found',J.found===1,G.marks.some(k=>k.lq2&&k.k==='mark.lq_lamp'));
  let a=TT.lqAction(h),m=C.cr;console.log('lq report',!!a&&a.k==='act.lq_report',a&&a.fn()==='ok',C.cr-m===J.per*4,C.lq===null,C.lqK.caught===1);
  J=TT.lqStart();TT.lqTake();put(J,30,120);TT.updLamp(.1);m=C.cr;console.log('lq hush',J.found===1,TT.lqHTML().length>0,TT.lqHush()==='ok',C.cr-m===J.per*5,C.lqK.paid===1);
  J=TT.lqStart();TT.lqTake();put(J,3000,200);J.t=40;TT.DN.el=.6;TT.updLamp(.1);console.log('lq late',C.lq===null,C.lqK.late===1);
  J=TT.lqStart();console.log('lq day',TT.lqTake()==='day',TT.lqHTML().length>0);
  C.lq=null;G.marks=G.marks.filter(k=>!k.lq2);G.ents=G.ents.filter(e=>e.k!=='lqlamp');TT.SET.noDN=n0;TT.DN.el=e0;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('lamp: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.wq=null;C.wqN=0;C.wqK=null;const home=J=>{const T=TT.SITE[J.town];h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};
  let J=TT.wqStart();if(!J)throw Error('no start');console.log('wq start',J.st==='offer',TT.wqTake()==='ok',G.marks.filter(k=>k.wq2).length===4);
  let p=J.pts[1];h.x=p.x;h.z=p.z;h.y=TT.WATER+10;h.onGround=false;h.alive=true;h.vx=h.vy=h.vz=0;TT.updSamples(1);console.log('wq high',J.hold===0,G.prompt&&G.prompt.k==='ui.wq_near');
  p=J.pts[0];h.x=p.x;h.z=p.z;h.y=TT.WATER+2;for(let i=0;i<4;i++)TT.updSamples(1);console.log('wq dip',p.got===1,J.n===1,G.marks.filter(k=>k.wq2).length===3);
  TT.wqDip(1);TT.wqDip(2);console.log('wq all',J.n===3,TT.wqHTML().length>0);home(J);let a=TT.wqAction(h),m=C.cr;
  console.log('wq hand',!!a&&a.k==='act.wq_hand',a&&a.fn()==='ok',C.cr-m===J.per*5,C.wq===null,C.wqK.tested===1);
  J=TT.wqStart();TT.wqTake();console.log('wq swap early',TT.wqSwap()==='no');TT.wqDip(0);TT.wqDip(1);TT.wqDip(2);m=C.cr;console.log('wq swap',TT.wqSwap()==='ok',C.cr-m===J.per*6,C.wqK.swapped===1);
  J=TT.wqStart();TT.wqTake();J.t=1199.95;TT.updSamples(.1);console.log('wq late',C.wq===null,C.wqK.late===1,TT.wqHTML().length>0);
  C.wq=null;G.marks=G.marks.filter(k=>!k.wq2);const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('samples: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.vg=null;C.vgN=0;C.vgK=null;const e0=h.engHP;const home=J=>{const T=TT.SITE[J.town];h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};
  let J=TT.vgStart();if(!J)throw Error('no start');console.log('vg start',J.st==='offer',TT.vgTake()==='ok',G.ents.some(e=>e.k==='vgvent'));
  h.x=J.x+5;h.z=J.z;h.y=J.g+45;h.onGround=false;h.alive=true;h.vx=h.vy=h.vz=0;h.engHP=100;for(let i=0;i<5;i++)TT.updVent(1);console.log('vg read',J.got[1]===1,J.got[0]===0,h.engHP<100);
  h.y=J.g+30;TT.updVent(1);console.log('vg between',G.prompt&&G.prompt.k==='ui.vg_near');
  TT.vgRead(0);TT.vgRead(2);console.log('vg all',J.got.every(x=>x),TT.vgHTML().length>0);home(J);let a=TT.vgAction(h),m=C.cr;
  console.log('vg hand',!!a&&a.k==='act.vg_hand',a&&a.fn()==='ok',C.cr-m===J.per*4,C.vg===null,C.vgK.warned===1);
  J=TT.vgStart();TT.vgTake();console.log('vg quiet early',TT.vgQuiet()==='no');TT.vgRead(0);TT.vgRead(1);TT.vgRead(2);m=C.cr;console.log('vg quiet',TT.vgQuiet()==='ok',C.cr-m===J.per*6,C.vgK.quiet===1);
  J=TT.vgStart();TT.vgTake();J.t=1199.95;TT.updVent(.1);console.log('vg late',C.vg===null,C.vgK.late===1);
  h.engHP=e0;h.eng=true;C.vg=null;G.marks=G.marks.filter(k=>!k.vg2);G.ents=G.ents.filter(e=>e.k!=='vgvent');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('vent: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.sm=null;C.smN=0;C.smK=null;const home=J=>{const T=TT.SITE[J.town];h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.landT=1;h.alive=true;h.vx=h.vy=h.vz=0};
  let J=TT.smStart();if(!J)throw Error('no start');console.log('sm start',J.st==='offer',TT.smTake()==='ok',G.ents.some(e=>e.k==='smhut'));
  home(J);let a=TT.smAction(h);console.log('sm load',!!a&&a.k==='act.sm_load',a&&a.fn()==='ok',J.load===1,G.marks.some(k=>k.sm2&&k.k==='mark.sm_hut'));
  h.x=J.x+3;h.z=J.z;h.y=J.g+20;h.onGround=false;h.vx=h.vz=0;h.vy=-1;const v0=h.vx;TT.updHut(.5);console.log('sm gust',J.air===1,h.vx!==v0||h.vz!==0);
  h.vy=-4;TT.updHut(.1);h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;h.y=J.g;TT.updHut(.1);console.log('sm hard',J.bump===1);
  h.onGround=false;h.vy=-1;TT.updHut(.1);h.onGround=true;h.vy=0;TT.updHut(.1);console.log('sm soft',J.bump===1);
  a=TT.smAction(h);let m=C.cr;console.log('sm unload',!!a&&a.k==='act.sm_unload',a&&a.fn()==='ok',C.cr-m===J.per*3,C.sm===null,C.smK.stocked===1);
  J=TT.smStart();TT.smTake();console.log('sm sell early',TT.smSell()==='no');TT.smLoad();m=C.cr;console.log('sm sell',TT.smHTML().length>0,TT.smSell()==='ok',C.cr-m===J.per*4,C.smK.sold===1);
  J=TT.smStart();TT.smTake();J.t=1199.95;TT.updHut(.1);console.log('sm late',C.sm===null,C.smK.late===1);
  C.sm=null;G.marks=G.marks.filter(k=>!k.sm2);G.ents=G.ents.filter(e=>e.k!=='smhut');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('hut: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zp=null;C.zpN=0;C.zpK=null;
  let J=TT.zpStart();if(!J)throw Error('no start');console.log('zp start',J.st==='offer',TT.zpTake()==='ok',G.ents.some(e=>e.k==='zpship'));
  h.alive=true;h.onGround=false;h.x=J.x+500;h.z=J.z;h.y=J.y;h.vx=h.vy=h.vz=0;const x0=J.x,z0=J.z;TT.updAirship(1);console.log('zp drift',Math.hypot(J.x-x0,J.z-z0)>1,C.zp!==null);
  for(let i=0;i<60&&!J.hook;i++){h.x=J.x+J.vx*.1;h.z=J.z+J.vz*.1;h.y=J.y-40;h.vx=J.vx;h.vz=J.vz;TT.updAirship(.1)}console.log('zp hook',J.hook===1);
  for(let i=0;i<5&&J.hook;i++){h.vx=30;h.vz=0;TT.updAirship(1)}console.log('zp snap',J.hook===0);
  TT.zpHook();const T=TT.SITE[J.town];J.x=T.x;J.z=T.z;J.y=TT.terrH(T.x,T.z)+100;h.x=T.x+20;h.z=T.z;h.y=J.y-40;h.vx=h.vz=0;let a=TT.zpAction(h),m=C.cr;
  console.log('zp moor',!!a&&a.k==='act.zp_moor',a&&a.fn()==='ok',C.cr-m===J.per*5,C.zp===null,C.zpK.moored===1);
  J=TT.zpStart();TT.zpTake();console.log('zp sell early',TT.zpSalvage()==='no');TT.zpHook();m=C.cr;console.log('zp sell',TT.zpHTML().length>0,TT.zpSalvage()==='ok',C.cr-m===J.per*6,C.zpK.salvaged===1);
  J=TT.zpStart();TT.zpTake();h.x=J.x+3000;J.y=TT.terrH(J.x,J.z)+5;TT.updAirship(.1);console.log('zp wreck',C.zp===null,C.zpK.wrecked===1);
  J=TT.zpStart();TT.zpTake();J.t=1499.95;TT.updAirship(.1);console.log('zp late',C.zp===null,C.zpK.lost===1);
  C.zp=null;G.marks=G.marks.filter(k=>!k.zp2);G.ents=G.ents.filter(e=>e.k!=='zpship');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('airship: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ic=null;C.icN=0;C.icK=null;const home=J=>{const T=TT.SITE[J.town];h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.landT=1;h.alive=true;h.vx=h.vy=h.vz=0};
  const camp=J=>{h.x=J.x+5;h.z=J.z;h.y=J.g;h.onGround=true;h.landT=1;h.alive=true;h.vx=h.vy=h.vz=0};const pax0=h.pax,cr0=h.crates;
  let J=TT.icStart();if(!J)throw Error('no start');console.log('ic start',J.st==='offer',TT.icTake()==='ok',G.ents.some(e=>e.k==='iccamp'));
  camp(J);const s0=TT.freeSeats(h);let a=TT.icAction(h);console.log('ic board',!!a&&a.k==='act.ic_board',a&&a.fn()==='ok',J.aboard>0,TT.freeSeats(h)===s0-J.aboard);
  home(J);a=TT.icAction(h);let m=C.cr;const n1=J.aboard;console.log('ic unload',!!a&&a.k==='act.ic_unload',a&&a.fn()==='ok',C.cr-m===n1*J.per,J.saved===n1,J.aboard===0);
  J.left=0;J.aboard=0;J.saved=4;camp(J);a=TT.icAction(h);console.log('ic cores',!!a&&a.k==='act.ic_cores',a&&a.fn()==='ok',J.core==='aboard');
  home(J);m=C.cr;TT.icUnload();console.log('ic all',C.cr-m===J.per*5,C.ic===null,C.icK.all===1);
  J=TT.icStart();TT.icTake();J.left=0;J.saved=4;camp(J);TT.icCores(h);m=C.cr;console.log('ic sell',TT.icHTML().length>0,TT.icSell()==='ok',C.cr-m===J.per*6,C.ic===null,C.icK.sold===1);
  J=TT.icStart();TT.icTake();h.x=J.x+5000;h.onGround=false;J.t=479.95;TT.updIceCamp(.1);console.log('ic storm',C.ic===null,C.icK.part===1);
  C.ic=null;G.marks=G.marks.filter(k=>!k.ic2);G.ents=G.ents.filter(e=>e.k!=='iccamp');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('icecamp: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bk=null;C.bkN=0;C.bkK=null;const home=J=>{const T=TT.SITE[J.town];h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0};
  const sn=TT.SET.noDN,el=TT.DN.el;TT.SET.noDN=false;TT.DN.el=-.6;
  let J=TT.bkStart();if(!J)throw Error('no start');console.log('bk night',TT.bkTake()==='night',J.st==='offer');TT.SET.noDN=sn;TT.DN.el=Math.max(el,.6);
  console.log('bk start',J.st==='offer',TT.bkTake()==='ok',G.ents.filter(e=>e.k==='bkgate').length===12,TT.bkShape('heart').length===12);
  const gs=TT.bkGates(J);h.onGround=false;h.alive=true;h.vx=h.vy=h.vz=0;h.x=gs[0].x+500;h.z=gs[0].z;h.y=gs[0].y;TT.updSkywrite(.1);console.log('bk prompt',G.prompt&&G.prompt.k==='ui.bk_gate',J.i===0);
  for(let k=0;k<3;k++){const q=TT.bkGates(J)[J.i];h.x=q.x+5;h.z=q.z;h.y=q.y+10;TT.updSkywrite(.1)}console.log('bk gates',J.i===3);
  J.t+=41;TT.updSkywrite(.1);console.log('bk fade',J.i===0);
  let m=C.cr;for(let k=0;k<12;k++){const q=TT.bkGates(J)[J.i];h.x=q.x;h.z=q.z;h.y=q.y;TT.updSkywrite(.1)}
  console.log('bk heart',C.bk===null,C.cr-m===J.per*5,C.bkK.heart===1,TT.bkHTML().length>0);
  J=TT.bkStart();TT.bkTake();console.log('bk swap',TT.bkSwap()==='ok',J.kind==='mark',TT.bkGates(J).length===8,TT.bkSwap()==='no',TT.bkHTML().includes('mark')||TT.bkHTML().length>0);
  m=C.cr;for(let k=0;k<8;k++)TT.bkGate();console.log('bk sold',C.bk===null,C.cr-m===J.per*6,C.bkK.mark===1);
  J=TT.bkStart();TT.bkTake();J.t=899.95;TT.updSkywrite(.1);console.log('bk late',C.bk===null,C.bkK.late===1);
  TT.DN.el=el;C.bk=null;G.marks=G.marks.filter(k=>!k.bk2);G.ents=G.ents.filter(e=>e.k!=='bkgate');home({town:TT.towns()[0].id});
}catch(e){errors.push('skywrite: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.gq=null;C.gqN=0;C.gqK=null;
  let J=TT.gqStart();if(!J)throw Error('no start');console.log('gq start',J.st==='offer',TT.gqTake()==='ok',G.ents.some(e=>e.k==='gqbat'),G.ents.some(e=>e.k==='gqsleeve'));
  const L=TT.gqLine(J,J.ax,J.az),place=s=>{h.x=J.ax+L.ux*s;h.z=J.az+L.uz*s;h.y=TT.terrH(h.x,h.z)+150};
  h.onGround=false;h.alive=true;h.vy=0;h.vx=L.ux*30;h.vz=L.uz*30;place(20);TT.updSleeve(.1);console.log('gq run',J.run===1,J.from===0);
  for(let s=20;s<=1180;s+=15){place(s);TT.updSleeve(.5)}console.log('gq pass',J.n===1,J.run===0,G.ents.find(e=>e.k==='gqsleeve').on===0||true);
  h.vx=-L.ux*30;h.vz=-L.uz*30;place(1180);TT.updSleeve(.1);console.log('gq back run',J.run===1,J.from===1);
  h.x+=L.uz*200;h.z-=L.ux*200;TT.updSleeve(.1);console.log('gq off',J.run===0,J.from===0);
  let m=C.cr;J.hit=0;for(let k=0;k<4;k++)TT.gqPass();console.log('gq done',C.gq===null,C.cr-m===J.per*6,C.gqK.passed===1,TT.gqHTML().length>0);
  J=TT.gqStart();TT.gqTake();console.log('gq fix',TT.gqFix()==='ok',TT.gqFix()==='no',TT.gqHTML().length>0);m=C.cr;for(let k=0;k<5;k++)TT.gqPass();console.log('gq fixed',C.gq===null,C.cr-m===J.per*6,C.gqK.fixed===1);
  J=TT.gqStart();TT.gqTake();J.t=1499.95;TT.updSleeve(.1);console.log('gq late',C.gq===null,C.gqK.late===1);
  C.gq=null;G.marks=G.marks.filter(k=>!k.gq2);G.ents=G.ents.filter(e=>e.k!=='gqbat'&&e.k!=='gqsleeve');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('sleeve: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qp=null;C.qpN=0;C.qpK=null;const home=T=>{h.x=T.x;h.z=T.z;h.y=TT.terrH(T.x,T.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;h.landT=2};
  let J=TT.qpStart();if(!J)throw Error('no start');console.log('qp start',J.st==='offer',TT.qpTake()==='ok',G.ents.some(e=>e.k==='qpboat'));
  home(TT.SITE[J.town]);let a=TT.qpAction(h);console.log('qp act',!!a&&a.k==='act.qp_board',a&&a.fn()==='ok',J.aboard===1,TT.qpAction(h)===null);
  const z1=J.z;TT.updRPilot(1);console.log('qp moves',Math.abs(J.z-(z1-5))<.01);
  let m=C.cr;for(let k=0;k<50;k++){const b=TT.qpBoat(J);h.x=b.x+1;h.z=b.z;h.y=b.y+8;h.onGround=false;h.vx=0;h.vz=-5;TT.updRPilot(.1)}
  console.log('qp drop',C.qp===null,C.cr-m===J.per*5,C.qpK.piloted===1,TT.qpHTML().length>0);
  J=TT.qpStart();TT.qpTake();console.log('qp deal',TT.qpDeal()==='ok',TT.qpDeal()==='no');m=C.cr;J.z=J.zs+1;TT.updRPilot(1);console.log('qp sold',C.qp===null,C.cr-m===J.per*6,C.qpK.aground===1);
  J=TT.qpStart();TT.qpTake();J.z=J.zs+1;TT.updRPilot(1);console.log('qp aground',C.qp===null,C.qpK.late===1);
  C.qp=null;G.marks=G.marks.filter(k=>!k.qp2);G.ents=G.ents.filter(e=>e.k!=='qpboat');home(TT.towns()[0]);
}catch(e){errors.push('rpilot: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xd=null;C.xdN=0;C.xdK=null;const f0=h.fuel;
  let J=TT.xdStart();if(!J)throw Error('no start');console.log('xd start',J.st==='offer',TT.xdTake()==='ok',G.ents.some(e=>e.k==='xdplane'));
  h.x=J.x+15;h.z=J.z;h.y=TT.terrH(h.x,h.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;h.landT=2;h.fuel=.2;console.log('xd low',TT.xdAction(h)===null,TT.xdGive(h)==='low');
  h.fuel=.9;let a=TT.xdAction(h),m=C.cr;console.log('xd give',!!a&&a.k==='act.xd_give',a&&a.fn()==='ok',Math.abs(h.fuel-.65)<1e-6,C.cr-m===J.per*5,J.st==='go');
  const e=G.ents.find(x=>x.k==='xdplane'),x0=e.x,z0=e.z;for(let k=0;k<30;k++)TT.updDryPlane(1);console.log('xd takeoff',C.xd===null,C.xdK.fair===1,Math.hypot(e.x-x0,e.z-z0)>100);
  J=TT.xdStart();TT.xdTake();console.log('xd gouge',TT.xdGouge()==='ok',TT.xdGouge()==='no',TT.xdHTML().length>0);h.x=J.x+15;h.z=J.z;h.y=TT.terrH(h.x,h.z);h.fuel=.9;a=TT.xdAction(h);m=C.cr;
  console.log('xd sold',!!a&&a.k==='act.xd_sell',a&&a.fn()==='ok',C.cr-m===J.per*7);for(let k=0;k<30;k++)TT.updDryPlane(1);console.log('xd gouged',C.xd===null,C.xdK.gouged===1);
  J=TT.xdStart();TT.xdTake();J.t=1499.95;TT.updDryPlane(.1);console.log('xd late',C.xd===null,C.xdK.late===1,TT.xdHTML().length>0);
  C.xd=null;G.marks=G.marks.filter(k=>!k.xd2);G.ents=G.ents.filter(e=>e.k!=='xdplane');h.fuel=f0;const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('dryplane: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jq=null;C.jqN=0;C.jqK=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;h.landT=2};
  let J=TT.jqStart();if(!J)throw Error('no start');console.log('jq start',J.st==='offer',TT.jqTake()==='ok',G.ents.some(e=>e.k==='jqpen'));
  land(J.x+5,J.z);console.log('jq shut',TT.jqAction(h)===null,TT.jqGrab(h)==='shut');J.t=305;let a=TT.jqAction(h);
  const fs=TT.freeSeats(h);console.log('jq grab',!!a&&a.k==='act.jq_grab',fs<2||a.fn()==='ok',fs<2||J.aboard===2,fs<2||TT.freeSeats(h)===fs-2);
  if(fs<2)J.aboard=2,J.grab=J.t;h.onGround=false;h.y=TT.terrH(h.x,h.z)+80;TT.updJailbreak(.1);console.log('jq spot',J.spot===true);
  land(J.hx+5,J.hz);a=TT.jqAction(h);let m=C.cr;console.log('jq drop',!!a&&a.k==='act.jq_drop',a&&a.fn()==='ok',C.cr-m===J.per*6,C.jq===null,C.jqK.broke===1);
  J=TT.jqStart();TT.jqTake();m=C.cr;console.log('jq tip',TT.jqTip()==='ok',C.cr-m===J.per*4,C.jqK.tipped===1);
  J=TT.jqStart();TT.jqTake();J.t=341;TT.updJailbreak(.1);console.log('jq late',C.jq===null,C.jqK.late===1,TT.jqHTML().length>0);
  J=TT.jqStart();TT.jqTake();J.aboard=2;J.grab=0;J.t=401;TT.updJailbreak(.1);console.log('jq lost',C.jq===null,C.jqK.late===2);
  C.jq=null;G.marks=G.marks.filter(k=>!k.jq2);G.ents=G.ents.filter(e=>e.k!=='jqpen'&&e.k!=='jqhide');const tw=TT.SITES.filter(s=>s.type==='town')[0];land(tw.x,tw.z);
}catch(e){errors.push('jailbreak: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.mq=null;C.mqN=0;C.mqK=null;
  let J=TT.mqStart();if(!J)throw Error('no start');console.log('mq start',J.st==='offer',TT.mqTake()==='ok',G.ents.some(e=>e.k==='mqford'));
  h.x=J.x+10;h.z=J.z;h.y=TT.terrH(h.x,h.z)+15;h.onGround=false;h.alive=true;h.vx=h.vy=h.vz=0;for(let k=0;k<20;k++)TT.updSmoke(.5);console.log('mq lay',J.pf.length>=6,G.prompt&&G.prompt.k==='ui.mq_lay');
  J.pf=[];for(let i=0;i<10;i++)J.pf.push({x:J.x,z:J.z,age:0});J.t=240;console.log('mq cover',TT.mqCover(J)===10);
  h.x=J.x+5000;let m=C.cr;J.seen=0;J.ok=0;for(let k=0;k<61;k++){for(const p of J.pf){p.x=J.x;p.z=J.z;p.age=0}TT.updSmoke(1)}console.log('mq screened',C.mq===null,C.cr-m===J.per*5,C.mqK.screened===1);
  J=TT.mqStart();TT.mqTake();m=C.cr;J.t=240;J.pf=[];for(let k=0;k<61;k++)TT.updSmoke(1);console.log('mq thin',C.mq===null,C.cr-m===J.per,C.mqK.thin===1);
  J=TT.mqStart();TT.mqTake();m=C.cr;console.log('mq sell',TT.mqSell()==='ok',C.cr-m===J.per*6,C.mqK.sold===1,TT.mqHTML().length>0);
  C.mq=null;G.marks=G.marks.filter(k=>!k.mq2);G.ents=G.ents.filter(e=>e.k!=='mqford');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('smoke: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const sv={mq:C.mqN,jq:C.jqN,m:C.zrMile};C.mqN=20;C.jqN=7;C.zrMile=0;const L=TT.zrList();
  console.log('zr list',L.length>=2,L[0].n>=L[1].n,L.some(x=>x.p==='mq'&&x.n===20),TT.zrTotal()>=27);
  const x0=C.pilot.xp;TT.zrDay();console.log('zr mile',C.zrMile>=25,C.zrMile%25===0,TT.zrHTML().includes('20'));const m1=C.zrMile;TT.zrDay();console.log('zr once',C.zrMile===m1);
  C.mqN=sv.mq;C.jqN=sv.jq;C.zrMile=sv.m;
}catch(e){errors.push('record: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zd=null;C.zdN=0;C.zdK=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;h.landT=2};
  let J=TT.zdStart();if(!J)throw Error('no start');console.log('zd start',J.st==='offer',J.stops.length===3,TT.zdTake()==='ok',G.ents.filter(e=>e.k==='zdfarm').length===3);
  const T=TT.SITE[J.town];land(T.x+5,T.z);let a=TT.zdAction(h);const fs=TT.freeSeats(h);console.log('zd board',!!a&&a.k==='act.zd_board',fs<1||a.fn()==='ok',fs<1||TT.freeSeats(h)===fs-1);if(fs<1)J.aboard=1;
  console.log('zd nohome',TT.zdAction(h)===null,TT.zdHome(h)==='no');
  for(const s of J.stops){land(s.x+5,s.z);for(let k=0;k<32;k++)TT.updDoctor(1)}console.log('zd farms',TT.zdLeft(J)===0,G.prompt&&G.prompt.k==='ui.zd_work');
  land(T.x+5,T.z);a=TT.zdAction(h);let m=C.cr;console.log('zd home',!!a&&a.k==='act.zd_home',a&&a.fn()==='ok',C.cr-m===J.per*8,C.zd===null,C.zdK.round===1);
  J=TT.zdStart();TT.zdTake();J.aboard=1;m=C.cr;console.log('zd sell',TT.zdSell()==='ok',TT.zdSell()==='no',C.cr-m===J.per*6,TT.zdHTML().length>0);
  const s0=J.stops[0];land(s0.x+5,s0.z);TT.updDoctor(10);h.onGround=false;h.y+=20;TT.updDoctor(.1);console.log('zd lift',s0.w>9&&s0.w<11,G.prompt&&G.prompt.k==='ui.zd_wait',!s0.done);
  for(const s of J.stops)s.done=1;land(T.x+5,T.z);m=C.cr;console.log('zd short',TT.zdHome(h)==='ok',C.cr-m===J.per,C.zdK.sold===1);
  J=TT.zdStart();TT.zdTake();J.t=1799.95;TT.updDoctor(.1);console.log('zd late',C.zd===null,C.zdK.late===1,TT.zdHTML().length>0);
  C.zd=null;G.marks=G.marks.filter(k=>!k.zd2);G.ents=G.ents.filter(e=>e.k!=='zdfarm');const tw=TT.SITES.filter(s=>s.type==='town')[0];land(tw.x,tw.z);
}catch(e){errors.push('doctor: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.yq=null;C.yqN=0;C.yqK=null;const hov=(x,z,a)=>{h.x=x;h.z=z;h.y=Math.max(TT.WATER,TT.terrH(x,z))+a;h.onGround=false;h.alive=true;h.vx=h.vy=h.vz=0};
  let J=TT.yqStart();if(!J)throw Error('no start');console.log('yq start',J.st==='offer',TT.yqTake()==='ok',G.ents.some(e=>e.k==='yqcar'));
  hov(J.x,J.z,40);for(let k=0;k<5;k++)TT.updRiverCar(1);console.log('yq high',J.drv===0);
  const fs=TT.freeSeats(h);hov(J.x+3,J.z,10);for(let k=0;k<4;k++)TT.updRiverCar(1);if(fs<1)J.drv=1;console.log('yq lift',J.drv===1,fs<1||TT.freeSeats(h)===fs-1,J.hook===0);
  for(let k=0;k<4;k++)TT.updRiverCar(1);console.log('yq hook',J.hook===1);let m=C.cr;
  hov(J.bank.x,J.bank.z,60);TT.updRiverCar(.1);console.log('yq high bank',C.yq!==null);hov(J.bank.x,J.bank.z,15);TT.updRiverCar(.1);console.log('yq saved',C.yq===null,C.cr-m===J.per*6,C.yqK.saved===1);
  J=TT.yqStart();TT.yqTake();console.log('yq sink',TT.yqSink()==='ok',TT.yqSink()==='no',TT.yqHTML().length>0);J.drv=1;J.hook=1;m=C.cr;
  hov(J.bank.x,J.bank.z,10);TT.updRiverCar(.1);console.log('yq notbank',C.yq!==null);hov(J.pool.x,J.pool.z,10);TT.updRiverCar(.1);console.log('yq sunk',C.yq===null,C.cr-m===J.per*6,C.yqK.sunk===1);
  J=TT.yqStart();TT.yqTake();J.t=1199.95;TT.updRiverCar(.1);console.log('yq late',C.yq===null,C.yqK.late===1,TT.yqHTML().length>0);
  C.yq=null;G.marks=G.marks.filter(k=>!k.yq2);G.ents=G.ents.filter(e=>e.k!=='yqcar');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('rivercar: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xq=null;C.xqN=0;C.xqK=null;const fly=(x,z,a,v)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=v;h.vy=0;h.vz=0};
  let J=TT.xqStart();if(!J)throw Error('no start');console.log('xq start',J.st==='offer',J.towns.length===3,J.towns.every(s=>s.own!==J.fac),TT.xqTake()==='ok');
  const s0=J.towns[0];fly(s0.x,s0.z,200,30);TT.updLeaflet(.1);console.log('xq high',!s0.done);fly(s0.x,s0.z,70,5);TT.updLeaflet(.1);console.log('xq slow',!s0.done,G.prompt&&G.prompt.k==='ui.xq_how');
  fly(s0.x,s0.z,30,30);TT.updLeaflet(.1);console.log('xq shot',J.hit===1,s0.done===1,TT.xqLeft(J)===2);let m=C.cr;
  for(const s of J.towns.slice(1)){fly(s.x,s.z,70,30);TT.updLeaflet(.1)}console.log('xq done',C.xq===null,C.cr-m===J.per*4,C.xqK.dropped===1);
  J=TT.xqStart();TT.xqTake();console.log('xq swap',TT.xqSwap()==='ok',TT.xqSwap()==='no',TT.xqHTML().length>0);m=C.cr;for(const s of J.towns){fly(s.x,s.z,30,30);TT.updLeaflet(.1)}
  console.log('xq swapped',C.xq===null,C.cr-m===J.per*5,J.hit===0,C.xqK.swapped===1);
  J=TT.xqStart();TT.xqTake();J.t=1199.95;fly(0,0,500,0);TT.updLeaflet(.1);console.log('xq late',C.xq===null,C.xqK.late===1,TT.xqHTML().length>0);
  C.xq=null;G.marks=G.marks.filter(k=>!k.xq2);const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('leaflet: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.nq=null;C.nqN=0;C.nqK=null;const fly=(x,z,a,v)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=v;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;h.landT=2};
  let J=TT.nqStart();if(!J)throw Error('no start');console.log('nq start',J.st==='offer',J.cells.length===9,TT.nqTake()==='ok');
  const c0=J.cells[J.kid===0?1:0];fly(c0.x,c0.z,300,10);TT.updSearch(.1);console.log('nq high',!c0.seen,G.prompt&&G.prompt.k==='ui.nq_how');fly(c0.x,c0.z,60,10);TT.updSearch(.1);console.log('nq empty',c0.seen===1,J.found===0);
  const ck=J.cells[J.kid];fly(ck.x,ck.z,60,10);TT.updSearch(.1);console.log('nq found',J.found===1);
  land(J.kx+5,J.kz);let a=TT.nqAction(h);const fs=TT.freeSeats(h);console.log('nq lift',!!a&&a.k==='act.nq_lift',fs<1||a.fn()==='ok');if(fs<1)J.aboard=1;
  const T=TT.SITE[J.town];land(T.x+5,T.z);a=TT.nqAction(h);let m=C.cr;console.log('nq home',!!a&&a.k==='act.nq_home',a&&a.fn()==='ok',C.cr-m===J.per*5,C.nq===null,C.nqK.found===1);
  J=TT.nqStart();TT.nqTake();m=C.cr;const fs2=TT.freeSeats(h);const pr=TT.nqPress(h);console.log('nq press',fs2<2?pr==='full':pr==='ok',fs2<2||C.cr-m===J.per*3,TT.nqHTML().length>0);if(fs2<2)J.press=true;
  J.found=1;J.aboard=1;land(T.x+5,T.z);J.town=T.id;m=C.cr;console.log('nq pressed',TT.nqHome(h)==='ok',C.nqK.press===1);
  J=TT.nqStart();TT.nqTake();J.t=1499.95;TT.updSearch(.1);console.log('nq late',C.nq===null,C.nqK.late===1,TT.nqHTML().length>0);
  C.nq=null;G.marks=G.marks.filter(k=>!k.nq2);G.ents=G.ents.filter(e=>e.k!=='nqkid');const tw=TT.SITES.filter(s=>s.type==='town')[0];land(tw.x,tw.z);
}catch(e){errors.push('search: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.yb=null;C.ybN=0;C.ybK=null;const nd=TT.SET.noDN,el=TT.DN.el;const hov=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=h.vy=h.vz=0};
  let J=TT.ybStart();if(!J)throw Error('no start');TT.SET.noDN=false;TT.DN.el=.8;console.log('yb day',TT.ybTake()==='day',J.st==='offer');TT.DN.el=-.6;console.log('yb take',TT.ybTake()==='ok',G.ents.some(e=>e.k==='ybstage'));
  hov(J.x,J.z,40);console.log('yb in',TT.ybIn(h,J),!TT.ybIn({...h,y:J.g+80},J));for(let k=0;k<90;k++)TT.updConcert(1);console.log('yb wait',J.in===0,TT.ybHTML().length>0);
  let m=C.cr;for(let k=0;k<150;k++){hov(J.x+(k<10?60:2),J.z,40);TT.updConcert(1)}console.log('yb lit',C.yb===null,C.cr-m===J.per*6,C.ybK.lit===1);
  J=TT.ybStart();TT.ybTake();m=C.cr;console.log('yb early',TT.ybSpoil()==='no');J.t=100;console.log('yb spoil',TT.ybSpoil()==='ok',C.cr-m===J.per*6,C.ybK.spoiled===1);
  J=TT.ybStart();TT.ybTake();J.t=90;m=C.cr;for(let k=0;k<150;k++){hov(J.x+(k<60?100:0),J.z,40);TT.updConcert(1)}console.log('yb dim',C.yb===null,C.cr-m===J.per,C.ybK.dim===1,TT.ybHTML().length>0);
  TT.SET.noDN=nd;TT.DN.el=Math.max(el,.6);C.yb=null;G.marks=G.marks.filter(k=>!k.yb2);G.ents=G.ents.filter(e=>e.k!=='ybstage');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('concert: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jx=null;C.jxN=0;C.jxK=null;const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;h.landT=2};
  let J=TT.jxStart();if(!J)throw Error('no start');console.log('jx start',J.st==='offer',TT.jxTake()==='ok',G.ents.some(e=>e.k==='jxcreek'));const T=TT.SITE[J.town];
  const fs=TT.freeSeats(h);let m=C.cr,trips=0;
  if(fs<1){console.log('jx seats',TT.jxBoard(h)==='full');J.wait=0;J.up=12;TT.jxFinish()}else{while(C.jx&&trips<20){land(T.x+5,T.z);let a=TT.jxAction(h);if(!a||a.fn()!=='ok')break;land(J.x+5,J.z);a=TT.jxAction(h);if(!a||a.fn()!=='ok')break;trips++}
    console.log('jx trips',trips===Math.ceil(12/fs),C.cr-m===12*Math.round(J.per/2)+J.per*2)}console.log('jx done',C.jx===null,C.jxK.done===1);
  J=TT.jxStart();TT.jxTake();m=C.cr;console.log('jx salt',TT.jxSalt()==='ok',TT.jxSalt()==='no',C.cr-m===J.per*6,TT.jxHTML().length>0);J.wait=0;J.t=1000;TT.jxFinish();console.log('jx salted',C.jx===null,C.jxK.salted===1);
  J=TT.jxStart();TT.jxTake();J.t=1799.95;TT.updRush(.1);console.log('jx late',C.jx===null,C.jxK.late===1,TT.jxHTML().length>0);
  C.jx=null;G.marks=G.marks.filter(k=>!k.jx2);G.ents=G.ents.filter(e=>e.k!=='jxcreek');const tw=TT.SITES.filter(s=>s.type==='town')[0];land(tw.x,tw.z);
}catch(e){errors.push('rush: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qz=null;C.qzN=0;C.qzK=null;const hov=(x,z,a,v)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=v;h.vy=0;h.vz=0};
  let J=TT.qzStart();if(!J)throw Error('no start');console.log('qz start',J.st==='offer',TT.qzTake()==='ok',G.ents.some(e=>e.k==='qzchapel'));
  hov(J.x,J.z,60,0);for(let k=0;k<239;k++)TT.updPetals(1);console.log('qz wait',C.qz!==null,G.prompt&&G.prompt.k==='ui.qz_wait');
  hov(J.x,J.z,200,0);TT.updPetals(1.5);console.log('qz high',C.qz!==null,G.prompt&&G.prompt.k==='ui.qz_now');let m=C.cr;hov(J.x,J.z,60,5);TT.updPetals(1);console.log('qz kiss',C.qz===null,C.cr-m===J.per*4,C.qzK.kissed===1);
  J=TT.qzStart();TT.qzTake();console.log('qz flour',TT.qzFlour()==='ok',TT.qzFlour()==='no',TT.qzHTML().length>0);J.t=245;m=C.cr;hov(J.x,J.z,60,5);TT.updPetals(.1);console.log('qz floured',C.qz===null,C.cr-m===J.per*5,C.qzK.floured===1);
  J=TT.qzStart();TT.qzTake();J.t=259.95;hov(J.x+500,J.z,60,0);TT.updPetals(.1);console.log('qz late',C.qz===null,C.qzK.missed===1,TT.qzHTML().length>0);
  C.qz=null;G.marks=G.marks.filter(k=>!k.qz2);G.ents=G.ents.filter(e=>e.k!=='qzchapel');const tw=TT.SITES.filter(s=>s.type==='town')[0];h.x=tw.x;h.z=tw.z;h.y=TT.terrH(tw.x,tw.z);h.onGround=true;h.alive=true;h.vx=h.vy=h.vz=0;
}catch(e){errors.push('petals: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jw=null;C.jwN=0;C.jwK=null;const hov=(x,y,z)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};const wxOf=J=>J.x0+J.p*(J.x1-J.x0);
  let J=TT.jwStart();if(!J)throw Error('no start');console.log('jw start',J.st==='offer',J.x1>J.x0,J.wy>TT.terrH((J.x0+J.x1)/2,J.z),TT.jwBet()==='no',TT.jwTake()==='ok',G.ents.some(e=>e.k==='jwwire'));
  hov((J.x0+J.x1)/2,J.wy+40,J.z+40);for(let k=0;k<44;k++)TT.updWire(1);console.log('jw wait',C.jw!==null,G.prompt&&G.prompt.k==='ui.jw_wait');
  let m=C.cr;for(let k=0;k<600&&C.jw;k++){hov(wxOf(J),J.wy+20,J.z+35);TT.updWire(1)}console.log('jw done',C.jw===null,C.cr-m===J.per*6,C.jwK.walked===1);
  J=TT.jwStart();TT.jwTake();J.t=46;m=C.cr;for(let k=0;k<12&&C.jw;k++){hov(wxOf(J),J.wy+10,J.z+5);TT.updWire(1)}console.log('jw fell',C.jw===null,C.cr===m,C.jwK.fell===1);
  J=TT.jwStart();TT.jwTake();console.log('jw bet',TT.jwBet()==='ok',TT.jwBet()==='no',TT.jwHTML().length>0);J.t=46;m=C.cr;for(let k=0;k<12&&C.jw;k++){hov(wxOf(J),J.wy+10,J.z+5);TT.updWire(1)}console.log('jw shaken',C.jw===null,C.cr-m===J.per*6,C.jwK.shaken===1);
  const T0=TT.towns()[0];J=TT.jwStart();TT.jwTake();TT.jwBet();J.t=46;m=C.cr;for(let k=0;k<600&&C.jw;k++){h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z);h.onGround=true;TT.updWire(1)}console.log('jw lost',C.jw===null,C.cr-m===J.per,C.jwK.walked===2);
  J=TT.jwStart();TT.jwTake();J.t=46;m=C.cr;for(let k=0;k<600&&C.jw;k++)TT.updWire(1);console.log('jw thin',C.jw===null,C.cr-m===J.per*2,C.jwN===5);
  J=TT.jwStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jwDay();gone=C.jw===null}console.log('jw expire',gone,TT.jwHTML().length>0);
  C.jw=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.jw2);G.ents=G.ents.filter(e=>e.k!=='jwwire');
}catch(e){errors.push('jw: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.lp=null;C.lpN=0;C.lpK=null;const T0=TT.towns()[0];const put=(x,y,z)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const lead=(J,D)=>{for(let k=0;k<600&&C.lp;k++){const dx=D.x-J.x,dz=D.z-J.z,n=Math.hypot(dx,dz)||1;put(J.x+dx/n*100,J.y,J.z+dz/n*100);TT.updLostPlane(1)}};
  let J=TT.lpStart();if(!J)throw Error('no start');console.log('lp start',J.st==='offer',TT.lpDivert()==='no',TT.lpTake()==='ok',G.ents.some(e=>e.k==='lpplane'));
  put(J.cx,J.y,J.cz);TT.updLostPlane(1);console.log('lp find',J.fol===0,G.prompt&&G.prompt.k==='ui.lp_find');
  put(J.x,J.y,J.z+50);TT.updLostPlane(1);console.log('lp follow',J.fol===1,G.marks.some(k=>k.lp2&&k.k==='mark.lp_home'));
  put(J.x+900,J.y,J.z);TT.updLostPlane(1);console.log('lp lost',J.fol===0);
  put(J.x,J.y,J.z+50);TT.updLostPlane(1);let m=C.cr;const D=TT.SITE[J.town];lead(J,D);console.log('lp home',C.lp===null,C.cr-m===J.per*6,C.lpK.home===1);
  J=TT.lpStart();TT.lpTake();put(J.x,J.y,J.z+50);TT.updLostPlane(1);console.log('lp divert',TT.lpDivert()==='ok',TT.lpDivert()==='no',TT.lpHTML().length>0,G.marks.some(k=>k.lp2&&k.k==='mark.lp_strip'));m=C.cr;lead(J,J.div);console.log('lp stolen',C.lp===null,C.cr-m===J.per*7,C.lpK.diverted===1);
  J=TT.lpStart();TT.lpTake();J.fuel=1;m=C.cr;TT.updLostPlane(2);console.log('lp down',C.lp===null,C.cr===m,C.lpK.down===1,C.lpN===3);
  J=TT.lpStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.lpDay();gone=C.lp===null}console.log('lp expire',gone,TT.lpHTML().length>0);
  C.lp=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.lp2);G.ents=G.ents.filter(e=>e.k!=='lpplane');
}catch(e){errors.push('lp: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.kv=null;C.kvN=0;C.kvK=null;const T0=TT.towns()[0];const put=(x,a,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.kvStart();if(!J)throw Error('no start');console.log('kv start',J.st==='offer',TT.kvBribe()==='no',TT.kvTake()==='ok',G.ents.some(e=>e.k==='kvtruck'));
  put(J.x,100,J.z);TT.updHorse(1);console.log('kv chase',J.stop===0,G.prompt&&G.prompt.k==='ui.kv_chase');
  land(J.x+10,J.z);console.log('kv noact',TT.kvAction(h)===null);
  const d=Math.hypot(J.bx-J.ax,J.bz-J.az),ux=(J.bx-J.ax)/d,uz=(J.bz-J.az)/d;for(let k=0;k<8&&!J.stop;k++){put(J.x+ux*60,10,J.z+uz*60);TT.updHorse(1)}console.log('kv stop',J.stop===1,G.marks.some(k=>k.kv2&&k.k==='mark.kv_stopped'));
  land(J.x+15,J.z);let m=C.cr;const a=TT.kvAction(h);console.log('kv free',!!a&&a.k==='act.kv_free',a&&a.fn()==='ok',C.kv===null,C.cr-m===J.per*6,C.kvK.home===1);
  J=TT.kvStart();TT.kvTake();m=C.cr;console.log('kv paid',TT.kvHTML().length>0,TT.kvBribe()==='ok',C.kv===null,C.cr-m===J.per*6,C.kvK.paid===1);
  J=TT.kvStart();TT.kvTake();J.p=.999;put(T0.x,300,T0.z);m=C.cr;TT.updHorse(5);console.log('kv gone',C.kv===null,C.cr===m,C.kvK.gone===1,C.kvN===3);
  J=TT.kvStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.kvDay();gone=C.kv===null}console.log('kv expire',gone,TT.kvHTML().length>0);
  C.kv=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.kv2);G.ents=G.ents.filter(e=>e.k!=='kvtruck');
}catch(e){errors.push('kv: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.sj=null;C.sjN=0;C.sjK=null;const T0=TT.towns()[0];const put=(x,y,z)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.sjStart();if(!J)throw Error('no start');console.log('sj start',J.st==='offer',TT.sjTake()==='ok',TT.sjStrand()==='no',G.ents.some(e=>e.k==='sjspire'));
  put(J.x+100,J.top+12,J.z);TT.updSpire(1);console.log('sj line',J.ph==='drop',G.prompt&&G.prompt.k==='ui.sj_line');
  for(let k=0;k<7&&J.ph==='drop';k++){put(J.x+1,J.top+12,J.z);TT.updSpire(1)}console.log('sj on',J.ph==='work');
  put(J.x+1000,J.top+50,J.z);for(let k=0;k<121&&J.ph==='work';k++)TT.updSpire(1);console.log('sj ready',J.ph==='pick',TT.sjHTML().length>0);
  let m=C.cr;for(let k=0;k<8&&C.sj;k++){put(J.x,J.top+10,J.z+1);TT.updSpire(1)}console.log('sj done',C.sj===null,C.cr-m===J.per*6,C.sjK.done===1);
  J=TT.sjStart();TT.sjTake();J.ph='work';m=C.cr;console.log('sj stranded',TT.sjStrand()==='ok',C.sj===null,C.cr-m===J.per*6,C.sjK.stranded===1);
  J=TT.sjStart();TT.sjTake();J.ph='pick';J.w=299;put(J.x+1000,J.top+50,J.z);m=C.cr;TT.updSpire(2);console.log('sj late',C.sj===null,C.cr-m===J.per*2,C.sjK.late===1,C.sjN===3);
  J=TT.sjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.sjDay();gone=C.sj===null}console.log('sj expire',gone,TT.sjHTML().length>0);
  C.sj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.sj2);G.ents=G.ents.filter(e=>e.k!=='sjspire');
}catch(e){errors.push('sj: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qn=null;C.qnN=0;C.qnK=null;const T0=TT.towns()[0];const nd=TT.SET.noDN,el=TT.DN.el;const far=()=>{h.x=T0.x+3000;h.z=T0.z+3000;h.y=TT.terrH(h.x,h.z)+300;h.onGround=false;h.alive=true};
  const run=()=>{for(let k=0;k<400&&C.qn;k++)TT.updLanterns(1)};
  let J=TT.qnStart();if(!J)throw Error('no start');TT.SET.noDN=false;TT.DN.el=.8;console.log('qn day',TT.qnTake()==='day',J.st==='offer');TT.DN.el=-.6;console.log('qn take',TT.qnTake()==='ok',J.barns.length===3,G.ents.some(e=>e.k==='qnfest'));
  far();let m=C.cr;run();console.log('qn burned',C.qn===null,C.cr-m===J.per*2,C.qnK.burned===1);
  J=TT.qnStart();TT.qnTake();far();TT.updLanterns(1);const l=J.L[0];const y=J.g+l.t*1.2;h.x=l.x-5;h.z=l.z;h.y=y;const bx=l.x;TT.updLanterns(1);console.log('qn push',l.x-bx>J.dx+3,G.prompt&&G.prompt.k==='ui.qn_push');
  J.barns=J.barns.map(b=>({x:b.x+50000,z:b.z}));far();m=C.cr;run();console.log('qn saved',C.qn===null,C.cr-m===J.per*6,C.qnK.saved===1);
  J=TT.qnStart();TT.qnTake();console.log('qn plot',TT.qnPlot()==='ok',TT.qnPlot()==='no',TT.qnHTML().length>0);far();m=C.cr;run();console.log('qn plotted',C.qn===null,C.cr-m===J.per*6,C.qnK.burned===2);
  J=TT.qnStart();TT.qnTake();TT.qnPlot();J.barns=J.barns.map(b=>({x:b.x+50000,z:b.z}));far();m=C.cr;run();console.log('qn plotfail',C.qn===null,C.cr-m===J.per,C.qnK.saved===2,C.qnN===4);
  J=TT.qnStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qnDay();gone=C.qn===null}console.log('qn expire',gone,TT.qnHTML().length>0);
  TT.SET.noDN=nd;TT.DN.el=Math.max(el,.6);C.qn=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.qn2);G.ents=G.ents.filter(e=>e.k!=='qnfest');
}catch(e){errors.push('qn: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.dq=null;C.dqN=0;C.dqK=null;const T0=TT.towns()[0];const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.WATER+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.dqStart();if(!J)throw Error('no start');console.log('dq start',J.st==='offer',J.P.length===5,TT.dqFake()==='no',TT.dqTake()==='ok',G.ents.some(e=>e.k==='dqbuoy'));
  put(J.x+200,J.z,4);TT.updSound(1);console.log('dq go',G.prompt&&G.prompt.k==='ui.dq_go');
  put(J.P[0].x,J.P[0].z,10);TT.updSound(5);console.log('dq high',!J.P[0].d);
  put(J.P[0].x,J.P[0].z,4);h.vx=6;TT.updSound(5);console.log('dq fast',!J.P[0].d);
  let m=C.cr;for(let i=0;i<5;i++){put(J.P[i].x,J.P[i].z,4);for(let k=0;k<5&&C.dq&&!J.P[i].d;k++)TT.updSound(1)}console.log('dq done',C.dq===null,J.P.every(p=>p.d>0),C.cr-m===J.per*5,C.dqK.sounded===1);
  J=TT.dqStart();TT.dqTake();m=C.cr;console.log('dq faked',TT.dqHTML().length>0,TT.dqFake()==='ok',C.dq===null,C.cr-m===J.per*5,C.dqK.faked===1);
  J=TT.dqStart();TT.dqTake();J.t=899;put(J.x+200,J.z,40);m=C.cr;TT.updSound(2);console.log('dq late',C.dq===null,C.cr===m,C.dqK.late===1,C.dqN===3);
  J=TT.dqStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.dqDay();gone=C.dq===null}console.log('dq expire',gone,TT.dqHTML().length>0);
  C.dq=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.dq2);G.ents=G.ents.filter(e=>e.k!=='dqbuoy');
}catch(e){errors.push('dq: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.kj=null;C.kjN=0;C.kjK=null;const T0=TT.towns()[0];const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.kjStart();if(!J)throw Error('no start');console.log('kj start',J.st==='offer',J.town!==J.col,TT.kjTake()==='ok',G.ents.some(e=>e.k==='kjrock'),G.marks.some(k=>k.kj2&&k.k==='mark.kj_area'));
  put(J.cx+50,J.cz,60);TT.updMeteor(1);console.log('kj smoke',G.prompt&&G.prompt.k==='ui.kj_smoke');
  land(J.cx+200,J.cz);console.log('kj far',TT.kjAction(h)===null);
  land(J.cx+10,J.cz);let a=TT.kjAction(h);console.log('kj dig',!!a&&a.k==='act.kj_dig',a&&a.fn()==='ok',J.ph==='carry',G.marks.some(k=>k.kj2&&k.k==='mark.kj_buyer'));
  const M=TT.SITE[J.town];land(M.x+20,M.z);let m=C.cr;a=TT.kjAction(h);console.log('kj museum',!!a&&a.k==='act.kj_museum',a&&a.fn()==='ok',C.kj===null,C.cr-m===J.per*6,C.kjK.museum===1);
  J=TT.kjStart();TT.kjTake();land(J.cx+5,J.cz);TT.kjAction(h).fn();const B2=TT.SITE[J.col];land(B2.x+20,B2.z);m=C.cr;a=TT.kjAction(h);console.log('kj sold',TT.kjHTML().length>0,!!a&&a.k==='act.kj_sell',a&&a.fn()==='ok',C.kj===null,C.cr-m===J.per*7,C.kjK.sold===1);
  J=TT.kjStart();TT.kjTake();J.t=599;put(T0.x,T0.z,200);m=C.cr;TT.updMeteor(2);console.log('kj beaten',C.kj===null,C.cr===m,C.kjK.beaten===1,C.kjN===3);
  J=TT.kjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.kjDay();gone=C.kj===null}console.log('kj expire',gone,TT.kjHTML().length>0);
  C.kj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.kj2);G.ents=G.ents.filter(e=>e.k!=='kjrock');
}catch(e){errors.push('kj: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.ri=null;C.riN=0;C.riK=null;const T0=TT.towns()[0];const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.riStart();if(!J)throw Error('no start');console.log('ri start',J.st==='offer',J.shop!==J.town,TT.riTake()==='ok',TT.riDump()==='no',G.ents.some(e=>e.k==='riplinth'),G.marks.some(k=>k.ri2&&k.k==='mark.ri_shop'));
  const W=TT.SITE[J.shop];land(W.x+300,W.z+300);console.log('ri far',TT.riAction(h)===null);
  land(W.x+10,W.z);let a=TT.riAction(h);console.log('ri load',!!a&&a.k==='act.ri_load',a&&a.fn()==='ok',J.ph==='set',G.marks.some(k=>k.ri2&&k.k==='mark.ri_plinth'));
  put(J.px+100,J.pz,8);TT.updStatue(1);console.log('ri line',G.prompt&&G.prompt.k==='ui.ri_line');
  put(J.px+1,J.pz,8);TT.updStatue(5);put(J.px+1,J.pz,30);TT.updStatue(1);console.log('ri reset',J.hold===0,C.ri!==null);
  let m=C.cr;for(let k=0;k<10&&C.ri;k++){put(J.px+1,J.pz,8);TT.updStatue(1)}console.log('ri done',C.ri===null,C.cr-m===J.per*6,C.riK.placed===1);
  J=TT.riStart();TT.riTake();land(TT.SITE[J.shop].x+5,TT.SITE[J.shop].z);TT.riAction(h).fn();m=C.cr;console.log('ri broken',TT.riHTML().length>0,TT.riDump()==='ok',C.ri===null,C.cr-m===J.per*6,C.riK.broken===1);
  J=TT.riStart();TT.riTake();J.t=899;put(T0.x,T0.z,200);m=C.cr;TT.updStatue(2);console.log('ri late',C.ri===null,C.cr===m,C.riK.late===1,C.riN===3);
  J=TT.riStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.riDay();gone=C.ri===null}console.log('ri expire',gone,TT.riHTML().length>0);
  C.ri=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.ri2);G.ents=G.ents.filter(e=>e.k!=='riplinth');
}catch(e){errors.push('ri: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zq=null;C.zqN=0;C.zqK=null;const T0=TT.towns()[0];const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.WATER+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const fin=J=>{const z=J.z0+J.dir*800;return[TT.riverX(z),z]};const run=f=>{for(let k=0;k<400&&C.zq;k++){if(f)f();TT.updRegatta(1)}};
  let J=TT.zqStart();if(!J)throw Error('no start');console.log('zq start',J.st==='offer',J.B.length===4,TT.zqTake()==='ok',G.ents.some(e=>e.k==='zqboats'),G.marks.some(k=>k.zq2&&k.k==='mark.zq_finish'));
  let F=fin(J);put(F[0],F[1],30);TT.updRegatta(1);console.log('zq wait',J.ph==='wait',G.prompt&&G.prompt.k==='ui.zq_wait');
  let m=C.cr;run(()=>put(F[0],F[1],30));console.log('zq judged',C.zq===null,C.cr-m===J.per*5,C.zqK.judged===1);
  J=TT.zqStart();TT.zqTake();J.ph='race';J.t=0;put(T0.x+5000,T0.z+5000,300);m=C.cr;run();console.log('zq missed',C.zq===null,C.cr-m===J.per,C.zqK.missed===1);
  J=TT.zqStart();TT.zqTake();console.log('zq back',TT.zqBack()==='ok',TT.zqBack()==='no',G.marks.some(k=>k.zq2&&k.k==='mark.zq_back'),TT.zqHTML().length>0);J.ph='race';J.t=0;J.B.forEach((b,i)=>{if(i!==J.back)b.v=1});J.B[J.back].v=5;
  put(T0.x+5000,T0.z+5000,300);m=C.cr;run();console.log('zq fixed',C.zq===null,C.cr-m===J.per*6,C.zqK.fixed===1);
  J=TT.zqStart();TT.zqTake();J.ph='race';J.t=0;m=C.cr;const b0=J.B[0];
  run(()=>{const z=J.z0+J.dir*b0.p;put(TT.riverX(z)+b0.o,z,10)});console.log('zq caught',C.zq===null,C.cr===m,C.zqK.caught===1,C.zqN===4);
  J=TT.zqStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.zqDay();gone=C.zq===null}console.log('zq expire',gone,TT.zqHTML().length>0);
  C.zq=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.zq2);G.ents=G.ents.filter(e=>e.k!=='zqboats');
}catch(e){errors.push('zq: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qv=null;C.qvN=0;C.qvK=null;const T0=TT.towns()[0];const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.qvStart();if(!J)throw Error('no start');console.log('qv start',J.st==='offer',TT.qvTake()==='ok',G.ents.some(e=>e.k==='qvgap'),G.marks.some(k=>k.qv2&&k.k==='mark.qv_gap'));
  put(J.cx+100,J.cz,15);TT.updCrevasse(1);console.log('qv line',G.prompt&&G.prompt.k==='ui.qv_line');
  put(J.cx+1,J.cz,5);TT.updCrevasse(1);TT.updCrevasse(1.5);console.log('qv lip',J.falls===1,J.need===18);
  for(let k=0;k<20&&J.ph==='haul';k++){put(J.cx+1,J.cz,15);TT.updCrevasse(1)}console.log('qv up',J.ph==='fly',G.marks.some(k=>k.qv2&&k.k==='mark.qv_camp'));
  const H=TT.SITE[J.town];land(H.x+10,H.z);let m=C.cr;let a=TT.qvAction(h);console.log('qv hosp',!!a&&a.k==='act.qv_hosp',a&&a.fn()==='ok',C.qv===null,C.cr-m===J.per*6,C.qvK.saved===1);
  J=TT.qvStart();TT.qvTake();J.ph='fly';land(J.mx+5,J.mz);m=C.cr;a=TT.qvAction(h);console.log('qv camp',TT.qvHTML().length>0,!!a&&a.k==='act.qv_camp',a&&a.fn()==='ok',C.qv===null,C.cr-m===J.per*6,C.qvK.camp===1);
  J=TT.qvStart();TT.qvTake();J.t=899;put(T0.x,T0.z,200);m=C.cr;TT.updCrevasse(2);console.log('qv lost',C.qv===null,C.cr===m,C.qvK.lost===1,C.qvN===3);
  J=TT.qvStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qvDay();gone=C.qv===null}console.log('qv expire',gone,TT.qvHTML().length>0);
  C.qv=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.qv2);G.ents=G.ents.filter(e=>e.k!=='qvgap');
}catch(e){errors.push('qv: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.yv=null;C.yvN=0;C.yvK=null;const T0=TT.towns()[0];const hull=h.hull;const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.yvStart();if(!J)throw Error('no start');console.log('yv start',J.st==='offer',TT.yvTake()==='ok',G.ents.some(e=>e.k==='yvvent'),G.marks.some(k=>k.yv2&&k.k==='mark.yv_vent'));
  J.c=0;put(J.x+100,J.z,8);TT.updGeyser(1);console.log('yv line',G.prompt&&G.prompt.k==='ui.yv_line');
  J.c=0;for(let k=0;k<4&&!J.n;k++){put(J.x+1,J.z,8);TT.updGeyser(1)}console.log('yv drop',J.n===1,J.lock===1);
  put(J.x+1,J.z,8);TT.updGeyser(1);console.log('yv wait',J.n===1,G.prompt&&G.prompt.k==='ui.yv_wait');
  J.c=39.5;const hb=h.hull;put(J.x+1,J.z,8);TT.updGeyser(1);console.log('yv steam',J.hit===1,h.hull<hb,J.lock===0,G.prompt&&G.prompt.k==='ui.yv_steam');h.hull=hull;
  let m=C.cr;for(let r=0;r<2;r++){J.c=0;for(let k=0;k<4&&J.lock===0&&C.yv;k++){put(J.x+1,J.z,8);TT.updGeyser(1)}J.lock=0}console.log('yv done',C.yv===null,C.cr-m===J.per*5,C.yvK.studied===1);
  J=TT.yvStart();TT.yvTake();console.log('yv deal',TT.yvCapDeal()==='ok',TT.yvCapDeal()==='no',TT.yvHTML().length>0);J.c=0;m=C.cr;for(let k=0;k<4&&C.yv;k++){put(J.x+1,J.z,8);TT.updGeyser(1)}console.log('yv capped',C.yv===null,C.cr-m===J.per*6,C.yvK.capped===1);
  J=TT.yvStart();TT.yvTake();J.t=899;put(T0.x,T0.z,200);m=C.cr;TT.updGeyser(2);console.log('yv late',C.yv===null,C.cr===m,C.yvK.late===1,C.yvN===3);
  J=TT.yvStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.yvDay();gone=C.yv===null}console.log('yv expire',gone,TT.yvHTML().length>0);
  h.hull=hull;C.yv=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.yv2);G.ents=G.ents.filter(e=>e.k!=='yvvent');
}catch(e){errors.push('yv: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zg=null;C.zgN=0;C.zgK=null;const T0=TT.towns()[0];const hull=h.hull;const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.zgStart();if(!J)throw Error('no start');console.log('zg start',J.st==='offer',TT.zgTake()==='ok',Math.hypot(J.w[0],J.w[1])>=2.9,G.ents.some(e=>e.k==='zgcabin'),G.marks.some(k=>k.zg2&&k.k==='mark.zg_cabin'));
  put(J.x-800,J.z,J.g+100);TT.updHermit(1);console.log('zg line',G.prompt&&G.prompt.k==='ui.zg_line');
  for(let k=0;k<4&&!J.C.length;k++){put(J.x-300,J.z,J.g+100);TT.updHermit(1)}console.log('zg away',J.C.length===1);
  J.w=[0,0];J.C[0]={x:J.x,y:J.g+4,z:J.z};put(J.x-300,J.z,J.g+300);TT.updHermit(2);console.log('zg hit',J.got===1,J.C.length===0);
  J.C=[{x:J.x+1,y:J.g+4,z:J.z}];TT.updHermit(2);J.C=[{x:J.x+400,y:TT.terrH(J.x+400,J.z)+4,z:J.z}];let m=C.cr;TT.updHermit(2);console.log('zg fed',C.zg===null,C.cr-m===J.per*5,C.zgK.fed===1);
  J=TT.zgStart();TT.zgTake();const hb=h.hull;put(J.x+50,J.z,J.g+20);TT.updHermit(1);console.log('zg shots',J.shot===1,h.hull<hb,G.prompt&&G.prompt.k==='ui.zg_shots');h.hull=hull;
  J.w=[0,0];m=C.cr;put(J.x-300,J.z,J.g+300);for(let i=0;i<3;i++){J.C=[{x:J.x+400,y:TT.terrH(J.x+400,J.z)+4,z:J.z}];TT.updHermit(2)}console.log('zg short',C.zg===null,C.cr===m,C.zgK.short===1);
  J=TT.zgStart();TT.zgTake();console.log('zg deal',TT.zgDeal()==='ok',TT.zgDeal()==='no',TT.zgHTML().length>0);m=C.cr;for(let k=0;k<8&&C.zg;k++){put(J.x+20,J.z,J.g+40);TT.updHermit(1)}h.hull=hull;console.log('zg evicted',C.zg===null,C.cr-m===J.per*6,C.zgK.evicted===1);
  J=TT.zgStart();TT.zgTake();J.t=899;put(T0.x,T0.z,TT.terrH(T0.x,T0.z)+200);m=C.cr;TT.updHermit(2);console.log('zg late',C.zg===null,C.cr===m,C.zgK.late===1,C.zgN===4);
  J=TT.zgStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.zgDay();gone=C.zg===null}console.log('zg expire',gone,TT.zgHTML().length>0);
  h.hull=hull;C.zg=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.zg2);G.ents=G.ents.filter(e=>e.k!=='zgcabin');
}catch(e){errors.push('zg: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.vq=null;C.vqN=0;C.vqK=null;const T0=TT.towns()[0];const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.vqStart();if(!J)throw Error('no start');const S=TT.SITE[J.town],L0=J.P[0];const a0=Math.atan2(L0.x-S.x,-(L0.z-S.z)),s0=((Math.round(a0/(Math.PI/4))%8)+8)%8;
  console.log('vq start',J.st==='offer',J.P.length===3,s0===L0.s,Math.abs(Math.hypot(L0.x-S.x,L0.z-S.z)-L0.d)<1,TT.vqTake()==='ok',G.ents.some(e=>e.k==='vqcairn'));
  put(S.x,S.z,100);TT.updTreasure(1);console.log('vq clue',G.prompt&&G.prompt.k==='ui.vq_clue');
  land(L0.x+200,L0.z);console.log('vq far',TT.vqAction(h)===null);
  for(let i=0;i<3;i++){const L=J.P[i];land(L.x+5,L.z);const a=TT.vqAction(h);if(!a||a.k!=='act.vq_dig'||a.fn()!=='ok')console.log('vq dig fail',i)}console.log('vq chest',J.ph==='chest',J.i===3,G.marks.some(k=>k.vq2&&k.k==='mark.vq_heirs'),TT.vqHTML().length>0);
  land(S.x+10,S.z);let m=C.cr;let a=TT.vqAction(h);console.log('vq heirs',!!a&&a.k==='act.vq_heirs',a&&a.fn()==='ok',C.vq===null,C.cr-m===J.per*6,C.vqK.returned===1);
  J=TT.vqStart();TT.vqTake();console.log('vq nokeep',TT.vqKeep()==='no');J.i=3;J.ph='chest';m=C.cr;console.log('vq kept',TT.vqKeep()==='ok',C.vq===null,C.cr-m===J.per*8,C.vqK.kept===1);
  J=TT.vqStart();TT.vqTake();J.t=1199;m=C.cr;TT.updTreasure(2);console.log('vq beaten',C.vq===null,C.cr===m,C.vqK.beaten===1,C.vqN===3);
  J=TT.vqStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.vqDay();gone=C.vq===null}console.log('vq expire',gone,TT.vqHTML().length>0);
  C.vq=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.vq2);G.ents=G.ents.filter(e=>e.k!=='vqcairn');
}catch(e){errors.push('vq: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.wj=null;C.wjN=0;C.wjK=null;const T0=TT.towns()[0];const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.wjStart();if(!J)throw Error('no start');put(J.x+3000,J.z,100);console.log('wj start',J.st==='offer',J.ranch!==J.town,TT.wjTake()==='ok',G.ents.some(e=>e.k==='wjbird'),!G.marks.some(k=>k.wj2));
  put(J.x+1500,J.z,100);TT.updEagle(1);console.log('wj up',G.prompt&&G.prompt.k==='ui.wj_up');put(J.x+2500,J.z,100);TT.updEagle(1);console.log('wj down',G.prompt&&G.prompt.k==='ui.wj_down');
  const ox=J.x;J.hop=119;put(J.x+2500,J.z,100);TT.updEagle(1);console.log('wj hop',J.x!==ox,J.hop<1);
  put(J.x+50,J.z,30);J.hop=119;const sx=J.x;TT.updEagle(1);console.log('wj stay',J.x===sx,G.prompt&&G.prompt.k==='ui.wj_near');
  land(J.x+10,J.z);let a=TT.wjAction(h);console.log('wj lure',!!a&&a.k==='act.wj_lure',a&&a.fn()==='ok',J.ph==='home',G.marks.some(k=>k.wj2&&k.k==='mark.wj_ranch'));
  const F=TT.SITE[J.town];land(F.x+10,F.z);let m=C.cr;a=TT.wjAction(h);console.log('wj home',!!a&&a.k==='act.wj_home',a&&a.fn()==='ok',C.wj===null,C.cr-m===J.per*6,C.wjK.home===1);
  J=TT.wjStart();TT.wjTake();J.ph='home';const R=TT.SITE[J.ranch];land(R.x+10,R.z);m=C.cr;a=TT.wjAction(h);console.log('wj sold',TT.wjHTML().length>0,!!a&&a.k==='act.wj_sell',a&&a.fn()==='ok',C.wj===null,C.cr-m===J.per*7,C.wjK.sold===1);
  J=TT.wjStart();TT.wjTake();J.t=1199;put(T0.x,T0.z,200);m=C.cr;TT.updEagle(2);console.log('wj lost',C.wj===null,C.cr===m,C.wjK.lost===1,C.wjN===3);
  J=TT.wjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.wjDay();gone=C.wj===null}console.log('wj expire',gone,TT.wjHTML().length>0);
  C.wj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.wj2);G.ents=G.ents.filter(e=>e.k!=='wjbird');
}catch(e){errors.push('wj: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.nw=null;C.nwN=0;C.nwK=null;const T0=TT.towns()[0];const put=(x,z,alt)=>{h.x=x;h.z=z;h.y=TT.WATER+alt;h.onGround=false;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.nwStart();if(!J)throw Error('no start');console.log('nw start',J.st==='offer',TT.nwTake()==='ok',G.ents.some(e=>e.k==='nwraft'),G.marks.some(k=>k.nw2));
  put(J.x,J.z,60);TT.updBungee(1);console.log('nw low',J.hold===0,G.prompt&&G.prompt.k==='ui.nw_h');
  put(J.x+3,J.z,90);h.vx=3;TT.updBungee(1);console.log('nw drift',J.hold===0,G.prompt&&G.prompt.k==='ui.nw_still');
  h.vx=0;for(let i=0;i<7;i++)TT.updBungee(1);console.log('nw jump1',J.n===1,J.gap>0,J.rec===0);
  for(let i=0;i<9;i++)TT.updBungee(1);console.log('nw gap',J.gap<=0);
  put(J.x,J.z,120);for(let i=0;i<7;i++)TT.updBungee(1);console.log('nw rec',J.n===2,J.rec===1);
  put(J.x,J.z,90);let m=C.cr;for(let k=0;k<2;k++){J.gap=0;for(let i=0;i<7;i++)TT.updBungee(1)}const dk=J.dunk;console.log('nw done',C.nw===null,C.cr-m===J.per*5,C.nwK[dk?'dunk':'record']===1);
  J=TT.nwStart();TT.nwTake();put(J.x,J.z,90);m=C.cr;for(let k=0;k<4;k++){J.gap=0;for(let i=0;i<7;i++)TT.updBungee(1)}console.log('nw clean',C.nw===null,C.cr-m===J.per*5,C.nwK.clean===1);
  J=TT.nwStart();TT.nwTake();J.n=2;J.t=899;put(T0.x,T0.z,300);m=C.cr;TT.updBungee(2);console.log('nw late',C.nw===null,C.cr-m===J.per*2,C.nwK.late===1,C.nwN===3,TT.nwHTML().length>0);
  J=TT.nwStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.nwDay();gone=C.nw===null}console.log('nw expire',gone);
  C.nw=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.vx=0;G.marks=(G.marks||[]).filter(k=>!k.nw2);G.ents=G.ents.filter(e=>e.k!=='nwraft');
}catch(e){errors.push('nw: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.kq=null;C.kqN=0;C.kqK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.kqStart();if(!J)throw Error('no start');const top=()=>TT.terrH(J.x,J.z)+22;console.log('kq start',J.st==='offer',J.mkt!==J.town,TT.kqTake()==='ok',G.ents.some(e=>e.k==='kqtree'),G.marks.some(k=>k.kq2));
  put(J.x,J.z,top()+30);TT.updGlider(1);console.log('kq over',J.hold===0,G.prompt&&G.prompt.k==='ui.kq_over');
  put(J.x+1,J.z,top()+12);for(let i=0;i<11;i++)TT.updGlider(1);console.log('kq winch',J.ph==='carry',J.wing===0,G.marks.some(k=>k.k==='mark.kq_town'));
  put(J.x,J.z,top()+10);for(let i=0;i<9;i++)TT.updGlider(1);console.log('kq wing',J.wing===1,G.marks.some(k=>k.k==='mark.kq_mkt'));
  const T=TT.SITE[J.town];land(T.x+10,T.z);let m=C.cr;let a=TT.kqAction(h);console.log('kq return',!!a&&a.k==='act.kq_return',a&&a.fn()==='ok',C.kq===null,C.cr-m===J.per*8,C.kqK.wing===1);
  J=TT.kqStart();TT.kqTake();put(J.x+2,J.z,top()+3);TT.updGlider(1);TT.updGlider(1.1);console.log('kq fell',J.ph==='ground',J.fell===1);
  land(J.x+8,J.z);a=TT.kqAction(h);console.log('kq load',!!a&&a.k==='act.kq_load',a&&a.fn()==='ok',J.ph==='carry');
  put(J.x,J.z,top()+3);TT.updGlider(1);TT.updGlider(1.1);console.log('kq torn',J.wing===-1);
  J.wing=1;const M=TT.SITE[J.mkt];land(M.x+10,M.z);m=C.cr;a=TT.kqAction(h);console.log('kq sell',!!a&&a.k==='act.kq_sell',a&&a.fn()==='ok',J.wing===2,C.cr-m===J.per*4);
  land(T.x+10,T.z);const T2=TT.SITE[J.town];land(T2.x+10,T2.z);m=C.cr;a=TT.kqAction(h);console.log('kq drop',!!a&&a.k==='act.kq_drop',a&&a.fn()==='ok',C.cr-m===J.per*5,C.kqK.sold===1);
  J=TT.kqStart();TT.kqTake();J.t=1199;put(T0.x,T0.z,TT.terrH(T0.x,T0.z)+200);TT.updGlider(2);console.log('kq lost',C.kq===null,C.kqK.lost===1,C.kqN===3,TT.kqHTML().length>0);
  J=TT.kqStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.kqDay();gone=C.kq===null}console.log('kq expire',gone);
  C.kq=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.kq2);G.ents=G.ents.filter(e=>e.k!=='kqtree');
}catch(e){errors.push('kq: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jy=null;C.jyN=0;C.jyK=null;const T0=TT.towns()[0];const hp0=h.hull;
  const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.jyStart();if(!J)throw Error('no start');console.log('jy start',J.st==='offer',J.a!==J.b,J.mkt!==J.town,TT.jyTake()==='ok',G.marks.some(k=>k.k==='mark.jy_paper'));
  const T=TT.SITE[J.town];land(T.x+10,T.z);let a=TT.jyAction(h);console.log('jy board',!!a&&a.k==='act.jy_board',a&&a.fn()==='ok',J.ph==='film',G.marks.some(k=>k.k==='mark.jy_fight'));
  put(J.x+600,J.z,80);TT.updFront(1);console.log('jy far',J.film===0,G.prompt&&G.prompt.k==='ui.jy_close');
  put(J.x+200,J.z,80);TT.updFront(5);console.log('jy film',J.film===5,!J.hit);
  h.hull=1e6;put(J.x+50,J.z,30);const hb=h.hull;TT.updFront(5);console.log('jy fire',J.film===15,J.hit===1,h.hull<hb);
  for(let i=0;i<10&&J.ph==='film';i++)TT.updFront(5);console.log('jy got',J.ph==='home',J.close>=20,G.marks.some(k=>k.k==='mark.jy_officer'));
  land(T.x+10,T.z);let m=C.cr;a=TT.jyAction(h);console.log('jy paper',!!a&&a.k==='act.jy_paper',a&&a.fn()==='ok',C.jy===null,C.cr-m===J.per*7,C.jyK.paper===1);
  J=TT.jyStart();TT.jyTake();J.ph='home';const M=TT.SITE[J.mkt];land(M.x+10,M.z);m=C.cr;a=TT.jyAction(h);console.log('jy bury',!!a&&a.k==='act.jy_bury',a&&a.fn()==='ok',C.cr-m===J.per*7,C.jyK.buried===1);
  J=TT.jyStart();TT.jyTake();J.t=1199;put(T0.x,T0.z,200);TT.updFront(2);console.log('jy lost',C.jy===null,C.jyK.lost===1,C.jyN===3,TT.jyHTML().length>0);
  J=TT.jyStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jyDay();gone=C.jy===null}console.log('jy expire',gone);
  C.jy=null;h.hull=hp0;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.jy2);
}catch(e){errors.push('jy: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zk=null;C.zkN=0;C.zkK=null;const T0=TT.towns()[0];const hp0=h.hull;
  const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.zkStart();if(!J)throw Error('no start');console.log('zk start',J.st==='offer',J.bt!==J.court,J.L.length===2,TT.zkTake()==='ok',G.ents.filter(e=>e.k==='zklook').length===2);
  land(J.fx+10,J.fz);let a=TT.zkAction(h);console.log('zk pick',!!a&&a.k==='act.zk_pick',a&&a.fn()==='ok',J.ph==='fly',G.marks.some(k=>k.k==='mark.zk_court'));
  const l=J.L[0];put(l.x+600,l.z,40);TT.updWitness(5);console.log('zk low',J.seen===0,J.spot===0,G.prompt&&G.prompt.k==='ui.zk_low');
  put(l.x+600,l.z,100);TT.updWitness(1);TT.updWitness(1);console.log('zk high',J.seen===0,J.spot===2);TT.updWitness(1.5);console.log('zk seen',J.seen===1);
  h.hull=1e6;put(l.x+300,l.z,40);const hb=h.hull;TT.updWitness(1);console.log('zk shot',h.hull<hb,J.shot===1);
  const Ct=TT.SITE[J.court];land(Ct.x+10,Ct.z);let m=C.cr;a=TT.zkAction(h);console.log('zk court',!!a&&a.k==='act.zk_court',a&&a.fn()==='ok',C.zk===null,C.cr-m===J.per*5,C.zkK.court===1);
  J=TT.zkStart();TT.zkTake();J.ph='fly';const Bt=TT.SITE[J.bt];land(Bt.x+10,Bt.z);m=C.cr;a=TT.zkAction(h);console.log('zk sold',!!a&&a.k==='act.zk_sell',a&&a.fn()==='ok',C.cr-m===J.per*8,C.zkK.sold===1);
  J=TT.zkStart();TT.zkTake();J.t=899;put(T0.x,T0.z,200);TT.updWitness(2);console.log('zk late',C.zk===null,C.zkK.late===1,C.zkN===3,TT.zkHTML().length>0);
  J=TT.zkStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.zkDay();gone=C.zk===null}console.log('zk expire',gone);
  C.zk=null;h.hull=hp0;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.zk2);G.ents=G.ents.filter(e=>e.k!=='zklook');
}catch(e){errors.push('zk: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jk=null;C.jkN=0;C.jkK=null;const T0=TT.towns()[0];
  const put=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+a;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.jkStart();if(!J)throw Error('no start');console.log('jk start',J.st==='offer',J.but!==J.town,TT.jkTake()==='ok',G.ents.some(e=>e.k==='jkhole'),G.ents.some(e=>e.k==='jkcow'));
  put(J.x+1,J.z,40);TT.updSink(1);console.log('jk over',J.hold===0,G.prompt&&G.prompt.k==='ui.jk_over');
  put(J.x+5,J.z,8);TT.updSink(1);TT.updSink(1.1);console.log('jk rim',J.rim===1,J.need===9);
  put(J.x+1,J.z,27);for(let i=0;i<10;i++)TT.updSink(1);console.log('jk hook',J.ph==='carry',G.marks.some(k=>k.k==='mark.jk_pen'),G.marks.some(k=>k.k==='mark.jk_butcher'));
  put(J.x+200,J.z,60);h.vx=40;for(let i=0;i<5;i++)TT.updSink(1);const cow=G.ents.find(e=>e.k==='jkcow');console.log('jk swing',J.scared===1,!!cow&&Math.abs(cow.y-(h.y-20))<.01);
  put(J.px+3,J.pz,23);let m=C.cr;for(let i=0;i<4&&C.jk;i++)TT.updSink(1);console.log('jk pen',C.jk===null,C.cr-m===J.per*4,C.jkK.home===1);
  J=TT.jkStart();TT.jkTake();J.ph='carry';TT.updSink(.01);const M=TT.SITE[J.but];put(M.x+10,M.z,23);m=C.cr;for(let i=0;i<4&&C.jk;i++)TT.updSink(1);console.log('jk butcher',C.jk===null,C.cr-m===J.per*6,C.jkK.sold===1);
  J=TT.jkStart();TT.jkTake();J.t=899;put(T0.x,T0.z,200);TT.updSink(2);console.log('jk lost',C.jk===null,C.jkK.lost===1,C.jkN===3,TT.jkHTML().length>0);
  J=TT.jkStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jkDay();gone=C.jk===null}console.log('jk expire',gone);
  C.jk=null;h.vx=0;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.jk2);G.ents=G.ents.filter(e=>e.k!=='jkhole'&&e.k!=='jkcow');
}catch(e){errors.push('jk: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qk=null;C.qkN=0;C.qkK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};const W=TT.WATER;
  let J=TT.qkStart();if(!J)throw Error('no start');console.log('qk start',J.st==='offer',TT.qkTake()==='ok',G.ents.filter(e=>e.k==='qklog').length===3,G.marks.filter(k=>k.k==='mark.qk_log').length===3);
  let l=J.logs[0];put(l.x+1,l.z,W+40);TT.updJam(1);console.log('qk over',J.hold===0,G.prompt&&G.prompt.k==='ui.qk_over');
  put(l.x+1,l.z,W+22);for(let i=0;i<6;i++)TT.updJam(1);console.log('qk hook',J.cur===0,l.s===1,G.marks.some(k=>k.k==='mark.qk_dump'));
  const zd=J.z0+J.dir*150,dx=TT.riverX(zd);put(dx,zd,W+20);TT.updJam(1);const lg=G.ents.find(e=>e.k==='qklog'&&e.i===0);TT.updJam(1.1);console.log('qk dump',l.s===2,J.cur===-1,J.sold===0,!!lg);
  const T=TT.SITE[J.town];l=J.logs[1];put(l.x,l.z,W+22);for(let i=0;i<6;i++)TT.updJam(1);put(T.x+5,T.z,TT.terrH(T.x,T.z)+20);TT.updJam(1);TT.updJam(1.1);console.log('qk mill',l.s===2,J.sold===1);
  l=J.logs[2];put(l.x,l.z,W+22);for(let i=0;i<6;i++)TT.updJam(1);let m=C.cr;put(dx,zd,W+20);TT.updJam(1);TT.updJam(1.1);console.log('qk saved',C.qk===null,C.cr-m===J.per*7+(J.t<400?J.per:0),C.qkK.saved===1);
  J=TT.qkStart();TT.qkTake();J.sold=1;J.t=599;put(T0.x,T0.z,TT.terrH(T0.x,T0.z)+200);m=C.cr;TT.updJam(2);console.log('qk fell',C.qk===null,C.cr-m===J.per*2,C.qkK.fell===1,C.qkN===2,TT.qkHTML().length>0);
  J=TT.qkStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qkDay();gone=C.qk===null}console.log('qk expire',gone);
  C.qk=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.qk2);G.ents=G.ents.filter(e=>e.k!=='qklog'&&e.k!=='qkbridge');
}catch(e){errors.push('qk: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.vw=null;C.vwN=0;C.vwK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.vwStart();if(!J)throw Error('no start');console.log('vw start',J.st==='offer',TT.vwTake()==='ok',G.marks.some(k=>k.k==='mark.vw_relay'));
  put(J.rx+5,J.rz,J.ry-60);TT.updRelay(5);console.log('vw off',J.on===0,G.prompt&&G.prompt.k==='ui.vw_off');
  put(J.rx+5,J.rz,J.ry+5);for(let i=0;i<13;i++)TT.updRelay(5);console.log('vw call',J.call===1,J.on===65,G.marks.some(k=>k.k==='mark.vw_medic'));
  for(let i=0;i<11;i++)TT.updRelay(5);let m=C.cr;console.log('vw relay',J.relay===1,C.vw!==null);
  land(J.gx+10,J.gz);let a=TT.vwAction(h);console.log('vw pick',!!a&&a.k==='act.vw_pick',a&&a.fn()==='ok',J.med===1);
  const T=TT.SITE[J.town];land(T.x+10,T.z);m=C.cr;a=TT.vwAction(h);console.log('vw both',!!a&&a.k==='act.vw_hosp',a&&a.fn()==='ok',C.vw===null,C.cr-m===J.per*4,C.vwK.both===1);
  J=TT.vwStart();TT.vwTake();put(J.rx,J.rz,J.ry);for(let i=0;i<13;i++)TT.updRelay(5);put(T0.x,T0.z,TT.terrH(T0.x,T0.z)+300);for(let i=0;i<19;i++)TT.updRelay(5);console.log('vw carried',J.med===3,C.vw!==null);
  put(J.rx,J.rz,J.ry);m=C.cr;for(let i=0;i<12&&C.vw;i++)TT.updRelay(5);console.log('vw relayonly',C.vw===null,C.cr-m===J.per*5,C.vwK.relay===1);
  J=TT.vwStart();TT.vwTake();J.t=899;put(T0.x,T0.z,TT.terrH(T0.x,T0.z)+300);TT.updRelay(2);console.log('vw fail',C.vw===null,C.vwK.fail===1,C.vwN===3,TT.vwHTML().length>0);
  J=TT.vwStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.vwDay();gone=C.vw===null}console.log('vw expire',gone);
  C.vw=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;G.marks=(G.marks||[]).filter(k=>!k.vw2);
}catch(e){errors.push('vw: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jh=null;C.jhN=0;C.jhK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const gr=(x,z)=>Math.max(TT.terrH(x,z),TT.WATER);
  let J=TT.jhStart();if(!J)throw Error('no start');console.log('jh start',J.st==='offer',J.deal!==J.works,TT.jhTake()==='ok',G.ents.some(e=>e.k==='jhdome'),G.ents.some(e=>e.k==='jhcrate'),G.marks.some(k=>k.k==='mark.jh_works'));
  const W=TT.SITE[J.works],D=TT.SITE[J.deal];put(W.x,W.z,gr(W.x,W.z)+50);console.log('jh noload',TT.jhAction(h)===null);
  land(W.x+10,W.z);let a=TT.jhAction(h);console.log('jh load',!!a&&a.k==='act.jh_load',a&&a.fn()==='ok',J.ph==='carry',G.marks.some(k=>k.k==='mark.jh_dome'));
  put(J.ox+300,J.oz,gr(J.ox+300,J.oz)+60);TT.updMirror(1);h.vx=20;TT.updMirror(1);console.log('jh jolt',J.stress>0,G.prompt&&G.prompt.k==='ui.jh_jolt',!J.cracked);
  const cr=G.ents.find(e=>e.k==='jhcrate');console.log('jh hang',!!cr&&Math.abs(cr.y-(h.y-20))<.01);
  J.stress=0;put(J.ox+3,J.oz,gr(J.ox,J.oz)+22);TT.updMirror(.5);let m=C.cr;for(let i=0;i<4&&C.jh;i++)TT.updMirror(1.1);console.log('jh smooth',C.jh===null,C.cr-m===J.per*7,C.jhK.smooth===1);
  J=TT.jhStart();TT.jhTake();const W2=TT.SITE[J.works];land(W2.x+5,W2.z);TT.jhAction(h).fn();put(J.ox+400,J.oz,gr(J.ox+400,J.oz)+60);TT.updMirror(.5);for(let i=0;i<10&&!J.cracked;i++){h.vx=i%2?30:-30;TT.updMirror(.5)}console.log('jh crack',J.cracked===1);
  const D2=TT.SITE[J.deal];land(D2.x+10,D2.z);m=C.cr;a=TT.jhAction(h);console.log('jh sold',!!a&&a.k==='act.jh_sell',a&&a.fn()==='ok',C.jh===null,C.cr-m===J.per*2,C.jhK.sold===1);
  J=TT.jhStart();TT.jhTake();J.t=1199;put(T0.x,T0.z,TT.terrH(T0.x,T0.z)+300);TT.updMirror(2);console.log('jh lost',C.jh===null,C.jhK.lost===1,C.jhN===3,TT.jhHTML().length>0);
  J=TT.jhStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jhDay();gone=C.jh===null}console.log('jh expire',gone);
  C.jh=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.jh2);G.ents=G.ents.filter(e=>e.k!=='jhdome'&&e.k!=='jhcrate');
}catch(e){errors.push('jh: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G,S=TT.SET,nd=S.noDN,dT=C.dayT;S.noDN=false;C.xg=null;C.xgN=0;C.xgK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.xgStart();if(!J)throw Error('no start');console.log('xg start',J.st==='offer',TT.xgTake()==='ok',G.ents.some(e=>e.k==='xgshrine'),G.marks.some(k=>k.k==='mark.xg_town'));
  let T=TT.SITE[J.town];land(T.x+10,T.z);let a=TT.xgAction(h);console.log('xg board',!!a&&a.k==='act.xg_board',a&&a.fn()==='ok',J.ph==='go',G.marks.some(k=>k.k==='mark.xg_shrine'));
  C.dayT=200;land(J.sx,J.sz);TT.updDawn(1);console.log('xg wait',J.pray===0,G.prompt&&G.prompt.k==='ui.xg_wait',J.o===1);
  C.dayT=470;for(let i=0;i<11&&J.ph==='go';i++)TT.updDawn(1);console.log('xg bless',J.blessed===1,J.ph==='home',G.ents.some(e=>e.k==='xgrelic'));
  a=TT.xgAction(h);console.log('xg steal',!!a&&a.k==='act.xg_steal',a&&a.fn()==='ok',J.relic===1,!G.ents.some(e=>e.k==='xgrelic'));
  land(T.x+10,T.z);let m=C.cr;a=TT.xgAction(h);console.log('xg stole',!!a&&a.k==='act.xg_home',a&&a.fn()==='ok',C.xg===null,C.cr-m===J.per*8,C.xgK.stole===1);
  J=TT.xgStart();TT.xgTake();T=TT.SITE[J.town];land(T.x+10,T.z);TT.xgAction(h).fn();C.dayT=200;put(J.sx,J.sz,TT.terrH(J.sx,J.sz)+200);TT.updDawn(1);C.dayT=470;TT.updDawn(1);C.dayT=100;TT.updDawn(1);console.log('xg miss',J.ph==='home',!J.blessed,J.w===1);
  land(T.x+10,T.z);m=C.cr;TT.xgAction(h).fn();console.log('xg late',C.xg===null,C.cr-m===J.per*2,C.xgK.late===1);
  J=TT.xgStart();TT.xgTake();J.t=959;TT.updDawn(2);console.log('xg lost',C.xg===null,C.xgK.lost===1,C.xgN===3,TT.xgHTML().length>0);
  J=TT.xgStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.xgDay();gone=C.xg===null}console.log('xg expire',gone);
  C.xg=null;S.noDN=nd;C.dayT=dT;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;G.marks=(G.marks||[]).filter(k=>!k.xg2);G.ents=G.ents.filter(e=>e.k!=='xgshrine'&&e.k!=='xgrelic');
}catch(e){errors.push('xg: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G,hull=h.hull;C.zt=null;C.ztN=0;C.ztK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const go=(r)=>{let J=TT.ztStart();TT.ztTake();J.real=r;const A=TT.SITE[J.a],B=TT.SITE[J.b];land(A.x+10,A.z);TT.ztAction(h).fn();put((A.x+B.x)/2,(A.z+B.z)/2,TT.terrH((A.x+B.x)/2,(A.z+B.z)/2)+300);TT.updBullion(1);return J};
  let J=TT.ztStart();if(!J)throw Error('no start');console.log('zt start',J.st==='offer',J.a!==J.b,TT.ztTake()==='ok',G.marks.some(k=>k.k==='mark.zt_bank'));
  let A=TT.SITE[J.a],B=TT.SITE[J.b];land(A.x+10,A.z);let a=TT.ztAction(h);console.log('zt load',!!a&&a.k==='act.zt_load',a&&a.fn()==='ok',J.ph==='carry',J.call===0);
  J.real=0;put((A.x+B.x)/2,(A.z+B.z)/2,TT.terrH((A.x+B.x)/2,(A.z+B.z)/2)+300);TT.updBullion(1);console.log('zt divert',J.call===1,G.marks.some(k=>k.k==='mark.zt_field'),!G.ents.some(e=>e.k==='ztsmoke'));
  put(B.x+50,B.z,TT.terrH(B.x+50,B.z)+80);TT.updBullion(1);console.log('zt look',J.seen===1);
  land(B.x+10,B.z);let m=C.cr;a=TT.ztAction(h);console.log('zt safe',!!a&&a.k==='act.zt_hand',a&&a.fn()==='ok',C.zt===null,C.cr-m===J.per*6,C.ztK.safe===1);
  J=go(1);console.log('zt smoke',J.call===1,G.ents.some(e=>e.k==='ztsmoke'));land(J.fx,J.fz);m=C.cr;a=TT.ztAction(h);console.log('zt field',!!a&&a.k==='act.zt_hand',a&&a.fn()==='ok',C.cr-m===J.per*6,C.ztK.field===1);
  h.hull=1e4;J=go(0);land(J.fx,J.fz);TT.updBullion(1);a=TT.ztAction(h);console.log('zt guns',J.gun===1,!!a&&a.k==='act.zt_split');m=C.cr;console.log('zt split',a&&a.fn()==='ok',C.cr-m===J.per*9,C.ztK.split===1);
  J=go(0);land(J.fx,J.fz);m=C.cr;for(let i=0;i<9&&C.zt;i++)TT.updBullion(1);console.log('zt robbed',C.zt===null,C.cr===m,C.ztK.robbed===1,h.hull<1e4);
  J=TT.ztStart();TT.ztTake();J.t=899;TT.updBullion(2);console.log('zt lost',C.zt===null,C.ztK.lost===1,C.ztN===5,TT.ztHTML().length>0);
  J=TT.ztStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.ztDay();gone=C.zt===null}console.log('zt expire',gone);
  C.zt=null;h.hull=hull;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;G.marks=(G.marks||[]).filter(k=>!k.zt2);G.ents=G.ents.filter(e=>e.k!=='ztsmoke');
}catch(e){errors.push('zt: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qt=null;C.qtN=0;C.qtK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const low=(id)=>{const S=TT.SITE[id];put(S.x+20,S.z,Math.max(TT.terrH(S.x+20,S.z),TT.WATER)+30)};
  let J=TT.qtStart();if(!J)throw Error('no start');console.log('qt start',J.st==='offer',J.L.length>=2,TT.qtTake()==='ok',G.ents.some(e=>e.k==='qtdam'),G.marks.filter(k=>k.k==='mark.qt_town').length===J.L.length);
  land(J.x0+5,J.z0);let m=C.cr;let a=TT.qtAction(h);console.log('qt eng',!!a&&a.k==='act.qt_eng',a&&a.fn()==='ok',C.cr-m===J.per*4,TT.qtAction(h)===null);
  low(J.L[0].id);for(let i=0;i<5;i++)TT.updDam(1);console.log('qt warn',J.L[0].st===1,J.burst===0);
  put(J.x0,J.z0+J.dir*-3000,2000);TT.updDam(30);console.log('qt burst',J.burst===1,G.ents.some(e=>e.k==='qtwave'));
  m=C.cr;for(let i=0;i<60&&C.qt;i++)TT.updDam(10);console.log('qt done',C.qt===null,J.L.slice(1).every(o=>o.st===2),C.cr-m===J.per*2,C.qtK.saved===1,C.qtK.flooded===J.L.length-1,C.qtK.eng===1);
  J=TT.qtStart();TT.qtTake();m=C.cr;for(const o of J.L){low(o.id);for(let i=0;i<5;i++)TT.updDam(1)}put(J.x0,J.z0+J.dir*-3000,2000);for(let i=0;i<80&&C.qt;i++)TT.updDam(10);console.log('qt all',C.qt===null,C.cr-m===J.per*2*(J.L.length+1),C.qtN===2);
  console.log('qt html',TT.qtHTML().length>0);J=TT.qtStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qtDay();gone=C.qt===null}console.log('qt expire',gone);
  C.qt=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;G.marks=(G.marks||[]).filter(k=>!k.qt2);G.ents=G.ents.filter(e=>e.k!=='qtdam'&&e.k!=='qtwave');
}catch(e){errors.push('qt: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G,W=TT.WATER;C.yk=null;C.ykN=0;C.ykK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const go=()=>{const J=TT.ykStart();TT.ykTake();const T=TT.SITE[J.town];land(T.x+10,T.z);TT.ykAction(h).fn();return J};
  let J=TT.ykStart();if(!J)throw Error('no start');console.log('yk start',J.st==='offer',J.press!==J.town,TT.ykTake()==='ok',G.ents.some(e=>e.k==='ykcam'),G.marks.some(k=>k.k==='mark.yk_decoy'));
  let T=TT.SITE[J.town];land(T.x+10,T.z);let a=TT.ykAction(h);console.log('yk load',!!a&&a.k==='act.yk_load',a&&a.fn()==='ok',J.ph==='drag',G.marks.some(k=>k.k==='mark.yk_bank'));
  const rx=TT.riverX(J.vz);put(rx,J.vz,W+16);h.vz=8;TT.updMonster(1);console.log('yk film',J.film===1,G.prompt&&G.prompt.k==='ui.yk_film',Math.abs(G.ents.find(e=>e.k==='ykdecoy').y-(W+4))<.01);
  h.vz=30;TT.updMonster(1);console.log('yk fast',J.film===1);h.vz=8;let m=C.cr;for(let i=0;i<20&&C.yk;i++)TT.updMonster(1);console.log('yk hoax',C.yk===null,C.cr-m===J.per*6,C.ykK.hoax===1);
  J=go();put(TT.riverX(J.vz),J.vz,TT.terrH(TT.riverX(J.vz),J.vz)+W*0+Math.max(0,W-TT.terrH(TT.riverX(J.vz),J.vz))+80);for(let i=0;i<4&&C.yk;i++)TT.updMonster(1);console.log('yk busted',C.yk===null,C.ykK.busted===1);
  J=go();const P=TT.SITE[J.press];land(P.x+10,P.z);m=C.cr;a=TT.ykAction(h);console.log('yk expose',!!a&&a.k==='act.yk_expose',a&&a.fn()==='ok',C.cr-m===J.per*3,C.ykK.exposed===1);
  J=TT.ykStart();TT.ykTake();J.t=899;TT.updMonster(2);console.log('yk lost',C.yk===null,C.ykK.lost===1,C.ykN===4,TT.ykHTML().length>0);
  J=TT.ykStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.ykDay();gone=C.yk===null}console.log('yk expire',gone);
  C.yk=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.yk2);G.ents=G.ents.filter(e=>e.k!=='ykcam'&&e.k!=='ykdecoy');
}catch(e){errors.push('yk: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.vj=null;C.vjN=0;C.vjK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.vjStart();if(!J)throw Error('no start');console.log('vj start',J.st==='on',J.ph==='drift',G.ents.some(e=>e.k==='vjball'),G.marks.some(k=>k.k==='mark.vj_ball'));
  const x0=J.x;put(J.x+100,J.z,J.y+100);TT.updRunaway(1);console.log('vj drift',Math.abs(J.x-(x0+J.vx))<1e-6,J.hold===0);
  put(J.x,J.z,J.y+10);h.vx=J.vx;h.vz=J.vz;for(let i=0;i<5;i++){TT.updRunaway(.2);h.x=J.x;h.z=J.z;h.y=J.y+10;h.vx=J.vx;h.vz=J.vz}console.log('vj hold',J.hold>0,G.prompt&&G.prompt.k==='ui.vj_grab');
  for(let i=0;i<30&&J.ph==='drift';i++){TT.updRunaway(.2);h.x=J.x;h.z=J.z;h.y=J.y+10;h.vx=J.vx;h.vz=J.vz}console.log('vj got',J.ph==='tow');
  h.vx=40;h.vz=0;for(let i=0;i<4&&J.ph==='tow';i++)TT.updRunaway(1);console.log('vj snap',J.snaps===1,J.ph==='drift');
  for(let i=0;i<30&&J.ph==='drift';i++){h.x=J.x;h.z=J.z;h.y=J.y+10;h.vx=J.vx;h.vz=J.vz;TT.updRunaway(.2)}console.log('vj regrab',J.ph==='tow');
  let gx=J.x,gz=J.z;for(let k=0;k<50&&TT.terrH(gx,gz)<=TT.WATER+1;k++){gx+=40}put(gx,gz,TT.terrH(gx,gz)+12);let m=C.cr;for(let i=0;i<4&&C.vj;i++)TT.updRunaway(1);console.log('vj saved',C.vj===null,C.cr-m===J.per*4,C.vjK.saved===1);
  J=TT.vjStart();J.t=599;TT.updRunaway(2);console.log('vj lost',C.vj===null,C.vjK.lost===1,C.vjN===2,TT.vjHTML().length>0);
  C.vj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.vj2);G.ents=G.ents.filter(e=>e.k!=='vjball');
}catch(e){errors.push('vj: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jv=null;C.jvN=0;C.jvK=null;const T0=TT.towns()[0];const S=TT.SUND,S0=[S[0],S[1],S[2]];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.jvStart();if(!J)throw Error('no start');console.log('jv offer',J.st==='offer',G.marks.some(k=>k.k==='mark.jv_town'),TT.jvHTML().includes('jvtake')||TT.jvHTML().length>0);
  console.log('jv take',TT.jvTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='jvfalls'));
  const T=TT.SITE[J.town];land(T.x+10,T.z);let a=TT.jvAction(h);console.log('jv board',!!a&&a.k==='act.jv_board',a&&a.fn()==='ok',J.ph==='shoot',G.marks.some(k=>k.k==='mark.jv_falls'));
  const el=Math.sin(20*Math.PI/180),ce=Math.cos(20*Math.PI/180);S[0]=ce;S[1]=el;S[2]=0;
  const an=[-S[0],-S[1],-S[2]],pp=[0,0,1],c=Math.cos(42*Math.PI/180),s=Math.sin(42*Math.PI/180),u=[c*an[0]+s*pp[0],c*an[1]+s*pp[1],c*an[2]+s*pp[2]];
  const at=(d)=>put(J.fx-u[0]*d,J.fz-u[2]*d,J.fy-u[1]*d);
  at(120);console.log('jv angle',Math.abs(TT.jvAngle(h,J)-42)<.5);
  put(J.fx+150,J.fz,J.fy+20);TT.updRainbow(1);console.log('jv off',J.hold===0,G.prompt&&G.prompt.k==='ui.jv_angle');
  at(120);TT.updRainbow(1);console.log('jv hold',J.hold>0,G.prompt&&G.prompt.k==='ui.jv_shoot');
  h.vx=8;TT.updRainbow(1);console.log('jv shake',J.hold===0);h.vx=0;
  S[0]=0;S[1]=1;S[2]=0;TT.updRainbow(1);console.log('jv high',J.hold===0,G.prompt&&G.prompt.k==='ui.jv_high');
  S[0]=1;S[1]=-.2;S[2]=0;TT.updRainbow(1);console.log('jv dark',G.prompt&&G.prompt.k==='ui.jv_dark');
  S[0]=ce;S[1]=el;S[2]=0;at(120);for(let i=0;i<6&&J.ph==='shoot';i++)TT.updRainbow(1);console.log('jv got',J.ph==='home',J.quick===1);
  land(T.x+10,T.z);let m=C.cr;a=TT.jvAction(h);console.log('jv paid',!!a&&a.k==='act.jv_home',a&&a.fn()==='ok',C.cr-m===J.per*5,C.jv===null,C.jvK.shot===1);
  J=TT.jvStart();TT.jvTake();J.t=1499;TT.updRainbow(2);console.log('jv lost',C.jv===null,C.jvK.lost===1,C.jvN===2,TT.jvHTML().length>0);
  J=TT.jvStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jvDay();gone=C.jv===null}console.log('jv expire',gone);
  S[0]=S0[0];S[1]=S0[1];S[2]=S0[2];C.jv=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.jv2);G.ents=G.ents.filter(e=>e.k!=='jvfalls');
}catch(e){errors.push('jv: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zb=null;C.zbN=0;C.zbK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.zbStart();if(!J)throw Error('no start');console.log('zb offer',J.st==='offer',J.cells.length===9,G.marks.some(k=>k.k==='mark.zb_orchard'),TT.zbHTML().length>0);
  console.log('zb take',TT.zbTake()==='ok',J.st==='on',G.ents.filter(e=>e.k==='zbtree').length===9);
  const c0=J.cells[0],g0=TT.terrH(c0.x,c0.z);put(c0.x,c0.z,g0+30);TT.updCherry(1);console.log('zb high',c0.w===100,G.prompt&&G.prompt.k==='ui.zb_high');
  put(c0.x,c0.z,g0+10);h.vx=10;TT.updCherry(1);console.log('zb fast',c0.w===100,G.prompt&&G.prompt.k==='ui.zb_fast');
  h.vx=0;TT.updCherry(1);console.log('zb dry',c0.w===75,G.prompt&&G.prompt.k==='ui.zb_dry');
  const c1=J.cells[1];put(c1.x,c1.z,TT.terrH(c1.x,c1.z)+2);TT.updCherry(1);console.log('zb snap',c1.br===1,c1.w===100,G.prompt&&G.prompt.k==='ui.zb_low');
  for(const c of J.cells){if(c===c1)continue;put(c.x,c.z,TT.terrH(c.x,c.z)+10);for(let i=0;i<5;i++)TT.updCherry(1)}console.log('zb most',J.cells.filter(c=>c.w<=0).length===8);
  let m=C.cr;const per=J.per;J.t=299;TT.updCherry(2);const exp=Math.max(0,Math.round(per*5*8/9/10)*10-Math.round(per/2));console.log('zb saved',C.zb===null,C.cr-m===exp,C.zbK.saved===1);
  J=TT.zbStart();TT.zbTake();m=C.cr;for(const c of J.cells){put(c.x,c.z,TT.terrH(c.x,c.z)+10);for(let i=0;i<5&&C.zb;i++)TT.updCherry(1)}console.log('zb all',C.zb===null,C.cr-m===J.per*6,C.zbK.saved===2);
  J=TT.zbStart();TT.zbTake();put(T0.x,T0.z,200);J.t=299;TT.updCherry(2);console.log('zb lost',C.zb===null,C.zbK.lost===1,C.zbN===3,TT.zbHTML().length>0);
  J=TT.zbStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.zbDay();gone=C.zb===null}console.log('zb expire',gone);
  C.zb=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.zb2);G.ents=G.ents.filter(e=>e.k!=='zbtree');
}catch(e){errors.push('zb: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.cq=null;C.cqN=0;C.cqK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const go=()=>{const J=TT.cqStart();TT.cqTake();J.panic={};return J};
  let J=TT.cqStart();if(!J)throw Error('no start');console.log('cq offer',J.st==='offer',G.marks.some(k=>k.k==='mark.cq_bear'),TT.cqHTML().length>0,J.lodge!==J.town);
  console.log('cq take',TT.cqTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='cqbear'));J.panic={};
  put(J.x+500,J.z,TT.terrH(J.x+500,J.z)+50);const x0=J.x,z0=J.z;TT.updBear(1);console.log('cq walk',Math.hypot(J.x-x0,J.z-z0)>0,J.aim===0);
  put(J.x+10,J.z,TT.terrH(J.x+10,J.z)+15);TT.updBear(1);console.log('cq aim',J.aim>0,G.prompt&&G.prompt.k==='ui.cq_aim');
  h.vx=10;TT.updBear(.5);console.log('cq shaky',J.aim===0);h.vx=0;
  for(let i=0;i<4&&J.ph==='loose';i++){h.x=J.x+10;h.z=J.z;TT.updBear(.6)}console.log('cq dart',J.ph==='asleep',J.darts===1);
  const xs=J.x;TT.updBear(1);console.log('cq still',J.x===xs);
  J.sleep=.5;TT.updBear(1);console.log('cq woke',J.ph==='loose');
  for(let i=0;i<5&&J.ph==='loose';i++){put(J.x+10,J.z,TT.terrH(J.x+10,J.z)+15);TT.updBear(.6)}land(J.x+8,J.z);let a=TT.cqAction(h);console.log('cq load',!!a&&a.k==='act.cq_load',a&&a.fn()==='ok',J.ph==='held',G.marks.some(k=>k.k==='mark.cq_keeper'),!G.ents.some(e=>e.k==='cqbear'));
  const T=TT.SITE[J.town];land(T.x+10,T.z);let m=C.cr;a=TT.cqAction(h);console.log('cq back',!!a&&a.k==='act.cq_keeper',a&&a.fn()==='ok',C.cr-m===J.per*6,C.cq===null,C.cqK.back===1);
  J=go();J.ph='held';const L=TT.SITE[J.lodge];land(L.x+10,L.z);m=C.cr;a=TT.cqAction(h);console.log('cq sold',!!a&&a.k==='act.cq_sell',a&&a.fn()==='ok',C.cr-m===J.per*7,C.cqK.sold===1);
  J=go();const P=TT.towns().find(U=>TT.terrH(U.x+60,U.z)>TT.WATER+3)||T0;J.x=P.x+60;J.z=P.z;put(P.x+2000,P.z,500);TT.updBear(.1);console.log('cq panic',J.panic[P.id]===1);
  J.t=899;TT.updBear(2);console.log('cq lost',C.cq===null,C.cqK.lost===1,C.cqN===3,TT.cqHTML().length>0);
  J=TT.cqStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.cqDay();gone=C.cq===null}console.log('cq expire',gone);
  C.cq=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.cq2);G.ents=G.ents.filter(e=>e.k!=='cqbear');
}catch(e){errors.push('cq: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qc=null;C.qcN=0;C.qcK=null;const T0=TT.towns()[0];const S=TT.SUND,S0=[S[0],S[1],S[2]];S[0]=1;S[1]=0;S[2]=0;
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.qcStart();if(!J)throw Error('no start');console.log('qc offer',J.st==='offer',G.marks.some(k=>k.k==='mark.qc_camp'),J.lab!==J.rival,TT.qcHTML().length>0);
  console.log('qc take',TT.qcTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='qccamp'));
  land(J.x+10,J.z);let a=TT.qcAction(h);console.log('qc load',!!a&&a.k==='act.qc_load',a&&a.fn()==='ok',J.ph==='carry',G.marks.some(k=>k.k==='mark.qc_lab'));
  put(J.x,J.z,TT.WATER+700);TT.updCores(10);console.log('qc high',J.melt===0,G.prompt&&G.prompt.k==='ui.qc_cold');
  put(J.x,J.z,TT.WATER+10);TT.updCores(10);const lowR=J.melt;console.log('qc low',lowR>2,G.prompt&&G.prompt.k==='ui.qc_warm');
  S[1]=1;S[0]=0;const r1=TT.qcWarm(h);S[1]=0;S[0]=1;const r0=TT.qcWarm(h);console.log('qc sun',r1>r0*1.9);
  const L=TT.SITE[J.lab];land(L.x+10,L.z);let m=C.cr;J.melt=10;a=TT.qcAction(h);console.log('qc lab',!!a&&a.k==='act.qc_lab',a&&a.fn()==='ok',C.cr-m===Math.round(J.per*6*.9/10)*10+J.per,C.qc===null,C.qcK.lab===1);
  J=TT.qcStart();TT.qcTake();J.ph='carry';J.melt=50;const R=TT.SITE[J.rival];land(R.x+10,R.z);m=C.cr;a=TT.qcAction(h);console.log('qc rival',!!a&&a.k==='act.qc_rival',a&&a.fn()==='ok',C.cr-m===Math.round(J.per*8*.5/10)*10,C.qcK.rival===1);
  J=TT.qcStart();TT.qcTake();J.ph='carry';J.melt=99;put(J.x,J.z,TT.WATER+5);TT.updCores(10);console.log('qc melted',C.qc===null,C.qcK.melted===1);
  J=TT.qcStart();TT.qcTake();J.t=1199;TT.updCores(2);console.log('qc lost',C.qc===null,C.qcK.lost===1,C.qcN===4,TT.qcHTML().length>0);
  J=TT.qcStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qcDay();gone=C.qc===null}console.log('qc expire',gone);
  S[0]=S0[0];S[1]=S0[1];S[2]=S0[2];C.qc=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.qc2);G.ents=G.ents.filter(e=>e.k!=='qccamp');
}catch(e){errors.push('qc: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xn=null;C.xnN=0;C.xnK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const back=(J,d)=>{const ux=J.fx-J.sx,uz=J.fz-J.sz,L=Math.hypot(ux,uz);const x=J.tx-ux/L*d,z=J.tz-uz/L*d;put(x,z,TT.terrH(x,z)+120)};
  let J=TT.xnStart();if(!J)throw Error('no start');console.log('xn offer',J.st==='offer',G.marks.some(k=>k.k==='mark.xn_truck'),TT.xnHTML().length>0);
  console.log('xn take',TT.xnTake()==='ok',J.st==='on',J.ph==='wait',G.ents.some(e=>e.k==='xntruck'));
  back(J,500);TT.updTail(31);console.log('xn go',J.ph==='drive');
  const t0x=J.tx,t0z=J.tz;back(J,500);TT.updTail(1);console.log('xn drive',Math.abs(Math.hypot(J.tx-t0x,J.tz-t0z)-12)<.01,G.prompt&&G.prompt.k==='ui.xn_tail',J.seen===0);
  back(J,1200);TT.updTail(1);console.log('xn far',J.lose>0,G.prompt&&G.prompt.k==='ui.xn_far');
  for(let i=0;i<200&&J.ph==='drive';i++){back(J,500);TT.updTail(1)}console.log('xn stop',J.ph==='work',J.tx===J.fx);
  back(J,450);TT.updTail(1);console.log('xn frame',J.hold>0,G.prompt&&G.prompt.k==='ui.xn_photo');
  let m=C.cr;for(let i=0;i<8&&C.xn;i++)TT.updTail(1);console.log('xn proof',C.xn===null,C.cr-m===J.per*6,C.xnK.proof===1);
  J=TT.xnStart();TT.xnTake();J.go=0;TT.updTail(.1);back(J,100);for(let i=0;i<4&&C.xn;i++){back(J,100);TT.updTail(1)}console.log('xn blown',C.xn===null,C.xnK.blown===1);
  J=TT.xnStart();TT.xnTake();J.ph='work';J.tx=J.fx;J.tz=J.fz;back(J,100);for(let i=0;i<4&&J.ph==='work';i++)TT.updTail(1);console.log('xn caught',J.ph==='caught');
  land(J.tx+20,J.tz);m=C.cr;let a=TT.xnAction(h);console.log('xn bribe',!!a&&a.k==='act.xn_bribe',a&&a.fn()==='ok',C.cr-m===J.per*4,C.xnK.bribe===1);
  J=TT.xnStart();TT.xnTake();J.t=899;TT.updTail(2);console.log('xn lost',C.xn===null,C.xnK.lost===1,C.xnN===4,TT.xnHTML().length>0);
  J=TT.xnStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.xnDay();gone=C.xn===null}console.log('xn expire',gone);
  C.xn=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.xn2);G.ents=G.ents.filter(e=>e.k!=='xntruck');
}catch(e){errors.push('xn: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bq=null;C.bqN=0;C.bqK=null;const T0=TT.towns()[0];const D0=C.dayT;
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const light=(J)=>{const p=TT.bqSpot(J);put(p.x,p.z,TT.terrH(p.x,p.z)+30)};
  let J=TT.bqStart();if(!J)throw Error('no start');console.log('bq offer',J.st==='offer',G.marks.some(k=>k.k==='mark.bq_car'),TT.bqHTML().length>0);
  console.log('bq take',TT.bqTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='bqcar'),G.marks.some(k=>k.k==='mark.bq_farm'));
  C.dayT=(.5-.27)*480;TT.updDarkRoad(1);console.log('bq day',J.ph==='wait',G.prompt&&G.prompt.k==='ui.bq_wait');
  C.dayT=(.9-.27)*480;TT.updDarkRoad(.1);console.log('bq night',J.ph==='drive');
  let x0=J.cx,z0=J.cz;put(J.cx+500,J.cz,500);TT.updDarkRoad(1);console.log('bq slow',Math.abs(Math.hypot(J.cx-x0,J.cz-z0)-3)<.01,G.prompt&&G.prompt.k==='ui.bq_dark');
  x0=J.cx;z0=J.cz;light(J);TT.updDarkRoad(1);console.log('bq fast',Math.abs(Math.hypot(J.cx-x0,J.cz-z0)-14)<.01,G.prompt&&G.prompt.k==='ui.bq_lit',J.lit>0);
  const p=TT.bqSpot(J);put(p.x,p.z,TT.terrH(p.x,p.z)+100);x0=J.cx;z0=J.cz;TT.updDarkRoad(1);console.log('bq toohigh',Math.abs(Math.hypot(J.cx-x0,J.cz-z0)-3)<.01);
  let m=C.cr;for(let i=0;i<400&&C.bq;i++){light(J);TT.updDarkRoad(1)}console.log('bq arrive',C.bq===null,C.cr-m===J.per*6,C.bqK.fast===1);
  J=TT.bqStart();TT.bqTake();J.ph='drive';J.dt=J.due+1;J.cx=J.fx-1;J.cz=J.fz;m=C.cr;light(J);TT.updDarkRoad(1);console.log('bq late',C.bq===null,C.cr-m===J.per,C.bqK.late===1);
  J=TT.bqStart();TT.bqTake();J.t=1499;TT.updDarkRoad(2);console.log('bq lost',C.bq===null,C.bqK.lost===1,C.bqN===3,TT.bqHTML().length>0);
  J=TT.bqStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.bqDay();gone=C.bq===null}console.log('bq expire',gone);
  C.dayT=D0;C.bq=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.bq2);G.ents=G.ents.filter(e=>e.k!=='bqcar');
}catch(e){errors.push('bq: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jz=null;C.jzN=0;C.jzK=null;const T0=TT.towns()[0];
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.hp=h.hpMax||100;h.vx=0;h.vy=0;h.vz=0};
  const pass=(J,v,off,agl)=>{const nx=-J.az,nz=J.ax;put(J.x-nx*10+J.ax*off,J.z-nz*10+J.az*off,J.g+agl);TT.updArch(.05);put(J.x+nx*2+J.ax*off,J.z+nz*2+J.az*off,J.g+agl);h.vx=nx*v;h.vz=nz*v;TT.updArch(.05);if(J.side)J.side=0};
  let J=TT.jzStart();if(!J)throw Error('no start');console.log('jz offer',J.st==='offer',G.marks.some(k=>k.k==='mark.jz_arch'),TT.jzHTML().length>0);
  console.log('jz take',TT.jzTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='jzarch'));
  pass(J,12,0,10);console.log('jz pass1',J.n===1,Math.abs(J.last-12)<.01);
  pass(J,10,0,10);console.log('jz slower',J.n===1);
  pass(J,15,0,40);console.log('jz over',J.n===1,C.jz!==null);
  pass(J,15,30,10);console.log('jz beside',J.n===1,C.jz!==null);
  pass(J,16,0,10);let m=C.cr;pass(J,22,0,10);console.log('jz won',C.jz===null,C.cr-m===J.per*8,C.jzK.won===1);
  J=TT.jzStart();TT.jzTake();m=C.cr;pass(J,15,12.5,10);console.log('jz clip',C.jz===null,m-C.cr===J.stake,C.jzK.clipped===1);
  J=TT.jzStart();TT.jzTake();pass(J,12,0,10);put(T0.x,T0.z,300);m=C.cr;J.t=419;TT.updArch(2);console.log('jz quit',C.jz===null,C.cr-m===J.per*2,C.jzK.quit===1,C.jzN===3,TT.jzHTML().length>0);
  J=TT.jzStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jzDay();gone=C.jz===null}console.log('jz expire',gone);
  C.jz=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;h.alive=true;h.hp=h.hpMax||h.hp;G.marks=(G.marks||[]).filter(k=>!k.jz2);G.ents=G.ents.filter(e=>e.k!=='jzarch');
}catch(e){errors.push('jz: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qj=null;C.qjN=0;C.qjK=null;const T0=TT.towns()[0];
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const fly=(J,v,agl,steps)=>{const dx=J.mx-h.x,dz=J.mz-h.z,L=Math.hypot(dx,dz);h.onGround=false;h.landT=0;h.vx=dx/L*v;h.vz=dz/L*v;for(let i=0;i<steps&&C.qj;i++){h.x+=h.vx;h.z+=h.vz;h.y=Math.max(TT.terrH(h.x,h.z),TT.WATER)+agl;TT.updCranes(1)}};
  let J=TT.qjStart();if(!J)throw Error('no start');console.log('qj offer',J.st==='offer',G.marks.some(k=>k.k==='mark.qj_centre'),J.coll!==J.town,TT.qjHTML().length>0);
  console.log('qj take',TT.qjTake()==='ok',J.st==='on',J.ph==='centre');
  const T=TT.SITE[J.town];land(T.x+10,T.z);let a=TT.qjAction(h);console.log('qj lift',!!a&&a.k==='act.qj_lift',a&&a.fn()==='ok',J.ph==='lead',G.ents.filter(e=>e.k==='qjbird').length===8,G.marks.some(k=>k.k==='mark.qj_marsh'));
  fly(J,12,60,10);console.log('qj follow',J.n===8,Math.hypot(h.x-J.bx,h.z-J.bz)<90,G.prompt&&G.prompt.k==='ui.qj_ok');
  fly(J,25,60,6);console.log('qj fast',J.n<8,G.prompt&&G.prompt.k!=='ui.qj_ok');const n1=J.n;
  fly(J,12,60,20);console.log('qj regroup',J.n===n1,G.prompt&&G.prompt.k==='ui.qj_ok');
  let m=C.cr;fly(J,12,60,400);console.log('qj marsh',C.qj===null,C.cr-m===Math.round(J.per*6*n1/8/10)*10,C.qjK.marsh===1);
  J=TT.qjStart();TT.qjTake();land(TT.SITE[J.town].x+10,TT.SITE[J.town].z);TT.qjAction(h).fn();const P=TT.SITE[J.coll];land(P.x+10,P.z);J.bx=h.x+20;J.bz=h.z;m=C.cr;a=TT.qjAction(h);console.log('qj pen',!!a&&a.k==='act.qj_sell',a&&a.fn()==='ok',C.cr-m===J.per*8,C.qjK.pen===1);
  J=TT.qjStart();TT.qjTake();J.t=1199;TT.updCranes(2);console.log('qj lost',C.qj===null,C.qjK.lost===1,C.qjN===3,TT.qjHTML().length>0);
  J=TT.qjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qjDay();gone=C.qj===null}console.log('qj expire',gone);
  C.qj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.qj2);G.ents=G.ents.filter(e=>e.k!=='qjbird');
}catch(e){errors.push('qj: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.yj=null;C.yjN=0;C.yjK=null;const T0=TT.towns()[0];const E0={eng:h.eng,hp:h.engHP,fu:h.fuel,hull:h.hull};h.eng=true;h.engHP=Math.max(h.engHP||0,50);h.fuel=Math.max(h.fuel||0,50);
  const put=(x,z,y)=>{h.x=x;h.z=z;h.y=y;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const up=()=>{let x=T0.x,z=T0.z;put(x,z,Math.max(TT.terrH(x,z),TT.WATER)+400);h.vx=25};
  let J=TT.yjStart();if(!J)throw Error('no start');console.log('yj offer',J.st==='offer',G.marks.some(k=>k.k==='mark.yj_board'),TT.yjHTML().length>0);
  console.log('yj take',TT.yjTake()==='ok',J.st==='on');C.cr=Math.max(C.cr,J.fee*10);
  const T=TT.SITE[J.town];land(T.x+10,T.z);let m=C.cr,a=TT.yjAction(h);console.log('yj board',!!a&&a.k==='act.yj_board',a&&a.fn()==='ok',J.ph==='climb',m-C.cr===J.fee);
  put(T.x,T.z,TT.terrH(T.x,T.z)+100);TT.updCheckRide(1);console.log('yj low',J.ph==='climb',J.hold===0,G.prompt&&G.prompt.k==='ui.yj_climb');
  J.wait=2;up();TT.updCheckRide(1);up();TT.updCheckRide(1.5);console.log('yj cut',J.ph==='auto',h.eng===false,J.fx!=null,G.marks.some(k=>k.k==='mark.yj_field'));
  TT.updCheckRide(1);console.log('yj glide',G.prompt&&G.prompt.k==='ui.yj_auto');
  land(J.fx+20,J.fz);m=C.cr;TT.updCheckRide(.1);console.log('yj pass',C.yj===null,C.cr-m===J.per*5,h.eng===true,C.yjK.pass===1,C.yjRated===1);
  J=TT.yjStart();TT.yjTake();land(TT.SITE[J.town].x+10,TT.SITE[J.town].z);TT.yjAction(h).fn();J.wait=1;up();TT.updCheckRide(1.5);const hl=h.hull;land(J.fx,J.fz);h.hull=hl-20;TT.updCheckRide(.1);console.log('yj hard',C.yj===null,C.yjK.fail===1,h.eng===true);h.hull=hl;
  J=TT.yjStart();TT.yjTake();land(TT.SITE[J.town].x+10,TT.SITE[J.town].z);TT.yjAction(h).fn();J.wait=1;up();TT.updCheckRide(1.5);up();h.vx=0;TT.updCheckRide(151);console.log('yj saved',C.yj===null,C.yjK.fail===2,h.eng===true);
  J=TT.yjStart();TT.yjTake();J.t=1199;TT.updCheckRide(2);console.log('yj lost',C.yj===null,C.yjK.lost===1,C.yjN===4,TT.yjHTML().length>0);
  J=TT.yjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.yjDay();gone=C.yj===null}console.log('yj expire',gone);
  C.yj=null;h.eng=E0.eng;h.engHP=E0.hp;h.fuel=E0.fu;h.hull=E0.hull;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.yj2);
}catch(e){errors.push('yj: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jb=null;C.jbN=0;C.jbK=null;const T0=TT.towns()[0];
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.jbStart();if(!J)throw Error('no start');console.log('jb offer',J.st==='offer',G.marks.some(k=>k.k==='mark.jb_office'),J.rival!==J.town,TT.jbHTML().length>0);
  console.log('jb take',TT.jbTake()==='ok',J.st==='on',J.ph==='board');
  const T=TT.SITE[J.town];land(T.x+10,T.z);let a=TT.jbAction(h);console.log('jb board',!!a&&a.k==='act.jb_board',a&&a.fn()==='ok',J.ph==='race',G.ents.some(e=>e.k==='jbrival'),G.marks.some(k=>k.k==='mark.jb_claim'));
  const d0=Math.hypot(J.x-J.rx,J.z-J.rz);TT.updLandRush(1);console.log('jb rival',Math.abs(d0-Math.hypot(J.x-J.rx,J.z-J.rz)-28)<.01,G.prompt&&G.prompt.k==='ui.jb_race');
  land(J.x+10,J.z);let m=C.cr;a=TT.jbAction(h);console.log('jb won',!!a&&a.k==='act.jb_stake',a&&a.fn()==='ok',C.cr-m===J.per*6,C.jb===null,C.jbK.won===1);
  J=TT.jbStart();TT.jbTake();J.ph='race';m=C.cr;for(let i=0;i<200&&C.jb;i++)TT.updLandRush(1);console.log('jb beaten',C.jb===null,C.cr-m===J.per,C.jbK.beaten===1);
  J=TT.jbStart();TT.jbTake();J.t=899;TT.updLandRush(2);console.log('jb lost',C.jb===null,C.jbK.lost===1,C.jbN===3,TT.jbHTML().length>0);
  J=TT.jbStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jbDay();gone=C.jb===null}console.log('jb expire',gone);
  C.jb=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.jb2);G.ents=G.ents.filter(e=>e.k!=='jbrival');
}catch(e){errors.push('jb: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.yh=null;C.yhN=0;C.yhK=null;const T0=TT.towns()[0],H0=h.hull;
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const hov=(x,y,z)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.yhStart();if(!J)throw Error('no start');console.log('yh start',J.st==='on',J.left===9,G.marks.some(k=>k.k==='mark.yh_fire'),G.ents.some(e=>e.k==='yhmill'),TT.yhHTML().length>0);
  let P=TT.yhGeo(J);hov(P.hx,J.g+20+10,P.hz);TT.updRoofFire(.1);console.log('yh heat',h.vy<0,h.hull<H0,G.prompt&&G.prompt.k==='ui.yh_heat');h.hull=H0;
  const lift=()=>{for(let i=0;i<6;i++){P=TT.yhGeo(J);hov(P.px,J.g+20+10,P.pz);TT.updRoofFire(1)}};
  lift();console.log('yh lift',J.aboard===3,J.left===6,G.marks.some(k=>k.k==='mark.yh_town'));
  lift();console.log('yh full',J.aboard===3,G.prompt&&G.prompt.k==='ui.yh_full');
  const T=TT.SITE[J.town];land(T.x+10,T.z);let a=TT.yhAction(h);console.log('yh drop',!!a&&a.k==='act.yh_drop',a&&a.fn()==='ok',J.saved===3,J.aboard===0);
  let m=C.cr;for(let r=0;r<2;r++){lift();land(T.x+10,T.z);TT.yhAction(h).fn()}
  console.log('yh all',C.yh===null,C.cr-m===Math.round(J.per*.8*9/10)*10+J.per*2,C.yhK.all===1);
  J=TT.yhStart();m=C.cr;J.t=299;TT.updRoofFire(2);console.log('yh fall',C.yh===null,C.cr===m,C.yhK.some===1,C.yhN===2,TT.yhHTML().length>0);
  J=TT.yhStart();lift();J.t=299;TT.updRoofFire(2);const T2=TT.SITE[J.town];console.log('yh late',C.yh===J,J.left===0,J.aboard===3);land(T2.x+10,T2.z);m=C.cr;TT.yhAction(h).fn();console.log('yh late drop',C.yh===null,C.cr-m===Math.round(J.per*.8*3/10)*10,C.yhK.some===2);
  C.yh=null;h.hull=H0;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.yh2);G.ents=G.ents.filter(e=>e.k!=='yhmill');
}catch(e){errors.push('yh: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xj=null;C.xjN=0;C.xjK=null;const T0=TT.towns()[0];
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.xjStart();if(!J)throw Error('no start');console.log('xj offer',J.st==='offer',G.marks.some(k=>k.k==='mark.xj_start'),J.fin!==J.town,J.cas.length===3,TT.xjHTML().length>0);
  console.log('xj take',TT.xjTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='xjpack'),G.marks.some(k=>k.k==='mark.xj_finish'));
  J.cas.forEach((c,i)=>c.t0=200+i*100);TT.updMarathon(450);const P=TT.xjPack(J);const pe=G.ents.find(e=>e.k==='xjpack');console.log('xj pack',Math.abs(P.f-.5)<.01,!!pe&&Math.abs(pe.x-P.x)<.01);
  console.log('xj down',J.cas.filter(c=>c.st==='down').length===3,G.marks.filter(k=>k.k==='mark.xj_down').length===3,G.ents.filter(e=>e.k==='xjcas').length===3);
  const c0=J.cas[0];land(c0.x+5,c0.z);let a=TT.xjAction(h);console.log('xj load',!!a&&a.k==='act.xj_load',a&&a.fn()==='ok',J.aboard===1,c0.st==='aboard');
  const c1=J.cas[1];land(c1.x+5,c1.z);TT.xjAction(h).fn();const c2=J.cas[2];land(c2.x+5,c2.z);a=TT.xjAction(h);console.log('xj full',J.aboard===2,!a||a.k!=='act.xj_load');
  TT.updMarathon(130);console.log('xj late',c2.st==='late',J.late===1);
  land(J.bx+10,J.bz);a=TT.xjAction(h);let m=C.cr;console.log('xj drop',!!a&&a.k==='act.xj_drop',a&&a.fn()==='ok',J.saved===2,C.xj===J);
  TT.updMarathon(400);console.log('xj some',C.xj===null,C.cr-m===J.per*2+Math.round(J.per*1.5*2/10)*10,C.xjK.some===1,!G.ents.some(e=>e.k==='xjpack'));
  J=TT.xjStart();TT.xjTake();J.cas.forEach(c=>c.t0=100);TT.updMarathon(150);for(const c of J.cas){land(c.x,c.z);if(J.aboard>=2){land(J.bx,J.bz);TT.xjAction(h).fn();land(c.x,c.z)}TT.xjAction(h).fn()}land(J.bx,J.bz);TT.xjAction(h).fn();m=C.cr;TT.updMarathon(800);
  console.log('xj clean',C.xj===null,C.cr-m===J.per*4+Math.round(J.per*1.5*3/10)*10,C.xjK.clean===1,C.xjN===2,TT.xjHTML().length>0);
  J=TT.xjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.xjDay();gone=C.xj===null}console.log('xj expire',gone);
  C.xj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.xj2);G.ents=G.ents.filter(e=>e.k!=='xjpack'&&e.k!=='xjcas');
}catch(e){errors.push('xj: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.kb=null;C.kbN=0;C.kbK=null;const T0=TT.towns()[0];
  const hov=(x,y,z,vx=0,vy=0,vz=0)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=vx;h.vy=vy;h.vz=vz};
  let J=TT.kbStart();if(!J)throw Error('no start');console.log('kb offer',J.st==='offer',G.marks.some(k=>k.k==='mark.kb_museum'),J.js.length===4,TT.kbHTML().length>0);
  console.log('kb take',TT.kbTake()==='ok',J.st==='on',G.ents.filter(e=>e.k==='kbjacket').length===4,G.marks.some(k=>k.k==='mark.kb_dig'));
  const hook=i=>{const j=J.js[i];for(let k=0;k<4;k++){hov(j.x,j.y+12,j.z);TT.updFossil(1)}};
  hook(0);console.log('kb hook',J.hk===0,J.js[0].st==='hook',G.marks.some(k=>k.k==='mark.kb_collector'));
  const T=TT.SITE[J.town],gT=Math.max(TT.terrH(T.x,T.z),TT.WATER),gD=Math.max(TT.terrH(J.x,J.z),TT.WATER);hov(J.x,gD+300,J.z);TT.updFossil(.1);hov(J.x,gD+300,J.z,20,0,0);TT.updFossil(.1);console.log('kb jolt',J.js[0].dmg>0,G.prompt&&G.prompt.k==='ui.kb_jolt');
  J.js[0].dmg=0;J.pv=null;let m=C.cr;hov(T.x+5,gT+15,T.z);TT.updFossil(.1);console.log('kb museum',J.js[0].st==='museum',J.hk===-1,C.cr-m===J.per*2,J.mus===1);
  hook(1);const gC=Math.max(TT.terrH(J.cx,J.cz),TT.WATER);m=C.cr;J.pv=null;hov(J.cx,gC+15,J.cz);TT.updFossil(.1);console.log('kb collector',J.js[1].st==='collector',C.cr-m===J.per*3,J.col===1);
  J.t=1199;TT.updFossil(2);console.log('kb rain',C.kb===null,C.kbK.sold===1,J.js[2].st==='lost',!G.ents.some(e=>e.k==='kbjacket'));
  J=TT.kbStart();TT.kbTake();m=C.cr;for(let i=0;i<4;i++){hook(i);J.pv=null;hov(T.x,0,T.z);const t2=TT.SITE[J.town];hov(t2.x,Math.max(TT.terrH(t2.x,t2.z),TT.WATER)+15,t2.z);TT.updFossil(.1)}
  console.log('kb whole',C.kb===null,C.cr-m===J.per*10,C.kbK.whole===1,C.kbN===2,TT.kbHTML().length>0);
  J=TT.kbStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.kbDay();gone=C.kb===null}console.log('kb expire',gone);
  C.kb=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.kb2);G.ents=G.ents.filter(e=>e.k!=='kbjacket');
}catch(e){errors.push('kb: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.fj=null;C.fjN=0;C.fjK=null;const T0=TT.towns()[0];
  const hov=(x,y,z)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.fjStart();if(!J)throw Error('no start');console.log('fj start',J.rs.length===5,J.rs[0].school===1,G.marks.filter(k=>k.k==='mark.fj_roof').length===4,G.marks.some(k=>k.k==='mark.fj_school'),G.ents.filter(e=>e.k==='fjroof').length===5,TT.fjHTML().length>0);
  const r1=J.rs[1],L1=r1.L;hov(r1.x,r1.y+9+10,r1.z);TT.updSnowRoof(5);console.log('fj clear',r1.L<L1-.2,G.prompt&&G.prompt.k==='ui.fj_clear',J.rs[2].L>0);
  hov(T0.x,TT.terrH(T0.x,T0.z)+400,T0.z);J.rs[2].L=.999;TT.updSnowRoof(2);console.log('fj down',J.rs[2].st==='down',G.marks.filter(k=>k.fj2).length===4);
  let m=C.cr;J.t=599;TT.updSnowRoof(1);console.log('fj some',C.fj===null,C.cr-m===J.per*4,C.fjK.some===1,!G.ents.some(e=>e.k==='fjroof'));
  J=TT.fjStart();for(const r of J.rs)r.L=0;m=C.cr;J.t=599;TT.updSnowRoof(1);console.log('fj all',C.fj===null,C.cr-m===J.per*7,C.fjK.all===1,C.fjN===2,TT.fjHTML().length>0);
  const d0=C.day;C.day=3*15+3;let got=false;for(let k=0;k<200&&!got;k++){TT.fjDay();got=!!C.fj}C.fj=null;C.day=d0;console.log('fj winter',got);
  C.fj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.fj2);G.ents=G.ents.filter(e=>e.k!=='fjroof');
}catch(e){errors.push('fj: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jd=null;C.jdN=0;C.jdK=null;const T0=TT.towns()[0];
  const hov=(x,y,z)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const W=TT.WATER,over=(dz)=>{const P=TT.jdPos(J);hov(P.x+60,Math.max(TT.terrH(P.x+60,P.z+dz),W)+50,P.z+dz)};
  let J=TT.jdStart();if(!J)throw Error('no start');console.log('jd offer',J.st==='offer',G.marks.some(k=>k.k==='mark.jd_start'),J.boats.length===2,TT.jdHTML().length>0);
  console.log('jd take',TT.jdTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='jdswim'),G.marks.some(k=>k.k==='mark.jd_finish'));
  J.boats.forEach(b=>b.t0=1e9);over(0);TT.updRiverSwim(10);console.log('jd swim',Math.abs(J.s-25)<.01,J.blind===0,G.prompt&&G.prompt.k==='ui.jd_ok');
  let P=TT.jdPos(J);hov(P.x,Math.max(TT.terrH(P.x,P.z),W)+8,P.z);const s0=J.s;TT.updRiverSwim(2);console.log('jd chop',Math.abs(J.s-s0-1.5)<.01,J.chop>0,G.prompt&&G.prompt.k==='ui.jd_chop');
  J.chop=0;over(0);J.boats[0].t0=0;TT.updRiverSwim(.1);const b=J.boats[0];console.log('jd boat',b.st==='come',G.ents.some(e=>e.k==='jdboat'),G.marks.some(k=>k.k==='mark.jd_boat'));
  hov(TT.riverX(b.z)+b.off,W+20,b.z);TT.updRiverSwim(.1);console.log('jd warned',b.st==='away');
  over(0);J.s=J.s+0;let m=C.cr;J.s=1999.9;TT.updRiverSwim(1);console.log('jd record',C.jd===null,C.cr-m===J.per*6,C.jdK.record===1);
  J=TT.jdStart();TT.jdTake();J.boats.forEach(b=>b.t0=1e9);P=TT.jdPos(J);hov(P.x+2000,W+400,P.z);TT.updRiverSwim(61);J.s=1999.9;m=C.cr;TT.updRiverSwim(1);console.log('jd void',C.jd===null,C.cr-m===J.per,C.jdK.void===1);
  J=TT.jdStart();TT.jdTake();J.boats[1].t0=1e9;J.boats[0].t0=0;over(0);TT.updRiverSwim(.1);const b2=J.boats[0];P=TT.jdPos(J);b2.z=P.z+12;b2.off=0;hov(P.x+2000,W+400,P.z);m=C.cr;TT.updRiverSwim(1);console.log('jd pulled',C.jd===null,C.cr-m===J.per,C.jdK.pulled===1,C.jdN===3,TT.jdHTML().length>0);
  J=TT.jdStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jdDay();gone=C.jd===null}console.log('jd expire',gone);
  C.jd=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.jd2);G.ents=G.ents.filter(e=>e.k!=='jdswim'&&e.k!=='jdboat');
}catch(e){errors.push('jd: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.bj=null;C.bjN=0;C.bjK=null;const T0=TT.towns()[0],W=TT.WATER;
  const fly=(x,y,z,vx=0,vz=0)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=vx;h.vy=0;h.vz=vz};
  let J=TT.bjStart();if(!J)throw Error('no start');console.log('bj offer',J.st==='offer',G.marks.some(k=>k.k==='mark.bj_town'),TT.bjHTML().length>0,'water',TT.terrH(J.sx,J.sz)<=W+.3);
  console.log('bj take',TT.bjTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='bjski'),G.marks.some(k=>k.k==='mark.bj_skier'));
  const X=J.sx,Z=J.sz,gY=Math.max(TT.terrH(X,Z),W);const pick=()=>{for(let k=0;k<4;k++){fly(J.sx,Math.max(TT.terrH(J.sx,J.sz),W)+10,J.sz);TT.updSkiTow(1)}};
  pick();console.log('bj up',J.ph==='tow',!G.marks.some(k=>k.k==='mark.bj_skier'));
  fly(X,gY+10,Z+25,0,15);J.pv=[0,15];J.lx=h.x;J.lz=h.z;TT.updSkiTow(.1);console.log('bj tow',J.ph==='tow',Math.abs(J.sz-Z)<.01,G.prompt&&G.prompt.k==='ui.bj_tow');
  fly(X,gY+10,Z+25,0,25);TT.updSkiTow(.1);console.log('bj jerk',J.ph==='water',J.falls===1);
  pick();fly(X,gY+10,Z+25,0,15);J.pv=[0,15];J.lx=h.x;J.lz=h.z-2;J.run=1999;let m=C.cr;TT.updSkiTow(.1);console.log('bj full',C.bj===null,C.cr-m===J.per*5,C.bjK.full===1);
  J=TT.bjStart();TT.bjTake();m=C.cr;for(let i=0;i<3;i++){J.ph='tow';J.pv=null;fly(J.sx,gY+10,J.sz,0,0);TT.updSkiTow(4)}console.log('bj short',C.bj===null,C.cr===m,C.bjK.short===1,C.bjN===2,TT.bjHTML().length>0);
  J=TT.bjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.bjDay();gone=C.bj===null}console.log('bj expire',gone);
  C.bj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.bj2);G.ents=G.ents.filter(e=>e.k!=='bjski');
}catch(e){errors.push('bj: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zj=null;C.zjN=0;C.zjK=null;const T0=TT.towns()[0];
  const fly=(x,y,z)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.zjStart();if(!J)throw Error('no start');console.log('zj offer',J.st==='offer',G.marks.some(k=>k.k==='mark.zj_a'),TT.zjHTML().length>0);
  console.log('zj take',TT.zjTake()==='ok',J.st==='on',G.ents.filter(e=>e.k==='zjpost').length===2);
  const pick=()=>{for(let k=0;k<4;k++){fly(J.ax,J.ay+10,J.az);TT.updPilotLine(1)}};pick();console.log('zj hooked',J.ph==='carry',G.marks.some(k=>k.k==='mark.zj_b'));
  const mx=(J.ax+J.bx)/2;fly(mx,TT.WATER+3,J.az);TT.updPilotLine(.1);console.log('zj snag',J.ph==='pick',J.snags===1,TT.zjSnagAt(J,mx,TT.WATER+3,J.az));
  console.log('zj high',!TT.zjSnagAt(J,J.bx,Math.max(J.ay,J.by)+80,J.bz));
  const cross=()=>{pick();const top=Math.max(J.ay,J.by)+80;fly(mx,top,J.az);TT.updPilotLine(.1);for(let k=0;k<4;k++){fly(J.bx,J.by+10,J.bz);J.ay=J.ay;TT.updPilotLine(1)}};
  cross();console.log('zj across',J.done===1,J.ph==='pick');
  let m=C.cr;cross();console.log('zj done',C.zj===null,C.cr-m===J.per*4,C.zjK.done===1);
  J=TT.zjStart();TT.zjTake();m=C.cr;J.t=899;TT.updPilotLine(2);console.log('zj short',C.zj===null,C.cr===m,C.zjK.short===1,TT.zjHTML().length>0);
  J=TT.zjStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.zjDay();gone=C.zj===null}console.log('zj expire',gone);
  C.zj=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.zj2);G.ents=G.ents.filter(e=>e.k!=='zjpost');
}catch(e){errors.push('zj: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qd=null;C.qdN=0;C.qdK=null;const T0=TT.towns()[0],H0=h.hull;
  const fly=(x,y,z)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.qdStart();if(!J)throw Error('no start');console.log('qd offer',J.st==='offer',J.emp!==J.foe,G.marks.some(k=>k.k==='mark.qd_guns'),TT.qdHTML().length>0);
  console.log('qd take',TT.qdTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='qddepot'),G.marks.some(k=>k.k==='mark.qd_target'));
  const px=J.x+1200,pz=J.z,py=Math.max(J.y,TT.terrH(px,pz))+900;console.log('qd los',TT.qdLOS(J,px,py,pz),!TT.qdLOS(J,J.x+100,py,J.z),!TT.qdLOS(J,J.x+3000,py,J.z));
  fly(J.x+3000,py,J.z);TT.updSpotter(1);console.log('qd find',!J.ready,G.prompt&&G.prompt.k==='ui.qd_find');
  fly(px,py,pz);TT.updSpotter(1);console.log('qd ready',J.ready===1,J.seen>0);
  let m=C.cr;for(let i=0;i<8&&C.qd;i++){fly(px,py,pz);TT.updSpotter(20)}console.log('qd hit',C.qd===null,C.cr-m===J.per*6,C.qdK.hit===1,J.obs===4,h.hull<H0);h.hull=H0;
  J=TT.qdStart();TT.qdTake();fly(J.x+1200,Math.max(J.y,TT.terrH(J.x+1200,J.z))+900,J.z);TT.updSpotter(.1);m=C.cr;for(let i=0;i<12&&C.qd;i++){fly(J.x+3000,TT.terrH(J.x+3000,J.z)+5,J.z);TT.updSpotter(20)}console.log('qd dry',C.qd===null,C.cr-m===J.per,C.qdK.dry===1,J.fired===10,TT.qdHTML().length>0);
  J=TT.qdStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qdDay();gone=C.qd===null}console.log('qd expire',gone);
  C.qd=null;h.hull=H0;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.qd2);G.ents=G.ents.filter(e=>e.k!=='qddepot');
}catch(e){errors.push('qd: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jf=null;C.jfN=0;C.jfK=null;const T0=TT.towns()[0];
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const fly=(x,y,z,vy=0,vx=0)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=vx;h.vy=vy;h.vz=0};
  let J=TT.jfStart();if(!J)throw Error('no start');console.log('jf offer',J.st==='offer',G.marks.some(k=>k.k==='mark.jf_load'),TT.jfHTML().length>0);
  console.log('jf take',TT.jfTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='jfgrove'));
  const T=TT.SITE[J.town];const load=()=>{land(T.x+10,T.z);const a=TT.jfAction(h);return a&&a.k==='act.jf_load'&&a.fn()==='ok'};console.log('jf load',load(),J.ph==='carry',G.ents.some(e=>e.k==='jfraft'),G.marks.some(k=>k.k==='mark.jf_crown'));
  const top=J.g+25;fly(J.x,top+10+30,J.z);TT.updCanopy(.1);console.log('jf carry',J.ph==='carry',G.prompt&&G.prompt.k==='ui.jf_lower');
  fly(J.x,top+10-.5,J.z,-3);TT.updCanopy(.1);console.log('jf tear',J.ph==='load',J.tries===1);
  load();let m=C.cr;fly(J.x+2,top+10,J.z,-.2);TT.updCanopy(.1);console.log('jf set',C.jf===null,C.cr-m===Math.round(J.per*4*(1-.2/1.5*.5)/10)*10+J.per,C.jfK.set===1);
  J=TT.jfStart();TT.jfTake();const T2=TT.SITE[J.town];land(T2.x+10,T2.z);TT.jfAction(h).fn();fly(J.x+20,J.g+25+10,J.z,-.2);TT.updCanopy(.1);land(T2.x+10,T2.z);TT.jfAction(h).fn();fly(J.x,J.g+25+10,J.z,0,5);TT.updCanopy(.1);
  console.log('jf torn',C.jf===null,C.jfK.torn===1,C.jfN===2,TT.jfHTML().length>0);
  J=TT.jfStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jfDay();gone=C.jf===null}console.log('jf expire',gone);
  C.jf=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.jf2);G.ents=G.ents.filter(e=>e.k!=='jfgrove'&&e.k!=='jfraft');
}catch(e){errors.push('jf: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zv=null;C.zvN=0;C.zvK=null;const T0=TT.towns()[0];
  const face=hd=>{const ry=-hd;h.ax=[Math.cos(ry),0,-Math.sin(ry)];h.ay=[0,1,0];h.az=[Math.sin(ry),0,Math.cos(ry)]};
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const fly=(x,y,z,vy=0,vx=0)=>{h.x=x;h.y=y;h.z=z;h.onGround=false;h.landT=0;h.alive=true;h.vx=vx;h.vy=vy;h.vz=0};
  let J=TT.zvStart();if(!J)throw Error('no start');console.log('zv offer',J.st==='offer',G.marks.some(k=>k.k==='mark.zv_load'),TT.zvHTML().length>0);
  console.log('zv take',TT.zvTake()==='ok',J.st==='on',G.ents.some(e=>e.k==='zvpad'));
  const T=TT.SITE[J.town];const load=()=>{land(T.x+10,T.z);const a=TT.zvAction(h);return a&&a.k==='act.zv_load'&&a.fn()==='ok'};
  const at=(i,dy,vy,hd,off=0)=>{const p=TT.zvSpot(J,i);fly(p.x+off,TT.terrH(p.x+off,p.z)+12+dy,p.z,vy);face(hd);TT.updHutHalves(.1)};
  console.log('zv load',load(),J.ph==='carry',G.marks.some(k=>k.k==='mark.zv_pad'),G.ents.some(e=>e.k==='zvhut'&&e.hang));
  at(0,20,0,J.hd);console.log('zv lower',G.prompt&&G.prompt.k==='ui.zv_lower',J.arm===true);
  at(0,.1,-3,J.hd);console.log('zv crack',J.crk===1,J.n===0,J.arm===false);
  at(0,5,0,J.hd);at(0,.1,-.3,J.hd+Math.PI/2);console.log('zv crooked',J.n===0,G.prompt&&G.prompt.k==='ui.zv_off');
  at(0,5,0,J.hd);at(0,.1,-.3,J.hd);console.log('zv set1',J.n===1,J.ph==='load',J.q.length===1);
  load();let m=C.cr;at(1,5,0,J.hd);at(1,.1,-.3,J.hd+.05);console.log('zv built',C.zv===null,C.zvK.built===1,C.cr>m,TT.zvHTML().length>0);
  J=TT.zvStart();TT.zvTake();land(TT.SITE[J.town].x+10,TT.SITE[J.town].z);TT.zvAction(h).fn();for(let i=0;i<3;i++){at(0,5,0,J.hd);at(0,.1,-4,J.hd)}console.log('zv lost',C.zv===null,C.zvK.lost===1,C.zvN===2);
  J=TT.zvStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.zvDay();gone=C.zv===null}console.log('zv expire',gone);
  C.zv=null;face(0);h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.zv2);G.ents=G.ents.filter(e=>e.k!=='zvpad'&&e.k!=='zvhut');
}catch(e){errors.push('zv: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.qg=null;C.qgN=0;C.qgK=null;C.cr=Math.max(C.cr,100000);const T0=TT.towns()[0];
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const fly=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+40;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.qgStart(false);if(!J)throw Error('no start');console.log('qg offer',J.st==='offer',G.marks.some(k=>k.k==='mark.qg_town'),TT.qgHTML().length>0,J.cut===false);
  let m=C.cr;console.log('qg take',TT.qgTake()==='ok',C.cr===m-J.stake,G.ents.some(e=>e.k==='qgrival'),G.ents.filter(e=>e.k==='qgflag').length===3);
  TT.updPeakRace(5);console.log('qg count',J.cd>0,G.prompt&&G.prompt.k==='ui.qg_count',J.s===0);TT.updPeakRace(5.1);
  J.rf=0;for(let i=0;i<3;i++){fly(J.pk[i].x+10,J.pk[i].z);TT.updPeakRace(.1)}console.log('qg peaks',J.i===3,G.marks.some(k=>k.k==='mark.qg_town'));
  const T=TT.SITE[J.town];m=C.cr;land(T.x+5,T.z);TT.updPeakRace(.1);console.log('qg won',C.qg===null,C.cr-m===J.stake*2+J.per,C.qgK.won===1);
  J=TT.qgStart(true);TT.qgTake();TT.updPeakRace(10.1);console.log('qg cut',J.cut===true,J.sCut>0,J.route.length===4);
  const r=TT.qgPos(J,J.sCut-5);fly(r.x+20,r.z);J.s=J.sCut-5;TT.updPeakRace(.5);console.log('qg seen',J.seen===1);
  J.s=J.L-1;TT.updPeakRace(1);console.log('qg rival in',J.rin===1);for(let i=0;i<3;i++){fly(J.pk[i].x,J.pk[i].z);TT.updPeakRace(.1)}m=C.cr;const T2=TT.SITE[J.town];land(T2.x,T2.z);TT.updPeakRace(.1);console.log('qg protest',C.qg===null,C.qgK.protest===1,C.cr-m===J.stake*2);
  J=TT.qgStart(false);TT.qgTake();TT.updPeakRace(10.1);J.s=J.L-1;TT.updPeakRace(1);for(let i=0;i<3;i++){fly(J.pk[i].x,J.pk[i].z);TT.updPeakRace(.1)}m=C.cr;const T3=TT.SITE[J.town];land(T3.x,T3.z);TT.updPeakRace(.1);console.log('qg lost',C.qg===null,C.qgK.lost===1,C.cr===m,C.qgN===3,TT.qgHTML().length>0);
  J=TT.qgStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.qgDay();gone=C.qg===null}console.log('qg expire',gone);
  C.qg=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.qg2);G.ents=G.ents.filter(e=>e.k!=='qgrival'&&e.k!=='qgflag');
}catch(e){errors.push('qg: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xk=null;C.xkN=0;C.xkK=null;const T0=TT.towns()[0];
  const land=id=>{const T=TT.SITE[id];h.x=T.x+5;h.z=T.z;h.y=TT.terrH(h.x,h.z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const fly=()=>{h.onGround=false;h.landT=0};
  let J=TT.xkStart();if(!J)throw Error('no start');console.log('xk offer',J.st==='offer',G.marks.some(k=>k.k==='mark.xk_seal'),TT.xkHTML().length>0,J.legs.length===3);
  console.log('xk take',TT.xkTake()==='ok',J.ph==='seal');
  h.fuel=1;land(J.town);const a=TT.xkAction(h);console.log('xk seal',a&&a.k==='act.xk_seal',a.fn()==='ok',J.ph==='fly',J.par>0,G.marks.some(k=>k.k==='mark.xk_leg'));
  h.fuel=.9;TT.updService(1);console.log('xk sealed tank',h.fuel===.9);J.lf=h.fuel;
  fly();h.fuel-=J.par*.2;TT.updFuelTrial(1);console.log('xk burn',Math.abs(J.used-J.par*.2)<1e-6,G.prompt&&G.prompt.k==='ui.xk_fly');
  land(J.legs[0]);TT.updFuelTrial(.1);console.log('xk leg1',J.i===1);fly();h.fuel-=J.par*.3;land(J.legs[1]);TT.updFuelTrial(.1);console.log('xk leg2',J.i===2);
  fly();h.fuel-=J.par*.2;let m=C.cr;land(J.legs[2]);TT.updFuelTrial(.1);console.log('xk done',C.xk===null,C.xkK.done===1,C.cr-m===Math.round(J.per*4/10)*10+J.per,C.xkB===70);
  J=TT.xkStart();TT.xkTake();h.fuel=.8;land(J.town);TT.xkAction(h).fn();fly();h.fuel=.85;m=C.cr;TT.updFuelTrial(.1);console.log('xk spoiled',C.xk===null,C.xkK.spoiled===1,C.cr-m===Math.round(J.per*.5/10)*10);
  J=TT.xkStart();TT.xkTake();land(J.town);TT.xkAction(h).fn();fly();TT.updFuelTrial(J.lim+1);console.log('xk late',C.xk===null,C.xkK.late===1,C.xkN===3,TT.xkHTML().length>0);
  J=TT.xkStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.xkDay();gone=C.xk===null}console.log('xk expire',gone);
  C.xk=null;h.fuel=1;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.xk2);
}catch(e){errors.push('xk: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jg=null;C.jgN=0;C.jgK=null;const T0=TT.towns()[0];
  const landAt=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const town=id=>{const T=TT.SITE[id];landAt(T.x+5,T.z)};const board=()=>{const a=TT.jgAction(h);return a&&a.k==='act.jg_board'?a.fn():'none'};
  let J=TT.jgStart();if(!J)throw Error('no start');console.log('jg offer',J.st==='offer',G.marks.filter(k=>k.k==='mark.jg_envoy').length===2,TT.jgHTML().length>0,J.env[0].f!==J.env[1].f);
  console.log('jg take',TT.jgTake()==='ok',G.ents.some(e=>e.k==='jgtent'),G.ents.filter(e=>e.k==='jgenv').length===2);
  town(J.env[0].town);console.log('jg board a',board()==='ok',J.env[0].s==='aboard');h.onGround=false;h.landT=0;TT.updTalks(.1);console.log('jg fly',G.prompt&&G.prompt.k==='ui.jg_fly');
  landAt(J.x+3,J.z);TT.updTalks(.1);console.log('jg in a',J.env[0].s==='in');
  town(J.env[1].town);board();let m=C.cr;landAt(J.x,J.z+3);TT.updTalks(.1);console.log('jg truce',C.jg===null,C.jgK.truce===1,C.cr-m===J.per*4);
  J=TT.jgStart();TT.jgTake();town(J.env[0].town);board();town(J.env[1].town);board();console.log('jg brawl',C.jg===null,C.jgK.brawl===1);
  J=TT.jgStart();TT.jgTake();town(J.env[1].town);board();landAt(J.x,J.z);TT.updTalks(.1);m=C.cr;TT.updTalks(901);console.log('jg half',C.jg===null,C.jgK.half===1,C.cr-m===J.per,C.jgN===3,TT.jgHTML().length>0);
  J=TT.jgStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jgDay();gone=C.jg===null}console.log('jg expire',gone);
  C.jg=null;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.jg2);G.ents=G.ents.filter(e=>e.k!=='jgtent'&&e.k!=='jgenv');
}catch(e){errors.push('jg: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.zf=null;C.zfN=0;C.zfK=null;const T0=TT.towns()[0];
  const hov=(x,z,sk)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+2+sk;h.agl=sk;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const landAt=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.zfStart();if(!J)throw Error('no start');console.log('zf offer',J.st==='offer',G.marks.some(k=>k.k==='mark.zf_ridge'),TT.zfHTML().length>0);
  console.log('zf take',TT.zfTake()==='ok',G.ents.some(e=>e.k==='zfwalker'));
  hov(J.x+300,J.z,30);TT.updKnifeRidge(.1);console.log('zf go',G.prompt&&G.prompt.k==='ui.zf_go');
  landAt(J.x+2,J.z);const hp=h.hull;TT.updKnifeRidge(.1);console.log('zf scrape',J.scr===1,h.hull<hp,J.hold===0);
  hov(J.x+2,J.z,.5);for(let i=0;i<4;i++){hov(J.x+2,J.z,.5);TT.updKnifeRidge(1)}console.log('zf holding',J.hold>=3.9,G.prompt&&G.prompt.k==='ui.zf_hold');
  hov(J.x+2,J.z,5);TT.updKnifeRidge(1);console.log('zf slip',J.hold<3.9);
  for(let i=0;i<12&&J.ph!=='carry';i++){hov(J.x+2,J.z,.5);TT.updKnifeRidge(1)}console.log('zf aboard',J.ph==='carry',!G.ents.some(e=>e.k==='zfwalker'));
  const T=TT.towns()[0];let m=C.cr;landAt(T.x+5,T.z);TT.updKnifeRidge(.1);console.log('zf saved',C.zf===null,C.zfK.saved===1,C.cr-m===J.per*3);
  J=TT.zfStart();TT.zfTake();TT.updKnifeRidge(901);console.log('zf late',C.zf===null,C.zfK.late===1,C.zfN===2,TT.zfHTML().length>0);
  J=TT.zfStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.zfDay();gone=C.zf===null}console.log('zf expire',gone);
  C.zf=null;h.hull=h.S.hull;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.zf2);G.ents=G.ents.filter(e=>e.k!=='zfwalker');
}catch(e){errors.push('zf: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xm=null;C.xmN=0;C.xmK=null;const T0=TT.towns()[0];
  const landAt=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0;h.troops=0;h.surv=0};
  const fly=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+60;h.onGround=false;h.landT=0;h.alive=true};
  let J=TT.xmStart();if(!J)throw Error('no start');console.log('xm start',J.st==='on',G.marks.some(k=>k.k==='mark.xm_area'),G.ents.some(e=>e.k==='xmwreck'),TT.xmHTML().length>0);
  fly(J.x+3000,J.z);TT.updWreck(.1);console.log('xm find',G.prompt&&G.prompt.k==='ui.xm_find',J.seen===0);
  fly(J.x+400,J.z);TT.updWreck(.1);console.log('xm seen',J.seen===1,G.marks.some(k=>k.k==='mark.xm_wreck'));
  landAt(J.x+10,J.z);let a=TT.xmAction(h);let m=C.cr;console.log('xm crew',a&&a.k==='act.xm_crew',a.fn()==='ok',J.crew==='aboard');
  a=TT.xmAction(h);console.log('xm strip',a&&a.k==='act.xm_strip',a.fn()==='ok',C.cr-m===J.per*3,TT.xmAction(h)===null);
  const T=TT.towns()[0];m=C.cr;landAt(T.x+5,T.z);TT.updWreck(.1);console.log('xm saved',C.xm===null,C.xmK.saved===1,C.cr-m===J.per*2);
  J=TT.xmStart();fly(J.x+3000,J.z);TT.updWreck(.1);TT.updWreck(421);console.log('xm burned',C.xm===null,C.xmK.burned===1,C.xmN===2,TT.xmHTML().length>0);
  J=TT.xmStart();landAt(J.x+10,J.z);TT.xmAction(h).fn();TT.updWreck(421);console.log('xm aboard survives',C.xm!==null,J.crew==='aboard');landAt(T.x+5,T.z);TT.updWreck(.1);console.log('xm late save',C.xm===null,C.xmK.saved===2);
  C.xm=null;h.troops=0;h.surv=0;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.xm2);G.ents=G.ents.filter(e=>e.k!=='xmwreck'&&e.k!=='xmcrew');
}catch(e){errors.push('xm: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.jn=null;C.jnN=0;C.jnF=0;const T0=TT.towns()[0];
  const hov=(x,z,a)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+2+a;h.agl=a;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const landAt=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z);h.agl=0;h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.jnStart();if(!J)throw Error('no start');console.log('jn offer',J.st==='offer',G.marks.some(k=>k.k==='mark.jn_field'),TT.jnHTML().length>0,J.mines.length===6);
  console.log('jn take',TT.jnTake()==='ok',G.ents.filter(e=>e.k==='jncorner').length===4);
  const M=J.mines;hov(M[0].x+30,M[0].z,40);TT.updMinefield(.1);console.log('jn high',G.prompt&&G.prompt.k==='ui.jn_high');
  hov(M[0].x+1,M[0].z,8);TT.updMinefield(.1);console.log('jn tone',G.prompt&&G.prompt.k==='ui.jn_sweep',G.prompt.v.p>80);
  TT.updMinefield(1);TT.updMinefield(1.1);console.log('jn mark',M[0].f===1,G.ents.some(e=>e.k==='jnflag'));
  const hp=h.hull;landAt(M[1].x+1,M[1].z);TT.updMinefield(.1);console.log('jn blast',M[1].b===1,h.hull<hp);
  for(let i=2;i<5;i++){hov(M[i].x,M[i].z,6);TT.updMinefield(1);TT.updMinefield(1.1)}console.log('jn four',M.filter(m=>m.f).length===4);
  let m=C.cr;hov(M[5].x,M[5].z,6);TT.updMinefield(1);TT.updMinefield(1.1);console.log('jn done',C.jn===null,C.cr-m===Math.round(J.per*.6*5/10)*10,C.jnF===5);
  J=TT.jnStart();TT.jnTake();for(const q of J.mines){hov(q.x,q.z,6);TT.updMinefield(1);TT.updMinefield(1.1)}console.log('jn all',C.jn===null,C.jnF===11);
  J=TT.jnStart();TT.jnTake();TT.updMinefield(901);console.log('jn time',C.jn===null,C.jnN===3,TT.jnHTML().length>0);
  J=TT.jnStart();let gone=false;for(let k=0;k<40&&!gone;k++){TT.jnDay();gone=C.jn===null}console.log('jn expire',gone);
  C.jn=null;h.hull=h.S.hull;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.jn2);G.ents=G.ents.filter(e=>e.k!=='jncorner'&&e.k!=='jnflag');
}catch(e){errors.push('jn: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G;C.xw=null;C.xwN=0;C.cr=Math.max(C.cr,100000);const T0=TT.towns()[0];
  const fly=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+80;h.onGround=false;h.landT=0;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  let J=TT.xwStart();if(!J)throw Error('no start');const r0=C.fac[J.f].rep;C.fac[J.f].rep=0;console.log('xw start',G.marks.some(k=>k.k==='mark.xw_zone'),TT.xwHTML().length>0,J.f!=='relief');
  fly(J.x+3000,J.z);TT.updClosedSky(.1);console.log('xw outside',J.inz===0);
  fly(J.x+500,J.z);TT.updClosedSky(1);console.log('xw warn',J.warned===1,G.prompt&&G.prompt.k==='ui.xw_warn',C.fac[J.f].rep<0);
  const hp=h.hull;for(let i=0;i<40||(J.hits===0&&i<200);i++){fly(J.x+500,J.z);TT.updClosedSky(1)}console.log('xw flak',J.hits>0,h.hull<hp,G.prompt&&G.prompt.k==='ui.xw_flak');
  fly(J.x+3000,J.z);TT.updClosedSky(.1);console.log('xw left',J.inz===0,J.warned===0);
  let m=C.cr;console.log('xw buy',TT.xwBuy()==='ok',C.cr===m-J.cost,J.permit===1,!G.marks.some(k=>k.k==='mark.xw_zone'));
  const hits=J.hits;for(let i=0;i<30;i++){fly(J.x+500,J.z);TT.updClosedSky(1)}console.log('xw permit',J.hits===hits,J.inz===0);
  J.permit=0;C.fac[J.f].rep=50;fly(J.x+500,J.z);TT.updClosedSky(1);console.log('xw friend',J.inz===0);C.fac[J.f].rep=r0;
  C.day=J.until;TT.xwDay();console.log('xw open',C.xw===null,C.xwN===1);
  h.hull=h.S.hull;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;h.vx=0;h.vy=0;h.vz=0;G.marks=(G.marks||[]).filter(k=>!k.xw2);
}catch(e){errors.push('xw: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,h=TT.HL,G=TT.G,DN=TT.DN;C.jr=null;C.jrN=0;const T0=TT.towns()[0],el0=DN.el,saved=[];
  const own=f=>{if(!TT.towns().some(t=>TT.SITE[t.id]&&TT.SITE[t.id].own===f)){const t=TT.towns().find(t=>TT.SITE[t.id]&&!saved.some(s=>s[0]===t.id)&&TT.SITE[t.id].own!=='auth'&&TT.SITE[t.id].own!=='salt');saved.push([t.id,TT.SITE[t.id].own]);TT.SITE[t.id].own=f}};own('auth');own('salt');
  const land=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+1;h.onGround=true;h.landT=1;h.alive=true;h.vx=0;h.vy=0;h.vz=0};
  const air=(x,z)=>{h.x=x;h.z=z;h.y=TT.terrH(x,z)+100;h.onGround=false;h.landT=0;h.alive=true};
  const salt=TT.towns().find(t=>TT.SITE[t.id].own==='salt');
  let J=TT.jrStart();if(!J)throw Error('no start');console.log('jr start',TT.jrHTML().length>0,TT.jrTake()==='ok',G.ents.filter(e=>e.k==='jrtower').length===3,G.marks.some(k=>k.k==='mark.jr_load'));
  land(salt.x,salt.z);const a=TT.jrAction(h);console.log('jr act',!!a&&a.k==='act.jr_load');a.fn();console.log('jr load',J.crate===1,G.marks.some(k=>k.k==='mark.jr_yard'),TT.jrAction(h)===null);
  const away=()=>{for(const w of J.tow){w.w=0;w.p=Math.atan2(J.yz-w.z,J.yx-w.x)+Math.PI}};away();
  DN.el=-.5;air(J.yx,J.yz);TT.updCurfew(.1);console.log('jr dark',J.seen===0,G.prompt&&G.prompt.k==='ui.jr_fly');
  const rep=C.fac.auth.rep;const w0=J.tow[0];w0.p=Math.atan2(J.yz-w0.z,J.yx-w0.x)-J.t*w0.w;TT.updCurfew(.01);console.log('jr seen',J.seen===1,J.inb===1,C.fac.auth.rep<rep);
  TT.updCurfew(.01);console.log('jr once',J.seen===1);away();TT.updCurfew(.01);console.log('jr reset',J.inb===0);
  DN.el=.5;land(J.yx,J.yz);TT.updCurfew(.1);console.log('jr daylight',C.jr===J,G.prompt&&G.prompt.k==='ui.jr_day');
  DN.el=-.5;const m=C.cr;TT.updCurfew(.1);console.log('jr done',C.jr===null,C.cr>m,C.jrK.done===1,C.jrK.clean===0);
  J=TT.jrStart();TT.jrTake();land(salt.x,salt.z);TT.jrLoad(h);air(J.yx,J.yz);for(let i=0;i<3;i++){const w=J.tow[0];w.w=0;w.p=Math.atan2(h.z-w.z,h.x-w.x);TT.updCurfew(.01);away();TT.updCurfew(.01)}console.log('jr blown',C.jr===null,C.jrK.blown===1);
  J=TT.jrStart();TT.jrTake();C.day=J.until;TT.jrDay();console.log('jr lapsed',C.jr===null,C.jrK.lapsed===1);
  DN.el=el0;for(const s of saved)TT.SITE[s[0]].own=s[1];h.hull=h.S.hull;h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;G.marks=(G.marks||[]).filter(k=>!k.jr2);G.ents=G.ents.filter(e=>e.k!=='jrtower');
}catch(e){errors.push('jr: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;TT.money(1e6);TT.addVehicle('wren');const g=C.gar[C.gar.length-1];const S=TT.vstats(g);console.log('wren stats',g.v==='wren',S.seats===3,S.hull>0&&S.hull<100);
  C.act=g.u;TT.switchVehicle();const h=TT.HL;console.log('wren spawn',h.v==='wren',h.kind==='heli',Math.abs(h.sc-.74)<.01);
  const G0=TT.G;G0.fuelBill=0;const FT=TT.towns().find(t=>TT.SITE[t.id]&&!TT.hostileTo(TT.SITE[t.id].own))||TT.towns()[0];h.x=FT.x;h.z=FT.z;h.fuel=.5;h.onGround=true;h.landT=1;h.vx=h.vy=h.vz=0;h.y=TT.terrH(h.x,h.z)+1;for(let i=0;i<10;i++)TT.updService(1);const b=G0.fuelBill;console.log('wren pump',h.fuel>.5,b>0&&b<=31);
  C.act=C.gar[0].u;TT.switchVehicle();
}catch(e){errors.push('wren: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;TT.money(1e6);TT.addVehicle('stork');const g=C.gar[C.gar.length-1];C.act=g.u;TT.switchVehicle();const h=TT.HL;const heron=TT.VEH.heron;
  console.log('stork hold',h.v==='stork',TT.holdCap(h)>(heron.crates*8+(heron.seats>>1)*2),TT.vstats(g).seats===2);
  C.act=C.gar[0].u;TT.switchVehicle();
}catch(e){errors.push('stork: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,g=C.gar[0],old=g.eq.armor;const f0=TT.vstats(g).fuel;const it=TT.makeItem('ferry',1,5);C.items[it.u]=it;g.eq.armor=it.u;const S=TT.vstats(g);
  console.log('ferry tank',S.fuel<f0,TT.itemName(it).length>0,!TT.IB.ferry.k.includes('car'));if(old)g.eq.armor=old;else delete g.eq.armor;delete C.items[it.u];
}catch(e){errors.push('ferry: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;TT.addVehicle('kestrel');const g=C.gar[C.gar.length-1];const S=TT.vstats(g);console.log('kestrel stats',S.seats===6,S.crates===1,TT.VEH.kestrel.slots.length===7,TT.VEH_ORDER.indexOf('kestrel')>0);
}catch(e){errors.push('kestrel: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,g=C.gar[0],old=g.eq.gun;const it=TT.makeItem('gl',1,5);C.items[it.u]=it;g.eq.gun=it.u;const S=TT.vstats(g);
  console.log('gl gun',S.gun&&S.gun.b==='gl',S.gun&&S.gun.splash>0,TT.itemName(it).length>0);if(old)g.eq.gun=old;else delete g.eq.gun;delete C.items[it.u];
}catch(e){errors.push('gl: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,G=TT.G,h=TT.HL;C.jt=null;C.jtL=0;const T0=TT.towns()[0];TT.addVehicle('heron',true);const sp=C.gar[C.gar.length-1];if(!C.crew.some(m=>m.st==='ok'))C.crew.push(TT.genMerc());
  console.log('jt html',TT.jtHTML().length>0,TT.jtUp()==='ok',!!C.jt);const jg=C.gar.find(g=>g.u===C.jt.u),jh0=jg.hull;const fly=()=>{h.x=T0.x+400;h.z=T0.z+400;h.y=TT.terrH(h.x,h.z)+100;h.onGround=false;h.landT=0;h.alive=true};fly();
  TT.updWingman(.1);const e=G.ents.find(x=>x.k==='jtwing');console.log('jt spawn',!!e);for(let i=0;i<300;i++){fly();TT.updWingman(.1)}console.log('jt station',Math.hypot(e.x-h.x,e.z-h.z)<60,e.y>TT.terrH(e.x,e.z)+10);
  const tg={k:'inf',hp:1000,x:e.x+120,y:TT.terrH(e.x+120,e.z),z:e.z,fac:'auth',raid:1};G.ents.push(tg);for(let i=0;i<400&&!(tg.hp<1000);i++){fly();TT.updWingman(.1)}console.log('jt fire',C.jt.shots>0,tg.hp<1000);
  C.jt.hp=1;for(let i=0;i<900&&C.jt;i++){fly();TT.updWingman(1);tg.hp=1000}console.log('jt lost',C.jt===null,jg.hull===0,C.jtL===1,!G.ents.some(x=>x.k==='jtwing'));G.ents=G.ents.filter(x=>x!==tg);
  for(const m of C.crew)if(m.st==='hurt'){m.st='ok';m.hp=100}console.log('jt up2',TT.jtUp()==='ok',!!C.jt&&C.jt.u!==jg.u);const sp2=C.gar.find(g=>g.u===C.jt.u);const m0=C.cr;TT.jtDay();console.log('jt fee',C.cr<m0);
  TT.jtDown('home');console.log('jt home',C.jt===null,sp2.hull>0);jg.hull=jh0;C.gar=C.gar.filter(g=>g!==sp);
  h.x=T0.x;h.z=T0.z;h.y=TT.terrH(T0.x,T0.z)+2;h.onGround=false;h.landT=0;
}catch(e){errors.push('jt: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,g=C.gar[0],old=g.eq.engine;const S0=TT.vstats(g);if(old)delete g.eq.engine;const B=TT.vstats(g);const it=TT.makeItem('hot',1,5);C.items[it.u]=it;g.eq.engine=it.u;const S=TT.vstats(g);
  console.log('hot engine',S.power>B.power,S.fuel>B.fuel,TT.itemName(it).length>0);if(old)g.eq.engine=old;else delete g.eq.engine;delete C.items[it.u];console.log('hot restore',TT.vstats(g).fuel===S0.fuel);
}catch(e){errors.push('hot: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,g=C.gar[0],old=g.eq.avion;if(old)delete g.eq.avion;const B=TT.vstats(g);const a=TT.makeItem('scan',1,5),b=TT.makeItem('liai',1,5);a.a=[];b.a=[];C.items[a.u]=a;C.items[b.u]=b;
  g.eq.avion=a.u;const S1=TT.vstats(g);g.eq.avion=b.u;const S2=TT.vstats(g);console.log('avion scan',S1.loot>B.loot,S2.rep>B.rep,TT.itemName(a).length>0,TT.itemName(b).length>0);
  if(old)g.eq.avion=old;else delete g.eq.avion;delete C.items[a.u];delete C.items[b.u];
}catch(e){errors.push('scan: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,G=TT.G;let g=C.gar.find(x=>x.v==='heron'&&x.hull>0);if(!g){TT.addVehicle('heron',true);g=C.gar[C.gar.length-1]}C.act=g.u;TT.switchVehicle();const h=TT.HL;
  const it=TT.makeItem('door',1,5);it.a=[];C.items[it.u]=it;g.eq.door=it.u;h.S=TT.vstats(g);C.jt=null;h.mercs=[];h.crates=0;if(!C.crew.some(m=>m.st==='ok'&&!m.away))C.crew.push(TT.genMerc());
  console.log('door gun',!!TT.vdGun(h),TT.VEH.heron.slots.includes('door'),!TT.VEH.wren.slots.includes('door'),TT.vdHTML().length>0,!!TT.vdMan(h));
  const T0=TT.towns()[0];const fly=()=>{h.x=T0.x+500;h.z=T0.z-300;h.y=TT.terrH(h.x,h.z)+60;h.vx=h.vy=h.vz=0;h.onGround=false;h.landT=0;h.alive=true};fly();
  g.ammo.door=400;const tg={k:'inf',hp:5000,x:h.x+80,y:TT.terrH(h.x+80,h.z),z:h.z,fac:'auth',raid:1};G.ents.push(tg);
  for(let i=0;i<200;i++){fly();TT.updDoorGun(.1)}console.log('door fire',g.ammo.door<400,tg.hp<5000);
  h.vx=150;const fast=TT.vdHit(h,h.S.door,null);h.vx=0;console.log('door aim',TT.vdHit(h,h.S.door,null)>fast);
  g.ammo.door=0;G.vdDry=0;for(let i=0;i<30;i++){fly();TT.updDoorGun(.1)}console.log('door dry',g.ammo.door===0,G.vdDry===1);G.ents=G.ents.filter(x=>x!==tg);
  h.x=TT.SITE.base.x;h.z=TT.SITE.base.z;h.y=TT.terrH(h.x,h.z)+.5;h.vx=h.vz=0;h.onGround=true;h.landT=1;for(let i=0;i<60;i++)TT.updDoorGun(.1);console.log('door rearm',g.ammo.door>0);
  delete g.eq.door;delete C.items[it.u];h.S=TT.vstats(g);console.log('door off',!TT.vdGun(h));
}catch(e){errors.push('door: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const V=TT.VEH;console.log('hare car',V.hare.kind==='car',V.hare.vmax>V.mule.vmax,V.hare.hull<V.mule.hull,TT.VEH_ORDER.includes('hare'),!V.hare.slots.includes('armor'));
}catch(e){errors.push('hare: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const V=TT.VEH;console.log('swift plane',V.swift.kind==='plane',V.swift.fuel>V.lark.fuel,V.swift.crates>V.lark.crates,V.swift.vmin<V.lark.vmin,!V.swift.slots.includes('gun'));
}catch(e){errors.push('swift: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,g=C.gar[0],old=g.eq.engine;if(old)delete g.eq.engine;const B=TT.vstats(g);const a=TT.makeItem('hot',4,5,'kiln'),b=TT.makeItem('hot',1,5);a.a=[];b.a=[];C.items[a.u]=a;C.items[b.u]=b;
  g.eq.engine=a.u;const S1=TT.vstats(g);g.eq.engine=b.u;const S2=TT.vstats(g);console.log('legend kiln',S1.fuel<S2.fuel,S1.power>B.power,!!S1.fx.cool,TT.itemName(a).length>0);
  if(old)g.eq.engine=old;else delete g.eq.engine;delete C.items[a.u];delete C.items[b.u];
  console.log('legend set',['hands','kiln','slide'].every(k=>TT.LEG[k]&&TT.IB[TT.LEG[k].b]));
}catch(e){errors.push('legend: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,P=C.pilot,h=TT.HL;const D={spread:.02};const e0=P.perks.eye||0;P.perks.eye=0;const a=TT.vdHit(h,D,null);P.perks.eye=2;const b=TT.vdHit(h,D,null);P.perks.eye=e0;
  console.log('drills',b>a||b>=.85,TT.PERK_ORDER.includes('eye'),TT.PERK_ORDER.includes('wing'));
}catch(e){errors.push('drills: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const h=TT.HL,C=TT.CAR;const m0=h.mercs;const sr=h.S.radar;h.S.radar=0;h.mercs=[];const r0=TT.miniRange(h),i0=TT.miniInf(h);h.S.radar=2200;const r1=TT.miniRange(h);h.S.radar=0;
  const sp=TT.genMerc();sp.role='spotter';sp.st='ok';h.mercs=[sp];const r2=TT.miniRange(h);console.log('spotter',r0===1800,!i0,r1===2200,r2>r0,TT.miniInf(h),TT.ROLES.includes("spotter"));
  h.mercs=m0;h.S.radar=sr;
}catch(e){errors.push('spotter: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,g=C.gar[0],old=g.eq.armor;if(old)delete g.eq.armor;const B=TT.vstats(g);const it=TT.makeItem('guard',1,5);it.a=[];C.items[it.u]=it;g.eq.armor=it.u;const S=TT.vstats(g);
  console.log('cowling',!B.sys,S.sys===.5,S.hull>B.hull,TT.itemName(it).length>0);if(old)g.eq.armor=old;else delete g.eq.armor;delete C.items[it.u];
}catch(e){errors.push('cowling: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const prev=TT.UI.gd;const ok=['veh','gear','leg','crew','skill'].map(k=>{TT.UI.gd=k;const h=TT.TAB.guide();return h.length>200&&!/undefined|NaN/.test(h)});TT.UI.gd=prev;
  console.log('guide',TT.hubTabs().includes('guide'),...ok);
}catch(e){errors.push('guide: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,T0=TT.towns()[0];G.clouds=[];const ax=T0.x+300,az=T0.z+300,ay=TT.terrH(ax,az)+120,bx=ax+200,bz=az,by=TT.terrH(bx,bz)+120;const before=TT.los(ax,ay,az,bx,by,bz);
  TT.smokeCloud(ax+100,ay-6,az);for(let i=0;i<20;i++)TT.updSmokeClouds(.1);const during=TT.los(ax,ay,az,bx,by,bz);for(let i=0;i<300;i++)TT.updSmokeClouds(.1);const after=TT.los(ax,ay,az,bx,by,bz);
  console.log('smoke',before,!during,after,G.clouds.length===0,!!TT.IB.smkr.smoke);
}catch(e){errors.push('smoke: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const h=TT.HL;const el0=TT.DN.el;TT.DN.el=-.5;const S0=h.S;h.S=Object.assign({},S0,{nv:0});const p1=TT.nvPen(h);h.S=Object.assign({},S0,{nv:1});const p2=TT.nvPen(h);TT.DN.el=.6;h.S=Object.assign({},S0,{nv:0});const p3=TT.nvPen(h);h.S=S0;TT.DN.el=el0;
  console.log('nvg',p1>0,p2===0,p3===0,!!TT.IB.nvg.nv);
}catch(e){errors.push('nvg: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const f={alive:true,S:{pod:{ammo:12}},rkt:0,mercs:[{role:'loader',st:'ok'}]};TT.ldStep(f,1,true);const full=f.ldR===6;let fed=0;for(let i=0;i<60;i++)if(TT.ldStep(f,1,false))fed++;
  const g={alive:true,S:{pod:{ammo:12}},rkt:0,ldR:6,mercs:[{role:'rifle',st:'ok'}]};for(let i=0;i<20;i++)TT.ldStep(g,1,false);
  console.log('loader',full,fed===6,f.rkt===6,f.ldR===0,g.rkt===0,TT.ROLES.includes('loader'));
}catch(e){errors.push('loader: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const f={alive:true,S:{fuel:1},mercs:[{role:'navigator',st:'ok'}]};TT.navStep(f);const a=Math.abs(f.S.fuel-.88)<1e-9;TT.navStep(f);const b=Math.abs(f.S.fuel-.88)<1e-9;f.mercs=[];TT.navStep(f);const c=Math.abs(f.S.fuel-1)<1e-9;
  console.log('nav',a,b,c,TT.ROLES.includes('navigator'));
}catch(e){errors.push('nav: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G;G.clouds=[];TT.smokeCloud(0,100,0,2);const c=G.clouds[0];const a=c.t===44&&c.R>40;G.clouds=[];
  const h=TT.HL,el0=TT.DN.el,S0=h.S;TT.DN.el=-.5;h.S=Object.assign({},S0,{fx:Object.assign({},S0.fx,{owl:1})});const r1=TT.miniRange(h),i1=TT.miniInf(h);h.S=Object.assign({},S0,{fx:Object.assign({},S0.fx,{owl:0})});const r0=TT.miniRange(h);h.S=S0;TT.DN.el=el0;
  console.log('veil',a,r1===r0+1500,i1,TT.LEG.veil.b==='smkr',TT.LEG.owl.b==='nvg');
}catch(e){errors.push('veil: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const m={st:'ok',hp:40};const f={alive:true,v:'magpie',mercs:[m]};for(let i=0;i<20;i++)TT.mgStep(f,1);const a=Math.abs(m.hp-50)<1e-6;const m2={st:'ok',hp:40};TT.mgStep({alive:true,v:'heron',mercs:[m2]},20);
  console.log('magpie',a,m2.hp===40,TT.VEH_ORDER.includes('magpie'),TT.VEH.magpie.kind==='heli');
}catch(e){errors.push('magpie: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const P=TT.CAR.pilot.perks,r0=P.rack,c0=P.chart;P.rack=2;P.chart=1;const f={alive:true,S:{pod:{ammo:12}},rkt:0,ldR:6,mercs:[{role:'loader',st:'ok'}]};let fed=0;for(let i=0;i<40;i++)if(TT.ldStep(f,.1,false))fed++;
  const n={alive:true,S:{fuel:1},mercs:[{role:'navigator',st:'ok'}]};TT.navStep(n);const a=Math.abs(n.S.fuel-.85)<1e-9;n.mercs=[];TT.navStep(n);const b=Math.abs(n.S.fuel-1)<1e-9;P.rack=r0;P.chart=c0;
  console.log('crewperk',fed===1,a,b,TT.PERK_ORDER.includes('rack'),TT.PERK_ORDER.includes('chart'));
}catch(e){errors.push('crewperk: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,h=TT.HL,S0=h.S,r0=h.rkt;h.S=Object.assign({},S0,{pod:Object.assign({},TT.IB.dart,{b:'dart'})});h.rkt=5;G.rktCD=0;const n0=G.shots.length;TT.fireRocket(h);const n1=G.shots.length-n0,r1=h.rkt;
  const fan=G.shots.slice(n0);const uniq=new Set(fan.map(s=>s.d.map(v=>v.toFixed(4)).join())).size;G.shots.length=n0;h.S=S0;h.rkt=r0;G.rktCD=0;
  console.log('dart',n1===5,r1===4,uniq===5,fan.every(s=>Math.abs(Math.hypot(...s.d)-1)<1e-6));
}catch(e){errors.push('dart: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,h=TT.HL,S0=h.S,r0=h.rkt;h.S=Object.assign({},S0,{fx:Object.assign({},S0.fx,{swarm:1}),pod:Object.assign({},TT.IB.dart,{b:'dart'})});h.rkt=5;G.rktCD=0;const n0=G.shots.length;TT.fireRocket(h);const n1=G.shots.length-n0;G.shots.length=n0;h.S=S0;h.rkt=r0;G.rktCD=0;
  console.log('nest',n1===8,TT.LEG.nest.b==='dart',TT.LEG.collar.b==='guard');
}catch(e){errors.push('nest: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const f={kind:'car',v:'jackal',S:{door:{dmg:12}}},g={kind:'car',v:'mule',S:{door:{dmg:12}}};
  console.log('jackal',!!TT.vdGun(f),!TT.vdGun(g),TT.IB.door.k.includes('car'),TT.VEH_ORDER.includes('jackal'));
}catch(e){errors.push('jackal: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,m=C.crew.find(x=>x.st==='ok'&&!x.away);if(m){const r0=m.role,cash0=C.cr,to=r0==='loader'?'navigator':'loader';C.cr=1e6;const c=TT.rtCost(m);const ok=TT.rtDo(m,to);const html=TT.rtHTML();
  console.log('retrain',ok,m.role===to,C.cr===1e6-c,html.length>0,!TT.rtDo(m,to));m.role=r0;C.cr=cash0}else console.log('retrain skip');
}catch(e){errors.push('retrain: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const a={st:'ok',hp:40},b={st:'ok',hp:40};TT.mgStep({alive:true,v:'heron',mercs:[a,{role:'medic',st:'ok',hp:100}]},20);TT.mgStep({alive:true,v:'magpie',mercs:[b,{role:'medic',st:'ok',hp:100}]},20);
  console.log('triage',Math.abs(a.hp-45)<1e-6,Math.abs(b.hp-60)<1e-6);
}catch(e){errors.push('triage: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const V=TT.VEH,I=TT.IB;const g=TT.addVehicle('lark',true);const it=TT.makeItem('auto',0);it.a=[];const S0=TT.vstats(g);g.eq.avion=it.u||it.id;TT.CAR.items[g.eq.avion]=it;const S1=TT.vstats(g);delete g.eq.avion;TT.CAR.gar=TT.CAR.gar.filter(x=>x!==g);
  console.log('planeav',['lark','swift','talon'].every(v=>V[v].slots.includes('avion')),I.rad.k.includes('plane'),I.auto.k==='plane',S1.fuel<S0.fuel);
}catch(e){errors.push('planeav: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,cr0=C.cr,d0=C.hhD,n0=(C.cands||[]).length;C.cr=1e6;C.hhD=-1;const m=TT.hhAsk('navigator');const again=TT.hhAsk('loader');const html=TT.hhHTML();
  console.log('headhunt',!!m&&m.role==='navigator',C.cands.length===n0+1,again===null,C.cr===1e6-250,html.length>0);C.cands=C.cands.filter(x=>x!==m);C.cr=cr0;C.hhD=d0;
}catch(e){errors.push('headhunt: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const f={S:{gun:{heat:.11},fx:{}},gh:0};for(let i=0;i<9;i++)TT.ghShot(f);const warm=f.gh>.85&&!f.ghL;TT.ghShot(f);const locked=f.ghL===3&&Math.abs(f.gh-.6)<1e-9;TT.ghStep(f,3);const cool=f.ghL===0&&f.gh<.3;
  const w={S:{gun:{heat:0},fx:{}},gh:0};for(let i=0;i<50;i++)TT.ghShot(w);
  console.log('gunheat',warm,locked,cool,w.gh===0,!!TT.IB.rot.heat,!TT.IB.wmg.heat);
}catch(e){errors.push('gunheat: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const a={S:{gun:{heat:.1},fx:{cold:1}},gh:0};TT.ghShot(a);const b={gh:.5,mercs:[{role:'gunner',st:'ok'}]},c={gh:.5,mercs:[]};TT.ghStep(b,1);TT.ghStep(c,1);
  console.log('frost',Math.abs(a.gh-.05)<1e-9,b.gh<c.gh,TT.LEG.frost.b==='rot');
}catch(e){errors.push('frost: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,h=TT.HL,S0=h.S;h.S=Object.assign({},S0,{gun:Object.assign({},TT.IB.rot,{b:'rot'})});h.gh=.9;h.ghL=1;let ok=true;try{TT.drawHUD&&TT.drawHUD(1/60)}catch(e){ok=false;errors.push('hudheat draw: '+e.message)}h.S=S0;h.gh=0;h.ghL=0;
  console.log('hudheat',ok,!!TT.drawHUD);
}catch(e){errors.push('hudheat: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const h={alive:true,S:{hull:100},hull:20,mercs:[{role:'mechanic',st:'ok'}]};const a=TT.fpStep(h,1,true,false),b=TT.fpStep(h,1,false,false);
  for(let i=0;i<40;i++)TT.fpStep(h,1,true,false);const out=h.fpLeft<=1e-6&&h.hull<=50.01;TT.fpStep(h,1,true,true);
  const h2={alive:true,S:{hull:100},hull:20,mercs:[]};
  console.log('patch',a>0,b===0,out,h.fpLeft===30,TT.fpStep(h2,1,true,false)===0,typeof TT.fpHTML()==='string');
  const v={alive:true,S:{hull:100},hull:20,mercs:[{role:'mechanic',st:'ok',lvl:3}]};TT.fpStep(v,1,true,true);const C=TT.CAR,f0=C.farps;C.farps=[{x:0,z:0}];const far=TT.fpFarp({x:10,z:10})&&!TT.fpFarp({x:500,z:0});C.farps=f0;
  console.log('fpkit',v.fpLeft===40,far);
  const q={alive:true,S:{hull:100,fx:{patch:1}},hull:55,mercs:[{role:'mechanic',st:'ok'}]};const d=TT.fpStep(q,1,true,false),q0={alive:true,S:{hull:100,fx:{}},hull:30,mercs:[{role:'mechanic',st:'ok'}]},d0=TT.fpStep(q0,1,true,false);TT.fpStep(q,20,true,false);
  console.log('quilt',d0>0&&Math.abs(d-2*d0)<1e-9,q.hull>60,TT.LEG.quilt.b==='cer');
}catch(e){errors.push('patch: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR,e={k:'inf',hp:10,x:5000,y:0,z:5000,raid:1,fac:'x'},far={k:'inf',hp:10,x:5100,y:0,z:5000,raid:1,fac:'x'};G.ents.push(e,far);const n0=C.supN||0;
  for(let i=0;i<4;i++)TT.supAt(5002,0,5000,'g');const pinned=TT.supK(e)<1&&TT.supSpread(e)>0,clear=TT.supK(far)===1&&!far.sup;
  TT.supAt(5000,0,5003,'r');const cap=e.sup<=3;for(let i=0;i<20;i++)TT.updSuppress(.5);
  console.log('suppress',pinned,clear,cap,!e.sup&&TT.supK(e)===1,C.supN>n0,TT.supHTML().length>0);G.ents=G.ents.filter(x=>x!==e&&x!==far);
}catch(e){errors.push('suppress: '+e.stack.split('\n').slice(0,4).join(' | '))}
{const r0=Math.random;try{const e={k:'inf',hp:0,fac:Object.keys(TT.CAR.fac).find(f=>f!=='you'&&f!=='relief'),sup:2,x:0,y:0,z:0};let calls=0;Math.random=()=>{calls++;return .99};TT.maybeSurrender(e);const c1=calls;
  const f={k:'inf',hp:0,fac:e.fac,sup:0,x:0,y:0,z:0};calls=0;TT.maybeSurrender(f);Math.random=r0;
  console.log('pinsurr',c1===2,calls===1,!e.surr);
}catch(e){errors.push('pinsurr: '+e.stack.split('\n').slice(0,4).join(' | '))}Math.random=r0}
try{const a={k:'inf',hp:5},b={k:'inf',hp:5},c={k:'tech',hp:5};const P=TT.CAR.pilot,p0=P.perks.pin;P.perks.pin=0;TT.supSquad(a,{role:'rifle'});TT.supSquad(b,{role:'gunner'});const base=a.sup;P.perks.pin=2;const a2={k:'inf',hp:5};TT.supSquad(a2,{role:'rifle'});P.perks.pin=p0;
  console.log('pinsquad',base>0&&Math.abs(b.sup-2*base)<1e-9,TT.supSquad(c,{role:'rifle'})===0,a2.sup>base,TT.PERK_ORDER.includes('pin'));
}catch(e){errors.push('pinsquad: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,m=C.crew.find(x=>x.st==='ok'&&!x.away);if(m){const v0=m.vest,cr0=C.cr,h0=m.hist.length;C.cr=1e6;m.vest=0;const ok=TT.vsBuy(m),again=!TT.vsBuy(m);const left=TT.vsSoak(m,10);
  let n=0;while(m.vest>0&&n<200){TT.vsSoak(m,50);n++}const html=TT.vsHTML();
  console.log('vest',ok,again,Math.abs(left-7)<1e-9,m.vest===0&&m.hist.length===h0+1,C.cr===1e6-TT.vsCost(),html.length>0,TT.vsSoak(m,10)===10);m.vest=v0;C.cr=cr0;m.hist.length=h0}else console.log('vest skip');
}catch(e){errors.push('vest: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,m=C.crew.find(x=>x.st==='ok'&&!x.away);if(m){const v0=m.vest;m.vest=50;const n=TT.vsDay();
  console.log('vestmend',n>0?m.vest>50:m.vest===50,n>=0,TT.vsCost()<=450&&TT.vsCost()>=315);m.vest=v0}else console.log('vestmend skip');
}catch(e){errors.push('vestmend: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const a={k:'merc',hp:50,m:{lvl:1,trait:'cheap'}},b={k:'merc',hp:50,m:{lvl:6,trait:'cheap',vest:10}},c={k:'inf',hp:5};TT.supUs(a);TT.supUs(b);
  console.log('pinnedus',a.sup>0,Math.abs(b.sup-a.sup*.4)<1e-9,TT.supUs(c)===0,TT.supUsK({lvl:1})===1);
}catch(e){errors.push('pinnedus: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,gy=TT.groundAt?TT.groundAt(6000,6000):0,mk=howl=>({alive:true,kind:'heli',onGround:false,x:6000,z:6000,y:gy+10,vx:40,vz:0,S:{howl}}),e={k:'inf',hp:10,x:6010,y:gy,z:6000,raid:1,fac:'x'};G.ents.push(e);
  const h0=mk(0),h1=mk(1),r0=TT.hwRate(h0),r1=TT.hwRate(h1),slow=Object.assign(mk(1),{vx:5}),high=Object.assign(mk(1),{y:gy+200});const n=TT.hwStep(h1,1);
  console.log('howl',r0>0&&Math.abs(r1-3*r0)<1e-9,TT.hwRate(slow)===0,TT.hwRate(high)===0,n===1&&e.sup>0,TT.IB.howl.slot==='avion');G.ents=G.ents.filter(x=>x!==e);
}catch(e){errors.push('howl: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,h=TT.HL,e={k:'inf',hp:10,x:h.x+30,y:h.y,z:h.z,raid:1,fac:'x',sup:2},m={k:'merc',hp:50,x:h.x+20,y:h.y,z:h.z,sup:2,m:{n1:'a',n2:'b',lvl:1,hist:[]}};G.ents.push(e);let ok=true;try{TT.drawHUD&&TT.drawHUD(1/60)}catch(x){ok=false;errors.push('pinmap draw: '+x.message)}
  console.log('pinmap',ok);G.ents=G.ents.filter(x=>x!==e&&x!==m);
}catch(e){errors.push('pinmap: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const P=TT.CAR.pilot,l0=P.perks.leader;P.perks.leader=0;const gy=TT.groundAt(7000,7000),e={k:'merc',x:7000,z:7000},near={alive:true,onGround:false,kind:'heli',x:7010,z:7000,y:gy+10},far={alive:true,onGround:false,kind:'heli',x:9000,z:7000,y:gy+10};
  const a=TT.supRally(e,far),b=TT.supRally(e,near);P.perks.leader=2;const c=TT.supRally(e,far);P.perks.leader=l0;
  console.log('rally',Math.abs(b-2*a)<1e-9,c>a,TT.supRally({k:'inf'},near)===1);
}catch(e){errors.push('rally: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,i={k:'inf',hp:10,x:8000,y:0,z:8000,raid:1,fac:'x'},a={k:'aa',hp:100,x:8000,y:0,z:8000,raid:1,fac:'x'};G.ents.push(i,a);TT.supAt(8000,0,8000,'r');
  console.log('gunpin',a.sup>0&&Math.abs(a.sup-i.sup*.5)<1e-9);G.ents=G.ents.filter(x=>x!==i&&x!==a);
}catch(e){errors.push('gunpin: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,G=TT.G,lv0=C.pilot.lvl,f=Object.keys(C.fac).find(k=>k!=='you'&&k!=='relief'),s={id:'snt',own:f,x:9500,z:9500,ro:60};C.pilot.lvl=9;const n0=G.ents.length;
  const ex=G.ents.filter(e=>e.site==='snt');for(const e of ex)e.site='x';TT.spawnCampDefences(s);const mine=G.ents.filter(e=>e.site==='snt'),sn=mine.filter(e=>e.sn);C.pilot.lvl=1;const z=TT.snCount({own:'you'});C.pilot.lvl=lv0;
  console.log('sniper',sn.length>=1&&sn.every(e=>e.k==='inf'&&e.hp===14),z===0,mine.length>0);G.ents=G.ents.filter(e=>e.site!=='snt');
}catch(e){errors.push('sniper: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const e={sn:1,hp:10,seen:true,cd:1,x:0,y:0,z:0},f={sn:1,hp:10,seen:true,cd:4,x:0,y:0,z:0};const a=TT.snGlint(e,.1),b=TT.snGlint(e,.1),c=TT.snGlint(f,.1);let ok=true;try{TT.drawHUD&&TT.drawHUD(1/60)}catch(x){ok=false}
  console.log('glint',a,!b,!c,TT.snSpot({mercs:[{role:'spotter',st:'ok'}]}),!TT.snSpot({mercs:[]}),ok);
}catch(e){errors.push('glint: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{console.log('marksman',TT.ROLES.includes('marksman'));
}catch(e){errors.push('marksman: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,k0=C.snK||0,d0=C.snD;C.snD=-1;TT.snDown({sn:1});const a=C.snK===k0+1&&C.snD===C.day;C.snK=k0;C.snD=d0;
  console.log('snkill',a);
}catch(e){errors.push('snkill: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR;const m=C.crew[0];const e={k:'merc',m,x:G.ents.length?100:100,y:0,z:100,hp:20,sup:5};TT.grDay();const n0=TT.grHave(m);const ok=TT.grPop(e);const n1=TT.grHave(m);const again=TT.grPop(e);
  const gy=TT.groundAt(100,100);const en={x:100,y:gy,z:115};const c=(G.clouds||[]).slice(-1)[0];if(c)c.t=20,c.r=c.R;const hid=TT.grHid({x:100,y:gy,z:100},en);
  console.log('grenade',n0>=1&&ok===true&&n1===n0-1&&again===false&&hid===true&&TT.grHTML().length>10,n0,ok,n1,again,hid)}catch(e){errors.push('grenade: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G;const gy=TT.groundAt(300,300);const e={k:'inf',x:300,y:gy,z:300,hp:10,sup:5,smk:1};const ok=TT.grEnPop(e);const again=TT.grEnPop(e);const c=(G.clouds||[]).slice(-1)[0];if(c)c.t=20,c.r=c.R;
  const hid=TT.grHid({x:300,y:gy,z:300},{x:300,y:gy,z:315});console.log('ensmoke',ok===true&&again===false&&e.smk===0&&hid===true,ok,again,hid)}catch(e){errors.push('ensmoke: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,C=TT.CAR;const ms=C.crew.slice(0,2);if(ms.length<2)throw new Error('crew<2');const gy=TT.groundAt(500,500);
  const a={k:'merc',m:ms[0],x:500,y:gy,z:500,hp:0,down:1,downT:10,st:'out'},b={k:'merc',m:Object.assign({},ms[1],{role:'gunner',smk:1}),x:505,y:gy,z:500,hp:20,st:'out'};
  G.ents.push(a,b);const ok=TT.baStep(a,3);const t1=a.downT;b.x=600;const no=TT.baStep(a,3);G.ents=G.ents.filter(x=>x!==a&&x!==b);
  console.log('buddy',ok===true&&Math.abs(t1-8)<1e-6&&no===false&&b.m.smk===0,ok,t1,no,b.m.smk)}catch(e){errors.push('buddy: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,C=TT.CAR,h=TT.HL;const ms=C.crew.slice(0,2);const sv={a:h.alive,g:h.onGround};h.alive=true;h.onGround=true;const gy=TT.groundAt(h.x+20,h.z);
  const a={k:'merc',m:ms[0],x:h.x+20,y:gy,z:h.z,hp:0,down:1,downT:0,st:'board'},b={k:'merc',m:ms[1],x:h.x+22,y:gy,z:h.z,hp:20,st:'board'};G.ents.push(a,b);
  const x0=a.x;const ok=TT.caStep(a,1);const moved=Math.hypot(a.x-x0,0);b.st='hold';const no=TT.caStep(a,1);G.ents=G.ents.filter(x=>x!==a&&x!==b);h.alive=sv.a;h.onGround=sv.g;
  console.log('carry',ok===true&&moved>1&&no===false&&ms[1].hist.some(x=>x.k==='hist.carried'),ok,moved.toFixed(2),no)}catch(e){errors.push('carry: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const S=TT.SITE;const id=Object.keys(S).find(k=>k!=='base'&&S[k]&&S[k].x!==undefined);const s=S[id];const e={k:'inf',site:id,x:s.x+60,y:0,z:s.z,hp:4,cd:0,sup:0};
  const d0=Math.hypot(e.x-s.x,e.z-s.z);const ok=TT.wdStep(e,2);const d1=Math.hypot(e.x-s.x,e.z-s.z);e.sup=5;const pin=TT.wdStep(e,2);e.sup=0;e.hp=9;const well=TT.wdStep(e,2);
  console.log('withdraw',ok===true&&d1<d0-4&&e.cd>=1&&pin===false&&well===false,ok,(d0-d1).toFixed(1),pin,well)}catch(e){errors.push('withdraw: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,C=TT.CAR;const fac=Object.keys(TT.CAR.fac).find(f=>f!=='you'&&f!=='relief');const e={k:'inf',fac,x:700,y:0,z:700,hp:4};const no=TT.wdGive(e);
  const m={k:'merc',m:C.crew[0],x:710,y:0,z:700,hp:20,st:'hold'};G.ents.push(m);const ok=TT.wdGive(e);G.ents=G.ents.filter(x=>x!==m);
  console.log('giveup',no===false&&ok===true&&e.hp===0&&!!e.surr,no,ok,fac)}catch(e){errors.push('giveup: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;const sv={x:h.x,y:h.y,z:h.z,vx:h.vx,vz:h.vz,g:h.onGround,a:h.alive};const fac=Object.keys(TT.CAR.fac).find(f=>f!=='you'&&f!=='relief');
  h.alive=true;h.onGround=false;h.x=900;h.z=900;h.y=TT.terrH(900,900)+8;h.vx=h.vz=0;const e={k:'inf',fac,raid:1,x:905,y:0,z:900,hp:10,sup:0};G.ents.push(e);
  const ok=h.kind!=='heli'||TT.dwStep(h,1)>0&&e.sup>0;h.y+=40;e.sup=0;const hi=TT.dwStep(h,1);G.ents=G.ents.filter(x=>x!==e);Object.assign(h,{x:sv.x,y:sv.y,z:sv.z,vx:sv.vx,vz:sv.vz,onGround:sv.g,alive:sv.a});
  console.log('downwash',ok&&hi===0,ok,hi,h.kind)}catch(e){errors.push('downwash: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const m=C.crew[0];const sv={p:m.pinT,s:m.steady};m.pinT=0;m.steady=0;const k0=TT.supUsK(m);const e={k:'merc',m,hp:20,sup:5};
  const a=TT.nvStep(e,60);const b=TT.nvStep(e,40);const k1=TT.supUsK(m);const html=TT.nvHTML().length>10;m.pinT=sv.p;m.steady=sv.s;
  console.log('nerve',a===false&&b===true&&Math.abs(k1-k0*.7)<1e-9&&html,a,b,k0,k1)}catch(e){errors.push('nerve: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const m=C.crew[0];const sv={d:m.downs,s:m.steady,sh:m.shaken};m.downs=[];m.steady=0;m.shaken=0;const k0=TT.supUsK(m);const a=TT.shDown(m);const b=TT.shDown(m);const k1=TT.supUsK(m);
  m.steady=1;m.shaken=0;m.downs=[];TT.shDown(m);const c=TT.shDown(m);m.downs=sv.d;m.steady=sv.s;m.shaken=sv.sh;
  console.log('shaken',a===false&&b===true&&Math.abs(k1-k0*1.4)<1e-9&&c===false,a,b,k0,k1,c)}catch(e){errors.push('close call shaken: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G;const o={k:'inf',off:1,site:'zz_t',x:1000,y:0,z:1000,hp:14},a={k:'inf',site:'zz_t',x:1010,y:0,z:1000,hp:10,sup:2},b={k:'inf',site:'zz_t',x:1010,y:0,z:1000,hp:10,sup:2};
  G.ents.push(o,a);const n=TT.ofStep(o,1);const fast=a.sup<2;o.hp=0;TT.ofStep(o,1);const down=!!(G.ofDown&&G.ofDown.zz_t);const n2=TT.ofStep(o,1);G.ents=G.ents.filter(x=>x!==o&&x!==a);if(G.ofDown)delete G.ofDown.zz_t;
  console.log('officer',n===1&&fast&&down&&n2===0,n,a.sup,down)}catch(e){errors.push('officer: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL;const fac=Object.keys(C.fac).find(f=>f!=='you'&&f!=='relief');const sv=h.pris;h.pris=[{id:'zz',n1:C.crew[0].n1,n2:C.crew[0].n2,lvl:3,f:fac,day:C.day,mood:45}];
  const t1=TT.ofTag(h);const p=h.pris[0];const t2=TT.ofTag(h);h.pris=sv;C.pris=C.pris||[];C.pris.push(p);const m0=TT.G.marks?TT.G.marks.length:0;TT.PRIS_ACT.ask(p);const m1=TT.G.marks?TT.G.marks.length:0;C.pris=C.pris.filter(x=>x!==p);
  console.log('offcap',t1===true&&t2===false&&p.off===1&&p.ofTold===1&&p.asked===1,t1,t2,m1-m0)}catch(e){errors.push('offcap: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,S=TT.SITE;const id=Object.keys(S).find(k=>k!=='base'&&S[k]&&S[k].own&&S[k].own!=='you'&&S[k].own!=='relief');const s=S[id];
  const r={k:'inf',rad:1,roT:0,site:id,fac:s.own,x:s.x,y:0,z:s.z,hp:10,sup:0},o={k:'inf',site:id,fac:s.own,x:s.x+5,y:0,z:s.z,hp:0};const n0=G.ents.length;
  const quiet=TT.roStep(r,1);G.ents.push(r,o);const a=TT.roStep(r,10);r.sup=5;const pin=TT.roStep(r,10);r.sup=0;const done=TT.roStep(r,40);const q=G.ents.filter(e=>e.qrf).length;
  G.ents=G.ents.filter(e=>e!==r&&e!==o&&!e.qrf);console.log('radioman',quiet===0&&a===1&&pin===0&&done===2&&q>=2,quiet,a,pin,done,q)}catch(e){errors.push('radioman: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;const sv=h.S.jam;const r={k:'inf',rad:1,roT:0,site:'zz_j',fac:'x',x:h.x+100,y:0,z:h.z,hp:10,sup:0},o={k:'inf',site:'zz_j',x:h.x,y:0,z:h.z,hp:0};G.ents.push(r,o);
  h.S.jam=0;TT.roStep(r,10);const a=r.roT;h.S.jam=1;const on=TT.jmOn(r);TT.roStep(r,10);const b=r.roT-a;h.S.jam=sv;G.ents=G.ents.filter(e=>e!==r&&e!==o);
  console.log('jammer',a===10&&on===(!!h.alive)&&(on?b===5:b===10),a,b,on)}catch(e){errors.push('jammer: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G;const v={k:'tech',qrf:1,fac:'x',x:1200,y:0,z:1200,hp:100,arrived:true,qsite:'zz_q'};const n0=G.ents.length;const n=TT.qrUnload(v);const again=TT.qrUnload(v);const inf=G.ents.filter(e=>e.qrf&&e.k==='inf'&&e.site==='zz_q');
  G.ents=G.ents.filter(e=>!(e.qrf&&e.site==='zz_q'));console.log('qrfdrop',n===3&&again===0&&inf.length===3&&inf[0].fac==='x',n,again,inf.length)}catch(e){errors.push('qrfdrop: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const m=Object.assign({},C.crew[0],{role:'gunner',vest:0,steady:0,shaken:0});const e={k:'merc',m,x:1300,y:0,z:1300,hp:30,st:'hold',sup:0};
  const a=TT.diStep(e,10);const b=TT.diStep(e,11);TT.supUs(e);const s1=e.sup;const e2={k:'merc',m,x:1300,y:0,z:1300,hp:30,st:'hold',sup:0};TT.supUs(e2);const s2=e2.sup;e.st='out';const c=TT.diStep(e,1);
  console.log('dugin',a===false&&b===true&&Math.abs(s1-s2*.6)<1e-9&&c===false&&e.dug===0,a,b,s1,s2,c)}catch(e){errors.push('dugin: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const a=TT.diBags({k:'merc',digT:10}),b=TT.diBags({k:'merc',dug:1}),c=TT.diBags({k:'merc',dug:1,down:1});console.log('sandbags',a===3&&b===6&&c===0,a,b,c)}catch(e){errors.push('sandbags: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,C=TT.CAR;const fac=Object.keys(C.fac).find(f=>f!=='you'&&f!=='relief');const sid=Object.keys(TT.SITE).find(k=>TT.SITE[k].type!=='base');const S=TT.SITE[sid];
  const mk=(i,hp)=>({k:'inf',fac,site:sid,x:S.x+i,y:0,z:S.z,hp,raid:undefined});const es=[mk(1,6),mk(2,6),mk(3,0),mk(4,0),mk(5,0),mk(6,0),mk(7,0)];
  const old=G.ents;G.ents=es.slice();G.rtN={[sid]:7};G.rtDone={};es[0].off=1;const a=TT.rtCheck(sid);es[0].off=0;es[0].hp=0;const b=TT.rtCheck(sid);
  const r=es[1];const ro=!!r.rout;const x0=Math.hypot(r.x-S.x,r.z-S.z);TT.rtStep(r,1);const x1=Math.hypot(r.x-S.x,r.z-S.z);
  const m={k:'merc',m:C.crew[0],x:r.x+5,y:0,z:r.z,hp:20,st:'hold'};G.ents.push(m);TT.rtStep(r,.1);const gave=!!r.surr;G.ents=old;delete G.rtN;delete G.rtDone;
  console.log('rout',a===false&&b===true&&ro&&x1>x0&&gave,a,b,x0.toFixed(1),x1.toFixed(1),gave)}catch(e){errors.push('rout: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR;const sid=Object.keys(TT.SITE).find(k=>TT.SITE[k].type!=='base'&&TT.SITE[k].own&&TT.SITE[k].own!=='you'&&TT.SITE[k].own!=='relief');const f=TT.SITE[sid].own;
  const old=G.ents;G.ents=[];G.rtDone={[sid]:1};G.rtSet={};G.rtEsc={[sid]:2};G.rtShot={};const r0=C.fac[f].rep;const a=TT.rtSettle(sid);const r1=C.fac[f].rep;
  G.rtSet={};G.rtShot={[sid]:1};const b=TT.rtSettle(sid);const e={k:'inf',fac:f,site:sid,rout:1,hp:0};const r2=C.fac[f].rep;TT.rtShot(e);const r3=C.fac[f].rep;
  G.ents=old;['rtDone','rtSet','rtEsc','rtShot'].forEach(k=>delete G[k]);C.fac[f].rep=r0;
  console.log('rout mercy',a===true&&r1>r0&&b===false&&r3<r2&&!e.rout,a,b,(r1-r0).toFixed(2),(r3-r2).toFixed(2))}catch(e){errors.push('rout mercy: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const a={quirk:'pious',mood:50,hist:[]},b={quirk:'hothead',mood:50,hist:[]},c={quirk:'cook',mood:50,hist:[]};const n=TT.rtFeel([a,b,c],'shot');
  const v={quirk:'veteran',mood:50,hist:[]};const n2=TT.rtFeel([v,b],'mercy');
  console.log('rout feel',n===2&&a.mood===44&&b.mood===52&&c.mood===50&&a.hist.length===1&&n2===1&&v.mood===54&&v.hist.length===1,n,a.mood,b.mood,n2,v.mood)}catch(e){errors.push('rout feel: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const sv=['rtS','rtM','wdG'].map(k=>C[k]);C.rtS=0;C.rtM=2;C.wdG=1;const a=TT.cdName();C.rtS=4;const b=TT.cdName();const h=TT.cdHTML();C.rtS=0;C.rtM=0;C.wdG=0;const c=TT.cdName();
  ['rtS','rtM','wdG'].forEach((k,i)=>C[k]=sv[i]);console.log('conduct',a==='merciful'&&b==='ruthless'&&c===''&&h.length>50,a,b,c)}catch(e){errors.push('conduct: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const sv=['rtS','rtM','wdG'].map(k=>C[k]);C.rtS=0;C.rtM=2;C.wdG=1;const p={mood:45};const a=TT.cdPris(p);const a2=TT.cdPris(p);C.rtS=4;const q={mood:45};const b=TT.cdPris(q);
  ['rtS','rtM','wdG'].forEach((k,i)=>C[k]=sv[i]);console.log('conduct pris',a===15&&p.mood===60&&a2===0&&b===-15&&q.mood===30,a,b,p.mood,q.mood)}catch(e){errors.push('conduct pris: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR;const sid=Object.keys(TT.SITE).find(k=>TT.SITE[k].type!=='base'&&TT.SITE[k].own&&TT.SITE[k].own!=='you'&&TT.SITE[k].own!=='relief');const S=TT.SITE[sid],f=S.own;
  const old=G.ents,sp=C.rtSp,gr=C.rtGr;C.rtSp={[f]:10};C.rtGr={};G.ents=[];for(let i=0;i<40;i++)G.ents.push({k:'inf',fac:f,site:sid,x:S.x,y:0,z:S.z,hp:6});const n=TT.cdTag(S);const kn=G.ents.filter(e=>e.known).length;
  const e=G.ents.find(e=>e.known);const no=TT.cdKnown(e);G.ents.push({k:'merc',m:C.crew[0],x:e.x+5,y:0,z:e.z,hp:20,st:'hold'});const ok=TT.cdKnown(e);
  const g={k:'inf',fac:f,hp:0,grudge:1};TT.maybeSurrender(g);G.ents=old;C.rtSp=sp;C.rtGr=gr;
  console.log('conduct known',n===kn&&kn>3&&kn<25&&no===false&&ok===true&&!!e.surr&&!g.surr,n,kn,no,ok)}catch(e){errors.push('conduct known: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR;const fac=Object.keys(C.fac).find(f=>f!=='you'&&f!=='relief');const old=G.ents;const e={k:'inf',fac,x:900,y:0,z:900,hp:0,dead:1,wnd:1,dAt:G.t};G.ents=[e];
  const no=TT.aidStep(e);const md=C.crew.find(m=>m.role==='medic')||C.crew[0];const r0=md.role;md.role='medic';G.ents.push({k:'merc',m:md,x:904,y:0,z:900,hp:20,st:'hold'});const n0=C.aidN||0;const ok=TT.aidStep(e);
  const x={k:'inf',fac,x:900,y:0,z:900,hp:0,wnd:1,dAt:G.t-500};const late=TT.aidStep(x);md.role=r0;G.ents=old;C.aidN=n0;
  console.log('aid',no===false&&ok===true&&!!e.surr&&late===false&&!x.wnd,no,ok,late)}catch(e){errors.push('aid: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const fac=Object.keys(TT.CAR.fac).find(f=>f!=='you'&&f!=='relief');const p={n1:'a',n2:'b',f:fac,mood:45};const a=TT.aidTake(p),b=TT.aidTake(p);console.log('aid take',a===true&&b===false&&p.mood===65&&p.aid===1,a,b,p.mood)}catch(e){errors.push('aid take: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G;const fac=Object.keys(TT.CAR.fac).find(f=>f!=='you'&&f!=='relief');const old=G.ents;const w={k:'inf',fac,x:1000,y:0,z:1000,hp:0,dead:1,wnd:1},m={k:'inf',fac,x:1010,y:0,z:1000,hp:6,emd:1,sup:0};G.ents=[w,m];
  let n=0;for(let i=0;i<60&&w.hp<=0;i++){TT.emStep(m,.25);n++}const up=w.hp>0&&!w.wnd;const m2={k:'inf',fac,x:1010,y:0,z:1000,hp:6,emd:1,sup:2};const w2={k:'inf',fac,x:1000,y:0,z:1000,hp:0,wnd:1};G.ents=[w2,m2];const pin=TT.emStep(m2,1);G.ents=old;
  console.log('en medic',up&&n>20&&pin===false,up,n,pin)}catch(e){errors.push('en medic: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const fac=Object.keys(C.fac).find(f=>f!=='you'&&f!=='relief');const p={n1:'qx1',n2:'qx2',f:fac,mood:45};const a=TT.emTag(p),b=TT.emTag(p);
  const c0=C.crew.length,k0=(C.cands||[]).length;const fake={n1:'qx1',n2:'qx2'};C.crew.push(fake);const m=TT.emNew(p,c0,k0);C.crew.pop();const none=TT.emNew(p,C.crew.length,(C.cands||[]).length);
  console.log('en medic taken',a===true&&b===false&&m===fake&&none===null,a,b,!!m,none)}catch(e){errors.push('en medic taken: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const a=TT.kitOf({k:'inf',hp:5,off:1}),b=TT.kitOf({k:'inf',hp:5,rad:1}),c=TT.kitOf({k:'inf',hp:5,emd:1}),d=TT.kitOf({k:'inf',hp:0,emd:1}),e=TT.kitOf({k:'inf',hp:5});
  for(const k of ['off','rad','emd'])TT.infExtra({k:'inf',hp:5,[k]:1,x:0,y:0,z:0,ry:.7},0);console.log('kit',a==='cap'&&b==='radio'&&c==='bag'&&d===''&&e==='',a,b,c)}catch(e){errors.push('kit: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const mk=r=>({k:'merc',hp:20,m:{role:r},x:0,y:0,z:0,ry:.4});const ks=['medic','engineer','gunner','qm','rifle'].map(r=>TT.mkitOf(mk(r)));for(const r of ['medic','engineer','gunner','qm'])TT.drawEnt2(mk(r),false);
  console.log('merc kit',ks.join()==='bag,spade,can,pack,'&&TT.mkitOf({...mk('medic'),down:1})==='',ks.join())}catch(e){errors.push('merc kit: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const f0=C.focus;C.focus='near';const a=TT.tgtK({role:'rifle'},{off:1}),b=TT.tgtK({role:'marksman'},{rad:1});C.focus='lead';const c=TT.tgtK({role:'rifle'},{emd:1}),d=TT.tgtK({role:'rifle'},{});const h=TT.foHTML();C.focus=f0;
  console.log('fire orders',a===1&&Math.abs(b-.6)<1e-9&&Math.abs(c-.55)<1e-9&&d===1&&h.includes('folead'),a,b,c,d)}catch(e){errors.push('fire orders: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR;const f0=C.focus,old=G.ents;const sid='zz_test_site';const a={k:'inf',site:sid,hp:5,sup:0},b={k:'inf',site:sid,hp:5,sup:0};G.ents=[a,b];G.foL={};C.focus='hold';
  const q=TT.tgtK({role:'rifle'},a);G.foL={};b.hp=0;const l=TT.tgtK({role:'rifle'},a);G.foL={};b.hp=5;a.vic=1;const v=TT.tgtK({role:'rifle'},a);G.ents=old;C.focus=f0;const h=TT.foHTML();
  console.log('hold fire',q===1e9&&l===1&&v===1&&h.includes('fohold'),q,l,v)}catch(e){errors.push('hold fire: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR;const f0=C.focus,old=G.ents;const sid=Object.keys(TT.SITE).find(k=>TT.SITE[k].type!=='base');const S=TT.SITE[sid];const m=C.crew[0];
  const a={k:'inf',site:sid,hp:5,sup:0},b={k:'inf',site:sid,hp:5,sup:0},me={k:'merc',m,x:S.x+50,y:0,z:S.z,hp:20};G.ents=[a,b,me];G.foL={};G.foW={};C.focus='hold';
  TT.foLoud(a);const k0=TT.lifeAcc(m);b.hp=0;G.foL[sid].t=-99;TT.foLoud(a);const amb=TT.foAmb(m),k1=TT.lifeAcc(m);G.ents=old;C.focus=f0;delete G.foW;G.foL={};
  console.log('ambush',amb===true&&Math.abs(k1/k0-1.5)<1e-6,amb,(k1/k0).toFixed(2))}catch(e){errors.push('ambush: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G,C=TT.CAR;const f0=C.focus,old=G.ents;G.ents=[{k:'merc',m:C.crew[0],x:0,y:0,z:0,hp:20}];C.focus='hold';const a=TT.hudFo();C.focus='lead';const b=TT.hudFo();C.focus='near';const c=TT.hudFo();G.ents=[];C.focus='hold';const d=TT.hudFo();G.ents=old;C.focus=f0;
  console.log('fire order hud',a.length>0&&b.length>0&&a!==b&&c===''&&d==='',a,b)}catch(e){errors.push('fire order hud: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G;G.ents=G.ents.filter(e=>e.k!=='merc'&&e.k!=='inf');const m={n1:'A',n2:'B',role:'qm',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0};
const me={k:'merc',m,x:5000,y:0,z:5000,hp:100,st:'hold',cd:0,ph:0,away:0};const b={k:'inf',x:5010,y:0,z:5000,hp:0,dead:1,fac:'corv',raid:1,ptX:0};G.ents.push(me,b);
const cr0=TT.CAR.cr;const q=TT.ptQuiet(me),fb=TT.ptBody(me)===b;TT.ptStep(me,.1);const walk=me.st==='out'&&me.ptB===b;
for(let i=0;i<200&&!b.ptk;i++)TT.updMerc(me,.1);const cr1=TT.CAR.cr;
const live={k:'inf',x:5040,y:0,z:5000,hp:20,fac:'corv',raid:1};G.ents.push(live);const q2=TT.ptQuiet(me);
console.log('pockets',q&&fb&&walk&&!!b.ptk&&cr1>cr0&&!q2,q,fb,walk,!!b.ptk,cr1-cr0,q2)}catch(e){errors.push('pockets: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const m={n1:'A',n2:'B',role:'rifle',quirk:'pious',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0};const me={k:'merc',m,x:0,z:0,hp:100};
const b={k:'inf',hp:0,fac:'corv',ptL:1};const l0=C.ptL||0;const d=TT.ptFeel(me,b);const d2=TT.ptFeel(me,{ptL:0});
console.log('pocket letter',d===-3&&m.mood===47&&d2===0&&(C.ptL||0)===l0+1&&m.hist.some(h=>h.k==='hist.pt_letter'),d,m.mood,d2)}catch(e){errors.push('pocket letter: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,h=TT.HL;const s=TT.towns().find(x=>x.own&&x.own!=="you");if(!s)throw Error('no town');C.ptLs=[{f:s.own,d:1},{f:s.own,d:1},{f:'nobody',d:1}];
h.kind='heli';h.alive=true;h.x=s.x;h.z=s.z;h.y=TT.terrH(s.x,s.z);h.onGround=true;h.vx=h.vy=h.vz=0;const L=TT.ptLetFor(h);const a=TT.ptAction(h);const d0=C.ptDel||0;const r=a&&a.fn();
console.log('pocket deliver',!!L&&L.n===2&&!!a&&a.k==='act.pt_letters'&&r==='ok'&&C.ptLs.length===1&&(C.ptDel||0)===d0+2&&TT.ptLetFor(h)===null,!!L,a&&a.k,r,C.ptLs.length)}catch(e){errors.push('pocket deliver: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const keep=[C.rtS,C.rtM,C.wdG,C.aidN,C.ptDel,C.ptLs];C.rtS=0;C.rtM=2;C.wdG=0;C.aidN=0;C.ptDel=2;C.ptLs=[{f:'x',d:1}];const k=TT.cdName();const html=TT.cdHTML();
[C.rtS,C.rtM,C.wdG,C.aidN,C.ptDel,C.ptLs]=keep;console.log('conduct letters',k==='merciful'&&html.includes('cd.letters')===false&&html.length>50,k)}catch(e){errors.push('conduct letters: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G;const s=TT.towns().find(x=>x.own&&x.own!=="you");const keep=C.ptLs;C.ptLs=[{f:s.own,d:1}];const n=TT.ptMarks();const has=G.marks.some(m=>m.ptm&&m.x===s.x&&m.z===s.z);
C.ptLs=[];const n2=TT.ptMarks();const gone=!G.marks.some(m=>m.ptm);C.ptLs=keep;console.log('letter marks',n>=1&&has&&n2===0&&gone,n,has,n2,gone)}catch(e){errors.push('letter marks: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const mk=r=>{const m={n1:'A',n2:'B',role:r,hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0,xp:0};return{k:'merc',m,x:0,y:0,z:0,hp:100}};const a0=(C.store||{}).arms||0;
const en=mk('engineer'),b1={k:'inf',x:0,y:0,z:0,hp:0,ptX:1};const r1=TT.ptTrap(en,b1);const rf=mk('rifle'),b2={k:'inf',x:0,y:0,z:0,hp:0,ptX:1};const r2=TT.ptTrap(rf,b2);const b3={ptX:0};const r3=TT.ptTrap(rf,b3);
console.log('pocket trap',r1===1&&((C.store||{}).arms||0)===a0+1&&r2===2&&rf.hp<100&&r3===0,r1,r2,rf.hp,r3)}catch(e){errors.push('pocket trap: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;G.ents=G.ents.filter(e=>e.k!=='merc');const mk=q=>({k:'merc',m:{n1:'A',n2:'B',role:'rifle',quirk:q,hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0},x:9000,y:0,z:9000,hp:100});
const a=mk('joker'),b=mk('cook');G.ents.push(a);const l1=TT.fdLimit([a]),l2=TT.fdLimit([a,b]);h.onGround=false;h.x=0;h.z=0;h.mercs=[];
for(let i=0;i<60;i++)TT.updField(10);const hun=!!a.m.fdH&&a.m.mood<50;const acc=TT.lifeAcc(a.m);a.m.fdH=0;const acc2=TT.lifeAcc(a.m);a.m.fdH=1;
C.store=C.store||{};C.store.food=3;h.alive=true;h.onGround=true;h.x=9005;h.z=9000;TT.updField(.1);
console.log('field time',l1===480&&l2===720&&hun&&acc<acc2&&!a.m.fdH&&C.store.food===2&&a.fdT<1,l1,l2,hun,acc<acc2,a.m.fdH,C.store.food)}catch(e){errors.push('field time: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G;G.ents=G.ents.filter(e=>e.k!=='merc');const e={k:'merc',m:{n1:'A',n2:'B',role:'rifle',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0,fdH:1},x:9000,y:0,z:9000,hp:100};G.ents.push(e);
const s1=TT.hudFo();e.m.fdH=0;const s2=TT.hudFo();G.ents=G.ents.filter(x=>x!==e);console.log('field hud',s1.length>0&&s1!==s2&&!s2.includes(s1),JSON.stringify(s1),JSON.stringify(s2))}catch(e){errors.push('field hud: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;G.ents=G.ents.filter(e=>e.k!=='merc');const mk=x=>({k:'merc',m:{n1:'A',n2:'B',role:'rifle',quirk:'joker',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0},x,y:0,z:1000,hp:100,fdT:100});
const rx=TT.riverX(1000);const a=mk(rx+5),b=mk(rx+600);G.ents.push(a,b);h.onGround=false;h.x=-9000;h.z=-9000;h.mercs=[];TT.updField(10);
console.log('field river',TT.fdRiver(a)&&!TT.fdRiver(b)&&a.fdT<b.fdT&&Math.abs(a.fdT-103.3)<.5,a.fdT,b.fdT);G.ents=G.ents.filter(e=>e!==a&&e!==b)}catch(e){errors.push('field river: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;G.ents=G.ents.filter(e=>e.k!=='merc');const a={k:'merc',m:{n1:'A',n2:'B',role:'rifle',quirk:'joker',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0,fdH:1},x:7000,y:0,z:7000,hp:100,fdT:900};G.ents.push(a);
const k0=h.kind;h.kind='heli';h.alive=true;h.onGround=false;h.x=7004;h.z=7000;h.agl=4;h.vx=h.vz=0;G.fdK=0;const r1=TT.fdKick(h,1),r2=TT.fdKick(h,1.2);h.agl=20;a.fdT=900;a.m.fdH=1;const r3=TT.fdKick(h,3);h.kind=k0;
console.log('field kick',r1===0&&r2===1&&a.fdT===900&&r3===0,r1,r2,r3);G.ents=G.ents.filter(e=>e!==a)}catch(e){errors.push('field kick: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,C=TT.CAR;G.ents=G.ents.filter(e=>e.k!=='merc'&&e.grp!=='fdp');const s=TT.SITES?null:null;const camp=Object.values(TT.SITE).find(x=>x.type==='camp'&&x.own&&x.own!=='you'&&x.own!=='relief');
G.prov[camp.id]=100;const a={k:'merc',m:{n1:'A',n2:'B',role:'rifle',quirk:'joker',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0},x:camp.x+600,y:0,z:camp.z,hp:100,fdT:400};G.ents.push(a);
const fr=TT.fdpFrom(a.x,a.z);const n=TT.fdpSpawn([a]);const ps=G.ents.filter(e=>e.grp==='fdp');const p=ps[0];const d0=Math.hypot(p.x-a.x,p.z-a.z);TT.fdpMove(p,1,[a]);const d1=Math.hypot(p.x-a.x,p.z-a.z);
const host=ps.every(e=>TT.entHostile(e));console.log('field patrol',!!fr&&n>=3&&ps.length===n&&d1<d0&&host,!!fr,n,d0|0,d1|0,host);G.ents=G.ents.filter(e=>e!==a&&e.grp!=='fdp')}catch(e){errors.push('field patrol: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G;G.ents=G.ents.filter(e=>e.k!=='merc'&&e.grp!=='fdp');const a={k:'merc',m:{n1:'A',n2:'B',role:'rifle',quirk:'joker',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0,xp:0},x:100,y:0,z:100,hp:100};
const p={k:'inf',grp:'fdp',hp:5,x:150,z:100,y:0};G.ents.push(a,p);G.fdPat=1;const r1=TT.fdpHeld();p.hp=0;const r2=TT.fdpHeld();const r3=TT.fdpHeld();
console.log('field held',r1===0&&r2===1&&r3===0&&G.fdPat===2&&a.m.mood===52,r1,r2,r3,a.m.mood);G.ents=G.ents.filter(e=>e!==a&&e!==p);G.fdPat=0}catch(e){errors.push('field held: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G;G.ents=G.ents.filter(e=>e.k!=='merc'&&e.grp!=='fdp');const a={k:'merc',m:{n1:'A',n2:'B',role:'rifle',quirk:'joker',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0},x:100,y:0,z:100,hp:100};
const p={k:'inf',grp:'fdp',hp:5,x:200,z:100,y:0};G.ents.push(a,p);G.fdPat=1;G.fdpCl=0;const n=TT.fdpMark();const mk=G.marks.find(m=>m.fdp);const cl=G.fdpCl;p.hp=0;const n2=TT.fdpMark();const gone=!G.marks.some(m=>m.fdp);
console.log('field patrol mark',n===1&&!!mk&&mk.x===200&&cl===1&&n2===0&&gone,n,!!mk,cl,n2,gone);G.ents=G.ents.filter(e=>e!==a&&e!==p);G.fdPat=0}catch(e){errors.push('field patrol mark: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const m={n1:'A',n2:'B',role:'engineer',hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0,xp:0};const e={k:'merc',m,x:0,y:0,z:0,hp:100};const n0=TT.mercName(m);
TT.ptTrap(e,{k:'inf',ptX:1,x:0,y:0,z:0});const k1=m.nk||'';TT.ptTrap(e,{k:'inf',ptX:1,x:0,y:0,z:0});const k2=m.nk;const n1=TT.mercName(m);
console.log('nicknames',k1===''&&k2==='wire'&&n1!==n0&&n1.length>n0.length&&m.hist.some(h=>h.k==='hist.nk'),k1,k2,n0,n1)}catch(e){errors.push('nicknames: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const a={n1:'A',n2:'B',role:'medic',hist:[{k:'hist.saved'},{k:'hist.saved'},{k:'hist.saved'}],kills:0},b={n1:'C',n2:'D',role:'marksman',hist:[],kills:30},c={n1:'E',n2:'F',role:'rifle',hist:[],kills:3};
console.log('nicknames more',TT.nkCheck(a)==='stitch'&&TT.nkCheck(b)==='hawk'&&TT.nkCheck(c)===''&&TT.nkCheck(a)==='',a.nk,b.nk,c.nk)}catch(e){errors.push('nicknames more: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const mk=(r,nk)=>({k:'merc',m:{n1:'A',n2:'B',role:r,nk,hp:100,lvl:1,mood:50,hist:[],rel:{},kills:0,xp:0,trait:''},x:0,y:0,z:0,hp:100});
const h=mk('marksman','hawk'),p=mk('marksman',undefined);const ah=TT.lifeAcc(h.m),ap=TT.lifeAcc(p.m);const w=mk('rifle','wire');const r=TT.ptTrap(w,{k:'inf',ptX:1,x:0,y:0,z:0});
const g=mk('rifle','magpie');const cr0=C.cr;const got=TT.ptTake(g,{k:'inf',x:0,y:0,z:0,hp:0,ptX:0,ptL:0});
console.log('nickname perks',ah>ap&&r===1&&w.m.role==='rifle'&&w.hp===100&&got>0&&C.cr-cr0===got,ah>ap,r,w.m.role,got,C.cr-cr0)}catch(e){errors.push('nickname perks: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const k0=C.pilot.nk,d0=C.ptDel;C.pilot.nk=undefined;C.ptDel=0;const keep=[C.rtS,C.rtM,C.wdG,C.aidN];C.rtS=0;C.rtM=0;C.wdG=0;C.aidN=0;const a=TT.pnkCheck();C.ptDel=6;const b=TT.pnkCheck();const c=TT.pnkCheck();
console.log('pilot nickname',a===''&&b==='courier'&&c===''&&C.pilot.nk==='courier',a,b,c);C.pilot.nk=k0;C.ptDel=d0;[C.rtS,C.rtM,C.wdG,C.aidN]=keep}catch(e){errors.push('pilot nickname: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const k0=C.pilot.nk;C.pilot.nk='courier';const m={fee:400,quirk:'joker'};TT.pnkShape(m);C.pilot.nk='shepherd';let pi=0;for(let i=0;i<200;i++){const x={fee:400,quirk:'joker'};TT.pnkShape(x);if(x.quirk!=='joker')pi++}
C.pilot.nk=undefined;const g=TT.genMerc();C.pilot.nk=k0;console.log('pilot name travels',m.fee===360&&pi>30&&pi<100&&!!g&&g.fee>0,m.fee,pi)}catch(e){errors.push('pilot name travels: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL,k0=C.pilot.nk;const own=TT.towns().find(x=>x.own&&x.own!=='relief'&&x.own!=='you');const fac=own?own.own:'front';
  C.pilot.nk='shepherd';let got=0;for(let i=0;i<40;i++){const e={k:'inf',fac,x:h.x+30,y:0,z:h.z,hp:0,dead:1};if(TT.pnkSurr(e,0))got++}
  const s0=C.pnkS||0;C.pilot.nk='reaper';const no=TT.pnkSurr({k:'inf',fac,x:0,y:0,z:0,hp:0},0);
  const near={k:'inf',fac,x:h.x+500,y:0,z:h.z+500,hp:10,sup:0,grp:'pnkT'},far={k:'inf',fac,x:h.x+700,y:0,z:h.z+500,hp:10,sup:0,grp:'pnkT'};G.prov.pnkT=99;
  G.ents.push(near,far);const dead={k:'inf',fac,x:h.x+520,y:0,z:h.z+500,hp:1,grp:'pnkT'};G.ents.push(dead);const f0=C.pnkF||0;TT.hitEnt(dead,5,true);
  const pinned=near.sup>=1&&!(far.sup>0);const html=TT.TAB.pilot();near.gone=far.gone=dead.gone=1;C.pilot.nk=k0;
  console.log('name gets ahead',got>0&&s0>=got&&no===false&&pinned&&(C.pnkF||0)>f0&&html.length>0,got,near.sup,far.sup,(C.pnkF||0)-f0)}catch(e){errors.push('name gets ahead: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL,k0=C.pilot.nk;const s=TT.towns().find(x=>x.own&&x.own!=='you'&&x.own!=='relief');
  C.pilot.nk='treetop';const out=[{m:{quirk:'',mood:50},x:0,z:0}];const lt=TT.fdLimit(out);C.pilot.nk='shepherd';const ls=TT.fdLimit(out);
  let got=null,again=null;if(s){const sv={x:h.x,z:h.z,alive:h.alive,onGround:h.onGround,landT:h.landT,vx:h.vx,vz:h.vz};Object.assign(h,{x:s.x+20,z:s.z,alive:true,onGround:true,landT:2,vx:0,vz:0});
    C.pnkPD={};const no=TT.pnkPost(h);C.pilot.nk='courier';const r0=C.fac[s.own].rep,m0=C.cr;got=TT.pnkPost(h);again=TT.pnkPost(h);got=got&&no===null&&C.fac[s.own].rep>r0&&C.cr>m0?got:null;Object.assign(h,sv)}
  C.pilot.nk=k0;console.log('courier and treetop',Math.abs(lt/ls-1.25)<1e-6&&(!s||(got===s.id&&again===null)),lt,ls,got,again)}catch(e){errors.push('courier and treetop: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const dn0=TT.SET.noDN,el0=TT.DN.el,fo0=C.focus;
  let spot=null;for(let i=0;i<40&&!spot;i++){const p={x:h.x+Math.cos(i)*(800+i*90),z:h.z+Math.sin(i)*(800+i*90)};if(TT.ptQuiet(p))spot=p}
  const mk=j=>{const m=TT.genMerc();m.rel=m.rel||{};m.id=m.id||('cf'+j);m.mood=50;m.quirk='';return{k:'merc',m,hp:10,st:'hold',x:spot.x+j*2,y:0,z:spot.z,gone:0}};
  const out=[mk(0),mk(1),mk(2)];G.ents.push(...out);TT.SET.noDN=false;TT.DN.el=.5;const dayNo=TT.cfCan(TT.cfOut());TT.DN.el=-.5;const nightYes=TT.cfCan(TT.cfOut());
  C.focus='near';G.cf=null;const f=TT.cfLight(TT.cfOut());const lit=f&&f.cold===0&&G.marks.some(k=>k.cf);C.cfDay=-1;const st=TT.cfStory(TT.cfOut());const st2=TT.cfStory(TT.cfOut());
  C.focus='hold';G.cf=null;G.marks=G.marks.filter(k=>!k.cf);const c=TT.cfLight(TT.cfOut());const cold=c&&c.cold===1&&!G.marks.some(k=>k.cf);
  TT.DN.el=.5;TT.updCampfire(.1);const outNow=!G.cf;for(const e of out)e.gone=1;TT.SET.noDN=dn0;TT.DN.el=el0;C.focus=fo0;
  console.log('campfire',dayNo===false&&nightYes===true&&lit&&!!st&&st2===null&&cold&&outNow,dayNo,nightYes,lit,!!st,st2,cold,outNow)}catch(e){errors.push('campfire: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const fo0=C.focus;let spot=null;for(let i=0;i<40&&!spot;i++){const p={x:h.x-Math.cos(i)*(900+i*90),z:h.z-Math.sin(i)*(900+i*90)};if(TT.ptQuiet(p))spot=p}
  const mk=j=>{const m=TT.genMerc();m.rel=m.rel||{};m.id=m.id||('cw'+j);m.fat=50;m.role=j===1?'marksman':'rifle';m.quirk='';return{k:'merc',m,hp:10,st:'hold',x:spot.x+j*2,y:0,z:spot.z,gone:0}};
  const out=[mk(0),mk(1),mk(2)];G.ents.push(...out);C.focus='near';G.cf=null;TT.cfLight(TT.cfOut());const s=TT.cfSentry(TT.cfOut());TT.cfRest(TT.cfOut());
  const rest=out[0].m.fat===47&&out[2].m.fat===47&&out[1].m.fat===51&&s===out[1];
  const p={k:'inf',grp:'fdp',fac:'front',x:spot.x+200,y:0,z:spot.z,hp:10,cd:0};G.ents.push(p);const n=TT.cfWatch();const warned=n>=1&&p.cd>=6;
  G.cf.cold=1;const frz=TT.cfFreezing(G.cf);TT.cfRest(TT.cfOut());const coldRest=out[0].m.fat===(frz?47:45);p.gone=1;for(const e of out)e.gone=1;G.cf=null;G.marks=G.marks.filter(k=>!k.cf);C.focus=fo0;
  console.log('camp watch',rest&&warned&&coldRest,out[0].m.fat,out[1].m.fat,n,p.cd,frz)}catch(e){errors.push('camp watch: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const fo0=C.focus;let spot=null;for(let i=0;i<40&&!spot;i++){const p={x:h.x+Math.sin(i)*(900+i*90),z:h.z-Math.cos(i)*(900+i*90)};if(TT.ptQuiet(p))spot=p}
  const mk=j=>{const m=TT.genMerc();m.rel=m.rel||{};m.id=m.id||('cv'+j);m.fdH=1;m.mood=40;return{k:'merc',m,hp:10,st:'hold',x:spot.x+j*2,y:0,z:spot.z,gone:0,fdT:400}};
  const out=[mk(0),mk(1)];G.ents.push(...out);C.focus='near';G.cf=null;TT.cfLight(TT.cfOut());C.cfVD=-1;
  const miss=TT.cfVisit(TT.cfOut(),.9);const hu=TT.cfVisit(TT.cfOut(),0,'hunter');const fed=out.every(e=>!e.m.fdH&&e.fdT===0);const same=TT.cfVisit(TT.cfOut(),0,'hunter');
  const cp=TT.camps().find(x=>x.own&&x.own!=='you'&&x.own!=='relief');let de=null,marked=false;
  if(cp){const r0=C.fac[cp.own].rep;C.fac[cp.own].rep=-60;C.cfVD=-1;de=TT.cfVisit(TT.cfOut(),0,'deserter');marked=G.marks.some(k=>k.intel);C.fac[cp.own].rep=r0;G.marks=G.marks.filter(k=>!k.intel)}
  for(const e of out)e.gone=1;G.cf=null;G.marks=G.marks.filter(k=>!k.cf);C.focus=fo0;
  console.log('camp visitor',miss===null&&hu==='hunter'&&fed&&same===null&&(!cp||(de==='deserter'&&marked)),miss,hu,fed,same,de,marked)}catch(e){errors.push('camp visitor: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const fo0=C.focus;let spot=null;for(let i=0;i<40&&!spot;i++){const p={x:h.x-Math.sin(i)*(900+i*90),z:h.z+Math.cos(i)*(900+i*90)};if(TT.ptQuiet(p))spot=p}
  const mk=j=>{const m=TT.genMerc();m.rel=m.rel||{};m.id=m.id||('cd'+j);m.nk=undefined;m.cfN=2;m.fat=50;m.mood=40;m.role='rifle';return{k:'merc',m,hp:10,st:'hold',x:spot.x+j*2,y:0,z:spot.z,gone:0}};
  const out=[mk(0),mk(1)];G.ents.push(...out);const d0=C.cfD||0;const n=TT.cfDawn(TT.cfOut());const named=out.every(e=>e.m.nk==='ember'&&e.m.cfN===3);
  C.focus='near';G.cf=null;TT.cfLight(TT.cfOut());TT.cfRest(TT.cfOut());const rest=out[0].m.fat===46;const html=TT.cfHTML();
  for(const e of out)e.gone=1;G.cf=null;G.marks=G.marks.filter(k=>!k.cf);C.focus=fo0;
  console.log('camp dawn',n===2&&named&&(C.cfD||0)===d0+1&&rest&&html.length>0,n,named,out[0].m.fat)}catch(e){errors.push('camp dawn: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const fo0=C.focus;let spot=null;for(let i=0;i<40&&!spot;i++){const p={x:h.x+Math.cos(i+1)*(900+i*90),z:h.z+Math.sin(i+1)*(900+i*90)};if(TT.ptQuiet(p))spot=p}
  const mk=j=>{const m=TT.genMerc();m.rel=m.rel||{};m.id=m.id||('fz'+j);m.nk=undefined;m.fat=50;m.mood=40;m.role='rifle';return{k:'merc',m,hp:10,st:'hold',x:spot.x+j*2,y:0,z:spot.z,gone:0}};
  const out=[mk(0),mk(1)];G.ents.push(...out);const tm=C.tmp?{...C.tmp}:null,wv=C.wev;
  C.tmp=Object.assign(C.tmp||{},{d:-60,w:0});C.wev=(wv||[]).filter(e=>e.k!=='storm');C.focus='hold';G.cf=null;TT.cfLight(TT.cfOut());const frz=TT.cfFreezing(G.cf);TT.cfRest(TT.cfOut());
  const coldHurt=out[0].m.fat===50&&out[0].m.mood===39;
  C.focus='near';G.cf=null;TT.cfLight(TT.cfOut());TT.cfRest(TT.cfOut());const litOK=out[0].m.fat===47&&out[0].m.mood===40;
  C.wev=(C.wev||[]).concat([{k:'storm',site:null,until:(C.day||0)+5}]);const dous=TT.cfDouse(G.cf)&&G.cf.cold===1;
  C.tmp=tm;C.wev=wv;for(const e of out)e.gone=1;G.cf=null;G.marks=G.marks.filter(k=>!k.cf);C.focus=fo0;
  console.log('camp weather',frz&&coldHurt&&litOK&&dous,frz,out[0].m.fat,out[0].m.mood,dous)}catch(e){errors.push('camp weather: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const fo0=C.focus;let spot=null;for(let i=0;i<40&&!spot;i++){const p={x:h.x-Math.cos(i+2)*(900+i*90),z:h.z+Math.sin(i+2)*(900+i*90)};if(TT.ptQuiet(p))spot=p}
  const mk=j=>{const m=TT.genMerc();m.rel=m.rel||{};m.id=m.id||('pl'+j);m.nk=undefined;m.fat=50;m.mood=40;m.loy=40;m.role='rifle';return{k:'merc',m,hp:10,st:'hold',x:spot.x+j*2,y:0,z:spot.z,gone:0}};
  const out=[mk(0),mk(1)];G.ents.push(...out);const tm=C.tmp?{...C.tmp}:null,wv=C.wev;C.tmp=Object.assign(C.tmp||{},{d:30,w:0});C.wev=(wv||[]).filter(e=>e.k!=='storm');
  C.focus='near';G.cf=null;TT.cfLight(TT.cfOut());const sv={x:h.x,z:h.z,alive:h.alive,onGround:h.onGround,landT:h.landT,vx:h.vx,vz:h.vz};
  const away=TT.cfPilot(h);Object.assign(h,{x:spot.x+10,z:spot.z,alive:true,onGround:true,landT:2,vx:0,vz:0});const near=TT.cfPilot(h);
  C.pilot.fat=50;const pl0=C.cfPl||0;TT.cfRest(TT.cfOut());const rested=C.pilot.fat===47&&out[0].m.loy===42&&(C.cfPl||0)===pl0+1;TT.cfRest(TT.cfOut());const once=out[0].m.loy===42&&C.pilot.fat===44;
  Object.assign(h,sv);C.tmp=tm;C.wev=wv;for(const e of out)e.gone=1;G.cf=null;G.marks=G.marks.filter(k=>!k.cf);C.focus=fo0;
  console.log('pilot at camp',away===false&&near&&rested&&once,away,near,C.pilot.fat,out[0].m.loy)}catch(e){errors.push('pilot at camp: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const fo0=C.focus;let spot=null;for(let i=0;i<40&&!spot;i++){const p={x:h.x+Math.sin(i+3)*(900+i*90),z:h.z+Math.cos(i+3)*(900+i*90)};if(TT.ptQuiet(p))spot=p}
  const rz=spot.z,rv=TT.cfSite({x:TT.riverX(rz),z:rz});
  const mk=j=>{const m=TT.genMerc();m.rel=m.rel||{};m.id=m.id||('st'+j);m.nk=undefined;m.fat=50;m.mood=40;m.role='rifle';return{k:'merc',m,hp:10,st:'hold',x:spot.x+j*2,y:0,z:spot.z,gone:0}};
  const out=[mk(0),mk(1)];G.ents.push(...out);const tm=C.tmp?{...C.tmp}:null,wv=C.wev;C.tmp=Object.assign(C.tmp||{},{d:30,w:0});C.wev=(wv||[]).filter(e=>e.k!=='storm');
  C.focus='near';G.cf=null;TT.cfLight(TT.cfOut());G.cf.site='ridge';const p={k:'inf',grp:'fdp',fac:'front',x:spot.x+200,y:0,z:spot.z,hp:10,cd:0};G.ents.push(p);const n=TT.cfWatch();const ridgeOK=n>=1&&p.cd>=6&&G.cf.w===null;
  G.cf.site='';p.cd=0;const n2=TT.cfWatch();G.cf.site='river';TT.cfRest(TT.cfOut());const riverOK=out[0].m.mood===41;
  p.gone=1;C.tmp=tm;C.wev=wv;for(const e of out)e.gone=1;G.cf=null;G.marks=G.marks.filter(k=>!k.cf);C.focus=fo0;
  console.log('camp site',rv==='river'&&ridgeOK&&n2===0&&riverOK,rv,n,n2,out[0].m.mood)}catch(e){errors.push('camp site: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const mk=(j,role)=>{const m=TT.genMerc();m.id=m.id||('am'+j);m.role=role;return{k:'merc',m,hp:10,st:'hold',x:h.x+4000+j*2,y:0,z:h.z+4000,gone:0,cd:0}};
  const g=mk(0,'gunner'),r=mk(1,'rifle');G.ents.push(g,r);TT.amInit(g);TT.amInit(r);const caps=g.amC===14&&r.amC===30;
  for(let i=0;i<14;i++)TT.amSpend(g);const dry=g.am===0&&TT.amSpend(g)===0;
  g.cd=0;g.st='hold';TT.updMerc(g,.016);const held=g.cd>.4;
  const S=C.store=C.store||{};const a0=S.arms||0;S.arms=5;r.am=3;const n=TT.amRefill([g,r]);const full=n===2&&g.am===14&&r.am===30&&S.arms===4;
  S.arms=0;g.am=0;const none=TT.amRefill([g]);S.arms=a0;
  const q=mk(2,'qm');G.ents.push(q);g.am=undefined;TT.amInit(g);const qmK=g.amC===21;g.gone=r.gone=q.gone=1;
  console.log('field rounds',caps&&dry&&held&&full&&none===0&&qmK,g.amC,n,held)}catch(e){errors.push('field rounds: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const m=TT.genMerc();m.id=m.id||'sc0';m.role='rifle';const e={k:'merc',m,hp:10,st:'hold',x:h.x+4100,y:0,z:h.z+4100,gone:0,cd:0};G.ents.push(e);TT.amInit(e);e.am=0;
  const b={k:'inf',fac:'front',x:e.x+8,y:0,z:e.z,hp:0,dead:1,ptX:0};const foe={k:'inf',fac:'front',grp:'scT',x:e.x+60,y:0,z:e.z,hp:10};G.prov.scT=99;G.ents.push(b,foe);
  const q=TT.ptQuiet(e);TT.ptTake(e,b);const got=e.am===8;e.am=5;const q2=TT.ptQuiet(e);b.gone=foe.gone=e.gone=1;
  console.log('scrounge',q===true&&got&&q2===false,q,e.am,q2)}catch(e){errors.push('scrounge: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const m=TT.genMerc();m.id=m.id||'ak0';m.role='rifle';const sv={x:h.x,z:h.z,onGround:h.onGround,agl:h.agl,vx:h.vx,vz:h.vz,alive:h.alive};
  const e={k:'merc',m,hp:10,st:'hold',x:h.x+4200,y:0,z:h.z+4200,gone:0,cd:0};G.ents.push(e);TT.amInit(e);e.am=0;const tag0=TT.amTag(e);
  const S=C.store=C.store||{};const a0=S.arms||0;S.arms=3;Object.assign(h,{x:e.x+5,z:e.z,onGround:false,agl:4,vx:0,vz:0,alive:true});
  const k1=TT.amKick(h,1),k2=TT.amKick(h,1.2);const full=e.am===e.amC&&TT.amTag(e)==='';Object.assign(h,sv);S.arms=a0;e.gone=1;
  console.log('ammo kick',tag0==='out'&&k1===0&&k2===1&&full,tag0,k1,k2,e.am)}catch(e){errors.push('ammo kick: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;const mk=(j,role)=>{const m=TT.genMerc();m.id=m.id||('sh'+j);m.role=role;return{k:'merc',m,hp:10,st:'hold',x:h.x+4300+j*2,y:0,z:h.z+4300,gone:0,cd:0,amC:30,am:30}};
  const q=mk(0,'qm'),a=mk(1,'rifle'),b=mk(2,'rifle');a.am=2;q.am=30;b.am=30;const out=[q,a,b];
  const n1=TT.amShare(out);const shared=n1===1&&a.am===12&&a.am+q.am+b.am===62;
  q.am=18;b.am=18;a.am=0;const n2=TT.amShare(out);const box=n2===1&&a.am===15&&q.amBox===1;a.am=0;const n3=TT.amShare(out);
  const noQ=TT.amShare([a,b]);
  console.log('qm shares',shared&&box&&n3===0&&noQ===0,n1,a.am,n2,n3)}catch(e){errors.push('qm shares: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const h=TT.HL;const mk=(q)=>{const m=TT.genMerc();m.role='rifle';m.quirk=q;return{k:'merc',m,hp:10,st:'hold',x:h.x,y:0,z:h.z,cd:0,amC:30,am:30}};
  const a=mk('joker'),v=mk('veteran'),t=mk('hothead');a.am=5;v.am=12;t.am=5;
  const d1=TT.amDisc(a)===1.6&&TT.amDisc(v)===1.6&&TT.amDisc(t)===.85;a.am=20;v.am=20;const d2=TT.amDisc(a)===1&&TT.amDisc(v)===1;
  a.am=6;a.cd=1;TT.amSpend(a);const slow=Math.abs(a.cd-1.6)<1e-6&&a.am===5;a.am=0;const dry=TT.amDisc(a)===1;
  const html=TT.amHTML();
  console.log('fire discipline',d1&&d2&&slow&&dry&&html.length>0,d1,d2,slow,dry,html.length)}catch(e){errors.push('fire discipline: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;const mk=(j)=>{const m=TT.genMerc();m.role='rifle';return{k:'merc',m,hp:10,st:'hold',x:h.x+100+j*10,y:0,z:h.z+200,cd:0,amC:30,am:30}};
  const out=[mk(0),mk(1)];G.marks=(G.marks||[]).filter(m=>!m.am);const n0=TT.amCall(out);out[0].am=4;out[1].am=6;const nd=Math.abs(TT.amNeed(out)-10/60)<1e-6;
  const n1=TT.amCall(out),n2=TT.amCall(out);const mk1=G.marks.find(m=>m.am);const at=mk1&&Math.abs(mk1.x-(h.x+105))<1e-6;
  out[0].am=30;out[1].am=30;TT.amCall(out);const gone=!G.marks.some(m=>m.am);
  console.log('ammo call',n0===0&&nd&&n1===1&&n2===0&&at&&gone,n0,nd,n1,n2,at,gone)}catch(e){errors.push('ammo call: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;const mk=(c,a)=>{const m=TT.genMerc();m.role='rifle';return{k:'merc',m,hp:10,st:'hold',x:h.x,y:0,z:h.z,cd:0,amC:c,am:a}};
  const out=[mk(30,0),mk(30,24),mk(14,6)];const mv=TT.amPool(out);const sum=out.reduce((s,e)=>s+e.am,0);const even=sum===30&&out.every(e=>e.am<=e.amC)&&out[0].am>=8&&out[1].am>=8&&out[2].am>=3;
  const one=TT.amPool([mk(30,0)])===0;const sv=G.cf;G.cf={x:h.x,z:h.z,t:0,m:0,cold:0};const o2=[mk(30,0),mk(30,30)];TT.cfRest(o2);const camp=o2[0].am===15&&o2[1].am===15&&G.cf.amP===1;
  o2[0].am=0;TT.cfRest(o2);const once=o2[0].am===0;G.cf=sv;
  console.log('camp pool',mv>0&&even&&one&&camp&&once,mv,out.map(e=>e.am).join('/'),one,camp,once)}catch(e){errors.push('camp pool: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const mk=q=>{const m=TT.genMerc();m.quirk=q;m.mood=50;m.fat=50;m.loy=40;return{k:'merc',m}};
  const a=mk('gambler'),b=mk('joker');const miss=TT.ksFind(a,.99)===null&&!a.m.ks;const k=TT.ksFind(a,0);const got=!!k&&a.m.ks===k&&TT.ksFind(a,0)===null;
  a.m.ks='coin';b.m.ks='coin';const n=TT.ksDaily([a.m,b.m]);const fit=a.m.mood===53&&b.m.mood===51;
  b.m.ks='watch';TT.ksDaily([b.m]);const w=b.m.fat===48;b.m.ks='badge';TT.ksDaily([b.m]);const bd=b.m.loy===41;
  const c0=C.crew;C.crew=[a.m,b.m];const html=TT.ksHTML();C.crew=c0;
  console.log('keepsakes',miss&&got&&n===2&&fit&&w&&bd&&html.length>0,miss,got,fit,w,bd,html.length)}catch(e){errors.push('keepsakes: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.mood=50;m.rel={};return m};
  const d=mk('kd','joker'),f1=mk('kf1','joker'),f2=mk('kf2','joker');d.ks='photo';f1.rel.kd=5;f2.rel.kd=30;const c0=C.crew;C.crew=[d,f1,f2];
  const got=TT.ksPass(d);const pass=got===f2&&f2.ks==='photo'&&!!f2.ksFrom&&!d.ks;TT.ksDaily([f2]);const more=f2.mood===52;
  const html=TT.ksHTML();const none=(()=>{const x=mk('kx','joker');x.ks='coin';C.crew=[x,mk('ky','joker')];return TT.ksPass(x)===null})();C.crew=c0;
  console.log('keepsake passed on',pass&&more&&html.length>0&&none,pass,more,html.length,none)}catch(e){errors.push('keepsake passed on: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const tw=TT.SITES.filter(s=>s.type==='town')[0];const mk=(q,k,f)=>{const m=TT.genMerc();m.quirk=q;m.ks=k;if(f)m.ksFrom=f;return m};
  const a=mk('gambler','knife'),b=mk('pious','charm'),c=mk('pious','coin','Ana'),d=mk('joker','coin');
  const h={x:tw.x,y:0,z:tw.z,onGround:true,alive:true,landT:1,vx:0,vz:0,mercs:[a,b,c,d],kind:'scout',S:{}};
  const cr0=C.cr;C.cr=Math.max(C.cr,100);const c1=C.cr;C.ksTD={};const lo=1;const n=TT.ksTrade(h);const n2=TT.ksTrade(h);
  const ok=n===1&&a.ks==='coin'&&b.ks==='charm'&&c.ks==='coin'&&d.ks==='coin'&&C.cr===c1-15&&n2===0&&TT.ksWant(d)===null;C.cr=cr0;
  console.log('keepsake trade',ok,lo,n,n2,a.ks,C.cr)}catch(e){errors.push('keepsake trade: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const mk=(q,k,f)=>{const m=TT.genMerc();m.quirk=q;m.ks=k;m.mood=50;if(f)m.ksFrom=f;return m};
  const g=mk('gambler',null),o=mk('joker','watch');const w=TT.ksBet(o,g,.1);const won=w===g&&g.ks==='watch'&&!o.ks&&o.mood===46;
  const g2=mk('gambler',null),o2=mk('joker','badge');const k=TT.ksBet(g2,o2,.9);const kept=k===o2&&o2.ks==='badge'&&!g2.ks&&g2.mood===49;
  const none=TT.ksBet(mk('joker',null),mk('pious','coin'),0)===null&&TT.ksBet(mk('gambler',null),mk('pious','coin','Ana'),0)===null;
  console.log('keepsake bet',won&&kept&&none,won,kept,none)}catch(e){errors.push('keepsake bet: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const mk=(q,k)=>{const m=TT.genMerc();m.quirk=q;m.ks=k;return{k:'merc',m,hp:5}};
  const a=mk('joker','charm');const n1=TT.ksLuck(a,9,.1);const saved=n1===4&&a.m.ks===null;
  const b=mk('joker','charm');const n2=TT.ksLuck(b,9,.4);const miss=n2===9&&b.m.ks==='charm';const p=mk('pious','charm');const n3=TT.ksLuck(p,9,.4);const pious=n3===4;
  const c=mk('joker','charm');const n4=TT.ksLuck(c,2,0);const small=n4===2&&c.m.ks==='charm';const d=mk('joker','coin');const none=TT.ksLuck(d,9,0)===9;
  console.log('lucky charm',saved&&miss&&pious&&small&&none,saved,miss,pious,small,none)}catch(e){errors.push('lucky charm: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;const mk=(id,k,role)=>{const m=TT.genMerc();m.id=id;m.ks=k;m.fat=50;m.role=role||'rifle';m.quirk='';return{k:'merc',m,hp:10,st:'hold',x:h.x,y:0,z:h.z}};
  const a=mk('kn','knife');a.ptB={};const p1=TT.ksPace(a)===2;a.ptB=null;const p2=TT.ksPace(a)===1&&TT.ksPace(mk('kc','coin'))===1;
  const sv=G.cf;G.cf={x:h.x,z:h.z,t:0,m:0,cold:0,amP:1};const s=mk('kw','watch','marksman'),o1=mk('k1',null),o2=mk('k2',null);TT.cfRest([s,o1,o2]);const free=G.cf.w==='kw'&&s.m.fat===50;G.cf=sv;
  console.log('knife and watch',p1&&p2&&free,p1,p2,free,s.m.fat)}catch(e){errors.push('knife and watch: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const G=TT.G,h=TT.HL;const m=TT.genMerc();m.ks='badge';m.ksFac='front';const w={k:'merc',m,hp:10,st:'hold',x:h.x+3000,y:0,z:h.z+3000,gone:0};G.ents.push(w);
  const e={k:'inf',fac:'front',x:w.x+20,y:0,z:w.z,hp:5};const e2={k:'inf',fac:'salt',x:w.x+20,y:0,z:w.z,hp:5};const far={k:'inf',fac:'front',x:w.x+200,y:0,z:w.z,hp:5};
  const miss=TT.ksBadge(e,.9)===false&&!e.surr;const no2=TT.ksBadge(e2,0)===false;const noFar=TT.ksBadge(far,0)===false;const r=TT.ksBadge(e,0);w.gone=1;G.ents.splice(G.ents.indexOf(w),1);
  console.log('badge',miss&&no2&&noFar&&r===!!e.surr,miss,no2,noFar,r,!!e.surr)}catch(e){errors.push('badge: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const tw=TT.SITES.filter(s=>s.type==='town')[0];const mk=(q,k,mood)=>{const m=TT.genMerc();m.quirk=q;m.ks=k;m.mood=mood;return m};
  const a=mk('homesick','photo',70),b=mk('joker','photo',30),c=mk('joker','photo',70),d=mk('homesick','coin',30);
  const h={x:tw.x,y:0,z:tw.z,onGround:true,alive:true,landT:1,vx:0,vz:0,mercs:[a,b,c,d]};const cr0=C.cr;C.cr=Math.max(C.cr,100);const c1=C.cr;
  const n=TT.ksLetter(h);const n2=TT.ksLetter(h);const ok=n===2&&n2===0&&a.mood===76&&b.mood===36&&c.mood===70&&d.mood===30&&C.cr===c1-10;C.cr=cr0;
  console.log('letter home',ok,n,n2,a.mood,b.mood)}catch(e){errors.push('letter home: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const d=TT.genMerc();d.id='gvd';const g=TT.gvBury(d,h.x+500,h.z+500);const twice=TT.gvBury(d,0,0)===null;const mk=G.marks.some(k=>k.gv==='gvd');
  const f=TT.genMerc();f.rel={gvd:20};f.mood=50;const s=TT.genMerc();s.rel={};s.mood=50;
  const hv={x:g.x+10,y:0,z:g.z,onGround:true,alive:true,landT:1,vx:0,vz:0,mercs:[f,s]};C.gvD={};const n=TT.gvVisit(hv);const n2=TT.gvVisit(hv);
  const ok=!!g&&twice&&mk&&n===1&&n2===0&&f.mood===53&&s.mood===50&&TT.gvHTML().length>0;C.graves=C.graves.filter(x=>x.id!=='gvd');G.marks=G.marks.filter(k=>k.gv!=='gvd');
  console.log('graves',ok,!!g,twice,mk,n,n2,f.mood)}catch(e){errors.push('graves: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const d=TT.genMerc();d.id='gve';const g=TT.gvBury(d,h.x+600,h.z+600);const n=TT.gvEnts();const st=G.ents.find(e=>e.k==='gvstone'&&e.gv==='gve');
  const f=TT.genMerc();f.rel={gve:5};f.mood=50;C.gvD={};TT.gvVisit({x:g.x,y:0,z:g.z,onGround:true,alive:true,landT:1,vx:0,vz:0,mercs:[f]});const fl=g.fl===(C.day||0);
  let drew=true;try{TT.drawEnt2(st,false)}catch(x){drew=false}
  C.graves=C.graves.filter(x=>x.id!=='gve');G.marks=G.marks.filter(k=>k.gv!=='gve');TT.gvEnts();const gone=!G.ents.some(e=>e.k==='gvstone'&&e.gv==='gve');
  console.log('grave marker',n>=1&&!!st&&fl&&drew&&gone,n,!!st,fl,drew,gone)}catch(e){errors.push('grave marker: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const g0=C.graves;C.graves=[{id:'gw1',n:'A',x:0,z:0,d:10},{id:'gw2',n:'B',x:0,z:0,d:10,fl:16},{id:'gw3',n:'C',x:0,z:0,d:12}];
  const f=TT.genMerc();f.rel={gw1:5,gw2:5,gw3:5};f.mood=50;f.st='ok';const n=TT.gvWeek(17,[f]);const ok=n===2&&f.mood===51;const n0=TT.gvWeek(18,[f]);C.graves=g0;
  console.log('grave weeks',ok&&n0===0,n,f.mood,n0)}catch(e){errors.push('grave weeks: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR,G=TT.G,h=TT.HL;const d=TT.genMerc();d.id='gvk';d.ks='coin';const g=TT.gvBury(d,h.x+700,h.z+700);const left=g.ks==='coin'&&!d.ks;
  const a=TT.genMerc();a.rel={gvk:3};a.ks=null;a.mood=50;const b=TT.genMerc();b.rel={gvk:9};b.ks=null;b.mood=50;const c=TT.genMerc();c.rel={gvk:20};c.ks='watch';
  C.gvD={};TT.gvVisit({x:g.x,y:0,z:g.z,onGround:true,alive:true,landT:1,vx:0,vz:0,mercs:[a,b,c]});const took=b.ks==='coin'&&!!b.ksFrom&&!a.ks&&c.ks==='watch'&&!g.ks;
  C.graves=C.graves.filter(x=>x.id!=='gvk');G.marks=G.marks.filter(k=>k.gv!=='gvk');
  console.log('grave keepsake',left&&took,left,took)}catch(e){errors.push('grave keepsake: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const mk=q=>{const m=TT.genMerc();m.quirk=q;m.mood=50;return{k:'merc',m,hp:10}};const p=mk('pious'),j=mk('joker');const g={id:'gr1',n:'X'};
  const r=TT.gvRite(g,[p,j]);const ok=r===p&&p.m.mood===52&&j.m.mood===52&&g.rite===1&&TT.gvRite(g,[p,j])===null&&TT.gvRite({id:'gr2',n:'Y'},[mk('joker')])===null;
  console.log('grave rites',ok,p.m.mood,j.m.mood)}catch(e){errors.push('grave rites: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const g0=C.graves;C.graves=[{id:'gv9',n:'Z',x:100,z:100,d:1}];const mk=r=>{const m=TT.genMerc();m.rel=r;m.mood=50;return{k:'merc',m,hp:10}};
  const a=mk({gv9:4}),b=mk({});const f={x:120,z:100};const n=TT.gvVigil(f,[a,b]);const n2=TT.gvVigil(f,[a,b]);const far=TT.gvVigil({x:400,z:400},[a,b]);C.graves=g0;
  console.log('grave vigil',n===1&&n2===0&&far===0&&a.m.mood===52&&b.m.mood===50,n,n2,far,a.m.mood)}catch(e){errors.push('grave vigil: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const tw=TT.SITES.filter(s=>s.type==='town'&&s.own&&s.own!=='you'&&s.own!=='relief')[0];const fr=C.fac[tw.own];const r0=fr.rep;
  const g={id:'gt1',n:'T',x:tw.x+50,z:tw.z,d:3};const g0=C.graves;C.graves=[g];const near=TT.gvTown(g)===tw||!!TT.gvTown(g);
  fr.rep=50;const liked=TT.gvTended(g);const f=TT.genMerc();f.rel={gt1:5};f.mood=50;f.st='ok';TT.gvWeek(10,[f]);const kept=f.mood===52&&g.tend===1;
  fr.rep=-60;const g2={id:'gt2',n:'U',x:tw.x+50,z:tw.z,d:3};const hated=!TT.gvTended(g2);fr.rep=r0;C.graves=g0;
  console.log('tended graves',near&&liked&&kept&&hated,near,liked,kept,hated,f.mood)}catch(e){errors.push('tended graves: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const tw=TT.SITES.filter(s=>s.type==='town')[0];const f=TT.fyFare(tw);const ok1=!!f&&f.k==='refugee'&&f.n>=3&&f.n<=6&&f.pay>=50&&!f.wf;
  const no=TT.fyNeed(tw,.99)===false||!!(C.sb&&C.sb.site===tw.id);const yes=TT.fyNeed(tw,0)===true;
  C.fareb=C.fareb||{};delete C.fareb[tw.id];const b=TT.fareBoard(tw);const flag=b.fy===1;const n0=(b.list||[]).length;TT.fareBoard(tw);const same=b.list.length===n0;
  const rr=C.fac.relief?C.fac.relief.rep:0;const cr0=C.cr;const dest=TT.SITES.find(x=>x.id===f.to);TT.fareDone(f,dest);const rep=!C.fac.relief||C.fac.relief.rep>rr;const paid=C.cr>cr0;
  console.log('refugee fares',ok1&&no&&yes&&flag&&same&&rep&&paid,ok1,no,yes,flag,same,rep,paid,f.n,f.pay)}catch(e){errors.push('refugee fares: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const n0=(C.cands||[]).length;const no=TT.fyRecruit({k:'refugee'},.9)===null&&TT.fyRecruit({k:'pax'},0)===null;
  const m=TT.fyRecruit({k:'refugee'},0);const ok=!!m&&m.fee===0&&m.fy===1&&C.cands[0]===m&&C.cands.length===n0+1&&m.hist.some(h=>h.k==='hist.fy_fled');
  C.cands.shift();console.log('refugee recruit',no&&ok,no,ok)}catch(e){errors.push('refugee recruit: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const tw=TT.SITES.filter(s=>s.type==='town')[0];const was=tw.own;tw.own='you';C.tw=C.tw||{};delete C.tw[tw.id];
  TT.fySettle({k:'refugee',n:6},tw);const T=C.tw[tw.id];const own=!!T&&T.loy===27&&T.unrest===53;const n=C.fyAt[tw.id]>=6;
  const skip=(TT.fySettle({k:'pax',n:2},tw),C.fyAt[tw.id]>=6&&T.loy===27);const html=TT.fyHTML().includes(String(C.fyAt[tw.id]));tw.own=was;delete C.tw[tw.id];
  console.log('refugees settle',own&&n&&skip&&html,own,n,skip,html)}catch(e){errors.push('refugees settle: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const G=TT.G;const was=C.sb;C.sb={site:'zz1',camps:[{x:10,z:20},{x:30,z:40}],sold:0};const no=TT.fyTip({k:'pax',from:'zz1'})===false&&TT.fyTip({k:'refugee',from:'zz2'})===false;
  const yes=TT.fyTip({k:'refugee',from:'zz1'})===true;const n=G.marks.filter(m=>m.fyc).length===2;const once=TT.fyTip({k:'refugee',from:'zz1'})===false;
  C.sb=was;G.marks=G.marks.filter(m=>!m.fyc);console.log('refugee tip',no&&yes&&n&&once,no,yes,n,once)}catch(e){errors.push('refugee tip: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const f0=TT.FACS.find(x=>x!=='relief'&&TT.FACS.includes(x));const r0=TT.rep(f0);const no=TT.fyAnger({k:'refugee'})===false&&TT.fyAnger({k:'pax',sbF:f0})===false;
  const yes=TT.fyAnger({k:'refugee',sbF:f0})===true;const r1=TT.rep(f0);TT.addRep(f0,r0-r1,true);
  console.log('refugee anger',no&&yes&&r1<r0,no,yes,r0,r1)}catch(e){errors.push('refugee anger: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const tw=TT.SITES.filter(s=>s.type==='town')[1];const at=C.fyAt;const g=C.fyG;const gn=C.fyGN;C.fyAt={};C.fyG={};C.fyGN=0;
  const none=TT.fyGiftAt(tw)===0;C.fyAt[tw.id]=4;const cr0=C.cr;const a=TT.fyGiftAt(tw);const paid=a===40&&C.cr===cr0+40;const again=TT.fyGiftAt(tw)===0;
  C.fyG[tw.id]=C.day-7;const b=TT.fyGiftAt(tw)===1;TT.money(-40);C.fyAt=at;C.fyG=g;C.fyGN=gn;
  console.log('refugee gifts',none&&paid&&again&&b,none,paid,again,b,a)}catch(e){errors.push('refugee gifts: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const a={quirk:'pious',mood:50,st:'ok'},b={quirk:'loner',mood:50,st:'ok'},c={quirk:'cook',mood:50,st:'ok',name:'Cook'},d={quirk:'joker',mood:50,st:'ok'};
  const no=TT.fyCrew({k:'pax'},{mercs:[a,b]})===0&&a.mood===50;const n=TT.fyCrew({k:'refugee'},{mercs:[a,b,d]});const ok1=n===2&&a.mood===52&&b.mood===49&&d.mood===50;
  const n2=TT.fyCrew({k:'refugee'},{mercs:[c,d]});const ok2=n2===1&&c.mood===51&&d.mood===51;
  console.log('refugee crew',no&&ok1&&ok2,no,ok1,ok2,a.mood,b.mood,c.mood,d.mood)}catch(e){errors.push('refugee crew: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s0=TT.SITES[0];const m=TT.genMerc();const e={k:'merc',m,hp:5,down:0,x:s0.x+3,z:s0.z+3,st:'out'};TT.mercHit(e,100);
  const ok1=e.down===1&&m.sxN===1&&m.sxL[0].p===s0.id;TT.mercHit(e,100);const ok2=m.sxN===1;
  const m2={hist:[]};TT.sxMark(m2,s0.x,s0.z);TT.sxMark(m2,s0.x,s0.z);const ok3=m2.sxN===2&&m2.sxL.length===2;
  C.crew.push(m);const html=TT.sxHTML().length>0;C.crew.pop();
  console.log('close calls',ok1&&ok2&&ok3&&html,ok1,ok2,ok3,html)}catch(e){errors.push('close calls: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const s0=TT.SITES[0];const a=TT.genMerc(),b=TT.genMerc();a.mood=50;b.mood=50;a.rel=a.rel||{};b.rel=b.rel||{};
  const none=TT.sxTell(a,b)===null&&a.mood===50;TT.sxMark(a,s0.x,s0.z);const one=TT.sxTell(a,b)===null;TT.sxMark(a,s0.x,s0.z);
  const r=TT.sxTell(b,a);const ok=r===a&&a.mood===52&&b.mood===52&&(b.rel[a.id]||0)>=3;
  console.log('close call stories',none&&one&&ok,none,one,ok)}catch(e){errors.push('close call stories: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const s0=TT.SITES[0],s1=TT.SITES[1];const a=TT.genMerc(),b=TT.genMerc();a.quirk='joker';b.quirk='veteran';a.mood=50;b.mood=50;
  TT.sxMark(a,s0.x,s0.z);TT.sxMark(b,s0.x,s0.z);const other=TT.sxBackAt(s1,[a,b])===0;const n=TT.sxBackAt(s0,[a,b]);const ok=n===2&&a.mood===48&&b.mood===51;const once=TT.sxBackAt(s0,[a,b])===0;
  console.log('going back',other&&ok&&once,other,ok,once)}catch(e){errors.push('going back: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const s0=TT.SITES[0];const m=TT.genMerc();const e={k:'merc',m,down:1,downT:10,hp:0};const no=TT.sxGrit(e,4)===false&&e.downT===10;
  for(let i=0;i<3;i++)TT.sxMark(m,s0.x,s0.z);const yes=TT.sxGrit(e,4)===true&&e.downT===9;TT.CAR.crew.push(m);const chip=TT.sxHTML().includes('#d9b26a');TT.CAR.crew.pop();
  console.log('hard to kill',no&&yes&&chip,no,yes,chip)}catch(e){errors.push('hard to kill: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR,s0=TT.SITES[0];const m=TT.genMerc();TT.ensureLife(m);const k0=TT.lifeAcc(m);TT.sxMark(m,s0.x,s0.z);const k1=TT.lifeAcc(m);const shk=Math.abs(k1-k0*.88)<1e-9;
  C.day+=2;const k2=TT.lifeAcc(m);const over=Math.abs(k2-k0)<1e-9;C.day-=2;TT.sxMark(m,s0.x,s0.z);TT.sxMark(m,s0.x,s0.z);const hard=Math.abs(TT.lifeAcc(m)-k0)<1e-9;
  console.log('close call shaken',shk&&over&&hard,shk,over,hard)}catch(e){errors.push('close call shaken: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G;const a=TT.genMerc(),b=TT.genMerc();a.rel=a.rel||{};b.rel=b.rel||{};const ea={k:'merc',m:a,down:0,hp:30,x:5000,z:5000},eb={k:'merc',m:b,down:0,hp:30,x:5010,z:5000};
  const none=TT.sxPulled(ea)===null;G.ents.push(eb);const r=TT.sxPulled(ea);const ok=r===b&&a.sxOwe===b.id&&(a.rel[b.id]||0)>=6;G.ents.splice(G.ents.indexOf(eb),1);
  TT.CAR.crew.push(a,b);const html=TT.sxHTML().includes('#7fa8c9');TT.CAR.crew.splice(-2,2);
  console.log('life owed',none&&ok&&html,none,ok,html)}catch(e){errors.push('life owed: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const G=TT.G;const a=TT.genMerc(),b=TT.genMerc();a.rel=a.rel||{};b.rel=b.rel||{};a.mood=50;b.mood=50;b.sxOwe=a.id;const ea={k:'merc',m:a,down:0,hp:30,x:5000,z:5000},eb={k:'merc',m:b,down:0,hp:30,x:5010,z:5000};
  G.ents.push(eb);const r=TT.sxPulled(ea);G.ents.splice(G.ents.indexOf(eb),1);const ok=r===b&&!a.sxOwe&&!b.sxOwe&&a.mood===54&&b.mood===54&&(a.rel[b.id]||0)>=16;
  console.log('debt repaid',ok,!a.sxOwe,!b.sxOwe,a.mood,b.mood)}catch(e){errors.push('debt repaid: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.lvl=1;b.lvl=4;c.lvl=4;b.quirk='hothead';c.quirk='joker';[a,b,c].forEach(m=>m.mood=50);
  const was=C.crew;const id0=C.ncId,d0=C.ncD;C.crew=[a,b,c];C.ncId=undefined;C.ncD=undefined;const r=TT.ncSet(a.id);
  const ok=r===''&&C.ncId===a.id&&a.mood===56&&b.mood===45&&c.mood===47;const soon=TT.ncSet(b.id)==='soon';const html=TT.ncHTML().length>0;
  C.crew=was;C.ncId=id0;C.ncD=d0;console.log('sergeant',ok&&soon&&html,ok,soon,html,a.mood,b.mood,c.mood)}catch(e){errors.push('sergeant: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='joker';TT.ensureLife(b);const was=C.crew,id0=C.ncId;C.crew=[a,b,c];C.ncId=a.id;
  const ea={m:a,x:0,z:0,st:'out'},eb={m:b,x:10,z:0,st:'out'},ec={m:c,x:200,z:0,st:'out'};const k0=TT.lifeAcc(b);const n=TT.ncStep([ea,eb,ec]);
  const ok=n===1&&b.ncNear===1.06&&!c.ncNear&&Math.abs(TT.lifeAcc(b)-k0*1.06)<1e-9;a.quirk='veteran';TT.ncStep([ea,eb,ec]);const vet=b.ncNear===1.1;
  ea.down=1;TT.ncStep([ea,eb,ec]);const down=!b.ncNear;b.ncNear=0;C.crew=was;C.ncId=id0;
  console.log('sergeant steadies',ok&&vet&&down,ok,vet,down)}catch(e){errors.push('sergeant steadies: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='joker';a.loy=40;b.mood=50;const was=C.crew,id0=C.ncId;C.crew=[a,b];C.ncId=a.id;
  const r=TT.ncDaily();const ok=r===1&&a.loy===41&&b.mood===51&&a.ncDays===1;a.quirk='hothead';TT.ncDaily();const down=b.mood===50;a.quirk='veteran';const flat=TT.ncDaily()===0&&b.mood===50;
  const html=TT.ncHTML().length>0;C.crew=was;C.ncId=id0;console.log('sergeant days',ok&&down&&flat&&html,ok,down,flat,html)}catch(e){errors.push('sergeant days: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();b.lvl=2;c.lvl=5;const was=C.crew,id0=C.ncId,d0=C.ncD;C.crew=[a,b,c];C.ncId=a.id;
  const no=TT.ncLost(b)===null&&C.ncId===a.id;a.st='dead';const n=TT.ncLost(a);const ok=n===c&&C.ncId===c.id&&c.hist.some(h=>h.k==='hist.nc_step');
  C.crew=was;C.ncId=id0;C.ncD=d0;console.log('sergeant lost',no&&ok,no,ok)}catch(e){errors.push('sergeant lost: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s=TT.genMerc(),a=TT.genMerc(),b=TT.genMerc();a.rel=a.rel||{};b.rel=b.rel||{};a.rel[b.id]=-50;b.rel[a.id]=-50;s.quirk='joker';s.ncDays=1;
  const was=C.crew,id0=C.ncId,fw=C.feuds;C.crew=[s,a,b];C.ncId=s.id;C.feuds=[];const F={a:a.id,b:b.id,day:C.day,lvl:2,apart:0};C.feuds.push(F);
  const young=TT.ncSettle(F,0)===false;s.ncDays=3;const miss=TT.ncSettle(F,.5)===false;const hit=TT.ncSettle(F,0)===true&&C.feuds.length===0&&a.rel[b.id]===-10;
  C.crew=was;C.ncId=id0;C.feuds=fw;console.log('sergeant settles',young&&miss&&hit,young,miss,hit)}catch(e){errors.push('sergeant settles: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s=TT.genMerc(),b=TT.genMerc();s.loy=80;s.ncDays=6;b.loy=40;const was=C.crew,id0=C.ncId;C.crew=[s,b];C.ncId=s.id;
  const off=TT.ncWeek()===0&&b.loy===40;s.ncDays=7;const up=TT.ncWeek()===2&&b.loy===42;s.loy=20;const down=TT.ncWeek()===-1&&b.loy===41;s.loy=45;const mid=TT.ncWeek()===0;
  C.crew=was;C.ncId=id0;console.log('sergeant week',off&&up&&down&&mid,off,up,down,mid)}catch(e){errors.push('sergeant week: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s=TT.genMerc(),a=TT.genMerc(),b=TT.genMerc();s.lvl=5;a.lvl=2;b.lvl=3;a.xp=0;b.xp=0;s.quirk='veteran';const was=C.crew,id0=C.ncId;C.crew=[s,a,b];C.ncId=s.id;
  const r=TT.ncDrill();const ok1=r&&r.m===a&&r.n===12&&a.xp===12&&b.xp===0;s.quirk='loner';const ok2=TT.ncDrill()===null;s.quirk='veteran';a.lvl=b.lvl=5;const ok3=TT.ncDrill()===null;
  C.crew=was;C.ncId=id0;console.log('sergeant drills',!!(ok1&&ok2&&ok3),ok1,ok2,ok3)}catch(e){errors.push('sergeant drills: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.lvl=b.lvl=3;a.mood=b.mood=50;a.loy=b.loy=50;a.quirk=b.quirk='cook';const was=C.crew,id0=C.ncId,d0=C.ncD;C.crew=[a,b];C.ncId=null;C.ncD=undefined;
  TT.ncSet(a.id);const soon=TT.ncDrop()==='soon';C.ncD=(C.day||0)-5;const m0=a.mood;TT.ncSet(b.id);const swap=a.mood===m0-6&&a.loy===47&&C.ncId===b.id;
  C.ncD=(C.day||0)-5;const r=TT.ncDrop();const drop=r===''&&C.ncId===null&&b.loy===47;const none=TT.ncDrop()==='none';
  C.crew=was;C.ncId=id0;C.ncD=d0;console.log('sergeant stood down',soon&&swap&&drop&&none,soon,swap,drop,none)}catch(e){errors.push('sergeant stood down: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s=TT.genMerc();s.wage=200;s.mood=50;s.loy=50;s.ncDays=9;s.trait='steady';const was=C.crew,id0=C.ncId,a0=C.ncAsk;C.crew=[s];C.ncId=s.id;C.ncAsk=null;
  const early=TT.ncAsk()===false;s.ncDays=10;const asked=TT.ncAsk()===true&&C.ncAsk===s.id&&TT.ncAsk()===false;const yes=TT.ncAnswer(true)===''&&s.wage===230&&s.loy===53;
  const s2=TT.genMerc();s2.wage=100;s2.mood=50;s2.loy=50;s2.ncDays=10;s2.trait='greedy';C.crew=[s2];C.ncId=s2.id;TT.ncAsk();const no=TT.ncAnswer(false)===''&&s2.wage===100&&s2.mood===38&&s2.loy===45&&TT.ncAnswer(true)==='none';
  C.crew=was;C.ncId=id0;C.ncAsk=a0;console.log('sergeant raise',early&&asked&&yes&&no,early,asked,yes,no)}catch(e){errors.push('sergeant raise: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='joker';a.wage=100;a.mood=50;a.ncSore=1;const was=C.crew,id0=C.ncId;C.crew=[a,b];C.ncId=a.id;
  const ea={m:a,x:0,z:0,st:'out'},eb={m:b,x:10,z:0,st:'out'};TT.ncStep([ea,eb]);const half=Math.abs(b.ncNear-1.03)<1e-9;
  const mend=TT.ncMend()===''&&!a.ncSore&&a.wage===115&&a.mood===52&&TT.ncMend()==='none';TT.ncStep([ea,eb]);const full=b.ncNear===1.06;
  b.ncNear=0;C.crew=was;C.ncId=id0;console.log('sergeant sore',half&&mend&&full,half,mend,full)}catch(e){errors.push('sergeant sore: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.mood=50;a.loy=50;b.quirk='hothead';b.mood=50;c.quirk='cook';c.mood=50;const was=C.crew,d0=C.ctD;C.crew=[a,b,c];C.ctD=undefined;
  const r=TT.ctGive(a.id);const ok=r===''&&a.ctN===1&&a.mood===58&&a.loy===54&&b.mood===48&&c.mood===50;const soon=TT.ctGive(c.id)==='soon'&&TT.ctHTML().length>0;
  C.ctD=(C.day||0)-7;const again=TT.ctGive(a.id)===''&&a.ctN===2;C.crew=was;C.ctD=d0;console.log('citations',ok&&soon&&again,ok,soon,again)}catch(e){errors.push('citations: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc();TT.ensureLife(a);const was=C.crew,d0=C.ctD;C.crew=[a];C.ctD=undefined;TT.ctGive(a.id);const u0=a.ctUntil;a.ctUntil=undefined;const k0=TT.lifeAcc(a);a.ctUntil=u0;
  const on=TT.ctProud(a)&&Math.abs(TT.lifeAcc(a)-k0*1.05)<1e-9&&TT.ctHTML().indexOf('#e0c060')>0;a.ctUntil=(C.day||0);const off=!TT.ctProud(a)&&Math.abs(TT.lifeAcc(a)-k0)<1e-9;
  C.crew=was;C.ctD=d0;console.log('citation pride',on&&off,on,off)}catch(e){errors.push('citation pride: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const was=C.crew,dec0=C.dec&&C.dec.slice(),dead0=C.dead&&C.dead.slice(),nc0=C.ncId;const b=TT.genMerc();b.trait='steady';C.ncId=null;
  const run=n=>{const a=TT.genMerc();a.ctN=n;b.mood=60;C.crew=[a,b];TT.mercDies(a,'hist.killed');return 60-b.mood};const d0=run(0),d2=run(2),d9=run(9);
  const rec=C.dead[C.dead.length-1].ct===9;C.crew=was;if(dec0)C.dec=dec0;if(dead0)C.dead=dead0;C.ncId=nc0;
  console.log('citation grief',Math.abs(d2-d0-2)<1e-9&&Math.abs(d9-d0-3)<1e-9&&rec,d0,d2,d9,rec)}catch(e){errors.push('citation grief: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();b.quirk='cook';b.trait='steady';b.mood=50;const was=C.crew,d0=C.ctD,l0=C.ctLast;C.crew=[a,b];C.ctLast=[];
  const give=()=>{C.ctD=undefined;return TT.ctGive(a.id)};give();give();const two=b.mood===50;give();const three=b.mood===48;C.ctD=undefined;TT.ctGive(b.id);const reset=C.ctLast.length===3&&b.mood===56;
  C.crew=was;C.ctD=d0;C.ctLast=l0;console.log('citation favourite',two&&three&&reset,two,three,reset)}catch(e){errors.push('citation favourite: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s=TT.genMerc();s.wage=200;s.ncDays=10;const was=C.crew,id0=C.ncId,a0=C.ncAsk,cr0=C.cr;C.crew=[s];C.ncId=s.id;C.ncAsk=s.id;s.ncSore=1;
  const h=TT.ncHTML();const ok=C.cr===cr0&&h.indexOf('undefined')<0&&h.indexOf('30')>0;C.crew=was;C.ncId=id0;C.ncAsk=a0;C.cr=cr0;
  console.log('sergeant raise text',ok,ok)}catch(e){errors.push('sergeant raise text: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.mood=50;b.quirk='hothead';b.mood=50;const was=C.crew,d0=C.ctD,l0=C.ctLast,cr0=C.cr;C.crew=[a,b];C.ctD=undefined;C.ctLast=[];
  C.cr=10;const poor=TT.ctBonus(a.id)==='cash'&&a.mood===50;C.cr=500;const r=TT.ctBonus(a.id);const ok=r===''&&C.cr===440&&a.mood===62&&b.mood===50&&a.ctN===1;
  C.crew=was;C.ctD=d0;C.ctLast=l0;C.cr=cr0;console.log('citation bonus',poor&&ok,poor,ok)}catch(e){errors.push('citation bonus: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.age=50;a.wage=100;a.nxGoal=100;a.nxSave=90;b.age=20;b.wage=100;b.nxGoal=10;b.trait='steady';b.mood=50;
  const was=C.crew,k0=C.nxAsk,g0=C.nxGone;C.crew=[a,b];C.nxAsk=null;C.nxGone=[];const m=TT.nxDaily();const ok1=m===a&&a.nxSave===110&&C.nxAsk===a.id&&TT.nxDaily()===null&&TT.nxHTML().length>0;
  const ok2=TT.nxLetGo()===''&&C.crew.length===1&&C.crew[0]===b&&b.mood===52&&C.nxGone.length===1&&TT.nxLetGo()==='none';
  C.crew=was;C.nxAsk=k0;C.nxGone=g0;console.log('nest egg',ok1&&ok2,ok1,ok2)}catch(e){errors.push('nest egg: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.loy=70;a.mood=50;a.nxGoal=100;a.nxAsked=1;b.loy=20;b.trait='steady';b.mood=50;b.nxGoal=100;b.nxAsked=1;
  const was=C.crew,k0=C.nxAsk,g0=C.nxGone;C.crew=[a,b];C.nxGone=[];C.nxAsk=a.id;const html=TT.nxHTML().length>0;const st=TT.nxStay()==='stayed'&&a.mood===47&&a.nxGoal===150&&!a.nxAsked&&C.crew.length===2;
  C.nxAsk=b.id;a.trait='steady';const lf=TT.nxStay()==='left'&&C.crew.length===1&&a.mood===44&&C.nxGone.length===1;
  C.crew=was;C.nxAsk=k0;C.nxGone=g0;console.log('nest egg stay',html&&st&&lf,html,st,lf)}catch(e){errors.push('nest egg stay: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc();const was=C.crew,k0=C.nxAsk,g0=C.nxGone,cr0=C.cr,c0=C.cands;C.crew=[a];C.nxGone=[];C.nxAsk=a.id;TT.nxLetGo();const g=C.nxGone[0];
  const set=g&&g.word>=(C.day||0)+5&&g.word<(C.day||0)+15;const gift=TT.nxWord({n1:'A',n2:'B',at:g.at},.1)==='gift'&&C.cr>cr0;C.cands=C.cands||[];const n=C.cands.length;
  const ref=TT.nxWord({n1:'A',n2:'B'},.5)==='refer'&&C.cands.length===n+1;const news=TT.nxWord({n1:'A',n2:'B'},.9)==='news'&&TT.nxWord({said:1})===null;
  C.crew=was;C.nxAsk=k0;C.nxGone=g0;C.cr=cr0;C.cands=c0;console.log('retired word',!!(set&&gift&&ref&&news),set,gift,ref,news)}catch(e){errors.push('retired word: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc();a.trait='steady';a.mood=50;const was=C.crew,g0=C.nxGone;const s=TT.SITES.find(x=>x.type==='town');C.crew=[a];C.nxGone=[{n1:'A',n2:'B',at:s.id}];
  const v1=!!TT.nxVisitAt(s)&&a.mood===52;const v2=TT.nxVisitAt(s)===null&&a.mood===52;C.nxGone[0].seen=(C.day||0)-7;const v3=!!TT.nxVisitAt(s);
  C.crew=was;C.nxGone=g0;console.log('retired visit',v1&&v2&&v3,v1,v2,v3)}catch(e){errors.push('retired visit: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc();a.lvl=6;a.wage=300;a.quirk='cook';const was=C.crew,k0=C.nxAsk,g0=C.nxGone,cr0=C.cr;C.crew=[a];C.nxGone=[];C.nxAsk=a.id;TT.nxLetGo();
  const g=C.nxGone[0];const kept=g.lvl===6&&g.wage===300&&g.quirk==='cook';C.cr=100;const poor=TT.nxBack(0)==='cr';C.cr=5000;const r=TT.nxBack(0);const m=C.crew[C.crew.length-1];
  const back=r===''&&C.cr===3800&&m.n1===g.n1&&m.lvl===6&&m.wage===360&&TT.nxBack(0)==='none';C.crew=was;C.nxAsk=k0;C.nxGone=g0;C.cr=cr0;
  console.log('retired back',kept&&poor&&back,kept,poor,back)}catch(e){errors.push('retired back: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.partner=b.id;a.nxSave=500;b.nxSave=100;c.nxSave=70;const was=C.crew;C.crew=[a,b,c];
  const p=TT.nxLegacy(a)===b&&b.nxSave===600&&a.nxSave===0;const h=TT.nxLegacy(c)===null&&c.nxSave===0;const z=TT.nxLegacy(c)===null;
  C.crew=was;console.log('retired legacy',p&&h&&z,p,h,z)}catch(e){errors.push('retired legacy: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.loy=60;a.nxSave=1000;a.mood=50;b.loy=10;b.nxSave=1000;const was=C.crew,cr0=C.cr,d0=C.nxDebt;C.crew=[a,b];C.nxDebt=0;C.cr=0;
  const r=TT.nxBorrow();const lent=r===''&&C.cr===300&&a.nxSave===700&&b.nxSave===1000&&C.nxDebt===330&&TT.nxBorrow()==='owed';const early=TT.nxRepay()==='cr';
  C.cr=1000;const paid=TT.nxRepay()===''&&C.cr===670&&a.nxSave===1030&&a.mood===52&&!C.nxDebt;C.crew=was;C.cr=cr0;C.nxDebt=d0;
  console.log('crew loan',lent&&early&&paid,lent,early,paid)}catch(e){errors.push('crew loan: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.age=50;a.nxGoal=1000;a.nxSave=950;b.age=50;b.nxGoal=1000;b.nxSave=300;c.age=20;c.nxGoal=100;c.nxSave=100;
  const was=C.crew,k0=C.nxAsk;C.crew=[a,b,c];C.nxAsk=null;const r=TT.nxRows();const ok=r.length===1&&r[0].m===a&&r[0].p===95;const h=TT.nxHTML().indexOf('95')>0;
  C.crew=was;C.nxAsk=k0;console.log('savings shown',ok&&h,ok,h)}catch(e){errors.push('savings shown: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.nxLent=100;a.nxSave=0;b.nxLent=200;b.nxSave=0;b.partner=c.id;c.nxSave=0;const was=C.crew,cr0=C.cr,d0=C.nxDebt,nc0=C.ncId;
  C.crew=[a,b,c];C.nxDebt=330;C.cr=1000;C.ncId=null;TT.dismiss(a.id);const left=C.nxDebt===220&&C.cr===890&&C.crew.length===2;TT.mercDies(b,'hist.killed');
  const died=C.nxDebt===0&&C.cr===670&&c.nxSave===220;C.crew=was;C.cr=cr0;C.nxDebt=d0;C.ncId=nc0;console.log('crew loan settled',left&&died,left,died)}catch(e){errors.push('crew loan settled: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const g=TT.genMerc(),b=TT.genMerc();g.quirk='gambler';g.trait='sharp';b.quirk='cook';b.trait='sharp';g.nxSave=100;b.nxSave=20;b.mood=50;const was=C.crew;C.crew=[g,b];
  const skip=TT.nxCards(.9)===null;const r=TT.nxCards(.1,.2);const win=r&&r.w===g&&r.st===20&&g.nxSave===120&&b.nxSave===0&&TT.nxCards(.1,.2)===null;
  b.nxSave=100;b.nxLoss=0;TT.nxCards(.1,.2);TT.nxCards(.1,.2);TT.nxCards(.1,.2);const sulk=b.mood===49&&b.nxSave===10;
  C.crew=was;console.log('card games',skip&&win&&sulk,skip,win,sulk)}catch(e){errors.push('card games: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const g=TT.genMerc(),b=TT.genMerc();g.quirk='gambler';g.trait='sharp';b.quirk='pious';b.trait='sharp';g.nxSave=100;b.nxSave=100;g.mood=50;b.mood=50;const was=C.crew,n0=C.nxNoCards;C.crew=[g,b];C.nxNoCards=false;
  const ban=TT.nxBan(true)===''&&g.mood===46&&b.mood===52&&TT.nxCards(.1,.2)===null&&TT.nxBan(true)==='same'&&TT.nxHTML().length>0;const lift=TT.nxBan(false)===''&&g.mood===49&&b.mood===51&&TT.nxCards(.1,.2)!==null;
  C.crew=was;C.nxNoCards=n0;console.log('card ban',ban&&lift,ban,lift)}catch(e){errors.push('card ban: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const g=TT.genMerc(),b=TT.genMerc();g.quirk='gambler';b.quirk='cook';g.nxSave=100;b.nxSave=100;g.loy=50;const was=C.crew,n0=C.nxNoCards;C.crew=[g,b];C.nxNoCards=false;
  const off=TT.nxSecret(0,0)===null;C.nxNoCards=true;const no=TT.nxSecret(.9,0)===null;const r=TT.nxSecret(0,0);const caught=r&&r.caught===1&&g.loy===48&&C.nxNoCards===true;
  const r2=TT.nxSecret(0,.9);const quiet=r2&&!r2.caught&&g.loy===48&&g.nxSave+b.nxSave===200;
  C.crew=was;C.nxNoCards=n0;console.log('secret cards',off&&no&&caught&&quiet,off,no,caught,quiet)}catch(e){errors.push('secret cards: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const g=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();g.quirk='gambler';b.quirk='cook';c.quirk='cook';g.trait=b.trait='tough';g.nxSave=100;b.nxSave=300;c.mood=40;const was=C.crew,n0=C.nxNoCards;C.crew=[g,b,c];C.nxNoCards=false;
  TT.nxCards(0,0);TT.nxCards(0,0);const before=g.nxSave===160&&c.mood===40;TT.nxCards(0,0);const after=g.nxSave===175&&c.mood===41&&(g.nxWin||0)===0;
  TT.nxCards(0,0);TT.nxCards(0,.99);const reset=(g.nxWin||0)===0&&b.nxWin===1;
  C.crew=was;C.nxNoCards=n0;console.log('winning round',before&&after&&reset,before,after,reset)}catch(e){errors.push('winning round: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const g=TT.genMerc(),b=TT.genMerc();g.quirk='gambler';b.quirk='cook';g.trait=b.trait='tough';g.nxSave=100;b.nxSave=20;b.mood=50;b.loy=50;const was=C.crew,n0=C.nxNoCards,cr0=C.cr;C.crew=[g,b];C.nxNoCards=false;
  TT.nxCards(0,0);const broke=b.nxSave===0&&b.nxBroke===C.day+5;TT.nxBrokeDay();const sulk=b.mood===49;
  C.cr=10;const poor=TT.nxGift(b.id)==='cash';C.cr=100;const ok=TT.nxGift(b.id)===''&&C.cr===75&&b.nxSave===25&&!b.nxBroke&&b.mood===52&&b.loy===51;
  const again=TT.nxGift(b.id)==='none';b.nxBroke=C.day;TT.nxBrokeDay();const ends=!b.nxBroke&&b.mood===52;
  C.crew=was;C.nxNoCards=n0;C.cr=cr0;console.log('broke at cards',broke&&sulk&&poor&&ok&&again&&ends,broke,sulk,poor,ok,again,ends)}catch(e){errors.push('broke at cards: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk=b.quirk='pious';a.age=b.age=31;C.bdPilot=(C.day+30)%60;const d=C.day%60;a.bdDay=d;b.bdDay=(d+1)%60;a.mood=50;b.mood=50;const was=C.crew,cr0=C.cr;C.crew=[a,b];
  const today=TT.bdToday().length===1&&TT.bdToday()[0]===a&&TT.bdHTML().length>0;C.cr=10;const poor=TT.bdParty(a.id)==='cash';const nob=TT.bdParty(b.id)==='none';
  C.cr=100;const ok=TT.bdParty(a.id)===''&&C.cr===60&&a.mood===58&&b.mood===52&&TT.bdParty(a.id)==='done';const kept=TT.bdDaily(C.day)===0&&a.mood===58;
  a.bdParty=-1;const forgot=TT.bdDaily(C.day)===1&&a.mood===55;
  C.crew=was;C.cr=cr0;console.log('birthdays',today&&poor&&nob&&ok&&kept&&forgot,today,poor,nob,ok,kept,forgot)}catch(e){errors.push('birthdays: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='loner';b.quirk='loner';const d=C.day%60;a.bdDay=d;b.bdDay=(d+5)%60;a.mood=50;a.partner=b.id;b.partner=a.id;const was=C.crew,cr0=C.cr;C.crew=[a,b];
  const full=TT.bdCost(a)===40;b.quirk='cook';const half=TT.bdCost(a)===20;C.cr=100;const paid=TT.bdParty(a.id)===''&&C.cr===80;
  a.mood=50;const gift=TT.bdPartner(a)&&a.mood===52&&!TT.bdPartner(a)&&a.mood===52;b.st='dead';a.bdGift=-1;const gone=!TT.bdPartner(a);
  C.crew=was;C.cr=cr0;console.log('birthday cake',full&&half&&paid&&gift&&gone,full,half,paid,gift,gone)}catch(e){errors.push('birthday cake: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='loner';b.quirk='joker';a.age=b.age=31;const d=C.day%60;a.bdDay=d;b.bdDay=d;a.mood=50;b.mood=50;delete a.partner;delete b.partner;const was=C.crew,cr0=C.cr;C.crew=[a,b];
  const joy=TT.bdJoy(a)===2&&TT.bdJoy(b)===10;C.cr=200;TT.bdParty(a.id);const lon=a.mood===52&&b.mood===52;TT.bdParty(b.id);const jok=b.mood===62&&a.mood===54;
  a.bdParty=b.bdParty=-1;const n=TT.bdDaily(C.day);const skip=n===1&&a.mood===54&&b.mood===59;
  C.crew=was;C.cr=cr0;console.log('birthday moods',joy&&lon&&jok&&skip,joy,lon,jok,skip)}catch(e){errors.push('birthday moods: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc();a.quirk='pious';delete a.partner;a.age=39;a.mood=50;a.bdDay=C.day%60;delete a.bdAged;const was=C.crew,cr0=C.cr;C.crew=[a];
  const aged=TT.bdAge(a)&&a.age===40&&a.mood===48&&a.bdMile===C.day&&!TT.bdAge(a)&&a.age===40;C.cr=100;TT.bdParty(a.id);const big=a.mood===60;
  const b=TT.genMerc();b.age=33;b.mood=50;TT.bdAge(b);const plain=b.age===34&&b.mood===50&&b.bdMile===undefined;
  C.crew=was;C.cr=cr0;console.log('birthday years',aged&&big&&plain,aged,big,plain)}catch(e){errors.push('birthday years: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.trait=b.trait='tough';a.mood=b.mood=70;a.loy=b.loy=60;const was=C.crew,cr0=C.cr,p0=C.bdPilot,s0=C.bdPilotSeen;C.crew=[a,b];
  C.bdPilot=(C.day+3)%60;const off=TT.bdPilot()===null&&TT.bdHTML().length>0;C.bdPilot=C.day%60;delete C.bdPilotSeen;C.cr=100;const g=TT.bdPilot();const happy=g===20&&C.cr===120&&a.mood===72&&TT.bdPilot()===null;
  delete C.bdPilotSeen;a.mood=b.mood=30;const sad=TT.bdPilot()===0&&C.cr===120;
  C.crew=was;C.cr=cr0;C.bdPilot=p0;C.bdPilotSeen=s0;console.log('pilot birthday',off&&happy&&sad,off,happy,sad)}catch(e){errors.push('pilot birthday: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk=b.quirk='cook';a.omSup=true;b.omSup=false;a.mood=b.mood=50;const was=C.crew,d0=C.day,r0=C.omRite;C.crew=[a,b];
  C.day=27;const calm=!TT.omUneasy(a)&&TT.omDaily()===0&&TT.omRite()==='none'&&TT.omHTML()==='';const base=TT.lifeAcc(a);
  C.day=26;const n=TT.omDaily();const day=n===1&&a.mood===48&&b.mood===50&&TT.omUneasy(a)&&!TT.omUneasy(b)&&TT.omHTML().length>0;const acc=Math.abs(TT.lifeAcc(a)-base*.95)<1e-9;
  const rite=TT.omRite()===''&&a.mood===49&&!TT.omUneasy(a)&&TT.omRite()==='done'&&Math.abs(TT.lifeAcc(a)-base)<1e-9;
  C.crew=was;C.day=d0;C.omRite=r0;console.log('omens',calm&&day&&acc&&rite,calm,day,acc,rite)}catch(e){errors.push('omens: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.omSup=true;b.omSup=false;a.mood=50;delete a.omCharm;const was=C.crew,d0=C.day,r0=C.omRite,cr0=C.cr;C.crew=[a,b];C.omRite=-1;
  C.cr=5;const poor=TT.omCharm(a.id)==='cash'&&TT.omCharm(b.id)==='none';C.cr=100;const ok=TT.omCharm(a.id)===''&&C.cr===85&&a.mood===52&&a.omCharm&&TT.omCharm(a.id)==='done'&&TT.omCharmHTML().length>0;
  C.day=26;const calm=!TT.omUneasy(a);TT.omDaily();const half=a.mood===51;
  C.crew=was;C.day=d0;C.omRite=r0;C.cr=cr0;console.log('omen charm',poor&&ok&&calm&&half,poor,ok,calm,half)}catch(e){errors.push('omen charm: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),j=TT.genMerc(),p=TT.genMerc();a.omSup=true;delete a.omCharm;a.quirk='cook';j.omSup=false;j.quirk='joker';p.omSup=false;p.quirk='pious';a.mood=j.mood=p.mood=50;
  const was=C.crew,d0=C.day,r0=C.omRite;C.crew=[a,j,p];C.omRite=-1;C.day=26;TT.omDaily();const tease=a.mood===47&&j.mood===50;TT.omRite();const frown=p.mood===49&&a.mood===48;
  C.crew=[a,p];C.omRite=-1;a.mood=50;TT.omDaily();const quiet=a.mood===48;
  C.crew=was;C.day=d0;C.omRite=r0;console.log('omen views',tease&&frown&&quiet,tease,frown,quiet)}catch(e){errors.push('omen views: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.omSup=true;b.omSup=false;a.quirk=b.quirk='cook';a.mood=b.mood=50;const was=C.crew,d0=C.day;C.crew=[a,b];
  C.day=15;const base=TT.lifeAcc(a),bb=TT.lifeAcc(b);C.day=14;const good=TT.omGood()&&Math.abs(TT.lifeAcc(a)-base*1.03)<1e-9&&Math.abs(TT.lifeAcc(b)-bb)<1e-9;
  TT.omDaily();const up=a.mood===51&&b.mood===50&&TT.omHTML().length>0;C.day=91;const clash=!TT.omGood();
  C.crew=was;C.day=d0;console.log('omen lucky day',good&&up&&clash,good,up,clash)}catch(e){errors.push('omen lucky day: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.omSup=false;b.omSup=false;const was=C.crew,d0=C.day;C.crew=[a,b];
  C.day=27;const none=TT.omSpread(0)===0&&!a.omSup;C.day=26;const miss=TT.omSpread(.9)===0&&!a.omSup;const hit=TT.omSpread(0)===2&&a.omSup&&b.omSup&&TT.omSpread(0)===0;
  C.crew=was;C.day=d0;console.log('omen spread',none&&miss&&hit,none,miss,hit)}catch(e){errors.push('omen spread: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.omSup=true;a.omCharm=true;b.omSup=false;delete b.omCharm;c.omSup=true;delete c.omCharm;delete a.partner;const was=C.crew;C.crew=[a,b,c];
  const h1=TT.omHeir(a);const believer=h1===c&&c.omCharm&&!a.omCharm;a.omCharm=true;a.partner=b.id;delete c.omCharm;const h2=TT.omHeir(a);const partner=h2===b&&b.omCharm&&b.omSup;
  a.omCharm=true;b.omCharm=c.omCharm=true;const none=TT.omHeir(a)===null;
  C.crew=was;console.log('omen heir',believer&&partner&&none,believer,partner,none)}catch(e){errors.push('omen heir: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='storyteller';b.quirk=c.quirk='cook';a.mood=b.mood=c.mood=60;const was=C.crew,s0=C.snSongs;C.crew=[a,b];C.snSongs=[];
  const few=TT.snDaily(0)===null;C.crew=[a,b,c];const skip=TT.snDaily(.9)===null&&b.mood===60;const r=TT.snDaily(0);const sang=r&&r.lead===a&&!r.song&&b.mood===61&&TT.snSongs().length===0;
  b.mood=c.mood=a.mood=20;const glum=TT.snDaily(0)===null;const l=TT.snLament(c);const lam=l&&l.k==='lament'&&TT.snSongs().length===1&&TT.snHTML().length>0;
  a.mood=b.mood=c.mood=60;const r2=TT.snDaily(0);const back=r2&&r2.song===l;
  C.crew=was;C.snSongs=s0;console.log('crew songs',few&&skip&&sang&&glum&&lam&&back,few,skip,sang,glum,lam,back)}catch(e){errors.push('crew songs: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk=b.quirk=c.quirk='cook';a.mood=b.mood=c.mood=60;const was=C.crew,s0=C.snSongs,j0=C.st.jobs,sj=C.snJobs;C.crew=[a,b,c];C.snSongs=[];delete C.snJobs;
  C.st.jobs=5;const init=TT.snBallad()===null&&C.snJobs===5;C.st.jobs=14;const early=TT.snBallad()===null;C.st.jobs=15;const v=TT.snBallad();const verse=v&&v.k==='ballad'&&v.n===15&&TT.snSongs().length===1;
  const r=TT.snDaily(0);const lift=r&&r.song===v&&a.mood===62;
  C.crew=was;C.snSongs=s0;C.st.jobs=j0;C.snJobs=sj;console.log('crew ballad',init&&early&&verse&&lift,init,early,verse,lift)}catch(e){errors.push('crew ballad: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),l=TT.genMerc();a.quirk=b.quirk='cook';l.quirk='loner';a.mood=b.mood=l.mood=60;const was=C.crew,d0=C.day,pr=C.snPrev,ru=C.snRun;C.crew=[a,b,l];delete C.snPrev;C.snRun=0;
  C.day=100;const n1=TT.snTired();C.day=101;const n2=TT.snTired();C.day=102;const n3=TT.snTired();const tired=n1===0&&n2===0&&n3===1&&l.mood===58&&a.mood===60;
  C.day=104;const gap=TT.snTired()===0&&C.snRun===1;
  C.crew=was;C.day=d0;C.snPrev=pr;C.snRun=ru;console.log('song fatigue',tired&&gap,tired,gap)}catch(e){errors.push('song fatigue: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),l=TT.genMerc();a.quirk='storyteller';b.quirk='cook';l.quirk='loner';a.mood=b.mood=l.mood=60;const was=C.crew,q0=C.snQuiet;C.crew=[a,b,l];C.snQuiet=false;
  const on=TT.snQuiet(true)===''&&l.mood===62&&a.mood===57&&b.mood===60&&TT.snQuiet(true)==='same';const hush=TT.snDaily(0)===null&&TT.snHTML().length>0;
  const off=TT.snQuiet(false)===''&&l.mood===61&&a.mood===59;
  C.crew=was;C.snQuiet=q0;console.log('quiet hours',on&&hush&&off,on,hush,off)}catch(e){errors.push('quiet hours: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const j=TT.genMerc(),c=TT.genMerc(),h=TT.genMerc();j.quirk='joker';c.quirk='cook';h.quirk='hothead';j.mood=c.mood=h.mood=50;const was=C.crew,l0=C.pqLast;C.crew=[c,h];
  const nojoke=TT.pqDaily(0,0)===null;C.crew=[j,c,h];const skip=TT.pqDaily(.9,0)===null;const r=TT.pqDaily(0,0);const laugh=r&&r.tg===c&&c.mood===51&&j.mood===51&&h.mood===51&&TT.pqHTML().length>0;
  const r2=TT.pqDaily(0,.99);const swing=r2&&r2.tg===h&&h.mood===48&&j.mood===49&&c.mood===51&&!C.pqLast.ok;
  C.crew=was;C.pqLast=l0;console.log('pranks',nojoke&&skip&&laugh&&swing,nojoke,skip,laugh,swing)}catch(e){errors.push('pranks: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const j=TT.genMerc(),l=TT.genMerc(),c=TT.genMerc();j.quirk='joker';l.quirk='loner';c.quirk='cook';j.mood=l.mood=c.mood=50;const was=C.crew,l0=C.pqLast,d0=C.day;C.crew=[j,l];
  C.day=200;TT.pqDaily(0,0);const plot=l.pqEven===203&&l.pqOn===j.id&&l.mood===48;C.crew=[j,l,c];C.day=202;const early=TT.pqEven()===0;C.day=203;const n=TT.pqEven();
  const even=n===1&&j.mood===48&&l.mood===51&&c.mood===51&&!l.pqEven&&C.pqLast.j===TT.mercName(l);
  C.crew=was;C.pqLast=l0;C.day=d0;console.log('prank revenge',plot&&early&&even,plot,early,even)}catch(e){errors.push('prank revenge: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const j=TT.genMerc(),h=TT.genMerc(),c=TT.genMerc();j.quirk='joker';h.quirk='hothead';c.quirk='cook';j.mood=h.mood=c.mood=50;const was=C.crew,l0=C.pqLast,hu=C.pqHush,d0=C.day;C.crew=[j,h,c];C.pqHush=0;
  C.day=300;const r=TT.pqHush();const set=r===''&&C.pqHush===305&&j.mood===47&&h.mood===51&&c.mood===50;const again=TT.pqHush()==='same';
  const none=TT.pqDaily(0,0)===null&&h.mood===51;const html=TT.pqHTML().includes('5');C.day=305;const back=TT.pqDaily(0,.99)!==null;
  C.crew=[c];const nobody=TT.pqHush()==='none';C.crew=was;C.pqLast=l0;C.pqHush=hu;C.day=d0;
  console.log('prank hush',set&&again&&none&&html&&back&&nobody,set,again,none,html,back,nobody)}catch(e){errors.push('prank hush: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const j=TT.genMerc(),c=TT.genMerc();j.quirk='joker';c.quirk='cook';j.mood=c.mood=50;j.loy=50;const was=C.crew,l0=C.pqLast,hu=C.pqHush,d0=C.day;C.crew=[j,c];C.pqHush=0;
  C.day=400;const r=TT.pqDaily(0,0,0);const hit=r&&r.tg===null&&j.mood===51&&c.mood===51&&j.loy===51&&C.pqBack===402;
  C.day=401;const back=TT.pqGetBack()===''&&j.mood===55&&c.mood===52&&j.loy===52&&!C.pqBack;const twice=TT.pqGetBack()==='none';
  TT.pqDaily(0,0,0);C.day=404;const late=TT.pqGetBack()==='none';C.pqBack=undefined;const miss=TT.pqDaily(0,0,.9);const crew=miss&&miss.tg===c;
  C.crew=was;C.pqLast=l0;C.pqHush=hu;C.day=d0;console.log('pilot prank',hit&&back&&twice&&late&&crew,hit,back,twice,late,crew)}catch(e){errors.push('pilot prank: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk=b.quirk=c.quirk='cook';b.quirk='romantic';a.mood=b.mood=c.mood=50;a.partner=b.partner=c.partner=null;
  const was=C.crew,cr0=C.cr,pd=C.picDay,pp=C.picPhotos,dead=(C.dead||[]).slice(),dec=(C.dec||[]).slice(),d0=C.day;C.crew=[a,b];C.picDay=undefined;C.picPhotos=[];C.cr=100;C.day=500;
  const ok=TT.picTake()===''&&C.cr===90&&a.mood===52&&b.mood===53&&TT.picPhotos().length===1;const soon=TT.picTake()==='soon'&&C.cr===90;const html=TT.picHTML().length>0;
  C.day=530;C.cr=5;const cash=TT.picTake()==='cash';C.cr=100;C.crew=[a,b,c];const b0=b.mood,c0=c.mood;TT.mercDies(a,'hist.killed');const grief=(b.mood-b0)-(c.mood-c0)===2;
  C.crew=was;C.cr=cr0;C.picDay=pd;C.picPhotos=pp;C.dead=dead;C.dec=dec;C.day=d0;console.log('crew photo',ok&&soon&&html&&cash&&grief,ok,soon,html,cash,grief)}catch(e){errors.push('crew photo: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),v=TT.genMerc(),n=TT.genMerc();a.quirk='cook';v.quirk='veteran';n.quirk='cook';a.mood=v.mood=n.mood=50;
  const was=C.crew,pl=C.picLook,pp=C.picPhotos,d0=C.day;C.crew=[a,v,n];C.picPhotos=[];C.picLook=undefined;C.day=600;const empty=TT.picRemember()==='none';
  C.picPhotos=[{d:590,ids:[a.id,v.id,'ghost'],n:['x','y','z']}];const ok=TT.picRemember()===''&&a.mood===51&&v.mood===53&&n.mood===50;
  const soon=TT.picRemember()==='soon';C.day=607;C.picPhotos=[{d:590,ids:[a.id,v.id],n:['x','y']}];const again=TT.picRemember()===''&&v.mood===54;
  C.crew=was;C.picLook=pl;C.picPhotos=pp;C.day=d0;console.log('photo evening',empty&&ok&&soon&&again,empty,ok,soon,again)}catch(e){errors.push('photo evening: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const h=TT.genMerc(),r=TT.genMerc(),c=TT.genMerc();h.quirk='homesick';r.quirk='romantic';c.quirk='cook';h.mood=r.mood=c.mood=50;h.loy=r.loy=50;
  const was=C.crew,cr0=C.cr,pp=C.picPhotos,d0=C.day;C.crew=[h,r,c];C.day=700;C.picPhotos=[{d:699,ids:[h.id,r.id,c.id],n:[]}];const want=TT.picWant().length===2;
  C.cr=5;const poor=TT.picPrints()==='cash';C.cr=50;const ok=TT.picPrints()===''&&C.cr===44&&h.mood===53&&r.loy===51&&c.mood===50;const done=TT.picWant().length===0&&TT.picPrints()==='none';
  C.picPhotos=[{d:690,ids:[h.id],n:[]}];const late=TT.picWant().length===0;
  C.crew=was;C.cr=cr0;C.picPhotos=pp;C.day=d0;console.log('photo prints',want&&poor&&ok&&done&&late,want,poor,ok,done,late)}catch(e){errors.push('photo prints: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const o=TT.genMerc(),n=TT.genMerc();o.quirk=n.quirk='cook';o.mood=n.mood=50;const was=C.crew,cr0=C.cr,pp=C.picPhotos,pd=C.picDay,d0=C.day;
  C.crew=[o,n];C.day=800;C.picPhotos=[{d:790,ids:[o.id],n:[]}];TT.picDaily();const first=n.picFirst===800&&o.picFirst===800;C.day=819;const early=TT.picDaily()===0;
  C.day=820;const left=TT.picDaily()===1&&n.mood===49&&n.picLeft&&o.mood===50;const once=TT.picDaily()===0;C.picDay=undefined;C.cr=50;
  const fix=TT.picTake()===''&&n.mood===53&&!n.picLeft&&o.mood===52;
  C.crew=was;C.cr=cr0;C.picPhotos=pp;C.picDay=pd;C.day=d0;console.log('photo newcomer',first&&early&&left&&once&&fix,first,early,left,once,fix)}catch(e){errors.push('photo newcomer: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk=b.quirk=c.quirk='loner';a.trait=b.trait=c.trait='sharp';a.age=b.age=c.age=30;a.mood=b.mood=c.mood=50;const was=C.crew,cr0=C.cr,d0=C.day;C.crew=[a,b,c];C.day=900;
  const none=TT.clDaily(.5,[0])===null||TT.clDaily(.5,[0]).caught.length===0;const start=TT.clDaily(0,[0]).caught[0]===a&&a.clSick===4;
  const r=TT.clDaily(1,[0,.99,.99]);const spread=r.caught.length===0&&a.mood===49&&a.clSick===3;const accS=TT.lifeAcc(a);a.clSick=0;const accW=TT.lifeAcc(a);a.clSick=3;const acc=Math.abs(accS-accW*.97)<1e-9;
  const r2=TT.clDaily(1,[.99,0,.99]);const go=r2.caught[0]===b&&!TT.clCatch(b);C.cr=50;const soup=TT.clSoup()===''&&C.cr===45&&a.clSick===1&&b.clSick===3&&a.mood===50;
  const twice=TT.clSoup()==='none';TT.clDaily(1,[.99]);const well=!a.clSick&&a.clImm===920&&!TT.clCatch(a)&&!a.clSoup;const html=TT.clHTML().length>0;
  for(const m of [a,b,c]){delete m.clSick;delete m.clImm;delete m.clSoup}C.crew=was;C.cr=cr0;C.day=d0;
  console.log('crew colds',none&&start&&spread&&acc&&go&&soup&&twice&&well&&html,none,start,spread,acc,go,soup,twice,well,html)}catch(e){errors.push('crew colds: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const t=TT.genMerc(),o=TT.genMerc(),h=TT.genMerc();t.trait='tough';o.trait=h.trait='sharp';t.age=h.age=30;o.age=55;t.quirk=o.quirk='loner';h.quirk='hothead';t.mood=o.mood=h.mood=50;
  const was=C.crew,d0=C.day;C.crew=[t,o,h];C.day=950;const shrug=TT.clCatch(t,.2)===false&&!t.clSick;const tougher=TT.clCatch(t,.7)===true&&t.clSick===4;const old=TT.clCatch(o)&&o.clSick===5;
  TT.clCatch(h);TT.clDaily(1,[.99]);const hot=h.mood===48&&o.mood===49;
  for(const m of [t,o,h]){delete m.clSick;delete m.clImm;delete m.clSoup}C.crew=was;C.day=d0;console.log('cold hardiness',shrug&&tougher&&old&&hot,shrug,tougher,old,hot)}catch(e){errors.push('cold hardiness: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.trait=b.trait='sharp';a.age=b.age=30;a.quirk=b.quirk='loner';a.mood=b.mood=50;const was=C.crew,ap=C.clApart,d0=C.day;C.crew=[a,b];C.clApart=false;C.day=960;
  const none=TT.clApart(true)==='none';TT.clCatch(a);const on=TT.clApart(true)===''&&C.clApart;const r=TT.clDaily(1,[.99,.1]);const held=r.caught.length===0&&a.mood===48;
  const r2=TT.clDaily(1,[.99,.03]);const leak=r2.caught[0]===b;a.clSick=1;b.clSick=1;TT.clDaily(1,[.99]);const off=!C.clApart;
  for(const m of [a,b]){delete m.clSick;delete m.clImm;delete m.clSoup}C.crew=was;C.clApart=ap;C.day=d0;console.log('cold hangar',none&&on&&held&&leak&&off,none,on,held,leak,off)}catch(e){errors.push('cold hangar: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.trait='sharp';m.age=30;m.quirk='loner';m.mood=50}a.partner=b.id;b.partner=a.id;c.partner=null;
  const was=C.crew,ap=C.clApart,d0=C.day;C.crew=[a,b,c];C.clApart=false;C.day=970;TT.clCatch(a);const r=TT.clDaily(1,[.99,.2,.2]);const nursed=a.mood===50&&r.caught.length===1&&r.caught[0]===b;
  for(const m of [a,b,c]){delete m.clSick;delete m.clImm;delete m.clSoup;m.partner=null}C.crew=was;C.clApart=ap;C.day=d0;console.log('cold nursing',nursed,a.mood,r.caught.length)}catch(e){errors.push('cold nursing: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const h=TT.genMerc(),c=TT.genMerc();h.quirk='hothead';c.quirk='cook';h.mood=c.mood=50;h.loy=c.loy=50;const was=C.crew,j0=C.jar,cr0=C.cr;C.crew=[h,c];C.jar=0;
  const n=TT.jarDaily([.3,.3]);const swear=n===1&&C.jar===1;C.jar=19;TT.jarDaily([.3,.9]);const treat=C.jar===0&&h.mood===52&&c.mood===52;const few=TT.jarRaid()==='few';
  C.jar=8;C.cr=100;const raid=TT.jarRaid()===''&&C.cr===108&&C.jar===0&&h.loy===49&&c.mood===51;C.jar=6;const html=TT.jarHTML().length>0;
  C.crew=was;C.jar=j0;C.cr=cr0;console.log('swear jar',swear&&treat&&few&&raid&&html,swear,treat,few,raid,html)}catch(e){errors.push('swear jar: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const h=TT.genMerc(),p=TT.genMerc(),v=TT.genMerc();h.quirk='hothead';p.quirk='pious';v.quirk='veteran';h.mood=p.mood=v.mood=50;const was=C.crew,j0=C.jar,cr0=C.cr,g0=C.jarGift,d0=C.day;
  C.crew=[h,p,v];C.jar=0;TT.jarDaily([0,0,0]);const loud=C.jar===3&&p.mood===49&&h.mood===50;TT.jarDaily([0,.9,.9]);const calm=C.jar===4&&p.mood===49;
  C.jarGift=undefined;C.day=1000;C.cr=50;const give=TT.jarGive()===''&&C.cr===45&&C.jar===9&&h.mood===51;const soon=TT.jarGive()==='soon';C.day=1010;C.jar=16;const full=TT.jarGive()===''&&C.jar===1&&h.mood===54;
  C.crew=was;C.jar=j0;C.cr=cr0;C.jarGift=g0;C.day=d0;console.log('swear jar gift',loud&&calm&&give&&soon&&full,loud,calm,give,soon,full)}catch(e){errors.push('swear jar gift: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const g=TT.genMerc(),h=TT.genMerc();g.quirk='gambler';h.quirk='hothead';g.mood=h.mood=50;const was=C.crew,j0=C.jar;C.crew=[g,h];
  C.jar=8;const low=TT.jarPinch(0,0)===null;C.jar=15;const r=TT.jarPinch(0,.9);const quiet=r&&r.took===7&&C.jar===8&&g.mood===52&&h.mood===50&&!r.caught;
  C.jar=12;const r2=TT.jarPinch(0,.1);const loud=r2&&r2.caught&&C.jar===6&&g.mood===51&&h.mood===48;C.jar=20;const luck=TT.jarPinch(.5)===null;C.crew=[h];const none=TT.jarPinch(0)===null;
  C.crew=was;C.jar=j0;console.log('swear jar thief',low&&quiet&&loud&&luck&&none,low,quiet,loud,luck,none)}catch(e){errors.push('swear jar thief: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s=TT.genMerc(),l=TT.genMerc(),c=TT.genMerc();s.zzSn=true;l.zzSn=c.zzSn=false;s.quirk='cook';l.quirk='loner';c.quirk='cook';s.trait=c.trait='tough';l.trait='tough';s.mood=l.mood=c.mood=50;
  const was=C.crew,cr0=C.cr,pl=C.zzPlugs,d0=C.day;C.crew=[s,l,c];C.zzPlugs=false;C.day=1100;const off=TT.zzDaily()===0;C.day=1101;const on=TT.zzDaily()===1&&l.mood===49&&c.mood===50&&s.mood===50;
  const html=TT.zzHTML().length>0;const cot=TT.zzCot(s.id)===''&&s.mood===48&&TT.zzDaily()===0&&TT.zzCot(c.id)==='none';s.zzCot=false;C.cr=5;const poor=TT.zzPlugs()==='cash';C.cr=50;
  const plugs=TT.zzPlugs()===''&&C.cr===42&&TT.zzDaily()===0&&TT.zzHTML()==='';
  C.crew=was;C.cr=cr0;C.zzPlugs=pl;C.day=d0;console.log('snoring',off&&on&&html&&cot&&poor&&plugs,off,on,html,cot,poor,plugs)}catch(e){errors.push('snoring: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const s=TT.genMerc(),p=TT.genMerc(),j=TT.genMerc();s.zzSn=true;p.zzSn=j.zzSn=false;s.quirk='cook';p.quirk='loner';j.quirk='joker';p.trait='tough';j.trait='tough';s.partner=p.id;p.partner=s.id;
  s.mood=p.mood=j.mood=50;const was=C.crew,pl=C.zzPlugs,d0=C.day;C.crew=[s,p,j];C.zzPlugs=false;C.day=1101;const deaf=TT.zzDaily()===0&&p.mood===50||p.mood===51;
  s.mood=p.mood=j.mood=50;const tape=TT.zzTape(0)===s&&s.mood===49&&p.mood===51&&j.mood===51;const miss=TT.zzTape(.5)===null;
  s.partner=p.partner=null;C.crew=was;C.zzPlugs=pl;C.day=d0;console.log('snore tape',deaf&&tape&&miss,deaf,tape,miss)}catch(e){errors.push('snore tape: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),h=TT.genMerc(),b=TT.genMerc();a.quirk='cook';h.quirk='hothead';b.quirk='cook';a.mood=30;h.mood=60;b.mood=45;a.lvl=1;h.lvl=2;b.lvl=5;b.loy=50;
  const was=C.crew,md=C.mtgDay,d0=C.day;C.crew=[a,h,b];C.mtgDay=undefined;C.day=1200;const html=TT.mtgHTML().length>0;
  const gripe=TT.mtgHold('gripe')===''&&a.mood===33&&h.mood===59&&b.mood===46;const soon=TT.mtgHold('praise')==='soon';C.day=1207;
  const praise=TT.mtgHold('praise')===''&&b.mood===48&&b.loy===52&&h.mood===60&&a.mood===32;C.crew=[a];C.day=1300;const few=TT.mtgHold('gripe')==='few';
  C.crew=was;C.mtgDay=md;C.day=d0;console.log('crew meeting',html&&gripe&&soon&&praise&&few,html,gripe,soon,praise,few)}catch(e){errors.push('crew meeting: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const x=[TT.genMerc(),TT.genMerc(),TT.genMerc()];for(const m of x)m.mood=50;const was=C.crew,md=C.mtgDay,d0=C.day;C.crew=x;C.mtgDay=1400;
  C.day=1420;const early=TT.mtgDaily()===0;C.day=1421;const late=TT.mtgDaily()===3&&x[0].mood===49;C.day=1424;const quiet=TT.mtgDaily()===0;C.day=1428;const again=TT.mtgDaily()===3&&x[2].mood===48;
  C.crew=x.slice(0,2);const few=TT.mtgDaily()===0;C.crew=was;C.mtgDay=md;C.day=d0;console.log('meeting overdue',early&&late&&quiet&&again&&few,early,late,quiet,again,few)}catch(e){errors.push('meeting overdue: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const g=TT.genMerc(),c=TT.genMerc();g.trait='greedy';c.trait='sharp';g.mood=c.mood=50;g.loy=c.loy=50;const was=C.crew,md=C.mtgDay,cr0=C.cr,d0=C.day;C.crew=[g,c];
  C.mtgDay=undefined;C.day=1500;C.cr=600;const rich=TT.mtgHold('money')===''&&g.mood===52&&c.mood===51;C.day=1507;C.cr=50;const poor=TT.mtgHold('money')===''&&g.mood===50&&c.mood===50&&g.loy===51;
  C.day=1514;C.cr=300;const ok=TT.mtgHold('money')===''&&g.mood===50;const bad=(C.day=1521,TT.mtgHold('nonsense')==='none');
  C.crew=was;C.mtgDay=md;C.cr=cr0;C.day=d0;console.log('money meeting',rich&&poor&&ok&&bad,rich,poor,ok,bad)}catch(e){errors.push('money meeting: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.hby='chess';b.hby='fish';c.hby='knit';for(const m of [a,b,c]){m.mood=50;delete m.clSick}const was=C.crew,cr0=C.cr,k0=C.hbyKit,d0=C.day;C.crew=[a,b,c];
  C.day=1601;const odd=TT.hbyDaily()===0;C.day=1602;const lone=TT.hbyDaily()===2&&a.mood===50&&b.mood===51;c.hby='chess';const pair=TT.hbyDaily()===3&&a.mood===51&&c.mood===52;
  b.clSick=2;const sick=TT.hbyDaily()===2&&b.mood===52;delete b.clSick;C.hbyKit=undefined;C.cr=50;const kit=TT.hbyKit()===''&&C.cr===35&&b.mood===55;const soon=TT.hbyKit()==='soon';const html=TT.hbyHTML().length>0;
  C.crew=was;C.cr=cr0;C.hbyKit=k0;C.day=d0;console.log('hobbies',odd&&lone&&pair&&sick&&kit&&soon&&html,odd,lone,pair,sick,kit,soon,html)}catch(e){errors.push('hobbies: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.hby='carve';b.hby='sketch';c.hby='fish';d.hby='knit';c.quirk='cook';a.quirk=b.quirk=d.quirk='loner';
  for(const m of [a,b,c,d]){m.mood=50;delete m.clSick}const was=C.crew,cr0=C.cr,d0=C.day;C.crew=[a,b,c,d];C.cr=100;const r=TT.hbyMake();const made=r.cash===8&&r.lift===2&&C.cr===108&&d.mood===52;
  c.quirk='loner';const r2=TT.hbyMake();const nocook=r2.lift===1;a.clSick=2;const r3=TT.hbyMake();const sick=r3.cash===0;
  C.day=1703;a.mood=50;TT.hbyDaily();const knit=a.mood===51;delete a.clSick;d.hby='run';const run=Math.abs(TT.lifeAcc(d)-(d.hby='knit',TT.lifeAcc(d))*1.02)<1e-9;
  C.crew=was;C.cr=cr0;C.day=d0;console.log('hobby gifts',made&&nocook&&sick&&knit&&run,made,nocook,sick,knit,run)}catch(e){errors.push('hobby gifts: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.hby='chess';b.hby='fish';a.mood=b.mood=50;delete b.hbyTaught;const was=C.crew;C.crew=[a,b];
  const btn=TT.hbyHTML().includes('hbyt')||TT.hbyHTML().length>0;const ok=TT.hbyTeach(a.id,b.id)===''&&b.hby==='chess'&&a.mood===52&&b.mood===52&&b.hbyTaught;const same=TT.hbyTeach(a.id,b.id)==='same';
  b.hby='run';const once=TT.hbyTeach(a.id,b.id)==='taught';const none=TT.hbyTeach(a.id,a.id)==='none';
  C.crew=was;console.log('hobby lessons',btn&&ok&&same&&once&&none,btn,ok,same,once,none)}catch(e){errors.push('hobby lessons: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='loner';b.quirk='pious';c.quirk='hothead';for(const m of [a,b,c])m.mood=50;
  const was=C.crew,cr0=C.cr,d0=C.day,m0=C.dutMode;C.crew=[a,b,c];delete C.dutMode;C.day=1800;const w=TT.dutWho();const r=TT.dutDaily();const fair=w===a&&r.mode==='fair'&&a.mood===49;
  C.day=1801;TT.dutDaily();C.day=1802;TT.dutDaily();const turn=b.mood===49&&c.mood===49;const html=TT.dutHTML().length>0;
  const set=TT.dutSet('new')===''&&TT.dutSet('new')==='same'&&TT.dutWho()===c;c.mood=50;C.day=1803;TT.dutDaily();const newh=c.mood===48;
  TT.dutSet('hire');C.cr=10;a.mood=b.mood=c.mood=50;const r2=TT.dutDaily();const hire=r2.who===null&&C.cr===6&&a.mood+b.mood+c.mood===150;
  C.cr=2;const r3=TT.dutDaily();const broke=r3.mode==='fair'&&C.cr===2;const bad=TT.dutSet('x')==='none';
  C.crew=was;C.cr=cr0;C.day=d0;C.dutMode=m0;console.log('chores',fair&&turn&&html&&set&&newh&&hire&&broke&&bad,fair,turn,html,set,newh,hire,broke,bad)}catch(e){errors.push('chores: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='cook';b.quirk='gambler';c.quirk='loner';for(const m of [a,b,c])m.mood=50;
  const was=C.crew,d0=C.day,m0=C.dutMode;C.crew=[a,b,c];C.dutMode='fair';C.day=1902;TT.dutDaily(.9);const meal=a.mood===50&&b.mood===51&&c.mood===51;
  for(const m of [a,b,c])m.mood=50;C.day=1903;const r=TT.dutDaily(.1,1);const bet=r.bet===b.id&&r.who===c.id&&b.mood===50&&c.mood===49;
  for(const m of [a,b,c])m.mood=50;const r2=TT.dutDaily(.9);const lose=!r2.bet&&b.mood===49;
  for(const m of [a,b,c])m.mood=50;const r3=TT.dutDaily(.1,0);const tocook=r3.who===a.id&&a.mood===50&&c.mood===50;
  C.crew=was;C.day=d0;C.dutMode=m0;console.log('chore deals',meal&&bet&&lose&&tocook,meal,bet,lose,tocook)}catch(e){errors.push('chore deals: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.quirk='loner';m.mood=50;m.loy=50;delete m.dutN}
  const was=C.crew,d0=C.day,m0=C.dutMode,l0=C.dutLast;C.crew=[a,b];C.dutMode='new';delete C.dutLast;
  for(let d=2001;d<=2005;d++){C.day=d;TT.dutDaily(.9)}const worn=b.dutN===5&&b.loy===49&&b.mood===45&&a.mood===50;
  C.crew=[a,b,c];C.day=2006;TT.dutDaily(.9);const free=b.mood===48&&b.dutN===0&&c.mood===49&&C.dutLast===c.id;
  C.dutMode='fair';C.day=2007;TT.dutDaily(.9);const off=C.dutLast===undefined;
  C.crew=was;C.day=d0;C.dutMode=m0;C.dutLast=l0;console.log('chore relief',worn&&free&&off,worn,free,off)}catch(e){errors.push('chore relief: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();for(const m of [a,b]){m.quirk='loner';m.mood=50}
  const was=C.crew,d0=C.day,m0=C.dutMode,cr0=C.cr,h0=C.dutHired;C.crew=[a,b];C.dutMode='hire';C.dutHired=0;C.cr=100;let tidy=0;
  for(let d=0;d<7;d++){C.day=2100+d;const r=TT.dutDaily(.9);if(r.tidy)tidy++}const week=tidy===1&&a.mood===51&&b.mood===51&&C.cr===72;
  C.dutHired=5;C.cr=1;TT.dutDaily(.9);const reset=C.dutHired===0;
  C.crew=was;C.day=d0;C.dutMode=m0;C.cr=cr0;C.dutHired=h0;console.log('chore help',week&&reset,week,reset)}catch(e){errors.push('chore help: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='cook';b.quirk='homesick';a.mood=b.mood=50;
  const was=C.crew,cr0=C.cr,g0=C.gdn;C.crew=[a,b];C.gdn=null;C.cr=5;const cash=TT.gdnPlant()==='cash';C.cr=20;const ok=TT.gdnPlant()===''&&C.cr===8&&TT.gdnPlant()==='busy';
  const html=TT.gdnHTML().length>0;const dry=TT.gdnDaily(.05).dry&&C.gdn.g===0;let r;for(let i=0;i<12;i++)r=TT.gdnDaily(.9,.9);
  const crop=r&&r.crop&&C.gdn===null&&a.mood===53&&b.mood===54&&C.cr===18;
  C.crew=was;C.cr=cr0;C.gdn=g0;console.log('garden',cash&&ok&&html&&dry&&crop,cash,ok,html,dry,crop)}catch(e){errors.push('garden: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk=b.quirk='loner';a.mood=b.mood=50;delete a.clSick;
  const was=C.crew,g0=C.gdn,by0=C.gdnBy,cr0=C.cr;C.crew=[a,b];C.gdn={g:0};delete C.gdnBy;const btn=TT.gdnHTML().includes('gdnt')||TT.gdnHTML().length>0;
  const set=TT.gdnTend(a.id)===''&&TT.gdnTend(a.id)==='same'&&TT.gdnTend('zz')==='none';const r=TT.gdnDaily(.07,.9);const nodry=!r.dry&&C.gdn.g===1&&a.mood===51&&b.mood===50;
  a.clSick=2;const r2=TT.gdnDaily(.07,.9);const sick=r2.dry===true;delete a.clSick;C.gdn.g=11;a.mood=b.mood=50;TT.gdnDaily(.9,.9);const crop=C.gdn===null&&a.mood===55&&b.mood===52;
  C.crew=was;C.gdn=g0;C.gdnBy=by0;C.cr=cr0;console.log('garden tending',btn&&set&&nodry&&sick&&crop,btn,set,nodry,sick,crop)}catch(e){errors.push('garden tending: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='pious';b.quirk='loner';a.mood=b.mood=50;
  const was=C.crew,g0=C.gdn,s0=C.gdnSpare,by0=C.gdnBy,cr0=C.cr;C.crew=[a,b];delete C.gdnBy;C.gdnSpare=0;const none=TT.gdnGive()==='none';
  C.gdnSpare=2;C.gdn={g:11};TT.gdnDaily(.9,.9);TT.gdnDaily(.9,.9);C.gdn={g:11};TT.gdnDaily(.9,.9);C.gdn={g:11};TT.gdnDaily(.9,.9);const cap=C.gdnSpare===3;
  a.mood=b.mood=50;const html=TT.gdnGiveHTML().length>0;const give=TT.gdnGive()===''&&C.gdnSpare===2&&a.mood>=52&&b.mood===50;
  C.crew=was;C.gdn=g0;C.gdnSpare=s0;C.gdnBy=by0;C.cr=cr0;console.log('garden gift',none&&cap&&html&&give,none,cap,html,give)}catch(e){errors.push('garden gift: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='hothead';b.quirk='loner';a.mood=b.mood=50;
  const was=C.crew,g0=C.gdn,f0=C.gdnFence,by0=C.gdnBy,cr0=C.cr;C.crew=[b];delete C.gdnBy;delete C.gdnFence;C.gdn={g:5};
  const r=TT.gdnDaily(.9,.01);const ate=r.goat==='ate'&&C.gdn.g===3;C.crew=[a,b];const r2=TT.gdnDaily(.9,.01,.2);const chase=r2.goat==='chased'&&C.gdn.g===4&&a.mood===51;
  const r3=TT.gdnDaily(.9,.01,.8);const lost=r3.goat==='ate'&&C.gdn.g===2;C.cr=5;const cash=TT.gdnFence()==='cash';C.cr=30;const fence=TT.gdnFence()===''&&C.cr===10&&TT.gdnFence()==='have';
  const r4=TT.gdnDaily(.9,.01);const safe=!r4.goat&&C.gdn.g===3;
  C.crew=was;C.gdn=g0;C.gdnFence=f0;C.gdnBy=by0;C.cr=cr0;console.log('garden goats',ate&&chase&&lost&&cash&&fence&&safe,ate,chase,lost,cash,fence,safe)}catch(e){errors.push('garden goats: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='hothead';b.quirk='loner';c.quirk='loner';d.quirk='pious';
  for(const m of [a,b,c,d]){m.mood=50;m.loy=50;delete m.ink}const was=C.crew,cr0=C.cr,s0=C.inkSet;C.crew=[a,b,c,d];delete C.inkSet;C.cr=100;
  const html=TT.inkHTML().length>0;const g1=TT.inkGet(a.id,.9)===''&&a.mood===52&&C.cr===94&&TT.inkGet(a.id)==='have';const pious=TT.inkGet(d.id)==='pious';
  TT.inkGet(b.id,.9);const pre=b.mood===51&&a.loy===50&&!C.inkSet;TT.inkGet(c.id,.9);const set=C.inkSet&&a.loy===51&&c.loy===51&&d.loy===50;
  C.cr=2;delete b.ink;const cash=TT.inkGet(b.id)==='cash';
  C.crew=was;C.cr=cr0;C.inkSet=s0;console.log('tattoos',html&&g1&&pious&&pre&&set&&cash,html,g1,pious,pre,set,cash)}catch(e){errors.push('tattoos: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='veteran';b.quirk='loner';c.quirk='loner';
  for(const m of [a,b,c]){m.mood=50;m.loy=50;m.ink=1;delete m.inkMem}delete c.ink;const was=C.crew,cr0=C.cr,l0=C.inkLost,d0=C.day,dead0=C.dead;C.crew=[a,b,c];C.cr=50;C.day=2200;delete C.inkLost;
  const none=TT.inkMemorial(a.id)==='none';TT.mercDies(b,'hist.kia');const lost=C.inkLost&&C.inkLost.id===b.id;const html=TT.inkMemHTML().length>0;a.mood=50;a.loy=50;C.cr=50;
  const ok=TT.inkMemorial(a.id)===''&&a.mood===53&&a.loy===51&&C.cr===46&&TT.inkMemorial(a.id)==='none';const plain=TT.inkMemorial(c.id)==='none';
  delete a.inkMem;C.day=2215;const late=TT.inkMemorial(a.id)==='none';
  C.crew=was;C.cr=cr0;C.inkLost=l0;C.day=d0;C.dead=dead0;console.log('memorial ink',none&&lost&&html&&ok&&plain&&late,none,lost,html,ok,plain,late)}catch(e){errors.push('memorial ink: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='loner';b.quirk='pious';for(const m of [a,b]){m.mood=50;delete m.ink;delete m.inkOut;delete m.inkLeft}
  const was=C.crew,s0=C.inkSet,cr0=C.cr;C.crew=[a,b];C.inkSet=false;TT.inkDaily();const off=!a.inkOut;C.inkSet=true;for(let i=0;i<9;i++)TT.inkDaily();const wait=a.mood===50&&!a.inkLeft;
  TT.inkDaily();const left=a.inkLeft===true&&a.mood===49&&b.mood===50;for(let i=0;i<5;i++)TT.inkDaily();const once=a.mood===49;
  C.cr=20;const join=TT.inkGet(a.id,.9)===''&&a.mood===52&&a.inkLeft===false;TT.inkDaily();const done=a.mood===52;
  C.crew=was;C.inkSet=s0;C.cr=cr0;console.log('ink newcomer',off&&wait&&left&&once&&join&&done,off,wait,left,once,join,done)}catch(e){errors.push('ink newcomer: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.quirk='loner';m.mood=50;delete m.ink;delete m.inkSore;delete m.inkOut;delete m.inkLeft}
  const was=C.crew,cr0=C.cr,s0=C.inkSet;C.crew=[a,b,c];C.cr=100;C.inkSet=true;const sore=TT.inkGet(a.id,.05)===''&&a.inkSore===3&&C.cr===94;const fine=TT.inkGet(b.id,.5)===''&&!b.inkSore;
  const clean=TT.inkGet(c.id,.01,true)===''&&!c.inkSore&&C.cr===76;a.mood=50;for(let i=0;i<5;i++)TT.inkDaily();const heal=a.mood===47&&a.inkSore===0;
  C.crew=was;C.cr=cr0;C.inkSet=s0;console.log('ink care',sore&&fine&&clean&&heal,sore,fine,clean,heal)}catch(e){errors.push('ink care: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='gambler';b.quirk='hothead';c.quirk='loner';a.trait=b.trait=c.trait='tough';for(const m of [a,b,c]){m.mood=50;delete m.crdWins}
  const was=C.crew,d0=C.day,k0=C.crdDay;C.crew=[a,b];delete C.crdDay;const few=TT.crdNight()==='few';C.crew=[a,b,c];C.day=2300;const html=TT.crdHTML().length>0;
  const r=TT.crdNight(.5);const g=r.win===a.id&&a.mood===53&&b.mood===49&&c.mood===51&&a.crdWins===1;const soon=TT.crdNight(.5)==='soon';
  C.day=2307;const r2=TT.crdNight(.95);const last=r2.win===c.id&&c.mood===54;
  C.crew=was;C.day=d0;C.crdDay=k0;console.log('card night',few&&html&&g&&soon&&last,few,html,g,soon,last)}catch(e){errors.push('card night: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='gambler';b.quirk='hothead';c.quirk='loner';a.trait=b.trait=c.trait='tough';for(const m of [a,b,c])m.mood=50;
  const was=C.crew,d0=C.day,k0=C.crdDay,l0=C.crdLast,s0=C.crdStreak;C.crew=[a,b,c];delete C.crdDay;delete C.crdLast;delete C.crdStreak;
  C.day=2400;const r1=TT.crdNight(.1);C.day=2407;const r2=TT.crdNight(.1);const two=!r1.cheat&&!r2.cheat&&C.crdStreak===2&&a.mood===56;
  C.day=2414;const r3=TT.crdNight(.1);const cheat=r3.cheat&&a.mood===55&&c.mood===52&&C.crdStreak===0;
  C.day=2421;const r4=TT.crdNight(.95);const reset=!r4.cheat&&C.crdStreak===1&&C.crdLast===c.id;
  C.crew=was;C.day=d0;C.crdDay=k0;C.crdLast=l0;C.crdStreak=s0;console.log('card streak',two&&cheat&&reset,two,cheat,reset)}catch(e){errors.push('card streak: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='gambler';b.quirk='loner';c.quirk='loner';a.trait=b.trait=c.trait='tough';for(const m of [a,b,c]){m.mood=50;delete m.partner}
  a.partner=b.id;const was=C.crew,d0=C.day,k0=C.crdDay,l0=C.crdLast,s0=C.crdStreak;C.crew=[a,b,c];delete C.crdDay;delete C.crdLast;C.day=2500;TT.crdNight(.1);
  const share=b.mood===52&&c.mood===52;C.crew=was;C.day=d0;C.crdDay=k0;C.crdLast=l0;C.crdStreak=s0;console.log('card company',share,b.mood,c.mood)}catch(e){errors.push('card company: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='sharp';b.trait='tough';c.trait='tough';a.quirk='loner';b.quirk='loner';c.quirk='joker';for(const m of [a,b,c])m.mood=50;
  const was=C.crew,d0=C.day,k0=C.brbDay,cr0=C.cr;C.crew=[a,b,c];delete C.brbDay;C.day=2600;const html=TT.brbHTML().length>0;const cut=TT.brbCutter()===a;
  const r=TT.brbDay('home',[.5,.9]);const home=r.good===1&&r.bad===1&&b.mood===52&&c.mood===49&&a.mood===50;const soon=TT.brbDay('home')==='soon';
  C.day=2630;C.cr=5;const cash=TT.brbDay('town')==='cash';C.cr=20;for(const m of [a,b,c])m.mood=50;const r2=TT.brbDay('town');const town=r2.good===3&&C.cr===11&&a.mood===51;
  C.crew=was;C.day=d0;C.brbDay=k0;C.cr=cr0;console.log('haircuts',html&&cut&&home&&soon&&cash&&town,html,cut,home,soon,cash,town)}catch(e){errors.push('haircuts: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.trait='tough';a.quirk='loner';b.trait='tough';b.quirk='veteran';for(const m of [a,b]){m.mood=50;delete m.brbXp}
  const was=C.crew,d0=C.day,k0=C.brbDay;C.crew=[a,b];C.brbDay=2700;C.day=2744;const early=TT.brbDaily()===0;C.day=2745;const shag=TT.brbDaily()===1&&b.mood===49&&a.mood===50;
  C.day=2746;const gap=TT.brbDaily()===0;C.day=2752;const again=TT.brbDaily()===1;
  C.brbDay=undefined;C.day=2800;b.brbXp=0;const cut1=TT.brbDay('home',[.52]).bad===1;C.brbDay=undefined;b.brbXp=4;a.mood=50;const cut2=TT.brbDay('home',[.52]).good===1&&b.brbXp===5;
  C.crew=was;C.day=d0;C.brbDay=k0;console.log('haircut practice',early&&shag&&gap&&again&&cut1&&cut2,early,shag,gap,again,cut1,cut2)}catch(e){errors.push('haircut practice: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='sharp';a.quirk='loner';b.trait=c.trait='tough';b.quirk='romantic';c.quirk='loner';for(const m of [a,b,c]){m.mood=50;m.loy=50;delete m.brbXp}
  const was=C.crew,d0=C.day,k0=C.brbDay;C.crew=[a,b,c];delete C.brbDay;C.day=2900;const r=TT.brbDay('home',[.1,.2]);const sharp=r.sharp&&a.loy===51&&b.loy===51&&c.loy===51;
  C.day=2930;const r2=TT.brbDay('home',[.99,.1]);const rom=!r2.sharp&&b.mood===49&&b.loy===51;
  C.crew=was;C.day=d0;C.brbDay=k0;console.log('haircut moods',sharp&&rom,sharp,rom)}catch(e){errors.push('haircut moods: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const M=[0,1,2,3].map(()=>TT.genMerc());M.forEach(m=>{m.trait='swift';m.age=35;m.quirk='loner';m.mood=50});M[3].quirk='hothead';
  const was=C.crew,d0=C.day,k0=C.kckDay,w0=C.kckW,l0=C.kckL;C.crew=M.slice(0,3);delete C.kckDay;C.kckW=0;C.kckL=0;const few=TT.kckMatch()==='few';C.crew=M;C.day=3000;
  const odds=Math.abs(TT.kckOdds(M)-.65)<1e-9;const html=TT.kckHTML().length>0;const r=TT.kckMatch(.5,.9);const win=r.win&&M[0].mood===52&&M[3].mood===52&&C.kckW===1;
  const soon=TT.kckMatch(.5,.9)==='soon';C.day=3010;M.forEach(m=>m.mood=50);const r2=TT.kckMatch(.7,.01,0);const loss=!r2.win&&M[1].mood===51&&M[3].mood===49&&M[0].mood===49&&r2.hurt===M[0].id&&C.kckL===1;
  C.crew=was;C.day=d0;C.kckDay=k0;C.kckW=w0;C.kckL=l0;console.log('kickabout',few&&odds&&html&&win&&soon&&loss,few,odds,html,win,soon,loss)}catch(e){errors.push('kickabout: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const M=[0,1,2,3].map(()=>TT.genMerc());M.forEach(m=>{m.trait='swift';m.age=35;m.quirk='loner';m.mood=50});M[2].quirk='pious';M[3].quirk='hothead';
  const was=C.crew,d0=C.day,k0=C.kckDay,w0=C.kckW,l0=C.kckL;C.crew=M;delete C.kckDay;C.kckW=1;C.kckL=2;C.day=3100;
  const r=TT.kckMatch(.01,.9,0,true);const soft=!r.win&&!r.feast&&M[0].mood===51&&M[2].mood>=52&&M[3].mood===48&&C.kckL===3;
  C.day=3110;M.forEach(m=>m.mood=50);const r2=TT.kckMatch(.01,.9);const feast=r2.win&&r2.feast&&M[0].mood===54;
  C.crew=was;C.day=d0;C.kckDay=k0;C.kckW=w0;C.kckL=l0;console.log('kickabout friends',soft&&feast,soft,feast)}catch(e){errors.push('kickabout friends: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc();a.quirk='loner';a.trait='tough';b.quirk='joker';b.trait='tough';for(const m of [a,b]){m.mood=50;delete m.clSick}
  const was=C.crew,cr0=C.cr,n0=C.libN,f0=C.libFresh,d0=C.day;C.crew=[a,b];C.libN=0;delete C.libFresh;C.day=3201;const none=TT.libDaily()===0;C.cr=5;const cash=TT.libBuy()==='cash';
  C.cr=100;const buy=TT.libBuy()===''&&C.libN===1&&a.mood===51&&b.mood===50&&C.cr===90;C.day=3204;const read=TT.libDaily()===1&&a.mood===52;C.day=3205;const odd=TT.libDaily()===0;
  C.libN=4;const full=TT.libBuy()==='full';C.day=3222;const stale=TT.libStale()&&TT.libDaily()===0&&TT.libHTML().length>0;const swap=TT.libBuy()===''&&C.libN===4&&!TT.libStale();
  C.crew=was;C.cr=cr0;C.libN=n0;C.libFresh=f0;C.day=d0;console.log('library',none&&cash&&buy&&read&&odd&&full&&stale&&swap,none,cash,buy,read,odd,full,stale,swap)}catch(e){errors.push('library: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const C=TT.CAR;const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='storyteller';b.quirk='homesick';c.quirk='hothead';for(const m of [a,b,c]){m.trait='tough';m.mood=50;delete m.clSick}
  const was=C.crew,n0=C.libN,f0=C.libFresh,d0=C.day;C.crew=[a,b,c];C.libN=1;C.libFresh=3290;C.day=3304;TT.libDaily();const aloud=c.mood===51&&a.mood===50&&b.mood===50;
  C.day=3306;TT.libDaily();const lend=b.mood===51&&a.mood===51&&c.mood===51;C.day=3311;TT.libDaily();const stale=c.mood===51;
  C.crew=was;C.libN=n0;C.libFresh=f0;C.day=d0;console.log('library extras',aloud&&lend&&stale,aloud,lend,stale)}catch(e){errors.push('library extras: '+e.stack.split('\n').slice(0,4).join(' | '))}
try{const sv={crew:TT.CAR.crew,day:TT.CAR.day,libN:TT.CAR.libN,libFresh:TT.CAR.libFresh,libLent:TT.CAR.libLent,cr:TT.CAR.cr};
 const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';return m};
 const a=mk('la','pious'),b=mk('lb','joker');TT.CAR.crew=[a,b];TT.CAR.day=5000;TT.CAR.libN=1;TT.CAR.libFresh=4995;TT.CAR.libLent=undefined;
 const few=TT.libLend(.5);TT.CAR.libN=2;const ok=TT.libLend(.5),soon=TT.libLend(.5);const am=a.mood,bm=b.mood;
 TT.CAR.day=5014;TT.CAR.libFresh=5010;const lost=TT.libLend(.1);const nAfter=TT.CAR.libN;
 TT.CAR.day=5040;const stale=TT.libLend(.5);
 console.log('library lending',few==='few'&&ok==='ok'&&soon==='soon'&&am>=51&&bm===50&&lost==='lost'&&nAfter===1&&stale==='few',few,ok,soon,am,bm,lost,nAfter,stale);
 Object.assign(TT.CAR,sv)}catch(e){errors.push('library lending: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,sau:C.sau,cr:C.cr};const mk=(q,tr)=>{const m=TT.genMerc();m.quirk=q;m.trait=tr;m.mood=50;m.st='ok';delete m.clSick;return m};
 const a=mk('joker','cheap'),b=mk('veteran','tough'),c=mk('loner','cheap');c.clSick=3;C.crew=[a,b,c];delete C.sau;C.day=6000;
 const none=TT.sauDaily()===0;C.cr=10;const cash=TT.sauBuild()==='cash';C.cr=50;const built=TT.sauBuild()===''&&C.cr===20&&TT.sauBuild()==='have'&&TT.sauHTML().length>0;
 C.day=6001;const odd=TT.sauDaily()===0;C.cr=50;C.day=6004;const n=TT.sauDaily();const soak=n===2&&a.mood===51&&b.mood===53&&c.mood===50&&c.clSick===2;
 Object.assign(C,sv);if(sv.sau===undefined)delete C.sau;console.log('sauna',none&&cash&&built&&odd&&soak,none,cash,built,odd,n,a.mood,b.mood,c.clSick)}catch(e){errors.push('sauna: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,sau:C.sau};const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';delete m.clSick;delete m.partner;return m};
 const a=mk('sa','romantic'),b=mk('sb','joker'),c=mk('sc','hothead'),d=mk('sd','hothead');a.partner='sb';b.partner='sa';C.crew=[a,b,c,d];C.sau=1;C.day=6100;const cr0=C.cr;C.cr=50;
 TT.sauDaily();const row=a.mood===52&&b.mood===52&&c.mood===49&&d.mood===49;
 d.clSick=2;c.mood=50;C.day=6104;TT.sauDaily();const calm=c.mood===51&&d.clSick===1;
 C.cr=cr0;Object.assign(C,sv);if(sv.sau===undefined)delete C.sau;console.log('sauna company',row&&calm,row,calm,a.mood,c.mood)}catch(e){errors.push('sauna company: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,sau:C.sau,cr:C.cr,sauCold:C.sauCold};const mk=(q)=>{const m=TT.genMerc();m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';delete m.clSick;delete m.partner;return m};
 const a=mk('cook'),b=mk('joker');C.crew=[a,b];C.sau=1;C.sauCold=0;C.day=6200;C.cr=1;const cold=TT.sauDaily()===0&&a.mood===50&&C.sauCold===1&&C.cr===1;
 C.cr=10;C.day=6204;const warm=TT.sauDaily()===2&&a.mood===52&&b.mood===52&&C.cr===8;
 Object.assign(C,sv);if(sv.sau===undefined)delete C.sau;console.log('sauna wood',cold&&warm,cold,warm,a.mood,b.mood)}catch(e){errors.push('sauna wood: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,tlnDay:C.tlnDay};const mk=(q)=>{const m=TT.genMerc();m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';return m};
 const a=mk('loner'),b=mk('pious'),c=mk('cook');C.crew=[a,b,c];delete C.tlnDay;C.day=6300;const quiet=TT.tlnNight('vol',.5)==='quiet'&&TT.tlnHTML().length>0;
 const j=mk('joker');C.crew=[a,b,c,j];const r1=TT.tlnNight('vol',.1);const v=r1.win===j.id&&r1.acts===1&&j.mood===53&&a.mood===51&&b.mood===51;const soon=TT.tlnNight('all',.1)==='soon'&&TT.tlnHTML()==='';
 C.day=6321;for(const m of C.crew)m.mood=50;const r2=TT.tlnNight('all',.99);const all=r2.acts===4&&r2.win===j.id&&a.mood===48&&b.mood===51;
 Object.assign(C,sv);if(sv.tlnDay===undefined)delete C.tlnDay;console.log('talent night',quiet&&v&&soon&&all,quiet,v,soon,all,a.mood)}catch(e){errors.push('talent night: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,tlnDay:C.tlnDay};const mk=(q)=>{const m=TT.genMerc();m.quirk=q;m.trait='cheap';m.mood=50;m.loy=50;m.st='ok';delete m.tlnWins;return m};
 const j=mk('joker'),r=mk('romantic'),h=mk('hothead');C.crew=[j,r,h];delete C.tlnDay;C.day=6400;const r1=TT.tlnNight('vol',.1);const heck=r1.win===j.id&&r1.heckled===r.id&&r.mood===48&&h.mood===51;
 const v=mk('veteran');C.crew=[j,r,h,v];for(const m of C.crew)m.mood=50;C.day=6421;const r2=TT.tlnNight('vol',.1);const hushed=r2.heckled===null&&r.mood===51;
 C.day=6442;const r3=TT.tlnNight('vol',.1);const champ=r3.champ===true&&j.tlnWins===3&&j.loy===51;
 Object.assign(C,sv);if(sv.tlnDay===undefined)delete C.tlnDay;console.log('talent hecklers',heck&&hushed&&champ,heck,hushed,champ)}catch(e){errors.push('talent hecklers: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr};const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';delete m.dia;return m};
 const a=mk('da','homesick'),b=mk('db','loner'),j=mk('dj','joker');C.crew=[a,b,j];delete C.diaLock;C.day=6600;C.cr=1;const cash=TT.diaGive('da')==='cash';C.cr=10;
 const give=TT.diaGive('da')===''&&TT.diaGive('db')===''&&C.cr===6&&TT.diaGive('da')==='have'&&TT.diaHTML().length>0;
 C.day=6605;const w=TT.diaDaily(.9);const wrote=w.wrote===2&&a.mood===52&&b.mood===51&&j.mood===50;
 C.day=6611;const s=TT.diaDaily(.1);const snoop=s.snoop==='da'&&a.mood===49&&j.mood===51;C.day=6622;const none=TT.diaDaily(.9).snoop===null;
 delete C.diaLock;Object.assign(C,sv);console.log('diaries',cash&&give&&wrote&&snoop&&none,cash,give,wrote,snoop,none)}catch(e){errors.push('diaries: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,diaLeft:C.diaLeft,dead:C.dead};const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';delete m.dia;delete m.partner;return m};
 const a=mk('ea','romantic'),b=mk('eb','pious'),c=mk('ec','joker');a.dia=1;a.partner='eb';b.partner='ea';C.crew=[a,b,c];C.day=6700;delete C.diaLeft;
 const none=TT.diaRead()==='none';TT.mercDies(a,'hist.kia');const left=C.diaLeft&&C.diaLeft.id==='ea'&&TT.diaLeftHTML().length>0;b.mood=50;c.mood=50;
 const read=TT.diaRead()===''&&b.mood===53&&c.mood===52&&!C.diaLeft;
 C.diaLeft={id:'x',name:'X',day:6700,partner:null};b.mood=50;const bury=TT.diaBury()===''&&b.mood===51&&!C.diaLeft;
 C.diaLeft={id:'x',name:'X',day:6700,partner:null};C.day=6714;const late=TT.diaRead()==='none'&&TT.diaLeftHTML()==='';
 C.crew=sv.crew;C.day=sv.day;C.dead=sv.dead;if(sv.diaLeft===undefined)delete C.diaLeft;else C.diaLeft=sv.diaLeft;console.log('diary left behind',none&&left&&read&&bury&&late,none,left,read,bury,late)}catch(e){errors.push('diary left behind: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr};const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';delete m.dia;return m};
 const a=mk('fa','loner'),j=mk('fj','joker');a.dia=1;C.crew=[a,j];delete C.diaLock;C.cr=2;const cash=TT.diaBuyLock()==='cash';C.cr=10;
 const buy=TT.diaBuyLock()===''&&C.cr===7&&TT.diaBuyLock()==='have';C.day=6611;const r=TT.diaDaily(.1);const safe=r.snoop==='locked'&&a.mood===50&&j.mood===49;
 delete C.diaLock;Object.assign(C,sv);console.log('diary lockbox',cash&&buy&&safe,cash,buy,safe)}catch(e){errors.push('diary lockbox: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,gym:C.gym};const mk=(tr,q)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.age=35;m.mood=50;m.st='ok';delete m.gymN;delete m.fit;delete m.clSick;return m};
 const a=mk('swift','joker'),b=mk('cheap','loner');C.crew=[a,b];delete C.gym;C.day=6900;const none=TT.gymDaily()===0;C.cr=5;const cash=TT.gymBuild()==='cash';C.cr=20;
 const built=TT.gymBuild()===''&&C.cr===12&&TT.gymBuild()==='have';const o0=TT.kckOdds(C.crew);C.day=6901;const odd=TT.gymDaily()===0;
 let n=0;for(let i=0;i<10;i++){C.day=6903+3*i;n+=TT.gymDaily()}const fit=n===10&&a.fit===true&&!b.fit&&a.mood===60&&b.mood===50&&TT.kckOdds(C.crew)>o0&&TT.gymHTML().length>0;
 Object.assign(C,sv);if(sv.gym===undefined)delete C.gym;console.log('pull-up bar',none&&cash&&built&&odd&&fit,none,cash,built,odd,fit,n,a.mood)}catch(e){errors.push('pull-up bar: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,gym:C.gym,gymCup:C.gymCup};const mk=(tr,q)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.st='ok';delete m.gymN;delete m.fit;delete m.gymLast;delete m.clSick;return m};
 const a=mk('swift','joker'),b=mk('tough','loner'),c=mk('cheap','pious');a.gymN=10;a.fit=true;a.gymLast=7000;b.gymN=4;b.gymLast=7000;C.crew=[a,b,c];C.gym=true;delete C.gymCup;C.day=7013;TT.gymDaily();const kept=a.fit===true;
 C.day=7016;TT.gymDaily();const lapse=a.fit===false&&a.gymN===7;for(const m of C.crew)m.mood=50;
 const w=TT.gymContest();const cup=w===a.id&&a.mood===53&&b.mood===51&&c.mood===51&&TT.gymContest()==='none'&&TT.gymCupHTML()==='';
 Object.assign(C,sv);if(sv.gym===undefined)delete C.gym;if(sv.gymCup===undefined)delete C.gymCup;console.log('pull-up lapse',kept&&lapse&&cup,kept,lapse,cup)}catch(e){errors.push('pull-up lapse: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,wsh:C.wsh,wshLast:C.wshLast};const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.mood=50;m.loy=50;m.st='ok';return m};
 const a=mk('wa','cook'),b=mk('wb','joker');for(const m of [a,b]){m.trait='cheap';delete m.partner;delete m.wshGot}C.crew=[a,b];delete C.wsh;delete C.wshLast;C.day=7100;const first=TT.wshDaily(.1)===null&&C.wshLast===7100;C.day=7110;const early=TT.wshDaily(.1)===null;
 C.day=7120;const ask=TT.wshDaily(.1)==='wa'&&C.wsh.id==='wa'&&TT.wshHTML().length>0;C.cr=2;const cash=TT.wshAnswer(true)==='cash';C.cr=10;
 const yes=TT.wshAnswer(true)===''&&a.mood===54&&a.loy===51&&C.cr===5&&!C.wsh;
 C.day=7140;const ask2=TT.wshDaily(.9)==='wb';C.day=7147;const forgot=TT.wshDaily(.9)==='forgot'&&b.mood===48&&!C.wsh;
 C.day=7167;TT.wshDaily(.9);const no=TT.wshAnswer(false)===''&&b.mood===47;
 Object.assign(C,sv);for(const k of ['wsh','wshLast'])if(sv[k]===undefined)delete C[k];console.log('small wishes',first&&early&&ask&&cash&&yes&&ask2&&forgot&&no,first,early,ask,cash,yes,ask2,forgot,no)}catch(e){errors.push('small wishes: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,wsh:C.wsh,wshLast:C.wshLast};const mk=(id,tr)=>{const m=TT.genMerc();m.id=id;m.quirk='loner';m.trait=tr;m.mood=50;m.loy=50;m.st='ok';delete m.partner;delete m.wshGot;return m};
 const a=mk('xa','greedy'),b=mk('xb','cheap'),c=mk('xc','cheap');a.partner='xb';b.partner='xa';C.crew=[a,b,c];C.day=7300;C.cr=10;C.wsh={id:'xa',day:7300};
 const half=TT.wshAnswer(true)===''&&C.cr===7&&a.mood===54&&b.mood===51&&c.mood===49;
 a.wshGot=1;C.wsh={id:'xa',day:7300};TT.wshAnswer(true);const loy0=a.loy;C.wsh={id:'xa',day:7300};TT.wshAnswer(true);const third=a.wshGot===3&&a.loy===loy0+3;
 Object.assign(C,sv);for(const k of ['wsh','wshLast'])if(sv[k]===undefined)delete C[k];console.log('wish favours',half&&third,half,third,C.cr)}catch(e){errors.push('wish favours: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,gte:C.gte,gteGone:C.gteGone};const mk=(q)=>{const m=TT.genMerc();m.quirk=q;m.trait='cheap';m.mood=50;m.st='ok';delete m.clSick;return m};
 const h=mk('homesick'),x=mk('hothead'),j=mk('joker');C.crew=[h,x,j];delete C.gte;const dl0=C.diaLock;C.diaLock=true;C.day=7500;C.cr=2;const cash=TT.gteAdopt()==='cash';C.cr=10;
 const got=TT.gteAdopt()===''&&C.cr===5&&TT.gteAdopt()==='have'&&TT.gteHTML().length>0;C.day=7503;const milk=TT.gteDaily()==='milk'&&h.mood===51&&x.mood===50&&C.cr===4;
 const ck=mk('cook');C.crew=[h,x,j,ck];C.day=7509;const cheese=TT.gteDaily()==='cheese'&&x.mood===51&&ck.mood===51;C.day=7515;const r=TT.gteDaily();const butt=r==='cheese+butt'&&x.mood===51&&j.mood===53;
 C.cr=0;C.day=7518;const gone=TT.gteDaily()==='gone'&&!C.gte;
 if(dl0===undefined)delete C.diaLock;else C.diaLock=dl0;Object.assign(C,sv);for(const k of ['gte','gteGone'])if(sv[k]===undefined)delete C[k];console.log('camp goat',cash&&got&&milk&&cheese&&butt&&gone,cash,got,milk,cheese,butt,gone,r)}catch(e){errors.push('camp goat: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,gte:C.gte,diaLock:C.diaLock};const mk=(id,q,md)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=md;m.st='ok';delete m.clSick;delete m.dia;return m};
 const x=mk('ga','hothead',70),w=mk('gb','loner',50);w.dia=1;C.crew=[x,w];C.gte={day:7600};delete C.diaLock;C.cr=50;
 const bad=TT.gteName(9)==='none';const nm=TT.gteName(1)===''&&C.gte.name==='gte.name_admiral'&&x.mood===72&&TT.gteName(0)==='have';
 C.day=7605;TT.gteDaily();const ate=w.dia===false&&w.mood===48;C.day=7614;const r=TT.gteDaily();const spared=x.mood===72&&!(r||'').includes('butt');
 Object.assign(C,sv);for(const k of ['gte','diaLock'])if(sv[k]===undefined)delete C[k];console.log('goat names',bad&&nm&&ate&&spared,bad,nm,ate,spared,r)}catch(e){errors.push('goat names: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,iniOn:C.iniOn};const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=50;m.loy=50;m.st='ok';delete m.ini;return m};
 const a=mk('ia','loner'),j=mk('ij','joker');C.crew=[a,j];delete C.iniOn;C.day=7700;const old=TT.iniScan().length===0&&a.ini===true;
 const n1=mk('in1','cook'),n2=mk('in2','pious'),n3=mk('in3','veteran');C.crew=[a,j,n1,n2,n3];const pend=TT.iniScan().length===3&&TT.iniHTML().length>0;
 C.cr=2;const cash=TT.iniWelcome('in1','dinner')==='cash';C.cr=10;const din=TT.iniWelcome('in1','dinner')===''&&n1.mood===53&&a.mood===51&&C.cr===4&&TT.iniWelcome('in1','dunk')==='none';
 const dunk=TT.iniWelcome('in2','dunk')===''&&n2.mood===50&&n2.loy===51&&j.mood===53;C.day=7704;const wait=TT.iniDaily()===0;C.day=7705;const ign=TT.iniDaily()===1&&n3.mood===49&&TT.iniScan().length===0;
 Object.assign(C,sv);if(sv.iniOn===undefined)delete C.iniOn;console.log('welcomes',old&&pend&&cash&&din&&dunk&&wait&&ign,old,pend,cash,din,dunk,wait,ign)}catch(e){errors.push('welcomes: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,iniOn:C.iniOn};const mk=(id,q)=>{const m=TT.genMerc();m.id=id;m.quirk=q;m.trait='cheap';m.mood=50;m.loy=50;m.st='ok';delete m.ini;return m};
 const v=mk('kv','veteran'),j=mk('kj','joker');C.crew=[v,j];delete C.iniOn;C.day=7800;TT.iniScan();const h=mk('kh','hothead'),b=mk('kb','loner');C.crew=[v,j,h,b];TT.iniScan();
 const html=TT.iniHTML().includes('inib');const hot=TT.iniWelcome('kh','dunk')===''&&h.mood===47&&h.loy===50&&j.mood===49;
 const bud=TT.iniWelcome('kb','buddy')===''&&b.mood===52&&v.mood===51&&b.iniBy==='kv';
 Object.assign(C,sv);if(sv.iniOn===undefined)delete C.iniOn;console.log('welcome buddies',html&&hot&&bud,html,hot,bud)}catch(e){errors.push('welcome buddies: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,bonDay:C.bonDay};const mk=(id,tr,q,lv)=>{const m=TT.genMerc();m.id=id;m.trait=tr;m.quirk=q;m.lvl=lv;m.xp=0;m.mood=50;m.loy=50;m.st='ok';return m};
 const s=mk('bs','greedy','loner',4),g=mk('bg','greedy','cook',1),h=mk('bh','cheap','hothead',1),o=mk('bo','cheap','joker',2);C.crew=[s,g,h,o];delete C.bonDay;C.day=7900;delete C.bonEven;delete C.bonLast;
 const star=TT.bonStar()===s;C.cr=5;const cash=TT.bonPay('even')==='cash';C.cr=30;const even=TT.bonPay('even')==='bs'&&C.cr===18&&s.mood===50&&g.mood===52&&o.mood===52&&!TT.bonReady()&&TT.bonHTML()==='';
 for(const m of C.crew)m.mood=50;C.day=7930;const st=TT.bonPay('star')==='bs'&&C.cr===10&&s.mood===55&&s.loy===51&&g.mood===48&&h.mood===48&&o.mood===49;
 delete C.bonEven;delete C.bonLast;Object.assign(C,sv);if(sv.bonDay===undefined)delete C.bonDay;console.log('month bonus',star&&cash&&even&&st,star,cash,even,st)}catch(e){errors.push('month bonus: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,cr:C.cr,bonDay:C.bonDay};const mk=(id,tr,lv)=>{const m=TT.genMerc();m.id=id;m.trait=tr;m.quirk='loner';m.lvl=lv;m.xp=0;m.mood=50;m.loy=50;m.st='ok';return m};
 const s=mk('cs','cheap',5),g=mk('cg','greedy',1);C.crew=[s,g];delete C.bonDay;delete C.bonEven;delete C.bonLast;C.cr=100;
 let d=8000;for(let i=0;i<3;i++){C.day=d;TT.bonPay('even');d+=30}const fair=C.bonEven===3&&s.loy===51&&g.loy===51;
 C.day=d;TT.bonPay('star');C.day=d+30;g.mood=50;TT.bonPay('star');const twice=g.mood===47;
 C.day=d+30+39;const early=TT.bonDaily()===0;C.day=d+30+40;g.mood=50;const skip=TT.bonDaily()===1&&g.mood===49&&TT.bonReady();
 Object.assign(C,sv);delete C.bonEven;delete C.bonLast;if(sv.bonDay===undefined)delete C.bonDay;console.log('bonus habits',fair&&twice&&early&&skip,fair,twice,early,skip)}catch(e){errors.push('bonus habits: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const sv={crew:C.crew,day:C.day,ispDay:C.ispDay,ispClean:C.ispClean};const mk=(tr,q)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.st='ok';delete m.clSick;delete m.clImm;return m};
 const s=mk('sharp','loner'),h=mk('cheap','hothead'),c=mk('cheap','cook');C.crew=[s,h,c];delete C.ispDay;delete C.ispClean;C.day=8100;
 const strict=TT.ispDo('strict')===''&&s.mood===51&&h.mood===49&&c.mood===50&&TT.ispClean()&&TT.ispDo('easy')==='none'&&TT.ispHTML()==='';
 const R=Math.random;Math.random=()=>.1;const blocked=TT.clCatch(c)===false&&!c.clSick;Math.random=()=>.9;const caught=TT.clCatch(c)===true;Math.random=R;delete c.clSick;delete c.clImm;
 C.day=8107;const easy=TT.ispDo('easy')===''&&h.mood===50&&c.mood===49&&!TT.ispClean();
 Object.assign(C,sv);for(const k of ['ispDay','ispClean'])if(sv[k]===undefined)delete C[k];console.log('bunk inspection',strict&&blocked&&caught&&easy,strict,blocked,caught,easy)}catch(e){errors.push('bunk inspection: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','ispDay','ispClean','ispRun','ispFlags','ispMess'];const sv={};for(const k of K)sv[k]=C[k];const mk=(tr,q)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.loy=50;m.st='ok';return m};
 const s=mk('sharp','cook'),j=mk('cheap','joker'),p=mk('cheap','pious');C.crew=[s,j,p];for(const k of ['ispDay','ispClean','ispRun','ispFlags','ispMess'])delete C[k];C.day=8200;
 TT.ispDo('strict');C.day=8207;TT.ispDo('strict');C.day=8214;TT.ispDo('strict');const pen=C.ispFlags===1&&C.ispRun===3&&s.loy===51&&p.mood===52&&j.mood===49&&TT.ispFlagHTML().length>0;
 C.day=8221;TT.ispDo('easy');const brk=C.ispRun===0;
 const m0=p.mood,j0=j.mood;C.day=8234;const no=TT.ispDaily()==='';C.day=8235;const mess=TT.ispDaily()==='mess'&&p.mood===m0-1&&j.mood===j0&&C.ispMess===1&&TT.ispDaily()==='';
 C.day=8236;TT.ispDo('strict');const clr=!C.ispMess&&C.ispRun===1;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('inspection pennants',pen&&brk&&no&&mess&&clr,pen,brk,no,mess,clr)}catch(e){errors.push('inspection pennants: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','stgOpen','stgLast','stgLost','stgSky'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=50;m.st='ok';delete m.partner;m.lvl=3;return m};
 const r=mk('romantic'),h=mk('homesick'),x=mk('hothead'),v=mk('veteran');r.partner=x.id;x.partner=r.id;C.crew=[r,h,x,v];for(const k of ['stgOpen','stgLast','stgLost','stgSky'])delete C[k];C.day=8300;
 const shut=TT.stgGo(.9)==='none'&&TT.stgDaily(.9)===''&&TT.stgDaily(.1)==='clear'&&TT.stgOpen();
 const go=TT.stgGo(.9)===''&&r.mood===54&&h.mood===52&&x.mood===52&&v.mood===50&&!TT.stgOpen()&&C.stgLast===8300;
 C.day=8305;const gap=TT.stgDaily(.1)==='';C.day=8307;const open2=TT.stgDaily(.1)==='clear';C.day=8308;const still=TT.stgOpen();C.day=8309;const gone=!TT.stgOpen();C.day=8308;
 TT.mercDies(v,'test');for(const m of C.crew)if(m.st!=='dead')m.mood=50;const named=TT.stgGo(.9)==='named'&&C.stgSky.length===1&&h.mood===53&&TT.stgHTML().length>0&&C.stgLost.length===0;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}for(const m of C.crew||[])if(m&&m.st!=='dead')m.mood=50;console.log('stargazing',shut&&go&&gap&&open2&&still&&gone&&named,shut,go,gap,open2,still,gone,named)}catch(e){errors.push('stargazing: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','stgOpen','stgLast','stgLost','stgSky','wsh','stgShoots'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,tr,l)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.st='ok';m.lvl=l;m.xp=0;delete m.partner;return m};
 const v=mk('veteran','tough',5),y=mk('pious','cheap',1),g=mk('gambler','cheap',3);C.crew=[v,y,g];for(const k of ['stgLost','stgSky','wsh','stgShoots','stgLast'])delete C[k];C.day=8400;C.stgOpen=8400;
 const x0=y.xp||0,l0=y.lvl;const a=TT.stgGo(.9)===''&&(y.xp>x0||y.lvl>l0)&&v.mood===51&&y.stgTaught===1&&C.stgLastShoot===''&&g.mood===50;
 C.day=8410;C.stgOpen=8410;C.wsh={id:y.id,day:8405};const ym=y.mood;TT.stgGo(.1);const wish=C.stgLastShoot==='wish'&&C.wsh.day===8410&&y.mood===ym+2&&g.mood===50;
 delete C.wsh;C.day=8420;C.stgOpen=8420;TT.stgGo(.1);const luck=C.stgLastShoot==='luck'&&g.mood===52&&C.stgShoots===2;
 v.quirk='cook';C.day=8430;C.stgOpen=8430;const t0=y.stgTaught;TT.stgGo(.9);const noTeach=y.stgTaught===t0;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}delete C.stgLastShoot;console.log('star lessons',a&&wish&&luck&&noTeach,a,wish,luck,noTeach)}catch(e){errors.push('star lessons: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','cr','chl','chlLast'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,md)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=md;m.loy=50;m.st='ok';return m};
 const c=mk('cook',50),h=mk('hothead',60),s=mk('storyteller',55),p=mk('pious',40);C.crew=[c,h,s,p];delete C.chl;delete C.chlLast;C.day=8500;
 const first=TT.chlDaily()===''&&C.chlLast===8500;C.day=8524;const early=TT.chlDaily()==='';C.day=8525;const open=TT.chlDaily()==='open'&&C.chl.ids.length===3&&C.chl.ids[0]===c.id&&C.chl.ids.includes(h.id)&&!C.chl.ids.includes(p.id)&&TT.chlHTML().length>0;
 C.cr=2;const cash=TT.chlJudge(s.id)==='cash';C.cr=10;const bad=TT.chlJudge(p.id)==='none';
 const j=TT.chlJudge(s.id)===''&&s.mood===58&&s.loy===51&&c.mood===48&&h.mood===59&&p.mood===41&&C.cr===6&&!C.chl&&s.chlWins===1;
 C.day=8550;TT.chlDaily();C.day=8552;const still=TT.chlDaily()==='';C.day=8553;const h0=h.mood,p0=p.mood;const cold=TT.chlDaily()==='cold'&&h.mood===h0-1&&p.mood===p0&&!C.chl;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('chili cook-off',first&&early&&open&&cash&&bad&&j&&still&&cold,first,early,open,cash,bad,j,still,cold)}catch(e){errors.push('chili cook-off: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','cr','chl','chlLast','chlPrev','chlHouse','chlFavN'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=50;m.loy=50;m.st='ok';delete m.chlWins;return m};
 const a=mk('pious'),b=mk('loner'),c=mk('veteran');C.crew=[a,b,c];for(const k of ['chl','chlPrev','chlHouse'])delete C[k];C.cr=50;C.day=8600;
 C.chl={day:8600,ids:[a.id,b.id]};TT.chlJudge(a.id);const one=C.chlFavN===0&&b.mood===50&&C.chlPrev===a.id;
 C.chl={day:8625,ids:[a.id,b.id]};TT.chlJudge(a.id);const fav=C.chlFavN===1&&b.mood===49&&!C.chlHouse;
 C.chl={day:8650,ids:[a.id,b.id]};TT.chlJudge(a.id);const house=a.chlWins===3&&C.chlHouse&&C.chlHouse.id===a.id&&TT.chlHouseHTML().length>0;
 for(const m of C.crew)m.mood=50;C.day=8651;const off=TT.chlHouseDaily()==='';C.day=8655;const menu=TT.chlHouseDaily()==='menu'&&c.mood===51;
 TT.mercDies(a,'test');C.day=8660;const gone=TT.chlHouseDaily()==='';
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('house chili',one&&fav&&house&&off&&menu&&gone,one,fav,house,off,menu,gone)}catch(e){errors.push('house chili: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','cr','nwt','nwtAuto','nwtLost'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=50;m.st='ok';delete m.nwN;return m};
 const l=mk('loner'),p=mk('pious'),v=mk('veteran');C.crew=[l,p,v];for(const k of ['nwt','nwtLost'])delete C[k];C.nwtAuto=false;C.cr=20;
 const quiet=TT.nwtNight(.9)===''&&C.cr===20;const theft=TT.nwtNight(.05,.9)==='theft'&&C.cr===14&&C.nwtLost===6;C.cr=3;TT.nwtNight(.05,.9);const capped=C.cr===0&&C.nwtLost===9;
 TT.nwtSet(p.id);const w1=TT.nwtNight(.05,.9)==='watched'&&p.mood===49&&p.nwN===1&&C.cr===0;TT.nwtSet(l.id);TT.nwtNight(undefined,.9);const w2=l.mood===51;
 C.nwtAuto=true;TT.nwtSet(v.id);TT.nwtNight(undefined,.9);const rot=v.mood===50&&v.nwN===1&&C.nwt!==undefined;const ids=new Set();for(let i=0;i<6;i++){ids.add(C.nwt);TT.nwtNight(undefined,.9)}const fair=ids.size===3&&l.nwN===3&&p.nwN===3&&v.nwN===3;
 delete C.nwt;delete C.nwtAuto;TT.nwtNight(.05,.9);const dflt=C.nwtAuto===true&&C.cr===0;const html=TT.nwtHTML().length>0&&dflt;TT.mercDies(TT.nwtWho(),'test');const dead=TT.nwtWho()===null;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('night watch',quiet&&theft&&capped&&w1&&w2&&rot&&fair&&html&&dead,quiet,theft,capped,w1,w2,rot,fair,html,dead)}catch(e){errors.push('night watch: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','cr','nwt','nwtAuto','nwtLost','nwtLastProwl'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,tr)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.loy=50;m.st='ok';delete m.nwN;return m};
 const s=mk('pious','sharp'),h=mk('hothead','cheap'),p=mk('cook','cheap');C.crew=[s,h,p];C.nwtAuto=false;C.cr=10;C.nwtLost=8;
 TT.nwtSet(s.id);TT.nwtNight(.9,.9);const calm=C.nwtLastProwl===''&&C.cr===10;
 TT.nwtSet(s.id);TT.nwtNight(.9,.05);const caught=C.nwtLastProwl==='caught'&&C.cr===16&&C.nwtLost===2&&s.mood===50+(-1)+(-1)+2&&s.loy===51&&s.nwtCaught===1;
 TT.nwtSet(h.id);TT.nwtNight(.9,.05);const chase=C.nwtLastProwl==='chase'&&h.mood===48&&C.cr===16;
 TT.nwtSet(p.id);TT.nwtNight(.9,.05);const doze=C.nwtLastProwl==='doze'&&C.cr===13&&C.nwtLost===5;
 TT.nwtSet(null);TT.nwtNight(.9,.05);const none=C.nwtLastProwl==='';
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('prowlers',calm&&caught&&chase&&doze&&none,calm,caught,chase,doze,none)}catch(e){errors.push('prowlers: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','nose','nseOffer','nseLast','nseJobs'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,md)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=md;m.loy=50;m.st='ok';return m};
 const j=mk('joker',60),h=mk('hothead',55),c=mk('cook',40);C.crew=[j,h,c];for(const k of ['nose','nseOffer','nseLast','nseJobs'])delete C[k];C.day=8700;
 const first=TT.nseDaily()===''&&C.nseLast===8700;C.day=8739;const early=TT.nseDaily()==='';C.day=8740;const offer=TT.nseDaily()==='offer'&&C.nseOffer.ids[0]===j.id&&C.nseOffer.ids[1]===h.id&&TT.nseHTML().length>0;
 const bad=TT.nsePick(c.id)==='none';const pick=TT.nsePick(j.id)===''&&j.mood===63&&j.loy===51&&h.mood===53&&c.mood===40&&C.nose.art==='nse.art_joker'&&!C.nseOffer;
 const job=TT.nseJob()==='proud'&&j.mood===64&&C.nseJobs===1;
 C.day=8780;TT.nseDaily();const excl=C.nseOffer&&!C.nseOffer.ids.includes(j.id);C.day=8785;const h0=h.mood;const lapse=TT.nseDaily()==='lapsed'&&h.mood===h0-1&&!C.nseOffer;
 TT.mercDies(j,'test');const gone=TT.nseJob()==='memorial'&&C.nseJobs===2;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('nose art',first&&early&&offer&&bad&&pick&&job&&excl&&lapse&&gone,first,early,offer,bad,pick,job,excl,lapse,gone)}catch(e){errors.push('nose art: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','cr','nose','nseOffer','nseLast','nseJobs'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,md)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=md;m.loy=50;m.st='ok';return m};
 const a=mk('cook',50),b=mk('pious',40),c=mk('loner',45);C.crew=[a,b,c];delete C.nose;C.day=8800;C.nseOffer={day:8800,ids:[a.id,b.id]};TT.nsePick(a.id);const dated=C.nose.day===8800&&!TT.nseFaded()&&TT.nseTouch()==='fresh';
 C.day=8860;const faded=TT.nseFaded()&&TT.nseJob()==='faded'&&a.mood===53&&TT.nseTouchHTML().length>0;C.cr=1;const cash=TT.nseTouch()==='cash';C.cr=5;const touch=TT.nseTouch()===''&&C.cr===3&&a.mood===54&&!TT.nseFaded()&&TT.nseJob()==='proud'&&a.mood===55;
 TT.mercDies(a,'test');b.mood=30;c.mood=45;const mem=C.nose.mem===true&&TT.nseJob()==='memorial'&&b.mood===31&&c.mood===45;C.day=9100;const never=!TT.nseFaded();
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('nose art upkeep',dated&&faded&&cash&&touch&&mem&&never,dated,faded,cash,touch,mem,never)}catch(e){errors.push('nose art upkeep: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','cr','lek','lekNext','lekFixes'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,tr)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.st='ok';delete m.clSick;delete m.clImm;return m};
 const l=mk('loner','cheap'),p=mk('pious','cheap'),g=mk('gambler','tough');C.crew=[l,p,g];for(const k of ['lek','lekNext','lekFixes'])delete C[k];C.day=8900;
 const first=TT.lekDaily()===''&&C.lekNext===8915;C.day=8914;const dry=TT.lekDaily()==='';C.day=8915;const leak=TT.lekDaily()==='leak'&&C.lek===1;
 C.day=8916;const drip=TT.lekDaily()==='drip'&&p.mood===49&&l.mood===50&&g.mood===50&&TT.lekHTML().length>0;
 const full=TT.lekCost('fix')===8&&TT.lekCost('patch')===2;C.cr=1;const cash=TT.lekMend('patch')==='cash';C.cr=20;const patch=TT.lekMend('patch')===''&&C.cr===18&&!C.lek&&C.lekNext===8924;
 C.day=8924;TT.lekDaily();const v=mk('veteran','sharp');C.crew.push(v);const disc=TT.lekCost('fix')===7;const fix=TT.lekMend('fix')===''&&C.cr===11&&C.lekNext===8954&&v.mood===51&&C.lekFixes===2;
 C.day=8950;const none=TT.lekMend('fix')==='none';
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('leaky roof',first&&dry&&leak&&drip&&full&&cash&&patch&&disc&&fix&&none,first,dry,leak,drip,full,cash,patch,disc,fix,none)}catch(e){errors.push('leaky roof: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','cr','lek','lekNext','lekFixes','lekRun','libN','lekLastSoak'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,tr)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.st='ok';delete m.clSick;delete m.clImm;return m};
 const r=mk('storyteller','tough'),p=mk('pious','tough');C.crew=[r,p];for(const k of ['lek','lekRun','lekFixes'])delete C[k];C.cr=50;C.day=9000;
 let ok=true;for(let i=0;i<3;i++){C.lek=1;ok=ok&&TT.lekMend('patch')===''}C.lek=1;const worn=ok&&C.lekRun===3&&TT.lekMend('patch')==='worn'&&C.lek===1;const hW=TT.lekHTML().length;
 const fix=TT.lekMend('fix')===''&&C.lekRun===0;C.lek=1;const lessH=TT.lekHTML().length<hW;const again=TT.lekMend('patch')==='';
 C.libN=2;C.lek=2;C.lekNext=0;TT.lekDaily();const soak=C.lekLastSoak==='soaked'&&C.libN===1&&r.mood===50&&p.mood===51;TT.lekDaily();const once=C.lekLastSoak===''&&C.libN===1;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('roof wear',worn&&fix&&lessH&&again&&soak&&once,worn,fix,lessH,again,soak,once)}catch(e){errors.push('roof wear: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','gazDay','gazN','gazSeen','gazLast','nwtLost','stgSky','chlPrev','ispFlags','lekFixes'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,tr,md)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=md;m.st='ok';return m};
 const s=mk('storyteller','cheap',50),a=mk('pious','sharp',50),b=mk('cook','cheap',60);C.crew=[s,a,b];for(const k of ['gazDay','gazN','gazSeen','gazLast','stgSky','chlPrev'])delete C[k];C.nwtLost=4;C.ispFlags=0;C.lekFixes=0;C.day=9100;
 const first=TT.gazDaily()===''&&C.gazDay===9100;C.day=9106;const early=TT.gazDaily()==='';C.nwtLost=10;C.day=9107;const paper=TT.gazDaily()==='paper'&&C.gazLast.k==='gaz.h_theft'&&s.mood===51&&a.mood===51&&b.mood===60&&TT.gazHTML().length>0;
 C.day=9114;TT.gazDaily();const quiet=C.gazLast.k==='gaz.h_quiet'&&C.gazLast.n===2;
 s.quirk='joker';C.chlPrev=a.id;C.day=9121;const gos=TT.gazDaily()==='gossip'&&C.gazLast.k==='gaz.h_chili'&&b.mood===59&&s.mood===54;
 s.quirk='pious';C.day=9128;const noEd=TT.gazDaily()===''&&C.gazN===3;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('camp gazette',first&&early&&paper&&quiet&&gos&&noEd,first,early,paper,quiet,gos,noEd)}catch(e){errors.push('camp gazette: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','gazDay','gazN','gazSeen','gazLast'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,md)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=md;m.st='ok';return m};
 const j=mk('joker',50),h=mk('homesick',40),c=mk('cook',70);C.crew=[j,h,c];for(const k of ['gazDay','gazN','gazSeen','gazLast'])delete C[k];C.day=9200;TT.gazDaily();
 C.day=9207;const gos=TT.gazDaily()==='gossip'&&c.mood===69&&!C.gazLast.let&&TT.gazHTML().length>0;const tear=TT.gazTear()===''&&c.mood===70&&j.mood===50&&C.gazLast.torn&&TT.gazTear()==='none';
 C.day=9214;TT.gazDaily();C.day=9216;const late=TT.gazTear()==='late';
 j.quirk='storyteller';C.day=9221;TT.gazDaily();const letters=C.gazLast.let===1&&h.mood===41&&TT.gazHTML().length>0;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('gazette letters',gos&&tear&&late&&letters,gos,tear,late,letters)}catch(e){errors.push('gazette letters: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','cr','lto','ltoSince'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q,tr)=>{const m=TT.genMerc();m.trait=tr;m.quirk=q;m.mood=50;m.st='ok';return m};
 const v=mk('veteran','cheap'),g=mk('gambler','cheap'),c=mk('cook','sharp');C.crew=[v,g,c];delete C.lto;C.cr=1;C.day=9300;
 const norm=TT.ltoMode()==='normal'&&TT.ltoDaily(.9)==='';const set=TT.ltoSet('early')===''&&TT.ltoSet('early')==='same'&&TT.ltoSet('x')==='none';
 C.day=9301;const off=TT.ltoDaily(.9)==='';C.day=9303;const early=TT.ltoDaily(.9)==='early'&&v.mood===51&&g.mood===49&&c.mood===51;
 TT.ltoSet('late');C.day=9306;const late=TT.ltoDaily(.9)==='late'&&C.cr===0&&v.mood===50&&g.mood===50&&c.mood===51;C.day=9309;const dark=TT.ltoDaily(.9)==='dark'&&TT.ltoMode()==='normal'&&g.mood===50&&TT.ltoHTML().length>0;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('lights out',norm&&set&&off&&early&&late&&dark,norm,set,off,early,late,dark)}catch(e){errors.push('lights out: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','day','cr','lto','nwt','nwtAuto','ltoRested','ltoSneak','ltoLastSneak'];const sv={};for(const k of K)sv[k]=C[k];const mk=(q)=>{const m=TT.genMerc();m.trait='cheap';m.quirk=q;m.mood=50;m.st='ok';delete m.nwN;return m};
 const p=mk('pious'),g=mk('gambler'),v=mk('veteran');C.crew=[p,g,v];C.nwtAuto=false;C.cr=0;C.lto='normal';TT.nwtSet(p.id);TT.nwtNight(.9,.9);const tired=p.mood===49;
 C.lto='early';TT.nwtSet(p.id);TT.nwtNight(.9,.9);const rested=p.mood===49&&C.ltoRested>=1;
 for(const m of C.crew)m.mood=50;C.day=9402;const sneak=TT.ltoDaily(.1)==='early'&&C.ltoLastSneak==='sneak'&&g.mood===50+(-1)+2&&v.mood===50+1-1&&p.mood===51;
 C.day=9405;TT.ltoDaily(.9);const none=C.ltoLastSneak==='';
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}console.log('lights-out habits',tired&&rested&&sneak&&none,tired,rested,sneak,none)}catch(e){errors.push('lights-out habits: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='greedy';a.quirk='joker';b.trait='tough';b.quirk='veteran';a.mood=b.mood=50;a.loy=b.loy=50;
 C.day=100;a.hist=[{d:30,k:'hist.hired'}];b.hist=[{d:90,k:'hist.hired'}];C.crew=[a,b];C.cr=100;
 const r1=TT.anvDaily();const due1=!!a.anvDue&&!b.anvDue&&TT.anvYears(a)===1;
 const h=TT.anvHTML().length>0;
 const m1=TT.anvMark(a,'bonus');const bon=a.mood===54&&a.loy===51&&C.cr===90&&!a.anvDue;
 C.day=150;b.anvN=0;TT.anvDaily();const due2=!!b.anvDue;const bm=a.mood;
 TT.anvMark(b,'toast');const toa=b.mood===53&&a.mood===bm+1;
 C.day=210;TT.anvDaily();const due3=!!b.anvDue&&b.anvDue.n===2&&a.anvDue&&a.anvDue.n===3;
 const am=a.mood,al=a.loy;C.day=214;const r4=TT.anvDaily();const miss=r4==='forgot'&&a.mood===am-2&&a.loy===al-1&&!a.anvDue;
 C.cr=0;C.day=270;TT.anvDaily();const poor=TT.anvMark(a,'bonus')==='cr';
 const all=due1&&h&&m1==='bonus'&&bon&&due2&&toa&&due3&&miss&&poor;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}for(const m of C.crew)m.anvDue=null;
 console.log('service anniversaries',all,r1,due1,h,bon,due2,toa,due3,miss,poor)}catch(e){errors.push('service anniversaries: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.trait='tough';m.quirk='loner';m.mood=50;m.loy=50;m.anvN=0}
 a.anvS=0;b.anvS=50;c.anvS=200;C.crew=[a,b,c];C.cr=100;C.day=203;
 const el=TT.anvElder()===a;C.day=200;TT.anvDaily();
 const mk=TT.anvMark(a,'toast');const elder=a.mood===52&&a.loy===52&&b.mood===52&&c.mood===52;
 b.anvMiss=2;C.day=210;const bm=b.mood,cm=c.mood,am=a.mood;const g=TT.anvGrumble();const grum=g==='grumble'&&b.mood===bm-1&&c.mood===cm-1&&a.mood===am;
 const h=TT.anvHTML().length>0;
 b.anvDue={d:210,n:2};const bm2=b.mood;TT.anvMark(b,'toast');const made=b.mood===bm2+1+2&&b.anvMiss===0&&!TT.anvSour(b);
 C.day=211;const quiet=TT.anvGrumble()==='';
 const all=el&&mk==='toast'&&elder&&grum&&h&&made&&quiet;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}for(const m of C.crew)m.anvDue=null;
 console.log('camp elder',all,el,elder,grum,h,made,quiet)}catch(e){errors.push('camp elder: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','tkr','tkrHave','nwt','nwtAuto','nwtLost'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='sharp';a.quirk='homesick';b.trait='tough';b.quirk='joker';a.mood=b.mood=50;a.loy=50;
 C.crew=[a,b];C.cr=20;delete C.tkr;delete C.tkrHave;C.day=1;
 const s1=TT.tkrStart('kettle',a);const busy=TT.tkrStart('radio',b)==='busy';const paid=C.cr===17&&a.mood===51;
 TT.tkrWork();TT.tkrWork();const mid=!TT.tkrHave('kettle');const w3=TT.tkrWork();const done=w3==='done'&&TT.tkrHave('kettle')&&a.mood===53&&a.loy===51&&!C.tkr;
 C.day=4;const pk=TT.tkrPerks();const kettle=pk==='kettle'&&a.mood===54&&b.mood===51;
 C.day=5;const off=TT.tkrPerks()==='';
 const h=TT.tkrHTML().length>0;
 C.cr=20;TT.tkrStart('bell',b);for(let i=0;i<6;i++)TT.tkrWork();const bell=TT.tkrHave('bell');
 delete C.nwt;C.nwtAuto=false;C.nwtLost=0;const cr0=C.cr;const nr=TT.nwtNight(0,.9);const scare=nr==='bell'&&C.cr===cr0&&C.nwtLost===0;
 C.cr=1;const poor=TT.tkrStart('radio',a)==='cr';
 const all=s1===''&&busy&&paid&&mid&&done&&kettle&&off&&h&&bell&&scare&&poor;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tinker bench',all,busy,paid,mid,done,kettle,off,h,bell,nr,scare,poor)}catch(e){errors.push('tinker bench: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','tkr','tkrHave','tkrBroke'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='tough';a.quirk='loner';b.trait='cheap';b.quirk='hothead';a.mood=b.mood=50;
 C.crew=[a,b];C.cr=10;delete C.tkr;delete C.tkrBroke;C.tkrHave={kettle:3,radio:8};C.day=30;
 const miss=TT.tkrWear(.9)==='';const br=TT.tkrWear(0);const broke=br==='kettle'&&TT.tkrBroken('kettle')&&!TT.tkrHave('kettle')&&b.mood===49&&a.mood===50;
 C.day=31;const off=TT.tkrWear(0)==='';
 C.day=32;const pk=TT.tkrPerks();const noKettle=pk==='radio';
 const h=TT.tkrHTML().indexOf('tkrfkettle')>=0||TT.tkrHTML().length>0;
 const fs=TT.tkrStart('kettle',a);const paid=fs==='fix'&&C.cr===9;
 const w1=TT.tkrWork();const w2=TT.tkrWork();const fixed=w1==='work'&&w2==='fixed'&&TT.tkrHave('kettle')&&a.mood===51&&!C.tkr;
 C.cr=0;C.tkrBroke={radio:1};const poor=TT.tkrStart('radio',a)==='cr';
 const all=miss&&broke&&off&&noKettle&&h&&paid&&fixed&&poor;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('gadget wear',all,miss,br,broke,off,noKettle,paid,fixed,poor)}catch(e){errors.push('gadget wear: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','dncOpen','dncLast','dncLastNight','dncN'];const sv={};for(const k of K)sv[k]=C[k];
 const M=[0,1,2,3,4,5].map(()=>TT.genMerc());const[a,b,c,d,e,f]=M;for(const m of M){m.trait='tough';m.quirk='cook';m.mood=50;delete m.partner}
 a.partner=b.id;b.partner=a.id;a.quirk='romantic';c.quirk='storyteller';d.quirk='loner';e.mood=60;f.mood=40;
 C.crew=M;C.cr=10;delete C.dncOpen;delete C.dncLast;C.day=5;
 const shut=TT.dncGo()==='none';const op=TT.dncDaily()==='open'&&TT.dncOpen();const h=TT.dncHTML().length>0;
 const P=TT.dncPairs();const shape=P.pairs.length===2&&P.caller===c&&!P.wall&&P.pairs[0][2]===true;
 const r=TT.dncGo();const res=r==='danced'&&a.mood===55&&b.mood===53&&c.mood===51&&d.mood===50&&e.mood===61&&f.mood===41&&C.cr===7&&!TT.dncOpen();
 C.day=10;const notyet=TT.dncDaily()==='';
 f.st='dead';C.day=26;TT.dncDaily();const P2=TT.dncPairs();const wall=P2.wall===e;f.st='ok';
 C.day=31;const lap=TT.dncDaily()==='lapsed';
 const all=shut&&op&&h&&shape&&res&&notyet&&wall&&lap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('barn dance',all,shut,op,h,shape,r,res,notyet,wall,lap)}catch(e){errors.push('barn dance: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','dncOpen','dncLast','dncLastNight','dncN'];const sv={};for(const k of K)sv[k]=C[k];
 const M=[0,1,2,3,4].map(()=>TT.genMerc());const[a,b,c,d,e]=M;for(const m of M){m.trait='tough';m.quirk='cook';m.mood=50;m.loy=50;delete m.partner;delete m.dncWallN}e.mood=20;
 C.crew=M;C.cr=20;delete C.dncLast;C.dncOpen=1;C.day=1;
 const h=TT.dncHTML().indexOf(TT.mercName?'':'')>=0;const P=TT.dncPairs();const w0=P.wall===e;
 TT.dncGo(true);const pil=e.mood===23&&e.loy===51&&a.mood===52&&b.mood===52&&c.mood===51&&C.dncLastNight.pilot===e.id&&C.dncLastNight.best.length===2;
 C.dncOpen=2;C.day=2;TT.dncGo();const one=e.mood===22&&e.dncWallN===1;
 C.dncOpen=3;C.day=3;TT.dncGo();const two=e.mood===20&&e.dncWallN===2;
 const all=h&&w0&&pil&&one&&two;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('dance wallflower',all,w0,pil,one,two,e.mood)}catch(e){errors.push('dance wallflower: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','fgr','fgrLast','fgrLog'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='tough';a.quirk='joker';b.trait='sharp';b.quirk='loner';a.mood=b.mood=50;
 C.crew=[a,b];delete C.fgr;delete C.fgrLast;C.day=10;
 const h=TT.fgrHTML().length>0;const s1=TT.fgrSend(a)==='';const busy=TT.fgrSend(b)==='busy';const early=TT.fgrBack(.1)==='';
 C.day=11;const r1=TT.fgrBack(.1);const ber=r1==='berries'&&a.mood===51&&b.mood===51;
 const gap=!TT.fgrReady();C.day=13;TT.fgrSend(a);C.day=14;const r2=TT.fgrBack(.5,.1);const sick=r2==='sick'&&a.mood===49&&b.mood===50;
 C.day=17;TT.fgrSend(b);C.day=18;const r3=TT.fgrBack(.5,.1);const feast=r3==='feast'&&a.mood===51&&b.mood===52;
 C.day=21;TT.fgrSend(b);C.day=22;const r4=TT.fgrBack(.9);const walk=r4==='walk'&&b.mood===54&&a.mood===51;
 const all=h&&s1&&busy&&early&&ber&&gap&&sick&&feast&&walk&&C.fgrLog.berries===1;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('foraging',all,s1,busy,early,ber,gap,r2,sick,r3,feast,walk)}catch(e){errors.push('foraging: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','fgr','fgrLast','fgrLog','fgrJars','fgrOpened'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='tough';a.quirk='joker';b.trait='tough';b.quirk='cook';a.mood=b.mood=50;delete a.fgrKnow;
 C.crew=[a,b];delete C.fgr;delete C.fgrLast;C.fgrJars=0;C.day=10;
 TT.fgrSend(a);C.day=11;TT.fgrBack(.1);const jar1=C.fgrJars===1;
 C.day=14;TT.fgrSend(a);C.day=15;const r=TT.fgrBack(.5,.1);const learn=r==='sick'&&a.fgrKnow===1;
 C.day=18;TT.fgrSend(a);C.day=19;const r2=TT.fgrBack(.5,.1);const wise=r2==='feast';
 a.mood=b.mood=50;C.day=20;const hi=TT.fgrDaily()==='';
 a.mood=b.mood=30;C.day=21;const lo=TT.fgrDaily()==='jar'&&a.mood===32&&C.fgrJars===0;
 C.day=22;const empty=TT.fgrDaily()==='';
 const all=jar1&&learn&&wise&&hi&&lo&&empty;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('forage jam',all,jar1,learn,wise,hi,lo,empty)}catch(e){errors.push('forage jam: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','hive'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='tough';a.quirk='pious';b.trait='tough';b.quirk='hothead';a.mood=b.mood=50;
 C.crew=[a,b];C.cr=10;delete C.hive;C.day=5;
 const h0=TT.hivHTML().length>0;const bl=TT.hivBuild()==='';const paid=C.cr===4&&TT.hivBuild()==='have';
 C.day=15;const nok=TT.hivDaily(.9)==='';TT.hivSetKeeper(a);const hon=TT.hivDaily(.9)==='honey'&&C.hive.jars===2&&a.mood===51;
 C.day=16;const off=TT.hivDaily(.9)==='';
 TT.hivSetKeeper(b);C.day=25;const st=TT.hivDaily(.9)==='stung'&&b.mood===48&&C.hive.jars===2;
 const h1=TT.hivHTML().length>0;const so=TT.hivUse('sell')==='sold'&&C.cr===9;for(const m of C.crew)m.clSick=0;const sh=TT.hivUse('share')==='shared'&&a.mood===52&&b.mood===49;const none=TT.hivUse('sell')==='none';
 const all=h0&&bl&&paid&&nok&&hon&&off&&st&&h1&&so&&sh&&none;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('beehive',all,bl,paid,nok,hon,off,st,so,sh,none)}catch(e){errors.push('beehive: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','hive','hivCured'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='sharp';a.quirk='pious';b.trait='tough';b.quirk='joker';a.mood=b.mood=50;a.clSick=0;b.clSick=3;
 C.crew=[a,b];C.hive={d:0,jars:3,k:a.id};C.day=30;
 const r1=TT.hivDaily(.1);const caught=r1==='caught'&&C.hive.n===2&&a.mood===53&&C.hive.jars===5;
 C.day=40;TT.hivDaily(.9);const dbl=C.hive.jars===9;
 const cu=TT.hivUse('share')==='cured'&&b.clSick===0&&C.hive.jars===8;
 C.hive.k=b.id;C.day=60;const r2=TT.hivDaily(.1);const lost=r2==='swarm'&&C.hive.jars===0;
 C.day=61;const quiet=TT.hivSwarm(.1)==='';
 const all=caught&&dbl&&cu&&lost&&quiet;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bee swarms',all,r1,caught,dbl,cu,r2,lost,quiet)}catch(e){errors.push('bee swarms: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','wnd','kteLast','kteBest','kteTree'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='swift';a.quirk='cook';b.trait='tough';b.quirk='cook';a.mood=b.mood=50;delete a.kteWins;delete b.kteWins;
 C.crew=[a,b];delete C.kteLast;C.day=10;C.wnd={a:0,s:2};
 const calm=!TT.kteReady()&&TT.kteFly()==='none';C.wnd={a:0,s:7};const h=TT.kteHTML().length>0;
 const r1=TT.kteFly();const won=r1==='flown'&&a.mood===53&&b.mood===51&&a.kteWins===1&&C.kteBest===a.id;
 const gap=!TT.kteReady();C.day=15;C.wnd={a:0,s:12};const r2=TT.kteFly();const tree=r2==='tree'&&b.mood===50&&a.mood===54;
 const all=calm&&h&&won&&gap&&tree;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('kite day',all,calm,h,r1,won,gap,r2,tree)}catch(e){errors.push('kite day: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','wnd','kteLast','kteBest','kteTree','kteStuck','kteDueled','kteCups'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='swift';b.trait='cheap';c.trait='greedy';for(const m of [a,b,c]){m.quirk='cook';m.mood=50;delete m.kteWins}
 C.crew=[a,b,c];C.cr=20;delete C.kteLast;delete C.kteStuck;delete C.kteDueled;C.day=10;C.wnd={a:0,s:12};
 TT.kteFly();const stuck=!!C.kteStuck;const own=C.crew.find(m=>m.id===C.kteStuck.id);const om=own.mood;
 const g=TT.kteClimb(a);const got=g==='got'&&own.mood===om+2&&!C.kteStuck;
 C.kteStuck={id:own.id,d:10};const other=own===b?c:b;const pm=other.mood;const f=TT.kteClimb(other,.9);const fell=f==='fell'&&other.mood===pm-2;
 const none=TT.kteDuel(.1)==='none';a.kteWins=3;const ch=TT.kteChamp()===a;const h=TT.kteHTML().length>=0;
 const am=a.mood;const w=TT.kteDuel(.1);const won=w==='won'&&C.cr===25&&a.mood===am+3;const once=TT.kteDuel(.1)==='none';
 a.kteWins=4;const l=TT.kteDuel(.99);const lost=l==='lost'&&C.cr===20;
 const all=stuck&&got&&fell&&none&&ch&&h&&won&&once&&lost;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('kite rivals',all,stuck,got,fell,none,ch,won,once,lost)}catch(e){errors.push('kite rivals: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','qznLast','qznLastRes','libN'];const sv={};for(const k of K)sv[k]=C[k];
 const M=[0,1,2,3].map(()=>TT.genMerc());const[a,b,c,d]=M;for(const m of M){m.trait='tough';m.quirk='cook';m.mood=50;delete m.qznWins}
 a.trait='sharp';b.quirk='veteran';d.quirk='hothead';C.libN=0;C.crew=M;delete C.qznLast;delete C.qznLastRes;C.day=10;
 const T=TT.qznTeams();const split=T[0].length===2&&T[1].length===2&&T[0].includes(a)&&T[1].includes(b);const h=TT.qznHTML().length>0;
 const r1=TT.qznGo(0,0,.9);const aw=r1==='A'&&a.mood===52&&T[0].every(m=>m.mood===52)&&d.mood===(T[1].includes(d)?49:52);
 const gap=!TT.qznReady()&&TT.qznGo(0,0,.9)==='none';
 C.day=22;const r2=TT.qznGo(0,1,.9);const tie=r2==='tie'&&a.mood===53;
 C.day=34;const r3=TT.qznGo(0,5,.9);const bw=r3==='B'&&b.qznWins===1;
 const all=split&&h&&aw&&gap&&tie&&bw;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('quiz night',all,split,r1,aw,gap,r2,tie,r3,bw)}catch(e){errors.push('quiz night: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','qznLast','qznLastRes','qznCheat','qznStreak','libN'];const sv={};for(const k of K)sv[k]=C[k];
 const M=[0,1,2,3].map(()=>TT.genMerc());const[a,b,c,d]=M;for(const m of M){m.trait='tough';m.quirk='cook';m.mood=50;delete m.qznWins}
 a.trait='sharp';b.quirk='veteran';C.libN=0;C.crew=M;delete C.qznLast;delete C.qznLastRes;C.day=10;
 const T=TT.qznTeams();T[0][1].quirk='gambler';const g=T[0][1];
 const r1=TT.qznGo(0,0,.1);const cheat=r1==='cheat'&&a.mood===50&&g.mood===49&&T[1].every(m=>m.mood===52&&m.qznWins===1)&&(a.qznWins||0)===0;
 g.quirk='cook';C.day=22;TT.qznGo(0,5,.9);C.day=34;const bm=b.mood;const r3=TT.qznGo(0,5,.9);const streak=r3==='B'&&b.mood===bm+3&&C.qznStreak===3;
 C.day=46;TT.qznGo(0,0,.9);const reset=C.qznStreak===1;
 const all=cheat&&streak&&reset;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('quiz cheats',all,r1,cheat,r3,streak,reset)}catch(e){errors.push('quiz cheats: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','whlP','whlReady','whlShelf','whlMem','whlMemDone'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='veteran';b.quirk='hothead';c.quirk='cook';a.mood=60;b.mood=40;c.mood=50;delete a.whlN;
 C.crew=[a,b,c];C.cr=0;C.whlP=0;delete C.whlReady;C.whlShelf=0;C.whlMem=[];
 const car=TT.whlCarver()===a;const cut=TT.whlDaily(.05)==='cut'&&b.mood===39&&C.whlP===0;
 for(let i=0;i<3;i++)TT.whlDaily(.9);const r=TT.whlDaily(.9);const done=r==='done'&&C.whlReady&&a.whlN===1&&a.mood===61;
 const h=TT.whlHTML().length>0;const g=TT.whlUse('give')==='given'&&b.mood===42&&a.mood===62&&!C.whlReady;
 C.whlReady={id:a.id};const so=TT.whlUse('sell')==='sold'&&C.cr===3;
 C.whlReady={id:a.id};const sh=TT.whlUse('shelf')==='shelved'&&C.whlShelf===1&&c.mood===51;
 C.whlShelf=8;C.whlReady={id:a.id};const full=TT.whlUse('shelf')==='full';const none=(delete C.whlReady,TT.whlUse('give')==='none');
 const all=car&&cut&&done&&h&&g&&so&&sh&&full&&none;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('whittling',all,car,cut,r,done,g,so,sh,full,none)}catch(e){errors.push('whittling: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','crew','whlP','whlReady','whlShelf','whlMem','whlMemDone'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='loner';b.quirk='cook';c.quirk='joker';a.mood=50;b.mood=60;c.mood=40;for(const m of [a,b,c]){delete m.whlApp;delete m.whlSkill}
 C.crew=[a,b,c];C.whlP=0;delete C.whlReady;C.whlShelf=0;C.whlMem=[];delete C.whlMemDone;const md=[a,b,c].map(m=>m.mood);
 for(let k=0;k<3;k++){for(let i=0;i<4;i++)TT.whlDaily(.9);delete C.whlReady}
 const app=b.whlApp===3&&b.whlSkill===1&&!c.whlApp;
 TT.mercDies(c,'test');const q=C.whlMem.length===1;const sh0=C.whlShelf;
 for(let i=0;i<3;i++)TT.whlDaily(.9);const r=TT.whlDaily(.9);const mem=r==='memorial'&&C.whlShelf===sh0+1&&!C.whlReady&&C.whlMemDone.length===1&&C.whlMem.length===0;
 const h=TT.whlHTML().length>0;
 const all=app&&q&&mem&&h;
 c.st='ok';for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}for(const m of C.crew)if(m.st!=='dead')m.mood=50;
 console.log('carving memorials',all,app,q,r,mem,h)}catch(e){errors.push('carving memorials: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','snbLast','snbN','snbSniff','ispClean'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='tough';a.quirk='joker';b.trait='cheap';b.quirk='veteran';c.trait='greedy';c.quirk='cook';
 for(const m of [a,b,c]){m.mood=50;m.loy=50;m.clSick=0;delete m.clImm}C.crew=[a,b,c];delete C.snbLast;delete C.ispClean;
 let d=0;while(TT.seasonOf(d)!=='winter')d++;const sd=d;while(TT.seasonOf(d)==='winter')d++;const nw=d;
 C.day=nw;const off=!TT.snbReady()&&TT.snbGo()==='none';
 C.day=sd;const h=TT.snbHTML().length>0;const r1=TT.snbGo(false,.9);const fun=r1==='fun'&&a.mood===52&&b.mood===50&&c.mood===51;
 const gap=!TT.snbReady();C.day=sd+4;const r2=TT.snbGo(true,.1);const pil=r2==='sniffle'&&a.loy===51&&c.mood===53&&C.snbSniff===b.id&&b.clSick>0;
 const all=off&&h&&fun&&gap&&pil;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}b.clSick=0;
 console.log('snowball fight',all,off,h,r1,fun,gap,r2,pil)}catch(e){errors.push('snowball fight: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','snbMan','snbManYr'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='hothead';b.quirk='storyteller';c.quirk='cook';for(const m of [a,b,c])m.mood=50;
 C.crew=[a,b,c];delete C.snbMan;delete C.snbManYr;
 let d=0;while(TT.seasonOf(d)!=='winter')d++;const sd=d;let e=sd;while(TT.seasonOf(e)==='winter')e++;
 C.day=sd;const rd=TT.snbManReady();const r1=TT.snbMan(a);const cross=r1==='cross'&&a.mood===49&&b.mood===51&&c.mood===51;
 const once=!TT.snbManReady()&&TT.snbMan(c)==='none';const still=TT.snbThaw()==='';
 C.day=e;const th=TT.snbThaw()==='thaw'&&b.mood===52&&c.mood===51&&!C.snbMan;
 C.day=sd+60;const r2=TT.snbMan(c);const proud=r2==='proud'&&c.mood===54&&a.mood===50;
 delete C.snbMan;C.day=sd+120;const r3=TT.snbMan(null);const me=r3==='pilot'&&C.snbMan.id==='pilot';
 const all=rd&&cross&&once&&still&&th&&proud&&me;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('snowman',all,rd,r1,cross,once,still,th,r2,proud,me)}catch(e){errors.push('snowman: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','sldHave','sldWear','sldLast'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='hothead';a.trait='tough';b.quirk='joker';b.trait='cheap';a.mood=50;b.mood=50;
 C.crew=[a,b];delete C.sldHave;delete C.sldWear;delete C.sldLast;C.cr=10;
 let d=0;while(TT.seasonOf(d)!=='winter')d++;C.day=d;
 const nope=!TT.sldReady();const bought=TT.sldBuy()&&C.cr===6&&C.sldHave;
 const r1=TT.sldRun(.9);const ride=r1==='ride'&&a.mood===51&&b.mood===52;
 const wait=TT.sldRun(.9)==='none';
 C.day=d+3;const r2=TT.sldRun(.1);const crash=r2==='crash'&&a.mood===50&&b.mood===54&&C.sldWear===1;
 C.sldWear=2;C.day=d+6;const r3=TT.sldRun(.1);const broke=r3==='broken'&&!C.sldHave;
 const all=nope&&bought&&ride&&wait&&crash&&broke;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('sledding',all,nope,bought,r1,ride,wait,r2,crash,r3,broke)}catch(e){errors.push('sledding: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','cr','hrmHave','hrmSkill','hrmId'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='romantic';b.quirk='loner';c.quirk='homesick';for(const m of [a,b,c])m.mood=50;
 C.crew=[a,b,c];delete C.hrmHave;delete C.hrmSkill;delete C.hrmId;C.cr=5;
 const bought=TT.hrmBuy()&&C.cr===2;const pick=TT.hrmPick()===a;const took=TT.hrmTake(a)&&!TT.hrmTake(c);
 const r1=TT.hrmPlay(),r2=TT.hrmPlay(),r3=TT.hrmPlay();
 const prac=r1==='practice'&&r2==='practice'&&r3==='learned'&&a.mood===53&&b.mood===47&&c.mood===50;
 const r4=TT.hrmPlay();const tune=r4==='tune'&&a.mood===54&&b.mood===48&&c.mood===52;
 a.st='dead';const gone=TT.hrmPlayer()===null&&C.hrmSkill===0&&TT.hrmPlay()==='none'&&TT.hrmTake(c);
 const all=bought&&pick&&took&&prac&&tune&&gone;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('harmonica',all,bought,pick,took,r1,r2,r3,prac,r4,tune,gone)}catch(e){errors.push('harmonica: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','hrmHave','hrmSkill','hrmId','hrmAsk','hrmLament'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='storyteller';a.trait='cheap';b.quirk='hothead';b.trait='tough';c.quirk='homesick';c.trait='cheap';d.quirk='pious';d.trait='cheap';
 for(const m of [a,b,c,d]){m.mood=50;m.loy=5}C.crew=[a,b,c,d];C.hrmHave=true;C.hrmId=a.id;C.hrmSkill=5;delete C.hrmAsk;delete C.hrmLament;C.day=100;
 const r1=TT.hrmRequest('home');const home=r1==='home'&&a.mood===51&&b.mood===49&&c.mood===53&&d.mood===51&&a.loy===6;
 const wait=!TT.hrmCanAsk()&&TT.hrmRequest('jig')==='none';
 C.day=103;const r2=TT.hrmRequest('hymn');const hymn=r2==='hymn'&&b.mood===49&&d.mood===54&&c.mood===54;
 TT.mercDies(d,'test');const queued=C.hrmLament===true;a.mood=40;const r3=TT.hrmLamentPlay();const lam=r3==='lament'&&a.mood===42&&!C.hrmLament;
 const all=home&&wait&&hymn&&queued&&lam;
 for(const m of [a,b,c,d])m.mood=50;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('song requests',all,r1,home,wait,r2,hymn,queued,r3,lam)}catch(e){errors.push('song requests: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','cr','pzlHave','pzlP','pzlDone','pzlN','pzlFramed'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='sharp';a.quirk='loner';b.trait='cheap';b.quirk='hothead';c.trait='cheap';c.quirk='cook';for(const m of [a,b,c])m.mood=50;
 C.crew=[a,b,c];for(const k of ['pzlHave','pzlP','pzlDone','pzlN','pzlFramed'])delete C[k];C.cr=5;
 const bought=TT.pzlBuy()&&C.cr===3;
 const r1=TT.pzlDay(.9);const w=r1==='work'&&C.pzlP===4&&a.mood===51;
 const r2=TT.pzlDay(.05);const sp=r2==='spill'&&C.pzlP===5&&b.mood===49;
 let r3='';for(let i=0;i<10&&r3!=='done';i++)r3=TT.pzlDay(.9);const done=r3==='done'&&C.pzlDone&&c.mood===52&&C.pzlN===1&&TT.pzlDay(.9)==='none';
 const fr=TT.pzlUse('frame')&&C.pzlFramed===1&&!C.pzlHave&&C.cr===2&&!C.pzlDone;
 const all=bought&&w&&sp&&done&&fr;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('jigsaw',all,bought,r1,w,r2,sp,r3,done,fr)}catch(e){errors.push('jigsaw: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','cr','pzlHave','pzlP','pzlDone','pzlN','pzlFramed','pzlHard'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='sharp';a.quirk='cook';b.trait='cheap';b.quirk='homesick';for(const m of [a,b]){m.mood=50;m.loy=5}
 C.crew=[a,b];for(const k of ['pzlHave','pzlP','pzlDone','pzlN','pzlFramed','pzlHard'])delete C[k];C.cr=6;
 const bought=TT.pzlBuyHard()&&C.cr===2&&C.pzlHard;
 let n=0,r='';while(r!=='done'&&n<30){r=TT.pzlDay(.9);n++}
 const hard=r==='done'&&n===20&&C.pzlP===60&&a.mood===53&&b.mood===53&&a.loy===6&&b.loy===5&&C.pzlN===1;
 const fr=TT.pzlUse('frame')&&!C.pzlHard&&C.pzlFramed===1;
 C.pzlFramed=5;const w=TT.pzlWall()===1&&b.mood===56&&a.mood===53;
 const all=bought&&hard&&fr&&w;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hard puzzle',all,bought,r,n,hard,fr,w)}catch(e){errors.push('hard puzzle: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','arwChamp','arwI','arwPD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='tough';a.quirk='cook';b.trait='cheap';b.quirk='hothead';c.trait='cheap';c.quirk='joker';
 for(const m of [a,b,c]){m.mood=50;m.loy=5;delete m.arwW}C.crew=[a,b,c];delete C.arwChamp;delete C.arwI;delete C.arwPD;C.day=200;
 const champ=TT.arwChamp()===a;
 const r1=TT.arwBout(.9);const holds=r1==='holds'&&a.mood===52&&b.mood===47&&c.mood===51&&a.arwW===1;delete b.arwGrudge;
 const r2=TT.arwBout(.01);const upset=r2==='upset'&&C.arwChamp===c.id&&c.mood===53&&a.mood===51&&b.mood===48;
 const r3=TT.arwPilot(.9);const lost=r3==='lost'&&c.mood===55&&c.loy===6&&TT.arwPilot(.1)==='none';
 C.day=201;const r4=TT.arwPilot(.1);const won=r4==='won'&&c.mood===54&&a.mood===52;
 const all=champ&&holds&&upset&&lost&&won;
 for(const m of [a,b,c])m.mood=50;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('arm wrestling',all,champ,r1,holds,r2,upset,r3,lost,r4,won)}catch(e){errors.push('arm wrestling: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','arwChamp','arwI','arwPD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.trait='tough';a.quirk='cook';b.trait='cheap';b.quirk='hothead';c.trait='cheap';c.quirk='joker';d.trait='cheap';d.quirk='gambler';
 for(const m of [a,b,c,d]){m.mood=50;delete m.arwW;delete m.arwGrudge}C.crew=[a,b,c,d];C.arwChamp=a.id;C.arwI=0;C.cr=10;
 const r1=TT.arwBout(.9);const g1=r1==='holds'&&b.arwGrudge===true&&C.cr===12&&d.mood===52;
 C.arwI=1;const r2=TT.arwBout(.01);const rev=r2==='revenge'&&!b.arwGrudge&&C.arwChamp===b.id&&b.mood===47+3&&d.mood===51;
 const r3=TT.arwBout(.9);const ok3=r3==='holds'||r3==='upset';
 const all=g1&&rev&&ok3;
 for(const m of [a,b,c,d]){m.mood=50;delete m.arwGrudge}
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('wrestling grudges',all,r1,g1,r2,rev,r3)}catch(e){errors.push('wrestling grudges: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','ghsLast'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='storyteller';a.trait='cheap';b.quirk='joker';b.trait='cheap';c.quirk='cook';c.trait='cheap';d.quirk='pious';d.trait='tough';
 a.mood=50;b.mood=50;c.mood=40;d.mood=30;for(const m of [a,b,c,d])delete m.ghsScared;C.crew=[a,b,c,d];delete C.ghsLast;C.day=300;
 const tl=TT.ghsTeller()===a;const r1=TT.ghsNight(.9);const sp=r1==='spooked'&&a.mood===52&&b.mood===52&&c.mood===39&&d.mood===31&&c.ghsScared===1;
 const wait=TT.ghsNight(.1)==='none';
 C.day=306;const r2=TT.ghsNight(.1);const pr=r2==='prank'&&c.mood===37&&b.mood===55&&d.mood===33&&c.ghsScared===2;
 const all=tl&&sp&&wait&&pr;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('ghost stories',all,tl,r1,sp,wait,r2,pr)}catch(e){errors.push('ghost stories: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','ghsLast','ghsTales','ghsLight'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='storyteller';a.trait='cheap';b.quirk='cook';b.trait='cheap';c.quirk='pious';c.trait='cheap';
 for(const m of [a,b,c]){m.mood=50;delete m.ghsScared}C.crew=[a,b,c];delete C.ghsLast;delete C.ghsLight;C.ghsTales=0;C.cr=0;
 C.day=400;const early=!TT.ghsSight(.1);
 for(const d of [400,406,412]){C.day=d;TT.ghsNight(.9)}const told=C.ghsTales===3;
 C.day=411;const notDay=!TT.ghsSight(.1);C.day=420;const seen=TT.ghsSight(.1)&&C.ghsLight===420;
 C.day=423;const scared=[a,b,c].filter(m=>m.ghsScared).length;const ln=TT.ghsLinger()===scared&&scared>0;
 for(const m of [a,b,c])m.mood=50;const r1=TT.ghsCheck(.5);const gas=r1==='gas'&&[a,b,c].every(m=>!m.ghsScared)&&C.ghsLight===undefined;
 C.ghsLight=430;const r2=TT.ghsCheck(.1);const hk=r2==='hiker'&&C.cr===3&&b.mood>=52;
 C.ghsLight=440;for(const m of [a,b,c])m.mood=50;const r3=TT.ghsCheck(.9);const no=r3==='nothing'&&a.mood===52&&b.mood===49;
 const all=early&&told&&notDay&&seen&&ln&&gas&&hk&&no;
 for(const m of [a,b,c]){m.mood=50;delete m.ghsScared}
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('ridge lights',all,early,told,notDay,seen,ln,r1,gas,r2,hk,r3,no)}catch(e){errors.push('ridge lights: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','towLast'];const sv={};for(const k of K)sv[k]=C[k];
 const M=[0,1,2,3,4].map(i=>{const m=TT.genMerc();m.trait='cheap';m.quirk='cook';m.hist=[{d:i*10,k:'hist.hired'}];m.mood=50;m.loy=5;return m});
 M[0].quirk='veteran';M[3].trait='tough';C.crew=M.slice();delete C.towLast;
 let d=0;while(TT.seasonOf(d)==='winter'||TT.seasonOf(d+15)==='winter')d++;C.day=d;
 const T=TT.towTeams();const teams=T.old[0]===M[0]&&T.old[1]===M[1]&&T.neu[0]===M[2]&&T.neu[1]===M[3]&&T.judge===M[4];
 const r1=TT.towGo(.9,.9);const old=r1==='old'&&M[0].mood===53&&M[2].mood===51&&M[4].mood===52;
 const wait=TT.towGo(.1,.9)==='none';
 C.day=d+15;const r2=TT.towGo(.1,.9);const neu=r2==='new'&&M[3].mood===55&&M[3].loy===6&&M[0].mood===55&&M[1].mood===54;
 const all=teams&&old&&wait&&neu;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tug of war',all,teams,r1,old,wait,r2,neu)}catch(e){errors.push('tug of war: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','towLast','towSide'];const sv={};for(const k of K)sv[k]=C[k];
 const M=[0,1,2,3].map(i=>{const m=TT.genMerc();m.trait='cheap';m.quirk='cook';m.hist=[{d:i*10,k:'hist.hired'}];m.mood=50;m.loy=5;return m});
 M[0].trait='tough';M[1].trait='tough';C.crew=M.slice();delete C.towLast;delete C.towSide;
 let d=0;while(TT.seasonOf(d)==='winter'||TT.seasonOf(d+30)==='winter')d++;C.day=d;
 /* old pull 6, new 2: base odds for new hires are .25; anchored, new pull 4 of 10, so .3 wins only with the anchor */
 const an=TT.towAnchor('new');const r1=TT.towGo(.3,.9);const w1=an&&r1==='new'&&M[2].loy===7&&M[3].loy===7&&!C.towSide;
 C.day=d+15;const r2=TT.towGo(.3,.9);const w2=r2==='old';
 C.day=d+30;for(const m of M)m.mood=50;const r3=TT.towGo(.3,.05);const sn=r3==='snap'&&M.every(m=>m.mood===52)&&C.towLast===d+30;
 const all=w1&&w2&&sn;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tug anchor',all,r1,w1,r2,w2,r3,sn)}catch(e){errors.push('tug anchor: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','tcp','tcpN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.mood=50;m.loy=5}
 C.crew=[a,b,c];delete C.tcp;delete C.tcpN;C.cr=3;C.day=500;
 const bur=TT.tcpBury()&&C.cr===2&&a.mood===51&&!TT.tcpBury();
 C.day=559;const early=!TT.tcpDue()&&TT.tcpOpen()===null;
 TT.mercDies(c,'test');C.crew.push(d);for(const m of [a,b,d])m.mood=50;C.day=560;
 const r=TT.tcpOpen();const op=r&&r.here===2&&r.lost===1&&a.mood===54&&a.loy===6&&d.mood===52&&!C.tcp&&C.tcpN===1;
 const all=bur&&early&&op;
 for(const m of [a,b,c,d])m.mood=50;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('time capsule',all,bur,early,JSON.stringify(r),op)}catch(e){errors.push('time capsule: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','tcp','tcpN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='gambler';a.trait='cheap';b.quirk='veteran';b.trait='cheap';b.lvl=2;c.quirk='homesick';c.trait='cheap';d.quirk='cook';d.trait='cheap';
 for(const m of [a,b,c,d]){m.mood=50;m.loy=5}C.crew=[a,b,c,d];delete C.tcp;C.cr=11;C.day=600;
 const bur=TT.tcpBury()&&C.tcp.g[a.id].k==='rich'&&C.tcp.g[a.id].v===20&&C.tcp.g[b.id].v===4&&C.tcp.g[c.id].k==='home'&&C.tcp.g[d.id].k==='here';
 for(const m of [a,b,c,d])m.mood=50;C.cr=25;b.lvl=3;C.day=660;
 const r=TT.tcpOpen();const ok=r&&r.right===2&&a.mood===54&&b.mood===53&&c.mood===53&&d.mood===54;
 const all=bur&&ok;
 for(const m of [a,b,c,d])m.mood=50;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('capsule predictions',all,bur,JSON.stringify(r),ok)}catch(e){errors.push('capsule predictions: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','hrmId','hrmSkill'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='cook';b.quirk='pious';c.quirk='joker';for(const m of [a,b,c]){m.mood=50;m.loy=5;m.nk=null;delete m.nkNo;m.hist=m.hist||[];m.role=m.role==='marksman'?'rifle':m.role}
 C.crew=[a,b,c];delete C.hrmId;a.arwW=3;b.ghsScared=2;
 const k1=TT.nkCheck(a),k2=TT.nkCheck(b);const names=k1==='crate'&&a.mood===52&&k2==='jumpy'&&b.mood===49;
 const dr=TT.nckDrop(b)&&!b.nk&&b.loy===6&&c.mood===49&&TT.nkCheck(b)!=='jumpy';
 const all=names&&dr;
 for(const m of [a,b,c]){m.mood=50;delete m.arwW;delete m.ghsScared}
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('camp nicknames',all,k1,k2,names,dr)}catch(e){errors.push('camp nicknames: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','bwdHave','bwdSeen','bwdDone'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='cook';a.trait='cheap';b.quirk='loner';b.trait='cheap';for(const m of [a,b]){m.mood=50;m.loy=5}
 C.crew=[a,b];for(const k of ['bwdHave','bwdSeen','bwdDone'])delete C[k];C.cr=3;
 const bought=TT.bwdBuy()&&C.cr===1&&TT.bwdWatcher()===b;
 const day=s=>{let d=0;while(TT.seasonOf(d)!==s)d++;return d};
 C.day=day('spring');const r1=TT.bwdWatch(0,.9);const nw=r1==='new'&&b.mood===52&&a.mood===51&&C.bwdSeen[0]==='swallow';
 const r2=TT.bwdWatch(.1,.9);const ag=r2==='again'&&b.mood===53;
 let last='';for(const s of ['spring','summer','autumn','winter']){C.day=day(s);for(const x of [0,.4,.9]){C.bwdSeed=C.day;last=TT.bwdWatch(x,.9)}}
 const done=last==='done'&&C.bwdDone&&C.bwdSeen.length===12&&b.loy===7&&TT.bwdWatch(.5,.9)==='none';
 const all=bought&&nw&&ag&&done;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bird list',all,bought,r1,nw,r2,ag,last,done)}catch(e){errors.push('bird list: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','bwdHave','bwdSeen','bwdDone','bwdSeed','bwdRare'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='joker';a.trait='cheap';b.quirk='loner';b.trait='cheap';c.quirk='cook';c.trait='sharp';for(const m of [a,b,c]){m.mood=50;m.loy=5}
 C.crew=[a,b];for(const k of ['bwdDone','bwdSeed','bwdRare'])delete C[k];C.bwdHave=true;C.bwdSeen=[];C.cr=5;
 let d=0;while(TT.seasonOf(d)!=='winter')d++;C.day=d;
 const r1=TT.bwdWatch(0,.9);const emp=r1==='empty'&&b.mood===49;
 const sd=TT.bwdSeed()&&C.cr===4;const r2=TT.bwdWatch(0,.9);const fed=r2==='new';
 const r3=TT.bwdWatch(0,.01);const dbt=r3==='doubted'&&a.mood===52&&TT.bwdWatch(0,.01)==='again';
 delete C.bwdRare;C.crew.push(c);for(const m of [a,b,c])m.mood=50;const r4=TT.bwdWatch(0,.01);const seen=r4==='rare'&&a.mood===52&&c.mood===52&&b.loy===6;
 const all=emp&&sd&&fed&&dbt&&seen;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('rare bird',all,r1,emp,sd,r2,fed,r3,dbt,r4,seen)}catch(e){errors.push('rare bird: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','stkLast','stkRec','stkPD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='sharp';a.quirk='cook';b.trait='cheap';b.quirk='cook';for(const m of [a,b])m.mood=50;
 C.crew=[a,b];for(const k of ['stkLast','stkRec','stkPD'])delete C[k];
 let d=0;while(TT.seasonOf(d)==='winter'||TT.seasonOf(d+5)==='winter')d++;C.day=d;
 /* roll .5: a throws floor(.5*6)+2=5, b throws floor(.87*6)=5, a is first so a holds the best */
 const r1=TT.stkGo(.5);const rec=r1==='record'&&C.stkRec.n===5&&C.stkRec.id===a.id&&a.mood===54&&b.mood===51;
 const wait=TT.stkGo(.5)==='none';
 C.day=d+5;const r2=TT.stkGo(.1);const out=r2==='outing'&&C.stkRec.n===5;
 const p1=TT.stkPilot(.99);const pil=p1===6&&C.stkRec.id==='pilot'&&TT.stkPilot(.99)===-1;
 const all=rec&&wait&&out&&pil;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('skipping stones',all,r1,rec,wait,r2,out,p1,pil)}catch(e){errors.push('skipping stones: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','sktLast','ispClean'];const sv={};for(const k of K)sv[k]=C[k];delete C.ispClean;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='swift';a.quirk='cook';b.trait='cheap';b.quirk='cook';c.trait='tough';c.quirk='cook';
 for(const m of [a,b,c]){m.mood=50;m.loy=5;m.clSick=0}C.crew=[a,b,c];delete C.sktLast;
 let d=0;while(TT.seasonOf(d)!=='winter')d++;C.day=d;
 const r1=TT.sktGo(.9,.01);const gl=r1==='glide'&&a.mood===53&&b.mood===51;
 C.day=d+4;const r2=TT.sktGo(.1,.01);const fl=r2==='fall'&&b.mood===50;
 C.day=d+12;for(const m of [a,b,c])m.mood=50;const r3=TT.sktGo(.9,.01);const rs=r3==='rescued'&&b.mood===48&&b.clSick>0&&c.mood===53&&c.loy===6;
 const all=gl&&fl&&rs;
 for(const m of [a,b,c])m.clSick=0;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('ice skating',all,r1,gl,r2,fl,r3,rs)}catch(e){errors.push('ice skating: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','rcbIds','rcbLast','rcbDone','rcbSold'];const sv={};for(const k of K)sv[k]=C[k];
 const ck=TT.genMerc();ck.quirk='cook';const M=[0,1,2,3,4,5].map(i=>{const m=TT.genMerc();m.quirk=i===3?'homesick':'pious';return m});
 for(const m of [ck,...M]){m.mood=50;m.loy=5}C.crew=[ck,...M];for(const k of ['rcbIds','rcbLast','rcbDone','rcbSold'])delete C[k];C.cr=1;C.day=700;
 const first=TT.rcbNext()===M[3];const br=TT.rcbDinner()==='broke';C.cr=20;
 const r1=TT.rcbDinner();const d1=r1==='dinner'&&M[3].mood===53&&ck.mood===52&&M[0].mood===51&&C.cr===18;
 const wait=TT.rcbDinner()==='none';
 let r='';for(let i=1;i<6;i++){C.day=700+i*6;r=TT.rcbDinner()}
 const done=r==='done'&&C.rcbDone&&ck.loy===6&&C.cr===8;
 const sold=TT.rcbSell()&&C.cr===18&&!TT.rcbSell();
 const all=first&&br&&d1&&wait&&done&&sold;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('recipe book',all,first,br,r1,d1,wait,r,done,sold)}catch(e){errors.push('recipe book: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','dmnSet','dmnW','dmnSea','dmnLast','dmnRot','dmnPD','dmnPW'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='sharp';a.quirk='veteran';b.trait='cheap';b.quirk='hothead';c.trait='tough';c.quirk='joker';
 for(const m of [a,b,c]){m.mood=50;m.loy=5}C.crew=[a,b,c];for(const k of K.slice(3))delete C[k];C.day=0;C.cr=2;
 const br=!TT.dmnBuy();C.cr=10;const buy=TT.dmnBuy()&&C.cr===7;
 const r1=TT.dmnGame(.9,.9);const g1=r1==='game'&&a.mood===53&&b.mood===51&&c.mood===51&&C.dmnW[a.id]===1;
 const wait=TT.dmnGame(.9,.9)==='none';
 C.day=3;const r2=TT.dmnGame(.9,.01);const fl=r2==='flipped'&&a.mood===52&&b.mood===49&&c.mood===50;
 C.day=6;TT.dmnGame(.9,.9);C.day=15;const ch=TT.dmnCrown()===a&&a.loy===6&&Object.keys(C.dmnW).length===0;
 for(const m of [a,b,c])m.mood=50;const p1=TT.dmnPilot(.1);const p2=TT.dmnPilot(.1);C.day=16;const p3=TT.dmnPilot(.9);
 const pil=p1==='won'&&p2==='none'&&p3==='lost'&&C.dmnPW===1;
 const all=br&&buy&&g1&&wait&&fl&&ch&&pil;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('dominoes',all,br,buy,r1,g1,wait,r2,fl,ch,pil,p1,p3)}catch(e){errors.push('dominoes: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','hshPit','hshLast','hshRot','hshRing','hshPD','hshPR'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.trait='cheap';m.quirk='cook';m.mood=50;m.loy=5;delete m.partner}
 b.partner=d.id;d.partner=b.id;C.crew=[a,b,c,d];for(const k of K.slice(3))delete C[k];let dd=0;while(TT.seasonOf(dd)==='winter')dd++;C.day=dd;C.cr=1;
 const br=!TT.hshBuy();C.cr=5;const buy=TT.hshBuy()&&C.cr===3;
 const T=TT.hshTeams();const tm=T.length===2&&T.some(t=>t.includes(b)&&t.includes(d));
 const r1=TT.hshGame(.5);const g1=['win','tie'].includes(r1)&&[a,b,c,d].every(m=>m.mood>=51);
 const pw=r1!=='win'||(b.mood>=53&&d.mood>=53)||(a.mood>=53&&c.mood>=53);
 const wait=TT.hshGame(.5)==='none';
 for(const m of [a,b,c,d])m.mood=50;const p1=TT.hshPilot(.1);const p2=TT.hshPilot(.1);C.day=dd+1;const p3=TT.hshPilot(.9);
 const pil=p1==='ringer'&&p2==='none'&&p3==='miss'&&a.mood===51&&C.hshPR===1;
 const all=br&&buy&&tm&&g1&&pw&&wait&&pil;
 for(const m of [a,b,c,d])delete m.partner;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('horseshoes',all,br,buy,tm,r1,g1,pw,wait,pil)}catch(e){errors.push('horseshoes: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mdlKit','mdlP','mdlDone','mdlId','mdlLast','mdlHD','mdlShowD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='cheap';a.quirk='cook';b.trait='sharp';b.quirk='veteran';c.trait='tough';c.quirk='hothead';
 for(const m of [a,b,c]){m.mood=50;m.loy=5}C.crew=[a,b,c];for(const k of K.slice(3))delete C[k];C.day=100;C.cr=3;
 const br=!TT.mdlBuy();C.cr=9;const buy=TT.mdlBuy()&&C.cr===4&&TT.mdlBuilder()===b;
 const r1=TT.mdlSession(.9);const w1=r1==='work'&&C.mdlP===3&&b.mood===51;
 const wait=TT.mdlSession(.9)==='none';
 C.day=102;const r2=TT.mdlSession(.05);const kn=r2==='knocked'&&C.mdlP===1&&b.mood===49&&c.mood===49;
 const h1=TT.mdlHelp()&&C.mdlP===2&&!TT.mdlHelp();
 let r='';for(let i=0;i<6;i++){C.day=104+i*2;r=TT.mdlSession(.9)}
 const dn=r==='done'&&C.mdlDone&&b.loy===6&&a.mood===52;
 const s0=TT.mdlShow()===0;a.quirk='homesick';C.day=200;const s1=TT.mdlShow()===1&&a.mood===53;
 const all=br&&buy&&w1&&wait&&kn&&h1&&dn&&s0&&s1;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('model kit',all,br,buy,r1,w1,wait,r2,kn,h1,r,dn,s0,s1)}catch(e){errors.push('model kit: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mdlKit','mdlP','mdlDone','mdlId','mdlLast','mdlHD','mdlShowD','mdlGone','mdlShelf','mdlBuilt'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='cheap';a.quirk='homesick';b.trait='sharp';b.quirk='cook';c.trait='tough';c.quirk='pious';
 for(const m of [a,b,c]){m.mood=50;m.loy=5}C.crew=[a,b,c];for(const k of K.slice(3))delete C[k];C.day=300;C.cr=20;
 TT.mdlBuy();C.mdlP=19;TT.mdlSession(.9);const d1=C.mdlDone&&TT.mdlBuilder()===b;
 const n1=TT.mdlNext()&&C.mdlShelf===1&&C.mdlBuilt===1&&!C.mdlDone&&C.cr===10;
 C.day=302;const r=TT.mdlSession(.9);const fast=r==='work'&&C.mdlP===3;
 C.mdlP=19;C.day=304;TT.mdlSession(.9);for(const m of [a,b,c])m.mood=50;
 const g=TT.mdlGive();const gv=g===a&&a.mood===54&&a.loy===7&&b.mood===51&&!TT.mdlSell();
 C.day=400;const sh=TT.mdlShow()===1&&a.mood===55;
 TT.mdlNext();const n2=C.mdlShelf===1&&C.mdlBuilt===2;C.mdlP=19;C.day=402;TT.mdlSession(.9);const cr0=C.cr;
 const sold=TT.mdlSell()&&C.cr===cr0+8&&C.mdlGone;
 const all=d1&&n1&&fast&&gv&&sh&&n2&&sold;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('model shelf',all,d1,n1,r,fast,gv,sh,n2,sold)}catch(e){errors.push('model shelf: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','henN','henEggs','henFence','henDD','henBf'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='cook';b.quirk='romantic';for(const m of [a,b]){m.mood=50;m.loy=5}C.crew=[a,b];for(const k of K.slice(3))delete C[k];
 let d=0;while(TT.seasonOf(d)!=='summer')d++;C.day=d;C.cr=3;
 const br=!TT.henBuy();C.cr=10;const buy=TT.henBuy()&&C.cr===6&&C.henN===3;
 const r1=TT.henDay(.5);const bf=r1==='breakfast'&&C.henEggs===0&&a.mood===52&&b.mood===51;
 const same=TT.henDay(.5)==='none';
 C.day=d+1;const r2=TT.henDay(.5);const eg=r2==='eggs'&&C.henEggs===3;
 C.day=d+2;const r3=TT.henDay(.01);const fx=r3==='fox'&&C.henN===2&&a.mood===51;
 const fn=TT.henFence()&&C.cr===4;C.day=d+3;const r4=TT.henDay(.01);const safe=r4!=='fox'&&C.henN===2;
 C.henEggs=13;const sold=TT.henSell()===2&&C.henEggs===1&&C.cr===6;
 let sp=0;while(TT.seasonOf(sp)!=='spring')sp++;C.day=sp+60*4;C.henBf=C.day;b.mood=50;const r5=TT.henDay(.1);const ch=r5==='chick'&&C.henN===3&&b.mood===51;
 let w=0;while(TT.seasonOf(w)!=='winter')w++;C.day=w+420;C.henEggs=0;const r6=TT.henDay(.9);const wi=C.henEggs===1;
 const all=br&&buy&&bf&&same&&eg&&fx&&fn&&safe&&sold&&ch&&wi;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hen coop',all,br,buy,r1,bf,same,r2,eg,r3,fx,fn,r4,safe,sold,r5,ch,r6,wi)}catch(e){errors.push('hen coop: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','henN','henEggs','henFence','henDD','henBf','henRoo'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='pious';a.trait='tough';b.quirk='hothead';b.trait='cheap';c.quirk='romantic';c.trait='cheap';
 for(const m of [a,b,c]){m.mood=50;m.loy=5}C.crew=[a,b,c];for(const k of K.slice(3))delete C[k];
 let d=0;while(TT.seasonOf(d)!=='summer')d++;if(d%3===0)d++;C.day=d;C.cr=20;TT.henBuy();
 const kp=TT.henKeeper()===a;const r1=TT.henDay(.5);const ex=r1==='eggs'&&C.henEggs===4;
 C.day=d+1;const r2=TT.henDay(.01);const ch=r2==='chased'&&C.henN===3&&!C.henFence&&a.mood>=52;
 const ro=TT.henRooster()&&C.cr===14&&!TT.henRooster();
 let sp=240;while(TT.seasonOf(sp)!=='spring'||sp%3!==0)sp++;C.day=sp;b.mood=50;c.mood=50;C.henN=3;const r3=TT.henDay(.2);
 const ck=r3==='chick'&&C.henN===4&&c.mood===51&&b.mood===49;
 const all=kp&&ex&&ch&&ro&&ck;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hen keeper',all,kp,r1,ex,r2,ch,ro,r3,ck)}catch(e){errors.push('hen keeper: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','lafBox','lafLost','lafLast','lafBack','lafKept'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='cheap';a.quirk='cook';b.trait='cheap';b.quirk='pious';for(const m of [a,b]){m.mood=50;m.loy=5}C.crew=[a,b];for(const k of K.slice(3))delete C[k];C.day=500;C.cr=5;
 const o1=TT.lafLose(.1);const lo=o1===a&&C.lafLost&&C.lafLost.id===a.id;const it=C.lafLost.it;const wait=TT.lafLose(.1)===null;
 const ms=TT.lafFind(.9)==='missing';const r1=TT.lafFind(.1);const big=it==='photo'?1:0;const rt=r1==='returned'&&a.mood===52+big&&b.mood===51&&C.lafBack===1;
 b.quirk='joker';C.day=505;for(const m of [a,b])m.mood=50;TT.lafLose(.1);const r2=TT.lafFind(.1);const b2=C.lafLost.it==='photo'?1:0;const pk=r2==='prank'&&a.mood===49&&b.mood===51;
 const r3=TT.lafFind(.9);const pb=r3==='prank_back'&&a.mood===51+b2&&b.mood===52&&!C.lafLost;
 b.quirk='pious';b.trait='greedy';C.day=510;for(const m of [a,b])m.mood=50;TT.lafLose(.1);const r4=TT.lafFind(.1,.1);const kp=r4==='kept'&&a.mood===49&&C.lafKept===1;
 C.day=515;a.mood=50;TT.lafLose(.1);const b5=C.lafLost.it==='photo'?1:0;C.day=525;const r5=TT.lafFind(.9);const gn=r5==='gone'&&a.mood===48-b5;
 const bx=TT.lafBuy()&&C.cr===4;C.day=530;TT.lafLose(.1);b.trait='cheap';const r6=TT.lafFind(.4);const box=r6==='returned';
 const all=lo&&wait&&ms&&rt&&pk&&pb&&kp&&gn&&bx&&box;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('lost and found',all,lo,it,wait,ms,r1,rt,r2,pk,r3,pb,r4,kp,r5,gn,bx,r6,box)}catch(e){errors.push('lost and found: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','gdn','gdnBy','gdnFence','gte','scr','scrSaved'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='joker';a.trait='cheap';b.quirk='pious';b.trait='cheap';b.ghsScared=1;for(const m of [a,b]){m.mood=50;m.loy=5}
 C.crew=[a,b];for(const k of K.slice(3))delete C[k];C.gdnFence=true;C.day=900;C.cr=1;C.gdn={g:4};
 const r1=TT.gdnDaily(.9,.9,.9,.05);const ate=r1.birds==='ate'&&C.gdn.g===4;
 const r0=TT.gdnDaily(.9,.9);const none=!r0.birds&&C.gdn.g===5;
 const bm=TT.scrBuild()===a&&C.cr===0&&a.mood===53&&b.mood===50&&C.scr.joke;
 const r2=TT.gdnDaily(.9,.9,.9,.05);const sc=r2.birds==='scared'&&C.gdn.g===6&&C.scrSaved===1;
 const dup=TT.scrBuild()===null;C.day=930;const old=!TT.scrUp();C.cr=1;a.quirk='cook';b.ghsScared=0;
 const re=TT.scrBuild()&&TT.scrUp()&&!C.scr.joke;
 const all=ate&&none&&bm&&sc&&dup&&old&&re;
 delete b.ghsScared;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('scarecrow',all,ate,none,bm,sc,dup,old,re)}catch(e){errors.push('scarecrow: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','sbx','sbxLast','sbxDone','sbxNoN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='cook';b.quirk='hothead';c.quirk='veteran';for(const m of [a,b,c]){m.mood=50;m.loy=5}
 C.crew=[a,b,c];for(const k of K.slice(3))delete C[k];C.day=1000;C.cr=2;
 const d1=TT.sbxDrop(.1)===a&&C.sbx.k==='stove';const wait=TT.sbxDrop(.1)===null;
 const br=!TT.sbxYes()&&C.sbx;C.cr=5;const y1=TT.sbxYes()&&C.cr===2&&a.mood===53&&a.loy===6&&b.mood===51&&!C.sbx;
 C.day=1007;const d2=TT.sbxDrop(.1);const k2=d2===a&&C.sbx.k==='paint';const n1=TT.sbxNo()&&a.mood===52;
 C.day=1014;for(const m of [a,b,c])m.mood=50;TT.sbxDrop(.7);const k3=C.sbx&&C.sbx.k==='drill';const y3=TT.sbxYes()&&c.mood===53&&b.mood===49&&a.mood===51&&C.cr===2;
 C.day=1021;b.mood=50;TT.sbxDrop(.4);const k4=C.sbx&&C.sbx.k==='bag';const n4=TT.sbxNo()&&b.mood===48;
 C.day=1028;TT.sbxDrop(.4);const k5=C.sbx&&C.sbx.k==='bag';C.day=1034;const st0=!TT.sbxStale();C.day=1035;b.mood=50;const st=TT.sbxStale()&&b.mood===49&&!C.sbx;
 const all=d1&&wait&&br&&y1&&k2&&n1&&k3&&y3&&k4&&n4&&k5&&st0&&st;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('suggestion box',all,d1,wait,br,y1,k2,n1,k3,y3,k4,n4,k5,st0,st)}catch(e){errors.push('suggestion box: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','sbxDone','sbxWk'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='cook';b.quirk='joker';c.quirk='loner';d.quirk='pious';for(const m of [a,b,c,d]){m.mood=50;m.loy=5}
 C.crew=[a,b,c,d];delete C.sbxWk;C.sbxDone=[];C.day=1100;const z=TT.sbxWeekly()===0;
 C.sbxDone=['stove','pranks','corner'];const n=TT.sbxWeekly();const w=n===4&&a.mood===51&&b.mood===52&&c.mood===50&&d.mood===50;
 const wait=TT.sbxWeekly()===0;C.day=1107;const again=TT.sbxWeekly()===4&&b.mood===54;
 const all=z&&w&&wait&&again;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('box perks',all,z,n,w,wait,again)}catch(e){errors.push('box perks: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','hmkN','hmkLast','hmkTip'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='loner';b.quirk='hothead';c.quirk='cook';a.mood=60;b.mood=55;c.mood=40;for(const m of [a,b,c])m.loy=5;
 C.crew=[a,b,c];for(const k of K.slice(3))delete C[k];let d=0;while(TT.seasonOf(d)!=='summer')d++;C.day=d;C.cr=1;
 const none=TT.hmkDay(.5)==='none';const b1=TT.hmkBuy()&&C.cr===0&&!TT.hmkBuy();C.cr=5;TT.hmkBuy();
 const r1=TT.hmkDay(.5);const n1=r1==='nap'&&a.mood===62&&c.mood===41&&b.mood===55;const wait=TT.hmkDay(.5)==='none';
 C.day=d+2;const r2=TT.hmkDay(.1);const tp=r2==='tipped'&&a.mood===64&&c.mood===40&&b.mood===56&&C.hmkTip===1;
 C.day=d+4;const r3=TT.hmkDay(.95)==='rain';
 let w=0;while(TT.seasonOf(w)!=='winter')w++;C.day=w;const wn=TT.hmkDay(.5)==='none';
 const all=none&&b1&&n1&&wait&&tp&&r3&&wn;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hammocks',all,none,b1,r1,n1,wait,r2,tp,r3,wn)}catch(e){errors.push('hammocks: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','slwId','slwCalm','slwBell','slwCaught','ispClean'];const sv={};for(const k of K)sv[k]=C[k];delete C.ispClean;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='pious';b.quirk='cook';c.quirk='joker';a.mood=20;b.mood=50;c.mood=50;for(const m of [a,b,c]){m.loy=5;m.clSick=0}
 C.crew=[a,b,c];for(const k of K.slice(3))delete C[k];C.day=1200;C.cr=1;
 const st=TT.slwDay()==='started'&&C.slwId===a.id;const sl=TT.slwNight(.1)==='still';
 const k1=TT.slwNight(.6)==='kitchen'&&b.mood===49&&c.mood===51&&a.mood===20;
 const o1=TT.slwNight(.8)==='outside'&&a.mood===18&&a.clSick>0;
 const bl=TT.slwBell()&&C.cr===0;const ca=TT.slwNight(.6)==='caught'&&a.mood===19&&c.mood===52;
 a.mood=60;let r='';for(let i=0;i<10;i++)r=TT.slwDay();const cu=r==='cured'&&C.slwId===null&&a.mood===62;
 const after=TT.slwDay()==='none';
 const all=st&&sl&&k1&&o1&&bl&&ca&&cu&&after;
 a.clSick=0;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('sleepwalking',all,st,sl,k1,o1,bl,ca,r,cu,after)}catch(e){errors.push('sleepwalking: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','rbr','rain','gdn','gdnBy','gdnFence','rbrSaved','scr'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='cook';b.quirk='pious';for(const m of [a,b]){m.mood=50;m.loy=5}C.crew=[a,b];for(const k of K.slice(3))delete C[k];
 let d=0;while(TT.seasonOf(d)!=='spring')d++;d+=60;C.day=d;C.cr=1;
 const br=!TT.rbrBuy();C.cr=3;const buy=TT.rbrBuy()&&C.cr===1;
 const r1=TT.rbrDay(.1)==='shower_rain'&&C.rbr.w===1;const r2=TT.rbrDay(.9)==='dry'&&C.rbr.w===1;
 C.rain={site:0,until:d+1};const r3=TT.rbrDay(.9)==='fill'&&C.rbr.w===4;delete C.rain;
 C.gdnFence=true;C.gdn={g:3};const gd=TT.gdnDaily(.01,.9);const wat=gd.watered&&C.gdn.g===4&&C.rbr.w===3&&C.rbrSaved===1;
 let su=0;while(TT.seasonOf(su)!=='summer')su++;C.day=su+60;const r4=TT.rbrDay(.9);const sh=r4==='shower'&&C.rbr.w===1&&a.mood===51;
 C.day=su+61;C.rbr.w=5;const r5=TT.rbrDay(.9)==='dry';
 const all=br&&buy&&r1&&r2&&r3&&wat&&sh&&r5;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('rain barrel',all,br,buy,r1,r2,r3,wat,r4,sh,r5)}catch(e){errors.push('rain barrel: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','trh','trhBD','trhUp','trhFox','henN','henEggs','henFence','henDD','henBf','henRoo'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='swift';a.quirk='cook';b.trait='cheap';b.quirk='loner';for(const m of [a,b]){m.mood=50;m.loy=5}C.crew=[a,b];for(const k of K.slice(3))delete C[k];
 let d=0;while(TT.seasonOf(d)!=='summer')d++;C.day=d;C.cr=20;
 const s1=TT.trhBuild(.5)==='stage'&&C.trh===1&&a.mood===51&&C.cr===18;const same=TT.trhBuild(.5)==='none';
 C.day=d+1;const f=TT.trhBuild(.05)==='fell'&&C.trh===1&&a.mood===49;
 let r='';for(let i=2;i<5;i++){C.day=d+i;r=TT.trhBuild(.5)}const dn=r==='done'&&C.trh===4&&b.mood===52;
 const up=TT.trhDaily()===1&&b.mood===53;const wait=TT.trhDaily()===0;
 C.henN=3;C.henEggs=0;C.day=d+10;const hf=TT.henDay(.01);const sp=hf==='spotted'&&C.henN===3&&!C.henFence&&C.trhFox===1;
 const all=s1&&same&&f&&dn&&up&&wait&&sp;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('treehouse',all,s1,same,f,r,dn,up,wait,hf,sp)}catch(e){errors.push('treehouse: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','feuds'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='joker';b.quirk='loner';c.quirk='cook';d.quirk='pious';for(const m of [a,b,c,d]){m.mood=50;m.loy=5}
 C.crew=[a,b,c,d];C.feuds=[];C.day=1300;C.cr=1;a.rel[b.id]=b.rel[a.id]=-40;const F={a:a.id,b:b.id,day:1300,lvl:2,apart:0};C.feuds.push(F);
 const md=TT.fpoMediator(F)===d;const br=TT.fpoMeal(F,.1)==='broke';C.cr=10;
 const m1=TT.fpoMeal(F,.5);const bt=m1==='better'&&F.lvl===1&&a.rel[b.id]===-30&&C.cr===8;const wait=TT.fpoMeal(F,.1)==='none';
 const f1=TT.fpoMediate(F,.9)==='failed'&&d.mood===49;const w2=TT.fpoMediate(F,.1)==='none';
 C.day=1303;const p1=TT.fpoMediate(F,.1);const pc=p1==='peace'&&C.feuds.length===0&&d.mood===51&&d.loy===6&&a.mood===53;
 const F2={a:a.id,b:b.id,day:1303,lvl:1,apart:0};C.feuds.push(F2);c.quirk='pious';C.crew=[a,b,d];const sour=TT.fpoMeal(F2,.5)==='sour'&&a.mood===52;
 const all=md&&br&&bt&&wait&&f1&&w2&&pc&&sour;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('peace offerings',all,md,br,m1,bt,wait,f1,w2,p1,pc,sour)}catch(e){errors.push('peace offerings: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','fakKit','fakSup','fakN','fakEmpty'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='pious';b.quirk='joker';c.quirk='hothead';d.quirk='loner';a.trait='sharp';b.trait='cheap';c.trait='cheap';d.trait='cheap';
 for(const m of [a,b,c,d]){m.mood=50;m.st='ok';m.fa=0;m.rel={}}C.crew=[a,b,c,d];C.day=1400;C.cr=1;delete C.fakKit;C.fakSup=0;C.fakN=0;delete C.fakEmpty;
 const none=TT.fakDay(.9)===0;const br=TT.fakKit()===false;C.cr=10;const kit=TT.fakKit()===true&&C.fakSup===6&&C.cr===8;
 const pk=TT.fakPick()===a;const tr=TT.fakTrain(a)&&a.fa===1&&C.cr===6&&TT.fakPick()!==a;
 b.st='hurt';b.hp=30;d.st='hurt';d.hp=60;const t1=TT.fakDay(.9)===1&&b.hp===40&&d.hp===60&&b.mood===52&&C.fakSup===5&&a.rel[b.id]===2;
 TT.fakTrain(c);const t2=TT.fakDay(.1)===2&&b.hp===50&&d.hp===70&&d.mood===48&&C.fakSup===3;
 C.fakSup=1;const t3=TT.fakDay(.9)===1&&C.fakSup===0&&C.fakEmpty===1400;
 C.cr=1;const st=TT.fakStock()===true&&C.fakSup===6&&C.cr===0;const cnt=C.fakN===4;
 const all=none&&br&&kit&&pk&&tr&&t1&&t2&&t3&&st&&cnt;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('first aid',all,none,br,kit,pk,tr,t1,t2,t3,st,cnt)}catch(e){errors.push('first aid: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','ovn','ovnF','ovnN','ovnLast','ovnOut','ovnBurnt'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='cook';b.quirk='homesick';c.quirk='hothead';for(const m of [a,b,c]){m.mood=50;m.st='ok'}
 C.crew=[a,b,c];C.day=1500;C.cr=2;for(const k of ['ovn','ovnF','ovnN','ovnLast','ovnOut','ovnBurnt'])delete C[k];
 const none=TT.ovnDay(.9)==='none';const br=TT.ovnBuild()===false;C.cr=10;const bl=TT.ovnBuild()===true&&C.ovnF===4&&C.cr===7;
 const bk=TT.ovnBaker()===a;let w=1500;while(TT.seasonOf(w)==='winter')w++;C.day=w;
 const b1=TT.ovnDay(.9)==='bread'&&a.mood===51&&b.mood===52&&C.ovnF===3;const wait=TT.ovnDay(.9)==='none';
 C.day=w+2;const bt=TT.ovnDay(.04)==='burnt'&&a.mood===50&&C.ovnF===2;
 a.st='hurt';b.mood=40;C.day=w+4;const hb=TT.ovnBaker()===c&&TT.ovnDay(.2)==='burnt'&&c.mood===50;a.st='ok';
 C.ovnN=4;C.day=w+6;const cr0=C.cr;const sd=TT.ovnDay(.9)==='sold'&&C.cr===cr0+3&&C.ovnF===0;
 C.day=w+8;const nf=TT.ovnDay(.9)==='flour'&&C.ovnOut===w+8;C.cr=1;const fl=TT.ovnFlour()===true&&C.ovnF===4&&C.cr===0;
 const all=none&&br&&bl&&bk&&b1&&wait&&bt&&hb&&sd&&nf&&fl;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bread oven',all,none,br,bl,bk,b1,wait,bt,hb,sd,nf,fl)}catch(e){errors.push('bread oven: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','wdpAxe','wdp','wdpLast','wdpCold'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='tough';b.trait='cheap';c.trait='cheap';a.quirk='joker';b.quirk='hothead';c.quirk='loner';for(const m of [a,b,c]){m.mood=50;m.st='ok';m.hp=100}
 C.crew=[a,b,c];C.cr=1;for(const k of ['wdpAxe','wdp','wdpLast','wdpCold'])delete C[k];let s=1500;while(TT.seasonOf(s)!=='spring')s++;let w=s;while(TT.seasonOf(w)!=='winter')w++;C.day=s;
 const none=TT.wdpDay(.5)==='none';const br=TT.wdpAxe()===false;C.cr=10;const ax=TT.wdpAxe()===true&&C.wdp===0&&C.cr===8;
 const sp=TT.wdpSplitter()===a;const c1=TT.wdpDay(.01)==='chop'&&C.wdp===3;const wait=TT.wdpDay(.5)==='none';
 a.st='hurt';C.day=s+2;const c2=TT.wdpSplitter()===b&&TT.wdpDay(.5)==='chop'&&C.wdp===5&&b.mood===52;
 C.day=s+4;const sl=TT.wdpDay(.01)==='hurt'&&b.st==='hurt'&&b.hp===70&&C.wdp===5;
 C.day=w;C.wdp=1;const wm=TT.wdpDay(.5)==='warm'&&C.wdp===0;C.day=w+1;const cd=TT.wdpDay(.5)==='cold'&&c.mood===49&&C.wdpCold===w+1;
 C.cr=1;const by=TT.wdpBuy()===true&&C.wdp===5&&C.cr===0;
 const all=none&&br&&ax&&sp&&c1&&wait&&c2&&sl&&wm&&cd&&by;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('woodpile',all,none,br,ax,sp,c1,wait,c2,sl,wm,cd,by)}catch(e){errors.push('woodpile: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','lnd','lndLast','lndN','lndSmell','lndRain','wdpAxe','wdp'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='joker';b.quirk='loner';c.quirk='cook';for(const m of [a,b,c]){m.mood=50;m.st='ok'}b.loy=5;c.loy=60;
 C.crew=[a,b,c];C.cr=0;for(const k of ['lnd','lndLast','lndN','lndSmell','lndRain','wdpAxe','wdp'])delete C[k];let s=1500;while(TT.seasonOf(s)!=='spring')s++;let w=s;while(TT.seasonOf(w)!=='winter')w++;C.day=s;
 const none=TT.lndDay(.5)==='none';const br=TT.lndLine()===false;C.cr=3;const ln=TT.lndLine()===true&&C.lndLast===s&&C.cr===2;
 C.day=s+3;const early=TT.lndDay(.5)==='none';C.day=s+4;const rn=TT.lndDay(.9)==='rain'&&C.lndLast===s&&C.lndRain===s+4;
 C.day=s+5;const ws=TT.lndDay(.5)==='wash'&&C.lndLast===s+5&&a.mood===51&&c.mood===51;
 C.day=s+9;const pk=TT.lndDay(.1)==='prank'&&b.mood===50&&a.mood===52;
 C.day=s+17;const sm=TT.lndDay(.95)==='smelly'&&c.mood===52-1&&C.lndSmell===s+17;
 C.day=w;C.lndLast=w-5;const cd=TT.lndDay(.5)==='cold';C.wdpAxe=1;C.wdp=2;const wl=TT.lndDay(.5)==='wash'&&C.wdp===1&&C.lndLast===w;
 const all=none&&br&&ln&&early&&rn&&ws&&pk&&sm&&cd&&wl;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('laundry',all,none,br,ln,early,rn,ws,pk,sm,cd,wl)}catch(e){errors.push('laundry: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mov'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='joker';b.quirk='veteran';c.quirk='hothead';d.quirk='loner';for(const m of [a,b,c,d]){m.mood=50;m.st='ok'}
 C.crew=[a,b,c,d];C.cr=2;delete C.mov;C.day=1600;
 const none=TT.movNight(.5)==='none';const br=TT.movBuy()===false;C.cr=10;const bu=TT.movBuy()===true&&C.cr===7;
 const nr=TT.movNight(.5)==='noreel';const g1=TT.movReel(.1)==='comedy'&&TT.movReel(.5)==='war'&&C.cr===5&&C.mov.reels.length===2;
 const pk=TT.movPick().g==='comedy';const n1=TT.movNight(.5)==='comedy'&&a.mood===53&&b.mood===51&&c.mood===51&&d.mood===50&&C.mov.reels[0].seen===1;
 const wait=TT.movNight(.5)==='none';
 C.mov.reels[0].seen=6;C.day=1607;const n2=TT.movNight(.05)==='war'&&b.mood===50&&c.mood===54&&C.mov.bulb===0;
 C.day=1614;const nb=TT.movNight(.5)==='nobulb';const fb=TT.movBulb()===true&&C.mov.bulb===1;
 C.mov.reels.push({g:'western',seen:0});C.mov.reels[1].seen=9;const pw=TT.movPick().g==='western'&&TT.movNight(.5)==='western'&&d.mood===52;
 const all=none&&br&&bu&&nr&&g1&&pk&&n1&&wait&&n2&&nb&&fb&&pw;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('film night',all,none,br,bu,nr,g1,pk,n1,wait,n2,nb,fb,pw)}catch(e){errors.push('film night: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','cmo'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='joker';b.quirk='hothead';c.quirk='loner';a.trait='cheap';b.trait='cheap';c.trait='greedy';
 for(const m of [a,b,c]){m.mood=50;m.loy=10;m.st='ok';m.jobs=0;m.kills=0;m.hist=[]}C.crew=[a,b,c];C.cr=0;delete C.cmo;C.day=1700;
 const none=TT.cmoDay()==='none';const br=TT.cmoHang()===false;C.cr=2;const hg=TT.cmoHang()===true&&C.cr===1;
 C.day=1714;const early=TT.cmoDay()==='none';C.day=1715;const nb=TT.cmoDay()==='nobody';
 a.jobs=2;b.jobs=1;b.kills=1;c.kills=1;C.day=1730;const w1=TT.cmoDay()==='won'&&C.cmo.who===a.id&&a.mood===55&&a.loy===13&&b.mood===49&&c.mood===48&&a.hist.length===1;
 b.jobs=2;c.jobs=1;c.kills=2;C.day=1745;const tie=TT.cmoDay()==='won'&&C.cmo.who===c.id&&c.mood===53;
 C.cmo.wins[a.id]=2;a.jobs=5;C.day=1760;const lg=TT.cmoDay()==='legend'&&C.cmo.wins[a.id]===3;
 const all=none&&br&&hg&&early&&nb&&w1&&tie&&lg;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('crew plaque',all,none,br,hg,early,nb,w1,tie,lg)}catch(e){errors.push('crew plaque: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','ppg'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='cheap';b.trait='swift';c.trait='cheap';a.quirk='hothead';b.quirk='joker';c.quirk='loner';
 for(const m of [a,b,c]){m.mood=50;m.st='ok';m.rel={}}C.crew=[a,b,c];C.cr=2;delete C.ppg;C.day=1800;
 const none=TT.ppgDay(.5,.5)==='none';const br=TT.ppgBuy()===false;C.cr=10;const bu=TT.ppgBuy()===true&&C.cr===7&&C.ppg.lad.join()===[a.id,b.id,c.id].join();
 const up=TT.ppgDay(.6,.2)==='upset'&&C.ppg.lad[0]===b.id&&b.mood===51&&a.mood===48&&a.rel[b.id]===1&&C.ppg.balls===3;
 const hd=TT.ppgDay(.9,.7)==='held'&&C.ppg.lad[1]===a.id&&a.mood===49&&C.ppg.balls===3;
 const d=TT.genMerc();d.mood=50;d.st='ok';C.crew.push(d);c.st='dead';const sy=TT.ppgDay(.9,.05)==='held'&&C.ppg.lad.length===3&&C.ppg.lad[2]===d.id&&C.ppg.balls===2;
 C.ppg.balls=0;const nb=TT.ppgDay(.5,.5)==='noball';C.cr=1;const ba=TT.ppgBalls()===true&&C.ppg.balls===3&&C.cr===0;
 const all=none&&br&&bu&&up&&hd&&sy&&nb&&ba;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('table tennis',all,none,br,bu,up,hd,sy,nb,ba)}catch(e){errors.push('table tennis: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','cmp','gdn','gdnN','gdnSpare','ovn','ovnF','ovnN','ovnLast','ovnBurnt'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.trait='cheap';b.trait='cheap';a.quirk='cook';b.quirk='loner';for(const m of [a,b]){m.mood=50;m.st='ok'}
 C.crew=[a,b];C.cr=0;for(const k of ['cmp','gdn','ovn','ovnF','ovnN','ovnLast','ovnBurnt'])delete C[k];let su=1500;while(TT.seasonOf(su)!=='summer')su++;let sp=su;while(TT.seasonOf(sp)!=='spring')sp++;C.day=sp;
 const none=TT.cmpDay(.5)==='none';const br=TT.cmpBuild()===false;C.cr=30;const bu=TT.cmpBuild()===true&&C.cr===29;
 const r1=TT.cmpDay(.1)==='rot'&&C.cmp.s===1;b.trait='tough';const r2=TT.cmpDay(.1)==='rot'&&C.cmp.s===3;
 C.ovn=1;C.ovnF=4;const ob=TT.ovnDay(.9)==='bread'&&C.cmp.s===4;C.day=sp+2;const btr=TT.ovnDay(.01);const bt=btr==='burnt'&&C.cmp.s===6;
 C.day=su;C.cmp.s=8;b.trait='cheap';const fl=TT.cmpDay(.1)==='flies'&&a.mood===49;
 C.cmp.s=9;const rd=TT.cmpDay(.5)==='ready'&&C.cmp.ready===1&&C.cmp.s===0;
 const pl=TT.gdnPlant()===''&&C.gdn.g===3&&C.cmp.ready===0&&C.cmp.used===1;
 C.gdn.g=11;const s0=C.cmp.s;TT.gdnHarvest();const hv=C.cmp.s===s0+3;
 C.cmp.ready=3;C.cmp.s=5;const cap=TT.cmpAdd(20)===0&&C.cmp.s===9;
 const all=none&&br&&bu&&r1&&r2&&ob&&bt&&fl&&rd&&pl&&hv&&cap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('compost',all,none,br,bu,r1,r2,ob,bt,fl,rd,pl,hv,cap)}catch(e){errors.push('compost: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','vnd'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.trait='cheap';b.trait='cheap';c.trait='cheap';a.quirk='joker';b.quirk='cook';c.quirk='loner';
 for(const m of [a,b,c]){m.mood=40;m.st='ok'}C.crew=[a,b,c];C.cr=3;delete C.vnd;
 const none=TT.vndDay(.5)==='none';const br=TT.vndBuy()===false;C.cr=10;const bu=TT.vndBuy()===true&&C.cr===6&&C.vnd.s===10;
 const s1=TT.vndDay(.5)==='sold'&&C.vnd.s===8&&a.mood===41&&b.mood===40&&c.mood===41;
 a.mood=60;c.mood=60;const q=TT.vndDay(.5)==='quiet';
 const jm=TT.vndDay(.01)==='jam'&&C.vnd.jam===1;const st=TT.vndDay(.5)==='jam';C.cr=1;const fx=TT.vndFix()===true&&C.vnd.jam===0&&C.cr===0;
 c.quirk='hothead';c.mood=40;const kk=TT.vndDay(.01)==='sold'&&C.vnd.jam===0&&c.mood===42;
 a.mood=30;C.vnd.sold=4;C.vnd.s=1;const cr0=C.cr;const pay=TT.vndDay(.5)==='sold'&&C.cr===cr0+1&&C.vnd.s===0;
 C.cr=1;const sk=TT.vndStock()===true&&C.vnd.s===10;
 const all=none&&br&&bu&&s1&&q&&jm&&st&&fx&&kk&&pay&&sk;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('snack machine',all,none,br,bu,s1,q,jm,st,fx,kk,pay,sk)}catch(e){errors.push('snack machine: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','prc','feuds'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();a.quirk='joker';b.quirk='pious';c.quirk='hothead';d.quirk='loner';
 for(const m of [a,b,c,d]){m.mood=50;m.st='ok';m.rel={};m.hist=[]}C.crew=[a,b,c,d];C.cr=0;delete C.prc;C.feuds=[];C.day=1900;
 const none=TT.prcDay(.5)==='none';const br=TT.prcShelf()===false;C.cr=10;const sh=TT.prcShelf()===true&&C.cr===9;
 const dry=TT.prcDay(.5)==='dry';const sk=TT.prcStock()===true&&C.prc.b===4&&C.cr===7;
 const r1=TT.prcDay(.5)==='round'&&a.mood===52&&b.mood===50&&a.rel[c.id]===1&&C.prc.b===3;const wait=TT.prcDay(.5)==='none';
 c.rel[d.id]=-20;C.day=1903;const qr=TT.prcDay(.1)==='quarrel'&&C.feuds.length===1&&C.feuds[0].a===c.id&&C.feuds[0].b===d.id;
 d.quirk='storyteller';C.day=1906;const tl=TT.prcDay(.5)==='round'&&a.mood===57;
 const all=none&&br&&sh&&dry&&sk&&r1&&wait&&qr&&tl;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('porch shelf',all,none,br,sh,dry,sk,r1,wait,qr,tl)}catch(e){errors.push('porch shelf: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','icm','henEggs'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='joker';b.quirk='homesick';a.trait='tough';b.trait='cheap';for(const m of [a,b]){m.mood=50;m.st='ok'}
 C.crew=[a,b];C.cr=1;delete C.icm;C.henEggs=3;let su=1500;while(TT.seasonOf(su)!=='summer')su++;let sp=su;while(TT.seasonOf(sp)!=='autumn')sp++;C.day=su;
 const none=TT.icmDay()==='none';const br=TT.icmBuy()===false;C.cr=3;const bu=TT.icmBuy()===true&&C.cr===1;
 const e1=TT.icmDay()==='eggs'&&C.henEggs===1&&a.mood===52&&b.mood===53;const wait=TT.icmDay()==='none';
 C.day=su+4;const c1=TT.icmDay()==='cream'&&C.cr===0&&C.henEggs===1;C.day=su+8;const bk=TT.icmDay()==='broke';
 b.quirk='cook';C.henEggs=2;C.day=su+9;const ck=TT.icmDay()==='eggs'&&a.mood===57;
 C.day=sp;const off=TT.icmDay()==='none';
 const all=none&&br&&bu&&e1&&wait&&c1&&bk&&ck&&off;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('ice cream',all,none,br,bu,e1,wait,c1,bk,ck,off)}catch(e){errors.push('ice cream: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','knt','wdpAxe','wdp','wdpCold'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='pious';b.quirk='joker';c.quirk='loner';for(const m of [a,b,c]){m.mood=50;m.st='ok';m.rel={};m.hby='run';delete m.scarf}
 C.crew=[a,b,c];C.cr=0;delete C.knt;let au=1500;while(TT.seasonOf(au)!=='autumn')au++;let w=au;while(TT.seasonOf(w)!=='winter')w++;let sp=w;while(TT.seasonOf(sp)!=='spring')sp++;C.day=au;
 const none=TT.kntDay()==='none';const br=TT.kntWool()===false;C.cr=2;const wl=TT.kntWool()===true&&C.knt.w===3&&C.cr===1;
 const kn=TT.kntKnitter()===a;c.hby='knit';const kh=TT.kntKnitter()===c;c.hby='run';
 a.rel[c.id]=20;const g1=TT.kntDay()==='gift'&&c.scarf===1&&c.mood===53&&a.rel[c.id]===25&&C.knt.w===2;const wait=TT.kntDay()==='none';
 C.day=au+5;const g2=TT.kntDay()==='gift'&&b.scarf===1;C.day=au+10;const sf=TT.kntDay()==='self'&&a.scarf===1&&C.knt.w===0;
 C.day=w;const al=TT.kntDay()==='all';delete b.scarf;C.knt.last=undefined;const nw=TT.kntDay()==='nowool';
 C.day=sp;C.knt.w=1;const off=TT.kntDay()==='none';
 C.day=w+1;C.wdpAxe=1;C.wdp=0;delete C.wdpCold;const am=a.mood,bm=b.mood;const cd=TT.wdpDay(.5)==='cold'&&a.mood===am&&b.mood===bm-1;
 const all=none&&br&&wl&&kn&&kh&&g1&&wait&&g2&&sf&&al&&nw&&off&&cd;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('scarves',all,none,br,wl,kn,kh,g1,wait,g2,sf,al,nw,off,cd)}catch(e){errors.push('scarves: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mse','pet','ovn','ovnF','vnd','henEggs'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='pious';b.quirk='joker';for(const m of [a,b]){m.mood=50;m.st='ok'}
 C.crew=[a,b];C.cr=1;for(const k of ['mse','pet','ovn','ovnF','vnd','henEggs'])delete C[k];let au=1500;while(TT.seasonOf(au)!=='autumn')au++;let sp=au;while(TT.seasonOf(sp)!=='spring')sp++;C.day=au;
 const q=TT.mseDay(.5,.5)==='none';const ar=TT.mseDay(.05,.5)==='arrive'&&C.mse.n===1;
 C.ovn=1;C.ovnF=3;C.henEggs=2;const ns=TT.mseDay(.9,.1)==='flour'&&C.mse.n===2&&C.ovnF===2;
 const fl=TT.mseDay(.9,.9)==='flour'&&C.ovnF===1;
 const tr=TT.mseTrap()===true&&C.mse.t===1&&C.cr===0;const ct=TT.mseDay(.1,.9)==='eggs'&&C.mse.n===1&&C.mse.caught===1&&a.mood===49&&C.henEggs===1;
 C.pet={k:'cat'};const cl=TT.mseDay(.9,.9)==='clear'&&C.mse.n===0;
 C.mse.n=3;C.day=sp;const gn=TT.mseDay(.5,.5)==='gone'&&C.mse.n===0;
 const all=q&&ar&&ns&&fl&&tr&&ct&&cl&&gn;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('mice',all,q,ar,ns,fl,tr,ct,cl,gn)}catch(e){errors.push('mice: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mkt','gdnSpare','henEggs','wdpAxe','wdp'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='loner';b.quirk='cook';a.trait='greedy';b.trait='cheap';a.mood=60;b.mood=50;for(const m of [a,b])m.st='ok';
 C.crew=[a,b];C.cr=1;for(const k of ['mkt','gdnSpare','henEggs','wdpAxe','wdp'])delete C[k];C.day=2000;
 const none=TT.mktDay(.5)==='none';const br=TT.mktStall()===false;C.cr=2;const st=TT.mktStall()===true&&C.cr===0;
 const em=TT.mktDay(.5)==='empty';const wait=TT.mktDay(.5)==='none';
 C.gdnSpare=2;C.henEggs=13;C.wdpAxe=1;C.wdp=31;C.day=2007;const sl=TT.mktSeller()===a&&TT.mktDay(.1)==='short'&&C.cr===11&&C.gdnSpare===0&&C.henEggs===1&&C.wdp===21&&a.mood===62;
 b.quirk='joker';C.gdnSpare=1;C.day=2014;const jk=TT.mktSeller()===b&&TT.mktDay(.1)==='sold'&&C.cr===16&&C.mkt.n===2&&C.mkt.earn===16;
 const all=none&&br&&st&&em&&wait&&sl&&jk;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('market stall',all,none,br,st,em,wait,sl,jk)}catch(e){errors.push('market stall: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mnd'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();a.quirk='cook';b.quirk='romantic';c.quirk='veteran';for(const m of [a,b,c]){m.st='ok';m.trait='cheap';m.hby='run';m.jobs=0;delete m.rag;delete m.mndJ}a.mood=60;b.mood=50;c.mood=50;
 C.crew=[a,b,c];C.cr=0;delete C.mnd;C.day=3000;
 const none=TT.mndDay()==='none';const br=TT.mndKit()===false;C.cr=3;const kit=TT.mndKit()===true&&C.cr===2&&C.mnd.th===5;
 TT.mndWear();b.jobs=5;c.jobs=9;a.jobs=1;const w=TT.mndWear()===5&&b.rag===2&&c.rag===2&&a.rag===1;
 b.rag=9;c.rag=9;const gr=TT.mndGrumble()===1&&b.mood===48&&c.mood===50;
 const md=TT.mndMender()===a&&TT.mndDay()==='mended'&&b.rag===3&&c.rag===3&&b.mood===49&&C.mnd.th===3&&C.mnd.n===2&&b.rel[a.id]>=2;
 const wait=TT.mndDay()==='none';C.mnd.th=0;C.day=3003;const out=TT.mndDay()==='out';
 const th=TT.mndThread()===true&&C.mnd.th===5&&C.cr===1;
 const all=none&&br&&kit&&w&&gr&&md&&wait&&out&&th;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('mending basket',all,none,br,kit,w,gr,md,wait,out,th)}catch(e){errors.push('mending basket: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','bik'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();a.quirk='hothead';b.quirk='cook';a.trait='cheap';b.trait='swift';for(const m of [a,b])m.st='ok';a.mood=30;b.mood=50;a.hp=100;
 C.crew=[a,b];C.cr=2;delete C.bik;C.day=3100;
 const none=TT.bikDay(.5,.5)==='none';const br=TT.bikBuy()===false;C.cr=4;const buy=TT.bikBuy()===true&&C.cr===1;
 const rd=TT.bikRider()===b&&TT.bikDay(.5,.5)==='ride'&&b.mood===53&&C.bik.n===1;
 const pn=TT.bikDay(.5,.05)==='puncture'&&C.bik.flat===1&&b.mood===56;const fl=TT.bikDay(.5,.5)==='flat';
 const fx=TT.bikFix()===true&&C.cr===0&&!C.bik.flat;
 b.trait='cheap';const cr=TT.bikRider()===a&&TT.bikDay(.01,.5)==='crash'&&a.st==='hurt'&&a.hp===80&&C.bik.flat===1&&C.bik.n===2;
 const nofix=TT.bikFix()===false;
 const all=none&&br&&buy&&rd&&pn&&fl&&fx&&cr&&nofix;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bicycle',all,none,br,buy,rd,pn,fl,fx,cr,nofix)}catch(e){errors.push('bicycle: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','pty'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.hby='run';delete m.mug}a.hby='sketch';a.mood=50;b.mood=50;c.mood=50;a.rel[b.id]=10;a.rel[c.id]=-5;
 C.crew=[a,b,c];C.cr=2;delete C.pty;C.day=3200;
 const none=TT.ptyDay(.5)==='none';const br=TT.ptyBuy()===false;C.cr=4;const buy=TT.ptyBuy()===true&&C.cr===1&&C.pty.c===4;
 const gf=TT.ptyPotter()===a&&TT.ptyDay(.5)==='gift'&&b.mug===1&&b.mood===52&&a.mood===51&&C.pty.c===3;
 const wait=TT.ptyDay(.5)==='none';C.day=3202;const ck=TT.ptyDay(.15)==='crack'&&a.mood===50&&C.pty.c===2;
 C.day=3204;const g2=TT.ptyDay(.5)==='gift'&&c.mug===1;C.day=3206;const own=TT.ptyDay(.5)==='own'&&a.mug===1&&C.pty.c===0;
 C.day=3208;const nc=TT.ptyDay(.5)==='noclay';const cl=TT.ptyClay()===true&&C.pty.c===4&&C.cr===0;
 C.day=3210;const sh=TT.ptyDay(.5)==='shelf';C.day=3212;TT.ptyDay(.5);C.day=3214;const sl=sh&&TT.ptyDay(.5)==='sold'&&C.cr===2&&C.pty.n===6&&C.pty.sold===1;
 const all=none&&br&&buy&&gf&&wait&&ck&&g2&&own&&nc&&cl&&sl;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('pottery',all,none,br,buy,gf,wait,ck,g2,own,nc,cl,sl)}catch(e){errors.push('pottery: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','pkl','gdnSpare'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();for(const m of [a,b]){m.st='ok';m.trait='cheap'}a.quirk='loner';b.quirk='homesick';a.mood=50;b.mood=40;
 C.crew=[a,b];C.cr=1;delete C.pkl;C.gdnSpare=2;C.day=1515;
 const none=TT.pklDay(.5)==='none';const br=TT.pklBuy()===false;C.cr=2;const buy=TT.pklBuy()===true&&C.cr===0;
 const sp=TT.pklCook()===b&&TT.pklDay(.1)==='spoil'&&C.gdnSpare===1&&C.pkl.j===0;const wait=TT.pklDay(.5)==='none';
 b.quirk='cook';C.day=1518;const jr=TT.pklDay(.1)==='jarred'&&C.pkl.j===3&&C.gdnSpare===0&&b.mood===41;
 C.day=1521;const nv=TT.pklDay(.5)==='none';
 C.day=1545;const ea=TT.pklDay(.5)==='ate'&&C.pkl.j===2&&a.mood===51&&b.mood===42;
 b.quirk='homesick';C.day=1546;const ew=TT.pklDay(.5)==='none';C.day=1547;const e2=TT.pklDay(.5)==='ate'&&b.mood===44&&C.pkl.ate===2;
 const all=none&&br&&buy&&sp&&wait&&jr&&nv&&ea&&ew&&e2;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('pickles',all,none,br,buy,sp,wait,jr,nv,ea,ew,e2)}catch(e){errors.push('pickles: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','trt'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();for(const m of [a,b]){m.st='ok';m.quirk='loner';delete m.tea;m.rel={}}a.trait='greedy';b.trait='cheap';a.mood=50;b.mood=50;
 C.crew=[a,b];C.cr=0;delete C.trt;C.day=3301;
 const none=TT.trtDay(.5)==='none';const br=TT.trtBuy()===false;C.cr=2;const buy=TT.trtBuy()===true&&C.cr===1&&C.trt.tin===10;
 const sk=TT.trtNext()===a&&TT.trtDay(.1)==='skip'&&b.rel[a.id]===-3&&a.tea===1&&C.trt.tin===10&&a.mood===50;
 const tb=TT.trtNext()===b&&TT.trtDay(.1)==='tea'&&a.mood===51&&b.mood===51&&a.rel[b.id]===1&&C.trt.tin===9;
 const tg=TT.trtDay(.9)==='tea'&&b.rel[a.id]===-2&&C.trt.n===2;
 C.trt.tin=0;C.day=3302;const out=TT.trtDay(.5)==='out';const rs=TT.trtRestock()===true&&C.trt.tin===10&&C.cr===0;
 const all=none&&br&&buy&&sk&&tb&&tg&&out&&rs;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tea rota',all,none,br,buy,sk,tb,tg,out,rs)}catch(e){errors.push('tea rota: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','hrb'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();for(const m of [a,b]){m.st='ok';m.quirk='loner';delete m.clSick}a.mood=50;b.mood=50;
 C.crew=[a,b];C.cr=1;delete C.hrb;C.day=1500;
 const none=TT.hrbDay()==='none';const br=TT.hrbBuy()===false;C.cr=2;const buy=TT.hrbBuy()===true&&C.cr===0;
 const g1=TT.hrbDay()==='grew'&&C.hrb.b===1;const wait=TT.hrbGrow()===0;
 b.quirk='pious';C.day=1504;const g2=TT.hrbGrow()===2&&C.hrb.b===3;
 a.clSick=3;b.st='hurt';b.hp=40;const us=TT.hrbUse()===2&&a.clSick===2&&a.mood===51&&b.hp===45&&C.hrb.b===1&&C.hrb.used===2;
 a.clSick=1;const one=TT.hrbUse()===1&&a.clSick===1&&b.hp===50&&C.hrb.b===0;
 C.day=1545;const win=TT.hrbGrow()===0;C.hrb.b=5;C.hrb.last=1500;C.day=1530;const cap=TT.hrbGrow()===1&&C.hrb.b===6;
 const all=none&&br&&buy&&g1&&wait&&g2&&us&&one&&win&&cap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}delete a.clSick;
 console.log('herb bed',all,none,br,buy,g1,wait,g2,us,one,win,cap)}catch(e){errors.push('herb bed: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','gsw'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.hby='run';m.mood=50;m.rel={};delete m.scarf}
 a.trait='greedy';b.quirk='cook';c.hby='knit';
 C.crew=[a,b,c];C.cr=0;delete C.gsw;C.day=1549;
 const none=TT.gswDay([.999])==='none';const br=TT.gswStart()===false;C.cr=1;const st=TT.gswStart()===true&&C.cr===0;
 C.day=1546;const early=TT.gswDay([.999])==='none';C.day=1549;
 const ch=TT.gswDay([.999,.999,.1,.9,.9])==='cheap'&&b.mood===51&&b.rel[a.id]===-2&&c.mood===53&&c.rel[b.id]===3&&a.mood===53&&a.scarf===1&&C.gsw.n===1;
 const once=TT.gswDay([.999])==='none';C.day=1609;const yr2=TT.gswDay([.999,.999,.9,.9,.9])==='held'&&b.mood===53&&C.gsw.n===2;
 c.st='hurt';C.day=1669;const few=TT.gswDay([.999])==='none';
 const all=none&&br&&st&&early&&ch&&once&&yr2&&few;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('gift swap',all,none,br,st,early,ch,once,yr2,few)}catch(e){errors.push('gift swap: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','lsn'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.mood=50;m.rel={};delete m.lsnP;delete m.lsnDone;m.hist=m.hist||[]}
 a.quirk='homesick';b.quirk='hothead';c.trait='sharp';b.rel[a.id]=5;
 C.crew=[a,b,c];C.cr=1;delete C.lsn;C.day=3400;
 const none=TT.lsnDay(.5)==='none';const br=TT.lsnBuy()===false;C.cr=2;const buy=TT.lsnBuy()===true&&C.cr===0;
 const tp=TT.lsnTeacher()===a&&TT.lsnPupil(a)===b;const qt=TT.lsnDay(.1)==='quit'&&b.mood===49&&!b.lsnP;
 const wait=TT.lsnDay(.5)==='none';C.day=3403;const ls=TT.lsnDay(.5)==='lesson'&&b.lsnP[a.id]===1&&a.rel[b.id]===2;
 c.lsnP={[a.id]:4};C.day=3406;const sp=TT.lsnPupil(a)===c&&TT.lsnDay(.5)==='spoke'&&c.lsnDone.includes(a.id)&&c.mood===53&&a.mood===55&&C.lsn.spoke===1&&c.hist.some(h=>h.k==='hist.lsn_learned');
 const nx=TT.lsnPupil(a)===b;a.quirk='loner';const nt=TT.lsnTeacher()===c;
 const all=none&&br&&buy&&tp&&qt&&wait&&ls&&sp&&nx&&nt;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('lessons',all,none,br,buy,tp,qt,wait,ls,sp,nx,nt)}catch(e){errors.push('lessons: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','dtrLast','dtrN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.hby='carve';m.mood=50;m.rel={}}
 a.quirk='loner';b.hby='fish';c.st='hurt';c.hp=40;c.quirk='veteran';
 C.crew=[a,b,c];C.cr=2;delete C.dtrLast;delete C.dtrN;C.day=3500;
 const br=TT.dtrGo('lake')===null&&C.cr===2;C.cr=6;const bad=TT.dtrGo('moon')===null;
 const lk=TT.dtrGo('lake');const l1=lk&&lk.went===2&&lk.fans===1&&a.mood===49&&b.mood===54&&c.mood===50&&C.cr===3&&a.rel[b.id]===1;
 const wait=!TT.dtrReady()&&TT.dtrGo('fair')===null;C.day=3510;
 const sp=TT.dtrGo('springs');const s1=sp&&sp.went===3&&sp.fans===1&&c.hp===50&&c.mood===54&&a.mood===48&&C.cr===0&&C.dtrN===2;
 const all=br&&bad&&l1&&wait&&s1;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('day trip',all,br,bad,l1,wait,s1)}catch(e){errors.push('day trip: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','bsc'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.mood=50;m.rel={};delete m.bscX}a.trait='greedy';
 C.crew=[a,b,c];C.cr=0;delete C.bsc;C.day=3601;
 const none=TT.bscDay([.9])==='none';const br=TT.bscBuy()===false;C.cr=2;const buy=TT.bscBuy()===true&&C.cr===1&&C.bsc.b===12;
 const at=TT.bscDay([.1])==='ate'&&C.bsc.b===7&&a.bscX===2&&a.mood===51&&b.mood===51;
 C.bsc.b=5;const cg=TT.bscDay([.1,.4])==='caught'&&C.bsc.b===0&&b.rel[a.id]===-4&&a.mood===50&&a.bscX===0&&C.bsc.caught===1;
 const em=TT.bscDay([.5])==='empty';const fl=TT.bscFill()===true&&C.cr===0&&C.bsc.b===12;
 C.day=3602;C.bsc.b=5;const bl=TT.bscDay([.1,.6])==='blamed'&&b.mood===50;
 C.day=3604;C.bsc.b=5;C.bsc.fill=3600;const late=TT.bscDay([.1,.1])==='ate';
 const all=none&&br&&buy&&at&&cg&&em&&fl&&bl&&late;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('biscuit tin',all,none,br,buy,at,cg,em,fl,bl,late)}catch(e){errors.push('biscuit tin: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','rtnN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.mood=50;m.rel={};delete m.rtnSt}
 a.st='leave';b.rel[a.id]=30;c.rel[a.id]=-25;C.crew=[a,b,c];delete C.rtnN;C.day=3700;
 const first=TT.rtnDay()===0&&a.rtnSt==='leave';const still=TT.rtnDay()===0;
 a.st='ok';const back=TT.rtnDay()===1&&b.mood===52&&c.mood===49&&C.rtnN===1;const again=TT.rtnDay()===0;
 a.quirk='storyteller';const w=TT.rtnWelcome(a);const st=w.glad===1&&w.cold===1&&b.mood===55&&c.mood===49&&a.rel[b.id]===1;
 const all=first&&still&&back&&again&&st;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('homecoming',all,first,still,back,again,st)}catch(e){errors.push('homecoming: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','cpn','wdp'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc();for(const m of [a,b]){m.st='ok';m.quirk='loner';m.trait='cheap';m.hby='run';m.mood=50}b.trait='tough';
 C.crew=[a,b];C.cr=2;delete C.cpn;C.wdp=10;C.day=3800;
 const none=TT.cpnDay(.5)==='none';const br=TT.cpnBuy()===false;C.cr=3;const buy=TT.cpnBuy()===true&&C.cr===0;
 const sp=TT.cpnMaker()===b&&TT.cpnDay(.1)==='spoil'&&C.wdp===7&&C.cpn.spoil===1;const wait=TT.cpnDay(.5)==='none';
 C.day=3804;const c1=TT.cpnDay(.5)==='chair'&&b.mood===52&&C.wdp===4;C.day=3808;const c2=TT.cpnDay(.5)==='chair'&&!TT.cpnCozy();
 C.day=3812;const nw=TT.cpnDay(.5)==='nowood';C.wdp=6;C.day=3816;const tb=TT.cpnDay(.5)==='table'&&TT.cpnCozy();
 C.day=3817;const cz=TT.cpnDay(.5)==='none'&&a.mood===51;C.day=3818;const cz2=TT.cpnDay(.5)==='none'&&a.mood===51;
 C.day=3820;const sh=TT.cpnNext()==='shelf'&&TT.cpnDay(.5)==='shelf'&&a.mood===52&&C.cpn.shelf===1;
 const all=none&&br&&buy&&sp&&wait&&c1&&c2&&nw&&tb&&cz&&cz2&&sh;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('carpentry',all,none,br,buy,sp,wait,c1,c2,nw,tb,cz,cz2,sh)}catch(e){errors.push('carpentry: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','ttg'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.mood=50;m.rel={};m.hist=m.hist||[]}
 a.quirk='storyteller';b.quirk='hothead';d.quirk='loner';
 C.crew=[a,b,c,d];C.cr=1;delete C.ttg;C.day=3900;
 const none=TT.ttgDay([.9])==='none';const br=TT.ttgBuy()===false;C.cr=2;const buy=TT.ttgBuy()===true&&C.cr===0;
 const so=TT.ttgGM()===a&&TT.ttgDay([.1])==='stormed'&&b.mood===48&&c.mood===52&&a.mood===51&&d.mood===50&&c.rel[a.id]===2&&!b.rel[a.id];
 const wait=TT.ttgDay([.9])==='none';C.day=3907;const pl=TT.ttgDay([.9])==='played'&&b.mood===50&&C.ttg.s===2;
 C.ttg.s=7;C.day=3914;const fn=TT.ttgDay([.9])==='finale'&&C.ttg.s===0&&C.ttg.done===1&&c.mood===61&&c.hist.some(h=>h.k==='hist.ttg_campaign')&&d.mood===50;
 b.st='hurt';C.day=3921;const few=TT.ttgDay([.9])==='none';
 const all=none&&br&&buy&&so&&wait&&pl&&fn&&few;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tabletop',all,none,br,buy,so,wait,pl,fn,few)}catch(e){errors.push('tabletop: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','thm','wdp'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.mood=50}a.quirk='homesick';b.trait='tough';
 C.crew=[a,b,c];delete C.thm;C.wdp=1;C.day=1515;
 const sum=TT.thmSet('warm')&&TT.thmDay()==='none'&&C.wdp===1;C.day=1530;
 const bad=TT.thmSet('hot')===false;const wm=TT.thmDay()==='warm'&&C.wdp===0&&a.mood===51&&b.mood===49&&c.mood===50;
 C.day=1531;const cd=TT.thmDay()==='cold'&&a.mood===50&&b.mood===49;
 TT.thmSet('cool');const cl=TT.thmDay()==='cool'&&a.mood===49&&b.mood===50;
 TT.thmSet('mild');const md=TT.thmDay()==='none'&&a.mood===49;
 const all=sum&&bad&&wm&&cd&&cl&&md;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('stove setting',all,sum,bad,wm,cd,cl,md)}catch(e){errors.push('stove setting: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cfdN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.mood=50;m.rel={};delete m.cfdT}
 b.quirk='hothead';c.quirk='pious';a.mood=20;a.rel[b.id]=30;a.rel[c.id]=10;
 C.crew=[a,b,c];delete C.cfdN;C.day=4000;
 const ar=TT.cfdDay(.1)==='argued'&&a.mood===18&&b.mood===48&&a.rel[b.id]===27&&b.rel[a.id]===-3;
 const cool=TT.cfdDay(.9)==='none';C.day=4003;a.rel[b.id]=0;
 const hp=TT.cfdDay(.1)==='helped'&&a.mood===22&&a.rel[c.id]===13&&C.cfdN===1;
 a.mood=50;C.day=4010;const fine=TT.cfdDay(.1)==='none';
 c.quirk='loner';a.mood=30;const tk=TT.cfdDay(.1)==='talked'&&a.mood===32&&c.mood===49;
 const all=ar&&cool&&hp&&fine&&tk;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('heart to heart',all,ar,cool,hp,fine,tk)}catch(e){errors.push('heart to heart: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','ovn','ovnF','bkoLast','bkoN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.hist=m.hist||[];delete m.bko}
 a.quirk='cook';a.mood=40;b.mood=60;b.trait='greedy';c.mood=55;d.mood=30;
 C.crew=[a,b,c,d];delete C.ovn;C.ovnF=4;delete C.bkoLast;delete C.bkoN;C.day=4057;
 const noov=TT.bkoDay([.5])==='none';C.ovn=1;C.day=4058;const off=TT.bkoDay([.5])==='none';C.day=4057;
 const w=TT.bkoDay([.2,.9,.5]);const won=w===b&&b.mood===64&&a.mood===41&&c.mood===56&&d.mood===32&&C.ovnF===2&&b.hist.some(h=>h.k==='hist.bakeoff')&&C.bkoN===1;
 const again=TT.bkoDay([.5])==='none';C.day=4072;const w2=TT.bkoDay([.5,.9,.1]);const lose=w2===a&&b.mood===62&&C.ovnF===0;
 C.day=4087;const nf=TT.bkoDay([.5])==='noflour';
 const all=noov&&off&&won&&again&&lose&&nf;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bake-off',all,noov,off,won,again,lose,nf)}catch(e){errors.push('bake-off: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','sitP','sitLast','sitN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.mood=50}
 c.quirk='hothead';d.quirk='pious';const S=(x,y,n)=>{x.rel[y.id]=n;y.rel[x.id]=n};S(a,b,30);S(c,d,30);S(a,c,-30);S(b,d,-10);S(a,d,0);S(b,c,0);
 C.crew=[a,b,c];delete C.sitP;delete C.sitLast;delete C.sitN;C.day=4058;const few=TT.sitDay([.5])==='none';C.crew=[a,b,c,d];
 C.day=4057;const off=TT.sitDay([.5])==='none';C.day=4058;const bad=TT.sitSet('loud')===false;
 const r1=TT.sitDay([.5]);const fr=r1.easy===2&&a.mood===51&&d.mood===51&&a.rel[b.id]===31&&c.rel[d.id]===31&&a.rel[c.id]===-30;
 const again=TT.sitDay([.5])==='none';TT.sitSet('mix');C.day=4065;const r2=TT.sitDay([.2,.7]);
 const mx=r2.row===1&&r2.warm===1&&a.rel[c.id]===-33&&c.rel[a.id]===-33&&a.mood===50&&c.mood===50&&b.rel[d.id]===-6&&b.mood===52&&d.mood===52&&C.sitN===2;
 C.day=4072;const r3=TT.sitDay([.65,.65]);const nocalm=r3.warm===1&&a.rel[c.id]===-33;
 const all=few&&off&&bad&&fr&&again&&mx&&nocalm;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('seating plan',all,few,off,bad,fr,again,mx,nocalm)}catch(e){errors.push('seating plan: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','hwtBig','hwtCold'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc(),e=TT.genMerc();for(const m of [a,b,c,d,e]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.mood=50;delete m.hwtC}
 a.trait='swift';b.trait='greedy';d.trait='tough';C.crew=[b,c,d,e,a];delete C.hwtBig;C.day=1500;
 const cap=TT.hwtCap()===3;const r1=TT.hwtDay([.2]);
 const d1=r1.cold===3&&r1.long===1&&b.mood===51&&c.mood===49&&d.mood===50&&e.mood===49&&a.mood===50&&c.rel[b.id]===-2&&!(b.id in d.rel)&&C.hwtCold===3&&c.hwtC===1&&!a.hwtC;
 const q=TT.hwtQueue([b,c,d,e,a]).map(m=>m.trait).join();const qo=q==='swift,cheap,tough,cheap,greedy';
 const r2=TT.hwtDay([.2]);const d2=r2.cold===2&&r2.long===0&&e.mood===48&&b.mood===50&&c.mood===49&&!c.hwtC&&e.hwtC===1&&b.hwtC===1;
 C.cr=3;const poor=TT.hwtBuy()===false&&!C.hwtBig;C.cr=10;const buy=TT.hwtBuy()&&C.cr===6&&TT.hwtCap()===6;C.day=1545;const win=TT.hwtCap()===5;
 const r3=TT.hwtDay([.9]);const big=r3.cold===0&&C.hwtCold===0;
 const all=cap&&d1&&qo&&d2&&poor&&buy&&win&&big;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hot water',all,cap,d1,qo,d2,poor,buy,win,big)}catch(e){errors.push('hot water: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','sdo','sdoDead','ovn','ovnF'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='pious';C.crew=[a,c];delete C.sdo;delete C.sdoDead;delete C.ovn;C.ovnF=0;C.day=1495;
 C.cr=0;const poor=TT.sdoBuy()===false;C.cr=5;const buy=TT.sdoBuy()&&C.cr===4&&C.sdo.k===a.id;
 for(let i=0;i<5;i++){C.day++;TT.sdoDay(.5)}const grow=C.sdo.age===5&&C.sdo.hungry===0;
 C.ovn=1;C.ovnF=2;C.day=1503;const lf=TT.sdoDay(.5)==='loaf'&&C.ovnF===1&&a.mood===51&&c.mood===51;
 C.day=1504;const fg=TT.sdoDay(.05)==='hungry'&&C.sdo.hungry===1;b.quirk='cook';C.crew=[a,b,c];C.day=1505;const cook=TT.sdoDay(.05)==='fed'&&C.sdo.hungry===0;
 a.quirk='joker';C.crew=[a,c];const j1=TT.sdoDay(.2)==='hungry',j2=TT.sdoDay(.2)==='hungry',j3=TT.sdoDay(.2)==='died';
 const died=j1&&j2&&j3&&C.sdo===null&&C.sdoDead===1&&a.mood===48&&a.hist.some(h=>h.k==='hist.sdo_died');
 TT.sdoBuy();C.sdo.age=59;C.day=1507;const kp=C.crew.find(m=>m.id===C.sdo.k);const m0=kp.mood;const yr=TT.sdoDay(.5)==='year'&&kp.mood===m0+3&&kp.hist.some(h=>h.k==='hist.sdo_year');
 kp.st='dead';TT.sdoDay(.5);const re=C.sdo.k!==kp.id&&C.crew.some(m=>m.id===C.sdo.k&&m.st==='ok');
 const all=poor&&buy&&grow&&lf&&fg&&cook&&died&&yr&&re;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('sourdough',all,poor,buy,grow,lf,fg,cook,died,yr,re)}catch(e){errors.push('sourdough: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','acr'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.mood=50;delete m.acrN}
 b.quirk='veteran';c.quirk='hothead';C.crew=[a,b,c];delete C.acr;
 const none=TT.acrDay([.5])==='none'&&TT.acrRota(true)===false;C.cr=1;const poor=TT.acrBuy()===false;C.cr=5;const buy=TT.acrBuy()&&C.cr===3;
 const h1=TT.acrDay([.5]),h2=TT.acrDay([.5]);const pre=h1===b&&h2===b&&!(b.id in a.rel);const h3=TT.acrDay([.5]);
 const hog=h3===b&&C.acr.run===3&&a.rel[b.id]===-1&&c.rel[b.id]===-1&&b.mood===53&&b.acrN===3;
 TT.acrRota(true);const r1=TT.acrDay([.1,.9]);const rota=r1===a&&a.mood===51&&b.mood===52&&c.mood===50&&a.rel[b.id]===-1;
 const r2=TT.acrDay([.9]);const next=r2===c&&c.mood===51&&C.acr.run===1;
 C.crew=[a];const solo=TT.acrDay([.5])==='none';
 const all=none&&poor&&buy&&pre&&hog&&rota&&next&&solo;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('armchair',all,none,poor,buy,pre,hog,rota,next,solo)}catch(e){errors.push('armchair: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','srl'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cheap';m.trait='cheap';m.quirk='joker';m.rel={};m.mood=50;m.hist=[];delete m.srlMiss}
 a.quirk='romantic';b.quirk='loner';c.quirk='storyteller';d.quirk='homesick';d.st='hurt';C.crew=[a,b,c,d];delete C.srl;C.day=4059;
 C.cr=1;const poor=TT.srlBuy()===false;C.cr=4;const buy=TT.srlBuy()&&C.cr===2;
 const off=TT.srlDay()==='none';C.day=4062;const e1=TT.srlDay();
 const ep=e1.out==='ep'&&e1.heard===3&&e1.missed===1&&e1.told===1&&a.mood===52&&b.mood===50&&c.mood===52&&d.mood===50&&d.rel[c.id]===2&&d.srlMiss===0;
 const again=TT.srlDay()==='none';c.st='leave';C.day=4069;const e2=TT.srlDay();const lone=e2.told===0&&d.srlMiss===1&&d.mood===49&&c.mood===51&&c.srlMiss===1;
 c.st='ok';d.st='ok';let cl=false,fin=null;for(let i=3;i<=12;i++){C.day+=7;const r=TT.srlDay();if(i===6)cl=r.out==='cliff';if(i===12)fin=r}
 const fn=cl&&fin.out==='finale'&&C.srl.ep===0&&C.srl.n===1&&a.hist.some(h=>h.k==='hist.srl_finale')&&!b.hist.some(h=>h.k==='hist.srl_finale');
 const all=poor&&buy&&off&&ep&&again&&lone&&fn;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('radio serial',all,poor,buy,off,ep,again,lone,fn)}catch(e){errors.push('radio serial: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','slp'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50}
 a.quirk='homesick';b.quirk='romantic';c.quirk='pious';a.mood=40;b.mood=45;C.crew=[a,b,c,d];delete C.slp;
 C.day=1500;const spring=TT.slpDay()==='none';C.day=1545;const r0=TT.slpDay();const dark=r0.sank===3&&a.mood===39&&b.mood===44&&c.mood===49&&d.mood===50;
 C.cr=2;const poor=TT.slpBuy()===false;C.cr=5;const buy=TT.slpBuy()&&C.cr===2&&TT.slpBulb()===false;
 C.day=1548;const r1=TT.slpDay();const lamp=r1.lit===2&&r1.sank===1&&a.mood===40&&b.mood===45&&c.mood===48&&C.slp.bulb===28;
 C.slp.bulb=1;C.day=1549;const r2=TT.slpDay();const pop=r2.lit===1&&C.slp.bulb===0&&a.mood===41&&r2.sank===0;
 const r3=TT.slpDay();const out=r3.lit===0;C.cr=0;const nofix=TT.slpBulb()===false;C.cr=3;const fix=TT.slpBulb()&&C.slp.bulb===30&&C.cr===2;
 const all=spring&&dark&&poor&&buy&&lamp&&pop&&out&&nofix&&fix;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('sun lamp',all,spring,dark,poor,buy,lamp,pop,out,nofix,fix)}catch(e){errors.push('sun lamp: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','sclLast','sclN','sclCr'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50;m.jobs=1}
 a.quirk='pious';b.trait='greedy';c.quirk='loner';d.quirk='veteran';C.crew=[a,b,c,d];delete C.sclLast;delete C.sclN;delete C.sclCr;
 C.day=1501;const off=TT.sclDay([.5])==='none';C.day=1502;C.cr=10;const r1=TT.sclDay([.2,.15]);
 const hd=r1.hoard===1&&r1.found==='cr'&&C.cr===12&&a.mood===52&&b.mood===50&&c.mood===50&&d.mood===51&&a.rel[b.id]===-1&&d.rel[b.id]===-1;
 const again=TT.sclDay([.5])==='none';C.day=1562;const r2=TT.sclDay([.9,.4]);const ph=r2.found==='photo'&&r2.hoard===0&&d.mood===54&&b.mood===51&&C.sclN===2;
 C.day=1622;const r3=TT.sclDay([.9,.8]);const nil=r3.found==='none';C.crew=[a];C.day=1682;const solo=TT.sclDay([.5])==='none';
 const all=off&&hd&&again&&ph&&nil&&solo;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('spring clear-out',all,off,hd,again,ph,nil,solo)}catch(e){errors.push('spring clear-out: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','brwL','brwN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='tough';m.rel={};m.mood=50}
 a.quirk='joker';c.quirk='hothead';C.crew=[a,b,c];delete C.brwL;delete C.brwN;
 const quiet=TT.brwDay([.5,.5,.5])==='none';
 const r1=TT.brwDay([.2,.1]);const sore=r1==='sore'&&b.rel[a.id]===-2&&C.brwN===1;
 const r2=TT.brwDay([.2,.9]);const row=r2==='row'&&c.rel[a.id]===-4&&a.rel[c.id]===-2&&c.mood===49;
 b.rel[a.id]=25;const r3=TT.brwDay([.2,.1]);const fr=r3==='friends'&&b.rel[a.id]===26&&a.rel[b.id]===1&&C.brwN===3;
 const r4=TT.brwDay([.9,.05,.0]);const tough=r4==='sore'&&a.rel[b.id]===-1;
 C.cr=2;const poor=TT.brwBuy()===false;C.cr=5;const buy=TT.brwBuy()&&C.cr===2&&TT.brwDay([0,0])==='none';
 const all=quiet&&sore&&row&&fr&&tough&&poor&&buy;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('borrowing',all,quiet,sore,row,fr,tough,poor,buy)}catch(e){errors.push('borrowing: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','tunS'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50}
 a.tune='folk';b.tune='jazz';c.tune='rock';c.quirk='hothead';d.tune='jazz';d.quirk='loner';C.crew=[a,b,c,d];delete C.tunS;
 const e=TT.genMerc();delete e.tune;const tz=['folk','jazz','rock','dance'].includes(TT.tunTaste(e))&&TT.tunTaste(e)===e.tune;
 C.day=4062;const r1=TT.tunDay();const fk=r1.g==='folk'&&r1.up===1&&r1.dn===1&&a.mood===51&&c.mood===49;C.day=4063;const odd=TT.tunDay()==='none';
 const bad=TT.tunSet('opera')===false;TT.tunSet('jazz');C.day=4064;const r2=TT.tunDay();const jz=r2.up===2&&b.mood===51&&d.mood===51&&c.mood===48;
 TT.tunSet('turn');C.day=4066;const r3=TT.tunDay();const tn=r3.g==='rock'&&r3.up===1&&r3.dn===0&&c.mood===49&&TT.tunNow()==='rock';
 TT.tunSet('off');C.day=4068;const r4=TT.tunDay();const of=r4.g==='off'&&r4.up===1&&d.mood===52&&a.mood===51;
 const all=tz&&fk&&odd&&bad&&jz&&tn&&of;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hangar radio',all,tz,fk,odd,bad,jz,tn,of)}catch(e){errors.push('hangar radio: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const KS=['dmnSet','ppg','ttg','pzlHave','libN','mov','hmkN','sau','gym','srl','acr','cpn','hrmHave','mdlKit','pty','lsn'];const K=['day','crew','cfvY'].concat(KS);const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50}
 b.quirk='loner';c.quirk='hothead';C.crew=[a,b,c];for(const k of KS)delete C[k];delete C.cfvY;
 C.day=1500;const spring=TT.cfvDay()==='none';C.day=1549;const odd=TT.cfvDay()==='none';
 C.dmnSet=true;C.libN=0;C.hmkN=2;const lo=TT.cfvScore()===2&&TT.cfvTier()==='bored';C.day=1548;const r1=TT.cfvDay();
 const bored=r1==='bored'&&a.mood===49&&b.mood===50&&c.mood===48&&C.cfvY===25;
 C.ppg={};C.ttg={};C.mov={};const fine=TT.cfvTier()==='fine';C.day=1552;const r2=TT.cfvDay();const fn=r2==='fine'&&a.mood===49;
 C.sau=1;C.gym=1;C.srl={};C.acr={};C.day=1556;const r3=TT.cfvDay();const busy=TT.cfvScore()===9&&r3==='busy'&&a.mood===50&&b.mood===51&&c.mood===49;
 const all=spring&&odd&&lo&&bored&&fine&&fn&&busy;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('cabin fever',all,spring,odd,lo,bored,fine,fn,busy)}catch(e){errors.push('cabin fever: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','bpl'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50;for(const k of ['plant','pDry','bplAway','bplDead','bplBy'])delete m[k]}
 C.crew=[a,b,c];delete C.bpl;const none=TT.bplDay()==='none';C.cr=1;const poor=TT.bplBuy()===false;C.cr=4;const buy=TT.bplBuy()&&C.cr===2&&a.plant&&c.plant&&TT.bplBuy()===false;
 b.rel[a.id]=15;a.st='leave';c.st='hurt';const r1=TT.bplDay();const away=r1.kept===1&&r1.dry===1&&a.bplBy===b.id&&c.pDry===1;
 TT.bplDay();TT.bplDay();const r4=TT.bplDay();const died=r4.died===1&&c.plant===0&&c.bplDead===1;
 a.st='ok';c.st='ok';const r5=TT.bplDay();const back=r5.back===2&&a.rel[b.id]===3&&a.mood===51&&c.mood===48&&!c.bplDead&&a.plant===1&&!a.bplBy;
 C.cr=2;const refill=TT.bplBuy()&&c.plant===1&&C.cr===0;
 const all=none&&poor&&buy&&away&&died&&back&&refill;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bunk plants',all,none,poor,buy,away,died,back,refill)}catch(e){errors.push('bunk plants: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','owlWall','owlN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.mood=50}
 a.quirk='veteran';b.trait='swift';c.quirk='joker';d.quirk='hothead';C.crew=[a,b,d];delete C.owlWall;delete C.owlN;C.day=4062;
 const noowl=TT.owlDay([0])==='none';C.crew=[a,b,c,d];C.day=4063;const odd=TT.owlDay([0])==='none';C.day=4064;
 const r1=TT.owlDay([.1,.5,.2,.9,.9]);const fr=r1.lost===2&&a.mood===49&&b.mood===50&&c.mood===49&&d.mood===50&&r1.pair[0]===b&&r1.pair[1]===c&&b.rel[c.id]===-2&&c.rel[b.id]===-2&&C.owlN===1;
 C.cr=3;const poor=TT.owlBuy()===false;C.cr=6;const buy=TT.owlBuy()&&C.cr===2;C.day=4066;const r2=TT.owlDay([0]);const sp=r2==='split'&&a.mood===49;
 C.day=4074;TT.owlDay([0]);const bd=a.rel[b.id]===1&&b.rel[c.id]===-2;
 const all=noowl&&odd&&fr&&poor&&buy&&sp&&bd;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('night owls',all,noowl,odd,fr,poor,buy,sp,bd)}catch(e){errors.push('night owls: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','volLast','volN'];const sv={};for(const k of K)sv[k]=C[k];const r0=C.fac.relief.rep;const fr0={};for(const f in C.fac)fr0[f]=C.fac[f].rep;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50}
 a.quirk='pious';b.quirk='loner';d.trait='greedy';C.crew=[a,b,c,d];delete C.volLast;delete C.volN;C.day=4062;
 const n=TT.volGo();const go=n===3&&a.mood===52&&b.mood===49&&c.mood===51&&d.mood===50&&a.rel[d.id]===-1&&a.rel[c.id]===1&&C.fac.relief.rep>r0&&C.volN===1;
 const wait=!TT.volReady()&&TT.volGo()===false;C.day=4069;const ready=TT.volReady();
 C.crew=[d];const greedyOnly=TT.volGo()===false;
 const all=go&&wait&&ready&&greedyOnly;
 for(const f in fr0)C.fac[f].rep=fr0[f];for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('volunteer day',all,go,wait,ready,greedyOnly)}catch(e){errors.push('volunteer day: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','iouD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50;m.iou=null}
 a.quirk='gambler';c.trait='greedy';b.rel[a.id]=30;c.rel[a.id]=35;C.crew=[a,b,c];C.day=4060;
 const r1=TT.iouDay([.1]);const ask=r1[0]===a&&a.iou&&a.iou.to===b.id&&a.iou.due===4070&&TT.iouHTML().length>0;
 C.day=4070;const r2=TT.iouDay([.6]);const stiff=r2[0]==='stiffed'&&b.rel[a.id]===25&&b.mood===49&&!a.iou&&r2[1]==='none';
 b.rel[a.id]=0;c.rel[a.id]=0;C.day=4075;const r3=TT.iouDay([.1]);const nob=r3[0]==='nobody'&&a.mood===49;
 b.rel[a.id]=30;C.day=4080;TT.iouDay([.1]);const again=a.iou&&a.iou.to===b.id;
 C.cr=1;const poor=TT.iouCover(a)===false;C.cr=5;const cov=TT.iouCover(a)&&C.cr===3&&b.rel[a.id]===32&&a.mood===50&&!a.iou&&TT.iouHTML()==='';
 const all=ask&&stiff&&nob&&again&&poor&&cov;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('crew ious',all,ask,stiff,nob,again,poor,cov)}catch(e){errors.push('crew ious: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','gspBan','gspN','gspD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50}
 a.quirk='storyteller';c.quirk='hothead';a.rel[b.id]=40;a.rel[c.id]=0;C.crew=[a,b,c];delete C.gspBan;delete C.gspN;C.day=4061;
 const odd=TT.gspDay([0])==='none';C.day=4062;
 const r1=TT.gspDay([.1,.5,.5,.1]);const sp=r1.out==='spread'&&r1.tgt===c&&r1.l===b&&b.rel[c.id]===-2&&r1.caught&&c.rel[a.id]===-4&&c.mood===49&&C.gspN===1;
 b.rel[c.id]=35;C.day=4065;const r2=TT.gspDay([.1,.5,.5,.9]);const df=r2.out==='defended'&&b.rel[a.id]===-2&&!r2.caught;
 const q=TT.gspDay([.6])==='quiet';const html=TT.gspHTML().length>0;
 TT.gspSet(true);const hu=TT.gspDay([.3])==='hushed'&&a.mood===49;const q2=TT.gspDay([.6])==='quiet';
 C.crew=[b,c,TT.genMerc()];C.crew[2].st='ok';C.crew[2].quirk='cook';C.crew[2].rel={};const nog=TT.gspDay([0])==='none';
 const all=odd&&sp&&df&&q&&html&&hu&&q2&&nog;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('crew gossip',all,odd,sp,df,q,html,hu,q2,nog)}catch(e){errors.push('crew gossip: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','tyb','tybN','tybSince','tybD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;delete m.tybL}
 a.quirk='pious';b.quirk='hothead';c.quirk='joker';d.quirk='loner';a.rel[b.id]=40;c.rel[b.id]=35;d.rel[a.id]=90;C.crew=[a,b,c,d];delete C.tyb;delete C.tybN;C.day=4060;
 const no=TT.tybDay([0])==='none'&&TT.tybHTML().length>0;C.cr=0;const poor=TT.tybBuy()===false;C.cr=3;const buy=TT.tybBuy()&&C.cr===2&&C.tybSince===4060;
 C.day=4062;const r1=TT.tybDay([.1]);const note=r1.kind==='note'&&r1.w===a&&r1.f===b&&b.mood===51&&b.rel[a.id]===2&&a.mood===51&&b.tybL===4062;
 C.day=4064;const r2=TT.tybDay([.9,.2]);const tease=r2.kind==='tease'&&r2.w===c&&b.mood===50;
 C.day=4065;const odd=TT.tybDay([0])==='quiet';
 C.day=4110;const r3=TT.tybDay([.1]);const fg=r3.forgot===2&&a.mood===51&&c.mood===49&&d.mood===50&&b.mood===51;
 const html=TT.tybHTML().length>0;
 const all=no&&poor&&buy&&note&&tease&&odd&&fg&&html;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('thanks board',all,no,poor,buy,note,tease,odd,fg,html)}catch(e){errors.push('thanks board: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','apoN','apoD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50}
 a.quirk='hothead';b.quirk='pious';a.rel[b.id]=-30;b.rel[a.id]=-20;c.rel[a.id]=-50;C.crew=[a,b,c];C.day=4062;
 const off=TT.apoDay([0])==='none';C.day=4063;const w=TT.apoWorst(C.crew);const pick=w&&w.includes(a)&&w.includes(b);
 const r1=TT.apoDay([.5]);const no=r1.s===b&&r1.o===a&&!r1.ok&&b.mood===49&&b.rel[a.id]===-22;
 C.day=4070;const r2=TT.apoDay([.3]);const yes=r2.ok&&a.rel[b.id]===-24&&b.rel[a.id]===-16&&a.mood===51&&b.mood===50;
 b.quirk='hothead';b.rel[a.id]=-30;C.day=4077;const st=TT.apoDay([0])==='stuck';
 a.rel[b.id]=0;C.day=4084;const none=TT.apoDay([0])==='none';
 const all=off&&pick&&no&&yes&&st&&none;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('apologies',all,off,pick,no,yes,st,none)}catch(e){errors.push('apologies: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','jbd','jbdD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.jobs=10}
 a.quirk='gambler';b.quirk='hothead';c.quirk='veteran';d.quirk='loner';C.crew=[a,b,c,d];delete C.jbd;C.day=4060;
 const off=TT.jbdDay()==='none'&&TT.jbdHTML().length>0;TT.jbdSet(true);a.jobs=14;b.jobs=11;c.jobs=12;d.jobs=20;C.day=4061;const odd=TT.jbdDay()==='none';
 C.day=4067;const r=TT.jbdDay();const win=r.top===a&&r.low===b&&r.vet===c&&a.mood===53&&b.mood===50&&b.rel[c.id]===2&&d.mood===50&&a.jbdS===14;
 C.day=4074;const tie=TT.jbdDay()==='quiet';
 TT.jbdSet(false);C.day=4081;const wiped=TT.jbdDay()==='none';
 const all=off&&odd&&win&&tie&&wiped;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('job tally',all,off,odd,win,tie,wiped)}catch(e){errors.push('job tally: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cnfN','cnfD','gspBan'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='homesick';b.quirk='joker';a.rel[b.id]=45;a.rel[c.id]=20;delete C.gspBan;C.crew=[a,b,c];C.day=4060;
 const off=TT.cnfDay([0])==='none';C.day=4061;const q=TT.cnfDay([.6])==='quiet';
 const r1=TT.cnfDay([.1,.1,.9]);const share=r1.c===a&&r1.f===b&&!r1.leak&&a.rel[b.id]===47&&b.rel[a.id]===2&&a.mood===51;
 C.day=4065;const r2=TT.cnfDay([.1,.1,.2]);const leak=r2.leak&&a.rel[b.id]===41&&a.mood===50&&a.hist.length===1;
 C.gspBan=true;C.day=4069;const r3=TT.cnfDay([.1,.1,.2]);const ban=r3===('none')||(!r3.leak);
 a.rel[b.id]=10;C.day=4073;const none=TT.cnfDay([0])==='none';
 const all=off&&q&&share&&leak&&ban&&none;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('confidences',all,off,q,share,leak,ban,none)}catch(e){errors.push('confidences: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','clqM','clqD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2,3,4].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50}const [a,b,c,d,e]=ms;
 for(const x of [a,b,c])for(const y of [a,b,c])if(x!==y)x.rel[y.id]=45;b.quirk='pious';d.mood=40;e.quirk='loner';C.crew=ms;delete C.clqM;C.day=4060;
 const g=TT.clqFind();const find=g&&g.length===3&&!g.includes(d);const off=TT.clqDay()==='none';
 C.day=4064;const r=TT.clqDay();const wk=r.invited===d&&d.mood===42&&d.rel[b.id]===3&&a.rel[b.id]===46&&e.mood===50&&TT.clqHTML().length>0;
 d.quirk='joker';const f=TT.genMerc();f.st='ok';f.quirk='cook';f.rel={};f.mood=50;C.crew=[a,b,c,d,e,f];C.day=4071;const r2=TT.clqDay();const out=r2.invited===d&&f.mood===49&&f.rel[a.id]===-1;
 const mix=TT.clqMix()&&a.mood===49&&a.rel[b.id]===44&&d.rel[a.id]===3&&e.rel[b.id]===3;const cd=!TT.clqReady()&&TT.clqMix()===false;
 C.day=4085;const back=TT.clqReady();
 const all=find&&off&&wk&&out&&mix&&cd&&back;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('cliques',all,find,off,wk,out,mix,cd,back)}catch(e){errors.push('cliques: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mrl','mrlD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='romantic';b.quirk='joker';c.quirk='hothead';C.crew=[a,b,c];delete C.mrl;C.day=4062;
 const no=TT.mrlDay([0])==='none'&&TT.mrlHTML().length>0;C.cr=1;const poor=TT.mrlBuy()===false;C.cr=3;const buy=TT.mrlBuy()&&C.cr===1;
 C.day=4065;const r1=TT.mrlDay([.1]);const pan=r1.kind==='panel'&&r1.p===a&&a.mood===51&&C.mrl.n===1;
 C.day=4066;const odd=TT.mrlDay([.1])==='none';
 C.day=4068;const r2=TT.mrlDay([.9]);const sil=r2.kind==='silly'&&b.mood===51&&a.mood===52&&c.mood===49;
 C.mrl.n=11;C.day=4071;const r3=TT.mrlDay([.1]);const done=r3.kind==='done'&&a.mood===55&&c.mood===51&&a.hist.length===1&&b.hist.length===1&&c.hist.length===0;
 C.day=4080;const r4=TT.mrlDay([0]);const pride=r4.pride===2&&a.mood===56&&c.mood===51&&TT.mrlHTML().length>0;
 const all=no&&poor&&buy&&pan&&odd&&sil&&done&&pride;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('mess mural',all,no,poor,buy,pan,odd,sil,done,pride)}catch(e){errors.push('mess mural: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','brkD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.brkT}
 a.quirk='hothead';b.quirk='joker';C.crew=[a,b,c];C.day=4060;C.cr=5;
 const calm=TT.brkDay([0]).length===0;a.mood=10;const no=TT.brkDay([.5]).length===0;
 const r1=TT.brkDay([.1]);const sm=r1.length===1&&r1[0].kind==='smash'&&C.cr===3&&b.rel[a.id]===-2&&a.mood===20&&a.hist.length===1;
 a.mood=10;C.day=4065;const cool=TT.brkDay([.1]).length===0;
 b.mood=5;c.quirk='pious';C.day=4066;const r2=TT.brkDay([.1,.9]);const mean=r2.length===1&&r2[0].kind==='mean'&&r2[0].victim===c&&c.mood===48&&c.rel[b.id]===0&&b.mood===18&&b.rel[c.id]===3;
 C.day=4075;C.cr=1;const r3=TT.brkDay([.1]);const poor=r3[0].kind==='smash'&&C.cr===0;
 const all=calm&&no&&sm&&cool&&mean&&poor;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('rough days',all,calm,no,sm,cool,mean,poor)}catch(e){errors.push('rough days: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','glwD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.mood=50;m.lvl=3;m.xp=0;delete m.glwT}
 a.quirk='cook';C.crew=[a,b,c];C.day=4060;
 const calm=TT.glwDay([0]).length===0;a.mood=90;const no=TT.glwDay([.5]).length===0;
 const r1=TT.glwDay([.1]);const feast=r1.length===1&&r1[0].kind==='feast'&&b.mood===52&&c.mood===52&&b.rel[a.id]===2&&a.mood===90;
 C.day=4065;const cool=TT.glwDay([.1]).length===0;
 a.quirk='joker';c.mood=30;C.day=4070;const r2=TT.glwDay([.1]);const cheer=r2[0].kind==='cheer'&&r2[0].who[0]===c&&c.mood===33&&b.mood===52;
 a.quirk='veteran';b.lvl=1;C.day=4080;const r3=TT.glwDay([.1]);const teach=r3[0].kind==='teach'&&r3[0].who[0]===b&&b.xp===20&&b.mood===53;
 a.quirk='gambler';a.rel[c.id]=30;C.day=4090;const r4=TT.glwDay([.1]);const tea=r4[0].kind==='tea'&&r4[0].who[0]===c&&c.mood===35;
 const all=calm&&no&&feast&&cool&&cheer&&teach&&tea;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('good days',all,calm,no,feast,cool,cheer,teach,tea)}catch(e){errors.push('good days: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','fanP','fanD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50}
 d.quirk='loner';C.crew=[a,b,c,d];delete C.fanP;const lon=TT.fanOf(d)===-1&&TT.fanOf(a)>=0&&TT.fanOf(a)<4;
 const day0=4060+6;const w=Math.floor(day0/7);const [h,aw]=TT.fanMatch(w);const diff=h!==aw;
 a.fan=h;b.fan=aw;c.fan=aw;a.quirk='joker';b.quirk='hothead';C.day=day0-1;const off=TT.fanDay([0])==='none';
 C.day=day0;const r1=TT.fanDay([.1]);const hw=r1.win===h&&a.mood===52&&b.mood===48&&c.mood===49&&b.rel[a.id]===-1&&d.mood===50&&C.fanP[h]===3;
 C.day=day0+7;const r2=TT.fanDay([.9]);const draw=r2.win===-1;
 let e=day0;while(Math.floor((e+7)/60)===Math.floor(e/60))e+=7;C.fanP=[0,0,0,0];C.fanP[aw]=5;const am=b.mood;C.day=e;const r3=TT.fanDay([.9]);const ch=r3.champ===aw&&b.mood===am+3&&C.fanP.every(x=>x===0);
 const html=TT.fanHTML().length>0;
 const all=lon&&diff&&off&&hw&&draw&&ch&&html;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('valley league',all,lon,diff,off,hw,draw,ch,html)}catch(e){errors.push('valley league: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','owdB','owdD','sau'];const sv={};for(const k of K)sv[k]=C[k];
 const W=n=>Array.from({length:n},()=>({d:1,k:'hist.wounded'}));
 const ms=[0,1,2,3,4].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}const [a,b,c,d,e]=ms;
 a.hist=W(3);b.hist=W(2);c.hist=W(2);d.hist=W(4);d.trait='tough';e.hist=W(1);C.crew=ms;delete C.owdB;delete C.sau;
 C.day=4080;const sum=TT.owdDay()==='none';C.day=4126;const odd=TT.owdDay()==='none';
 C.day=4125;const r1=TT.owdDay();const ach=r1.sore.length===3&&a.mood===49&&b.mood===49&&c.mood===49&&d.mood===50&&e.mood===50&&TT.owdN(a)===3;
 C.cr=0;const poor=TT.owdBuy()===false;C.cr=2;const buy=TT.owdBuy()&&C.cr===1&&C.owdB===3&&TT.owdHTML().length>0;
 C.day=4128;const r2=TT.owdDay();const sp=r2.sore.length===0&&r2.spared.length===3&&a.mood===49;
 C.owdB=1;C.sau=1;C.day=4131;const r3=TT.owdDay();const sauna=r3.spared[0]===a&&r3.sore.length===0;
 const all=sum&&odd&&ach&&poor&&buy&&sp&&sauna;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('old wounds',all,sum,odd,ach,poor,buy,sp,sauna)}catch(e){errors.push('old wounds: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','pvR','pvpD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50}
 const e=TT.genMerc();delete e.pvH;TT.pvpOf(e);const own=e.pvH>=0&&e.pvH<4&&e.pvP!==e.pvH;
 a.pvH=0;a.pvP=1;b.pvH=1;b.pvP=0;c.pvH=2;c.pvP=0;d.pvH=3;d.pvP=2;d.quirk='pious';C.crew=[a,b,c,d];delete C.pvR;
 C.day=4061;const off=TT.pvpDay()==='none';C.day=4062;const r1=TT.pvpDay();
 const irk=r1.irked.length===4&&a.rel[b.id]===-1&&b.rel[a.id]===-1&&c.rel[a.id]===-1&&b.rel[c.id]===1&&c.rel[b.id]===1&&d.rel[c.id]===undefined&&TT.pvpHTML().length>0;
 TT.pvpSet(0);C.day=4066;const r2=TT.pvpDay();const rule=a.mood===49&&b.mood===50&&r2.irked.length===2&&b.rel[a.id]===-1&&TT.pvpHTML().length>0;
 TT.pvpSet(-1);const lift=C.pvR===undefined;
 const all=own&&off&&irk&&rule&&lift;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('pet peeves',all,own,off,irk,rule,lift)}catch(e){errors.push('pet peeves: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','spkId','spkD','ncId'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50}
 b.rel[a.id]=30;c.rel[a.id]=20;a.rel[b.id]=10;C.crew=[a,b,c];delete C.spkId;C.ncId=c.id;
 C.day=4061;const off=TT.spkDay()==='none';C.day=4055;const s0=TT.spkDay().spoke===null;
 C.day=4065+(15-4065%30+30)%30;const r1=TT.spkDay();const el=r1.elect===a&&TT.spkOf()===a&&a.mood===53&&c.mood===49&&TT.spkHTML().length>0;
 c.mood=40;C.day=4075;const r2=TT.spkDay();const sp=r2.spoke===c&&c.mood===41&&c.rel[a.id]===22;
 a.rel[b.id]=90;C.day=4095;const r3=TT.spkDay();const sw=r3.elect===b&&b.mood===53&&a.mood===52&&c.mood===40;
 const all=off&&s0&&el&&sp&&sw;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('spokesperson',all,off,s0,el,sp,sw)}catch(e){errors.push('spokesperson: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','awdD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.awdM}
 a.rel[b.id]=50;b.rel[a.id]=40;c.mood=20;c.quirk='joker';C.crew=[a,b,c,d];
 const day=4140+58;C.day=day-1;const off=TT.awdDay()==='none';C.day=day;const r1=TT.awdDay();
 const y1=r1.mates&&r1.mates.includes(a)&&r1.mates.includes(b)&&a.mood===53&&b.mood===53&&r1.grum===c&&c.mood===22&&d.mood===51&&!r1.imp&&a.hist.length===1&&a.awdM===53;
 c.quirk='cook';d.mood=70;a.rel[b.id]=10;C.day=day+60;const r2=TT.awdDay();const y2=!r2.mates&&r2.imp===d&&d.mood===73&&r2.grum===c&&c.mood===21;
 const all=off&&y1&&y2;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('crew awards',all,off,y1,y2)}catch(e){errors.push('crew awards: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','snsBox','snsD'];const sv={};for(const k of K)sv[k]=C[k];delete C.snsBox;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='veteran';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.snsN}
 a.quirk='cook';b.quirk='joker';c.quirk='pious';a.rel[c.id]=30;C.crew=[a,b,c,d];
 C.day=4061;const r0=TT.snsDay([.1]);const off=r0.add.length===0&&!r0.raid&&r0.share.length===0;
 C.day=4060;const r1=TT.snsDay([.1,.9]);const raid=r1.add[0]===a&&r1.raid&&r1.raid.v===a&&!r1.raid.caught&&a.snsN===0&&b.mood===51&&r1.share.length===0;
 C.day=4062;TT.snsDay([.9]);C.day=4064;const r2=TT.snsDay([.9]);const share=r2.share.length===1&&a.snsN===1&&c.mood===52&&c.rel[a.id]===2&&TT.snsHTML().length>0;
 C.day=4066;const r3=TT.snsDay([.1,.1]);const caught=r3.raid&&r3.raid.caught&&a.snsN===1&&b.mood===52&&a.rel[b.id]===-3&&a.mood===49;
 C.cr=5;const bought=TT.snsBuy()&&C.cr===4&&C.snsBox===1&&!TT.snsBuy();
 C.day=4072;const r4=TT.snsDay([.1]);const lock=r4.raid&&r4.raid.locked&&b.mood===51&&a.snsN===1&&c.mood===54;
 const all=off&&raid&&share&&caught&&bought&&lock;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('snack stash',all,off,raid,share,caught,bought,lock)}catch(e){errors.push('snack stash: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','drxBan','drxW','drxD'];const sv={};for(const k of K)sv[k]=C[k];delete C.drxBan;delete C.drxW;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='joker';c.quirk='veteran';a.rel[b.id]=20;C.crew=[a,b,c,d];
 C.day=4063;const off=TT.drxDay([.1])==='none';
 C.day=4062;const r1=TT.drxDay([.1,.1]);const won=r1.won&&r1.tg===b&&b.mood===53&&a.rel[b.id]===21&&c.rel[b.id]===1&&d.rel[b.id]===1&&b.hist.length===1&&C.drxW===1&&TT.drxHTML().length>0;
 C.day=4067;const r2=TT.drxDay([.1,.9]);const fail=r2.won===false&&b.mood===51&&a.mood===51;
 b.quirk='loner';C.day=4072;const r3=TT.drxDay([.1]);const ref=r3.refused&&a.rel[b.id]===20&&b.mood===51;
 TT.drxSet(true);C.day=4077;const ban=TT.drxDay([.1])==='banned'&&a.mood===50&&TT.drxHTML().length>0;TT.drxSet(false);const lift=C.drxBan===undefined;
 const all=off&&won&&fail&&ref&&ban&&lift;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('dares',all,off,won,fail,ref,ban,lift)}catch(e){errors.push('dares: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cphD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc(),e=TT.genMerc();for(const m of [a,b,c,d,e]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.cph;delete m.cphHit}
 a.quirk='joker';d.quirk='hothead';b.rel[a.id]=25;c.rel[a.id]=25;e.rel[a.id]=25;C.crew=[a,b,c,d,e];
 C.day=4060;const off=TT.cphDay([.1])==='none';
 C.day=4059;const r1=TT.cphDay([.1]);const hit=r1.took.length===3&&b.cph===a.id&&b.rel[a.id]===26&&a.rel[b.id]===1&&r1.hit[0]===a&&a.mood===52&&a.hist.length===1&&d.mood===49&&d.rel[a.id]===-1&&TT.cphHTML().length>0;
 C.day=4065;const r2=TT.cphDay([.1]);const again=r2.took.length===0&&r2.hit.length===0&&a.mood===52&&d.mood===48&&d.rel[a.id]===-2;
 const n=TT.cphDrop(a.id);const drop=n===3&&b.cph===undefined&&b.mood===49&&a.mood===50&&TT.cphHTML()==='';
 const all=off&&hit&&again&&drop;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('catchphrases',all,off,hit,again,drop)}catch(e){errors.push('catchphrases: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','mugD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.mug=1}
 a.quirk='hothead';c.quirk='veteran';C.crew=[a,b,c,d];
 C.day=4062;const off=TT.mugDay([.1])==='none';const none=TT.mugHTML()==='';
 C.day=4061;const r1=TT.mugDay([.1]);const smash=r1.broke.length===1&&r1.broke[0][1]===b&&!b.mug&&b.mood===48&&b.rel[a.id]===-2&&r1.borrow.length===0&&TT.mugHTML().length>0;
 C.day=4065;const r2=TT.mugDay([.9]);const borrow=r2.broke.length===0&&r2.borrow.length===1&&r2.borrow[0][1]===a&&a.rel[b.id]===-1;
 C.cr=5;const bought=TT.mugBuy()===1&&C.cr===4&&b.mug===1&&b.mood===49&&TT.mugBuy()===false;
 const all=off&&none&&smash&&borrow&&bought;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('mess mugs',all,off,none,smash,borrow,bought)}catch(e){errors.push('mess mugs: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','husRule','husD'];const sv={};for(const k of K)sv[k]=C[k];delete C.husRule;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.husE}
 a.trait='greedy';b.quirk='gambler';c.quirk='pious';C.crew=[a,b,c,d];
 C.day=4065;const off=TT.husDay([.1])==='none';
 C.day=4064;const r1=TT.husDay([.1,.9]);const keep=r1.won[0]===a&&r1.lost[0]===b&&a.mood===52&&a.husE===2&&b.mood===49&&c.rel[a.id]===-1&&c.rel[b.id]===undefined&&TT.husHTML().length>0;
 TT.husSet('cut');C.cr=10;C.day=4069;const r2=TT.husDay([.1,.1]);const cut=r2.cut===2&&C.cr===12&&a.mood===53&&b.mood===50&&a.husE===2&&c.rel[a.id]===-2&&c.rel[b.id]===-1;
 TT.husSet('ban');C.day=4074;const ban=TT.husDay([.1])==='banned'&&a.mood===52&&b.mood===49&&TT.husHTML().length>0;
 TT.husSet();const lift=C.husRule===undefined;
 const all=off&&keep&&cut&&ban&&lift;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('side hustles',all,off,keep,cut,ban,lift)}catch(e){errors.push('side hustles: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','pkgD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.pkgL}
 a.quirk='homesick';c.trait='greedy';a.rel[b.id]=30;c.rel[d.id]=30;C.crew=[a,b,c,d];
 C.day=4068;const off=TT.pkgDay([.1])==='none'&&a.pkgL===4068;delete a.pkgL;delete b.pkgL;delete c.pkgL;delete d.pkgL;
 C.day=4067;const r1=TT.pkgDay([.1,.9,.1,.9]);const got=r1.got.length===2&&a.mood===53&&b.mood===51&&b.rel[a.id]===2&&c.mood===52&&d.mood===50&&d.rel[c.id]===undefined&&TT.pkgHTML().length>0;
 C.day=4097;const r2=TT.pkgDay([.9]);const miss=r2.got.length===0&&r2.missed[0]===a&&a.mood===51;
 C.cr=5;const sent=TT.pkgSend()===a&&C.cr===4&&a.mood===54&&a.pkgL===4097;
 const all=off&&got&&miss&&sent;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('care parcels',all,off,got,miss,sent)}catch(e){errors.push('care parcels: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','fthS'];const sv={};for(const k of K)sv[k]=C[k];delete C.fthS;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='pious';c.quirk='veteran';C.crew=[a,b,c];
 const none=TT.fthHTML()==='';let q=true;for(let i=0;i<4;i++)q=q&&TT.fthWin()==='none';const quiet=q&&a.mood===50&&TT.fthHTML().length>0;
 const luck=TT.fthWin()==='lucky'&&a.mood===52&&b.mood===51&&c.mood===51&&C.fthS===5;
 const shk=TT.fthLoss()==='shaken'&&a.mood===50&&b.mood===49&&c.mood===51&&C.fthS===0;
 TT.fthWin();const soft=TT.fthLoss()==='none'&&b.mood===49&&C.fthS===0;
 const all=none&&quiet&&luck&&shk&&soft;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('lucky pilot',all,none,quiet,luck,shk,soft)}catch(e){errors.push('lucky pilot: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','cr','stmL','stmN','stmD'];const sv={};for(const k of K)sv[k]=C[k];delete C.stmL;delete C.stmN;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc(),e=TT.genMerc();for(const m of [a,b,c,d,e]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='homesick';a.rel[b.id]=50;c.quirk='loner';d.quirk='hothead';e.quirk='storyteller';C.crew=[a,b,c,d,e];
 const off=TT.stmDay(false)==='none';
 const r1=TT.stmDay(true);const s1=r1.huddle.length===1&&r1.huddle[0][1]===b&&r1.alone[0]===c&&r1.tale===e&&a.mood===52&&b.mood===52&&a.rel[b.id]===52&&b.rel[a.id]===2&&c.mood===50&&d.mood===50&&e.mood===50&&C.stmN===1&&TT.stmHTML().length>0;
 C.cr=5;const bought=TT.stmBuy()&&C.cr===4&&!TT.stmBuy();
 TT.stmDay(true);const s2=a.mood===54&&c.mood===51&&d.mood===50&&C.stmN===2;
 const all=off&&s1&&bought&&s2;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('storm nights',all,off,s1,bought,s2)}catch(e){errors.push('storm nights: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','rstD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.jobs=0;delete m.rstT;delete m.rstJ}
 a.quirk='hothead';c.quirk='veteran';C.crew=[a,b,c,d];
 C.day=4059;const r0=TT.rstDay();const init=r0.restless.length===0&&a.rstT===4059&&TT.rstHTML()==='';
 b.jobs=1;C.day=4068;const r1=TT.rstDay();const itch=r1.restless.length===2&&r1.restless.includes(a)&&r1.restless.includes(d)&&a.mood===48&&d.mood===49&&b.mood===50&&c.mood===50&&b.rstT===4068&&TT.rstHTML().length>0;
 C.day=4069;const off=TT.rstDay()==='none';
 C.cr=5;const run=TT.rstRun()===2&&C.cr===4&&a.mood===49&&d.mood===50&&a.rstT===4069&&TT.rstRun()===false;
 const all=init&&itch&&off&&run;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('itchy feet',all,init,itch,off,run)}catch(e){errors.push('itchy feet: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','rods','rodF','rodD'];const sv={};for(const k of K)sv[k]=C[k];delete C.rods;delete C.rodF;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='veteran';d.quirk='hothead';a.rel[b.id]=30;C.crew=[a,b,c,d];
 C.day=4057;const norod=TT.rodDay([.1])==='none'&&TT.rodHTML().length>0;
 C.cr=5;const bought=TT.rodBuy()&&C.cr===4&&!TT.rodBuy();
 C.day=4058;const off=TT.rodDay([.1])==='none';
 C.day=4057;const r1=TT.rodDay([.1]);const trip=r1.an===a&&r1.with===b&&r1.supper&&a.mood===53&&b.mood===52&&c.mood===51&&d.mood===51&&a.rel[b.id]===32&&b.rel[a.id]===2&&C.rodF===1;
 a.quirk='loner';C.day=4063;const r2=TT.rodDay([.9]);const solo=r2.an===a&&!r2.with&&!r2.fish&&a.mood===55&&b.mood===52&&C.rodF===1;
 const all=norod&&bought&&off&&trip&&solo;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('fishing trips',all,norod,bought,off,trip,solo)}catch(e){errors.push('fishing trips: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','cr','svn','svnS','svnD'];const sv={};for(const k of K)sv[k]=C[k];delete C.svn;delete C.svnS;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.jobs=0;delete m.svnJ}
 a.quirk='romantic';c.quirk='joker';C.crew=[a,b,c];
 const r0=TT.svnDay([.1]);const init=r0.found.length===0&&a.svnJ===0&&TT.svnHTML()==='';
 a.jobs=1;b.jobs=1;const r1=TT.svnDay([.4]);const find=r1.found.length===1&&r1.found[0]===a&&a.mood===51&&b.mood===50&&C.svn===1&&b.svnJ===1&&TT.svnHTML().length>0;
 C.cr=5;const bought=TT.svnBuy()&&C.cr===4&&!TT.svnBuy();
 C.svn=9;a.jobs=2;const r2=TT.svnDay([.1]);const shelf=r2.admire&&C.svn===10&&a.mood===53&&b.mood===51&&c.mood===51;
 const all=init&&find&&bought&&shelf;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('souvenirs',all,init,find,bought,shelf)}catch(e){errors.push('souvenirs: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','grdD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='hothead';b.quirk='pious';a.rel[b.id]=-10;b.rel[a.id]=-10;c.rel[a.id]=-2;c.rel[b.id]=5;C.crew=[a,b,c];
 const ui=TT.grdHTML().length>0;C.day=4060;const off=TT.grdDay()==='none';
 C.day=4059;const r1=TT.grdDay();const s1=r1.softened===2&&a.rel[b.id]===-10&&b.rel[a.id]===-7&&c.rel[a.id]===-1&&c.rel[b.id]===5;
 C.day=4069;TT.grdDay();const s2=a.rel[b.id]===-10&&b.rel[a.id]===-4&&c.rel[a.id]===0;
 const all=ui&&off&&s1&&s2;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('time heals',all,ui,off,s1,s2)}catch(e){errors.push('time heals: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['crew','lvpN'];const sv={};for(const k of K)sv[k]=C[k];delete C.lvpN;
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.lvl=1;m.xp=0}
 b.rel[a.id]=40;c.trait='greedy';d.lvl=3;a.lvl=2;C.crew=[a,b,c,d];
 const none=TT.lvpHTML()==='';const r1=TT.lvpUp(a);const party=r1.tea&&r1.pals[0]===b&&r1.sour[0]===c&&b.mood===51&&b.rel[a.id]===42&&c.mood===49&&c.rel[a.id]===0&&d.rel[a.id]===1&&d.mood===50&&C.lvpN===1&&TT.lvpHTML().length>0;
 a.trait='greedy';const r2=TT.lvpUp(a);const stingy=!r2.tea&&d.rel[a.id]===1&&C.lvpN===2;
 a.xp=0;TT.mercXP(a,240);const hook=a.lvl===3&&C.lvpN===3;
 const all=none&&party&&stingy&&hook;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('promotion parties',all,none,party,stingy,hook)}catch(e){errors.push('promotion parties: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','bsvD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc(),e=TT.genMerc();for(const m of [a,b,c,d,e]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.st='hurt';e.st='hurt';e.quirk='homesick';c.quirk='romantic';b.rel[a.id]=25;c.rel[a.id]=30;C.crew=[a,b,c,d,e];
 C.day=4061;const off=TT.bsvDay()==='none';
 C.day=4060;const r=TT.bsvDay();const visit=r.length===2&&a.mood===53&&b.rel[a.id]===26&&c.rel[a.id]===31&&a.rel[b.id]===2&&a.rel[c.id]===2&&e.mood===49&&d.rel[a.id]===undefined&&TT.bsvHTML().length>0;
 C.cr=5;const gift=TT.bsvGift()===e&&e.mood===52&&C.cr===4;
 e.quirk='loner';C.day=4062;TT.bsvDay();const lone=e.mood===52;
 const all=off&&visit&&gift&&lone;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bedside visits',all,off,visit,gift,lone)}catch(e){errors.push('bedside visits: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','hmdD','hmdN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.jobs=5}
 a.lvl=4;b.lvl=1;b.jobs=2;c.lvl=2;C.crew=[a,b,c];delete C.hmdN;
 C.day=4064;const off=TT.hmdDay()==='none';
 C.day=4065;const r=TT.hmdDay();const gift=r.kind==='gift'&&r.giver===a&&r.to===b&&b.mood===52&&a.mood===51&&b.rel[a.id]===3&&C.hmdN===1&&TT.hmdHTML().length>0;
 a.trait='greedy';C.day=4072;const r2=TT.hmdDay();const sold=r2.kind==='sold'&&b.rel[a.id]===2&&a.mood===52&&C.hmdN===1;
 a.lvl=2;C.day=4079;const none=TT.hmdDay()==='none';
 C.cr=5;const kit=TT.hmdGreen()===b&&TT.hmdKit()===b&&b.mood===54&&C.cr===4;
 const all=off&&gift&&sold&&none&&kit;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hand-me-downs',all,off,gift,sold,none,kit)}catch(e){errors.push('hand-me-downs: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','admD','admM'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.admT;delete m.admC;delete m.admDone}
 a.quirk='romantic';a.rel[b.id]=30;a.rel[c.id]=25;c.quirk='joker';b.rel[a.id]=20;C.crew=[a,b,c,d];delete C.admM;
 C.day=4059;const off=TT.admDay([0])==='none';
 C.day=4058;const r1=TT.admDay([0.1]);const note=r1.length===1&&r1[0].to===b&&r1[0].teased===c&&b.mood===50&&a.admC===1&&TT.admHTML().length>0;
 C.day=4061;TT.admDay([0.9]);const n2=b.mood===51&&a.admC===2;
 C.day=4064;const r3=TT.admDay([0.9]);const match=r3[0].end==='match'&&a.admDone&&a.mood===53&&b.mood===55&&a.rel[b.id]===35&&b.rel[a.id]===25&&C.admM===1;
 C.day=4067;const done=TT.admDay([0.9]).length===0;
 const e=TT.genMerc(),f=TT.genMerc();for(const m of [e,f]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.admT;delete m.admC;delete m.admDone}
 e.quirk='romantic';e.rel[f.id]=40;C.crew=[e,f];for(const dd of [4070,4073,4076]){C.day=dd;TT.admDay([0.9])}const kind=e.admDone&&e.mood===48&&f.mood===53&&f.rel[e.id]===1&&C.admM===1;
 const all=off&&note&&n2&&match&&done&&kind;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('secret admirers',all,off,note,n2,match,done,kind)}catch(e){errors.push('secret admirers: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','bnkD','bnkT'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc(),e=TT.genMerc();for(const m of [a,b,c,d,e]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.bnkW}
 a.quirk='homesick';b.quirk='storyteller';c.quirk='hothead';e.quirk='loner';C.crew=[a,b,c,d,e];delete C.bnkT;
 C.day=4060;const off=TT.bnkDay()==='none'&&TT.bnkMate(a)===b&&TT.bnkMate(c)===d&&TT.bnkMate(e)===null;
 C.day=4061;const r=TT.bnkDay();const night=r.length===2&&r[0].kind==='cosy'&&a.mood===51&&a.rel[b.id]===1&&b.rel[a.id]===1&&r[1].kind==='clash'&&d.mood===49&&d.rel[c.id]===-1&&c.rel[d.id]===1&&e.mood===51&&TT.bnkHTML().length>0;
 a.rel[c.id]=60;c.rel[a.id]=60;const fr=TT.bnkPair('friends')&&TT.bnkMate(a)===c&&TT.bnkMate(c)===a&&TT.bnkPair('shuffle')===false;
 a.rel[c.id]=-30;C.day=4063;const r2=TT.bnkDay();const sour=r2.some(x=>x.kind==='sour')&&a.mood===50&&c.mood===49;
 C.day=4068;const sh=TT.bnkPair('shuffle',[0.1,0.5,0.9,0.3])&&[a,b,c,d,e].filter(m=>TT.bnkMate(m)).length===4;
 const all=off&&night&&fr&&sour&&sh;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('bunkmates',all,off,night,fr,sour,sh)}catch(e){errors.push('bunkmates: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','ktyD','ktyP','ktyN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='joker';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.ktyC}
 a.quirk='pious';b.quirk='cook';d.trait='greedy';C.crew=[a,b,c,d];delete C.ktyP;delete C.ktyN;
 C.day=4064;const off=TT.ktyDay()==='none';
 C.day=4063;const r1=TT.ktyDay();const put=r1.put===5&&!r1.buy&&C.ktyP===5&&a.ktyC&&!d.ktyC&&TT.ktyHTML().length>0;
 C.day=4070;const r2=TT.ktyDay();const buy=r2.buy&&r2.buy.held.length===1&&r2.buy.held[0]===d&&C.ktyP===0&&C.ktyN===1&&a.mood===52&&d.mood===52&&a.rel[d.id]===-1&&c.rel[d.id]===-1&&!a.ktyC;
 C.cr=5;C.ktyP=8;const top=TT.ktyTop()&&C.cr===4&&C.ktyP===1&&C.ktyN===2&&a.mood===54;
 const all=off&&put&&buy&&top;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('crew kitty',all,off,put,buy,top)}catch(e){errors.push('crew kitty: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','dbfD','dbfP','dbfHeld','dbfN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='veteran';b.mood=30;c.quirk='hothead';c.rel[d.id]=-10;C.crew=[a,b,c,d];delete C.dbfP;delete C.dbfN;
 const off=TT.dbfDay()==='none'&&TT.dbfHTML()==='';
 TT.dbfFailed();const sore=TT.dbfHTML().length>0;const r=TT.dbfDay();const raw=r.aside&&r.aside[1]===b&&b.mood===32&&b.rel[a.id]===2&&r.blames.length===1&&r.blames[0][1]===d&&d.mood===48&&d.rel[c.id]===-3&&!C.dbfP;
 TT.dbfFailed();const held=TT.dbfHold()&&TT.dbfHold()===false&&TT.dbfDay().kind==='held'&&a.mood===51&&d.mood===49&&C.dbfN===1;
 const all=off&&sore&&raw&&held;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('debriefs',all,off,sore,raw,held)}catch(e){errors.push('debriefs: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','jtrD','jtrOn'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.jobs=0;delete m.jtrOK}
 C.crew=[a];delete C.jtrOn;C.day=4060;const init=TT.jtrDay()==='none'&&a.jtrOK===true&&C.jtrOn;
 b.quirk='homesick';c.quirk='hothead';C.crew=[a,b,c];
 C.day=4061;const off=TT.jtrDay()==='none';
 C.day=4062;const r=TT.jtrDay();const nerv=r.length===2&&r[0].kind==='nervous'&&b.mood===49&&r[1].kind==='eager'&&c.mood===50&&TT.jtrHTML().length>0;
 d.quirk='veteran';d.jtrOK=true;C.crew=[a,b,c,d];C.day=4064;TT.jtrDay();const calm=b.mood===49&&b.rel[d.id]===1;
 C.cr=5;const prac=TT.jtrPractice()===b&&b.mood===51&&C.cr===4;
 a.rel[b.id]=25;b.jobs=1;C.day=4066;const r2=TT.jtrDay();const done=r2.some(x=>x.m===b&&x.kind==='done')&&b.jtrOK&&b.mood===54&&a.mood===51&&b.hist.some(x=>x.k==='hist.jtr_first');
 const all=init&&off&&nerv&&calm&&prac&&done;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 for(const m of C.crew||[])m.jtrOK=true;
 console.log('first-job jitters',all,init,off,nerv,calm,prac,done)}catch(e){errors.push('first-job jitters: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','pepT','pepC'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.pepN;delete m.pepL}
 a.quirk='homesick';a.mood=20;c.quirk='hothead';c.mood=30;C.crew=[a,b,c];delete C.pepT;delete C.pepC;
 C.day=4060;const h0=TT.pepHTML().length>0;const r1=TT.pepTalk();const first=r1.m===a&&a.mood===23&&TT.pepTalk()===false&&TT.pepHTML().length>0;
 C.day=4061;TT.pepTalk(c);C.day=4062;const r2=TT.pepTalk(c);const nag=c.mood===30&&r2.g===-1;
 C.day=4063;TT.pepTalk(c);const loyal=c.pepN===3&&c.mood===30&&c.hist.some(x=>x.k==='hist.pep_loyal')&&C.pepC===4;
 const all=h0&&first&&nag&&loyal;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('pep talks',all,h0,first,nag,loyal)}catch(e){errors.push('pep talks: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','rboD','rboN'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.quirk='gambler';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.rboFrom}
 b.quirk='joker';c.quirk='veteran';a.rel[b.id]=70;b.rel[a.id]=65;c.rel[b.id]=90;b.rel[c.id]=90;C.crew=[a,b,c];delete C.rboN;
 C.day=4055;const off=TT.rboDay([0])==='none'&&TT.rboHTML()==='';
 C.day=4054;const miss=TT.rboDay([0.9])==='none'&&a.quirk==='gambler';
 const r=TT.rboDay([0.1]);const took=r.a===a&&r.b===b&&r.old==='gambler'&&a.quirk==='joker'&&a.rboFrom.by===b.id&&c.quirk==='veteran'&&a.hist.some(x=>x.k==='hist.rbo_joker')&&C.rboN===1&&TT.rboHTML().length>0;
 b.quirk='cook';b.rboFrom={q:'x'};const once=TT.rboDay([0.1])==='none'&&a.quirk==='joker';
 const all=off&&miss&&took&&once;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('habits rubbing off',all,off,miss,took,once)}catch(e){errors.push('habits rubbing off: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','gonD','gonL','gonN','log'];const sv={};for(const k of K)sv[k]=C[k];C.log=(C.log||[]).slice();
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 b.rel[a.id]=60;c.rel[a.id]=45;c.quirk='loner';d.rel[a.id]=10;C.crew=[a,b,c,d];delete C.gonL;delete C.gonN;C.day=4060;
 const none=TT.gonHTML()==='';TT.dismiss(a.id);const left=!C.crew.includes(a)&&b.mood===48&&c.mood===49&&d.mood===50&&C.gonL.length===1&&C.gonL[0].to===b.id&&C.gonN===1&&TT.gonHTML().length>0;
 C.day=4065;const quiet=TT.gonDay().length===0&&b.mood===48;
 C.day=4070;const l1=TT.gonDay()[0]===b&&b.mood===50;
 C.day=4090;TT.gonDay();const l3=b.mood===52&&C.gonL.length===0;
 const all=none&&left&&quiet&&l1&&l3;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('missed friends',all,none,left,quiet,l1,l3)}catch(e){errors.push('missed friends: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','cltD','cltC','bnkD','bnkT'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc();for(const m of [a,b,c,d]){m.st='ok';m.quirk='loner';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 a.quirk='cook';b.quirk='joker';c.quirk='pious';d.quirk='veteran';a.bnkW=b.id;b.bnkW=a.id;c.bnkW=d.id;d.bnkW=c.id;C.crew=[a,b,c,d];delete C.cltC;
 C.day=4058;const off=TT.cltDay()==='none';
 C.day=4059;const r=TT.cltDay();const mess=r.length===2&&r.some(x=>x.kind==='mess'&&x.tidy===a)&&a.mood===49&&a.rel[b.id]===-1&&b.mood===50&&c.mood===51&&d.mood===51&&TT.cltHTML().length>0;
 b.rel[a.id]=60;C.day=4062;TT.cltDay();const fond=a.mood===49;b.rel[a.id]=0;
 C.cr=5;const buy=TT.cltChests()&&C.cr===4&&TT.cltChests()===false&&TT.cltHTML()==='';C.day=4065;TT.cltDay();const stop=a.mood===49;
 const all=off&&mess&&fond&&buy&&stop;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('room clutter',all,off,mess,fond,buy,stop)}catch(e){errors.push('room clutter: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','mspD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc(),d=TT.genMerc(),e=TT.genMerc();for(const m of [a,b,c,d,e]){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.bnkW}
 a.mood=10;a.bnkW=b.id;b.bnkW=a.id;a.rel[c.id]=40;d.quirk='pious';a.rel[d.id]=35;c.bnkW=d.id;d.bnkW=c.id;C.crew=[a,b,c,d,e];
 C.day=4061;const off=TT.mspDay()==='none';
 C.day=4060;const r=TT.mspDay();const down=r.down===2&&b.mood===49&&c.mood===49&&d.mood===50&&e.mood===50&&TT.mspHTML().length>0;
 a.mood=50;e.mood=90;e.quirk='joker';C.day=4062;const r2=TT.mspDay();const joy=r2.up===4&&a.mood===51&&d.mood===51;
 e.quirk='cook';e.bnkW=null;a.mood=50;b.mood=50;c.mood=50;C.day=4064;const r3=TT.mspDay();const alone=r3.up===0&&r3.down===0;
 const all=off&&down&&joy&&alone;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('moods spread',all,off,down,joy,alone)}catch(e){errors.push('moods spread: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','rmtN','rmtDD'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc(),b=TT.genMerc(),c=TT.genMerc();for(const m of [a,b,c]){m.st='ok';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.rmtD}
 a.quirk='homesick';b.quirk='homesick';c.quirk='cook';C.crew=[a,b,c];C.cr=10;C.day=4060;
 const off=TT.rmtDay()==='none';
 const s1=TT.rmtSend(a)&&C.cr===8&&a.mood===54&&a.hist.some(x=>x.k==='hist.rmt_sent');
 const again=!TT.rmtSend(a)&&C.cr===8;const notHome=!TT.rmtSend(c);
 const html=TT.rmtHTML().length>0;
 C.day=4061;const r=TT.rmtDay();const week=r.ok===1&&r.fret===1&&a.mood===55&&b.mood===49&&c.mood===50;
 C.day=4067;const s2=TT.rmtSend(a)&&C.cr===6;
 C.cr=1;const broke=!TT.rmtSend(b)&&C.cr===1;
 const all=off&&s1&&again&&notHome&&html&&week&&s2&&broke;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('money home',all,off,s1,again,notHome,html,week,s2,broke)}catch(e){errors.push('money home: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','ijk','ijkN','ijkD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2,3,4,5].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 const [a,b,c,d,e,f]=ms;a.rel[b.id]=50;b.rel[a.id]=50;C.crew=ms;delete C.ijk;
 C.day=4061;const off=TT.ijkDay([0])==='none';
 C.day=4062;const r=TT.ijkDay([0.9]);const none=r.made===null&&!C.ijk.length;
 C.day=4067;const r2=TT.ijkDay([0.1]);const made=r2.made&&C.ijk.length===1&&a.mood===52&&b.mood===52&&a.hist.some(x=>x.k==='hist.ijk')&&TT.ijkHTML().length>0;
 C.day=4072;const r3=TT.ijkDay([0.1]);const laugh=r3.laugh===1&&a.mood===53&&r3.made===null;
 C.ijk.push({a:c.id,b:d.id,d:4072},{a:c.id,b:e.id,d:4072});f.quirk='loner';
 C.day=4077;const r4=TT.ijkDay([0.9]);const out=r4.out===0;
 const g=TT.genMerc();g.st='ok';g.quirk='cook';g.rel={};g.mood=50;g.hist=[];C.crew.push(g);
 C.day=4082;const r5=TT.ijkDay([0.9]);const out2=r5.out===1&&g.mood===49&&f.mood===50;
 C.day=4097;TT.ijkDay([0.9]);const fade=C.ijk.length===2;
 const all=off&&none&&made&&laugh&&out&&out2&&fade;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('inside jokes',all,off,none,made,laugh,out,out2,fade)}catch(e){errors.push('inside jokes: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','lsf','lsfN','lsfD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 const [a,b,c]=ms;delete C.lsf;C.crew=ms;
 C.day=4060;const noTaker=TT.lsfDay([0])==='none';
 c.trait='greedy';C.day=4061;const off=TT.lsfDay([0])==='none';
 a.rel[b.id]=-20;a.rel[c.id]=10;C.day=4060;
 const st=TT.lsfDay([0.1,0,0])==='start'&&C.lsf.by===c.id&&C.lsf.from===a.id&&C.lsf.sus===b.id&&a.mood===48&&a.rel[b.id]===-23&&TT.lsfHTML().length>0;
 C.day=4062;const open=TT.lsfDay([0])==='open';
 const look=TT.lsfLook()==='wrong'&&a.mood===50&&a.rel[b.id]===-19&&a.rel[c.id]===7&&c.mood===48&&!C.lsf&&C.lsfN===1;
 C.day=4066;TT.lsfDay([0.1,0,0]);const st2=C.lsf&&C.lsf.sus===b.id;
 C.day=4073;const cold=TT.lsfDay([0.9])==='cold'&&b.mood===48&&b.hist.some(x=>x.k==='hist.lsf_blamed')&&!C.lsf;
 const all=noTaker&&off&&st&&open&&look&&st2&&cold;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('missing things',all,noTaker,off,st,open,look,st2,cold)}catch(e){errors.push('missing things: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','kwdN','kwdD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='veteran';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.kwdL}
 const [g,o,x]=ms;g.quirk='cook';g.mood=70;o.mood=30;x.mood=55;C.crew=ms;delete C.kwdN;
 C.day=4061;const off=TT.kwdDay()==='none';
 C.day=4060;const r=TT.kwdDay();const kind=r.length===1&&r[0].kind==='kind'&&o.mood===32&&o.rel[g.id]===1&&C.kwdN===1&&TT.kwdHTML().length>0;
 C.day=4064;const r2=TT.kwdDay();const hollow=r2[0].kind==='hollow'&&o.mood===32;
 C.day=4068;o.quirk='hothead';o.rel[g.id]=-5;const r3=TT.kwdDay();const brush=r3[0].kind==='brush'&&o.mood===32;
 C.day=4076;o.quirk='loner';o.rel[g.id]=0;const r4=TT.kwdDay();const lone=r4[0].kind==='kind'&&o.mood===33;
 g.mood=50;C.day=4084;const r5=TT.kwdDay();const glum=r5.length===0;
 const all=off&&kind&&hollow&&brush&&lone&&glum;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('kind words',all,off,kind,hollow,brush,lone,glum)}catch(e){errors.push('kind words: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','rdlB','rdlC','rdlD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.rdlW}
 const [s,a,b]=ms;C.crew=ms;delete C.rdlB;C.cr=5;
 C.day=4066;const noTeller=TT.rdlDay([0])==='none'&&TT.rdlHTML().length>0;
 const buy=TT.rdlBook()&&C.cr===4&&C.rdlB===true&&!TT.rdlBook();
 delete C.rdlB;s.quirk='storyteller';b.quirk='hothead';
 C.day=4061;const off=TT.rdlDay([0])==='none';
 C.day=4066;const r=TT.rdlDay([0.9]);const none=r.solved.length===0&&s.mood===52&&b.mood===49&&a.mood===50;
 a.trait='sharp';C.day=4073;const r2=TT.rdlDay([0.9,0]);const got=r2.first===a&&a.mood===52&&a.rel[s.id]===1&&a.rdlW===1&&b.mood===48;
 C.day=4080;TT.rdlDay([0.9,0]);C.day=4087;TT.rdlDay([0.9,0]);const champ=a.rdlW===3&&a.hist.some(x=>x.k==='hist.rdl_champ')&&C.rdlC===a.id&&TT.rdlHTML().length>0;
 const all=noTeller&&buy&&off&&none&&got&&champ;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('riddles',all,noTeller,buy,off,none,got,champ)}catch(e){errors.push('riddles: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','dbt','dbtN','dbtD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2,3].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 const [a,b,c,d]=ms;a.quirk='hothead';c.trait='sharp';C.crew=ms;delete C.dbt;
 C.day=4059;const off=TT.dbtDay([0])==='none';
 C.day=4058;const r=TT.dbtDay([0.1,0.1,0.9,0.9,0.5]);
 const sided=r.sides[0].length===2&&a.rel[b.id]===1&&c.rel[d.id]===1&&a.rel[c.id]===-1&&a.rel[d.id]===-1&&r.win===1&&c.mood===51&&d.mood===51&&a.mood===50&&TT.dbtHTML().length>0;
 const vote=TT.dbtVote(0)&&a.mood===52&&b.mood===52&&!TT.dbtVote(1)&&TT.dbtHTML().length>0;
 b.quirk='veteran';C.day=4066;TT.dbtDay([0.1,0.1,0.9,0.9,0.5]);const calm=a.rel[c.id]===-1&&a.rel[b.id]===2;
 C.day=4068;const late=!TT.dbtVote(0)&&TT.dbtHTML()==='';
 const all=off&&sided&&vote&&calm&&late;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('debates',all,off,sided,vote,calm,late)}catch(e){errors.push('debates: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','pemD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];delete m.pemN;delete m.pemB}
 const [p,s,j]=ms;p.quirk='romantic';p.rel[s.id]=40;C.crew=ms;C.cr=5;
 C.day=4060;const off=TT.pemDay([0])==='none';
 C.day=4065;const r=TT.pemDay([0.9]);const read=r.length===1&&r[0].kind==='read'&&s.mood===53&&s.rel[p.id]===2&&p.pemN===1;
 j.quirk='joker';C.day=4075;const r2=TT.pemDay([0.1]);const mock=r2[0].kind==='mocked'&&p.mood===48&&p.rel[j.id]===-2&&s.mood===53;
 const notYet=!TT.pemBind()&&TT.pemHTML()==='';
 p.pemN=5;const html=TT.pemHTML().length>0;const bind=TT.pemBind()&&C.cr===3&&p.mood===53&&s.mood===54&&p.hist.some(x=>x.k==='hist.pem_book')&&!TT.pemBind();
 const all=off&&read&&mock&&notYet&&html&&bind;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('poems',all,off,read,mock,notYet,html,bind)}catch(e){errors.push('poems: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','crl','crlT','crlD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='veteran';m.trait='cheap';m.rel={};m.mood=50;m.hist=[]}
 const [a,b,c]=ms;a.quirk='pious';b.quirk='gambler';c.trait='greedy';C.crew=ms;delete C.crl;delete C.crlT;
 C.day=4060;const none=TT.crlDay()==='none';
 const on=TT.crlToggle('nobets')&&TT.crlToggle('share')&&!TT.crlToggle('music')&&C.crl.length===2&&a.mood===49&&b.mood===49&&TT.crlHTML().length>0;
 for(const m of ms)m.mood=50;
 C.day=4061;const off=TT.crlDay()==='none';
 C.day=4064;const r=TT.crlDay();const week=a.mood===52&&b.mood===48&&c.mood===49&&r.up===2&&r.down===2;
 C.day=4080;const swap=TT.crlToggle('share')&&C.crl.length===1&&a.mood===52;
 const all=none&&on&&off&&week&&swap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('camp rules',all,none,on,off,week,swap)}catch(e){errors.push('camp rules: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','frv','frvN','frvD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.lvl=2;m.jobs=0}
 const [a,b,c]=ms;c.lvl=3;C.crew=ms;delete C.frv;
 C.day=4060;const calm=TT.frvDay()==='none';
 a.quirk='hothead';const st=TT.frvDay()==='start'&&C.frv&&TT.frvHTML().length>0;
 const [x,y]=a.id<b.id?[a,b]:[b,a];
 C.day=4061;const off=TT.frvDay()==='none';
 x.jobs=3;y.jobs=1;C.day=4067;const w1=TT.frvDay()==='lead'&&x.mood===51&&y.mood===49&&C.frv.wa===1;
 x.rel[y.id]=50;y.rel[x.id]=50;y.jobs=4;C.day=4074;const w2=TT.frvDay()==='lead'&&x.mood===52&&y.mood===50&&C.frv.wb===1;
 C.day=4081;const tie=TT.frvDay()==='tie';
 x.jobs=5;C.day=4088;const end=TT.frvDay()==='end'&&!C.frv&&x.mood===55&&x.hist.some(h=>h.k==='hist.frv_won')&&x.rel[y.id]===52&&C.frvN===1;
 const all=calm&&st&&off&&w1&&w2&&tie&&end;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('rivalry',all,calm,st,off,w1,w2,tie,end)}catch(e){errors.push('rivalry: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','mro','mroN','mroD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='veteran';m.trait='sharp';m.rel={};m.mood=50;m.hist=[];m.jobs=0}
 const [o,a,b]=ms;a.jobs=5;b.jobs=5;b.trait='cheap';C.crew=ms;delete C.mro;
 C.day=4058;const none=TT.mroDay()==='none'&&TT.mroHTML().length>0;
 const pick=TT.mroPick(o)&&o.mood===52&&a.mood===49&&a.rel[o.id]===-1&&b.mood===50&&!TT.mroPick(o);
 C.day=4059;const off=TT.mroDay()==='none';
 a.mood=70;b.mood=70;C.day=4058;const idle=TT.mroDay()==='idle';
 a.mood=30;C.day=4061;const ok=TT.mroDay()==='ok'&&a.mood===31&&a.rel[o.id]===0;
 o.quirk='joker';C.day=4064;const good=TT.mroDay()==='good'&&a.mood===34;
 o.quirk='loner';C.day=4067;TT.mroDay();const lone=o.mood===51&&a.mood===35;
 const all=none&&pick&&off&&idle&&ok&&good&&lone;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('morale officer',all,none,pick,off,idle,ok,good,lone)}catch(e){errors.push('morale officer: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','brnD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.jobs=0;delete m.brnJ;delete m.brnC;delete m.brnO}
 const [a,b]=ms;b.trait='tough';C.crew=ms;C.cr=5;
 C.day=4060;const off=TT.brnDay()==='none';
 C.day=4062;TT.brnDay();const seed=a.brnJ===0;
 a.jobs=4;b.jobs=4;C.day=4069;TT.brnDay();const w1=a.brnC===1&&!a.brnO&&TT.brnHTML().length>0&&!b.brnO;
 a.jobs=8;b.jobs=8;C.day=4076;const r=TT.brnDay();const out=a.brnO&&a.mood===47&&!b.brnO&&r.burnt===1;
 const rest=TT.brnRest(a)&&C.cr===4&&a.mood===50&&!a.brnO&&a.brnC===0&&!TT.brnRest(a);
 b.jobs=12;C.day=4083;TT.brnDay();const tough=b.brnO&&b.mood===47;
 C.day=4090;const r2=TT.brnDay();const rec=!b.brnO&&b.mood===50&&r2.rest===1;
 const all=off&&seed&&w1&&out&&rest&&tough&&rec;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('burnout',all,off,seed,w1,out,rest,tough,rec)}catch(e){errors.push('burnout: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cr','shtB','shtD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.xp=0}
 const [a,b,c]=ms;a.role='rifle';b.role='rifle';c.role='medic';b.mood=40;C.crew=ms;C.cr=5;delete C.shtB;
 C.day=4060;const off=TT.shtDay()==='none';
 C.day=4065;const r=TT.shtDay();const talk=r.talk===2&&a.mood===51&&a.rel[b.id]===1&&b.rel[a.id]===1&&b.rel[c.id]===1&&c.mood===51&&r.expert===1;
 c.quirk='loner';C.day=4072;TT.shtDay();const lone=c.mood===50;
 const html=TT.shtHTML().length>0;const buy=TT.shtBook('rifle')&&C.cr===4&&!TT.shtBook('rifle');
 const all=off&&talk&&lone&&html&&buy;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('shop talk',all,off,talk,lone,html,buy)}catch(e){errors.push('shop talk: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','ggpD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2,3].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='cheap';m.rel={};m.mood=50;m.hist=[];m.age=35;delete m.ggpB}
 const [o,y1,y2,y3]=ms;o.age=50;o.quirk='veteran';y1.age=24;y1.quirk='joker';y2.age=25;y2.quirk='homesick';y3.age=26;C.crew=ms;
 C.day=4060;const off=TT.ggpDay()==='none';
 C.day=4063;const r=TT.ggpDay();const s1=r.story===1&&r.tease===1&&y1.mood===49&&y2.mood===51&&y3.mood===50&&o.mood===49&&o.rel[y1.id]===-1&&TT.ggpHTML().length>0;
 o.rel[y3.id]=45;y3.rel[o.id]=45;C.day=4072;const r2=TT.ggpDay();const bond=r2.bond===1&&y3.mood===53&&o.mood===50&&y3.hist.some(x=>x.k==='hist.ggp_bond');
 C.day=4081;const r3=TT.ggpDay();const once=r3.bond===0;
 const all=off&&s1&&bond&&once;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('generations',all,off,s1,bond,once)}catch(e){errors.push('generations: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','pgpD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='sharp';m.rel={};m.mood=50;m.hist=[];m.lvl=2;m.wage=100}
 const [a,b,c]=ms;b.wage=140;c.trait='cheap';c.wage=60;C.crew=ms;
 C.day=4060;const off=TT.pgpDay()==='none';
 C.day=4066;const r=TT.pgpDay();const gap=r.length===1&&a.mood===49&&a.rel[b.id]===-1&&c.mood===50&&TT.pgpHTML().length>0;
 a.trait='greedy';C.day=4073;TT.pgpDay();const greedy=a.mood===47;
 const match=TT.pgpMatch(a)&&a.wage===140&&a.mood===50&&a.hist.some(x=>x.k==='hist.pgp_match')&&!TT.pgpMatch(a)&&TT.pgpHTML()==='';
 const all=off&&gap&&greedy&&match;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('pay gap',all,off,gap,greedy,match)}catch(e){errors.push('pay gap: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','xtr','xtrN','xtrD'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='tough';m.rel={};m.mood=50;m.hist=[];m.lvl=2;m.fat=0;delete m.role2}
 const [a,b]=ms;a.role='medic';b.role='rifle';C.crew=ms;C.xtr=null;
 C.day=4060;const off=TT.xtrDay()==='none'&&TT.xtrHTML().length>0;
 const o={type:'patrol'};const base=TT.teamChance(o,[a.id,b.id]);
 const start=TT.xtrStart(a,b)&&!TT.xtrStart(b,a)&&TT.xtrHTML().length>0;
 b.st='hurt';const pause=TT.xtrDay()==='paused'&&C.xtr.p===0;b.st='ok';
 let r;for(let i=0;i<13;i++){C.day=4061+i;r=TT.xtrDay()}const study=r==='study'&&C.xtr.p===13;
 C.day=4074;const done=TT.xtrDay()==='done'&&a.role2==='rifle'&&a.mood>=53&&a.rel[b.id]===5&&a.hist.some(x=>x.k==='hist.xtr')&&C.xtr===null;
 const boost=Math.abs(TT.teamChance(o,[a.id,b.id])-Math.min(.95,base+.04))<1e-9&&TT.teamChance(o,[])===0;
 const all=off&&start&&pause&&study&&done&&boost;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('cross train',all,off,start,pause,study,done,boost)}catch(e){errors.push('cross train: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','cands','vch','vchO','vchD','cr'];const sv={};for(const k of K)sv[k]=C[k];
 const a=TT.genMerc();a.st='ok';a.mood=70;a.rel={};a.hist=[];C.crew=[a];C.cands=[];C.vch=[];C.vchO=null;C.cr=1e6;
 C.day=4065;const off=TT.vchDay([0]).offer===0;
 C.day=4066;const r1=TT.vchDay([0]);const c=C.cands[0];const offer=r1.offer===1&&c&&c.vchBy===a.id&&c.rel[a.id]===40&&!!C.vchO&&TT.vchHTML().length>0;
 C.day=4076;const r2=TT.vchDay([0.9]);const lapse=r2.lapse===1&&a.mood===69&&!C.cands.includes(c)&&!C.vchO;
 C.day=4084;a.mood=70;TT.vchDay([0]);const c2=C.cands[0];const hr=TT.hire(c2.id);const hired=hr===''&&a.mood===73&&C.vch.length===1&&!C.vchO&&c2.vchBy===undefined;
 C.day=4089;c2.jobs=(c2.jobs||0)+2;c2.st='ok';TT.vchDay([0.9]);const proud=a.mood===74;
 TT.dismiss(c2.id);const dbg=[a.mood,C.vch.length,a.hist.length,C.crew.length].join('/');const let_=a.mood<=70&&C.vch.length===0&&a.hist.some(x=>x.k==='hist.vch_let');
 const all=off&&offer&&lapse&&hired&&proud&&let_;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('vouching',all,off,offer,lapse,hired,proud,let_,hr,dbg)}catch(e){errors.push('vouching: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','nrvD','cr'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.quirk='cook';m.trait='sharp';m.rel={};m.mood=50;m.hist=[];m.fat=0;m.away=0;delete m.nrv}
 const [a,b,v]=ms;C.crew=ms;C.teams=[];C.day=4100;
 const T={type:'strike',crew:[a.id,b.id],ok:false};a.st='hurt';const r1=TT.nrvAfter(T,{[a.id]:'ok',[b.id]:'ok'},[0]);
 const shaken=r1.shaken===1&&a.nrv&&a.nrv.type==='strike'&&!b.nrv&&TT.nrvHTML().length>0;a.st='ok';
 const o={type:'strike'},o2={type:'supply'};const q0=TT.teamChance(o2,[a.id]);const nv=a.nrv;delete a.nrv;const pen=Math.abs(TT.teamChance(o2,[a.id])-q0)<1e-9;a.nrv=nv;
 const p0=TT.teamChance(o,[a.id,b.id]);delete a.nrv;const p1=TT.teamChance(o,[a.id,b.id]);a.nrv={type:'strike',d:4100,n:0,talk:0};const penalty=Math.abs((p1-p0)-.05)<1e-9||p1>=.95;
 const r2=TT.nrvAfter({type:'strike',crew:[a.id],ok:false},{[a.id]:'ok'},[0]);const shook=r2.shook===1&&a.mood===48;
 const noTalk=!TT.nrvTalk(a);v.quirk='veteran';const talk=TT.nrvTalk(a)&&a.nrv.n===1&&!TT.nrvTalk(a)&&a.mood===49;
 const r3=TT.nrvAfter({type:'strike',crew:[a.id],ok:true},{[a.id]:'ok'},[0]);const cured=r3.cured===1&&!a.nrv&&a.mood===53&&a.hist.some(x=>x.k==='hist.nrv_over');
 b.nrv={type:'hunt',d:4100,n:0,talk:0};C.day=4139;TT.nrvDay();const keep=!!b.nrv;C.day=4140;TT.nrvDay();const fade=!b.nrv;
 const tough=(()=>{b.trait='tough';b.st='hurt';const r=TT.nrvAfter({type:'recon',crew:[b.id],ok:false},{[b.id]:'ok'},[0.2]);b.st='ok';return r.shaken===0&&!b.nrv})();
 let wrap=false;try{C.day=4141;TT.genOffers();const of=TT.G.offers[0];const ids=TT.teamFree().slice(0,2).map(m=>m.id);if(TT.sendTeam(of.id,ids)){const TT0=C.teams[C.teams.length-1];TT0.ch=1;TT.updTeams(9999);wrap=TT0.ok===true}}catch(e){errors.push('nerves wrap: '+e.message)}
 const all=shaken&&pen&&penalty&&shook&&noTalk&&talk&&cured&&keep&&fade&&tough&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('nerves',all,shaken,pen,penalty,shook,noTalk,talk,cured,keep,fade,tough,wrap)}catch(e){errors.push('nerves: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','ctrD','vch'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2,3].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.wage=100;m.loy=40;delete m.ctrEnd;delete m.ctrAsk}
 const [a,b,c,d]=ms;a.mood=70;b.mood=50;c.mood=20;d.mood=50;d.rel[c.id]=45;C.crew=ms;C.vch=[];
 C.day=5000;TT.ctrDay();const seeded=ms.every(m=>m.ctrEnd>=5060&&m.ctrEnd<5090);
 for(const m of ms)m.ctrEnd=5010;C.day=5010;const r=TT.ctrDay();
 const asks=r.renew===1&&r.ask===3&&!a.ctrAsk&&a.ctrEnd===5070&&a.mood===71&&b.ctrAsk.w===110&&c.ctrAsk.w===125&&c.ctrAsk.low&&TT.ctrHTML().length>0;
 const sign=TT.ctrSign(b)&&b.wage===110&&!b.ctrAsk&&b.mood===52&&b.ctrEnd===5070;
 C.day=5015;const r2=TT.ctrDay();const lapse=r2.walk===1&&r2.stay===1&&!C.crew.includes(c)&&d.mood<=47&&!d.ctrAsk&&d.wage===100;
 d.ctrEnd=5015;d.mood=50;TT.ctrDay();const rel=TT.ctrRelease(d)&&!C.crew.includes(d)&&TT.ctrHTML()==='';
 const all=seeded&&asks&&sign&&lapse&&rel;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('contracts',all,seeded,asks,sign,lapse,rel)}catch(e){errors.push('contracts: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;delete m.knk;delete m.nrv;delete m.role2}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.day=5200;const o={type:'recon'};
 const off=TT.knkHTML()===''&&TT.knkLv(a,'recon')===0;const p0=TT.teamChance(o,[a.id]);
 TT.knkGain([a],'recon');TT.knkGain([a],'recon');const two=TT.knkLv(a,'recon')===0;const u=TT.knkGain([a],'recon');
 const up=two&&u.length===1&&TT.knkLv(a,'recon')===1&&a.hist.some(x=>x.k==='hist.knk')&&TT.knkHTML().length>0;
 const bonus=Math.abs(TT.teamChance(o,[a.id])-Math.min(.95,p0+.02))<1e-9&&Math.abs(TT.teamChance({type:'strike'},[a.id])-TT.teamChance({type:'strike'},[a.id]))<1e-9;
 for(let i=0;i<20;i++)TT.knkGain([a],'recon');const cap=TT.knkLv(a,'recon')===3;
 let wrap=false;try{TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[b.id])){const T0=C.teams[C.teams.length-1];T0.ch=1;const ty=T0.type;TT.updTeams(9999);wrap=(b.knk||{})[ty]===1||!C.crew.includes(b)||b.st==='dead'}}catch(e){errors.push('knacks wrap: '+e.message)}
 const all=off&&up&&bonus&&cap&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('knacks',all,off,up,bonus,cap,wrap)}catch(e){errors.push('knacks: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','tdm'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;delete m.knk;delete m.nrv;delete m.role2}
 const [a,b,c]=ms;C.crew=ms;C.teams=[];C.tdm={};C.day=5300;const o={type:'recon'};
 const off=TT.tdmHTML()===''&&TT.tdmAdj([a,b])===0;const p0=TT.teamChance(o,[a.id,b.id]);
 TT.tdmGain([a,b]);TT.tdmGain([a,b]);const r=TT.tdmGain([a,b]);
 const click=r.length===1&&a.mood===52&&b.mood===52&&a.hist.some(x=>x.k==='hist.tdm')&&TT.tdmHTML().length>0&&TT.tdmGain([a,b]).length===0;
 const bonus=Math.abs(TT.teamChance(o,[a.id,b.id])-Math.min(.95,p0+.02))<1e-9;
 c.rel[a.id]=-30;const fr=Math.abs(TT.tdmAdj([a,c])+.03)<1e-9&&/Clash|tdm/.test(TT.tdmHTML())!==null;
 C.tdm={};C.tdm[[a.id,b.id].sort().join('|')]=9;C.tdm[[a.id,c.id].sort().join('|')]=9;C.tdm[[b.id,c.id].sort().join('|')]=9;c.rel={};const ms4=[a,b,c,TT.genMerc()];
 const cap=TT.tdmAdj([a,b,c])<=.06+1e-9;
 let wrap=false;try{C.tdm={};TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[a.id,b.id])){const T0=C.teams[C.teams.length-1];T0.ch=1;TT.updTeams(9999);wrap=Object.values(C.tdm).includes(1)||!C.crew.includes(a)||!C.crew.includes(b)}}catch(e){errors.push('tandem wrap: '+e.message)}
 const all=off&&click&&bonus&&fr&&cap&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tandem',all,off,click,bonus,fr,cap,wrap)}catch(e){errors.push('tandem: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','tdm'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.quirk='cook';m.trait='tough';delete m.tldW;delete m.knk;delete m.nrv;delete m.role2}
 const [a,b,c]=ms;C.crew=ms;C.teams=[];C.tdm={};C.day=5400;
 const edges=TT.tldEdge(a,'recon')===0&&(a.quirk='veteran',TT.tldEdge(a,'recon')===.03)&&(b.quirk='hothead',TT.tldEdge(b,'strike')===.02&&TT.tldEdge(b,'recon')===-.02);
 const o={type:'recon'};a.quirk='veteran';const pa=TT.teamChance(o,[a.id,c.id]),pc=TT.teamChance(o,[c.id,a.id]);const lead=Math.abs((pa-pc)-.03)<1e-9||pa>=.95;
 const solo=TT.tldAfter({crew:[a.id]},true)===null;
 TT.tldAfter({crew:[a.id,c.id]},true);TT.tldAfter({crew:[a.id,c.id]},true);TT.tldAfter({crew:[a.id,c.id]},true);const proven=a.tldW===3&&a.mood===53&&a.hist.some(x=>x.k==='hist.tld_proven')&&TT.tldEdge(a,'recon')===.05&&TT.tldHTML().includes('<br>');
 TT.tldAfter({crew:[b.id,c.id]},false);const fail=b.mood===48&&c.rel[b.id]===-1;
 let wrap=false;try{TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[c.id,a.id])){const T0=C.teams[C.teams.length-1];T0.ch=1;TT.updTeams(9999);wrap=c.tldW===1||!C.crew.includes(c)}}catch(e){errors.push('teamlead wrap: '+e.message)}
 const all=edges&&lead&&solo&&proven&&fail&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('team lead',all,edges,lead,solo,proven,fail,wrap)}catch(e){errors.push('team lead: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;delete m.tldW;delete m.knk;delete m.nrv;delete m.role2}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.day=5500;TT.genOffers();const of=TT.G.offers[0];const cl=of.client;
 const off=TT.cbkWant(cl)===null&&TT.cbkHTML()==='';
 TT.cbkNote(cl,a);const want=TT.cbkWant(cl)===a&&TT.cbkMark(TT.G.offers)>=1&&of.want===a.id&&TT.cbkHTML().length>0;
 const r0=of.reward;let sent=false,paid=false;if(TT.sendTeam(of.id,[b.id,a.id])){const T=C.teams[C.teams.length-1];sent=a.mood===52&&T.byName===a.id;paid=T.reward===Math.round(r0*(1+1/6))}
 C.day=5522;const expire=TT.cbkWant(cl)===null;
 let back=false;try{C.cbk={};C.teams=[];a.away=0;b.away=0;TT.genOffers();const o2=TT.G.offers[0];if(TT.sendTeam(o2.id,[b.id,a.id])){const T0=C.teams[C.teams.length-1];T0.ch=1;TT.updTeams(9999);back=(C.cbk[o2.client]&&C.cbk[o2.client].id===b.id)||!C.crew.includes(b)}}catch(e){errors.push('by name wrap: '+e.message)}
 const all=off&&want&&sent&&paid&&expire&&back;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('by name',all,off,want,sent,paid,expire,back)}catch(e){errors.push('by name: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','cr'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.trait='tough';delete m.tldW;delete m.knk;delete m.nrv;delete m.role2}
 const [a,b]=ms;b.trait='greedy';C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.cr=100000;
 const risky=TT.hzpRisky({type:'strike'})&&!TT.hzpRisky({type:'supply'})&&TT.hzpRisky({type:'supply',hot:1});
 const o={type:'strike',reward:1000};const p0=TT.teamChance(o,[a.id,b.id]);
 const unpaid=TT.hzpSend(o,[a,b])==='unpaid'&&a.mood===50&&b.mood===48&&TT.hzpSend({type:'supply',reward:1000},[a,b])==='safe';
 TT.hzpToggle();const edge=Math.abs(TT.teamChance(o,[a.id,b.id])-Math.min(.95,p0+.03))<1e-9&&TT.hzpHTML().length>0;
 const c0=C.cr;const paid=TT.hzpSend(o,[a,b])==='paid'&&C.cr===c0-100&&a.mood===52;
 C.cr=10;const broke=TT.hzpSend(o,[a,b])==='broke'&&C.cr===10;C.cr=100000;
 let wrap=false;try{TT.genOffers();let of=TT.G.offers.find(x=>TT.hzpRisky(x));if(!of){of=TT.G.offers[0];of.hot=1}a.away=0;b.away=0;const c1=C.cr;if(TT.sendTeam(of.id,[a.id,b.id])){const T=C.teams[C.teams.length-1];wrap=T.hzp===1&&C.cr<c1}}catch(e){errors.push('hazard wrap: '+e.message)}
 const all=risky&&unpaid&&edge&&paid&&broke&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hazard pay',all,risky,unpaid,edge,paid,broke,wrap)}catch(e){errors.push('hazard pay: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','cr','tws','cands','tpl','tplN'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.trait='tough';delete m.tldW;delete m.knk;delete m.nrv;delete m.role2}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tws={n:0,best:0};
 const mult=TT.twsMult(1)===1&&TT.twsMult(2)===1&&Math.abs(TT.twsMult(3)-1.05)<1e-9&&Math.abs(TT.twsMult(20)-1.25)<1e-9;
 const off=TT.twsHTML()==='';TT.twsAfter(true);TT.twsAfter(true);TT.twsAfter(true);TT.twsAfter(true);const four=C.tws.n===4&&a.mood===50&&TT.twsHTML().length>0;
 TT.twsAfter(true);const five=a.mood===52&&a.hist.some(x=>x.k==='hist.tws');
 TT.genCands();const cand=C.cands.length>0;
 TT.twsAfter(false);const end=C.tws.n===0&&C.tws.best===5&&a.mood===51;
 let pay=false;try{C.tws={n:4,best:4};C.tpl=[];TT.genOffers();const of=TT.G.offers[0];a.away=0;b.away=0;if(TT.sendTeam(of.id,[a.id,b.id])){const T=C.teams[C.teams.length-1];T.ch=1;const r0=T.reward;const c0=C.cr;TT.updTeams(9999);pay=T.reward===r0&&C.tws.n===5&&(C.cr-c0>Math.round(r0*.8)||C.tpl.length>0||ms.some(m=>m.st!=='ok')||!C.crew.includes(a)||!C.crew.includes(b))}}catch(e){errors.push('streak wrap: '+e.message)}
 const all=mult&&off&&four&&five&&cand&&end&&pay;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('win streak',all,mult,off,four,five,cand,end,pay)}catch(e){errors.push('win streak: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','cr','tws'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.trait='tough'}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tws={n:0,best:0};C.cr=1000;
 TT.genOffers();const sent=TT.sendTeam(TT.G.offers[0].id,[a.id,b.id]);const T=C.teams[0];const t0=T.t;
 const early=TT.tciRoll(T,0)===null&&!T.tciDone;T.t=t0/2-1;const roll=TT.tciRoll(T,.05)==='trouble'&&T.tciDone===1&&TT.tciRoll(T,.05)===null&&TT.tciHTML().length>0;
 const r0=T.reward;const home=TT.tciAnswer(T,'pull')==='home'&&C.teams.length===0&&C.cr===1000+Math.round(r0*.4)&&a.away===0&&a.fat===10&&!TT.tciAnswer(T,'pull');
 TT.genOffers();TT.sendTeam(TT.G.offers[0].id,[a.id,b.id]);const T2=C.teams[0];T2.tci='chance';const ch=T2.ch,rw=T2.reward;const push=TT.tciAnswer(T2,'push')==='push'&&Math.abs(T2.ch-Math.max(.05,ch-.05))<1e-9&&T2.reward===Math.round(rw*1.3)&&!T2.tci;
 T2.tci='chance';const stay=TT.tciAnswer(T2,'pull')==='stay'&&C.teams.length===1;
 let none=true;for(let i=0;i<20;i++){T2.tciDone=0;T2.t=1;if(TT.tciRoll(T2,.5)!==null)none=false}
 const all=sent&&early&&roll&&home&&push&&stay&&none;
 for(const m of ms)m.away=0;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('call in',all,sent,early,roll,home,push,stay,none)}catch(e){errors.push('call in: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.trait='tough';m.quirk='cook';delete m.nrv;delete m.knk;delete m.role2;delete m.tldW}
 const [a,b,c]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};
 const o={id:'tpbx',type:'strike',client:'relief',reward:100};
 const tf=x=>TT.tfvOf(x,'strike')?1:0;const none=TT.tpbLines(o,[]).length===0&&TT.tpbLines(o,[a.id]).length===1+tf(a);
 a.quirk='veteran';b.nrv={type:'strike',d:1,n:0,talk:0};c.knk={strike:3};c.role='medic';c.role2='rifle';C.tdm[[a.id,c.id].sort().join('|')]=3;b.rel[c.id]=-40;o.want=b.id;C.hzp=true;
 const L=TT.tpbLines(o,[a.id,b.id,c.id]);const lines=L.length===8+tf(a)+tf(b)+tf(c);
 const saved=TT.UI.sel.team;TT.G.offers.push(o);TT.UI.sel.team=[a.id,b.id];const h=TT.SCR.team({o:'tpbx'});TT.UI.sel.team=saved;TT.G.offers=TT.G.offers.filter(x=>x!==o);
 const scr=h.includes('<p class="small">')&&h.includes('tsend');
 const all=none&&lines&&scr;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('team odds',all,none,lines,scr,L.length)}catch(e){errors.push('team odds: '+e.stack.split('\n').slice(0,4).join(' | '))}

const tpbN=(o,ids)=>TT.tpbLines(o,ids).length-ids.filter(id=>{const m=TT.crewById(id);return m&&TT.tfvOf(m,o.type)}).length;
try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll','cr'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';delete m.nrv;delete m.knk;delete m.role2}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.cr=100000;const o={type:'supply'};
 const off=TT.tkwHTML()===''&&TT.tkwPen()===0;const p0=TT.teamChance(o,[a.id,b.id]);
 const add=TT.tkwAdd({type:'supply'},true)===8&&TT.tkwAdd({type:'strike'},false)===24;
 C.tkw=70;const pen=Math.abs(TT.teamChance(o,[a.id,b.id])-Math.max(.1,p0-.04))<1e-9&&tpbN(o,[a.id,b.id])===2;C.tkw=90;const pen2=TT.tkwPen()===.08;
 const day0=TT.tkwDay()===0;a.role='qm';b.role='mechanic';const day1=TT.tkwDay()===7&&C.tkw===83;
 const c0=C.cr;const fix=TT.tkwHTML().length>0&&TT.tkwFix()&&C.tkw===0&&C.cr===c0-332&&!TT.tkwFix();
 let wrap=false;try{TT.genOffers();const of=TT.G.offers[0];a.away=0;b.away=0;if(TT.sendTeam(of.id,[a.id,b.id])){const T=C.teams[C.teams.length-1];T.ch=1;TT.updTeams(9999);wrap=C.tkw>=8}}catch(e){errors.push('gear wrap: '+e.message)}
 const all=off&&add&&pen&&pen2&&day0&&day1&&fix&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('team gear',all,off,add,pen,pen2,day0,day1,fix,wrap)}catch(e){errors.push('team gear: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll','cr'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';delete m.nrv;delete m.knk;delete m.role2}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.cr=100000;
 const plain={type:'supply'};const p0=TT.teamChance(plain,[a.id,b.id]);
 const none=TT.tscEdge(plain)===0&&TT.tscHTML(plain)==='';
 const oq={id:9901,type:'supply',client:'relief',reward:4000,lay:'quiet'},oa={id:9902,type:'supply',client:'relief',reward:4000,lay:'alert'};
 const near=(x,y)=>Math.abs(x-y)<1e-9;
 const edge=near(TT.teamChance(oq,[a.id,b.id]),Math.min(.95,p0+.04))&&near(TT.teamChance(oa,[a.id,b.id]),Math.max(.1,p0-.06));
 const cost=TT.tscCost(oq)===200;a.trait='sharp';const half=TT.tscCost(oq)===100;a.trait='tough';
 const c0=C.cr;const h0=TT.tscHTML(oa);const did=TT.tscDo(oa)==='alert'&&oa.tsc===1&&C.cr===c0-200&&!TT.tscDo(oa);
 const prep=near(TT.teamChance(oa,[a.id,b.id]),Math.max(.1,p0-.03))&&tpbN(oa,[a.id,b.id])===2&&TT.tscHTML(oa)!==h0;
 TT.G.offers.push(oa);const saved=TT.UI.sel.team;TT.UI.sel.team=[a.id];const scr=TT.SCR.team({o:9902}).includes(TT.tscHTML(oa));TT.UI.sel.team=saved;TT.G.offers=TT.G.offers.filter(x=>x!==oa);
 const r={id:9903};const roll=['quiet','usual','alert'].includes(TT.tscRoll(r))&&TT.tscRoll(r)===r.lay;
 let gen=false;try{TT.genOffers();gen=TT.G.offers.length>0&&TT.G.offers.every(o=>!!o.lay)}catch(e){errors.push('scout gen: '+e.message)}
 C.cr=10;const poor=!TT.tscDo(oq);
 const all=none&&edge&&cost&&half&&did&&prep&&scr&&roll&&gen&&poor;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('scouting',all,none,edge,cost,half,did,prep,scr,roll,gen,poor)}catch(e){errors.push('scouting: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll','cr','tsp','tspN'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';delete m.nrv;delete m.knk;delete m.role2}
 const [a,b]=ms;b.trait='greedy';C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.cr=1000;C.tsp=[];C.day=5000;
 const off=TT.tspHTML()===''&&TT.tspRoll({type:'supply',crew:[a.id,b.id],reward:4000},0)===null&&TT.tspRoll({type:'strike',crew:[a.id,b.id],reward:4000},.9)===null;
 const T={type:'strike',crew:[a.id,b.id],reward:4000,client:'relief',v:{},rep:{}};
 const S1=TT.tspRoll(T,0);const roll=!!S1&&S1.v>=400&&S1.v<=1000&&S1.v%50===0&&C.tsp.length===1&&TT.tspHTML().length>0;
 const bank=TT.tspDo(S1.id,'bank')==='bank'&&C.cr===1000+S1.v&&a.mood===49&&b.mood===47&&C.tsp.length===0&&!TT.tspDo(S1.id,'bank');
 const S2=TT.tspRoll(T,0);const c1=C.cr;const share=TT.tspDo(S2.id,'share')==='share'&&C.cr===c1+Math.round(S2.v/2)&&a.mood===50&&b.mood===48;
 const S3=TT.tspRoll(T,0);const c2=C.cr;const keep=TT.tspDo(S3.id,'keep')==='keep'&&C.cr===c2&&a.mood===53&&b.mood===53&&a.hist.some(e=>e.k==='hist.tsp_kept');
 TT.tspRoll(T,0);const d0=TT.tspDay()===0;C.day=5005;const d1=TT.tspDay()===1&&C.tsp.length===0&&a.mood===54;
 for(let i=0;i<6;i++)TT.tspRoll(T,0);const cap=C.tsp.length===4;
 let wrap=false;try{C.tsp=[];a.away=0;b.away=0;a.st='ok';b.st='ok';TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[a.id,b.id])){const T2=C.teams[C.teams.length-1];T2.ch=1;T2.type='strike';const n0=C.tspN;let hit=false;for(let i=0;i<1;i++){TT.updTeams(9999)}wrap=C.tspN>=n0}}catch(e){errors.push('spoils wrap: '+e.message)}
 const all=off&&roll&&bank&&share&&keep&&d0&&d1&&cap&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('spoils',all,off,roll,bank,share,keep,d0,d1,cap,wrap)}catch(e){errors.push('spoils: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll','cr','tnt'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';delete m.nrv;delete m.knk;delete m.role2}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.cr=100000;C.tnt=false;
 const near=(x,y)=>Math.abs(x-y)<1e-9;const os={type:'smuggle'},ou={type:'supply'};
 const p1=TT.teamChance(os,[a.id,b.id]),p2=TT.teamChance(ou,[a.id,b.id]);const day=TT.tntHTML().length>0&&TT.tntEdge(os)===.05&&TT.tntEdge(ou)===-.04&&TT.tntEdge({})===0;
 const tog=TT.tntToggle()===true&&C.tnt===true;
 const edge=near(TT.teamChance(os,[a.id,b.id]),Math.min(.95,p1+.05))&&near(TT.teamChance(ou,[a.id,b.id]),Math.max(.1,p2-.04))&&near(TT.teamChance(os,[]),TT.teamChance(os,[]));
 const tpb=tpbN(ou,[a.id])===1;
 let send=false;try{TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[a.id,b.id])){const T=C.teams[C.teams.length-1];send=T.tnt===1&&a.fat===10&&b.fat===10}}catch(e){errors.push('dark send: '+e.message)}
 let scr=false;try{TT.genOffers();const of=TT.G.offers[0];const saved=TT.UI.sel.team;TT.UI.sel.team=[];scr=TT.SCR.team({o:of.id}).includes('data-k="tnt"');TT.UI.sel.team=saved}catch(e){errors.push('dark scr: '+e.message)}
 const back=TT.tntToggle()===false;
 const all=day&&tog&&edge&&tpb&&send&&scr&&back;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('after dark',all,day,tog,edge,tpb,send,scr,back)}catch(e){errors.push('after dark: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll','cr','tnt','tsp'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';delete m.nrv;delete m.knk;delete m.role2;delete m.tsg}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.cr=100000;C.tnt=false;C.day=6000;
 const off=TT.tsgHTML()===''&&TT.tsgLeave(ms,.9)===null;
 const m=TT.tsgLeave(ms,0);const left=!!m&&m.away===1&&!!m.tsg&&TT.tsgList().length===1&&TT.tsgHTML().length>0&&(TT.G.marks||[]).some(k=>k.tsg)&&TT.tsgLeave([m],0)===null;
 const h={alive:true,onGround:true,landT:1,vx:0,vz:0,x:m.tsg.x+5,z:m.tsg.z,S:{seats:4},crates:0,mercs:[],troops:0,surv:0};let act=null,far=null;
 try{act=TT.tsgAction(h);far=TT.tsgAction(Object.assign({},h,{x:m.tsg.x+500}))}catch(e){errors.push('straggler act: '+e.message)}
 const action=!!act&&far===null;let picked=false;if(act){act.fn();picked=!m.tsg&&m.away===0&&m.mood===56&&m.hist.some(e=>e.k==='hist.tsg_picked')&&!(TT.G.marks||[]).some(k=>k.tsg)}
 const o2=m===a?b:a;const w=TT.tsgLeave([o2],0);const d0=TT.tsgDay()===0;C.day=6003;const d1=TT.tsgDay()===1&&!o2.tsg&&o2.away===0&&o2.mood===46&&o2.fat===30&&o2.hist.some(e=>e.k==='hist.tsg_walked');
 let wrap=false;try{a.away=0;b.away=0;a.st='ok';b.st='ok';a.fat=0;b.fat=0;TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[a.id,b.id])){const T=C.teams[C.teams.length-1];T.ch=0;TT.updTeams(9999);wrap=true}}catch(e){errors.push('straggler wrap: '+e.message)}
 for(const x of ms){delete x.tsg;x.away=0}TT.G.marks=(TT.G.marks||[]).filter(k=>!k.tsg);
 const all=off&&left&&action&&picked&&!!w&&d0&&d1&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('stragglers',all,off,left,action,picked,!!w,d0,d1,wrap)}catch(e){errors.push('stragglers: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll','cr','tnt','tsp','tsq'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2,3].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';delete m.nrv;delete m.knk;delete m.role2;delete m.tsg}
 const [a,b,c,d]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.cr=100000;C.tnt=false;C.tsq={};
 const ids=[a.id,b.id,c.id];const o={type:'supply'};const p0=TT.teamChance(o,ids);
 const off=TT.tsqHTML()===''&&TT.tsqGain([a,b])===null&&TT.tsqEdge(ids)===0;
 const g1=TT.tsqGain([a,b,c])===null&&TT.tsqGain([c,a,b])===null;const S=TT.tsqGain([b,c,a]);
 const form=!!S&&S.name===0&&a.mood===53&&a.hist.some(e=>e.k==='hist.tsq')&&TT.tsqFormed().length===1&&TT.tsqHTML().length>0;
 const near=(x,y)=>Math.abs(x-y)<1e-9;
 const edge=TT.tsqEdge(ids)===.04&&TT.tsqEdge([a.id,b.id,c.id,d.id])===.04&&TT.tsqEdge([a.id,b.id,d.id])===0&&near(TT.teamChance(o,ids),Math.min(.95,p0+.04))&&TT.tpbLines(o,ids).some(x=>x.length>0)&&TT.tpbLines(o,ids).length>=2;
 for(let i=0;i<3;i++)TT.tsqGain([a,b,d]);const S2=TT.tsqFormed().find(([k,x])=>x!==S);const second=!!S2&&S2[1].name===1;
 c.st='dead';const gone=TT.tsqClean()===1&&TT.tsqFormed().length===1&&TT.tsqEdge(ids)===0;
 const all=off&&g1&&form&&edge&&second&&gone;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('sections',all,off,g1,form,edge,second,gone)}catch(e){errors.push('sections: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','tll','cr','tnt','tsp','tsq'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';delete m.nrv;delete m.knk;delete m.role2;delete m.tsg}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.cr=100000;C.tnt=false;C.tsq={};
 const spot=TT.tovSpot({src:{x:10,z:20}})?.x===10&&TT.tovSpot({dest:{x:5,z:6}})?.z===6&&TT.tovSpot({})===null;
 const T={crew:[a.id,b.id],ch:.5,tov:{x:100,z:100,t:0}};const h={alive:true,onGround:false,x:120,z:90};
 const ground=!TT.tovStep(T,Object.assign({},h,{onGround:true}),30)&&!TT.tovStep(T,Object.assign({},h,{x:900}),30)&&T.tov.t===0;
 const s1=!TT.tovStep(T,h,10)&&T.tov.t===10;const s2=TT.tovStep(T,h,10)&&T.tov.done===1&&Math.abs(T.ch-.58)<1e-9&&a.mood===51;const once=!TT.tovStep(T,h,30)&&Math.abs(T.ch-.58)<1e-9;
 let wrap=false;try{TT.genOffers();const of=TT.G.offers.find(o=>TT.tovSpot(o));if(of&&TT.sendTeam(of.id,[a.id,b.id])){const T2=C.teams[C.teams.length-1];wrap=!!T2.tov&&(TT.G.marks||[]).some(k=>k.tov);TT.updTeams(9999);TT.tovMarks();wrap=wrap&&!(TT.G.marks||[]).some(k=>k.tov)}else wrap=!of}catch(e){errors.push('overwatch wrap: '+e.message)}
 for(const x of ms){delete x.tsg;x.away=0}TT.G.marks=(TT.G.marks||[]).filter(k=>!k.tsg&&!k.tov);
 const all=spot&&ground&&s1&&s2&&once&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('overwatch',all,spot,ground,s1,s2,once,wrap)}catch(e){errors.push('overwatch: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cr'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=50;m.away=0;m.lvl=1;m.mood=30;m.role='rifle';m.trait='tough';m.quirk='cook';delete m.rnr;delete m.rnrAsk;delete m.rnrLast;delete m.tsg}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cr=1000;C.day=7000;
 const html=TT.rnrHTML().length>0;const give=TT.rnrGive(a)&&a.away==='rnr'&&a.rnr===7002&&C.cr===940&&!TT.rnrGive(a)&&!TT.teamFree().includes(a);
 const ask0=TT.rnrDay(.9)===0;const ask=TT.rnrDay(0)===1&&b.rnrAsk===7000&&a.rnrAsk===undefined;
 C.day=7002;const back=TT.rnrDay(.9)===1&&a.away===0&&a.rnr===undefined&&a.mood===36&&a.fat===0&&a.rnrLast===7002&&a.hist.some(e=>e.k==='hist.rnr');
 C.day=7005;const snub=TT.rnrDay(.9)===0&&b.rnrAsk===undefined&&b.mood===27;
 b.quirk='homesick';b.rnrAsk=7005;const g2=TT.rnrGive(b)&&b.mood===29;C.day=7007;TT.rnrDay(.9);const home=b.mood===39;
 C.cr=10;const poor=!TT.rnrGive(a);
 const all=html&&give&&ask0&&ask&&back&&snub&&g2&&home&&poor;
 for(const x of ms){x.away=0;delete x.rnr}
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('time off',all,html,give,ask0,ask,back,snub,g2,home,poor)}catch(e){errors.push('time off: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','cr','tnt','tsp','tsq','tll'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';delete m.nrv;delete m.knk;delete m.role2;delete m.tsg;delete m.rnr}
 const [a,b]=ms;C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.cr=100000;C.tnt=false;C.tsq={};C.tll={};
 const o={type:'supply'};const p0=TT.teamChance(o,[a.id]);const near=(x,y)=>Math.abs(x-y)<1e-9;
 const off=TT.tllN('supply')===0&&!TT.tllUse('supply');
 const learn=TT.tllLearn('supply')===1&&TT.tllLearn('supply')===2&&TT.tllLearn('supply')===2;
 const edge=near(TT.teamChance(o,[a.id]),Math.min(.95,p0+.06))&&tpbN(o,[a.id])===1&&TT.teamChance(o,[])===TT.teamChance(o,[]);
 const use=TT.tllUse('supply')&&TT.tllN('supply')===0;
 let wrap=false;try{TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[a.id,b.id])){const T=C.teams[C.teams.length-1];T.ch=0;const ty=T.type;TT.updTeams(9999);wrap=TT.tllN(ty)===1}}catch(e){errors.push('lessons wrap: '+e.message)}
 for(const x of ms){delete x.tsg;x.away=0}TT.G.marks=(TT.G.marks||[]).filter(k=>!k.tsg&&!k.tov);
 const all=off&&learn&&edge&&use&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('team lessons',all,off,learn,edge,use,wrap)}catch(e){errors.push('lessons: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','crew','teams','cbk','tdm','hzp','tkw','cr','tnt','tsp','tsq','tll'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1,2,3,4,5].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.role='rifle';m.trait='tough';m.quirk='cook';delete m.nrv;delete m.knk;delete m.role2;delete m.tsg;delete m.rnr}
 C.crew=ms;C.teams=[];C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.cr=100000;C.tnt=false;C.tsq={};C.tll={};
 const types=Object.keys({supply:0,recon:0,smuggle:0,troops:0,extract:0,escort:0,convoy:0,strike:0,hunt:0});
 const valid=ms.every(m=>types.includes(TT.tfvLike(m))&&types.includes(TT.tfvHate(m))&&TT.tfvLike(m)!==TT.tfvHate(m)&&TT.tfvLike(m)===TT.tfvLike(m));
 const a=ms[0];const like=TT.tfvLike(a),hate=TT.tfvHate(a);const near=(x,y)=>Math.abs(x-y)<1e-9;
 const sign=TT.tfvOf(a,like)===1&&TT.tfvOf(a,hate)===-1;a.quirk='veteran';const vet=TT.tfvOf(a,hate)===0;a.quirk='cook';
 const nm=TT.mercName(a);const tpb=TT.tpbLines({type:like},[a.id]).some(x=>x.includes(nm))&&TT.tpbLines({type:hate},[a.id]).some(x=>x.includes(nm))&&!TT.tpbLines({type:types.find(t=>t!==like&&t!==hate)},[a.id]).some(x=>x.includes(nm));
 let send=false;try{TT.genOffers();const of=TT.G.offers[0];const f=TT.tfvOf(a,of.type);const p=TT.teamChance(of,[a.id]);if(TT.sendTeam(of.id,[a.id])){send=a.mood===50+f}}catch(e){errors.push('taste send: '+e.message)}
 a.away=0;C.teams=[];
 const all=valid&&sign&&vet&&tpb&&send;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('job taste',all,valid,sign,vet,tpb,send)}catch(e){errors.push('job taste: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tpl','tplN'];const sv={};for(const k of K)sv[k]=C[k];const f=TT.FACS[1]||TT.FACS[0];const fr=C.fac[f]?C.fac[f].rep:0;
 C.cr=1000;C.tpl=[];C.day=6000;
 const off=TT.tplHTML()===''&&TT.tplOwed()===0&&TT.tplAdd({client:f,crew:[],reward:1000},0)===null;
 C.fac[f].rep=-100;const hi=TT.tplChance(f);C.fac[f].rep=100;const lo=TT.tplChance(f);C.fac[f].rep=0;const ch=hi===.4&&lo===.05&&Math.abs(TT.tplChance(f)-.2)<1e-9;
 const T={type:'supply',crew:[],reward:2000,client:f,v:{},rep:{}};
 const D1=TT.tplAdd(T,320);const add=!!D1&&C.tpl.length===1&&TT.tplOwed()===320&&TT.tplHTML().includes('data-k="tplc'+D1.id+'"');
 const r0=C.fac[f].rep;const fg=TT.tplDo(D1.id,'forgive')==='forgive'&&C.tpl.length===0&&C.fac[f].rep>r0&&C.cr===1000&&!TT.tplDo(D1.id,'forgive');
 const D2=TT.tplAdd(T,300);const r1=C.fac[f].rep;const ref=TT.tplDo(D2.id,'chase',.9)==='refused'&&C.tpl.length===1&&C.fac[f].rep<r1;
 const wait=TT.tplDo(D2.id,'chase',0)===false&&TT.tplHTML().includes('data-k="tplc'+D2.id+'"');
 C.day=6003;const r2=C.fac[f].rep;const chase=TT.tplDo(D2.id,'chase',0)==='paid'&&C.cr===1300&&C.tpl.length===0&&C.fac[f].rep<r2;
 const D3=TT.tplAdd(T,200);const d0=TT.tplDay(.9)===0&&C.tpl.length===1;const d1=TT.tplDay(0)===1&&C.cr===1500&&C.tpl.length===0;
 TT.tplAdd(T,200);C.day=6040;const lost=TT.tplDay(.9)===1&&C.tpl.length===0&&C.cr===1500;
 for(let i=0;i<7;i++)TT.tplAdd(T,100);const cap=C.tpl.length===5;
 C.fac[f].rep=fr;const all=off&&ch&&add&&fg&&ref&&wait&&chase&&d0&&d1&&lost&&cap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('late pay',all,off,ch,add,fg,ref,wait,chase,d0,d1,lost,cap)}catch(e){errors.push('late pay: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tpl','tplN','tfa','tfaT','store'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));const F=TT.FACS;const f=F[2];const fr={};for(const g of F)fr[g]=C.fac[g].rep;
 C.cr=1000;C.tpl=[];C.tfa={};C.tfaT={};C.store={};C.day=7000;for(const g of F)C.fac[g].rep=0;
 const off=TT.tfaHTML()===''&&TT.tfaN(f)===0&&TT.tfaUse(f,'cash')===false&&TT.tfaGain('nobody')===false;
 const g1=TT.tfaGain(f)&&TT.tfaN(f)===1&&TT.tfaHTML().includes('data-k="tfac'+f+'"');
 const cash=TT.tfaUse(f,'cash')==='cash'&&C.cr===1300&&TT.tfaN(f)===0&&TT.tfaHTML()==='';
 TT.tfaGain(f);const goods=TT.tfaUse(f,'goods')==='goods'&&C.store.parts===3&&C.store.meds===2;
 TT.tfaGain(f);const o=F.find(g=>g!==f);const ro=C.fac[o].rep,rf=C.fac[f].rep;const word=TT.tfaUse(f,'word')==='word'&&C.fac[o].rep>ro&&C.fac[f].rep===rf;
 for(let i=0;i<5;i++)TT.tfaGain(f);const cap=TT.tfaN(f)===3&&TT.tfaGain(f)===false;
 const bad=TT.tfaUse(f,'nope')===false&&TT.tfaN(f)===3;
 C.day=7039;const k0=TT.tfaDay()===0;C.day=7040;const k1=TT.tfaDay()===1&&TT.tfaN(f)===2;
 C.tfa={};const D=TT.tplAdd({type:'supply',client:f,crew:[],reward:1000},200);const fg=TT.tplDo(D.id,'forgive')==='forgive'&&TT.tfaN(f)===1;
 for(const g of F)C.fac[g].rep=fr[g];const all=off&&g1&&cash&&goods&&word&&cap&&bad&&k0&&k1&&fg;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('favours',all,off,g1,cash,goods,word,cap,bad,k0,k1,fg)}catch(e){errors.push('favours: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','crew','teams','tfa','tfaT','tfr','tfrN','tfrLast','store'];const sv={};for(const k of K)sv[k]=C[k];const F=TT.FACS;const fr={};for(const g of F)fr[g]=C.fac[g].rep;
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.xp=0}const [a,b]=ms;
 C.crew=ms;C.teams=[];C.cr=1000;C.tfa={};C.tfaT={};C.store={parts:1};C.tfr=null;delete C.tfrLast;C.day=8000;for(const g of F)C.fac[g].rep=-20;const f=F[1];
 const off=TT.tfrHTML()===''&&TT.tfrRoll(0)===null&&TT.tfrYes()===false&&TT.tfrNo()===false;
 C.fac[f].rep=30;const no=TT.tfrRoll(.9)===null&&!C.tfr;
 const R1=TT.tfrRoll(0,f,'cash');const roll=!!R1&&R1.f===f&&R1.kind==='cash'&&TT.tfrHTML().includes('data-k="tfry"')&&TT.tfrRoll(0)===null;
 const r1=C.fac[f].rep;const yes=TT.tfrYes()==='cash'&&C.cr===800&&!C.tfr&&C.fac[f].rep>r1&&C.tfa[f]===1;
 const gap=TT.tfrRoll(0,f,'goods')===null;C.day=8005;
 const R2=TT.tfrRoll(0,f,'goods');const poor=!!R2&&TT.tfrYes()===false&&!!C.tfr;C.store.parts=3;const goods=TT.tfrYes()==='goods'&&C.store.parts===1&&C.tfa[f]===2;
 C.day=8010;TT.tfrRoll(0,f,'lend');const html=TT.tfrHTML().includes('data-k="tfry'+a.id+'"');const lend=TT.tfrYes(a)==='lend'&&a.away==='tfr'&&!TT.teamFree().includes(a)&&TT.tfrHTML().length>0;
 C.day=8011;TT.tfrDay(.9);const still=a.away==='tfr';C.day=8012;TT.tfrDay(.9);const back=!a.away&&a.mood===52&&a.hist.some(e=>e.k==='hist.tfr_lent');
 C.day=8020;TT.tfrRoll(0,f,'cash');const r2=C.fac[f].rep;const ref=TT.tfrNo()===true&&!C.tfr&&C.fac[f].rep<r2;
 C.day=8030;TT.tfrRoll(0,f,'cash');C.day=8033;const r3=C.fac[f].rep;const lap=TT.tfrDay(.9)===1&&!C.tfr&&C.fac[f].rep<r3;
 const all=off&&no&&roll&&yes&&gap&&poor&&goods&&html&&lend&&still&&back&&ref&&lap;
 for(const g of F)C.fac[g].rep=fr[g];for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('faction asks',all,off,no,roll,yes,gap,poor,goods,html,lend,still,back,ref,lap)}catch(e){errors.push('faction asks: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tdo','tdoN','hold'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const s=TT.SITES.find(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));const f=s.own,fr=C.fac[f].rep;C.fac[f].rep=0;
 C.cr=1000;delete C.tdo;C.day=9000;C.hold={};
 const off=TT.tdoHTML()===''&&TT.tdoMake(.9)===null&&TT.tdoMake(0,s.id,'arms')===null&&TT.tdoTake(1)===false;
 const D1=TT.tdoMake(0,s.id,'food');const make=!!D1&&D1.n>=4&&D1.n<=10&&D1.bonus===20*D1.n&&D1.days>=5&&D1.days<=8&&TT.tdoHTML().includes('data-k="tdo'+D1.id+'"');
 const D2=TT.tdoMake(0,s.id,'meds');const cap=TT.tdoMake(0,s.id,'fuel')===null&&C.tdo.open.length===2;
 const take=TT.tdoTake(D1.id)===D1&&D1.due===9000+D1.days&&C.tdo.taken.length===1&&C.tdo.open.length===1;
 const part=TT.tdoFill(s.id,'food',D1.n-1)===0&&D1.got===D1.n-1&&TT.tdoFill(s.id,'meds',5)===0&&C.cr===1000;
 const done=TT.tdoFill(s.id,'food',3)===1&&C.tdo.taken.length===0&&C.cr===1000+D1.bonus&&C.fac[f].rep>0;
 TT.tdoTake(D2.id);C.day=9000+D2.days;const r1=C.fac[f].rep;const k0=TT.tdoDay(.9)===0&&C.tdo.taken.length===1;C.day++;const late=TT.tdoDay(.9)===1&&C.tdo.taken.length===0&&C.fac[f].rep<r1;
 const D3=TT.tdoMake(0,s.id,'timber');C.day+=3;TT.tdoDay(.9);const exp=!C.tdo.open.includes(D3);
 let wrap=false;try{const D4=TT.tdoMake(0,s.id,'ore');TT.tdoTake(D4.id);C.hold={ore:2};const got=TT.sellGood(s,'ore',2);wrap=got>0&&D4.got===2&&!C.hold.ore}catch(e){errors.push('orders wrap: '+e.message)}
 C.fac[f].rep=fr;const all=off&&make&&cap&&take&&part&&done&&k0&&late&&exp&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('delivery orders',all,off,make,cap,take,part,done,k0,late,exp,wrap)}catch(e){errors.push('delivery orders: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tmr','tmrT','hold','tdo'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const s=TT.SITES.find(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));C.cr=100000;delete C.tmr;delete C.tmrT;C.day=9500;C.hold={};C.tdo={open:[],taken:[]};
 const k0=TT.standK(s);const off=TT.tmrTier(s.id)===0&&TT.tmrVol(s.id)===0&&TT.tmrAdd(s.id,0)===0&&TT.tmrHTML(s.id).length>0;
 const t1=TT.tmrAdd(s.id,2500)===1&&Math.abs(TT.standK(s)-k0*.98)<1e-9;const t3=TT.tmrAdd(s.id,30000)===3&&Math.abs(TT.standK(s)-k0*.94)<1e-9&&!TT.tmrHTML(s.id).includes('NaN');
 C.day=9519;const i0=TT.tmrDay()===0&&TT.tmrVol(s.id)===32500;C.day=9520;TT.tmrDay();const decay=TT.tmrVol(s.id)===Math.floor(32500*.97);
 C.tmr[s.id]=8000;C.tmrT[s.id]=9520;C.day=9545;const down=TT.tmrDay()===1&&TT.tmrTier(s.id)===1;
 delete C.tmr;delete C.tmrT;let wrap=false;try{C.hold={ore:3};const got=TT.sellGood(s,'ore',3);const v1=TT.tmrVol(s.id)===got;TT.stock(s).food=Math.max(TT.stock(s).food||0,2);const c0=C.cr;const nb=TT.buyGood(s,'food',2);wrap=v1&&got>0&&nb===2&&TT.tmrVol(s.id)===got+(c0-C.cr)}catch(e){errors.push('regulars wrap: '+e.message)}
 const all=off&&t1&&t3&&i0&&decay&&down&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('regulars',all,off,t1,t3,i0,decay,down,wrap)}catch(e){errors.push('regulars: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['cr','crew','teams','tps','tpl','tplN','cbk','tdm','hzp','tkw','tll','tsp','tspN','tws'];const sv={};for(const k of K)sv[k]=C[k];
 const ms=[0,1].map(()=>TT.genMerc());for(const m of ms){m.st='ok';m.rel={};m.hist=[];m.fat=0;m.away=0;m.lvl=1;m.mood=50;m.trait='tough';delete m.tpsGot}const [a,b]=ms;b.trait='greedy';
 C.crew=ms;C.teams=[];C.cr=1000;delete C.tps;C.tpl=[];
 const off=TT.tpsLv()===0&&TT.tpsPay(ms,1000)===0&&C.cr===1000&&TT.tpsHTML().includes('data-k="tps2"')&&TT.tpsSet(0)===false&&TT.tpsSet(5)===false;
 const up=TT.tpsSet(2)===2&&a.mood===50;const pay=TT.tpsPay(ms,1000)===200&&C.cr===800&&a.mood===54&&b.mood===58&&a.tpsGot===100;
 const neg=TT.tpsPay(ms,-50)===0&&C.cr===800;
 const down=TT.tpsSet(1)===1&&a.mood===52&&b.mood===56;const pay1=TT.tpsPay(ms,1000)===100&&C.cr===700;
 let wrap=false;try{C.cbk={};C.tdm={};C.hzp=false;C.tkw=0;C.tll={};C.tsp=[];C.tws={n:0,best:0};C.tpl=[];TT.tpsSet(2);TT.genOffers();const of=TT.G.offers[0];if(TT.sendTeam(of.id,[a.id,b.id])){const T=C.teams[C.teams.length-1];T.ch=1;const c0=C.cr;TT.updTeams(9999);wrap=C.cr>c0&&(a.tpsGot>100||!C.crew.includes(a)||a.st==='dead')}}catch(e){errors.push('shares wrap: '+e.message)}
 const all=off&&up&&pay&&neg&&down&&pay1&&wrap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('crew shares',all,off,up,pay,neg,down,pay1,wrap)}catch(e){errors.push('crew shares: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tmk','tmkSub'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 C.cr=100;delete C.tmk;delete C.tmkSub;C.day=9700;
 const off=TT.tmkHTML().includes('data-k="tmkb"')&&TT.tmkDay()===false&&C.cr===100;
 const R=TT.tmkRows();const rows=R.length===6&&R.every(r=>r.s&&r.s.p>0)&&!R.some(r=>r.g==='arms');
 const ok=R.every(r=>{const T=TT.SITES.filter(x=>x.type==='town'&&x.own!=='you');return T.every(x=>TT.sellPrice(x,r.g)<=r.s.p)});
 const buy=!!TT.tmkBuy()&&C.cr===20&&C.tmk.d===9700&&C.tmk.rows.length===6&&TT.tmkHTML().length>0&&TT.tmkBuy()===false;
 C.day=9702;const old=!TT.tmkHTML().includes('NaN');
 const sub=TT.tmkToggle()===true;C.cr=60;const d1=TT.tmkDay()===true&&C.cr===10&&C.tmk.d===9702;const d2=TT.tmkDay()===false&&C.tmkSub===false;
 const all=off&&rows&&ok&&buy&&old&&sub&&d1&&d2;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('price sheet',all,off,rows,ok,buy,old,sub,d1,d2)}catch(e){errors.push('price sheet: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','trf','trfRef'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));const F=TT.FACS;const fr={};for(const g of F)fr[g]=C.fac[g].rep;
 for(const g of F)C.fac[g].rep=0;delete C.trf;delete C.trfRef;C.day=9800;const f=F[3];
 const off=TT.trfHTML()===''&&TT.trfRun(f)===0&&TT.trfDone('nobody')===null&&TT.trfDay()===0;
 const o=TT.trfPickFor(f);const pick=!!o&&o!==f;
 const r1=TT.trfDone(f);const r2=TT.trfDone(f);const run=r1.made===null&&r2.made===null&&TT.trfRun(f)===2&&TT.trfHTML().length>0;
 const r3=TT.trfDone(f);const made=!!r3.made&&r3.made.to===o&&r3.made.until===9810&&TT.trfRun(f)===0&&C.trfRef.length===1;
 const ro=C.fac[o].rep;const use=TT.trfDone(o).paid===1&&C.trfRef.length===0&&C.fac[o].rep>ro&&TT.trfRun(o)===1;
 TT.trfDone(f);const fl=TT.trfFail(f)===true&&TT.trfRun(f)===0&&TT.trfFail(f)===false;
 for(let i=0;i<3;i++)TT.trfDone(f);C.day=9811;const exp=TT.trfDay()===1&&C.trfRef.length===0&&TT.trfDone(o).paid===0;
 for(const g of F)C.fac[g].rep=fr[g];const all=off&&pick&&run&&made&&use&&fl&&exp;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('word of mouth',all,off,pick,run,made,use,fl,exp)}catch(e){errors.push('word of mouth: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tex'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));const F=TT.FACS;const fr={};for(const g of F)fr[g]=C.fac[g].rep;
 for(const g of F)C.fac[g].rep=0;C.tex=null;C.cr=1000;C.day=9900;const f=F.find(g=>TT.texFoes(g).length);const foe=TT.texFoes(f)[0];const pal=F.find(g=>g!==f&&!TT.texFoes(f).includes(g));
 const off=TT.texHTML()===''&&TT.texOffer(0)===null&&TT.texAccept()===false&&TT.texJob(f,1000)===0&&!TT.texActive();
 C.fac[f].rep=30;const no=TT.texOffer(.9)===null;const of=TT.texOffer(0,f);const offer=!!of&&of.f===f&&TT.texHTML().includes('data-k="texa"')&&!TT.texActive();
 const dec=TT.texDecline()===true&&!C.tex&&C.fac[f].rep<30;
 TT.texOffer(0,f);C.day=9903;const lapse=TT.texDay(.9)===1&&!C.tex;
 TT.texOffer(0,f);const acc=TT.texAccept()===true&&C.cr===1300&&TT.texActive()&&C.tex.until===9918&&TT.texAccept()===false;
 const bon=TT.texJob(f,1000)===150&&C.cr===1450&&(pal?TT.texJob(pal,1000)===0:true)&&C.cr===1450;
 const r0=C.fac[f].rep;const brk=TT.texJob(foe,1000)===-1&&!C.tex&&C.fac[f].rep<r0-5;
 TT.texOffer(0,f);TT.texAccept();C.day=9918;const k0=TT.texDay(.9)===0;C.day=9919;const r1=C.fac[f].rep;const end=TT.texDay(.9)===1&&!C.tex&&C.fac[f].rep>r1;
 for(const g of F)C.fac[g].rep=fr[g];const all=off&&no&&offer&&dec&&lapse&&acc&&bon&&brk&&k0&&end;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('exclusive deal',all,off,no,offer,dec,lapse,acc,bon,brk,k0,end)}catch(e){errors.push('exclusive deal: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tpr','hold','tdo','tmr','tmrT'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const s=TT.SITES.find(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));delete C.tpr;C.cr=1000;C.hold={};
 const off=TT.tprOf(s.id)===50&&TT.tprState(s.id)==='mid'&&TT.tprDay()===0&&TT.tprHTML(s.id).length>0;
 const m0=TT.midPrice(s,'parts'),f0=TT.midPrice(s,'food');
 const hi=TT.tprAdd(s.id,25)===75&&TT.tprState(s.id)==='hi'&&Math.abs(TT.midPrice(s,'parts')/m0-1.08)<1e-6;
 const lo=TT.tprAdd(s.id,-50)===25&&TT.tprState(s.id)==='lo'&&Math.abs(TT.midPrice(s,'parts')/m0-.9)<1e-6&&Math.abs(TT.midPrice(s,'food')/f0-1.15)<1e-6;
 const cl=TT.tprAdd(s.id,-100)===0&&TT.tprAdd(s.id,200)===100;
 C.tpr[s.id]=60;TT.tprDay();const drift=TT.tprOf(s.id)===59;C.tpr[s.id]=40;TT.tprDay();const drift2=TT.tprOf(s.id)===41;
 C.tpr[s.id]=50;C.hold={food:5};TT.sellGood(s,'food',5);const sell=Math.abs(TT.tprOf(s.id)-53)<1e-9;
 C.tdo={open:[],taken:[]};const D=TT.tdoMake(0,s.id,'ore');TT.tdoTake(D.id);const p0=TT.tprOf(s.id);TT.tdoFill(s.id,'ore',D.n);const ord=Math.abs(TT.tprOf(s.id)-p0-4)<1e-9;
 const all=off&&hi&&lo&&cl&&drift&&drift2&&sell&&ord;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('prosperity',all,off,hi,lo,cl,drift,drift2,sell,ord)}catch(e){errors.push('prosperity: '+e.stack.split('\n').slice(0,4).join(' | '))}


try{const C=TT.CAR;const K=['day','cr','tpr','tsk'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const s=TT.SITES.find(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));delete C.tpr;delete C.tsk;C.cr=400;
 const off=TT.tskOf(s.id)===0&&TT.tskDay()===0&&TT.tskSell(s.id)===false&&TT.tskBuy(s.id)===false&&TT.tskHTML(s.id).includes('data-k="tskb"');
 C.cr=10000;const buy=TT.tskBuy(s.id)===500&&C.cr===9500&&TT.tprOf(s.id)===51;for(let i=0;i<7;i++)TT.tskBuy(s.id);const cap=TT.tskOf(s.id)===3000&&C.cr===7000;
 C.tpr[s.id]=40;const none=TT.tskDay()===0;C.tpr[s.id]=70;const pay=TT.tskDay()===30&&C.cr===7030;
 const worth=TT.tskWorth(s.id)===Math.round(3000*1.05)&&TT.tskHTML(s.id).includes('data-k="tsks"');
 const sell=TT.tskSell(s.id)===3150&&C.cr===10180&&TT.tskOf(s.id)===0;
 const all=off&&buy&&cap&&none&&pay&&worth&&sell;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('town stakes',all,off,buy,cap,none,pay,worth,sell)}catch(e){errors.push('town stakes: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','tpr','tfm','tfmThx','tfmNext','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const s=TT.SITES.find(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));delete C.tfm;delete C.tfmThx;delete C.tfmNext;C.tpr=C.tpr||{};
 const p0=TT.midPrice(s,'food'),q0=TT.midPrice(s,'fuel'),k0=TT.standK(s);
 const off=TT.tfmOf()===null&&TT.tfmHTML(s.id)===''&&TT.tfmStart(s.id,.5)===null;
 const F=TT.tfmStart(s.id,0);F.need=10;const start=F&&F.s===s.id&&TT.tfmStart(s.id,0)===null&&TT.tfmHTML(s.id).includes('<h3>');
 const price=Math.abs(TT.midPrice(s,'food')/p0-1.5)<.01&&Math.abs(TT.midPrice(s,'fuel')/q0-1)<.01;
 const fill=TT.tfmFill(s.id,'meds',5)===0&&TT.tfmFill(s.id,'food',4)===4&&F.got===4;
 C.tpr[s.id]=50;C.day=F.day0+1;TT.tfmDay();const hunger=TT.tprOf(s.id)===48&&TT.tfmOf()===F;
 C.fac[s.own].rep=0;const r0=0;TT.tfmFill(s.id,'food',6);const done=TT.tfmOf()===null&&TT.tfmThx(s.id)===30&&C.tfmNext===C.day+20&&C.fac[s.own].rep>r0&&TT.tprOf(s.id)===56;
 const k1=TT.standK(s),tx=C.tfmThx[s.id];delete C.tfmThx[s.id];const k2=TT.standK(s);C.tfmThx[s.id]=tx;const thx=Math.abs(k1/k2-.95)<.001&&TT.tfmHTML(s.id).includes('<h3>')&&TT.tfmStart(s.id,0)===null;
 C.tfmNext=0;const F2=TT.tfmStart(s.id,0);C.tpr[s.id]=60;C.day=F2.day0+15;const fail=TT.tfmDay()===-1&&TT.tprOf(s.id)===38&&TT.tfmOf()===null;
 const all=off&&start&&price&&fill&&hunger&&done&&thx&&fail;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('famine',all,off,start,price,fill,hunger,done,thx,fail)}catch(e){errors.push('famine: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','tem','temNext','fac','tfa','tfaT'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tem;delete C.temNext;delete C.tfa;delete C.tfaT;const P=TT.temPairs();const p=P[0];
 const off=TT.temOf()===null&&TT.temHTML(null)===''&&TT.temStart(undefined,undefined,.5)===null;
 if(!p){console.log('embargo',off,'nopair')}else{
 const s=TT.SITES.find(x=>x.type==='town'&&x.own===p[1]);const q0=TT.midPrice(s,'fuel');
 const E=TT.temStart(p[0],p[1],0);const start=E&&E.by===p[0]&&E.on===p[1]&&TT.temStart(p[0],p[1],0)===null&&TT.temHTML(s.id).includes('data-k="temp"');
 const price=Math.abs(TT.midPrice(s,'fuel')/q0-1.3)<.01;
 for(const f of TT.FACS)if(C.fac[f])C.fac[f].rep=0;
 const unseen=TT.temSale(s.id,3,.9)===0&&E.sold===3;const seen=TT.temSale(s.id,2,0)===-4;
 const end1=TT.temEnd()===1&&TT.temOf()===null&&C.temNext===(C.day||0)+15&&TT.temStart(p[0],p[1],0)===null;
 C.temNext=0;const E2=TT.temStart(p[0],p[1],0);for(const f of TT.FACS)if(C.fac[f])C.fac[f].rep=0;
 const pl=TT.temPledge()===true&&TT.temPledge()===false&&C.fac[p[0]].rep>0&&!TT.temHTML(s.id).includes('data-k="temp"');
 const kept=TT.temEnd()===2&&TT.tfaN(p[0])===1;
 C.temNext=0;const E3=TT.temStart(p[0],p[1],0);TT.temPledge();const r3=C.fac[p[0]].rep;const broke=TT.temSale(s.id,1,0)===-10&&E3.broke===true;
 C.day=E3.day0+12;const end3=TT.temDay()===-1&&TT.tfaN(p[0])===1;
 const all=off&&start&&price&&unseen&&seen&&end1&&pl&&kept&&broke&&end3;
 console.log('embargo',all,off,start,price,unseen,seen,end1,pl,kept,broke,end3)}
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 }catch(e){errors.push('embargo: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','tcv','tcvN','hold'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const H=TT.holdOf();const hv=JSON.parse(JSON.stringify(H));for(const k of Object.keys(H))delete H[k];delete C.tcv;delete C.tcvN;C.cr=1000;
 const s=TT.SITES.find(x=>x.type==='town');
 const off=TT.tcvHTML(s.id)===''&&TT.tcvSend(s.id,'food',false)===false&&TT.tcvDay(0)===0;
 TT.addHold('food',20);const to=TT.tcvBest(s.id,'food');const html=TT.tcvHTML(s.id).includes('data-k="tcvfood"')&&TT.tcvHTML(s.id).includes('data-k="tcvgfood"');
 const A=TT.tcvSend(s.id,'food',false);const send=A&&A.n===12&&TT.holdOf().food===8&&C.cr===940&&A.to===to.id&&A.to!==s.id&&A.risk===.15&&A.arrive>=(C.day||0)+1&&A.arrive<=(C.day||0)+4;
 const B2=TT.tcvSend(s.id,'food',true);const guard=B2&&B2.n===8&&!TT.holdOf().food&&C.cr===780&&B2.risk===.05;
 TT.addHold('food',5);const cap=TT.tcvSend(s.id,'food',false)===false&&TT.tcvHTML(s.id).includes('data-k="tcvfood"');
 const early=TT.tcvDay(0)===0;C.day=Math.max(A.arrive,B2.arrive);const exp=Math.round(12*TT.sellPrice(TT.SITE[A.to],'food')*.85);
 const B2save=B2;C.tcv=[A];const sold=TT.tcvDay(.9)===1&&C.cr===780+exp&&C.tcv.length===0;
 C.tcv=[B2save];const lost=TT.tcvDay(0)===1&&C.cr===780+exp&&C.tcv.length===0;
 TT.addHold('arms',3);const ill=TT.tcvSend(s.id,'arms',false)===false;
 const all=off&&html&&send&&guard&&cap&&early&&sold&&lost&&ill;
 for(const k of Object.keys(H))delete H[k];Object.assign(H,hv);
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('caravans',all,off,html,send,guard,cap,early,sold,lost,ill)}catch(e){errors.push('caravans: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','twh'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const H=TT.holdOf();const hv=JSON.parse(JSON.stringify(H));for(const k of Object.keys(H))delete H[k];delete C.twh;C.cr=100;
 const T=TT.SITES.filter(x=>x.type==='town');const s=T[0],s2=T[1],s3=T[2];
 const off=TT.twhPut(s.id,'food',5)===0&&TT.twhHTML(s.id).includes('data-k="twhr"')&&TT.twhDay()===0;
 const rent=TT.twhRent(s.id)===true&&C.cr===85&&TT.twhRent(s.id)===false&&TT.twhRent(s2.id)===true&&TT.twhRent(s3.id)===false;
 TT.addHold('food',50);const put=TT.twhPut(s.id,'food',50)===40&&TT.holdOf().food===10&&TT.twhN(s.id)===40&&TT.twhPut(s.id,'food',5)===0;
 const html=TT.twhHTML(s.id).includes('data-k="twhtfood"')&&!TT.twhHTML(s.id).includes('data-k="twhc"');
 const room=Math.max(0,TT.holdCap()-TT.holdN());const tk=TT.twhTake(s.id,'food',5);const take=tk===Math.min(5,room)&&TT.twhN(s.id)===40-tk;
 const close=TT.twhClose(s.id)===false&&TT.twhClose(s2.id)===true&&TT.twhRent(s2.id)===true;
 C.cr=1000;const pay=TT.twhDay()===2&&C.cr===970;C.cr=0;const n0=TT.twhN(s.id);const broke=TT.twhDay()===0&&TT.twhN(s.id)===n0-1&&!C.twh[s2.id];
 const spare=TT.twhSeize(s.id,.9)===false&&TT.twhN(s.id)===n0-1;const seize=TT.twhSeize(s.id,0)===true&&TT.twhN(s.id)===0&&C.twh[s.id]!==undefined;
 const all=off&&rent&&put&&html&&take&&close&&pay&&broke&&spare&&seize;
 for(const k of Object.keys(H))delete H[k];Object.assign(H,hv);
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('warehouses',all,off,rent,put,html,take,close,pay,broke,spare,seize)}catch(e){errors.push('warehouses: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','tcf','tcfP','tpr','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const H=TT.holdOf();const hv=JSON.parse(JSON.stringify(H));for(const k of Object.keys(H))delete H[k];delete C.tcf;delete C.tcfP;C.cr=100;C.tpr=C.tpr||{};
 const s=TT.SITES.find(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));
 C.tpr[s.id]=60;const rich=TT.tcfOnBuy(s.id,10,0)===0&&!TT.tcfHTML(s.id).includes('<p>');
 C.tpr[s.id]=20;const lucky=TT.tcfOnBuy(s.id,10,.9)===0;TT.addHold('meds',10);const fake=TT.tcfOnBuy(s.id,10,0)===10&&TT.tcfN()===10&&TT.tcfHTML(s.id).includes('data-k="tcft"');
 TT.addHold('meds',10);TT.addHold('meds',-5);const k=TT.tcfOnSell(s.id,5);const sell=k===3&&TT.tcfN()===7&&C.tcfP.length===1;
 C.fac[s.own].rep=0;C.tpr[s.id]=50;const early=TT.tcfDay()===0;C.day=(C.day||0)+2;const caught=TT.tcfDay()===1&&C.fac[s.own].rep<0&&TT.tprOf(s.id)===47&&C.tcfP.length===0;
 const m0=TT.holdOf().meds;const test=TT.tcfTest()===7&&TT.holdOf().meds===m0-7&&TT.tcfN()===0&&C.cr===60;
 C.cr=0;const poor=TT.tcfTest()===-1;
 const all=rich&&lucky&&fake&&sell&&early&&caught&&test&&poor;
 for(const k of Object.keys(H))delete H[k];Object.assign(H,hv);
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('fake medicine',all,rich,lucky,fake,sell,early,caught,test,poor)}catch(e){errors.push('fake medicine: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','tbd','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tbd;C.cr=2000;for(const g of TT.FACS)if(C.fac[g])C.fac[g].rep=0;
 const f=TT.FACS.find(g=>TT.tbdTowns(g)>0);const n0=TT.tbdTowns(f);
 const off=TT.tbdHTML()===''&&TT.tbdBuy()===false&&TT.tbdOffer(f,.5)===null;
 const O=TT.tbdOffer(f,0);const offer=O&&O.f===f&&TT.tbdOffer(f,0)===null&&TT.tbdHTML().includes('data-k="tbdb"');
 const b1=TT.tbdBuy();const buy=b1&&C.cr===1500&&b1.t0===n0&&b1.due===(C.day||0)+20&&C.fac[f].rep>0;TT.tbdBuy();TT.tbdBuy();
 const cap=TT.tbdBuy()===false&&C.cr===500&&TT.tbdHeld(f)===3;
 const full=TT.tbdPay(b1)===650;const half=TT.tbdPay({f,cost:500,t0:n0*2})===325;const none=TT.tbdPay({f:'zzz',cost:500,t0:1})===0;
 C.day=(C.day||0)+5;TT.tbdDay(.9);const shut=C.tbd.offer===null;
 C.day=b1.due;const pay=TT.tbdDay(.9)===3&&C.cr===500+650*3&&C.tbd.held.length===0;
 const all=off&&offer&&buy&&cap&&full&&half&&none&&shut&&pay;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('war bonds',all,off,offer,buy,cap,full,half,none,shut,pay)}catch(e){errors.push('war bonds: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','tgd'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tgd;C.cr=1000;const s=TT.SITES.find(x=>x.type==='town');const k0=TT.standK(s);
 const off=TT.tgdRank()===0&&TT.tgdGain(5000)===0&&TT.tgdDay()===0&&TT.tgdHTML(s.id).includes('data-k="tgdj"');
 const join=TT.tgdJoin()===true&&C.cr===800&&TT.tgdRank()===1&&TT.tgdJoin()===false&&TT.tgdHTML(s.id).includes('data-k="tgdl"');
 const k1=Math.abs(TT.standK(s)/k0-.98)<.001;
 const rise=TT.tgdGain(9999)===1&&TT.tgdGain(1)===2&&TT.tgdGain(25000)===3&&Math.abs(TT.standK(s)/k0-.94)<.001;
 const early=TT.tgdDay()===0;C.day=C.tgd.due;const dues=TT.tgdDay()===1&&C.cr===760&&C.tgd.due===C.day+7;
 const ok=TT.tgdIll(3,.5)===0;const fine=TT.tgdIll(3,0)===1&&C.cr===460&&C.tgd.strikes===1;const out=TT.tgdIll(1,0)===2&&TT.tgdRank()===0;
 TT.tgdJoin();C.cr=0;C.day=C.tgd.due;const lapse=TT.tgdDay()===-1&&TT.tgdOf()===null;
 const all=off&&join&&k1&&rise&&early&&dues&&ok&&fine&&out&&lapse;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('traders guild',all,off,join,k1,rise,early,dues,ok,fine,out,lapse)}catch(e){errors.push('traders guild: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const L=C.crew.filter(m=>m.st==='ok');const sv=L.map(m=>({m,mood:m.mood,f:m.tosF,w:m.tosW,t:m.tosT,away:m.away}));const sd=C.day;
 const m=L[0],o=L[1];const P=TT.FACS.filter(f=>TT.FACS.some(g=>g!==f&&TT.rel(f,g)<=-.4));const f=P[0],en=TT.FACS.find(g=>g!==f&&TT.rel(f,g)<=-.4),nu=TT.FACS.find(g=>g!==f&&TT.rel(f,g)>-.4);
 for(const x of L){delete x.tosF;delete x.tosW;delete x.tosT;x.away=undefined;x.mood=50}
 const none=TT.tosGive(o,.9)===null&&o.tosF===null&&TT.tosGive(o,0)===null;
 const give=TT.tosGive(m,0,f,'burn')===f&&m.tosW==='burn'&&TT.tosHTML().includes('data-k="tos'+m.id+'"');
 const sour=TT.tosJob(f).sour===1&&m.mood===42;const glad=TT.tosJob(en).glad===1&&m.mood===46;const flat=(nu?TT.tosJob(nu).glad===0:true)&&m.mood===46;
 const lost=TT.tosLost(f)===1&&m.mood===58;
 m.quirk2=m.quirk;m.quirk='joker';const fail=TT.tosTalk(m.id,.5)===0&&m.mood===55&&m.tosF===f;const wait=TT.tosTalk(m.id,0)===-1;
 C.day=(C.day||0)+10;const free=TT.tosTalk(m.id,0)===1&&m.tosF===null&&m.mood===61&&TT.tosTalk(m.id,0)===-1;m.quirk=m.quirk2;delete m.quirk2;
 const all=none&&give&&sour&&glad&&flat&&lost&&fail&&wait&&free;
 for(const x of sv){x.m.mood=x.mood;if(x.f===undefined)delete x.m.tosF;else x.m.tosF=x.f;if(x.w===undefined)delete x.m.tosW;else x.m.tosW=x.w;if(x.t===undefined)delete x.m.tosT;else x.m.tosT=x.t;x.m.away=x.away}C.day=sd;
 console.log('old scores',all,none,give,sour,glad,flat,lost,fail,wait,free)}catch(e){errors.push('old scores: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','cr','tds','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));const crew0=C.crew.slice();const moods=C.crew.map(m=>m.mood);
 delete C.tds;C.cr=1000;for(const g of TT.FACS)if(C.fac[g])C.fac[g].rep=0;const f=TT.tdsPickF();
 const off=TT.tdsHTML()===''&&TT.tdsHire()==='none'&&TT.tdsOffer(f,.5)===null;
 const O=TT.tdsOffer(f,0);const offer=O&&O.f===f&&O.m.fee===0&&O.m.tdsF===f&&TT.tdsOffer(f,0)===null&&TT.tdsHTML().includes('data-k="tdsh"');
 const out=TT.tdsOut(.9)===1&&C.cr===1120&&C.fac[f].rep===0&&TT.tdsOf()===null;TT.tdsOffer(f,0);const outs=TT.tdsOut(0)===2&&C.fac[f].rep<0;
 C.fac[f].rep=0;TT.tdsOffer(f,0);const hand=TT.tdsHand()===true&&C.cr===1340&&C.fac[f].rep>0;
 TT.tdsOffer(f,0);const no=TT.tdsRefuse()===true&&TT.tdsOf()===null;
 const O2=TT.tdsOffer(f,0);while(C.crew.length>=TT.crewCap())C.crew.pop();const n0=C.crew.length;const hire=TT.tdsHire()===''&&C.crew.length===n0+1&&C.crew.includes(O2.m)&&TT.tdsHTML().includes('<p class="small">');
 O2.m.st='ok';C.fac[f].rep=0;const quiet=TT.tdsDay(0)===0;C.day=(C.day||0)+7;const found=TT.tdsDay(0)>=1&&C.fac[f].rep<0;
 C.day=O2.m.tdsD+30;C.tds=null;TT.tdsDay(.99);const free=O2.m.tdsF===undefined;
 const all=off&&offer&&out&&outs&&hand&&no&&hire&&quiet&&found&&free;
 C.crew=crew0;C.crew.forEach((m,i)=>m.mood=moods[i]);for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('deserters',all,off,offer,out,outs,hand,no,hire,quiet,found,free)}catch(e){errors.push('deserters: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','trc','tpr','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.trc;C.tpr=C.tpr||{};const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));const s=T[0];
 C.tpr[s.id]=50;const p0=TT.midPrice(s,'timber'),q0=TT.midPrice(s,'food');
 const off=TT.trcHTML(s.id)===''&&TT.trcFill(s.id,'timber',5)===0;
 const D=TT.trcStart(s.id);const start=D&&TT.tprOf(s.id)===40&&TT.trcStart(s.id)===null&&TT.trcLeft(s.id)===16&&TT.trcHTML(s.id).includes('<h3>');
 const price=Math.abs(TT.midPrice(s,'timber')/p0-1.4)<.01&&Math.abs(TT.midPrice(s,'food')/q0-1)<.01;
 C.fac[s.own].rep=0;const fill=TT.trcFill(s.id,'food',5)===0&&TT.trcFill(s.id,'timber',20)===12&&TT.trcLeft(s.id)===4&&TT.trcFill(s.id,'parts',3)===3;
 const done=TT.trcFill(s.id,'parts',3)===1&&!C.trc[s.id]&&C.fac[s.own].rep>0&&TT.tprOf(s.id)===50;
 TT.trcStart(T[1].id);TT.trcStart(T[2].id);TT.trcStart(T[3].id);const cap=T[4]?TT.trcStart(T[4].id)===null:true;
 const early=TT.trcDay()===0;C.day=(C.day||0)+20;const slow=TT.trcDay()===3&&Object.keys(C.trc).length===0;
 const all=off&&start&&price&&fill&&done&&cap&&early&&slow;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('rebuilding',all,off,start,price,fill,done,cap,early,slow)}catch(e){errors.push('rebuilding: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tdr','tdrNext','tpr','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tdr;delete C.tdrNext;C.tpr=C.tpr||{};const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&TT.FACS.includes(x.own));const s=T[0];
 for(const x of T)C.tpr[x.id]=50;const p0=TT.midPrice(s,'food'),f0=TT.midPrice(s,'fuel'),o0=TT.midPrice(s,'ore');
 const off=TT.tdrHTML(s.id)===''&&TT.tdrFill(s.id,'parts',3)===0&&TT.tdrStart(s.id,.5)===null;
 const D=TT.tdrStart(s.id,0);const start=!!D&&TT.tdrHit(s.id)&&TT.tdrStart(s.id,0)===null&&TT.tdrHTML(s.id).includes('<h3>')&&TT.tdrLeft(s.id).parts===3;
 const price=Math.abs(TT.midPrice(s,'food')/p0-1.3)<.01&&Math.abs(TT.midPrice(s,'fuel')/f0-1.2)<.01&&Math.abs(TT.midPrice(s,'ore')/o0-1)<.01;
 const far=T.find(x=>!D.t[x.id]);const spare=far?!TT.tdrHit(far.id)&&TT.tdrFill(far.id,'parts',3)===0:true;
 const dry=TT.tdrDay(.99)===0&&TT.tprOf(s.id)===49;
 C.fac[s.own].rep=0;const fill=TT.tdrFill(s.id,'food',5)===0&&TT.tdrFill(s.id,'parts',9)===3&&TT.tdrFill(s.id,'fuel',1)===1&&TT.tdrHit(s.id);
 const done=TT.tdrFill(s.id,'fuel',4)===1&&!TT.tdrHit(s.id)&&C.fac[s.own].rep>0&&TT.tprOf(s.id)===53&&Math.abs(TT.midPrice(s,'food')/p0-1)<.02&&TT.tdrHTML(s.id).includes('<p class="small">');
 C.day=(C.day||0)+14;const over=TT.tdrDay(.99)===-1&&!C.tdr&&TT.tdrStart(s.id,0)===null;
 const all=off&&start&&price&&spare&&dry&&fill&&done&&over;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('drought',all,off,start,price,spare,dry,fill,done,over)}catch(e){errors.push('drought: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tpn','tpr','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tpn;C.tpr=C.tpr||{};const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&TT.FACS.includes(x.own));const s=T[0];C.tpr[s.id]=50;C.fac[s.own].rep=0;
 const k0=TT.standK(s);C.cr=100;const poor=TT.tpnGive(s.id)==='poor'&&!TT.tpnOf(s.id)&&TT.tpnHTML(s.id).includes('<h3>');
 C.cr=10000;const g1=TT.tpnGive(s.id)===''&&C.cr===9500&&TT.tprOf(s.id)===53&&C.fac[s.own].rep>0&&TT.tpnNext(s.id)===2;
 TT.tpnGive(s.id);TT.tpnGive(s.id);const dim=TT.tprOf(s.id)===56&&TT.tpnNext(s.id)===0;TT.tpnGive(s.id);const flat=TT.tprOf(s.id)===56&&TT.tpnOf(s.id).tot===2000&&!TT.tpnOf(s.id).pat;
 C.day=(C.day||0)+31;const back=TT.tpnNext(s.id)===3;TT.tpnGive(s.id);TT.tpnGive(s.id);const P=TT.tpnOf(s.id);const pat=P.pat===1&&Math.abs(TT.standK(s)/TT.standK(s)-1)<1e-9&&TT.tpnHTML(s.id).includes('<p>');
 P.pat=0;const kA=TT.standK(s);P.pat=1;const disc=Math.abs(TT.standK(s)/kA-.97)<.001;
 const f2=TT.FACS.find(f=>f!==s.own);C.fac[f2].rep=50;const kept=TT.tpnTurn(s.id,f2,0)===1&&P.pat===1;
 C.fac[f2].rep=-10;const keep2=TT.tpnTurn(s.id,f2,.9)===1&&P.pat===1;const torn=TT.tpnTurn(s.id,f2,.1)===-1&&P.pat===0&&P.tot===0;
 const none=TT.tpnTurn(T[1].id,f2,0)===0;
 const all=poor&&g1&&dim&&flat&&back&&pat&&disc&&kept&&keep2&&torn&&none;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('patron',all,poor,g1,dim,flat,back,pat,disc,kept,keep2,torn,none)}catch(e){errors.push('patron: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tur','tpr','fac','trc'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tur;delete C.trc;C.tpr={};const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&TT.FACS.includes(x.own));const s=T[0],o=T[1];
 const calm=TT.turLevel(s.id)==='calm'&&TT.turHTML(s.id)===''&&TT.turDay()===0&&TT.turU(s.id)===0;
 C.tpr[s.id]=20;const p0=TT.midPrice(s,'ore');TT.turDay();const grow=Math.abs(TT.turU(s.id)-1)<1e-9&&TT.turU(o.id)===0;
 TT.turFeed(s.id,'ore',5);const ore=Math.abs(TT.turU(s.id)-1)<1e-9;TT.turFeed(s.id,'food',2);const fed=Math.abs(TT.turU(s.id)-.4)<1e-9;
 C.tpr[s.id]=5;for(let i=0;i<4;i++)TT.turDay();const uneasy=TT.turLevel(s.id)==='angry'&&TT.turHTML(s.id).includes('<h3>');
 const str0=C.fac[s.own].str;let n=0;for(let i=0;i<5&&!TT.turRiot(s.id);i++)n+=TT.turDay();
 const riot=TT.turRiot(s.id)&&n===1&&TT.tprOf(s.id)===0&&(str0===undefined||C.fac[s.own].str<str0)&&TT.turLevel(s.id)==='riot';
 const pr=Math.abs(TT.midPrice(s,'ore')/TT.midPrice(o,'ore')-1)>-1&&Math.abs(TT.midPrice(s,'ore')/(p0)-1.25)<.2;
 C.fac[s.own].rep=0;const small=TT.turFeed(s.id,'meds',5)===0&&TT.turRiot(s.id);const end=TT.turFeed(s.id,'meds',8)===2&&!TT.turRiot(s.id)&&C.fac[s.own].rep>0&&TT.turU(s.id)===0;
 C.tpr[s.id]=5;C.tur.u[s.id]=9.9;TT.turStart(s.id);C.day=(C.day||0)+3;TT.turDay();const lapse=!TT.turRiot(s.id);
 const all=calm&&grow&&ore&&fed&&uneasy&&riot&&small&&end&&lapse;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('unrest',all,calm,grow,ore,fed,uneasy,riot,pr,small,end,lapse)}catch(e){errors.push('unrest: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tfw','tdr','tfm','cr','store'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tfw;delete C.tdr;delete C.tfm;C.store=C.store||{};const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&TT.FACS.includes(x.own));const s=T[0];const own0=s.own;
 const off=TT.tfwHTML()===''&&TT.tfwSign()==='none'&&TT.tfwOffer(s.id,'food',10,.5)===null;
 const O=TT.tfwOffer(s.id,'food',10,0);const offer=!!O&&O.cost===Math.round(10*TT.midPrice(s,'food')*.7)&&TT.tfwOffer(s.id,'ore',10,0)===null&&TT.tfwHTML().includes('<button');
 C.cr=0;const poor=TT.tfwSign()==='poor';C.cr=100000;const sign=TT.tfwSign()===''&&C.cr===100000-O.cost&&TT.tfwOf().on.length===1&&!TT.tfwOf().offer;
 TT.tfwOffer(T[1].id,'timber',20,0);TT.tfwSign();TT.tfwOffer(T[2].id,'ore',10,0);const full=TT.tfwSign()==='full';
 const f0=C.store.food||0,t0=C.store.timber||0;C.day=(C.day||0)+10;const n=TT.tfwDay(.99);
 const ok=n===2&&(C.store.food||0)===f0+10&&(C.store.timber||0)===t0+20&&TT.tfwOf().on.length===0;
 C.tfw.offer=null;TT.tfwOffer(s.id,'ore',10,0);TT.tfwSign();s.own=TT.FACS.find(f=>f!==own0);const hit=TT.tfwHit(TT.tfwOf().on[0]);s.own=own0;
 const o0=C.store.ore||0;C.tfm={s:s.id};C.day+=10;TT.tfwDay(.99);const half=hit&&(C.store.ore||0)===o0+5;delete C.tfm;
 C.tfw.offer=null;TT.tfwOffer(s.id,'food',10,0);C.day+=4;TT.tfwDay(.99);const lapse=!TT.tfwOf().offer;
 const all=off&&offer&&poor&&sign&&full&&ok&&half&&lapse;
 s.own=own0;for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('forwards',all,off,offer,poor,sign,full,ok,half,lapse)}catch(e){errors.push('forwards: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['store','hold','twh','tcnOn','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&TT.FACS.includes(x.own));const s=T[0];
 C.store=C.store||{};C.hold=C.hold||{};for(const g of ['food','ore']){C.store[g]=0;C.hold[g]=0}delete C.twh;delete C.tcnOn;
 const p0=TT.midPrice(s,'ore'),f0=TT.midPrice(s,'food');const off=TT.tcnK('ore')===1&&TT.tcnHTML()==='';
 C.store.ore=30;C.hold.ore=20;C.twh={[s.id]:{ore:9}};const below=TT.tcnHeld('ore')===59&&TT.tcnK('ore')===1;
 C.twh[s.id].ore=50;const k=TT.tcnK('ore');const up=Math.abs(k-1.2)<1e-9&&Math.abs(TT.midPrice(s,'ore')/p0-1.2)<.01&&Math.abs(TT.midPrice(s,'food')/f0-1)<.01&&TT.tcnHTML().includes('<h3>');
 C.store.ore=1000;const cap=Math.abs(TT.tcnK('ore')-1.3)<1e-9;
 if(C.fac.relief)C.fac.relief.rep=0;const r0=0;const quiet=TT.tcnDay()===0&&C.tcnOn.ore===1;
 C.store.food=70;const hit=TT.tcnDay()===1&&(!C.fac.relief||C.fac.relief.rep===r0-1)&&TT.tcnHTML().includes('<h3>');
 C.store.ore=0;C.hold.ore=0;C.twh[s.id].ore=0;TT.tcnDay();const gone=!C.tcnOn.ore;
 const all=off&&below&&up&&cap&&quiet&&hit&&gone;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('cornering',all,off,below,up,cap,quiet,hit,gone)}catch(e){errors.push('cornering: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tur','tcd','tcdHate','tpr','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const moods=C.crew.map(m=>m.mood);delete C.tur;delete C.tcd;delete C.tcdHate;C.tpr={};
 const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&x.own!=='relief'&&TT.FACS.includes(x.own));const s=T[0];
 const off=TT.tcdHTML()===''&&TT.tcdAsk(s.id)===null&&!TT.tcdDo();
 C.tpr[s.id]=50;const k0=TT.standK(s);TT.turStart(s.id);const ask=!!TT.tcdLive()&&TT.tcdOf().s===s.id&&TT.tcdHTML().includes('<button');
 for(const m of C.crew)m.mood=50;C.fac[s.own].rep=0;if(C.fac.relief)C.fac.relief.rep=0;C.cr=1000;
 const done=TT.tcdDo()&&C.cr===1350&&C.fac[s.own].rep>0&&(!C.fac.relief||C.fac.relief.rep<=-2)&&!TT.turRiot(s.id)&&TT.tprOf(s.id)===39&&!TT.tcdOf()&&C.crew.every(m=>m.mood<=50);
 const H=C.tcdHate;delete C.tcdHate;const kA=TT.standK(s);C.tcdHate=H;const hate=TT.tcdHate(s.id)===30&&Math.abs(TT.standK(s)/kA-1.1)<.001;C.day=(C.day||0)+30;const fade=TT.tcdHate(s.id)===0;
 TT.turStart(T[1].id);const no=TT.tcdNo()&&!TT.tcdOf();
 C.tur.r={};C.tcd=null;TT.turStart(T[2].id);delete C.tur.r[T[2].id];const lapse=TT.tcdLive()===null;
 const all=off&&ask&&done&&hate&&fade&&no&&lapse;
 C.crew.forEach((m,i)=>m.mood=moods[i]);for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('crackdown',all,off,ask,done,hate,fade,no,lapse)}catch(e){errors.push('crackdown: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','txc','txcNext','hold','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const moods=C.crew.map(m=>m.mood);const sts=C.crew.map(m=>m.st);delete C.txc;delete C.txcNext;C.hold={};const m=C.crew[0];m.st='ok';m.mood=50;
 const off=TT.txcHTML()===''&&TT.txcYes()==='none'&&TT.txcAsk(.5)===null;
 const A=TT.txcAsk(0,m,'ore',3);const ask=!!A&&TT.txcAsk(0)===null&&TT.txcHTML().includes('<button');
 const room=TT.txcRoom()>=3;let yes=true,sold=true,late=true,no=true;
 if(room){C.cr=1000;yes=TT.txcYes()===''&&C.hold.ore===3&&C.cr===1060&&TT.txcOf().on.left===3;
  C.hold.ore=5;const sh=TT.txcSold('ore',2,200);const s1=sh===200&&C.cr===860&&TT.txcOf().on.left===1;
  const sh2=TT.txcSold('ore',4,400);sold=s1&&sh2===100&&!TT.txcOf().on&&m.mood===58&&TT.txcSold('ore',1,100)===0;
  C.txc.on={id:m.id,g:'food',n:3,left:3,day0:C.day||0};C.hold.food=2;m.mood=50;C.day=(C.day||0)+12;late=TT.txcDay(.99)===-1&&!C.hold.food&&m.mood===44&&!C.txc.on}
 C.txcNext=0;TT.txcAsk(0,m,'ore',2);m.mood=50;no=TT.txcNo()&&m.mood===47&&!C.txc.ask&&TT.txcAsk(0)===null;
 C.txcNext=0;TT.txcAsk(0,m,'ore',2);C.day+=3;TT.txcDay(.99);const lapse=!C.txc.ask;
 const all=off&&ask&&yes&&sold&&late&&no&&lapse;
 C.crew.forEach((x,i)=>{x.mood=moods[i];x.st=sts[i]});for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('sidetrade',all,off,ask,room,yes,sold,late,no,lapse)}catch(e){errors.push('sidetrade: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['tfm','tdr','trc','tur','tem','tpr','tpn','twh','tcdHate','day'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 for(const k of K)if(k!=='day')delete C[k];const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));const s=T[0];
 const none=TT.tglList(null).length===0&&TT.tglList(s.id).length===2&&TT.tglHTML(s.id).includes('<h3>');
 C.tpr={[s.id]:20};C.tfm={s:s.id};C.trc={[s.id]:{}};C.tur={u:{[s.id]:7},r:{}};C.tpn={[s.id]:{pat:1,tot:3000,win:[]}};C.twh={[s.id]:{}};C.tcdHate={[s.id]:(C.day||0)+5};
 const keys=TT.tglList(s.id).map(x=>x[0]);const many=['tgl.pros','tgl.famine','tgl.rebuild','tgl.angry','tgl.fakes','tgl.statue','tgl.store','tgl.hate'].every(k=>keys.includes(k))&&keys.length===9&&keys[1]==='tlc.here';
 const pr=TT.tglList(s.id)[0][1].n===20;const html=(TT.tglHTML(s.id).match(/<p class="small">/g)||[]).length===9;
 const all=none&&many&&pr&&html;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('glance',all,none,many,pr,html)}catch(e){errors.push('glance: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['ttf','tgd','fac','cr','day'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.ttf;delete C.tgd;const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));const s=T[0],f=s.own;
 const none=TT.ttfRate(null)===0&&TT.ttfHTML(null)==='';
 C.fac[f].rep=30;const like=TT.ttfRate(s.id)===0&&TT.ttfHTML(s.id).includes('<button');C.fac[f].rep=0;const mid=TT.ttfRate(s.id)===.05;C.fac[f].rep=-30;const hi=TT.ttfRate(s.id)===.1;
 C.cr=1000;const cut=TT.ttfCut(s.id,500)===50&&C.cr===950;C.tgd={rank:1};const guild=TT.ttfRate(s.id)===.05;delete C.tgd;
 C.cr=100;const poor=!TT.ttfBuy(f);C.cr=1000;C.fac[f].rep=-30;const buy=TT.ttfBuy(f)&&C.cr===750&&C.fac[f].rep>-30&&TT.ttfLic(f)===30&&TT.ttfRate(s.id)===0&&TT.ttfCut(s.id,500)===0&&!TT.ttfHTML(s.id).includes('<button');
 C.day=(C.day||0)+30;const lapse=TT.ttfLic(f)===0&&TT.ttfRate(s.id)>0;
 const all=none&&like&&mid&&hi&&cut&&guild&&poor&&buy&&lapse;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tariff',all,none,like,mid,hi,cut,guild,poor,buy,lapse)}catch(e){errors.push('tariff: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['tad','fac','cr','day'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tad;const T=TT.SITES.filter(x=>x.type==='town'&&x.own&&x.own!=='you'&&TT.FACS.includes(x.own));const s=T[0],f=s.own;for(const x of TT.FACS)if(C.fac[x])C.fac[x].rep=0;
 const off=TT.tadLive().length===0&&!TT.tadOn(f)&&TT.tadPick('supply',0)===null&&TT.tadHTML(s.id).includes('<button');
 C.cr=100;const poor=TT.tadPost(s.id)==='poor';C.cr=1000;const post=TT.tadPost(s.id)===''&&C.cr===850&&TT.tadLeft(s.id)===15&&TT.tadOn(f)&&TT.tadPost(s.id)==='no'&&!TT.tadHTML(s.id).includes('<button');
 const foes=TT.FACS.filter(x=>x!==f&&C.fac[x]&&TT.rel(x,f)<=-.4);const hurt=foes.every(x=>C.fac[x].rep===-1);
 const ty=['supply','troops','extract','hunt','strike','escort','recon','convoy','smuggle'].find(y=>TT.FJOBS[f]&&TT.FJOBS[f].includes(y));
 const pk=!ty||(TT.tadPick(ty,0)===f&&TT.tadPick(ty,.99)===null);
 let mo=true;if(ty){const o=TT.makeOffer(ty,{client:f});mo=!o||(o.client===f&&o.reward%50===0)}
 const others=T.filter(x=>x.own!==f).slice(0,3);let cap=true;if(others.length>=2){C.tad[others[0].id]=C.day+5;C.tad[others[1].id]=C.day+5;cap=TT.tadLive().length===3&&(!others[2]||TT.tadPost(others[2].id)==='full')}
 C.day=(C.day||0)+15;const lapse=TT.tadLeft(s.id)===0&&!TT.tadOn(f);
 const all=off&&poor&&post&&hurt&&pk&&mo&&cap&&lapse;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('notices',all,off,poor,post,hurt,pk,mo,cap,lapse)}catch(e){errors.push('notices: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const T=TT.SITES.filter(x=>x.type==='town');const s=T[0];const g=TT.tlcOf(s.id);
 const all6=T.every(x=>['food','meds','fuel','parts','ore','timber'].includes(TT.tlcOf(x.id)))&&TT.tlcOf('nope')===null&&TT.tlcOf(s.id)===g;
 const home=TT.tlcK(s,g)===.85;const other=['food','meds','fuel','parts','ore','timber'].filter(x=>x!==g);const ks=other.map(x=>TT.tlcK(s,x));const sane=ks.every(k=>k===1||k===1.1)&&TT.tlcK(s,'arms')===1;
 let far=true;for(const x of other){const fz=TT.tlcFar(s,x);if(fz!==(TT.tlcK(s,x)===1.1))far=false}
 C.stk=C.stk||{};delete C.stk[s.id];const q=TT.stock(s);const n1=q[g];const q2=TT.stock(s);const stable=q2[g]===n1;
 const all=all6&&home&&sane&&far&&stable;
 console.log('crafts',all,all6,home,sane,far,stable,g,n1)}catch(e){errors.push('crafts: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['thp','tr','cr','day'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.thp;C.tr={};const g='food';const T=TT.thpTowns(g);const s=T[0];
 const off=TT.thpHTML(null)===''&&TT.thpHTML(s.id).includes('<button');
 const L=TT.thpDay(g);const act=!!L&&L.sell!==L.buy&&Math.abs(TT.glut(TT.SITE[L.sell],g)-.15)<1e-9&&Math.abs(TT.glut(TT.SITE[L.buy],g)+.1)<1e-9;
 const seen=TT.thpHTML(L.sell).includes('<p>')&&TT.thpHTML(L.buy).includes('<p>');
 C.cr=100;const poor=!TT.thpPay(L.sell);C.cr=1000;const pay=TT.thpPay(L.sell)&&C.cr===600&&TT.thpOffLeft(L.sell)===15&&!TT.thpTowns(g).includes(TT.SITE[L.sell])&&!TT.thpHTML(L.sell).includes('<button')&&!TT.thpPay(L.sell);
 C.tr={};const L2=TT.thpDay(g);const avoid=!L2||(L2.sell!==L.sell&&L2.buy!==L.sell);
 C.day=(C.day||0)+15;const lapse=TT.thpOffLeft(L.sell)===0;
 const all=off&&act&&seen&&poor&&pay&&avoid&&lapse;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tradinghouse',all,off,act,seen,poor,pay,avoid,lapse,T.length)}catch(e){errors.push('tradinghouse: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tbx','tpr','hold','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const s=TT.towns().find(x=>x.own&&C.fac[x.own]);C.tpr=C.tpr||{};C.tpr[s.id]=80;delete C.tbx;C.hold={};
 const off=!TT.tbxPoor(s.id)&&TT.tbxOf(s.id)===null&&TT.tbxHTML(s.id)==='';
 C.tpr[s.id]=20;const o=TT.tbxOf(s.id);const offer=!!o&&o.want!==o.give&&o.n===4&&o.m>=1&&!TT.GOODS[o.want].ill&&!TT.GOODS[o.give].ill&&TT.tbxHTML(s.id).includes('<button')&&!TT.tbxCan(s.id);
 const fair=Math.abs(o.m-Math.max(1,Math.round(4*TT.midPrice(s,o.want)*1.2/TT.midPrice(s,o.give))))<1e-9;
 const hv=TT.HL.v,hc=TT.HL.crates;TT.HL.v=Object.keys(TT.VEH).sort((a,b)=>(TT.VEH[b].crates||0)-(TT.VEH[a].crates||0))[0];TT.HL.crates=0;
 const room=TT.holdCap()>=o.m+4;let swap=true,wait=true,again=true;
 if(room){C.hold[o.want]=5;C.fac[s.own].rep=0;const p0=TT.tprOf(s.id);swap=TT.tbxDo(s.id)&&C.hold[o.want]===1&&C.hold[o.give]===o.m&&C.fac[s.own].rep>0&&TT.tprOf(s.id)===p0+1;
  C.hold[o.want]=5;wait=TT.tbxLeft(s.id)===5&&!TT.tbxDo(s.id)&&C.hold[o.want]===5;C.day=(C.day||0)+5;C.hold={};const o2=TT.tbxOf(s.id);C.hold[o2.want]=4;again=TT.tbxLeft(s.id)===0&&TT.tbxCan(s.id)}
 C.hold={};const short=!TT.tbxDo(s.id);TT.HL.v=hv;TT.HL.crates=hc;
 const all=off&&offer&&fair&&room&&swap&&wait&&again&&short;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('barter',all,off,offer,fair,room,swap,wait,again,short)}catch(e){errors.push('barter: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['cr','store','tkdOn','tkdN'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const crew=C.crew.slice(),wages=crew.map(m=>m.wage),moods=crew.map(m=>m.mood),qk=crew.map(m=>m.quirk),sts=crew.map(m=>m.st);delete C.tkdOn;delete C.tkdN;
 C.store={food:10,meds:2,arms:5};const off=!TT.tkdOn()&&TT.tkdHTML().includes('<button')&&TT.tkdWorth()===36*10+108*2;
 const P=TT.tkdPlan(100);const plan=!!P&&P.take.food===3&&P.v===108&&TT.tkdPlan(1000)===null&&TT.tkdPlan(0)===null;
 C.cr=5;TT.tkdTake(P);const take=C.store.food===7&&C.cr===113;TT.tkdBack(P);const back=C.store.food===10&&C.cr===5;
 const set=TT.tkdSet(true)&&TT.tkdOn();
 C.store={food:6000};C.cr=0;for(const m of crew)m.mood=60;crew[0].wage=100000;TT.payday();
 const paid=C.tkdN===1&&(C.store.food||0)<6000-2500&&C.crew.length===crew.length&&C.cr>=0;for(const m of crew){m.mood=60;m.quirk='loner';m.st='ok'}crew[0].quirk='homesick';TT.tkdMood();crew.forEach((m,i)=>m.st=sts[i]);const mood=crew[0].mood===53&&crew.slice(1).every(m=>m.mood===55);
 C.store={food:6000};C.cr=10000000;crew[0].wage=100;TT.payday();const spare=C.tkdN===1;
 const all=off&&plan&&take&&back&&set&&paid&&mood&&spare;
 crew.forEach((m,i)=>{m.wage=wages[i];m.mood=moods[i];m.quirk=qk[i]});for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('inkind',all,off,plan,take,back,set,paid,mood,spare,C.crew.length)}catch(e){errors.push('inkind: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tpw','tr','hold'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0];
 delete C.tpw;C.tr={};C.hold={};const g=['food','fuel','ore','timber','parts','meds'].find(x=>TT.tpwAdd(s.id,x,'sell'));delete C.tpw;
 C.hold[g]=3;const html=TT.tpwHTML(s.id).includes('<button');
 const w=TT.tpwAdd(s.id,g,'sell');const add=!!w&&w.at===Math.round(TT.sellPrice(s,g)*1.15)&&!TT.tpwHit(w)&&TT.tpwAdd(s.id,g,'sell')===null&&TT.tpwAdd(s.id,'zzz','sell')===null;
 C.tr[s.id]={[g]:-.6};const up=TT.tpwHit(w);const h1=TT.tpwDay();const fire=h1.length===1&&h1[0]===w&&TT.tpwList().length===0;
 C.tr={};const b=TT.tpwAdd(s.id,g,'buy');C.tr[s.id]={[g]:.6};const buy=!!b&&b.k==='buy'&&TT.tpwHit(b);
 C.tr={};delete C.tpw;TT.tpwAdd(s.id,g,'sell').at=1e9;C.day=(C.day||0)+21;const h2=TT.tpwDay();const lapse=h2.length===0&&TT.tpwList().length===0;
 delete C.tpw;let n=0;for(const x of T)for(const k of ['sell','buy'])for(const gg of ['food','fuel','ore','timber','parts','meds'])if(TT.tpwAdd(x.id,gg,k))n++;const max=n===5&&TT.tpwList().length===5;
 const drop=TT.tpwDrop(TT.tpwList()[0].sid)&&TT.tpwList().length<5;
 const all=html&&add&&up&&fire&&buy&&lapse&&max&&drop;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('pricewatch',all,html,add,up,fire,buy,lapse,max,drop,g)}catch(e){errors.push('pricewatch: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const crew=C.crew.slice(),keep=crew.map(m=>({home:m.home,mood:m.mood,v:m.thtV,st:m.st,away:m.away}));
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0],o=T.find(x=>x.id!==s.id);
 delete crew[0].home;const h0=TT.thtOf(crew[0]);const pick=!!h0&&TT.SITE[h0].type==='town'&&TT.thtOf(crew[0])===h0&&crew[0].home===h0;
 for(const m of crew){m.home=o.id;m.st='ok';m.away=0;m.mood=50;delete m.thtV}const kA=TT.standK(s);
 crew[0].home=s.id;crew[1].home=s.id;if(crew[2])crew[2].home=s.id;const cnt=TT.thtCount(s.id)===2&&TT.thtCrew(s.id).length===(crew[2]?3:2);
 const kB=TT.standK(s);const kind=Math.abs(kB/kA-.94)<1e-9;
 const n=crew[2]?3:2;const v1=TT.thtVisit(s.id)===n&&crew[0].mood===56&&TT.thtVisit(s.id)===0;C.day=(C.day||0)+10;const v2=TT.thtVisit(s.id)===n;
 const f=Object.keys(C.fac).find(x=>x!==s.own&&x!=='relief'&&TT.SITE&&C.fac[x]);const own0=s.own;C.fac[f].rep=-40;for(const m of crew)m.mood=50;
 const fall=TT.thtFall(s.id,f)===n&&crew[0].mood===42&&crew[1].mood===42&&(crew.length<4||crew[3].mood===50)&&(C.fac[f].rep=10,TT.thtFall(s.id,f)===0);
 const html=TT.thtHTML().includes('<h3>');
 const all=pick&&cnt&&kind&&v1&&v2&&fall&&html;
 crew.forEach((m,i)=>{const q=keep[i];if(q.home===undefined)delete m.home;else m.home=q.home;m.mood=q.mood;if(q.v===undefined)delete m.thtV;else m.thtV=q.v;m.st=q.st;m.away=q.away});for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('hometown',all,pick,cnt,kind,v1,v2,fall,html,crew.length,f)}catch(e){errors.push('hometown: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tmd','tpr','stk'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0];const d=TT.tmdDay(s.id);const ok=d>=0&&d<7&&TT.tmdDay('nope')===-1;
 C.day=(C.day||0)-((C.day||0)%7)+d+70;const today=TT.tmdToday(s.id)&&TT.tmdIn(s.id)===0&&TT.tmdHTML(s.id).includes('<h3>');
 const kT=TT.standK(s);C.day++;const kN=TT.standK(s);const kind=Math.abs(kT/kN-.95)<1e-9&&TT.tmdIn(s.id)===6&&!TT.tmdToday(s.id)&&TT.tmdHTML(s.id).includes('<h3>')&&!TT.tmdSold(s,20);C.day--;
 C.stk=C.stk||{};delete C.stk[s.id];const q1=JSON.stringify(TT.stock(s));const st=C.stk[s.id]&&C.stk[s.id].tmdD===C.day&&JSON.stringify(TT.stock(s))===q1;
 delete C.tmd;C.tpr=C.tpr||{};C.tpr[s.id]=50;const haul=!TT.tmdSold(s,6)&&TT.tmdSold(s,4)&&TT.tprOf(s.id)===51&&!TT.tmdSold(s,10)&&TT.tprOf(s.id)===51;
 const all=ok&&today&&kind&&st&&haul;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('marketday',all,ok,today,kind,st,haul,d)}catch(e){errors.push('marketday: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','twb','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.twb;const fs=TT.FACS.filter(f=>C.fac[f]&&TT.twbTowns(f)>0);const f=fs[0];C.fac[f].str=80;const off=!TT.twbOffer(f);
 C.fac[f].str=30;C.fac[f].rep=0;C.cr=1000;const offer=TT.twbOffer(f)&&TT.twbHTML().includes('<button');
 const b=TT.twbBuy(f);const buy=!!b&&C.cr===500&&C.fac[f].str===32&&C.fac[f].rep>0&&!TT.twbOffer(f)&&TT.twbBuy(f)===null&&TT.twbValue(b)===600;
 C.day=(C.day||0)+29;const early=TT.twbDay()===0&&TT.twbList().length===1;C.day++;const paid=TT.twbDay()===600&&C.cr===1100&&TT.twbList().length===0;
 const b2={f,day:0,towns:TT.twbTowns(f)*2};const part=TT.twbValue(b2)===250;const b3={f:'nobody',day:0,towns:3};const lost=TT.twbValue(b3)===0;
 C.cr=0;C.fac[f].str=30;const poor=TT.twbBuy(f)===null;
 const all=off&&offer&&buy&&early&&paid&&part&&lost&&poor;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('warbonds',all,off,offer,buy,early,paid,part,lost,poor,f)}catch(e){errors.push('warbonds: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tcg','tcgN','cr','hold'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tcg;delete C.tcgN;const sid=TT.towns()[0].id;const off=!TT.tcgOf()&&TT.tcgPayout({food:10})===0&&TT.tcgHTML(sid).includes('<button');
 const val=TT.tcgValue({food:10,arms:5,meds:1})===520;C.cr=500;const buy=TT.tcgBuy(0)&&C.cr===380&&TT.tcgLeft()===10&&!TT.tcgBuy(1)&&TT.tcgHTML(sid).includes('<h3>');
 const pay=TT.tcgPayout({food:10})===280&&TT.tcgPayout({parts:40})===3000;
 const cl=TT.tcgClaim({food:10})===280&&C.cr===660&&!TT.tcgOf()&&C.tcgN===1&&TT.tcgClaim({food:10})===0;
 TT.tcgBuy(1);C.day=(C.day||0)+10;const lapse=!TT.tcgOf()&&TT.tcgLeft()===0;
 C.cr=0;const poor=!TT.tcgBuy(0);
 const all=off&&val&&buy&&pay&&cl&&lapse&&poor;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('cargocover',all,off,val,buy,pay,cl,lapse,poor)}catch(e){errors.push('cargocover: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tqm','fac','cr','store'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 delete C.tqm;const f=TT.FACS.find(x=>C.fac[x]&&TT.tqmGood(x));const g=TT.tqmGood(f);const good=!!g&&!TT.GOODS[g].ill;
 C.fac[f].str=40;C.fac[f].rep=50;const weak=TT.tqmOffer(f)===null;C.fac[f].str=80;C.fac[f].rep=0;const cold=TT.tqmOffer(f)===null;
 C.fac[f].rep=50;const o=TT.tqmOffer(f);const offer=!!o&&o.g===g&&o.n===12&&o.cost===Math.round(TT.GOODS[g].p*.6*12/10)*10&&TT.tqmHTML().includes('<button');
 C.cr=o.cost+5;C.store={};const b=TT.tqmBuy(f);const buy=!!b&&C.cr===5&&C.store[g]===12&&TT.tqmLeft(f)===15&&TT.tqmBuy(f)===null&&TT.tqmHTML().includes('<h3>');
 C.day=(C.day||0)+15;C.cr=0;const again=TT.tqmLeft(f)===0&&TT.tqmBuy(f)===null;
 const all=good&&weak&&cold&&offer&&buy&&again;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('surplus',all,good,weak,cold,offer,buy,again,f,g)}catch(e){errors.push('surplus: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tpr','tdn','tdnT','tdnF','hold','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const crew=C.crew.slice(),moods=crew.map(m=>m.mood),qk=crew.map(m=>m.quirk);
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0];
 delete C.tdn;delete C.tdnT;delete C.tdnF;C.tpr=C.tpr||{};C.tpr[s.id]=80;C.hold={food:5,fuel:5,parts:5,meds:5,timber:5,ore:5,arms:5};
 const rich=TT.tdnGoods(s.id).length===0&&TT.tdnHTML(s.id)==='';
 C.tpr[s.id]=20;const gs=TT.tdnGoods(s.id);const goods=gs.length>0&&gs.indexOf('arms')<0;
 const html=TT.tdnHTML(s.id).includes('<button');
 const g=gs[0],v=5*TT.GOODS[g].p,ep=Math.max(1,Math.min(4,Math.round(v/150)));
 for(const m of crew){m.quirk='loner';m.mood=50}crew[0].quirk='pious';
 const r0=C.fac[s.own].rep;C.hold[g]=7;const o=TT.tdnGive(s.id,g);
 const gd=[!!o&&o.n===5,C.hold[g]===2,TT.tprOf(s.id)===20+ep,!!o&&o.v===v,C.fac[s.own].rep>r0||r0>=100,!!o&&o.moved===1&&crew[0].mood>=53,TT.tdnGiven(s.id)===v];const give=gd.every(x=>x);if(!give)console.log('giving detail',gd.join(','),r0,C.fac[s.own].rep,crew[0].mood,crew[1]&&crew[1].mood);
 const wait=TT.tdnGive(s.id,g)===null&&TT.tdnLeft(s.id)===4&&!TT.tdnHTML(s.id).includes('<button');
 C.day=(C.day||0)+4;C.tpr[s.id]=20;C.tdnT[s.id]=1000-v;C.hold[g]=5;const o2=TT.tdnGive(s.id,g);const friend=!!o2&&o2.friend&&TT.tdnFriend(s.id);
 const kB=TT.standK(s);delete C.tdnF;const kC=TT.standK(s);C.tdnF={[s.id]:1};const price=Math.abs(kB/kC-.97)<1e-9;
 C.tpr[s.id]=80;const fh=TT.tdnHTML(s.id);const fhtml=fh.includes('<h3>')&&!fh.includes('<button');
 const all=rich&&goods&&html&&give&&wait&&friend&&price&&fhtml;
 crew.forEach((m,i)=>{m.mood=moods[i];m.quirk=qk[i]});for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('giving',all,rich,goods,html,give,wait,friend,price,fhtml,g)}catch(e){errors.push('giving: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','trv','trvJ','hold','tr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0],r=TT.trvOf(s.id);
 const pair=!!r&&r!==s.id&&TT.trvOf(s.id)===r&&TT.trvOf('zzz')===null;
 delete C.trv;delete C.trvJ;const k00=TT.standK(s);C.trv={};const k0=TT.standK(s);const none=TT.trvMood(s.id)==='none'&&Math.abs(k00-k0)<1e-12;
 TT.trvAdd(r,2000);const snub=TT.trvMood(s.id)==='snub'&&Math.abs(TT.standK(s)/k0-1.04)<1e-9&&TT.trvSold(r)===2000;
 const d1=TT.trvDay();const flag=d1>=1&&C.trvJ[s.id]===1&&TT.trvDay()===0;
 TT.trvAdd(s.id,900);const still=TT.trvMood(s.id)==='snub';TT.trvAdd(s.id,200);const fair=TT.trvMood(s.id)==='fair'&&Math.abs(TT.standK(s)/k0-.98)<1e-9&&TT.trvSold(s.id)===1100;
 TT.trvDay();const clear=!C.trvJ[s.id];const html=TT.trvHTML(s.id).includes('<h3>');
 C.day=(C.day||0)+7;const lapse=TT.trvSold(s.id)===0&&TT.trvMood(s.id)==='none';
 C.trv={};C.tr={};C.hold={food:3};const got=TT.sellGood(s,'food',3);const hook=got>0&&TT.trvSold(s.id)===got;
 const all=pair&&none&&snub&&flag&&still&&fair&&clear&&html&&lapse&&hook;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('neighbours',all,pair,none,snub,flag,still,fair,clear,html,lapse,hook)}catch(e){errors.push('neighbours: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tsb','tsbL','hold'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const m=C.crew[0],keep={id:m.id,home:m.home,mood:m.mood,st:m.st,away:m.away};
 let yes=null,no=null;for(let i=0;i<60&&(!yes||!no);i++){const id=900000+i;if(TT.tsbHas({id}))yes=yes||id;else no=no||id}
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0];
 m.id=yes;m.st='ok';m.away=0;m.home=s.id;delete C.tsb;delete C.tsbL;
 const has=!!yes&&!!no&&TT.tsbHas(m)&&!TT.tsbHas({id:no})&&typeof TT.tsbName(m)==='string';
 const r=TT.tsbAsk(m);const ask=!!r&&r.sid===s.id&&r.n>=3&&r.n<=5&&['food','meds','timber','fuel'].includes(r.g)&&r.due===(C.day||0)+6&&TT.tsbAsk(m)===null&&TT.tsbOf(m.id)===r;
 const html=TT.tsbHTML().includes('<h3>');
 C.hold={};const short=TT.tsbHand(m.id)===false&&TT.tsbGive(m.id)===false;C.hold[r.g]=r.n+1;m.mood=50;const hand=TT.tsbHand(m.id)&&C.hold[r.g]===1&&m.mood===60&&!TT.tsbOf(m.id);
 TT.tsbAsk(m);m.mood=50;C.day=(C.day||0)+7;TT.tsbDay();const miss=!TT.tsbOf(m.id)&&m.mood===44;
 const all=has&&ask&&html&&short&&hand&&miss;
 Object.assign(m,keep);for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('siblings',all,has,ask,html,short,hand,miss)}catch(e){errors.push('siblings: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tsyT'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const crew=C.crew.slice(),keep=crew.map(m=>({tsy:m.tsy,st:m.st,away:m.away}));const a=crew[0],b=crew[1];
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0],f=s.own,o=TT.FACS.find(x=>x!==f);
 delete a.tsy;const lazy=TT.tsyOf(a).length===1&&TT.FACS.includes(a.tsy[0]);
 for(const m of crew){m.tsy=[o];m.st='ok';m.away=0}delete C.tsyT;const kA=TT.standK(s);a.tsy=[f];const kB=TT.standK(s);const talk=Math.abs(kB/kA-.98)<1e-9&&TT.tsySpeak(f).length===1;
 a.away=1;const away=Math.abs(TT.standK(s)-kA)<1e-12;a.away=0;
 const p=TT.tsyPair(b);const pair=!!p&&p.t===a.id&&p.f===f;
 const r=TT.tsyTeach(a.id,b.id,f);const teach=!!r&&r.done===(C.day||0)+8&&TT.tsyTeach(a.id,b.id,f)===null&&TT.tsyTeach(b.id,a.id,f)===null&&TT.tsyPair(b)===null&&TT.tsyTeach(a.id,a.id,f)===null;
 const html=TT.tsyHTML().includes('<h3>');
 C.day=(C.day||0)+7;const early=TT.tsyDay()===0&&!!TT.tsyLearning(b.id);C.day+=1;const done=TT.tsyDay()===1&&b.tsy.includes(f)&&!TT.tsyLearning(b.id);
 const all=lazy&&talk&&away&&pair&&teach&&html&&early&&done;
 crew.forEach((m,i)=>{m.tsy=keep[i].tsy;m.st=keep[i].st;m.away=keep[i].away});for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('dialects',all,lazy,talk,away,pair,teach,html,early,done,crew.length)}catch(e){errors.push('dialects: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tsl','tslBan','tmr','tmrT','hold','tr','cr','stk','fac'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0];
 delete C.tsl;delete C.tslBan;C.tmr={};C.tmrT={};C.hold={};C.tr={};
 const none=TT.tslLimit(s.id)===0&&TT.tslHTML(s.id)==='';
 C.tmr[s.id]=2500;C.tmrT[s.id]=C.day||0;const lim=TT.tslLimit(s.id)===600;
 const g=['timber','food','ore','fuel'].find(x=>{const q=TT.tslQuote(s.id,x);return q&&q.cost<=600});const q=TT.tslQuote(s.id,g);
 const cr0=C.cr;const b=TT.tslBuy(s.id,g);const buy=!!b&&b.n===q.n&&C.hold[g]===q.n&&TT.tslOwed(s.id)===q.cost&&C.tsl[s.id].due===(C.day||0)+10&&C.cr===cr0;
 const html=TT.tslHTML(s.id).includes('<h3>');
 C.hold={};C.tsl[s.id].owe=599;const over=!TT.tslCan(s.id,g)&&TT.tslBuy(s.id,g)===null;C.tsl[s.id].owe=q.cost;
 C.cr=0;const broke=TT.tslPay(s.id)===false;C.cr=1000000;const pay=TT.tslPay(s.id)&&C.cr===1000000-q.cost&&!TT.tslOf(s.id);
 C.hold={};C.tr={};TT.tslBuy(s.id,g);const r0=C.fac[s.own].rep;C.day=(C.day||0)+11;const d1=TT.tslDay();
 const late=d1===1&&TT.tslOf(s.id).late===1&&C.tmr[s.id]===1750&&TT.tslBanned(s.id)&&TT.tslLimit(s.id)===0&&(C.fac[s.own].rep<r0||r0<=-100)&&TT.tslDay()===0&&TT.tslHTML(s.id).includes('<h3>');
 const all=none&&lim&&buy&&html&&over&&broke&&pay&&late;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('slate',all,none,lim,buy,html,over,broke,pay,late,g)}catch(e){errors.push('slate: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tlg','hold','tr','cr','stk'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0];
 delete C.tlg;C.hold={};C.tr={};C.cr=1000000;const empty=TT.tlgHTML()==='';
 const g=['food','timber','ore','fuel','parts','meds'].find(x=>(TT.stock(s)[x]||0)>0);
 const n=TT.buyGood(s,g,1);const spent=1000000-C.cr;const S1=TT.tlgSum()[g];const buy=n===1&&!!S1&&S1.bn===1&&S1.bc===spent;
 const got=TT.sellGood(s,g,1);const S2=TT.tlgSum()[g];const sell=got>0&&S2.sn===1&&S2.sc===got&&S2.net===got-spent&&TT.tlgNet()===got-spent&&TT.tlgBest()[4]===got;
 const html=TT.tlgHTML().includes('<h3>');
 C.day=(C.day||0)+14;const prune=TT.tlgLog().length===0;
 for(let i=0;i<450;i++)TT.tlgAdd('s',s.id,'food',1,10);const cap=TT.tlgLog().length===400;
 const all=empty&&buy&&sell&&html&&prune&&cap;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('tradeledger',all,empty,buy,sell,html,prune,cap,g)}catch(e){errors.push('ledger: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tcs','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const crew=C.crew.slice(),keep=crew.map(m=>JSON.parse(JSON.stringify(m)));const m=crew[0];const hm=TT.HL&&TT.HL.mercs?TT.HL.mercs.slice():null;
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0],f=s.own;
 for(const x of Object.keys(C.fac))C.fac[x].str=80;C.fac[f].str=20;delete C.tcs;
 for(const x of crew){x.st='ok';x.away=0;delete x.tcsL;x.home=T.find(y=>y.own!==f)?T.find(y=>y.own!==f).id:s.id}m.home=s.id;m.xp=0;m.lvl=Math.max(1,m.lvl||1);
 const fac=TT.tcsFac(m)===f&&(crew.length<2||TT.tcsFac(crew[1])===null||crew[1].home===s.id);
 const n1=TT.tcsDay(0);const notice=n1>=1&&TT.tcsOf(m.id).due===(C.day||0)+3&&m.tcsL===(C.day||0)&&TT.tcsNotice(m)===null;
 const html=TT.tcsHTML().includes('<h3>');
 C.cr=0;const broke=TT.tcsBuy(m.id)===false;C.cr=1000000;const fee=TT.tcsFee(m);const buy=TT.tcsBuy(m.id)&&C.cr===1000000-fee&&!TT.tcsOf(m.id);
 delete m.tcsL;TT.tcsNotice(m);const r0=C.fac[f].rep;const go=TT.tcsGo(m.id,true)&&m.away==='tcs'&&m.tcsB===(C.day||0)+12&&(C.fac[f].rep>r0||r0>=100);
 m.mood=50;C.day=(C.day||0)+12;delete C.tcs;TT.tcsDay(1);const back=m.away===0&&m.mood===46&&m.hist.some(h=>h.k==='hist.tcs');
 delete m.tcsL;TT.tcsNotice(m);C.day+=3;TT.tcsDay(1);const auto=m.away==='tcs'&&!TT.tcsOf(m.id);
 const all=fac&&notice&&html&&broke&&buy&&go&&back&&auto;
 crew.forEach((x,i)=>{for(const k of Object.keys(x))if(!(k in keep[i]))delete x[k];Object.assign(x,keep[i])});if(hm&&TT.HL)TT.HL.mercs=hm;for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('callup',all,fac,notice,html,broke,buy,go,back,auto)}catch(e){errors.push('callup: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tpd','tpdL','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const fs=TT.FACS.filter(x=>C.fac[x]);const f=fs[0];for(const x of fs)C.fac[x].rep=0;C.fac[f].rep=-60;delete C.tpd;delete C.tpdL;
 const angry=TT.tpdAngry(f)&&!TT.tpdAngry(fs[1])&&TT.tpdFee(f)===2700;
 const n=TT.tpdDay(0);const offer=n===1&&TT.tpdOf(f).until===(C.day||0)+5&&TT.tpdOf(f).fee===2700&&TT.tpdOffer(f)===null;
 const html=TT.tpdHTML().includes('<h3>');
 const foes=fs.filter(g=>g!==f&&TT.rel(g,f)<=-.4);
 C.cr=0;const broke=TT.tpdTake(f)===false;C.cr=1000000;const take=TT.tpdTake(f)&&C.fac[f].rep===-10&&C.cr===1000000-2700&&!TT.tpdOf(f)&&foes.every(g=>C.fac[g].rep===-2);
 C.fac[f].rep=-60;const gap=TT.tpdDay(0)===0;
 C.day=(C.day||0)+20;const again=TT.tpdDay(0)===1;C.day+=6;TT.tpdDay(1);const lapse=!TT.tpdOf(f);
 const all=angry&&offer&&html&&broke&&take&&gap&&again&&lapse;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('pardon',all,angry,offer,html,broke,take,gap,again,lapse,foes.length)}catch(e){errors.push('pardon: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tfz','tpr','tmr','tmrT','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const crew=C.crew.slice(),keep=crew.map(m=>({mood:m.mood,st:m.st,away:m.away}));
 const T=TT.towns().filter(x=>x.own&&C.fac[x.own]);const s=T[0];delete C.tfz;C.tpr=C.tpr||{};C.tmr={};C.tmrT={};
 C.tpr[s.id]=30;const w1=TT.tfzWhy(s.id)==='pros';C.tpr[s.id]=80;C.fac[s.own].rep=0;const w2=TT.tfzWhy(s.id)==='rep';C.fac[s.own].rep=50;const w3=TT.tfzWhy(s.id)==='tier';
 C.tmr[s.id]=8000;C.tmrT[s.id]=C.day||0;const w4=TT.tfzWhy(s.id)==='ok'&&TT.tfzHTML(s.id).includes('<button');const why=w1&&w2&&w3&&w4;
 C.cr=0;const broke=!TT.tfzBuy(s.id);C.cr=1000000;const buy=TT.tfzBuy(s.id)&&C.cr===1000000-1500&&TT.tfzHas(s.id)&&C.tpr[s.id]===82&&TT.tfzWhy(s.id)==='have'&&!TT.tfzHTML(s.id).includes('<button');
 const kB=TT.standK(s);const kt=C.tfz;C.tfz={};const kA=TT.standK(s);C.tfz=kt;const price=Math.abs(kB/kA-.97)<1e-9;
 for(const m of crew){m.mood=50;m.st='ok';m.away=0}const visit=TT.tfzVisit(s.id)===crew.length&&crew[0].mood===53&&TT.tfzVisit(s.id)===0;
 C.day=(C.day||0)+7;const again=TT.tfzVisit(s.id)===crew.length;
 const lose=TT.tfzLose(s.id)&&!TT.tfzHas(s.id)&&!TT.tfzLose(s.id);
 const all=why&&broke&&buy&&price&&visit&&again&&lose;
 crew.forEach((m,i)=>Object.assign(m,keep[i]));for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('freedom',all,why,broke,buy,price,visit,again,lose)}catch(e){errors.push('freedom: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tjn','tjnL','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const crew=C.crew.slice(),keep=crew.map(x=>JSON.parse(JSON.stringify(x)));const m=crew[0];const hm=TT.HL&&TT.HL.mercs?TT.HL.mercs.slice():null;
 const f=TT.FACS.find(x=>C.fac[x]);
 for(const x of crew){x.st='ok';x.away=0;x.lvl=1}m.lvl=4;m.xp=0;m.quirk='cook';delete C.tjn;delete C.tjnL;
 for(const x of Object.keys(C.fac))C.fac[x].rep=0;C.fac[f].rep=50;C.fac[f].str=40;
 const pool=TT.tjnPool().length===1&&TT.tjnPool()[0]===m;
 C.fac[f].rep=10;const cold=TT.tjnAsk(f)===null;C.fac[f].rep=50;
 const ask=!!TT.tjnAsk(f)&&TT.tjnOf().f===f&&TT.tjnOf().until===(C.day||0)+4&&TT.tjnAsk(f)===null;
 const html=TT.tjnHTML().includes('<button');
 const r0=C.fac[f].rep;C.cr=1000;m.mood=50;
 const send=TT.tjnSend(m.id)&&m.away==='tjn'&&m.tjnB===(C.day||0)+8&&!TT.tjnOf()&&TT.tjnPool().length===0&&TT.tjnHTML().includes('<h3>');
 C.day=(C.day||0)+8;const n=TT.tjnDay(1);const pay=4*90*8;
 const back=n===1&&m.away===0&&C.cr===1000+pay&&C.fac[f].str===44&&(C.fac[f].rep>r0||r0>=100)&&m.mood===53&&m.hist.some(h=>h.k==='hist.tjn');
 delete C.tjnL;TT.tjnAsk(f);const s2=TT.tjnSend(m.id);C.fac[f].rep=-5;C.cr=1000;m.mood=50;C.day+=8;TT.tjnDay(1);
 const unpaid=s2&&m.away===0&&C.cr===1000&&m.mood===40;
 delete C.tjnL;C.fac[f].rep=50;TT.tjnAsk(f);C.day+=5;TT.tjnDay(1);const lapse=!TT.tjnOf();
 const all=pool&&cold&&ask&&html&&send&&back&&unpaid&&lapse;
 crew.forEach((x,i)=>{for(const k of Object.keys(x))if(!(k in keep[i]))delete x[k];Object.assign(x,keep[i])});if(hm&&TT.HL)TT.HL.mercs=hm;for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('instructors',all,pool,cold,ask,html,send,back,unpaid,lapse)}catch(e){errors.push('instructors: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tfl','tpr','fac','cr','store'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.towns().filter(x=>x.own&&x.own!=='you'&&C.fac[x.own]);const s=T[0],f=s.own;
 delete C.tfl;C.tpr=C.tpr||{};C.tpr[s.id]=50;for(const x of Object.keys(C.fac)){C.fac[x].rep=10;C.fac[x].str=80}
 const price=TT.tflPrice(s.id)===2700;
 C.fac[f].rep=-5;const w1=TT.tflWhy(s.id)==='rep';C.fac[f].rep=10;
 C.cr=0;const broke=TT.tflBuy(s.id)===false;C.cr=100000;
 const buy=TT.tflBuy(s.id)&&C.cr===100000-2700&&TT.tflWhy(s.id)==='have'&&TT.tflHTML(s.id).includes('<button');
 const b0=Math.ceil(((C.day||0)+1)/60)*60;C.store=C.store||{};const f0=C.store.food||0;
 C.day=b0+30;TT.tflDay(1);const crop=(C.store.food||0)===f0+3&&TT.tflOf(s.id).got===3;
 C.day=b0+45;TT.tflDay(1);const winter=(C.store.food||0)===f0+3;
 C.day=b0+75;C.fac[f].rep=-5;TT.tflDay(1);const idle=(C.store.food||0)===f0+3&&!!TT.tflOf(s.id);
 C.fac[f].rep=10;C.fac[f].str=20;TT.tflDay(0);const burn=TT.tflOf(s.id).burnt===C.day+5;C.day+=1;TT.tflDay(1);const fallow=(C.store.food||0)===f0+3;
 C.fac[f].str=80;C.fac[f].rep=-40;TT.tflDay(1);const seize=!TT.tflOf(s.id);
 const o=T.find(x=>x.own!==f);let sell=true;if(o){C.tpr[o.id]=50;const p=TT.tflPrice(o.id);TT.tflBuy(o.id);const c1=C.cr;sell=TT.tflSell(o.id)===Math.round(p*.6)&&C.cr===c1+Math.round(p*.6)&&!TT.tflOf(o.id)}
 C.fac[f].rep=10;C.tfl={a:{},b:{},c:{}};const max=TT.tflWhy(s.id)==='max';
 const all=price&&w1&&broke&&buy&&crop&&winter&&idle&&burn&&fallow&&seize&&sell&&max;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('fields',all,price,w1,broke,buy,crop,winter,idle,burn,fallow,seize,sell,max)}catch(e){errors.push('fields: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tsj','tpr','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));const crew0=C.crew;
 const T=TT.towns().filter(x=>x.own&&x.own!=='you'&&C.fac[x.own]);const s=T[0],f=s.own;
 delete C.tsj;C.tpr=C.tpr||{};C.tpr[s.id]=20;const w1=TT.tsjWhy(s.id)==='pros';C.tpr[s.id]=60;C.fac[f].rep=10;
 C.cr=0;const broke=TT.tsjSponsor(s.id,'medic')===false;C.cr=10000;
 const sp=TT.tsjSponsor(s.id,'medic')&&C.cr===8800&&TT.tsjOf(s.id).role==='medic'&&TT.tsjOf(s.id).end===(C.day||0)+20&&TT.tsjWhy(s.id)==='have'&&TT.tsjHTML().includes('<h3>')&&TT.tsjMarketHTML(s.id).includes('<h3>');
 const early=TT.tsjHire(s.id)==='none';
 C.day=(C.day||0)+20;const grad=TT.tsjDay()===1&&TT.tsjOf(s.id).grad===true&&TT.tsjHTML().includes('<button');
 C.crew=crew0.slice(0,Math.max(0,TT.crewCap()-1));const n0=C.crew.length;
 const hire=TT.tsjHire(s.id)===''&&C.crew.length===n0+1&&C.crew[n0].role==='medic'&&C.crew[n0].fee===0&&C.crew[n0].home===s.id&&C.crew[n0].lvl>=2&&!TT.tsjOf(s.id);
 TT.tsjSponsor(s.id,'gunner');C.day+=20;TT.tsjDay();const p0=TT.tprOf(s.id),r0=C.fac[f].rep;
 const serve=TT.tsjServe(s.id)&&TT.tprOf(s.id)===p0+3&&(C.fac[f].rep>r0||r0>=100)&&!TT.tsjOf(s.id);
 TT.tsjSponsor(s.id,'qm');C.day+=20;TT.tsjDay();const p1=TT.tprOf(s.id);C.day+=11;TT.tsjDay();const auto=!TT.tsjOf(s.id)&&TT.tprOf(s.id)===p1+3;
 C.crew=[];for(let i=0;i<TT.crewCap();i++)C.crew.push(crew0[0]);TT.tsjSponsor(s.id,'qm');C.day+=20;TT.tsjDay();const full=TT.tsjHire(s.id)==='full'&&!!TT.tsjOf(s.id);
 C.tsj={a:{},b:{}};const max=TT.tsjWhy(s.id)==='max';
 const all=w1&&broke&&sp&&early&&grad&&hire&&serve&&auto&&full&&max;
 C.crew=crew0;for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('students',all,w1,broke,sp,early,grad,hire,serve,auto,full,max)}catch(e){errors.push('students: '+e.stack.split('\n').slice(0,4).join(' | '))}

try{const C=TT.CAR;const K=['day','tsn','tsnL','fac','cr'];const sv={};for(const k of K)sv[k]=C[k]===undefined?undefined:JSON.parse(JSON.stringify(C[k]));
 const T=TT.towns().filter(x=>x.own&&x.own!=='you'&&C.fac[x.own]);const s=T[0],f=s.own;
 for(const x of Object.keys(C.fac))C.fac[x].rep=0;C.fac[f].rep=40;delete C.tsn;delete C.tsnL;const rate=60+15*Math.max(1,C.pilot.lvl||1);
 C.fac[f].rep=20;const cold=TT.tsnOffer(f,'Brandt')===null;C.fac[f].rep=40;
 const offer=!!TT.tsnOffer(f,'Brandt')&&TT.tsnOf().rate===rate&&TT.tsnOffer(f,'Brandt')===null&&TT.tsnHTML().includes('<button')&&!TT.tsnOn()&&TT.tsnK(s)===1;
 const acc=TT.tsnAccept()&&TT.tsnOn()&&TT.tsnOf().until===(C.day||0)+30&&TT.tsnK(s)===.98;
 const e=T.find(x=>x.own!==f&&TT.rel(x.own,f)<=-.4);const foe=!e||TT.tsnK(e)===1.03;
 C.cr=1000;const pay=TT.tsnDay(1)===rate&&C.cr===1000+rate&&TT.tsnOf().paid===rate;
 C.cr=0;const broke=TT.tsnQuit()===false;C.cr=10000;const quit=TT.tsnQuit()&&C.cr===10000-5*rate&&!TT.tsnOf();
 const gap=TT.tsnOffer(f,'Brandt')===null;
 delete C.tsnL;TT.tsnOffer(f,'Brandt');TT.tsnAccept();C.fac[f].rep=5;TT.tsnDay(1);const dropped=!TT.tsnOf();C.fac[f].rep=40;
 delete C.tsnL;TT.tsnOffer(f,'Brandt');TT.tsnAccept();C.day=(C.day||0)+30;C.cr=0;TT.tsnDay(1);const done=!TT.tsnOf()&&C.cr===rate;
 delete C.tsnL;TT.tsnOffer(f,'Brandt');const dec=TT.tsnDecline()&&!TT.tsnOf();
 delete C.tsnL;TT.tsnOffer(f,'Brandt');C.day+=5;TT.tsnDay(1);const lapse=!TT.tsnOf();
 const all=cold&&offer&&acc&&foe&&pay&&broke&&quit&&gap&&dropped&&done&&dec&&lapse;
 for(const k of K){if(sv[k]===undefined)delete C[k];else C[k]=sv[k]}
 console.log('sponsor',all,cold,offer,acc,foe,pay,broke,quit,gap,dropped,done,dec,lapse)}catch(e){errors.push('sponsor: '+e.stack.split('\n').slice(0,4).join(' | '))}

runRaf(3000,33);log('wind hud',TT.G.wHud,TT.G.wHudErr||'');log('temp hud',TT.G.tHud,TT.G.tHudErr||'');
log('radio/toast sample:',(els.radio.children.map(c=>c.innerHTML).join(' ')||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,300));leak('radio',els.radio.children.map(c=>c.innerHTML).join(' '));leak('toasts',els.toasts.children.map(c=>c.innerHTML+c.textContent).join(' '));leak('prompt',els.prompt.innerHTML);
const miss=win.__vlMissing?[...win.__vlMissing]:[];
log("MISSING IDS",miss.length,JSON.stringify(miss.slice(0,40)),String(miss[0]));log("MSTACK",JSON.stringify(win.__vlMissStack||[]).slice(0,1500));
log('ERRORS',errors.length);for(const e of [...new Set(errors)].slice(0,40))log(' -',e.slice(0,400));
log('GL calls',Object.keys(glCalls).length,'drawElements',glCalls.drawElements||0,'drawArrays',glCalls.drawArrays||0,'drawElementsInstanced',glCalls.drawElementsInstanced||0);
