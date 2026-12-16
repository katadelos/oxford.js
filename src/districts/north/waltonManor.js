import * as T from 'three'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../west/castle.js'
import {face,pitch,stack,sash,door,opening,arch,trim,slate,iron,oak,brick,ash,pane,sides,pi} from '../central/highSouthStone.js'

// North and Jericho OS 25-inch sheets, checked against the 1873–76 town
// plan in Purcell, Institute of Digital Health, p.8. Earth plans and
// obliques over Walton, Woodstock and the Royal Oak, EA 1 m heights.
// Surviving ridges vary from 7–9 m on Walton to 11–13 m on the shop rows.
// Yard buildings, shop fittings, colours and lost elevations are estimates.
const red='#a5543d',stock='#b39771',white='#ddd3bd',tile='#824938',green='#324639'
const paint=[green,'#5e322c','#2f4044','#4c4739']
function range(s,[a,b],[A,B]){
  const x=(a+A)/2,z=(b+B)/2
  const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  f.w=Math.hypot(A-a,B-b)
  f.ground=face(s,x,z,Math.atan2(b-B,A-a))
  return f
}
function build(f,w,d,h,r,c,roof=slate){
  masonry(f,0,h/2-.5,-d/2,w,h+1,d,c,0,'brick')
  f.block(0,-d/2,w,d)
  f.box(0,h-.08,0,w,.19,.38,oak)
  if(r)pitch(f,0,h,-d/2,w,d,r,roof,c)
  return face(f,0,-d,pi)
}
function fence(s,points,h=1.73,c=brick){
  for(let i=1;i<points.length;i++){
    const f=range(s,points[i-1],points[i])
    f.box(0,h/2-.49,0,f.w,h+.98,.33,c)
    f.box(0,h,0,f.w+.12,.13,.43,ash)
    f.block(0,0,f.w,.33)
  }
}
function shop(f,w,c){
  f.box(0,1.4,.109,w-.06,3.38,.27,c)
  f.box(0,.39,.29,w,.12,.39,c)
  for(const k of sides){
    f.box(k*(w/2-.18),1.38,.28,.24,3.25,.29,c)
    f.box(k*(w/2-.18),2.75,.32,.39,.18,.44,trim)
  }
  door(face(f,0,.24),1.13-w/2,1.1,2.38,c)
  const glass=w-2.44
  f.box(.77,1.58,.304,glass,2,.12,pane)
  for(const y of [.64,1.24]){
    f.box(.77,y,.52,glass,.08,.4,oak)
    for(let i=0;i<6;i++){
      const x=.77+glass*((i+.5)/6-.5)
      const h=.18+.055*((i*7+Math.round(w*2))%4)
      f.box(x,y+.04+h/2,.49,glass*.111,h,.21,[ash,brick,stock,green][i%4])
      f.box(x,y+h*.6,.6,glass*.072,.09,.02,trim)
    }
  }
  for(let j=0;j<=4;j++)f.box(.77+glass*(j/4-.5),1.57,.72,.063,2.1,.1,trim)
  f.box(.77,2.03,.72,glass,.082,.11,trim)
  for(const k of sides)f.box(.77+k*glass/2,1.57,.47,.119,2.27,.59,c)
  f.box(.77,.46,.51,glass,.22,.62,c)
  f.box(.77,2.63,.51,glass,.21,.62,c)
  f.box(0,3.02,.3,w,.56,.33,c)
  f.box(0,3.32,.34,w+.04,.133,.56,ash)
}
function row(s,a,b,n,d,h,r,c,shops=0,yard=0){
  const f=range(s,a,b),w=f.w/n,back=build(f,f.w,d,h,r,c)
  const tall=h>7.7
  for(let j=0;j<n;j++){
    const x=(j+.5)*w-f.w/2,k=j%2?-1:1,front=face(f,x,0)
    const colour=paint[(j+n)%4]
    if(j<shops)shop(front,w,colour)
    else{
      door(front,-k*.231*w,1.03,2.32,colour)
      sash(front,k*.169*w,1.64,Math.min(1.65,w*.32),1.66,3)
    }
    for(const y of tall?[h-4.26,h-1.54]:[h-1.47]){
      for(const side of sides)sash(front,side*w*.223,y,Math.min(w*.22,1.16),y<h-2?1.72:1.47,2)
      sash(back,-x+w*.17,y,1.14,1.36,2)
    }
    if(j%2===0||n===1)stack(f,x+w*.338,h+r-.24,-d*.53,tall?4:3,brick)
    const extension=2.74+1.21*(j%3)
    const rear=face(back,-x-k*w*.223,extension)
    build(rear,w*.49,extension,3.3,1.04,brick)
    opening(rear,0,1.71,1,1.26,2)
    door(back,-x+k*w*.22,1,2.13,oak)
    if(yard){
      back.box(-x-w*.5,.57,yard/2,.16,1.9,yard,stock)
      back.box(-x,.54,yard,w,1.85,.2,brick)
      if(j%3===1)build(face(back,-x,yard-.8),w*.71,2.92,2.32,.76,oak)
    }
  }
  return f
}

