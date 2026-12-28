import {registerWindow} from '../architecture/windows/registers.js'
import {facingDepth} from '../core/facade.js'
import {retain} from '../core/placement.js'
import {mouldings} from '../architecture/nearby.js'
import {Color} from 'three'
import {hall} from './stEdmundHall.js'
import {ranges} from './stEdmundRanges.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,pi,sides,gradedSill,groundLevel} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {portals} from '../architecture/portal.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {parcel,gravel,lawn} from '../landscape/cover.js'
import {layFlag} from '../survey/streetProfile.js'
import {world,angle} from '../survey/southRoads.js'

const wall=material('ashlar','#bfad8d'),dress='#d8c49f',edge='#e4d3b5',cover='#5c5954'
const metal='#3e3831',oak=material('wood','#53372a')
const depth=7.73,eaves=10.35,rise=3.23,axis=16.38
const source='OS 25-inch mosaic, Blackall St Edmund Hall (Victorian Web 1), RCHME Oxford pp100–103 W range. Google Queen’s Lane July 2022 for surviving mouldings.'
const spec={period:1914,source,wall,depth,eaves,roof:{rise,cover},
  inferred:'Bay stations, arch curvature, vault and folded leaves. Court oriel present by RCHME, installation date uncertain.'}

function casement(f,id,x,y,width,height,lights){
  const count=Math.round(height/.353)
  registerWindow(f,{id,x,width,groups:[lights],base:y-height/2,bar:.102,range:380,
    glass:'#657880',colours:{pale:dress,bed:'#bda482'},
    profiles:{surround:[[-.097,-.07],[-.097,.032],[-.054,.032],[-.029,.004]],
      rebate:[[.032,.038,'pale'],[.04,.027,'bed'],[.05,-.023,'pale']],
      sill:{style:'plain',width:width+.196,height:.09,projection:.129,colour:dress}},
    rows:[{head:y+height/2,rise:.159,grid:{columns:[.5],gauge:.023,
      rows:Array.from({length:count-1},(_,i)=>(i+1)/count)}}]})
}

function light(f,id,x,y,width,height,lights){
  if(y<7&&height>2)casement(f,id,x,y,width,height,lights)
  else for(let i=0;i<lights;i++){
    const step=width/lights
    f.opening({id:id+'-'+i,kind:'segmental',x:x+(i-(lights-1)/2)*step,y,width:step-.042,
      height,rise:.157,lights:1,bars:0,rows:Math.round(height/.34)})
  }
  const top=y+height/2+.14
  f=retain(f,id)
  f.box(x,top,.063,width+.38,.103,.204,dress)
  for(const k of sides)f.box(x+k*(width/2+.14),top-.125,.067,.1,.29,.17,dress)
}

// Blackall gives two forward lights and a single light on each splay.
// Keep the sill narrow over the pair below, then bring out the whole
// perimeter on successive courses before setting the mullions.
function oriel(f,x,court=false){
  const base=court?3.42:3.61,top=court?5.98:6.41,a=court?1.12:1.38,b=court?.58:.74
  f.part('oriel',{kind:'bay',x,y:(base+top)/2,width:2*a,height:top-base,projection:.83})
  f.aperture({x,width:2*a-.5,base,top})
  const bay=facetedBay(f,face(f,x,0),{id:'oriel',front:1,base,top,wall,
    plan:[[-a,0],[-b,.83],[b,.83],[a,0]],support:{colour:new Color(dress),strips:[
      [[base-.42,.62,.19],[base-.36,.67,.3],[base-.31,.74,.34]],
      [[base-.28,.73,.34],[base-.13,.96,.9],[base-.08,1,1],[base,1,1]]]}})
  for(const leaf of bay.leaves){
    const front=leaf===bay.front
    casement(leaf,'casement',0,(base+top)/2,leaf.w-.221,top-base-.38,front?2:1)
    if(!court)for(const u of front?[-.56,0,.56]:[-.18,.29]){
      leaf.box(u,top+.23,-.068,.29,.37,.23,'#948469')
      leaf.box(u,top+.43,-.068,.35,.083,.29,'#776e5d')
    }
  }
  for(const y of [base,top])bay.band(y,dress,[[0,-.093],[.112,-.048],[.112,.052],[0,.136]])
  if(court)bay.roof({y:top+.05,ridge:[[0,top+.33,0]],colour:'#656363'})
}

