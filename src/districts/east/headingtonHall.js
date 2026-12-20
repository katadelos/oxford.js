import * as T from 'three'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {face,pi,sides,sash,opening,door,pitch,arch,pediment,oak,trim,pane,slate} from '../../architecture/range.js'

// Oxford OS 25-inch, Headington Hill. Keep the long climb from the Oxford
// gates and the two smaller Marston entrances. The upper drive branches
// to the stables before the turn to the forecourt.
const way=(w,...points)=>[points,w,false]
const circle=(x,z,r)=>Array.from({length:33},(_,i)=>[x+r*Math.sin(i*pi/16),z-r*Math.cos(i*pi/16)])
export const hallRoads=[
  way(4.94,[2397,-56],[2403,-76],[2400,-112],[2393,-157],[2393,-184],[2397,-197],[2405,-238],[2419,-295],[2432,-361],[2447,-427],[2462,-500]),
  way(2.41,[2393,-184],[2401,-183],[2409,-199],[2424,-219],[2477,-255],[2543,-306],[2615,-357],[2704,-416],[2785,-475],[2826,-500]),
  way(2.82,[2410,-258],[2422,-257],[2430,-267],[2439,-298],[2440,-342],[2448,-357],[2460,-367]),
  way(2.56,[2419,-295],[2405,-295],[2401,-302]),
  way(2.76,[2434,-370],[2414,-368],[2406,-373],[2404,-382],[2409,-389],[2438,-389]),
  way(2.51,[2454,-461],[2474,-464],[2494,-454],[2500,-449],[2516,-448]),
  way(2.4,[1852.5,-126],[1882,-126],[1988,-126],[2014,-129],[2030,-135],[2044,-145],[2076,-177],[2100,-192],[2122,-204],[2160,-205],[2191,-208],[2253,-194],[2327,-181],[2363,-179],[2393,-184]),
  way(4.35,[1907,204.8],[1904,191],[1899,177],[1901,116],[1905,81],[1914,43],[1921,8],[1933,-27],[1942,-43],[1962,-70],[1983,-94],[2023,-111],[2051,-120],[2087,-125],[2125,-126],[2178,-119],[2186,-120],[2190,-127],[2200,-145],[2210,-157],[2222,-166],[2238,-170],[2265,-168],[2298,-163]),
  way(3.72,[1850,-101],[1880,-99],[1929,-91],[1959,-92],[1983,-94]),
  way(1.85,[1780,228],[1804,228],[1825,219],[1845,207],[1878,186],[1899,177],[1940,168],[1972,159],[1994,148],[2045,118],[2076,99],[2095,83],[2103,65],[2107,50],[2121,8]),
  way(2.7,[2046,141],[2038,125],[2039,119],[2045,118],[2062,123],[2096,106],[2130,88],[2156,72],[2185,56],[2219,44]),
  way(4.65,[2381,-46],[2370,-57],[2360,-70],[2349,-82],[2316,-102],[2287,-116],[2255,-126],[2227,-129],[2205,-125],[2195,-120],[2190,-112],[2189,-101],[2190,-84],[2183,-67],[2183,-51],[2185,-34],[2191,-28],[2204,-27]),
  way(3.47,[2190,-84],[2198,-85],[2206,-94],[2209,-104],[2213,-126]),
  way(2.26,[2244.92,2],[2242,-4],[2256,-14],[2295,-25],[2319,-42],[2340,-65],[2350,-71],[2360,-70]),
  way(1.9,[2238,-170],[2238,-140],[2290,-137],[2335,-125],[2355,-115],[2387,-114]),
  way(2.24,[2178,-119],[2180,-102],[2177,-94]),
  way(1.9,[2087,-125],[2083,-108],[2061,-104],[2041,-95],[2032,-85],[2026,-66],[2031,-41],[2041,-13],[2060,37],[2095,83]),
  way(1.83,[2083,-108],[2099,-96],[2106,-77],[2103,-57],[2105,-18],[2111,19],[2121,36],[2142,46],[2177,47],[2200,40],[2211,27],[2213,-14],[2204,-27],[2170,-26],[2145,-24],[2133,-18],[2127,-7],[2121,8],[2107,28]),
  way(2.65,[2170,-26],[2174,1]),
  [circle(2175.6,9.3,8.3),2.14,false],
  way(2.12,[2177,17.4],[2179,46.9]),
  way(1.98,[2204,-27],[2220,-21],[2256,-14]),
  way(2.33,[2206,-94],[2217,-76],[2222,-49],[2229,-13],[2236,1],[2244.92,2])
]
const bath='#ceb992',light='#e3d3af',buff='#bfaa82',tile='#784535',clay='#905240',lead='#6d6b69',blue='#293945'
function site(s,x,z,t=0){return placed(s.level(x,z),x,z,t,0)}
function edge(s,a,b,A,B){
  const p=face(s,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a))
  p.w=Math.hypot(A-a,B-b)
  return p
}
// Sloped roof courses. Use the same hip mitres on the outer mansard
// and on the short pitches turning back to the stair lantern.
function course(f,w,d,h,W,D,H,c){
  const v=[]
  for(const [x,z,y] of [[w,d,h],[W,D,H]])for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]])v.push(i*x/2,y,j*z/2)
  const a=new T.BufferGeometry()
  a.setAttribute('position',new T.Float32BufferAttribute(v,3))
  a.setIndex([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7])
  const g=a.toNonIndexed()
  g.computeVertexNormals()
  const roof=new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
  roof.receiveShadow=roof.castShadow=true
  f.add(roof)
  for(const i of sides)for(const j of sides)f.beam(i*w/2,h,j*d/2,i*W/2,H,j*D/2,.124,c)
}
function body(f,w,d,h,col=bath,style='ashlar'){
  masonry(f,0,h/2-1.53,0,w,h+3.06,d,col,0,style)
  f.block(0,0,w,d)
}
function hip(f,w,d,h,r,c=tile){
  course(f,w+.44,d+.44,h,Math.max(.014,w-d),Math.max(.014,d-w),h+r,c)
  f.box(0,h+r,0,Math.max(.174,w-d),.161,Math.max(.174,d-w),c)
  f.box(0,h-.135,0,w+.371,.208,d+.371,trim)
}
function stack(f,x,z,y,col=buff){
  f.box(x,y-.55,z,1.38,3.55,.87,col)
  for(const h of [.78,1.22])f.box(x,y+h,z,1.61,.187,1.12,bath)
  for(const k of sides)f.cyl(x+k*.334,y+1.583,z,.208,.247,.608,buff,8)
}
function urn(f,x,y,z,s=1){
  f.box(x,y+.358*s,z,.526*s,.776*s,.526*s,bath)
  f.box(x,y+.754*s,z,.679*s,.118*s,.679*s,trim)
  f.cyl(x,y+.906*s,z,.113*s,.204*s,.237*s,trim,10)
  f.cyl(x,y+1.139*s,z,.336*s,.151*s,.367*s,bath,14)
  f.cyl(x,y+1.353*s,z,.378*s,.365*s,.114*s,light,14)
}
function balustrade(f,w,y,z){
  f.box(0,y-.048,z,w,.147,.357,bath)
  f.box(0,y+.568,z,w,.124,.359,light)
  const n=Math.round(w/.393)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    f.cyl(x,y+.341,z,.076,.143,.329,trim,6)
    f.cyl(x,y+.088,z,.152,.069,.134,bath,6)
  }
}
function caseWindow(f,x,y,w,h){
  f.box(x,y,.068,w+.348,h+.411,.254,light)
  f.box(x,y,.203,w,h,.056,pane)
  for(const k of sides){
    f.box(x+k*(w/2-.141),y,.257,.047,h,.071,trim)
    f.box(x,y+k*(h/2-.136),.257,w,.046,.069,trim)
    f.box(x+k*(w/2+.192),y+h/2+.021,.167,.172,.318,.177,trim)
  }
  f.box(x,y,.267,w,.084,.073,trim)
  f.box(x,y-h/2-.142,.203,w+.544,.137,.475,trim)
  f.box(x,y+h/2+.246,.215,w+.542,.162,.474,trim)
}
function pilaster(f,x,y,h){
  f.box(x,y+h/2,.109,.633,h,.344,bath)
  for(let j=1;j<10;j++)f.box(x,y+h*j/10,.292,.639,.027,.023,'#846e55')
  for(const [b,w] of [[.151,.82],[h-.376,.785],[h-.193,.949]])f.box(x,y+b,.174,w,.184,.46,trim)
}
function dormer(f,x,y,wide=false){
  const w=wide?2.433:1.297
  f.box(x,y+.697,-.023,w,1.683,1.851,light)
  opening(face(f,0,.811),x,y+.779,w-.273,1.25,wide?3:1)
  arch(face(f,0,.834),x,y+1.437,w*.593,.259,.107,.154,trim)
  f.ball(x,y+1.865,.88,.112,.166,.11,light)
}
function column(f,x,z){
  f.box(x,.419,z,.858,.626,.858,bath)
  f.cyl(x,2.796,z,.266,.326,4.283,bath,16)
  for(const y of [.69,4.723,4.912])f.cyl(x,y,z,.403,.388,.14,light,12)
  f.box(x,5.016,z,.862,.147,.862,light)
}
function terrace(f,w){
  f.box(0,-1.36,1.47,w,3.217,2.967,bath)
  f.box(0,.241,1.47,w+.158,.152,3.116,trim)
  f.box(0,5.362,1.43,w,.671,3.1,buff)
  f.box(0,5.747,1.43,w+.237,.154,3.274,trim)
  balustrade(f,w,5.885,2.922)
}
function stairs(f,x,n,length){
  const step=length/n
  for(let i=0;i<n;i++){
    const z=3.036+step*(i+.5),y=.31-.183*i
    f.box(x,y-.734,z,2.81,1.457,step+.019,bath)
    for(const k of sides)f.box(x+k*1.649,y-.413,z,.413,2.146,step+.024,trim)
  }
  for(const k of sides)for(const i of [0,Math.floor(n/2),n-1])urn(f,x+k*1.649,.965-.183*i,3.036+step*(i+.5),.763)
}
function portico(f){
  const w=6.44,d=4.486
  f.box(0,5.169,d/2,w,.854,d,bath)
  f.box(0,5.653,d/2,w+.38,.154,d+.23,trim)
  for(const k of sides){
    const x=k*2.623
    for(const z of [.411,4.036]){
      f.box(x,2.18,z,1.024,5.007,1.051,bath)
      f.obstacle(x,z,1.024,1.051)
      for(let i=0;i<=10;i++)f.box(x,.44*i,z,1.12,.33,1.125,trim)
      f.box(x,3.114,z,1.375,.21,1.325,bath)
      f.box(x,6.043,z,.721,.76,.745,bath)
      f.ball(x,6.641,z,.301,.31,.301,trim)
    }
    column(f,x+k*.455,4.551)
    const g=face(f,k*3.093,d/2,k*pi/2)
    arch(g,0,3.047,1.367,1.512,.048,.322,trim)
    balustrade(g,d,5.834,.027)
  }
  const g=face(f,0,d)
  arch(g,0,3.047,2.274,1.584,.081,.348,trim)
  g.box(0,4.638,.113,.406,.634,.481,light)
  balustrade(g,w,5.834,.04)
  door(f,0,2.33,3.614)
}
// John Thomas, 1856–58, for James Morrell. NHLE 1047044, Taunt & Co
// card 3424, and Headington History's hall_front and hall_back. Earth
// plan and obliques at 2168 -47; EA 1m DSM–DTM (ridges 14 m, north wing
// 8–9 m). Retain the 1824 house as kitchen and nursery wing.
function hall(s){
  const f=site(s,2169.86,-45.46,.094)
  body(f,19.54,19.46,10.713,buff,'brick')
  for(const [y,w,h] of [[.257,20.01,.47],[5.632,19.99,.257],[10.158,20.05,.182],[10.754,20.71,.29]])
    f.box(0,y,0,w,h,w-.06,trim)
  course(f,19.946,19.906,10.842,16.61,16.57,13.52,tile)
  course(f,16.61,16.57,13.52,12.362,12.34,14.1,tile)
  course(f,12.362,12.34,14.1,6.34,6.32,11.22,tile)
  course(f,6.34,6.32,11.22,1.236,1.22,12.241,'#97a5a4')
  f.box(0,12.235,0,1.288,.095,1.282,trim)
  const west=face(f,-9.77,0,-pi/2),east=face(f,9.77,0,pi/2),south=face(f,0,9.73),north=face(f,0,-9.73,pi)
  for(const g of [west,east,south,north]){
    for(const x of [-9.357,9.357])pilaster(g,x,5.723,4.711)
    for(let i=-12;i<=12;i++)g.box(i*.789,10.412,.255,.251,.431,.546,bath)
    balustrade(g,19.98,10.982,.152)
    const grouped=g===south||g===north
    for(let j=-2;j<=2;j++){
      if(!grouped||!(j%2))dormer(g,3.585*j,11.381,grouped&&j!==0)
      if(g!==east){
        const x=3.602*j
        if(grouped&&!(j%2)){
          for(const k of sides)caseWindow(g,x+k*1.135,7.746,.636,2.397)
        }
        if(!grouped||!(j%2))caseWindow(g,x,7.746,1.47,2.397)
        if(g!==south||j!==-1)caseWindow(g,x,2.229,1.521,3.613)
      }
    }
  }
  for(const k of sides)for(const j of sides)stack(f,k*5.632,j*5.536,14.784,bath)
  terrace(west,23.788)
  terrace(south,22.519)
  for(const k of sides){
    for(const x of [1.802,5.403,8.562,10.353])column(west,x*k,2.394)
    for(const x of [1.795,5.399,8.57])pilaster(west,x*k,5.68,4.861)
    for(const x of [2.662,3.322,8.927])pilaster(east,x*k,5.666,4.802)
    for(const x of [2.773,8.977])pilaster(east,x*k,.172,5.274)
    for(const x of [4.68,7.321]){
      caseWindow(east,x*k,7.72,1.347,2.473)
      caseWindow(east,x*k,2.681,1.349,3.009)
    }
    for(const x of [1.87,5.358,9.193])column(south,k*x,2.463)
  }
  for(const g of [west,south])for(const k of sides)balustrade(face(g,k*(g===west?11.894:11.26),1.42,k*pi/2),3,5.879,0)
  caseWindow(east,0,7.745,2.24,2.721)
  east.cyl(0,9.528,.182,.41,.41,.314,trim,16,0,pi/2)
  east.cyl(0,9.528,.363,.286,.286,.094,pane,16,0,pi/2)
  portico(east)
  for(const y of [2.401,7.761])for(const i of [-1,0,1]){
    const g=face(south,-3.603+i*1.283,i?.543:1.018,i*.69)
    g.box(0,y,-.761,1.592,3.631,1.527,bath)
    caseWindow(g,0,y,1.183,y>5?2.391:3.254)
  }
  stairs(west,0,16,7.813)
  stairs(south,1.081,9,5.681)
  const old=face(f,1.573,-19.446)
  body(old,9.68,19.571,6.67)
  hip(old,9.68,19.571,6.67,1.845)
  const side=face(old,-4.84,0,-pi/2)
  for(const k of sides){
    stack(old,k*3.114,k*6.72,9.049)
    for(const y of [1.764,4.816])for(let j=-2;j<=2;j++)sash(face(old,k*4.84,0,k*pi/2),j*3.331,y,1.071,1.542)
  }
  const end=face(old,3.072,-13.11)
  body(end,15.812,8.476,6.825)
  hip(end,15.812,8.476,6.825,2.159)
  for(const k of sides){
    const g=face(end,k*7.906,0,k*pi/2)
    for(const j of sides)for(const y of [1.917,5.032])sash(g,1.733*j,y,1.272,1.642)
  }
  const glass=face(side,4.174,2.631)
  body(glass,7.146,5.309,4.226)
  hip(glass,7.146,5.309,4.226,1.255,'#95a7a0')
  opening(face(glass,0,2.654),0,2.386,6.412,2.89,8,3)
}
// Wilkinson's two-span iron walk. NHLE 1116380 and Headington History,
// Bridge over Headington Hill (early postcard, westward, and photo 2003).
// The estate account dates completion to 1877. EA DSM deck 98.8 m OD.
function bridge(s){
  const base=s.level(2258.36,26)
  const f=placed(base,2258.36,26,Math.atan(.56),34.8-base.height)
  const scale=Math.hypot(1,.56),len=48*scale
  f.box(0,-.202,0,3.62,.402,len,'#8b8272')
  for(const k of sides){
    const g=face(f,k*1.784,0,k*pi/2)
    g.box(0,-.291,0,len,.423,.137,blue)
    g.box(0,.033,0,len,.117,.184,light)
    g.box(0,1.247,0,len,.116,.169,trim)
    const w=len/35
    for(let i=0;i<35;i++){
      const x=(i-17)*w
      g.box(x-w/2,.65,0,.107,1.24,.16,blue)
      g.box(x,.673,0,.053,1.066,.061,trim)
      g.box(x,.673,0,1.41,.058,.071,trim)
      for(const j of sides)for(const m of sides)
        g.beam(x+.652*j,.67,0,x,.67+.539*m,0,.065,trim)
      g.cyl(x,.667,.056,.152,.152,.117,buff,10,0,pi/2)
    }
  }
  for(const b of [16,22.9,35.7]){
    const z=(b-26)*scale
    masonry(f,0,-4.769,z,4.369,8.93,1.247,buff,0,'ashlar')
    f.block(0,z,4.369,1.247)
    for(const k of sides){
      f.box(2.23*k,-3.921,z,1.109,10.681,1.494,bath)
      for(let j=0;j<10;j++)f.box(2.23*k,.942-j*.686,z,1.151,.647,1.558,buff)
      f.box(2.23*k,1.408,z,1.314,.207,1.748,trim)
      f.cyl(2.23*k,1.693,z,.211,.479,.367,bath,8)
      f.ball(2.23*k,2.108,z,.262,.279,.262,bath)
    }
    f.box(0,-.571,z,5.459,.321,1.789,trim)
  }
  for(const [b,B] of [[2,16],[35.7,50]]){
    const z=((b+B)/2-26)*scale
    const d=(B-b)*scale
    masonry(f,0,-3.342,z,3.5,5.969,d,buff)
    f.obstacle(0,z,3.5,d)
  }
  // Private estate walk. Keep obstacles off both public routes under it.
  for(const k of sides){
    const g=face(f,0,k*(len/2-.315),k<0?pi:0)
    for(const j of sides){
      g.box(j*1.681,-.518,0,.597,4.387,.598,bath)
      g.box(j*1.681,1.692,0,.743,.118,.757,trim)
      g.ball(j*1.681,1.977,0,.242,.253,.242,bath)
      g.beam(j*1.465,1.157,0,0,.133,0,.058,blue)
    }
    for(let i=-9;i<=9;i++){
      g.box(i*.164,.731,0,.042,1.423,.043,blue)
      g.cyl(i*.164,1.476,0,.001,.076,.155,blue,6)
    }
    for(const y of [.116,.588,1.263])g.box(0,y,0,3.336,.099,.085,blue)
    g.obstacle(0,0,3.56,.101)
  }
}
function fence(s,points,h=1.87,col=buff){
  for(let i=1;i<points.length;i++){
    const g=edge(s,...points[i-1],...points[i])
    g.box(0,h/2-.31,0,g.w+.083,h+.62,.417,col)
    g.box(0,h,0,g.w+.09,.128,.537,trim)
    g.obstacle(0,0,g.w,.417)
  }
}
function gates(s,x,z,t){
  const g=face(s,x,z,t)
  for(const k of sides){
    for(const a of [2.73,5.21]){
      const u=k*a
      g.box(u,1.163,0,.52,3.578,.52,blue)
      for(const y of [.211,2.451,2.787])g.box(u,y,0,.708,.183,.698,blue)
      g.cyl(u,3.26,0,.244,.147,.694,'#e4c78b',6)
      g.cyl(u,3.676,0,.072,.341,.217,blue,6)
      g.obstacle(u,0,.52,.52)
    }
    for(const p of [face(g,3.961*k,0),face(g,2.64*k,-1.152,-k*pi/2)]){
      for(let i=-6;i<=6;i++){
        p.box(.173*i,1.141,0,.04,2.264,.05,blue)
        p.cyl(.173*i,2.385,0,.002,.076,.21,blue,6)
      }
      for(const y of [.214,.711,1.968])p.box(0,y,0,2.294,.085,.08,blue)
      p.obstacle(0,0,2.294,.085)
    }
  }
}
// NHLE 1229839; Headington History, Headington Hill Hall: Upper Lodge,
// George and Sarah Stone at Top Lodge in 1891. The Oxford and Dairy
// lodges follow photographs of 2011. Marston Lodge is lost; its two
// wings and gables are inferred from the gate plot on the OS.
function lodge(s,x,z,t,w,d,type){
  const f=site(s,x,z,t),top=type==='top',ox=type==='oxford'
  body(f,w,d,6.43)
  hip(f,w,d,6.485,2.113,'#665d51')
  f.box(0,3.154,0,w+.184,.201,d+.193,trim)
  for(const k of sides){
    stack(f,k*(w/2-1.033),k*1.354,8.703)
    const g=face(f,k*w/2,0,k*pi/2)
    for(const u of [-1.587,1.587])for(const y of [1.638,4.761]){
      sash(g,u,y,.902,1.627,2)
      if(y>4)arch(g,u,5.486,.579,.479)
    }
  }
  const g=face(f,0,d/2)
  door(g,top?0:-.488,1.097,2.51,blue)
  g.box(top?0:-.488,2.826,.493,2.166,.216,1.287,lead)
  for(const k of sides)for(const y of [1.588,4.768]){
    if(ox&&k===1)continue
    for(const j of sides){
      const u=w*.292*k+j*.491
      sash(g,u,y,.619,1.424,1)
      if(y>4)arch(g,u,5.415,.411,.451)
    }
  }
  if(top){
    sash(g,0,4.768,.797,1.424,1)
    arch(g,0,5.415,.478,.451)
  }
  if(ox){
    const bay=face(g,2.029,.032)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      const p=face(bay,2.17*Math.sin(a),2.17*Math.cos(a),a)
      p.box(0,2.712,-.81,1.885,7.264,1.626,bath)
      p.box(0,3.187,0,1.902,.165,.216,trim)
      p.box(0,6.375,0,2.137,.155,.477,trim)
      for(const y of [1.573,4.768])sash(p,0,y,.919,1.458,2)
      arch(p,0,5.465,.544,.418)
    }
    bay.cyl(0,7.263,0,.071,2.736,1.839,'#70604b',8)
    bay.block(0,0,4.32,4.32)
  }else if(!top)pediment(g,-w*.292,2.607,2.485,.684)
}
function farm(f,w,d,h,r,c=buff){
  body(f,w,d,h,c,c===clay?'brick':'rubble')
  pitch(f,0,h,0,w,d,r,slate,c)
  for(const k of sides){
    const g=face(f,0,k*d/2,k>0?0:pi)
    const n=Math.round(w/4.22)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      if(i%3===0){
        g.box(x,1.263,.058,2.193,3.626,.178,oak)
        for(const j of sides)g.beam(x+j,2.717,.172,x,.151,.172,.108,buff)
        arch(g,x,3.091,1.236,.265)
      }else opening(g,x,1.96,1.242,1.257,2,2)
      if(h>5)sash(g,x,h-1.42,.952,1.253,2)
    }
  }
}
function grounds(s){
  lodge(s,1914.11,186.15,.428,8.338,7.391,'oxford')
  gates(s,1903.91,194.21,.412)
  lodge(s,1869.57,-110.84,.13,9.323,6.482,'marston')
  farm(site(s,1871.094,-115.92,1.763),9.57,4.555,4.739,2.183)
  lodge(s,2360.4,-60.14,.748,8.418,7.1,'top')
  gates(s,2372.58,-54.52,.677)
  lodge(s,2049.11,135.96,.466,9.821,7.216,'dairy')
  farm(site(s,2033.91,137.21,2.027),17.87,6.189,3.701,3.062)
  farm(site(s,2059.13,130.83,.466),10.52,5.569,3.838,2.812)
  farm(site(s,2046.94,118.448,.439),11.72,4.928,3.292,2.217)
  // U around the stable court. Earth at 2313 -161, 118°/25°:
  // retain the original outer roofs but leave the modern infill open.
  const stable=site(s,2313,-160.54,-.183)
  for(const k of sides){
    farm(face(stable,-2.921,11.812*k),26.511,7.382,5.731,2.937)
    for(const x of [-9,5])stack(stable,x,11.81*k,8.955,clay)
  }
  farm(face(stable,10.52,0,pi/2),31.174,7.76,6.226,2.631)
  farm(face(stable,18.529,0),8.749,10.426,4.245,2.731,clay)
  farm(site(s,2174.17,-93.046,1.674),14.984,4.46,3.554,1.813)
  fence(s,[[2173,-101],[2157,-99],[2159,-85],[2175,-86]],2.36)
  fence(s,[[2210,-84],[2217,-7]],2.083)
  fence(s,[[2218,-3],[2220,32],[2251,17]],2.083)
  fence(s,[[1859,-97],[1842,1],[1834,61],[1822,151],[1804,194],[1793,217],[1787,221]],1.93)
  fence(s,[[1782,230],[1765,275],[1787,267],[1834,230],[1898.8,196.2]],1.864)
  fence(s,[[1909,192.3],[1957,170],[2025,139],[2039,132]],1.942)
  fence(s,[[2063,121],[2118,92],[2193,53],[2252.76,16]],2.05)
  fence(s,[[2252.76,16],[2316,-20],[2354,-42.7]],2.084)
  fence(s,[[2354,-42.7],[2368,-51]],.431)
  fence(s,[[2376.7,-57.9],[2387,-64],[2390,-99],[2383,-131],[2382,-174]],2.042)
  fence(s,[[1861,-106],[1864,-119],[1874,-122],[1984,-123],[2014,-126],[2030,-132],[2046,-142],[2078,-174],[2102,-189],[2123,-201],[2190,-205],[2253,-191],[2327,-178],[2382,-174]],1.843)
}

