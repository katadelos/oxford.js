import {clock} from '../../architecture/clock.js'
import {run,face,opening,cream,iron,stack,sides,pi} from '../../architecture/range.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {parcel,path,gravel,lawn,pasture} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {house,range,shed,step,fabric} from './fulbrookPlots.js'
import {ashlar,honey,rubble,stoneRoof,green,wash} from './burfordStone.js'
import {dryWall} from './duckWalls.js'

// 1913, after Holy Trinity's extension and before Ramsden's memorial.
// OS County Series 25-inch mosaic, NLS England gap layer SP3515–3616.
// Ramsden school and Royal Oak identify the fork. In Finstock the Plough
// is on High Street, south of the green, well apart from the Crown.
// The sheet changes by Finstock House. Individual revision dates uncertain.
const evidence='OS 25-inch SP3515–3616, Ramsden and Finstock'
const estimate='Range divisions, heights, openings, yard uses and roof finishes inferred from local examples'
const straw='#988564'

function cottages(village,rows){
  for(const [id,ends,d,h,r,ground,upper,options] of rows)
    house(village+'/'+id,ends,d,h,r,ground,upper,{evidence,estimate,...options})
}
function yards(village,rows){
  for(const [id,ends,d,h,r] of rows)shed(village+'/'+id,ends,d,h,r,{evidence,estimate})
}

// NHLE 1198739. Keep the left sashes and right casements on both
// storeys, with a pair of little hipped roofs clear of the end stacks.
// Glazed C20 porch omitted. Rear stair estimated. Rear catslide omitted.
function royalOak(){
  const f=house('ramsden/royal-oak',[-15333.8,-8736.6,-15320.8,-8731.8],8.26,5.08,3.45,'spc','sc',
    {axes:[-3.53,0,3.58],upAxes:[-3.53,3.58],chimneys:[-6.16,6.16],rear:false,
      evidence:evidence+', NHLE 1198739',estimate:'Height, rear and attic joinery, pre-porch door'})
  for(const x of [-3.53,3.58]){
    const cheek=face(f,x,-.82)
    cheek.box(0,5.93,-.95,1.43,1.66,1.9,rubble)
    opening(cheek,0,6.09,1.06,1.02,2,2,cream)
    hip(face(cheek,0,-1.05),1.49,2.24,6.73,.59,stoneRoof)
    f.box(x,2.09,.056,1.58,.176,.205,ashlar)
    f.box(x,4.72,.054,1.41,.153,.207,ashlar)
  }
  const stair=face(f,0,-10.46,pi)
  stair.box(0,2.12,-1.57,3.14,6.48,3.14,honey)
  stair.block(0,-1.1,3.14,2.2)
  stair.gable(0,5.36,-2.26,4.79,1.83,3.26,honey,pi/2)
  for(const k of sides)stair.beam(k*1.68,5.34,.135,0,7.27,.135,.175,ashlar)
  stair.cyl(0,7.38,.035,.16,.15,.32,ashlar,12)
  opening(stair,0,4.01,1.09,1.59,2,3,cream)
}

// NHLE 1053123. 1772 core, thatch, integral brick stacks and a low
// eastern addition. The paired modern doors and altered end windows
// do not fix their 1913 predecessors. Keep the passage axis off centre.
function plough(){
  const {front:f,rear}=range('finstock/plough',[-14833,-9631.3,-14849.6,-9627.6],5.54,4.63,3.41,
    {cover:straw,evidence:evidence+', NHLE 1053123',estimate:'Door leaves, upper lights, additions and thatch section'})
  step(f,'entry',-2.75,1.16,green,2.02,'panelled')
  step(rear,'yard',2.75)
  f.box(-2.75,2.22,.049,1.58,.196,.25,ashlar)
  f.box(-2.75,2.27,.111,.254,.33,.222,ashlar)
  for(const x of [-5.77,.32,5.43]){
    for(const y of [1.34,3.59]){
      f.opening({id:'light-'+x+'-'+y,x,y,width:1.49,height:1.29,kind:'segmental',rise:.175,lights:3,rows:3,bars:0})
      f.box(x,y-.69,.066,1.71,.128,.23,ashlar)
    }
    for(const k of sides){
      const u=x+k*1.17
      f.box(u,1.31,.067,.704,1.244,.067,green)
      for(const y of [1.018,1.595])f.box(u,y,.104,.577,.481,.026,'#3c5545')
      for(const y of [.87,1.73])f.box(u-k*.276,y,.131,.143,.036,.024,iron)
    }
    rear.opening({id:'back-'+x,x:-x,y:1.39,width:1.06,height:1.14,kind:'casement',lights:2})
  }
  for(const k of sides){
    stack(f,k*7.71,7.91,-2.77,2,'#94573f')
    f.box(0,4.63,-2.77+k*2.86,f.w+.28,.29,.4,straw)
  }
  f.box(0,8.04,-2.77,f.w+.31,.19,.56,straw)
  shed('finstock/plough-east',[-14829.3,-9632.1,-14833,-9631.3],5.16,2.81,2.25,
    {cover:straw,width:1.03,evidence:evidence+', NHLE 1053123',estimate})
}

