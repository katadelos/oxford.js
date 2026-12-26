import {Color} from 'three'
import {north,fan,south,terraceTop,terraceBed,quad,northBank} from './worcesterLevels.js'
import {placed} from '../core/placement.js'
import {groundLevel,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {patch} from '../architecture/nearby.js'
import {samples,loft} from '../architecture/geometry/surfaces.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {grid} from '../survey/southRoads.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {parcel,path} from '../landscape/cover.js'

const ash=material('weatheredAshlar','#bcae92'),rubble=material('rubble','#a19479')
const coping='#d9c9a9',iron='#393d36',grass=new Color('#758548'),gravel=new Color('#beab87')
const source='HE 1000465, OS north sheet, Worcester College plan, POX0638386 (1910)'

// The raw 4 m DTM smooths the terrace away along the entire north
// front. Raise its bed under the gravel and return to the original
// ground below the turf banks. Keep the west gateway at garden level.
function foundations(p){
  gradeTerrain(-133,-29,-66,17,(X,Z,h)=>terraceBed(...quad(...grid(X,Z)),h,p.datum))
}

// The foot of each bank follows the lawn, while the paths above share
// the library sill. POX0010292 puts the door west of the pediment. The steps themselves centre on it.
function terrace(p){
  const surface=patch(p,1200)
  const {x:axis,z:lip,edge,station,count:n}=north,toe=station(1)
  const ground=(x,z)=>groundLevel(p,x,z)+.052
  const y=terraceTop
  p.box(axis,-1.29,(lip-20)/2,55.1,2.58,20+lip,ash)
  surface(gravel,[-20,lip].map(z=>[[-61.1,y,z],[-6,y,z]]))
  const foot=ground(axis,toe)
  const level=t=>y+(foot-y)*t
  for(const k of sides){
    surface(grass,samples(n,t=>{
      const z=station(t),x=axis+k*edge(t)
      return samples(14,u=>{
        const a=x+((k<0?-60:-6-4.36*t)-x)*u
        return [a,northBank(a,t,p.datum+y)-p.datum,z]
      })
    }))
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      p.beam(axis+k*edge(a),level(a)+.13,station(a),axis+k*edge(b),level(b)+.13,station(b),.19,coping)
    }
    for(const t of [0,1]){
      const x=axis+k*edge(t),z=station(t)
      p.obstacle(x,z,.41,.41)
      p.box(x,level(t)+.18,z,.41,.71,.41,ash)
      p.box(x,level(t)+.57,z,.49,.1,.49,coping)
    }
  }
  north.masonry(p,y,foot,{base:foot-.42,wall:ash,stone:coping})
  // The east bank wraps into the north slope on the same diagonal.
  // Its quarter-circle foot leaves a lane to Pump beneath the hall.
  surface(grass,samples(16,u=>samples(6,t=>{
    const x=-6-4.36*t,z=station(t)+(15.28-station(t))*u
    return [x,y+(ground(-10.36,z)-y)*t,z]
  })))
  const stone=new Color(coping)
  const arc=fan.sweep(surface,stone,y,ground(-7,19.64),18)
  surface(gravel,[arc((.001-fan.station(0))/fan.run,y),arc(0,y)])
  // Three short treads return into the opening at the south end.
  const low=ground(-3,19.26)
  south.masonry(p,y,low,{base:low-.4,wall:ash,stone:coping})
  // Fill the landing right up to the end pier and support the arcade.
  p.box(-3.03,-.76,-1.64,5.94,1.48,36.72,ash)
  for(let j=0;j<12;j++)for(let i=0;i<4;i++)
    p.box(-5.25+1.5*i,y-.07,-18.47+3.06*j,1.492,.14,3.05,j%2?'#beae96':'#c6b69e')
}

