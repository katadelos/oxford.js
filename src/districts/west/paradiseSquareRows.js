import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,groundLevel,gradedSill,stack,slate,oak,stone,iron,cream,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {throughHouse,light,entry,rain,divide,paving} from './churchSouthFabric.js'

// The square was set out in 1838–40 (Hassall et al., Oxoniensia 49,
// pp.273–4). Retain the early three-storey runs and shallow upper lights
// visible in Taunt. The clearance photographs supply surviving masonry,
// not the boarded windows, aerials, car parks or post-war replacement stock.
const source='Hassall fig.62, OS 25-inch 1898 XXXIX.3 and northern inset. '
const west='POX0106847, 0012322, 0036901, 0065585, 0012278. Chapel Place POX0108291 (1911).'
const east='Taunt POX0105891, POX0105880 (1908), POX0065581, POX0065583–4, POX0106850.'
const south='POX0106858, 0106820, 0139628 and 0202640 (backs).'
const stream='Taunt POX0105869 (1907), workshops and yards. Individual backs uncertain.'
const brick=material('brick','#944e38'),plum=material('brick','#784338')
const lime=material('render','#c6b697'),wash=material('render','#dacdb2'),stonework=material('rubble','#aa9c7e')
const shade='#635043',sand='#c5ad83',tile='#7e4935'
const paints=['#334036','#513525','#373c44','#5a2e22']
function plot(id,reference){
  return {id:'paradise-square/'+id,period:1907,source:source+reference,
    inferred:'Sash sizes, door handing, exact levels, finishes, ancillary openings and roof pitches'}
}

// A light header every three half-bricks on alternate courses, shifted
// by half the repeat. Stop at every cut and rake on the Chapel Place
// corner. Only the contrasting faces need geometry over the brick bond.
function diaper(f,eaves,rise=0){
  const headers=[]
  for(let j=0;j*.146<eaves+rise-.12;j++){
    const y=.073+j*.146,span=(1-Math.max(0,y+.04-eaves)/(rise||1))*f.w/2
    const stops=[...f.courseStops(y-.039,y+.039)].filter(o=>Math.abs(y-o.y)<o.height/2+.044)
    for(let x=-f.w/2+.07+.171*(j%2);x<span-.06;x+=.342){
      if(x<.06-span||stops.some(o=>Math.abs(x-o.x)<o.width/2+.057))continue
      headers.push({x,y})
    }
  }
  repeatRelief(f,headers,g=>mouldings(g,90)(new Color('#d4b891'),
    [-.052,-.032,.004],[.052,-.032,.004],[.052,.032,.004],[-.052,.032,.004]))
}

// The gauged heads by the school alternate dark and pale voussoirs
// (POX0012322). Further up, dark rubbed brick alone.
function head(f,x,y,w,striped){
  const q=mouldings(f),clay=new Color('#713825'),buff=new Color('#dbc49a')
  const n=striped?7:11
  const p=(u,v)=>[x+u*(w/2+.034+.107*v),y+v*.264,.019]
  for(let j=0;j<n;j++){
    const l=(j+.034)*2/n-1,r=(j+.966)*2/n-1
    q(striped&&j%2===0?buff:clay,p(l,0),p(r,0),p(r,1),p(l,1))
  }
}

export function railing(a,b,h=1.03,base=.156){
  const f=run(...a,...b),n=Math.ceil(f.w/.162)
  f.block(0,0,f.w,.139,false)
  const y=groundLevel(f,0,0)
  f.box(0,y+base-.282,0,f.w,.564,.202,stonework)
  // Thin rails must read together on touch. Fold each bar around
  // its centreline so it still has a silhouette along the pavement.
  const draw=mouldings(f,185),paint=new Color(iron),posts=retain(f,'rail-heads')
  for(const r of [.12,h-.14]){
    const u=f.w/2,v=y+base+r
    draw(paint,[-u,v-.023,.024],[u,v-.023,.024],[u,v+.023,.024],[-u,v+.023,.024])
    draw(paint,[-u,v+.023,-.024],[u,v+.023,-.024],[u,v+.023,.024],[-u,v+.023,.024])
  }
  for(let j=0;j<=n;j++){
    const x=f.w*(j/n-.5),w=j===0||j===n?.036:.016,foot=y+base,top=foot+h
    for(const k of sides)draw(paint,[x-w,foot,-k*w],[x-w,top,-k*w],[x+w,top,k*w],[x+w,foot,k*w])
    if(w>.03)posts.cyl(x,top+.052,0,.009,.084,.136,iron,4)
  }
}

