import * as T from 'three'
import {face,pi,sides,iron} from '../../architecture/range.js'
import {masonry,material} from '../../architecture/materials.js'
import {wallInfill} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {archPath,section} from '../../architecture/profiles.js'
import {traceryLayout,cuspedHead} from '../../architecture/gothic/tracery.js'
import {glassFaces,openingContour} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'

export const rubble='#bcaf96',ashlar='#cbbc9f',weather='#96866d',edge='#d6c9ae'
const quoin='#b8a78a',stoneSlates=material('slate','#766c5f'),ridge='#99866a'

// A roll with a narrow fillet on the outer arris, carried through
// the apex and returning into the wall on both sides.
export function order(f,x,y,r,rise,z,w,c,n=12){
  const draw=mouldings(f,460),stone=new T.Color(c)
  section(archPath(x,y,r,rise,true,n),
    [[-.5,-.61],[-.5,.14],[-.24,.46],[.12,.46],[.5,.13],[.5,-.61]].map(([a,b])=>[a*w,z+b*w]),
    (...points)=>draw(stone,...points))
}

export function archHead(f,r,half,spring,rise,top,depth){
  const path=archPath(0,spring,r,rise,true)
  const shape=new T.Shape()
  shape.moveTo(-half,top)
  shape.lineTo(-half,spring)
  for(const [x,y] of path)shape.lineTo(x,y)
  shape.lineTo(half,spring)
  shape.lineTo(half,top)
  shape.closePath()
  const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:ashlar}))
  mesh.position.z=-depth
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}

// One continuous cut through both the wall and its gable. The inside
// edge, outside label and the actual opening all use the same curve.
export const fabric=material('rubble',rubble)
const headRise=(width,height)=>width<.5?.29:Math.min(width*.476,height*.392)
export function churchWall(model,id,f,width,eaves,rise=0,base=-1.46,depth=.52){
  const outline=[[-width/2,base],[-width/2,eaves]]
  if(rise)outline.push([0,eaves+rise])
  outline.push([width/2,eaves],[width/2,base])
  const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
  f.beforeBatch(()=>{
    const {vertices,pose}=wallInfill(f,fabric)
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
    g.translate(0,0,-depth).applyMatrix4(pose)
    vertices.push(...g.attributes.position.array)
  })
  const wall=model.elevation(id,f,{width,base,top:eaves+rise,wall:fabric})
  wall.pierce=points=>shape.holes.push(new T.Path(points.map(([x,y])=>new T.Vector2(x,y))))
  wall.cut=(x,y,width,height)=>{
    const rise=headRise(width,height)
    wall.pierce(openingContour({width,x,sill:y-height/2,head:y+height/2,rise,pointed:true}))
    return -.11
  }
  wall.repeat=model.repeat
  wall.depth=depth
  return wall
}

// POX0115995, POX0115996 and Packer POX0194838. The narrow upper
// lights straddle the springing of the lower ones. Eight full panels
// and two remnant slips over the five tall lights at the ends.
// The tower has a foiled eye instead of the vertical bars.
function pattern(width,height,rise,n,bells){
  const jamb=n===1?.062:.099,r=width/2-jamb,spring=height-rise
  if(bells||n===1){
    const lower={lights:[{rise:.346,cusps:5},{rise:.346,cusps:5}],head:spring-.065,rail:.062}
    const upper={roundel:{radius:.262,y:spring+.376,foils:4,phase:pi/4}}
    const design=bells?{tiers:[lower,upper]}:{rise:rise-jamb,cusps:3}
    return traceryLayout({width,height,rise,design,jamb}).holes
  }
  // Each lower light throws two upper panels into the enclosing
  // pointed head. At either jamb only a thin triangular slip remains.
  const bar=n===5?.127:.113,span=(2*r+bar)/n,half=(span-bar)/2
  const head=archPath(0,spring,r,rise-jamb,true,18)
  const at=(curve,x)=>{
    const i=curve.findIndex(([a])=>a>=x)
    if(i===0)return curve[0][1]
    if(i<0)return curve.at(-1)[1]
    const [a,b]=curve[i-1],[u,v]=curve[i]
    return b+(v-b)*(x-a)/(u-a)
  }
  const crop=(curve,a,b)=>[[a,at(curve,a)],...curve.filter(([u])=>a+.004<u&&u<b-.004),[b,at(curve,b)]]
  const holes=[]
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*span,y=spring-.488*span
    holes.push({mouth:[[x-half,jamb],...cuspedHead(x,y,half,.429*span,5),[x+half,jamb]],maxBevel:.017})
    const cap=archPath(x,y,half+.037,.429*span+.085,true,9)
    for(const k of sides){
      const a=x+(k<0?-half:.034),b=x+(k<0?-.034:half)
      holes.push({mouth:[...crop(head,a,b),...crop(cap,a,b).reverse()],maxBevel:.004})
    }
  }
  return holes
}

