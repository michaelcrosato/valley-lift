// ---------------------------------------------------------------- meshes (all original designs)
const MESH={};
// tube between two points
function gSeg(g,a,b,r0,r1,n,k,cap){const d=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),t=Math.abs(d[1])<.9?[0,1,0]:[1,0,0];
  let u=nrm([d[1]*t[2]-d[2]*t[1],d[2]*t[0]-d[0]*t[2],d[0]*t[1]-d[1]*t[0]]);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
  const ring=(p,r)=>{const o=[];for(let i=0;i<n;i++){const an=i/n*TAU,c=Math.cos(an)*r,s=Math.sin(an)*r;o.push([p[0]+u[0]*c+v[0]*s,p[1]+u[1]*c+v[1]*s,p[2]+u[2]*c+v[2]*s])}return o};
  skin(g,[ring(a,r0),ring(b,r1)],()=>k,cap,cap)}
// flat box rotated about y by angle an
function gBoxY(g,x,y,z,a,b,c,an,k){const cs=Math.cos(an),sn=Math.sin(an),P=(px,py,pz)=>[x+px*cs+pz*sn,y+py,z-px*sn+pz*cs];
  const v=[P(-a,-b,-c),P(a,-b,-c),P(a,b,-c),P(-a,b,-c),P(-a,-b,c),P(a,-b,c),P(a,b,c),P(-a,b,c)];
  [[0,3,2,1],[5,6,7,4],[4,7,3,0],[1,2,6,5],[3,7,6,2],[4,0,1,5]].forEach(f=>g.quad(v[f[0]],v[f[1]],v[f[2]],v[f[3]],k))}
function heliGeo(pods){let g;
  // Heron utility helicopter: nose toward -z, origin near the centre of mass, skids 1.6 below
  g=new Geo();
  const BODY=MAT(.25,.28,.22,.35,.46,0,1),BELLY=MAT(.16,.17,.15,.35,.5,0,1),DARK=MAT(.05,.05,.055,.6,.5),GLASS=MAT(.015,.02,.025,0,.04,0,3),
    MET=MAT(.32,.32,.33,.9,.35),STRIPE=MAT(.75,.62,.18,0,.45,0,1),NAVR=MAT(1,.12,.06,0,.4,8),NAVG=MAT(.12,1,.3,0,.4,8),NAVW=MAT(1,1,.9,0,.4,8);
  const st=[[-5.7,-.05,.12,.16,2],[-5.4,-.02,.52,.55,2.2],[-4.7,.06,.86,.88,2.5],[-3.6,.14,1.02,1.05,3],[-2.2,.2,1.12,1.14,3.6],[-.4,.2,1.14,1.15,3.6],[1.1,.26,1.06,1.08,3.2],[2.3,.42,.8,.86,2.8],[3.3,.62,.44,.52,2.4]];
  const FR=st.map(s=>sring(20,0,s[1],s[0],s[2],s[3],s[4]));
  skin(g,FR,(i,j)=>{const a=j/20*TAU,s=Math.sin(a),c=Math.cos(a);
    if(i<=2&&s>-.15)return GLASS;if(i===3&&s>.25&&Math.abs(c)>.2)return GLASS;
    if((i===4||i===5)&&s>-.1&&s<.55&&Math.abs(c)>.9)return GLASS;if(i===6&&s>.0&&s<.2)return STRIPE;return s<-.35?BELLY:BODY},DARK,DARK);
  gBox(g,0,1.42,.3,.62,.34,1.7,BODY);gBox(g,0,1.3,-1.6,.5,.18,.35,BODY);
  gTube(g,.42,1.5,1.8,2.6,.2,.17,8,DARK,DARK);gTube(g,-.42,1.5,1.8,2.6,.2,.17,8,DARK,DARK);
  gSeg(g,[0,1.6,0],[0,2.0,0],.16,.14,8,MET,MET);
  gTube(g,0,.66,3.1,9.3,.42,.19,10,BODY,DARK);
  g.quad([0,.75,8.3],[0,2.5,9.5],[0,2.5,10.1],[0,.6,9.7],BODY);g.quad([0,.6,9.7],[0,2.5,10.1],[0,2.5,9.5],[0,.75,8.3],BODY);
  g.quad([-1.5,.72,7.6],[1.5,.72,7.6],[1.5,.72,8.2],[-1.5,.72,8.2],BODY);g.quad([-1.5,.72,8.2],[1.5,.72,8.2],[1.5,.72,7.6],[-1.5,.72,7.6],BODY);
  gBox(g,.2,2.05,9.75,.16,.14,.2,MET);
  for(const s of[-1,1]){gTube(g,s*1.15,-1.58,-3.3,2.5,.065,.065,6,MET,MET);gSeg(g,[s*1.15,-1.58,-3.3],[s*1.15,-1.38,-3.8],.065,.065,6,MET);
    gSeg(g,[s*.75,-.85,-1.9],[s*1.15,-1.58,-2.0],.06,.06,6,MET);gSeg(g,[s*.75,-.8,1.3],[s*1.15,-1.58,1.3],.06,.06,6,MET);
    if(pods){gBox(g,s*1.75,.05,-.3,.75,.07,.5,BODY);gTube(g,s*2.25,-.18,-1.4,.7,.26,.26,10,DARK,DARK);gTube(g,s*2.25,-.18,-1.25,.55,.27,.27,10,BODY)}
    gBox(g,s*(pods?2.55:1.2),pods?-.18:.3,-.4,.04,.06,.06,s<0?NAVR:NAVG)}
  gIco(g,1,.34,null,()=>DARK,0,-.98,-4.55);gTube(g,0,-1.02,-6.3,-4.7,.055,.07,6,MET,DARK);
  gBox(g,0,2.3,10.1,.05,.07,.07,NAVW);gBox(g,0,-1.18,-.5,.12,.04,.12,NAVR);
  return g.build(34)}
