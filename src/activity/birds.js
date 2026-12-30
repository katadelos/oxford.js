import * as T from 'three'
import {cats} from './cats.js'
import {contactShadows} from './figures.js'
import {grid,world} from '../survey/southRoads.js'
import {nearbyStreets} from './routes.js'
import {spatialIndex} from '../core/spatial.js'
import {roadMargin} from '../landscape/carriageway.js'
import {schoolsPoint,schoolsOrigin} from '../survey/radcliffeSurvey.js'
import {nearestBank} from '../water/valley.js'
import {signedDistance} from '../water/channelLevels.js'
import {heightAt} from '../landscape/terrain.js'

const tau=2*Math.PI
const {sin,cos}=Math
// W. Warde Fowler, A Year with the Birds (1891), pp. 31–33: Oxford
// corvids, a kestrel and heron in Christ Church Meadow, herons at Port
// Meadow. O. V. Aplin, The Birds of Oxfordshire (1889), pp. 38–39,
// 106–107: barn owls at farms and churches, jackdaws in towers and elms,
// magpies in tall trees and hedgerows.
// The routes, numbers and flight timings are illustrative.
const jackdaw={name:'Jackdaw',span:.71,speed:11,beat:5.3,back:0x35373d,head:0x747679,tip:0x22232a}
const rook={name:'Rook',span:.94,speed:12,beat:3.8,back:0x292a34,head:0x282633,tip:0x161725}
const heron={name:'Grey heron',span:1.87,speed:10,beat:2.2,back:0x939ca6,head:0xf1ece2,tip:0x393f49}
const kestrel={name:'Kestrel',span:.76,speed:9,beat:5.9,back:0xac673a,head:0x817c77,tip:0x473933}
const owl={name:'Barn owl',span:.94,speed:7,beat:3.6,back:0xd7ae79,head:0xfff5df,tip:0xece0cb}

const magpie={name:'Magpie',span:.59,speed:8,beat:5,back:0x162531,head:0x10151b,tip:0x153446}
export const pigeon={name:'Feral pigeon',span:.69,speed:10,beat:6.3,back:0x9ba0ae,head:0x375350,tip:0x343844}
// A deliberate modern visitor. Chilterns National Landscape, Red kites:
// birds from Spain were released in the Chilterns in 1989–94.
const kite={name:'Red kite',span:1.82,speed:10,beat:2.8,back:0xad552b,head:0xd8cebc,tip:0x362e30}

