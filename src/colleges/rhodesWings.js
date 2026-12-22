import {Color} from 'three'
import {bed,shapedGable,bayHead} from './rhodesCarving.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {face,trim,sides,pi} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {projection,stoneLight} from '../architecture/stoneRange.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {sill} from '../architecture/classical/portico.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {ironwork} from '../architecture/railings.js'
import {carving} from '../architecture/ornament/relief.js'
import {mouldings} from '../architecture/nearby.js'
import {facingDepth} from '../core/facade.js'

// High St, July 2026 panoramas 598.42,258.57 and 608.43,255.81.
// Both runs have three-light bows. The outer two sit above projecting
// rustication with a console at each crown. The inner pair have straight hoods.
const stone=new Color('#cdb790'),lead='#696968'
const fascia=profile(-.04).projection(.138).fillet(.036).ovolo(.045,.052)
  .fillet(.06).projection(.046).fillet(.047).weather(.229,.04).points
function scroll(model,id,b,w,dressed,length){
  const gable=projection(model,id,face(b,0,.05),{width:w*.58,base:10.33,top:12.365,depth:.38,wall:dressed})
  shapedGable(b,10.34,w)
  stoneLight(gable,'attic',0,11.35,w*.53,1.98,w<2?2:3)
  for(const k of sides)b.box(k*w*.266,11.417,-length/2,.11,2.123,length,lead)
  const r=w*.282,top=12.435
  // The rear triangle can show where the hip cuts across a dormer.
  mouldings(b,640)(new Color(lead),[-r,top,-length],[r,top,-length],[0,13.04,-length*1.256])
  roofPlanes(b,{faces:sides.map(k=>[[k*r,top,0],[0,13.04,0],[0,13.04,-length*1.256],[k*r,top,-length]]),
    thickness:.087,colour:lead})
}

// Each bow is a solid polygon against the host, including the two
// perpendicular cheeks. The canted lights share its three front chords.
const run=.683,jamb=1.19
function plan(drop,offset=0){
  const r=jamb+offset,d=.205+offset
  return [[-r,-.03],[-r,d],[-1.5*run,d],[-run/2,d+drop],[run/2,d+drop],
    [1.5*run,d],[r,d],[r,-.03]]
}
function fill(b,drop,levels){
  const rings=levels.map(([y,d,sag=drop])=>plan(sag,d).map(([x,z])=>[x,y,z]))
  loft(b,stone,rings,{smooth:false,caps:true,range:1000})
}
function oriel(model,id,b,dressed,outer,f,x){
  const drop=outer?.227:.162,angle=Math.atan(drop/run),z=drop+.205
  const host=outer?b:f
  host.part(id,{kind:'bay',x:outer?0:x,y:7.15,width:3*run,height:3.79,projection:z,lights:3})
  for(const k of [-1,0,1]){
    const plane=face(b,k*run,z-Math.abs(k)*drop/2,k*angle),width=run/Math.cos(k*angle)
    const light=projection(model,id+['-left','-centre','-right'][k+1],plane,
      {width,base:5.49,top:8.664,depth:.46,wall:dressed})
    stoneLight(light,'paired',0,7.08,width-.085,3.12,1)
    if(k)b.box(k*(jamb+1.5*run)/2,7.08,.085,jamb-1.5*run+.008,3.14,.24,dressed)
  }
  // Leave a small rebate in the core where the continuous cornice
  // turns around the sill. Its soffit closes all the way to the wall.
  fill(b,drop,[[4.46,-.012],[4.807,-.012],[4.819,0],[5.314,0],
    [5.35,.028],[5.364,.053],[5.42,.065],[5.431,.108],[5.49,.108],[5.522,-.009]])
  const head=[[8.639,0],[8.673,.033],[8.731,.077],[8.782,.077],[8.81,.096]]
  if(outer){
    fill(b,drop,[...head,[8.847,.096],[8.876,.067],[8.966,.15],[9.026,.15],[9.08,.041]])
    bayHead(b,9.08,2.19,.485)
    course(b,stone,[[-.144,3.82,0],[.144,3.82,0]],profile(-.032).projection(.284)
      .fillet(.257).cavetto(.218,.287).astragal(.048).projection(.057).fillet(.075).points)
  }else{
    // The inner pair pass from a bowed architrave to a straight hood.
    fill(b,drop,[...head,[8.86,.257,0],[8.907,.257,0],[8.981,.341,0],[9.054,.341,0],[9.1,.176,0]])
  }
}

