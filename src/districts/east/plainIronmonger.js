import {streetRange} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {material} from '../../architecture/materials.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {face,stack,groundLevel,sides,pi,iron,slate} from '../../architecture/range.js'
import {plainCase,rail} from './plainCases.js'

// 1900. The red pair to the right of the fountain in POX0108199
// (card dated Aug 1905) line up with the surviving double gable.
// To the left, EAGLESTON & SON, two spaced sashes and a small dormer.
// Leave out the three roughcast gables of the present corner. The new
// showrooms in Oxford Chronicle 8 Oct 1909 p.9 (Oxon Buildings Index
// p.109) may explain the change. The ironmonger's principal shop is
// across the street. The sign alone cannot establish the extent of
// their occupation here. Reconstruct the hidden bays locally.
const source='OS 25-inch East. POX0108199, reproduced in Waynflete Building, Donald Insall Associates pl.2.23. Google Street View July 2026 at 1296.16,527.48 for the surviving red pair.'
const inferred='Lengths of the individual earlier shops, doors, obscured dormers, north return and yard. Shop goods, paint, sash divisions and moulding sections are interpretations.'
const lime=material('render','#ded5b9'),brick=material('brick','#984b35')
const buff=material('ashlar','#d0af7c'),terra=material('brick','#7d412e')
const pale=material('paint','#e7dbb9'),ink=material('paint','#28322f')
const steel=material('iron','#393a39')
const edge=profile(-.019,0,.0004).projection(.089).drip(.028,.006).projection(.011)
  .fillet(.034).weather(.065,.025).points

function runoff(f,x,top,out){
  const foot=groundLevel(f,x,.18)+.123
  downpipe(f,{radius:.045,colour:steel,path:[[x,top-.31,.092],[x,3.925,.092],[x,3.653,out],
    [x,3.114,out],[x,2.864,.091],[x,foot+.109,.091],[x,foot,.24]]})
  f.box(x,foot-.092,.26,.267,.053,.268,iron)
}
function yards(f,eaves,n){
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    for(const y of (eaves>8?[4.725,7.941]:[4.618]))
      f.opening({kind:'sash',id:'yard-'+i+'-'+y,x,y,width:1.051,height:1.489,lights:3,rows:4})
    if(i%2)f.door({id:'store-'+i,x,width:1.026,height:2.164,sill:.15,kind:'boarded',paint:'#533c30'})
    else f.opening({kind:'casement',id:'shed-'+i,x,y:1.54,width:1.23,height:1.195,lights:2,rows:3})
  }
  gutter(f,{path:[[-f.w/2,eaves-.084,.123],[f.w/2,eaves-.084,.123]]})
}

