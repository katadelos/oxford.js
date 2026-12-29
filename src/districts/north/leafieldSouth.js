import {run,sides,gradedSill} from '../../architecture/range.js'
import {stoneLight} from '../../architecture/stoneRange.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {roundel,traceryWindow} from '../../architecture/gothic/tracery.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {range,room,pad,light,entry,glazed,chimney,store,stone,dress,slab,green,timber} from './asthallFabric.js'
import {cottages} from './asthallVillage.js'
import {wall,gate} from './asthallWalls.js'

// 1908. OS 25-inch County Series, NLS mosaic on SP3012–3213 and SP2912.
// Use the parcel lines and shaded buildings, not the later map revision
// as a census. Unidentified ranges use the Asthall cottage and farm
// construction provisionally. Roof pitches, openings and uses estimated.
const leigh='OS 25-inch SP3012, Asthall Leigh 236, 257–287'
const ford='OS 25-inch SP3013 Fordwells 285, 299–305'
const assarts='OS 25-inch SP3113 Field Assarts 213–222'

function dormered(lights){
  return (f,{depth:d,eaves:y,rise:r})=>{
    const slope=2*r/d
    const cut=dormer(f,{y:y+.19*slope,z:-.19,pitch:slope,lights,opening:.52*lights+.43,
      colour:stone,lift:1.26,headRise:0})
    roofPlanes(f,{wings:[{z:-d/2,width:f.w+.19,depth:d+.2,y:y-.1*slope,rise:r+.1*slope}],
      openings:[cut],colour:slab,thickness:.105})
  }
}

// NHLE 1283167 and 1053480 share a gabled hood. Keep daylight under
// the rakes. The brackets broaden into small stone shelves at the head.
function hood(f,fan){
  const sill=gradedSill(f,0,1.12,.107),top=sill+2.12+(fan?.43:0)
  f.door({id:'entrance',x:0,sill,width:1.12,height:2.12,kind:fan?'panelled':'glazed',
    fanlight:fan?'festoon':undefined,fanHeight:fan?.43:0,paint:green,trim:timber})
  f.box(0,sill-.11,.19,1.5,.22,.66,dress)
  f.box(0,top+.11,.019,1.56,.216,.21,fan?dress:timber)
  for(const k of sides){
    const x=k*.68
    if(fan)f.box(x,(sill+top)/2,.023,.184,top-sill,.22,dress)
    f.box(x,top+.05,.189,.194,.31,.38,dress)
    f.beam(x,top-.183,.082,x,top+.17,.558,.173,dress)
    f.box(x,top+.222,.324,.324,.115,.745,dress)
    for(const [dy,w,d] of [[.29,.122,.843],[.385,.085,.9]])
      f.box(.446*k,top+dy+.219,.37,1.022,w,d,dress,0,-k*.456)
  }
}

function wychwood(){
  // NHLE 1053480, SP31531 13857. The full dormer and the narrower
  // middle chamber light share the door axis. Back estimated.
  const source=assarts+'; NHLE 1053480, three-window front, hood, dormer and end stacks'
  const {front:f,rear}=range('leafield/assarts/wychwood',[-19459.2,-7349.3,-19474.4,-7354.1],
    6.94,5.35,3.48,{source,roof:dormered(3)})
  hood(f,false)
  light(f,'landing',0,4.28,1.13,1.19)
  entry(rear,'yard',-.87)
  for(const k of sides){
    for(const y of [1.52,4.24]){
      light(f,'casement-'+k+'-'+y,k*4.53,y,1.74,1.34,3)
      light(rear,'rear-'+k+'-'+y,k*4.11,y,1.26,1.25)
    }
    chimney(f,k*(f.w/2-.456),8.83,-3.47)
  }
}

