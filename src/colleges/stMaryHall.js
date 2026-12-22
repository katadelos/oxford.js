import {Color} from 'three'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {face,stack,trim,slate} from '../architecture/range.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {dormer} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {parcel,path,gravel,lawn} from '../landscape/cover.js'

// Third Quad in 1911. Earth L21 at 616,289, headings 97/260/180.
// The older ranges belong to St Mary Hall. Keep their own axes where the
// street lines diverge. Positions of stair doors and service lights inferred.
const ash=material('weatheredAshlar','#bda57f'),dress=material('ashlar','#d1bb97')
const hood=profile(-.03).projection(.096).ovolo(.06,.062).fillet(.05).weather(.138,.04).points
function band(f,x,y,width){
  course(f,new Color(trim),[[x-width/2,y,0],[x+width/2,y,0]],hood)
}
function hall(id,from,to,depth,eaves,rise,roof,wall=ash){
  return streetRange({id:'high-street/95-101/hall-'+id,from,to,depth,eaves,period:1911,
    source:'St Mary Hall. OS city plate and Earth obliques, 616,289.',
    inferred:'Doorways, glazing, chimney positions and earlier surface finishes.',
    roof:{kind:'pitched',rise,cover:slate},wall,gableEnds:[-1,1]},undefined,roof)
}
function light(f,id,x,y,w,h,n=2,bars=0){
  stoneLight(f,id,x,y,w,h,n,bars,{trim:dress})
  band(f,x,y+h/2,w+.25)
}
function door(f,x,id,head='segmental'){
  historicDoor(f,{id,x,width:1.22,height:2.31,head,rise:.32,hardware:'strap',paint:'#523529'})
}

// Robertson's west range. The former drawing room is the wider, north
// oriel. The smaller four-light bay rises through both upper floors.
function robertson(){
  const {front,rear}=hall('west',[595.65,279.37],[599.74,305.63],7.33,9.6,2.76)
  const w=front.w
  for(const g of [front,rear]){
    band(g,0,9.37,w)
    g.box(0,9.81,.016,w,.44,.31,ash)
    band(g,0,10.02,w)
  }
  for(const [i,x] of [-10.2,-6.74,-3.52,-.26,3.12,6.53,9.82].entries()){
    for(const [j,y] of [1.83,4.86,7.99].entries()){
      if(!j&&i===3)door(front,x,'old-gate','pointed')
      else if(!j&&(i===1||i===5))front.box(x,y,.025,1.21,1.69,.081,dress)
      else light(front,'street-'+i+'-'+j,x,y,1.36,1.63)
    }
  }
  for(const [x,n,width,projection] of [[8.88,6,4.18,.96],[-1.26,4,3.06,.76]]){
    rear.bay({id:'oriel-'+n,x,width,frontWidth:width-1.02,projection,lights:n-2,
      joinery:'square',bars:2,rows:11,surround:ash,trim:dress,brackets:true,
      y:6.27,height:5.19,base:3.26,top:9.27})
    band(rear,x,2.91,width+.18)
    if(n===6)door(rear,x,'north-stair')
    else light(rear,'under-oriel',x,1.86,1.58,1.71)
  }
  for(const [i,x] of [-11.62,-9.06,-6.32,-3.72,1.28,3.63,5.84].entries()){
    for(const [j,y] of [1.78,4.73,7.95].entries()){
      if(!j&&(i===2||i===4))door(rear,x,'stair-'+i)
      else light(rear,'room-'+i+'-'+j,x,y,1.39,1.67)
    }
  }
  for(const x of [-10.33,-4.98,2.43,11.86]){
    rear.box(x,5.03,.11,.32,9.8,.34,dress)
    for(const y of [2.93,6.1,9.39])band(rear,x,y,.52)
  }
  for(const x of [-7.8,1.4,8.2])stack(front,x,12.04,-3.66,2,ash)
}

