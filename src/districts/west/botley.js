import {bridgeSurface} from '../../architecture/bridgeRoad.js'
import {westBridgeRoad} from './westBridgeRoad.js'
import {retain} from '../../core/placement.js'
import {bulstake} from './bulstake.js'
import {material} from '../../architecture/materials.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {run,face,pitch,wall,opening,sash,stack,brick,iron,cream,stone,slate,pi,sides} from '../../architecture/range.js'
import {crossings,binsey,decks,seacourt,causewayWalk,returnRun} from './osneyLevels.js'
import {botleyVillage} from './botleyVillage.js'
import {botleyNorth} from './botleyNorth.js'
import {botleySouth} from './botleySouth.js'
import {botleyParade} from './botleyParade.js'
import {range,works,loading,terrace} from './thomasFabric.js'
import {tree,standard} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'

const red='#9e5139',buff='#b79362',blue='#393e44'

// Ryan Cowan's Helen Road photograph, p 28. The 1905–06 houses have
// three-light upstairs sashes, canted bays with hipped caps, black coping
// and party stacks. EA 1 m DSM minus DTM gives ridges near 8 m here
// and on the Hill View side. Keep the continuous eaves across each run.
function bay(f,x,y,h){
  const b=face(f,x,0)
  b.box(0,y+h/2,.41,1.48,h,.94,brick)
  for(const [u,z,t,w] of [[0,.88,0,1.5],[-.994,.46,-.985,.996],[.994,.46,.985,.996]]){
    const g=face(b,u,z,t)
    g.box(0,y+h/2,-.057,w,h,.137,cream)
    sash(g,0,y+h*.573,w-.225,h*.65,1)
    g.box(0,y+h-.11,.094,w+.055,.164,.274,cream)
  }
  b.block(0,.44,2.33,.87,false)
  for(let i=0;i<4;i++)b.box(0,y+h+.064+.118*i,.36-i*.046,2.92-.31*i,.144,1.76-.334*i,slate)
}
function houses(a,b,A,B,n,col,garden,backDepth,front=false){
  const f=run(a,b,A,B),w=f.w/n,h=front?6.41:5.72,d=front?8.84:7.32
  const r=front?2.75:2.24
  const back=range(f,d,h,r,col)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w,k=i%2?-1:1,u=x+k*w*.284,v=x-k*w*.151
    const paint=['#284139','#60402d','#53312f','#303844'][i%4]
    f.box(u,1.22,.064,1.21,2.84,.151,cream)
    f.box(u,1.17,.161,.964,2.51,.068,paint)
    f.box(u,1.67,.209,.722,1.14,.066,'#455353')
    f.box(u,.694,.219,.71,.536,.068,'#553a2b')
    f.box(u,2.49,.13,1.42,.23,.39,cream)
    f.box(u,.05,.397,1.36,.21,.82,stone)
    f.ball(u+.32,1,.267,.062,.061,.072,'#cdaa68')
    bay(f,v,.17,2.36)
    if(front){
      bay(f,v,3.04,2.51)
      const g=face(f,v,.47)
      pitch(face(g,0,-2.09,pi/2),0,h-.79,0,5.64,3.37,2.14,slate,col)
      opening(face(g,0,.74),0,6.37,1.25,.91,2)
      for(const side of sides)g.beam(side*1.8,h-.88,.879,0,h+1.46,.879,.152,cream)
    }else{
      opening(f,v,4.28,2.1,1.6,3)
      f.box(v,4.28,.224,2.16,.081,.064,cream)
    }
    if(i%2===0){
      const t=x-w/2+.328
      stack(f,t,h+r-.24,-d/2,4,brick)
      f.box(t,h+r+.918,-d/2,1.99,.319,1.012,'#684637')
      f.cyl(t,h*.5,.16,.06,.069,h,iron,7)
    }
    if(garden){
      const width=w-1.41,m=x-k*.697
      f.box(m,.24,garden,width,.89,.255,col)
      f.box(m,.74,garden,width+.04,.151,.314,blue)
      f.block(m,garden,width,.27,false)
      f.box(x+w/2,.28,garden/2,.157,.962,garden,col)
    }
    // Projecting washhouse and yard dividers. Their partitions are inferred.
    const wing=face(back,-u,0)
    wing.box(0,2.02,1.87,2.33,5.31,3.74,col)
    wing.block(0,1.87,2.33,3.74)
    pitch(face(wing,0,1.87,pi/2),0,4.65,0,3.87,2.46,1.12,slate,col)
    for(const y of [1.46,3.66])sash(face(wing,0,3.74),0,y,.916,1.36,2)
    sash(back,-v,4.19,1.1,1.43,2)
    if(backDepth){
      back.box(-x+w/2,.371,backDepth/2,.129,1.47,backDepth,'#856f53')
      back.block(-x+w/2,backDepth/2,.129,backDepth,false)
    }
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    g.box(0,h*.5,.061,.93,h+.31,.32,col)
    g.box(0,h+.53,.074,.62,1.04,.26,col)
    g.box(0,h+1.1,.103,.72,.16,.36,cream)
    for(const j of sides)g.beam(j*d*.51,h,.11,0,h+r+.1,.11,.155,'#73503f')
  }
  return f
}

