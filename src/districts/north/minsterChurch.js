import * as T from 'three'
import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {minsterLovellPaths} from '../../survey/minsterLovell.js'
import {path,lawn,parcel} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {pi,sides,run,face,oak,iron} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {rubble,ashlar,weather,edge,order,archHead,window,buttress,roof} from './minsterChurchGothic.js'
import {fittings} from './minsterChurchInterior.js'

// St Kenelm, c.1905. OS 25-inch SP3211, plot 136. The EA 1m DSM
// places the crossing about 2m north of the hatch. Follow the plan
// for the churchyard walks and the building. The slate ridges on
// both axes reach c.101.5m OD, the tower coping 107.53m.
// Kelly's 1891, Minster Lovell, and NHLE 1053434, 19/114. The
// interior is shown after Pearson's reredos and the new choir stalls.
const a=-18597.8,b=-4867.8,turn=-.141,c=Math.cos(turn),s=Math.sin(turn)
// Preserve the fall from Manor Road to the fishponds. A narrow pad
// at the surveyed elevation supports the crossing, the four arms
// and the entry from the north. All share the same stone floor.
function foundation(){
  gradeTerrain(a-23,b-20,a+23,b+20,(X,Z,h)=>{
    const [A,B]=grid(X,Z),x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
    const d=Math.min(Math.max(Math.abs(x-.7)-14.2,Math.abs(z)-3.48),
      Math.max(Math.abs(x)-3.56,Math.abs(z+.61)-9.82),
      Math.max(Math.abs(x+5.36)-1.88,Math.abs(z+5.29)-2.2))
    const u=Math.min(1,Math.max(0,(d-1.95)/4))
    return 28+(h-28)*u*u*(3-2*u)
  })
}

// Geograph 1177489 and 5277905, the two north aspects, 4199095
// from the Hall, and 8304759 from the south. The corner buttresses
// change section at the string below the bell chamber. Hopkins,
// The English Village Church (1921), plate 81, shows the slender
// flagstaff, four crenels a side and open north porch from the NW.
function tower(f){
  masonry(f,0,11.42,0,6.36,6.58,6.36,rubble)
  f.cyl(.17,16.262,.31,.047,.07,3.794,'#ae9b72',8)
  f.ball(.17,18.17,.31,.086,.116,.086,weather)
  for(const [y,w,h,col] of [[10.6,6.68,.146,weather],[10.71,6.61,.11,ashlar],
    [14.17,6.59,.12,weather],[14.28,6.78,.142,ashlar],[14.38,6.65,.09,edge]])
    f.box(0,y,0,w,h,w,col)
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,3.18)
    window(side,0,10.91,1.76,2.79,2,false,true)
    if(i===0||i===3)window(side,1.34,8.95,.437,1.16,1)
    masonry(side,0,14.754,-.159,6.37,.81,.375,rubble)
    side.box(0,15.096,-.142,6.42,.131,.508,ashlar)
    for(let j=-1;j<=2;j++){
      const x=j*1.444,corner=j===2
      masonry(side,x,15.317,corner?-.292:-.139,corner?.634:.811,.54,corner?.634:.387,rubble)
      side.box(x,15.616,corner?-.292:-.139,corner?.743:.915,.128,corner?.743:.487,ashlar)
    }
    // Offset corner rises to an inclined weathering. The low run
    // stands in the valley between two independently pitched roofs.
    const q=face(side,3.07,-.117,pi/4)
    masonry(q,0,8.021,.053,.675,4.76,.592,ashlar)
    q.box(0,10.387,.106,.71,.204,.66,weather,0,0,.42)
    masonry(q,0,11.59,.007,.619,1.729,.473,ashlar)
    q.box(0,12.503,.046,.677,.298,.549,edge,0,0,.69)
    q.box(0,10.041,.329,.515,.429,.216,weather)
    q.ball(0,10.068,.479,.206,.2,.165,ashlar)
    for(const k of sides)q.ball(k*.083,10.12,.615,.038,.037,.037,weather)
  }
}

function plankDoor(f,w,h){
  for(let i=0;i<9;i++)f.box(w*((i+.5)/9-.5),h/2,.036,w/9-.009,h,.087,oak)
  for(const j of [.34,h-.34]){
    f.box(0,j,.102,w*.945,.087,.051,iron)
    for(const k of sides){
      f.beam(k*w*.28,j,.135,k*w*.415,j+.127,.135,.042,iron)
      f.beam(k*w*.28,j,.135,k*w*.415,j-.127,.135,.042,iron)
    }
  }
  f.cyl(.21,.91,.114,.078,.078,.049,iron,10,0,pi/2)
  f.ball(.21,.91,.159,.047,.047,.06,'#9d7d48')
}

