// King's Arms Hotel, 1907. Edward and Jessie George's house (Oxford
// History, 40 Holywell Street, returns for 1901 and 1911). The sale of
// 7 June 1879 distinguishes bars, coffee room and sitting rooms.
// Bellamy POX0106810, 1900: broad first opening, two narrower sashes,
// street tablets hard against the arris and a flush board above them.
// NHLE 1335897 identifies the reeded, pedimented three-light and the
// return of the dentil course. Five windows on Parks Road. Use Graham,
// POX0562389 (2009), for the hip above them. West spacing and paint
// estimated. Taunt POX0143800 (1895), looking west, shows the narrow
// break between houses, two rainwater pipes, the unbroken sill string
// on the taller range and flowers at the east ground window. Retain
// these for 1907. Reconstruct sections, materials and ironwork.
import {placed,retain} from '../../core/placement.js'
import {run,face,pi,sides,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {stackBearing} from '../../architecture/roofs/chimney.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {course,profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {pipeSocket,pipeShoe,eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {laidEaves} from '../../architecture/roofs/cover.js'
import {gutter} from '../../architecture/roofs/rainwater.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture,halfCurtain} from '../../architecture/sittingRoom.js'
import {chair} from '../../architecture/furnishings.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {umbrellas} from '../../architecture/drapery.js'
import {from,to,depth,rise} from '../../survey/kingsArms.js'
import {shade,settleBack} from '../north/lambRooms.js'
import {brass,old,black,nut,ebony,elm,edge,frame,pipe} from '../north/lambCabinet.js'
import {hearth} from './wheatsheafBar.js'
import {fittings} from './kingsArmsFittings.js'
import {flowerBox} from './cornmarketEastJoinery.js'

const plaster=material('render','#edd6ac'),ivory=material('paint','#f5e9cf')
const green=material('paint','#254837'),claret=material('paint','#722e24')
const stone=material('ashlar','#c6b697'),oak=material('wood','#6b3925')
const putty=material('paint','#d3c6aa'),lead=material('lead','#726e65')
const cast=material('iron','#383933'),zinc=material('iron','#777561')
const weathered=material('render','#c7bdab'),sand=material('ashlar','#b4a58b')
const ceiling=2.98,leaf=.38,half=4.47,back=depth-leaf,door=1.839
const rail=profile(-.005,0).projection(.027).ovolo(.015,.018)
  .fillet(.011).cavetto(.017,.024).astragal(.006).points

// Return the cornice and the slate round the Parks Road end only.
// Keep the square gable at the party stack over the bar fireplace.
function roof(f,{width,depth,eaves,rise,colour}){
  const e=.214,hip=depth/2+e,fall=rise/(depth/2),y=eaves+.096
  roofPlanes(f,{wings:[{x:-e/2,z:-depth/2,y:y-e*fall,width:width+e,depth:2*hip,
    hip:[hip,0],rise:rise+e*fall}],colour,thickness:.108})
  const lo=-width/2-e,hi=width/2,lip=y-e*fall
  const path=[[hi,-depth-e],[lo,-depth-e],[lo,e],[hi,e]]
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    laidEaves(f,[x,lip,z],[u,lip,v],fall,colour)
  }
  stackBearing(f,hip/2,y+rise,-depth/2,width-hip,depth,fall)
  f.gable(width/2-.111,eaves,-depth/2,.222,rise,depth,plaster)
}

function screw(f,x,y,z,r,metal,angle=0){
  f.cyl(x,y,z,r*.91,r,.005,metal,12,0,pi/2)
  f.box(x,y,z+.0026,r*1.46,.0016,.0008,black,0,angle)
}

function tablet(f,x,y,w,h,text,bg,fg,round=false){
  const p=face(f,x,0),end=(w-h)/2
  // The two screws go into the ears, clear of the lettering.
  for(const [z,d,r,col] of [[.014,.032,0,cast],[.032,.009,.008,ivory],[.039,.008,.016,bg]]){
    p.box(0,y,z,round?2*end:w-2*r,h-2*r,d,col)
    if(round)for(const k of sides)p.cyl(k*end,y,z,h/2-r,h/2-r,d-.001,col,32,0,pi/2)
  }
  p.sign(text,0,y,.044,w-(round?h:.115),h-.039,bg.tint,fg.tint)
  for(const k of sides)screw(p,k*(w/2-.037),y,.044,.01,zinc,k*.58)
}

// Work the weather face to a thinner edge at the bead. Each mitre
// stops in the rebate of the next member, including the side lights.
function bedGlass(p,x,y,z,span,h,n){
  const step=(span-.077)/n,l=h/2-.062
  for(let i=0;i<n;i++)for(const k of sides){
    const a=x-span/2+.0385+i*step+(i?.011:.0095)
    const b=x-span/2+.0385+(i+1)*step-(i===n-1?.0095:.011)
    const u=y+(k===1?.012:-l),v=y+(k===1?l:-.012)
    const section=[[-.007,0],[-.007,.004],[-.001,.018],[.002,.02],[.002,0]]
    sweep(p,reliefColour(putty),[[a,u,z],[b,u,z],[b,v,z],[a,v,z]],section,
      {loop:true,closed:true,up:[0,0,1],range:95})
  }
}

const throat=profile(-.028,-.095,.0005).projection(.107).drip(.013,.007)
  .projection(.027).beak(.007,.004).fillet(.064).weather(.008,.005).weather(.127,.019).points
const staff=profile(0,-.015,.0004).projection(.008).ovolo(.007,.008).fillet(.003)
  .projection(.008).fillet(.015).projection(.006).astragal(.004).projection(.004).fillet(.009).points
function sashBox(a,b,y,w,h){
  const r=w/2-.061
  runMoulding(a,{path:[[-w/2-.113,b,0],[w/2+.113,b,0]],section:throat,colour:stone})
  runMoulding(a,{path:[[r,b,-.026],[r,y+h/2-.041,-.026],[-r,y+h/2-.041,-.026],[-r,b,-.026]],
    section:staff,colour:ivory,plane:'elevation'})
  for(const k of sides){
    const x=k*(w/2-.026)
    for(const v of [b+.081,y-.047,y+h/2-.081])screw(a,x,v,-.026,.005,zinc,k*.45)
    a.box(x,b+.051,-.025,.045,.003,.002,putty)
  }
}

