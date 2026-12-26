import {streetRange} from '../../architecture/stoneRange.js'
import {face,iron,oak,pi,sides,slate} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'

// At Blackfriars Road, liturgical west faces NNW. The 25-inch Oxford
// inset shows the short return before Trinity Street. POX0638383
// (undated) shows five lancets, rose and an offset bell turret. Use
// POX0251451 (1951) only for the east triplet, possibly altered.
const wall=material('rubble','#93816a'),dress=material('ashlar','#d0bf9f')
const glass=material('glass','#353e43'),arris={ornament:dress.tint}
function lancet(f,id,x,y,width,height){
  f.opening({id,kind:'pointed',x,y,width,height,lights:1,bars:0,
    rise:width*.71,rows:Math.round(height/.39),trim:dress,glass})
}
function pier(f,x,h){
  f.box(x,h/2,.239,.69,h,.52,wall)
  for(const y of [1.18,2.84,h-.25]){
    f.box(x,y,.247,.79,.154,.63,dress)
    f.box(x,y+.116,.244,.765,.112,.57,dress,0,0,.19)
  }
  f.box(x,h+.05,.211,.72,.23,.645,dress,0,0,.48)
}
function entry(f){
  f.door({id:'west-door',width:2.11,height:2.81,paired:true,paint:oak,kind:'boarded'})
  // The two-centred head rises from the inner arrises of the jambs.
  for(const k of sides)for(const r of [1.21,1.42]){
    f.box(k*r,1.49,.106,.168,3.03,.32,dress)
    let x=r,y=2.99
    for(let i=1;i<=9;i++){
      const a=i*pi/27,u=r*(2*Math.cos(a)-1),v=2.99+2*r*Math.sin(a)
      f.beam(k*x,y,.11,k*u,v,.11,.169,arris)
      if(r===1.21)f.box(k*(x+u)/2,(y+2.89)/2,.025,x-u+.017,y-2.87,.067,oak)
      x=u;y=v
    }
  }
}
function turret(west){
  const b=face(west,-3.95,-1.27)
  b.block(0,0,2.12,2.12,false)
  b.cyl(0,7.23,0,1.14,1.14,15.23,'#99846b',8,0,0,pi/8)
  b.cyl(0,15.07,0,1.29,1.19,.33,'#cfbd9b',8,0,0,pi/8)
  b.cyl(0,16.81,0,1.19,1.19,3.29,'#c8b794',8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const f=face(b,0,0,i*pi/4)
    f.box(0,16.74,1.113,.532,1.86,.096,iron)
    for(let j=-5;j<=5;j++)f.box(0,16.74+j*.154,1.19,.54,.056,.143,slate,0,0,.38)
    for(const k of sides)f.beam(.34*k,17.66,1.153,0,18.09,1.153,.124,dress)
    f.beam(0,18.43,1.215,0,22.58,.036,.055,iron)
  }
  b.cyl(0,18.39,0,1.35,1.24,.19,'#dbc7a6',8,0,0,pi/8)
  b.cyl(0,20.49,0,.041,1.37,4.2,slate,8,0,0,pi/8)
  b.cyl(0,22.89,0,.038,.081,1.21,iron,8)
}
export function holyTrinity(s){
  const axis=face(s.level(34.34,781.21),34.34,781.21,-1.144)
  function range(name,w,d,h,r,x,z){
    const p=face(axis,x,z+d/2)
    p.w=w
    return streetRange({id:'st-ebbes/trinity-'+name,period:1907,depth:d,eaves:h,wall,
      source:'OS Oxford 25-inch, Blackfriars Road; POX0638383; POX0251451',
      inferred:'Heights, east end and colours. Footprint divided by analogy with the photographed west front.',
      gableEnds:sides,roof:{kind:'pitched',rise:r,cover:slate}},p)
  }
  const {front,rear,ends}=range('nave',28.12,8.2,11.86,4.81,0,0)
  const west=ends[-1]
  for(let j=-2;j<=2;j++)lancet(west,'west-'+j,j*1.293,8.91,1.08,5.42)
  for(let j=-1;j<=1;j++)lancet(ends[1],'east-'+j,1.91*j,7.09,1.44,j?6.35:8.12)
  for(const k of sides){
    pier(west,k*3.74,10.92)
    west.beam(4.16*k,11.88,0,0,16.76,0,.196,arris)
  }
  for(const y of [1.18,2.84,6.19])west.course({y,height:.13,depth:.28,material:dress})
  entry(west)
  turret(west)
  west.cyl(0,13.61,.061,1.054,1.054,.18,'#d0bf9f',24,0,pi/2)
  for(let i=0;i<6;i++){
    const a=pi*i/3
    west.cyl(.598*Math.sin(a),13.61+.598*Math.cos(a),.163,.244,.244,.079,{ornament:'#364047'},10,0,pi/2)
  }
  west.box(0,17.11,0,.128,1.16,.177,arris)
  west.box(0,17.31,0,.816,.132,.177,arris)
  for(const x of [-8,0,8]){
    axis.cyl(x,17,0,.289,.289,1.17,slate,6)
    axis.cyl(x,17.78,0,.031,.431,.47,slate,6)
  }
  for(const k of sides){
    const clerestory=k>0?front:rear
    // The aisle stops one short bay back from the west gable.
    const returnX=-k*12.12
    if(k>0)lancet(clerestory,'west-return',returnX,4.99,1.39,4.18)
    for(const y of [1.18,2.84])clerestory.box(returnX,y,.061,3.88,.13,.22,dress)
    pier(clerestory,-k*13.65,10.82)
    const aisle=range(k>0?'south':'north',24,3.03,6.51,1.72,1.96,k*5.615)
    const side=k>0?aisle.front:aisle.rear
    for(let j=-2;j<=2;j++){
      for(const m of sides)lancet(clerestory,'pair-'+j+'-'+m,5.09*j+.62*m,10.17,.85,1.9)
    }
    for(let i=0;i<6;i++){
      lancet(side,'aisle-'+i,i*4-10,4.12,1.29,3.63)
      pier(side,i*4-11.6,5.94)
    }
    for(const y of [1.18,2.84])side.course({y,height:.13,depth:.26,material:dress})
    for(const g of sides)lancet(aisle.ends[g],'end',0,4.1,1.35,3.61)
  }
}
