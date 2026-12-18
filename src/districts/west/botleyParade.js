import {run,face,pitch,sash,opening,door,arch,stack,sides,pi,slate,iron,cream,oak,gilt,pane} from '../central/highSouthStone.js'
import {range,terrace,worksLight,loading} from './thomasFabric.js'

const red='#9e5038',tile='#7f4537',buff='#ba9969',white='#e7d9bb',green='#2e4038'

// New Botley, c.1914. OS 25-inch Osney plate SP 499 062 to 500 062,
// both sets of front boundaries and the separate lanes behind them.
// Keep the OS registration along the road. The surviving roof groups
// in Earth and the EA 1 m DSM–DTM lie a few metres further north.

// Oxford Archaeological Resource Assessment, Modern, p 22. The 1904
// Railway Mission Hall on Helen Road predates the Elim use (1953).
// Earth plan, S and SE obliques at -1057,278: a lower rear room,
// buttressed side, grouped arched lights and short projecting entrance.
// Restore exposed brick at the foot. Entry details and lettering inferred.
function railwayMission(){
  const hall=run(-1063.13,280.16,-1053.42,280.16)
  const d=10.55,h=5.14
  range(hall,d,h,3.08,red,slate,1)
  const rear=run(-1063.13,269.61,-1053.42,269.61)
  range(rear,6.79,4.41,2.83,red,slate,1)
  const porch=run(-1061.47,283.43,-1055.18,283.43)
  range(porch,3.27,3.18,.49,red)
  for(const k of sides){
    door(porch,k*.47,.91,2.38,green)
    porch.cyl(k*2.03,1.81,.075,.42,.42,.16,cream,20,0,pi/2)
    porch.cyl(k*2.03,1.81,.18,.3,.3,.07,pane,20,0,pi/2)
    porch.box(k*2.03,1.81,.23,.05,.62,.044,white)
    hall.beam(k*4.96,h,.16,0,h+3.12,.16,.16,cream)
    hall.box(k*4.52,2.53,.17,.59,5.49,.5,red)
    hall.box(k*4.52,4.78,.22,.66,.23,.59,cream)
    const flank=face(hall,k*hall.w/2,-d/2,k*pi/2)
    for(const x of [-3.36,0,3.36]){
      worksLight(flank,x,2.78,1.63,2.73,cream,white)
      flank.box(x+1.61,1.96,.13,.46,4.45,.54,red)
      flank.box(x+1.61,4.21,.14,.55,.21,.63,cream)
    }
    flank.box(0,1.14,.09,d,.16,.21,cream)
    const side=face(rear,k*rear.w/2,-3.39,k*pi/2)
    worksLight(side,-1.56,2.16,1.55,2.1,cream,white)
    door(side,1.54,1.09,2.46,green)
    arch(side,1.54,2.61,.71,.28,.17,.14,white)
  }
  porch.sign('RAILWAY MISSION HALL',0,2.88,.154,5.59,.47,green,cream)
  for(const x of [-1.09,0,1.09]){
    const top=x?5.44:5.77
    hall.cyl(x,top,.066,.45,.45,.13,pane,18,0,pi/2)
    opening(hall,x,(top+3.89)/2,.89,top-3.89,2,2)
    arch(hall,x,top,.5,.49,.143,.145,white)
  }
  hall.box(0,3.71,.104,3.88,.2,.39,cream)
}

// The projecting gables on the pub have two tiers. Carry their slates
// into the main roof and cut off the timber bars at the verge.
function gableLight(f,x,y,z,w,depth,rise){
  const g=face(f,x,z)
  g.box(0,y-.71,-depth/2,w,1.42,depth,red)
  pitch(face(g,0,-depth/2,pi/2),0,y,0,depth,w,rise,tile,red)
  opening(g,0,y-.56,w*.77,1.44,3,1,white)
  for(const k of sides){
    g.beam(k*(w/2+.12),y-.11,.16,0,y+rise+.16,.16,.16,white)
    g.beam(k*w*.41,y+.05,.146,k*w*.13,y+rise*.48,.146,.103,white)
  }
  g.box(0,y+rise/2,.135,.132,rise,.14,white)
}

