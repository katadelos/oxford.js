import {spatialIndex} from '../../core/spatial.js'
import {world} from '../../survey/southRoads.js'
import {nearestBank} from '../../water/valley.js'
import {heightAt} from '../terrain.js'
import {siteSoil} from './groundRegion.js'
import {habits} from './stand.js'
import {boundaryRun,hedgeHeight} from './parcelsPlan.js'

// Survey metres throughout. Neither the order of sheets nor the number of
// rejected plants upstream should change a crown or a cut elsewhere.
export function fieldSeed(a,b,salt=0){
  let h=Math.imul(Math.round(a*8),73856093)^Math.imul(Math.round(b*8),19349663)^salt
  h=Math.imul(h^(h>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return ((h^(h>>>16))>>>0)||1
}

function site(a,b,sample=heightAt){
  const [x,z]=world(a,b)
  return siteSoil(a,b,sample(x,z),nearestBank(a,b)?.distance)
}

// A group of trees of one generation or a stretch with few standards.
// Interpolate across the survey grid so there is no cut at a cell edge.
function patch(a,b,size,salt){
  const x=Math.floor(a/size),z=Math.floor(b/size),u=a/size-x,v=b/size-z
  return ((1-v)*((1-u)*fieldSeed(x,z,salt)+u*fieldSeed(x+1,z,salt))+
    v*((1-u)*fieldSeed(x,z+1,salt)+u*fieldSeed(x+1,z+1,salt)))/4294967296
}

const cut={hawthorn:.88,blackthorn:.08,maple:.04}
const thorn={hawthorn:.69,blackthorn:.19,hazel:.07,maple:.05}
const scrub={hawthorn:.49,blackthorn:.32,hazel:.14,maple:.05}
// POX0071342 (Northmoor, June 1903) shows a low cut opposite a ragged
// bank with timber. POX0561036 (Newland, 1900–30) has a high, dense
// roadside screen. Management, dimensions and regrowth are estimates.
// Seed the surviving trees independently of the height of the cut.
const sections={
  trimmed:{width:1.12,reach:2.2,species:cut,salt:123},
  laid:{width:1.04,reach:4.8,species:thorn,salt:154},
  overgrown:{width:1.95,reach:8.6,species:scrub,salt:221}
}

// Take the management from the unbroken division, including the parts
// lost to a gate or crossing. A return keeps the same thorn and brush.
export function hedgeRun(points,management,line,sample){
  const end=line.length-2,i=Math.floor(end/4)*2,j=end-i
  const a=(line[i]+line[j])/2,b=(line[i+1]+line[j+1])/2
  const key=fieldSeed(a,b,fieldSeed(line[0],line[1])+fieldSeed(line[end],line[end+1]))
  // Preserve the same physical side when a surveyor walks the other way.
  const k=line[0]===line[end]&&line[1]===line[end+1]?2:0
  const direction=line[end-k]-line[k]||line[end-k+1]-line[k+1]
  const brush=(key&256?1:-1)*(direction<0?-1:1)
  // Section detail starts afresh at each cut. Retained trees keep their
  // line seed even if a new opening divides the run.
  const seed=fieldSeed(points[0][0],points[0][1],key)
  if(management&&!sections[management])return boundaryRun({points,management,brush,seed})
  const {moisture,exposure}=site(a,b,sample)
  const age=.68*(key>>>16)/65536+.32*patch(a,b,230,261)
  // Keep the low lines specifically marked on the Widford and Draycott
  // sheets distinct from the field cuts inferred from undated divisions.
  const low=management==='trimmed'
  management??=age<.37+.09*exposure?'trimmed':age>.83-.17*moisture?'overgrown':'laid'
  const {width,species,salt}=sections[management]
  const growth=.83+.27*(key&255)/255+.13*moisture-.08*exposure
  const height=(low?1.23:hedgeHeight[management])*growth
  const lineSeed=fieldSeed(a,b,key^salt)
  return {points,management,height,width:width*(.48+.52*growth),species,brush,seed,lineSeed}
}

// OWLS River Meadowlands and Vale Farmland inform the associations only.
// The OS divisions give no individual species. Reserve stools of cut
// willow for damp margins and let high, exposed lines run almost bare.
function standard(a,b,seed,moisture,exposure){
  const group=patch(a,b,72,407)
  const choice=.55*group+.45*(seed>>>16)/65536
  let species
  if(moisture>.73)species=choice<.32?'alder':choice<.57?'pollard':choice<.74?'willow':'ash'
  else if(moisture>.59&&choice<.35)species=moisture>.64?'alder':'willow'
  else species=choice<.24?'maple':choice<.34?'elm':choice<.57?'oak':'ash'
  const age=.68*((seed>>>8)&255)/255+.32*patch(a,b,93,151)
  const height=(species==='pollard'?4.7+age*5:species==='maple'?6+age*6:8+age*11)*(1-.15*exposure)
  const width=2*habits[species].width*height*(.93+.25*(seed&255)/255+.1*age)
  return {a,b,height,width,species,seed}
}

// Project irregularly placed recruits onto the whole surveyed margin.
// Only those close enough to survive the cut remain. A new gate removes
// the candidates at its mouth without re-spacing either side of the gate.
export function standards(points,{lineSeed,brush,management,width},emit,sample){
  const reach=sections[management]?.reach
  if(!reach)return
  const [u,v]=points[0],[p,q]=points.at(-1),open=u!==p||v!==q
  const cell=26,pad=14
  for(let k=1;k<points.length;k++){
    const [x,z]=points[k-1],[X,Z]=points[k],dx=X-x,dz=Z-z,d2=dx*dx+dz*dz
    if(!d2)continue
    const length=Math.sqrt(d2)
    const east=Math.floor((Math.max(x,X)+pad)/cell),south=Math.floor((Math.max(z,Z)+pad)/cell)
    const west=Math.floor((Math.min(x,X)-pad)/cell),north=Math.floor((Math.min(z,Z)-pad)/cell)
    for(let j=north;j<=south;j++)for(let i=west;i<=east;i++){
      const key=fieldSeed(i,j,lineSeed)
      const r=(i+(key&65535)/65536)*cell-x,s=(j+(key>>>16)/65536)*cell-z
      const t=(r*dx+s*dz)/d2
      if(t<0||t>=1)continue
      const distance=Math.abs(r*dz-s*dx)/length
      if(distance>pad)continue
      const a=x+t*dx,b=z+t*dz
      if(open&&((a-u)**2+(b-v)**2<25||(a-p)**2+(b-q)**2<25))continue
      const vigour=reach*(.08+2.1*patch(a,b,120,803)**2)
      if(distance>1.35*vigour)continue
      const {moisture,exposure}=site(a,b,sample)
      if(distance>vigour*(.83+.52*moisture-.44*exposure))continue
      const spread=brush*width*(.09+.25*(key&255)/255)/length
      emit(standard(a-spread*dz,b+spread*dx,fieldSeed(a,b,key),moisture,exposure))
    }
  }
}

// Broadleaf symbols on the Godstow 25-inch (5, 69) and Forest Hill
// (Bayswater Brook 233) locate the belts. A single line of trees between
// open grass and water has more sky than the centre of a plantation.
export function plantationLight(records){
  const index=spatialIndex(20)
  for(const tree of records){
    const [type,a,b,h]=tree
    if(type==='orchard'||type==='pollard'||h<6)continue
    index.add(tree,a-20,b-20,a+20,b+20)
  }
  return (a,b)=>{
    let sectors=0,light=1
    for(const [,x,z] of index.at(a,b)??[]){
      const dx=x-a,dz=z-b,d2=dx*dx+dz*dz
      if(!d2||d2>400)continue
      const direction=1<<(Math.floor(Math.atan2(dz,dx)*4/Math.PI)&7)
      if(!(sectors&direction))light-=.11
      sectors|=direction
    }
    return light
  }
}

export function plantation(type,a,b,height,width,light=1,sample){
  const seed=fieldSeed(a,b,1903)
  if(type!=='wood')return {a,b,height,width,species:type,seed}
  const {moisture,acidity}=site(a,b,sample)
  const group=patch(a,b,61,718),choice=.67*group+.33*(seed>>>16)/65536
  let species
  if(moisture>.62)species=choice<.5?'alder':choice<.66?'willow':'ash'
  else if(choice<.12+.14*light+.15*acidity)species='birch'
  else if(choice>.62+.16*light)species='beech'
  else if(choice<.5)species='ash'
  else species='oak'
  // Retain the survey's stocking and stature. Estimate the unimpeded
  // diameter here, before the renderer resolves crown competition.
  width=.67*width+.33*2*height*habits[species].width*(1+.21*light)
  return {a,b,height,width,species,seed}
}
