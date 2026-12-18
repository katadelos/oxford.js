import * as T from 'three'
import {grounds} from '../landscape/pitches.js'
import {figures} from './figures.js'

// Illustrative college matches, c.1905. University College, Fyffe album
// catalogue ff.14r and 18r (Seniors match and college XI). The flannels,
// caps, field settings and play are interpretations, not named teams.
const white=0xf8f3e4,flannel=0xe4dbc4,black=0x302828,willow=0xe3af6b
const caps=[0x233656,0x703232,0x225542,0x48395d,0x334c6c]
const sides=[-1,1],pi=Math.PI
const {sin,cos,atan2}=Math
const {lerp,clamp,smoothstep}=T.MathUtils
const faces=[0xd09a75,0xb77d59,0xcd8c69,0x9e6848]
const field=[[-5,14],[7,15],[-17,5],[21,4],[-25,-14],[25,-14],[-12,-32],[11,-34],[33,21]]
// Eleven in the field, two batting and two umpires on each of seven greens.
export const cricketCapacity=7*15

export function matches(batches,air,elevation){
  for(const [i,n] of [16,14,0,2].entries())batches[i].count+=cricketCapacity*n
  const root=new T.Matrix4(),bat=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),2)
  const {part,rod}=figures(batches,root)
  const oval=(...args)=>part(root,0,...args)
  const tube=(...args)=>part(root,1,...args)
  let X,Z,C,S,yaw,team,t,eye,view,shade

  function place(x,z){
    const a=X+C*x+S*z,b=Z+C*z-S*x
    return bounds.center.set(a,elevation(a,b),b)
  }
  // All players share the wicket axis. Limbs and equipment are relative
  // to the player's feet, facing local +z.
  function player(id,x,z,facing,pace=0,bend=0,action=0){
    const p=place(x,z)
    bounds.radius=2.6
    p.y+=1
    if(!view.intersectsSphere(bounds))return
    const distance=eye.distanceTo(p)
    p.y-=1
    const batting=id===0||id===1,keeper=id===2,bowling=id===3,umpire=id>=13
    const cap=umpire?black:batting?caps[(team+2)%caps.length]:caps[team]
    const face=faces[(id+team)%4]
    const cloth=umpire?black:flannel
    const beat=(t+id)*(bowling&&t<1.55||batting?13:8),stride=sin(beat)*Math.min(.36,pace*.086)
    const low=.36*bend+.046*Math.abs(stride)+.007*sin(t*2+id)
    const shoulder=1.36-low,lean=.24*bend+.025*pace
    const heading=yaw+facing
    root.makeRotationY(heading).setPosition(p)
    if(distance<100)shade(p.x,p.y,p.z,.41,.5,heading)
    oval(white,0,1.16-low,lean*.61,.212,.333,.154)
    oval(white,0,shoulder,lean,.246,.126,.143)
    tube(umpire?white:cap,0,.962-low,0,.186,umpire?.42:.049,.142)
    oval(face,0,shoulder+.236,lean+.03,.111,.145,.119)
    oval(black,0,shoulder+.267,lean-.036,.115,.111,.094)
    oval(cap,0,shoulder+.36,lean+.009,.141,.078,.144)
    if(umpire)tube(black,0,shoulder+.336,lean,.196,.026,.193)
    else oval(cap,0,shoulder+.33,lean+.125,.108,.014,.084)
    if(distance<45){
      oval(face,0,shoulder+.228,lean+.144,.019,.024,.026)
      for(const s of sides)oval(black,s*.044,shoulder+.255,lean+.137,.008,.006,.005)
      if(id%3===1)oval(black,0,shoulder+.201,lean+.142,.064,.017,.014)
    }
    const grip=1.01+.24*Math.abs(action)-low
    if(batting){
      // The blade hangs down at guard and swings through towards the bowler.
      bat.makeRotationX(-action).setPosition(-.29,grip,.34).premultiply(root)
      part(bat,1,0x583c2a,0,-.065,0,.023,.342,.023)
      part(bat,3,willow,0,-.548,0,.118,.615,.058)
      part(bat,3,0xc18548,0,-.528,-.037,.06,.543,.024)
    }
    for(const s of sides){
      const foot=s*(batting||keeper?.194:.114),z=s*stride+(batting?s*.139:0)
      const lift=Math.max(0,-s*cos(beat))*Math.abs(stride)*.49
      const knee=.49-low*.46+lift*.4,kz=.037+bend*.284+z*.54
      rod(cloth,s*.1,.933-low,0,foot,knee,kz,.089)
      rod(cloth,foot,knee,kz,foot,.091+lift,z,.077)
      oval(white,foot,.073+lift,z+.046,.086,.065,.151)
      if(batting||keeper){
        rod(white,foot,.121+lift,z+.075,foot,knee+.079,kz+.078,.082)
        if(distance<50)tube(0xb59667,foot,.317+lift,z+.038,.092,.021,.106)
      }
      let hx=s*.265,hy=shoulder-.55,hz=lean+.11-s*stride
      if(batting){
        hx=-.29;hy=grip+s*.056;hz=.34
      }else if(bowling&&s===-1){
        hx=-.246;hy=shoulder-.63*cos(action);hz=lean-.63*sin(action)
      }else if(action&&s===-1){
        hy+=action*.86;hz+=action*.18
      }else if(keeper||bend>.28){
        hx=s*.111;hy=shoulder-.57-.23*bend;hz=lean+.36
      }
      const ex=s*.245,ey=(shoulder+hy)/2-.064,ez=(lean+hz)/2-.047
      rod(white,s*.204,shoulder,lean,ex,ey,ez,.073)
      oval(white,ex,ey,ez,.074,.077,.075)
      rod(umpire?white:face,ex,ey,ez,hx,hy,hz,.052)
      oval(keeper?0x885731:batting?white:face,hx,hy,hz,.063,.076,.064)
    }
  }

  function ball(x,z,h){
    const p=place(x,z)
    root.makeTranslation(p.x,p.y+h,p.z)
    oval(0x991e1b,0,0,0,.046,.046,.046)
  }

  function delivery(number){
    // Seconds from release. The bowler follows through, then walks back
    // to his mark with the returned ball. A drive alternates with a leave.
    const hit=number%2===0,side=number%4<2?1:-1
    const motion=(a,b)=>smoothstep(t,a,b)
    const run=hit?motion(1.04,5.83):0
    const crossing=hit?motion(.8,1.56)-motion(5.39,6.4):0
    const change=hit?motion(5.6,6.56):0
    const swing=hit?-.77*motion(.17,.55)+1.98*motion(.55,.91)-1.21*motion(1,1.77):-.46*(motion(.1,.6)-motion(1.2,1.7))
    player(0,-.32+1.6*crossing-1.3*change,9.23-18.46*run,pi*(1-change),4.8*crossing,.17*(1-crossing),swing+.42*crossing)
    player(1,-1.62+1.3*change,-9.23+18.46*run,pi*change,4.8*crossing,.17,.43*crossing)
    const gather=motion(.63,1.01)-motion(1.23,1.8)
    const toss=motion(1.14,1.72)-motion(1.72,2.22)
    player(2,.48,13.4,pi,0,.38+.33*gather,hit?0:toss)
    const bowling=motion(-.64,0)*pi+motion(0,.63)*pi
    const approach=clamp((t+3)/3,0,1)
    const back=clamp((t-7.1)/8.9,0,1)
    const bowlerZ=-22+13.6*approach+4.6*motion(0,1.55)-18.2*back
    const turn=motion(6.65,7.35)-motion(15.5,16.5)
    const pace=t<0?4.53:t<1.55?3:back>0&&back<1?2:0
    player(3,.4,bowlerZ,pi*turn,pace,0,bowling)
    player(13,0,-11.95,0)
    player(14,-26,9,pi/2)
    const pickup=motion(1,3.86)-motion(5.7,9.3)
    for(let i=0;i<field.length;i++){
      const [a,b]=field[i],collect=hit&&a===side*25
      const x=a+(collect?side*4*pickup:0),z=b+(collect?6*pickup:0)
      const bend=collect?motion(3.58,4.08)-motion(4.22,4.74):.23*(motion(-.92,-.12)-motion(1,2))
      const returning=motion(5.2,5.72)-motion(9.1,9.68)
      const throwArm=motion(4.15,4.76)-motion(4.76,5.22)
      const facing=collect?atan2(-x,bowlerZ-z)+returning*pi:atan2(-x,9-z)
      player(i+4,x,z,facing,collect&&pickup>0&&pickup<1?2.6:0,bend,collect?throwArm:0)
    }
    if(t<0){
      ball(.154,bowlerZ+.113-.63*sin(bowling),1.36-.63*cos(bowling))
    }else if(t<.74){
      const u=t/.74,v=t/.52
      const h=v<1?lerp(1.99,.046,v)+1.32*v*(1-v):.046+3.26*(t-.52)-4.9*(t-.52)**2
      ball(lerp(.154,hit?-.03:.48,u),lerp(-8.29,8.73,u),h)
    }else if(hit&&t<4.15){
      const u=(t-.74)/3.41
      ball(lerp(-.03,side*28.6,u),lerp(8.73,-7.55,u),.056+.48*(1-u)*Math.abs(cos(5*pi*u)))
    }else if(hit&&t<4.76){
      ball(side*28.6,-7.55,lerp(.12,1.5,motion(4.15,4.76)))
    }else if(!hit&&t<1.02){
      ball(.48,lerp(8.73,12.88,(t-.74)/.28),.53)
    }else if(!hit&&t<1.72){
      ball(.48,12.88,lerp(.53,1.5,toss))
    }else{
      const start=hit?4.76:1.72,u=clamp((t-start)/2,0,1)
      const angle=pi*turn
      const handX=.4-.246*cos(angle)+.025*pace*sin(angle)
      const handZ=bowlerZ+.246*sin(angle)+.025*pace*cos(angle)
      ball(lerp(hit?side*28.6:.48,handX,u),lerp(hit?-7.55:12.88,handZ,u),lerp(1.5,.73,u)+9*u*(1-u))
    }
  }
  return function play(time,camera,frustum,contact){
    if(air.wetness.value||air.snow.value||air.dusk.value||air.haze.value>.7)return
    eye=camera;view=frustum;shade=contact
    for(const ground of grounds){
      X=ground.x;Z=ground.z
      if((eye.x-X)**2+(eye.z-Z)**2>300**2)continue
      bounds.center.set(X,elevation(X,Z),Z)
      bounds.radius=46
      if(eye.distanceToSquared(bounds.center)>300**2||!view.intersectsSphere(bounds))continue
      yaw=ground.yaw;C=cos(yaw);S=sin(yaw)
      team=Math.abs(Math.round(X))%caps.length
      const clock=time+Math.abs(Z)%20
      t=clock%20-3
      delivery(Math.floor(clock/20))
    }
  }
}
