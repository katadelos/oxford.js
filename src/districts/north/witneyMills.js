import {Color} from 'three'
import {millStairs} from '../../architecture/millStairs.js'
import {mouldings} from '../../architecture/nearby.js'
import {workroom,workroomLight} from '../../architecture/workroom.js'
import {millStorey,millTop,pendantDrop} from '../../survey/millLayout.js'
import {millRooms,millRace} from '../../survey/witneyMill.js'
import {yardGate} from '../../architecture/yardGate.js'
import {sluiceGate,millWheelPit} from '../../architecture/millGear.js'
import {windrushLevel} from '../../survey/windrush.js'
import {industrialFlue,industrialRange} from '../../architecture/industrial.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {site} from '../../core/site.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {run,wall,stack,trim,brick,slate,pi,sides,gradedSill,groundLevel} from '../../architecture/range.js'
import {parcel,path,gravel,pasture,lawn} from '../../landscape/cover.js'
import {puckLane,capeTerrace} from './puckLane.js'
import {lowerMillStreet} from './millStreet.js'
import {broadleaf} from '../../landscape/trees.js'
import {millStreetCloses} from '../../survey/millMargins.js'
import {millStand,thorn} from './millBanks.js'
import {margin as bankFlora} from './crawleyFlora.js'

// Witney Mills c.1904, before the fire. NLS OS 25-inch SP3510,
// plots 99, 100, 101, 216 and 217. EA 1 m DSM less DTM gives the
// surviving ridge bearings and height of the main mill block.
// Ancillary sheds, flues, yard machinery and glazing are indicative.
const stone='#c2b397',ash='#d3c2a2',tile='#897d6b',lime='#ded4bd'
const iron='#393f3e',wood='#554034',green='#345042',glass='#739092'

const worksSite={period:1904,source:'OS SP3510, plots 99–101. Picture Oxon POX0441178 (1898), general view.',
  inferred:'Glazing divisions, loading bays, ancillary elevations and roof junctions'}
const rubble=material('rubble',stone)
// Taunt's 1898 factory interiors POX0117025, 036, 043 and 049
// show square pendant lights, pale joists, iron columns and deep
// reveals. Department locations, individual thresholds and levels
// are reconstructed. The front of the island mills faces the leat,
// so their entrances open on the tank side.
function mill(name,options={}){
  const {from,to,depth,levels,bays,rise,floor,doors,lamps}=millRooms[name]
  const range=industrialRange({...worksSite,id:'witney-mills/'+name,from,to,depth,levels,bays,rise,floor:millStorey,wall:rubble,
    workroom:{level:floor,doors,lamps,ceiling:3.05,upstairs:levels>1},doors:[],rearDoors:[],...options})
  if(levels>1)millStairs(range.floorFrame,millRooms[name])
  return range
}

