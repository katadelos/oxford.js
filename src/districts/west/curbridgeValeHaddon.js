import {run,pitch,sides,gradedSill,groundLevel,oak,iron,slate} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {cottage,store,villageRange,light} from '../north/duckRanges.js'
import {dryWall} from '../north/duckWalls.js'
import {well} from '../north/curbridgeRanges.js'
import {standard} from '../../landscape/trees.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'

// NLS OS 25-inch SP3006, SP3005, SP3105 and SP3104. 1910. The
// individual courts, yard mouths and breaks in the roofs follow the
// survey. Use neighbouring Ducklington for unenlarged elevations.
// Brize Norton Through the Ages p.19 identifies Marsh Haddon Farm.
// The plan does not establish which rooms had the better joinery.
const flags='#797262',tile='#875338',stone=material('rubble','#b9aa8f'),dress=material('ashlar','#cec0a3')
const earth={...gravel,colour:'#aa9979'}
function record(id){
  return {id:'haddon/'+id,period:1910,source:'OS 25-inch SP3006, SP3005, SP3105, SP3104',
    inferred:'Ducklington analogue for elevations. Bay divisions, heights, use of outbuildings and roof finishes estimated.'}
}
function house(id,line,d,h,r,down,up,cover=flags,stacks='lr'){
  return cottage(id,line,d,h,r,down,up,cover,stacks,record(id))
}
function barn(id,line,d,h,r,cover=flags){
  return store(id,line,d,h,r,cover,record(id))
}

// These long shallow ranges skirt successive folds. Stop the rear
// bearing wall at the gables, and leave the ground continuous between
// the individual padstones. A low central brace clears each cart mouth.
function bays(id,line,d,h,n,cover=tile){
  const s=run(...line),w=s.w,r=d*.362
  const model=building(s,{...record(id),width:w,depth:d,eaves:h,wall:stone,roof:{cover,rise:r}})
  const front=model.elevation('yard',s)
  s.footprint(0,-d/2,w,d)
  s.box(0,h/2-.56,-d+.195,w,h+1.12,.39,stone)
  s.obstacle(0,-d+.195,w,.39)
  for(const k of sides){
    s.box(k*(w/2-.195),h/2-.56,-d/2+.195,.39,h+1.12,d-.39,stone)
    s.obstacle(k*(w/2-.195),-d/2+.195,.39,d-.39)
  }
  const spacing=(w-.39)/n
  for(let j=0;j<n;j++)front.part('bay-'+j,{kind:'passage',x:(j+.5-n/2)*spacing,width:spacing-.21,height:h-.22})
  for(let i=1;i<n;i++){
    const x=(i-n/2)*spacing,foot=groundLevel(s,x,-.19)+.195
    s.box(x,foot-.33,-.19,.438,.66,.411,dress)
    s.box(x,(foot+h)/2,-.19,.193,h-foot,.201,oak)
    s.obstacle(x,-.19,.438,.411)
    s.box(x,h-.119,-d/2,.164,.219,d-.16,oak)
    for(const k of sides){
      s.beam(x,h-.968,-.192,x+k*.87,h-.162,-.192,.129,oak)
      s.beam(x,h-.121,-d/2+k*(d/2-.2),x,h+r-.12,-d/2,.146,oak)
    }
    for(const y of [h-.828,h-.319])s.cyl(x,y,-.082,.023,.023,.041,iron,7,0,Math.PI/2)
  }
  s.box(0,h-.115,-.19,w,.231,.243,oak)
  pitch(s,0,h,-d/2,w+.14,d+.18,r,cover,stone)
  parcel([[-w/2,-d],[w/2,-d],[w/2,.84],[-w/2,.84]].map(p=>s.survey(...p)),earth)
}

