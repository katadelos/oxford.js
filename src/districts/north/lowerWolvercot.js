import {wallBox} from '../../architecture/letterBoxes.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'
import {run,face,opening,door,pitch,slate,pi,trim,iron,oak,sash,stack,arch,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {barn,boundary,house,inn,range,rubble,lime,stoneSlate,thatch,tile,brick} from './wolvercotHouses.js'
import {lancet} from './wolvercot.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {lowerPool} from '../../survey/godstow.js'
import {placed} from '../../core/placement.js'
import {facade} from '../../core/facade.js'

// Lower Wolvercot c.1910, before the 1955 mill rebuild. Oxford City
// Council, Modern Oxford 1800–1950, p.51, SP48720971. OS 25-inch mill
// island, footbridges, gasworks and house yards. The later photograph
// (Wolvercote History Society, Mill 1970) is evidence for the setting
// only. Machine house roof sections, brick stack and vents inferred.
export function gradePaperMill(){
  // The 4 m bed grid pulls the narrow store island down into both
  // channels. Retain its plinth at the dry bank level measured to
  // the north, allowing the ground to fall away outside the walls.
  gradeTerrain(-2320,-3220,-2286,-3196,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a+2303,v=b+3203
    const edge=Math.max(Math.abs((4*u+v)/Math.sqrt(17))-12.4,
      Math.abs((4*v-u)/Math.sqrt(17)+4.15)-4.15)
    const t=Math.max(0,Math.min(1,(3-edge)/2.1))
    return h+t*Math.max(0,-5.28-h)
  })
}

