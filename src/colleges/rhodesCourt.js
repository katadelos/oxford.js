import {consoleBracket} from '../architecture/ornament/relief.js'
import {Color} from 'three'
import {face,pi,sides,trim} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {stoneLight,projection} from '../architecture/stoneRange.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {sill,pediment} from '../architecture/classical/portico.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {cap} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {shield} from '../architecture/ornament/sculpture.js'

// Third Quad, Earth at 613,274, headings 347°, 257° and 77°. Two arched
// bays each side of the gate, straight gables, leaded west stair and a
// smaller canted bay against the timber range. Stair levels, heraldry,
// moulding sections and openings under the tree canopy are estimates.
const wall=material('weatheredAshlar','#c6b596'),dress=new Color('#d3bf99')
const ledge=profile(-.04,0,.004).projection(.134).fillet(.045).ovolo(.062,.064)
  .projection(.044).fillet(.063).weather(.24,.047).points
const cornice=profile(-.04,0,.004).projection(.121).fillet(.041).cavetto(.087,.086)
  .fillet(.039).projection(.072).drip(.044,.02).fillet(.089).cymaRecta(.072,.08).weather(.356,.05).points
function bands(f,path,levels){
  for(const [y,shape=ledge] of levels)course(f,dress,path.map(([x,z])=>[x,y,z]),shape)
}
function light(f,id,x,y,w,h,n,bars=1){
  stoneLight(f,id,x,y,w,h,n,bars,{trim:wall})
  sill(f,{x,y:y-h/2+.025,width:w+.18,style:'victorian'})
  bands(f,[[x-w/2-.1,0],[x+w/2+.1,0]],[[y+h/2-.02]])
}

// One rail defines all the facets, their cut window skins, cornice returns
// and roof. This also works for the narrower oriel over the gate.
function facets(f,rail,base,top,levels,emit){
  for(let i=1;i<rail.length;i++){
    const [a,b]=rail[i-1],[x,z]=rail[i],width=Math.hypot(x-a,z-b)
    const g=f.elevation('facet-'+i,face(f,(x+a)/2,(z+b)/2,Math.atan2(b-z,x-a)),
      {width,wall,base,top,skin:true})
    emit(g,i,width)
  }
  bands(f,rail,levels)
  if(base>0)cap(mouldings(f,640),dress,rail.map(([x,z])=>[x,base,z]))
  roofPlanes(f,{faces:[rail.map(([x,z])=>[x,top,z])],thickness:.098,colour:'#777c81',seams:false})
}

function westStair(rear){
  const f=face(rear,-rear.w/2-1.32,-2.13,-pi/2)
  f.elevation=rear.elevation
  const d=rear.w+1.32
  const rail=[[-2.52,-d],[-2.52,-.94],[-1.58,0],[1.58,0],[2.52,-.94],[2.52,-d]]
  f.footprintPolygon(rail)
  f.obstacle(0,-(d+.94)/2,5.04,d-.94)
  f.obstacle(0,-.47,3.16,.94)
  facets(f,rail,-1,12.62,[[.45],[4.52],[8.92],[11.79,cornice],[12.41]],(g,i,w)=>{
    const n=i===3||i===5?2:1
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*w/n
      for(const [l,y] of [2.54,6.84,10.44].entries())
        if(i!==1||l===2)light(g,'stair-'+j+'-'+l,x,y,.62,l===2?2.04:2.67,1,1)
    }
  })
  // Lead standing seams across the flat crown.
  for(let i=-3;i<=3;i++)f.beam(i*.62,12.626,-d,i*.62,12.626,-Math.max(.02,Math.abs(i*.62)-1.58),.034,'#777c81')
}

