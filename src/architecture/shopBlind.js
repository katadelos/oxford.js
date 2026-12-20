import * as T from 'three'
import {mouldings} from './nearby.js'
import {sides,iron} from './range.js'

const canvas=new T.Color('#dfd1b1')
const roller={ornament:'#554632'},arm={ornament:iron}

// Oxford History, Covered Market, 1904 detail and Matthison c.1903.
// Pale canvas falls in a shallow curve from a boxed roller. The much
// steeper window blinds above have shorter drops. Colours and hems
// are inferred. Each pair of coordinates is [height, projection].
export function shopBlind(f,{id,x=0,width:w,tint,striped,head=[2.972,.814],
  rail=[2.54,2.04],pivot=[2.103,.707],drop=.177}){
  const [top,back]=head,[y,z]=rail,[pin,mount]=pivot
  if(id)f.part(id,{kind:'awning',x,y:(top+.057+y-drop)/2,width:w,height:top-y+drop+.057,projection:z+.035})
  f.box(x,top,back,w+.09,.113,.137,roller)
  f.box(x,y-.022,z-.033,w,.043,.046,arm)
  for(const k of sides){
    const u=x+k*(w/2-.094)
    f.box(u,pin,mount,.076,.161,.105,roller)
    f.beam(u,pin,mount,u,y-.023,z-.033,.033,arm)
  }

  // Both faces are lit. Share the street cell's bay geometry and
  // carry the stitched widths over the front rail without a seam.
  const quad=mouldings(f),sag=.045+.065*(top-y)
  const n=striped?2*Math.round(w)-1:Math.ceil(w/.987)
  const dye=tint?new T.Color(tint).lerp(canvas,.121):new T.Color('#af9e80')
  function edge(i){
    const u=x+w*(i/n-.5),dip=sag*(i%2?.9:1)
    return [0,.25,.5,.75,1].map(t=>[u,top+(y-top)*t-4*dip*t*(1-t),back+(z-back)*t])
  }
  let left=edge(0)
  for(let i=0;i<n;i++){
    const right=edge(i+1),c=striped&&i%2?dye:canvas
    for(let j=0;j<4;j++)quad(c,left[j],left[j+1],right[j+1],right[j])
    // A narrow bound edge below the weighted valance. A slight
    // ripple in the free edge breaks the straight line of the rail.
    const a=left[4][0],b=right[4][0]
    const end=(u,k)=>[u,y-drop+(k%2?.009:0),z+(k%2?.035:.021)]
    const l=end(a,i),r=end(b,i+1)
    const hem=([x,h,d])=>[x,h+.018,d]
    quad(c,hem(l),hem(r),right[4],left[4])
    quad(dye,l,r,hem(r),hem(l))
    left=right
  }
}
