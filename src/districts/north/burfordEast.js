import {run,face,door,shell,opening,arch,oak,pi,trim,iron,slate,sides} from '../central/highSouthStone.js'
import {range,gabled,honey,rubble,ashlar,ochre,wash,stoneRoof} from './burfordStone.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// OS SP2512. The eastern approach about 1913. Omit modern shop and
// guest-house signage. Plot divisions from the sheet, main ridge
// levels from EA 1 m DSM. Secondary openings and materials inferred.
function archedLight(f,x,y,r,h){
  f.box(x,y+h/2,.051,2*r,h,.121,'#364247')
  f.cyl(x,y+h,.05,r,r,.124,'#364247',16,0,pi/2)
  arch(f,x,y+h,r+.07,r+.07,.15,.158)
  f.box(x,y,.142,r*2+.47,.173,.38,trim)
  for(const k of sides){
    f.box(x+k*(r+.08),y+h/2,.142,.17,h,.224,ashlar)
    f.box(x+k*r*.34,y+h/2+.21,.148,.047,h+.43,.059,trim)
  }
  for(let i=1;i<=5;i++)f.box(x,y+h*i/5,.15,2*r,.043,.052,trim)
}

// Baptist chapel. NHLE 1266238. The four round heads face the road,
// the hooded double door and burial-ground gates face east.
function baptist(){
  const f=run(-25653.16,-5622.69,-25664.89,-5627.88)
  shell(f,7.13,6.03,2.49,rubble,stoneRoof)
  for(const i of [-1.5,-.5,.5,1.5])archedLight(f,i*3.16,1.59,.73,2.69)
  const east=face(f,-f.w/2,-3.56,-pi/2)
  door(east,0,1.79,2.63)
  east.box(0,2.96,.49,2.54,.231,1.12,trim)
  for(const k of sides){
    archedLight(east,k*2.21,1.57,.55,2.68)
    east.beam(k*.82,2.24,.14,k*.82,2.87,.92,.12,ashlar)
  }
  archedLight(east,0,3.61,.678,1.43)
  range(25658.41,5616.74,25664.09,5600.13,[[5600.13,4.64,3.09,1.83,'sdss',rubble,'','']])
  for(const k of sides){
    const x=k*1.59
    east.box(-2.81,1.12,4.31+x,.52,2.71,.52,ashlar,pi/4)
    east.cyl(-2.81,2.77,4.31+x,.11,.51,.66,trim,4)
    east.obstacle(-2.81,4.31+x,.59,.59)
  }
  path([[-25650,-5625],[-25651,-5617],[-25659,-5598],[-25669,-5566]],1.53)
  parcel([[-25651,-5618],[-25640,-5613],[-25659,-5551],[-25669,-5555]],lawn)
}

