import {districtPlan} from '../../architecture/districtPlan.js'
import {conventGrounds,frontGarden} from './woodstockGardens.js'
import {face,door,sash,pitch,stack,trim,ash,cream,slate,brick,pane,iron,oak,sides,pi} from '../../architecture/range.js'
import {tree,shrub} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'

// St Antony's College Oxford: A History of its Buildings and Site,
// Saint & Kaser (1973), pp.12–18 and Taunt's 1868 view from Woodstock
// Road (plate 1). Buckeridge's executed E-plan, not his trefoil scheme.
// Earth L20 overhead and obliques looking 60° and 160°, EA 1 m surface
// profiles: W and S ridges 13–14 m and chapel 20 m. Keep the temporary
// chapel a single storey, before the 1900–01 dormitories.
const limestone='#c7b394',boxstone='#e4d1ad',tiles='#696258',red='#9b5843'

function range(g,x,z,w,d,h,r,c=limestone,roof=tiles){
  const f=face(g,x,z)
  masonry(f,0,h/2-.55,-d/2,w,h+1.1,d,c,0,c===limestone?'rubble':'brick')
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,r,roof,c)
  f.box(0,h-.1,0,w+.12,.21,.29,trim)
  return f
}

function lancet(g,x,y,w,h){
  const r=w*.5
  g.box(x,y,.11,w+.22,h+.28,.22,boxstone)
  g.gable(x,y+h/2+.1,.11,.21,r*1.44,w+.22,boxstone,pi/2)
  g.box(x,y,.23,w,h,.084,pane)
  g.gable(x,y+h/2,.23,.086,r*1.38,w,pane,pi/2)
  g.box(x,y-h/2-.09,.17,w+.39,.14,.42,cream)
  const n=Math.ceil(h/.88)
  for(let j=1;j<n;j++)g.box(x,y+h*(j/n-.5),.29,w,.058,.052,iron)
  if(w>.81)g.box(x,y,.29,.055,h,.049,trim)
}

function rose(g,y,r,n){
  g.cyl(0,y,.1,r,r,.16,trim,24,0,pi/2)
  for(let i=0;i<n;i++){
    const a=i*2*pi/n
    g.cyl(.59*r*Math.sin(a),y+.59*r*Math.cos(a),.205,r*.244,r*.244,.086,pane,9,0,pi/2)
  }
  g.cyl(0,y,.21,r*.241,r*.241,.13,pane,9,0,pi/2)
}

function conventFront(g,w,n){
  g.box(0,4.66,.13,w,.22,.37,boxstone)
  g.box(0,.51,.08,w,.34,.42,ash)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    for(const i of [-1,0,1])lancet(g,x+i*.65,2.47,.46,1.87)
    const t=face(g,x,.23)
    t.gable(0,8.71,-.88,2.13,2.79,3.08,limestone,pi/2)
    for(const k of sides){
      t.box(k*.78,10.16,-1,3.37,.157,2.76,tiles,0,-k*1.07)
      t.beam(0,11.62,.21,k*1.59,8.73,.21,.14,trim)
      lancet(t,k*.48,7.23,.68,2.84)
    }
    t.cyl(0,9.92,.259,.215,.215,.16,pane,12,0,pi/2)
  }
}

