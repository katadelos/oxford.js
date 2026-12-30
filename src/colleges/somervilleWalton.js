import {site} from '../core/site.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,groundLevel,pi,sides,stack} from '../architecture/range.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {building} from '../architecture/building.js'
import {gableFace} from '../architecture/gable.js'
import {roofLight} from '../architecture/roofs/leadwork.js'
import {roofFootprint,roofPlanes,roofWing} from '../architecture/roofs/roofPlanes.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {porch} from './somervilleHousePorch.js'
import {driveFront,link} from './somervilleHouseDrive.js'
import {bands,buff,chamber,red} from './somervilleHouseBrick.js'
import {timberBay,endBay} from './somervilleHouseBays.js'
import {crowningGable,wingStack} from './somervilleHouseRoof.js'

const stone=material('weatheredAshlar','#c2b292'),dress='#dfcfae',slate='#50535b'
const record={period:1900,source:'OS 25-inch north. Somerville College through the decades, 1879–1912 plate 3. Somerville College Library, October 1915, image-122 c.1900. Library image-170 and 1918-06-1. OXSCW17 §1.3.18. NHLE 1046619.'}

function frame(datum,[x,z],[X,Z]){
  const f=face(datum,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  f.w=Math.hypot(X-x,Z-z)
  return f
}

function sash(f,id,x,y,w=1.28,h=1.97,trim='#ece0c5'){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights:3,rows:4,trim})
  // Three ashlar blocks across the sash in the 1880 engraving.
  // Radiating joints splay away from the slightly higher central key.
  const bed=stoneBed(f,{joint:.005,arris:.003})
  const top=y+h/2,a=w/2+.063
  for(const k of sides){
    const path=[[x+k*.114,top],[x+k*a,top],[x+k*(a+.126),top+.236],[x+k*.171,top+.236]]
    bed.block(path,.021,.093,stone)
  }
  bed.block([[x-.111,top],[x+.111,top],[x+.177,top+.278],[x-.177,top+.278]],.043,.099,'#d7c29f')
}

function course(f,y,h,d,colour){
  f.moulding({y,colour,mitres:[1,1],profile:[[-.02,-h/2],[d,-h/2],[d,h/2-.023],[.012,h/2],[-.02,h/2]]})
}

// Somerville College Library, Through the decades, 1879–1912 plate 3,
// lower right. One upper sash between two eyes, one clear on either
// side and an obscured outer pair. Five axes inferred from the two
// lower left sashes. Rear and side lights and hip pitches are estimates.
function house(datum){
  const from=[-.32,-508.16],to=[15.46,-515.39]
  const s=frame(datum,from,to)
  const width=s.w,depth=9.68,eaves=7.84,base=-1.3
  const model=building(s,{id:'somerville/walton',...record,
    inferred:'South portico section and attic lights. East gallery from the later 1918 entrance photograph.',
    from,to,width,wall:stone,eaves,base,depth})
  s.box(0,(eaves+base)/2,-depth/2,width-.32,eaves-base,depth-.32,stone)
  s.block(0,-depth/2,width,depth)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const left=model.elevation('left',face(s,-width/2,-depth/2,-pi/2),{skin:true,width:depth})
  const right=model.elevation('right',face(s,width/2,-depth/2,pi/2),{skin:true,width:depth})

  // OXSCW17 §1.3.18 gives five rooms in a raised roof. Its “1985”
  // reads 1895 in NHLE 1046619. One low light per room is a choice,
  // keeping the unbroken cornice and low skyline of the drive photo.
  const roof={z:-depth/2,width:width+.28,depth:depth+.28,hip:3.61,rise:2.31,y:eaves}
  const bearing=roofWing(roof)[1]
  const openings=[-6.07,-3.26,0,3.26,6.07].map((x,i)=>{
    const z=-2.06
    model.part('attic-'+i,{kind:'roof-light',x,y:8.97,z,width:1.04,depth:1.27})
    return roofLight(s,{bearing,plan:roofFootprint({x,z,width:1.04,depth:1.27}),cover:'#8b8071',glass:'#485c62'})
  })
  for(const k of sides)openings.push({plan:roofFootprint({x:k*6.41,z:-4.84,width:1.334,depth:.736})})
  roofPlanes(s,{wings:[roof],colour:slate,thickness:.105,openings})
  porch(front)
  for(const [i,x] of [-6.77,-3.73,0,3.73,6.77].entries()){
    sash(front,'chamber-'+i,x,5.91,1.37,2.17)
    if(x)sash(front,'parlour-'+i,x,2,1.37,2.31)
  }
  driveFront(right)
  for(const [i,x] of [0,3.11].entries()){
    sash(left,'lower-'+(i+1),x,2,1.32,2.31)
    sash(left,'upper-'+(i+1),x,5.91)
  }
  sash(rear,'lower',-6.61,2.12)
  sash(rear,'upper',-6.61,5.91)
  for(const f of [front,rear,left,right]){
    course(f,.258,.658,.065,stone)
    course(f,3.949,.164,.122,dress)
    f.moulding({y:eaves,colour:stone,mitres:[1,1],profile:[
      [0,-.423],[.062,-.423],[.068,-.417],[.068,-.393],[.102,-.381],[.102,-.34],
      [.068,-.332],[.068,-.242],[.085,-.242],[.091,-.233],[.091,-.218],[.12,-.211],
      [.137,-.191],[.144,-.16],[.171,-.16],[.175,-.152],[.184,-.152],[.188,-.16],
      [.214,-.16],[.22,-.154],[.22,-.079],[.166,-.057],[.166,.003],[0,.003]]})
  }
  for(const k of sides)stack(s,k*6.41,9.04,-4.84,3,stone)
  return s
}

