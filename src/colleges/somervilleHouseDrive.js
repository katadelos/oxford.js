import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {stoneBalustrade} from '../architecture/balustrade.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {bands,chamber,shapedGable,string,dentils,foot,red} from './somervilleHouseBrick.js'

const dress=material('ashlar','#dfccac'),dark=material('weatheredAshlar','#c2af8f')
const iron=material('iron','#46413a'),bath=reliefColour(dress)
const lane=material('brick','#ba926c')

// The east front was advanced by Lane (OXSCW17 §1.3.18, NHLE 1046619).
// Somerville Library 1918-06-1.jpg looks along the drive, the cottages
// running in on the right. One broad ground window, a narrower pair,
// an arch under a balustrade, then a higher two-axis Dutch gable.
// Assume those permanent features are pre-hospital. The setback at the
// stair and the depth under the gallery are choices on the north OS plan.
export function driveFront(f){
  chamber(f,'lower-0',-3.54,1.94,1.65,2.16)
  chamber(f,'upper-0',-3.54,5.85,1.34,2.06)
  for(const [i,x] of [-1.03,.28].entries())chamber(f,'lower-'+(i+1),x,1.94,1.032,2.04)
  chamber(f,'upper-1',-.38,5.85,1.37,2.06)
  const x=2.6,reach=1.8,top=3.521,a=1.485
  const g=face(f,x,reach)
  f.part('drive-arch',{kind:'porch',x,y:top/2,width:2*a,height:top,projection:reach})
  f.door({id:'drive-door',x,width:1.246,sill:.117,height:2.17,fanlight:'round',
    fanHeight:.53,paint:'#55392a',trim:'#d6bf98'})
  f.opening({id:'upper-2',x,y:5.924,width:1.59,height:2.388,kind:'fan',
    lights:3,rows:4,rise:.66,trim:'#ead8b4'})
  for(const k of sides)chamber(f,'stair-'+k,x+k*1.32,5.469,.662,1.43)
  const spring=2.159,half=1.015
  const {intrados}=jointedArch(face(g,0,.081),{spring,width:half*2,rise:.852,base:-.192,
    depth:.299,band:.265,key:true,count:13,rows:7,arris:.006,joint:.009,tolerance:.0008})
  const section=[...intrados.map(([u,y])=>[u,y+.004]),[a,spring],[a,top],[-a,top],[-a,spring]]
  loft(g,reliefColour(dark),[-reach,0].map(z=>section.map(([u,y])=>[u,y,z])),{caps:true,smooth:false})
  sweep(g,bath,intrados.map(q=>[...q,.073]),[[0,0],[.006,.012],[.005,.023],[0,.029],
    [-.013,.031],[-.022,.026],[-.031,.014],[-.031,0]],{closed:true,caps:true,up:[0,0,1]})
  for(const k of sides){
    const u=k*(a+half)/2
    g.box(u,(spring-.46)/2,-reach/2,a-half,spring+.46,reach,dark)
    g.obstacle(u,-reach/2,a-half,reach)
    g.box(u,.126,-reach/2,a-half+.078,.439,reach+.146,dress)
    g.box(u,spring-.086,-reach/2,a-half+.098,.118,reach+.164,dress)
    // Two continuous ribs at the impost run beyond the cut stones.
    for(const y of [spring-.147,spring-.036])g.box(u,y,-reach/2,a-half+.126,.027,reach+.189,dress)
  }
  f.box(x,-.095,reach/2,2*half,.424,reach+.192,dark)
  // The lighter left bay borrows the south jamb. Its guard closes
  // the paired windows only.
  f.box(-.439,3.408,reach/2,3.106,.226,reach,dark)
  f.box(-1.842,1.49,1.632,.31,3.61,.336,dark)
  f.obstacle(-1.842,1.632,.31,.336)
  for(const y of [.199,3.182])f.box(-1.842,y,1.632,.42,.226,.443,dress)
  for(const y of [.115,.985,1.218])f.box(-.39,y,1.649,2.62,.034,.039,iron)
  for(let i=0;i<19;i++){
    const u=-1.623+i*.137
    f.box(u,.663,1.649,.018,1.254,.018,iron)
    f.cyl(u,1.313,1.649,.004,.024,.07,iron,6)
  }
  f.obstacle(-.39,1.649,2.62,.079)
  const edge=[[-1.992,top,0],[-1.992,top,reach],[x+a,top,reach],[x+a,top,0]]
  course(f,bath,edge,[[-.017,-.172],[.026,-.172],[.029,-.146],[.045,-.127],[.076,-.122],
    [.076,-.068],[.107,-.068],[.112,-.06],[.12,-.06],[.127,-.068],[.146,-.068],
    [.146,-.009],[.069,.019],[0,.019]])
  const bed={bed:()=>top+.088,stone:dark,cap:dress,spacing:.286,pierWidth:.346,collision:false}
  const stations=[-1.842,1.326,3.911]
  stoneBalustrade(f,{...bed,stations,z:1.62})
  for(const k of sides)stoneBalustrade(face(f,k<0?stations[0]:stations[2],.892,k*pi/2),
    {...bed,stations:[-.725,.725],z:0})
}

