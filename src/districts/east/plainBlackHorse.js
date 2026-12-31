import {material} from '../../architecture/materials.js'
import {run,face,stack,groundLevel,gradedSill,sides,slate} from '../../architecture/range.js'
import {joinedGable,crossGable} from '../../architecture/gable.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {graniteCourses} from '../../landscape/sett.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {rail} from './plainCases.js'

// Historic England 1047128 separates the hung eastern gables, the small
// paired lights on the west and the single-storey cottage. The east
// lights have been replaced. Google Street View Aug 2026 at 1364.75,
// 510.19 confirms the unequal windows and the break in the roof.
// Keep a timber bar only under the eastern pair. The subdivisions of
// the earlier bar, the glazing, setts and hidden rear are estimates.
const source='OS 25-inch East. NHLE 1047128. Street View Aug 2026 at 1364.75,510.19.'
const inferred='Earlier bar front, openings on the east, rear, paint, setts and exact section.'
const render=material('render','#dacfb8'),tile=material('tile','#834736')
const cream=material('paint','#e2d7b9'),timber=material('paint','#39322a')
const brick=material('brick','#91573d'),iron=material('iron','#383633')
const water=profile(-.026,0,.0004).projection(.085).fillet(.013).astragal(.005)
  .cymaReversa(.049,.046).projection(.042).drip(.026,.006).projection(.018).fillet(.027).weather(.09,.026).points

// Individual worn heads, on the same four metre coursing as the
// street setts. The joints fall away from the hard edge of each sill.
const stone=stockLoft('plain/inn-sett',[[-.5,.49,.489],[.37,.489,.486],[.5,.451,.429]]
  .map(([y,a,b])=>[[-a,y,-b],[-a,y,b],[a,y,b],[a,y,-b]]))