// Face along +Z. Model at unit span and scale the complete bird at once.
function shape(kind){
  const xyz=[],rgb=[],wing=[],indices=[],colour=new T.Color()
  const {back,head,tip}=kind
  function vertex(x,y,z,tint,moving=0,shade=1){
    xyz.push(x,y,z)
    colour.setHex(tint)
    rgb.push(colour.r*shade,colour.g*shade,colour.b*shade)
    wing.push(moving)
  }
  // Cross sections from tail to bill. A heron folds its neck back over
  // the breast in flight, with both legs well beyond its short tail.
  function loft(rows,x=0){
    const start=wing.length,n=kind===pigeon?24:10
    for(const [z,y,w,h,tint] of rows){
      const first=wing.length
      for(let j=0;j<n;j++){
        vertex(x+w*cos(j*tau/n),y+h*sin(j*tau/n),z,tint)
        if(first===start)continue
        const a=first+j,b=first+(j+1)%n
        indices.push(a-n,b-n,a,b-n,b,a)
      }
    }
  }
  if(kind===heron){
    loft([[-.145,0,0,0,tip],[-.04,0,.053,.056,back],[.07,0,.054,.054,back],
      [.127,-.012,.038,.036,head],[.14,0,0,0,head]])
    loft([[.045,.041,0,0,tip],[.09,.069,.028,.028,head],[.136,.062,.023,.021,head],
      [.144,.059,.014,.013,0xd49633],[.246,.048,0,0,0xe9b246]])
    for(const x of [-.012,.012])loft([[-.33,-.034,0,0,tip],[-.27,-.036,.005,.005,tip],[-.071,-.023,.006,.009,tip]],x)
  }else if(kind===pigeon){
    // A blue-grey saddle, full breast, green neck and a shorter bill
    // with a pale cere. Keep a step between the crown and the forehead.
    loft([[-.158,.015,0,0,tip],[-.111,.012,.034,.029,0x616779],
      [-.058,.006,.059,.05,0x8990a1],[.011,-.005,.071,.068,back],
      [.039,-.009,.072,.073,0x908c9e],[.057,-.011,.069,.073,0x858296],
      [.072,-.012,.065,.071,0x786d88],[.092,-.01,.057,.066,0x695d78],
      [.109,-.005,.048,.057,0x5e596e],[.123,.004,.039,.044,0x535567],
      [.132,.009,.025,.026,0x4e5964],[.134,.015,0,0,0x4e5964]])
    const neck=wing.length
    loft([[.052,.031,.027,.029,0x696778],[.083,.034,.049,.052,0x4c4565],
      [.097,.04,.048,.05,0x305457],[.108,.047,.043,.046,head],
      [.117,.052,.04,.044,0x525067],[.131,.052,.039,.041,0x4d5263],
      [.153,.05,.03,.031,0x444955],[.165,.044,.013,.01,0xd0c9be],
      [.172,.043,.011,.009,tip],[.196,.033,0,0,0x201d23]])
    for(const side of [-1,1]){
      loft([[.127,.059,0,0,tip],[.13,.059,.004,.006,0xba8a5f],[.135,.059,.005,.008,0xd88433],
        [.14,.059,.004,.006,0xba8a5f],[.142,.059,0,0,tip]],side*.037)
      loft([[.132,.059,0,0,tip],[.135,.059,.002,.003,0x110e0c],
        [.138,.059,0,0,tip]],side*.041)
    }
    wing.fill(2,neck)
  }else{
    const face=kind===owl?.065:.041,bill=kind===rook?0xbab39d:tip
    loft([[-.144,.012,0,0,back],[-.057,.009,.05,.047,back],[.04,0,.065,.07,back],
      [.099,.012,.054,.057,head],[.126,.039,face,face,kind===jackdaw?tip:head],
      [.16,.032,.017,.014,bill],[kind===owl?.174:.209,.022,0,0,bill]])
    if(kind===owl)for(const x of [-.026,.026])
      loft([[.143,.045,.01,.012,0x211a13],[.166,.045,0,0,0x211a13]],x)
  }
  // Cambered vanes overlap at the base. Carry the darker edge and
  // raised shaft through the outer band of the tail, tapering both
  // into the tip. A kite has the longest feathers on the outside.
  function feather(x,z,u,v,height,radius,root,end,move,drop){
    const length=Math.hypot(u-x,v-z),a=(z-v)/length,b=(u-x)/length
    const start=wing.length
    for(const [t,width] of [[0,.73],[.53,1],[.82,.85],[.965,.45]]){
      const i=wing.length,y=height+.003*sin(Math.PI*t)-drop*t*t
      for(const j of [-1,0,1]){
        const r=j*width*radius
        vertex(x+(u-x)*t+r*a,y-j*j*.002,z+(v-z)*t+r*b,t<.82?root:end,move,j===0?1.06:j<0?.82:.94)
      }
      if(i!==start)for(const k of [i,i+1])indices.push(k-3,k,k+1,k-3,k+1,k-2)
    }
    const i=wing.length
    vertex(u,height-drop-.002,v,end,move,.88)
    indices.push(i-3,i,i-2,i-2,i,i-1)
  }
  const tail=kind===magpie?.48:kind===kestrel?.29:kind===heron?.149:kind===kite?.195:.211
  for(let j=-5.5;j<=5.5;j++){
    const t=j/5.5,d=kind===kite?-.099:kind===magpie?.179:.021
    feather(t*.024,-.054,t*(kind===kite?.098:.074),-tail+d*t*t,.02-.006*t*t,.011,
      kind===pigeon?0x777e8f:back,tip,kind===magpie?-2:0,.008)
  }
  for(const side of [-1,1]){
    if(kind===jackdaw||kind===magpie||kind===owl||kind===pigeon){
      const first=wing.length
      const toes=kind===pigeon?0x9b4546:tip
      loft([[-.043,-.129,.003,.003,toes],[-.018,-.124,.007,.007,toes],
        [-.012,-.103,.005,.007,toes],[.004,-.048,.011,.011,tip]],side*.032)
      for(const spread of [-1,0,1]){
        const i=wing.length
        vertex(side*.032-.004,-.13,-.019,toes)
        vertex(side*.032+.004,-.13,-.019,toes)
        vertex(side*.032+spread*.021,-.132,.022-.011*Math.abs(spread),toes)
        indices.push(i,i+1,i+2)
      }
      wing.fill(-1,first)
    }
    const cover=kind===magpie||kind===kite?0xf5eee1:back
    const bars=kind===pigeon?[[.192,.099,-.067,back],[.206,.101,-.066,tip],
      [.224,.104,-.065,tip],[.234,.106,-.064,back],[.251,.107,-.062,back],
      [.263,.11,-.061,tip],[.28,.113,-.06,tip],[.29,.116,-.059,back]]:[]
    const start=wing.length,wide=kind===heron||kind===owl||kind===kite
    for(const [x,front,rear,tint] of [[.025,.074,-.053,back],[.109,.083,wide?-.069:-.064,back],
      [.19,.098,wide?-.074:-.067,kind===magpie?cover:back],...bars,
      [.32,.12,wide?-.07:-.054,cover],[.362,.116,wide?-.056:-.026,cover],
      [.39,.106,wide?-.045:.001,kind===kite?cover:tip],[.423,.099,wide?-.031:.028,tip]]){
      const i=wing.length
      vertex(side*x,.014,front,tint,1,.84)
      vertex(side*x,.027,.65*front+.35*rear,tint,1,1.11)
      vertex(side*x,.018,rear,tint,1)
      if(i!==start)for(const k of [i,i+1])indices.push(k-3,k-2,k,k-2,k+1,k)
    }
    // Short secondaries on the forearm, long primaries turning
    // outwards from the wrist into the leading edge.
    for(let j=0;j<12;j++){
      const t=j/11,rear=-.096-.014*sin(t*Math.PI)+(wide?-.023:.019*t)
      feather(side*(.064+t*.225),.027,side*(.044+t*.271),rear,.013+t*.002,.018,
        kind===pigeon?0x777f91:back,kind===pigeon?0x646a78:back,1,.011)
    }
    for(let j=0;j<10;j++){
      const t=j/9
      const reach=.5-(kind===kestrel?.197:.159)*t*t-.012*(1-t)**9
      feather(side*(.39-t*.109),.081-.1*t,side*reach,.082-(wide?.196:.161)*t,
        .014-.004*t,wide?.023:.019,kind===kite?cover:tip,tip,1,.016-.007*t)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setAttribute('wing',new T.Int8BufferAttribute(wing,1))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// Two angles per instance. Bend the hand about the wrist before folding
// the whole wing about the shoulder. Flat shading follows the bent surface.
function plumage(){
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,specular:0x080808})
  material.onBeforeCompile=shader=>{
    shader.vertexShader=`
      attribute float wing;
      attribute vec3 stroke;
      mat2 hinge(float a){
        return mat2(cos(a),sin(a),-sin(a),cos(a));
      }
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      if(wing>1.){
        // Peck from the base of the neck. The bill reaches the grain
        // before the breast compresses against the ground.
        float pitch=-instanceMatrix[2].y/length(instanceMatrix[2].xyz);
        float dip=stroke.z*(.16+.84*smoothstep(-.39,.296,pitch));
        vec2 pivot=vec2(.012,.061);
        transformed.yz=pivot+hinge(dip)*(position.yz-pivot);
      }else if(wing>0.){
        vec2 p=vec2(abs(position.x),position.y);
        vec2 wrist=vec2(.32,.013),shoulder=vec2(.025,.013);
        if(p.x>wrist.x)p=wrist+hinge(stroke.y)*(p-wrist);
        p=shoulder+hinge(stroke.x)*(p-shoulder);
        transformed.xy=vec2(sign(position.x)*p.x,p.y);
        // Fold the primaries back along the flank as the feet drop.
        float reach=abs(position.x);
        float taper=smoothstep(.27,.49,reach);
        vec3 folded=vec3(sign(position.x)*(.057+.018*sin(6.*reach)-.045*taper+.53*(position.y-.013)),
          (.46-.39*taper)*position.z,.067-.54*reach+.024*taper);
        transformed=mix(transformed,folded,stroke.z);
      }else if(wing< -1.){
        transformed.y-=.33*position.z*stroke.z;
      }else if(wing<0.){
        // Undo the breast's pitch below the hock. All three toes stay
        // on the paving while the bill dips to it.
        vec2 cs=normalize(vec2(instanceMatrix[1].y,instanceMatrix[2].y));
        vec2 heel=vec2(-.132,-.018);
        vec2 toe=heel+mat2(cs,-cs.y,cs.x)*(position.yz-heel);
        transformed.yz=mix(position.yz,toe,stroke.z*(1.-smoothstep(-.124,-.06,position.y)));
        transformed*=stroke.z;
      }
    `)
  }
  return material
}

