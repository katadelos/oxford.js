import {division} from '../landscape/v2/parcelsPlan.js'
import {mitres} from './streetProfile.js'
import {curbridgeProfiles,outskirtsPaths} from './curbridge.js'

// OS SP3308, SP3408, Tower Hill inset. Curbridge in 1910.
export const curbridgeHedges=[]

// Mapped boundaries expressed once. Interrupt the strokes at the farm
// mouths, pedestrian cuts and railway fences. The exact widths of breaks
// between two working fields are estimated.
function closes(){
  const lines=(type,...runs)=>{for(const points of runs)curbridgeHedges.push({points,type})}
  // OS Tower Hill 92. The tapering strip east of the post yard runs
  // to the site of the second chapel. Hedge rather than masonry is
  // inferred here, stopping against the two returns of its yard.
  lines('laid',[[-17778.34,-2187.19],[-17755,-2170.86],[-17716.49,-2149.75]])
  lines('close',
    [[-17770.19,-2196.74],[-17747,-2181.7],[-17720,-2168.97],[-17704.9,-2165.04]],
    [[-17700.7,-2162.84],[-17654.76,-2140.69],[-17642,-2157]],
    [[-18099,-2035],[-17981,-2016]],
    [[-18099,-1886],[-18003,-1861]],
    [[-17978,-1909],[-17910,-1890],[-17901,-1926],[-17857,-1892],
      [-17873,-1869],[-17877,-1849],[-17882,-1817]],
    [[-17813,-1819],[-17812,-1837],[-17790,-1886],[-17719,-1956]],
    [[-17667,-1880],[-17590,-1855],[-17600,-1820],[-17641,-1833]],
    [[-17942,-1736],[-17934,-1704],[-17838,-1693],[-17829,-1787]],
    [[-17916,-1697],[-17909,-1652],[-17907,-1557],[-17889,-1516],[-17873,-1401]],
    [[-18009,-1650],[-17917,-1653]],
    [[-18048,-1614],[-17914,-1591]],
    [[-18025,-1555],[-17906,-1557],[-17844,-1564],[-17844,-1544],[-17727,-1521]],
    [[-18008,-1486],[-17881,-1444]],
    [[-18041,-1384],[-17874,-1401],[-17789,-1402]],
    [[-18012,-1206],[-17981,-1063],[-17968,-1015]],
    [[-18053,-927],[-18013,-914],[-17969,-924],[-17931,-921],[-17902,-849]])
  lines('old',
    [[-17839,-1694],[-17705,-1652]],
    [[-17683,-1645],[-17532,-1599]],
    [[-17707,-1552],[-17549,-1495]],
    [[-17774,-1396],[-17603,-1318]],
    [[-17806,-1286],[-17738,-1255],[-17658,-1211]],
    [[-17646,-2328],[-17615,-2314],[-17641,-2282],[-17661,-2256],[-17635,-2220]],
    [[-17639,-2281],[-17603,-2264],[-17583,-2312]],
    [[-17539,-2210],[-17512,-2295],[-17511,-2305]])
  lines('corn',
    [[-17599,-1819],[-17548,-1792],[-17496,-1726],[-17531,-1600],
      [-17544,-1495],[-17600,-1317],[-17638,-1220]],
    [[-17491,-1736],[-17395,-1970]],
    [[-17489,-1734],[-17400,-1637],[-17395,-1640],[-17317,-1570],[-17274,-1527]],
    [[-17557,-1449],[-17530,-1427],[-17475,-1345]],
    [[-17461,-1326],[-17372,-1229]],
    [[-17253,-1513],[-17172,-1454],[-17136,-1428],[-17115,-1383]],
    [[-17335,-1959],[-17232,-2148]],
    [[-17154,-1890],[-17106,-1991]],
    [[-16912,-1627],[-16762,-1677]],
    [[-16860,-2149],[-16827,-2098],[-16789,-2071],[-16710,-1985]],
    [[-16701,-1961],[-16645,-1920],[-16566,-1838]],
    [[-16550,-1824],[-16527,-1808],[-16470,-1754]])
  lines('laid',
    [[-16767,-1556],[-16755,-1562]],
    [[-16745,-1568],[-16733,-1580]])
  // Parish line marked 4 ft R.H. (root of hedge). It measures the
  // boundary offset. The hedge height is a separate judgement. Leave
  // the F.B. at (-16750,-1565) and the diagonal path on 301 open.
  lines('old',
    [[-17881,-955],[-17701,-1060],[-17592,-1122],[-17462,-1182],[-17350,-1230],
      [-17319,-1239],[-17224,-1350],[-17116,-1380],[-17104,-1375],[-17006,-1409],
      [-16902,-1456],[-16854,-1507]],
    [[-16837,-1517],[-16789,-1547],[-16767,-1556]],
    [[-16733,-1580],[-16724,-1589],[-16648,-1611],[-16571,-1623],
      [-16557,-1634],[-16465,-1753],[-16387,-1852],[-16300,-1968]],
    [[-16751,-1684],[-16659,-1755],[-16570,-1822]])
  lines('corn',
    [[-16720,-1588],[-16535,-1410]],
    [[-16644,-1610],[-16484,-1454]],
    [[-16599,-1337],[-16483,-1453],[-16303,-1279]],
    [[-16453,-1226],[-16304,-1370]],
    [[-16910,-1602],[-17030,-1532],[-17119,-1459]],
    [[-17164,-1358],[-17049,-1105]],
    [[-17052,-1385],[-17003,-1224],[-16846,-1268],[-16786,-1402]],
    [[-16950,-1425],[-16848,-1272]],
    [[-16768,-1231],[-16649,-1240],[-16599,-1294]],
    [[-16801,-1257],[-16846,-1267]],
    [[-16788,-1027],[-16816,-1252]],
    [[-16965,-1227],[-16944,-1104]],
    [[-16737,-1017],[-16723,-948]],
    [[-16461,-1031],[-16465,-1019],[-16325,-850]],
    [[-17289,-1265],[-17216,-1029]],
    [[-17455,-1177],[-17372,-971]],
    [[-17635,-1067],[-17543,-824]],
    [[-17895,-826],[-17782,-706],[-17664,-656],[-17545,-801]],
    [[-17539,-805],[-17371,-965],[-17237,-1030],[-17115,-1052]],
    [[-17068,-931],[-17035,-1043]])
  // The long narrow band of trees below 171 separates the track
  // from the land below. It stops at 145, well before the guide post.
  lines('close',
    [[-16931,-826],[-16886,-880],[-16829,-930],[-16776,-935],[-16724,-945],
      [-16677,-957],[-16554,-992],[-16467,-1019]])
}

