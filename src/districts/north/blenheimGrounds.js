import {blenheimFringeRoads} from '../../survey/blenheimFringe.js'
import {site} from '../../core/site.js'
import {estatePlanting} from './blenheimWoods.js'
import {farmWays,parkGrass} from './blenheimPastures.js'
import {eastPark} from './blenheimEast.js'
import {outerNorth,outerNorthRides} from './blenheimOuterNorth.js'
import {outerEast} from './blenheimOuterEast.js'
import {outerWest} from './blenheimOuterWest.js'
import {northPark} from './blenheimNorth.js'
import {westPark} from './blenheimWest.js'
import {pleasureGrounds} from './blenheimPleasure.js'
import {path,parcel,oval,lawn,gravel} from '../../landscape/cover.js'
import {wall,face,pi,trim,iron,pediment,run,shell,door,sash,stack,pitch} from '../../architecture/range.js'

// OS 25 inch SP 447 156. Before the interwar changes to the gardens.
// NHLE 1203432. Brick enclosure with stone coping, curved bastions,
// bell on the north and Chambers' pedimented western gateway. Profile
// of the niches, glasshouse framing and planting within beds inferred.
const brick='#98583e'
function garden(planting){
  const {stand}=planting
  const p=(x,z)=>[-6230+x-.044*z,-9130+z+.044*x]
  farmWays(planting,p)
  function boundary(x,z,X,Z){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/10)
    const at=i=>p(x+(X-x)*i/n,z+(Z-z)*i/n)
    for(let i=0;i<n;i++)wall(...at(i),...at(i+1),4.5,brick)
  }
  function gate(x,z,t,west=false){
    const f=site(0,0,...p(x,z),.044+t)
    for(const k of [-1,1]){
      f.box(k*2.47,1.92,0,.97,5.98,1,west?trim:brick)
      f.obstacle(k*2.47,0,1,1)
      for(const y of [.31,4.44,4.91])f.box(k*2.47,y,0,1.27,.24,1.29,trim)
      const leaf=face(f,k*1.99,-.95,pi/2)
      for(let j=-5;j<=5;j++)leaf.box(j*.17,1.25,0,.033,2.53,.045,iron)
      for(const y of [.25,1.98,2.28])leaf.box(0,y,0,1.91,.08,.07,iron)
      if(west)f.cyl(k*2.47,2.43,.62,.33,.41,4.28,trim,12)
    }
    if(west){
      f.box(0,4.7,0,6.09,.78,1.8,trim)
      pediment(face(f,0,.72),0,5.08,6.41,1.17)
    }else if(z<0){
      f.box(0,4.74,0,4.35,.53,.88,trim)
      for(const k of [-1,1])f.box(k*.68,5.9,0,.34,2,.69,trim)
      f.cyl(0,5.86,0,.18,.47,.79,'#65553a',12)
      pitch(f,0,6.87,0,1.95,1.31,.73,trim,trim)
    }
  }
  parcel([p(-160,-41),p(160,-41),p(160,41),p(-160,41)],lawn)
  for(const k of [-1,1]){
    const z=41*k
    for(const [l,r] of [[-160,-85],[-55,-2],[2,55],[85,160]])boundary(l,z,r,z)
    for(const x of [-70,70]){
      const at=i=>[x-15*Math.cos(i*pi/12),z+k*13*Math.sin(i*pi/12)]
      for(let i=0;i<12;i++)boundary(...at(i),...at(i+1))
    }
    boundary(k*160,-41,k*160,-2)
    boundary(k*160,2,k*160,41)
    gate(k*160,0,k===1?pi/2:-pi/2,k<0)
    gate(0,z,k===1?0:pi)
    // Leave a passage behind the two banks of lights inside the
    // north wall. The short return to the gate is inferred.
    if(k<0)path([p(-154,-35),p(-25,-35),p(-22,-38.4),p(33,-38.4),p(36,-35),p(154,-35)],2)
    else path([p(-154,35),p(154,35)],2)
    path([p(k*154,-35),p(k*154,35)],2)
  }
  path([p(-166,0),p(177,0)],3)
  for(const x of [-70,0,70]){
    if(x===0)path([p(0,-40),p(0,-38.4),p(8.75,-38.4),p(8.75,-22),p(0,-19),p(0,40)],2)
    else path([p(x,-40),p(x,40)],2.6)
    const r=x===0?13:8
    oval(...p(x,0),r,r,0,gravel)
    oval(...p(x,0),r-2.5,r-2.5,0,{...lawn,priority:21})
    for(const k of [-1,1])for(const h of [-1,1]){
      const u=x+k*19
      for(let i=0;i<4;i++){
        const v=(12+i*5)*h
        path([p(u,v),p(u+k*14,v)],3.3,{colour:i%2?'#75613f':'#607337',height:.31,priority:5})
      }
    }
  }
  // Narrow paths along the training walls and transverse beds in
  // the outer compartments. Supports, crops and spacing inferred.
  for(const k of [-1,1]){
    for(let j=0;j<6;j++){
      const x=k*(89+10*j)
      for(const h of [-1,1]){
        path([p(x,h*6),p(x,h*30)],7,{colour:j%2?'#776644':'#616f36',height:.25,priority:5})
        const bed=site(0,0,...p(x,h*18),.044)
        for(let i=-2;i<=2;i++)bed.box(i*1.29,.08,0,.85,.33,23.6,j%2?'#666e38':'#565f2a')
      }
    }
    for(let j=-12;j<=12;j++){
      const x=j*12
      if(!j||Math.abs(j)===6)continue
      const f=site(0,0,...p(x,39*k),.044)
      for(const u of [-4,0,4])f.box(u,1.01,0,.113,2.73,.113,'#645039')
      for(const y of [.6,1.25,1.9])f.box(0,y,0,10.2,.063,.074,'#675543')
    }
    for(let j=-12;j<=12;j++){
      if(Math.abs(j)%6===0)continue
      const f=site(0,0,...p(j*11.7,k*4.6),.044)
      f.cyl(0,.67,0,.065,.106,1.83,'#635136',6)
      f.ball(0,1.85,0,1.01,1.23,1.04,j%2?'#485e27':'#536a32')
    }
  }
  // Ranges of lights north of the wall. Long houses run downhill.
  for(const [x,z,n,w,d,t] of [[-80,-70,3,15,5,0],[-37,-65,4,18,5,0],
    [12,-74,4,42,6,pi/2],[-6,-27,2,27,4,0],[20,-27,2,20,4,0],[-80,-102,1,23,5,0],[-43,-102,1,25,6,0]]){
    for(let j=0;j<n;j++){
      const f=site(0,0,...p(x-Math.sin(t)*j*(d+3),z-Math.cos(t)*j*(d+3)),.044+t)
      f.block(0,0,w,d)
      f.box(0,-.29,0,w,1.98,d,brick)
      f.box(0,1.44,0,w,1.49,d,'#779288')
      pitch(f,0,2.19,0,w,d,1.55,'#91a6a0','#839c99')
      for(let i=-w/2;i<=w/2;i+=1.55)for(const k of [-1,1]){
        f.box(i,1.46,k*d/2,.095,1.67,.11,trim)
        f.beam(i,2.27,k*d/2,i,3.87,0,.106,trim)
      }
    }
  }
  const house=run(-6213,-9248,-6203,-9247)
  shell(house,10,5.51,2.72)
  door(house,0,1.06,2.22)
  for(const x of [-3.24,0,3.24]){
    if(x)sash(house,x,1.67,1.27,1.64)
    sash(house,x,4.32,1.19,1.48)
    if(x)stack(house,x,7.96,-5,2)
  }
  for(let i=0;i<8;i++)for(let j=0;j<3;j++)stand(...p(12+i*15,53+j*11),5+(i+j)%3,false,4,true,'orchard')
}

export function blenheimGrounds(g){
  const planting=estatePlanting(g)
  // Country lanes retain their surveyed width through the woodland.
  for(const [line,width] of blenheimFringeRoads)path(line,width)
  garden(planting)
  const p=(x,z)=>[-6891+.844*x+.537*z,-9577.5-.537*x+.844*z]
  parcel([p(-53,49),p(53,49),p(53,163),p(-53,163)],lawn)
  for(const k of [-1,1])planting.walk([p(k*51,49),p(k*51,163),p(0,163)],2.7)
  planting.walk([p(-51,59),p(51,59)],3.1)
  outerNorthRides(planting.walk)
  northPark(planting)
  outerNorth(planting)
  outerWest(planting)
  westPark(planting)
  pleasureGrounds(planting)
  eastPark(planting)
  outerEast(planting)
  parkGrass(planting)
  planting.finish()
}
