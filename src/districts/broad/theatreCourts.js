import {material} from '../../architecture/materials.js'
import {face,gradedSill,slate,brick,pi,sides,stack} from '../../architecture/range.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {stockSection} from '../../architecture/geometry/stock.js'

// Pantin, Oxoniensia II (1937), fig.29. Work back in the street house's
// frame, preserving the open yard beside each range. Later hatching on
// the OS is the library. Absolute lengths, service openings and the turn
// towards Trinity are estimates. One storey is enough for the two libraries.
const ochre=material('render','#c6af91'),ash=material('rubble','#bda482')
const lime=material('render','#d6caae'),red=material('brick','#945a44')
const lead=material('lead','#756e66'),tile='#7e5848',trim='#d6c6a3'
const wood=material('paint','#56483a'),green='#3c463c'
const cap=stockSection('broad-yard-cap',[[-.5,-.5],[.5,-.5],[.5,.163],[.04,.5],[-.5,.195]])(ash)
function light(f,x,y,w,h,n=2,kind='casement'){
  f.opening({id:'light-'+x+'-'+y,x,y,width:w,height:h,kind,lights:n,rows:3,trim:wood})
}
function entry(f,x){
  f.door({id:'entry',x,width:.927,height:2.035,kind:'boarded',sill:gradedSill(f,x,.927,.144),paint:green,trim})
}
function rain(f,eaves,x){
  gutter(f,{path:[[-f.w/2,eaves-.121,.079],[f.w/2,eaves-.121,.079]]})
  downpipe(f,{path:[[x,eaves-.194,.166],[x,eaves-.452,.105],[x,.274,.105],[x,.15,.225]],
    head:false,radius:.044})
}
function wing(p,id,centre,start,width,length,eaves,rise,wall,cover=tile,hip=false){
  const f=face(p,centre+width/2,-start-length/2,pi/2)
  f.w=length
  const spec={id:'broad-street/'+id,period:1905,width:length,depth:width,eaves,wall,
    from:f.survey(-length/2,0),to:f.survey(length/2,0),roof:{kind:hip?'hipped':'pitched',rise,cover},
    source:'Pantin, Oxoniensia II (1937), figs 29–33, plates XVI–XVII.',
    inferred:'Fit to street plot, extents before demolition, rear window stations, colours and heights.'}
  if(hip)return hippedRange(spec,f)
  const house=streetRange({...spec,gableEnds:sides},f)
  return {...house,left:house.ends[-1],right:house.ends[1]}
}

// A small cottage used to look down the open strip behind 47. A single
// high north light faces the garden. The divided south light and low
// lean-to are visible through the gap in plate XVII C.
export function cottage(p){
  const {front:f,left:l,right:r}=wing(p,'47/cottage',.214,18.539,3.627,8.352,5.157,2.479,ochre)
  for(const x of [-2.698,.19,2.708]){
    if(x===.19)entry(f,x)
    else light(f,x,1.699,1.121,1.281)
    light(f,x,4.101,1.219,1.326)
  }
  light(l,-.618,1.425,2.052,1.195,4)
  l.door({id:'cottage',x:1.043,width:.896,height:2.061,kind:'glazed',
    sill:gradedSill(l,1.043,.896,.092),paint:trim,trim})
  light(l,.294,4.415,1.109,1.367)
  light(r,.113,4.228,1.361,1.519)
  rain(f,5.157,-3.91)
  stack(f,1.583,7.487,-1.813,2,brick)
}

