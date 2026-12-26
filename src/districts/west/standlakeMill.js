import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,gradedSill,pi,sides,stack,iron,brickHead} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {parcel,path,oval,lawn,clay,gravel} from '../../landscape/cover.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {attic} from './astonLanes.js'
import {yardWall} from './standlakeEnd.js'
import {rubble,dress,red,straw,stoneSlates,boards,range,light,carts,shed} from './standlakeFabric.js'

// OS 25-inch Standlake, adjoining 206. NHLE 1367888, 1053152.
// House is at the LEFT of the mill. POX0200447 (1930s) and POX0200569–70
// (1980s) give the eaves break, brick bay, footway, stable and roof
// pitches. POX0065620 (1972) looks downstream at the *back*, with
// the framed hatch between the stone jambs. No C20 porch or doors.
const origin=[-11349.3,2681.3],angle=-.486,c=Math.cos(angle),s=Math.sin(angle)
const at=(x,z)=>[origin[0]+x*c-z*s,origin[1]+x*s+z*c]
const height=(x,z)=>heightAt(...world(...at(x,z)))
const floor=()=>Math.max(3.429,height(7.19,1.37)+.074)
const grade=(x,x0,x1,y0,y1)=>y0+(y1-y0)*(x-x0)/(x1-x0)

// A narrow walk crosses the exit from the wheel pit. Both landing
// levels sample the dry bank. The walling stops at the channel.
export function wheelDeck(a,b){
  if(a< -11345||a> -11323||b<2661||b>2685)return null
  const u=a-origin[0],v=b-origin[1],x=u*c+v*s,z=v*c-u*s
  if(x<7.19||x>25.68||z>2.79||z< -5.68)return null
  const y=floor()
  if(z<0)return x>=10.83&&x<17.518?y:null
  if(x<11.39)return grade(x,7.19,11.39,height(7.19,1.37)+.033,y)
  if(x>22.93)return grade(x,22.93,25.68,y,height(25.68,1.37)+.033)
  return y
}

function walk(g){
  const a=height(7.19,1.37)+.033-g.datum,b=height(25.68,1.37)+.033-g.datum
  for(const [x,X,y,Y] of [[7.19,11.39,a,0],[11.39,22.93,0,0],[22.93,25.68,0,b]]){
    const angle=Math.atan2(Y-y,X-x)
    g.box((x+X)/2,(y+Y)/2-.164,1.384,Math.hypot(Y-y,X-x)+.015,.324,2.817,'#9f9277',0,angle)
  }
  for(const x of [11.39,14.09,17.593,21.015,22.91])g.box(x,-1.73,1.363,.344,2.846,2.692,rubble)
  for(const x of [13.366,15.705,18.044,20.383,22.722])g.box(x,.268,2.671,.125,1.721,.167,boards)
  for(const y of [.434,1.04])g.box(18.044,y,2.671,9.55,.119,.12,boards)
  g.obstacle(18.044,2.671,9.55,.172)
}

// The wheel was inside (NHLE 1367888). Its diameter, paddles and
// bearings are reconstructed to the fall, not taken from a later motor.
function wheel(f){
  const radius=1.809
  const rim=(a,r)=>[.293+r*Math.cos(a),r*Math.sin(a)]
  for(const k of sides)for(let i=0;i<16;i++){
    const a=i*pi/8,[y,z]=rim(a,radius),[Y,Z]=rim(a+pi/8,radius)
    f.beam(.899*k,y,z,.899*k,Y,Z,.134,boards)
    if(i%2===0)f.beam(.899*k,.293,0,.899*k,y,z,.156,boards)
    if(k>0)f.box(0,y,z,2.253,.419,.065,'#554839',0,0,a)
  }
  f.cyl(0,.293,0,.149,.149,4.27,iron,14,pi/2)
  for(const k of sides){
    f.box(1.848*k,-1.163,0,.483,2.627,5.792,rubble)
    f.box(1.848*k,.212,0,.612,.178,.758,dress)
    f.cyl(1.814*k,.309,0,.244,.244,.38,iron,12,pi/2)
  }
  f.obstacle(0,0,4.091,5.713)
}