// The side lights have their own boxes. Upper sashes pass outside
// the lower ones. Carry the staff beads round the room side as well.
function sash(f,id,x,y,w,h,wide=false){
  f.opening({id,x,y,width:w,height:h,lights:wide?5:3,rows:4,kind:'sash',trim:ivory},()=>{
    const a=face(f,x,0),p=retain(a,'kings-arms-sashes')
    const b=y-h/2
    for(const k of sides){
      const u=k*(w/2-.043)
      p.box(u,y,-.183,.086,h,.312,ivory)
      p.box(k*(w/2+.04),y,-.378,.108,h+.1,.053,oak)
      p.box(0,y+k*(h/2-.035),-.182,w,.07,.303,ivory)
      p.box(0,y+k*(h/2+.032),-.354,w+.196,.073,.103,nut)
    }
    p.box(0,b-.041,-.235,w+.229,.092,.449,stone)
    p.box(0,b-.018,-.348,w+.202,.048,.224,nut)
    sashBox(a,b,y,w,h)
    for(const [u,span,n] of wide?[[-.867,.424,1],[0,1.222,3],[.867,.424,1]]:[[0,w-.172,3]]){
      if(u)p.box(Math.sign(u)*.633,y,-.182,.053,h,.279,ivory)
      for(const k of sides){
        const mid=y+k*(h-.14)/4,z=k>0?-.105:-.177,l=(h-.14)/2
        for(const j of sides){
          p.box(u+j*(span/2-.024),mid,z,.048,l,.064,ivory)
          p.box(u,mid+j*(l/2-.031),z,span,.062,.065,ivory)
          clearPane(face(a,u,z+.13*j,j<0?pi:0),0,mid,span-.071,l-.078)
          p.box(u+j*(span/2-.01),mid,z-.043,.019,l,.022,nut)
        }
        for(let j=1;j<n;j++)p.box(u+(j/n-.5)*(span-.077),mid,z,.022,l-.122,.042,ivory)
        p.box(u,mid,z,span-.087,.024,.042,ivory)
        bedGlass(a,u,mid,z,span,l,n)
        for(const j of sides){
          const x=u+j*(span/2-.024)
          for(const v of [mid-l/2+.03,mid+l/2-.03])p.cyl(x,v,z+.032,.005,.005,.002,putty,8,0,pi/2)
        }
        if(k===1)runMoulding(a,{path:[[u-span/2,y+.005,z+.03],[u+span/2,y+.005,z+.03]],colour:ivory,
          section:[[0,0],[.012,-.003],[.014,.002],[.014,.009],[.009,.015],[0,.018]]})
      }
      p.box(u,y,-.19,.072,.021,.092,brass)
      p.ball(u,y+.013,-.199,.016,.017,.016,old)
      if(!u)for(const k of sides){
        p.cyl(k*.203,b+.117,-.24,.009,.009,.116,brass,9,pi/2)
        for(const j of sides)p.cyl(k*.203+j*.052,b+.117,-.221,.009,.009,.048,brass,9,0,pi/2)
      }
    }
    if(!wide)halfCurtain(a,0,b+.052,w-.158,.482)
  })
}

// On the south the architrave turns at the head but stops square on
// the sill. The paired outer flats flank three half-round reeds. Carry
// a much simpler bead to the attic, where Taunt shows no heavy hoods.
// Trace the section in elevation, out across the face of the casing.
const jamb=[[0,-.006],[0,.052],[.006,.055],[.006,.063],[.013,.063],[.013,.056]]
for(let i=0;i<3;i++){
  const x=.014+i*.022
  jamb.push(...samples(7,t=>[x+.01*(1-Math.cos(pi*t)),.056+.012*Math.sin(pi*t)]))
}
jamb.push([.081,.056],[.081,.067],[.087,.071],[.095,.071],[.099,.065],[.099,-.005])
const slim=[[0,-.009],[0,.021],[.008,.021],[.012,.029],[.019,.033],[.021,.026],
  [.027,.026],[.027,.037],[.034,.042],[.047,.042],[.05,.039],[.05,-.008]]
const cap=profile(-.006,0,.00055).projection(.085).astragal(.005).fillet(.011)
  .projection(.011).cymaReversa(.026,.037).projection(.021).drip(.011,.004)
  .projection(.012).fillet(.026).weather(.154,.016).points
function casing(f,x,y,w,h,reeded=false){
  const t=y+h/2,b=y-h/2,r=w/2
  const p=face(f,x,0)
  runMoulding(p,{path:[[r,b,0],[r,t,0],[-r,t,0],[-r,b,0]],section:reeded?jamb:slim,
    plane:'elevation',colour:reeded?stone:putty})
  if(reeded){
    runMoulding(p,{path:[[-r-.124,t+.059,0],[r+.124,t+.059,0]],section:cap,colour:stone})
    for(const k of sides)p.box(k*(r+.057),b-.031,.026,.106,.068,.092,stone)
  }
}
function upper(f){
  for(const [i,x] of [-2.41,.523,3.154].entries()){
    const w=i?1.407:2.329,y=4.894,h=2.074
    f.opening({id:'first-'+i,x,y,width:w,height:h,lights:i?3:5,rows:4,kind:'sash',trim:ivory})
    casing(f,x,y,w,h,true)
    casing(f,x,7.738,1.407,1.719)
    const p=face(f,x,0)
    p.box(0,3.759,.018,w+.208,.072,.098,stone)
    if(i)continue
    for(const k of sides){
      p.box(k*.665,y,.007,.082,h,.121,ivory)
      p.box(k*.665,y,.069,.049,h,.016,putty)
      for(const j of sides)p.cyl(k*.665+j*.029,y,.077,.006,.006,h,ivory,12)
    }
    p.gable(0,6.023,.051,.146,.466,2.521,weathered,pi/2)
    // A lead cap covers the projecting bed. The bed's lower fillet
    // becomes the quirk running under both slopes of the pediment.
    runMoulding(p,{path:[[-1.338,6.074,0],[1.338,6.074,0]],section:[[0,0],[.175,0],
      [.184,.006],[.184,.013],[.177,.017],[0,.026]],colour:lead})
    const rake=[[.023,-.003],[.023,.129],[.017,.14],[.008,.14],[.008,.149],[-.004,.149],
      [-.009,.16],[-.019,.162],[-.025,.166],[-.034,.179],[-.039,.19],[-.063,.19],[-.068,-.003]]
    const path=[[-1.348,6.02,0],[0,6.53,0],[1.348,6.02,0]]
    runMoulding(p,{path,section:rake,colour:stone,plane:'elevation'})
    runMoulding(p,{path,section:[[-.055,.186],[-.055,.198],[-.07,.198],[-.079,-.002],[-.066,-.002]],
      colour:lead,plane:'elevation'})
  }
}


const cavetto=profile(0,0,.0006).projection(.071).astragal(.008).projection(.038)
  .cavetto(.019,.029).fillet(.017).projection(.031).fillet(.011).points
