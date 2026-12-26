import {Color} from 'three'
import {villageHedge} from './duckHedges.js'
import {dryWall as boundary} from './duckWalls.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {site} from '../../core/site.js'
import {run,face,pi,sides,pitch,gradedSill} from '../../architecture/range.js'
import {traceryWindow,roundel} from '../../architecture/gothic/tracery.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {material,masonry} from '../../architecture/materials.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {stack} from './duckRanges.js'
import {shrub} from './ducklington.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164'
const thatch='#978565',ivory='#e7dcc5',oak='#56402c',iron='#373633',green='#354e41'
const wall=material('rubble',stone)
const schoolSource='Elford POX0007490–92, POX0164545–50/52 (1904), POX0163810 (1902), Simms POX0191343 (undated), NHLE 1284104'
const innSource='OS SP3507, POX0191359/60, NHLE 1052425, Geograph 2768701/10, RSK 2486866 figs 1–2, Hollington 24:49/02 B (2024)'

function range(id,frame,depth,eaves,rise,gableEnds=[],cover=slab){
  const inn=id.startsWith('bell')
  return streetRange({id:'ducklington/'+id,period:'1913',depth,eaves,wall,
    roof:{rise,cover},gableEnds,source:inn?innSource:schoolSource,
    inferred:inn?'Yard elevations, sign paint and service openings':'Heights, teacher accommodation and cloakroom roofs'},frame)
}

function light(f,x,y,width=1.23,height=1.18,lights=2){
  f.opening({id:'casement-'+x+'-'+y,kind:'casement',x,y,width,height,lights,rows:3})
  f.box(x,y+height/2+.076,.03,width+.33,.142,.125,oak)
}

function door(f,x,paint=oak,width=1.02,height=2.07){
  f.door({id:'entry-'+x,x,width,height,paint,kind:'boarded'})
}

function classroom(f,x,width,lights=4,y=2.26,h=2.08,bars=1,id='class-'+x){
  stoneLight(f,id,x,y,width,h,lights,bars,{rows:bars+1})
  f.box(x,y+h/2+.086,.068,width+.29,.132,.187,trim)
}

// There is no horizontal cornice through the tall classroom gable lights.
function hallRange(id,f,depth,eaves,rise,side=1){
  const width=f.w,base=-1.42
  const model=building(f,{id:'ducklington/'+id,width,depth,eaves,wall,roof:{rise,cover:slab},
    period:'1913',source:schoolSource,inferred:'Heights and lane setbacks. Side wing uses Elford’s measured plan.'})
  f.block(0,-depth/2,width,depth)
  f.box(-side*facingDepth/2,(eaves+base)/2,-depth/2,width-facingDepth,eaves-base,depth-2*facingDepth,wall)
  pitch(f,0,eaves,-depth/2,width,depth,rise,slab,wall,[-side])
  const plane=face(f,side*width/2,-depth/2,side*pi/2)
  gableFace(plane,{width:depth,base,eaves,rise,wall})
  for(const k of sides)plane.beam(k*depth/2,eaves+.04,.033,0,eaves+rise+.09,.033,.133,trim)
  const front=model.elevation('front',f,{base,skin:true})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{base,skin:true})
  const end=model.elevation(side===1?'right-gable':'left-gable',plane,{width:depth,base,top:eaves+rise})
  return {front,end,rear}
}

// POX0163810: the bell hangs in an open slot in the head of the buttress.
function bellcote(f){
  masonry(f,0,1.55,.172,1.04,4.46,.64,honey)
  f.obstacle(0,.25,1.04,.5)
  for(const y of [.51,3.82,4.03])f.box(0,y,.215,1.19,.148,.721,trim)
  const b=face(f,0,.5)
  for(const k of sides){
    b.box(k*.414,4.625,-.32,.23,1.092,.64,stone)
    b.box(k*.414,5.13,-.317,.297,.114,.709,trim)
    b.beam(k*.68,5.48,.041,0,6.48,.041,.143,trim)
  }
  const curve=archPath(0,5.17,.299,.411,true,7)
  const head=[[-.529,5.17],...curve,[.529,5.17],[.529,5.714],[-.529,5.714]]
  const draw=mouldings(b,900),cap=stoneTrace(draw),tint=new Color(stone)
  for(const z of [0,-.64])cap.plane(tint,z,head)
  cap.bevel(tint,head,0,head,-.64)
  section(curve,[[0,-.046],[0,.031],[.052,.077],[.107,.077],[.107,-.01]],
    (...v)=>draw(new Color(trim),...v))
  b.gable(0,5.714,-.32,.64,.706,1.058,stone,pi/2)
  b.box(0,5.34,-.32,.108,.58,.124,iron)
  b.cyl(0,4.94,-.32,.118,.221,.367,'#86683e',12)
  b.cyl(0,4.71,-.32,.215,.268,.116,'#684d30',12)
  b.ball(0,4.61,-.32,.072,.106,.072,iron)
}

