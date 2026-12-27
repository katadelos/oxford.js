import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {face,iron,oak,pi,run,slate,stack} from '../../architecture/range.js'
import {light,green,umber,lime,plum,clay,tile} from './churchSouthFabric.js'
import {stoop,eavesDrain,kitchen,enclosure,yardGate} from './ebbesCourts.js'

const chalk=material('rubble','#baa88c')
const source='OS Oxford 25-inch at Pembroke Street and XXXIX.3, 1898 revision'
const gate=source+', Minn POX0149538 (May 1904), Taunt POX0105800 (1907)'
const beef=source+', Taunt POX0095560, July 1907; Kelly’s Oxfordshire 1911 p.228'
const inferred='Exact site of the break in levels, roof pitches, paint, rear entries and yard uses'

// The north side of Beef Lane is the back line of the Pembroke plots.
// In the eastward view a narrow sash pair precedes one projecting
// gable, with a lower workshop and a long interruption beyond it.
function lane(){
  const {front:f,rear}=streetRange({id:'blackfriars/beef-store',period:1907,source:beef,inferred,
    from:[234.32,496.46],to:[247.4,495.6],depth:5.53,eaves:5.97,wall:lime,roof:{rise:2.59,cover:tile}})
  for(const x of [-5.66,-.78,4.24])stoop(f,'entry-'+x,x,umber,{fan:0,width:.863,height:2.15})
  light(f,'room',-3.16,1.594,1.782,1.64,'sash',4,4)
  for(const x of [-4.42,-2.12,1.63,4.49]){
    light(f,'chamber-'+x,x,4.502,1.118,1.712)
    f.box(x,5.446,.033,1.376,.166,.153,umber)
    light(rear,'rear-'+x,-x,4.36,1.06,1.423)
  }
  f.box(-3.16,2.496,.034,2.031,.165,.155,umber)
  f.box(-3.16,.326,.017,.94,.346,.065,iron)
  for(const x of [-.32,-.16,0,.16,.32])f.box(-3.16+x,.326,.071,.024,.338,.069,'#665846')
  light(f,'shop',1.81,1.55,2.081,1.448,'fixed',5,3)
  const g=crossGable(f,'attic',{x:1.62,width:4.512,eaves:5.97,rise:2.44,depth:2.88,wall:lime,cover:tile,z:.083})
  light(g,'casement',0,6.74,1.451,1.12,'casement',3,3)
  stoop(rear,'store',2.09,green,{width:1.21,kind:'boarded',fan:0})
  eavesDrain(f,5.97,-5.02,3.557)
  eavesDrain(rear,5.97,-5.95)
  stack(face(f,-.181,-2.73,pi/2),0,8.13,0,3,plum)
  const wall=run(247.4,495.6,266.92,495.71)
  enclosure(wall,-wall.w/2,0,-3.62,0,2.28,chalk)
  yardGate(wall,-2.38,0,2.48,2.16)
  enclosure(wall,-1.14,0,wall.w/2,0,2.28,chalk)
  const wing=streetRange({id:'blackfriars/beef-workshop',period:1907,source:beef,inferred,
    from:[266.92,495.71],to:[277.54,495.62],depth:5.61,eaves:4.45,wall:chalk,roof:{rise:1.59,cover:slate}})
  wing.front.door({id:'loading',width:2.449,height:2.92,kind:'boarded',paired:true,paint:umber})
  for(const x of [-3.317,3.317])light(wing.front,'bench-'+x,x,1.823,2.161,1.577,'fixed',5,4)
  eavesDrain(wing.front,4.45,4.99)
}

// Minn's file of shops diminishes abruptly to two storeys. One
// little gable overhangs the boxed first floor, the next light sits
// entirely in the pitch. Chimneys stand inland of the narrow eaves.
function lowPair(){
  const h=4.93,d=8.51
  const {front:f,rear:r}=streetRange({id:'blackfriars/gate-fish',period:1907,source:gate,inferred,
    from:[223.29,569.47],to:[221.66,581.96],depth:d,eaves:h,wall:chalk,roof:{rise:3.21,cover:tile}})
  const shop='#49392e'
  f.opening({id:'counter',x:-4,y:1.365,width:2.159,height:1.542,kind:'fixed',lights:5,rows:3})
  stoop(f,'house-1-door',-5.83,shop,{fan:0,width:.789,kind:'glazed'})
  f.box(-4.452,2.372,.096,3.614,.287,.246,shop)
  f.box(-4.452,2.546,.124,3.79,.085,.339,umber)
  light(f,'house-1-room-1',-4.434,3.764,1.479,1.229,'casement',3,3)
  for(const [i,x,u] of [[2,-2.11,-.34],[3,1.73,4.34]]){
    stoop(f,'house-'+i+'-door',x,umber,{width:.877,height:1.939,fan:0})
    light(f,'house-'+i+'-parlour',u,1.448,1.659,1.233,'casement',4,3)
    light(f,'house-'+i+'-room-1',u,3.837,1.318,1.112,'casement',3,3)
    f.box(u,2.167,.038,2,.181,.177,oak)
    f.box(u,4.495,.032,1.605,.139,.151,umber)
  }
  const loft=crossGable(f,'gable',{x:-.51,width:3.82,eaves:h,rise:1.87,wall:lime,cover:tile,depth:2.67,z:.224,coping:umber})
  light(loft,'attic',0,5.59,1.154,1.064,'casement',2,3)
  f.box(-.51,h-.106,.115,3.82,.211,.257,umber)
  const dormer=face(f,4.13,-.49)
  dormer.box(0,h+.835,-.792,1.771,1.41,1.286,lime)
  const pane=f.elevation('dormer',dormer,{width:1.771,base:h+.148,top:h+1.54,skin:true,wall:lime})
  light(pane,'attic',0,h+.937,1.432,.887,'casement',3,3)
  dormer.box(0,h+1.681,-1.075,1.99,.125,2.563,slate,0,0,.173)
  eavesDrain(f,h,-2.818,6.116)
  eavesDrain(r,h,-5.97)
  for(const x of [-2.585,2.008])stack(face(f,x,-d/2,pi/2),0,7.651,0,3,plum)
  for(const x of [-4.171,0,4.171]){
    light(r,'upper-'+x,x,3.829,1.091,1.113,'casement',2,3)
    stoop(r,'door-'+x,x-.977,oak,{fan:0,kind:'boarded'})
    light(r,'yard-'+x,x+.891,1.516,1.101,1.048,'casement',2,3)
  }
  enclosure(r,-6.27,0,-6.27,11.81)
  enclosure(r,6.27,0,6.27,11.81)
  enclosure(r,-6.27,11.81,6.27,11.81)
}

