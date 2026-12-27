import {material} from '../../architecture/materials.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {arch,brickHead,face,gradedSill,groundLevel,iron,pi,pitch,run,sides,slate,stack,trim} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'
import {retain} from '../../core/placement.js'

// East and Headington OS 25-inch plates meet in Pembroke Street.
// Use the older hatched plots at Cross, before the school and the Avenue.
// Hold the surveys to the existing street bends, particularly at the chapel.
const red=material('brick','#99523c'),stock=material('brick','#b19365'),clay=material('brick','#955943')
const stone=material('ashlar','#c8b692'),lime=material('render','#dbcdb2'),cinder=material('brick','#664c40')
const roof=material('slate',slate),green='#303f36',umber='#51372b'
const source='OS 25-inch East and Headington plates. Google Street View, Rectory Road Sep 2024 and Mar 2026, Cross Street Mar 2026.'
const inferred='Original brick colours, sash divisions, ironwork, rear elevations and service ranges. Garden depths adjusted to street datums.'

function outlet(f,x,top){
  const foot=groundLevel(f,x,.14)+.12
  f.cyl(x,(top+foot)/2,.118,.047,.047,top-foot,iron,7)
  f.beam(x,top-.25,.118,x,top-.075,.205,.096,iron)
  for(const y of [foot+.25,top-.43])f.box(x,y,.083,.136,.093,.183,iron)
  f.beam(x,foot,.118,x,foot-.068,.225,.098,iron)
}

function gutter(f,h){
  f.box(0,h-.125,.047,f.w,.135,.165,cinder)
  f.cyl(0,h-.083,.175,.085,.085,f.w+.034,iron,8,pi/2)
}

function boundary(f,x,z,w,d,h,colour=clay){
  const top=groundLevel(f,x,z)+h
  f.box(x,top-h/2-.42,z,w,h+.84,d,colour)
  f.box(x,top+.044,z,w+.055,.094,d+.055,stone)
  f.obstacle(x,z,w,d)
}

// Keep a leaf's width between the two coping stops. Gate and front
// step lie on the door axis, even at the change in garden depth.
function garden(f,p,z,high,steps){
  const {door,x,width,hand}=p,l=x-width/2,r=x+width/2
  const rail=retain(f,'garden')
  const y=groundLevel(f,door,z)
  for(const [a,b] of [[l,door-.595],[door+.595,r]]){
    const u=(a+b)/2,w=b-a
    boundary(f,u,z,w,.214,high?1.08:.43)
    if(!high&&w>.5){
      rail.box(u,y+1.024,z,w,.042,.043,iron)
      const n=Math.floor(w/.155)
      for(let i=0;i<n;i++)rail.box(a+(i+.5)*w/n,y+.824,z,.021,.63,.023,iron)
    }
  }
  const edge=door-hand*.72
  f.box(edge,y+.18,z,.31,1.95,.31,red)
  f.box(edge,y+1.176,z,.373,.098,.373,stone)
  f.obstacle(edge,z,.31,.31)
  if(!p.index)boundary(f,l,z/2,.135,z,.57)
  boundary(f,r,z/2,.135,z,.57)
  if(!high){
    const hinge=door+hand*.545
    for(const h of [.285,1.015])rail.box(hinge,y+h,z-.549,.037,.045,1.052,iron)
    for(let i=0;i<7;i++)rail.box(hinge,y+.688,z-.084-.151*i,.021,.852,.021,iron)
  }
  flags(f,door,steps?1.96:.23,z,1.05)
}

function flags(f,x,a,b,w){
  const low=groundLevel(f,x,a),high=groundLevel(f,x,b),pitch=Math.atan2(low-high,b-a)
  f.box(x,(low+high)/2-.068,(a+b)/2,w,.176,Math.hypot(b-a,high-low),stone,0,0,pitch)
}

