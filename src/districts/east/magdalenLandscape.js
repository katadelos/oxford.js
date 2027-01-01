import {cherwellDecks,cherwellDeck,profile} from './magdalenLevels.js'
import {placed} from '../../core/placement.js'
import {heightAt,carriagewayHeight} from '../../landscape/terrain.js'
import {bankHeight} from '../../water/bankSurface.js'
import {material} from '../../architecture/materials.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {flags,layPaving} from '../../survey/flagstones.js'
import {parcel,path} from '../../landscape/cover.js'
import {tree,standard} from '../../landscape/trees.js'
import {rails,seat} from './collegeSports.js'
import {world} from '../../survey/southRoads.js'
import {waterWalk,ditch,grovePaths,millAvenue,orchardAvenue} from '../../survey/magdalenSurvey.js'
import {channels,signedDistance,level} from '../../water/channelLevels.js'
import {nearestBank,reaches} from '../../water/valley.js'

const ground=(x,z)=>heightAt(...world(x,z))

// OS 25-inch FB marks, including the paired approaches at the confluence
// and both older crossings by St Clement's. Profiles and joinery inferred.
const crossings=[
  [1171.1,265,1187.6,268.6,2.85,.73,collegeBridge],
  [1175,70,1194,69,2.05,.42],
  [1261,32,1263,9,1.84,.42],[1496,57,1498,36,1.76,.38],
  [1537,69,1557,72,2.14,.43],
  [1631,82,1656,75,2.17,.55],[1635,91,1659,84,1.89,.51],
  [1618,-165,1644,-166,1.84,.44],
  [1610.7,175.1,1633.4,183.81,2.19,.46],[1513.5,290.21,1525.83,312.45,2.11,.48],
  [1387,402,1395,419,1.92,.37]
]
// Historic England 1000435, entrance from New Building lawn. Three
// segmental spans, low stone parapets and an open iron gate with overthrow.
function collegeBridge(p,d,w,top){
  const stone=material('ashlar','#bba983'),cap=material('ashlar','#d4c49e'),iron='#303831'
  const span=d/3,arches=[-span,0,span].map(x=>({
    x,span:span-.9,spring:top(d/2+x)-1.31,rise:.96,stones:21
  }))
  stoneBridge(placed(p,d/2,0,0,0),{length:d,width:w,arches,wall:stone,ringWidth:.19,
    base:level-1,bed:x=>top(x+d/2)-.049,dress:['#c6b58c','#d1c098','#c7b68e','#bba983']})
  // Break the joints in the walking line. Keep a projecting course
  // below the coping at the ends where the path turns away from the gate.
  const paving=[],count=Math.round(d/1.04)
  for(let j=0;j<3;j++){
    const stagger=j===1?.5:0
    const pt=(i,row)=>{
      const x=Math.min(d,Math.max(0,d*(i-stagger)/count))
      return [x,top(x),w*(row/3-.5)]
    }
    for(let i=0;i<count+stagger;i++)
      paving.push(...pt(i,j),...pt(i+1,j),...pt(i+1,j+1),...pt(i,j+1),(i+2*j)%flags.length)
  }
  layPaving(p,paving)
  for(const k of [-1,1]){
    const v=k*(w/2-.12)
    for(let j=0;j<18;j++){
      const a=d*j/18,b=d*(j+1)/18,dy=top(b)-top(a)
      const l=Math.hypot(b-a,dy),pitch=Math.atan2(dy,b-a)
      p.box((a+b)/2,(top(a)+top(b))/2-.069,k*(w/2-.09),l-.007,.096,.295,cap,0,pitch)
    }
    for(let j=0;j<16;j++){
      const a=1.6+(d-3.2)*j/16,b=1.6+(d-3.2)*(j+1)/16
      const dy=top(b)-top(a),pitch=Math.atan2(dy,b-a),l=Math.hypot(b-a,dy)
      const u=(a+b)/2,h=(top(a)+top(b))/2
      p.box(u,h+.38,v,l+.009,.83,.27,stone,0,pitch)
      p.box(u,h+.83,v,l-.005,.116,.35,cap,0,pitch)
    }
    p.obstacle(d/2,v,d-3.2,.35)
    p.obstacle(1.6,v,.51,.51)
    p.obstacle(2.24,v*.89,1.24,.056)
    const h=top(1.6)
    p.box(1.6,h+1.2,v,.37,2.45,.37,stone)
    p.box(1.6,h+2.45,v,.51,.16,.51,cap)
    p.ball(1.6,h+2.73,v,.18,.22,.18,cap)
    for(let j=0;j<10;j++)p.box(1.67+j*.126,h+1.41,v*.89,.036,1.34,.036,iron)
    for(const l of [.92,1.83,2.02])p.box(2.24,h+l,v*.89,1.24,.056,.056,iron)
    for(let j=0;j<=8;j++){
      const t=j/8
      p.box(1.6,h+2.45+.34*(1-t*t),v*t,.052,.24,.031,iron)
    }
    for(const l of [2.32,2.58])for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8
      p.beam(1.6,h+l+.34*(1-a*a),v*a,1.6,h+l+.34*(1-b*b),v*b,.044,iron)
    }
  }
}

