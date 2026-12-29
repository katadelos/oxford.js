import * as T from 'three'
import {indexedNormals} from '../core/indexedSurface.js'

const {sin,cos,abs,PI,exp}=Math
const {smoothstep,lerp}=T.MathUtils
const tau=2*PI

// Short, overlapping strokes. Carry a little of the root colour down
// the shaft instead of laying uniform grain over the coat.
export function hairs(){
  const n=256,pixels=new Uint8Array(n*n*4)
  let seed=311
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<n*n;i++){
    const c=124+random()*118
    pixels.fill(c,i*4,i*4+3)
    pixels[i*4+3]=255
  }
  for(let i=0;i<23000;i++){
    const x=random()*n,y=random()*n,dx=.34*sin(y*.075+x*.049)+.31*(random()-.5)
    const length=4+random()*18,c=random()<.46?39+random()*119:255
    for(let j=0;j<length;j++){
      const k=4*(((x+dx*j)&255)+n*((y+j)&255))
      const shade=pixels[k]+(c-pixels[k])*.68*sin(PI*j/length)
      pixels[k]=pixels[k+1]=pixels[k+2]=shade
    }
  }
  const map=new T.DataTexture(pixels,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

function sample(values,v){
  const t=v*(values.length-1),i=Math.min(values.length-2,Math.floor(t)),u=t-i
  const b=values[i],c=values[i+1],a=values[i-1]??b,d=values[i+2]??c
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
}

function surface(rows,sides,shape){
  const xyz=[],uv=[],rgb=[],idx=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
    const k=xyz.length/3,u=j/sides,v=i/rows
    const [x,y,z,c]=shape(v,(u-.5)*tau)
    xyz.push(x,y,z)
    if(c)rgb.push(c.r,c.g,c.b)
    uv.push(u*3,v*1.5)
    if(i&&j)idx.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)
  }
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]]){
    if(data.length)g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  }
  g.setIndex(idx)
  indexedNormals(g)
  return g
}

const bell=(x,y)=>exp(-x*x-y*y)

// King Street Cats, Oberon (13061147), and Falmouth Animal Hospital,
// Fear Free Feline Transportation. The eyelids slope down towards the
// nose. Model the bridge, whisker pads and chin in the same cheek skin.
function headPattern(){
  const widths=[.001,.029,.042,.054,.061,.066,.067,.066,.064,.061,.056,.049,.038,.001]
  const front=[.041,.057,.061,.064,.063,.058,.054,.055,.057,.054,.047,.036,.025,-.004]
  const rear=[.031,.003,-.026,-.043,-.054,-.061,-.064,-.065,-.064,-.061,-.054,-.045,-.03,-.007]
  const rows=80,sides=96,weights=new Float64Array(3*(rows+1)*(sides+1))
  let k=0
  const skull=surface(rows,sides,(v,a)=>{
    const f=cos(a),x=sample(widths,v)*sin(a),r=abs(x)
    const y=v*.127-.066+(v<.16?.008*(1-v/.16)**2:v>.84?-.007*((v-.84)/.16)**2:0)
    const fore=sample(front,v),back=sample(rear,v)
    const socket=bell((r-.026)/.014,(y-.006-.17*(r-.026))/.011)
    const bridge=bell(x/.012,(y+.011)/.026)
    const pad=bell((r-.013)/.014,(y+.032)/.012)
    const chin=bell(r/.024,(y+.049)/.009)
    const face=smoothstep(f,.05,.8)
    const z=(fore+back+(fore-back)*f)*.5+face*(.014*bridge+.01*pad-.006*socket+.005*chin)
    const brow=smoothstep(y,.011,.027)*smoothstep(cos(415*r+sin(116*y)*1.3-59*y),-.18,.89)
    const mouth=bell((y+.039+.004*sin(155*r))/.0016,r/.021)
    const cleft=bell(x/.0019,(y+.033)/.007)
    const cheek=smoothstep(r,.026,.045)*(1-smoothstep(y,.003,.024))
    const bars=cheek*smoothstep(cos(275*y+7*sin(a)**2+sin(88*y)),.01,.88)*smoothstep(f,-.3,.53)
    const blaze=bell(x/.012,(y-.014)/.018)
    const liner=bell((r-.026)/.021,(y-.006)/.014)
    const cream=face*Math.min(1,.83*pad+.87*chin+.22*blaze+.49*liner+.25*bell(x/.036,(y+.032)/.021))
    weights[k++]=.81*Math.max(brow,bars)
    weights[k++]=cream
    weights[k++]=(1.41-.85*socket-.24*bridge-.29*(1-f)*.5)*(1-.93*face*Math.max(mouth,cleft))
    return [x,y,z-.002*face*(mouth+cleft)]
  })
  const {geometry,roots}=guardHairs(skull,true)
  return {geometry,roots,weights}
}

