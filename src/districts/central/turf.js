// Turf Tavern, 10 St Helen's Passage, 1913. Oxford History, Holywell
// Street, Pubs, gives both ways in. OS north and Minn POX0103878
// (Aug 1912) for the covered way, shutters and drain. NHLE 1369443
// describes plaster over timber, slate, a brick shaft with stone base,
// sashes, one pair of shaped lights and a boxed-out north bar window.
// Its station in the short free part of that wall is inferred. CAMRA
// Oxford pub map (2015) describes the low beamed front room. No period
// interior found. The cross screen, fittings and joist heights are choices.
import {placed} from '../../core/placement.js'
import {face,pi,sides,stack,brick,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {halfCurtain,picture} from '../../architecture/sittingRoom.js'
import {front,depth,rise,sideDoor,landing,going,drops} from '../../survey/turf.js'
import {frame,edge,brass,old,black,ebony,pipe,finish,turned} from '../north/lambCabinet.js'
import {world,angle} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {turfBar} from './turfBar.js'
import {furnish} from './turfRoom.js'

const oak=material('wood','#5c3825'),dark=material('wood','#39261e'),deal=material('wood','#95643e')
const plaster=material('render','#efe0bd'),green=material('paint','#23473e'),cream=material('paint','#eee4ca')
const stone=material('ashlar','#b3a48a'),half=2.965,ceiling=2.245
const lead=material('lead','#696b68'),iron=material('iron','#383631')
const pine=material('paint','#d2c6a7'),tar=material('paint','#35352e')
const shade=material('paint','#192e29'),gold=material('brass','#e3b967')
const lower=profile(-.011,0,.00035).projection(.024).beak(.009,.004).fillet(.008)
  .cymaReversa(.018,.021).astragal(.004).projection(.008).fillet(.011).points

function screw(f,x,y,z,metal=old,r=.006){
  f.cyl(x,y,z+.001,r,r,.003,metal,12,0,pi/2)
  f.box(x,y,z+.003,r*1.46,.0015,.001,black,0,.49)
}

// Carry the drip round both ends of a board. The stop is on the
// plaster, so that even at a grazing angle there is no open section.
function hood(f,y,w,d,c,section=lower){
  const a=w/2
  course(f,finish(c),[[-a,y,0],[-a,y,d],[a,y,d],[a,y,0]],section,{range:185})
}

// Minn's downpipe is tight against the plaster. Lose the shoe in a
// small trapped gully between the foot of the wall and the pale flags.
function pipeHead(g){
  const f=face(g,-.237,0),low=groundLevel(f,0,.125)+.058
  const h=5.022-low
  f.cyl(0,low+h/2,.063,.042,.042,h,black,12)
  for(const y of [.416,2.788,4.857]){
    turned(f,0,y-.046,.063,iron,[[0,.042],[.006,.05],[.01,.05],[.014,.047],
      [.067,.051],[.07,.054],[.089,.054],[.093,.051],[.093,.043]])
    f.box(0,y,.022,.194,.038,.022,black)
    for(const k of sides)screw(f,k*.08,y,.033,black,.01)
  }
  // POX0103878: paired pipes with the collars at different levels.
  // Set the narrower one behind the line of the open shutters.
  f.cyl(.118,low+h/2,.045,.028,.028,h,iron,12)
  for(const y of [.319,2.921,4.722]){
    f.cyl(.118,y,.045,.036,.033,.061,black,12)
    f.cyl(.118,y+.03,.045,.039,.039,.008,iron,12)
    f.box(.151,y,.016,.091,.023,.024,iron)
    screw(f,.184,y,.028)
  }
  const hopper=([y,a,b])=>[[-a,y,.009],[a,y,.009],[a,y,b],[-a,y,b]]
  loft(f,finish(iron),[[4.962,.055,.115],[5.008,.062,.129],[5.092,.144,.209],
    [5.145,.144,.209],[5.15,.154,.219],[5.169,.154,.219],[5.169,.141,.207],
    [5.132,.138,.204],[5.084,.137,.201],[5.013,.049,.105]].map(hopper),{smooth:false,range:185})
  hood(f,5.089,.285,.208,black,[[0,0],[.008,.003],[.009,.013],[0,.016]])
  // The feed above the photograph is inferred. Turn a short lead
  // spout out from the gable over the lip of the hopper.
  f.box(0,5.249,.008,.171,.131,.021,lead)
  pipe(f,[[0,5.253,.013],[0,5.248,.083],[0,5.209,.133],[0,5.123,.133]],.038,lead)
  for(const k of sides)screw(f,k*.067,5.247,.019,iron,.006)
  f.box(0,low,.144,.279,.019,.281,black)
  for(let j=-3;j<=3;j++)f.box(.034*j,low+.014,.145,.014,.009,.254,'#5b5951')
}

// The yard lamp is inferred. Suspend it below the fascia in the
// narrow pier so the light falls on the stone and the brass strip.
function lamp(g){
  const p=face(g,.9,0)
  p.box(0,2.127,.025,.097,.382,.045,black)
  p.box(0,2.274,.223,.038,.043,.441,black)
  pipe(p,[[0,1.966,.047],[0,2.147,.182],[0,2.269,.32]],.015,black,[1,0,0])
  p.cyl(0,2.258,.426,.097,.135,.064,black,8)
  p.cyl(0,2.121,.426,.116,.081,.216,{gas:'#ffda97',burner:3},8)
  p.cyl(0,2.002,.426,.093,.051,.025,black,8)
  p.ball(0,1.98,.426,.018,.021,.018,brass)
  for(const k of sides)for(const j of sides)
    p.beam(k*.056,2.007,.426+j*.056,k*.082,2.235,.426+j*.082,.011,black)
  for(const k of sides){
    screw(p,0,2.127+k*.155,.048,old,.012)
    const cheek=face(p,k*.024,.204,k*pi/2)
    const volute=samples(21,t=>{
      const a=t*2.42*pi,r=.061*(1-.82*t)
      return [-k*(.056+Math.sin(a)*r),2.194+Math.cos(a)*r,0]
    })
    pipe(cheek,volute,.005,black,[0,0,1])
    cheek.ball(...volute.at(-1),.008,.008,.008,old)
  }
  for(let i=0;i<8;i++){
    const q=face(p,0,.426,(i+.5)*pi/4)
    q.box(0,2.248,.117,.097,.006,.013,old)
    q.box(0,2.008,.081,.069,.006,.01,old)
    for(const j of [-1,0,1])q.box(j*.019,2.285,.094,.009,.018,.004,black)
    q.beam(.044,2.237,.105,.031,2.006,.075,.005,old)
  }
  turned(p,0,2.278,.426,iron,[[0,.097],[.022,.1],[.028,.103],[.033,.103],
    [.039,.069],[.059,.046],[.082,.042],[.086,.057],[.092,.058],[.103,.022]])
  turned(p,0,2.379,.426,old,[[0,.017],[.012,.012],[.022,.018],[.035,.007]])
}

// The passage pier hides the old side-door station. Bring the jamb
// north of its corner, leaving the chimney between the door and light.
function door(f,x,w,h,side){
  const g=face(f,x,0),d=side?landing:.38
  f.door({id:'door',x,width:w,height:h,sill:rise,kind:'clear',walkThrough:'left',
    trim:cream.tint,paint:side?oak.tint:green.tint})
  if(side){
    // The passage falls away from the yard. Set two intermediate flags
    // before the continuous paving is laid through the arch.
    const line=[g.survey(0,0),g.survey(0,1)]
    for(const [i,drop] of drops.entries()){
      const z=d+going*i,y=rise-drop
      g.box(0,y-.153,z+going/2,w+.204,.306,going,stone)
      layFlag(...world(...g.survey(0,z+going/2)),g.yaw-angle,w+.204,going,0,line,
        y-groundLevel(g,0,z),y-groundLevel(g,0,z+going))
    }
  }
  const leaf=face(g,-w/2+.036,-.046-(w-.012)/2,pi/2)
  for(const k of sides){
    clearPane(face(leaf,0,.13*k,k<0?pi:0),0,rise+.731*h,.63*(w-.012),.376*h)
    const a=k*(w/2+.04)
    g.box(a,rise+h/2,-.283,.08,h,.248,oak)
    g.box(a,rise+h/2,-.414,.115,h,.034,dark)
    g.cyl(a,rise+h/2,-.432,.01,.01,h,deal,10)
  }
  g.box(0,rise+h+.042,-.282,w+.213,.084,.292,oak)
  g.obstacle(-w/2+.036,-.046-(w-.012)/2,.064,w-.012)
  g.box(0,rise-.162,(d-.406)/2,w+.19,.324,d+.406,stone)
  g.box(0,rise+.002,-.229,w,.005,.072,old)
  for(let i=-3;i<=3;i++)g.cyl(i*.127,rise+.005,-.228,.006,.002,.002,brass,8)
}

function pane(g,w,h,z){
  for(const k of sides)clearPane(face(g,0,z+k*.13,k<0?pi:0),0,0,w,h)
}

// Two faces of the same rebate. A mitred putty slope outside and a
// much narrower quirk and ovolo on the timber side of the glass.
const putty=[[0,.001],[.007,.001],[.012,.014],[.012,.018],[0,.018]]
const bead=[[0,-.022],[.009,-.022],[.009,-.017],[.006,-.016],[.006,-.014],
  [.01,-.013],[.011,-.011],[.01,-.009],[.008,-.008],[.003,-.008],[0,-.006]]
function rebate(p,w,h,rows,col){
  const a=w/2-.025,b=h/2-.039
  for(let i=0;i<rows;i++){
    const l=i?h*(i/rows-.5)+.01:-b,u=i===rows-1?b:h*((i+1)/rows-.5)-.01
    const path=[[-a,l,0],[-a,u,0],[a,u,0],[a,l,0]]
    for(const section of [putty,bead])sweep(p,finish(section===putty?pine:col),path,section,
      {up:[0,0,1],loop:true,closed:true,range:95})
  }
}

function casementIron(p,w,h,side,shaped){
  // The shaped heads in the list entry are undated within the later
  // wall. Cut a depressed arch into the head of each separate light.
  if(shaped){
    const a=w/2-.019,y=h/2-.037
    const arch=samples(26,t=>[-(a-.009)*Math.cos(t*pi),y-.159+.143*Math.sin(t*pi)])
    carving(p,{colour:oak}).slab([...arch,[a,y-.159],[a,y],[-a,y],[-a,y-.159]],.004,.024,.002)
    pipe(p,arch.map(([x,y])=>[x,y,.027]),.005,oak,[0,0,1])
    // Minn POX0103875 shows small rectangular quarries at the other
    // end of the passage. Their use in this older pair is conjectural.
    for(const k of sides){
      const x=k*(a-.009)/3
      p.box(x,-.016,.004,.007,2*y-.032,.008,lead)
      p.box(x,-.016,.009,.003,2*y-.032,.003,iron)
    }
    for(const v of [-1,0,1]){
      const b=v*h/3
      p.box(0,b,.004,2*a-.015,.007,.008,lead)
      p.box(0,b,.009,2*a-.015,.003,.003,iron)
      for(const k of sides)p.ball(k*(a-.009)/3,b,.009,.006,.006,.004,lead)
    }
  }
  for(const k of sides){
    const a=side*(w/2+.006),b=k*(h/2-.155)
    p.cyl(a,b,.042,.008,.008,.103,black,10)
    for(const j of sides){
      p.cyl(a,b+j*.052,.042,.01,.01,.006,iron,12)
      const x=a+j*.029
      p.box(x,b,.032,.052,.034,.005,iron)
      for(const v of sides)screw(p,x+v*.014,b,.035,old,.0037)
    }
  }
  const u=-side*(w/2-.007)
  p.box(u,0,-.035,.032,.09,.013,old)
  for(const k of sides)screw(face(p,0,-.042,pi),-u,k*.032,0,brass,.0045)
  p.cyl(u,0,-.056,.013,.016,.035,brass,12,0,pi/2)
  const handle=samples(19,t=>{
    const a=t*1.78*pi,r=.036*(1-.72*t)
    return [u+side*(.042+Math.sin(a)*r),-.078-Math.cos(a)*r,-.082]
  })
  pipe(p,[[u,0,-.071],[u-side*.013,-.046,-.082],...handle],.006,brass,[0,0,1])
  p.ball(...handle.at(-1),.01,.01,.009,old)
}

function sashHardware(g,w,h){
  for(const k of sides){
    const a=k*(w/2-.044)
    g.box(a,0,-.014,.021,h,.028,pine)
    g.cyl(a,0,.001,.004,.004,h,cream,9)
    g.box(a,0,-.094,.019,h,.012,cream)
    const x=k*(w/2-.076)
    g.cyl(x,h*.227,-.155,.0035,.0035,h*.422,'#ae9468',8)
    g.cyl(x,h*.429,-.139,.016,.016,.011,old,12,pi/2)
    const lift=k*(w/2-.208),y=-h/2+.094
    g.box(lift,y,-.151,.101,.031,.007,old)
    for(const j of sides)screw(face(g,0,-.155,pi),-lift+j*.041,y,0,brass,.0035)
    pipe(g,[[lift-.031,y,-.152],[lift-.027,y-.005,-.179],[lift+.027,y-.005,-.179],
      [lift+.031,y,-.152]],.006,brass)
  }
  g.box(0,0,-.127,.092,.018,.061,old)
  g.cyl(0,.018,-.134,.017,.022,.025,brass,12)
  g.beam(0,.031,-.134,.063,.038,-.185,.013,brass)
  g.ball(.064,.039,-.186,.012,.011,.012,brass)
}

function boxSill(g,w,h,z,col){
  const y=-h/2
  hood(g,y-.009,w+.058,.045,col,[[0,0],[.016,-.002],[.026,-.004],[.028,.019],[.024,.024],[0,.03]])
  hood(g,y-.107,w+.19,.131,stone,[[0,0],[.009,.002],[.009,.009],[.016,.015],
    [.016,.028],[.023,.028],[.024,.018],[.035,.018],[.041,.027],[.041,.047],[.036,.051],[0,.054]])
  const a=w/2+.023
  for(const k of sides){
    g.box(k*a,0,.012,.042,h+.059,.036,col)
    g.cyl(k*(a+.019),0,.029,.005,.005,h+.059,col,9)
    for(const v of sides)screw(g,k*a,v*(h/2-.047),.03,iron,.004)
  }
  hood(g,h/2+.011,w+.085,.024,col)
  if(!z)return
  // Square north box. Turn the lining round to the bare wall and
  // carry the lead over the back fillet. Keep the cover seam proud.
  for(const k of sides){
    g.box(k*(w/2+.043),0,-.5*z,.063,h+.042,z,green)
    g.box(k*(w/2+.084),0,-z+.017,.038,h+.242,.037,green)
    for(const y of [-h/2+.075,h/2-.075])screw(g,k*(w/2+.024),y,.036)
  }
  for(const a of [-.71,0,.71]){
    g.box(a,h/2+.144,-z/2,.027,.013,z+.201,lead,0,0,.109)
    g.cyl(a,h/2+.154,-z/2,.008,.008,z+.201,lead,10,0,pi/2+.109)
  }
  g.box(0,h/2+.191,-z+.009,w+.233,.089,.018,lead)
  g.box(0,h/2+.076,.103,w+.251,.049,.013,lead)
  g.cyl(0,h/2+.056,.108,.008,.008,w+.251,lead,10,pi/2)
}

// The two sashes slide in different planes. Return the beads onto the
// sides of the box, where a drinker looks almost parallel to the glass.
function lights(f,id,x,y,w,h,n,{casement=false,projection=0,shaped=false}={}){
  f.opening({id,x,y,width:w,height:h,kind:casement?'casement':'sash',lights:n,rows:casement?3:4,
    trim:casement?oak:cream},()=>{
    const g=placed(f,x,projection,0,y),col=casement?oak:cream
    for(const k of sides){
      g.box(k*(w/2-.033),0,-.091,.068,h,.185,col)
      g.box(0,k*(h/2-.037),-.09,w-.108,.075,.18,col)
      g.box(k*(w/2+.027),0,-.409-projection,.075,h+.136,.057,oak)
      g.box(0,k*(h/2+.033),-.405-projection,w+.141,.064,.065,oak)
    }
    g.box(0,-h/2-.043,-.155-projection/2,w+.207,.085,.65+projection,stone,0,0,.042)
    g.box(0,-h/2-.013,-.306-projection/2,w+.172,.041,.336+projection,deal)
    boxSill(g,w,h,projection,col)
    if(projection){
      g.box(0,h/2+.037,-projection-.15,w,.078,.304,oak)
      for(const k of sides){
        g.box(k*(w/2+.049),0,-projection/2,.103,h+.18,projection,green)
        g.box(k*(w/2+.027),-.043,0,.092,h+.151,.061,green)
      }
      g.box(0,h/2+.036,-projection/2,w+.234,.092,projection+.127,green)
      g.box(0,h/2+.112,-projection/2,w+.309,.051,projection+.212,material('lead','#67615d'),0,0,.109)
      g.box(0,-h/2-.121,-projection/2,w+.161,.146,projection,green)
      for(const a of [-.8,0,.8])g.beam(a,-h/2-.506,-projection,a,-h/2-.16,-.062,.083,oak)
    }
    const pitch=(w-.122)/n
    for(let i=0;i<n;i++){
      const a=pitch*(i-(n-1)/2)
      for(const k of casement?[0]:sides){
        const l=casement?h-.138:(h-.105)/2,b=k*(h-.167)/4,z=-.089+k*.028
        const p=placed(g,a,z,0,b)
        pane(p,pitch-.025,l-.036,0)
        rebate(p,pitch,l,casement?3:2,col)
        for(const j of sides){
          p.box(j*(pitch/2-.013),0,0,.027,l,.056,col)
          p.box(0,j*(l/2-.02),0,pitch,.04,.061,col)
          p.box(j*(pitch/2-.03),0,.016,.008,l-.076,.017,col)
        }
        for(const v of casement?[-l/6,l/6]:[0]){
          p.box(0,v,0,pitch,.021,.042,col)
          p.box(0,v,-.023,pitch,.012,.009,col)
        }
        if(casement)casementIron(p,pitch,l,Math.sign(a),shaped)
      }
    }
    if(!casement)sashHardware(g,w,h)
  })
}

function floors(f){
  const boards=['#92643e','#896044','#996f4a','#956849'].map(c=>material('wood',c))
  const paving=['#ad9a7e','#a7967e','#b9a68b','#ae9f8b'].map(c=>material('ashlar',c))
  f.box(0,-.263,-5.83,2*half,.478,10.88,dark)
  // Flags lead from one door to the other, beyond them are deal boards.
  for(let i=0;i<12;i++){
    const z=-.4-(i+.5)*.46
    for(let j=0;j<10;j++){
      const x=half*((j+.5)/5-1)
      f.box(x,-.012,z,half/5-.005,.024,.455,paving[(3*i+j+Math.floor(j/3))%4])
    }
  }
  for(let i=0;i<35;i++){
    const a=1.2+(i%5)*.8,z=-5.92-(i+.5)*.153
    for(const [x,w] of [[-half+a/2,a],[a/2,2*half-a]])
      f.box(x,-.012,z,w-.003,.024,.15,boards[(i+Math.floor(w))%4])
  }
  f.box(0,ceiling+.075,-5.83,2*half+.13,.15,10.96,plaster)
}

// Thin chamfers keep the underside of the summer visible against the
// narrower joists. Stop the braces at the screen and the dresser.
const stations=[.433,2.767,5.586,7.99,9.097,11.223]
function frameRoom(f){
  for(const [i,d] of stations.entries()){
    f.box(0,2.155,-d,5.944,.19,.221,dark)
    f.box(0,2.05,-d,5.944,.023,.173,dark)
    for(const k of sides){
      f.box(0,2.061,-d+k*.095,5.944,.028,.028,oak,0,0,pi/4)
      if(i===2||i===3||i===1&&k>0)continue
      f.box(k*2.916,1.03,-d,.098,2.06,.167,oak)
      f.beam(k*2.906,1.651,-d,k*2.51,2.085,-d,.094,oak)
      for(const h of [1.688,1.75])f.cyl(k*2.858,h,-d,.011,.011,.032,deal,9,0,pi/2)
    }
    if(i){
      const span=d-stations[i-1]-.22
      for(let j=-6;j<=6;j++)f.box(j*.441,2.202,-d+.11+span/2,.08,.089,span,oak)
    }
  }
}

function screen(f){
  for(const k of sides){
    const p=face(f,k*1.893,-7.99)
    p.obstacle(0,0,2.144,.12)
    p.box(0,.503,0,2.144,1.006,.089,oak)
    for(let i=-1;i<=2;i++)p.box(i*.684-.342,1.525,0,.06,1.037,.097,oak)
    for(let i=-1;i<=1;i++){
      const q=face(p,i*.684,0)
      pane(placed(q,0,0,0,1.527),.679,1.016,0)
      for(const j of sides){
        q.box(j*.092,1.526,0,.018,1.026,.031,deal)
        q.box(0,1.526+j*.287,0,.635,.019,.032,deal)
        const a=face(q,0,j*.044,j>0?0:pi)
        frame(a,0,.546,0,.514,.717,deal,.031)
        a.box(0,.544,.003,.498,.698,.01,ebony)
        a.box(0,.542,.011,.441,.641,.019,oak)
      }
    }
    for(const y of [.087,.983,2.016])p.box(0,y,0,2.148,.083,.143,dark)
    p.box(0,1.041,0,2.148,.034,.194,deal)
    p.box(-k*1.018,1.016,0,.11,2.034,.137,dark)
  }
}

function dado(p,l,r){
  const w=r-l,n=Math.round(w/.14)
  p.box((l+r)/2,.342,.005,w,.684,.014,dark)
  for(let i=0;i<n;i++)p.box(l+w*(i+.5)/n,.338,.019,w/n-.004,.676,.023,green)
  p.box((l+r)/2,.068,.036,w,.136,.051,ebony)
  p.box((l+r)/2,.68,.028,w,.047,.059,oak)
  edge(p,(l+r)/2,.665,.057,w)
}

export function turfTavern(wall,cover){
  const inn=streetRange({id:'holywell/turf',period:1913,from:front[0],to:front[1],depth,eaves:5.172,
    source:'OS 25-inch. Minn POX0103878, August 1912. Historic England 1369443.',
    inferred:'Room divisions, glazing arrangement, position of doors, service and fittings.',
    roof:{kind:'pitched',cover,rise:2.457},wall,gableEnds:sides,workroom:{openRoof:true}})
  const {front:g,rear,right,left}=inn
  stack(g,2.67,7.291,-5.83,3,brick)
  const plinth=[[2.003,7.831,-6.198],[2.003,7.831,-5.462],[3.337,7.831,-5.462],[3.337,7.831,-6.198]]
  const bed=profile(-.006,0,.0008).projection(.062).ovolo(.014,.019).fillet(.037)
    .scotia(.014,.024).astragal(.008).projection(.019).fillet(.054).weather(.072,.052).points
  course(g,finish(stone),plinth,bed,{loop:true,range:380})
  fascia(g)
  footing(left,-depth/2-.043,depth/2+.043)
  footing(g,-g.w/2,-.687)
  footing(g,.687,g.w/2)
  footing(rear,.736,g.w/2)
  // Minn shows a darker but continuous rendered foot in the alley.
  // Keep the wall thin behind the rainwater pair and out of the steps.
  const skirt=material('render','#a69984'),length=depth-sideDoor-.63
  right.box((depth-length)/2,-.246,.003,length,.966,.014,skirt)
  right.box((depth-length)/2,.242,.005,length,.021,.011,skirt,0,0,.209)
  for(const i of [1,2,4])anchor(left,depth/2-stations[i],rise+2.155)
  for(const k of sides)jetty(face(g,k*1.684,0))
  chambers(right)
  for(const x of [1.071,4.089])shutters(right,x)
  gutter(g,-g.w/2,g.w/2,5.09)
  down(g,g.w/2-.183,5.09)
  gutter(rear,.668,g.w/2,5.09)
  down(rear,g.w/2-.202,5.09)
  door(g,0,1.018,2.071,false)
  door(right,sideDoor-5.83,.934,2.012,true)
  lamp(g)
  pipeHead(right)
  for(const [i,k] of sides.entries()){
    lights(g,'bar-'+i,k*2.051,1.454,1.629,1.337,3)
    halfCurtain(face(g,k*2.051,-.138),0,.833,1.52,.316)
  }
  lights(right,'bar-0',1.071,1.411,1.313,1.26,2,{casement:true,shaped:true})
  lights(right,'bar-1',4.089,1.411,1.313,1.26,2,{casement:true})
  lights(rear,'north',1.927,1.46,1.944,1.229,4,{projection:.299})
  for(const p of [g,rear,left,right]){
    const thickness=p===g?.4:p===rear?.385:g.w/2-half
    // Stop the hidden ends at the return leaves. Running the lining
    // through to the arris leaves exposed strips on both gables.
    const width=p===g||p===rear?p.w-left.cut.leaf-right.cut.leaf:p.w-g.cut.leaf-rear.cut.leaf
    lineWall(p,{base:-.38,top:rise+ceiling+.01,depth:thickness-p.cut.leaf,width,material:plaster})
    wallPiers(p,thickness)
  }
  const f=placed(g,0,0,0,rise)
  floors(f)
  frameRoom(f)
  screen(f)
  const east=face(f,half,-5.83,-pi/2),west=face(f,-half,-5.83,pi/2)
  dado(west,-5.43,-2.65)
  dado(west,1.56,5.445)
  dado(east,-5.445,-.368)
  dado(east,1.96,5.43)
  const south=face(f,0,-.4,pi)
  dado(south,-half,-.614)
  dado(south,.614,half)
  dado(face(f,0,-11.275),-half,half)
  for(const [p,x,i,w] of [[west,-4.23,0,.919],[west,4.12,1,1.13],[east,3.989,2,.836],
    [face(f,0,-11.275),1.625,3,1.139]]){
    picture(p,x,1.488,.004,i,w,1.989)
    clearPane(face(p,x,.253),0,1.488,w-.132,w*.763-.127)
  }
  turfBar(face(f,-1.305,-5.28,pi/2))
  furnish(f,east)
  return inn
}

// The south fascia is a reconstruction. Set out the capitals on a
// hundred-unit cap height, including the fine return on the R. Keep the
// two counters open to the painted bed. The dark offset is the shade
// line, the second cut a narrow arris to pick up the yard lantern.
const lowerSerif=[[1,0],[1,5],[11,7],[13,10],[13,90],[11,93],[1,95],[1,100]]
const arm=[[78,100],[80,75],[74,75],[68,88],[61,92],[34,92],[34,56],
  [51,56],[55,60],[58,69],[63,69],[63,35],[58,35],[55,44],[51,48],[34,48]]
const letters={
  K:[...lowerSerif,[46,100],[46,95],[36,93],[34,89],[34,48],[71,88],[70,93],[59,95],
    [59,100],[99,100],[99,95],[89,93],[83,87],[57,59],[91,9],[101,5],[101,0],
    [70,0],[42,44],[34,35],[34,10],[36,7],[46,5],[46,0]],
  L:[...lowerSerif,[49,100],[49,95],[37,93],[34,90],[34,10],[40,8],[59,8],[67,15],
    [76,33],[82,33],[79,0]],
  S:[[5,0],[5,35],[11,35],[17,20],[24,12],[33,8],[44,7],[55,10],[61,16],[62,22],
    [59,29],[52,34],[20,48],[10,55],[5,64],[4,75],[7,85],[13,93],[22,99],[34,101],
    [45,100],[61,95],[66,100],[71,100],[71,68],[65,68],[60,81],[51,90],[42,93],
    [30,93],[22,89],[18,81],[20,75],[27,70],[60,55],[71,46],[76,37],[77,25],
    [74,15],[67,7],[57,2],[46,-1],[32,-1],[15,5],[10,0]],
  O:samples(32,t=>[49+47*Math.cos(2*pi*t),50+51*Math.sin(2*pi*t)],true),
  P:[...lowerSerif,[54,100],[67,98],[77,93],[83,85],[85,76],[84,69],[80,61],[74,56],
    [62,51],[49,48],[34,47],[34,10],[38,7],[46,5],[46,0]],
  T:[[1,100],[87,100],[89,71],[83,71],[76,87],[68,92],[55,92],[55,10],[58,7],
    [70,5],[70,0],[18,0],[18,5],[30,7],[33,10],[33,92],[20,92],[12,87],[5,71],[-1,71]],
  U:[[0,100],[46,100],[46,95],[36,93],[33,89],
    ...samples(13,t=>[53-20*Math.cos(t*pi),32-21*Math.sin(t*pi)]),
    [73,85],[70,91],[59,95],[59,100],[95,100],[95,95],[85,91],[82,85],
    ...samples(17,t=>[47+35*Math.cos(t*pi),33-34*Math.sin(t*pi)]),
    [12,89],[9,93],[0,95]],
  R:[...lowerSerif,[54,100],[67,98],[77,93],[83,85],[85,76],[84,69],[80,61],
    [74,56],[62,51],[69,46],[86,15],[92,7],[99,5],[99,0],[67,0],[43,47],[34,47],
    [34,10],[38,7],[46,5],[46,0]],
  F:[...lowerSerif,...arm,[34,10],[37,7],[49,5],[49,0]],
  A:[[0,0],[0,5],[8,8],[13,15],[48,101],[57,101],[94,10],[98,7],[104,5],
    [104,0],[59,0],[59,5],[70,7],[71,11],[63,31],[29,31],[22,12],[24,8],[35,5],[35,0]],
  V:[[0,100],[46,100],[46,95],[35,92],[57,30],[80,88],[76,93],[67,95],[67,100],
    [101,100],[101,95],[93,92],[88,84],[52,-1],[43,-1],[10,91],[0,95]],
  E:[...lowerSerif,...arm,[34,12],[38,8],[59,8],[69,12],[79,29],[85,29],[81,0]],
  N:[[0,0],[0,5],[10,8],[13,15],[13,89],[8,93],[0,95],[0,100],[33,100],[80,36],
    [80,85],[77,92],[65,95],[65,100],[102,100],[102,95],[92,92],[89,85],[89,-1],
    [82,-1],[22,81],[22,15],[25,8],[37,5],[37,0]]
}
const counters={
  R:[[34,55],[44,55],[53,57],[59,62],[62,69],[62,81],[57,89],[50,92],[34,92]],
  O:samples(28,t=>[49+23*Math.cos(2*pi*t),50+44*Math.sin(2*pi*t)],true),
  A:[[32,39],[60,39],[46,75]]
}
counters.P=counters.R
function capitals(g,text,step,height,y,z,colour){
  for(let i=0;i<text.length;i++){
    const ch=text[i],path=letters[ch]
    if(!path)continue
    const holes=counters[ch]?[counters[ch]]:[]
    const x=(i-(text.length-1)/2)*step
    for(const k of [0,1]){
      const a=carving(g,{colour:k?colour:dark,range:185,
        transform:([u,v,d])=>[x+step*((u-48)/134+(1-k)*.034),y+height*((v-50)/100-(1-k)*.037),
          z+height*(d+k)/100]})
      if(holes.length)a.contour([{path,holes,z:0},{path,holes,z:k?3:1}])
      else a.slab(path,0,k?3:1,k?.74:0)
    }
  }
}
function fascia(f){
  const y=2.686,g=placed(f,0,0,0,y)
  g.box(0,0,.119,5.382,.482,.271,green)
  hood(g,-.247,5.38,.248,shade)
  hood(g,.197,5.38,.244,shade)
  hood(g,.252,5.48,.307,lead,[[-.01,0],[.012,-.004],[.017,-.008],[.021,-.008],
    [.021,.006],[.011,.011],[-.01,.013]])
  g.box(0,.257,.153,5.48,.014,.307,lead,0,0,.042)
  frame(g,0,0,.255,5.266,.366,shade,.025)
  frame(g,0,0,.255,5.193,.339,gold,.005)
  capitals(g,'TURF TAVERN',.363,.27,0,.255,gold)
  for(const k of sides){
    const a=face(g,k*2.281,.255)
    for(const j of sides){
      a.box(0,j*.017,.003,.435,.004,.004,gold)
      a.box(0,j*.041,.004,.043,.043,.006,gold,0,pi/4)
      a.ball(j*.229,0,.005,.009,.009,.005,gold)
      screw(g,k*2.667,j*.156,.255,brass,.009)
    }
    a.cyl(0,0,.008,.032,.032,.007,shade,20,0,pi/2)
    a.ball(0,0,.012,.02,.02,.006,gold)
  }
}

// At the turn from the passage one sees the underside of the jetties.
// Return the apron moulding on the skew and stop the hanging rolls of
// the lead cover at the chase. The measured bay keeps its own cheeks.
function jetty(p){
  const rail=y=>[[-1.131,y,0],[-1.024,y,.43],[1.024,y,.43],[1.131,y,0]]
  course(p,finish(pine),rail(3.059),lower,{range:185})
  course(p,finish(lead),rail(4.774),[[0,0],[.077,0],[.079,-.014],[.086,-.016],
    [.089,-.004],[.086,.018],[.076,.028],[0,.033]],{range:185})
  for(let j=-5;j<=5;j++){
    const x=j*.19
    p.box(x,3.091,.215,.187,.018,.43,pine)
    for(const z of [.042,.365])p.cyl(x,3.08,z,.004,.004,.006,iron,8)
  }
  p.box(0,4.868,.009,2.38,.115,.018,lead)
  for(const x of [-.68,0,.68]){
    p.cyl(x,4.831,.239,.012,.012,.484,lead,12,0,pi/2+.096)
    p.box(x,4.809,.47,.031,.019,.073,lead,0,0,.09)
  }
  for(const k of sides){
    const x=k*.809
    p.box(x,3.046,.226,.18,.045,.435,oak)
    for(const j of sides){
      const axis=x+j*.083
      const contour=samples(13,t=>[axis,2.938+.097*Math.sin(pi*t/2),.212+.192*t])
      pipe(p,contour,.009,deal,[1,0,0])
      screw(face(p,axis,.317,j*pi/2),0,3.01,0,black,.012)
    }
    p.box(x,3.01,.405,.174,.048,.047,oak)
    p.box(x,3.011,.43,.146,.026,.008,deal)
    screw(p,x,3.01,.434,iron,.01)
    const q=face(p,k*1.024,.431)
    q.cyl(0,3.948,0,.012,.012,1.421,pine,10)
    for(const v of sides)q.cyl(0,3.948+v*.683,0,.018,.018,.043,cream,10)
  }
}

// No west elevation found. Keep the wall to the narrow yard blind.
// Infer a low stone footing for the sill of the frame, with the
// projecting lime coat finished on a bellcast above its top course.
function footing(f,a,b){
  const w=b-a,x=(a+b)/2
  const faces=['#ac9b80','#b7aa91','#c6b69b','#b2a68f'].map(tint=>
    carving(f,{colour:material('weatheredAshlar',tint)}))
  const lengths=[.612,.39,.582,.455,.509,.686,.414]
  f.box(x,-.197,.014,w,1.148,.032,material('render','#918671'))
  for(const [i,[low,top]] of [[-.77,-.287],[-.287,-.063],[-.063,.173],[.173,.377]].entries()){
    let l=a,j=i*2
    while(l<b){
      const n=j%lengths.length,u=l+lengths[n],r=u>b-.229?b:u
      const depth=.014+(n%3)*.002,c=.006+(j%2)*.004
      faces[(i+j)%4].slab([[l+.005,low+.009],[r-.008,low+.005],[r-.004,top-.013],
        [r-.021,top-.005],[l+.005+c,top-.006],[l+.005,top-.019]],.028,depth,.004)
      l=r
      j++
    }
  }
  course(f,finish(stone),[[a,.37,0],[a,.37,.039],[b,.37,.039],[b,.37,0]],
    [[0,.009],[.007,.003],[.014,.005],[.014,.024],[-.033,.052],[-.039,.052]],{range:105})
}

// Dished square washers on the ends of the long cross beams. The
// short ears of the forged straps stand away from the plaster.
function anchor(f,x,y){
  const g=placed(f,x,0,0,y),strap=carving(g,{colour:iron})
  for(const k of sides){
    strap.slab([[-.022,0],[-.018,k*.213],[-.027,k*.255],[0,k*.286],[.027,k*.255],
      [.018,k*.213],[.022,0]],-.002,.018,.003)
    g.cyl(0,k*.248,.017,.008,.008,.006,black,9,0,pi/2)
  }
  strap.block(0,0,.016,.083,.083,.009,.003)
  g.cyl(0,0,.029,.033,.036,.011,black,14,0,pi/2)
  g.box(0,0,.049,.041,.041,.031,iron,0,.087)
  g.cyl(0,0,.067,.014,.014,.012,black,10,0,pi/2)
}

// A hollow cast gutter in socketed lengths. Roll the lip over the
// brackets and stop it against the outlet rather than burying a tube
// through the cornice. The rear run ends before the adjoining cottage.
function gutter(f,a,b,y){
  const span=b-a,n=Math.ceil(span/1.82)
  const arc=(r,s)=>samples(17,t=>[r*Math.cos(t*pi),-r*Math.sin(t*pi)-s])
  const section=[...arc(.069,0),...arc(.063,0).reverse()]
  for(let j=0;j<n;j++){
    const l=a+span*j/n,r=l+span/n
    sweep(f,finish(iron),[[l,y,.164],[r,y,.164]],section,{closed:true,caps:true,range:185})
    f.cyl((l+r)/2,y,.234,.008,.008,r-l,black,10,pi/2)
    if(j)sweep(f,finish(black),[[l-.022,y,.164],[l+.022,y,.164]],
      [...arc(.075,0),...arc(.069,0).reverse()],{closed:true,caps:true,range:185})
  }
  for(const x of [a,b])sweep(f,finish(iron),[[x-.005,y,.164],[x+.005,y,.164]],
    arc(.071,0),{closed:true,caps:true,range:185})
  for(let i=0;i<n*3;i++){
    const x=a+span*(i+.5)/(n*3)
    f.box(x,y-.084,.102,.036,.148,.019,black)
    screw(f,x,y-.135,.112,iron,.007)
    sweep(f,finish(black),[[x-.014,y,.164],[x+.014,y,.164]],
      [...arc(.078,.002),...arc(.069,0).reverse()],{closed:true,caps:true,range:185})
  }
}

function down(f,x,h){
  const p=face(f,x,0),base=groundLevel(f,x,.151)+.084
  p.cyl(0,(h+base-.23)/2,.096,.048,.048,h-base-.23,iron,14)
  pipe(p,[[0,h-.233,.096],[0,h-.138,.096],[0,h-.068,.159],[0,h,.159]],.047,black,[1,0,0])
  for(const v of [base+.409,h-2.47,h-.413]){
    turned(p,0,v,.096,black,[[0,.047],[.009,.058],[.016,.058],[.021,.055],
      [.082,.056],[.087,.061],[.101,.061],[.106,.053]])
    p.box(0,v+.05,.031,.205,.04,.059,iron)
    for(const k of sides)screw(p,k*.083,v+.05,.061,black,.009)
  }
  p.box(0,base-.018,.134,.243,.042,.275,iron)
  for(let j=-3;j<=3;j++)p.box(j*.029,base+.007,.156,.012,.01,.213,black)
}

// Keep the existing two shutter stations in holywellYards. The eyes
// pass over pintles fixed in the jamb, with the fastener at the foot.
function shutters(f,x){
  for(const k of sides){
    const p=face(f,x+k*.871,0)
    for(const j of [-1,0,1])p.box(j*.113,1.411,.112,.109,1.328,.013,tar)
    for(const y of [.927,1.847]){
      p.box(-k*.01,y,.126,.347,.038,.009,iron)
      for(const a of [-.125,-.026,.116])screw(p,k*a,y,.131,black,.006)
      const u=-k*.186
      p.cyl(u,y,.108,.014,.014,.119,black,10)
      p.cyl(u,y,.108,.021,.021,.054,iron,12)
      p.box(u,y-.043,.049,.029,.032,.121,iron)
      p.ball(u,y+.061,.108,.014,.009,.014,black)
    }
    p.box(k*.117,.702,.024,.051,.104,.051,black)
    p.cyl(k*.117,.702,.096,.011,.011,.129,black,10,0,pi/2)
    p.box(k*.117,.728,.166,.043,.127,.014,black,0,k*.27)
    screw(p,k*.117,.702,.174,old,.008)
  }
}

function chambers(f){
  // The projecting box above the nearer jamb in Minn's view is set
  // out from the rainwater pair. Only its underside is clearly seen.
  for(const [i,x] of [-.91,2.423].entries()){
    const d=i?0:.279
    f.opening({id:'chambers-'+i,x,y:3.857,width:1.344,height:1.387,lights:2,kind:'sash',
      rows:4,trim:cream},o=>{
      const p=face(f,x,d)
      p.box(0,o.y,0,o.width,o.height,.06,{window:{...o,rise:0}})
      for(const k of sides){
        p.box(k*.704,o.y,-d/2-.023,.072,1.55,d+.104,pine)
        p.cyl(k*.686,o.y,.032,.008,.008,1.414,cream,10)
      }
      hood(face(f,x,0),3.101,1.452,d+.029,pine)
      p.box(0,3.122,-d/2-.024,1.481,.084,d+.118,pine)
      p.box(0,4.621,-d/2-.021,1.516,.064,d+.131,lead,0,0,.119)
      if(d)for(let j=-3;j<=3;j++){
        p.box(j*.203,3.075,-.131,.2,.018,.32,oak)
        for(const z of [-.25,-.019])p.cyl(j*.203,3.065,z,.004,.004,.005,black,8)
      }
    })
  }
}

// POX0103878 shows the square board immediately below the small panes.
// Kelly's 1903 and 1907 (PubWiki, The Turf) and Oxford History, Holywell
// Street, Pubs (1914) bracket Alice Kate Allsop's name. The words on
// the smaller lower lines cannot all be read. Colour and type inferred.
export function turfPassage({front:f,rear,depth}){
  // Reuse the oak surround fitted by bathGarden. The title, name
  // and rules are all on one painted board behind the same rebate.
  const g=placed(f,0,0,0,3.158)
  g.box(0,0,.093,1.913,.787,.188,oak)
  g.box(0,0,.199,1.886,.766,.038,green)
  capitals(g,'TURF TAVERN',.141,.191,.177,.219,cream)
  capitals(g,'A K ALLSOP',.115,.126,-.058,.219,pine)
  for(const x of [-.454,-.224])g.cyl(x,-.112,.223,.009,.009,.005,cream,10,0,pi/2)
  frame(g,0,0,.219,1.796,.673,shade,.022)
  frame(g,0,0,.22,1.771,.651,pine,.004)
  for(const k of sides){
    g.box(k*.384,-.218,.222,.664,.005,.004,gold)
    for(const j of sides)screw(g,k*.947,j*.328,.235,old,.007)
  }
  g.box(0,-.217,.224,.044,.044,.007,gold,0,pi/4)
  hood(g,.409,1.932,.219,oak)
  hood(g,.455,1.988,.254,lead,[[0,0],[.021,-.004],[.028,.001],[.028,.008],[0,.014]])
  for(const p of [f,rear]){
    hood(p,3.589,1.859,.068,tar)
    hood(p,4.958,1.86,.072,tar)
    gutter(p,-p.w/2,p.w/2,5.115)
    for(const k of sides){
      p.cyl(k*.891,4.305,.009,.012,.012,1.303,oak,10)
      for(const h of [3.843,4.767]){
        p.box(k*.85,h,.02,.122,.033,.009,iron)
        p.cyl(k*.894,h,.031,.009,.009,.073,black,10)
        for(const j of sides)screw(p,k*(.833+j*.022),h,.025,black,.004)
      }
    }
    for(const k of sides){
      const x=k*(p.w/2-.717+.037)
      p.box(x,1.318,.012,.083,2.632,.075,oak)
      p.box(x,.251,.012,.096,.491,.091,tar)
      p.box(x,2.518,.032,.113,.116,.113,tar)
      for(const y of [.133,.365,2.507])screw(p,x,y,y>2?.089:.058,black,.009)
      p.beam(x,2.173,.035,x-k*.396,2.586,.035,.066,oak)
    }
  }
  for(const k of sides){
    const cheek=face(f,k*(f.w/2-.717),-depth/2,-k*pi/2)
    cheek.box(0,.153,0,depth,.304,.022,stone)
    cheek.box(0,.322,0,depth,.041,.028,oak)
    cheek.box(0,2.375,0,depth,.092,.038,oak)
    for(const a of [-.995,.142,1.174]){
      cheek.box(a,1.33,.002,.083,2.02,.022,oak)
      for(const y of [.379,2.298])screw(cheek,a,y,.013,black,.008)
    }
  }
}