function mill(){
  function shop(a,b,A,B,d,h,n,wall=brick){
    // The long ranges cross the leat. Take their sill from dry land
    // instead of the submerged midpoint, with stonework to the bed.
    const axis=run(a,b,A,B),level=Math.max(-5.01,axis.height)
    const f=placed(axis,0,0,0,level-axis.height)
    f.w=axis.w
    f.sill=level
    const base=lowerPool-level-1.54,back=face(f,0,-d,pi)
    const bond=wall===brick?'brick':'rubble'
    masonry(f,0,(h+base)/2,-d/2,f.w,h-base,d-.32,wall,0,bond)
    f.block(0,-d/2,f.w,d)
    pitch(f,0,h,-d/2,f.w,d,d*.31,slate,wall)
    for(const s of [f,back]){
      s.cut=facade(s,f.w,h,base,(...box)=>masonry(s,...box,wall,0,bond))
      s.box(0,h-.12,.083,f.w+.14,.11,.19,iron)
      s.box(0,.16,.048,f.w,.24,.13,'#ac9780')
    }
    for(const s of [f,back])for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i===1&&s===f){
        s.box(x,1.58,.058,2.76,3.63,.137,oak)
        s.box(x,3.46,.14,3.31,.24,.28,trim)
        for(const k of [-1,1])s.beam(x,3.16,.14,x+k*1.23,.21,.14,.11,'#89694d')
      }else opening(s,x,1.98,1.9,2.26,3,3)
      if(h>6)opening(s,x,h-1.8,1.87,2.32,3,3)
      s.box(x+f.w/n/2-.14,h/2,.058,.34,h,.27,wall)
    }
    for(const k of [-1,1]){
      const g=face(f,k*f.w/2,-d/2,k*pi/2)
      for(const x of [-d*.24,0,d*.24])opening(g,x,2.08,1.49,2.33,3,3)
      opening(g,0,h+.44,1.25,1.14,2,2)
    }
    return f
  }
  const wetEnd=shop(-2315,-3222,-2255,-3210,10.18,7.31,14,rubble)
  const machinery=shop(-2313,-3232,-2253,-3220,9.8,5.5,14)
  machinery.box(0,8.61,-4.9,53,.88,2.2,'#665d50')
  pitch(machinery,0,9,-4.9,53,2.3,.62,slate,rubble)
  for(const k of sides)for(let i=-10;i<=10;i++){
    machinery.box(i*2.5,8.62,-4.9+k*1.11,2.25,.58,.058,'#383837')
    for(const dy of [-.17,0,.17])machinery.box(i*2.5,8.64+dy,-4.9+k*1.16,2.27,.069,.13,'#846f5e',0,0,.38*k)
  }
  // The tail race emerges under the wet end. Recessed arch heads,
  // iron bars and retaining courses are an interpretation.
  for(const x of [-8.7,-5.24]){
    const y=lowerPool-wetEnd.sill
    wetEnd.box(x,y+.12,.184,3.11,1.63,.14,'#292622')
    arch(wetEnd,x,y+.36,1.54,.76,.28,.31,rubble)
    for(let i=-4;i<=4;i++)wetEnd.box(x+i*.31,y+.34,.271,.065,1.22,.09,iron)
    for(const k of sides)masonry(wetEnd,x+k*1.54,y-.42,.19,.34,1.65,.45,rubble)
  }
  shop(-2311,-3268,-2311,-3248,11.7,8.47,5)
  shop(-2307,-3284,-2307,-3268.4,10.2,5.31,4,rubble)
  shop(-2292,-3241,-2290,-3256,6.6,4.94,3,rubble)
  shop(-2252,-3240,-2250,-3250,11.7,5.2,3,rubble)
  // Jackson's Oxford Journal, 11 Oct 1890, 6c (Oxfordshire Buildings
  // Index, Wolvercote). The detached eastern range fits Symm's 80 × 40
  // foot red-brick machine room. Identification and roof lights inferred.
  const room=shop(-2233,-3217,-2227.5,-3240.75,12.19,5.83,6)
  for(const k of sides)for(let i=-2;i<=2;i++){
    const z=-6.095+k*3.16,angle=k*Math.atan(.62)
    room.box(i*4,7.79,z,2.71,.082,3.85,'#526365',0,0,angle)
    for(const j of [-2,-1,0,1,2])room.box(i*4+j*.68,7.86,z,.052,.081,3.93,iron,0,0,angle)
  }
  const store=shop(-2315,-3206,-2291,-3200,8.3,5.39,6,rubble)
  // Timber hoist at the downstream gable with a sheltered loft door.
  const loft=face(store,store.w/2,-4.15,pi/2)
  for(const k of sides){
    loft.box(k*.59,4.2,.12,1.16,2.3,.118,oak)
    for(const h of [3.3,5.1])loft.box(k*.56,h,.21,1.08,.087,.07,iron)
    loft.beam(k*1.11,5.42,.09,k*.91,6.07,1.48,.153,oak)
  }
  loft.box(0,6.16,1.29,.23,.23,2.9,oak)
  loft.cyl(0,5.93,2.52,.18,.18,.14,iron,12,pi/2)
  loft.box(0,4.54,2.63,.035,2.91,.04,iron)
  const chimney=run(-2281,-3260,-2275,-3260)
  masonry(chimney,0,2,0,4.28,6,4.28,brick,0,'brick')
  chimney.block(0,0,4.3,4.3)
  chimney.cyl(0,18,0,1.12,1.91,27,'#8d513c',16)
  for(const h of [5.6,26.2,30.8,31.4]){
    const r=2.17-h*.026
    chimney.cyl(0,h,0,r,r,.41,h===26.2?'#d2b797':'#704238',16)
  }
  chimney.cyl(0,31.66,0,1.02,1.02,.14,iron,16)
  for(const row of [[-2277,-3251,-2278.4,-3241,9],[-2259,-3264,-2249,-3265,6.5],
    [-2240,-3250,-2242,-3259.5,4.7],[-2246,-3279,-2238,-3280,6],[-2210,-3268,-2193,-3270,7],
    [-2273,-3284,-2244,-3289,5],[-2283,-3206,-2271,-3203,6]])barn(...row)
  const gas=run(-2301,-3298,-2291,-3298)
  gas.cyl(0,1.84,0,4.11,4.11,4.6,'#504d45',24)
  gas.obstacle(0,0,8,8)
  for(let i=0;i<10;i++){
    const t=i*pi/5,T=t+pi/5
    const x=4.41*Math.sin(t),z=4.41*Math.cos(t)
    gas.box(x,2.85,z,.19,6.7,.19,iron)
    for(const y of [2.6,5.98])gas.beam(x,y,z,4.41*Math.sin(T),y,4.41*Math.cos(T),.106,iron)
  }
  // Leave the mill cart entrance open. Brick piers, stone caps and the
  // folded timber gates are inferred from the width between buildings.
  const entry=run(-2282,-3194.5,-2277,-3197.5)
  for(const k of [-1,1]){
    const x=k*3
    masonry(entry,x,.91,0,.67,3.04,.67,brick,0,'brick')
    entry.obstacle(x,0,.67,.67)
    entry.box(x,2.5,0,.85,.19,.85,trim)
    entry.box(x,2.65,0,.72,.14,.72,rubble)
    for(const y of [.22,1.43])entry.box(x,y,-1.57,.1,.118,2.46,oak)
    entry.beam(x,.22,-.34,x,1.43,-2.8,.119,oak)
    for(let j=0;j<18;j++)entry.box(x+.08,.86,-.42-.135*j,.066,1.43,.115,'#586052')
    entry.obstacle(x,-1.57,.22,2.46)
  }
  parcel([[-2294,-3309],[-2252,-3301],[-2230,-3268],[-2201,-3269],[-2207,-3191],[-2289,-3195],[-2288,-3244]],gravel)
}

