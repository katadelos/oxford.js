import {world,angle} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'
import {layFlag} from '../survey/streetProfile.js'
import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {ironwork} from '../architecture/railings.js'
import {placed,retain} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {face,gradedSill,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {stoneBalustrade} from '../architecture/balustrade.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {profile} from '../architecture/geometry/moulding.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {ironBar,scroll,castLeaf,collar} from '../architecture/craft/wrought.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {parksBoundary,boardedGate} from './parksBoundary.js'
import {parcel,lawn,path,gravel,bed} from '../landscape/cover.js'
import {tree,shrub,standard} from '../landscape/trees.js'

// 1910. NLS 25" north plate and EA 1 m DSM. Retain the projection beyond
// the north range and the distinct, nearly flat roof above Durham Quad.
const source='OS 25-inch north, Taunt POX0097857 (1870), POX0098256 (1885), POX0098234 (1895), POX0087441'
const ash=material('ashlar','#bba989'),stone=material('ashlar','#d4c29d'),paint=material('paint','#dfd6bb')
const lead='#676767',iron='#34373a',slate='#656568'
const common={period:1910,source,wall:ash,base:-1.3,eaves:11.3,
  inferred:'Stair interiors, service openings, slate pitch, stack sections and original stone colour.'}
const south=-26.715,court=-35.045,depth=south-court,gateHalf=1.63
const cornice=profile(0,-.32).projection(.067).ovolo(.073,.072).fillet(.04)
  .projection(.11).drip(.06,.02).fillet(.085).cymaRecta(.071,.113).fillet(.035).weather(.34,.058).points
const string=[[0,-.13],[.079,-.13],[.106,-.077],[.165,-.077],[.165,.029],[.04,.077],[0,.077]]

function light(f,id,x,y,width,height,rows=4,rise=0){
  f.opening({id,x,y,width,height,kind:rise?'fan':'sash',lights:3,rows,rise,trim:paint,sill:stone})
}
function upper(f,id,x){
  light(f,id+'-chamber',x,6.45,1.15,2.39,5,.15)
  light(f,id+'-attic',x,9.69,1.17,1.43,3)
}
function bands(f,mitres=[0,0],from=-f.w/2,to=f.w/2){
  for(const y of [1.04,4.36,7.98])f.moulding({y,from,to,mitres,profile:string,colour:stone,range:800})
  f.moulding({y:11.23,from,to,mitres,profile:cornice,colour:stone,range:800})
}
// POX0411076 shows ten axes, the passage under the first. Taunt's
// POX0097857 shows the open balustrade before its replacement in stone.
function gardenPassage(m){
  const gate=face(m,0,south)
  gate.w=gateHalf*2
  const spec={...common,id:'trinity/garden-passage',width:gate.w,depth}
  const model=building(gate,spec)
  const [durham,garden]=jointedPassage(model,gate,{...spec,width:2.18,spring:2.53,rise:.86,
    ring:{band:.215,depth:.316,rows:7,base:-.44,arris:.009},rear:'garden'})
  upper(durham,'passage',0)
  light(garden,'landing',0,6.43,1.12,2.16,5)
  light(garden,'attic',0,9.69,1.12,1.54,3)
  for(const f of [durham,garden]){
    bands(f)
    for(const k of sides)f.box(1.227*k,2.506,.127,.382,.114,.287,stone)
  }
  const lamp=retain(gate,'passage-lamp')
  for(const z of [-.61,-depth+.61]){
    lamp.cyl(0,3.249,z,.018,.018,.752,iron,6)
    lamp.cyl(0,2.85,z,.15,.095,.25,'#b2a177',6)
    lamp.cyl(0,3.018,z,.031,.186,.108,iron,6)
    lamp.cyl(0,2.716,z,.119,.045,.06,iron,6)
  }
}
// Reserve the end skins too. Course mitres are referenced to the outside
// arris, independent of the width of the structural core.
function wing(frame,id,width,d,ends=[]){
  const b=building(frame,{...common,id,width,depth:d})
  const skin=facingDepth,l=ends.includes(-1)?skin:0,r=ends.includes(1)?skin:0
  frame.block(0,-d/2,width,d)
  frame.box((l-r)/2,5,-d/2,width-l-r,12.6,d-2*skin,ash)
  function plane(name,x,z,a,w){
    return b.elevation(name,face(frame,x,z,a),{width:w,skin:true})
  }
  const front=plane('front',0,0,0,width),rear=plane('rear',0,-d,pi,width)
  const end={}
  for(const k of ends)end[k]=plane(k<0?'left':'right',k*width/2,-d/2,k*pi/2,d-2*skin)
  return {front,rear,end}
}
function door(f,id,x){
  const sill=gradedSill(f,x,1.37,.167)
  f.door({id,x,width:1.21,sill,height:2.52-sill,trim:stone,paint:'#423937'})
  f.box(x,sill-.16,.183,1.67,.32,.46,stone)
  for(const k of sides){
    f.box(x+k*.684,1.32,.057,.155,2.49,.154,stone)
    f.box(x+k*.748,1.3,.076,.059,2.53,.183,stone)
  }
  f.box(x,2.634,.069,1.57,.22,.209,stone)
  f.moulding({from:x-1.17,to:x+1.17,y:2.97,returns:[.381,.381],profile:cornice,colour:stone})
  light(f,id+'-light',x,3.536,.94,.86,2)
}
function downpipe(f,x){
  const p=retain(f,'rain-head',185)
  p.cyl(x,5.28,.239,.05,.057,11.03,lead,8)
  p.cyl(x,10.836,.234,.143,.058,.18,lead,8)
  p.box(x,10.952,.234,.304,.11,.295,lead)
  for(const y of [1.82,4.96,8.63])p.box(x,y,.137,.145,.055,.346,lead)
}
// The paired windows frame a *blind* central bay. The little round-headed
// recess is empty in Taunt's 1885 view and POX0411074. The three sunk
// panels over the ground openings belong only to this central triplet.
function recess(f,x,y,w,h,arched=false){
  const r=w/2,top=y+h/2
  f.aperture({x,width:w,base:y-h/2,top})
  if(arched){
    const spring=top-r
    const trace=stoneTrace(mouldings(f,550)),buff=new Color(ash.tint)
    const contour=[]
    for(let j=0;j<=16;j++){
      const a=pi*j/16
      contour.push([x-r*Math.cos(a),spring+r*Math.sin(a)])
    }
    for(const arc of [contour.slice(0,9),contour.slice(8)]){
      const edge=[...arc,[arc[0][0]<x?x-r:x+r,top]]
      trace.plane(buff,0,edge)
      trace.bevel(buff,edge,0,edge,-facingDepth)
    }
  }
}
function chamber(f,id,x,ground=true){
  if(ground)light(f,id+'-ground',x,2.22,1.075,2.12,5)
  light(f,id+'-piano',x,6.27,1.075,2.17,5)
  light(f,id+'-attic',x,9.61,1.075,1.574,4)
}
function courtFace(f,from,to,corner=false){
  // On the west the two outer pairs, two stair doors and five centre
  // axes are read in both directions. North repeats it with a corner stair.
  const span=to-from,c=(from+to)/2
  const stations=[-.45,-.378,-.253,-.127,-.061,0,.061,.127,.253,.378,.45]
  for(const [j,t] of stations.entries()){
    const x=c+t*span,id='bay-'+j
    if(j===5){
      recess(f,x,2.22,1.03,2.12)
      recess(f,x,6.27,1.075,2.17,true)
      recess(f,x,9.61,1.075,1.574)
    }else{
      const stair=j===2||j===8
      chamber(f,id,x,!stair)
      if(stair)door(f,'stair-'+j,x)
    }
    if(j>=4&&j<=6)recess(f,x,3.739,1.045,.43)
  }
  for(const k of sides)downpipe(f,c+k*span*.095)
  if(corner)door(f,'corner-stair',from+.92)
}
function stack(m,x,z,y,yaw=0){
  const q=retain(face(m,x,z,yaw),'chimney')
  q.box(0,(11.3+y)/2,0,1.75,y-11.3,.775,ash)
  q.box(0,y-.175,0,1.86,.104,.88,stone)
  q.box(0,y,0,1.986,.158,.97,stone)
  for(let j=-2;j<=2;j++){
    q.cyl(j*.338,y+.218,0,.113,.139,.29,'#827363',8)
    q.cyl(j*.338,y+.34,0,.134,.134,.064,'#998576',8)
  }
  q.flue(0,y+.39,0)
  return roofFootprint({x,z,yaw,width:1.75,depth:.775})
}
function roof(m,plan,pitch,openings,balcony=false){
  const edges=plan.map((_,i)=>({depth:balcony&&i===0?.53:.231,gutter:.24,
    parapet:balcony&&i===0?0:.36}))
  roofOnPlan(m,{plan,y:11.3,pitch,edges,openings,colour:slate,thickness:.085,flashing:'#837f79'})
}
function southRange(m){
  gardenPassage(m)
  const l=-12.15,r=18.985
  const west=wing(face(m,(l-gateHalf)/2,south),'trinity/garden-south-west',-l-gateHalf,depth,[-1])
  const east=wing(face(m,(r+gateHalf)/2,south),'trinity/garden-south',r-gateHalf,depth)
  // The Hall abuts the south wall west of the arch. The Library abuts
  // the entire east return. Neither concealed wall gets a fictitious door.
  for(const [k,f] of [[-1,west.front],[1,east.front]]){
    const u=k*(gateHalf+f.w/2)
    bands(f,k<0?[1,0]:[0,0])
    const g=k<0?west.rear:east.rear
    if(k<0)bands(g,[0,-1],-g.w/2,g.w/2-3.45)
    else bands(g)
    const bays=k<0?[-7.42,-5.49,-3.27]:[2.67,4.56,6.73,8.72,11.12,13.47,15.61,17.54]
    for(const [i,a] of bays.entries()){
      const x=u-a,stair=(k<0?i===1:i===4)
      chamber(g,'garden-'+i,x,!stair)
      if(stair)door(g,'stair',x)
    }
    downpipe(g,u-(k<0?-4.38:12.3))
    if(k===1){
      for(let i=1;i<=9;i++){
        const x=2.66+(i-1)*1.902-u
        upper(f,'durham-'+i,x)
        light(f,'round-'+i,x,2.526,1.136,2.57,4,.568)
        f.box(x,.932,.026,1.16,.41,.123,stone)
        f.opening({id:'cellar-'+i,kind:'fixed',x,y:.413,width:.65,height:.46,lights:2,rows:1,trim:iron})
      }
      for(const a of [5.51,13.12])downpipe(f,a-u)
    }else upper(f,'end',-2.49-u)
  }
  const back=west.end[-1]
  bands(back,[-1,1],-depth/2,depth/2)
  for(const x of [-2.12,0,2.12])chamber(back,'yard-'+x,x)
  roof(m,[[l,south],[r,south],[r,court],[l,court]],.276,[
    stack(m,-5.48,-30.91,13.61),stack(m,13.03,-30.91,13.61)])
  stoneBalustrade(m,{stations:[-11.79,-8.55,-5.26,-2.21,1.36,5.51,9.33,13.12,16.9,18.659],
    z:south-.261,bed:()=>11.3,stone:ash,cap:stone,pierWidth:.5,collision:false})
}
function longRanges(m){
  const l=-17.95,r=-8.7,n=-78,end=21,inner=-61.5,back=-71.25
  const w=wing(face(m,r,(n+court)/2,pi/2),'trinity/garden-west',court-n,r-l,[-1,1])
  const a=wing(face(m,(r+end)/2,inner),'trinity/garden-north',end-r,inner-back,[1])
  courtFace(w.front,-w.front.w/2,-w.front.w/2+court-inner)
  courtFace(a.front,-a.front.w/2+1.86,a.front.w/2)
  for(const [f,mitres] of [[w.rear,[1,1]],[a.front,[-1,1]],[a.rear,[1,-1]]])bands(f,mitres)
  bands(w.front,[-1,-1],-w.front.w/2,-w.front.w/2+court-inner)
  bands(w.front,[-1,1],w.front.w/2-(back-n),w.front.w/2)
  // Ends match the three sashes in POX0087441, checked against the
  // surviving north elevation in POX0644137. The western tail projects
  // north by a further stair depth, separately expressed on the roof.
  for(const f of [a.end[1],w.end[1]]){
    for(const k of [-1,0,1])chamber(f,'end-'+k,k*f.w*.268)
    bands(f,[1,1],-f.w/2-facingDepth,f.w/2+facingDepth)
  }
  bands(w.end[-1],[1,-1],-(r-l)/2,(r-l)/2-3.45)
  chamber(w.end[-1],'service',-2.89)
  for(const x of [15.2,17.18,19.64])chamber(w.front,'tail-'+x,x)
  const row=[-13.14,-11.06,-7.03,-4.19,-2.09,0,2.14,4.31,7.95,10.83,13.06]
  for(const [j,x] of row.entries())chamber(a.rear,'north-'+j,x)
  downpipe(a.rear,-3.16)
  for(const [i,x] of [-19.78,-17.72,-14.16,-11.32,-9.18,-6.2,-3.41,-1.33,1.31,3.4,6.94,10,12.06,15.3,18.16,20.11].entries()){
    chamber(w.rear,'west-'+i,x,i!==5)
    if(i===5)door(w.rear,'yard',x)
  }
  for(const x of [-12.68,4.52,16.73])downpipe(w.rear,x)
  roof(m,[[l,court],[r,court],[r,inner],[end,inner],[end,back],[r,back],[r,n],[l,n]],.46,[
    stack(m,-13.33,-41.46,14.24,pi/2),stack(m,-13.33,-55.02,14.24,pi/2),
    stack(m,-13.33,-71.68,14.09,pi/2),stack(m,.04,-66.35,14.31),stack(m,14.71,-66.35,14.31)])
}
// Taunt POX0098201 (1870), POX0087441: straight palings right across,
// one narrow wicket lined up with the gravel walk. Omit the later memorial
// screen, overthrow and formal centre flags seen in POX0338740.
function quadrangle(m){
  const axis=-49.45
  const screen=face(m,21,axis,pi/2)
  const stays=retain(screen,'fence-stays')
  for(const [x,X] of [[axis-court,-.89],[.89,axis+61.5]]){
    ironwork(screen,{x,width:X-x,height:2.04,spacing:.132,rails:[.155,1.882],colour:iron})
    for(let j=0;j<=5;j++){
      const a=x+(X-x)*j/5
      screen.box(a,1.024,0,.057,2.157,.072,iron)
      stays.beam(a,.084,-.364,a,1.16,0,.034,iron)
    }
  }
  ironwork(screen,{x:-.89,fold:1,width:1.754,height:2.04,spacing:.132,rails:[.155,1.882],colour:iron})
  const points=[[-8.7,court],[21,court],[21,-61.5],[-8.7,-61.5]].map(p=>m.survey(...p))
  path([m.survey(0,south),m.survey(0,court)],2.324)
  parcel(points,{...gravel,colour:'#ad9e85'})
  m.footprint(6.15,(court-61.5)/2,29.7,61.5+court)
  // Flagstones ride the fall of the court. Turn the bond at the arch.
  const draw=mouldings(m,620),buff=['#c8b89e','#c1b19b','#cdbda6','#bead95'].map(t=>new Color(t))
  function flags(x,z,X,Z,rows,pitch=.558){
    const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length
    const plane=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx]
    function stonePoint(u,v){
      const [a,b]=plane(u,v)
      return [a,heightAt(...world(...m.survey(a,b)))-m.datum+.054,b]
    }
    const n=Math.round(length/1.074)
    for(let j=0;j<rows;j++){
      const v=(j-rows/2)*pitch+.005,w=v+pitch-.01
      for(let i=0;i<n+j%2;i++){
        const a=Math.max(0,i-j%2*.5)*length/n+.005,b=Math.min(n,i+1-j%2*.5)*length/n-.005
        draw(buff[(i+j*3)%4],stonePoint(a,v),stonePoint(a,w),stonePoint(b,w),stonePoint(b,v))
        layFlag(...world(...m.survey(...plane((a+b)/2,(v+w)/2))),m.yaw-angle-Math.atan2(dz,dx),b-a,w-v,0,points)
      }
    }
  }
  flags(0,south,0,court,4,.544)
  flags(0,court,0,axis+1.116,3)
  flags(-8.35,axis,18.88,axis,4)
  flags(18.88,axis,21,axis,2)
  flags(0,axis-1.116,0,-61.063,3)
  flags(14.98,axis-1.116,14.98,-61.063,3)
  flags(11.12,court-.438,11.12,axis+1.116,3)
  for(const z of [-54.77,-41.58])flags(-8.262,z,-.837,z,3)
}
function boundary(s,...points){
  const wall=material('rubble','#aa997f')
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i],d=Math.hypot(A-a,B-b)
    const parts=Math.ceil(d/12)
    for(let j=0;j<parts;j++){
      const x=a+(j+.5)*(A-a)/parts,z=b+(j+.5)*(B-b)/parts
      const f=face(s.level(x,z),x,z,Math.atan2(b-B,A-a))
      const width=d/parts
      f.block(0,0,width,.492)
      f.box(0,1.01,0,width+.012,3.36,.492,wall)
      f.box(0,2.713,0,width+.015,.092,.572,stone)
      for(const k of sides)f.box(0,2.829,k*.149,width+.026,.139,.344,ash,0,0,k*.35)
    }
  }
}
function vase(f,x,z){
  f.box(x,5.21,z,.65,.22,.64,stone)
  revolve(f,new Color(stone.tint),[[5.31,.238],[5.4,.238],[5.436,.174],[5.493,.162],[5.56,.26],
    [5.683,.316],[5.795,.303],[5.96,.171],[6.152,.129],[6.21,.178],[6.267,.182],[6.309,.072],
    [6.407,.089],[6.497,.009]],{x,z,tolerance:.002,creases:[1,3,6,8,10],caps:true})
  const band=reliefColour(ash)
  for(const [y,r] of [[5.391,.234],[5.902,.22],[6.221,.191]])
    revolve(f,band,[[y-.013,r],[y-.006,r+.008],[y+.006,r+.008],[y+.013,r]],
      {x,z,tolerance:.002,range:380})
}

