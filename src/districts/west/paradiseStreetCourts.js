import {building} from '../../architecture/building.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {Color,ShapeUtils,Vector2} from 'three'
import {site} from '../../core/site.js'
import {mouldings} from '../../architecture/nearby.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {face,run,groundLevel,stack,iron,slate,oak,stone,pi,sides,brickHead} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {light,entry,rain,divide,paving,green,plum,clay,tile} from './churchSouthFabric.js'

const rubble=material('rubble','#aa9b7c'),lime=material('render','#d1be99')
const source='OS town plan 1878, Oxford Archaeology OX19PS13 fig.2 and §2.2.4–5, Hassall fig.62, OS 25-inch.'
function range(id,from,to,depth,eaves,rise,wall,inferred,cover=slate,evidence=source){
  return streetRange({id:'paradise/'+id,from,to,depth,eaves,wall,period:1907,source:evidence,
    roof:{rise,cover},inferred,gableEnds:sides})
}

function loading(f,id,x,sill,width){
  f.door({id,x,sill,width,height:2.121,kind:'boarded',paired:true,paint:oak,trim:oak})
  f.box(x,sill+2.239,.064,width+.45,.199,.221,'#5f4c35')
  for(const k of sides)for(const y of [.35,1.75])f.box(x+k*width*.357,sill+y,.006,width*.289,.061,.044,iron)
}

function vents(f,stations,levels){
  for(const y of levels)for(const x of stations){
    light(f,'vent-'+x+'-'+y,x,y,1.132,.724,'fixed',3,2,'#57493c')
    f.box(x,y+.47,.047,1.394,.172,.154,stone)
  }
}