// Two-metre roof samples around the observer only. Keep the actual centre
// and elevation of a coping, chimney cap or ridge, not the grid centre.
// Moving the window in multiples of a block preserves occupied perches.
function rooftops(nearby){
  const width=96,sky=new Float32Array(width*width)
  const seats=new Float32Array(width*width*3)
  const clearance=new Float32Array(13*13)
  const ledges=[],fronts=new Map()
  let west,north,activeX,activeZ,pending,lastX,lastZ
  function sample(mesh,start){
    const {levels,level}=mesh.userData
    if(!levels||!mesh.isInstancedMesh)return
    const {type}=mesh.geometry
    // Window lighting wraps some box batches in a plain BufferGeometry.
    const gable=type==='ExtrudeGeometry',box=type==='BoxGeometry'||mesh.material.defines?.BOX
    if(!box&&!gable&&type!=='CylinderGeometry')return
    const count=levels.findLast(l=>l.range>=800)?.count||0
    const {array:m,itemSize}=mesh.instanceMatrix,parent=mesh.matrixWorld.elements
    const stride=itemSize/4,k=box||gable?.25:.5
    // The moving roof window needs only the three world-space axes and
    // centre. Read either affine layout directly, without unpacking a
    // Matrix4 and multiplying it for every piece of masonry.
    const end=Math.min(count,start+192)
    for(let i=start*itemSize;i<end*itemSize;i+=itemSize){
      const j=i+stride,l=j+stride,p=l+stride
      const x=parent[0]*m[p]+parent[4]*m[p+1]+parent[8]*m[p+2]+parent[12]
      const z=parent[2]*m[p]+parent[6]*m[p+1]+parent[10]*m[p+2]+parent[14]
      const dx=x-west-96,dz=z-north-96
      if(dx*dx+dz*dz>116*116)continue
      const u=(x-west)*.5,v=(z-north)*.5
      const ax=parent[0]*m[i]+parent[4]*m[i+1]+parent[8]*m[i+2]
      const bx=parent[0]*m[j]+parent[4]*m[j+1]+parent[8]*m[j+2]
      const cx=parent[0]*m[l]+parent[4]*m[l+1]+parent[8]*m[l+2]
      const az=parent[2]*m[i]+parent[6]*m[i+1]+parent[10]*m[i+2]
      const bz=parent[2]*m[j]+parent[6]*m[j+1]+parent[10]*m[j+2]
      const cz=parent[2]*m[l]+parent[6]*m[l+1]+parent[10]*m[l+2]
      const w=k*(Math.abs(ax)+Math.abs(bx)+Math.abs(cx))
      const d=k*(Math.abs(az)+Math.abs(bz)+Math.abs(cz))
      if(u+w<0||u-w>=width||v+d<0||v-d>=width)continue
      const ay=parent[1]*m[i]+parent[5]*m[i+1]+parent[9]*m[i+2]
      const by=parent[1]*m[j]+parent[5]*m[j+1]+parent[9]*m[j+2]
      const cy=parent[1]*m[l]+parent[5]*m[l+1]+parent[9]*m[l+2]
      const centre=parent[1]*m[p]+parent[5]*m[p+1]+parent[9]*m[p+2]+parent[13]
      const ground=heightAt(x,z)
      const y=centre+(level?0:ground)+(gable?by:(Math.abs(ay)+Math.abs(by)+Math.abs(cy))*.5)
      if(y<ground+2.4)continue
      const right=Math.min(width-1,Math.floor(u+w)),bottom=Math.min(width-1,Math.floor(v+d))
      for(let j=Math.max(0,Math.floor(v-d));j<=bottom;j++)
        for(let a=Math.max(0,Math.floor(u-w));a<=right;a++){
          const index=j*width+a
          if(sky[index]<y)sky[index]=y
        }
      if(!box&&!gable||ay||cy||by<=0||u<0||v<0||u>=width||v>=width)continue
      const span=Math.hypot(ax,az),depth=Math.hypot(cx,cz)
      if(span<.23||depth<.17)continue
      if(box&&span>=2.2&&depth>=.32&&depth<1.3&&by<.31&&
        y-ground>=3.1&&y-ground<=13.5&&dx*dx+dz*dz<74*74)
        ledges.push(x,y,z,cx/depth,cz/depth,depth,span)
      const index=3*(Math.floor(u)+width*Math.floor(v))
      if(seats[index+1]>=y)continue
      seats[index]=x;seats[index+1]=y;seats[index+2]=z
    }
    return end<count?end:0
  }
  // A single street can contain thousands of roof pieces. Visit one
  // small batch at a time, even for a single large instanced mesh.
  function* survey(){
    const meshes=[]
    nearby(west+96,north+96,116,mesh=>meshes.push(mesh))
    for(let i=0;i<meshes.length;i++){
      let start=0
      while((start=sample(meshes[i],start)))yield
      if(i%16===15)yield
    }
  }
  function top(x,z){
    const u=Math.floor((x-west)*.5),v=Math.floor((z-north)*.5)
    return u>=0&&u<width&&v>=0&&v<width?sky[u+width*v]:-Infinity
  }
  // Interpolate between block maxima. Crossing a chimney should produce
  // a climb over the roofs rather than a step in the bird's height.
  function above(x,z,floor){
    const u=(x-activeX+96)/16,v=(z-activeZ+96)/16
    if(u<0||u>=12||v<0||v>=12)return floor
    const i=Math.floor(u),j=Math.floor(v),n=13*j+i
    const a=Math.max(floor,clearance[n]),b=Math.max(floor,clearance[n+1])
    const c=Math.max(floor,clearance[n+13]),d=Math.max(floor,clearance[n+14])
    return (a+(b-a)*(u-i))*(1-v+j)+(c+(d-c)*(u-i))*(v-j)
  }
  const pairs=[]
  // The tower's projecting string courses sit in front of another roof.
  // Use the exact inner faces from oldSchools.js and fiveOrders.js where
  // several ledges share a single height sample.
  const schoolLevel=heightAt(...world(...schoolsOrigin))
  function ledge(x,y,z){
    const [u,v]=world(...schoolsPoint(x,z))
    return new T.Vector3(u,schoolLevel+y,v)
  }
  const quad=ledge(35,0,-25.25)
  function quadPerches(){
    const normal=ledge(34,0,-25.25).sub(quad)
    const {x:nx,z:nz}=normal
    function band(x,y,z,w,kind,delay){
      const a=ledge(x,y,z-w),b=ledge(x,y,z+w)
      pairs.push({a,b,nx,nz,kind,delay,seed:z+y,yaw:Math.atan2(nx,nz),length:w*2+8,rise:1.35})
    }
    band(34.22,10.376,-25.25,1.74,magpie,.6)
    band(34.81,5.235,-31.6,1.35,jackdaw,4)
    band(34.81,5.235,-18.9,1.35,pigeon,2.2)
    band(34.81,10.575,-31.6,1.4,pigeon,7)
    band(34.81,10.575,-18.9,1.4,jackdaw,5)
  }
  // Below the roofline, choose the projecting lip of a street cornice.
  // Check for a wall behind it and an open approach in front. Birds can
  // leave the facade and return at the other end of the ledge.
  function cornices(){
    fronts.clear()
    for(let i=0;i<ledges.length;i+=7){
      const x=ledges[i],y=ledges[i+1],z=ledges[i+2],depth=ledges[i+5],span=ledges[i+6]
      if((x-quad.x)**2+(z-quad.z)**2<10*10)continue
      const key=Math.floor(x/6)+65536*Math.floor(z/6)
      const score=Math.min(span,9)*depth
      if(fronts.get(key)?.score>=score)continue
      for(const side of [-1,1]){
        const nx=side*ledges[i+3],nz=side*ledges[i+4]
        const cx=x+nx*(depth*.5-.047),cz=z+nz*(depth*.5-.047)
        const half=Math.min(span*.21,2.8)
        if(top(x-1.5*nx,z-1.5*nz)<y+.6||
           top(cx+3*nx,cz+3*nz)>y||top(cx+3*nx+nz*half,cz+3*nz-nx*half)>y||
           top(cx+3*nx-nz*half,cz+3*nz+nx*half)>y)continue
        const a=new T.Vector3(cx-nz*half,y,cz+nx*half),b=new T.Vector3(cx+nz*half,y,cz-nx*half)
        fronts.set(key,{a,b,nx,nz,score,rise:1.2,length:2*half+5,yaw:Math.atan2(nx,nz),seed:x+3*z})
        break
      }
    }
    for(const pair of fronts.values())pairs.push(pair)
  }
  function update(x,z){
    const dx=x-lastX,dz=z-lastZ
    lastX=x;lastZ=z
    const offset=Math.max(Math.abs(x-activeX),Math.abs(z-activeZ))
    const first=activeX===undefined,arrived=first||offset>=20
    // Start on the next block before leaving this one. The live perches
    // and clearance grid stay intact until the entire survey is ready.
    if(!arrived&&!pending&&(!dx&&!dz||offset<8))return pairs
    let left=Math.floor(x/32)*32-80,back=Math.floor(z/32)*32-80
    if(!arrived){
      if(!pending){
        const step=12/Math.hypot(dx,dz)
        left=Math.floor((x+step*dx)/32)*32-80
        back=Math.floor((z+step*dz)/32)*32-80
        if(left===activeX-96&&back===activeZ-96)return pairs
      }else{left=west;back=north}
    }
    if(!pending||left!==west||back!==north){
      west=left;north=back
      ledges.length=0
      sky.fill(-Infinity);seats.fill(-Infinity)
      pending=survey()
    }
    // Finish immediately after a jump. On a continuous crossing the
    // previous window still covers every perch within the 61 m range.
    const deadline=first||offset>=35?Infinity:performance.now()+(arrived?2:1)
    while(!pending.next().done)if(performance.now()>=deadline)return pairs
    if(!arrived)return pairs
    pending=null
    activeX=west+96;activeZ=north+96
    clearance.fill(-Infinity)
    pairs.length=0
    if((x-quad.x)**2+(z-quad.z)**2<100**2)quadPerches()
    cornices()
    // Pick two exposed tops across each 16 m stretch of roofs.
    for(let j=0;j<width;j+=8)for(let i=0;i<width;i+=8){
      let first=-1,last=-1,peak=-Infinity
      for(let b=j;b<j+8;b++)for(let a=i;a<i+8;a++){
        const n=b*width+a
        peak=Math.max(peak,sky[n])
        if(seats[n*3+1]===-Infinity||seats[n*3+1]<sky[n]-.01)continue
        if(first<0)first=n*3
        last=n*3
      }
      const corner=(j*13+i)/8
      for(const k of [corner,corner+1,corner+13,corner+14])
        clearance[k]=Math.max(clearance[k],peak+2)
      if(first<0||first===last)continue
      const a=new T.Vector3().fromArray(seats,first),b=new T.Vector3().fromArray(seats,last)
      const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz)
      if(length<4||Math.abs(a.y-b.y)>length*.7)continue
      // Fit the flight arc over the intervening ridges.
      let rise=1.3+length*.13
      for(let step=1;step<length;step++){
        const t=step/length
        rise=Math.max(rise,(top(a.x+dx*t,a.z+dz*t)-a.y-(b.y-a.y)*t+.36)/(4*t*(1-t)))
      }
      if(rise<=length*.75)pairs.push({a,b,rise,length,yaw:Math.atan2(dx,dz),seed:a.x+3*b.z})
    }
    return pairs
  }
  return {above,update}
}

