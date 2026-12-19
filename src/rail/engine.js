import * as T from 'three'
import {workshop} from '../core/scene.js'
import {placed} from '../core/placement.js'
import {footplate} from './footplate.js'

// Churchward small Prairie, Wolverhampton lot N3, as built before the
// December 1912 renumbering. GWR.org.uk/no-small-prairies.html, 44/45 dimension
// diagram and original broadside of 2161. For the lining, tank plates and
// lack of insignia see 2164 (1906 works portrait) and 2171 c.1910 in
// /liveriesloco1906.html. Omit the works-grey accents on wheel bosses.
// The Oxford working, crew, shades and detail inside the cab are inferred.
const pi=Math.PI,sides=[-1,1]
const black='#222325',iron='#414143',tyre='#767573',steel='#b5b3a8',
  green='#234632',lining='#dd872f',brass='#d6aa52',red='#b72b1d'
export const engineLength=10.668 // 31 ft 6 in frames and two 21 in buffers
export const cabFloor=1.5
export function cabFree(x,z){
  if(Math.abs(x)>1.03||z< -3.87||z> -2.4)return false
  if(Math.abs(x)>.49&&z< -3.61)return false // open gate leaves
  if(x<-.47&&z> -3.29)return false // driver
  return x>.794||z< -2.94 // regulator and firebox
}
const drivers=[-1.9812,-.1524,1.524],r=.70485,pony=.4826
export const exhaustStride=pi*r/2 // four beats per driving wheel revolution

// Keep each moving part within one spatial cell of the workshop.
export function part(parent,build){
  const pivot=new T.Group(),body=new T.Group()
  parent.add(pivot)
  pivot.add(body)
  body.position.set(-6,0,-6)
  const s=workshop(body,true,{compact:false})
  build(placed(s,6,6,0,0))
  s.finish()
  return pivot
}

function frames(f){
  f.box(0,1.43,-.525,2.52,.11,8.55,black)
  f.box(0,1.32,4.27,2.62,.11,1.06,black)
  f.box(0,1.38,3.75,2.62,.19,.07,black)
  for(const k of sides){
    f.box(.57*k,.97,0,.09,.86,9.28,black)
    f.box(k*1.24,1.37,-1.35,.047,.16,6.9,iron)
    f.box(k*1.29,1.37,2.91,.047,.16,1.76,iron)
    for(const z of drivers){
      // Twin brake hangers ahead of each coupled axle.
      f.box(k*.748,.71,z+.755,.12,.3,.082,black)
      for(const a of [.68,.82])f.beam(k*a,1.38,z+.61,k*a,.36,z+.84,.034,iron)
    }
    // Outside cylinders, slide bars and the motion bracket.
    const x=k*1.036
    f.cyl(x,.768,3.048,.293,.293,.87,iron,24,0,pi/2)
    f.box(x,1.08,3.048,.59,.45,.87,iron)
    for(const j of sides){
      f.cyl(x,.768,3.048+j*.438,.273,.273,.055,black,24,0,pi/2)
      f.cyl(x,.768,3.048+j*.477,.113,.113,.047,tyre,16,0,pi/2)
      f.box(x,.768+j*.157,2.035,.133,.042,1.23,tyre)
    }
    f.beam(k*.93,1.39,2.14,k*1.01,.963,2.16,.086,black)
    f.box(k*1.32,.89,2.16,.038,.77,.065,black)
    f.box(k*1.17,1.03,-4.13,.24,.53,.52,black)
    for(const y of [.38,.8,1.22]){
      f.box(1.19*k,y,-3.55,.25,.049,.4,tyre)
      f.box(1.09*k,y+.133,-3.55,.038,.28,.4,iron)
    }
    const end=placed(f,0,k*4.8,k>0?0:pi,0)
    end.box(0,1.054,-.06,2.64,.43,.12,red)
    for(const j of sides){
      end.box(j*.87,1.401,-.07,.041,.232,.041,iron)
      end.cyl(j*.87,1.05,.152,.115,.169,.304,red,16,0,pi/2)
      end.cyl(j*.87,1.05,.39,.088,.088,.22,tyre,16,0,pi/2)
      end.cyl(j*.87,1.05,.507,.203,.203,.054,iron,24,0,pi/2)
      end.box(j*.87,1.24,.12,.26,.037,.23,black)
      end.box(j*.744,.61,-.32,.092,.91,.098,iron,0,0,-.15)
    }
    end.box(0,1.031,.105,.127,.15,.24,black)
    for(const j of sides)end.beam(.044*j,1.03,.175,0,.63,.202,.034,iron)
    end.beam(.32,1.06,0,.33,.68,.295,.064,black)
    end.beam(.33,.68,.295,.18,.82,.394,.066,black)
  }
}

