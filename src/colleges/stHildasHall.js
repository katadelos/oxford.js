import {Color} from 'three'
import {building} from '../architecture/building.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {hip} from '../architecture/hipped.js'
import {material} from '../architecture/materials.js'
import {face,gradedSill,pi,sides} from '../architecture/range.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {facingDepth} from '../core/facade.js'
import {ashlar,greyBrick,light,slate,timber} from '../districts/east/cowleyPlace.js'

const wall=material('brick',greyBrick),trim=material('paint',timber),stone=material('ashlar',ashlar)
const base=-1.9,eaves=12.28,source='Oxford Archaeology OXHILD16 DBA, figs 11–12, Cowley House and 1898 revision. St Hilda’s College, A Concise History, figs 6–7 (1923 and 2015).'

function sash(f,id,x,sill,width,height,lights=2,rows=4,kind='sash'){
  f.opening({id,x,y:sill+height/2,width,height,lights,rows,kind,trim,sill:stone})
}

function parapet(...faces){
  const belt=perimeter(faces,{closed:false})
  for(const y of [1.102,5.284,9.374])belt.moulding({y,colour:stone,
    profile:[[-.015,-.06],[.09,-.06],[.09,.026],[.035,.06],[-.015,.06]]})
  for(const f of faces)f.box(0,12.455,-.154,f.w,.35,.308,wall)
  belt.moulding({y:12.705,colour:stone,profile:[[-.38,-.075],[.075,-.075],[.075,.024],[-.09,.075],[-.38,.075]]})
}

// Fig 6. Two triplets under individual sloping hoods. The cornice over
// each narrow light stops at the spring of the tall central sash.
function garden(f,x){
  sash(f,'venetian',x,1.98,1.41,3.08,2,4,'fan')
  for(const k of sides){
    sash(f,k<0?'left':'right',x+k*1.265,1.98,.581,2.375,1,2)
    const u=x+.846*k
    f.box(u,3.127,.056,.146,2.254,.153,stone)
    f.box(u,4.273,.069,.21,.102,.19,stone)
    f.box(x+1.261*k,4.393,.049,.982,.128,.199,stone)
    f.box(x+1.794*k,5.002,.156,.112,.253,.337,stone)
  }
  f.part('hood',{kind:'canopy',x,y:5.257,width:4.28,height:.22,depth:.54})
  f.box(x,5.257,.244,4.28,.079,.589,slate,0,0,.262)
  f.box(x,5.137,.491,4.32,.081,.063,'#5b5551')
  sash(f,'first',x,6.04,1.905,2.75,2,4)
  sash(f,'second',x,9.52,1.792,1.79,2,2)
  parapet(f)
}

export function oldHall(f){
  const width=20.918,depth=10.673,s=face(f,.312,-.391),roof={cover:slate,rise:1.14}
  const model=building(s,{id:'st-hildas/hall',period:'1900',width,depth,eaves,base,wall,roof,source,
    inferred:'Plain sash subdivisions, recessed yard, roof pitch and grouped flues estimated. The central garden bay belongs to the projecting range.'})
  s.block(0,-depth/2,width,depth)
  s.box(0,(eaves+base)/2,-depth/2,width,eaves-base,depth-2*facingDepth,wall)
  // Flush returns buried by the adjoining ranges. Only the two garden
  // wings receive a skin here. The breakfront owns the central 7.8 m.
  for(const [id,left,right,axis] of [['north',-10.147,-4.16,-6.47],['south',3.64,10.771,7.21]]){
    const x=(left+right)/2
    garden(model.elevation(id,face(f,x,-.391),{width:right-left,skin:true}),axis-x)
  }
  const yard=model.elevation('yard',face(f,-7.0735,-11.064,pi),{width:6.147,skin:true})
  for(const x of [-1.38,1.38]){
    sash(yard,'room-'+x,x,1.98,1.247,2.375)
    sash(yard,'first-'+x,x,6.04,1.32,2.33)
    sash(yard,'attic-'+x,x,9.52,1.23,1.79)
  }
  s.box(0,eaves-.041,-depth/2,width-.12,.098,depth-.08,wall)
  hip(face(s,0,-depth/2),width-.82,depth-.82,eaves,roof.rise,slate)
  for(const [i,x,z,n] of [[0,-8.72,-4.8,3],[1,-1.61,-4.69,2],[2,4.57,-4.92,3]]){
    const w=n*.447
    const top=[14.154,14.96,15.38][i]
    model.part('stack-'+i,{kind:'chimney',x:x-.312,y:(top+11.86)/2,z:z+.391,width:w,height:top-11.86,depth:.775})
    roofStack(f,{x,z,width:w,depth:.775,flues:n,colour:new Color(greyBrick),
      base:11.86,shoulder:13.19,sill:13.34,top})
  }
  drive(f,yard)
}

