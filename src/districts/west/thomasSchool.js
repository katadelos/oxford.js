import {gableFace,wallInfill} from '../../architecture/gable.js'
import {Color,Vector3} from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {schoolWindow} from '../../architecture/masonry/schoolWindows.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {ridgeLight} from '../../architecture/roofs/leadRoof.js'
import {panels} from '../../core/facade.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {face,run,sides,groundLevel,gradedSill,pi,iron,cream,wall} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {archPath,section} from '../../architecture/profiles.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {carving} from '../../architecture/ornament/relief.js'
import {flaggedPath} from '../../landscape/townGarden.js'
import {standard,shrub} from '../../landscape/trees.js'
import {airBrick} from '../../architecture/terraceDetails.js'
import {relievingArch} from './thomasJoinery.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'

const plaster=material('render','#d6c6a9'),sand=material('ashlar','#cabb9f')
const red=material('brick','#ae5539'),stone='#ceba99',coping='#866048',tile='#724333'
const source='P. A. Robson, 1904. Oxford Heritage Walks IV p.5 (497 NS), POX0081074. Osney Lane Street View Jul 2023 and Mar 2026. Google Earth over -239,448 (plan and obliques).'
const schoolSpec={source,period:1910,wall:red,inferred:'The old arches of the classroom ranges are blocked today. Roof and opening positions from surviving fabric. Former glazing to the blind classroom arches, divisions, kitchen wing, planting and rail sections inferred.'}

// July 2023, entrance seen from Osney Lane. The wheel in the fan
// has a half hub and three radii. Each of the four spaces contains
// an inward arc, with a second fine bead following the arch.
function stairFan(front){
  const y=5.575,r=.608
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
  for(const u of [.25,.5,.75])bead([edge(u,.22),edge(u,.57)])
  for(let i=0;i<4;i++){
    const a=edge(i/4,.57),b=edge((i+1)/4,.57)
    bead(samples(12,t=>a.map((u,j)=>u+t*(b[j]-u)-Math.sin(pi*t)*edge((i+.5)/4,.124)[j])))
  }
}