function marsh(g){
  // 291. Separate the long north byre from the short ranges turning
  // into its two ends. The subdivision on the west stops at a pump.
  barn('marsh-west',[-20743.2,62.31,-20730.6,61.68],5.63,3.53,2.23)
  bays('marsh-folds',[-20730.6,61.68,-20665.57,58.4],5.63,2.96,16,flags)
  barn('marsh-east',[-20665.57,58.4,-20661.14,77.48],5.69,3.19,2.13)
  barn('marsh-return',[-20729.93,81.14,-20730.83,62.03],4.61,2.98,1.87,tile)
  for(const [a,b,A,B] of [[-20713.57,60.84,-20712.28,80.33],[-20699.8,60.16,-20697.73,79.3],
    [-20683.33,59.36,-20682.16,78.52]])dryWall([[a,b],[A,B]],1.14)
  dryWall([[-20743.27,62.5],[-20742.59,81.69],[-20734.72,81.3]])
  dryWall([[-20729.76,81.09],[-20718.2,80.59]])
  dryWall([[-20714.72,80.41],[-20695.8,79.48]])
  dryWall([[-20692.1,79.27],[-20679.18,78.67]])
  dryWall([[-20675.83,78.59],[-20661.3,77.67]])
  well(-20669.72,85.13,.19)
  path([[-20651,82],[-20666.64,82.49],[-20688.43,86.52],[-20732,91]],3.23,earth)
  // The back wall of the barn steps towards the road in three stages.
  barn('marsh-loft',[-20660.53,88.29,-20656.57,107.17],6.46,3.75,2.91)
  barn('marsh-barn',[-20659.64,108.1,-20656.21,126.37],9.36,4.91,3.34)
  barn('marsh-byre',[-20656.18,126.39,-20653.32,141.64],7.16,3.13,2.24,tile)
  barn('marsh-stable',[-20742.66,99.15,-20704.95,97.32],3.45,2.75,1.47,tile)
  bays('marsh-cart',[-20704.87,97.32,-20676.84,95.16],2.55,2.79,7)
  barn('marsh-dairy',[-20695.57,121.9,-20700.45,97.28],4.16,3.2,1.91)
  barn('marsh-store',[-20677.05,100.56,-20674.7,112.97],5.99,2.54,2.19,tile)
  const home=house('marsh-house',[-20692.47,130.08,-20664.48,124.84],6.76,5.41,2.9,
    'wdswssds','wwswssws',flags,'lcr')
  house('marsh-kitchen',[-20675.54,116.22,-20688.39,118.65],3.48,4.11,1.4,'wdw','w-w',slate,'l')
  parcel([[-20693,130],[-20664,124],[-20660,157],[-20694,165],[-20726,151],[-20733,137]],lawn)
  path([[-20632,152],[-20651,149],[-20662,148],[-20677,144],home.survey(-8.74,.54)],1.53,gravel)
  path([[-20662,148],[-20666,138],home.survey(8.74,.54)],1.11,gravel)
  parcel([[-20669,91],[-20677,112],[-20695,121],[-20701,96],[-20670,88],[-20658,89],[-20654,119],[-20666,119]],earth)
  // F.B. 292. Two detached ranges west of the footpath, with a
  // notch in the low west return where the plot changes angle.
  barn('marsh-292',[-20729.9,217.76,-20728.4,194.83],4.02,2.85,1.86,tile)
  barn('marsh-292-south',[-20732.03,246.97,-20729.36,227.99],4.04,2.67,1.62,tile)
  bays('marsh-292-west',[-20775.27,218.42,-20733.71,222.46],3.63,2.64,10)
  path([[-20716.55,221],[-20732,223.17],[-20745,228]],2.57,earth)
  for(const [a,b,h] of [[-20742,169,5.8],[-20720,174,5.35],[-20700,182,5.91]])
    standard(g,a,b,h,'orchard')
  bays('orchard',[-20802.4,429.16,-20762.18,427.88],6.84,3.23,10,flags)
  barn('orchard-east',[-20767,432.9,-20765.96,445.21],4.12,2.34,1.47,tile)
}

