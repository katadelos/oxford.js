import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {intersect,line} from '../../architecture/geometry/settingOut.js'
import {prism} from '../../architecture/geometry/solids.js'
import {archBand,stockSection} from '../../architecture/geometry/stock.js'
import {material} from '../../architecture/materials.js'
import {brickHead,groundLevel,sides} from '../../architecture/range.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {leadRoof,ridgeLight,roofMargins} from '../../architecture/roofs/leadRoof.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {layPaving} from '../../survey/flagstones.js'
import {stagedTower} from '../../architecture/roofs/tower.js'
import {facingDepth} from '../../core/facade.js'
import {placed,retain} from '../../core/placement.js'
import {serviceLight} from './townHallYard.js'

// Hare, The Builder 9 July 1892 (Norbury, Oxoniensia LXV, figs 4–5).
// The competition drawing gives the sequence of spaces, not the finished
// walls. Use the OS city inset for the two western areas and keep the third
// lightwell north of the cells (Keevill, Gazetteer 9). Earth L21, 394,371,
// plan and 200°/47°, 335°/46°: three high lights opposite three round heads,
// red roofs to chamber and foyer, stone slates to the sessions rooms.
// EA 1 m DSM: the low lead deck at ~75 AOD is quite distinct from both hips.
const source='Hare 1892 in Norbury figs 4–5, OS city inset, Keevill Gazetteer 9, 16–17, EA DSM and Earth at 394,371'
const brick=material('brick','#924f3d'),stone=material('ashlar','#d4c3a2')
const pale=material('render','#daceac'),baseStone=material('weatheredAshlar','#ac9977')
const red=material('tile','#94523d'),slates=material('slate','#777064')
const iron=material('iron','#3d413f'),paint=material('paint','#cfc29f')
const edge=material('lead','#716e66')
const cornice=[[0,-.28],[.041,-.28],[.041,-.251],[.078,-.238],[.09,-.197],[.09,-.124],
  [.118,-.124],[.124,-.11],[.176,-.11],[.176,-.104],[.183,-.104],[.183,-.11],[.204,-.11],[.213,-.101],[.213,-.02],[.169,0],[0,0]]
const table=[[0,-.136],[.062,-.136],[.074,-.114],[.074,-.077],[.115,-.077],[.115,-.069],
  [.124,-.069],[.124,-.077],[.147,-.077],[.153,-.069],[.153,.044],[.023,.092],[0,.092]]
const eave=stockSection('civic/eave',[[-.5,-.5],[.32,-.5],[.32,-.38],[.43,-.38],[.48,-.26],
  [.48,.29],[.5,.29],[.5,.5],[-.5,.5]])(edge)

function axis(level,[a,b],[c,d]){
  const f=placed(level,(a+c)/2,(b+d)/2,Math.atan2(b-d,c-a),0)
  f.w=Math.hypot(c-a,d-b)
  return f
}

// Each court is a wedge. Work off the actual bearings of its four faces,
// including the last few degrees that turn the stair towards the Great Hall.
function wing(level,id,outline,eaves,wall,cover,inferred,base=-3.1){
  const f=axis(level,outline[0],outline[1]),[a,b]=f.point(0,0)
  const c=Math.cos(f.yaw-level.yaw),s=Math.sin(f.yaw-level.yaw)
  const plan=outline.map(([x,z])=>[c*(x-a)-s*(z-b),s*(x-a)+c*(z-b)])
  const model=building(f,{id:'town-hall/'+id,period:1911,source,inferred,outline,
    width:f.w,depth:-Math.min(...plan.map(p=>p[1])),base,eaves,wall,roof:{cover}})
  const core=roofMargins(plan,plan.map(()=>({depth:facingDepth}))).inside
  masonryAssembly(f).add(id,f,prism(core,base,eaves),wall).finish()
  if(base<0)f.footprintPolygon(plan)
  const walls=outline.map((p,i)=>{
    const g=i?axis(level,p,outline[(i+1)%4]):f
    if(base<0)g.obstacle(0,-.18,g.w,.36)
    const finish=id==='chamber'&&!i?pale:wall
    return model.elevation(['front','east','north','west'][i],g,{width:g.w,wall:finish,base,skin:true})
  })
  const belt=perimeter(walls)
  belt.moulding({y:eaves,profile:cornice,colour:wall===brick?brick:stone})
  if(base<0)belt.moulding({y:.52,profile:table,colour:baseStone})
  const [front,east,north,west]=walls
  function hip(pitch,openings=[]){
    const support=roofMargins(plan).inset(()=>-.15)
    roofOnPlan(f,{plan:support,y:eaves+.088,pitch,colour:cover,openings,thickness:.105})
    for(const g of walls)g.box(0,eaves+.019,.035,g.w,.056,.247,eave)
  }
  return {f,plan,front,east,north,west,belt,hip}
}