// The little return curls in the brick gable come down on to a
// horizontal stone shelf at either side, directly above the oval keys.
function scroll(front,k){
  const work=carving(front,{x:k*3.965,y:6.479,z:.085,colour:'#9d5139',range:380})
  const curl=samples(38,t=>{
    const a=-.41+1.79*pi*t,r=.039+.252*t
    return [k*r*Math.cos(a),r*Math.sin(a),0]
  })
  work.tube(curl,.062,{section:[[-1,-.32],[1,-.32],[1,.42],[.86,.71],[.68,.74],[.53,.94],[-.57,.94],[-1,.53]],caps:true})
  work.oval(0,0,.033,.048,.052,.041,12)
  const edge=carving(front,{x:k*2.374,y:6.831,z:.086,colour:'#8e4c38',range:380})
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
  const w=f.w,h=6.36,d=2.41,base=-1.18
  const b=building(f,{...schoolSpec,id:'st-thomas/school',width:w,depth:d,eaves:h,base,
    roof:{type:'gabled',rise:1.76,cover:tile}})
  // Open lobbies behind the two lettered hoods. The outer wall rises
  // above the little return roof on both flanks of the stair.
  f.box(0,(5.35+base)/2,-(d+.93)/2,w,5.35-base,d-.93,red)
  f.box(0,5.838,-.262,w,.998,.204,red)
  f.footprint(0,-d/2,w,d)
  f.obstacle(0,-(d+.93)/2,w,d-.93)
  const cuts=[]
  const front=b.elevation('front',f,{skin:true})
  const g=retain(front,'school-iron'),draw=mouldings(front,640),trace=stoneTrace(draw)
  const buff=new Color(stone),edge=new Color(coping),body=new Color(red.tint)
  const half=[[0,8.31],[.17,8.24],[.31,8.07],[2.5,6.92],[2.81,7.03],[3.01,6.76],
    [3.17,6.63],[3.48,6.52],[3.83,6.48],[4.15,6.54],[4.66,6.73],[4.92,6.75],
    [5.21,6.65],[5.44,6.47],[5.57,h]].map(([u,y])=>[u*w/11.14,y])
  const rim=[...half.slice(1).reverse().map(([x,y])=>[-x,y]),...half]
  const {vertices,pose}=wallInfill(front,red),point=new Vector3()
  stoneTrace((_,...points)=>{
    for(const p of points)point.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
  }).plane(body,0,rim)
  trace.plane(body,-.34,rim)
  trace.bevel(body,rim,0,rim,-.34)
  section(rim,[[0,-.39],[.112,-.39],[.126,.053],[0,.071]],(...p)=>draw(edge,...p))

  for(const k of sides){
    const x=k*3.477,width=1.367
    const sill=gradedSill(front,x,width,.123)
    cuts.push({left:x-width/2,right:x+width/2,bottom:base,head:2.719})
    front.door({id:k<0?'boys':'girls',x,z:-.831,width,sill,height:2.719-sill,
      kind:'glazed',paired:true,paint:'#273538',trim:'#53473d'})
    front.box(x,sill-.086,-.357,width,.167,.946,sand)
    for(const j of sides){
      const u=x+j*(width/2+.055)
      front.box(u,1.369,.058,.113,2.753,.164,stone)
      g.box(u-j*.047,1.417,.143,.019,2.649,.021,'#af966e')
      g.box(u-j*.026,1.417,.151,.012,2.649,.013,stone)
      g.box(x+j*.72,1.419,-.438,.091,2.585,.888,stone)
      for(const y of [.394,.847,1.331,1.843,2.322]){
        g.box(u,y,.143,.109,.007,.008,'#918268')
        g.box(x+j*.674,y,-.435,.004,.007,.874,'#93816f')
      }
      front.box(u,.237,.066,.178,.472,.238,stone)
      front.box(u,.476,.066,.191,.021,.251,stone)
    }
    front.box(x,2.72,-.42,width,.11,.933,stone)
    front.box(x,2.816,.044,1.671,.122,.194,stone)
    scroll(front,k)
    const hood=archPath(x,2.87,.65,.37,false)
    trace.plane(buff,.091,hood)
    section([[x-.81,2.86],...hood,[x+.81,2.86]],[[0,0],[0,.116],[.009,.145],[.024,.153],[.041,.153],[.05,.132],[.07,.134],[.077,.165],[.091,.171],[.114,.157],[.128,.073],[.141,.011]],(...p)=>draw(buff,...p))
    inscription(front,{text:k<0?'BOYS':'GIRLS',x,y:2.95,z:.096,height:.181,colour:'#835841'})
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
    front.box(x,6.15,.075,1.905,.163,.216,coping)
    front.box(k*2.164,3.54,.037,.436,7.59,.212,red)
    front.box(k*2.164,6.55,.011,.436,1.57,.482,red)
    for(const j of sides)front.box(k*2.164+j*.161,3.156,.142,.078,5.629,.074,red)
    front.box(k*2.164,5.751,.148,.484,.183,.229,coping)
    front.box(k*2.164,7.37,.01,.63,.154,.651,coping)
    revolve(front,edge,[[7.421,.216],[7.458,.216],[7.481,.141],[7.518,.118],[7.535,.169],
      [7.571,.189],[7.646,.201],[7.728,.178],[7.81,.136],[7.933,.071],[7.961,.068],
      [7.991,.08],[8.018,.033],[8.11,.012],[8.117,0]],{x:k*2.164,steps:20})
    const side=face(front,k*w/2,-d/2,k*pi/2)
    eavesGutter(side,d-.22,5.31,.143,.12*k)
    fallPipe(side,k*(d/2-.388),5.31,groundLevel(side,k*(d/2-.388)))
    side.box(.127*k,5.225,.034,d-.287,.217,.118,'#554031')
    for(let i=0;i<4;i++)side.box((i-1.5)*.478,5.069,.053,.124,.157,.144,sand)
    side.box(-k*(d/2-.189),5.762,.013,.186,1.17,.184,red)
  }
  panels(w,base,5.35,cuts,(x,y,v,h)=>{
    front.box(x,y,-.545,v,h,.77,red)
    if(y-h/2<0)front.obstacle(x,-.465,v,.93)
  })
  // The two brick courses follow the sloped return under the small hips.
  for(const k of sides){
    f.box(k*2.11,5.928,-d/2,.19,1.374,d-.38,red)
  }
  for(const i of [-1,0,1]){
    const x=i*1.352,w=i?.824:1.216
    // The deep transom bears on the brick jambs between two lights.
    front.opening({chamber:{station:front.survey(x,0),use:'landing'},id:'landing-'+i,sill:false,kind:'fixed',x,y:3.27,width:w,height:1.54,lights:i?2:3,rows:2})
    front.opening({chamber:{station:front.survey(x,0),use:'landing'},id:'stair-light-'+i,kind:'fixed',x,y:i?4.95:4.878,width:w,height:i?1.54:1.394,sill:false,lights:i?2:3,rows:2})
    front.box(x,2.456,.018,w+.156,.095,.196,stone,0,0,.062)
    g.box(x,2.409,.101,w+.152,.014,.017,coping)
    front.box(x,4.11,.038,w+.087,.149,.15,cream)
    if(!i){
      stairFan(front)
      section(archPath(0,5.575,.612,.612,false),[[0,0],[0,.088],[.041,.101],[.077,.076],[.249,.076],[.249,0]],(...p)=>draw(body,...p))
      section(archPath(0,5.575,.875,.875,false),[[0,.02],[0,.137],[.021,.142],[.041,.114],[.079,.115],[.094,.178],[.122,.178],[.139,.156],[.143,0]],(...p)=>draw(buff,...p))
      for(const k of sides){
        const u=k*.744
        g.box(u,5.994,.097,.249,.649,.216,stone)
        for(const [y,w,h] of [[5.688,.315,.067],[6.193,.312,.069],[6.26,.358,.079],[6.321,.429,.05]])
          g.box(u,y,.153,w,h,.283,stone)
        for(let j=-1;j<=1;j++)g.box(u+j*.092,6.143,.232,.066,.119,.107,'#c7b490')
      }
      trace.plane(buff,.124,[[-.084,6.284],[.084,6.284],[.143,6.576],[-.143,6.576]])
    }else{
      relievingArch(front,x,5.724,.829,.132,.204)
      section(archPath(x,5.957,.455,.123,false),[[0,0],[0,.079],[.022,.087],[.058,.061],[.067,0]],(...p)=>draw(buff,...p))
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
    front.opening({chamber:{station:front.survey(k*1.35,0),use:'classroom'},id:'low-'+k,x:k*1.35,y:1.009,width:.819,height:.778,kind:'segmental',rise:.134,rows:1,lights:2,bars:0})
    relievingArch(front,1.35*k,1.268,.831,.136,.244)
    g.box(1.35*k,1.681,.068,1.02,.072,.157,stone)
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
      const point=t=>[x+p/2+k*p/3*Math.sin(t*pi/2),1.28-.53*Math.cos(t*pi/2),.022]
      bars.beam(...point((i-1)/5),...point(i/5),.04,iron)
    }
  }
}

