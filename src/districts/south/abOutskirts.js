import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,lawn,gravel} from '../../landscape/cover.js'
import {bagley,townRoads} from '../../survey/abingdonApproach.js'
import {house,boundary,outbuilding,brick,red,lime,buff,stone} from '../east/oldHeadingtonFabric.js'
import {run,shell,door,opening,sash,stack,slate} from '../central/highSouthStone.js'

// Berkshire 25-inch sheets from Cold Harbour to Northcourt. Woodland
// boundaries, rides and gaps taken from the map. Heights, the species
// mix and the thinning away from the road are an interpretation.
function bagleyWood(g){
  let state=1910
  const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const ways=[]
  for(const [line,width] of townRoads)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i]
    if(Math.min(b,z)>5400||Math.max(b,z)<3050)continue
    const dx=a-x,dz=b-z
    ways.push({x,z,dx,dz,r:width/2+2.4})
  }
  function clear(a,b){
    if(Math.hypot(a+219,b-4542)<21||Math.hypot(a+11,b-5190)<23)return false
    for(const {x,z,dx,dz,r} of ways){
      const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)))
      if((a-x-dx*t)**2+(b-z-dz*t)**2<r*r)return false
    }
    return true
  }
  // Each transverse section gives the west and east edges of the wood.
  const belts=[
    [[3060,164,514],[3240,137,397],[3350,175,518],[3480,259,498],[3600,215,527]],
    [[3595,-333,-322],[3670,-536,-298],[3820,-715,-274],[3950,-980,-212],
      [4140,-833,40],[4300,-779,147],[4530,-854,188],[4710,-736,125],[4910,-568,104],
      [4980,-222,100],[5144,-110,143],[5301,-100,94]],
    [[3595,-10,538],[3660,-257,624],[3800,-271,807],[3960,-189,893],
      [4138,62,907],[4305,172,1030],[4530,210,872],[4720,145,965],
      [4920,117,927],[5168,152,874],[5305,100,813]],
    [[3685,-1223,-1051],[3874,-1374,-920],[4122,-1424,-1110],[4290,-1350,-1020],
      [4560,-1319,-1070],[4810,-1506,-1256]],
    [[4503,-1877,-1465],[4631,-1791,-1410],[4805,-1619,-1507]]
  ]
  for(const belt of belts){
    const polygon=belt.map(([z,x])=>[x,z]).concat(belt.map(([z,,x])=>[x,z]).reverse())
    parcel(polygon,{colour:'#687240',height:.14,priority:-2})
    for(let i=1;i<belt.length;i++){
      const [b,l,r]=belt[i-1],[B,L,R]=belt[i]
      for(let z=b+6;z<B;z+=21){
        const t=(z-b)/(B-b),left=l+(L-l)*t,right=r+(R-r)*t
        for(let x=left+rnd()*17;x<right;x+=20){
          const a=x+rnd()*13-6,v=z+rnd()*14-7
          if(!clear(a,v))continue
          const h=12+rnd()*12
          if(rnd()<.13)tree(g,a,v,h,0,true)
          else broadleaf(g,a,v,h,true)
        }
      }
    }
  }
  // Closer stools, standards and coppice along the turnpike verges.
  for(let j=1;j<bagley.length;j++){
    const [a,b]=bagley[j-1],[u,v]=bagley[j]
    if(b<3590||b>5200)continue
    for(let z=b;z<v;z+=7+rnd()*5)for(const side of [-1,1]){
      if(side<0&&z>4930)continue
      const x=a+(u-a)*(z-b)/(v-b)+side*(7+rnd()*9)
      if(clear(x,z))broadleaf(g,x,z,4+rnd()*13)
    }
  }
}

// The paper mills and isolation hospital at the north end are beyond
// the street frontage. Keep the open bend adjacent to the hospital.
function approach(g){
  house(913,2311,897,2283,7.2,5.32,2.72,brick,5)
  house(949,2403,927,2355,7.97,5.68,2.27,red,9)
  house(925,2349,914,2325,7.52,5.53,2.45,brick,4)
  outbuilding(929,2300,940,2320,5.61)
  house(887,2622,855,2641,7.25,5.37,2.67,brick,6)
  house(853,2643,831,2655,7.13,5.27,2.39,buff,4)
  house(798,2648,814,2638,6.75,5.14,2.63,lime,3)
  house(760,2672,774,2661,7.05,5.09,2.68,brick,3)
  for(const [x,y] of [[1023,2484],[1052,2483],[1048,2525],[1020,2546]]){
    const f=run(x,y,x+8.4,y+2.85)
    shell(f,23.8,4.16,2.32,red,slate)
    for(const k of [-1,1])opening(f,k*2.06,1.89,1.75,2.17)
  }
  house(-202,4535,-209,4518,6.63,4.9,2.37,brick,2)
  house(-3,5194,11,5192,7.4,5.23,2.74,stone,2)
  house(-380,5758,-361,5759,8.7,6.47,3.31,buff)
  house(-351,5770,-323,5771,8.22,5.27,2.77,red,5)
  house(-213,5778,-222,5802,7.29,5.09,2.83,brick,4)
  house(-364,6987,-387,6987,7.16,5.48,2.22,buff,4)
  for(const [x,z,w,h] of [[-418,5750,215,10],[-389,5818,107,11],[-202,6568,610,16],
    [-203,6634,523,14],[-1079,8146,105,10],[-603,7710,111,10]]){
    for(let j=0;j<w;j+=19.4)broadleaf(g,x+j,z+Math.sin(j)*2,h+Math.sin(j*.34)*2)
  }
}

