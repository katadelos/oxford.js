import {material} from '../../architecture/materials.js'
import {run,groundLevel,sides} from '../../architecture/range.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {retain} from '../../core/placement.js'
import {ivy} from '../../landscape/shoots.js'
import {laneWall} from '../central/bulwarksWall.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {standard,shrub} from '../../landscape/trees.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'

const iron=material('iron','#30302b'),rubble=material('rubble','#ac9877'),ash=material('ashlar','#c6b496')
const coping=stockSection('new-road-weathered-cap',[
  [-.5,-.45],[-.484,-.5],[-.39,-.5],[-.385,-.43],[-.37,-.43],[-.366,-.5],
  [.366,-.5],[.37,-.43],[.385,-.43],[.39,-.5],[.484,-.5],[.5,-.45],
  [.5,.101],[.48,.177],[.045,.5],[-.045,.5],[-.48,.177],[-.5,.101]
])(ash)

// The bars pass through the collars of the two flats. Key the square
// standards to the coping and pin the spearheads above the top rail.
export function rail(f,l,r,y,z,h,id){
  const g=retain(f,id),n=Math.max(2,Math.round((r-l)/.147)),step=(r-l)/n
  const bays=Math.max(1,Math.round(n/12))
  for(const t of [.107,h-.166])g.box((l+r)/2,y+t,z,r-l,.024,.052,iron)
  for(let i=0;i<=n;i++){
    const x=l+i*step,post=Math.round(Math.round(i*bays/n)*n/bays)===i
    const w=post?.043:.018,top=y+h+(post?.085:0)
    g.box(x,(y+top)/2,z,w,top-y,w,iron)
    if(post){
      g.box(x,y+.028,z,.128,.045,.108,iron)
      for(const k of sides)g.cyl(x+k*.045,y+.054,z,.009,.009,.012,iron,6)
      g.cyl(x,top-.017,z,.056,.04,.062,iron,8)
    }
    g.cyl(x,top-.022,z,.021,.027,.021,iron,8)
    g.cyl(x,top+.006,z,.042,.019,.04,iron,4)
    g.cyl(x,top+.08,z,.002,.042,.109,iron,4)
  }
}

// A surveyed arris, with the full thickness behind it. At a change
// of grade one cover stone steps and its bed is packed from below.
export function gardenWall(points,height,{width=.381,wall=rubble,rails=0,green=false}={}){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/.872),w=f.w/n,z=-width/2
    const count=Math.max(1,Math.ceil(f.w/2.63))
    for(let j=0;j<count;j++){
      const l=(Math.floor(j*n/count)-n/2)*w,r=(Math.floor((j+1)*n/count)-n/2)*w
      const u=(l+r)/2,y=groundLevel(f,u,0)+height
      f.box(u,y-height/2-.366,z,r-l+.009,height+.732,width,wall)
      f.box(u,y-.004,z,r-l,.031,width+.051,'#958467')
      for(let x=l+w/2;x<r;x+=w)f.box(x,y+.076,z,w-.007,.154,width+.106,coping)
      if(rails)rail(f,l+.016,r-.016,y+.144,z,rails,'garden-rail')
      if(green&&(i+3*j)%4!==0)ivy(f,[[u-.08,y+.027,.057,(r-l)*.485,.38],
        [u+.16,y-.436,.012,(r-l)*.322,Math.min(.78,height*.63)]])
    }
    f.obstacle(0,z,f.w,width)
  }
}

export function gatePier(f,x,h=2.12,w=.474){
  const y=groundLevel(f,x,0)
  f.box(x,y+(h-.62)/2-.096,0,w,h+.428,w,rubble)
  f.box(x,y+.068,0,w+.042,.276,w+.042,ash)
  f.box(x,y+h-.221,0,w+.038,.061,w+.038,ash)
  f.box(x,y+h-.138,0,w+.069,.126,w+.069,ash)
  f.box(x,y+h,0,w+.11,.167,w+.104,coping)
  f.obstacle(x,0,w+.032,w+.032)
}

export function border(lots,line,h,w=.49,species='privet'){
  laidHedge(lots,line,h,{species,width:w,management:'formal',obstacle:false})
}

