import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {entranceDepth,recessedEntrance} from '../../architecture/entrance.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {yardGate} from '../../architecture/yardGate.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {run,face,pitch,wall,stack,brickHead,gradedSill,groundLevel,pi,sides,iron,brick} from '../../architecture/range.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {millWheelPit,millWheelRotor,sluiceGate} from '../../architecture/millGear.js'
import {placed} from '../../core/placement.js'
import {thames} from '../../water/thamesLevels.js'
import {ivy} from '../../landscape/shoots.js'

// Botley before the widening. OS 25-inch Botley sheet, milestone,
// mill head and the fork at 87. Use the small breaks between ranges
// rather than extending the main-road houses across the yards.
const sheet='OS 25-inch Botley, mill, plots 84–89, 161 and 447–449. '
const stone=material('rubble','#baa88d'),dress=material('ashlar','#c7b79e')
const red=material('brick','#9b5c44'),lime=material('render','#d7cbae')
const slabs=material('slate','#887b66'),tiles=material('tile','#825040')
const chalk='#e3d9c0',green='#354a40',umber='#594435',oak=material('wood','#58412e')
const paint=material('paint',chalk)

function light(f,id,x,y,width,height,lights=2,kind='casement',rows=3){
  f.opening({id,x,y,width,height,lights,kind,rows,trim:paint})
}
function entry(f,id,x,width,height,colour,kind='boarded'){
  const sill=gradedSill(f,x,width,.115)
  f.door({id,x,width,height,sill,paint:colour,trim:chalk,kind})
  f.box(x,sill-.114,.14,width+.27,.202,.52,dress)
  return sill+height
}
function drain(f,h,side){
  const x=side*(f.w/2-.218),lip=h-.077
  eavesGutter(f,f.w+.078,lip)
  fallPipe(f,x,lip,groundLevel(f,x))
}