const cornice=profile(0,0,.0005).projection(.168).fillet(.012)
  .projection(.023).astragal(.006).fillet(.009).projection(.026)
  .drip(.013,.005).projection(.014).fillet(.042).projection(.008).fillet(.014)
  .cymaRecta(.029,.048).fillet(.019).weather(.103,.018).points
const tooth=stockSection('kings-arms/dentil',[[-.5,-.5],[.45,-.5],[.5,-.432],
  [.5,.36],[.459,.36],[.459,.439],[.5,.439],[.5,.5],[-.5,.5]])(ivory)
const string=profile(0,0,.0005).projection(.042).ovolo(.023,.019).fillet(.008)
  .projection(.028).drip(.011,.005).projection(.008).fillet(.041).weather(.096,.017).points
const fascia=profile(0,0,.0005).projection(.076).cavetto(.021,.018).projection(.024)
  .fillet(.012).astragal(.008).projection(.017).fillet(.021).weather(.138,.009).points

// Taunt's hairline descending between the first and second windows is
// much slighter than the pipe at the change of eaves. Keep the spigots
// behind the socket bands. Turn the offset clear of the sill and fascia.
function rain(f,x,r,lip=9.212){
  const p=face(f,x,0),z=.105
  const bends=[[.315,.169],[2.59,.169],[2.644,.176],[2.744,.221],[2.795,.224],
    [3.848,.224],[3.897,.211],[4.028,.116],[4.073,z],[8.66,z],[8.71,.116],
    [8.955,.272],[9.012,.279],[lip-.068,.279]]
  pipe(p,bends.map(([y,d])=>[0,y,d]),r,cast,[1,0,0])
  for(const [y,d] of [[.324,.169],[2.48,.169],[3.493,.224],[4.154,z],[6.428,z],[8.579,z]])
    pipeSocket(p,0,y,d,r,cast)
  pipeShoe(p,0,.315,.169,r,cast)
  revolve(p,reliefColour(cast),[[lip-.166,r],[lip-.155,r+.013],[lip-.146,r+.013],
    [lip-.144,r+.007],[lip-.126,r+.008],[lip-.116,.068],[lip-.078,.081],
    [lip-.074,.086],[lip-.068,.086]],{z:.279,steps:16,caps:true})
}

// Along the hip the irons of the channel are let into the projecting
// eaves, so the gutter can turn both corners without a second hopper.
function roofLine(a,f,rear){
  const end=a.w/2
  const path=[[end,9.212,-depth-.198],[-end-.198,9.212,-depth-.198],
    [-end-.198,9.212,.198],[end,9.212,.198]]
  gutter(a,{path,colour:reliefColour(cast)})
  for(const [p,mitres] of [[a,[1,0]],[f,[1,1]],[rear,[0,1]]]){
    p.moulding({y:9.023,profile:cornice,mitres,colour:ivory})
    p.moulding({y:8.85,profile:cavetto,mitres,colour:stone})
    const n=Math.round(p.w/.166)
    const q=retain(p,'kings-arms-eaves')
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*p.w/n
      q.box(x,8.97,.091,.084,.115,.186,tooth)
      if(i%5===2||i===n-1){
        const section=samples(11,t=>[.292-.098*Math.cos(t*pi),-.099*Math.sin(t*pi)])
        sweep(p,reliefColour(cast),[[x-.013,9.212,0],[x+.013,9.212,0]],
          [...section,...section.slice().reverse().map(([d,v])=>[d,v+.008])],{closed:true,caps:true})
        q.box(x,9.138,.228,.034,.025,.173,cast)
        q.cyl(x,9.206,.388,.006,.006,.014,zinc,8,0,pi/2)
      }
    }
    if(p!==f)q.box((p===a?1:-1)*(p.w/2-.005),9.167,.292,.01,.088,.184,cast)
  }
  // Place one block across each mitre, clear of both terminal teeth.
  for(const z of [.088,-depth-.088]){
    a.box(-end-.088,8.97,z,.162,.115,.162,ivory)
    a.box(-end-.088,8.924,z,.174,.014,.174,putty)
    a.box(-end-.088,8.961,z,.107,.118,.107,stone)
  }
  rain(a,-1.026,.033)
  rain(a,end-.183,.046)
  rain(rear,-end+.232,.043)
}