// The walk can sit on the riverbank mesh, above the foundation grid.
// Seat the plank on that finished tread, including at the paired turn.
function landing(a,b){
  const [x,z]=world(a,b),h=heightAt(x,z),road=carriagewayHeight(x,z,h)
  return (road!==h?road:bankHeight(x,z,h,a,b,heightAt,carriagewayHeight))+.028
}
function footbridges(s){
  const oak='#685039',rail='#998466',iron='#4a463c'
  cherwellDecks.length=0
  for(const [x,z,X,Z,w,rise,style] of crossings){
    const d=Math.hypot(X-x,Z-z),c=(X-x)/d,t=(Z-z)/d
    const base=s.level(x,z),p=placed(base,x,z,Math.atan2(-t,c),-base.height)
    const y=landing(x,z),Y=landing(X,Z)
    const top=u=>profile(u,d,y,Y,rise)
    cherwellDecks.push({x,z,d,c,t,w,y,Y,rise})
    if(style){
      style(p,d,w,top)
      continue
    }
    const spans=Math.ceil(d/2.8),n=spans*11
    for(let i=0;i<n;i++){
      const u=(i+.5)*d/n,h=top(u)
      const dy=top((i+1)*d/n)-top(i*d/n)
      p.box(u,h-.066,0,Math.hypot(d/n,dy)-.005,.132,w,i%3?rail:'#907756',0,Math.atan2(dy,d/n))
      for(const side of [-1,1])p.cyl(u,h,side*(w/2-.114),.011,.014,.006,iron,6)
    }
    // The three longitudinal timbers run right back to the bank sill,
    // beyond the two recessed newels. Turn the last board over a cross tie.
    for(const u of [.18,d-.18]){
      p.box(u,top(u)-.49,0,.32,.32,w+.18,oak)
      p.box(u,top(u)-.23,0,.27,.23,w+.08,oak)
    }
    for(const side of [-1,1]){
      const v=side*(w/2-.085)
      p.obstacle(d/2,v,d-3.2+.17,.17)
      function bearer(a,b){
        p.beam(a,top(a)-.235,v,b,top(b)-.235,v,.24,oak)
        if(side===1)p.beam(a,top(a)-.235,0,b,top(b)-.235,0,.24,oak)
      }
      bearer(0,1.6)
      bearer(d-1.6,d)
      for(let j=0;j<=spans;j++){
        const u=1.6+j*(d-3.2)/spans,U=u+(d-3.2)/spans,h=top(u)
        p.box(u,h+.54,v,.13,1.14,.13,oak)
        p.box(u,h+1.13,v,.17,.063,.17,rail)
        p.box(u,h+.093,v,.136,.082,.136,iron)
        if(j%2===0||j===spans){
          p.box(u,h-1.64,v,.2,3.25,.21,oak)
          if(side===1)p.box(u,h-.422,0,.23,.21,w+.23,oak)
        }
        if(j===spans)continue
        const H=top(U)
        bearer(u,U)
        for(const l of [.16,1.06])p.beam(u,h+l,v,U,H+l,v,.082,oak)
        p.beam(u,h+.17,v-.031,U,H+1.04,v-.031,.061,rail)
        p.beam(u,h+1.04,v+.031,U,H+.17,v+.031,.061,rail)
        p.cyl((u+U)/2,(h+H)/2+.605,v,.024,.024,.145,iron,8,0,Math.PI/2)
      }
    }
  }
}

// Sample by distance, carrying the spacing through bends in an avenue.
function along(line,step,visit){
  let u=step*.5,i=0
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[A,B]=line[j],d=Math.hypot(A-a,B-b),c=(A-a)/d,t=(B-b)/d
    for(;u<d;u+=step)visit(a+c*u,b+t*u,c,t,i++,j,u/d)
    u-=d
  }
}
function plant(s,x,z,h,species){
  // Headington 25-inch. The two flanking rows stop outside the
  // walled garden by King's Mill. Keep their stations below it.
  if(x>1684&&x<1711&&z> -166&&z< -128)return
  if(signedDistance(x,z)<.95||(nearestBank(x,z)?.distance<1))return
  for(const [line,w] of grovePaths){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[A,B]=line[i],dx=A-a,dz=B-b
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      if((x-a-t*dx)**2+(z-b-t*dz)**2<(w/2+1.05)**2)return
    }
  }
  if(species)standard(s,x,z,h,species,{spread:.75})
  else tree(s,x,z,h,1906)
}

