import {placed,retain} from '../core/placement.js'
import {turlOriel,cornerLamp} from './lincolnTurlOriel.js'
import {turlLights,turlLabel} from './lincolnTurlLights.js'
import {turlPassage} from './lincolnTurlGate.js'
import {turlParapet,turlRoof,towerLead,gardenCoping} from './lincolnTurlRoof.js'
import {dormer} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {ivy} from '../landscape/shoots.js'
import {site} from '../core/site.js'
import {facade,facingDepth} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides,slate} from '../architecture/range.js'
import {cuspedHead,piercedTracery} from '../architecture/gothic/tracery.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {revolve,sweep} from '../architecture/geometry/surfaces.js'
import {profile} from '../architecture/geometry/moulding.js'

// Early 1905. Looking north from the garden in POX0064486, POX0070124,
// POX0070126 and Minn POX0104367. POX0065014 looking back across the
// court. NHLE 1369669 dates the crenellation to 1824 and its removal
// from the gate tower to 1966. June 2022 Street View 4JM-ajMJAWfB0pJsgG18bQ
// and GCafqEUlpSSAxH1_KqNtVg for aperture groups and surviving profiles.
const stone='#c9b693',trim='#d7c8a9',wall=material('ashlar',stone)
const frontDepth=.39
const water=profile(-.016,-.068,.0007).projection(.139).drip(.016,.007)
  .projection(.026).ovolo(.007,.007).fillet(.037).weather(.011,.016)
  .weather(.088,.046).projection(-.089).points

function plinth(f,mitres=[0,0]){
  f.moulding({y:.193,profile:[[-.046,-.583],[.12,-.583],[.12,.513],[-.046,.513]],colour:wall,mitres})
  f.moulding({y:.759,colour:trim,profile:water,mitres})
}

function stair(f,id,x,w){
  f.door({id,x,width:w,height:2.362,kind:'boarded',paint:'#423328'})
  turlLabel(f,x,2.509,w,.358)
  f.box(x,.043,.084,w+.177,.121,.349,wall)
}

// POX0423118 (1987–89) against POX0079683 (1830–40). Keep the four
// lights under one label, separate stair lights, flat string broken at
// the heads, plain eaves and eight little dormers. The short north bay
// is adjusted to the retained passage. Early glazing divisions inferred.
function chapelRooms(f,mid){
  const stations=[[36.437,4,4],[39.01,-1,2],[41.28,0,1],[44.53,4,4],
    [47.366,1,1],[50.39,-1,2],[53.08,4,4],[48.793,1,1]]
  for(const [i,[at,n,u]] of stations.entries()){
    const x=mid-at
    if(n<0){
      stair(f,'stair-'+i,x,1.027)
      f.opening({id:'over-stair-'+i,x,y:3.031,width:.483,height:.533,kind:'fixed',lights:2,rows:2})
    }
    for(const [j,count] of [n,u].entries())if(count>0){
      const w=count*.57+.106,base=j?4.652:1.166,head=j?6.529:3.179
      registerWindow(f,{id:'court-'+i+'-'+j,x,base,width:w,groups:[count],
        bar:.083,rail:.094,rows:[{head,grid:{columns:[.5],rows:[.25,.5,.75],gauge:.019}}],
        profiles:{surround:[[-.087,-.09],[-.087,.015],[-.057,.034],[-.032,.034],[-.006,.006]]}})
    }
  }
  f.moulding({y:3.42,profile:water,colour:trim,to:f.w/2})
  plinth(f)
}

// POX0065014. Broad sash under the open upper leaf on the left,
// narrow light hard against the other staircase. Neither elevation
// follows the spacing of the Turl mullions.
function frontRooms(f,mid,north){
  const stations=north?[[7.109,-1,1],[8.61,1,1],[10.57,1,1],[12.81,1,0]]:
    [[21.56,1,0],[23.823,2,2],[25.96,1,1],[27.648,-1,1]]
  for(const [i,[at,n,u]] of stations.entries()){
    const x=mid-at
    if(n<0)stair(f,north?'north-stair':'court-3-0',x,1.067)
    for(const [j,size] of [n,u].entries())if(size>0){
      const y=j?5.62:1.855,w=size===2?1.44:.956,h=j?2.11:1.918
      const id=!north&&i===1&&j?'court-0-1':'court-'+i+'-'+j
      f.opening({id,x,y,kind:'sash',width:w,height:h,lights:size+1,rows:4,trim:'#b8ac98'})
      turlLabel(f,x,y+h/2,w,.417)
    }
  }
}

