import * as T from 'three'
import {mph} from './transmission.js'
import {coachbuilder,pi,tau,both,row,arc,axis,sky,enamel,lip,brass,gold,patina,iron,steel,
  silver,tar,rubber,ash,oak,glass} from './bullnoseMetal.js'

function screen(b){
  const y0=1.218
  const pane=(x,y,z=0)=>[x,y,z-.064+.15*(y-y0)]
  const contour=[pane(-.368,y0),pane(.368,y0),
    ...row(12,t=>pane(.316+.052*Math.cos(t*pi/2),1.55+.052*Math.sin(t*pi/2))),
    ...row(12,t=>pane(-.316-.052*Math.sin(t*pi/2),1.55+.052*Math.cos(t*pi/2)))]
  b.sheet(glass,[contour,contour.map(()=>pane(0,1.42))],true)
  b.pipe(contour.slice(2),.0021,'#9fbfbd',6,70)
  b.box(0,y0,-.064,.757,.027,.027,ash)
  for(const h of [y0-.011,y0+.011]){
    b.bar([-.378,h,-.049],[.378,h,-.049],.0026,oak)
    b.bar([-.378,h,-.079],[.378,h,-.079],.0026,ash)
  }
  b.box(0,1.19,-.064,.721,.018,.034,sky)
  for(const k of both){
    b.slab(ash,[pane(k*.353,1.205,-.014),pane(k*.379,1.205,-.014),
      pane(k*.379,1.545,-.014),pane(k*.361,1.56,-.014),pane(k*.353,1.554,-.014)],[0,0,.028])
    for(const d of [-.014,.014])for(const w of [.354,.375]){
      b.bar(pane(k*w,1.229,d),pane(k*w,1.533,d),.0023,oak)
    }
    b.slab(enamel,[[k*.303,1.19,-.099],[k*.383,1.19,-.099],
      [k*.369,1.132,-.099],[k*.347,1.117,-.099]],[0,0,.054])
    b.turn([k*.359,1.204,-.064],[k,0,0],brass,[[0,.011],[.012,.017],[.043,.017],[.044,.009],[.052,.009],[.055,0]])
    for(const dir of both){
      b.bar([k*.408,1.204,-.064],[k*.41,1.204+dir*.019,-.064+dir*.017],.0047,gold)
      b.ball([k*.41,1.204+dir*.019,-.064+dir*.017],.006,brass)
    }
    for(const h of [1.163,1.237,1.514]){
      const u=h>1.2?.365:.35
      b.turn(pane(k*u,h),axis.z,brass,[[-.022,.004],[.016,.004],[.018,.003],[.018,0]],12)
      b.bar(pane(k*u-.002,h-.001,.018),pane(k*u+.002,h+.001,.018),.00055,iron,5)
    }
    b.bar([k*.369,1.179,-.063],[k*.398,.926,.084],.0049,brass)
  }
}

function horn(b){
  b.pipe([[.472,1.127,.146],[.462,1.133,.126],[.447,1.146,.108],
    [.436,1.146,.066],[.417,1.146,.043],[.395,1.146,.008],[.395,1.146,-.151]],.008,patina,12,42)
  const bell=[.395,1.146,-.162]
  b.turn(bell,axis.z,iron,[[-.159,.054],[-.124,.032],[-.092,.023],[-.051,.015],[-.033,.014],
    [-.09,.019],[-.125,.028],[-.159,.052]],36)
  b.turn(bell,axis.z,tar,[[-.059,.016],[-.059,0]])
  b.ring([.395,1.146,-.319],axis.z,.053,.0027,gold,40)
  b.turn(bell,axis.z,brass,[[-.043,.017],[-.033,.017],[-.03,.011],[.007,.011],[.012,.009]],24)
  b.turn([.467,1.127,.148],axis.z,rubber,[[-.027,.016],[-.017,.018],[-.006,.031],[.003,.04],
    [.017,.046],[.033,.048],[.052,.042],[.064,.027],[.072,.009],[.072,0]])
  b.ring([.467,1.127,.171],axis.z,.047,.001,tar)
  b.bar([.369,1.168,-.098],[.39,1.146,-.165],.006,brass)
  b.pipe([[.383,1.174,-.105],[.397,1.192,-.122],[.46,1.205,-.151],[.47,1.214,-.132]],.004,brass)
  const d=[-.31,.01,.95],at=[.47,1.214,-.132]
  b.turn(at,d,iron,[[-.01,0],[-.007,.031],[-.002,.043],[.006,.045],[.006,.041]],32)
  b.turn(at,d,silver,[[.005,.042],[.006,0]],40)
  b.ring([.468,1.214,-.126],d,.043,.0019,brass,40)
}