// Greenfield's 1880 account in Gardener's Magazine, quoted in Headington
// History's Upper Lodge article: W H Baxter's conifers, deodar avenue,
// semicircular bed with hollies and a fountain on the upper terrace.
// Scatter within the woodland belts indicated by the OS tree symbols,
// keeping the lawns, drives and principal prospects open.
function park(s){
  let q=6328
  const rnd=()=>((q=(1664525*q+1013904223)>>>0)/4294967296)
  function belt(points,step=11,scatter=4,size=1){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i]
      const n=Math.max(1,Math.round(Math.hypot(a-x,b-z)/step))
      for(let j=0;j<n;j++){
        const t=(j+.29+rnd()*.39)/n
        tree(s,x+t*(a-x)+scatter*(2*rnd()-1),z+t*(b-z)+scatter*(2*rnd()-1),size*(10+rnd()*10),q,rnd()<.38)
      }
    }
  }
  belt([[1781,260],[1812,236],[1838,225],[1879,193]])
  belt([[1796,213],[1827,153],[1839,84],[1846,22],[1858,-53],[1866,-96]])
  belt([[1878,-110],[1942,-112],[1981,-117],[2044,-133],[2106,-186],[2175,-191],[2226,-187],[2290,-177]])
  belt([[1890,168],[1895,66],[1910,8],[1931,-50],[1958,-86]])
  belt([[1910,153],[1915,79],[1930,16],[1944,-37],[1974,-79]])
  belt([[1978,152],[1966,102],[1950,4],[1952,-47]],17)
  belt([[1939,184],[1979,165],[2023,141]])
  belt([[1998,137],[2056,103],[2083,85],[2117,65],[2195,25],[2230,12]],12)
  belt([[2069,109],[2125,82],[2189,48],[2216,31]])
  belt([[1880,47],[1851,38],[1855,102],[1875,126]],17)
  belt([[2068,-115],[2103,-127],[2165,-131],[2167,-174]])
  belt([[2110,-104],[2128,-61],[2131,-16],[2137,20],[2165,36]],15,4,.83)
  belt([[2111,33],[2062,48],[2035,1],[2045,-52]],31,9)
  belt([[2032,-92],[2100,-142],[2122,-177],[2163,-144],[2173,-189]])
  belt([[2191,-191],[2206,-173],[2184,-148],[2163,-143]])
  belt([[2200,-104],[2189,-113],[2217,-138],[2244,-147],[2290,-141]])
  belt([[2231,-182],[2283,-175],[2280,-145],[2327,-130],[2367,-129],[2376,-84]])
  belt([[2234,-114],[2220,-85],[2221,-59],[2238,-26],[2255,-6],[2310,-38],[2340,-54]])
  belt([[2262,-42],[2286,-57],[2293,-86],[2324,-82]],17)
  belt([[2190,31],[2195,13],[2186,-13]],10,2,.66)
  belt([[2154,-105],[2147,-94],[2138,-74]],10)
  for(const k of sides)for(const [a,b] of [[2248,-126],[2266,-122],[2286,-116],[2304,-109],[2323,-98],[2342,-87]])
    tree(s,a-k*4.3,b+k*8.74,16+rnd()*4,0,true)
  belt([[2119,-262],[2020,-265],[1982,-268],[1901,-263],[1862,-268]],16,5,.671)
  belt([[2136,-266],[2130,-375],[2132,-456],[2229,-456],[2266,-449],[2365,-468],[2444,-482]],17,6,.622)
  belt([[2250,-376],[2254,-425],[2268,-440],[2319,-407],[2385,-411],[2430,-400]],13,4,.754)
  belt([[2314,-362],[2271,-388],[2341,-393],[2364,-372],[2384,-337]],22,7,.731)
  belt([[2392,-101],[2384,-158],[2385,-179],[2404,-267],[2413,-285]],11,3,.934)
  belt([[2404,-194],[2420,-215],[2493,-265],[2559,-314],[2644,-375],[2731,-433],[2821,-496]],11,3,.694)
  belt([[2431,-248],[2465,-270],[2527,-315],[2584,-363],[2623,-386],[2582,-453],[2550,-496]],10,4)
  belt([[2489,-281],[2462,-302],[2456,-344],[2489,-324],[2512,-353],[2538,-386],[2523,-412]],15)
  belt([[2450,-393],[2488,-391],[2465,-426],[2500,-421],[2478,-437],[2460,-444]],14,4,.836)
  belt([[2486,-475],[2507,-489],[2563,-457],[2582,-411]],12)
  belt([[2427,-274],[2431,-308],[2441,-325],[2437,-361],[2449,-402],[2462,-424]],11,3)
  const fountain=site(s,2175.6,9.3)
  fountain.cyl(0,-.281,0,4.919,4.981,1.381,bath,32)
  fountain.cyl(0,.42,0,4.676,4.676,.038,'#6b827e',32)
  fountain.cyl(0,.948,0,.249,.918,1.083,buff,12)
  fountain.cyl(0,1.679,0,1.342,.472,.421,trim,16)
  fountain.cyl(0,2.121,0,.12,.263,.592,bath,10)
  fountain.ball(0,2.487,0,.201,.226,.201,trim)
  fountain.obstacle(0,0,8.2,8.2)
  for(let i=0;i<4;i++){
    const g=face(fountain,0,0,i*pi/2)
    g.ball(0,1.297,.592,.281,.336,.29,light)
    g.ball(0,1.318,.821,.067,.103,.147,trim)
  }
  for(let i=0;i<20;i++){
    const a=(i+.5)*pi/20
    const x=2147-11.86*Math.sin(a),z=-45.74-12.76*Math.cos(a)
    s.box(x,-.044,z,2.162,.247,1.633,'#645541',a)
    for(const k of sides)s.ball(x+k*.32,.197,z+k*.287,.628,.283,.511,i%3?'#7a452d':'#b7843e')
    if(i%3===2)tree(s,x,z,3.178)
  }
  for(const k of sides)for(const z of [-16,-8,-1,21,29,37]){
    const x=2174.777+z*.096+k*5.081
    s.cyl(x,.016,z,1.646,1.657,.133,'#614f38',16)
    for(let j=0;j<8;j++)s.ball(x+1.105*Math.cos(j*pi/4),.179,z+1.105*Math.sin(j*pi/4),.414,.326,.398,j%2?'#b9a056':'#a7423e')
  }
  for(const k of sides){
    belt([[2175+k*10.58,-19],[2175+k*13.21,9],[2179+k*11,38]],7,1,.455)
    for(const z of [-9,22,35]){
      const f=face(s,2175+k*11.89,z,.085)
      f.box(0,.281,0,1.218,1.047,10.364,'#566339')
    }
  }
  const court=face(s,2192.6,-58.19,.089)
  court.box(0,-.155,0,23.6,.341,51.2,'#bca986')
  fence(s,[[2184,-34],[2191,-32],[2204,-33],[2202,-80],[2193,-79]],.858)
}

