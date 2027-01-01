import {wallInfill} from '../../architecture/gable.js'
import {Color,Vector3} from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,run,sides,stack,pi,iron,cream,brick} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {archPath,section} from '../../architecture/profiles.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {carving} from '../../architecture/ornament/relief.js'
import {flaggedPath} from '../../landscape/townGarden.js'
import {standard,shrub} from '../../landscape/trees.js'
import {rainwater} from '../../architecture/terraceDetails.js'
import {relievingArch,spout} from './thomasJoinery.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'

const red=material('brick','#ae5539'),stone='#ceba99',coping='#866048',tile='#724333'
const source='P. A. Robson, 1904. Oxford Heritage Walks IV p.5 (497 NS), POX0081074. Osney Lane Street View July 2023.'
const schoolSpec={source,period:1910,wall:red,inferred:'The old arches of the classroom ranges are blocked today. Glazing, back windows, depth of entrance range and rail dimensions inferred.'}

// July 2023, entrance seen from Osney Lane. The wheel in the fan
// has a half hub and three radii. Each of the four spaces contains
// an inward arc, with a second fine bead following the arch.
function stairFan(front){
  const y=5.575,r=.705
  front.aperture({width:2*r,base:y,top:y+r})
  const draw=mouldings(front,380),trace=stoneTrace(draw)
  const frame=new Color(cream),body=new Color(red.tint)
  const half=archPath(0,y,r,r,false,24)
  trace.plane(new Color('#3f4544'),-.121,half)
  for(const k of sides)trace.plane(body,0,[...half.filter(([x])=>x*k>=0),[k*r,y+r]])
  section(half,[[0,-.123],[0,-.017],[-.009,-.006],[-.021,-.006],[-.026,-.017],[-.044,-.02],[-.044,-.121]],
    (...p)=>draw(frame,...p))
  const c=carving(front,{y,z:-.069,colour:cream,range:380})
  const edge=(u,radius)=>[radius*Math.cos(pi*u),radius*Math.sin(pi*u),0]
  const bead=path=>c.tube(path,.022,{section:[[-1,-1],[1,-1],[1,.67],[.68,1],[-.68,1],[-1,.67]]})
  bead(samples(21,t=>edge(t,.22)))
  for(const u of [.25,.5,.75])bead([edge(u,.22),edge(u,.674)])
  for(let i=0;i<4;i++){
    const a=edge(i/4,.668),b=edge((i+1)/4,.668)
    bead(samples(12,t=>a.map((u,j)=>u+t*(b[j]-u)-Math.sin(pi*t)*edge((i+.5)/4,.124)[j])))
  }
}

// The little return curls in the brick gable come down on to a
// horizontal stone shelf at either side, directly above the oval keys.
function scroll(front,k){
  const work=carving(front,{x:k*4.99,y:6.479,z:.085,colour:'#9d5139',range:380})
  const curl=samples(38,t=>{
    const a=-.41+1.79*pi*t,r=.039+.252*t
    return [k*r*Math.cos(a),r*Math.sin(a),0]
  })
  work.tube(curl,.062,{section:[[-1,-.32],[1,-.32],[1,.42],[.86,.71],[.68,.74],[.53,.94],[-.57,.94],[-1,.53]],caps:true})
  work.oval(0,0,.033,.048,.052,.041,12)
  const edge=carving(front,{x:k*2.998,y:6.831,z:.086,colour:'#8e4c38',range:380})
  edge.tube(samples(28,t=>[k*(.025+.125*t)*Math.cos(-5*t),(.025+.125*t)*Math.sin(-5*t),0]),
    .032,{steps:8,caps:true})
}

function railWheel(f,x){
  const wheel=carving(f,{x,y:1.679,z:.062,colour:'#343434',range:380})
  const polar=(t,r,d=0)=>[r*Math.sin(t),r*Math.cos(t),d]
  for(const r of [.04,.082,.295,.321])
    wheel.tube(samples(36,t=>polar(t*pi*2,r),true),r>.31?.011:.008,{loop:true})
  for(let i=0;i<8;i++){
    const a=i*pi/4
    for(const k of sides)
      wheel.tube(samples(10,t=>polar(a+k*.231*Math.sin(t*pi),.044+.244*t,.01*Math.sin(pi*t))),.009)
    wheel.oval(...polar(a,.214,.017),.019,.019,.021,7)
  }
  wheel.oval(0,0,0,.052,.052,.038,12)
}