// Jackson's Oxford Journal, 13 Oct 1883 (Oxford History, Walton Street
// Chapel): red brick, Early English, 60 by 38 feet and 48 feet high.
// The schoolroom continues east. The lancet arrangement is conjectural.
function wesleyan(s){
  const f=range(s,[-370.2,-729.4],[-365.95,-718.63])
  const d=18.29,w=f.w,h=8.68
  const nave=face(f,0,-d/2,pi/2)
  masonry(f,0,h/2-.55,-d/2,w,h+1.1,d,red,0,'brick')
  f.block(0,-d/2,w,d)
  pitch(nave,0,h,0,d,w,5.95,slate,red)
  const lancet=(p,x,y,width,height)=>{
    p.box(x,y+height/2,.09,width+.33,height,.22,ash)
    p.box(x,y+height/2,.22,width,height,.1,pane)
    p.gable(x,y+height,.11,.23,width*.85+.16,width+.33,ash,pi/2)
    p.gable(x,y+height,.24,.12,width*.85,width,pane,pi/2)
    p.box(x,y+height*.5,.3,.075,height,.092,trim)
    p.box(x,y,.19,width+.54,.2,.49,trim)
  }
  for(const k of sides){
    const side=face(f,k*w/2,-d/2,k*pi/2)
    for(let j=-2;j<=2;j++){
      lancet(side,j*3.57,2.2,1.48,4.42)
      side.box(j*3.57-1.76,3.64,.23,.57,8.3,.87,red)
    }
    f.beam(k*(w/2+.15),h,.19,0,14.82,.19,.32,trim)
    f.box(k*5.26,4.12,.29,.85,9.46,1.12,brick)
    f.box(k*5.26,8.96,.26,1.04,.22,1.32,trim)
    lancet(f,k*3.75,1.71,1.06,4.41)
    lancet(f,k*1.68,4.38,1.21,4.53)
  }
  lancet(f,0,4.38,1.34,6.56)
  f.box(0,4.12,.13,w,.21,.43,trim)
  for(const k of sides)f.box(k*(w/4+.69),.74,.13,w/2-1.38,.21,.43,trim)
  door(f,0,2.04,2.59,oak)
  f.gable(0,2.78,.27,.63,1.43,3.04,ash,pi/2)
  f.gable(0,2.72,.57,.15,1.14,2.12,oak,pi/2)
  f.box(0,14.94,.14,.16,1.46,.16,trim)
  f.box(0,15.18,.14,.93,.16,.16,trim)
  const school=face(f,0,-d-11.45,pi)
  build(school,12.55,11.45,5.72,2.74,brick)
  for(let i=-2;i<=2;i++)lancet(school,i*2.35,1.61,1.17,2.41)
  for(const k of sides){
    f.box(k*3.41,.29,4.04,4.56,1.71,.35,red)
    f.box(k*3.41,1.17,4.04,4.61,.16,.49,trim)
    f.box(k*1.45,1.86,4.04,.69,.19,.74,ash)
    f.box(k*1.45,.69,4.04,.57,2.2,.59,red)
  }
}

