import {doorcase} from '../architecture/doorcase.js'
import {panel} from '../architecture/craft/oak.js'
import {placed} from '../core/placement.js'
import {site} from '../core/site.js'
import {bearing,threshold} from './hertfordBridgeSection.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {pediment} from '../architecture/classical/portico.js'
import {arms} from '../architecture/ornament/sculpture.js'
import {scroll} from '../architecture/ornament/heraldry.js'
import {carving} from '../architecture/ornament/relief.js'

const bath='#d1bb94',white='#e0cea9'
const dress=material('ashlar',white),wall=material('ashlar',bath)
const stone=reliefColour(dress),iron=material('iron','#373631'),oak='#5a402d'
const skirt=profile(-.013).projection(.077).fillet(.174).weather(.043,.048).fillet(.019).projection(-.034).points
const throat=profile(-.036).projection(.182).fillet(.026).projection(.009).astragal(.01)
  .projection(.018).drip(.016,.007).projection(.022).fillet(.079).weather(.211,.038).points

// The lodge leaves and gallery pair are internal. Set the pivot on the
// case, leave a 4 mm meeting gap and return the edge bead over the joint.
function insideDoor(f,id,x,sill,width,height,paired=false){
  const z=-.107,n=paired?2:1,w=width/n
  const depth=f.cut(x,sill+height/2,width,height)
  f.part(id,{kind:'entrance',x,y:sill+height/2,z,width,height,sill,leaf:'panelled',leafHeight:height,paired,depth})
  doorcase(f,{x,sill,width,height,z,trim:'#74543b'})
  const brass=material('brass','#ab8951')
  for(const hand of paired?sides:[-1]){
    const g=placed(f,x+(paired?hand*w/2:0),z,0,sill)
    for(const side of sides)for(const [y,h] of [[.006,.62],[.626,.382],[1.008,height-1.012]])
      panel(placed(g,side*(w-.004)/4,0,0,y),{width:(w-.004)/2,height:h,colour:material('wood',oak)})
    for(const y of [.19,height-.19]){
      const u=hand*(w/2-.021)
      g.cyl(u,y,.083,.012,.012,.119,brass,12)
      g.box(u-hand*.042,y,.068,.081,.078,.008,brass)
      for(const v of [-.024,.024])g.cyl(u-hand*.066,y+v,.073,.004,.004,.005,brass,8,0,pi/2)
    }
    const u=-hand*(w/2-.075)
    g.box(u,.981,.073,.053,.165,.008,brass)
    g.cyl(u,1.016,.098,.017,.017,.067,brass,12,0,pi/2)
    g.ball(u,1.016,.144,.038,.038,.041,brass)
  }
  if(paired)f.box(x,sill+height/2,z+.048,.021,height-.011,.014,material('wood',oak))
}

// Both ends of Jackson's gallery terminate in the host, behind the seat.
// Relate the door to the gallery datum, including the difference in grade.
// Oak doors inferred behind the 370 mm seat. Leave the entire span clear.
export function bridgeDoor(lane,x){
  const bridge=site(0,0,608.49,40.175,bearing)
  const sill=bridge.datum-lane.datum+threshold,head=sill+2.37,width=1.8,depth=.543
  lane.aperture({x,width,base:sill,top:head})
  const f=lane.elevation('gallery',face(lane,x,-depth),{width:width+.29,base:sill-.11,top:head+.168,skin:true})
  insideDoor(f,'oak',0,sill,width,head-sill,true)
  for(const hand of sides)lane.box(x+hand*(width/2+.054),(head+sill)/2,-depth/2,.108,head-sill,depth,wall)
  lane.box(x,head+.064,-depth/2,width+.216,.128,depth,dress)
  lane.box(x,sill-.031,-depth/2,width,.062,depth,material('wood',oak))
  return {face:lane,stopAt:[{x,width:2.88,y:sill-.321,height:3.23}]}
}

const spring=2.53,rise=1.49
function mouth(f,r,arc,street,base){
  const top=spring+rise
  f.cut(0,(base+top)/2,2*r,top-base)
  f.part('passage',{kind:'passage',x:0,y:(top+base)/2,width:2*r,height:top-base})
  const draw=mouldings(f,950),trace=stoneTrace(draw)
  const apex=(arc.length-1)/2
  for(const k of sides){
    trace.plane(reliefColour(wall),0,[...(k<0?arc.slice(0,apex+1):arc.slice(apex)),[k*r,top]])
    f.box(k*1.921,2.058,.163,.369,4.2,.51,wall)
    f.box(k*1.921,.39,.307,.605,.78,.889,dress)
    f.box(k*1.921,4.025,.185,.515,.226,.62,dress)
    course(f,stone,[[k*1.921-.336,.631,0],[k*1.921+.336,.631,0]],
      profile(-.02).projection(.698).ovolo(.038,.06).projection(.046).fillet(.067).weather(.782,.022).points)
    course(f,stone,[[k*1.578-.199,spring-.126,.108],[k*1.578+.199,spring-.126,.108]],throat)
  }
  // The bed joint turns through the archivolt. The keystone projects
  // furthest and dies into the lower fascia, clear of the soffit.
  const mould=[[0,-.031],[0,.13],[.011,.142],[.053,.142],[.058,.137],[.062,.137],
    [.067,.144],[.081,.16],[.09,.165],[.112,.165],[.118,.151],[.193,.151],
    [.206,.169],[.221,.189],[.245,.189],[.245,-.016]]
  section([[-r,base],...arc,[r,base]],mould,(...p)=>draw(stone,...p))
  for(let j=-8;j<=8;j++){
    const depth=j?.172:.27,h=j?.213:.302
    const edge=(k,t)=>[(r+t)*Math.sin((j+k*.478)*pi/17),spring+(rise+t)*Math.cos((j+k*.478)*pi/17)]
    const p=[edge(-1,.109),edge(-1,h),edge(1,h),edge(1,.109)]
    trace.plane(stone,depth,p)
    trace.bevel(stone,p,depth,p,.103)
  }
  f.box(0,4.33,.147,4.64,.29,1.081,dress)
  pediment(f,{y:4.47,z:.676,width:4.34,rise:1.349,depth:.691,colour:white,stonework:bath})
  columnRow(f,sides.map(k=>({x:k*1.921,z:.464})),{base:.78,bearing:4.185,radius:.192,order:'doric',colour:bath,trim:white})
  for(let j=-6;j<=6;j++)f.box(j*.319,4.12,.486,.154,.133,.215,dress)
  // POX0120041 and POX0122867 distinguish the carved west tympanum
  // from the plain court pediment. The charge is unreadable.
  if(!street)return
  arms(f,{x:0,y:4.835,z:.665,size:.746,colour:white,crest:null})
  for(const k of sides)scroll(carving(f,{x:k*.643,y:4.673,z:.627,colour:white,size:.777}),{side:k})
}