const eaves=10.93,depth=16.41

// The surveyed wing line continues 1.6 m into the villa. End its skin
// on the villa flank. Plate 3 and image-122 give two pairs of upper
// sashes on each floor, two shaped heads, two tall stacks, one timber
// bay and a three-storey masonry cant on the return. The orientation
// of the photo and the division of the roof behind it are inferred.
function addition(datum,villa){
  const from=[-12.12,-509.61],to=[-1.43,-514.49]
  const surveyed=frame(datum,from,to)
  const [a,b]=villa.survey(-villa.w/2,0)
  const dx=a-from[0],dz=b-from[1],c=Math.cos(surveyed.yaw),t=Math.sin(surveyed.yaw)
  const width=dx*c-dz*t,step=dx*t+dz*c
  const s=face(surveyed,(width-surveyed.w)/2,0)
  const model=building(s,{id:'somerville/walton-wing',...record,width,depth,eaves,wall:buff,base:-1,
    joins:[{to:'somerville/walton',step}],
    inferred:'Garden orientation, return spacing beyond cant, twin pitches, rear fenestration.'})
  s.box(0,(eaves-1)/2,-depth/2,width-.32,eaves+1,depth-.32,buff)
  s.block(0,-depth/2,width,depth)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const left=model.elevation('west',face(s,-width/2,-depth/2,-pi/2),{width:depth,skin:true})
  const right=model.elevation('east',face(s,width/2,-depth/2,pi/2),{width:depth,skin:true})
  for(const f of [front,rear,right])bands(f)
  const openings=[]
  for(const k of sides){
    const x=k*2.47
    crowningGable(front,x,eaves)
    for(const j of sides){
      const u=x+j*1.13
      chamber(front,'top-'+u,u,9.07)
      chamber(front,'middle-'+u,u,5.45)
      if(k===1||j===1)chamber(front,'lower-'+u,u,1.94)
      else timberBay(front,u)
      for(const y of [1.94,5.45,9.07])chamber(rear,'room-'+u+'-'+y,u,y,1.18,1.86)
    }
    openings.push(wingStack(s,x,-depth/4,eaves+3.27,3.27/(depth/4)))
  }
  for(const k of sides){
    front.box(k*(width/2-.098),5.38,.02,.197,10.82,.116,red)
    // Gutter stops at the side of the shoulder. The pipe on the left
    // in image-122 descends clear of the projecting timber window.
    const edge=width/2-4.59
    const mid=k*(width/2-edge/2)
    front.box(mid,eaves-.062,.054,edge,.12,.112,red)
    eavesGutter(front,edge,eaves-.034,.186,mid)
    const x=k*(width/2-.121)
    fallPipe(front,x,eaves-.034,groundLevel(front,x),.186,.168)
  }
  front.box(0,eaves-.062,.054,.7,.12,.112,red)
  rear.box(0,eaves-.062,.057,width,.12,.117,red)
  eavesGutter(front,.7,eaves-.034,.186)
  eavesGutter(rear,width,eaves-.034,.196)
  for(const x of [-width/2+.401,width/2-.401])fallPipe(rear,x,eaves-.034,groundLevel(rear,x),.196,.168)
  endBay(left,5.84,eaves)
  for(const [i,x] of [-6.75,-3.74,-.63,2.48].entries()){
    for(const y of [1.94,5.45,9.07])chamber(left,'return-'+i+'-'+y,x,y)
  }
  for(const x of [4.49,6.68])for(const y of [2.04,5.44,9.07])chamber(right,'yard-'+x+'-'+y,x,y,1.1,1.81)
  // Short transverse ridges terminate against the front pitch. Each
  // meets the stepped parapet inside its two curved shoulders.
  const wings=sides.map(k=>({x:k*2.47,z:-1.802,y:eaves,width:3.46,
    depth:3.97,rise:2.61,yaw:pi/2}))
  for(const z of [-depth/4,-3*depth/4]){
    wings.push({z,width:width+.16,depth:depth/2,rise:3.27,y:eaves})
    s.gable(width/2-.105,eaves,z,.21,3.27,depth/2,buff)
    // Long narrow attic light above the canted end in image-122.
    const g=face(s,-width/2,z,-pi/2)
    if(z===-depth/4){
      gableFace(g,{width:depth/2,eaves,base:eaves,rise:3.27,wall:buff})
      const attic=model.elevation('west-attic',g,{width:depth/2,base:eaves,top:eaves+3.27})
      attic.opening({id:'loft',kind:'fixed',x:0,y:12.38,width:.43,height:1.17,lights:1,rows:3,trim:'#735643'})
    }else s.gable(-width/2+.105,eaves,z,.21,3.27,depth/2,buff)
    sweep(g,reliefColour(dress,'ashlar'),[[-depth/4,eaves,-.064],[0,eaves+3.33,-.064],[depth/4,eaves,-.064]],
      [[.073,-.155],[.073,.123],[.062,.123],[.062,.135],[.073,.135],[.073,.164],
        [.066,.171],[-.074,.171],[-.098,.142],[-.098,-.155]],{up:[0,0,1],closed:true,caps:true})
  }
  roofPlanes(s,{wings,openings,colour:slate,thickness:.108})
}

export function somervilleWalton(){
  const datum=site(7.57,-511.775,7.57,-511.775)
  const villa=house(datum)
  addition(datum,villa)
  link(villa,record)
}