function service(id,a,b,d,h,wall=brick,ref=west){
  const {front,rear}=streetRange({...plot(id,ref),from:a,to:b,depth:d,eaves:h,
    wall,roof:{rise:d*.337,cover:wall===stonework?tile:slate}})
  const w=front.w
  entry(front,'boards',w>2.3?w/2-.752:0,oak,w>4.4?1.26:.831,'boarded',0,1.939)
  if(w>2.3)light(front,'yard-light',-w*.275,1.55,Math.min(1.19,w*.275),.964,'fixed',2,2)
  if(w>5.5)light(front,'bench',0,1.61,1.029,.981,'fixed',3,2)
  if(h>3.1)light(rear,'high',0,2.224,1.136,.882,'fixed',3,2)
  rain(front,h,-w/2+.14)
}

function returnWing(id,back,x,hand,d,ref){
  const p=face(back,x+hand*.93,d/2,hand*pi/2)
  p.w=d
  const {front,ends}=streetRange({...plot(id,ref),depth:1.86,eaves:2.51,wall:brick,
    gableEnds:[-hand],roof:{rise:.781,cover:slate}},p)
  entry(ends[-hand],'yard',0,'#534634',.816,'boarded',0,1.96)
  light(front,'workbench',0,1.471,Math.min(.92,d*.48),.971,'fixed',2,2)
}

// POX0065583: the south end slopes back to a short ridge, unlike
// the adjacent brick house. The party gable at the other end is blind.
function cornerRoof(p,{width,depth,eaves,rise}){
  roofPlanes(p,{wings:[{width:width+.19,depth:depth+.246,y:eaves+.023,z:-depth/2,rise,hip:[0,2.819]}],
    thickness:.117,colour:slate})
  p.gable(-width/2+.096,eaves,-depth/2,.192,rise,depth,brick)
  p.box(width/2,(eaves-1.21)/2,-depth/2,.083,eaves+1.21,depth,brick)
}

