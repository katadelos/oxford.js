import * as T from 'three'
import {relief} from '../../data/heights.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {tree} from '../../landscape/trees.js'
import {placed,retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings,patch} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {groundSection} from '../../architecture/circulation/groundSection.js'
import {section} from '../../architecture/profiles.js'

// POX0582104 (1876), AHC/10019 fig.7, OA OXWOCPBA fig.9a. Set the
// circular walk clockwise from the southern foot, then round the crown.
// OXFCAM08 §5.1.17, §6.1.6 and figs.2,8: the path is cut into the
// slope. The decagonal masonry lies *below* C18 landscaping. Use the
// crest and shoulders of the EA survey to place the turns under trees.
// Stations and levels between these controls inferred. Omit the modern
// east zigzag and the steel entrance cage installed in 2001.
const climb=[
  [-22.25,330.79],[-27,331.5,-2.19],[-32.35,331.8,-1.56],[-37,330.9,-.95],
  [-42,329,-.47],[-46.35,326,-.15],[-50.6,321.5,.11],[-54.2,315.4,.53],
  [-56.1,309.6,.99],[-56.55,303,1.59],[-56.2,297,2],[-54.7,292.15,2.51],
  [-51.6,287.4,3.3],[-47.1,284.8,4.54],[-41.5,283.3,5.81],[-36,283.1,7.03],
  [-30.8,284.1,8],[-26.9,286.4,8.92],[-23.2,291.55,9.83],[-22.1,297.3,10.29],
  [-22.8,302.4,10.51],[-25,307.3,10.71],[-28.5,310.5,10.93],[-31.5,311.65,11.01],
  [-35.8,311.45,11.09],[-40.2,310.4,11.14],[-43.5,307.85,11.18],[-45.2,303.35,11.23],
  [-45,299.1,11.33],[-43.6,296.25,11.52],[-40,294.1,11.76],[-35,293,11.97],
  [-30.9,293.95,12.03],[-27.8,296.85,12.02],[-26.6,300.6,11.98],[-27.25,304.8,11.89],
  [-29.3,307.7,11.71],[-31.24,309.24,11.53],[-31.85,308.45,11.53]
]
const ground=(x,z)=>heightAt(...world(x,z))
const a=-31.85,b=308.45,angle=.659,c=Math.cos(angle),t=Math.sin(angle)
const threshold=11.53,going=.31,count=6,drop=1.158,head=3.04
const well=(x,z)=>[(x-a)*c-(z-b)*t,-(x-a)*t-(z-b)*c]

let bank
function grade(){
  const data=atob(relief),ys=new Float32Array(6400),distances=new Float32Array(6400)
  const path=new T.CatmullRomCurve3(climb.map(([x,z,y])=>new T.Vector3(x,y??ground(x,z),z)))
    .getPoints(3*(climb.length-1))
  for(let i=0;i<6400;i++){
    const x=i%80-71.5,z=Math.floor(i/80)+262.5,base=ground(x,z)
    const surface=data.charCodeAt(i)/10-9,r=Math.hypot(x+32,z-302)
    let target=T.MathUtils.lerp(surface,base-.65,T.MathUtils.smoothstep(r,29,35))
    // Stop the survey skirt inside the New Road retaining wall. The
    // street surface beyond it belongs to the road, including the flags.
    const wall=x< -22.34?264.71+(x+49.38)*12.48/27.04:277.19+(x+22.34)*15.79/28.25
    target=T.MathUtils.lerp(base-.31,target,T.MathUtils.smoothstep(z-wall,-.19,2.76))
    let distance=9,height=0,sign=1
    for(let j=1;j<path.length;j++){
      const {x:u,y:h,z:v}=path[j-1],{x:U,y:H,z:V}=path[j],dx=U-u,dz=V-v
      if(Math.abs(x-u)>6||Math.abs(z-v)>6)continue
      const f=T.MathUtils.clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
      const d2=(x-u-f*dx)**2+(z-v-f*dz)**2
      if(d2<distance){
        distance=d2
        height=h+f*(H-h)
        sign=(z-v)*dx<(x-u)*dz?-1:1
      }
    }
    const d=Math.sqrt(distance)
    distances[i]=d*sign
    target=T.MathUtils.lerp(height,target,T.MathUtils.smoothstep(d,1.36,2.7))
    // The retaining wall returns round the magazine. Keep the bank
    // behind the threshold and below the roof over its full length.
    const end=Math.max(304.8-z,z-312.51,0),rear=Math.max(0,x+59.03)
    const clear=T.MathUtils.smoothstep(x+62.58,0,3.18)
    const cut=Math.min(target,base-.43+clear*2.77)
    target=T.MathUtils.lerp(cut,target,T.MathUtils.smoothstep(Math.hypot(end,rear),0,1.49))
    const [u,v]=well(x,z)
    const apron=Math.hypot(u,Math.max(0,Math.abs(v-1.17)-1.78))
    const cutBank=threshold+.088*Math.max(0,v-.73)
    ys[i]=T.MathUtils.lerp(cutBank,target,T.MathUtils.smoothstep(apron,1.47,2.08))
  }
  return bank={ys,distances}
}

