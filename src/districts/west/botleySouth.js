import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {ferryTerrace,hillViewRoad,oatlandsMeadow} from './botleyRoadTerraces.js'
import {run,face,pitch,opening,door,sash,stack,cream,iron,slate,pi} from '../../architecture/range.js'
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

// Alexandra Road west. The inset shows a house angled back from the
// street between the two terraces. Earth shows a projecting pair with a
// shared low porch. The northern roof and rear returns are approximate.
function alexandra(){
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

// Minn 8/28, POX0102638, 24 March 1913. Looking towards the gables,
// a close set of narrow lights at the end of a boarded shed beside a
// gate. Its identification with the parcel 33 entrance is provisional.
// Keep the gap to the northern store and the east side of the yard open.
function ferryYard(){
  const shed=run(-923.41,342.7,-925.23,362.61)
  const {front,rear}=streetRange({id:'new-botley/ferry-shed',period:1914,
    source:'OS SP 500 061. POX0102638, 24 March 1913.',
    inferred:'Identification, rear doors, exact boarding and roof height.',
    depth:3.78,eaves:3.09,storeys:1,wall:material('paint','#674b39'),
    roof:{type:'pitched',rise:1.17,cover:slate}},shed)
  const x=1.99-shed.w/2
  front.opening({id:'strip',x,y:1.913,width:1.534,height:1.627,kind:'fixed',lights:5,rows:1,trim:cream})
  for(let i=1;i<=14;i++)front.course({y:i*.205,height:.027,depth:.045,material:'#473b34'})
  const gate=run(-922.69,335.3,-923.41,342.7)
  for(const k of [-1,1]){
    rear.door({id:'store-'+k,x:4.78*k,width:2.51,height:2.497,paired:true,kind:'boarded',paint:'#534136'})
    const u=k*(gate.w/2-.888)
    gate.box(u,.53,0,1.776,1.798,.119,'#5d4936')
    for(const y of [.219,1.217])gate.box(u,y,.074,1.776,.139,.078,'#473428')
    gate.beam(u+k*.782,.235,.076,u-k*.773,1.205,.076,.083,'#473428')
    gate.box(u-k*.81,.634,.041,.201,1.967,.213,'#473428')
    gate.block(u,0,1.776,.19,false)
  }
  for(const [a,b,A,B,d,h] of [[-922.11,329.4,-922.69,335.3,4.85,2.8],
    [-890.11,357.06,-907.77,355.51,9.6,4.04]]){
    const store=run(a,b,A,B)
    const back=range(store,d,h,d*.31,'#8d6247')
    loading(store,0,0,2.58,2.52)
    for(let x=-store.w/2+1.68;x<store.w/2;x+=3.36)opening(back,x,h*.59,1.83,1.14,3,1)
  }
}

export function botleySouth(houses,bay){
  ferryTerrace()
  ferryYard()
  ferrySheds()
  // Shared plot ends, including the short end of the unfinished estate.
  fence(-1142.3,382.4,-1138.9,327.1)
  fence(-1080.3,330.4,-1085,448.5)
  fence(-1019.4,330.6,-1026.1,417.3)
  fence(-1026.1,417.3,-1031.1,453.1)
  fence(-947.1,401.7,-967.3,456.2)
  // The two villas by Oatlands and the detached narrow outbuilding.
  villas()
  const shed=run(-1116.6,318.2,-1116.1,304.4)
  range(shed,4.57,2.93,1.38,clay)
  for(const u of [-4.87,0,4.87])opening(shed,u,1.66,1.39,.83,3)
  oatlandsMeadow()
  alexandra()
  hillViewRoad()
}