// The party lines read from the 6 px/m plate give unequal
// tenements. Measure from the same line for the sash, yard door and
// return. A scullery occupies the stair side of a yard, never the back
// room's light. Rear faces have their own, reversed, stations.
function terrace(id,from,to,widths,d,h,wall,ref,opt={}){
  const p=run(...from,...to),rise=opt.rise??d*.294
  const spec={...plot(id,ref),from,to,depth:d,eaves:h,wall,roof:{rise,cover:slate},gableEnds:opt.ends??[]}
  const {model,front,rear,ends}=opt.passage?throughHouse(p,spec,0,1.38,2.257):
    streetRange(spec,p,opt.hip?cornerRoof:undefined)
  const scale=p.w/widths.reduce((a,b)=>a+b,0),tall=h>7
  const points=[],stacks=[]
  let start=-p.w/2
  for(const [i,v] of widths.entries()){
    const w=v*scale,c=start+w/2,hand=opt.hands?.[i]??(i%2?1:-1)
    const u=c+hand*(w/2-.811),l=c-hand*w*.177
    const room='house-'+(i+1),paint=paints[i%paints.length],striped=opt.striped?.includes(i)
    const cellar=opt.cellars?.includes(i),bay=opt.bay===i,wide=opt.hip&&i===1
    points.push(rear.survey(-start,0))
    model.part(room,{kind:'house',x:c,width:w,height:h,y:h/2,window:l,door:u})
    const sill=gradedSill(front,u,1.06,cellar?.364:.218)
    front.door({id:room+'-door',x:u,width:.922,sill,height:1.96,fanHeight:.261,fanlight:'square',paint})
    front.box(u,sill-.186,.172,1.082,.36,.437,stone)
    if(cellar)front.box(u,sill-.36,.477,1.07,.35,.197,stone)
    const top=sill+2.221
    if(wall.role==='brick')head(front,u,top+.012,.966,striped)
    const lightHead=(name,y,a,b,lights=3,rows=4)=>{
      light(front,room+'-'+name,l,y,a,b,'sash',lights,rows)
      if(wall.role==='brick')head(front,l,y+b/2+.02,a,striped)
    }
    if(bay){
      front.aperture({x:l,width:2.194,base:-.182,top:5.85,part:'bay'})
      front.bay({id:'bay',x:l,width:2.194,frontWidth:1.126,projection:.877,base:-.182,top:5.85,
        lights:1,columns:2,returnColumns:1,returnAperture:.544,surround:plum,
        courses:[.47,2.78,5.644],tiers:[{y:1.6,height:1.69},{y:4.348,height:1.69}]})
      front.obstacle(l,.421,2.16,.86)
    }else{
      lightHead('parlour',top-.71,wide?1.483:1.09,1.42,wide?4:3)
      lightHead('chamber',tall?4.16:3.885,wide?1.453:1.037,1.438,wide?4:3)
    }
    if(tall)lightHead('attic',h-.943,wide?1.445:1.044,(h>7.95||wide) ? .967 : 1.09,wide?4:3,2)
    if(cellar){
      light(front,room+'-cellar',l,sill-.116,.819,.226,'fixed',4,1)
      front.box(l,sill+.079,.026,.997,.144,.144,stone)
    }
    const scullery=opt.tails?.[i]??0
    if(scullery){
      const x=-c-hand*(w/2-.952)
      returnWing(id+'/return-'+(i+1),rear,x,hand,scullery,ref)
      paving(...rear.survey(x,scullery+.46),...rear.survey(-l,scullery+.46),.865)
      paving(...rear.survey(-l,.05),...rear.survey(-l,scullery+1.44),1.39)
    }else entry(rear,room+'-yard',-u,paint,.851,'boarded',0,1.96)
    light(rear,room+'-kitchen',-l,1.489,1.026,1.225,'casement',2,3)
    light(rear,room+'-bed',-l,4.038,1.067,1.398)
    if(tall)light(rear,room+'-loft',-l,h-.938,.998,.912,'sash',2,2)
    if(opt.setback){
      const r=opt.setback
      for(const [a,b] of [[start,u-.587],[u+.587,start+w]])if(b-a>.12)
        railing(front.survey(a,r),front.survey(b,r))
      if(i===0)railing(front.survey(start,.04),front.survey(start,r))
      railing(front.survey(start+w,.04),front.survey(start+w,r))
      if(r>.7)paving(...front.survey(u,.351),...front.survey(u,r),.965)
    }
    if(i%2===0)stacks.push(i===widths.length-1?start+w-.49:start+w)
    start+=w
  }
  points.push(rear.survey(-p.w/2,0))
  if(tall){
    for(const y of [3.035,5.693]){
      const profile=[[0,-.061],[.046,-.061],[.056,.037],[0,.073]]
      front.moulding({y,profile,mitres:[0,opt.chapel?1:0]})
      if(opt.chapel)ends[1].moulding({y,profile,mitres:[1,0]})
    }
  }
  front.course({y:.209,height:.398,depth:.079,material:wall.role==='render'?shade:'#684735'})
  if(opt.chapel){
    const g=ends[1]
    light(g,'landing',.278,1.627,.875,.324,'fixed',2,1)
    g.sign('CHAPEL PLACE',-d/2+.954,3.273,.046,1.711,.233,'#33302e',cream)
    diaper(g,h,rise)
  }
  if(opt.checks)diaper(front,h)
  for(const x of stacks)stack(face(p,x,-d/2,pi/2),0,h+rise-.19,0,4,brick)
  rain(front,h,-p.w/2+.139)
  rain(rear,h,p.w/2-.139)
  return {front,rear,ends,points}
}


function walls(points,ends,h=1.57){
  for(const [j,back] of ends.entries())if(back)divide([points[j],back],h)
}

