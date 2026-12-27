import {building} from '../../architecture/building.js'
import {run,face,pitch,slate,oak,pi,sides} from '../../architecture/range.js'
import {cottages,common,stock,red,washed,rain,flags} from './stClementsHouses.js'

// 1899, East 25-inch SP5206. Street names and gaps follow the
// hatched sheet rather than the later Dawson Street numbering.
const source='OS 25-inch East SP5206, hatched town plots and adjoining stipple revision.'
const inferred='Plot divisions under lettering, earlier glazing, yard walls, paint and roofs.'
function row(id,from,to,count,depth,eaves,wall,options){
  return cottages({id:'plain/'+id,period:1899,source,inferred,from,to,count,depth,eaves,wall,...options})
}

// The ten small yards face away from the river. Leave the last alley
// independently accessible from York Place beside the long rear ranges.
export function yorkPlace(){
  row('york-place',[1314.15,461.73],[1357.82,456.01],10,7.618,5.369,common,
    {hand:-1,rise:2.109,head:'plain',rows:4,wing:[0,...Array(9).fill(1.67)],
      yard:[0,...Array(9).fill(25.96)],ends:[1]})
}

export function williamAndAlma(){
  const west={head:'plain',rows:4,garden:1.83,wing:3.12}
  row('william-west-foot',[1450.43,582.73],[1446.84,564.86],4,6.632,5.235,common,
    {...west,yard:8.458})
  row('william-west-head',[1446.74,563.32],[1441.86,540.84],5,7.277,5.511,stock,
    {...west,yard:13,wing:[3.18,3.18,2.1,0,0]})
  row('william-east',[1458.62,548.12],[1471.82,613.89],14,7.058,5.668,common,
    {yard:14.68,wing:3.37,head:'stone',garden:1.79,rails:true,ends:[1]})

  // Two access breaks on the east, one on the west. The 2022
  // oblique shows a single canted light next to the tall replacement,
  // not a continuous run of bays. Keep the side returns to the gaps.
  const alma={source:source+' Street View May 2022 at 1526.27,573.15.',
    garden:1.86,head:'stone',wing:3.38,yard:14.4}
  row('alma-west-head',[1510.63,551.19],[1509.5,534.77],4,7.416,5.18,red,
    {...alma,yard:11.71,head:'plain',rows:4,ends:[-1]})
  row('alma-west',[1519.09,613.01],[1513.53,558.56],12,7.362,5.662,common,
    {...alma,bays:{8:'canted'},ends:[-1,1],hand:-1})
  almaPassage(alma)
  row('alma-east-pair',[1530.41,571.11],[1531.45,581.23],2,8.09,5.427,red,
    {...alma,upper:2,ends:[-1,1],head:'gauged'})
  row('alma-east-foot',[1532.07,588.56],[1537.68,625.47],8,7.214,5.333,common,
    {...alma,ends:[-1],yard:13.18,rows:4})
}

// Seven divisions on the earlier sheet. For 1909 keep the lane
// through to Jeune Street, with an inferred room over the seventh bay.
function almaPassage(alma){
  const from=[1528.216,550.16],to=[1528.608,554.36],s=run(...from,...to)
  const depth=7.09,eaves=5.546,rise=depth*.296,base=2.61,bearing=.337
  const spec={...alma,period:1909,source:source+' Jeune Street connection in clementRoads.'}
  row('alma-east-head',[1526.69,533.81],from,4,depth,eaves,stock,
    {...spec,wing:[3.21,3.21,3.37,0],yard:[14.4,14.4,12,7]})
  row('alma-east-tail',to,[1529.36,562.42],2,depth,eaves,stock,
    {...spec,ends:[1],wing:4.02})
  const model=building(s,{id:'plain/alma-passage',from,to,width:s.w,depth,eaves,wall:stock,
    period:1909,source:spec.source,inferred:'Upper room, timber lintels, clear width and flags.',
    roof:{kind:'pitched',rise,cover:slate}})
  for(const k of sides){
    const u=k*(s.w-bearing)/2
    s.box(u,(base-1)/2,-depth/2,bearing,base+1,depth,stock)
    s.block(u,-depth/2,bearing,depth)
  }
  s.box(0,(base+eaves)/2,-depth/2,s.w,eaves-base,depth-.32,stock)
  pitch(s,0,eaves,-depth/2,s.w,depth,rise,slate,stock,[])
  for(const [name,plane] of [['front',s],['court',face(s,0,-depth,pi)]]){
    const f=model.elevation(name,plane,{base,skin:true})
    f.part('lane',{kind:'passage',x:0,y:base/2,width:s.w-2*bearing,height:base,depth})
    f.opening({id:'room',x:0,y:4.25,width:1.236,height:1.376,kind:'sash',lights:2,rows:2})
    f.box(0,4.984,.018,1.49,.164,.164,washed)
    f.box(0,base-.099,-.096,s.w-.12,.239,.282,oak)
    rain(f,eaves,[])
  }
  for(let i=1;i<5;i++)s.box(0,base-.062,-depth*i/5,s.w-.45,.161,.128,oak)
  flags(s,0,2,-9.25,2.47)
}

