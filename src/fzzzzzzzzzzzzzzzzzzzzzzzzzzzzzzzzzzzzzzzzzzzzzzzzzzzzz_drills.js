// ---------------------------------------------------------------- crew drills: two more things the pilot can learn as they level. Door gun drill makes the gun in the cabin door hit more often; close formation keeps the wingman out of the worst of the fire
PERKS.eye={v:.06};PERKS.wing={v:.15};PERK_ORDER.push('eye','wing');
{const p0=pstat0;pstat0=function(k){if((k==='eye'||k==='wing')&&CAR)return(CAR.pilot.perks[k]||0)*PERKS[k].v;return p0(k)}}
