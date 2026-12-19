import {upperPlots} from './burfordYards.js'
import {run,wall,shell,opening,door,stack,sash,pediment,arch,trim,oak,slate,sides} from '../central/highSouthStone.js'
import {range,archway,gabled,oriel,parapet,honey,rubble,ashlar,wash,ochre,green,lake,blue,stoneRoof} from './burfordStone.js'
import {tolsey,bull,george,oriels,chapel,policeCourt,tallHouse} from './burfordCivic.js'
import {parcel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// Burford about 1913. OS 25-inch SP2512 and SP2511 for changes of
// line, passages and yards, NHLE grid references for the numbering.
// Fronts and ridges checked against EA 1 m composite DSM minus DTM.
// The upper High Street climbs about 20 m in 200. Short ranges each
// have their own sill. Undocumented doors, shops and dormers inferred.
export function burford(g){
  lowerHigh()
  market()
  theHill(g)
  upperPlots(g)
}

// Gretton, The Burford Records (1920), pl. III, looking north to
// Wysdom's tenements across the end of the street (NHLE 1223797).
function bridgeEnd(){
  const f=run(-25793.16,-5966.3,-25806.78,-5965.24)
  shell(f,6.05,4.52,2.75,rubble,stoneRoof)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*f.w/4
    gabled(f,x,f.w/4,4.52,4.09,2.23,rubble)
    opening(f,x,4.39,1.48,1.179,3,1)
    f.box(x,5.16,.193,1.94,.119,.236,trim)
    if(i===1)door(f,x,1.17,2.24)
    else sash(f,x,1.56,1.62,1.51)
  }
  for(const x of [-6.27,0,6.27])stack(f,x,7.08,-3.09,2,rubble)
  f.sign('1576',-2.03,3,.079,.731,.39,honey,oak)
  // Stable return on the east.
  range(25792.62,5978.96,25791.95,5964.77,[[5964.77,5.98,4.47,2.87,'cgdg',rubble,'','cmc']])
  // Riverside House, NHLE 1223724 and 1223800.
  const house=run(-25796.41,-5951.41,-25797.14,-5940.74)
  shell(house,14.34,9.23,3.12,ashlar,slate)
  parapet(house,9.17)
  for(const k of sides){
    for(const y of [1.92,5.19])sash(house,k*4.07,y,1.11,2.017)
    opening(house,k*2.36,7.921,2.361,1.387,3,2)
    stack(house,k*4.262,11.83,-7.18,3,ashlar)
  }
  for(const y of [1.91,5.19])oriel(house,0,y,5.33,2.24,trim,.95,3)
  for(const y of [3.463,6.661])house.box(0,y,.11,house.w+.12,.166,.456,trim)
  wall(-25798.02,-5965.26,-25797.7,-5961.21,1.97)
  wall(-25797.6,-5956.82,-25797.32,-5951.54,1.97)
  for(const z of [-5961.21,-5956.82]){
    const p=run(-25797.96,z,-25797.26,z)
    p.box(0,1.17,0,.71,2.93,.71,honey)
    p.box(0,2.619,0,.878,.162,.87,trim)
    p.ball(0,2.899,0,.21,.244,.21,ashlar)
  }
  range(25796.3,5940.53,25799.9,5915.9,[
    [5933.71,9.4,6.64,2.41,'pss',ashlar,'parapet','ss',oak],
    [5926.67,6.9,5.03,2.12,'cdm',rubble,'','cc'],
    [5921.35,7.08,4.68,2.19,'sd',honey,'','cc'],
    [5915.9,8.7,5.19,2.55,'scd',rubble,'','ss']
  ])
  // Cob House (1672), in 1909 the projecting three-bay wing of the
  // vicarage. Plate III and NHLE 1224292, 1266917.
  const cob=run(-25817.37,-5912.88,-25814.36,-5925.05)
  shell(cob,6.64,6.92,3.29,honey,stoneRoof)
  for(const x of [-3.92,0,3.92]){
    opening(cob,x,4.906,1.45,2.41,2,1)
    cob.box(x,6.76,.041,2.36,1.24,.301,honey)
    if(x===0){
      arch(cob,0,7.37,1.291,.463,.219,.144,trim)
      cob.box(x,7.383,.076,2.27,.37,.186,honey)
    }else pediment(cob,x,7.37,2.53,.525)
    cob.ball(x,6.799,.17,.372,.421,.075,ashlar)
    if(x===0)cob.sign('1672',0,6.796,.242,.576,.22,ashlar,oak)
    opening(cob,x,1.76,1.19,1.442,2,1)
  }
  stack(cob,5.78,10.19,-3.33,3,honey)
  range(25814.07,5925.42,25813.91,5935.87,[[5935.87,5.21,3.77,1.97,'gcg',rubble,'','cc']])
  const vicarage=run(-25838.68,-5917.69,-25824.66,-5914.14)
  shell(vicarage,9.53,8.72,2.97,rubble,slate)
  for(const x of [-4.51,0,4.51])for(const y of [1.91,4.783,7.357])sash(vicarage,x,y,1.28,y<3?2.3:1.681)
  stack(vicarage,-5.69,11.118,-4.76,4,rubble)
}

