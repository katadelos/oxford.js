// Star & Garter, 20 Cornmarket. A reconstruction in the narrow plot.
// Compare the mahogany counter, consoles, turned posts and round-headed
// mirrors at the Paul Pry, Worcester (1901, NHLE 1390183). The Oxford
// plan, three glasses, gas brackets, stock and finishes are inferred.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {archPath} from '../../architecture/profiles.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {panel} from '../../architecture/craft/oak.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {brass,old,ebony,black,steel,nut,elm,turned,pipe,frame,edge,finish} from '../north/lambCabinet.js'

const range=95,top=1.017
const mahogany=material('wood','#6e3021'),rubbed=material('wood','#934c2e')
const cream=material('paint','#efdfb9'),green=material('paint','#205045')

// A common drawer and door fit under both work surfaces. Recess the
// lock in the stile and hang the brass bow from two through screws.
function cupboard(p,w){
  p.box(0,.412,0,w-.004,.641,.032,mahogany)
  frame(p,0,.416,.016,w-.117,.504,nut,.015)
  p.box(0,.415,.017,w-.154,.469,.008,nut)
  p.box(0,.805,0,w-.006,.13,.036,rubbed)
  frame(p,0,.805,.018,w-.058,.093,mahogany,.007)
  for(const k of sides){
    p.cyl(-w/2+.012,.401+k*.215,.015,.006,.006,.055,old,10)
    p.cyl(k*.056,.827,.022,.015,.016,.012,old,16,0,pi/2)
    p.cyl(k*.056,.827,.033,.007,.006,.012,brass,10,0,pi/2)
  }
  pipe(p,[[-.056,.827,.034],[-.056,.799,.047],[-.041,.786,.048],
    [.041,.786,.048],[.056,.799,.047],[.056,.827,.034]],.005,brass,[1,0,0])
  const x=w/2-.035
  p.box(x,.576,.018,.026,.046,.005,brass)
  p.cyl(x,.582,.021,.006,.006,.002,black,12,0,pi/2)
  p.box(x,.573,.021,.005,.013,.002,black)
  p.ball(x,.649,.028,.014,.014,.019,old)
}

// The silver backing is rectangular. Cut the head out of the board
// over the plate and run a single gilt reed right round the reveal.
function mirror(p){
  const r=.251,b=1.286,y=1.912
  const arch=d=>[[-r+d,b+d],...archPath(0,y,r-d,r-d,false,14),[r-d,b+d]]
  const hole=arch(0),rim=arch(.019),trace=stoneTrace(mouldings(p,range))
  p.box(0,1.712,.057,.616,.986,.022,material('iron','#829e99'))
  clearPane(face(p,0,.212),0,1.712,.608,.972)
  trace.bevel(reliefColour('#b5cabf','iron'),rim,.078,hole,.068)
  trace.plane(mahogany,.101,[[-.32,1.218],[.32,1.218],[.32,2.218],[-.32,2.218]],[hole])
  trace.bevel(nut,hole,.101,hole,.083)
  const path=hole.map(([x,h])=>[x,h,.101])
  sweep(p,finish(rubbed),path,[[0,-.005],[0,.008],[-.006,.014],[-.014,.017],
    [-.02,.011],[-.027,.011],[-.033,.004],[-.033,-.005]],{up:[0,0,1],loop:true,closed:true,range})
  sweep(p,finish(brass),arch(-.01).map(([x,h])=>[x,h,.117]),
    samples(8,t=>[.003*Math.cos(2*pi*t),.003*Math.sin(2*pi*t)],true),
    {up:[0,0,1],loop:true,closed:true,range})
  const frost=material('paint','#d8e0cc')
  sweep(p,finish(frost),arch(.04).map(([x,h])=>[x,h,.08]),
    [[0,0],[.004,0],[.004,.001],[0,.001]],{up:[0,0,1],loop:true,closed:true,range})
  const cut=mouldings(p,range)
  for(let i=0;i<16;i++){
    const a=pi*i/8,c=Math.cos(a),s=Math.sin(a)
    const ray=(u,v)=>[c*u-s*v,1.744+s*u+c*v,.081]
    cut(frost,ray(.028,0),ray(.071,-.012),ray(i%2?.099:.16,0),ray(.071,.012))
  }
  for(const r of [.019,.024,.174])
    sweep(p,finish(frost),samples(48,t=>[r*Math.sin(t*2*pi),1.744+r*Math.cos(t*2*pi),.08],true),
      [[0,0],[.002,0],[.002,.001],[0,.001]],{loop:true,closed:true,up:[0,0,1],range})
}

