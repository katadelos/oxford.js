// Reflected ceiling plans are centred on the bay. The spring y is the
// wall plate for an open roof or the bed of the cove for a flat ceiling.
import {reliefColour} from '../materials.js'
import {sides} from '../range.js'
import {brace,pendant,timber} from '../craft/timber.js'
import {loft,revolve,samples,sweep} from '../geometry/surfaces.js'

const oak='#765036',end='#976846',plaster=reliefColour('#e8dbc1','render'),stucco=reliefColour('#fff0d2','render')

function openRoof(f,{width,depth,y,rise,bays,style,colour,rafters,ties}){
  const a=width/2,b=depth/2,span=depth/bays
  const peak=y+rise,hammer=style==='hammerbeam'
  const line=(a,b,w=.162,d=.175)=>timber(f,a,b,{width:w,depth:d,colour})
  const long=(x,h,w,d)=>line([x,h,-b],[x,h,b],w,d)
  long(0,peak,.212,.178)
  for(const k of sides){
    const x=k*a
    long(x,y-.14,.225,.206)
    for(const t of [.333,.666])long(t*x,peak-rise*t+.144,.146,.159)
    // Common rafters sit on the purlins. The two continuous boarding
    // surfaces pass over the ridge timber without a gap at the top.
    const top=(u,z,h)=>[u*x,peak-rise*u+h,z]
    loft(f,reliefColour(end,'wood'),[.325,.388].map(h=>[top(0,-b,h),top(0,b,h),top(1,b,h),top(1,-b,h)]),
      {smooth:false,caps:true})
    for(let j=0;j<=bays*rafters;j++){
      const z=depth*(j/(bays*rafters)-.5)
      line(top(0,z,.267),top(1,z,.267),.106,.095)
    }
    for(let j=0;j<bays;j++){
      const z=-b+j*span
      for(const hand of sides){
        const at=z+(hand<0?span:0)
        brace(f,[x*.88,y+rise*.12,at],[x*.712,y+rise*.288,at+hand*.23*span],
          [x*.666,y+rise*.334+.144,z+span/2],{width:.092,depth:.091,colour})
      }
    }
  }
  for(let j=0;j<=bays;j++){
    const z=-b+span*j,q=hammer?.64:.534,u=a*(1-q),h=y+q*rise
    line([-u,h,z],[u,h,z],.207)
    if(ties)line([-a,y,z],[a,y,z],.23)
    for(const k of sides){
      const x=k*a,t=k*u
      const member=(x,h,u,v,w)=>line([x,h,z],[u,v,z],w)
      const bow=(x,h,u,v,r,s)=>brace(f,[x,h,z],[u,v,z],[r,s,z],{width:.199,depth:.153,colour})
      member(x,y,0,peak,.221)
      member(x,y-1.259,x,y,.222)
      f.box(x,y-1.23,z,.284,.169,.273,end)
      if(hammer){
        const foot=x*.637,post=peak-rise*.637
        member(x,y,foot*.87,y,.229)
        member(foot,y,foot,post,.187)
        bow(x,y-1.185,x*.936,y-.23,foot,y)
        bow(foot,y,foot*.921,h-.203,.26*t,h)
        pendant(f,foot,y-.08,z,{length:.51,radius:.15})
        for(const v of [.71,.79,.87])member(x*v,y,x*v,peak-rise*v,.082)
      }else{
        bow(x,y-1.173,x*.902,h-.11,t*.244,h)
        member(.61*t,h,.61*t,peak-.61*(rise-q*rise),.112)
      }
      for(const [v,H] of [[x,y],[t,h],[x,y-1.164]])f.cyl(v,H,z,.029,.029,.204,end,8,0,Math.PI/2)
    }
  }
}

function flatCeiling(f,{style,width,depth,y,bays,colour,rafters}){
  const a=width/2,b=depth/2,h=y+.5
  const plane=(d,H)=>[[-a+d,H,b-d],[a-d,H,b-d],[a-d,H,-b+d],[-a+d,H,-b+d]]
  if(style==='timber'){
    f.box(0,h+.057,0,width,.113,depth,end)
    for(let i=0;i<=bays;i++){
      const z=-b+depth*i/bays
      timber(f,[-a,h-.144,z],[a,h-.144,z],{width:.29,depth:.191,colour})
    }
    for(let i=0;i<=rafters*2;i++){
      const x=-a+width*i/(rafters*2)
      for(let j=0;j<bays;j++)timber(f,[x,h-.073,-b+depth*j/bays+.091],
        [x,h-.073,-b+depth*(j+1)/bays-.091],{width:.146,depth:.101,colour})
    }
    return
  }
  const cove=[[0,y],[.082,y],[.082,y+.052],[.112,y+.078],
    ...samples(9,t=>[.387-.275*Math.cos(t*Math.PI/2),y+.084+.315*Math.sin(t*Math.PI/2)]),
    [.426,h-.1],[.426,h-.055],[.481,h]]
  loft(f,plaster,cove.map(([d,v])=>plane(d,v)),{smooth:false})
  f.box(0,h+.052,0,width-.962,.104,depth-.962,plaster)
  const mould=path=>sweep(f,stucco,path,[[-.051,.007],[-.051,-.021],[-.028,-.021],[-.024,-.05],
    [0,-.063],[.024,-.05],[.028,-.021],[.051,-.021],[.051,.007]],{loop:true})
  mould(plane(.578,h))
  const r=a-.681,d=(depth-1.362)/bays
  for(let j=0;j<bays;j++){
    const z=-b+.681+d*(j+.5)
    mould([[-r,h,z],[0,h,z-d*.49],[r,h,z],[0,h,z+d*.49]])
    const radius=Math.min(.483,d*.17)
    for(const scale of [1,1.34])mould(samples(36,t=>[radius*scale*Math.sin(2*Math.PI*t),h,
      z+radius*scale*Math.cos(2*Math.PI*t)],true))
    revolve(f,stucco,[[h-.164,.026],[h-.139,.078],[h-.094,.097],[h-.076,.065],[h-.031,.128],
      [h,radius*.796]],{z,steps:48,caps:true,radius:(v,u)=>v*(.89+.11*Math.cos(u*12))})
  }
}

export function ceiling(f,{style='hammerbeam',width=6,depth=5,y=2.7,rise=2.45,bays=2,
    rafters=5,ties=false,colour=oak}={}){
  if(!(width>2&&Number.isInteger(bays)&&bays>0&&depth/bays>.82&&Number.isInteger(rafters)&&
    rafters>0&&rise>.44))throw Error('Invalid ceiling dimensions')
  const cfg={width,depth,y,rise,bays,style,colour,rafters,ties}
  if(['hammerbeam','arch-braced'].includes(style))return openRoof(f,cfg)
  if(['plaster','timber'].includes(style))return flatCeiling(f,cfg)
  throw Error('Unknown ceiling '+style)
}