function court(s){
  const f=run(1376.68,523.36,1359.58,527.59)
  // The street cuts the setts at a different angle from the bar.
  // Finish the outer course under the pavement, fan the west end out
  // to the cottage. The old bar projects over the first six courses.
  const left=-f.w/2-2.35,right=f.w/2+4.71
  const [ox,oz]=f.survey(0,0),[ax,az]=f.survey(1,0),[bx,bz]=f.survey(0,1)
  const u=bx-ox,v=bz-oz
  const pits=[]
  for(const [east,south,h] of [[1362.82,521.47,6.22],[1373.01,519.94,6.78]]){
    tree(s,...world(east,south),h)
    const x=(east-ox)*(ax-ox)+(south-oz)*(az-oz),z=(east-ox)*u+(south-oz)*v
    pits.push([x,z])
    const g=face(f,x,z),top=groundLevel(g,0,0)+.064
    g.box(0,top-.079,0,1.054,.119,1.05,'#574637')
    for(const k of sides){
      g.box(k*.536,top-.025,0,.043,.062,1.086,iron)
      g.box(0,top-.025,k*.536,1.041,.062,.043,iron)
      for(let j=-12;j<=12;j++){
        const line=j*.041
        const edge=Math.max(0,Math.sqrt(Math.max(0,.319**2-line**2)))
        const len=.519-edge
        g.box(line,top-.01,k*(edge+len/2),.023,.03,len,iron)
      }
      for(const n of sides)g.cyl(k*.479,top+.004,n*.487,.01,.012,.009,iron,6)
    }
    for(let i=0;i<32;i++){
      const t=Math.PI*i/16
      g.box(.313*Math.sin(t),top-.008,.313*Math.cos(t),.063,.034,.031,iron,t)
    }
  }
  // Intersect the line of the flags with each course. Cut it short
  // at the end wall of Hatton's shop and return past the cottage.
  const limits=x=>{
    const a=ox+x*(ax-ox),b=oz+x*(az-oz)
    const fall=a>1360.9?(518.4-515.87)/(1377.5-1360.9):-.012
    const z=(b-515.73-fall*(a-1360.9))/(fall*u-v)
    return [Math.max(0,(1377.61-a)/u),Math.min(z,Math.max((1357.49-a)/u,(524.12-b)/v))]
  }
  const strips=134,w=(right-left)/strips
  for(let j=0;j<strips;j++){
    const x=left+(j+.5)*w,[lo,hi]=limits(x),d=hi-lo
    if(d<.02)continue
    // The carriageway falls across the court and the gully dips
    // again before the door. Short beds follow both changes of grade.
    const n=Math.ceil(d/.58),len=d/n
    let back=groundLevel(f,x,lo)
    for(let i=0;i<n;i++){
      const z=lo+(i+.5)*len,front=groundLevel(f,x,z+len/2)
      f.box(x,(front+back)/2-.079,z,w+.003,.221,len+.011,'#746653',0,0,Math.atan2(back-front,len))
      back=front
    }
  }
  for(const {stones,start,end} of graniteCourses()){
    for(const {l,r,lift,tint} of stones){
      const paint=stone(tint)
      for(let i=-12;i<=12;i+=4){
        const a=Math.max(left,i+l),b=Math.min(right,i+r)
        if(b-a<.037)continue
        const x=(a+b)/2,[lo,hi]=limits(x)
        for(let d=0;d<hi;d+=4){
          const low=Math.max(lo,d+start),high=Math.min(hi,d+end)
          if(high-low<.03)continue
          const z=(low+high)/2
          if(pits.some(([u,v])=>Math.abs(u-x)<.523&&Math.abs(v-z)<.523))continue
          f.box(x,groundLevel(f,x,z)+.017+lift,z,b-a-.004,.073,high-low-.004,paint)
        }
      }
    }
  }
}
function bar(f){
  const w=f.w/2-.147,g=f.elevation('taproom',face(f,-f.w/4,.735),{width:w,wall:cream,base:-.238,top:2.694,skin:true})
  g.box(0,.036,-.353,w,.994,.743,brick)
  g.obstacle(0,.5*-.734,w,.734)
  for(const k of sides){
    g.box(k*(w/2-.056),1.447,-.411,.11,2.038,.765,timber)
    const x=k*(w/4+.339)
    g.opening({id:'bar-'+k,kind:'fixed',x,y:1.345,width:3.287,height:1.334,lights:4,rows:1,trim:cream})
    g.opening({id:'fan-'+k,kind:'fixed',x,y:2.254,width:3.287,height:.398,lights:8,rows:1,trim:cream,sill:false})
    for(const y of [.525,2.013,2.451])rail(g,x,y,.022,3.379,cream,water,.069)
  }
  g.door({id:'bar-door',width:1.157,height:2.077,fanlight:'square',fanHeight:.438,sill:.143,kind:'glazed',paint:'#4c2a21'})
  for(const x of [-w/2+.081,-.737,.737,w/2-.081]){
    g.box(x,1.55,.042,.156,2.246,.151,timber)
    for(const y of [.491,2.453])rail(g,x,y,.108,.164,timber,water,.126)
    for(const d of [-.046,.046])g.box(x+d,1.532,.117,.013,1.81,.011,cream)
  }
  const pent=face(f,-f.w/4,0)
  pent.box(0,2.838,.579,w+.306,.101,1.458,tile,0,0,.366)
  rail(pent,0,2.471,1.184,w+.341,timber,water)
  pent.box(0,2.657,1.231,w-.083,.328,.089,timber)
  pent.sign('BLACK HORSE INN',0,2.664,1.282,4.816,.293,'#39322a','#d6ba86')
  for(const k of sides){
    const x=k*(w/2-.056)
    pent.beam(x,2.184,.723,x,2.493,1.132,.084,timber)
  }
}
function cottage(){
  const {front:f}=streetRange({id:'plain/black-horse-cottage',from:[1359.58,527.59],to:[1354.91,528.41],
    depth:5.539,eaves:3.336,wall:render,roof:{kind:'pitched',cover:slate,rise:2.451},period:1900,source,inferred})
  const g=crossGable(f,'attic',{x:0,z:-.448,width:1.52,base:3.729,eaves:4.745,
    depth:1.932,rise:.728,wall:render,cover:slate,coping:timber})
  g.opening({id:'light',kind:'casement',x:0,y:4.237,width:1.079,height:.879,lights:2,rows:3,trim:timber})
  for(const k of sides)g.box(k*.711,4.204,-.602,.089,1.071,1.194,slate)
  f.bay({id:'splay',x:-.491,width:2.654,frontWidth:1.532,projection:.694,
    lights:1,columns:3,returnColumns:2,rows:4,base:-.221,y:1.502,height:1.627,
    top:2.462,surround:timber,plinth:brick,trim:cream})
  f.obstacle(-.491,.333,2.281,.654)
  f.door({id:'cottage',x:1.512,sill:gradedSill(f,1.512,1.012),width:1.012,height:2.143,paint:'#343428'})
  gutter(f,{path:[[-2.335,3.278,.123],[2.335,3.278,.123]]})
}