// Wool Trail stop 25, p.18 and POX0441178. The steep office gable
// faces the bend. Side door and stack positions remain estimates.
function offices(){
  const spec={...worksSite,source:'OS SP3510 plot 100, Wool Trail stop 25 p.18, Picture Oxon POX0441178 (1898)'}
  const {from,to,depth,rise,bays,floor,doors,lamps}=millRooms.office
  const office={...spec,id:'witney-mills/office',from,to,depth,bays,levels:2,floor:millStorey,eaves:6.46,
    workroom:{level:floor,doors,lamps,ceiling:3.05,upstairs:true,highestLamp:millTop(millRooms.office)-pendantDrop},
    wall:material('render',lime),roof:{rise,cover:tile},gableEnds:[-1]}
  const range=streetRange(office),{front,rear,ends}=range
  millStairs(workroom(range,office),millRooms.office)
  function light(f,x,y,width=1.16,height=1.71){
    const blind=y<6&&(f===front||f===rear||f===ends[-1])
    if(blind){
      y+=y<3?.34:.47
      workroomLight(f,{x,y,width,height,rows:4})
    }
    f.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width,height,lights:3,rows:4,blind})
    f.box(x,y+height/2+.114,.045,width+.36,.22,.18,ash)
  }
  front.door({id:'office',x:2.63,width:1.04,height:2.17,sill:gradedSill(front,2.63,1.04),fanHeight:.36,fanlight:'square',paint:green})
  for(const x of [-3.03,-.25,2.63]){
    light(front,x,4.51,1.09,1.61)
    if(x<1)light(front,x,1.69)
  }
  for(const x of [-3.16,0,3.16]){
    light(rear,x,4.49,1.13,1.68)
    if(x)light(rear,x,1.68)
  }
  const gable=ends[-1]
  for(const k of sides){
    for(const y of [1.67,4.49])light(gable,k*1.57,y)
    gable.beam(k*3.71,6.41,.01,0,10.52,.01,.23,trim)
    gable.box(k*3.5,6.39,.05,.51,.36,.4,trim)
    for(let j=0;j<10;j++)gable.box(k*(j%2?3.46:3.36),.31+j*.58,.026,j%2?.32:.52,.54,.09,ash)
  }
  light(gable,0,7.88,1.14,1.62)
  gable.ball(0,10.63,0,.17,.2,.17,trim)
  stack(front,3.87,9.62,-3.62,2,stone)
  const wing=streetRange({...spec,id:'witney-mills/office-wing',
    from:[-15567.89,-3822.99],to:[-15575.05,-3828.66],depth:5.05,eaves:5.25,
    wall:rubble,roof:{rise:2.19,cover:tile}})
  for(const x of [-1.88,1.88])light(wing.rear,x,3.84,1.12,1.52)
  light(wing.rear,-1.88,1.58,1.49,1.49)
  wing.rear.door({id:'yard',x:1.88,width:1.14,height:2.2,sill:gradedSill(wing.rear,1.88,1.14),paint:green})
  for(const x of [-2.43,.32,2.61])light(wing.front,x,3.84,1.02,1.48)
  wing.front.door({id:'lane',x:-2.43,width:1.11,height:2.2,paint:green})
  light(wing.front,1.38,1.48,2.02,1.57)
}

// Taunt, Picture Oxon POX0117058 (1898), W. Payne & Son collecting
// finished blankets. Four wheeled dray, smaller forewheels, lashed
// bales, first-floor hoist above a ground light. The position within
// the works is uncertain. The lower opening admits loads here.
function loadingYard(){
  mill('south-return',{hoist:13,hoistFloor:1,segmental:true,rearSegmental:false,ends:[1],source:worksSite.source+' POX0117058, Taunt (1898).'})
  // SP3510 plot 100, three unequal divisions opposite the drying
  // range. The return meets the rear corner of the office wing.
  // Allocation to stores and alignment of doors conjectural.
  const stores=mill('stores',{roof:tile,ends:[-1]})
  const partition=stores.front
  for(const u of [-2.12,2.9])partition.box(u,1.79,.114,.38,3.75,.3,ash)
}

