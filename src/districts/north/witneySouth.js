import {pairedTerrace} from '../../architecture/terrace.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {plot,light,entry,stone,wood} from './witneyShops.js'
import {mullions,eavesLine,caseMould,ledge} from './witneyDressings.js'
import {gableRange} from './witneyExchange.js'
import {run,face,pitch,stack,arch,wall,slate,trim,pi,sides} from '../../architecture/range.js'
import {broadleaf,standard} from '../../landscape/trees.js'
import {industrialFlue} from '../../architecture/industrial.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {hedge} from './duckWest.js'

// Witney, OS 25-inch SP3509, EA metre DSM/DTM. The Crofts:
// Paul Curran, 16TC-PHS pp.4–5, built c.1887–93. Rubble walls,
// stone stacks, rafter tails, paired gables behind Nos.16 and 18.
// House divisions from the plate. Applied details and window types
// extrapolated between plots, omitting modern driveways and garages.
const lime='#bbaa8f',ash='#ccb99a',dun='#af9f84',red='#944f37'
const timber='#553a29',iron='#393635',green='#39584a',tile='#837464'

function terrace(a,b,A,B,n,d,h,r,c,wing,depth){
  const f=run(-a,-b,-A,-B)
  const id='crofts-'+Math.round(a)+'-'+Math.round(b)
  const w=f.w/n,wall=material(c===red?'brick':'rubble',c)
  const field=a===15738.96
  const spec=plot(id,[-a,-b,-A,-B],d,h,r,wall,slate,'16TC-PHS pp.1,3–4,10–11')
  spec.inferred='Terrace and back wing divisions from OS. Colours, back doors and shared stacks interpreted.'
  const {front,rear,plots}=pairedTerrace(f,{...spec,base:-1.42,width:f.w,houses:n,
    doorInset:field?.736:w*.232,windowFraction:field?.192:.174,firstHand:field?-1:1})
  for(const {id:house,index:j,x,hand:k,door,window:u,party} of plots){
    const pair=field&&(j===1||j===2),sash=c===red||w>5.72
    entry(front,house+'-door',door,.932,2.047,pair?'#232729':c===dun?timber:green)
    if(pair){
      // Nos 16 and 18. The transom survives downstairs. The upper
      // case and the glass pattern predate the photographs only by inference.
      mullions(front,house+'-cross',u,1.618,1.39,1.691,2,{cross:true})
      light(front,house+'-upper',u,h-1.106,1.642,1.265,3,2,'casement')
      caseMould(front,u,h-1.738,1.642,h-.473)
      front.box(door,2.731,.038,1.48,.193,.191,ash)
    }else{
      const type=sash?'sash':'casement',size=sash?1.386:1.518
      light(front,house+'-front',u,1.602,size,1.626,sash?2:3,3,type)
      light(front,house+'-upper',u,h-1.16,size-.065,1.389,sash?2:3,3,type)
      if(w>5.1)light(front,house+'-stair',door,h-1.16,.837,1.303,2,3,type)
      for(const y of [2.508,h-.379])front.box(u,y,.067,size+.336,.158,.191,c===dun?timber:ash)
    }
    if(!field||pair){
      light(rear,house+'-bed',-u,h-1.125,1.193,1.262,2,2,'casement')
      light(rear,house+'-scullery',-u,1.554,1.247,1.431,2,3,'casement')
    }
    if(party!==null){
      const top=h-.283,span=field?4.798:w*1.068
      const t=face(f,party,-d-wing,pi)
      t.w=span
      const returns=gableRange(t,{id:id+'-return-'+j,depth:wing,eaves:top,rise:r*.774,wall,
        source:spec.source,inferred:'Paired rear gables. Former door in side of No.16, matching door inferred opposite.'}).returns
      for(const [i,side] of returns.entries()){
        const sign=i?-1:1
        entry(side,'kitchen',sign*wing*.246,.879,2.084,timber,null,'boarded')
        if(wing>=3.46)light(side,'wash',-sign*wing*.186,1.51,1.076,1.26,2,2,'casement')
        light(side,'chamber',-sign*wing*.127,top-1.047,1.07,1.211,2,2,'casement')
      }
      stack(f,party,top+r*.774-.21,-d-wing*.84,2,c)
    }
    if((field?j===1||j===3:j%2===0))stack(f,x-w*.39,h+r-.36,-d/2,3,c)
    if(depth){
      const z=depth-.18
      f.box(u,.15,z,w*.592,1.039,.26,c)
      f.box(u,.74,z,w*.592+.12,.17,.34,ash)
      f.obstacle(u,z,w*.592,.26)
      path([f.survey(door,0),f.survey(door,depth)],1.12)
    }
  }
  eavesLine(front,h)
  for(let x=.17-f.w/2;x<f.w/2;x+=.48)f.box(x,h-.182,.122,.084,.125,.39,timber)
}