// The two sculleries share a solid dividing wall. The main rear door
// opens down the clear half of the yard, opposite the street door.
function yard(model,rear,p,d,wall){
  const {id,width,hand}=p,l=-p.x-width/2,r=-p.x+width/2
  const w=width*.445-.08,x=-p.x-hand*((width-w)/2-.08),t=Math.min(3.52,d-.65),h=2.59
  const end=face(rear,x,t)
  end.box(0,.895,-(t+facingDepth)/2,w,3.39,t-facingDepth,wall)
  const f=model.elevation(id+'-scullery',end,{base:-.8,top:h,width:w,wall,skin:true})
  f.opening({id:'light',kind:'casement',x:0,y:1.46,width:.854,height:1.15,lights:2,rows:3})
  rear.gable(x,h,0,w,.41,2*t,wall)
  end.box(0,h+.205,-t/2,w+.093,.144,t+.19,roof,0,0,Math.atan2(.41,t))
  f.cyl(0,h-.058,.099,.061,.061,w+.083,iron,7,pi/2)
  end.block(0,-t/2,w,t)
  const a=-p.window,sill=gradedSill(rear,a,.93)
  rear.door({id:id+'-service',x:a,width:.93,height:1.98,kind:'boarded',paint:umber,sill})
  rear.box(a,sill-.175,.152,1.17,.345,.475,stone)
  flags(rear,a,.35,Math.min(d-.15,t+1),1.045)
  if(!p.index)boundary(rear,r,d/2,.158,d,1.5)
  boundary(rear,l,d/2,.158,d,1.5)
  boundary(rear,-p.x,d,width,.158,1.49)
}

function entrance(f,p,colour,steps,round){
  const x=p.door,sill=gradedSill(f,x,.95,steps?1.23:.148)
  f.door({id:p.id+'-entry',x,width:.95,height:2.029,fanHeight:round?.53:.329,
    fanlight:round?'round':'square',sill,paint:colour,z:-.095})
  if(steps){
    const rise=(sill-groundLevel(f,x,2))/7
    for(let i=0;i<7;i++){
      const z=.143+.293*i,h=sill-.02-i*rise
      f.box(x,h/2-.24,z,1.235,h+.42,.289,clay)
      f.box(x,h-.034,z,1.246,.068,.315,stone)
    }
    const u=x-p.hand*.562,rail=retain(f,'steps')
    rail.beam(u,sill+.83,.14,u,sill+.83-6*rise,1.901,.053,iron)
    for(let i=0;i<7;i++)rail.box(u,sill+.379-i*rise,.143+.293*i,.036,.893,.036,iron)
  }else f.box(x,sill-.239,.184,1.238,.46,.512,stone)
  if(round)arch(f,x,sill+2.023,.56,.596,.028,.166,red)
  else brickHead(f,x,sill+2.37,1.034)
}

function sash(f,id,x,y,width,height,lights=2){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:2})
  brickHead(f,x,y+height/2,width)
}

function bow(f,p,wall,style){
  const {window:x,id,width:span}=p
  const raised=style==='chapel'||style==='dormer',double=style==='star'||style==='gable'
  const hip=style==='cross',top=double?5.69:raised?4.04:hip?2.638:2.884
  const w=Math.min(span-1.93,double?2.91:2.53),frontWidth=w*.583
  const tiers=[{y:raised?2.82:1.625,height:raised?1.738:1.687}]
  if(double)tiers.push({y:4.536,height:1.654})
  if(raised)f.opening({id:id+'-cellar',kind:'casement',x,y:.664,width:1.175,height:.764,lights:3,rows:2})
  f.bay({id:id+'-bay',x,width:w,frontWidth,projection:.844,base:raised?1.494:-.64,top,
    plinth:wall.tint,surround:double||hip?stone:wall,lights:1,columns:2,tiers,
    support:raised?{colour:stone,strips:[[[1.236,.911,.82],[1.411,.97,.95],[1.494,1]]]}:undefined,
    roof:hip?{out:.086,thickness:.071,colour:slate,
      ridge:[[-frontWidth*.33,3.047,0],[frontWidth*.33,3.047,0]]}:undefined,
    courses:hip?[]:double?[2.927,5.556]:[top-.118]})
  if(!raised)f.block(x,.413,w-.16,.826)
}

function roundLights(f,p,y){
  for(const k of sides){
    const x=p.window+k*.542
    f.opening({id:p.id+'-arched-'+k,kind:'fan',x,y,width:.814,height:1.577,lights:1,rows:2})
    arch(f,x,y+.381,.475,.481,.028,.135,red)
  }
  f.box(p.window,y-.846,.033,2.19,.113,.172,stone)
  if(p.index===0)for(const h of [y-.39,y+.38])f.course({y:h,height:.136,depth:.053,material:red})
}

