import {run,face,pitch,opening,door,sash,stack,cream,iron,slate,pi} from '../central/highSouthStone.js'
import {range,loading} from './thomasFabric.js'

// New Botley, 1914. OHC City Engineers Deposited Estate Plan 2 and
// OCA3/1/Y5/2/26 (Woolley & Smith, Kingerlee 150, p 26). Use the OS
// Osney plate SP 499 061 for the built plots. The 1937 map on p 29
// includes extensions to Oatlands and two more streets to the west.
// Earth plan (-1054,386), low obliques at Alexandra and Hill View,
// EA 1 m surface minus terrain: ~8 m main ridges. The two kitchens
// share one rear gable. Window divisions and wall finishes vary today.
const red='#a6553b',clay='#9b4936',stock='#b59061'
const gates=['#34473c','#473233','#37414c','#634031']

function fence(a,b,A,B){
  const f=run(a,b,A,B)
  f.box(0,.36,0,f.w,1.52,.14,'#765740')
  f.block(0,0,f.w,.14,false)
}

// Set the garden ends independently of the façades. The plots on
// Hill View narrow and turn as Ferry Hinksey Road curves towards them.
function terrace(bay,a,b,A,B,n,c,garden,[u,v,U,V],lights=2){
  const f=run(a,b,A,B),w=f.w/n,d=7.43
  const rear=range(f,d,5.73,2.31,c)
  for(let i=0;i<=n;i++){
    const l=(i-n/2)*w
    fence(...f.point(l,-d),u+(U-u)*i/n,v+(V-v)*i/n)
    if(i===n)break
    const x=l+w/2,k=i%2?-1:1,entry=x+k*(w/2-.81),window=x-k*.77
    door(f,entry,.94,2.27,gates[i%4])
    f.box(entry,2.55,.073,1.05,.22,.154,'#465153')
    f.box(entry,2.74,.108,1.46,.18,.291,cream)
    bay(f,window,.16,2.43)
    opening(f,window,4.34,lights===3?2.03:1.69,1.53,lights)
    if(i%2===0){
      const t=l+.28
      stack(f,t,7.79,-d/2,4,clay)
      f.cyl(t,2.88,.16,.059,.064,5.77,iron,7)
    }
    // Tiled path and a gate between the low coped walls.
    const m=x-k*.72
    f.box(m,-.038,garden/2,w-1.44,.175,garden,'#747544')
    f.box(entry,.01,garden/2,1.14,.172,garden,'#a2876c')
    f.box(m,.24,garden,w-1.44,.92,.245,c)
    f.box(m,.75,garden,w-1.39,.147,.295,'#404045')
    f.block(m,garden,w-1.44,.255,false)
    f.box(l,.23,garden/2,.136,.86,garden,c)
    f.block(l,garden/2,.136,garden,false)
    if(i!==n-1||n%2===0)sash(rear,-window,4.14,1.04,1.41,2)
    if(k<0)continue
    const pair=i+1<n
    const wing=face(rear,-(pair?l+w:x),0)
    const width=pair?5.04:2.72,depth=4.75
    wing.box(0,2.33,depth/2,width,6.12,depth,stock)
    wing.block(0,depth/2,width,depth)
    pitch(face(wing,0,depth/2,pi/2),0,5.39,0,depth,width,pair?1.96:1.14,slate,stock)
    const end=face(wing,0,depth)
    for(const side of pair?[-1,1]:[0]){
      sash(end,side*1.22,4.05,.95,1.31,2)
      sash(end,side*1.22,1.46,1.02,1.41,2)
    }
  }
}

