import {oldLanesAndYards,wall,gate} from './oldMarstonLanes.js'
import {range,entry,light,eavesLights,cottage,barn,wagonBay,taproom} from './oldMarstonRanges.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {planting} from './marstonFieldsGrowth.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'
import {masonry} from '../../architecture/materials.js'
import {tile,lime,ash,gold,board,stone,dress,slate,oak,brick,sides,pi,plot,pitch,stack} from './marstonFabric.js'

// Old Marston, 1913. NLS OS 25-inch SP 525–529 086–090, beyond
// the 1876 town plans. Register each range at its own bearing. Historic
// England list entries give the surviving fabric. Lost yard buildings,
// rear elevations, signs and planting are interpretations. Page references
// are to the City Council's draft Old Marston Conservation Area Appraisal.
export const oldMarstonViews=[
  ['Marston inns',1686,-2210,42,6,1.7],
  ['Court Place Farm',1729,-2151,74,5,1.7],
  ['Cross Farmhouse',1659,-2299,313,6,1.7],
  ['Cromwells House',1599,-2406,358,7,1.7],
  ['Mill Lane, Marston',1642,-2350,342,5,1.7],
  ['Church Farmhouse',1723,-2454,331,5,1.7],
  ['Bricklayers Arms',1723,-2404,48,6,1.7],
  ['Marston Vicarage',1812,-2331,17,6,1.7]
]

const green='#31493e'
function arch(f,x,y,z,w){
  for(let i=-4;i<=4;i++){
    const u=i/4.5
    f.box(x+w*u*.5,y+.19*(1-u*u),z,w/9-.009,.216,.151,i?brick:dress,0,-u*.39)
  }
}
function sash(f,x,y,z,w=1.23,h=1.45){
  light(f.front,x,y,w,h,3,dress,'sash')
  f.box(x,y+h/2+.092,z+.024,w+.241,.14,.17,oak)
}

// HE 1047568 and Old Marston Parish Council, Geography of Marston,
// nos. 9 and 11 Oxford Road. Both public houses in trade in 1914.
// Earth and EA section, SP 52703 08728: low transverse ridge about
// 6.4 m. Retain the courtyard and older gable returns (appraisal p.18).
function inns(s){
  const shoes=range(s,'three-horseshoes',1697.15,-2218.83,15.96,4.98,.298,4.58,2.04,lime,tile,{room:true})
  for(const x of [-6.02,-.42,5.48]){
    if(x>0)light(shoes.front,x,1.32,2.12,1.5,6)
    else light(shoes.front,x,1.37,1.54,1.29,3)
    light(shoes.front,x,3.56,1.28,1.21)
    light(shoes.rear,-x,1.34,1.41,1.28,3)
  }
  for(const k of sides){
    stack(shoes,k*7.42,6.57)
    entry(shoes.front,k*3.06,2.06,green)
  }
  taproom(shoes,.28,5.02,-1)
  const end=shoes.ends[-1]
  light(end,0,3.79,1.16,1.11)
  end.sign('THREE HORSESHOES',0,2.54,.093,4.58,.54,green,gold)
  board(shoes,-7.16,2.5,3.98,'THREE HORSESHOES',green)

  const hart=range(s,'white-hart',1716.43,-2210.83,20.63,5.56,-1.345,5.11,2.58,stone,tile,{room:true,joined:true})
  for(const x of [-8.35,-4.14,.39,4.25,8.34]){
    if(x===.39)entry(hart.front,x,2.21,'#632e26')
    else light(hart.front,x,1.44,1.63,1.29,3)
    light(hart.front,x,3.96,1.42,1.16,3)
    light(hart.rear,-x,1.62,1.25,1.26)
    hart.box(x,2.22,2.83,2.02,.168,.184,oak)
  }
  for(const x of [-9.53,-2.44,9.37])stack(hart,x,7.51)
  taproom(hart,-2.74,5.28,1)
  eavesLights(hart,[[-6.64,1.79],[5.92,1.79]])
  hart.sign('THE WHITE HART',.39,2.91,2.958,5.78,.62,'#62291f',dress)
  board(hart,9.44,2.8,4.26,'WHITE HART','#632e26')
  path([[1688,-2207],[1692,-2211],[1702,-2212],[1713,-2211]],2.17)
  parcel([[1684,-2217],[1706,-2224],[1711,-2207],[1690,-2202]],gravel)
  tree(s,1697,-2203,10.17,157,true)
  tree(s,1702,-2205,8.79,159,true)

  // 39 Church Lane, appraisal pp.18,43. Plastered front, hooded
  // entrance and lower service wing. Omit the later boxed porch.
  const arms=range(s,'bricklayers-arms',1738.5,-2418.49,11.39,7.51,.212,5.22,2.83,lime,slate,{room:true})
  for(const k of sides){
    light(arms.front,k*3.57,1.52,1.85,1.53,3,oak)
    light(arms.front,k*3.57,4.01,1.29,1.36,2,oak)
    stack(arms,k*5.14,7.91)
    arms.box(k*.91,1.21,4.63,.14,2.6,.16,oak)
    arms.box(k*.62,2.92,4.39,1.62,.147,1.89,slate,0,-k*.65)
  }
  entry(arms.front,0,2.27,oak)
  arms.gable(0,2.41,4.38,1.54,.956,2.44,lime,pi/2)
  arms.sign('BRICKLAYERS ARMS',0,4.23,3.89,4.82,.582,green,gold)
  board(arms,-5.08,3.77,3.98,'BRICKLAYERS ARMS',green)
  taproom(arms,1.07,-2.77,1)
  const west=arms.ends[-1]
  for(const k of sides)for(const y of [1.54,4.04])light(west,k*1.94,y,1.27,1.22)
}