// Osney Lane. The little cross range has a two-storey gable in the end
// of each return. Beyond that are six tall arches, paired by the flues
// rather than evenly spaced (Earth from E and W, Street View from
// -224.18,416.03 and -259.17,423.05). Keep the tall sill above the desks.
const rise=2.597,eaves=5.372,depth=19.946,porchWidth=8.712,bar=3.448
function skirt(g,height=1.397){
  g.course({y:height/2-.37,height:height+.74,depth:.146,z:-.039,material:red})
  g.course({y:.112,height:.149,depth:.146,z:-.035,material:material('brick','#783a2c')})
}

function ledge(faces){
  const belt=perimeter(faces,{closed:false})
  belt.moulding({y:.112,colour:'#783a2c',profile:[[0,-.074],[.048,-.074],[.048,.067],[.038,.074],[0,.074]]})
  belt.moulding({y:1.397,colour:sand,profile:[
    [0,-.093],[.071,-.093],[.078,-.084],[.085,-.084],[.091,-.093],
    [.113,-.093],[.117,-.089],[.117,-.033],[0,0]]})
}

function fascia(g,y,from,to,outlets){
  const w=to-from,u=(to+from)/2
  g.box(u,y-.071,.018,w,.146,.127,'#604633')
  g.box(u,y-.158,.034,w,.054,.105,sand)
  g.box(u,y-.196,.016,w,.032,.091,sand)
  eavesGutter(g,w,y,.155,u)
  for(const x of outlets)fallPipe(g,x,y,groundLevel(g,x))
}

