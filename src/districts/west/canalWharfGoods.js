import * as T from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,run,sides} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {placed,retain} from '../../core/placement.js'
import {berth,canalLevel} from '../../water/valley.js'

const brick=material('brick','#955e48'),stone=material('rubble','#b8aa90')
const sill='#cbbfa8',iron='#383532',oak='#5b4636',slate='#57565a'
const shade=new T.Color('#948573'),dress=new T.Color(sill),soot=new T.Color('#584f43')

// Oxford Archaeology, Worcester Street Car Park (OXWOCPBA), figs 8–10,
// 26, 28–30. The cut runs beneath the 1795 store. Minn (Sept 1945) gives
// seven stations, the middle pair of lifting doors and a semicircular
// vent at the water end. The 1955 reverse has a round vent and only one
// door above the arch. Take the earlier, open state of the side arches.
// On Minn's south side a lower window sits over a pale full-width
// patch below the sill, in line with the high door. Interpret this
// as a partly closed loading door and retain the earlier pair here.
// Heights from brick courses and door widths. Internal walks inferred.
const depth=11.65,floor=2.93,eaves=9.14,rise=3.07
const quay=canalLevel+.54

// Carry the curve right through the stone, with separate radial joints
// in the projecting face ring. The wall on each side ends at the spring.
function bow(f,id,x,r,spring,rise,top,d,band){
  const quad=mouldings(f,800),steps=r>2?24:14
  f.part(id,{kind:'arch',x,y:(spring+rise)/2,width:r*2,height:spring+rise,spring,rise,depth:d})
  const point=(i,t,z)=>{
    const a=Math.PI*i/steps
    return [x-(r+t)*Math.cos(a),spring+(rise+t)*Math.sin(a),z]
  }
  for(let j=0;j<steps;j++){
    const a=point(j,0,0),b=point(j+1,0,0),c=point(j+1,0,-d),u=point(j,0,-d)
    quad(soot,a,b,c,u)
    for(const [l,h] of [[a,b],[c,u]])quad(shade,l,h,[h[0],top,h[2]],[l[0],top,l[2]])
    const t=j+.022,T=j+.978
    quad(dress,point(t,0,.067),point(T,0,.067),point(T,band,.067),point(t,band,.067))
    quad(shade,a,b,point(j+1,0,.067),point(j,0,.067))
    quad(shade,point(j,band,.067),point(j+1,band,.067),point(j+1,band,0),point(j,band,0))
  }
}

function vent(f,west){
  const y=eaves+1.26,r=.68,h=west?r:2*r
  const quad=mouldings(f,380),air=new T.Color('#292927'),lip=new T.Color('#a16b54')
  const bottom=west?y:y-r,slats=retain(f,'wharf-louvre')
  f.cut(0,bottom+h/2,2*r,h)
  f.part('loft-vent',{kind:'louvre',x:0,y:bottom+h/2,width:2*r,height:h})
  f.box(0,bottom+h/2,-.134,2*r,h,.042,air)
  for(let i=0;i<(west?5:10);i++){
    const v=(i+.5)*.136+(west?0:-r)
    slats.box(0,y+v,-.033,2*Math.sqrt(r*r-v*v),.067,.148,oak,0,0,.32)
  }
  const at=(a,R,z)=>[Math.cos(a)*R,y+Math.sin(a)*R,z]
  for(let i=0;i<(west?16:32);i++){
    const a=i*Math.PI/16,b=a+Math.PI/16,Y=bottom+(i<16?h:0)
    const p=at(a,r,.001),q=at(b,r,.001)
    quad(lip,p,q,[q[0],Y,0],[p[0],Y,0])
    quad(shade,p,q,at(b,r,-.133),at(a,r,-.133))
    quad(lip,at(a,r,.039),at(b,r,.039),at(b,r+.144,.039),at(a,r+.144,.039))
  }
  if(west)f.box(0,y-.058,.057,1.59,.116,.24,sill)
}

// A shallow relieving arch runs above the two boarded leaves. The
// timber closes the lunette at the back of the brick soffit.
function hatchHead(f,x,y){
  const half=.73,rise=.135,r=(half*half+rise*rise)/(2*rise)
  const a=Math.asin(half/r),quad=mouldings(f,380),n=15
  const dark=new T.Color('#784837'),red=new T.Color('#9a5d45')
  const point=(i,t,z)=>{
    const u=a*(2*i/n-1)
    return [x+(r+t)*Math.sin(u),y+rise-r+(r+t)*Math.cos(u),z]
  }
  f.cut(x,y+rise/2,half*2,rise)
  f.box(x,y+rise/2,-.052,2*half,rise,.036,oak)
  for(let i=0;i<n;i++){
    const u=point(i,0,.015),v=point(i+1,0,.015)
    quad(soot,u,v,point(i+1,0,-.036),point(i,0,-.036))
    quad(dark,u,v,[v[0],y+rise,0],[u[0],y+rise,0])
    const l=i+.036,h=i+.964
    quad(i%3?red:dark,point(l,0,.018),point(h,0,.018),point(h,.188,.018),point(l,.188,.018))
  }
}

