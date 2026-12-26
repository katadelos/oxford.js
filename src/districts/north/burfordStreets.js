import {row,plot,entry,label,light,archHead,pierced,fabric} from './burfordStreetsPlots.js'
import {run,face,stack,gradedSill,pi,sides,trim,oak,iron,slate} from '../../architecture/range.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {crossGable} from '../../architecture/gable.js'
import {honey,ashlar,rubble,ochre,wash} from './burfordStone.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// Burford c.1913, OS SP2512 and SP2412. Each surveyed range runs left
// to right from the street. EA 1 m roof heights for surviving ranges.
// Openings and roof pitches where unrecorded follow neighbouring buildings.
function bellcote(f,x,y,w){
  const g=face(f,x,.072)
  const cut=openingContour({width:w*.483,sill:y+.26,head:y+w*1.12,rise:w*.31,pointed:true})
  wallOpening(g,{width:w,base:y-.138,top:y+1.21*w,depth:.429,
    layers:[{cut,depth:0},{cut,depth:.429}]})
  g.box(0,y+.122,-.18,w+.169,.196,.641,ashlar)
  g.gable(0,y+w*1.21,-.19,.578,w*.635,w+.101,trim,pi/2)
  for(const k of sides)g.beam(k*(w/2+.066),y+w*1.23,.082,0,y+w*1.886,.082,.117,trim)
  g.cyl(0,y+w*.748,-.22,.081,.174,.264,iron,9)
  g.beam(0,y+.92*w,-.22,0,y+1.23*w,-.22,.057,iron)
  g.cyl(0,y+1.99*w,-.11,.034,.116,.32,ashlar,6)
}

function greatAlmshouses(){
  // Gretton pl.II, Jourdain 1922 p.88, NHLE 1053285. Five door heads,
  // three working entrances and the stopped-up outer pair. The upper
  // lights run tight against the eaves, the lower ones have square drips.
  const {front:f,rear}=plot('almshouses',[-25706.32,-5854.1,-25712.91,-5835.3],5.53,4.77,3.43,rubble,
    {source:'Gretton pl.II, Jourdain 1922 p.88, NHLE 1053285',
      inferred:'Leadwork, back doors and courtyard lights'})
  f.box(0,2.894,.055,f.w,.128,.23,ashlar)
  for(const [i,x] of [-6.51,-2.31,2.29,6.62].entries()){
    for(const [floor,y,h] of [['lower',1.527,1.39],['upper',3.984,1.16]]){
      const low=y-h/2+.066,top=y+h/2-.062
      const holes=sides.map(k=>{
        const u=k*.298
        return [[u-.246,low],[u-.246,top-.234],[u-.219,top-.163],
          [u-.143,top-.122],[u-.117,top-.145],[u-.102,top-.071],[u-.05,top-.02],
          [u,top],[u+.05,top-.02],[u+.102,top-.071],[u+.117,top-.145],
          [u+.143,top-.122],[u+.219,top-.163],[u+.246,top-.234],[u+.246,low]]
      })
      pierced(f,floor+'-'+i,x,y,1.267,h,holes,2)
      if(floor==='lower'){
        label(f,x,2.344,1.79)
        for(const k of sides)f.box(x+k*.298,y,-.039,.029,h-.186,.031,iron)
        f.box(x,y+.056,-.013,1.117,.028,.041,iron)
      }
      light(rear,floor+'-'+i,-x,y,1.13,h-.14,2)
    }
  }
  for(const x of [-8.59,-4.46,0,4.42,8.53]){
    const w=x?1.041:1.166
    let y
    if(Math.abs(x)>8){
      y=gradedSill(f,x,w)+2.21
      f.aperture({x,width:w,base:y-2.21,top:y})
      f.box(x,y-1.107,-.099,w,2.21,.11,fabric(honey))
      for(const k of sides)f.box(x+k*(w/2+.048),y-1.131,.043,.119,2.273,.24,ashlar)
    }else{
      y=entry(f,'door-'+x,x,w,2.05,'#64543f')
      entry(rear,'court-'+x,-x,.947,1.908)
    }
    archHead(f,x,y,w,.286,true)
    label(f,x,y+.148,w+.371)
  }
  f.box(0,2.651,.096,1.419,.389,.156,ashlar)
  f.sign('1457    1828',0,2.651,.184,.967,.189,ashlar,oak)
  for(const x of [-8.8,8.71])stack(f,x,7.72,-2.8,2,rubble)
  bellcote(f,-9.74,4.71,.829)
  // The north range shares the roof line but the three lights of the
  // first large opening break the short upper storey.
  const north=plot('almshouses/north',[-25703.81,-5866.98,-25707.1,-5854.63],10.89,5.38,3.42,honey)
  for(const x of [-4.61,-1.82,4.43])light(north.front,'ward-'+x,x,2.637,1.91,2.546,3,1)
  entry(north.front,'north-door',1.394,1.172,2.327)
  row('almshouses/east',25677.21,5851.47,25694.93,5858.24,[[5858.24,5.76,3.64,2.16,'ccdc',rubble,'','']])
  row('almshouses/south',25712.78,5824.89,25693.62,5818.23,[[5818.23,7.46,4.91,3.01,'cmdcm',rubble,'','ccmc']])
}

