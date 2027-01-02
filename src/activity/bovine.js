import * as T from 'three'
import {stream} from '../core/stream.js'

const {sin,cos,abs}=Math
const {smoothstep:smooth,clamp}=T.MathUtils
const sx=.434,sy=.956,px=1.03,py=1.31
const dx=px-sx,dy=py-sy,base=Math.atan2(dy,dx),length=Math.hypot(dx,dy)
const bite=.89
const palette=[
  0xffffff,0x574a3e,0x6a5c49,0x524635,0x302820,0x241f1b,0x695e4e, // coronary band, walls, sole
  0x2d2119,0x473225,0x39291d,0x5e4637, // switch
  0x0c0b09,0x241b17,0x412a1c,0x1c1512,0x241b18,0x5e4238,0x916b58,0xae8973,0xe6f2ff // eye
].map(value=>new T.Color(value))

// The original diffuse charts are repainted over both sides of the hide.
// The lower strip carries the hoof wall striations, fine tail hair and
// an untinted section for the lashes and iris.
async function hide(bytes){
  // Herds are detached during compilation. Only the material layout goes
  // into the program list. The viewer owns the five shared textures.
  if(import.meta.worldCompiler)return material(new T.Texture())
  const {buffer,width,height}=await stream({op:'image',url:'data:image/webp;base64,'+bytes})
  return material(new T.DataTexture(new Uint8Array(buffer),width,height))
}
function material(map){
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  const m=new T.MeshLambertMaterial({map,vertexColors:true})
  m.defines={ACTOR:1,SADDLERY:1}
  return m
}

