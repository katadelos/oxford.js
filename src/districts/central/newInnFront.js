import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {brickHead,face,gradedSill,pi,pitch,sides,stack} from '../../architecture/range.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism,solidLoft} from '../../architecture/geometry/solids.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {archPath} from '../../architecture/profiles.js'
import {carving} from '../../architecture/ornament/relief.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {panel} from '../../architecture/craft/oak.js'
import {bracket} from '../../architecture/craft/wrought.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {newInnPassage} from './newInnYard.js'

// 1907. In the 1876 OS plan reproduced in OX107A14 fig.5 the New Inn
// is immediately SOUTH of the cross-hatched entry. Moore's new front
// spans both. Keep the survey bearing and the width between its posts.
// Window counts and the two terracotta bands come from the surviving
// facade, Google Street View July 2026, 364.03,393.61 and 359.75,382.17.
// The painted advertising boards, lamps and trailing plants are later.
const red=material('brick','#a65c43'),clay=material('tile','#ac5c3e')
const buff=material('ashlar','#d2bb94'),stone=material('weatheredAshlar','#bba581')
const lime=material('render','#dfc9a9'),cream=material('paint','#e1d6bc')
const green=material('paint','#2c493f'),mahogany=material('wood','#583926')
const slate=material('slate','#54565a'),brass=material('brass','#bd9150'),iron=material('iron','#34332e')
const wall=material('brick','#805041')
const left=-8.46,right=Math.hypot(1.55,4)/2,mid=(left+right)/2,width=right-left
const apron=profile(-.016).projection(.084).ovolo(.018,.022).fillet(.012)
  .projection(.062).drip(.021,.012).fillet(.054).weather(.168,.027).points
const head=profile(-.01).projection(.057).fillet(.017).astragal(.009).ogee(.041,.047)
  .fillet(.015).projection(.044).ovolo(.023,.021).fillet(.022).weather(.144,.018).points
const crown=profile(-.023).projection(.103).fillet(.017).cymaRecta(.047,.047)
  .fillet(.018).projection(.108).drip(.027,.016).fillet(.055).projection(.02)
  .astragal(.009).fillet(.021).weather(.282,.039).points
function band(f,x,y,w,section,colour=buff,z=0,stop=.028){
  runMoulding(f,{path:[[x-w/2,y,z],[x+w/2,y,z]],section,colour,returns:[stop,stop]})
}

// Three sashes, each with narrower side lights. The twisting strip of
// light round the fan is the same roll cut by five projecting stones.
function venetian(f,x,id){
  const b=4.298,h=1.84,r=.568,spring=b+h
  f.opening({id:'fan-'+id,kind:'fan',x,y:b+(h+r)/2,width:2*r,height:h+r,lights:3,rows:4,trim:cream,sill:false})
  const g=retain(face(f,x,0),'moore-window')
  band(g,0,b-.138,2.932,apron)
  for(const k of sides){
    f.opening({id:'side-'+id+'-'+k,kind:'sash',x:x+k*1.063,y:b+h/2,
      width:.509,height:h,lights:1,rows:4,trim:cream,sill:false})
    const u=k*.686
    revolve(g,stone,[[b,.137],[b+.076,.137],[b+.087,.119],[b+.104,.113],
      [b+.114,.123],[b+.137,.123],[b+.156,.098],[spring-.164,.091],
      [spring-.146,.102],[spring-.127,.102],[spring-.111,.091],[spring-.079,.128],
      [spring-.064,.135],[spring-.024,.135]],{x:u,z:.056,steps:20,range:380,caps:true})
    g.box(u,spring-.02,.06,.286,.067,.294,buff)
    g.box(k*1.366,b+h/2,.025,.109,h,.088,stone)
    for(let i=0;i<3;i++){
      const y=b+.355+i*.63
      g.cyl(u,y,.056,.128,.128,.121,buff,20)
      g.box(k*1.376,y,.056,.235,.121,.139,buff)
    }
    band(g,k*1.048,spring-.018,.864,head,stone)
    carving(g,{x:k*1.085,y:spring,colour:buff}).slab([[-.055,-.035],[.055,-.035],[.09,.175],[-.09,.175]],-.021,.242,.009)
  }
  runMoulding(g,{plane:'elevation',path:archPath(0,spring,r,r,false,24).map(p=>[...p,0]),colour:stone,
    section:[[0,-.025],[0,.115],[.012,.13],[.042,.13],[.05,.109],[.066,.109],
      [.071,.128],[.082,.141],[.103,.15],[.137,.15],[.147,.171],[.184,.171],[.191,.163],[.191,-.025]]})
  for(let i=-2;i<=2;i++){
    const q=carving(g,{y:spring,angle:i*pi/6,colour:buff})
    q.slab([[-.058,r-.009],[.058,r-.009],[.089,r+.194],[-.089,r+.194]],-.003,.213,.008)
  }
  f.opening({id:'upper-'+id,kind:'sash',x,y:8.495,width:1.285,height:1.639,lights:4,rows:4,trim:cream,sill:buff})
  for(const k of sides){
    g.box(k*.713,8.495,.039,.141,1.677,.125,stone)
    g.box(k*.749,7.937,.074,.153,.557,.114,stone)
  }
  g.box(0,9.362,.027,1.662,.12,.105,stone)
  band(g,0,9.394,1.67,head,stone)
  carving(g,{colour:buff}).slab([[-.117,9.207],[.117,9.207],[.181,9.58],[-.181,9.58]],-.012,.245,.01)
}