function loft(f,x,id,level,door){
  const y=floor+1.42+level*3
  if(door){
    f.door({id,x,sill:y-1.19,width:1.46,height:2.32,kind:'boarded',paint:oak,trim:'#69523c',paired:true})
    f.box(x,y-1.24,.058,1.68,.11,.31,sill)
    hatchHead(f,x,y+1.13)
  }else{
    f.opening({kind:'segmental',id,x,y:y+.125,width:1.19,height:1.4,rise:.156,lights:3,rows:3,bars:1,
      trim:material('brick','#884e37'),sill:material('ashlar',sill),glass:material('glass','#373c39')})
  }
}

export function goodsWarehouse(){
  const [a,b]=berth[2],[A,B]=berth[3],yaw=Math.atan2(b-B,A-a)
  const w=24.06,base=run(a,b,a+w*Math.cos(yaw),b-w*Math.sin(yaw))
  const s=placed(base,0,depth/2,0,quay-base.datum)
  const model=building(s,{id:'canal-wharf/goods',width:w,depth,eaves,wall:brick,
    roof:{rise,cover:slate},period:'1907',source:'OXWOCPBA figs 8, 10, 26, 28–30',
    inferred:'Storey heights, landing widths, north arcade and pre-infill openings'})
  s.footprint(0,-depth/2,w,depth)
  s.box(0,(floor+eaves)/2,-depth/2,w-.32,eaves-floor,depth-.32,brick)
  s.box(0,floor-.087,-depth/2,w+.12,.174,depth+.12,sill)
  pitch(s,0,eaves,-depth/2,w,depth,rise,slate,brick,[])
  for(const k of sides){
    const plane=face(s,k*w/2,-depth/2,k*Math.PI/2)
    gableFace(plane,{width:depth,base:floor,eaves,rise,wall:brick})
    const f=model.elevation(k<0?'water':'yard',plane,{width:depth,base:floor,top:eaves+rise})
    for(const j of [-1,0,1])for(let l=0;l<2;l++)loft(f,j*3.14,'bay-'+(j+1)+'-'+l,l,!j&&(k<0||!l))
    vent(f,k<0)
    f.box(0,eaves-.084,.024,depth,.165,.18,brick)
    const r=k<0?3.35:1.84,d=.69
    bow(f,'boat-arch',0,r,.57,k<0?1.84:1.73,floor-.174,d,.284)
    for(const side of sides){
      const pier=(u,v,top,bottom=-1.49)=>{
        f.box(side*(u+v)/2,(bottom+top)/2,-d/2,v-u,top-bottom,d,stone)
        if(bottom<0)f.obstacle(side*(u+v)/2,-d/2,v-u,d)
      }
      if(k<0)pier(r,depth/2,floor-.174)
      else{
        pier(r,3.46,floor-.174)
        pier(4.75,depth/2,floor-.174)
        pier(3.46,4.75,floor-.174,2.24)
        f.part('landing-'+(side+1),{kind:'passage',x:side*4.105,y:1.12,width:1.29,height:2.24})
      }
    }
  }
  // Return each arcade into the two end walls. The floor is carried by
  // paired bearers spanning between opposed piers, clear of the boat.
  const bay=(w-1.38)/7,r=1.13
  for(const k of sides){
    const f=model.elevation(k>0?'front':'rear',face(s,0,k>0?0:-depth,k>0?0:Math.PI),{base:floor,skin:true})
    const pier=bay-2*r
    for(let i=-3;i<=3;i++){
      const x=i*bay
      bow(f,'loading-'+(i+3),x,r,1.33,1.006,floor-.174,.84,.204)
      for(let l=0;l<2;l++)loft(f,x,'loft-'+(i+3)+'-'+l,l,i===0)
    }
    for(let i=0;i<=7;i++){
      const u=i===0?.25:i===7?-.25:0
      const x=(i-3.5)*bay+u*pier,b=pier*(u?.5:1)
      f.box(x,.77,-.42,b,2*(floor-.174-.77),.84,stone)
      f.obstacle(x,-.42,b,.84)
      if(k===1)f.box(x,floor-.28,-depth/2,.24,.226,depth-1.68,oak)
    }
    f.box(0,eaves-.084,.078,w+.12,.164,.228,iron)
    for(const x of [-1.55,1.55])f.cyl(x,eaves/2,.127,.065,.065,eaves,iron,8)
    f.box(0,8.9,.58,.19,.204,1.54,oak)
    f.beam(0,8.36,.03,0,8.85,1.09,.105,iron)
    retain(f,'wharf-hoist').cyl(0,8.78,1.24,.118,.118,.074,iron,10,Math.PI/2)
  }
}