function ramsden(){
  royalOak()
  cottages('ramsden',[
    ['fork-west',[-15363,-8740,-15359,-8757.5],5.3,4.32,2.34,'cdccdc','ccccc'],
    ['fork-yard',[-15373,-8762,-15358,-8757],8,4.91,2.78,'sds','sss',{tint:honey}],
    ['fork-east',[-15298,-8754,-15285,-8744],5.86,4.29,2.61,'ccdcd','cccc'],
    ['high-77',[-15390,-8750,-15384,-8768],6.45,4.66,2.78,'ccdccd','ccccc'],
    ['high-84',[-15416,-8764,-15411,-8775],5.09,4.2,2.41,'dcc','cc'],
    ['high-north',[-15461,-8798,-15445,-8783],5.35,4.48,2.38,'cdccdc','cccccc',{attic:[-4.88,4.63]}],
    ['high-south',[-15458,-8771,-15467,-8779],5.93,4.21,2.35,'dccc','cc'],
    ['chapel-row',[-15381,-8730.3,-15410.5,-8742],5.65,4.31,2.57,'cdccddccdc','cccccccc',{chimneys:[-14.7,-7,.8,8,14.8]}],
    ['chapel-east',[-15343,-8718,-15374,-8730],5.32,4.13,2.55,'cdccddccdcc','ccccccccc',{chimneys:[-15.7,-8,0,8.2,15.7]}],
    ['school',[-15315,-8707,-15323,-8704],8.1,4.61,3.17,'mdm','',{tint:honey}],
    ['school-west',[-15323,-8704,-15331,-8701],9.75,4.65,3.74,'mm',''],
    ['church-close',[-15272,-8694,-15277,-8676],6.71,4.9,2.92,'sdscc','sssss'],
    ['east-row',[-15204,-8677,-15229,-8686],5.57,4.25,2.53,'ccdcdcdc','cccccc'],
    ['east-yard',[-15161,-8680,-15169,-8687],6.28,4.45,2.56,'cdc','ccc'],
    ['allotment-end',[-15221,-8713,-15219,-8720],5.83,4.15,2.31,'dc','cc'],
    ['vicarage',[-15079,-8802,-15088,-8799],13.7,5.8,3.76,'sps','sss',{tint:honey}],
    ['north-pair',[-15255,-8775,-15235,-8783],5.86,4.44,2.23,'cdccdc','cccc'],
    ['north-court',[-15218,-8794,-15202,-8800],5.71,4.76,2.63,'ccdcc','cccc'],
    ['north-end',[-15120,-8852,-15109,-8861],6.43,4.66,2.84,'cdc','ccc'],
    ['house',[-15412,-8617,-15398,-8604],8.08,6.23,3.57,'sspss','sssss',{tint:honey}],
    ['house-return',[-15392.48,-8609.92,-15385.28,-8617.68],6.14,5.63,3.13,'sdss','ssss'],
    ['west-turn',[-15468,-8786,-15494,-8811],5.56,4.45,2.37,'ccddcccdccdc','ccccccccc',{chimneys:[-16,-9,-1,8,16]}],
    ['smithy-opposite',[-15521,-8823,-15534,-8841],6.51,4.29,2.42,'ccdccdc','ccccc'],
    ['smithy-east',[-15503,-8854,-15492,-8871],5.51,4.43,2.38,'cdccdc','cccc'],
    ['west-close',[-15551,-8898,-15531,-8890],6.61,5.02,2.88,'sspss','sssss',{tint:wash}],
    ['west-lane',[-15589,-8866,-15594,-8850],5.79,4.43,2.4,'ccdcc','ccc'],
    ['west-row',[-15658,-8919,-15631,-8912],8.42,4.8,2.9,'ccdcccdc','ccccccc'],
    ['west-farm',[-15657,-8888,-15675,-8892],8.93,5.09,3.08,'ccdcs','cccss'],
    ['west-green',[-15778,-8926,-15761,-8925],5.58,4.47,2.51,'ccdcc','cccc']
  ])
  yards('ramsden',[
    ['smithy',[-15534,-8860,-15524,-8873],5.85,3.17,2.16],
    ['west-barn',[-15721,-8946,-15715,-8964],5.69,3.34,2.19],
    ['yard-131',[-15567,-8883,-15563,-8890],6.63],
    ['yard-77',[-15385,-8780,-15360,-8773],6.37],
    ['inn-west',[-15336,-8739,-15332,-8751],4.18],
    ['inn-east',[-15320,-8733,-15314,-8731],3.1],
    ['garden',[-15261,-8711,-15251,-8708],6.22],
    ['allotments',[-15224,-8720,-15219,-8730],3.79],
    ['house-coach',[-15404,-8630,-15398,-8637],12.41,3.57,3.21],
    ['north-store',[-15230,-9043,-15220,-9056],6.33]
  ])
}

