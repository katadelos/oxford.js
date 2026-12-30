import {Color} from 'three'
import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {areaRail,bridgeDoor,gatePassage} from './hertfordWestGate.js'
import {staircase,urn} from './hertfordWestStair.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {samples,cap} from '../architecture/geometry/surfaces.js'
import {section,archPath} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {stoneBalustrade} from '../architecture/balustrade.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {pediment,entablature,sill} from '../architecture/classical/portico.js'
import {leadRolls} from '../architecture/roofs/leadwork.js'
import {carving,garland} from '../architecture/ornament/relief.js'
import {ovalFrame} from '../architecture/ornament/scrollwork.js'
import {boss} from '../architecture/ornament/sculpture.js'

// January 1914. Insall, Hertford College Library (2021) pls 8–9
// (1865 and 1915) for roofline and fenestration. Picture Oxon POX0120073
// and POX0077991 for the court, rising stair and fourth Venetian opening.
// Compare the built bays in Taunt POX0120030 (1904) with Jackson’s
// drawings (Insall pls 42–45), especially the inserted south door.
// Street View, Catte Street June 2015 (594.92,48.04) and June 2022
// (600.01,76.79) for the return, rustication, orders and bowed ends.
const source='OS 25-inch, Insall Library report pls 8–9 and 42–45, POX0120030/0120073/0077991/0122867, Catte Street Street View 2015/2022'
const bath='#d1bb94',white='#e0cea9',slate='#676b70',base=-1.85
const wall=material('ashlar',bath),dress=material('ashlar',white)
const trim=material('paint','#e7dabe'),glass=material('glass','#364145')
const stone=reliefColour(dress)
const band=profile(-.02).projection(.094).astragal(.011).fillet(.024).projection(.047)
  .drip(.018,.007).projection(.031).fillet(.077).weather(.19,.051).points
const cornice=profile(-.02).projection(.14).ovolo(.089,.095).projection(.048).drip(.02,.008)
  .projection(.039).fillet(.109).projection(-.014).fillet(.004).projection(.014)
  .fillet(.027).weather(.336,.075).points
