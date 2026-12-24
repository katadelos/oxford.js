import {cooperFronts} from './highCooper.js'
import {codd,coddEntry,casing,ledge,crest} from './highDressings.js'
import {magpieShops} from './highMagpie.js'
import {rhodes} from '../../colleges/rhodes.js'
import {blueBoar} from './blueBoar.js'
import {universityCollege} from '../../colleges/highSouthUniversity.js'
import {delegacy} from '../../university/ruskin.js'
import {examinationSchools} from '../../university/highSouthSchools.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {orielFronts} from './orielFronts.js'
import {streetHouse,residence,pedimented,slateRoof,sash} from '../../architecture/streetHouse.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {run,face,shell,wall,stack,opening,sash as rearSash,door,pediment,ash,trim,stone,shadow,iron,oak,cream,brick,gilt,sides,pi} from '../../architecture/range.js'

export const highSouthViews=[
  ['Blue Boar Street',418.1,393.64,77,1.7,6],
  ['Wheatsheaf Yard',437.46,383.44,349,1.7,8],
  ['The Bear Inn',487.62,364.1,271,1.7,8],
  ['University Gymnasium',472.31,373.1,42,1.7,15],
  ['Alfred Street stables',475.27,349.42,316,1.7,9],
  ['Bear Lane',517,358.95,263.2,1.7,10],
  ['Stable gate',402,393.85,173.5,1.7,6],
  ['Christ Church stables',403.04,410.96,63,1.7,8],
  ['Canons’ gardens',485,436.91,222,1.7,10],
  ['Blue Boar from above',463,421,0,198,-79],
  ['King Edward Street',547.67,275.37,232,1.7,17],
  ['High Street shops',559,266,105,1.68,13],
  ['High Street bookshop',567,264,142,1.72,16],
  ['High Street pavement',579.25,269.74,248,1.55,-4],
  ['High Street rooftops',592.06,293.87,325.85,17.25,1],
  ['Boffin’s Restaurant',556,266.9,168,1.7,12],
  ['Rhodes Building',600.4,250.04,143,1.78,21],
  ['Rhodes gables',606.31,246.33,167.37,11.75,0],
  ['Rhodes gateway',608.18,254.31,167.4,1.7,26],
  ['St Mary Hall',615.4,296.35,352,1.71,13],
  ['Third Quad',621.7,298.74,341,15.5,-22],
  ['Robertson oriels',625.28,287.8,261,1.75,12],
  ['Oxford Old Bank',634.14,247.44,126,1.7,14],
  ['University College',715.23,235.61,122,1.7,17],
  ['University College gateway',730,236,179,1.7,24],
  ['University College quad',731.28,278.39,355,1.7,13],
  ['University College hall and chapel',729.8,255.25,180,1.7,13],
  ['University College Radcliffe Quad',775.5,278,323,1.7,14],
  ['Logic Lane',789.42,253.8,185,1.68,8],
  ['Frank Cooper’s shop',842.28,247.88,214,1.7,14],
  ['Shops opposite Examination Schools',874,255,318,1.68,14],
  ['Examination Schools',841.5,244.6,131,1.68,20],
  ['Ruskin – Delegacy',884,252,143,1.7,18],
  ['Schools quadrangle',880,311,282,1.7,15],
  ['Eastgate',947.23,272.15,248,1.68,10],
  ['The High from above',803,177,186,95,-42]
]
export const highSouthRoads=[
  [[[423.36,311.72],[425.83,327.06],[432.14,351.69],[436.15,374.8],[438.12,388.56]],2.13,true],
  [[[402,394.52],[403.55,408.1],[406.14,412.96],[434.14,409.76]],2.87,true],
  [[[790,238.22],[790.29,247.88],[789.25,261],[787.86,277.6],[786.28,295.8],[784.41,317.3],[784.68,330.4],[785.17,343.96],[783.35,352.14],[783.52,354.83],[784.35,361.7],[784.62,372.04]],3.18,true],
  [[[910.8,263.3],[911.41,272.39],[907.86,284.12],[901.67,303.8],[895.34,325.77],[890.12,341.56],[886.98,355.9]],6.55,true]
]
const sage='#b5b79d',chalk='#e5dcc7'
const stucco=material('render','#d9d0bd'),warm=material('render','#c9b399')
const green='#203c35',claret='#592b27',blue='#273640'

