import {placed,retain} from '../core/placement.js'
import {facade} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {face,pi,sides,pitch,gradedSill} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {sill} from '../architecture/classical/portico.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {clearPane} from '../architecture/plateGlass.js'
import {doorcase} from './streetJoinery.js'
import {lobby,light,iron} from './streetFabric.js'
import {cupola,schoolGate} from './schoolIron.js'

// Leonard Stokes. Hervey Rutherford's perspective (1900) and ground
// plan in The Builder, 18 May 1901, reproduced by Oxford History,
// Central Girls’ School. HE 1047198 and the gate, 1121520. June 2022
// oblique, 171.55 295.57, for the depth of the lobbies, return marked
// Girls' Central School and the three PAIRS to each classroom.
// Retain the little clock shown by Rutherford. Gallery fittings, rear
// elevations and colour of joinery are interpretations for 1909.
const source='The Builder, 18 May 1901, Rutherford and Stokes plan. OS 25-inch sheet. HE 1047198 and 1121520. New Inn Hall Street, June 2022.'
const stone=material('ashlar','#d1be9c'),cream=material('ashlar','#e4d1ad')
const old=material('weatheredAshlar','#b09e7e'),red=material('brick','#965440')
const slates=material('slate','#76715e'),wood=material('wood','#60442e')
const frame=material('paint','#414339'),plaster=material('render','#e0d1b0')
const crown=profile(-.022).projection(.136).fillet(.049).astragal(.023)
  .cymaRecta(.132,.079).fillet(.037).drip(.054,.016).fillet(.092).weather(.184,.041).points
const label=profile(-.027).projection(.088).fillet(.056).projection(.023)
  .ovolo(.068,.034).fillet(.074).weather(.128,.045).points
const bar=[[-.009,-.018],[-.009,.004],[-.005,.011],[.005,.011],[.009,.004],[.009,-.018]]
const chamfer=[[-.061,-.209],[-.061,-.034],[-.035,.003],[.037,.003],[.061,-.034],[.061,-.209]]
const width=22.34,inner=8.17,recess=6.51,tail=15.12,wingAxis=9.67
const outline=[[11.17,0],[11.17,tail],[6.84,tail],[6.84,29.73],[-6.84,29.73],[-6.84,tail],
  [-11.17,tail],[-11.17,0],[-inner,0],[-inner,recess],[inner,recess],[inner,0]]

function wall(model,name,f,w,h,d=.427,mat=stone){
  f.cut=facade(f,w,h,-.76,mat,d)
  return model.elevation(name,f,{base:-.76,width:w,top:h,wall:mat})
}

function run(f,y,w=f.w,x=0,section=crown,tint=stone){
  course(f,tint,[[x-w/2,y,0],[x+w/2,y,0]],section)
}

function bead(g,mat,path,section=bar,loop=false){
  sweep(g,mat,path,section,{up:[0,0,1],closed:true,loop,caps:!loop,range:380})
}

// The hinges, slim iron sash and the rectangular lead lattice travel
// together. The top row of classroom ventilators hangs from its head.
function quarry(g,x,y,w,h,cols,rows,turn=0,tilt=0){
  const o=placed(g,x+w/2,-.143,turn,y,w/2,0)
  const p=retain(o,'casement'),r=w/2-.017,b=.016,t=h-.016
  const at=(u,v)=>[u,t-(t-v)*Math.cos(tilt),(t-v)*Math.sin(tilt)]
  if(tilt){
    // The clear pane follows the slope between the two side swivels.
    p.box(0,(b+t)/2+(h-.032)*(1-Math.cos(tilt))/2,(h-.032)*Math.sin(tilt)/2,
      w-.032,h-.032,.009,material('glass','#546166'),0,0,-tilt)
  }else clearPane(face(o,0,.13),0,h/2,2*r,h-.032)
  bead(o,frame,[at(-r,b),at(-r,t),at(r,t),at(r,b)],
    [[-.019,-.03],[-.019,.018],[-.013,.027],[.014,.027],[.019,.019],[.019,-.031]],true)
  for(let i=1;i<cols;i++){
    const u=(2*i/cols-1)*r
    bead(o,iron,[at(u,b),at(u,t)])
  }
  for(let i=1;i<rows;i++){
    const v=b+(t-b)*i/rows
    bead(o,iron,[at(-r,v),at(r,v)])
  }
  if(tilt)for(const k of sides)p.beam(k*r,h*.41,0,...at(k*r,.116),.016,iron)
  else for(const v of [.124,h-.124])p.cyl(r+.013,v,.031,.012,.012,.107,iron,8)
}

