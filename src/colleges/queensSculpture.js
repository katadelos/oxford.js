import {figureRelief} from '../architecture/ornament/figureRelief.js'
import {carving,carvedLeaf,scroll,flower} from '../architecture/ornament/relief.js'
import {pediment} from '../architecture/classical/portico.js'
import {shield,carvedFace} from '../architecture/ornament/sculpture.js'
import {samples} from '../architecture/geometry/surfaces.js'

// July 2026, 760.72/234.07 and 823.11/242.92. The west supporters
// hold hanging cloth, the east group spreads into foliate scrolls.
// Poses, folds, faces and the low relief inside each cartouche inferred.
function mantle({joint,loft}){
  joint(0,.82)
  const hem=.028
  loft([[hem,.254,.186],[hem+.053,.26,.192],[.728,.222,.149],[.994,.165,.143],
    [1.1,.18,.136],[1.347,.231,.134],[1.404,.162,.105],[1.478,.074,.067]],
    'white',48,(p,t,j)=>{
      const r=.023*Math.sin(11*t+j*.42)
      p[0]+=r*Math.sin(t)
      p[2]+=r*Math.cos(t)
      if(j<2)p[1]+=.075*(1+Math.sin(t))
    })
}
function rooftop(f,j,k){
  const x=j*5.802,y=j?15.658:17.862
  f.part('figure-'+(j+2),{kind:'statue',x,y:y+.813,width:.78,height:1.704})
  f.box(x,y-.044,-.028,.754,.174,.751,'#cebea2')
  const yaw=-j*.381+k*.13
  figureRelief(f,{x,y:y+1.494,z:0,scale:.944,compression:1,yaw,look:j*.28,lady:k>0,
    hands:[[-.25,1.045,.26],j===k?[.189,1.279,.232]:[.334,.792,.123]],
    dress:mantle,range:225})
  const g=carving(f,{x,y,z:.104,range:175})
  for(let i=0;i<4;i++)g.tube([[-.166,1.325-i*.043,.006],[.048,1.196-i*.048,.052],
    [.182,.978-i*.052,.047],[.211,.699-i*.095,-.021]],.022)
}
// The supporters are in the round from the waist up. Work outwards
// from the ribs so the forearms meet the folds above the smaller heads.
function supporter(g,k,outer){
  const p=g.child(k*(outer?2.954:1.382),outer?.468:1.154,.143,outer?.746:1,k*(outer?-.394:-.105))
  carvedFace(p.child(0,0,.042,.528),{gaze:-k*.012,smile:.014})
  for(let i=0;i<10;i++){
    const a=i*.431-.369
    p.oval(.182*Math.cos(a),.19*Math.sin(a),.047,.064,.064,.071,6)
  }
  p.oval(0,-.376,0,.178,.24,.133)
  for(const t of [-1,1]){
    p.tube([[t*.119,-.253,0],[t*.259,-.314,.094],[t*.398,-.163,.119]],
      .069,{scale:u=>1-.392*u})
    p.oval(t*.406,-.139,.122,.041,.061,.045,6)
    for(let i=0;i<4;i++){
      const a=t*(.411-.046*i)
      p.tube([[t*.13,-.267,-.05],[a,-.124,-.034],[a+t*.083,.116-i*.079,-.074]],
        .054,{scale:u=>1-u*.929})
    }
  }
  if(outer)return
  p.oval(0,-.613,.049,.201,.225,.152)
  for(const t of [-1,1]){
    p.tube([[t*.106,-.695,.028],[t*.183,-.888,.139],[t*.147,-1.041,.103]],
      .098,{scale:u=>1-u*.511})
    p.oval(t*.164,-1.048,.144,.082,.041,.078,7)
  }
}

// Three displayed birds on the east, a quartered panel on the west.
// Individual charges within the quarters are too worn to resolve.
function bird(g){
  g.oval(0,0,.014,.051,.114,.032,7)
  g.tube([[0,.069,.022],[-.019,.127,.043],[-.088,.131,.036]],.027,{scale:t=>1-t*.866})
  for(const k of [-1,1]){
    for(let i=0;i<4;i++)g.tube([[k*.021,.006,.016],[k*.103,.044,.028],
      [k*(.149+.012*i),.144-i*.057,.021]],.021,{scale:t=>1-.76*t,steps:4})
    g.tube([[0,-.067,.014],[k*.087,-.134,.016]],.021,{steps:4})
  }
}
function cartouche(f,g,east){
  const oval=samples(32,t=>[.425*Math.sin(2*Math.PI*t),.513*Math.cos(2*Math.PI*t)],true)
  shield(f,{y:16.129,z:.329,size:1.324,outline:oval,range:195})
  const panel=g.child(0,.911,.182)
  if(east){
    for(const [x,y] of [[-.223,.202],[.223,.202],[0,-.19]])bird(panel.child(x,y,.026,1.112))
  }else{
    panel.block(0,0,.008,.064,1.194,.045)
    panel.block(0,0,.008,1.028,.064,.045)
    for(const k of [-1,1])for(const j of [-1,1])flower(panel.child(k*.213,j*.23,.045,.157),5)
  }
  flower(g.child(0,1.875,.083,.31),8)
  for(const k of [-1,1]){
    for(const [x,y,r] of [[.659,.472,.543],[.714,1.126,.597],[.571,1.611,.447],[.223,1.634,.521]]){
      scroll(f,{x:k*x,y:15.218+y,z:.493,size:r,angle:k*1.306,range:148})
    }
    g.tube(samples(17,t=>[k*(.16+.59*Math.sin(t*Math.PI)),.123+1.597*t,.096]),.083)
    for(let j=0;j<6;j++)carvedLeaf(g.child(k*(.324+.096*j),.122+.057*j,.102,.346,-k*(.14+j*.196)),{veins:false})
  }
}
export function pavilionCarving(f,{side}){
  pediment(f,{width:12.93,rise:2.48,y:15.197,z:.351,depth:1.039})
  for(const j of [-1,0,1])rooftop(f,j,side)
  const g=carving(f,{y:15.218,z:.327,range:148})
  cartouche(f,g,side>0)
  for(const k of [-1,1]){
    supporter(g,k,false)
    supporter(g,k,true)
    // The western folds hang from the hands. On the east a swag of
    // clustered fruit rises behind each wing and runs down to the sill.
    const point=(t,u)=>[k*(.178+t*3.912),(.076+1.881*(1-t))*(1-.777*u)-.13*Math.sin(5*Math.PI*t),
      .046+.037*Math.cos(t*51+u*4)]
    if(side<0)g.skin(samples(48,t=>samples(9,u=>point(t,u))))
    for(let j=0;j<3;j++){
      const path=samples(32,t=>point(t,.124+j*.249))
      g.tube(path,.057,{steps:5,scale:t=>1-.529*t})
      if(side>0)for(let i=3;i<30;i++){
        const [x,y,z]=path[i]
        g.oval(x,y,z+.051,.079,.068,.064,5)
        if(i%2===0)carvedLeaf(g.child(x,y,z+.045,.175,k*(i%4?.971:2.443)),{veins:false})
      }
    }
    for(const x of [2.16,3.622])scroll(f,{x:k*x,y:15.459,z:.446,size:.441,angle:k*.904,range:148})
  }
}
