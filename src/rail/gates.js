import * as T from 'three'
import {heightAt,terrainRevision} from '../landscape/terrain.js'
import {part} from './engine.js'
import {crossingLocal,nearCrossing} from './crossings.js'

const sides=[-1,1],pi=Math.PI
const white='#ebe4ce',iron='#353436',steel='#686362',red='#ad3229'

// Eynsham Record 6 (1989), p.24, looking north from Station Road,
// postmarked July 1912. The pale rails and palings show in silhouette.
// Adapt the GWR three-panel hand gate, red target and oil lamp described
// at Great Alne (Warwickshire Railways, gwrga801, 1949). Exact ironwork,
// colours and division into paired leaves at each road are inferred.
function posts(f,r){
  for(const j of sides){
    f.box(0,.42,j*r,.246,2.86,.246,white)
    f.box(0,-.26,j*r,.261,1.037,.261,iron)
    f.box(0,1.759,j*r,.258,.061,.258,iron)
    f.box(0,1.86,j*r,.302,.073,.302,white)
    f.cyl(0,1.974,j*r,.035,.193,.159,white,4,0,0,pi/4)
    for(const y of [.353,1.43])f.box(0,y,j*r,.263,.109,.264,iron)
  }
}

function leaf(f,r,palings,lens){
  const start=.222,end=r-.084,span=end-start,centre=(start+end)/2
  for(const x of [start,end]){
    f.box(x,.875,0,.119,1.368,.124,white)
    f.box(x,1.57,0,.126,.036,.13,white)
  }
  for(const y of [.353,1.43]){
    f.box(centre,y,0,span,.118,.104,white)
    f.cyl(.154,y,0,.041,.041,.177,iron,12)
    f.box(.13,y,0,.091,.079,.081,iron)
    for(const j of sides){
      f.box(.371,y,j*.069,.455,.066,.021,iron)
      for(const x of [.227,.52])f.box(x,y,j*.084,.023,.023,.013,steel)
    }
  }
  if(palings){
    const n=Math.round(span/.234)
    for(let i=1;i<n;i++)f.box(start+span*i/n,.893,0,.064,1.139,.068,white)
    f.beam(start,.353,.068,end,1.43,.068,.083,white)
  }else{
    for(const y of [.712,1.071])f.box(centre,y,0,span,.077,.069,white)
    for(const j of sides){
      f.box(centre+j*span/6,.892,0,.082,1.118,.088,white)
      f.beam(start,.892-j*.539,j*.061,end,.892+j*.539,j*.061,.076,white)
    }
  }
  // A thin target on each face clears both braces. The lamp above
  // has a glazed bull's-eye facing each way and a vented hood.
  const radius=Math.min(.303,span*.143)
  f.box(centre,1.521,0,.253,.071,.183,iron)
  f.box(centre,1.656,0,.186,.217,.153,iron)
  f.cyl(centre,1.812,0,.054,.054,.114,iron,12)
  f.cyl(centre,1.877,0,.081,.081,.023,steel,12)
  for(const j of sides){
    f.cyl(centre,.893,j*.115,radius,radius,.04,white,24,0,pi/2)
    f.cyl(centre,.893,j*.138,radius-.014,radius-.014,.012,red,24,0,pi/2)
    f.cyl(centre,1.661,j*.085,.085,.085,.047,steel,12,0,pi/2)
    f.cyl(centre,1.661,j*.115,.064,.064,.019,lens,12,0,pi/2)
    f.box(end,.841,j*.073,.111,.117,.029,iron)
    f.box(end-.089,.841,j*.106,.204,.041,.034,steel)
    f.box(centre+j*.081,1.803,0,.014,.133,.018,iron)
  }
  f.box(centre,1.88,0,.183,.014,.018,iron)
}