function terrace(id,from,to,houses,depth,eaves,wall,{court,frontage,style,hand=1}){
  const f=run(...from,...to),rise=depth*.274,base=-1.25
  const {building,front,rear,plots}=pairedTerrace(f,{
    id:'st-clements/'+id,period:1899,source,inferred,from,to,houses,width:f.w,depth,eaves,base,wall,
    roof:{kind:'pitched',rise,cover:roof},doorInset:.845,windowFraction:.159,firstHand:hand
  })
  const steps=['chapel','dormer','high'].includes(style)
  const arched=style==='chapel'||style==='north'
  for(const a of [front,rear])gutter(a,eaves)
  front.course({y:.168,z:.009,height:.5,depth:.062,material:cinder})
  for(const p of plots){
    const {window,door,hand:k,index:i}=p
    entrance(front,p,k>0?green:umber,steps,style==='chapel')
    if(style==='high'){
      front.opening({id:p.id+'-cellar',kind:'casement',x:window,y:.575,width:1.108,height:.707,lights:2,rows:2})
      sash(front,p.id+'-parlour',window,2.729,1.223,1.636)
      sash(front,p.id+'-first-room',window,5.24,1.03,1.452)
      sash(front,p.id+'-first-landing',door-k*.285,5.24,1.03,1.452)
    }else if(style==='flat'||style==='plain'){
      sash(front,p.id+'-parlour',window,1.59,1.215,1.578)
    }else bow(front,p,wall,style)
    const room=eaves-(style==='high'?1.16:1.47)
    if(style==='gable')frontGable(front,p,eaves)
    else if(arched)roundLights(front,p,room)
    else if(style==='cross'||style==='plain')sash(front,p.id+'-room',window,room,1.109,1.432)
    else {
      sash(front,p.id+'-room',window,room,.965,style==='high'?1.039:1.44)
      sash(front,p.id+'-landing',door-k*.233,room,.854,style==='high'?1.039:1.44)
    }
    rear.opening({id:p.id+'-chamber',kind:'sash',x:-window,y:room,width:1.05,height:1.395,lights:2,rows:2})
    if(eaves>7.4)rear.opening({id:p.id+'-first',kind:'sash',x:-window,y:4.605,width:1.12,height:1.486,lights:2,rows:2})
    garden(front,p,frontage,style==='villa',steps)
    if(id==='pembroke/lane'&&!i){
      rear.door({id:'workshop',x:-window,sill:gradedSill(rear,-window,.91),width:.91,height:2.021,paint:green,kind:'boarded'})
    }else yard(building,rear,p,court,wall)
    const single=i===0&&k<0||i===houses-1&&k>0
    if(single||p.party!==null){
      const u=single?door+k*.671:p.party
      outlet(front,u,eaves)
      outlet(rear,-u,eaves)
      stack(f,single?u-k*.43:u,eaves+rise-.14,-depth/2,single?2:4,clay)
    }
  }
  return {front,rear,plots}
}

export function stClementsCrossPembroke(){
  west()
  east()
  cross()
  // 14–19. First red house, then five matching fronts. The northward
  // view from the Star shows two upper sashes over each canted bay and
  // door. Modern roof lights omitted.
  terrace('pembroke/villas',[1658.62,558.83],[1664.92,585.03],6,8.31,5.74,red,
    {court:9,frontage:4.18,style:'villa'})
  terrace('pembroke/inn-neighbour',[1664.92,585.03],[1666.17,590.24],1,8.31,8.239,clay,
    {court:9,frontage:4.18,style:'star'})
  star()
}

// Set into the slope behind the eaves. The little gable at 51 is visible
// from the mouth of Cross Street (Street View Dec 2020). Date uncertain.
function garret(f,h){
  const p=face(f,0,-.46),top=h+1.615
  const g=f.elevation('garret',p,{width:1.527,base:h+.22,top,wall:lime,skin:true})
  g.opening({id:'sash',kind:'sash',x:0,y:h+.959,width:.921,height:1.095,lights:2,rows:2})
  for(const k of sides){
    p.box(k*.69,h+.82,-1.19,.139,1.59,2.38,lime)
    p.beam(k*.813,top,.082,0,top+.61,.082,.108,trim)
  }
  pitch(face(p,0,-1.473,pi/2),0,top,0,3.143,1.638,.602,roof,lime)
}

