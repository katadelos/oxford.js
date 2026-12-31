import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {fountain} from '../../survey/victoriaFountain.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'
import {inscription} from '../../architecture/ornament/sculpture.js'

// E P Warren, opened May 1899. Insall Waynflete plates 2.12, 2.23–24,
// NHLE 1369436 and Oxford Preservation Trust, The Plain and the Victoria
// Fountain. Street View Aug 2024 from 1241.73,505.65 and June 2026
// from 1255.25,509.70 for the surviving sections, not the flower beds.
// The three dials reported in the Buildings Index differ from the four
// recorded by OPT. Follow the surviving four. Clock time indicative.
const turn=pi/4,half=Math.tan(turn/2),cos=Math.cos(turn/2)
const milton=material('ashlar','#cdb996'),portland=material('ashlar','#e3d7bf')
const york=material('ashlar','#b0a188'),bronze=material('brass','#8d653c'),brass=material('brass','#cb9c4b')
const oak=material('wood','#463024'),iron=material('iron','#302d28')
const paint=material('paint','#e8ddca'),shadow=material('ashlar','#756551'),water='#617575',coal=material('iron','#23282b')
const angles=Array.from({length:8},(_,j)=>j*turn)
const round=(r,a)=>[r*Math.sin(a),r*Math.cos(a)]
function octagon(f,c,trace,caps=false){
  return revolve(f,c,trace,{steps:8,start:turn/2,faceted:true,caps,
    radius:r=>r/cos,creases:trace.slice(1,-1).map((_,i)=>i+1)})
}

function plinth(f){
  const draw=mouldings(f)
  let base=-.39
  for(const [r,y] of fountain.steps){
    octagon(f,york,[[base,r-.017],[y-.035,r-.017],[y-.024,r],[y-.007,r],[y,r-.007]],true)
    // Radial bed joints break at the lower step, leaving the top
    // octagon under the pedestal in a single piece.
    for(const a of angles){
      const g=face(f,0,0,a),p=mouldings(g)
      const back=y<.2?2.295:.95
      for(const k of (y<.2?[-1,0]:[-1,-.333,.333])){
        const edge=d=>k*half*d
        p(shadow,[edge(back),y+.001,back],[edge(r),y+.001,r-.007],
          [edge(r)+.005,y+.001,r-.007],[edge(back)+.005,y+.001,back])
      }
    }
    base=y-.002
  }
  const ring=angles.map(a=>round(.947/cos,a+turn/2))
  for(let i=0;i<8;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%8]
    draw(shadow,[x,.287,z],[u,.287,v],[u*.994,.287,v*.994],[x*.994,.287,z*.994])
  }
}

// The square plinth changes to a circular torus below the shaft.
// Above the necking the circular echinus runs into a square abacus.
function order(f){
  const axis=2.016
  for(const [i,a] of angles.entries()){
    const bay=face(f,0,0,a),x=axis*half
    const p=face(bay,x,axis,turn/2)
    p.obstacle(0,0,.486,.486)
    p.box(0,.426,0,.489,.282,.489,york)
    p.box(0,.581,0,.47,.028,.47,milton)
    revolve(p,milton,[[.595,.224],[.61,.224],[.616,.204],[.623,.205],[.632,.218],
      [.648,.223],[.666,.217],[.679,.203],[.684,.183],[.692,.183],[.693,.174],
      [.701,.174],[.711,.163],[.738,.155],[1.29,.154],[2.51,.139],[2.802,.133],
      [2.812,.136],[2.818,.151],[2.834,.151],[2.84,.138],[2.901,.14],
      [2.901,.154],[2.91,.154],[2.916,.164],[2.931,.178],[2.948,.186],
      [2.963,.188],[2.969,.194],[2.987,.194]],{steps:36,creases:[1,2,9,10,16,19,20,21,22,23,27]})
    p.box(0,3.024,0,.407,.074,.407,milton)
    p.box(0,3.071,0,.424,.02,.424,portland)
    p.box(0,3.096,0,.39,.03,.39,oak)
    for(const k of sides){
      p.cyl(k*.139,3.119,.151,.012,.012,.029,iron,10,0,pi/2)
      p.beam(k*.076,3.07,0,k*.289,3.178,0,.063,oak)
    }
    if(i%2===0)trough(bay,axis,x)
  }
}