function boiler(f){
  const h=2.362
  f.cyl(0,h,.27,.614,.716,4.6,green,32,0,pi/2)
  f.box(0,2.33,-1.29,1.51,1.48,1.68,green)
  f.cyl(0,h,3.025,.628,.628,1.01,black,32,0,pi/2)
  f.box(0,1.71,3,1.04,.48,.91,black)
  for(const z of [-.4,1.08,2.25]){
    const radius=.681-.022*z
    f.cyl(0,h,z,radius,radius,.052,black,32,0,pi/2)
    for(const k of sides)f.cyl(0,h,z+.026*k,radius+.003,radius+.003,.009,lining,32,0,pi/2)
  }
  // Short smokebox, dart and hinges. No external steam pipes or struts.
  f.cyl(0,h,3.55,.561,.561,.089,iron,32,0,pi/2)
  f.cyl(0,h,3.625,.522,.522,.087,black,32,0,pi/2)
  f.cyl(0,h,3.714,.066,.066,.15,tyre,16,0,pi/2)
  for(const k of sides){
    f.box(.279,h+.19*k,3.687,.553,.047,.039,iron)
    f.beam(0,h,3.79,.096*k,h-.2,3.79,.031,steel)
    f.cyl(k*.716,2.57,2.71,.022,.022,1.74,steel,10,0,pi/2)
    for(const z of [2.32,2.71,3.42])f.beam(k*.55,2.57,z,k*.742,2.57,z,.029,iron)
    f.beam(k*.716,2.57,3.56,k*.48,2.79,3.71,.035,steel)
    f.beam(k*.48,2.79,3.71,k*.19,2.94,3.71,.035,steel)
  }
  f.box(.552,h,3.667,.044,.54,.062,tyre)
  f.box(0,2.94,3.71,.39,.035,.035,steel)
  f.cyl(0,2.982,2.97,.172,.308,.193,black,24)
  f.cyl(0,3.329,2.97,.214,.171,.537,black,24)
  f.cyl(0,3.63,2.97,.27,.212,.103,iron,24)
  f.cyl(0,3.69,2.97,.27,.27,.032,black,24)
  f.cyl(0,3.711,2.97,.184,.184,.014,'#101010',24)
  f.box(0,3.065,3.373,.043,.254,.043,iron)
  // Polished safety-valve bonnet and the whistles against the cab front.
  f.cyl(0,3.123,.108,.175,.32,.244,brass,24)
  f.cyl(0,3.346,.108,.16,.18,.22,brass,24)
  f.cyl(0,3.46,.108,.209,.165,.043,brass,24)
  for(const k of sides){
    f.cyl(.087*k,3.284,-1.96,.023,.023,.509,brass,10)
    f.cyl(.087*k,3.52,-1.96,.052,.052,.116+.05*k,brass,10)
  }
}

function liningPanel(f,x,y,z,w,h){
  for(const k of sides){
    f.box(x,y+k*h/2,z,.012,.036,w+.034,black)
    f.box(x,y,z+k*w/2,.012,h,.036,black)
    f.box(x,y+k*(h/2-.018),z,.014,.009,w-.027,lining)
    f.box(x,y,z+k*(w/2-.018),.014,h-.027,.009,lining)
  }
}

