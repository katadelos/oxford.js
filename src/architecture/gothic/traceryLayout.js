import {archPath} from '../profiles.js'
import {through,sample,arc,line,combine,regions} from '../geometry/sketch.js'

const eps=1e-7
const at=(curve,x)=>{
  const j=curve.findIndex(([u])=>u>=x)
  if(j<0)return curve.at(-1)[1]
  if(!j)return curve[0][1]
  const [u,v]=curve[j-1],[p,q]=curve[j]
  return v+(q-v)*(x-u)/(p-u)
}
const trim=(curve,a,b)=>[[a,at(curve,a)],...curve.filter(([x])=>x>a+eps&&x<b-eps),[b,at(curve,b)]]
const lift=(curve,y)=>curve.map(([u,v])=>[u,v+y])

// Cusps are the actual intersections of successive lobe arcs. The
// sampling error is measured after stretching the head into the light.
export function cuspedHead(x,spring,r,rise,foils=3){
  const half=foils===3?
    [[-1,0],[-.797,.378],[-.456,.326],[-.327,.791],[0,1]]:
    [[-1,0],[-.874,.26],[-.654,.232],[-.574,.526],[-.31,.555],[-.24,.813],[0,1]]
  if(!(r>0&&rise>0&&(foils===3||foils===5)))throw Error('Expected a trefoil or cinquefoil')
  const arcs=[]
  for(let i=2;i<half.length;i+=2)arcs.push(through(half[i-2],half[i-1],half[i]))
  const left=sample(arcs,.004/Math.max(r,rise))
  return [...left,...left.slice(0,-1).reverse().map(([u,v])=>[-u,v])].map(([u,v])=>[x+r*u,spring+rise*v])
}

// Roundel fitted into a terminal field. Consecutive lobe arcs share
// their cusp points. The axes and radius are local metres, like a light.
export function roundel(x,y,r,foils=0,phase=Math.PI/2){
  if(!Number.isFinite(x+y+r+phase)||!(r>0&&Number.isInteger(foils)&&(foils===0||foils>=3)))throw Error('Invalid roundel')
  if(!foils)return sample([arc([x,y],r,phase)])
  const step=2*Math.PI/foils
  const point=(i,d)=>[x+r*d*Math.cos(phase+i*step),y+r*d*Math.sin(phase+i*step)]
  const throat=1-1.36/foils
  return sample(Array.from({length:foils},(_,i)=>
    through(point(i-.5,throat),point(i,1),point(i+.5,throat))))
}

// Intersecting tracery cuts complete arch bands out of the parent
// aperture. The remaining regions are the lower lights and spandrels,
// including all the little diamonds between crossing ribs. From and to
// are fractions of the local clear field. Spring is measured above sill.
function network(mouth,a,b,ribs){
  const path=p=>p.map((q,i)=>line(q,p[(i+1)%p.length]))
  let lights=[path(mouth)]
  for(const {from,to,spring,rise,width=.095,round=false} of ribs){
    const x=a+(from+to)*(b-a)/2,r=(to-from)*(b-a)/2
    if(!(from>=0&&to<=1&&r>width/2&&rise>width/2&&width>0&&Number.isFinite(spring)))
      throw Error('Invalid intersecting arch')
    const arch=d=>[[x-r-d,-1],...archPath(x,spring,r+d,rise+d,!round,12),[x+r+d,-1]]
    const band=[...arch(width/2),...arch(-width/2).reverse()]
    lights=combine(lights,[path(band)],'difference')
  }
  return regions(lights).map(({outline,holes})=>{
    if(holes.length)throw Error('Unsupported detached tracery rib')
    return sample(outline)
  })
}