function lowerHigh(){
  bridgeEnd()
  // East side, Lawrence Lane to Church Lane. Grammar school at the
  // corner, then Nos 23–31. NHLE 1223727 for the heavy sash lintels.
  range(25800.15,5908.99,25810.84,5846.38,[
    [5899.16,9.68,6.17,3.64,'mmdm',ochre,'attic','mmm',oak],
    [5888.22,8.81,6.13,3.46,'mdmm',ochre,'gable','mmm',oak],
    [5880.87,9.6,6.45,3.07,'cmg',rubble,'','mm'],
    [5875.28,7.1,5.19,2.69,'sdw',rubble,'','ss',blue],
    [5869.4,7.33,5.29,2.64,'cds',ashlar,'','ss'],
    [5863.6,7.38,5.08,2.37,'md',honey,'','cc'],
    [5856.67,8.07,4.93,2.42,'dcw',rubble,'pent','ss',oak],
    [5846.38,10.76,5.39,2.86,'swdw',honey,'attic','ssm',lake]
  ])
  // Vicarage coach house, spur to the smithy, the Bear and the hall
  // on the north corner of Priory Lane.
  range(25822.02,5898.47,25820.43,5903.42,[[5903.42,4.14,4.63,2.34,'gg',rubble,'','c']])
  range(25833.62,5851.21,25822.99,5897.91,[
    [5859.49,7.86,4.62,2.53,'sdc',honey,'','sc'],
    [5865.47,7.25,4.82,2.7,'cd',rubble,'','cc'],
    [5871.84,8.49,5.04,2.43,'gcd',rubble,'','cc'],
    [5879.71,8.62,5.18,2.66,'sds',ashlar,'','ss'],
    [5890.25,7.32,4.58,2.62,'ccdm',rubble,'attic','ccc',lake],
    [5897.91,6.34,3.98,2.27,'gc',rubble,'','cc']
  ])
  range(25838.01,5819.33,25833.14,5851.08,[
    [5837.1,9.39,8.32,3.37,'sspss',ashlar,'slate','sssss',oak],
    [5840.62,archway,5.55,5.67,2.28,rubble,2.5],
    [5851.08,7.79,5.51,3.48,'sbdw',rubble,'attic','sss',blue]
  ])
  range(25812.22,5837.96,25817.38,5805.62,[
    [5821.66,8.62,5.42,3.33,'mmdmm',rubble,'gable','mmm',oak],
    [5815.73,7.97,5.53,3.18,'wwd',ashlar,'','ss',green],
    [5805.62,8.65,5.73,2.89,'spsw',honey,'attic','sss',green]
  ])
  // Inn below the Priory turn (NHLE 1224324) and College Yard.
  range(25843.76,5774.69,25836.66,5806.63,[
    [5780.11,6.68,4.96,2.64,'wd',honey,'','sc',oak],
    [5784.4,6.12,5.12,2.78,'dw',rubble,'','cc'],
    [5790.3,7.49,5.12,2.77,'sdw',wash,'pent','ss',blue],
    [5796.3,7.88,5.18,2.95,'wds',rubble,'','ss',green],
    [5800.33,7.16,5.41,2.64,'dw',ochre,'','sc',oak],
    [5806.63,7.51,5.25,3.26,'bds',rubble,'attic','ss',lake]
  ])
  range(25847.77,5757.9,25844.21,5774.57,[
    [5766.74,8.77,5.89,3.27,'wdw',wash,'pent','sss',green,'POST OFFICE'],
    [5771.22,8.43,5.18,2.58,'scd',honey,'','cc'],
    [5774.57,archway,7.18,5.25,2.63,rubble,1.78]
  ])
}

