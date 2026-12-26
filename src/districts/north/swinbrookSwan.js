import {range,window,crossLight,door,chimney,shed,stone,rubble,green,oak,slab} from './swinbrookStone.js'
import {face,run,pi,iron,sides,arch,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {Color} from 'three'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {path,gravel,parcel,lawn} from '../../landscape/cover.js'
import {ivy} from '../../landscape/shoots.js'
import {willow,broadleaf} from '../../landscape/trees.js'
import {dryWall} from './duckWalls.js'

const source='Taunt POX0137285 and POX0090309 (1897), NHLE 1367723, Kelly 1911 p332, OS SP2811–12'
const inferred='Stack heights, room fittings, paint, back windows and sluice machinery estimated'

// At the foot of the bridge the roof changes pitch twice. Keep the
// tiny pentice by the wheel bay below the high loading door.
function mill(){
  const {front:f,rear,ends}=range('swinbrook/corn-mill',[-22797.71,-5351.7,-22792.64,-5363.45],
    7.29,5.33,3.46,{source,inferred,lights:[[-3.83,1.19,1.07],[2.66,1.27,1.08]]})
  window(f,'mill-light',-.44,3.86,1.39,1.22,2,'fixed')
  f.door({id:'loading',x:2.89,sill:2.58,width:1.24,height:2.11,kind:'boarded',paint:oak,trim:oak})
  f.box(2.89,2.49,.111,1.59,.17,.42,stone)
  door(f,3.06,1.43,'boarded',1.91,oak)
  f.box(3.06,2.16,.56,2.32,.109,1.44,slab,0,0,.38)
  for(const k of sides)f.beam(3.06+k*.98,1.53,0,3.06+k*.98,1.91,1.06,.093,oak)
  window(ends[-1],'gable-light',0,5.87,.87,1.12,2)
  window(rear,'loft',1.82,3.61,1.02,1.35,2)
  // The water layer represents the race by one centreline. The
  // breastshot wheel (Mills Archive 5352) sits within the mill.
  const tail=face(f,-2.26,0),level=burfordLevel(-5354,-22786)-tail.datum
  f.cut(-2.26,level+.75,3.96,1.82)
  tail.box(0,level+.75,-.13,3.96,1.82,.036,'#302e25')
  for(const k of sides){
    tail.box(k*2.19,level+.22,.22,.48,3.07,.55,rubble)
    tail.box(k*2.19,level+1.81,.22,.55,.21,.61,stone)
  }
  tail.box(0,level+1.66,.16,4.27,.32,.35,oak)
  for(const x of [-1.81,-.58,.58,1.81])tail.box(x,level+.68,.211,.112,1.67,.141,oak)
  const head=run(-22809.4,-5364.9,-22806.3,-5370.1)
  const top=burfordLevel(-5367,-22807)-head.datum+1.13
  for(const k of sides){
    head.box(k*3.06,top-.31,0,.47,3.89,.51,rubble)
    head.box(k*2.52,top-.48,0,.21,3.59,.25,oak)
  }
  for(let i=0;i<6;i++)head.box(0,top-.48-i*.176,0,5.01,.173,.14,oak)
  for(const x of [-1.51,1.51])head.box(x,top-.13,.14,.06,2.04,.078,iron)
  head.box(0,top+.53,0,5.39,.204,.31,oak)
  head.box(0,top-.49,0,6.13,.174,1.04,oak)
}

function inn(){
  const a=[-22792.64,-5363.45],b=[-22789.82,-5369.98],c=[-22784.6,-5382.08]
  const {front:cottage,rear:back}=range('swinbrook/mill-cottage',[...a,...b],6.92,4.99,3.03,
    {source,inferred,lights:[[.11,1.57,1.19]]})
  door(cottage,-1.36,1.091)
  cottage.box(-1.36,1.123,.017,1.085,.061,.106,oak)
  window(cottage,'parlour',1.49,1.31,1.69,1.62,3,'cross')
  window(cottage,'chamber',1.49,3.68,1.69,1.53,3,'cross')
  for(const head of [2.19,4.51])arch(cottage,1.49,head,.94,.154,.065,.139,stone)
  door(back,1.36)
  window(back,'stair',-1.53,2.47,.91,1.26)
  ivy(cottage,[[.09,2.39,.023,.65,2.13],[-.93,3.98,.03,1.74,.76],[2.78,3.07,.03,.45,1.71]])

  const {front:f,rear,ends}=range('swinbrook/swan',[...b,...c],7.16,5.03,3.28,
    {source,inferred,lights:[[-3.83,1.58,1.22],[3.88,1.62,1.21]],room:{x:.08,width:1.23,ceiling:2.62,stable:true}})
  for(const k of sides){
    crossLight(f,'cross-'+k,k*4.21,1.32,1.33,1.61)
    arch(f,k*4.21,2.19,.77,.153,.074,.153,stone)
    chimney(f,k*(f.w/2-.56),-3.58,8.31,1.13,1.79)
    crossLight(rear,'yard-'+k,k*3.26,1.41,1.13,1.32)
  }
  for(const x of [-4.21,.08,4.21]){
    window(f,'upper-'+x,x,3.71,1.26,1.56,2,'cross')
    arch(f,x,4.53,.776,.164,.026,.122,stone)
    window(rear,'chamber-'+x,x,3.72,1.12,1.32,2)
  }
  ivy(f,[[-5.97,2.62,.037,.56,2.11],[-2.6,2.61,.042,.87,2.27],
    [-4.17,2.53,.064,1.47,.34],[-1.78,3.71,.066,.63,1.09],[1.58,3.32,.026,.47,1.27],
    [-3.49,4.71,.067,2.64,.31],[-2.04,2.01,.095,.54,1.63],[-.21,2.94,.061,1.19,.24]])
  // Taunt resolves the hanging board and bracket. Retain the model's
  // swan as an interpretation of the painted device, without lettering.
  f.box(6.13,4.32,.98,.134,.154,2.15,oak)
  f.beam(6.13,3.38,0,6.13,4.28,1.26,.093,oak)
  const sign=face(f,6.13,1.47,-pi/2)
  for(const k of sides)sign.box(k*.33,4.17,0,.029,.24,.034,iron)
  sign.box(0,3.58,0,1.004,1.09,.084,material('paint',green))
  const draw=mouldings(sign,66),white=new Color('#e8e0c1')
  const feather=[[-.382,3.583,3.581],[-.248,3.539,3.368],[-.113,3.605,3.32],
    [.044,3.571,3.316],[.154,3.497,3.354],[.222,3.455,3.427]]
  const neck=[[.149,.209,3.42],[.11,.171,3.536],[.148,.206,3.638],[.219,.282,3.74],
    [.201,.289,3.804],[.125,.258,3.857],[.076,.163,3.82],[.031,.108,3.776]]
  for(const k of sides){
    sign.box(0,3.58+k*.51,0,1.08,.056,.119,oak)
    sign.box(k*.484,3.58,0,.041,.99,.104,oak)
    for(const strip of [feather.map(([x,y,b])=>[[x,y],[x,b]]),neck.map(([x,u,y])=>[[x,y],[u,y]])]){
      for(let i=1;i<strip.length;i++){
        const [a,b]=strip[i-1],[c,d]=strip[i]
        draw(white,...[a,b,d,c].map(([x,y])=>[x,y,k*.049]))
      }
    }
  }
  // NHLE records the left fireplace. The flue on the right rises
  // through a plain breast. Settle and table positions are choices.
  for(const k of sides){
    f.box(k*5.92,1.35,-3.59,.53,2.74,2.04,rubble)
    if(k<0)f.box(k*5.61,.71,-3.59,.16,1.4,1.38,iron)
    f.box(k*5.58,1.52,-3.59,.42,.213,2.21,oak)
    f.obstacle(k*5.91,-3.59,.68,2.04)
    const x=k*3.32,z=-5.27,y=groundLevel(f,x,z)
    f.box(x,y+.73,z,2.21,.089,.86,oak)
    f.box(x,y+.47,z-.96,2.48,.126,.48,oak)
    f.box(x,y+.83,z-1.17,2.48,.79,.107,oak)
    for(const u of sides)for(const v of [-.32,.32,-.96])
      f.box(x+u*.87,y+.28,z+v,.114,v===-.96?.37:.79,.117,oak)
    f.obstacle(x,z-.35,2.31,1.69)
  }
  window(ends[1],'attic',0,5.67,.72,1.02,1)
}

export function swan(s){
  mill()
  inn()
  // SP2812 long western shed and the short return behind the inn.
  shed('swinbrook/swan-shed',[-22795.21,-5421.08,-22810.05,-5392.01],4.16,3.04,1.89,-1)
  const {rear}=shed('swinbrook/swan-stable',[-22800.31,-5389.42,-22787.08,-5383.31],4.26,3.46,2.04,1)
  for(const x of [-4.4,-.5,3.4]){
    rear.aperture({x,base:2.38,top:2.94,width:.164,part:'vent-'+x})
    rear.box(x,2.66,-.176,.164,.56,.018,'#473f32')
    rear.box(x,3.01,-.016,.41,.14,.196,stone)
  }
  shed('swinbrook/swan-store',[-22802,-5372,-22807.21,-5374.31],3.33,2.74,1.53)
  parcel([[-22785,-5385],[-22776,-5381],[-22783,-5362],[-22793,-5364]],gravel)
  parcel([[-22811,-5391],[-22800,-5388],[-22791,-5384],[-22800,-5370],[-22818,-5378]],lawn)
  path([[-22779,-5396],[-22789,-5394],[-22801,-5400]],3.75)
  dryWall([[-22795,-5422],[-22792,-5420],[-22790,-5401],[-22789,-5397]],1.04)
  dryWall([[-22814,-5393],[-22819,-5382],[-22824,-5371],[-22809,-5365]],1.19)
  dryWall([[-22773,-5386],[-22768,-5384],[-22749,-5376],[-22741,-5365],[-22759,-5356]],1.13)
  dryWall([[-22772,-5381],[-22776,-5370],[-22777,-5363],[-22771,-5352]],.86)
  for(const p of [[-22775,-5340,6.12],[-22809,-5332,5.1],[-22785,-5316,5.6],
    [-22825,-5368,6.5],[-22757,-5331,6.7],[-22803,-5352,8.6]])willow(s,...p)
  broadleaf(s,-22797,-5426,8.9)
}
