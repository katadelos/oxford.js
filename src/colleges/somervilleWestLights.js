import {material,reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {costs} from '../core/inspection.js'

const stone=material('ashlar','#d4bd96'),cut=reliefColour(stone)
const paint=material('paint','#ddd2b8')
// Taunt POX0150653, extreme left. The sloping seat runs under all
// three boxes. Above the high stone transom is one short pane per
// light. The dark horizontal through the lower panes is a sash rail.
// Deduced section: deep splay, 4 mm quirk, throat clear of the brick.
export const westSeat=profile(-.158,-.117).projection(.218).drip(.016,.007)
  .projection(.018).line(.005,.005).fillet(.061).line(-.006,.006)
  .weather(.147,.045).projection(-.104).points
const transom=profile(-.101,-.052).projection(.131).drip(.012,.005)
  .line(.005,.005).fillet(.05).weather(.115,.049).projection(-.033).points
const upright=stockLoft('somerville-west/mullion',[-.5,.5].map(y=>[
  [-.5,-.5],[-.5,.22],[-.465,.245],[-.465,.269],[-.5,.292],
  [-.5,.344],[-.235,.5],[.235,.5],[.5,.344],[.5,.292],[.465,.269],
  [.465,.245],[.5,.22],[.5,-.5]].map(([x,z])=>[x,y,z])))(stone)
const head=[[-.16,0],[.011,0],[.027,.016],[.027,.096],[.023,.1],[-.16,.1]]

// The garden's relieving arch has a solid tympanum down to the level
// head of the sash (Somerville Section album, June 1918). Pack out the
// entire cut to the curve, including both spandrels, before the arch.
function segment(f,x,y,w,rise,wall){
  const a=w/2,r=(a*a+rise*rise)/(2*rise),angle=Math.asin(a/r)
  const n=Math.ceil(angle/Math.acos(1-.0008/r)),draw=mouldings(f),brick=reliefColour(wall)
  const arc=Array.from({length:2*n+1},(_,i)=>{
    const t=angle*(i/n-1)
    return [x+r*Math.sin(t),y+.056+rise-r*(1-Math.cos(t)),0]
  })
  for(let i=1;i<arc.length;i++){
    const [l,h]=arc[i-1],[u,v]=arc[i],top=y+rise+.1
    draw(cut,[l,y,-.028],[u,y,-.028],[u,v,-.028],[l,h,-.028])
    draw(brick,[l,h,0],[u,v,0],[u,top,0],[l,top,0])
  }
  sweep(f,cut,arc,[[-.061,-.053],[-.061,.018],[-.051,.028],[.003,.028],
    [.015,.016],[.015,-.009],[.011,-.013],[.011,-.056]],
    {up:[0,0,1],closed:true,caps:true})
}

export function lights(f,id,x,y,width,height,n=3,rise=0,{columns=1,seat=true,chamber,use}={}){
  const g=costs?costs.part(f,id):f
  const sill=y-height/2,top=y+height/2,soffit=top-rise
  const divide=height>=1.85&&columns===1
  const bar=divide?sill+(height-rise)*.679:soffit
  const thick=n===1?.067:Math.min(.116,width*.224/n)
  const span=(width-thick)/n,clear=span-thick,left=x-width/2,right=x+width/2
  f.opening({id,x,y,width,height,lights:n,kind:rise?'segmental':'square',rise,
    trim:stone,sill:false,bars:0},(item,wall)=>{
    f.cut(x,top+.05,width,.1)
    if(seat){
      f.cut(x,sill-.0585,width,.117)
      course(g,cut,[[left-.055,sill,0],[right+.055,sill,0]],westSeat)
    }
    if(rise)segment(g,x,soffit,width,rise,wall)
    else course(g,cut,[[left,top,0],[right,top,0]],head)
    const station=chamber?.station??f.survey(x,0)
    for(let i=0;i<=n;i++){
      const u=left+thick/2+span*i
      g.box(u,(sill+soffit)/2,-.064,thick,soffit-sill,.192,upright)
      if(i===n)break
      const c=u+span/2
      function sheet(low,high,kind,rows){
        const h=high-low
        g.box(c,(low+high)/2,-.015,clear,h,.06,{window:{...item,kind,rise:0,
          width:clear,height:h,lights:columns,rows,trim:paint,wall,
          chamber:{station,use,turn:chamber?.turn??0,shift:(chamber?.shift??0)+c-x},
          record:f.describe&&item}})
      }
      if(divide){
        course(g,cut,[[c-clear/2,bar,0],[c+clear/2,bar,0]],transom)
        sheet(bar+.052,soffit,'fixed',1)
      }
      sheet(sill,divide?bar-.052:soffit,height<1.25?'fixed':'sash',
        height<1.25?2:columns===1?2:6)
    }
  })
}