// OA fig 12: the street projection sits south of a notch in the rear
// wall. The steps meet the existing gap in the Cowley Place railings.
// No secure east photograph. Keep the recessed pairs and columned shelter
// of the earlier model here, without borrowing the later lodge entrance.
function drive(f,coreYard){
  const s=face(f,.44,-14.9,pi),width=14.771,depth=3.836
  const left=-10.331,right=4.44,projection=1.4,half=3.017
  const outline=[[left,-projection],[-half,-projection],[-half,0],[half,0],[half,-projection],
    [right,-projection],[right,-depth],[left,-depth]].map(p=>s.survey(...p))
  const model=building(s,{id:'st-hildas/drive',period:'1900',width,depth,eaves,base,wall,outline,
    roof:{cover:slate,rise:.62},source,inferred:'Drive sashes, stair lights, portico order and door joinery. Depth of central and flanking walls estimated from OS.'})
  const d=depth-projection
  s.block((left+right)/2,-projection-d/2,width,d)
  s.block(0,-projection/2,2*half,projection)
  s.box((left+right)/2,(base+eaves)/2,-projection-d/2,width-2*facingDepth,eaves-base,d-2*facingDepth,wall)
  s.box(0,(base+eaves)/2,-projection/2,2*half-2*facingDepth,eaves-base,projection-2*facingDepth,wall)
  const elevation=(id,x,z,w,yaw=0)=>model.elevation(id,face(s,x,z,yaw),{width:w,skin:true})
  const entrance=elevation('entrance',0,0,2*half)
  const cheeks=[]
  for(const k of sides){
    const x=k*1.419
    sash(entrance,k<0?'first-left':'first-right',x,6.04,1.366,2.351)
    sash(entrance,k<0?'upper-left':'upper-right',x,9.52,1.366,1.79)
    cheeks.push(elevation(k<0?'south-cheek':'north-cheek',k*half,-projection/2,projection,k*pi/2))
  }
  portico(entrance)
  const south=elevation('rooms',(left-half)/2,-projection,-half-left)
  for(const x of [-1.768,1.768]){
    sash(south,'ground-'+x,x,1.98,1.542,2.531)
    sash(south,'first-'+x,x,6.04,1.542,2.351)
    sash(south,'attic-'+x,x,9.52,1.413,1.79)
  }
  const north=elevation('stair',(half+right)/2,-projection,right-half)
  sash(north,'low',0,3.69,.82,2.407)
  sash(north,'high',0,7.88,.82,2.407)
  const end=elevation('south',left,-projection-d/2,d,-pi/2)
  const yard=elevation('court',right,-projection-d/2,d,pi/2)
  parapet(end,south,cheeks[0],entrance,cheeks[1],north,yard,coreYard)
  for(const [i,h] of [1.98,6.04,9.52].entries())sash(yard,'room-'+i,0,h,1.13,i===2?1.79:2.33)
  // Fall back towards the valley behind the entrance. A continuous
  // apron at the foot of the Hall hip seals the two roof planes.
  s.box((left+right)/2,eaves+.041,-projection-d/2-.195,width-.46,.112,d+.39,'#686963')
  s.box(0,eaves+.041,-projection/2,2*half-.46,.112,projection,'#686963')
  hip(face(s,0,-depth/2),half*2-.85,depth-.73,eaves+.107,.62,slate)
}

function portico(f){
  const end=2.96,ground=gradedSill(f,0,2.22,0,end)
  const landing=Math.max(1.14,ground+.165),head=4.584
  f.door({id:'hall-door',width:1.811,height:2.465,sill:landing,paired:true,
    paint:'#493325',trim:timber,fanlight:'round',fanHeight:.62})
  const steps=Math.max(1,Math.ceil((landing-ground)/.185)),run=1.953/steps
  f.part('steps',{kind:'steps',x:0,y:landing/2,z:end/2,width:2.22,height:landing-ground,depth:end})
  f.box(0,(base+landing)/2,.508,3.732,landing-base,1.016,stone)
  for(let j=0;j<steps;j++){
    const y=landing-(j+1)*(landing-ground)/(steps+1),z=end-(steps-j-.5)*run
    f.box(0,(base+y-.078)/2,z,2.22,y-base-.078,run+.002,stone)
    f.box(0,y-.039,z+.029,2.297,.078,run+.02,light)
  }
  for(const k of sides){
    const x=k*1.494,z=.673
    f.box(x,landing+.085,z,.576,.17,.576,stone)
    f.cyl(x,landing+.212,z,.237,.271,.103,ashlar,16)
    f.cyl(x,(landing+head)/2,z,.178,.211,head-landing-.502,ashlar,16)
    f.cyl(x,head-.212,z,.255,.181,.112,ashlar,16)
    f.box(x,head-.081,z,.547,.162,.547,stone)
  }
  f.part('portico',{kind:'canopy',x:0,y:head+.212,z:.549,width:4.068,height:.424,depth:1.098})
  f.box(0,head+.134,.506,3.83,.268,1.012,stone)
  f.box(0,head+.319,.555,4.068,.102,1.11,light)
  f.box(0,head+.399,.558,4.089,.059,1.16,'#616263')
  f.block(0,.509,3.732,1.018)
  f.block(0,1.985,2.22,1.95)
}
