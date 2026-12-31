// Furnishing choices for Kate Kempson's beerhouse in July 1911. The
// compartment walls, chimney breasts and surviving door are set out
// in eagleInterior from Insall (2024), pp.49, 62, 66–67. No inventory
// of the loose fittings is known. The papers, personal effects, hearth
// furniture and counter stock are staged, with no later literary display.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {picture} from '../../architecture/sittingRoom.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {tradePrint} from '../../architecture/tradePrint.js'

const oak=material('wood','#805036'),dark=material('wood','#492e23'),elm=material('wood','#ac784a')
const brass=material('brass','#c0904f'),iron=material('iron','#373634'),copper=material('brass','#af5b32')
const bright=reliefColour('#d2aa68','polishedBrass'),china=reliefColour('#d9c9a4','glaze')
const blue=reliefColour('#235865','glaze'),grey=reliefColour('#50504b','iron')
const round=samples(9,t=>[Math.cos(2*pi*t),Math.sin(2*pi*t)],true)

function rod(f,colour,r,path,up=[0,0,1]){
  sweep(f,colour,path,round.map(([u,v])=>[u*r,v*r]),{closed:true,up,smooth:true,range:65,caps:true})
}
function turn(f,colour,x,y,z,profile){
  revolve(f,colour,profile.map(([h,r])=>[y+h,r]),{x,z,steps:20,caps:true,range:68})
}

// Shallow brass change saucer. Copper pennies lie against the rolled edge.
export function changeDish(f,x,y,z){
  turn(f,bright,x,y,z,[[0,.049],[.006,.066],[.016,.081],[.02,.079],[.013,.065],[.006,.045]])
  for(const [u,v,h] of [[-.026,.013,.008],[.016,-.023,.008],[.022,.012,.008],[.009,-.011,.01]]){
    f.cyl(x+u,y+h,z+v,.015,.015,.002,copper,18)
    f.cyl(x+u,y+h+.0013,z+v,.012,.012,.001,brass,18)
  }
}

export function matchStand(f,x,y,z){
  turn(f,china,x,y,z,[[0,.036],[.006,.049],[.017,.051],[.042,.045],[.058,.026],[.062,.027],
    [.065,.022],[.064,.018],[.018,.017]])
  for(let i=0;i<6;i++){
    const h=y+.013+i*.005,r=.052-i*i*.0002
    f.cyl(x,h,z,r,r,.002,iron,24)
  }
  for(let i=0;i<8;i++){
    const a=2.4*i,u=.021*Math.cos(a),v=.021*Math.sin(a),h=.088+.007*(i%3)
    f.beam(x+u*.34,y+.036,z+v*.34,x+u,y+h,z+v,.003,elm)
    f.ball(x+u,y+h,z+v,.0024,.0036,.0024,'#883d29')
  }
}

// A used clay pipe and tobacco pouch on one table. On another, a
// small bound account book held open by a pencil at the inner margin.
export function tabletop(f,width,side,back){
  const t=placed(f,0,0,0,.7545)
  if(back){
    matchStand(t,.166,0,.561)
    changeDish(t,.29,0,.434)
  }else if(side>0){
    const p=face(t,.278,.57,-.19)
    p.box(0,.006,0,.238,.012,.147,dark)
    for(const k of sides){
      p.box(k*.057,.017,0,.109,.014,.135,'#e6d6af',0,-k*.048)
      for(let j=0;j<7;j++)p.box(k*.056,.026,.016*j-.05,.086,.001,.001,'#977d61',0,-k*.048)
    }
    p.cyl(-.004,.028,0,.004,.004,.17,elm,7,0,pi/2)
    p.cyl(-.004,.028,.091,.001,.004,.012,iron,7,0,pi/2)
    changeDish(t,.065,0,.647)
  }else{
    const p=face(t,.239,.56,.24)
    p.ball(.019,.019,-.045,.091,.02,.054,'#472a1b')
    p.box(.019,.038,-.047,.13,.006,.053,'#6a3d23')
    p.ball(.02,.043,-.029,.007,.003,.007,brass)
    turn(p,china,-.09,0,.047,[[0,.009],[.012,.012],[.039,.018],[.042,.017],[.042,.012],[.021,.007]])
    p.cyl(-.09,.036,.047,.013,.013,.002,iron,12)
    p.beam(-.086,.013,.047,.113,.006,.043,.009,material('tile','#dfcdad'))
    matchStand(t,-.048,0,.648)
  }
  // Beaded ends under the planks; a pair of plugged fastenings on
  // each bearer. The pegs are set flush with the scrubbed top.
  for(const k of sides){
    t.box(0,-.032,.523+k*.218,width,.013,.017,oak)
    for(const i of sides)t.cyl(i*width*.33,.0004,.523+k*.127,.006,.006,.001,oak,9)
  }
}