function doorway(f,w,h,rise,blocked=false){
  for(const k of sides){
    f.box(k*(w/2+.067),h/2,.086,.178,h,.174,ashlar)
    f.box(k*(w/2+.126),h,.142,.283,.158,.193,weather)
  }
  order(f,0,h,w/2+.065,rise,.104,.158,ashlar)
  order(f,0,h,w/2+.195,rise+.144,.159,.097,edge)
  if(blocked)masonry(f,0,h/2,.032,w-.068,h,.059,'#ada086')
  else plankDoor(f,w,h)
}

function porch(f){
  // The two-centred outer opening stays clear through to the nave.
  // The 19th-century plank door is swung inward against the west jamb.
  const d=3.69,w=3.51,h=3.32
  f.footprint(0,d/2,w,d)
  f.box(0,-.013,d/2,w,.167,d,'#a29780')
  for(const k of sides){
    masonry(f,k*1.551,h/2-.315,d/2,.408,h+.63,d,rubble)
    f.obstacle(k*1.551,d/2,.408,d)
    f.box(k*1.191,.329,d/2,.348,.49,d-.84,ashlar)
    f.obstacle(k*1.191,d/2,.348,d-.84)
  }
  roof(face(f,0,0,-pi/2),d,w,h,2.113,3,true)
  const p=face(f,0,d)
  archHead(p,1.027,w/2,1.875,.974,h,.42)
  for(const k of sides){
    masonry(p,k*1.277,.63,-.217,.493,2.49,.419,rubble)
    p.obstacle(k*1.277,-.217,.489,.444)
    for(let j=0;j<3;j++){
      const r=1.034+j*.106
      p.cyl(k*r,.99,.127-j*.06,.076,.093,1.86,ashlar,10)
      for(const y of [.168,1.86])p.box(k*r,y,.111-j*.063,.189,.187,.221,edge)
      order(k>0?p:face(p,0,-.446,pi),0,1.87,r,.993+j*.112,.113-j*.06,.107,j===1?weather:edge)
    }
    p.box(k*1.371,2.016,.103,.235,.223,.23,ashlar)
    p.box(k*1.801,1.55,-.28,.078,3.14,.084,weather)
    f.box(k*.834,1.116,.085,.208,2.17,.212,ashlar)
    f.box(k*.923,1.101,.182,.057,2.2,.119,edge)
  }
  order(f,0,2.158,.837,.324,.134,.143,ashlar)
  f.box(0,2.56,.111,2.06,.155,.176,ashlar)
  for(const [x,y,r] of [[0,2.78,.186],[-1.105,1.27,.152]]){
    f.box(x,y+.169,.11,r*2,.337,.06,weather)
    order(f,x,y+.34,r,.149,.158,.068,edge,5)
    f.box(x,y,.15,r*2+.185,.098,.264,ashlar)
  }
  const leaf=face(f,.742,-1.27,-pi/2)
  plankDoor(leaf,1.443,2.121)
  leaf.obstacle(0,0,1.443,.114)
}

