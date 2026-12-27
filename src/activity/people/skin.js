import * as T from 'three'
import * as rig from './rig.js'
import bytes from './assets.js'

const rows=rig.samples+1
const height=rig.stepLength.length*rows

// Restore the packed byte planes once in the loader's buffer. Only the
// largest channel needs a scratch copy. Meshes share the decoded data.
function unpack(){
  const meshCount=2*rig.levels.length+3 // bag, umbrella, patron
  const header=new Uint32Array(bytes.buffer,bytes.byteOffset,1+2*meshCount)
  let n=0,offset=bytes.byteOffset+header.byteLength
  for(let i=1;i<header.length;i+=2)n+=header[i]
  const rowBytes=rig.joints*12*2
  const scratch=new Uint8Array(Math.max(rowBytes*height,12*n))
  function restore(Type,count,stride){
    const length=count*stride
    const dest=new Uint8Array(bytes.buffer,offset,length)
    scratch.set(dest)
    let at=0
    for(let i=0;i<stride;i++){
      let value=0
      for(let j=i;j<length;j+=stride)dest[j]=value+=scratch[at++]
    }
    offset+=length
    return new Type(dest.buffer,dest.byteOffset,length/Type.BYTES_PER_ELEMENT)
  }
  const poses=restore(Uint16Array,height,rowBytes)
  const positions=restore(Float32Array,n,12),normals=restore(Int8Array,n,4)
  const colours=restore(Uint8Array,n,4),binding=restore(Uint8Array,n,4)
  const indices=new Uint16Array(bytes.buffer,offset,(bytes.byteOffset+bytes.byteLength-offset)/2)
  for(let i=1;i<indices.length;i++)indices[i]+=indices[i-1]
  return {header,poses,positions,normals,colours,binding,indices}
}

let decoded
export function wardrobe(){
  const {header,poses:keys,positions,normals,colours,binding,indices}=decoded??=unpack()
  const poses=new T.DataTexture(keys,rig.joints*3,height,T.RGBAFormat,T.HalfFloatType)
  poses.minFilter=poses.magFilter=T.LinearFilter
  poses.needsUpdate=true
  let entry=1,base=0,index=0
  function mesh(){
    const n=header[entry++],count=header[entry++],end=base+n
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(positions.subarray(3*base,3*end),3))
    for(const [name,channel] of [['normal',normals],['color',colours]]){
      const data=new T.InterleavedBuffer(channel.subarray(4*base,4*end),4)
      g.setAttribute(name,new T.InterleavedBufferAttribute(data,3,0,true))
    }
    g.setAttribute('binding',new T.BufferAttribute(binding.subarray(4*base,4*end),4))
    g.setIndex(new T.BufferAttribute(indices.subarray(index,index+count),1))
    base=end
    index+=count
    return g
  }
  const bodies=[rig.levels.map(mesh),rig.levels.map(mesh)]
  const bag=mesh(),umbrella=mesh()
  return {poses,bodies,bag,umbrella,bodyCount:header[0],patron:mesh()}
}

const declarations=`
  uniform highp sampler2D movements;
  uniform highp sampler2D wardrobe;
  uniform float elapsed;
  attribute vec4 binding;
  attribute vec4 cycle, velocity, action;
  attribute vec3 leftFoot, rightFoot;
  attribute vec2 incline;

  // One filtered lookup per matrix row interpolates neighbouring keys.
  mat3x4 boneAt(float bone, float row){
    vec2 uv=(vec2(bone*3.,row)+.5)/vec2(textureSize(movements,0));
    vec2 stepUV=vec2(1./${rig.joints*3}.,0.);
    return mat3x4(textureLod(movements,uv,0.),textureLod(movements,uv+stepUV,0.),
      textureLod(movements,uv+2.*stepUV,0.));
  }
  mat3x4 bonePose(float bone, float row){
    if(action.x>0. && (bone==${rig.upperArm+1}. || bone==${rig.forearm+1}.))
      bone=(action.x==1.?${rig.caseArm}.:${rig.rainArm}.)+(bone==${rig.forearm+1}.?1.:0.);
    if(cycle.z==0.)return boneAt(bone,action.y);
    mat3x4 m=boneAt(bone,row);
    if(cycle.z<1.)m=m*cycle.z+boneAt(bone,action.y)*(1.-cycle.z);
    bool canopy=action.y>=${rig.adjust*rows}. && action.y<${(rig.adjust+1)*rows}.;
    bool gesture=canopy?(bone>=${rig.rainArm}. && bone<=${rig.parasol}.):
      (bone==${rig.upperArm}. || bone==${rig.forearm}. || bone==${rig.fingers}.);
    if(action.z>0. && gesture)
      m=m*(1.-action.z)+boneAt(bone,action.y)*action.z;
    return m;
  }
`

