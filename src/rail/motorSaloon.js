import * as T from 'three'
import {crown} from './motorBody.js'
import {metalwork} from './metalwork.js'
import {mahogany,figuredOak,burrWalnut,cushion} from './coachFinish.js'
import {glass,parts,prints} from './coach.js'
import {placed} from '../core/placement.js'

const both=[-1,1],pi=Math.PI
const oak='#b87b46',teak='#834726',ebony='#3e241d',iron='#282325',brass='#d6a655',
  ivory='#fff2d7',leather='#46251b',nickel='#d3c6a7'

// Didcot No 93, P1260298 and P1260293, citytransport.info/Steam-MU.htm.
// Eight-pointed figure on a chocolate ground. Keep the same scale on
// a double seat and on the much longer bench under the windows.
function upholstery(repeat){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d')
  g.fillStyle='#341e20'
  g.fillRect(0,0,256,256)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    g.save()
    g.translate(16+i*32,16+j*32)
    g.fillStyle=(i+j)%2?'#eccba2':'#c39674'
    for(let n=0;n<8;n++){
      g.fillRect(-1.6,3,3.2,6.5)
      g.fillRect(-3,7,6,2)
      g.rotate(pi/4)
    }
    g.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(repeat,1)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return {fabric:new T.MeshLambertMaterial({map}),tint:'#ffffff'}
}
const cloth=upholstery(2),longCloth=upholstery(6)

function pedestal(f,x,z){
  f.cyl(x,1.215,z,.061,.094,.046,iron,12)
  f.cyl(x,1.337,z,.035,.049,.219,iron,10)
  f.cyl(x,1.455,z,.089,.036,.079,iron,10)
}

// Hale & Kilburn walk-over seat (Didcot Railmotor Project, Fascinating
// Features). The two links swing over the cushion whilst the back stays
// upright. Retain the seat pan, spindle caps and feet in the fixed batch.
function transverse(f,{x,z}){
  const k=Math.sign(x)
  for(const u of [k*.391,k*1.123])pedestal(f,u,z)
  f.box(x,1.485,z,.894,.112,.434,teak)
  f.box(x,1.579,z,.891,.148,.463,cushion(.891,.148,.463,cloth))
  for(const j of both){
    f.box(x,1.505,z+j*.217,.886,.025,.015,oak)
    f.box(x,1.627,z+j*.23,.878,.009,.012,ebony)
    f.box(x+j*.447,1.511,z,.021,.119,.462,iron)
    f.cyl(x+j*.47,1.525,z,.032,.032,.031,brass,12,pi/2)
  }
  f.ball(k*.325,1.763,z,.034,.031,.027,nickel)
  f.beam(k*.325,1.764,z,k*.325,1.562,z-.165,.031,iron)
}

function seatBack(f){
  f.box(0,.205,0,.899,.486,.096,cushion(.899,.486,.096,cloth,true))
  f.box(0,.448,0,.883,.019,.083,ebony)
  for(const j of both){
    f.box(j*.448,.189,0,.026,.466,.102,leather)
    f.cyl(j*.463,0,0,.034,.034,.032,brass,10,pi/2)
  }
}

function seatLinkage(group,plan,dusk){
  const moving=[]
  for(const row of plan.rows){
    if(row.fixed)continue
    const back=new T.Group(),link=new T.Group()
    group.add(link,back)
    parts(back,seatBack,dusk)
    parts(link,f=>{
      for(const j of both)f.box(j*.458,.197,0,.018,.394,.033,iron)
    },dusk)
    link.position.set(row.x,1.525,row.z)
    let hand=row.dir
    function swing(){
      const a=-.69*hand
      link.rotation.x=a
      back.position.set(row.x,1.525+.394*Math.cos(a),row.z+.394*Math.sin(a))
      back.rotation.x=-.098*hand
    }
    swing()
    row.turn=()=>{row.dir*=-1}
    moving.push(dt=>{
      if(hand===row.dir)return
      hand+=T.MathUtils.clamp(row.dir-hand,-dt*4.6,dt*4.6)
      swing()
    })
  }
  plan.step=dt=>{for(const move of moving)move(dt)}
}

function longitudinal(f,{x,a,b}){
  const k=Math.sign(x),z=(a+b)/2,w=b-a-.115
  const side=placed(f,x,z,-k*pi/2,0)
  for(const u of [-w*.425,0,w*.425])pedestal(side,u,.124)
  side.box(0,1.479,0,w,.121,.473,teak)
  side.box(0,1.592,0,w,.144,.485,cushion(w,.144,.485,longCloth))
  side.box(0,1.939,-.206,w,.621,.099,cushion(w,.621,.099,longCloth,true),0,0,-.114)
  side.box(0,1.523,.245,w,.026,.026,brass)
  for(const j of both){
    side.box(j*w/2,1.705,.054,.046,1.023,.65,mahogany)
    side.box(j*w/2,2.224,.053,.051,.033,.668,oak)
    side.box(j*w/2,1.824,.156,.042,.051,.441,iron)
    for(let i=-1;i<=1;i++)
      side.box(j*(w/2-.026),1.712+i*.198,.056,.009,.014,.684,ebony,0,0,j*.501)
  }
}