function cab(f,number){
  f.box(0,2.085,-4.45,2.489,1.21,.67,green)
  f.box(0,2.716,-4.45,2.55,.065,.71,black)
  for(let i=-4;i<=4;i++)f.ball(.235*i,2.75,-4.47,.225,.14+.065*Math.cos(i*4),.251,iron)
  for(const k of sides){
    // Flat-topped water tanks with rows of rivets, filler lids and cast plates.
    const side=placed(f,k*1.243,-.686,k*pi/2,0)
    side.box(-k*.592,2.087,-.269,3.976,1.206,.538,green)
    side.box(k*1.988,2.087,-.047,1.184,1.206,.094,green)
    side.box(-k*.59,2.702,-.262,4.064,.043,.571,black)
    side.box(k*2.032,2.702,-.047,1.18,.043,.129,black)
    side.cyl(-k*2.21,2.77,-.27,.173,.173,.112,iron,16)
    side.box(0,2.108,.015,.689,.312,.045,brass)
    side.sign(String(number),0,2.108,.041,.665,.292,black,'#ffe29c')
    liningPanel(f,k*1.248,2.087,-.686,4.98,1.02)
    liningPanel(f,k*1.249,2.087,-4.455,.494,1.02)
    liningPanel(f,k*1.249,3.102,-2.435,.449,.46)
    for(const j of sides){
      for(let i=0;i<10;i++)side.cyl(j*1.319,1.6+i*.109,.008,.014,.014,.015,iron,8,0,pi/2)
    }
    // Open cab entrance. Low bunker with rounded corner up to the eaves.
    const sheet=new T.Shape()
    sheet.moveTo(-4.79,2.67)
    sheet.lineTo(-4.79,2.75)
    sheet.quadraticCurveTo(-4.14,2.72,-4.14,2.98)
    sheet.lineTo(-4.14,3.57)
    sheet.lineTo(-2.1,3.57)
    sheet.lineTo(-2.1,2.67)
    sheet.lineTo(-2.88,2.67)
    sheet.lineTo(-2.76,2.84)
    sheet.lineTo(-2.76,3.23)
    sheet.quadraticCurveTo(-2.76,3.49,-3.04,3.49)
    sheet.lineTo(-3.55,3.49)
    sheet.quadraticCurveTo(-3.81,3.49,-3.81,3.2)
    sheet.lineTo(-3.81,1.46)
    sheet.lineTo(-4.14,1.46)
    sheet.lineTo(-4.14,2.67)
    const panel=new T.Mesh(new T.ExtrudeGeometry(sheet,{depth:.043,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:green}))
    panel.rotation.y=-pi/2
    panel.position.x=k*1.222+.022
    panel.castShadow=panel.receiveShadow=true
    f.add(panel)
    for(const z of [-3.29,-3.77])f.cyl(1.28*k,2.103,z,.02,.02,1.132,steel,10)
    spectacles(f,k)
  }
  // Arched wooden roof, transverse shutter and footplate crew.
  for(let i=-6;i<=6;i++){
    const x=i*.2,y=3.834-.188*x*x
    f.box(x,y,-3.106,.215+.014*x*x,.073,2.154,black,0,-Math.atan(.376*x))
    if(Math.abs(i)<4)f.box(x,y+.059,-3.106,.215,.057,.677,iron,0,-Math.atan(.376*x))
    for(const z of [-4.115,-2.101])f.box(x,(3.51+y)/2,z,.201,y-3.49,.06,green)
  }
  // Driver at the right hand position. Leave the fireman's side free.
  const x=-.923,z=-2.835,coat='#414857',skin='#be8867'
  f.ball(x,2.712,z,.197,.371,.154,coat)
  f.ball(x,3.089,z,.116,.163,.14,skin)
  f.ball(x,3.156,z-.036,.121,.123,.124,'#574537')
  f.ball(x,3.216,z+.041,.153,.051,.194,black)
  f.cyl(x,3.245,z,.143,.143,.079,iron,16)
  f.ball(x,3.068,z+.141,.022,.034,.027,skin)
  f.cyl(x,2.971,z,.093,.088,.094,'#bcaa93',16)
  for(const j of sides){
    f.ball(x+j*.057,3.112,z+.122,.013,.008,.012,black)
    f.ball(x+j*.119,3.076,z,.023,.038,.022,skin)
    f.cyl(x+j*.092,1.991,z,.1,.077,.955,black,16)
    f.ball(x+j*.092,1.566,z+.052,.091,.072,.149,black)
    f.beam(x+j*.156,2.87,z,x+j*.171,2.562,z+.1,.138,coat)
    f.beam(x+j*.171,2.562,z+.1,x+j*.186,2.658,z+.329,.122,coat)
    f.ball(x+j*.186,2.658,z+.36,.055,.059,.068,skin)
  }
}

