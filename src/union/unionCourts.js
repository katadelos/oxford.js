import {particulars} from './michaelDisplays.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {placed,retain} from '../core/placement.js'
import {facade} from '../core/facade.js'
import {parcel,gravel} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'
import {material} from '../architecture/materials.js'
import {face,pitch,gradedSill,brickHead,sides,pi} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {streetRange} from '../architecture/stoneRange.js'
import {streetDormer} from '../architecture/roofs/streetDormer.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {recessedShop} from '../architecture/shopfront.js'
import {bottle} from '../architecture/shopVessels.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {pavedApron} from '../survey/pavedApron.js'
import {light,ledge,gutter,ridge,architrave,keystone,fillet,cornice,oak,iron,
  red,buff,stone,dress,old,grey,tiles,green} from './streetFabric.js'

// 1909, before the Union's north extension. The two grids are independent:
// Stroud's carriageway on St Michael's and the east door in Frewin Court.
// OS SP 512 062 and Earth obliques constrain the long sheds and return
// wings. Keep the two light wells, transverse yard and the turn to the arch.
const source='OS 25-inch SP 512 062, Earth L20, EA DSM. Kelly’s 1899, New Inn Hall Street East and Frewin Court.'
const inferred='Lost service elevations, yard paving, occupancy boundaries, finishes and roof breaks.'
const wine=material('brick','#814939'),timber=material('wood','#694531')
const walling=material('rubble','#b7a384'),lead=material('lead','#656563')
function grid(s,x,z,a){
  const c=Math.cos(a),t=Math.sin(a)
  return (u,v,yaw=0)=>{
    const X=x+c*u+t*v,Z=z-t*u+c*v
    return placed(s.level(X,Z),X,Z,a+yaw,0)
  }
}
function site(id,depth,eaves,wall,rise,cover,hip=false){
  return {id:'union/courts/'+id,source,period:1909,inferred,depth,eaves,wall,
    roof:{kind:hip?'hipped':'pitched',rise,cover}}
}
function door(f,id,x,width,height,sill=gradedSill(f,x,width,.085)){
  historicDoor(f,{id,x,width,height,sill,head:'square',hardware:'scroll',boards:8,kind:'boarded',paired:true,paint:oak,trim:'#423223'})
  ledge(f,x,sill+height+.033,width+.277,fillet,.057,stone,.073)
}
function loading(f,x,y){
  const g=retain(f,'lifting-tackle')
  g.box(x,y,.491,.191,.211,1.352,timber)
  for(const k of sides){
    g.beam(x+k*.754,y-.788,.04,x+k*.069,y-.084,.917,.109,timber)
    g.box(x+k*.118,y-.121,1.011,.031,.413,.192,iron)
  }
  g.cyl(x,y-.219,1.011,.135,.135,.128,iron,14,pi/2)
  g.cyl(x,y-.219,1.011,.046,.046,.329,lead,10,pi/2)
  const rope=material('wood','#b09161')
  g.cyl(x,y-1.17,1.123,.013,.013,1.905,rope,6)
  g.cyl(x,y-.549,.899,.013,.013,.657,rope,6)
  g.beam(x,y-.87,.899,x,y-1.416,.169,.023,rope)
  const hook=[[x,y-2.104,1.123],...samples(16,t=>[x+.103*Math.sin(t*4.7),y-2.299+.103*Math.cos(t*4.7),1.123])]
  ironBar(f,hook,{width:.027,depth:.029})
}