export function headingtonHall(s){
  hall(s)
  bridge(s)
  grounds(s)
  park(s)
  pullens(s)
}

// Headington History, Pullen's Lane: Brockless Cottage maps 1876/1898,
// The Croft and The Pullens (1898 extracts); Elmgate Cottage and the
// Fairfield photograph by Arpad Turmezei of the mid-1960s. EA 1m
// profiles at 2394 -370 and 2515 -454 give 10–11 m ridges. The lost
// garden elevations, tile hanging and planting are interpretations.
function crossWing(f,x,z,w,d,h,r,col,roof){
  const p=face(f,x,z,pi/2)
  body(p,d,w,h,col,col===buff?'rubble':'brick')
  pitch(p,0,h,0,d,w,r,roof,col)
  const g=face(f,x,z+d/2)
  for(const k of sides)g.beam(k*(w/2+.167),h-.114,.166,0,h+r+.216,.166,.171,col===buff?trim:oak)
  return g
}
function pullens(s){
  // Pullen's elm was cut back in 1894. Taunt photographed the remains
  // after the fire of 13 October 1909 (Headington History, Joe Pullen's Tree).
  s.cyl(2381.61,1.061,-172.26,.769,1.142,2.583,'#624431',10)
  s.cyl(2381.61,2.358,-172.26,.563,.593,.073,'#30251c',8)
  s.obstacle(2381.61,-172.26,1.723,1.723)
  // Brockleaze and the earlier barn.
  const b=site(s,2391.87,-297.3,1.431)
  body(b,10.46,12.29,5.089,buff,'rubble')
  pitch(b,0,5.089,0,10.46,12.29,3.779,slate,buff)
  const g=face(b,0,6.145)
  door(g,-.326,1.165,2.379,blue)
  const wing=crossWing(b,-3,3,4.993,9,5.371,3.18,buff,slate)
  for(const h of [1.461,4.128])opening(wing,0,h,2.103,1.43,3)
  opening(g,2.511,1.487,1.987,1.417,2)
  const dorm=crossWing(g,2.512,-.926,2.206,2.631,4.646,1.611,buff,slate)
  sash(dorm,0,4.178,1.156,1.267)
  for(const x of [-3.426,1.43,3.686])stack(b,x,.936,8.713,clay)
  const barn=site(s,2406.62,-315.33,-.121)
  body(barn,18.94,6.537,2.831,buff,'rubble')
  pitch(barn,0,2.831,0,18.94,6.537,2.664,slate,buff)
  for(let i=-2;i<=2;i++)opening(face(barn,0,3.265),i*3.537,1.628,1.423,1.121,2)
  const elmgate=site(s,2422.8,-259.7,-.411)
  body(elmgate,8.064,5.794,2.85,clay,'brick')
  pitch(elmgate,0,2.85,0,8.064,5.794,2.719,tile,clay)
  const entry=crossWing(elmgate,-1.553,1.163,4.163,5.549,2.866,2.364,clay,tile)
  door(entry,0,1.044,2.341)
  opening(face(elmgate,0,2.891),2.014,1.578,1.845,1.258,3)
  stack(elmgate,.466,-.762,5.976)
  // Markby's The Pullens (1879–80), now lost. Steep tiled roof, upper
  // storey hung with tiles, clusters of tall stacks and a low verandah.
  const p=site(s,2470.231,-360.582,-.755)
  body(p,15.79,11.72,6.255,clay,'brick')
  p.box(0,4.927,0,15.98,2.721,11.96,'#864733')
  hip(p,15.81,11.89,6.329,5.491,slate)
  const bay=crossWing(p,-5.151,3.12,5.535,9.86,6.193,3.664,clay,slate)
  for(const y of [1.872,5.433])opening(bay,0,y,3.102,2.241,4,2)
  const front=face(p,0,5.993)
  opening(front,.057,1.875,3.94,2.316,5,2)
  door(front,4.662,1.357,2.613)
  front.box(4.643,2.771,1.046,5.232,.174,2.453,slate,0,0,.372)
  for(const k of sides)front.box(4.643+k*2.184,1.023,2,.164,2.754,.172,oak)
  for(const x of [-.573,2.568,5.779]){
    const v=face(front,x,-.396)
    v.box(0,5.98,-.169,1.86,1.862,1.194,clay)
    hip(v,1.821,1.26,6.916,.858,slate)
    opening(face(v,0,.443),0,5.579,1.33,1.828,2)
  }
  for(const [x,z] of [[-5,0],[-1,2.28],[4.31,-1],[6.04,1.927]]){
    p.box(x,9.33,z,1.354,6.737,.953,clay)
    stack(p,x,z,12.75,clay)
  }
  farm(site(s,2459.19,-376.302,-.815),15.92,5.436,4.33,2.413,clay)
  // Professor Vines's house, Harry Wilkinson Moore 1889/90.
  const v=placed(s.level(2394.727,-371.731),2394.727,-371.731,1.604,.53)
  body(v,27.986,11.769,6.503,clay,'brick')
  pitch(v,0,6.503,0,27.986,11.769,4.462,tile,clay)
  for(const k of sides){
    const q=crossWing(v,k*10.723,.825,6.92,12.333,6.103,4.003,clay,tile)
    for(const y of [1.914,4.959])opening(q,0,y,3.106,1.814,3,3)
    stack(v,k*8.47,.632,11.474,clay)
    for(const y of [1.7,4.892])opening(face(v,0,5.892),k*4.919,y,2.753,1.823,4,3)
  }
  door(face(v,0,5.894),0,1.739,2.65,oak)
  v.box(0,3.179,6.521,3.301,.136,1.637,slate,0,0,.283)
  const over=crossWing(v,0,4.138,3.892,3.651,6.304,2.813,clay,tile)
  opening(over,0,4.947,1.766,1.829,2,3)
  // The Croft, Paul Willert, 1881–82.
  const c=site(s,2515.635,-454.432,.23)
  body(c,30.183,9.565,6.878,clay,'brick')
  pitch(c,0,6.878,0,30.183,9.565,3.727,tile,clay)
  for(const k of sides){
    const q=crossWing(c,k*11.669,.112,6.746,12.212,6.67,3.533,clay,tile)
    const end=face(c,k*15.093,.114,k*pi/2)
    for(const y of [1.836,5.031]){
      for(const j of [-1,0,1])sash(end,j*3.787,y,1.137,1.635,2)
    }
    end.box(0,3.325,.019,12.24,.176,.157,'#b47550')
    end.box(0,6.572,.069,12.241,.221,.264,oak)
    for(const y of [1.851,5.071])for(const j of [-1,0,1])sash(q,1.221*j,y,.766,1.596,2)
    stack(c,k*9.816,.323,11.433,clay)
    for(const j of [4.115,6.729])for(const h of [1.868,5.213])sash(face(c,0,4.792),k*j,h,1.167,1.743,2)
  }
  for(let i=-4;i<=4;i++)for(const y of [1.836,5.031])
    sash(face(c,0,-(Math.abs(i)>=3?6:4.786),pi),3.168*i,y,1.189,1.635,2)
  const mid=crossWing(c,0,2.358,5.801,7.771,7.277,3.321,clay,tile)
  for(const x of [-1.421,0,1.421])sash(mid,x,5.309,.941,1.745,2)
  door(mid,0,1.501,2.879)
  farm(site(s,2547.663,-458.391,.214),10.461,5.433,3.423,2.176,clay)
  farm(site(s,2567,-465.7,.297),8.54,5.116,3.192,2.041)
  const cottage=site(s,2480.787,-492.992,-.391)
  body(cottage,14.326,6.443,4.081,clay,'brick')
  pitch(cottage,0,4.081,0,14.326,6.443,2.865,tile,clay)
  for(const x of [-4.91,-2.421,2.524,4.844])sash(face(cottage,0,3.227),x,1.772,1.157,1.633,2)
  door(face(cottage,0,3.227),0)
  fence(s,[[2386,-199],[2405,-283],[2410,-296]],1.419)
  fence(s,[[2412,-302],[2418,-330],[2424,-367]],1.526)
  fence(s,[[2438,-282],[2489,-299],[2534,-321],[2580,-354]],1.368)
  fence(s,[[2330,-324],[2398,-318]],.934)
  fence(s,[[2455,-414],[2541,-321]],.873)
  fence(s,[[2454,-469],[2515,-505]],1.186)
  for(const [x,z,h] of [[2406,-396,12],[2397,-340,13],[2418,-349,11],[2422,-396,8],[2489,-467,9],[2484,-433,8],[2468,-339,10],[2477,-340,8],[2436,-440,12]])tree(s,x,z,h)
}
