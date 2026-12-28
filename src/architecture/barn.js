import {retain} from '../core/placement.js'
import {building} from './building.js'
import {face,sides,pi,gradedSill} from './range.js'
import {returnWall} from './stoneRange.js'
import {facingDepth} from '../core/facade.js'
import {material} from './materials.js'
import {roofPlanes} from './roofs/roofPlanes.js'

const wall=material('rubble','#b3a184'),foot=material('weatheredAshlar','#c5b18d')
const timber=material('wood','#776048'),oak=material('wood','#544332'),iron=material('iron','#3d3a34')

// Front and rear share a schedule of low openings. A wholly open
// front still has a continuous plate jointed into the corner posts.
function frontage(f,holes){
  let start=-f.w/2
  for(const [x,w,h] of [...holes,[f.w/2,0]]){
    const edge=x-w/2
    if(edge>start)f.obstacle((start+edge)/2,-.103,edge-start,.212)
    start=x+w/2
    if(!w)continue
    if(h==='door'){
      const sill=gradedSill(f,x,w,.04)
      f.door({id:'plank',x,width:w,height:1.92,sill,kind:'boarded',paint:timber.tint,trim:oak.tint,walkThrough:'left'})
      f.box(x,sill+2.016,-.03,w+.443,.191,.232,oak)
    }else{
      f.aperture({x,width:w,top:h,part:'doors'})
      f.part('doors',{kind:'entrance',x,width:w,y:h/2,height:h,depth:-.16})
      f.box(x,h+.122,-.082,w+.518,.244,.304,oak)
    }
  }
}

export function barnRange(f,id,d,h,r,doors,options){
  const {rear=[],ends=sides,roof,open=false,period,source,inferred}=options
  const w=f.w,base=-1.23
  const model=building(f,{id,period,width:w,depth:d,eaves:h,wall,base,source,inferred,roof:{rise:r,cover:roof}})
  f.footprint(0,-d/2,w,d)
  const back=rear&&model.elevation('rear',face(f,0,-d,pi),{skin:true})
  const front=model.elevation('front',f,{skin:!open})
  if(back)frontage(back,rear)
  if(!open)frontage(front,doors)
  for(const k of sides){
    if(ends.includes(k)){
      const g=face(f,k*w/2,-d/2,k*pi/2)
      const street=open?0:facingDepth,yard=back?facingDepth:0
      const facing={depth:facingDepth,left:k>0?street:yard,right:k>0?yard:street}
      returnWall(g,{width:d,base,eaves:h,rise:r,wall},facing)
      model.elevation(k>0?'right':'left',g,{width:d,wall,top:h+r}).facing=facing
      f.obstacle(k*(w-facingDepth)/2,(yard-street-d)/2,facingDepth,d-street-yard)
    }
    f.box(0,h-.099,k>0?-.139:.139-d,w,.194,.238,oak)
  }
  roofPlanes(f,{wings:[{z:-d/2,y:h,width:w+.088,depth:d+.28,rise:r}],colour:roof,thickness:.13})
  return {front,back}
}

export function truss(f,x,d,h,r){
  const u=face(f,x,-d/2)
  u.box(0,h-.128,0,.183,.226,d-.233,oak)
  u.box(0,h+r*.43,0,.144,r*.96,.152,oak)
  for(const k of sides){
    u.beam(0,h+r-.091,0,0,h-.078,k*(d/2-.191),.164,timber)
    u.beam(0,h-.052,k*.149,0,h+.491*r-.124,k*d*.242,.119,oak)
  }
}

// Folded leaves are separate from the jambs. One pair stands wide
// against the court facade and the second folds into the threshing bay.
export function leaves(f,x,w,h,inward){
  for(const k of sides){
    const jamb=x+k*w/2
    const p=retain(face(f,jamb,inward?-.254:.124,inward?-k*1.771:k*2.862),'barn-doors')
    const bearing=retain(f,'barn-pintles')
    const y=gradedSill(f,x,w,.062),head=h-.035
    for(let j=0;j<10;j++)p.box(-k*(j+.5)*w/20,(head+y)/2,0,w/20-.009,head-y,.074,timber)
    for(const at of [y+.297,head-.298]){
      p.box(-k*w/4,at,-.081,w/2,.133,.11,oak)
      p.box(-k*w*.174,at,.046,w*.371,.062,.032,iron)
      p.cyl(0,at,0,.047,.047,.209,iron,8)
      // The crook returns into the masonry behind the pivot.
      bearing.box(jamb+k*.061,at-.068,inward?-.166:.024,.146,.068,.194,iron)
      bearing.box(jamb+k*.096,at-.06,inward?-.159:0,.133,.227,.073,iron)
    }
    p.beam(0,y+.297,-.085,-k*w/2,head-.298,-.085,.129,oak)
    p.obstacle(-k*w/4,0,w/2,.186)
  }
}

export function vent(f,x,y,id='vent-'+x){
  f.aperture({part:id,x,width:.182,base:y-.402,top:y+.402})
  f.part(id,{kind:'vent',x,y,width:.182,height:.804})
  f.box(x,y+.467,-.069,.412,.129,.199,foot)
  f.box(x,y-.446,-.068,.383,.088,.204,foot)
}
