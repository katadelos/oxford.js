import {dressCanopy,current} from './v2/season.js'
import {dressCollection} from './v2/collections.js'
import * as THREE from 'three'
import {nativeBuildings} from '../core/staticInstances.js'
import {standRecords} from './standRecords.js'
import {leafSpray} from './shoots.js'
import {groundRange} from './terrain.js'
import {clipSphere} from '../core/visible.js'

// Leaf sprays, bark and forked crowns batched in the Oxford district frame.
function random(seed) {
  return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296)
}

const V = THREE.Vector3;
const tau = Math.PI*2;
const pick = (a,sample) => a[Math.floor(sample()*a.length)];

// Infill in one wood shouldn't change trees in every other village.
function seed(x,y){
  return Math.imul(Math.round(x*40),73856093)^Math.imul(Math.round(y*40),19349663);
}

// Rasterise the overlapping leaves straight into the texture. This keeps
// the cutout independent of the large canvas backing stores for the map.
function spray() {
  const n=256,pixels=new Uint8ClampedArray(n*n*4);
  const rand=random(1642);
  // Stagger opposite leaves along outward-running twigs. The outer
  // shoots taper to a few separate leaves against the sky.
  for(let i=0;i<148;i++){
    const a=i*2.4,r=Math.sqrt(rand())*84;
    const x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;
    const branch=a+(rand()-.5)*1.78,reach=23+rand()*20,shade=118+rand()*62;
    for(let j=0;j<21;j++) {
      const t=j/21,l=(t-.18)*reach,sign=j%2?1:-1;
      const b=branch+sign*(.42+rand()*.94)*(1-.6*t);
      const rx=3.1+rand()*3.1,ry=rx*(.38+rand()*.31),c=Math.cos(b),s=Math.sin(b);
      const offset=(.48+rand()*1.86)*rx;
      const cx=x+l*Math.cos(branch)+offset*c,cy=y+l*Math.sin(branch)+offset*s;
      const gray=shade+rand()*50+25*t,edge=rx+.5;
      const left=Math.max(0,Math.floor(cx-edge)),right=Math.min(n,cx+edge);
      for(let v=Math.max(0,Math.floor(cy-edge));v<Math.min(n,cy+edge);v++){
        for(let u=left;u<right;u++){
          const dx=u+.5-cx,dy=v+.5-cy;
          const p=(dx*c+dy*s)/rx,q=(dy*c-dx*s)/ry;
          const alpha=Math.min(1,.5+(1-p*p-q*q)*ry*.5);
          if(alpha<=0)continue;
          // Source-over in straight alpha. Map rows start at the bottom.
          const k=4*((n-1-v)*n+u),behind=(1-alpha)*pixels[k+3]/255;
          pixels[k]=pixels[k+1]=pixels[k+2]=(gray*alpha+pixels[k]*behind)/(alpha+behind);
          pixels[k+3]=255*(alpha+behind);
        }
      }
    }
  }
  const map=new THREE.DataTexture(new Uint8Array(pixels.buffer),n,n);
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.anisotropy=2;
  map.needsUpdate=true;
  return map;
}

// Draw the forks in tree-height units. A complete trunk, roots and
// branches use a single instance and turn with the crown. The high forks
// in a stand leave daylight below mature crowns on the edge of a wood.
export function timber(){
  const g=new THREE.BufferGeometry(),p=[],n=[],indices=[],uv=[];
  function limb(a,b,r,t,count){
    const axis=b.clone().sub(a),length=axis.length();
    axis.normalize();
    const cross=new V(0,0,1).cross(axis).normalize(),side=new V().crossVectors(axis,cross);
    for(let i=0;i<=count;i++){
      const angle=i*tau/count,v=cross.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side,Math.sin(angle));
      const j=p.length/3;
      for(const [centre,radius] of [[a,r],[b,t]]){
        p.push(centre.x+radius*v.x,centre.y+radius*v.y,centre.z+radius*v.z);
        n.push(v.x,v.y,v.z);
      }
      uv.push(i/count,0,i/count,length/(r*tau));
      if(i)indices.push(j-2,j,j-1,j,j+1,j-1);
    }
  }
  // Share each ring between both spans at a bend. Parallel transport
  // keeps a vertical leader from twisting its bark through a fork.
  function sweep(path,radii,count){
    let across=new V(.31,.13,.94),distance=0
    for(let i=0;i<path.length;i++){
      const centre=path[i],radius=radii[i]
      const dir=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize()
      const side=new V().crossVectors(dir,across).normalize()
      across.crossVectors(side,dir)
      if(i)distance+=centre.distanceTo(path[i-1])
      for(let j=0;j<=count;j++){
        const a=tau*j/count,v=across.clone().multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a))
        const k=p.length/3
        p.push(centre.x+radius*v.x,centre.y+radius*v.y,centre.z+radius*v.z)
        n.push(v.x,v.y,v.z)
        uv.push(j/count,distance/(radii[0]*tau))
        if(i&&j)indices.push(k-count-2,k-count-1,k-1,k-count-1,k,k-1)
      }
    }
    const cap=p.length/3
    p.push(...path[path.length-1])
    n.push(...path[path.length-1].clone().sub(path[path.length-2]).normalize())
    uv.push(.5,1)
    for(let i=1;i<=count;i++)indices.push(cap,cap-i-1,cap-i)
  }
  function finish(){
    for(const [key,data,k] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,k));
    g.setIndex(indices);
    return g;
  }
  return {limb,sweep,finish}
}

