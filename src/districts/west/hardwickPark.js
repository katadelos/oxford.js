import {Color} from 'three'
import {face,pi,sides,gradedSill} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces,openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {piercedTracery,roundel} from '../../architecture/gothic/tracery.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {gablets} from './hardwickCottages.js'
import {path,gravel} from '../../landscape/cover.js'
import {range,store,light,door,chimney,rubble,freestone,slabs,oak} from './hardwickRanges.js'
import {boundary,gate} from './hardwickWalls.js'

const stone=new Color('#c6b597'),edge=new Color('#d3c6a8'),glass=new Color('#465657')
const iron='#353431'
const chapel='OS 59 BM 257.7, NHLE 1368277, Kelly 1911 p98, Buckler POX0122540 (1822, before enlargement)'
const church={source:chapel,inferred:'Heights and stained glass colours, porch frame, inset arcades, font relief and fittings'}

// Shared square label enclosing separate half-round mouths. The thin
// flat between adjacent heads belongs to the same pierced face as the
// spandrels. Carry the chamfer to the soffit and let glass sit behind it.
function rounds(f,id,x,sill,w,h,n=2){
  const top=sill+h,a=w/2,r=(w-.18-(n-1)*.11)/(2*n)
  f.opening({id,x,y:sill+h/2,width:w,height:h,kind:'square',lights:n,bars:0},()=>{
    const trace=stoneTrace(mouldings(f,640)),glaze=stoneTrace(glassFaces(f,641))
    const holes=[]
    for(let i=0;i<n;i++){
      const u=x+(2*r+.11)*(i-(n-1)/2),crown=top-r-.093
      const mouth=[[u-r,sill+.075],...archPath(u,crown,r,r,false,10),[u+r,sill+.075]]
      const inner=insetContour(mouth,.038)
      trace.bevel(edge,mouth,.045,inner,-.028)
      trace.bevel(stone,inner,-.028,inner,-.141)
      glaze.plane(glass,-.14,inner)
      holes.push(mouth)
      for(let v=sill+.42;v<crown;v+=.37)f.box(u,v,-.106,r*2-.075,.031,.026,iron)
      f.box(u,sill+h/2,-.107,.023,h-.28,.025,iron)
    }
    trace.plane(stone,.045,[[x-a,sill],[x-a,top],[x+a,top],[x+a,sill]],holes)
  })
  f.box(x,top+.053,.077,w+.34,.115,.24,freestone)
  for(const k of sides)f.box(x+k*(a+.09),top-.082,.072,.113,.191,.205,freestone)
  f.box(x,sill-.039,.02,w+.17,.115,.23,freestone)
}

function arch(f,id,x,w,top,rise,pointed=true){
  const width=w+.43
  f.aperture({part:id,x,width,base:-.2,top:top+.23})
  f.walk?.(x,w)
  wallOpening(face(f,x,.072),{width,depth:.306,top:top+.23,base:-.2,front:stone,
    layers:[[0,w+.15,top+.087],[.083,w,top],[.306,w,top]].map(([depth,width,head])=>
      ({depth,cut:openingContour({width,sill:-.2,head,rise,pointed})}))})
}
function buttress(f,x,h){
  for(const [bottom,top,d] of [[-.43,.52,.83],[.52,h*.57,.67],[h*.57,h,.53]]){
    f.box(x,(top+bottom)/2,d/2,.64,top-bottom,d,rubble)
    f.box(x,top+.072,d/2,.69,.158,d+.061,freestone,0,0,.26)
  }
  f.obstacle(x,.41,.66,.82)
}

function eastWindow(f){
  const holes=[]
  for(const i of [-1,0,1]){
    const x=.82*i,r=.324,spring=i?1.79:2.04
    holes.push({mouth:[[x-r,.13],...archPath(x,spring,r,.47,true),[x+r,.13]],maxBevel:.025})
  }
  holes.push({mouth:roundel(0,2.975,.335,4),maxBevel:.019,glass:'#5a6779'})
  for(const i of sides)holes.push({mouth:roundel(i*.593,2.595,.184,0),maxBevel:.013,glass:'#813e33'})
  const spec={width:2.69,height:3.88,spring:2.21,rise:1.67,holes}
  f.opening({id:'east',x:0,y:3.07,width:2.69,height:3.88,kind:'tracery',rise:1.67,lights:3,bars:0},
    ()=>piercedTracery(placed(f,0,0,0,1.13),spec,{wall:freestone,glass:'#50677d',pitch:.19,depth:.154}))
  f.box(0,1.079,.06,2.94,.146,.29,freestone)
}

