import {nearbyStreets} from './routes.js'

// A lazy square navigation mesh. Sample only cells touched by searches,
// sharing their surface and level between trips. Moving obstacles never
// enter the tile cache. Survey coordinates are already in world metres.
const pitch=.4,side=32
const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
function road(x,z){
  for(const e of nearbyStreets(x,z)){
    const u=x-e.x,v=z-e.z
    const t=Math.max(0,Math.min(1,(u*e.dx+v*e.dz)/(e.dx*e.dx+e.dz*e.dz)))
    if((u-e.dx*t)**2+(v-e.dz*t)**2<e.width**2/4)return true
  }
  return false
}

export function footmesh(clear,paved,elevation){
  const tiles=new Map()
  function cell(i,j){
    const key=(i>>5)*65536+(j>>5)
    let tile=tiles.get(key)
    if(!tile){
      if(tiles.size>=192)tiles.delete(tiles.keys().next().value)
      tiles.set(key,tile=new Array(side*side))
    }
    const n=(i&31)+side*(j&31)
    if(tile[n]!==undefined)return tile[n]
    const x=i*pitch,z=j*pitch
    if(!clear(x,z))return tile[n]=null
    const flag=paved(x,z,.12)
    return tile[n]={i,j,x,z,h:elevation(x,z),cost:flag?1:road(x,z)?1.8:1.2}
  }
  function straight(x,z,a,b){
    const n=Math.ceil(Math.hypot(x-a,z-b)/.23)
    let y=elevation(x,z)
    for(let k=1;k<=n;k++){
      const u=x+(a-x)*k/n,v=z+(b-z)*k/n
      if(!clear(u,v))return false
      const height=elevation(u,v)
      if(Math.abs(y-height)>.23)return false
      y=height
    }
    return true
  }
  // A* joins surveyed walks across a square, a side street or a gate.
  // Use the authored walks for the long legs. Never cut a diagonal
  // across a blocked corner or join two different decks of a bridge.
  function connect(x,z,a,b){
    const start=cell(Math.round(x/pitch),Math.round(z/pitch))
    const goal=cell(Math.round(a/pitch),Math.round(b/pitch))
    if(!start||!goal||!straight(x,z,start.x,start.z)||!straight(goal.x,goal.z,a,b))return
    const open=[{node:start,g:0,f:0}],scores=new Map([[start,0]])
    while(open.length&&scores.size<650){
      let min=0
      for(let i=1;i<open.length;i++)if(open[i].f<open[min].f)min=i
      const from=open[min],tail=open.pop()
      if(min<open.length)open[min]=tail
      const r=from.node
      if(from.g>scores.get(r))continue
      if(r===goal){
        const points=[[a,b]]
        for(let q=from;q;q=q.from)points.push([q.node.x,q.node.z])
        points.push([x,z])
        // Shorten stair steps while keeping the chosen side of the kerb.
        const path=[]
        for(let i=points.length-1;i>=0;){
          path.push(points[i])
          let k=i-1
          while(k>0&&i-k<6&&straight(...points[i],...points[k-1]))k--
          i=k
        }
        return path
      }
      for(const [di,dj] of directions){
        const next=cell(r.i+di,r.j+dj)
        if(!next||Math.abs(next.h-r.h)>.23)continue
        const g=from.g+next.cost*(di&&dj?1.414:1)
        if(g>=(scores.get(next)??Infinity))continue
        if(di&&dj&&(!cell(r.i+di,r.j)||!cell(r.i,r.j+dj)))continue
        if(!clear((r.x+next.x)/2,(r.z+next.z)/2))continue
        scores.set(next,g)
        open.push({node:next,from,g,f:g+Math.hypot(next.i-goal.i,next.j-goal.j)})
      }
    }
  }
  return {connect,straight,clear:()=>tiles.clear()}
}