function westernRows(){
  // The change of scale is at the bottom of the west side, facing the
  // end of the south road (POX0106858). Above it a pair of cellar grates
  // and striped heads in the taller row (POX0036901). The narrow blocked
  // light between the grates and the front door is below the stone cill.
  // Continue down the narrow way beside the set-back plots. The hatch
  // runs past the turn in the road to the last three party divisions.
  // POX0106858 looks straight at the low white house beside the change
  // of height. Door positions beyond the turn are uncertain.
  const foot=terrace('west/foot',[-37.04,582.65],[-34.58,569.34],[4.08,4.58,4.854],
    6.914,5.41,wash,west,{hands:[-1,1,1],ends:[-1]})
  light(foot.ends[-1],'stair',-.64,3.639,.78,1.142,'casement',2,2)
  paving(-36.24,582.44,-33.52,567.98,1.351)
  paving(-33.52,567.98,-30.86,565.67,1.351)
  walls(foot.points,[null,[-47.88,575.07],[-51.23,571.23],null],1.46)
  divide([foot.points[0],[-47.88,575.07],[-51.23,571.23],[-53.58,569.15]],1.46)
  const low=terrace('west/corner',[-34.58,569.34],[-33.11,560.34],[5.03,4.08],
    7.98,5.643,brick,west,{hands:[-1,1],tails:[0,3.18],rise:1.792})
  const school=terrace('west/playground',[-33.11,560.34],[-31.44,549.57],[3.84,3.52,3.56],
    7.98,7.644,brick,west,{striped:[0,1],hands:[1,-1,1],tails:[2.94,1.54,3.21]})
  const middle=terrace('west/school',[-31.44,549.57],[-28.08,533.24],[4.24,4.07,4.12,4.19],
    8.41,7.49,brick,west,{cellars:[0,1],tails:[0,2.83,4.54,0]})
  const chapel=terrace('west/chapel',[-28.08,533.24],[-23.31,508.46],[4.96,4.93,5.04,5.39,4.92],
    7.68,7.73,plum,west,{hands:[-1,1,1,-1,1],tails:[3.4,2.7,5.04,0,4.51],ends:[1],chapel:true,checks:true})
  const top=terrace('west/north',[-21.16,502.49],[-20.09,490.38],[4.06,3.97,4.13],
    6.53,7.81,brick,west,{hands:[1,-1,1],ends:[-1],tails:[0,1.26,0]})
  light(top.ends[-1],'landing',.61,4.17,.829,1.174,'casement',2,3)
  walls(low.points,[[-53.58,569.15],[-55.11,564.95],[-56.27,560.34]])
  walls(school.points,[null,[-58.32,554.97],[-58.77,549.91],[-59.61,544.59]])
  walls(middle.points,[null,[-60.27,539.36],[-49.37,537.88],[-49.02,534.11],[-54.91,528.54]])
  walls(chapel.points,[null,[-47,523.75],[-48,516.3],[-45.49,512.7],[-44.29,508.05],[-44,505.1]])
  divide([[-53.58,569.15],[-56.27,560.34],[-60.27,539.36]],1.58)
  divide([[-44,505.1],[-48,516.3],[-49.6,525.73],[-54.91,528.54]],1.54)
  const yard=terrace('chapel-place',[-41.37,499.18],[-29.67,501.12],[5.76,5.94],
    4.35,5.206,lime,west,{hands:[1,-1],rise:1.66,ends:[-1]})
  light(yard.ends[-1],'landing',.498,3.58,.82,1.15,'casement',2,2)
  divide([[-29.67,501.12],top.points[0]],1.87)
  service('chapel-place/end',[-45.37,513.7],[-44.39,508.06],2.97,2.534)
  // Half of the dog-leg on this side is the walled garden. The lane
  // up to the houses is the public way, kept clear of its boundary.
  paving(-42.56,502.26,-23.74,505.29,2.14,'#9d8873')
  const river=terrace('stream/houses',[-54.93,529.06],[-54.91,509.08],[5.12,4.61,4.9,5.31],
    8.88,5.07,brick,stream,{ends:sides,rise:2.14,hands:[-1,1,1,-1]})
  for(const k of sides)light(river.ends[k],'store',.786,3.779,.638,.97,'casement',2,2)
  service('stream/store',[-48.81,533.79],[-59.53,535.41],4.66,3.46,stonework,stream)
  service('stream/wash',[-47.65,520.33],[-52.42,519.12],2.22,2.53,brick,stream)
  service('stream/shed',[-57.08,550.14],[-52.66,550.74],2.264,2.42,plum,stream)
  service('stream/outbuilding',[-50.28,563.24],[-46.05,562.76],2.193,2.3,brick,stream)
  paving(-52.79,506.7,-52.93,526.99,1.81)
}