function meadow(a,b){
  return a< -900||b< -1900||b>2150||a>2260||
    a>584&&a<1050&&b>650&&b<1030||a>444&&a<1090&&b< -495||
    a>1260&&b< -820||a< -390&&b>960
}

// Leave room for a full circuit without crossing a built-up street.
// This also excludes village streets inside the wider pasture districts.
function clearOfStreets(x,z){
  for(const {x:a,z:b,dx,dz,width} of nearbyStreets(x,z)){
    const r=38+width/2
    const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
    if((x-a-dx*t)**2+(z-b-dz*t)**2<r*r)return false
  }
  return true
}

export const flyingKinds=[jackdaw,rook,heron,kestrel,magpie,kite]
export function flockSite(i,j,cell={}){
  const size=34
  cell.i=i;cell.j=j
  let state=Math.imul(i,1597334677)^Math.imul(j,3812015801)^1937
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  cell.x=(i+rand()*.55-.275)*size
  cell.z=(j+rand()*.55-.275)*size
  const [a,b]=grid(cell.x,cell.z)
  const water=nearestBank(a,b)!==null||signedDistance(a,b)<9
  const open=meadow(a,b)
  cell.seed=rand()*tau
  cell.ground=heightAt(cell.x,cell.z)
  cell.open=open
  cell.water=water
  cell.radius=15+rand()*14
  const r=rand()
  cell.kind=water?heron:r<.115?kite:r<.27&&open?kestrel:r<.48?magpie:open?rook:jackdaw
  // Reserve one in sixteen cells for a potential flock. Elsewhere
  // corvids fly singly or in pairs, including above the colleges.
  const flock=open&&!water&&j%4===0&&i%4===0&&clearOfStreets(cell.x,cell.z)
  if(flock){
    cell.kind=rook
    cell.count=7+Math.floor(7*rand())
  }else{
    const corvid=cell.kind===rook||cell.kind===jackdaw||cell.kind===magpie
    cell.count=corvid&&rand()<.32?2:1
  }
  return cell
}

