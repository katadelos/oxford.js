import {axis,both,iron,steel,silver,tar,row} from './bullnoseMetal.js'
import {kingpin,motorWheels} from './bullnoseWheels.js'
export {paint} from './bullnoseMetal.js'

// Datum at mid-wheelbase. Frame is the top of the main pressed channels.
// Springs seat below the front beam and above the rear axle. The Ford's
// transverse stacks shackle to the axle ends instead of the side rails.
export function motorGear(group,b,options){
  const {track,wheelbase,radius:r,frame=.52,transverse,springs=true}=options
  const a=wheelbase/2,x=track*.28,pin=kingpin(track)
  const horn=springs?.35:.08
  function spring(cx,z,span,y,rise,across){
    function at(t,h,w=0){
      return across?[cx+t,h,z+w]:[cx+w,h,z+t]
    }
    for(let i=0;i<7;i++){
      b.sheet(iron,row(16,t=>{
        const d=(2*t-1)*span*(1-.114*i),v=y+rise*(d/span)**2-i*.005
        return [at(d,v,-.021),at(d,v,.021),at(d,v-.004,.021),at(d,v-.004,-.021)]
      }),true)
    }
    for(const k of both){
      const end=at(span*k,y+rise)
      const mount=at(span*k*.96,across?r+.035:frame-.034)
      for(const p of [end,mount]){
        const axisPin=across?axis.z:axis.x
        b.turn(p,axisPin,iron,[[-.026,.015],[.026,.015],[.026,0]],14)
        b.turn(p,axisPin,steel,[[-.032,0],[-.032,.009],[.032,.009],[.032,0]],6)
      }
      for(const side of both)
        b.bar(at(span*k,y+rise,side*.024),at(span*k*.96,mount[1],side*.024),.007,iron)
      b.pipe([at(k*.029,y-.045,-.025),at(k*.029,y+.007,-.025),at(k*.029,y+.011),
        at(k*.029,y+.007,.025),at(k*.029,y-.045,.025)],.0035,steel,6,10)
      b.bar(at(k*.029,y-.042,-.03),at(k*.029,y-.042,.03),.006,iron)
    }
  }
  for(const k of both){
    const X=k*x
    b.sheet(iron,[[-a-horn,.042],[-a,.069],[-a*.72,.088],[a*.64,.088],[a,.064],[a+.4,.052]]
      .map(([z,h])=>[[X-.023,frame,z],[X+.023,frame,z],[X+.023,frame-h,z,.6],[X-.023,frame-h,z,.6]]),true)
    for(const z of [-a-.88*horn,-a-.68*horn,-a,-a*.69,0,a*.48,a*.72,a,a+.28,a+.32])
      b.turn([X,frame-.026,z],[k,0,0],steel,[[.022,.007],[.026,.007],[.028,0]],6)
    if(springs&&!transverse){
      spring(X,-a,.352,r-.031,.082,false)
      spring(X,a,.405,r+.063,.056,false)
    }else if(springs)spring(0,k*a,pin-.036,frame-.054,r+.009-frame,true)
    b.turn([k*pin,r,-a],axis.y,iron,[[-.054,.014],[-.052,.021],[.042,.021],[.05,.016],[.052,0]],14)
    b.turn([k*pin,r,a],[k,0,0],iron,[[-.094,.029],[-.084,.05],[-.077,.114],[-.068,.123],
      [-.012,.123],[-.006,.114],[0,.044],[.052,.031]],44)
    b.bar([X*.85,frame-.07,0],[k*(pin-.107),r-.071,a-.05],.006,steel)
    b.bar([k*(pin-.107),r-.071,a-.05],[k*(pin-.07),r,a],.011,iron)
  }
  for(const z of [-a-.82*horn,-a,0,a,a+.32])b.box(0,frame-.036,z,2*x,.061,.046,iron)
  b.sheet(iron,[[-pin,r],[-pin+.03,r],[-x,r-.056],[x,r-.056],[pin-.03,r],[pin,r]]
    .map(([u,y])=>[[-.022,-.016],[.022,-.016],[.022,-.01],[.006,-.01],[.006,.01],
      [.022,.01],[.022,.016],[-.022,.016],[-.022,.01],[-.006,.01],[-.006,-.01],[-.022,-.01]]
      .map(([h,d])=>[u,y+h,d-a])),true)
  b.bar([-pin,r,a],[pin,r,a],.032,iron)
  b.turn([0,r,a],axis.x,iron,[[-.18,.031],[-.1,.058],[-.043,.098],[-.012,.106],
    [-.012,.112],[.012,.112],[.012,.106],[.043,.098],[.1,.058],[.18,.031]],36)
  b.turn([0,r,0],axis.z,iron,[[-a+.08,.085],[-.28,.098],[-.26,.116],[-.13,.116],
    [-.09,.069],[.05,.043],[.062,.028],[a-.165,.028],[a-.095,.058]],28)
  const e=-x*.72
  b.pipe([[e,frame,-a*.77],[e,r-.041,-a*.36],[e,r-.052,.21],[e,r-.105,a-.21],
    [e,r-.12,a+.12],[e,r-.114,a+.41]],.022,iron)
  b.turn([e,r-.05,0],axis.z,iron,[[-.27,.02],[-.24,.061],[.22,.061],[.26,.021]])
  b.bar([e,r-.114,a+.409],[e,r-.114,a+.412],.018,tar)
  return motorWheels(group,options)
}

// Raised, round-ended strokes. Numbers other than FC 660 are illustrative.
const letters={
  A:['074087','1575'],B:['07006081826303','6384856707'],C:['8160200105276786'],
  F:['070080','0363'],L:['000787'],W:['0007427780'],
  0:['206081856727050120'],1:['214047','2767'],2:['0120608182640787'],
  3:['00206081825323','5384856707'],4:['6067','400484'],5:['8000036384856707'],
  6:['70200105276785836303'],7:['008027'],8:['236382816020010223','2304052767858463'],
  9:['81856727','8363230301206081']
}
export function plate(b,text,k,y,z,x=0){
  const width=text.length*.055+.04
  b.box(x,y,z,width,.106,.012,tar)
  for(const sign of both){
    const u=x+sign*(width/2-.012)
    b.bar([u,y,z],[u,y+.068,z-k*.099],.006,iron)
    b.turn([u,y,z],[0,0,k],steel,[[.006,.004],[.009,.004],[.009,0]],8)
  }
  for(const [i,c] of [...text].entries()){
    if(c===' ')continue
    const centre=x+k*(i-(text.length-1)/2)*.055
    for(const stroke of letters[c]){
      let last
      for(let j=0;j<stroke.length;j+=2){
        const p=[centre+k*(+stroke[j]-4)*.0046,y+(3.5-stroke[j+1])*.009,z+k*.007]
        if(last)b.bar(last,p,.0047,silver,8)
        b.ball(p,.0047,silver,8)
        last=p
      }
    }
  }
}
