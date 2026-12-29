import {house,barn,boundary} from './ducklington.js'
import {villageRange,light,stack} from './duckRanges.js'
import {stoneRoof} from './burfordStone.js'
import {leafieldChurch,villageCross} from './leafieldChurch.js'
import {leafieldFarms} from './leafieldFarms.js'
import {gradedSill,trim,sides,oak} from '../../architecture/range.js'
import {path,gravel,parcel} from '../../landscape/cover.js'
import {standard,broadleaf} from '../../landscape/trees.js'

// 1908. NLS OS 25-inch, SP3015–3215. Intervals and orientations from
// the shaded ranges. Elevations without a listing use Ducklington as
// an analogue. Roof breaks, door stations and garden walls inferred.
function pratts(){
  // NHLE 1053457. Five bays between two transverse ranges, with a pair
  // of open gabled hoods. Wing lengths and the rear elevations estimated.
  const f=villageRange('pratts',[-19267.4,-8762,-19281.6,-8755.1],6.5,5.28,3.14,stoneRoof,
    {id:'leafield/pratts',period:1908,source:'NHLE 1053457, OS 25-inch SP3115',
      inferred:'Opening dimensions, wing projections, rear and hood sections'})
  for(let i=-2;i<=2;i++){
    const x=f.w*i/5
    light(f.front,'upper-'+i,x,4.11,1.61,1.21,false,3)
    light(f.back,'rear-'+i,-x,4.1)
    if(Math.abs(i)!==1){
      light(f.front,'lower-'+i,x,1.48,1.68,1.26,false,3)
      continue
    }
    const y=gradedSill(f,x,1.03),h=y+2.29
    f.front.door({id:'entry-'+i,x,sill:y,width:1.03,height:2.1,paint:oak,kind:'panelled'})
    f.box(x,y-.107,.19,1.43,.18,.53,trim)
    for(const k of sides){
      f.box(x+k*.686,h-.15,.193,.17,.36,.44,trim)
      f.beam(x+k*.686,h-.42,.086,x+k*.686,h,.53,.16,trim)
      f.box(x+k*.47,h+.247,.29,1.1,.148,.73,trim,0,-k*.484)
      f.box(x+k*.734,h,.29,.39,.107,.68,trim)
    }
  }
  for(const x of [-7.03,-2.36])stack(f,x,8.42,-3.25,true)
  for(const k of sides){
    const end=k*f.w/2
    const a=f.point(end,-10),b=f.point(end,1.24)
    const wing=villageRange('wing',k>0?[...a,...b]:[...b,...a],5.38,5.14,2.87,stoneRoof,
      {id:'leafield/pratts/wing-'+k,period:1908,source:'NHLE 1053457',gableEnds:[k],
        inferred:'Transverse range depth and casement arrangement'})
    light(wing.gables[k],'upper',0,4.07,1.63,1.22,false,3)
    light(wing.gables[k],'lower',0,1.44,1.63,1.22,false,3)
    for(const x of [-3.57,0,3.57]){
      light(wing.back,'upper-'+x,x,4.07)
      light(wing.back,'lower-'+x,x,1.44)
    }
  }

  // NHLE 1367731. Six upper windows, mixed sash and casement. The two
  // off-centre doors share a ridge but only the left one has a flat hood.
  const pair=house([-19287,-8752.5,-19310,-8741.8],6.1,4.92,3.31,'wsdwsdww','swssww',stoneRoof,'',
    {id:'leafield/pratts-cottages',source:'NHLE 1367731 and OS 25-inch SP3115',period:1908})
  pair.box(-pair.w*1.5/8,2.46,.25,1.68,.145,.71,trim)
  for(const x of [-5.33,4.1,11.98])stack(pair,x,8.23,-3.05,x>0)
}