// Buckeridge and Pearson's chapel, built 1891–94. Five apsidal
// lancets and west rose, with the chapter house below. The proportions
// of the flèche and shapes of the crypt windows are conjectural.
function chapel(f){
  const g=range(f,14.68,2.8,19.62,8.35,14.84,5.69,limestone,slate)
  const west=face(g,-9.81,-4.175,-pi/2)
  for(let i=0;i<4;i++)lancet(west,(i-1.5)*1.11,10.12,.89,5.57)
  rose(west,15.47,1.52,8)
  for(const k of sides){
    const t=face(g,0,k===1?0:-8.35,k===1?0:pi)
    for(let j=0;j<5;j++){
      const x=(j-2)*3.78
      lancet(t,x,9.56,1.34,6.79)
      lancet(t,x,2.36,.89,2.33)
    }
    for(let j=0;j<=5;j++){
      const x=(j-2.5)*3.78
      t.box(x,5.07,.38,.55,11.72,1.02,limestone)
      t.box(x,12.23,.21,.52,3.21,.7,limestone)
      t.box(x,10.93,.67,.67,.14,.74,trim,0,0,.54)
    }
    for(const y of [4.49,14.56])t.box(0,y,.27,19.72,.24,.58,trim)
  }
  const apse=face(f,24.49,-1.375)
  apse.cyl(0,6.92,0,4.175,4.175,15.84,limestone,10)
  apse.cyl(0,17.67,0,0,4.32,5.8,slate,10)
  apse.block(1.79,0,3.58,6.61)
  for(let i=-2;i<=2;i++){
    const a=pi/2+i*pi/5,t=face(apse,3.97*Math.sin(a),3.97*Math.cos(a),a)
    lancet(t,0,9.55,1.35,6.82)
    lancet(t,0,2.34,.86,2.22)
    for(const y of [4.49,14.56])t.box(0,y,.06,2.77,.23,.36,trim)
    t.box(1.27,6.03,.14,.38,13.68,.62,limestone)
  }
  f.cyl(8.47,20.93,-1.37,.69,.91,1.82,slate,8)
  f.cyl(8.47,23.36,-1.37,0,.84,3.34,slate,8)
  f.box(8.47,25.14,-1.37,.073,.91,.076,iron)
  f.box(8.47,25.26,-1.37,.54,.079,.077,iron)
  const sacristy=range(f,21.34,-5.54,5.19,4.21,7.51,2.51)
  for(const k of sides)lancet(face(sacristy,0,-4.21,pi),k*.72,4.75,.84,3.08)
}

function convent(s){
  const f=face(s.level(-44.5,-883.4),-44.5,-883.4,.362)
  const west=range(face(f,-10,0,-pi/2),-.53,0,34.86,7.93,8.79,5.29)
  conventFront(west,34.86,9)
  const southEnd=face(west,17.43,-3.97,pi/2)
  rose(southEnd,10.57,1.03,6)
  for(let j=-1;j<=1;j++)lancet(southEnd,j*1.43,5.27-j, .67,2.21)
  const south=range(f,6.27,16.89,16.69,7.65,8.79,5.1)
  conventFront(south,16.69,4)
  const east=face(south,8.35,-3.83,pi/2)
  for(const x of [-1.81,0,1.81])for(const y of [2.56,6.91])lancet(east,x,y,.78,2.33)
  rose(east,10.18,.78,5)
  for(const z of [-14.28,-6.72,5.35,13.82])stack(f,-5.93,13.82,z,4,ash)
  stack(f,11.7,13.49,13.05,3,ash)
  const north=range(f,5.97,-10.61,16.17,7.34,5.29,4.34)
  for(const x of [-5.95,-2.06,2.06,5.95])for(const k of sides){
    lancet(north,x+k*.55,2.67,.79,2.73)
    lancet(face(north,0,-7.34,pi),x+k*.55,2.67,.79,2.73)
  }
  for(let j=-1;j<=1;j++)lancet(face(north,8.09,-3.67,pi/2),1.42*j,3.4,.96,j?3.31:4.49)
  const porch=range(f,-13.48,2.14,6.97,4.71,4.48,2.97)
  const gate=face(porch,-3.49,-2.35,-pi/2)
  lancet(gate,0,1.89,2.06,3.45)
  door(face(gate,0,.19),0,1.81,3.46)
  rose(gate,5.25,.52,4)
  range(f,1.4,.65,6.97,4.32,6.19,2.36)
  range(face(f,14.49,5.99,pi/2),0,0,6.66,4.63,6.09,2.75)
  chapel(f)
  for(const k of sides)for(let j=0;j<6;j++)tree(s,...f.point(-15.93,k*(3.81+j*2.54)),2.8+.27*Math.sin(j))
}