function spectacles(f,k){
  const z=-3.112+1.01*k,face=new T.Shape()
  face.moveTo(-1.225,2.67)
  face.lineTo(1.225,2.67)
  face.lineTo(1.225,3.52)
  face.lineTo(-1.225,3.52)
  face.closePath()
  for(const j of sides){
    const x=.899*j
    const hole=new T.Path()
    hole.absarc(x,3.18,.235,0,2*pi,true)
    face.holes.push(hole)
    const rim=new T.Mesh(new T.TorusGeometry(.237,.023,8,36),new T.MeshLambertMaterial({color:brass}))
    rim.position.set(x,3.18,z-k*.03)
    f.add(rim)
  }
  const panel=new T.Mesh(new T.ExtrudeGeometry(face,{depth:.059,bevelEnabled:false,curveSegments:18}),
    new T.MeshLambertMaterial({color:k>0?green:black}))
  panel.position.z=z-.03
  f.add(panel)
}

function cabGates(group){
  const leaves=sides.map(k=>{
    const leaf=part(group,f=>{
      f.box(0,2.023,.251,.04,.977,.501,green)
      for(const y of [1.66,2.408]){
        f.box(0,y,.242,.055,.049,.477,black)
        f.cyl(0,y,0,.032,.032,.104,iron)
      }
      f.cyl(0,2.515,.25,.026,.026,.506,steel,16,0,pi/2)
      f.box(0,2.42,.456,.108,.065,.084,brass)
      f.box(-.065*k,2.42,.41,.035,.028,.15,brass)
    })
    leaf.position.set(k*1.178,0,-3.787)
    return leaf
  })
  return t=>{
    for(let i=0;i<2;i++){
      leaves[i].rotation.y=-sides[i]*t*pi/2
    }
  }
}

// The 4 ft 7½ in coupled wheels have open centres, quartered cranks and
// balance weights opposite the crankpins. Flanges run inside the rails.
export function wheels(f,R,crank=R===r?.3048:0){
  const profile=[[R-.088,-.049],[R-.088,.066],[R,.066],[R,-.041],
    [R+.027,-.052],[R+.027,-.075],[R-.088,-.075],[R-.088,-.049]]
  const rim=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),32)
  const material=new T.MeshLambertMaterial({color:tyre,side:T.DoubleSide})
  f.cyl(0,0,0,.089,.089,1.62,black,16,pi/2)
  for(const k of sides){
    const wheel=new T.Mesh(rim,material)
    wheel.rotation.z=-k*pi/2
    wheel.position.x=k*.75
    wheel.castShadow=wheel.receiveShadow=true
    f.add(wheel)
    const n=crank?8:5
    for(let i=0;i<n;i++)f.box(k*.75,0,0,.081,2*R-.15,.04,iron,0,0,pi*i/n)
    f.cyl(k*.767,0,0,.136,.136,.159,black,16,pi/2)
    if(crank){
      const angle=k>0?0:pi/2
      f.box(k*.787,k>0?crank/2:0,k<0?crank/2:0,.107,crank+.025,.114,iron,0,0,angle)
      const weight=.153-R
      f.box(k*.776,k>0?weight:0,k<0?weight:0,.106,.132,.5,black,0,0,angle)
    }
  }
}

function motion(group){
  const axles=[-4.1148,...drivers,4.064].map(z=>{
    const radius=drivers.includes(z)?r:pony
    const axle=part(group,f=>wheels(f,radius))
    axle.position.set(0,radius,z)
    return axle
  })
  const length=2.12
  const rods=sides.map(k=>{
    const coupling=part(group,f=>{
      f.box(k*.918,0,-.2286,.066,.088,3.5052,steel)
      for(const z of drivers){
        f.cyl(k*.907,0,z,.108,.108,.159,tyre,16,pi/2)
        f.cyl(k*.982,0,z,.066,.066,.064,iron,16,pi/2)
      }
    })
    const rod=part(group,f=>{
      f.box(k*1.045,0,length/2,.092,.117,length,steel)
      f.box(k*1.094,0,length/2,.011,.055,length-.331,tyre)
      f.cyl(k*1.046,0,0,.133,.133,.127,steel,16,pi/2)
      f.cyl(k*1.14,0,0,.074,.074,.066,iron,16,pi/2)
    })
    const slide=part(group,f=>{
      f.box(k*1.045,0,0,.174,.263,.242,tyre)
      f.cyl(k*1.156,0,0,.067,.067,.072,brass,16,pi/2)
      f.cyl(k*1.036,0,.532,.042,.042,1.064,steel,16,0,pi/2)
    })
    return distance=>{
      const angle=distance/r+(k>0?0:pi/2)
      const y=r+.3048*Math.cos(angle),z=.3048*Math.sin(angle)
      coupling.position.set(0,y,z)
      // The crosshead runs horizontally at cylinder height. The 24 in
      // stroke follows from the crank radius and fixed rod length.
      const dy=.768-y,pin=drivers[1]+z
      rod.position.set(0,y,pin)
      rod.rotation.x=-Math.asin(dy/length)
      slide.position.set(0,.768,pin+Math.sqrt(length*length-dy*dy))
    }
  })
  return distance=>{
    for(const axle of axles)axle.rotation.x=distance/axle.position.y
    for(const crank of rods)crank(distance)
  }
}

