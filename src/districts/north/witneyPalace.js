import {ironwork} from '../../architecture/railings.js'
import {hippedRange} from '../../architecture/hipped.js'
import {hoodMould} from '../../architecture/hood.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,wall,pitch,stack,pi,sides,trim,oak,lead,pane} from '../../architecture/range.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {hedge} from './duckWest.js'
import {path,parcel,lawn,gravel,oval} from '../../landscape/cover.js'

const stone='#c5b79d',tile='#796f60',dress=material('ashlar','#d4c5aa')

const rectorySite={period:1913,wall:dress,source:'OS SP3509S parcel 29, EA SP35NE, NHLE 1212211, POX0570074 (1964)',
  inferred:'Dimensions of sash boxes and dormers, rear lights and carved detail.'}
const mountSite={period:1913,wall:dress,source:'OS SP3509S parcel 24, EA SP35NE, POX0442550/55/56/59 (1982)',
  inferred:'Bay spacing and openings beyond the porch, roof junction and stack positions.'}
const flat={rise:0,cover:lead}

function sash(f,x,y,w,h,lights=2,rows=2){
  f.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:w,height:h,lights,rows})
  hoodMould(f,{x,spring:y+h/2,radius:w/2+.08,rise:.18,thickness:.14,colour:trim})
  for(const k of sides)f.box(x+k*(w/2+.08),y,.066,.15,h,.15,trim)
}

// OS SP3509S parcel 29. NHLE 1212211, 1053057. POX0570074 (1964)
// shows the ashlar house despite the catalogue's Church Green address.
// EA SP35NE ridge 12 m, stack tops 14 m. Arms reduced to shield relief.
// Coach entry blocking date uncertain. Yard ranges inferred from plan.
function rectory(){
  const f=run(-15417,-2729,-15418.5,-2743)
  const {front,rear,left:south,right:north}=hippedRange({...rectorySite,id:'witney/old-rectory',
    depth:12.7,eaves:8.16,roof:{rise:3.84,cover:tile}},f)
  for(const k of sides){
    f.box(k*3.1,11.91,-6.35,2.43,4.18,.89,stone)
    f.box(k*3.1,13.95,-6.35,2.68,.22,1.08,trim)
  }
  for(const p of [front,rear]){
    p.box(0,4,.09,f.w,.2,.24,trim)
    for(const k of sides)p.box(k*6.62,3.88,.047,.59,7.84,.132,dress)
    for(const x of [-5.22,-2.61,0,2.61,5.22]){
      if(x)sash(p,x,2.03,1.41,2.42,1)
      if(x||p===front)sash(p,x,5.66,1.41,2.32)
      p.box(x,7.62,.064,1.67,.54,.17,trim)
    }
    for(const x of [-2.45,0,2.45]){
      const dormer=face(p,x,-1.27)
      dormer.box(0,8.68,-1.07,1.46,1.56,2.14,stone)
      dormer.box(0,8.82,.03,1.16,1.05,.09,pane)
      for(const u of [-.58,-.19,.19,.58])dormer.box(u,8.82,.09,.06,1.11,.08,trim)
      pitch(face(dormer,0,-1.11,pi/2),0,9.46,0,2.35,1.57,.57,tile,stone)
    }
  }
  front.door({id:'entrance',width:1.34,height:2.32,sill:.1,fanlight:'square',fanHeight:.54,paint:oak})
  front.box(0,3.1,.178,1.892,.169,.45,trim)
  front.box(0,3.52,.15,.51,.51,.22,trim,0,pi/4)
  rear.opening({kind:'fan',id:'stairs',x:0,y:4.03,width:1.64,height:4.18})
  for(const p of [south,north]){
    p.box(0,4,.09,12.7,.2,.24,trim)
    for(const x of [-4.52,-1.53,1.53,4.52])sash(p,x,5.66,1.41,2.32)
  }
  for(const x of [-4.18,4.18]){
    const {front:bay,left,right}=hippedRange({...rectorySite,id:'witney/rectory-bay-'+(x<0?'west':'east'),
      inferred:'Bay projection and division of tripartite lights.',
      from:south.survey(x-2,2.03),to:south.survey(x+2,2.03),depth:2.03,eaves:3.62,roof:flat})
    for(const u of [-1.18,0,1.18])sash(bay,u,1.89,u===0?1.37:.81,2.27,1)
    for(const p of [left,right])sash(p,0,1.89,1,2.27,1)
  }
  const coach=run(-15424,-2745.6,-15424.8,-2761.8)
  const {front:yard}=hippedRange({...rectorySite,id:'witney/rectory-coach-house',
    inferred:'Date of blocked opening and arrangement of adjoining service doors.',
    depth:6.68,eaves:5.81,roof:flat},coach)
  yard.box(-3,1.38,.032,3.11,2.86,.09,stone)
  hoodMould(yard,{x:-3,spring:2.81,radius:1.61,rise:.38,thickness:.18,colour:trim})
  sash(yard,-3,4.42,1.26,1.49,3,2)
  yard.box(-3,5.34,.17,.29,.41,.3,trim)
  yard.door({id:'coach',x:3,width:2.72,height:2.42,sill:.1,kind:'boarded',paired:true,paint:oak})
  sash(yard,3,4.42,1.26,1.49,3,2)
  wall(-15411.8,-2782,-15408.53,-2739.23,2.06)
  wall(-15408.12,-2735.19,-15405.54,-2706,1.86)
  wall(-15405.54,-2706,-15396.5,-2669,1.58)
  wall(-15408.12,-2735.19,-15413.3,-2734.65,1.78)
  wall(-15413.3,-2734.65,-15413,-2729.72,1.78)
  wall(-15413,-2729.72,-15417,-2729.28,1.78)
  path([[-15404,-2737.62],[-15408.32,-2737.21],[-15417.75,-2736]],2.81)
  const gate=run(-15408.12,-2735.19,-15408.53,-2739.23)
  for(const k of sides){
    const x=k*gate.w/2
    gate.box(x,1.07,0,.82,3.48,.82,dress)
    gate.block(x,0,.82,.82)
    gate.box(x,2.72,0,1,.23,1,trim)
    gate.cyl(x,3,0,0,.69,.39,trim,4,0,0,pi/4)
    ironwork(gate,{x:x-k*.43,z:-.39,width:1.58,height:1.92,spacing:.14,rails:[.22,1.65,1.83],fold:1})
  }
}