function market(){
  range(25817.38,5805.62,25829.51,5749.18,[
    [5797.7,7.91,5.15,2.8,'cdw',honey,'attic','scs',oak],
    [5792.31,8.6,5.19,2.59,'sd',rubble,'','ss'],
    [5784.37,8.02,4.96,2.57,'sps',wash,'parapet','sss',lake],
    [5777.48,7.75,6.11,3.49,'wdw',honey,'single','ms',blue],
    [5772.89,8.03,5.21,2.86,'wd',rubble,'','sc',oak],
    [5767.39,7.11,5.29,2.37,'dw',ashlar,'pent','ss',green],
    [5763.16,7.68,5.17,2.64,'sd',wash,'','cc'],
    [5757.86,8.01,5.53,2.88,'md',honey,'','mc'],
    [5749.18,8.72,5.39,2.64,'spss',rubble,'slate','sss',oak]
  ])
  range(25823.77,5747.15,25826.74,5733.87,[[5733.87,chapel]])
  range(25833.42,5733.81,25844.82,5677.73,[
    [5726.41,7.98,5.76,3.05,'sds',rubble,'attic','ss'],
    [5718.9,8.21,5.92,3.21,'bdw',honey,'','sss',blue],
    [5714.62,archway,6.8,5.91,2.93,honey,2.39],
    [5701.88,8.91,5.85,3.18,'sbdsb',ashlar,'attic','ssss',green],
    [5697.82,6.74,6.23,3.61,'wd',wash,'single','ss',lake],
    [5693.49,7.15,6.32,3.42,'dw',rubble,'','ss',oak],
    [5688.81,8.27,6.08,3.28,'sw',honey,'','ms',blue],
    [5677.73,8.16,5.77,3.49,'mmdm',wash,'timber attic','mmmm',oak]
  ])
  // West side inns. NHLE 1224330 and 1266802:
  // omit the Mermaid's twentieth-century mullions and projecting bays.
  range(25855.68,5730.23,25849.38,5752.14,[
    [5741.34,8.78,5.64,3.22,'sds',rubble,'slate attic','sss',green],
    [5748.26,7.76,5.48,3.06,'wdw',ashlar,'pent','ss',lake],
    [5752.14,6.7,5.24,2.87,'sd',ochre,'','cc']
  ])
  range(25859.06,5696.51,25855.68,5730.23,[
    [5706.32,7.64,5.34,2.96,'wdw',rubble,'attic','sss',blue],
    [5712.07,7.71,5.82,3.17,'dsw',honey,'','ss',oak],
    [5722.99,9.33,6.05,3.37,'wdsw',ashlar,'parapet','sbbs',green],
    [5730.23,7.52,6.17,3.02,'mdw',honey,'attic','ms',green]
  ])
  // George arch and Red Lion House (NHLE 1266762), then the
  // chemist at 124 (1224598). Taunt CC57/00428 for the roofs and
  // shop awnings looking north through the 1895 hiring fair.
  range(25870.51,5651.4,25859.35,5695.65,[
    [5659.36,7.96,6.56,3.57,'bds',wash,'pent','ss',green,'CHEMIST'],
    [5666.57,8.59,8.23,2.79,'wds',ashlar,'parapet','ss',oak],
    [5672.18,7.89,6.21,3.31,'bd',wash,'single slate','sss',lake],
    [5676.43,george],
    [5682.75,7.69,5.97,3.32,'dww',wash,'single','sss',blue],
    [5689.11,8.28,5.99,3.64,'wdw',honey,'attic','ss',green],
    [5695.65,8.86,5.42,3.31,'sdb',rubble,'attic','ss',lake]
  ])
  range(25844.06,5667.57,25851.27,5634.55,[
    [5658.96,8.08,5.29,2.89,'wdw',ochre,'attic','sss',green],
    [5647.12,bull],
    [5642.26,7.39,6.28,3.49,'dw',wash,'','ss',lake],
    [5634.55,8.67,8.26,2.51,'wdw',wash,'timber','ss',oak,'LONDON HOUSE']
  ])
  // NHLE 1224037, 1224106 and 1224038. Keep the Highway below the
  // height of its 1922 addition, with two projecting first-floor bays.
  range(25851.27,5634.55,25866.16,5579.18,[
    [5623.58,oriels],
    [5612.2,8.59,6.17,3.47,'dbpbd',ashlar,'parapet','sssss',blue],
    [5602.52,7.82,5.6,2.96,'dbbd',wash,'','bssb',oak],
    [5596.41,9.02,6.67,3.66,'wd',rubble,'single','mm',green],
    [5590.77,8.08,6.32,3.53,'dw',wash,'timber','ss',blue],
    [5585.33,6.34,5.27,2.88,'wds',honey,'pent','ss',green],
    [5579.18,7.44,4.89,2.53,'dsd',wash,'','ss',blue]
  ])
  range(25875.5,5629.29,25872.11,5639.32,[[5639.32,tolsey]])
  range(25891.85,5577.16,25876.36,5627.89,[
    [5587.72,9.21,6.21,3.16,'spss',rubble,'attic','sss',green],
    [5594.92,7.64,5.91,3.56,'wdw',ashlar,'','ms',blue],
    [5600.54,7.58,6.08,3.2,'swd',wash,'single','so',oak],
    [5607.24,8.48,6.29,3.34,'wdw',honey,'attic','ss',lake],
    [5614.26,8.97,6.24,3.32,'wds',rubble,'','ss',green],
    [5627.89,tallHouse]
  ])
}