// Stable doors, high lights over the mangers and a boarded hay door.
// Use the tall end of the range nearest the through yard for the loft.
function wing(id,base,w,d,h,n,wall,doors=false,{end,hip=false,loft,backLights=0}={}){
  const rise=Math.min(2.53,d*.294),f=face(base,0,d/2)
  f.w=w
  const spec=site(id,d,h,wall,rise,h<6?tiles:grey,hip)
  if(end)spec.gableEnds=[end]
  const {front,rear,ends}=streetRange(spec,f)
  function casement(g,name,x,y,width,height){
    light(g,name,x,y,width,height,2,'casement',3)
    brickHead(g,x,y+height/2,width,wall===buff?wine:red)
  }
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),cart=doors&&(i===0||i===n-1)
    if(cart){
      door(front,'cart-'+i,x,Math.min(2.39,w/n-.522),2.569)
      if(h<5.43&&h>3.8)light(front,'hay-'+i,x,Math.min(3.589,h-.601),1.08,.651,3,'fixed',2)
    }else casement(front,'court-'+i,x,doors?2.122:1.752,Math.min(1.362,w/n-.47),doors?1.037:1.38)
    if(i===loft){
      door(front,'loft',x,1.602,2.184,3.348)
      loading(front,x,5.976)
    }else if(h>5.43)casement(front,'upper-'+i,x,4.475,1.065,1.392)
    if(h>8.52)light(front,'attic-'+i,x,7.48,1.137,1.469)
    if(doors&&i>0){
      const a=x-w/n/2
      front.box(a,h/2-.33,.042,.394,h+.653,.229,wall)
      front.box(a,h-.411,.086,.483,.143,.279,stone)
      front.box(a,.347,.082,.516,.793,.303,old)
    }
  }
  if(end){
    const g=ends[end]
    const count=d>6?2:1
    for(let i=0;i<count;i++){
      const x=d*((i+.5)/count-.5)
      casement(g,'lower-'+i,x,1.843,1.244,1.419)
      if(h>5.8)casement(g,'upper-'+i,x,4.606,1.183,1.468)
      if(h>8.5)light(g,'second-'+i,x,7.298,1.086,1.378)
    }
    if(!hip&&rise>1.72)light(g,'vent',0,h+.443,1.026,.784,2,'fixed',2)
  }
  for(let i=0;i<backLights;i++){
    const x=w*((i+.5)/backLights-.5)
    casement(rear,'high-'+i,x,2.548,1.197,.966)
    if(h>6.43)light(rear,'rear-'+i,x,4.919,1.017,1.284,2)
  }
  if(h>5.7)ridge(front,hip?0:w*.36,h+rise,-d/2,w<5?2:3)
  gutter(front,h)
  gutter(rear,h)
  return front
}

function westCourt(west){
  wing('scullery',west(-17.2,13.06),2.64,5.52,5.29,1,buff)
  wing('kitchen',west(-7.9,13.5),4.59,6.72,7.24,2,red,false,{end:1})
  const stalls=wing('stalls',west(.12,27.97,-pi/2),23.12,4.03,4.93,7,red,true,{end:1,backLights:5})
  wing('stable',west(4.46,15.03,pi/2),8.82,4.64,6.28,3,buff,true,{loft:0})
  wing('north-traps',west(5.35,21.55),6.45,4.21,4.28,2,wine,true,{end:1})
  wing('south-traps',west(6.12,30.1,pi),7.94,4.26,3.86,3,buff,true,{end:-1})
  for(const [v,w] of [[16.95,11.87],[22.48,11.42],[39.56,15.56]]){
    const f=west(-17.61+w/2,v)
    f.box(0,.77,0,w,2.33,.34,walling)
    for(const k of sides)f.box(0,1.998,k*.122,w+.07,.127,.283,stone,0,0,k*.311)
    f.block(0,0,w,.34,false)
  }
  // These are open ground. A solid footprint here would report the horse
  // yards as a building and put a flat slab across the sloping approach.
  for(const [u,v,w,d] of [[-9.61,19.74,15.64,5.2],[-9.51,31,15.09,16.73],[-7.08,47.1,18.21,14.23],[4.93,25.86,5.54,4.33]]){
    const f=west(u,v)
    parcel([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>f.survey(a*w/2,b*d/2)),gravel)
  }
  for(let i=0;i<7;i++)
    pavedApron(stalls,-11.56+.261+i*23.12/7,0,23.12/7-.522,.812,3,1,.063,.025)
  // Hitching eyes in the brick piers. The iron loops tip away from the
  // staples so the projecting edge is visible from the carriageway.
  for(let i=-2;i<=2;i++){
    const x=(i+.5)*23.12/7
    stalls.cyl(x,1.329,.27,.029,.029,.212,iron,8,0,pi/2)
    sweep(stalls,iron,samples(20,t=>[x+.084*Math.sin(2*pi*t),1.249+.084*Math.cos(2*pi*t),.36],true),
      [[-.011,-.009],[.011,-.009],[.011,.009],[-.011,.009]],{up:[0,0,1],closed:true,loop:true})
  }
}

