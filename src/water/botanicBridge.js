import * as T from 'three'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {bridge,bridgeBearing,bridgeLength,deck,parapet} from '../survey/botanicSurvey.js'

const stone='#c3af87',pale='#dac599',shade='#a48c69',iron='#393733',both=[-1,1]
function gas(f,x,h,z){
  f.cyl(x,h+.313,z,.133,.186,.63,iron,8)
  f.cyl(x,h+1.958,z,.063,.083,2.73,iron,8)
  for(const y of [.642,.77,3.15,3.33])f.cyl(x,h+y,z,.123,.123,.08,iron,8)
  f.cyl(x,h+3.67,z,.272,.163,.631,{gas:'#f1e3ba'},4)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    f.beam(x+.163*c,h+3.34,z+.163*s,x+.283*c,h+4,z+.283*s,.031,iron)
  }
  f.cyl(x,h+4.106,z,.052,.348,.234,iron,4)
  f.ball(x,h+4.297,z,.072,.091,.072,iron)
}
// Eleven openings. The side arch spans are inferred from the two channel
// widths. The single central flood arch carries the widened refuge over land.
function structure(f,base){
  const arches=[[4.4,2.04],[11.12,3.04],[20.33,3.735],[29.57,3.04],[36.27,2.04]]
  const openings=[...arches,[66.66,5.864],...arches.map(([x,r])=>[bridgeLength-x,r]).reverse()]
  const pos=[],colors=[],color=new T.Color()
  function quad(col,...points){
    color.set(col)
    for(const j of [0,1,2,0,2,3]){
      pos.push(...points[j])
      colors.push(color.r,color.g,color.b)
    }
  }
  function fill(a,b){
    const h=deck((a+b)/2)-base-.214
    f.box((a+b)/2,h/2-3,0,b-a,h+6,14.19,stone)
    if(b-a>1.56)for(const d of both){
      const x=(a+b)/2
      f.box(x,h/2-3,d*7.09,.996,h+6,.29,shade)
      f.cyl(x,-4.317,d*7.22,.713,.769,3.47,shade,8)
      f.cyl(x,-2.272,d*7.22,.058,.786,.651,stone,8)
    }
  }
  let previous=0
  for(const [x,r] of openings){
    fill(previous,x-r)
    previous=x+r
    const rise=Math.min(r,3.42),spring=-8.294-base
    const face=parapet(x)-.13
    if(r>5){
      // Flared shoulders carry the two refuges to the island arch.
      for(const d of both)for(const k of both){
        const a=x+d*r,b=d<0?59.39:73.89,e=d<0?55.55:77.73
        const z=k*face,v=k*7.089
        const A=[a,deck(a)-base-.176,z],B=[b,deck(b)-base-.176,z],E=[e,deck(e)-base-.176,v]
        quad(stone,[a,-6,z],[b,-6,z],B,A)
        quad(stone,[b,-6,z],[e,-6,v],E,B)
        quad(stone,A,B,E,[a,A[1],v])
        quad(stone,[a,-6,v],[a,-6,z],A,[a,A[1],v])
      }
    }
    const edge=(i,z)=>{
      const a=Math.PI*i/24,u=x-r*Math.cos(a)
      return [u,spring+rise*Math.sin(a),z]
    }
    for(let j=0;j<24;j++){
      const [u,h]=edge(j,0),[v,k]=edge(j+1,0)
      quad('#766653',edge(j,-face),edge(j,face),edge(j+1,face),edge(j+1,-face))
      for(const d of both){
        const z=d*face
        quad(stone,edge(j,z),[u,deck(u)-base-.176,z],[v,deck(v)-base-.176,z],edge(j+1,z))
        f.beam(u,h+.088,z,v,k+.088,z,.296,j%2?stone:pale)
      }
    }
  }
  fill(previous,bridgeLength)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}