function buildMeshes(){let g;MESH.heli=heliGeo(false);MESH.heliArmed=heliGeo(true);const BODY=MAT(.25,.28,.22,.35,.46,0,1),DARK=MAT(.05,.05,.055,.6,.5),GLASS=MAT(.015,.02,.025,0,.04,0,3),MET=MAT(.32,.32,.33,.9,.35),STRIPE=MAT(.75,.62,.18,0,.45,0,1),NAVR=MAT(1,.12,.06,0,.4,8);
  // main rotor: four blades, 7.6 m radius, yellow tips
  g=new Geo();gCyl(g,.32,-.12,.16,10,MET,MET);
  for(let k=0;k<4;k++){const an=k*TAU/4;gBoxY(g,Math.cos(an)*3.9,0,-Math.sin(an)*3.9,3.5,.035,.26,an,DARK);gBoxY(g,Math.cos(an)*7.3,.002,-Math.sin(an)*7.3,.32,.037,.262,an,STRIPE)}
  MESH.rotor=g.build(20);
  // tail rotor, spins about x
  g=new Geo();for(let k=0;k<2;k++){const an=k*Math.PI/2;const c=Math.cos(an),s=Math.sin(an);
    g.quad([.02,-c*1.35+s*.1,-s*1.35-c*.1],[.02,c*1.35+s*.1,s*1.35-c*.1],[.02,c*1.35-s*.1,s*1.35+c*.1],[.02,-c*1.35-s*.1,-s*1.35+c*.1],DARK);
    g.quad([.02,-c*1.35-s*.1,-s*1.35+c*.1],[.02,c*1.35-s*.1,s*1.35+c*.1],[.02,c*1.35+s*.1,s*1.35-c*.1],[.02,-c*1.35+s*.1,-s*1.35-c*.1],DARK)}
  gIco(g,1,.14,null,()=>MET);MESH.trotor=g.build(20);
  // soldier, feet at origin, facing -z
  g=new Geo();const UNI=MAT(.3,.31,.22,0,.85,0,4),SKIN=MAT(.55,.4,.3,0,.7),GEAR=MAT(.12,.12,.1,.2,.7);
  gBox(g,-.13,.42,0,.1,.42,.11,UNI);gBox(g,.13,.42,0,.1,.42,.11,UNI);gBox(g,0,1.12,0,.24,.3,.14,UNI);gBox(g,0,1.12,.16,.18,.24,.08,GEAR);
  gBox(g,-.32,1.1,-.05,.07,.28,.07,UNI);gBox(g,.32,1.1,-.05,.07,.28,.07,UNI);gIco(g,1,.12,null,()=>SKIN,0,1.56,0);gIco(g,1,.145,null,()=>GEAR,0,1.6,0,1,.7,1);
  gBox(g,.18,1.05,-.3,.03,.04,.42,DARK);MESH.soldier=g.build(40);
  // cargo crate
  g=new Geo();gBox(g,0,.55,0,.6,.55,.6,MAT(.36,.33,.2,0,.8,0,1));gBox(g,0,.55,0,.62,.08,.62,DARK);MESH.crate=g.build(0);
  // house with a pitched roof: walls x,z in -1..1, y 0..1, ridge at 1.55
  g=new Geo();const WALL=MAT(.62,.58,.5,0,.9,0,1),ROOF=MAT(.36,.17,.12,0,.75,0,1);
  gBox(g,0,.5,0,1,.5,1,WALL);
  g.quad([-1.08,.98,-1.08],[-1.08,.98,1.08],[0,1.55,1.08],[0,1.55,-1.08],ROOF);g.quad([1.08,.98,1.08],[1.08,.98,-1.08],[0,1.55,-1.08],[0,1.55,1.08],ROOF);
  g.tri([-1,1,-1],[0,1.5,-1],[1,1,-1],WALL);g.tri([1,1,1],[0,1.5,1],[-1,1,1],WALL);
  gBox(g,0,.3,-1.01,.18,.3,.02,DARK);gBox(g,-.55,.62,-1.01,.16,.13,.02,GLASS);gBox(g,.55,.62,-1.01,.16,.13,.02,GLASS);MESH.house=g.build(0);
  // tent
  g=new Geo();const CAN=MAT(.34,.32,.22,0,.95,0,4);g.quad([-1,0,-1.5],[-1,0,1.5],[0,1.2,1.5],[0,1.2,-1.5],CAN);g.quad([1,0,1.5],[1,0,-1.5],[0,1.2,-1.5],[0,1.2,1.5],CAN);
  g.tri([-1,0,-1.5],[0,1.2,-1.5],[1,0,-1.5],CAN);g.tri([1,0,1.5],[0,1.2,1.5],[-1,0,1.5],CAN);MESH.tent=g.build(0);
  // hangar: half cylinder along z
  g=new Geo();{const R=[];for(const z of[-1,1]){const r=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;r.push([Math.cos(a),Math.sin(a),z])}R.push(r)}
    const HG=MAT(.4,.42,.38,.7,.45,0,1);for(let i=0;i<12;i++)g.quad(R[0][i],R[1][i],R[1][i+1],R[0][i+1],HG);
    for(let i=0;i<12;i++){g.tri([0,0,1],R[1][i+1],R[1][i],HG);g.tri([0,0,-1],R[0][i],R[0][i+1],i>3&&i<8?DARK:HG)}}
  MESH.hangar=g.build(40);
  // landing pad: concrete disc with a painted H and edge marks
  g=new Geo();gCyl(g,1,0,.06,24,MAT(.42,.41,.39,0,.85,0,1),MAT(.42,.41,.39,0,.85,0,1));const PW=MAT(.85,.85,.8,0,.6);
  gBox(g,-.3,.065,0,.07,.004,.42,PW);gBox(g,.3,.065,0,.07,.004,.42,PW);gBox(g,0,.065,0,.3,.004,.07,PW);
  for(let i=0;i<12;i++){const a=i/12*TAU;gBoxY(g,Math.cos(a)*.86,.065,Math.sin(a)*.86,.1,.004,.03,-a,STRIPE)}MESH.pad=g.build(0);
  // fuel tank, along z
  g=new Geo();gTube(g,0,1.3,-3,3,1.2,1.2,14,MAT(.5,.5,.45,.6,.4,0,1),MAT(.4,.4,.36,.6,.4));gBox(g,0,.3,-2,1,.3,.2,DARK);gBox(g,0,.3,2,1,.3,.2,DARK);MESH.tank=g.build(40);
  // radio mast
  g=new Geo();gSeg(g,[0,0,0],[0,24,0],.25,.08,6,MET,MET);for(const y of[6,12,18])gBox(g,0,y,0,.6,.05,.05,MET);gBox(g,0,24.2,0,.1,.2,.1,NAVR);MESH.mast=g.build(40);
  // sandbag wall: unit length along x
  g=new Geo();gBox(g,0,.5,0,1,.5,.35,MAT(.5,.44,.3,0,.95,0,2));MESH.sand=g.build(0);
  // truck, facing -z
  g=new Geo();const TK=MAT(.34,.35,.26,.2,.6,0,1);gBox(g,0,1.5,-2.4,1.15,.85,.9,TK);gBox(g,0,1.85,-3.3,1.05,.4,.02,GLASS);gBox(g,0,1.15,1.1,1.2,.45,2.4,TK);gBox(g,0,.85,-.3,.9,.2,3.8,DARK);
  for(const z of[-2.6,.4,2.2])for(const s of[-1,1])gSeg(g,[s*1.05,.55,z],[s*1.35,.55,z],.55,.55,10,DARK,DARK);MESH.truck=g.build(30);
  // air defence gun: base, then a head that turns and tilts
  g=new Geo();gCyl(g,1.6,0,.6,12,MET,DARK);gCyl(g,.6,.6,1.6,8,DARK,null,.45);MESH.aaBase=g.build(40);
  g=new Geo();gBox(g,0,0,0,.9,.55,.9,TK);gBox(g,0,.3,.6,.5,.3,.4,DARK);for(const s of[-.45,.45])gTube(g,s,.05,-3.6,-.6,.09,.11,6,MET,DARK);MESH.aaHead=g.build(40);
  // missile launcher head: rack of four tubes
  g=new Geo();gBox(g,0,0,.3,.9,.2,.8,DARK);for(const x of[-.4,.4])for(const y of[.45,.95])gTube(g,x,y,-2.2,1.4,.22,.22,8,TK,DARK);MESH.samHead=g.build(40);
  g=new Geo();gTube(g,0,0,-1.2,1.2,.11,.11,8,MAT(.8,.8,.78,.3,.4),DARK);gSpike(g,[0,0,-1],1.6,.11,MAT(.8,.8,.78,.3,.4),1.1);
  for(let k=0;k<4;k++){const a=k*TAU/4+TAU/8,c=Math.cos(a),s=Math.sin(a);g.quad([c*.1,s*.1,.7],[c*.38,s*.38,1.1],[c*.38,s*.38,1.2],[c*.1,s*.1,1.2],DARK);g.quad([c*.1,s*.1,1.2],[c*.38,s*.38,1.2],[c*.38,s*.38,1.1],[c*.1,s*.1,.7],DARK)}
  MESH.missile=g.build(30);
  g=new Geo();gTube(g,0,0,-.7,.7,.05,.05,6,MAT(.4,.4,.38,.5,.5),DARK);gSpike(g,[0,0,-1],.95,.05,MAT(.4,.4,.38,.5,.5),.7);MESH.rocket=g.build(30);
  // boulder and conifers
  g=new Geo();gIco(g,2,1,v=>.75+.4*fb3(v[0]*2+3,v[1]*2,v[2]*2,3),()=>MAT(.3,.29,.27,0,.88,0,2),0,0,0,1,.55,1);MESH.boulder=g.build(70);
  g=new Geo();gIco(g,2,1,null,()=>MAT(1,1,1,0,.7,0,1),0,0,0,1,1.15,1);MESH.ball=g.build(80);
  g=new Geo();const BARK=MAT(.2,.14,.09,0,.92),NEE=MAT(.05,.085,.035,0,.85,0,4);
  gCyl(g,.22,-.5,3,6,BARK,null,.14);
  [[1.4,2.6,1.6],[3.2,4.6,1.35],[5.0,6.5,1.05],[6.8,8.3,.75],[8.4,10.4,.42]].forEach(([y0,y1,r],ti)=>{const n=7;
    for(let i=0;i<n;i++){const a0=i/n*TAU+ti*.35,a1=(i+1)/n*TAU+ti*.35,am=(a0+a1)/2,ro=r*(1+(i%2)*.18);
      const p0=[Math.cos(a0)*r*.82,y0+.1,Math.sin(a0)*r*.82],p1=[Math.cos(a1)*r*.82,y0+.1,Math.sin(a1)*r*.82],pm=[Math.cos(am)*ro,y0-.25,Math.sin(am)*ro],top=[0,y1,0];
      g.tri(p0,pm,top,NEE);g.tri(pm,p1,top,NEE);g.tri(p0,[0,y0+.3,0],pm,NEE);g.tri(pm,[0,y0+.3,0],p1,NEE)}});
  MESH.tree=g.build(70);
  g=new Geo();for(const[y0,y1,r]of[[1.2,6,1.55],[4.6,10.4,1.05]])for(let i=0;i<4;i++){const a0=i/4*TAU,a1=(i+1)/4*TAU;g.tri([Math.cos(a0)*r,y0,Math.sin(a0)*r],[Math.cos(a1)*r,y0,Math.sin(a1)*r],[0,y1,0],NEE)}
  MESH.treeLo=g.build(70);
  // wreck: a broken body
  g=new Geo();gIco(g,1,1,v=>.7+.5*fb3(v[0]*3,v[1]*3,v[2]*3,2),()=>MAT(.06,.055,.05,.4,.8,0,2),0,0,0,2.2,.7,1.4);MESH.wreck=g.build(50);
}
buildMeshes();