function classrooms(f,k){
  const east=k<0,a=f.w/2,span=a-porchWidth/2
  const body=face(f,k*(a-span/2),0)
  const b=building(body,{...schoolSpec,id:'st-thomas/classrooms-'+(east?'east':'west'),
    width:span,depth,eaves,wall:plaster,base:-1.23,roof:{type:'hipped',rise,cover:tile}})
  const front=b.elevation('front',body,{skin:true})
  for(const j of sides){
    const x=j*span*.245
    schoolWindow(front,{id:'class-'+j,x,width:span*.412,spring:4.353,rise:.405,stone:sand,sill:false})
    airBrick(front,x,.573,.102)
  }
  skirt(front)
  fascia(front,eaves+.019,-span/2,span/2,[k*(span/2-.148),0])
  front.box(k*(span/2-.045),2.62,.053,.163,5.518,.167,plaster)
  const end=face(f,k*a,-bar/2,k*pi/2)
  gableFace(end,{width:bar,base:-1.23,eaves,rise:1.105,wall:plaster})
  const gable=b.elevation('end-gable',end,{width:bar,top:eaves+1.105})
  for(const [j,y] of [1.46,3.949].entries())
    schoolWindow(gable,{id:'transom-'+j,x:0,width:1.792,base:y,spring:y+1.507,
      rise:.322,lights:2,rows:2,stone:material('ashlar',j?'#c07956':'#c3ab8e')})
  skirt(gable)
  for(const j of sides){
    gable.beam(j*bar/2,5.438,.054,0,6.548,.054,.179,plaster)
    gable.beam(j*(bar/2+.105),5.454,.082,0,6.634,.082,.084,sand)
    gable.box(j*(bar/2-.052),5.318,.021,.269,.274,.219,sand)
    gable.box(j*(bar/2-.052),5.463,.038,.328,.037,.263,coping)
  }
  const length=depth-bar
  const side=b.elevation('outer',face(f,k*a,-bar-length/2,k*pi/2),{width:length,skin:true})
  for(let j=0;j<3;j++){
    const centre=(j-1)*length/3
    for(const hand of sides){
      const x=centre+hand*1.172
      schoolWindow(side,{x,width:1.668,id:'side-'+j+'-'+hand,base:1.421,spring:4.533,
        rise:.293,lights:2,panes:2,rows:3})
      airBrick(side,x,.431)
    }
  }
  skirt(side)
  fascia(side,eaves+.022,-length/2,length/2,[-length/6,length/6])
  for(const j of sides){
    const x=j*length/6
    side.box(x,2.633,.019,.443,5.533,.16,plaster)
    side.box(x,.673,.13,.437,1.398,.097,red)
    side.box(x,1.373,.109,.474,.089,.19,sand)
  }
  return [front,gable,side]
}

