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
  attribute vec4 soleGrade;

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
    if(action.x>0. && bone==${rig.fingers+1}.)
      bone=action.x==1.?${rig.caseFingers}.:${rig.rainFingers}.;
    bool canopy=action.y>=${rig.adjust*rows}. && action.y<${(rig.adjust+1)*rows}.;
    bool gesture=canopy?((bone>=${rig.rainArm}. && bone<=${rig.parasol}.) || bone==${rig.rainFingers}.):
      (bone==${rig.upperArm}. || bone==${rig.forearm}. || bone==${rig.fingers}.);
    float w=gesture?cycle.z*(1.-action.z):cycle.z;
    if(w==0.)return boneAt(bone,action.y);
    mat3x4 m=boneAt(bone,row);
    if(w==1.)return m;
    return m*w+boneAt(bone,action.y)*(1.-w);
  }
`

const skin=`
  #include <beginnormal_vertex>
  vec4 cloth=texelFetch(wardrobe,ivec2(binding.w,cycle.w),0);
  vColor.rgb*=cloth.rgb*(255./128.);
  vec3 point=position;
  if(binding.x==${rig.head}.){
    if(binding.w<9.){
      vec4 shape=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('features')},int(cycle.w)),0);
      float jaw=1.-smoothstep(1.51,1.564,point.y);
      float width=1.+.045*shape.x*(1.-smoothstep(1.585,1.65,point.y))+.092*jaw*shape.y;
      float mouth=(1.-smoothstep(.002,.014,abs(point.y-1.519)))*smoothstep(.098,.12,point.z);
      point.y+=.0025*shape.w*mouth*smoothstep(.004,.026,abs(point.x));
      point.z+=.004*shape.y*smoothstep(.097,.116,point.z)*(1.-smoothstep(1.498,1.514,point.y));
      point.z+=.0045*shape.z*smoothstep(.13,.15,point.z)*(1.-smoothstep(.009,.027,abs(point.y-1.544)));
      point.x*=width;
      objectNormal.x/=width;
    }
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
  vec3 posed=vec4(point,1.)*pose;
  if(binding.x==${rig.skirt}. && action.w>0.){
    // Broad lap over both thighs. Wrap the cloth over the knee, compress
    // the underside to the cushion and let the hem fall back to the boots.
    float fall=1.-smoothstep(.38,.588,point.y);
    float waist=smoothstep(.54,.945,point.y);
    float seat=smoothstep(-.17,.145,point.z);
    float skirtZ=.424+.6*point.z;
    float lapZ=.337+.76*point.z-.35*waist;
    float lapY=.46+.084*seat+.094*waist*waist;
    vec3 lap=vec3(point.x*mix(.91,1.,waist),mix(lapY,point.y+.018,fall),mix(lapZ,skirtZ,fall));
    if(action.y>=${rig.puntSeat*rows}. && action.y<${(rig.puntSeat+1)*rows}.){
      lap.y+=(1.-waist)*mix(.193*seat,.292,fall);
      lap.z+=.243*fall;
    }
    posed=mix(posed,lap,action.w);
    float bend=1.35*(1.-fall)*(1.-waist);
    mat2 turn=mat2(cos(bend),-sin(bend),sin(bend),cos(bend));
    objectNormal=mix(objectNormal,vec3(normal.x,turn*normal.yz),action.w);
  }
`
const vertex=`
  vec3 transformed=posed;
  if(binding.x>=${rig.thigh}. && binding.x<=${rig.boot+1}.){
    bool left=mod(binding.x-${rig.thigh}.,2.)==0.;
    vec3 plant=left?leftFoot:rightFoot;
    vec2 grade=left?soleGrade.xy:soleGrade.zw;
    plant.y+=dot(grade,position.xz-vec2(left?-.092:.092,0.))*(1.-smoothstep(.11,.23,position.y));
    transformed+=plant*(1.-smoothstep(.16,.86,position.y));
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
