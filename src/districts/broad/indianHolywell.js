import {face,sides,pi} from '../../architecture/range.js'
import {column} from '../../architecture/classical/orders.js'
import {reliefColour} from '../../architecture/materials.js'
import {consoleBracket,carving,flower,blade,ornamentBand} from '../../architecture/ornament/relief.js'
import {course} from '../../architecture/geometry/moulding.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {scroll} from '../../architecture/ornament/heraldry.js'
import {ash,stone,trim,honey,lead,iron,ledge,lip,cornice,windowGroup,pendant,rim,rect} from './indianBays.js'

const {sin,cos}=Math
const small=lip.map(([x,y])=>[x*.48,y*.594])
const panel=[[0,0],[.006,.009],[.009,.011],[.014,.011],[.017,.018],[.024,.018],[.028,0]]
const paleIron=reliefColour('#464b48','iron')
function shaft(f,x){
  const p=face(f,x,0)
  p.box(0,3.317,.071,.39,3.589,.198,stone)
  p.box(0,1.34,.046,.462,.688,.232,stone)
  p.obstacle(0,.078,.457,.166)
  for(const [b,h] of [[1.916,1.177],[3.655,.774]]){
    rim(p,rect(0,b,.207,h,.164),panel,honey,true)
  }
  const g=carving(p,{y:3.373,z:.166,colour:trim})
  g.oval(0,0,.017,.129,.129,.021,16)
  flower(g.child(0,0,.033,.147),8)
  consoleBracket(p,{y:4.421,z:.128,size:.879,colour:trim})
  ledge(p,0,5.201,.619,cornice,.424)
  p.box(0,5.324,.193,.549,.173,.518,ash)
  p.box(0,5.607,.193,.467,.446,.484,stone)
  ledge(p,0,5.763,.53,lip,.331)
  p.box(0,5.843,.192,.578,.081,.558,stone)
  column(p,{y:5.883,z:.194,height:3.757,radius:.187,order:'ionic',drums:4,colour:honey,trim})
  p.box(0,9.789,.18,.541,.312,.537,stone)
  ledge(p,0,9.637,.569,lip,.416)
  ledge(p,0,9.889,.684,cornice,.412)
  p.box(0,10.245,.129,.473,.261,.406,stone)
  p.box(0,11.556,.078,.263,2.371,.254,ash)
  rim(p,rect(0,10.461,.152,1.916,.203),panel,trim,true)
  ledge(p,0,12.491,.369,lip,.123)
  p.box(0,12.836,.126,.43,.481,.369,stone)
  ledge(p,0,13.076,.546,cornice,.232)
}

function grilled(f,x){
  const p=face(f,x,.092)
  p.box(0,.591,.012,.358,.234,.038,iron)
  for(let j=-3;j<=3;j++)p.box(j*.046,.591,.031,.008,.233,.012,lead)
  for(let j=-2;j<=2;j++)p.box(0,.591+j*.043,.032,.357,.009,.011,lead)
  rim(p,rect(0,.466,.358,.24,.035),panel,honey,true)
}

// Each projecting arc has its own radii for stool, jambs and transoms.
// Leave the high field of the narrow stair nearly blind. On the east
// end carry a pair of flat lights up on either side of the bow.
function bow(f,id,x,w,sag,b,top,tiers,lights,{stair=false}={}){
  const radius=w*w/(8*sag)+sag/2,angle=Math.asin(w/(2*radius)),z=sag-radius
  const chord=t=>[radius*sin(t),z+radius*cos(t)]
  const width=2*radius*sin(angle/lights)
  const path=y=>samples(21,t=>{
    const [u,d]=chord((2*t-1)*angle)
    return [u,y,d]
  })
  const p=face(f,x,0)
  f.aperture({x,width:w,base:b,top,part:id})
  f.part(id,{x,y:(b+top)/2,kind:'bay',width:w,height:top-b,lights,projection:sag})
  for(let i=0;i<lights;i++){
    const theta=angle*((2*i+1)/lights-1)
    const r=radius*cos(angle/lights)
    const q=face(p,r*sin(theta),z+r*cos(theta),theta)
    const facelet=f.elevation(id+'-'+i,q,{base:b,top,skin:true,width:width+.031,wall:ash})
    const h=stair?1.31:top-b-.265
    windowGroup(facelet,'light',0,b+.138,width-(stair?.379:.106),h,{lights:1,levels:tiers,hood:false})
  }
  for(const [y,sec] of [[b-.109,lip],[top-.068,lip],...tiers.map(y=>[y-.046,small])])
    course(p,trim,path(y),sec)
  function spandrel(low,high){
    const arc=path(low)
    loft(p,honey,[arc,arc.map(([u,,v])=>[u,high,v])],{closed:true,caps:true,smooth:true})
  }
  if(b<7){
    spandrel(5.272,b)
    course(p,trim,path(5.185),cornice)
    spandrel(top,9.899)
    course(p,trim,path(9.86),cornice)
  }else{
    spandrel(10.01,b)
    spandrel(top,13.102)
    course(p,trim,path(13.078),cornice)
  }
}