// A pair of opposed scrolls and a fruit between them, cast in a single
// terracotta block. The little lower course turns round the brick pier.
function relief(f,x,y,w){
  const g=carving(f,{x,y,z:.037,colour:clay})
  g.block(0,0,0,w,.219,.084,.008)
  g.oval(0,0,.079,.066,.059,.048)
  for(const k of sides){
    const line=samples(26,t=>{
      const a=t*2.31*pi,r=.009+.067*t
      return [k*(w*.305+r*Math.cos(a)),r*Math.sin(a),.097]
    })
    line.push([k*w*.19,.077,.089],[k*.052,.035,.113])
    g.tube(line,.014,{steps:8})
    g.oval(k*.076,-.044,.093,.044,.019,.021)
  }
  band(f,x,y-.146,w+.012,[[0,0],[.066,0],[.077,.009],[.077,.029],[0,.034]],clay,.049,.06)
}

// Light comes through the transoms and the corner of the bar remains
// visible behind the shallow panes. A thin putty bevel continues through
// the mitre of each small rail down to the timber rebate.
const bead=stockSection('new-inn/glazing-bar',[[-.5,-.5],[.12,-.5],[.29,-.286],[.41,-.286],
  [.5,-.193],[.5,.193],[.41,.286],[.29,.286],[.12,.5],[-.5,.5]])(green)
function lights(f,w,b,t,n,m,z,round=false){
  const h=t-b,y=(t+b)/2
  clearPane(face(f,0,z+.114),0,y,w,h)
  for(const k of sides){
    f.box(k*(w/2-.027),y,z,.053,h,.073,green)
    f.box(0,y+k*(h/2-.026),z,w-.106,.052,.074,green)
  }
  const l=w-.095
  for(let i=1;i<n;i++)f.box(l*(i/n-.5),y,z,h-.092,.032,.061,bead,0,pi/2)
  for(let i=1;i<m;i++)f.box(0,b+.044+(h-.088)*i/m,z,l,.032,.061,bead)
  if(round)for(const k of sides){
    const g=carving(f,{x:k*(w/2-.047),y:t-.048,z:z-.031,colour:green})
    const c=samples(11,u=>[k*(Math.cos(u*pi/2)-1)*.149,(Math.sin(u*pi/2)-1)*.149])
    g.slab([[k*.008,.008],[k*.008,-.149],...c,[-k*.149,.008]],0,.072,.003)
  }
}

