// A carriageway is a cut through the measured land. Keep its levels
// separate from the four-metre foundation grid used to set out buildings.
import {roadSurfaces} from '../survey/plan.js'
import {world} from '../survey/southRoads.js'
import {plainApron,churchyard} from '../survey/plainSurvey.js'
import {spatialIndex} from '../core/spatial.js'
import {mitres} from '../survey/streetProfile.js'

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
export function halfWidth(trace,along,width){
  if(trace)for(let i=1;i<trace.length;i++){
    const [l,r]=trace[i-1],[L,R]=trace[i]
    if(along>=l&&along<=L&&L>l)return Math.max(.4,mix(r,R,(along-l)/(L-l)))
  }
  return width
}

let runs
export function laneIndex(){
  if(runs)return runs
  runs=spatialIndex(32)
  let order=0
  for(const [line,width,stone,sections] of roadSurfaces){
    const joints=mitres(line)
    let station=0
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],u=x-a,v=z-b
      const r=(sections?.[i-1].width??width)/2,s=(sections?.[i].width??width)/2
      const length=Math.hypot(u,v)
      if(!length||!r||!s)continue
      const c=u/length,t=v/length,walk=sections?.[i-1].pavements
      const left=trace(walk?.left,a,b,c,t,-1),right=trace(walk?.right,a,b,c,t,1)
      let radius=Math.max(r,s)
      for(const edge of [left,right])if(edge){
        // A single surveyed kerb stone can span a change of station.
        radius=Math.max(radius,halfWidth(edge,0,r),halfWidth(edge,length,s))
        for(const [d,w] of edge)if(d>0&&d<length)radius=Math.max(radius,w)
      }
      // A narrow, unpitched walk has packed soil rather than road metal.
      const finish=!stone?width<=3.5?24:0:stone==='macadam'?0:stone==='cobbles'?128:255
      // Measure along the centreline. At each bend both sets of courses
      // terminate on the same mitre as the rails and the kerb stones.
      const bevel=j=>Math.max(-.65,Math.min(.65,joints[j][0]*c+joints[j][1]*t))||0
      const start=bevel(i-1),end=bevel(i)
      const course=Math.round(Math.atan2(u,v)*128/Math.PI)&255
      const tram=stone==='tram-setts'
      const pad=3.2+radius
      runs.add({a,b,u,v,r,s,c,t,length,radius,left,right,course,finish,station,start,end,tram,order:order++,
        flat:stone==='passage',centre:stone==='centre-setts'},
        Math.min(a,x)-pad,Math.min(b,z)-pad,Math.max(a,x)+pad,Math.max(b,z)+pad)
      station+=length
    }
  }
  return runs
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
    const rise=Math.min(stone?.106:.133,breadth*(earth?.014:stone?.016:.023))
    // A shallow roll-down into the wheel paths, dying out at the lip.
    // Keep the tram bed firm and the narrow single tread in an earth
    // path. The one-metre grade grid carries the broad settlement only.
    const track=earth?0:p.tram?2.24:.74
    const wear=(earth?.014:stone?.005:.012)*Math.exp(-((Math.abs(across)-track)**2)/.49)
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
    sum+=((rise-wear)*weight+cut*cap)*priority
    total+=priority
    full=Math.max(full,weight)
  }
  return total?approach*sum/total*ease(clamp(full*6)):0
}

// One metre lattice, aligned to the DTM, split on its NE–SW diagonal.
// The CPU interpolates the actual corner offsets of the rendered triangles.
// Keep the cache local to the surface and invalidate it with the survey.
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
  function height(x,z,h=terrain(x,z)){
    if(!laneIndex().at(x,z))return h
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    if(!u&&!v)return h+offset(i,j)
    const e=offset(i+1,j),s=offset(i,j+1)
    return u+v<=1?h+(1-u-v)*offset(i,j)+u*e+v*s
      :h+(u+v-1)*offset(i+1,j+1)+(1-v)*e+(1-u)*s
  }
  height.offset=offset
  height.clear=()=>cache.clear()
  return height
}