// OS SP3509S parcel 24, c.1913. NHLE 1018654: site of the Bishop's
// Palace beneath house and grounds, before the 1984 excavation.
// POX0442550/55/56/59 (1982) porch, sashes and garden; EA SP35NE T-shaped ridge
// 9.58 m. Bay spacing, service roofs, planting and boundary heights inferred.
function mount(){
  const f=run(-15279,-2782,-15279,-2770)
  const {front:west,rear:east,left:north}=hippedRange({...mountSite,id:'witney/mount-house',
    depth:9.9,eaves:7.13,roof:{rise:2.45,cover:tile,extendRight:7.95}},f)
  west.box(0,7.31,-.09,12,.55,.27,stone)
  west.box(0,7.59,-.09,12,.11,.39,trim)
  west.box(0,3.62,.05,12,.17,.24,trim)
  for(const p of [west,east,north]){
    for(const x of [-3.63,0,3.63]){
      if(x||p===north)sash(p,x,1.76,1.38,2.19,1)
      sash(p,x,5.1,1.34,1.99,1)
    }
  }
  for(const p of [west,east]){
    p.door({id:'entrance',width:1.33,height:2.24,sill:.1,fanlight:'square',fanHeight:.54,paint:oak})
    p.box(0,3.02,.178,1.882,.169,.45,trim)
  }
  for(const k of sides){
    west.cyl(k*1.22,1.48,.86,.16,.21,2.98,trim,12)
    west.box(k*1.22,2.88,.86,.51,.25,.51,stone)
    west.block(k*1.22,.86,.35,.35)
    stack(f,-2.62,8.86,-4.95+k*2.68,3,stone)
  }
  west.box(0,3.12,.61,3.17,.34,1.63,trim)
  pitch(face(west,0,.69,pi/2),0,3.29,0,1.52,3.27,.58,lead,trim)
  const wing=run(-15282,-2762,-15267,-2762)
  const {front:garden,left,right}=hippedRange({...mountSite,id:'witney/mount-garden-wing',
    depth:8,eaves:7.13,roof:{rise:2.45,cover:tile}},wing)
  for(const y of [1.76,5.1]){
    for(const x of [-5.91,-2.95,0,2.95,5.91])sash(garden,x,y,1.36,2.09,1)
    for(const end of [left,right])for(const x of [-1.9,1.9])sash(end,x,y,1.36,2.09,1)
  }
  for(const k of sides)stack(wing,k*4.15,9.12,-4,3,stone)
  path([[-15345,-2798],[-15332,-2801],[-15315,-2795],[-15290,-2781],[-15279,-2776]],3.56)
  for(const [a,b,A,B,d,h] of [
    [-15249,-2704,-15253,-2732,7.1,3.78],
    [-15253,-2732,-15254,-2740,9.05,4.39],
    [-15254,-2740,-15259,-2771,4.39,3.41],
    [-15265,-2777,-15251,-2778,6,3.76]
  ]){
    const {front:p}=streetRange({id:'witney/mount-yard-'+(-b),period:1913,from:[a,b],to:[A,B],
      source:'OS SP3509S parcel 24, east service court',inferred:'Roof form, heights and openings.',
      depth:d,eaves:h,wall:material('rubble',stone),roof:{rise:1.92,cover:tile}})
    p.door({id:'yard-door',width:2.85,height:2.42,sill:.1,kind:'boarded',paired:true,paint:oak})
    const n=Math.floor(p.w/8)
    for(let i=1;i<=n;i++)for(const k of sides){
      const x=k*i*p.w/(2*n+1)
      p.opening({id:'yard-'+x,kind:'fixed',x,y:1.97,width:1.24,height:1.21,
        lights:4,rows:1,trim:material('paint',oak)})
      p.box(x,2.67,.05,1.55,.18,.25,trim)
    }
  }
  wall(-15341,-2795,-15333,-2758,1.64)
  wall(-15333,-2758,-15317,-2712,1.64)
  wall(-15317,-2712,-15249,-2723,1.56)
  wall(-15321,-2698,-15242,-2706,1.31)
}

