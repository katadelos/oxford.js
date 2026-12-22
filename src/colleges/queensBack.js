import {world} from '../survey/southRoads.js'
import {shrub} from '../landscape/trees.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormers} from './queensWilliamson.js'
import {sashPair,roofSide} from './queensWings.js'
// Back Quad, 1910. OS east plate; Picture Oxon POX0411006 (1987–89)
// for the fifteen axes, console over the through arch, two staircase
// doors, grilles and pierced parapet. Earth 794/171 facing south for
// the dormers and roof valley. The concealed rear is less certain.
import {Color} from 'three'
import {run,face,sides,pi} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {arcade} from '../architecture/arcade.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {revolve,samples,loft} from '../architecture/geometry/surfaces.js'
import {pediment,sill} from '../architecture/classical/portico.js'
import {carving,scroll,flower} from '../architecture/ornament/relief.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {bed,gravel} from '../landscape/cover.js'
import {facingDepth} from '../core/facade.js'
import {site} from '../core/site.js'

const ash=material('ashlar','#c2ad8a'),pale=new Color('#decda9'),stone=new Color('#c9b695')
const trim='#dbcaac',lead=new Color('#5d6062'),iron='#3f3a32',depth=6.56,eaves=10.6
function band(f,x,y,w,z=.031){
  const a=x-w/2,b=x+w/2
  course(f,pale,[[a,y,-.12],[a,y,z],[b,y,z],[b,y,-.12]],
    profile(-.048,0,.004).projection(.125).fillet(.054).ovolo(.068,.061)
      .projection(.044).fillet(.083).weather(.178,.041).points)
}
function surround(f,x,y,w,h){
  const a=x-w/2,b=x+w/2,v=y+h
  course(f,pale,[[a,y,0],[a,v,0],[b,v,0],[b,y,0]],
    profile(-.021,0).projection(.071).fillet(.05).ovolo(.034,.039).fillet(.051).points,{up:[-1,0,0]})
}
function light(f,x,i,level){
  const w=1.19,h=[2.02,1.86,1.425][level],bottom=[.704,4.268,7.626][level]
  f.opening({id:'room-'+level+'-'+(i+8),kind:'sash',x,y:bottom+h/2,width:w,height:h,lights:3,rows:level===2?4:6})
  surround(f,x,bottom,w,h)
  sill(f,{x,y:bottom,width:1.53,projection:.128,height:.118})
  if(level===1)band(f,x,bottom+h+.137,1.762)
  if(level===0&&Math.abs(i)>4){
    for(let j=-3;j<=3;j++)f.box(x+j*.16,bottom+h/2,.086,.025,h,.032,iron)
    for(const y of [bottom+.25,bottom+h-.25])f.box(x,y,.088,w,.032,.041,iron)
  }
}
function staircase(f,x,i){
  f.door({id:i<0?'east-door':'west-door',x,width:1.204,height:2.47,sill:.215,paint:'#43372f'})
  surround(f,x,.212,1.37,2.517)
  for(let j=0;j<2;j++)f.box(x,.055+j*.109,.339-j*.126,1.86-.213*j,.111,.72-.224*j,stone)
  band(f,x,2.786,2.18)
  pediment(f,{x,y:3.034,width:2.152,rise:.442,z:.144,depth:.24})
}
function passage(f,rear){
  const w=2.97,spring=2.414,top=4.171
  for(const p of [f,rear])p.cut(0,top/2-.505,w,top+1.01)
  arcade(f,{id:'through',count:1,span:w,spring,rise:w/2,top,depth,wall:ash,trim})
  jointedArch(face(f,0,.237),{width:w+.042,spring,base:.012,band:.324,depth:.276,count:13,rows:6,scale:'medium'})
  for(const k of sides){
    const x=k*1.909
    f.box(x,1.474,.137,.51,3.728,.298,ash)
    f.box(x,2.348,.142,.665,.162,.48,trim)
    f.box(x,.214,.153,.613,.428,.421,stone)
    f.box(k*.853,5.158,.066,.266,1.933,.199,trim)
    band(f,k*.853,6.014,.418,.165)
    for(const j of [-1,1])f.box(k*1.59,1.96,-depth/2+j*2.76,.263,4.068,.384,ash)
  }
  // Segmental hood breaks through the first string. Its centre key
  // carries the mullioned opening directly above the crown of the arch.
  const hood=samples(20,t=>[4.45*(t-.5),3.312+.945*4*t*(1-t),.219])
  course(f,pale,hood,profile(-.235,0).projection(.327).fillet(.067).cymaRecta(.094,.083).fillet(.052).points)
  f.box(0,4.218,.095,2.26,.208,.262,ash)
  const g=carving(f,{y:4.122,z:.329})
  g.slab([[-.137,-.238],[.137,-.238],[.203,.261],[-.203,.261]],0,.154,.021)
  flower(g.child(0,.019,.162,.153),7)
  scroll(f,{x:0,y:6.455,z:.179,size:.366,angle:pi/2})
}
function roof(m,s,f){
  const w=s.w
  dormers(m,s,'dormer',Array.from({length:15},(_,j)=>(j-7)*w/15),w,eaves)
  const a=w/2,h=eaves+2.39
  roofPlanes(s,{faces:[[[-a,h,-2.75],[a,h,-2.75],[a,eaves,-depth],[-a,eaves,-depth]]],colour:'#75665c'})
  f.box(0,9.878,-.112,w,.365,.466,ash)
  band(f,0,9.624,w,.175)
  band(f,0,10.265,w,.122)
  for(let i=-7;i<=7;i++){
    const x=i*w/15
    f.box(x,10.147,-.043,1.371,.477,.327,ash)
    if(i<7)for(let j=0;j<4;j++){
      const u=x+w/30+(j-1.5)*.247
      revolve(f,stone,[[9.996,.087],[10.05,.094],[10.118,.055],[10.19,.078],[10.282,.093]],
        {x:u,z:-.034,steps:7,range:125})
    }
  }
  for(const x of [-12.08,10.77])roofStack(s,{x,z:-3.608,width:1.536,depth:.812,base:11.79,
    shoulder:12.849,sill:13.281,top:14.64,flues:3,colour:stone})
}
export function queensBack(ground,root){
  const s=run(815.71,159.03,779.31,157.32),w=s.w
  const m=building(s,{id:'queens/back-south',width:w,depth,eaves,base:-1.01,wall:ash,period:1910,
    source:'OS east plate. POX0411006, 1987–89. Earth 794/171 looking south.',
    inferred:'Rear lights, attic joinery, passage section and console carving.'})
  const f=m.elevation('front',s,{skin:true}),rear=m.elevation('rear',face(s,0,-depth,pi),{skin:true})
  for(const k of sides){
    const a=w/2-1.485,u=k*(w/2-a/2)
    s.box(u,4.795,-depth/2,a,11.61,depth-2*facingDepth,ash)
    s.block(u,-depth/2,a,depth)
    for(const y of [3.373,6.72])band(f,k*(w/4+1.143),y,w/2-2.286)
    f.box(k*(w/4+1.089),.207,.023,w/2-2.178,.434,.134,ash)
    const x=k*w*5.5/15
    downpipe(f,{path:[[x,9.241,.195],[x,6.716,.25],[x,6.538,.134],[x,3.697,.134],[x,3.54,.269],[x,3.256,.269],[x,3.118,.13],[x,.154,.13],[x,.07,.299]]})
  }
  s.box(0,7.3855,-depth/2,2.97,6.429,depth-2*facingDepth,ash)
  s.footprint(0,-depth/2,2.97,depth)
  passage(f,rear)
  for(let i=-7;i<=7;i++){
    const x=i*w/15
    if(Math.abs(i)===4)staircase(f,x,i)
    else if(i)light(f,x,i,0)
    for(const level of [1,2]){
      light(f,x,i,level)
      rear.opening({id:'rear-'+level+'-'+(i+8),x,y:level===1?5.311:8.413,width:1.136,height:1.56,kind:'sash',lights:3,rows:4})
    }
  }
  roof(m,s,f)
  serviceRange(root,m,s)
  // The terrace and lawn postdate 1910 (Oxford City Council 07/01231/LBC,
  // paras 5–6). The extent of the earlier beaten gravel is inferred.
  bed(s,0,13.88,37.92,28.09,{...gravel,priority:-1})
  // POX0070133 (1900–05): rectangular dark plots separated by broad
  // gravel, a circular shrub bed on axis. The planting around the
  // listed fountain obscures the centre; its species are uncertain.
  for(const k of sides)for(const j of sides)bed(s,k*9.116,13.85+j*6.273,14.32,9.735)
  const paving={colour:'#a79780',priority:22,height:0}
  bed(s,0,13.81,2.42,27.64,paving)
  bed(s,.307,14.099,5.63,5.74,paving)
  fountain(ground)
  gardenLink()
  bed(s,0,-4.821,2.963,9.926,gravel)
}

