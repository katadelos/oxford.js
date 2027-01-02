import * as T from 'three'
import * as rig from './rig.js'
import bytes from './assets.js'

const rows=rig.samples+1
const height=rig.poseClips*rows
const firstMesh=6
const width=rig.joints*12

function restoreSteps(data,dest){
  const count=dest.length
  let value=0
  for(let i=0;i<count;i++)dest[i]=value+=data[i]|data[i+count]<<8
}

// Read the shared curves before overwriting their directory. The GPU
// still receives three complete texels per bone at every sample.
function unpackPoses(buffer,offset,count,scratch){
  const keys=new Uint32Array(scratch,0,width*rig.poseClips)
  keys.set(new Uint32Array(buffer,offset,keys.length))
  const tracks=new Uint16Array(scratch,keys.byteLength,count)
  const data=new Uint8Array(buffer,offset+keys.byteLength,count*2)
  restoreSteps(data,tracks)
  const poses=new Uint16Array(buffer,offset,width*height)
  let key=0
  for(let start=0;start<poses.length;start+=width*rows)for(let i=0;i<width;i++){
    let p=keys[key++]*rows
    for(let j=0;j<rows;j++)poses[start+i+j*width]=tracks[p++]
  }
  return poses
}

function restorePlanes(data,dest){
  let at=0
  for(let i=0;i<4;i++){
    let value=0
    for(let j=i;j<dest.length;j+=4)dest[j]=value+=data[at++]
  }
}

function unpackPositions(buffer,offset,n,count,blocks,scratch){
  const words=new Uint32Array(scratch,0,count)
  restorePlanes(new Uint8Array(buffer,offset,words.byteLength),new Uint8Array(scratch,0,words.byteLength))
  const keys=new Uint16Array(scratch,words.byteLength,3*n)
  keys.set(new Uint16Array(buffer,offset+words.byteLength,keys.length))
  const dest=new Uint32Array(buffer,offset,3*n)
  // Each block ends at the next table or axis. Copy magnitudes bitwise
  // so no floating-point arithmetic changes the bind pose.
  let k=0,base=0
  for(let i=0;i<blocks.length;i+=2){
    const end=blocks[i],axis=Math.floor(k/n)
    let key=0
    for(let j=3*(k%n)+axis;k<end;j+=3){
      key+=keys[k++]
      dest[j]=words[base+(key&0x7fff)]|(key<<16&0x80000000)
    }
    base+=blocks[i+1]
  }
  return new Float32Array(buffer,offset,3*n)
}

// Restore the packed byte planes once in the loader's buffer. Only the
// largest channel needs a scratch copy. Meshes share the decoded data.
function unpack(bytes){
  const meshCount=2*rig.levels.length+rig.headLevels*rig.portraits+3+rig.companionPieces+rig.cameraPieces+rig.cricketPieces+rig.townPieces
  const header=new Uint32Array(bytes.buffer,bytes.byteOffset,firstMesh+3*meshCount)
  const [,poseBytes,tracks,pointBytes,words,ranges]=header
  const blocks=new Uint32Array(bytes.buffer,bytes.byteOffset+header.byteLength,ranges)
  let n=0,offset=bytes.byteOffset+header.byteLength+blocks.byteLength
  for(let i=firstMesh;i<header.length;i+=3)n+=header[i]
  const indexBytes=bytes.byteOffset+bytes.byteLength-offset-poseBytes-pointBytes-12*n
  const scratch=new Uint8Array(Math.max(4*width*rig.poseClips+2*tracks,4*words+6*n,indexBytes))
  const poses=unpackPoses(bytes.buffer,offset,tracks,scratch.buffer)
  offset+=poseBytes
  const positions=unpackPositions(bytes.buffer,offset,n,words,blocks,scratch.buffer)
  offset+=pointBytes
  function restore(Type){
    const dest=new Uint8Array(bytes.buffer,offset,4*n)
    scratch.set(dest)
    restorePlanes(scratch,dest)
    offset+=dest.byteLength
    return new Type(dest.buffer,dest.byteOffset,dest.length)
  }
  const normals=restore(Int8Array),colours=restore(Uint8Array)
  for(let i=0;i<colours.length;i+=4){
    colours[i]+=colours[i+1]
    colours[i+2]+=colours[i+1]
  }
  const binding=new Uint8Array(bytes.buffer,offset,4*n)
  offset+=binding.byteLength
  const indices=new Uint16Array(bytes.buffer,offset,indexBytes/2)
  scratch.set(new Uint8Array(bytes.buffer,offset,indexBytes))
  restoreSteps(scratch,indices)
  return {header,poses,positions,normals,colours,binding,indices}
}