// South of Swan Bridge. OX19PS13 fig.2 labels the oblique range
// Malthouse, and shows an open triangle to the north of it, bounded
// by a wall and two small structures. There is no row of dwellings
// along the stream. The OA text §2.2.4 dates the enlarged south
// junction to before 1899. Roof vents and machinery are inferred.
function maltings(s){
  const inferred='Floor heights, malt vents, roof form, carriage doors and service use inferred'
  const grain=range('maltings/germination',[-53.97,458.53],[-34.09,444.54],7.32,6.29,2.83,rubble,inferred)
  vents(grain.front,[-9.96,-6.49,-3.07,3.07,6.49,9.96],[1.72,4.63])
  vents(grain.rear,[-9.91,-6.26,-2.53,1.27,5.13,9.53],[1.74,4.62])
  loading(grain.front,'cart',0,.151,2.14)
  loading(grain.front,'hoist',0,3.187,1.66)
  grain.front.beam(0,5.679,.046,0,5.679,1.03,.138,oak)
  grain.front.beam(0,6.067,0,0,5.679,.921,.091,iron)
  vents(grain.ends[1],[-1.67,1.67],[1.79,4.63])
  light(grain.ends[1],'loft',0,7.153,1.08,1.17,'fixed',3,3,oak)
  rain(grain.rear,6.29,-11.92)
  rain(grain.front,6.29,11.91)
  // The short street return leaves a cart mouth at the bend. The
  // exposed end on the approach is wider than the loading doorway.
  const service=range('maltings/street',[-25.18,450.54],[-34.09,444.54],9.09,5.19,2.74,plum,inferred,tile)
  for(const x of [-3.71,2.08,3.97])light(service.front,'chamber-'+x,x,3.95,1.096,1.351)
  entry(service.front,'door',3.94,green,.895,'panelled',.236)
  loading(service.front,'dray',-.965,.148,2.156)
  for(const x of [-3.71,2.08])light(service.front,'lower-'+x,x,1.47,1.084,1.298)
  for(const y of [1.57,4.12])light(service.ends[-1],'lane-'+y,-1.11,y,1.082,1.192)
  light(service.ends[-1],'loft',0,6.03,.86,.916,'fixed',2,2,oak)
  vents(service.rear,[-3.52,-.51,3.15],[3.97])
  stack(service.front,4.27,7.61,-4.57,3,clay)
  rain(service.front,5.19,-5.11)
  const bank=range('maltings/river',[-58.7,477.83],[-59.37,453.32],5.93,5.398,2.193,rubble,inferred,tile)
  vents(bank.rear,[-10.48,-6.73,-2.98,.77,4.52,8.27],[1.591,4.24])
  for(const x of [-8.82,-1.43,6.34,10.61])light(bank.front,'yard-'+x,x,4.19,.876,.794,'fixed',2,2,oak)
  vents(bank.ends[1],[-1.36,1.36],[1.592,4.162])
  loading(bank.front,'delivery',1.771,.161,1.93)
  rain(bank.rear,5.398,11.73)
  // The two adjoining walls converge. A lean-to closes the splay
  // between them. Derive each jamb from its actual neighbour.
  const from=bank.front.survey(bank.front.w/2-5.74,0)
  const to=grain.front.survey(-grain.front.w/2,-.84)
  const heads=[bank.front.survey(bank.front.w/2,0),grain.front.survey(-grain.front.w/2,-7.32)]
  const link=run(...from,...to),width=link.w
  const model=building(link,{id:'paradise/maltings/bay',period:1907,source,inferred,
    width,depth:5.74,wall:rubble,eaves:4.18,outline:[from,to,heads[1],heads[0]],roof:{rise:.86,cover:slate}})
  const door=model.elevation('front',link,{base:-1.38,skin:true})
  link.box(0,1.4,-.248,width,5.56,.182,rubble)
  link.obstacle(0,-.173,width,.344)
  const [a,b]=link.survey(0,0),c=Math.cos(link.yaw),t=Math.sin(link.yaw)
  const top=heads.map(([x,z])=>[(x-a)*c-(z-b)*t,5.04,(x-a)*t+(z-b)*c])
  link.footprintPolygon([[-width/2,0],[width/2,0],...[...top].reverse().map(([x,,z])=>[x,z])])
  roofPlanes(link,{faces:roofField([[-width/2,4.18,.13],[width/2,4.18,.13],top[1],top[0]]),
    thickness:.099,colour:slate})
  const back=run(...heads[1],...heads[0])
  back.box(0,1.82,-.122,back.w,6.42,.244,rubble)
  back.obstacle(0,-.122,back.w,.244)
  entry(door,'store',0,oak,1.68,'boarded',0,2.29)
  vents(door,[0],[3.394])
  const laundry=range('maltings/laundry',[-50.5,470.25],[-58.88,471.45],5.53,3.245,1.71,clay,inferred,tile)
  entry(laundry.rear,'wash-house',-1.16,green,1.036,'boarded',0,2.14)
  for(const x of [-3.09,1.36,3.19]){
    light(laundry.rear,'wash-'+x,x,1.861,1.427,1.148,'fixed',3,2)
    brickHead(laundry.rear,x,2.463,1.427)
  }
  vents(laundry.ends[-1],[0],[2.028])
  stack(laundry.front,3.26,5.29,-2.74,2,plum)
  rain(laundry.rear,3.245,4.06)
  const annex=range('maltings/drying',[-48.99,466.69],[-58.89,468.11],3.357,2.79,1.15,rubble,inferred)
  vents(annex.front,[-3.213,-.769],[1.591])
  entry(annex.front,'store',3.063,oak,1.37,'boarded',0,2.02)
  const store=range('maltings/coal',[-46.97,434.62],[-50.38,432.46],2.157,2.233,.862,plum,inferred)
  entry(store.rear,'boards',0,oak,1.229,'boarded',0,1.82)
  divide([[-65.32,453.32],[-65.21,425.43],[-63.27,425.94],[-50.32,432.45]],1.963,rubble)
  divide([[-46.97,434.62],[-38.23,438.58]],1.963,rubble)
  divide([[-64.63,477.77],[-65.69,484.85]],1.36,rubble)
  divide([[-25.18,450.54],[-23.43,451.81]],1.77,rubble)
  // The cartway turns round the drying range and passes between
  // the laundry and the inhabited row before reaching the hoist.
  const surface=site(0,0,-42,464),draw=mouldings(surface,380),setts=new Color('#938774')
  const edge=[[-20.94,453.32],[-25.18,450.54],[-30.27,458.08],[-39.14,452.10],
    [-53.97,458.53],to,from,[-58.89,468.11],[-48.99,466.69],[-48.51,470.01],
    [-50.5,470.25],[-49.72,475.74],[-58.12,476.92],[-58.7,477.83],[-64.63,477.77],
    [-65.69,484.85],[-52.38,480.68],[-30.84,464.33],[-22.39,457.09]]
  const points=edge.map(([x,z])=>new Vector2(x+42,z-464))
  // Break long edges to follow the same fall as the house steps.
  function lay(p,q,r){
    const m=p.distanceToSquared(q),n=q.distanceToSquared(r),o=r.distanceToSquared(p)
    if(Math.max(m,n,o)>12){
      const [a,b,c]=m>=n&&m>=o?[p,q,r]:n>o?[q,r,p]:[r,p,q]
      const mid=a.clone().lerp(b,.5)
      lay(a,mid,c)
      lay(mid,b,c)
    }else draw(setts,...[p,q,r].map(({x,y})=>[x,groundLevel(surface,x,y)+.045,y]))
  }
  for(const [i,j,k] of ShapeUtils.triangulateShape(points,[]))lay(points[i],points[j],points[k])
  tree(s,-57.96,441.7,6.73)
  tree(s,-61.26,433.9,6.14)
}