// Alexandra Road west. The inset shows a house angled back from the
// street between the two terraces. Earth shows a projecting pair with a
// shared low porch. The northern roof and rear returns are approximate.
function alexandra(houses){
  const f=run(-1063.9,383.8,-1064.4,374.7)
  range(f,7.04,5.68,2.15,red)
  for(const k of [-1,1]){
    opening(f,k*3.29,4.27,1.45,1.49,2)
    opening(f,k*1.17,4.27,.85,1.34,1)
    opening(f,k*3.29,1.54,1.67,1.56,2)
    door(f,k*.87,.93,2.26,gates[k+1])
    f.box(k*1.63,1.19,1.08,.147,2.54,.147,cream)
  }
  f.box(0,2.63,.71,4.05,.169,1.86,slate,0,0,.32)
  stack(f,0,7.62,-3.48,4,clay)
  const wing=run(-1064.78,373.49,-1066.6,367.7)
  range(wing,4.82,5.28,1.5,red)
  for(const x of [-1.96,1.96]){
    sash(wing,x,4.03,1,1.38,2)
    sash(wing,x,1.61,1,1.44,2)
  }
  const back=run(-1071.1,375.7,-1078,375.4)
  range(back,4.21,4.87,1.57,stock)
  door(back,0,.94,2.25,gates[0])
  for(const k of [-1,1])sash(back,k*1.82,3.54,.96,1.29,2)

  // East side: preserve the break and two offsets near the field.
  const returnWing=run(-1041.9,415.8,-1042.4,425.1)
  range(returnWing,5.63,4.91,1.69,stock)
  opening(returnWing,-2,3.52,1.46,1.33,2)
  door(returnWing,1.73,.96,2.26,gates[1])
  const end=run(-1045.3,426.3,-1045.7,434.6)
  range(end,6.95,5.55,2.13,red)
  for(const k of [-1,1])opening(end,k*2.04,4.15,1.64,1.52,2)
  door(end,-2,.98,2.29,gates[2])
  opening(end,2.04,1.6,1.74,1.54,2)
  houses(-1045.7,434.6,-1046.5,452.2,4,red,2.09,8.4)
}

// OS parcel 59a, south of the school yard. The wide shed gives way
// to a shallow range following the bend. Use, construction and openings
// unknown. Keep both on the road side of their plot, as surveyed.
function ferrySheds(){
  const store=run(-958.4,474.2,-966.4,487.1)
  const rear=range(store,9.26,4.07,2.29,clay)
  loading(store,-3.76,0,3.03,3.17)
  for(const x of [-5.51,-1.88,1.88,5.51]){
    opening(rear,x,2.51,1.72,1.44,3,2)
    if(x>0)opening(store,x,2.51,1.72,1.44,3,2)
  }
  const shed=run(-966.4,487.1,-985.8,515.6)
  const yard=range(shed,5.08,2.84,1.23,'#795641')
  for(let i=-4;i<=4;i++){
    const x=i*shed.w/9
    if(i%3===0)loading(yard,x,0,2.71,2.51)
    else opening(yard,x,1.76,1.31,.82,3)
    shed.box(x,1.24,.091,.161,3.08,.184,'#553e31')
    opening(shed,x,2.05,1.23,.58,3)
  }
}

// The pair centred at -1137,303 on the OS. Earth south-facing view
// shows two full-height inner bays, clay gables and outer doors. Omit
// the later neighbours, rooflights and panels. Main roof ends simplified.
function villas(){
  const f=run(-1130.8,303.7,-1144.3,302.8),tile='#914b36'
  const rear=range(f,8.21,5.86,2.59,red,tile)
  stack(f,0,8.13,-4.11,4,clay)
  for(const k of [-1,1]){
    const g=face(f,k*2.47,1.23)
    g.box(0,2.52,-.63,3.66,6.62,1.26,cream)
    g.block(0,-.63,3.66,1.26)
    pitch(face(g,0,-1.57,pi/2),0,5.82,0,3.57,3.78,2.02,tile,cream)
    for(const side of [-1,1])g.beam(side*1.95,5.79,.28,0,7.93,.28,.17,tile)
    for(const y of [1.63,4.46])opening(g,0,y,2.55,1.76,4)
    door(f,k*5.34,1.05,2.51,gates[k+1])
    opening(f,k*5.34,4.36,1.01,1.42,2)
    const wing=face(rear,k*5.52,0)
    wing.box(0,1.18,1.27,2.39,3.54,2.54,red)
    wing.block(0,1.27,2.39,2.54)
    wing.box(0,2.96,1.27,2.68,.17,2.86,tile,0,0,.21)
    for(const y of [1.57,4.34])sash(rear,k*2.85,y,1.52,1.6,2)
    fence(...f.point(k*f.w/2,-8.21),...f.point(k*f.w/2,-23.58))
  }
  fence(...f.point(0,-8.21),...f.point(0,-23.58))
  fence(...f.point(-f.w/2,-23.58),...f.point(f.w/2,-23.58))
}