// Bellamy shows no lettering running along the Holywell fascia.
// The small board is almost flush with the stucco. Its emblem is
// indistinct. The crown and lettering are a reconstruction.
function crest(a){
  const p=face(a,-4.261,.061),y=4.337
  for(const k of sides)p.box(k*.466,y+.024,-.03,.076,1.588,.074,oak)
  p.box(0,y,.034,1.074,1.747,.083,green)
  frame(p,0,y,.077,.962,1.631,old,.032)
  frame(p,0,y,.077,1.046,1.712,green,.016)
  frame(p,0,y,.077,.946,1.615,brass,.006)
  for(const k of sides){
    for(const h of [3.498,5.172])screw(p,k*.495,h,.078,.008,old,k*.49)
    p.box(k*.487,y,.077,.003,1.635,.002,black)
    p.box(k*.439,y,.076,.004,1.609,.003,black)
  }
  runMoulding(p,{path:[[-.551,5.204,0],[.551,5.204,0]],colour:lead,
    section:[[0,0],[.119,-.009],[.124,-.022],[.132,-.022],[.132,.002],[0,.018]]})
  for(const [label,h] of [['KING’S',4.131],['ARMS',3.835]]){
    p.box(0,h,.087,.914,.274,.033,green)
    p.sign(label,0,h,.105,.906,.264,green.tint,ivory.tint)
  }
  const crown=face(p,0,.086)
  crown.box(0,4.544,.013,.494,.131,.028,claret)
  for(const k of sides){
    crown.box(0,4.536+k*.049,.031,.537,.027,.029,brass)
    for(const x of [.126,.275]){
      crown.beam(k*x*.821,4.578,.029,k*x,4.784,.029,.037,old)
      crown.ball(k*x,4.799,.031,.041,.043,.034,brass)
      for(let i=0;i<3;i++)crown.ball(k*x*(.86+.053*i),4.623+i*.052,.049,.012,.013,.009,brass)
    }
    pipe(crown,samples(11,t=>[k*.275*Math.cos(t*pi/2),4.79+.121*Math.sin(t*pi/2),.029]),
      .016,brass,[0,0,1])
    for(let i=0;i<5;i++){
      const t=(i+.5)*pi/10
      crown.ball(k*.278*Math.cos(t),4.79+.125*Math.sin(t),.043,.014,.014,.011,ivory)
    }
  }
  for(let i=-2;i<=2;i++){
    crown.box(.092*i,4.537,.034,.046,.046,.014,brass,0,pi/4)
    crown.box(.092*i,4.537,.043,.027,.027,.008,i%2?green:claret,0,pi/4)
  }
  crown.box(0,4.786,.027,.032,.418,.036,brass)
  crown.ball(0,4.881,.036,.048,.048,.032,brass)
  crown.box(0,4.971,.031,.132,.03,.036,brass)
}
// Carry the setting coat over the ends of the lining. Bellamy shows
// lost limewash beside the plinth and a worn, pale corner below the
// street tablets. Stop the rendering short of the first sash box.
function cornerCoat(f,k,worn){
  const p=face(f,k*f.w/2,0),wall=material('render','#e0d8c6')
  const section=(y,w,d)=>[[0,-.003],[w-.035,-.003],[w,0],[w-.04,d],[0,d]]
    .map(([x,z])=>[-k*x,y,z])
  loft(p,reliefColour(wall),[section(.309,.471,.006),section(.642,.529,.007),
    section(1.682,.507,.006),section(2.82,.536,.005)],{smooth:false,caps:true})
  if(!worn)return
  const patch=(y,u,w)=>[[u,.004],[u+w,.004],[u+w,.009],[u,.009]].map(([x,z])=>[-k*x,y,z])
  loft(p,reliefColour(material('render','#cbc0aa')),[patch(.314,.006,.249),
    patch(.365,.002,.143),patch(.389,.008,.151),patch(.417,.013,.108),
    patch(.498,.014,.069),patch(.509,.004,.074),patch(.588,.019,.029),
    patch(.627,.012,.037),patch(.661,.016,.008)],{smooth:false,caps:true})
}
function outside(a,f,rear){
  upper(a)
  roofLine(a,f,rear)
  cornerCoat(a,-1)
  cornerCoat(f,1,true)
  cornerCoat(f,-1)
  for(const [p,k,name,w] of [[a,-1,'HOLYWELL STREET',1.751],[f,1,'PARKS ROAD',1.327]]){
    const mitres=p===a?[1,0]:[0,1]
    p.moulding({y:.052,profile:[[0,-.255],[.065,-.255],[.065,.229],[.06,.239],
      [.038,.247],[.031,.255],[.03,.261],[0,.261]],mitres,colour:sand})
    p.moulding({y:3.681,profile:string,mitres,colour:stone})
    p.moulding({y:2.813,profile:fascia,mitres,colour:stone})
    p.moulding({y:3.398,profile:fascia,mitres,colour:stone})
    p.moulding({y:3.464,profile:[[0,0],[.137,-.01],[.144,-.018],[.15,-.018],
      [.15,-.003],[0,.014]],mitres,colour:lead})
    p.box(0,3.145,.031,p.w,.54,.087,p===a?weathered:green)
    tablet(face(p,0,.077),k*((p.w-w)/2-.107),3.037,w,.239,name,ivory,black,p===f)
    const n=Math.floor(p.w/.79)
    for(let i=1;i<n;i++){
      const x=p.w*(i/n-.5)
      if(p===f&&Math.abs(x)<1.118)continue
      p.box(x,.083,.064,.006,.39,.003,weathered)
    }
  }
  // One corner board closes the mitre of the two fascia boards.
  a.box(-a.w/2-.032,3.139,.033,.087,.533,.084,weathered)
  const sign=face(f,0,.075)
  sign.box(0,3.14,.017,7.096,.503,.04,green)
  sign.sign('KING’S ARMS HOTEL',0,3.14,.04,7.004,.443,green.tint,brass.tint)
  frame(sign,0,3.14,.038,7.031,.461,old,.009)
  frame(sign,0,3.14,.038,7.069,.483,green,.011)
  for(const k of sides)for(const y of [2.949,3.333])screw(sign,k*3.518,y,.044,.0075,brass,k*.32)
  crest(a)
  for(const x of [-4.197,-2.19,0,2.19,4.197]){
    casing(f,x,4.682,1.262,1.841,true)
    casing(f,x,7.74,1.262,1.777)
  }
}

// Reconstructed wall brackets and gas feed. The hinged pane sits in a
// folded channel under the skirt. Its latch opens on the street.
function lantern(p){
  const b=retain(p,'kings-arms-bracket')
  b.box(0,1.89,.035,.094,.653,.081,cast)
  for(const k of sides){
    const y=1.89+k*.318
    b.cyl(0,y,.033,.047,.047,.074,cast,24,0,pi/2)
    b.cyl(0,y,.08,.016,.016,.026,black,6,0,pi/2)
    screw(p,0,y,.094,.009,zinc,k*.87)
  }
  frame(p,0,1.89,.076,.061,.533,black,.008)
  b.box(0,2.013,.257,.045,.051,.502,black)
  b.box(0,2.044,.265,.056,.011,.416,cast)
  // A bent flat under the gas tube, with its end curled back on itself.
  const bow=[[0,1.619,.074],[0,1.681,.092],[0,1.778,.127],
    [0,1.871,.182],[0,1.949,.269],[0,1.982,.348],[0,1.992,.449]]
  pipe(p,bow,.016,cast,[1,0,0])
  const roll=samples(27,t=>{
    const r=.078-.067*t,u=1.691*pi*t
    return [0,1.916+r*Math.cos(u),.165+r*Math.sin(u)]
  })
  pipe(p,roll,.009,cast,[1,0,0])
  b.ball(...roll.at(-1),.015,.015,.015,black)
  pipe(p,[[.034,1.708,.061],[.034,1.708,.105],[.034,1.984,.105],
    [.034,2.015,.142],[.034,2.015,.411],[0,2.054,.455]],.008,old,[1,0,0])
  b.cyl(.034,1.784,.105,.018,.018,.063,old,6)
  b.cyl(.057,1.784,.105,.008,.011,.048,brass,8,pi/2)
  b.box(.082,1.784,.105,.011,.056,.015,brass,0,0,.62)
  gasLantern(face(p,0,.455,pi/4),{y:2.354,h:.348,r:.195,base:.123,tint:'#ffdfa1'})
  for(const [h,r] of [[2.06,.074],[2.096,.079],[2.139,.084],[2.719,.079],[2.773,.074]])
    b.cyl(0,h,.455,r,r-.004,.012,cast,16)
  for(let i=0;i<4;i++){
    const q=face(p,0,.455,i*pi/2)
    for(const [h,r] of [[2.184,.09],[2.507,.139]]){
      q.box(0,h,r,2*r+.009,.017,.01,cast)
      q.box(0,h+.004,r+.006,2*r-.007,.003,.003,zinc)
    }
    for(const k of sides)q.beam(k*.08,2.181,.089,k*.129,2.514,.137,.008,cast)
    if(i)continue
    for(const t of [.24,.73]){
      const h=2.18+.348*t,d=.091+.05*t
      q.cyl(-d,h,d,.007,.007,.048,old,10,0,.147,.785)
      for(const k of sides)q.ball(-d,h+k*.023,d+k*.003,.008,.006,.008,old)
    }
    q.box(.116,2.346,.121,.046,.012,.009,old)
    screw(q,.105,2.346,.128,.005,brass)
  }
  b.cyl(0,2.923,.455,.029,.045,.041,black,12)
  b.ball(0,2.949,.455,.021,.025,.021,cast)
}