// Jackson's Oxford Journal, 16 Oct 1886, 8b, indexed under Wolvercote.
// Martin and Hutchins, pale brick, stone dressings and blue slates.
// The ridge runs down the plot (EA DSM). The 25-inch shows the small
// projection on the north gable. Lancets and lettering inferred.
function chapel(){
  const f=run(-2138.4,-3122.5,-2136.6,-3109.3)
  const buff='#d5c6aa',blue='#525a6b',d=7.74,h=4.57,rise=2.87
  masonry(f,0,h/2-.81,-d/2,f.w,h+1.62,d,buff,0,'brick')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,rise,blue,buff)
  for(const k of sides){
    const side=face(f,0,k>0?0:-d,k>0?0:pi)
    for(const x of [-4.8,-1.6,1.6,4.8])lancet(side,x,1.19,.59,2.1)
    side.box(0,h-.14,.082,f.w,.12,.18,blue)
    for(const x of [-6.24,-3.2,0,3.2,6.24]){
      masonry(side,x,1.55,.14,.49,4.2,.39,buff,0,'brick')
      side.box(x,3.71,.14,.61,.17,.55,trim,0,0,.28)
      side.box(x,.68,.14,.6,.19,.51,trim)
    }
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const j of sides){
      end.beam(j*(d/2+.1),h,.09,0,h+rise+.1,.09,.2,trim)
      lancet(end,j*2.5,1.18,.51,2.03)
    }
    for(const j of [-1,0,1])lancet(end,j*.91,4.39,.34,j?1.03:1.63)
  }
  const front=face(f,-f.w/2,-d/2,-pi/2)
  masonry(front,0,1.1,.85,3.07,3.44,1.75,buff,0,'brick')
  pitch(face(front,0,.88,pi/2),0,2.81,0,1.91,3.16,1.16,blue,buff)
  front.block(0,.85,3.07,1.75)
  const porch=face(front,0,1.75)
  door(porch,0,1.54,2.12,oak)
  for(const k of sides)porch.beam(k*.94,2.18,.19,0,3.02,.19,.19,trim)
  porch.sign('BAPTIST CHAPEL',0,2.53,.23,1.72,.27,trim,oak)
  front.box(0,1.36,1.98,.044,1.88,.048,iron)
  path([[-2139,-3146],[-2134.8,-3137],[-2134.8,-3124]],1.87)
}