// POX0065581 gives the double stay fixed around the naked brick corner
// and the ventilator on the lantern. Carry the undated fitting back
// provisionally. The bracket projects diagonally towards the street.
function lantern(f){
  const x=f.w/2,u=x+.359,z=.837
  const g=retain(f,'corner-lantern')
  f.part('lamp',{kind:'lantern',x:u,y:3.444,z,width:.486,height:1.096})
  g.box(x-.032,2.994,.024,.085,.417,.072,iron)
  g.box(x+.045,3.079,-.214,.062,.165,.538,iron)
  g.beam(x+.052,3.106,-.436,u,3.169,z,.037,iron)
  g.beam(x-.027,3.111,.042,u,3.169,z,.039,iron)
  g.beam(x-.027,2.795,.042,x+.15,2.841,.424,.031,iron)
  g.beam(x+.15,2.841,.424,u,3.169,z,.031,iron)
  g.cyl(u,3.216,z,.079,.037,.111,iron,8)
  g.cyl(u,3.269,z,.159,.128,.05,iron,4,0,0,pi/4)
  f.cyl(u,3.523,z,.237,.145,.46,{gas:'#f8deaa'},4,0,0,pi/4)
  for(const a of sides)for(const b of sides)
    g.beam(u+a*.103,3.287,z+b*.103,u+a*.168,3.753,z+b*.168,.024,iron)
  g.cyl(u,3.809,z,.065,.268,.128,iron,4,0,0,pi/4)
  g.cyl(u,3.895,z,.073,.049,.066,iron,8)
  g.cyl(u,3.963,z,.02,.093,.077,iron,8)
}

function easternRows(){
  // Taunt's long rendered wall with one sash to each storey. In
  // POX0065584 the red-brick canted bay is the third house back from
  // the south corner. POX0065583 preserves the different sash widths
  // and the pronounced drop in the last pair's roof.
  const north=terrace('east/north',[46.26,509.34],[42.17,531.28],[4.34,4.56,4.38,4.37,4.64],
    7.02,8.01,lime,east,{ends:[-1],setback:1.384,tails:[3.9,2.33,2.59,0,1.831]})
  const body=terrace('east/orchard',[42.17,531.28],[38.18,550.43],[4.7,4.82,5.06,4.89],
    7.32,8.156,wash,east,{setback:1.324,tails:[3.4,2.93,1.58,2.25],hands:[-1,1,-1,-1]})
  const garden=terrace('east/garden',[38.18,550.43],[36.51,559.94],[4.65,5.004],
    8.969,8.156,lime,east,{setback:1.192,tails:[0,1.81]})
  const bay=terrace('east/bay',[36.51,559.94],[35.671,564.91],[5.04],
    9.16,8.413,brick,east,{setback:1.021,bay:0,hands:[-1]})
  const end=terrace('east/end',[35.671,564.91],[34.11,574.16],[4.1,5.28],
    7.621,7.601,lime,east,{hip:true,hands:[-1,1],tails:[1.74,2.5],rise:1.8,setback:.536})
  light(north.ends[-1],'stair',1.11,3.15,.81,1.258,'casement',2,3)
  lantern(end.front)
  // Join the partitions owned by Church Street. Keep the smithy clear
  // on its Penson's Gardens side, and stop before the rear terrace.
  walls(north.points,[null,[57.85,513.33],[56.73,517.97],[55.41,522.62],[54.39,527.34],[54,532.61]])
  walls(body.points,[null,[55.8,538.47],[55.08,543.08],[50.68,548.42],[50.25,552.79]])
  walls(garden.points,[null,[49.58,557.86],[49.04,562.31]])
  walls(bay.points,[null,[48.43,567.43]])
  walls(end.points,[null,[55.13,574.16],[56.13,578.37]])
  divide([[50.68,548.42],[48.43,567.43],[55.13,574.16]],1.61)
}