function drain(f,y,x){
  eavesGutter(f,f.w-.08,y,.225)
  fallPipe(f,x,y,groundLevel(f,x)+.073,.225,.171)
}

function panes(f,id,x,y,width,height,lights=3,kind='square'){
  const wood=kind!=='square'
  f.opening({id,kind,x,y,width,height,lights,bars:wood?0:1,
    rows:Math.max(3,Math.round(height/.342)),trim:wood?paint:stone,sill:baseStone})
}

function areaWindow(f,id,x,width){
  const spring=8.51,r=width/2
  panes(f,id,x,(6.19+spring+r)/2,width,spring+r-6.19,4,'fan')
  archBand(f,x,spring,.044,r+.102,r+.102,.19,stone)
  for(const k of sides){
    const u=x+k*(r+.102)
    f.box(u,7.35,.04,.19,2.32,.18,stone)
    f.box(u,spring,.054,.285,.123,.26,baseStone)
    f.box(u,spring+.069,.057,.316,.031,.28,stone)
  }
  f.box(x,6.11,.079,width+.6,.146,.295,stone)
}

// The three ventilating cowls are smaller and lower than the Great Hall
// lantern. The changes of section and the louvre blades are inferred.
function vent(f,x,z,y,r,sides,green=false){
  const colour=new Color(green?'#73938b':'#565451')
  const {plan}=stagedTower(f,{x,z,terminal:false,curb:{bottom:y-1.84,colour},
    stages:[{sides,radius:r,y,top:y+.784,colour,panel(g,{width}){
      const p=retain(g,'louvres')
      p.box(0,y+.392,-.102,width,.784,.065,iron)
      for(let i=0;i<8;i++)p.box(0,y+.047+i*.096,-.018,width-.038,.042,.144,edge,0,0,.62)
      p.box(-width/2,y+.392,0,.076,.784,.143,edge)
      for(const h of [y+.018,y+.746])p.box(0,h,.015,width+.024,.075,.166,edge)
    }}],crown:{sides,colour,section:[[y+.91,r+.085],[y+.946,r+.094],
      [y+1.17,r*.62],[y+1.31,r*.22],[y+1.35,.055],[y+1.46,.026]]}})
  return {plan,apron:.126,upstand:.177}
}

function council(level,back){
  const chamber=wing(level,'chamber',[back(-16.5),[388.37,349.31],[385.45,338.22],[366.43,342.88]],
    11.79,brick,red,'Northern return and rear office lights. The earlier bank still stands on the west.')
  const {f,front,east,north,belt}=chamber
  chamber.hip(.76,[vent(f,.43,-5.71,16.34,.503,8,true)])
  // The seated chamber takes daylight high up. Only the south face,
  // looking across the area, has the pale finish.
  for(let i=0;i<3;i++){
    const x=(i-1)*4.24
    panes(front,'high-'+i,x,10.41,2.36,1.62,3)
    panes(front,'office-'+i,x,3.26,2.06,2.62,3,'casement')
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*4.11
    panes(north,'clerk-'+i,x,3.24,1.76,2.44,2,'sash')
    brickHead(north,x,4.46,1.76)
    panes(north,'chamber-'+i,x,9.91,1.97,2.22)
    north.box(x-1.58,5.71,.094,.46,11.3,.224,brick)
  }
  for(const x of [-2.67,.63]){
    panes(east,'stair-'+x,x,3.56,1.29,2.03,2,'casement')
    panes(east,'landing-'+x,x,7.21,1.29,1.85,2,'casement')
  }
  belt.moulding({y:5.41,profile:table,colour:stone})
  drain(north,11.84,8.52)
  drain(front,11.84,-6.53)
}