function range(s,id,width,depth,eaves,plan,ids){
  const b=building(s,{id:'hertford/catte-'+id,width,depth,eaves,wall,base,period:1914,source,
    inferred:'Rear room divisions, stack sections, carving and roof slopes approximate.',
    outline:plan.map(p=>s.survey(...p))})
  const faces=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%plan.length]
    return b.elevation(ids[i],face(s,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),{width:Math.hypot(u-x,v-z),skin:true})
  })
  cap(mouldings(s,1600),new Color(slate),plan.map(([x,z])=>[x,eaves-.01,z]))
  return {b,faces}
}
function courses(faces,h){
  const ring=perimeter(faces)
  for(const y of [.43,4.16,4.61,h-.76,h-.32])ring.moulding({y,profile:y===h-.32?cornice:band,colour:white})
  for(let i=0;i<9;i++)ring.moulding({y:.79+i*.381,profile:[[-.01,0],[.014,.012],[.014,.029],[-.01,.04]],colour:'#ae9677',clearance:.055})
}
function roof(f,w,d,h,rise,hip,xs,z,setback=.34){
  const openings=xs.map(x=>({x,z,width:1.74,depth:.74}))
  roofPlanes(f,{wings:[{x:0,z:-d/2,y:h,width:w-2*setback,depth:d-2*setback,rise,hip}],colour:slate,thickness:.12,openings:openings.map(a=>({plan:roofFootprint(a),apron:.09,upstand:.14}))})
  for(const a of openings)roofStack(f,{...a,base:h-.08,shoulder:h+.72,sill:h+2.64,top:h+3.71,colour:new Color(bath)})
}
function sash(f,id,x,y,width,height,kind='sash',lights=3,rows=Math.max(2,Math.round(height/.51))){
  f.opening({id,x,y,width,height,kind,lights,rows,glass,trim,sill:dress})
}
function voussoirs(f,x,w,top,spread=.36){
  const t=stoneTrace(mouldings(f,540))
  for(let i=-3;i<=3;i++){
    const edge=u=>[x+u*w,top+.021]
    const crown=u=>[x+u*(w+2*spread),top+(i?.396:.462)]
    const a=(i-.484)/7,b=(i+.484)/7,d=i?.064:.095
    const p=[edge(a),edge(b),crown(b),crown(a)],c=i?reliefColour(wall):stone
    t.plane(c,d,p)
    t.bevel(c,p,d,p,-.01)
  }
}
function room(f,id,x,y,w,h){
  sash(f,id,x,y,w,h)
  const top=y+h/2
  if(y<4)voussoirs(f,x,w,top)
  else{
    const draw=mouldings(f,600),u=w/2+.015,v=top+.013
    const architrave=[[0,-.021],[0,.048],[.024,.048],[.032,.061],[.043,.061],[.043,.068],
      [.089,.068],[.093,.064],[.097,.064],[.101,.075],[.117,.09],[.132,.093],[.132,-.016]]
    section([[x-u,y-h/2],[x-u,v],[x+u,v],[x+u,y-h/2]],architrave,(...p)=>draw(stone,...p))
    if(y<8){
      entablature(face(f,x,0),{y:v+.118,width:w+.45,height:.208,depth:.236,colour:white})
      for(const k of sides)f.box(x+k*w*.43,y-h/2-.143,.049,.126,.14,.19,dress)
    }
  }
}
function door(f,x){
  f.door({id:'entry',x,width:1.29,height:2.62,fanlight:'round',fanHeight:.645})
  const draw=mouldings(f,680),y=2.74
  section(archPath(x,y,.694,.694,false),[[0,-.013],[0,.083],[.026,.097],[.033,.097],
    [.033,.104],[.092,.104],[.11,.125],[.154,.125],[.154,-.019]],(...p)=>draw(stone,...p))
  for(const k of sides){
    const u=x+k*.918
    f.box(u,.194,.143,.423,.41,.449,dress)
    entablature(face(f,u,0),{y:y-.159,width:.592,height:.193,depth:.321,colour:white})
  }
  columnRow(f,sides.map(k=>({x:x+k*.918,z:.165})),{base:.399,bearing:y-.159,
    radius:.124,order:'ionic',colour:bath,trim:white})
  f.box(x,3.531,.076,.179,.352,.241,dress)
}

