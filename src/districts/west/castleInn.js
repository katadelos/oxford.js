import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {face,run,pi,sides,iron,slate,oak,stack,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {Color} from 'three'
import {period,os,dress,stock,lime,window,entry,pipe,fence} from './castlePlots.js'

// 1901, The Swan & Castle, looking down Castle Street. Behind the two
// narrow gables the light plastered range overhangs the fascia. Count
// two six-over-six sashes above the name and two small lower lights
// to the left of the bar door. OCC October 1910 valuation plan separates
// the Queen's Head from Archer's property on the Bath Court side.
const source=os+'The Swan & Castle, Castle Street, 1901. OCC County Hall survey, 5 October 1910.'
const inferred='Obscured end of fascia, depth of jetty, colour of tile and upper roof from oblique photograph.'
const paint='#532e27',beer=material('paint','#674234'),china=material('paint','#e7dabc')
const faience=material('tile','#694030')
const depth=8.68

// Carry each roof right back towards the plots, with the ridge above
// the second floor window. The lean boxing of the shop case steps up
// with the jambs where the pavement rises to the bar door.
function doubleGable(line,x,w,i){
  const g=face(line,x,0)
  const range=face(g,w/2,-depth/2,pi/2)
  range.w=depth
  const h=7.45
  const {ends}=streetRange({id:'castle-street/queens-head/gable-'+i,period,source,inferred,
    eaves:h,depth:w,wall:stock,roof:{rise:2.312,cover:slate},gableEnds:sides},range)
  const f=ends[-1],back=ends[1]
  for(const k of sides){
    f.beam(k*(w/2+.055),h+.031,.113,0,h+2.432,.113,.161,oak)
    f.box(k*(w/2-.086),7.004,.085,.172,.91,.236,stock)
    window(back,'attic-'+k,k*.772,7.31,.836,1.206,'casement',2,2)
  }
  window(f,'gable',0,7.63,1.447,1.45,'casement',2,3)
  window(f,'lodging',0,4.786,1.236,1.55,'sash',2,4)
  window(back,'stair',0,4.38,1.17,1.628)
  entry(back,'scullery',0)
  const sign=i?1:-1
  const jamb=sign*(w/2-.717),centre=-sign*.566,span=w-1.615
  const y=groundLevel(f,0)
  entry(f,'shop-door',jamb,paint,.915,2.254,{kind:'glazed',fanlight:'square',fanHeight:.351,trim:paint})
  window(f,'case',centre,1.657+y,span,2.128,'fixed',3,2,{trim:beer})
  f.box(centre,.274+y,.035,span+.135,.633,.193,paint)
  f.box(centre,.59+y,.119,span+.205,.098,.258,oak)
  for(const k of sides)f.box(centre+k*(span/2+.072),1.448+y,.087,.142,2.967,.229,paint)
  f.box(0,3.114,.11,w,.49,.27,paint)
  f.box(0,3.411,.153,w,.119,.394,oak)
  stack(range,1.872,9.472,-w/2,2,'#995946')
}

function alehouse(line,x,w){
  const f=face(line,x,0),h=8.478,jetty=.445,breakAt=5.89
  f.w=w
  const model=building(f,{id:'castle-street/queens-head',source,inferred,period,
    width:w,depth,wall:lime,eaves:h,base:-1.43,roof:{kind:'pitched',rise:2.759,cover:slate}})
  f.block(0,-depth/2,w,depth)
  const lower={top:breakAt,skin:true}
  const front=model.elevation('front',f,lower)
  const rear=model.elevation('rear',face(f,0,-depth,pi),lower)
  const side=model.elevation('court',face(f,w/2,-depth/2,pi/2),{...lower,width:depth})
  f.box(-.08,(breakAt-1.43)/2,-depth/2,w-.16,breakAt+1.43,depth-.32,lime)
  const bar=front.elevation('tile',face(f,0,.13),{width:w,base:-.73,top:2.872,skin:true,wall:faience})
  front.aperture({width:w,base:-.73,top:2.872})
  const jamb=w/2-1.745
  entry(bar,'bar-door',jamb,paint,1.119,2.395,{trim:paint})
  const mullions=[-w/2+1.477,-w/2+3.512,w/2-.644]
  for(const [j,u] of mullions.entries()){
    window(bar,'bar-'+j,u,1.757,j===2?.687:1.371,1.278,'sash',3,4,{trim:beer})
  }
  for(let i=0;i<14;i++)
    bar.course({y:.067+i*.207,z:.007,height:.012,depth:.019,material:'#b89772'})
  front.box(0,3.19,.134,w,.758,.358,paint)
  front.sign('HALL’S   THE QUEEN’S HEAD   HALL’S',0,3.203,.324,w-.24,.572,paint,'#edcf94')
  course(front,new Color(beer.tint),[[-w/2,3.536,0],[w/2,3.536,0]],
    profile().projection(.261).cymaRecta(.111,.119).fillet(.05).points)
  for(const k of sides){
    window(front,'bed-'+k,k*w*.24,4.687,1.466,1.747,'sash',3,4,{trim:china})
    window(rear,'rear-'+k,k*w*.27,4.428,1.132,1.47)
    window(side,'side-'+k,k*depth*.257,4.526,1.057,1.459)
  }
  entry(rear,'yard',-1.882)
  window(rear,'tap',.773,1.503,1.756,1.422)
  entry(side,'court',1.717,paint)
  window(side,'court-room',-1.099,1.75,1.176,1.313)
  const upper=model.elevation('jetty',face(f,0,jetty),{base:breakAt,skin:true})
  f.box(0,(breakAt+h)/2,(jetty-depth)/2,w,h-breakAt,depth+jetty-.32,lime)
  const back=model.elevation('upper-yard',face(f,0,-depth,pi),{base:breakAt,skin:true})
  for(const k of sides){
    window(upper,'chamber-'+k,k*w*.24,7.235,1.377,1.638,'casement',2,3)
    window(back,'chamber-'+k,k*w*.245,7.106,1.149,1.424)
  }
  for(let i=0;i<=6;i++){
    const u=(w-.346)*(i/6-.5)
    f.box(u,breakAt-.086,.181,.139,.176,.473,oak)
    f.beam(u,breakAt-.36,0,u,breakAt-.073,.332,.108,oak)
  }
  const z=(jetty-depth)/2
  roofPlanes(f,{wings:[{depth:depth+jetty+.218,width:w+.154,y:h,z,rise:2.759,hip:[0,w*.355]}],
    colour:slate,thickness:.137})
  f.gable(-w/2+.082,h,z,.164,2.759,depth+jetty,lime)
  upper.box(0,h-.065,.053,w+.146,.136,.247,iron)
  stack(f,-w*.198,h+2.612,z,4,'#8f5039')
  pipe(front,-w/2+.113,breakAt)
}

export function queensHead(){
  const s=run(94.75,392.55,112.09,386.29),w=4.333
  for(let i=0;i<2;i++)doubleGable(s,(i+.5)*w-s.w/2,w,i)
  alehouse(s,w,s.w-2*w)
  // Bath Court. The low return and the yard line are visible on the
  // plan, the street photograph only shows the high gate pier.
  fence([s.survey(s.w/2,-depth),[107.568,376.204]],2.058)
  const x=s.w/2+.279
  s.box(x,1.086,-.369,.555,3.686,.623,stock)
  s.box(x,2.912,-.369,.669,.174,.717,dress)
  s.obstacle(x,-.369,.555,.623)
}
