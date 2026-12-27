import * as T from 'three'
import {puntRoutes} from '../water/puntRoutes.js'
import {level} from '../water/channelLevels.js'
import {figures} from './figures.js'

// Taunt, Historic England CC73/01478 (Cherwell, 1890), Harris's Folly
// Bridge hire office (1907). Oxford convention: stand on the sloping
// floor opposite the till, with the passengers facing back towards you.
// See thames.me.uk/s01675.htm. Parties, liveries and circuits inferred.
const sides=[-1,1],tau=2*Math.PI
const oak=0x94552d,deal=0xd29b61,linen=0xf3e7ce,ink=0x282329,straw=0xe7bd75
const colours=[0x244f47,0x903d36,0x314666,0x795368,0x88612b]

// A pair of thin crests running out from the bow and fading aft.
function wakes(group,count){
  const xyz=[],rgba=[],faces=[]
  for(const side of sides)for(let i=0;i<=14;i++){
    const t=i/14,n=xyz.length/3
    for(const edge of [-1,1]){
      xyz.push(side*(.6+1.42*t+edge*(.024+.066*t)),.018,3.25-9*t)
      rgba.push(.62,.74,.65,.34*(1-t))
    }
    if(i)faces.push(n-2,n-1,n,n,n-1,n+1)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  geometry.setIndex(faces)
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false
  }),count)
  mesh.userData.level=true
  mesh.frustumCulled=false
  mesh.count=0
  mesh.visible=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(mesh)
  return mesh
}