// The two older wings have lower, pierced parapets interrupted by plain
// panel dies. Carry the same cap down the exposed ends (Insall 8,
// Taunt POX0120030). The blind panels and rear pitches are estimates.
function parapet(f,h,stations){
  stoneBalustrade(f,{stations,z:-.193,bed:()=>h,stone:wall,cap:dress,spacing:.336,pierWidth:.51,collision:false})
  for(const [i,x] of stations.entries()){
    const width=i&&i<stations.length-1?.926:.566
    f.box(x,h+.512,-.181,width,1.034,.409,wall)
    f.box(x,h+.511,.029,width-.198,.622,.042,dress)
    f.box(x,h+1.101,-.181,width+.072,.144,.481,dress)
  }
}
function corner(){
  const s=site(0,-9.04,609.3,45.25,pi/2-.16),w=21.06,d=11.82,r=2.04,h=11.39
  const arc=samples(10,t=>[r-r*Math.cos(t*pi/2),r*Math.sin(t*pi/2)-r])
  const {faces}=range(s,'corner',w,d,h,[[0,-d],...arc,[w,0],[w,-d]],
    ['lane',...arc.slice(1).map((_,i)=>'turn-'+i),'catte','south','court'])
  const lane=faces[0],front=faces.at(-3),rear=faces.at(-1)
  s.block((w+r)/2,-d/2,w-r,d)
  s.block(r/2,-(d+r)/2,r,d-r)
  s.obstacle(1.12,-1.12,1.62,1.62,pi/4)
  for(const [f,first,count,pitch] of [[front,4.07-(w+r)/2,6,2.89],[lane,-9.04+(r+d)/2,3,2.93],[rear,w/2-16.18,2,-2.94]]){
    for(let j=0;j<count;j++){
      for(const [y,width,height] of [[2.26,1.38,2.25],[6.38,1.39,2.21],[9.43,1.31,1.42]]){
        if(f===lane&&!j&&y<8)continue
        room(f,'room-'+j+'-'+Math.floor(y),first+j*pitch,y,width,height)
      }
    }
  }
  courses([bridgeDoor(lane,-9.04+(r+d)/2),...faces.slice(1)],h)
  parapet(front,h,[-9.17,-3.121,3.123,9.172])
  parapet(lane,h,[-4.559,.14,4.559])
  const turn=perimeter(faces.slice(1,-3),{closed:false})
  turn.moulding({y:h-.034,profile:[[-.391,0],[0,0],[0,1.058],[-.391,1.058]],colour:wall})
  turn.moulding({y:h+1.019,profile:[[-.442,0],[.056,0],[.056,.099],[-.442,.154]],colour:dress})
  const x=4.07+1.5*2.89-(w+r)/2
  downpipe(front,{path:[[x,h-.38,.272],[x,.2,.272]]})
  // Set the square gutter corner inside the curved parapet.
  const gutter=r-(r-.309)/Math.SQRT2
  roof(face(s,w/2,0),w,d,h,2.73,4.39,[6.9-w/2,15.74-w/2],-2.36,gutter)
}
function south(s){
  const w=20.29,d=8.79,h=11.59,a=w/2
  const {faces}=range(s,'south',w,d,h,[[-a,0],[a,0],[a,-d],[-a,-d]],['catte','south','court','north'])
  s.block(0,-d/2,w,d)
  for(const [i,f] of faces.slice(0,3).entries()){
    const n=i===1?3:6
    for(let j=0;j<n;j++){
      if(i===2&&(j===1||j===2))continue
      const x=(j-(n-1)/2)*(i===1?2.84:2.96)
      for(const [y,height] of [[2.23,2.48],[6.36,1.94],[9.39,1.36]]){
        if(!i&&!j&&y<4)door(f,x)
        else room(f,'room-'+j+'-'+Math.floor(y),x,y,1.38,height)
      }
    }
  }
  courses(faces,h)
  parapet(faces[0],h,[-9.828,-2.976,2.976,9.828])
  parapet(faces[1],h,[-4.061,0,4.061])
  for(const x of [-2.976,5.904])downpipe(faces[0],{path:[[x,h-.31,.24],[x,.17,.24]]})
  roof(s,w,d,h,2.53,4.04,[-2.93,5.86],-d/2)
}
export function hertfordWest(ground){
  corner()
  const s=site(0,0,605.82,79.52,1.398)
  gate(s)
  south(face(s,24.37/2+10.13,0))
}