function entrance(f,x,w){
  const g=retain(face(f,x,0),'new-inn-doors')
  g.box(0,.102,.015,w+.079,.184,.565,stone)
  g.box(0,.204,-.076,w,.041,.276,mahogany)
  const leaf=w/2-.009
  for(const k of sides){
    const p=face(g,k*(leaf+.004)/2,-.121)
    panel(placed(p,0,0,0,.225),{width:leaf,height:.913,colour:mahogany})
    lights(p,leaf,1.138,2.496,3,4,0,true)
    p.box(0,.283,.015,leaf-.038,.088,.018,brass)
    const hand=carving(p,{x:-k*(leaf/2-.058),y:1.064,z:.029,colour:brass})
    hand.block(0,0,0,.049,.281,.018,.005)
    hand.tube([[0,-.111,.008],[0,-.087,.067],[0,.093,.067],[0,.114,.008]],.012,{steps:10})
    for(const h of [-.126,.126])hand.oval(0,h,.019,.005,.005,.002)
    for(const y of [.454,1.931,2.269])p.cyl(k*(leaf/2-.006),y,-.014,.011,.011,.091,brass,10)
  }
  g.box(0,1.356,-.079,.026,2.26,.025,mahogany)
  lights(g,w,2.567,3.545,5,3,-.111)
}

function bar(f){
  const a=-width/2,b=-1.966-mid,step=(b-a-.497)/3,door=(a+b)/2,w=step-.497
  const g=retain(f,'tap-room')
  g.box(door,1.984,-1.997,b-a,4.23,.143,mahogany)
  g.box(door,.091,-1.011,b-a,.144,1.817,mahogany)
  for(const k of sides){
    g.box(door+k*((b-a)/2-.104),1.84,-1.038,.208,4.187,1.798,wall)
    g.box(door+step*k,.622,-1.612,1.817,1.056,.474,mahogany)
    g.box(door+step*k,1.174,-1.595,1.921,.099,.583,mahogany)
    for(const y of [1.793,2.365]){
      g.box(door+step*k,y,-1.772,1.847,.052,.357,mahogany)
      for(let i=0;i<9;i++){
        const x=door+step*k+.183*(i-4),c=i%3?'#724321':'#485543'
        g.cyl(x,y+.169,-1.723,.063,.068,.284,c)
        g.cyl(x,y+.341,-1.723,.026,.063,.063,c)
        g.cyl(x,y+.431,-1.723,.024,.026,.129,c)
        g.cyl(x,y+.483,-1.723,.029,.029,.02,brass)
        g.box(x,y+.173,-1.657,.078,.107,.011,cream)
      }
    }
  }
  for(let i=0;i<4;i++){
    const x=a+.2485+i*step
    g.box(x,1.722,-.062,.496,4.01,.213,red)
    for(const y of [1.611,3.562])relief(g,x,y,.49)
    band(g,x,.716,.501,head,clay)
  }
  for(const k of [-1,0,1]){
    const x=door+k*step,p=face(g,x,0),sill=k?.883:.163
    f.aperture({x,width:w,base:sill,top:3.545})
    f.part(k?'tap-window-'+k:'double-door',{kind:k?'bar window':'entrance',x,y:(sill+3.545)/2,height:3.545-sill,width:w})
    for(const side of sides)p.box(side*(w/2-.01),(3.545+sill)/2,-.121,.034,3.545-sill,.219,green)
    if(k){
      lights(p,w,sill,2.473,4,4,-.072,true)
      lights(p,w,2.572,3.545,4,3,-.092)
      band(p,0,.824,w+.02,[[0,0],[.133,0],[.14,.014],[.14,.036],[0,.059]],stone,0,.021)
    }else entrance(g,x,w)
    p.box(0,2.516,-.103,w,.089,.153,green)
    band(p,0,2.487,w,[[0,0],[.044,0],[.057,.013],[.057,.024],[.041,.04],[0,.04]],green,-.035,0)
  }
  // Cellar flap and the upright grille immediately beside the passage.
  const c=face(g,door+step,0)
  c.box(0,.427,.027,1.022,.649,.042,iron)
  for(let i=-12;i<=12;i++)c.box(i*.039,.424,.056,.012,.58,.017,'#716a59')
  c.box(0,.145,.522,1.078,.027,.983,iron)
  for(const k of sides){
    c.box(k*.257,.162,.525,.497,.018,.924,'#574639')
    for(const v of [.124,.913])c.box(k*.277,.174,v,.395,.009,.041,iron)
  }
  g.box(0,3.899,.066,width,.452,.273,green)
  band(g,0,3.668,width,apron,mahogany,.126)
  band(g,0,4.065,width,crown,green,.066)
  g.sign('NEW INN',door,3.911,.211,4.369,.336,'#2c493f','#e0c591')
  g.sign('NEW INN YARD',-mid,3.911,.211,3.632,.336,'#2c493f','#e0c591')
  // Fit the bracket between the two columns, set the lantern above
  // the double doors and leave all of the carriageway in the clear.
  const p=face(g,-3.305+1.366,0)
  bracket(placed(p,0,.061,-pi/2,4.882),{width:1.292,height:.472,colour:iron})
  for(const y of [4.943,5.267])p.cyl(0,y,.075,.027,.027,.143,iron,8,0,pi/2)
  p.cyl(0,4.558,1.322,.016,.016,1.616,iron)
  p.cyl(0,3.738,1.322,.06,.318,.162,iron,4,0,0,pi/4)
  f.cyl(-3.305+1.366,3.412,1.322,.265,.163,.506,{gas:'#ffe1a4'},4,0,0,pi/4)
  p.cyl(0,3.145,1.322,.189,.141,.062,iron,4,0,0,pi/4)
  p.ball(0,3.086,1.322,.042,.055,.042,brass)
  for(const k of sides)for(const l of sides)
    p.beam(k*.116,3.16,1.322+l*.116,k*.189,3.665,1.322+l*.189,.017,iron)
}