// 45 Botley Road, Osney Arms. 1911 census, St Thomas district 11
// (Pubwiki, Oxford census summary), OS PH against Hill View Road.
// Earth at -1000,295, N and NE views: paired low gables below a single
// dormer, tall side gable with four sashes, two outer stacks. Ridge
// about 10 m. The bar glass, lettering, hanging board and colours are
// interpretations of the pub before conversion to guest accommodation.
function osneyArms(){
  const f=run(-994.03,301.8,-1003.48,302.09),d=10.92
  const back=range(f,d,5.49,4.38,red,tile)
  const paint='#512f29'
  for(const k of sides){
    gableLight(f,k*2.36,5.36,.25,3.22,3.19,1.79)
    opening(f,k*2.93,1.69,2.76,1.86,4,2,cream)
    sash(f,k*1.18,1.73,.56,1.52,1)
    stack(f,k*4.19,9.64,-5.48,3,red)
    for(const y of [1.72,4.26])sash(back,k*2.6,y,1.16,1.5,2)
    f.box(k*3.24,3.05,.08,2.91,.163,.25,cream)
  }
  gableLight(f,0,7.84,-1.75,2.31,3.16,1.33)
  door(f,0,1.14,2.4,paint)
  arch(f,0,2.55,.68,.41,.204,.164,white)
  f.sign('THE OSNEY ARMS',0,3.36,.136,7.67,.61,paint,gilt)
  const flank=face(f,-f.w/2,-d/2,-pi/2)
  for(const k of sides){
    flank.beam(k*5.52,5.42,.138,0,9.91,.138,.19,white)
    opening(flank,k*2.93,1.64,2.09,1.71,3,1,cream)
  }
  for(const x of [-3.94,-1.68,.58,2.84])sash(flank,x,4.38,1.03,1.64,2)
  opening(flank,0,7.36,2.86,1.26,4)
  door(flank,-.46,1.03,2.3,oak)
  flank.box(0,2.99,.084,d,.161,.209,cream)
  f.box(-4.28,4.19,1.04,.086,.123,2.1,iron)
  f.beam(-4.28,3.52,.03,-4.28,4.13,1.14,.074,iron)
  f.box(-4.28,3.42,1.48,.125,1.36,1.08,paint)
  for(const k of sides)f.sign('ALES',-4.28+k*.072,3.44,1.48,.96,.49,paint,gilt,k*pi/2)
  // Long kitchen on the west and a detached store across the yard.
  const wing=face(f,2.82,-d)
  wing.w=2.55
  range(wing,5.85,3.15,1.04,red,tile,1)
  const side=face(wing,-1.275,-2.92,-pi/2)
  door(side,1.31,1,2.17,paint)
  sash(side,-1.23,1.69,1.1,1.43,2)
  const store=run(-995.78,320.6,-1001.79,321.28)
  range(store,4.18,2.74,1.44,red)
  loading(store,0,0,2.48,2.26)
}

// The inset marks the Henry Road shop without a front garden. Earth
// shows its return and the gables over the glass. The matching opening
// at Helen Road is smaller. No dated tenant has been established.
function cornerShop(a,b,A,B,d,paint){
  const f=run(a,b,A,B)
  range(f,d,6.43,2.74,buff,slate,1)
  const w=f.w
  for(const k of sides){
    opening(f,k*w*.285,1.62,w*.358,1.98,3,1,cream)
    sash(f,k*w*.189,4.83,1.31,1.68,2)
    f.beam(k*w*.52,6.35,.191,0,9.31,.191,.174,white)
    f.box(k*(w/2-.12),1.51,.154,.22,3.13,.35,paint)
    f.box(k*w*.285,.31,.075,w*.393,.65,.21,paint)
  }
  door(f,0,.99,2.36,paint)
  f.box(0,3.02,.178,w,.65,.35,paint)
  for(const y of [2.66,3.37])f.box(0,y,.198,w+.13,.104,.51,oak)
  const end=face(f,-w/2,-d/2,-pi/2)
  for(const x of [-d*.31,0,d*.31]){
    sash(end,x,4.65,1.09,1.48,2)
    if(x>0)opening(end,x,1.64,2.48,1.84,3)
    else if(x===0)door(end,x,1.05,2.31,paint)
    else sash(end,x,1.74,1.09,1.48,2)
  }
  stack(f,0,8.99,-d+.94,3,red)
}