// HE 1047566. Omit the oriel dormers absent from the early views.
// The adjacent Manor House and the great chestnut frame the lane.
// H. Taunt’s 1885 view reproduced on p.41 shows the thatched cottage
// by the pond, with long stone walls and the roofs in the distance.
function millLane(s){
  const c=range(s,'cromwell',1596.71,-2416.23,14.36,7,.034,5.46,3.31)
  c.front.course({y:.275,height:.57,depth:.135,material:ash})
  for(const k of sides){
    for(const y of [1.52,4.21]){
      light(c.front,k*3.81,y,1.91,1.58,3,oak)
      light(c.rear,-k*3.68,y,1.74,1.44,3)
      c.box(k*3.81,y+.94,3.58,2.31,.172,.21,oak)
    }
    stack(c,k*6.51,8.68)
    c.beam(k*1.16,2.51,3.76,0,3.15,3.76,.201,dress)
    c.box(k*.83,1.2,3.66,.21,2.53,.284,dress)
  }
  entry(c.front,0,2.39,oak)
  c.gable(0,2.46,3.61,.19,.61,1.86,dress,pi/2)
  const manor=range(s,'manor',1613.59,-2418.72,13.67,10.08,.108,6.35,3.08,ash,slate)
  entry(manor.front,0,2.57,green)
  for(let i=-2;i<=2;i++){
    if(i)sash(manor,i*2.64,1.81,5.04,1.41,1.78)
    sash(manor,i*2.64,4.96,5.04,1.28,1.59)
  }
  for(const k of sides){
    stack(manor,k*6.13,9.34)
    manor.box(k*1.05,1.42,5.59,.268,2.92,.27,dress)
  }
  manor.box(0,2.94,5.51,2.95,.253,1.24,dress)

  // Home Farm (Alan Court), HE 1047609. Three surviving leaded
  // casements over the farm front and a barn attached on the right.
  // Omit the bay and mullions associated with the 1930s work (p.40).
  // The present arch and ironwork are undated. Infer a timber-headed
  // cart opening in the earlier outbuilding within the same OS block.
  const site=plot(s,1638.03,-2419.72,.326)
  const alan=range(s,'alan-court',...site.point(-3.15,0),18.17,7.14,.326,4.92,3.15,stone,'#817867')
  for(const x of [-5.99,-.2,6.07]){
    for(const y of [1.49,3.83]){
      light(alan.front,x,y,1.89,1.26,3,oak)
      alan.front.box(x,y+.697,.031,2.27,.146,.162,oak)
    }
    light(alan.rear,-x,1.51,1.49,1.31,3)
  }
  entry(alan.front,3.08,2.28,oak)
  for(const x of [-7.8,-2.75,8.3]){
    alan.box(x,7.18,0,1.12,4.67,1.29,stone)
    for(const y of [9.18,9.54])alan.box(x,y,0,1.37,.167,1.49,dress)
  }
  const cart=range(s,'home-farm-cartway',...site.point(9.085,0),6.3,6.58,.326,3.74,2.67,stone,'#88765e',{room:'barn'})
  for(const p of [cart.front,cart.rear])wagonBay(p,0,3.64,3.74,true)
  for(const k of sides){
    cart.box(k*1.09,3.55,0,.238,.24,6.24,oak)
    cart.box(0,4.94,k*1.61,5.98,.184,.164,oak)
    cart.beam(0,3.69,k*2.96,0,6.19,0,.188,oak)
  }
  cart.box(0,3.61,0,.167,.243,6.12,oak)
  path([cart.point(0,13.8),cart.point(0,8.2),cart.point(0,-8.4)],3.06,gravel)
  // Kelly 1914 records the blocked north entry. Keep infill recessed
  // between its squared jambs, distinguishable from a working door.
  const north=c.rear
  north.box(0,1.164,.017,1.31,2.328,.058,'#b59f7d')
  for(const k of sides)north.box(k*.733,1.17,.038,.172,2.34,.133,dress)
  north.box(0,2.42,.052,1.732,.197,.225,dress)
  path([[1597,-2407],[1597,-2413]],1.61)
  path([[1639,-2410],[1639,-2417]],1.82)
  tree(s,1585,-2415,15.72,2)
}

