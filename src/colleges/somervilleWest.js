import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,pi,sides,gradedSill} from '../architecture/range.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {facingDepth} from '../core/facade.js'

// Somerville College Library, Through the decades, 1879–1912 plate 2.
// The photograph gives three return gables, not the extended run in
// the proposal. Below the three oriels read 2 | door + 3 | 3 lights.
// POX0150653 (c.1895) confirms the high transom and sloping stone cill.
const wall=material('brick','#a2624d'),dress=material('ashlar','#d4bd96')
const cover='#60595a',paint='#e2d2b7',base=-1.1,eaves=10.21,offset=1.4,depth=9.5-offset
const diningWidth=Math.hypot(6.89,5.33)

function lights(f,id,x,y,width,height,n=3,rise=0){
  f.opening({id,x,y,width,height,lights:n,kind:rise?'segmental':'square',rise,
    trim:dress,rows:4,sill:dress,bars:1})
}

function entry(f,x,width=1.08){
  const sill=gradedSill(f,x,width+.08)
  f.door({id:'door',x,width,height:2.26,sill,fanlight:'square',fanHeight:.47,trim:dress})
  f.box(x,sill-.075,.2,width+.34,.15,.53,dress)
}

// Carry the same canted plan down the hollowed stone apron. The upper
// sash sits tight under its own low, three-sided slate hood.
function oriel(f,x,scale=1){
  f.bay({id:'oriel',x,y:5.34,width:2.72*scale,frontWidth:1.66*scale,projection:.66,
    lights:2,columns:3,returnColumns:2,rows:6,height:1.94,base:4.19,top:6.448,
    trim:paint,surround:dress,
    support:{strips:[[[3.82,.04],[3.89,.38],[3.98,.69],[4.04,.84],[4.13,.94]],
      [[4.13,1.03],[4.19,1.03],[4.19,1]]]},
    roof:{y:6.52,out:.083,ridge:[[-.48,7.19,0],[.48,7.19,0]],colour:cover,lining:'#453c37',
      hip:{width:.045,material:{ornament:'#777273'}}}})
}

function peak(f,width,rise){
  f.gable(0,eaves,-.125,.25,rise,width,wall,pi/2)
  // A pair of little kneelers interrupts each rake.
  for(const k of sides){
    f.beam(k*width/2,eaves,.024,0,eaves+rise+.09,.024,.153,dress)
    f.box(k*(width/2-.082),eaves,.04,.224,.29,.32,dress)
    const u=k*width*.39
    f.box(u,eaves+.22*rise+.04,.061,.22,.17,.33,dress)
  }
  f.box(0,eaves+rise+.04,.037,.23,.27,.29,dress)
  const finial={ornament:dress.tint}
  f.cyl(0,eaves+rise+.31,0,.027,.104,.51,finial,8)
  f.cyl(0,eaves+rise+.5,0,.066,.066,.06,finial,8)
}

export const westGarden=[-101,-428,-69.17,-453.17]