// Victorian Web 6, coat of arms over the lodge. Follow the paired
// scrolls down to the pendant and the four martlets around the cross.
// The later lettering on the architrave is omitted.
function arms(f){
  const g=retain(face(f,0,.283),'pediment'),gold='#b18a42',red='#903b32'
  const {block}=stoneBed(g,{arris:.009})
  block([[-.17,4.02],[0,3.88],[.17,4.02],[.17,4.29],[-.17,4.29]],.124,.147,material('paint',gold))
  g.box(0,4.118,.135,.044,.406,.033,material('paint',red))
  g.box(0,4.12,.135,.336,.04,.033,material('paint',red))
  for(const k of sides){
    for(const y of [4.03,4.2]){
      const x=k*.093
      g.ball(x,y,.145,.047,.026,.024,metal)
      g.ball(x-.037,y+.025,.147,.019,.019,.018,metal)
      g.beam(x,y,.15,x+.064,y-.027,.148,.017,metal)
    }
    for(const [cx,cy,r] of [[.15,4.42,.104],[.247,4.17,.086],[.213,3.948,.066],[.111,3.765,.066]]){
      const point=t=>[k*(cx+r*(1-t)*Math.cos(t*pi*2.6)),cy+r*(1-t)*Math.sin(t*pi*2.6),.105+.04*t]
      for(let j=0;j<13;j++)g.beam(...point(j/13),...point((j+1)/13),.04,dress)
    }
    g.beam(k*.178,4.4,.048,k*.251,4.17,.048,.106,dress)
    g.beam(k*.251,4.17,.048,k*.189,3.918,.048,.096,dress)
    g.beam(k*.189,3.918,.048,0,3.749,.048,.111,dress)
    g.beam(0,4.43,.068,k*.154,4.43,.068,.092,dress)
  }
  g.ball(0,3.738,.061,.096,.077,.091,dress)
}

function gateway(s){
  s.w=4.96
  const model=building(s,{...spec,id:'st-edmund-hall/queens-lane',width:s.w})
  const [front,court]=jointedPassage(model,s,{...spec,width:1.92,spring:2.19,rise:.51,
    ring:{band:.199,depth:.29,rows:7,count:13,key:false,base:-.62,arris:.013}})
  for(const exterior of [front,court]){
    const f=retain(exterior,'passage')
    f.box(0,2.98,.104,2.74,.16,.259,dress)
    for(const k of sides){
      f.box(k*1.23,1.165,.074,.178,3.04,.255,dress)
      f.box(k*1.17,2.167,.13,.41,.126,.292,edge)
      f.box(k*1.336,2.843,.146,.12,.344,.19,edge)
      f.box(k*1.254,2.702,.15,.244,.091,.21,edge)
    }
    courses(f)
  }
  // A narrow flat tympanum behind the raking cornice.
  front.gable(0,3.337,.118,.34,1.392,3.65,wall,pi/2)
  front.box(0,3.202,.111,3.41,.321,.317,dress)
  front.box(0,3.39,.137,3.653,.104,.374,edge)
  for(const k of sides){
    front.box(k*1.492,1.389,.037,.235,3.418,.215,dress)
    for(const [y,z,w] of [[3.37,.302,.131],[3.45,.218,.112]])
      front.beam(k*1.853,y,z,0,y+1.393,z,w,edge)
  }
  front.part('pediment',{kind:'relief',x:0,y:3.72,z:.29,width:3.81,height:2.28})
  arms(front)
  light(front,'over-pediment',1.02,5.87,1.28,2.27,2)
  light(front,'garret',-.17,8.21,1.94,1.72,3)
  light(court,'garret',.21,8.21,1.73,1.72,3)
  oriel(court,-.81,true)
  for(const k of sides){
    const door=retain(face(s,k*.917,-.893,-k*pi/2),'passage')
    for(let i=-3;i<=3;i++){
      door.box(i*.133,1.267,0,.131,2.307-.015*i*i,.081,oak)
      for(const y of [.29,.96,1.56,2.08])door.cyl(i*.133,y,.049,.018,.021,.023,metal,6,0,pi/2)
    }
    for(const y of [.29,2.08]){
      door.box(0,y,.045,.92,.061,.033,metal)
      door.cyl(k*.447,y,.041,.036,.036,.209,metal,8)
    }
    door.obstacle(0,0,.94,.118)
    if(k===1){
      for(let i=0;i<12;i++){
        const point=j=>[.26+.082*Math.sin(j*pi/6),1.28+.084*Math.cos(j*pi/6),.099]
        door.beam(...point(i),...point(i+1),.023,metal)
      }
      door.ball(.26,1.36,.068,.048,.042,.06,metal)
    }
  }
}

