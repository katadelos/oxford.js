import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {run,face,trim,stone,ash,lead,iron,sides,pi} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {section,archPath} from '../architecture/profiles.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {portals} from '../architecture/portal.js'
import {ironwork} from '../architecture/railings.js'
import {wall,glazing,light,collegePassage,towerFace} from './universityStreet.js'

// Oxford History, The High, University College c.1900. Carr (1902),
// The Large Quadrangle facing p.144. Geograph 8153276. Radcliffe
// Quadrangle photographs in Univ's College Buildings series. HE 1369675,
// 1046635 and July 2026 Street View for surviving orders and mouldings.
const source='Oxford History: University College c.1900, Carr 1902 pl.144, Geograph 8153276, Univ College Buildings: Radcliffe Quad, HE 1369675 and 1046635.'
const dress=new Color(trim),honey=new Color(ash)
const cover=material('lead',lead)
function college(name,s,depth,eaves,inferred){
  return {id:'university-college/'+name,period:1900,wall,width:s.w,depth,eaves,source,inferred}
}

function parapet(f,w,y,n){
  const step=(w-.69)/(n-1)
  f.box(0,y,-.119,w+.076,.214,.475,trim)
  f.box(0,y+.339,-.134,w,.499,.326,wall)
  f.box(0,y+.581,-.145,w+.037,.088,.452,stone)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*step
    f.box(x,y+.858,-.13,.691,.594,.334,wall)
    f.box(x,y+1.17,-.141,.776,.111,.447,trim)
  }
}
function royalGate(name,a,b,A,B,d,h){
  const s=run(a,b,A,B),west=name==='great-gate'
  const model=building(s,college(name,s,d,h,'Statue dress, vault detail, porter doors, upper returns and lead deck.'))
  const faces=collegePassage(model,s,d,h,west)
  for(const f of faces){
    towerFace(f,h,west,f===faces[1])
    parapet(f,s.w,h,5)
  }
  for(const k of sides){
    const plane=face(s,k*s.w/2,-d/2,k*pi/2)
    const f=model.elevation(k<0?'east':'west',plane,{width:d-.32,base:4.382,skin:true})
    parapet(f,d-.69,h,6)
    for(const u of [-1.342,1.342])light(f,'side-'+u,u,h-1.761,1.33,1.751,2)
  }
  s.box(0,h+.068,-d/2,s.w-.53,.093,d-.53,cover)
  for(let i=-3;i<=3;i++)s.box(i*.686,h+.129,-d/2,.056,.061,d-.563,lead)
}
const string=profile(-.015,0).projection(.094).ovolo(.053,.052).fillet(.052).weather(.12,.048).points
const levels=[2.205,5.56,8.942],eaves=10.407
const stair=portals({stone:ash,trim})