function green(g){
  pratts()
  // The short rows step along the southern edge. Leave the field path
  // between the pair and the little range to the west.
  house([-19325,-8739.8,-19329,-8751.4],5.3,4.65,2.68,'wdw','www',stoneRoof)
  house([-19341,-8735,-19349,-8747],5.3,4.73,2.72,'wdw','www')
  barn([-19354,-8727,-19346,-8731],4.2)
  house([-19367,-8717,-19380,-8711],5.33,4.98,2.81,'sds','sss',stoneRoof)
  house([-19381,-8707,-19398,-8701],4.42,4.43,2.33,'wddw','wwww')
  barn([-19366,-8701,-19371,-8712],5.36)
  house([-19399,-8671,-19411,-8671],9.5,5.05,3.44,'wwdww','wwwww',stoneRoof)
  barn([-19325,-8656,-19330,-8667],5.69)
  // School, plot 97, set back from the path across the common.
  house([-19386,-8768,-19397,-8768],8.75,4.66,3.38,'wdw','',stoneRoof,'l')
  house([-19388,-8759,-19388,-8746],10.21,4.93,4.12,'wwwd','',stoneRoof,'')
  barn([-19378,-8745,-19385,-8745],4)
  path([[-19398,-8778],[-19398,-8764],[-19399,-8740],[-19400,-8714]],1.64,gravel)
  path([[-19397,-8778],[-19392,-8773],[-19392,-8768]],1.35,gravel)
  boundary([[-19398,-8740],[-19393,-8729],[-19381,-8729],[-19381,-8743]],.91)
  house([-19254,-8791,-19262,-8787],5.8,4.67,3.06,'wdw','www')
  house([-19221,-8805,-19244,-8795],4.71,4.91,2.59,'wdwwdw','wwwwww',stoneRoof)
  barn([-19220,-8788,-19207,-8794],4.2)
  barn([-19237,-8760,-19227,-8762],5.21)
  boundary([[-19244,-8793],[-19238,-8771],[-19215,-8777]],1.12)
  for(const x of [-19281,-19265,-19249])for(const y of [-8719,-8704,-8688])
    standard(g,x,y+(x+19281)*.41,5.44,'orchard',{spread:.51})
}
function chimneyEnd(){
  house([-19510,-8818,-19503,-8826],6.2,4.75,2.71,'wdw','www')
  house([-19505,-8794,-19498,-8805],5.9,4.86,2.73,'wdw','www')
  house([-19498,-8834,-19481,-8829],5.4,4.82,2.71,'wddw','wwww')
  house([-19499,-8827,-19491,-8824],5.39,4.72,2.8,'wdw','www')
  house([-19488,-8807,-19462,-8796],5.42,5.23,2.61,'sdswwdww','ssswwwww',stoneRoof)
  barn([-19470,-8810,-19464,-8822],5.21)
  house([-19469,-8822,-19465,-8832],8.54,5.13,3.43,'wdw','www',stoneRoof)
  house([-19404,-8807,-19388,-8806],4.62,4.57,2.42,'wddw','wwww')
  house([-19380,-8812,-19365,-8813],4.71,4.56,2.55,'wdw','www')
  house([-19360,-8808,-19352,-8809],6.42,4.77,2.43,'wdw','www')
  barn([-19352,-8815,-19344,-8816],4.61)
  house([-19338,-8818,-19341,-8828],5,4.48,2.69,'wdw','www')
  house([-19326,-8809,-19327,-8820],5.12,4.75,2.59,'wdw','www')
  boundary([[-19460,-8810],[-19443,-8809],[-19429,-8809],[-19428,-8824]],.89)
  boundary([[-19391,-8798],[-19392,-8782],[-19372,-8782]],.87)
  // Baptist chapel and Wychwood Place.
  house([-19498,-8775,-19510,-8757],4,4.52,2.55,'wddw','wwww')
  house([-19493,-8770,-19502,-8756],6.18,4.41,3.41,'wdw','',stoneRoof,'')
  house([-19540,-8720,-19533,-8718],7.91,4.84,2.53,'wdw','www')
  house([-19517,-8709,-19498,-8702],4.4,4.43,2.44,'wdwwdw','wwwwww')
  barn([-19496,-8700,-19499,-8686],6.64)
  house([-19480,-8679,-19467,-8683],5.4,4.97,2.81,'sds','sss')
  house([-19490,-8662,-19501,-8649],6.3,4.58,2.6,'wddw','wwww')
  house([-19520,-8620,-19528,-8607],5.48,4.58,2.49,'wdw','www')
  boundary([[-19542,-8691],[-19527,-8688],[-19507,-8682]],1.16)
  // Smithy and Crown Pottery, including the separate east shed.
  barn([-19586,-8885,-19577,-8876],6.35,3.45,2.55,stoneRoof)
  house([-19617,-8914,-19608,-8907],6.58,4.57,2.92,'wdw','www')
  house([-19775,-9013,-19769,-9019],9.1,4.63,2.75,'wdw','www')
  barn([-19761,-9009,-19746,-8995],5.6,3.64,2.32)
  barn([-19783,-9014,-19787,-9018],4.62)
  parcel([[-19793,-9024],[-19776,-9041],[-19738,-9007],[-19752,-8989]],gravel)
}

