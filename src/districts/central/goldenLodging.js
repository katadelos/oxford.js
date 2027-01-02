// Pantin fig.16 labels the rooms above the arch and bar as bedrooms.
// Keep the corridor continuous across the arch, around the well and the
// curved end of chamber 60D. Furnishings and door swings inferred.
import {fittedWall} from '../../architecture/masonry/fittedWall.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {loft,revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {galleryFlight} from './goldenFlight.js'
import {bedFloor,hotelFloor} from '../../survey/goldenNorth.js'
import {bedstead} from './goldenChambers.js'
import {face,sides,pi} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material,boardColour,reliefColour} from '../../architecture/materials.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {panel} from '../../architecture/craft/oak.js'
import {partitions,beds,basins,presses,well,westFace,gardenFace,eastFoot} from '../../survey/goldenCross.js'
import {brass,old,ebony,nut,elm,turned,edge,frame,silver} from '../north/lambCabinet.js'

const white=material('paint','#eee6d0'),plaster=material('render','#e3d3ae')
const glaze=material('paint','#faf2de'),blue=material('paint','#345177')
const planks=['#9b7252','#947055','#a07958','#906848'].map(c=>material('wood',c))

function washstand(p){
  // Towel thrown over a brass rail. The front hem hangs below the
  // drawer pulls, and the back leaf folds under the rail.
  for(const k of sides){
    p.box(k*.276,.695,.265,.036,.029,.092,old)
    p.ball(k*.275,.695,.309,.019,.019,.019,brass)
  }
  p.cyl(0,.695,.309,.009,.009,.552,old,20,pi/2)
  const at=(a,b)=>{
    const x=.225*a-.101
    const ripple=.009*Math.sin(7*pi*a+1.3*b)*Math.min(1,Math.abs(b-.5)*4)
    if(b<.46)return [x,.479+b*.47,.294+ripple]
    if(b>.54)return [x,.695-(b-.54)*.721+.006*Math.cos(5*a),.324+ripple]
    const t=(b-.46)*pi/.08
    return [x,.695+.015*Math.sin(t),.309-.015*Math.cos(t)]
  }
  const towel=c=>Object.assign(reliefColour(c),{finishId:24})
  const cloth=(a,b,n,z,c)=>loft(p,towel(c),samples(n,t=>samples(28,u=>{
    const [x,h,d]=at(u,a+(b-a)*t)
    return [x,h,d+z]
  })),{closed:false})
  for(const [a,b,n] of [[0,.46,10],[.46,.54,14],[.54,1,12]])cloth(a,b,n,0,'#f3ead6')
  for(const [a,b] of [[.934,.94],[.951,.962],[.985,1]])cloth(a,b,1,.0016,a<.98?'#586577':'#dfd1b7')
  const ceramic=tint=>Object.assign(reliefColour(tint),{finishId:26})
  function china(p,x,y,z,colour,points,creases=[]){
    revolve(p,ceramic(colour),points.map(([h,r])=>[y+h,r]),{x,z,steps:48,creases,caps:colour!==blue})
  }
  for(const k of sides){
    for(const j of sides)turned(p,.337*k,0,.194*j,nut,[[0,.021],[.022,.026],[.065,.022],
      [.13,.031],[.171,.022],[.488,.018],[.532,.028],[.556,.023],[.711,.029]])
    p.box(k*.336,.644,0,.052,.134,.381,nut)
    p.box(0,.144,.193*k,.667,.042,.03,nut)
  }
  p.box(0,.169,0,.713,.024,.441,elm)
  p.box(0,.645,0,.625,.129,.416,ebony)
  for(const k of sides){
    p.box(k*.154,.646,.219,.302,.112,.024,nut)
    frame(p,k*.154,.646,.231,.265,.084,elm,.008)
    p.ball(k*.154,.646,.25,.018,.018,.019,brass)
  }
  p.box(0,.734,0,.79,.045,.499,white)
  course(p,reliefColour(white),[[-.387,.715,-.202],[-.387,.715,.245],[.387,.715,.245],[.387,.715,-.202]],
    profile().projection(.012).astragal(.009).fillet(.009).ovolo(-.013,.011).points)
  p.box(0,.822,-.232,.79,.135,.033,white)
  silver(p,0,1.351,-.216,.523,.748)
  for(const k of sides)p.box(.288*k,1.274,-.235,.032,.782,.04,nut)
  china(p,-.087,.757,.023,glaze,[[0,.094],[.012,.101],[.029,.099],[.087,.175],[.112,.191],
    [.125,.19],[.126,.176],[.087,.158],[.038,.085],[.032,.004]],[1,2])
  china(p,-.087,.757,.023,blue,[[.109,.19],[.115,.193],[.118,.192]])
  const ewer=face(p,.214,-.067,.32)
  china(ewer,0,.757,0,glaze,[[0,.067],[.018,.074],[.049,.071],[.121,.104],[.179,.089],
    [.224,.051],[.272,.048],[.306,.065],[.318,.062],[.311,.052],[.286,.041],[.237,.038]],[1,2,7])
  const ear=samples(32,t=>{
    const u=1-t
    return [.039*u**3+.56*u*u*t+.51*u*t*t+.081*t**3,1.031*u**3+3.35*u*u*t+2.83*u*t*t+.919*t**3,0]
  })
  sweep(ewer,ceramic(glaze),ear,samples(16,t=>[.013*Math.cos(2*pi*t),.009*Math.sin(2*pi*t)],true),
    {up:[0,0,1],smooth:true,closed:true,scale:t=>1+.45*Math.pow(2*t-1,6)})
  china(ewer,0,.757,0,blue,[[.263,.05],[.271,.051]])
}