// Same one-metre diagonals used to build the mound and carry walkers.
// The first six treads are open to the sky, ending at the grille.
function level(x,z){
  const {ys}=bank??grade()
  const u=x+71.5,v=z-262.5,i=Math.floor(u)+80*Math.floor(v)
  const p=u%1,q=v%1
  return p+q<=1?ys[i]*(1-p-q)+ys[i+1]*p+ys[i+80]*q:
    ys[i+81]*(p+q-1)+ys[i+80]*(1-p)+ys[i+1]*(1-q)
}
export function motteLevel(x,z){
  if(x< -68||x>4||z<266||z>338)return
  const [u,v]=well(x,z)
  if(Math.abs(u)<=radius&&v>=0&&v<head)
    return outer.level(u,-v,threshold,threshold-drop)??threshold-drop
  const y=level(x,z)
  if(y>ground(x,z))return y
}

// Split only those survey triangles touched by the gravel edge or
// stair cutting. Keep the original triangulation either side of them.
function split(points,offset){
  const inside=[],outside=[]
  let a=points.at(-1),fa=offset(a)
  for(const b of points){
    const fb=offset(b)
    if((fa<0)!==(fb<0)){
      const p=a.map((v,k)=>v+(b[k]-v)*fa/(fa-fb))
      inside.push(p);outside.push(p)
    }
    if(fb<0)inside.push(b)
    else outside.push(b)
    a=b;fa=fb
  }
  return [inside,outside]
}
function surface(s){
  const {ys,distances}=bank??grade()
  const shade=new T.Color('#6f7636'),grass=new T.Color('#a4a454'),gravel=new T.Color('#9d8965')
  const geometry=new T.BufferGeometry(),vertices=[],colours=[],indices=[],byPoint=new Map()
  const stations=Array.from(ys,(y,i)=>[i%80-71.5,y,Math.floor(i/80)+262.5,distances[i]])
  function emit(points,path=false){
    if(points.length<3)return
    const ids=points.map(p=>{
      const [x,y,z]=p
      if(!byPoint.has(p))byPoint.set(p,[])
      const key=byPoint.get(p)
      if(key[+path]===undefined){
        key[+path]=vertices.length/3
        vertices.push(x,y,z)
        const noise=Math.sin(x*127.1+z*311.7)*43758.5453
        const tint=.31+.13*Math.cos(x*.22+Math.sin(z*.34))+.18*(noise-Math.floor(noise))
        const colour=path?gravel:shade.clone().lerp(grass,tint)
        colours.push(colour.r,colour.g,colour.b)
      }
      return key[+path]
    })
    for(let k=2;k<ids.length;k++)indices.push(ids[0],ids[k-1],ids[k])
  }
  function turf(poly){
    if(poly.length<3)return
    if(poly.every(p=>Math.abs(p[3])>.78))return emit(poly)
    const [left,outer]=split(poly,p=>p[3]-.78)
    emit(outer)
    if(!left.length)return
    const [path,inner]=split(left,p=>-p[3]-.78)
    emit(inner)
    emit(path,true)
  }
  function cut(poly){
    if(poly.every(([x,,z])=>x< -35||x> -30||z<305||z>310))return turf(poly)
    for(const line of [(x,d)=>x-.71,(x,d)=>-x-.71,(x,d)=>-d,(x,d)=>d-head-.21]){
      const [inside,outside]=split(poly,p=>line(...well(p[0],p[2])))
      turf(outside)
      poly=inside
      if(!poly.length)return
    }
  }
  for(let i=0;i<80*79;i++)if(i%80<79){
    cut([stations[i],stations[i+80],stations[i+1]])
    cut([stations[i+1],stations[i+80],stations[i+81]])
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mound=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}))
  mound.castShadow=mound.receiveShadow=mound.userData.level=true
  s.add(mound)
  const contour=[],east=[]
  for(let j=0;j<80;j++){
    let left=80,right=-1
    const z=j+262.5
    for(let i=0;i<80;i++)if(ys[j*80+i]-ground(i-71.5,z)>.45){
      left=Math.min(left,i);right=i
    }
    if(right<left)continue
    contour.push([left-72,z])
    east.push([right-71,z])
  }
  s.footprints.push(contour.concat(east.reverse()))
}