const pierCap=profile(-.026).projection(.079).fillet(.024).astragal(.013).ovolo(.069,.065)
  .projection(.095).drip(.037,.008).projection(.03).fillet(.092).projection(.023)
  .cymaRecta(.054,.069).fillet(.033).weather(.361,.04).points
function lid(p,y,x,z,section){
  sweep(p,reliefColour(stone),[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],section,
    {closed:true,loop:true,range:640})
}
// Parks & Gardens, Trinity College, Oxford (Historic England register,
// 1001111): 1713 grille, angled piers, secondary gate to south.
// POX0324090, POX0411087: three finials, deep round niche and dropping
// key on each pier. The crest scrolls and exact proportions are inferred.
function parksPier(g,k){
  const p=face(g,k*3.807,-.165,k*.124)
  p.block(0,0,2.08,1.791)
  p.box(0,2.056,0,2.08,4.93,1.41,ash)
  for(const sign of sides){
    const q=face(p,0,.705*sign,sign===1?0:pi)
    const bed=stoneBed(q,{joint:.006,arris:.005})
    for(const t of sides){
      q.box(.737*t,2.176,.119,.606,3.853,.252,stone)
      for(let j=0;j<8;j++){
        const a=.477+j*.42,b=a+.42
        bed.stone([[.434*t,a],[1.04*t,a],[1.04*t,b],[.434*t,b]],.277,.055,stone)
      }
      q.box(.737*t,4.038,.142,.675,.14,.347,stone)
      q.box(.737*t,3.913,.151,.63,.086,.317,ash)
    }
    q.box(0,.48,.108,.88,.859,.267,ash)
    q.box(0,.957,.154,.94,.12,.342,stone)
    const trace=stoneTrace(mouldings(q,640))
    const arc=Array.from({length:21},(_,i)=>[-.434*Math.cos(pi*i/20),3.232+.434*Math.sin(pi*i/20)])
    const panel=[...arc,[.434,4.1],[-.434,4.1]]
    trace.plane(new Color(ash.tint),.277,panel)
    trace.bevel(new Color(ash.tint),panel,.277,panel,0)
    const key=[[-.187,4.168],[-.088,3.592],[.088,3.592],[.187,4.168]]
    bed.block(key,.356,.135,stone,.009)
    const border=profile(-.032).projection(.046).fillet(.022).astragal(.009)
      .ovolo(.028,.028).fillet(.019).points
    sweep(q,reliefColour(stone),[[-.44,.999,.276],...arc.map(([x,y])=>[x,y,.276]),
      [.44,.999,.276]],border,{up:[0,0,1],closed:true,caps:true,range:380})
  }
  for(const [y,w,h,d,c] of [[.117,2.17,.576,2.034,ash],[.421,2.14,.11,2.047,stone],
    [4.173,2.196,.177,2.168,stone],[4.457,2.135,.4,2.035,ash],[4.882,2.157,.466,2.071,ash]])
    p.box(0,y,0,w,h,d,c)
  lid(p,4.674,1.078,1.035,pierCap)
  lid(p,.365,1.064,1.021,profile(-.026).projection(.076).astragal(.011)
    .fillet(.028).ovolo(.032,.035).fillet(.015).weather(.112,.038).points)
  for(const [x,z] of [[-.712,.641],[.712,.641],[0,-.637]])vase(p,x,z)
}
// Thomas POX0324090. Read the clear field through the grille: a wide
// centre, two pierced standards in scrolling iron, then the drooping
// shoulders. The narrow bands run across the standards at knee height.
function ironCrest(f){
  const g=retain(f,'grille-crest',380),paint=material('iron',iron)
  const post=(x,b,t,w)=>g.box(x,(b+t)/2,0,w,t-b,w*1.16,paint)
  const rail=(x,y,w)=>g.box(x,y,0,w,.036,.066,paint)
  const eye=(x,y,r,hand,to)=>scroll(f,{x,y,radius:r,hand,width:.015,depth:.021,
    start:hand>0?pi:0,to,colour:iron})
  function spray(x,y,r){
    for(const k of sides){
      eye(x+k*r,y,r,k,[x,y-r*1.414,0])
      castLeaf(f,{x,y:y+r*.21,length:r*1.833,angle:k*.628,colour:iron})
    }
    castLeaf(f,{x,y:y+r*.85,length:r*1.927,colour:iron})
  }
  for(const y of [.108,.896,1.054])rail(0,y,5.696)
  for(const y of [3.347,3.642])rail(0,y,3.437)
  for(let i=-8;i<=8;i++){
    const x=i*.161
    post(x,.094,3.352,i?.021:.049)
    for(const y of [.888,1.058])collar(f,{x,y,r:.022,colour:iron})
    if(i<8)eye(x+.08,.971,.064,1,[x,.896,0])
  }
  for(const k of sides){
    for(const x of [1.321,1.704])post(x*k,.081,3.679,.048)
    const spine=k*1.513
    post(spine,.083,4.114,.018)
    for(let i=0;i<9;i++){
      const v=.307+i*.383
      for(const hand of sides){
        const x=spine+hand*.083,heel=[spine,v-.164,0]
        eye(x,v,.083,hand,heel)
        castLeaf(f,{x:spine,y:v+.009,length:.112,angle:hand*.532,colour:iron})
        g.box(spine+hand*.167,v,.001,.027,.022,.029,paint)
      }
      collar(f,{x:spine,y:v-.136,r:.022,colour:iron})
    }
    spray(k*1.513,3.841,.112)
    const shoulder=t=>[k*(1.706+t*1.149),3.41-.328*Math.sin(t*pi),0]
    ironBar(f,samples(20,shoulder),{width:.033,depth:.05,colour:iron})
    for(let i=1;i<8;i++){
      const [x,y]=shoulder(i/8)
      post(x,.092,y,.022)
      castLeaf(f,{x,y:y-.026,length:.146,angle:k*(i-4)*.096,colour:iron})
    }
    for(const [x,y,r] of [[.976,3.77,.129],[.667,3.91,.17],[.347,4.204,.152],
      [.175,4.475,.113]]){
      spray(k*x,y,r)
      const seat=3.648+1.047*((1.276-x)/1.258)**2
      ironBar(f,[[k*x,y-r*1.414,0],[k*x,seat+.023,0]],{width:.014,depth:.019,colour:iron})
    }
    ironBar(f,samples(18,t=>[k*(1.276-1.258*t),3.648+1.047*t*t,0]),
      {width:.028,depth:.037,colour:iron})
    for(const [x,y,r] of [[.167,3.804,.127],[.397,3.778,.096],[.132,4.067,.099]])
      eye(k*x,y,r,k,[0,y-r,0])
    for(let i=0;i<5;i++)eye(k*(.144+i*.256),3.476,.12,k,[k*i*.256,3.347,0])
  }
  post(0,3.351,4.846,.041)
  spray(0,4.765,.086)
  f.obstacle(0,0,5.696,.094)
}
function parks(s){
  const gate=face(s.level(497.31,-126.4),497.31,-126.4,1.982)
  const b=building(gate,{id:'trinity/parks-grille',period:1910,width:9.72,depth:2,eaves:5.153,wall:ash,
    source:'POX0324090, POX0411087 and HE 1001111',inferred:'Scroll distribution and moulding profiles.'})
  const f=b.elevation('front',gate,{top:6.5})
  for(const k of sides)parksPier(f,k)
  f.part('grille',{kind:'ironwork',x:0,y:2.478,width:5.696,height:4.956,depth:.094})
  ironCrest(f)
  // POX0411085 for moulded piers. The timber leaves in that view are
  // modern. Infer boarded predecessors, open against the garden wall.
  const yard=face(s.level(514.04,-82.45),514.04,-82.45,1.934)
  for(const k of sides){
    const q=face(yard,k*1.994,0)
    q.block(0,0,.784,.836)
    q.box(0,1.475,0,.784,3.869,.836,ash)
    for(const x of [-.302,.302])q.box(x,1.582,.447,.183,2.658,.157,stone)
    for(const y of [.22,2.99,3.185,3.414])q.box(0,y,0,.87+(y>3?.16:0),.148,1,stone)
    q.cyl(0,3.624,0,.168,.305,.278,ash,8)
    q.ball(0,3.988,0,.327,.327,.327,stone)
    lid(q,3.023,.392,.418,pierCap.map(([d,y])=>[d*.581,y*.951]))
    boardedGate(q,-k*.443,-k,1.548,2.651,true)
  }
  // OS north, east edge of Trinity. The north end meets St John's,
  // the south returns along the back of the houses in Parks Road.
  boundary(s,[318.92,-105],[368.56,-119.49],[483.86,-152.44])
  parksBoundary(s,gate.survey(4.78,0),[483.86,-152.44],
    [[.249,1.921,2.161],[.331,1.64,1.386],[.716,.886,.445]],2.154,
    [[489.167,-141,.041],[486.139,-148,-.023]])
  parksBoundary(s,yard.survey(2.346,0),gate.survey(-4.78,0),
    [[.077,1.05,.705],[.24,1.565,.543],[.717,1.838,1.714],[.924,1.667,.892]],2.154,
    [[511.253,-89,.027],[507.097,-100,-.034],[502.972,-109,.048]])
  parksBoundary(s,[521.6,-62],yard.survey(-2.346,0),[[.638,1.481,.641]],2.154)
  boundary(s,[521.6,-62],[436.26,-39.05])
  boundary(s,[329.55,-99.9],[326.11,-106.99])
}
// Preserve the skew gravel walk, long lawns and curving southern branch
// from the OS. Tree groups estimated from Taunt POX0098201, POX0098234
// and the register's description of yews against the St John's wall.
function gardens(s){
  const enclosure=[[361,-117],[483.86,-152.44],[497.31,-126.4],[514.04,-82.45],[521.6,-62],[436.26,-39.05],
    [420,-51.12],[411.4,-80.05],[384.7,-70.91],[375.45,-76.39],[365,-100.69]]
  s.footprintPolygon(enclosure)
  parcel(enclosure,lawn)
  bed(placed(s,427.1,-104.66,.27,0),0,0,111,43,lawn,30)
  path([[369.74,-89.61],[497.31,-126.4]],3.67)
  path([[369.74,-89.61],[361.28,-113.28],[479.96,-146.84],[488.8,-123.25],[505.27,-75.23],[514.04,-82.45]],2.44)
  path([[505.27,-75.23],[425.12,-47.25],[414,-87.7],[410.45,-96.14]],2.59)
  path([[369.74,-89.61],[377.5,-81.5],[391,-75.2],[413,-82]],2.47)
  path([[419,-54],[440,-55],[461,-61],[484,-69],[502,-73]],1.81)
  for(const [x,z,h] of [[396,-91,7.2],[405,-95,9.8],[473,-89,10.2],[482,-84,9.2],[491,-97,11.4],
    [496,-88,8.7],[505,-81,7.87],[476,-54,9.6],[459,-48,5.82]])tree(s,x,z,h)
  for(let j=0;j<12;j++){
    const x=369+j*9.81,z=-116-j*2.79
    standard(s,x,z,6.77+Math.sin(j)*1.57,'yew',{spread:.6})
    for(let i=0;i<6;i++)shrub(s,x+i*1.58,z-i*.45,1.45+.17*Math.sin(i+j))
  }
}
export function trinityGarden(s){
  const m=placed(s.level(370,-53),370,-35.9,.406,0)
  southRange(m)
  longRanges(m)
  quadrangle(m)
  parks(s)
  gardens(s)
}