// Generate just the neighbouring cells. The seed belongs to the landscape,
// so turning around, crossing a cell edge or revisiting a place never
// resets a flock. Fly farther afield in the open than over the streets.
const range=190
function neighbourhood(){
  const cells=[],size=34,extent=Math.ceil((range+50)/size)
  const width=2*extent+1,ring=[]
  const wrap=i=>(i%width+width)%width
  let east,south
  return (x,z)=>{
    const cx=Math.round(x/size),cz=Math.round(z/size)
    if(east===cx&&south===cz)return cells
    east=cx;south=cz
    let n=0
    for(let j=cz-extent;j<=cz+extent;j++)for(let i=cx-extent;i<=cx+extent;i++){
      // A one-cell move only exposes one row or column. Keep the same
      // row order for drawing, reusing the overlapping seeded flocks.
      const key=wrap(i)+width*wrap(j)
      const cell=cells[n++]=ring[key]??={}
      if(cell.i===i&&cell.j===j){
        cell.ground=heightAt(cell.x,cell.z)
        continue
      }
      flockSite(i,j,cell)
    }
    return cells
  }
}

// Cats and pigeons share the pedestrian graph. Give each neighbourhood
// its own choice of sites, independent of the direction of approach.
function neighbourhoodWalks(nodes){
  const size=40,walks=spatialIndex(size)
  for(const p of nodes)walks.add(p,p.x,p.z,p.x,p.z)
  function visit(x,z,reach,callback){
    for(let j=Math.floor((z-reach)/size);j*size<=z+reach;j++)
      for(let i=Math.floor((x-reach)/size);i*size<=x+reach;i++){
        const cell=walks.at(i*size,j*size)
        if(cell)callback(cell,i+65536*j)
      }
  }
  return {visit}
}