// Four external troughs between the pairs of columns. The original
// lining, depth and end mouldings are estimates. Keep the rim hollow.
function trough(f,z,w){
  const width=2*w-.459
  f.box(0,.448,z,width,.327,.298,milton)
  f.box(0,.626,z,width+.027,.049,.344,portland)
  f.box(0,.475,z+.157,width-.132,.194,.012,'#4f4638')
  for(const k of sides)f.cyl(k*(width/2-.104),.475,z+.168,.014,.014,.009,brass,12,0,pi/2)
  f.obstacle(0,z,width,.333)
  const t=face(f,0,2.577)
  t.obstacle(0,0,1.91,.724)
  t.box(0,.17,0,1.823,.404,.654,york)
  t.box(0,.388,0,1.754,.032,.587,water)
  const u=.913,v=.322
  course(t,york,[[-u,0,v],[u,0,v],[u,0,-v],[-u,0,-v]],
    [[-.063,.352],[.018,.352],[.032,.392],[.055,.402],[.063,.42],
      [.063,.464],[.053,.475],[-.047,.475],[-.063,.458]],{loop:true})
  t.cyl(0,.471,-.248,.021,.021,.18,bronze,12,0,pi/2)
}

function basin(f){
  f.obstacle(0,0,1.29,1.29)
  octagon(f,portland,[[.285,.416],[.357,.416],[.379,.396],[.379,.362],[.404,.362]],true)
  revolve(f,portland,[[.404,.352],[.418,.352],[.435,.36],[.45,.36],[.466,.342],
    [.48,.274],[.514,.252],[.601,.239],[.662,.256],[.731,.314],[.756,.369],
    [.766,.42],[.785,.42],[.799,.393],[.806,.408],[.829,.484],[.88,.56],
    [.991,.63],[1.047,.651],[1.054,.674],[1.077,.674],[1.079,.659],
    [1.103,.682],[1.118,.695],[1.141,.695],[1.15,.684],[1.15,.638],[1.143,.626]],
    {steps:64,creases:[1,4,10,11,12,13,18,19,20,21,24,25,26]})
  revolve(f,bronze,[[1.142,.627],[1.125,.617],[1.025,.575],[.963,.462],[.959,.317]],{steps:64})
  f.cyl(0,1.014,0,.557,.557,.006,water,64)
  octagon(f,portland,[[.955,.301],[1.164,.301],[1.185,.318],[1.205,.318],[1.212,.284],
    [1.248,.252],[1.475,.238],[1.55,.219],[1.662,.189],[1.923,.185],
    [1.942,.208],[1.956,.208],[1.968,.2],[2.172,.2],[2.218,.244],[2.271,.318],
    [2.282,.372],[2.318,.372],[2.331,.345]],true)
  for(let j=0;j<4;j++){
    const g=face(f,0,0,2*j*turn)
    // A shell hood over each bib tap. Ribs spread from the hinge to
    // the scalloped lip, fading into the back of the hood.
    loft(g,portland,samples(11,t=>samples(66,v=>{
      const a=pi*(v-.5),r=(.047+t*.16)*(1+.049*Math.cos(22*pi*v))
      return [Math.sin(a)*r,1.3+Math.cos(a)*r*1.28,.207+.106*t+.014*t*Math.cos(22*pi*v)]
    })),{closed:false})
    g.box(0,1.3,.261,.335,.034,.122,portland)
    g.cyl(0,1.272,.313,.052,.052,.03,bronze,22,0,pi/2)
    g.cyl(0,1.272,.392,.016,.016,.166,brass,16,0,pi/2)
    g.cyl(0,1.276,.459,.027,.021,.103,bronze,16)
    g.cyl(0,1.205,.459,.021,.026,.054,brass,16)
    g.cyl(0,1.345,.459,.009,.009,.048,brass,12)
    g.cyl(0,1.367,.459,.009,.009,.094,brass,12,pi/2)
    for(const k of sides)g.ball(k*.049,1.367,.459,.012,.012,.012,brass)
  }
}