// HE 1046637, POX0411009. The lead bowl sits on a panelled stone
// pedestal, not in a pool. Register its centre to the old court axis
// rather than transplanting the offset of the modern Earth mosaic.
function fountain(ground){
  const base=site(0,0,796.52,144.11,.044)
  const model=building(base,{id:'queens/fountain',period:1910,width:3.35,depth:3.35,eaves:2.31,wall:ash,
    source:'Historic England 1046637, POX0411009 and POX0070133.',
    inferred:'Plinth dimensions, planter radius and leaf forms.'})
  const f=model.elevation('front',base)
  f.part('vase',{x:0,y:2.04,width:1.152,height:.55,kind:'vase'})
  const dark=new Color('#575655')
  f.obstacle(0,0,3.35,3.35)
  for(let j=0;j<13;j++){
    const a=j*2*pi/13
    shrub(ground,...world(...f.point(2.13*Math.cos(a),2.13*Math.sin(a))),1.48+.46*Math.sin(a*3)+.14*Math.cos(a*4))
  }
  for(const [j,w] of [3.35,2.752,2.116].entries()){
    f.box(0,j*.147+.046,0,w,.194,w,ash)
    f.box(0,j*.147+.138,0,w+.046,.041,w+.046,stone)
  }
  const rim=(y,r)=>[[-r,y,-r],[-r,y,r],[r,y,r],[r,y,-r]]
  f.box(0,1.119,0,.644,1.39,.644,ash)
  for(const y of [.471,1.586])course(f,pale,rim(y,.318),
    profile(-.023,0).projection(.104).fillet(.041).cymaReversa(.067,.087).fillet(.038).points,{loop:true})
  for(let j=0;j<4;j++){
    const g=face(f,0,0,j*pi/2)
    for(const k of sides)g.box(k*.276,1.115,.342,.081,.991,.08,stone)
    for(const y of [.693,1.494])g.box(0,y,.34,.54,.082,.071,stone)
    g.box(0,1.097,.336,.395,.593,.043,stone)
  }
  revolve(f,dark,[[1.775,.257],[1.835,.275],[1.872,.181],[1.949,.134],[2.029,.337],
    [2.078,.461],[2.213,.543],[2.239,.572],[2.297,.576],[2.31,.499],[2.187,.415],[2.059,.008]],
    {steps:32,creases:[1,3,6,7,8]})
  for(let j=0;j<4;j++){
    const g=carving(face(f,0,0,j*pi/2),{y:2.155,colour:'#686464',range:89})
    g.oval(0,0,.517,.096,.105,.065)
    g.oval(0,-.012,.576,.019,.031,.02,6)
    for(const k of sides)g.oval(k*.034,.021,.574,.018,.009,.011,6)
    g.tube(samples(13,t=>[.527*Math.sin(t*pi/2),.063-.103*Math.sin(t*pi),.527*Math.cos(t*pi/2)]),.021)
  }
}

