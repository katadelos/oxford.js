import {house,barn,boundary} from './ducklington.js'
import {stoneRoof} from './burfordStone.js'
import {standard} from '../../landscape/trees.js'
import {path,gravel,parcel} from '../../landscape/cover.js'

// NLS 25-inch SP2914–3216. Plan and yard mouths follow the shaded
// ranges, Ducklington provides provisional joinery and roof sections.
function fairspear(g){
  house([-20401,-9824,-20401,-9837],9.7,4.93,3.31,'wdw','www',stoneRoof)
  barn([-20352,-9859,-20309,-9859],6.71,3.47,2.69,stoneRoof)
  barn([-20347,-9849,-20347,-9827],5.34)
  barn([-20335,-9826,-20335,-9851],11.62,4.38,3.41,stoneRoof)
  barn([-20314,-9851,-20314,-9830],6.61)
  barn([-20307,-9834,-20292,-9834],6.91)
  barn([-20387,-9763,-20355,-9763],10.41,4.46,3.37,stoneRoof)
  house([-20367,-9757,-20361,-9733],9.53,5.68,3.71,'ssdsw','sssss',stoneRoof)
  path([[-20415,-9820],[-20364,-9820],[-20357,-9825]],4.15,gravel)
  parcel([[-20358,-9856],[-20301,-9857],[-20300,-9816],[-20359,-9818]],gravel)
  path([[-20416,-9761],[-20376,-9761],[-20369,-9750]],3.51,gravel)
  // Trees marked on the wedge between the house drive and the road.
  for(const [a,b] of [[-20395,-9751],[-20388,-9743],[-20400,-9735],[-20380,-9731],
    [-20389,-9721],[-20376,-9714],[-20392,-9706],[-20371,-9702]])
    standard(g,a,b,5.67,'orchard',{spread:.49})
  boundary([[-20405,-9824],[-20367,-9824],[-20361,-9829],[-20360,-9862]],1.14)
}
// Langley, plots 18 and 21. Two facing yards, the north one behind
// the bank. Hold the gap between the threshing floor and the lane.
function langley(){
  // Plots 25, 25a and 54a. The three small ranges face the pump,
  // then the road forks round a fourth, deeper block at the east.
  house([-21020,-8816,-21006,-8819],5.42,4.55,2.62,'wdw','www',stoneRoof)
  house([-20990,-8818,-20979,-8820],6.17,4.63,2.81,'wdw','www')
  house([-20954,-8814,-20936,-8821],6.06,4.57,2.54,'wdwwdw','wwwwww',stoneRoof,'lcr')
  barn([-20873,-8822,-20859,-8828],4.6)
  house([-20821,-8776,-20798,-8762],6.15,4.82,3.08,'wdwwdw','wwwwww',stoneRoof,'lcr')
  boundary([[-21027,-8806],[-21034,-8827],[-20928,-8852],[-20923,-8823]])
  path([[-20994,-8801],[-20998,-8817],[-21008,-8817]],1.5)
  path([[-20937,-8813],[-20918,-8819],[-20896,-8826],[-20880,-8823],[-20820,-8785]],2.2)

  barn([-21482,-9009,-21463,-9002],6.31,3.42,2.77,stoneRoof)
  barn([-21450,-9004,-21421,-8996],5.64,3.29,2.42)
  barn([-21449,-8968,-21439,-8995],6.1,3.26,2.46,stoneRoof)
  barn([-21478,-8953,-21452,-8945],5.46,3.61,2.36)
  barn([-21470,-8942,-21478,-8917],5.76)
  barn([-21448,-8923,-21470,-8929],5.72)
  house([-21434,-8940,-21445,-8943],10.23,5.42,3.67,'wdw','www',stoneRoof)
  path([[-21464,-8958],[-21457,-8978],[-21449,-8995]],3.7,gravel)
  path([[-21447,-8951],[-21453,-8935],[-21465,-8938]],3.17,gravel)
  boundary([[-21481,-9017],[-21432,-9003]],1.21)
  // Two enclosures on the Fordwells diagonal, and the stock yard
  // at the end of the branch path (13c).
  house([-20972,-8381,-20961,-8387],5.62,4.53,2.36,'wdw','www')
  barn([-20982,-8343,-20956,-8361],6.14)
  barn([-20970,-8341,-20953,-8321],7.19,3.27,2.36,stoneRoof)
  barn([-20934,-8338,-20949,-8354],7.57,3.78,2.76,stoneRoof)
  path([[-20948,-8373],[-20940,-8363],[-20954,-8349]],3.2,gravel)
  barn([-21309,-8238,-21265,-8253],5.12,3.42,2.24,stoneRoof)
  barn([-21286,-8246,-21277,-8220],4.64)
  barn([-21262,-8232,-21268,-8249],4.31)
  path([[-21266,-8307],[-21258,-8262],[-21255,-8233],[-21268,-8227]],2.96,gravel)
}