function college(){
  // The two listing descriptions share a legacy NGR. Locate the
  // squared front on the compact NW house, the L on the yard corner.
  // Frontage directions and the earlier stacks of the old house inferred.
  const source=leigh+'; NHLE 1283167, College Farmhouse, three sash bays and hood'
  const {front:f,rear}=range('leafield/college/house',[-20260.3,-6428.2,-20251,-6437.1],
    10.52,5.95,4.33,{source})
  hood(f,true)
  light(f,'landing',0,4.54,1.23,1.68,2,2,'sash')
  entry(rear,'yard',0)
  for(const k of sides){
    for(const y of [1.66,4.54]){
      light(f,'sash-'+k+'-'+y,k*3.91,y,1.28,1.73,2,2,'sash')
      light(rear,'back-'+k+'-'+y,k*3.51,y,1.22,1.47,2,2,'sash')
    }
    for(let j=0;j<20;j++){
      const w=j%2?.376:.574
      f.box(k*(f.w-w)/2,.147+j*.294,.011,w,.286,.102,dress)
    }
    chimney(f,k*(f.w/2-.51),10.28,-5.26)
  }
  const old=leigh+'; NHLE 1283175, four bays and three-bay cross-wing. Omit later porch and dormers'
  const hall=range('leafield/college/old-house',[-20231.36,-6390.16,-20225.51,-6400.69],6.05,5.16,3.29,{source:old})
  const wing=range('leafield/college/cross-wing',[-20235.9,-6385.9,-20219.7,-6376.9],5.92,5.36,3.21,{source:old})
  for(const [p,n] of [[hall,4],[wing,3]]){
    for(let i=0;i<n;i++){
      const x=p.front.w*((i+.5)/n-.5)
      if(i===n-1)entry(p.front,'door',x)
      else glazed(p.front,'room'+i,x,1.59,1.59,1.36,3,1.84)
      glazed(p.front,'upper'+i,x,4.11,1.41,1.26,3,4.36)
    }
    chimney(p.front,2.83,8.51,-3)
  }
  glazed(wing.ends[1],'attic',0,5.97,1.17,1.04,2,6.17)
  store('leafield/college/long-barn',[-20268,-6406,-20255,-6374],7.34,4.63,3.73,leigh,slab,true)
  store('leafield/college/stable',[-20255,-6374,-20250,-6361],6.38,3.45,2.87,leigh)
  store('leafield/college/south',[-20242,-6343,-20256,-6350],5.43,3.31,2.5,leigh)
  store('leafield/college/yard',[-20247,-6411,-20233,-6401],4.73,2.92,2.04,leigh)
  store('leafield/college/fold',[-20253,-6395,-20244,-6407],3.61,2.61,1.78,leigh)
  store('leafield/college/turn',[-20229,-6360,-20223,-6372],5.88,3.51,2.93,leigh,slab,true)
  store('leafield/college/gate',[-20204,-6356,-20217,-6363],4.87,2.74,2.03,leigh)
  wall([[-20260,-6359],[-20257,-6351],[-20245,-6345],[-20239,-6347],[-20203,-6343]])
  wall([[-20218,-6362],[-20221,-6354],[-20239,-6357],[-20237,-6363],[-20228,-6369]])
  path([[-20196,-6346],[-20215,-6351],[-20243,-6354],[-20249,-6377],[-20251,-6396]],3.4)
}

function steppingCottage(){
  // NHLE 1053479, SP30810 12732. Unlit left ground-floor bay.
  // Keep the lower right-hand addition and its separate boarded door.
  const source=leigh+'; NHLE 1053479, two heights, left stone and right brick end stacks'
  const {front:f,rear}=range('leafield/leigh/plank-door',[-20200.6,-6234,-20193,-6229.95],5.02,4.83,2.67,{source})
  entry(f,'centre',0,.99,1.98,false,timber)
  stoneLight(f,'mullions',2.48,1.41,1.62,1.24,3,0,{trim:dress})
  light(f,'upper-left',-2.37,3.93,1.54,1.14,3)
  light(f,'upper-right',2.42,3.93,1.12,1.14)
  chimney(f,-3.82,7.5,-2.51,1)
  light(rear,'yard',0,1.45,1.15,1.25)
  const low=range('leafield/leigh/dormer',[-20193,-6229.95,-20185.78,-6226.1],4.59,2.96,2.56,{source,roof:dormered(2)})
  entry(low.front,'left',-2.16,.97,1.93,false,timber)
  light(low.front,'right',2.37,1.43,1.67,1.17,3)
  chimney(low.front,3.58,5.52,-2.295,1,'#9b5e43')
}