function school(){
  // Simon Wysdom's school. One-five-one, dropping the heads as well
  // as the sills in the last bay. The central chimney owns the return.
  const {front:f,rear,ends}=plot('school',[-25778.94,-5849.85,-25741.92,-5851.94],
    8.81,6.46,2.34,rubble,{source:'NHLE 1267149, SP2512 Grammar School',
      cover:slate,gableEnds:[1],inferred:'Pitch, rear lights and lettering style'})
  for(const [i,x] of [-15.88,-10.96,-6.079,-1.183,3.693,8.574,15.81].entries()){
    for(const y of [1.701,4.759]){
      const level=y-(i===6?.374:0)
      light(f,'room-'+i+'-'+y,x,level,i===0&&y<2?2.58:2.26,1.912,3)
      light(rear,'rear-'+i+'-'+y,-x,level,1.983,1.83,3)
    }
  }
  const top=entry(f,'school-door',12.15,1.413,2.414)
  archHead(f,12.15,top,1.413,.41,true)
  archHead(f,12.15,top+.394,1.971,.477)
  f.box(0,5.994,.063,f.w+.119,.166,.27,trim)
  f.box(15.81,2.989,.082,2.634,.709,.224,ashlar)
  f.sign('SYMON WYSDOM',15.81,3.126,.204,1.926,.192,ashlar,oak)
  f.sign('1579',15.81,2.851,.204,.756,.207,ashlar,oak)
  // Tie ends bent to read B G S against the actual rubble.
  for(const [x,outline] of [
    [-8.554,[[-3,-5],[-3,5],[1,5],[3,4],[3,1],[1,0],[-3,0],[1,0],[3,-1],[3,-4],[1,-5],[-3,-5]]],
    [1.29,[[3,4],[1,5],[-1,5],[-3,3],[-3,-3],[-1,-5],[1,-5],[3,-3],[3,0],[0,0]]],
    [6.119,[[3,4],[1,5],[-1,5],[-3,4],[-3,2],[3,-2],[3,-4],[1,-5],[-1,-5],[-3,-4]]]
  ]){
    f.cyl(x,3.249,.053,.047,.047,.157,iron,8,0,pi/2)
    for(let i=1;i<outline.length;i++){
      const [a,b]=outline[i-1],[u,v]=outline[i]
      f.beam(x+a*.051,3.249+b*.065,.09,x+u*.051,3.249+v*.065,.09,.048,iron)
    }
  }
  const e=ends[1]
  for(const k of sides){
    for(const y of [1.333,4.385])light(e,'end-'+k+'-'+y,k*2.382,y,k<0?.793:1.327,1.796,k<0?1:2)
    e.beam(k*4.482,6.542,.058,0,8.984,.058,.261,trim)
  }
  stack(f,17.96,8.71,-4.33,3,ashlar)
  row('school/lenthall',25731.29,5852.02,25728.12,5882.16,[[5882.16,10.29,5.38,3.22,'cmdmccm',honey,'','mmccmm']])
  row('school/yard',25767.8,5870.79,25752.81,5867.16,[[5867.16,7.79,4.03,2.77,'mmcm',rubble,'','']])
  parcel([[-25791,-5892],[-25753,-5886],[-25757,-5860],[-25794,-5860]],gravel)
}