function churchyard(g){
  leafieldChurch()
  villageCross()
  // OS plot 108. Keep the entrance between the cross and graveyard
  // clear and run the track past the western gable up to the vicarage.
  boundary([[-19197,-8822],[-19195,-8820],[-19175,-8821],[-19160,-8820],[-19143,-8819]],.88)
  boundary([[-19129,-8819],[-19112,-8821],[-19110,-8759],[-19135,-8755],[-19191,-8755],[-19196,-8792],[-19197,-8813]],.94)
  path([[-19203,-8823],[-19189,-8822],[-19165,-8823],[-19155,-8826]],1.89,gravel)
  path([[-19158,-8824],[-19145,-8824],[-19140,-8824],[-19113,-8831],[-19045,-8859]],1.42,gravel)
  path([[-19150,-8825],[-19149,-8822]],1.36,gravel)
  house([-19120,-8858,-19126,-8877],9.07,6.64,4.13,'ssdsw','sssss',stoneRoof)
  barn([-19115,-8890,-19103,-8895],5.25,3.21,2.48)
  house([-19258,-8830,-19246,-8834],8.73,5.26,3.21,'wdw','www',stoneRoof)
  house([-19217,-8840,-19209,-8842],6.5,4.73,2.41,'wdw','www')
  // Bramington Farm, housing and an orchard behind the cross.
  house([-19217,-8892,-19204,-8896],8.48,5.18,3.18,'sds','sss',stoneRoof)
  barn([-19216,-8913,-19204,-8917],9.51,4.27,2.55,stoneRoof)
  barn([-19227,-8918,-19223,-8907],4.22)
  barn([-19190,-8908,-19166,-8915],4.34)
  barn([-19192,-8922,-19194,-8930],5.03)
  boundary([[-19222,-8890],[-19209,-8855],[-19205,-8848],[-19194,-8848]],1.19)
  for(const [a,b] of [[-19192,-8887],[-19180,-8892],[-19162,-8895],[-19161,-8881],
    [-19172,-8865],[-19186,-8860],[-19150,-8867],[-19138,-8862],[-19124,-8876]])
    standard(g,a,b,5.4,'orchard',{spread:.51})
  for(const p of [[-19195,-8760,9.8],[-19139,-8758,8.6],[-19189,-8794,7.2],[-19188,-8809,6.7]])
    broadleaf(g,...p)
}
function lowerEnd(){
  house([-19014,-8941,-19001,-8941],4.31,4.53,2.47,'wdw','www')
  house([-18980,-8943,-18963,-8946],5.16,4.75,2.55,'wddw','wwww')
  house([-18875,-8946,-18891,-8941],5.43,4.82,2.7,'wddw','wwww')
  house([-18831,-8965,-18849,-8962],4.69,4.57,2.61,'wdw','www')
  barn([-18841,-8954,-18846,-8953],6.65)
  house([-18858,-8978,-18844,-8980],4.52,4.48,2.55,'wdw','www')
  house([-18837,-9006,-18801,-9012],5.38,4.82,2.59,'wdwdwdwdwdwd','wwwwwwwwwwww',stoneRoof,'lcr')
  boundary([[-18841,-9011],[-18843,-9024],[-18804,-9031]],1.08)
  house([-18803,-8990,-18789,-8992],4.45,4.75,2.44,'wdw','www')
  house([-18767,-8971,-18803,-8968],5.59,4.96,2.78,'wdwwdwwdwwdw','wwwwwwwwwwww',stoneRoof,'lcr')
  house([-18778,-8989,-18762,-8989],5.58,4.67,2.56,'wddw','wwww')
  house([-18710,-8994,-18694,-8994],6.83,4.93,3.15,'wdw','www',stoneRoof)
  house([-18698,-8972,-18724,-8971],4.8,4.57,2.44,'wddwwddw','wwwwwwww',stoneRoof,'lcr')
  house([-18676,-8972,-18696,-8972],6.2,4.79,2.84,'wdwwdw','wwwwww')
  // Lower End Farm, with separate ranges on the two sides of the yard.
  house([-18655,-9000,-18640,-9000],6.79,5.26,3.72,'ssdsw','sssss',stoneRoof)
  barn([-18648,-9036,-18648,-9022],11,4.46,3.27,stoneRoof)
  barn([-18654,-9041,-18640,-9037],5.42)
  barn([-18639,-9027,-18624,-9024],5.48)
  barn([-18624,-9030,-18624,-9010],10.11,4.31,3.04,stoneRoof)
  path([[-18633,-8982],[-18634,-9008],[-18642,-9019]],3.46,gravel)
  house([-18654,-8969,-18661,-8969],7.9,4.63,2.48,'wdw','www')
  house([-18634,-8970,-18647,-8970],4.5,4.47,2.44,'wdw','www')
  house([-18610,-8965,-18626,-8965],4.91,4.69,2.49,'wdw','www')
  house([-18572,-8966,-18580,-8966],5.71,4.61,2.42,'wdw','www')
  house([-18542,-8966,-18564,-8966],5.18,4.84,2.55,'wdwwdw','wwwwww')
  house([-18523,-8970,-18541,-8970],7.64,4.93,3.41,'wddw','wwww')
  house([-18548,-8992,-18532,-8992],5.54,4.83,2.59,'wdw','www')
  house([-18504,-8990,-18482,-8989],4.43,4.57,2.61,'wdwwdw','wwwwww')
  house([-18478,-8987,-18464,-8986],5.2,4.74,2.53,'wdw','www')
  house([-18460,-8981,-18440,-8981],6.18,4.87,2.83,'wddw','wwww')
  house([-18424,-8983,-18401,-8987],7.42,5.17,3.13,'wwdww','wwwww',stoneRoof)
  house([-18336,-8985,-18320,-8986],4.82,4.43,2.56,'wdw','www')
}
export function leafieldVillage(g){
  green(g)
  chimneyEnd()
  churchyard(g)
  lowerEnd()
  leafieldFarms(g)
}