// The arms use independent lengths and gables. In each local frame
// x points out from the crossing. The front of each wall is z=0.
function arm(s,angle,len,w,h,rise,part){
  const f=face(face(s,0,0,angle),3.175,0)
  const nave=part==='nave',choir=part==='choir',short=!nave&&!choir
  f.footprint(len/2,0,len,w)
  f.box(len/2,-.043,0,len,.22,w,'#a69981')
  roof(f,len,w,h,rise,nave?8:short?5:9)
  for(const k of sides){
    const g=face(f,len/2,k*w/2,k<0?pi:0)
    const entrance=nave&&k>0,doorX=2.25-len/2
    function panel(x,X){
      masonry(g,(x+X)/2,h/2-.73,-.254,X-x,h+1.46,.508,rubble)
      g.box((x+X)/2,.338,.047,X-x,.162,.161,ashlar)
      g.obstacle((x+X)/2,-.254,X-x,.508)
    }
    if(entrance){
      panel(-len/2,doorX-.787)
      panel(doorX+.787,len/2)
      const opening=face(g,doorX,0)
      archHead(opening,.787,.787,2.16,.32,h,.508)
      porch(opening)
    }else panel(-len/2,len/2)
    const inside=face(g,0,-.508,pi)
    function bay(x,y,width,height,n){
      window(g,x,y,width,height,n)
      window(inside,-x,y,width,height,n,true)
    }
    if(nave){
      bay(k*(len*.694-len/2),2.04,1.437,3.106,2)
      if(k<0)doorway(face(g,-doorX,0),1.349,1.785,.774,true)
    }else if(choir){
      for(const x of [-1,1])bay(x*len*.309,1.483,2.05,3.844,3)
      if(k>0)doorway(g,1.027,1.91,.272)
      else doorway(inside,1.098,1.93,.297)
    }
    if(!short){
      const x=choir?k*len*.014:k*1.24
      g.box(x,h/2,.112,.085,h,.098,weather)
      for(const y of [.49,2.54,4.47])g.box(x,y,.11,.119,.046,.147,ashlar)
    }
  }
  const end=face(f,len,0,pi/2),inside=face(end,0,-.52,pi)
  masonry(end,0,h/2-.73,-.26,w,h+1.46,.52,rubble)
  end.box(0,.341,.04,w+.048,.161,.147,ashlar)
  end.obstacle(0,-.26,w,.52)
  for(const k of sides)buttress(end,k*(w/2-.35),short?3.423:h-.47)
  for(const p of [inside,end]){
    const inner=p===inside
    if(short)window(p,0,1.58,2.256,4.593,3,inner)
    else window(p,0,nave?2.98:2.26,3.945,nave?4.31:5.128,5,inner)
  }
  if(nave)doorway(end,1.473,1.87,.856,true)
  if(short)end.box(0,7.816,.107,.36,.23,.334,weather)
}

function vestry(s){
  // The north lean-to and its square stack on Garlick 4484235.
  const f=face(s,8.945,-3.433,pi)
  const d=2.88,w=4.19,h=3.324
  masonry(f,0,h/2-.71,d/2,w,h+1.42,d,rubble)
  f.block(0,d/2,w,d)
  const pitch=new T.Shape()
  pitch.moveTo(-d,h)
  pitch.lineTo(0,h+2.201)
  pitch.lineTo(0,h)
  pitch.closePath()
  const wedge=new T.Mesh(new T.ExtrudeGeometry(pitch,{depth:w,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:rubble}))
  wedge.castShadow=wedge.receiveShadow=true
  face(f,-w/2,0,pi/2).add(wedge)
  f.box(0,4.432,d/2,w+.17,.144,Math.hypot(d,2.201)+.195,'#726456',0,0,.652)
  for(const k of sides)f.beam(k*2.04,5.67,0,k*2.04,3.426,d,.21,ashlar)
  masonry(f,.732,4.11,2.476,1.057,8.569,.93,rubble)
  for(const y of [6.61,8.37])f.box(.732,y,2.476,1.21,.171,1.112,weather)
  f.box(.732,8.51,2.476,1.11,.122,1.03,ashlar)
}

export function minsterChurch(g){
  foundation()
  const f=site(0,0,a,b,turn)
  f.footprint(0,0,6.35,6.35)
  f.box(0,-.041,0,6.4,.216,6.4,'#a89a80')
  tower(f)
  arm(f,pi,10.017,6.857,5.84,3.824,'nave')
  arm(f,0,11.671,6.878,5.711,3.722,'choir')
  arm(f,pi/2,6.971,6.946,5.685,3.872,'north')
  arm(f,-pi/2,5.622,6.945,5.671,3.865,'south')
  vestry(f)
  fittings(f)
  churchyard(g)
}