// SP3510, the 5 m leat contracts to 3.1 m between the works. The
// inter-war aerials POX0122151/153 leave this strip open. Infer a low
// pitched margin, worn access above it and weeds away from the bearings.
function raceBanks(f){
  const half=f.w/2,face=mouldings(f,380)
  const wet=new Color('#514937'),loam=new Color('#766043'),grit=new Color('#9c8866')
  const stations=[[-13.15,3.18,2.5],[-half,0,1.55],[half,0,1.55],[33.34,1.66,2.5],[48.11,1.31,2.5]]
  // The ordinary bed is sampled every four metres. Bring the foot of
  // each bank under the actual water ribbon and bury its upper edge
  // in the graded slope. Die into the wing walls at the pinch.
  for(const side of sides){
    let last
    const toe=stations.map(([x,z,r])=>f.survey(x,z+side*(r+1.48)))
    for(let j=1;j<stations.length;j++){
      const [a,b,r]=stations[j-1],[A,B,R]=stations[j]
      if(a===-half){last=null;continue}
      const count=Math.ceil((A-a)/.46)
      for(let i=last?1:0;i<=count;i++){
        const t=i/count,x=a+(A-a)*t
        const edge=b+(B-b)*t+side*(r+(R-r)*t)
        const water=windrushLevel(f.survey(x,edge)[1])-f.datum
        const lap=.046*Math.sin(x*2.6+side)+.033*Math.cos(6*x)
        const at=d=>edge+side*d
        const row=[
          [x,water-.23,at(-.43)],[x,water+.055+lap*.43,at(-.1+lap)],
          [x,water+.17+lap,at(.23+lap)],[x,water+.21+lap,at(.69)],
          [x,groundLevel(f,x,at(1.92))-.075,at(1.92)]
        ]
        const reach=Math.min(Math.abs(x)-half,x-stations[0][0],stations.at(-1)[0]-x)
        if(reach<1.35)for(const p of row)
          p[1]+=(groundLevel(f,x,p[2])-.075-p[1])*(1-reach/1.35)
        if(last)for(let k=0;k<4;k++){
          const c=k===0?wet:k===1?loam:grit
          if(side>0)face(c,last[k],last[k+1],row[k+1],row[k])
          else face(c,row[k],row[k+1],last[k+1],last[k])
        }
        last=row
      }
    }
    path(toe,2.46,{colour:'#8c7959',height:0,priority:21},'bottom')
  }
  // Leave access to the axle clear. The high shoulder rounds the
  // approach to the wing wall before straightening along the tail.
  const line=points=>points.map(([x,z])=>f.survey(x,z))
  const walk=line([[-14,9.1],[-9,8.06],[-4,6.72],[4,6.84],[14,7.57],[29,8.55],[43,8.94]])
  path(walk,3.38,{colour:'#8e865c',height:.1,priority:21})
  path(walk,1.54,{colour:'#ab9874',height:0,priority:22})
  for(const patch of [[[-10,6.2],[-6,5.04],[-3.91,4.43]],[[3.2,4.62],[6.63,4.36],[9.87,4.81]],
    [[15,5.34],[22,5.68]],[[8,-3.71],[12,-3.54]]])bankFlora(line(patch),true)
}

