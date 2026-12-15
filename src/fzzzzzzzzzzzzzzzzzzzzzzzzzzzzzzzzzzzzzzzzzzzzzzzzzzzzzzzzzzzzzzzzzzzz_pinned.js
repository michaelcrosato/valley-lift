// ---------------------------------------------------------------- your own people get pinned too: a rifleman's burst at one of your squad makes them duck and fire slower. Veterans shrug it off, and a vest helps them hold their nerve
const SUP_US=.45;
function supUsK(m){if(!m)return 1;return ((m.lvl||1)>=5?.5:1)*(m.vest>0?.8:1)*(m.trait==='tough'?.8:1)}
function supUs(e){if(!e||e.k!=='merc'||e.down||!(e.hp>0))return 0;const was=(e.sup||0)>=SUP_PIN;e.sup=Math.min(SUP_MAX,(e.sup||0)+SUP_US*supUsK(e.m));
  if(!was&&e.sup>=SUP_PIN&&!G.supUsSaid&&e.m){G.supUsSaid=1;radio('ops','ops.sup_us',{name:mercName(e.m)})}return e.sup}