// The cheek, sockets and individual hairs are identical across coats.
// Keep the three pigment weights at their original precision until dyeing.
let pattern
export function skull([base,bib,mark,tabby]){
  const {geometry,roots,weights}=pattern??=headPattern()
  const {position,normal,uv}=geometry.attributes
  const coat=new T.Color(base),light=new T.Color(bib),dark=new T.Color(mark),c=new T.Color()
  const tints=new Float32Array(position.count*3)
  for(let i=0;i<weights.length;i+=3){
    c.copy(coat).lerp(dark,tabby?weights[i]:0).lerp(light,weights[i+1]).multiplyScalar(weights[i+2])
    c.toArray(tints,i)
  }
  dyeHairs(tints,weights.length,roots)
  const g=new T.BufferGeometry()
  // WebGPU keys each interleaved surface by the position attribute.
  g.setAttribute('position',new T.BufferAttribute(position.array,3))
  g.setAttribute('normal',normal)
  g.setAttribute('uv',uv)
  g.setAttribute('color',new T.BufferAttribute(tints,3))
  g.setIndex(geometry.index)
  return g
}

export function pinna(){
  const c=new T.Color()
  return surface(18,32,(v,a)=>{
    const w=.03*(1-v)**.63,f=cos(a)
    const fold=smoothstep(f,.43,.72)*(1-smoothstep(v,.74,.98))
    const z=(.022*f-.017*Math.max(0,f)**4)*(1-v)-.003*v
    const rim=bell((f-.47)/.17,(v-.52)/.49)
    c.setRGB(1.2+.48*rim-.42*fold,1.11+.59*rim-.79*fold,1+.82*rim-.47*fold)
    return [w*sin(a),.063*v,z,c]
  })
}

export function noseShape(){
  const c=new T.Color()
  return surface(10,20,(v,a)=>{
    const w=.0105*sin(PI*v)**.55*(.5+.86*v)
    c.setRGB(.65+.44*v,.62+.38*v,.6+.34*v)
    return [w*sin(a),.012*v-.007,.0035*cos(a)*sin(PI*v),c]
  })
}

