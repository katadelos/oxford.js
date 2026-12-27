import {ivy} from '../../landscape/shoots.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {ash,brickHead,face,gradedSill,pi,slate} from '../../architecture/range.js'
import {wharfFrame,partyStack,gutter,yardWall,scullery} from './jerichoWharfYards.js'

// OS 25-inch (Jericho), Ferry Road = later Combe Road. Kelly's 1911
// pp.230,235 (Leicester 51935, 51940) locates the turn at 14 Canal
// Street, before Johnson's timber ground and the tallow works. Preserve
// the 3.4 m lane between facing cottages and the line to the ferry.
const red=material('brick','#a56a50'),buff=material('brick','#ad845e')
const cover=material('slate',slate),sill=material('ashlar','#cabb9e')
function cottages(name,depth,eaves,wall,source){
  return {id:'jericho-wharf/'+name,period:1900,depth,eaves,base:-1.42,storeys:2,
    source:'OS 25-inch Jericho. '+source,
    inferred:'Heights on neighbouring terrace scale. Handing, rear openings, additions and finishes.',
    wall,roof:{type:'pitched',cover,rise:depth*.31}}
}
function light(f,id,x,y,width,height,n=2,head=true){
  f.opening({id,kind:'sash',x,y,width,height,lights:n,rows:n===3?4:2,sill})
  if(head)brickHead(f,x,y+height/2,width,'#99513a')
}
function entry(f,id,x,paint,transom=.242){
  const step=gradedSill(f,x,1.02,.129),height=2.242-step
  f.door({id,x,width:.94,sill:step,height,paint,trim:'#dbceb1',fanHeight:transom,fanlight:'square'})
  brickHead(f,x,2.242+transom,.94)
  f.box(x,step-.129,.105,1.13,.231,.508,ash)
}

// Crawley, June 1967, POX0101755. The angled entry, two narrow upper
// sashes and the long blank return survive in the old photograph. The
// later second window on the return and replacement roof are omitted.
function ferryCorner(p,spec){
  const w=p.w,d=spec.depth,h=spec.eaves,l=-w/2,cut=1.144,bevel=cut*Math.SQRT2
  const plan=[[l+cut,0],[w/2,0],[w/2,-d],[l,-d],[l,-cut]]
  const model=building(p,{...spec,width:w,outline:plan.map(([x,z])=>p.survey(x,z))})
  const y=(h-1.42)/2
  p.box(cut/2,y,-d/2,w-cut,h+1.42,d-.32,buff)
  p.box(l+cut/2+.08,y,-(d+cut)/2+.08,cut-.16,h+1.42,d-cut-.16,buff)
  p.footprintPolygon(plan)
  p.obstacle(cut/2,-d/2,w-cut,d)
  p.obstacle(l+cut/2,-(d+cut)/2,cut,d-cut)
  const front=model.elevation('front',face(p,cut/2,0),{width:w-cut,skin:true})
  const rear=model.elevation('rear',face(p,0,-d,pi),{skin:true})
  const flank=model.elevation('ferry-road',face(p,l,-(d+cut)/2,-pi/2),{width:d-cut,skin:true})
  const door=model.elevation('corner',face(p,l+cut/2,-cut/2,-pi/4),{width:bevel,skin:true})
  entry(door,'door',0,'#65533d',.31)
  door.box(0,2.668,.023,1.264,.204,.084,sill)
  const x=l+cut/2
  light(front,'corner-room',x+1.326,1.476,1.076,1.435)
  for(const a of [.891,2.056])light(front,'upper-'+a,x+a,h-1.39,.808,1.425)
  for(const f of [front,door,flank]){
    f.course({y:.221,height:.37,depth:.069,material:red})
    f.course({y:3.006,height:.144,depth:.057,material:red})
  }
  flank.sign('FERRY ROAD',(d-cut)/2-1.24,1.71,.061,1.518,.293,'#383834','#e4d5b8')
  const e=h+.063,ridge=e+spec.roof.rise
  const a=[l+cut-.046,e,.11],b=[w/2+.107,e,.11],c=[w/2+.107,e,-d-.11]
  const side=[l-.11,e,-d-.11],turn=[l-.11,e,-cut+.046]
  const apex=[l+d*.45,ridge,-d/2],end=[w/2+.107,ridge,-d/2]
  roofPlanes(p,{colour:slate,thickness:.141,faces:[
    [a,b,end,apex],[c,side,apex,end],[side,turn,apex],[turn,a,apex]
  ]})
  p.gable(w/2-.089,h,-d/2,.18,spec.roof.rise,d,buff)
  gutter(flank,h,-(d-cut)/2,(d-cut)/2,[-(d-cut)/2+.19])
  gutter(door,h,-bevel/2,bevel/2,[])
  return {model,front,rear,shift:cut/2}
}