// A shallow scalloped gable spreads over the two low entrances. The
// central light climbs above their oval windows into the radial head.
function entrance(f){
  const w=f.w,h=6.36,d=4.35,base=-1.18
  const b=building(f,{...schoolSpec,id:'st-thomas/school',width:w,depth:d,eaves:h,base,
    roof:{type:'gabled',rise:1.76,cover:tile}})
  f.box(0,(h+base)/2,-(d+.16)/2,w,h-base,d-.16,red)
  f.block(0,-d/2,w,d)
  const front=b.elevation('front',f,{skin:true})
  const g=retain(front,'school-iron'),draw=mouldings(front,640),trace=stoneTrace(draw)
  const buff=new Color(stone),edge=new Color(coping),body=new Color(red.tint)
  const half=[[0,8.31],[.17,8.24],[.31,8.07],[2.5,6.92],[2.81,7.03],[3.01,6.76],
    [3.17,6.63],[3.48,6.52],[3.83,6.48],[4.15,6.54],[4.66,6.73],[4.92,6.75],
    [5.21,6.65],[5.44,6.47],[w/2,h]]
  const rim=[...half.slice(1).reverse().map(([x,y])=>[-x,y]),...half]
  const {vertices,pose}=wallInfill(front,red),point=new Vector3()
  stoneTrace((_,...points)=>{
    for(const p of points)point.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
  }).plane(body,0,rim)
  trace.plane(body,-.34,rim)
  trace.bevel(body,rim,0,rim,-.34)
  section(rim,[[0,-.39],[.112,-.39],[.126,.053],[0,.071]],(...p)=>draw(edge,...p))
  roofPlanes(f,{wings:[{width:d-.22,depth:5.58,y:h-.012,rise:1.56,yaw:pi/2,z:-d/2-.115}],colour:tile,thickness:.104})
  for(const k of sides){
    const x=k*4.33
    f.box(x,6.39,-d/2,2.86,.096,d-.164,'#6d5750',0,0,.025)
    f.box(k*2.76,6.56,-d/2,.206,.517,d-.22,red)
    // BOYS is on the left as seen from across Osney Lane.
    front.door({id:k<0?'boys':'girls',x,width:1.63,height:2.64,kind:'glazed',paired:true,paint:'#273538',trim:stone})
    for(const j of sides){
      front.box(x+j*.867,1.387,.058,.127,2.811,.164,stone)
      g.box(x+j*.824,1.417,.143,.019,2.682,.021,'#af966e')
      g.box(x+j*.842,1.417,.151,.012,2.682,.013,stone)
    }
    scroll(front,k)
    const hood=archPath(x,2.87,.78,.41,false)
    trace.plane(buff,.091,hood)
    section([[x-.97,2.86],...hood,[x+.97,2.86]],[[0,0],[0,.116],[.009,.145],[.024,.153],[.041,.153],[.05,.132],[.07,.134],[.077,.165],[.091,.171],[.114,.157],[.128,.073],[.141,.011]],(...p)=>draw(buff,...p))
    inscription(front,{text:k<0?'BOYS':'GIRLS',x,y:2.95,z:.096,height:.181,colour:'#835841'})
    front.box(x,2.809,.066,2,.13,.235,stone)
    // The pierced ovals share a vertical key with the scrolled coping.
    const eye=(sx,sy)=>Array.from({length:33},(_,i)=>[x+sx*Math.sin(i*pi/16),5.06+sy*Math.cos(i*pi/16)])
    front.aperture({x,width:1.22,base:4.61,top:5.51})
    const opening=eye(.606,.445).slice(0,-1)
    trace.plane(body,.002,[[x-.62,4.6],[x-.62,5.52],[x+.62,5.52],[x+.62,4.6]],[opening])
    trace.bevel(buff,opening,.003,opening,-.136)
    trace.plane(new Color('#3a4040'),-.135,opening)
    section(eye(.626,.466),[[0,-.016],[0,.068],[.011,.082],[.024,.082],[.034,.097],[.049,.1],[.065,.086],[.081,.084],[.088,.103],[.108,.112],[.133,.109],[.145,.082],[.173,.076],[.189,.062],[.195,0]],(...p)=>draw(buff,...p))
    for(let i=-1;i<=1;i++){
      g.box(x+i*.293,5.06,-.065,.04,i?.744:.89,.043,cream)
      g.box(x,5.06+i*.21,-.061,i?1.067:1.213,.04,.044,cream)
    }
    trace.plane(buff,.183,[[x-.069,5.451],[x+.069,5.451],[x+.157,6.155],[x-.157,6.155]])
    for(const j of sides)g.beam(x+j*.069,5.451,.181,x+j*.157,6.155,.181,.027,'#b19d7c')
    front.box(x,5.83,.091,.145,.647,.175,stone)
    front.box(x,6.15,.075,2.31,.163,.216,coping)
    front.box(k*2.69,3.54,.037,.436,7.59,.212,red)
    front.box(k*2.69,6.55,.011,.436,1.57,.482,red)
    for(const j of sides)front.box(k*2.69+j*.161,3.156,.142,.078,5.629,.074,red)
    front.box(k*2.69,5.751,.148,.484,.183,.229,coping)
    front.box(k*2.69,7.37,.01,.63,.154,.651,coping)
    revolve(front,edge,[[7.421,.216],[7.458,.216],[7.481,.141],[7.518,.118],[7.535,.169],
      [7.571,.189],[7.646,.201],[7.728,.178],[7.81,.136],[7.933,.071],[7.961,.068],
      [7.991,.08],[8.018,.033],[8.11,.012],[8.117,0]],{x:k*2.69,steps:20})
    spout(front,k*5.498,6.214)
  }
  for(const i of [-1,0,1]){
    const x=i*1.61,w=i?1.04:1.41
    // The deep transom bears on the brick jambs between two lights.
    front.opening({chamber:{station:front.survey(x,0),use:'landing'},id:'landing-'+i,sill:false,kind:'fixed',x,y:3.27,width:w,height:1.54,lights:i?2:3,rows:2})
    front.opening({chamber:{station:front.survey(x,0),use:'landing'},id:'stair-light-'+i,kind:'fixed',x,y:i?4.95:4.878,width:w,height:i?1.54:1.394,lights:i?2:3,rows:2})
    front.box(x,2.456,.018,w+.156,.095,.196,stone,0,0,.062)
    g.box(x,2.409,.101,w+.152,.014,.017,coping)
    front.box(x,4.11,.038,w+.087,.091,.15,cream)
    if(!i){
      stairFan(front)
      section(archPath(0,5.575,.709,.709,false),[[0,0],[0,.088],[.041,.101],[.077,.076],[.286,.076],[.286,0]],(...p)=>draw(body,...p))
      section(archPath(0,5.575,1.004,1.005,false),[[0,.02],[0,.137],[.021,.142],[.041,.114],[.079,.115],[.094,.178],[.122,.178],[.139,.156],[.143,0]],(...p)=>draw(buff,...p))
      for(const k of sides){
        const u=k*.877
        g.box(u,5.994,.097,.249,.649,.216,stone)
        for(const [y,w,h] of [[5.688,.315,.067],[6.193,.312,.069],[6.26,.358,.079],[6.321,.429,.05]])
          g.box(u,y,.153,w,h,.283,stone)
        for(let j=-1;j<=1;j++)g.box(u+j*.092,6.143,.232,.066,.119,.107,'#c7b490')
      }
      trace.plane(buff,.124,[[-.084,6.284],[.084,6.284],[.143,6.576],[-.143,6.576]])
    }else{
      relievingArch(front,x,5.724,1.054,.132,.204)
      section(archPath(x,5.957,.57,.123,false),[[0,0],[0,.079],[.022,.087],[.058,.061],[.067,0]],(...p)=>draw(buff,...p))
      trace.plane(buff,.103,[[x-.052,5.713],[x+.052,5.713],[x+.09,6.103],[x-.09,6.103]])
    }
  }
  front.box(0,7.57,.061,.118,1.094,.139,stone)
  front.box(0,7.81,.061,.591,.117,.139,stone)
  // The central tablet has a gently rising top, flanked by two
  // low openings under orange brick heads. Lettering beyond date unclear.
  front.box(0,1.71,.069,1.57,.79,.193,stone)
  const tablet=[[-.856,2.082],[-.641,2.092],[-.392,2.149],[-.219,2.232],
    [0,2.269],[.219,2.232],[.392,2.149],[.641,2.092],[.856,2.082]]
  trace.plane(buff,.161,[[-.786,2.062],...tablet,[.786,2.062]])
  section(tablet,
    [[0,0],[0,.177],[.012,.198],[.027,.201],[.055,.153],[.076,.042],[.079,0]],(...p)=>draw(buff,...p))
  for(const k of sides){
    front.opening({chamber:{station:front.survey(k*1.61,0),use:'classroom'},id:'low-'+k,x:k*1.61,y:1.009,width:1.077,height:.778,kind:'segmental',rise:.134,rows:1,lights:2,bars:0})
    relievingArch(front,1.61*k,1.268,1.094,.136,.244)
    g.box(1.61*k,1.681,.068,1.294,.072,.157,stone)
  }
  inscription(front,{text:'1904',x:0,y:1.59,z:.174,height:.21,colour:'#755b49'})
  front.course({y:.39,height:.87,depth:.161,material:material('brick','#7a382a')})
}

