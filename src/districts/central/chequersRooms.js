// Ground and first floors after 67/C/6/2. 2014 ARC photographs
// (1467423) show vertical boarding around the lounge fire, wine-red
// panels and a much taller ceiling in the further room. The colour,
// lamp positions and which panels were in place in 1911 are conjectural.
import {publicRooms as groundDeck} from '../../survey/foundations.js'
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {timber,truss} from '../../architecture/craft/timber.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {gasPendant,picture,teaTable,writingDesk,halfCurtain} from '../../architecture/sittingRoom.js'
import {first,second,stair,attic,beds,chests,partitions} from '../../survey/chequers.js'
import {bedstead,washstand,rug} from './sheafAttic.js'

const oak=material('wood','#523322'),brown=material('wood','#774c32'),edge=material('wood','#906243')
const dark=material('wood','#30231e'),ivory=material('paint','#e3d6b7'),red=material('paint','#6a3131')
const plaster=material('render','#efe0c3'),brass=material('brass','#bf9952'),iron=material('iron','#382f2b')
// Inferred six-inch deal, waned at the exposed corners. The tongue
// closes each hairline over the joists even in the stair light.
const deal=stockSection('kent-six-inch-deal',[
  [-.497,30],[.497,30],[.497,18],[.554,17],[.554,11],[.497,10],[.497,2.8],[.49,.9],
  [.478,0],[.3,.12],[-.04,.58],[-.383,.08],[-.478,0],[-.492,1.1],[-.497,2.8],
  [-.497,9.5],[-.437,10.5],[-.437,17.5],[-.497,18.5]
].map(([z,d])=>[z,.5-d/30]))
const plank=['#87593c','#85593e','#946648','#906145','#85593f'].map(t=>deal(material('floorboard',t)))
const stone=material('ashlar','#c7ac82')

function ceiling(p,y,a,b,l,r,h=y===0?.983:.203){
  p.box((a+b)/2,y-h/2-.015,-(l+r)/2,b-a,h-.03,r-l,plaster)
}

function floor(p,y,a,b,l,r,trimmed=false){
  const d=r-l,n=Math.round(d/.149),step=d/n
  if(!trimmed)ceiling(p,y,a,b,l,r)
  for(let i=0;i<n;i++){
    const z=-(l+(i+.5)*step)
    for(let x=a,j=i;x<b-.001;j++){
      const joint=x+(x===a?1.413+(i*3%7)*.474:3.682)
      const v=b-joint<.13?b:joint
      p.box((v+x)/2,y-.015,z,v-x-.0011,.03,step,plank[j%5])
      for(const t of [x+.032,v-.032])for(const k of sides)p.cyl(t,y-.0006,z+k*.039,.0037,.0037,.0012,iron,8)
      x=v
    }
  }
}

export function boards(f){
  const {foot,front,back}=stair
  // The boards and soffit share the same well as the descent
  // registered on Hall’s cellar plan. A sleeper floor at either end.
  groundDeck.bays((l,r,back,front)=>{
    floor(f,0,l,r,-front,-back,true)
    ceiling(f,0,l,r,-front,-back,r<=-15.8||l>=-6.2?.983:.188)
  })
  for(const y of [first,second]){
    const top=y===first?stair.top:attic.top
    // Stop the plaster against all three timbers. The short first
    // landing stands over the screen and takes a narrower end joist.
    const header=Math.min(.106,top+7.7)
    floor(f,y,-7.7,-.23,.23,-front,true)
    floor(f,y,foot,-.23,-front,-back,true)
    ceiling(f,y,-7.7,-.23,.23,-front-.098)
    ceiling(f,y,-7.7,top,-front-.098,-front)
    ceiling(f,y,foot,-.23,-front-.098,-front)
    ceiling(f,y,foot+.106,-.23,-front,-back)
    if(y===first){
      floor(f,y,-15.8,-7.7,2.77,6.58)
    }
    floor(f,y,-7.7,top,-front,-back,true)
    if(top-header> -7.7)ceiling(f,y,-7.7,top-header,-front,-back)
    f.box((top+foot)/2,y-.126,front+.049,foot-top,.192,.098,oak)
    f.box(foot+.053,y-.131,(front+back)/2,.106,.202,front-back,oak)
    const joist=y===first?.173:.202
    f.box(top-header/2,y-.03-joist/2,(front+back)/2,header,joist,front-back,oak)
  }
  f.box(-3.85,8.678,-3.225,7.241,.23,5.99,plaster)
  f.box(-11.75,6.268,-4.675,8.1,.279,3.81,plaster)
}