// Taunt CC97/02370, 1892, from the stream. Three panes across each
// sash. The white shutters fold right back on the lower wall. The two
// porch posts carry the exposed end frame in front of the door.
function shutters(f,x,y,w,h){
  const leaf=w/2-.014
  for(const k of sides){
    const u=x+k*(w/2+.045+leaf/2)
    f.box(u,y,.049,leaf,h,.047,paint)
    for(const j of sides){
      f.box(u+j*(leaf-.076)/2,y,.082,.076,h,.028,paint)
      f.box(u,y+j*(h-.093)/2,.082,leaf-.152,.093,.028,paint)
      const v=y+j*h*.356
      f.cyl(x+k*(w/2+.022),v,.064,.015,.015,.13,iron,10)
      f.box(u-k*.069,v,.1,leaf-.13,.036,.009,iron)
      for(const t of sides)f.cyl(u-k*.069+t*(leaf/2-.107),v,.108,.009,.009,.009,iron,8,0,pi/2)
    }
    f.box(u,y,.082,leaf-.152,.106,.028,paint)
  }
}
function porch(f){
  const eaves=2.41,rise=1.18,half=1.35,z=1.78
  // Leave the truss open to the shadow of the rafters.
  pitch(face(f,0,.99,pi/2),0,eaves,0,2.01,2*half,rise,slabs,oak,[])
  for(const k of sides){
    const x=k*1.08
    f.box(x,.063,z,.253,.296,.255,dress)
    f.box(x,1.27,z,.146,2.17,.145,oak)
    f.block(x,z,.16,.16,false)
    f.box(x,2.316,.96,.154,.159,1.94,oak)
    f.beam(x,1.803,z,x,2.29,1.269,.099,oak)
    f.beam(x,1.885,z,k*.627,2.34,z,.102,oak)
    f.beam(k*half,eaves-.077,1.965,0,eaves+rise-.077,1.965,.151,oak)
    for(const v of [.19,.72,1.25,z])f.beam(k*half,eaves-.129,v,0,eaves+rise-.129,v,.107,oak)
    f.cyl(x,2.338,1.862,.025,.025,.018,iron,10,0,pi/2)
  }
  f.box(0,2.326,z,2.34,.137,.153,oak)
  f.box(0,2.881,z,.101,1.098,.114,oak)
  f.box(0,.004,.917,2.04,.129,1.85,dress)
}
export function georgeInn(){
  const h=6.03,d=7.94
  const {front,rear,ends}=streetRange({id:'botley-village/george',period:1900,
    source:sheet+'Taunt, Historic England CC97/02370 (1892), river face, porch and shutters.',
    inferred:'Roof pitch, road gable, rear, colours and depth of porch. Lower lettering obscured.',
    from:[-1955.93,230.71],to:[-1955,218.97],depth:d,eaves:h,wall:stone,
    gableEnds:sides,storeys:2,roof:{rise:3.42,cover:slabs}})
  for(const [i,x] of [-3.49,3.01].entries()){
    light(front,'upper-'+i,x,4.83,1.28,1.65,3,'sash',4)
    light(front,'parlour-'+i,x,1.607,1.31,1.72,3,'sash',4)
    shutters(front,x,1.607,1.31,1.72)
    front.box(x,2.564,.014,1.64,.184,.15,oak)
  }
  front.sign('THE GEORGE INN',-.23,5.247,.036,4.756,.56,'#cfc2a8','#383125')
  entry(front,'river-door',-.19,1.15,2.074,green,'panelled')
  porch(face(front,-.19,0))
  ivy(front,[[-4.91,3.57,.129,.676,2.47],[-2.21,3.24,.127,1.14,.455],
    [-1.61,3.97,.095,.34,.86],[.089,4.032,.096,.394,.613],[1.368,3.34,.134,1.61,.46],
    [4.34,2.61,.156,.416,1.34]])
  stack(front,-4.85,9.23,-d/2,3,brick)
  const road=ends[1]
  const head=entry(road,'road-door',-1.83,1.07,2.16,green,'panelled')
  road.box(-1.83,head+.104,.036,1.477,.202,.206,dress)
  for(const k of sides)light(road,'room-'+k,k*1.83,4.303,1.25,1.52,3,'sash',4)
  light(road,'bar',1.83,1.625,1.44,1.63,3,'sash',4)
  light(road,'attic',0,7.073,.98,1.22)
  light(ends[-1],'mill',-1.987,4.33,1.026,1.217)
  road.box(2.93,4.05,1.19,.077,.088,2.56,iron)
  road.beam(2.93,3.29,0,2.93,4.05,1.023,.057,iron)
  for(const z of [1.16,2.34])road.cyl(2.93,3.739,z,.022,.022,.606,iron)
  road.box(2.93,2.961,1.75,.092,1.12,1.412,oak)
  for(const k of sides)road.sign('GEORGE',2.93+k*.054,2.961,1.75,1.29,.887,'#482d22',chalk,k*pi/2)
  for(const x of [-3.6,0,3.6])light(rear,'upper-'+x,x,4.46,1.25,1.44)
  for(const k of sides)light(rear,'kitchen-'+k,k*3.6,1.51,1.35,1.31)
  entry(rear,'yard',0,.942,2.022,umber)
  drain(rear,h,-1)
  // Retain the thin strip of paving between the posts and the water.
  wall(-1952.47,211.9,-1952.93,234.64,1.03,stone)
  wall(-1961.1,211.3,-1952.47,211.9,1.05,stone)
}