// The 1822 south-west engraving gives the short pyramidal roof and
// western order only. Follow Bruton's 1874 enlargement in the OS plan,
// including his new north aisle, porch, east extension and bell stage.
export const hardwickPark=()=>{
  const nave=range('hardwick/st-mary',[-13652.27,262.47,-13639.58,260.4],6.14,5.27,2.63,church)
  const {s,front:f,rear:g,ends}=nave
  rounds(ends[-1],'west',0,1.43,2.27,2.49,3)
  rounds(f,'south',-3.57,1.79,1.69,1.88)
  buttress(f,-1.41,3.83)
  buttress(f,5.94,4.2)
  const porch=range('hardwick/porch',[...s.survey(-.36,3.12),...s.survey(2.88,3.12)],3.1,2.72,1.04,
    {...church,wall:freestone})
  arch(porch.front,'outer',0,1.7,2.46,.7)
  arch(porch.rear,'inner',0,1.87,2.44,.54)
  const sill=gradedSill(f,1.26,1.29,.051)
  f.door({id:'oak',x:1.26,width:1.29,height:2.16,sill,kind:'boarded',paint:'#50402e',trim:'#4e412f',walkThrough:'left'})
  f.walk(1.26,1.29)
  // Ribbed surround and the narrow shelf at the back of the porch.
  for(const k of sides){
    for(const v of [.74,.82])f.box(1.26+k*v,1.08,.048,.058,2.44,.192,freestone)
    f.box(1.26+k*1.22,.41,1.49,.414,.13,2.23,oak)
    f.obstacle(1.26+k*1.22,1.49,.414,2.23)
  }
  f.box(1.26,2.33,.055,1.79,.17,.19,freestone)
  const aisle=range('hardwick/aisle',[...s.survey(-2.01,-6.14),...s.survey(s.w/2,-6.14)],
    3.41,4.05,1.26,{...church,wall:freestone})
  for(const x of [-2.73,0,2.73])aisle.rear.opening({id:'lancet-'+x,x,y:2.18,
    width:.672,height:2.04,lights:1,rise:.59,kind:'pointed',trim:freestone})
  for(const x of [-1.91,1.91]){
    arch(aisle.front,'arcade-'+x,x,3.02,3.64,1.44)
    arch(g,'arcade-'+x,-(s.w/2-2.01)/2-x,3.02,3.64,1.44)
  }
  const chancel=range('hardwick/chancel',[...s.survey(s.w/2,-.37),...s.survey(14.4,-.37)],
    5.49,4.76,2.54,{...church,wall:freestone})
  arch(ends[1],'chancel',0,3.44,4.36,1.47)
  arch(chancel.ends[-1],'nave',0,3.44,4.36,1.47)
  eastWindow(chancel.ends[1])
  for(const side of [chancel.front,chancel.rear]){
    for(const x of [-3.57,3.57])buttress(side,x,3.76)
    rounds(side,'pair',side===chancel.front?2.07:-2.07,1.45,1.67,1.98)
    door(side,'priest',side===chancel.front?-1.06:1.06,1.08,1.93,oak)
  }
  rounds(chancel.front,'pair-west',-2.57,1.61,1.01,1.72)
  for(const x of [-1.52,-.6]){
    const foils=roundel(x,2.32,.148,4)
    const trace=stoneTrace(mouldings(chancel.front))
    trace.plane(stone,.012,[[x-.18,2.15],[x-.18,2.5],[x+.18,2.5],[x+.18,2.15]],[foils])
    trace.bevel(edge,foils,.012,insetContour(foils,.017),-.022)
  }
  for(const k of sides)chancel.ends[1].beam(k*2.87,4.79,.055,0,7.44,.055,.179,freestone)
  belfry(s)
  furnishings(s)
  churchyard(s)
  fishHouse()
  lodges()
}

function belfry(s){
  const base=face(s,-4.177,-6.14),width=4.336,d=4.21,h=9.86
  const m=building(base,{id:'hardwick/bell-tower',period:1913,width,depth:d,eaves:h,wall:rubble,...church})
  base.block(0,-d/2,width,d)
  for(const [id,plane,w] of [['west',face(base,-width/2,-d/2,-pi/2),d],['north',face(base,0,-d,pi),width],
    ['east',face(base,width/2,-d/2,pi/2),d],['south',base,width]]){
    const f=m.elevation(id,plane,{width:w,skin:true,base:-.8,top:6.88})
    if(id==='west')for(const k of sides)f.opening({id:'lancet-'+k,x:k*.44,y:3.31,
      width:.57,height:1.91,lights:1,kind:'pointed',rise:.51,trim:freestone})
    if(id==='north')rounds(f,'north',0,4.8,1.22,1.41)
    if(id==='west'||id==='north')for(const k of sides)buttress(f,k*(w/2-.41),5.39)
    const high=m.elevation(id+'-bell',plane,{width:w,skin:true,base:6.88,wall:material('render','#c4b99f')})
    high.opening({id:'bell',x:0,y:8.71,width:1.18,height:1.39,kind:'fixed',lights:3,rows:1,trim:freestone})
    for(let i=0;i<8;i++)high.box(0,8.13+i*.165,.011,1.08,.086,.149,'#514c41',0,0,.46)
    high.box(0,6.92,.009,w+.13,.158,.251,freestone)
    high.box(0,9.81,.007,w+.24,.186,.312,oak)
  }
  roofPlanes(base,{wings:[{width:4.79,depth:4.64,y:h,z:-d/2,hip:2.395,rise:1.97}],colour:slabs,thickness:.104})
  base.cyl(0,h+2.29,-d/2,.023,.047,.93,iron,7)
  base.ball(0,h+2.04,-d/2,.239,.26,.239,iron)
}