// POX0013394 and POX0589146 looking north. The door falls between
// the wide casement and two dwindling pairs. Three flush dormers, a
// low barn at the south and a blank return towards the Cross. HE
// 1047571. The parish history dates the barn loss to 1964.
// Through lobby inferred from the long-house account in 1900s in Marston.
function crossFarm(s){
  const f=range(s,'cross-farm',1645.46,-2303.61,21.86,6.92,1.8,3.32,3.49,lime,'#80543a',
    {joined:true,room:true})
  const bays=[[-6.32,1.42,3],[-2.27,1.67,4],[4.29,1.31,3],[8.56,1.09,2]]
  for(const [x,w,n] of bays){
    light(f.front,x,1.47,w,1.17,n)
    light(f.rear,-x,1.43,1.36,1.29,3)
  }
  eavesLights(f,[[-2.27,1.87,3,1.17,.99],[4.29,1.64,3,1.14,.91],[8.56,1.37,2,1.09,.81]])
  entry(f.front,1,2.14,'#615444',.99)
  entry(f.rear,-1,2.05,oak,1.11)
  for(const k of sides){
    const post=1+k*1.1
    for(const j of sides){
      f.box(post,1.36,j*1.831,.16,2.72,2.502,'#d7c7aa')
      f.obstacle(post,j*1.831,.16,2.502)
      f.box(post,1.04,j*.609,.226,2.08,.115,oak)
    }
    f.box(post,2.36,0,.158,.72,1.16,'#d7c7aa')
    f.box(post,2.076,0,.202,.153,1.38,oak)
    const hearth=k<0?-4.32:2.83
    f.box(hearth,1.357,-2.26,1.93,2.714,1.64,stone)
    f.box(hearth,.721,-1.41,1.25,1.363,.074,'#291f19')
    f.box(hearth,1.462,-1.368,1.76,.191,.17,oak)
    f.box(hearth,.081,-1.167,1.53,.111,.59,'#766654')
    f.obstacle(hearth,-2.19,1.93,1.78)
    f.box(.94+k*1.11,2.31,0,.24,.23,6.15,oak)
  }
  for(const x of [-4.32,2.83]){
    f.box(x,6.71,0,.96,3.46,.84,brick)
    for(const y of [8.19,8.39])f.box(x,y,0,1.08,.107,.98,'#914e35')
  }
  path([f.point(1,7.6),f.point(1,3.5)],1.22)
}

// Church Farmhouse, HE 1047607. Earlier L-plan, segmental heads
// and brickwork, lighter keyblocks and a lower slated northern unit.
function churchFarm(s){
  // POX0410253 (1987–89) confirms the unequal north light. Use
  // only its masonry and aperture, not the glazed replacement door.
  const f=range(s,'church-farm',1715.24,-2476.18,17.91,5.91,1.701,4.83,2.61)
  for(const x of [-6.52,1.57,6.56]){
    light(f.front,x,x>6?1.66:1.39,x>6?.82:1.62,x>6?.84:1.39,x>6?1:3)
    arch(f,x,2.23,3.034,x>6?1.21:1.98)
  }
  entry(f.front,-2.48,2.05,green)
  arch(f,-2.48,2.22,3.034,1.52)
  for(const k of sides){
    light(f.front,k*6.47,3.79,1.21,1.2)
    stack(f,k*8.36,7.37)
  }
  stack(f,3.69,7.37)
  const wing=range(s,'church-farm-wing',1709.1,-2461.57,16.81,6.53,.139,4.7,2.61)
  for(const x of [-5.74,-2.11,1.33,5.71]){
    light(wing.front,x,1.5,1.36,1.29)
    light(wing.front,x,3.72,1.14,1.08)
  }
  stack(wing,-7.71,7.84)
  cottage(s,1713,-2492.47,14.22,5.12,1.65,4.05,'brick',2)
}

// Court Place, HE 1369227. The lower medieval range projects on
// both sides of the later cross range. Stone mullions and transoms
// under relieving arches are part of the c.1880 work.
function courtPlace(s){
  const f=range(s,'court-place',1813.47,-2159.43,20.53,8.36,-1.406,5.22,3.6,stone,tile,{joined:true})
  const wing=range(s,'court-place-medieval',...f.point(-.47,7.87),7.42,6.35,f.yaw+pi/2,5.11,3.03,stone,tile,{joined:true})
  roofPlanes(f,{wings:[
    {width:20.81,depth:8.59,y:5.17,rise:3.65},
    {x:-.47,z:5.854,y:5.05+wing.datum-f.datum,width:11.78,depth:6.69,rise:3.09,yaw:pi/2}
  ],colour:tile,thickness:.115})
  for(const [p,xs,z] of [[f.front,[-7.54,5.84,8.63],0],[wing.ends[-1],[-1.53,1.52],0]]){
    for(const x of xs){
      for(const y of [1.57,3.99]){
        light(p,x,y,1.76,1.49,3,dress,'square')
        for(const k of sides)p.box(x+k*.951,y,-.013,.141,1.636,.179,dress)
        p.box(x,y-.792,.024,2.119,.113,.252,dress)
        p.box(x,y+.797,.025,2.064,.126,.193,dress)
      }
      p.box(x,1.86,z-.023,1.86,.118,.173,dress)
      arch(p,x,2.499,z+.042,2.12)
    }
  }
  wing.box(-3.71,.34,0,.24,.24,6.56,ash)
  wing.box(-3.71,2.92,0,.24,.16,6.56,ash)
  entry(f.front,3.33,2.27,oak)
  for(const x of [-9.57,-2.26,9.49])stack(f,x,8.67)
  for(const y of [1.54,4.01])for(const x of [-6.67,0,6.67])light(f.rear,-x,y,1.32,1.39,2)
  stack(wing,-2.88,8.11)
}