// Pair the stiles on each side of the rebate. One small face bead
// keeps the light on the arris of each tongue-and-groove board.
function wainscot(p,a,b,h,c,fielded=false){
  const w=b-a,n=Math.max(1,Math.round(w/(fielded?.439:.125)))
  for(let j=0;j<n;j++){
    const x=a+w*(j+.5)/n,t=w/n
    p.box(x,h/2,.018,t-.002,h,.036,c)
    p.box(x-t/2+.006,h/2,.037,.009,h,.008,fielded?brown:c)
    if(fielded){
      p.box(x,h/2,.04,t-.079,h-.154,.018,c)
      for(const k of sides){
        p.box(x+k*(t/2-.037),h/2,.053,.014,h-.132,.024,c)
        p.box(x,h/2+k*(h/2-.073),.055,t-.064,.019,.026,c)
      }
    }
  }
  for(const [y,d,t] of [[.071,.082,.142],[.153,.073,.028],[h-.04,.062,.112],[h+.022,.081,.019],[h+.056,.101,.048]])
    p.box((a+b)/2,y,d/2,w,t,d,c)
}

function frame(f,x,w,h,close=false){
  for(const k of sides){
    f.box(x+k*(w/2+.039),h/2,0,.078,h,.159,oak)
    for(const j of sides){
      f.box(x+k*(w/2+.047),h/2,j*.088,.117,h+.018,.033,brown)
      f.box(x+k*(w/2+.091),h/2,j*.11,.023,h+.051,.021,edge)
      f.box(x,h+.062,j*.087,w+.194,.127,.042,brown)
      f.box(x,h+.132,j*.099,w+.239,.023,.057,edge)
    }
  }
  f.box(x,h+.035,0,w+.156,.069,.149,oak)
  if(!close)return
  f.box(x,h/2,0,w,h,.056,brown)
  for(const k of sides)for(const j of sides){
    f.box(x+k*w*.222,h/2+j*h*.232,.029,w*.375,h*.397,.027,oak)
    f.box(x+k*w*.222,h/2+j*h*.232,.049,w*.323,h*.358,.022,brown)
    f.box(x-w*.44,h/2+j*h*.37,.056,.087,.117,.023,iron)
  }
  f.box(x+w*.39,1,.04,.082,.221,.019,brass)
  f.ball(x+w*.39,1.034,.085,.036,.036,.037,brass)
}

function screen(f,a,b,x,w,H,ground=false,close=false){
  const r=w/2+.078,h=2.058
  function leaf(l,t){
    if(t<=l)return
    const width=t-l,u=(t+l)/2
    f.box(u,H/2,0,width,H,.116,plaster)
    for(const k of sides){
      f.box(u,.071,k*.079,width,.142,.042,oak)
      f.box(u,.154,k*.078,width,.024,.05,brown)
      f.box(u,H-.057,k*.083,width,.116,.05,oak)
    }
    if(ground)f.obstacle(u,0,width,.116)
  }
  if(!w)return leaf(a,b)
  leaf(a,x-r)
  leaf(x+r,b)
  f.box(x,(h+.07+H)/2,0,r*2,H-h-.07,.116,plaster)
  frame(f,x,w,h,close)
  if(ground)for(const k of sides)f.obstacle(x+k*(w/2+.039),0,.078,.172)
  if(close&&ground)f.obstacle(x,0,w,.072)
}

function lamp(p,x,z,h,low){
  const q=face(p,x,z)
  q.cyl(0,h-.02,0,.108,.119,.041,brass,24)
  q.cyl(0,(h+low)/2,0,.013,.013,h-low,brass,14)
  for(const y of [low+.22,h-.064])q.ball(0,y,0,.042,.064,.042,brass)
  gasLantern(q,{y:low,h:.335,r:.162,base:.113,burner:0,tint:'#ffdc9b'})
}

function closeStool(p){
  const white=reliefColour(ivory)
  revolve(p,white,[[.016,.142],[.038,.146],[.101,.107],[.207,.102],[.303,.171],[.387,.201],
    [.398,.194],[.382,.144],[.233,.103],[.197,.052]],{caps:true,steps:30})
  revolve(p,reliefColour(oak),[[.394,.204],[.418,.212],[.43,.204],[.43,.147],[.417,.135],[.394,.142]],{steps:32})
  p.box(0,1.838,-.24,.509,.341,.244,iron)
  p.box(0,2.021,-.24,.531,.031,.27,dark)
  p.cyl(0,.968,-.24,.025,.025,1.404,brass,14)
  p.cyl(.26,1.437,-.117,.005,.005,.871,brass,10)
  p.ball(.26,1.014,-.117,.021,.065,.024,ivory)
}

