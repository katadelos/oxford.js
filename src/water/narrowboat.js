import * as T from 'three'
import {coachTools} from '../activity/coachMetal.js'
import {pitch,tar,iron,cream,red,gold,elm,oak,both,foredeck,elum,bankGear} from './boatGear.js'
import {cabin} from './boatJoinery.js'
import {hold} from './boatHold.js'

// Oxford Canal, c.1905. Oxfordshire Photographic Archive, POX0102714, Coal Wharf
// looking east from Worcester Street (1901), in Oxford Archaeology,
// Worcester Street Car Park (2008), fig. 21. Short cabin, pitched cloths,
// smoke from the stove and a pale line just above the water. Millner,
// Buckby, 1900 (Canal & River Trust BW192/3/1/28/11) shows the open
// stern well, panelled cabin, light painted rail and high tiller. Compare
// the later Oxford horse boat Friendship (National Historic Ships 449)
// for the trade and the Canal & River Trust's Roses and Castles account
// for painted cans and doors. No engine room, motor counter or propeller.
// A representative carrier. Lines, loads, paint and tackle are inferred.
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const boats=new Map(),moorings=new Map()

// One indexed mesh per boat. Keep the moving and moored versions in
// exactly the same local frame, including the sheer and the steering gear.
function construction(){
  const positions=[],colours=[],indices=[],colour=new T.Color()
  function face(c,a,b,d,e){
    const i=positions.length/3
    colour.set(c)
    for(const p of e?[a,b,d,e]:[a,b,d]){
      positions.push(p[0],p[1],p[2])
      colours.push(colour.r,colour.g,colour.b)
    }
    indices.push(i,i+1,i+2)
    if(e)indices.push(i,i+2,i+3)
  }
  function box(x,y,z,w,h,d,c){
    const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,u=z-d/2,v=z+d/2
    for(const x of [l,r])face(c,[x,a,u],[x,b,u],[x,b,v],[x,a,v])
    for(const y of [a,b])face(c,[l,y,u],[r,y,u],[r,y,v],[l,y,v])
    for(const z of [u,v])face(c,[l,a,z],[l,b,z],[r,b,z],[r,a,z])
  }
  function geometry(){
    const geo=new T.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geo.computeVertexNormals()
    return geo
  }
  const buffers={vertices:positions,colours,indices}
  return {face,box,geometry,...coachTools(()=>buffers)}
}

// Stations from the sternpost to the stem. Half-breadth at the rail,
// gunwale height and bottom half-breadth. The two swims differ in length.
const stations=[
  [-9.86,.066,.838,.034],[-9.68,.268,.793,.111],[-9.43,.499,.746,.236],
  [-9.08,.698,.692,.395],[-8.56,.851,.632,.578],[-7.84,.957,.558,.742],
  [-6.67,1,.492,.876],[-5.18,1,.451,.959],[0,1,.429,.966],
  [5.56,1,.46,.929],[7.56,.99,.52,.822],[8.34,.934,.563,.711],
  [8.95,.821,.626,.539],[9.43,.672,.69,.389],[9.82,.484,.759,.249],
  [10.1,.271,.838,.116],[10.33,.062,.938,.034]
]
// Fair each ordinate independently. Tangents vanish at a maximum so
// neither swim can bulge past the parallel sides in the lock chamber.
const slopes=stations.map(([x],i)=>[1,2,3].map(j=>{
  const a=stations[i-1],b=stations[i],c=stations[i+1]
  const u=a&&(b[j]-a[j])/(x-a[0]),v=c&&(c[j]-b[j])/(c[0]-x)
  if(!a)return v
  if(!c)return u
  return u*v>0?2*u*v/(u+v):0
}))
function sheer(x){
  const i=stations.findIndex(([X])=>x<=X)
  if(i===0)return stations[0]
  const a=stations[i-1],b=stations[i],w=b[0]-a[0],t=(x-a[0])/w
  return [x,...slopes[i].map((s,j)=>a[j+1]+t*t*(3-2*t)*(b[j+1]-a[j+1])+
    w*t*(1-t)*((1-t)*slopes[i-1][j]-t*s))]
}
const frames=[stations[0]]
for(let i=1;i<stations.length;i++){
  const x=stations[i-1][0],X=stations[i][0]
  const n=Math.max(4,Math.ceil((X-x)/.38))
  for(let j=1;j<n;j++)frames.push(sheer(x+(X-x)*j/n))
  frames.push(stations[i])
}