// The large rear light belongs to the playground gable. In the two
// flanking rooms the central light rises above its neighbours into a
// small dormer. The lower roofs return past the classroom walls.
function playgroundFront(f,wings,classroom){
  const width=26.338,d=7.145,h=3.495,peak=1.923,base=-1.31
  const south=face(f,0,-depth-d,pi),r=width/2
  const model=building(south,{...schoolSpec,id:'st-thomas/infants',wall:plaster,width,
    depth:d,eaves:h,base,roof:{type:'hipped',rise:peak,cover:tile}})
  south.box(0,(base+h)/2,-d/2,width-.32,h-base,d-.32,plaster)
  south.block(0,-d/2,width,d)
  wings.push({z:-depth-d/2,width:width+.302,y:h+.054,depth:d+.322,rise:peak,hip:3.111})
  const span=7.164,centre=face(south,0,.74)
  const height=5.102
  centre.box(0,(base+height)/2,-.994,span-.32,height-base,1.668,plaster)
  centre.block(0,-.37,span,.74)
  gableFace(centre,{base,width:span,eaves:height,rise:2.084,wall:plaster})
  const g=model.elevation('playground-gable',centre,{width:span,top:height+2.084})
  for(const k of sides){
    const x=k*2.19
    schoolWindow(g,{id:'flank-'+k,x,width:1.205,spring:4.481,base:1.419,rise:.213})
    centre.box(k*(span/2-.08),(height+base)/2,-.492,.16,height-base,.662,plaster)
    centre.beam(0,height+2.207,.029,k*(span/2+.13),height+.042,.029,.137,sand)
  }
  schoolWindow(g,{id:'great-light',x:0,width:2.005,spring:4.769,base:2.547,rise:.794,lights:3,panes:2})
  g.door({id:'yard',x:0,width:1.61,height:2.316,sill:gradedSill(g,0,1.61,.1),
    kind:'glazed',paint:'#4b554c',paired:true})
  flaggedPath(g,0,.038,2.63,2.158,.081,.05)
  skirt(g)
  ledge([g])
  wings.push({width:d+2.743,z:-depth-d-.873+(d+2.743)/2,y:height+.07,yaw:pi/2,hip:[3.61,0],
    depth:span+.219,rise:2.154})
  for(const k of sides){
    const shoulder=(width-span)/2
    const plane=face(south,k*(span+shoulder)/2,0)
    const row=model.elevation('back-'+k,plane,{width:shoulder,skin:true})
    for(const j of sides){
      const x=-2.166*k+j*1.672
      schoolWindow(row,{id:'low-'+j,x,width:1.286,base:1.401,spring:2.951,rise:.146,rows:2})
    }
    const x=-2.166*k,w=1.853
    row.aperture({x,width:w,top:h,base:1.213,part:'tall'})
    const dormer=face(plane,x,0)
    gableFace(dormer,{base:1.213,width:w,eaves:4.212,rise:.961,wall:plaster})
    const light=model.elevation('higher-'+k,dormer,{width:w,base:1.213,top:5.173})
    schoolWindow(light,{id:'tall',x:0,width:1.379,spring:3.964,base:1.421,rise:.263,lights:2})
    wings.push({x:-k*(span/2+shoulder/2-2.166),z:-depth-d+1.588,width:3.54,
      depth:w+.259,yaw:pi/2,y:4.243,rise:1.014,hip:[.886,0]})
    for(const j of sides)dormer.box(j*(w/2-.059),3.813,-.461,.119,.84,.922,plaster)
    const u=k*3.041
    if(k>0)row.door({id:'cloakroom',x:u,width:1.028,height:2.197,paint:'#53554a',kind:'boarded'})
    else schoolWindow(row,{id:'low',x:u,width:1.732,base:1.399,spring:2.662,rise:.154,rows:2})
    skirt(row)
    fascia(row,h+.014,-shoulder/2,x-w/2,k>0?[]:[-3.14])
    fascia(row,h+.014,x+w/2,shoulder/2,k<0?[]:[3.14])
    const side=model.elevation('return-'+k,face(south,k*r,-d/2,k*pi/2),{width:d-.32,skin:true})
    for(const j of sides)
      schoolWindow(side,{id:'cloak-'+j,x:j*1.458,width:1.774,base:1.689,spring:2.907,rise:.219,rows:2})
    skirt(side)
    fascia(side,h+.014,-d/2,d/2,[k*(d/2-.23)])
    const back=model.elevation('north-'+k,face(f,-k*(f.w+width)/4,-depth),{width:r-f.w/2,skin:true})
    back.door({id:'service',x:.14*k,width:1.382,height:2.074,paint:'#484640',kind:'boarded',paired:true,
      fanlight:'square',fanHeight:.373})
    skirt(back)
    fascia(back,h+.014,-back.w/2,back.w/2,[])
    const strip=[...classroom[-k],back,side,row]
    ledge(k<0?strip:strip.reverse())
  }
}