// OS SP3509S parcel 29. POX0440510 and POX0440512 (undated)
// show a tall conifer and broad crowns between house and church.
// POX0122743 (1825) and POX0570074 (1964) bracket the walled forecourt.
// Keep the centre of the lawn and the gate-to-door axis clear. Tree
// groups, heights and the treatment of the field boundary are inferred.
function rectoryGarden(g){
  tree(g,-15420,-2711,16.4,0,true)
  for(const p of [
    [-15411.6,-2725.8,7.8],[-15413.5,-2752,10.9],[-15418,-2764,7.2],
    [-15439,-2728,11],[-15435,-2719,8],[-15412,-2701,9],
    [-15420,-2687,12],[-15413,-2681,7.6],[-15417,-2674,10.5],
    [-15434,-2671,13.8],[-15462,-2666,8.3],[-15469,-2668,10],
    [-15481,-2710,12],[-15486,-2717,8.2],[-15475,-2738,9],
    [-15465,-2748,12.3],[-15456,-2751,8],[-15440,-2751,10.3]
  ])broadleaf(g,...p,true)
  hedge([[-15487,-2746],[-15491,-2700],[-15481,-2665]],1.32)
  hedge([[-15478,-2661],[-15453,-2665],[-15429,-2669]],1.02)
}

// Mount House, OS parcel 24. POX0170204 looks across the Green to
// the trees behind the almshouses. POX0442553/56/57/59 (1982) show
// the open lawn, perimeter hedge, large spreading trees and curved
// borders. The 1913 planting pattern and bed positions are conjectural.
function mountGarden(g){
  for(const p of [
    [-15328,-2785,9],[-15322,-2777,13],[-15326,-2766,11.8],
    [-15324,-2759,8.4],[-15316,-2756,14.5],[-15305,-2752,12],
    [-15297,-2754,7],[-15316.4,-2734,12],[-15312,-2723,10],
    [-15304,-2720,7.6],[-15292,-2722,11.7],[-15284,-2724,8.6],
    [-15267,-2731,9],[-15262,-2745,10.8],[-15288,-2795,10],
    [-15280,-2798,8.4],[-15269,-2796,13.1],[-15263,-2792,8.9]
  ])broadleaf(g,...p,true)
  hedge([[-15322,-2743],[-15313,-2715],[-15287,-2719],[-15262,-2723]],1.35)
  hedge([[-15296,-2801],[-15279,-2802],[-15262,-2802]],1.53)
  const border={colour:'#647637',height:.33,priority:4}
  oval(-15297,-2779,4.7,1.21,.48,border)
  oval(-15290,-2785,3.48,1.19,.48,border)
  oval(-15303,-2751,5.6,1.66,-.19,border)
}

export function witneyPalace(g){
  // OS lawns, gravel approaches and peripheral planting. Tree locations approximate.
  parcel([[-15492,-2752],[-15411,-2765],[-15405,-2706],[-15397,-2669],
    [-15478,-2657],[-15493,-2700]],lawn)
  parcel([[-15424,-2761],[-15411,-2761],[-15408,-2735],[-15418,-2734]],gravel)
  parcel([[-15341,-2795],[-15315,-2802],[-15255,-2803],[-15249,-2723],
    [-15317,-2712],[-15333,-2758]],lawn)
  parcel([[-15286,-2786],[-15267,-2786],[-15267,-2769],[-15285,-2769]],gravel)
  rectoryGarden(g)
  mountGarden(g)
  rectory()
  mount()
}
