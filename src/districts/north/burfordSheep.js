import {run,face,shell,door,opening,stack,wall,arch,sides,trim,oak,slate} from '../central/highSouthStone.js'
import {range,honey,ashlar,rubble,ochre,wash,blue,green,stoneRoof,gabled} from './burfordStone.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// SP2412–2512. Lamb and mounting block (NHLE 1266455). The low
// return down Priory Lane has four early attic gables. Pattern of
// the two casement sizes and the painted inn board are inferred.
function lamb(){
  const f=run(-26050.21,-5734.66,-26029.93,-5722.33)
  const back=shell(f,8.12,5.42,3.64,rubble,stoneRoof)
  for(let i=0;i<6;i++){
    const x=f.w*((i+.5)/6-.5)
    if(i===1||i===5){
      door(f,x,1.12,2.27,i===1?green:oak)
      f.box(x,2.48,.148,1.84,.22,.32,honey)
    }else opening(f,x,1.42,1.92,1.39,3,1)
    opening(f,x,4.14,i%2?1.21:1.74,1.32,i%2?2:3,1)
    opening(back,x,4.14,1.57,1.38,2,1)
  }
  for(const k of sides)stack(f,k*11.06,8.52,-4.12,3,ashlar)
  f.box(3.67,3.05,-.54,1.06,7.14,1.58,honey)
  f.box(3.67,7.56,-.71,.84,2.31,1.43,ashlar)
  f.box(3.67,8.71,-.71,1.12,.23,1.6,trim)
  f.sign('THE LAMB',-5.95,2.982,.176,3.09,.57,green,trim)
  for(let i=0;i<3;i++)f.box(-9.46+i*.32,.134*i-.191,.59,.35,.96+.26*i,.73,ashlar)
  f.obstacle(-9.14,.59,1.01,.73)
  const lane=run(-26028.46,-5766.21,-26045.81,-5741.93)
  shell(lane,5.64,3.41,2.71,rubble,stoneRoof)
  for(let i=0;i<4;i++){
    const x=lane.w*((i+.5)/4-.5)
    gabled(lane,x,3.44,3.32,3.52,2.04,rubble)
    opening(lane,x,3.77,1.29,1.13,2,1)
    opening(lane,x,1.44,i===2?2.38:1.76,1.31,i===2?4:3,1)
  }
  stack(lane,-14,6.22,-2.69,3,honey)
  // North wing, stabling and brewery around two separate courts.
  range(26031.76,5749.41,26013.52,5740.34,[[5740.34,5.48,3.4,2.38,'ccggd',rubble,'','']])
  range(26026.53,5779.51,25997.83,5768.45,[[5774.53,6.41,4.41,2.58,'dggc',ochre,'','cc'],
    [5768.45,6.54,4.25,2.64,'ggccd',rubble,'','cc']])
  range(26028.84,5721.74,26010.33,5712.58,[[5712.58,8.58,6.28,3.22,'cggdc',rubble,'','cmcc']])
  range(26005.95,5720.8,25996.92,5742.83,[[5742.83,7.22,5.81,3.48,'ccdgdc',honey,'','cccc']])
  range(26004.3,5749.58,25998,5767.49,[[5767.49,5.37,4.17,2.56,'cggc',rubble,'','']])
  parcel([[-26036,-5758],[-26017,-5775],[-25999,-5768],[-26011,-5743]],gravel)
}

// Tanfield House. NHLE 1225264 places the restored hotel and east
// extension after our date. Retain the earlier triple gable, Tudor
// opening and grouped stacks. No modern hotel lettering.
function tanfield(){
  const f=run(-25997.27,-5705.59,-25980.22,-5696.54)
  shell(f,7.34,5.66,3.42,honey,stoneRoof)
  for(const i of [-1,0,1]){
    const x=i*f.w/3
    gabled(f,x,f.w/3,5.63,4.33,3.33,honey)
    opening(f,x,6.87,1.51,1.13,2,1)
    opening(f,x,4.18,2.41,1.41,3,2)
    if(i)opening(f,x,1.54,2.86,1.57,4,2)
    else{
      door(f,0,1.32,2.37,oak)
      arch(f,0,2.24,.84,.44,.243,.167,trim)
    }
    for(const y of [2.58,5.14])f.box(x,y,.106,2.97,.133,.32,trim)
  }
  for(const k of sides)stack(f,k*(f.w/2-.67),8.86,-3.66,k<0?3:2,ashlar)
  range(25988.73,5709.96,25978.4,5730.46,[[5730.46,6.99,5.67,3.38,'mmdcm',honey,'','cmmc']])
  range(25981.81,5733.38,25972.88,5750.41,[[5740.84,5.64,4.49,2.53,'cd',rubble,'','cc'],[5750.41,5.64,4.02,2.25,'ggd',rubble,'','cc']])
  range(26010.14,5712.15,26000.11,5707.61,[[5707.61,7.27,4.68,3.12,'gdc',rubble,'','cc']])
  range(25974.71,5694.47,25957.12,5685.11,[
    [5689.93,6.33,4.44,2.66,'md',honey,'attic','cc'],
    [5685.11,8.63,5.53,3.19,'mdm',ashlar,'single','cm']])
  range(25956.66,5696.06,25949.31,5709.67,[[5709.67,5.32,4.02,2.36,'ggcd',rubble,'','cc']])
  range(25958.27,5724.06,25943.34,5717.78,[[5717.78,4.17,3.05,2.07,'gdcg',rubble,'','']])
  // Bank footprint, stone enclosure and narrow wing on its east.
  range(25945.44,5679.41,25928.24,5670.48,[[5670.48,6.18,6.82,2.48,'sspss',ashlar,'slate','sssss',blue,'BANK']])
  range(25927.95,5669.66,25923.81,5667.02,[[5667.02,6.54,4.29,2.33,'cd',rubble,'','c']])
  wall(-25956.89,-5684.88,-25946.41,-5679.82,1.29)
}

