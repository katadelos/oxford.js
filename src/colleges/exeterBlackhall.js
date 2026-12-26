import {retain} from '../core/placement.js'
import {streetRange} from '../architecture/stoneRange.js'
import {mitredRange} from '../architecture/mitredRange.js'
import {material} from '../architecture/materials.js'
import {face,gradedSill,pi,sides,slate,stack} from '../architecture/range.js'
import {crossGable} from '../architecture/gable.js'
import {hoodMould} from '../architecture/hood.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {bed,gravel} from '../landscape/cover.js'

// Exeter Register 2016, pp 36–37, Building Exeter's Second Quadrangle.
// The return of Staircase 12, the alley and the shop properties outside
// the college matter here. The replacement court did not exist in 1913.
// OS 25-inch, in Turl metres. The north abutments follow the *Broad*
// bearing, which differs by just under a degree from the college grid.
const ash=material('ashlar','#bfaa88'),cream='#decca9'
const source='OS 25-inch city plate. Exeter Register 2016 pp 36–37 and 2025 p 32.'
const inferred='Back court fenestration, service doors, roofs, stacks and garden subdivision estimated.'
function spec(id,depth,eaves,rise,wall=ash){
  return {id,period:1913,depth,eaves,wall,roof:{rise,cover:slate},source,inferred}
}
function frame(b,x,z,yaw,w){
  const f=face(b,x,z,yaw)
  f.w=w
  return f
}
function rain(host,h,x){
  const f=retain(host,'blackhall-rainwater')
  gutter(f,{path:[[-f.w/2,h,.101],[f.w/2,h,.101]]})
  downpipe(f,{path:[[x,h,.111],[x,h-.233,.19],[x,h-.534,.144],[x,.21,.144]]})
}
function doorway(f,x){
  const sill=gradedSill(f,x,1.384)
  f.door({id:'entrance',x,sill,width:1.384,height:2.53,kind:'boarded',paired:true})
  f.box(x,sill-.124,.159,1.72,.249,.463,cream)
  hoodMould(f,{x,spring:sill+2.74,drop:.407,radius:.934,colour:cream})
}
function lights(f,xs,door,h,levels=3,mitres=[0,0],extent={}){
  for(const [i,[x,n]] of xs.entries()){
    for(let j=0;j<levels;j++){
      if(!j&&i===door){doorway(f,x);continue}
      const y=h/levels*(j+.6),width=n*.61+.16,height=j===levels-1?1.68:2
      f.opening({id:'light-'+i+'-'+j,x,y,width,height,kind:'square',lights:n,rows:6,bars:1,trim:ash})
      hoodMould(f,{x,spring:y+height/2+.132,drop:.31,radius:width/2+.124,colour:cream,thickness:.095})
    }
  }
  for(let i=1;i<=levels;i++)f.moulding({y:h*i/levels-.19,mitres,...extent,colour:cream,
    profile:[[0,-.082],[.132,-.082],[.19,-.027],[.19,.04],[0,.094]]})
}

function stairTwelve(b){
  // East face returns into Scott's western Broad Street range.
  const site=spec('exeter/blackhall/twelve',6.57,11.56,3.17)
  const {front:f,ends}=mitredRange({...site,from:b.survey(24.16,-39.55),to:b.survey(24.16,-53.133),
    rightBoundary:b.survey(17.59,-53.245)})
  lights(f,[[-5.166,2],[-2.138,3],[1.206,2],[4.728,3]],1,11.56,3,[1,0])
  lights(ends[-1],[[-1.515,2],[1.51,2]],-1,11.56,3,[0,1])
  rain(f,11.56,2.955)
  for(const x of [-5.166,1.206,4.728]){
    const dormer=crossGable(f,'attic-'+x,{x,width:2.49,eaves:12.616,rise:1.56,
      base:11.56,z:.023,depth:2.68,wall:ash,cover:slate,coping:cream})
    dormer.opening({id:'pair',x:0,y:12.372,width:1.16,height:1.34,kind:'square',lights:2,rows:4,bars:0})
  }
  stack(f,-.44,14.637,-3.285,4,ash)
  const service=streetRange({...spec('exeter/blackhall/service',5.96,6.71,2.27),gableEnds:[-1]},
    frame(b,14.395,-40.82,0,6.39))
  lights(service.front,[[-1.49,2],[1.54,2]],0,6.71,2,[1,0])
  lights(service.ends[-1],[[0,2]],-1,6.71,2,[0,1])
  rain(service.front,6.71,2.9)
}