function hinge(f,k){
  const p=face(f,k*(door/2-.006),-.046)
  for(const y of [.425,1.054,1.918]){
    p.box(k*.048,y,.007,.113,.147,.012,old)
    p.box(-k*.028,y,-.04,.011,.146,.089,old)
    for(let i=-2;i<=2;i++){
      p.cyl(-k*.017,y+i*.029,0,.014,.014,.027,i%2?old:brass,12)
      if(i%2)continue
      const q=face(p,-k*.033,-.042,-k*pi/2)
      screw(q,k*(i?.018:-.026),y+i*.026,.001,.005,brass,k*.53)
    }
    for(const j of sides)p.ball(-k*.017,y+j*.071,0,.015,.009,.015,brass)
  }
}

// Pull through the right-hand casing for the hotel bell. Keep its
// spindle off the path of the leaf and out of the gas bracket seat.
function bell(f,x){
  const p=face(f,x,.111),y=1.234
  p.box(0,y,.008,.113,.241,.019,old)
  frame(p,0,y,.017,.092,.21,brass,.007)
  for(const j of sides){
    p.cyl(0,y+j*.119,.008,.037,.037,.018,old,16,0,pi/2)
    screw(p,0,y+j*.125,.019,.006,brass,.53*j)
  }
  for(const [z,r,R,d,col] of [[.023,.039,.042,.013,brass],[.034,.026,.037,.013,old],
    [.049,.009,.012,.024,brass],[.076,.014,.01,.033,old],[.091,.027,.012,.013,brass]])
    p.cyl(0,y,z,r,R,d,col,16,0,pi/2)
  p.ball(0,y,.112,.036,.036,.029,ebony)
  p.cyl(0,y,.14,.009,.012,.005,brass,16,0,pi/2)
}

function doorway(f){
  f.door({id:'door',width:door,height:2.116,sill:rise,kind:'clear',paired:true,
    walkThrough:'both',paint:green.tint,trim:ivory.tint,fanlight:'square',fanHeight:.356})
  const p=placed(f,0,0,0,rise)
  p.box(0,-.137,-.02,2.03,.27,.72,stone)
  p.box(0,.002,-.013,door,.006,.104,brass)
  // Bed the outer leaf of the came in the glass, with narrow solder
  // joints at each intersection. The transom itself is fixed.
  const mid=2.116+(.356+2.116*.093/2.4)/2
  for(let i=-1;i<=1;i++){
    const x=door*i/3
    for(const k of sides){
      p.box(x,mid+k*.081,-.047,door/3-.009,.005,.003,lead)
      p.box(x+k*.241,mid,-.047,.005,.253,.003,lead)
      for(const j of sides)p.ball(x+k*.241,mid+j*.081,-.045,.005,.005,.0016,zinc)
    }
  }
  for(let i=-4;i<=4;i++)p.box(i*.195,0,.205,.131,.004,.175,'#887566')
  for(const k of sides){
    const u=k*(door/2+.081)
    p.box(u,1.295,-.197,.149,2.59,.41,oak)
    p.box(u,1.295,-.402,.204,2.59,.068,nut)
    p.box(u,.146,.048,.249,.292,.239,stone)
    p.box(u,2.48,.057,.249,.138,.239,stone)
    const leaf=face(p,k*(door/2-.006),-.046-(door/2-.012)/2,-k*pi/2)
    for(const j of sides)clearPane(face(leaf,0,j*.13,j<0?pi:0),0,1.548,.588,.804)
    p.obstacle(k*(door/2-.02),-.504,.075,.918)
    lantern(placed(p,k*1.351,0,0,-.238))
    hinge(p,k)
    p.box(u,1.355,.053,.126,2.147,.116,ivory)
    for(let i=-2;i<=2;i++)p.cyl(u+i*.021,1.355,.11,.009,.009,2.142,putty,10)
    for(const [y,h] of [[.296,.017],[.32,.012],[2.388,.021],[2.412,.019]])
      p.box(u,y,.061,.19,h,.149,ivory)
    p.box(u,.183,.169,.13,.103,.006,sand)
    frame(p,u,.183,.171,.13,.103,stone,.009)
    for(const j of sides)screw(p,u+j*.047,.183,.174,.006,old,j*.57)
  }
  bell(p,door/2+.081)
  p.box(0,2.562,-.274,2.36,.102,.333,nut)
  p.box(0,2.545,.094,2.391,.11,.407,stone)
  runMoulding(p,{path:[[-1.191,2.523,.29],[1.191,2.523,.29]],
    section:profile(0).projection(.019).astragal(.007).cymaReversa(.021,.028)
      .projection(.016).fillet(.019).weather(.056,.012).points,colour:ivory})
}

