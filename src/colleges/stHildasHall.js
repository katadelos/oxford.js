import {hallRoof,water} from './stHildasHallRoof.js'
import {portico} from './stHildasHallDrive.js'
import {venetian} from './stHildasHallVenetian.js'
import {course} from '../architecture/geometry/moulding.js'
import {flatArch} from '../architecture/masonry/brickwork.js'
import {airBrick} from '../architecture/masonry/terraceMasonry.js'
import {building} from '../architecture/building.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {facingDepth} from '../core/facade.js'
import {ashlar,greyBrick,slate,timber} from '../districts/east/cowleyPlace.js'

const wall=material('brick',greyBrick),trim=material('paint',timber),stone=material('ashlar',ashlar)
const base=-1.9,eaves=12.28,source='Oxford Archaeology OXHILD16 DBA, figs 11–12, Cowley House and 1898 revision. NHLE 1369685, variegated brick. POX0150673 (1911) for hoods and sash tiers. St Hilda’s College, A Concise History, figs 6–7 (1923 and 2015).'

// Set the outside box behind the jamb, including on the short stair
// return. The inner sash can then run behind the outer one and clear
// the masonry core. A 4 mm quirk separates the fillet and the bead.
const core=.222
const lining=[[0,-core],[.012,-core],[.012,-.082],[.009,-.079],
  [.006,-.079],[.006,-.075],[.009,-.073],[.008,-.069],[.005,-.067],[0,-.067]]
const seat=[[-core,-.09],[.046,-.09],[.05,-.083],[.058,-.083],[.062,-.09],
  [.087,-.09],[.092,-.085],[.092,-.022],[.086,-.016],[-.021,.003],[-core,.003]]
function sash(f,id,x,sill,width,height,lights=2,rows=4){
  const top=sill+height,a=x-width/2,b=x+width/2
  f.opening({id,x,y:sill+height/2,width,height,lights,rows,kind:'sash',trim,sill:false},item=>{
    f.box(x,item.y,-.052,width,height,.06,{window:{...item,record:f.describe&&item}})
  })
  course(f,trim,[[a,sill,0],[a,top,0],[b,top,0],[b,sill,0]],lining,{up:[0,0,1]})
  course(f,stone,[[a-.084,sill,0],[b+.084,sill,0]],seat)
  flatArch(f,{width,positions:[{x,y:top}],field:wall,brick:'#916947',rows:3,joint:.005,camber:.013})
}

function parapet(...faces){
  const belt=perimeter(faces,{closed:false})
  // The long strings bed the upper sills. The hood chase ends
  // below the lower one. Turn into the court to meet the rear pair.
  for(const y of [1.102,5.92,9.4])belt.moulding({y,colour:stone,range:640,
    profile:[[-.028,-.06],[.055,-.06],[.059,-.052],[.068,-.052],[.072,-.06],
      [.093,-.06],[.098,-.055],[.098,.013],[.094,.017],[.005,.034],[-.028,.034]]})
  for(const f of faces)f.box(0,12.455,-.1535,f.w,.35,.307,wall)
  belt.moulding({y:12.63,colour:stone,range:1600,
    profile:[[-.37,0],[.041,0],[.046,.009],[.055,.009],[.059,0],[.077,0],
      [.082,.005],[.082,.104],[.076,.11],[-.063,.15],[-.364,.113],[-.37,.107]]})
}

function garden(f,x,k){
  venetian(f,x)
  sash(f,'first',x,6.04,1.905,2.75,3,4)
  sash(f,'second',x,9.52,1.792,1.79,1,2)
  water(f,k*(f.w/2-.256),x+k*2.145)
  parapet(f)
}

