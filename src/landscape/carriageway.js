// A carriageway is a cut through the measured land. Keep its levels
// separate from the four-metre foundation grid used to set out buildings.
import {roadSurfaces} from '../survey/plan.js'
import {world} from '../survey/southRoads.js'
import {plainApron,churchyard} from '../survey/plainSurvey.js'
import {streetIndex} from '../core/spatial.js'
import {roadRuns} from './roadPlan.js'
import {wheelCut,wheelGrid,coachYard,halfWidth,laneWidth} from './wheelways.js'
import {paths as farm} from '../survey/crawleyLandscape.js'
import {paths as garden} from '../survey/botanicLandscape.js'
import {freightYards,round} from '../activity/witneyFreightRoute.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t)
export const aprons=[[plainApron.map(p=>world(...p)),true],[churchyard.map(p=>world(...p)),false]]
const [east,south]=aprons[0][0][0]
function contains(line,x,z){
  let inside=false
  for(let i=0,j=line.length-1;i<line.length;j=i++){
    const [a,b]=line[j],[u,v]=line[i]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
  }
  return inside
}

// A shop line and its kerb need not be parallel. Project only the kerb
// onto this run. At Salter's corner it turns independently of the tram.
function trace(run,a,b,c,s,side){
  if(!run)return
  return run.points.map(([,kerb])=>{
    const [x,z]=world(...kerb),u=x-a,v=z-b
    return [u*c+v*s,side*(v*c-u*s)]
  })
}
// These private drives and walks retain their own cover and never
// become streets. Early's dray crosses the exact yard curves it wears.
// The bridle road by plot 119 and cart road 186 are distinct on SP3311.
function accessRuns(){
  const runs=[]
  function add(points,width,kind){
    if(width>2.24)runs.push([points.map(p=>world(...p)),width,kind])
  }
  for(const {points,width} of farm)add(points,width,width>2.7?'cart':'bridle')
  for(const {points,width} of garden)add(points,width,'garden')
  for(const points of freightYards)add(round(points),3.1,'yard')
  return runs
}

// Signed distance to the nearest local carriageway, following the traced
// kerb on each side. Exclude lanes below the cab network's 4.8 m cutoff.
export function roadMargin(x,z){
  let margin=Infinity
  for(const p of laneIndex().at(x,z)??[]){
    if(Math.max(p.r,p.s)<2.4)continue
    const dx=x-p.a,dz=z-p.b,along=dx*p.c+dz*p.t,across=dz*p.c-dx*p.t
    const end=Math.max(0,-along,along-p.length)
    margin=Math.min(margin,Math.sqrt(end*end+across*across)-laneWidth(p,along,across))
  }
  return margin
}

let runs
export function laneIndex(){
  if(runs)return runs
  runs=streetIndex(32)
  let order=0
  for(const street of [...roadSurfaces,...accessRuns()]){
    const [line,width,,sections]=street
    const start=order
    order+=line.length-1
    // A traced kerb can reach beyond the scheduled width. Resolve these
    // few streets immediately so the original edge controls their bounds.
    if(sections?.some(p=>p.pavements)){
      insertRuns(street,start,runs.add)
      continue
    }
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity,span=width
    for(let i=0;i<line.length;i++){
      const [x,z]=line[i]
      l=Math.min(l,x);r=Math.max(r,x)
      t=Math.min(t,z);b=Math.max(b,z)
      if(sections)span=Math.max(span,sections[i].width)
    }
    const pad=3.2+span/2
    runs.defer(add=>insertRuns(street,start,add),l-pad,t-pad,r+pad,b+pad)
  }
  return runs
}