function porch(id,f,x,z,depth){
  const p=face(f,x+1.02,z,pi/2)
  p.w=depth
  const {end}=hallRange(id,p,2.04,2.52,1.48,-1)
  const sill=gradedSill(end,0,1.09,.093),spring=sill+1.91
  end.door({id:'entry-0',width:1.09,sill,height:1.91,paint:oak,trim:oak,kind:'boarded'})
  for(const y of [.41,1.59]){
    end.box(-.184,y,.012,.694,.059,.061,iron)
    end.cyl(-.47,y,.039,.046,.046,.128,iron,8)
  }
  end.ball(.35,.96,.063,.053,.053,.042,iron)
  const curve=archPath(0,spring,.545,.409,true),draw=mouldings(end,680)
  end.cut(0,spring+.205,1.09,.41)
  const head=stoneTrace(draw)
  head.plane(new Color(oak),-.015,curve)
  head.plane(new Color(stone),0,[...curve,[.545,spring+.41],[-.545,spring+.41]])
  const dress=new Color('#cbb796')
  section([[-.545,sill],...curve,[.545,sill]],[[0,-.061],[0,.04],[.052,.095],[.15,.095],[.15,-.005]],
    (...v)=>draw(dress,...v))
  for(const k of sides)end.box(k*.814,.24,.043,.426,.689,.199,trim)
}

// POX0007491 is the dimensioned block plan. The earlier sketch
// POX0007490 interchanges the playground labels. Follow the measured
// plan and the two views actually taken inside the yards (4546, 4550).
function schoolYards(f){
  const board=material('wood','#827359'),brick=material('brick','#ad8366')
  const at=(u,v)=>f.point(f.w/2+u,-v)
  function shed(name,u,v,yaw,width,depth,eaves,rise,skin,roof=slab){
    const g=face(f,f.w/2+u,-v,yaw),base=-.66
    const b=building(g,{id:'ducklington/school-'+name,width,depth,eaves,wall:skin,
      roof:{rise,cover:roof},period:1913,source:schoolSource,
      inferred:'Lean-to heights, partitions, door widths and ash shelter finish'})
    g.block(0,-depth/2,width,depth)
    g.box(0,(eaves+base)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,skin)
    const front=b.elevation(name.includes('cloaks')?'rear':'front',g,{base,skin:true})
    b.elevation('back',face(g,0,-depth,pi),{base,skin:true})
    const ends={}
    const draw=mouldings(g,530),tint=new Color(skin.tint)
    for(const k of sides){
      const x=k*width/2
      ends[k]=b.elevation(k<0?'left':'right',face(g,x,-depth/2,k*pi/2),
        {width:depth-2*facingDepth,base,skin:true})
      draw(tint,[x,eaves,0],[x,eaves,-depth],[x,eaves+rise,-depth])
    }
    g.box(0,eaves+rise/2,-depth/2,width+.13,.105,Math.hypot(depth,rise)+.17,roof,0,0,Math.atan2(rise,depth))
    g.box(0,eaves-.074,.059,width+.151,.078,.094,iron)
    return {front,ends}
  }
  const girls=shed('cloaks',-6.44,9.82,-pi/2,8.32,1.56,2.34,.86,brick)
  for(const x of [-.55,.54])door(girls.front,x,oak,.878,1.96)
  light(girls.ends[-1],.04,1.42,.68,1.17,1)
  const infants=shed('infant-cloaks',-6.44,20.02,-pi/2,3.86,1.56,2.34,.86,brick)
  door(infants.front,-.98,oak,.87,1.91)
  light(infants.ends[-1],.01,1.48,.66,.96,1)
  light(infants.ends[1],.01,1.43,.71,.98,1)
  const office=face(f,f.w/2-9.33,-10.77,pi)
  office.w=3.24
  const wc=range('school-offices',office,2.21,2.08,1.135,sides)
  for(const k of sides){
    door(wc.rear,.81*k,oak,.844,1.85)
    for(const x of [.37,.56,.75])wc.ends[k].box(x,1.86,.006,.087,.201,.036,'#5c4e37')
  }
  const ash=shed('ashes',-10.135,14.71,pi,1.61,2.04,1.73,.477,board,'#908d80')
  door(ash.ends[1],0,oak,.82,1.53)
  boundary([at(-9.33,10.77),at(-9.33,12.8),at(-9.33,14.71)],1.67)
  boundary([at(-9.33,13.31),at(-7.92,13.31),at(-7.92,12.27)],1.53)
  const cycles=shed('cycles',-15.87,7.47,pi,4.51,1.65,1.97,.592,board,'#939189')
  for(let i=0;i<7;i++)cycles.front.box(0,.211+i*.261,.014,4.52,.022,.047,oak)
  for(const x of [-2.21,0,2.21])cycles.front.box(x,.916,.051,.097,2.041,.09,oak)
  door(cycles.ends[-1],0,oak,.96,1.78)
  const coal=shed('coal',-18.76,7.47,pi,1.27,1.65,1.97,.592,board,'#939189')
  door(coal.front,0,oak,.887,1.75)
  parcel([at(-19.4,5.82),at(-6.46,5.82),at(-6.46,21.95),at(.59,21.95),
    at(-.68,24.67),at(-19.8,25.4)],gravel)
  path([at(-7.05,9.39),at(-7.06,13.09),at(-7.27,20.43),at(-7.52,23.89),
    at(-4,23.7),at(.98,23.32)],1.01)
}

