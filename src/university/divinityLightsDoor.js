import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {cuspedHead,roundel} from '../architecture/gothic/traceryLayout.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {armorialShield,scroll} from '../architecture/ornament/heraldry.js'
import {ash,pale,honey,oak,dark,gold} from './schoolsFabric.js'

// Wren doorway, 1669. Clark (1906), pl. VII; RCHME Oxford (1939),
// Bodleian Library. Ozeye, External door north face (2009): stone
// book, crockets and cartouche. Swing, paint c.1905 and stile backs inferred.
const stone=new Color(ash),trim=new Color(pale),bed=new Color(honey)
const hollow=new Color('#968366'),wood=new Color(oak),edge=new Color('#79482a')
const mirror=half=>[...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
export const opening=mirror([[-1.01,2.8],[-.98,2.89],[-.897,2.978],[-.788,3.02],[-.766,3.001],
  [-.733,2.935],[-.675,3.06],[-.58,3.151],[-.407,3.22],[-.204,3.274],[0,3.33]])
const hood=mirror([[-1.172,2.84],[-1.136,2.975],[-1.058,3.082],[-.949,3.179],
  [-.793,3.276],[-.623,3.376],[-.448,3.505],[-.289,3.643],[-.154,3.808],[-.063,3.986],[0,4.183]])
const weather=[[.133,-.03],[.145,.092],[.136,.18],[.099,.191],[.073,.233],
  [.029,.25],[.007,.221],[-.061,.176],[-.122,.164],[-.135,.08],[-.119,-.008]]
// The narrow innermost roll follows the downward cusps. The larger
// orders pass above them, rising directly to the middle of the head.
const order=mirror([...opening.slice(0,3),...opening.slice(6,11)])
const jamb=[[.018,-.014],[.023,.055],[.049,.09],[.069,.098],[.082,.074],[.107,.085],
  [.136,.106],[.154,.069],[.154,.034],[.166,-.01]]

function surround(f,outside){
  const draw=mouldings(f,185),trace=stoneTrace(draw)
  trace.plane(stone,0,[...opening,[1.289,2.8],[1.289,2.98],...hood.slice().reverse(),
    [-1.289,2.98],[-1.289,2.8]])
  section(opening,[[0,0],[0,.016],[.011,.027],[.021,.016],[.023,0]],(...q)=>draw(trim,...q))
  section(order,jamb,(...q)=>draw(bed,...q))
  section(hood,weather,(...q)=>draw(trim,...q))
  for(const k of sides){
    for(const [x,z,r] of [[1.062,.08,.055],[1.173,.121,.087],[1.278,.071,.051]]){
      revolve(f,bed,[[.094,r*1.42],[.63,r*1.42],[.665,r*1.57],[.705,r*1.08],[.783,r],
        [2.657,r],[2.69,r*1.139],[2.749,r*1.214],[2.779,r*1.45],[2.823,r*1.5]],
        {x:k*x,z,steps:8,range:185,caps:true,creases:[1,3,5,7]})
    }
    f.box(k*1.17,2.82,.088,.408,.07,.329,pale)
    f.box(k*1.165,.3,.074,.382,.61,.297,ash)
    // The two cuts in the shortened outer light are blind at the foot.
    for(const i of [0,1]){
      const x=k*(1.475+i*.26),d=outside?-.212:-.24
      const path=[[x-.112,1.642],...cuspedHead(x,2.264,.112,.161,3),[x+.112,1.642]]
      const throat=insetContour(path,.025)
      trace.plane(hollow,d+.005,throat)
      trace.bevel(trim,path,d+.061,throat,d+.005)
      trace.bevel(bed,path,d+.061,path,d-.002)
    }
  }
  // A narrow stone neck sits under the three bent leaves.
  revolve(f,bed,[[4.035,.072],[4.176,.123],[4.225,.146],[4.274,.103],[4.343,.08],
    [4.624,.104],[4.84,.066],[4.994,.017]],{z:.124,steps:8,range:185,caps:true})
  const g=carving(f,{z:.145,colour:pale,range:90})
  for(const k of sides){
    blade(g.child(0,4.249,0,.555,k*.41),{width:.436,lobes:3,curl:.38})
    for(const i of [1,3,5,7,9]){
      const [x,y]=hood[i]
      blade(g.child(k*(-x+.061),y+.105,.042,.218,k*.324),
        {width:.578,lobes:2,veins:false,curl:.362})
    }
  }
  blade(g.child(0,4.212,.092,.745),{width:.34,lobes:4,curl:.246})
  if(outside){
    // Interlacing in the small roundel is indistinct in the period plate.
    g.oval(0,3.645,-.123,.148,.143,.052,8)
    for(const k of sides)g.child(0,3.647,-.086,1,k*.52)
      .tube([[0,.113,0],[.036,.05,.009],[0,-.113,0],[-.036,-.05,.009]],.011,{steps:4,loop:true})
  }
}

function book(g){
  for(const k of sides){
    g.tint('#52442c').block(.234*k,0,0,.47,.675,.113,.015)
    g.tint('#e9dfcc').slab([[0,-.272],[k*.118,-.24],[k*.439,-.26],
      [k*.439,.253],[k*.097,.276],[0,.25]],.084,.085,.018)
  }
}

function coronet(g){
  g.slab([[-.361,-.26],[-.5,.24],[-.217,.04],[0,.372],[.217,.04],[.5,.24],
    [.361,-.26]],0,.098,.035)
  g.block(0,-.214,.074,.778,.125,.089,.024)
  for(const k of [-1,0,1])g.oval(.45*k,k?.235:.384,.036,.067,.086,.065,5)
}

function arms(f){
  // Clark VII shows the cartouche straddling the upper sill.
  const g=carving(f,{y:7.905,z:.17,colour:ash,range:185})
  g.oval(0,0,-.072,.454,.665,.234)
  armorialShield(f,{y:7.881,z:.261,size:.764,colour:pale,range:185,field:'#294671',
    charges:[{kind:book,size:.59},...[[.222,.324],[-.222,.324],[0,-.34]]
      .map(([x,y])=>({kind:coronet,x,y,size:.251,colour:gold}))]})
  for(const k of sides){
    const a=carving(f,{y:7.905,z:.275,colour:honey,range:90})
    a.tube([[.106*k,-.643,0],[.314*k,-.429,.05],[.439*k,-.086,.057],
      [.471*k,.265,.038],[.371*k,.461,0]],.079,{steps:7})
    scroll(a.child(k*.126,.56,-.012,.632,k*.66),{side:k})
    scroll(a.child(k*.176,-.507,.07,.606,k*2.422),{side:-k})
    for(const i of [-1,0,1])blade(a.child(k*.437,.181*i-.132,.076,.246,k*.405),
      {veins:false,curl:.318,lobes:2})
  }
}

function leaf(f,k){
  // Pivot at the outer rebate. The meeting stiles carry the two
  // halves of the high central lobe out into the hall when open.
  const g=face(f,k*.944,-.603,-k*pi/2),draw=mouldings(g,90),trace=stoneTrace(draw)
  const crown=opening.slice(0,11).map(([x,y])=>[.966*(x+.505)*-k,y-.048])
  if(k>0)crown.reverse()
  const rim=[[-.488,.13],...crown,[.488,.13]]
  trace.plane(wood,.039,rim)
  trace.plane(wood,-.039,rim)
  trace.bevel(wood,rim,-.039,rim,.039)
  for(const i of [-1,0,1]){
    const x=i*.303,y=2.94-k*i*.142
    const path=[[x-.13,.212],...cuspedHead(x,.941,.13,.188,3),[x+.13,.212]]
    const foil=roundel(x,1.262,.117,4)
    const field=[[x-.13,1.399],...cuspedHead(x,y-.142,.13,.142,3),[x+.13,1.399]]
    for(const q of [path,foil,field]){
      trace.bevel(edge,q,.071,insetContour(q,.023),.04)
      trace.bevel(wood,q,.071,q,.039)
    }
    for(const y of [.178,1.156,1.39,1.91,2.424])
      g.cyl(x,y,.066,.013,.016,.049,dark,5,0,pi/2)
    const shield=carving(g,{x,y:.536,z:.038,size:.17,range:48,colour:oak})
    shield.slab([[-.46,.53],[.46,.53],[.415,-.192],[0,-.553],[-.415,-.192]],0,.15,.041)
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const y=2.852-k*i*.153
    g.box(i*.303,(y+.159)/2,.05,.038,y-.159,.045,oak)
  }
  for(const y of [.193,1.162,1.381,2.444]){
    g.box(0,y,-.055,.966,.072,.052,dark)
    if(y<1.4)g.box(0,y,.062,.963,.046,.037,oak)
  }
  f.obstacle(k*.944,-.603,.145,.982)
}

export function northDoor(f){
  const draw=mouldings(f,185)
  for(const k of sides){
    f.box(k*1.146,1.97,-.36,.272,1.66,.72,ash)
    leaf(f,k)
  }
  // Return the carved head into the shortened lights. The book hangs
  // from the soffit, with the crease on the centreline of the passage.
  section(opening,[[0,0],[0,-.72]],(...q)=>draw(bed,...q))
  section(hood,[[0,0],[0,-.72]],(...q)=>draw(stone,...q))
  book(carving(f,{y:3.284,z:-.27,size:.476,ceiling:true,range:90}))
  surround(f,true)
  surround(face(f,0,-.72,pi),false)
  arms(f)
}
