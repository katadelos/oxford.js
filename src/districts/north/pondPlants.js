import * as T from 'three'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// Ducklington. The plants are an interpretation of the pond margins,
// leaving open the village watering place and the school sightline.
// One blade mesh for the whole pool, with no per-frame updates.
export function pondPlants(f,edge,a,b,y){
  let seed=1897
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const points=[],colours=[],tau=2*Math.PI
  function tri(p,q,r,c){
    points.push(...p,...q,...r)
    for(let i=0;i<3;i++)colours.push(c.r,c.g,c.b)
  }
  const greens=['#46582d','#758135','#abb048','#798c45','#b9a65d'].map(s=>new T.Color(s))
  const lily=['#475f30','#71823d','#556e36'].map(s=>new T.Color(s))
  const shadow=new T.Color('#33452a')
  function blade(x,z,h,angle,splay,w,c){
    const u=Math.cos(angle),v=Math.sin(angle)
    const at=(t,d)=>[x+u*splay*t*t-v*d,y-.064+h*t*(1.38-.38*t),z+v*splay*t*t+u*d]
    const l=at(0,-w),r=at(0,w),L=at(.57,-w*.73),R=at(.57,w*.73)
    tri(l,r,R,shadow)
    tri(l,R,L,c)
    tri(L,R,at(1,0),c)
  }
  // Clockwise shoreline in survey coordinates. Keep the taller
  // groups in the north-west shallows and on the eastern bank.
  const beds=[.29,.17,.26,0,.13,.22,.48,.62,.67,.29,0,0,0,.24]
  // Follow one continuous lip around the corners. The outer edge runs
  // into the terrain, with a low shelf of exposed earth at the watering place.
  const mud=new T.Color('#88775a'),silt=new T.Color('#665e47'),grass=new T.Color('#868751')
  const margin=[]
  for(let i=0;i<edge.length;i++){
    const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length]
    const count=Math.ceil(Math.hypot(u-x,v-z)/.59)
    for(let j=0;j<count;j++)margin.push([x+(u-x)*j/count,z+(v-z)*j/count,beds[i]])
  }
  const bank=margin.map(([x,z,density],i)=>{
    const [u,v]=margin[(i+1)%margin.length],[U,V]=margin[(i+margin.length-1)%margin.length]
    const length=Math.hypot(u-U,v-V),dx=(v-V)/length,dz=(U-u)/length
    const lip=.014+density*(.049+rand()*.077),reach=.84+rand()*.52
    const at=(t,h)=>[x-a+dx*t,h,z-b+dz*t]
    const ground=heightAt(...world(x+dx*reach,z+dz*reach))-f.height
    return [at(-.18,y-.053),at(.016,y+lip*.42),at(.24+rand()*.16,y+lip),
      at(reach*.76,ground+.026),at(reach,ground-.09)]
  })
  for(let i=0;i<bank.length;i++){
    const p=bank[i],q=bank[(i+1)%bank.length]
    for(const [j,c] of [silt,mud,margin[i][2]<.15?mud:grass,grass].entries()){
      tri(p[j],q[j],p[j+1],c)
      tri(q[j],q[j+1],p[j+1],c)
    }
  }
  for(let i=0;i<edge.length;i++){
    const [A,B]=edge[i],[X,Z]=edge[(i+1)%edge.length]
    const length=Math.hypot(X-A,Z-B),u=(X-A)/length,v=(Z-B)/length
    for(let j=.27;j<length-.2;j+=.17+rand()*.15){
      const density=beds[i]*(.62+.31*Math.sin(j*1.16+i)+.16*Math.cos(j*2.5))
      if(density<.16||rand()<.09)continue
      const d=.17+rand()*density,x=A-a+u*j-v*d,z=B-b+v*j+u*d
      const h=(.35+.74*rand())*(.71+.55*density)
      for(let k=0;k<9;k++){
        blade(x,z,h*(.46+.59*rand()),k*2.4+j,.09+rand()*.48,.014+rand()*.024,greens[Math.floor(rand()*5)])
      }
      if(h>.77&&rand()<.58){
        const H=h+.29
        f.beam(x,y-.08,z,x+.055,y+H,z+.048,.026,'#797335')
        f.cyl(x+.055,y+H-.12,z+.048,.028,.036,.227,'#623920',7)
      }else if(h>.51&&rand()<.17){
        f.beam(x,y,z,x,y+h,z,.026,'#617a2e')
        for(let k=0;k<3;k++){
          const t=tau*k/3
          f.ball(x+.046*Math.cos(t),y+h,z+.046*Math.sin(t),.051,.041,.045,'#edc32c')
        }
        f.ball(x,y+h+.046,z,.036,.062,.033,'#ffe573')
      }
    }
  }
  for(const [x,z,n] of [[-10,-9,25],[-10,-4,15],[12,-8,27],[10,5,18],[6,12,21],[-5,6,11]]){
    for(let i=0;i<n;i++){
      const t=i*2.4,r=Math.sqrt(i)*.41,c=lily[i%3],s=.089+rand()*.105
      const p=[x+Math.cos(t)*r,y+.022+.014*rand(),z+Math.sin(t)*r*.68]
      const tip=j=>[p[0]+s*Math.cos(j*.49+t),p[1]+.008,p[2]+s*Math.sin(j*.49+t)]
      for(let j=0;j<12;j++)tri(p,tip(j),tip(j+1),c)
      if(i%11===3){
        for(let k=0;k<6;k++)f.ball(p[0]+.038*Math.cos(k*tau/6),p[1]+.033,p[2]+.038*Math.sin(k*tau/6),.035,.036,.035,'#eee6cd')
        f.ball(p[0],p[1]+.054,p[2],.027,.024,.027,'#d89d26')
      }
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