// Elford's 1904 ground plan gives 38', 27' and 24' inside the three
// rooms. The short lane return on OS SP3507 ends at the babies' room.
// POX0164547/52 confirm a third gable beyond, projecting towards the
// road. Use the block plan for its length and retain the OS street line.
export function school(){
  const line=run(-15152.66,-1097.1,-15135.08,-1081.5)
  const f=run(...line.point(line.w/2-12.56,0),...line.point(line.w/2,0))
  const hall=hallRange('school',f,5.66,3.58,3.54)
  for(const k of sides){
    classroom(hall.front,k*4.46,2.02)
    classroom(hall.front,k*2.01,1.67,3)
    hall.front.cyl(k*3.14,1.73,.134,.046,.046,3.46,iron,8)
    hall.front.cyl(k*3.14,3.34,.134,.099,.055,.216,iron,8)
  }
  hall.front.box(0,3.53,.083,f.w,.099,.149,iron)
  hall.front.course({y:.41,height:.114,depth:.167,material:trim})
  bellcote(f)
  const end=hall.end
  // POX0164547. Three pointed heads follow the arch, with diamond
  // leading extending below the single transom. No central roundel.
  const lightHead=h=>({tiers:[{head:1.53},{rise:h,cusps:3}]})
  traceryWindow(end,{id:'east',x:-.52,sill:1.46,width:1.81,height:3.79,rise:.913,
    jamb:.079,mullion:.083,rail:.092,pitch:.174,glass:'#44525b',stone:'#c5ad8c',trim,
    design:{lights:[lightHead(.482),lightHead(.357),lightHead(.482)]}})
  const draw=mouldings(end,520),stoneEdge=new Color('#b49f82')
  section(archPath(-.52,4.337,.998,1.019,true),[[0,-.01],[0,.067],[.042,.094],[.123,.094],[.123,-.01]],
    (...p)=>draw(stoneEdge,...p))
  for(const k of sides)end.box(-.52+k*1.045,4.31,.066,.16,.122,.219,'#b49f82')
  end.box(-.52,1.415,.048,2.042,.105,.19,trim)
  porch('school-side-porch',end,1.78,.75,1.5)
  const wing=(name,start,length,offset,d,h,r)=>{
    const frame=face(f,f.w/2+offset,-start-length/2,pi/2)
    frame.w=length
    return hallRange('school-'+name,frame,d,h,r)
  }
  const babies=wing('babies',5.66,8.32,-.43,4.45,3.61,2.7)
  for(const k of sides)classroom(babies.front,k*1.75,2.15,4,2.26,2.08,1,'class-'+k*1.03)
  const infants=wing('infants',13.98,7.97,.59,5.47,3.74,3.51)
  classroom(infants.front,-.58,2.14)
  classroom(infants.end,-.25,2.29,4,2.84,3.03,2)
  for(const [side,y,d] of [[babies.front,6.31,2.225],[infants.front,7.25,2.735]]){
    side.box(0,y,-d,.613,.467,.271,stone)
    side.box(0,y+.264,-d,.718,.131,.33,slab)
    for(const k of sides)side.box(k*.168,y+.124,-d,.19,.123,.28,iron)
    side.box(0,3.57,.096,side.w,.09,.138,iron)
  }
  // POX0164547. A narrow iron fence returns between the projecting
  // porch and the infants' range, protecting the two babies' windows.
  const rail=face(babies.front,-.12,1.01)
  const picket=mouldings(rail,340),black=new Color(iron)
  for(let i=0;i<=60;i++){
    const x=8.54*(i/60-.5)
    if(i%15)picket(black,[x-.011,.08,0],[x+.011,.08,0],[x+.011,1.282,0],[x-.011,1.282,0])
    else{
      rail.box(x,.638,0,.061,1.329,.061,iron)
      if(i)rail.beam(x-.67,.09,0,x,1.16,0,.051,iron)
    }
  }
  for(const y of [.246,1.161])rail.box(0,y,0,8.58,.042,.049,iron)
  rail.obstacle(0,0,8.54,.081)
  schoolYards(f)
  // POX0164546/50: two stone stacks at the back of the main hall.
  for(const [x,d] of [[-1.17,6.051],[1.82,6.063]]){
    f.box(x,3.13,-d,.76,7.95,.814,wall)
    f.box(x,7.13,-d,.88,.16,.91,trim)
    f.cyl(x,7.49,-d,.133,.16,.61,'#995d43',9)
    f.cyl(x,7.81,-d,.166,.166,.1,'#814f39',9)
    f.obstacle(x,-d,.76,.804)
  }
  // NHLE 1284104: chamfered surrounds, pointed architrave and a
  // trefoiled light over the plank door of No.25. The left gate sets
  // the door axis. Earlier glazing and the side lights are inferred.
  const cottage=run(-15152.66,-1097.1,...f.point(-f.w/2,0))
  // POX0191343: the left ridge drops a little at the party wall.
  // Narrow paired windows above, a broader transomed light by the porch.
  const q=cottage.w/4
  const left=face(cottage,-q,0),right=face(cottage,q,0)
  left.w=right.w=2*q
  const house=range('schoolhouse',left,5.82,4.81,2.43,[-1])
  const teacher=range('schoolhouse-east',right,5.82,4.92,2.64,[], '#716c61')
  for(const x of [-4.12,-1.56]){
    stoneLight(house.front,'upper-'+x,x+q,3.74,1.04,1.16,2,0)
  }
  // Leave the outer light clear of the projecting porch roof.
  stoneLight(teacher.front,'upper-left',1.08-q,3.85,1.04,1.17,2,0)
  stoneLight(teacher.front,'upper-right',4.74-q,3.85,.92,1.17,2,0)
  light(teacher.rear,q-1.08,3.85)
  door(teacher.rear,q-4.95,oak,.862,1.965)
  stoneLight(house.front,'lower',q-4.12,1.42,1.24,1.31,2,0)
  classroom(teacher.front,1.21-q,1.68,3,1.52,1.67)
  const entry=face(house.front,q-1.56,0)
  door(house.front,q-1.56,oak,1.104,2.04)
  const opening=roundel(0,2.504,.244,3),rim=insetContour(opening,.029)
  const stoneFrame=stoneTrace(mouldings(entry,610)),dressing=new Color(trim)
  entry.cut(0,2.566,1.016,.814)
  stoneFrame.plane(dressing,.065,[[-.57,2.157],[0,3.02],[.57,2.157]],[opening])
  stoneFrame.bevel(dressing,opening,.065,rim,-.025)
  stoneFrame.bevel(stoneEdge,rim,-.025,rim,-.116)
  stoneTrace(glassFaces(entry,720)).plane(new Color('#4e5a56'),-.116,rim)
  for(const k of sides){
    entry.box(k*.631,1.086,.045,.152,2.172,.157,trim)
    entry.beam(k*.638,2.132,.053,0,3.056,.053,.153,trim)
  }
  entry.box(0,2.17,.061,1.389,.127,.175,trim)
  for(const y of [.48,1.68])entry.box(-.174,y,.013,.712,.061,.058,iron)
  entry.ball(.354,.973,.051,.063,.063,.047,iron)
  for(const y of [1.49,3.76])stoneLight(house.ends[-1],'end-'+y,-.89,y,1.12,1.19,2,0)
  // SP3507 shows the step at the back of No.25. OSM way 1354924989
  // gives a 3.9m wide return to 9.3m total depth. Retain the OS datum.
  const back=face(cottage,-cottage.w/2,-7.56,-pi/2)
  back.w=3.48
  const scullery=range('schoolhouse-return',back,3.93,4.32,2.09,[-1])
  for(const y of [1.43,3.36])light(scullery.front,0,y,1.08,1.13)
  door(scullery.ends[-1],-.79,oak,.91,1.93)
  light(scullery.ends[-1],.74,1.42,.91,1.08)
  light(scullery.ends[-1],0,3.37,1.08,1.12)
  // End flue and three closely grouped pots just behind the higher ridge.
  for(const [x,y,n] of [[-2*q+.37,7.24,1],[2.49,7.56,3]]){
    const width=.41*n+.19
    masonry(cottage,x,y-.25,-2.98,width,1.83,.64,honey)
    cottage.box(x,y+.68,-2.98,width+.14,.14,.77,trim)
    for(let i=0;i<n;i++){
      const u=x+.41*(i-(n-1)/2)
      cottage.cyl(u,y+1.03,-2.98,.122,.151,.58,'#986043',10)
      cottage.cyl(u,y+1.31,-2.98,.159,.159,.088,'#754837',10)
    }
  }
  porch('schoolhouse-porch',teacher.front,3.58-q,.97,1.94)
  path([cottage.point(3.58,1.94),cottage.point(3.58,6.94)],1.53)
  path([cottage.point(-1.56,0),cottage.point(-1.56,9.69)],1.243)
  const garden=points=>boundary(points.map(p=>line.point(...p)),.56)
  garden([[-11.72,.18],[-11.72,8.06],[-8.98,7.15]])
  garden([[-6.67,6.43],[-3.87,5.55]])
  garden([[-1.47,4.88],[2.78,3.51],[7.47,1.97],[11.73,.51]])
  // The cross-braced wicket stands open towards the green in 4548.
  const wicket=face(line,-3.87,5.55,-pi/2)
  wicket.box(0,.531,0,.144,1.392,.155,oak)
  for(const h of [.224,.82,1.16])wicket.box(.541,h,0,1.11,.071,.088,oak)
  for(let i=1;i<=7;i++)wicket.box(i*.148,.512,0,.065,.786,.073,oak)
  for(const k of sides)wicket.beam(.032,.99+k*.159,.039,1.049,.99-k*.159,.039,.053,oak)
  wicket.obstacle(.542,0,1.113,.124)
  // SP3507: follow the long back boundary from the Bell close to
  // Church Street. The two divisions run towards the scullery and
  // main room. Elford POX0007490/91 distinguish the playgrounds;
  // wall heights and the breaks for yard access are inferred.
  const west=[-15133,-1114],east=[-15125.5,-1107.5]
  boundary([[-15146,-1112.3],[-15140,-1120],[-15136,-1116],west,
    east,[-15119.12,-1100.42],f.point(f.w/2-.33,-23.95)],1.34)
  boundary([f.point(f.w/2+.33,-22.52),f.point(f.w/2+.59,-21.95)],1.05)
  boundary([west,[-15140.94,-1104.02]],1.18)
  boundary([[-15142.42,-1102.48],cottage.point(-cottage.w/2+3.93,-9.3)],1.18)
  boundary([east,f.point(-2.54,-20.48),f.point(-2.54,-16.43)],1.32)
  boundary([f.point(-3.05,-8.56),f.point(-3.05,-5.66)],1.32)
  boundary([[-15157.5,-1100.2],[-15156.22,-1099.38]],.94)
  boundary([[-15154.48,-1098.27],cottage.point(-cottage.w/2,0)],.94)
  villageHedge([line.point(-11.11,3.96),line.point(-11.11,7.26),line.point(-9.18,6.63)],1.24,.64)
  villageHedge([line.point(-6.49,5.79),line.point(-4.04,5.01)],1.17,.64)
  for(const [x,z,h] of [[-10.32,3.71,1.44],[-5.34,3.17,1.23],[-.25,2.39,.74],[2.13,2.04,.83],[7.31,1.21,.72],[9.83,.65,.51]]){
    shrub(line,x,z,h,'#ebe3bd')
  }
  greenCottage()
}

