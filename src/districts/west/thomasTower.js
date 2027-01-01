import {retain} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides,iron} from '../../architecture/range.js'
import {archOrder,skeletonDial} from '../../architecture/lombard.js'
import {squareLights,traceriedLights} from '../../architecture/pointedLights.js'
import {fallPipe} from '../../architecture/roofs/eavesIron.js'
import {material} from '../../architecture/materials.js'

// POX0106344. The east louvres are squeezed over to the south side
// of the ridge. The dial sits beside them, not on the west door axis.
function dial(f){
  const g=retain(f,'east-clock',800)
  const brass=material('iron','#d7be85'),rim=material('iron','#614c39')
  const x=1.127,y=12.534,r=.985
  g.cyl(x,y,.048,r,r,.103,material('paint','#383932'),72,0,pi/2)
  for(const [d,w,z,c] of [[-.014,.108,.116,rim],[.038,.037,.14,brass],[.084,.032,.095,rim]])
    archOrder(f,x,y,r+d,w,z,[c],{angle:2*pi,depth:z+.01})
  skeletonDial(g,x,y,r,{paint:brass})
}

// Stepped water tables. Take the bed joint back round the angle too.
// The moulded end block rises over both faces of the solid parapet.
function crown(g,w,stone,trim,edge){
  for(const [y,h,d,c] of [[13.961,.083,.077,edge],[14.033,.071,.137,stone],
    [14.11,.104,.176,trim],[14.194,.067,.106,stone]])
    g.box(0,y,d/2-.047,w+2*d-.094,h,d+.094,c)
  g.box(0,14.507,-.177,w,.617,.354,stone)
  const span=w/7
  for(let i=-3;i<=3;i++){
    const x=i*span,high=i%2!==0,bed=high?15.345:14.815
    if(high)g.box(x,15.08,-.177,span,.532,.354,stone)
    g.box(x,bed+.008,-.174,span+(high?.081:0),.076,.441,edge)
    g.box(x,bed+.066,-.174,span+(high?.059:0),.041,.422,trim)
    for(const k of sides){
      if(high&&Math.abs(i+k)<=3)g.box(x+k*span/2,15.081,-.172,.071,.532,.432,edge)
    }
  }
}

// Thin open bed joints over the common mass of the pier. Carry the
// outer stones round the angle so the perpends break joint on the
// return as well as the face. Leave the weathering clear.
export function dressedSpur(g,x,bottom,stages){
  const shades=['#baad94','#b9aa92','#beb099','#c1b49d','#b6a990'].map(c=>material('weatheredAshlar',c))
  let bed=bottom
  for(const {top,width:w,depth:d,weather=.19} of stages){
    const rise=top-weather-bed
    if(d<.35||rise<.29)break
    const n=Math.ceil(rise/.35),h=rise/n
    for(let i=0;i<n;i++){
      const y=bed+h*(i+.5),bond=i%2
      const l=w*(bond?.606:.394)
      for(const k of sides){
        const c=shades[(i+(k>0?2:0))%5]
        const length=k<0?l:w-l
        g.box(x+k*(w-length)/2,y,d+.001,length-.006,h-.007,.021,c)
        const reach=d*((k>0)===!!bond?.502:.318)
        g.box(x+k*(w/2+.001),y,d-reach/2,.021,h-.007,reach-.006,c)
        const m=Math.ceil((d-reach)/.635),step=(d-reach)/m
        for(let j=0;j<m;j++)g.box(x+k*(w/2+.001),y,(j+.5)*step,.021,h-.007,step-.006,shades[(j+i+1)%5])
      }
    }
    bed=top
  }
}

export function thomasTower(s,order,portal,{shell,base,wall,stone,trim,edge}){
  const f=face(s,-417,351.73),depth=6.4,width=6,eaves=14.18
  const b=building(f,{...shell,id:'st-thomas/tower',base,depth,width,eaves,wall,roof:{type:'flat',cover:iron}})
  f.box(0,(base+eaves)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,wall)
  f.box(0,eaves,-depth/2,width-.37,.078,depth-.37,iron)
  f.block(0,-depth/2,width,depth)
  for(const [id,x,z,yaw,w] of [['south',0,0,0,width],['east',3,-3.2,pi/2,depth],
    ['north',0,-depth,pi,width],['west',-3,-3.2,-pi/2,depth]]){
    const g=b.elevation(id,face(f,x,z,yaw),{width:w,skin:true})
    const axis=id==='east'?-1.119:0
    squareLights(g,{id:'belfry',x:axis,sill:11.46,width:1.679,height:2.144,lights:2,
      arch:.254,shutter:true,stone,trim})
    order.label(g,{x:axis,width:1.82,spring:13.674,drop:.32,stops:false})
    if(id==='east')dial(g)
    if(id==='west'){
      portal(g,{id:'west-door',width:1.57,height:2.648,spring:2.231,cut:true})
      order.label(g,{spring:3.067,width:2.328,drop:.68})
      traceriedLights(g,{stone,trim,lights:3,id:'west-window',x:0,sill:3.462,width:2.412,height:4.649,rise:1.269,
        design:{tiers:[{head:3.286,lights:Array.from({length:3},()=>({rise:.36,cusps:5}))},
          {lights:Array.from({length:6},()=>({})),mullion:.083}]},pitch:.17})
      order.label(g,{spring:6.842,width:2.691,rise:1.414,drop:.27})
    }else if(id!=='east'){
      squareLights(g,{id:'ringing-room',sill:7.54,width:1.23,height:1.677,lights:2,arch:.208,stone,trim,square:true})
      order.label(g,{spring:9.262,width:1.39,drop:.317})
      if(id==='south'){
        fallPipe(g,-1.503,14.074,0,.183,.137)
        for(const [y,w,h] of [[13.831,.181,.081],[13.922,.264,.112],[13.988,.311,.041]])
          g.box(-1.503,y,.161,w,h,w,iron)
      }
    }
    crown(g,w,stone,trim,edge)
    // The quoin changes hand on each lift. The return is a complete
    // block rather than a row of squares flush with the rubble.
    for(let j=0;j<43;j++)for(const k of sides){
      const l=(j+(k>0?1:0))%2?.472:.296
      const y=.147+j*.321
      g.box(k*(w/2-l/2),y,.001,l,.315,.045,j%3===1?stone:edge)
    }
    if(id!=='east')for(const k of sides){
      const u=k*(w/2-.938)
      g.box(u,13.972,.246,.16,.174,.673,edge)
      g.box(u,13.964,.582,.114,.068,.016,'#675f50')
      g.box(u,13.868,.118,.218,.104,.347,stone)
    }
  }
  for(const k of sides){
    const spur=b.elevation('spur-'+k,face(f,-2.776,k>0?-.222:-6.178,k>0?-pi/4:-3*pi/4),{width:.94})
    const stages=[
      {top:3.41,width:1.075,depth:1.719},{top:7.641,width:.963,depth:1.346},
      {top:11.23,width:.832,depth:.928,weather:.49},{top:11.75,width:.782,depth:.268,weather:.507}]
    order.buttresses(spur,{axes:[0],base:-.45,stages})
    dressedSpur(spur,0,-.45,stages)
    for(const [y,d,w] of [[3.23,1.719,1.075],[7.46,1.346,.963],[10.751,.928,.832]]){
      spur.box(0,y-.043,d/2,w+.122,.053,d+.129,edge)
      spur.box(0,y,d/2,w+.146,.046,d+.154,trim)
    }
  }
}