// Nos 126 and 130 Godstow Road. NHLE 1116394 and 1047309, read with
// the OS plot boundaries and EA roof sections. The former has two C19
// sashes, a four-light dormer and masonry stacks with brick shafts.
// The latter's present bays and dormers are later alterations. Its
// low range and narrow return use conjectural casements and sign.
function villageInns(){
  house(-2160,-3195.7,-2151.6,-3196.08,6.3,1,4.56,rubble,stoneSlate)
  const hart=range(-2151.5,-3196.1,-2140,-3196.6,6.3,5.12,3.02,rubble,tile)
  door(hart,0,1.12,2.29,'#414536')
  for(const k of sides){
    sash(hart,k*3.45,1.45,1.46,1.77)
    opening(hart,k*3.45,4,1.34,1.32,2,1)
    for(const y of [1.43,3.94])opening(hart.back,k*2.97,y,1.28,1.23,2)
    masonry(hart,k*5.09,7.27,-3.15,1.24,2.65,1.33,rubble)
    stack(hart,k*5.09,8.54,-3.15,2,brick)
    hart.box(k*5.09,8.49,-3.15,1.43,.19,1.51,trim)
  }
  const dormer=face(hart,0,-.48)
  dormer.box(0,6.13,-.72,2.43,1.37,1.44,lime)
  opening(dormer,0,6.14,2.09,1.04,4,1)
  dormer.box(0,7.03,-.77,2.71,.15,2.07,tile,0,0,.23)
  inn(hart,'WHITE HART',2.94)
  const lion=range(-2162,-3180,-2177.7,-3179.28,6.82,3.13,3.33,rubble,stoneSlate)
  for(const x of [-6.1,-2.87,.57,4.85])opening(lion.back,x,1.44,1.5,1.38,3,1)
  for(const k of sides){
    stack(lion,k*6.86,6.31,-3.41,2,brick)
    const end=face(lion,k*lion.w/2,-3.41,k*pi/2)
    opening(end,0,4.05,1.01,.98,2,1)
    opening(end,0,1.51,1.64,1.34,3,1)
  }
  const tap=range(-2162.22,-3185,-2169.18,-3184.68,4.98,3.3,2.31,rubble,stoneSlate)
  door(tap,0,1.11,2.14,'#5d3c2a')
  for(const k of sides)opening(tap,k*2.12,1.49,1.58,1.36,3,2)
  const green=face(tap,-tap.w/2,-2.49,-pi/2)
  opening(green,0,1.53,1.65,1.34,3,2)
  opening(green,0,3.97,.76,.77,2,1)
  for(const k of sides){
    green.box(k*1.24,1.54,.13,.45,1.41,.1,'#4f5c49')
    for(const y of [1.06,2.02])green.box(k*1.19,y,.19,.34,.052,.035,iron)
    green.box(k*1.13,.05,.51,.18,.76,.41,oak)
  }
  green.box(0,.46,.51,2.82,.092,.51,'#836849')
  green.obstacle(0,.51,2.82,.51)
  inn(tap,'RED LION',2.78)
  opening(lion,5.5,1.47,1.63,1.45,3,1)
  door(lion,2.24,1.03,2.09)
  path([[-2179,-3186],[-2174,-3184],[-2172,-3179]],2.74)
  // The court ends short of the lane along the east side of plot 155.
  boundary([[-2161.4,-3172.5],[-2155,-3172.3]],.77)
  boundary([[-2152.3,-3172.2],[-2149.4,-3172],[-2150.1,-3140.3]],.77)
  parcel([[-2161.8,-3185],[-2152,-3185.4],[-2151,-3173],[-2161.1,-3173]],gravel)
}