function crofts(){
  terrace(15732.11,2999.31,15731.7,2986.81,2,7.41,5.83,2.68,ash,4.81,1.36)
  terrace(15731.42,2981.41,15731.04,2953.56,6,7.19,5.42,2.33,lime,5.36,1.27)
  terrace(15731.62,2942.79,15731.26,2920.3,4,7.64,5.77,2.57,dun,4.81,1.04)
  terrace(15729.71,2919.96,15729.13,2900.72,4,7.73,5.72,2.41,lime,4.06,1.82)
  terrace(15737.46,2858.47,15738.46,2897.44,8,7.12,5.59,2.52,lime,3.84,0)
  terrace(15738.61,2897.52,15738.9,2919.89,4,7.43,5.37,2.39,dun,3.51,0)
  terrace(15738.96,2920.03,15739.27,2936.57,4,6.91,5.41,2.36,ash,4.71,0)
  terrace(15723.76,2837.86,15723.61,2805.83,6,8.08,5.71,2.59,lime,5.61,1.04)
  terrace(15723.55,2805.54,15723.47,2782.34,4,8.21,5.83,2.51,ash,4.17,1.29)
  terrace(15721.96,2758.62,15721.47,2719.71,8,8.12,5.69,2.37,lime,4.49,2.33)
  terrace(15629.29,2868.91,15651.88,2868.64,4,7.17,5.92,2.47,red,4.01,1.83)
  // Plot 33. The paired houses face east across the track. The
  // first two pairs have unusually long, narrow back projections.
  terrace(15614.44,2684.32,15619.43,2697.49,2,8.69,5.78,2.73,lime,10.12,2.94)
  terrace(15608.69,2669.61,15613.28,2681.59,2,8.77,5.84,2.81,ash,10.88,2.99)
  terrace(15602.49,2654.97,15607.11,2666.93,2,8.63,6.12,2.95,red,4.24,2.85)
  terrace(15596.39,2639.52,15600.92,2651.84,2,8.31,5.92,2.79,lime,4.16,2.78)
}

function shed(x,z,X,Z,d,h,r,c=lime,material=slate){
  const f=run(-x,-z,-X,-Z)
  const tower=c===red,wall={role:tower?'brick':'rubble',tint:c}
  const id=tower?'brewhouse':'south-'+Math.round(x)+'-'+Math.round(z)
  const spec=plot(id,[-x,-z,-X,-Z],d,h,r,wall,material)
  spec.inferred='SP3509. Taking-in bays and lintels interpreted. Brewery heights and machinery uncertain.'
  const {front,rear,ends}=streetRange({...spec,gableEnds:tower?sides:undefined},f)
  const n=Math.max(1,Math.floor(f.w/(tower?4.07:4.14))),step=f.w/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*step-f.w/2
    if(i%5===0){
      entry(front,'dray-'+i,u,Math.min(2.45,step-.527),Math.min(h-.39,2.815),timber,null,'boarded')
    }else{
      light(front,'work-'+i,u,1.579,1.538,1.478,3,2,'fixed')
      front.box(u,2.436,.066,1.879,.189,.193,timber)
    }
    for(let y=4.633;y<h-.781;y+=2.96){
      const height=Math.min(1.659,2*(h-y-.223))
      for(const side of [front,rear]){
        if(!tower&&i%5===0&&y<5){
          side.door({id:'loft-'+i,x:u,sill:y-height/2,width:1.52,height,paired:true,kind:'boarded',paint:green})
          continue
        }
        light(side,'light-'+i+'-'+y,u,y,1.463,height,3,3,'fixed')
        if(tower)arch(side,u,y+height/2+.068,.816,.213,.112,.136,ash)
        else side.box(u,y+height/2+.077,.053,1.722,.147,.161,red)
      }
    }
    if(tower&&i>0)front.box(u-step/2,h/2-.35,.077,.437,h+.7,.252,red)
  }
  if(tower){
    ledge(front,h-.379,front.w,0,.134,true,ash)
    for(const k of sides){
      const end=ends[k]
      for(const u of [-7,-3.5,0,3.5,7])for(const y of [1.81,4.67,7.63,10.57]){
        if(k===1&&y<7.7)continue
        light(end,'iron-'+u+'-'+y,u,y,1.54,1.72,3,3,'fixed')
        arch(end,u,y+.91,.94,.27,.142,.163,ash)
      }
      end.cyl(0,13.99,.121,.87,.87,.23,iron,20,0,pi/2)
      for(let i=-2;i<=2;i++)end.box(0,13.99+i*.246,.257,1.52-.096*i*i,.112,.175,timber)
    }
  }
  return front
}