const skin=`
  #include <beginnormal_vertex>
  vec4 cloth=texelFetch(wardrobe,ivec2(binding.w,cycle.w),0);
  vColor.rgb*=cloth.rgb*(255./128.);
  vec3 point=position;
  if(binding.x==${rig.head}.){
    // Rotate about the base of the skull, with roll about the gaze axis.
    vec3 c=cos(vec3(incline,velocity.w)),s=sin(vec3(incline,velocity.w));
    mat2 pitch=mat2(c.x,s.x,-s.x,c.x);
    mat2 roll=mat2(c.y,s.y,-s.y,c.y);
    mat2 yaw=mat2(c.z,-s.z,s.z,c.z);
    vec3 neck=vec3(0.,1.493,.023);
    point-=neck;
    point.xy=roll*point.xy;
    point.yz=pitch*point.yz;
    point.xz=yaw*point.xz;
    point+=neck;
    objectNormal.xy=roll*objectNormal.xy;
    objectNormal.yz=pitch*objectNormal.yz;
    objectNormal.xz=yaw*objectNormal.xz;
  }
  float row=cycle.x+fract(cycle.y+elapsed*velocity.z)*${rig.samples}.;
  mat3x4 pose=bonePose(binding.x,row);
  if(binding.z>0.){
    float w=binding.z/255.;
    pose=pose*(1.-w)+bonePose(binding.y,row)*w;
  }
  objectNormal=vec4(objectNormal,0.)*pose;
`
const vertex=`
  vec3 transformed=vec4(point,1.)*pose;
  if(binding.x>=${rig.thigh}. && binding.x<=${rig.boot+1}.){
    vec3 plant=mod(binding.x-${rig.thigh}.,2.)==0.?leftFoot:rightFoot;
    transformed+=plant*(1.-smoothstep(.16,.86,position.y));
  }
  if(binding.x==${rig.skirt}. && action.w>0.){
    // Fold the lower half of a seated skirt over the knees.
    vec3 lap=vec3(point.x,point.y+.03,.42+point.z*.65);
    transformed=mix(transformed,lap,action.w*(1.-smoothstep(.35,.55,position.y)));
  }
  if(action.z>0. && action.y>=${rig.salute*rows}. && action.y<${rig.gather*rows}.
     && binding.x==${rig.head}. && binding.w>=${rig.paints.indexOf('hat')}.){
    float tip=action.z*smoothstep(.68,1.,action.z);
    transformed.y+=tip*(.028+.23*point.z);
    transformed.z+=tip*.019;
  }
  if(action.y>=${rig.gather*rows}. && action.y<${rig.adjust*rows}. && binding.x==${rig.skirt}.)
    transformed.y+=.105*action.z*(1.-smoothstep(.0,.22,point.x))*(1.-smoothstep(.2,.72,point.y));
  transformed.xz+=velocity.xy*elapsed;
  if(cloth.a==0.)transformed=vec3(0.);
`

export function skinning(poses,palette,elapsed){
  return shader=>{
    Object.assign(shader.uniforms,{movements:{value:poses},wardrobe:{value:palette},elapsed})
    shader.vertexShader=declarations+shader.vertexShader
      .replace('#include <beginnormal_vertex>',skin)
      .replace('#include <begin_vertex>',vertex)
  }
}
