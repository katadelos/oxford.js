import * as T from 'three'
import {vehicleColours} from '../core/paletteAttribute.js'
import {jointCount} from './horse.js'
import {equine,horseTail} from './equine.js'
import {dapples,stable,pairs} from './coats.js'
import {finish} from './coachwork.js'
import {harness} from './harness.js'

// One continuous weighted skin, including the metalwork on the moving
// cheek. Cart coordinates are absolute. The dray and canal rigs pivot
// about a local origin below the saddle, 2.91 m from the axle.
export function horseSkin(coat,centre=0,gear,{pattern,pair=false,part}={}){
  const points=[],normals=[],colours=[],uv=[],faces=[],details=[],binding=[],joints=[],weights=[]
  const colour=new T.Color(),up=new T.Vector3(0,1,0)
  let joint=0
  function surface(shape,tint){
    const {position:p,normal:n,color:c,skinIndex:id,skinWeight:w}=shape.attributes
    const atlas=shape.userData.coat&&shape.attributes.uv
    const slot=shape.userData.finish??finish(tint,coat),start=points.length/3
    colour.set(tint)
    for(let i=0;i<p.count;i++){
      colours.push(colour.r*(c?.getX(i)??1),colour.g*(c?.getY(i)??1),colour.b*(c?.getZ(i)??1))
      if(pattern)continue
      points.push(p.getX(i)-centre,p.getY(i),p.getZ(i))
      normals.push(n.getX(i),n.getY(i),n.getZ(i))
      if(atlas)uv.push(atlas.getX(i),atlas.getY(i))
      else uv.push(0,0)
      const a=id?id.getX(i):joint,b=id?id.getY(i):0,d=id?id.getZ(i):0
      binding.push(a,b,d,slot)
      if(centre)joints.push(a,b,d,0)
      if(w)weights.push(w.getX(i),w.getY(i),w.getZ(i),0)
      else weights.push(1,0,0,0)
    }
    if(pattern)return
    const indices=shape.userData.detail?details:faces
    if(shape.index)for(const i of shape.index.array)indices.push(start+i)
    else for(let i=0;i<p.count;i++)indices.push(start+i)
  }
  function beam(x,y,z,X,Y,Z,width,tint,top=0,bottom=0){
    const axis=new T.Vector3(X-x,Y-y,Z-z)
    const rod=new T.CylinderGeometry(width/2,width/2,axis.length(),8)
    const p=rod.attributes.position,links=new T.Uint8BufferAttribute(new Uint8Array(p.count*4),4)
    for(let i=0;i<p.count;i++)links.setX(i,p.getY(i)>0?top:bottom)
    rod.setAttribute('skinIndex',links)
    rod.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
    surface(rod.translate((x+X)/2,(y+Y)/2,(z+Z)/2),tint)
  }
  const skin={surface,beam},select=i=>joint=i
  if(!part){
    equine(skin,select,coat)
    horseTail(skin,select,coat.mane,pair)
  }
  const g=new T.BufferGeometry()
  g.userData.hide=pattern?pattern.userData.hide:{faces:faces.length,details:details.length}
  if(pattern){
    // The leather and metal beyond the hide are identical within each
    // hitch. Reuse their colour too, without drawing every strap again.
    const paint=pattern.attributes.color
    for(let i=colours.length/3;i<paint.count;i++)colours.push(paint.getX(i),paint.getY(i),paint.getZ(i))
  }else{
    harness(skin,select,gear?'tow':pair?'pair':'single',centre?1:0,part)
    gear?.(skin,select)
  }
  g.setAttribute('color',vehicleColours(colours))
  if(pattern){
    for(const name of ['position','normal','uv','binding','skinWeight'])g.setAttribute(name,pattern.attributes[name])
    g.userData.distant=pattern.userData.distant
    g.setIndex(pattern.index)
    return g
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('binding',new T.Uint8BufferAttribute(binding,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  if(centre)g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  g.userData.distant=faces.length
  g.setIndex(faces.concat(details))
  return g
}

export function horseMaterial(){
  const material=new T.MeshLambertMaterial({vertexColors:true,map:dapples()})
  material.defines={SADDLERY:1,ACTOR:1}
  return material
}

// Same three influences in the street, depth and velocity passes. Every
// instance owns one row. Slots 1 and 11 drive the carriage axles only.
const patterns=new Map()
export function* roadCoats(){
  for(const coat of new Set(stable))yield [coat,false]
  for(const coat of new Set(pairs.flat()))yield [coat,true]
}
export function roadHorse(coat,pair){
  // Bay, seal, black, chestnut and flaxen have the same atlas layout.
  // Keep the grey's wider photographic island separate.
  const pattern=!coat.dapple&&patterns.get(pair)
  const near=horseSkin(coat,0,null,{pattern,pair})
  if(!coat.dapple&&!pattern)patterns.set(pair,near)
  return near
}

// The same individual on the road and in a stall. Share the vertex
// buffers and index only the hide, hair, face and shoes. The harness
// can then go on and come off one piece at a time, across all coats.
export function looseHorseBatches(road){
  const g=new T.BufferGeometry(),hide=road.userData.hide
  for(const [name,attr] of Object.entries(road.attributes))g.setAttribute(name,attr)
  if(!hide.index){
    const {array}=road.index,offset=road.userData.distant
    const bare=new array.constructor(hide.faces+hide.details)
    bare.set(array.subarray(0,hide.faces))
    bare.set(array.subarray(offset,offset+hide.details),hide.faces)
    hide.index=new T.BufferAttribute(bare,1)
  }
  g.setIndex(hide.index)
  g.userData.distant=hide.faces
  return horseBatches(g)
}

export function tackBatch(part){
  return horseBatch(horseSkin(null,0,null,{part}))
}

export function horseBatches(near){
  const far=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(near.attributes))far.setAttribute(name,attr)
  far.setIndex(near.index)
  far.setDrawRange(0,near.userData.distant)
  return [horseBatch(near),horseBatch(far)]
}
function horseBatch(geometry){
  const material=horseMaterial()
  const width=jointCount*3
  const horsePose={width,rows:new Float32Array(0)}
  const palette={value:null}
  function resize(count){
    const data=new Float32Array(count*width*4)
    data.set(horsePose.rows)
    horsePose.rows=data
    palette.value?.dispose()
    if(!import.meta.webgpu){
      palette.value=new T.DataTexture(data,width,count,T.RGBAFormat,T.FloatType)
      palette.value.needsUpdate=true
    }
  }
  resize(8)
  function pose(i,bones){
    if(i*width*4===horsePose.rows.length)resize(i*2)
    const rows=horsePose.rows
    let k=i*width*4
    for(let j=0;j<jointCount;j++){
      if(j===0||j===1||j===11){
        rows[k]=rows[k+5]=rows[k+10]=1
        k+=12
        continue
      }
      const e=bones[j].elements
      for(let l=0;l<3;l++){
        rows[k++]=e[l];rows[k++]=e[l+4];rows[k++]=e[l+8];rows[k++]=e[l+12]
      }
    }
    if(!import.meta.webgpu&&i===0)palette.value.needsUpdate=true
  }
  material.onBeforeCompile=shader=>{
    shader.uniforms.teamRig=palette
    shader.vertexShader=`
      uniform highp sampler2D teamRig;
      attribute vec4 binding;
      attribute vec4 skinWeight;
      mat3x4 jointAt(float joint){
        #ifdef LAMP_TEAM
          int row=int(instanceMatrix[3].w)/LAMP_TEAM;
        #else
          int row=gl_InstanceID;
        #endif
        ivec2 q=ivec2(3*int(joint),row);
        return mat3x4(texelFetch(teamRig,q,0),texelFetch(teamRig,q+ivec2(1,0),0),texelFetch(teamRig,q+ivec2(2,0),0));
      }
    `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      mat3x4 team=jointAt(binding.x)*skinWeight.x;
      if(skinWeight.y>0.)team+=jointAt(binding.y)*skinWeight.y;
      if(skinWeight.z>0.)team+=jointAt(binding.z)*skinWeight.z;
      objectNormal=vec4(objectNormal,0.)*team;
    `).replace('#include <begin_vertex>','vec3 transformed=vec4(position,1.)*team;')
  }
  return {geometry,material,horsePose,pose}
}