let decoded
// A published viewer can assemble and light the surrounding streets
// while the pose sheets are still in flight. Source builds have the bytes.
export async function prepareWardrobe(){
  const data=await bytes
  decoded??=unpack(data)
}
export function wardrobe(){
  const {header,poses:keys,positions,normals,colours,binding,indices}=decoded??=unpack(bytes)
  const poses=new T.DataTexture(keys,rig.joints*3,height,T.RGBAFormat,T.HalfFloatType)
  poses.minFilter=poses.magFilter=T.LinearFilter
  poses.needsUpdate=true
  let entry=firstMesh,base=0
  function mesh(){
    const n=header[entry++],count=header[entry++],index=header[entry++],end=base+n
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(positions.subarray(3*base,3*end),3))
    for(const [name,channel] of [['normal',normals],['color',colours]]){
      const data=new T.InterleavedBuffer(channel.subarray(4*base,4*end),4)
      g.setAttribute(name,new T.InterleavedBufferAttribute(data,3,0,true))
    }
    g.setAttribute('binding',new T.BufferAttribute(binding.subarray(4*base,4*end),4))
    const travel=new Int8Array(n*2)
    for(let i=0;i<n;i++){
      travel[2*i]=normals[4*(base+i)+3]
      travel[2*i+1]=colours[4*(base+i)+3]
    }
    g.setAttribute('uv',new T.BufferAttribute(travel,2))
    g.setIndex(new T.BufferAttribute(indices.subarray(index,index+count),1))
    base=end
    return g
  }
  const bodies=[rig.levels.map(mesh),rig.levels.map(mesh)]
  const heads=Array.from({length:rig.headLevels},()=>Array.from({length:rig.portraits},mesh))
  const bag=mesh(),umbrella=mesh(),companions=Array.from({length:rig.companionPieces},mesh)
  const camera=Array.from({length:rig.cameraPieces},mesh)
  const cricket=Array.from({length:rig.cricketPieces},mesh)
  const town=Array.from({length:rig.townPieces},mesh)
  return {poses,bodies,heads,bag,umbrella,companions,camera,cricket,town,bodyCount:header[0],patron:mesh()}
}

