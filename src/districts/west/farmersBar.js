// Jolly Farmers, 1907. The street views do not show the fittings.
// Inferred short run below the jetty floor. Compare the panelled
// mahogany and turned standards of the Paul Pry (NHLE 1390183).
// Casks, bottles, cloth and measures are staged, with no house brands.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {aleGlass,bottle,whisky,syphon} from '../../architecture/barStock.js'
import {brass,old,steel,black,elm,nut,ebony,finish,pipe,turned,frame,edge,silver} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'

const chestnut=material('wood','#693420'),green=material('paint','#285146')
const top=1.017,range=95

// A drawer and one door in each half bay. The paired leaves meet at
// their knobs, leaving room for the hinges against the outer stiles.
function cupboard(p,w,h,k){
  p.box(0,h/2,0,w,h,.033,ebony)
  p.box(0,h-.112,.028,w-.009,.169,.029,nut)
  frame(p,0,h-.112,.042,w-.093,.107,elm,.011)
  for(const u of sides)p.cyl(.074*u,h-.106,.048,.016,.016,.017,old,12,0,pi/2)
  pipe(p,[[-.074,h-.106,.05],[-.074,h-.128,.075],[-.061,h-.136,.08],
    [.061,h-.136,.08],[.074,h-.128,.075],[.074,h-.106,.05]],.006,brass,[1,0,0])
  panel(placed(p,0,.046,0,.076),{width:w-.011,height:h-.291,colour:chestnut})
  const x=k*(w/2-.036)
  p.cyl(-x,h-.272,.065,.018,.015,.032,old,14,0,pi/2)
  p.ball(-x,h-.272,.086,.022,.022,.018,brass)
  for(const y of [.164,h-.293]){
    p.box(x,y,.055,.057,.032,.009,old)
    p.cyl(x+.025*k,y,.061,.006,.006,.056,brass,10)
  }
}

// A pair of little oak casks on notched bearers. Bulge each stave
// between the head hoops. The tap must reach past the chime and leave
// room to lift a measure out from under the bent spout.
function cask(p){
  const ring=(z,r)=>samples(24,t=>[r*Math.cos(t*2*pi),r*Math.sin(t*2*pi),z],true)
  const trace=[[.051,.148],[.11,.165],[.199,.175],[.288,.165],[.347,.148],[.347,.134],[.33,.134]]
  const rings=trace.map(([z,r])=>ring(z,r))
  for(let i=0;i<24;i++){
    const wood=[nut,elm,chestnut,elm][i%4]
    loft(p,finish(wood),rings.map(row=>[row[i],row[(i+1)%24]]),{closed:false,range})
  }
  p.cyl(0,0,.322,.135,.135,.018,elm,24,0,pi/2)
  for(let i=-2;i<=2;i++){
    const y=.047*i
    p.box(0,y,.332,2*Math.sqrt(.134**2-y*y),.002,.002,nut)
  }
  for(const k of sides){
    for(const [d,r,R] of [[.134,.157,.153],[.067,.174,.171]]){
      const z=.199+k*d
      loft(p,finish(old),[ring(z-.009*k,r),ring(z+.009*k,R)],{range,smooth:false})
      p.ball(.042,R-.003,z,.005,.005,.005,brass)
    }
    const z=.199+k*.09
    p.box(0,-.234,z,.387,.131,.058,ebony)
    for(const j of sides)p.box(.134*j,-.134,z,.146,.053,.058,nut,0,j*.617)
  }
  p.cyl(0,-.073,.347,.034,.038,.034,old,20,0,pi/2)
  pipe(p,[[0,-.073,.351],[0,-.073,.397],[0,-.081,.41],[0,-.114,.41]],.013,brass,[1,0,0])
  turned(p,0,-.092,.388,old,[[0,.013],[.009,.022],[.032,.022],[.038,.012],[.065,.009]])
  p.cyl(0,-.023,.388,.009,.009,.082,ebony,12,pi/2)
  p.cyl(0,-.112,.41,.017,.016,.009,brass,16)
  p.cyl(0,-.117,.41,.009,.009,.002,black,12)
  whisky(p,0,-.299,.395,0)
}