// Stopped beads each side. The free edge and latch sit inside the
// bedroom, leaving the landing clear even at the narrowest door.
function door(p){
  for(const k of sides){
    p.box(k*.52,1.079,0,.077,2.158,.164,nut)
    for(const j of sides){
      p.box(k*.564,1.086,j*.078,.093,2.172,.038,elm)
      p.box(k*.589,1.109,j*.098,.027,2.218,.014,nut)
    }
    p.box(0,2.178,k*.081,1.235,.082,.037,elm)
  }
  p.box(0,2.134,0,1.053,.078,.161,nut)
  p.box(0,.006,0,1.075,.012,.217,nut)
  for(const k of sides){
    p.box(k*.472,1.055,-.035,.02,2.085,.024,nut)
    p.box(k*.575,.115,0,.113,.23,.211,nut)
    p.box(0,2.232,k*.084,1.301,.032,.067,nut)
    for(const j of sides){
      const path=[[k*.608,.219,j*.088],[k*.608,2.216,j*.088],[0,2.216,j*.088]]
      course(p,reliefColour(ebony),path,[[0,0],[.013,0],[.022,.006],[.021,.016],[0,.024]],{up:[k,0,0]})
    }
  }
  const g=face(p,.465,.073,pi/2)
  g.box(-.46,1.047,0,.917,2.081,.05,ebony)
  for(const k of sides){
    const leaf=face(g,-.46,k*.025,k>0?0:pi)
    for(const j of sides)for(const [y,h] of [[.011,.845],[.86,1.22]])
      panel(placed(leaf,.226*j,0,0,y),{width:.451,height:h,colour:nut})
    g.ball(-.839,.952,.098*k,.031,.031,.033,brass)
    g.box(-.839,.912,.062*k,.066,.174,.009,old)
    g.cyl(-.839,.952,.071*k,.012,.012,.044,old,12,0,pi/2)
  }
  for(const y of [.276,1.804]){
    for(let i=0;i<5;i++)g.cyl(0,y+(i-2)*.028,0,.011,.011,.027,i%2?old:brass,18)
    g.box(-.022,y,.024,.044,.139,.004,old)
    for(const h of [-.051,0,.051])g.ball(-.031,y+h,.026,.004,.004,.002,brass)
  }
}