function lamps(){
  for(const [x,z] of [[-1103,288.9],[-1054,288.3],[-996,296.85],[-1020,287.7],[-1060,298.99],[-977,286.1],[-942,294.9],[-1352,273],[-1407,249.5]]){
    const lamp=site(0,0,x,z)
    lamp.cyl(0,1.74,0,.074,.116,3.71,iron)
    lamp.cyl(0,.35,0,.153,.21,.82,iron)
    lamp.cyl(0,3.91,0,.316,.19,.69,{gas:'#f1d99a'},6)
    lamp.cyl(0,4.39,0,.064,.42,.29,iron,6)
    lamp.ball(0,4.61,0,.073,.136,.073,iron)
    lamp.block(0,0,.31,.31,false)
  }
}

export function gradeBotley(){
  // The four-metre terrain samples straddle the backwater at the east
  // corner of the plot 33 store. Hold the bank up to the sill here.
  gradeTerrain(-899,349,-885,368,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    const edge=Math.max(Math.abs(a+893)-3.4,Math.abs(b-360)-5)
    return h+Math.max(0,-7.14-h)*Math.min(1,Math.max(0,1-edge/2.7))
  })
  for(const span of decks){
    const [x,z,t,w,,level,depth]=span
    const c=Math.cos(t),s=Math.sin(t),reach=w/2+38
    const half=span===binsey?5.35:7.35
    gradeTerrain(x-reach,z-reach,x+reach,z+reach,(X,Z,h)=>{
      const [a,b]=grid(X,Z),u=Math.abs((a-x)*c+(b-z)*s),v=Math.abs((b-z)*c-(a-x)*s)
      // Hold the last terrain triangle under the end course, including
      // on the skew at Binsey. Keep the earthwork back from the lasher.
      const d=u-w/2-(span===binsey?0:returnRun),margin=Math.max(0,(v-half)/(span===binsey?4:6))
      if(d>=31||margin>=1)return h
      const core=Math.max(0,Math.min(1,(-d-4.2)/(span===binsey?3.5:1.8)))
      const target=level-.016-depth*core
      const k=Math.max(margin,(d-2)/(span===binsey?21:29))
      return k>=1?h:h+(target-h)*(1-k*k*(3-2*k))
    })
  }
  // Bring the park path onto the south landing without grading the channel.
  gradeTerrain(-1180,92,-1154,117,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    const edge=Math.hypot(a+1170,b-102)
    const ramp=-6.99+.063*(b-102)
    return h+Math.max(0,ramp-h)*Math.min(1,Math.max(0,(12-edge)/9))
  })
}

// Botley sheet, milestone and mill head, c.1900. The two banks give
// the waterways. A segmental barrel over each and the parapet section
// are inferred. Keep the pier on the spit between the two streams.
const coping=stockSection('botley-coping',[[-.5,-.5],[-.388,-.5],[-.36,-.39],[-.332,-.5],
  [.332,-.5],[.36,-.39],[.388,-.5],[.5,-.5],[.5,.19],[.45,.32],[0,.5],[-.45,.32],[-.5,.19]])