export function punts(group,batches){
  const {routes,total}=puntRoutes(level)
  const wake=wakes(group,total)
  const bounds=new T.Sphere(new T.Vector3(),5),pose={center:bounds.center}
  const root=new T.Matrix4(),torso=new T.Matrix4(),seat=new T.Matrix4(),look=new T.Matrix4()
  const {part,rod}=figures(batches,root)
  const box=(...args)=>part(root,3,...args)
  function hull(paint,close){
    box(oak,0,.038,0,1.19,.095,6.84)
    for(const s of sides){
      box(paint,s*.604,.114,0,.063,.365,6.92)
      box(deal,s*.604,.312,0,.085,.045,6.97)
      box(oak,0,.144,s*3.43,1.22,.328,.06)
      if(close){
        box(deal,s*.637,.215,0,.014,.038,6.9)
        for(let i=-4;i<=4;i++)box(oak,s*.561,.191,i*.71,.04,.231,.049)
      }
    }
    if(close)for(let i=-4;i<=4;i++)box(deal,i*.12,.099,0,.096,.032,6.64)
    box(oak,0,.315,2.99,1.16,.055,.91)
    box(paint,0,.199,2.53,1.13,.239,.054)
    seat.makeRotationX(.13).setPosition(0,.17,-2.76).premultiply(root)
    part(seat,3,deal,0,0,0,1.11,.05,1.33)
    for(const z of [-1.38,.32,2.04])box(oak,0,.28,z,1.14,.073,.178)
    box(paint,0,.199,1.39,1.07,.164,1.08)
    box(paint,0,.455,1.94,1.07,.484,.12)
  }
  function head(parent,face,band,locks,brim,close){
    part(parent,0,face,0,.248,.019,.111,.144,.12)
    part(parent,0,locks,0,.289,-.028,.121,.122,.115)
    part(parent,1,straw,0,.356,0,brim,.021,brim)
    part(parent,1,straw,0,.413,0,.137,.099,.139)
    part(parent,1,band,0,.388,0,.14,.037,.141)
    if(close){
      part(parent,0,face,0,.244,.139,.017,.024,.023)
      for(const s of sides)part(parent,0,ink,s*.045,.273,.133,.009,.007,.006)
    }
  }
  function passenger(x,colour,face,turn,close){
    seat.makeRotationY(Math.PI+turn).setPosition(x,.805,1.56).premultiply(root)
    part(seat,0,colour,0,-.164,0,.208,.327,.146)
    part(seat,0,colour,0,-.417,.252,.237,.139,.476)
    part(seat,0,linen,0,.035,0,.193,.094,.142)
    part(seat,0,0x493124,0,.247,-.122,.092,.083,.091)
    head(seat,face,colour,0x563624,.216,close)
    for(const s of sides){
      part(seat,0,colour,s*.2,-.107,.047,.067,.214,.094,s*.089)
      part(seat,0,colour,s*.168,-.285,.181,.066,.069,.161)
      part(seat,0,face,s*.127,-.293,.318,.05,.046,.074)
      part(seat,0,ink,s*.105,-.612,.755,.068,.061,.125)
    }
  }
  const {smoothstep,lerp}=T.MathUtils
  function punter(phase,travel,paint,face,close){
    // Plant the shoe alongside the punter’s foot. During the drive the
    // hull slides past the shoe. Lift it clear before swinging it forward.
    const lift=smoothstep(phase,.5,.69),recover=smoothstep(phase,.59,.91)
    const footZ=-2.12-travel*(1-recover)
    const footY=-1.14+1.28*(lift-smoothstep(phase,.89,1))
    const drive=smoothstep(phase,0,.5)-recover
    const gripY=1.58-.42*drive+.23*(lift-recover)
    const gripZ=-2.17-.49*drive
    const angle=Math.atan2(gripZ-footZ,gripY-footY)
    const dy=Math.cos(angle),dz=Math.sin(angle)
    const x=.707
    rod(deal,x,footY,footZ,x,footY+4.35*dy,footZ+4.35*dz,.024)
    rod(ink,x,footY,footZ,x,footY+.17*dy,footZ+.17*dz,.029)
    const hip=-2.49-.1*drive
    for(const s of sides){
      const z=-2.53+s*.216
      const ankle=.26-.13*(z+2.76)
      part(root,0,ink,.184+s*.101,ankle,z,.083,.066,.148)
      rod(0x414353,.184+s*.101,ankle,z,.19+s*.095,1.055,hip,.083)
    }
    part(root,0,0x414353,.194,1.031,hip,.188,.119,.139)
    const chest=hip+.106-.116*drive
    torso.makeRotationY(1.27).setPosition(.25,1.49-.048*drive,chest).premultiply(root)
    part(torso,0,linen,0,-.158,0,.225,.355,.148)
    part(torso,0,linen,0,-.009,0,.245,.131,.146)
    part(torso,1,paint,0,-.389,0,.207,.078,.138)
    part(torso,0,paint,0,.026,.136,.063,.031,.025)
    look.makeRotationY(-.84+.53*drive).premultiply(torso)
    head(look,face,paint,0x593422,.178,close)
    for(const s of sides){
      const y=gripY+s*.184*dy,z=gripZ+s*.184*dz
      const shoulder=chest+s*.192
      const elbow=lerp(shoulder,z,.5)+s*.115
      const height=(y+1.46)/2-.198
      rod(linen,.25,1.46,shoulder,.458,height,elbow,.078)
      part(root,0,linen,.458,height,elbow,.078,.078,.078)
      rod(face,.458,height,elbow,x,y,z,.051)
      part(root,0,face,x,y,z,.055,.062,.056)
    }
  }
  return function afloat(time,eye,view){
    wake.count=0
    for(const route of routes){
      if(route.bounds.distanceToPoint(eye)>340)continue
      for(let i=0;i<route.count;i++){
        route.sample(i,time,pose)
        const distance=eye.distanceTo(bounds.center)
        if(distance>340||!view.intersectsSphere(bounds))continue
        const {t,phase,travel,id,u}=pose
        root.makeRotationY(route.heading(u)).setPosition(bounds.center)
        if(distance<145)wake.setMatrixAt(wake.count++,root)
        root.multiply(seat.makeRotationZ(.011*Math.sin(tau*phase)))
        const paint=colours[id%5],close=distance<65
        hull(paint,close)
        punter(phase,travel,paint,id%3?0xcc926e:0xb37b5c,close)
        if(id%4!==3){
          const pair=id%3===0
          passenger(pair?-.255:0,colours[(id+1)%5],0xd49e7c,.18*Math.sin(.74*t),close)
          if(pair)passenger(.255,colours[(id+2)%5],0xbf8868,.24,close)
        }
      }
    }
    wake.visible=wake.count>0
    if(wake.visible)wake.instanceMatrix.needsUpdate=true
  }
}
