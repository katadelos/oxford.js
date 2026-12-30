import * as T from 'three'
import {Bits,Unit} from '../engine/simulation/protocol.js'
import {world,angle} from '../survey/southRoads.js'
import {railLevel} from './line.js'
import {oxfordAxis,yardPoint} from './sidings.js'
import {worker} from './crew.js'
import {metalwork} from './metalwork.js'

const {sin,cos,PI:pi}=Math,{smoothstep}=T.MathUtils
const iron='#45413d',steel='#8e887c',ash='#ac7846',black='#272523',tin='#6b726a'
const skins=['#eee0d1','#f5e7db','#d6c6b9','#f8f1e6','#e9d1bb','#ece1d9']
const hair=['#42382b','#605042','#695742','#533e2a','#3d3025','#8c7e70']

// Steve Daly, GWR uniform colours: soft caps and no numbered armband
// after 1902. The date of the porters' change to dark blue isn't known.
// Sleeves, kerchiefs, age and duties on the station are interpretive.
function uniform(i){
  const coat=['#3c4350','#464749','#796356','#625b4b','#303746','#343d4a'][i]
  const colours={fixed:'#ffffff',skin:skins[i],hair:hair[i],eye:'#ffffff',cap:coat,top:coat,
    trousers:i<4?'#423f3c':coat,leather:'#dcc8b0',metal:'#d9bf89',linen:'#e2d7c5'}
  if(i===0||i===2||i===3){
    colours.sleeve=['#a1988c',null,'#b5aa99','#8d8e84'][i]
    colours.neckerchief=i===2?'#4b4544':'#812e23'
    colours.breeches=colours.trousers
  }else{
    colours.suit=colours.sleeve=coat
    colours.band='#5d3d34'
    colours.waistcoat='#393737'
    colours.facing=i===1?'#4a4946':'#404350'
  }
  if(i===1||i===4)colours.whiskers=hair[i]
  if(i===2)colours.beard=hair[i]
  return colours
}

function contact(){
  const g=new T.RingGeometry(.001,1,20,4),v=g.attributes.position,rgba=[]
  for(let i=0;i<v.count;i++){
    const r=Math.hypot(v.getX(i),v.getY(i))
    rgba.push(.013,.009,.006,(1-r*r)**3*.53)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  g.rotateX(-pi/2)
  return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
}

function implement(parent,shape){
  const tool=new T.Group(),m=metalwork(tool)
  shape(m)
  m.finish()
  parent.add(tool)
  return tool
}

// The tool sets both grips. Send the shoulder and planted foot solves
// to the same joints as the pedestrians without displacing either hand.
const up=new T.Vector3(0,1,0),across=new T.Vector3(1,0,0)
function orient(tool,start,axis,ref){
  const u=ref.clone().projectOnPlane(axis).normalize(),v=new T.Vector3().crossVectors(u,axis)
  tool.position.copy(start)
  tool.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,axis,v))
}
function along(start,axis,d){
  return start.clone().addScaledVector(axis,d)
}

// SMG 2001-8297, later surviving 1785 x 40 mm pole. Hook form after
// Culham Ticket Office, Railwayana: Shunter's pole. It picks up the
// free link from outside the wagon instead of stepping between buffers.
function pole(m){
  m.turn(0,0,0,[[0,-.284],[.017,-.284],[.021,-.275],[.02,.186],
    [.019,1.204],[.016,1.315]],ash,'y',14)
  for(const y of [-.263,1.216,1.294])m.turn(0,y,0,[[.021,-.011],[.022,-.009],
    [.022,.008],[.019,.012]],steel,'y',12)
  m.turn(0,0,0,[[.019,1.208],[.02,1.309],[.012,1.354],[.012,1.388]],iron,'y',12)
  m.pipe([[0,1.35,0],[0,1.418,0],[.019,1.474,0],[.048,1.489,0],
    [.078,1.478,0],[.102,1.423,0]],.012,steel)
  m.turn(0,1.264,0,[[.006,-.023],[.006,.023]],black,'z',8)
}

function shunter(group,person,k){
  const tool=implement(group,pole)
  return (range,time,reach)=>{
    const work=smoothstep(reach,0,1),lift=smoothstep(reach,.84,1)
    const sweep=1.611*work,tilt=-.292+.201*work+.156*lift
    const pause=(1-work)*sin(time*1.68)
    const grip=new T.Vector3(-k*.18,.927-.193*work+.048*lift+.009*pause,.201+.155*work)
    const axis=new T.Vector3(k*cos(sweep)*cos(tilt),sin(tilt),sin(sweep)*cos(tilt))
    orient(tool,grip,axis,up)
    const fore=along(grip,axis,.425)
    person.pose(range,k>0?[grip,fore]:[fore,grip],.048+.095*work,.088*work,
      .129+.545*work+.012*pause,k*(.069-.32*work),.139-.251*work,
      k*(.415*sin(time*.52)*(1-work)-.048*work))
  }
}