function balcony(f,w,y){
  f.box(0,y,.334,w+.16,.157,.857,shadow)
  f.box(0,y+.86,.728,w,.071,.081,iron)
  f.box(0,y+.178,.728,w,.062,.071,iron)
  const n=Math.round(w/.214)
  // Retain the principal uprights when compact tiles omit the pickets.
  const standard={ornament:iron}
  for(let i=0;i<=n;i++)f.box(w*(i/n-.5),y+.437,.729,.04,.903,.04,i%4&&i<n?iron:standard)
}
// Dates refer to the recorded occupiers and building phases on this side
// of the High. The OS gives the plot divisions, not the window spacing.
const inferred='25-inch OS depths, storey heights, bay subdivisions, rear openings, lettering, paint and display stock'
const render=c=>material('render',c),ashlar=c=>material('ashlar',c)
const wide={kind:'fixed',lights:3,rows:2,width:2.58,trim:material('paint',cream)}
const bow={kind:'bay',width:2.993,frontWidth:2.993*.62,projection:.618,lights:1,columns:3,returnColumns:2,rows:4}
const pitch={...slateRoof,parapet:false,chimney:brick}

function premises({id,source,...site}){
  const number=id.slice('high-street/'.length)
  return streetHouse({...site,id,source:'Oxford History, '+number+' High Street. '+source,inferred})
}

export function westShops(){
  orielFronts()
  rhodes()
  magpieShops(premises)
}

export function cooper(){
  premises({
    id:'high-street/88-89',period:1901,source:'University Hall before the 1902 Durham Building. 1901 census.',
    from:[805.4,250.97],to:[792.25,248.4],depth:11.621,eaves:9.338,
    wall:warm,roof:{...pitch,rise:3.126,stacks:sides},bays:5,storeys:[sash,sash],
    rooms:{bays:5,entrance:2}
  })
  cooperFronts(premises)
}