function lower(g){
  // 557–559. The water shown beside the public path is outside the
  // folding yard. Leave the diagonal past the south-east corner open.
  barn('upper-byre',[-20839.95,810.77,-20841.3,794.76],5.99,3.41,2.07)
  barn('upper-barn',[-20841.5,836.55,-20842.87,811.23],3.61,2.68,1.41,tile)
  bays('upper-carts',[-20840.83,798.06,-20813.69,794.67],4.07,2.71,7)
  barn('upper-loft',[-20813.05,796.79,-20795.58,794.57],6.59,3.56,2.44)
  barn('upper-fold',[-20808.1,812.09,-20831.42,814.78],12.86,4.37,3.6)
  bays('upper-return',[-20807.69,815.28,-20786.74,818.25],4.11,2.49,5)
  house('upper-cottages',[-20796.83,835.89,-20785.24,835.19],8.71,4.91,3.11,'wddw','wwww',flags,'c')
  barn('upper-field',[-20779,757.25,-20759.53,765.19],3.69,2.47,1.39,tile)
  well(-20813.65,838.16,.06)
  path([[-20839,841],[-20836.73,828],[-20837,804],[-20821,803]],3.08,earth)
  parcel([[-20838,807],[-20840,798],[-20796,793],[-20794,813],[-20826,813]],earth)
  // Plot 552. The long approach turns twice to skirt the north
  // faces of the barns. Only the kitchen wing turns with the well.
  const home=house('lower-house',[-20845.81,975.24,-20826.96,968.66],8.57,5.52,3.18,
    'ssdsw','sssss',flags)
  house('lower-wing',[-20831.95,960.99,-20836.24,949.05],6.71,4.71,2.57,'wdw','w-w',tile,'r')
  well(-20831.27,951.3,-.28)
  path([[-20850,940],[-20845.9,944.71],[-20833.27,948],[-20825,955],
    [-20822,970],[-20834,978],home.survey(0,.35)],1.92,gravel)
  barn('lower-middle',[-20880.07,966.14,-20858.29,959.54],10.46,4.22,3.62,flags)
  barn('lower-grain',[-20856.48,959.07,-20845.96,955.34],11.53,4.76,3.61)
  barn('lower-stalls',[-20898.89,979.64,-20881.48,974.46],11.17,3.93,3.25,flags)
  bays('lower-shed',[-20884.21,983.84,-20864.69,977.56],4.08,2.71,5)
  path([[-20903,955],[-20883.11,965.21],[-20878.42,970.23],[-20870,971]],3.03,earth)
  dryWall([[-20889.54,1009.84],[-20842.78,994.71],[-20851.19,973.49]],1.13)
  for(const [a,b,h] of [[-20879,1014.5,5.44],[-20860,1008.27,5.41],[-20844,1004.33,5.06],
    [-20873,1026.5,5.34],[-20857,1020,5.72],[-20841,1016.61,4.98],
    [-20869,1039,4.81],[-20854,1031.1,5.43],[-20836,1027,5.59]])standard(g,a,b,h,'orchard')
  // Plot 543, Mill Barn. The short north projection stops short of
  // the lane. The low L opposite uses a different axis altogether.
  const mill=villageRange('mill-barn',[-20909.69,1319.55,-20926.34,1307.12],7.65,4.48,3.18,
    flags,record('mill-barn'))
  for(const [x,width] of [[-6.62,3.51],[8.23,2.43]]){
    const sill=gradedSill(mill,x,width)
    mill.front.door({id:'cart-'+x,x,width,sill,height:3.68-sill,kind:'boarded',paired:true,paint:oak})
    mill.box(x,3.83,.034,width+.51,.264,.25,oak)
    mill.box(x,sill-.139,.11,width+.25,.232,.461,dress)
  }
  const wing=store('mill-wing',[-20916.51,1300.89,-20923.01,1309.59],9.28,3.41,2.77,flags,
    {...record('mill-wing'),gableEnds:[-1]})
  const loft=wing.gables[-1]
  loft.door({id:'loft',x:0,width:1.49,sill:2.29,height:1.73,kind:'boarded',paired:true,paint:oak})
  loft.box(0,4.14,.048,1.91,.191,.227,oak)
  loft.box(0,2.2,.051,1.76,.182,.279,dress)
  for(const k of sides)loft.beam(0,6.19,.156,k*4.72,3.41,.156,.153,oak)
  bays('mill-open',[-20896.98,1303.32,-20877.52,1304.15],4.11,2.76,5)
  barn('mill-return',[-20881.78,1304.26,-20881.47,1318.28],4.84,2.83,1.76,tile)
  path([[-20909,1301],[-20902.49,1307.89],[-20894,1308.23]],2.47,earth)
}