function insertRuns([line,width,stone,sections],order,add){
  const seed=Math.abs(Math.round(line[0][0]*7+line[0][1]*13))%61
  const access=stone==='yard'||stone==='cart'||stone==='garden'||stone==='bridle'?stone:null
  for(const run of roadRuns(line,width,sections)){
    const {a,b,c,t,length,r,s,i}=run,[x,z]=line[i]
    if(!r||!s)continue
    const walk=sections?.[i-1].pavements
    const left=trace(walk?.left,a,b,c,t,-1),right=trace(walk?.right,a,b,c,t,1)
    let radius=Math.max(r,s)
    for(const edge of [left,right])if(edge){
      // A single surveyed kerb stone can span a change of station.
      radius=Math.max(radius,halfWidth(edge,0,r),halfWidth(edge,length,s))
      for(const [d,w] of edge)if(d>0&&d<length)radius=Math.max(radius,w)
    }
    // A narrow, unpitched walk has packed soil rather than road metal.
    const finish=access?stone==='yard'||stone==='cart'?0:24:
      !stone?width<=3.5?24:0:stone==='macadam'?0:stone==='cobbles'?128:255
    const tram=stone==='tram-setts'
    const pad=3.2+radius
    add(Object.assign(run,{radius,left,right,finish,tram,seed,access,order:order++,
      flat:stone==='passage',centre:stone==='centre-setts',coach:stone==='coach-setts'}),
      Math.min(a,x)-pad,Math.min(b,z)-pad,Math.max(a,x)+pad,Math.max(b,z)+pad)
  }
}

// OS kerbs give the width, not construction levels. Infer a rounder
// water-bound road, a shallower pitched street and a low earth track.
// Broad Street and St Giles open into squares. Do not keep increasing
// the rise across a market floor. Footpaths and The Plain stay ungraded.
function section(x,z,base,terrain,separate){
  const near=laneIndex().at(x,z)
  if(!near)return 0
  let sum=0,total=0,full=0,approach=1
  for(let i=0;i<near.length;i++){
    const p=near[i],dx=x-p.a,dz=z-p.b
    const along=dx*p.c+dz*p.t,across=dz*p.c-dx*p.t
    if(Math.abs(across)>=p.radius||along< -p.radius||along>p.length+p.radius)continue
    const d=Math.max(0,Math.min(p.length,along)),radius=mix(p.r,p.s,d/p.length)
    if(p.flat||radius<=1.12)continue
    const left=halfWidth(p.left,d,radius),right=halfWidth(p.right,d,radius)
    const half=across<0?left:right
    const r2=((d-along)**2+across*across)/(half*half)
    if(r2>=1)continue
    if(!total){
      // Decks, landings, sunken lawns and the former churchyard at The
      // Plain retain the grade of the assembly that actually spans them.
      if(Math.abs(x-east)<200&&Math.abs(z-south)<200&&aprons.some(([poly])=>contains(poly,x,z)))return 0
      if(separate){
        if(separate(x,z,base)!==base)return 0
        // Run the crown out over the last three metres of metalling.
        // Sample along the road so a parallel quay cannot flatten it.
        for(let sign=-1;sign<=1;sign+=2){
          const X=x+3*sign*p.c,Z=z+3*sign*p.t,h=terrain(X,Z)
          if(separate(X,Z,h)===h)continue
          const u=x+1.5*sign*p.c,v=z+1.5*sign*p.t,H=terrain(u,v)
          approach=Math.min(approach,separate(u,v,H)===H?.7:.21)
        }
      }
    }
    const earth=p.finish===24,stone=p.finish>=128
    const breadth=(left+right)*.5
    if(p.access){
      // The yard and garden were graded already. Leave the measured
      // crossfall intact and only displace a few mm of loose mineral.
      const weight=1-r2
      const priority=.12*weight*weight
      sum+=.005*weight*priority
      total+=priority
      full=Math.max(full,weight)
      continue
    }
    const rise=Math.min(stone?.106:.133,breadth*(earth?.014:stone?.016:.023))
    const weight=(1-r2)*ease(clamp((radius-1.12)/.65))*(1-.82*ease(clamp((breadth-9)/12)))
    // Use *both* edge ordinates at the same station, including the
    // crossfall of a hillside. Correct shallow troughs in the coarse DTM
    // but never fill a cutting or dredged bed to the level of its banks.
    const l=terrain(x+(across+left)*p.t,z-(across+left)*p.c)
    const r=terrain(x+(across-right)*p.t,z-(across-right)*p.c)
    const chord=mix(l,r,(across+left)/(left+right))
    const correction=Math.max(-.13,Math.min(.19,chord-base))
    const cut=correction*clamp((half-Math.abs(across))/.85)*(earth?.27:1)
    const cap=1-((d-along)/half)**2
    // Give the through road priority at a side entry. Round ends meet
    // without stacking two rises or cutting a transverse ditch.
    const priority=weight*weight*Math.min(6,breadth)
    sum+=(rise*weight+cut*cap)*priority
    total+=priority
    full=Math.max(full,weight)
  }
  return total?approach*sum/total*ease(clamp(full*6)):0
}