function foyer(level,back){
  const sw=back(6.59),se=[395.94,371.45],ne=[393.61,353.84],nw=back(-10.2)
  const foyer=wing(level,'stair',[sw,se,ne,nw],10.83,pale,edge,
    'Arched head sections, lead deck, stair turns and ground-floor joinery')
  const {north,front,f,plan,belt}=foyer
  for(let i=0;i<3;i++){
    const x=north.w/2-2.71-i*3.98
    areaWindow(north,'foyer-'+i,x,2.94)
    panes(north,'cloak-'+i,x,3.08,2.27,2.6)
  }
  belt.moulding({y:5.37,profile:table,colour:stone})
  // One short side of the main stairs abuts the chamber. The other
  // turns across the lightwell on the old Corn Exchange line.
  const turn=intersect(line(sw,se),line([384.58,384],[383.18,370]))
  const rise=wing(level,'foyer-roof',[sw,se,[394.41,359.92],[374.51,365.24]],
    13.05,pale,red,'Hipped crossing and ventilator shape, junction behind western ridge',10.83)
  rise.hip(.675,[vent(rise.f,.39,-5.03,16.72,.851,4)])
  for(const x of [-4.91,-1.61,1.69,4.99])panes(rise.north,'clerestory-'+x,x,11.86,1.67,1.25)
  for(const x of [-6.68,-4.51]){
    panes(front,'clerks-'+x,x,3.23,1.44,2.32,2,'casement')
    panes(front,'stair-'+x,x,8.19,1.52,2.66,2)
    panes(rise.front,'attic-'+x,x,11.86,1.45,1.35,2)
  }
  leadRoof(f,{support:plan,y:10.861,lead:'#767572',rolls:{across:0,spacing:.72},
    openings:[ridgeLight(f,{x:-1.75,z:-12.75,y:10.861,width:2.24,depth:1.41,rise:.49,bars:5})]})
  drain(north,10.85,north.w/2-.648)
  const stair=wing(level,'council-stair',[[387.5124,355.5976],ne,[392.86,348.04],[387.61,349.48]],
    10.97,brick,red,'Service stair and eaves adjacent to the High Street plots')
  stair.hip(.82)
  for(let i=0;i<3;i++){
    panes(stair.west,'half-landing-'+i,0,1.95+3.24*i,1.41,2.14,2,'casement')
    panes(stair.east,'rear-'+i,.21,2.49+3.17*i,1.38,1.84,2,'sash')
  }
  stair.north.door({id:'yard',x:-.86,width:1.18,height:2.48,kind:'boarded',
    sill:groundLevel(stair.north,-.86)+.149})
  panes(stair.north,'yard-light',.92,5.84,1.24,1.81,2,'sash')
  drain(stair.west,11.02,-2.18)
  return {turn,bearing:line(sw,se)}
}

// Lay the flags directly between the two arrises. On the last course the
// tapered closing stones make up the change of bearing. Inaccessible wells
// use local ground level in lieu of cutting the basement out of terrain.
function area(level,[a,b,c,d],columns,rows){
  const flags=[]
  function point(i,j){
    const u=i/columns,v=j/rows
    const [x,z]=a.map((p,k)=>(1-v)*((1-u)*p+u*b[k])+v*((1-u)*d[k]+u*c[k]))
    flags.push(x,groundLevel(level,x,z)+.052+.027*Math.abs(2*u-1),z)
  }
  for(let j=0;j<rows;j++){
    const shift=j%2*.5
    for(let i=0;i<columns+shift;i++){
      const l=Math.max(i-shift,0),r=Math.min(i+1-shift,columns)
      point(l,j+1);point(r,j+1);point(r,j);point(l,j)
      flags.push((i*3+j)%8)
    }
  }
  layPaving(level,flags)
}

function bars(f,x,w,y,h){
  const guard=retain(f,'exercise-grille')
  const count=Math.floor(w/.137)
  for(const k of sides){
    guard.box(x,y+k*(h/2+.037),.068,w+.124,.052,.062,iron)
    for(const j of sides){
      const u=x+j*(w/2+.036)
      guard.box(u,y+k*(h/2+.037),.024,.055,.102,.062,iron)
      guard.cyl(u,y+k*(h/2+.037),.103,.012,.016,.013,iron,6,0,Math.PI/2)
    }
  }
  for(let i=1;i<count;i++)guard.box(x+w*(i/count-.5),y,.064,.024,h+.137,.024,iron)
}