function mill(g,id){
  const width=13.73,eaves=4.109,depth=5.77,rise=2.843,base=-2.28
  const f=face(g,17.7,0),b=building(f,{id,period:1910,width,eaves,depth,wall:rubble,base,
    source:'OS 25-inch SP3903. NHLE 1367888. POX0065620, POX0200569 and POX0200570.',
    inferred:'Wheel, drive, hatch carpentry, bridge levels and pre-conversion doors.',
    roof:{rise,cover:stoneSlates}})
  f.footprint(0,-depth/2,width,depth)
  const front=b.elevation('yard',f,{skin:true})
  const rear=b.elevation('headrace',face(f,0,-depth,pi),{skin:true})
  front.aperture({x:1.479,width:3.021,base,top:-.16,part:'tail'})
  rear.aperture({x:-1.479,width:3.021,base,top:3.61,part:'race'})
  for(const k of sides){
    const side=face(f,k*width/2,-depth/2,k*pi/2)
    gableFace(side,{width:depth,base,eaves,rise,wall:rubble})
    const end=b.elevation(k>0?'east':'house',side,{width:depth,top:eaves+rise})
    if(k>0)light(end,'loft',0,4.89,.959,1.21)
    side.obstacle(0,-.121,depth,.241)
    const x=-1.479+k*1.569
    rear.box(x,1.223,.066,.171,5.11,.189,boards)
    rear.beam(x,-.369,.163,-1.479,2.954,.163,.162,boards)
  }
  for(let j=0;j<15;j++)rear.box(-1.479,-.586+j*.282,-.062,3.034,.273,.135,'#544434')
  rear.obstacle(0,-.133,width,.264)
  for(const x of [-5.087,-3.052,1.697,4.839])light(rear,'rear-'+x,x,1.571,1.146,1.493)
  const brick=face(f,-2.11,.022)
  front.aperture({x:-2.11,width:2.557,base,top:eaves,part:'brick'})
  const gate=b.elevation('brick-bay',brick,{width:2.557,wall:red,skin:true})
  gate.door({id:'entry',x:0,width:1.328,height:2.193,sill:.032,kind:'boarded',walkThrough:'left',paint:'#574231'})
  brickHead(gate,0,2.225,1.328)
  front.door({id:'east',x:5.461,width:1.135,height:2.16,sill:.167,kind:'boarded',paint:boards})
  for(const x of [-4.993,1.82])light(front,'casement-'+x,x,1.426,1.411,1.85)
  f.obstacle(-4.82,-.129,4.089,.258)
  f.obstacle(2.709,-.129,8.31,.258)
  f.box(-3.471,-.125,-2.865,6.764,.25,5.73,'#927556')
  f.box(4.975,-.125,-2.865,3.645,.25,5.73,'#927556')
  for(const z of [-.854,-2.881,-4.879])f.box(0,3.043,z,13.702,.242,.247,boards)
  f.box(0,3.209,-2.881,13.718,.091,5.724,'#896546')
  // Guard the inner edge of the pit, leaving room beside the entry.
  for(const z of [-.649,-2.88,-5.11])f.box(-.532,.515,z,.093,1.038,.091,boards)
  f.box(-.532,1.014,-2.88,.087,.087,4.623,boards)
  wheel(face(f,1.479,-2.881))
  attic([3.08,8.392],1.267,1.084)(f,{width,depth,eaves,rise,colour:stoneSlates})
  // POX0200570: overhead pulley above the race. Its period is unclear.
  f.cyl(-.359,3.161,.191,.493,.493,.11,'#494036',16,0,pi/2)
  f.cyl(-.359,3.161,.258,.131,.131,.347,iron,10,0,pi/2)
}

function house(g){
  const spec={period:1910,wall:rubble,gableEnds:sides,
    source:'NHLE 1367888. POX0200447, POX0200569, POX0200570.',
    inferred:'Earlier plank door, colour of original rear roof, exact cellar and lintel heights.'}
  const t=face(g,5.4175,0)
  t.w=10.835
  const {front:f,ends}=streetRange({...spec,id:'standlake/mill-house',depth:5.923,eaves:4.88,
    roof:{rise:2.589,cover:stoneSlates}},t,attic([5.358],1.276,1.126))
  const sill=gradedSill(f,0,1.021)
  f.door({id:'entrance',x:0,width:1.021,height:2.053,sill,kind:'boarded',paint:boards})
  brickHead(f,0,2.053+sill,1.021)
  for(const x of [-3.465,0,3.465]){
    const w=x===0?1.196:.994
    f.opening({id:'upper-'+x,x,y:3.596,width:w,height:1.248,kind:x===0?'casement':'sash',lights:2,rows:4})
    brickHead(f,x,4.226,w)
  }
  f.opening({id:'leaded',x:3.465,y:1.42,width:1.257,height:1.261,kind:'casement',lights:2,rows:5})
  brickHead(f,3.465,2.057,1.257)
  f.opening({id:'parlour',x:-3.465,y:1.416,width:1.138,height:1.527,kind:'sash',lights:2,rows:5})
  f.box(-3.465,2.255,.024,1.461,.146,.14,boards)
  stack(f,-4.839,6.98,-2.968,2,red)
  light(ends[-1],'gable',0,3.538,1.139,1.39)
  const a=face(g,5.4175,-5.923)
  a.w=10.835
  const {rear}=streetRange({...spec,id:'standlake/mill-house-rear',depth:3.615,eaves:4.625,
    roof:{rise:1.957,cover:stoneSlates}},a)
  rear.door({id:'yard',x:0,width:.972,height:2.044,sill:gradedSill(rear,0,.972),kind:'glazed'})
  for(const x of [-3.617,0,3.617]){
    if(x)light(rear,'lower-'+x,x,1.498,1,1.343,2,'sash')
    light(rear,'upper-'+x,x,3.586,1,1.242,2,'sash')
  }
  for(const k of sides)stack(rear,k*4.888,6.235,-1.812,1,red)
}

