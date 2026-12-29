import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {samples,sweep,revolve} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {shelter} from './gwrApproachLevels.js'

// Belsten, 'A Station Cab-Inspector’s Report Book', JRCHS 92, p.36
// dates the provision of shelter to about 1907. No view pins the hut
// down. Set it back into the fence, facing the file at the booking hall.
// POX0150583 (Broad Street, 1911) supplies a local example of the low
// panelled sides, much glass, short ventilators and folded hipped roof.
const green=material('paint','#42594d'),trim=material('paint','#738575')
const oak=material('wood','#8e6743'),dark=material('wood','#624530')
const lead=material('lead','#636968')
const iron=material('iron','#323533'),brass=material('brass','#bd9550')
const cream=material('paint','#e2d6b6')
const {bay}=shelter,w=4*bay,d=2*bay,head=2.496
export const shelterEnds=[shelter.v-w/2,shelter.v+w/2]
const sill=stockSection('cab-sill',[[-.5,-.5],[.232,-.5],[.251,-.356],[.31,-.356],
  [.34,-.5],[.456,-.5],[.5,-.386],[.5,.204],[.378,.311],[-.5,.5]])
const bead=stockSection('cab-bead',[[-.5,-.5],[.214,-.5],[.447,-.287],[.5,-.052],
  [.487,.123],[.312,.376],[.046,.5],[-.5,.5]])

function panels(f,x,y,b,h){
  f.box(x,y,0,b,h,.032,green)
  for(const k of sides){
    f.box(x+k*(b/2-.023),y,0,.046,h,.081,trim)
    f.box(x,y+k*(h/2-.033),0,b-.092,.066,.081,trim)
    for(const j of sides){
      f.box(x,y+k*(h/2-.078),j*.024,b-.092,.024,.016,bead(trim),j<0?pi:0)
      f.box(x+k*(b/2-.055),y,j*.026,.018,h-.161,.021,trim)
    }
  }
}

function pane(f,x,y,z,w,h,tilt=0){
  clearPane(face(f,0,z+.13),x,y,w,h,tilt)
  clearPane(face(f,0,z-.13,pi),-x,y,w,h,-tilt)
}

function window(f,x,open){
  const span=bay-.097
  panels(f,x,.562,span,.874)
  f.box(x,1.027,.014,span+.013,.061,.179,sill(trim))
  f.box(x,1.995,0,span,.063,.108,trim)
  for(const k of sides){
    const a=x+k*span/4
    // The high hopper opens inwards, sheltered from the drip. Set
    // the two brass quadrants under the ends of the moving rail.
    const angle=open?.21:0
    pane(f,a,2.177,-.031-.15*Math.sin(angle),span/2-.048,.288,-angle)
    for(const j of sides){
      const u=a+j*(span/4-.018)
      f.box(u,2.177,-.031-.15*Math.sin(angle),.036,.302,.046,green,0,0,-angle)
      f.box(u-j*.022,2.177,-.025-.15*Math.sin(angle),.009,.276,.012,cream,0,0,-angle)
    }
    f.box(a,2.311,-.031-.284*Math.sin(angle),span/2,.032,.048,green)
    f.cyl(a,2.032,-.061,.007,.007,.078,brass,8,pi/2)
    if(open)f.beam(a+k*.204,2.287,-.095,a+k*.204,2.321,-.012,.008,brass)
    // Slide back one half of the centre light. From the shelf the
    // driver has a direct view of the next cab without an opaque pane.
    const xx=open?x+span/4:a,z=.018*k
    pane(f,xx,1.509,z,span/2-.059,.835)
    for(const j of sides){
      f.box(xx+j*(span/4-.016),1.509,z,.034,.907,.034,green)
      f.box(xx+j*(span/4-.037),1.509,z+.009,.009,.831,.009,cream)
      f.box(xx,1.509+j*.433,z,span/2,.043,.034,green)
      f.box(xx,1.509+j*.407,z+.009,span/2-.064,.009,.01,cream)
    }
    f.box(xx-.168,1.175,z-.022,.025,.088,.011,brass)
    f.cyl(xx-.169,1.177,z-.042,.006,.006,.078,brass,8)
    for(const j of sides)f.cyl(xx-.168,1.177+j*.034,z-.033,.006,.006,.025,brass,8,0,pi/2)
  }
  for(const y of [1.064,1.96])for(const z of [-.039,.04])
    f.box(x,y,z,span,.015,.008,brass)
}