// Use the same mitres and verge widths as the lane gate posts. A
// path meeting an edge at a slant needs its hole further up the line.
// The extra cuts below are offsets from named surveyed road stations,
// measured along the boundary (positive in the direction of the road).
function lanes(){
  function side(road,left,from,to,breaks=[]){
    const rows=curbridgeProfiles[road],normal=mitres(rows),sign=left?-1:1
    const points=rows.slice(from,to+1).map(([x,z,w,l,r],j)=>{
      const [u,v]=normal[from+j],d=sign*(w/2+(left?l:r))
      return [x+d*u,z+d*v]
    })
    const at=[0],gaps=[]
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i],[a,b]=points[i-1]
      at.push(at[i-1]+Math.hypot(x-a,z-b))
      if(rows[i+from][5]===(left?'L':'R'))gaps.push([at[i],6])
    }
    for(const [row,shift,width] of breaks)gaps.push([at[row-from]+shift,width])
    gaps.sort(([a],[b])=>a-b)
    const {runs}=division([],[{kind:'hedge',gate:false,id:'curbridge/fields/'+road+(left?'/left':'/right'),points,gaps}])
    for(const [i,{points:line}] of runs.entries()){
      // The first ten metres of the fresh work either side of a gate
      // show the binders. Keep the remainder in the longer hedge batches.
      const pieces=[]
      for(let j=1;j<line.length;j++){
        const [a,b]=line[j-1],[x,z]=line[j],d=Math.hypot(x-a,z-b)
        const first=j===1&&i>0,last=j===line.length-1&&i<runs.length-1
        const trim=(first||last)&&d>14?Math.min(10,d*.45):0
        function piece(type,t,u){
          const point=v=>[a+(x-a)*v,b+(z-b)*v]
          if(pieces.at(-1)?.type!==type)pieces.push({type,points:[point(t)]})
          pieces.at(-1).points.push(point(u))
        }
        const start=first?trim/d:0,end=last?1-trim/d:1
        if(start)piece('laid',0,start)
        piece((first||last)&&!trim?'laid':'road',start,end)
        if(end<1)piece('laid',end,1)
      }
      for(const part of pieces)curbridgeHedges.push({...part,brush:sign})
    }
  }
  side(0,true,0,8,[[3,-4.6,13.4]])
  side(0,false,0,8,[[5,-24,5.2]])
  side(1,true,4,16,[[6,2,6.4],[12,0,27]])
  side(1,false,4,16,[[12,0,24]])
  // Bridge ramps and the fenced railway cutting take the place of the
  // hedge for the whole raised section. Keep the guide-post fork open.
  side(2,true,9,16)
  side(2,false,9,16)
  side(2,true,20,36,[[26,-6.7,9]])
  side(2,false,20,33,[[26,2,11]])
  side(4,true,1,14,[[9,36,5.2],[11,3.8,14.6]])
  side(4,false,1,14,[[8,-3.8,9.5]])
  side(5,true,2,4,[[3,11,5.5]])
  side(5,false,1,4)
  side(6,true,0,18,[[2,6.5,5],[9,-33,5.5]])
  // The stone front of 256 replaces the thorn east of Burwell lane.
  side(6,false,0,18,[[2,6.5,8.6],[15,9,42]])
}