// A swan neck on the two broad stiles brings the mantles forward
// of the bottle rails. Carry the gas cock below the opal shade.
function bracket(p){
  p.cyl(0,1.979,.361,.054,.057,.022,old,20,0,pi/2)
  for(const k of sides)p.cyl(0,1.979+k*.041,.375,.006,.006,.008,brass,10,0,pi/2)
  pipe(p,[[0,1.979,.367],[0,1.979,.485],[0,1.986,.518],[0,2.004,.545],
    [0,2.028,.557],[0,2.059,.56],[0,2.102,.56]],.011,brass,[1,0,0])
  p.cyl(0,1.979,.439,.019,.019,.064,old,12)
  p.cyl(0,1.943,.439,.006,.006,.055,brass,10,pi/2)
  for(const k of sides)p.ball(.027*k,1.943,.439,.009,.008,.008,ebony)
  turned(p,0,2.059,.56,brass,[[0,.017],[.01,.021],[.019,.017],[.029,.032],
    [.042,.063],[.053,.065],[.058,.053]])
  p.ball(0,2.20,.56,.109,.124,.109,{gas:'#ffe2a8',burner:3})
  for(let i=0;i<3;i++){
    const q=face(p,0,.56,i*2*pi/3)
    q.ball(0,2.107,.066,.005,.005,.008,old)
    pipe(q,[[0,2.107,.059],[0,2.123,.087],[0,2.159,.109],[0,2.207,.115],
      [0,2.249,.107],[0,2.283,.087],[0,2.308,.053]],.0025,old,[1,0,0])
  }
  turned(p,0,2.303,.56,old,[[0,.056],[.008,.058],[.01,.051],[.021,.05],[.026,.058],[.029,.057]])
}

function post(p,lit){
  p.box(0,1.556,.17,.075,1.278,.227,mahogany)
  p.box(0,.985,.29,.114,.14,.123,nut)
  p.box(0,2.066,.29,.114,.302,.123,nut)
  turned(p,0,1.055,.291,rubbed,[[0,.064],[.014,.064],[.033,.047],[.041,.053],[.057,.052],
    [.081,.038],[.124,.042],[.162,.054],[.201,.052],[.253,.039],[.276,.033],
    [.283,.042],[.302,.042],[.317,.031],[.754,.026],[.767,.036],[.782,.032],
    [.815,.049],[.828,.055],[.841,.049],[.86,.066]],24)
  for(const [h,r] of [[1.085,.053],[1.348,.043],[1.824,.037],[1.881,.056]])
    p.cyl(0,h,.291,r,r,.006,brass,20)
  if(lit)bracket(p)
  else frame(p,0,2.065,.35,.073,.225,rubbed,.009)
}

function wing(p,left){
  p.box(0,1.547,.048,1.004,1.266,.017,green)
  for(const y of [1.34,1.748]){
    p.box(0,y-.016,.194,1.013,.032,.274,mahogany)
    edge(p,0,y-.036,.325,1.013,rubbed)
    for(const x of [-.407,0,.407]){
      p.cyl(x,y+.04,.299,.005,.008,.08,old,10)
      p.ball(x,y+.084,.299,.009,.009,.009,brass)
    }
    for(const k of sides)p.beam(k*.436,y-.131,.061,k*.436,y-.03,.263,.02,nut)
    p.cyl(0,y+.069,.299,.005,.005,.852,brass,10,pi/2)
  }
  for(let i=-3;i<=3;i++){
    const x=.119*i
    bottle(p,x,1.748,.152,(left?3:5)+Math.floor(i/2))
    if(left||i>0)bottle(p,x,1.34,.148,i>0?3:0,'beer')
    else syphon(p,x,1.34,.161,-.4+i*.18)
    bottle(p,x,.915,.145,left?6:2,'beer')
    if(left)aleGlass(p,x,.915,.323,0)
    else whisky(p,x,.915,.323,0)
  }
}