// The Star Inn. OS PH at the 204.9 level, 1883 Drink Map (Oxford
// Drinker, Lost Pubs of Oxford part two), Rectory Road Street View
// March 2026. Retain the low front under four upper lights. The exact
// public bar joinery and earlier extent of the projecting porch are lost.
function star(){
  const from=[1664.86,590.64],to=[1667.06,600.31],eaves=5.398,depth=8.27
  const g=run(...from,...to)
  const {front:f,rear:b}=streetRange({id:'st-clements/pembroke/star-inn',from,to,period:1899,
    source:source+' 1883 Drink Map of Oxford, Oxford Drinker 126.',inferred:inferred+' Public bar joinery.',
    depth,eaves,wall:lime,roof:{kind:'pitched',rise:1.81,cover:roof}},g)
  for(const a of [f,b]){
    gutter(a,eaves)
    outlet(a,a.w/2-.184,eaves)
  }
  for(const [i,x] of [-3.862,-1.923,.045,3.863].entries()){
    f.opening({id:'upper-'+i,kind:'sash',x,y:4.114,width:1.04,height:1.566,lights:2,rows:2})
    b.opening({id:'rear-'+i,kind:'sash',x:-x,y:4.061,width:1.04,height:1.515,lights:2,rows:2})
  }
  for(const k of sides){
    f.opening({id:'bar-'+k,kind:'fixed',x:k*2.779,y:1.595,width:3.104,height:1.566,lights:4,rows:3,trim:green})
    f.box(k*2.779,.37,.067,3.339,.795,.197,green)
    stack(g,k*(g.w/2-.796),6.933,-4.13,3,clay)
  }
  f.door({id:'bar-door',x:0,width:1.156,height:2.084,kind:'glazed',sill:gradedSill(f,0,1.156),fanlight:'square',fanHeight:.336,paint:green})
  f.box(0,.013,.24,1.684,.106,.64,stone)
  f.box(0,2.594,.071,g.w-.24,.284,.21,green)
  f.box(0,2.801,.128,g.w-.147,.14,.313,green)
  for(const x of [-4.61,-.937,.937,4.61]){
    f.box(x,1.066,.105,.192,2.848,.24,green)
    f.box(x,2.405,.137,.279,.112,.276,stone)
  }
  b.door({id:'yard',x:-2.741,width:.95,height:2.027,sill:gradedSill(b,-2.741,.95),kind:'boarded',paint:umber})
  b.opening({id:'kitchen',kind:'sash',x:2.503,y:1.605,width:1.278,height:1.435,lights:3,rows:4})
  flags(f,0,.419,2.211,1.745)
  flags(b,-2.741,.118,5.341,1.374)
  for(const k of sides)boundary(b,k*b.w/2,6.4,.206,12.8,1.797)
  boundary(b,0,12.8,b.w,.209,1.798)
}


// The F.F. plot south of the rector's lane has two long sheds on an
// open strip. The mapped frontage is continuous. A room over the entry
// is inferred here. Keep the lane open right through to the second shed.
function mews(){
  const from=[1634.21,542.1],to=[1633.44,539.16],g=run(...from,...to)
  const depth=7.19,base=2.763,eaves=5.662,wall=clay,rise=1.884
  const m=building(g,{from,to,width:g.w,id:'st-clements/pembroke/court-entry',
    period:1899,source,inferred:inferred+' Height and roof of the covered entry.',
    depth,base,eaves,wall,roof:{kind:'pitched',rise,cover:roof}})
  g.box(0,(base+eaves)/2,-depth/2,g.w,eaves-base,depth-2*facingDepth,wall)
  g.box(0,base,-depth/2,g.w,.182,depth,umber)
  for(const k of sides){
    const x=k*(g.w/2-.084)
    g.box(x,.95,-depth/2,.168,3.713,depth,red)
    g.block(x,-depth/2,.168,depth)
  }
  m.part('through',{kind:'passage',x:0,y:1.331,width:g.w-.336,height:2.672})
  pitch(g,0,eaves,-depth/2,g.w,depth,rise,roof,wall)
  for(const [id,p] of [['street',g],['court',face(g,0,-depth,pi)]]){
    const f=m.elevation(id,p,{skin:true,base})
    sash(f,'light',0,4.322,1.257,1.426)
    gutter(f,eaves)
    f.box(0,base+.095,.026,f.w,.228,.238,umber)
  }
  flags(g,0,-depth-1.05,4.19,2.534)
  for(const [id,side,start,end,d,h,n] of [
    ['north',1,8.56,38,3.809,3.02,6],
    ['south',-1,14.893,24.61,3.24,2.735,2]
  ]){
    const a=g.survey(side*1.815,-start),b=g.survey(side*1.815,-end)
    const u=side>0?b:a,v=side>0?a:b,s=run(...u,...v)
    const {front:f}=streetRange({id:'st-clements/pembroke/workshop-'+id,from:u,to:v,
      period:1899,source,inferred:inferred+' Workshop use and entrance positions.',
      depth:d,eaves:h,wall:clay,roof:{kind:'pitched',rise:d*.29,cover:roof}},s)
    gutter(f,h)
    outlet(f,f.w/2-.217,h)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      if(j===1||j===4)
        f.door({id:'doors-'+j,x,width:2.454,height:h-.428,kind:'boarded',paint:green,
          paired:true,sill:gradedSill(f,x,2.454)})
      else f.opening({id:'light-'+j,kind:'fixed',x,y:1.735,width:2.262,height:1.265,lights:4,rows:3})
    }
  }
  boundary(g,0,-39.17,11.035,.208,1.41)
}

