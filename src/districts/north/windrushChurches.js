import {site} from '../../core/site.js'
import {face,pi,sides,arch,pitch,oak,trim} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {boundary} from './ducklington.js'
import {tree,broadleaf} from '../../landscape/trees.js'

const stone='#bdb094',roof='#7a7367',quoin='#d2c2a1',lead='#5a5c58'
function range(f,x,z,w,d,h,r){
  f.block(x,z,w,d)
  f.box(x,h/2-1,z,w,h+2,d,stone)
  f.box(x,.29,z,w+.18,.53,d+.18,quoin)
  f.box(x,h-.11,z,w+.2,.22,d+.21,quoin)
  if(r)pitch(f,x,h,z,w,d,r,roof,stone)
}
function tower(f,x,w,h){
  range(f,x,0,w,w,h)
  for(const k of sides)for(const j of sides){
    for(let i=0;i<3;i++){
      const t=2.5*i
      f.box(x+k*(w/2-.4),t+.89,j*(w/2+.275-.1*i),.71,3.25,.72-.18*i,stone)
      f.box(x+k*(w/2-.4),t+2.5,j*(w/2+.275-.1*i),.83,.176,.87-.18*i,quoin)
    }
  }
  for(const y of [4.53,h-4.36,h-1.05,h])f.box(x,y,0,w+.23,.17,w+.23,trim)
  for(let i=0;i<4;i++){
    const flank=face(face(f,x,0,i*pi/2),0,w/2)
    lancet(flank,0,h-3.76,1.58,2.21,2,.74,true)
    if(i===3)lancet(flank,0,1.39,1.43,2.54,2,.91)
    for(let j=0;j<4;j++){
      const u=(j-1.5)*w/4
      flank.box(u,h+.25,-.194,w/8,.53,.41,stone)
      flank.box(u,h+.55,-.194,w/8+.13,.112,.53,trim)
    }
  }
}
function porch(f){
  for(const k of sides)f.box(k*1.42,1.27,-1.54,.45,3.58,3.08,stone)
  f.box(0,1.34,-.23,2.87,3.46,.46,stone)
  f.box(0,1.06,.014,1.68,2.27,.061,oak)
  for(let i=-4;i<=4;i++)f.box(i*.181,1.08,.058,.032,2.19,.055,'#392e24')
  for(const h of [.41,1.49])f.box(0,h,.102,1.42,.068,.05,lead)
  for(const k of sides)f.box(k*.94,.72,.05,.23,2.47,.21,trim)
  f.box(0,2.6,.05,1.93,.956,.21,stone)
  arch(f,0,1.89,.94,1.015,.1,.21,trim)
  f.gable(0,3.04,-.201,.415,1.52,3.24,stone,pi/2)
  pitch(face(f,0,-1.54,pi/2),0,3.04,0,3.23,3.3,1.52,roof,stone)
  f.block(0,-1.54,3.28,3.08)
}
function stones(f,plots){
  // The groupings follow the OS bounds. Individual stones are conjectural.
  for(const [x,z,count] of plots)for(let i=0;i<count;i++){
    const u=x+.27*Math.cos(i*12.3),v=z+i*1.41
    const h=.57+.31*Math.abs(Math.sin(u*v))
    f.box(u,h/2-.29,v,.146,h+.58,.62,quoin)
    f.ball(u,h,v,.076,.19,.312,quoin)
  }
}

// St Oswald after the restoration c.1904. NHLE 1300619. OS SP2712
// and EA DSM show a low, detached church at an angle to the field.
function widford(){
  const f=site(0,0,-23664.2,-5594.5,-.407)
  range(f,0,0,10.64,5.77,3.73,2.48)
  range(f,8.47,0,6.31,4.73,3.36,2.05)
  const south=face(f,0,2.885)
  for(const k of sides){
    lancet(south,3.52*k,1.15,.62,1.71,1,.5)
    lancet(face(f,8.41,2.365),1.69*k,1.07,.55,1.56,1,.53)
    f.box(5.19,6.38,k*.48,.41,1.52,.308,trim)
  }
  south.box(0,.93,.038,1.35,2.23,.089,oak)
  for(const k of sides)south.box(.751*k,.85,.09,.181,1.93,.19,trim)
  arch(south,0,1.83,.746,.43,.145,.193,trim)
  f.cyl(5.19,6.29,0,.174,.33,.5,'#554939',12)
  f.box(5.19,7.11,0,.48,.16,1.48,quoin)
  f.gable(5.19,7.17,0,.49,.65,1.46,quoin)
  lancet(face(f,11.63,0,pi/2),0,.95,1.84,2.73,3,1)
  lancet(face(f,-5.32,0,-pi/2),0,1.28,1.2,2.14,2,.65)
  const yard=[[-23678,-5593],[-23653,-5605],[-23646,-5585],[-23667,-5577],[-23678,-5593]]
  parcel(yard,lawn)
  boundary(yard.slice(0,2),.76)
  boundary([[-23651,-5601],...yard.slice(2)],.73)
  path([[-23628,-5552],[-23641,-5579],[-23652,-5603],[-23654,-5589],[-23663,-5590]],1.17)
  stones(f,[[-5,4,2],[3,4,2],[9,3,3]])
}