function dresser(f){
  const p=face(f,0,-.96)
  p.obstacle(0,.22,4.36,.44)
  p.box(0,.44,.174,4.207,.88,.348,ebony)
  p.box(0,.046,.185,4.234,.092,.37,mahogany)
  for(let j=0;j<8;j++)cupboard(face(p,(j-3.5)*.52,.363),.52)
  p.box(0,.895,.22,4.292,.04,.44,nut)
  edge(p,0,.871,.412,4.288,mahogany)
  p.box(0,1.564,.021,4.19,1.298,.042,ebony)
  for(const x of [-.64,0,.64])mirror(face(p,x,0))
  for(const k of sides){
    wing(face(p,1.5*k,0),k<0)
    for(const x of [.32,.96,2.04])post(face(p,k*x,0),x===.96)
  }
  // Two courses of washable tile behind the pewter. Keep the grout
  // visible between the opposed cream lozenges and the rounded fillet.
  p.box(0,1.065,.054,1.884,.3,.024,cream)
  for(let i=-6;i<=6;i++){
    const x=i*.143
    for(const k of sides){
      p.box(x,1.064+k*.072,.07,.14,.14,.011,green)
      p.box(x,1.064+k*.048,.076,.067,.067,.003,cream,0,pi/4)
    }
  }
  p.box(0,1.234,.146,1.877,.039,.209,nut)
  edge(p,0,1.206,.248,1.876)
  for(const centre of [-.64,0,.64]){
    for(const k of sides)tankard(p,centre+k*.086,.915,.218,false,-.36)
    for(const i of [-1,0,1])goblet(p,centre+i*.122,1.2535,.174)
  }
  p.box(0,2.235,.17,4.201,.101,.34,mahogany)
  const path=[[-2.09,2.224,0],[-2.09,2.224,.332],[2.09,2.224,.332],[2.09,2.224,0]]
  course(p,finish(rubbed),path,profile(-.013).projection(.024).ovolo(.018,.019)
    .fillet(.012).astragal(.005).cymaRecta(.041,.046).fillet(.013).points,{range})
  p.box(0,2.338,.219,4.36,.028,.438,ebony)
  // Short gallery over the glass, ending at the inner two lamps.
  for(let j=-9;j<=9;j++){
    const x=j*.1
    if(j%3===0)p.box(x,2.422,.312,.053,.14,.054,nut)
    else turned(p,x,2.352,.312,rubbed,[[0,.024],[.019,.026],[.027,.016],[.046,.022],
      [.062,.022],[.084,.013],[.108,.009],[.122,.016],[.132,.014],[.14,.021]],12)
  }
  p.box(0,2.508,.312,1.921,.032,.084,mahogany)
  edge(p,0,2.49,.348,1.927)
  for(const k of sides)turned(p,.9*k,2.524,.312,nut,[[0,.034],[.012,.038],[.032,.017],
    [.054,.034],[.078,.041],[.1,.026],[.107,.031],[.119,.027],[.139,.009]])
}

// The stiles carry a shaped bracket under the projecting top. The shoe
// of every second one takes a socket for the rail, clear of the panels.
function consoleBracket(p){
  p.box(0,.5,.674,.071,.747,.067,nut)
  for(const k of sides)p.cyl(k*.022,.412,.709,.004,.004,.483,rubbed,10)
  const cheek=[[.683,.64],[.704,.64],[.713,.65],[.711,.667],[.723,.712],
    [.748,.748],[.773,.763],[.783,.791],[.777,.812],[.755,.827],[.752,.85],[.683,.85]]
  loft(p,finish(mahogany),sides.map(k=>cheek.map(([z,y])=>[k*.035,y,z])),{caps:true,smooth:false,range})
  for(const k of sides){
    p.cyl(k*.036,.791,.751,.023,.023,.008,rubbed,18,pi/2)
    p.cyl(k*.041,.791,.751,.009,.009,.005,old,12,pi/2)
  }
  p.box(0,.861,.739,.092,.025,.119,nut)
}

function rail(p){
  for(let i=-3;i<=3;i+=2){
    const x=.68*i
    p.cyl(x,.168,.715,.034,.035,.021,old,18,0,pi/2)
    p.cyl(x,.168,.771,.014,.015,.104,brass,12,0,pi/2)
    p.cyl(x,.168,.824,.028,.028,.041,old,16,pi/2)
    p.cyl(x,.077,.824,.012,.017,.148,brass,14)
    p.cyl(x,.009,.824,.026,.033,.018,old,16)
    for(const k of sides)p.cyl(x+.022*k,.168,.824,.023,.023,.004,brass,16,pi/2)
  }
  pipe(p,[[-2.113,.168,.675],[-2.113,.168,.784],[-2.104,.168,.808],[-2.079,.168,.824],
    [2.079,.168,.824],[2.104,.168,.808],[2.113,.168,.784],[2.113,.168,.675]],.018,brass)
}