function shovel(m){
  m.turn(0,0,0,[[.021,.131],[.018,.41],[.021,.828],[.018,.99]],ash,'y',12)
  m.turn(0,0,0,[[.016,-.102],[.019,-.08],[.019,.08],[.016,.102]],ash,'x',12)
  for(const k of [-1,1])m.pipe([[.092*k,0,0],[.089*k,.054,0],
    [.047*k,.118,0],[.009*k,.143,0],[.009*k,.189,0]],.012,iron)
  m.turn(0,0,0,[[.025,.834],[.024,.943],[.037,1.03],[.012,1.12]],iron,'y',12)
  // Swaged shoulders rising into the shaft socket. Polish only the lip.
  m.surface(5,8,iron,(i,j)=>{
    const [y,w,d,c]=[[.912,.076,.03,.52],[.956,.123,.05,.74],[1.04,.129,.057,.83],
      [1.15,.129,.027,.91],[1.203,.124,.008,1.15],[1.219,.12,0,1.72]][i]
    const u=j/4-1
    return [w*u,y-.014*u*u,d*Math.abs(u)**3+.024-.113*(y-.93),c]
  })
  for(const y of [.891,.969])m.turn(0,y,0,[[.008,-.028],[.008,.031]],steel,'z',6)
}

function digger(group,person){
  const tool=implement(group,shovel)
  return (range,time)=>{
    const a=time*1.735,load=(1-cos(a))*.5,swing=sin(a)
    const grip=new T.Vector3(-.195,.991+.067*load,.171+.096*load)
    const axis=new T.Vector3(.416+.206*swing*load,-.79+.217*load,.487+.137*load).normalize()
    orient(tool,grip,axis,across)
    person.pose(range,[grip,along(grip,axis,.454)],.139-.064*load,-.057+.061*load,
      .623-.216*load,.166*swing+.152,.182-.119*load,.15+.225*swing)
  }
}

function ganger(group,person){
  const tool=implement(group,m=>{
    m.turn(0,0,0,[[.017,0],[.023,.111],[.019,.197],[.017,1.237],[.016,1.57],
      [.023,1.628],[.019,1.64],[0,1.64]],iron,'y',8)
    m.surface(3,6,steel,(i,j)=>{
      const a=pi*j/3,t=i/3
      return [.027*sin(a),.108*t,.021*cos(a)*(.085+t)+.034*(1-t)**2]
    })
  })
  return (range,time)=>{
    const effort=smoothstep(sin(time*2.017+.56),-.55,.91)
    // Set the chisel against the near arris of the loose timber.
    const tip=new T.Vector3(.354,.024,.655)
    const axis=new T.Vector3(-.313,.928-.119*effort,-.286-.203*effort).normalize()
    orient(tool,tip,axis,across)
    person.pose(range,[along(tip,axis,1.368),along(tip,axis,.893)],.064+.057*effort,
      .051-.108*effort,.359-.132*effort,.127,.194+.12*effort,.144)
  }
}

function porter(person,two){
  // Existing timber grips, stationFurniture.js. One porter steadies
  // the cross-bar. The other has both shafts of a two-wheeled barrow.
  const hands=[-1,1].map(k=>new T.Vector3(k*(two?.326:.273),two?.903:1.126,.369))
  return (range,time)=>{
    const t=time*(two?.652:.471),scan=Math.sin(t)*.67
    const bend=(two?.213:.102)+.031*Math.cos(t*2.31)
    person.pose(range,hands,.037+.008*Math.sin(t*1.112),.016,bend,.064*scan,.083+.133*sin(t*.694),scan)
  }
}