// The building bridges a setback at ground level on the Union side.
// Reserve the full 1.62 m at the bend but return the brick pier against
// the shop. The upper wall and the short end bear on that same pier.
function auctionRooms(base){
  const w=11.93,d=14.41,h=9.43,recess=1.62,bottom=3.65,top=12.89
  const p=face(base,0,d/2),spec=site('auction',d,h,red,3.46,grey)
  p.w=w
  const model=building(p,{...spec,width:w})
  const side=face(base,-w/2,0,-pi/2),front=face(base,0,d/2)
  const projection=.819,leaf=.248
  const depth=d-projection
  front.cut=facade(front,w,h,-1.12,red,projection)
  const f=model.elevation('front',front,{base:-1.12})
  f.facing={depth:projection,left:0,right:0}
  p.footprint(0,-d/2,w,d)
  p.block(recess/2,-d/2,w-recess,d,false)
  p.block((-w+recess)/2,-1.72,recess,3.44,false)
  p.box(leaf/2,(bottom+h)/2,-(projection+d)/2,w-leaf,h-bottom,depth,red)
  const groundWidth=w-recess-leaf
  p.box((recess+leaf)/2,(bottom-1.12)/2,-(projection+d)/2,groundWidth,bottom+1.12,depth,red)
  p.box((-w+recess+leaf)/2,(bottom-1.12)/2,-(3.44+projection)/2,recess+leaf,4.77,3.44-projection,red)
  const upperPlane=face(side,-projection/2,0)
  upperPlane.cut=facade(upperPlane,depth,h,bottom,red,leaf)
  const upper=model.elevation('lane',upperPlane,{width:depth,base:bottom})
  const lowerPlane=face(side,-1.72,-recess)
  lowerPlane.cut=facade(lowerPlane,d-3.44,bottom,-1.12,wine,leaf)
  const lower=model.elevation('passage',lowerPlane,{width:d-3.44,top:bottom,base:-1.12})
  for(let i=-2;i<=2;i++)for(const y of [5.177,7.987])
    light(upper,'landing-'+i+'-'+y,i*2.633,y,1.191,1.813)
  for(let i=0;i<4;i++)light(lower,'office-'+i,(i-1.5)*2.588,1.787,1.174,1.773)
  for(let i=0;i<8;i++){
    const x=-d/2+.236+i*1.477
    side.box(x,3.574,-.782,.154,.173,1.696,timber)
    side.beam(x,2.887,-1.553,x,3.509,-.66,.115,timber)
  }
  pavedApron(side,-d/2,-recess,d-3.44,recess,13,2,.085,.062)
  for(const k of sides){
    const x=k*w/4
    const display=recessedShop(f,{id:'agency-'+k,x,width:w/2,setback:.584,base:-1.12,
      shop:{name:k<0?'FRANKLIN & JONES':'W. T. & T. FRANKLIN',entry:-k,
        tint:k<0?green:'#4b312b',trade:'agent',style:'oak',lights:3,shelves:0}})
    particulars(display,-k,k<0?green:'#4b312b','F')
    for(const u of [x-1.413,x+1.413]){
      light(f,'upper-'+u,u,5.246,1.373,2.035)
      architrave(f,u,5.246,1.373,2.035,true)
      light(f,'garret-'+u,u,8.015,1.291,1.651)
      brickHead(f,u,8.84,1.291,wine)
    }
  }
  for(const y of [3.802,6.748])ledge(f,0,y,w,fillet,.074,dress,.136)
  ledge(f,0,9.083,w,cornice)
  const lofts=[-3.066,3.066].map(x=>streetDormer(x,spec,{width:2.012}))
  pitch(p,0,h,-d/2,w,d,top-h,grey,red,sides,[],lofts.map(a=>a.wing))
  lofts.forEach((a,i)=>a.build(model,f,i))
  gutter(f,h)
  ridge(p,3.826,top,-d/2)
  ridge(p,-3.87,top,-d/2,2)
}