// South-side sequence. Lenthall Cottage (NHLE 1225328), Calendars
// (1266408), Waynes Close (1266456), Roche House (1225268) and the
// Masonic Lodge (1225377). Gretton pl.XIV for the bay fronts and
// two old roadside trees. Avoid the 1912–28 shop restoration.
function south(g){
  range(25928.94,5650.57,25940.56,5654.59,[[5654.59,9.58,5.76,3.34,'scdm',rubble,'attic','mcc']])
  range(25942.87,5655.83,25959.21,5662.42,[
    [5659.16,7.51,5.21,1.92,'sds',honey,'slate','ss',blue],
    [5662.42,7.06,4.96,2.51,'cds',wash,'','sc']])
  range(25962.1,5663.59,25973.3,5668.06,[[5668.06,8.47,5.73,3.25,'mds',ashlar,'timber attic','ss']])
  const f=run(-25973.54,-5668.11,-25985.3,-5673.66)
  shell(f,7.23,5.93,3.59,rubble,stoneRoof)
  for(const k of sides){
    const x=k*3.02
    gabled(f,x,5.98,5.86,4.06,3.56,rubble)
    opening(f,x,7.18,1.83,1.44,2,1)
    const bay=face(f,x,.58)
    bay.box(0,2.38,-.31,3.47,6.44,.64,honey)
    bay.obstacle(0,-.31,3.47,.64)
    for(const y of [1.59,4.61])opening(bay,0,y,2.97,1.63,4,1)
    bay.box(0,5.64,-.27,3.72,.176,.91,trim)
    bay.box(0,2.76,-.27,3.72,.139,.85,trim)
  }
  door(f,0,1.21,2.39)
  arch(f,0,2.06,1.03,1.06,.233,.176)
  stack(f,-5.27,9.44,-3.41,3,rubble)
  range(25985.43,5673.71,26001.12,5680.11,[
    [5677.17,8.79,6.68,3.17,'ssd',ashlar,'attic','ss'],
    [5680.11,8.24,5.84,3.01,'mdc',rubble,'','cc']])
  range(26001.16,5680.33,26047.6,5702.83,[
    [5684.51,6.71,5.37,2.91,'cmd',ochre,'','mc'],
    [5689.91,6.31,4.93,2.54,'cdcd',rubble,'','ccc'],
    [5696.17,6.44,4.62,2.76,'mdcm',honey,'attic','ccc'],
    [5702.83,7.42,5.51,3.27,'mcmd',rubble,'','cmc']])
  range(26047.94,5703.05,26078.77,5716.92,[
    [5708.66,7.11,4.89,2.92,'cmdc',honey,'','mcc'],
    [5713.43,6.28,4.47,2.87,'cdc',rubble,'attic','cc'],
    [5716.92,4.83,3.38,2.07,'gc',ochre,'','']])
  for(const [a,b,A,B,d,h] of [[25941.3,5641,25936.1,5628,6.4,4.4],
    [25966.1,5655,25960.3,5639,6.2,4.8],[25994.2,5663.2,25988.9,5655.6,5.61,4.4],
    [26004,5667,25997.1,5649,5.47,4.82],[26012,5674,26006.8,5661,5.31,4.7],
    [26036,5688,26031,5676,4.46,3.64]])
    range(a,b,A,B,[[B,d,h,2.57,'cgdc',rubble,'','cc']])
  broadleaf(g,-25986,-5677.39,6.37,true)
  broadleaf(g,-25971,-5670.5,5.69,true)
}

export function sheepStreet(g){
  lamb()
  tanfield()
  south(g)
  // Cottage Hospital and entrance at the western end of Sheep Street.
  range(26117.01,5739.73,26143.76,5749.76,[[5749.76,7.95,5.71,3.62,'mmmdmmm',honey,'attic','mmmm']])
  path([[-26137,-5762],[-26134,-5754],[-26131,-5746]],2.83)
  parcel([[-26143,-5754],[-26111,-5742],[-26118,-5718],[-26151,-5733]],lawn)
  range(26095.04,5724.16,26089.45,5734.37,[[5734.37,9.01,4.39,3.07,'cdm',rubble,'','mc']])
}