function framework(high,pine,pollard=false){
  const {limb,finish}=timber()
  const foot=new V(0,-.09,0),base=new V(0,.055,0);
  if(pollard){
    // The old stock flares into a knuckled head. Each cut carries a
    // fan of younger rods, with the longest growing almost upright.
    const neck=new V(.016,.274,-.015),head=new V(.017,.344,-.019)
    limb(foot,base,.083,.059,10)
    limb(base,neck,.059,.041,10)
    limb(neck,head,.041,.076,10)
    limb(head,new V(.021,.381,-.018),.076,.002,10)
    for(let i=0;i<8;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a)
      const cut=new V(.017+.071*c,.37+.028*Math.sin(i*5),-.019+.071*s)
      limb(neck,cut,.032,.022,6)
      for(let j=-1;j<=1;j++){
        const angle=a+j*.41,r=j===0?.137:.245
        const tip=new V(r*Math.cos(angle),j===0?.85:.624+.07*s,r*Math.sin(angle))
        const joint=cut.clone().lerp(tip,.42)
        joint.x+=.041*c
        joint.z+=.041*s
        limb(cut,joint,.012,.007,4)
        limb(joint,tip,.007,.001,3)
      }
    }
    return finish()
  }
  const fork=new V(.009,high?.385:.233,-.01),leader=new V(-.012,pine?.94:.79,.01);
  limb(foot,base,.036,.022,8);
  limb(base,fork,.022,.015,8);
  limb(fork,leader,.015,.0033,6);
  for(let j=0;j<5;j++){
    const a=j*2.4;
    limb(base,new V(.061*Math.cos(a),-.019,.061*Math.sin(a)),.015,.006,4);
  }
  for(let j=0;j<(pine?10:6);j++){
    const a=j*2.4,r=pine?.17-j*.013:.205+.035*Math.cos(j*7.1);
    const node=fork.clone().lerp(leader,j*(pine?.067:.097));
    const top=pine?node.y+.073:node.y+.266;
    const tip=new V(r*Math.cos(a),top,r*Math.sin(a));
    const elbow=node.clone().lerp(tip,.48);
    elbow.x+=.028*Math.sin(a);
    elbow.y-=.041;
    limb(node,elbow,.010,.0067,4);
    limb(elbow,tip,.0068,.0017,3);
    if(pine)continue
    const forkTip=new V(.17*Math.cos(a+.68),top+.056,.17*Math.sin(a+.68))
    limb(elbow,forkTip,.005,.0014,3)
    // Fine terminal forks give the bare crown its outline in snow.
    for(const [end,bearing] of [[tip,a],[forkTip,a+.68]]){
      for(const side of [-1,1]){
        const b=bearing+side*.94,h=.083+.036*Math.sin(5*b)
        const shoot=end.clone().add(new V(.064*Math.cos(b),h,.064*Math.sin(b)))
        limb(end,shoot,.0015,.00045,3)
        const bud=shoot.clone().add(new V(.036*Math.cos(b+side),.046,.036*Math.sin(b+side)))
        limb(shoot,bud,.00055,.00016,3)
      }
    }
  }
  return finish()
}