// OS 1900 (OA Worcester St, fig. 10) marks one tree near the wharf
// office and another on the Registry side. The 1920 aerial (St Peter's
// Heritage Impact Assessment, p.5) shows the latter towering above
// the gables. Keep the long garden open in front of Castle Hill House.
// The Club wing covering the drive on the later plate is not present.
export function castleGardens(lots){
  parcel([[66.46,269.12],[80.72,266.4],[95.36,281.21],[96.54,284.24],
    [106.17,301.87],[107.61,312.36],[90.62,303.642],[79.2,311.4],
    [66.35,305.18],[63.64,297.31],[66.21,285.45]],lawn)
  parcel([[84.39,314.32],[90.62,303.642],[107.905,312.632],[110.08,321.29],
    [107.46,329.9],[91.34,321.31]],lawn)
  path([[67.79,308.05],[68.422,306.223],[68.7,304.53],[72.39,300.64],[76.94,296.593],[82.05,289.6],[79.1,284.12],
    [73.66,278.44],[71.4,273.89],[74.55,270.08],[75.94,268.77]],2.15,gravel)
  path([[82.1,314.138],[85.53,311.77],[86.113,306.704],[89.12,300.023],
    [93.18,298.92],[97.21,299.99]],2.64,gravel)
  path([[73.919,300.14],[81.53,301.26],[89.12,300.023],[96.23,302.49],[98.65,301.867]],1.24,gravel)
  path([[82.05,289.6],[86.98,288.28],[90.314,291.124],[93.419,296.138],[93.18,298.92]],1.47,gravel)
  path([[87.34,316.976],[91.71,311.62],[97.47,312.84],[101.88,315.66]],1.27,gravel)
  // From the house out to the wharf enclosure. The bowed return at
  // the bottom leaves a narrow tradesman's wicket beside the store.
  gardenWall([[81.01,266.15],[76.62,265.99],[71.009,267.164],[66.37,268.62]],1.304,{rails:.966,green:true})
  // The wharf wall springs from the same station as the coal yard.
  // It dies into the weigh-office back corner and the return turns
  // round the service yard to the rear arris of the little store.
  laneWall(lots,[[65.79,285.44,-.268],[65.34,290.34,-.349],[63.12,297.29,-.412]],
    2.361,{width:.537,green:[1],reverse:true})
  const trades=run(63.297,297.343,65.37,297.95)
  gardenWall([[65.37,297.95],[66.063,300.839],[66.006,302.29]],1.74,{green:true})
  for(const k of sides)gatePier(trades,k*trades.w/2,1.941,.38)
  path([[67.158,298.113],[65.243,296.36],[64.347,297.667],[64.542,299.827],[63.84,301.061]],1.566,gravel)
  gardenWall([[64.866,304.296],[66.39,305.18],[67.57,305.81]],1.85,{green:true})
  gardenWall([[69.267,306.648],[76.56,310.576],[79.2,311.4],[84.918,307.515]],1.812,{green:true})
  const wicket=run(67.57,305.81,69.267,306.648),gate=run(84.918,307.515,87.308,305.892)
  const forecourt=run(79.2,311.4,84.39,314.32)
  for(const k of sides){
    gatePier(wicket,k*wicket.w/2,2.008,.366)
    gatePier(gate,k*gate.w/2)
    gatePier(forecourt,k*forecourt.w/2,1.97,.544)
  }
  gardenWall([[87.308,305.892],[90.62,303.642],[107.905,312.632]],1.73,{green:true})
  gardenWall([[84.39,314.32],[90.607,322.641]],.794,{rails:.906})
  // The external lane arris meets the surviving rubble turn at the
  // south end. No planting on the outside of the narrow public walk.
  laneWall(lots,[[111.27,329.05,-.743],[110.973,326.046,-.124],[110.75,324.15],
    [109.82,321.0],[107.905,312.632],[106.24,301.425]],2.093,{width:.389,green:[3,5]})
  border(lots,[[66.7,270.13],[66.306,284.81],[65.103,289.653]],1.145,.72)
  border(lots,[[71.01,305.97],[77.86,309.515],[82.799,306.785]],1.13,.66,'box')
  border(lots,[[81.039,297.784],[84.133,293.211],[85.178,290.48]],.61,.5,'box')
  border(lots,[[91.054,305.02],[98.991,309.08],[105.996,312.76]],1.286,.74)
  border(lots,[[87.953,316.645],[92.498,312.758],[96.332,314.36]],.43,.493,'box')
  for(const [x,z,h,s,w] of [
    [68.296,276.33,11.623,'ash',.8],[68.201,282.042,7.35,'holly',.86],
    [71.632,292.051,5.061,'orchard',.947],[77.159,304.24,5.549,'maple',.77],
    [86.49,292.676,4.557,'yew',.574],[93.732,309.121,13.71,'elm',.93],
    [103.876,312.485,7.573,'lime',.791],[104.629,308.49,4.15,'holly',.957]
  ])standard(lots,x,z,h,s,{spread:w})
  for(const [x,z,h] of [[67.37,271.082,2.14],[69.832,275.46,1.83],[67.93,281.936,2.384],
    [69.306,284.502,1.991],[68.559,285.781,1.394],[68.646,287.005,1.618],[67.244,294.542,2.084],
    [72.235,305.429,1.405],[74.276,305.934,1.093],[78.926,306.753,1.585],[81.113,305.185,1.378],
    [91.103,306.319,1.865],[92.277,308.344,.784],[95.681,309.062,2.208],[99.934,310.811,1.655],
    [103.088,312.446,1.984],[106.564,315.471,2.595],[105.399,307.922,2.424],[104.46,306.401,1.821]
  ])shrub(lots,x,z,h)
}
