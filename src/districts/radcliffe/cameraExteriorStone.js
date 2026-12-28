import {material,reliefColour} from '../../architecture/materials.js'
import {DoubleSide,Mesh,BufferGeometry,Float32BufferAttribute,MeshLambertMaterial,Vector3} from 'three'
import {mouldings,nearby,patch} from '../../architecture/nearby.js'
import {course} from '../../architecture/geometry/moulding.js'
import {samples} from '../../architecture/geometry/surfaces.js'

export const ash='#d4b888',stone='#dfc99c',lip='#ebd5a9',soffit='#bba079'
export const lead=material('lead','#747b80'),iron=material('iron','#252522')
const tints=new Map()
export function colour(c){
  if(c?.finishId)return c
  if(!tints.has(c))tints.set(c,reliefColour(c,'ashlar'))
  return tints.get(c)
}

// The order and basement are independent repeatRelief patterns. Keep
// the long profile runs indexed, split normals only at an actual arris.
export function stonework(f,range=640){
  const draw=mouldings(f,range),surface=patch(f,range)
  const plane=(c,...p)=>draw(colour(c),...p)
  function strip(c,n,section){
    surface(colour(c),samples(n,section))
  }
  function face(c,l,r,b,t,z){
    plane(c,[l,b,z],[r,b,z],[r,t,z],[l,t,z])
  }
  function block(c,l,r,b,t,v,z){
    face(c,l,r,b,t,z)
    face(c,r,l,b,t,v)
    for(const x of [l,r])plane(c,[x,b,v],[x,b,z],[x,t,z],[x,t,v])
    for(const y of [b,t])plane(c,[l,y,v],[r,y,v],[r,y,z],[l,y,z])
  }
  function arch(c,y,profile,n=22,start=-Math.PI/2,end=Math.PI/2){
    for(let j=1;j<profile.length;j++)strip(c,n,t=>{
      const a=start+(end-start)*t
      const point=([r,z])=>[r*Math.sin(a),y+r*Math.cos(a),z]
      return [point(profile[j-1]),point(profile[j])]
    })
  }
  return {f,plane,strip,face,block,arch}
}

// Taunt POX0110237 (1901) and Pettinger, Oxford Light – November
// (St Mary's, 2010). The courses carry round from the window to the
// niche. The exposed courses at the foot of each stage are darker.
// Bed heights on the main order are set out in cameraExteriorBays.
// Stone lengths, joint sections and extent of staining are inferred.
const lime=['#c8ad82','#dbc398','#c5ad88','#d9bd91','#b9a078','#d2b58c','#d6c39d']
const joint='#a28f73'
export function drumCourses(s,radius,levels,half,halves,{far,jamb=0,opening=0,holes=[],wash}={}){
  // Set out the whole arc in half blocks. Adjust the gauge between
  // the jambs to hold the surveyed opening. Break joint across both
  // jambs on the solid courses above the head and below the sill.
  const left=(halves-opening)/2,right=halves-left,angle=Math.asin(jamb/radius)
  const step=(half-angle)/left
  const station=u=>u<=left?u*step-half:u>=right?half-(halves-u)*step:
    angle*(2*(u-left)/opening-1)
  const p=(u,y,r=radius,d=0)=>[r*Math.sin(station(u)+d),y,r*Math.cos(station(u)+d)]
  const bed=y=>y===levels[0]||y===levels.at(-1)?radius:radius-.008
  function panel(first,last,low,high){
    if(high<=low)return
    if(far)return s.strip(ash,Math.ceil((last-first)/2),t=>{
      const u=first+(last-first)*t
      return [p(u,low),p(u,high)]
    })
    for(let i=1;i<levels.length;i++){
      const bottom=Math.max(low,levels[i-1]),top=Math.min(high,levels[i])
      if(top<=bottom)continue
      const margin=Math.min(.007,(top-bottom)/4),d=margin/radius
      for(let a=first,b;a<last;a=b){
        b=Math.min(last,a+2-(a+i)%2)
        const tint=lime[(3*i+a)%lime.length]
        const exposure=wash?.(p((a+b)/2,top)[0],(bottom+top)/2)??1
        const stone=reliefColour(tint,'ashlar').multiplyScalar(exposure*(i===1?.84:1))
        const x=t=>a+(b-a)*t,face=(t,y)=>p(x(t),y,radius,d*(1-2*t))
        s.strip(stone,b-a,t=>[face(t,bottom+margin),face(t,top-margin)])
        for(const [y,h] of [[bottom,bottom+margin],[top,top-margin]])
          s.strip(joint,b-a,t=>[p(x(t),y,bed(y)),face(t,h)])
        for(const t of [0,1])s.plane(joint,p(x(t),bottom,bed(bottom)),p(x(t),top,bed(top)),
          face(t,top-margin),face(t,bottom+margin))
      }
    }
  }
  let last=levels[0]
  for(const [low,high] of holes){
    panel(0,halves,last,low)
    panel(0,left,low,high)
    panel(right,halves,low,high)
    last=high
  }
  panel(0,halves,last,levels.at(-1))
}

// Horizontal soffit, weathered lead cap and raking courses all return
// into the wall. The small window head carries the same shadow lines.
export function pediment(s,y,v,w,h,depth){
  const k=w/6.39,z=v+depth
  s.plane(ash,[-w/2,y,z],[w/2,y,z],[0,y+h,z])
  for(const d of [-1,1])s.plane(stone,[0,y+h,v],[0,y+h,z],[d*w/2,y,z],[d*w/2,y,v])
  const trace=[[-depth,-.086*k],[.10*k,-.086*k],[.13*k,-.035*k],[.23*k,-.035*k],
    [.23*k,.062*k],[.255*k,.091*k],[.255*k,.12*k],[-depth,.12*k]]
  course(s.f,colour(stone),[[-w/2,y,z],[w/2,y,z]],trace)
  const rake=[[-w/2,y+.043*k,z],[0,y+h+.043*k,z],[w/2,y+.043*k,z]]
  course(s.f,colour(lip),rake,trace)
  course(s.f,colour(lead),rake,[[-depth,.12*k],[.286*k,.12*k],[.286*k,.15*k],[-depth,.15*k]])
}

// One sheet per opening, with no opaque or shadow-casting pane behind it.
const glass=new MeshLambertMaterial({color:'#b8c7c9',transparent:true,opacity:.32,depthWrite:false,side:DoubleSide})
glass.forceSinglePass=true
glass.userData.transmit=true
export function panes({vertices,indices}){
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new Mesh(g,glass)
  mesh.userData.maxRange=185
  return mesh
}
export function pane(f,z,r,low,high,round=false){
  const {vertices,indices,pose}=nearby(f,'Camera lights',panes)
  const p=new Vector3(),base=vertices.length/3
  function point(x,y){
    p.set(x,y,z).applyMatrix4(pose).toArray(vertices,vertices.length)
    const i=vertices.length/3-1
    if(i>=base+2)indices.push(base,i-1,i)
  }
  if(low<high){point(-r,low);point(r,low)}
  if(round){
    for(let i=0;i<=24;i++)point(r*Math.cos(i*Math.PI/24),high+r*Math.sin(i*Math.PI/24))
  }else{point(r,high);point(-r,high)}
}