function finstock(){
  plough()
  cottages('finstock',[
    ['plough-opposite',[-14850,-9664,-14843,-9649],6.03,4.52,2.74,'ccdc','ccc'],
    ['high-east',[-14763,-9640,-14774,-9639],5.8,4.49,2.39,'dccd','ccc'],
    ['high-mid',[-14774,-9639,-14785,-9638],5.8,4.43,2.39,'cccd','ccc'],
    ['high-low',[-14785,-9638,-14796,-9637],5.8,4.43,2.39,'ccdc','ccc'],
    ['high-east-pair',[-14806,-9637,-14815,-9636],8.87,4.78,2.85,'cdc','cc'],
    ['high-turn',[-14859,-9631,-14877,-9623],5.53,4.65,2.55,'cdccdc','cccc'],
    ['chapel-west',[-14901,-9628,-14921,-9622],5.94,4.19,2.68,'ccdcdc','ccccc'],
    ['chapel-close',[-14899,-9626,-14893,-9613],5.65,4.28,2.83,'dccc','ccc'],
    ['green',[-14965,-9634,-14929,-9644],5.21,4.31,2.41,'ccdccddccdcc','ccccccccc',{chimneys:[-17,-9,.4,9,17]}],
    ['green-west',[-14948,-9615,-14989,-9610],5.87,4.33,2.62,'ccdccdccddccdc','cccccccccc',{chimneys:[-19,-12,-4,4,13,19]}],
    ['green-return',[-14941,-9594,-14943,-9605],5.74,4.45,2.15,'dcc','cc'],
    ['south-farm',[-15058,-9601,-15055,-9585],7.7,4.94,3.23,'sds','sss'],
    ['school-south',[-14872,-9813,-14872,-9827],6.44,4.74,2.88,'ccdccdc','ccccc'],
    ['school',[-14873,-9877,-14874,-9897],8.14,4.82,3.46,'mmdmm','',{chimneys:[-8.61]}],
    ['school-east',[-14847,-9915,-14846,-9899],5.71,4.2,2.73,'cdcc','ccc'],
    ['school-north',[-14877,-9924,-14877,-9936],5.04,4.36,2.23,'dcc','cc'],
    ['lane-end',[-14860,-9990,-14847,-9989],5.81,4.64,2.47,'cdcc','ccc'],
    ['lane-pair',[-14851,-10014,-14867,-10014],5.86,4.51,2.59,'cdccdc','cccc'],
    ['lane-north',[-14855,-10024,-14852,-10042],5.07,4.39,2.25,'ccdcc','cccc'],
    ['high-north',[-14862,-10068,-14838,-10072],5.37,4.11,2.41,'ccdccdc','ccccc'],
    ['crown-row',[-14857,-10096,-14830,-10104],5.91,4.49,2.39,'cdccddccdc','cccccccc'],
    ['crown',[-14860,-10164,-14856,-10152],7.34,4.81,3.09,'cdc','ccc',{tint:honey}],
    ['crown-west',[-14879,-10130,-14879,-10149],5.61,4.46,2.53,'cdccdc','ccccc'],
    ['manor',[-14876,-10218,-14868,-10205],11.24,5.77,3.54,'sps','sss',{tint:honey}],
    ['manor-west',[-14891,-10203,-14878,-10212],7.17,5.41,3.29,'ssss','ssss'],
    ['manor-north',[-14830,-10300,-14808,-10317],8.61,5.43,3.59,'cccsdsc','cccsssc'],
    ['vicarage',[-15125,-9968,-15132,-9978],13.61,5.76,3.19,'scs','sss',{tint:honey}],
    ['house',[-15146,-10072,-15135,-10061],10.26,6.22,3.69,'sspss','sssss',{tint:honey}],
    ['house-yard',[-15087,-10051,-15075,-10061],7.2,4.56,2.47,'dccc','ccc'],
    ['west-hill',[-15246,-9559,-15269,-9550],5.77,4.25,2.33,'ccdccdc','cccccc'],
    ['hill-end',[-15280,-9540,-15295,-9534],5.48,4.52,2.53,'ccdc','ccc'],
    ['hill-pair',[-15305,-9538,-15324,-9530],6.65,4.34,2.76,'cdccdc','cccc'],
    ['hill-above',[-15322,-9554,-15307,-9560],5.83,4.53,2.47,'ccdc','cccc'],
    ['hill-farm',[-15304,-9579,-15297,-9566],7.28,5.12,2.88,'sds','sss'],
    ['allotments',[-15420,-9526,-15467,-9524],5.72,4.35,2.33,'ccdccddccddccdc','ccccccccccc',{chimneys:[-22,-12,-4,6,14,22]}],
    ['lower-hill',[-15419,-9544,-15389,-9545],5.41,4.23,2.64,'cdccddccdc','cccccccc'],
    ['hill-west',[-15497,-9547,-15471,-9550],5.61,4.2,2.31,'dccdccdc','cccccc'],
    ['west-end',[-15534,-9547,-15513,-9548],5.55,4.12,2.54,'cdccdc','ccccc']
  ])
  yards('finstock',[
    ['allotment-barn',[-15414,-9506,-15431,-9507],5.36],
    ['hill-store',[-15351,-9519,-15372,-9517],4.74],
    ['barn-180',[-14963,-9598,-14948,-9598],5.4],
    ['barn-145',[-14912,-9826,-14922,-9840],6.14,3.22,2.45],
    ['south-store',[-15102,-9579,-15086,-9583],6.9],
    ['manor-barn',[-14889,-10229,-14880,-10240],5.91,3.45,2.46],
    ['house-store',[-15080,-10161,-15063,-10144],3.46],
    ['house-barn',[-15044,-10108,-15031,-10119],5.84,3.29,2.29],
    ['vicarage-yard',[-15162,-9977,-15157,-9971],5.16]
  ])
}