function walton(s){
  // Davis's shop row of 1884–85 and Walter Gray's c.1887 return
  // (Walton Manor Residents' Association, Adelaide and Observatory
  // Streets). Keep both corner plots open to the side streets.
  row(s,[-380,-752.6],[-375.8,-738.1],3,12.32,7.94,2.59,stock,0,14)
  wesleyan(s)
  row(s,[-364.42,-710.5],[-352.5,-694.16],4,10.01,6.07,2.57,stock,0,17)
  row(s,[-352.5,-694.16],[-335.48,-670.62],6,9.37,8.64,2.65,stock,6,12)
  row(s,[-323,-660.7],[-301.18,-638.12],6,11.19,9.06,2.92,stock,6,9)
  row(s,[-293.06,-628.6],[-267.54,-603.71],7,10.19,8.67,2.86,red,7,8)
  // West of the crossing, close the gaps between the existing Jericho
  // rows with the returning shop, back court and passage to the cemetery.
  row(s,[-311.6,-630.1],[-334.5,-653.65],6,8.32,6.21,2.28,stock,2)
  row(s,[-342,-662.64],[-355.33,-679.22],4,9,6.01,2.42,red)
  // The large blocks beside Walton on the late OS plate postdate the
  // 1924 plan. Jericho Study, appendix 2 pp.2–3, plots 19–27. Retain
  // the enclosure, grass, tree line and Walton entrance of the earlier plan.
  fence(s,[[-267,-601],[-240,-565],[-218,-537],[-188,-506],[-155,-532]],1.96,stock)
  fence(s,[[-264,-606],[-239,-625],[-221,-636],[-184,-663],[-152,-685],[-136,-697]],1.76,brick)
  fence(s,[[-155,-532],[-139,-546],[-116,-562],[-101,-616.79]],1.82,stock)
  // West gate at the break in the enclosing wall. Its course across
  // the paddock to the observatory drive is approximate.
  for(const [a,b,A,B] of [[-268,-603,-238,-612],[-238,-612,-196,-631],[-196,-631,-153,-652]]){
    s.box((a+A)/2,-.069,(b+B)/2,Math.hypot(A-a,B-b)+.21,.19,2.28,'#b9a78a',Math.atan2(b-B,A-a))
  }
  for(const [a,b] of [[-267,-601],[-264,-606]]){
    s.box(a,.75,b,.74,3.27,.74,stock)
    s.box(a,2.41,b,.94,.24,.94,trim)
  }
  // Plot walls and the short yard ranges inside the two corner rows.
  fence(s,[[-373,-736],[-341,-747],[-331,-729],[-297,-680]],1.63)
  fence(s,[[-310,-676],[-323,-695],[-331,-710]],1.48)
  fence(s,[[-285,-648],[-304,-673]],1.41)
  for(const [a,b,A,B] of [[-323,-705,-316,-696],[-282,-628,-270,-637],[-307,-680,-300,-685]]){
    const shed=range(s,[a,b],[A,B])
    build(shed,shed.w,4.16,3.21,1.53,brick)
    shed.box(0,1.3,.09,3.1,2.87,.2,oak)
  }
  for(const [x,z,h] of [[-255,-596,10],[-249,-588,11],[-240,-576,8],[-226,-561,11],[-217,-547,9],
    [-201,-538,12],[-197,-529,9],[-192,-519,11],[-184,-526,9],[-177,-535,7],[-145,-554,11],
    [-172,-580,9],[-177,-597,7],[-205,-632,8],[-195,-637,10],[-155,-665,9]])tree(s,x,z,h)
}