function canopy(f){
  // The hips kick out over the plate. A shorter exposure towards the
  // lantern keeps the diminishing courses nearly level at every arris.
  const palette=['#857966','#817360','#938874','#8b806f','#716757','#8d816c'].map(c=>material('cutSlate',c))
  const depth=t=>2.568-1.85*t-.125*Math.sin(pi*t)
  const height=t=>3.218+2.387*t-.21*Math.sin(pi*t)
  const n=26,station=i=>1-(1-i/n)**1.29
  const trace=samples(n,t=>[height(t)-.049,depth(t)-.023])
  octagon(f,oak,trace)
  octagon(f,oak,[[3.107,2.116],[3.174,2.123],[3.177,2.156],[3.215,2.156],
    [3.217,2.076],[3.206,1.952],[3.107,1.952],[3.107,2.116]])
  for(const [i,a] of angles.entries()){
    const g=face(f,0,0,a),draw=mouldings(g,380)
    // Radial oak rafters, the longer ones sit directly over the caps.
    for(let j=-2;j<2;j++){
      const at=t=>[half*depth(t)*j/2,height(t)-.103,depth(t)-.034]
      for(let k=0;k<6;k++)g.beam(...at(k/6),...at((k+1)/6),j===-2?.115:.076,oak)
    }
    for(let j=0;j<n;j++){
      const l=station(j),r=station(j+1),d=depth(l),D=depth(r)
      const y=height(l),Y=height(r)
      const count=Math.round(2*half*d/(.303-.117*l)),offset=j%2?.5:0
      for(let k=0;k<count+offset;k++){
        const x=half*(2*Math.max(0,k-offset)/count-1),u=half*(2*Math.min(1,(k+1-offset)/count)-1)
        const c=palette[(3*i+7*j+5*k+Math.floor(j/4)+Math.floor(k/3))%palette.length]
        const b=[x*d+.002,y,d],e=[u*d-.002,y,d],h=[x*D+.002,Y-.015,D-.009],m=[u*D-.002,Y-.015,D-.009]
        draw(c,b,e,m,h)
        const B=[b[0],y-.025,d-.007],E=[e[0],y-.025,d-.007]
        draw(shadow,B,E,e,b)
        draw(shadow,B,b,h)
        draw(shadow,e,E,m)
        if(!j)draw(oak,B,E,[E[0],y-.054,d-.047],[B[0],y-.054,d-.047])
      }
    }
  }
}

function dial(f){
  const y=6.259
  f.cyl(0,y,.692,.321,.321,.073,coal,56,0,pi/2)
  f.cyl(0,y,.734,.306,.306,.015,'#f3edda',60,0,pi/2)
  for(const r of [.207,.281])for(let i=0;i<60;i++){
    const a=i*pi/30,b=(i+1)*pi/30
    f.beam(Math.sin(a)*r,y+Math.cos(a)*r,.744,Math.sin(b)*r,y+Math.cos(b)*r,.744,.005,coal)
    if(r>.22){
      const [x,z]=round(r+.011,a)
      f.box(x,y+z,.744,.005,i%5?.014:.028,.005,coal,0,-a)
    }
  }
  const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  for(const [i,text] of numerals.entries()){
    const a=i*pi/6,[x,v]=round(.213,a)
    inscription(f,{x,y:y+v,z:.746,angle:-a,height:.059,text,advance:.55,colour:coal,
      glyphs:{I:[[[3,0],[3,8]],[[1.7,8],[4.3,8]],[[1.7,0],[4.3,0]]],V:[[[.9,8],[3,0],[5.1,8]]],X:[[[.9,8],[5.1,0]],[[5.1,8],[.9,0]]]}})
  }
  for(const [a,l,w,z] of [[pi*(1+41/60)/6,.185,.019,.757],[pi*41/30,.267,.012,.775]]){
    const [x,v]=round(l,a)
    f.beam(-x*.22,y-v*.22,z,x,y+v,z,w,coal)
    f.ball(x*.73,y+v*.73,z,w,w,.009,coal)
  }
  f.cyl(0,y,.788,.027,.027,.029,brass,16,0,pi/2)
}