// The rear sash and barred light under the building borrow what light
// they can from the court. The timber doors are a reconstruction.
function returns(model,gate){
  const faceWidth=1.966,base=-.51,top=3.64
  for(const k of sides){
    const plane=face(gate,k*faceWidth,-5,-k*pi/2)
    const g=model.elevation(k>0?'north':'south',plane,{width:10,base,top,skin:true,wall})
    const x=k>0?-3.38:3.21
    g.opening({id:'service',kind:'fixed',x,y:2.162,width:1.19,height:1.223,lights:3,rows:3,trim:green})
    brickHead(g,x,2.78,1.194,wall)
    const h=retain(g,'window-guard')
    for(const y of [1.592,2.747]){
      h.box(x,y,.084,1.374,.041,.023,iron)
      for(const l of sides)h.cyl(x+l*.651,y,.048,.026,.026,.135,iron,8,0,pi/2)
    }
    for(let i=-4;i<=4;i++)h.cyl(x+i*.133,2.171,.086,.011,.011,1.237,iron,8)
    const d=k>0?-.741:-.982
    g.door({id:'door',kind:'boarded',x:d,width:.97,height:2.259,sill:.073,paint:'#513c2e',trim:'#715338'})
    brickHead(g,d,2.332,.973,wall)
    g.course({y:.071,z:-.016,height:.664,depth:.123,material:stone})
    g.course({y:.418,z:.023,height:.058,depth:.113,material:stone})
    g.course({y:3.383,z:.013,height:.084,depth:.123,material:red})
    // Provide backing beyond the two reveals where the neighbour
    // pulls away at a slightly different angle.
    if(k>0)g.box(0,1.542,-.477,9.996,4.191,.634,wall)
    g.obstacle(0,-.077,10,.166)
  }
  newInnPassage(gate,right*2)
}