function cross(f,id,x,b,w,h,n,{split=false,opened=-1,hood=false}={}){
  const y=b+h/2
  f.opening({id,x,y,width:w,height:h,kind:'casement',lights:n,rows:split?9:5},()=>{
    const g=face(f,x,0),p=retain(g,'stone-window'),pitch=w/n
    for(let i=1;i<n;i++){
      const u=(i-n/2)*pitch,s=split&&i%2===0?1.873:1
      bead(g,cream,[[u,b,-.018],[u,b+h,-.018]],chamfer.map(([u,z])=>[s*u,z]))
    }
    for(let i=0;i<n;i++){
      const l=pitch*(i-n/2)+(i?split&&i%2===0?.114:.061:.024)
      const r=pitch*(i+1-n/2)-(i<n-1?split&&i%2?.114:.061:.024)
      const a=(l+r)/2,d=r-l
      if(split){
        const m=b+h*.529,t=b+h-.422
        bead(g,cream,[[l-.027,m,-.018],[r+.027,m,-.018]],chamfer)
        quarry(g,a,b+.024,d,m-b-.086,4,5)
        quarry(g,a,m+.061,d,t-m-.061,4,3)
        quarry(g,a,t,d,b+h-t-.025,4,2,0,i===opened?.423:0)
      }else quarry(g,a,b+.024,d,h-.048,4,h>1.1?5:4,i===opened?.817:0)
    }
    p.box(0,b-.019,-.144,w+.144,.062,.576,stone)
    for(const k of sides){
      p.box(k*(w/2-.012),y,-.119,.044,h,.21,cream)
      p.box(0,y+k*(h/2-.013),-.169,w,.042,.218,cream)
    }
    sill(f,{x,y:b,width:w+.339,style:'victorian',height:.14,colour:'#cbb695'})
    if(hood){
      run(f,b+h+.043,w+.47,x,label,cream)
      const bed=stoneBed(f,{joint:.008,arris:.007})
      for(const k of sides){
        const u=x+k*(w/2+.081)
        bed.block([[u-.068,b],[u+.068,b],[u+.068,b+h+.058],[u-.068,b+h+.058]],.059,.109)
      }
    }
  })
}

// The voussoir beds become the horizontal joints of the cheeks where
// they meet the impost. Carry the joints right back to the door frame.
function archway(f,id,x,width,doorHeight,setback){
  const b=gradedSill(f,x,width,.118),t=b+doorHeight,r=width/2
  const g=face(f,x,0),w=width+.242
  doorcase(f,x,width,doorHeight,{sill:b,paint:'#453529',fan:r,round:true,
    setback,wall:stone,id,paired:true,kind:'panelled',trim:'#64503a'})
  const bed=stoneBed(g,{joint:.015,arris:.011})
  const a=r+.071,thick=.362,R=a+thick
  const rect=(x,X,y,Y)=>[[x,y],[X,y],[X,Y],[x,Y]]
  for(const k of sides){
    const h=(t+.302)/8
    for(let i=0;i<8;i++){
      const y=i*h-.302
      bed.stone(rect(k*a,k*R,y,y+h),.102,setback+.113)
      if(R<f.w/2-.04)bed.stone(rect(k*R,k*1.502,y,y+h),.096,.134)
    }
  }
  const step=pi/13
  for(let i=0;i<13;i++){
    const arc=q=>samples(4,u=>{
      const z=(i+u)*step
      return [q*Math.cos(z),t+q*Math.sin(z)]
    })
    const key=i===6
    bed.stone([...arc(key?a-.036:a),...arc(key?R+.181:R).reverse()],key?.184:.112,setback+.127,key?cream:stone)
  }
  const curve=samples(36,u=>[-a*Math.cos(u*pi),t+a*Math.sin(u*pi),0])
  bead(g,old,[[-a,b,0],...curve,[a,b,0]],
    [[-.068,-setback],[-.068,.062],[-.034,.089],[.003,.084],[.029,.023],[.029,-setback]])
  const p=retain(g,'arch-bed')
  p.box(0,b-.191,.058,w+.184,.372,.589,old)
  for(const k of sides)p.box(k*(r+.197),t+.014,.092,.384,.096,.161,cream)
}