// Deep walls on either side of the public stair. The drill corridor
// reaches the door in the first bay of the south wall of the Great Hall.
// Four cells look across a narrow exercise area, not out into the street.
function sessions(level,{turn,bearing},back){
  const cross=[389.09,383.45],end=[408.93,381.02]
  const north=[389.07,374.93],east=[408.01,372.56]
  const start=intersect(bearing,line(north,cross))
  const side=wing(level,'jury',[[384.58,384],cross,start,turn],
    10.64,pale,red,'Jury rooms, sash spacing and the depth of the south area')
  side.hip(.86)
  for(const [i,x] of [-2.41,.76,3.73].entries()){
    panes(side.west,'corridor-'+i,x,2.84,1.49,2.46,2,'casement')
    panes(side.west,'jury-'+i,x,7.51,1.58,2.69,2)
  }
  drain(side.west,10.71,-4.17)
  const room=wing(level,'sessions',[cross,end,east,north],12.43,pale,slates,
    'Rear court roof, high gallery windows and basement cell grilles. Well floor raised to terrain.')
  room.hip(.978,[vent(room.f,-.47,-4.15,16.84,.554,8,true)])
  room.belt.moulding({y:5.31,profile:table,colour:stone})
  const {north:yard}=room
  for(let i=0;i<4;i++){
    const x=-7.07+2.48*i
    serviceLight(yard,'cell-'+i,x,2.07,1.18,.96,3,2)
    bars(yard,x,1.18,2.07,.96)
    panes(yard,'office-'+i,x,4.21,1.44,1.51,2,'casement')
  }
  for(const [i,x] of [-6.03,-2.83,.37].entries()){
    panes(yard,'gallery-'+i,x,9.26,2.03,3.51)
    yard.box(x,11.16,.043,2.23,.218,.197,stone)
  }
  yard.door({id:'exercise',x:1.13,width:1.22,height:2.37,sill:groundLevel(yard,1.13)+.164,
    kind:'boarded',paint:'#493b2d'})
  drain(yard,12.48,2.68)
  const drill=wing(level,'drill',[north,[396.74,373.97],[396.32,371.4],start],10.64,pale,edge,'Glazed roof over the foot of the public stair')
  leadRoof(drill.f,{support:drill.plan,y:10.678,rolls:{across:0},
    openings:[ridgeLight(drill.f,{x:0,z:-1.16,y:10.678,width:3.26,depth:1.53,rise:.41,bars:7})]})
  panes(drill.east,'drill-light',0,6.74,1.25,2.18,2)
  const link=wing(level,'witness',[[408.69,378.56],[413.19,377.99],[412.01,369.32],[408.01,369.85]],
    10.82,brick,slates,'Eastern link and return into the former yard')
  link.hip(.97)
  const g=link.east
  g.door({id:'service',x:-1.81,width:1.47,height:2.76,sill:groundLevel(g,-1.81)+.161,
    paired:true,paint:'#56412d',fanlight:'square',fanHeight:.44,kind:'boarded'})
  for(const [i,x] of [-1.81,1.67].entries()){
    panes(g,'passage-'+i,x,5.31+i*.64,1.32,2.31,2,'casement')
    brickHead(g,x,6.465+i*.64,1.32)
    panes(g,'attic-'+i,x,9.16,1.46,1.61,2,'sash')
  }
  serviceLight(g,'stores',1.67,1.47,1.46,1.44,4,4)
  bars(g,1.67,1.46,1.47,1.44)
  for(let i=0;i<3;i++)panes(link.west,'landing-'+i,2.66,2.57+3.1*i,1.23,1.81,2,'casement')
  drain(g,10.88,3.66)
  area(level,[[396.75,374.02],east,[408.01,369.85],[396.32,371.4]],14,6)
  area(level,[back(15.89),[384.58,383.978],turn,back(6.59)],6,14)
}

export function courts(level,civic){
  const front=axis(level,[357.7,351],[374.2,395.5])
  const back=x=>front.point(x,-11),mid=(20.55-front.w/2)/2
  const east=axis(level,back(20.55),back(-front.w/2))
  const wall=civic.elevation('areas',east,{skin:true,wall:pale,base:-3.1,top:12.54,width:east.w})
  // Separate landings against the north area, tall library lights in the
  // southern one. Leave the intervening section blind behind the Assembly.
  for(const [i,x] of [-14.88,-12.04].entries()){
    panes(wall,'office-'+i,mid-x,2.94,1.58,2.41,2,'casement')
    panes(wall,'committee-'+i,mid-x,8.73,1.94,3.19)
  }
  for(const [i,x] of [8.52,11.35,14.19].entries()){
    panes(wall,'reading-'+i,mid-x,3.48,1.99,2.79)
    panes(wall,'reference-'+i,mid-x,8.88,1.89,3.68)
  }
  for(const [l,r] of [[-16.5,-10.2],[6.59,16.05]]){
    const u=mid-(l+r)/2
    wall.moulding({y:5.42,from:mid-r,to:mid-l,profile:table,colour:stone})
    eavesGutter(wall,r-l,12.54,.175,u)
    fallPipe(wall,mid-l-.34,12.54,groundLevel(wall,mid-l-.34)+.075,.175,.17)
  }
  council(level,back)
  const stair=foyer(level,back)
  sessions(level,stair,back)
  area(level,[back(-10.2),[387.5124,355.5976],[387.61,349.48],back(-16.5)],20,9)
}