function serviceWing(model,gate){
  const end=-2.126,w=end-left,x=(end+left)/2
  gate.box(x,1.561,-6.012,w,4.156,7.976,wall)
  gate.block(x,-5,w,10)
  // Rear outshot. Its roof falls west towards the stable return,
  // leaving the passage full width as it enters the yard.
  const plane=face(gate,x,-12.65,pi)
  const f=model.elevation('scullery',plane,{width:w,base:-.51,top:3.376,skin:true,wall})
  f.box(0,1.432,-1.405,w,3.886,2.49,wall)
  f.box(0,3.444,-1.245,w+.032,.14,2.856,material('lead','#686566'),0,0,.066)
  for(let i=-4;i<=4;i++)f.box(i*.679,3.522,-1.25,.023,.028,2.851,iron,0,0,.066)
  f.block(0,-1.325,w,2.65)
  const door=1.029-w/2,sill=gradedSill(f,door,1.31,.132)
  f.door({id:'service',kind:'boarded',x:door,width:1.108,height:2.383-sill,sill,paint:'#355044',trim:'#544134'})
  brickHead(f,door,2.383,1.108,wall)
  f.box(door,sill-.129,.168,1.314,.258,.444,stone)
  // The blind half meets the back of the cart store. Keep the one
  // narrow service light between its corner and the door.
  f.opening({id:'rear',kind:'sash',x:-.857,y:1.524,width:.746,height:1.643,lights:2,rows:4,trim:cream})
  brickHead(f,-.857,2.346,.746,wall)
  f.course({y:.043,z:-.018,height:.642,depth:.197,material:wall})
  gutter(f,{path:[[-w/2,3.31,.116],[w/2,3.356,.116]]})
  downpipe(f,{path:[[-2.94,3.302,.166],[-2.94,3.086,.114],[-2.94,.37,.114],[-2.94,.063,.245]],head:false})
  const side=model.elevation('outshot',face(gate,end,-11.325,pi/2),{width:2.65,base:-.51,top:3.376,wall})
  side.course({y:.068,z:.015,height:.669,depth:.107,material:wall})
  side.box(0,3.311,.054,2.653,.145,.119,mahogany)
}

function roof(frame,f,rear){
  pitch(frame,0,10.21,-5,width,9.68,2.07,slate,red)
  stack(frame,-width/2+.868,12.193,-5,3,red)
  const g=retain(f,'cornice')
  g.box(0,10.347,-.135,width,.6,.27,red)
  band(g,0,10.593,width,apron,stone,-.021)
  g.box(0,10.681,-.167,width,.105,.27,stone)
  band(g,0,9.773,width,[[0,0],[.11,0],[.116,.013],[.116,.058],[0,.058]],stone)
  for(let j=0;j<76;j++)g.box(width*((j+.5)/76-.5),9.876,.074,.077,.096,.128,buff)
  band(g,0,9.923,width,crown)
  const a=-width/2+.114
  downpipe(f,{path:[[a,9.436,.172],[a,4.635,.172],[a,4.326,.425],[a,3.645,.425],
    [a,3.336,.164],[a,.238,.164],[a,.177,.287]],radius:.047})
  // The public face has a parapet. Leave the backs simple with a
  // half-round iron gutter discharging over the outshot.
  gutter(rear,{path:[[-width/2,10.151,.041],[width/2,10.091,.041]]})
  downpipe(rear,{radius:.046,head:false,path:[[4.927,10.091,.119],[4.927,3.917,.119],[4.927,3.663,.348]]})
  for(let j=0;j<3;j++)for(let floor=0;floor<2;floor++){
    const y=5.504+floor*2.927,x=(j-1)*3.37,h=1.819-.224*floor
    rear.opening({id:'sash-'+floor+'-'+j,kind:'sash',x,y,width:1.218,height:h,lights:3,rows:4,trim:cream})
    brickHead(rear,x,y+h/2,1.218,red)
  }
}

// OX107A14 §§6.1.2, 6.2, 6.3. The old ridge runs in from the street.
// Behind the parapet only the head of the front gable is hipped.
// The opposed side gables share a ridge. A third faces north over
// the landing. Their centres and the height of the clipped end are inferred.
function shopRoof(g,{width,eaves,depth,rise,colour}){
  const a=width/2,edge=-.386,y=eaves+.04,top=y+rise,rear=-depth-.073
  const half=.895,cut=top-rise*half/a
  const east=[0,top,edge-half],west=[0,top,rear]
  const faces=[[east,[half,cut,edge],[-half,cut,edge]]],wings=[]
  for(const k of sides){
    faces.push([east,west,[k*a,y,rear],[k*a,y,edge],[k*half,cut,edge]])
    for(const [z,span] of [[-3.173,2.156],[-5.384,1.879]]){
      if(k<0&&z< -5)continue
      wings.push({x:k*a/2,z,width:a,depth:span,y,rise})
      g.gable(k*(a-.093),eaves,z,.186,rise,span,lime)
    }
  }
  roofPlanes(g,{faces,wings,colour,thickness:.094,valleyWidth:.183})
  g.gable(0,eaves,-depth+.089,.178,rise,width,lime,pi/2)
  const infill=solidLoft([edge,edge-.138].map(z=>[
    [-a,eaves,z],[a,eaves,z],[half,cut-.04,z],[-half,cut-.04,z]]))
  masonryAssembly(g).add('clipped-end',g,infill,lime).finish()
  for(const k of sides){
    // Splayed slate fillets follow the two verges down to the gutter.
    g.beam(0,top,rear,k*a,y,rear,.074,slate)
    g.beam(k*half,cut,edge,k*a,y,edge,.058,slate)
  }
  gutter(g,{path:[[-a,9.965,-.295],[a,9.937,-.295]],parapet:true})
}