function theHill(g){
  // East side above Swan Lane. NHLE 1224184, 1267021 and 1224041.
  range(25869.61,5569.05,25883.9,5515.3,[
    [5564.89,8.12,5.89,3.38,'sm',honey,'','sc',green],
    [5560.5,8.26,6.04,3.43,'dm',honey,'','cs',green],
    [5555.27,9.23,6.26,3.11,'md',rubble,'','mm',oak],
    [5547.71,9.61,6.4,3.18,'sds',ashlar,'','sss',blue],
    [5540.51,9.33,5.29,3.13,'dmc',ochre,'attic','sc'],
    [5534.71,7.81,5.62,3.02,'cds',wash,'','ss',blue],
    [5528.52,7.48,5.64,2.88,'sd',honey,'','ss'],
    [5515.3,8.66,6.62,3.32,'sspsm',rubble,'','ssssm',green]
  ])
  range(25883.9,5515.3,25899.96,5442.32,[
    [5512.01,archway,8.21,5.61,2.85,rubble,2.58],
    [5505.84,9.36,5.51,3.01,'sds',rubble,'','sss',lake],
    [5499.46,6.73,4.73,2.4,'dmc',honey,'','cc'],
    [5493.71,7.36,4.42,2.28,'md',rubble,'','mc',oak],
    [5486.75,6.54,4.61,2.61,'cdm',wash,'attic','cs',green],
    [5476.45,7.95,5.06,2.87,'sps',ashlar,'','sss',blue],
    [5467.15,7.49,5.33,3.36,'dms',rubble,'attic','mss',oak],
    [5457.3,8.71,5.6,2.87,'sdsd',honey,'','sss'],
    [5442.32,7.69,5.18,2.85,'mdccdm',rubble,'attic','cmcc']
  ])
  range(25918.8,5492.51,25891.85,5577.16,[
    [5501.84,6.81,4.41,2.89,'sds',ochre,'attic','ss',green],
    [5508.89,7.96,5.08,2.76,'cds',rubble,'','cc'],
    [5515.86,8.51,6.47,3.19,'sps',ashlar,'parapet','sss',lake],
    [5525.47,9.14,5.83,3.27,'scdm',honey,'attic','msm',oak],
    [5539.3,policeCourt],
    [5546.94,7.98,5.29,3.16,'mdm',rubble,'gable','mm',oak],
    [5553.2,7.47,5.54,3.07,'dms',honey,'','ms',green],
    [5559.4,7.86,5.96,3.21,'sdc',wash,'','ss',blue],
    [5564.73,8.61,6.23,3.22,'ds',rubble,'','ss'],
    [5570.34,7.28,6.52,3.25,'md',honey,'single','ms'],
    [5577.16,8.99,5.66,3.17,'sds',rubble,'attic','sss',oak]
  ])
  range(25929.99,5419.92,25919.53,5484.6,[
    [5429.75,7.47,4.97,2.7,'sds',honey,'','ss',green],
    [5437.88,6.94,5.16,2.71,'dcs',rubble,'attic','cc'],
    [5444.91,6.39,5.04,2.84,'md',ochre,'','cm'],
    [5451.12,6.74,4.93,2.81,'dmc',rubble,'','cc',lake],
    [5457.04,6.61,4.51,2.47,'cd',wash,'','cc'],
    [5462.55,6.37,4.64,2.21,'dc',rubble,'','cc'],
    [5471.9,6.97,4.68,2.19,'cdc',honey,'attic','cs',blue],
    [5478.3,6.4,4.49,2.07,'sd',rubble,'','cc',green],
    [5484.6,6.87,4.58,2.43,'dsc',honey,'','cs']
  ])
  // Grass flanking the ascent. One of the large standards is
  // shown in the Gretton frontispiece. Other crown sizes inferred.
  parcel([[-25892,-5567],[-25888,-5565],[-25909,-5485],[-25917,-5433],
    [-25926,-5434],[-25918,-5485],[-25906,-5535]],lawn)
  parcel([[-25869,-5568],[-25883,-5520],[-25901,-5443],[-25907,-5433],
    [-25901,-5485],[-25879,-5567]],lawn)
  for(const p of [[-25895,-5557,10.6],[-25903,-5531,8.4],[-25912,-5499,11.1],
    [-25917,-5464,8.4],[-25921,-5430,8.2],[-25881,-5539,8.2],
    [-25894,-5493,7.7],[-25902,-5457,8.5]])broadleaf(g,...p,true)
}