// David Purchase, Geograph 3001930 (2012), SE view of the converted
// church. Retain the high circular lights, porch eyes and east tracery,
// omit domestic glazing and flue. F. Sharpe, Church Bells of Oxfordshire,
// p.19, records one bell in an open central turret. Shape inferred.
function eye(f,id,x,y,r,foils){
  f.opening({id,x,y,kind:'tracery',width:2*r,height:2*r,lights:1,bars:0},()=>{
    const t=stoneTrace(mouldings(f,620)),a=roundel(x,y,r*.94),b=roundel(x,y,r*.78,foils)
    t.plane(stone,0,[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]],[a])
    t.plane(dress,.035,a,[b])
    t.bevel(dress,a,.035,a,0)
    t.bevel(dress,b,.035,b,-.15)
    t.plane('#465459',-.15,b)
  })
}
function stJohn(){
  const source=leigh+'; St John’s Church, Geograph 3001930, Sharpe pp.18–19'
  const f=run(-20248,-6180.5,-20230,-6183.2),d=6.96,h=4.6,r=4.25
  pad(f,d,f.datum,3)
  const {front,rear,ends}=room('leafield/leigh/st-john',f,d,h,r,source,
    'Porch approach, turret shape, north and west openings inferred',{cover:'#605f64'})
  const lower={head:2.31,lights:[{rise:.43},{rise:.43},{rise:.43}]}
  traceryWindow(ends[1],{id:'east',sill:2.16,width:2.72,height:4.62,rise:2.14,
    design:{tiers:[lower,{roundel:{y:3.23,radius:.682,foils:5}}]}})
  for(const p of [front,rear]){
    for(const x of [-3.33,-.89,1.55,3.99,6.43])eye(p,'round-'+x,x,3.44,.73,4)
    p.course({y:2.52,height:.15,z:.012,depth:.215,material:dress})
  }
  for(const x of [-.93,0,.93])traceryWindow(ends[-1],{id:'lancet'+x,x,
    sill:1.71,width:.81,height:x?3.26:3.96,rise:.57,design:{}})
  entry(front,'porch',-5.95,1.66,2.24,'left',timber)
  const g=run(...f.survey(-7.72,2.78),...f.survey(-4.18,2.78))
  const porch=room('leafield/leigh/porch',g,2.78,2.64,2.14,source,'Internal arch estimated',{cover:'#605f64'})
  for(const p of [porch.front,porch.rear])entry(p,'arch',0,1.92,2.42,'right',timber)
  for(const k of sides){
    for(const x of [-.6,.6])eye(porch.ends[k],'eye'+x,x,1.74,.318,0)
    f.box(.5*k,9.39,-3.48,.23,1.57,.85,dress)
    f.beam(k*.804,10.15,-3.48,0,10.98,-3.48,.237,dress)
    f.box(k*.37,10.58,-3.48,1.27,.187,1.28,slab,0,-k*.81)
  }
  f.box(0,8.89,-3.48,1.49,.27,1.32,dress)
  f.box(0,10.14,-3.48,1.45,.18,1.06,dress)
  f.cyl(0,9.75,-3.48,.125,.258,.566,'#796644',16)
  f.cyl(0,9.46,-3.48,.269,.323,.106,'#62563e',16)
  parcel([[-20260,-6187],[-20230,-6196],[-20229,-6156],[-20253,-6146]],lawn)
  wall([[-20261,-6189],[-20231,-6196],[-20230,-6176]],.87)
  gate([-20230,-6176],[-20230,-6172],{piers:true,reverse:true})
  wall([[-20230,-6172],[-20230,-6157],[-20266,-6146]],.87)
  path([[-20224,-6174],[-20231,-6174],[-20242,-6172],g.survey(0,0)],1.84)
}