// 1897 keeps the old hotel, Jenkin’s two shops and the still divided
// Gate House together. Most of the terrace is domestic above the shop.
export function eastShops(){
  const period=1897
  const {model,front:hotel}=premises({
    id:'high-street/73',period,source:'Eastgate Hotel before E. P. Warren’s 1899 rebuild. King Street rooms and roof inferred.',
    from:[924.9,274.69],to:[915.7,272.58],depth:17.381,eaves:9.786,
    wall:warm,roof:{...pitch,rise:3.362,stacks:sides},
    bays:3,storeys:[sash,sash],rooms:{bays:3,entrance:1}
  })
  hotel.sign('EASTGATE   HOTEL',0,3.496,.356,8.636,.542,claret,gilt)
  const end=model.elevation('king-street',face(hotel,hotel.w/2,-8.676,pi/2),{width:17.381,base:-1.42})
  for(const [j,y] of [1.947,5.26,8.228].entries())for(let i=-2;i<=2;i++)
    end.opening({...sash,id:'floor-'+j+'-bay-'+(i+3),x:i*3.298,y,width:1.224,height:1.965})
  const pair={period,depth:12.194,eaves:12.447,wall:render(sage),roof:{...slateRoof,rise:2.412},
    bays:1,storeys:[wide,wide,wide]}
  premises({...pair,id:'high-street/72',source:'Brooks, confectioners 1893–1902.',
    from:[930.3,275.81],to:[924.9,274.69],shop:{name:'BROOKS',tint:claret,trade:'bread',entry:-1}})
  premises({...pair,id:'high-street/71',source:'Henry George Varney, chemist and druggist.',
    from:[936.2,277.1],to:[930.3,275.81],shop:{name:'H. G. VARNEY',tint:blue,trade:'drugs',entry:-1}})
  premises({
    id:'high-street/69-70',period,source:'Charles Laker, grocer and wine merchant at 69 until 1899. Division of 70 uncertain.',
    from:[949.66,281.3],to:[936.2,277.1],depth:9.486,eaves:9.497,
    wall:render('#b7bda8'),roof:{...slateRoof,rise:2.785,stacks:sides},
    bays:6,storeys:[sash,sash],shop:{name:'CHARLES  LAKER',tint:green,trade:'beer'}
  })
  const jenkinBay={...bow,width:2.65,frontWidth:1.61,columns:2,returnColumns:1,rows:2,trim:oak,surround:oak}
  const {front:jenkin}=premises({
    id:'high-street/68',period,source:'James Jenkin, grocer at 67–68 until 1898. Undated J. Jenkin advert shows two canted bays and a flat attic sash.',
    from:[955.53,283.87],to:[949.66,281.3],depth:14.419,eaves:12.072,
    wall:render(chalk),roof:{...slateRoof,rise:2.313},bays:1,
    storeys:[{...jenkinBay,tiers:[{},{}]},{...sash,width:1.76,lights:2,rows:2}],
    shop:{name:'JENKIN',font:'roman',number:'68',tint:oak,style:'oak',trade:'jars',entry:'both',lights:2}
  })
  for(const y of [3.516,6.296,9.141,11.993])jenkin.box(0,y,.128,jenkin.w,.225,.312,oak)
  for(const k of sides)jenkin.box(k*2.532,7.864,.126,.227,8.537,.332,oak)
  const {front:red}=premises({
    id:'high-street/66-67',period,source:'Bennett’s lodgings at 66, Jenkin’s shop at 67, 1891 and 1901 censuses.',
    from:[966.47,288.39],to:[955.53,283.87],depth:11.93,eaves:9.152,
    wall:material('brick','#9e5446'),roof:{...pitch,rise:3.039,stacks:sides,dormers:'per-bay'},
    bays:2,storeys:[sash,sash]
  })
  red.shop({id:'shop-67',x:red.w/4,width:red.w/2,name:'JENKIN',font:'roman',number:'67',tint:oak,trade:'beer',style:'oak',entry:1})
  residence(red,{x:-red.w/4,width:red.w/2,bays:2,entrance:0})
  premises({
    id:'high-street/65',period,source:'Joseph Shillingford’s university lodgings, 1893–1904.',
    from:[971.49,290.28],to:[966.47,288.39],depth:12.789,eaves:12.98,
    wall:stucco,roof:{...slateRoof,rise:2.331},bays:1,storeys:[wide,wide,wide],
    rooms:{bays:2,entrance:0}
  })
  premises({
    id:'high-street/64',period,source:'Dr Henry Matthews Tuckwell’s home, 1891 and 1901 censuses.',
    from:[980.71,294.45],to:[971.49,290.28],depth:11.477,eaves:10.877,
    wall:ashlar(ash),roof:{...slateRoof,rise:2.802,stacks:sides},bays:3,storeys:[pedimented,sash],
    pilasters:true,rooms:{bays:3,entrance:2}
  })
  const {front:ochre}=premises({
    id:'high-street/63',period,source:'Richard Horsley, singing teacher and university lodgings, 1875–1905.',
    from:[985.33,296.9],to:[980.71,294.45],depth:14.583,eaves:13.374,
    wall:render('#c7955f'),roof:{...slateRoof,rise:2.152},bays:2,storeys:[sash,sash,sash],
    rooms:{bays:2,entrance:0}
  })
  balcony(ochre,ochre.w,3.591)
  const {front:white}=premises({
    id:'high-street/62',period,source:'Frederick William Hill’s dental practice, 1892–1905.',
    from:[993.22,299.88],to:[985.33,296.9],depth:11.112,eaves:12.917,
    wall:render(chalk),roof:{...slateRoof,rise:2.012,stacks:sides},bays:3,storeys:[sash,sash,sash],
    rooms:{bays:3,entrance:1}
  })
  balcony(white,white.w,3.622)
  const gateSource='Magdalen Gate House, numbered 60 and 61 until reunited in 1898.'
  premises({
    id:'high-street/61',period,source:gateSource,from:[1000.31,302.47],to:[993.22,299.88],depth:10.161,eaves:11.61,
    wall:ashlar(stone),roof:{...slateRoof,rise:2.476},bays:2,storeys:[pedimented,sash],
    pilasters:true,rooms:{bays:2,entrance:0}
  })
  const {front:garden}=streetRange({
    id:'high-street/60-61/rose-lane',period,source:'Oxford History, 61 High Street. '+gateSource,inferred,
    from:[986.079,328.457],to:[1000.31,302.47],depth:6.566,eaves:11.639,
    wall:ashlar(ash),roof:{kind:'pitched',cover:slateRoof.cover,rise:2.214},bays:7,storeys:[1.996,6.341,9.996]
  })
  for(let i=-3;i<=3;i++){
    const x=i*3.912
    for(const [j,y] of [1.996,6.341,9.996].entries()){
      if(!j&&Math.abs(i)===1){
        garden.door({id:i<0?'north-door':'south-door',x,width:1.559,height:2.584,sill:.1,
          kind:'panelled',paired:true,fanlight:'square',fanHeight:.54})
      }else garden.opening({...sash,id:'floor-'+j+'-bay-'+(i+4),x,y,width:1.587,height:y>8?1.82:2.492})
    }
  }
  for(const y of [.521,4.152,8.6,11.451])garden.course({y,z:.126,height:.239,depth:.563,material:trim})
  pediment(garden,0,11.677,13.618,2.321)
  garden.cyl(0,12.67,.235,.424,.424,.119,shadow,20,0,pi/2)
}
export function highSouth(s){
  kingEdward()
  westShops()
  universityCollege(s)
  cooper()
  examinationSchools(s)
  delegacy()
  eastShops()
  backPlots(s)
}