function planting(s){
  let seed=1906
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function avenue(line,step,offset,min,range,jitter=1.6){
    along(line,step,(x,z,c,t)=>{
      const v=offset+(rand()-.5)*jitter,u=(rand()-.5)*jitter
      plant(s,x-t*v+c*u,z+c*v+t*u,min+range*rand())
    })
  }
  // HE park register 1000435. The Grove's avenues and wooded perimeter
  // contrast with the loose specimen planting in the Water Meadow.
  const grove=[[965,-44],[1070,-9],[1140,17],[1166,38],[1177,91],[1172,162],
    [1157,192],[1115,169],[1098,198],[1042,186],[1008,175],[983,143],[971,53]]
  parcel(grove,{colour:'#798846',height:.145})
  avenue(grove.slice(0,7),7.9,4,12,10,3)
  avenue([[976,-29],[1031,-6],[1110,20],[1153,41]],11,0,13,8)
  for(const [x,z,X,Z,n] of [[973,-12,982,59,3],[991,-17,1002,159,5],
    [1013,-7,1025,174,5],[1046,5,1059,186,4],[1068,14,1081,195,4],
    [1100,31,1112,161,3],[1135,48,1146,175,3]]){
    for(let k=0;k<n;k++){
      const a=x+k*5,b=X+k*5
      avenue([[a,z],[b,Z]],12+rand()*6,0,9,12,7)
    }
  }
  rails(s,[[1003,162],[1036,181],[1080,202],[1098,176]],true)
  rails(s,[[1177,75],[1178,93],[1181,117],[1185,143],[1189,169],[1189,204]],true)
  path(ditch,2.3,{colour:'#63723a',height:.44,priority:2})
  // Leave openings where the pasture meets the west and east walks.
  rails(s,ditch.slice(1,15))
  rails(s,ditch.slice(16))
  parcel(waterWalk,{colour:'#929b54',height:.22})
  for(const [x,z] of [[1275,68],[1295,55],[1302,81],[1321,76],[1339,64],[1354,80],
    [1366,66],[1383,75],[1398,90],[1419,91],[1429,75],[1462,94],[1476,71],
    [1221,105],[1239,108],[1259,98],[1322,104],[1353,115],[1376,115],[1391,114],
    [1251,133],[1286,137],[1331,145],[1369,143],[1398,153],[1431,147],
    [1269,201],[1301,189],[1330,198],[1370,181],[1398,194],[1413,174],[1434,171],
    [1242,212],[1262,222],[1345,227],[1378,206],[1393,211],[1230,247],[1256,243],
    [1284,239],[1314,239],[1342,248],[1317,259],[1315,279],[1220,310],[1250,328],
    [1320,169],[1329,172],[1318,178],[1328,181]])plant(s,x,z,9+rand()*12)
  rails(s,[[1312,180],[1317,164],[1337,169],[1331,186],[1312,180]])
  avenue([[1172,27],[1177,48],[1177,101],[1181,132],[1185,163],[1189,201]],9,0,10,11,3)
  avenue([[1165,282],[1156,300],[1142,324],[1126,351]],10,1,8,9,3)
  avenue([[1170,401],[1201,391],[1243,372],[1278,358]],15,0,7,10,4)
  avenue(waterWalk,11.3,-4.35,10,10,2.8)
  avenue(waterWalk,14.2,5.2,11,10,3.5)
  avenue([[1262,11],[1348,19],[1440,30],[1546,41]],8.5,3.8,9,10,2.8)
  avenue([[1557,83],[1548,117],[1527,154],[1495,183],[1450,218],[1410,260],
    [1350,308],[1308,344],[1256,365]],12.6,0,8,10,4)
  avenue([[1220,432],[1270,415],[1345,402],[1373,406],[1406,388],[1453,332]],10.8,0,7,9,4)
  avenue([[1320,434],[1348,423],[1375,429],[1407,414]],8.9,0,5,8,3)
  // Both flanks of the wooded mill walk, mixed plantation 1045, then
  // smaller regular fruit trees on the farm side of the dividing path.
  for(const k of [-1,1]){
    avenue(millAvenue,7.1,k*4.4,9,12,3)
    avenue(orchardAvenue,8.2,k*4.5,8,11,3)
  }
  for(let i=0;i<135;i++){
    const z=-116+rand()*173,x=1686+rand()*23-Math.max(0,z)*.37
    plant(s,x,z,6+rand()*15,i%4===0?'pine':null)
  }
  avenue([[1528,-328],[1552,-289],[1581,-257],[1601,-227],[1621,-186],[1646,-147],[1652,-110]],9,7,11,11,4)
  avenue([[1644,-216],[1657,-195],[1658,-174],[1657,-148],[1668,-127],[1666,-54]],8,0,8,11,3)
  for(let row=0;row<10;row++)for(let col=0;col<4;col++){
    const z=-98+16.5*row+col*1.6,x=1723+col*13.6-1.4*row
    plant(s,x+rand()*2,z+rand()*2,4.7+rand()*3.9,'orchard')
  }
  rails(s,[[1713,-107],[1776,-100],[1766,-30]])
  rails(s,[[1774,-21],[1761,64],[1798,57]])
  rails(s,[[1556,81],[1596,85],[1629,90]])
  rails(s,[[1536,139],[1588,161],[1613,171]])
  rails(s,[[1531,146],[1577,165],[1607,177]])
  rails(s,[[1671,93],[1710,88],[1775,75],[1817,67]])
  avenue([[1544,151],[1580,167],[1610,178]],13,4,6,6)
  avenue([[1654,101],[1641,138],[1631,171]],12,-2,7,8)
}