function shelf(p,y){
  p.box(0,y-.018,.176,1.065,.036,.248,nut)
  edge(p,0,y-.039,.298,1.065)
  for(const x of [-.459,0,.459]){
    p.cyl(x,y+.038,.28,.006,.01,.081,brass,10)
    p.ball(x,y+.08,.28,.011,.011,.011,old)
  }
  p.cyl(0,y+.071,.28,.005,.005,.944,brass,10,pi/2)
}

function dresser(f){
  const p=face(f,-.14,-4.92),bay=1.17
  p.obstacle(0,.22,3.68,.44)
  p.box(0,.425,.148,3.61,.85,.296,chestnut)
  p.box(0,.875,.22,3.68,.058,.44,nut)
  edge(p,0,.848,.429,3.68)
  p.box(0,1.492,.025,3.603,1.176,.05,green)
  for(let i=-1;i<=1;i++){
    const q=face(p,bay*i,0)
    for(const k of sides)cupboard(face(q,bay*k/4,.306),bay/2,.846,k)
    if(i<0){
      for(const k of sides)cask(placed(q,k*.235,0,0,1.203))
      shelf(q,1.535)
      for(let j=-3;j<=3;j++)tankard(q,j*.136,1.535,.168,false,-1.16)
      shelf(q,1.771)
      for(let j=-3;j<=3;j++)bottle(q,j*.133,1.771,.163,j<0?3:0,'beer',.89)
    }else if(i===0){
      silver(q,0,1.616,.067,.971,.741)
      shelf(q,1.192)
      for(let j=-3;j<=3;j++)aleGlass(q,j*.123,.904,.155,0)
      for(let j=-2;j<=2;j++)whisky(q,j*.103,.904,.302,0)
      for(const k of sides){
        syphon(q,.38*k,1.192,.151,.38*k)
        goblet(q,.231*k,1.192,.195)
      }
    }else{
      for(const y of [1.302,1.691])shelf(q,y)
      for(let j=-3;j<=3;j++){
        bottle(q,j*.139,.904,.14,j<1?0:2,'beer')
        bottle(q,j*.139,1.302,.175,j<0?1:j+2)
        bottle(q,j*.139,1.691,.158,j<2?4:5)
        if(j<2)aleGlass(q,j*.116,.904,.328,0)
      }
      syphon(q,.355,.904,.318,-.5)
    }
  }
  for(let i=0;i<=3;i++){
    const x=(i-1.5)*bay
    p.box(x,1.487,.144,.093,1.166,.21,chestnut)
    p.box(x,.981,.27,.115,.154,.145,ebony)
    p.box(x,1.966,.27,.116,.151,.145,ebony)
    for(const y of [.984,1.969]){
      p.box(x,y,.347,.064,.064,.009,nut,0,pi/4)
      p.ball(x,y,.351,.021,.021,.01,brass)
    }
    turned(p,x,1.054,.292,nut,[[0,.068],[.022,.068],[.031,.049],[.053,.054],
      [.072,.036],[.118,.041],[.153,.056],[.19,.049],[.295,.026],[.31,.033],
      [.341,.026],[.661,.037],[.696,.043],[.713,.034],[.765,.047],[.812,.068],[.841,.068]])
    for(const [y,r] of [[1.108,.055],[1.366,.034],[1.745,.044],[1.878,.07]])
      p.cyl(x,y,.292,r,r,.009,brass,18)
  }
  p.box(0,2.041,.17,3.61,.071,.34,chestnut)
  const cornice=profile(-.018,0).projection(.024).ovolo(.021,.018).fillet(.014)
    .cymaRecta(.027,.041).astragal(.008).fillet(.009)
  course(p,finish(nut),[[-1.805,2.063,0],[-1.805,2.063,.34],[1.805,2.063,.34],
    [1.805,2.063,0]],cornice.points,{range})
  p.box(0,2.171,.205,3.746,.019,.41,ebony)
}