// Gauge is independent of the crown. The metre lattice carries the long
// falls. The wheelways split each inherited triangle on its own NE–SW
// diagonal. A hoof, a wheel and the surface all see those same facets.
export function roadBed(terrain){
  const cache=new Map()
  function offset(x,z){
    const key=x+65536*z
    let value=cache.get(key)
    if(value===undefined){
      value=section(x,z,terrain(x,z),terrain,height.separate)
      if(cache.size>=131072)cache.clear()
      cache.set(key,value)
    }
    return value
  }
  function grade(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    if(!u&&!v)return offset(i,j)
    const e=offset(i+1,j),s=offset(i,j+1)
    return u+v<=1?(1-u-v)*offset(i,j)+u*e+v*s
      :(u+v-1)*offset(i+1,j+1)+(1-v)*e+(1-u)*s
  }
  function vertex(x,z){
    const rise=grade(x,z),yard=coachYard(x,z)
    if(!rise&&!yard)return {cut:0,rut:0}
    const profile=wheelCut(laneIndex().at(x,z),x,z,yard)
    // Run the sharp cut out with the crown on abutments and landings.
    const weight=yard?1:ease(clamp(Math.abs(rise)/(profile.access?.0022:.021)))
    return {cut:rise+profile.cut*weight,rut:profile.rut*weight}
  }
  // A wheel, hoof or foot repeatedly samples the same quarter-metre
  // vertices. Keep those cuts at survey precision, separate from the
  // sequential mesh bake so a new road tile cannot evict the live street.
  const eastings=new Int32Array(16384),southings=new Int32Array(16384)
  const cuts=new Float64Array(16384).fill(NaN)
  function contact(x,z){
    const a=x*4,b=z*4,i=(a*31+b*509)&16383
    if(eastings[i]===a&&southings[i]===b&&!Number.isNaN(cuts[i]))return cuts[i]
    const cut=vertex(x,z).cut
    eastings[i]=a;southings[i]=b
    return cuts[i]=cut
  }
  function height(x,z,h=terrain(x,z)){
    if(!laneIndex().at(x,z)&&!coachYard(x,z))return h
    const resolution=height.refine(Math.floor(x)+.5,Math.floor(z)+.5)
    if(!resolution)return h+grade(x,z)
    const i=Math.floor(x*2)/2,j=Math.floor(z*2)/2
    const u=(x-i)*2,v=(z-j)*2
    if(!u&&!v)return h+contact(i,j)
    const e=contact(i+.5,j),s=contact(i,j+.5)
    // A centre lies halfway along the old diagonal. Replace the linear
    // prediction there with its actual height, fading to all four edges.
    if(resolution===2)h+=Math.min(u,v,1-u,1-v)*(2*contact(i+.25,j+.25)-e-s)
    return u+v<=1?h+(1-u-v)*contact(i,j)+u*e+v*s
      :h+(u+v-1)*contact(i+.5,j+.5)+(1-v)*e+(1-u)*s
  }
  height.refine=(x,z)=>wheelGrid(laneIndex().at(x,z),x,z)
  height.terrain=terrain
  height.vertex=vertex
  height.offset=(x,z)=>vertex(x,z).cut
  height.clear=()=>{cache.clear();cuts.fill(NaN)}
  return height
}