// Clinch & Co., Eagle Brewery. Brewery History Society, Clinch
// & Co. Ltd (Witney): registered 1892, mostly demolished c.1979.
// Brewing block and long stores on OS. Ventilators, chimney
// height and position, and assignment of processes conjectural.
function brewery(){
  parcel([[-15619,-3021],[-15510,-3037],[-15469,-3032],[-15466,-2988],
    [-15608,-2961]],gravel)
  path([[-15623,-3023],[-15579,-3029],[-15497,-3040],[-15468,-3042]],3.53)
  shed(15616.4,3011.63,15551.31,3019.81,5.47,5.7,2.21,dun)
  // SP3509N. The X joins the north stores to the brewing block.
  // Keep the dray road open below the transfer floor, east to west.
  shed(15538.98,3014.74,15517.47,3016.72,5.71,5.92,2.36,dun)
  shed(15517.47,3016.72,15487.45,3019.11,6.09,6.31,2.36,lime)
  const link=run(-15512.97,-3012.18,-15496.95,-3013.92)
  link.footprint(0,-2.241,link.w,4.482)
  link.box(0,5.061,-2.241,link.w,3.035,4.482,wood)
  for(let z=-.38;z>-4.5;z-=.87)link.box(0,3.423,z,link.w,.289,.23,timber)
  for(const k of sides){
    const end=face(link,k*link.w/2,-2.241,k*pi/2)
    for(const x of [-1.36,0,1.36]){
      end.box(x,5.051,.066,1.062,1.69,.163,iron)
      for(const u of [-.51,0,.51])end.box(x+u,5.051,.162,.064,1.698,.076,ash)
      for(const y of [4.246,5.051,5.856])end.box(x,y,.162,1.115,.068,.076,ash)
    }
  }
  pitch(face(link,0,-2.241,pi/2),0,6.577,0,4.52,link.w,1.146,slate,dun)
  path([[-15547,-3009],[-15523,-3013.26],[-15513,-3014.43],[-15496,-3016.22],[-15481,-3016.73]],3.34)
  shed(15613.65,3004.36,15611.16,2971.81,5.62,5.36,2.48,dun,tile)
  shed(15604.91,3003.84,15601.12,2956.39,5.55,5.47,2.11,lime)
  const brewhouse=shed(15536.97,2992.54,15511.61,2995.21,17.04,12.16,4.37,red)
  const t=face(brewhouse,0,-8.52)
  t.box(0,16.64,0,18.13,1.47,2.52,dun)
  pitch(t,0,17.32,0,18.68,3.45,.98,slate,dun)
  for(const k of [-1,1]){
    const f=face(t,0,k*1.27,k<0?pi:0)
    for(let x=-8;x<=8;x+=2){
      f.box(x,16.84,0,1.77,.83,.126,iron)
      for(const y of [16.64,16.92,17.17])f.box(x,y,.105,1.79,.089,.189,timber)
    }
  }
  // The small square west of the tower is a more plausible flue
  // position than the occupied eastern part of the OS footprint.
  const flue=run(-15552.43,-2988.16,-15549.12,-2988.51)
  flue.box(0,1.64,0,3.25,5.46,3.25,red)
  flue.block(0,0,3.25,3.25)
  flue.cyl(0,15.2,0,.81,1.58,22.1,red,12)
  for(const y of [25.5,26.27])flue.cyl(0,y,0,1.01,1.01,.23,dun,12)
  industrialFlue(flue,26.455,.74,12,iron)
  shed(15536.68,2983.79,15530.5,2984.56,8.55,5.42,2.381,dun)
  shed(15511.59,2995.21,15496.59,2996.53,17.313,8.64,3.652,lime)
  shed(15503.09,2993.21,15496.41,2993.71,2.78,4.51,1.89,lime)
  shed(15487.22,3009.43,15466.02,3010.06,6.13,6.31,2.58,lime)
  shed(15487.1,3003.62,15477.3,3004.51,5.196,4.93,2.18,dun)
  shed(15494.81,2987.31,15487.53,2987.94,16.28,7.29,3.17,lime)
  wall(-15609,-2949,-15503,-2964,1.56,lime)
  wall(-15606,-2899,-15471,-2911,1.49,dun)
  shed(15603,2894,15591,2895,5.53,3.16,1.72)
}