// The same impost carries the little side lintels and springs the
// centre arch. The fourth court window has no Catte Street counterpart.
// Compare POX0122878 from inside the hall for the divided centre light.
function venetian(f,x,id){
  const y=6.36,h=2.61,r=.652,draw=mouldings(f,610)
  sash(f,id+'-fan',x,y+(h+r)/2,r*2,h+r,'fan',3,5)
  f.box(x,y-.127,.083,3.884,.098,.402,dress)
  sill(f,{x,y:y-.176,width:3.87,style:'georgian',colour:white})
  const axes=[]
  for(const k of sides){
    sash(f,id+'-side-'+k,x+k*1.323,y+h/2,.549,h,'sash',1,5)
    for(const u of [.866,1.76]){
      const a=x+k*u
      axes.push({x:a,z:.112})
      f.box(a,y+h/2,.026,.218,h,.142,wall)
    }
    entablature(face(f,x+k*1.313,0),{y:y+h-.012,width:1.25,depth:.267,height:.195,colour:white})
  }
  columnRow(f,axes,{base:y-.078,bearing:y+h-.012,radius:.105,order:'ionic',colour:bath,trim:white})
  section(archPath(x,y+h,r+.028,r+.028,false),[[0,-.01],[0,.075],[.015,.09],
    [.034,.096],[.072,.096],[.072,.113],[.083,.113],[.094,.109],[.098,.109],
    [.118,.141],[.143,.154],[.172,.154],[.172,-.017]],(...p)=>draw(stone,...p))
  carving(f,{x,y:y+h+r,z:.008,colour:white,range:540}).slab(
    [[-.076,-.057],[-.133,.347],[.133,.347],[.076,-.057]],0,.221,.012)
}
// Jackson's front elevation (Insall pl.43). Three faces between returns.
function bow(b,s,id){
  const r=2.295,h=11.97
  const w=2*r*Math.tan(pi/8),faces=[]
  for(let j=-1;j<=1;j++){
    const a=j*pi/4
    const f=b.elevation(id+'-'+(j+1),face(s,r*Math.sin(a),r*Math.cos(a),a),{width:w,top:h,skin:true})
    faces.push(f)
    sash(f,'room-2',0,2.289,1.243,2.073,'sash',3,4)
    voussoirs(f,0,1.243,3.326,.234)
    for(const y of [5.917,9.179])sash(f,'room-'+Math.floor(y),0,y,1.204,2.073)
    const panel=carving(f,{y:7.53,z:.017,colour:wall,range:570})
    panel.block(0,0,-.026,1.488,.946,.045,.01)
    ovalFrame(panel,.349,.348,.094)
    for(const k of sides){
      f.box(k*.515,7.53,.047,.388,.089,.087,dress)
      f.box(k*(w/2-.084),7.834,.027,.155,6.612,.162,dress)
      f.box(k*.624,4.054,.064,.122,.134,.106,dress)
    }
    garland(f,{width:2,drop:.525,count:9,size:.615,y:4.069,z:-.012,colour:white,range:425})
  }
  // The polygon breaks the host plane between two arrises. Return
  // the terminal facets to the host before running the mitred courses.
  for(const k of sides){
    const z=w/2-.533
    const end=face(s,k*r,.533+z/2,k*pi/2)
    const g=b.elevation(id+'-return-'+k,end,{width:z,top:h,skin:true})
    if(k<0)faces.unshift(g)
    else faces.push(g)
  }
  const parapet=perimeter(faces,{closed:false})
  parapet.moulding({y:h-.03,profile:[[-.285,0],[0,0],[0,.876],[-.285,.876]],colour:wall})
  parapet.moulding({y:h+.778,profile:[[-.321,0],[.071,0],[.071,.097],[-.321,.163]],colour:dress})
  const plan=[[-r,.533],[-r,w/2],[-w/2,r],[w/2,r],[r,w/2],[r,.533]]
  // Only the three exposed facets and the little returns occupy the
  // footway. The back half of the crossed strips is in the gate range.
  s.footprintPolygon(plan)
  for(let j=0;j<4;j++)s.obstacle(0,0,w,2*r,j*pi/4)
  const panels=[plan.map(([x,z])=>[x,h+.119-z*.031,z])]
  cap(mouldings(s,930),reliefColour('#777570','lead'),panels[0])
  leadRolls(s,{panels},{spacing:.566,radius:.016})
  return faces
}
function gate(s){
  const w=24.37,d=9.62,h=11.97,a=w/2,r=1.427
  const {b,faces}=range(s,'gate',w,d,h,[[-a,0],[a,0],[a,-d],[-a,-d]],['catte','south','court','north'])
  const [street,,court]=faces
  gatePassage(b,s,street,court,r,d,base)
  for(const f of [street,court]){
    for(const k of sides)room(f,'porter-'+k,k*4.57,2.379,1.632,2.032)
    const bays=f===street?[-4.713,0,4.713]:[-9.678,-4.8,0,4.8]
    bays.forEach((x,i)=>venetian(f,x,'hall-'+i))
  }
  const bows=[]
  for(const k of sides){
    s.block(k*(a+r)/2,-d/2,a-r,d)
    const x=k*9.726
    bows.push(bow(b,face(s,x,-.533),k<0?'north-bow':'south-bow'))
  }
  const stations=[-7.07,-2.357,2.357,7.07]
  for(const x of stations){
    street.box(x,2.19,.151,.81,4.6,.557,wall)
    street.box(x,4.784,.272,.965,.612,.986,dress)
    street.box(x,11.183,.275,.98,.546,1.01,dress)
    court.box(x,5.37,.144,.595,10.75,.371,wall)
    for(const y of [.54,4.44,10.754])court.box(x,y,.281,.752,.202,.767,dress)
    pediment(court,{x,y:10.855,z:.62,width:.745,rise:.49,depth:.64,colour:white})
  }
  columnRow(street,stations.map(x=>({x,z:.3})),{base:5.09,bearing:10.91,radius:.306,order:'corinthian',flutes:14,colour:bath,trim:white})
  stoneBalustrade(street,{stations,z:-.13,bed:()=>h,stone:wall,cap:dress,spacing:.329,pierWidth:.58,collision:false})
  for(const x of stations)urn(street,x,h+1.226,-.13)
  // A second, lower pierced light returns above each bow.
  for(const k of sides){
    const path=samples(20,t=>[k*(7.34+.847*t),h+.871+.257*(1-Math.sin(t*pi/2))**2])
    if(k<0)path.reverse()
    const draw=mouldings(street,620)
    section(path,[[0,-.312],[0,.059],[.071,.088],[.137,.088],[.137,-.312]],(...p)=>draw(stone,...p))
    street.box(k*7.769,h+.128,-.137,.934,.269,.413,dress)
    for(let j=0;j<3;j++){
      const [x,y]=path[3+7*j]
      street.cyl(x,(h+.259+y)/2,-.129,.054,.096,y-h-.252,dress,10)
    }
  }
  for(let i=-11;i<=11;i++)street.box(i*.554,11.492,.115,.194,.19,.244,dress)
  for(let i=-3;i<=3;i++)boss(street,{x:i*1.57,y:11.182,z:.042,size:.273,colour:white})
  // The southern service door shares a flat, splayed head with the
  // narrow sash beside it (Taunt POX0120073). The stair is independent
  // of the cellar rail and clear of the route through the main gate.
  court.door({id:'entry',x:-8.946,sill:.626,width:1.066,height:2.833,paint:'#533e31',trim:'#917e5e'})
  sash(court,'lodge-side',-10.831,2.339,1.216,2.24,'sash',2,4)
  voussoirs(court,-10.831,1.216,3.459,.329)
  voussoirs(court,-8.946,1.066,3.459,.329)
  for(let i=0;i<4;i++){
    const y=.626-.151*i,z=.099+i*.276
    court.box(-8.946,y/2-.112,z,1.307,y+.224,.279,wall)
    course(court,stone,[[-9.612,y-.061,z],[-8.28,y-.061,z]],profile(-.09).projection(.25)
      .astragal(.013).fillet(.035).projection(-.25).points)
  }
  court.obstacle(-8.946,.542,1.307,1.132)
  for(const k of sides){
    const x=-8.946+k*.642,iron=material('iron','#373632')
    court.beam(x,1.656,0,x,1.025,1.193,.047,iron)
    for(let i=0;i<8;i++){
      const z=.11+.147*i,h=1.656-.529*z,y=.626-.151*Math.floor(i/2)
      court.box(x,(h+y)/2,z,.024,h-y,.024,iron)
      court.cyl(x,y+.018,z,.027,.027,.042,iron,8)
    }
  }
  areaRail(court,-8.158,-2.834,-4.57)
  areaRail(court,2.834,6.858,4.57)
  const stair=face(court,9.64,1.19)
  staircase(b,stair,band,cornice)
  const front={face:street,stopAt:['passage']}
  courses([front,...bows[0],front,...bows[1],front,faces[1],{face:court,stopAt:['passage']},faces[3]],h)
  roof(s,w,d,h,3.56,4.18,[-6.986,6.986],-d+1.071)
}