export function motte(s){
  surface(s)
  // New Road c.1910, County Hall commemorative collection, OCC.
  // Keep the shoulders wooded, leave the two turns and outer steps
  // clear. Species, sizes and individual positions inferred.
  const levels=new Map()
  for(const [x,z,h] of [[-51,293,9],[-59,301,10],[-50,312,9],[-45,321,8],
    [-37,320,11],[-16,313,6],[-13,302,7],[-12,293,11],[-19,291,9],
    [-29,290,8],[-40,289,10],[-49,279,9],[-28,281,9],[-60,312,8],
    [-42,303,6],[-47,295,10],[-19,286,7],[-34,280,8],[-30,324,6]]){
    const y=Math.max(0,Math.floor((level(x,z)-ground(x,z))*4)/4)
    if(!levels.has(y))levels.set(y,placed(s,0,0,0,y))
    tree(levels.get(y),x,z,h,1907)
  }
}

const rubble=material('rubble','#988972'),ashlar=material('weatheredAshlar','#b8a68a')
const web=new T.Color('#978773'),stone=new T.Color('#bbaa8e'),soffit=new T.Color('#71634f')
const radius=.502,iron='#3d342a',floor=-5.36
const outer=groundSection({x:0,z:0,run:-going*count,count,halfWidth:radius})
const inner=groundSection({x:0,z:-head-.35,run:-5.1,count:19,halfWidth:radius})

// OA OXCAMO01 fig.3, pl.5: one straight flight in two runs and a
// right turn at the bottom. This is the earlier grille inside the
// cutting. Its date, and the reading of the weathered arms, are open.
function entry(f){
  const p=retain(f,'outer-gate'),draw=mouldings(f,380),trace=stoneTrace(draw)
  const spring=1.243,crown=spring+.18
  const arc=Array.from({length:13},(_,i)=>[-radius*Math.cos(pi*i/12),spring+.18*Math.sin(pi*i/12)])
  trace.plane(stone,0,[...arc,[radius,1.813],[-radius,1.813]])
  for(let i=0;i<arc.length-1;i++){
    const [x,y]=arc[i],[u,v]=arc[i+1]
    draw(soffit,[x,y,0],[u,v,0],[u,v,-.361],[x,y,-.361])
  }
  for(const k of sides){
    f.box(k*.731,.906,-.18,.458,1.812,.36,ashlar)
    p.box(k*.605,1.189,.029,.206,.113,.124,ashlar)
  }
  // Three reset C16 shields. Model the surviving relief and chipped
  // lower profiles, leave their disputed charges unreadable.
  for(const k of [-1,0,1]){
    const x=.485*k
    const points=[[x-.144,1.434],[x+.144,1.434],[x+.132,1.283],[x+.081,1.217],
      [x,1.182],[x-.086,1.222],[x-.125,1.284]].map(([u,v])=>[u,v+.329])
    f.box(x,1.642,.018,.463,.344,.094,ashlar)
    trace.plane(stone,.109,points)
    trace.bevel(web,points,.109,points,.057)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.144,y=spring+.18*Math.sqrt(1-(x/radius)**2)
    p.box(x,y/2,-.11,.032,y,.031,iron)
  }
  for(const y of [.066,.356,.646,.936,spring-.014])p.box(0,y,-.092,1.026,.041,.039,iron)
  p.box(.35,.52,-.073,.152,.153,.048,iron)
  p.box(0,1.831,-.132,2.073,.112,.511,ashlar)
  f.block(0,-.135,1.92,.378)
  f.part('grille',{kind:'door',x:0,y:crown/2,z:-.11,width:radius*2,height:crown,depth:.039})
  const rows=[.35,5.45,7.56].map((d,i)=>arc.map(([x,y])=>[x,y+(i>0?floor+drop+.75:0),-d]))
  patch(f,185)(soffit,rows)
}