// The Binsey fork has a detached double front with a narrower oblique
// wing, distinct from the modern apartments. Elevations conjectural.
function binseyCorner(){
  const f=run(-1090.49,282.93,-1081.31,283.13)
  range(f,11.47,6.42,2.87,red,tile,2)
  for(const k of sides){
    opening(f,k*2.38,1.61,2.55,1.76,3)
    opening(f,k*2.38,4.79,2.14,1.71,3)
    sash(f,k*2.38,7.21,.87,1.24,2)
  }
  door(f,0,1.15,2.44)
  stack(f,2.28,8.93,-8.33,3,red)
  const wing=run(-1097.86,267.03,-1092.82,279.01)
  range(wing,2.67,4.62,1.47,red,tile)
  for(const x of [-4,0,4])sash(wing,x,2.19,1.24,1.67,2)
}

// Isolated plot east of the Henry Road row. The stepped house and
// separate shed roofs follow the survey. Occupation and heights unknown.
function eastPlot(){
  const front=run(-943.12,281.24,-938.02,281.06)
  range(front,5.1,5.63,2.19,red)
  door(front,1.32,1,2.33,green)
  sash(front,-.83,1.54,1.21,1.47)
  for(const x of [-.94,1.28])sash(front,x,4.19,1.02,1.34)
  stack(front,-1.89,7.59,-2.56,2,red)
  const end=run(-938.05,280.17,-933.62,280.01)
  range(end,4.07,3.17,1.44,red)
  opening(end,0,1.68,2.23,1.48,3)
  const rear=run(-941.16,276.04,-937.95,275.94)
  range(rear,2.77,3.29,1.07,red)
  const stores=run(-939.07,264.04,-939.41,271.91)
  range(stores,4.98,3.62,1.72,red)
  loading(stores,-1.53,0,2.46,2.65)
  worksLight(stores,1.46,1.96,1.26,1.66)
  const shed=run(-939.57,261.66,-932.99,261.8)
  range(shed,5.81,3.16,1.43,buff)
  loading(shed,0,0,2.83,2.43)
}

// The rear yards on the south side have deep paired wings. Their exact
// subdivisions are less certain than the shared street wall.
function cottages(a,b,A,B,n,c){
  const f=terrace(a,b,A,B,n,8.68,6.12,c,{bays:true})
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w,k=i%2?1:-1
    const wing=face(f,x+k*w*.245,-8.68)
    wing.w=w*.508
    const back=range(wing,4.73,4.87,1.15,c,slate,1)
    for(const y of [1.68,3.75])sash(back,0,y,1.06,1.29,2)
    f.box(x+w/2,.41,-14.11,.15,1.58,10.84,'#76553e')
    f.block(x+w/2,-14.11,.15,10.84,false)
    const length=w-1.36
    f.box(x-k*.68,.16,2.56,length,1.11,.23,c)
    f.box(x-k*.68,.754,2.56,length+.07,.153,.31,iron)
    f.block(x-k*.68,2.56,length,.23,false)
  }
}

export function botleyParade(houses){
  binseyCorner()
  houses(-1077.29,283.19,-1063.13,283.41,3,red,2.28,13.76,true)
  railwayMission()
  cornerShop(-1039.57,282.17,-1034.59,282.16,13.15,'#343f4f')
  houses(-1034.59,282.16,-992.95,281.73,8,buff,3.15,14.57,true)
  cornerShop(-980.23,281.14,-974.97,281.03,8.68,green)
  terrace(-974.97,281.03,-949.98,280.31,5,8.7,6.24,buff,{bays:true,yard:11})
  eastPlot()

  houses(-1054.46,304.21,-1080.92,303.23,5,buff,2.56,9.37,true)
  cottages(-1003.48,302.09,-1041.17,303.81,8,buff)
  osneyArms()
  cottages(-934.28,299.32,-982.46,301.55,10,'#b49b71')
}