function street(){
  // North side, including the meeting room and the corner of
  // Guildenford. Retain small passages to the adjoining plots.
  range(25829.7,5677.26,25810.52,5676.81,[[5677.04,5.81,5.69,2.84,'cdm',honey,'','cc'],
    [5676.81,5.69,4.53,2.76,'gdc',rubble,'attic','cc']])
  range(25809.91,5676.79,25799.58,5677.68,[[5677.68,7.56,5.11,2.81,'cdm',rubble,'','cc']])
  range(25798.82,5677.88,25781.53,5675.55,[
    [5676.75,9.19,5.88,3.32,'mmm',ochre,'single','mm'],
    [5675.55,6.59,5.07,2.95,'dcm',rubble,'attic','cc']])
  range(25765.4,5672.43,25725.61,5663.37,[
    [5670.2,11.77,6.13,3.51,'cmmd',honey,'single','mcm'],
    [5668.28,10.39,5.8,3.08,'sds',ashlar,'','sss'],
    [5666.44,7.34,5.09,2.97,'mdc',rubble,'attic','cc'],
    [5665.19,6.62,4.39,2.76,'cd',wash,'','cc'],
    [5663.37,6.91,4.89,2.74,'cdc',ochre,'','cm']])
  range(25714.38,5660.89,25655.86,5637.08,[
    [5656.84,9.52,5.37,3.12,'mdm',rubble,'','mc'],
    [5653.67,12.4,5.11,3.18,'ccdc',ochre,'attic','cc'],
    [5649.14,10.29,6.17,3.04,'msdm',honey,'gable','mm'],
    [5645.44,9.97,4.98,2.83,'cdm',rubble,'','cc'],
    [5642.21,6.18,4.13,2.77,'cdc',wash,'','cc'],
    [5639.98,6.31,5.07,2.6,'dc',honey,'','cc'],
    [5637.08,6.82,4.64,2.97,'mdc',rubble,'attic','mc']])
  range(25655.56,5636.98,25621.18,5620.22,[
    [5632.68,6.91,5.04,2.89,'dmc',rubble,'','cc'],
    [5628.01,7.36,5.39,2.41,'sds',ashlar,'slate','sss'],
    [5624.68,7.19,4.7,2.34,'cd',ochre,'','cc'],
    [5620.22,6.52,4.32,2.82,'ccdc',rubble,'attic','cm']])
  // South side. The medieval Bull Cottage range is still stabling
  // (NHLE 1225698). Nos.14 and its neighbours predate the removal
  // of the arch in Gretton pl.I. Its original position is uncertain.
  range(25799.21,5665.74,25834.52,5666.73,[
    [5666.08,5.31,3.26,2.32,'gccg',rubble,'',''],
    [5666.43,4.58,3.24,2.04,'cgg',honey,'',''],
    [5666.73,4.91,3.48,2.24,'cgdc',rubble,'','']])
  range(25783.91,5663.95,25793.83,5665.37,[[5665.37,6.15,3.86,2.71,'gdc',rubble,'attic','c']])
  range(25730.71,5653.08,25783.81,5663.91,[
    [5655.14,6.78,5.49,2.86,'mdm',honey,'','mm'],
    [5657.29,6.96,5.13,3.13,'cdcd',rubble,'','mcc'],
    [5659.76,8.33,5.64,3.36,'dmsm',ochre,'attic','mcc'],
    [5662.09,9.62,5.78,3.31,'sdsd',ashlar,'','sss'],
    [5663.91,8.31,4.29,3.02,'cdc',rubble,'','cc']])
  range(25776.4,5652.64,25777.47,5644.7,[[5644.7,4.84,4.14,2.01,'cggc',rubble,'','cc']])
  range(25760.72,5649.1,25762.7,5643.05,[[5643.05,5.41,4.38,2.84,'ccdc',rubble,'','cc']])
  range(25756.18,5648.3,25753.81,5641.94,[[5641.94,5.21,4.67,2.28,'gcg',honey,'','cc']])
  range(25779.03,5636.53,25744.85,5630.5,[[5633.31,5.61,3.94,2.29,'ccgd',rubble,'',''],
    [5630.5,5.74,4.25,2.36,'ggcgc',rubble,'','cc']])
  range(25699.75,5641.69,25721.81,5650.16,[
    [5646.28,15.17,6.08,3.59,'mmmd',honey,'','mmm'],
    [5650.16,12.77,5.26,3.12,'gcd',rubble,'','cc']])
  range(25673.66,5631.2,25688.74,5637.03,[[5637.03,5.86,4.31,2.61,'cdcc',ochre,'','mcc']])
  baptist()
}

function guildenford(){
  // NHLE 1223723, Nos.1–2 with gabled dormers, and the cottage
  // ranges facing Castle's Almshouses across the wider northern bend.
  range(25717.71,5681.15,25712.82,5694.76,[
    [5687.8,6.7,4.5,2.68,'cd',rubble,'attic','cc'],
    [5694.76,6.52,4.56,2.83,'dc',honey,'attic','cc']])
  range(25712.72,5694.86,25705.18,5715.21,[[5705.1,6.76,4.32,2.78,'dcm',rubble,'','mc'],
    [5715.21,6.62,4.73,2.86,'cdc',ochre,'','cc']])
  range(25699.3,5722.25,25675.17,5763.62,[
    [5732.11,6.46,4.81,2.71,'cdcd',honey,'','ccc'],
    [5745.13,5.92,5.08,2.77,'ccddcm',rubble,'','cmcc'],
    [5754.36,6.63,5.22,2.7,'cdcd',wash,'','mcc'],
    [5763.62,6.16,4.97,2.73,'mcd',honey,'','ccc']])
  range(25706.63,5687.36,25711.91,5671.15,[[5678.72,6.28,4.8,2.74,'cdm',rubble,'','cc'],
    [5671.15,6.02,5.26,2.69,'dcm',honey,'attic','mc']])
  range(25665.72,5730.16,25675.23,5705.86,[[5718.1,5.23,4.14,2.41,'dcdc',rubble,'','cc'],
    [5705.86,5.17,4.22,2.37,'cdcd',rubble,'','cc']])
  range(25654.61,5744.14,25659.86,5733.51,[[5733.51,8.04,4.75,2.71,'mddm',honey,'','cc']])
  path([[-25682,-5740],[-25672,-5735],[-25669,-5722]],1.49)
  range(25710.83,5790.33,25728.6,5800.39,[[5800.39,5.64,4.12,2.63,'gcgcd',rubble,'','cc']])
  range(25702.51,5785.52,25710.5,5790.16,[[5790.16,9.71,5.02,2.73,'mdc',ochre,'','cc']])
  range(25662.61,5790.59,25651.96,5784.94,[[5784.94,9.47,4.81,3.21,'cdc',honey,'','cc']])
}