// Glazed saloon screens. Keep the doorways open to the centre aisle.
// End doors run on an overhead track clear of the little driver's desk.
function screen(f,m,z,end){
  for(const k of both){
    const x=k*.807
    f.box(x,1.663,z,.843,.963,.053,figuredOak)
    for(let i=1;i<7;i++)f.box(x,1.193+i*.135,z,.832,.009,.056,ebony)
    for(const u of [.405,1.195])f.box(u*k,2.207,z,.067,2.046,.085,teak)
    for(const y of [2.114,3.074])f.box(x,y,z,.821,.06,.084,oak)
    if(end){
      f.box(x,2.59,z,.736,.91,.051,figuredOak)
      for(let j=-2;j<=2;j++)f.box(x,2.59+j*.156,z,.749,.009,.056,ebony)
      const wall=placed(f,x,z,z<0?0:pi,0)
      wall.box(0,2.842,.049,.68,.268,.048,burrWalnut)
      wall.box(0,2.842,.076,.624,.219,.011,ivory)
      wall.box(0,2.842,.085,.586,.184,.009,prints[+(k>0)])
      for(const j of both)wall.box(0,2.842+j*.119,.073,.661,.008,.012,brass)
    }else f.box(x,2.59,z,.734,.915,.012,glass)
    for(const j of both){
      f.box(k*.428,2.167,z+j*.049,.018,2.01,.012,brass)
      f.box(x,2.146,z+j*.056,.798,.015,.033,ebony)
    }
  }
  f.box(0,3.145,z,2.399,.144,.084,teak)
  // Tongued boards stop at the curved head. The last two are scribed
  // at the shoulder rather than stopping short of the roof lining.
  for(let i=-7;i<=7;i++){
    const x=.164*i
    for(const k of both){
      m.surface(4,1,teak,(a,b)=>{
        const u=x+.041*(a-2)
        return [u,b?crown(u)-.133:3.205,z+k*.032,(b?.64:1)*(a===0?.79:1)]
      })
    }
  }
  for(const k of both)m.surface(36,4,oak,(a,b)=>{
    const u=(a/18-1)*1.216
    return [u,crown(u)-[.179,.17,.149,.14,.134][b],z+k*[.032,.045,.051,.055,.032][b],
      [.57,.82,1,.63,.41][b]]
  })
}

function slidingDoor(group,z,dusk){
  const leaf=new T.Group()
  group.add(leaf)
  leaf.position.z=z+Math.sign(z)*.093
  parts(leaf,f=>{
    f.box(0,1.673,0,.767,.98,.046,teak)
    f.box(0,3.048,0,.767,.108,.05,teak)
    f.box(0,2.578,0,.657,.856,.014,glass)
    for(const j of both){
      f.box(j*.355,2.551,0,.059,.888,.057,teak)
      f.box(0,1.666,j*.027,.627,.789,.018,oak)
      f.box(0,1.666,j*.039,.566,.736,.015,teak)
      f.cyl(.32,2.114,j*.082,.016,.016,.284,brass,10)
      for(const y of [1.994,2.235])f.box(.32,y,j*.053,.034,.026,.07,brass)
    }
  },dusk)
  return t=>{leaf.position.x=-t*.754}
}

export function bell(f,x,y,z){
  f.box(x,y,z,.195,.268,.046,ebony)
  f.ball(x,y+.042,z-.029,.071,.069,.044,iron)
  f.cyl(x,y+.042,z-.075,.012,.012,.012,nickel,8,0,pi/2)
  f.cyl(x+.047,y-.05,z-.039,.021,.021,.033,brass,10,0,pi/2)
  f.box(x,y-.093,z-.025,.149,.038,.008,ivory)
}