// Jackson's Oxford Journal, 14 Oct 1882, via Oxford History, Frewin
// Court. A foreman's residence, stores and a bottle-washing shed behind
// the wine shop. Hoist, cask dimensions and loft hardware inferred.
function wineStore(base){
  const p=face(base,0,5.88),w=13.12
  p.w=w
  const spec=site('wine-store',11.76,7.39,buff,3.236,tiles)
  const {front:f,ends}=streetRange({...spec,gableEnds:[1]},p)
  for(const [i,x] of [-4.87,-1.64,1.64,4.87].entries()){
    if(i===1){
      door(f,'receiving',x,2.537,3.039)
      door(f,'loading',x,1.942,2.198,4.183)
      loading(f,x,6.89)
    }else{
      for(const y of [1.869,5.447]){
        const rise=.225,base=y-1.013
        light(f,'store-'+i+'-'+y,x,y,1.653,2.026,4,'segmental',5)
        jointedArch(face(f,x,.073),{width:1.699,spring:base+1.801,rise,base,band:.168,count:13,
          depth:.156,palette:[wine,red,red],key:false,rows:7,arris:.009})
        keystone(f,x,base+1.977,.212,.259)
      }
    }
  }
  for(let i=-2;i<=2;i++){
    const x=i*3.21
    f.box(x,3.628,.051,.296,7.488,.197,red)
    for(const y of [.44,3.776,6.958])f.box(x,y,.09,.395,.229,.256,dress)
  }
  for(const y of [3.744,7.033])ledge(f,0,y,w,fillet,.143,dress,.196)
  for(const x of [-3.68,0,3.68])light(ends[1],'east-'+x,x,5.461,1.258,1.911)
  light(ends[1],'loft',0,8.612,1.087,1.401,2,'casement',3)
  ridge(f,4.61,10.626,-5.88)
  gutter(f,7.39,5.913)
}
function cask(f,x,z){
  const g=face(f,x,z),bulge=t=>.351+.064*Math.sin(pi*t)
  for(let j=0;j<18;j++)
    revolve(g,j%3?timber:material('wood','#815337'),samples(8,t=>[t,bulge(t)]),{
      steps:2,start:j*pi/9,angle:pi/9-.007,range:105})
  g.cyl(0,.488,0,.348,.346,.974,timber,18)
  for(const y of [.067,.272,.729,.932]){
    const hoop=t=>[t,bulge(t)+.009]
    revolve(g,iron,[hoop(y-.025),hoop(y+.025)],{steps:24,range:105})
  }
  g.block(0,0,.801,.801,false)
}

export function unionCourts(s){
  westCourt(grid(s,163.4,185.26,.36))
  const east=grid(s,239.4,210.2,.335)
  const long=wing('cycle-works',east(-.03,-27.56,-pi/2),15.72,9.76,9.49,5,red,false,{end:1})
  ivy(long,[[-5.709,3.677,.098,.31,2.82],[-4.449,5.977,.126,1.461,.318]])
  wing('cutting-room',east(9.99,-30.05,pi/2),15.72,10.12,8.16,5,buff,true,{loft:4})
  wing('cross-range',east(7.94,-15.77),16,7.95,7.54,0,wine,false,{end:-1})
  wing('lean-to',east(11.94,-21.05),14.02,2.7,4.37,0,red)
  wing('north-store',east(20.87,-35.05,pi),11.13,6.25,6.71,3,red)
  wing('mews',east(20.93,-25.83,-pi/2),11.99,5.36,6.98,3,wine,true,{loft:0})
  // End the rear residence on the inside line of the Cornmarket return.
  wing('residence',east(20.4,-13.79),8.73,11.94,7.75,3,buff,true,{hip:true})
  wing('office-back',east(6.88,-6.74),12.21,9.99,9.53,0,red,false,{end:-1})
  wing('stairs',east(14.5,-9.65),3.2,4.16,4.4,1,wine)
  const wash=wing('bottle-wash',east(18.97,-3.31,pi),12.26,3.14,3.27,4,red,true)
  auctionRooms(east(6.94,5.48))
  wineStore(east(19.51,6.42))
  for(const x of [-4.468,-3.527,3.325])cask(wash,x,.537)
  const rack=retain(wash,'bottles')
  for(const h of [.413,.909]){
    rack.box(-1.611,h,.283,2.62,.077,.494,timber)
    for(let j=0;j<14;j++)bottle(wash,-2.8+.178*j,h+.041,.363,j,'wine')
  }
  for(const x of [-2.814,-.412])rack.box(x,.46,.401,.097,.929,.104,timber)
  wash.block(-1.611,.284,2.62,.486,false)
}