function court(rear,id,mid,h,depth,rise){
  const north=id==='lincoln/front-north',chapel=id==='lincoln/chapel-west'
  if(chapel)chapelRooms(rear,mid)
  else frontRooms(rear,mid,north)
  const stations=chapel?[35.873,38.412,40.889,43.394,45.927,48.381,50.969,53.435]:
    north?[7.58,10.4,13.25]:[21.58,24.36,27.21]
  const slope=rise*2/depth,d=chapel?.691:.919
  return stations.map(at=>{
    const cut=dormer(rear,{x:mid-at,y:h+d*slope,z:-d,pitch:slope,lift:chapel?1.232:1.347,
      opening:chapel?1.65:1.55,headRise:0,rise:chapel?.715:.657})
    return {...cut,plan:cut.plan.map(([x,z])=>[-x,-depth-z])}
  })
}

function tower(f,rear){
  turlLights(f,[['chamber',0,6.382,2,2.479,1.991]])
  f.opening({id:'niche',kind:'pointed',x:0,y:11.27,width:.869,height:1.839,lights:1,rows:3,rise:.419})
  rear.opening({id:'upper',kind:'tracery',x:0,y:11.32,width:.705,height:1.59,lights:1,rise:.328,bars:0},()=>{
    const mouth=[[-.294,.061],...cuspedHead(0,1.132,.294,.346,5),[.294,.061]]
    piercedTracery(placed(rear,0,0,0,10.525),{width:.705,height:1.59,spring:1.262,rise:.328,
      holes:[{mouth,maxBevel:.026}]},{wall,stone,trim,depth:.136,pitch:.168})
  })
  turlLabel(rear,0,12.115,.705,.351)
  rear.opening({id:'chamber',kind:'sash',x:0,y:6.08,width:1.571,height:2.23,lights:3,rows:4})
  turlLabel(rear,0,7.195,1.571,.472)
  ivy(rear,[[-1.54,7.53,.059,.479,2.99],[.58,9.61,.073,1.319,.55],[1.611,4.56,.077,.491,2.623]])
  // The recesses precede Cox's two figures of 2009. Return the
  // mouldings into an empty, square backed niche. Canopy inferred.
  for(const k of sides){
    const x=k*1.51,g=face(f,x,0),trace=stoneTrace(mouldings(g,820))
    f.aperture({x,width:.693,base:10.42,top:12.06})
    const box=[[-.347,10.42],[-.347,12.06],[.347,12.06],[.347,10.42]]
    const hole=[[-.295,10.473],...cuspedHead(0,11.729,.295,.283),[.295,10.473]]
    trace.plane(wall,.016,box,[hole])
    trace.bevel(wall,hole,.016,hole,-.277)
    trace.plane(reliefColour('#a59172','ashlar'),-.277,hole)
    revolve(g,wall,[[10.16,.113],[10.24,.191],[10.35,.352],[10.368,.36],[10.389,.361],
      [10.389,.392],[10.448,.392],[10.471,.311]],{steps:8,faceted:true,caps:true})
  }
}

// t7qOfah2SdZGapNsj7XNCg, March 2026. Two singles on each floor
// and one above, with a high return pipe between the lower windows.
// Keep the rubbed stone distinct from the smooth Turl face. Grilles
// and rainwater fittings treated as analogues for the earlier fabric.
function laneEnd(model,s,w,h,depth,rise){
  const lane=face(s,-w/2,-depth/2,-pi/2)
  const back=material('weatheredAshlar','#b39d7c')
  gableFace(lane,{width:depth,base:-1,eaves:h,rise,wall:back,thickness:frontDepth})
  const f=model.elevation('lane',lane,{width:depth,base:-1,top:h+rise,wall:back})
  const lights=[['attic',0,8.627,1,1.737,1.049]]
  for(const k of sides){
    const x=k*1.774
    lights.push(['lower-'+k,x,1.969,1,1.846,1.104],['upper-'+k,x,5.639,1,2.183,1.104])
    const g=retain(f,'bars')
    for(const j of [-1,0,1])g.cyl(x+j*.188,1.942,-.111,.011,.011,1.724,'#393937',8)
    for(const y of [1.362,2.361])g.box(x,y,-.121,.909,.026,.019,'#393937')
  }
  turlLights(f,lights)
  plinth(f,[0,1])
  downpipe(retain(f,'lane-pipe'),{path:[[2.068,7.427,.102],[.623,7.326,.102],
    [.537,7.24,.102],[.537,.968,.102],[.537,.754,.22],[.537,.203,.22],[.537,.116,.36]],head:false})
  sweep(f,wall,[[-depth/2,h,.008],[0,h+rise,.008],[depth/2,h,.008]],
    [[-.171,.011],[.057,.011],[.057,.054],[-.029,.108],[-.171,.093]],{closed:true,caps:true})
}