function gardens(g){
  // OS XXXI.8, allotments east of the houses and plot 52 to the west.
  // Keep the rectangular plough strips clear of the smithy, kitchen
  // gardens and footpath. Crops and divisions within plots inferred.
  for(const [a,b,A,B,n,d] of [[15700,3029,15627,3028,15,68],
    [15699,2950,15622,2956,16,61]]){
    const f=run(-A,-B,-a,-b)
    const step=f.w/n
    parcel([f.point(-f.w/2,0),f.point(f.w/2,0),f.point(f.w/2,-d),f.point(-f.w/2,-d)],lawn)
    for(let i=0;i<n;i++){
      const x=(i+.5)*step-f.w/2
      for(let j=0;j<6;j++){
        const z=-d*(j+.5)/6
        if(j<2&&(i===8||i===9||i===12))continue
        const w=step*.39,l=d*.069
        const colour=['#907954','#7d8445','#786644','#657539','#967e56'][(i*3+j*7)%5]
        parcel([f.point(x-w,z-l),f.point(x+w,z-l),f.point(x+w,z+l),f.point(x-w,z+l)],{colour,height:.13,priority:4})
      }
    }
  }
  const north=[-15863,-2864],west=[-15825,-2813]
  parcel([north,[-15768,-2919],[-15762,-2849],west],lawn)
  for(let i=0;i<15;i++){
    const start=[-15858+6.24*i,-2865-3.49*i]
    const end=[-15826+4.22*i,-2819-2.62*i]
    const at=t=>[start[0]*(1-t)+end[0]*t,start[1]*(1-t)+end[1]*t]
    for(let j=0;j<4;j++)path([at((j+.05)/4),at((j+.95)/4)],3.76,
      {colour:['#7b643e','#728140','#8e764c','#65733b'][(i+j*3)%4],height:j===2?.08:.23,priority:4})
  }
  path([[-15704,-3039],[-15703,-2980],[-15703,-2909],[-15704,-2864]],1.47)
  // Two staggered orchard plots by the Grammar School and in 37.
  const orchard={colour:'#808e4d',height:.16}
  parcel([[-15608,-2864],[-15550,-2868],[-15550,-2835],[-15616,-2822]],orchard)
  parcel([[-15689,-2760],[-15647,-2760],[-15642,-2720],[-15689,-2719]],orchard)
  for(const [x,z,count,spacing] of [[15606,2860,5,13.44],[15608,2848,5,13.81],
    [15607,2835,5,13.47],[15684,2752,3,15.85],[15684,2738,3,16.11],
    [15683,2724,3,15.94]])for(let j=0;j<count;j++)
    standard(g,-x+j*spacing,-z-1.26*j,4.89+.71*Math.cos(x+j),'orchard',{spread:.7})
  for(const line of [
    // SP3408. Leave the field track through both sides of plot 53.
    [[-15869,-2862],[-15851.31,-2871.87]],
    [[-15848.52,-2873.42],[-15765,-2920],[-15772,-2970],[-15773,-3014],[-15740,-3016]],
    [[-15767,-2910],[-15760,-2847],[-15740,-2856]],
    [[-15816,-2812],[-15765,-2844]],
    [[-15837,-3003],[-15774,-2970],[-15741,-2970]],
    [[-15838,-3017],[-15789,-3032],[-15791,-3045]],
    [[-15705,-3034],[-15705,-2978],[-15704,-2906],[-15705,-2869]],
    [[-15683,-3012],[-15685,-2952],[-15682,-2929],[-15673,-2882]],
    [[-15650,-2950],[-15651,-2920],[-15645,-2884]],
    [[-15711,-2840],[-15669,-2840],[-15667,-2784],[-15666,-2763]],
    [[-15665,-2820],[-15625,-2821]],
    [[-15708,-2785],[-15667,-2785],[-15630,-2786]],
    [[-15707,-2761],[-15668,-2761],[-15631,-2761]],
    [[-15690,-2759],[-15690,-2720],[-15641,-2721],[-15647,-2759]],
    [[-15637,-2708],[-15668,-2696],[-15661,-2675],[-15638,-2682]],
    [[-15668,-2691],[-15651,-2650],[-15624,-2660]]
  ])hedge(line,.94)
  for(const [a,b] of [
    [-15766,-3006],[-15762,-2981],[-15746,-2977],[-15748,-2959],[-15764,-2952],
    [-15712,-3015],[-15709,-2996],[-15711,-2972],[-15713,-2953],[-15710,-2932],
    [-15713,-2915],[-15710,-2886],[-15760,-2898],[-15758,-2916],[-15757,-2934],
    [-15693,-2887],[-15687,-2858],[-15708,-2848],[-15699,-2835],[-15693,-2821],
    [-15702,-2797],[-15680,-2794],[-15665,-2778],[-15651,-2812],[-15632,-2800],
    [-15704,-2771],[-15696,-2754],[-15700,-2730],[-15661,-2689],[-15655,-2671],
    [-15644,-2655],[-15620,-2653]
  ])broadleaf(g,a,b,4.51+.91*Math.sin(a),true)
}

