import {Color} from 'three'
import {gableFace} from '../architecture/gable.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {placed,retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {archPath} from '../architecture/profiles.js'
import {hoodMould} from '../architecture/hood.js'

const axis=-28.41,r=5.49,west=4.06,end=28.87,eaves=16.3,ridge=25.58
const stone=material('ashlar','#cdb995'),trim='#ddcba8',shade='#a7906c',slate='#606467'
const ash=new Color(stone.tint),edge=new Color(trim),reveal=new Color(shade)
const bay=(end-west)/6

// Each cusp is the intersection of two neighbouring lobes. Keep a
// common radius for all arcs, including the lobes below the spring.
function foil(x,y,r,n,turn=0){
  const half=pi/n,centre=r/(1.025+Math.sin(half)),rad=r-centre
  const count=7,result=[]
  for(let j=0;j<n;j++)for(let i=0;i<count;i++){
    const t=2*pi*j/n+turn,a=(2*i/count-1)*half
    const d=centre*Math.cos(a)+Math.sqrt(Math.max(0,rad**2-(centre*Math.sin(a))**2))
    result.push([x+d*Math.sin(t+a),y+d*Math.cos(t+a)])
  }
  return result
}

// The Choir of Exeter College, 700th anniversary programme p.10.
// Set out the south heads from the photograph in its own plane, with
// the capitals at 0. Three separate cinquefoils alternate with a single
// circumscribing ring and trefoils in the two flanking sub-arches.
function head(ring,base){
  const holes=[]
  for(const k of [-1,0,1]){
    const x=k*49,h=k?39:53
    const side=[[22,0],[21,8],[18,15],[13,19],[14,24],[12,29],[8,33],[0,39]]
    const light=side.map(([u,v])=>[u,v*h/39])
    holes.push([[x-22,base],...light.map(([u,v])=>[x-u,v]),
      ...light.slice(0,-1).reverse().map(([u,v])=>[x+u,v]),[x+22,base]])
  }
  if(ring){
    for(const k of sides){
      holes.push(foil(49*k,52,16.3,3))
      holes.push([[24,17],[31,33],[32,44],[25,54],[14,49]].map(([u,v])=>[u*k,v]))
    }
    holes.push(foil(0,125,20,3))
    for(const k of sides)holes.push(foil(22*k,88,20,3))
    holes.push([[-10,102],[10,102],[0,90]],[[-8,70],[0,79],[8,70]])
  }else{
    for(const k of sides){
      holes.push(foil(k*31,76,27,5))
      holes.push([[24,18],[32,37],[43,45],[26,48],[17,51],[13,47]].map(([u,v])=>[u*k,v]))
      holes.push([[k*41,103],[k*29,105],[k*30,117]])
    }
    holes.push(foil(0,126,26,5),[[0,86],[12,100],[-12,100]])
  }
  if(!ring)holes.push([[-8,59],[0,56],[8,59],[0,65]])
  return holes
}

function pierce(trace,path,holes,z=-.21){
  trace.plane(ash,z,path,holes)
  for(const h of holes){
    const arris=insetContour(h,.033)
    trace.bevel(edge,h,z,arris,z-.046)
    trace.bevel(reveal,arris,z-.046,arris,z-.162)
  }
}

function glass(f,x,id,scale,ring,windows,placement,sill=4.88){
  const spring=11.72,unit=scale/166
  const top=spring+173*unit
  f.opening({id,x,y:(top+sill)/2,width:scale,height:top-sill,rise:173*unit,
    kind:'tracery',lights:3,bars:0,sill:false},()=>{
    f.box(x,(top+sill)/2,-.4,scale,top-sill,.056,material('glass','#29353e'))
  })
  const key=[scale,ring,sill].join('/')
  if(!windows.has(key))windows.set(key,{scale,ring,sill,placements:[]})
  windows.get(key).placements.push(placement)
  const caps=retain(f,'scott-capitals')
  for(const k of sides){
    const u=x+k*24.5*unit
    caps.cyl(u,spring,-.21,.087,.051,.104,trim,8)
    caps.cyl(u,spring+.062,-.21,.092,.092,.041,trim,8)
  }
  for(let y=spring-.39;y>sill+.24;y-=.77)f.box(x,y,-.355,scale*.86,.034,.028,'#222527')
}