// Set back behind the two flanking ranges, with a narrow way to the
// long stable on the east. HT12686 is a later catalogue description,
// used for the brick only. Keep lettering to the mapped name.
function blackHorse(){
  const h=6.19,d=9.18,rise=3.26
  const {front,rear,ends}=streetRange({id:'botley-village/black-horse',period:1900,
    source:sheet+'Black Horse (P.H.). Historic England HT12686, 1921 catalogue, brick.',
    inferred:'Storeys, bar and lobby, window positions, roof, paint and sign treatment.',
    from:[-2011.32,209.34],to:[-2024.17,211.12],depth:d,eaves:h,wall:red,
    frontDepth:entranceDepth(.49),gableEnds:sides,storeys:2,roof:{rise,cover:tiles}})
  const sill=gradedSill(front,0,1.49,.151)
  recessedEntrance(front,{id:'lobby',x:0,width:1.49,setback:.49,wall:red,
    threshold:{thickness:.204,projection:.327,material:dress},
    door:{id:'bar',sill,height:2.092,width:1.182,fanlight:'square',fanHeight:.346,paint:green,trim:chalk}})
  brickHead(front,0,sill+2.438,1.49)
  for(const x of [-4.76,-2.33,0,2.33,4.76]){
    light(front,'room-'+x,x,4.58,1.178,1.632,3,'sash',4)
    brickHead(front,x,5.396,1.178)
    light(rear,'room-'+x,-x,4.547,1.157,1.42,2,'sash',4)
    if(x===0)continue
    light(front,'bar-'+x,x,1.612,1.544,1.836,4,'sash',4)
    brickHead(front,x,2.53,1.544)
    light(rear,'yard-'+x,-x,1.478,1.23,1.36)
  }
  entry(rear,'yard-door',0,1.074,2.14,green)
  front.box(0,3.293,.057,7.954,.648,.14,green)
  front.sign('BLACK HORSE',0,3.293,.131,6.672,.576,green,chalk)
  for(const k of sides){
    front.box(0,3.293+k*.342,.095,8.057,.076,.231,oak)
    front.box(0,3.293+k*.297,.133,7.894,.015,.02,chalk)
    stack(front,k*5.546,h+rise-.245,-d/2,3,brick)
    light(ends[k],'stair',k*2.251,2.953,.855,1.659,2,'sash',4)
    light(ends[k],'attic',-k*1.268,6.892,.781,.952)
  }
  for(const f of [front,rear]){
    f.course({y:.369,height:.123,depth:.147,z:.019,material:material('brick','#6f4035')})
    drain(f,h,1)
  }
  // The front wall runs obliquely back from the road. Leave the full
  // forecourt between the two houses open to a cart from the turnpike.
  parcel([[-2026.7,201.3],[-2009,203.2],[-2008.6,217.6],
    [-2011.12,218.09],[-2011.58,209.89],[-2024.17,211.12]],gravel)
}

const reed=material('slate','#a18659'),slate=material('slate','#5a5d60')
// Taunt HT12687, catalogue: stone rows and a thatched end cottage.
// Its precise position is uncertain. Put the low eaves on the short
// end of the row at the bend, keeping the mapped break in roof line.
function cottages(name,line,n,d,h,rise,wall,cover,options={}){
  const {ends=sides,stacks,doors=[],attic=false,dormers=[]}=options
  const spec={id:'botley-village/'+name,period:1900,
    source:sheet+'Taunt HT12687, catalogue, local materials only.',
    inferred:'House divisions, heights, joinery, stack positions and assignment of roof coverings.',
    depth:d,eaves:h,wall,gableEnds:ends,storeys:2,roof:{rise,cover}}
  const roofs=dormers.map(x=>streetDormer(x,spec,{width:1.64,maxRise:.768,maxHeight:1.084}))
  spec.roof.crossings=roofs.map(r=>r.wing)
  const {front,rear,model,ends:gables}=streetRange(spec,run(...line))
  roofs.forEach((r,i)=>r.build(model,front,i))
  const bay=front.w/n,brickwork=wall===red
  for(let i=0;i<n;i++){
    const id='house-'+(i+1),x=(i+.5-n/2)*bay,hand=doors[i]??(i%2?-1:1)
    const doubleFront=bay>9
    const door=doubleFront?x:x-hand*.264*bay,room=x+hand*(doubleFront?.278:.184)*bay
    const width=Math.min(1.708,bay*.344),high=h-1.153
    const head=entry(front,id,door,1.004,2.053,hand>0?green:umber,brickwork?'panelled':'boarded')
    if(brickwork)brickHead(front,door,head,1.004)
    else front.box(door,head+.091,.014,1.364,.173,.124,oak)
    if(bay>6.22)light(front,id+'-landing',door,high-.05,.788,.979,1)
    for(const u of doubleFront?[room,2*x-room]:[room]){
      const low=groundLevel(front,u)+1.445
      const lower=id+(u===room?'-parlour':'-hall'),upper=id+(u===room?'-room':'-chamber')
      if(brickwork){
        for(const [label,y] of [[lower,low],[upper,high]]){
          light(front,label,u,y,1.256,1.57,3,'sash',4)
          brickHead(front,u,y+.785,1.256)
        }
      }else{
        light(front,lower,u,low,width,1.243,width>1.51?3:2)
        light(front,upper,u,high,Math.min(1.31,width),1.079)
        front.box(u,low+.705,.014,width+.327,.16,.124,oak)
      }
    }
    if(doubleFront)light(rear,id+'-scullery',room-2*x,1.412,1.194,1.067)
    entry(rear,id+'-yard',-door,.929,1.984,umber)
    light(rear,id+'-kitchen',-room,1.463,1.26,1.088)
    light(rear,id+'-back',-room,high,1.084,1.068)
  }
  for(const k of ends){
    const g=gables[k]
    if(attic)light(g,'loft',0,h+.938,.748,.938,1)
    if(d>6.1){
      light(g,'side',k*(d/2-1.563),1.52,1.067,1.219)
      light(g,'stair',-k*(d/2-1.514),h-1.766,.784,1.098,1)
    }else light(g,'side',k*1.309,1.466,.998,1.207)
  }
  for(const x of stacks)stack(front,x,h+rise-.22,-d/2,Math.abs(x)<1?3:2,brick)
  if(cover!==reed){
    drain(front,h,1)
    drain(rear,h,-1)
  }
}

