import {villageHedge} from './duckHedges.js'
import {dryWall as boundary} from './duckWalls.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {site} from '../../core/site.js'
import {run,face,pi,sides,pitch,arch} from '../../architecture/range.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {material,masonry} from '../../architecture/materials.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {stack} from './duckRanges.js'
import {shrub} from './ducklington.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164'
const thatch='#978565',ivory='#e7dcc5',oak='#56402c',iron='#373633',green='#354e41'
const wall=material('rubble',stone)
const schoolSource='Elford POX0007492 (1904), POX0163810 (1902), Simms POX0191343 (undated), NHLE 1284104'
const innSource='OS SP3507, POX0191359/60, NHLE 1052425, Geograph 2768701/10, RSK 2486866 figs 1–2 (2024)'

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

function classroom(f,x,width,lights=4,y=2.26,h=2.08){
  stoneLight(f,'class-'+x,x,y,width,h,lights,1,{rows:5})
  f.box(x,y+.18*h,.056,width+.08,.108,.144,trim)
  f.box(x,y+h/2+.086,.068,width+.29,.132,.187,trim)
}

// There is no horizontal cornice through the tall classroom gable lights.
function hallRange(id,f,depth,eaves,rise){
  const width=f.w,base=-1.42
  const model=building(f,{id:'ducklington/'+id,width,depth,eaves,wall,roof:{rise,cover:slab},
    period:'1913',source:schoolSource,inferred:'Heights and compressed side wing on the OS outline'})
  f.block(0,-depth/2,width,depth)
  f.box(-facingDepth/2,(eaves+base)/2,-depth/2,width-facingDepth,eaves-base,depth-2*facingDepth,wall)
  pitch(f,0,eaves,-depth/2,width,depth,rise,slab,wall,[-1])
  const plane=face(f,width/2,-depth/2,pi/2)
  gableFace(plane,{width:depth,base,eaves,rise,wall})
  for(const k of sides)plane.beam(k*depth/2,eaves+.04,.033,0,eaves+rise+.09,.033,.133,trim)
  const front=model.elevation('front',f,{base,skin:true})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{base,skin:true})
  const end=model.elevation('right-gable',plane,{width:depth,base,top:eaves+rise})
  return {front,end,rear}
}

// POX0163810: the bell hangs in an open slot in the head of the buttress.
function bellcote(f){
  masonry(f,0,1.55,.172,1.04,4.46,.64,honey)
  f.obstacle(0,.25,1.04,.5)
  for(const y of [.51,3.82,4.03])f.box(0,y,.215,1.19,.148,.721,trim)
  const b=face(f,0,.5)
  for(const k of sides){
    b.box(k*.414,4.87,-.32,.23,1.59,.64,stone)
    b.box(k*.414,5.13,-.317,.297,.114,.709,trim)
    b.beam(k*.32,5.17,.02,0,5.69,.02,.104,trim)
    b.beam(k*.68,5.48,.041,0,6.48,.041,.143,trim)
  }
  b.gable(0,5.51,-.32,.64,.91,1.19,stone,pi/2)
  b.box(0,5.34,-.32,.108,.58,.124,iron)
  b.cyl(0,4.94,-.32,.118,.221,.367,'#86683e',12)
  b.cyl(0,4.71,-.32,.215,.268,.116,'#684d30',12)
  b.ball(0,4.61,-.32,.072,.106,.072,iron)
}

function porch(id,f,x,z,depth){
  const p=face(f,x+1.02,z,pi/2)
  p.w=depth
  const {ends}=range(id,p,2.04,2.55,1.53,[-1])
  const end=ends[-1]
  door(end,0,oak,1.09,1.92)
  for(const y of [.41,1.59]){
    end.box(-.184,y,.012,.694,.059,.061,iron)
    end.cyl(-.47,y,.039,.046,.046,.128,iron,8)
  }
  end.ball(.35,.96,.063,.053,.053,.042,iron)
  arch(end,0,2.04,.61,.465,.091,.132,trim)
  for(let i=-4;i<=4;i++){
    const h=.42*Math.sqrt(1-i*i/21)
    end.box(i*.119,2.026+h/2,.023,.115,h,.076,oak)
  }
  for(const k of sides)end.beam(k*1.088,2.53,.081,0,4.17,.081,.139,trim)
}

