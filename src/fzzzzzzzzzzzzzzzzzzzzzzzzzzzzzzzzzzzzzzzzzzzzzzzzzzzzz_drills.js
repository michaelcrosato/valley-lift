// ---------------------------------------------------------------- crew drills: two more things the pilot can learn as they level. Door gun drill makes the gun in the cabin door hit more often; close formation keeps the wingman out of the worst of the fire
PERKS.eye={v:.06};PERKS.wing={v:.15};PERKS.rack={v:.15};PERKS.chart={v:.03};PERKS.pin={v:.15};PERK_ORDER.push('eye','wing','rack','chart','pin');
{const p0=pstat0;pstat0=function(k){if((k==='eye'||k==='wing'||k==='rack'||k==='chart'||k==='pin')&&CAR)return(CAR.pilot.perks[k]||0)*PERKS[k].v;return p0(k)}}