// One long flank looking north over the Brewer Street turn. Late
// clearances erase these heights; use the two period photographs for
// the hierarchy rather than attaching the last occupiers to the shops.
function upperShops(name,from,to,h,d,wall,shops){
  // Match the party plane of the first low house, then of the taller
  // brick range at the south. Both bends take width out of the back.
  const join=name==='gate-stone'?{rightBoundary:[231.8,570.58]}:{rightBoundary:[229.7,592.265]}
  const {front:f,rear:r}=mitredRange({...join,id:'blackfriars/'+name,period:1907,source:gate,inferred,
    from,to,depth:d,eaves:h,wall,roof:{rise:d*.281,cover:slate}})
  const width=f.w/shops.length
  for(const [i,use] of shops.entries()){
    const x=(i+.5)*width-f.w/2,p='house-'+(i+1),paint=wall===plum?green:umber
    if(use)f.shop({id:p+'-shop',x,width:width-.164,tint:paint,name:'',entry:i?1:-1,style:'oak'})
    else{
      stoop(f,p+'-door',x-width*.275,paint)
      light(f,p+'-parlour',x+.839,1.62,1.359,1.611)
    }
    for(const [level,y] of [[1,4.796],[2,h-1.114]]){
      const ht=level===1?1.563:1.212
      light(f,p+'-room-'+level,x+.581,y,1.323,ht)
      f.box(x+.581,y+ht/2+.083,.036,1.551,.147,.139,oak)
      light(r,p+'-back-'+level,-x,y-.094,1.119,ht)
    }
    const station=-x*r.w/f.w
    stoop(r,p+'-yard',station-1.074,oak,{fan:0,kind:'boarded'})
    kitchen(r,'blackfriars/'+name+'/'+p+'-scullery',station+1.077,1.94,2.91,plum,gate)
    if(i)stack(face(f,x-width/2,-d/2,pi/2),0,h+d*.281-.362,0,4,plum)
  }
  eavesDrain(f,h,-f.w/2+.141,f.w/2-.149)
  eavesDrain(r,h,-f.w/2+.141)
  f.course({y:-.077,height:1.012,z:.019,depth:.089,material:plum})
}

// Three storeys round the south-west corner of the block north
// of Albion Place, with a much lower office running beside it.
// POX0104472 (1967) fixes the hip and two upper axes looking south.
// No evidence that the later confectioner's fascia was here in 1907.
function albion(){
  const {front:f,right,rear}=hippedRange({id:'blackfriars/albion-corner',period:1907,
    source:source+', POX0104472 (1967)',inferred,from:[217.79,613.13],to:[216.9,621.41],wall:lime,
    depth:8.71,eaves:8.33,roof:{rise:1.595,cover:slate}})
  for(const [p,t] of [[f,1],[right,-1]]){
    for(const x of [-2.236,2.236])for(const y of [4.684,7.192])
      light(p,'room-'+x+'-'+y,x,y,1.296,y>7?1.308:1.536)
    p.moulding({y:3.32,mitres:t===1?[0,1]:[1,0],colour:umber,
      profile:[[0,-.137],[.153,-.137],[.153,.067],[.181,.082],[.181,.112],[0,.136]]})
    eavesDrain(p,8.33,-p.w/2+.131)
    if(t===1)p.shop({id:'shop',entry:-1,width:p.w-.16,tint:green,name:''})
    else for(const x of [-2.18,2.18])light(p,'return-'+x,x,1.755,2.775,2.035,'fixed',4,3)
  }
  stoop(rear,'yard',0,oak,{kind:'boarded',fan:0})
  stack(f,-1.527,9.55,-4.03,3,clay)
}

export function friarsLittleGate(){
  lane()
  upperShops('gate-stone',[225.97,554.74],[223.29,569.47],8.286,8.74,lime,[true,false,true])
  lowPair()
  upperShops('little-gate-drays',[221.66,581.96],[220.42,591.46],8.126,8.51,plum,[true,false])
  albion()
}