function southernRows(){
  // The eastern houses stand behind tiny fenced plots. West of them the
  // sills are against the paving. The long cut at e=-1 on the OS runs
  // between the back plots and under the houses towards Trill Mill.
  const wings=terrace('south/east',[59.42,586.61],[29.21,580.49],
    [4.08,3.6,3.68,3.66,3.79,3.81,4.22,3.99],6.63,7.74,brick,south,
    {ends:[-1],tails:[0,0,0,0,1.68,0,0,0],setback:1.573})
  const middle=terrace('south/school',[29.21,580.49],[3.53,576.414],
    [4.61,4.31,4.18,4.31,4.56,4.28],7.17,7.91,plum,south,{tails:[3.43,2.49,0,1.87,4.59,2.43],checks:true})
  // The 2.28 m soffit bears across two 4 m cheeks down to foundation.
  const lane=terrace('south/passage',[3.53,576.414],[-5.73,574.558],[4.72,4.72],
    7.17,7.91,brick,south,{hands:[-1,1],passage:true})
  const end=terrace('south/west',[-5.73,574.558],[-20.55,571.443],[3.74,3.63,3.97,3.81],
    7.34,7.717,lime,south,{ends:[1],tails:[1.98,4.37,0,4.81]})
  const back=[[57.32,597.37],[53.24,598.4],[49.52,598.82],[46.37,599.62],[42.41,600.18],
    [39.45,600.95],[35.41,601.43],[31.48,601.98],[27.51,602.33]]
  const centre=[back.at(-1),[23.04,602.73],[19.43,602.98],[15.27,603.18],[11.78,603.47],[7.39,603.57],[3.43,603.97]]
  // Extend the footway to the doorsteps outside the street profile.
  // Opposite the school the crossfall leaves a narrow margin of earth.
  for(const f of [lane.front,end.front,middle.front]){
    for(const z of [.39,1.167,1.944])
      paving(...f.survey(-f.w/2,z),...f.survey(f.w/2,z),.761,'#a99a83')
  }
  walls(wings.points,back)
  walls(middle.points,[null,...centre.slice(1)])
  divide([lane.rear.survey(-.69,0),[-6.423,604.36]],1.654)
  divide([lane.rear.survey(.69,0),[-4.863,604.51]],1.654)
  divide([lane.points[2],[-9.65,602.44]],1.615)
  walls(end.points,[null,[-13.46,601.15],[-17.64,599.78],[-20.84,598.07],[-24.01,596.19]])
  divide([[-24.01,596.19],[-17.64,599.78],[-9.65,602.44],[-6.423,604.36]],1.43)
  divide([...back,...centre.slice(1),[-4.863,604.51]],1.43)
  paving(...lane.front.survey(0,0),...lane.rear.survey(0,0),1.38,'#8c806d')
  paving(...lane.rear.survey(0,0),-5.62,605.38,1.36,'#958776')
  // Set-back west group and its three narrow fronts to the square.
  terrace('south/setback',[-24.35,584.3],[-35.44,582.15],[3.87,3.54,3.96],
    5.521,5.349,brick,south,{ends:sides})
  for(const [a,b] of [[-24.35,584.3],[-28.12,583.57],[-31.54,582.91],[-35.44,582.15]])
    divide([[a,b],[a+2.59,b-13.044]],1.538)
  service('south/yard',[12.52,599.11],[8.37,599.46],3.47,2.44,brick,south)
  for(const [i,a,b] of [[1,-15.6,588.28],[2,-9,585.85],[3,32.63,591.63],[4,41.21,593.6],[5,48.9,595.19]])
    service('south/privy-'+i,[a,b],[a+1.78,b+.36],1.66,2.183,brick,south)
}

export function squareRows(){
  westernRows()
  easternRows()
  southernRows()
}