// Group by measured opening, including the raised portal sill, so the
// carving is stored only once per pattern across both faces of the nave.
function barwork(f,{scale,ring,sill}){
  const spring=11.72,unit=scale/166,point=([a,b])=>[a*unit,spring+b*unit]
  const top=spring+173*unit
  const trace=stoneTrace(mouldings(f,640))
  function arch(d){
    const w=83-d
    return [[-w,(sill-spring)/unit+d],...archPath(0,30,w,143-d,true,11),
      [w,(sill-spring)/unit+d]].map(point)
  }
  const mouth=arch(0),throat=arch(4),field=arch(10)
  for(const k of sides){
    const arc=mouth.slice(1,-1).filter(([a])=>a*k>=0)
    trace.plane(ash,0,[...arc,[k*scale/2,top]])
  }
  trace.bevel(edge,mouth,0,throat,-.058)
  trace.bevel(reveal,throat,-.058,throat,-.146)
  trace.bevel(edge,throat,-.146,field,-.21)
  pierce(trace,field,head(ring,(sill-spring)/unit+13).map(p=>p.map(point)))
  const rings=ring?[[0,104,46]]:[[-31,76,29.2],[31,76,29.2],[0,126,28.7]]
  for(const [u,v,t] of rings){
    const path=d=>wheel(u*unit,spring+v*unit,(t+d)*unit,28)
    trace.bevel(edge,path(-1.5),-.21,path(0),-.147)
    trace.bevel(ash,path(0),-.147,path(1.5),-.21)
  }
  hoodMould(f,{x:0,spring:spring+30*unit,radius:scale/2+.058,rise:top-spring-30*unit+.093,pointed:true,thickness:.128})
}

function wheel(x,y,r,n=40){
  return Array.from({length:n},(_,i)=>{
    const a=2*pi*i/n
    return [x+r*Math.sin(a),y+r*Math.cos(a)]
  })
}

// Eight bifid petals, not eight lancets. Compare the cover of Exeter's
// Organ Festschrift with the early photograph of the first organ (fig. 3).
function westRose(f){
  const y=15.89,w=2.19
  const trace=stoneTrace(mouldings(f,640)),holes=[foil(0,y,.299,4)]
  for(let i=0;i<8;i++){
    const a=i*pi/4,c=Math.cos(a),s=Math.sin(a)
    const lobe=[[0,.54],[.11,.57],[.17,.67],[.44,1.41],[.48,1.53],
      [.432,1.632],[.499,1.708],[.5,1.816],[.46,1.917],[.353,1.984],
      [.219,1.98],[.132,1.936],[.077,1.818],[0,1.762]]
    holes.push([...lobe,...lobe.slice(1,-1).reverse().map(([u,v])=>[-u,v])]
      .map(([u,v])=>[u*c+v*s,y+v*c-u*s]))
  }
  f.opening({id:'rose',x:0,y,width:2*w,height:2*w,kind:'tracery',rise:w,bars:0,sill:false},()=>{
    f.box(0,y,-.4,2*w,2*w,.056,material('glass','#30415a'))
  })
  const mouth=wheel(0,y,w,72),ring=wheel(0,y,2.12,72)
  for(let j=0;j<4;j++){
    const quadrant=mouth.concat([mouth[0]]).slice(18*j,18*j+19)
    trace.plane(ash,0,[...quadrant,[j<2?w:-w,y+(j===1||j===2?-w:w)]])
  }
  trace.bevel(edge,mouth,0,ring,-.21)
  pierce(trace,ring,holes)
  trace.bevel(ash,wheel(0,y,2.46,72),-.018,wheel(0,y,2.38,72),.134)
  trace.bevel(edge,wheel(0,y,2.38,72),.134,wheel(0,y,2.29,72),.134)
  trace.bevel(reveal,wheel(0,y,2.29,72),.134,mouth,0)
  trace.bevel(edge,wheel(0,y,.49),-.21,wheel(0,y,.45),-.119)
  trace.bevel(ash,wheel(0,y,.45),-.119,wheel(0,y,.385),-.21)
}