// A single bullnose returns round both short ends. Carry the fine
// brass string through the mitres, above the stop-fluted brackets.
function counter(f){
  const p=face(f,-.14,-2.975),pitch=.586
  p.obstacle(0,-.2775,3.744,.555)
  p.box(0,.471,-.286,3.553,.942,.343,chestnut)
  p.box(0,.051,-.271,3.631,.102,.391,ebony)
  for(let j=-3;j<=3;j++){
    const x=j*pitch
    if(j<3){
      panel(placed(p,x+pitch/2,-.117,0,.094),{width:pitch,height:.753,style:'raised',colour:chestnut})
      cupboard(face(p,x+pitch/2,-.439,pi),pitch,.945,j%2?1:-1)
    }
    p.box(x,.466,-.108,.098,.892,.099,nut)
    for(const h of [.112,.73])p.box(x,h,-.093,.124,.057,.121,chestnut)
    for(const d of [-.023,0,.023]){
      p.box(x+d,.412,-.057,.012,.466,.006,ebony)
      for(const k of sides)p.cyl(x+d,.412+k*.233,-.057,.006,.006,.006,ebony,10,0,pi/2)
    }
    p.box(x,.8,-.091,.093,.098,.131,nut)
    p.cyl(x,.799,-.018,.035,.041,.019,ebony,16,0,pi/2)
    p.ball(x,.799,-.007,.021,.021,.013,old)
    if(j%2){
      p.cyl(x,.189,-.047,.019,.019,.132,old,14,0,pi/2)
      p.cyl(x,.098,-.012,.014,.018,.181,brass,14)
      p.ball(x,.189,-.012,.031,.031,.031,brass)
      p.cyl(x,.012,-.012,.035,.041,.024,old,14)
    }
  }
  p.cyl(0,.189,-.012,.021,.021,3.553,brass,20,pi/2)
  for(const k of sides)panel(placed(p,k*1.783,-.282,k*pi/2,.098),{width:.403,height:.817,colour:nut})
  p.box(0,.878,-.099,3.64,.123,.101,chestnut)
  edge(p,0,.896,-.046,3.64)
  p.box(0,top-.039,-.29,3.693,.078,.53,chestnut)
  const rim=[[-1.847,.939,-.555],[-1.847,.939,-.025],[1.847,.939,-.025],[1.847,.939,-.555]]
  sweep(p,finish(nut),rim,[[-.009,0],[.012,0],[.024,.015],[.024,.025],[.018,.03],
    [.018,.041],[.025,.046],[.024,.062],[.014,.076],[-.009,.078]],{range,closed:true,caps:true})
  sweep(p,finish(brass),rim,[[.017,.031],[.021,.031],[.021,.039],[.017,.039]],{range,closed:true,caps:true})
  // The engine trough overhangs the recessed cupboard on the staff side.
  f.box(.3205,.99,-3.56,1.14,.054,.06,ebony)
  beerEngine(f,.3205,top,-3.381,4,1,.14)
}

// Blue selvedges follow the cloth over a brass rod at the end of the bar.
function towel(p){
  for(const k of sides){
    p.cyl(.153*k,.796,.034,.011,.015,.067,old,12,0,pi/2)
    p.ball(.153*k,.796,.067,.016,.016,.016,brass)
  }
  p.cyl(0,.796,.067,.008,.008,.307,brass,14,pi/2)
  const trace=[[.491,.047],[.708,.05],[.797,.054],[.808,.061],[.808,.074],
    [.798,.081],[.727,.085],[.398,.094],[.364,.103]]
  const rows=trace.map(([h,z])=>samples(24,t=>{
    const a=t-.5,d=.808-h
    return [a*(.2+.09*d)+.028*d,h+.054*a*d,z+d*.034*Math.cos(t*pi*6)]
  }))
  for(const [a,b] of [[0,1],[1,2],[2,22],[22,23],[23,24]])
    loft(p,finish(a===1||a===22?'#375275':'#efe3cb'),rows.map(row=>row.slice(a,b+1)),{range,closed:false})
}

export function farmersBar(f){
  dresser(f)
  counter(f)
  towel(face(f,1.608,-3.282,pi/2))
  // Leave the handover at -.78 free for the resident keeper and drinker.
  const tray=placed(f,-1.589,-3.318,-.22,top)
  turned(tray,0,0,0,steel,[[0,.177],[.006,.188],[.023,.196],[.024,.191],[.007,.175]],32)
  tankard(tray,-.084,.007,.019,false,pi)
  tankard(tray,.054,.007,.067,false,-.06)
  aleGlass(tray,.017,.007,-.064,0)
  changeDish(f,-1.249,top,-3.142)
  matchStand(f,1.36,top,-3.079)
  syphon(f,1.514,top,-3.374,-.47)
  goblet(f,1.319,top,-3.327)
  bottle(f,1.141,top,-3.415,3,'beer')
}