// Oxfordshire Blue Plaques, Charles Early. Fulling at Woodford,
// combined spinning and weaving, 1896 boiler chimney. The Mill
// Street wing still has its third floor, lost in 1905. The identity
// of individual sheds within the combined works is less certain.
function works(){
  // NHLE 1213531, SP35450 10370. Six iron casements across four
  // floors under Welsh slate with brick gables and coping stones.
  const main=mill('main',{endFloor:3,gableWall:material('brick',brick),source:worksSite.source+' NHLE 1213531, six bays and four floors.'})
  for(const end of Object.values(main.ends))for(const k of sides)
    end.beam(k*5.26,13.31,.05,0,15.94,.05,.23,ash)
  mill('upper',{ends:[-1]})
  mill('east',{ends:[1]})
  // South range parallel to the leat, and the lower drying range
  // projecting beyond the western end of the block.
  mill('south',{ends:[-1]})
  loadingYard()
  mill('drying',{roof:tile,ends:[]})
  mill('drying-return',{roof:tile,ends:[]})
  const furnace=mill('furnace',{wall:material('brick',brick)}).frame
  const returnMill=mill('leat').frame
  // The five-metre race enters the west side at local z=-16.07,
  // turns at (-1.95,-15.88) and leaves the rear at x=2.02. Stop
  // the inferred footings clear of both mouths. The floor soffit
  // is at 17.41 m, about 1.25 m above the water.
  const edge=furnace.w/2
  furnace.box(edge-.42,-2.51,-12.16,.89,2.29,24.41,stone)
  for(const [a,b] of [[0,13.23],[19,24.33]])
    furnace.box(.42-edge,-2.51,-(a+b)/2,.89,2.29,b-a,stone)
  furnace.box(0,-2.51,-.38,furnace.w,2.29,.84,stone)
  for(const [a,b] of [[-edge,-1.55],[4.95,edge]])
    furnace.box((a+b)/2,-2.51,-23.95,b-a,2.29,.84,stone)
  returnMill.box(0,-1.74,-9.11,returnMill.w,.83,.82,stone)
  // The fire photograph on p.18 shows segmental heads, three
  // gable lights and finials. The exact roof junction is lost.
  const {front:street}=mill('street',{segmental:true,rearSegmental:false,ends:[-1],source:worksSite.source+' Wool Trail p.18, 1905 fire view.'})
  street.course({y:6.54,z:.096,height:.22,depth:.28,material:trim})
  const gable=crossGable(street,'street-gable',{x:-street.w/3,width:street.w/3,eaves:10.1,
    rise:3.32,depth:5.68,wall:rubble,cover:slate,z:.18})
  gable.ball(0,13.7,.045,.18,.26,.18,trim)
  gable.opening({id:'loft',kind:'fixed',x:0,y:11.53,width:1.49,height:1.26,lights:3,rows:3})
  mill('cross',{ends:[1]})
  offices()
  // Picture Oxon POX0442658, 1896 (thumbnail). Low gabled lodge
  // with broad metal lights. Assignment to this small OS return,
  // door position and the gate ironwork are inferred.
  const lodge=streetRange({...worksSite,id:'witney-mills/lodge',
    from:[-15554,-3814],to:[-15553.79,-3817.13],depth:4.92,eaves:3.24,
    roof:{rise:1.47,cover:slate},wall:rubble,gableEnds:[-1],source:'OS SP3510 and POX0442658, 1896'})
  lodge.front.door({id:'keeper',width:.99,height:2.09,kind:'boarded',paint:green})
  for(const x of [-1.13,1.13])lodge.ends[-1].opening({id:'light-'+x,x,y:1.6,
    width:1.79,height:1.76,lights:4,rows:4,kind:'fixed',trim:material('iron',iron)})
  yardGate(run(-15554,-3814,-15542.85,-3811.3),{clear:4,wall:stone,cap:ash})
  // POX0122151 (1923–28) and POX0122153 (1928–32) show the race
  // and mill, but cannot resolve the lost wheel or transmission.
  // Floats, bearings and guard inferred. The axle meets the main
  // range 4.897 m from its west end, between the first two windows.
  const race=run(...millRace.from,...millRace.to)
  millWheelPit(race,millRace)
  raceBanks(race)
  // Wool Trail p.18 gives 110 ft (1895, dated 1896 by Blue
  // Plaques). Use this for the intact shaft. EA's modern 1 m
  // surface resolves only about 21 m here. Taper and bands inferred.
  const chimney=site(0,0,-15558.33,-3821.72,.43)
  chimney.box(0,1.73,0,4.29,5.74,4.29,brick)
  chimney.box(0,4.67,0,4.57,.43,4.57,ash)
  chimney.cyl(0,18.64,0,1.09,1.86,27.72,brick,24)
  for(const h of [5,10.5,16,21.5,23,23.39,28.5,31.76]){
    const r=1.91-(h-4.78)*.0278
    chimney.cyl(0,h,0,r,r,.117,iron,24)
  }
  for(const [h,r] of [[32.45,1.2],[32.79,1.3],[33.15,1.38],[33.36,1.26]])
    chimney.cyl(0,h,0,r,r,.36,brick,24)
  industrialFlue(chimney,33.5675,.98,24,'#2b2724')
  chimney.block(0,0,4.29,4.29)
  // OS tanks on the island above the mill.
  const tank=run(-15584.1,-3902.4,-15551.1,-3890.6)
  tank.box(0,.54,-4.61,tank.w,2.45,9.22,stone)
  tank.box(0,1.81,-4.61,tank.w-.45,.11,8.74,'#547572')
  for(const z of [-9.22,-4.61,0])tank.box(0,1.91,z,tank.w+.22,.45,.42,ash)
  for(const x of [-tank.w/2,2.15,7.23,tank.w/2])tank.box(x,1.91,-4.61,.32,.45,9.34,ash)
  tank.block(0,-4.61,tank.w,9.22)
  parcel([[-15659,-3904],[-15544,-3886],[-15480,-3831],[-15492,-3790],
    [-15614,-3812],[-15661,-3865]],gravel)
  path([[-15592,-3830],[-15615,-3848],[-15638,-3864],[-15665,-3878]],3.21)
}