// GWR Rules 125–128 (1905), warwickshirerailways.com/misc/headcodes.htm.
// Black case per the pre-1915 livery notes. Bracket choice for this
// illustrative working is inferred. Change irons on reversal.
export function lamp(group,colour){
  const lens=new T.MeshBasicMaterial({color:colour})
  const oil=part(group,f=>{
    f.box(0,.123,0,.189,.239,.146,black)
    f.cyl(0,.269,0,.057,.057,.091,iron)
    f.cyl(0,.319,0,.081,.081,.029,black)
    f.cyl(0,.121,.087,.089,.089,.068,brass,16,0,pi/2)
    f.cyl(0,.121,.126,.073,.073,.019,{fabric:lens,tint:'#ffffff'},16,0,pi/2)
    for(const k of sides)f.box(k*.081,.292,0,.016,.153,.019,iron)
    f.box(0,.364,0,.177,.016,.019,iron)
  })
  return oil
}

// Each puff stays near the point of emission while the train moves on.
// Crosswind and the rate of dissipation are illustrative.
export function exhaust(group,chimneyZ=2.97,chimneyY=3.76,radius=r,count=24){
  const image=document.createElement('canvas')
  image.width=image.height=96
  const g=image.getContext('2d')
  for(let i=0;i<14;i++){
    const x=48+17*Math.sin(i*4),y=48+17*Math.cos(i*3)
    const cloud=g.createRadialGradient(x,y,1,x,y,31)
    cloud.addColorStop(0,'rgba(255,255,255,.48)')
    cloud.addColorStop(1,'rgba(255,255,255,0)')
    g.fillStyle=cloud
    g.fillRect(0,0,96,96)
  }
  const map=new T.CanvasTexture(image)
  const steam=new T.Color('#e3dfd4'),smoke=new T.Color('#776f64')
  const puffs=Array.from({length:count},(_,i)=>{
    const puff=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
    group.add(puff)
    return {puff,age:i/count,offset:0,phase:i*2.4}
  })
  return (distance,speed,dt)=>{
    // Four exhaust beats per revolution. Let the old cloud disperse
    // under its own momentum as the regulator closes.
    const power=Math.min(1,Math.abs(speed)/6)
    const rate=.42+.012*Math.abs(speed)
    for(const p of puffs){
      p.age+=dt*rate
      if(p.age>=1){
        p.age%=1
        p.offset=0
      }
      if(p.offset===0){
        p.thrust=power*(.9+.1*Math.sin(4*distance/radius))
        p.density=Math.min(1,(.23+p.thrust*.65)*24/count)
      }
      p.offset+=speed*Math.min(dt,p.age/rate)
      const {age:t,puff,phase,thrust}=p
      const x=t*(1.8+Math.sin(11*t)+.74*Math.cos(phase))
      const y=chimneyY+t*(4.35+thrust*3.9+.9*Math.sin(phase))
      puff.position.set(x,y,chimneyZ-p.offset*.87)
      puff.material.color.copy(steam).lerp(smoke,thrust*(1-t)**2)
      puff.material.opacity=(1-t)**1.6*p.density
      puff.material.rotation=phase+3*t
      puff.scale.setScalar(.75+t*(5+thrust*5))
    }
  }
}

export function engine(number='2161'){
  const group=new T.Group()
  const gate=cabGates(group)
  let fire
  const body=part(group,f=>{
    frames(f)
    boiler(f)
    cab(f,number)
    fire=footplate(f)
  })
  fire.light(body)
  const roll=motion(group),steam=exhaust(group),signal=lamp(group,'#ffe9ac')
  function update(distance,speed,dt,leading){
    roll(distance)
    steam(distance,speed,dt)
    fire.update(dt)
    if(leading)signal.position.set(0,2.99,3.464)
    else signal.position.set(0,2.702,-4.833)
    signal.rotation.y=leading?0:pi
  }
  return {group,update,gate}
}