function gardenEnd(model,s,w,h,depth,rise){
  const end=face(s,w/2,-depth/2,pi/2)
  gableFace(end,{width:depth,base:-1,eaves:h,rise,wall,thickness:facingDepth})
  const f=model.elevation('garden',end,{width:depth,base:0,top:h+rise})
  turlOriel(model,end,f)
  gardenCoping(f,h,rise)
  turlLights(f,[['attic',0,9.316,2,1.772]])
}

export function lincolnTurl(){
  const m=placed(site(0,0,465,179),-22.85,-12.67,.288,0)
  function range(id,left,right,setback,depth,h,rise,openings,stacks,count,gate){
    const w=right-left,mid=(left+right)/2,chapel=id==='lincoln/chapel-west',north=id==='lincoln/front-north'
    const s=face(m,setback,mid,-pi/2)
    const model=building(s,{id,period:1905,width:w,depth,eaves:h,wall,
      roof:{kind:rise?'pitched':'flat',rise,cover:slate},
      source:'NHLE 1369669. POX0064486, POX0070124, POX0070126, POX0065014, POX0104365. OS 25-inch street line.',
      inferred:'Stone sections, parapet heights, vault, hinge positions, glazing and court spacing.'})
    s.cut=facade(s,w,h,-1,wall,frontDepth)
    const f=model.elevation('front',s,{base:-1})
    const coreZ=-(depth+frontDepth-facingDepth)/2,coreDepth=depth-frontDepth-facingDepth
    const rear=model.elevation('court',face(s,0,-depth,pi),{base:-1,skin:true})
    for(const [a,b] of gate?[[left,gate.at-1.33],[gate.at+1.33,right]]:[[left,right]]){
      const l=a===left?(north?frontDepth:rise?0:facingDepth):0
      const r=b===right&&(!rise||chapel)?facingDepth:0
      s.box((a+l+b-r)/2-mid,(h-1)/2,coreZ,b-a-l-r,h+1,coreDepth,wall)
      s.block((a+b)/2-mid,-depth/2,b-a,depth)
    }
    if(gate){
      const x=gate.at-mid,top=gate.height
      s.box(x,(h+top)/2,coreZ,2.66,h-top,coreDepth,wall)
      turlPassage(f,rear,{x,depth,height:top,secondary:rise>0})
    }
    plinth(f,[north?1:0,0])
    turlParapet(f,h,count,{flowers:true})
    if(!chapel)turlParapet(rear,h,count)
    if(rise){
      const cuts=court(rear,id,mid,h,depth,rise)
      turlRoof(f,rear,h,depth,rise,stacks.map(x=>x-mid),cuts,chapel)
      if(!north)s.gable(-w/2+.094,h,-depth/2,.188,rise,depth,wall)
      if(!chapel)s.gable(w/2-.094,h,-depth/2,.188,rise,depth,wall)
      if(north)laneEnd(model,s,w,h,depth,rise)
      if(chapel){
        gardenEnd(model,s,w,h,depth,rise)
        cornerLamp(f,w/2-.431)
      }
    }else{
      tower(f,rear)
      for(const k of sides){
        const side=model.elevation('return-'+k,face(s,k*w/2,-depth/2,k*pi/2),{width:depth,base:-1,top:h,skin:true})
        turlParapet(side,h,6,{from:-depth/2+.253,to:depth/2-.253})
        for(const j of sides)side.opening({id:'slit-'+j,x:j*1.38,y:11.668,lights:1,height:1.376,width:.535,kind:'square',bars:0})
      }
      towerLead(f,h,depth)
    }
    const lights=[]
    for(const [i,[at,n]] of openings.entries()){
      const x=at-mid
      for(const [j,y] of [1.969,5.739].entries())lights.push(['bay-'+i+'-'+j,x,y,n,j?2.219:1.846])
    }
    if(chapel)lights.push(['arch-chamber',42.18-mid,5.739,1,2.219])
    turlLights(f,lights)
  }
  range('lincoln/front-north',0,14.605,0,7.3,7.62,3.02,[[2.02,2],[5.77,2],[9.41,2],[12.94,2]],[3.76,10.92],11)
  range('lincoln/gate',14.605,19.895,-.32,7.94,14.51,0,[],[],4,{at:17.25,height:3.59})
  range('lincoln/front-south',19.895,34.63,0,7.3,7.62,3.02,[[21.448,2],[24.592,1],[27.827,1],[32.16,2]],[22.61,28.915],11)
  // OS city inset and POX0423118 suggest the arch may have been
  // several metres nearer the north corner. Keep the surveyed route.
  range('lincoln/chapel-west',34.63,62.46,1.365,7.55,7.91,3.51,
    [[35.897,2],[38.676,1],[44.172,1],[46.72,2],[49.623,1],[52.497,1],[56.337,2],[60.387,2]],
    [36.159,43.66,51.452,59.223],20,{at:41.28,height:3.36})
}