export function haileyNorthVillages(g){
  ramsden()
  finstock()
  stJames()
  holyTrinity()
  closes(g)
}

function churchLight(f,x,width,height,lights,sill=1.43){
  f.opening({id:'light-'+x+'-'+sill,x,y:sill+height/2,width,height,lights,bars:0,
    kind:lights===1?'pointed':'tracery',rise:width*.61})
  f.box(x,sill-.067,.064,width+.34,.155,.26,ashlar)
}
function cross(f,y){
  f.box(0,y+.52,0,.125,1.14,.17,ashlar)
  f.box(0,y+.74,0,.71,.127,.17,ashlar)
}

const churchEstimate='Eaves and spire heights, tracery patterns, buttress stations and secondary wings approximate'

// OHCT Ramsden, St James. Blomfield, 1872. The tower sits over the
// NW porch. Carry the clock across the north pair of belfry lights.
function stJames(){
  const spec={evidence:evidence+', OHCT Ramsden St James',estimate:churchEstimate}
  const {front:f,rear,ends}=range('ramsden/st-james',[-15381.4,-8663.2,-15370.8,-8652.6],7.42,6.48,4.03,spec)
  for(const x of [-5.62,-1.87,1.87,5.62]){
    if(x<5)churchLight(rear,x,1.72,3.68,2)
    churchLight(f,x,1.53,2.23,2)
  }
  for(const x of [-7.16,-3.75,0,3.75]){
    rear.box(x,1.96,.27,.56,5.86,.63,rubble)
    rear.box(x,5.18,.13,.49,.71,.37,honey)
    rear.box(x,4.91,.31,.63,.15,.76,ashlar)
  }
  for(const x of [-1.66,1.66])churchLight(ends[-1],x,1.7,4.11,2)
  ends[-1].box(0,2.84,.26,.64,7.45,.71,honey)
  cross(ends[-1],10.51)
  // Narrow pent roof on the south, laid down to the outer aisle wall.
  const aisle=face(f,0,2.48)
  aisle.block(0,-1.24,14.99,2.48)
  aisle.box(0,1.12,-1.24,14.99,4.66,2.48,rubble)
  aisle.box(0,4.47,-1.19,15.35,.21,3.5,stoneRoof,0,0,.655)
  for(const x of [-5.63,-1.88,1.88,5.63])opening(aisle,x,1.97,1.41,1.98,2,1,ashlar)
  const chancel=range('ramsden/st-james-chancel',[...f.survey(7.5,-.86),...f.survey(14.91,-.86)],5.69,5.74,3.23,spec)
  churchLight(chancel.ends[1],0,3.18,4.37,3,1.11)
  for(const x of [-1.73,1.73])churchLight(chancel.rear,x,1.47,2.89,2)
  const vestry=range('ramsden/st-james-vestry',[...f.survey(7.53,2.43),...f.survey(11.78,2.43)],3.29,3.21,1.99,spec)
  churchLight(vestry.front,0,1.14,1.73,2,1.02)
  const axis=run(...f.survey(-2.86,-12.02),...f.survey(-7.46,-12.02))
  const tower=hippedRange({id:'ramsden/st-james-porch',period:1913,source:spec.evidence,inferred:churchEstimate,
    wall:fabric(rubble),depth:4.6,eaves:12.91,roof:{rise:0,cover:ashlar}},axis)
  step(tower.front,'porch',0,1.73,'#554736',2.72)
  for(const g of [tower.front,tower.left,tower.right,tower.rear]){
    churchLight(g,0,1.93,3.08,2,8.81)
    for(const k of sides){
      if(g!==tower.rear)churchLight(g,k*.57,.51,1.91,1,4.48)
      g.box(k*2.01,3.35,.197,.55,8.74,.51,honey)
      g.box(k*2.01,10.18,.094,.38,4.94,.25,honey)
      g.box(k*2.01,7.76,.192,.65,.165,.616,ashlar)
      for(let i=0;i<10;i++)g.box(k*.449,8.96+.167*i,.049,.72,.099,.14,'#473f38')
    }
    for(const y of [7.89,10.76,12.47])g.box(0,y,.048,4.81,.162,.231,ashlar)
    for(let i=-6;i<=6;i++)g.box(i*.337,12.68,.116,.137,.24,.219,honey)
  }
  clock(tower.front,9.81,.249,.84)
  const crown=face(axis,0,-2.3)
  crown.cyl(0,13.61,0,2.28,3.23,1.36,honey,4,0,0,pi/4)
  crown.cyl(0,19.03,0,.127,2.43,11.98,honey,8,0,0,pi/8)
  for(let i=0;i<4;i++){
    const g=face(crown,0,0,i*pi/2)
    g.box(0,14.08,1.76,.84,1.71,.91,honey)
    for(let j=0;j<7;j++)g.box(0,13.61+.163*j,2.227,.54,.107,.09,'#454036')
    hip(face(g,0,1.69),.95,1.03,14.89,.73,stoneRoof)
  }
  crown.ball(0,25.15,0,.29,.32,.29,ashlar)
  cross(crown,25.16)
}

