import {face,gradedSill,pi,run,sides,slate} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hoodMould,keyedSurround} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack,dormer} from '../../architecture/roofs/assembly.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {standard} from '../../landscape/trees.js'
import {boundary} from './ducklington.js'
import {cottage,store} from './duckRanges.js'

// Hailey c.1904. OS 25-inch NLS mosaic SP3512–3513, registered in
// EPSG:27700. The sheet fixes the building groups and the open ground.
// Unrecorded elevations and subdivisions use Ducklington as an analogue.
const plan='OS 25-inch SP3512–3513, Hailey'
const rubble=material('rubble','#bcae93'),dress='#d3c5a7',stoneSlate='#7e776a'
function plot(name,source=plan){
  return {id:'hailey/'+name,source,period:1904,gableBase:-2.1,
    inferred:'Heights, joinery, secondary openings, roof divisions and yard uses'}
}

function houses(rows){
  for(const [name,line,d,h,r,lower,upper,stacks='lr',roof=stoneSlate] of rows)
    cottage(name,line,d,h,r,lower,upper,roof,stacks,plot(name))
}
function outbuildings(rows){
  for(const [name,line,d,h,r,cover=stoneSlate] of rows)
    store(name,line,d,h,r,cover,plot(name))
}

// OHCT, Hailey St John Evangelist, photo 527531953 (SW), and Some
// Forest Churches. The bell is carried beside the west lancets, on
// the junction with the lower aisle. The nave ridge stays clear.
function belfry(w){
  const x=-3.46,z=.14
  w.box(x,3.49,z,1.1,9.12,1.15,rubble)
  for(const [y,r,R,h] of [[8.2,.68,.85,.36],[8.56,.81,.67,.36],[8.8,.86,.86,.13],
    [10.91,.94,.79,.32],[11.16,1,.95,.18],[12.46,.045,1.08,2.46]])
    w.cyl(x,y,z,r,R,h,y>12?stoneSlate:dress,16)
  for(let i=0;i<6;i++){
    const a=(i+.5)*pi/3,u=x+.716*Math.sin(a),v=z+.716*Math.cos(a)
    w.cyl(u,9.75,v,.105,.105,1.85,'#954c38',10)
    for(const y of [8.96,10.55])w.cyl(u,y,v,.17,.18,.24,dress,8)
  }
  w.cyl(x,10.12,z,.214,.38,.64,'#574c3e',16)
  w.cyl(x,9.79,z,.38,.45,.098,'#463a2c',16)
  w.cyl(x,13.82,z,.033,.044,.56,'#453c33',8)
  w.ball(x,14.09,z,.115,.135,.115,dress)
}

