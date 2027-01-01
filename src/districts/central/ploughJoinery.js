// The Victorian front below the older oriel. Taunt, Old Houses in
// Oxford, pl. IX has BAR in each of the two low lights. POX0104053
// shows the arcs over the clear glass by 1907. The exact cutting of
// the margins, coloured slips, post sections and hardware are choices.
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {loft,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {stoneBed} from '../../architecture/masonry/jointedStone.js'
import {frame,pipe,old,brass,ebony} from '../north/lambCabinet.js'
import {boxSash} from '../../union/michaelJoinery.js'
import {barLettering} from './ploughSign.js'
import {rise} from '../../survey/plough.js'

const iron=material('iron','#423c33'),black=material('iron','#302d29')
const oak=material('wood','#785037'),walnut=material('wood','#543727')
const putty=material('paint','#8f714e'),frost=material('paint','#ded5b8')
const copper=material('brass','#ac7847'),slate=material('lead','#64615d')
const ash=material('ashlar','#c6b18e')
const arris=profile(-.003,0,.0004).projection(.017).astragal(.005).fillet(.008)
  .cavetto(.019,.019).fillet(.009).projection(.022).drip(.016,.007).fillet(.025).weather(.067,.021).points
const puttyEdge=[[0,0],[.008,0],[.008,.018],[.002,.018],[-.004,.012],[-.007,.003]]

function screw(f,u,v,z,c=old,r=.005){
  f.cyl(u,v,z,r,r,.004,c,10,0,pi/2)
  f.box(u,v,z+.002,r*1.56,.0014,.001,black,0,pi/5)
}
function edge(f,x,b,t,r,z,points,c){
  sweep(f,reliefColour(c),[[x-r,b,z],[x+r,b,z],[x+r,t,z],[x-r,t,z]],points,
    {closed:true,loop:true,up:[0,0,1],range:185})
}
function lip(f,y,r,z,c){
  course(f,reliefColour(c),[[-r,y,0],[-r,y,z],[r,y,z],[r,y,0]],arris,{range:185})
}

// Take the margin round every chord, with a separate straight run of
// metal over each face. Leave a clear central field through to the bar.
export function cutGlass(p,length,station){
  const r=length/2-.021
  for(const [b,t] of [[.879,1.315],[1.367,2.213],[2.266,2.556]]){
    edge(p,0,b,t,r,0,puttyEdge,putty)
    if(b>2)continue
    const rule=[[-.003,0],[.003,0],[.003,.002],[-.003,.002]]
    edge(p,0,b+.024,t-.024,r-.026,.003,rule,frost)
    if(!station){
      edge(p,0,b+.037,t-.037,r-.039,.003,rule,frost)
      for(const k of sides)for(const v of [b+.048,t-.048])
        p.box(k*(r-.049),v,.006,.013,.013,.003,frost,0,pi/4)
    }
  }
  if(station)return
  barLettering(p)
  // Fine flashed lines ground into a round-headed cartouche.
  for(const [r,d] of [[.168,.004],[.151,.002]]){
    const centre=1.942
    const arch=samples(25,t=>[-r*Math.cos(pi*t),centre+r*Math.sin(pi*t),.005])
    pipe(p,[[-r,1.773,.005],...arch,[r,1.773,.005]],d,frost,[0,0,1])
    pipe(p,[[-r,1.741,.005],[0,1.674,.005],[r,1.741,.005]],d,frost,[0,0,1])
  }
  for(const k of sides){
    const g=carving(p,{x:k*.095,y:1.907,z:.005,colour:frost})
    for(let i=0;i<5;i++){
      const t=i*2*pi/5
      g.child(.021*Math.cos(t),.021*Math.sin(t),0,1,t).oval(0,0,0,.015,.007,.002)
    }
    g.oval(0,0,0,.009,.009,.003)
    pipe(p,[[k*.095,1.878,.005],[k*.083,1.829,.005],[0,1.783,.005]],.003,frost,[0,0,1])
  }
  p.box(0,1.78,.005,.021,.021,.004,frost,0,pi/4)
}

export function foot(f,x){
  const p=face(f,x,0)
  for(const k of sides){
    const u=k*.434
    p.box(u,.419,.112,.741,.473,.055,oak)
    edge(p,u,.21,.628,.346,.14,
      [[.027,-.009],[.027,.01],[.018,.021],[.011,.022],[.008,.014],[-.008,.013],
        [-.024,.003],[-.036,.003],[-.062,.019],[-.062,-.003]],walnut)
    p.box(u,.419,.149,.571,.297,.024,ebony)
    for(const v of [.182,.656])p.box(u,v,.143,.747,.006,.005,ebony)
    for(const y of [.193,.647])screw(p,u+k*.358,y,.145,old,.006)
  }
  lip(p,.691,.843,.13,oak)
  p.box(0,.139,.133,1.768,.058,.08,ebony)
  p.box(0,2.648,.023,1.779,.089,.181,walnut)
  lip(p,2.189,.85,.109,walnut)
  // Short apron folded over the end grain of the wood sill.
  course(p,reliefColour(slate),[[-.901,.803,0],[.901,.803,0]],
    [[.003,.019],[.17,.008],[.17,-.027],[.182,-.027],[.182,.014],[.003,.028]])
}

export function stile(f,x){
  const p=face(f,x,0)
  p.box(0,1.343,.085,.162,2.926,.27,walnut)
  p.box(0,.32,.131,.23,.875,.339,oak)
  p.box(0,.385,.306,.162,.546,.014,walnut)
  frame(p,0,.385,.314,.139,.523,oak,.014)
  lip(p,.711,.098,.26,oak)
  lip(p,2.198,.089,.21,oak)
  p.box(0,.068,.19,.249,.09,.288,ebony)
  for(const k of sides){
    p.box(k*.068,1.497,.224,.017,1.446,.02,ebony)
    p.cyl(k*.068,1.497,.236,.006,.006,1.447,oak,10)
    for(const v of [.822,2.166])screw(p,k*.041,v,.224,copper,.007)
  }
  const field=carving(p,{colour:oak})
  field.slab([[0,.844],[.038,.918],[.038,2.082],[0,2.141],[-.038,2.082],[-.038,.918]],.219,.012,.004)
  p.cyl(0,1.497,.236,.005,.005,1.073,copper,9)
  for(const y of [.935,2.059])p.box(0,y,.236,.025,.025,.006,copper,0,pi/4)
  // A pair of sawn cheeks with raised panels at the sides.
  // The flat at the nose seats the underside of the projection.
  const cheek=[[.164,2.247],[.244,2.247],[.25,2.328],[.29,2.391],[.368,2.441],
    [.46,2.475],[.555,2.502],[.617,2.557],[.634,2.638],[.634,2.685],[.164,2.685]]
  loft(p,reliefColour(walnut),sides.map(k=>cheek.map(([z,h])=>[k*.084,h,z])),{caps:true,smooth:false})
  for(const k of sides){
    const a=face(p,k*.084,0,k*pi/2)
    const plate=carving(a,{colour:oak})
    plate.slab([[-.236,2.392],[-.369,2.484],[-.55,2.551],[-.596,2.634],[-.236,2.634]]
      .map(([x,y])=>[k*x,y]),-.002,.015,.005)
    for(const u of [.285,.492])screw(a,-k*u,2.581,.017,old,.007)
  }
  p.cyl(0,2.574,.623,.061,.061,.198,oak,16,pi/2)
  for(const k of sides)p.cyl(k*.097,2.574,.623,.044,.048,.013,old,16,pi/2)
  p.box(0,2.659,.425,.232,.05,.589,oak)
  lip(p,2.601,.088,.604,walnut)
}

export function hardware(p,leaf,k,w,length,z){
  // The glazing plane was set out from the hinge. The front of an
  // open 60 mm leaf stands one full thickness into the opening.
  leaf.box(0,rise+.083,.062,length-.047,.118,.005,copper)
  frame(leaf,0,rise+.083,.065,length-.067,.102,old,.006)
  for(const i of [-1,0,1])for(const v of [.039,.127])
    screw(leaf,i*(length/2-.042),rise+v,.066,brass)
  for(const v of [.363,1.035,2.021]){
    p.box(k*(w/2+.033),v,z+.009,.064,.086,.005,old)
    for(const y of [v-.024,v+.024])screw(p,k*(w/2+.048),y,z+.013,brass)
    for(const j of sides)p.cyl(k*w/2,v+j*.024,z,.013,.013,.005,brass,12)
  }
}

export function sashCase(f,x,y,w,h,n,lift=0){
  boxSash(f,x,y,w,h,n,4,{id:f.key('sash'),lift})
  const p=face(f,x,0),bed=stoneBed(p,{joint:.007,arris:.004,range:380})
  const top=y+h/2,r=w/2,foot=y-h/2
  for(const k of sides)for(let i=0;i<6;i++){
    const u=k*(r+(i%2?.139:.228)),v=k*r
    const l=Math.min(u,v),a=Math.max(u,v),b=foot+i*h/6,t=b+h/6
    bed.stone([[l,b],[a,b],[a,t],[l,t]],.019,.067)
  }
  const joints=i=>(i/7-.5)*(w+.232)
  for(let i=0;i<7;i++){
    const a=joints(i),b=joints(i+1)
    bed.stone([[a,top],[b,top],[1.14*b,top+.227],[1.14*a,top+.227]],.026,.084)
  }
  course(p,reliefColour(ash),[[-r-.119,foot-.139,.031],[r+.119,foot-.139,.031]],
    [[-.037,-.012],[.038,-.012],[.066,.013],[.066,.033],[0,.049]])
}

export function flankLight(f,x){
  const p=face(f,x,0)
  for(const k of sides){
    const u=k*.261
    p.box(u,1.623,-.033,.068,1.51,.186,oak)
    p.box(u,1.623,.061,.026,1.51,.039,ebony)
    for(const y of [.952,1.541,1.705,2.293])screw(p,u,y,.083,old,.006)
    for(const y of [1.272,1.974])for(const i of [1,3]){
      const x=k*i*.185
      pipe(p,[[x-.007,y-.021,-.073],[x-.007,y-.012,-.057],[x+.007,y+.012,-.057],
        [x+.007,y+.021,-.073]],.0024,copper,[0,0,1])
    }
  }
  for(const [u,r] of [[-.521,.224],[0,.225],[.521,.224]])for(const y of [.926,1.662])
    edge(p,u,y,y+.657,r,-.076,puttyEdge,putty)
  p.box(0,1.623,.016,1.61,.073,.131,oak)
  p.box(0,1.624,.089,1.611,.024,.023,ebony)
  lip(p,.758,.895,.102,ash)
  lip(p,2.435,.875,.051,oak)
}

export function streetPlate(f){
  // Pl. IX shows the earlier street name on the corner. Use the
  // 1907 name at this station, above the first ground-floor light.
  const p=face(f,-4.284,.023)
  p.box(0,3.267,.009,2.824,.331,.047,iron)
  p.sign('ST MICHAEL’S STREET',0,3.267,.038,2.752,.293,'#353730','#eee3c9')
  frame(p,0,3.267,.033,2.756,.299,black,.016)
  for(const k of sides)for(const v of [3.145,3.389])screw(p,1.39*k,v,.046,ash,.008)
}

// The dark foot vent under the first side window is just visible
// on pl. IX. The slots and the return into the yard are inferred.
// Break the ashlar table into lengths and return the throat at
// both door jambs. The entrance itself keeps its original stone.
export function plinth(f,x){
  const a=f.right.w/2,r=f.w/2,side=f.right
  const shape=profile(-.014,-.095,.00045).projection(.051).fillet(.023).ovolo(.04,.04)
    .fillet(.006).projection(.042).drip(.023,.009).projection(.021).fillet(.066).weather(.156,.044).points
  function length(g,l,h,turn=false){
    const n=Math.ceil((h-l)/.843),s=(h-l)/n
    const stone=stoneBed(g,{joint:.008,arris:.006,range:185})
    for(let i=0;i<n;i++){
      const u=l+s*i,v=u+s
      stone.stone([[u,-.31],[v,-.31],[v,.512],[u,.512]],.034,.081)
      const path=[[u+.003,.589,0],[v-.003,.589,0]]
      if(turn&&i===n-1){
        path[1][0]=h
        path.push([h,.589,-.301])
      }
      course(g,reliefColour(i%3?ash:'#c9b899','ashlar'),path,shape,{range:185})
    }
  }
  length(side,-a,x-.884)
  length(side,x+.884,a,true)
  length(f.rear,-r+.301,r)
  f.rear.box(.15-r,.097,.005,.301,.819,.066,ash)
  const vent=face(side,-4.52,.035)
  vent.box(0,.394,0,.359,.159,.006,'#211d19')
  frame(vent,0,.394,.008,.358,.158,iron,.017)
  for(let i=-7;i<=7;i++)vent.box(i*.022,.394,.011,.008,.161,.012,iron)
  for(let i=-2;i<=2;i++)vent.box(0,.394+i*.029,.012,.356,.007,.013,iron)
  for(const k of sides)for(const v of [.334,.453])screw(vent,k*.171,v,.019,old,.006)
}
