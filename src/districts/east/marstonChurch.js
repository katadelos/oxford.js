import {plantStand} from '../../landscape/v2/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {scroll,leaf,carving} from '../../architecture/ornament/relief.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {masonry} from '../../architecture/materials.js'
import {face} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {church,ironGate} from './marstonChurchNave.js'
import {school} from './marstonChurchSchool.js'
import {stone,dress,oak,sides,pi,plot} from './marstonFabric.js'

// St Nicholas, Old Marston, 1913. OS 25-inch SP 527 088,
// parcel 72, determines the position relative to Church Lane. The 1 m
// EA surface falls about 5 m north of this plate. Use DSM minus DTM
// for the relative heights, not to shift the church away from its gates.
// HE 1181921. Compare Oxford City Council, Old Marston draft appraisal
// pp.19,36–37, south view and school from SW, and Earth L20 centred on
// [1720,-2375] at 0:90, 30:23, 130:24, 220:20 and 310:25. Omit the
// modern north extension and the Great War memorial.
const pale='#d3c7ad',weathered='#a89b84'
const ashlar='#c0b49b'
export const marstonChurchViews=[
  ['St Nicholas porch',1719.5,-2357.7,356,12],
  ['St Nicholas chancel',1744,-2369,290,9],
  ['Marston churchyard',1719.5,-2339.5,357,6],
  ['Marston National School',1742.6,-2330.7,49,8]
]