// HE 1047071. St John's Terrace, 45–55 Woodstock Road. Fanlights,
// segmental heads, narrow balconies and six individual walled gardens.
function terrace(s){
  const f=range(s,[-45.46,-764.53],[-60.84,-790.79])
  const w=f.w/6,back=build(f,f.w,8.96,9.07,2.18,red)
  f.box(0,2.48,.04,f.w,.16,.35,trim)
  f.box(0,9.02,0,f.w+.2,.24,.63,trim)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*w,k=j%2?-1:1,p=face(f,x,0)
    const left=-k*w*.24,right=k*w*.188
    door(p,left,1.13,2.22,paint[j%4])
    p.cyl(left,2.32,.155,.61,.61,.08,pane,16,0,pi/2)
    arch(p,left,2.39,.72,.72,.225,.18)
    p.box(left,1.95,.265,1.08,.72,.055,paint[j%4])
    for(const v of [-.82,0,.82])p.beam(left,2.36,.27,left+Math.sin(v)*.6,2.36+Math.cos(v)*.61,.27,.042,trim)
    sash(p,right,1.56,1.35,1.62)
    arch(p,right,2.48,.81,.57,.207,.17,brick)
    for(const side of sides){
      const u=side*w*.22
      sash(p,u,4.61,1.24,2.06)
      sash(p,u,7.65,1.15,1.53)
      p.box(u,8.57,.12,1.55,.23,.24,trim)
      p.box(u,3.43,.28,1.86,.16,.73,ash)
      p.box(u,4.27,.62,1.83,.078,.09,iron)
      for(let i=-5;i<=5;i++)p.box(u+i*.17,3.84,.62,.036,.87,.044,iron)
      for(const y of [4.53,7.48])sash(back,-x+u,y,1.14,1.57)
    }
    if(j%2)stack(p,-w/2,11,-4.4,5,brick)
    const lean=face(back,-x+1.07,6.54)
    build(lean,2.65,6.54,5.91,1.38,red)
    sash(lean,0,4.24,1,1.32)
    door(lean,0,1,2.04)
    const d=9.46+j*.36
    const garden=face(f.ground,x,0)
    garden.box(left,-.045,d/2,1.23,.22,d,'#bca88f')
    garden.box(right,-.056,d/2,2.5,.192,d-.5,'#79814c')
    for(const v of [2.1,d-1.34])garden.ball(right,.57,v,.93,.79,.82,'#516240')
    p.box(-w/2,.21,d/2,.21,1.26,d,brick)
    p.box(k*.71,.22,d,w-1.4,1.48,.36,red)
    p.box(k*.71,.92,d,w-1.4,.11,.43,ash)
    p.box(k*.71,1.34,d,w-1.4,.065,.08,iron)
    for(let i=-8;i<=8;i++)p.box(k*.71+i*.215,1.21,d,.038,.61,.05,iron)
    p.box(-w/2,.51,d,.39,1.91,.43,red)
    p.box(-w/2,1.51,d,.49,.14,.58,trim)
    p.block(k*.71,d,w-1.4,.31)
    const yard=33-j*1.43
    garden.box(.26,-.04,-9-yard/2,.92,.16,yard,'#b8a586')
    garden.box(-1.1,-.06,-14-yard/2,1.81,.2,yard-12,'#7b7644')
    if(j%2===0)tree(s,...p.point(1.48,-yard-5),5+j*.61)
    p.box(-w/2,.54,-9-yard/2,.21,2.24,yard,brick)
    p.box(0,.54,-9-yard,w+.17,2.24,.25,brick)
  }
}

function innSign(f,x,label){
  f.box(x,4.08,1.26,.11,.15,2.48,iron)
  f.beam(x,3.26,0,x,4.07,1.41,.09,iron)
  for(const k of sides){
    f.box(x,3.76,1.68+k*.52,.08,.72,.07,iron)
    f.sign(label,x+k*.07,3.09,1.68,1.56,.94,green,trim,k*pi/2)
  }
  f.box(x,3.07,1.68,.115,1.04,1.66,ash)
}