export function window(f,id,x,sill,width,height,n,bells=false){
  const rise=headRise(width,height)
  const spring=height-rise
  const spec={id,x,y:sill+height/2,width,height,kind:'tracery',lights:n,rise,bars:0,pattern:bells?'foiled-eye':'panel'}
  f.opening(spec,()=>{
    if(bells)for(const k of sides)for(let j=0;j<7;j++)
      f.box(x+k*.421,sill+.196+j*.208,-.212,.72,.149,.152,'#554634',0,0,.52)
    if(!bells&&n>1)for(let y=.62;y<spring-.19;y+=.61){
      for(const z of [-.136,-.272])f.box(x,sill+y,z,width-.13,.024,.024,iron)
    }
    f.box(x,sill-.069,.02,width+.327,.134,.217,ashlar,0,0,.116)
    f.repeat(f,x,sill,0,[width,height,n,bells,f.depth],panel=>{
      const design=pattern(width,height,rise,n,bells)
      const draw=mouldings(panel,1300),stone=stoneTrace(draw)
      const colour=new T.Color(ashlar),pale=new T.Color(edge),shade=new T.Color(weather)
      const outer=openingContour({width,sill:0,head:height,rise,pointed:true})
      const holes=design.map(h=>h.mouth)
      const inner=holes.map((h,i)=>insetContour(h,Math.min(.019,design[i].maxBevel)))
      const front=-.11,back=-.294
      stone.plane(colour,front,outer,holes)
      stone.plane(pale,back,outer,holes)
      const glass=!bells&&stoneTrace(glassFaces(panel,1310))
      const bed=-.195
      for(const [i,hole] of holes.entries()){
        const neck=inner[i]
        stone.bevel(pale,hole,front,neck,front-.037)
        stone.bevel(shade,neck,front-.037,neck,back+.035)
        stone.bevel(colour,neck,back+.035,hole,back)
        if(!bells){
          glass.plane(new T.Color('#485153'),bed+.003,neck)
          glass.plane(new T.Color('#d0d2bf'),bed-.003,neck)
          // POX0115996. Keep the fine leads distinct close to the glass.
          // Across the crossing only the heavier saddle bars resolve.
          for(const z of [bed+.006,bed-.006])diamondQuarries(panel,neck,{z,pitch:.217,gauge:.012,range:11})
        }
      }
      const bead=[[0,-.117],[-.027,-.059],[.004,-.019],[.022,.007],[.058,.007],[.077,-.016],[.157,-.016]]
      section(outer,bead,(...q)=>draw(colour,...q))
      section(outer,[[0,back],[0,-f.depth+.055],[.035,-f.depth-.012],[.099,-f.depth-.012],[.133,-f.depth+.014]],
        (...q)=>draw(pale,...q))
      if(n>1)order(panel,0,spring,width/2+.113,rise+.125,.021,.094,ashlar)
    })
  })
}

export function buttress(f,x,h){
  for(const [base,top,d] of [[-1.4,1.02,.87],[1.02,h*.67,.723],[h*.67,h,.53]]){
    masonry(f,x,(top+base)/2,d/2,.74,top-base,d,rubble)
    f.box(x,top+.04,d/2,.803,.193,d+.089,quoin,0,0,.31)
  }
  f.obstacle(x,.43,.75,.86)
}

// Local x runs down the arm of the cross, away from the tower.
// The end gable rises through the roof at the verge. Graduated
// stone courses become narrower towards the ridge.
export function roof(f,len,w,eaves,rise,bays,porch=false){
  const slope=Math.atan2(2*rise,w),run=Math.hypot(w/2,rise)
  const g=face(f,len,0,pi/2)
  if(porch)g.gable(0,eaves,-.198,.429,rise,w,rubble,pi/2)
  for(const k of sides){
    f.box(len/2,eaves+rise/2,k*w/4,len+.12,.157,run+.24,stoneSlates,0,0,k*slope)
    f.box(len/2,eaves+rise/2-.166,k*w/4,len,.132,run,porch?'#6e5941':'#cec4ad',0,0,k*slope)
    const n=porch?10:24
    // Lay the lower edge of each course over the next one. At the
    // far wall of the yard keep only the unbroken stone slope below.
    const draw=mouldings(f,8)
    const grey=new T.Color(stoneSlates.tint),light=new T.Color('#796f62'),lip=new T.Color('#655e53')
    const at=(x,t,h)=>[x,eaves+rise*(1-t)+h,k*w*t/2]
    for(let i=0;i<n;i++){
      const a=(i/n)**1.23,b=((i+1)/n)**1.23
      const left=at(0,b,.169),right=at(len,b,.169)
      draw(i%4?grey:light,at(0,a,.135),at(len,a,.135),right,left)
      draw(lip,left,right,at(len,b,.135),at(0,b,.135))
    }
    g.beam(0,eaves+rise+.146,.01,k*(w/2+.066),eaves+.023,.01,.206,ashlar)
    f.box(len/2,eaves-.045,k*(w/2+.089),len+.16,.103,.176,weather)
    f.box(len/2,eaves-.146,k*(w/2-.455),len,.192,.176,'#655039')
    // Braced collars within the nave, choir, transepts and porch.
    for(let j=0;j<bays;j++){
      const x=(j+.22)*len/bays
      f.beam(x,eaves-.38,k*(w/2-.41),x,eaves+rise-.34,0,.137,'#614732')
      f.beam(x,eaves-.63,k*(w/2-.51),x,eaves+rise*.478,k*w*.155,.123,'#614732')
      if(k>0)f.box(x,eaves+rise*.478,0,.14,.138,w*.458,'#604732')
    }
  }
  f.box(len/2,eaves+rise+.08,0,len+.225,.183,.237,ridge)
  f.box(len/2,eaves+rise-.337,0,len,.19,.193,'#543f30')
}