// The 1877 school on Priory Lane, separate from Wysdom's foundation.
// NHLE 1224756. One projecting cross-room, two smaller attic gables
// to the hall, the low entry at its east end and three gate breaks.
function primarySchool(){
  const cover='#855f4f',source='SP2512 school plot 81, NHLE 1224756'
  const {front:f,ends}=plot('priory-lane/school',[-25904.6,-5835.2,-25885.4,-5829.4],6.14,4.39,2.773,rubble,
    {cover,source,gableEnds:[1]})
  for(const [i,x,w,r] of [[0,-6.391,6.88,3.22],[1,-.179,4.817,2.468],[2,5.012,4.706,2.468]]){
    const z=i?0:2.386
    if(z){
      f.box(x,1.606,(z-.16)/2,w,5.567,z-.16,fabric(rubble))
      f.block(x,z/2,w,z)
    }
    const g=crossGable(f,'hall-'+i,{x,width:w,eaves:4.39,rise:r,depth:3.061+z,z,wall:fabric(rubble),
      cover,base:i?4.39:-1.177})
    const side=i?f:g,u=i?x:0
    light(side,'class-'+i,u,2.623,i?2.42:2.776,2.617,3,1)
    side.box(u,4.133,.066,i?2.878:3.182,.147,.322,trim)
    for(const k of sides){
      const v=u+k*(w/2-.22)
      side.box(v,2.14,.068,.272,4.728,.256,ashlar)
      side.box(v,4.533,.098,.521,.198,.419,trim)
      side.ball(v,4.853,.106,.189,.202,.189,trim)
    }
    if(!i){
      g.box(0,5.44,.061,.786,.786,.159,trim,0,pi/4)
      g.sign('1877',0,5.44,.148,.624,.184,trim,oak)
    }
  }
  entry(f,'school-entry',8.617,1.159,2.267)
  archHead(f,8.617,2.563,1.311,.297)
  f.box(2.46,6.811,-2.974,.612,1.808,.612,ashlar,pi/4)
  bellcote(ends[1],0,6.691,1.146)
  for(const [l,r] of [[-9.961,-8.74],[-7.18,-.811],[.827,6.84],[8.723,9.961]]){
    const w=r-l,u=(l+r)/2,z=4.248
    f.box(u,-.11,z,w,1.334,.371,fabric(rubble))
    f.box(u,.579,z,w,.112,.429,trim)
    f.box(u,1.089,z,w,.043,.044,iron)
    f.obstacle(u,z,w,.371)
    const n=Math.round(w/.208)
    for(let i=1;i<n;i++)f.box(l+i*w/n,.908,z,.023,.566,.028,iron)
    for(const v of [l,r]){
      f.box(v,.413,z,.386,1.661,.537,ashlar)
      f.ball(v,1.419,z,.153,.163,.153,trim)
    }
  }
}
function lowerLanes(){
  // Lawrence Lane north and south. Keep the two breaks before the
  // path that follows the churchyard wall towards the Windrush.
  row('lawrence/north',25790.1,5913.49,25765.45,5909.75,[
    [5912.34,6.81,4.81,2.81,'cd',rubble,'','cc'],
    [5910.98,7.11,5.19,2.7,'mdm',ochre,'attic','mc'],
    [5909.75,5.81,4.46,2.32,'dc',honey,'','cc']])
  row('lawrence/end',25751.11,5907.02,25740.53,5904.84,[[5904.84,5.78,4.47,2.29,'cdc',rubble,'','cc']])
  row('lawrence/south',25749.38,5899.49,25789.79,5906.62,[
    [5901.11,6.87,5.41,2.69,'mdc',rubble,'attic','cc'],
    [5902.89,7.19,4.91,2.55,'dmc',wash,'','cc'],
    [5904.35,5.72,4.62,2.63,'cd',ochre,'','cm'],
    [5906.62,7.23,5.01,2.69,'ccdc',rubble,'','mcc']])
  row('lawrence/meadow',25735.23,5906.72,25730.65,5925.18,[[5925.18,4.44,3.37,2.11,'cgcgd',rubble,'','']])
  row('lawrence/sheds',25730.26,5926.76,25725.58,5941.99,[[5941.99,5.32,4.65,2.72,'cdcd',rubble,'','ccm']])
  row('church-lane/north',25798.3,5848.14,25778.98,5849.83,[
    [5848.83,8.13,5.82,2.78,'sds',ashlar,'','sss'],
    [5849.83,7.21,5.25,2.69,'mdm',honey,'','mm']])
  row('church-lane/south',25770.8,5839.1,25802.69,5838.83,[
    [5839.02,11.17,5.68,3.56,'cgm',rubble,'','cc'],
    [5838.94,7.52,4.95,2.39,'mdm',honey,'attic','mm'],
    [5838.83,6.47,5.31,2.9,'sds',ashlar,'','sss']])
  parcel([[-25768,-5837],[-25739,-5839],[-25737,-5813],[-25769,-5818]],lawn)
  // Priory Lane and the school and smithy yards on the north.
  primarySchool()
  row('priory-lane/north',25880.21,5827.92,25847.71,5821.07,[
    [5825.56,5.29,4.71,2.71,'cdcd',rubble,'','cc'],
    [5823.64,6.13,5.16,2.79,'cdc',honey,'','mc'],
    [5821.07,6.85,5.33,2.91,'ssds',wash,'attic','sss']])
  row('priory-lane/school-room',25884.86,5842.87,25879.21,5874.81,[[5874.81,6.53,4.72,2.89,'mmmmmdmm',rubble,'','cccccc']])
  row('priory-lane/smithy',25880.23,5847.2,25871.34,5844.29,[[5844.29,5.84,3.72,2.52,'ggc',rubble,'','']])
  row('priory-lane/workshop',25847.48,5851.67,25869.2,5857.19,[[5854.52,6.28,3.55,2.34,'ccg',rubble,'',''],[5857.19,6.21,3.64,2.37,'gcgd',rubble,'','']])
  row('priory-lane/south',25847.21,5806.92,25901.7,5814.52,[
    [5808.39,6.1,4.77,2.95,'dcm',ochre,'','cc'],
    [5809.52,7.2,4.97,2.83,'cd',rubble,'','cc'],
    [5811.37,6.9,5.07,2.8,'cdcd',honey,'attic','ccc'],
    [5812.86,6.03,4.64,2.57,'dmc',rubble,'','mc'],
    [5814.52,7.46,5.69,3.23,'sds',ashlar,'','sss']])
  row('priory-lane/lodge',25910.5,5816.3,25935.7,5818.34,[
    [5817.09,6.71,5.14,2.73,'mdc',rubble,'','cm'],
    [5818.34,7.19,5.39,2.74,'cssd',ochre,'attic','ccm']])
  row('priory-lane/yard',25924.51,5775.8,25919.6,5808.13,[[5792.8,6.49,3.02,2.73,'ggcc',rubble,'',''],[5808.13,6.49,3.36,2.73,'gddc',rubble,'','']])
}