// A short flutter along the flags or down a quiet lane. The walking
// network also contains crossings. Check the whole run against the actual
// kerbs and street furniture before placing either bird.
function feedingPlaces(walks,index,elevation,free){
  let west,north,revision
  const groups=[]
  function add(from,{to,d},offset,seed){
    const dx=(to.x-from.x)/d,dz=(to.z-from.z)/d
    const x=from.x+dz*offset,z=from.z-dx*offset
    const trim=.46+.19*sin(seed),length=d-2*trim
    const steps=Math.ceil(length/.2)
    for(let i=0;i<=steps;i++){
      const along=trim+length*i/steps,u=x+dx*along,v=z+dz*along
      if(from.kind==='street'&&!index.pavement(u,v,.25)||roadMargin(u,v)<.55||!free(u,v))return
    }
    const a=new T.Vector3(x+dx*trim,0,z+dz*trim)
    const b=new T.Vector3(x+dx*(d-trim),0,z+dz*(d-trim))
    a.y=elevation(a.x,a.z)
    b.y=elevation(b.x,b.z)
    groups.push({a,b,seed,length,yaw:Math.atan2(dx,dz),rise:.38+.055*length,ground:true,kind:pigeon})
  }
  // One site per block. Keep the choice fixed as the eye moves, including
  // when two parallel footways run along the same street.
  function choose(nodes){
    let best=-Infinity,from,edge
    for(const p of nodes){
      if(p.kind!=='street'&&p.kind!=='walk')continue
      const score=sin(3.7*p.x+2.3*p.z)
      if(score<=best)continue
      const run=p.edges.find(e=>e.to.id>p.id&&e.to.kind===p.kind&&!e.exposed&&e.d>=3.6&&e.d<8)
      if(run){from=p;edge=run;best=score}
    }
    if(!edge||(from.x-west)**2+(from.z-north)**2>55**2)return
    const seed=from.x+3*from.z
    add(from,edge,.27,seed)
    if(cos(seed)>0)add(from,edge,-.31,seed+2.4)
  }
  return (x,z)=>{
    if(Math.hypot(x-west,z-north)<12&&revision===index.revision)return groups
    west=x;north=z;revision=index.revision
    groups.length=0
    walks.visit(x,z,55,choose)
    return groups
  }
}

