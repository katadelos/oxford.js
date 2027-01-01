// Taunt, POX0101962, 1901. Three tall lights below four, the larger
// board hung out between the pairs above, low hoops to the two windows
// nearest the lantern. No board projects at right angles to the fascia.
import {face,pi,sides,gradedSill} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {profile,runMoulding,course} from '../../architecture/geometry/moulding.js'
import {loft,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {retain} from '../../core/placement.js'
import {pipe,frame,turned} from '../north/lambCabinet.js'
import {depth,sill as rise,entry} from '../../survey/bear.js'

const claret=material('paint','#4e2823'),dark=material('wood','#41251c')
const brass=material('brass','#bf914d'),black=material('iron','#302d27')
const wood=material('wood','#855433'),plinth=material('slate','#686461')
const cream=material('paint','#f2e5c7'),stone=material('ashlar','#c0af92')
const lead=material('lead','#78766f'),rust=material('iron','#544437')
const rubbed=material('wood','#ab7341'),putty=material('paint','#d6ccb2')

// Profiles and metalwork are reconstructions. The plate resolves the
// guards and the dark mark of the projecting sill, not their sections.
function cornice(f,w,y,z,colour,section){
  const x=w/2
  course(f,reliefColour(colour),[[-x,y,0],[-x,y,z],[x,y,z],[x,y,0]],section,{range:185})
}
function screw(f,x,y,z,c=brass){
  f.cyl(x,y,z+.001,.0046,.0058,.002,c,10,0,pi/2)
  f.box(x,y,z+.0022,.008,.0014,.0006,black,0,.41)
}
function sill(f,b,width,projection=.132){
  // Leave a flat bed behind the frame. Under the weathering the
  // throat turns back into the stone 24 mm from the front edge.
  const s=profile(-.189,-.072,.0006).projection(projection+.153)
    .drip(.014,.009).projection(.017).line(.005,.005).fillet(.044)
    .weather(.006,.006).weather(projection+.038,.018).points
  course(f,reliefColour(stone),[[-width/2,b,0],[width/2,b,0]],s,{range:185})
}
function hinge(f,x,y,z,k,colour){
  for(const side of sides){
    const u=x+side*.017
    f.box(u,y,z,.031,.087,.007,colour)
    for(const j of sides)screw(f,u,y+j*.029,z+.0035)
  }
  for(const j of [-1,0,1])f.cyl(x,y+.031*j,z+.009,.009,.009,.029,colour,10)
  f.ball(x,y+.047*k,z+.009,.009,.005,.009,colour)
}

// A continuous putty bevel meets each face of a glazing bar. In the
// side lights the fine central bar has room for just two fillets.
function bed(f,l,r,b,t){
  const z=-.124
  runMoulding(f,{path:[[l,b,z],[r,b,z],[r,t,z],[l,t,z]],loop:true,plane:'elevation',
    colour:putty,section:[[-.006,-.002],[-.006,.004],[.002,.016],[.005,.016],[.005,-.002]]})
}

// The check on the inner side receives the opening light. A brass
// stay folds down onto two pins on the deep window board.
function window(f,id,x,y,width,height,lights,front=false){
  f.opening({id,kind:'casement',x,y,width,height,lights,rows:front?2:3,trim:front?claret:cream},()=>{
    const p=face(f,x,0),paint=front?claret:cream
    const h=height-.094,w=(width-.086)/lights,b=y-height/2
    for(const k of sides){
      p.box(k*(width/2-.023),y,-.153,.053,height,.155,paint)
      p.box(k*(width/2+.009),y,-.282,.099,height+.116,.061,wood)
      p.box(0,y+k*(height/2-.021),-.154,width,.054,.16,paint)
      const q=face(p,0,-.127+.13*k,k<0?pi:0)
      clearPane(q,0,y,width-.056,height-.066)
    }
    sill(p,b,width+.163)
    p.box(0,b-.016,-.278,width+.193,.044,.243,wood)
    p.box(0,b-.075,-.331,width+.149,.083,.061,dark)
    p.cyl(0,b-.015,-.396,.021,.021,width+.202,wood,12,pi/2)
    p.box(0,y+height/2+.022,-.271,width+.143,.114,.093,wood)
    for(let i=0;i<lights;i++){
      const a=(i+.5-lights/2)*w
      for(const k of sides){
        p.box(a+k*(w/2-.018),y,-.128,.036,h,.074,paint)
        p.box(a,y+k*(h/2-.022),-.128,w,.044,.079,paint)
      }
      if(i){
        p.box(a-w/2,y,-.148,.04,h,.152,paint)
        for(const k of sides)p.cyl(a-w/2+k*.012,y,-.072,.004,.004,h,paint,10)
      }
      if(front){
        p.box(a,y+.112,-.138,w,.067,.092,claret)
        const l=a-w/2+.036,r=a+w/2-.036
        bed(p,l,r,y-h/2+.044,y+.0785)
        bed(p,l,r,y+.1455,y+h/2-.044)
        p.cyl(a,y+.091,-.091,.004,.004,w-.006,wood,10,pi/2)
        // The lower panes have a much lighter value in the negative.
        // Leave the view through the glass open between fine border lines.
        const c=y-.268,u=w/2-.076,v=h/4-.029
        for(const inset of [0,.011]){
          const outline=[[u-inset,v-.027],[u-.027,v-inset],[-u+.027,v-inset],[-u+inset,v-.027],
            [-u+inset,-v+.027],[-u+.027,-v+inset],[u-.027,-v+inset],[u-inset,-v+.027]]
          const d=inset?.001:.003
          sweep(p,reliefColour(cream),outline.map(([x,h])=>[a+x,c+h,-.125]),
            [[-d,0],[d,0],[d,.002],[-d,.002]],{loop:true,closed:true,up:[0,0,1],range:95})
        }
      }else{
        for(const k of sides)p.box(a,y+k*h/6,-.126,w,.026,.04,cream)
        p.box(a,y,-.125,.022,h,.042,cream)
        for(const [l,r] of [[a-w/2+.036,a-.011],[a+.011,a+w/2-.036]])
          for(const j of [-1,0,1])bed(p,l,r,y+(2*j-1)*h/6+(j===-1?.044:.013),
            y+(2*j+1)*h/6-(j===1?.044:.013))
      }
      if(i===0||i===lights-1){
        const k=i===0?1:-1,u=a+k*(w/2-.031)
        for(const j of sides){
          const v=y+j*(h/2-.133),pivot=a-k*w/2
          p.box(pivot+k*.017,v,-.084,.029,.083,.018,paint)
          hinge(p,pivot,v,-.073,j,front?rust:cream)
        }
        p.box(u,y,-.189,.036,.122,.025,brass)
        p.cyl(u,y,-.211,.021,.021,.051,brass,12,0,pi/2)
        p.beam(u,y,-.237,u-.044*k,y-.11,-.253,.021,brass)
        p.ball(u-.044*k,y-.11,-.253,.018,.024,.018,brass)
        p.box(a,b+.071,-.23,w-.112,.014,.018,brass)
        for(const j of sides)p.cyl(a+j*w*.184,b+.038,-.23,.012,.012,.084,brass,10)
      }
    }
  })
}

function balcony(f,x,b,w){
  const p=retain(face(f,x,0),'bear-window-guard')
  const n=Math.round(w/.215),step=w/n,d=.246
  // The wall eyes sit outside the opening, leaving a clear swing for
  // the casements. Carry the front band on the projecting sill cramps.
  for(const k of sides){
    const a=k*w/2
    p.box(a,b+.133,.009,.057,.287,.019,black)
    for(const y of [b+.059,b+.191])p.cyl(a,y,.022,.012,.012,.012,rust,6,0,pi/2)
    pipe(p,[[a,b-.144,.009],[a,b-.144,.045],[a,b-.052,.197],[a,b-.052,d],[a,b+.023,d]],
      .013,black,[1,0,0])
    p.box(a,b-.143,.011,.068,.091,.024,black)
    for(const j of sides)screw(p,a+j*.022,b-.143,.023,rust)
  }
  for(const y of [b+.021,b+.226]){
    const path=[[-w/2,y,.012],[-w/2,y,d],[w/2,y,d],[w/2,y,.012]]
    course(p,reliefColour(black),path,profile(-.015,-.009,.0005).projection(.03)
      .fillet(.012).astragal(.003).weather(.008,.004).points,{range:185})
  }
  const strip=[[-.004,-.009],[.004,-.009],[.004,.009],[-.004,.009]]
  for(let i=0;i<=n;i++){
    const a=-w/2+i*step
    p.box(a,b+.132,d,.014,.231,.014,black)
    turned(p,a,b+.228,d,rust,[[0,.013],[.013,.013],[.02,.009],[.031,.019],[.044,.017],[.06,.003]],10)
    if(i===n)break
    // Opposed C-scrolls, rolled from flat strip. Bind their backs
    // together at the centre and rivet the spread ends to both rails.
    const mid=a+step/2
    p.box(mid,b+.125,d,.032,.029,.025,rust)
    for(const k of sides){
      const curl=samples(30,t=>{
        const r=1-.81*t,angle=2.42*pi*t
        return [mid+k*(.245-.22*r*Math.cos(angle))*step,b+.124+.116*r*Math.sin(angle),d]
      })
      const lower=curl.slice(1).reverse().map(([x,y,z])=>[x,2*(b+.124)-y,z])
      sweep(p,reliefColour(black),[...lower,...curl],strip,{closed:true,caps:true,up:[0,0,1],range:185})
      for(const j of sides)p.ball(mid+k*step*.21,b+.124+j*.101,d+.013,.006,.006,.004,rust)
    }
  }
}

function chamber(f,id,x,y,width,height,lights,guard=false){
  f.opening({id,x,y,width,height,lights,rows:2,trim:cream,kind:'casement',sill:false})
  const p=face(f,x,0),a=width/2,b=y-height/2,t=y+height/2
  sill(p,b,width+.141,guard?.185:.084)
  runMoulding(p,{colour:cream,plane:'elevation',path:[[a,b,0],[a,t,0],[-a,t,0],[-a,b,0]],
    section:[[-.018,-.027],[-.018,.012],[-.009,.018],[-.003,.018],[.002,.013],[.019,.013],[.024,.007],[.024,-.027]]})
  cornice(p,width+.071,t,.057,cream,profile(-.018,0,.0006).projection(.026)
    .astragal(.004).fillet(.006).ogee(.022,.025).projection(.012).fillet(.014).weather(.065,.008).points)
  if(guard)balcony(f,x,b,width+.093)
}

// A corner bracket in plan. The two feet land on different walls,
// the gas cock remains accessible underneath the lantern.
function lantern(f){
  const arm=face(f,-f.w/2,0,-pi/4)
  const p=retain(arm,'bear-gas-bracket')
  for(const k of sides){
    const foot=face(p,k*.106,-.106,k*pi/4)
    foot.box(0,2.952,.017,.094,.481,.039,black)
    for(const j of sides){
      foot.cyl(0,2.952+j*.239,.017,.047,.047,.039,black,16,0,pi/2)
      foot.cyl(0,2.952+j*.243,.042,.017,.017,.015,rust,6,0,pi/2)
    }
    p.beam(k*.128,2.783,-.084,0,3.121,.428,.023,black)
    p.beam(k*.128,3.121,-.084,0,3.121,.245,.027,black)
    p.cyl(k*.132,2.788,-.074,.016,.016,.076,black,8)
  }
  p.box(0,3.121,.251,.049,.044,.59,black)
  pipe(p,[[.137,3.064,-.098],[.102,3.068,.107],[0,3.076,.232],[0,3.076,.465],
    [0,3.084,.496],[0,3.106,.503],[0,3.207,.503]],.011,rust,[0,1,0])
  p.cyl(0,3.078,.329,.021,.021,.049,brass,8)
  p.cyl(0,3.036,.329,.009,.006,.059,brass,8)
  p.box(0,3.012,.329,.076,.011,.012,brass)
  const body=face(arm,0,.503,pi/4),g=retain(body,'bear-lamp')
  const lo=3.336,hi=3.785,a=.203,b=.321
  turned(g,0,3.126,0,black,[[0,.051],[.014,.064],[.026,.061],[.041,.041],[.065,.04],
    [.072,.049],[.079,.048],[.089,.038],[.145,.056],[.17,.084],[.195,.091],[.21,.095]])
  body.cyl(0,(lo+hi)/2,0,b,a,hi-lo,{gas:'#ffdc9b'},4)
  const hood=levels=>loft(g,reliefColour(black),levels.map(([y,r])=>
    [[-r,y,0],[0,y,r],[r,y,0],[0,y,-r]]),{smooth:false,caps:true,range:185})
  hood([[lo-.06,.092],[lo-.026,a+.016],[lo-.011,a+.016],[lo-.007,a+.022],[lo+.006,a+.022]])
  hood([[hi-.009,b+.019],[hi+.016,b+.019],[hi+.034,b+.051],[hi+.045,b+.051],
    [hi+.051,b+.042],[hi+.129,.129],[hi+.15,.085]])
  for(let i=0;i<4;i++){
    const q=face(g,0,0,i*pi/2)
    q.beam(0,lo-.006,a,0,hi+.007,b,.021,black)
    q.beam(0,3.163,.043,0,lo-.016,a-.003,.014,black)
    q.beam(0,hi+.045,b+.039,0,hi+.143,.086,.009,rust)
    const rail=face(q,0,0,pi/4)
    for(const h of [lo-.017,hi+.008])rail.cyl(0,h,(h<lo?a:b)*.707+.015,.005,.005,
      (h<lo?a:b)*1.42+.028,rust,8,pi/2)
  }
  for(const y of [lo+.074,hi-.076]){
    const r=a+(b-a)*(y-lo)/(hi-lo)
    g.beam(-.014,y-.029,r-.012,-.014,y+.029,r+.003,.016,rust)
  }
  g.box(.269,3.561,0,.025,.043,.035,rust)
  g.cyl(.286,3.561,0,.011,.011,.022,brass,8,pi/2)
  turned(g,0,hi+.132,0,black,[[0,.084],[.017,.092],[.024,.078],[.031,.054],
    [.096,.054],[.1,.089],[.112,.088],[.139,.042],[.145,.032],[.155,.035],[.16,.022]])
  for(let i=0;i<12;i++){
    const q=face(g,0,0,i*pi/6)
    q.box(0,hi+.196,.063,.021,.071,.016,black)
  }
  g.ball(0,hi+.304,0,.022,.024,.022,rust)
  pipe(g,samples(20,t=>[.042*Math.sin(2*pi*t),hi+.357-.042*Math.cos(2*pi*t),0]),.005,black,[0,0,1])
}

// Fold the sheet over a board and round a small wired lip. Standing
// seams are kept back from the edge so the water clears the fillet.
function cap(f,y,w,d){
  course(f,reliefColour(lead),[[-w/2,y,0],[w/2,y,0]],[[d-.006,-.027],[d-.006,-.009],
    [0,.022],[0,.028],[d,-.004],[d,-.019],[d+.004,-.021],[d+.003,-.027]],{range:185})
  const n=Math.ceil(w/1.26)
  for(let i=0;i<=n;i++){
    const a=(w-.018)*(i/n-.5)
    f.beam(a,y+.03,.004,a,y-.002,d-.012,.009,lead)
  }
}
// POX0101962. Space the three lines independently on the same ground.
// A broad signwriter's hand, reconstructed on the six-by-eight grid of
// ornament/sculpture. Let the claret show through every counter.
const bowl=[[0,8],[3.8,8],[5.1,7.7],[5.8,7],[6,6],[5.8,5],[5.1,4.3],[3.8,4],[0,4]]
const marks={
  A:[[[0,0],[2.88,7.7],[3.12,7.7],[6,0]],[[1,2.8],[5,2.8]]],B:[[[0,0],[0,8]],bowl,bowl.map(([x,y])=>[x,8-y])],
  D:[[[0,0],[0,8],[3.1,8],[4.6,7.6],[5.6,6.5],[6,5],[6,3],[5.6,1.5],[4.6,.4],[3.1,0]]],
  E:[[[6,8],[0,8],[0,0],[6,0]],[[0,4],[5,4]]],F:[[[6,8],[0,8],[0,0]],[[0,4],[5,4]]],
  H:[[[0,0],[0,8]],[[0,4],[6,4]],[[6,0],[6,8]]],I:[[[3,0],[3,8]]],
  L:[[[0,8],[0,0],[6,0]]],N:[[[0,0],[0,8],[6,0],[6,8]]],
  O:[samples(24,t=>[3+3.22*Math.cos(2*pi*t),4+4.1*Math.sin(2*pi*t)],true)],
  R:[[[0,0],[0,8]],bowl,[[3,4],[6,0]]],
  S:[[[5.9,6.2],[5.4,7.3],[4.5,7.85],[3.2,8.1],[1.6,7.9],[.6,7.3],[.2,6.4],
    [.3,5.6],[.8,5],[2.1,4.4],[4.4,3.7],[5.6,3],[6,2.1],[5.8,1],[4.8,.2],[3,-.1],[1.3,.2],[.4,.9],[0,2]]],
  T:[[[0,8],[6,8]],[[3,8],[3,0]]],W:[[[-1,8],[1,0],[3,6],[5,0],[7,8]]],
  X:[[[0,8],[6,0]],[[0,0],[6,8]]],Y:[[[0,8],[3,4],[6,8]],[[3,4],[3,0]]],
  "'":[[[3.4,8.5],[3.4,7.3],[2.6,6.1]]]
}
function lettering(p,text,y,z,w,h,stretch=1){
  const pen=reliefColour('#f2dfaf','paint')
  const advances=[...text].map(ch=>ch==="'"?.32:ch==='I'?.61:ch===' '?.83:ch==='W'?1.18:1)
  const unit=w/advances.reduce((a,b)=>a+b),stroke=h*.078
  let x=-w/2
  for(const [i,ch] of [...text].entries()){
    const step=unit*advances[i],a=x+step/2
    x+=step
    if(ch===' ')continue
    const loop=ch==='O'||ch==='D'
    for(const path of marks[ch]){
      const line=path.map(([u,v])=>[a+(u-3)*h*stretch/8,y+(v-4)*h/8,z])
      sweep(p,pen,line,[[-stroke,-.001],[stroke,-.001],[stroke-.001,.003],[-stroke+.001,.003]],
        {up:[0,0,1],closed:true,caps:!loop,loop,range:380})
    }
  }
}
function signs(f){
  f.box(0,2.585,.109,7.25,.438,.243,claret)
  lettering(f,"HALL'S OXFORD BREWERY LTD",2.575,.231,6.864,.214)
  cornice(f,7.246,2.304,.226,dark,profile(-.026,0,.0006).projection(.04).ovolo(.013,.014)
    .fillet(.007).astragal(.004).weather(.018,.017).fillet(.011).points)
  cornice(f,7.247,2.782,.232,dark,profile(-.029,0,.0006).projection(.04)
    .astragal(.005).fillet(.007).cymaRecta(.044,.037).fillet(.006).projection(.037)
    .drip(.014,.006).projection(.017).fillet(.019).points)
  cap(f,2.867,7.512,.368)
  for(const y of [2.37,2.776])f.cyl(0,y,.232,.004,.004,7.203,brass,10,pi/2)
  for(const k of sides){
    const x=k*3.604
    f.box(x,2.573,.236,.038,.427,.018,dark)
    for(const y of [2.389,2.754])screw(f,x,y,.245)
  }
  // The stays must miss both the first-floor head and the top light.
  // Bring them out from the plain strip between storeys, two short
  // uprights behind the board leaving the painted field unbroken.
  const p=face(f,.205,0)
  for(const k of sides){
    const a=k*1.794
    p.box(a,5.129,.021,.086,.748,.044,black)
    p.box(a,4.805,.441,.043,.053,.827,black)
    p.box(a,5.211,.829,.069,.892,.064,wood)
    p.beam(a,5.429,.044,a,4.859,.814,.023,black)
    p.beam(a,5.37,.044,a,5.55,.815,.022,black)
    for(const [y,z] of [[4.804,.047],[5.421,.047],[4.856,.804],[5.55,.804]]){
      p.cyl(a,y,z,.036,.036,.055,black,12,pi/2)
      p.cyl(a,y,z,.017,.017,.074,rust,6,pi/2)
    }
    for(const y of [4.91,5.313,5.478])p.cyl(a,y,.05,.016,.016,.016,rust,6,0,pi/2)
  }
  p.box(0,5.213,.914,3.788,.921,.112,claret)
  const rim=face(p,0,.835)
  frame(p,0,5.213,.969,3.725,.821,wood,.031)
  for(const k of sides){
    p.box(k*1.904,5.213,.919,.062,.947,.156,dark)
    p.box(0,5.213+k*.451,.927,3.913,.063,.197,dark)
    p.box(0,5.213+k*.409,.975,3.739,.008,.013,brass)
    for(const j of sides)p.cyl(k*1.901,5.213+j*.451,1.028,.013,.013,.009,brass,8,0,pi/2)
  }
  cornice(rim,3.879,4.726,.166,dark,profile(-.017,0,.0005).projection(.029)
    .ovolo(.012,.016).fillet(.008).astragal(.004).fillet(.009).points)
  cap(rim,5.701,3.947,.217)
  for(const [text,y,w,h] of [['THE BEAR INN',5.49,3.344,.15],["HALL'S",5.202,2.286,.219],
    ['OXFORD BREWERY LTD',4.944,3.369,.119]])lettering(p,text,y,.971,w,h,1.29)
}

function entrance(f){
  const x=entry,w=1.55
  f.door({id:'public',x,width:w,height:2.144,sill:rise,kind:'clear',paired:true,
    walkThrough:'both',paint:dark.tint,trim:claret.tint})
  for(const k of sides){
    const a=x+k*(w/2+.063)
    f.obstacle(x+k*(w/2-.036),-.431,.067,.785)
    f.box(a,1.22,-.238,.112,2.147,.22,dark)
    f.box(a,1.239,.061,.158,2.218,.148,claret)
    const g=face(f,a,0)
    g.box(0,.278,.073,.197,.303,.192,dark)
    g.box(0,.188,.172,.194,.103,.008,rust)
    g.box(0,2.239,.07,.187,.13,.19,dark)
    for(const j of sides){
      for(const v of [.165,.221])screw(g,j*.076,v,.176)
      g.cyl(j*.073,1.308,.134,.007,.007,1.686,wood,12)
    }
    cornice(g,.183,.419,.161,dark,profile(-.024,0,.0004).projection(.026)
      .astragal(.006).fillet(.008).weather(.014,.008).astragal(.004).weather(.013,.014).points)
    cornice(g,.156,2.128,.131,wood,profile(-.014,0,.0004).projection(.022)
      .astragal(.005).fillet(.004).ogee(.016,.021).fillet(.007).astragal(.004).points)
    cornice(g,.183,2.231,.154,dark,profile(-.016,0,.0004).projection(.026).astragal(.005)
      .fillet(.007).cavetto(.029,.033).fillet(.006).projection(.012).fillet(.017).points)
    frame(g,0,1.301,.135,.099,1.568,wood,.013)
    for(const i of [-1,0,1]){
      const x=.033*i
      g.cyl(x,1.303,.136,.007,.007,1.487,wood,10)
      for(const j of sides)g.ball(x,1.303+j*.744,.136,.007,.016,.007,rubbed)
    }
    const rebate=face(g,-k*.078,0,-k*pi/2)
    for(const h of [.426,1.201,2.033])hinge(rebate,-k*.048,h,0,k,rust)
  }
  f.box(x,2.328,-.265,1.823,.078,.186,wood)
  // Two soffit boards die into the pilasters above the open leaves.
  for(const z of [.047,.161]){
    f.box(x,2.306,z,1.487,.022,.112,dark)
    f.cyl(x,2.297,z-.051,.005,.005,1.489,wood,10,pi/2)
  }
  f.box(x,rise+.002,.143,w,.006,.078,brass)
  for(const z of [.119,.13,.156,.167])f.cyl(x,rise+.005,z,.002,.002,w,black,8,pi/2)
  for(let j=-6;j<=6;j++)f.cyl(x+.115*j,rise+.006,.143,.006,.003,.004,black,8)
}

export function bearFoot(f,wall){
  // Mitre the low plinth across the corner. The side elevation ends
  // short of both primary walls, so take the returns out to their faces.
  const half=(wall==='side'?depth:f.w)/2
  f.moulding({y:.075,colour:plinth,from:-half,to:half,
    mitres:[wall==='rear'?0:1,wall==='front'?0:1],profile:[[-.009,-.262],[.037,-.262],[.037,.238],
      [.041,.241],[.041,.248],[.007,.262],[-.009,.262]]})
}
function grille(f,x,y,w,h,low=false){
  const p=face(f,x,low?.041:.003)
  p.box(0,y,0,w,h,.014,material('iron','#191717'))
  const n=low?12:6
  for(let i=1;i<n;i++)p.box(w*(i/n-.5),y,.018,.011,h,.026,black)
  for(let j=0;j<5;j++)p.box(0,y+h*((j+.5)/5-.5),.015,w,.007,.026,rust,0,0,.35)
  frame(p,0,y,.014,w,h,black,.022)
  for(const k of sides)for(const j of sides)screw(p,k*(w/2+.009),y+j*(h/2+.009),.031,rust)
}

export function bearFront(f){
  entrance(f)
  window(f,'public-bar',-1.714,1.612,1.885,1.412,3,true)
  for(const [i,x] of [-1.658,2.021].entries()){
    chamber(f,'first-'+i,x,3.843,1.648,1.363,4,!i)
    chamber(f,'second-'+i,x,6.162,1.593,1.043,4)
  }
  bearFoot(f,'front')
  grille(f,-1.75,.646,.213,.287)
  signs(f)
  lantern(f)
}

export function bearSide(f){
  const station=d=>depth/2-d
  chamber(f,'first-corner',station(.978),3.818,1.24,1.339,2,true)
  for(const d of [5.33,8.311])chamber(f,'room-'+d,station(d),3.671,1.141,1.361,2)
  for(const [i,d] of [4.956,8.271].entries())window(f,'lower-'+i,station(d),1.473,1.113,1.228,2)
  for(const [i,d] of [2.241,6.533].entries()){
    const x=station(d),sill=gradedSill(f,x,.847,.098)
    f.door({id:'side-'+i,x,width:.847,height:2.064,sill,kind:'panelled',paint:dark.tint,trim:dark.tint})
    f.box(x,sill-.114,.045,1.011,.226,.373,stone)
    const outside=face(f,x,0)
    cornice(outside,.985,sill+2.122,.053,dark,profile(-.016,0,.0005).projection(.024)
      .astragal(.005).cymaReversa(.026,.023).fillet(.015).points)
    cap(outside,sill+2.174,1.103,.121)
    for(const k of sides){
      outside.box(k*.472,sill+.118,.058,.077,.231,.009,rust)
      for(const j of sides)screw(outside,k*.472,sill+.118+j*.086,.063)
    }
    outside.box(0,sill+.036,.014,.797,.044,.026,dark)
    outside.cyl(0,sill+.052,.026,.006,.006,.791,rubbed,12,pi/2)
    const p=face(f,x,-.157,pi)
    p.box(0,sill+1.019,0,.858,2.09,.092,dark)
    for(const h of [.617,1.571])frame(p,0,sill+h,.049,.686,.786,wood,.034)
    p.ball(.322,1.114,.111,.047,.049,.059,brass)
  }
  bearFoot(f,'side')
  grille(f,station(5.243),.229,.558,.148,true)
}