// The cyma sweeps finish on a semicircular tablet. Each gable has a
// stone back and returns in front of the continuous lead roof.
function gable(g){
  const draw=mouldings(g,815),edge=[[1.105,0],[1.089,.207],[1.034,.324],[.917,.479],
    [.801,.574],[.594,.738],[.413,.944],[.32,1.124],[.282,1.311]]
  const path=[...edge.map(([x,y])=>[-x,y]),...edge.slice().reverse()]
  const trace=stoneTrace(draw)
  trace.plane(honey,.012,path)
  trace.plane(honey,-.312,path)
  trace.bevel(honey,path,.012,path,-.312)
  section(path,[[0,-.313],[0,.084],[.031,.147],[.084,.147],[.103,.082],[.142,.086],[.142,-.321]],
    (...p)=>draw(dress,...p))
  const cap=archPath(0,1.458,.371,.268,false)
  trace.plane(honey,.097,cap)
  trace.bevel(honey,cap,.097,cap,-.234)
  trace.plane(honey,-.234,cap)
  section(cap,[[0,.086],[0,.133],[.066,.155],[.091,.125],[.091,-.251]],(...p)=>draw(dress,...p))
  section([[-.492,1.416],[.492,1.416]],[[-.041,-.337],[-.041,.128],[0,.191],[.082,.166],[.082,-.348]],(...p)=>draw(dress,...p))
}
function chimney(f,x){
  f.box(x,11.674,-.501,1.777,2.832,1.013,wall)
  for(const y of [10.57,11.015,12.878,13.151])f.box(x,y,-.501,1.927,.149,1.203,trim)
  for(let j=-1;j<=1;j++){
    f.box(x+j*.567,11.935,.046,.502,1.806,.106,wall)
    f.box(x+j*.567,13.234,-.5,.382,.05,.533,iron)
  }
  f.flue?.(x,13.244,-.5)
}
function downpipe(f,x){
  f.cyl(x,4.99,.286,.055,.067,10.41,iron,10)
  for(const y of [1.13,4.22,7.51,9.56])f.box(x,y,.18,.186,.093,.381,iron)
  f.box(x,10.13,.276,.326,.287,.274,iron)
  f.box(x,10.281,.245,.416,.084,.348,iron)
}
function rooms(f,n,{stack=-1,door=-1,pipe,shift=0,span=f.w,street=false}={}){
  const step=span/n,placements=[],peaks=[]
  const width=Math.min(1.734,step-.654),height=2.139
  const left=shift-span/2,right=shift+span/2
  const drip=[[],[],[]]
  for(let i=0;i<n;i++){
    const x=left+(i+.5)*step
    if(i===stack)chimney(f,x)
    else{
      peaks.push({x,y:eaves})
      f.part('gable-'+i,{kind:'gable',x,y:eaves+.911,width:2.442,height:1.822})
    }
    for(const [j,y] of levels.entries()){
      const a=width*.5+.102
      drip[j].push([x-a,y+.855],[x-a,y+1.126],[x+a,y+1.126],[x+a,y+.855])
      if(i===stack)continue
      if(j===0&&i===door){
        stair(f,{id:'stair',x,width:1.276,height:2.35,spring:2.11,gates:true})
        f.box(x,2.568,.026,1.709,.131,.343,trim)
        continue
      }
      f.opening({id:['lower-','upper-','attic-'][j]+i,x,y,width,height,kind:'square',lights:2,rows:7,bars:0},
        ()=>placements.push({x,y}))
    }
  }
  repeatRelief(f,placements,g=>glazing(g,width,height,2,false,false))
  repeatRelief(f,peaks,gable)
  const draw=mouldings(f,750)
  for(const [i,p] of drip.entries()){
    const y=levels[i]+.855
    section([[left,y],...p,[right,y]],[[0,.004],[0,.084],[.024,.128],[.051,.124],[.069,.164],[.104,.17],[.136,.018]],
      (...points)=>draw(dress,...points))
  }
  for(const y of [4.367,7.735,10.257])course(f,dress,[[left,y,0],[right,y,0]],string)
  // Stop sill bands and plinth on the outside of each stair surround.
  function plinth(a,b){
    course(f,dress,[[a,1.015,0],[b,1.015,0]],string)
    f.box((a+b)/2,.041,.028,b-a,1.952,.144,stone)
  }
  if(door<0)plinth(left,right)
  else{
    const x=left+(door+.5)*step
    plinth(left,x-.937)
    plinth(x+.937,right)
  }
  if(pipe!==undefined)downpipe(f,left+pipe*step)
  if(street){
    const gap=1.05
    ironwork(f,{x:left+gap/2,z:.679,width:span-gap,height:1.024,rails:[.131,.882],spacing:.143})
  }
}