// Frontages read clockwise from the inn. In particular the houses on
// the inside of the bend face the lane, away from the turnpike.
export function botleyVillage(){
  georgeInn()
  cornMill()
  blackHorse()
  cottages('mill-yard',[-1996,207.76,-2008.36,209.48],2,7.65,5.41,3.26,stone,slabs,
    {stacks:[-5.38,5.38],attic:true,doors:[-1,1],dormers:[-1.967,1.967]})
  yardGate(run(-1995.13,206.08,-2008.19,205.18),
    {clear:3.92,height:.684,pier:.37,wall:stone,cap:dress,leaves:false})
  cottages('horse-west',[-2029.59,204.33,-2039.76,206.32],2,7.84,5.22,3.54,stone,slabs,{stacks:[0]})
  cottages('fork-east',[-2057.79,208.69,-2058.47,198.13],2,11.18,5.19,4.26,red,tiles,
    {stacks:[0],attic:true})
  cottages('north-pair',[-2106.47,178.78,-2096.15,179.79],2,8.64,5.11,3.95,stone,slabs,{stacks:[0]})
  cottages('north-lodge',[-2075.1,182.64,-2065.06,183.34],1,5.61,5.59,2.63,lime,slate,
    {stacks:[-4.27,4.27]})
  cottages('turnpike',[-2137,193.98,-2148,195.47],2,6.91,5.18,2.76,red,slate,{stacks:[0]})
  cottages('lane-east',[-2125.54,232.24,-2099.03,221.13],5,5.47,5.02,2.83,stone,slabs,
    {stacks:[-11.52,0,11.52]})
  cottages('lane-west',[-2141.56,239.45,-2129.54,235.46],2,7.73,5.33,3.42,stone,slabs,
    {ends:[1],stacks:[-5.23,5.23],dormers:[0]})
  cottages('lane-end',[-2147.74,241.5,-2141.56,239.45],1,7.04,4.47,3.76,stone,reed,
    {ends:[-1],stacks:[-2.37]})
  cottages('fork-west',[-2167.95,207.86,-2162.3,224.52],3,5.67,5.17,2.78,stone,slabs,
    {stacks:[-7.92,2.96]})
  cottages('court',[-2154.71,224.04,-2135.3,213.21],4,5.16,4.82,2.53,stone,slabs,
    {stacks:[-5.53,5.53]})
  cottages('orchard-head',[-2125,241.63,-2148.06,249.36],4,7.57,5.16,2.74,red,tiles,
    {stacks:[-5.98,5.98]})
  cottages('diagonal',[-2081.23,243.09,-2070.03,255.32],3,4.76,4.92,2.27,stone,slabs,{stacks:[0]})
  cottages('paddock',[-2153.04,268.41,-2169.06,246.12],4,7.83,5.41,3.55,stone,slabs,
    {stacks:[-6.86,6.86],attic:true})
  cottages('hinksey-lane',[-2134,301,-2156,312],3,8.08,5.24,2.91,red,slate,{stacks:[-7.4,0,7.4]})
  cottages('south-field',[-2090,337,-2100,322],2,6.27,5.02,3.14,stone,slabs,{stacks:[0]})
  cottages('garden-row',[-2052.49,243.23,-2067.73,227.61],3,6.61,5.25,3.16,stone,slabs,
    {stacks:[-9.92,3.65]})
  cottages('seacourt-house',[-2191.5,156.32,-2212.38,165.1],2,6.22,5.64,3.18,stone,slabs,
    {stacks:[-10.42,0,10.42],attic:true})
  cottages('seacourt-north',[-2226.78,140.06,-2201.98,126.28],3,7.64,5.78,3.44,red,tiles,
    {stacks:[-13.26,0,13.26]})
  cottages('poplar-east',[-2324,281,-2336,287],1,9,5.71,3.78,red,tiles,{stacks:[-5.87,5.87]})
  cottages('pound',[-2295,263,-2308,269],2,9.53,5.84,4.12,stone,slabs,{stacks:[0]})
  cottages('farm',[-2395,374,-2406,378],1,11.44,5.71,4.18,stone,slabs,{stacks:[-5.1,5.1]})
}