// Fig. 2 puts the rear of room S3 at about 8.3 m from the shop. Its
// one sash interrupts the tie. Below it, room F3 has an asymmetric
// slate roof and no outside light (§5.3). Keep the wall blind there.
// The metal lantern is omitted. HE 1445689 suggests a later NW addition.
function shopBack(s,rear,w,d){
  const x=-.414,h=1.566,b=.773
  rear.opening({id:'west-sash',x,y:8.424,width:b,height:h,kind:'sash',lights:2,rows:2,trim:cream,sill:stone})
  rear.box(x,9.296,.012,b+.251,.156,.184,mahogany)
  rear.box(x,7.569,.036,b+.194,.105,.264,stone)
  rear.box(x,7.506,.151,b+.194,.023,.033,buff)
  const l=12.65-d,z=-d-l/2,y=6.241,rise=.921,offset=.297
  s.block(0,z,w,l)
  s.box(0,(y-1)/2,z,w,y+1,l,wall)
  roofPlanes(s,{wings:[{z,width:l+.093,depth:w,y:y+.042,rise,yaw:pi/2,offset}],
    colour:slate,thickness:.093})
  const end=face(s,0,-12.65,pi)
  const triangle=solidLoft([0,-.182].map(v=>[[-w/2,y,v],[w/2,y,v],[-offset,y+rise,v]]))
  masonryAssembly(end).add('west-gable',end,triangle,wall).finish()
  for(const k of sides){
    end.beam(-offset,y+rise,-.049,k*w/2,y,-.049,.073,slate)
    rear.beam(-offset,y+rise+.072,.026,k*w/2,y+.074,.026,.121,'#736e68')
  }
}

// OX107A14 fig.2 and pl.1. HE 1445689. Gillman's narrow shop has
// two bays all the way up to the two groups of three blind quatrefoils.
function gillman(gate){
  const w=3.46,s=face(gate,left-w/2,0),depth=8.315
  s.w=w
  const {front:f,rear}=streetRange({id:'new-inn-yard/107',period:1907,
    source:'Historic England 1445689. Oxford Archaeology OX107A14 fig.2, pl.1, §§5.3 and 6.1–6.3.',
    inferred:'Roof pitches, rear sash glazing, date of the splayed shop fitting, portrait display, finishes and lettering.',
    depth,eaves:9.96,wall:lime,frontDepth:.84,eavesTrim:false,
    roof:{kind:'cross-gabled',rise:1.76,cover:slate}},s,shopRoof)
  shopBack(s,rear,w,depth)
  recessedShop(f,{id:'case',setback:.642,shop:{trade:'photographs',name:'GILLMAN',entry:0,tint:'#50342a',font:'roman'}})
  for(const k of sides)for(let floor=0;floor<2;floor++){
    const h=floor?1.561:1.957,y=floor?8.347:5.383
    f.opening({id:'sash-'+floor+'-'+k,kind:'sash',x:k*.671,y,width:.972,height:h,lights:2,rows:2,trim:cream,sill:buff})
  }
  band(f,0,4.129,w,head,stone)
  band(f,0,6.591,w,apron,stone)
  band(f,0,7.394,2.652,apron,buff,.142,.16)
  f.box(0,7.435,.073,2.62,.086,.343,buff)
  const g=retain(f,'gallery')
  for(const x of [-1.221,0,1.221]){
    g.box(x,7.309,.058,.124,.249,.186,stone)
    g.box(x,7.373,.113,.173,.092,.243,buff)
    g.cyl(x,7.618,.276,.011,.014,.246,iron)
    g.ball(x,7.749,.276,.021,.029,.021,brass)
  }
  g.box(0,7.709,.276,2.577,.023,.028,iron)
  for(const k of sides)g.box(k*1.277,7.709,.135,.021,.023,.289,iron)
  band(f,0,9.452,w,head,stone)
  f.box(0,9.952,-.107,w,.651,.214,lime)
  band(f,0,10.232,w,apron,stone)
  for(const k of [-1,0,1])g.box(k*(w/2-.108),9.969,.031,.165,.567,.059,buff)
  for(const k of sides){
    const holes=[-.374,0,.374].map(x=>samples(40,t=>{
      const a=2*pi*t,r=.091+.018*Math.cos(a*4)
      return [x+r*Math.cos(a),r*Math.sin(a)]
    },true))
    const path=[[-.697,-.282],[.697,-.282],[.697,.282],[-.697,.282]]
    carving(f,{x:k*.81,y:9.961,colour:lime}).contour([{path,holes,z:-.009},{path,holes,z:.057}])
  }
}