function courses(f){
  for(const [y,h,depth] of [[.38,.31,.16],[.57,.1,.24],[6.16,.18,.22],[9.22,.18,.22],[10.18,.19,.22]]){
    const d=depth/2+.033
    f.moulding({y,colour:dress,profile:[[-.01,-h/2],[d-.042,-h/2],[d,-h/2+.025],
      [d,h/2-.038],[d-.037,h/2],[-.01,h/2]]})
  }
}

export function lane(ground){
  hall(ground)
  ranges(ground)
  const west=run(843.98,180.14,836.04,211.98)
  const s=face(west,axis-west.w/2,0)
  gateway(s)
  lodge(s)
  southernEnd(s)
  paving(s)
}

// From the gateway southwards: the narrow watch light, the oriel axis,
// one tall pair, then the raised, embattled return of the lodgings.
function lodge(s){
  const start=2.48,end=8.57
  const g=face(s,(start+end)/2,0)
  g.w=end-start
  // The neighbouring High Street return starts under this roof. The
  // stepped back wall and its collision line stop at its NW arris.
  const turn=6.62-start,short=5.99
  const plan=[[start,0],[end,0],[end,-short],[start+turn,-short],[start+turn,-depth],[start,-depth]]
  const b=building(g,{...spec,id:'st-edmund-hall/lodge',width:g.w,base:-1,
    outline:plan.map(v=>s.survey(...v))})
  const f=b.elevation('front',g,{skin:true})
  const r=b.elevation('court',face(s,start+turn/2,-depth,pi),{width:turn,skin:true})
  for(const [x,w,d,skin] of [[start,turn,depth,facingDepth],[start+turn,g.w-turn,short,0]]){
    s.box(x+w/2,(eaves-1)/2,(skin-d-facingDepth)/2,w,eaves+1,d-skin-facingDepth,wall)
    s.block(x+w/2,-d/2,w,d)
  }
  light(f,'watch',-2.494,1.784,.621,1.13,1)
  light(f,'under-oriel',-.855,1.984,1.39,2.042,2)
  light(f,'south-pair',1.732,1.984,1.34,2.042,2)
  light(f,'chamber',1.732,4.938,1.34,2.31,2)
  light(f,'upper-south',1.732,8.21,1.34,1.72,2)
  light(f,'upper-north',-.855,8.21,1.94,1.72,3)
  oriel(f,-.855)
  light(r,'court-watch',turn/2-.555,1.827,.632,1.26,1)
  light(r,'landing',turn/2-.635,8.21,.726,1.72,1)
  for(const p of [f,r])courses(p)
  // Over the party return the back roof plate bears on a raised cheek.
  const overhang=depth-short
  s.box((start+turn+end)/2,9.535,-depth+overhang/2,end-start-turn,1.63,overhang,wall)
  const pitch=rise/(depth/2),mid=-depth/2,top=eaves+rise,left=-2.48
  const stoneGable=dormer(s,{x:4.67,y:eaves,pitch,opening:3.18,lift:1.82,rise:1.268,
    lights:3,headRise:.117,colour:new Color('#bfad8d')})
  const back=dormer(face(s,0,-depth,pi),{x:-1.73,y:eaves+.43*pitch,z:-.43,pitch,
    opening:1.19,lift:1.18,rise:.65,colour:new Color('#816956')})
  back.plan=back.plan.map(([x,z])=>[-x,-depth-z])
  const chimney=roofStack(retain(s,'gate-stack'),{x:.19,z:mid,width:1.31,depth:.854,base:12.68,
    shoulder:13.78,sill:14.07,top:14.908,flues:3})
  roofPlanes(s,{colour:cover,openings:[stoneGable,back,chimney],thickness:.084,
    faces:[0,-depth].map(z=>[[left,eaves,z],[end,eaves,z],[end,top,mid],[left,top,mid]])})
  s.box((left+end)/2,top,mid,end-left,.16,.184,cover)
  s.gable(end-.09,eaves,mid,.18,rise,depth,wall)
  for(const z of [0,-depth]){
    const p=z===0?s:face(s,0,z,pi),k=z===0?1:-1
    gutter(p,{path:[[k*left,eaves-.04,.093],[k*end,eaves-.04,.093]]})
    const x=k*8.313
    downpipe(retain(p,'rainwater'),{path:[[x,10,.18],[x,9.57,.18],[x,.36,.18],[x,.17,.32]]})
  }
}