export function botleyBridge(){
  const [a,b,t,length,,level]=seacourt
  const f=site(0,0,a,b,t),y=level-f.datum
  const wall=material('rubble','#aa9778'),cap=material('ashlar','#c7b693')
  const arches=[
    {x:-4.1,span:12.1,spring:y-2.34,rise:1.58,stones:37},
    {x:10.85,span:9.31,spring:y-2.23,rise:1.46,stones:29}
  ]
  stoneBridge(f,{length,width:13.39,base:y-4.68,bed:()=>y-.19,wall,arches,
    ringWidth:.42,dress:['#af997a','#b6a486','#c1ae8c','#b4a186']})
  causewayWalks(f,y,length,wall,cap)
  // The OS marks M.S. at the north edge opposite the boundary stone.
  // Set it into the parapet to leave the walk clear. Head and lettering
  // inferred from the treatment along the same road at Barnard Gate.
  const marker=face(f,-1.12,-6.295),pale='#cec1a6',ink='#413930'
  marker.box(0,y+.541,0,.734,.91,.256,cap)
  marker.cyl(0,y+.996,0,.367,.367,.256,cap,24,0,pi/2)
  marker.sign('WITNEY 10',0,y+.821,.132,.658,.143,pale,ink)
  marker.sign('OXFORD 1',0,y+.594,.132,.658,.143,pale,ink)
  marker.obstacle(0,0,.734,.256)
}
// A level stone course under each parapet, with drips at both edges
// of the jointed coping. Return the flags to the projecting end piers.
function causewayWalks(f,y,length,wall,cap){
  const half=length/2,end=half+returnRun
  f.box(0,y-.102,0,length,.176,13.39,'#897d6c')
  for(const k of sides){
    // The masonry return retains the bank under the last course of flags.
    f.box(k*(half+returnRun/2),y-1.968,0,returnRun,3.908,2*causewayWalk.edge,wall)
  }
  westBridgeRoad(f,{...causewayWalk,stations:[-end,-half,half,end],level:()=>y})
  f.footprint(0,0,length,13.39)
  for(const side of sides){
    const z=side*6.47
    f.box(0,y-.176,side*6.67,length,.187,.31,cap)
    f.box(0,y+.432,z,length,1.052,.46,wall)
    f.block(0,z,length,.46,false)
    const count=Math.round((length-1.56)/1.19),step=(length-1.56)/count
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*step
      f.box(x,y+1.042,z,step-.009,.175,.606,coping(cap))
    }
    for(const k of sides){
      const x=k*(half-.39)
      f.box(x,y+.273,z,.78,1.64,.786,wall)
      f.box(x,y+1.195,z,.91,.2,.929,coping(cap))
      f.block(x,z,.78,.786,false)
    }
  }
}

// OS plot 45 and Seven Arches on the Botley sheet. Infer segmental
// rings and projecting springers. Let each face follow its barrel.
function reliefArches([x,z,t,w,n,level]){
  const f=site(0,0,x,z,t),y=level-f.datum
  const wall=material('rubble',n===7?'#a18a6c':'#aa9677'),cap=material('ashlar','#c3b28d')
  const bay=w/n,span=bay-1.15,spring=y-1.82
  const arches=Array.from({length:n},(_,i)=>({
    x:(i+.5-n/2)*bay,span,spring,rise:1.23,stones:n===7?19:27
  }))
  stoneBridge(f,{length:w,width:13.39,base:y-4.12,bed:()=>y-.19,wall,arches,
    ringWidth:.32,dress:['#ad9878','#b9a382','#c1ad89','#b6a17e']})
  for(const k of sides)for(let i=1;i<n;i++){
    const x=(i-n/2)*bay
    f.box(x,spring-.75,6.74*k,1.13,1.42,.32,wall)
    f.box(x,spring-.079,6.79*k,1.21,.156,.44,cap)
  }
  causewayWalks(f,y,w,wall,cap)
}

