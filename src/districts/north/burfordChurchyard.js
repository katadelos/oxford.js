import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {face,pi,run,sides,groundLevel,iron} from '../../architecture/range.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {carving} from '../../architecture/ornament/relief.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {wall,dress,edge,grey} from './burfordChurchFabric.js'

function fence(f,length,y,h){
  for(const v of [.18,h-.158])f.box(0,y+v,0,length,.039,.061,iron)
  const n=Math.round(length/.144),posts=retain(f,'churchyard-iron')
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*length
    posts.box(x,y+h/2,0,.031,h,.031,iron)
    f.cyl(x,y+h,0,.006,.048,.138,iron,4)
  }
}

// The approach from Church Lane bears diagonally into the old yard.
// Both gates stand open. The wall courses step independently of the
// coping on the return towards the school. Gate ironwork is inferred.
function boundary(a,b,rail=false){
  const f=run(...a,...b),n=Math.ceil(f.w/(rail?2.9:4.8))
  for(let i=0;i<n;i++){
    const w=f.w/n,x=(i+.5)*w-f.w/2,h=groundLevel(f,x)+(rail?.39:1.044)
    const g=face(f,x,0)
    g.box(0,h-.846,0,w+.012,1.694,.413,wall)
    g.box(0,h+.036,0,w+.012,.116,.479,grey)
    if(rail)fence(g,w,h+.07,.792)
  }
  f.obstacle(0,0,f.w,.439)
}
function pier([a,b]){
  const f=site(0,0,a,b,.323)
  f.box(0,.653,0,.584,2.177,.584,wall)
  for(const [y,w,h] of [[.195,.682,.197],[1.482,.648,.128],[1.726,.737,.143]])
    f.box(0,y,0,w,h,w,dress)
  f.cyl(0,1.846,0,.113,.481,.174,dress,4,0,0,pi/4)
  f.obstacle(0,0,.666,.666)
}

function chest(f,bale=false,rail=false){
  f.box(0,.072,0,2.051,.395,1.118,grey)
  f.box(0,.637,0,1.739,.794,.841,edge)
  for(const k of sides){
    f.box(0,.646,.43*k,1.294,.635,.104,dress)
    f.box(0,.646,.487*k,1.165,.531,.036,'#b8aa92')
    f.box(.862*k,.646,0,.112,.644,.757,dress)
    for(const j of sides){
      f.box(.787*k,.632,.419*j,.182,.782,.185,dress)
      f.box(.787*k,.889,.419*j,.237,.087,.221,grey)
    }
  }
  f.box(0,1.012,0,1.963,.125,1.038,grey)
  f.box(0,1.119,0,2.132,.131,1.147,dress)
  if(bale){
    f.cyl(0,1.191,0,.394,.394,1.92,dress,16,pi/2)
    for(const x of [-.871,0,.871])f.cyl(x,1.191,0,.426,.426,.089,grey,16,pi/2)
  }
  if(rail)for(const k of sides){
    fence(face(f,0,k*.876),2.897,.003,1.217)
    fence(face(f,k*1.442,0,pi/2),1.747,.003,1.217)
  }
  f.obstacle(0,0,rail?2.901:2.132,rail?1.758:1.147)
}

function tablet(g,broad){
  const carver=carving(g,{colour:broad?'#b4a68e':'#c3b59e',range:215})
  const shoulder=broad?[[.42,.884],[.317,.884],[.301,.963],[.216,1.077],[.129,1.114]]:
    [[.331,.984],[.284,.994],[.252,1.116],[.129,1.213],[.081,1.221]]
  const edge=[[shoulder[0][0],-.254],...shoulder]
  carver.slab([...edge,[0,broad?1.127:1.229],...edge.reverse().map(([x,y])=>[-x,y])],-.082,.164,.017)
  carver.block(0,.57,.071,broad?.664:.513,.596,.027,.012)
}

export function churchyard(g,p){
  // The perimeter path follows the stream and turns inside both
  // gates (SP2512). Keep the gravel going under the fan vaults.
  parcel([[-25730,-5897],[-25705,-5961],[-25631,-5906],[-25636,-5848],[-25710,-5870]],lawn)
  path([[-25730.4,-5899.5],[-25718,-5897],[-25716,-5905],[-25708.88,-5907.59],[-25704,-5906.6]],2.43)
  path([[-25718.6,-5843.7],[-25706,-5875],[-25692.53,-5888.37],[-25692.01,-5890.45],[-25690.32,-5897.15]],2.29)
  parcel([p.survey(-12.39,5.16),p.survey(-8.59,5.16),p.survey(-8.59,12.63),p.survey(-12.39,12.63)],gravel)
  path([[-25718,-5897],[-25706,-5875],[-25680,-5882],[-25661,-5885],[-25654,-5886],
    [-25649,-5907],[-25659,-5913],[-25705,-5924],[-25713,-5904],[-25718,-5897]],1.51)
  path([[-25706,-5875],[-25648,-5855],[-25642,-5856],[-25635,-5906],
    [-25704,-5956],[-25709,-5940],[-25710,-5925],[-25713,-5904]],1.27)
  const gates=[[-25727.42,-5901.68],[-25729.32,-5896.82],[-25709.16,-5873.12],[-25705.65,-5871.85]]
  gates.forEach(pier)
  boundary(gates[0],[-25707,-5961])
  boundary(gates[1],[-25732.28,-5890.83])
  boundary([-25732.28,-5890.83],gates[2],true)
  boundary(gates[3],[-25659.64,-5854.79])

  // Gretton pl VI and Walker POX0063347. Approach the porch between
  // the bales. Offsets follow the listed distances rather than the
  // coarser grid references. Other rows and rail positions indicative.
  for(const [x,z,bale,rail] of [
    [-6.29,18.15,true,true],    // Sules, NHLE 1053256, 7 m SSE
    [-5.8,16.27,true,false],    // NHLE 1367821, 5 m SE
    [-18.86,17.72,true,false],  // NHLE 1053288, SW
    [4.927,27.169,false,false]  // NHLE 1367823, south of transept
  ])chest(site(0,0,...p.survey(x,z),.244),bale,rail)
  const tablets=gothicOrder(p)
  for(const [a,b,n] of [[-25696,-5876,4],[-25694,-5871,7],[-25690,-5866,6],
    [-25678,-5877,7],[-25670,-5872,9],[-25664,-5866,5],[-25660,-5880,4],
    [-25700,-5936,8],[-25702,-5930,9],[-25695,-5943,4],[-25657,-5909,3]]){
    const f=site(0,0,a,b,.244)
    for(let i=0;i<n;i++){
      const x=i*2.48
      if(i===3&&n>7)chest(site(0,0,...f.survey(x,0),.244))
      else{
        const broad=i%3===1
        tablets.repeat(face(f,x,0,pi/2),0,groundLevel(f,x,0),0,['slab',broad],g=>tablet(g,broad))
        f.obstacle(x,0,.179,broad?.85:.67)
      }
    }
  }
  tablets.finish()
  broadleaf(g,-25719,-5885,6.1,true)
  broadleaf(g,-25640,-5873,5.21,true)
  broadleaf(g,-25645,-5864,5.78,true)
  broadleaf(g,-25646,-5907,5.62,true)
  // Walker POX0063332, pollards on the Windrush.
  willow(g,-25816,-6006.9,6.33)
  willow(g,-25830,-5981,6.81)
}
