import {clearance} from './v2/landUse.js'
import * as T from 'three'
import {mobile} from '../core/device.js'
import {grid,world,angle} from '../survey/southRoads.js'
import {cereals} from '../data/fields.js'
import {spatialIndex} from '../core/spatial.js'
import {heightAt} from './terrain.js'
import {parcels,cropAngle} from '../survey/crawleyLandscape.js'
import {current} from './v2/season.js'
import {habitat} from './v2/habitat.js'
import {communities} from './v2/communities.js'
import {growthAt} from './cover.js'
import {landRevision,landUse} from './ground.js'
import {onRailway} from '../rail/line.js'
import {inValleyWater} from '../water/valley.js'
import {inChannel} from '../water/waterways.js'

function geometry(positions,colors){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}

// One square metre of drill rows. Thin folded leaves and ears near the
// eye give way to broader sheaves, then to the same rows in the ground map.
function stems(close,rand){
  const p=[],c=[]
  function point(x,y,z,light){
    p.push(x,y,z)
    c.push(light,light*(1.07-.15*y),light*.78)
  }
  for(let row=0;row<4;row++)for(let i=0;i<6;i++){
    const x=(row-1.5)*.25+rand()*.1-.05,z=(i+rand())/6-.5
    const h=.78+rand()*.31,bend=.013+rand()*.073
    const w=close ? .014 : .019+.017*rand()
    point(x-w,-.08,z-w,.35);point(x+w,-.08,z+w,.4);point(x+bend,h,z,.99)
    point(x,-.08,z+w,.32);point(x+bend,h,z-w,.86);point(x+bend+w,h,z,1)
    if(!close)continue
    for(const sign of [-1,1]){
      point(x+bend*.4,h*.32,z,.42)
      point(x+bend*.48,h*.55,z+sign*.06,.75)
      point(x+sign*.16,h*.72,z+sign*.21,.86)
      point(x+bend,h-.06,z,.84)
      point(x+bend+.026,h+.13,z,1.36)
      point(x+bend+sign*.026,h+.035,z+.022,1.19)
    }
  }
  return geometry(p,c)
}

// A square of tufts. Bend individual leaves in different directions from
// one root, with a broad foot in shadow and sunlit, tapered tips.
function blades(close,rand){
  const p=[],c=[],n=close?10:8
  function point(x,y,z,v){
    p.push(x,y,z)
    c.push(v,v, .9*v)
  }
  for(let i=0;i<n*n;i++){
    const x=(i%n+rand())/n-.5,z=(Math.floor(i/n)+rand())/n-.5
    const scale=.48+.83*rand(),shade=.72+.51*rand(),lean=rand()*Math.PI*2
    for(let k=0;k<(close?4:2);k++){
      const a=lean+(rand()-.5)*4.9,u=Math.cos(a),v=Math.sin(a)
      const r=close?.006:.011,h=scale*(.51+.58*rand()),bend=.022+.062*rand()
      const dx=v*bend,dz=-u*bend
      if(close){
        // The blade rolls away from the root before its fine tip bends over.
        point(x-u*r,-.18,z-v*r,shade*.32)
        point(x+u*r,-.18,z+v*r,shade*.41)
        point(x+dx*.23-u*r*.5,h*.57,z+dz*.23-v*r*.5,shade*.91)
        point(x+dx*.23-u*r*.5,h*.57,z+dz*.23-v*r*.5,shade*.91)
        point(x+u*r,-.18,z+v*r,shade*.41)
        point(x+dx*.23+u*r*.5,h*.57,z+dz*.23+v*r*.5,shade*.97)
        point(x+dx*.23-u*r*.5,h*.57,z+dz*.23-v*r*.5,shade*.91)
        point(x+dx*.23+u*r*.5,h*.57,z+dz*.23+v*r*.5,shade*.97)
        point(x+dx,h,z+dz,shade*1.34)
      }else{
        point(x-u*r,-.24,z-v*r,shade*.32)
        point(x+u*r,-.24,z+v*r,shade*.39)
        point(x+dx,h,z+dz,shade*1.28)
      }
    }
  }
  return geometry(p,c)
}