function church(){
  const source=plan+' plot 373, OHCT Hailey St John Evangelist (SW) and Some Forest Churches'
  const nave=run(-15599.5,-6058.6,-15582.4,-6062.5)
  const spec=plot('st-john',source)
  const {front,ends}=streetRange({...spec,depth:7.24,eaves:6.28,wall:rubble,
    roof:{rise:4.72,cover:stoneSlate},gableEnds:sides},nave)
  const west=ends[-1]
  function lancet(f,x,y,h,width=.51){
    f.opening({id:'lancet-'+x,x,y,width,height:h,kind:'pointed',lights:1,rows:7,bars:0})
  }
  for(const i of [-1,0,1]){
    lancet(west,i*1.46,i?4.27:4.8,i?3.42:4.48,.54)
    lancet(front,-6.57+i*.76,i?2.98:3.42,i?1.76:2.64)
  }
  belfry(west)
  for(const x of [2.77,6.68])for(const k of sides)lancet(front,x+k*.43,3.14,2.79,.64)
  for(const x of [-8.16,.42,4.67,8.17]){
    front.box(x,1.43,.29,.64,5.38,.68,rubble)
    front.box(x,2.76,.31,.73,.13,.77,dress)
    front.box(x,4.49,.27,.7,.17,1.01,stoneSlate,0,0,.84)
  }
  const entry=-3.12
  front.door({id:'south',x:entry,width:1.79,height:2.52,sill:gradedSill(front,entry,1.79),
    kind:'boarded',paired:true,paint:'#493729'})
  const porch=face(nave,entry,3.56)
  for(const k of sides)porch.box(k*1.64,1.18,-1.78,.42,4.81,3.56,rubble)
  const cut=openingContour({width:2.18,sill:-.24,head:3.24,rise:1.21,pointed:true})
  wallOpening(porch,{width:3.7,top:3.5,base:-.72,depth:.41,
    layers:[{depth:0,cut},{depth:.41,cut}],front:rubble,back:rubble})
  hoodMould(porch,{spring:2.03,radius:1.19,rise:1.38,pointed:true,drop:.29})
  porch.gable(0,3.5,-.205,.41,1.86,3.7,rubble,pi/2)
  for(const k of sides)porch.box(k*.96,4.37,-1.74,2.81,.146,3.81,stoneSlate,0,-k*.788)
  porch.obstacle(0,-1.78,3.7,3.56)

  const aisle=face(nave,0,-10.58,pi)
  aisle.w=nave.w
  const north=streetRange({...plot('aisle',source),depth:3.34,eaves:3.52,wall:rubble,
    roof:{rise:2.2,cover:stoneSlate},gableEnds:sides},aisle)
  for(const x of [-6,-2,2,6])lancet(north.front,x,2.11,1.97,.66)
  const choir=face(nave,14.16,-.45)
  choir.w=11.22
  const chancel=streetRange({...plot('chancel',source),depth:6.49,eaves:5.32,wall:rubble,
    roof:{rise:3.89,cover:stoneSlate},gableEnds:sides},choir)
  for(const x of [-3.6,0,3.6])lancet(chancel.front,x,2.93,2.74,.74)
  for(const i of [-1,0,1])lancet(chancel.ends[1],i*1.38,i?3.2:3.66,i?3.3:4.22,.82)
  path([[-15555,-6096],[-15560,-6091],[-15565,-6068],[-15573,-6059],
    [-15594,-6052],[-15601,-6057],[-15606,-6067],[-15598,-6079],
    [-15580,-6081],[-15563,-6078]],1.49,gravel)
  path([[-15594,-6052],porch.survey(0,0)],1.69,gravel)
  boundary([[-15561,-6091],[-15575,-6089],[-15589,-6099],[-15622,-6065],
    [-15588,-6034],[-15548,-6077],[-15554,-6093]],.87)
}


// NHLE 1198737 and 1053021. SP35206 13274 and the steps SE of the
// door fix the aspect. Dormer count, bracket spacing and return bays
// provisional. The rear service buildings follow separate OS hatching.
function manor(){
  const f=run(-15801.2,-6757.7,-15785.7,-6770.5)
  const h=6.73,d=8.48,r=3.62
  const {front,ends}=streetRange({...plot('manor',plan+', NHLE 1198737, 1053021'),
    depth:d,eaves:h,wall:material('ashlar',dress),roof:{kind:'hipped',cover:stoneSlate,rise:r},
    gableEnds:sides},f,()=>{
    const pitch=r/(d/2),openings=[]
    for(const x of [-4.63,0,4.63])openings.push(dormer(f,{x,z:-.48,y:h+.48*pitch,pitch,
      opening:1.59,lift:1.44,rise:.72,headRise:0}))
    for(const x of [-3.17,5.8])openings.push(roofStack(f,{x,z:-d/2,width:1.38,depth:.83,
      base:8.88,shoulder:9.65,sill:10.53,top:11.59,pots:false}))
    roofPlanes(f,{wings:[{width:f.w+.42,depth:d+.42,z:-d/2,y:h-.21*pitch,
      rise:r+.21*pitch,hip:d/2+.21}],openings,colour:stoneSlate})
  })
  function sash(p,x,y){
    p.opening({id:'sash-'+x+'-'+y,x,y,width:1.28,height:1.96,kind:'sash',lights:1,rows:2})
    keyedSurround(p,{x,base:y-.98,width:1.28,spring:y+.98,rise:0,thickness:.14})
  }
  for(const p of [front,ends[-1],ends[1]]){
    for(const x of p===front?[-8.18,-5.31,-2.37,2.37,5.31,8.18]:[-2.27,2.27]){
      sash(p,x,1.94)
      sash(p,x,4.96)
    }
    p.moulding({y:3.47,colour:dress,mitres:p===front?[1,1]:p===ends[-1]?[0,1]:[1,0],
      profile:[[0,-.085],[.115,-.085],[.115,.061],[.074,.085],[0,.085]]})
    for(let x=-p.w/2+.31;x<p.w/2;x+=.61)p.box(x,6.45,.068,.17,.26,.29,dress)
  }
  const sill=gradedSill(front,0,1.82)
  front.door({id:'entrance',x:0,width:1.82,height:2.41,sill,paired:true,
    paint:'#465044',kind:'panelled',fanlight:'festoon',fanHeight:.56})
  keyedSurround(front,{x:0,base:sill,width:1.82,spring:sill+2.97,rise:0,thickness:.19})
  for(const k of sides){
    f.box(k*1.62,.09,7,.42,1.58,2.11,rubble)
    f.box(k*1.62,.93,7,.51,.14,2.16,dress)
    f.ball(k*1.62,1.21,7.81,.24,.24,.24,dress)
    f.obstacle(k*1.62,7,.42,2.11)
  }
  for(let i=0;i<4;i++)f.box(0,-.22-i*.085,6.26+i*.38,2.84,.98,.395,dress)
  path([f.survey(0,.2),f.survey(0,8.1),[-15774,-6746]],2.83,gravel)
}

