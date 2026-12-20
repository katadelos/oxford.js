import {facade} from '../../core/facade.js'
import {placed} from '../../core/placement.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,pasture} from '../../landscape/cover.js'
import {nearestBank} from '../../water/valley.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,opening,door,sash,stack,arch,trim,iron,oak,pi,sides,slate} from '../../architecture/range.js'
import {house,range,barn,boundary,stoneSlate,rubble,tile} from './wolvercotHouses.js'

// SP4409, plot 19 and the Evenlode. Mills Archive 5491, Foreman,
// Oxfordshire Mills (1983), p.103. Stone corn mill, working into the
// 1940s. The EA surface model shows two high ridges meeting at right
// angles and a lower block on the headwater side. Turbine date unclear.
// Keep the machinery enclosed. Window spacing, lucam and gear inferred.
function cornMill(){
  // Set both ranges at a dry sill above the channel, carried on the
  // same foundation all the way down to the bed of the tail race.
  function store(a,b,A,B,d,h,r){
    const axis=run(a,b,A,B),f=placed(axis,0,0,0,-2.69-axis.height),w=axis.w
    const rear=face(f,0,-d,pi)
    masonry(f,0,(h-3.8)/2,-d/2,w,h+3.8,d-.32,rubble)
    f.block(0,-d/2,w,d)
    pitch(f,0,h,-d/2,w,d,r,slate,rubble)
    for(const s of [f,rear]){
      s.cut=facade(s,w,h,-3.8,(...box)=>masonry(s,...box,rubble))
      s.box(0,h-.12,.086,w+.18,.13,.14,iron)
      s.box(0,.13,.025,w,.29,.13,'#a99982')
    }
    f.w=w
    f.end=k=>face(f,k*w/2,-d/2,k*pi/2)
    return f
  }
  const main=store(-6163.4,-3401.26,-6149.7,-3394.04,7.66,7.99,2.18)
  const tail=store(-6146.13,-3400.82,-6142.05,-3408.53,6.61,8.29,1.95)
  const head=store(-6156.25,-3414.83,-6159.83,-3408.04,8.88,3.22,1.44)
  for(const x of [-6.14,-3.05,3.05,6.14]){
    for(const y of [1.72,4.41,6.97]){
      opening(main,x,y,1.24,1.39,3,3)
      arch(main,x,y+.75,.74,.24,.11,.18,'#966146')
    }
  }
  for(const k of sides){
    const f=main.end(k)
    for(const y of [1.68,4.44,6.93])for(const x of [-1.72,1.72])opening(f,x,y,1.19,1.43,3,2)
    opening(f,0,8.55,.74,.69,2)
  }
  const landing=tail.end(1)
  for(const y of [1.63,4.27,6.83])for(const x of [-2.89,0,2.89]){
    if(x===2.89&&y===1.63)continue
    opening(tail,x,y,1.16,1.45,3,3)
    opening(landing,x*.77,y,1.16,1.45,3,3)
  }
  // A lintel and plank threshold bring the door to the bridge deck.
  landing.box(2.07,1.66,.081,1.27,2.26,.163,oak)
  landing.box(2.07,2.85,.14,1.72,.18,.38,trim)
  landing.box(2.07,.458,.64,1.74,.2,1.44,oak)
  for(const k of sides){
    landing.box(2.07+k*.69,1.68,.143,.16,2.32,.24,trim)
    landing.box(1.76,1.68+k*.79,.19,.59,.095,.083,iron)
    landing.beam(2.07+k*.72,2.61,.106,2.07+k*.72,3.09,.79,.087,oak)
  }
  landing.box(2.07,3.14,.56,1.96,.14,1.24,slate,0,0,.25)
  opening(landing,0,8.85,1.16,.83,2,2)
  // Three tiers of grain doors and a projecting boarded sack hoist.
  for(const y of [1.18,3.9,6.56]){
    for(const k of sides){
      main.box(k*.527,y,.051,1.026,2.2,.119,oak)
      main.beam(k*.08,y-1,.138,k*.97,y+1,.138,.107,'#745b46')
      for(const z of sides)main.box(k*.78,y+z*.79,.15,.61,.092,.07,iron)
    }
    main.box(0,y-1.16,.24,2.42,.13,.59,trim)
    main.box(0,y+1.14,.09,2.42,.16,.22,oak)
  }
  for(let j=0;j<6;j++)main.box(0,7.95+j*.222,1.14,2.35,.229,2.43,j%2?'#6b5747':'#715945')
  pitch(face(main,0,1.07,pi/2),0,9.21,0,2.94,2.36,.83,slate,'#655041')
  for(const k of sides)main.beam(k*1.1,6.48,.07,k*1.1,7.93,2.14,.146,oak)
  main.cyl(0,7.71,2.1,.23,.23,.17,iron,10,pi/2)
  main.box(0,5.98,2.29,.04,3.43,.04,oak)
  // Grilles, recessed openings and arch stones over the races.
  for(const g of [head,tail]){
    const x=g===tail?2.13:0,y=g===tail?-1.05:-.13
    g.box(x,y-.36,.092,3.44,2.14,.18,'#24221d')
    arch(g,x,y+.14,1.73,.72,.238,.29,trim)
    for(const k of sides)masonry(g,x+k*1.77,y-.81,.136,.38,2.14,.41,rubble)
    for(let i=-5;i<=5;i++)g.box(x+i*.283,y-.21,.223,.061,1.68,.088,iron)
  }
  for(const x of [-2.86,0,2.86])opening(head.end(-1),x,2.21,1.15,1.04,3,2)
  barn(-6136.1,-3396.1,-6138.6,-3393.5,4.21,2.12)
  barn(-6154.9,-3388.4,-6159.4,-3390.9,3.32,2.42,slate)
}