// Binsey Lane. The timber bents, rail joints and compacted covering
// are inferred. Set each guard post above a cross bearer and keep the
// narrow wearing course clear of its feet.
export function binseyBridge(){
  const [a,b,angle,length,,height]=binsey
  const f=site(0,0,a,b,angle),y=height-f.datum
  const rail=retain(f,'binsey-guard'),wood='#69523f',pine='#886b4d'
  bridgeSurface(f,{stations:[-length/2,length/2],half:2.49,level:()=>y,stone:false})
  f.box(0,y-.146,0,length,.268,5.34,'#876f55')
  for(let i=-3;i<=3;i++)f.box(0,y-.48,.776*i,23.74,.41,.21,wood)
  const pitch=11.58/6
  for(let i=-7;i<=7;i++){
    const x=i*pitch
    f.box(x,y-.374,0,.22,.23,5.54,wood)
    for(const k of sides){
      // At the fork the park road cuts diagonally across the last
      // bearer. Finish that guard at the abutment, one post earlier.
      if(k<0&&i===7)continue
      const z=k*2.574
      rail.box(x,y+.31,z,.17,1.51,.17,wood)
      for(const h of [-.35,.5,1])rail.cyl(x,y+h,z+k*.092,.031,.031,.031,iron,6,0,pi/2)
    }
  }
  const abutment=material('rubble','#aa9778')
  for(const k of sides){
    f.box(k*11.58,y-2.39,0,1.42,3.42,5.68,abutment)
    f.box(k*11.58,y-.591,0,1.56,.171,5.82,stone)
    f.box(k*13.425,y-1.67,0,2.27,2.79,5.36,abutment)
    const z=2.57*k,from=-7*pitch-.087,to=(k<0?6:7)*pitch+.087
    const centre=(from+to)/2
    for(const h of [.52,1.04])rail.box(centre,y+h,z-.111*k,to-from,.124,.094,pine)
    f.obstacle(centre,z-.035*k,to-from,.248)
  }
  for(const x of [-3,0,3].map(i=>i*pitch)){
    f.box(x,y-.816,0,.31,.265,5.32,pine)
    for(const z of [-2.32,0,2.32])f.box(x,y-2.14,z,.31,2.48,.31,wood)
    for(const k of sides)f.beam(x,y-1.81,2.32*k,x,y-.94,k*1.22,.164,pine)
  }
}
export function causeway(){
  botleyBridge()
  binseyBridge()
  for(const span of crossings)reliefArches(span)
}

function causewayTrees(s){
  for(const [x,z] of [[-1906,194],[-1902,222],[-1715,211],[-1632,216],[-1570,259],[-1522,257],[-1472,224],[-1313,314]])tree(s,x,z,9,1897)
}