export function handwheel(group,b,centre,radius=.178,length=.791,normal=new T.Vector3(0,.62,.785).normalize(),paint){
  const wheel=new T.Group()
  wheel.position.set(...centre)
  wheel.scale.set(radius/.178,radius/.178,1)
  wheel.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal)
  group.add(wheel)
  b.turn(centre,normal.toArray(),iron,[[-length,.036],[.064-length,.036],[.096-length,.022],[-.097,.022],[-.094,.024],[-.073,.024],[-.07,.013],[-.009,.013]])
  const m=coachbuilder(wheel)
  // Laminated rim with a shallower groove between each finger grip.
  m.sheet(paint??ash,arc(160,t=>arc(20,a=>{
    const finger=.0012*Math.cos(40*t)*Math.max(0,-Math.sin(a))
    const r=.178+(.014+finger)*Math.cos(a)
    const stain=.937+.053*Math.sin(7*a+2*t)+.04*Math.sin(5*t+.3*Math.sin(19*a))
    return [r*Math.cos(t),r*Math.sin(t),(.014+finger)*Math.sin(a),stain]
  })),true,true)
  for(const h of [-.004,.004])m.ring([0,0,h],axis.z,.191,.00053,paint??oak,100,5)
  for(const t of arc(4,t=>t+.093)){
    const c=Math.cos(t),s=Math.sin(t)
    m.sheet(paint??steel,[[.013,.017,-.012],[.037,.011,-.009],[.112,.007,-.006],[.151,.009,-.004],
      [.163,.013,-.002],[.172,.013,-.002]].map(([r,w,z])=>arc(12,a=>{
        const d=w*Math.cos(a)
        return [c*r-s*d,s*r+c*d,z+.0045*Math.sin(a)]
      })),true)
    m.turn([c*.178,s*.178,0],axis.z,brass,[[.012,.004],[.015,.004],[.016,0]],12)
  }
  m.turn([0,0,0],axis.z,iron,[[-.041,.02],[-.035,.024],[-.011,.024],[-.009,.028],[.001,.028],[.004,.021]])
  m.turn([0,0,0],axis.z,brass,[[.002,.021],[.004,.023],[.009,.023],[.01,.017],[.011,.017],[.011,0]])
  m.turn([0,0,0],axis.z,patina,[[.011,.014],[.019,.014],[.022,.01],[.022,0]],6)
  m.ball([0,0,.022],.007,gold)
  m.finish()
  return wheel
}

export function speedometer(group,centre,maximum=50){
  const origin=new T.Vector3(...centre)
  const dial=new T.Group()
  dial.position.copy(origin)
  dial.rotation.x=-.58
  group.add(dial)
  const m=coachbuilder(dial),c=[0,0,0]
  m.turn(c,axis.z,iron,[[-.086,.041],[-.011,.046],[0,.046],[.006,.043],[.006,.039]])
  m.ring([0,0,.005],axis.z,.041,.0026,brass,52)
  m.turn(c,axis.z,'#f0e1bc',[[.001,.04],[.001,0]],56)
  const point=(t,r,z)=>[r*Math.sin(t),r*Math.cos(t),z]
  // Engraved numerals follow the tangent to the scale. Each thin
  // stroke sits just above the enamel, clear of the needle sweep.
  const figures=[null,[[.25,.72],[.49,1],[.49,0]],[[.12,.78],[.26,1],[.58,1],[.72,.81],[.71,.67],[.1,0],[.73,0]],
    [[.1,1],[.71,1],[.4,.57],[.62,.57],[.76,.31],[.6,.047],[.27,0],[.12,.16]],
    [[.55,0],[.55,1],[.068,.33],[.763,.33]],
    [[.69,1],[.16,1],[.14,.56],[.56,.58],[.74,.42],[.72,.19],[.56,0],[.24,0],[.1,.12]],
    [[.66,1],[.36,.88],[.14,.56],[.12,.21],[.3,0],[.56,0],[.72,.18],[.7,.42],[.51,.55],[.29,.52],[.13,.39]],
    [[.08,1],[.74,1],[.26,0]],
    [[.43,.52],[.13,.72],[.14,.89],[.3,1],[.58,1],[.73,.88],[.71,.71],[.43,.52],
      [.12,.33],[.13,.13],[.3,0],[.57,0],[.74,.14],[.74,.32],[.43,.52]]]
  function label(t,number){
    const a=(u,v)=>[(.0225+v)*Math.sin(t)+u*Math.cos(t),(.0225+v)*Math.cos(t)-u*Math.sin(t),.00154]
    const scale=.0051
    if(number){
      const path=figures[number].map(([x,y])=>a((x-.89)*scale,(y-.5)*scale))
      for(let j=1;j<path.length;j++)m.bar(path[j-1],path[j],.00034,tar,5)
    }
    const ox=number?.00242:0
    m.sheet(tar,[1,.74].map(r=>arc(16,q=>a(ox+r*.00168*Math.sin(q),r*.00274*Math.cos(q)))),true)
  }
  for(let i=0;i<=maximum;i++){
    const t=(i/maximum-.5)*pi*1.54
    m.bar(point(t,.036,.002),point(t,i%5?.033:.029,.002),i%5?.00036:.00068,iron,5)
    if(!(i%10))label(t,i/10)
  }
  m.box(0,-.009,.002,.02,.006,.0016,iron)
  for(let j=-2;j<=2;j++)m.ring([.0037*j,-.009,.003],axis.z,.00135,.00039,'#fcf1ce',10,5)
  m.turn(c,axis.z,glass,[[.006,.038],[.008,0]],48)
  m.finish()
  const needle=new T.Group(),n=coachbuilder(needle)
  dial.add(needle)
  n.slab(iron,[[-.0013,-.008,.003],[.0013,-.008,.003],[0,.031,.003]],[0,0,.0006])
  n.turn(c,axis.z,brass,[[.003,.003],[.005,.003],[.005,0]],12)
  n.finish()
  return speed=>{
    needle.rotation.z=(.5-Math.min(1,Math.abs(speed)/(maximum*mph)))*pi*1.54
  }
}