function entrance(f,x){
  // A ledged half-glazed leaf folded inside against the end wall.
  const g=face(f,x-.489,-.065,pi/2)
  panels(g,.485,.579,.97,.87)
  for(const j of sides){
    g.box(.485+j*.45,1.601,0,.07,1.22,.061,trim)
    pane(g,.485+j*.208,1.578,0,.396,1.054)
    g.box(.485,1.58+j*.57,0,.967,.076,.063,trim)
  }
  g.box(.485,1.584,0,.038,1.063,.046,green)
  g.obstacle(.49,0,.98,.066)
  for(const y of [.343,1.952]){
    g.cyl(0,y,-.032,.014,.014,.136,iron,12)
    g.ball(0,y+.077,-.032,.014,.014,.014,brass)
    g.box(.036,y,-.035,.072,.103,.006,iron)
    for(const a of [-.036,0,.036])g.ball(.055,y+a,-.039,.005,.005,.003,brass)
  }
  for(const k of sides){
    g.box(.91,1.012,.039*k,.049,.166,.005,brass)
    g.cyl(.91,1.054,.056*k,.017,.017,.038,brass,12,0,pi/2)
    g.ball(.91,1.054,.088*k,.032,.032,.026,brass)
    g.ball(.91,.974,.042*k,.005,.011,.003,iron)
  }
  f.box(x,2.276,0,1.026,.13,.104,green)
  f.box(x,.117,.021,1.045,.022,.221,oak)
  for(const j of [-1,0,1])f.box(x,.129,.068+j*.019,1.032,.003,.009,brass)
}

function side(model,id,plane,n,front=false){
  const width=n*bay
  const f=model.elevation(id,plane,{width})
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*bay,door=front&&!i
    f.part('bay-'+i,{kind:door?'entrance':'window',x,y:1.217,z:0,width:bay,height:2.246,depth:.18})
    if(door)entrance(f,x)
    else{
      window(f,x,front&&i===2||id==='south'&&!i)
      f.obstacle(x,0,bay,.103)
    }
    f.box(x-bay/2,1.179,0,.097,2.47,.097,green)
    f.box(x-bay/2,1.238,.049,.058,2.143,.009,trim)
    for(const y of [.242,.936,2.28])f.ball(x-bay/2,y,.058,.008,.008,.005,brass)
  }
  f.box(0,2.392,0,width+.096,.125,.142,green)
  f.box(0,2.352,.071,width+.087,.028,.02,bead(trim))
  if(front)f.sign('CAB  STAND',0,2.397,.074,1.395,.085,green.tint,cream.tint)
}

function cover(f){
  const a=w/2+.206,b=d/2+.206,rise=.834,peak=head+rise
  roofPlanes(f,{wings:[{width:2*a,depth:2*b,y:head,rise,hip:b}],colour:lead,
    thickness:.055,lining:'#aa8a62'})
  // Fold sheet joints up from the eaves. The outer pair dies into
  // the hips. The roof lining and short principal rafters remain open.
  for(const k of sides){
    const g=face(f,0,b*k,k<0?pi:0)
    for(let i=-3;i<=3;i++){
      const x=i*bay/2,h=Math.min(b,a-Math.abs(x))
      g.beam(x,head+.005,0,x,head+.005+rise*h/b,-h,.014,lead)
      g.beam(x,head-.072,0,x,head-.072+rise*h/b,-h,.069,oak)
    }
    g.box(0,head-.087,0,a*2,.134,.051,green)
    g.box(0,head-.019,.028,a*2+.015,.017,.028,bead(trim))
    const e=face(f,k*a,0,k*pi/2)
    e.box(0,head-.087,0,b*2-.053,.134,.051,green)
    e.box(0,head-.019,.028,b*2+.034,.017,.028,bead(trim))
    for(const j of [-1,0,1]){
      const z=j*bay/2,h=b-Math.abs(z)
      e.beam(z,head+.004,0,z,head+.004+rise*h/b,-h,.014,lead)
      e.beam(z,head-.073,0,z,head-.073+rise*h/b,-h,.067,oak)
    }
    f.box(k*bay,head-.126,0,.098,.117,d,oak)
  }
  f.box(0,peak-.123,0,w-d,.146,.082,oak)
  f.cyl(0,peak+.009,0,.031,.031,w-d+.057,lead,12,pi/2)
}