// Two long hips drain into the narrower glazed ridge over the corridor.
// Each pair of windows sits between two stacks. Survey obliques show
// short paired flues on the four inner breasts and taller ones where
// the cross ranges meet. Tie the weathering round each separate cut.
function covering(f,wings){
  const a=f.w/2,out=.151,halfLight=1.378
  const opening=[],ridge=(a+out+halfLight)/2
  const colour=material('tile','#795042')
  wings.push({width:f.w-.113,z:-bar/2,y:eaves+.078,rise:1.105,depth:bar+.232},
    {width:4.22,depth:porchWidth+.288,z:-.016,yaw:pi/2,y:5.345,rise:2.685})
  // Above the return eaves the stepped parapet hides the cut edges
  // of the porch slopes. There is no level strip above either door.
  for(const k of sides){
    wings.push({x:k*ridge,z:-(bar+depth)/2,width:depth-bar+.838,
      depth:a+out-halfLight,yaw:pi/2,y:eaves+.059,rise,hip:[3.12,3.18]})
    for(let i=0;i<4;i++){
      const outer=i===0||i===3,x=k*(outer?4.68:3.596),z=-bar-(depth-bar)*i/3
      const top=outer?8.371:7.907,w=outer?1.156:.83,d=outer?.623:.704
      f.box(x,(top+4.861)/2,z,w,top-4.861,d,red)
      for(const [offset,width,h] of [[-.214,.029,.068],[-.136,.051,.089],[-.057,.068,.061],[.011,.089,.084]])
        f.box(x,top+offset,z,w+2*width,h,d+2*width,offset>0?sand:red)
      for(const j of sides){
        const u=x+j*w*.231
        f.cyl(u,top+.058,z,.128,.139,.037,'#3b2b24',17)
        if(outer)revolve(f,new Color('#a0583b'),
          [[0,.157],[.074,.162],[.094,.151],[.357,.134],[.383,.151],[.429,.151],[.436,.115],[0,.117]]
            .map(([y,r])=>[top+.051+y,r]),{x:u,z,steps:21})
      }
      opening.push({plan:roofFootprint({x,z,width:w,depth:d}),upstand:.172,apron:.23})
    }
  }
  const light=face(f,0,0,pi/2)
  const stride=(depth-bar)/3
  // The side curbs and timber gutters run continuously over the
  // interrupted glazing, including each tiled length in between.
  for(const k of sides){
    f.box(k*halfLight,5.422,-(bar+depth)/2,.167,.236,depth-bar,'#59534c')
    f.box(k*(halfLight-.058),5.565,-(bar+depth)/2,.054,.052,depth-bar,'#8c8575')
  }
  const y=eaves+.059,cap=.299
  for(let i=0;i<3;i++){
    const p=bar+(i+.5)*stride,width=i===1?3.112:2.676
    ridgeLight(light,{x:p,z:0,y,width,depth:halfLight*2,rise:.871,upstand:cap,
      bars:i===1?9:8,colour:'#73746c',glass:'#819192'})
    for(const k of sides){
      light.box(p,y+cap*.5,k*(halfLight-.043),width,cap,.091,'#716f62')
      light.box(p,y+cap,k*halfLight,width,.067,.116,'#77736b')
      light.box(p,y+cap+.43,k*halfLight/2,width,.035,.06,'#ada993')
    }
    opening.push({plan:roofFootprint({x:0,z:-p,width:halfLight*2,depth:width})})
  }
  wings.push({z:-(bar+depth)/2,width:depth-bar+2.81,depth:2*halfLight,yaw:pi/2,y,rise:1.084})
  roofPlanes(f,{wings,openings:opening,colour,valleyWidth:.284,thickness:.117})
}