// Churchyard. WODC Conservation Area Character Appraisal p.2
// shows an open timber gate. No covered lychgate on the OS sheet.
// Use the dry stone wall and rough upright copings in Geograph
// 1008748, 2734797 and 4199095. Manor Farm forms the NE boundary.
function boundary(points,height){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i]
    const n=Math.ceil(Math.hypot(X-x,Z-z)/2.41)
    for(let j=0;j<n;j++){
      const a=x+(X-x)*j/n,b=z+(Z-z)*j/n
      const f=run(a,b,a+(X-x)/n,b+(Z-z)/n)
      masonry(f,0,height/2-.423,0,f.w+.039,height+.846,.536,'#a39278')
      f.obstacle(0,0,f.w,.536)
      const slabs=Math.round(f.w/.257)
      for(let k=0;k<slabs;k++)f.box(((k+.5)/slabs-.5)*f.w,height+.073,0,
        f.w/slabs-.012,.211+.086*Math.sin(j*3+k),.497,k%3?weather:ashlar,0,.19*Math.cos(a+k))
    }
  }
}
function gate(a,b,angle,w,posts=true){
  const f=site(0,0,a,b,angle)
  for(const k of sides){
    const x=k*w/2
    if(posts){
      masonry(f,x,.622,0,.568,2.18,.581,rubble)
      f.box(x,1.719,0,.712,.132,.722,ashlar)
      f.box(x,1.827,0,.632,.105,.625,weather)
    }else f.box(x,.597,0,.204,1.749,.202,oak)
    f.obstacle(x,0,posts?.574:.207,posts?.572:.205)
  }
  // Fold the leaf clear of the entrance, with the heel by the post.
  const d=w-(posts?.61:.248)
  const g=face(f,-w/2+.142,d/2+.327,-pi/2)
  for(const k of sides)g.box(k*(d-.11)/2,.665,0,.111,1.193,.097,oak)
  for(let j=0;j<5;j++)g.box(0,.244+j*.228,0,d,.088,.114,'#705134')
  g.beam(-d*.47,.24,.076,d*.47,1.142,.076,.097,oak)
  for(const y of [.278,1.113])g.box(-d*.329,y,.099,.32*d,.052,.06,iron)
  g.obstacle(0,0,d,.115)
}

// Little family (1795), NHLE 1200567, and Mary Green (1797),
// 1053436. Moulded plinths and roll spines over fielded side
// panels. Bill Nicholls, Geograph 7717057, shows the relief.
function chest(a,b,high){
  const f=site(0,0,a,b,turn)
  const h=high?.981:.639
  masonry(f,0,h/2,0,1.992,h,.858,'#ad9f87',0,'ashlar')
  for(const [y,w,d,t] of [[-.079,2.24,1.069,.403],[.148,2.118,.951,.117],
    [h,2.113,.992,.082],[h+.102,2.242,1.048,.131],[h+.218,2.072,.935,.111]])
    f.box(0,y,0,w,t,d,weather)
  for(const k of sides){
    const side=face(f,0,k*.428,k<0?pi:0)
    for(const x of [-.941,-.687,.687,.941])side.box(x,h/2+.054,.041,.059,h-.132,.097,ashlar)
    for(const y of [.233,h-.094])side.box(0,y,.037,1.894,.062,.077,ashlar)
    for(const x of [-.809,0,.809])side.box(x,h/2+.068,.028,x?.151:1.25,h-.418,.04,'#a09680')
    f.box(k*1.01,h/2+.062,0,.061,h-.331,.678,ashlar)
    if(high)f.box(0,h+.311,k*.158,1.827,.147,.381,ashlar,0,0,k*.34)
  }
  if(high)f.cyl(0,h+.4,0,.103,.103,1.873,weather,8,pi/2)
  f.obstacle(0,0,2.239,1.064)
}

// The paths, principal chest tombs and the yew by the southern
// transept fix the open ground. The remaining grave positions and
// grouping are inferred from Geograph 1177489, 3692481 and 7717057.
function headstone(x,z,i){
  const f=site(0,0,x,z,turn+Math.sin(z)*.071+pi/2)
  const w=.482+.081*(i%4),h=.624+.104*(i%5),d=.103+.015*(i%4)
  const colour=['#a59577','#afa38a','#8e8976','#bbb09a','#898370'][i%5]
  if(i%13===4){
    f.box(0,.152,0,.652,.396,.425,weather)
    f.box(0,.371,0,.469,.154,.331,ashlar)
    f.box(0,.826,0,.173,1.013,.174,colour)
    f.box(0,1.055,0,.701,.174,.189,colour)
  }else{
    f.box(0,h/2-.117,0,w,h+.239,d,colour)
    if(i%4===1||i%4===3){
      f.cyl(0,h,0,w*.363,w*.363,d,colour,14,0,pi/2)
      if(i%4===3)for(const k of sides)f.cyl(k*w*.36,h,0,w*.137,w*.137,d,colour,9,0,pi/2)
    }else f.box(0,h+.035,0,w+.04,.087,d+.027,colour)
    if(i%3===1){
      f.box(0,h*.667,d*.52,.033,.209,.025,weather)
      f.box(0,h*.706,d*.52,.17,.029,.027,weather)
    }
  }
  f.obstacle(0,0,w,d)
}