function rail(a,z,A,Z){
  const f=run(a,z,A,Z),n=Math.round(f.w/2.18),p=f.w/n
  const bars=retain(f,'playground')
  f.block(0,0,f.w,.23,false)
  f.box(0,.08,0,f.w,.4,.24,stone)
  for(const y of [.39,1.57])bars.box(0,y,0,f.w,.057,.072,iron)
  for(let j=0;j<=n;j++){
    const x=j*p-f.w/2
    bars.cyl(x,.87,0,.052,.069,1.84,iron,7)
    railWheel(f,x)
    for(const y of [.355,1.449])bars.cyl(x,y,0,.075,.074,.021,iron,10)
    bars.cyl(x,1.878,0,.015,.063,.179,iron,4)
    if(j===n)continue
    for(let i=1;i<12;i++){
      const u=x+i*p/12
      bars.box(u,.995,0,.022,1.474,.022,iron)
      bars.cyl(u,1.739,0,.003,.024,.084,iron,4)
      bars.cyl(u,1.701,0,.024,.024,.013,iron,7)
    }
    for(const k of sides)for(let i=1;i<=5;i++){
      const point=t=>[x+p/2+k*.72*Math.sin(t*pi/2),1.28-.53*Math.cos(t*pi/2),.022]
      bars.beam(...point((i-1)/5),...point(i/5),.04,iron)
    }
  }
}