// The fan droops towards the tips. A narrow taper avoids a row of
// floating rods when the face is seen against a dark shop window.
export function whiskers(){
  const vertices=[],index=[]
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
    for(let k=0;k<=10;k++){
      const t=k/10,r=.00044*(1-.88*t)
      const x=s*(.016+(.093-.003*i*i)*t)
      const y=-.032+.002*i+t*i*.006+.009*t-.022*t*t
      const z=.071+.007*t-(.034+.002*i)*t*t
      for(let j=0;j<3;j++){
        const a=tau*j/3,n=vertices.length/3,p=n+(j===2?-2:1)
        vertices.push(x,y+r*cos(a),z+r*sin(a))
        if(k)index.push(n-3,p-3,p,n-3,p,n)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(index)
  indexedNormals(g)
  return g
}

// The lens is clipped between two curved lids, with a darker limbal
// ring and a bright lower iris. Local X runs from tear duct to temple.
export function eyeShape(){
  const xyz=[],rgb=[],idx=[]
  for(let i=0;i<=14;i++)for(let j=0;j<=24;j++){
    const x=j/12-1,t=i/14,arc=(1-x*x)**.66
    const y=arc*(1.85*t-1),k=xyz.length/3
    const edge=t<.08||t>.89||abs(x)>.94
    const light=edge?.052:(1.35-1.02*t)*(.91+.21*sin(51*Math.atan2(y,x)))
    xyz.push(x,y,.004*(1-x*x)*(1-y*y))
    rgb.push(light,light,light)
    if(i&&j)idx.push(k-26,k-25,k,k-26,k,k-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx)
  indexedNormals(g)
  return g
}

function dyeHairs(tints,k,roots){
  for(let i=0;i<roots.length;i+=4){
    const p=roots[i]*3,splay=roots[i+3]
    for(let j=0;j<3;j++){
      const shade=1+splay*.66+(j===2?.21:0)
      tints[k++]=tints[p]*shade
      tints[k++]=tints[p+1]*shade
      tints[k++]=tints[p+2]*shade
    }
  }
}

// Root tapered tufts in the coat. Follow the local surface normal so
// the fine outline bends with the animal, including on the legs.
function guardHairs(base,head=false){
  const {position,color,uv}=base.attributes
  const count=position.count,roots=[]
  let seed=17
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<count;i++){
    if((head&&position.getZ(i)>.035)||random()>.69)continue
    const length=(.002+.005*random())*(head?.46:1)
    roots.push(i,length,.00031+.00055*random(),random()-.5)
  }
  const geometry=new T.BufferGeometry()
  const index=Array.from(base.index.array)
  let k=count
  for(let i=0;i<roots.length;i+=4){
    index.push(k,k+1,k+2,k+1,k,k+2)
    k+=3
  }
  geometry.setIndex(index)
  function expand(name,attribute){
    const a=new T.BufferAttribute(new Float32Array(k*attribute.itemSize),attribute.itemSize)
    if(!head)a.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name,a)
    return a
  }
  const vertices=expand('position',position),tints=head?null:expand('color',color)
  const normals=expand('normal',position),coords=expand('uv',uv)
  coords.array.set(uv.array)
  k=count
  for(let r=0;r<roots.length;r+=4){
    const i=roots[r]
    for(let j=0;j<3;j++)coords.setXY(k++,uv.getX(i),uv.getY(i)+(j===2?.035:0))
  }
  const n=new T.Vector3(),across=new T.Vector3(),flow=new T.Vector3()
  function update(recolour){
    const normal=base.attributes.normal
    vertices.array.set(position.array)
    normals.array.set(normal.array)
    if(recolour){
      tints.array.set(color.array)
      dyeHairs(tints.array,color.array.length,roots)
      tints.needsUpdate=true
    }
    // Each tuft writes three consecutive vertices with the same normal.
    const p=position.array,out=vertices.array,smooth=normals.array
    let v=count*3
    for(let r=0;r<roots.length;r+=4){
      const i=roots[r],length=roots[r+1],width=roots[r+2],splay=roots[r+3]
      const j=i*3,x=p[j],y=p[j+1],z=p[j+2]
      n.fromArray(normal.array,j)
      if(head)flow.set(Math.sign(x)*.75,y>0?.56:-.45,-1)
      else if(i<4*28*17)flow.set(splay,-1,-.17)
      else flow.set(splay,-.52,-1)
      across.crossVectors(flow,n).normalize()
      flow.crossVectors(n,across).addScaledVector(n,.46).multiplyScalar(length)
      across.multiplyScalar(width)
      out[v]=x-across.x;out[v+1]=y-across.y;out[v+2]=z-across.z
      out[v+3]=x+across.x;out[v+4]=y+across.y;out[v+5]=z+across.z
      out[v+6]=x+flow.x;out[v+7]=y+flow.y;out[v+8]=z+flow.z
      for(let t=0;t<3;t++){
        smooth[v++]=n.x;smooth[v++]=n.y;smooth[v++]=n.z
      }
    }
    vertices.needsUpdate=normals.needsUpdate=true
  }
  if(head)update(false)
  return {geometry,update,roots}
}

// Each row describes a cross section of the moving skeleton. The torso
// continues into the neck. No rigid collar or separate chest patch.
const sections=[[28,16],[28,16],[28,16],[28,16],[64,32],[28,14]]
const stride=sections.reduce((sum,[n,s])=>sum+n*(s+1),0)

export function sleeves(scene,material){
  const g=new T.BufferGeometry(),index=[],uv=[]
  const position=new T.BufferAttribute(new Float32Array(stride*3),3).setUsage(T.DynamicDrawUsage)
  const color=new T.BufferAttribute(new Float32Array(stride*3),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',position)
  g.setAttribute('color',color)
  for(const [n,s] of sections){
    for(let i=0;i<n;i++)for(let j=0;j<=s;j++){
      const k=uv.length/2
      if(i&&j)index.push(k-s-2,k-s-1,k,k-s-2,k,k-1)
      uv.push(j/s*(s===32?2:1),i/(n-1)*(s===32?3:1.5))
    }
  }
  g.setIndex(index)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const hairs=guardHairs(g)
  const mesh=new T.Mesh(hairs.geometry,material)
  mesh.name='Street cat coat'
  // The animated vertex positions are relative to the same elevated
  // root as the skull and paws. Applying the land grid again splits
  // the whole pelt away from them on either side of the 64 m contour.
  mesh.userData.level=true
  mesh.userData.animal=true
  mesh.receiveShadow=true
  mesh.matrixAutoUpdate=false
  mesh.frustumCulled=false
  scene.add(mesh)

  // Tabby bars break up below the flank and continue round the limbs.
  // Cache the pigment field separately from the moving cross sections.
  let lastCoat
  function paint(coat){
    if(coat===lastCoat)return
    lastCoat=coat
    const [base,bib,mark,tabby]=coat
    const ground=new T.Color(base),dark=new T.Color(mark),light=new T.Color(bib),c=new T.Color()
    let k=0
    for(const [part,[n,s]] of sections.entries()){
      for(let i=0;i<n;i++)for(let j=0;j<=s;j++){
        const t=i/(n-1),a=tau*j/s,u=sin(a)
        const ripple=.45*sin(135*t+7*a)+.27*cos(83*t-4*a)
        let stripe,pale,shade
        if(part===4){
          const wave=64*t+3.4*u+1.7*sin(19*t+3*u)+1.15*cos(6*a+9*t)+ripple
          stripe=Math.max(.61*smoothstep(u,.76,1),smoothstep(cos(wave),.04,.95)*smoothstep(u,-.69,.22))
          pale=smoothstep(-u,.47+.14*sin(18*t),1)*(.27+.71*smoothstep(t,.6,.86))
          shade=1.24-.23*u
        }else if(part===5){
          stripe=Math.max(smoothstep(cos(t*42+ripple*.3),-.16,.65),smoothstep(t,.85,.95))
          pale=0
          shade=1.1
        }else{
          const fore=part%2===1
          stripe=smoothstep(cos(t*39+1.65*u+ripple),-.09,.84)*smoothstep(t,.14,.38)
          pale=smoothstep(t,fore?.73:.8,.96)
          shade=1.21-.19*sin(PI*t)
        }
        c.copy(ground).lerp(dark,tabby?.91*stripe:0).lerp(light,pale).multiplyScalar(shade)
        color.setXYZ(k++,c.r,c.g,c.b)
      }
    }
    color.needsUpdate=true
  }

  let cursor=0,part=0
  const tangent=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3()
  const rings=Array.from({length:64},()=>new Float32Array(5))
  function chain(points,curl=0){
    const [n,s]=sections[part++]
    // Quadratic B-splines soften the elbows and hocks while the end
    // rings remain pinned at the shoulder and foot.
    for(let i=0;i<n;i++){
      const t=i/(n-1)*points.length,j=Math.floor(t),u=t-j
      const a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j)],c=points[Math.min(points.length-1,j+1)]
      const l=.5*(1-u)**2,r=.5*u*u
      for(let k=0;k<5;k++)rings[i][k]=l*a[k]+(1-l-r)*b[k]+r*c[k]
    }
    side.set(1,0,0)
    const pitch=part===5?T.MathUtils.clamp(Math.atan2(points.at(-1)[1]-points[7][1],points.at(-1)[2]-points[7][2]),-.55,.84):0
    for(let i=0;i<n;i++){
      const [x,y,z,w,h]=rings[i]
      const a=rings[Math.max(i-1,0)],b=rings[Math.min(i+1,n-1)]
      tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
      // The back stays broad as the neck rises. Following the local
      // tangent through this short bend would fold the inner rings.
      if(part===5){
        const t=i/(n-1),angle=pitch*smoothstep(t,.5,.99)*(1-curl)
        const yaw=lerp(-2.15,2.11,t)*curl,roll=1.22*curl
        tangent.set(sin(yaw)*cos(angle),sin(angle),cos(yaw)*cos(angle))
        side.set(cos(yaw)*cos(roll),sin(roll),-sin(yaw)*cos(roll))
      }
      up.crossVectors(tangent,side).normalize()
      side.crossVectors(up,tangent)
      for(let j=0;j<=s;j++){
        const u=w*cos(j*tau/s),v=h*sin(j*tau/s)
        position.setXYZ(cursor++,x+side.x*u+up.x*v,y+side.y*u+up.y*v,z+side.z*u+up.z*v)
      }
    }
  }
  function finish(root,coat){
    const recolour=coat!==lastCoat
    paint(coat)
    indexedNormals(g)
    // The two sides of each UV seam represent the same point. Blend
    // their normals before extruding hairs or the seam catches light.
    const normal=g.attributes.normal
    let start=0
    for(const [rows,s] of sections){
      for(let i=0;i<rows;i++,start+=s+1){
        const end=start+s
        side.fromBufferAttribute(normal,start).add(up.fromBufferAttribute(normal,end)).normalize()
        normal.setXYZ(start,side.x,side.y,side.z)
        normal.setXYZ(end,side.x,side.y,side.z)
      }
    }
    hairs.update(recolour)
    mesh.matrix.copy(root)
    mesh.matrixWorld.copy(root)
    mesh.visible=true
    cursor=part=0
  }
  return {mesh,chain,finish}
}
