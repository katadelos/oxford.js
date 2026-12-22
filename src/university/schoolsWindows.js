// High Street, Street View July 2026. The tall hall pairs have iron
// guards, then lozenges, then two tiers of clear roundels. Projecting
// rooms replace two tiers with blind ashlar and carved outer panels.
import {Color} from 'three'
import {face,sides,pi} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {sweep,samples} from '../architecture/geometry/surfaces.js'
import {sill} from '../architecture/classical/portico.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {leadedLight} from '../architecture/craft/leaded.js'

const pale=new Color('#e6cea4'),bed=new Color('#b69972'),deep=new Color('#846b4f')
const panel=new Color('#ceb78f'),glass=new Color('#9aaba6')
const rect=(x,b,t,w)=>[[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]
const lower=[[3.54,.195,'guard'],[4.73,0,'blind'],[6.83,.287,'diamond']]
const upper=[[8.29,0,'blind'],[9.69],[11.16,.309]]
// Earth L22 (866,268), 188° at 14° and 33°, with opposing obliques
// from 852.03 and 871.75. Three narrow pairs over the porch roof.
// Only one stone transom. The finer horizontal bars are iron.
const overdoor=[[9.05],[11.16,.287]]
const hall=[[4.64,0,'guard'],[6.91,0,'diamond'],[9.05],[11.16,.292]]

// Paired tendrils growing from a vertical stem with alternately
// reversed scrolls and an upright spray. Undercuts stay dark.
function foliage(f,x,y,z,w,h,hand){
  const g=carving(f,{x,y,z,size:w,colour:'#c9ad81',range:100}),r=h/w/2
  g.tube([[0,-r,.008],[0,-.226,.079],[0,0,.04],[0,.226,.079],[0,r,.008]],.031,{steps:5})
  for(const k of sides)for(const j of sides){
    const a=g.child(0,j*r*.496,.02,1,j===hand?0:pi)
    a.tube(samples(16,t=>{
      const theta=t*2.61*pi,d=.297-.277*t
      return [k*(.224-d*Math.cos(theta)),d*Math.sin(theta),.026+.045*t]
    }),.032,{steps:4})
    blade(a.child(k*.036,-.161,.022,.533,-k*.858),{lobes:3,veins:false})
  }
  for(const k of sides){
    blade(g.child(0,0,.044,.485,k*pi/2),{lobes:2,veins:false})
    blade(g.child(0,k*r*.435,.051,.524,k>0?0:pi),{lobes:3,veins:false})
  }
}

function register(f,id,x,width,n,base,rows){
  const top=rows.at(-1)[0],height=top-base
  const grouped=i=>n===5?i===0||i===3:n===6&&i%2===1
  const bar=n===1?.056:.073,extra=.192,d=(width-(n+1)*bar-(n===1?0:2*extra))/n
  f.opening({id,x,y:base+height/2,width,height,lights:n,bars:rows.length-1,kind:'tracery',rise:rows.at(-1)[1]},()=>{
    const g=face(f,x,0),stone=stoneTrace(mouldings(g,900)),glaze=stoneTrace(glassFaces(g,900))
    const outline=rect(0,base,top,width),holes=[],piers=[]
    let u=-width/2+bar+d/2
    for(let i=0;i<n;i++){
      let b=base+.068
      for(const [t,rise,type] of rows){
        const path=rise?openingContour({x:u,width:d,sill:b,head:t-.061,rise,steps:5}):rect(u,b,t-.061,d)
        holes.push(path)
        const blind=type==='blind',carved=blind&&n===5&&(i===0||i===4)
        let edge=path,z=.089
        for(const [inset,depth,c] of [[.018,.061,pale],[.024,.03,bed],[.047,.03,pale],[.062,.014,pale],
          [.07,-.022,bed],[.07,carved?-.099:blind?-.05:-.119,deep]]){
          const next=insetContour(path,inset)
          stone.bevel(c,edge,z,next,depth)
          edge=next
          z=depth
        }
        if(blind){
          stone.plane(carved?deep:panel,z,edge)
          if(carved)foliage(g,u,(b+t-.061)/2,z,d-.145,t-b-.198,i===0?-1:1)
        }else{
          glaze.plane(glass,z,edge)
          leadedLight(g,edge,{z,guard:type==='guard',device:type})
          if(rows===overdoor&&rise)for(const v of [10.041,10.701])
            g.box(u,v,z+.029,d-.14,.034,.026,'#282d31')
        }
        b=t+.061
      }
      if(grouped(i))piers.push(u+(d+bar+extra)/2)
      u+=d+bar+(grouped(i)?extra:0)
    }
    stone.plane(pale,.089,outline,holes)
    stone.bevel(bed,outline,.089,outline,-.14)
    const section=[[-.121,0],[-.121,.048],[-.104,.052],[-.091,.074],[-.091,.101],[-.058,.101],
      [-.05,.084],[-.034,.107],[0,.116],[.034,.107],[.05,.084],[.058,.101],[.091,.101],
      [.091,.074],[.104,.052],[.121,.048],[.121,0]]
    for(const p of piers)sweep(g,pale,[[p,base-.036,.085],[p,top+.072,.085]],section,{up:[0,0,1],caps:true})
    if(n>1){
      sweep(g,pale,[[-width/2,base,.073],[-width/2,top,.073],[width/2,top,.073],[width/2,base,.073]],
        [[-.217,-.081],[-.217,.008],[-.178,.041],[-.159,.083],[-.118,.083],[-.104,.065],
          [-.092,.036],[-.072,.036],[-.072,.069],[-.039,.069],[-.022,.022],[-.022,0]],
        {up:[0,0,1],caps:true})
    }
    sill(g,{width:width+(n===1?.082:.449),y:base,style:'victorian'})
  })
}

export function highLights(f,id,x=0){
  if(id==='lower')register(f,id,x,4.69,5,2.024,lower)
  else if(id==='upper')register(f,id,x,4.69,5,7.16,upper)
  else if(id==='above-porch')register(f,id,x,4.104,6,5.962,overdoor)
  else register(f,id,x,4.624,6,2.024,hall)
}

export function returnLight(f,id='return'){
  register(f,id+'-lower',0,.76,1,2.024,lower)
  register(f,id+'-upper',0,.76,1,7.16,upper)
}