// A narrow painted border ending against the architraves, above a
// washable coloured lower wall. No reproduction of the modern panelling.
function roomWall(f,w,n,art){
  const paint=material('paint',n?'#515f4d':'#8a5140')
  f.box(0,.548,.004,w,1.096,.009,paint)
  f.box(0,.072,.017,w,.144,.032,dark)
  const mould=profile().projection(.011).cavetto(.012,.014).fillet(.019).astragal(.006)
  for(const y of [1.076,2.361])course(f,reliefColour(oak.tint,'glaze'),[[-w/2,y,.002],[w/2,y,.002]],mould.points,{range:68})
  const count=Math.round(w/.113)
  for(let i=0;i<count;i++)tradePrint(f,'paper',w*((i+.5)/count-.5),2.527,.005,w/count,.225,n)
  f.box(0,2.651,.013,w,.027,.027,paint)
  if(art){
    picture(f,0,1.739,.001,art,.739,2.393)
    clearPane(face(f,0,.22),0,1.739,.61,.427)
  }
}

function ironwork(f,x,y,z){
  f.box(x,y,z,.053,.127,.008,iron)
  for(const k of sides)f.cyl(x,y+k*.047,z+.006,.006,.006,.009,brass,9,0,pi/2)
  f.cyl(x,y,z+.027,.014,.014,.049,brass,12,0,pi/2)
  f.ball(x,y,z+.059,.035,.035,.027,brass)
}

// The first peg takes a felt hat by its band. Cant the crown out
// enough for the back of the brim to sit flat against the wall.
function feltHat(f){
  const ring=(h,r)=>samples(28,t=>{
    const a=2*pi*t
    return [-2.122+.905*r*Math.cos(a),1.593+r*Math.sin(a)-h*.116,
      -3.859+h+r*.116*Math.sin(a)+.013*Math.cos(a*2)]
  },true)
  const section=(c,parts)=>loft(f,reliefColour(c),parts.map(([h,r])=>ring(h,r)),{caps:true,range:54})
  section('#3f3b38',[[-.011,.107],[.005,.145],[.016,.15],[.018,.149],[.012,.116],
    [.014,.099],[.08,.095],[.104,.086],[.122,.062],[.127,.021]])
  section('#262224',[[.016,.101],[.041,.1],[.045,.098]])
  f.box(-2.113,1.494,-3.834,.045,.012,.026,iron,-.04)
}

export function parlourWalls(f){
  roomWall(face(f,-4.541,-3.297),1.721,0,1)
  roomWall(face(f,-1.683,-3.945),1.406,1,0)
  feltHat(f)
  for(const k of sides){
    const side=face(f,k<0?-3.668:-2.342,-1.215,k*pi/2)
    // The first partition has a panelled foot. Only paper its plaster.
    picture(side,0,1.777,.001,k<0?2:3,.86,2.359)
    clearPane(face(side,0,.22),0,1.777,.738,.532)
    side.box(0,2.36,.018,1.785,.041,.035,oak)
    const g=face(f,k<0?-3.61:-2.4,-1.215,-k*pi/2)
    for(const d of sides)g.box(0,1.124+d*.063,.087,1.786,.013,.019,elm)
    for(const z of [-2.115,-3.245])for(const y of [.22,1.871]){
      const x=k<0?-3.61:-2.4
      f.cyl(x,y,z+(z< -3?.043:-.043),.009,.009,.132,iron,10)
      f.ball(x,y+.072,z+(z< -3?.043:-.043),.012,.012,.012,brass)
    }
  }
  const stair=face(f,-3.944,-4.767,pi/2)
  ironwork(stair,.218,1.006,.131)
  for(const y of [.239,1.667]){
    stair.box(1.184,y,.134,.303,.034,.014,iron)
    for(let j=0;j<3;j++)stair.ball(1.088+j*.107,y,.143,.006,.006,.005,brass)
  }
  const passage=face(f,-3.61,-3.594,pi/2)
  passage.box(0,1.354,.063,.446,.636,.019,dark)
  tradePrint(passage,'landscape',0,1.354,.075,.384,.299,3)
  // A framed print below the cornice over the rear doorway.
  const back=face(f,-4.045,-10.15)
  picture(back,0,1.543,0,0,.728,2.183)
  back.box(0,2.184,.016,.983,.036,.044,oak)
}

export function shelfStock(f){
  for(const k of sides){
    const x=-.736+k*.102
    turn(f,china,x,2.098,.111,[[0,.06],[.007,.069],[.031,.071],[.164,.068],[.177,.064]])
    turn(f,k<0?blue:reliefColour('#815332','glaze'),x,2.098,.111,
      [[.169,.07],[.185,.07],[.207,.046],[.223,.033],[.249,.032],[.252,.038],[.261,.038]])
    f.cyl(x,2.364,.111,.027,.028,.016,elm,14)
  }
  for(let i=0;i<6;i++)turn(f,i%3?china:blue,.195,2.098+i*.014,.108,
    [[0,.049],[.004,.056],[.017,.081],[.021,.083],[.023,.081],[.01,.052]])
  matchStand(f,-.208,1.024,.109)
}