function corner(goods){
  const eaves=6.318,depth=7.69
  const range={id:'plain/eagleston-corner',from:[1304.82,509.66],to:[1302.38,526.24],
    depth,eaves,wall:lime,period:1900,source,inferred,frontDepth:.68,endDepth:{'-1':.68},
    gableEnds:[-1],roof:{kind:'pitched',cover:slate,rise:2.635}}
  const {front:f,rear,left}=streetRange(range)
  const w=f.w,bay=w/2
  // The shadow under the two sash heads is distinct even at postcard
  // scale. Keep a short timber hood and the thin apron above the sign.
  for(const [i,x] of [-.383,-.132,.137,.363].entries()){
    const u=x*w
    f.opening({kind:'sash',id:'chambers-'+i,x:u,y:4.726,width:1.275,height:1.788,lights:2,rows:4})
    f.box(u,5.747,.056,1.493,.19,.202,pale)
    rail(f,u,5.815,.124,1.546,pale,edge,.12)
  }
  for(const [i,x] of [-.37,.243].entries()){
    const d=face(f,w*x,-.31)
    d.box(0,6.853,-.973,1.586,1.319,1.597,lime)
    const room=f.elevation('dormer-'+i,d,{width:1.586,base:6.193,top:7.512,wall:lime,skin:true})
    room.opening({id:'attic',kind:'casement',x:0,y:6.862,width:1.23,height:1.011,lights:2,rows:3})
    d.box(0,7.619,-.889,1.843,.121,2.182,slate,0,0,.087)
    rail(d,0,7.449,0,1.787,pale,edge)
    for(const k of sides)d.box(k*.742,6.855,.015,.089,1.27,.083,pale)
  }
  const front={kind:'iron',paint:'#32362f',goods,head:2.81,board:.482,base:.647,
    fan:false,tiled:false,detail:'fine',splay:.111}
  plainCase(f,{...front,id:'showroom',x:-w/4,w:bay,name:'EAGLESTON & SON',fascia:'#d9d0b4',ink:'#37312c',centre:-.953,plates:2})
  plainCase(f,{id:'south-shop',x:w/4,w:bay,kind:'papers',paint:'#70432e',goods,
    hand:1,fan:true,head:2.714,board:.451,plates:4,blind:true})
  // The return has its own plate. Leave both end reservations intact
  // where the deep lining meets the shop on the Plain.
  plainCase(left,{...front,id:'side',x:-.245,w:depth-1.073,plates:3})
  const turn=face(f,-w/2,0,-pi/4)
  // The main post stands on the arris. A square closing block carries
  // the two short returns above it, over the full depth of both cases.
  f.box(-w/2+.315,1.141,-.318,.643,3.354,.639,material('paint',front.paint))
  f.box(-w/2+.268,3.149,-.294,.872,.703,.953,material('paint',front.paint))
  turn.box(0,1.339,.048,.293,3.172,.227,material('paint',front.paint))
  for(const y of [.233,2.734,3.259])rail(turn,0,y,.137,.319,ink,edge,.156)
  for(const k of sides)left.opening({kind:'sash',id:'upper-'+k,x:k*1.692,y:4.813,width:1.217,
    height:1.658,lights:3,rows:4})
  left.opening({kind:'casement',id:'loft',x:0,y:7.064,width:1.052,height:1.155,lights:2,rows:3})
  yards(rear,eaves,5)
  gutter(f,{path:[[-w/2,eaves-.077,.127],[w/2,eaves-.077,.127]]})
  runoff(f,-.021,eaves,.469)
  for(const x of [-.396,.031,.455])stack(f,w*x,8.38,-depth/2,3,brick)
}

// The two heads share a springing block. The upper pair has a single
// low hood. The lower pair has a second, broader outer arch, stopped
// at the jambs. The little scrolls are set *inside* the first arch.
const roll=[[-.092,-.008],[-.092,.039],[-.082,.053],[-.075,.053],[-.075,.06],[-.06,.07],
  [-.01,.07],[-.004,.062],[0,.053],[.009,.053],[.009,-.008]]