function chapel(){
  // OS SP3013, small detached building on its own enclosure south
  // of the paired plot. NM2/13 (Oxfordshire History Centre), 1862.
  const g=run(-20100.7,-7260.1,-20094.6,-7259.7)
  pad(g,9.35,g.datum)
  const {front,ends,rear}=room('leafield/fordwells/primitive-methodist',g,9.35,3.81,2.61,
    ford+'; Primitive Methodist Chapel NM2/13','Entrance end, round heads and all heights estimated',{cover:'#605e60'})
  entry(front,'door',0,1.57,2.29,'left',timber)
  for(const k of sides){
    for(const x of [-2.85,0,2.85])ends[k].opening({id:'chapel-'+x,kind:'segmental',x,y:2.04,
      width:1.13,height:2.21,lights:2,rows:4})
    light(front,'front-'+k,1.883*k,1.91,.88,1.78,2,4,'fixed')
    light(rear,'rear-'+k,1.22*k,2.17,1.07,1.77,2,4,'fixed')
  }
  path([g.survey(0,0),[-20098,-7257],[-20089,-7258]],1.34)
}

export function leafieldSouth(){
  outlyingFarms()
  leighPlots()
  fordwellPlots()
  assartPlots()
  stJohn()
  steppingCottage()
  college()
  wychwood()
  chapel()
}

