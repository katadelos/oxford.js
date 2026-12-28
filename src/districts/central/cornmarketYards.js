import {facade,facingDepth} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {crownGrid} from '../../survey/marketSurvey.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,stack,opening,door,sash,arch,pi,sides,cream,oak,iron,slate,pane,brick,gilt} from '../../architecture/range.js'

// West Cornmarket c.1911. OS 25-inch city plate at SP 512 062, rectified
// on the Crown entrance. Retain the stepped plot boundaries, covered
// entries and courts, not the later continuous Clarendon Centre roof.
// Earth L20 at (250,287) and EA 1 m DSM–DTM constrain surviving ranges.
// Heights, roof lights and elevations of lost workshops are inferred.
const clay='#815142',stock='#bc916d',red='#a25540',lime='#deceb2',ink='#24302c'
const line=(x,z,X,Z)=>run(...crownGrid(x,z),...crownGrid(X,Z))
function shed(x,z,X,Z,d,h,r,c,roof=slate){
  const f=line(x,z,X,Z)
  const panel=(...args)=>masonry(f,...args,c,0,c===lime?'ashlar':'brick')
  panel(0,h/2-.5,-(d+facingDepth)/2,f.w,h+1,d-facingDepth)
  f.cut=facade(f,f.w,h,-1,panel)
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  for(const v of [0,-d])f.box(0,h-.08,v,f.w+.08,.17,.24,iron)
  return f
}

// Loading leaves, strap hinges and the smaller shutter over the loft.
function loading(f,x,w,h){
  f=retain(f,'loading-shutters')
  f.box(x,1.18,.04,w+.22,3.08,.23,oak)
  for(const k of sides){
    const a=x+k*w/4
    f.box(a,1.15,.18,w/2-.05,2.89,.09,'#74503a')
    f.beam(a-k*(w/4-.09),2.23,.24,a+k*(w/4-.09),.44,.24,.087,oak)
    for(const y of [.38,2.31])f.box(a,y,.27,w/2,.076,.061,iron)
  }
  if(h>5.3){
    f.box(x,4.31,.08,1.56,1.99,.18,oak)
    f.box(x,3.34,.21,1.81,.14,.53,cream)
    f.box(x,h-.37,.59,.14,.21,1.41,iron)
    f.beam(x,h-1.05,.1,x,h-.42,.98,.091,iron)
    f.cyl(x,h-.56,1.14,.127,.127,.09,iron,10,pi/2)
  }
}
function workshop(x,z,X,Z,d,h,r,c,roof){
  const f=shed(x,z,X,Z,d,h,r,c,roof)
  const n=Math.max(1,Math.round(f.w/3.68))
  for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    if(i===Math.floor(n/2))loading(f,u,Math.min(2.58,f.w/n-.5),h)
    else{
      opening(f,u,1.69,1.56,1.47,3,1,oak)
      if(h>5.1)opening(f,u,4.16,1.31,1.16,2,1,cream)
    }
  }
  if(f.w>10)stack(f,f.w*.37,h+r-.78,-d*.5,2,c)
  return f
}