// A stack of spare 9 ft x 10 in x 5 in timbers beside the bed. Dark
// compressed seats and pairs of bolt holes survive the removed chairs.
function materials(m){
  const coats=['#533f32','#47392e','#574839','#625043']
  const section=[[-.123,-.0635],[-.127,.053],[-.117,.0635],[.119,.0635],
    [.127,.051],[.127,-.0635],[-.123,-.0635]]
  function sleeper(x,y,z,i){
    m.surface(5,6,coats[i%4],(j,b)=>{
      const [u,v]=section[b],end=j===0||j===5
      const t=[-1.3716,-1.3716,-1.364,1.366,1.3716,1.3716][j]
      return [x+(end?0:u),y+(end?0:v),z+t,[.67,.82,.94,1,.81,.7][j]]
    })
    for(const side of [-1,1]){
      const seat=z+side*.748
      for(const u of [-.122,.122])m.turn(x,y+.064,seat+u,
        [[0,0],[.016,0],[.022,.001]],black,'y',8)
      for(let b=0;b<4;b++){
        const u=.105*sin(5*b+i),v=.033*cos(i+14*b)
        // End checks part along the ring and split at the point.
        for(const a of [-1,1])m.surface(2,1,black,(j,k)=>[
          x+u*[1,.76,.636][j]+(k-.5)*[.003,.002,0][j],
          y+[v,v*.553,v-.016*a][j],z+side*1.372])
      }
    }
  }
  for(let i=0;i<3;i++)for(let j=0;j<4-Math.floor(i/2);j++)
    sleeper(-10.016+.264*j,.0635+.127*i,-22.87+.034*cos(i*13+j),i*3+j)
  sleeper(-7.415,.054,-25.48,2)
  // Keying hammer, spare track bolts and a bow-handled oil can.
  m.turn(-9.923,.406,-22.806,[[.021,-.533],[.018,-.275],[.019,.229],[.022,.357]],ash,'z',9)
  m.turn(-9.923,.426,-22.494,[[.012,-.123],[.029,-.075],[.039,-.044],
    [.039,.035],[.028,.094],[.031,.149],[0,.149]],iron,'x',8)
  for(let i=0;i<4;i++){
    const x=-9.801+.054*i
    m.turn(x,.402,-22.19,[[.019,-.119],[.02,-.099],[.012,-.093],[.012,.088],
      [.018,.092],[.018,.109],[.009,.114]],steel,'z',6)
  }
  m.turn(-9.539,.381,-23.505,[[.112,0],[.121,.006],[.119,.023],[.112,.035],
    [.111,.229],[.055,.288],[.043,.289],[.043,.315],[0,.315]],'#5b625d','y',16)
  m.pipe([[-9.621,.612,-23.505],[-9.677,.702,-23.505],[-9.617,.785,-23.505],
    [-9.445,.785,-23.505],[-9.406,.72,-23.505],[-9.452,.602,-23.505]],.011,iron)
  m.pipe([[-9.539,.498,-23.577],[-9.539,.524,-23.69],[-9.539,.713,-23.778]],.021,tin)
  // Broken stone heaped at the shoulder of the bed.
  for(let i=0;i<158;i++){
    const x=.298*sin(53*i),z=.584*cos(43.97*i),a=24*i
    const ground=.092*Math.max(0,1-(x/.32)**2-(z/.638)**2)
    const r=.048+.029*sin(i*5.27)
    m.surface(2,5,['#655b51','#968578','#726358','#776f64','#867d6e'][i%5],(j,b)=>{
      const t=pi*2*b/5+a,w=r*[.89,1,0][j]
      return [-7.425+x+w*sin(t)+.173*j*r,[-.024,ground,ground+r*.71][j],
        -22.73+z+w*cos(t),[.41,.82,1][j]]
    })
  }
}

export function workers(scene,mainZ,reliefZ,shade){
  const team=[],root=new T.Group(),shadow=contact()
  const [x,z]=world(...yardPoint(0,0))
  root.position.set(x,railLevel,z)
  root.rotation.y=oxfordAxis-angle
  scene.add(root)
  function add(index,x,y,z,yaw,stride,task){
    const group=new T.Group()
    group.position.set(x,y,z)
    group.rotation.y=yaw
    const person=worker(group,[1,3,2,0,4,2][index],uniform(index),stride)
    const spot=shadow.clone()
    spot.position.y=.009
    spot.scale.set(.447,1,.51)
    group.add(spot)
    root.add(group)
    const animate=task(group,person)
    team.push({group,animate,index,stamp:-1})
  }
  for(const k of [1,-1]){
    add(k>0?0:1,0,.067,k>0?mainZ:reliefZ,k*pi/2,k*.136,
      (group,man)=>shunter(group,man,k))
  }
  add(2,-8.256,0,-22.586,pi/2,.133,digger)
  add(3,-8.23,0,-25.417,pi/2,.126,ganger)
  // Tie back to the actual shaft and crossbar centres of the barrows.
  for(const [index,x,z,yaw,handle] of [[4,14.3,79,.12,1.5145],[5,-11.8,116,-.15,1.283]]){
    const d=handle+.369
    add(index,x+d*sin(yaw),.77,z+d*cos(yaw),pi+yaw,index===4?.069:-.083,
      (_,man)=>porter(man,index===5))
  }
  const stack=implement(root,materials)
  root.traverse(o=>{
    if(o.isMesh){o.userData.level=true;shade(o)}
    o.userData.rollingStock=true
  })
  const eye=new T.Vector3()
  return (camera,time,row)=>{
    root.visible=camera.position.distanceToSquared(root.position)<360**2
    if(!root.visible)return
    root.worldToLocal(eye.copy(camera.position))
    const task=row?Bits.shuntTask(row.flags):0,t=row?row.action/Unit.HZ:0
    const lift=smoothstep(t,.35,2.45)*(1-smoothstep(t,3.6,5.7))
    let yard=false
    for(const w of team){
      const range=w.group.position.distanceTo(eye)
      w.group.visible=range<142
      if(!w.group.visible)continue
      if(w.index===2||w.index===3)yard=true
      const reach=(w.index===0&&task===1||w.index===1&&task>1)?lift:0
      // Sample less often at distance, but follow every coupling event.
      const stamp=Math.floor(time*(range<21?42:range<55?21:9))
      if(w.stamp===stamp&&w.reach===reach)continue
      w.stamp=stamp
      w.reach=reach
      w.animate(range,time,reach)
    }
    stack.visible=yard
    root.updateMatrixWorld(true)
  }
}