// Oxford History, Woodstock Road, 1876 plan / 1891 census, and
// 59 Woodstock Road heritage statement 377.HS.01 p.5. South Parade
// stood in front of St John's Brewery until the 1930s redevelopment.
// Retain the shop divisions without attributing the later tenants.
function parade(s){
  const shops=row(s,[-47.7,-801.65],[-64.65,-834.08],6,9.12,8.38,2.47,stock,6)
  const end=face(shops,-shops.w/2,-4.56,-pi/2)
  for(const y of [1.94,4.49,6.97])for(const k of sides)sash(end,2.19*k,y,1.28,1.57)
  end.sign('OBSERVATORY STREET',0,3.27,.14,3,.42,trim,iron)
  // Oxford History, Daniel George Hall (1839–99), 1891 census and
  // c.1898 sale. A public house with its own brewing yard, no tenant sign.
  const plume=range(s,[-104.92,-783.54],[-95.21,-789.65])
  const plumeRear=build(plume,plume.w,11.19,6.77,2.65,brick)
  plume.box(0,1.33,.08,plume.w,3.48,.23,green)
  plume.box(0,3.04,.19,plume.w,.61,.53,green)
  plume.box(0,3.41,.21,plume.w+.18,.14,.69,trim)
  door(face(plume,0,.27),0,1.41,2.51,oak)
  for(const k of sides){
    const bay=face(plume,k*3.24,.69)
    bay.box(0,1.19,-.3,3.31,3.06,.62,green)
    opening(bay,0,1.68,2.96,1.58,4,2)
    bay.box(0,2.77,-.22,3.61,.19,1.08,ash)
    for(let j=0;j<4;j++)bay.box(j*.79-1.19,.46,.04,.64,.56,.11,'#465646')
    stack(plume,k*4.59,9.19,-5.52,3,brick)
  }
  for(const x of [-3.23,0,3.23]){
    sash(plume,x,5.07,1.55,1.86)
    sash(plumeRear,x,5.03,1.22,1.63)
  }
  plume.sign('PLUME OF FEATHERS',0,3.04,.49,8.53,.47,green,trim)
  innSign(plume,4.87,'FEATHERS')
  const brewery=range(s,[-94.13,-790.41],[-85.53,-795.13])
  build(brewery,brewery.w,16.46,7.26,2.88,red)
  for(const side of sides){
    opening(brewery,side*2.83,4.99,1.3,2.12)
    brewery.box(side*.84,1.48,.1,1.62,3.36,.24,oak)
  }
  brewery.sign('BREWERY',0,3.85,.146,3.87,.59,oak,trim)
  brewery.cyl(2.75,7,-14,.53,.98,15,brick,12)
  brewery.cyl(2.75,14.29,-14,.69,.7,.36,red,12)
  const rear=range(s,[-113,-822],[-77,-830])
  build(rear,rear.w,5.31,4.97,1.94,brick)
  for(let i=-3;i<=3;i++)opening(rear,i*4.92,2.71,1.62,1.7)
  fence(s,[[-111,-822],[-110,-811],[-105,-799]],2.01)
  // Horse & Jockey rebuilt in brick in 1880 (WMRA, Woodstock Road).
  const inn=range(s,[-70.3,-845.33],[-77.65,-863.28])
  const back=build(inn,inn.w,11.4,9.74,3.26,red)
  for(const p of [inn,back,face(inn,-inn.w/2,-5.7,-pi/2)]){
    const n=p===inn||p===back?5:3
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*3.58
      if(j===(n-1)/2)door(p,x,1.57,2.86,green)
      else opening(p,x,1.79,2.19,2,3,1,trim)
      for(const y of [5.14,8.14])sash(p,x,y,1.54,1.93)
    }
    p.box(0,3.52,.13,n*3.69,.69,.33,green)
    p.sign('HORSE & JOCKEY',0,3.52,.31,n*2.94,.58,green,'#efd597')
    p.box(0,6.49,.11,n*3.69,.22,.34,trim)
  }
  for(const k of sides)stack(inn,k*7.69,12.81,-5.5,4,brick)
  innSign(inn,-8.6,'JOCKEY')
  row(s,[-111.28,-832.65],[-99.86,-835.41],2,9.43,6.36,2.24,stock)
  const stable=range(s,[-107,-845],[-114,-862])
  build(stable,stable.w,5.33,3.81,1.94,brick)
  for(let i=-2;i<=2;i++)stable.box(i*3.42,1.2,.11,2.8,2.94,.16,oak)
  row(s,[-79.1,-866.89],[-91.64,-896.41],6,9.41,6.38,2.94,stock,0,11.7)
}

// The Royal Oak and its lower wings. HE 1372274, RCHM 189. The
// projecting modern bay windows are omitted. The two tiled dormers
// and brick end stacks are distinct in the oblique across the court.
function royalOak(s){
  const f=range(s,[55.29,-645.53],[60.26,-634.13])
  const b=build(f,f.w,6.51,5.31,2.71,white,tile)
  for(const k of sides){
    const x=k*3.93
    stack(f,k*5.58,7.64,-3.32,3,brick)
    opening(f,x,1.53,2.07,1.46,4)
    sash(f,x,4.11,1.44,1.53)
    sash(b,x,3.91,1.32,1.43)
    const dormer=face(f,k*3.21,-.46)
    dormer.box(0,5.68,.03,1.92,1.42,.18,white)
    pitch(face(dormer,0,-1.19,pi/2),0,6.34,0,2.82,1.93,.92,tile,white)
    sash(dormer,0,5.76,1.17,1.12,2)
    const wing=face(f,k*(f.w/2+2.31),-.75)
    build(wing,4.62,7.54,4.48,2.31,white,k<0?slate:tile)
    opening(wing,0,1.44,2.02,1.41)
    sash(wing,0,3.61,1.16,1.07,2)
  }
  sash(f,0,4.1,1.29,1.52)
  const porch=face(f,0,1.49)
  porch.box(0,1.07,-.83,2.45,2.99,1.64,white)
  pitch(face(porch,0,-.82,pi/2),0,2.53,0,1.88,2.54,.91,tile,white)
  door(porch,0,1.36,2.25,green)
  for(const k of sides)f.sign(k<0?'THE ROYAL':'OAK',k*3.92,2.74,.23,4.34,.52,green,'#e6cf95')
  innSign(f,-5.16,'ROYAL OAK')
  row(s,[66.21,-643.37],[76.12,-647.5],1,5.7,4.32,2.1,brick)
  f.ground.box(0,-.052,2.93,21.31,.21,6.12,'#b9a489')
  fence(s,[[52,-651],[77,-661],[83,-646],[65,-639]],1.61)
  fence(s,[[61.7,-627],[81,-635],[85,-623],[69,-617]],1.41)
}