// The oven on the left return is recorded in NHLE 1052425. Keep it
// under the stack, short of both the gable light and the footpath.
// The canted corners and shallow stone-slate cap are inferred.
function breadOven(gable){
  const oven=face(gable,-.196,0)
  const plan=[[-.902,0],[-.902,.444],[-.519,.837],[.519,.837],[.902,.444],[.902,0]]
  const draw=mouldings(oven,560),bed=new Color(slab)
  for(let j=1;j<plan.length;j++){
    const [x,z]=plan[j-1],[u,v]=plan[j]
    const a=-Math.atan2(v-z,u-x)
    const facet=face(oven,(x+u)/2,(z+v)/2,a)
    const w=Math.hypot(x-u,z-v)
    facet.box(0,.46,-.127,w+.012,1.986,.261,wall)
    facet.box(0,1.497,-.069,w+.091,.123,.207,honey)
    draw(bed,[1.096*x,1.551,1.096*z],[1.096*u,1.551,1.096*v],[.63*u,1.914,0],[.63*x,1.914,0])
  }
  oven.obstacle(0,.297,1.83,.607)
  oven.obstacle(0,.71,1.22,.265)
}

// Simms, Antona 2902 and 3903 (POX0191359/60, undated). The low
// thatched range and its gabled entrance stand to the right of the
// Bell sign. Take the elbow from OS SP3507, checking the surviving
// return against OSM way 1354168226. Omit the later rear additions.
function greenCottage(){
  const row=run(-15174.4,-1109.85,-15163.88,-1100.11)
  function rooms(id,f,depth,eaves,rise,gableEnds){
    const model=streetRange({id:'ducklington/green-'+id,period:'1913',
      source:'OS SP3507, POX0191359, POX0191360',inferred:'Eaves levels, casements and rear openings',
      depth,eaves,wall,roof:{rise,cover:thatch},gableEnds},f)
    for(const k of sides){
      f.box(0,eaves-.057,-depth/2+k*(depth/2+.064),f.w+.23,.262,.387,thatch,0,0,k*.64)
      f.box(0,eaves+rise-.105,-depth/2+k*.156,f.w+.229,.17,.53,'#887657',0,0,k*.871)
    }
    for(const k of gableEnds){
      const end=model.ends[k]
      for(const side of sides)end.beam(side*(depth/2+.146),eaves-.13,.069,0,eaves+rise+.081,.069,.212,thatch)
    }
    return model
  }
  const house=rooms('cottages',row,4.61,3.01,2.78,sides)
  for(const x of [-5.47,-.64])light(house.front,x,1.42,1.52,1.14,3)
  door(house.front,-3.08,oak,.91,1.96)
  for(const x of [-5.45,-1.64,2.34,5.38])light(house.rear,x,1.56,1.09,.96)
  for(const k of sides){
    light(house.ends[k],k*.96,1.41,1.05,1.08)
    light(house.ends[k],0,3.69,.82,.91)
  }
  stack(row,-6.18,5.75,-2.305,true)
  stack(row,.13,5.75,-2.305,true)
  const wing=face(row,row.w/2-3.6,3.185,-pi/2)
  wing.w=6.37
  const end=rooms('return',wing,3.6,2.74,2.24,[1])
  for(const x of [-.52,1.87])light(end.front,x,1.37,1.21,1.04)
  for(const x of [-1.54,1.45])light(end.rear,x,1.39,1.14,1.06)
  light(end.ends[1],0,1.42,1.58,1.06,3)
  light(end.ends[1],0,3.38,.79,.84)
  const porch=face(row,10.22-row.w/2,.78,pi/2)
  porch.w=1.56
  const entry=rooms('porch',porch,1.96,2.26,1.27,[-1]).ends[-1]
  door(entry,0,oak,.92,1.91)
  entry.box(0,2.116,.072,1.31,.158,.186,oak)
  for(const y of [.46,1.62])entry.box(-.137,y,.013,.624,.057,.058,iron)
  path([entry.survey(0,0),entry.survey(0,7.04)],1.09)
}