// Conceal the screws of the narrow lead flashings under the return.
// The boarding, hitching rings, vents and weather hoods in the yard
// are inferred from the service uses in the 1879 sale particulars.
function serviceHood(f,x,head,width,projection){
  const p=placed(f,x,0,0,head),r=width/2,d=projection
  p.box(0,.076,d*.48,width,.122,d+.035,oak)
  p.box(0,.074,d,width+.036,.119,.029,elm)
  p.box(0,.167,d/2,width+.09,.027,d+.072,lead,0,0,.118)
  p.box(0,.245,.014,width+.104,.171,.035,lead)
  p.box(0,.33,.023,width+.121,.012,.049,zinc)
  for(let i=-1;i<=1;i++){
    p.cyl(i*width*.39,.186,d/2,.008,.008,d+.048,lead,10,0,pi/2+.118)
    screw(p,i*width*.39,.302,.032,.007,zinc,i*.7)
  }
  for(const k of sides){
    const u=k*(r-.13)
    p.box(u,-.125,.05,.093,.401,.109,oak)
    p.beam(u,-.283,.055,u,.022,d-.056,.071,oak)
    p.box(u,.015,d*.5,.114,.065,d+.006,oak)
    for(const y of [-.273,-.061])screw(p,u,y,.106,.011,cast,k*.83)
    screw(p,u,.079,d+.016,.007,cast)
  }
}
function vent(f,x,y){
  const p=face(f,x,0)
  p.box(0,y,.005,.495,.235,.019,black)
  frame(p,0,y,.017,.481,.224,sand,.032)
  frame(p,0,y,.015,.445,.196,cast,.009)
  for(let i=-5;i<=5;i++)p.box(.038*i,y,.019,.009,.198,.019,cast)
  for(let i=-2;i<=2;i++)p.box(0,y+.038*i,.027,.445,.008,.011,cast)
  for(const k of sides)screw(p,.218*k,y,.034,.008,zinc,k*.42)
}
function tether(f,x){
  const p=face(f,x,0)
  p.box(0,1.132,.021,.128,.182,.047,cast)
  for(const k of sides)screw(p,0,1.132+k*.068,.045,.013,black)
  p.cyl(0,1.132,.079,.017,.023,.093,cast,12,0,pi/2)
  pipe(p,samples(21,t=>[0,1.132+.03*Math.sin(2*pi*t),.132+.03*Math.cos(2*pi*t)]),
    .009,cast,[1,0,0])
  pipe(p,samples(26,t=>[.06*Math.cos(2*pi*t),1.044+.06*Math.sin(2*pi*t),.136]),
    .011,zinc,[0,0,1])
}
function yardWall(rear){
  serviceHood(rear,3.266,rise+2.19,1.497,.423)
  for(let i=-1;i<=1;i++){
    const x=rear.w*i/3
    for(let j=1;j<=2;j++)casing(rear,x,3+(j-.5)*3.1105,1.016,1.52)
    if(i<1)vent(rear,x,.487)
  }
  rear.moulding({y:.114,profile:[[0,-.29],[.048,-.29],[.048,.159],[.029,.181],[0,.189]],colour:sand})
  rear.moulding({y:2.881,profile:string,colour:sand})
}

// The early cornice is deeper than its neighbour. Between two modillions
// a panel of soffit returns to the wall. Their throats run across the
// underside of each projecting end, under a stepped cap.
const consoleBlock=stockSection('kings-arms/modillion',[[-.5,-.5],[-.16,-.5],
  [-.14,-.461],[-.14,-.371],[-.083,-.328],[-.029,-.308],[.049,-.31],
  [.11,-.323],[.221,-.324],[.264,-.278],[.296,-.182],[.307,-.028],
  [.356,.052],[.463,.061],[.5,.107],[.5,.319],[.415,.319],[.415,.5],[-.5,.5]])(stone)
function eastCornice(f,h){
  const y=h-.54,n=22
  f.moulding({y,profile:cavetto,colour:stone})
  f.moulding({y:y+.288,colour:ivory,profile:profile(0).projection(.324).fillet(.024)
    .projection(.027).drip(.013,.007).fillet(.058).projection(.018).astragal(.009)
    .cymaRecta(.033,.044).fillet(.023).weather(.245,.016).points})
  const p=retain(f,'kings-arms-modillions')
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    p.box(x,y+.176,.141,.144,.234,.301,consoleBlock)
    p.box(x,y+.263,.131,.178,.057,.329,putty)
    p.box(x,y+.244,.137,.193,.015,.336,ivory)
    if(i<n-1){
      const u=x+f.w/(2*n)
      p.box(u,y+.274,.149,f.w/n-.184,.038,.272,stone)
      p.box(u,y+.253,.153,f.w/n-.216,.012,.229,putty)
    }
  }
}

// The straight street ranges already have the gutter, downpipe and
// shoe. Seat the barrel on its socket ears and return the lip at each
// stop. Use open cast channels for the service elevations.
function drains({front:f,rear,h}){
  const end=f.w/2
  for(let y=.44;y<h-.5;y+=2.28)pipeSocket(f,end-.183,y,.142,.052,cast)
  for(const k of sides)f.cyl(k*end,h-.076,.157,.078,.078,.012,cast,16,pi/2)
  const n=Math.ceil(f.w/.861)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*f.w
    f.cyl(x,h-.076,.157,.079,.079,.029,cast,16,pi/2)
    f.box(x,h-.113,.062,.034,.058,.135,cast)
  }
  eavesGutter(rear,f.w,h-.027,.159)
  fallPipe(rear,end-.24,h-.027,.064,.159)
}
function serviceRange(range,n){
  const f=range.front
  drains(range)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    casing(f,x,range.h-1.161,1.062,1.213)
    if(i===2){
      const head=gradedSill(f,x,.893,.107)+1.94+.172
      serviceHood(f,x,head+.089,1.329,.357)
    }else{
      casing(f,x,1.429,1.082,1.277)
      vent(f,x,.412)
    }
    if(n===5&&i<n-1)tether(f,x+f.w/(2*n))
  }
}
export function kingsArmsRanges(east,parks,stables,yard){
  eastCornice(east.front,east.h)
  const street=east.front
  street.moulding({y:3.129,profile:fascia,colour:stone})
  street.moulding({y:.124,profile:[[0,-.39],[.055,-.39],[.055,.133],[.027,.164],[0,.164]],colour:sand})
  const h=gradedSill(street,-1.109,1.039,.153)+2.08+.375
  runMoulding(street,{path:[[-1.92,h+.189,.502],[-.297,h+.189,.502]],colour:lead,
    section:[[-.49,.004],[.014,-.011],[.014,-.024],[.022,-.024],[.022,.001],[-.49,.039]]})
  flowerBox(street,1.109,.838,.163,1.391)
  for(const range of [east,parks]){
    const town=range===east,f=range.front,n=town?3:5
    drains(range)
    for(const x of town?[-3.324,-1.109,1.109,3.324]:[-5.696,-1.968,1.968,5.696]){
      if(x!==(town?-1.109:1.968))casing(f,x,1.778,1.293,1.735)
      casing(f,x,town?4.628:4.202,1.218,town?1.815:1.603,town)
      casing(f,x,town?7.319:6.46,1.218,1.375)
    }
    const rear=range.rear,dy=(range.h-3)/2
    for(let i=0;i<n;i++){
      const x=rear.w*((i+.5)/n-.5)
      if(!i)serviceHood(rear,x,gradedSill(rear,x,.892,.133)+2.25,1.322,.334)
      else casing(rear,x,1.51,1.092,1.337)
      for(let j=1;j<=2;j++)casing(rear,x,3+dy*(j-.5),1.016,Math.min(1.52,dy*.598))
    }
  }
  serviceRange(stables,5)
  serviceRange(yard,4)
}