// OHCT Finstock, Holy Trinity. Choose the 1905–6 chancel and organ
// chamber in place of the shorter sanctuary on the earlier OS sheet.
function holyTrinity(){
  const spec={evidence:evidence+', OHCT Holy Trinity Finstock',estimate:churchEstimate}
  const {front:f,rear,ends}=range('finstock/holy-trinity',[-15101.4,-9987.1,-15089.6,-9995.4],9.05,5.87,3.89,spec)
  for(const x of [-5.43,-1.81,1.81,5.43]){
    churchLight(rear,x,.81,3.56,1)
    churchLight(f,x,.81,3.56,1)
  }
  const west=ends[-1]
  churchLight(west,0,2.34,4.19,2)
  churchLight(west,0,.75,1.48,1,6.34)
  const cut=openingContour({width:.94,sill:9.87,head:11.62,rise:.61,pointed:true})
  wallOpening(face(west,0,.17),{width:1.76,base:9.32,top:11.89,depth:.79,layers:[{cut,depth:0},{cut,depth:.79}]})
  west.box(0,9.68,-.22,2.03,.235,.94,ashlar)
  west.gable(0,11.89,-.22,.96,1.14,1.93,rubble,pi/2)
  for(const k of sides)west.beam(k*1.04,11.88,.29,0,13.17,.29,.167,ashlar)
  west.cyl(0,10.69,-.18,.189,.353,.58,'#5d513e',16)
  west.beam(0,10.88,-.18,0,11.89,-.18,.088,iron)
  cross(west,13.13)
  cross(ends[1],9.76)
  const chancel=range('finstock/holy-trinity-chancel',[...f.survey(7.23,-1.09),...f.survey(15.59,-1.09)],6.89,5.48,3.42,spec)
  churchLight(chancel.ends[1],0,3.48,4.1,3,1.12)
  cross(chancel.ends[1],8.9)
  for(const x of [-2,2])churchLight(chancel.rear,x,2.48,3.19,3)
  churchLight(chancel.front,2.31,.88,2.76,1)
  const organ=range('finstock/holy-trinity-organ',[...f.survey(12.24,3.82),...f.survey(12.24,-1.07)],5.01,4.76,2.64,spec)
  churchLight(organ.front,0,1.77,2.91,2)
  step(organ.rear,'vestry',0,1.16,'#685541')
  for(const x of [-.33,.33])organ.rear.cyl(x+1.61,6.24,-.32,.223,.223,3.61,honey,8)
}