// The 25-inch shows communicating back yards and detached pairs of
// tiny outbuildings south of the High Street. The pale walls and low
// gates follow the village vocabulary in WLHS Upper1 (1917, looking
// east along Godstow Road). Openings and outbuilding uses inferred.
function cottageCourts(){
  for(const [x,y,w,bearing] of [[-2239.2,-3161.7,3.7,.27],[-2231.8,-3159.9,2.49,.23],
    [-2217.6,-3172.4,2.3,-.09],[-2210,-3172.6,3.1,-.1],[-2200.9,-3172.8,3.62,-.12],
    [-2197.7,-3155.6,3.74,-.17],[-2191.4,-3156.7,3.4,-.15]]){
    const f=run(x-Math.cos(bearing)*w/2,y-Math.sin(bearing)*w/2,
      x+Math.cos(bearing)*w/2,y+Math.sin(bearing)*w/2)
    masonry(f,0,.81,0,w,2.42,1.93,rubble)
    f.block(0,0,w,1.93)
    pitch(f,0,2.01,0,w,1.98,.62,tile,rubble)
    for(const k of sides){
      const u=k*w*.24
      f.box(u,.78,1,.81,1.91,.12,k<0?'#665745':'#565545')
      for(const h of [.24,1.32])f.box(u,h,1.08,.76,.09,.056,oak)
      f.box(u,1.53,1.076,.33,.086,.05,iron)
    }
  }
  boundary([[-2220,-3173],[-2218.9,-3154.5],[-2187,-3158.5],[-2190.5,-3176]],.84)
  boundary([[-2188,-3170],[-2185,-3169],[-2183.8,-3169.3]],.89)
  boundary([[-2181.1,-3169.96],[-2177,-3171],[-2176,-3163],[-2187.6,-3161.3]],.89)
  boundary([[-2240,-3159.9],[-2229.4,-3157.5]],.73)
  parcel([[-2189,-3176],[-2179,-3178],[-2176,-3163],[-2187,-3161]],gravel)
  path([[-2179,-3186],[-2179.7,-3173],[-2186,-3166]],1.27)
  parcel([[-2218.4,-3170],[-2192,-3173],[-2188.6,-3160],[-2218,-3155]],lawn)
  path([[-2217,-3170],[-2207,-3167],[-2190,-3169]],.93)
  // The low cross fence leaves a pedestrian gap to the rear orchard.
  const fence=run(-2231,-3154,-2226,-3154.4)
  for(let i=0;i<=4;i++)fence.box(fence.w*(i/4-.5),.38,0,.11,1.39,.11,oak)
  for(const h of [.27,.71])fence.box(0,h,0,fence.w,.107,.075,'#867158')
  fence.obstacle(0,0,fence.w,.11)
}

// W on the 25-inch denotes wells in the courts and roadside closes.
// The kerb, winding drum and bucket are interpretations.
function well(a,b){
  const f=run(a-1,b,a+1,b)
  f.cyl(0,.11,0,.77,.83,1.11,rubble,12)
  f.cyl(0,.7,0,.86,.86,.16,trim,12)
  f.cyl(0,.79,0,.64,.64,.025,'#292922',12)
  f.obstacle(0,0,1.6,1.6)
  for(const k of [-1,1])f.box(.69*k,1.3,0,.12,1.27,.14,oak)
  f.cyl(0,1.68,0,.15,.15,1.25,'#856947',12,Math.PI/2)
  f.beam(-.96,1.68,0,.93,1.68,0,.068,iron)
  f.beam(.93,1.68,0,.93,1.42,.18,.043,iron)
  f.beam(.93,1.42,.18,1.12,1.42,.18,.043,iron)
  f.cyl(0,1.24,.14,.014,.014,.89,'#998059',6)
  f.cyl(-.38,.19,.98,.168,.114,.39,oak,10)
}