// The reduced mesh indexes the first vertices of the full mesh. Share
// surface attributes and the bind pose among the different coat patterns.
// UV seams split the mesh but retain the welded normals of the sculpt.
async function stock(model,dairy=false){
  const {body,count,near,distant}=model
  const encoded=await fetch('data:application/gzip;base64,'+body)
  const data=await new Response(encoded.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const rest=Float32Array.from(new Int16Array(data,0,count*3),v=>v/12000)
  const uv=new Uint16Array(data,count*6,count*2)
  const normal=Float32Array.from(new Int8Array(data,count*10,count*3),v=>v/127)
  const tags=new Uint8Array(data,count*13,count*3)
  const indices=new Uint16Array(data,count*16)
  const binding=new Uint8Array(count*4),colour=new Float32Array(count*3)
  const joints=new Float32Array(count*8)
  const soles=Array.from({length:4},()=>({x:0,z:0,count:0}))
  const rx=cos(bite),ry=sin(bite)
  let lowest=0,lipX=0
  for(let i=0,j=0;i<count;i++,j+=3){
    binding[i*4+3]=tags[j]
    palette[tags[j+1]].toArray(colour,j)
    const u=rest[j],h=rest[j+1],z=rest[j+2],w=abs(z),part=tags[j+2],k=i*8
    // Skin stations run diagonally from brisket to withers. The bridge
    // of the nose and jaw hinge stay on the far side of the poll.
    joints[k]=smooth(u+.365*(h-1.11),.491,.868)
    joints[k+1]=smooth(u+.22*(h-1.11),.849,1.026)
    const lip=dairy?.984+.036*(u-1.34):1.034+.225*(u-1.34)
    joints[k+2]=smooth(u,1.085,1.317)*(1-smooth(h,lip,lip+.022))
    joints[k+3]=smooth(w,.149,.255)*smooth(h,1.238,1.302)*(1-smooth(h,1.402,1.445))*smooth(u,.854,.953)
    joints[k+4]=part===1?smooth(.932-h,0,.636):0
    joints[k+5]=part
    joints[k+6]=part!==1?(1-smooth(h,.105,.687))*smooth(w,.042,.103)*smooth(abs(u),.184,.354):0
    joints[k+7]=smooth(h,.51,.925)*(1-smooth(h,1.17,1.34))*(1-smooth(abs(u-.033),.18,.439))
    if(h<.002){
      const sole=soles[+(u>0)+2*(z>0)]
      sole.x+=u
      sole.z+=z
      sole.count++
    }
    if(u>1.24&&(h-py)*rx-(u-px)*ry<lowest){
      lowest=(h-py)*rx-(u-px)*ry
      lipX=(u-px)*rx+(h-py)*ry
    }
  }
  function level(n,index){
    for(let i=1;i<index.length;i++)index[i]+=index[i-1]
    return {index,rest:rest.subarray(0,3*n),normal:normal.subarray(0,3*n),joints,
      binding:binding.subarray(0,n*4),uv:uv.subarray(0,n*2),colour:colour.subarray(0,n*3)}
  }
  return {near:level(count,indices.subarray(0,near)),far:level(distant,indices.subarray(near)),soles,lowest,lipX}
}
// The compiler places stock in the survey. A hosted street only needs
// the shared bind poses and hides on the first approach to a herd.
let beef,milk,coats,loading,retryAfter=0
async function loadHerd(){
  const {hereford,jersey,dun,red,piebald,chestnut,roan}=import.meta.hosted
    ?JSON.parse(new TextDecoder().decode(await document.getElementById('terrain').payload('cattle.bin')))
    :await import('./bovineData.js')
  ;[beef,milk,coats]=await Promise.all([
    stock(hereford),stock(jersey,true),Promise.all([chestnut,roan,dun,piebald,red].map(hide))
  ])
}
export const herdCoats={
  acquire(){
    if(coats)return
    if(!loading||retryAfter&&performance.now()>=retryAfter){
      retryAfter=0
      loading=loadHerd()
      // Walkers may first come into range between explicit arrivals.
      // A failed transfer shouldn't trigger a fresh request every frame.
      loading.catch(error=>{
        console.warn('Cattle unavailable',error)
        retryAfter=performance.now()+5000
      })
    }
    return loading
  },
  dispose(){
    for(const coat of coats){
      coat.map.dispose()
      coat.dispose()
    }
    beef=milk=coats=loading=null
  }
}
if(!import.meta.prebuilt)await herdCoats.acquire()

function shape(level){
  const g=new T.BufferGeometry()
  for(const [name,data] of [['position',level.rest],['normal',level.normal]]){
    g.setAttribute(name,new T.BufferAttribute(data.slice(),3).setUsage(T.DynamicDrawUsage))
  }
  g.setAttribute('color',new T.BufferAttribute(level.colour,3))
  g.setAttribute('binding',new T.BufferAttribute(level.binding,4))
  g.setAttribute('uv',new T.BufferAttribute(level.uv,2,true))
  g.setIndex(new T.BufferAttribute(level.index,1))
  g.boundingSphere=new T.Sphere(new T.Vector3(.19,.75,0),1.68)
  return g
}

// Taunt POX0116265 (1890–1900), POX0091306 (1900) and POX0118238 (1906)
// show a mixture of dark, pale and broken coats. The colours, proportions
// of dairy and beef types and each animal's placement are interpretations.
export function bovine(seed,phase,rise){
  let state=Math.imul(seed+17,0x9e3779b1)
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const size=.889+.106*rand()
  // Adjacent pens have consecutive stock numbers. Break up the long
  // runs of a single coat there and retain family likenesses in a field.
  const pen=phase===undefined?2*seed:0
  const coat=(Math.floor(rand()*coats.length)+pen)%coats.length
  const body=coat<2?beef:milk
  const period=15+rand()*9,turn=(rand()-.5)*.65,cadence=3.8+rand()*1.43
  const offset=period*(phase??rand()),idle=rand()*5
  let level=body.far
  const mesh=new T.Mesh(shape(level),coats[coat])
  mesh.scale.set(size,size*(.971+.056*rand()),size*(.936+.109*rand()))
  mesh.receiveShadow=true
  const earSet=(rand()-.5)*.56

  // Plant one forefoot ahead while reaching and take it back on rising.
  // The residual of the local slope is taken up through each pastern.
  const leading=rand()<.5?1:3,reach=.096+rand()*.068
  const heightAtHoof=new Float32Array(4)
  const stride=new Float32Array(4),heightOfStep=new Float32Array(4)
  let forwardHeight
  function plant(){
    for(const [i,{x,z,count}] of body.soles.entries()){
      heightAtHoof[i]=rise(x/count,z/count)
      if(i===leading)forwardHeight=rise(x/count+reach,z/count)
    }
  }

  // The cervical joint carries the poll on an arc. Place the lowest
  // lip on the actual patch of turf at full extension. The skull has
  // its own pitch so that the nostrils point forward as it comes up.
  const {lowest,lipX}=body
  function pose(time,near=true,{weight=0,phase:step=0}={}){
    const next=near?body.near:body.far
    if(level!==next){
      mesh.geometry.dispose()
      level=next
      mesh.geometry=shape(level)
    }
    const {position,normal}=mesh.geometry.attributes,p=position.array,n=normal.array
    const {rest,normal:axes,joints}=level
    const t=time+offset,cycle=t-period*Math.floor(t/period)
    const grazing=phase!==undefined
    const walking=smooth(weight,0,.76)
    const lift=grazing?Math.max(walking,smooth(cycle,0,1.88)-smooth(cycle,4.67,7.03)):1
    const low=1-lift,look=.263*sin(t*.457+idle)+.156*sin(t*.89)+turn
    const advance=grazing?(1-walking)*(1-smooth(cycle,.48,1.36)+smooth(cycle,5.03,5.9)):0
    const stepHeight=.082*sin(Math.PI*advance)+(forwardHeight-heightAtHoof[leading])*advance
    // Lateral sequence, one hind hoof followed by the forefoot on the
    // same side. Hold the hoof over the ground for 62% of a stride.
    for(let foot=0;foot<4;foot++){
      const t=(step+1-foot*.25)%1,swing=smooth(t,.62,1)
      const dx=.92*weight*(.31+swing-t)/mesh.scale.x
      const {x,z,count}=body.soles[foot]
      stride[foot]=dx
      heightOfStep[foot]=weight?rise(x/count+dx,z/count)+.092*weight*sin(Math.PI*swing):heightAtHoof[foot]
    }
    const breath=.006*sin(t*1.757+idle)
    const yaw=look*(.57+.43*lift)+.111*low*sin(t*1.15)
    const Y=sin(yaw),C=cos(yaw)
    const chew=t*cadence+.21*sin(1.78*t)
    const opening=(.5+.5*sin(chew))*(.76+.24*cos(.68*t))
    const grind=.014*cos(chew)*(.5+.5*opening)
    const height=rise(sx+(.58+lipX)*C,(.58+lipX)*Y)+.023+.011*opening+.009*sin(t*2.38)-lowest
    const down=base-Math.asin(clamp((height-sy)/length,-.987,.98))
    const bend=low*down+lift*(.084+.057*sin(.758*t+idle)+.033*weight*sin(4*Math.PI*step))
    const pitch=low*(bite+.029*sin(1.65*t))+lift*(.19+.089*cos(.841*t)+.017*sin(chew))
    const c=cos(bend),s=sin(bend),a=cos(pitch),b=sin(pitch)
    const jointX=dx*c+dy*s+.051*low,jointY=dy*c-dx*s
    const flick=.41*sin(5.24*t)*Math.max(0,cos(.943*t))**5
    const sweep=.081*sin(1.78*t)+flick
    const lag=.093*sin(1.78*t-.6)+.45*sin(5.24*t-.94)*Math.max(0,cos(.943*t-.15))**5
    const blink=Math.max(0,1-abs((t+idle)%4.49-2.2)*8)
    const earL=earSet+.115*sin(3.17*t)+.83*sin(18.5*t)*Math.max(0,sin(1.75*t))**16
    const earR=earSet+.108*sin(3.47*t)+.73*sin(17.4*t)*Math.max(0,cos(1.8*t))**16
    for(let j=0,k=0;j<rest.length;j+=3,k+=8){
      const neck=joints[k],tail=joints[k+4],limb=joints[k+6],ribs=joints[k+7]
      if(!neck&&!tail&&!limb&&!ribs)continue
      let x=rest[j],y=rest[j+1],z=rest[j+2]
      const nx=axes[j],ny=axes[j+1],nz=axes[j+2]
      if(limb){
        const foot=+(x>0)+2*(z>0)
        x+=stride[foot]*limb
        y+=heightOfStep[foot]*limb
        if(foot===leading){
          x+=reach*advance*limb
          y+=stepHeight*limb
        }
      }
      z+=ribs*(z*breath*3+.008*low)
      if(!neck&&!tail){
        p[j]=x;p[j+1]=y;p[j+2]=z
        continue
      }
      if(tail){
        const t=sweep*(1-tail)+lag*tail
        p[j]=x-tail*(.015+t*t*.36)
        p[j+1]=y+tail*t*t*.37
        p[j+2]=z+tail*t
        n[j+1]=ny+nz*t*tail
        n[j+2]=nz-ny*t*tail
        continue
      }
      const skull=joints[k+1],jaw=joints[k+2],ear=joints[k+3],part=joints[k+5]
      const side=z>0?1:-1
      if(ear){
        const angle=side>0?earL:earR
        x+=ear*angle*.088
        y+=ear*angle*.074
        z-=side*ear*angle*angle*.046
      }
      if(part>=3&&blink){
        const top=part<8,weight=1-(part-(top?3:8))*.25
        y+=blink*weight*(top?-.026:.015)
        z+=side*.01*weight*blink
        x+=.006*weight*blink
      }
      y-=.018*opening*jaw
      x+=.005*opening*jaw
      z+=grind*jaw
      const A=(1-skull)*c+skull*a,B=(1-skull)*s+skull*b
      const X=jointX+A*(x-px)+B*(y-py)
      const H=jointY+A*(y-py)-B*(x-px)
      p[j]=x+neck*(sx+C*X-Y*z-x)
      p[j+1]=y+neck*(sy+H-y)
      p[j+2]=z+neck*(Y*X+C*z-z)
      const N=A*nx+B*ny
      n[j]=nx+neck*(C*N-Y*nz-nx)
      n[j+1]=ny+neck*(A*ny-B*nx-ny)
      n[j+2]=nz+neck*(Y*N+C*nz-nz)
    }
    position.needsUpdate=normal.needsUpdate=true
  }
  return {mesh,plant,pose,coat}
}
