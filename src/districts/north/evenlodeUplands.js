import {run,face,pitch,pi,door,opening,stack,oak,cream,brick,sides} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {range,house,barn,dormer,stoneSlate,rubble,lime} from './wolvercotHouses.js'
import {estatePlanting} from './blenheimWoods.js'
import {evenlodeUplandsRoads,uplandPoint} from '../../survey/evenlodeUplands.js'
import {evenlodeNorthRoads} from '../../survey/evenlodeUplandsNorth.js'
import {northLeighRoads} from '../../survey/northLeigh.js'
import {leighFieldRoads} from '../../survey/leighFields.js'
import {uplandSpans,spanHeight} from '../../survey/evenlodeUplandsWater.js'

const plot=points=>points.map(uplandPoint)

// OS SP3815 Ashford Bridge, SP3916 Stonesfield Ford F.B. The plate
// distinguishes the footbridge and the road span. Materials, rail
// sections, pile positions and parapet heights are interpretations.
export function uplandBridges(){
  for(const p of uplandSpans){
    const {a,b,A,B,w,length}=p
    const f=site(0,0,a,b,Math.atan2(B-b,A-a)),cart=w>3
    const y=x=>spanHeight(p,x)-f.height
    if(!cart){
      const n=Math.ceil(length/.245)
      for(let i=0;i<n;i++){
        const x=(i+.5)*length/n
        f.box(x,y(x)-.069,0,length/n-.006,.138,w,'#958166')
      }
    }
    for(const [l,r] of [[0,9],[9,length-9],[length-9,length]]){
      const rise=y(r)-y(l),angle=Math.atan2(rise,r-l)
      if(cart)f.box((l+r)/2,(y(l)+y(r))/2-.165,0,Math.hypot(r-l,rise)+.024,.33,w,'#b09f81',0,angle)
      for(const k of sides){
        const z=k*(w/2-.09)
        f.beam(l,y(l)-.28,z*.76,r,y(r)-.28,z*.76,cart?.44:.24,oak)
        if(cart){
          const count=Math.ceil((r-l)/1.25)
          for(let j=0;j<count;j++){
            const x=l+(j+.5)*(r-l)/count
            f.box(x,y(x)+.23,z,(r-l)/count+.003,1.23,.38,rubble)
            f.box(x,y(x)+.89,z,(r-l)/count+.007,.14,.454,'#b5ab91')
          }
        }else{
          for(const h of [.52,1.02])f.beam(l,y(l)+h,z,r,y(r)+h,z,.092,oak)
          for(let i=0;i<Math.ceil((r-l)/2);i++){
            const x=l+i*(r-l)/Math.ceil((r-l)/2)
            f.box(x,y(x)+.43,z,.123,1.27,.123,oak)
          }
        }
        f.obstacle((l+r)/2,z,r-l,cart?.39:.12)
      }
    }
    for(const k of sides){
      const z=k*(w/2-.09)
      if(!cart)f.box(length,y(length)+.43,z,.123,1.27,.123,oak)
      for(const x of [10,length/2-4,length/2+4,length-10]){
        f.box(x,y(x)-1.93,z*.76,.31,3.49,.31,oak)
        for(const hand of sides)f.beam(x,y(x)-1.67,z*.76,x+hand*1.31,y(x)-.37,z*.76,.138,oak)
      }
    }
  }
}

// Holly Court, OS SP38586 14770. NHLE 1199181: three units,
// cross passage, gabled timber porch and the older pair of wood
// mullions right of the door. Bay spacings and surviving render
// extent in 1909 inferred. The far wing turns into the yard.
export function hollyCourt(){
  const f=range(-12432,-8264,-12409,-8273,7.5,5.04,3.68,lime,stoneSlate)
  door(f,-2.65,1.14,2.13,'#455449')
  for(const k of sides){
    const x=-2.65+k*.94
    f.box(x,1.12,.99,.156,2.49,.156,oak)
    f.beam(x,1.79,.99,x,2.35,.36,.093,oak)
    f.beam(x,1.92,.99,-2.65+k*.51,2.34,.99,.092,oak)
    f.box(x,2.38,.55,.184,.158,1.31,oak)
  }
  pitch(face(f,-2.65,.59,pi/2),0,2.45,0,1.39,2.22,.92,stoneSlate,lime)
  for(const [x,y,n] of [[-8.15,1.4,4],[2.32,1.35,3],[8.03,1.35,3],
    [-8.15,3.94,3],[1.56,3.94,4],[8.03,3.94,3]]){
    const old=x>0&&y<2,w=n*.49,h=1.23
    opening(f,x,y,w,h,n,2,old?oak:cream)
    f.box(x,y+.705,.047,w+.44,.176,.23,oak)
    if(old)for(let i=1;i<n;i++){
      const u=x+w*(i/n-.5)
      f.box(u,y,.06,.091,h,.114,oak)
      for(const k of sides)f.box(u+k*.041,y,.105,.028,h,.036,'#8a7151',0,k*.57)
    }
  }
  for(const x of [-9.73,-1.24,10.94]){
    f.box(x,8.5,-3.75,1.28,1.83,.73,rubble)
    stack(f,x,9.34,-3.75,3,brick)
  }
  for(const x of [-6.6,2.9])dormer(f.back,x,5.03,stoneSlate)
  house(-12429,-8273,-12434,-8285,5.5,1,4.63)
  // Stable court south of the farmhouse (NHLE 1052979). OS plot
  // 253. Stall divisions, doors and roof slopes provisional.
  barn(-12428,-8217,-12423,-8200,6.5,3.5,stoneSlate)
  barn(-12423,-8200,-12419,-8190,6.1,3.3,stoneSlate)
  barn(-12402,-8206,-12414,-8203,5,3.1,stoneSlate)
  barn(-12378,-8207,-12386,-8237,6.5,3.52,stoneSlate)
  barn(-12417,-8132,-12408,-8135,5,2.87)
  parcel([[-12428,-8220],[-12394,-8231],[-12384,-8204],[-12418,-8193]],gravel)
  path([[-12391,-8291],[-12397,-8286],[-12400,-8267],[-12418,-8260]],2.22)
}