function barkMaterial(){
  const n=128,data=new Uint8Array(n*n*4);
  const grain=random(627);
  for(let i=0;i<n*n;i++){
    const x=i%n,y=Math.floor(i/n);
    const u=x+.95*Math.sin(tau*y/n)+.42*Math.sin(tau*(x*4+y*3)/n);
    const furrow=Math.sin(tau*u*12/n)+.56*Math.cos(tau*u*21/n);
    const c=151+grain()*74+Math.min(.4,furrow)*51;
    data.set([c,c,c,255],i*4);
  }
  const map=new THREE.DataTexture(data,n,n);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return new THREE.MeshLambertMaterial({map});
}

// Radius, height of lowest bough, stem form and relative leaf size.
// Neighbouring stems can share a palette without sharing a silhouette.
const forms=[
  [.26,.408,0,1], [.325,.39,0,1.07], [.188,.392,0,.9],
  [.23,.565,1,.98], [.177,.51,1,.89], [.267,.491,1,1.04],
  [.167,.239,2,1], [.119,.296,2,.89], [.183,.409,2,.88],
  [.277,.385,3,1]
];
export function sprays(width,centre,draw,detailed=true) {
  const geo=new THREE.BufferGeometry(),pos=[],norm=[],uv=[],indices=[],colors=[];
  const offsets=[]
  // A fifth vertex holds the twig while the four leaf tips flex. The
  // distant stand keeps simple quads with the same wind phase.
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  if(detailed)corners.push([0,0])
  draw((x,y,z,r,h,a,tilt,tone)=>{
    const base=pos.length/3;
    const c=Math.cos(a),s=Math.sin(a),rise=Math.cos(tilt),lean=Math.sin(tilt);
    for(const [u,v] of corners) {
      const dx=x+r*u*c+h*v*s*lean,dy=y+v*h*rise,dz=z+r*u*s-h*v*c*lean;
      pos.push(dx,dy,dz);
      offsets.push(dx-x,dy-y,dz-z)
      const n=new V(dx,(dy-centre)*width*3.5,dz).normalize();
      norm.push(n.x,n.y,n.z);
      const t=tone*(.44+.81*dy+.067*v);
      colors.push(t*.98,t,t*(1.09-.17*dy));
      uv.push(.5+.5*u,.5+.5*v);
    }
    if(detailed){
      for(let k=0;k<4;k++)indices.push(base+k,base+(k+1)%4,base+4)
    }else indices.push(base,base+1,base+2,base,base+2,base+3);
  });
  for (const [key,a,k] of [['position',pos,3],['normal',norm,3],['color',colors,3],['uv',uv,2]]) {
    geo.setAttribute(key,new THREE.Float32BufferAttribute(a,k));
  }
  geo.setAttribute('twigOffset',new THREE.Float32BufferAttribute(offsets,3))
  geo.setIndex(indices);
  return geo;
}
function crown(variant) {
  const [width,low,stem,leaf]=forms[variant],pine=stem===2;
  const sample=random(1739+391*variant);
  if(stem===3)return sprays(width,.61,add=>{
    // Thin curtains at the ends of the outer branches, fuller shoots
    // in the centre. Keep the space below the pollard head open.
    for(let i=0;i<25;i++){
      const angle=i*2.4,c=Math.cos(angle),s=Math.sin(angle)
      const r=.091+.18*sample(),top=.947-.98*r+.07*sample()
      for(let j=0;j<5;j++){
        const t=j/4,d=r+.062*t
        add(d*c,top-t*(.19+.65*r),d*s,.097-.042*t,.14-.023*t,
          angle+1.57+sample()-.5,.38-.69*t,.91+.22*sample())
      }
      if(i%2===0)add(.07*c,.827+.049*sample(),.07*s,.109,.133,angle,.56,.97)
    }
  })
  return sprays(width,low+.07,sprayAt=>{
    // A group of sprays follows each main branch. Smaller outlying
    // leaves describe the edge while broader inner sprays close the crown.
    const layers=pine?27:18;
    for(let i=0;i<layers;i++){
      const t=i/(layers-1),angle=i*2.4+.37*(sample()-.5);
      const spread=pine?1-t:Math.sin((.34+.66*t)*Math.PI)**.63;
      const radial=width*spread*(.73+.42*sample());
      const r=pine?.109*leaf*(1-.7*t):(.097+.043*sample())*leaf;
      const cy=low+(1-low-r)*t+(sample()-.5)*.063;
      const tone=.84+sample()*.3;
      const count=pine?4:6;
      for(let j=0;j<count;j++){
        const a=angle+j*2.4,x=Math.cos(angle)*radial,z=Math.sin(angle)*radial;
        const d=j===0?.46:1;
        const w=r*(j===0?1.5:.71+.4*sample());
        sprayAt(x*d+.42*r*Math.cos(a),cy+(sample()-.5)*r,z*d+.42*r*Math.sin(a),w,
          w*(pine?.65:.95),a+(sample()-.5)*1.13,(sample()-.5)*2.75,tone*(j===0?.78:1));
      }
    }
  });
}

