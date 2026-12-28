import * as T from 'three'
import {wetRoot} from '../../landscape/sedges.js'

// Ducklington. The plants are an interpretation of the pond margins,
// leaving open the village watering place and the school sightline.
// One blade mesh for the whole pool, with no per-frame updates.
export function pondPlants(f,edge,a,b,y){
  let seed=1897
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const points=[],colours=[],tau=2*Math.PI
  function tri(p,q,r,c,d=c,e=c){
    points.push(...p,...q,...r)
    colours.push(c.r,c.g,c.b,d.r,d.g,d.b,e.r,e.g,e.b)
  }
  const greens=['#46582d','#758135','#abb048','#798c45','#b9a65d'].map(s=>new T.Color(s))
  const lily=['#475f30','#71823d','#556e36'].map(s=>new T.Color(s))
  const shadow=new T.Color('#33452a'),rust=new T.Color('#623920')
  const flag=new T.Color('#e7b92f'),cream=new T.Color('#eee6cd')
  function blade(x,z,root,h,angle,splay,w,c){
    const u=Math.cos(angle),v=Math.sin(angle)
    const bend=c===greens[4]?1.37:.31+.59*splay
    const at=(t,d)=>[x+u*splay*t*t-v*d,root+h*t*(1.47-bend*t),z+v*splay*t*t+u*d]
    const l=at(0,-w),r=at(0,w),p=at(.38,-w*.87),q=at(.38,w*.87)
    const L=at(.73,-w*.57),R=at(.73,w*.57)
    tri(l,r,q,shadow,shadow,c)
    tri(l,q,p,shadow,c,c)
    tri(p,q,R,c)
    tri(p,R,L,c)
    tri(L,R,at(1,0),c)
  }
  // Keep the stem, head and petals in the same draw as their leaves.
  // Individually the small parts disappear on touch.
  function stalk(x,z,base,h,angle,head){
    const reach=head?.085:.041,u=Math.cos(angle),v=Math.sin(angle)
    const at=(t,j,r)=>[x+u*reach*t+r*Math.cos(tau*j/6),base+h*t,z+v*reach*t+r*Math.sin(tau*j/6)]
    function ring(low,high,r,R,c,n){
      for(let j=0;j<6;j+=n){
        const p=at(low,j,r),q=at(low,j+n,r),s=at(high,j,R),t=at(high,j+n,R)
        tri(p,q,t,c)
        tri(p,t,s,c)
      }
    }
    ring(0,1,.009,.005,greens[1],2)
    if(head){
      ring(1-.22/h,1-.04/h,.023,.021,rust,1)
      ring(1-.04/h,1-.02/h,.021,.005,rust,1)
    }
    return at(1,0,0)
  }
  function bloom([x,y,z],tone,n){
    const at=(j,r,h)=>[x+r*Math.cos(tau*j/n),y+h,z+r*Math.sin(tau*j/n)]
    for(let k=0;k<n;k++){
      const p=at(k-.18,.04,.028),q=at(k+.18,.04,.028)
      tri([x,y,z],p,q,flag,tone,tone)
      tri(p,q,at(k,.07,n===3?-.014:.04),tone)
      tri([x,y,z],at(k,.028,.048),at(k+.31,.024,.039),flag,tone,tone)
    }
  }
  // Clockwise shoreline in survey coordinates. Keep the taller
  // groups in the north-west shallows and on the eastern bank.
  const beds=[.29,.17,.26,0,.13,.22,.48,.62,.67,.29,0,0,0,.24]
  for(let i=0;i<edge.length;i++){
    const [A,B]=edge[i],[X,Z]=edge[(i+1)%edge.length]
    const length=Math.hypot(X-A,Z-B),u=(X-A)/length,v=(Z-B)/length
    for(let j=.27;j<length-.2;j+=.17+rand()*.15){
      const density=beds[i]*(.62+.31*Math.sin(j*1.16+i)+.16*Math.cos(j*2.5))
      if(density<.16||rand()<.09)continue
      const d=rand()*(.33+.57*density)-.14,x=A-a+u*j-v*d,z=B-b+v*j+u*d
      const bank=wetRoot(x+a,z+b)
      if(!bank||bank.firm)continue
      const root=bank.height-f.datum-.089
      const h=(.35+.74*rand())*(.71+.55*density)
      for(let k=0;k<12;k++){
        blade(x,z,root,h*(.46+.59*rand()),k*2.4+j,.09+rand()*.48,.008+rand()*.015,greens[Math.floor(rand()*5)])
      }
      if(h>.77&&rand()<.58){
        stalk(x,z,root,h+.29,j,true)
      }else if(h>.51&&rand()<.17){
        bloom(stalk(x,z,root,h,j,false),flag,3)
      }
    }
  }
  for(const [x,z,n] of [[-10,-9,25],[-10,-4,15],[12,-8,27],[10,5,18],[6,12,21],[-5,6,11]]){
    for(let i=0;i<n;i++){
      const t=i*2.4+rand()*.56,r=Math.sqrt(i)*(.33+rand()*.16),c=lily[i%3],s=.082+rand()*.079
      const p=[x+Math.cos(t)*r,y+.016+.009*rand(),z+Math.sin(t)*r*.68]
      const tip=j=>[p[0]+s*Math.cos(j*.49+t),p[1]+.009+.006*Math.cos(j*1.3),p[2]+s*Math.sin(j*.49+t)]
      for(let j=0;j<12;j++)tri(p,tip(j),tip(j+1),shadow,c,c)
      if(i%11===3)bloom(p,cream,6)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.computeVertexNormals()
  const plants=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  plants.receiveShadow=true
  f.add(plants)
}