// HE 1369466. The coupled doors and plastered fronts of St Giles
// Terrace contrast with the later red brick pair of 1884 at 38–40.
function gilesTerrace(s){
  const f=range(s,[71.46,-594.56],[88.62,-543.63])
  const back=build(f,f.w,9.02,8.57,0,'#d8c8a9'),w=f.w/12
  const geometry=new T.CylinderGeometry(1,1,2.1,4).rotateY(pi/4)
  const points=geometry.attributes.position
  for(let i=0;i<points.count;i++){
    const ridge=points.getY(i)>0
    points.setX(i,points.getX(i)*(ridge?f.w-8.7:f.w+.24)/Math.SQRT2)
    points.setZ(i,points.getZ(i)*(ridge?.13:9.48)/Math.SQRT2)
  }
  geometry.computeVertexNormals()
  const hip=new T.Mesh(geometry,new T.MeshLambertMaterial({color:slate}))
  hip.position.set(0,9.62,-4.51)
  hip.castShadow=hip.receiveShadow=true
  f.add(hip)
  f.box(0,.06,.018,f.w,1.28,.37,ash)
  f.box(0,8.45,.11,f.w,.34,.43,trim)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*w,k=i%2?1:-1
    const p=face(f,x,0)
    const a=-k*(w*.5-.87)
    door(p,a,1.13,2.36,paint[i%4])
    for(const u of sides)p.box(a+u*.69,1.16,.198,.155,2.73,.27,trim)
    sash(p,k*.77,1.64,1.39,1.76)
    for(const y of [4.49,7.11]){
      sash(p,0,y,1.57,y===4.49?1.85:1.5)
      sash(back,-x,y,1.26,1.58)
    }
    p.box(0,5.65,.21,2.18,.19,.51,trim)
    if(i%2===0)stack(p,-w/2+.31,10.59,-4.72,4,brick)
    const length=3.76+i%4
    const wing=face(back,-x+k*1.03,length)
    build(wing,2.27,length,4.82,1.25,brick)
    sash(wing,0,3.62,1.06,1.28)
    door(back,-x-k*1.07,.93,1.93)
    back.box(-x-w/2,.5,8.64,.19,2.2,17.28,stock)
    back.box(-x,.5,17.28,w,2.2,.18,stock)
  }
  f.sign('ST GILES TERRACE',-f.w/2+2.11,3.03,.18,3.64,.42,trim,iron)
  const pair=row(s,[64.98,-617.2],[69.01,-605.24],2,11.55,8.18,2.91,red,0,11)
  pair.box(0,3.27,.14,pair.w,.18,.27,trim)
  pair.gable(0,8.11,-2.14,4.57,2.46,5.82,red,pi/2)
  pitch(face(pair,0,-2.18,pi/2),0,8.11,0,4.65,5.92,2.48,slate,red)
  for(const k of sides)sash(face(pair,0,.17),k*1.09,8.83,.89,1.13,2)
  pair.sign('1884',0,8.63,.37,.87,.49,trim,oak)
  // Parish buildings and smaller houses south to the churchyard.
  row(s,[89.8,-541.28],[94.01,-526.89],3,10.68,7.84,2.52,stock,0,7)
  const hall=range(s,[95,-522.5],[100.48,-504.96])
  const end=build(hall,hall.w,12.37,7.92,3.51,red)
  for(const k of sides){
    for(const x of [3.19,6.62]){
      opening(hall,k*x,2,1.87,2.36)
      opening(hall,k*x,5.82,1.86,2.74)
      sash(end,k*x,5.43,1.3,1.83)
    }
    hall.box(k*8.73,3.65,.12,.68,8.48,.82,brick)
  }
  hall.box(0,3.78,.12,hall.w,.24,.38,trim)
  door(hall,0,1.86,2.96)
  arch(hall,0,2.95,1.1,.8,.21,.16)
  opening(hall,0,5.82,2.25,2.74)
  row(s,[77.06,-525.17],[71.45,-542.46],4,9.71,8.32,2.56,stock,2)
}