// The granary loft stair is on the free gable. Keep the thatched
// eaves over both old plank doors and leave off the C20 extension.
function stable(){
  const h=range('standlake/mill-stable',[-11366.35,2699.61,-11351.13,2690.46],4.86,3.063,2.754,rubble,straw,
    {source:'NHLE 1053152, POX0200570',inferred:'Steps, rail, bay widths and sloping eaves.'})
  const f=h.ends[-1]
  for(const x of [-3.938,3.236]){
    const sill=gradedSill(h,x,1.213)
    h.front.door({id:'box-'+x,x,width:1.213,height:2.061,sill,kind:'boarded',paint:boards})
    h.box(x,sill+2.143,.031,1.856,.15,.236,boards)
    path([h.survey(x,.13),h.survey(x,2.619)],1.61,clay)
  }
  f.door({id:'loft',x:-.417,width:1.053,sill:2.614,height:1.7,kind:'boarded',paint:boards})
  f.box(-.416,1.021,.534,1.35,3.156,1.111,rubble)
  for(let i=0;i<12;i++){
    const y=2.257-i*.19
    f.box(.343+i*.249,y/2-.352,.531,.264,y+1.127,1.116,rubble)
    f.box(.343+i*.249,y+.241,.533,.288,.089,1.175,dress)
  }
  f.obstacle(1.062,.537,4.441,1.177)
  // Inward-facing cart bays round the second yard.
  shed('standlake/mill-wing',[...at(-4.74,-5.81),...at(-4.74,6.48)],4.74,3.404)
  shed('standlake/mill-lodge',[-11357.51,2684.86,-11361.52,2687.22],3.13,2.652)
  carts('standlake/mill-barn',[-11379.19,2696.74,-11372.43,2707.33],4.311,3.842)
  shed('standlake/mill-bank',[-11316.21,2675.66,-11321.28,2672.31],4.018,2.814)
}

// The split above the mill is marked Sluices on the OS. The controls
// and stop planks are a reconstruction, not a surviving equipment list.
function sluice(){
  const w=site(0,0,-11346,2631,-.329)
  const top=3.683-w.datum
  for(let i=-2;i<=2;i++)w.box(i*2.366,top-1.197,0,.319,3.437,.387,boards)
  for(let i=-2;i<2;i++){
    const x=2.366*(i+.5)
    for(let j=0;j<3;j++)w.box(x,top-.329-j*.219,0,2.079,.213,.134,'#735938')
    w.cyl(x,top+.189,0,.042,.042,1.32,iron,8)
    w.cyl(x,top+.844,0,.173,.173,.059,iron,8)
  }
  w.box(0,top+.313,0,10.53,.184,.281,boards)
  w.box(0,top-.129,.468,10.576,.201,.622,'#8e7961')
  w.obstacle(0,0,10.519,.761)
}

export function churchMill(group,id){
  const anchor=site(0,0,...origin,angle)
  const g=placed(anchor,0,0,0,floor()-anchor.datum)
  mill(g,id)
  house(g)
  walk(g)
  sluice()
  stable()
  parcel([[-11384,2726],[-11371,2712],[-11349,2693],[-11343,2684],[-11347,2681],
    [-11356,2695],[-11371,2704]],clay)
  parcel([[-11376,2691],[-11358,2678],[-11353,2688],[-11369,2699]],gravel)
  parcel([[-11374,2676],[-11355,2667],[-11351,2672],[-11368,2687]],lawn)
  path([[-11345,2694],[-11343,2682],at(7.19,1.37),at(25.68,1.37),[-11321,2671]],2.399)
  path([[-11368,2715],[-11369,2703],[-11370,2690],[-11362,2685]],2.42,clay)
  yardWall([[-11387,2728],[-11376,2714],[-11374,2710],[-11372,2707.8]],1.132)
  yardWall([[-11374,2697],[-11376,2693],[-11368,2684],[-11357,2676]],1.211)
  yardWall([[-11353,2673],[-11359,2662],[-11360,2658]],.951)
  yardWall([[-11340.3,2680.2],[-11342.1,2690.2],[-11341.8,2695]],.797)
  oval(-11346,2686,3.537,4.875,0,gravel)
  for(const [a,b,h] of [[-11356,2656,11.44],[-11362,2643,12.18],[-11365,2634,11.51],
    [-11368,2622,10.219],[-11376,2607,11.693],[-11322,2684,10.64]])broadleaf(group,a,b,h)
  willow(group,-11327,2692,7.74)
  willow(group,-11340.5,2703,9.51)
}
