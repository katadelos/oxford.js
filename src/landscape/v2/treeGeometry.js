import * as THREE from 'three'

const V=THREE.Vector3,tau=2*Math.PI

// Draw the forks in tree-height units. A complete trunk, roots and
// branches use a single instance and turn with the crown. The high forks
// in a stand leave daylight below mature crowns on the edge of a wood.
export function timber(metres=false){
  const g=new THREE.BufferGeometry(),p=[],n=[],indices=[],uv=[];
  function limb(a,b,r,t,count){
    const axis=b.clone().sub(a),length=axis.length();
    const wraps=metres?Math.max(1,Math.round(tau*r)):1
    axis.normalize();
    const cross=(Math.abs(axis.z)>.99?new V(1,0,0):new V(0,0,1)).cross(axis).normalize(),side=new V().crossVectors(axis,cross);
    for(let i=0;i<=count;i++){
      const angle=i*tau/count,v=cross.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side,Math.sin(angle));
      const j=p.length/3;
      const normal=v.clone().addScaledVector(axis,(r-t)/Math.max(length,.0001)).normalize()
      for(const [centre,radius] of [[a,r],[b,t]]){
        p.push(centre.x+radius*v.x,centre.y+radius*v.y,centre.z+radius*v.z);
        n.push(normal.x,normal.y,normal.z);
      }
      uv.push(wraps*i/count,0,wraps*i/count,metres?length:length/(r*tau));
      if(i)indices.push(j-2,j,j-1,j,j+1,j-1);
    }
  }
  // Share each ring between both spans at a bend. Parallel transport
  // keeps a vertical leader from twisting its bark through a fork.
  function sweep(path,radii,count){
    let across=new V(.31,.13,.94),distance=0
    // In the field the sweep is in specimen metres, before the whole
    // stand is normalised. Measure past the flare for the girth of a bole.
    const girth=tau*radii[path[0].y<0?1:0]
    const wraps=metres?Math.max(1,Math.round(girth)):1
    for(let i=0;i<path.length;i++){
      const centre=path[i],radius=radii[i]
      const lo=Math.max(0,i-1),hi=Math.min(i+1,path.length-1)
      const dir=path[hi].clone().sub(path[lo])
      const taper=(radii[lo]-radii[hi])/Math.max(.0001,dir.length())
      dir.normalize()
      const side=new V().crossVectors(dir,across).normalize()
      across.crossVectors(side,dir)
      if(i)distance+=centre.distanceTo(path[i-1])
      for(let j=0;j<=count;j++){
        const a=tau*j/count,v=across.clone().multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a))
        const k=p.length/3
        p.push(centre.x+radius*v.x,centre.y+radius*v.y,centre.z+radius*v.z)
        v.addScaledVector(dir,taper).normalize()
        n.push(v.x,v.y,v.z)
        uv.push(wraps*j/count,metres?distance:distance/(radii[0]*tau))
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

export function sprays(width,centre,draw,detailed=true,pairs){
  // Each recorded crown fork has one leader and one lateral. Their
  // corners fix the size of all six columns before growing the sprays.
  const crown=pairs!==undefined,folded=detailed||crown
  const count=crown?pairs*(detailed?14:8):0
  const column=size=>crown?new Float32Array(size*count):[]
  const pos=column(3),norm=column(3),offsets=column(3),colors=column(3),uv=column(2)
  const indices=crown?new (count>65535?Uint32Array:Uint16Array)(pairs*(detailed?36:12)):[]
  const geo=new THREE.BufferGeometry(),n=new V()
  let p=0,q=0,k=0
  // Fold each side back to the growing point. From below the near
  // crown the midrib remains visible edge-on between two curls.
  const short=[-1,-1,1,-1,1,1,-1,1]
  if(detailed)short.push(0,0)
  const leader=[-1,-1,0,-1,1,-1,1,0,1,1,0,1,-1,1,-1,0,0,0]
  draw((x,y,z,r,h,a,tilt,tone,joint,tile,lateral)=>{
    const corners=detailed&&crown&&!lateral?leader:short
    // Garden stools and crown forks grow from the lower edge of their
    // image. Thorn sections grow out in both directions from a leader.
    const base=p/3
    const ox=joint?.x??x,oy=joint?.y??y,oz=joint?.z??z
    const c=Math.cos(a),s=Math.sin(a),rise=Math.cos(tilt),lean=Math.sin(tilt);
    // Curl the blade ends about the twig and let opposite tips twist
    // out of its plane. A cluster seen along its edge retains some width.
    const bend=folded?Math.min(r,h)*(.17+.067*Math.sin(a*4+tilt)):0
    // A four-corner crown spray hinges about its shared diagonal. Its
    // midpoint must stay on the twig, even when the other two tips curl.
    const turn=crown?Math.sin(3*a+tilt):0
    const light=crown?.5+.5*Math.sin(11*x+9*z+17*y):.5
    for(let i=0;i<corners.length;i+=2){
      const u=corners[i],v=corners[i+1]
      const depth=bend*(crown?(.61+.4*turn)*u*v+(lateral?0:.52*u*u)+.83*(1-v*v):
        u*v+.64*u*u-.4*v*v-(joint?.24:0))
      const dx=x+r*u*c+h*v*s*lean-depth*s*rise,dy=y+v*h*rise+depth*lean,
        dz=z+r*u*s-h*v*c*lean+depth*c*rise
      pos[p]=dx;pos[p+1]=dy;pos[p+2]=dz
      offsets[p]=dx-ox;offsets[p+1]=dy-oy;offsets[p+2]=dz-oz
      n.set(dx,(dy-centre)*width*3.5,dz).normalize()
      if(folded){
        // Let each fork catch a different strip of sunlight. Keep the
        // underlying crown normal through edge-on and underside views.
        const lip=.29*turn
        n.x+=.23*u*c+.12*v*s*lean-lip*s*rise
        n.y+=.12*v*rise+lip*lean
        n.z+=.23*u*s-.12*v*c*lean+lip*c*rise
        n.normalize()
      }
      norm[p]=n.x;norm[p+1]=n.y;norm[p+2]=n.z
      const rimLight=crown?Math.min(1,Math.sqrt(dx*dx+dz*dz)/width):1
      const t=tone*(.44+.81*dy+.067*v+.15*(light-.5))*(.83+.21*rimLight)
      colors[p++]=t*(.98+.17*(light-.5))
      colors[p++]=t
      colors[p++]=t*(1.09-.17*dy-.21*(light-.5))
      uv[q++]=crown?(tile%2+.5+.49*u)*.5:.5+.5*u
      uv[q++]=crown?(1-(tile>>1)+.5+.49*v)*.5:.5+.5*v
    }
    if(detailed){
      const rim=corners.length/2-1
      for(let i=0;i<rim;i++){
        indices[k++]=base+i
        indices[k++]=base+(i+1)%rim
        indices[k++]=base+rim
      }
    }else{
      indices[k++]=base;indices[k++]=base+1;indices[k++]=base+2
      indices[k++]=base;indices[k++]=base+2;indices[k++]=base+3
    }
  })
  const Attribute=crown?THREE.BufferAttribute:THREE.Float32BufferAttribute
  for(const [name,data,size] of [['position',pos,3],['normal',norm,3],['color',colors,3],['uv',uv,2],['twigOffset',offsets,3]])
    geo.setAttribute(name,new Attribute(data,size))
  geo.setIndex(crown?new THREE.BufferAttribute(indices,1):indices)
  return geo
}