function passage(f){
  // The service doorway behind the three-sided counter. The cellar
  // stair under the house stair is closed to customers.
  screen(face(f,-5.8,0,pi/2),2.77,5.13,3.75,1.5,2.837,true)
  screen(face(f,0,-5.13),-7.7,-3.88,-6.936,.77,2.837,true,true)
  const cross=face(f,-7.7,0,pi/2)
  screen(cross,6.22,6.58,0,0,2.837,true)
  cross.box(5.675,1.9985,0,1.09,1.677,.116,plaster)
  cross.box(5.675,1.13,0,1.09,.06,.143,oak)
  for(const k of sides)cross.box(5.675,2.78,k*.083,1.09,.116,.05,oak)
  // Close the last part of the cellar stair beside the lounge fire.
  // Keep 38 mm for the tongue-and-groove end between the trimmed
  // opening and the hearth slab, whose end is at x = -8.0825.
  function lining(p,w,n){
    const pitch=w/n
    p.box(0,1.4185,.006,w,2.837,.012,oak)
    for(let j=0;j<n;j++){
      const x=pitch*(j+.5-n/2)
      p.box(x,1.4185,.020,w/n-.0018,2.837,.016,dark)
      p.box(x-pitch/2+.005,1.4185,.029,.006,2.837,.004,brown)
    }
    for(const [y,h] of [[.071,.142],[.153,.019],[2.533,.112],[2.628,.048]])
      p.box(0,y,.032,w,h,.012,dark)
  }
  lining(face(f,-8.04,-5.675,-pi/2),1.09,9)
  for(const k of sides){
    const z=k>0?-5.13:-6.22
    lining(face(f,-7.87,z,k<0?pi:0),.34,3)
    f.box(-8.059,1.4185,z+.019*k,.038,2.837,.038,oak)
  }
  f.obstacle(-7.89,-5.675,.38,1.162)
  screen(face(f,-12.14,0,pi/2),2.77,6.58,5.876,.897,2.837,true)
  screen(face(f,-14.62,0,pi/2),2.77,6.58,5.88,.91,2.837,true)
  for(const x of [-14,-12.76])screen(face(f,0,-5.214),x-.62,x+.62,x,.798,2.837,true,true)
  screen(face(f,-13.38,0,pi/2),2.77,5.214,0,0,2.837,true)
  // Access to each closet from the inner corridor.
  for(const x of [-14,-12.76]){
    const p=face(f,x,-3.179,pi)
    closeStool(p)
    p.obstacle(0,0,.584,.631)
  }
  screen(face(f,-15.8,0,pi/2),2.84,6.81,3.944,1.123,2.837,true)
  f.box(-15.8,3.928,-4.888,.136,2.185,4.097,washColour)
  lamp(f,-13.312,-5.854,2.837,2.32)
  lamp(f,-15.219,-3.813,2.837,2.288)
}

const washColour=material('render','#e6d2aa')
export function publicRooms(f){
  passage(f)
  const north=face(f,-.23,0,-pi/2)
  wainscot(north,-2.1,-.23,1.143,oak,true)
  wainscot(north,-4.65,-3.894,1.143,oak,true)
  wainscot(face(f,0,-6.22),-3.88,-1.18,1.124,oak,true)
  wainscot(face(f,0,-.23,pi),.23,3.185,.788,oak)
  wainscot(face(f,0,-.23,pi),4.464,7.47,.788,oak)
  // Stone panelling and a framed ceiling (NHLE 1186736). The depth
  // of the old panels and the subdivision of the beams are conjectural.
  const turn=face(f,-7.47,0,pi/2)
  for(let j=0;j<4;j++){
    const a=.546+j*.551
    turn.box(a,.614,.038,.546,1.209,.084,stone)
    turn.box(a,.61,.084,.414,.977,.018,'#bda27f')
    for(const k of sides){
      turn.box(a+k*.218,.609,.097,.032,1.038,.033,stone)
      turn.box(a,.61+k*.508,.096,.427,.031,.034,stone)
    }
  }
  turn.box(1.38,1.241,.068,2.309,.077,.153,stone)
  for(const x of [-5.79,-3.326,-1.187]){
    const z=x< -3.88?-5.13:-6.22
    timber(f,[x,2.759,-.23],[x,2.759,z],{width:.183,depth:.155,colour:dark})
    for(const k of sides)f.box(x+k*.079,2.68,(z-.23)/2,.024,.025,-z-.23,oak)
  }
  for(const z of [-1.064,-1.948,-2.832,-3.716,-4.6]){
    f.box(-3.85,2.8,z,7.24,.074,.076,brown)
    for(const k of sides)f.box(-3.85,2.786,z+k*.051,7.24,.048,.032,oak)
  }
  for(const x of [-6.626,-4.54,-2.225,-.72])f.box(x,2.811,-2.677,.055,.051,4.89,oak)
  const lounge=face(f,0,-6.58)
  for(const [a,b] of [[-12.08,-9.846],[-8.051,-7.7]])wainscot(lounge,a,b,2.573,dark)
  wainscot(face(f,-12.082,0,pi/2),2.772,5.285,2.617,dark)
  wainscot(face(f,0,-2.77,pi),9.565,12.082,.817,dark)
  for(const x of [-11.55,-9.549,-7.712])timber(f,[x,2.769,-2.77],[x,2.769,-6.58],{colour:dark})
  wainscot(face(f,0,-7.17),-21.92,-15.91,1.58,red,true)
  wainscot(face(f,0,-3.07,pi),17.349,21.92,.971,red,true)
  for(const [a,b] of [[3.07,4.256],[6.045,7.17]])wainscot(face(f,-21.92,0,pi/2),a,b,1.58,red,true)
  for(const x of [-20.781,-18.822,-17.64])
    truss(face(f,x,-5.12,pi/2),{style:'queen-post',span:4.09,seat:4.892,rise:1.971,depth:.206,colour:oak})
  for(const k of sides)for(const m of [.37,.72])
    f.box(-18.975,6.922-1.969*m,-5.12+k*2.073*m,6.04,.114,.155,oak)
  lamp(f,-2.254,-2.904,2.839,2.321)
  lamp(f,-5.023,-1.345,2.839,2.343)
  lamp(f,-10.138,-4.622,2.837,2.379)
  for(const x of [-20.781,-18.822])lamp(f,x,-5.12,4.788,2.843)
}