function archOrder(f,c,left){
  const p=face(f,c,0)
  const columns=left?[-2.192,-1.348,1.348,2.192]:[-2.451,-.817,.817,2.451]
  for(const x of columns){
    shaft(p,x)
    if(left){
      const q=face(p,x,0)
      q.box(0,13.413,.127,.396,.312,.367,stone)
      ledge(q,0,13.539,.481,lip,.207)
    }
  }
  for(const k of sides){
    grilled(p,1.754*k)
    if(left){
      windowGroup(f,'east-wing-'+k,c+k*1.781,2.118,.454,2.529,{lights:1,levels:[3.509],hood:false})
      p.cyl(k*1.787,9.051,.053,.178,.178,.152,ash,24,0,pi/2)
      p.cyl(k*1.787,9.051,.119,.144,.144,.033,stone,24,0,pi/2)
      ledge(p,k*1.772,6.337,.416,small)
    }
  }
  if(left){
    windowGroup(f,'east-end',c,2.118,2.175,2.529,{lights:4,levels:[3.509],paired:true,hood:false})
    windowGroup(f,'east-top',c,10.879,2.061,1.416,{lights:4,hood:false})
    bow(f,'east-bow',c,1.283,.412,6.221,9.374,[7.423,8.519],3)
    for(const k of sides)windowGroup(f,'east-flanking-'+k,c+.891*k,6.354,.357,2.889,
      {lights:1,levels:[7.423,8.519],hood:false})
  }else{
    for(const i of [-1,0,1]){
      const x=c+1.634*i
      windowGroup(f,'hall-base-'+i,x,2.118,1.102,2.529,{paired:!i,levels:[3.509],hood:false})
      windowGroup(f,'hall-head-'+i,x,6.349,1.138,2.878,{levels:[8.093],hood:false})
      if(i)windowGroup(f,'hall-upper-'+i,x,10.869,1.138,1.488,{hood:false})
    }
    const g=carving(p,{y:11.477,z:.081,colour:honey})
    g.oval(0,0,.059,.521,.694,.175,20)
    g.oval(0,0,.178,.461,.612,.141,24)
    g.tube(samples(36,t=>[.381*cos(pi*t*2),.555*sin(pi*t*2),.291],true),.027,{loop:true})
    for(const k of sides){
      scroll(g.child(.314*k,.329,.224,.758,k*.206),{side:k})
      blade(g.child(k*.116,-.571,.251,.42,-k*.421),{veins:false})
    }
    flower(g.child(0,.049,.304,.377),8)
  }
  pendant(p,0,4.916,.105,.774,left?1.21:.812)
  ledge(p,0,5.209,5.025,cornice,.123)
  ledge(p,0,9.894,5.112,cornice,.118)
  ornamentBand(p,{kind:'dentil',count:43,width:5.011,y:9.698,z:.071,height:.094,depth:.074,colour:honey})
  gable(f,c,left)
}

function gable(f,x,left){
  const p=face(f,x,0),a=left?1.137:1.439,high=left?14.479:15.619
  // East attic has a straight-sided pediment. The middle pilasters
  // climb past the cornice and sweep into the little square dormer.
  const outline=left?[[-a,13.261],[-a,high],[0,high+.87],[a,high],[a,13.261]]:
    [[-2.467,13.254],[-2.467,13.421],[-2.142,13.557],[-1.777,13.948],[-1.403,14.562],
      [-1.242,15.036],[-1.242,high],[1.242,high],[1.242,15.036],[1.403,14.562],
      [1.777,13.948],[2.142,13.557],[2.467,13.421],[2.467,13.254]]
  const g=carving(p,{z:-.328,colour:honey,range:660})
  const b=left?13.484:14.322,h=left?.733:.943
  const hole=[[-.479,b],[.479,b],[.479,b+h],[-.479,b+h]]
  g.contour([0,.572].map(z=>({path:outline,holes:[hole],z})))
  if(b<14.031)f.aperture({x,base:b,width:.967,top:Math.min(b+h,14.031),part:'attic'})
  const q=f.elevation(left?'east-gable':'hall-gable',face(p,0,.244),{base:13.23,top:high,width:2*a})
  windowGroup(q,'attic',0,b,.958,h)
  rim(p,outline.map(([u,v])=>[u,v,.238]),[[0,0],[.024,.019],[.037,.055],[.047,.083],
    [.055,.084],[.058,.115],[.109,.115],[.114,-.115]],trim)
  ledge(p,0,high-.092,left?2.325:2.819,cornice,.204)
  for(const k of sides){
    const x=(left?.829:.941)*k
    p.box(x,high-.626,.221,.248,1.197,.198,stone)
    ledge(p,x,high-.224,.371,lip,.311)
  }
  if(left)flower(g.child(0,high+.329,.581,.41),8)
  else pendant(p,0,13.433,.342,1.192,.814)
}