// NLS plots 191 and 192, Red Lion, White Hart, P.O. and Chapel.
// Earth (-2160,-3170) and EA 1 m DSM resolve the two lines of roofs
// either side of the green. Lost tenements and rear workshops follow
// the hatching. Inn names from the plan, fascias and colours inferred.
export function lowerWolvercot(g){
  mill()
  // The gable faces the approach between the two mapped gates.
  // Window divisions and the works board are conjectural.
  const lodge=house(-2276,-3194,-2266,-3193,6.4,1,4.36,lime)
  const end=face(lodge,lodge.w/2,-3.2,pi/2)
  for(const k of sides)sash(end,k*1.58,1.5,1.12,1.56)
  opening(end,0,4.88,1.15,1.11,2,1)
  end.sign('WOLVERCOT PAPER MILL',0,3.17,.07,5.02,.69,'#343e39','#eddcb3')
  for(const k of sides)end.box(0,3.17+k*.399,.076,5.18,.09,.16,oak)
  house(-2258,-3193,-2239,-3194,7.7,3,5.3)
  const terrace=house(-2232,-3193,-2209,-3194,8.5,3,5.6,brick,slate)
  const returnWall=face(terrace,terrace.w/2,-4.25,pi/2)
  for(const x of [-2.1,1.69])sash(returnWall,x,1.55,1.27,1.71)
  sash(returnWall,1.69,4.41,1.27,1.53)
  returnWall.box(0,2.96,0,8.64,.157,.159,trim)
  returnWall.box(0,5.54,0,8.64,.164,.164,trim)
  const po=house(-2181,-3195,-2166,-3196,6.3,2,4.65,lime,tile)
  po.sign('POST OFFICE',-3.67,2.86,.15,4.6,.55,'#88392e','#ffe9bd')
  wallBox(po,-.41,1.12,.2,.49,.74,.31,'#902a20')
  const office=face(po,po.w/2,-3.15,pi/2)
  opening(office,.91,3.65,1.04,1.19,2,1)
  opening(office,.91,1.43,1.52,1.26,3,1)
  door(office,-1.53,.92,2.04,'#4d574a')
  office.box(-1.53,2.32,.28,1.56,.134,.73,tile,0,0,.26)
  for(const k of sides)office.beam(k*3.22,4.64,.05,0,7.57,.05,.14,'#9d8266')
  barn(-2177,-3201.9,-2171.1,-3202.3,2.5,2.51)
  path([[-2163.4,-3194],[-2163.9,-3204],[-2171,-3207]],2.14)
  villageInns()
  house(-2139,-3196.6,-2117,-3197.8,6.8,4,5.2,lime,slate)
  house(-2110,-3200,-2096,-3203,8.1,2,4.8)
  house(-2241,-3181,-2258,-3183,5,3,4.65,lime,tile)
  house(-2225,-3179,-2240.9,-3181,6,2,5.15)
  const cottages=house(-2181,-3185,-2224,-3180,6,7,5.28,brick,slate)
  const alley=face(cottages,-cottages.w/2,-3,-pi/2)
  sash(alley,1.19,1.42,1.02,1.41)
  opening(alley,-1.17,3.86,.87,1.17,2,1)
  alley.box(-2.67,2.43,.12,.1,5.48,.1,iron)
  for(const y of [.43,2.73,4.65])alley.box(-2.67,y,.12,.14,.073,.14,iron)
  cottageCourts()
  for(const row of [[-2254,-3205,-2239,-3206,5.1],[-2238,-3206,-2220,-3208,5],
    [-2166,-3206,-2168,-3218,4],[-2162,-3207,-2150,-3207,12,3.7],[-2143,-3206,-2147,-3231,4.8],
    [-2115,-3219,-2119,-3238,7],[-2083,-3202,-2087,-3214,4.7],
    [-2187,-3139,-2198,-3136,6],[-2208,-3133,-2221,-3129,6],[-2216,-3141,-2201,-3145,5],
    [-2107,-3135,-2114,-3153,5.4],[-2097,-3124,-2102,-3138,5],
    [-2048,-3229,-2035,-3233,8],[-2036,-3245,-2011,-3251.6,5],
    [-1997,-3234,-2004,-3255,7],[-2006,-3219,-1984,-3225,6]])barn(...row)
  // Turn through the triangle at the well and down the meadow edge.
  chapel()
  well(-2136,-3134)
  well(-2188,-3112)
  well(-2251,-3051)
  house(-2077,-3185,-2085,-3159,5.3,3,4.94)
  barn(-2087,-3165,-2094,-3161,4)
  house(-2119,-3137,-2128,-3134,6,2,4.59)
  house(-2099,-3117,-2117,-3110,8,2,4.57,lime)
  house(-2142.6,-3124,-2160,-3119,8,2,5.26)
  house(-2160,-3119,-2181,-3115,5.8,3,4.62,lime)
  house(-2190,-3113,-2203,-3109,6,2,4.54)
  house(-2240,-3101,-2250,-3110,9,1,4.73,rubble,thatch)
  house(-2228,-3094,-2242,-3081,6,3,5.07,brick,slate)
  house(-2242,-3081,-2255,-3069,7,3,4.88,lime,tile)
  house(-2258,-3064,-2258,-3055,15,2,5.44,brick,slate)
  for(const [z,d,h] of [[-3043,12,5.41],[-3033,13,5.12],[-3020,12,5.43],[-3004,12,4.84]])
    house(-2259,z+1,-2257,z+8,d,1,h,brick,slate)
  house(-2265,-2976,-2248,-2982,7,2,4.54,lime)
  barn(-2272,-3016,-2273,-3025,6)
  barn(-2210,-3003,-2198,-3006,7)
  barn(-2055,-3187,-2052,-3160,6)
  house(-2246,-3260,-2254,-3262,6,1,5.26)
  // East of the inns the houses face deep gardens.
  house(-2013,-3174,-2026,-3169,8,2,4.52)
  house(-1992,-3186,-2008,-3181,6,2,5.16,lime,tile)
  house(-1966,-3188,-1991.5,-3180,7,4,5.46,brick,slate)
  house(-1934,-3201,-1964,-3191,7,4,4.77)
  house(-1878,-3215,-1920,-3199,7,7,5.4,brick,slate)
  house(-1900,-3151,-1922,-3139,6.3,3,4.81,lime)
  barn(-1892,-3160,-1900,-3183,7)
  barn(-2007,-3161,-1987,-3165,5)
  barn(-1973,-3171,-1968,-3156,5)
  for(const line of [[[-2260,-2983],[-2210,-2995],[-2190,-3001],[-2198,-3032]],
    [[-2234,-3087],[-2201,-3058],[-2184,-3026]],[[-2125,-3186],[-2121,-3169]],
    [[-2062,-3192],[-2052,-3157],[-2085,-3145]],[[-2040,-3195],[-1998,-3087],[-1971,-3094]],
    [[-1995,-3209],[-1983,-3187]],[[-1926,-3223],[-1918,-3208]],
    [[-1876,-3228],[-1860,-3197],[-1843,-3173],[-1855,-3165]],
    [[-2183,-3196],[-2186,-3234],[-2192,-3269]]])boundary(line,.88)
  parcel([[-2135,-3187],[-2096,-3189],[-2097,-3180],[-2136,-3158]],lawn)
  path([[-2139,-3188],[-2157,-3186.4],[-2178,-3185.7]],3.4)
  parcel([[-2244,-3121],[-2215,-3169],[-2185,-3170],[-2182,-3131],[-2205,-3125]],lawn)
  for(const row of [[-2172,-3098,-2178,-3096,3.7],[-2148,-3096,-2149,-3104,5],
    [-2061,-3138,-2070,-3134,6],[-1962,-3169,-1955,-3172,5],[-1890,-3169,-1874,-3177,6],
    [-1898,-3185,-1888,-3190,4],[-2221,-3081,-2216,-3075,3.4]])barn(...row)
  for(const line of [[[-2218,-3173],[-2226,-3148],[-2247,-3119]],[[-2184,-3177],[-2178,-3132]],
    [[-2173,-3109],[-2169,-3091],[-2151,-3096]],[[-2148,-3097],[-2137,-3100]],
    [[-2216,-3105],[-2209,-3082],[-2188,-3089],[-2193,-3103]],
    [[-2240,-3070],[-2224,-3056],[-2214,-3038]],[[-2243,-3037],[-2218,-3044]],
    [[-2241,-3023],[-2207,-3032]],[[-2241,-3007],[-2205,-3020]]])boundary(line,.72)
  for(const [x,z,h] of [[-2131,-3167,10],[-2121,-3180,8],[-2158,-3141,7],[-2246,-3120,12],[-2200,-3068,11],
    [-2264,-3145,8],[-2261,-3156,8],[-2154,-3233,9],[-2090,-3246,12],[-2040,-3256,8],
    [-2000,-3112,8],[-1969,-3122,9],[-1928,-3174,8],[-1848,-3255,10],[-1782,-3291,9],[-1765,-3299,11],
    [-1845,-3190,8],[-2289,-3047,10],[-2288,-3074,11],[-2326,-3174,13]])broadleaf(g,x,z,h,true)
  for(let i=0;i<16;i++)tree(g,-2228+(i%4)*8,-3055+Math.floor(i/4)*9+(i%3),4.8+i%3)
}
