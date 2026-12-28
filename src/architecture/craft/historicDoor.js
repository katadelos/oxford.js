// Masonry, rebate, leaf, boards and panel heads share a single traced arch.
// Local x,y refer to the host elevation. Height includes the arch rise.
import {reliefColour} from '../materials.js'
import {costs} from '../../core/inspection.js'
import {mouldings} from '../nearby.js'
import {stoneTrace} from '../stoneTrace.js'
import {section,archPath} from '../profiles.js'
import {carving} from '../ornament/relief.js'
import {scroll} from './wrought.js'

const sides=[-1,1]
function furniture(f,{hardware,x,y,z,width,height,hand}){
  const brass=hardware==='brass',colour=brass?reliefColour('#b18a48','brass'):reliefColour('#373636','iron')
  const g=carving(f,{x,y,z,colour,range:125})
  const stop=Math.min(.19,width*.22),handle=hand*(width-stop),h=Math.min(1.17,height*.51)
  if(!brass){
    const length=width*.754
    for(const v of [height*.178,height*.835]){
      const p=[[0,-.047],[.13,-.047],[.18,-.029],[.76,-.021],[.826,-.057],[1,0],
        [.826,.057],[.76,.021],[.18,.029],[.13,.047],[0,.047]]
      g.slab(p.map(([u,t])=>[u*length*hand,v+t]),0,.019)
      for(const t of [.07,.325,.587,.821])g.oval(hand*length*t,v,.021,.017,.017,.01,6)
      if(hardware==='scroll')for(const k of sides){
        const r=Math.min(.096,width*.1)
        scroll(f,{x:x+hand*length*.51,y:y+v+k*r*1.29,z:z+.012,hand:k*hand,radius:r,
          start:hand>0?Math.PI:0,to:[x+length*hand*.22,y+v,z+.012],width:.016,depth:.021,colour})
      }
    }
  }
  const lock=g.child(handle,h,0)
  lock.slab([[0,-.161],[-.048,-.093],[-.048,.09],[0,.144],[.048,.09],[.048,-.093]],-.031,.054,.006)
  lock.oval(0,.043,.04,.047,.047,.04)
  if(brass)lock.tube([[0,.043,.054],[0,.043,.096],[0,-.115,.096],[0,-.115,.021]],.018)
  else lock.tube(Array.from({length:20},(_,i)=>[.075*Math.cos(i*Math.PI/10),-.033+.075*Math.sin(i*Math.PI/10),.073]),.014,{loop:true})
  lock.child(0,0,.024,1,0,.22).slab([[-.009,-.077],[0,-.041],[.009,-.077]],0,.003)
}