// Delly End, 409–421. Leave the triangle open before the peace
// memorial. At the Roebuck the short gable comes up to the lane.
function delly(g){
  manor()
  houses([
    ['roebuck',[-15814,-6682,-15800,-6668],5.62,5.22,2.68,'wsdsw','wswsw'],
    ['green-west',[-15811,-6708,-15792,-6718],5.89,4.74,2.68,'wdwwdw','wwww','lcr'],
    ['green-south',[-15799,-6644,-15817,-6622],5.34,4.82,2.69,'wdwdwdww','wwwwww','lcr'],
    ['green-east',[-15735,-6700,-15743,-6709],5.44,4.95,2.65,'wdw','www'],
    ['east-close',[-15715,-6687,-15721,-6694],6.29,4.7,2.79,'dww','ww'],
    ['lane-end',[-15739,-6772,-15723,-6764],7.24,5.12,3.37,'wdwwd','www'],
    ['letter-box',[-15754,-6794,-15743,-6789],4.91,4.72,2.34,'wdw','ww'],
    ['manor-north',[-15748,-6810,-15736,-6805],4.66,4.81,2.14,'dww','ww'],
    ['east-lane',[-15610,-6775,-15631,-6764],5.37,4.87,2.63,'wdwwdwwd','wwwwww','lcr'],
    ['east-bank',[-15630,-6749,-15640,-6762],5.83,4.92,2.66,'wwwd','www'],
    ['east-farm',[-15657,-6715,-15651,-6711],8.15,5.32,3.17,'wdw','www']
  ])
  outbuildings([
    ['west-wash',[-15831,-6691,-15843,-6687],3.23,2.71,1.5],
    ['roebuck-rear',[-15821,-6680,-15815,-6686],4.12,3.47,2.1],
    ['south-cart',[-15789,-6624,-15796,-6627],3.9,3.08,1.85],
    ['orchard-shed',[-15771,-6635,-15788,-6641],3.26,2.78,1.44],
    ['manor-wing',[-15805,-6770,-15797,-6777],7.4,5.84,3.12],
    ['manor-west',[-15818,-6780,-15809,-6794],5.43,3.58,2.45],
    ['manor-yard',[-15797,-6820,-15788,-6815],9.73,4.07,3.22],
    ['manor-store',[-15769,-6816,-15758,-6811],3.65,2.89,1.73],
    ['green-store',[-15680,-6721,-15669,-6715],4.2,3.05,1.88],
    ['east-shed',[-15642,-6734,-15646,-6741],6.56,3.54,2.43],
    ['green-farm',[-15701,-6769,-15696,-6763],6.38,3.46,2.47]
  ])
  parcel([[-15753,-6757],[-15714,-6739],[-15741,-6728],[-15777,-6691]],lawn)
  boundary([[-15765,-6750],[-15752,-6765],[-15744,-6780],[-15759,-6788]],1.12)
  boundary([[-15770,-6739],[-15786,-6728],[-15832,-6709]],1.08)
  boundary([[-15796,-6651],[-15770,-6678],[-15746,-6653],[-15758,-6639]],.89)
  for(const [a,b] of [[-15789,-6656],[-15776,-6664],[-15768,-6673],[-15755,-6668],
    [-15762,-6654],[-15771,-6649],[-15781,-6641],[-15751,-6638],[-15736,-6632],
    [-15723,-6628],[-15710,-6624],[-15699,-6617],[-15777,-6614],[-15761,-6610],
    [-15748,-6607],[-15733,-6604],[-15719,-6599],[-15703,-6595]])
    standard(g,a,b,4.81,'orchard',{spread:.61})
  for(const p of [[-15794,-6795],[-15781,-6799],[-15764,-6786],[-15809,-6729],[-15833,-6714]])
    standard(g,...p,9.8,'beech')
}

