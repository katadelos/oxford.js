import {panels} from '../../core/facade.js'
import {Color} from 'three'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {openingContour,wallOpening,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'

// OS SP3312 72. VCH Oxfordshire XIV pp.188–190 and Kelly's 1911
// p.112 (Leicester 51817). In 1904 the schoolroom was attached at
// the NE and the 1812 bell above the south door. No later extension
// to the burial ground or electric fittings.
const A=-17119.33,B=-5654.17,yaw=.383,c=Math.cos(yaw),s=Math.sin(yaw)
const w=6.74,d=11.41,h=4.59,r=3.07,apron=2.7
const at=(x,z)=>heightAt(...world(A+c*x-s*z,B+s*x+c*z))
function floor(){
  return Math.max(at(0,0),at(-3,-11),at(3,-11),at(3,0),at(-3,0))+.09
}
export function chapelFloor(a,b){
  const x=(a-A)*c+(b-B)*s,z=(b-B)*c-(a-A)*s
  if(Math.abs(x)>w/2||z< -d||z>apron)return null
  if(z<=0)return floor()
  if(Math.abs(x)>.92)return null
  return floor()+(at(0,apron)+.04-floor())*z/apron
}

const oak='#6e503a',tile='#827a6b'
const wall=material('rubble','#baac94'),cap=material('ashlar','#d5c4a4')
function lancet(f,id,x,width=.79,head=3.97){
  const sill=1.32,rise=width*.88,span=width+.55
  const contour=extra=>openingContour({width:width+extra,sill:sill-extra/2,head:head+extra/2,rise,pointed:true})
  const glass=contour(0)
  f.opening({id,x,y:(head+sill)/2,width:span,height:head-sill+.58,kind:'pointed',lights:1,rise,bars:0},()=>{
    const g=face(f,x,0)
    wallOpening(g,{width:span,base:sill-.29,top:head+.29,depth:.46,
      layers:[{depth:0,cut:contour(.17)},{depth:.081,cut:glass},{depth:.17,cut:glass},{depth:.46,cut:contour(.34)}]})
    stoneTrace(glassFaces(g,380)).plane(new Color('#adb9ae'),-.145,glass)
    // Both faces of the leading are visible through the splay.
    for(const z of [-.132,-.158])diamondQuarries(g,glass,{pitch:.184,gauge:.012,z,range:29})
    for(const y of [1.94,2.73])g.box(0,y,-.167,width+.032,.028,.029,'#48453b')
    g.box(0,sill-.147,.026,width+.39,.118,.22,cap)
  })
}

// The throat of each reveal opens out again on the limewashed side.
// Panels stop at the rectangular replacement, including the full jamb.
function elevation(model,id,f,width){
  const e=model.elevation(id,f,{width,skin:true,base:-1.12})
  const cut=e.cut,open=[]
  e.cut=(x,y,w,h)=>{
    open.push({left:x-w/2,right:x+w/2,bottom:y-h/2,head:y+h/2})
    return cut(x,y,w,h)
  }
  e.beforeBatch(()=>panels(width,-1.12,h,open,(x,y,w,H)=>e.box(x,y,-.31,w,H,.3,'#d9cfba')))
  return e
}

// PAR 117/10/E1/1 pp.12–14 via VCH XIV p.189. The harmonium
// arrived in 1901. Positions and profiles are estimates. Set the
// reading desk and pulpit on opposite sides of the open chancel.
function fittings(f){
  const font=face(f,-2.17,-1.02)
  for(const [y,a,b,h] of [[.082,.46,.48,.164],[.219,.21,.34,.11],
    [.437,.195,.21,.33],[.661,.376,.199,.142],[.791,.381,.376,.13]])
    font.cyl(0,y,0,a,b,h,cap,8)
  font.cyl(0,.862,0,.283,.283,.014,'#817763',12)
  font.obstacle(0,0,.94,.94)
  const organ=face(f,1.84,-10.41)
  organ.box(0,.58,0,1.21,1.16,.49,oak)
  organ.box(0,1.137,.21,1.26,.076,.38,oak)
  organ.box(0,.851,.355,1.12,.052,.253,'#ddd5c1')
  for(let i=-14;i<=14;i++)if((i+14)%7!==2&&(i+14)%7!==6)
    organ.box(i*.036,.89,.31,.02,.039,.16,'#342c23')
  for(const k of sides){
    organ.box(k*.5,.48,.368,.091,.82,.19,oak)
    organ.box(k*.179,.143,.333,.29,.062,.328,'#45372d',0,0,.32)
  }
  organ.obstacle(0,.12,1.25,.73)
  const pulpit=face(f,-2.06,-9.73,-.3)
  pulpit.cyl(0,.212,0,.53,.57,.424,oak,8)
  for(let i=-2;i<=2;i++){
    const a=i*pi/4,board=face(pulpit,.516*Math.sin(a),.516*Math.cos(a),a)
    board.box(0,.87,0,.425,.888,.053,oak)
    board.box(0,.86,.032,.316,.708,.027,'#59402e')
    board.box(0,1.327,0,.48,.069,.15,oak)
  }
  pulpit.obstacle(0,0,1.12,1.12)
  const desk=face(f,1.37,-9.17,.25)
  desk.box(0,.531,0,.56,1.062,.331,oak)
  desk.box(0,1.089,0,.733,.058,.53,oak,0,0,.263)
  desk.obstacle(0,0,.71,.52)
}

export function stPeter(){
  const base=site(0,0,A,B,yaw),y=floor(),f=placed(base,0,0,0,y-base.height)
  const source='OS 25-inch SP3312 72, VCH XIV pp.188–190, Kelly 1911 p.112'
  const inferred='Lancet spacing, bellcot profile, levels, trusses and seating inferred'
  const m=building(f,{id:'crawley/st-peter',period:1904,width:w,depth:d,eaves:h,
    wall,roof:{rise:r,cover:tile},source,inferred})
  f.footprint(0,-d/2,w,d)
  const front=elevation(m,'front',f,w)
  front.aperture({x:0,base:0,top:3.7,width:2.16})
  front.part('door',{kind:'passage',x:0,y:1.58,width:1.53,height:3.16})
  const cut=t=>openingContour({width:1.53+t,sill:0,head:3.16+t/2,rise:1.04,pointed:true})
  wallOpening(front,{width:2.16,top:3.7,depth:.46,
    layers:[{depth:0,cut:cut(.22)},{depth:.11,cut:cut(0)},{depth:.28,cut:cut(0)},{depth:.46,cut:cut(.16)}]})
  front.obstacle(0,-d+.23,w,.46)
  const north=elevation(m,'north',face(f,0,-d,pi),w)
  for(const i of [-1,0,1])lancet(north,'chancel-'+i,i*1.37,.71,i?3.77:4.23)
  for(const k of sides){
    const side=elevation(m,k<0?'west':'east',face(f,k*w/2,-d/2,k*pi/2),d-.92)
    for(const x of [-3.68,-1.18,1.32,3.77])if(k<0||x<0)lancet(side,'light-'+x,x)
    f.obstacle(k*(w-.46)/2,-d/2,.46,d)
    f.obstacle(k*(w+1.53)/4,-.23,(w-1.53)/2,.46)
    f.gable(0,h,k<0?-d+.23:-.23,.46,r,w,wall,pi/2)
    const leaf=face(f,k*.795,-.86,k*pi/2)
    for(let i=0;i<6;i++)leaf.box((i-2.5)*.126,1.04,0,.124,2.08,.072,oak)
    for(const v of [.36,1.72])leaf.box(0,v,.046,.72,.083,.034,'#443d34')
    for(let i=0;i<9;i++){
      const z=-1.92-i*.82
      f.box(k*1.76,.465,z,2.06,.076,.41,oak)
      f.box(k*1.76,.68,z+.19,2.04,.51,.066,oak)
      for(const t of sides)f.box(k*1.76+t*.93,.45,z,.075,.92,.45,oak)
    }
    f.obstacle(k*1.76,-5.21,2.06,7.03)
    for(const z of [-2.53,-5.48,-8.41]){
      f.beam(k*3,h-.33,z,0,h+r-.3,z,.162,oak)
      f.beam(k*2.92,h-1,z,k*1.3,h+.68,z,.148,oak)
      if(k>0)f.box(0,h-.19,z,6.09,.23,.216,oak)
    }
  }
  f.box(0,-.61,-d/2,w-.23,1.22,d-.26,'#a19681')
  const dy=at(0,apron)+.04-y,t=Math.atan2(-dy,apron)
  f.box(0,dy/2-.21/Math.cos(t),apron/2,1.84,.42,Math.hypot(apron,dy),cap,0,0,t)
  f.box(0,.81,-d+1.13,2.04,.12,.81,oak)
  for(const k of sides)f.box(k*.85,.4,-d+1.13,.16,.8,.65,oak)
  f.obstacle(0,-d+1.13,2.04,.81)
  fittings(f)
  // The stone cheeks rise clear of the gable. Daylight behind the bell.
  for(const k of sides){
    f.box(k*.51,h+r+.38,-.22,.28,2.02,.54,wall)
    f.box(k*.51,h+r+1.37,-.22,.39,.13,.63,cap)
    f.box(k*.344,h+r+1.73,-.22,.972,.173,.72,cap,0,-k*.69)
  }
  f.box(0,h+r+1.17,-.22,.81,.109,.12,oak)
  f.cyl(0,h+r+.911,-.22,.132,.246,.413,'#6f674b',12)
  f.cyl(0,h+r+.72,-.22,.265,.301,.071,'#655e46',12)
  f.ball(0,h+r+.635,-.22,.063,.092,.063,'#3d3731')
  // The same two planes trim the roof of the schoolroom into the nave.
  const wing=face(f,w/2+3.73,-5.29)
  wing.w=7.46
  const school=streetRange({id:'crawley/schoolroom',period:1904,depth:6.12,eaves:3.64,
    wall,roof:{rise:2.27,cover:tile},source,inferred,gableEnds:[1]},wing,()=>{})
  for(const x of [-2.3,.12])school.front.opening({id:'school-'+x,x,y:1.81,width:1.17,height:1.81,lights:2,kind:'casement'})
  school.front.door({id:'school',x:2.54,width:1.06,height:2.12,kind:'boarded',paint:oak})
  roofPlanes(f,{wings:[{width:d+.31,depth:w+.27,y:h-.04,z:-d/2,rise:r+.128,yaw:pi/2},
    {width:10.44,depth:6.37,y:3.61,z:-8.35,x:5.73,rise:2.38}],colour:tile,thickness:.115})
}