const declarations=`
  uniform highp sampler2D movements;
  uniform highp sampler2D wardrobe;
  uniform float elapsed,actorClock;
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
    if(action.x>0. && bone==${rig.tips+1}.)
      bone=action.x==1.?${rig.caseTips}.:${rig.rainTips}.;
    bool canopy=action.y>=${rig.adjust*rows}. && action.y<${(rig.adjust+1)*rows}.;
    bool gesture=canopy?((bone>=${rig.rainArm}. && bone<=${rig.parasol}.) || bone==${rig.rainFingers}. || bone==${rig.rainTips}.):
      (bone==${rig.upperArm}. || bone==${rig.forearm}. || bone==${rig.fingers}. || bone==${rig.tips}.);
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
    vec4 face=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('portrait')},int(cycle.w)),0);
    if(binding.w<9.||binding.w==34.){
      vec4 shape=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('features')},int(cycle.w)),0);
      float child=max(0.,-face.w),age=max(0.,face.w);
      float jaw=1.-smoothstep(1.51,1.56,point.y);
      float width=1.+.061*shape.x*(1.-smoothstep(1.59,1.65,point.y))+.074*jaw*shape.y+.042*child;
      float t=actorClock+5.*shape.x;
      float blink=1.-smoothstep(.012,.106,abs(fract((t+.14*sin(t))*(.243+.065*shape.z))-.5)*4.);
      bool speaking=(action.y>=264.&&action.y<297.)||(action.y>=858.&&action.y<957.)
        ||(action.y>=${rig.hawk*rows}.&&action.y<${(rig.hawk+1)*rows}.)
        ||(action.y>=${rig.seatTalk*rows}.&&action.y<${(rig.seatTalk+1)*rows}.)
        ||(action.y>=${rig.standTalk*rows}.&&action.y<${(rig.standTalk+1)*rows}.);
      float beat=mod(action.y,33.)*.19635;
      float emphasis=speaking?1.-cycle.z*(1.-action.z):0.;
      float speech=(.49+.32*sin(13.*beat)+.19*sin(7.*beat))*emphasis;
      if(binding.w==1.){
        // Project the recorded blink and jaw targets from the rest frame.
        point.yz+=uv*vec2(.0001305,.000129625)*(point.y>1.545?blink:speech);
      }else if(binding.w==34.){
        float centre=1.-smoothstep(.005,.014,abs(abs(point.x)-.032));
        point.x+=centre*(.003*velocity.w+.00067*sin(t*2.8));
        point.z-=.0031*blink;
        vColor.rgb*=mix(vec3(1.),face.rgb,1.-smoothstep(.08,.15,vColor.r));
      }else if(binding.w==2.){
        float brow=(1.-smoothstep(.004,.012,abs(point.y-1.593)))*smoothstep(.09,.113,point.z);
        point.y+=brow*(.00175*sin(1.7*t)+.0037*emphasis*sin(beat+.74));
      }
      float mouth=(1.-smoothstep(.002,.014,abs(point.y-1.509)))*smoothstep(.098,.12,point.z);
      point.y+=.0032*shape.w*mouth*smoothstep(.004,.026,abs(point.x));
      point.z+=.004*shape.y*smoothstep(.09,.112,point.z)*(1.-smoothstep(1.48,1.503,point.y));
      point.z+=(.006*shape.z+.002*age)*smoothstep(.13,.15,point.z)*(1.-smoothstep(.009,.027,abs(point.y-1.544)));
      point.x*=width;
      objectNormal.x/=width;
    }
    if(face.w<0.){
      point.xz*=1.068;
      point.y+=.01*smoothstep(1.585,1.665,point.y);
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
    point=mix(point,position,binding.z/255.);
    objectNormal=mix(objectNormal,normal,binding.z/255.);
  }else if(point.y>.7&&binding.x!=18.){
    // Alter the depth between back seam and button stand separately
    // from shoulder width. The cuffs, seat and prop grips stay fixed.
    vec4 build=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('build')},int(cycle.w)),0);
    float waist=smoothstep(.71,.96,point.y)*(1.-smoothstep(1.01,1.28,point.y));
    float chest=smoothstep(1.03,1.27,point.y)*(1.-smoothstep(1.33,1.43,point.y));
    point.x*=1.+.108*build.x*waist+.082*build.y*chest-.09*build.w*chest;
    point.z*=1.+.23*build.x*waist+.126*build.y*chest;
  }else if(binding.w==5.&&point.y<.43){
    float young=texelFetch(wardrobe,ivec2(${rig.paints.indexOf('build')},int(cycle.w)),0).w;
    float sock=young*(1.-smoothstep(.316,.36,point.y));
    point.x=mix(point.x,sign(point.x)*.092,sock*.43);
    point.z*=1.-.45*sock;
    vColor.rgb*=1.-.57*sock;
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
  if(action.w<0.)transformed.y+=(leftFoot.x+leftFoot.y*posed.z)*(1.-uv.x/127.);
  if(binding.x>=${rig.thigh}. && binding.x<=${rig.boot+1}.){
    bool left=mod(binding.x-${rig.thigh}.,2.)==0.;
    vec3 plant=left?leftFoot:rightFoot;
    vec2 grade=left?soleGrade.xy:soleGrade.zw;
    plant.y+=dot(grade,position.xz-vec2(left?-.092:.092,0.))*(1.-smoothstep(.11,.23,position.y));
    transformed+=plant*(1.-smoothstep(.16,.86,position.y));
  }
  if(action.z>0. && action.y>=${rig.salute*rows}. && action.y<${rig.gather*rows}.
     && binding.x==${rig.head}. && binding.w>=${rig.paints.indexOf('hat')}. && binding.w<=20.){
    float tip=action.z*smoothstep(.68,1.,action.z);
    transformed.y+=tip*(.028+.23*point.z);
    transformed.z+=tip*.019;
  }
  if(action.y>=${rig.gather*rows}. && action.y<${rig.adjust*rows}. && binding.x==${rig.skirt}.)
    transformed.y+=.105*action.z*(1.-smoothstep(.0,.22,point.x))*(1.-smoothstep(.2,.72,point.y));
  transformed.xz+=velocity.xy*elapsed;
  if(cloth.a==0.)transformed=vec3(0.);
`

export function skinning(poses,palette,elapsed,actorClock){
  return shader=>{
    Object.assign(shader.uniforms,{movements:{value:poses},wardrobe:{value:palette},elapsed,actorClock})
    shader.vertexShader=declarations+shader.vertexShader
      .replace('#include <beginnormal_vertex>',skin)
      .replace('#include <begin_vertex>',vertex)
  }
}