// A two-sided painted board, hung on straps. The subject follows the
// inn name, the particular silhouette and timberwork are conjectural.
function signboard(){
  const f=run(1371.78,518.78,1371.28,518.71),pi=Math.PI
  const gold=material('paint','#c29952'),ground=material('paint','#ccb17c')
  const bead=water.map(([x,y])=>[.31*x,.37*y])
  f.box(0,1.871,0,.17,4.981,.18,timber)
  f.box(.77,4.229,0,1.809,.134,.166,timber)
  f.beam(0,3.592,0,.762,4.247,0,.109,timber)
  f.box(.871,3.433,0,1.153,1.314,.126,timber)
  for(const k of sides){
    const side=placed(f,.871,k*.063,k<0?pi:0,3.433)
    for(const n of sides){
      side.box(.384*n,.705,.026,.038,.351,.016,iron)
      for(const y of [.573,.799])side.cyl(.384*n,y,.039,.012,.014,.015,gold,6,0,pi/2)
      side.box(n*.538,0,.021,.079,1.316,.064,timber)
      side.box(n*.495,0,.037,.009,1.184,.009,gold)
      rail(side,0,n*.62-.024,.025,1.153,timber,bead,.034)
    }
    side.box(0,.096,.01,.979,.873,.022,ground)
    const cut=stoneTrace(mouldings(side,185))
    const paint=(z,p)=>cut.plane('#252422',z,p)
    // Far legs first. Leave a strip of ground between foreleg and knee.
    paint(.024,[[-.146,.044],[-.229,.045],[-.193,-.093],[-.299,-.222],[-.295,-.259],
      [-.224,-.259],[-.249,-.222],[-.125,-.089]])
    paint(.024,[[.106,.026],[.162,.016],[.253,-.085],[.201,-.207],[.257,-.208],
      [.239,-.169],[.302,-.071],[.216,.064]])
    paint(.028,[[-.426,-.096],[-.447,.029],[-.394,.157],[-.331,.216],[-.257,.233],
      [-.181,.244],[-.036,.202],[.074,.219],[.158,.332],[.238,.397],[.305,.41],
      [.324,.477],[.351,.411],[.387,.396],[.397,.347],[.453,.261],[.428,.216],
      [.382,.219],[.334,.26],[.28,.27],[.256,.191],[.235,.081],[.189,.008],[.183,-.084],
      [.137,-.226],[.169,-.264],[.092,-.264],[.103,-.208],[.119,-.086],[.098,-.003],
      [.001,-.023],[-.088,-.016],[-.169,.002],[-.207,-.027],[-.163,-.112],[-.097,-.221],
      [-.056,-.264],[-.129,-.264],[-.202,-.133],[-.284,-.063],[-.269,.013],[-.323,.098],
      [-.329,.172],[-.368,.118],[-.367,.012],[-.39,-.043],[-.403,.056]])
    side.cyl(.363,.354,.029,.007,.007,.003,gold,10,0,pi/2)
    side.sign('BLACK HORSE',0,-.466,.014,.965,.186,'#39322a','#d6ba86')
  }
  f.obstacle(0,0,.171,.179)
}

export function blackHorseInn(s){
  const from=[1376.68,523.36],to=[1359.58,527.59],eaves=4.946
  const spec={id:'plain/black-horse',from,to,eaves,depth:6.462,period:1900,source,inferred,
    wall:render,roof:{kind:'pitched',rise:2.941,cover:tile},eavesTrim:false}
  const bay=Math.hypot(to[0]-from[0],to[1]-from[1])/4
  const peaks=[0,1,2,3].map(i=>joinedGable({...spec,wall:i<2?tile:render},{
    id:'gable-'+i,x:(i-1.5)*bay,width:bay-.186,rise:2.618,z:.032,coping:timber}))
  const backs=sides.map(k=>joinedGable(spec,{id:'back-'+k,x:k*2.611,width:4.803,rise:2.637,z:.032,coping:timber}))
  spec.roof.crossings=[...peaks.map(g=>g.wing),...backs.map(({wing})=>({...wing,z:-spec.depth-wing.z}))]
  const {front:f,rear}=streetRange(spec)
  for(const [i,peak] of peaks.entries()){
    const x=(i-1.5)*bay,east=i<2
    const g=peak.build(f)
    g.opening({id:'loft',kind:'casement',x:0,y:5.692,width:east?2.246:1.145,height:east?.803:1.158,lights:east?4:2,rows:3,trim:timber})
    const path=[[-(bay-.186)/2,eaves,.153],[0,eaves+2.618,.153],[(bay-.186)/2,eaves,.153]]
    runMoulding(g,{path,plane:'elevation',colour:timber,section:[[-.021,-.044],[-.021,.011],[-.015,.019],[.017,.019],[.023,.011],[.023,-.044]]})
    if(east){
      f.opening({id:'lodge-'+i,kind:'casement',x,y:3.915,width:2.513,height:1.266,lights:4,rows:3,trim:timber})
    }
    rear.opening({id:'yard-'+i,x,y:3.779,width:1.416,height:1.314,kind:'casement',lights:2,rows:3})
  }
  for(const g of backs)g.build(rear)
  for(const k of sides){
    const x=bay+k*.683
    f.opening({kind:'sash',id:'chamber-'+k,x,y:3.819,width:1.237,height:1.504,lights:3,rows:4,trim:timber})
    f.opening({kind:'sash',id:'parlour-'+k,x,y:1.682,width:1.237,height:1.318,lights:3,rows:4,trim:timber})
  }
  f.door({id:'west-door',x:7.417,sill:gradedSill(f,7.417,1.139),width:1.139,height:2.146,paint:'#603229'})
  rail(f,bay,2.852,.046,bay*2,cream,water)
  for(const x of [-6.63,5.721])stack(f,x,7.163,-3.14,3,brick)
  downpipe(f,{head:false,path:[[.084,4.954,.097],[.084,3.121,.097],[.084,2.809,.224],[.084,.326,.224],[.084,.144,.366]]})
  bar(f)
  cottage()
  court(s)
  signboard()
}