export function oldHall(f,hall,centre){
  // The last 1.15 m belongs to Day except for the short return
  // behind the new gable. Keep the old survey anchor for the Hall.
  const {north,south,front,rear,corner,returnAt}=hall
  const width=south-north,depth=front-rear,s=face(f,(north+corner)/2,front)
  const extra=corner-south,tail=returnAt-rear,roof={cover:slate,rise:1.92}
  const outline=[[north,front],[south,front],[south,returnAt],[corner,returnAt],
    [corner,rear],[north,rear]].map(p=>f.survey(...p))
  const model=building(s,{id:'st-hildas/hall',period:'1900',width:corner-north,depth,eaves,base,wall,roof,source,outline,
    inferred:'Sash subdivisions, recessed yard, grouped flues and partition with Day estimated. Twin roof slopes fitted to EA levels. The central garden bay belongs to the projecting range.'})
  s.block(-extra/2,-depth/2,width,depth)
  s.block(width/2,-depth+tail/2,extra,tail)
  s.box(-extra/2,(eaves+base)/2,-depth/2,width,eaves-base,depth-2*core,wall)
  s.box((width-facingDepth)/2,(eaves+base)/2,-depth+tail/2,extra-facingDepth,eaves-base,tail,wall)
  // Flush returns buried by the adjoining ranges. Only the two garden
  // wings receive a skin here. The breakfront owns the central 7.8 m.
  const leaves=[['north',north,centre.x-centre.width/2,-6.47],['south',centre.x+centre.width/2,south,6.63]]
  for(const [id,left,right,axis] of leaves){
    const x=(left+right)/2
    garden(model.elevation(id,face(f,x,front),{width:right-left,skin:true}),axis-x,id==='north'?-1:1)
  }
  const yard=model.elevation('yard',face(f,(north-4)/2,rear,pi),{width:-4-north,skin:true})
  for(const x of [-1.38,1.38]){
    sash(yard,'room-'+x,x,1.98,1.247,2.375)
    sash(yard,'first-'+x,x,6.04,1.32,2.33)
    sash(yard,'attic-'+x,x,9.52,1.23,1.79)
  }
  s.box(-extra/2,eaves-.041,-depth/2,width-.12,.098,depth-.08,wall)
  // Keep the subfloor clear of the stair and its stone landing.
  for(const x of [-1.38,1.38])airBrick(yard,x,.831)
  water(yard,0)
  hallRoof(f,model,hall)
  drive(f,yard,tail)
}

// OA fig.12 places the street projection south of a notch in the rear
// wall. The steps meet the existing gap in the Cowley Place railings.
// No secure east photograph. Keep the recessed pairs and columned shelter
// of the earlier model here, without borrowing the later lodge entrance.
function drive(f,coreYard,tail){
  const s=face(f,.44,-14.9,pi),width=14.771,depth=3.836
  const left=-10.331,right=4.44,projection=1.4,half=3.017
  const outline=[[left,-projection],[-half,-projection],[-half,0],[half,0],[half,-projection],
    [right,-projection],[right,-depth],[left,-depth]].map(p=>s.survey(...p))
  const model=building(s,{id:'st-hildas/drive',period:'1900',width,depth,eaves,base,wall,outline,
    roof:{cover:slate,rise:1.173},source,inferred:'Drive sashes, subfloor vents, stair lights, portico order and door joinery. Depth of central and flanking walls estimated from OS.'})
  const d=depth-projection
  s.block((left+right)/2,-projection-d/2,width,d)
  s.block(0,-projection/2,2*half,projection)
  s.box((left+right)/2,(base+eaves)/2,-projection-d/2,width-2*core,eaves-base,d-2*core,wall)
  s.box(0,(base+eaves)/2,-projection/2,2*half-2*facingDepth,eaves-base,projection-2*core,wall)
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
  const end=elevation('south',left,-projection-(d+tail)/2,d+tail,-pi/2)
  const yard=elevation('court',right,-projection-d/2,d,pi/2)
  for(const x of [-1.768,1.768])airBrick(south,x,.831)
  water(south,0)
  parapet(end,south,cheeks[0],entrance,cheeks[1],north,yard,coreYard)
  for(const [i,h] of [1.98,6.04,9.52].entries())sash(yard,'room-'+i,0,h,1.13,i===2?1.79:2.33)
}
