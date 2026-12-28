import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {habits} from '../../landscape/v2/stand.js'
import {nearestBank} from '../../water/valley.js'

function planting([species,a,b,height]){
  return {species,a,b,height,seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0}
}
export function coggesStand(g,trees){
  plantStand(g,trees.map(planting))
}

// Small plantations away from the bank walks use the county batches.
// Keep their surveyed trunk obstacles in the local district frame.
export function fieldStand(g,trees){
  const records=trees.map(planting)
  for(const t of records){
    const form=habits[t.species],diameter=t.height*form.diameter
    t.width=2*t.height*form.width
    if(t.species!=='hazel'&&t.species!=='blackthorn')g.block(t.a,t.b,diameter,diameter,false)
  }
  fieldTrees(g,records,[],{worldSpace:false})
}

// Taunt, POX0116189 (1900), Windrush near Cogges. A low creeping margin,
// much longer grass clear of the water and exposed feet at the pollards.
// The species and distribution of the smaller plants are interpretations.
// The ground plan supplies the sward. These are small groups that emerge
// above it, with the same root datum on both sides of a bank.
const plants={
  rush:   [0x546136,0x959450,0x795635],
  sedge:  [0x486238,0x809244,0x99a047],
  brome:  [0x6c7738,0xa6a253,0xc4ae69],
  meadow: [0x598043,0x9eaa55,0xe5d5a4],
  corn:   [0x798244,0xb0ae61,0xc7af55],
  leaf:   [0x425e35,0x638452,0x91a679]
}
for(const key in plants)plants[key]=plants[key].map(value=>new T.Color(value))
const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const earth=new T.Color(0x795939),straw=new T.Color(0xb7a261)