// Smaller plots around the mill entrance and nursery. SP3510 fixes
// depth and frontage breaks. Use the paired casements of the nearby
// mill row as an analogue. The wider plots take two lights per floor.
function cottages(name,a,b,A,B,houses,depth,eaves,cover=tile,c=stone){
  const f=run(a,b,A,B),width=f.w,rise=depth*.351
  const {front,rear,plots}=pairedTerrace(f,{id:'mill-street/'+name,period:1912,
    source:'OS SP3510, Mill Street and Nursery. WODC Witney and Cogges appraisal fig.18, nearby row.',
    inferred:'House divisions, casements, paint, chimney positions and rear joinery',
    from:[a,b],to:[A,B],depth,width,eaves,base:-1.42,roof:{rise,cover},
    wall:material('rubble',c),houses,doorInset:1.01,windowFraction:.19})
  function light(side,id,x,y,w,h,n){
    side.opening({id,kind:'casement',lights:n,rows:3,x,y,width:w,height:h})
    side.box(x,y+h/2+.093,.033,w+.24,.174,.141,ash)
  }
  for(const {id,index,door,window,x,hand,party,width:span} of plots){
    front.door({id:id+'-entry',x:door,width:.94,height:2.11,paint:index%2?wood:green})
    rear.door({id:id+'-rear',x:-door,width:.83,height:2.03,paint:wood,kind:'boarded'})
    const centres=span>8?[x-hand*span*.32,x+hand*.42]:[window]
    for(const [j,u] of centres.entries()){
      light(front,id+'-ground-'+j,u,1.5,1.51,1.34,3)
      light(front,id+'-upper-'+j,u,eaves-1.08,1.27,1.23,2)
    }
    light(rear,id+'-lower',-window,1.44,1.18,1.21,2)
    light(rear,id+'-loft',-x,eaves-1.16,1.09,1.19,2)
    if(party!==null)stack(f,party,eaves+rise-.48,-depth/2,4,brick)
    else if(index===houses-1&&hand>0)stack(f,width/2-.85,eaves+rise-.48,-depth/2,2,brick)
  }
  front.box(0,eaves-.12,.15,width,.117,.136,iron)
  for(const k of sides)front.cyl(k*(width/2-.17),eaves/2-.1,.14,.053,.053,eaves,iron,7)
}

function millStreet(g){
  // Staggered cottages between the two yard entrances. Retain the
  // small front plots on the north side of the street.
  cottages('orchard-west',-15540.4,-3789.83,-15557.2,-3798.32,2,5.11,5.17)
  cottages('east-gate',-15507.1,-3797.5,-15501.06,-3795.4,1,9.13,5.46)
  cottages('plot-99',-15455.8,-3777.98,-15446.9,-3774.73,1,11.67,5.79,slate,ash)
  cottages('field-house',-15427.2,-3760.3,-15420.81,-3754.49,1,7.22,4.65)
  cottages('nursery-east',-15364.6,-3700.64,-15375.9,-3706.26,2,9.57,5.49,slate)
  // SP3510SE, enclosed pair at the east edge of the nursery. Keep
  // the two entrances open to the road. Wall height is uncertain.
  path([[-15370.25,-3703.45],[-15367.11,-3710.04]],2.38,gravel)
  wall(-15389.1,-3694.51,-15362.08,-3686.65,.89,stone)
  wall(-15362.08,-3686.65,-15354.7,-3701.37,.89,stone)
  lowerMillStreet()
  puckLane(g)
  for(const p of [[-15388,-3740,8],[-15358,-3720,9],[-15354,-3734,7],[-15321,-3712,8]])broadleaf(g,...p)
  // Plot 87. Three deciduous symbols between the footbridges.
  millStand(g,[['alder',-15395,-3801,6.58],['willow',-15381,-3793,7.13],['pollard',-15366,-3782,5.69]])
  for(const line of millStreetCloses)thorn(g,line)
}