function closes(g){
  const graveyard=[[-15398,-8660],[-15374,-8637],[-15337,-8678],[-15354,-8687],[-15371,-8677]]
  parcel(graveyard,lawn)
  dryWall([...graveyard,[-15373,-8676]],.95)
  dryWall([[-15376,-8674],graveyard[0]],.95)
  path([[-15381,-8676],[-15374.5,-8675],[-15371,-8671]],1.68)
  parcel([[-15337,-8737],[-15317,-8730],[-15309,-8738],[-15334,-8747]],gravel)
  parcel([[-15373,-8723],[-15347,-8713],[-15354,-8699],[-15383,-8686]],pasture)
  dryWall([[-15417,-8751],[-15409,-8747],[-15392,-8740]],.82)
  dryWall([[-15297,-8710],[-15285,-8706],[-15274,-8703]],.91)
  const churchyard=[[-15126,-10004],[-15102,-9967],[-15065,-9992],[-15081,-10034]]
  parcel(churchyard,lawn)
  dryWall([...churchyard,[-15110,-10015]],.87)
  dryWall([[-15113,-10013],churchyard[0]],.87)
  path([[-15116,-10018],[-15111,-10014],[-15112,-10003],[-15110,-9994],[-15102,-9983],[-15095.8,-9989.4]],1.54)
  parcel([[-14852,-9638],[-14831,-9640],[-14827,-9632],[-14850,-9627]],gravel)
  dryWall([[-14888,-10163],[-14870,-10171],[-14869,-10141]],.91)
  dryWall([[-14862,-10094],[-14861,-10080],[-14863,-10072]],.83)
  dryWall([[-14854,-10022],[-14820,-10021],[-14826,-10048],[-14850,-10050]],.88)
  parcel([[-14863,-9778],[-14873,-9730],[-14897,-9691],[-14924,-9719],[-14912,-9777]],pasture)
  for(const [a,b,h] of [
    [-14903,-9752,5.6],[-14887,-9734,5.1],[-14902,-9724,6.1],[-14896,-9763,5.4],[-14879,-9750,6.1],
    [-14926,-10170,5.4],[-14938,-10184,6.2],[-14959,-10162,4.9],[-14948,-10166,5.9],
    [-15432,-8541,12],[-15403,-8532,11.5],[-15384,-8530,9],[-15374,-8529,14],[-15343,-8534,11],
    [-15444,-8877,6.1],[-15464,-8890,5.4],[-15437,-8912,6.2],[-15456,-8907,5.2]
  ])broadleaf(g,a,b,h,true)
}
