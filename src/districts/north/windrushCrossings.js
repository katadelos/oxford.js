import * as T from 'three'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {arch,face,sides,pi} from '../../architecture/range.js'
import {burfordLevel} from '../../survey/burfordRiver.js'

// OS SP2711, SP2811, SP2911, SP3010. The street and the player
// follow the same arch crown and short approach ramps. Except for
// Asthall, the masonry openings, parapets and timber rails are inferred.
const spans=[
  // Easting, southing, road tangent, approach length either side,
  // overall width, height above water, arch centres and radii.
  [-23751,-5307,1,.83,14,4.72,1.73,[[-3,2.5],[3,2.5]]],
  [-23560,-5426,1,.1,10.6,1.73,1.18],
  [-23014,-5401,1,.95,15,1.82,1.29],
  // K. J. Macfee, HRM23A02_093 (1924), cart from the south.
  // Assume the earlier bridge had the same braced timber rails.
  [-22796,-5305,.31,-1,14.5,5.39,1.63],
  [-22786,-5354,.207,-1,9.7,4.84,1.37],
  // The south bank stands over 3 m above the water. Run the
  // plank approach out to the toe of its path on the higher bank.
  [-22306,-4963,.57,-1,16,1.71,2.55],
  // NHLE 1053513, three round arches with a separate southern eye.
  // POX0061763 (1922–36), unequal clear spans. Keep the two
  // cutwaters on their axes and open out the middle eye.
  [-22022,-4989,0,-1,21,5.35,2.39,[[-8.25,2.14],[.04,1.58],[4.98,2.04],[9.92,1.55]]],
  [-21098,-4134,.49,-1,15,4.53,1.97,[[-3,2.5],[3,2.5]]]
].map(([a,b,u,v,r,w,h,arches])=>{
  const len=Math.hypot(u,v),c=u/len,s=v/len
  const crown=burfordLevel(b,a)+h
  const flat=r*(arches?.62:.59)
  function deck(x){
    const t=Math.max(0,(Math.abs(x)-flat)/(r-flat))
    if(!t)return crown
    const end=r*Math.sign(x)
    return crown+t*(heightAt(...world(a+c*end,b+s*end))+.058-crown)
  }
  return {a,b,c,s,w,r,flat,deck,arches}
})
export function windrushCrossing(a,b){
  if(a< -23770||a> -21080||b< -5440||b> -4109)return null
  for(const p of spans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(p.c*v-p.s*u)<=p.w/2)return p.deck(x)
  }
  return null
}
const stone='#b7a88d',coping='#d0bf9c',oak='#665036'
function vault(f,{w,arches,flat},y){
  const base=y-4.4,outline=new T.Shape()
  outline.moveTo(-flat,base)
  for(const [x,r] of arches){
    const rise=arches.length===4?r:r*.55,spring=y-.53-rise
    outline.lineTo(x-r,base)
    for(let i=0;i<=20;i++){
      const t=i*pi/20
      outline.lineTo(x-r*Math.cos(t),spring+rise*Math.sin(t))
    }
    outline.lineTo(x+r,base)
    for(const k of sides){
      const a=face(f,x,k*w/2,k>0?0:pi)
      arch(a,0,spring,r+.1,rise+.1,.018,.24,coping)
      a.box(0,spring+rise+.116,.054,.31,.375,.17,coping)
    }
  }
  outline.lineTo(flat,base)
  outline.lineTo(flat,y-.18)
  outline.lineTo(-flat,y-.18)
  const m=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:w,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:stone}))
  m.position.z=-w/2
  m.castShadow=m.receiveShadow=true
  f.add(m)
  if(arches.length===4){
    for(const u of [2.54,7.42])for(const k of sides){
      f.cyl(u,y-1.99,k*w/2,.76,.76,3.58,stone,4)
      f.cyl(u,y-.306,k*w/2,.84,.84,.166,coping,4)
    }
    // Stiles projecting east across the parapet.
    for(const u of [-3.1,12.7])for(const k of sides)
      f.box(u,y+.43,w/2+k*.18,.63,.137,.5,coping)
  }
}
export function windrushCrossings(){
  for(const p of spans){
    const {a,b,c,s,w,r,flat,deck,arches}=p
    const f=site(0,0,a,b,Math.atan2(s,c))
    const y=x=>deck(x)-f.height
    if(arches)vault(f,p,y(0))
    for(const [l,h] of [[-r,-flat],[-flat,flat],[flat,r]]){
      const x=(l+h)/2,t=(y(l)+y(h))/2,grade=Math.atan2(y(h)-y(l),h-l)
      const length=Math.hypot(h-l,y(h)-y(l))
      if(arches){
        f.box(x,t-.102,0,length+.026,.204,w,'#ab9473',0,grade)
        if(x)f.box(x,t-1.58,0,length,2.97,w,stone,0,grade)
      }else{
        const n=Math.ceil(length/.24)
        for(let i=0;i<n;i++){
          const u=l+(h-l)*(i+.5)/n
          f.box(u,y(u)-.07,0,length/n-.012,.14,w,i%3?'#876e50':'#94795b',0,grade)
        }
      }
      for(const k of sides){
        const z=k*(w/2-(arches?.18:.066))
        if(arches){
          f.box(x,t+.308,z,length,1.118,.365,stone,0,grade)
          f.box(x,t+.93,z,length,.154,.447,coping,0,grade)
        }else{
          const n=Math.ceil(length/2)
          for(let i=0;i<n;i++){
            const u=l+(h-l)*i/n
            f.box(u,y(u)+.37,z,.104,1.41,.104,oak)
            if(w>4){
              f.beam(u,y(u)-.19,z+k*.79,u,y(u)+.998,z,.134,oak)
              f.box(u,y(u)-.19,z+k*.447,.18,.24,.97,oak)
              if(Math.abs(u)<flat)f.box(u,y(u)-1.76,z,.27,3.23,.26,oak)
            }
          }
          for(const v of [-.205,.57,1.01])f.beam(l,y(l)+v,z,h,y(h)+v,z,v<0?.19:.087,oak)
        }
        f.obstacle(x,z,h-l,arches?.36:.11)
      }
    }
  }
}