// Hexagon across flats 3.36 m, offset shaft and six chamfered ribs
// after OXCAMO01 figs.2–3 and NHLE 1369493. Vault rise estimated.
// This underground space has no collision on the summit lawn.
function chamber(model,s){
  const cell=retain(placed(s,2.86,-10.04,0,floor),'vault')
  const draw=mouldings(cell),surface=patch(cell)
  const wall=1.68,side=2*wall/Math.sqrt(3),spring=1.79
  const arc=Array.from({length:8},(_,i)=>[side*Math.cos(i*pi/14),spring+1.17*Math.sin(i*pi/14)])
  const chamfer=[[.01,-.103],[.073,-.103],[.125,-.051],[.125,.051],[.073,.103],[.01,.103]]
  const vertex=(r,y,a,u=0)=>[r*Math.sin(a)+u*Math.cos(a),y,r*Math.cos(a)-u*Math.sin(a)]
  for(let i=0;i<6;i++){
    const a=i*pi/3-pi/2,left=a-pi/6,right=a+pi/6
    const f=model.elevation('cell-'+i,face(face(cell,0,0,a),0,wall,pi),{width:side,base:-.1,top:spring})
    f.cut=facade(f,side,spring,-.1,rubble,i?.331:.678)
    if(i===0){
      f.aperture({width:.674,base:0,top:1.65,part:'dogleg'})
      f.part('dogleg',{kind:'passage',x:0,y:.825,width:.674,height:1.65,depth:.678})
    }
    surface(web,arc.map(([r,y])=>[vertex(r,y,left),vertex(r,y,right)]))
    section(arc,chamfer,(...points)=>draw(stone,...points.map(([r,y,u])=>vertex(r,y,left,u))))
    cell.cyl(...vertex(side-.079,spring-.062,left),.19,.14,.154,ashlar,8)
    cell.cyl(...vertex(side-.079,spring-.202,left),.14,.076,.128,ashlar,8)
  }
  cell.cyl(0,2.834,0,.205,.151,.198,ashlar,12)
  // OXCAMO01 pl.7: compacted earth at the foot, stones at the well.
  // Leave the shaft open through the coping. The 2001 lights are absent.
  const circle=r=>Array.from({length:16},(_,i)=>[
    .208+r*Math.sin(i*pi/8),r*Math.cos(i*pi/8)])
  const ring=circle(.824)
  const base=stoneTrace((colour,...ps)=>draw(colour,...ps.map(([x,z,y])=>[x,y,z])))
  const outline=Array.from({length:6},(_,i)=>[side*Math.sin(i*pi/3),side*Math.cos(i*pi/3)])
  base.plane(soffit,0,outline,[ring])
  base.bevel(soffit,ring,0,ring,-2.57)
  cell.cyl(.208,-2.57,0,.843,.843,.047,'#2a2520',24)
  base.bevel(web,ring,0,ring,.376)
  base.bevel(web,circle(1.037),0,circle(1.037),.376)
  const inside=circle(.799),outside=circle(1.068)
  for(let i=0;i<16;i++){
    const j=(i+1)%16
    const lower=[inside[i],inside[j],outside[j],outside[i]]
    const upper=lower.map(([x,z],k)=>{
      const [u,v]=lower[k^1],[a,b]=lower[3-k]
      return [x+.025*(u-x)+.058*(a-x),z+.025*(v-z)+.058*(b-z)]
    })
    base.bevel(web,lower,.376,lower,.461)
    base.bevel(stone,lower,.461,upper,.483)
    base.plane(stone,.483,upper)
  }
}

export function wellChamber(){
  const base=site(0,0,a,b,-angle),s=placed(base,0,0,0,threshold-base.datum)
  const model=building(s,{id:'oxford-castle/fort/well',width:1.92,depth:12.3,base:floor,eaves:.65,wall:rubble,
    outline:[[-.96,0],[.96,0],[.96,-7.8],[4.89,-7.8],[4.89,-12.3],[-.96,-12.3]].map(p=>s.survey(...p)),
    period:'1907',source:'POX0582104. OXFCAM08 figs.2,8,10. OXCAMO01 figs.2-4. NHLE 1369493.',
    inferred:'Risers, shaft depth, crest level at entrance and grille date. Arms weathered.'})
  const f=model.elevation('entry',placed(s,0,-head,0,-drop),{base:0,top:1.887})
  entry(f)
  outer.masonry(s,0,-drop,{base:-1.61,wall:rubble,stone:ashlar})
  s.box(0,-drop-.144,-(count*going+head+.35)/2,1.02,.288,head+.35-count*going,ashlar)
  for(const k of sides){
    const x=.731*k
    // Stepped cheeks rise to meet the three shield stones.
    for(let i=0;i<3;i++){
      const top=.113+.096*i,z=-head*(i+.5)/3
      s.box(x,(top-1.61)/2,z,.458,top+1.61,head/3,rubble)
      s.box(x+k*.039,top+.035,z,.51,.096,head/3+.011,ashlar)
    }
    s.block(x,-head/2,.458,head)
    const length=(k>0?9.07:10.61)-head-.36
    s.box(x,(floor+.37)/2,-head-.36-length/2,.458,.37-floor,length,rubble)
  }
  inner.masonry(s,-drop,floor,{base:floor-.31,wall:rubble,stone:ashlar})
  s.box(0,floor-.112,-9.55,1.04,.224,2.12,rubble)
  s.box(0,floor+1.26,-10.711,1.07,2.74,.203,rubble)
  s.box(.841,floor-.093,-10.04,.678,.186,.674,ashlar)
  chamber(model,s)
}