export function somervilleWest(){
  // North plate, projected ends on the garden line. The void at the
  // south-west rear belongs to the Walton Street gate and lodge.
  const line=run(...westGarden),width=line.w,a=width/2
  const s=face(line,0,-offset)
  const model=building(s,{id:'somerville/west',period:1900,width,base,eaves,depth,wall,
    joins:[{to:'somerville/west-dining',straight:true}],
    source:'Somerville College through the decades, 1879–1912 plate 2. POX0150653.',
    inferred:'Garden rhythm from proposal, rear lights and chimney spacing estimated.'})
  s.box(0,(base+eaves)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,wall)
  s.block(0,-depth/2,width,depth)
  const wings=[{y:eaves,z:-depth/2,width,depth,hip:[2.48,2.91],rise:3.89}]
  // The proposal sets three small gables and four stretches of eaves
  // between two wider ends. The built photograph confirms the right
  // end's canted ground bay. Leave the other end paired as drawn.
  const left=7,right=7.6,bay=(width-left-right)/7
  for(let i=-4;i<=4;i++){
    const end=Math.abs(i)===4,gable=i%2===0
    const w=end?(i<0?left:right):bay,z=end?offset:gable?.34:0
    const x=end?Math.sign(i)*(a-w/2):i*bay+(left-right)/2
    const f=model.elevation('garden-'+(i+4),face(s,x,z),{width:w,skin:true})
    if(gable){
      f.box(0,(eaves+base)/2,-z/2-facingDepth,w,eaves-base,z,wall)
      f.block(0,-z/2,w,z)
      const rise=end?3.04:2.36
      peak(f,w,rise)
      wings.push({x,y:eaves,z:z-2.48,width:4.96,depth:w,rise,yaw:pi/2,hip:[end?1.84:0,0]})
      for(const k of sides){
        f.box(k*(w/2-.06),eaves/2,.029,.12,eaves,.062,'#884b3e')
        for(const y of [.38,3.37,7.4])f.box(k*w/2,y,-z/2,.14,.124,z,{ornament:dress.tint})
      }
    }else{
      f.box(0,eaves-.11,.03,w,.17,.28,'#5d4637')
      f.cyl(-w/2+.22,eaves/2,.118,.062,.062,eaves,'#4b4641',8)
    }
    if(i===4){
      f.bay({id:'corner',x:0,y:1.94,width:4.53,projection:1.03,frontWidth:2.84,
        lights:3,joinery:'square',height:2.79,base,top:3.56,courses:[3.56],surround:dress,
        plinth:wall.tint,trim:dress})
      f.block(0,.515,3.63,1.03)
    }else if(i===-4){
      for(const k of sides)lights(f,'ground-'+k,k*1.15,1.93,1.55,2.28,2,.14)
    }else if(i===0)entry(f,0)
    else lights(f,'ground',0,1.93,1.68,2.28,2,.16)
    if(gable&&!end)oriel(f,0)
    else lights(f,'first',0,5.36,end?3.04:2.28,2.45)
    lights(f,'upper',0,8.71,end?3.04:2.28,2.02,3,gable&&!end?.19:0)
    bands(f)
  }

  const side=face(s,a,-depth/2,pi/2)
  const step=depth/3
  for(const i of [0,1,2]){
    const u=-depth/2+step*(i+.5)
    const f=model.elevation(i===2?'front':'return-'+i,face(side,u,0),{width:step,skin:true})
    peak(f,step,2.07)
    wings.push({x:a-2.16,z:-depth/2-u,y:eaves,width:4.32,depth:step,rise:2.07,hip:[1.87,0]})
    if(i===1)entry(f,-.77,.84)
    lights(f,'ground',i===1?.56:0,1.93,i===1?1.32:1.83,2.29,i===0?2:3)
    oriel(f,0,.81)
    lights(f,'upper',0,8.71,1.87,1.99,3,.18)
    bands(f)
  }
  const end=model.elevation('west',face(s,-a,-depth/2,-pi/2),{width:depth,skin:true})
  const rear=model.elevation('yard',face(s,-diningWidth/2,-depth,pi),{width:width-diningWidth,skin:true})
  s.box(a-diningWidth/2,(eaves+base)/2,-depth+facingDepth/2,diningWidth,eaves-base,facingDepth,wall)
  // Carry the swept eave across the full flank including the cheek
  // of the projecting garden gable. Both hips drain to this line.
  end.box(offset/2,eaves-.115,.039,depth+offset,.18,.26,'#54483d')
  end.box(offset/2,eaves-.264,.036,depth+offset,.115,.19,dress)
  end.cyl(-depth/2+.14,eaves/2,.114,.065,.065,eaves,'#463e36',8)
  bands(end,[1,0])
  bands(rear,[0,1])
  for(const [j,y] of [1.93,5.36,8.71].entries()){
    for(const [i,x] of [-2.63,0,2.63].entries())lights(end,'room-'+i+'-'+j,x,y,1.62,2,2)
    // Beyond the gate's bearing, keep the scullery wall blank up
    // to the eaves of the projection (15.60–20.80 from the west).
    for(const [i,u] of [7.36,11.06,14.21,18.12,22.37,26.11,29.88].entries()){
      if(i===3&&j===0)continue
      const landing=i===5
      const x=rear.w/2-u
      if(landing&&!j)entry(rear,x)
      else lights(rear,(landing?'landing-':'yard-')+i+'-'+j,x,landing?y-.7:y,1.62,2,2)
    }
  }
  const openings=[-15.32,-8.07,0,8.07,13.44].map(x=>roofStack(s,{
    x,z:-depth/2,yaw:pi/2,base:12.47,shoulder:13.37,sill:14.21,top:15.72,
    flues:4,width:1.62,depth:.76,colour:new Color(wall.tint)}))
  // The conspicuous four-pot breast belongs to the blank pier
  // between the canted bay and the first oriel, away from the ridge.
  const chimney=face(s,a,.7,pi/2)
  chimney.box(0,4.93,.048,1.66,10.56,.148,wall)
  chimney.block(0,.062,1.66,.124)
  for(const y of [.38,3.37,7.4])chimney.box(0,y,.143,1.69,.122,.12,dress)
  openings.push(roofStack(s,{x:a-.27,z:.7,yaw:pi/2,base:9.91,shoulder:11.18,
    sill:13.88,top:15.67,width:1.59,depth:.78,flues:4,colour:new Color(wall.tint)}))
  roofPlanes(s,{wings,openings,colour:cover,thickness:.11})
  dining(face(s,a,-depth-3.8,pi/2))
  gymnasium(face(s,a,-depth-7.6))
}