// OS shows a narrow open strip within the Rector's buildings. Leave the
// light well open, and stop the west roof at the old east staircase.
function lodgings(b){
  const west=mitredRange({...spec('exeter/blackhall/rector',6.53,11.84,3.186),
    from:b.survey(44.82,-52.78),to:b.survey(44.82,-36.325),leftBoundary:b.survey(51.35,-52.669)})
  lights(west.front,[[-6.49,2],[-3.38,3],[-.44,1],[2.44,3],[6.034,3]],2,11.84)
  lights(west.rear,[[4.59,1]],-1,11.84,3,[0,0],{from:1.01})
  rain(west.front,11.84,-1.834)
  for(const x of [-4.94,4.337])stack(west.front,x,15.137,-3.24,4,ash)
  const east=mitredRange({...spec('exeter/blackhall/rector-east',5.86,10.94,3.274),
    from:b.survey(63.04,-29.93),to:b.survey(63.04,-52.469),rightBoundary:b.survey(57.18,-52.569)})
  lights(east.front,[[-9.216,2],[-6.19,3],[-2.9,2],[.1,1],[3.076,3],[6.57,2],[9.465,2]],2,10.94,3,[1,0])
  lights(east.rear,[[-8.43,2]],-1,10.94,3,[0,0],{to:-4.31})
  lights(east.ends[-1],[[-1.34,2],[1.34,2]],-1,10.94,3,[0,1])
  rain(east.front,10.94,4.841)
  for(const x of [-7.623,1.593,7.968])stack(east.front,x,14.26,-2.947,3,ash)
  const garden=streetRange(spec('exeter/blackhall/drawing-room',15.62,10.94,3.2),
    frame(b,54.265,-29.93,0,5.83))
  lights(garden.front,[[-1.3,2],[1.3,2]],-1,10.94)
  lights(garden.rear,[[0,3]],-1,10.94)
  rain(garden.front,10.94,2.51)
  const link=streetRange({...spec('exeter/blackhall/garden-return',4.35,8.323,2.53),gableEnds:[-1]},
    frame(b,51.35,-33.03,pi/2,6.59))
  // Both long walls abut other rooms. Only the garden gable is exposed.
  lights(link.ends[-1],[[0,2]],0,8.323,2)
  stack(link.front,.021,10.91,-2.158,3,ash)
}

// Register 2025 dates the reused Prideaux timbers to the 1859 build.
// The exact framing behind the plaster and roof pitch are uncertain.
function swiss(b){
  const plaster=material('render','#d6c6ab'),oak='#584332'
  const {front,rear}=streetRange(spec('exeter/turl/swiss-cottage',7.85,10.75,3.46,plaster),
    frame(b,-3.55,-40.01,-pi/2,7.14))
  for(const f of [front,rear]){
    for(const x of [-1.676,1.676]){
      for(const [i,y] of [2.044,5.58,8.974].entries()){
        if(!i&&x<0&&f===rear){doorway(f,x);continue}
        f.opening({id:'casement-'+x+'-'+i,x,y,width:1.923,height:1.864,kind:'casement',lights:3,rows:5,trim:oak})
        f.box(x,y-.992,.077,2.115,.131,.254,oak)
      }
    }
    for(const x of [-3.45,0,3.45])f.box(x,7.15,.016,.164,7.18,.172,oak)
    for(const y of [3.655,7.129,10.664])f.box(0,y,.033,f.w,.207,.212,oak)
    for(const k of sides)for(const y of [3.744,7.234])f.beam(k*3.43,y,.078,k*2.729,y+.921,.078,.132,oak)
    rain(f,10.75,3.322)
  }
  stack(front,2.506,14.28,-4.157,3,oak)
}

export function blackhall(b,ground){
  swiss(b)
  stairTwelve(b)
  lodgings(b)
  bed(ground,34.49,-43.335,20.66,19.27,gravel)
  bed(ground,14.22,-37.36,20,6.96,gravel)
  bed(ground,38.18,-29.64,2.17,15.08,gravel)
}