const foliage=new THREE.MeshLambertMaterial({
  map:spray(),vertexColors:true,side:THREE.DoubleSide,alphaTest:.34
})
const bark=barkMaterial()
bark.defines={TREE:1}
const needles=foliage.clone()
needles.defines={TREE:1,CANOPY:1}
foliage.defines={...needles.defines,DECIDUOUS:1}
const trunks=[0x746147,0x675d4c,0x65513e,0x5a503e,0x8a826b]
const greens=[0x70803c,0x859143,0x647d37,0x729437,0x9f9d49,0x5d793c,0x537235,0x758336]
const frames=[framework(false,false),framework(true,false),framework(false,true),framework(false,false,true)]
const species=forms.map(([width,low,stem],i)=>({
  width,low,stem,wood:frames[stem],leaves:crown(i),material:stem===2?needles:foliage
}))
// Distant stands share one trunk and one crown draw per patch. Scale the
// crown by the original form so slender trees stay distinct in the skyline.
const farCrown=sprays(.25,.5,add=>{
  for(let j=0;j<24;j++){
    const a=j*2.4,t=(j+.5)/24,r=.16*Math.sin(Math.PI*t)
    add(r*Math.cos(a),.42+.49*t,r*Math.sin(a),.18,.19,a,Math.sin(a)*1.15,.96)
  }
},false)
// Broad intersecting sprays retain a crown in profile and from above.
// The distant pass uses the original colours, wind and instance transforms.
const horizonCrown=sprays(.25,.5,add=>{
  for(let j=0;j<6;j++){
    const a=j*2.4
    add(.055*Math.cos(a),.64+.05*Math.sin(a),.055*Math.sin(a),.285,.32,a,.69*Math.cos(a),.96)
  }
  add(0,.68,0,.28,.28,0,Math.PI/2,.98)
},false)
const farTrunk=new THREE.CylinderGeometry(.009,.024,.75,5,1,true).translate(0,.29,0)
// Field trees use these same assets in larger, terrain-levelled batches.
export const fieldTree={crown:farCrown,horizonCrown,trunk:farTrunk,foliage,bark}
const patches=new WeakMap()

export function tree(s,x,z,height,planting=0,conifer=false){
  const rand=random(seed(x,z)^planting)
  const variant=conifer||rand()<.09?6+Math.floor(rand()*3):Math.floor(rand()*6)
  plant(s,x,z,height,rand,species[variant])
}

// Keep formal avenues deciduous. Open-grown park trees use the two
// spreading, low-forked crowns.
export function broadleaf(s,x,z,height,spreading=false){
  const rand=random(seed(x,z))
  plant(s,x,z,height,rand,species[Math.floor(rand()*(spreading?2:6))],spreading?1.28:1)
}

export function willow(s,x,z,height){
  plant(s,x,z,height,random(seed(x,z)),species[9],1.19)
}