function hood(f,x,y,r,rise,section,colour,z=0){
  const path=samples(28,t=>[x-r*Math.cos(t*pi),y+rise*Math.sin(t*pi),z])
  runMoulding(f,{path,plane:'elevation',colour,section})
}
function scroll(f,x,y){
  const outline=samples(26,t=>[x-.55*Math.cos(t*pi),y+.256*Math.sin(t*pi)])
  stoneTrace(mouldings(f)).plane(ink,.012,outline)
  for(const k of sides){
    const path=samples(28,t=>{
      const r=.029+.104*t,a=t*pi*2.08
      return [x+k*(.253+r*Math.cos(a)),y+.102+r*.631*Math.sin(a),.037]
    })
    runMoulding(f,{path,section:[[-.016,-.025],[-.016,.002],[-.01,.013],[.005,.016],[.016,.006],[.016,-.025]],
      colour:buff,plane:'elevation'})
    f.ball(x+k*.253,y+.103,.046,.043,.041,.022,buff)
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4
    f.ball(x+.071*Math.cos(a),y+.113+.071*Math.sin(a),.048,.04,.04,.029,buff)
  }
  f.ball(x,y+.113,.079,.054,.054,.038,buff)
}
function mullions(f,x,base,top,upper,id){
  const width=1.113
  f.opening({id,kind:'sash',x,y:(base+top)/2,width,height:top-base,
    lights:3,rows:6,trim:ink,sill:buff})
  for(const k of sides){
    const u=x+k*(width/2+.122)
    const n=upper?4:5
    for(let j=0;j<n;j++)f.box(u,base+(top-base)*(j+.59)/n,.018,.242,.146,.048,buff)
  }
  scroll(f,x,top)
  hood(f,x,top,.566,.269,roll,buff)
  if(!upper){
    archBand(f,x,top+.061,.018,.713,.382,.121,terra)
    hood(f,x,top+.115,.782,.439,roll,buff,.032)
  }
  rail(f,x,base-.131,.051,width+.287,buff,edge,.076)
}
function crest(f,x,y){
  f.box(x,y-.021,.059,.827,.397,.207,buff)
  archBand(f,x,y+.143,.067,.388,.172,.111,buff)
  f.box(x,y+.185,.077,.608,.129,.14,buff)
  for(const k of sides){
    f.box(x+k*.431,y,.065,.088,.47,.173,buff)
    f.ball(x+k*.429,y+.24,.069,.063,.074,.069,buff)
  }
  f.box(x,y-1.085,.011,.397,.379,.075,buff)
  f.box(x,y-1.085,.051,.192,.205,.009,iron)
  for(const k of sides)f.box(x+k*.047,y-1.085,.059,.013,.204,.014,steel)
}
function redPair(goods){
  const from=[1302.38,526.24],to=[1300.22,538.61],eaves=9.638,rise=2.514,depth=8.776
  const plot={id:'plain/red-pair',from,to,eaves,depth,period:1900,source,inferred,
    frontDepth:.68,eavesTrim:false,wall:brick,roof:{kind:'pitched',rise:rise+.065,cover:slate}}
  const bay=Math.hypot(to[0]-from[0],to[1]-from[1])/2
  const peaks=sides.map(k=>joinedGable(plot,{id:'head-'+k,x:k*bay/2,width:bay-.051,rise,z:.037,coping:buff}))
  plot.roof.crossings=peaks.map(p=>p.wing)
  const {front:f,rear}=streetRange(plot)
  for(const [i,k] of sides.entries()){
    const x=k*bay/2
    const attic=peaks[i].build(f)
    crest(attic,0,eaves+rise-.102)
    for(const side of sides){
      const station=x+side*.903
      mullions(f,station,3.973,6.067,false,'first-'+k+'-'+side)
      mullions(f,station,7.236,8.963,true,'second-'+k+'-'+side)
      const a=x+side*(bay/2-.196)
      for(let j=0;j<12;j++)f.box(a,3.74+.473*j,.009,.354,.129,.034,buff)
    }
    for(const [y,h] of [[6.019,.123],[8.929,.131]]){
      f.course({y,height:h,z:.019,depth:.061,material:buff,from:x-bay/2+.047,to:x+bay/2-.047})
      for(let j=-1;j<=1;j++){
        const u=x+1.746*j
        f.box(u,y+.103,.04,.216,.413,.097,buff)
        rail(f,u,y+.246,.073,.219,buff,edge)
      }
    }
    plainCase(f,{id:'shop-'+k,w:bay-.091,x,goods,kind:'cloth',paint:k<0?'#5d3329':'#284033',
      hand:k,base:k<0?.594:.675,head:2.934,board:.475,detail:'fine',
      plates:k<0?3:2,fan:k<0?'small':true,blind:k>0?'stripe':false})
    stack(f,x+k*1.993,eaves+rise-.52,-depth/2,3,brick)
  }
  for(const x of [-bay+.097,0,bay-.102])runoff(f,x,eaves,.46)
  yards(rear,eaves,4)
}

export function plainIronmonger(goods){
  corner(goods)
  redPair(goods)
}