function mile(){
  // BM 245.4, plot 519. The two long ranges face into different
  // yards. South of the narrow drive are two pairs on plot 518.
  barn('mile-west-byre',[-19924.73,1873.49,-19928.66,1858.86],5.56,3.16,2.46)
  bays('mile-carts',[-19928.66,1858.86,-19880.19,1845.39],5.82,2.91,12)
  barn('mile-loft',[-19902.61,1869.38,-19905.48,1858.18],6.74,3.58,2.39)
  barn('mile-cross',[-19926.73,1888.2,-19871.05,1874.95],4.25,3.29,1.69,tile)
  barn('mile-pen',[-19910.65,1878.21,-19890.01,1873.13],6.37,3.71,2.18)
  barn('mile-fold-west',[-19910.78,1902.61,-19915.32,1885.48],5.44,3.14,1.95,tile)
  barn('mile-fold-east',[-19878.08,1876.61,-19874.44,1892.17],6.86,3.24,2.38)
  for(const [a,b] of [[-19898.56,1941.36],[-19861.41,1930.76]]){
    const x=a< -19880?'west':'east'
    house('mile-'+x,[a-5.69,b+1.54,a+5.69,b-1.54],7.44,4.83,2.5,'wddw','wwww',slate,'c')
    barn('mile-'+x+'-stores',[a-7.07,b-11.28,a+.4,b-13.32],5.36,2.41,1.71,tile)
  }
  path([[-19933,1907],[-19904.29,1901.19],[-19886,1896.33],[-19868,1890.42]],3.5,earth)
  dryWall([[-19912,1958],[-19872.7,1948.72],[-19885.03,1909.62]],.94)
  well(-19880.8,1914.3,-.27)
}

function pumpingStation(){
  // 69a on the east of Ven Bridge, Witney RDC Water Works. The plan
  // shows a small square building and three marked wells. Machinery,
  // stack height, brick dressings and the tall lights are conjectural.
  const f=villageRange('ven',[-20170.46,798.94,-20166.92,804.83],6.45,4.31,2.13,slate,
    {...record('ven'),wall:material('brick','#94563f'),gableEnds:sides})
  f.front.door({id:'engine',x:0,width:2.6,height:3.08,paired:true,kind:'boarded',
    paint:'#364b3e',sill:gradedSill(f,0,2.6)})
  f.box(0,3.34,.022,3.12,.239,.194,dress)
  for(const k of sides){
    for(const e of [f.gables[k],f.back])light(e,'light-'+k,k*1.39,2.21,1.23,2.43,true,3)
    for(const j of sides)f.gables[k].beam(0,6.46,.153,j*3.37,4.31,.153,.17,oak)
  }
  f.box(3.85,3.45,-5.92,.92,7.87,.91,material('brick','#874d3a'))
  for(const h of [6.95,7.31])f.box(3.85,h,-5.92,1.14,.157,1.14,dress)
  f.obstacle(3.85,-5.92,.92,.91)
  for(const [a,b] of [[-20169.47,794.61],[-20159.56,795.39],[-20153.49,793.84]]){
    const q=run(a-.8,b,a+.8,b)
    q.cyl(0,.091,0,.75,.79,.66,stone,16)
    q.cyl(0,.458,0,.841,.842,.081,dress,16)
    q.cyl(0,.506,0,.657,.657,.062,iron,16)
    q.obstacle(0,0,1.59,1.59)
  }
  path([[-20187,794],[-20180,800],[-20176,803],f.survey(0,.16)],3.45,gravel)
  dryWall([[-20158,781],[-20140,794],[-20157,818],[-20166,807]],1)
}

export function build(g){
  marsh(g)
  lower(g)
  mile()
  pumpingStation()
}