// Build the sprays and wood together. Lower forks reach sideways, higher
// ones rise into the light. Each fan is rooted on a real branch, leaving
// sky between neighbouring forks. Only two meshes per habit, shared by
// all plants in the stand and using the standard wind and distance passes.
function openCrown(stool){
  const {limb,finish}=timber(),sample=random(stool?287:896)
  const foot=new V(0,-.08,0),fork=new V(.013,stool?.04:.277,-.016),leader=new V(-.018,.81,.02)
  if(!stool){
    const base=new V(-.011,.064,.005)
    limb(foot,base,.047,.027,8)
    limb(base,fork,.027,.019,8)
    limb(fork,leader,.019,.004,5)
  }
  const width=stool?.49:.33,low=stool?.09:.34
  const leaves=sprays(width,stool?.36:.58,add=>{
    const n=stool?7:10
    for(let i=0;i<n;i++){
      const a=2.4*i,t=i/(n-1),r=width*(.74+.21*sample())*(1-t*t*.85)
      const start=stool?foot:fork.clone().lerp(leader,t*.81)
      const tip=new V(r*Math.cos(a),low+.15+(.67-low)*t+.061*sample(),r*Math.sin(a))
      const elbow=start.clone().lerp(tip,.53)
      elbow.x+=.056*Math.sin(a)
      elbow.y-=.057
      limb(start,elbow,stool?.023:.013,.007,4)
      for(const k of [-1,1]){
        const end=tip.clone()
        end.x+=k*.064*Math.sin(a)
        end.z-=k*.064*Math.cos(a)
        end.y+=k*.042
        limb(elbow,end,.007,.002,3)
        // The cutout starts at the wood and flares out towards the tip.
        for(let j=0;j<4;j++){
          const turn=a+j*1.67+sample(),lean=.15+(j<2?1.16:2.14)*sample()
          const h=(stool?.22:.127)*(.72+.4*sample()),w=h*(.79+.41*sample())
          const p=elbow.clone().lerp(end,.32+.21*j)
          add(p.x+h*Math.sin(turn)*Math.sin(lean),p.y+h*Math.cos(lean),
            p.z-h*Math.cos(turn)*Math.sin(lean),w,h,turn,lean,.9+.36*sample())
        }
      }
    }
  },false)
  if(!leafy){
    leafy=foliage.clone()
    leafy.map=leafSpray(false)
    leafy.defines=foliage.defines
    leafy.alphaTest=.27
  }
  return {wood:finish(),leaves,width,low,material:leafy,stool}
}

let leafy,standard,coppice
export function gardenTree(s,x,z,height,tint){
  plant(s,x,z,height,random(seed(x,z)),standard??=openCrown(false),1,tint)
}
export function shrub(s,x,z,height){
  plant(s,x,z,height,random(seed(x,z)),coppice??=openCrown(true))
}

function plant(s,x,z,height,rand,form,spread=1,tint){
  const w=height*(.85+.28*rand())*spread
  const matrix=new THREE.Matrix4().compose(new V(x,0,z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler((rand()-.5)*.14,rand()*tau,(rand()-.5)*.1,'YXZ')),
    new V(w,height,w*(.83+.32*rand())))
  plantForm(s,x,z,height,form,matrix,new THREE.Color(pick(trunks,rand)),
    new THREE.Color(tint??(form.stem===3?0x899955:form.stem===2?0x476339:pick(greens,rand))).multiplyScalar(.88+.24*rand()))
}

// Shared district-level packing. The trunk, leaves, shadow and horizon
// all inherit the same specimen frame and planted position.
export function plantForm(s,x,z,height,form,matrix,wood,leaves){
  if(!patches.has(s))patches.set(s,new Map())
  const patchesForSite=patches.get(s)
  const size=form.patchSize??180
  const i=Math.floor(x/size),j=Math.floor(z/size),key=size+':'+i+':'+j
  let patch=patchesForSite.get(key)
  if(!patch||patch.count===64){
    const lod=new THREE.LOD(),near=new THREE.Group(),far=new THREE.Group()
    lod.position.set((i+.5)*size,0,(j+.5)*size)
    near.position.copy(lod.position).negate()
    far.position.copy(near.position)
    lod.addLevel(near,0)
    lod.addLevel(far,form.farDistance??320,.08)
    s.add(lod)
    patch={near,far,meshes:new Map(),count:0}
    patchesForSite.set(key,patch)
  }
  patch.count++
  function add(group,geo,mat,tint){
    const key=geo===farCrown?mat:geo
    let mesh=patch.meshes.get(key)
    if(!mesh||mesh.count===mesh.instanceMatrix.count){
      mesh=new THREE.InstancedMesh(geo,mat,group===patch.far?64:16)
      mesh.count=0
      mesh.name=mat.defines.CANOPY?'Tree crowns':'Trunks and boughs'
      mesh.userData.plant=true
      if(form.stool)mesh.userData.maxRange=175
      if(geo===farCrown)mesh.userData.horizonShape=horizonCrown
      mesh.castShadow=mesh.receiveShadow=true
      mesh.boundingSphere=new THREE.Sphere()
      patch.meshes.set(key,mesh)
      group.add(mesh)
    }
    mesh.setMatrixAt(mesh.count,matrix)
    mesh.setColorAt(mesh.count++,tint)
    mesh.boundingSphere.union(new THREE.Sphere(new V(x,height*.5,z),height*.9+18))
  }
  const {width,low,stem}=form
  add(patch.near,form.wood,form.bark??bark,wood)
  add(patch.near,form.leaves,form.material,leaves)
  // A hedge keeps its surveyed section at distance. Its entire line,
  // including openings, has one obstacle record per unbroken span.
  if(form.distant){
    add(patch.far,form.distant.wood,form.bark??bark,wood)
    add(patch.far,form.distant.leaves,form.farMaterial,leaves)
    return
  }
  // Low undergrowth has no trunk obstacle or skyline silhouette.
  if(form.stool)return
  add(patch.far,farTrunk,bark,wood)
  const tall=(1-low)/.6
  matrix.elements[13]+=height*(1-tall)
  matrix.scale(new V(width/.26,tall,width/.26))
  add(patch.far,farCrown,form.farMaterial??(stem===2?needles:foliage),leaves)
  const diameter=height*(form.diameter??(stem===3?.117:.051))
  s.block(x,z,diameter,diameter)
}