// Crawley, POX0633172, c.1900 from the south. The white gable stands
// higher than the boarded mill. A single small light beside the hatch
// over the tail, and a roof light on the same pitch. The west end is
// partly hidden by the low outbuilding. OXFAS17 part 1 pp 20,31 for
// the two arms. Taunt HT01815 catalogue for the timber infill.
const mill={period:1900,storeys:2,
  source:sheet+'Botley Mill (Corn), Crawley POX0633172, Taunt HT01815 catalogue, OXFAS17 part 1.',
  inferred:'Section, wheel size, head sluice, north loading face and west return.'}
const clapboard=stockSection('botley-mill-boarding',[
  [-.5,-.5],[.45,-.5],[.5,-.456],[-.106,.5],[-.5,.5]
])(material('wood','#887460'))
function cornMill(){
  const line=run(-1943,235,-1961,237.1),water=thames(235),d=8.68
  const f=placed(line,0,0,0,water+1.43-line.datum),half=line.w/2
  const store=face(f,half,-d/2,pi/2)
  store.w=d
  const split=1.31,depth=half-split
  const house=streetRange({...mill,id:'botley-village/mill-house',depth,eaves:5.427,
    wall:lime,gableEnds:sides,roof:{rise:3.51,cover:slabs}},store)
  const south=house.ends[1],north=house.ends[-1]
  for(const y of [4.318,7.151])light(south,'loft-'+y,-.208,y,.697,1.104,2,'fixed',3)
  for(const k of sides){
    light(house.front,'side-'+k,k*2.49,4.055,1.12,1.43)
    light(north,'office-'+k,k*2.349,1.526,1.06,1.394)
    light(north,'upper-'+k,k*2.349,4.118,1.082,1.41)
  }
  entry(house.front,'yard',0,1.072,2.086,umber)
  for(const [i,sill] of [.124,2.854].entries()){
    historicDoor(north,{id:'loading-'+i,sill,width:1.81,height:2.134,paired:true,
      head:'square',paint:'#69503c',trim:'#937b5e',projection:.053})
  }
  north.box(0,5.452,.912,.203,.248,2.456,oak)
  north.beam(0,6.57,.04,0,5.481,1.614,.151,oak)
  north.cyl(0,5.256,1.943,.177,.177,.104,iron,16,pi/2)
  north.cyl(0,4.041,2.103,.019,.019,2.49,iron,8)
  light(north,'attic',0,7.274,1.06,1.174)

  // A framed floor bridges the leat. Keep its two feet independent of
  // the wall above, with daylight under the tail between the piers.
  const mid=(split-half)/2,loft=face(f,mid,0),base=1.12,h=4.361,rise=3.582
  loft.w=half+split
  const {front,rear,ends}=streetRange({...mill,id:'botley-village/mill',wall:oak,
    depth:d,eaves:h,gableBase:base,gableEnds:[-1],roof:{rise,cover:slabs}},loft)
  const west=-3.87,east=-8.386
  f.box((west+split)/2,(base-2.63)/2,-d/2,split-west,base+2.63,d,stone)
  for(const z of [-.292,-d/2,-d+.292]){
    f.box(east,-.741,z,1.245,3.75,.871,stone)
    f.box(-6.14,base-.113,z,5.85,.316,.396,oak)
    for(const k of sides)f.beam(-6.14+k*2.22,base-.984,z,-6.14+k*1.353,base-.215,z,.212,oak)
  }
  const cell=loft.w/4
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=cell*i
    if(Math.abs(i)<1)light(front,'grain-'+i,x,2.682,1.236,1.294,3,'fixed')
    else front.beam(x-1.159,base+.134,.06,x+1.159,h-.145,.06,.176,oak)
  }
  for(let i=-2;i<=2;i++)front.box(i*(cell-.053),2.72,.059,.157,3.17,.152,oak)
  for(const y of [base+.075,h-.08])front.box(0,y,.042,loft.w,.174,.201,oak)
  light(ends[-1],'east',0,5.513,1.021,1.219)
  light(rear,'tail',2.226,2.669,1.057,.923,2,'fixed',2)
  historicDoor(rear,{id:'hatch',x:.15,width:1.22,sill:base+.096,height:2.129,
    head:'square',paint:'#73614e',trim:'#534334',projection:.037})
  for(const side of [rear,ends[-1]]){
    const step=(h-base)/15
    for(let i=0;i<15;i++)side.course({y:base+(i+.5)*step,z:.004,height:step,
      depth:.063,material:clapboard})
    for(const k of sides)side.box(k*(side.w/2-.062),2.736,.036,.133,h-base,.137,oak)
  }
  // Lay the curb parallel to the slates. The iron glazing bars sit
  // inside the lead cover strips, clear of the roof even at the foot.
  const angle=Math.atan2(rise,d/2),y=h+rise*.515+.162
  for(const k of sides){
    rear.box(.29+k*.638,y,-d*.2575,.097,.162,1.83,iron,0,0,angle)
    rear.box(.29,y-k*.877*Math.sin(angle),-d*.2575+k*.877*Math.cos(angle),
      1.427,.158,.098,material('lead','#746f67'),0,0,angle)
  }
  rear.box(.29,y,-d*.2575,1.261,.079,1.75,material('glass','#536365'),0,0,angle)
  rear.box(.29,y+.035,-d*.2575,.034,.069,1.75,iron,0,0,angle)

  const race=face(f,-6.19,3.28,-pi/2)
  race.w=5.83
  const wheel={water,radius:2.394,width:2.297,dip:.716,drive:3.49,floats:27}
  millWheelPit(race,wheel)
  millWheelRotor(placed(race,0,0,0,water+wheel.radius-wheel.dip-race.datum),wheel)
  sluiceGate(face(f,-6.19,9.719),{water,span:4.36,bank:1.23})
  const landing=run(-1941.1,213,-1931.41,232.4)
  for(const k of sides){
    landing.box(0,.61,k*.146,landing.w,.14,.143,oak)
    for(let i=-4;i<=4;i++)landing.box(i*2.61,.093,k*.146,.143,1.73,.145,oak)
  }
  landing.block(0,0,landing.w,.34,false)
}