function west(){
  terrace('pembroke/lane',[1633.44,539.16],[1630.22,526.86],3,7.19,5.775,clay,
    {court:7.334,frontage:5.59,style:'flat',hand:-1})
  mews()
  const no51=terrace('pembroke/court-house',[1635.48,546.99],[1634.21,542.1],1,7.19,7.162,clay,
    {court:7.339,frontage:5.111,style:'dormer',hand:-1})
  garret(no51.front,7.162)
  // 51 stands apart. Look along the gap from Cross Street. The
  // neighbouring basement pair has the red round heads and paired
  // stairs in the Dec 2020 and Mar 2026 views, unlike 51.
  terrace('pembroke/chapel-end',[1639.91,566.363],[1635.73,548.26],4,7.53,7.259,stock,
    {court:8.153,frontage:5.063,style:'chapel'})
  // Set the stairs back from the footway. Small third-storey lights,
  // a low interruption and another high row opposite the public house.
  terrace('pembroke/chapel-south',[1649.55,602.33],[1646.68,588.31],3,7.44,8.652,red,
    {court:23.44,frontage:3.342,style:'high'})
  terrace('pembroke/low-pair',[1651.591,611.987],[1649.55,602.33],2,7.351,5.785,lime,
    {court:25.83,frontage:3.562,style:'flat',hand:-1})
  terrace('pembroke/high-row',[1657.72,639.61],[1651.591,611.987],6,7.41,8.618,clay,
    {court:27.4,frontage:3.562,style:'high'})
  // Long thin rear gardens and a low building against the southern
  // boundary on the East plate. Do not run a terrace across the plots.
  terrace('pembroke/convent-end',[1659.31,664.04],[1659.28,646.54],4,7.1,5.928,red,
    {court:9.531,frontage:1.68,style:'plain'})
}


// Surviving two-storey canted front by the former north yards. The
// return of the little gable runs back until the main pitch takes it.
function frontGable(f,p,h){
  const x=p.window
  f.gable(x,5.71,.425,1.001,1.62,3.206,lime,pi/2)
  const g=face(f,x,-.48,pi/2)
  pitch(g,0,5.731,0,2.977,3.216,1.63,roof,lime,[])
  for(const k of sides){
    f.beam(x+k*1.694,5.717,1.082,x,7.452,1.082,.123,umber)
    f.box(x+k*.632,6.04,.95,.065,.59,.069,umber)
  }
  f.box(x,h+.28,.95,.079,1.395,.069,umber)
}