// One opaque, indexed draw per patch. A rosette, seed head or bent reed
// is never a scene object. The underside of the outer leaves sits in shadow.
export function fieldFlora(){
  const parts=new Map(),rand=random(191306)
  function group(a,b){
    const key=Math.floor(a/88)+Math.floor(b/88)*512
    if(!parts.has(key))parts.set(key,{p:[],c:[],index:[]})
    return parts.get(key)
  }
  // Loose feed on hard clay. Cut stems settle in small armfuls with a
  // dense centre and a few longer straws escaping along the ground.
  function fodder(a,b,w,d){
    const {p,c,index}=group(a,b)
    for(let j=0;j<11;j++){
      const dir=rand()*6.28,x0=(rand()-.5)*w,z0=(rand()-.5)*d
      for(let i=0;i<37;i++){
        const x=x0+.28*(rand()-.5),z=z0+.29*(rand()-.5)
        const t=dir+.93*(rand()-.5),u=Math.cos(t),v=Math.sin(t)
        const bend=.047*(rand()-.5),length=.069+.104*rand()
        const h=(.013+.044*rand())*Math.max(.13,1-(x*x+z*z)*5.8)
        const width=.0016+.0024*rand(),tone=.6+.65*rand()
        const k=p.length/3
        for(const q of [-1,0,1]){
          const h0=h*(1-.72*q*q),side=bend*q*q
          const X=a+x+q*u*length-side*v,Z=b+z+q*v*length+side*u
          const y=heightAt(...world(X,Z))+.002+h0
          for(const sign of [-1,1]){
            const breadth=width*sign*(1-.64*q*q),light=tone*(.7+5*h0+.11*sign)
            p.push(X-v*breadth,y+breadth*.53,Z+u*breadth)
            c.push(straw.r*light,straw.g*light,straw.b*light)
          }
        }
        index.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4,k+3,k+5,k+4)
      }
    }
  }
  function shoot(a,b,kind,scale){
    if(kind==='corn'&&current.grain<.19)return
    const rosette=kind==='leaf',wet=kind==='sedge'||kind==='rush'
    if(wet&&nearestBank(a,b,true)?.distance<.52)return
    const {p,c,index}=group(a,b),base=heightAt(...world(a,b))
    const [root,leaf,head]=plants[kind],turn=rand()*6.28,light=.82+.36*rand()
    const h=scale*(kind==='corn'?current.grain:current.growth)
    function vertex(x,y,z,tone,k){
      p.push(a+x,base+y,b+z)
      c.push(tone.r*k*light,tone.g*k*light,tone.b*k*light)
    }
    // The folded blade forms a shallow V across the midrib. Central
    // garden leaves cup upwards whereas the first ones droop at the lip.
    const blades=rosette?7:wet?5:kind==='corn'?1:3
    for(let i=0;i<blades;i++){
      const theta=turn+i*2.4,x=Math.cos(theta),z=Math.sin(theta)
      const rise=h*(.7+.42*rand()),length=rosette?h*(1.03-.135*i):h*(wet?.18:.34)*(.4+rand())
      const w=h*(rosette?.35-.032*i:kind==='sedge'?.074:.031)
      const k=p.length/3,y=rosette?rise*(.38+.09*i):rise*.56
      vertex(0,-.046,0,root,.59)
      vertex(x*length*.51-w*z,y,z*length*.51+w*x,leaf,.81)
      vertex(x*length*.51+w*z,y,z*length*.51-w*x,leaf,.99)
      vertex(x*length*.58,y-h*.088,z*length*.58,leaf,.79)
      vertex(x*length,rosette?rise*(.17+.127*i):rise,z*length,rosette?head:leaf,1.08)
      index.push(k,k+1,k+3,k,k+3,k+2,k+1,k+4,k+3,k+3,k+4,k+2)
    }
    if(rosette||kind==='sedge')return
    // Brown rush heads sit to one side of an upright stem, the dry
    // panicles lean away from their root and stand above the blades.
    const lean=wet?.034:.19,reach=h*lean,w=h*.029,k=p.length/3
    const x=Math.cos(turn),z=Math.sin(turn)
    vertex(-w*z,-.04,w*x,root,.7)
    vertex(w*z,-.04,-w*x,root,.78)
    vertex(x*reach,1.08*h,z*reach,leaf,1)
    index.push(k,k+1,k+2)
    const spread=kind==='meadow'?.027+.056*current.bloom:.044
    vertex(x*reach-z*h*spread,h*1.18,z*reach+x*h*spread,head,.85)
    vertex(x*reach+z*h*spread,h*1.18,z*reach-x*h*spread,head,.94)
    vertex(x*reach*1.46,h*(wet?1.23:1.41),z*reach*1.46,head,1.13)
    index.push(k+2,k+3,k+4,k+3,k+5,k+4)
  }
  // Low runners in the gap between the rushes and the grazed turf.
  // Root each node separately on the crossfall. The two lobes of a
  // leaf meet at the petiole and curl away from the sunken midrib.
  // Winter leaves collapse onto the ground against the old stem.
  function runners([a,b],[u,v],shade){
    const d=Math.hypot(u-a,v-b),cosa=(u-a)/d,sina=(v-b)/d
    const {growth}=current
    for(let s=.24;s<d-1;s+=.86+rand()*1.63){
      const drift=rand()-.5
      for(let m=0;m<6;m++){
        const t=s+.18*m,w=drift+.14*Math.sin(m*1.2+s)
        const x=a+cosa*t-sina*w,z=b+sina*t+cosa*w
        if(nearestBank(x,z,true)?.distance<.59)continue
        const floor=heightAt(...world(x,z)),{p,c,index}=group(x,z)
        const turn=6.28*rand(),scale=.72+.49*rand()
        for(let i=0;i<5;i++){
          const angle=turn+i*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
          const dry=rand()>.82*growth
          const h=(dry?.046:.11+.18*growth)*scale*(.56+.63*rand())
          const reach=scale*(.084+.139*rand()),r=scale*(dry?.039:.072)
          const k=p.length/3,tone=dry?earth:plants.leaf[i%2],light=(shade?.68:1)*(.88+.29*rand())
          function point(l,q,y,value){
            p.push(x+l*dx-q*dz,floor+y,z+l*dz+q*dx)
            c.push(tone.r*value*light,tone.g*value*light,tone.b*value*light)
          }
          point(0,-.006,-.038,.51)
          point(0,.006,-.038,.51)
          point(reach,0,h,.78)
          point(reach-r*.29,r*.69,h+r*.31,.99)
          point(reach+r*.82,r,h+r*.42,1.18)
          point(reach+r*1.83,0,h-r*.29,1.23)
          point(reach+r*.82,-r,h+r*.32,1.02)
          point(reach-r*.29,-r*.69,h+r*.3,.9)
          index.push(k,k+1,k+2,k+2,k+3,k+4,k+2,k+4,k+5,k+2,k+5,k+6,k+2,k+6,k+7)
        }
      }
    }
  }
  function margin(points,kind,height,step,width){
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[u,v]=points[j],d=Math.hypot(u-a,v-b)
      if(kind==='corn'){
        // The edge of a stand shows ears above the blades. Carry the
        // broken outer drills past the bare patches along the path.
        for(let r=-1;r<=1;r++){
          for(let i=.12+rand()*.16;i<d;i+=.17+.13*rand()){
            const uneven=Math.sin(i/step+2*j)+Math.sin(i*.81+r)
            if(uneven+rand()<-.8)continue
            const t=i/d,q=(r*.33+.11*(rand()-.5))*width/d
            shoot(a+(u-a)*t-(v-b)*q,b+(v-b)*t+(u-a)*q,kind,height*(.79+.07*uneven+.22*rand()))
          }
        }
        continue
      }
      // Colonies interrupt the grass at intervals. Keep quiet stretches
      // between the rushes and taper each colony to a few smaller tufts.
      for(let i=.6+rand()*step;i<d-.45;i+=step*(.54+rand())){
        const n=4+Math.floor(rand()*6),r=.72+.44*rand()
        for(let m=0;m<n;m++){
          const t=(i+(rand()-.5)*1.2)/d,q=width*(rand()-.5)/d
          shoot(a+(u-a)*t-(v-b)*q,b+(v-b)*t+(u-a)*q,kind,height*r*(.66+.4*rand()))
        }
      }
    }
  }
  // Turned earth and loose hay follow the same sloping surface. End
  // each rake short of the cross walk, tapering down to a few wisps.
  function ridge([a,b],[u,v],width,rise,hay=false){
    const dx=u-a,dz=v-b,d=Math.hypot(dx,dz),tone=hay?straw:earth
    const n=Math.ceil(d/(hay?.93:1.65)),{p,c,index}=group((a+u)/2,(b+v)/2)
    const stations=hay?[[-.5,-.09,.71],[-.21,.82,.94],[.03,1,1.13],[.5,-.09,.88]]:
      [[-.5,-.15,.49],[-.33,.81,.95],[.27,1,1.05],[.5,-.17,.56]]
    const phase=hay?rand()*6.28:0
    for(let j=0;j<=n;j++){
      const t=j/n,fall=Math.min(1,Math.min(j,n-j)*.54)
      const drift=hay?.19*Math.sin(phase+t*d*.56)+.13*(rand()-.5):0
      const bulk=hay?.6+.71*rand():1
      const h=rise*fall*(.8+.29*rand())*bulk,k=p.length/3
      for(const [q,y,tint] of stations){
        const w=(drift+q*bulk+.094*(rand()-.5))*width/d,x=a+t*dx-w*dz,z=b+t*dz+w*dx
        const light=tint*(.87+.25*rand())
        p.push(x,heightAt(...world(x,z))+(y<0||!fall?-.045:h*y),z)
        c.push(tone.r*light,tone.g*light,tone.b*light)
      }
      if(j)for(let m=k;m<k+3;m++)index.push(m-4,m-3,m,m,m-3,m+1)
    }
  }
  // Low turf against the foot of the hedge, from the road to the
  // field. The bare outer toe rolls under the surface at openings.
  // Share indexed strips with the adjoining plants and split on cells.
  function verge([a,b],[u,v],w,W,side,rise=1){
    const dx=u-a,dz=v-b,d=Math.hypot(dx,dz)
    const n=Math.ceil(d/1.57),rows=[[0,-.05,.18,.15,.086],[.16,.091,.21,.226,.09],
      [.52,.174,.153,.188,.048],[.79,.219,.092,.136,.034],[1,-.075,.078,.1,.037]]
    let last
    function section(patch,j){
      const {p,c,index}=patch,t=j/n,x=a+t*dx,z=b+t*dz
      const fade=Math.min(1,j*.5,(n-j)*.5),width=(w+(W-w)*t)*side
      const sway=.63+.28*Math.sin(x*.83+z*.23)+.14*Math.cos(z*1.26+x*.11)
      const k=p.length/3
      for(const [s,y,r,g,b] of rows){
        const q=(s-.5)*width/d,A=x-q*dz,B=z+q*dx
        p.push(A,heightAt(...world(A,B))+fade*(y+.028*sway)*rise-.076*(1-fade),B)
        c.push(r*sway,g*sway,b*sway)
      }
      if(j>0&&last===patch)for(let m=k;m<k+4;m++)index.push(m-5,m-4,m,m,m-4,m+1)
    }
    for(let j=0;j<=n;j++){
      const patch=group(a+dx*j/n,b+dz*j/n)
      if(last&&last!==patch)section(patch,j-1)
      last=patch
      section(patch,j)
    }
  }
  function finish(){
    for(const {p,c,index} of parts.values()){
      const shape=new T.BufferGeometry()
      shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
      shape.setAttribute('color',new T.Float32BufferAttribute(c,3))
      shape.setIndex(index)
      shape.computeVertexNormals()
      const mesh=new T.Mesh(shape,green)
      mesh.receiveShadow=true
      mesh.userData.maxRange=78
      addAtLevel(mesh)
    }
  }
  return {margin,runners,shoot,ridge,verge,fodder,finish}
}