export function gasTrim(f,x,y,z,top){
  turn(f,bright,x,top-.085,z,[[0,.017],[.013,.027],[.027,.029],[.042,.053],[.056,.066],[.065,.045]])
  turn(f,reliefColour('#e1d8c0','render'),x,top-.042,z,[[0,.084],[.008,.102],[.015,.099],[.029,.128],
    [.034,.156],[.041,.157]])
  turn(f,bright,x,y,z,[[.082,.076],[.091,.078],[.097,.068],[.114,.065],[.141,.048],[.152,.036],[.17,.019]])
  for(const k of sides){
    f.cyl(x+k*.066,y+.104,z,.007,.007,.033,brass,9,pi/2)
    f.ball(x+k*.083,y+.104,z,.008,.009,.011,brass)
  }
  if(top-y>.456){
    f.cyl(x+.031,y+.28,z,.009,.009,.158,brass,10,pi/2)
    f.cyl(x+.103,y+.28,z,.028,.028,.011,iron,12,pi/2)
  }
}

// Cold grate in July. The ash shovel hangs just inside the fender.
// On the narrow shelf one of the pots has been put to use for spills.
export function fireGoods(f,north){
  const enamel=north?blue:reliefColour('#903e25','glaze')
  for(const k of sides){
    for(let i=0;i<6;i++){
      const y=.106+i*.122
      for(const d of sides)f.cyl(k*.309,y+d*.042,.287,.009,.009,.006,brass,12,0,pi/2)
      f.cyl(k*.309,y,.293,.014,.014,.007,material('tile',north?'#296758':'#983621'),10,0,pi/2)
      f.ball(k*.309,y,.296,.006,.006,.005,brass)
    }
    f.box(k*.497,.058,.42,.029,.051,.264,iron)
    for(const z of [.354,.545])turn(f,bright,k*.495,.03,z,
      [[0,.023],[.024,.022],[.033,.014],[.085,.014],[.091,.021],[.106,.021],[.115,.014],[.124,.008]])
  }
  f.box(0,.056,.545,.981,.049,.02,iron)
  rod(f,bright,.011,[[-.495,.116,.316],[-.495,.116,.545],[.495,.116,.545],[.495,.116,.316]],[0,1,0])
  for(let j=-8;j<=8;j++){
    f.cyl(j*.057,.093,.545,.005,.005,.034,brass,8)
    f.ball(j*.057,.058,.557,.008,.008,.003,brass)
  }
  for(let j=-5;j<=5;j++)f.box(j*.033,.858,.324,.018,.018,.012,brass,0,pi/4)
  f.box(-.494,.636,.293,.051,.087,.079,iron)
  rod(f,grey,.009,[[-.531,.106,.396],[-.504,.468,.366],[-.494,.683,.334]])
  turn(f,bright,-.494,.673,.334,[[0,.017],[.014,.019],[.021,.009],[.073,.015],[.095,.022],[.113,.01]])
  f.box(-.53,.102,.414,.089,.103,.016,iron,0,-.081,-.218)
  const shelf=placed(f,0,.336,0,1.025)
  const x=north?.389:-.357
  turn(shelf,enamel,x,0,0,[[0,.048],[.012,.054],[.04,.06],[.149,.048],[.161,.052],[.167,.048],[.166,.043],[.032,.033]])
  turn(shelf,china,x,0,0,[[.106,.054],[.119,.053],[.13,.052]])
  for(let i=0;i<11;i++){
    const a=i*2.4,u=Math.cos(a),v=Math.sin(a),h=.237+.043*Math.sin(i*.91)
    shelf.beam(x+.014*u,.091,.014*v,x+.051*u,h,.051*v,.008,i%3?'#dacaab':'#c69e5a')
  }
  const b=-x
  turn(shelf,bright,b,0,0,[[0,.05],[.006,.059],[.014,.058],[.038,.022],[.043,.026],[.049,.024],[.069,.016],
    [.156,.012],[.17,.021],[.182,.024],[.189,.042],[.196,.043],[.2,.024],[.222,.019]])
  shelf.cyl(b,.252,0,.014,.015,.084,'#e2cfaa',12)
  shelf.cyl(b,.296,0,.002,.002,.008,iron,7)
  if(north){
    matchStand(shelf,-.23,0,0)
  }else{
    picture(face(f,0,.253),0,1.783,.001,0,.837,2.38)
    f.box(0,2.38,.27,1.343,.042,.046,dark)
    clearPane(face(f,0,.473),0,1.783,.71,.504)
  }
}