// Nurseryman's glass ranges, OS cross-hatching beside Mill Street.
// The sizes of the panes, ventilation lights and bench fittings are
// conjectural. Keep the groups of parallel houses separate.
function glasshouse(a,b,A,B,d){
  const f=run(a,b,A,B),eaves=2.07,rise=d*.32
  const n=Math.round(f.w/1.46)
  f.block(0,0,f.w,d)
  f.box(0,.06,0,f.w,1.24,d,brick)
  for(const k of sides){
    const z=k*d/2
    f.box(0,1.38,z,f.w,1.48,.056,glass)
    f.box(0,eaves,z,f.w,.14,.17,trim)
    f.box(0,eaves+rise/2,z/2,f.w,.079,Math.hypot(z,rise),glass,0,0,k*Math.atan2(2*rise,d))
    f.box(k*f.w/2,1.37,0,.074,1.51,d,glass)
    f.gable(k*f.w/2,eaves,0,.09,rise,d,glass)
    for(let i=0;i<=n;i++){
      const u=f.w*(i/n-.5)
      f.box(u,1.39,z,.071,1.62,.095,trim)
      f.beam(u,eaves+.067,z,u,eaves+rise+.067,0,.084,trim)
    }
    f.box(k*f.w/2,1.1,0,.14,2.31,1.16,green)
  }
  f.box(0,eaves+rise+.11,0,f.w+.23,.17,.23,trim)
}
function nursery(g){
  parcel([[-15431,-3741],[-15388,-3717],[-15400,-3653],[-15471,-3668]],lawn)
  wall(-15475,-3665,-15339,-3639,1.15)
  wall(-15395,-3715,-15402,-3656,1.09)
  wall(-15480,-3642,-15391,-3627,1.16)
  for(const p of [
    [-15435.8,-3706.6,-15425.2,-3733.2,7.41],
    [-15421.7,-3700.3,-15408.3,-3727.6,2.66],
    [-15435.4,-3699.1,-15438.1,-3687.4,8.03],
    [-15430.9,-3669.5,-15421.4,-3689.7,5.48],
    [-15423.2,-3666.9,-15416.2,-3685.8,5.58],
    [-15414.7,-3663.6,-15409.1,-3687.2,4.51],
    [-15408.9,-3663.2,-15403.1,-3687.4,4.14],
    [-15438.3,-3663.5,-15421.6,-3660.2,6.71],
    [-15418.6,-3658.8,-15402.9,-3656.3,2.83],
    [-15414.1,-3700.6,-15398.5,-3695.8,4.7],
    [-15410.5,-3712.1,-15398.1,-3708.4,8.63]
  ])glasshouse(...p)
  path([[-15419,-3730],[-15430,-3705],[-15437,-3680],[-15443,-3661]],1.56)
  for(let i=0;i<8;i++)path([[-15457+i*2.1,-3696],[-15464+i*2.1,-3670]],1.64,
    {colour:i%3?'#66763f':'#8e744e',height:i%3?.31:.05})
  capeTerrace(g)
  cottages('nursery-south-west',-15382.2,-3610.8,-15368.2,-3608.39,3,8.86,5.34)
  cottages('nursery-south-east',-15364.3,-3606.9,-15348.6,-3602.9,3,8.62,5.62,slate)
  cottages('nursery-west',-15472,-3669.8,-15467.7,-3692.4,4,5.43,4.95)
  parcel([[-15488,-3615],[-15407,-3598],[-15412,-3572],[-15497,-3588]],pasture)
}

export function witneyMills(g){
  // SP3510, narrow branch above the F.B. at plot 87. The gate's
  // exact station, stone abutments and paired lifting gear are inferred.
  sluiceGate(run(-15418.75,-3812.52,-15423.2,-3810.3),{water:windrushLevel(-3811)})
  works()
  millStreet(g)
  nursery(g)
}