// OS Botley sheet: paddocks in plots 447–449 and the detached ranges
// on both sides of the old road. The wall and hedge finishes, yard
// contents and individual orchard tree positions are interpretive.
function gardens(s){
  const timber='#746049',pale='#a89172'
  function fence(a,b,A,B,hedge=false){
    const f=run(a,b,A,B),n=Math.ceil(f.w/2.4)
    for(let i=0;i<=n;i++){
      const x=f.w*(i/n-.5)
      f.box(x,.26,0,.135,1.71,.134,timber)
      if(hedge)f.ball(x,.598,.41,1.54,.741+.153*Math.sin(i),.741,i%3?'#626638':'#546038')
    }
    for(const y of [.42,.934])f.box(0,y,0,f.w,.129,.071,timber)
    f.block(0,0,f.w,.24,false)
  }
  function shed(a,b,A,B,d,h,c){
    const f=run(a,b,A,B)
    const back=range(f,d,h,d*.343,c,c===timber?'#655449':'#746151',0,c===timber?'brick':'rubble')
    if(f.w>9){
      loading(f,-f.w*.23,0,2.69,2.36)
      opening(f,f.w*.235,1.68,1.81,1.26)
      opening(back,0,1.57,1.21,1.11,2)
    }else loading(f,0,0,Math.min(2.81,f.w*.69),2.32)
    if(c===timber){
      for(let i=0;i<f.w/.27;i++)back.box(-f.w/2+.09+i*.27,h/2,.013,.241,h,.058,timber)
    }
    for(const j of sides){
      const g=face(f,f.w*j/2,-d/2,j*pi/2)
      g.box(0,h-.13,.074,d,.137,.19,timber)
      g.box(0,h+.41,.084,.66,.59,.184,'#3a3229')
    }
    return f
  }
  // Black Horse: long back wing, rear service courts and field gates.
  shed(-2006.46,246.35,-2008.55,222.22,5.33,3.62,pale)
  shed(-2029.86,221.45,-2026.5,230.41,4.17,3.22,timber)
  shed(-2044.77,245.97,-2050.28,243.31,3.49,3.64,pale)
  shed(-1969.82,250.73,-1966.98,236.49,4.24,3.79,pale)
  shed(-1959.5,250.1,-1953.39,251.37,4.26,3.44,timber)
  shed(-1978,253.88,-1974.36,257.28,5.31,3.34,pale)
  wall(-1980.2,206.2,-1968.5,221.25,1.02)
  wall(-1968.5,221.25,-1966.1,230.56,1.02)
  wall(-1975.28,226.81,-1985.4,245.82,1.11)
  wall(-1985.4,245.82,-1998,253.03,1.11)
  wall(-2002.15,249.16,-1980.11,228.39,1.04)
  wall(-1991.25,207.58,-1982.89,221.16,1.34)
  wall(-2025.64,216.64,-2015.6,248.41,1.41)
  wall(-2021.81,250.08,-1997.7,254.88,1.21)
  wall(-2037.6,228,-2043.79,213.4,1.38)
  wall(-2037.6,228,-2028.72,250.76,1.32)
  wall(-2071.21,237.77,-2062.62,246.39,1.02)
  wall(-2104.32,250.64,-2099.86,257.02,1.28)
  wall(-2109.16,254.25,-2104.22,261.21,1.28)
  wall(-2117.74,241.34,-2104.63,231.26,1.25)
  fence(-1990,264,-1966.2,277.17,true)
  fence(-2040,255,-2036,300)
  fence(-2036,300,-2085,335,true)
  fence(-2075.76,261,-2092.17,266.51)
  fence(-2092.17,266.51,-2115,277.47)
  fence(-2115,277.47,-2124,288.17)
  fence(-2124,288.17,-2090.34,336.32,true)
  fence(-2042.3,294,-2082.61,322.33)
  fence(-2182.6,315,-2146.31,328.95)
  fence(-2146.31,328.95,-2121.35,345.48)
  // Compact orchard symbol on 448, then a second belt below North
  // Hinksey Lane. Keep the intervening public footpath free.
  for(const [x,z] of [[-2097,293],[-2090,300],[-2082,294],[-2076,302],[-2064,296],
    [-2067,288],[-2054,302],[-2104,305],[-2077,312],[-2066,306],[-2135,337],
    [-2121,346],[-2140,350],[-2157,365],[-2118,355],[-2151,354],[-2161,334]]){
    standard(s,x,z,6.1+Math.abs(x%3),'orchard',{spread:.75})
  }
  // Fronts around the fork, narrow outbuildings backing onto the
  // footpaths and stables south of Seacourt House.
  shed(-2187.53,235.44,-2201,247.72,7.66,3.7,pale)
  shed(-2189.81,231.11,-2191.48,215.91,5.89,3.26,timber)
  shed(-2172.67,254.61,-2182.87,244.47,5.2,3.47,pale)
  shed(-2126.01,269.32,-2131.88,254.11,4.73,3.49,pale)
  shed(-2156.2,212.16,-2143.63,204.35,4.25,3.19,pale)
  shed(-2114.38,214.25,-2106,210.5,4.53,3.47,timber)
  shed(-2075.12,201.16,-2083.62,205.12,3.12,3.26,pale)
  shed(-2090.71,162.51,-2081.86,160.25,3.88,3.44,timber)
  shed(-2100.7,164.85,-2090.77,163.15,4.9,3.21,pale)
  // Seacourt House, OS plot 161. Stable returns enclose the yard,
  // leaving the drive open at the bend, opposite field 159.
  shed(-2221.48,142.61,-2216.79,153.48,5.12,3.91,pale)
  shed(-2205.29,129.12,-2196.76,146.01,3.01,3.48,pale)
  shed(-2243.85,145.26,-2232.19,142.2,5.16,3.26,timber)
  shed(-2186.3,262,-2198.16,271.36,5.64,3.56,timber)
  shed(-2160,279.53,-2151.21,292.11,6.43,4.06,pale)
  shed(-2084.56,359.92,-2094.45,366.9,6.19,3.98,pale)
  wall(-2179,215.6,-2177.12,226.18,1.36)
  wall(-2177.12,226.18,-2224.28,263.34,1.43)
  wall(-2201.35,275.22,-2180,253.94,1.14)
  wall(-2179.3,281.7,-2154.19,268.35,1.17)
  wall(-2126.37,209.6,-2130.18,194.51,1.11)
  wall(-2068.52,155.54,-2102,162.6,1.21)
  wall(-2078.03,158.47,-2079.14,181.26,1.4)
  fence(-1964,191.7,-2054,182.7,true)
  fence(-1951.8,188.14,-2044.32,178.9)
  fence(-1953.1,104.23,-1953.1,185.7)
  fence(-1953.1,104.23,-2058,153.71)
  // B.P. at the lasher. Post section and material inferred.
  const post=site(0,0,-1948.16,91.71,-.48)
  post.box(0,.233,0,.29,1.272,.29,timber)
  post.box(0,.797,0,.308,.062,.308,iron)
  post.obstacle(0,0,.31,.31)
  fence(-2066.4,157.1,-2090,164.22)
  fence(-2106,165.86,-2127.28,176.65,true)
  fence(-2212.12,165.17,-2238.28,162.36)
  fence(-2230.84,175.4,-2244,147.12,true)
  // Barrels and a cart in the rear yard of the Black Horse.
  const yard=site(0,0,-2014,229,-.1)
  for(let i=0;i<5;i++){
    yard.cyl(0,.34,i,.433,.37,.68,'#926039')
    yard.cyl(0,.94,i,.37,.433,.52,'#926039')
    for(const y of [.14,.55,1.05])yard.cyl(0,y,i,.441,.441,.055,iron)
  }
  yard.block(0,2,.88,5,false)
  yard.box(3,1,6,1.88,.16,3.01,timber)
  for(const k of sides){
    for(let j=0;j<4;j++)yard.box(3+k*.937,1.22+j*.169,6,.1,.152,3.29,timber)
    yard.box(3+k*.72,.837,8.76,.135,.134,4.63,timber,0,0,.26)
    const side=face(yard,3+1.18*k,5.81,k*pi/2)
    for(let j=0;j<16;j++){
      const a=j*pi/8
      side.box(.779*Math.cos(a),.793+.779*Math.sin(a),0,.104,.311,.121,iron,0,a)
      if(j%2===0)side.beam(0,.79,0,.778*Math.cos(a),.793+.779*Math.sin(a),0,.065,timber)
    }
  }
  yard.block(3,6,2.5,3.13,false)
  for(const [x,z,h] of [[-1960,178,13],[-1961,254,7],[-1930,225,8],[-1977,207.8,10],
    [-1994,228,11],[-2060,181,7],[-2053,165,11],[-2011,171,12],[-1979,176,8],
    [-2123,174,8],[-2149,211,8],[-2183,213,9],[-2192,254,9],
    [-2228,158,9],[-2196,193,11],[-2140,282,7],[-2093,277,10],[-2090,136,9],
    [-2072,245,8],[-2172,300,9],[-2162,174,10],[-2230,193,11]]){
    tree(s,x,z,h,1897)
  }
}