function gasLight(f,x){
  const p=face(f,x,0),y=4.027,d=.732
  p.box(0,y-.274,.019,.079,.309,.083,iron)
  p.beam(0,y-.285,.031,0,y-.055,d,.039,iron)
  p.beam(0,y-.339,.026,0,y-.453,d*.51,.037,iron)
  p.beam(0,y-.453,d*.51,0,y-.093,d*.793,.031,iron)
  p.cyl(0,y-.046,d,.071,.042,.14,iron,12)
  p.cyl(0,y+.205,d,.235,.132,.418,{gas:'#e6c67d'},4,0,0,pi/4)
  for(const k of sides)for(const j of sides)p.beam(k*.095,y,d+j*.095,k*.166,y+.403,d+j*.166,.015,iron)
  p.cyl(0,y+.435,d,.257,.255,.051,iron,4,0,0,pi/4)
  p.cyl(0,y+.518,d,.078,.257,.137,iron,4,0,0,pi/4)
  p.ball(0,y+.634,d,.054,.097,.054,iron)
}

function area(f,x){
  // Lattice guard to the narrow area under the western bow.
  const p=face(f,x,0),r=1.12
  for(const y of [.209,.358,.884,.973])p.box(0,y,.609,2*r,.031,.035,iron)
  for(const k of sides){
    for(const y of [.209,.358,.884,.973])p.box(k*r,y,.316,.035,.031,.594,iron)
    for(let j=0;j<=2;j++)p.box(k*r,.543,.146+.231*j,.037,.856,.037,iron)
    p.ball(k*r,1.022,.607,.042,.057,.042,iron)
  }
  p.box(0,.138,.308,2*r,.082,.613,iron)
  p.obstacle(0,.299,2*r,.597)
  for(let i=-4;i<=4;i++){
    const u=.249*i
    p.box(u,.544,.608,.019,.857,.019,iron)
    const g=carving(p,{x:u,y:.623,z:.61,colour:paleIron})
    for(const k of sides)g.tube(samples(26,t=>{
      const a=2*pi*t
      return [k*(.116+.106*sin(a)),.247*cos(a),0]
    },true),.009,{loop:true})
  }
}

export function holywell(f,pipe){
  // Stations from the party wall. Street View OLIGUyKUguj8O7OAivrbTQ
  // and j7GVzg4xbLk7e0VtYjE4Rw (2026-04): working from 45 there are
  // four close shafts, the stair slit, then four evenly spaced shafts.
  const start=-f.w/2,at=u=>start+u
  for(const [y,sec] of [[.433,lip],[1.579,lip],[5.191,cornice],[9.872,cornice],
    [13.078,cornice],[13.944,lip]])ledge(f,start+9.041,y,18.082,sec)
  for(const [x,w] of [[at(2.511),5.022],[at(11.849),5.441]]){
    for(let i=0;i<5;i++)f.box(x,.025+i*.349,.017,w,.336,.177,ash)
  }
  archOrder(f,at(2.521),true)
  archOrder(f,at(11.813),false)
  for(const x of [at(7.084),at(14.602)])pipe(f,x)
  const stairs=at(6.023),west=at(15.751)
  {
    const x=at(8.079)
    windowGroup(f,'centre-base',x,2.132,1.163,2.591,{levels:[3.509]})
    windowGroup(f,'centre',x,6.343,1.263,2.892,{levels:[8.083]})
    windowGroup(f,'centre-attic',x,10.849,1.147,1.432)
    grilled(f,x)
  }
  for(const k of sides)windowGroup(f,'stair-'+k,stairs+k*.429,2.573,.278,1.397,{lights:1})
  bow(f,'stair-bow',stairs,1.846,.231,6.134,9.337,[],2,{stair:true})
  bow(f,'stair-upper',stairs,1.233,.216,10.918,12.441,[],2)
  windowGroup(f,'west-base',west,2.083,1.211,2.594,{levels:[3.509],paired:true,hood:false})
  bow(f,'west-bow',west,1.688,.338,6.188,9.38,[7.423,8.487],3)
  windowGroup(f,'west-attic',west,10.889,1.428,1.432,{lights:3})
  for(const x of [stairs,west])pendant(f,x,4.891,.115,.911,.88)
  gasLight(f,at(5.041))
  area(f,west-.071)
}