function east(g){
  // Tannery yards and the mill stables, before conversion. NHLE
  // 1225592 for the gables, oculus, loft doors and mounting block.
  range(25566.91,5590.83,25545.46,5630.94,[
    [5604.48,4.75,3.62,2.23,'ccgd',rubble,'',''],
    [5619.72,6.28,4.81,2.49,'ggccc',rubble,'','ccc'],
    [5630.94,5.09,4.34,2.24,'gdc',honey,'','cc']])
  range(25523.75,5609.34,25510.17,5600.06,[[5600.06,6.88,4.01,2.94,'ggcd',rubble,'','cc']])
  range(25548.23,5599.21,25528.47,5587.41,[[5587.41,5.66,3.43,2.76,'cggcc',ochre,'','']])
  range(25497.27,5558.18,25476.69,5547.05,[[5554.39,7.64,4.07,2.71,'cgc',rubble,'','cc'],
    [5547.05,10.94,5.67,3.11,'sps',ashlar,'slate parapet','sss']])
  const f=run(-25462.21,-5529.06,-25448.41,-5520.25)
  shell(f,8.42,4.47,3.12,rubble,stoneRoof)
  for(const k of sides){
    const x=k*5.34
    gabled(f,x,5.87,4.38,5.66,3.22,rubble)
    f.box(x,4.18,.139,1.47,1.91,.197,oak)
    f.box(x,4.21,.256,.059,1.96,.089,iron)
    if(k<0){
      f.cyl(x,6.08,.16,.51,.51,.29,trim,16,0,pi/2)
      f.cyl(x,6.08,.311,.39,.39,.068,iron,16,0,pi/2)
      opening(f,x,1.42,2.16,1.57,3,1)
      arch(f,x,2.33,1.29,.37,.11,.19)
    }else for(const j of sides){
      door(f,x+j*1.23,2.03,2.21)
      arch(f,x+j*1.23,2.1,1.13,.71,.22,.181)
    }
  }
  door(f,0,1.31,2.31,oak)
  for(let i=0;i<3;i++)f.box(2.33+i*.31,.129*i-.13,.61,.33,.89+i*.19,.76,ashlar)
  for(const [a,b,A,B,d] of [[25448,5530,25429,5562,5.92],[25432,5564,25424,5559,6.32],
    [25467,5542,25451,5569,6.97],[25457,5573,25448,5589,7.72],[25448,5594,25430,5594.6,5.62]])
    range(a,b,A,B,B-b>24?[[b+(B-b)*.43,d,4.61,2.64,'gcc',rubble,'','cc'],[B,d,4.39,2.78,'gcdcg',rubble,'','ccc']]:[[B,d,4.6,2.78,'ggccg',rubble,'','ccc']])
  path([[-25468,-5519],[-25453,-5547],[-25440,-5572]],3.19)
  for(const [a,b,h] of [[-25525,-5581,9],[-25510,-5575,8.8],[-25497,-5566,7.9],
    [-25681,-5800,6.2],[-25669,-5790,7],[-25643,-5805,6.6]])
    broadleaf(g,a,b,h,true)
}

function swan(g){
  // Back lane, orchards and Lease Farm. SP2511. Rows deliberately
  // broken at the cottage gardens and across the three field gates.
  range(25823.16,5548.32,25861.38,5564.55,[
    [5554.17,7.67,4.47,2.68,'cggc',rubble,'','cc'],
    [5564.55,6.59,3.98,2.47,'ccdgccg',honey,'','ccc']])
  range(25765.07,5547.45,25752.83,5545.08,[[5545.08,7.12,4.67,2.58,'cdm',rubble,'','cc']])
  range(25660.91,5522.79,25703.68,5528.27,[
    [5524.13,5.35,4.19,2.46,'dcdc',rubble,'','cc'],
    [5525.61,5.59,4.67,2.64,'cddc',honey,'','ccc'],
    [5526.89,5.68,4.82,2.72,'cdc',ochre,'','cc'],
    [5528.27,4.92,3.81,2.28,'gcd',rubble,'','']])
  range(25703,5521.3,25705.66,5509.81,[[5509.81,7.19,4.44,2.69,'cdm',rubble,'','mc']])
  range(25770.4,5440.21,25772.07,5430.4,[[5430.4,10.42,4.75,3.18,'mdc',rubble,'','mm']])
  range(25760.97,5429.18,25740.4,5424.22,[[5424.22,7.94,5.06,3.09,'mdmcc',honey,'','cmc']])
  range(25754.82,5449.73,25731.24,5446.82,[[5446.82,4.31,3.39,2.04,'ggccdg',rubble,'','']])
  path([[-25777,-5446],[-25752,-5441],[-25739,-5435]],2.69)
  for(let i=0;i<17;i++)for(let j=0;j<5;j++){
    if(j<3&&i>2&&i<9)continue
    const a=-25750+i*18.44-j*2.41,b=-5528+i*3.14+j*16.3
    if(b< -5507+(a+25750)*.21&&a> -25602)continue
    broadleaf(g,a,b,4.47+(i*7+j)%5*.43,true)
  }
}

export function burfordEast(g){
  street()
  guildenford()
  east(g)
  swan(g)
}
