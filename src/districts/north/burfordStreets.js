import {run,face,shell,door,stack,opening,arch,pi,sides,trim,oak,iron,slate} from '../central/highSouthStone.js'
import {range,stoneRoof,honey,ashlar,rubble,ochre,wash} from './burfordStone.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// Burford c.1913, OS SP2512 and SP2412. Each surveyed range runs left
// to right from the street, using the same westing/northing notation
// as the High Street. EA 1 m roof heights for surviving ranges. Openings
// and roof pitches where unrecorded follow neighbouring buildings.
function greatAlmshouses(){
  // NHLE 1053285 and Gretton pl.II. Four paired lights, three entrances
  // and two blocked openings. Keep the small bellcote at the north joint.
  const f=run(-25706.32,-5854.1,-25712.91,-5835.3)
  shell(f,5.53,4.77,3.43,rubble,stoneRoof)
  f.box(0,2.84,.09,f.w,.13,.26,ashlar)
  for(const x of [-6.51,-2.31,2.29,6.62]){
    for(const y of [1.53,3.85]){
      const h=y<2?1.26:.96
      opening(f,x,y,1.21,h,2,0)
      for(const j of sides){
        arch(f,x+j*.296,y+h/2-.27,.276,.242,.043,.069)
        if(y<2)f.box(x+j*.296,y,.083,.034,h,.029,iron)
      }
      if(y<2)f.box(x,2.41,.113,1.83,.11,.34,trim)
    }
  }
  for(const x of [-8.59,-4.46,0,4.42,8.53]){
    const blocked=Math.abs(x)>8
    if(blocked)f.box(x,1.03,.042,.93,2.13,.11,ashlar)
    else door(f,x,.99,2.14,oak)
    arch(f,x,2.07,.58,.33,.214,.141,trim)
  }
  f.box(0,2.67,.172,1.46,.42,.172,ashlar)
  for(const x of [-8.8,8.71])stack(f,x,7.72,-2.8,2,rubble)
  range(25703.81,5866.98,25707.1,5854.63,[[5854.63,10.89,5.38,3.42,'mmdm',honey,'','mmc']])
  const end=face(f,-9.74,-.13)
  end.box(0,5.32,0,.86,1.24,.59,ashlar)
  end.box(0,5.28,.32,.377,.72,.08,iron)
  end.gable(0,5.87,0,.68,.71,1.06,trim,pi/2)
  range(25677.21,5851.47,25694.93,5858.24,[[5858.24,5.76,3.64,2.16,'ccdc',rubble,'','']])
  range(25712.78,5824.89,25693.62,5818.23,[[5818.23,7.46,4.91,3.01,'cmdcm',rubble,'','ccmc']])
}

function school(){
  // Simon Wysdom's school, NHLE 1267149. Stone three-light windows,
  // lowered eastern bay, raised tablet and coped gable return.
  const f=run(-25778.94,-5849.85,-25741.92,-5851.94)
  const rear=shell(f,8.81,6.46,2.34,rubble,slate)
  for(let i=-3;i<=3;i++){
    const x=i*5.29,y=i===3?-.38:0
    for(const side of [f,rear]){
      for(const h of [1.69,4.81]){
        opening(side,x,h+y,2.26,1.92,3,2,ashlar)
        side.box(x,h+1.12+y,.132,2.73,.13,.29,trim)
      }
    }
  }
  door(f,13.21,1.27,2.38,oak)
  arch(f,13.21,2.21,.79,.55,.23,.127)
  f.box(0,5.99,.072,f.w+.12,.17,.27,trim)
  f.box(15.82,2.99,.154,2.64,.64,.243,ashlar)
  f.sign('1579',15.82,2.99,.291,.89,.34,ashlar,oak)
  stack(f,17.66,8.71,-4.33,3,ashlar)
  range(25731.29,5852.02,25728.12,5882.16,[[5882.16,10.29,5.38,3.22,'cmdmccm',honey,'','mmccmm']])
  range(25767.8,5870.79,25752.81,5867.16,[[5867.16,7.79,4.03,2.77,'mmcm',rubble,'','']])
  parcel([[-25791,-5892],[-25753,-5886],[-25757,-5860],[-25794,-5860]],gravel)
}