// St Anne’s College, Bevington Road: A History, 1870 OS extract and
// census table. Codd's ten houses (1867–69) are five pairs with private
// gardens. Earth shows a mix of red brick, buff gables and projecting
// bays. EA ridge profiles 12–14 m. Porch and bay joinery and planting
// are interpretations, with no college links in the back gardens.
function pair(s,x,z,yaw,w,d,h,c,project,woodstock=false){
  const g=face(s.level(x,z),x,z,yaw)
  const f=range(g,0,0,w,d,h,3.38,c,slate)
  const back=face(f,0,-d,pi)
  const half=w/2
  for(const k of sides){
    const X=k*(half*.5-.61),u=k*(half-1.05)
    const width=half*.724
    const gable=face(f,X,.275)
    gable.gable(0,h,-1.44,3.28,3.48,width,c,pi/2)
    for(const j of sides){
      gable.box(j*width/4,h+1.73,-1.51,Math.hypot(width/2,3.48)+.28,.135,3.67,slate,0,-j*Math.atan2(3.48,width/2))
      gable.beam(0,h+3.56,.298,j*width*.53,h,.298,.155,trim)
      lancet(gable,j*.45,h+.84,.659,1.49)
    }
    gable.box(0,h-1.61,-.19,width,3.35,.54,c)
    gable.cyl(0,h+2.26,.26,.224,.224,.138,trim,10,0,pi/2)
    for(const y of [2.42,6.25]){
      const bay=project||y<3
      const b=face(f,X,bay?1.15:.39)
      if(bay){
        b.box(0,y-.36,-.56,2.97,3.95,1.19,c)
        b.box(0,y+1.58,-.57,3.26,.17,1.44,trim)
        for(const j of sides)sash(face(b,j*1.49,-.55,j*pi/2),0,y,.66,2.06,2)
      }
      for(const j of sides)sash(b,j*.588,y,.97,2.17,2)
      b.box(0,y+1.27,.13,2.75,.18,.47,trim)
      sash(back,-X,y,1.39,2.01)
      if(y>3)sash(f,u,y,1.01,1.79,2)
    }
    const p=face(f,u,.13)
    lancet(p,0,2.07,1.46,2.67)
    door(face(p,0,.19),0,1.33,3.08,k===1?'#324238':oak)
    for(let j=0;j<4;j++)p.box(0,.56-j*.165,.69+j*.291,1.77,.23,.34,trim)
    if(!woodstock){
      g.box(u,-.093,3.21,1.64,.27,3.93,'#b89b71')
      g.box(k*half*.46,.12,4.32,half-2.24,1.18,.27,'#a15b45')
      g.box(k*half*.46,.78,4.32,half-2.1,.153,.37,trim)
      for(let i=0;i<4;i++)shrub(s,...f.survey(k*(1+i*.71),3.72),1.22,{diameter:.051})
    }
    if(project){
      const service=range(back,-X,-.06,3.26,3.57,5.87,1.68,c,slate)
      for(const y of [1.71,4.38])sash(face(service,0,-3.57,pi),0,y,1.01,1.66,2)
    }
    stack(f,k*(half-.58),12.01,-d*.57,3,c)
  }
  stack(f,0,h+2.86,-d/2,5,c)
  for(const y of [1.02,4.31,8.12])f.box(0,y,.142,w,.196,.37,trim)
  for(const k of sides){
    const flank=face(f,k*half,-d/2,k*pi/2)
    for(const y of [2.43,6.18])sash(flank,0,y,1.16,1.89,2)
    lancet(flank,0,h+.62,1.08,1.55)
  }
}

function line(s,[a,b],[A,B],h,c){
  const d=Math.hypot(A-a,B-b)
  s.box((a+A)/2,h*.5-.38,(b+B)/2,d,h+.76,.23,c,Math.atan2(b-B,A-a))
}