// The retained Queen’s Lane house turns behind the Principal’s door.
// Its return consumes 1.7 m of the back of this range, then stops short
// of the party line. Keep that little court open on the east.
function southernEnd(s){
  const start=8.57,end=16.08,w=end-start,d=6.02,h=10.92
  const g=face(s,(start+end)/2,0)
  g.w=w
  const {front:f,rear:r}=streetRange({...spec,id:'st-edmund-hall/principal',gableEnds:[1],
    depth:d,eaves:h,roof:{rise:.78,cover},inferred:'Return behind 1826 lodging and roof behind crenels.'},g,()=>{})
  const x=-2.392,sill=gradedSill(f,x,1.28,.368)
  portals({stone:dress,trim:edge})(f,{id:'principal-door',x,width:1.214,height:2.99,spring:2.424,cut:true})
  for(let i=0;i<3;i++)f.box(x,sill-.068-.121*i,.168+.31*i,1.64,.145,.348,dress)
  for(const k of sides){
    f.box(x+k*.885,3.46,.035,.133,1.602,.208,dress)
    f.opening({id:'overlight-'+k,x:x+k*.396,y:3.688,width:.657,height:.97,kind:'pointed',rise:.194,lights:1,rows:4,bars:0})
  }
  f.box(x,4.312,.075,2.119,.122,.247,dress)
  for(const [i,u] of [x,.12,2.611].entries()){
    if(i)light(f,'lower-'+i,u,2.41,1.527,2.53,2)
    light(f,'first-'+i,u,5.84,1.504,1.973,2)
    light(f,'second-'+i,u,9.067,i===1?.688:1.474,1.727,i===1?1:2)
  }
  for(const y of [.582,7.34,h-.143])f.moulding({y,profile:[[0,-.109],[.124,-.071],[.14,.033],[0,.114]],colour:dress})
  for(const p of [f,r]){
    p.box(0,h+.19,-.105,w,.41,.31,wall)
    for(let j=0;j<9;j++){
      const u=(w-.536)*(j/8-.5)
      p.box(u,h+.56,-.106,.523,.34,.311,wall)
      p.box(u,h+.75,-.106,.582,.089,.383,dress)
    }
  }
  roofPlanes(g,{faces:[0,-d].map(z=>[[-w/2,h,z],[w/2,h,z],[w/2,h+.78,-d/2],[-w/2,h+.78,-d/2]]),
    colour:cover,thickness:.093})
  for(const k of sides)g.gable(k*(w/2-.117),h,-d/2,.226,.78,d,wall)
  roofStack(retain(g,'lodging-stack'),{x:1.853,z:-d/2,width:1.584,depth:.678,base:11.18,shoulder:11.97,sill:12.241,top:13.041,flues:4})
}