// One mitred rail from the gate to the return. It steps out just once
// at the change of wall plane, with no hidden straight strip behind a bow.
function wingCourses(f,k,step,depth){
  const eaves=[],band=[]
  for(let i=0;i<4;i++){
    const x=(i-1.5)*step,outer=k*x>0,d=outer?.53:0
    if(i===0||i===2){
      band.push([x-step/2,d])
      eaves.push([x-step/2,d])
    }
    const rail=plan(outer?.227:.162)
    for(const [u,z] of rail)band.push([x+u,d+Math.max(0,z)])
    if(i===1||i===3){
      band.push([x+step/2,d])
      eaves.push([x+step/2,d])
    }
  }
  const turn=(rail,depth)=>k<0?rail.unshift([-step*2,-depth]):rail.push([step*2,-depth])
  turn(band,1.54)
  turn(eaves,depth)
  const lower=profile(-.052,0,.004).projection(.109).fillet(.057).projection(.038)
    .fillet(.045).cymaReversa(.074,.094).fillet(.023).projection(.043)
    .fillet(.089).weather(.219,.051)
  course(f,stone,band.map(([x,z])=>[x,4.46,z]),lower.points,{range:1000})
  course(f,stone,eaves.map(([x,z])=>[x,10.128,z]),fascia,{range:1000})
  gutter(f,{path:eaves.map(([x,z])=>[x,10.356,z])})
}

