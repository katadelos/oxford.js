import * as THREE from 'three'
import {random} from './random.js'

const V=THREE.Vector3,tau=2*Math.PI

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

export const bark=barkMaterial()
bark.defines={TREE:1}

export function canopyMaterial(map,deciduous,alphaTest){
  const material=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide,alphaTest})
  material.defines={TREE:1,CANOPY:1,LANDSCAPE_V2:1,DECIDUOUS:Number(deciduous)}
  return material
}