// NHLE 1368277. The carved bowl and panelled chest are older than
// the enlarged church. Set the loose seating clear of both aisles.
function furnishings(s){
  const font=face(s,-4.43,-1.62)
  font.obstacle(0,0,1,1)
  revolve(font,stone,[[-.31,.53],[.11,.53],[.19,.43],[.24,.43],[.26,.324],[.48,.32],
    [.55,.451],[.61,.474],[.96,.474],[.98,.49],[1.04,.49],[1.04,.38],[.815,.31],[.78,.012]],{steps:36})
  for(let i=0;i<12;i++){
    const a=i*pi/6,f=face(font,.464*Math.sin(a),.464*Math.cos(a),a)
    const arc=archPath(0,.793,.101,.131,false,7)
    for(let j=1;j<arc.length;j++){
      const [u,v]=arc[j-1],[x,y]=arc[j]
      f.beam(u,v,.009,x,y,.009,.022,edge)
    }
    f.cyl(-.102,.701,.008,.017,.022,.19,edge,7)
    for(let k=0;k<5;k++){
      const t=k*2*pi/5
      f.ball(.033*Math.sin(t),.763+.033*Math.cos(t),.01,.019,.018,.018,edge)
    }
  }
  for(const x of [-5.24,-4.22,-3.2,-2.18,-1.16,-.14,2.79,3.81,4.83]){
    for(const z of [-4.91,-1.18]){
      if(x< -3&&z> -2)continue
      s.box(x,.433,z,.41,.086,1.72,oak)
      s.box(x-.19,.68,z,.082,.46,1.69,'#745437')
      for(const k of sides)s.box(x,.38,z+k*.802,.431,.89,.117,oak)
      s.obstacle(x,z,.45,1.72)
    }
  }
  s.box(-6.04,.32,-4.7,.56,.67,1.67,oak)
  s.box(-6.04,.697,-4.7,.63,.092,1.73,'#765638')
  for(const z of [-5.32,-4.7,-4.08])s.box(-5.748,.413,z,.032,.52,.07,iron)
  s.obstacle(-6.04,-4.7,.6,1.67)
  revolve(s,new Color(oak),[[-.14,.39],[.68,.36],[.88,.63],[1.68,.63],[1.76,.69],[1.81,.69]],
    {x:5.5,z:-4.98,steps:8,faceted:true,caps:true})
  s.obstacle(5.5,-4.98,1.31,1.31)
  for(const k of sides){
    const z=-3.11+k*1.64
    s.box(11.54,.854,z,.15,.089,1.98,oak)
    for(let i=-4;i<=4;i++)s.cyl(11.54,.39,z+.223*i,.03,.048,.89,oak,7)
    s.obstacle(11.54,z,.15,1.98)
  }
  s.box(13.58,.944,-3.11,.94,.109,2.34,oak)
  for(const k of sides)s.box(13.58,.41,-3.11+k*.95,.77,1.02,.141,oak)
  s.obstacle(13.58,-3.11,.94,2.34)
}

function churchyard(s){
  const left=[-13645.5,275.2],right=[-13642.4,273.98]
  boundary([left,[-13649,277],[-13663,246],[-13634,234],[-13620,265],right],.9)
  gate(left,right,1,true)
  path([s.survey(1.26,.23),s.survey(1.26,3.76),[-13643.95,274.59],[-13643,284]],1.7,gravel)
  // Grave positions are indicative within the walled ground, with a
  // continuous passage on all sides. No attributed inscriptions.
  for(const [x,z,count] of [[-4,5,3],[4.4,5.4,2],[11.7,-11.6,3],[-2,-12,3],[5,-13,3]]){
    for(let i=0;i<count;i++){
      const p=face(s,x,z+i*1.3,pi/2),h=.73+(i%2)*.21
      p.box(0,.09,0,.76,.247,.385,freestone)
      p.box(0,h/2,0,.64,h,.164,rubble)
      p.box(0,h,0,.482,.138,.165,rubble)
      p.obstacle(0,0,.76,.385)
    }
  }
}