// Secondary street elevations and service wings follow the parcel divisions
// and the breaks in the 25-inch hatching. Their fenestration is approximate.
function backPlots(g){
  function row(a,b,A,B,d,h,r,c,n,entry=1){
    const f=run(a,b,A,B),rear=shell(f,d,h,r,c)
    const levels=h>9?3:2
    for(let j=0;j<levels;j++){
      const y=(j+.587)*h/levels
      for(let i=0;i<n;i++){
        const x=((i+.5)/n-.5)*f.w
        if(!j&&i===entry)door(f,x,1.113,2.32)
        else rearSash(f,x,y,Math.min(1.279,f.w/n*.546),Math.min(1.932,h/levels*.648),2)
        if(j)opening(rear,-x,y,1.014,1.398,2,0)
      }
    }
    stack(f,f.w*.5-.681,h+r-.334,-d/2,2,c===brick?brick:shadow)
    return f
  }
  blueBoar(g,row)
  // West side. The footpath behind the grocer runs through to Bear Lane.
  for(const [p,q,h,n] of [
    [[550.391,349.612],[547.815,338.589],10.992,4],
    [[547.815,338.589],[546.42,333.897],11.435,2],
    [[546.42,333.897],[545.197,327.803],11.435,2],
    [[545.197,327.803],[543.862,322.286],11.435,2],
    [[543.862,322.286],[542.626,316.778],11.435,2],
    [[542.626,316.778],[541.163,310.341],11.435,2],
    [[541.163,310.341],[539.938,304.397],11.435,2]
  ]){
    const f=row(...p,...q,10.392,h,2.693,'#ac9471',n)
    for(const y of [3.731,7.418,11.157])f.box(0,y,.147,f.w,.194,.488,trim)
    for(let i=0;i<n;i++)pediment(f,f.w*((i+.5)/n-.5),7.152,1.544,.336)
  }
  row(518.68,305.506,521.58,336.16,7.426,7.157,2.412,stone,8)
  row(527.115,325.742,524.637,305.148,6.249,6.683,2.398,brick,6)
  row(529.012,336.121,527.115,325.742,7.397,6.124,2.197,ash,3)
  row(521.73,354.342,532.841,352.738,7.178,7.777,2.551,brick,4)
  row(532.841,352.738,537.684,352.113,11.424,6.757,2.741,ash,2)
  wall(510.271,336.762,513.663,355.671,2.212)
  wall(513.663,355.671,521.73,354.342,2.212)
  // East side of King Edward Street, opposite the earlier Bear Lane plots.
  for(const [p,q,d,h,c,n] of [
    [[553.56,299.52],[555.21,307.79],11.186,10.907,stone,3],
    [[555.21,307.79],[556.81,316.37],10.923,10.907,stone,3],
    [[556.81,316.37],[558.49,324.18],10.152,10.847,stone,3],
    [[558.49,324.18],[559.87,330.59],9.773,10.872,ash,2],
    [[559.87,330.59],[561.17,338.71],9.786,10.822,ash,3],
    [[561.17,338.71],[565.95,348.11],8.863,10.783,stone,3]
  ]){
    const f=row(...p,...q,d,h,2.239,c,n)
    for(const y of [3.672,7.26,10.51])f.box(0,y,.104,f.w,.188,.46,trim)
    for(let i=0;i<n;i++)pediment(f,f.w*((i+.5)/n-.5),6.972,1.583,.252)
  }
  // West side of Oriel Street and its long rear workrooms.
  for(const p of [
    [591.02,292.59,589.976,284.33,9.346,8.75,2.474,brick,3],
    [592.56,303.34,591.02,292.59,9.838,8.487,2.231,warm,4],
    [593.36,313.93,592.56,303.34,8.561,8.838,2.481,ash,4],
    [592.96,324.83,593.36,313.93,7.48,8.26,2.584,stucco,4],
    [591.53,337.76,592.96,324.83,8.82,8.144,2.628,brick,4],
    [588.96,351.45,591.53,337.76,10.648,9.026,2.83,warm,4],
    [572.31,301.16,572.47,331.76,9.441,6.463,2.46,brick,9],
    [570.88,339.413,583.69,338.974,5.177,6.35,2.255,stone,4],
    [582.443,298.01,569.68,299.106,5.39,6.515,2.316,stone,4],
    // Magpie Lane on both sides of the old garden.
    [632.166,267.44,635.693,286.283,5.518,7.92,2.317,brick,6],
    [639.644,299.115,641.582,307.294,8.426,7.22,2.42,warm,3],
    [641.582,307.294,646.851,329.624,6.136,7.589,2.46,stone,7],
    [639.985,269.726,643.471,286.034,5.753,6.988,2.313,warm,5],
    [641.58,286.034,643.556,299.989,5.27,5.683,2.294,stone,4],
    [659.152,265.936,661.33,277.137,7.287,7.79,2.788,stone,4],
    [662.868,277.16,664.036,287.55,5.642,7.231,2.315,ash,3],
    [667.196,281.38,670.277,286.37,5.766,5.094,1.927,brick,2],
    // Logic Lane, before the raised crossing and the Durham Buildings.
    [796.65,263.217,794.908,282.584,6.679,8.462,2.618,stone,6],
    [794.908,282.584,792.464,300.159,8.11,8.331,2.902,ash,6],
    [792.996,302.199,792.313,315.756,5.627,7.221,2.516,warm,4],
    [786.72,315.494,786.641,324.728,11.326,6.756,2.291,brick,3],
    [803.357,300.277,802.153,327.848,12.247,8.114,2.981,stone,8],
    [807.196,275.022,805.312,293.67,5.557,6.134,2.104,warm,6],
    [814.998,264.661,811.076,293.976,5.578,8.249,2.879,stone,8],
    [821.699,278.793,817.924,296.202,7.012,6.092,2.78,brick,5],
    // Former King Street beside the Schools, returning onto Merton.
    [911.174,289.742,906.689,304.851,9.613,9.562,2.863,stone,5],
    [906.689,304.851,904.758,311.695,10.77,8.324,2.591,stucco,2],
    [904.758,311.695,902.261,320.989,10.675,8.336,2.693,brick,3],
    [902.261,320.989,899.297,330.51,11.834,8.874,2.734,warm,3],
    [899.297,330.51,896.578,340.873,11.256,8.368,2.592,stone,3],
    [896.578,340.873,893.194,350.791,11.567,8.874,2.68,warm,3],
    [916.837,301.647,933.985,306.669,8.397,6.748,2.454,brick,5],
    [945.381,289.832,939.886,304.969,3.985,5.132,2.19,stone,4],
    [953.376,293.749,946.013,311.511,3.418,6.834,2.341,brick,4],
    [972.986,302.271,967.581,312.39,5.791,5.746,2.315,stone,3]
  ])row(...p)
  for(const edge of [
    [565.741,348.26,588.955,355.785],[588.955,355.785,589.114,350.46],
    [599.97,306.869,600.234,317.461],[635.65,284.726,639.71,299.493],
    [642.16,285.563,636.117,286.356],[641.774,298.391,638.794,298.526],
    [671.019,283.52,677.341,284.848],[652.975,275.541,659.906,274.19],
    [790.132,259.692,797.352,262.794],[790.132,259.692,787.184,293.913],
    [787.184,293.913,786.754,315.623],[787.184,293.913,793.349,294.44],
    [786.749,325.012,787.302,334.639],[787.302,334.639,789.221,334.573],
    [780.879,327.103,782.133,340.338],[782.133,340.338,782.291,365.174],
    [884.368,351.894,887.513,334.581],[892.976,350.554,902.772,353.623],
    [902.772,353.623,899.974,362.1],[953.326,343.315,978.026,350.371],
    [971.137,317.941,998.462,330.243],[984.757,327.715,975.763,344.467],
    [916.971,306.219,932.01,309.954],[914.991,313.385,929.664,317.231],
    [913.772,323.494,928.643,327.297],[910.267,331.197,978.026,350.371],
    [936.759,303.287,929.041,336.043],[945.233,304.774,938.838,319.248],
    [951.832,313.51,939.875,339.066],[964.931,302.621,949.664,342.422],
    [970.423,308.537,955.857,344.382],[976.714,311.022,961.814,345.756]
  ])wall(...edge,2.25)
  for(const [a,b,h] of [[618.1,283.84,5.46],[651,295,9],[659,310,8],[669,302,10],[671,317,7],
    [709,313,7],[799,290,6],[918,324,6],[926,317,7],[936,311,5],[944,327,8],[970,337,8],[986,330,7],[998,313,9]])
    tree(g,...world(a,b),h)
}