// NHLE 1052425. The 2024 RSK site and roof plans for Greene King,
// 2486866 figs 1–2, locate both wings on the 5 m OS grid. The lane
// runs NE from Standlake Road along the NW side of the long tiled
// roof. Section 1 is the much lower thatched range across its head.
// EA 1 m DSM/DTM gives ridge heights of approximately 6.1 and 8.25 m.
export function bell(){
  const main=run(-15160.31,-1133.95,-15149.20,-1124.14)
  const {front,rear,ends}=range('bell',main,6.15,3.61,2.55,[-1],thatch)
  for(const k of sides){
    main.box(0,3.51,-3.075+k*3.13,main.w+.43,.39,.54,thatch,0,0,k*.65)
    main.box(0,6.07,-3.075+k*.2,main.w+.27,.212,.83,'#867250',0,0,k*.696)
    ends[-1].beam(k*3.19,3.46,.097,0,6.29,.097,.302,thatch)
  }
  stack(main,-6.82,6.13,-3.07,true)
  for(const x of [-5.91,-2.73,.36])light(front,x,2.899,1.05,.85)
  // The north cottages share the other half of the back wall.
  for(const x of [-5.91,-2.73,-.74])light(rear,x,2.899,1.05,.85)
  for(const x of [-5.81,.36])light(front,x,1.28,1.46,1.18,3)
  for(const x of [-1.48,-5.61])light(rear,x,1.35,1.17,1.09)
  light(ends[-1],1.44,1.42,1.01,1.2)
  breadOven(ends[-1])
  front.door({id:'public-bar',x:-2.73,width:1.08,height:1.94,paint:green,kind:'glazed',
    trim:oak,fanlight:'square',fanHeight:.25})
  door(rear,-3.61)
  const entry=face(main,-2.73,0)
  entry.box(0,2.42,.278,1.86,.127,.72,oak,0,0,.14)
  entry.box(0,2.51,.294,1.96,.067,.83,slab,0,0,.14)
  for(const k of sides){
    entry.beam(k*.654,2.04,.027,k*.654,2.36,.51,.081,oak)
    entry.box(k*.654,2.32,.28,.086,.081,.576,oak)
  }
  for(const x of [-4.19,.98])shrub(main,x,.51,.81,'#c76d53')
  const bench=face(main,-5.83,.67)
  for(const x of [-.993,.993]){
    bench.box(x,.151,0,.132,.626,.437,oak)
    bench.beam(x,.217,-.181,x,1.064,-.318,.112,oak)
  }
  for(const z of [-.147,.072])bench.box(0,.511,z,2.44,.093,.208,oak)
  for(const y of [.769,1.017])bench.box(0,y,-.277,2.47,.199,.082,oak)
  bench.obstacle(0,0,2.47,.48)

  // P L Chadwick, Geograph 2768701 and 2768710, August 2011:
  // a sash by the thatch, two shuttered loft openings, glazed transom,
  // small barred light and the lettered south-west gable. The older
  // appearance of the brickwork, shutters and lettering is conjectural.
  const wing=run(...main.point(2.22,0),-15168.15,-1117.10)
  const d=6.43,h=5.19,r=3.04,brick=material('brick','#b7a588')
  const service=streetRange({id:'ducklington/bell-yard',period:1913,depth:d,eaves:h,wall:brick,
    roof:{rise:r,cover:'#766958'},gableEnds:[1],source:innSource,
    inferred:'Clay tile colour, earlier sign and conversion of upper loft'},wing)
  const hall=service.front
  hall.course({y:.18,height:.51,depth:.14,material:wall})
  hall.box(0,h-.11,.146,wing.w+.21,.12,.16,iron)
  hall.opening({id:'upper-sash',x:-6.15,y:4.014,width:1.08,height:1.37,kind:'sash',lights:3,rows:4})
  hall.door({id:'yard-entrance',x:-.74,width:1.55,height:2.08,paint:oak,kind:'boarded',
    paired:true,fanlight:'square',fanHeight:.39})
  hall.opening({id:'bar-sash',x:2.61,y:1.55,width:1.05,height:1.52,kind:'sash',lights:3,rows:4})
  light(hall,7.02,1.52,1.01,1.43)
  hall.box(2.61,.741,.118,1.22,.116,.31,trim)
  for(const x of [-.74,5.22]){
    hall.opening({id:'loft-'+x,kind:'fixed',x,y:3.831,width:2.07,height:1.9},({depth})=>{
      hall.box(x,3.831,depth,2.07,1.9,.064,iron)
      for(let j=0;j<16;j++)hall.box(x,2.946+.118*j,-.026,2.04,.101,.104,ivory,0,0,.37)
      for(const i of [-1,0,1])hall.box(x+i*1.015,3.831,.034,.081,1.93,.088,ivory)
      for(const k of sides)hall.box(x,3.831+k*.939,.033,2.12,.081,.098,ivory)
    })
  }
  // The yard light and both loft shutters have shallow segmental
  // arches, set to the same rise as the transom (RSK TN1, TN4).
  const trace=stoneTrace(mouldings(hall,470)),wedge=new Color('#98775b')
  for(const [x,y,r] of [[-6.15,4.701,.612],[-.74,4.783,1.083],[5.22,4.783,1.083],[-.74,2.6,.839],[2.61,2.315,.584]]){
    const h=.135*r
    const curve=archPath(x,y,r,h,false,16)
    trace.plane(new Color(ivory),.041,curve)
    for(let i=0;i<16;i++){
      const at=(u,v)=>[x+u*(r+.04*v),y+(1-u*u)*h+.179*v]
      const a=i/8-1,b=(i+.93)/8-1
      const block=[at(a,0),at(a,1),at(b,1),at(b,0)]
      trace.plane(wedge,.066,block)
      trace.bevel(wedge,block,.066,block,-.013)
    }
  }
  for(const x of [-4.25,8.84])wing.cyl(x,2.53,.14,.057,.057,5.18,iron,8)
  for(const x of [-7.1,-3.21,1.48,5.86]){
    light(service.rear,x,3.84,1.06,1.26)
    if(Math.abs(x)>4)light(service.rear,x,1.49,1.06,1.22)
  }
  // The sloping junction leaves a triangular return exposed at the
  // back. Take the masonry and roof into the cross wall at that end.
  const joint=-wing.w/2
  wing.box(joint-.795,2.1,-d+.14,1.63,6.16,.28,brick)
  pitch(wing,joint-.8,h,-d/2,1.61,d,r,'#766958',brick,[-1])
  wing.box(joint-1.502,2.14,-d+.83,.215,6.13,1.66,brick)
  wing.obstacle(joint-.795,-d+.14,1.63,.28)
  const gable=service.ends[1]
  for(const k of sides)gable.beam(k*3.29,5.16,.059,0,8.31,.059,.121,slab)
  gable.sign('THE',0,6.47,.074,1.16,.44,stone,'#58422c')
  gable.sign('BELL INN',0,5.91,.074,2.65,.5,stone,'#58422c')
  // SP3507 has a small, separately hatched range parallel to the
  // thatch, by the boundary with the school. Keep the skew and the
  // sliver of open ground at the tiled roof. The large hip and stair
  // on Hollington's 2024 SE elevation are absent from the OS court.
  const out=face(main,12.63,5.38)
  out.w=7.02
  const wash=range('bell-backhouse',out,4.91,3.09,1.89,[1])
  door(wash.front,-1.97,oak,1.38,2.05)
  light(wash.front,.118,1.534,.947,1.066)
  light(wash.front,2.177,1.534,1.379,1.066,3)
  light(wash.ends[1],.038,3.53,.689,.86,1)
  for(const k of sides)wash.rear.opening({id:'vent-'+k,x:k*1.92,y:2.18,width:.371,height:.471,kind:'fixed',lights:1,rows:2})
  const yard=(x,z)=>main.point(x,z)
  path([yard(-3.61,20.86),yard(.61,20.98),yard(5.23,21.31),yard(7.86,16.06),
    yard(8.74,8.29),yard(10.66,6.02)],1.19)
  boundary([yard(4.22,19.49),yard(4.26,20.36)],1.16)
  boundary([yard(4.31,22.17),yard(4.34,22.89),yard(12.34,22.98),yard(16.98,23.24)],1.16)
  boundary([yard(13.69,5.45),yard(13.82,12.37),yard(17.14,12.49)],1.04)
  // POX0191359–60. The freestanding sign and low thatched cottage
  // mark the right side of the mouth. The school is beyond its garden.
  const hedge=[[-15178.89,-1104.53],[-15178.84,-1105.51],[-15178.28,-1106.75],
    [-15175.98,-1109.23],[-15171.91,-1113.62],yard(-2.5,22.18)]
  boundary(hedge,.83)
  villageHedge(hedge,2.42,1.36,{plinth:.83})
  // Inferred service wicket under the gable. Keep clear of the
  // thatched cottage, whose garden belongs on the far side.
  for(const z of [19.71,22.08]){
    main.box(-2.51,.691,z,.154,1.68,.157,oak)
    main.obstacle(-2.51,z,.154,.157)
  }
  const leaf=face(main,-2.51,22.08)
  for(const y of [.22,.62,1.02])leaf.box(1.07,y,0,2.14,.094,.068,oak)
  for(let i=1;i<=10;i++)leaf.box(i*.21,.659,0,.106,1.11,.066,oak)
  leaf.beam(.012,.197,-.051,2.08,1.03,-.051,.078,oak)
  leaf.obstacle(1.07,0,2.14,.122)
  boundary([[-15179.01,-1104.64],[-15178.27,-1102.56],[-15173.22,-1098.98]],.78)
  boundary([[-15171.77,-1097.63],[-15168.5,-1094.44],[-15163.69,-1094.4],[-15157.5,-1100.2],[-15146,-1112.3]],.78)
  const sign=site(0,0,-15181.6,-1101.35,.73)
  sign.cyl(0,1.81,0,.078,.106,4.19,oak,10)
  sign.box(.47,3.68,0,1.33,.098,.142,oak)
  sign.beam(0,3.196,0,.491,3.688,0,.079,oak)
  sign.obstacle(0,0,.22,.22)
  for(const k of sides)sign.sign('BELL',.57,3.09,k*.056,1,.82,green,trim,k>0?0:pi)
  sign.box(.57,3.09,0,1.04,.88,.105,oak)
  for(const x of [.29,.85])sign.box(x,3.56,0,.026,.21,.026,iron)
  for(const k of sides){
    sign.box(.57+.538*k,3.09,0,.067,1.05,.131,trim)
    sign.box(.57,3.09+.468*k,0,1.141,.061,.134,trim)
  }
  // The inn court and the slim foot passage share the first turn.
  parcel([[-15175.51,-1111.31],[-15179.5,-1114.85],[-15165.59,-1130.04],
    [-15160.11,-1133.78],[-15153.06,-1127.39],[-15167.89,-1116.86]],gravel)
  path([[-15195,-1096],[-15184.8,-1103.2],[-15175.5,-1113.4],[-15165,-1125],
    [-15160,-1128.18],main.point(-2.73,.19)],3.68)
}