// A narrow solid strip against the steep roof. Cut the string of
// quatrefoils right through, even above the short sanctuary chords.
function courses(f,n,mitres){
  for(const [y,h,d] of [[.21,1.02,.254],[.82,.21,.23],[1.24,.102,.165],
    [1.51,.145,.222],[4.39,.19,.327],[4.56,.19,.238],[4.74,.16,.133]])
    f.moulding({y,mitres,colour:stone,profile:[[-.026,-h/2],[d-.035,-h/2],[d-.035,h*.22],[d-.103,h/2],[-.026,h/2]]})
  const w=f.w/2
  f.box(0,15.74,.052,f.w,.184,.303,shade)
  f.box(0,16.11,.042,f.w,.21,.395,stone)
  const trace=stoneTrace(mouldings(f,380))
  const outline=[[-w,16.2],[-w,16.81],[w,16.81],[w,16.2]]
  const holes=Array.from({length:n},(_,i)=>foil((i+.5)*f.w/n-w,16.51,.242,4,pi/4))
  trace.plane(ash,.188,outline,holes)
  trace.plane(reveal,-.03,outline,holes)
  for(const h of holes)trace.bevel(reveal,h,.188,h,-.03)
  f.box(0,16.88,.068,f.w+.082,.158,.334,trim)
  for(let i=0;i<n;i++)f.box((i+.5)*f.w/n-w,15.933,.13,.16,.27,.256,stone)
}

// The east photograph resolves a small gabled canopy sitting on a
// polygonal drum. The standing figures stand in front of the pier,
// each on its own projecting corbel, in shadow beneath the drum.
function canopy(f){
  const z=.909
  f.cyl(0,15.62,z,.448,.328,.243,stone,8)
  f.cyl(0,15.79,z,.472,.474,.113,trim,8)
  f.cyl(0,16.07,z,.391,.391,.498,shade,8)
  f.cyl(0,16.38,z,.484,.419,.145,stone,8)
  for(let j=-2;j<=2;j++){
    const x=.39*Math.sin(j*.675),u=z+.39*Math.cos(j*.675)
    f.cyl(x,16.073,u,.039,.039,.508,trim,6)
    f.cyl(x,15.523,u,.091,.014,.253,stone,6)
  }
  f.gable(0,16.42,.743,1.267,1.184,1.023,stone,pi/2)
  for(const k of sides){
    f.beam(k*.534,16.39,1.362,0,17.61,1.362,.097,trim)
    for(let i=0;i<3;i++)f.ball(k*(.507-.135*i),16.603+i*.307,1.366,.099,.105,.109,stone)
  }
  f.ball(0,16.83,1.386,.118,.127,.121,shade)
  f.cyl(0,17.73,1.342,.057,.099,.396,stone,6)
  f.cyl(0,17.79,1.342,.173,.091,.123,trim,6)
  f.cyl(0,17.992,1.342,.021,.106,.243,stone,6)
}

function buttress(b,pierGroups,x,z,yaw,id,apostle){
  const plane=face(b,x,z,yaw)
  const f=retain(plane,'scott-pier')
  f.block(0,.692,1.02,1.415)
  let bottom=-.85
  for(const [top,w,d] of [[.74,1.17,1.505],[1.54,1.07,1.417],[4.5,1.01,1.372],
    [8.3,.925,1.231],[12.36,.848,1.09],[15.78,.824,.705],[16.56,.836,.728]]){
    f.box(0,(bottom+top)/2,(d-.18)/2,w,top-bottom,d+.18,stone)
    f.box(0,top-.119,(d-.04)/2,w+.06,.125,d+.145,trim)
    f.box(0,top-.016,d-.109,w,.118,.351,stone,0,0,.461)
    bottom=top
  }
  if(apostle){
    f.cyl(0,12.693,.938,.403,.121,.701,stone,8)
    f.cyl(0,13.089,.938,.412,.399,.145,trim,8)
    f.cyl(0,13.213,.938,.314,.368,.121,stone,8)
    f.box(0,13.158,.791,.624,.216,.997,stone)
    f.box(0,12.687,.771,.368,.768,.546,stone)
    pierGroups[id%4].push({x,z,yaw})
  }
  canopy(f)
}