// Codd’s 1873 Oriel improvements. The 67-foot depth of Way’s comes
// from Jackson’s Oxford Journal, 11 October 1873, via Oxford History.
// 111 and 112 disappeared when the new street opened.
export function kingEdward(){
  const period=1899
  // Bellamy, POX0103632, 1900. The three upper windows of 113–114
  // predate the six of the 1932–34 rebuilding. The middle opening is
  // over the party line, set here on Buckingham's side of the bend.
  const evidence=' Bellamy 1900, POX0103632. Sash counts, parapets, doors and cresting.'
  const floors=[{kind:'projection'},{kind:'projection'}]
  const {front:rowell}=premises({
    id:'high-street/115',period,source:'R. S. Rowell, watchmaker and jeweller from 1893.'+evidence,
    from:[511.307,287.795],to:[505.69,288.959],depth:13.515,eaves:10.512,
    wall:render('#cfa68f'),roof:{...slateRoof,rise:2.764},bays:3,storeys:floors,
    cornice:true,dentils:true,shop:{name:'R. S. ROWELL',tint:green,trade:'clock',style:'oak',entry:-1}
  })
  for(const [j,y] of [5.475,8.875].entries())for(let i=0;i<3;i++){
    const x=(i-1)*rowell.w*.326,h=j?1.863:2.732
    for(const k of sides)rowell.opening({...sash,id:'floor-'+(j+1)+'-bay-'+(i+1)+(k<0?'-left':'-right'),
      x:x+k*.388,y,width:.706,height:h,lights:2,rows:j?4:6})
    casing(rowell,x,y,1.482,h,{hood:!j,colour:'#decab1'})
  }
  const {front:buckingham}=premises({
    id:'high-street/114',period,source:'Eli Buckingham, umbrella maker 1882–1907.'+evidence,
    from:[517.91,286.343],to:[511.307,287.795],depth:17.211,eaves:10.412,
    wall:stucco,roof:{...slateRoof,rise:2.854,chimney:stone},bays:2,storeys:floors,
    shop:{name:'BUCKINGHAM',tint:blue,trade:'umbrellas',style:'iron',lights:2}
  })
  const {front:evens}=premises({
    id:'high-street/113',period,source:'George Samuel Evens, tailor and robe maker, before 1901.'+evidence,
    from:[523.03,285.373],to:[517.91,286.343],depth:19.113,eaves:10.412,
    wall:stucco,roof:{...slateRoof,rise:3.331},bays:2,storeys:floors,
    shop:{name:'G. S. EVENS',tint:claret,trade:'tailor',entry:1,style:'oak'}
  })
  for(const f of [evens,buckingham]){
    const upper=f===evens?[-1.031]:[-2.391,1.437]
    ledge(f,0,10.164,f.w,'#817462')
    crest(f,f.w-.21)
    for(const [j,axes] of [[-f.w*.228,f.w*.228],upper].entries())for(const [i,x] of axes.entries()){
      const y=j?8.278:5.293,height=j?1.944:2.281
      f.opening({...sash,id:'floor-'+(j+1)+'-bay-'+(i+1),x,y,width:1.193,height,trim:'#5b4a3c'})
      if(!j)ledge(f,x,y+height/2+.042,1.564,'#766753')
    }
  }

  const buff=material('brick','#a58b65')
  const design={period,wall:buff,inferred,storeys:[5.476,8.871,11.821],
    source:'Oxford History 109–112, Codd’s rebuilding, Jackson’s Oxford Journal 11 October 1873. Street View July 2026, buff brick, quoining and sash groups.'}
  const roof={kind:'pitched',cover:slateRoof.cover,rise:1.862,parapet:true}
  const {front:ways}=streetRange({...design,id:'high-street/110',eaves:13.649,roof,bays:2,
    from:[529.626,284.02],to:[523.03,285.373],depth:20.422})
  const {front:ironmonger}=streetRange({...design,id:'high-street/109',eaves:13.649,roof,bays:2,
    from:[534.327,283.084],to:[529.626,284.02],depth:20.369})

  // Both thin returns occupy the surveyed blocks at their own bearings.
  // Keep their front skin separate from the deeper shop behind the corner.
  function turn({id,from,to,centre,depth,base,bays}){
    const s=run(...from,...to),plane=face(s,0,centre+depth/2),width=s.w,eaves=13.6895
    const b=building(plane,{...design,id,from,to,depth,width,eaves,bays,
      roof:{kind:'parapet'},base})
    const f=b.elevation('front',plane,{skin:true})
    f.box(0,(eaves+base)/2,-(depth+facingDepth)/2,width,eaves-base,depth-facingDepth,buff)
    s.block(0,centre,width,depth)
    return f
  }
  const corner=turn({id:'high-street/109/corner',from:[536.68,285.03],to:[534.327,283.084],centre:-.598,depth:1.297,base:-1.1215,bays:1})
  const street=turn({id:'high-street/109/king-edward-street',from:[539.911,302.862],to:[536.68,285.03],centre:-1.645,depth:3.394,base:-.9935,bays:6})
  codd(ways,{bays:2,wide:1,ends:[1],parapet:buff})
  codd(ironmonger,{bays:2,wide:2,ends:sides,parapet:buff})
  codd(corner,{bays:1,ends:sides,parapet:buff})
  codd(street,{bays:6,ends:sides,parapet:buff})
  stack(ironmonger,1.893,15.04,-8.534,4,buff)
  stack(ways,2.563,15.57,-10.744,4,buff)
  ways.shop({name:'WAY  &  SONS',tint:green,trade:'jars'})
  ironmonger.shop({name:'GOUNDREY',tint:blue,trade:'iron',entry:-1})
  coddEntry(corner,blue,'GOUNDREY')
  for(const k of sides){
    street.shop({id:k>0?'ironmonger':'goundrey',x:k*street.w/4,width:street.w/2,
      name:k>0?'IRONMONGER':'GOUNDREY',tint:blue,trade:'iron',entry:k})
  }
}