function terrace(p,spec,n,extension,options={}){
  const {depth:d,eaves:h,wall,roof}=spec,w=p.w/n
  const {model,front,rear,shift=0}=options.corner?ferryCorner(p,spec):streetRange(spec,p)
  const outlets=[],g=p.ground
  for(let i=0;i<n;i++){
    const x=w*(i-(n-1)/2),hand=i%2?-1:1,id='plot-'+(i+1),a=x+hand*(w/2-.785)
    const win=x-hand*w*.177
    if(!options.corner||i!==0){
      entry(front,id+'-entry',a-shift,i%2?'#4f3d32':'#364943')
      light(front,id+'-room',win-shift,1.477,1.051,1.342)
      light(front,id+'-up',win-shift,h-1.349,.987,1.23)
      if(w>5.35)light(front,id+'-landing',a-shift,h-1.349,.735,1.23)
    }
    if(hand>0){
      const shared=i+1<n,station=x+(shared?w/2:-w/2+.47)
      partyStack(p,station,h+roof.rise,-d/2,shared)
      outlets.push(station)
    }
    light(rear,id+'-up',-win,h-1.317,1.014,1.201,2,false)
    if(extension?.[i]){
      const depth=extension[i],width=Math.min(w*.495,2.22)
      const clear=x-hand*w*.25
      scullery(model,rear,id,-x-hand*(w-width)/2,-hand,width,depth,wall)
      light(rear,id+'-back',-clear,1.466,.95,1.227,2,false)
      g.box(clear,-.022,-d-depth/2,1.075,.137,depth,'#b3a387')
    }else{
      if(!options.close)rear.door({id:id+'-back',x:-a,width:.867,height:1.958,
        sill:gradedSill(rear,-a,.96,.13),kind:'boarded',paint:'#574731'})
      light(rear,id+'-scullery',-win,1.492,1.062,1.149,2,false)
    }
    const yard=options.yard
    if(!yard)continue
    const l=x-w/2,r=x+w/2
    yardWall(g,l,-d,l,-d-yard,1.347)
    if(i===n-1)yardWall(g,r,-d,r,-d-yard,1.347)
    yardWall(g,l,-d-yard,r,-d-yard,1.455)
    g.box(x,-.07,-d-yard/2,w,.181,yard,'#99856a')
    if(!extension?.[i])g.box(a,-.036,-d-yard/2,.932,.136,yard-.28,'#b8a485')
  }
  if(options.corner)outlets.push(-front.w/2+.216+shift)
  gutter(front,h,-front.w/2,front.w/2,outlets.map(x=>x-shift))
  // On the rear, take the water down at the open sides of the
  // scullery pairs. A pipe on the front party axis would meet slate.
  const backOutlets=extension?Array.from({length:Math.ceil(n/2)},(_,i)=>p.w/2-2*w*i-.21):outlets.map(x=>-x)
  gutter(rear,h,-p.w/2,p.w/2,backOutlets)
}