function tower(b){
  const t=retain(face(b,3.786,-23.947),'scott-stair')
  t.cyl(0,8.723,0,.988,.988,19.119,stone,8,0,0,pi/8)
  t.block(0,0,1.775,1.775)
  for(const y of [1.45,4.56,9.35,16.1,18.02,18.53])t.cyl(0,y,0,1.071,1.048,.156,trim,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    const f=face(t,.917*Math.sin(a),.917*Math.cos(a),a)
    if(i<3){
      for(const y of [6.71,11.65,15.06]){
        f.box(0,y+i*.585,.003,.138,.863,.037,'#403c37')
        f.box(0,y+i*.585-.463,.006,.236,.095,.156,trim)
      }
    }
    for(const k of sides)f.box(k*.195,18.319,-.038,.109,.405,.211,stone)
  }
  t.cyl(0,18.121,0,.876,.876,.129,slate,8)
}

function roof(b,points){
  const q=mouldings(b,1600),colour=new Color(slate)
  const apex=[end,ridge,axis]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],p=points[i]
    q(colour,[a[0],eaves,a[1]],[p[0],eaves,p[1]],apex)
    b.beam(a[0],eaves,a[1],...apex,.091,'#777774')
  }
  for(const k of sides){
    const z=axis+k*r
    q(colour,[west,eaves,z],[end,eaves,z],apex,[west,ridge,axis])
    b.beam(west,eaves,z,west,ridge+.121,axis,.231,trim)
  }
  b.beam(west,ridge,axis,...apex,.162,'#757372')
  const finial=retain(b,'scott-finial',380)
  for(const x of [west,end]){
    finial.cyl(x,ridge+.698,axis,.038,.089,1.46,'#4e4744',6)
    finial.ball(x,ridge+.338,axis,.162,.194,.162,'#a38149')
    finial.box(x,ridge+1.116,axis,.72,.087,.092,'#544c42')
  }
}

function apostle(plane,id){
  const k=id%2?1:-1
  const hands=[
    [[-.122,1.15,.226],[.16,.88,.203]],
    [[-.171,.974,.223],[.194,1.206,.185]],
    [[-.077,1.226,.224],[.072,1.23,.234]],
    [[-.227,.821,.134],[.088,1.134,.24]]
  ][id%4]
  drapedStatue(plane,{x:0,y:13.266,z:.99,height:2.032,twist:.138*k,bend:.029,
    shift:.036*k,step:.061*k,look:-.284*k,bow:.137,hands,cope:.917,folds:6,colour:'#ead9bb',range:185})
}

// OS 25-inch registered on the Turl gate. The 84 and 150 ft heights
// follow the Gazetteer dimensions inherited from the earlier survey.
// POX0119115 (1890–1900) counts six south bays including the portal.
// POX0333584 and POX0300763 confirm the iron flèche and staggered heads.
// Alden's Oxford Guide, Exeter, records twelve apostles and both founders.
// Only the southern and eastern niches are legible. The last position,
// northern pattern, individual poses and garment folds are inferred.
export function exeterChapel(s){
  const origin=[435.4,133.6],b=placed(s.level(...origin),...origin,.283,0)
  const nave=face(b,(west+end)/2,axis+r,0)
  const step=pi/5,w=2*r*Math.sin(step/2)
  const apse=Array.from({length:6},(_,i)=>[end+r*Math.sin(i*step),axis+r*Math.cos(i*step)])
  const outline=[[west,axis+r],...apse,[west,axis-r]]
  const model=building(nave,{id:'exeter/chapel',period:1913,width:end-west,depth:2*r,eaves,wall:stone,
    outline:outline.map(p=>b.survey(...p)),source:"POX0119115, POX0333584, POX0300763, Alden's Oxford Guide, Exeter College Organ Festschrift fig.3, Choir programme p.10.",
    inferred:'Northern elevation, portal carving, finials and poses.'})
  b.footprintPolygon(outline)
  b.obstacle((end+west)/2,axis,end-west,2*r)
  b.obstacle(end+2,axis,4,8)
  const windows=new Map()
  const pierGroups=[[],[],[],[]],corner=Math.tan(step/4),turn=Math.tan(step/2)
  for(const k of [1,-1]){
    const front=k>0
    const f=model.elevation(front?'south':'north',front?nave:face(b,(west+end)/2,axis-r,pi),{skin:true,base:-1})
    if(front){
      porch(f,-2.5*bay)
      f.part('fleche',{kind:'spire',x:-1.5*bay,y:34.71,z:-r,width:3.62,height:23.21})
    }
    courses(f,36,front?[0,corner]:[corner,0])
    for(let i=0;i<6;i++){
      const x=(i-2.5)*bay
      glass(f,x,'light-'+i,3.04,i%2===0,windows,
        {x:(west+end)/2+k*x,z:axis+k*r,yaw:front?0:pi},front&&!i?7.81:4.88)
      if(i){
        const u=x-bay/2
        buttress(b,pierGroups,(west+end)/2+k*u,axis+k*r,front?0:pi,i,front||i===1)
        if(front)f.part('apostle-'+i,{kind:'sculpture',x:u,y:14.33,z:.98,width:1.1,height:3})
      }
    }
  }
  const westWall=face(b,west,axis,-pi/2)
  gableFace(westWall,{width:2*r,base:-1,eaves,rise:ridge-eaves,wall:stone})
  westRose(model.elevation('west',westWall,{width:2*r,base:-1,top:ridge}))
  for(const [i,[x,z]] of apse.entries()){
    const a=i*step
    buttress(b,pierGroups,x,z,a+(i===0?step/4:i===5?-step/4:0),i+6,true)
    if(i===5)break
    const [u,v]=apse[i+1]
    const f=model.elevation('sanctuary-'+i,face(b,(x+u)/2,(z+v)/2,a+step/2),{width:w,skin:true,base:-1})
    f.obstacle(0,-.41,w,.82)
    courses(f,5,[i?turn:corner,i===4?corner:turn])
    glass(f,0,'light',2.6,i%2===1,windows,{x:(x+u)/2,z:(z+v)/2,yaw:a+step/2})
  }
  for(const item of windows.values())repeatRelief(b,item.placements,f=>barwork(f,item))
  pierGroups.forEach((group,id)=>repeatRelief(b,group,f=>apostle(f,id)))
  fleche(b)
  tower(b)
  roof(b,apse)
}