// Oxford History, 58/59 Cornmarket, 1876 plan extract and Feb 2009
// courtyard photograph. John Taylor, 1911 census. The converted stables
// run down the south side, with a much lower projecting bar at the entry.
function crownYard(){
  const pub=shed(-16.45,3.53,-39.11,1.37,5.73,5.72,1.41,lime)
  for(const x of [-9.46,-6.62,-3.17,.29,3.64,7.24,9.64]){
    sash(pub,x,4.38,x===.29?.86:1.22,1.71,2)
    if(x===-3.17||x===3.64)door(pub,x,1.29,2.39,ink)
    else opening(pub,x,1.62,1.59,1.59,3,2,cream)
  }
  for(const x of [-10.87,-.69,10.75])pub.cyl(x,2.81,.22,.074,.074,5.7,iron,7)
  for(const x of [-8.16,6.21])stack(pub,x,6.67,-2.94,3,brick)
  const bar=face(pub,-6.87,1.22)
  bar.box(0,1.21,-.64,6.66,3.75,1.28,ink)
  bar.block(0,-.64,6.66,1.28)
  for(const x of [-2.21,0,2.21]){
    opening(bar,x,1.65,1.67,1.8,3,2,cream)
    bar.box(x,.37,.135,1.83,.44,.14,oak)
    bar.box(x,.37,.22,1.67,.31,.05,ink)
  }
  for(const x of [-3.24,-1.11,1.11,3.24]){
    bar.box(x,1.49,.29,.14,3.03,.18,ink)
    bar.box(x,2.73,.32,.27,.19,.27,gilt)
  }
  bar.box(0,3.09,-.55,6.94,.19,1.89,cream)
  pub.sign('THE  CROWN  INN',.31,3.06,.23,6.76,.66,ink,gilt)
  pub.sign('JOHN  TAYLOR',3.65,2.63,.32,1.81,.25,ink,cream)
  for(const x of [-2.28,2.77,9.51]){
    pub.box(x,2.94,.53,.07,.08,.94,iron)
    pub.cyl(x,2.69,.91,.21,.13,.44,{gas:'#f6c57e'},4)
    pub.cyl(x,2.98,.91,.04,.29,.17,iron,4)
  }
  // The yard continues past the public rooms almost to Hyde’s works.
  workshop(-39.11,1.37,-67.2,-1.48,6.65,5.86,1.91,stock,clay)
  workshop(-67.2,1.19,-67.1,-4.677,3.6,4.36,1.54,brick)
  const stores=workshop(-52.43,-3.26,-16.21,-1.37,7.42,7.41,2.12,brick)
  for(let j=-5;j<=5;j++)sash(stores,3.14*j,6.21,1.08,1.31,2)
  workshop(-70.44,-5.01,-52.35,-3.23,11.88,5.86,2.85,red)
  // North of the ironmonger's store, a second, slightly splayed yard
  // behind Grimbly's. Glazed roof strips mark the long workrooms.
  // Jackson’s Oxford Journal, 15 Oct 1864, gives the largest
  // warehouse as 56 by 35 ft. Its position within the plot is inferred.
  const warehouse=shed(-34.53,-12.08,-17.48,-11.29,10.67,7.69,2.63,brick)
  for(let i=-2;i<=2;i++){
    const x=i*3.28
    if(i===0)loading(warehouse,x,2.64,7.69)
    else for(const y of [2.07,5.56]){
      opening(warehouse,x,y,1.84,2.03,4,2,iron)
      arch(warehouse,x,y+1.12,1.06,.31,.18,.18,stock)
    }
    warehouse.box(x-1.57,3.85,.08,.36,7.85,.31,red)
  }
  const store=shed(-70.46,-16.72,-34.03,-15.98,6.12,6.38,1.87,stock)
  for(let i=-5;i<=5;i++){
    const x=3.29*i
    if(i===-3||i===4)loading(store,x,2.3,6.38)
    else for(const y of [1.8,4.71])opening(store,x,y,1.86,1.87,3,2,iron)
    if(i%2)store.box(x,7.46,-1.52,2.26,.08,2.38,pane,0,0,.55)
  }
  workshop(-40.07,-13.04,-34.33,-12.19,3.83,4.14,1.12,red)
  // Return behind the banking hall. The north side of Shoe Lane
  // and the adjoining livery buildings belong to Frewin Court.
  // The long lean range faces north. The line against the two stores
  // is its BACK wall. Carry the front almost to the end of the return.
  workshop(-16.79,-25.772,-70.39,-26.614,3.286,4.17,1.15,brick,clay)
  workshop(-32.33,-29.94,-16.27,-30.24,9.61,6.77,2.4,stock)
  workshop(-32.32,-30.02,-32.4,-26.64,15.98,5.6,1.37,brick)
  workshop(-32.43,-39.55,-12.71,-39.78,4.1,5.98,1.46,red)
}