export function birdRig(scene,flocks){
  // A fixed pool shared across the whole view. Upload just the visible
  // prefix of each species. Each pose adds three joint controls.
  const material=plumage(),batches=new Map(),group=new T.Group()
  scene.add(group)
  const shadows=contactShadows(88),patch=new T.Matrix4(),scale=new T.Vector3()
  group.add(shadows)
  for(const [kind,capacity] of flocks){
    const geometry=shape(kind)
    const stroke=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3)
    geometry.setAttribute('stroke',stroke.setUsage(T.DynamicDrawUsage))
    const mesh=new T.InstancedMesh(geometry,material,capacity)
    mesh.name=kind.name
    mesh.userData.animal=true
    mesh.userData.level=true
    mesh.sunDeform=material.onBeforeCompile
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    mesh.count=0
    mesh.visible=false
    group.add(mesh)
    batches.set(kind,{mesh,stroke,capacity})
  }

  const view=new T.Frustum(),projection=new T.Matrix4(),pose=new T.Object3D()
  const position=pose.position,body=new T.Sphere(position,1)
  const viewer=new T.Vector3()
  let time=0,metresPerPixel
  function begin(seconds,camera,pixels){
    time=seconds
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {mesh} of batches.values())mesh.count=0
    shadows.count=0
    viewer.copy(camera.position)
    metresPerPixel=2/(pixels*camera.projectionMatrix.elements[5])
  }
  function draw(kind,phase,yaw,pitch,roll,strength,fold=0,perch){
    if(!view.intersectsSphere(body))return
    const {mesh,stroke,capacity}=batches.get(kind)
    if(mesh.count===capacity)return
    // Keep a legible silhouette as adaptive resolution falls. Cap the
    // adjustment so distant birds still recede and near birds stay life-size.
    const span=kind.span*(1+.047*cos(phase))
    const pixel=metresPerPixel*position.distanceTo(viewer)
    const size=T.MathUtils.clamp(pixel*(6+5*fold),span,span*1.55)
    pose.scale.setScalar(size)
    // Pitch to peck around the planted heel, including the scale change
    // used to preserve small silhouettes on distant cornices.
    if(fold){
      const reach=fold*size*(.132*sin(pitch)-.018*(1-cos(pitch)))
      if(kind===pigeon&&pixel<.052&&fold>.6){
        const radius=size*(fold-.6)*2.5
        patch.makeRotationY(yaw).scale(scale.set(.153*radius,1,.242*radius))
          .setPosition(perch.x,perch.y+.012,perch.z)
        shadows.setMatrixAt(shadows.count++,patch)
      }
      position.x+=sin(yaw)*reach
      position.z+=cos(yaw)*reach
      position.y+=fold*(size*(.132*cos(pitch)-.018*sin(pitch))-.133*kind.span)
    }
    pose.rotation.set(pitch,yaw,roll,'YXZ')
    pose.updateMatrix()
    const beat=tau*kind.beat*time*(1+.044*sin(phase))+phase
    stroke.setXYZ(mesh.count,.12+.82*strength*sin(beat),-.1-.48*strength*cos(beat),fold)
    mesh.setMatrixAt(mesh.count++,pose.matrix)
  }
  function finish(){
    shadows.visible=shadows.count>0
    if(shadows.visible)shadows.instanceMatrix.needsUpdate=true
    for(const {mesh,stroke} of batches.values()){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      for(const attribute of [mesh.instanceMatrix,stroke]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
  }
  return {position,view,begin,draw,finish}
}

export function birds(scene,air,nearby,elevation,free,catModel,index,nodes,fleet){
  const walks=neighbourhoodWalks(nodes),clear=(x,z)=>index.space(x,z)&&free(x,z)
  const streetCats=cats(catModel,elevation,clear,walks)
  const {position,view,begin,draw,finish}=birdRig(scene,[[jackdaw,128],[rook,128],[heron,16],[kestrel,12],[owl,24],[magpie,56],[kite,14],[pigeon,88]])
  const bounds=new T.Sphere(new T.Vector3(),48)
  const roofs=rooftops(nearby),cells=neighbourhood()
  let time=0
  const feeding=feedingPlaces(walks,index,elevation,clear),states=new Map()
  let frame=0
  // Give a walker the right of way. A startled bird can leave away from
  // the eye, but waits if the next flutter would take it through the eye.
  function towardsEye(start,end,eye){
    const dx=end.x-start.x,dz=end.z-start.z
    const x=eye.x-start.x,z=eye.z-start.z
    const t=Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz))
    return t>0&&(x-dx*t)**2+(z-dz*t)**2<3**2
  }
  function perch(pair,night,eye,disturbance){
    const {a,b,length,rise,yaw,seed,nx,nz,ground}=pair
    if(eye.distanceToSquared(a)>(ground?42:nx===undefined?61:48)**2)return
    // Share the measured cornices and ridges with the corvids. Keep a
    // pigeon on its own roost through dusk.
    const kind=pair.kind??(cos(seed)<-.36?pigeon:
      night?(cos(seed)>.69?owl:jackdaw):sin(seed)>.36?magpie:jackdaw)
    let state=states.get(seed)
    if(!state){
      const delay=pair.delay??(kind===pigeon?24:4)*(1+sin(seed))
      state={back:ground&&cos(seed)<0,depart:time+delay,rest:time-2,alert:time}
      states.set(seed,state)
    }
    state.frame=frame
    const duration=length/kind.speed+.45
    // A sleeping bird stays on the same ledge. Let flights already in
    // progress finish even if the viewer switches to night.
    const resting=night&&kind!==owl
    if(state.flying&&time>=state.depart+duration){
      state.flying=false
      state.back=!state.back
      state.rest=time
      state.alert=time+(kind===pigeon?6:1.1)
      state.depart=time+(kind===pigeon?20:3)+(kind===pigeon?12:2.6)*(1+sin(seed+time))
    }
    const start=state.back?b:a,end=state.back?a:b
    if(!state.flying){
      if(resting)state.depart=time+3
      if(time>=state.depart||time>=state.alert&&(
        eye.distanceToSquared(start)<(kind===pigeon?2.6**2:16)||disturbance(start.x,start.y,start.z)||
        ground&&streetCats.startles(start))){
        if(ground&&(towardsEye(start,end,eye)||disturbance(end.x,end.y,end.z)||streetCats.startles(end))){
          state.alert=state.depart=time+2
        }else{
          state.flying=true
          state.depart=time
        }
      }
    }
    const t=Math.max(0,(time-state.depart)/duration)
    const u=t*t*(3-2*t),lift=4*t*(1-t)
    const fold=1-T.MathUtils.smoothstep(lift,0,.48)
    position.lerpVectors(a,b,state.back?1-u:u)
    position.y+=.133*kind.span+rise*lift
    let turn=(state.back?0:Math.PI)+Math.PI*T.MathUtils.smoothstep(time-state.rest,.24,1)
    if(nx!==undefined){
      position.x+=nx*3*lift
      position.z+=nz*3*lift
      turn=(state.back?-1:1)*Math.PI*t*(1-fold)
    }
    const swivel=resting?.08*sin(time*.5+seed):.43*sin(time*.9+seed)+.21*sin(time*2.9+seed)
    const peck=ground?Math.max(0,sin(time*3.8+seed))**6:0
    const pitch=ground?-.408+peck*.708:-.47
    draw(kind,seed,yaw+turn+fold*swivel,pitch*fold-.38*(1-2*t)*(1-fold),0,1-fold,fold,t<.5?start:end)
  }
  function prune(state,seed){
    if(state.frame!==frame)states.delete(seed)
  }
  return (seconds,camera,disturbance,pixels)=>{
    time+=seconds
    frame++
    begin(time,camera,pixels)
    const eye=camera.position,night=air.night.value
    const low=eye.y-heightAt(eye.x,eye.z)<100
    const groups=low?feeding(eye.x,eye.z):null
    streetCats.update(seconds,time,eye,view,groups,night?null:states,disturbance,fleet.motor)
    if(low){
      for(const pair of roofs.update(eye.x,eye.z))perch(pair,night,eye,disturbance)
      if(!night)for(const pair of groups)perch(pair,night,eye,disturbance)
    }
    states.forEach(prune)
    for(const cell of cells(eye.x,eye.z)){
      const {x,z,seed,open,water,ground}=cell
      if(night&&seed>2.8&&!water)continue
      const kind=!water&&(night||air.dusk.value===1&&seed<1.05)?owl:cell.kind
      const radius=kind===kite?cell.radius*1.7:cell.radius
      const distance=Math.hypot(x-eye.x,z-eye.z)
      if(distance>range+radius)continue
      const altitude=kind===kite?45:open||water?10+seed:18+seed*1.7
      bounds.center.set(x,ground+altitude,z)
      bounds.radius=radius+30
      if(!view.intersectsSphere(bounds))continue
      const count=kind===owl?1:cell.count,direction=sin(3*seed)<0?-1:1
      for(let i=0;i<count;i++){
        const phase=seed+2.4*i
        const speed=kind.speed*(1+.12*cos(seed))
        const lap=(time*speed-i*1.43)/radius
        const hover=kind===kestrel?cos(lap*2):0
        const u=direction*(lap-(kind===kestrel?.5*sin(2*lap):0))+seed*3
        const spread=count>1?5:1
        const r=radius+spread*(sin(phase)*.8+.4*sin(time*.68+phase))
        const dx=r*cos(u),dz=r*.73*sin(u)
        position.x=x+dx*cos(seed)-dz*sin(seed)
        position.z=z+dx*sin(seed)+dz*cos(seed)
        const height=heightAt(position.x,position.z)
        const floor=Math.max(height+5,ground+altitude+2*sin(u*2+seed)+spread*.48*cos(phase+time*.44))
        position.y=low?roofs.above(position.x,position.z,floor):floor
        if(eye.distanceToSquared(position)>range*range)continue
        const yaw=Math.atan2(-direction*sin(u),direction*.73*cos(u))-seed
        const bank=direction*Math.atan(speed*speed/(9.81*r))
        const strength=T.MathUtils.smoothstep(sin(.98*time+phase)+1.2*hover,kind===kite?.86:-.8,kind===kite?1:-.08)
        draw(kind,phase,yaw,-.14*Math.max(0,hover)-.07*cos(u*2+seed),bank,strength)
      }
    }
    finish()
  }
}