// The Church Lane cottages, glebe residences, vicarage and farm
// groups follow the individual blocks on the 25-inch. Cottage counts
// and the division into stone, brick and thatch are less certain.
const cottages=[
  [1621.09,-2441.13,12.41,7.41,1.88,4.7],
  [1651.51,-2401.45,13.42,6.21,.337,4.45,'lime',2],
  [1634.71,-2395.31,15.11,8.91,-1.214,4.72,'stone',2],
  [1639.83,-2378.77,9.61,7.43,-1.233,4.55,'lime'],
  [1644.01,-2366.84,14.18,6.77,-1.224,4.67,'stone',2],
  [1648.99,-2354.48,9.22,6.85,-1.23,4.71,'stone',2],
  [1651.63,-2346.48,5.91,6.52,-1.23,4.75,'lime'],
  [1657.27,-2378.23,8.49,6.79,-1.221,4.81,'stone'],
  [1669.51,-2342.72,13.72,7.33,-1.459,4.84,'stone'],
  [1694.65,-2339.87,9.64,6.67,-1.462,4.69,'lime'],
  [1659.24,-2340.17,5.66,4.63,.273,4.13,'stone'],
  [1729.84,-2490.48,23.32,6.78,-1.433,4.56,'lime',3],
  [1732,-2445.08,26.04,6.33,-1.399,4.86,'brick',5],
  [1753.98,-2408.04,20.96,5.74,.156,4.46,'stone',3],
  [1764.76,-2391.18,19.53,8.48,-1.469,5.02,'stone',3],
  [1810.13,-2345.91,17.08,8.97,.072,5.55],
  [1817.94,-2358.32,15.01,6.68,1.468,5.25],
  [1837.27,-2347.04,10.23,7.51,.06,4.26,'lime'],
  [1867.41,-2363.95,12.74,9.93,-.082,6.31],
  [1634.21,-2303.98,14.39,7.64,1.54,5.28],
  [1675.71,-2301.65,14.07,7.87,3.385,4.37,'thatch',2],
  [1718.88,-2314.87,8.67,8.15,3.19,4.48],[1729.45,-2314.28,9.81,8.27,3.17,4.43,'lime'],
  [1791.17,-2307.88,25.18,7.28,3.231,4.48],
  [1662.36,-2244.76,12.48,6.26,1.88,4.79,'lime',2],
  [1665.23,-2231.23,14.72,8.54,1.846,4.24,'thatch',2],
  [1670.84,-2220.32,7.55,5.37,1.912,4.51],
  [1679,-2198.53,15.14,7.25,2.036,5.33,'brick',2],
  [1667,-2195.11,14.69,8.16,2.041,5.16,'brick',2],
  [1654.21,-2196.35,9.18,6.18,.13,4.34,'thatch'],
  [1724.11,-2183.53,17.26,7.26,-1.33,5.53,'stone',2],
  [1730.21,-2163.78,10.48,6.72,-1.023,4.6],
  [1723.09,-2134.09,15.46,6.38,.452,4.19,'stone',2]
]
export function oldMarston(s){
  for(const row of cottages){
    const [x,z,w,d,yaw,h,kind,n=1]=row
    const f=cottage(s,...row)
    if(kind==='brick'){
      // Nos. 10–12 Oxford Road were originally four cottages (p.18).
      // Shallow slate roofs with brick dressings, small garden strips.
      const bays=Math.max(2,Math.round(w/n/3.1))
      for(let i=0;i<n*bays;i++){
        const a=w*((i+.5)/(n*bays)-.5)
        arch(f,a,2.22,d/2+.078,1.51)
        arch(f,a,h-.356,d/2+.078,1.4)
      }
      for(const k of sides){
        const end=f.ends[k]
        for(const y of [1.56,h-1.25])light(end,0,y,1.02,1.26)
      }
    }
    if(x===1810.13||x===1867.41){
      // Gable lights, porch canopies and brackets on the larger
      // village houses are inferred from surviving local examples.
      for(const k of sides){
        const end=f.ends[k]
        for(const j of sides)for(const y of [1.56,h-1.19])light(end,j*d*.244,y,1.34,1.43,3)
      }
      const bays=Math.round(w/3.1),entry=w*((Math.floor(bays/2)+.5)/bays-.5)
      f.box(entry,2.76,d/2+.68,2.74,.197,1.76,slate,0,0,.32)
      for(const k of sides){
        f.box(entry+k*1.03,1.22,d/2+1.24,.145,2.66,.145,oak)
        f.beam(entry+k*1.03,1.87,d/2+1.24,entry+k*.46,2.47,d/2+1.24,.086,oak)
      }
    }
  }
  millLane(s)
  crossFarm(s)
  courtPlace(s)
  churchFarm(s)
  inns(s)
  orchard(s)
  laneCottage(s)
  farmBuildings(s)
  villageGardens(s)
  oldLanesAndYards(s)
}

