import {spatialIndex} from './spatial.js'
import {level} from './placement.js'
import {ground} from '../landscape/terrain.js'
import * as T from 'three'
// Store large forms first. Each distance band draws a shorter prefix of the
// same GPU buffers, leaving nearby masonry, fittings and shop stock intact.
const shapes=new Map(),palette=new Map()
const ranges=[Infinity,800,380,185,90,48,26]
function detail(m){
  const x=m[0]**2+m[1]**2+m[2]**2,y=m[4]**2+m[5]**2+m[6]**2,z=m[8]**2+m[9]**2+m[10]**2
  // Area of the largest face. A long thin rail should outlast a button.
  const a=Math.max(x*y,x*z,y*z)
  return a>=16?0:a>=1?1:a>=.0625?2:a>=.004?3:a>=.00025?4:a>=.000016?5:6
}
export function workshop(scene,fixed=false,blocks=[],footprints=[]){
  let rigid
  function buildings(){
    if(!rigid){
      rigid=workshop(scene,true,blocks,footprints)
    }
    return rigid
  }
  const batches=new Map(),matrix=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),scale=new T.Vector3(),rotation=new T.Euler()
  function batch(key,geometry,transform,color){
    const m=transform.elements,x=m[12],z=m[14]
    const source=color?.gas?'gas':color?.display?'display':''
    const bandIndex=detail(m)
    const size=key==='ball'?18:key==='box1,1'?(bandIndex===0?178:64):100
    const fabric=color?.fabric
    const id=key+(fabric?'/'+fabric.id:source)+':'+size+':'+Math.floor(x/size)+':'+Math.floor(z/size)
    let group=batches.get(id)
    if(!group){
      if(!shapes.has(key))shapes.set(key,geometry())
      group={geometry:shapes.get(key),fabric,source,bands:[],count:0}
      batches.set(id,group)
    }
    const tint=fabric?color.tint:source?color[source]:color
    let c=palette.get(tint)
    if(!c){
      c=new T.Color(tint)
      if(typeof tint!=='object')palette.set(tint,c)
    }
    const band=group.bands[bandIndex]??={poses:[],colors:[]}
    band.poses.push(m[0],m[1],m[2],0,m[4],m[5],m[6],0,m[8],m[9],m[10],0,x,m[13],z,1)
    band.colors.push(c.r,c.g,c.b)
    group.count++
  }
  function place(key,geometry,x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
    if(!rx&&!rz){
      const c=Math.cos(ry),s=Math.sin(ry)
      matrix.set(w*c,0,d*s,x, 0,h,0,y, -w*s,0,d*c,z, 0,0,0,1)
    }else{
      q.setFromEuler(rotation.set(rx,ry,rz,'YXZ'))
      matrix.compose(v.set(x,y,z),q,scale.set(w,h,d))
    }
    batch(key,geometry,matrix,color)
  }
  // Only terrain-following surfaces need intermediate vertices.
  function box(x,y,z,w,h,d,...rest){
    const nx=fixed?1:Math.max(1,Math.ceil(w/6)),nz=fixed?1:Math.max(1,Math.ceil(d/6))
    place('box'+nx+','+nz,()=>new T.BoxGeometry(1,1,1,nx,1,nz),x,y,z,w,h,d,...rest)
  }
  // Unit triangular prism. Ridge along X, springing from y=0.
  function gableGeometry(){
    const profile=new T.Shape()
    profile.moveTo(-.5,0)
    profile.lineTo(0,1)
    profile.lineTo(.5,0)
    profile.closePath()
    return new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateY(Math.PI/2)
  }
  const walls=spatialIndex(12)
  let indexed=0
  function free(x,z){
    // Some districts append the bridge obstacles after building the streets.
    while(indexed<blocks.length){
      const block=blocks[indexed++]
      const [a,b,w,d,c=1,t=0]=block
      const u=Math.abs(c*w)+Math.abs(t*d),v=Math.abs(t*w)+Math.abs(c*d)
      walls.add(block,a-u,b-v,a+u,b+v)
    }
    return !walls.at(x,z)?.some(([a,b,w,d,c=1,t=0])=>{
      const dx=x-a,dz=z-b
      return Math.abs(dx*c-dz*t)<w&&Math.abs(dx*t+dz*c)<d
    })
  }
  const api={
    box,blocks,footprints,
    boxMatrix:(transform,color)=>batch('box1,1',()=>new T.BoxGeometry(),transform,color),
    level:(a,b)=>level(buildings(),a,b),
    obstacle(x,z,w,d,yaw){
      blocks.push([x,z,w/2+.23,d/2+.23,Math.cos(yaw),Math.sin(yaw)])
    },
    gable(x,y,z,w,h,d,color,ry=0){
      place('gable',gableGeometry,x,y,z,w,h,d,color,ry)
    },
    footprint(x,z,w,d,a){
      const c=Math.cos(a),t=Math.sin(a)
      footprints.push([[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>
        [x+(c*u+t*v)/2,z+(c*v-t*u)/2]))
    },
    cyl(x,y,z,a,b,h,c,n=10,rz=0,rx=0,ry=0){
      const r=Math.max(a,b), k=a/r,l=b/r
      place('c'+[k,l,n],()=>new T.CylinderGeometry(k,l,1,n),x,y,z,r,h,r,c,ry,rz,rx)
    },
    ball:(x,y,z,w,h,d,c,a=0)=>place('ball',()=>new T.SphereGeometry(1,9,6),x,y,z,w,h,d,c,a),
    beam(x,y,z,X,Y,Z,w,c){
      const dx=X-x,dy=Y-y,dz=Z-z
      box((x+X)/2,(y+Y)/2,(z+Z)/2,w,Math.hypot(dx,dy,dz),w,c,Math.atan2(dx,dz),0,Math.atan2(Math.hypot(dx,dz),dy))
    },
    sign(text,x,y,z,w,h,bg,fg,ry=0){
      const canvas=document.createElement('canvas')
      canvas.width=Math.min(1024,Math.ceil(64*w/h));canvas.height=64
      const g=canvas.getContext('2d')
      g.fillStyle=bg;g.fillRect(0,0,canvas.width,64)
      g.fillStyle=g.strokeStyle=fg;g.strokeRect(4,4,canvas.width-8,56)
      g.font='bold 40px Georgia';g.textAlign='center';g.fillText(text,canvas.width/2,46,canvas.width-20)
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
      m.position.set(x,y,z);m.rotation.y=ry;api.add(m)
    },
    add(o){if(fixed)o.traverse(m=>m.userData.level=true);scene.add(o)},
    block(x,z,w,d,trace=true){
      blocks.push([x,z,w/2+.23,d/2+.23])
      if(trace)footprints.push([x,z,w/2,d/2])
    },
    free,
    finish(){
      rigid?.finish()
      const mat=new T.MeshLambertMaterial()
      for(const {geometry,fabric,source,bands,count} of batches.values()){
        const mesh=new T.InstancedMesh(geometry,fabric||mat,count)
        if(source)mesh.userData.source=source
        mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
        const levels=[]
        let offset=0
        for(let i=0;i<bands.length;i++){
          const band=bands[i]
          if(!band)continue
          mesh.instanceMatrix.array.set(band.poses,offset*16)
          mesh.instanceColor.array.set(band.colors,offset*3)
          offset+=band.colors.length/3
          levels.push({range:ranges[i],count:offset})
        }
        mesh.userData.levels=levels
        mesh.computeBoundingSphere();mesh.boundingSphere.radius+=fixed?0:16
        mesh.receiveShadow=mesh.castShadow=true;api.add(mesh)
      }
      batches.clear()
    }
  }
  return api
}

export function paving(s){
  ground(s)
}