// Fish House. POX0061746 (1922–36) south face and the double gablet,
// MOX1675 for the square tower, arched race and earlier side lights.
// Omit the later Gothick glazing. Height and wheel dimensions estimated.
function fishHouse(){
  const source='OS 18 F.B., POX0061746, MOX1675',inferred='Wheel paddles, cottage joinery and earlier front windows'
  const p=range('hardwick/fish-cottage',[-13673.1,-107.94,-13659.55,-110.13],5.26,3.61,2.86,
    {source,inferred,roof:gablets,ceiling:2.44})
  for(const k of sides){
    light(p.front,'room-'+k,k*4.28,1.37,1.46,1.23,6)
    light(p.rear,'back-'+k,k*3.7,1.41)
  }
  door(p.front,'front',-.53)
  chimney(p.s,-.92,6.47,-2.63)
  const w=6.18,d=9.18,h=9.48
  const s=face(p.s,(p.w+w)/2,0),m=building(s,{id:'hardwick/fish-tower',period:1913,width:w,depth:d,
    eaves:h,wall:freestone,base:-1,source,inferred})
  s.block(0,-d/2,w,d)
  for(const [id,plane,width] of [['front',s,w],['rear',face(s,0,-d,pi),w],
    ['west',face(s,-w/2,-d/2,-pi/2),d],['east',face(s,w/2,-d/2,pi/2),d]]){
    const f=m.elevation(id,plane,{skin:true,width})
    if(width===w){
      arch(f,'race',0,3.81,3.22,1.905,false)
      rounds(f,'over',0,4.21,1.54,1.86)
      rounds(f,'loft',0,7.11,1.54,1.72)
    }else for(const k of sides){
      if(id==='east')rounds(f,'level-'+k,k*2.13,4.21,1.54,1.86)
      rounds(f,'loft-'+k,k*2.13,7.11,1.54,1.72)
    }
    f.box(0,h-.08,0,width+.23,.21,.48,freestone)
    const n=width===w?4:6
    for(let i=0;i<n;i++){
      const x=(width-.25)*(i/(n-1)-.5)
      f.box(x,h+.33,-.071,.82,.81,.424,rubble)
      f.box(x,h+.749,-.071,.897,.103,.47,freestone)
    }
  }
  for(const k of sides)for(const z of [-.132,.132-d]){
    const x=k*(w/2-.12)
    s.cyl(x,h+1.41,z,.028,.27,1.28,freestone,4)
    for(let j=0;j<3;j++)s.cyl(x,h+1.11+j*.26,z,.21-.05*j,.25-.052*j,.116,freestone,4)
    s.ball(x,h+2.05,z,.095,.124,.095,freestone)
  }
  s.box(0,9.24,-d/2,w-.18,.18,d-.18,'#676760')
  s.box(0,3.72,-d/2,w-.18,.19,d-.18,oak)
  for(let i=0;i<18;i++){
    const a=2*pi*i/18,y=1.33+1.36*Math.cos(a),z=-4.37+1.36*Math.sin(a)
    s.box(0,y,z,2.78,.33,.097,oak,0,0,a)
    if(i%3===0)for(const k of sides)s.beam(k,1.33,-4.37,k,y,z,.143,oak)
  }
}

function lodges(){
  // Small isolated plots marked on the OS. The park houses are shown
  // with simple casements. Elevations, stacks and materials inferred.
  for(const [id,line,d,h,r,wall] of [
    ['red-lodge',[-14552,-641,-14559,-646],5.17,3.16,2.38,material('brick','#945e45')],
    ['north-lodge',[-14197,-404,-14205,-409],8.29,3.48,3.25,rubble],
    ['south-lodge',[-13517,345,-13514,354],8.92,3.44,3.26,freestone],
    ['crossroads',[-13290.2,682.5,-13296.64,674.1],6.02,4.43,2.51,rubble]
  ]){
    const p=range('hardwick/'+id,line,d,h,r,{wall,ceiling:2.41})
    door(p.front,'lodge',.14)
    for(const k of sides){
      light(p.front,'room-'+k,2.56*k,1.36,1.22,1.18,4)
      light(p.ends[k],'gable',0,h+.31,1.04,1.11)
      light(p.rear,'back-'+k,1.94*k,1.35)
    }
    chimney(p.s,-1,h+r,-d/2,2,wall)
  }
  store('hardwick/round-tree',[-12835,1355,-12826,1350],5.42,3.1,2.14,[[2.71,3.04],[7.6,1.06]])
}
