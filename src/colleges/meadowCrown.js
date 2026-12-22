import {Color} from 'three'
import {site} from '../core/site.js'
import {face,pi,pitch,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {range,circle,pane,surround} from './houseStone.js'

// Deane, 1862–66. OHC POX0101671 and POX0101672. Compare the southeast
// view by Mike Peel (2007, Commons Christ_Church,_Oxford.jpg) with the
// frontal Commons Meadow_Building.png. The ridge shows daylight through
// the quatrefoils. The rectangular step panels read as deep shadow.
export const meadowStone=material('ashlar','#d0af84')
const brick=material('brick','#b26e49'),brown=material('ashlar','#ab8158')
export const stripes=[[3.59,.319,brown],[6.78,.214,brick],[10.7,.206,brown]]
const upper=[...stripes,[13.77,.22,brick],[17.36,.17,brick]]
export const meadowSource='OHC POX0101671, POX0101672, POX0077942 (design), Mike Peel 2007 and Commons Meadow_Building.png'
const gold=new Color('#c9a779'),cream=new Color('#eed5ab'),shade=new Color('#96704c')
const slate=new Color('#595456'),shadow=new Color('#524231')
const roof='#4e515b',trim='#ead1aa',base='#a98864'

function rect(x,b,w,h){
  const r=w/2
  return [[x-r,b],[x-r,b+h],[x+r,b+h],[x+r,b]]
}
function lancet(x,b,r,y,h){
  return [[x-r,b],...archPath(x,y,r,h,true,7),[x+r,b]]
}

// Follow the stepped outline once from left to right. Return the
// coping over the depth of each tread, including the single apex.
function screen(f,b,w,h,depth){
  const draw=mouldings(f,610),{plane,bevel}=stoneTrace(draw)
  const step=w/11,dy=h/6
  const outline=[[-w/2,b]],slots=[]
  for(let i=-5;i<=5;i++){
    const y=b+(6-Math.abs(i))*dy,x=i*step
    const l=x-step/2,r=x+step/2
    outline.push([l,y],[r,y])
    const a=[l-.045,y-.036],c=[r+.045,y-.036]
    const cap=[[.065,0],[-depth*.5,.219],[-depth-.065,0]]
    for(let j=1;j<cap.length;j++){
      const [z,v]=cap[j-1],[Z,V]=cap[j]
      draw(slate,[a[0],a[1]+v,z],[c[0],c[1]+v,z],[c[0],c[1]+V,Z],[a[0],a[1]+V,Z])
    }
    for(const [u] of [a,c])draw(shade,...cap.map(([z,v])=>[u,y-.036+v,z]))
    draw(shade,[a[0],y-.112,.065],[c[0],y-.112,.065],[c[0],y-.036,.065],[a[0],y-.036,.065])
    if(Math.abs(i)===5)continue
    const cut=rect(x,y-.879*dy,step*(i?.496:.61),dy*.66)
    const edge=insetContour(cut,.042)
    slots.push(cut)
    bevel(cream,cut,0,edge,-.054)
    bevel(shade,edge,-.054,edge,-.286)
    plane(shadow,-.286,edge)
  }
  outline.push([w/2,b])
  const r=w*.158,spring=b+h*.277,rise=h*.256
  const mouth=lancet(0,b+.107,r,spring,rise)
  f.cut=()=>{
    plane(gold,0,outline,[...slots,mouth])
    return -.352
  }
  bevel(gold,outline,0,outline,-depth)
  plane(shade,-depth,outline)
  const stepIn=insetContour(mouth,.118)
  bevel(cream,mouth,0,stepIn,-.131)
  bevel(shade,stepIn,-.131,stepIn,-.206)
  const holes=[circle(0,spring+.48*rise,.17,14)]
  for(const k of sides)holes.push(lancet(k*r*.384,b+.264,r*.247,spring-.05,.527))
  plane(gold,-.206,stepIn,holes)
  for(const path of holes)bevel(shade,path,-.206,path,-.353)
  surround(f,0,spring,spring,r+.025,rise+.036,true,.03,.152)
  pane(f,'pair',0,(b+spring+rise)/2,2*r,spring+rise-b,rise,2,.352,5)
}

function parapet(f){
  const draw=mouldings(f,520),{plane,bevel}=stoneTrace(draw)
  const path=[[-3.5,18.71],[-3.5,20.11],[-2.65,20.11]],holes=[]
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.53
    if(!i)path.push([x-.265,19.95])
    path.push([x,20.324],[x+.265,19.95])
    const hole=lancet(x,18.99,.189,19.788,.291)
    holes.push(hole)
    bevel(cream,hole,.112,hole,-.294)
    for(const k of sides)f.beam(x+k*.266,19.95,.147,x,20.324,.147,.08,trim)
  }
  path.push([2.65,20.11],[3.5,20.11],[3.5,18.71])
  plane(gold,.112,path,holes)
  plane(shade,-.294,path,holes)
  bevel(cream,path,.112,path,-.294)
  for(const k of sides)f.box(k*3.092,20.104,-.109,.892,.15,.587,base)
  f.box(0,18.716,.024,7.26,.193,.584,trim)
}

// Cresting along the ridge, perpendicular to the stepped terminal walls.
function crest(s){
  const {plane,bevel}=stoneTrace(mouldings(s,610))
  const path=rect(0,24.743,8.75,.891),holes=[]
  for(let i=-3;i<=3;i++){
    const cut=Array.from({length:24},(_,j)=>{
      const a=j*pi/12,r=.188+.044*Math.cos(4*a)
      return [i*1.199+r*Math.cos(a),25.216+r*Math.sin(a)]
    })
    holes.push(cut)
    bevel(shade,cut,.117,cut,-.117)
  }
  for(const z of [-.117,.117])plane(gold,z,path,holes)
  bevel(cream,path,.117,path,-.117)
  s.box(0,25.651,0,8.74,.101,.33,base)
}

export function gateHost(s){
  return range(s,'meadow/gate',7,11.16,18.71,meadowSource,{base:5.62,block:false,wall:meadowStone,courses:{front:upper,rear:upper,left:upper,right:upper}})
}
export function crown(g){
  for(const f of [g.front,g.rear]){
    parapet(f)
    const front=f.elevation('crown',face(f,0,-.731),{width:6.7,base:19.32,top:26.53})
    front.part('steps',{x:0,y:22.73,width:7.4,height:8.52,kind:'gable'})
    screen(front,19.32,6.7,7.01,.525)
  }
  const s=face(g.front,0,-5.58)
  s.box(0,19.017,0,6.7,.614,9.706,meadowStone)
  pitch(face(s,0,0,pi/2),0,19.324,0,8.69,6.7,5.512,roof,meadowStone,[])
  crest(face(s,0,0,pi/2))
  for(const k of sides){
    const end=face(s,k*3.5,0,k*pi/2)
    for(const j of sides)end.box(3.94*j,19.394,-.222,3.29,1.37,.43,meadowStone)
    for(const j of sides)end.box(3.94*j,20.101,-.173,3.37,.141,.54,base)
    const side=g.model.elevation(k>0?'east-gable':'west-gable',face(end,0,.056),{width:4.61,base:18.71,top:24.97})
    screen(side,18.71,4.61,6.09,.487)
    pitch(face(end,0,0,pi/2),1.507,18.71,0,2.991,4.43,5.03,roof,meadowStone,[])
  }
}

export function gateCrown(){
  crown(gateHost(site(0,0,562.68,598.56,-.104)))
}