function churchyard(g){
  parcel([[-18638,-4902],[-18611,-4908],[-18610,-4901.4],[-18595,-4906],
    [-18588,-4896],[-18572,-4853],[-18619,-4834]],lawn)
  // The thin gravel walks continue out of the churchyard across
  // the meadows and between the two water crossings.
  for(const [line,width] of minsterLovellPaths)path(line,width)
  boundary([[-18638,-4900.92],[-18633,-4900.92],[-18618.89,-4903.48]],1.089)
  boundary([[-18615.12,-4904.43],[-18611.63,-4905.28],[-18610,-4901.4]],1.059)
  boundary([[-18638,-4900.92],[-18628.1,-4865.2],[-18622.16,-4843.78]],1.203)
  boundary([[-18621.32,-4840.63],[-18619.58,-4834.26],[-18607,-4839.84],
    [-18585.12,-4847.63],[-18572.31,-4853.42],[-18572.91,-4856.34]],1.315)
  gate(-18617,-4903.96,-.247,3.887,false)
  gate(-18621.74,-4842.21,1.302,3.281,false)
  gate(-18573.41,-4858.42,1.331,4.229)
  path([[-18606,-4877],[-18604.51,-4874.53],[-18604.17,-4873.32]],1.453)
  path([[-18615.5,-4865.7],[-18613,-4860],[-18609.4,-4857.1],[-18603,-4854.25]],1.321)
  chest(-18617.64,-4868.88,true)
  chest(-18610.57,-4877.43,true)
  chest(-18607.95,-4871.64,false)
  chest(-18618.88,-4881.65,false)
  chest(-18595.7,-4885.74,false)
  let n=0
  for(const [a,b,count,step] of [
    [-18627.1,-4898,4,2.42],[-18623.4,-4895,6,2.05],[-18618.76,-4892,4,1.96],
    [-18623.6,-4880.78,3,2.157],[-18618.77,-4877,4,1.933],[-18619.7,-4859,4,1.77],
    [-18606.18,-4894.64,4,1.98],[-18603.44,-4898,6,1.617],[-18598.32,-4893.1,4,1.864],
    [-18594.47,-4895.5,5,1.765],[-18591.61,-4891,4,1.967],
    [-18609.53,-4886.31,2,1.864],[-18609.31,-4881.52,2,1.678],[-18601.77,-4884,2,1.886],
    [-18608.56,-4861.5,2,1.519],[-18591.53,-4864.32,4,1.436],
    [-18587.41,-4864,4,1.43],[-18582.51,-4864.5,4,1.39],
    [-18617.37,-4842.56,4,1.486],[-18612.74,-4845.75,3,1.728],[-18609.27,-4847.3,3,1.316],
    [-18604.9,-4847.38,3,1.729],[-18595.86,-4851.01,2,1.556],[-18591.08,-4851.17,2,1.375]
  ])for(let j=0;j<count;j++){
    const x=a+j*.228+.182*Math.sin(3*n),z=b+j*step+.093*Math.cos(n)
    headstone(x,z,n++)
  }
  // Retain the south yew, the old broadleaf by the east wall and
  // compact groups north of the nave, with the gate sightline open.
  for(const [x,z,h] of [[-18602.5,-4851.14,12.8],[-18601.26,-4850.71,9.7],
    [-18594.42,-4887.98,10.3],[-18610.41,-4897.2,9.753],[-18619.32,-4869.3,7.714]])
    tree(g,x,z,h,0,true)
  for(const [x,z,h] of [[-18631,-4897,11.6],[-18623.28,-4867.62,11.94],[-18590.6,-4883.2,9.23]])
    broadleaf(g,x,z,h,true)
  broadleaf(g,-18577.1,-4863.5,8.2)
  for(const [x,z] of [[-18620.4,-4889.4],[-18618.7,-4850],[-18588,-4884],[-18598,-4846.85],
    [-18604,-4885.16],[-18626.1,-4870.25],[-18578.02,-4864.95],[-18593,-4861.11]]){
    const shrub=site(0,0,x,z)
    for(let j=-1;j<2;j++)shrub.ball(j*.61,.504,.32*j,1.014,1.087+.185*j,1.123,j?'#465634':'#56653e')
  }
}