// Find the shore on the actual triangulated land. At confluences an
// offset from the survey line alone would plant reeds across open water.
function* margins(s){
  const sedge={colour:'#717b40',height:.39,priority:4}
  const mud={colour:'#817353',height:.026,priority:5}
  function bank(line,width,water){
    for(const k of [-1,1]){
      let strip=[]
      function finish(){
        if(strip.length>1){
          path(strip,3.1,sedge)
          path(strip,1.16,mud)
        }
        strip=[]
      }
      along(line,1.65,(x,z,c,t,i,j,f)=>{
        if(x<1096||x>1700||z< -310||z>508){finish();return}
        const r=width(line[j-1])*(1-f)+width(line[j])*f,y=water(z)
        const wet=v=>ground(x-k*t*v,z+k*c*v)<y
        let lo=r-3,hi=r+3
        if(!wet(lo)||wet(hi)){finish();return}
        for(let n=0;n<5;n++){
          const m=(lo+hi)/2
          if(wet(m))lo=m
          else hi=m
        }
        const a=x-k*t*hi,b=z+k*c*hi
        if(cherwellDeck(a,b)!==null){finish();return}
        strip.push([a,b])
        const patch=Math.sin(a*.19+b*.26)+Math.cos(x*.39-z*.18)+Math.sin(z*.13)
        if(patch<.22) return
        const h=.38+.34*patch
        for(let n=0;n<15;n++){
          const u=n*.13-.91,v=.64*Math.sin(n*7.6+i)
          const A=a+c*u-t*v,B=b+t*u+c*v,H=h*(.51+.6*Math.abs(Math.sin(i+n)))
          s.cyl(A,H*.33,B,.004,.067,H,n%3===0?'#96914a':n%3===1?'#656e35':'#76813b',
            4,.43*Math.sin(i+n*11),.4*Math.cos(n*3+i))
        }
        if(patch>2.1&&i%3===0)plant(s,a-k*t*2.1,b+k*c*2.1,2.2+patch)
      })
      finish()
    }
  }
  for(const line of channels){
    bank(line,p=>p[2],()=>level)
    yield
  }
  for(const {points,width,level} of reaches){
    yield
    if(points.some(([x,z])=>x>1100&&z> -310&&z<470))bank(points,([,,w=width])=>w/2,level)
  }
}

export function* magdalenLandscape(s){
  footbridges(s)
  yield
  planting(s)
  yield
  yield* margins(s)
  for(const [line,w] of grovePaths)path(line,w)
  // Plots 1033, 1037 and 1048. Keep the recreation grounds open.
  for(const outline of [
    [[1557,81],[1635,92],[1617,169],[1536,136]],
    [[1532,147],[1610,180],[1590,253],[1576,268],[1522,296],[1472,309],[1418,247],[1464,202]],
    [[1659,97],[1816,66],[1809,146],[1797,172],[1691,130],[1663,194],[1637,183]]
  ])parcel(outline,{colour:'#86994f',height:.081})
  // Seats face the river or the playing fields. Locations illustrative.
  for(const [x,z,yaw] of [[1291,38.2,3.04],[1432,53.5,3.03],[1529,94,1.32],
    [1351,274,.74],[1199.8,103,-1.69],[1581,87,-.13],[1580,171,-.39],[1702,92,.15]]){
    seat(placed(s,x,z,yaw,0),0,0)
  }
}