const rails=[
  {y:0,section:profile(-.002).projection(.031).fillet(.144).astragal(.004)
    .ovolo(-.009,.01).fillet(.005).cymaReversa(-.016,.017).points,colour:nut},
  {y:2.354,section:profile(-.002).projection(.026).astragal(.005).fillet(.016)
    .projection(.015).astragal(.007).weather(.017,.005).points,colour:elm},
  {y:2.674,section:profile(-.002).projection(.024).astragal(.005)
    .cavetto(.055,.069).fillet(.008).ovolo(.023,.019).fillet(.011).points,colour:white}
]

// Saw through both board ends at the surveyed wall. Divide the strips
// exactly at both trimmers so no tread has a floor or a ceiling across it.
function floor(s,y){
  const f=placed(s,0,0,0,y),upper=y===bedFloor
  const {west,east,north,south}=well
  const strips=(a,b,left,right)=>{
    const n=Math.round((b-a)/.151),d=(b-a)/n
    for(let i=0;i<n;i++){
      const za=a+i*d,zb=za+d
      const strip=(u,v,h,k,colour)=>{
        loft(f,colour,[u,v].map(z=>[[left(z),h,z],[right(z),h,z],[right(z),k,z],[left(z),k,z]]),
          {caps:true,smooth:false})
      }
      strip(za+.0008,zb-.0008,-.024,0,boardColour(planks[i%4],([x,h,z])=>[x,z+h]))
      strip(za,zb,upper?-.246:-.18,-.024,reliefColour(upper?white:ebony))
    }
  }
  const l=z=>westFace(z)+.18,r=z=>gardenFace(z)-.18
  if(upper){
    strips(-11.08,-5.29,()=>31.5,()=>35.18)
    strips(-11.08,north,l,r)
    strips(north,south,l,()=>west)
    strips(north,south,()=>east,r)
    strips(south,-5.14,l,r)
  }else strips(-11.08,-5.14,l,r)
  strips(-5.14,eastFoot-.18,l,r)
}

// Stitched carpet binding follows the jog at 60A, stopping at the two
// thresholds. The colour bands are woven into the run at either edge.
function runner(p){
  const path=[[38.77,0,-8.62],[38.83,0,-5.19],[39.047,0,-1.48],[39.047,0,-.764]]
  const linen=c=>Object.assign(reliefColour(c),{finishId:24})
  const band=(x,w,y,c)=>sweep(p,linen(c),path,[[x-w/2,0],[x+w/2,0],[x+w/2,y],[x-w/2,y]],
    {closed:true,caps:true})
  band(0,.764,.008,'#743427')
  for(const k of sides){
    band(k*.369,.025,.009,'#432a24')
    band(k*.33,.009,.009,'#d2ab66')
    band(k*.31,.019,.009,'#b67843')
  }
}