function middle(g){
  houses([
    ['delly-pool',[-15857,-6440,-15845,-6423],6.78,4.9,2.81,'dwwdww','wwww','lcr'],
    ['north-bend',[-15817,-6359,-15826,-6371],6.22,4.89,2.62,'wwdw','www'],
    ['north-pair',[-15788,-6330,-15783,-6323],6.43,5.01,3.13,'wdw','ww'],
    ['school-house',[-15752,-6293,-15758,-6303],5.77,5.33,2.36,'sds','sss','lr',slate],
    ['smithy-row',[-15760,-6274,-15747,-6263],5.26,4.62,2.66,'wdwdw','www'],
    ['post-office',[-15743,-6259,-15730,-6248],5.62,5.21,2.76,'sdsw','sss'],
    ['post-row',[-15729,-6247,-15705,-6228],4.79,4.83,2.44,'wdwwdwwdw','wwwwww','lcr'],
    ['lamb-flag',[-15671,-6221,-15694,-6241],6.62,5.32,3.07,'swsdsws','sswss','lcr'],
    ['long-row',[-15656,-6218,-15635,-6249],5.38,4.83,2.86,'dwwdwwdwwdww','wwwwwwww','lcr'],
    ['well-row',[-15625,-6194,-15650,-6211],5.97,4.81,2.93,'wdwwdwwdw','wwwwww','lcr'],
    ['well',[-15642,-6183,-15651,-6189],5.67,4.73,2.48,'dww','ww'],
    ['orchard',[-15573,-6172,-15561,-6188],5.64,4.73,2.85,'wdwdww','wwww','cr'],
    ['carpenters',[-15578,-6132,-15590,-6144],6.56,5.06,3.21,'wsdsw','wwww'],
    ['graveyard-row',[-15560,-6108,-15577,-6130],5.26,4.89,2.57,'dwwdwwdw','wwwwww','lcr'],
    ['vicarage',[-15666,-6126,-15654,-6133],6.79,6.11,3.29,'ssds','ssss','lr',slate],
    ['vicarage-east',[-15660,-6118,-15645,-6126],5.09,5.42,2.49,'wswsd','ssws'],
    ['east-cottages',[-15527,-6129,-15544,-6113],5.95,4.88,2.69,'wdwwdw','wwww','lcr'],
    ['east-orchard',[-15534,-6093,-15530,-6082],7.04,5.44,3.3,'sds','sss'],
    ['west-lane',[-15711,-6068,-15688,-6076],5.49,4.71,2.41,'wdwdwwdw','wwwwww','lcr'],
    ['west-pair',[-15736,-6060,-15724,-6064],5.64,4.69,2.75,'dwwd','www']
  ])
  outbuildings([
    ['smithy',[-15767,-6281,-15762,-6284],7.48,3.7,2.59],
    ['upper-yard',[-15836,-6386,-15841,-6393],3.31,2.92,1.54],
    ['well-store',[-15608,-6190,-15604,-6195],7.57,3.37,2.12],
    ['orchard-store',[-15592,-6192,-15581,-6186],5.67,3.24,1.94],
    ['inn-yard',[-15596,-6132,-15603,-6125],3.68,3.11,1.78],
    ['orchard-barn',[-15519,-6094,-15515,-6086],6,3.4,2.7]
  ])
  // School, plot 398. Schoolroom and its side projection inferred.
  const school=streetRange({...plot('school'),from:[-15736,-6280],to:[-15724,-6287],
    depth:6.6,eaves:4.34,wall:rubble,roof:{rise:3.04,cover:slate},gableEnds:sides})
  for(const x of [-4,0,4])school.front.opening({id:'class-'+x,x,y:2.31,width:2.37,
    height:2.77,kind:'fixed',lights:3,rows:6})
  school.ends[-1].door({id:'school',x:0,width:1.49,height:2.42,kind:'boarded',paired:true})
  for(const line of [
    [[-15710,-6186],[-15644,-6149],[-15628,-6169]],
    [[-15745,-6281],[-15719,-6300],[-15676,-6254]],
    [[-15640,-6178],[-15654,-6160],[-15628,-6140],[-15600,-6154]],
    [[-15575,-6163],[-15554,-6147],[-15526,-6182]],
    [[-15511,-6104],[-15464,-6061],[-15488,-6032]]
  ])boundary(line,.94)
  for(let i=0;i<4;i++)for(let j=0;j<8;j++)
    standard(g,-15618+13*i+9*j,-6214+8*i-14*j,4.95,'orchard',{spread:.58})
}