// OS dotted walks turn at the south-west corner of the grass. The
// transverse modern path and raised wellhead postdate Emden's 1927
// rediscovery (SEH, New gilding for Teddy Hall’s historic well).
function paving(s){
  parcel([[847,186],[884,187],[882,209],[844,202]],{...gravel,colour:'#b29e7f'})

  // Narrow flush edgings keep the cut lawn legible on the sloping
  // ground, including where the south walk swings towards the gate.
  const turf=[[851.59,190.01],[880.27,190.64],[878.86,202.726],[850.31,197.284]]
  parcel(turf,{...lawn,priority:21,colour:'#708043'})
  // The lane's gravel drive fans into the grass on the coarse soil
  // map. Cut each strip between the surveyed walks, following the fall.
  const bed=run(851,190,880,190),draw=mouldings(bed,380)
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
  function point(i,j){
    const [x,z]=mix(mix(turf[0],turf[1],i/24),mix(turf[3],turf[2],i/24),j/9)
    const u=x-865.5,v=z-190
    return [u,groundLevel(bed,u,v)+.047,v]
  }
  for(let i=0;i<24;i++){
    const colour=new Color(i%2?'#798a47':'#7c8d48')
    for(let j=0;j<9;j++)draw(colour,point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j))
  }
  for(const [i,a] of turf.entries()){
    const p=run(...a,...turf[(i+1)%4]),n=Math.ceil(p.w/1.26),step=p.w/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-p.w/2
      p.box(x,groundLevel(p,x,0)-.063,0,step-.008,.24,.127,'#978671')
    }
  }
  const stone=['#b5a791','#b7a68c','#c0ae95','#b5a38c']
  function flags(a,b,A,B,rows,width){
    const line=[[a,b],[A,B]],p=run(a,b,A,B),n=Math.ceil(p.w/1.03),step=p.w/n,d=width/rows
    for(let row=0;row<rows;row++)for(let i=0;i<n+row%2;i++){
      const l=Math.max(0,i-row%2/2),r=Math.min(n,i+1-row%2/2)
      const x=(l+r-n)*step/2,z=(row-(rows-1)/2)*d,w=(r-l)*step
      p.box(x,groundLevel(p,x,z)-.036,z,w-.009,.181,d-.01,stone[(row*2+i)%4])
      layFlag(...world(...p.survey(x,z)),p.yaw-angle,w,d,0,line)
    }
  }
  // Break the bond at the steps and both jambs. The lane walk
  // continues outside the bottom tread.
  for(const [a,b] of [[-16.26,-.957],[.957,9.1],[10.76,16.01]])
    flags(...s.survey(a,.938),...s.survey(b,.938),3,1.85)
  flags(...s.survey(9.1,1.425),...s.survey(10.76,1.425),2,.876)
  flags(...s.survey(0,1.863),...s.survey(0,-depth-2.08),3,1.905)
  flags(850.28,189.01,881.71,189.65,3,1.882)
  flags(881.29,190.47,879.52,205.51,3,1.89)
  flags(847.18,200.35,853.17,201.43,3,1.913)
  flags(850.27,198.24,878.92,203.67,3,1.776)
  flags(849.07,197.18,850.79,189.92,3,1.832)
}