function carriageway(f,datum){
  const height=x=>deck(x)-datum
  for(let i=0;i<40;i++){
    const w=bridgeLength/40,x=w*(i+.5),h=height(x),roll=Math.atan2(height(x+w/2)-height(x-w/2),w)
    f.box(x,h-.186,0,w+.008,.372,14.64,'#99866d',0,roll)
    for(const d of both){
      f.box(x,h+.014,d*.61,w+.017,.028,.104,'#443b33',0,roll)
      f.box(x,h+.031,d*.63,w+.017,.009,.037,'#aaa9a1',0,roll)
      f.box(x,h+.044,d*5.04,w,.172,.207,pale,0,roll)
    }
  }
  for(const d of both){
    // Follow the two chamfered bays instead of stretching a straight run.
    const joints=[0,8.83,17.113,26.136,35.433,45.612,55.55,59.39,66.64,73.89,77.73,87.597,97.1,106.9,116.21,125.36,bridgeLength]
    for(let i=1;i<joints.length;i++){
      const a=joints[i-1],b=joints[i]
      const z=d*parapet(a),Z=d*parapet(b)
      const w=Math.hypot(b-a,Z-z),yaw=Math.atan2(z-Z,b-a)
      const q=placed(f,(a+b)/2,(z+Z)/2,yaw,0)
      const h=height((a+b)/2),slope=Math.atan2(height(b)-height(a),w)
      for(const [y,thick,deep,col] of [[-.249,.313,.763,shade],[-.1,.132,.882,pale],[.231,.298,.565,stone],[.984,.169,.534,pale]])
        q.box(0,h+y,0,w+.038,thick,deep,col,0,slope)
      q.obstacle(0,0,w,.585,0)
      const n=Math.round(w/.388)
      for(let j=1;j<n;j++){
        const x=w*(j/n-.5),y=height(a+(b-a)*j/n)
        q.cyl(x,y+.532,0,.065,.13,.309,stone,7)
        q.cyl(x,y+.796,0,.12,.063,.264,pale,7)
      }
      f.box(a,height(a)+.562,z,.684,1.087,.664,stone)
      f.box(a,height(a)+1.117,z,.753,.162,.762,pale)
      const flags=Math.ceil((b-a)/.997),len=(b-a)/flags
      for(let j=0;j<flags;j++){
        const x=a+len*(j+.5),depth=parapet(x)-4.94
        f.box(x,height(x)+.011,d*(5.113+depth/2),len-.01,.226,depth,['#bbaa90','#c3b499','#bbaa8e'][(i+j)%3],0,slope)
      }
    }
    f.box(bridgeLength,height(bridgeLength)+.553,d*7.24,.677,1.088,.674,stone)
    f.box(bridgeLength,height(bridgeLength)+1.117,d*7.24,.747,.162,.763,pale)
    for(const x of [5.8,41.2,92.1,129.2])gas(f,x,height(x)+.121,d*5.328)
  }
}
function boatHouse(){
  // Small roof against the wall on the OS, with a timber landing and
  // representative open skiffs. The present hire kiosks postdate the scene.
  const f=site(0,0,1110.92,366.84,.662)
  f.box(0,.412,0,7.692,4.156,3.03,'#806348')
  f.block(0,0,7.692,3.03)
  f.gable(0,2.486,0,7.692,1.229,3.03,'#73543b')
  for(const d of both){
    f.box(0,3.11,d*.844,8.02,.127,2.142,'#555452',0,0,d*.684)
    f.box(d*2.03,1.175,-1.542,2.843,2.45,.11,'#3b3024')
    for(let i=0;i<13;i++)f.box(d*(.716+i*.214),1.12,-1.609,.189,2.319,.047,'#80634b')
  }
  const dock=site(0,0,1120.69,369.76,.494)
  const water=-9.14-dock.height
  for(let i=0;i<48;i++)dock.box(0,water+.476,i*.253-6,2.378,.123,.239,'#937753')
  for(const d of both)for(const v of [-6,-2,2,6])dock.cyl(1.14*d,water+.089,v,.09,.102,1.784,'#514232',7)
  for(const z of [-3.38,3.74]){
    const q=placed(dock,2.16,z,0,water)
    for(let i=0;i<20;i++){
      const v=(i-9.5)*.278,w=.716*(1-(v/2.872)**2)
      q.box(0,.044,v,w*2,.107,.282,'#86552c')
      for(const d of both)q.box(d*w,.172,v,.061,.29,.308,'#633c21',-d*v*.168)
    }
    for(const v of [-1.35,-.13,1.22])q.box(0,.268,v,1.27-.16*v*v,.068,.244,'#be9153')
  }
}
export function magdalenBridge(){
  const f=site(0,0,...bridge(0,0),bridgeBearing)
  structure(f,f.height)
  carriageway(f,f.height)
  boatHouse()
}