// Kelly's Oxfordshire, p.231 (Leicester p16445coll4/51996), Higgins
// Brothers 10–16 New Inn Hall Street, Hedderly, smith in Shoe Lane.
// The subdivision of the frontage and location of the forge within
// the yard are approximate. SE corner shop return is in queen.js.
function furnishingHouse(){
  const front=shed(-131,-24.6,-130.49,7.86,11.75,9.81,2.71,stock)
  const w=front.w/4
  for(let i=0;i<4;i++){
    const x=(i-1.5)*w
    const f=face(front,x,0)
    f.box(0,1.82,.19,w,4.15,.43,ink)
    f.obstacle(0,.33,w,.66)
    for(const k of sides){
      const u=k*w*.44
      f.box(u,1.96,.49,.22,3.93,.4,ink)
      f.box(u,3.32,.59,.42,.21,.43,cream)
      for(const y of [5.41,8.23])sash(f,k*w*.215,y,1.45,1.87,2)
    }
    const a=i%2?1:-1
    door(face(f,a*2.53,.39),0,1.27,3.04,ink)
    const display=face(f,-a*.91,.45)
    display.box(0,1.87,.02,4.95,2.63,.08,pane)
    for(const j of [-1,0,1]){
      const q=j*1.49
      display.box(q,1.01,.12,1.28,.92,.23,oak)
      display.box(q,1.51,.13,1.38,.11,.31,'#805336')
      for(let t=0;t<3;t++){
        display.box(q,.74+t*.29,.25,1.14,.23,.06,'#965d38')
        for(const k of sides)display.ball(q+k*.36,.74+t*.29,.31,.047,.043,.038,gilt)
      }
      if(j===0)opening(display,q,2.02,.83,.74,1,0,oak)
    }
    for(let j=-2;j<=2;j++)display.box(1.01*j,1.9,.39,.048,2.77,.064,ink)
    display.box(0,2.79,.4,5.13,.073,.081,ink)
    f.box(0,3.77,.33,w,.78,.72,ink)
    f.sign(i%2?'HOUSE  FURNISHERS':'HIGGINS  BROTHERS',0,3.78,.717,w-.36,.61,ink,gilt)
  }
  for(const y of [4.21,6.84,9.73])front.box(0,y,.09,front.w,.19,y===4.21?1.54:.42,cream)
  for(const x of [-11.5,-3.8,3.8,11.5])stack(front,x,11.91,-5.74,3,brick)
  const corner=face(front,-front.w/2,-5.87,-pi/2)
  corner.box(-3.82,3.53,.61,.077,.077,1.37,iron)
  corner.beam(-3.82,3.08,.06,-3.82,3.53,1.05,.065,iron)
  corner.cyl(-3.82,3.19,1.13,.21,.14,.47,{gas:'#ffdc99'},4)
  corner.cyl(-3.82,3.48,1.13,.068,.28,.14,iron,4)
  corner.sign('SHOE  LANE',-3.82,3.8,.19,3.39,.51,iron,cream)
  for(const x of [-3.99,-1.3,1.3,3.99]){
    for(const y of [5.38,8.19])sash(corner,x,y,1.29,1.86,2)
    if(x===1.3)door(corner,x)
    else opening(corner,x,1.75,1.95,2.14,3,2,ink)
  }
  const south=shed(-130.49,7.86,-128.04,20.5,9.34,8.36,2.21,lime,clay)
  for(const k of sides){
    const f=face(south,k*3.14,0)
    door(f,k*1.94,1.28,2.63)
    opening(f,-k*.76,1.71,3.41,2.21,4,1,oak)
    for(const y of [4.38,7.07])for(const x of [-1.53,1.53])sash(f,x,y,1.12,1.55,2)
    stack(f,1.79,9.91,-4.41,3,brick)
  }
  // The two wings diverge towards Shoe Lane, with a broad yard
  // between the warehouse and the smithy.
  const returnWall=face(front,0,-11.75,pi)
  for(let i=-4;i<=4;i++){
    const x=i*3.46
    for(const y of [5.4,8.25])sash(returnWall,x,y,1.35,1.66,2)
    if(i===2)loading(returnWall,x,2.42,3.9)
  }
  const smith=workshop(-105.44,-22.21,-107.16,-6.61,12.24,4.76,2.13,brick,clay)
  stack(smith,-4.33,7.4,-3.27,1,brick)
  const wing=workshop(-112.55,-23.07,-114.46,-6.59,7.36,5.59,2.42,stock)
  const end=face(wing,-wing.w/2,-3.68,-pi/2)
  opening(end,0,2.28,3.39,2.48,5,2,iron)
  opening(end,0,5.78,1.58,1.26,2,1,cream)
  workshop(-95.17,-4.51,-119.29,-6.38,13.04,6.93,3.56,brick)
  workshop(-121.41,14.69,-104.92,15.57,2.17,4.64,1.29,stock)
  workshop(-118.94,15.11,-119.52,23.51,5.64,5.7,1.73,brick)
  workshop(-113.63,15.63,-114.31,25.19,6.24,4.92,1.71,lime,clay)
}