// vehicles, flags, loot and base buildings added for the campaign
function buildMeshes2(){let g;const DARK=MAT(.05,.05,.055,.6,.5),MET=MAT(.32,.32,.33,.9,.35),GLASS=MAT(.015,.02,.025,0,.04,0,3),TIRE=MAT(.04,.04,.04,0,.9),
    OLV=MAT(.3,.32,.22,.2,.6,0,1),SAND=MAT(.52,.46,.32,.15,.65,0,1),GREY=MAT(.36,.38,.38,.4,.55,0,1),WH=MAT(.8,.8,.76,.1,.5,0,1),RED=MAT(.6,.12,.08,.1,.5,0,1);
  const wheel=(x,y,z,r,w)=>{gSeg(g,[x-w,y,z],[x+w,y,z],r,r,12,TIRE,TIRE)};
  // Mule: light four by four with a roll bar, facing -z, wheels on the ground
  g=new Geo();gBox(g,0,.95,.2,.95,.32,2.05,OLV);gBox(g,0,1.2,-1.35,.9,.12,.6,OLV);gBox(g,0,1.55,-.55,.85,.28,.03,GLASS);
  for(const s of[-1,1]){gSeg(g,[s*.8,1.25,.5],[s*.8,2.05,.5],.05,.05,6,MET);wheel(s*.95,.45,-1.35,.45,.17);wheel(s*.95,.45,1.35,.45,.17)}
  gSeg(g,[-.8,2.05,.5],[.8,2.05,.5],.05,.05,6,MET);gBox(g,0,1.35,1.6,.8,.1,.5,DARK);MESH.mule=g.build(35);
  // Bulwark: eight wheeled armoured carrier
  g=new Geo();gBox(g,0,1.55,.2,1.35,.75,3.5,OLV);gBox(g,0,1.45,-3.55,1.2,.5,.4,OLV);gBox(g,0,2.32,.6,1.15,.05,2.6,OLV);
  for(const s of[-1,1])for(const z of[-2.4,-.8,.8,2.4])wheel(s*1.35,.62,z,.62,.24);gBox(g,0,1.9,-3.2,.6,.12,.02,GLASS);MESH.bulwark=g.build(35);
  // Ironside: tracked tank hull; the turret is its own mesh
  g=new Geo();gBox(g,0,1.15,0,1.55,.55,3.4,SAND);gBox(g,0,.95,-3.6,1.4,.35,.3,SAND);
  for(const s of[-1,1]){gBox(g,s*1.7,.62,0,.38,.6,3.55,DARK);for(let i=0;i<6;i++)gSeg(g,[s*1.35,.55,-2.8+i*1.12],[s*2.05,.55,-2.8+i*1.12],.42,.42,10,MET,MET)}MESH.ironside=g.build(35);
  // turrets and guns, barrels along -z
  g=new Geo();gBox(g,0,.25,0,.45,.3,.05,DARK);gTube(g,0,.35,-1.5,.2,.045,.05,6,MET,DARK);gBox(g,0,.3,.25,.08,.12,.25,DARK);MESH.tmgT=g.build(35);
  g=new Geo();gBox(g,0,.35,.1,.95,.35,1.1,OLV);gTube(g,0,.4,-2.8,-.9,.08,.1,8,MET,DARK);MESH.tacT=g.build(35);
  g=new Geo();gBox(g,0,.45,.3,1.35,.45,1.7,SAND);gBox(g,0,.45,2.1,1.1,.35,.4,SAND);gTube(g,0,.5,-5.6,-1.3,.13,.17,10,SAND,DARK);gBox(g,.6,.95,.6,.25,.12,.3,DARK);MESH.tcanT=g.build(35);
  // Lark: high wing bush plane, nose toward -z, wheels 1.6 below the centre
  g=new Geo();const FUS=[[-3.6,.0,.32,.38],[-3.0,.05,.62,.72],[-1.6,.1,.72,.82],[.4,.1,.66,.72],[2.4,.2,.34,.4],[4.4,.45,.12,.16]];
  skin(g,FUS.map(f=>sring(12,0,f[1],f[0],f[2],f[3],2)),(i,j)=>{const a=j/12*TAU;return i===1&&Math.sin(a)>.2?GLASS:WH},DARK,WH);
  gBox(g,0,1.0,-1.2,5.6,.06,.85,WH);gBox(g,0,1.03,-1.2,5.62,.03,.2,RED);for(const s of[-1,1]){gSeg(g,[s*.62,-.2,-1.0],[s*2.6,1.0,-1.1],.04,.04,6,MET);gSeg(g,[s*.4,-.55,-1.6],[s*1.15,-1.25,-1.7],.05,.05,6,MET);wheel(s*1.2,-1.25,-1.7,.35,.1)}
  gBox(g,0,.55,4.1,1.8,.04,.45,WH);g.quad([0,.5,3.6],[0,1.9,4.5],[0,1.9,4.9],[0,.5,4.7],RED);g.quad([0,.5,4.7],[0,1.9,4.9],[0,1.9,4.5],[0,.5,3.6],RED);wheel(0,-.15,4.2,.15,.06);
  gIco(g,1,.22,null,()=>MET,0,0,-3.75);MESH.lark=g.build(35);
  // Talon: low wing attack plane
  g=new Geo();const TF=[[-4.6,.0,.25,.3],[-3.8,.05,.55,.62],[-1.5,.15,.7,.85],[1.5,.15,.6,.7],[4.6,.3,.22,.28]];
  skin(g,TF.map(f=>sring(12,0,f[1],f[0],f[2],f[3],2)),(i,j)=>{const a=j/12*TAU;return i===2&&Math.sin(a)>.45?GLASS:GREY},DARK,GREY);
  gBox(g,0,-.3,-.4,6.2,.08,1.1,GREY);gBox(g,0,.3,4.2,2.2,.05,.5,GREY);g.quad([0,.4,3.3],[0,2.2,4.4],[0,2.2,4.9],[0,.4,4.8],GREY);g.quad([0,.4,4.8],[0,2.2,4.9],[0,2.2,4.4],[0,.4,3.3],GREY);
  for(const s of[-1,1]){gTube(g,s*2.6,-.6,-1.6,.4,.16,.16,8,DARK,DARK);gSeg(g,[s*1.3,-.6,-.9],[s*1.4,-1.3,-.9],.06,.06,6,MET);wheel(s*1.4,-1.25,-.9,.35,.1)}wheel(0,-1.25,-3.4,.3,.08);
  gIco(g,1,.25,null,()=>MET,0,0,-4.75);MESH.talon=g.build(35);
  // propeller: two blades, spins about z
  g=new Geo();g.quad([-1.1,-.08,0],[1.1,-.08,0],[1.1,.08,0],[-1.1,.08,0],DARK);g.quad([-1.1,.08,0],[1.1,.08,0],[1.1,-.08,0],[-1.1,-.08,0],DARK);MESH.prop=g.build(20);
  // flag on a pole: the cloth is tinted with the owner's colour
  g=new Geo();gSeg(g,[0,0,0],[0,9,0],.07,.05,6,MET,MET);MESH.pole=g.build(30);
  g=new Geo();gBox(g,1.1,8.2,0,1.1,.65,.03,MAT(1,1,1,0,.8,0,1));MESH.cloth=g.build(30);
  // loot: a small case and a beam of light
  g=new Geo();gBox(g,0,.32,0,.55,.32,.38,MAT(.2,.2,.19,.5,.4));gBox(g,0,.32,0,.57,.06,.4,MAT(1,1,1,0,.3,0,1));MESH.loot=g.build(30);
  g=new Geo();gBox(g,0,30,0,.12,30,.12,MAT(0,0,0,0,1));MESH.beam=g.build(0);
  // fuel drums and a cargo container
  g=new Geo();for(let i=0;i<4;i++)gCyl(g,.3,0,.9,8,MAT(.3,.38,.25,.3,.6,0,1),DARK);MESH.drum=g.build(30);
  g=new Geo();gBox(g,0,1.3,0,1.25,1.3,3,MAT(.45,.2,.13,.5,.5,0,1));gBox(g,0,1.3,-3.02,1.2,1.25,.02,DARK);MESH.cont=g.build(0)}
buildMeshes2();
// two instanced views (near and far tree) over one instance buffer
function instPair(meshA,meshB,data){const ib=abuf(data),mk=m=>vaoOf(()=>{meshAttribs(m.buf);gl.bindBuffer(gl.ARRAY_BUFFER,ib);
  gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.FLOAT,false,32,0);gl.vertexAttribDivisor(4,1);
  gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.FLOAT,false,32,16);gl.vertexAttribDivisor(5,1)});
  return{ib,n:data.length/8,a:{vao:mk(meshA),n:data.length/8,mesh:meshA},b:{vao:mk(meshB),n:data.length/8,mesh:meshB}}}
function freePair(p){if(!p)return;gl.deleteVertexArray(p.a.vao);gl.deleteVertexArray(p.b.vao);gl.deleteBuffer(p.ib)}
