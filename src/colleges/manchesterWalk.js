import {pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {doorcase} from '../architecture/doorcase.js'
import {panel} from '../architecture/craft/oak.js'
import {placed} from '../core/placement.js'
import {floor} from './manchesterFrame.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {ironBar} from '../architecture/craft/wrought.js'

const bronze=reliefColour('#906e3d','brass'),iron=reliefColour('#353838','iron')
export const oak=material('wood','#876745')
export const skirting=[[-.008,0],[.036,0],[.036,.108],[.031,.116],[.031,.126],[.028,.13],
  [.028,.153],[.017,.163],[.017,.17],[-.008,.18]]

// HMC's surviving doorhandle: scalloped brass shoulder with narrow
// dark cuts between the lobes and a turned button within a second bead.
// The handles, panel sizes and door stations in this walk are inferred.
export function room(f,id,x,width,height){
  const y=floor+height/2,z=-.053,depth=f.cut(x,y,width,height)
  f.part(id,{kind:'entrance',leaf:'panelled',leafHeight:height-.012,x,y,z,width,height,sill:floor,depth})
  doorcase(f,{x,z,width,height,sill:floor,trim:oak.tint})
  const door=placed(f,x,z,0,floor),w=width-.046
  door.box(0,height/2,-.023,w,height-.012,.039,oak)
  for(const k of sides){
    panel(placed(door,k*w/4,.019,0,.064),{width:w/2-.011,height:.894,colour:oak})
    panel(placed(door,k*w/4,.019,0,1.104),{width:w/2-.011,height:height-1.173,colour:oak})
  }
  door.box(0,1.031,.014,w,.146,.044,oak)
  const u=w/2-.136
  const turned=[[.034,.032],[.04,.035],[.046,.035],[.056,.019],[.071,.016],
    [.079,.02],[.084,.037],[.096,.046],[.109,.048],[.121,.04],[.128,.028],
    [.13,.026],[.128,.024],[.129,.022],[.132,.02],[.132,.017],[.13,.015],[.136,.012],[.138,.002]]
  const rows=turned.map(([d,r])=>Array.from({length:96},(_,i)=>{
    const a=i*pi/48,lobes=i%6===0?.0038:i%6===1||i%6===5?.001:0
    const radius=d>=.084&&d<=.121?r-lobes:r
    return [u+radius*Math.cos(a),1.031+radius*Math.sin(a),d]
  }))
  loft(door,bronze,rows,{caps:true,range:90})
  door.ball(u,1.031,.137,.003,.003,.002,bronze)
  for(const v of [.28,1.131,height-.279]){
    door.cyl(-w/2-.006,v,.046,.008,.008,.114,bronze,12)
    for(const d of [-.052,.052])door.cyl(-w/2-.006,v+d,.046,.011,.011,.009,bronze,12)
  }
}

// Appendix E distinguishes the gas-lit walk from the electric rooms.
// Chosen hanging fittings. A folded rim cradles each opal shade.
export function gasPendant(g){
  revolve(g,bronze,[[2.921,.069],[2.941,.089],[2.952,.089],[2.955,.084],
    [2.961,.084],[2.974,.097],[2.982,.097],[2.992,.063],[3.032,.032],[3.044,.032],
    [3.051,.015],[3.513,.015],[3.519,.037],[3.551,.037],[3.572,.102],[3.589,.102]],
  {steps:16,caps:true,range:185})
  g.ball(0,2.824,0,.113,.135,.113,'#d4c7ab')
  g.cyl(0,3.143,0,.031,.031,.078,bronze,12)
  g.box(.04,3.143,0,.122,.014,.014,bronze)
  g.ball(.099,3.143,0,.019,.021,.019,bronze)
}

// Two hinge straps bridge the rebate. Part the barrel at both ends
// of the middle knuckle and bend the turn inwards to clear the stile.
export function fittings(f,r,bottom,top){
  const plate=(a,b,y,z,depth,h)=>course(f,iron,[[a,y,z],[b,y,z]],
    [[0,-h],[depth,-h],[depth,h],[0,h]])
  for(const v of [bottom+.202,top-.202]){
    plate(-r-.022,-r+.017,v,-.174,.017,.029)
    plate(-r+.016,-r+.046,v,-.176,.009,.016)
    const pin=[[-.048,.006],[-.045,.01],[-.018,.01],[-.018,.007],[-.016,.007],
      [-.016,.01],[.016,.01],[.016,.007],[.018,.007],[.018,.01],[.045,.01],[.048,.006]]
    revolve(f,iron,pin.map(([y,d])=>[v+y,d]),{x:-r+.016,z:-.178,steps:12,caps:true,range:125})
  }
  const y=bottom+.714
  plate(r-.047,r-.023,y,-.182,.014,.044)
  plate(r-.01,r+.026,y,-.189,.031,.024)
  ironBar(f,[[r+.006,y,-.19],[r-.034,y,-.189],[r-.043,y-.009,-.2],
    [r-.044,y-.035,-.225],[r-.052,y-.089,-.234],[r-.057,y-.113,-.23]],
  {width:.017,depth:.013,colour:'#353838'})
  revolve(f,iron,[[y-.127,.007],[y-.121,.012],[y-.114,.012],[y-.109,.009]],
    {x:r-.057,z:-.23,steps:12,caps:true,range:125})
}