// No period room plan located. CAMRA National Inventory, King's Arms,
// Oxford (OXF/C-26) records a bowed glass screen, old dado, a bench and
// three service slides in the back part. Transpose that joinery to this
// range. Leave the line from Parks Road to the fire completely open.
function partition(f){
  const bays=6,throat=1.106
  for(const k of sides){
    // Narrow panes approximate the bow. Both timber faces, the glass
    // and the walking edge use the chord between each pair of stiles.
    function point(i){
      const t=i/bays
      return [k*(throat+t*(half-throat)),-4.2+.162*t-1.426*t*(1-t)]
    }
    for(let i=0;i<=bays;i++){
      const [x,z]=point(i),size=i?.092:.154
      f.box(x,ceiling/2,z,size,ceiling,size,oak)
      if(!i){
        for(const y of [.138,1.027,2.263,2.842])f.box(x,y,z,.198,.075,.198,nut)
        for(const j of sides){
          const g=face(f,x,z+.087*j,j<0?pi:0)
          for(let n=-1;n<=1;n++)g.cyl(n*.038,1.65,0,.009,.009,1.126,elm,9)
          g.ball(0,2.273,.016,.032,.032,.012,brass)
        }
      }
      if(i===bays)continue
      const [u,v]=point(i+1),w=Math.hypot(u-x,v-z)
      const p=face(f,(x+u)/2,(z+v)/2,-Math.atan2(k*(v-z),k*(u-x)))
      p.obstacle(0,0,w+.108,.184)
      for(const [y,h,d] of [[.474,.948,.067],[.989,.082,.13],[2.276,.104,.122],[2.883,.194,.134]])
        p.box(0,y,0,w,h,d,oak)
      for(const j of sides){
        const a=face(p,0,0,j<0?pi:0)
        panel(face(a,0,.038),{width:w-.069,height:.949,colour:nut})
        edge(a,0,1.005,.069,w+.015)
        for(const [y,h] of [[1.626,1.20],[2.559,.467]]){
          clearPane(face(a,0,.13),0,y,w-.056,h)
          frame(a,0,y,.034,w-.113,h-.058,nut,.017)
        }
        a.box(0,.058,.049,w,.116,.068,ebony)
        a.box(0,2.559,.027,w-.087,.018,.019,old)
        for(const t of sides){
          const r=w*.273
          a.beam(t*r,2.559,.043,0,2.736,.043,.018,brass)
          a.beam(t*r,2.559,.043,0,2.382,.043,.018,brass)
        }
        a.ball(0,2.559,.039,.037,.037,.014,claret)
        a.box(0,2.819,.075,w+.021,.035,.053,nut)
      }
    }
  }
  const p=face(f,0,-4.2)
  p.box(0,2.272,0,2.182,.144,.18,oak)
  p.box(0,2.877,0,2.182,.206,.173,nut)
  for(const k of sides)clearPane(face(p,0,.13*k,k<0?pi:0),0,2.559,2.106,.457)
  for(let i=-2;i<=2;i++){
    const a=i*.409
    for(const k of sides){
      p.beam(a+k*.203,2.559,0,a,2.337,0,.029,nut)
      p.beam(a+k*.203,2.559,0,a,2.781,0,.029,nut)
    }
    p.cyl(a,2.559,0,.045,.045,.037,brass,12,0,pi/2)
  }
}

function dado(p,a,b,h){
  const w=b-a,x=(a+b)/2,n=Math.ceil(w/.537)
  for(let i=0;i<n;i++)panel(face(p,a+(i+.5)*w/n,.028),{width:w/n-.005,height:h,colour:oak})
  p.box(x,.064,.046,w,.129,.087,ebony)
  p.box(x,h-.036,.042,w,.072,.096,nut)
  course(p,reliefColour(nut),[[a,h-.042,.056],[b,h-.042,.056]],rail,{range:185})
}

function lining(inn,f){
  const {front,rear,left}=inn
  for(const g of [front,left,rear]){
    const d=g===left?front.w/2-half:leaf
    lineWall(g,{base:rise,top:rise+ceiling,depth:d-g.cut.leaf,material:plaster,
      width:g===left?depth-2*leaf:g.w})
    wallPiers(g,d)
  }
  const d=front.w/2-half
  f.box(half+d/2,ceiling/2,-depth/2,d,ceiling,depth-2*leaf,plaster)
  f.obstacle(half+d/2,-depth/2,d,depth-2*leaf)
  // A shut door to the yard beside the dresser. The wall behind
  // the shelves is assumed blind on the ground floor.
  const yard=face(f,-3.266,-back)
  for(const k of sides){
    yard.box(k*.557,1.097,.018,.123,2.198,.116,nut)
    for(const [base,h] of [[0,.828],[.828,1.276]])
      panel(placed(yard,k*.254,.019,0,base),{width:.508,height:h,colour:green})
  }
  yard.box(0,2.163,.023,1.243,.118,.123,nut)
  yard.box(.382,.94,.069,.046,.176,.022,old)
  yard.ball(.382,.981,.112,.034,.034,.034,brass)
  const east=face(f,half,-depth/2,-pi/2),west=face(f,-half,-depth/2,pi/2)
  const span=depth/2-leaf
  dado(west,-span,-1.142,.512)
  dado(west,1.142,span,.512)
  dado(east,-span,-.703,.946)
  dado(east,.703,span,.946)
  const room=face(f,0,-depth/2)
  const cornice=profile(0,0).projection(.024).astragal(.008).fillet(.017)
    .cavetto(.049,.053).ovolo(.019,.021).fillet(.016).projection(.028).fillet(.016).points
  for(const k of sides){
    const end=face(room,k*half,0,-k*pi/2)
    course(end,reliefColour(ivory),[[-span,ceiling-.139,0],[span,ceiling-.139,0]],cornice,{range:185})
    const side=face(room,0,k*span,k>0?pi:0)
    course(side,reliefColour(ivory),[[-half,ceiling-.139,0],[half,ceiling-.139,0]],cornice,{range:185})
  }
  east.box(0,2.623,.022,2*span,.046,.047,nut)
  for(let i=-6;i<=6;i++)tradePrint(east,'paper',i*span/6.5,2.742,.005,span/6.5,.195,1)
  for(const [x,i,w] of [[-3.49,0,1.278],[-2.031,2,.828],[1.681,1,.921]])
    picture(east,x,1.787,0,i,w,2.623)
  hearth(east,0,0,ceiling)
  fireside(east)
}