function east(){
  // Red gable, a square-headed neighbour and the yellow brick run
  // with two round lights per floor above the bays, Sep 2024.
  terrace('pembroke/rectory-end',[1643.18,496.24],[1645.37,505.13],2,7.336,5.862,red,
    {court:4.897,frontage:2.87,style:'plain'})
  terrace('pembroke/gable',[1645.37,505.13],[1646.614,510.177],1,7.336,5.942,clay,
    {court:4.897,frontage:2.741,style:'gable'})
  terrace('pembroke/gable-south',[1646.614,510.177],[1647.78,514.907],1,7.336,5.812,lime,
    {court:4.897,frontage:2.418,style:'villa',hand:-1})
  terrace('pembroke/round-heads',[1647.78,514.907],[1653.65,538.72],5,7.336,5.868,stock,
    {court:4.897,frontage:2.429,style:'north'})
  // The run below the Star has two distinct sizes of sash. Keep a
  // way through to the deeper east plots at its south end.
  terrace('pembroke/below-inn',[1667.227,600.57],[1671.531,619.998],4,7.371,5.913,clay,
    {court:13.263,frontage:3.047,style:'villa',hand:-1})
  terrace('pembroke/yard-end',[1671.531,619.998],[1673.354,628.231],2,7.371,5.679,stock,
    {court:13.263,frontage:3.047,style:'flat'})
  // Two short groups aligned independently of the bend. Recent
  // institutional buildings have removed the earlier frontages.
  terrace('pembroke/bend',[1674.883,639.72],[1675.051,654.269],3,7.361,5.862,stock,
    {court:13.027,frontage:2.593,style:'plain'})
  terrace('pembroke/south-end',[1674.27,664.82],[1672.91,674.91],2,7.1,5.756,clay,
    {court:9.107,frontage:1.688,style:'flat'})
}

// The first two divisions north of Cross are the *backs* of Pembroke
// properties. Their shallow outbuildings and wall follow the angle of
// the field boundary. Only then do the houses turn to face south.
function crossYard(){
  const from=[1662.23,538.93],to=[1687.93,533.42],f=run(...from,...to)
  const door=-f.w/2+.864
  for(const [l,r] of [[-f.w/2,door-.647],[door+.647,f.w/2]]){
    boundary(f,(l+r)/2,0,r-l,.256,1.618)
  }
  f.box(door,.72,.071,1.296,1.899,.106,umber)
  f.obstacle(door,0,1.296,.106)
  for(const y of [.279,1.352])f.box(door-.319,y,.137,.651,.063,.027,iron)
  for(const [id,a,b,d] of [['store',-8.659,-2.582,4.73],['return',5.036,11.393,11.631]]){
    const depth=id==='return'?b-a:d
    const p=id==='return'?face(f,a,-d/2-.169,-pi/2):face(f,(a+b)/2,-d-.169,pi)
    p.w=id==='return'?d:b-a
    const {front}=streetRange({id:'st-clements/cross/'+id,period:1899,source,inferred,
      from:p.survey(-p.w/2,0),to:p.survey(p.w/2,0),
      wall:clay,eaves:2.742,depth,roof:{kind:'pitched',rise:1.26,cover:roof}},p)
    gutter(front,2.742)
    outlet(front,-p.w/2+.208,2.742)
    front.door({id:'pair',x:-1.03,width:2.147,height:2.327,kind:'boarded',paint:green,paired:true,
      sill:gradedSill(front,-1.03,2.147)})
    front.opening({id:'yard',kind:'fixed',x:1.492,y:1.659,width:1.659,height:1.116,lights:3,rows:3})
  }
}

function cross(){
  crossYard()
  // OS: 5 + 5 north with a broad break, 8 south between narrow
  // passages. Mar 2026 from (1702.44,539.94) shows a single sash
  // above each little slated bay and paired doors in red brick.
  terrace('cross/north-bays',[1687.93,533.42],[1697.596,531.398],2,7.058,5.91,lime,
    {court:10.857,frontage:2.537,style:'villa'})
  terrace('cross/north-west',[1697.596,531.398],[1711.092,528.576],3,7.058,5.567,stock,
    {court:10.857,frontage:2.537,style:'plain',hand:-1})
  terrace('cross/north-east',[1721.791,526.216],[1731.274,524.073],2,7.392,5.958,stock,
    {court:5.476,frontage:2.478,style:'cross'})
  terrace('cross/row-end',[1731.274,524.073],[1743.779,521.246],3,7.392,5.658,clay,
    {court:5.476,frontage:2.478,style:'plain',hand:-1})
  terrace('cross/south',[1724.33,543.208],[1688.161,550.969],8,7.367,5.649,red,
    {court:12.216,frontage:3.169,style:'cross'})
  // Beyond the short return east of Wingfield Row only the south
  // side is built. Two western
  // lots on the plate are lost to a garage. Pitch and bays inferred.
  terrace('cross/glebe',[1811.78,520.11],[1783.84,526.88],6,7.389,5.778,lime,
    {court:5.531,frontage:1.816,style:'cross',hand:-1})
}