// The NE approach to the maltings. OX19PS13 fig.2, three divisions
// adjoining the long diagonal row. Face the walk, with the service
// entrances on its far side, so both shoulders clear the exposed gable.
function court(){
  const row=range('court',[-28.54,467.36],[-19.8,460.34],4.161,5.31,2.21,lime,
    'Rendered finish, rear doors, sash divisions and eaves',slate)
  for(const [i,x] of [-3.89,-.116,3.824].entries()){
    entry(row.front,'door-'+i,x-.781,oak,.877)
    light(row.front,'parlour-'+i,x+.725,1.453,1.05,1.267)
    light(row.front,'loft-'+i,x+.324,4.06,1.039,1.31)
    entry(row.rear,'service-'+i,.781-x,green,.84,'boarded',0,2.01)
    light(row.rear,'bed-'+i,-x-.37,4.021,1.08,1.219,'casement',2,3)
  }
  rain(row.front,5.31,-5.474)
  stack(row.front,1.865,7.314,-2.094,3,plum)
  stack(row.front,-4.85,7.314,-2.094,2,plum)
  const end=row.ends[1]
  light(end,'landing',0,4.049,1.142,1.351)
  light(end,'parlour',-.267,1.562,1.187,1.391)
  light(end,'loft',0,6.027,.569,.575,'casement',2,2)
  paving(-19.58,461.68,-27.42,467.84,1.164)
}

// POX0106847 and POX0012322, looking north along the west side of
// the square, show the three-storey step beyond Chapel Place. Stop
// the chequered corner and striped lintels at their own plots. Here
// the end wall turns the pavement and the upper sashes are shallow.
function westSide(){
  const source='OS 1:500 in OX19PS13 fig.2, POX0106847 and POX0012322 (1967–70).'
  const row=range('square-turn',[-20.09,490.38],[-17.08,470.62],6.431,7.789,1.966,
    clay,'Door handing, rear wings, finish and party stack positions',slate,source)
  const {front,rear}=row
  const plots=[[-7.458,-1,4.97],[-2.551,1,4.849],[2.371,-1,5.07],[7.46,1,5.1]]
  for(const [i,[x,k,w]] of plots.entries()){
    const u=x+k*(w/2-.927),v=x-k*.822
    const top=entry(front,'door-'+i,u,i<2?green:oak,.956)
    brickHead(front,u,top+.014,.967)
    for(const [y,h] of [[top-.761,1.523],[4.256,1.413],[6.789,1.043]]){
      light(front,'sash-'+i+'-'+y,v,y,1.121,h,'sash',3,y>6?2:4)
      brickHead(front,v,y+h/2+.013,1.12)
    }
    for(const [y,h] of [[1.462,1.212],[4.161,1.249],[6.723,.914]])
      light(rear,'yard-'+i+'-'+y,-v,y,.955,h,'sash',2,y>6?2:3)
    if(i===1||i===2)entry(rear,'service-'+i,-u,oak,.841,'boarded',0,1.97)
    if(i%2===0)stack(face(front,x+w/2,-3.217,pi/2),0,9.443,0,4,plum)
  }
  for(const y of [2.93,5.702])front.course({y,height:.1,depth:.122,material:plum})
  front.course({y:.208,height:.375,depth:.091,material:plum})
  rain(front,7.789,-9.81)
  rain(rear,7.789,9.81)
  const end=row.ends[1]
  light(end,'stair',-1.28,4.084,.897,1.32)
  for(const [id,x,d] of [['south',8.971,5.11],['north',-8.934,1.772]]){
    const wing=range('square-turn/'+id,rear.survey(x-.929,d),rear.survey(x+.929,d),
      d,2.53,.989,plum,'Back door and lean height',slate,source)
    entry(wing.front,'door',0,oak,.845,'boarded',0,1.961)
  }
  divide([rear.survey(5.067,0),[-30.16,482.34]],1.486,clay)
  divide([rear.survey(-.19,0),[-26.48,478.51]],1.576,clay)
  divide([rear.survey(9.84,0),[-33.64,487.49],[-39.62,496.45]],1.691,clay)
  paving(-19.296,490.15,-16.46,470.55,1.253)
}

export function paradiseCourts(s){
  maltings(s)
  court()
  westSide()
}