function ridings(){
  house([-19608,-8482,-19616,-8460],7.63,5.23,3.12,'wdwwdw','wwwwww',stoneRoof)
  barn([-19611,-8459,-19615,-8447],4.51)
  barn([-19578,-8451,-19564,-8452],7.44,3.62,2.57,stoneRoof)
  barn([-19590,-8440,-19591,-8424],7.8,3.19,2.29)
  barn([-19609,-8438,-19595,-8438],4.76)
  path([[-19632,-8445],[-19604,-8448],[-19582,-8445]],3.12,gravel)
  boundary([[-19625,-8417],[-19590,-8419],[-19589,-8423]],1.04)
  // Loughborough, plot 19. East-facing group with two yards.
  barn([-19844,-7864,-19829,-7860],5.11)
  barn([-19847,-7862,-19850,-7852],5.13)
  barn([-19829,-7861,-19833,-7843],6.04)
  barn([-19840,-7840,-19821,-7839],4.5)
  house([-19820,-7839,-19820,-7820],8.33,5.38,3.13,'wwdww','wwwww',stoneRoof)
  barn([-19814,-7855,-19802,-7851],4.7)
  path([[-19796,-7842],[-19810,-7841],[-19815,-7848]],3.41,gravel)
}

function churchFarm(){
  // South of the churchyard, including the separate parish room.
  house([-19197,-8736,-19193,-8715],7.1,4.94,2.66,'wdwwdw','wwwwww',stoneRoof)
  house([-19172,-8723,-19174,-8738],5.51,4.52,2.54,'wdw','www')
  barn([-19208,-8705,-19196,-8709],6.02)
  house([-19153,-8672,-19151,-8666],12.7,4.25,3.57,'wdw','',stoneRoof,'')
  house([-19165,-8657,-19168,-8665],8.81,4.72,2.75,'wdw','www')
  house([-19102,-8609,-19123,-8595],6.4,5.14,3.23,'wwdww','wwwww',stoneRoof)
  barn([-19110,-8578,-19107,-8562],8.38,4.13,3.15,stoneRoof)
  barn([-19096,-8561,-19087,-8563],4.9)
  barn([-19128,-8542,-19136,-8552],4.8)
  path([[-19117,-8578],[-19108,-8583],[-19093,-8581]],3.14,gravel)
  // Small roadside holdings above Side Farm.
  house([-19007,-8346,-19003,-8336],4.81,4.69,2.64,'wdw','www')
  house([-18969,-8298,-18962,-8288],4.96,4.72,2.62,'wdw','www')
  barn([-18967,-8280,-18960,-8271],4.53)
  barn([-18984,-8277,-18973,-8282],4.28)
  house([-18976,-8266,-18967,-8254],6.67,4.92,3.16,'wddw','wwww',stoneRoof)
  house([-18876,-8120,-18882,-8112],5.91,4.95,3.14,'wdw','www',stoneRoof)
  barn([-18899,-8121,-18882,-8108],6.16,3.71,2.58,stoneRoof)
  barn([-18910,-8109,-18901,-8101],6.13)
  barn([-18899,-8098,-18886,-8085],5.67)
}

function assarts(g){
  // Buttermilk, Hill Farm, the Retreat and the orchard east of 37.
  house([-19084,-7999,-19102,-8010],6.22,5.13,3.13,'wwdww','wwwww',stoneRoof)
  barn([-19125,-7997,-19105,-8016],5.24)
  barn([-19101,-7981,-19091,-7991],4.55)
  barn([-19122,-7975,-19116,-7969],4.66)
  parcel([[-19132,-7996],[-19112,-8011],[-19091,-7997],[-19111,-7972]],gravel)
  path([[-19106,-7966],[-19112,-7980],[-19117,-7994]],3.19,gravel)
  house([-19146,-7798,-19137,-7792],8.79,4.64,2.52,'wdw','www')
  house([-19211,-7735,-19194,-7737],4.47,4.72,2.48,'wddw','wwww')
  barn([-19197,-7752,-19196,-7741],4.34)
  house([-19189,-7719,-19221,-7718],5.31,4.93,2.75,'wdwwdwwdw','wwwwwwwww',stoneRoof,'lcr')
  barn([-19243,-7701,-19222,-7704],4.48)
  barn([-19244,-7701,-19242,-7683],6.69,3.76,2.84,stoneRoof)
  barn([-19191,-7709,-19191,-7698],4.19)
  path([[-19230,-7724],[-19228,-7709],[-19218,-7708]],3.2,gravel)
  house([-18700,-7970,-18667,-7980],6.88,5.06,3.08,'wdwwdwwdw','wwwwwwwww',stoneRoof,'lcr')
  barn([-18716,-7984,-18708,-7992],6.61)
  barn([-18699,-7986,-18679,-8006],5.24)
  path([[-18700,-7962],[-18693,-7962],[-18685,-7967]],2.72,gravel)
  // Plot 38. The short rows follow the skew boundary, not the lane.
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)
    standard(g,-18642+i*10.5+j*4.4,-7975-i*4.4+j*10.5,5.23,'orchard',{spread:.53})
}
export function leafieldFarms(g){
  fairspear(g)
  langley()
  ridings()
  churchFarm()
  assarts(g)
}