// St Mary, NHLE 1053441. C19 west tower, separate aisles, two bays
// to the chancel. Omit the twentieth-century vestry. SP2712 BM 341.2.
function swinbrook(g){
  const f=site(0,0,-23014,-5643.7,-.018)
  range(f,0,0,12.11,6.13,6.73,2.52)
  range(f,9.37,0,6.63,5.93,4.71,2.6)
  tower(f,-8.24,4.37,10.85)
  for(const k of sides){
    range(f,0,4.36*k,12.04,2.62,3.72,1.11)
    const side=face(f,0,5.67*k,k===1?0:pi)
    for(const x of [-.36,.54])lancet(side,x,1.03,.54,2.02,1,.51)
    lancet(side,4.03,1.09,1.43,1.76,2,.58)
    for(const x of [7.76,11.04])lancet(face(f,x,2.965*k,k===1?0:pi),0,1.24,1.3,2.38,2,.77)
  }
  lancet(face(f,12.69,0,pi/2),0,1.28,2.65,3.42,3,1.18)
  porch(face(f,-3.81,8.78))
  parcel([[-23083,-5672],[-22972,-5674],[-22972,-5639],[-23062,-5628]],lawn)
  boundary([[-23070,-5636],[-23053,-5629],[-23023,-5634]],.87)
  boundary([[-23019,-5634],[-22974,-5639],[-22974,-5678]],.79)
  path([[-22972,-5639],[-23004,-5634],[-23018,-5634]],1.27)
  stones(f,[[16,-18,7],[20,-16,8],[-16,-12,9],[-21,-14,11],[1,-19,6]])
  tree(g,-23066,-5651,9.61,5,true)
  broadleaf(g,-23039,-5658,11)
}

// St Nicholas, Asthall. NHLE 1053514. The north porch, north transept,
// triple lancet and restored west tower belong to the pre-1914 church.
function asthall(g){
  const f=site(0,0,-22289,-4885,.02)
  range(f,0,0,12.1,6.3,6.22,3.06)
  range(f,10.48,0,8.86,5.31,5.01,2.49)
  range(f,-1.36,-4.58,9.32,2.86,4.73,1.09)
  range(f,5.47,-5.41,4.31,4.55,6.02,2.2)
  tower(f,-8.44,4.78,12.85)
  porch(face(f,-2.05,-9.12,pi))
  lancet(face(f,5.47,-7.685,pi),0,1.74,2.47,3.37,3,1.22)
  for(const x of [-3.66,3.75])lancet(face(f,x,3.15),0,1.32,1.91,3.22,3,.97)
  const side=face(f,10.48,2.655)
  for(const x of [-3.31,0])lancet(side,x,1.33,1.35,2.42,2,.86)
  for(let i=0;i<3;i++)lancet(side,2.04+i*.74,1.37,.45,i===1?2.86:2.43,1,.44)
  lancet(face(f,14.91,0,pi/2),0,1.26,2.64,3.27,3,1.11)
  const yard=[[-22311,-4903],[-22268,-4892],[-22279,-4869],[-22285,-4863],[-22308,-4883]]
  parcel(yard,lawn)
  boundary([yard[0],[-22294,-4899]],.67)
  boundary([[-22290,-4898],...yard.slice(1),yard[0]],.67)
  path([[-22290,-4906],[-22292,-4899],[-22291,-4894]],1.3)
  stones(f,[[-13,-8,5],[-3,5,4],[6,4,6],[11,4,3]])
  broadleaf(g,-22303,-4891,8.21)
  tree(g,-22278,-4892,7,3,true)
}
export function windrushChurches(g){
  widford()
  swinbrook(g)
  asthall(g)
}