// North-eastern stair range. Three rows of two, a shutter at the neck
// and a downpipe against the far quoin are legible in 1918-06-1. The
// rear yard and half-landing are unphotographed in these views.
export function link(villa,record){
  const w=6.32*Math.cos(villa.yaw)+11.4*Math.sin(villa.yaw)+3.21
  const s=face(villa,(w-villa.w)/2,-9.68)
  s.w=w
  const eaves=10.59,depth=7.06,rise=2.398
  const {front,rear,ends}=streetRange({id:'somerville/walton-link',...record,
    inferred:'North gable and east entrance from 1918. Rear stair, service lights and roof pitches estimated.',
    depth,wall:lane,eaves,eavesTrim:false,gableEnds:[-1,1],endIds:{1:'right','-1':'left'},
    roof:{rise,cover:'#50535b'}},s,()=>{
      roofPlanes(s,{wings:[{width:w-.18,x:-.09,z:-depth/2,y:eaves,depth,rise}],
        colour:'#50535b',thickness:.108})
    })
  const right=ends[1]
  for(const x of [-5.01,-2.48,0,2.48,5.01]){
    chamber(rear,'upper-'+x,x,7.32,1.08,1.66)
    if(x===0){
      rear.door({id:'yard',width:1.08,height:2.19,sill:.13,paint:'#4f4437'})
      rear.box(0,-.084,.212,1.42,.424,.47,dark)
      chamber(rear,'landing',0,3.94,1.08,1.94)
    }else chamber(rear,'lower-'+x,x,2.16,1.12,1.93)
  }
  for(const x of [-1.62,1.62]){
    chamber(right,'service-'+x+'-2.16',x,1.94,1.06,1.89)
    chamber(right,'service-'+x+'-6.63',x,5.45,1.06,1.89)
    chamber(right,'attic-'+x,x,8.971,1.06,1.87)
  }
  bands(right,undefined,[0,1])
  // The stair interrupts the courses across the yard. Turn their
  // first stretch back to the north pipe, then resume below the sill.
  for(const y of [.39,3.56,7.21]){
    rear.moulding({y,profile:y===.39?foot:string,colour:red,mitres:[1,0],to:-w/2+.733})
    if(y!==.39)dentils(rear,y,-w/2,-w/2+.733)
  }
  rear.moulding({y:5.522,colour:lane,
    profile:[[0,-.086],[.053,-.086],[.053,.037],[.073,.037],[.073,.074],[0,.089]]})
  // A shaped parapet stands forward of the roof gable. The louvred
  // opening sits in the narrow neck, with the blades tilted outwards.
  const vent={width:.44,height:.649,y:11.369}
  shapedGable(face(right,0,.043),{half:depth/2,y:eaves,rise:3.04,neck:1.46,spring:1.704,colour:lane,vent})
  right.opening({id:'vent',kind:'fixed',x:0,...vent,lights:1,rows:1},()=>{
    right.box(0,11.369,-.124,.44,.649,.053,iron)
    for(let i=0;i<9;i++)right.box(0,11.09+i*.069,.048,.433,.021,.138,iron,0,0,.774)
    for(const k of sides)right.box(k*.237,11.369,.134,.046,.717,.134,dress)
    for(const k of sides)right.box(0,11.369+k*.348,.142,.548,.054,.161,dress)
  })
  const corner=depth/2-.184
  fallPipe(right,corner,eaves,groundLevel(right,corner),.182,.17)
  right.box(corner,eaves-.067,.128,.191,.164,.255,iron)
  right.box(corner,eaves+.019,.128,.209,.038,.272,iron)
  for(const f of [front,rear])f.moulding({y:eaves,colour:lane,
    profile:[[0,-.18],[.045,-.18],[.045,-.142],[.087,-.142],[.087,-.065],
      [.148,-.065],[.148,-.052],[.164,-.052],[.164,-.033],[0,.001]]})
  eavesGutter(rear,w,eaves-.07,.202)
  const x=w/2-.39
  fallPipe(rear,x,eaves-.07,groundLevel(rear,x),.202,.126)
}