function village(s){
  gardens(s)
  botleyVillage()
  wall(-2204.6,201.26,-2264,223.45,1.81)
  wall(-2112,178,-2112,166,1.45,brick)
  wall(-2180,202,-2201,210.8,1.24)
  wall(-2229,198,-2294,221,1.45)
  for(const [x,z] of [[-2213,183],[-2241,147],[-2258,175],[-2266,209],[-2190,169],
    [-2088,168],[-2042,181],[-2021,239],[-2112,281],[-2153,349],[-2122,364],[-2192,294]]){
    tree(s,x,z,10,1897)
  }
  // Poplar and Elms Roads and the farm courtyard south of the turnpike.
  terrace(-2483,352,-2437,316,8,8.03,5.87,red,{bays:true,yard:17})
  terrace(-2549,272,-2506,326,11,7.94,5.68,buff,{yard:17})
  terrace(-2465,292,-2491,261,6,7.71,5.69,brick,{yard:16})
  terrace(-2247,230,-2275,241,5,8.19,5.94,red,{bays:true})
  works(-2423,372,-2448,386,6.76,4.55,5,'#a97655')
  works(-2423,401,-2418,412,7,3.69,2)
  works(-2435,427,-2442,411,8.37,4.02,3)
  wall(-2438,429,-2400,415,1.72)
  wall(-2391,346,-2319,328,1.73)
}

export function botleyWest(s){
  causeway()
  causewayTrees(s)
  botleyNorth(houses)
  botleySouth(houses,bay)
  botleyParade(houses)
  lamps()
  bulstake()
  village(s)
}