// Each row sets out its own measured front. Use the ordinary casements
// of the valley as an analogue for the unrecorded cottage elevations.
function homes(place,source,rows){
  for(const [name,line,d,h,n,doors] of rows)
    cottages('leafield/'+place+'/'+name,line,d,h,.507*d,n,doors,{source})
}
function yards(place,source,rows){
  for(const [name,line,d,h] of rows)
    store('leafield/'+place+'/'+name,line,d,h,.48*d,source,slab,h>=3.3)
}
function fordwellPlots(){
  // Bench the cottage on the steep return above the spring so that
  // the yard door clears the upper casement.
  const bench=run(-20146,-7396,-20151,-7406)
  pad(bench,5.59,bench.datum)
  cottages('leafield/fordwells/north',null,5.59,4.75,2.83,4,[2],{source:ford,frame:bench})
  homes('fordwells',ford,[
    ['south-pair',[-20089,-7168,-20085,-7202],5.84,4.66,10,[1,4,8]],
    ['triangle',[-20106,-7223,-20118,-7207],6.53,4.72,6,[1,4]],
    ['west',[-20120,-7159,-20106,-7157],5.19,4.56,5,[2]],
    ['west-pair',[-20104,-7169,-20119,-7172],5.37,4.73,5,[1,3]],
    ['plain',[-20122,-7237,-20128,-7242],5.37,4.8,3,[1]],
    ['above-chapel',[-20094,-7284,-20108,-7277],5.82,4.6,5,[2]],
    ['west-garden',[-20127,-7312,-20136,-7311],7.52,5.12,3,[1]],
    ['smithy-house',[-20069,-7313,-20061,-7313],6.82,4.94,3,[1]],
    ['junction',[-20114,-7347,-20126,-7357],5.36,4.97,4,[1]]
  ])
  yards('fordwells',ford,[
    ['smithy',[-20074,-7334,-20062,-7326],5.17,3.36],
    ['east-shed',[-20060,-7292,-20061,-7302],4.16,2.52],
    ['pump',[-20088,-7367,-20083,-7362],3.44,2.52],
    ['lane-barn',[-20147,-7323,-20126,-7344],5.29,3.47],
    ['lane-store',[-20147,-7337,-20155,-7333],3.32,2.49],
    ['barn-wing',[-20138,-7356,-20132,-7348],3.79,2.83],
    ['plain-store',[-20137,-7227,-20130,-7231],5.74,2.84],
    ['stalls',[-20084,-7212,-20074,-7212],4.37,2.62],
    ['yard',[-20166,-7161,-20160,-7170],4.75,2.67]
  ])
  wall([[-20108,-7177],[-20101,-7222],[-20105,-7217]],.76)
  wall([[-20137,-7311],[-20149,-7311],[-20136,-7271],[-20114,-7279]],.93)
  wall([[-20075,-7314],[-20059,-7314],[-20059,-7323]],.86)
  wall([[-20079,-7323],[-20076,-7323]],.73)
  path([[-20087,-7293],[-20102,-7285]],1.42)
  path([[-20097,-7190],[-20086,-7189]],1.64)
  parcel([[-20078,-7337],[-20059,-7324],[-20061,-7318],[-20079,-7319]],gravel)
}
function assartPlots(){
  homes('assarts',assarts,[
    ['royal-oak',[-19406,-7456,-19388,-7469],6.12,4.96,6,[2]],
    ['north',[-19401,-7407,-19399,-7421],5.77,4.7,5,[2]],
    ['corner',[-19501,-7400,-19514,-7399],5.89,4.8,4,[1]],
    ['west',[-19540,-7393,-19525,-7390],4.44,4.31,5,[1,3]],
    ['green',[-19413,-7333,-19455,-7339],4.69,4.39,13,[1,5,8,11]],
    ['east',[-19367,-7325,-19400,-7331],5.5,4.58,10,[1,4,8]],
    ['pump',[-19365,-7350,-19375,-7352],5.31,4.45,3,[1]],
    ['213',[-19182,-7449,-19191,-7479],5.27,4.52,9,[1,4,7]]
  ])
  yards('assarts',assarts,[
    ['west-wing',[-19519,-7399,-19518,-7389],4.84,2.68],
    ['inn-wing',[-19405,-7478.2,-19403,-7468.2],4.47,2.97],
    ['croft',[-19457,-7329,-19467,-7332],5.86,2.69],
    ['back',[-19449,-7328,-19439,-7326],3.08,2.54],
    ['end',[-19484,-7347,-19493,-7350],5.4,2.95]
  ])
  wall([[-19495,-7361],[-19468.6,-7360]],.9)
  gate([-19468.6,-7360],[-19466.4,-7359.6],{picket:true})
  wall([[-19466.4,-7359.6],[-19448,-7357]],.9)
  wall([[-19437,-7365],[-19439,-7342]],.81)
  wall([[-19417,-7359],[-19429,-7361]],.8)
  wall([[-19408,-7360],[-19380,-7356],[-19384,-7336]],.84)
  wall([[-19338,-7348],[-19338,-7322],[-19446,-7318]],.94)
  path([[-19468,-7373],[-19467,-7352]],1.26)
  path([[-19403,-7363],[-19406,-7335],[-19447,-7342]],1.51)
}
function leighPlots(){
  homes('leigh',leigh,[
    ['crown',[-20354,-6172,-20357,-6194],6.03,5.36,7,[2,5]],
    ['north-yard',[-20330,-6205,-20339,-6211],4.58,4.28,3,[1]],
    ['south-pair',[-20340,-6150,-20344,-6164],5.89,4.48,5,[1,3]],
    ['south-row',[-20353,-6159,-20367,-6153],6.34,4.82,5,[2]],
    ['258',[-20385,-6148,-20397,-6144],4.36,4.25,4,[1]],
    ['cross',[-20217,-6191,-20214,-6179],5.71,4.86,4,[2]],
    ['261',[-20210,-6159,-20213,-6169],6.14,4.67,4,[1]],
    ['east-pair',[-20187,-6135,-20182,-6122],4.57,4.47,5,[1,3]],
    ['236',[-20220,-6081,-20225,-6094],5.58,4.62,4,[1]],
    ['south',[-20178,-5998,-20182,-6014],6.03,4.84,5,[1,3]],
    ['letter-box',[-20246,-6452,-20260,-6464],5.88,4.94,5,[2]],
    ['ridge',[-20231,-6466,-20246,-6480],4.5,4.53,6,[1,4]],
    ['276',[-20211,-6480,-20198,-6472],5.17,4.53,5,[2]],
    ['282',[-20164,-6546,-20153,-6540],5.5,4.69,4,[1]],
    ['285',[-20193,-6581,-20193,-6611],6.34,4.8,9,[1,4,7]],
    ['284',[-20212,-6624,-20197,-6628],6.86,4.73,5,[1,3]]
  ])
  yards('leigh',leigh,[
    ['inn-yard',[-20381,-6208,-20360,-6211],6.28,3.37],
    ['inn-stalls',[-20379,-6192,-20380,-6208],3.68,2.63],
    ['inn-cart',[-20347,-6174,-20335,-6179],3.4,2.64],
    ['rear',[-20365,-6235,-20360,-6225],4.25,2.72],
    ['shed',[-20327,-6131,-20334,-6147],4.07,2.92],
    ['east-yard',[-20201,-6177,-20214,-6173],4.44,2.67],
    ['fold',[-20235,-6094,-20225,-6098],5.76,3.41],
    ['byre',[-20232,-6056,-20234,-6067],5.94,2.85],
    ['east-byre',[-20209,-6063,-20213,-6073],5.21,2.87],
    ['long',[-20248,-6644,-20230,-6642],9.28,4.3],
    ['barn-wing',[-20245,-6654,-20243,-6670],4.95,3.24],
    ['cart',[-20229,-6637,-20215,-6635],4.63,3.32],
    ['end',[-20244,-6614,-20243,-6627],4.38,2.97]
  ])
  wall([[-20374,-6161],[-20382,-6194],[-20385,-6218],[-20359,-6220]],1.07)
  wall([[-20372,-6162],[-20358,-6167]],.86)
  wall([[-20215,-6173],[-20209,-6145],[-20192,-6152]],.83)
  wall([[-20239,-6443],[-20249,-6452],[-20260,-6441]],.96)
  wall([[-20256,-6427],[-20260,-6421],[-20278,-6404]],1.02)
  wall([[-20250,-6615],[-20222,-6617],[-20201,-6611]],.97)
  path([[-20363,-6161],[-20366,-6172],[-20368,-6205]],2.81)
  path([[-20224,-6450],[-20245,-6431],[-20252,-6431]],2.41)
  path([[-20190,-6619],[-20203,-6619],[-20215,-6627],[-20237,-6631]],2.74)
}
function outlyingFarms(){
  const source='NLS OS 25-inch, Holywell Barn SP2912, Dodd’s Farm SP3213, folds 197 and 223–4 SP3212–13'
  homes('farms',source,[
    ['dodds',[-18994,-7214,-19003,-7207],8.82,4.84,4,[1]],
    ['224',[-18589,-6303,-18594,-6316],8.35,5.11,5,[2]]
  ])
  yards('farms',source,[
    ['holywell',[-21571,-5935,-21558,-5940],5.88,4.22],
    ['holywell-east',[-21558,-5939,-21551,-5922],5.37,3.48],
    ['holywell-west',[-21565,-5928,-21570,-5935],4.49,2.69],
    ['dodds-barn',[-18888,-7167,-18885,-7181],6.12,3.78],
    ['dodds-east',[-18870,-7176,-18873,-7160],4.29,2.81],
    ['197',[-19281,-6770,-19262,-6767],5.74,3.61],
    ['197-east',[-19259,-6766,-19262,-6752],4.28,2.77],
    ['223',[-18639,-6402,-18607,-6414],6.28,4.12],
    ['223-east',[-18589,-6394,-18580,-6373],6.24,3.75],
    ['223-south',[-18609,-6370,-18600,-6374],4.71,2.74],
    ['223-west',[-18658,-6351,-18648,-6355],5.86,3.4]
  ])
  wall([[-18665,-6342],[-18678,-6407],[-18602,-6431],[-18574,-6371]],.98)
  path([[-18890,-7188],[-18880,-7184],[-18880,-7166]],2.85)
  path([[-18998,-7222],[-18994,-7208]],2.13)
}