// The two doors off the passage follow the communicating openings on
// Jackson's 1887 plan (Insall 45). Door leaves, sockets, mortar and the
// lining of the barrel are choices. No raised threshold crosses the way.
export function gatePassage(b,s,street,court,r,d,base){
  const arc=archPath(0,spring,r,rise,false,24)
  mouth(street,r,arc,true,base)
  mouth(court,r,arc,false,base)
  const draw=mouldings(s,900)
  for(let i=1;i<arc.length;i++){
    const p=arc[i-1],q=arc[i]
    draw(reliefColour('#b19777','ashlar'),[...p,0],[...q,0],[...q,-d],[...p,-d])
    const joint=(t,z)=>[(p[0]+t*(q[0]-p[0]))*(1-.008/r),spring+(p[1]-spring+t*(q[1]-p[1]))*(1-.008/rise),z]
    const step=d/13
    for(let j=-(i%2)*.5;j<13;j++){
      const left=-step*Math.max(j,0)-.003,right=-step*Math.min(j+1,13)+.003
      draw(reliefColour(wall),joint(.019,left),joint(.981,left),joint(.981,right),joint(.019,right))
    }
  }
  for(const k of sides){
    const g=b.elevation(k<0?'passage-north':'passage-south',face(s,k*r,-d/2,-k*pi/2),
      {width:d,base,top:spring,skin:true})
    const axis=k<0?1.02:-.728
    insideDoor(g,'lodge',axis,.113,1.087,2.24)
    g.moulding({y:.029,profile:skirt,colour:dress})
    g.moulding({y:spring-.119,profile:throat.map(([u,v])=>[u*.62,v*.64]),colour:dress})
    for(const end of sides){
      // Pintles seated on plates just inside the barrel entry.
      const x=end*(d/2-.127)
      for(const y of [.461,2.031]){
        g.box(x,y,.012,.151,.211,.023,iron)
        for(const u of [-.047,.047])for(const v of [-.077,.077])
          g.cyl(x+u,y+v,.028,.009,.012,.011,iron,6,0,pi/2)
        g.cyl(x,y,.055,.025,.025,.119,iron,12)
        g.box(x,y-.053,.034,.048,.013,.07,iron)
      }
    }
  }
}

// POX0122867 looks down on the north area. A crossbar turns back
// to the pier at each end. The other run stops at the service steps
// (POX0120073). Kerb and bar sections inferred. The court surface
// continues under the area so only the light above grade is cut.
export function areaRail(court,from,to,x){
  const span=to-from,mid=(to+from)/2,z=1.164
  const g=face(court,mid,0),a=span/2
  const plinth=profile(-.112,-.214).projection(.223).fillet(.393)
    .weather(.009,.009).fillet(.027).weather(.202,.007).points
  const top=profile(-.023).projection(.046).fillet(.017).ovolo(-.008,.009)
    .projection(-.03).ovolo(-.008,-.009).points
  const rail=y=>[[-a,y,.006],[-a,y,z],[a,y,z],[a,y,.006]]
  course(g,stone,rail(0),plinth)
  course(g,iron,rail(1.219),top)
  course(g,iron,rail(.365),[[-.018,0],[.018,0],[.018,.023],[-.018,.023]])
  for(const k of sides)g.box(k*a,1.223,.034,.096,.139,.078,iron)
  function bar(u,d,post){
    const w=post?.041:.019
    g.box(u,.723,d,w,1.039,w,iron)
    g.box(u,.242,d,w+.016,.059,w+.016,iron)
    if(post){
      g.cyl(u,1.239,d,.039,.046,.045,iron,12)
      g.ball(u,1.296,d,.047,.052,.047,iron)
    }
  }
  const count=2*Math.round(span/.289)
  for(let i=0;i<=count;i++)bar(i*span/count-a,z,i%(count/2)===0)
  for(const k of sides)for(let j=1;j<8;j++)bar(k*a,z*j/8,false)
  court.obstacle(mid,z/2,span+.217,z+.208)
  court.opening({id:'cellar-'+Math.sign(x),x,y:.424,width:1.353,height:.762,
    kind:'fixed',lights:4,rows:2,trim:'#665d50'})
  for(let j=-4;j<=4;j++)court.box(x+j*.141,.424,-.019,.022,.804,.029,iron)
}