// 20 Oxford Road, The Orchard. HE 1369229, SP 52690 08678. Keep
// the C19 brickwork around the original rear wing. Appraisal pp.33–34:
// high boundaries, dense box and tall garden trees, hedge arch at the
// gate. The size of the rear part and positions of fruit trees are inferred.
function orchard(s){
  const f=range(s,'orchard',1692.94,-2170.98,16.94,7.13,2.138,5.16,2.66,stone,slate)
  for(const [x,n] of [[-5.81,3],[.33,2],[5.71,3]]){
    for(const y of [1.52,3.99]){
      const count=y<2?x>5?2:3:n,w=count*.602
      light(f.front,x,y,w,1.4,count,oak)
      f.box(x,y+.87,3.63,w+.49,.18,.188,oak)
    }
  }
  entry(f.front,-2.72,2.23,green)
  f.box(-2.72,2.46,3.68,1.73,.17,.21,oak)
  for(const x of [-7.91,-1.75])stack(f,x,7.78)
  for(const k of sides){
    const end=f.ends[k]
    light(end,0,3.91,1.33,1.41,2)
    light(end,0,1.52,1.41,1.52,3)
  }
  const back=range(s,'orchard-rear',...f.point(.91,-5.94),12.49,4.75,2.138+pi,4.64,2.18,brick,slate)
  for(const x of [-4.52,-.28,4.19])for(const y of [1.52,3.53])sash(back,x,y,2.38,1.17,1.24)
  stack(back,5.71,6.84)
  path([f.point(-2.72,3.75),[1703.32,-2175.88],[1708.97,-2178.66]],1.39)
  const hedge=plot(s,1703.32,-2175.88,2.138)
  for(const k of sides){
    laidHedge(s,[hedge.point(k*1.04,0),hedge.point(k*4.53,0)],2.64,
      {management:'formal',width:1.08,species:'yew'})
    hedge.ball(k*1.41,2.58,0,.79,.76,.66,'#41532f')
  }
  hedge.ball(0,3.18,0,1.67,.63,.719,'#45572f')
  for(const [x,z,h] of [[1695,-2187,11],[1707,-2169,9],[1680,-2189,11],
    [1674,-2184,9],[1671,-2169,12],[1675,-2160,9],[1666,-2177,8]]){
    if(s.free(x,z))tree(s,x,z,h,72)
  }
}

// Mill Lane, west side, facing the cottages. Taunt's 1885 photograph
// (p.41) shows the deep brow of the thatch and the hooded door. The
// small pond in that view is absent from the later OS and is omitted.
function laneCottage(s){
  const f=range(s,'pond-cottage',1624.41,-2344.79,11.33,6.92,1.757,2.98,3.74,lime,'#95764d')
  for(const k of sides){
    light(f.front,k*3.42,1.42,1.86,1.2,3,oak)
    light(f.rear,-k*3.17,1.44,1.4,1.15,2)
    f.box(0,2.98,k*3.54,11.79,.44,.59,'#88704b')
    for(const j of sides)f.beam(k*5.72,2.85,j*3.67,k*5.72,6.78,0,.38,'#947c58')
    const end=f.ends[k]
    light(end,0,3.89,1.15,1.09,2,oak)
  }
  f.box(0,6.74,0,11.79,.39,.67,'#a08661')
  stack(f,4.77,6.88)
  entry(f.front,0,2.04,green)
  f.box(0,2.44,4.02,2.34,.22,1.51,slate,0,0,.32)
  for(const k of sides)f.beam(k*.76,1.66,3.47,k*.76,2.18,4.54,.102,oak)
  path([[1628,-2345],[1636,-2345],[1641,-2345]],1.23)
  wall(s,[[1632,-2346.71],[1630,-2354],[1623,-2376]],1.12)
  wall(s,[[1632.84,-2343.46],[1634,-2339],[1628,-2336]],1.03)
  tree(s,1630,-2350,8.77,412)
}