export function school(){
  const f=run(-231,433,-257,438.47),depth=17.28
  const porch=face(f,0,3.21)
  porch.w=11.14
  entrance(porch)
  // The wicket openings are offset from the doors. Keep the whole
  // forecourt paved, leaving the old route across it unobstructed.
  for(const k of sides){
    flaggedPath(porch,k*4.33,.013,2.296,2.386,.095,.056)
    flaggedPath(f,k*8.214,.071,5.424,1.167,.079,.053)
  }
  flaggedPath(porch,0,.037,2.284,6.212,.086,.056)
  // School ground planting conjectural. Keep the light and the open
  // yard between the hall and the infants, and leave the east lane clear.
  standard(f,-17.164,-11.846,8.93,'lime',{spread:.71})
  for(let i=0;i<5;i++)shrub(f,-17.894,-5.31-i*.838,.928+i*.053)
  const span=11.6
  const core=face(f,0,-1.14)
  core.w=span
  const {rear}=streetRange({...schoolSpec,id:'st-thomas/school-hall',eaves:5.92,
    depth:depth-1.14,roof:{rise:3.26,cover:tile}},core)
  for(let i=-1;i<=1;i++)rear.opening({chamber:{station:rear.survey(i*3.45,0),use:'classroom'},id:'high-'+i,x:i*3.45,y:3.28,width:2.46,height:3.81,kind:'segmental',rise:.45,lights:4,rows:6})
  for(const k of sides){
    const wing=face(f,k*(f.w+span)/4,0)
    wing.w=(f.w-span)/2
    const {front,rear,ends}=streetRange({...schoolSpec,id:'st-thomas/classrooms-'+(k<0?'east':'west'),
      eaves:5.38,depth,wall:material('render','#c3af98'),roof:{rise:2.71,cover:tile},
      gableEnds:[k]},wing)
    for(const g of [front,rear]){
      for(const i of sides)g.opening({chamber:{station:g.survey(i*wing.w/4,0),use:'classroom'},id:'class-'+i,sill:false,x:i*wing.w/4,y:2.86,width:wing.w/2-.49,
        height:3.58,kind:'segmental',rise:.53,lights:4,rows:5})
      for(const i of sides)relievingArch(g,i*wing.w/4,4.12,wing.w/2-.462,.542,.231,true)
      rainwater(g,5.414,-g.w/2,g.w/2,[0])
      g.box(0,.211,.025,g.w,1.38,.13,red)
      g.box(0,1.016,.035,g.w,.102,.173,stone,0,0,.041)
    }
    for(let i=-2;i<=2;i++)ends[k].opening({chamber:{station:ends[k].survey(i*3.32,0),use:'classroom'},id:'side-'+i,x:i*3.32,y:2.91,width:2.31,height:3.29,kind:'fixed',lights:4,rows:5})
    stack(wing,k*2.39,7.82,-8.62,2,brick)
  }
  const south=face(f,0,-25.54,pi)
  south.w=23.48
  const back=streetRange({...schoolSpec,id:'st-thomas/infants',depth:7.28,eaves:4.56,
    roof:{rise:2.38,cover:tile}},south)
  for(let j=-3;j<=3;j++){
    if(j===2)back.front.door({id:'yard',x:6.4,width:1.53,height:2.5,paired:true})
    else back.front.opening({chamber:{station:back.front.survey(j*3.2,0),use:'classroom'},id:'yard-'+j,x:j*3.2,y:2.57,width:2.38,height:2.98,kind:'segmental',lights:4,rows:4})
  }
  rail(-262,433.05,-255.2,431.63)
  rail(-252.3,431,-236.65,427.77)
  rail(-233.45,427.1,-226.7,425.7)
  rail(-226.7,425.7,-219.86,459.9)
}