// OS Osney inset, six plots opposite parcel 33. Earth (-929,339),
// west-facing oblique, shows four canted bays and paired stacks.
// EA 1 m DSM–DTM gives ridges near 8 m. The last pair is altered.
// Preserve the mapped yard east of the road. Its use, roof heights
// and finishes are uncertain, and the modern housing postdates it.
function ferryReturn(bay){
  const f=run(-940.7,350.96,-937.84,324.6),w=f.w/6
  const rear=range(f,9.03,5.63,2.44,clay)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*w,k=i%2?-1:1
    door(f,x+k*1.42,.96,2.27,gates[i%4])
    if(i<2)opening(f,x-k*.67,1.56,1.75,1.63,3)
    else bay(f,x-k*.67,.17,2.36)
    opening(f,x-k*.67,4.2,1.41,1.51,2)
    sash(f,x+k*1.34,4.2,.81,1.45,1)
    sash(rear,-x+k*.83,4.21,1.16,1.41,2)
    const u=x-k*.65
    f.box(u,.27,2.47,w-1.3,.94,.19,clay)
    f.block(u,2.47,w-1.3,.19,false)
    f.box(u,.794,2.47,w-1.26,.14,.27,iron)
    if(i%2)continue
    const wing=face(f,x+w/2,-9.03)
    wing.w=5.08
    const end=range(wing,5.05,5.04,1.62,red,slate,1)
    stack(f,x+w/2,7.92,-4.52,4,clay)
    for(const side of [-1,1])for(const y of [1.53,3.86])sash(end,side*1.27,y,1.09,1.45,2)
  }
  for(const [a,b,A,B,d,h] of [[-922.11,329.4,-922.69,335.3,4.85,2.8],
    [-923.41,342.7,-925.23,362.61,3.78,3.09],[-890.11,357.06,-907.77,355.51,9.6,4.04]]){
    const store=run(a,b,A,B)
    const back=range(store,d,h,d*.31,'#8d6247')
    loading(store,0,0,2.58,2.52)
    for(let x=-store.w/2+1.68;x<store.w/2;x+=3.36)opening(back,x,h*.59,1.83,1.14,3,1)
  }
}

export function botleySouth(houses,bay){
  ferryReturn(bay)
  ferrySheds()
  // Shared plot ends, including the short end of the unfinished estate.
  fence(-1142.3,382.4,-1138.9,327.1)
  fence(-1080.3,330.4,-1085,448.5)
  fence(-1019.4,330.6,-1026.1,417.3)
  fence(-1026.1,417.3,-1031.1,453.1)
  fence(-936.6,329.4,-947.1,401.7)
  fence(-947.1,401.7,-967.3,456.2)
  const south=(...args)=>terrace(bay,...args)
  // The two villas by Oatlands and the detached narrow outbuilding.
  villas()
  const shed=run(-1116.6,318.2,-1116.1,304.4)
  range(shed,4.57,2.93,1.38,clay)
  for(const u of [-4.87,0,4.87])opening(shed,u,1.66,1.39,.83,3)
  // Oatlands stops short of the field boundary on both sides.
  south(-1120.1,383.7,-1117.6,328.4,12,red,2.14,[-1142.3,382.4,-1138.9,327.1],3)
  south(-1103.4,330,-1106.3,394.1,14,red,2.16,[-1080.3,330.4,-1083.2,395.2],3)
  // Alexandra Road.
  south(-1058.5,364.5,-1057.1,331,7,clay,2.46,[-1081.9,363.2,-1080.3,330.4])
  south(-1062.3,449.4,-1059.5,384,14,red,2.64,[-1085,448.5,-1082.6,383])
  south(-1040.5,329.4,-1044.8,415.5,19,red,1.97,[-1019.4,330.6,-1026.1,417.3],3)
  alexandra(houses)
  // Hill View. Keep the change of bearing at the bend on both sides.
  south(-1003.64,397.26,-998.4,327.2,15,clay,2.19,[-1024.4,396.7,-1019.4,330.6],3)
  south(-1013.25,453.7,-1003.7,398,12,red,2.12,[-1031.1,453.1,-1024.4,396.7])
  south(-983.1,325.8,-987.9,398.8,14,red,2.24,[-936.6,329.4,-947.1,401.7])
  south(-987.9,398.8,-997.7,455.4,11,clay,2.11,[-947.1,401.7,-967.3,456.2])
}