// The 25-inch plan shows just the exposed angle of the villa, not
// the full courtyard recovered in 1910–11 (English Heritage, History
// of North Leigh Roman Villa). Low courses and interruptions estimated.
function villa(){
  const f=run(-11348,-8905,-11321,-8973)
  function course(x,z,w,d,h){
    f.box(x,h/2-.65,z,w,h+1.3,d,'#b5a98d')
    f.obstacle(x,z,w,d)
    f.box(x,h+.05,z,w+.024,.1,d+.02,rubble)
  }
  for(const z of [0,8.6,13])course(0,z,f.w,.71,.56)
  for(const x of [-36,-26,-16,-5,6,14,24,36])course(x,4.3,.69,8.6,.43)
  for(const x of [-44,-36])course(x,39,.78,49,.48)
  for(const z of [17,23,63])course(-40,z,8,.64,.51)
  course(-30,63,12,.68,.39)
}

function holdings(){
  // Disused Ashford Mill and neighbouring fold. OS plots 173, 184,
  // 305. Roof heights and domestic use of the roadside range inferred.
  house(-12527,-9162,-12512,-9173,6.2,2)
  barn(-12531,-9150,-12516,-9162,6.1,3.7,stoneSlate)
  barn(-12516,-9162,-12501,-9144,5,3.38)
  barn(-12501,-9144,-12517,-9131,5,3.1)
  barn(-12555,-9135,-12561,-9143,5)
  // Lower Riding Farm, 342, and the line of cottages where the
  // East End lane narrows between quarries. Keep their yard gaps.
  house(-11349,-9408,-11332,-9386,6.3,2)
  barn(-11306,-9390,-11326,-9373,5.7,3.44,stoneSlate)
  barn(-11327,-9405,-11342,-9423,5.1)
  barn(-11349,-9355,-11337,-9339,5)
  house(-11544,-8560,-11532,-8576,5.8,2)
  barn(-11533,-8545,-11522,-8558,5)
  house(-11426,-8466,-11415,-8476,6.3,2)
  house(-11443,-8426,-11421,-8441,6.5,3)
  barn(-11472,-8418,-11455,-8429,4.8)
  house(-11383,-8354,-11356,-8337,5.45,3)
  barn(-11338,-8366,-11351,-8355,5)
  path([[-11389,-8443],[-11424,-8432],[-11467,-8406]],2.39)
  villa()
}