// The exposed walls change level with the lane. Keep the copings on
// individually bedded sections and a passage through both yard gates.
function wall(s,line,h,slabs=false){
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[A,B]=line[j]
    const length=Math.hypot(A-a,B-b),n=Math.ceil(length/4),w=length/n
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const f=plot(s,a+(A-a)*t,b+(B-b)*t,Math.atan2(b-B,A-a))
      masonry(f,0,h/2-.4,0,w+.017,h+.8,.46,stone)
      f.box(0,h,0,w+.024,.098,.52,pale)
      const count=Math.ceil(w/(slabs?.763:.51))
      for(let k=0;k<count;k++)f.box(w*((k+.5)/count-.5),h+(slabs?.079:.129),0,w/count-.014,slabs?.111:.18,slabs?.554:.48,
        (k+i)%3?weathered:ashlar)
      f.obstacle(0,0,w,.48)
    }
  }
}
function boundary(s){
  // The lower wall on Elsfield Road and its carved timber lintel,
  // appraisal pp.36–37. Floral relief and gate leaf details conjectural.
  const ground=[[1707.31,-2335.91],[1707.12,-2366.5],[1706.94,-2389],
    [1712.64,-2394],[1709.71,-2402.39],[1712,-2402.63],[1728.44,-2399.66]]
  const east=[[1731.72,-2397.4],[1736.7,-2389.5],[1738.27,-2381.4],
    [1738.92,-2361],[1739.61,-2336.93],[1738.25,-2336.49],[1721.08,-2335.96]]
  parcel([...ground,...east],lawn)
  wall(s,[[1717.91,-2335.73],...ground],1.06)
  wall(s,east,.92)
  const gate=retain(plot(s,1719.5,-2335.85,.048),'churchyard-lintel')
  gate.box(0,2.63,0,3.83,.31,.29,oak)
  gate.box(0,2.81,0,3.92,.099,.38,'#674d36')
  for(const k of sides){
    gate.box(1.56*k,1.01,0,.26,3.16,.31,oak)
    gate.obstacle(k*1.56,0,.28,.32)
    gate.beam(1.56*k,1.82,0,.92*k,2.59,0,.149,oak)
    gate.box(1.79*k,.42,0,.55,1.99,.58,pale)
    gate.box(1.79*k,1.49,0,.63,.175,.67,dress)
    ironGate(face(gate,1.39*k,-.73,k*pi/2),1.36,1.18)
    for(let i=0;i<3;i++){
      const x=k*(.31+i*.52)
      for(let j=0;j<5;j++)gate.ball(x+.062*Math.sin(j*2*pi/5),2.63+.062*Math.cos(j*2*pi/5),.151,.044,.044,.021,'#876647')
      gate.ball(x,2.63,.17,.032,.032,.024,'#ae8651')
    }
  }
  const back=plot(s,1730.08,-2398.53,-.603)
  for(const k of sides){
    back.box(k*1.99,.41,0,.422,2.14,.422,stone)
    back.box(k*1.99,1.54,0,.53,.188,.53,dress)
    back.obstacle(k*1.99,0,.44,.44)
  }
  ironGate(face(back,-1.89,1.01,-pi/2),1.97,1.19)
  // POX0550066: grass bank and the narrow, slightly sunk approach,
  // with a firm arris at the path. Keep the walking line open to the porch.
  path([[1719.5,-2335.12],[1719.5,-2366.42]],1.768,gravel)
  for(const k of sides){
    const x=1719.5+k*.983
    for(let i=0;i<14;i++)s.box(x,.027,-2337.31-i*2.065,.124,.134,2.053,weathered)
  }

  // POX0579348: low capped wall and short pale paled gate. Elford’s
  // opposite view, POX0579349, gives a separate braced five-bar gate
  // and a tree just behind its west post. Both leaves folded inside.
  wall(s,[[1751.57,-2336.86],[1751.13,-2337.66],[1751.29,-2342.56]],.82,true)
  wall(s,[[1753.41,-2336.75],[1769.39,-2336.31]],.84,true)
  wall(s,[[1773.12,-2336.14],[1774.6,-2336]],.82,true)
  wall(s,[[1750.82,-2351.12],[1750.54,-2358.74],[1750.13,-2369.1],
    [1759.3,-2369.1],[1759.85,-2363.23]],.73,true)
  wall(s,[[1763.27,-2361.87],[1766.21,-2361.84],[1770.04,-2361.93],[1773.14,-2336.2]],1.09)
  for(const [x,z,yaw,w,pales] of [[1752.49,-2336.8,-.044,1.84,true],
    [1771.26,-2336.22,-.047,3.719,false],[1750.91,-2349.88,-pi/2,2.39,true]]){
    const g=retain(plot(s,x,z,yaw),'school-gates')
    for(const k of sides){
      g.box(k*w/2,.454,0,.184,1.543,.184,oak)
      g.cyl(k*w/2,1.274,0,.061,.146,.104,oak,4,0,0,pi/4)
      g.obstacle(k*w/2,0,.184,.184)
    }
    const width=w-.21
    const leaf=retain(face(g,pales?w/2-.137:-w/2+.17,-width/2,pales?pi/2:-pi/2),'gate-leaf')
    for(let i=0;i<(pales?2:5);i++)leaf.box(0,.251+i*(pales?.661:.164),0,width,.074,.061,pale)
    leaf.beam(-width/2,.199,.019,width/2,.917,.019,.066,pale)
    if(pales)for(let i=-5;i<=5;i++)leaf.box(i*width/11,.58,.06,.078,.921,.053,pale)
    for(const k of sides)leaf.box(k*(width/2-.04),.553,0,.09,.999,.099,pale)
    leaf.obstacle(0,0,width,.111)
  }
  // Close boarding on the west boundary appears behind the low stone
  // wall in POX0579350. Leave the west boys' yard entrance at its end.
  for(let i=0;i<16;i++){
    const g=plot(s,1750.768-.043*i,-2351.71-1.074*i,.04-pi/2)
    for(let j=-2;j<=2;j++)g.box(j*.214,1.301,0,.206,.973,.072,oak)
    g.box(.479,1.331,.048,.097,1.179,.109,weathered)
    g.box(0,1.577,.061,1.102,.088,.067,oak)
  }
  wall(s,[[1764.6,-2354.8],[1764.41,-2361.91]],1.54,true)
}