function fittings(f,m,p){
  // Narrow hardwood slats down the centre and transverse duckboards
  // beneath the seats. Brass suspension brackets with pierced webs.
  const span=p.front-p.rear,mid=(p.front+p.rear)/2
  for(let i=-4;i<=4;i++)
    f.box(i*.074,1.19,mid,.067,.022,span,i%3?'#935d38':'#805033')
  for(const k of both){
    for(let i=0;i<Math.floor(span/.089);i++)
      f.box(k*.775,1.188,p.rear+.045+i*.089,.872,.017,.081,i%4?teak:'#965735')
    for(const [a,b] of [[p.rear,p.main],[p.smoker,p.luggage]]){
      const x=k*.455
      f.cyl(x,3.177,(a+b)/2,.016,.016,b-a,brass,10,0,pi/2)
      const n=Math.ceil((b-a)/1.22)
      for(let i=0;i<n;i++){
        const z=a+(i+.5)*(b-a)/n
        f.box(x,3.528,z,.068,.022,.169,brass,0,-k*.22)
        for(const j of both){
          f.beam(x,3.19,z,x,3.377,z+j*.069,.017,brass)
          f.beam(x,3.377,z+j*.069,x,3.526,z+j*.046,.017,brass)
          f.beam(x,3.377,z+j*.069,x,3.483,z,.014,brass)
        }
        // Turn the leather loop over the pole and rivet its neck.
        const u=z+.095
        // The belt is flat stock, 29 mm wide, 5 mm through, with a
        // burnished edge. Its small upper loop bears on the rod.
        const belt=new T.CatmullRomCurve3([[0,3.198],[.021,3.179],[.006,3.118],
          [.058,2.86],[.057,2.798],[.035,2.765],[0,2.758],[-.035,2.765],
          [-.057,2.798],[-.058,2.86],[-.006,3.118],[-.021,3.179]]
          .map(([dx,y])=>new T.Vector3(x+dx,y,u)),true)
        const edges=[[.0025,-.013,.83],[.0025,.013,.93],[0,.0145,1.24],
          [-.0025,.013,.82],[-.0025,-.013,.64],[0,-.0145,1.15],[.0025,-.013,.83]]
        m.surface(48,6,leather,(i,j)=>{
          const v=belt.getPoint(i/48),t=belt.getTangent(i/48),[h,d,c]=edges[j]
          return [v.x-t.y*h,v.y+t.x*h,v.z+d,c]
        })
        m.turn(x,3.113,u,[[0,-.013],[.007,-.011],[.007,.011],[0,.013]],brass,'x',10)
      }
    }
  }
  for(const z of p.lights){
    f.cyl(0,3.596,z,.16,.166,.066,teak,20)
    f.cyl(0,3.547,z,.178,.174,.039,ivory,20)
    f.cyl(0,3.514,z,.136,.139,.037,brass,20)
    f.ball(0,3.482,z,.128,.113,.128,{gas:'#ffedc5'})
    for(let i=0;i<16;i++)f.box(.162*Math.cos(i*pi/8),3.569,z+.162*Math.sin(i*pi/8),.014,.021,.014,iron)
  }
  // P1260431: pigeonholes above the guard's rolled flags in the lobby.
  for(const u of [.54,.71,.88,1.05])f.box(u,2.756,p.smoker-.112,.017,.65,.143,teak)
  for(let i=0;i<4;i++)f.box(.796,2.448+.206*i,p.smoker-.112,.529,.018,.148,teak)
  for(let i=0;i<3;i++)f.cyl(.628+.17*i,2.512,p.smoker-.142,.039,.041,.133,'#794730',10,0,pi/2)
  f.box(.791,2.207,p.smoker-.128,.504,.232,.188,teak)
  for(const j of both)f.box(.811+.083*j,2.361,p.smoker-.175,.101,.278,.096,j>0?'#295039':'#89372c',0,j*.24)
  bell(f,-.669,2.619,p.smoker-.061)
}

function luggage(f,{front,luggage,number}){
  const mid=(front+luggage)/2
  for(const k of both){
    f.cyl(k*.675,3.313,mid,.02,.02,front-luggage,brass,10,0,pi/2)
    for(let j=-1;j<=1;j++){
      const z=mid+j*.577
      f.box(k*1.118,1.807,z,.103,.525,.53,teak)
      f.box(k*1.058,1.807,z,.046,.447,.503,cloth)
      for(const u of both)f.cyl(k*1.078,1.566,z+u*.22,.035,.035,.057,iron,9,0,pi/2)
    }
  }
  for(let i=0;i<2+Number(number)%2;i++){
    const z=mid+.162+i*.061,x=.826
    const y=1.322+i*.238,w=1.094-i*.125
    f.box(x,y,z,.465,.231,w,i===1?'#70351f':'#b9874d')
    f.box(x,y+.032,z,.476,.013,w+.01,ebony)
    for(const j of both){
      f.box(x,y,z+j*.275,.481,.236,.031,leather)
      f.box(x-.247,y+.021,z+j*.275,.019,.048,.048,brass)
    }
    f.box(x-.264,y,z,.039,.034,.167,leather)
  }
}

export function motorInterior(group,f,p,dusk){
  const m=metalwork(f)
  fittings(f,m,p)
  luggage(f,p)
  for(const z of [p.rear,p.main,p.smoker,p.luggage,p.front])screen(f,m,z,z===p.rear||z===p.front)
  m.finish()
  for(const row of p.rows){
    transverse(f,row)
    if(row.fixed)seatBack(placed(f,row.x,row.z-row.dir*.249,0,1.83))
  }
  seatLinkage(group,p,dusk)
  for(const bench of p.benches)longitudinal(f,bench)
  const rear=slidingDoor(group,p.rear,dusk),front=slidingDoor(group,p.front,dusk)
  return (t,side)=>(side<0?rear:front)(t)
}