// Northgate House and the detached houses facing the Observatory.
// Oxford History, Woodstock Road numbering, even nos 46–60 (1876,
// 1881 and 1891). Reconstruct the deep gardens before the new lodge
// of 1904 and the institutional buildings on the later sheet.
function villas(s){
  for(const [a,b,A,B,d,h,c,depth] of [
    [46.82,-672.11,51.2,-661.55,10.16,6.35,stock,19],
    [36,-696.3,41.4,-683.66,14.26,8.96,red,21],
    [27.28,-722.47,32.4,-710.66,12.83,9.34,brick,29],
    [5.1,-748.91,9.86,-738.3,11.12,7.44,stock,43],
    [-4.94,-771.37,-.38,-761.67,10.8,6.73,white,49],
    [-14.8,-796.58,-8.91,-784.38,14.43,9.48,red,42],
    [-32.49,-830.74,-25.2,-814.21,13.61,9.71,stock,32]
  ]){
    const f=range(s,[a,b],[A,B]),w=f.w,back=build(f,w,d,h,3.6,c)
    const paired=b< -800
    for(const k of sides){
      const x=k*w*.31
      const bay=face(f,x,1.08)
      build(bay,3.24,1.14,3.34,.54,c)
      opening(bay,0,1.79,2.57,1.98)
      bay.box(0,3.39,.08,3.55,.24,.42,trim)
      sash(f,x,5.07,1.55,1.84)
      if(h>8)sash(f,x,h-1.39,1.32,1.51)
      if(paired||k<0)door(f,paired?k*1.31:0,1.37,2.74,green)
      stack(f,k*(w/2-1.19),h+3.02,-d*.59,4,red)
      for(let j=0;j<3;j++){
        const flank=face(f,k*w/2,-d*(j+.5)/3,k*pi/2)
        for(const y of [1.98,5.17])sash(flank,0,y,1.34,1.78)
      }
      for(const y of [1.9,5.09])sash(back,x,y,1.47,1.87)
    }
    sash(f,0,5.04,1.26,1.85)
    const kitchen=face(back,-w*.23,6.37)
    build(kitchen,5.19,6.37,5.09,1.88,brick)
    opening(kitchen,0,3.69,1.52,1.33)
    door(kitchen,0,1.21,2.26)
    const q=face(f,0,-d-depth/2)
    const garden=f.ground
    garden.box(0,-.07,-d-depth/2,1.24,.21,depth,'#b8a98c')
    garden.box(0,-.081,4.26,1.83,.24,8.58,'#baaa8c')
    garden.box(-w*.32,-.066,-d-depth*.74,4.17,.21,depth*.34,'#798452')
    q.box(-w*.79,.28,0,.26,1.92,depth+d,stock)
    for(const k of sides)tree(s,...f.point(k*(w*.54+2),-d-depth*(k===1?.53:.81)),k===1?8:11)
  }
  for(const line of [
    [[40,-669],[45,-657]],[[32.6,-684],[37,-675]],
    [[18,-717],[29,-691]],[[6,-743],[15,-724]],
    [[-5,-765],[2,-750]],[[-17,-788],[-8,-772]],[[-32,-816],[-21,-796]],
    [[-47,-843],[-37,-825]]
  ])fence(s,line,1.18,ash)
  // Terrace-end boundaries return along the garden plots to Banbury.
  fence(s,[[11,-714],[32,-719],[59,-727],[81,-734]],1.36,stock)
  fence(s,[[-24,-803],[4,-814],[30,-821],[73,-832]],1.29,stock)
  fence(s,[[-2,-762],[37,-775],[77,-783]],1.32,stock)
  fence(s,[[54,-662],[70,-667],[79,-671]],1.41,stock)
  for(const [x,z,h] of [[37,-680,9],[26,-711,8],[4,-775,9],[-9,-798,8],[-16,-814,11],[2,-816,9],[52,-674,6]])tree(s,x,z,h)
}

export function waltonManor(s){
  walton(s)
  terrace(s)
  parade(s)
  royalOak(s)
  gilesTerrace(s)
  villas(s)
}