// Five separately listed monuments, names and offsets per Old Marston
// Conservation Area Appraisal (2016), appendix to Elsfield Road. Use
// the church itself as datum. Carving and all unlisted stones inferred.
function chest(s,x,z,panel){
  const f=retain(plot(s,x,z,.07),'chest')
  f.box(0,.03,0,1.89,.45,.93,weathered)
  // The upper cover bears on the long side panels. The appraisal
  // records the missing east stone but not the date of its loss.
  for(const k of sides)f.box(0,.54,k*.338,1.71,.73,.124,stone)
  f.box(-.787,.54,0,.135,.73,.564,stone)
  if(!panel)f.box(.787,.54,0,.135,.73,.564,stone)
  f.obstacle(0,0,1.93,.95)
  f.box(0,.91,0,1.84,.096,.91,dress)
  f.box(0,1.06,0,1.98,.24,.96,ashlar)
  if(panel){
    for(const i of sides){
      f.box(i*.387,.55,.414,.654,.51,.06,pale)
      f.box(i*.387,.55,.451,.533,.39,.055,weathered)
    }
    f.box(-.871,.55,0,.07,.5,.65,dress)
    f.box(-.91,.55,0,.05,.4,.55,stone)
  }
}
function memorial(s,x,z,bannester=false){
  const f=retain(plot(s,x,z,pi/2),'memorial')
  const stonework=carving(f,{colour:ashlar,range:380})
  stonework.slab([[-.37,-.3],[-.37,.823],[-.231,.906],[-.148,.986],[0,1.035],[.148,.986],
    [.231,.906],[.37,.823],[.37,-.3]],-.09,.18,.018)
  f.obstacle(0,0,.76,.2)
  for(const k of sides){
    f.cyl(k*.319,.835,0,.106,.106,.21,pale,10,0,pi/2)
    scroll(f,{x:k*.319,y:.835,z:.108,size:.172,angle:k*pi/2,turns:1.2,range:36,colour:weathered})
    if(!bannester)for(let j=0;j<4;j++)
      leaf(f,{x:k*.304,y:.756-.094*j,z:.09,angle:pi+k*(j%2?.506:-.339),size:.144,
        colour:pale,width:.437,lobes:1,veins:false,range:32})
  }
  // John Bannester, HE 1369205, SP 52722 08854. Keep uncertain names
  // off the two c.1700 scrolled headstones with skulls and bayleaf drops.
  if(bannester){
    f.sign('1663',0,.815,.109,.38,.16,ashlar,'#6d6150')
    f.sign('JOHN BANNESTER',0,.56,.107,.66,.091,ashlar,'#70624e')
  }else{
    f.ball(0,.785,.097,.135,.132,.07,dress)
    f.box(0,.683,.113,.157,.103,.093,dress)
    for(let i=-2;i<=2;i++)f.box(i*.029,.661,.158,.021,.044,.019,pale)
    f.ball(0,.736,.163,.017,.026,.011,'#716756')
    for(const k of sides)f.ball(k*.064,.787,.159,.036,.034,.019,'#695f50')
  }
}
function graves(s){
  chest(s,1724.59,-2367.3,true)
  chest(s,1711.64,-2359.27,false)
  memorial(s,1714.7,-2362.83)
  memorial(s,1723.58,-2363.4)
  memorial(s,1722,-2354,true)
  // Irregular clusters with unoccupied strips between families. The
  // oldest stones lean at different angles. Keep the route to the
  // tower clear and reserve the gaps occupied by the listed monuments.
  for(const [a,b,rows,n] of [[1709.24,-2356,11,3],[1725,-2364.61,14,4],
    [1710,-2372,1,2],[1711,-2388,2,3],[1724,-2392,4,4]]){
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const seed=Math.round(a)+i*11+j*7
      if(seed%6===1||rows===14&&j===1&&i===0||b===-2392&&i===3&&j===0)continue
      const x=a+3.17*i+.27*Math.sin(seed),z=b+1.73*j+.19*Math.cos(seed)
      if(z< -2384&&Math.abs(x+z+2169)<2.28)continue
      if(z< -2384&&Math.abs(x-1720.3)<1.57)continue
      const f=plot(s,x,z,pi/2+.143*Math.sin(i*3+j))
      const h=.59+.103*(seed%6),c=[stone,ashlar,weathered,pale][seed%4],w=.55+.037*(seed%5)
      const lean=.089*Math.cos(seed*2)
      if(seed%8===2){
        f.box(0,0,0,.66,.46,.61,c)
        f.box(0,.25,0,.43,.12,.4,c)
        f.box(0,.73,0,.129,1.12,.144,pale,0,lean)
        f.box(-lean*.19,.95,0,.56,.131,.144,pale,0,lean)
        f.obstacle(0,0,.62,.6)
      }else{
        f.box(0,h/2-.18,0,w,h+.36,.142,c,0,lean)
        f.obstacle(0,0,w,.174)
        if(seed%4===0)f.box(-lean*h*.54,h,0,w+.092,.119,.22,dress,0,lean)
        else f.ball(-lean*h*.59,h-.038,0,w/2,.186,.074,c)
        if(seed%5===0){
          f.box(0,.038,.91,w+.14,.192,1.83,c)
          for(const k of sides)f.box(k*w*.5,.129,.91,.099,.18,1.79,ashlar)
        }
      }
    }
  }
}
function planting(s){
  // The parish history describes ancient yews, and the village school
  // history records Rothwell's 1887 burial by one. Appraisal p.36 and
  // Earth plan show the flanking columns. Keep the low sprays off
  // the walking line and the porch. The crown spreads are estimated.
  const yews=[[1715.1,-2359.63,8.27],[1723.63,-2358.16,7.44],
    [1713.89,-2348.49,8.2],[1725.98,-2350.37,9.51],[1733.52,-2387.7,7.66]]
  plantStand(s,yews.map(([a,b,height],i)=>({a,b,height,species:'yew',seed:70880+i})))
  for(const [a,b] of yews){
    const g=plot(s,a,b)
    // Fluted stems above a little bare bank of mould.
    for(let j=0;j<6;j++){
      const root=face(g,0,0,j*pi/3)
      root.beam(0,-.055,.85,0,.311,.267,.154,'#70513a')
      root.cyl(0,.147,.209,.076,.167,.452,'#604834',7)
    }
    const litter=Array.from({length:11},(_,j)=>[a+1.26*Math.cos(j*2*pi/11),b+1.154*Math.sin(j*2*pi/11)])
    parcel(litter,{colour:'#7c6a48',height:.017})
  }
  for(const [a,b,h] of [[1712,-2393,11],[1735.2,-2384.04,12.2],[1735.62,-2366.69,12],
    [1710.4,-2342.8,9.3],[1736.13,-2343.62,10.19]])broadleaf(s,a,b,h)
  for(const points of [
    [[1707.926,-2361],[1708.063,-2347]],
    [[1737.453,-2372.5],[1738.102,-2359]],
    [[1732.141,-2337.37],[1737.697,-2337.66]],
    [[1712.131,-2337.256],[1716.658,-2337.116]]
  ])laidHedge(s,points,.797,{species:'box',management:'formal',width:.681})
  for(const [x,z] of [[1712,-2389],[1732,-2392],[1736,-2354],[1716,-2346],[1723,-2341],[1711,-2361]]){
    const f=plot(s,x,z)
    for(let j=0;j<9;j++){
      const u=Math.sin(j*3)*.52,v=Math.cos(j*5)*.42,h=.17+.07*Math.sin(j)
      f.beam(u*.8,-.036,v*.8,u,h,v,.018,'#536337')
      f.ball(u,h,v,.044,.031,.047,j%3?'#d2ba63':'#d4d2a6')
    }
  }
}

export function marstonChurch(s){
  boundary(s)
  church(s)
  school(s)
  graves(s)
  planting(s)
}