// Plate XVII A looks south along the east wall of the three-storey
// return of 45. Behind this were the billiard rooms. Keep the covered
// entry in the street range in sight of the first door on this flank.
export function chambers(p,passage,gap){
  const {front:f,right:r}=wing(p,'45/return',-1.207,8.177,4.612,13.427,8.844,1.981,lime,slate)
  entry(f,-2.71)
  for(const x of [-5.147,-2.71,-.413,2.111,4.856]){
    if(x!==-2.71)light(f,x,1.68,1.277,1.876,3,x<0?'casement':'sash')
    light(f,x,4.588,1.319,1.828,3,x<0?'casement':'sash')
    light(f,x,7.296,1.215,1.418,3,'sash')
  }
  for(const x of [-.955,1.136])light(r,x,7.282,1.011,1.306)
  rain(f,8.844,6.406)
  f.box(0,3.026,.023,13.421,.115,.152,cap)
  stack(f,2.018,10.647,-2.306,4,brick)
  // Plate XVII A. The two files of flags under the house widen to
  // cover the yard as far as the foot of the north gable.
  pavedApron(p,passage-gap/2,-8.177,gap,8.177,2,12,.038,.074)
  pavedApron(p,1.099,-21.604,p.w/2-1.099,13.427,3,18,.038)
  const hall=wing(p,'45/chambers',-.258,21.604,6.397,11.342,5.241,2.536,red,slate)
  entry(hall.left,2.142)
  for(const x of [-1.702,0,1.702])light(hall.right,x,3.105,1.273,2.231,3)
  for(const x of [-4.18,-1.464,1.317,4.158]){
    light(hall.front,x,3.011,1.786,2.393,3,'sash')
    light(hall.rear,-x,3.011,1.786,2.393,3,'sash')
  }
  rain(hall.front,5.241,-5.416)
}

export function prichardWing(p){
  // Pantin fig.32 shows the ridge turning through ninety degrees at
  // the stack. Three different heights survive in the north silhouette.
  const {front:f,right:r}=wing(p,'43/gable',-.31,6.081,4.514,6.421,5.741,2.625,ochre)
  light(r,.246,6.551,1.195,1.148)
  light(r,-.812,4.172,1.352,1.468)
  light(r,1.061,4.243,.858,1.268)
  entry(r,-1.426)
  light(r,-.037,1.761,1.263,1.558)
  for(const x of [-1.591,1.522]){
    light(f,x,1.617,1.248,1.399)
    light(f,x,4.224,1.249,1.461)
  }
  rain(f,5.741,2.87)
  const shed=wing(p,'43/washhouse',-1.539,12.502,1.964,5.332,2.762,.814,red,slate)
  entry(shed.front,-1.383)
  light(shed.front,1.162,1.655,1.451,1.021)
}

// Figure 33. The north gable is stone and the first floor still has its
// three-light mullioned window. The hipped service rooms to the east
// leave an open court between them and the window. Beyond it the long
// west library and its companion have separate roofs.
export function aclandGarden(p){
  const house=wing(p,'acland/gable',-1.016,9.424,5.25,9.863,6.414,2.943,ash)
  const g=house.right
  g.opening({id:'mullions',x:-.103,y:4.611,width:2.511,height:1.676,
    kind:'square',lights:3,rows:5,bars:0,trim})
  light(g,-.148,7.11,1.193,1.331)
  for(const x of [-2.987,-.2,2.872]){
    light(house.front,x,4.588,1.324,1.723)
    light(house.front,x,1.753,1.412,1.681)
  }
  stack(house.front,-2.476,9.546,-2.624,4,brick)
  const offices=wing(p,'acland/study',4.199,12.602,4.573,10.114,3.592,1.882,red,slate,true)
  for(const x of [-3.239,-1.238,1.053,3.293])light(offices.front,x,1.934,1.39,1.926,3)
  entry(offices.left,.852)
  light(offices.left,-.882,1.837,1.446,1.694)
  const library=wing(p,'acland/library',-4.237,23.043,4.238,8.236,3.961,2.351,red,slate,true)
  for(const x of [-2.793,0,2.793]){
    light(library.front,x,2.037,1.836,2.176,3)
    light(library.rear,x,2.037,1.836,2.176,3)
  }
  entry(library.left,.667)
  stack(library.front,.454,6.013,-2.305,2,brick)
  const end=wing(p,'acland/north',-4.003,31.279,4.634,5.222,4.172,2.658,red,lead,true)
  for(const k of sides)light(end.right,k*1.011,2.013,1.53,2.164,3)
  light(end.front,.082,2.072,2.861,2.245,4)
}

// Pantin p.196, long late-Victorian addition behind the paired stairs.
export function freebornWing(p){
  const {front:f,rear,right:r}=wing(p,'38/range',-.546,10.194,2.939,17.5,4.132,1.479,red,slate)
  for(const x of [-7.11,-4.217,-1.39,1.447,4.377,7.079]){
    if(x===-4.217)entry(f,x)
    else light(f,x,2.074,1.394,1.571,3)
    light(rear,-x,2.074,1.394,1.571,3)
  }
  light(r,0,2.21,1.764,1.408,3)
  rain(f,4.132,-8.461)
}