// OS Smy. in the allotment field. The dotted edges are taken as
// an open front to the yard. The hearth and vent are approximate.
function smithy(){
  const f=run(-15646.44,-3018.64,-15652.56,-3018.41)
  const d=8.07,h=3.49
  f.footprint(0,-d/2,f.w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d+.31,f.w+.24,2.01,slate,lime)
  f.box(0,1.31,-d+.18,f.w,4.36,.36,dun)
  f.obstacle(0,-d+.18,f.w,.36)
  for(const k of [-1,1]){
    f.box(k*(f.w/2-.18),1.31,-d/2,.36,4.36,d,dun)
    f.obstacle(k*(f.w/2-.18),-d/2,.36,d)
    f.box(k*2.18,1.32,0,.21,4.34,.19,timber)
    f.beam(k*2.18,2.22,0,k*.95,3.42,0,.16,timber)
    f.obstacle(k*2.18,0,.22,.21)
  }
  f.box(0,3.39,0,f.w,.24,.28,timber)
  f.box(-1.09,.23,-6.61,2.16,1.16,1.69,red)
  f.box(-1.09,.89,-6.61,2.3,.15,1.81,iron)
  f.obstacle(-1.09,-6.61,2.28,1.83)
  f.box(-1.09,3.79,-7.09,.91,6.03,.87,red)
  f.box(-1.09,6.79,-7.09,1.03,.19,1.01,red)
  parcel([[-15655,-3030],[-15643,-3028],[-15642,-3009],[-15654,-3011]],gravel)
  path([[-15650,-3018],[-15651,-3034]],2.53)
}

export function witneySouth(g){
  gardens(g)
  smithy()
}

export function southBuildings(){
  crofts()
  brewery()
  shed(15753.31,2999.17,15743.14,2999.17,3.99,3.71,1.98)
  shed(15732.21,3003.86,15727.51,3003.86,7.25,3.08,1.78)
  shed(15665.71,2868.93,15672.31,2867.49,15.34,4.33,1.84)
  shed(15649.97,2801.21,15652.86,2801.21,6.97,2.43,1.21)
  shed(15755,2992,15739,2992,6.72,4.74,2.43)
  shed(15690,3030,15690,3014,5.31,3.72,2.04)
  shed(15727,2873,15719,2873,6.91,4.08,2.37)
  shed(15724,2840,15712,2840,5.71,3.76,2.17)
  shed(15620,2849,15618,2867,4.39,4.33,2.14)
}
