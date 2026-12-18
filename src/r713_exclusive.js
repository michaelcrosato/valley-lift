// Round 713: exclusive deals. Now and then a faction that likes you offers an exclusive arrangement: a signing fee up front, and a bonus on every flown job you finish for them for the next fifteen days, on the condition that you fly nothing for their enemies in that time. Keep your word and they part on warm terms. Take a job from one of their enemies and the deal is off, and they will be sore about it for a long while.
const TEX_DAYS=15,TEX_FEE=300,TEX_BONUS=.15,TEX_CH=.1,TEX_LIVE=3,TEX_ENEMY=-.3;
function texFoes(f){return FACS.filter(o=>o!==f&&rel(f,o)<=TEX_ENEMY)}
function texActive(){return!!(CAR&&CAR.tex&&CAR.tex.until!==undefined&&(CAR.day||0)<=CAR.tex.until)}
function texOffer(r,f){if(!CAR||CAR.tex)return null;if((r===undefined?Math.random():r)>=TEX_CH)return null;const L=FACS.filter(o=>CAR.fac[o]&&['friendly','allied'].includes(standing(o))&&texFoes(o).length);
  f=f||pick(L);if(!f||!L.includes(f))return null;CAR.tex={f,d:CAR.day||0};radio('fac:'+f,'tex.offer',{fac:facName(f),cr:nf(TEX_FEE)});return CAR.tex}
function texAccept(){const X=CAR&&CAR.tex;if(!X||X.until!==undefined)return false;X.until=(CAR.day||0)+TEX_DAYS;money(TEX_FEE);radio('fac:'+X.f,'tex.signed',{fac:facName(X.f)});return true}
function texDecline(){const X=CAR&&CAR.tex;if(!X||X.until!==undefined)return false;CAR.tex=null;addRep(X.f,-1);return true}
function texJob(client,reward){const X=CAR&&CAR.tex;if(!texActive())return 0;if(client===X.f){const b=Math.round((reward||0)*TEX_BONUS);if(b>0)money(b);return b}
  if(texFoes(X.f).includes(client)){CAR.tex=null;addRep(X.f,-8);radio('fac:'+X.f,'tex.broken',{fac:facName(X.f),foe:facName(client)});return-1}return 0}
function texDay(r){if(!CAR)return 0;const X=CAR.tex,d=CAR.day||0;
  if(X&&X.until===undefined&&d-X.d>=TEX_LIVE){CAR.tex=null;return 1}
  if(X&&X.until!==undefined&&d>X.until){CAR.tex=null;addRep(X.f,3);radio('fac:'+X.f,'tex.ended',{fac:facName(X.f)});return 1}
  if(!X)return texOffer(r)?1:0;return 0}
{const c0=complete;complete=function(m){const was=m&&m.stage;const r=c0.apply(this,arguments);if(m&&was!=='done'&&m.stage==='done')texJob(m.client,m.reward);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.texD===CAR.day)return;if(CAR.texD!==undefined)texDay();CAR.texD=CAR.day}}
function texHTML(){const X=CAR&&CAR.tex;if(!X)return'';const foes=texFoes(X.f).map(facName).join(', ');let h='<h3>'+th('tex.title')+'</h3><div class="item">';
  if(X.until===undefined)h+='<p>'+th('tex.line_offer',{fac:facName(X.f),cr:nf(TEX_FEE),pct:Math.round(TEX_BONUS*100),days:TEX_DAYS,foes})+'</p><div class="row">'+
    B(th('tex.accept'),()=>{texAccept();renderUI()},{k:'texa'})+B(th('tex.decline'),()=>{texDecline();renderUI()},{k:'texd'})+'</div>';
  else h+='<p>'+th('tex.line_on',{fac:facName(X.f),pct:Math.round(TEX_BONUS*100),days:Math.max(0,X.until-(CAR.day||0)),foes})+'</p>';return h+'</div>'}
{const fx0=TAB.factions;TAB.factions=()=>texHTML()+fx0()}