// A shallow hanging press with one full drop, a plinth drawer and
// a mitred cornice. Grain runs down the stiles and across the drawer.
function press(p,box){
  const walnut={role:'polishedWood',tint:'#744328'}
  const grain=boardColour(walnut,([x,y,z])=>[x+z,y])
  for(const k of sides){
    p.box(k*.469,1.033,.236,.042,1.894,.474,nut)
    p.box(k*.459,.062,.245,.064,.124,.427,ebony)
    panel(placed(p,k*.223,.459,0,.415),{width:.441,height:1.457,colour:nut,style:'raised'})
    p.box(k*.464,1.152,.467,.047,1.471,.063,ebony)
    for(const y of [.643,1.663])p.cyl(k*.445,y,.489,.008,.008,.099,old,16)
    p.cyl(k*.055,1.014,.493,.017,.017,.051,old,22,0,pi/2)
    p.ball(k*.055,1.014,.525,.023,.023,.026,brass)
    for(const y of [.103,1.921]){
      const cut=profile(-.007).projection(.024).fillet(.018).astragal(.007)
        .cymaReversa(.027,.039).fillet(.026).points
      if(k===1)course(p,grain,[[-.487,y,0],[-.487,y,.489],[.487,y,.489],[.487,y,0]],cut)
    }
    p.box(.452*k,.303,.196,.063,.216,.535,ebony)
    p.ball(k*.283,.297,.511,.027,.027,.028,old)
    p.box(k*.278,.297,.484,.093,.062,.011,brass)
  }
  p.box(0,1.011,.022,.931,1.869,.036,ebony)
  p.box(0,1.905,.24,.967,.073,.486,nut)
  p.box(0,2,.24,1.064,.049,.571,nut)
  p.box(0,.402,.231,.944,.036,.496,nut)
  p.box(0,.297,.243,.873,.204,.469,nut)
  frame(p,0,.297,.48,.838,.153,elm,.009)
  if(!box)return
  const straw=material('paint','#bfa375')
  const band=material('wood','#6a3826')
  const hat=placed(p,.137,.227,.253,2.025)
  for(const [y,r,h,c] of [[.131,.194,.261,straw],[.259,.202,.036,band],[.277,.195,.009,straw],[.009,.197,.018,band]])
    hat.cyl(0,y,0,r,r,h,c,48)
  for(const k of sides)hat.box(.084*k,.144,.179,.024,.286,.016,band)
  sweep(hat,reliefColour(band),samples(24,t=>[-.083*Math.cos(t*pi),.146+.073*Math.sin(t*pi),.192+.042*Math.sin(t*pi)]),
    [[-.008,-.012],[.008,-.012],[.008,.012],[-.008,.012]],{closed:true})
}

function roomEdges(f){
  const edge=(plan,top=true)=>{
    for(const {y,section,colour} of rails)if(!y||top)
      course(f,reliefColour(colour),plan.map(([x,z])=>[x,y,z]),section)
  }
  edge([[31.5,-10.92],[35,-10.92]])
  const end=eastFoot-.33
  edge([[38.71,end],[westFace(end)+.33,end],[35.33,-5.152],[35.33,-9.774]],false)
  edge([[39.937,end],[gardenFace(end)-.33,end],[gardenFace(-10.92)-.33,-10.92],[35.33,-10.92]].reverse(),false)
  edge([[34.67,-5.461],[31.5,-5.461]],false)
  edge([[34.67,-5.461],[34.67,-9.77]],false)
}

export function lodging(s){
  floor(s,hotelFloor)
  floor(s,bedFloor)
  galleryFlight(s)
  const p=placed(s,0,0,0,bedFloor)
  for(const plan of partitions)fittedWall(p,plan,{height:2.77,wall:plaster,rails,casing:door})
  for(const [x,z,k,j] of beds){
    bedstead(face(p,x,z,k*pi))
    const r=face(p,x+(j*.865),z+(k?.625:-.625))
    r.box(0,.344,0,.456,.688,.421,nut)
    r.box(0,.704,0,.499,.036,.476,elm)
    for(const y of [.181,.419,.591]){
      r.box(0,y,.221,.413,y===.181?.282:.163,.028,ebony)
      r.ball(0,y,.261,.023,.023,.029,brass)
    }
    edge(r,0,.663,.237,.468)
    turned(r,0,.722,0,brass,[[0,.082],[.012,.081],[.023,.034],[.123,.015],[.157,.032],[.186,.031]])
    r.cyl(0,1.001,0,.018,.021,.194,white,16)
    gasPendant(p,x+(j*.711),z,2.763,2.336)
  }
  roomEdges(p)
  for(const [x,z,a,box] of presses)press(face(p,x,z,a),box)
  for(const [x,z,k] of basins)washstand(face(p,x,z,k*pi/2))
  for(const [x,z] of [[33.1,-10.3],[35.74,-7.03],[38.83,-6.9],[39.04,-1.75]])
    gasPendant(p,x,z,2.763,2.34)
  runner(p)
}