// Earth L21 769/168 looking east: five pairs before the rainwater
// head, a further two before the Front Quad roof. The lower floor is
// heavily obscured by garden planting; the service windows are inferred.
function gardenLink(){
  const s=run(765.43,159.46,763.1063,177.1835),w=s.w,d=12.35
  const m=building(s,{id:'queens/garden-link',period:1910,width:w,depth:d,eaves:14.51,wall:ash,base:-1.01,
    source:'OS east plate, Earth 769/168 east oblique and plan.',
    inferred:'Ground floor, service lights, roof pitches and intersection behind the library.'})
  const f=m.elevation('front',s,{skin:true})
  // Meet the west wing on its own bearing. The garden wall turns
  // just under four degrees at this seam, losing 85 cm at the back.
  const end=w/2,difference=Math.atan2(765.43-763.1063,177.1835-159.46)-.0612
  const rear=end-d*Math.tan(difference)
  const plan=[[-end,0],[end,0],[rear,-d],[-end,-d]]
  f.footprintPolygon(plan)
  f.obstacle((rear-end)/2,-d/2,end+rear,d)
  const core=[[-end,-facingDepth],[end-facingDepth*Math.tan(difference),-facingDepth],...plan.slice(2)]
  loft(f,stone,[-1.01,14.51].map(y=>core.map(([x,z])=>[x,y,z])),{smooth:false,caps:true,range:1600})
  for(let j=-3;j<=3;j++){
    const x=j*w/7
    sashPair(f,'garden-'+(j+4),x,1.354,4)
    f.opening({id:'service-'+(j+4),x,y:3.06,width:1.41,height:2.65,kind:'sash',lights:3,rows:6})
    sill(f,{x,y:1.735,width:1.73})
  }
  for(const y of [1.22,6.019,14.33])band(f,0,y,w)
  const xs=Array.from({length:7},(_,i)=>(i-3)*w/7)
  roofSide(m,s,'garden-dormer',-w/2,w/2,xs)
  roofSide(m,face(s,0,-d,pi),'rear-dormer',-rear,end,xs.slice(1))
  s.box(0,16.666,-d/2,w,.128,d-4.26,lead)
  const x=1.5*w/7
  downpipe(f,{path:[[x,13.977,.151],[x,6.33,.151],[x,6.224,.29],[x,5.933,.29],[x,5.788,.12],[x,.156,.12]]})
}