function pavilion(f,id){
  archway(f,id,0,1.614,2.061,.622)
  cross(f,'lower',0,4.063,1.847,.827,3,{hood:true})
  cross(f,'upper',0,6.372,1.847,1.134,3,{opened:id==='male-pupil-teachers'?2:-1})
  const g=retain(f,'front-order')
  const bed=stoneBed(f,{joint:.012,arris:.011})
  for(let i=0;i<5;i++){
    const y=5.101+.215*i
    bed.stone([[-1.034,y],[1.034,y],[1.034,y+.215],[-1.034,y+.215]],.066,.096)
  }
  for(const k of sides){
    const x=k*.997
    g.box(x,5.64,.051,.087,1.147,.138,cream)
    for(const y of [4.199,6.573])g.box(x,y,.019,.121,.429,.158,stone)
  }
}

function schoolMark(g){
  const p=retain(g,'roundel')
  for(const [r,d,z,c] of [[.823,.17,.064,old],[.748,.128,.139,stone],[.648,.025,.19,cream]])
    p.cyl(0,5.894,z,r,r,d,c,36,0,pi/2)
  const ring=samples(56,u=>[.674*Math.cos(u*2*pi),5.894+.674*Math.sin(u*2*pi),.221],true)
  bead(g,stone,ring,[[-.038,-.051],[-.038,.017],[0,.041],[.041,.023],[.041,-.054]],true)
  for(let i=0;i<4;i++){
    const a=i*pi/2
    p.box(.776*Math.sin(a),5.894+.776*Math.cos(a),.168,.218,.217,.126,cream,0,a)
  }
  for(const [text,y] of [['GIRLS’',6.054],['CENTRAL',5.818],['SCHOOL',5.582]])
    inscription(g,{text,height:.15,advance:.838,y,z:.209,colour:'#72583e',
      glyphs:{'’':[[[4,8],[4,6],[2,5]]]}})
}

// The two school entrances turn away from the street, immediately
// beyond the roundel. Keep the other opening for the cloakroom.
function pavilionSides(model,p,k){
  const name=k>0?'south':'north'
  const m=placed(p,k*wingAxis,0,pi,0)
  m.block(0,-7.66,3,14.92)
  const f=wall(model,name+'-tower',face(m,0,0),3,8.897,.868)
  pavilion(f,k>0?'male-pupil-teachers':'female-pupil-teachers')
  const back=wall(model,name+'-playground',face(m,0,-tail,pi),3,7.693,.601,red)
  // At the playground the plan places the openings 0.52 m off
  // the axis of the corridor, towards the centre of the school.
  const x=-k*.52
  const top=lobby(back,x,1.145,2.278,{paint:'#504531',step:.118,fan:.368,setback:.361,id:name+'-yard'})
  run(back,top+.374,1.774,x,label)
  cross(back,'stair-head',0,4.39,2.031,1.634,3)
  // End returns meet the back of the thick arch and stop at the
  // rear leaf. The central range takes over the inner face at 6.51.
  const z0=.868,centre=(recess+z0)/2
  const innerFace=wall(model,name+'-court',face(p,k*inner,centre,-k*pi/2),recess-z0,8.897,.782)
  const u=k*(4.83-centre)
  archway(innerFace,name+'-girls',u,1.726,2.162,.497)
  cross(innerFace,'landing',u,4.159,2.104,.961,3,{hood:true})
  cross(innerFace,'stair',u,6.289,2.104,1.122,3)
  if(k>0)schoolMark(face(innerFace,k*(2.123-centre),0))
  else cross(innerFace,'lobby',k*(2.123-centre),5.416,1.651,1.528,3,{hood:true})
  const outerStart=tail-.601
  const outside=wall(model,name+'-flank',face(p,k*width/2,(z0+outerStart)/2,k*pi/2),
    outerStart-z0,7.84,.413,red)
  for(const y of [2.07,5.735])for(const i of [-1,0,1])
    light(outside,'corridor-'+y+'-'+i,i*3.545,y,1.394,1.487,3,'casement',4)
  // The arch leaf meets the return on a plain quoin, grooved
  // in line with the risers of the ashlar over the entrance.
  const flank=face(p,k*inner,.434,-k*pi/2)
  const bed=stoneBed(flank,{joint:.013,arris:.007})
  for(let i=0;i<27;i++){
    const b=-.309+i*.311
    bed.stone([[-.434,b],[.434,b],[.434,b+.311],[-.434,b+.311]],.063,.112)
  }
  const outline=y=>[[-1.5,y,-recess],[-1.5,y,0],[1.5,y,0],[1.5,y,-recess]]
  for(const y of [3.572,7.744])course(m,cream,outline(y),crown,{range:1600})
  const g=retain(m,'parapet')
  for(const j of sides)g.box(j*1.363,8.191,-3.654,.276,1.403,6.247,stone)
  // Dropped centre of the parapet across the three small lights.
  const end=samples(10,t=>[-1.163+.226*Math.sin(pi*t/2),8.986-.157*Math.sin(pi*t/2)**.4])
  const crest=[[-1.5,8.986],...end,...end.slice().reverse().map(([x,y])=>[-x,y]),[1.5,8.986]]
  stoneBed(m,{arris:.004}).block([[-1.5,8.713],...crest,[1.5,8.713]],.027,.396)
  bead(m,old,crest.map(([x,y])=>[x,y,0]),[[-.026,-.451],[-.026,.111],[.063,.111],[.078,.051],[.078,-.403]])
  for(const j of sides){
    const h=face(m,j*1.5,-3.317,j*pi/2)
    run(h,8.766,6.601,0,label,old)
    for(let i=1;i<=2;i++)h.box(i*2.077-3.267,8.453,.013,.34,1.077,.261,stone)
  }
  const pipe=k*(3.186-centre)
  downpipe(retain(innerFace,'rainwater'),{path:[[pipe,7.819,.143],[pipe,4.139,.143],
    [pipe,3.925,.344],[pipe,3.456,.344],[pipe,3.311,.143],[pipe,.166,.143],[pipe,.073,.266]]})
  pitch(face(p,k*wingAxis,7.66,pi/2),0,7.61,0,14.92,3,1.63,slates,red)
  g.box(0,3.445,-7.67,2.386,.183,13.141,wood)
  g.box(0,7.494,-7.676,2.63,.202,13.148,plaster)
}