function northcourt(g){
  // The Chestnuts and Northcourt House, the farm, beerhouse and
  // short Oxford Road rows. Street and farm roof forms provisional.
  const manor=run(-1002,8073,-972,8066)
  shell(manor,13.41,6.37,3.96,lime,slate)
  for(let i=-3;i<=3;i++){
    if(i===0)door(manor,0,1.57,2.92)
    else sash(manor,i*4,1.75,1.51,1.94)
    sash(manor,i*4,4.82,1.33,1.72)
    if(Math.abs(i)===2)stack(manor,i*4.22,10,-6.7)
  }
  house(-961,8208,-985,8215,12,7.2,3.3,buff)
  house(-984,8160,-955,8150,8.21,5.13,2.58,brick,4)
  house(-925,8153,-964,8166,7.46,5.27,2.65,stone,6)
  house(-841,8094,-801,8086,7.92,5.47,2.56,red,7)
  house(-796,8085,-764,8082,8.22,5.71,2.51,brick,5)
  house(-811,8323,-865,8330,8.1,5.19,2.2,brick,8)
  for(const [x,z,X,Z,d] of [[-884,8150,-854,8139,9],[-845,8155,-836,8179,8.4],
    [-897,8181,-864,8175,6],[-918,8199,-918,8167,8],[-871,8160,-899,8168,6],
    [-984,8080,-1011,8087,5],[-979,8054,-1002,8060,8],[-942,8200,-918,8194,6]])
    outbuilding(x,z,X,Z,d,4.2,2.63)
  boundary([[-1074,8182],[-1003,8165],[-979,8159]],1.29)
  boundary([[-981,8176],[-988,8193],[-982,8202]],1.28)
  parcel([[-1031,8062],[-974,8038],[-935,8042],[-903,8119],[-970,8141]],lawn)
  for(const [x,z,h] of [[-1041,8170,12],[-1030,8173,10],[-1009,8170,11],[-1008,8185,13],
    [-1001,8204,11],[-927,8133,12],[-940,8128,16],[-950,8107,14],[-934,8108,12],
    [-944,8079,19],[-929,8077,13],[-952,8043,12],[-918,8111,10]])broadleaf(g,x,z,h,true)
  for(const [x,z] of [[-736,8437],[-753,8490],[-770,8535],[-784,8580],[-801,8609]]){
    house(x,z,x+5,z-13,9.18,6.15,3.04,brick,2,'bay')
    tree(g,x+28,z-2,9.5)
  }
  house(-786,8958,-852,8973,7.98,5.46,2.19,red,11)
  house(-780,8892,-731,8867,7.23,5.31,2.72,brick,9)
}
function caldecott(g){
  // OS Berkshire X, Caldecott Farm & bridge, Ladygrove House,
  // nurseries, allotments and fruit trees south of the Ock.
  house(-2271,9904,-2288,9904,8.7,5.7,3.49,brick)
  outbuilding(-2298,9931,-2297,9887,11.3,4.29,3.8)
  outbuilding(-2328,9884,-2309,9884,8.54)
  outbuilding(-2278,9929,-2297,9929,5.14)
  house(-2248,9891,-2252,9911,6.64,5.29,2.46,lime,3)
  house(-2199,9881,-2171,9881,10.65,6.42,2.73,brick)
  house(-2074,9908,-2104,9908,9.1,6.61,2.59,buff)
  house(-1941,9937,-1881,9932,8.11,5.77,2.32,red,9)
  house(-2303,9976,-2320,9970,6.73,5.1,2.32,brick,3)
  outbuilding(-2306,10028,-2316,10051,7.9)
  outbuilding(-2259,10036,-2268,10057,9.5)
  parcel([[-2325,9882],[-2275,9879],[-2282,9938],[-2338,9941]],gravel)
  for(const [x,z,w,d] of [[-2153,9790,142,80],[-1960,9770,117,104],[-1798,9782,68,50]]){
    parcel([[x,z],[x+w,z],[x+w,z+d],[x,z+d]],lawn)
    for(let j=7;j<d;j+=13)for(let i=6;i<w;i+=12)tree(g,x+i+Math.sin(j+i),z+j,4.8+Math.sin(i)*.9)
  }
}
export function abOutskirts(g){
  bagleyWood(g)
  approach(g)
  northcourt(g)
  caldecott(g)
}
