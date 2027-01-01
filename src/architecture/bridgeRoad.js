import {BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {laneIndex} from '../landscape/carriageway.js'
import {courseAt} from '../landscape/roadPlan.js'
import {deckMetal,setts} from '../landscape/sett.js'
import {wheelProfile} from '../landscape/wheelways.js'
import {world} from '../survey/southRoads.js'

// Keep the through street's course book, even where a narrower towpath
// runs under the bridge. A deck is a separate structure above the bed,
// so its vertices take the builder's level rather than the ground cut.
function street(f,x){
  const [a,b]=world(...f.survey(x,0)),[u,v]=world(...f.survey(x+1,0))
  let best=Infinity,road
  for(const p of laneIndex().at(a,b)??[]){
    const alignment=Math.abs((u-a)*p.c+(v-b)*p.t)
    if(p.access||alignment<.86)continue
    const d=Math.max(0,Math.min(p.length,(a-p.a)*p.c+(b-p.b)*p.t))
    const dist=Math.hypot(a-p.a-d*p.c,b-p.b-d*p.t)
    if(dist>p.radius||dist+4*(1-alignment)>=best)continue
    best=dist+4*(1-alignment)
    road=p
  }
  return road
}

export function bridgeSurface(f,{stations,half,level,stone,offset}){
  const road=street(f,(stations[0]+stations.at(-1))/2)
  const tram=stone==='tram-setts'||stone==null&&road?.tram
  if(tram){
    // The same 2 m pitched strip passes between the two macadam
    // shoulders on the street. Do not stretch it with the opening.
    const strip=Math.min(.995,half)
    surface(f,road,stations,half,level,-strip,strip,true,true)
    if(strip<half)for(const k of [-1,1])
      surface(f,road,stations,half,level,k<0?-half:strip,k<0?-strip:half,false,true)
  }else surface(f,road,stations,half,level,-half,half,stone??(road?.finish>=128),false,offset)
}

function surface(f,road,stations,half,level,from,to,pitched,tram,offset){
  const pos=[],colour=[],uv=[],indices=[]
  const n=2*Math.ceil((to-from)/.58)
  // Project through the original street mitres. Keep texture coordinates
  // local to a few repeats so a packed vertex retains the narrow joints.
  const chart=road&&{line:road.line,width:2*road.r}
  const origin=road?4*Math.floor(road.station/4):0
  function row(x){
    for(let j=0;j<=n;j++){
      const d=from+j*(to-from)/n,i=pos.length/3
      const z=offset?offset(x,d):d
      const [a,b]=world(...f.survey(x,z))
      let u=-z,v=x
      if(road){
        const {cross,along}=courseAt(chart,a,b)
        u=cross;v=along-origin
      }
      const wear=road&&wheelProfile(road,-u,v+origin-road.station)
      const gutter=Math.max(0,1-(half-Math.abs(d))/.44)
      const tint=(1-.24*gutter)*(pitched?(tram?.73:.96)+.06*(wear?.rut??0):.68-.19*(wear?.rut??0))
      colour.push(tint,tint,tint)
      pos.push(x,level(x,z),z)
      uv.push(u/4,v/4)
      if(i>n&&j){
        const p=i-n-1
        indices.push(p-1,p,i-1,i-1,p,i)
      }
    }
  }
  row(stations[0])
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],count=Math.ceil((b-a)/.8)
    for(let j=1;j<=count;j++)row(a+(b-a)*j/count)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setAttribute('color',new Float32BufferAttribute(colour,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new Mesh(g,new MeshLambertMaterial({map:pitched?setts():deckMetal(),vertexColors:true}))
  mesh.receiveShadow=true
  f.add(mesh)
}