function classroomWall(f){
  for(const x of [-5.39,0,5.39]){
    cross(f,'class-'+x,x,.854,4.641,2.973,6,{split:true,opened:x===0?2:3})
    cross(f,'upper-'+x,x,5.206,2.787,1.184,4,{hood:true,opened:x>0?3:-1})
    const bed=stoneBed(f,{joint:.011,arris:.008})
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.981
      bed.stone([[u-.49,4.463],[u+.49,4.463],[u+.49,5.019],[u-.49,5.019]],.049,.117)
    }
  }
  run(f,.547,f.w,0,label)
  run(f,4.036)
  const corbels=retain(f,'modillions')
  for(let i=-21;i<=21;i++)corbels.box(i*.381,4.125,.147,.134,.196,.311,old)
  for(const x of [-7.918,-2.695,2.695,7.918]){
    const g=face(f,x,0)
    const bed=stoneBed(g,{joint:.014,arris:.015})
    for(let i=0;i<17;i++){
      const y=-.239+.45*i
      bed.stone([[-.247,y],[.247,y],[.247,y+.45],[-.247,y+.45]],.121,.16,i%3===1?stone:cream)
    }
    run(g,7.094,.646,0,crown)
    revolve(g,old,[[7.384,.216],[7.468,.19],[7.571,.109],[7.621,.183],
      [7.748,.225],[7.827,.19],[7.878,.228],[7.944,.176],[8.009,.072],[8.093,.038]],
      {z:.055,steps:18,caps:true,range:640})
  }
}

// Oxford History, Central Girls’ School, on the building committee's
// choice of electric light. The drop, lampholder and opal shade are
// inferred. The globe sits below the rim, visible from the pavement.
function schoolLamp(f,x,z,ceiling,y){
  const porcelain=material('paint','#eae3ce')
  const brass=material('brass','#9b7a4e')
  const turn=(mat,points)=>revolve(f,mat,points,{x,z,steps:18,range:120,caps:true})
  turn(porcelain,[[ceiling-.072,.026],[ceiling-.057,.046],[ceiling-.047,.061],[ceiling-.034,.063],
    [ceiling-.022,.086],[ceiling,.087]])
  const h=ceiling-.072-y-.096
  f.cyl(x,y+.096+h/2,z,.006,.006,h,iron,8)
  turn(brass,[[y+.029,.036],[y+.047,.041],[y+.058,.036],[y+.062,.032],[y+.091,.03],[y+.115,.016]])
  turn(porcelain,[[y-.039,.177],[y-.032,.184],[y-.022,.178],[y+.014,.112],[y+.042,.053]])
  f.ball(x,y-.031,z,.056,.084,.056,{gas:'#fff1cc',burner:0})
}