function hull(s,colour){
  const {sheet,turn,box,face}=s
  sheet(tar,frames.map(([x,,,t])=>[[x,-.85,-t],[x,-.85,t]]))
  for(const k of both){
    const rail=([x,r,h],d,y,f)=>[x,h+y,k*(r+Math.max(.008-r,d)),f]
    // Carry the hollow between two tarred strakes round the swims.
    for(let i=0;i<4;i++){
      sheet(i%2?'#302e2c':'#332f2a',frames.map(([x,r,h,t])=>
        [[0,i?-.004:0,.5],[.02,0,.92],[.98,0,1],[1,i<3?-.004:0,.5]].map(([u,d,f])=>{
          const a=(i+u)/4
          return [x,-.85+a*(h+.629),k*(t+a*(r-t)+d),f]
        })))
    }
    const band=(run,c,...section)=>sheet(c,run.map(p=>section.map(a=>rail(p,...a))))
    band(frames,pitch,[0,-.221],[.011,-.21],[.024,-.198],[.027,-.191])
    band(frames,iron,[.027,-.191],[.033,-.185],[.033,-.179],[.028,-.174])
    const runs=[frames.filter(([x])=>x<=-7.84),frames.filter(([x])=>x>=-7.84&&x<=8.95),
      frames.filter(([x])=>x>=8.95)]
    for(const [i,run] of runs.entries()){
      band(run,[cream,colour,red][i],[.028,-.174],[.028,-.104])
      band(run,i===0?red:cream,[.028,-.104],[.028,-.088])
      band(run,i===1?elm:cream,[.042,0],[-.045,0],[-.052,-.003],[-.057,-.009])
    }
    band(frames,iron,[.028,-.088],[.042,-.085],[.049,-.081],[.05,-.076],[.05,-.068],[.044,-.064])
    band(frames,pitch,[.044,-.064],[.044,-.018],[.049,-.012],[.047,-.004],[.042,0])
    band(frames,oak,[-.057,-.009],[-.094,-.009],[-.099,-.014])
    band(frames,oak,[-.099,-.014],[-.099,-.653])
    // Countersunk nails spaced along the sheer.
    for(let i=0;i<=38;i++){
      const p=sheer(-9.736+19.942*i/38)
      turn(rail(p,.044,-.04),[0,0,k],iron,[[0,.012],[.003,.012],[.005,0]],8)
    }
    // Diamond fillet on the return behind the cabin, as on Friendship.
    for(let i=0;i<6;i++){
      const x=-8.518+i*.107
      const point=(u,v)=>rail(sheer(x+u),.029,-.139+v)
      face([red,gold,colour][i%3],point(-.053,0),point(0,.035),point(.053,0),point(0,-.035))
    }
    // Well boards taper into the sternpost. A level footboard at .211
    // fixes the steerer, irrespective of the sheer overhead.
    const well=frames.filter(([x])=>x<=-8.56)
    sheet(elm,well.map(([x,r])=>[[x,.211,0],[x,.211,k*Math.max(.007,r-.093)]]))
    for(const [a,b] of [[-8.56,-5.18],[8.34,10.33]]){
      const cover=frames.filter(([x])=>x>=a&&x<=b)
      sheet(a<0?oak:colour,cover.map(([x,r,h])=>[[x,h-.023,0],[x,h-.023,k*Math.max(.008,r-.095)]]))
    }
  }
  for(let i=0;i<8;i++){
    const x=-9.763+i*.154
    box(x,.211,0,.006,.003,2*(sheer(x)[1]-.093),oak)
  }
  for(let x=8.492;x<10.258;x+=.152){
    const [,r,h]=sheer(x)
    box(x,h-.023,0,.006,.005,2*(r-.099),pitch)
  }
  for(const [x,r,h] of [stations[0],stations.at(-1)]){
    face(pitch,[x,-.85,-.034],[x,-.85,.034],[x,h-.221,r],[x,h-.221,-r])
    face(pitch,[x,h-.221,-r],[x,h-.221,r],[x,h,r+.049],[x,h,-r-.049])
  }
  box(-8.533,.409,0,.061,.404,1.52,oak)
  box(-5.216,.284,0,.127,.312,1.79,oak)
  box(8.331,.357,0,.056,.395,1.662,oak)
  foredeck(s,colour)
  elum(s,colour)
}

// The two stationary hulls with a steerer share their origins with
// the moving crew. Survey east, south and yaw, bow towards local +X.
export const osneyBoat=[-688,270,-1.45]
export function alongside([a,b],[A,B],u,v){
  const yaw=Math.atan2(b-B,A-a),c=Math.cos(yaw),s=Math.sin(yaw)
  return [a+c*u+s*v,b-s*u+c*v,yaw]
}
export function unloadingBoat(berth){
  return alongside(berth[2],berth[3],3.8,-1.69)
}

// Water at y=0, bow +x. Overall 21.20 m including the rudder and button.
// Beam 2.10 m. Draught .85 m. Air draught 2.61 m, or 2.04 m unshipped.
export function narrowboat(f,colour,load,low=false){
  const key=colour+'/'+load+'/'+low
  if(!boats.has(key)){
    const model=construction()
    hull(model,colour)
    cabin(model,colour,low)
    hold(model,load,colour,sheer)
    boats.set(key,model.geometry())
  }
  return launch(f,boats.get(key))
}

function launch(f,geometry){
  const boat=new T.Mesh(geometry,paint)
  boat.userData.level=true
  boat.castShadow=boat.receiveShadow=true
  f.add(boat)
  return boat
}

// Mooring gear belongs to the berth. The sign of bank is the side of
// the boat and the magnitude is the offset to the posts from its keel.
export function moor(f,bank,postHeight){
  const key=bank+'/'+postHeight
  if(!moorings.has(key)){
    const gear=construction()
    bankGear(gear,bank,postHeight)
    moorings.set(key,gear.geometry())
  }
  launch(f,moorings.get(key))
}