function inside(f){
  // Tea and reading matter are known at the Broad Street stand. A
  // shelf here, with the cups kept between two battens, is an analogy.
  const back=placed(f,0,-d/2+.324,0,.112)
  for(const x of [-1.69,-.562,.562,1.69]){
    back.box(x,.193,0,.077,.39,.433,green)
    back.box(x,.41,-.242,.059,.79,.037,dark)
    for(const k of sides)back.beam(x,.152,.08,x+k*.243,.379,.08,.047,dark)
  }
  for(const x of [-bay,0,bay]){
    back.box(x,1.441,-.272,.041,.096,.017,iron)
    for(const k of sides)back.ball(x,1.441+.037*k,-.264,.005,.005,.004,brass)
    back.cyl(x,1.446,-.224,.007,.007,.088,brass,10,0,pi/2)
    back.ball(x,1.451,-.177,.012,.014,.012,brass)
  }
  back.obstacle(0,0,w-.174,.48)
  for(let i=-1;i<=1;i++){
    back.box(0,.403,i*.143,w-.183,.043,.139,oak)
    back.box(0,.641+i*.144,-.215,w-.183,.134,.034,oak)
  }
  const g=face(f,w/2-.259,.024,-pi/2)
  g.box(0,.917,0,1.947,.044,.399,oak)
  g.obstacle(0,0,1.947,.4)
  for(const k of sides){
    g.beam(k*.646,.559,-.176,k*.646,.895,.162,.036,iron)
    g.box(k*.902,.952,0,.035,.029,.394,dark)
  }
  for(let j=0;j<3;j++){
    const q=face(g,-.532+.184*j,.02,-.39+.63*j)
    revolve(q,reliefColour('#ded4ba','paint'),[[.939,.027],[.946,.029],[.961,.039],
      [1.021,.043],[1.023,.039],[.96,.034],[.952,.024]],{steps:24,range:48,caps:true,creases:[3,4]})
    sweep(q,reliefColour('#d6ceb5','paint'),samples(12,t=>[.039+.029*Math.sin(pi*t),.989+.022*Math.cos(pi*t),0]),
      samples(8,t=>[.005*Math.cos(2*pi*t),.005*Math.sin(2*pi*t)],true),
      {closed:true,smooth:true,up:[0,0,1],range:48})
  }
  for(let i=0;i<2;i++){
    const q=face(g,.481,-.013,.069-.23*i),h=.94+i*.043
    q.box(0,h+.021,0,.239,.036,.291,'#c9b288')
    for(const k of sides)q.box(0,h+.021+.019*k,0,.247,.004,.3,i?'#734538':'#423f3a')
    q.box(-.122,h+.021,0,.008,.043,.3,i?'#734538':'#423f3a')
  }
}

export function cabShelter(p){
  const facade=placed(p,shelter.u,shelter.v,-pi/2,0)
  const model=building(facade,{id:'gwr-station/cab-shelter',period:1907,width:w,depth:d,eaves:head,
    wall:green,storeys:1,roof:{kind:'hipped',rise:.834},
    source:'Belsten, JRCHS 92, p.36, shelter provided about 1907. Local analogue POX0150583, Broad Street 1911.',
    inferred:'Position, fixed timber construction, size, finish, wording, openings, bench and tea shelf.'})
  const f=retain(face(facade,0,-d/2),'cab-shelter')
  f.footprint(0,0,w,d)
  f.box(0,-.047,0,w+.082,.281,d+.082,dark)
  for(let i=0;i<16;i++)f.box(0,shelter.floor-.0115,(i-7.5)*.14,w,.023,.136,oak)
  side(model,'rank',face(f,0,d/2),4,true)
  side(model,'north',face(f,-w/2,0,-pi/2),2)
  side(model,'yard',face(f,0,-d/2,pi),4)
  side(model,'south',face(f,w/2,0,pi/2),2)
  cover(f)
  inside(f)
}