// OS east plate and the 794/171 plan show a low roof in the valley.
// Two independent survey axes put the north arch 69 cm to the east.
// Keep both jamb lines below the chapel windows.
// The leadwork, lean-to section and height of the link are inferred.
function serviceRange(root,model,back){
  const wall=face(root,0,-56.57)
  const f=model.elevation('service',wall,{width:37.8,base:-1.01,top:4.18})
  const north=x=>-3.978-.01426*x
  const delta=back.datum-root.datum
  function slab(plan,bottom,top,colour){
    loft(f,colour,[bottom,top].map(h=>plan.map(([x,z])=>[x,h,z])),{smooth:false,caps:true,range:960})
  }
  for(const [a,b,A,B] of [[-17.526,-1.44,-17.526,-.795],[1.44,18.905,2.175,18.905]]){
    const plan=[[a,0],[b,0],[B,north(B)],[A,north(A)]]
    f.footprintPolygon(plan)
    slab(plan,-1.018,3.87,stone)
    slab(plan,3.87,3.98,lead)
    const end=a<0?b:A,start=a<0?a:B
    f.obstacle((start+end)/2,-1.885,Math.abs(end-start),3.77)
    for(let x=Math.ceil(a+1);x<b-.6;x+=.838)
      f.beam(x,3.993,-.05,x,3.993,north(x)+.05,.033,lead)
  }
  // Carry the soffit from one arch to the other without shearing
  // either arch ring. Keep the change of spring height under the cap.
  const plan=[[-1.44,0],[1.44,0],[2.175,north(2.175)],[-.795,north(-.795)]]
  f.footprintPolygon(plan)
  slab(plan,4.988,5.117,lead)
  const section=(x,r,spring,z)=>samples(28,t=>{
    const u=x-r*Math.cos(pi*t)
    return [u,spring+r*Math.sin(pi*t),z(u)]
  })
  const a=section(0,1.44,3.54,()=>0),b=section(.69,1.485,2.414+delta,north)
  loft(f,stone,[a,b],{closed:false,range:640})
  for(const i of [0,28]){
    const edge=[a[i],b[i]]
    loft(f,stone,[edge,edge.map(([x,y,z])=>[x,5.014,z])],{closed:false})
  }
  for(const arc of [a,b])loft(f,stone,[arc,arc.map(([x,y,z])=>[x,5.012,z])],{closed:false})
}