function hall(model,p){
  const z=14.82,d=14.91,w=13.68,h=9.83
  const centre=z+d/2
  const room=face(p,0,centre)
  room.block(0,0,w,d)
  pitch(room,0,h,0,w,d,4.36,slates,red)
  // The upper hall rises behind the classroom roof. Stop that
  // roof against its east wall and turn the lining beneath the eave.
  room.box(0,8.531,-d/2+.216,w,2.598,.432,red)
  const west=wall(model,'west',face(p,0,z+d),w,h,.432,red)
  for(const k of sides){
    cross(west,'classroom-'+k,k*3.456,1.04,4.379,2.99,6,{split:true})
    const side=wall(model,k>0?'south-hall':'north-hall',
      face(p,k*w/2,centre,k*pi/2),d-.864,h,.4,red)
    for(const y of [1.308,6.449]){
      cross(side,'hall-'+y,k*5.028,y,2.93,2.227,4)
      cross(side,'room-'+y,-k*3.078,y,3.082,2.227,4)
    }
    run(side,4.733,side.w,0,label)
    const vent=face(room,k*w/2,0,k*pi/2)
    run(vent,h-.27,d+.087,0,crown)
  }
  for(const x of [-4.4,0,4.4])cross(west,'upper-'+x,x,7.491,2.83,1.658,4,{hood:true})
  run(west,4.733)
  run(west,9.389)
  const rain=retain(west,'hall-rainwater')
  gutter(rain,{path:[[-w/2-.021,h-.116,.092],[w/2+.021,h-.116,.092]]})
  for(const k of sides){
    const x=k*(w/2-.353)
    downpipe(rain,{path:[[x,h-.431,.274],[x,9.059,.274],[x,8.907,.121],
      [x,5.146,.121],[x,5.008,.257],[x,4.601,.257],[x,4.424,.121],[x,.164,.121],[x,.058,.263]]})
    const f=face(west,x,.322)
    f.box(0,.041,0,.331,.074,.309,old)
    for(let i=-4;i<=4;i++)f.box(i*.029,.084,0,.014,.014,.236,iron)
  }
  const g=retain(room,'teaching-rooms')
  g.box(0,5.011,0,w-.683,.247,d-.612,wood)
  g.box(0,.134,0,w-.694,.213,d-.678,wood)
  g.box(0,9.634,0,w-.734,.244,d-.701,plaster)
  g.box(0,2.579,3.562,.161,4.891,7.098,plaster)
  g.box(0,2.584,-.192,w-.72,4.891,.184,plaster)
  for(const k of sides)for(const x of [-3.423,3.423])schoolLamp(g,x,k*3.533,4.891,3.744)
}

function classrooms(p){
  const g=retain(p,'classroom')
  g.box(0,.129,10.687,16.33,.202,7.584,wood)
  g.box(0,4.194,10.687,16.328,.162,7.584,wood)
  g.box(0,7.277,10.687,16.328,.194,7.584,plaster)
  g.box(0,3.646,14.631,16.33,7.668,.413,stone)
  for(const k of sides){
    g.box(k*2.715,3.658,10.687,.189,7.582,7.584,plaster)
    g.box(k*8.071,3.621,10.687,.186,7.46,7.584,plaster)
  }
  for(const room of [-5.407,0,5.407]){
    schoolLamp(g,room,10.714,4.123,3.214)
    schoolLamp(g,room,10.714,7.176,6.218)
    g.box(room,2.104,14.401,3.517,1.247,.094,wood)
    g.box(room,2.11,14.334,3.413,1.139,.051,frame)
    for(let i=0;i<4;i++)for(const j of [-1,0,1]){
      const x=room+1.47*j,z=8.162+i*1.283
      g.box(x,.903,z,1.228,.073,.489,wood,0,0,-.102)
      g.box(x,.646,z-.497,1.183,.069,.287,wood)
      for(const k of sides){
        const u=x+k*.517
        g.beam(u,.228,z-.147,u,.887,z+.139,.083,iron)
        g.beam(u,.228,z-.548,u,.611,z-.468,.073,iron)
        g.box(u,.241,z-.239,.103,.074,.867,iron)
      }
    }
  }
}

export function centralGirls(p){
  const model=building(p,{id:'new-inn-hall/central-girls',width,depth:29.73,eaves:9.83,wall:stone,
    source,period:1909,outline:outline.map(v=>p.survey(...v)),
    inferred:'Rear and side lights, playground doors, furniture, ironwork and bell fittings.'})
  const f=wall(model,'forecourt',face(p,0,recess,pi),16.33,7.37)
  classroomWall(f)
  p.block(0,10.665,16.33,8.31)
  pitch(p,0,7.37,10.665,16.33,8.31,2.97,slates,stone)
  classrooms(p)
  hall(model,p)
  for(const k of sides)pavilionSides(model,p,k)
  schoolGate(model,p)
  cupola(placed(p,0,10.665,pi,10.34))
}