// King's Dolls' House. The inner timber grid stops at the eaves.
// Cut the slate to each dormer's two valleys, on both faces.
function dollsHouse(){
  const depth=5.64,y=7.16,rise=2.58
  const {front,rear}=hall('east',[636.45,303.6],[631.45,278.025],depth,y,rise,(s,{width})=>{
    const openings=[]
    for(const k of [1,-1]){
      const g=k>0?s:face(s,0,-depth,Math.PI)
      for(let i=-3;i<=3;i++){
        const cut=dormer(g,{x:i*3.13,y,pitch:2*rise/depth,opening:1.83,lift:1.25,rise:.83})
        openings.push(k>0?cut.plan:cut.plan.map(([u,v])=>[-u,-depth-v]))
      }
    }
    roofPlanes(s,{wings:[{width,depth,x:0,z:-depth/2,y,rise}],openings,colour:slate,thickness:.085})
  },material('paint','#dfdac9'))
  const dark='#41322a',w=rear.w
  for(const [i,x] of [-9.39,-6.26,-3.13,0,3.13,6.26,9.39].entries()){
    for(const [j,v] of [1.84,5.14].entries()){
      if(!j&&(i===1||i===5))door(rear,x,'stair-'+i)
      else rear.opening({id:'casement-'+i+'-'+j,x,y:v,width:1.62,height:2.06,kind:'casement',
        lights:2,bars:1,rows:5,trim:material('paint',dark)})
      if(j||i%2===0)light(front,'lane-'+i+'-'+j,x,v,1.27,1.65)
    }
  }
  for(const v of [.52,3.42,6.92])rear.box(0,v,.072,w,.182,.21,dark)
  for(let i=-4;i<=3;i++)rear.box((i+.5)*3.13,3.72,.063,.139,6.47,.19,dark)
  for(const f of [front,rear]){
    gutter(f,{path:[[-w/2,y,.12],[w/2,y,.12]]})
    for(const x of [-10.33,-4.98,2.43,11.86]){
    rear.box(x,5.03,.11,.32,9.8,.34,dress)
    for(const y of [2.93,6.1,9.39])band(rear,x,y,.52)
  }
  for(const x of [-7.825,7.825])downpipe(f,{path:[[x,y-.13,.24],[x,.32,.24],[x,.16,.38]],head:false})
  }
  for(const x of [-6.19,3.23])stack(front,x,9.47,-2.82,3,'#8a5543')
}

function south(){
  const {front,rear}=hall('south',[630.04,303.77],[599.66,305.61],6.76,9.27,2.58)
  // Chapel over hall to the east, Staircase Ten to the west.
  for(const [i,x] of [-13.64,-10.98,-8.32].entries()){
    stoneLight(front,'chapel-'+i,x,6.73,1.84,3.31,3,1,{kind:'pointed',rise:.93})
    light(front,'hall-'+i,x,2.13,1.78,2.03,3,1)
  }
  const plaster=material('paint','#d5cbb3')
  for(const y of [6.66,8.89])front.box(1.01,y,.015,15.61,.52,.062,plaster)
  band(front,1.01,6.24,15.69)
  for(let i=0;i<8;i++){
    const x=-5.73+1.91*i
    const gap=i>=6?.85:1.2
    for(const k of [-1,1])front.box(x+k*(gap+1.91)/4,7.77,.015,(1.91-gap)/2,1.72,.062,plaster)
    for(const [j,y] of [1.74,4.5,7.74].entries()){
      if(!j&&(i===1||i===6))door(front,x,'stair-'+i)
      else light(front,'chamber-'+i+'-'+j,x,y,i>=6?.85:1.2,1.58,i>=6?1:2)
    }
  }
  for(let i=-3;i<=3;i++)for(const [j,y] of [2.06,5.86].entries())light(rear,'library-'+i+'-'+j,i*4.16,y,1.56,1.81)
  for(const x of [-7.1,1.87,6.53])stack(front,x,11.49,-3.38,2,ash)
}

export function stMaryHall(){
  robertson()
  dollsHouse()
  south()
  // The arc of gravel connects the two perimeter walks to the gate.
  parcel([[602,275],[623.6,269.1],[631.5,304.7],[606,306]],gravel)
  const grass={...lawn,priority:21},arc=[]
  for(let i=0;i<=32;i++){
    const a=i*Math.PI/32
    arc.push([616.94+8.43*Math.cos(a)-1.13*Math.sin(a),288.27-1.13*Math.cos(a)-9.8*Math.sin(a)])
  }
  parcel([...arc,[610.24,300.65],[627.17,298.31]],grass)
  parcel([[604,275],[609.89,273.26],[605.08,278.9]],grass)
  parcel([[616.3,271.61],[622.53,270.08],[623.29,274.26]],grass)
  path([[609.82,261.97],[612.5,273.66],[614.05,279.21]],2.98,gravel)
}