// POX0119115 shows the lattice skirt and open belfry. Tower-Exeter.jpg
// resolves the pairs of lights and folded seams running up the lead.
function fleche(b){
  // Keep the open belfry in the skyline with the shaft and cone.
  const f=retain(face(b,west+1.5*bay,axis),'scott-fleche',1600)
  const lead='#575355',fold='#827a70',back='#2f3033'
  f.cyl(0,24.96,0,1.587,1.587,5.51,lead,8)
  f.cyl(0,28.703,0,1.029,1.081,2.71,back,8)
  for(const y of [26.513,26.933,27.633,29.816,30.056])
    f.cyl(0,y,0,1.733,1.769,.159,fold,8)
  f.cyl(0,37.174,0,.065,1.587,14.61,lead,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4+pi/8
    const g=face(f,1.466*Math.sin(a),1.466*Math.cos(a),a)
    for(const k of sides)for(let j=0;j<6;j++){
      const y=23.34+j*.65
      g.beam(-.605*k,y,.006,.605*k,y+1.21,.006,.037,fold)
    }
    g.cyl(0,28.726,0,.053,.057,2.29,fold,6)
    for(const k of sides){
      g.beam(k*.304,29.632,0,0,29.273,0,.058,fold)
      g.beam(k*.304,29.632,0,k*.605,29.273,0,.058,fold)
      g.beam(k*.605,30.06,.012,0,31.726,.012,.095,fold)
    }
    g.gable(0,30.126,-.282,.471,1.509,1.197,lead,pi/2)
    g.cyl(0,30.626,.016,.231,.231,.127,fold,10,0,pi/2)
    g.cyl(0,30.626,.092,.157,.157,.051,back,10,0,pi/2)
    g.cyl(.607,28.711,0,.095,.094,2.877,fold,7)
    g.cyl(.607,30.818,0,.041,.158,1.665,lead,6)
    g.cyl(0,31.796,0,.031,.069,.401,fold,6)
    g.beam(.607,29.872,.012,0,44.47,-1.466,.067,fold)
  }
  for(let j=1;j<=14;j++){
    const h=.891*j,d=1.587-.1042*h
    f.cyl(0,29.86+h,0,d+.038,d+.047,.054,fold,8)
  }
  f.cyl(0,45.01,0,.036,.055,1.77,lead,8)
  f.ball(0,44.536,0,.187,.218,.187,'#ac8851')
  f.box(0,45.516,0,.945,.108,.084,lead)
}