function bevingtonHouses(s){
  const f=face(s,20,-868,.307)
  for(const [u,v,w,d,h,c,p] of [
    [-34.64,13.25,11.72,9.54,9.68,'#c9ac88',true],
    [-20.42,12.97,11.34,9.51,9.75,'#a35a48',false],
    [-7.79,12.16,11.19,10.27,9.97,'#bd9d73',false],
    [8.48,11.12,14.68,10.84,9.35,'#a1553e',true],
    [27.33,10.36,14.55,10.71,9.43,'#a55044',true]
  ])pair(s,...f.point(u,v),pi+.307,w,d,h,c,p)
  const edges=[-42.21,-35.12,-27.92,-21.27,-14.51,-8.15,-1.41,8.33,18.23,27.21,38.23]
  for(const x of edges)line(s,f.point(x,8.03),f.point(x,45.91),1.22,'#787141')
  line(s,f.point(-42.21,45.91),f.point(38.23,45.91),1.41,'#86674f')
  for(let j=0;j<10;j++){
    const x=(edges[j]+edges[j+1])/2
    for(const z of [34,42])tree(s,...f.point(x+Math.sin(j+z),z),4.51+Math.sin(j*z))
    f.box(x,-.07,32.71,1.08,.258,19.54,'#a08a6b')
  }
  // Woodstock Road 58 and 60 and the opposite side of Bevington.
  pair(s,...woodstockPair(s),15.7,11.59,9.78,'#c3a277',false,true)
  pair(s,...f.point(57.63,-16.48),.307,15.73,11.36,9.03,red,true)
  const a=face(s.level(48,-901),48,-901,.307)
  const end=range(a,0,4.1,9.07,12.21,9.38,3.37,brick,slate)
  door(end,-2.74)
  for(const y of [2.26,5.92,8.22]){
    for(const x of [-.32,2.51])sash(end,x,y,1.17,1.75,2)
    for(const x of [-3.3,0,3.3])sash(face(end,-4.55,-6.11,-pi/2),x,y,1.22,1.68,2)
  }
  stack(end,-2.83,12.15,-5.56,4,red)
}

// Pearson's little red-brick St Denys' School opened in 1876, west
// of Winchester Road (Saint & Kaser p.16). Lost elevations and the
// ancillary buildings along its yard are conjectural.
function gardens(s){
  const school=face(s.level(-5,-962),-5,-962,.365)
  const hall=range(school,0,6.68,16.86,8.76,5.98,3.94,red,slate)
  for(const x of [-6.4,-3.2,0,3.2,6.4]){
    for(const k of sides)lancet(hall,x+k*.48,3.04,.71,3.08)
    hall.box(x-1.49,2.21,.26,.51,5.35,.76,red)
  }
  for(const k of sides){
    const end=face(hall,k*8.43,-4.38,k*pi/2)
    rose(end,7.21,.88,5)
    for(let j=-1;j<=1;j++)lancet(end,j*1.89,3.08,1.24,3.33)
  }
  const entrance=range(school,-2.34,-2.08,9.26,8.08,4.64,2.97,red,slate)
  door(face(entrance,4.63,-4.17,pi/2),0,1.49,3.12)
  stack(entrance,-3.31,7.01,-4,3,red)
  const sheds=face(s.level(-10,-925),-10,-925,.37)
  for(const [x,w] of [[-14.47,5.44],[-2.82,15.44]]){
    const g=range(sheds,x,1.41,w,4.72,3.39,1.8,brick,slate)
    door(g,0)
    if(w>6)for(const k of sides)sash(g,k*4.05,1.81,1.19,1.73,2)
  }
  for(const path of [
    [[-84.86,-933],[-39,-951],[-10,-962]],
    [[-24,-868],[32,-885],[20,-927],[-9,-956]],
    [[-69,-904],[-17,-923],[17,-934]]
  ])for(let i=1;i<path.length;i++)line(s,path[i-1],path[i],1.68,'#ae9475')
  for(const [x,z,h] of [[-42,-865,7],[-31,-870,6],[-9,-880,9],[5,-884,8],[16,-887,6],
    [24,-892,9],[18,-902,6],[8,-910,5],[-52,-912,7],[-66,-917,6],[-75,-930,8],
    [-59,-941,7],[-42,-946,5],[45,-888,6],[62,-895,7],[73,-898,5],[-27,-845,7]])tree(s,x,z,h)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    const x=-51+i*7,z=-922-i*2.76-j*6
    tree(s,x,z,3.84+.91*Math.sin(i*j))
  }
}

function woodstockPair(s){
  return [...face(s,20,-868,.307).point(-59.94,27.19),.307-pi/2]
}

export function bevington(s){
  districtPlan(s,'north/bevington',drawDistrict)
  frontGarden(s,face(s,...woodstockPair(s)),6)
  conventGrounds(s)
}

export function drawDistrict(s){
  convent(s)
  bevingtonHouses(s)
  gardens(s)
}
