// ---------------------------------------------------------------- the spotter: a new crew job. A fit spotter riding along widens the map around you and marks enemy foot soldiers on it. Radar sets now widen the map too
ROLES.push('spotter');
const spotAboard=h=>!!(h&&h.mercs&&h.mercs.some(m=>m&&m.role==='spotter'&&m.st==='ok'));
function miniRange(h){let r=1800;if(h&&h.S&&h.S.radar)r=Math.max(r,h.S.radar);if(spotAboard(h))r+=1200;return r}
function miniInf(h){return !!(h&&((h.S&&h.S.radar>0)||spotAboard(h)))}
