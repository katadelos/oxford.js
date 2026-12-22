import {bed,lawn,path,oval,gravel} from '../landscape/cover.js'
import {gradeTerrain,heightAt} from '../landscape/terrain.js'
import {grid,world} from '../survey/southRoads.js'

// Great Quadrangle. OS 33.15.22 / 39.3.2, the 25-inch cross and circuit,
// and EA DTM 60.7 m lawn, 61.45 m terrace. The piers stop at the plinth.
// Dearmer (1899), pp. 44–47, and Jackson's Oxford Journal, 11 Oct 1890, 6a.
const step=.18, walk=4*step+.065, edge=36.8, gate=2.75
const stone='#ad9877',coping='#d7c4a1'
const sides=[-1,1]
export const tomAngle=.092
const c=Math.cos(tomAngle),t=Math.sin(tomAngle)

// Measure the walk from the same edges as the masonry. Steps down at
// the west gate, at the lawn crossings and in the covered passages.
export function tomHeight(a,b){
  const x=c*(a-464)-t*(b-508),z=t*(a-464)+c*(b-508)
  if(x< -41.5||x>53.5||z< -52||z>42)return 0
  if(z< -41)return x>34?Math.max(0,walk-(-41-z)*.11):0
  // The east steps end beside the north mouth of Bodley Tower.
  // Ease off the last tread as the walk turns into the level vault.
  if(x>42.5)return Math.max(0,walk-(x-42.5)*.11)*Math.min(1,(42-z)/1.2)
  if(x< -edge+3*.41&&Math.abs(z-gate)<4.8)
    return .065+step*Math.max(0,Math.ceil((Math.abs(z-gate)-4.8)/.41+3))
  const r=Math.max(Math.abs(x),Math.abs(z))
  if(r>=edge)return walk
  return r<edge-3*.41?0:.065+Math.max(0,Math.ceil((r-edge)/.41+3))*step
}

export function tomTerrace(f){
  const cx=.93,cz=gate
  // Keep the lower lawn level with the surveyed plinth. The raised
  // terrace and its individual steps remain independent of the land.
  const level=heightAt(...world(464,508))
  gradeTerrain(415,459,513,557,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const r=Math.max(Math.abs(c*(a-464)-t*(b-508)),Math.abs(t*(a-464)+c*(b-508)))
    return h+(level-h)*Math.max(0,Math.min(1,(44-r)/5))
  })
  bed(f,0,0,74,74,lawn,20)
  path([f.point(cx,-37),f.point(cx,37)],1.83)
  path([f.point(-39,cz),f.point(37,cz)],1.87)
  const centre=f.point(cx,cz)
  oval(...centre,33.41,33.41,0,gravel,31.69/33.41)
  bed(f,-37.5,cz,8.2,9.64,gravel)
  oval(...centre,8,8,0,gravel)
  // The previous Mercury was destroyed in 1817. Its replacement arrived
  // in 1928 (Christ Church, Restoration of Mercury, 20 April 2023).
  f.cyl(cx,.172,cz,6.71,6.85,.26,stone,64)
  f.cyl(cx,.327,cz,6.8,6.77,.12,coping,64)
  f.cyl(cx,.392,cz,6.37,6.37,.016,'#354a43',64)
  f.cyl(cx,.404,cz,6.25,6.25,.016,'#526c65',64)
  for(let j=0;j<36;j++){
    const a=j*Math.PI/18
    f.box(cx+6.59*Math.sin(a),.4,cz+6.59*Math.cos(a),1.128,.064,.42,j%3?coping:'#c6b28e',a)
    f.obstacle(cx+3.4*Math.sin(a),cz+3.4*Math.cos(a),1.18,6.7,a)
  }

  for(const side of sides)for(const ns of [false,true]){
    const west=ns&&side<0
    function slab(u,v,w,d,y,h,col){
      f.box(ns?side*v:u,y,ns?u:side*v,ns?d:w,h,ns?w:d,col)
    }
    const start=ns?-41:-edge,end=ns?42:edge
    for(const [lo,hi] of west?[[start,gate-4.8],[gate+4.8,end]]:[[start,end]]){
      const depth=(ns?(side<0?41.5:42.5):(side<0?41:42))-edge
      slab((lo+hi)/2,edge+depth/2,hi-lo,depth,.28,.89,stone)
      const n=Math.ceil((hi-lo)/1.48)
      for(let j=0;j<n;j++){
        const w=(hi-lo)/n
        slab(lo+(j+.5)*w,edge+depth/2,w-.015,depth,walk-.039,.078,j%3?'#b9aa93':'#b1a089')
      }
      for(let j=0;j<3;j++)slab((lo+hi)/2,edge-.06,hi-lo,.21,.16+j*.27,.18,coping)
    }
    if(!west){
      for(const u of [-9.6,0,9.6]){
        for(let j=1;j<=3;j++){
          const h=.065+j*step
          slab(u,edge-(3.5-j)*.41,3.71,.42,h/2,h,coping)
        }
      }
    }else for(const e of sides)for(let j=1;j<=3;j++){
      const h=.065+j*step
      slab(gate+e*(4.8-(3.5-j)*.41),39.15,.42,4.7,h/2,h,coping)
    }
    for(let j=-7.5;j<=7.5;j++){
      const u=j*4.8
      if(west&&Math.abs(u-gate)<5.3)continue
      slab(u,edge-.72,1.07,1.59,.36,.72,stone)
      slab(u,edge-.72,1.24,1.65,.74,.14,coping)
      slab(u,edge-.69,.86,1.33,.89,.18,stone)
      f.obstacle(ns?side*(edge-.72):u,ns?u:side*(edge-.72),ns?1.58:1.07,ns?1.07:1.58)
    }
  }
}