function counter(p){
  p.obstacle(0,.58,4.36,.56)
  p.box(0,.451,.523,4.181,.902,.281,ebony)
  p.box(0,.067,.535,4.266,.134,.364,mahogany)
  for(let i=-3;i<=3;i++)consoleBracket(face(p,.68*i,0))
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.68
    panel(placed(p,x,.665,0,.13),{width:.61,height:.733,style:'raised',colour:mahogany})
    cupboard(face(p,x,.371,pi),.68)
  }
  for(const k of sides)
    panel(placed(p,k*2.109,.52,k*pi/2,.131),{width:.354,height:.735,colour:nut})
  rail(p)
  p.box(0,.891,.545,4.24,.044,.44,mahogany)
  p.box(0,.936,.542,4.284,.05,.449,ebony)
  const path=(y,a,z)=>[[-a,y,.304],[-a,y,z],[a,y,z],[a,y,.304]]
  course(p,finish(nut),path(.879,2.116,.752),profile(-.016).projection(.022)
    .astragal(.007).fillet(.01).cymaReversa(.036,.041).fillet(.018).points,{range})
  // Two lengths of mahogany with a fine joint under the pump case.
  // The polished bullnose follows the exposed ends back to the keeper.
  for(const k of sides)p.box(0,.9885,.55+k*.125,4.312,.057,.249,mahogany)
  sweep(p,finish(rubbed),path(.96,2.156,.8),
    [[-.002,0],[.012,0],[.014,.004],[.014,.009],[.009,.012],[.013,.016],
      [.018,.021],[.02,.032],[.02,.044],[.017,.052],[.011,.057],[-.002,.057]],
    {closed:true,caps:true,range})
  // The through-pin of the second motion is at (-.145,1.353,.49).
  // Bed just the trough on the two projecting arms. Both stop 12 mm
  // inside its lip and keep the keeper's approach along z = 0 free.
  const x=-.0205
  p.box(x,.999,.278,1.102,.036,.062,steel)
  for(const k of sides){
    const u=x+k*.481
    p.box(u,.969,.303,.028,.024,.11,old)
    p.beam(u,.827,.351,u,.959,.269,.016,black)
  }
  p.obstacle(x,.269,1.108,.066)
  beerEngine(p,x,top,.449,4,1,.14)
}

// A return tray at the far end, with a pair of folded brass handles.
// The used glasses stand on a slatted draining board next to it.
function returns(p){
  p.box(0,.01,0,.546,.02,.354,nut)
  for(const k of sides){
    p.box(k*.268,.029,0,.01,.036,.353,mahogany)
    p.box(0,.029,k*.173,.529,.036,.009,mahogany)
    pipe(p,[[k*.267,.034,-.069],[k*.291,.068,-.069],[k*.295,.074,-.053],
      [k*.295,.074,.053],[k*.291,.068,.069],[k*.267,.034,.069]],.005,brass,[1,0,0])
    for(const j of sides)p.ball(k*.274,.037,j*.069,.006,.006,.006,old)
  }
  tankard(p,-.147,.02,.043,false,-.18)
  syphon(p,.131,.02,-.058,.473)
  bottle(p,.137,.02,.074,3,'beer')
  const q=face(p,-.714,0)
  q.box(0,.01,0,.631,.02,.378,steel)
  for(const k of sides){
    q.box(k*.308,.023,0,.016,.034,.378,old)
    q.box(0,.023,k*.183,.604,.034,.012,old)
  }
  for(let i=-11;i<=11;i++)q.box(i*.026,.031,0,.017,.022,.354,elm)
  for(let i=-2;i<=2;i++){
    aleGlass(q,i*.114,.042,-.085,0)
    if(i!==2)whisky(q,i*.114,.042,.058,0)
  }
}

// Local origin is the keeper at the pump, facing +Z. The customer
// takes a drink at x = -1.16. Leave that length of the top clear.
export function starGarterBar(f){
  dresser(f)
  counter(f)
  const p=placed(f,0,0,0,top)
  returns(face(p,1.728,.565))
  changeDish(p,-1.623,0,.648)
  matchStand(p,-1.947,0,.677)
  tankard(p,-1.843,0,.448,true,-.46)
}
