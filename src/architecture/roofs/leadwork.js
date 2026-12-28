import {reliefColour} from '../materials.js'
import {Color} from 'three'
import {mouldings} from '../nearby.js'
import {through,intersect,line} from '../geometry/settingOut.js'
import {glassFaces} from '../masonry/deepOpening.js'

// Set the rolls down the fall of each clipped roofPlanes facet. Measure
// across the fall from a single plan origin so a rooflight or an adjoining
// wing splits a strip without changing the spacing of its neighbours.
export function leadRolls(f,{panels},{origin=[0,0],spacing=.68,radius=.027,across,
    colour='#828184',range=380}={}){
  if(!(spacing>2*radius&&radius>0))throw Error('Invalid lead sheet dimensions')
  const lead=reliefColour(colour,'lead'),draw=mouldings(f,range)
  for(const poly of panels){
    // Use the area normal so a split at a collinear edge is harmless.
    let x=0,z=0
    for(let i=0;i<poly.length;i++){
      const [a,b,c]=poly[i],[d,e,g]=poly.at(i-1)
      x+=(b-e)*(c+g)
      z+=(a-d)*(b+e)
    }
    const span=Math.hypot(x,z)
    // A flat lead deck has no geometric fall. Its laying angle, like
    // the origin, must survive cuts round stacks and rooflights.
    if(span<1e-8&&across===undefined)continue
    const [u,v]=span<1e-8?[Math.cos(across),Math.sin(across)]:[z/span,-x/span]
    const stations=poly.map(([a,,b])=>u*(a-origin[0])+v*(b-origin[1]))
    const low=Math.min(...stations),high=Math.max(...stations)
    for(let j=Math.ceil((low+radius)/spacing);j*spacing<high-radius;j++){
      const cut=[]
      for(let i=0;i<poly.length;i++){
        const a=stations.at(i-1)-j*spacing,b=stations[i]-j*spacing
        if((a<0)===(b<0))continue
        const p=poly.at(i-1),q=poly[i]
        cut.push(p.map((d,k)=>d+(q[k]-d)*a/(a-b)))
      }
      if(cut.length!==2)continue
      const [a,b]=cut
      if(Math.hypot(a[0]-b[0],a[2]-b[2])<radius*2)continue
      const top=([x,y,z])=>[x,y+1.75*radius,z]
      for(const d of [-radius,radius]){
        const edge=([x,y,z])=>[x+d*u,y-.003,z+d*v]
        draw(lead,edge(a),top(a),top(b),edge(b))
      }
    }
  }
}

// The same convex curb plan cuts the roof and locates the light. Set
// the bearing with three measured points anywhere on the host pitch.
export function roofLight(f,{bearing,plan,upstand=.132,bars=2,
    cover='#797878',glass='#73817f',range=640}){
  if(plan.length!==4||!(upstand>0&&Number.isInteger(bars)&&bars>=0))
    throw Error('Invalid roof light')
  const slope=through(...bearing.slice(0,3))
  const pane=plan.map(([x,z])=>{
    const [,y]=intersect(line([x,0,z],[x,1,z]),slope)
    return [x,y+upstand,z]
  })
  const draw=mouldings(f,range),rim=reliefColour(cover,'lead')
  glassFaces(f,range)(new Color(glass),...pane)
  const rail=([x,y,z],[X,Y,Z],r)=>{
    const k=r/Math.hypot(X-x,Z-z),u=k*(Z-z),v=k*(x-X)
    draw(rim,[x-u,y+.018,z-v],[X-u,Y+.018,Z-v],[X+u,Y+.018,Z+v],[x+u,y+.018,z+v])
  }
  for(let i=0;i<4;i++)rail(pane[i],pane.at(i-1),.047)
  for(let i=1;i<=bars;i++){
    const at=(a,b)=>a.map((d,j)=>d+(b[j]-d)*i/(bars+1))
    rail(at(pane[0],pane[1]),at(pane[3],pane[2]),.019)
  }
  return {plan,upstand}
}
