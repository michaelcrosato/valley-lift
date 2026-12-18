// Round 733: the town at a glance. The market page now opens with a short summary of what is going on in the town you're standing in: how prosperous it is, and any famine, drought, rebuilding, unrest, embargo, risk of fake meds, statue, warehouse or bad memories of a crackdown. Everything that changes prices here is in one place.
function tglList(sid){const s=sid&&SITE[sid];if(!CAR||!s||s.type!=='town')return[];const L=[['tgl.pros',{n:Math.round(tprOf(sid))}]];
  if(CAR.tfm&&CAR.tfm.s===sid)L.push(['tgl.famine']);if(typeof tdrHit==='function'&&tdrHit(sid))L.push(['tgl.drought']);if(CAR.trc&&CAR.trc[sid])L.push(['tgl.rebuild']);
  if(s.own&&FAC[s.own]&&typeof turLevel==='function'){const u=turLevel(sid);if(u!=='calm')L.push(['tgl.'+u])}
  const E=CAR.tem;if(E&&s.own===E.on)L.push(['tgl.embargo',{fac:facName(E.by)}]);if(tprOf(sid)<TCF_POOR)L.push(['tgl.fakes']);
  const P=typeof tpnOf==='function'&&tpnOf(sid);if(P&&P.pat)L.push(['tgl.statue']);if(CAR.twh&&CAR.twh[sid])L.push(['tgl.store']);
  if(typeof tcdHate==='function'&&tcdHate(sid))L.push(['tgl.hate']);return L}
function tglHTML(sid){const L=tglList(sid);if(!L.length)return'';return'<h3>'+th('tgl.title',{place:siteName(sid)})+'</h3><div class="item">'+L.map(x=>'<p class="small">'+th(x[0],x[1]||{})+'</p>').join('')+'</div>'}
{const mk0=TAB.market;TAB.market=()=>{const b=mk0();return b?tglHTML(G&&G.market?G.market.site:null)+b:b}}