function playground(f){
  // POX0081074 shows the long yard running past the back of the
  // school. Separate the return under the windows from the playspace.
  const point=(x,z)=>f.survey(x,z)
  const west=18.32,east=-16.68,gate=5.946
  parcel([[east,gate],[west,gate],[west,-38],[east,-38]].map(p=>point(...p)),gravel)
  const bar=(a,b)=>rail(...point(a,gate),...point(b,gate))
  bar(east,-6.723)
  bar(-5.034,5.034)
  bar(6.723,west)
  const gatepost=retain(f,'gate-stop')
  for(const k of sides){
    const x=k*5.878
    flaggedPath(f,k*8.402,3.861,5.271,2.513,.083,.089)
    flaggedPath(f,k*5.394,2.41,gate,3.501,.087,.091)
    for(const j of sides){
      const u=x+j*.844
      const h=groundLevel(f,u,gate)
      gatepost.box(u,h+.363,gate,.098,1.586,.104,iron)
      for(const y of [.516,1.398]){
        gatepost.cyl(u,h+y,gate+.058,.039,.039,.13,iron,12)
        gatepost.box(u,h+y,gate+.056,.142,.031,.112,iron)
      }
    }
    flaggedPath(f,k*10.5,-19.921,gate-.05,1.682,.065,.075)
    const n=k<0?east:west
    rail(...point(n,gate),...point(n,-8.58))
    wall(...point(n,-8.58),...point(n,-38),1.405,red)
    wall(...point(n,-38),...point(k*1.114,-38),1.405,red)
    const trees=k<0?[-3.52,-12.153,-34]:[-9.956,-32.67]
    for(const [i,z] of trees.entries()){
      const x=n-k*1.866
      standard(f,x,z,8.317+i*.843,i?'lime':'maple',{spread:.69})
      for(let j=-2;j<=2;j++)if(j)shrub(f,x+k*(j%2)*.539,z+j*.749,.836+j*.084)
    }
  }
  flaggedPath(f,0,2.41,gate,7.287,.087,.091)
}

export function school(){
  // The street face measures about 19 m between the two little
  // parapeted gables. Only the broad rear wing occupies the full
  // width. Keep one unbroken floor behind both entrance lobbies.
  const f=run(-234.19,433.136,-252.854,437.019)
  const porch=face(f,0,2.41)
  porch.w=porchWidth
  entrance(porch)
  const wings=[]
  const b=building(f,{...schoolSpec,id:'st-thomas/school-hall',eaves,
    width:porchWidth,depth,base:-1.23,roof:{type:'pitched',rise,cover:tile}})
  f.block(0,-depth/2,f.w,depth)
  f.box(0,(eaves-1.23)/2,-(depth+.16)/2,f.w-.32,eaves+1.23,depth-.16,plaster)
  b.elevation('link',f,{skin:true})
  const classroom={}
  for(const k of sides)classroom[k]=classrooms(f,k)
  playgroundFront(f,wings,classroom)
  covering(f,wings)
  playground(f)
}