// The next frontage changes bearing twice in six metres. Keep its
// surveyed line, but take the party walls along Gillman's south wall
// and the north gable of the post office. Rear depth is inferred.
export function betweenShops(f,depth,eaves,colour,cover){
  const g=placed(f.model,f.xx(0,0),f.zz(0,0),f.yaw,0)
  const half=f.w/2,wall=material('ashlar',colour),rise=2.29
  const skew=(a,b)=>Math.tan(f.yaw-Math.atan2(b,-a))
  const l=-half+depth*skew(7.75,17.9),r=half+depth*skew(1.55,4)
  const plan=[[-half,0],[half,0],[r,-depth],[l,-depth]]
  masonryAssembly(g).add('shop',g,prism(plan,-2,eaves),wall).finish()
  g.footprintPolygon(plan)
  for(const [x,z,w] of [[0,0,f.w],[(l+r)/2,-depth,r-l]])g.obstacle(x,z,w,.16)
  const [A,B,C,D]=plan.map(([x,z])=>[x,eaves+.047,z])
  const L=[(l-half)/2,eaves+rise,-depth/2],R=[(r+half)/2,eaves+rise,-depth/2]
  for(const [end,dx] of [[L,l+half],[R,r-half]]){
    const yaw=-Math.atan2(dx,depth),span=Math.hypot(dx,depth)
    g.gable(end[0],eaves,end[2],.151,rise,span,wall,yaw)
    g.obstacle(end[0],end[2],.16,span,yaw)
  }
  roofPlanes(g,{faces:[...roofField([A,B,R,L]),...roofField([L,R,C,D])],colour:cover,thickness:.117})
  g.beam(...L,...R,.149,cover)
  g.box(0,eaves-.1,.04,f.w+.07,.23,.36,wall)
  g.box(0,-.32,.05,f.w,2,.19,stone)
  return R[0]
}

export function newInnFront(s){
  const gate=placed(s.level(352.875,400),352.875,400,Math.atan2(4,-1.55),0)
  const frame=face(gate,mid,0)
  const model=building(frame,{id:'new-inn-yard/108',period:1907,width,depth:10,eaves:10.21,wall:red,
    roof:{kind:'pitched',rise:2.07,cover:slate},storeys:3,
    source:'Oxford Heritage Walks 6 p.55, H.W. Moore 1897. Kelly’s Oxfordshire 1907 p.302. OS 1876 in Graham OX107A14 fig.5. Surviving street elevation.',
    inferred:'Fit of surviving proportions to the wider passage in the survey. Colours, lettering, roof, service wing, tap room and yard-facing elevations.'})
  const f=model.elevation('street',frame,{skin:true,base:-.51})
  f.aperture({x:-mid,width:3.932,top:3.64})
  f.part('passage',{kind:'carriageway',x:-mid,y:1.82,width:3.932,height:3.64})
  const rear=model.elevation('court',face(frame,0,-10,pi),{skin:true,base:3.64,wall})
  frame.box(0,6.925,-5,width,6.57,9.68,wall)
  bar(f)
  for(let i=-1;i<=1;i++)venetian(f,i*3.305,i+2)
  roof(frame,f,rear)
  serviceWing(model,gate)
  returns(model,gate)
  gillman(gate)
}