// Bed transverse timbers below the rails, with a two-metre approach
// falling away to the road and its grass verges.
function roadway(group,p,ground){
  const {deck,width}=p,n=Math.round(2*deck/.273),step=2*deck/n
  const timber=['#796450','#72604f','#816d59','#766250','#70604f']
  part(group,f=>{
    f.box(0,-.204,0,2*deck,.257,width-.09,'#534739')
    for(let i=0;i<n;i++)f.box((i+.5)*step-deck,-.06,0,step-.008,.12,width,timber[i%timber.length])
  })
  const gravel=new T.Color('#a28e74'),grass=new T.Color('#81815b')
  const surface=new T.MeshLambertMaterial({vertexColors:true})
  const along=8,across=14
  const ramps=sides.map(k=>{
    // One extra row each side turns the shoulder down onto the field.
    const plane=new T.PlaneGeometry(2,width*(across+2)/across,along,across+2)
    plane.rotateX(-pi/2).translate(k*(deck+1),0,0)
    const positions=plane.attributes.position,colours=[],rows=[]
    for(let i=0;i<positions.count;i+=along+1){
      const z=positions.getZ(i),edge=Math.abs(z)/(width/2)
      rows.push({i,z,bank:edge>1.01})
      const tint=gravel.clone().lerp(grass,T.MathUtils.smoothstep(edge,.73,1)).toArray()
      for(let j=0;j<=along;j++)colours.push(...tint)
    }
    plane.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    const ramp=new T.Mesh(plane,surface)
    ramp.receiveShadow=true
    group.add(ramp)
    return {k,plane,positions,rows}
  })
  return ()=>{
    for(const {k,plane,positions,rows} of ramps){
      for(const {i,z,bank} of rows){
        const road=ground(k*(deck+2),z)+.012
        for(let j=i;j<=i+along;j++){
          const x=positions.getX(j)
          positions.setY(j,bank?ground(x,z)-.035:road*T.MathUtils.smoothstep(k*x-deck,0,2))
        }
      }
      positions.needsUpdate=true
      plane.computeVertexNormals()
      plane.computeBoundingSphere()
    }
  }
}

function crossing(scene,p,lens){
  const group=new T.Group(),r=p.width/2,y=p.head-.04
  group.position.set(p.x,y,p.z)
  group.rotation.y=-Math.atan2(p.s,p.c)
  const ground=(x,z)=>heightAt(p.x+p.c*x-p.s*z,p.z+p.s*x+p.c*z)-y
  const grade=roadway(group,p,ground)
  const pattern=new T.Group()
  part(pattern,f=>leaf(f,r,p.station,lens))
  const ends=sides.map(k=>{
    const end=part(group,f=>posts(f,r))
    end.position.x=k*p.reach
    const leaves=sides.map(j=>{
      const gate=pattern.clone()
      gate.position.z=j*r
      end.add(gate)
      return {gate,j}
    })
    return {end,k,leaves}
  })
  // Static sun maps would keep the outline of a previous gate position.
  group.traverse(o=>{o.castShadow=false;o.userData.rollingStock=true})
  group.visible=false
  scene.add(group)
  let revision
  return (camera,visible)=>{
    group.visible=visible&&camera.position.distanceToSquared(group.position)<550**2
    if(!group.visible)return
    if(revision!==terrainRevision){
      // A hosted scene can receive its surveyed terrain after the train.
      revision=terrainRevision
      grade()
      for(const {end,k} of ends){
        const x=k*p.reach
        end.position.y=Math.max(ground(x,0),ground(x,r)-.17,ground(x,-r)-.17,-.16)
      }
    }
    for(const {k,leaves} of ends)for(const {gate,j} of leaves)
      gate.rotation.y=(k>0?pi:0)-k*j*pi/2*p.amount
    // The viewer freezes world transforms after it registers the city.
    group.updateMatrixWorld(true)
  }
}

export function gates(scene,crossings,dusk){
  const lens={fabric:new T.MeshBasicMaterial(),tint:'#ffffff'}
  const unlit=new T.Color('#762821'),lit=new T.Color('#ff3d23')
  const roads=crossings.filter(p=>!p.foot).map(p=>crossing(scene,p,lens))
  return (camera,visible)=>{
    lens.fabric.color.lerpColors(unlit,lit,dusk.value)
    for(const draw of roads)draw(camera,visible)
  }
}

export function crossingHeight(x,z){
  const p=nearCrossing(x,z)
  if(!p||p.foot)return null
  const [u,v]=crossingLocal(p,x,z)
  if(Math.abs(v)>p.width/2||Math.abs(u)>p.deck+2)return null
  const y=p.head-.04
  if(Math.abs(u)<=p.deck)return y
  const end=Math.sign(u)*(p.deck+2)
  const h=heightAt(p.x+p.c*end-p.s*v,p.z+p.s*end+p.c*v)+.012
  return y+(h-y)*T.MathUtils.smoothstep(Math.abs(u)-p.deck,0,2)
}