// OS 25-inch SP3715–3915. Keep the sinuous woodland edge above
// Whitehill, the old quarry clearings and the open fields west of
// the farm. Spacing and species are estimates from the tree symbols.
function closes(g){
  const p=estatePlanting(g,[evenlodeUplandsRoads,evenlodeNorthRoads,northLeighRoads,leighFieldRoads])
  for(const edge of [
    [[0,180],[40,169],[107,116]],[[0,369],[125,338],[291,293]],
    [[122,667],[145,634],[111,518],[188,491]],[[198,513],[310,492],[337,486]],
    [[42,675],[6,579],[144,531]],[[139,816],[233,981],[272,1023],[407,1294]],
    [[0,686],[33,672],[50,694],[73,804],[137,828]],
    [[362,556],[354,598],[348,693],[322,759],[325,815],[392,868],[463,906],[550,845],[587,833]],
    [[45,1151],[248,976],[384,880],[475,956],[598,1156],[560,1257],[423,1283],[395,1261],[133,1354]],
    [[561,1257],[713,1268],[814,1297]],[[559,1266],[521,1448],[465,1550]],
    [[197,1378],[376,1345],[422,1321]],[[520,1440],[573,1443],[581,1394]],
    [[525,310],[539,489],[653,514],[685,528],[679,653],[700,714],[556,783]],
    [[402,277],[467,268],[559,231],[693,167],[705,216],[552,270],[520,305]],
    [[450,470],[451,403],[523,394]],[[894,68],[948,154],[1059,208]],
    [[887,540],[921,438],[937,442],[1084,155],[1206,230],[1311,251],[1358,225],[1458,202]],
    [[845,547],[981,774],[1212,736],[1366,815]],[[710,1016],[981,774],[1025,845],[1035,940],[1211,1112]],
    [[858,1165],[945,991],[990,1007],[1035,940]],
    [[570,1230],[813,1244],[834,1167]],[[947,1330],[1137,1289],[1254,978]],
    [[1243,1015],[1551,893]],[[1274,1384],[1464,1178],[1540,1347]],
    [[1744,1472],[1853,1318],[1956,1235],[1930,1163],[1930,980],[1968,870],[1689,870]],
    [[1930,1065],[2086,1174],[2193,985],[2324,1067],[2418,904]],
    [[1955,1235],[2110,1337],[2207,1274],[2145,1375],[2254,1442],[2422,1246],[2409,1185]],
    [[1897,1600],[2018,1476],[2145,1375]],[[1974,865],[2123,694]],
    [[2045,896],[2193,985],[2252,790]],[[2324,1067],[2471,1158]],
    [[2348,848],[2442,722],[2566,775]],[[2530,540],[2660,527],[2638,608],[2672,776]],
    [[2549,920],[2627,926],[2635,849],[2611,844],[2633,773],[2705,781]],
    [[2705,781],[2739,749],[2772,723],[2828,652],[2859,502]],
    [[2650,143],[2705,122],[2798,174],[2878,266]],
    [[1725,26],[1890,59],[2102,68],[2106,176],[2068,312],[2018,467],[1945,494]],
    [[2226,286],[2360,321],[2481,348]],[[2305,333],[2342,568],[2398,761]],
    [[1628,346],[1651,239],[1630,172]],[[1647,61],[1743,124],[1920,190],[2139,264]],
    [[1238,239],[1228,304],[1206,421]],[[1793,467],[1860,391],[1924,267]],
    [[1928,1592],[2070,1691],[2287,1605],[2326,1765],[2193,1830],[1979,1765]],
    [[2326,1765],[2462,1513],[2583,1322],[2798,1335]],
    [[2095,1999],[2193,1830],[2339,1855],[2402,1987]],
    [[2483,1137],[2576,1212],[2664,1276]]
  ])p.hedge(plot(edge),1.32,1.29,'laid')
  for(const shape of [
    [[0,190],[40,174],[109,329],[22,354]],
    [[114,10],[153,36],[188,115],[253,152],[245,200],[160,151]],
    [[355,0],[736,0],[730,69],[591,168],[405,247],[395,156]],
    [[374,793],[381,712],[395,673],[451,777],[417,806],[464,856],[459,901],[358,824]],
    [[0,1342],[120,1398],[252,1373],[293,1549],[87,1548],[0,1482]],
    [[531,762],[556,798],[544,812],[495,799],[506,764]],
    [[1612,556],[1652,672],[1680,773],[1661,1079],[1583,1098],[1560,928],[1579,760],[1542,578]],
    [[1680,537],[1832,602],[1957,600],[2096,547],[2208,367],[2276,404],[2160,553],[2055,645],[1861,634]],
    [[2553,961],[2629,957],[2637,865],[2664,786],[2696,788],[2754,892],[2797,952],[2696,990],[2602,988]],
    [[2627,1011],[2695,1001],[2760,962],[2890,1000],[2895,1139],[2744,1106]],
    [[1621,119],[1642,63],[1660,78],[1641,143]]
  ])p.wood(plot(shape),15,10,19,.12)
  p.wood(plot([[672,1383],[688,1275],[799,1306],[725,1437]]),9,4,8,0,'orchard')
  for(const line of [
    [[155,832],[239,968],[281,1023],[396,1250]],
    [[251,218],[287,286],[315,401],[355,485]],
    [[688,156],[771,355],[778,423],[758,504]],
    [[128,663],[176,602],[215,532]],
    [[1363,812],[1311,854],[1256,966],[1234,1026]],
    [[1740,552],[1850,624],[1917,641]]
  ])p.line(plot(line),16,9,16)
  p.finish()
}

export function buildEvenlodeUplands(g){
  uplandBridges()
  hollyCourt()
  holdings()
  closes(g)
}
