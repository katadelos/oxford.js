import * as T from 'three'
import {placed} from '../core/placement.js'
import {world} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'

const grazers=new Set()
export function graze(time,eye){
  for(const animal of grazers){
    const d=(animal.x-eye.x)**2+(animal.z-eye.z)**2
    if(d<140**2&&time>=animal.next){
      animal.pose(time)
      animal.next=time+(d>45**2?.15:.04)
    }
  }
}

// Market and grazing cattle. Local +X points towards the muzzle. The variation
// in coat, horns and carriage is interpretive. Use a continuous hide over
// the shoulder and ribs, with separate moving joints at the throat and poll.
const material=new T.MeshLambertMaterial({vertexColors:true})
material.defines={ACTOR:1}
const coats=['#673824','#9c5132','#47352a','#bc8258','#422e25','#7a3f28','#372e27','#ac6943']
const cream='#eadac2',hoof='#392c24',horn='#dfc692'
export function cow(s,x,z,yaw,seed,grazePhase){
  const pasture=grazePhase!==undefined
  const g=placed(s.level(x,z),x,z,-yaw,0)
  let state=Math.imul(seed+17,0x9e3779b1)
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const size=.889+.106*rand(),coat=coats[Math.floor(rand()*coats.length)]
  const white=rand()<.42,face=white&&rand()<.73?cream:coat
  const turn=(rand()-.5)*.51,dip=pasture?.26:rand()**2*.7,step=(rand()-.5)*.23
  const positions=[],colors=[],indices=[]
  // Rings advance from rump to brisket, or from hip to foot. Radii
  // describe the profile and the half-width independently at each station.
  function loft(rows,n,skin,down=false,transform=(u,h,v)=>[u,h,v]){
    const start=positions.length/3
    for(let i=0;i<rows.length;i++){
      const [u,h,v,r,w]=rows[i]
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,p=r*Math.cos(a),q=w*Math.sin(a)
        const xyz=transform(u+(down?p:0),h+(down?0:p),v+q)
        positions.push(...xyz)
        const tint=typeof skin==='function'?skin(i,Math.cos(a),Math.sin(a)):skin
        const c=new T.Color(tint).multiplyScalar((down?.95:.84+.16*Math.cos(a))*(.94+.09*rand()))
        colors.push(c.r,c.g,c.b)
        if(i){
          const b=start+(i-1)*n+j,e=start+(i-1)*n+(j+1)%n
          indices.push(b,e,b+n,e,e+n,b+n)
        }
      }
    }
    const end=start+(rows.length-1)*n
    for(let j=1;j<n-1;j++)indices.push(start,start+j+1,start+j,end,end+j,end+j+1)
  }
  const mark=3+rand()*4
  loft([[-.88,1.09,0,.12,.12],[-.83,1.02,0,.271,.262],[-.69,.986,0,.386,.336],
    [-.52,.969,0,.428,.353],[-.36,.924,0,.42,.342],[-.14,.892,0,.451,.371],
    [.13,.893,0,.456,.385],[.34,.926,0,.439,.35],[.49,.975,0,.421,.325],
    [.61,.976,0,.381,.296],[.735,.954,0,.265,.208],[.793,1.014,0,.156,.123]],16,
    (i,y,v)=>white&&(y<-.82||Math.abs(i-mark+v*.7)<1.48-y*.64+.42*rand())?cream:coat)
  for(const k of [-1,1]){
    for(const rear of [false,true]){
      const u=rear?-.578:.535,shift=k*step*(rear?-1:1),v=k*.208
      const leg=white&&rand()<.61?cream:coat
      const foot=u+shift+(rear?-.056:0)
      loft([[u,1.204,v,.142,.086],[u,1.015,v,.202,.142],
        [u,.791,v,.204,.138],[u+(rear?.046:-.036),.615,v,.126,.108],
        [u+(rear?-.091:0)+shift*.48,.431,v,.076,.067],
        [u+(rear?-.125:.016)+shift*.66,.376,v,.063,.058],
        [foot-.026,.209,v,.043,.039],[foot-.035,.152,v,.056,.048],[foot,.083,v,.048,.044]],9,
        i=>i>4?leg:coat,true)
      for(const t of [-1,1])loft([[foot,.116,v+t*.022,.049,.026],
        [foot+.018,.065,v+t*.027,.077,.032],[foot+.025,-.012,v+t*.029,.085,.033]],7,hoof,true)
    }
  }
  const neck=positions.length/3,bend=turn*.29
  loft([[.463,1.102,0,.267,.24],[.644,1.122-dip*.095,0,.266,.235],
    [.789,1.158-dip*.275,bend*.39,.236,.192],[.929,1.213-dip*.52,bend*.8,.208,.15],
    [1.043,1.277-dip*.63,bend,.143,.129]],12,coat)
  loft([[.622,.899,0,.139,.086],[.737,.813-dip*.09,0,.14,.058],
    [.855,.932-dip*.34,bend*.5,.124,.041],[.947,1.088-dip*.51,bend,.09,.037]],8,coat)
  const skull=positions.length/3
  // Pivot the entire face, ears and horns together as the head lowers.
  const roll=.17+dip*.84,c=Math.cos(roll),t=Math.sin(roll),C=Math.cos(turn),S=Math.sin(turn)
  function head(u,h,v){
    const a=u*c+h*t
    return [1.046-dip*.063+C*a-S*v,1.251-.59*dip-u*t+h*c,bend+S*a+C*v]
  }
  loft([[-.125,0,0,.133,.108],[-.026,.023,0,.21,.157],[.086,.01,0,.196,.171],
    [.162,-.024,0,.157,.144],[.241,-.083,0,.113,.124],[.328,-.117,0,.087,.127]],12,face,false,head)
  loft([[.257,-.105,0,.086,.12],[.33,-.119,0,.099,.135],[.383,-.11,0,.066,.106]],
    12,face===cream?'#b88f79':'#584037',false,head)
  function detail(u,h,v,w,H,d,col){
    // Keep facial markings with the hide, even at low detail.
    loft([-1,-.7,0,.7,1].map(f=>{
      const r=Math.sqrt(1-f*f)
      return [u+w*f,h,v,H*r,d*r]
    }),6,col,false,head)
  }
  const horns=rand()>.19
  for(const k of [-1,1]){
    detail(.109,.064,.152*k,.051,.036,.021,'#624637')
    detail(.121,.067,.167*k,.026,.024,.014,'#191614')
    detail(.128,.076,.178*k,.007,.006,.005,cream)
    detail(.366,-.087,.087*k,.026,.018,.019,'#2e211e')
    detail(.334,-.154,.088*k,.051,.008,.019,'#35241f')
    const ear=rand()*.112
    loft([[-.136,.119-ear,.357*k,.012,.012],[-.092,.116-ear,.289*k,.061,.067],
      [-.026,.102-ear*.52,.223*k,.066,.091],[.016,.101,.142*k,.032,.054]],8,coat,false,head)
    if(horns){
      const path=[[.014,.169,.104*k,.044],[.006,.193,.185*k,.036],[.021,.218,.243*k,.026],[.074,.281,.292*k,.012],[.102,.32,.299*k,.002]]
      // The cross sections face outwards along the lateral axis.
      loft(path.map(([u,h,v,r])=>[v*k,h,-u*k,r,r]),7,i=>i>=3?hoof:horn,false,(a,b,e)=>head(-e*k,b,a*k))
    }
  }
  const tail=positions.length/3,swish=(rand()-.5)*.52
  loft([[-.76,1.304,0,.047,.039],[-.883,1.219,0,.04,.035],[-.938,.883,swish*.17,.029,.027],
    [-.961,.617,swish*.57,.024,.021],[-.986,.501,swish*.91,.042,.039],
    [-.973,.423,swish,.051,.049],[-.952,.292,swish,.009,.011]],8,i=>i>3?hoof:coat,true)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,material)
  mesh.userData.cow=[x,z,yaw,seed,grazePhase]
  mesh.scale.setScalar(size)
  mesh.castShadow=mesh.receiveShadow=true
  if(pasture){
    const [X,Z]=world(x,z)
    const [mx,mz]=world(x+size*Math.cos(yaw),z+size*Math.sin(yaw))
    const slope=(heightAt(mx,mz)-heightAt(X,Z))/size
    const down=T.MathUtils.clamp(1.34-slope*1.6,1.18,1.46)
    const period=14+rand()*11,phase=grazePhase*period
    // Keep the shoulders and hooves fixed. Weight the two neck lofts
    // towards the poll and turn the entire skull as a rigid unit.
    const {position,normal}=geometry.attributes
    const rest=position.array.slice(3*neck),axes=normal.array.slice(3*neck)
    position.setUsage(T.DynamicDrawUsage)
    normal.setUsage(T.DynamicDrawUsage)
    geometry.computeBoundingSphere()
    geometry.boundingSphere.radius+=.4
    function pose(time){
      const t=time+phase,cycle=t%period
      const lift=T.MathUtils.smoothstep(cycle,0,1.65)-T.MathUtils.smoothstep(cycle,3.8,5.8)
      const delta=(down-dip)*(1-lift)+.025*Math.sin(4.7*t)+.013*Math.cos(7*t)
      const roll=delta*.84,co=Math.cos(roll),si=Math.sin(roll)
      const sweep=.095*Math.sin(1.3*t)+.052*Math.sin(.48*t)
      const nod=.009*Math.sin(5.7*t)
      for(let i=neck,j=0;i<tail;i++,j+=3){
        const weight=i>=skull?1:i<neck+60?Math.floor((i-neck)/12)/4:Math.floor((i-neck-60)/8)/3
        const u=rest[j]-(1.046-dip*.063),v=rest[j+1]-(1.251-dip*.59)
        const dx=i<skull?0:(co-1)*u+si*v
        const dy=i<skull?0:(co-1)*v-si*u
        const jaw=i>=skull&&u>.17&&v<-.15?nod:0
        position.setXYZ(i,rest[j]+dx-.063*delta*weight,rest[j+1]+dy-.59*delta*weight+jaw,rest[j+2]+weight*sweep+jaw)
        const x=axes[j],y=axes[j+1]
        normal.setXYZ(i,x+weight*((co-1)*x+si*y),y+weight*((co-1)*y-si*x),axes[j+2])
      }
      const flick=.25*Math.sin(t*5)*Math.max(0,Math.sin(.9*t))**4
      for(let i=tail;i<position.count;i++){
        const j=3*(i-neck)
        position.setZ(i,rest[j+2]+flick*(1.304-rest[j+1]))
      }
      for(const attr of [position,normal]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(neck*3,rest.length)
        attr.needsUpdate=true
      }
    }
    pose(0)
    const animal={x:X,z:Z,pose,next:0}
    grazers.add(animal)
    geometry.addEventListener('dispose',()=>grazers.delete(animal))
  }
  g.add(mesh)
  g.obstacle(.134*size,0,2.09*size,.712*size)
}

// OS 25-inch NLS mosaic, open plots west of Old Marston, south of
// Medley Manor, below North Hinksey and beside the towpath at Iffley.
// The locations within the pastures, herd sizes and coats are conjectural.
export function grazingHerds(s){
  let seed=1897
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const [a,b,n] of [[1550,-1930,11],[-1530,-608,7],[-1220,1870,9],[1250,1450,8]]){
    const heading=rand()*Math.PI*2
    const herd=[]
    while(herd.length<n){
      const x=a+(rand()-.5)*34,z=b+(rand()-.5)*21
      if(herd.some(([u,v])=>Math.hypot(x-u,z-v)<3.4))continue
      herd.push([x,z])
      cow(s,x,z,heading+(rand()-.5)*2.8,seed,rand())
    }
  }
}