closes()
lanes()

// Isolated standards and brook pollards. Keep the open return of
// Tower Hill 95 & 100 for the two surveyed fruit closes.
export const standards=[
  [-17962,-2097,10],[-17988,-1946,8.4],[-17818,-1818,10.1],[-17767,-1816,8.4],
  [-17652,-1945,7.3],[-17705,-1715,9.6],[-17895,-1606,9.7],[-17920,-1695,8.2],
  [-17992,-1562,7.9],[-18039,-1444,8.2],[-17798,-1369,9.72],[-17603,-1323,8.5],
  [-17552,-1499,7.6],[-17497,-1731,10.4],[-17376,-1979,8.23],[-17224,-1899,9.35],
  [-17432,-2291,10.3],[-17393,-2369,8.4],[-17248,-2491,7.9],[-17179,-2559,9.9],
  [-16994,-2693,10.14],[-16827,-2814,9.3],[-16620,-2879,11.4],
  [-16848,-1504,7.7],[-16659,-1578,8.3],[-16588,-1604,9.8],[-16401,-1181,9.96],
  [-16831,-970,9.9],[-16968,-887,8.9],[-17070,-935,8.62],[-17078,-929,7.81],
  [-17948,-3989,9.86],[-17938,-4021,8.3]
]
export const pollards=[[-17754,-2068,6.1],[-17729,-2004,7.44],[-17684,-1889,6.1],
  [-17656,-1819,7.12],[-17705,-1585,6.74],[-17763,-1439,7.31],
  [-17153,-2043,6.8],[-16802,-1738,6.45]]
export const towerOrchard=[[-17660,-2256],[-17641,-2282],[-17615,-2314],[-17580,-2310],
  [-17602,-2264],[-17585,-2255],[-17601,-2227],[-17634,-2219]]

// The county trace comes from a smaller-scale resampling of the same
// plan. Keep it off both sides of the hand trace, including the gaps.
export const curbridgeMargins=[
  {points:towerOrchard},
  ...[...standards,...pollards].map(([a,b,h])=>({points:[[a,b]],width:h,targets:['standard','plantation']})),
  ...curbridgeHedges.map(({points})=>({points,width:12})),
  ...curbridgeProfiles.map(rows=>({points:rows.map(([a,b])=>[a,b]),width:19})),
  ...outskirtsPaths.slice(2,7).map(([points])=>({points,width:6}))
]