function nightTable(f,x,z){
  const p=face(f,x,z)
  for(const j of sides)for(const k of sides)p.box(j*.169,.296,k*.169,.039,.592,.039,brown)
  for(const y of [.098,.587])p.box(0,y,0,.408,.032,.403,oak)
  revolve(p,reliefColour(brass),[[.603,.071],[.617,.091],[.631,.038],[.738,.019],[.772,.037],[.8,.023]],{steps:20})
  p.cyl(0,.873,0,.015,.015,.154,ivory,12)
  p.cyl(0,.955,0,.002,.002,.017,iron,8)
}

export function household(p){
  const a=placed(p,0,0,0,first),b=placed(p,0,0,0,second),h=second-first-.203
  for(const [x,u,v,c,w] of partitions)screen(face(a,x,0,pi/2),u,v,c,w,x< -8.83?3.084:h)
  screen(face(a,0,-5.13),-7.7,-3.88,0,0,h)
  for(const [x,z,w] of beds)bedstead(face(a,x,z),w,w>1.2)
  for(const [x,z,w] of chests)washstand(face(a,x,z,x< -9?pi/2:-pi/2),w)
  for(const [x,z] of [[-10.316,-3.278],[-2.973,-2.948],[-14.923,-3.183]])rug(a,x,-z,1.073,.958,'#763938')
  nightTable(a,-2.474,-4.023)
  nightTable(a,-11.47,-5.934)
  nightTable(a,-14.136,-5.924)
  writingDesk(a,-2.95,-.867,pi)
  teaTable(a,-5.895,-.894,0,2)
  closeStool(face(a,-13.05,-6.186))
  screen(face(a,0,-4.645),-13.647,-12.42,-13.044,.808,3.084)
  halfCurtain(a,-6.246,.847,1.077,.627)
  halfCurtain(face(a,0,-6.45,pi),1.614,.877,1.096,.585)
  for(const q of [a,b]){
    const wall=face(q,0,-.23,pi)
    picture(wall,2.977,1.774,0,3,1.137,2.287)
    wainscot(wall,.23,4.205,.718,oak,true)
  }
  for(const [x,z] of [[-2.333,-2.49],[-5.842,-2.702],[-10.55,-4.223],[-14.624,-4.129]]){
    const height=x< -9?3.084:h
    gasPendant(a,x,z,height,2.297)
    if(x< -4)picture(face(a,x,x< -9?-6.58:-5.13),0,1.703,0,x< -9?1:2,.824,x===-10.55?1.258:2.33)
  }
  bedstead(face(b,-1.45,-3.235),1.018,false)
  bedstead(face(b,-6.39,-2.852,pi/2),.952,false)
  washstand(face(b,-.614,-1.319,-pi/2),1.074)
  writingDesk(b,-3.003,-.913,pi)
  rug(b,-3.865,2.834,1.627,2.041,'#405553')
  for(const x of [-4.837,-3.293,-1.141])timber(b,[x,2.489,-.23],[x,2.489,-6.22],{colour:oak})
  for(const x of [-2.05,-5.214])gasPendant(b,x,-3.164,2.578,2.213)
}