function millYard(){
  // Range against the footbridge, then two distinct courts higher
  // up the bank. The miller's accommodation is tentatively assigned
  // to the house nearest the mill. Ancillary uses are conjectural.
  const f=range(-6143.83,-3419.3,-6138.39,-3429.34,5.08,5.05,2.29,rubble,stoneSlate)
  door(f,-1.71,1.12,2.34,'#364a39')
  for(const x of [-4.34,1.05,4.13]){
    opening(f,x,1.46,1.51,1.43,3)
    opening(f,x,3.96,1.31,1.3,2)
    opening(f.back,x,3.92,1.23,1.26,2)
  }
  opening(f,-1.71,3.94,.82,1.12,2)
  for(const k of sides){
    stack(f,k*4.91,7.03,-2.54,2,'#96674e')
    const end=face(f,k*f.w/2,-2.54,k*pi/2)
    for(const h of [1.36,3.93,5.97])opening(end,0,h,1.07,1.12,2)
  }
  barn(-6146.8,-3425.55,-6143.03,-3432.5,3.65,2.63,stoneSlate)
  barn(-6142.6,-3433.8,-6136.5,-3445.5,3.67,3.05,stoneSlate)
  barn(-6136.3,-3445.41,-6131.35,-3442.48,3.94,2.67)
  const granary=range(-6115.51,-3479.18,-6107.41,-3466.73,6.5,4.83,2.21)
  for(const x of [-5.31,-2.64,0,2.64,5.31]){
    if(x!==0)opening(granary,x,1.52,1.02,1.37,2)
    opening(granary,x,3.85,1.18,1.29,2)
    granary.back.box(x,3.94,.06,.18,.74,.146,iron)
  }
  door(granary,0,1.76,2.5,oak)
  barn(-6099.9,-3479.5,-6096.64,-3474.66,1.79,2.15)
  barn(-6095.79,-3496.12,-6092.59,-3491.08,4.39,2.55,stoneSlate)
  barn(-6098.25,-3452.28,-6107.98,-3445.35,5.87,3.82,stoneSlate)
  house(-6091.13,-3458.42,-6097.5,-3452.63,6.96,1,5.12,rubble,stoneSlate)
  barn(-6084.82,-3468.7,-6077.3,-3462.3,4.83,2.74)
  const stalls=range(-6081.28,-3455.94,-6091.16,-3423.37,4.72,2.96,1.95,rubble,tile)
  for(let i=-3;i<=3;i++){
    const x=i*4.68
    stalls.box(x-1.3,1.41,.037,1.24,2.83,.13,'#675442')
    for(const y of [.47,1.27,2.38])stalls.box(x-1.61,y,.122,.57,.089,.069,iron)
    stalls.box(x-1.3,1.37,.128,1.24,.083,.12,oak)
    stalls.box(x-1.3,2.71,.089,1.6,.18,.28,oak)
    opening(stalls,x+.78,1.88,1.09,.83,3)
    stalls.back.box(-x,2.04,.034,.17,.69,.072,iron)
  }
  barn(-6109.61,-3437.13,-6104.92,-3430.75,2.61,2.22)
  for(const wall of [
    [[-6123,-3478],[-6117,-3482],[-6111,-3486]], [[-6107,-3489],[-6096,-3496]],
    [[-6087,-3494],[-6078,-3476],[-6086,-3470]],
    [[-6119,-3468],[-6116,-3462]],
    [[-6109,-3441],[-6098,-3428],[-6092,-3423]],
    [[-6141,-3450],[-6158,-3459],[-6170,-3465]]
  ])boundary(wall,.82)
  parcel([[-6120,-3457],[-6100,-3471],[-6093,-3461],[-6112,-3448]],lawn)
  parcel([[-6107,-3440],[-6094,-3449],[-6084,-3444],[-6091,-3424],[-6096,-3425]],pasture)
  parcel([[-6140,-3432],[-6133,-3442],[-6126,-3439],[-6136,-3423]],gravel)
  path([[-6126,-3478],[-6140,-3455],[-6130,-3449],[-6127,-3449]],3.14)
  path([[-6107,-3459],[-6114,-3456],[-6124,-3454]],2.49)
  path([[-6107,-3459],[-6098,-3462],[-6095.49,-3456.89]],1.83)
  path([[-6107,-3459],[-6114,-3468],[-6112.2,-3472.5]],1.66)
}