function chimney(f,x,z,w,d,top,wall){
  const base=10.34
  f.box(x,(base+top)/2,z,w,top-base,d,wall)
  const path=[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
  course(f,stone,path.map(([u,v])=>[u,top-.234,v]),fascia,{loop:true})
  f.box(x,top+.029,z,w+.31,.067,d+.31,lead)
  for(const k of sides)f.box(x,top+.064,z+k*d*.228,w*.6,.023,d*.29,'#463f36')
  f.flue(x,top+.083,z)
}

// The Magpie Lane return and the Oriel Street corner turn under the
// hips of the High roof (Earth plan 613,274). Dormer cheeks on the
// hips run in to meet the crossing roof, independently of the front.
function endWall(model,end,k,d,dressed,limestone){
  const west=k===1
  for(const [i,u] of (west?[2.65,5.3,7.18,8.92]:[2.06,4.44,7.81]).entries()){
    const x=k*(u-d/2),w=!i?1.77:1.18
    for(const [j,y] of [2.33,7.03].entries()){
      stoneLight(end,'floor-'+j+'-'+i,x,y,w,2.59,i?2:3)
      sill(end,{x,y:y-1.295,width:w+.173,projection:.114})
    }
  }
  if(west)for(const [i,u] of [5.3,7.18,8.92].entries())
    stoneLight(end,'basement-'+i,u-d/2,.12,.79,1.03,1,0)
  for(const u of [1.69,6.18,8.32]){
    if(!west&&u===6.18)continue
    scroll(model,'return-'+u,face(end,k*(u-d/2),0),u>5?1.79:2.81,dressed,2.26)
  }
  chimney(end,k*(3.89-d/2),-.14,1.16,.782,14.56,limestone)
  const x=k*(.97-d/2)
  downpipe(end,{path:[[x,10.008,.169],[x,1.11,.169],[x,.82,.326],[x,.07,.326]],
    colour:new Color('#737571')})
  if(west){
    const u=.574-d/2
    stoneLight(end,'corner-light',u,2.537,.502,1.79,1,0,{kind:'segmental',rise:.248})
    for(let i=0;i<7;i++)end.box(u+.64,1.293+.475*i,.02,.674,.441,.085,dressed)
    const corner=face(end,-d/2-.276,.04,-pi/4)
    corner.box(0,3.934,-.074,.675,.726,.493,dressed)
    shield(corner,{y:3.92,z:.169,size:.66,colour:'#bca37f'})
    for(const j of sides)corner.ball(j*.298,4.162,.167,.126,.152,.099,trim)
  }
}

export function wing(id,s,n,d,outer,evidence,dressed,limestone,cover){
  const width=s.w,rise=outer?3.38:2.25,eaves=10.34,base=-1.42,k=outer||-1
  const hip=outer?3.3:2.91
  const model=building(s,{...evidence,id:'high-street/95-101/'+id,depth:d,width,eaves,base,wall:limestone,
    bays:n,storeys:[2.18,7.27,11.35],roof:{kind:'hipped',cover,rise}})
  s.block(0,-d/2,width,d)
  s.box(-k*facingDepth/2,(eaves+base)/2,-d/2,width-facingDepth,eaves-base,d-2*facingDepth,limestone)
  const f=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true})
  const end=model.elevation(k<0?'left-gable':'right-gable',face(s,k*width/2,-d/2,k*pi/2),
    {width:d-2*facingDepth,skin:true})
  const ends={[k]:end}
  roofPlanes(s,{wings:[{x:0,y:eaves,z:-d/2,width,depth:d,rise,hip:k<0?[hip,0]:[0,hip]}],
    thickness:.106,colour:cover})
  const step=width/n
  if(!outer){
    gutter(f,{path:[[-width/2,10.363,.115],[width/2,10.363,.115]]})
    bed(f,10.138,width)
    bed(f,4.558,width)
    // Close the north slope against the hip of the main range.
    s.gable(width/2-.092,eaves,-d/2,.184,rise,d,limestone)
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*step
      for(const [j,y] of [2.41,7.06].entries())stoneLight(f,'bay-'+(i+1)+'-'+j,x,y,2.35,2.74,4)
      chimney(f,x-step*.38,-.327,.91,.764,13.83,limestone)
    }
    downpipe(f,{path:[[0,10.051,.145],[0,4.999,.145],[0,4.84,.373],[0,4.552,.373],[0,4.34,.145],[0,.05,.145]]})
    for(const [j,y] of [2.43,7.02].entries())stoneLight(end,'floor-'+j,0,y,2.63,2.65,4)
    bed(end,10.136,d)
    return {model,rear,ends}
  }
  wingCourses(f,k,step,d)
  endWall(model,end,k,d,dressed,limestone)
  for(const z of [-2.81,2.81-d])chimney(f,k*2.49,z,.835,1.36,14.63,limestone)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step,projecting=x*k>0,bay='bay-'+(i+1)
    const b=projecting?projection(model,bay,face(f,x,.53),
      {width:step,base,top:10.335,depth:.54,wall:dressed}):face(f,x,0)
    if(projecting)b.obstacle(0,-.234,step,.588)
    const r=projecting?.894:1.096,spring=projecting?2.798:2.86,y=projecting?2.535:2.392
    const h=2*(spring+r-y-.017),foot=y-h/2
    jointedArch(face(b,0,.078),{width:2*r,spring,band:.293,depth:.219,base:foot,
      count:13,rows:5,tolerance:.007,range:640})
    stoneLight(projecting?b:f,projecting?'ground':bay+'-ground',projecting?0:x,y,2*r-.034,
      h,3,1,{kind:'segmental',rise:r-.017})
    sill(b,{width:2*r+.615,y:foot+.004,style:'victorian',returns:.1})
    for(const side of sides)for(let j=0;j<6;j++){
      const half=step/2,u=r+.251
      b.box(side*(u+half)/2,1.018+j*.525,.015,half-u-.019,.497,.062,limestone)
    }
    oriel(model,bay+'-oriel',b,dressed,projecting,f,x)
    scroll(model,bay+'-gable',b,step*.88,dressed,2.24*d/(2*rise)+(projecting?.53:0)+.13)
  }
  // The basement grilles and area rail stop at the break in the wall.
  const from=k<0?0:-2*step
  ironwork(f,{x:from,z:.66,width:2*step,height:.91,rails:[.23,.69,.79],spacing:.137})
  for(let i=0;i<=4;i++){
    const x=from+i*step/2
    f.cyl(x,.51,.66,.041,.048,1.02,'#373633',8)
    f.cyl(x,1.04,.66,.01,.071,.17,'#373633',6)
  }
  for(const i of [.5,1.5]){
    const x=from+i*step
    stoneLight(f,'area-'+i,x,.16,1.65,.82,3,0)
  }
  const centre=-k*step
  f.cyl(centre,2.637,.166,.173,.191,3.674,trim,16)
  for(let j=0;j<3;j++)f.box(centre,1.44+j*.87,.192,.421,.386,.414,dressed)
  for(const [y,w] of [[4.146,.513],[.711,.618]]){
    const r=w/2
    f.box(centre,y+.116,.107,w-.014,.234,.255,dressed)
    course(f,stone,[[centre-r,y,-.01],[centre-r,y,.258],[centre+r,y,.258],[centre+r,y,-.01]],fascia)
  }
  const u=k*(width/2-.264)
  for(let j=0;j<16;j++)f.box(u,.35+j*.608,.551,j%2?.56:.716,.555,.202,dressed)
  if(k===1){
    const x=width/2-step
    f.box(x,3.21,.594,.746,.833,.191,dressed)
    // Painted arms above the paired windows. The small charges are indicative.
    shield(f,{x,y:3.21,z:.689,size:.593,colour:'#934c45'})
    const arms=carving(f,{x,y:3.21,z:.769,colour:'#49686a'})
    arms.slab([[0,.296],[.268,.296],[.25,-.09],[.183,-.178],[0,-.289]],0,.013)
    const gilt=carving(f,{x,y:3.21,z:.788,colour:'#ccab70'})
    for(const j of sides){
      gilt.tube([[-.14-j*.091,.235,0],[-.14+j*.091,-.144,0]],.016)
      for(const y of [-.013,.201])gilt.oval(.133+j*.062,y,0,.037,.047,.014,6)
    }
    gilt.tube([[0,-.251,0],[0,.269,0]],.014)
  }
  return {model,rear,ends}
}