// Each stand uses the same bounded, moving instance buffers. World-fixed
// roots and a continuous distance fade keep the detail stable while walking.
export function growth(scene,clear){
  let seed=1906
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  material.defines={GROWTH:1}
  const batches=[],pose=new T.Matrix4(),tint=new T.Color()
  function batch(shape,capacity){
    const mesh=new T.InstancedMesh(shape,material,capacity)
    mesh.userData.level=true
    mesh.frustumCulled=false
    mesh.count=0
    mesh.visible=false
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,tint)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    batches.push(mesh)
    return mesh
  }
  function stand(shape,radius,reach){
    const dense=batch(shape(true,rand),Math.ceil(3.4*(radius+1)**2))
    const coarse=batch(shape(false,rand),Math.ceil(3.4*(reach/2+1)**2))
    return {dense,coarse,radius,reach}
  }
  const turf=stand(blades,mobile?8:13,mobile?22:34)
  const corn=stand(stems,17,67)
  const enclosures=spatialIndex(96)
  for(const [tone,direction,...line] of cereals){
    const points=[]
    for(let i=0;i<line.length;i+=2)points.push(new T.Vector2(line[i],line[i+1]))
    const {min,max}=new T.Box2().setFromPoints(points)
    const bearing=direction*Math.PI/255
    const color=new T.Color(0x93a440).lerp(new T.Color(0xe1b359),(tone-130)/70)
    enclosures.add({points,color,bearing},min.x-70,min.y-70,max.x+70,max.y+70)
  }
  for(const parcel of parcels)if(parcel.use==='arable'){
    const points=parcel.points.map(([a,b])=>new T.Vector2(a,b))
    const {min,max}=new T.Box2().setFromPoints(points)
    const bearing=cropAngle-Math.PI/2
    const color=new T.Color(0x8c9949).lerp(new T.Color(0xd0ad59),Math.min(1,Math.max(0,(current.day-145)/59)))
    enclosures.add({points,color,bearing,cultivated:true},min.x-70,min.y-70,max.x+70,max.y+70)
  }
  const last=new T.Vector3(Infinity,0,0)
  const green=new T.Color('#82964a'),hay=new T.Color('#93994d')
  const available=(a,b,x,z)=>!onRailway(a,b)&&!inValleyWater(a,b)&&!inChannel(a,b)&&clear(a,b,x,z)
  const herbs=communities(scene,available)
  function place(stand,step,a,b,x,z,y,dist,height,bearing,color,width=step){
    const mesh=step===1?stand.dense:stand.coarse
    if(mesh.count>=mesh.instanceMatrix.count)return
    const cos=Math.cos(bearing)*width,sin=Math.sin(bearing)*width
    const near=stand.radius**2,far=stand.reach**2
    const fade=step===1 ? 1-T.MathUtils.smoothstep(dist,.31*near,near)
      : T.MathUtils.smoothstep(dist,.21*near,.7*near)*(1-T.MathUtils.smoothstep(dist,.23*far,far))
    if(!fade)return
    // Shear roots to the local tangent of the height field, including
    // the valley outside the fine GPU height grid.
    const dx=heightAt(x+.5,z)-heightAt(x-.5,z)
    const dz=heightAt(x,z+.5)-heightAt(x,z-.5)
    const v=Math.sin(a*73+b*17)
    pose.set(cos,0,-sin,x,dx*cos+dz*sin,height*(1+.09*v)*fade,dz*cos-dx*sin,y,sin,0,cos,z,0,0,0,1)
    mesh.setMatrixAt(mesh.count,pose)
    mesh.setColorAt(mesh.count++,tint.copy(color).multiplyScalar(.96+.09*v))
  }

  // Draw the actual survey rows, keeping their bearing and headlands.
  function drill(a,b,eye,fields){
    for(const {points,bearing,color,cultivated} of fields){
      const cos=Math.cos(bearing),sin=Math.sin(bearing)
      const u=a*cos+b*sin,v=b*cos-a*sin
      for(const step of [1,2]){
        const radius=step===1?corn.radius:corn.reach
        for(let i=Math.floor((u-radius)/step)*step;i<=u+radius;i+=step){
          const cuts=[]
          let prev=points.at(-1),s=prev.x*cos+prev.y*sin
          for(const pt of points){
            const t=pt.x*cos+pt.y*sin
            if((s<i)!==(t<i)){
              const mix=(i-s)/(t-s)
              cuts.push((prev.y+mix*(pt.y-prev.y))*cos-(prev.x+mix*(pt.x-prev.x))*sin)
            }
            prev=pt;s=t
          }
          cuts.sort((a,b)=>a-b)
          for(let k=1;k<cuts.length;k+=2){
            const start=Math.ceil(Math.max(v-radius,cuts[k-1]+1)/step)*step
            for(let j=start;j<=Math.min(v+radius,cuts[k]-1);j+=step){
              const d=(i-u)**2+(j-v)**2
              if(d>radius*radius)continue
              const east=i*cos-j*sin,south=i*sin+j*cos
              const cut=growthAt(east,south)
              if(cultivated?!(cut>.54):cut!==undefined)continue
              const [x,z]=world(east,south)
              if(landUse(x,z,east,south)===2||!available(east,south,x,z))continue
              const y=heightAt(x,z)
              place(corn,step,east,south,x,z,y,d+(eye.y-y)**2,cultivated?.14+.79*current.grain:1,bearing+angle,color)
            }
          }
        }
      }
    }
  }

  // Check the footprint as well as its centre. Shrink marginal clumps
  // along walks and curbs without moving their roots across the grid.
  function bare(x,z){
    const [a,b]=grid(x,z)
    const h=growthAt(a,b)
    return h===0||landUse(x,z,a,b)>(h===undefined?0:1)
  }
  function sow(eye){
    for(const step of [1,2]){
      const r=step===1?turf.radius:turf.reach
      for(let z=Math.floor((eye.z-r)/step)*step;z<=eye.z+r;z+=step){
        for(let x=Math.floor((eye.x-r)/step)*step;x<=eye.x+r;x+=step){
          const d=(x-eye.x)**2+(z-eye.z)**2
          if(d>r*r)continue
          const [a,b]=grid(x,z)
          const code=landUse(x,z,a,b)
          if(code===2)continue
          const cut=growthAt(a,b)
          if(cut===0||cut===undefined&&code||!available(a,b,x,z))continue
          const site=habitat(a,b)
          if(site?.use==='arable'&&cut>.54)continue
          const width=Math.min(step,clearance(a,b)/.82)
          if(width<.09)continue
          const r0=step*.48
          const edge=bare(x+r0,z)||bare(x-r0,z)||bare(x,z+r0)||bare(x,z-r0)
          let h=cut??(.17+.06*Math.sin(.52*a)*Math.sin(.35*b))
          let color=cut===undefined||cut>.15?hay:green
          if(site&&site.use!=='outside'){
            const shade=site.shade*current.leaf
            const patch=.94+.18*Math.sin(a*.51+b*.32+Math.cos(.24*b))+.13*Math.sin(.68*b-.35*a)
            h*=.88*current.growth*patch*(.78+.28*site.moisture+.26*site.fertility)*(1-.48*shade)*(1-.6*site.wear)
            color=tint.copy(color).lerp(green,site.moisture).multiplyScalar((1-.53*shade)*(.64+.39*patch))
          }
          const y=heightAt(x,z)
          place(turf,step,a,b,x,z,y,d+(eye.y-y)**2,h,((x*71+z*37+x*z)&3)*Math.PI/2,color,edge ? Math.min(width,.48) : width)
        }
      }
    }
  }
  let revision
  return (camera,clock=0)=>{
    const eye=camera.position
    herbs(eye,clock)
    if(revision===landRevision&&eye.distanceToSquared(last)<.36)return
    revision=landRevision
    last.copy(eye)
    for(const mesh of batches){
      mesh.count=0
      mesh.visible=false
    }
    const above=eye.y-heightAt(eye.x,eye.z)
    if(above>corn.reach+8)return
    const [a,b]=grid(eye.x,eye.z)
    const fields=enclosures.at(a,b)
    if(fields)drill(a,b,eye,fields)
    if(above<turf.reach+4)sow(eye)
    for(const mesh of batches)if(mesh.count){
      mesh.visible=true
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
}