// A node splits its field either vertically (weighted lights) or
// horizontally (tiers, heads in metres above the sill). The last tier
// inherits the parent soffit. A raised divider carries its own arch on
// both faces, so a fan of small lights can spring from a broader one.
export function traceryLayout({width,height,rise,design,jamb=.118,mullion=.121,rail=.121}){
  const spring=height-rise,r=width/2-jamb
  if(!(spring>jamb&&rise>jamb&&r>0&&rail>0&&mullion>0&&jamb>0))
    throw Error('Invalid tracery aperture')
  const head=archPath(0,spring,r,rise-jamb,true,22),holes=[]
  function cut(node,a,b,bottom,top){
    const {lights,tiers}=node
    if([lights,tiers,node.roundel,node.ribs].filter(Boolean).length>1)
      throw Error('Expected one tracery division per field')
    if(!(b-a>.093))throw Error('Tracery field too narrow or ambiguous')
    if(lights){
      const bar=node.mullion??mullion
      const weights=lights.map(l=>l.weight??1)
      if(!weights.length||weights.some(w=>!(w>0))||!(bar>0))throw Error('Invalid light widths')
      const unit=(b-a-(lights.length-1)*bar)/weights.reduce((p,q)=>p+q)
      let x=a
      for(const [i,child] of lights.entries()){
        const right=x+weights[i]*unit
        cut(child,x,right,trim(bottom,x,right),trim(top,x,right))
        x=right+bar
      }
      return
    }
    if(tiers){
      if(!tiers.length)throw Error('Empty tracery tier')
      for(const [i,child] of tiers.entries()){
        if(i===tiers.length-1){
          cut(child,a,b,bottom,top)
          break
        }
        const {head:y,arch=0,round=false}=child,t=child.rail??rail
        if(!(Number.isFinite(y)&&t>0&&arch>=0))throw Error('Invalid transom')
        const path=arch?archPath((a+b)/2,y-arch,(b-a)/2,arch,!round,10):[[a,y],[b,y]]
        if(path.some(([u,v])=>v+t/2>=at(top,u)))throw Error('Transom outside its parent arch')
        cut(child,a,b,bottom,lift(path,-t/2))
        // Widen the extrados before intersecting it with the jambs.
        // A vertical translation alone leaves a knife edge at the spring.
        bottom=arch?trim(archPath((a+b)/2,y-arch,(b-a+t)/2,arch+t/2,!round,12),a,b):lift(path,t/2)
      }
      return
    }
    const {cusps=0,rise:h=0,round=false,blind=false,glass}=node
    if(!(h>=0)||cusps&&h===0)throw Error('Supply a positive rise for a cusped head')
    const x=(a+b)/2,r=(b-a)/2
    if(node.roundel){
      const {radius,foils,y,phase}=node.roundel
      const mouth=roundel(x,y,radius,foils,phase)
      if(mouth.some(([u,v])=>u<a||u>b||v>at(top,u)||v<at(bottom,u)))
        throw Error('Roundel outside parent arch')
      holes.push({mouth,blind,glass,maxBevel:radius*.085})
      return
    }
    let crown=top
    if(h){
      const start=at(top,x)-h
      const curve=cusps?cuspedHead(x,start,r,h,cusps):archPath(x,start,r,h,!round,8)
      // Lower the complete head, preserving every cusp, until the
      // first lobe touches its enclosing arch.
      const drop=Math.max(0,...curve.map(([u,v])=>v-at(top,u)))
      crown=lift(curve,-drop)
    }
    if(crown.some(([u,v])=>v-at(bottom,u)<.028)||bottom.some(([u,v])=>at(crown,u)-v<.028))
      throw Error('Tracery head collides with sill at '+x)
    const mouth=[...crown,...bottom.slice().reverse()]
    // Paired jambs of a small fanlight can meet both arches at sharp
    // angles. Each inset station must stay between its neighbours.
    const relief=curve=>Math.min(curve[1][0]-a,b-curve.at(-2)[0])
    const maxBevel=Math.min(h?Infinity:relief(crown),relief(bottom))*.34
    if(!node.ribs)holes.push({mouth,blind,glass,maxBevel})
    else for(const cut of network(mouth,a,b,node.ribs)){
      const l=Math.min(...cut.map(([x,y],i)=>Math.hypot(x-cut.at(i-1)[0],y-cut.at(i-1)[1])))
      holes.push({mouth:cut,blind,glass,maxBevel:Math.min(maxBevel,l*.145)})
    }
  }
  cut(design,-r,r,[[-r,jamb],[r,jamb]],head)
  return {width,height,rise,spring,head,holes}
}