// L. Woolley, Oxoniensia 75 (2010), pp.89–90 fig.18. Hyde's 1869
// four-storey cutting and sewing factory, 1875 extension (Jackson's
// Oxford Journal, 16 Oct, p.6e). Long flank on the covered alley.
function hyde(){
  const mill=shed(-96.81,26.89,-95.13,8.95,11.15,13.53,3.05,red)
  const rear=face(mill,0,-11.15,pi)
  for(const f of [mill,rear]){
    for(let i=-2;i<=2;i++){
      const x=i*3.52
      f.box(x-1.68,6.68,.08,.36,13.79,.36,brick)
      for(const y of [2.06,5.33,8.57,11.83]){
        if(y===2.06&&i===0)loading(f,x,2.49,3.4)
        else{
          opening(f,x,y,2.08,2.09,4,2,iron)
          f.box(x,y+1.22,.19,2.54,.18,.27,stock)
        }
      }
    }
  }
  const gable=face(mill,mill.w/2,-5.57,pi/2)
  for(const y of [10.12,12.25,14.25])for(const x of [-3.22,0,3.22]){
    if(y<14||x===0)opening(gable,x,y,1.73,1.35,3,1,iron)
  }
  mill.cyl(6.9,9.7,-10.22,.61,.95,20.42,brick,10)
  for(const y of [18.91,19.58,19.91])mill.cyl(6.9,y,-10.22,.79,.79,.17,red,10)
  // The OS crosses are roofs over passages. Trace just the upper floor.
  const bridge=line(-96.26,-5.26,-96.29,9.11)
  bridge.box(0,4.49,-1.51,bridge.w,2.61,3.46,red)
  bridge.footprint(0,-1.51,bridge.w,3.42)
  pitch(bridge,0,5.8,-1.51,bridge.w,3.61,1.18,slate,red)
  for(const k of sides){
    const end=face(bridge,k*bridge.w/2,-1.51,k*pi/2)
    end.box(0,3.19,0,3.71,.19,.42,iron)
    opening(end,0,4.51,1.86,1.26,3,1,cream)
  }
  // Low works running towards the backs of the Wilberforce.
  workshop(-87.39,-4.62,-70.54,-3.58,3.72,4.73,1.34,brick)
  workshop(-87.51,.71,-70.61,1.23,4.93,5.81,1.61,stock)
  workshop(-89.41,9.4,-89.77,19.02,7.6,5.31,2.09,red)
  workshop(-81.53,9.51,-82.29,18.66,5.39,6.31,1.87,lime)
  workshop(-91.18,-8.83,-91.64,5.44,4.44,6.76,1.57,brick)
  const works=workshop(-89.61,-18.13,-70.47,-16.95,7.36,6.91,1.78,red)
  const end=face(works,-works.w/2,-3.68,-pi/2)
  loading(end,0,2.53,6.91)
  for(const x of [-2.46,2.46]){
    opening(end,x,1.76,1.24,1.47,2,1,iron)
    sash(end,x,4.82,1.12,1.43,2)
    end.beam(1.48*x,6.92,.11,0,8.73,.11,.15,cream)
  }
  const back=face(works,0,-7.36,pi)
  for(let i=-3;i<=3;i++)for(const y of [1.94,4.94])opening(back,i*2.61,y,1.58,1.86,3,2,iron)
  workshop(-90,-17.94,-90.84,-10.84,6.61,5.86,2.21,stock)
}