const drip=[[0,-.063],[.072,-.063],[.083,-.034],[.083,.024],[0,.063]]
function bands(f,mitres=[0,0]){
  for(const y of [.38,3.37,7.4])f.moulding({y,mitres,profile:drip,colour:dress})
}

// The dining-room photograph shows a long roof light over TWO curving
// heads, then one steep gable and a low pentice. Its wall must continue
// behind the third oriel. The OS north plate includes later work here.
// Retain the short survey run for the room breadth, infer the length.
function dining(s){
  const w=7.6,d=diningWidth,h=5.74
  const brick=material('brick','#ae7053')
  const model=building(s,{id:'somerville/west-dining',width:w,depth:d,wall:brick,eaves:h,base,
    period:1900,source:'Somerville College through the decades, 1879–1912 plate 2.',
    joins:[{to:'somerville/gymnasium'}],
    inferred:'Length, kitchen return and rear lighting.'})
  s.box(0,(base+h)/2,-d/2,w,h-base,d-2*facingDepth,brick)
  s.block(0,-d/2,w,d)
  const f=model.elevation('front',s,{skin:true})
  const rear=model.elevation('yard',face(s,0,-d,pi),{skin:true})
  for(const y of [.46,2.02,5.48])f.moulding({y,profile:drip,colour:dress})
  for(const [i,x] of [-2.6,-.25].entries()){
    lights(f,'table-'+i,x,3.82,1.78,3.27,3,.24)
    const g=face(f,x,0)
    const half=[[1.69,0],[1.69,.24],[1.4,.28],[1.2,.38],[1.07,.59],
      [.98,.87],[.86,1.09],[.63,1.26],[.32,1.36],[0,1.39]]
    const curve=[...half.slice(0,-1).map(([u,v])=>[-u,v]),...half.slice().reverse()]
    const trace=z=>curve.map(([u,v])=>[u*.66,h+v,z])
    loft(g,new Color(brick.tint),[trace(-.29),trace(0)],{caps:true,smooth:false})
    sweep(g,new Color(dress.tint),trace(-.14),[[-.081,-.2],[-.081,.2],[.04,.2],[.09,.14],[.09,-.2]],
      {up:[0,0,1],closed:true,caps:true})
    for(const k of sides)g.box(k*1.054,h/2,.062,.14,h,.25,brick)
  }
  lights(rear,'yard',0,4.95,1.82,1.14)
  const x=2.375
  lights(f,'high-room',x,4.27,1.96,2.6,3,.19)
  const g=face(f,x,0)
  g.gable(0,h,-.12,.24,2.45,2.85,brick,pi/2)
  for(const k of sides)g.beam(k*1.425,h,.04,0,h+2.52,.04,.155,dress)
  // The pentice stands forward of the high room, its own four narrow lights.
  const porch=face(g,0,1.31)
  const p=model.elevation('pentice',porch,{width:2.62,top:2.28,skin:true})
  p.box(0,(base+2.28)/2,-.735,2.3,2.28-base,1.15,brick)
  p.block(0,-.655,2.62,1.31)
  for(const k of sides)model.elevation('pentice-'+k,face(p,k*1.31,-.655,k*pi/2),
    {width:1.31,top:2.28,skin:true})
  lights(p,'pantry',.35,1.38,1.53,1.16,4)
  lights(p,'hatch',-.87,1.38,.55,1.16,1,.16)
  roofPlanes(p,{wings:[{y:2.32,width:2.81,depth:2.82,rise:.54,hip:1.17,z:-1.31}],colour:cover,thickness:.09})

  const monitor=face(s,-1.425,-2.86)
  monitor.box(0,7.45,-1.49,4.75,1.76,2.66,brick)
  monitor.box(0,6.96,-1.49,4.75,.7,2.98,brick)
  for(const k of sides){
    const clerestory=model.elevation(k===1?'lantern':'lantern-yard',face(monitor,0,k===1?0:-2.98,k===1?0:pi),
      {width:4.75,base:7.31,top:8.33,skin:true})
    for(const [i,u] of [-1.13,1.13].entries())
      clerestory.opening({id:'high-'+i,kind:'fixed',x:u,y:7.83,width:2.1,height:.66,lights:5,rows:2,trim:paint})
  }
  const stack=roofStack(s,{x:2.59,z:-5.23,yaw:pi/2,width:1.08,depth:.65,flues:2,
    base:5.91,shoulder:7.44,sill:8.23,top:9.65,colour:new Color(brick.tint)})
  roofPlanes(s,{openings:[stack],wings:[
    {y:h,z:-d/2,width:w,depth:d,rise:2.37,hip:[0,1.52]},
    {x,z:-d/4,y:h,width:d/2,depth:2.85,rise:2.45,yaw:pi/2,hip:[1.72,0]},
    {x:-1.425,z:-4.35,y:8.33,width:4.81,depth:3.17,rise:1.13,hip:[0,1.22]}],
    colour:cover,thickness:.096})
}