// Elford's 1904 ground plan gives 38', 27' and 24' inside the three rooms.
// OS SP3507 gives only 14.34m on the lane. Compress the two side rooms
// to that outline, retaining the window sequence. POX0164547/52 show the
// porch beside the tall east window, then two windows and a wider gable.
export function school(){
  const line=run(-15152.66,-1097.1,-15135.08,-1081.5)
  const f=run(...line.point(line.w/2-12.56,0),...line.point(line.w/2,0))
  const hall=hallRange('school',f,5.66,3.58,3.54)
  for(const x of [-4.46,-2.01,2.01,4.46])classroom(hall.front,x,1.89)
  bellcote(f)
  const end=hall.end
  end.opening({id:'east',x:-.52,y:3.32,width:1.68,height:3.72,kind:'tracery',rise:.95,lights:3,rows:7})
  end.box(-.52,3.28,.067,1.76,.12,.144,trim)
  porch('school-side-porch',end,1.78,.75,1.5)
  const wing=(name,start,length,offset,d,h,r)=>{
    const frame=face(f,f.w/2+offset,-start-length/2,pi/2)
    frame.w=length
    return hallRange('school-'+name,frame,d,h,r)
  }
  const babies=wing('babies',5.66,4.32,-.91,4.21,3.41,2.44)
  for(const x of [-1.03,1.03])classroom(babies.front,x,1.54,3)
  const infants=wing('infants',9.98,4.36,0,5.12,3.64,3.34)
  classroom(infants.front,-.58,2.19)
  classroom(infants.end,-.25,2.33,4,2.84,3.03)
  stack(infants.front,.42,6.98,-2.74)
  for(const [name,start,length] of [['cloaks',5.66,4.32],['infant-cloaks',10.86,3.48]]){
    const {rear}=wing(name,start,length,-5.12,1.68,2.43,.82)
    door(rear,-length/2+.93)
    light(rear,length/2-1.06,1.6,.84,.78)
  }
  // POX0164546/50: rendered stacks against the blind back of the hall.
  for(const x of [-4.75,.4]){
    f.box(x,3.13,-5.95,.76,7.95,.64,material('render','#af9f88'))
    f.box(x,7.13,-5.95,.88,.16,.77,trim)
    f.cyl(x,7.49,-5.95,.133,.16,.61,'#995d43',9)
    f.obstacle(x,-5.95,.76,.64)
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
  for(const x of [1.08,4.14]){
    for(const y of [1.42,3.85])light(teacher.rear,q-x,y)
  }
  stoneLight(house.front,'lower',q-4.12,1.42,1.24,1.31,2,0)
  classroom(teacher.front,1.21-q,1.68,3,1.52,1.67)
  const entry=face(house.front,q-1.56,0)
  door(house.front,q-1.56,oak,1.104,2.04)
  for(const k of sides){
    entry.box(k*.631,1.086,.045,.152,2.172,.157,trim)
    entry.beam(k*.638,2.132,.053,0,3.056,.053,.153,trim)
    entry.ball(k*.141,2.386,.031,.136,.134,.054,iron)
  }
  entry.ball(0,2.571,.034,.145,.148,.055,iron)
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
  // SP3507: follow the long back boundary from the Bell close to
  // Church Street. The two divisions run towards the scullery and
  // main room. Elford POX0007490/91 distinguish the playgrounds;
  // wall heights and the breaks for yard access are inferred.
  const west=[-15133,-1114],east=[-15125.5,-1107.5]
  boundary([[-15146,-1112.3],[-15140,-1120],[-15136,-1116],west,
    east,[-15119.12,-1100.42],[-15122.94,-1095.34]],1.34)
  boundary([[-15124.48,-1093.44],f.point(f.w/2,-14.34)],1.05)
  boundary([west,[-15140.94,-1104.02]],1.18)
  boundary([[-15142.42,-1102.48],cottage.point(-cottage.w/2+3.93,-9.3)],1.18)
  boundary([east,[-15133.53,-1098.23]],1.32)
  boundary([[-15134.96,-1096.63],f.point(-3.22,-5.66)],1.32)
  boundary([[-15157.5,-1100.2],[-15156.22,-1099.38]],.94)
  boundary([[-15154.48,-1098.27],cottage.point(-cottage.w/2,0)],.94)
  villageHedge([line.point(-11.11,3.96),line.point(-11.11,7.26),line.point(-9.18,6.63)],1.24,.64)
  villageHedge([line.point(-6.49,5.79),line.point(-4.04,5.01)],1.17,.64)
  for(const [x,z,h] of [[-10.32,3.71,1.44],[-5.34,3.17,1.23],[-.25,2.39,.74],[2.13,2.04,.83],[7.31,1.21,.72],[9.83,.65,.51]]){
    shrub(line,x,z,h,'#ebe3bd')
  }
  greenCottage()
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
    for(let i=-5;i<=5;i++){
      const u=i*.199
      hall.box(x+u,4.971-u*u*.119,.036,.191,.242,.139,'#af9475',0,-.22*u)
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
  // POX0191359–60. The freestanding sign and low thatched cottage
  // mark the right side of the mouth. The school is beyond its garden.
  const hedge=[[-15178.89,-1104.53],[-15178.84,-1105.51],[-15178.28,-1106.75],
    [-15175.98,-1109.23],[-15171.91,-1113.62],[-15169.01,-1116.07]]
  boundary(hedge,.83)
  villageHedge(hedge,2.42,1.36,{plinth:.83})
  boundary([[-15179.01,-1104.64],[-15178.27,-1102.56],[-15173.22,-1098.98]],.78)
  boundary([[-15171.77,-1097.63],[-15168.5,-1094.44],[-15163.69,-1094.4],[-15157.5,-1100.2],[-15146,-1112.3]],.78)
  const sign=site(0,0,-15181.6,-1101.35,.73)
  sign.cyl(0,1.81,0,.078,.106,4.19,oak,10)
  sign.box(.47,3.68,0,1.33,.098,.142,oak)
  sign.obstacle(0,0,.22,.22)
  for(const k of sides)sign.sign('BELL',.57,3.09,k*.056,1,.82,green,trim,k>0?0:pi)
  sign.box(.57,3.09,0,1.04,.88,.105,oak)
  for(const x of [.29,.85])sign.box(x,3.56,0,.026,.21,.026,iron)
  // The inn court and the slim foot passage share the first turn.
  parcel([[-15175.51,-1111.31],[-15179.5,-1114.85],[-15165.59,-1130.04],
    [-15160.11,-1133.78],[-15153.06,-1127.39],[-15167.89,-1116.86]],gravel)
  path([[-15195,-1096],[-15184.8,-1103.2],[-15175.5,-1113.4],[-15165,-1125],
    [-15160,-1128.18],main.point(-2.73,.19)],3.68)
}