// OS separates farmyards from the house plots. Appraisal pp.19–22:
// local rubble, some timber-framed sheds, clay tiles and stone slates.
// Use broken roof lines for the linked ranges. Cart sheds have a back,
// two stone end walls and a genuinely open side between the posts.
function cartShed(s,x,z,w,d,yaw,h){
  const f=plot(s,x,z,yaw),n=Math.max(2,Math.round(w/4))
  f.footprint(0,0,w,d)
  pitch(f,w,d,h,d*.36,tile,stone)
  masonry(f,0,h*.5-.56,-d/2+.17,w,h+1.12,.34,stone,0,'rubble')
  f.obstacle(0,-d/2+.17,w,.34)
  for(const k of sides){
    masonry(f,k*(w/2-.17),h*.5-.56,0,.34,h+1.12,d,stone,0,'rubble')
    f.obstacle(k*(w/2-.17),0,.34,d)
  }
  f.box(0,h-.08,d/2,w,.31,.32,oak)
  for(let i=1;i<n;i++){
    const a=w*(i/n-.5)
    f.box(a,.18,d/2,.51,.83,.53,ash)
    f.box(a,h*.5,d/2,.252,h,.255,oak)
    f.obstacle(a,d/2,.38,.35)
    for(const k of sides)f.beam(a,h-1.08,d/2,a+k*.97,h-.16,d/2,.17,oak)
    f.box(a,h-.19,0,.23,.28,d,oak)
  }
}
function farmBuildings(s){
  for(const [x,z,w,d,yaw,h] of [
    // Alan Court and the buildings behind Manor House.
    [1639.74,-2466.18,20.93,6.36,1.773,3.47],
    [1581.75,-2438.31,6.07,4.19,.16,2.73],
    [1584.96,-2421.74,5.12,3.57,1.97,2.84],
    [1617.11,-2425.61,9.78,3.14,.122,2.96],
    [1624.22,-2355.63,9.91,5.91,1.76,3.4],
    [1615.89,-2350.31,6.27,4.45,.192,2.79],
    [1656.4,-2395.65,6.53,4.66,.364,3.28],
    [1662.18,-2395.11,6.26,3.45,.351,2.79],
    // Church Farm, Butts Lane, the vicarage and Elsfield Road.
    [1705.82,-2500.32,12.03,5.1,1.613,3.56],
    [1706.59,-2484.1,10.48,4.22,1.641,3.16],
    [1701.36,-2488.41,5.06,3.35,.038,3.02],
    [1735.46,-2497.44,6.39,3.23,.124,3.31],
    [1737.93,-2487.57,8.79,3.18,1.716,2.92],
    [1737.96,-2447.17,18.06,4.53,-1.389,3.48],
    [1774.4,-2440.96,10.69,5.78,-.055,3.68],
    [1774.32,-2414.68,17.68,5.41,.169,3.64],
    [1775.97,-2423.69,10.39,4.02,-1.453,3.26],
    [1780.86,-2455.54,7.97,4.16,-1.158,3.27],
    [1823.61,-2370.68,9.08,5.48,1.487,3.23],
    [1855.43,-2374.66,6.71,4.27,-1.435,3.04],
    [1838.63,-2353.61,6.45,5.72,.065,3.28],
    // Cross Farm and Cannon's Farm, both sides of the crossroads.
    [1612.53,-2302.52,12.11,5.18,-.083,3.57],
    [1626.52,-2301.54,7.52,4.53,-.073,3.22],
    [1627.71,-2281.39,17.46,4.62,1.525,3.28],
    [1650.32,-2285.23,14.76,6.22,1.807,3.27],
    [1695.7,-2301.03,8.34,4.66,.056,3.38],
    [1732.73,-2304.41,8.71,4.21,1.527,2.94],
    [1794.36,-2288.11,10.93,6.29,2.019,3.43],
    [1806.98,-2295.37,14.98,5.58,.437,3.56],
    [1823.71,-2321.19,15.59,6.03,-.013,3.7],
    [1834.25,-2314.34,19.84,5.22,-1.502,3.41],
    [1822.74,-2289.36,10.83,5.69,1.818,3.65],
    [1847.73,-2321.91,13.66,6.37,.003,3.71],
    // West crofts and the yards on both sides of Oxford Road.
    [1644.32,-2247.22,5.83,3.42,-1.47,2.83],
    [1636.98,-2226.67,6.23,4.77,-1.51,2.91],
    [1644.18,-2215.72,7.68,4.31,-1.45,2.84],
    [1713.68,-2225.82,9.33,4.25,-1.398,3.19],
    [1689.1,-2226.36,10.86,4.07,.19,2.97],
    [1753.96,-2226.46,10.87,6.53,-1.43,3.28],
    [1755.87,-2211.15,14.05,5.19,-1.38,3.02],
    [1755.64,-2184.67,12.91,6.31,-1.368,3.63],
    [1664.94,-2149.61,12.12,7.26,1.492,3.19],
    [1715.15,-2147.77,13.51,5.47,.407,3.62],
    [1742.08,-2150.37,10.65,5.31,2.201,3.56],
    [1765.14,-2142.2,29.96,7.41,.19,4.08],
    [1789.54,-2181.61,9.82,5.46,1.802,3.67],
    [1821.91,-2171.68,8.71,4.35,.431,3.68]
  ]){
    const f=barn(s,x,z,w,d,yaw,h)
    if(w>19){
      f.box(0,h+.16,d*.42,4.82,.19,1.84,slate,0,0,.36)
      for(const k of sides)f.beam(k*1.89,h-.91,d/2,k*1.89,h-.19,d/2+.47,.135,oak)
    }
  }
  // The long barn divides the house enclosure from the working
  // court. Keep the east hedge outside the stone back and the west
  // doors facing into the court. Internal stalls and ties inferred.
  const byre=range(s,'court-place-byre',1786.08,-2161.63,28.84,5.57,1.384,
    4.13,2.56,stone,'#816958',{room:'barn'})
  for(const x of [-9.28,0,9.28]){
    wagonBay(byre.rear,x,3.46,3.84,true)
    for(const k of sides){
      const t=x+k*2.78
      byre.front.aperture({x:t,width:.15,base:1.68,top:2.79})
      byre.box(t,3.87,0,.173,.224,5.17,oak)
      byre.box(t,5.12,0,.155,2.49,.155,oak)
      for(const side of sides)byre.beam(t,4.05,side*2.61,t,6.47,0,.135,oak)
    }
  }
  for(const k of sides){
    byre.box(0,5.26,k*1.38,28.43,.149,.166,oak)
    byre.box(k*4.65,.769,.34,.194,1.64,4.09,'#78583f')
    byre.obstacle(k*4.65,.34,.194,4.09)
  }
  cartShed(s,1600.18,-2306.77,11.35,5.79,-.051,3.05)
  cartShed(s,1601.44,-2285.69,14.45,10.92,2.99,3.24)
  cartShed(s,1728.97,-2229.01,14.23,6.18,.166,3.16)
  cartShed(s,1762.79,-2453.69,13.47,5.15,.39,3.22)
  cartShed(s,1757.34,-2157.74,19.03,4.89,.245,3.06)
}