// Queen Street plots. Three Cups opens into the small inset court at
// the east. The Sun's billiard saloon (Jackson's Oxford Journal,
// 3 Dec 1881, via Oxford History 62–65) is here taken to occupy the
// wide roof behind the Vaults. Its lantern and internal use are inferred.
function queenBacks(){
  workshop(-76.04,8.74,-78.09,28.96,12.34,6.31,2.97,red)
  workshop(-64.08,9.57,-65.58,30.25,4.38,5.13,1.41,stock,clay)
  workshop(-59.58,10.06,-60.41,20.45,7.14,6.44,2.01,brick)
  workshop(-58.34,30.41,-57.9,26.6,2.831,3.64,1.36,lime)
  workshop(-55.94,24.33,-56.3,31.62,2.65,4.81,1.19,red)
  workshop(-50.28,31.83,-50.32,15,1.68,3.26,.76,stock)
  workshop(-67.13,1.48,-74.64,.99,5.49,5.33,1.39,brick,clay)
  workshop(-52.1,7.91,-65.91,6.5,2.21,4.11,.81,stock)
  workshop(-50.35,24.02,-40.21,24.86,4.62,5.78,1.56,lime)
  workshop(-39.83,24.31,-50.37,23.82,10.38,7.31,3.24,red)
  workshop(-39.86,21.637,-29.26,22.046,1.426,5.27,.716,brick)
  const threeCups=shed(-36.61,22.02,-37.26,27.79,6.01,7.89,2.05,stock)
  const inn=face(threeCups,threeCups.w/2,-3.005,pi/2)
  door(inn,0,1.37,2.48,ink)
  for(const k of sides){
    opening(inn,k*1.94,1.68,1.42,1.61,3,2,cream)
    sash(inn,k*1.42,5.45,1.32,1.84,2)
  }
  inn.box(0,3.12,.38,5.96,.16,.94,oak)
  inn.box(0,3.57,.16,5.84,.79,.37,ink)
  inn.sign('THREE CUPS',0,3.56,.36,4.76,.61,ink,gilt)
  const east=shed(-32.03,27.81,-32.11,34.93,3.65,6.73,1.67,brick)
  door(east,1.82)
  for(const x of [-1.97,.12,2.17])sash(east,x,4.93,1.13,1.71,2)
  opening(east,-1.69,1.72,2.58,1.59,4,2,cream)
  const wing=workshop(-37.11,33.83,-36.77,22.22,2.868,5.44,1.433,brick)
  const court=face(wing,-wing.w/2,-1.434,-pi/2)
  door(court,0)
  sash(court,0,4.12,1.26,1.54,2)
  // Western end of the hotel roof steps out behind the bank.
  const hall=shed(-50.32,19.89,-27.93,20.64,11.91,7.12,3.29,brick)
  for(const k of sides){
    const end=face(hall,k*hall.w/2,-5.95,k*pi/2)
    for(const x of [-3.77,0,3.77]){
      opening(end,x,5.02,2.04,2.21,3,2,cream)
      arch(end,x,6.26,1.17,.54,.19,.16,stock)
    }
    hall.box(0,10.79,-5.95+k*.96,13.2,1.24,.13,pane)
    for(let i=-6;i<=6;i++)hall.box(i,10.79,-5.95+k*1.04,.079,1.31,.12,iron)
  }
  pitch(hall,0,11.41,-5.95,13.58,2.32,.64,slate,stock)
  workshop(-28.19,14.54,-16.36,14.68,4.84,6.54,1.73,red)
  workshop(-28.08,18.64,-6.21,18.69,4.17,5.7,1.38,stock)
}

export function cornmarketYards(){
  crownYard()
  furnishingHouse()
  hyde()
  queenBacks()
}