function instruments(group,b){
  for(const k of both){
    b.slab(oak,[[0,.988,-.098],[k*.357,.988,-.098],[k*.362,1.124,-.098],
      [k*.333,1.16,-.098],[k*.267,1.181,-.098],[0,1.181,-.098]],[0,0,.034])
    // Cut each half of the board along its horizontal grain, easing
    // the top corner into the line of the scuttle.
    b.sheet(oak,row(105,t=>row(42,u=>{
      const y=t*.191+.988
      const inset=.087*Math.max(0,(y-1.126)/.055)**2
      const wave=Math.sin(t*184+3*u+.48*Math.sin(10*u+3*t))+.5*Math.cos(327*t-u*5)
      return [k*u*(.355-inset),y,-.0634,.98+.061*wave]
    })))
    b.pipe([[0,1.18,-.064],[k*.256,1.18,-.064],[k*.332,1.159,-.064],[k*.36,1.124,-.064],[k*.357,.992,-.064]],.004,ash)
    b.bar([0,.993,-.062],[k*.349,.993,-.062],.0046,ash)
    for(const u of [.098,.305])for(const h of [1.013,1.141]){
      b.turn([k*u,h,-.064],axis.z,brass,[[0,.005],[.002,.005],[.003,0]],10)
      b.bar([k*u-.002,h,-.061],[k*u+.002,h,-.061],.0005,iron,4)
    }
  }
  // One inclined ivory dial. The scale, switches and key
  // positions are inferred from the Museum car's rear three-quarter view.
  const needle=speedometer(group,[-.007,1.051,-.023])
  for(const k of both){
    const x=k===1?.216:-.178
    b.slab(patina,[[x-.059,1.011,-.064],[x+.059,1.011,-.064],[x+.063,1.017,-.064],
      [x+.063,1.085,-.064],[x+.057,1.091,-.064],[x-.059,1.091,-.064],
      [x-.065,1.085,-.064],[x-.065,1.017,-.064]],[0,0,.002])
    b.box(x,1.052,-.0613,.12,.072,.0015,k<0?iron:oak)
    for(const u of both)for(const v of both){
      b.turn([x+u*.054,1.052+v*.029,-.061],axis.z,brass,[[0,.003],[.0015,.003],[.0017,0]],10)
      b.bar([x+u*.054-.0014,1.052+v*.029,-.0593],[x+u*.054+.0014,1.052+v*.029,-.0593],.00043,tar,5)
    }
  }
  for(const x of [-.209,-.146,.186,.249]){
    const y=x<0?1.057:1.049
    b.turn([x,y,-.064],axis.z,patina,[[0,.013],[.003,.013],[.006,.009],[.006,0]])
    b.bar([x,y,-.058],[x,y,-.042],.004,steel)
    if(x<0)b.turn([x,y,-.044],axis.z,iron,[[0,.005],[.006,.011],[.012,.011],[.014,0]],16)
    else{
      b.bar([x,y,-.043],[x+.012,y+.017,-.043],.0035,brass)
      b.ball([x+.012,y+.017,-.043],.004,iron)
    }
  }
  for(const x of [.097,.204,.301]){
    b.bar([x,.525,-.072],[x,.59,.013],.007,iron)
    b.turn([x,.584,.006],[0,1,1],iron,[[0,.024],[.009,.025],[.011,0]],14)
    for(const r of [.009,.018])b.ring([x,.591,.013],[0,1,1],r,.0014,rubber,16,6)
  }
  for(const [x,r,h] of [[-.049,.012,.795],[-.103,.009,.741]]){
    b.turn([x,.52,.12],axis.y,iron,[[0,.034],[.018,.034],[.024,.017],[.032,.011]])
    b.pipe([[x,.549,.12],[x,.653,.119],[x-.013,h,.212]],r*.62,steel)
    b.ball([x-.013,h,.212],r*1.72,iron)
  }
  return needle
}

export function cockpit(group,b,rolling){
  screen(b)
  horn(b)
  const wheel=handwheel(group,b,[.205,1.135,.171])
  const needle=instruments(group,b)
  return motorControls(rolling,wheel,needle)
}

export function motorControls(rolling,wheel,needle){
  function update(rig,speed){
    rolling(rig)
    wheel.rotation.z=rig.wheel
    needle?.(speed)
  }
  update({leftLock:0,rightLock:0,frontLeft:0,frontRight:0,rearLeft:0,rearRight:0,wheel:0},0)
  return {update,pin:rolling.pin,pivots:rolling.pivots,rim:wheel}
}