// Oxford Archaeology OXSCW17 §1.3.18 separates the 1886–87 dining
// room from the 1890 gym projecting NE. Assign the narrow projection
// on the north plate to the latter. The depth under the later library
// junction, roof and high side lights are conjectural.
function gymnasium(origin){
  const exposed=7.94,d=4.67,w=diningWidth+exposed,h=5.34
  const s=face(origin,(exposed-diningWidth)/2,0)
  const brick=material('brick','#9b533f')
  const model=building(s,{id:'somerville/gymnasium',width:w,depth:d,wall:brick,eaves:h,base,
    period:1900,source:'OS north plate, OXSCW17 §1.3.18.',
    inferred:'Extent, high lights, north opening rhythm and hipped roof.'})
  s.box(0,(base+h)/2,-d/2,w-2*facingDepth,h-base,d-2*facingDepth,brick)
  s.box(-exposed/2,(base+h)/2,-facingDepth/2,diningWidth,h-base,facingDepth,brick)
  s.block(0,-d/2,w,d)
  const f=model.elevation('front',face(s,diningWidth/2,0),{width:exposed,skin:true})
  const end=model.elevation('east',face(s,w/2,-d/2,pi/2),{width:d,skin:true})
  const rear=model.elevation('north',face(s,0,-d,pi),{skin:true})
  model.elevation('west',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true})
  const door=exposed/3
  const high=Math.max(3.77,gradedSill(f,door,1.16)+3.91)
  for(const [plane,n] of [[f,3],[end,2],[rear,6]]){
    for(let i=0;i<n;i++){
      const x=plane.w*((i+.5)/n-.5)
      lights(plane,'high-'+i,x,high,1.56,1.84,2,.18)
    }
    plane.box(0,h-.13,0,plane.w,.21,.23,'#54453c')
  }
  entry(f,door)
  roofPlanes(s,{wings:[{y:h,width:w+.2,depth:d+.2,z:-d/2,rise:2.19,hip:2.34}],
    colour:'#56505a',thickness:.13})
}
