import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {run,face,pitch,gradedSill,groundLevel,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {path,parcel} from '../../landscape/cover.js'

export const rubble=material('rubble','#bcae91'),cream=material('paint','#e5dbbf'),
  freestone=material('weatheredAshlar','#cbbb9a'),red=material('brick','#94583e'),
  oak='#5d4735',slabs='#7c7262',tiles='#855742',yard={colour:'#a18c6c',height:0,priority:21}
const base=-1.12

// A hollow, cut perimeter. Reserve only the piers either side of an
// operable door, including doors in a gable or across the rear yard.
function pierLine(f){
  const gaps=[]
  f.walk=(x,width)=>gaps.push([x-width/2,x+width/2])
  f.beforeBatch(()=>{
    let l=-f.w/2
    for(const [a,b] of [...gaps.sort((p,q)=>p[0]-q[0]),[f.w/2,f.w/2]]){
      if(a>l)f.obstacle((l+a)/2,-.08,a-l,.16)
      l=b
    }
  })
  return f
}
export function range(id,line,d,h,r,{wall=rubble,cover=slabs,roof,hipEnd,
  source='NLS OS SP3706/3806, Kelly 1911 p98',inferred='Joinery, room arrangement, heights and roof materials',
  ceiling=0}={}){
  const s=run(...line),w=s.w
  const model=building(s,{id,period:1913,source,inferred,width:w,depth:d,eaves:h,base,wall,
    from:line.slice(0,2),to:line.slice(2),roof:{rise:r,cover}})
  const plane=(id,f)=>pierLine(model.elevation(id,f,{skin:true}))
  const front=plane('front',s),rear=plane('rear',face(s,0,-d,Math.PI))
  const ends={}
  for(const side of sides){
    const f=face(s,side*w/2,-d/2,side*Math.PI/2)
    const hip=side===hipEnd
    if(!hip)gableFace(f,{width:d,base,eaves:h,rise:r,wall})
    ends[side]=pierLine(model.elevation(side<0?'left':'right',f,{width:d,base,top:hip?h:h+r,skin:hip,wall}))
    s.box(0,h-.057,side===1?0:-d,w+.05,.135,.19,oak)
  }
  s.footprint(0,-d/2,w,d)
  // Ground-level earth or flags, with the joists overhead. Partition
  // walls belong to the individual plan, never to the bounding prism.
  parcel([s.survey(0-w/2,0),s.survey(w/2,0),s.survey(w/2,-d),s.survey(-w/2,-d)],yard)
  if(ceiling){
    s.box(0,ceiling,-d/2,w-.26,.13,d-.26,'#887258')
    const n=Math.ceil(w/2.8)
    for(let i=1;i<n;i++)s.box(w*(i/n-.5),ceiling-.14,-d/2,.16,.19,d-.29,oak)
  }
  if(roof)roof(s,model,w,d,h,r,cover)
  else pitch(s,0,h,-d/2,w,d,r,cover,wall,[])
  return {s,front,rear,ends,model,w,d,h,r}
}

export function light(f,id,x,y,width=1.17,height=1.06,lights=2,kind='casement',rows=3,paint=cream){
  f.opening({id,x,y,width,height,lights,kind,rows,trim:paint,sill:freestone})
  f.box(x,y+height/2+.079,-.043,width+.34,.147,.209,oak)
}
export function door(f,id,x,width=1.04,height=1.98,paint='#374838',kind='boarded',hinge='left'){
  const sill=gradedSill(f,x,width,.052)
  f.door({id,x,width,height,sill,paint,kind,walkThrough:hinge,trim:'#b9ab8b'})
  f.walk(x,width)
  f.box(x,sill+height+.09,-.03,width+.39,.175,.224,oak)
  f.box(x,sill-.117,.032,width+.17,.234,.45,freestone)
  path([f.survey(x,.22),f.survey(x,1.47)],width+.29,yard)
}
export function chimney(s,x,y,z,n=2,stone=red){
  const width=.27+n*.32
  s.box(x,y-.22,z,width,2.41,.72,stone)
  s.box(x,y+.81,z,width+.11,.11,.84,stone)
  s.box(x,y+1,z,width+.18,.15,.91,stone)
  for(let j=0;j<n;j++){
    const u=x+.32*(j-(n-1)/2)
    s.cyl(u,y+1.29,z,.103,.128,.46,'#a7674e',9)
    s.cyl(u,y+1.51,z,.125,.126,.087,'#965039',9)
    s.cyl(u,y+1.556,z,.079,.079,.012,'#362e25',9)
  }
  s.flue(x,y+1.56,z)
}

// The open bay is genuinely traversable, including the opposing cart
// doors of a threshing floor. Strap and hinge remain with the folded leaf.
export function doors(f,id,x,width,height){
  const sill=groundLevel(f,x)-.18
  f.aperture({x,width,base:sill,top:height,part:id})
  f.walk(x,width)
  f.box(x,height+.12,-.02,width+.68,.246,.29,oak)
  for(const k of sides){
    const u=x+k*(width/2+.07),leaf=width/2
    f.box(u,height/2-.06,-.035,.136,height+.17,.217,oak)
    f.box(u,height/2,.11+leaf/2,.075,height-.08,leaf,'#796145')
    for(const y of [.23,height-.31])f.box(u-k*.048,y,.098+leaf*.4,.032,.066,leaf*.78,'#3d3933')
    f.beam(u+k*.056,.25,.15,u+k*.056,height-.3,leaf,.08,oak)
  }
}

// Independent bays in the little out-ranges. End vents stop short of
// the wall plate. Narrow plank doors have room to swing inwards.
export function store(id,line,d,h,r,openings,{cover=tiles,through,vents=[],...options}={}){
  const p=range(id,line,d,h,r,{cover,...options})
  for(const [station,width] of openings){
    const x=station-p.w/2
    if(width>1.45)doors(p.front,'bay-'+station,x,width,h-.35)
    else door(p.front,'door-'+station,x,width,Math.min(h-.39,1.96),oak)
    if(station===through)doors(p.rear,'rear-bay',-x,width,h-.35)
  }
  for(const u of vents){
    const x=u-p.w/2
    p.front.aperture({x,width:.16,base:h-1.57,top:h-.69,part:'vent-'+u})
    p.front.box(x,h-.636,-.035,.37,.124,.231,freestone)
  }
  return p
}