export function historicDoor(f,{id,x=0,sill=.12,width,height,kind='boarded',paired=false,
    head='pointed',rise=head==='square'?0:width*(head==='segmental'?.19:.5),paint='#563925',trim='#c4b294',
    hardware=kind==='boarded'?'strap':'brass',rows=[.25,.22,.53],columns=2,boards=6,projection=.15,
    profile,z=f.cut?-.105:.016}){
  if(costs)f=costs.part(f,id)
  const r=width/2,b=sill,t=b+height,s=t-rise,l=x-r,u=x+r
  if(!['square','round','pointed','segmental'].includes(head)||!['strap','scroll','brass'].includes(hardware))
    throw Error('Unknown door head or ironmongery')
  if(!(width>0&&height>rise&&rise>=0&&Number.isInteger(columns)&&columns>0&&Number.isInteger(boards)&&boards>0&&
    rows.length&&rows.every(v=>v>0)))throw Error('Invalid historic door dimensions')
  const y=b+height/2,depth=f.cut?.(x,y,width,height)
  const item=f.part?.(id,{kind:'entrance',x,y,z,width,height,sill,paint,trim,leaf:kind,leafHeight:height,
    paired,head,rise,depth,hardware,boards,columns,rows,projection})
  const draw=mouldings(f,640),trace=stoneTrace(draw),oak=reliefColour(paint,'wood'),stone=reliefColour(trim,'ashlar')
  const shadow=oak.clone().multiplyScalar(.33),highlight=oak.clone().multiplyScalar(1.42)
  // A segmental soffit is a cut through a circle, with non-vertical
  // tangents where it meets the jambs.
  const arch=rise?archPath(x,s,r,rise,head==='pointed',16):[[l,t],[u,t]]
  if(head==='segmental'&&rise){
    const radius=(r*r+rise*rise)/(2*rise),angle=Math.atan2(r,radius-rise)
    for(let j=0;j<arch.length;j++){
      const a=(j/16-1)*angle
      arch[j]=[x+radius*Math.sin(a),t-radius*(1-Math.cos(a))]
    }
  }
  const path=[[l,b],...arch,[u,b]]
  if(rise){
    const mid=(arch.length-1)/2
    trace.plane(stone,.002,[[l,t],...arch.slice(0,mid+1)])
    trace.plane(stone,.002,[[u,t],...arch.slice(mid)])
  }
  section(path,profile??[[-.02,z-.015],[-.02,.025],[.028,.069],[.047,.069],[.069,.038],
    [.086,.054],[.106,projection],[.131,projection],[.154,projection*.79],[.196,-.008]],
    (...p)=>draw(stone,...p))
  trace.plane(shadow,z-.014,path)
  // Clip vertical fields to the sampled soffit without flattening either
  // endpoint. The centre meeting stile can fall on the apex itself.
  function cut(a,c,bottom,drop,cap){
    const knots=cap===undefined?arch.filter(([v])=>v>a+.00001&&v<c-.00001).map(([v])=>v):[]
    // Shrink the panel rails first. Keep the same knot count for every
    // bevel, resampling the soffit at each inset rather than offsetting
    // short segments around a steep tangent.
    return inset=>{
      const left=a+inset,right=c-inset
      const head=[a,...knots,c].map(p=>{
        const v=left+(p-a)/(c-a)*(right-left)
        if(cap!==undefined)return [v,cap-inset]
        const j=arch.findIndex(([u])=>u>=v)
        const [x0,y0]=arch[j-1],[x1,y1]=arch[j]
        return [v,y0+(v-x0)*(y1-y0)/(x1-x0)-drop-inset]
      })
      return [[left,bottom+inset],...head,[right,bottom+inset]]
    }
  }
  const near=stoneTrace(mouldings(f,125))
  const n=paired?2:1,w=width/n,weight=rows.reduce((sum,q)=>sum+q,0)
  for(let i=0;i<n;i++){
    const start=l+i*w,left=start+.007,right=start+w-.007
    const leaf=cut(left,right,b+.009,.01)(0)
    trace.plane(oak,z-.009,leaf)
    if(kind==='boarded'){
      const pitch=(right-left)/boards
      for(let j=0;j<boards;j++){
        const a=left+j*pitch,c=a+pitch
        const board=cut(a+.001,c-.001,b+.013,.016)
        // Use a common contour for both arrises at the crown.
        const bevel=board(.004)
        near.bevel(highlight,board(0),z-.008,bevel,z)
        near.plane(oak.clone().multiplyScalar(.89+(j*7%5)*.058),z,bevel)
      }
    }else if(kind==='panelled'){
      const pitch=(right-left)/columns,d=Math.min(.053,pitch*.135,Math.min(...rows)*(s-b)/weight*.194)
      let bottom=b
      for(const [j,q] of rows.entries()){
        const top=bottom+(s-b)*q/weight
        const last=j===rows.length-1
        for(let col=0;col<columns;col++){
          const a=left+col*pitch
          const field=cut(a+d,a+pitch-d,bottom+d,d,last?undefined:top-d)
          let frame=field(0),v=z-.009,margin=0
          for(const [amount,h,colour] of [[.19,.012,highlight],[.21,.021,oak],[.15,.004,shadow],[.45,.014,highlight]]){
            margin+=amount*d
            const inner=field(margin)
            near.bevel(colour,frame,v,inner,z+h)
            frame=inner
            v=z+h
          }
          near.plane(oak,v,frame)
        }
        bottom=top
      }
    }else throw Error('Unknown historic leaf '+kind)
    furniture(f,{x:i?right:left,y:b,z:kind==='boarded'?z:z+.021,width:right-left,height:s-b,hand:i?-1:1,hardware})
  }
  return item
}