// Leave the fringe short of the fender. One guest's book lies face
// up on the chair with the marker falling over the upholstered edge.
function fireside(p){
  // The diamonds sit in a narrow fillet on the iron hood. Bed each
  // enamel boss against its green tile on a brass washer.
  p.box(0,.858,.315,.392,.037,.011,black)
  for(const k of sides)for(let j=0;j<6;j++)
    p.cyl(k*.309,.106+j*.122,.287,.017,.017,.009,old,12,0,pi/2)
  p.box(0,.004,1.354,1.732,.008,1.218,claret)
  tradePrint(p,'carpet',0,.011,1.354,1.707,1.196,0,{pitch:-pi/2})
  for(const k of sides)for(let i=-19;i<=19;i++)
    p.box(k*.883,.003,1.354+i*.03,.044,.006,.018,ivory)
  const q=face(p,-1.466,1.327,2.232)
  chair(face(q,0,-.36),0,0,1,'hotel')
  q.obstacle(0,0,.458,.386)
  const book=face(q,-.016,.025,-.127)
  book.box(0,.525,0,.159,.031,.219,ivory)
  for(const h of [.509,.541])book.box(0,h,0,.165,.005,.225,green)
  book.box(-.081,.525,0,.009,.035,.224,green)
  tradePrint(book,'book',0,.544,0,.154,.214,2,{pitch:-pi/2})
  for(const [y,z,h,d] of [[.521,.126,.003,.042],[.517,.147,.011,.003],[.513,.155,.003,.021],[.477,.166,.071,.003]])
    book.box(.041,y,z,.016,h,d,claret)
}

// Board ends break over the same joist lines. A tiled margin follows
// the visitor into the lobby from the stone tread between the leaves.
function floor(f){
  const w=half*2,d=back-leaf,pitch=d/67
  f.box(0,-.247,-depth/2,w+.031,.446,d+.021,ebony)
  const wood=['#a77650','#976344','#9b6841','#a57552','#996848'].map(c=>material('wood',c))
  for(let i=0;i<67;i++){
    for(let x=-half,j=0;x<half-.001;j++){
      const u=Math.min(half,x+(j?3.81:1.332+i%5*.476))
      f.box((x+u)/2,-.012,-leaf-(i+.5)*pitch,u-x-.003,.024,pitch-.002,wood[(i*3+j)%5])
      x=u
    }
  }
  const p=face(f,-half,-depth/2,pi/2)
  const ochre=material('tile','#d2a466'),red=material('tile','#934432'),dark=material('tile','#34363a')
  p.box(0,.0025,.949,1.89,.005,1.90,dark)
  for(let i=-5;i<=5;i++)for(let j=0;j<11;j++){
    const x=i*.166,z=.119+j*.166,border=Math.abs(i)===5||j===0||j===10
    p.box(x,.006,z,.162,.005,.162,border?red:ochre)
    p.box(x,.009,z,border?.067:.111,.004,border?.067:.111,border?ochre:(i+j)%2?dark:red,pi/4)
  }
  f.box(0,ceiling+.019,-depth/2,w+.021,.038,d+.031,ivory)
}

function pendant(f,x,z,y){
  const p=retain(face(f,x,z),'kings-arms-gas')
  p.cyl(0,(ceiling+y)/2,0,.013,.013,ceiling-y,brass,12)
  p.ball(0,y,0,.163,.17,.163,{gas:'#ffe6b0',burner:3})
  shade(p,y,ceiling)
  p.cyl(0,y+.168,0,.127,.127,.015,old,24)
  // Two rings of cast plaster and a run of leaves around the gas pipe.
  for(const r of [.289,.378])revolve(p,reliefColour(ivory),
    [[ceiling-.031,r],[ceiling-.019,r+.017],[ceiling+.002,r+.023],
      [ceiling+.002,r-.016],[ceiling-.017,r-.012],[ceiling-.031,r]],{steps:40,range:95})
  for(let i=0;i<16;i++){
    const a=face(p,0,0,i*pi/8)
    a.ball(0,ceiling-.017,.332,.022,.018,.041,ivory)
  }
}

// A short waiting bench between the door and the yard. Keep the aisle
// beside it open all the way to the keeper's end of the counter.
function lobby(f){
  const p=face(f,-half,-8.625,pi/2),length=1.86
  settleBack(p,length)
  p.box(0,.204,.263,length,.408,.449,oak)
  p.box(0,.421,.277,length+.028,.047,.552,nut)
  p.box(0,.462,.307,length-.123,.042,.461,claret)
  for(const k of sides)p.box(k*(length/2-.04),.538,.114,.079,1.076,.142,oak)
  p.obstacle(0,.279,length,.56)
  const hooks=face(f,-half,-6.802,pi/2)
  umbrellas(face(hooks,0,-.127),0,0,2)
  hooks.obstacle(0,.223,.498,.362)
  hooks.box(0,1.715,.039,.372,.171,.087,oak)
  for(const x of [-.103,.103]){
    hooks.box(x,1.717,.092,.051,.113,.014,old)
    pipe(hooks,[[x,1.71,.094],[x,1.695,.156],[x,1.743,.207],[x,1.818,.228]],.011,brass,[1,0,0])
    hooks.ball(x,1.818,.228,.023,.023,.023,nut)
  }
  for(const x of [-2.12,2.12])pendant(f,x,-1.94,2.196)
  pendant(f,-.77,-5.986,2.327)
}

export function kingsArmsHotel(wall,cover){
  const s=run(...from,...to)
  const inn=streetRange({id:'holywell/40/west',period:1907,from,to,depth,eaves:9.221,wall,
    source:'OS 25-inch. POX0106810 (1900). NHLE 1335897. Oxford History, 40 Holywell. CAMRA OXF/C-26.',
    inferred:'Parks Road bays, yard openings, room division and use, fittings, finishes, heights and roof pitch.',
    gableEnds:[-1],roof:{kind:'hipped',rise:2.801,cover},
    workroom:{level:s.datum+rise,ceiling:ceiling+.038}},s,roof)
  const {front:a,left:w,rear}=inn
  for(const [i,x] of [-2.41,.523,3.154].entries())
    sash(a,'ground-'+i,x,1.798,i?1.421:2.33,1.876,!i)
  for(const [i,x] of [-4.197,-2.19,2.19,4.197].entries())sash(w,'ground-'+i,x,1.745,1.262,1.777)
  doorway(w)
  outside(a,w,rear)
  rear.door({id:'door',x:3.266,width:1.02,height:2.104,sill:rise,paint:green.tint,trim:ivory.tint})
  yardWall(rear)
  const f=placed(a,0,0,0,rise)
  floor(f)
  lining(inn,f)
  partition(f)
  lobby(f)
  fittings(f)
  return inn
}
