// ---------------------------------------------------------------- charting the valley: the map starts as rumour; fly over ground to chart it, and sell your survey to the factions
const CHN=40,CHS=MAPR*2.2/CHN,CHO=-MAPR*1.1;const CHART={base:null,img:null,dirty:true,t:0};
function chartOf(){if(!CAR)return null;if(!CAR.chart||CAR.chart.length!==CHN*CHN){CAR.chart='0'.repeat(CHN*CHN);const b=SITE.base;if(b)chartAt(b.x,b.z,1500,true);for(const s of SITES)chartAt(s.x,s.z,420,true)}return CAR.chart}
const chartN=()=>{const c=chartOf();let n=0;if(c)for(let i=0;i<c.length;i++)if(c.charCodeAt(i)===49)n++;return n};
function chartAt(x,z,R,quiet){let c=CAR.chart;if(!c)return 0;const a=c.split('');let n=0;const i0=Math.max(0,Math.floor((x-R-CHO)/CHS)),i1=Math.min(CHN-1,Math.floor((x+R-CHO)/CHS)),j0=Math.max(0,Math.floor((z-R-CHO)/CHS)),j1=Math.min(CHN-1,Math.floor((z+R-CHO)/CHS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const cx=CHO+(i+.5)*CHS,cz=CHO+(j+.5)*CHS;if(Math.hypot(cx-x,cz-z)>R+CHS*.5)continue;const k=j*CHN+i;if(a[k]!=='1'){a[k]='1';n++}}
  if(n){CAR.chart=a.join('');CHART.dirty=true;if(!quiet)chartMile()}return n}
function chartMile(){const p=Math.floor(chartN()/(CHN*CHN)*100);const m=CAR.chartMile||0;for(const q of[25,50,75,90])if(p>=q&&m<q){CAR.chartMile=q;addXP(q*4);logE('log.chart_mile',{n:q});radio('pilot','pilot.chart_mile',{n:q})}}
function chartImg(){if(!MAPIMG)return null;if(MAPIMG===CHART.img&&!CHART.dirty)return CHART.img;if(MAPIMG!==CHART.img)CHART.base=MAPIMG;const cv=CHART.img||document.createElement('canvas');cv.width=cv.height=MAPN;const c2=cv.getContext('2d');
  c2.drawImage(CHART.base,0,0);const c=chartOf()||'',px=MAPN/CHN;c2.fillStyle='rgba(18,20,24,.82)';for(let j=0;j<CHN;j++)for(let i=0;i<CHN;i++)if(c[j*CHN+i]!=='1')c2.fillRect(i*px,j*px,px+.5,px+.5);CHART.img=cv;CHART.dirty=false;return cv}
function updChart(dt){const h=HL;if(!CAR||!G||!h||!h.alive)return;CHART.t-=dt;if(CHART.t>0)return;CHART.t=.5;chartOf();const agl=h.y-terrH(h.x,h.z);const R=h.kind==='heli'&&!h.onGround?clamp(250+agl*1.5,250,900):220;chartAt(h.x,h.z,R);
  if(CHART.dirty||MAPIMG!==CHART.img){const im=chartImg();if(im)MAPIMG=im}}
function chartSellVal(f){const n=chartN(),sold=(CAR.chartSold||{})[f]||0;return{cells:Math.max(0,n-sold),cr:Math.max(0,n-sold)*12}}
function chartSell(f){const v=chartSellVal(f);if(v.cells<5)return'few';CAR.chartSold=CAR.chartSold||{};CAR.chartSold[f]=chartN();money(v.cr);addRep(f,Math.min(4,Math.floor(v.cells/40)),true);logE('log.chart_sold',{fac:facName(f),cr:nf(v.cr)});saveCareer();return'ok'}
function chartHTML(s){if(!s||!FAC[s.own]||s.own==='you')return'';const v=chartSellVal(s.own);let h=`<div class="item"><b>${th('chart.title')}</b> ${chip(th('chart.pct',{n:Math.floor(chartN()/(CHN*CHN)*100)}),'#9effb0')}`;
  h+=v.cells>=5?`<p class="small">${th('chart.offer',{fac:facName(s.own),count:v.cells,cr:nf(v.cr)})}</p>`+B(th('chart.sell',{cr:nf(v.cr)}),()=>{chartSell(s.own);renderUI()},{k:'chts'}):`<p class="small">${th('chart.none',{fac:facName(s.own)})}</p>`;return h+'</div>'}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+chartHTML(SITE[G.market.site])}}
{const dm=drawHubMap;drawHubMap=function(){if(CAR&&MAPIMG){const im=chartImg();if(im)MAPIMG=im}return dm.apply(this,arguments)}}