// Three-storey, four-light bay over the change of bearing between the
// courts. The lozenge panels return onto both angled cheeks.
function centreBay(model,f){
  const x=-f.w/2,centre=face(f,x,0)
  const plan=[[-2.041,-.144],[-2.041,.053],[-1.484,1.003],[1.484,1.003],[2.041,.053],[2.041,-.144]]
  const bay=facetedBay(model,centre,{id:'centre-bay',plan,front:2,base:-.77,top:10.456,wall})
  f.part('centre-bay',{kind:'bay',x,y:5.23,width:4.082,height:10.456,projection:1.003,lights:4})
  for(const g of bay.leaves.slice(1,4)){
    const n=g===bay.front?2:1,w=g.w/n
    for(const [j,y] of levels.entries())light(g,'floor-'+j,0,y,n===2?2.734:.834,2.139,n===2?4:1)
    for(let i=0;i<n;i++)for(const y of [3.829,7.184]){
      const u=(i+.5-n/2)*w
      const points=[[u-w*.397,y],[u,y+.25],[u+w*.397,y],[u,y-.25],[u-w*.397,y]]
      section(points,[[0,.012],[0,.083],[.042,.104],[.064,.012]],mouldings(g,650).bind(null,dress))
    }
    parapet(g,g.w,10.457,n+1)
  }
  for(const y of [.882,3.421,4.178,6.772,7.536,10.277])bay.band(y,dress,string)
  f.block(x,.481,3.475,1.031)
}

function lodging(name,a,b,A,B,d,n,stack,back,door){
  const s=run(a,b,A,B),w=s.w
  const model=building(s,{...college(name,s,d,eaves,'Estimated rear roof and blind party walls.'),
    base:-1.421,roof:{rise:1.731,cover}})
  s.block(0,-d/2,w,d)
  s.box(0,4.376,-d/2,w-.32,11.594,d-.32,wall)
  const street=model.elevation('street',s,{skin:true})
  const court=model.elevation('court',face(s,0,-d,pi),{skin:true})
  const east=name.endsWith('east'),middle=name==='radcliffe-west'||name==='great-east'
  const margin=middle?2.06:0,span=w-margin
  rooms(street,n,{stack,pipe:stack+.5,street:true,span,shift:east?margin/2:-margin/2})
  if(name==='great-east')centreBay(model,street)
  rooms(court,back[1],{span:back[0],shift:(east?-1:1)*(w-back[0])/2,door,pipe:east?2:3})
  if(name==='great-west'){
    // Only the upper windows look over the low Shelley link.
    for(const x of [-9.851,-7.043])light(court,'link-'+x,x,8.942,1.643,2.139,2)
  }
  for(const k of sides){
    const end=model.elevation(k<0?'east':'west',face(s,k*w/2,-d/2,k*pi/2),{width:d-.32,skin:true})
    if(name==='great-west'&&k===1)rooms(end,3,{stack:1})
    end.gable(0,eaves-.2,-.09,.178,1.931,d,wall,pi/2)
  }
  roofPlanes(s,{wings:[{width:w,depth:d-.62,z:-d/2,y:eaves-.21,rise:1.941}],colour:cover,thickness:.115})
  s.box(0,eaves-.18,-d/2,w-.292,.161,d-.26,cover)
  for(const k of sides)s.box(0,eaves-.061,k*(d/2-.14)-d/2,w,.276,.28,wall)
}

export function universityHigh(){
  royalGate('great-gate',732.656,245.524,726.58,245.595,8.014,14.81)
  royalGate('radcliffe-gate',769.539,245.968,763.597,245.679,10.417,15.886)
  // Street axes include the blind chimney bay. Court lengths stop at
  // the returns, leaving the two stair doors one bay from James II.
  lodging('great-west',726.58,245.595,704.49,246.531,7.929,7,3,[11.59,5],3)
  lodging('great-east',749.728,245.13,732.656,245.524,8.026,5,1,[12.02,5],1)
  lodging('radcliffe-west',763.597,245.679,749.728,245.13,10.878,5,3,[10.04,4],-1)
  lodging('radcliffe-east',788.529,247.509,769.539,245.968,8.912,7,3,[12.71,5],-1)
}
