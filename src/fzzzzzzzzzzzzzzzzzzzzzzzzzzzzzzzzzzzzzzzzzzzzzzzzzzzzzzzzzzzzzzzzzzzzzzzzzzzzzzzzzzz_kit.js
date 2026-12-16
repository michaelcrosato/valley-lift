// ---------------------------------------------------------------- you can tell who's who: an officer wears a cap, a radioman carries a set with a tall aerial, a medic carries a pale bag with a red mark. Spot them through the sight and pick your target
const KIT={cap:[.44,.48,.6],radio:[.56,.76,.75],bag:[2.36,2.58,4.1],mark:[1.94,.3,.5]};
function kitOf(e){if(!e||e.k!=='inf'||!(e.hp>0))return'';return e.off?'cap':e.rad?'radio':e.emd?'bag':''}
{const ie=infExtra;infExtra=function(e,dy){ie(e,dy);const k=kitOf(e);if(!k)return;const s=Math.sin(e.ry),c=Math.cos(e.ry),y=e.y+dy;
  if(k==='cap'){drawMesh(MESH.crate,model(e.x,y+1.64,e.z,e.ry,0,0,.27,.07,.27),KIT.cap);drawMesh(MESH.crate,model(e.x-s*.14,y+1.64,e.z-c*.14,e.ry,0,0,.2,.02,.14),KIT.cap);return}
  const bx=e.x+s*.24,bz=e.z+c*.24;
  if(k==='radio'){drawMesh(MESH.crate,model(bx,y+.9,bz,e.ry,0,0,.24,.36,.14),KIT.radio);drawMesh(MESH.crate,model(bx+c*.12,y+1.28,bz-s*.12,e.ry,0,0,.02,.9,.02),KIT.radio);return}
  drawMesh(MESH.crate,model(bx,y+.95,bz,e.ry,0,0,.22,.24,.12),KIT.bag);drawMesh(MESH.crate,model(e.x+s*.33,y+1.06,e.z+c*.33,e.ry,0,0,.1,.03,.02),KIT.mark)}}