// Minn:33/25 (POX0144415, 1900), across the canal. The small sash is
// almost against the door. Only one upstairs light is clear. The wall is
// plain and pale under the ivy. The low continuation is conjectural,
// informed by the rear boundary and the drawing POX0144952.
function ferryman(s){
  const length=Math.hypot(3,17.5),u=3/length,v=17.5/length
  const turn=[-559+u*11.89,-371+v*11.89]
  const p=wharfFrame(s,[-559,-371],turn)
  const h=5.062,wall=material('render','#c6b493'),d=4.81
  const spec=cottages('ferry-house',d,h,wall,'Minn:33/25 (POX0144415), 1900.')
  const {front,rear}=streetRange(spec,p)
  const step=gradedSill(front,-1.18,1.18,.151)
  front.door({id:'ferryman',x:-1.18,width:1.008,height:2.08,sill:step,paint:'#463a2f',trim:'#685c4a'})
  front.box(-1.18,step-.114,.132,1.209,.205,.563,ash)
  front.box(-1.18,step+2.147,.033,1.264,.121,.134,'#766854')
  for(const [id,x,w] of [['north',-4.269,1.071],['door-side',-.007,.893],['south',4.014,1.055]])
    light(front,id,x,1.548,w,1.494,3,false)
  light(front,'chamber',.72,3.991,1.037,1.578,1,false)
  // The creeper reaches over the first opening and trails down toward
  // the door head. Keep the two small lights and the downpipe clear.
  ivy(front,[[-5.457,1.907,.025,.362,1.873],[-4.584,3.007,.033,1.212,.462],
    [-3.04,2.836,.024,.877,.285],[5.307,1.887,.026,.402,1.661],[4.56,3.06,.018,.864,.385]])
  gutter(front,h,-p.w/2,p.w/2,[1.543])
  gutter(rear,h,-p.w/2,p.w/2,[-4.621])
  partyStack(p,1.312,h+spec.roof.rise,-d/2,false)
  light(rear,'bed',-2.27,3.879,1.014,1.283,2,false)
  light(rear,'stair',3.37,2.58,.818,1.26,2,false)
  rear.door({id:'yard',x:-1.318,width:.875,height:1.94,sill:gradedSill(rear,-1.318,1,.125),
    kind:'boarded',paint:'#573f2c'})
  const tail=wharfFrame(s,turn,[-556,-353.5])
  const out=cottages('ferry-house/wash',3.8,2.364,red,'OS west boundary, POX0144952.')
  const shed=streetRange({...out,storeys:1},tail)
  shed.front.opening({id:'work',x:-1.38,y:1.373,kind:'casement',width:.976,height:.843,lights:2,rows:2})
  shed.front.door({id:'yard',x:1.037,width:.952,height:1.874,sill:gradedSill(shed.front,1.037,1),
    kind:'boarded',paint:'#604535'})
  gutter(shed.front,out.eaves,-tail.w/2,tail.w/2,[tail.w/2-.188])
}

export function inkCottage(s){
  const p=wharfFrame(s,[-553,-543],[-557.5,-548.4])
  terrace(p,cottages('ink-cottage',6.14,5.28,buff,'Howkins, St Sepulchre’s burial history, 1891 census.'),1)
}
export function timberCottages(s){
  // Keep the inherited frontage and the timber palings. At this pinch
  // the registered kerb leaves no room for rear wash-houses.
  const p=wharfFrame(s,[-538.81,-454.21],[-544.14,-466.38])
  terrace(p,cottages('timber',5.24,4.97,red,'Kelly’s 1911 p.230, between timber and tallow yards.'),3,null,{close:true})
}
export function ferryRoad(s){
  const corner=wharfFrame(s,[-517.82,-394.32],[-525.75,-413.15])
  terrace(corner,cottages('canal-north',7.65,5.54,buff,'POX0101755, June 1967. Kelly’s 1911 p.235.'),
    5,[4.13,3.27,3.26,3.64,3.41],{corner:true,yard:11.69})
  const south=wharfFrame(s,[-510.84,-378.62],[-515.18,-388.89])
  terrace(south,cottages('canal-south',7.85,5.41,red,'POX0101755, June 1967.'),
    2,[3.77,4.12],{yard:9.46})
  // Five deep, narrow divisions each side. The tiny rear projection
  // to the easternmost south plot is treated as a wash-house.
  const north=wharfFrame(s,[-558,-378.5],[-537,-386.8])
  terrace(north,cottages('ferry-north',6.77,5.32,red,'POX0101755 towards the canal.'),
    5,null,{yard:13.87})
  const lane=wharfFrame(s,[-534,-382.3],[-553,-374.7])
  terrace(lane,cottages('ferry-south',6.5,5.28,buff,'POX0101755 towards the canal.'),
    5,[3.36,0,0,0,0],{yard:12.29})
  ferryman(s)
}