function lantern(f){
  // Broader flats for the four dials. The corners of the clock case
  // are stop-chamfered between the paired pilasters.
  octagon(f,coal,[[5.51,.651],[5.668,.673],[5.685,.684],[5.788,.684]],true)
  const words=['LYMPHA','CADIT','RVIT','HORA','SAGAX','BIBE','CARPE','FVGACEM']
  for(const [i,a] of angles.entries()){
    const g=face(f,0,0,a)
    inscription(g,{text:words[i],height:.076,y:5.596,z:.679,colour:'#e2bd75',advance:.88})
  }
  octagon(f,paint,[[5.73,.681],[5.739,.754],[5.761,.762],[5.799,.762],[5.808,.741],
    [5.828,.735],[5.861,.687],[5.875,.685],[5.88,.665],[6.644,.665],[6.68,.702],
    [6.688,.731],[6.708,.731],[6.734,.761],[6.764,.789],[6.772,.803],[6.812,.803],
    [6.82,.817],[6.841,.817]],true)
  for(let i=0;i<4;i++){
    const g=face(f,0,0,2*i*turn)
    g.box(0,6.267,.622,.841,.794,.128,paint)
    for(const k of sides){
      const p=face(g,k*.405,.691)
      p.box(0,6.28,0,.088,.698,.078,paint)
      for(const y of [5.969,6.57]){
        p.box(0,y,.022,.127,.042,.113,paint)
        p.box(0,y+.041,.032,.109,.03,.099,paint)
      }
      p.ball(0,5.921,.014,.044,.067,.065,paint)
    }
    dial(g)
  }
  const cap=[[6.84,.809],[6.893,.713],[6.989,.619],[7.16,.516],[7.308,.388],
    [7.396,.191],[7.414,.127]]
  octagon(f,material('lead','#9c906e'),cap,true)
  for(const a of angles){
    const [x,z]=round(1/cos,a+turn/2)
    for(let j=1;j<cap.length;j++){
      const [y,r]=cap[j-1],[Y,R]=cap[j]
      f.beam(x*r,y,z*r,x*R,Y,z*R,.018,bronze)
    }
  }
  const vane=retain(f,'victoria-weathervane')
  vane.cyl(0,7.966,0,.012,.022,1.183,iron,12)
  for(const [y,r] of [[7.445,.108],[7.53,.069],[7.98,.032],[8.292,.076],[8.546,.027]])
    vane.ball(0,y,0,r,r,r,iron)
  for(const [j,letter] of ['N','E','S','W'].entries()){
    const g=face(vane,0,0,pi+fountain.bearing-j*pi/2)
    g.box(0,7.95,.269,.012,.019,.55,iron)
    inscription(g,{text:letter,y:7.96,z:.494,height:.127,colour:iron})
    for(const s of sides){
      const arc=samples(18,t=>{
        const a=t*1.65*pi,r=.091-.072*t
        return [0,7.948+s*(.094-r*Math.cos(a)),.19-r*Math.sin(a)]
      })
      sweep(g,iron,arc,[[-.005,-.007],[.005,-.007],[.005,.007],[-.005,.007]],{closed:true,up:[1,0,0]})
    }
  }
  const arrow=face(vane,0,0,.47)
  arrow.box(0,8.378,0,1.249,.021,.02,brass)
  arrow.box(-.398,8.378,0,.313,.153,.013,brass)
  for(const k of sides)arrow.beam(.616,8.378,0,.449,8.378+k*.069,0,.024,brass)
}

export function victoriaFountain(){
  const f=site(0,0,fountain.east,fountain.south,fountain.bearing)
  const model=building(f,{id:'plain/victoria-fountain',period:1900,width:4.6,depth:4.6,
    outline:angles.map(a=>f.survey(...round(2.302/cos,a+turn/2))),
    storeys:1,eaves:3.218,wall:milton,roof:{kind:'octagonal',rise:2.387},
    source:'NHLE 1369436. Insall, Waynflete 2.23–24. Oxford Preservation Trust, Victoria Fountain.',
    inferred:'Proportions from photographs. Slate gauges, underside, trough profiles and fittings estimated.'})
  plinth(f)
  order(f)
  basin(f)
  model.part('basin',{kind:'fountain',x:0,y:1.3,width:1.39,height:2.04,depth:1.39})
  canopy(f)
  lantern(f)
  model.part('clock',{kind:'clock',x:0,y:6.259,width:1.64,height:1.35,depth:1.64})
}