// Waterfall House, Mill House and the pump house, SP2512. Keep the
// two narrow courts clear. Riverside openings and plant are inferred.
function riverside(g){
  // Taunt POX0117570 (1890) and POX0063331. Hipped road end and
  // short garden return beyond the parapet, separate from Mill House.
  const water=plot('waterfall',[-25819.12,-6030.63,-25796.7,-6031.78],7.01,5.47,3.06,rubble,
    {hip:true,source:'SP2512 Waterfall House, POX0117570, POX0063331'})
  for(const x of [-8.84,-4.14,.118,4.671,8.711]){
    light(water.front,'upper-'+x,x,4.131,1.294,1.42,2,0,'casement')
    if(x===-4.14)entry(water.front,'court',x)
    else light(water.front,'lower-'+x,x,1.528,1.647,1.44,3,0,'casement')
  }
  for(const h of [1.59,4.122])light(water.left,'road-'+h,0,h,1.431,1.504)
  stack(water.front,6.834,8.611,-3.482,3,honey)
  row('north-mill',25818.3,6019.65,25795.5,6020.19,[
    [6019.94,7.16,4.93,2.91,'cdc',honey,'','mm'],
    [6020.19,6.61,3.51,2.67,'gcgd',rubble,'','']])
  path([[-25825,-6028],[-25804,-6029],[-25788,-6027],[-25784,-6021]],2.54)
  row('mill/home',25869.19,5974.88,25853.38,5975.33,[[5975.33,5.31,5.23,2.75,'ccdcc',rubble,'attic','mcm']])
  // Stone footing at the bank where the terrain drops away.
  const base=run(-25869.19,-5974.88,-25853.38,-5975.33)
  base.box(0,-1.73,-2.655,base.w+.13,1.11,5.43,rubble)
  row('mill/wing',25860.21,5980.89,25853.68,5981.13,[[5981.13,3.63,4.98,2.43,'cm',rubble,'','cc']])
  const {front:f,rear}=plot('pump',[-25860.82,-5956.02,-25861.97,-5972.32],6.31,5.11,2.68,rubble,{cover:slate})
  for(const side of [f,rear]){
    for(const x of [-6.1,-2.1,2.1,6.1]){
      if(x< -5){
        const head=entry(side,'plant',x,2.167,3.169)
        archHead(side,x,head,2.167,.29)
      }else light(side,'plant-'+x,x,2.306,1.746,2.36,3,2,'segmental',{rise:.288})
    }
  }
  stack(f,-6.73,8.84,-3.15,2,rubble)
  row('pump/store',25838.19,5959.48,25827.52,5959.68,[[5959.68,5.98,3.41,2.27,'gccg',rubble,'','']])
  broadleaf(g,-25743,-6014,8.21,true)
  broadleaf(g,-25714,-6007,7.37,true)
}

export function burfordStreets(g){
  riverside(g)
  greatAlmshouses()
  school()
  lowerLanes()
}