// HE describes a high wall carrying ironwork. The offset gate must
// meet the walk to the lake, clear of the projecting Lodging.
function westWall(p){
  const f=placed(p,-60,0,pi/2,-1.86)
  for(const [a,b] of [[-20.5,12.22],[14.91,15.9]]){
    const w=b-a,x=(a+b)/2
    f.box(x,.72,0,w,3.13,.58,rubble)
    f.obstacle(x,0,w,.58)
    f.box(x,2.31,0,w,.16,.71,coping)
    for(const y of [2.55,3.31])f.box(x,y,0,w,.058,.061,iron)
    const count=Math.round(w/.205)
    for(let i=0;i<count;i++){
      const u=a+(i+.5)*w/count
      f.box(u,2.96,0,.038,1.17,.059,iron)
      f.cyl(u,3.58,0,.007,.056,.15,iron,5)
    }
  }
  for(const x of [12.22,14.91]){
    f.box(x,1.27,0,.62,3.81,.79,ash)
    f.obstacle(x,0,.62,.79)
    f.box(x,3.21,0,.79,.19,.95,coping)
  }
}

// HE 1000465 and VCH, northern lane to Longsport. The medieval arch
// was already walled up in Loggan. Preserve the three escutcheons
// without conjectural tinctures. Only the small wicket has a leaf.
function laneGate(p){
  const f=placed(p,17.17,-29.41,pi/2,groundLevel(p,17.17,-29.41))
  const m=building(f,{id:'worcester-college/longsport',width:5.5,depth:.68,eaves:4.08,
    period:1909,wall:rubble,source,inferred:'Arch curvature, wicket, shield profiles and coping levels'})
  const g=m.elevation('front',f)
  const opening=d=>openingContour({width:3.21-d,sill:-.85,head:3.38-d/2,rise:1.05,pointed:true})
  wallOpening(g,{id:'blocked-arch',width:5.5,top:4.08,base:-.85,depth:.68,
    front:new Color(rubble.tint),blindColour:new Color('#ad9e84'),
    layers:[{depth:0,cut:opening(0)},{depth:.092,cut:opening(.19)},{depth:.24,cut:opening(.19)}]})
  g.door({id:'wicket',x:0,z:-.192,width:1.15,height:2.11,sill:.083,paint:'#57432f'})
  g.block(0,-.34,5.5,.68)
  g.box(0,4.12,-.34,5.62,.17,.87,coping)
  for(const x of [-1.39,0,1.39]){
    const y=x?3.11:3.72
    loft(g,new Color(coping),[-.025,.106].map(z=>[[-.214,.22],[.214,.22],[.185,-.073],[0,-.264],[-.185,-.073]]
      .map(([a,b])=>[a+x,b+y,z])),{smooth:false,caps:true})
  }
  g.box(12.7,1,-.34,19.9,3.44,.57,rubble)
  g.obstacle(12.7,-.34,19.9,.57)
  g.box(12.7,2.77,-.34,19.96,.15,.73,coping)
}

export function worcesterQuad(p){
  foundations(p)
  terrace(p)
  westWall(p)
  laneGate(p)
  const lawn={colour:'#748646',height:.075}
  const survey=points=>points.map(([x,z])=>p.survey(x,z))
  // Keep the east path between the grass panels in the forecourt.
  for(const k of sides)parcel(survey([[7,1.56*k],[17.3,1.56*k],[17.3,7*k],[7,7*k]]),lawn)
  const surface=patch(p,1000)
  for(let i=0;i<17;i++){
    const x=i*1.03
    surface(new Color(i%2?'#c3b69d':'#cebea2'),[x,x+1.023].map(a=>[-1.5,1.5].map(z=>
      [a,Math.max(.04,groundLevel(p,a,z)+.071),z])))
  }
  const walk=(width,...pts)=>path(survey(pts),width)
  walk(2.24,[-58,-10.46],[-11.4,-10.46],[-11.4,18.87],[-58,18.87],[-58,-10.46],[-59,-13.55],[-63,-13.55],[-78,-16])
  walk(1.72,[-53,18.87],[-53,32.4],[-62,33])
  walk(1.41,[-12,18.87],[-12,28.3],[-21,28.3],[-21,34])
  walk(1.72,[-11.4,18.87],[.9,19.36],[5.3,27],[4,38.38],[9.87,38.38],[9.87,44],[11.44,45.42],[14,46.5])
  walk(1.79,[-48.5,-48],[-48.5,-32.5],[-54,-32.5])
  walk(1.81,[-34,-32.1],[-9,-32.1],[11,-32.1],[11,-27])
}