function lowerLanes(){
  // Lawrence Lane north and south. Keep the two breaks before the
  // path that follows the churchyard wall towards the Windrush.
  range(25790.1,5913.49,25765.45,5909.75,[
    [5912.34,6.81,4.81,2.81,'cd',rubble,'','cc'],
    [5910.98,7.11,5.19,2.7,'mdm',ochre,'attic','mc'],
    [5909.75,5.81,4.46,2.32,'dc',honey,'','cc']])
  range(25751.11,5907.02,25740.53,5904.84,[[5904.84,5.78,4.47,2.29,'cdc',rubble,'','cc']])
  range(25749.38,5899.49,25789.79,5906.62,[
    [5901.11,6.87,5.41,2.69,'mdc',rubble,'attic','cc'],
    [5902.89,7.19,4.91,2.55,'dmc',wash,'','cc'],
    [5904.35,5.72,4.62,2.63,'cd',ochre,'','cm'],
    [5906.62,7.23,5.01,2.69,'ccdc',rubble,'','mcc']])
  range(25735.23,5906.72,25730.65,5925.18,[[5925.18,4.44,3.37,2.11,'cgcgd',rubble,'','']])
  range(25730.26,5926.76,25725.58,5941.99,[[5941.99,5.32,4.65,2.72,'cdcd',rubble,'','ccm']])
  range(25798.3,5848.14,25778.98,5849.83,[
    [5848.83,8.13,5.82,2.78,'sds',ashlar,'','sss'],
    [5849.83,7.21,5.25,2.69,'mdm',honey,'','mm']])
  range(25770.8,5839.1,25802.69,5838.83,[
    [5839.02,11.17,5.68,3.56,'cgm',rubble,'','cc'],
    [5838.94,7.52,4.95,2.39,'mdm',honey,'attic','mm'],
    [5838.83,6.47,5.31,2.9,'sds',ashlar,'','sss']])
  parcel([[-25768,-5837],[-25739,-5839],[-25737,-5813],[-25769,-5818]],lawn)
  // Priory Lane and the school and smithy yards on the north.
  range(25904.6,5835.2,25885.4,5829.4,[[5829.4,6.14,4.85,2.42,'mmmdm',rubble,'','mcmc']])
  range(25880.21,5827.92,25847.71,5821.07,[
    [5825.56,5.29,4.71,2.71,'cdcd',rubble,'','cc'],
    [5823.64,6.13,5.16,2.79,'cdc',honey,'','mc'],
    [5821.07,6.85,5.33,2.91,'ssds',wash,'attic','sss']])
  range(25884.86,5842.87,25879.21,5874.81,[[5874.81,6.53,4.72,2.89,'mmmmmdmm',rubble,'','cccccc']])
  range(25880.23,5847.2,25871.34,5844.29,[[5844.29,5.84,3.72,2.52,'ggc',rubble,'','']])
  range(25847.48,5851.67,25869.2,5857.19,[[5854.52,6.28,3.55,2.34,'ccg',rubble,'',''],[5857.19,6.21,3.64,2.37,'gcgd',rubble,'','']])
  range(25847.21,5806.92,25901.7,5814.52,[
    [5808.39,6.1,4.77,2.95,'dcm',ochre,'','cc'],
    [5809.52,7.2,4.97,2.83,'cd',rubble,'','cc'],
    [5811.37,6.9,5.07,2.8,'cdcd',honey,'attic','ccc'],
    [5812.86,6.03,4.64,2.57,'dmc',rubble,'','mc'],
    [5814.52,7.46,5.69,3.23,'sds',ashlar,'','sss']])
  range(25910.5,5816.3,25935.7,5818.34,[
    [5817.09,6.71,5.14,2.73,'mdc',rubble,'','cm'],
    [5818.34,7.19,5.39,2.74,'cssd',ochre,'attic','ccm']])
  range(25924.51,5775.8,25919.6,5808.13,[[5792.8,6.49,3.02,2.73,'ggcc',rubble,'',''],[5808.13,6.49,3.36,2.73,'gddc',rubble,'','']])
}

// Waterfall House, Mill House and the pump house, SP2512. Keep the
// two narrow courts clear. Riverside openings and plant are inferred.
function riverside(g){
  range(25819.12,6030.63,25796.7,6031.78,[[6031.78,7.01,5.47,3.06,'mdcmc',rubble,'attic','cccc']])
  range(25818.3,6019.65,25795.5,6020.19,[
    [6019.94,7.16,4.93,2.91,'cdc',honey,'','mm'],
    [6020.19,6.61,3.51,2.67,'gcgd',rubble,'','']])
  path([[-25825,-6028],[-25804,-6029],[-25788,-6027],[-25784,-6021]],2.54)
  range(25869.19,5974.88,25853.38,5975.33,[[5975.33,5.31,5.23,2.75,'ccdcc',rubble,'attic','mcm']])
  // Stone footing at the bank where the terrain drops away.
  const base=run(-25869.19,-5974.88,-25853.38,-5975.33)
  base.box(0,-1.73,-2.655,base.w+.13,1.11,5.43,rubble)
  range(25860.21,5980.89,25853.68,5981.13,[[5981.13,3.63,4.98,2.43,'cm',rubble,'','cc']])
  const f=run(-25860.82,-5956.02,-25861.97,-5972.32)
  const rear=shell(f,6.31,5.11,2.68,rubble,slate)
  for(const side of [f,rear]){
    for(const x of [-6.1,-2.1,2.1,6.1]){
      if(x< -5)door(side,x,2.17,3.18,oak)
      else opening(side,x,2.31,1.69,2.33,3,4,ashlar)
      arch(side,x,3.47,1.17,.32,.15,.17)
    }
  }
  stack(f,-6.73,8.84,-3.15,2,rubble)
  range(25838.19,5959.48,25827.52,5959.68,[[5959.68,5.98,3.41,2.27,'gccg',rubble,'','']])
  broadleaf(g,-25743,-6014,8.21,true)
  broadleaf(g,-25714,-6007,7.37,true)
}

export function burfordStreets(g){
  riverside(g)
  greatAlmshouses()
  school()
  lowerLanes()
}