// Plots 435 and 443 on Wood Lane and Turley Lane. The existing
// westEndYards survey reaches the letter box at Poffley End.
function outer(){
  houses([
    ['wood-west',[-15855,-7038,-15847,-7033],6.46,4.86,2.81,'wdw','ww'],
    ['wood-pair',[-15846,-7027,-15833,-7017],5.7,4.93,2.62,'wdwdw','www'],
    ['wood-middle',[-15823,-7014,-15807,-7003],5.32,4.94,2.73,'dwwdww','wwww'],
    ['wood-east',[-15800,-6998,-15785,-6987],5.55,4.82,2.62,'wwdwd','wwww'],
    ['turley',[-15818,-7196,-15799,-7188],6.44,5.15,3.06,'wsdsw','wwwww'],
    ['poffley-west',[-15086,-6130,-15079,-6146],5.64,4.89,2.64,'wdwdw','wwww'],
    ['poffley-middle',[-15074,-6159,-15067,-6174],5.6,4.72,2.47,'wdwwd','www'],
    ['poffley-east',[-15060,-6186,-15050,-6208],5.83,4.75,2.45,'wdwwdwwd','wwwwww','lcr'],
    ['poffley-head',[-15033,-6212,-15017,-6204],5.33,5.01,2.54,'wdww','www']
  ])
  outbuildings([
    ['wood-yard',[-15828,-7055,-15820,-7049],5.88,3.71,2.22],
    ['turley-south',[-15811,-7183,-15825,-7190],3.69,2.91,1.84],
    ['turley-north',[-15828,-7223,-15820,-7219],8.57,4.62,3.19],
    ['turley-west',[-15839,-7213,-15829,-7209],4.48,3.27,1.97],
    ['turley-store',[-15809,-7224,-15805,-7235],4.34,3.3,2.03],
    ['poffley-upper',[-15006,-6226,-14998,-6241],4.08,3.28,1.94]
  ])
  for(const line of [
    [[-15798,-7185],[-15778,-7233],[-15829,-7255],[-15849,-7210],[-15833,-7196]],
    [[-15784,-6986],[-15730,-7052]],
    [[-15797,-7003],[-15746,-7065]],
    [[-15822,-7023],[-15772,-7084]],
    [[-15090,-6127],[-15061,-6116]],
    [[-15075,-6165],[-15048,-6154]],
    [[-15061,-6195],[-15034,-6183]]
  ])boundary(line,.94)
}

export function haileyVillage(g){
  church()
  middle(g)
  delly(g)
  outer()
}