// Compton & Belsten, The Cassington Canal, J. Railway & Canal Hist.
// Soc., Oct 1966, pp.54–57. The wharf house of 1804 became the Barge,
// unlicensed by 1872. Show the small farm before the County Council
// purchase of 1920, without the later sheds and house extensions.
function wharf(){
  const f=range(-6393.47,-3572.52,-6400.11,-3568.28,7.62,5.21,2.47,rubble,slate)
  for(const k of sides){
    for(const y of [1.53,4.03]){
      sash(f,k*2.57,y,1.15,1.55)
      sash(f.back,k*2.35,y,1.08,1.46)
      opening(face(f,-f.w/2,-3.81,-pi/2),k*1.77,y,1.19,1.47,2)
    }
    stack(f,k*3.04,7.42,-3.81,2,'#986248')
  }
  sash(f,0,4.02,.87,1.28)
  door(f,0,1.08,2.35,'#3d493d')
  door(f.back,0,.99,2.21,oak)
  const dairy=range(-6400.15,-3568.2,-6404.87,-3565.22,4.79,3.31,1.8,rubble,tile)
  door(dairy,1.3,1.06,2.15,oak)
  opening(dairy,-1.08,1.42,1.41,1.29,3)
  barn(-6382.36,-3573.02,-6376.97,-3576.87,5.43,3.14,stoneSlate)
  barn(-6376.69,-3576.72,-6365.72,-3561.82,3.58,2.79,stoneSlate)
  barn(-6366.69,-3536.67,-6370,-3534.1,3.43,2.49)
  boundary([[-6417.75,-3558.61],[-6390,-3529],[-6370,-3546]],.86)
  boundary([[-6366,-3549],[-6356,-3558],[-6375,-3581]],.77)
  boundary([[-6390,-3572.94],[-6378,-3556]],.87)
  parcel([[-6417,-3559],[-6392,-3574],[-6374,-3544],[-6390,-3529]],lawn)
  parcel([[-6390,-3575],[-6382,-3581],[-6362,-3559],[-6370,-3552]],gravel)
  path([[-6389,-3582],[-6385.4,-3573],[-6375,-3562],[-6368,-3548]],2.66)
  path([[-6389,-3582],[-6397.6,-3571.27]],1.44)
  path([[-6392.2,-3563.6],[-6384,-3554],[-6371,-3541]],1.17)
}

export function cassingtonMill(g){
  cornMill()
  millYard()
  wharf()
  // Isolated L-plan yard between the bridge and the green, SP4410,
  // just below parcel 52. No matching roof in the EA surface model.
  // Domestic use of the taller gable facing the road is inferred.
  const lodge=house(-6064.03,-3818.3,-6054.09,-3804.16,5.41,2,3.72,rubble,stoneSlate)
  const gable=face(lodge,lodge.w/2,-2.705,pi/2)
  opening(gable,0,1.37,1.53,1.28,3)
  opening(gable,0,4.19,1.14,1.18,2)
  barn(-6072.37,-3807.67,-6063.39,-3813.54,4.9,2.95,stoneSlate)
  boundary([[-6073.39,-3811.86],[-6078.6,-3808.28],[-6067.7,-3790.88],[-6059.36,-3797]],.84)
  parcel([[-6071,-3807],[-6064,-3812],[-6057,-3804],[-6066,-3797]],lawn)
  path([[-6052,-3791.3],[-6057,-3799],[-6061,-3809]],2.16)
  tree(g,-6070,-3799.5,5.6)
  tree(g,-6074.4,-3804.2,6.1)
  for(const [a,b,h] of [[-6161,-3465,9],[-6148,-3479,11],[-6142,-3488,8],[-6082,-3498,13],
    [-6067,-3464,12],[-6076,-3422,10],[-6098,-3436,5],[-6104,-3413,8],
    [-6422,-3555,13],[-6413,-3557,8],[-6355,-3567,10],[-6366,-3526,11]]){
    const bank=nearestBank(a,b)
    if(!bank||bank.distance>1.7)broadleaf(g,a,b,h,true)
  }
  for(let i=0;i<4;i++){
    tree(g,-6404+4.22*i,-3552+5.1*i,4.1+i*.51)
    tree(g,-6395+4.18*i,-3555+5.12*i,4.9+i%2)
  }
}