function gable(model,f,id,x,step,h=2.2,rise=1.05){
  const y=10.34+h
  const w=step*.82,r=w/2,g=face(f,x,.093)
  const attic=projection(model,id,g,{width:w,base:10.34,top:y,depth:.35,wall})
  stoneLight(attic,'attic',0,10.34+h/2,w*.72,h-.4,3)
  pediment(g,{width:w+.06,y,rise,depth:.36})
  // Cheeks run into the slate, and the two pitches meet the main roof
  // along the diagonal valleys rather than ending in open gable screens.
  const run=h/.698+.1,ridge=run+rise/.698
  for(const k of sides)g.box(k*(r-.065),10.34+h/2,-run/2,.13,h,run,'#777574')
  roofPlanes(g,{faces:sides.map(k=>[[k*r,y,0],[0,y+rise,0],[0,y+rise,-ridge],[k*r,y,-run]]),
    thickness:.11,colour:'#626168'})
}
function courtBays(model,f,k){
  const step=(f.w-(k<0?8.14:6.44))/2
  const start=-k*f.w/2,end=start+2*k*step
  const rail=[[Math.min(start,end),0],[Math.max(start,end),0]]
  bands(f,rail,[[.52],[4.63,cornice],[9.64,cornice],[10.16]])
  gutter(f,{path:rail.map(([x])=>[x,10.34,.13])})
  for(let i=0;i<2;i++){
    const x=start+k*(i+.5)*step,r=(step-.59)/2
    jointedArch(face(f,x,.169),{width:2*r,spring:3.18,rise:1.04,band:.269,depth:.234,
      count:13,rows:6,base:.72,tolerance:.01})
    stoneLight(f,'arcade-'+i,x,2.506,2*r-.036,3.392,4,1,{kind:'segmental',rise:1.022})
    sill(f,{x,y:.827,width:2*r+.16,style:'victorian'})
    light(f,'chamber-'+i,x,7.21,step*.63,2.89,3)
    gable(model,f,'quad-gable-'+i,x,step)
  }
  const x=start+k*step
  downpipe(f,{path:[[x,10.03,.326],[x,9.39,.326],[x,9.19,.12],[x,5.28,.12],
    [x,5.04,.358],[x,4.43,.358],[x,4.14,.234],[x,.22,.234],[x,.107,.384]]})
}
export function courtWing(id,model,rear){
  if(id==='oriel-street')return westStair(rear)
  if(id!=='magpie-lane')return courtBays(model,rear,id==='west'?-1:1)
  const w=rear.w,a=w/2,b=a-4.48
  const rail=[[b,0],[b+.86,.83],[a-1.19,.83],[a-.33,0]]
  facets(rear,rail,-1,9.78,[[.49],[3.42],[6.49],[9.36,cornice]],(g,i)=>{
    for(const [j,y] of [2.02,5.07,8.08].entries())
      light(g,'light-'+j,0,y,i===2?1.97:.78,2.09,i===2?3:1)
  })
  rear.footprintPolygon(rail)
  rear.obstacle((a+b-.33)/2,.415,a-b-1.19,.83)
  historicDoor(rear,{id:'stair-door',x:-a/2,sill:.14,width:1.57,height:3.13,
    head:'segmental',kind:'panelled',paired:true,columns:1})
  jointedArch(face(rear,-a/2,.214),{width:1.64,spring:2.97,rise:.32,base:.06,
    band:.25,depth:.25,count:9,rows:6})
  light(rear,'chamber',-a/2,7.17,2.52,2.93,3)
  bands(rear,[[-a,0],[b,0]],[[4.6],[9.64,cornice]])
  for(const k of sides)gable(model,rear,'quad-gable-'+k,k*a/2,3.85,1.57,.58)
}

export function courtGate(f){
  jointedArch(face(f,0,.214),{width:3.28,spring:2.85,rise:1.5,band:.317,depth:.275,
    base:-.24,count:15,rows:6})
  const rail=[[-3,0],[3,0]]
  bands(f,rail,[[4.81,cornice],[9.64,cornice],[13.84,cornice]])
  for(const k of sides){
    for(let i=0;i<6;i++)f.box(k*2.48,.21+i*.736,.08,.98,.652,.334,wall)
    light(f,'flank-'+k,k*2.21,11.86,.78,2.32,1)
  }
  const bay=[[-2.36,0],[-1.47,.72],[1.47,.72],[2.36,0]]
  facets(f,bay,5.16,9.56,[[5.16],[5.52],[8.89],[9.18,cornice]],(g,i)=>{
    light(g,'light',0,7.24,i===2?2.62:.82,2.94,i===2?4:1)
  })
  for(const k of sides)consoleBracket(f,{x:k*1.39,y:4.13,z:.07,size:.93,colour:'#c6b18c'})
  bands(f,bay,[[4.985,profile(-.22).projection(.056).ogee(.143,.135).fillet(.048).points]])
  light(f,'upper',0,11.86,2.82,2.32,4)
  pediment(f,{width:6.07,y:14.26,rise:1.56,z:.264,depth:.52})
  shield(f,{x:0,y:14.88,z:.25,size:.85,colour:trim})
}