// Alden records the subjects. The folds, hands, orientation of the two
// founders and disposition of Christ and Peter are interpretative.
function porch(f,x){
  f.part('portal',{x,y:3.86,z:.588,width:3.69,height:7.63,kind:'portal'})
  f.aperture({x,width:3.54,base:-.21,top:4.4})
  const p=retain(face(f,x,0),'scott-porch')
  p.box(0,2.014,-.068,3.54,4.77,.13,stone)
  p.box(0,3.676,.274,3.576,1.386,.663,stone)
  p.gable(0,4.346,.277,.661,3.022,3.576,stone,pi/2)
  p.box(0,.027,.513,2.563,.274,1.427,stone)
  p.box(0,.178,.41,2.35,.086,1.124,trim)
  p.box(0,1.65,.086,1.958,2.862,.211,material('wood','#493124'))
  for(const k of sides){
    for(let j=0;j<6;j++)p.box(k*(j+.5)*.163,1.645,.204,.153,2.839,.039,'#533625')
    for(const y of [.651,2.549]){
      p.box(k*.604,y,.242,.763,.074,.045,'#353036')
      p.cyl(k*.271,y,.267,.076,.076,.05,'#39333a',8,0,pi/2)
    }
    p.cyl(k*.135,1.362,.242,.08,.08,.102,'#73614b',10,0,pi/2)
    p.box(k*1.411,1.291,.293,.862,3.476,.823,stone)
    p.block(k*1.414,.364,.863,.853)
    const u=k*1.519
    p.box(u,.585,.788,.644,1.128,.538,stone)
    p.cyl(u,1.132,.941,.329,.265,.161,trim,8)
    p.box(u,1.208,.813,.558,.131,.656,stone)
    p.box(u,3.107,.782,.635,.149,.704,trim)
    p.gable(u,3.175,.782,.662,.672,.654,stone,pi/2)
    const hands=k<0?[[-.203,1.073,.203],[.154,1.286,.24]]:[[-.11,1.077,.227],[.088,1.082,.234]]
    const figure=drapedStatue(p,{x:u,y:1.272,z:.919,height:1.511,hands,step:.053*k,
      look:-k*.282,twist:-k*.15,bow:.105,folds:8,colour:'#dfcba6',range:185})
    if(k<0){
      const [a,h,d]=figure.onHead([0,1.671,.035])
      p.cyl(a,h+.082,d,.064,.141,.246,trim,5)
      const [grip,,z]=figure.hands[0]
      p.cyl(grip,2.072,z,.023,.025,1.491,trim,7)
      p.ball(grip,2.821,z,.069,.079,.052,stone)
    }else{
      p.cyl(u,2.758,.958,.116,.161,.118,stone,10)
      p.box(u,2.239,1.167,.198,.251,.059,trim)
    }
    p.beam(k*1.849,4.271,.68,0,7.451,.68,.139,trim)
    for(let j=0;j<7;j++)p.ball(k*(1.781-j*.241),4.473+j*.417,.691,.105,.116,.087,trim)
  }
  for(let i=0;i<3;i++){
    const q=face(p,0,.574+i*.044)
    hoodMould(q,{spring:3.066,radius:1.051+.094*i,rise:1.788+.178*i,
      pointed:true,drop:2.813,thickness:.132,colour:i===1?shade:trim})
  }
  // Recessed Charge to Peter above the paired leaves. Keep the bodies
  // in low relief and let the forearms converge below the archivolts.
  p.box(0,2.996,.43,2.046,.096,.609,stone)
  p.box(0,3.113,.623,2.051,.148,.218,trim)
  for(const k of sides){
    const h=k<0?1.186:.923
    drapedStatue(p,{x:k*.264,y:3.185,z:.641,height:h,compression:.304,folds:5,
      look:-k*.435,bow:-k*.121,twist:-k*.265,shift:-k*.06,colour:trim,range:90,
      hands:k<0?[[-.175,1.053,.185],[.387,1.081,.179]]:[[-.296,1.289,.233],[.041,1.148,.214]]})
  }
  const trace=stoneTrace(mouldings(p))
  const hole=foil(0,5.956,.423,4)
  trace.plane(reveal,.617,hole)
  trace.bevel(edge,hole,.617,hole,.748)
  trace.plane(ash,.748,wheel(0,5.956,.519),[hole])
  trace.bevel(edge,wheel(0,5.956,.519),.748,wheel(0,5.956,.547),.604)
  p.cyl(0,7.476,.676,.048,.094,.552,trim,6)
}