function piers(s,x,z,X,Z,h,finial=false){
  for(const [a,b] of [[x,z],[X,Z]]){
    const f=plot(s,a,b,Math.atan2(z-Z,X-x))
    f.box(0,h*.5-.29,0,.61,h+.58,.61,stone)
    for(const y of [h-.19,h])f.box(0,y,0,.741,.107,.741,dress)
    if(finial){
      f.cyl(0,h+.14,0,.21,.163,.2,ash,8)
      f.ball(0,h+.39,0,.251,.251,.251,dress)
    }
    f.obstacle(0,0,.63,.63)
  }
}
function villageGardens(s){
  for(const pts of [
    [[1582,-2411],[1596,-2409.8]],[[1598.7,-2409.71],[1606,-2410.16],[1612,-2410.84]],
    [[1615,-2411],[1620,-2410],[1620,-2415]],
    [[1627,-2406.65],[1637,-2409.1]],[[1641.69,-2410.37],[1648.07,-2411.98]],[[1652.3,-2413.3],[1676,-2425]],
    [[1635.74,-2401.91],[1655.58,-2407.28],[1677.67,-2415.94],[1692.5,-2408.2],[1703,-2402]],
    [[1703,-2402],[1700,-2384]],[[1687,-2488],[1688,-2455],[1701,-2456]],
    [[1709,-2466],[1710,-2480],[1699,-2480]],
    [[1734,-2474],[1757,-2481],[1769,-2486]],
    [[1750.56,-2395.98],[1752.83,-2383.42],[1752.06,-2371.11]],
    [[1664.51,-2320.29],[1683.3,-2323.54]],[[1686.73,-2323.84],[1712,-2325.17]],
    [[1737,-2325.21],[1738,-2305.17]],[[1761,-2325],[1807,-2326.41]],
    [[1811,-2326.54],[1814.11,-2298]],[[1829.26,-2319],[1830,-2306],[1815,-2304]],
    [[1667.58,-2275.21],[1676.71,-2242.63]],[[1679.14,-2237.51],[1684.14,-2227.17]],
    [[1696.54,-2203.2],[1706.72,-2206.04],[1715.11,-2206.79]],
    [[1700.63,-2197.29],[1719.68,-2205.32]],[[1702.74,-2194.52],[1718.23,-2199.22]],
    [[1678.29,-2213.51],[1674.87,-2219.91]],[[1691.24,-2193.13],[1697.12,-2184.51]],
    [[1647.33,-2201.84],[1659.39,-2201.6]],[[1698.63,-2182.31],[1701.78,-2177.34]],
    [[1708.22,-2170],[1711.83,-2165.13]],[[1658,-2155],[1677,-2160]],
    [[1752,-2133],[1767,-2136],[1780,-2139]],[[1789,-2143],[1796,-2145],[1797,-2150]]
  ])wall(s,pts,1.14)
  for(const pts of [
    [[1582,-2416],[1577,-2454],[1613,-2473],[1631,-2477]],
    [[1595,-2471],[1607,-2432],[1609,-2426]],
    [[1635,-2479],[1640,-2481],[1678,-2488],[1689,-2490]],
    [[1646.03,-2430.8],[1658,-2434],[1669,-2439]],[[1641,-2451],[1658,-2457],[1674,-2458]],
    [[1608,-2350],[1604,-2400],[1620,-2398],[1626,-2377]],
    [[1614,-2355],[1620,-2359]],[[1624,-2378],[1627,-2371],[1638,-2349]],
    [[1659,-2366],[1675,-2372],[1697,-2376]],[[1665,-2398],[1680,-2405],[1686,-2384]],
    [[1742,-2441],[1771,-2430],[1774,-2440]],[[1782,-2434],[1785,-2418]],
    [[1780,-2382],[1775,-2364],[1776,-2338]],[[1782,-2386],[1817,-2398],[1836,-2387],[1867,-2384]],
    [[1829,-2339],[1828,-2356],[1825,-2382]],[[1849,-2338],[1850,-2381]],
    [[1615,-2269],[1616,-2243],[1628,-2245]],
    [[1668,-2273],[1735,-2284]],[[1688,-2323],[1690,-2305],[1698,-2277]],
    [[1740,-2282],[1805,-2293]],[[1676,-2238],[1713,-2239],[1754,-2246]],
    [[1692,-2192],[1650,-2172],[1612,-2175]],[[1664,-2211],[1658,-2234],[1620,-2232]],
    [[1755,-2180],[1767,-2183],[1785,-2189],[1814,-2188]],[[1800,-2167],[1804,-2182],[1824,-2179]],
    [[1829,-2143],[1827,-2175],[1853,-2170]],[[1673,-2146],[1699,-2150],[1712,-2151]]
  ]){
    const orchard=pts[0][1]>-2220&&pts[0][1]<-2140
    laidHedge(s,pts,orchard?1.49:1.19,{management:orchard?'trimmed':'laid',width:.747,
      species:orchard?{box:.67,yew:.33}:{hawthorn:.66,blackthorn:.21,hazel:.13}})
  }
  gate(s,[1683.3,-2323.54],[1686.73,-2323.84],1)
  gate(s,[1807,-2326.41],[1811,-2326.54],1)
  piers(s,1596,-2409.8,1598.7,-2409.71,1.49,true)
  piers(s,1637,-2409.1,1641.69,-2410.37,1.87,true)
  piers(s,1683.3,-2323.54,1686.73,-2323.84,1.53)
  piers(s,1807,-2326.41,1811,-2326.54,1.37)
  piers(s,1701.78,-2177.34,1705.14,-2174.13,1.47)
  for(const pts of [
    [[1636,-2393],[1661,-2400],[1676,-2399],[1683,-2379],[1650,-2362]],
    [[1781,-2339],[1779,-2383],[1820,-2393],[1828,-2341]],
    [[1664,-2307],[1690,-2309],[1697,-2278],[1669,-2273]],
    [[1661,-2178],[1683,-2190],[1706,-2161],[1656,-2146]],
    [[1796,-2174],[1825,-2177],[1826,-2144],[1791,-2136]]
  ])parcel(pts,lawn)
  for(const pts of [
    [[1699,-2469],[1701,-2486],[1710,-2485],[1711,-2469]],
    [[1711,-2401],[1739,-2414],[1742,-2405],[1735,-2396]],
    [[1593,-2306],[1635,-2301],[1628,-2277],[1593,-2288]],
    [[1783,-2306],[1811,-2306],[1814,-2295],[1791,-2289]],
    [[1750,-2159],[1785,-2169],[1781,-2148],[1751,-2140]],
    [[1663,-2214],[1685,-2214],[1684,-2205],[1650,-2198]]
  ])parcel(pts,gravel)
  for(const pts of [
    [[1666,-2341],[1659,-2325]],
    [[1685,-2326],[1686,-2317],[1678,-2306]],[[1707,-2332],[1708,-2324],[1722,-2319]],
    [[1809,-2332],[1808,-2317],[1803,-2305]],[[1746,-2148],[1775,-2152],[1779,-2158]],
    [[1697,-2173],[1704,-2175],[1709,-2178]],[[1758,-2402],[1760,-2389]],
    [[1847,-2333],[1855,-2353],[1868,-2363]]
  ])path(pts,1.94)
  // Household plots inferred within the long garden strips. Leave
  // cross paths and turning ground at the hedge and orchard ends.
  const beds=planting(s)
  for(const [x,z,a,length,n] of [[1664,-2376,.34,10.3,5],[1613,-2364,.29,8.7,4],
    [1674,-2288,.125,9.1,5],[1704,-2291,.15,7.23,4],[1791,-2148,.21,6.4,3],
    [1667,-2171,.19,6.7,4],[1630,-2249,.18,11.6,6]]){
    const garden=plot(s,x,z,a)
    parcel([garden.point(0,0),garden.point(length,0),garden.point(length,.69*n),
      garden.point(0,.69*n)],{colour:'#806247',height:0,priority:9})
    for(let i=0;i<n;i++){
      const t=(i+.5)*.69
      beds.line(i<2?'leaf':i===2?'earth':'haulm',garden.point(.12,t),garden.point(length-.12,t))
    }
    path([garden.point(-.56,-.4),garden.point(-.56,.69*n+.49)],.77,{colour:'#9f8b63',height:.012,priority:10})
  }
  beds.finish()
  // The very large yews facing the inns and broad crowns over the
  // crossroads are described on pp.12 and 34. Orchard grids, kept
  // separate, are part of the wider Marston planting.
  for(const [x,z,h] of [
    [1585,-2432,10],[1606,-2427,11],[1635,-2450,9],[1652,-2425,9],
    [1595,-2398,14],[1614,-2378,10],[1627,-2361,9],[1626,-2342,8],
    [1652,-2389,9],[1657,-2363,8],[1663,-2387,12],[1680,-2407,14],
    [1693,-2393,11],[1684,-2387,9],[1679,-2354,7],[1689,-2338,9],
    [1662,-2456,10],[1693,-2467,9],[1713,-2438,9],[1718,-2414,11],
    [1732,-2465,11],[1735,-2480,7],[1765,-2445,13],[1756,-2421,9],
    [1756,-2379,12],[1777,-2365,10],[1781,-2343,13],[1796,-2373,14],
    [1799,-2339,11],[1817,-2339,10],[1830,-2365,11],[1847,-2344,9],
    [1621,-2315,12],[1632,-2326,9],[1642,-2334,10],[1643,-2272,8],
    [1666.3,-2314.6,14.1],[1674,-2316,12],[1689,-2314,8],[1697,-2324,13],
    [1712,-2292,10],[1726,-2286,9],[1717,-2269,8],[1723,-2251,11],
    [1768,-2320,9],[1781,-2318,11],[1794,-2321,8],[1822,-2306,9],
    [1647,-2275,9],[1667,-2267,7],[1678,-2245,11],[1698,-2236,9],
    [1655,-2223,7],[1662,-2212,6],[1681,-2185,9],[1693,-2184,11],
    [1696,-2193,8],[1714,-2187,9],[1748,-2195,11],[1758,-2168,9],
    [1689,-2150,8],[1711,-2132,7],[1726,-2148,9],[1743,-2163,10],
    [1792,-2165,8],[1800,-2142,12],[1821,-2177,9],[1825,-2159,8]
  ])if(s.free(x,z))tree(s,x,z,h,x,x===1693&&z===-2184)
}