// The short returns around the bend face very different plots.
// The backs of the eastern row almost meet the Temple Street courts.
// Street View (1432.30,675.68) Sep 2024 shows plain paired doors,
// one vertical upper sash per house and stacks above the party walls.
export function circusAndTemple(circus,bend,temple,corner,stockmore,last){
  const small={period:1897,source:source+' Circus Street, Street View Sep 2024.',
    head:'plain',upper:1,hand:-1,paint:'#593629'}
  row('circus-yard',circus(40.111,-1.618),circus(56.496,-4.887),3,7.716,5.847,common,
    {...small,rise:2.09,ends:[-1,1],wing:0})
  row('circus-south',circus(54.792,4.916),circus(37.213,7.019),4,7.071,6.238,red,
    {...small,rise:2.131,wing:[2.475,2.475,2.475,0],ends:[1]})
  row('circus-bend',bend(33.761,9.581),bend(1.593,5.493),7,6.572,5.966,washed,
    {...small,rise:2.175,wing:3.006,ends:[-1],hand:1,yard:7.3})

  const wide={period:1897,upper:2,head:'gauged',hand:-1}
  row('temple-west',temple(35.561,-6.046),temple(50.802,-5.641),3,7.284,6.174,red,
    {...wide,rise:2.011,wing:[2.81,3.253,3.253],ends:[-1]})
  row('temple-middle',temple(50.802,-5.641),temple(76.841,-5.668),6,7.841,5.924,common,
    {...wide,rise:2.272,wing:2.316,upper:1,hand:1})
  row('temple-turn',temple(76.841,-5.668),temple(92.787,-6.931),3,7.107,6.563,red,
    {...wide,rise:2.774,wing:[0,3.116,3.116],ends:[1]})
  row('temple-mill',temple(99.002,4.074),temple(83.706,7.134),3,8.212,5.891,stock,
    {...wide,rise:2.252,wing:2.193,ends:[-1,1]})
  row('temple-west-return',corner(15.746,-4.276),corner(38.986,-4.937),5,7.227,6.319,common,
    {...wide,rise:2.096,wing:2.297,head:'stone',ends:[-1,1]})
  row('temple-east-return',corner(31.424,5.331),corner(5.644,5.269),5,8.103,6.191,red,
    {...wide,rise:2.644,wing:3.112,hand:1,ends:[-1,1]})
  row('stockmore-mill',stockmore(93.115,-5.516),stockmore(114.621,-5.732),5,7.178,5.936,common,
    {...wide,rise:2.131,wing:3.541,upper:1,ends:[-1]})
  row('stockmore-pair',stockmore(114.621,-5.732),stockmore(124.338,-7.114),2,6.954,5.691,red,
    {...wide,rise:2.321,wing:3.041,hand:1})
  row('stockmore-return',last(8.734,-4.896),last(26.847,.179),4,7.502,6.251,red,
    {...wide,rise:1.909,wing:2.619,head:'stone'})
}

// Cowley Place, the three separate roofs north of the access lane
// in the 1898 revision. Preserve the riverside outbuildings to the west.
export function cowleyPlaceCottages(){
  const spec={source:'East 25-inch, OS revision 1898, before the 1906 school.',
    cover:'#804f3c',upper:2,head:'plain',rows:4}
  row('cowley-place-river',[1160.209,665.798],[1168.819,666.373],1,13.669,5.996,stock,
    {...spec,rise:3.286,ends:[-1]})
  row('cowley-place-middle',[1168.819,665.071],[1176.665,665.307],1,14.413,6.209,common,
    {...spec,rise:3.837,hand:-1})
  row('cowley-place-east',[1176.665,665.307],[1185.704,665.527],1,11.504,5.349,stock,
    {...spec,rise:2.997,ends:[1]})
}