// Keep shadow casters and each patch's LOD switch intact. In the colour
// pass draw the surviving trees together by shape, material and survey frame.
export function visiblePlants(scene){
  const records=nativeBuildings&&standRecords()
  const streams=new Map(),sources=new WeakMap(),updated=new Set(),active=[]
  const switches=[],centre=new THREE.Vector3()
  const matrix=new THREE.Matrix4(),box=new THREE.Box3(),patch=new THREE.Box3()
  function register(source){
    if(!source.userData.plant&&!source.userData.field)return
    if(source.userData.collection)dressCollection(source,current)
    else dressCanopy(source,source.userData.species)
    // The tree builder reserves 16 or 64 slots per species in a stand.
    // Trim unused space before either the shadow or colour pass uploads it.
    if(source.userData.plant&&source.count<source.instanceMatrix.count){
      for(const attr of [source.instanceMatrix,source.instanceColor]){
        attr.array=attr.array.slice(0,source.count*attr.itemSize)
        attr.count=source.count
      }
    }
    // Keep a separate destination per shape. Neighbouring patches often
    // straddle the silhouette threshold even with a stationary camera.
    const {nearShape,horizonShape}=source.userData
    const middle=destination(source,source.geometry)
    const near=nearShape&&destination(source,nearShape)
    const far=horizonShape&&destination(source,horizonShape)
    sources.set(source,{near,middle,far,shape:source.geometry})
  }
  function destination(source,geometry){
    const key=geometry.id+':'+source.material.id+':'+source.matrixWorld.elements.join(',')
    let stream=streams.get(key)
    if(!stream){
      stream={key,geometry,members:0,capacity:0,order:[],first:Infinity,end:0}
      streams.set(key,stream)
    }
    // A field shape can occur more than 100,000 times across the valley.
    // Reserve space for the local stands and retain whole draws beyond it.
    stream.capacity=Math.min(8192,stream.capacity+source.count)
    stream.members++
    return stream
  }
  function remove(source){
    const pair=sources.get(source)
    if(!pair)return
    if(pair.start!==undefined)records.release(source,pair.start)
    sources.delete(source)
    for(const stream of [pair.near,pair.middle,pair.far]){
      if(!stream||--stream.members)continue
      streams.delete(stream.key)
      stream.mesh?.removeFromParent()
      stream.mesh?.dispose()
    }
  }
  scene.traverse(register)
  function allocate(source,{geometry,capacity}){
    const mesh=new THREE.InstancedMesh(geometry,source.material,records?0:capacity)
    if(records){
      mesh.stands=records.pool
      mesh.slots=new Uint32Array(8192)
    }
    mesh.name=source.name
    mesh.userData.level=source.userData.level
    mesh.visible=false
    mesh.count=0
    mesh.matrixAutoUpdate=false
    mesh.matrix.copy(source.matrixWorld)
    mesh.updateMatrixWorld(true)
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(THREE.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
  }
  // Flights can expose over 200,000 plant instances. Store their spheres,
  // height limits and occlusion revisions in one array per stand. The
  // 4 mm margin covers single-precision rounding at the grid limits.
  const groupSize=12,stride=7,groupStride=(groupSize+1)*stride
  const sphere=new THREE.Sphere()
  let nextPlant=0
  function store(data,k,box){
    box.getBoundingSphere(sphere)
    sphere.center.toArray(data,k)
    data[k+3]=sphere.radius+.004
    data[k+4]=box.min.y-.004
    data[k+5]=box.max.y+.004
  }
  function bounds(source){
    const {geometry}=source
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    const shape=geometry.boundingBox.clone()
    // One set of per-instance clip tests survives a descent from the
    // skyline to the outermost twig and back, in either shadow or colour.
    for(const alternate of [source.userData.nearShape,source.userData.horizonShape,sources.get(source).shape]){
      if(!alternate||alternate===geometry)continue
      if(!alternate.boundingBox)alternate.computeBoundingBox()
      shape.union(alternate.boundingBox)
    }
    const {count}=source,base=nextPlant
    nextPlant+=count
    // Each group of up to twelve plants starts with its common bounds.
    const data=new Float32Array(stride*(count+Math.ceil(count/groupSize)))
    for(let first=0,k=0;first<count;first+=groupSize,k+=groupStride){
      patch.makeEmpty()
      for(let i=first;i<Math.min(first+groupSize,count);i++){
        source.getMatrixAt(i,matrix)
        matrix.premultiply(source.matrixWorld)
        box.copy(shape).applyMatrix4(matrix)
        if(!source.userData.level){
          const [low,high]=groundRange(box.getBoundingSphere(sphere))
          box.min.y+=low
          box.max.y+=high
        }
        patch.union(box)
        store(data,k+(i-first+1)*stride,box)
      }
      store(data,k,patch)
    }
    return {base,data}
  }
  function clip(data,k,view,edges,walls,eye){
    sphere.center.fromArray(data,k)
    sphere.radius=data[k+3]
    if(edges)edges=clipSphere(view,sphere,edges)
    if(edges<0||!walls)return edges
    sphere.horizon=data[k+6]
    const hidden=walls.hidden(eye,sphere,data[k+4],data[k+5])
    data[k+6]=sphere.horizon
    return hidden?-1:edges
  }
  // Only revisit stands whose LOD switch intersects the cached camera
  // movement. Let Three apply the same hysteresis as in lod.update().
  function covers(eye,zoom){
    for(const lod of switches){
      const d=eye.distanceTo(centre.setFromMatrixPosition(lod.matrixWorld))
      if(!lod.getObjectForDistance(d/zoom).visible)return false
    }
    return true
  }
  function prepare(stream,source,pair){
    // Later districts can extend a stand already on screen. Keep one
    // draw per survey frame, growing only when the visible trees need it.
    const mesh=stream.mesh??=allocate(source,stream)
    if(records)pair.start??=records.reserve(source)
    else if(mesh.count+source.count>mesh.instanceMatrix.count){
      const capacity=Math.min(stream.capacity,Math.max(mesh.count+source.count,mesh.instanceMatrix.count*2))
      mesh.dispose()
      for(const key of ['instanceMatrix','instanceColor']){
        const {array,itemSize}=mesh[key]
        const data=new Float32Array(capacity*itemSize)
        data.set(array)
        mesh[key]=new THREE.InstancedBufferAttribute(data,itemSize).setUsage(THREE.DynamicDrawUsage)
      }
    }
    return mesh
  }
  function room(stream,count){
    return count+(stream.mesh?.count??0)<=stream.capacity
  }
  function add(item,camera,view,walls,radius,eye,landScale){
    const source=item.mesh,pair=sources.get(source)
    // A bare tree needs only its wood. Avoid reserving native slots or
    // streaming a whole winter crown just to reject every fragment.
    if(source.userData.field&&(!source.material.visible||source.material.alphaTest>1)){
      source.visible=false
      return
    }
    const {near,middle,far}=pair
    const primary=source.geometry===source.userData.horizonShape?far:
      source.geometry===source.userData.nearShape?near:middle
    if(primary.capacity===1)return
    if(!room(primary,source.count)){
      // An overflowing draw stays on its source mesh. Never send every
      // section of a wide field cell through the close profile at once.
      if(primary===near)source.geometry=pair.shape
      return
    }
    // A long hedgerow can cross both boundaries in the same draw. Cull
    // on the union of all shapes, then use the planted origin shared by
    // timber and leaf meshes to select each pair's resolution together.
    let split=false,close2=0,distant2=Infinity
    if(near&&primary!==far&&source.count>1){
      const limit=eye.distanceTo(item.sphere.center)+item.sphere.radius
      const close=(source.userData.nearRange??110)/landScale,distant=750/landScale
      if(primary===near&&limit>=close){
        if(!room(middle,source.count)){
          source.geometry=pair.shape
          return
        }
        close2=close*close
        split=true
      }
      if(far&&limit>=distant&&room(far,source.count)){
        distant2=distant*distant
        split=true
      }
    }
    source.visible=false
    if(source.userData.plant){
      const group=source.parent,lod=group.parent
      if(!updated.has(lod)){
        lod.update(camera)
        updated.add(lod)
        if(radius){
          const d=eye.distanceTo(centre.setFromMatrixPosition(lod.matrixWorld))
          if(lod.getObjectForDistance((d-radius)/camera.zoom)!==lod.getObjectForDistance((d+radius)/camera.zoom))
            switches.push(lod)
        }
      }
      if(!group.visible)return
    }
    if(!split&&!item.edges&&!walls){
      const stream=primary,mesh=prepare(stream,source,pair)
      const j=mesh.count
      if(!j)active.push(stream)
      mesh.count+=source.count
      if(records){
        for(let i=0;i<source.count;i++)mesh.slots[j+i]=pair.start+i
        return
      }
      // Every source has one fixed instance count. Remember intact runs
      // so an orbit can retain a whole stand without a CPU or GPU copy.
      if(stream.order[j]===-source.id)return
      stream.order.fill(null,j+1,mesh.count)
      stream.order[j]=-source.id
      stream.first=Math.min(stream.first,j)
      stream.end=mesh.count
      mesh.instanceMatrix.array.set(source.instanceMatrix.array.subarray(0,source.count*16),j*16)
      mesh.instanceColor.array.set(source.instanceColor.array.subarray(0,source.count*3),j*3)
      return
    }
    // Reserve one set of native slots regardless of how the patch is
    // divided. The WebGL streams grow independently as tiles arrive.
    prepare(primary,source,pair)
    if(split){
      if(primary!==middle)prepare(middle,source,pair)
      if(distant2<Infinity)prepare(far,source,pair)
    }
    const {base,data}=item.plants??=bounds(source)
    for(let first=0,k=0;first<source.count;first+=groupSize,k+=groupStride){
      const edges=clip(data,k,view,item.edges,walls,eye)
      if(edges<0)continue
      const end=Math.min(first+groupSize,source.count)
      for(let i=first;i<end;i++){
        if((edges||walls)&&clip(data,k+(i-first+1)*stride,view,edges,walls,eye)<0)continue
        let stream=primary
        if(split){
          centre.fromArray(source.instanceMatrix.array,16*i+12).applyMatrix4(source.matrixWorld)
          const d=centre.distanceToSquared(eye)
          stream=d>=distant2?far:d<close2?near:middle
        }
        const mesh=stream.mesh
        const plant=base+i
        const j=mesh.count++
        if(!j)active.push(stream)
        if(records){mesh.slots[j]=pair.start+i;continue}
        if(stream.order[j]===plant)continue
        stream.order[j]=plant
        stream.first=Math.min(stream.first,j)
        stream.end=j+1
        const matrices=source.instanceMatrix.array,colors=source.instanceColor.array
        for(let k=0;k<16;k++)mesh.instanceMatrix.array[j*16+k]=matrices[i*16+k]
        for(let k=0;k<3;k++)mesh.instanceColor.array[j*3+k]=colors[i*3+k]
      }
    }
  }
  function clear(){
    updated.clear()
    switches.length=0
    for(const stream of active){
      stream.first=Infinity
      stream.end=0
      stream.mesh.visible=false
      stream.mesh.count=0
    }
    active.length=0
  }
  function finish(){
    for(const stream of active){
      const {mesh,first,end}=stream
      mesh.visible=true
      if(!end)continue
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(first*attr.itemSize,(end-first)*attr.itemSize)
        attr.needsUpdate=true
      }
      stream.first=Infinity
      stream.end=0
    }
  }
  return {add,clear,finish,covers,register,remove}
}
