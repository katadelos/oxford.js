import {face,gradedSill,sides,run} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {rubbleCorners} from '../architecture/masonry/rubble.js'
import {approach} from '../architecture/masonry/terraceMasonry.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {quadRange} from '../architecture/masonry/quadRange.js'
import {entry,chambers,atticFront,cottageLantern} from './stEdmundRangeJoinery.js'
import {ivy} from '../landscape/shoots.js'
import {segmentedCoping,stoneBed} from '../architecture/masonry/jointedStone.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {sweep,revolve,samples} from '../architecture/geometry/surfaces.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {timber,brace} from '../architecture/craft/timber.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe,gutter,scupper} from '../architecture/roofs/rainwater.js'
import {placed,retain} from '../core/placement.js'
import {parcel} from '../landscape/cover.js'
import {shrub} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'

const rubble=material('rubble','#b7a487'),dress='#d5c19e',ash=material('weatheredAshlar','#c7b495')
const stone=reliefColour(dress,'ashlar'),tile=material('slate','#746b60'),oak=material('wood','#48362b')
const lead=reliefColour('#706f68','lead'),iron=reliefColour('#403d37','iron')
const drip=profile(-.01).projection(.082).fillet(.021).ovolo(.034,.024).projection(.005)
  .drip(.013,.008).projection(.016).line(.004,.004).fillet(.059).weather(.154,.048).points

// Woody leaders below this year's shoots. The offsets bring each stem
// round the projecting plinth and the drip on the next string.
function climbers(f,roots,patches,bands){
  const bark=reliefColour('#574736','wood')
  const stem=samples(7,t=>[.029*Math.cos(t*2*Math.PI),.026*Math.sin(t*2*Math.PI)],true)
  for(const [x,lean,height] of roots){
    const path=[[x,-.16,.171],[x-.031,.28,.194]]
    for(const y of bands){
      if(y+.45>height)break
      const u=x+lean*y/height
      path.push([u-.024,y+.029,.18],[u,y+.211,.158],[u+.033,y+.401,.061])
    }
    path.push([x+lean,height,.092])
    sweep(f,bark,path,stem,{up:[0,0,1],closed:true,smooth:true,scale:t=>1-.84*t,range:185})
  }
  ivy(f,patches)
}

function north(){
  const y=8.14
  const q=quadRange([[850.21,187.1044],[883.27,187.79],[883.402,181.44],[851.7779,180.8169]],{
    id:'st-edmund-hall/north',period:1914,eaves:y,wall:rubble,
    source:'Registered OS inset. RCHME Oxford pp.100–103. Minn POX0145307 (1890), Taunt POX0096069 (1907) from the churchyard. Oxford College Archives group, Gibson Some Oxford Libraries (1914), pl. XII. Geograph 7389876 and 8191794, surviving court elevation.',
    inferred:'Sills, pitch, stack sections, hidden western attic, extent of climbers and boarded stair leaves.'})
  const {front:f,rear:r}=q
  // West to east, count back from the antechapel. No stair window
  // above the stopped doorway at the change of build under the dial.
  const axes=[-14.78,-11.36,-8.12,-4.23,2.22,5.49,8.55,11.51,14.55]
  const stairs=[0,2,5,7]
  // The earlier eastern range has the sharper points, particularly
  // clear on the ground storey in the Archives group. Allocation of
  // the two forms either side of the straight joint is inferred.
  const schedule=level=>axes.map((x,i)=>[level+'-'+(i+1),x,stairs.includes(i)?2:4,x>0])
  chambers(f,6.28,1.4,schedule('upper'),true)
  chambers(f,3.62,1.47,schedule('middle'))
  chambers(f,.86,1.49,schedule('lower').filter(([,,n])=>n===4))
  for(const i of stairs)entry(f,'stair-'+i,axes[i])
  entry(f,'stopped',-.91,true)
  sundial(f,-.91)
  // Gibson pl. XII: the creeper climbs past the top lights at the chapel
  // end. The earlier group shows one narrow root each side of the pipe.
  climbers(f,[[6.79,.343,5.54],[9.87,.081,5.88],[12.38,.203,6.565],[15.94,-.119,6.11]],
    [[6.72,1.96,.086,.432,1.69],[7.09,4.07,.088,.196,1.51],[8.42,5.53,.181,1.85,.32],
    [9.92,3.35,.107,.189,2.91],[11.95,5.89,.183,1.61,.621],[12.53,3.84,.094,.351,3.38],
    [14.04,3.029,.127,1.99,.41],[15.91,3.414,.105,.39,3.26],[14.53,5.787,.158,1.38,.42]],
    [.36,2.63,5.3])
  for(const y of [2.63,5.3])f.moulding({y,profile:drip,colour:dress})
  q.belt.moulding({y:.36,profile:drip,colour:dress})
  rain(f,y,[-6.53,10.22])
  rain(r,y,[-10.88,-4.39,5.99])
  churchyard(r)

  const pitch=1.142,openings=[]
  // The archive group and Gibson (1914), upper left, show pairs of
  // arched lights at the east. New (1917) gives the roof sequence;
  // set the first gable over the wide window immediately west of the
  // dial (Geograph 8191794). Today's square timber lights differ.
  for(const x of [-4.23,2.22,8.55,14.55])
    openings.push(attic(q,f,x,y,pitch,1.97,2))
  // Minn's first dark timber gable has two separate pairs of lights.
  for(const [x,w] of [[-13.7,2.96],[-9.36,2.02],[-4.41,1.41],[1,1.4],[3.93,1.39],[11.7,1.66]])
    openings.push(attic(q,r,x,y,pitch,w))
  for(const [x,n] of [[-12.12,2],[-1.12,2],[6.22,4],[12.67,3]])
    openings.push(stack(q.s,x,-3.17,y+pitch*3.17,n))
  cover(q,y,pitch,openings,[1])
}

// Measured as stations along the churchyard eaves in Minn's 1890 view.
// The lower row of the western half is largely hidden by bushes.
function churchyard(r){
  const u=p=>r.w*((p-15)/610-.5)
  // RCHME: the western rebuild has stone architraves. The tall dark
  // cases in Minn show small panes; their sliding action is inferred.
  function room(id,p,y,w,h,lights){
    if(p<302)return light(r,id,u(p),y,w,h,lights)
    light(r,id,u(p),y,w,h,3,'sash')
    const g=face(r,u(p),0),a=w/2,b=y-h/2,t=y+h/2
    sweep(g,stone,[[-a,b,0],[-a,t,0],[a,t,0],[a,b,0]],
      [[0,-.039],[0,.042],[-.006,.048],[-.031,.048],[-.031,.042],[-.036,.042],
        [-.041,.052],[-.096,.052],[-.1,.048],[-.1,-.021]],{up:[0,0,1],closed:true,caps:true})
  }
  for(const [i,[px,w,h,v]] of [
    [60,1.12,1.12,5.39],[204,1.53,1.04,6.94],[249,1.02,.73,6.91],[289,1.14,.96,6.96],
    ...[359,412,456,498,560,600].map(p=>[p,.86,1.37,6.88])
  ].entries())room('upper-'+i,px,v,w,h,w>1?2:1)
  const x=u(136)
  r.aperture({part:'oriel',x,width:2.08,base:5.98,top:7.54})
  // In the crop, two broad divisions within the projecting front,
  // with a much narrower light at each return. Take the three large
  // lights as timber cases. The lead laps the top of the corner posts.
  r.bay({id:'oriel',x,y:6.76,height:1.56,width:2.3,projection:.46,lights:3,returnLights:1,
    joinery:'sash',columns:2,returnColumns:1,rows:6,mullion:.058,surround:oak,
    trim:material('wood','#867359'),roof:{y:7.704,out:.086,ridge:[[-.927,7.786,0],[.927,7.786,0]],
      colour:material('lead','#757064'),thickness:.016}})
  // In Minn the bay rests on three dark points, with the middle one
  // on axis over the wide casement below. Braces and tenons inferred.
  const g=retain(face(r,x,.023),'oriel-feet')
  for(const u of [-.952,0,.952]){
    timber(g,[u,5.412,.041],[u,5.811,.041],{width:.134,depth:.098,colour:oak,chamfer:.009})
    timber(g,[u,5.787,-.003],[u,5.787,.427],{width:.134,depth:.12,colour:oak,chamfer:.012})
    brace(g,[u,5.456,.046],[u,5.703,.156],[u,5.731,.36],{width:.088,depth:.096,colour:oak})
    for(const v of [.059,.324])g.cyl(u+.069,5.787,v,.009,.009,.012,'#ac916b',10,Math.PI/2)
  }
  for(const [i,p] of [62,98,142,179,223,291,360,456,499,560,600].entries()){
    const broad=p===142
    room('middle-'+i,p,3.91,broad?1.12:.72,broad?1.35:1.1,broad?2:1)
  }
  for(const [i,p] of [80,222,360,499,560,600].entries())
    room('low-'+i,p,1.21,.84,.96,1)
  // The light plaster starts at the first string, stopping at the
  // vertical joint halfway along the north wall.
  r.course({assembly:'render',y:6.51,z:.009,height:2.95,depth:.021,material:material('render','#cebb9b'),to:u(302)})
  r.moulding({y:5.009,to:u(302),colour:dress,profile:profile(-.01).projection(.059)
    .drip(.009,.005).projection(.024).fillet(.044).weather(.092,.04).points})
  // A plaster stop, not a matching band on the exposed rubble.
  r.box(u(302)-.014,6.51,.017,.029,2.94,.024,material('render','#b5a786'))
  // The bushes hide the foot of the irregular climbing stems in Minn;
  // Taunt shows the tall growth at this end by 1907.
  climbers(r,[[u(472),.491,6.81],[u(516),.851,5.68],[u(577),.34,7.172]],
    [[u(473),2.56,.081,.183,2.39],[u(478),4.764,.097,.272,1.532],
    [u(483),6.578,.094,.192,.997],[u(516),1.746,.083,.427,1.432],[u(523),3.728,.081,.291,1.393],
    [u(534),5.323,.097,.151,1.297],[u(579),3.435,.079,.197,3.183],
    [u(586),6.983,.079,.291,.626],[u(567),4.239,.11,.353,.326]],[.36])
}

// Retain the stock sash boxes and casements, with their separate leaves,
// weather bars and putty. A thin bed at the head spans the rubble return
// above each case. Wider dressed hoods belong only to the ashlar front.
function light(f,id,x,y,width,height,lights=2,kind='casement'){
  const masonry=kind==='square',head=y+height/2
  if(masonry){
    // Geograph 8191794: a lower register of long lights and shallow
    // heads. Keep the transom against the chamfered stone uprights.
    const grid=rows=>({columns:[.5],rows,gauge:.012})
    registerWindow(f,{id,x,width,groups:[lights],base:y-height/2,bar:.092,rail:.111,glass:'#718583',
      rows:[{head:y+height*.126,grid:grid([.25,.5,.75])},{head,grid:grid([.5])}],
      colours:{pale:dress,bed:'#bca483',deep:'#958062'},
      profiles:{surround:false,sill:{style:'plain',height:.115,projection:.111,colour:dress},
        rebate:[[.004,.085,'pale'],[.013,.058,'pale'],[.023,.051,'bed'],[.031,.049,'pale'],
          [.034,.043,'pale'],[.034,-.047,'bed'],[.039,-.051,'pale'],[.039,-.057,'bed'],
          [.044,-.057,'pale'],[.05,-.05,'pale'],[.069,-.05,'pale'],[.074,-.083,'bed']]}})
  }else f.opening({id,x,y,width,height,lights,kind,rows:4,trim:material('paint','#b4a990')})
  const a=width/2+(masonry?.153:.108)
  const blocks=stoneBed(f,{joint:.008,arris:.006}),h=masonry?.16:.108
  blocks.block([[x-a,head],[x+a,head],[x+a,head+h],[x-a,head+h]],masonry?.044:.027,.093,stone)
  if(!masonry)return
  for(const k of sides){
    const l=x+k*width/2,r=x+k*a,t=y-height/2
    for(let i=0;i<5;i++){
      const v=t+height*i/5,u=t+height*(i+1)/5
      blocks.stone([[l,v],[r,v],[r,u],[l,u]],.032,.069,stone)
    }
  }
  course(f,stone,[[x-a-.046,head+.146,0],[x+a+.046,head+.146,0]],
    profile(-.006).projection(.073).ovolo(.03,.027).drip(.011,.006).projection(.036)
      .line(.004,.004).fillet(.041).weather(.148,.038).points)
}

// Stanier, Oxford Sundials p.8. The old, less colourful wooden dial was
// replaced in 1953. Roman numerals are inferred. No modern motto.
function sundial(f,x){
  const y=6.99,g=retain(face(f,x,0),'old-dial')
  f.part('sundial',{kind:'sundial',x,y,z:.09,width:1.43,height:1.43})
  const green=material('paint','#545953'),ink=material('paint','#504035')
  g.box(0,y,.064,1.43,1.43,.144,green)
  g.box(0,y,.151,1.255,1.255,.03,material('paint','#cdbd9e'))
  const frame=sides.flatMap(k=>[[.665*k,y-.665*k,0],[.665*k,y+.665*k,0]])
  sweep(g,green,frame,[[-.05,.117],[-.05,.16],[-.045,.165],[-.032,.165],[-.028,.17],[-.028,.175],
    [.017,.175],[.017,.171],[.021,.171],[.021,.175],[.034,.175],[.044,.163],[.044,.124]],
    {loop:true,up:[0,0,1],closed:true})
  course(g,lead,[[-.743,y+.715,0],[.743,y+.715,0]],[[0,-.002],[.167,-.026],[.167,-.049],
    [.171,-.054],[.176,-.054],[.176,-.019],[.004,.006],[.004,.052],[-.005,.052]])
  // Project an equinoctial sun onto the surveyed wall. The polar style
  // leans slightly east. A plumb rod would miss the VI marks at the sides.
  const lat=51.75*Math.PI/180,cl=Math.cos(lat),sl=Math.sin(lat)
  const c=Math.cos(f.yaw),s=-Math.sin(f.yaw),root=y+.416
  const hours=['VI','VII','VIII','IX','X','XI','XII','I','II','III','IV','V','VI']
  for(let i=-12;i<=12;i++){
    const t=i*Math.PI/24,dx=cl*Math.sin(t),dy=c*Math.cos(t)+sl*s*Math.sin(t)
    const end=Math.min(.485/Math.abs(dx),dy>0?.924/dy:Infinity),start=i%2?end-.068:.089
    g.beam(start*dx,root-start*dy,.169,end*dx,root-end*dy,.169,i%2?.005:.009,ink)
    if(i%2===0){
      const number=Math.min(.549/Math.abs(dx),dy>0?.987/dy:Infinity)
      inscription(g,{x:number*dx,y:root-number*dy-.019,z:.166,text:hours[6+i/2],
        height:.038,colour:ink,range:185})
    }
  }
  const rail=d=>[cl*s*d,root-sl*d,.168+cl*c*d]
  const foot=[0,y-.31,.18]
  for(const [v,r] of [[root,.072],[foot[1],.039]]){
    g.cyl(0,v,.177,r,r,.019,iron,24,0,Math.PI/2)
    for(const k of sides)g.ball(k*r*.73,v,.187,.007,.007,.004,'#ae9266')
  }
  const section=samples(12,t=>[.014*Math.cos(t*2*Math.PI),.014*Math.sin(t*2*Math.PI)],true)
  for(const path of [[rail(0),rail(1.012)],[foot,rail(.824)]])
    sweep(g,iron,path,section,{closed:true,smooth:true,caps:true,up:[1,0,0]})
}

function rain(f,y,pipes){
  const g=retain(f,'rainwater')
  const path=[[-f.w/2,y,.045],[f.w/2,y,.045]]
  course(g,stone,path,profile(-.078,-.155).projection(.078).ovolo(.032,.025)
    .fillet(.012).projection(.019).fillet(.103).weather(.111,.015).points)
  gutter(g,{path})
  // Hang the trough under the projecting tails. Keep the straps off
  // each hopper; the outlet drops directly from the belly into its head.
  const n=Math.ceil(f.w/.787),places=[]
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(pipes.every(p=>Math.abs(p-x)>.269))places.push({x,y})
  }
  repeatRelief(f,places,h=>{
    const cradle=samples(14,t=>[0,-.095*Math.sin(t*Math.PI),.139-.095*Math.cos(t*Math.PI)])
    sweep(h,iron,[[0,.001,-.018],...cradle,[0,.009,.232],[0,.013,.218]],
      [[-.016,-.003],[-.016,.003],[.016,.003],[.016,-.003]],{closed:true,caps:true,up:[1,0,0],range:185})
  })
  for(const x of pipes){
    downpipe(g,{path:[[x,y-.375,.214],[x,.27,.214],[x,.165,.319]]})
    g.cyl(x,y-.116,.146,.042,.046,.112,iron,12)
    // The wall stays have square-headed screws. Socket rings belong
    // to the longer pipe lengths, independent of the short shoes.
    for(let j=1;j<Math.ceil(y/2);j++){
      const h=.27+(y-.645)*j/Math.ceil(y/2)
      revolve(g,iron,[[h-.043,.055],[h-.032,.064],[h+.012,.064],[h+.018,.068],[h+.032,.068],
        [h+.035,.055]],{x,z:.214,steps:16,creases:[1,2,3,4],range:185})
    }
    const clips=Math.ceil((y-.645)/1.6)
    for(let i=0;i<clips;i++)for(const k of sides)
      g.cyl(x+k*.088,y-.375-(y-.645)*(i+.5)/clips,.218,.01,.012,.01,iron,4,0,Math.PI/2)
  }
}

function stack(f,x,z,ridge,n){
  return roofStack(retain(f,'stack-'+x),{x,z,width:.495*n,depth:.62,flues:n,base:ridge-.74,shoulder:ridge-.15,
    sill:ridge+.68,top:ridge+2.08,colour:reliefColour('#905743','brick')})
}

function cover(q,y,pitch,openings,verges=[]){
  const end={pitch:Infinity,close:false}
  const {skeleton}=roofOnPlan(q.s,{plan:q.plan,y,pitch,edges:[{},end,{},end],wall:rubble,
    openings,clearance:.035,colour:tile,thickness:.092})
  // The ridges miss the centre of the oblique gables. Follow the
  // computed planes for the closing masonry and each returned verge.
  const draw=masonryFaces(q.s,rubble)
  for(const {points} of skeleton.walls)draw(...points)
  for(const edge of verges){
    const g=edge===1?q.right:q.left
    const walls=skeleton.walls.filter(w=>w.edge===edge)
    const crown=walls.flatMap(w=>w.points).reduce((p,v)=>v[1]>p[1]?v:p)
    const [a,b]=q.plan[edge],u=Math.hypot(crown[0]-a,crown[2]-b)-g.w/2
    const span=g.w/2+.096,top=crown[1]
    sweep(g,stone,[[-span,y-.111,0],[u,top,0],[span,y-.111,0]],
      [[-.094,-.135],[-.094,.077],[-.087,.085],[-.027,.085],[-.024,.08],
        [-.019,.08],[-.016,.085],[.072,.085],[.079,.078],[.079,-.135]],{up:[0,0,1],closed:true,caps:true})
  }
}

// The court and churchyard dormers share their roof joint only.
// Minn POX0145307, left to right: two pairs divided by plaster, a
// single broader pair over the oriel, then the four small gables.
function attic(q,f,x,y,pitch,w,lights=0){
  const paired=!lights&&w>2.13,wide=paired||lights
  const z=wide?-.092:-.49,lift=lights?1.604:paired?1.79:1.091,rise=.439*w
  const g=face(f,x,z),base=y-z*pitch,head=base+lift
  const finish=lights?ash:material('render','#c9ba9c')
  const front=q.model.elevation((lights?'court':'back')+'-attic-'+x,g,{base,top:head,width:w,wall:finish,skin:true})
  if(lights)atticFront(front,base,lift,lights)
  else{
    const count=paired?2:1,unit=(w-.153)/count,height=paired?.91:lift-.306
    for(let i=0;i<count;i++){
      const station=(i-(count-1)/2)*unit
      front.opening({id:'casement-'+i,x:station,y:head-.16-height/2,width:unit-.177,height,
        kind:'casement',lights:2,rows:3,trim:material('paint','#82725c')})
    }
    for(const v of [head-.063,head-.245-height])
      course(g,oak,[[-w/2,v,0],[w/2,v,0]],[[-.033,-.047],[.043,-.047],[.051,-.041],[.051,.024],[.017,.046]])
  }

  const a=w/2,run=lift/pitch,end=(lift+rise)/pitch
  const draw=mouldings(g,1600),cheek=reliefColour(finish)
  draw(cheek,[-a,head,0],[a,head,0],[0,head+rise,0])
  const faces=[]
  for(const k of sides){
    const u=k*a
    draw(cheek,[u,base,0],[u,head,0],[u,head,-run])
    faces.push([[u,head,.141],[u,head,-run],[0,head+rise,-end],[0,head+rise,.141]])
    // A folded soaker under the cheek. The top edge steps up in the
    // plane of the wall. Keep the upstand clear of the verge above.
    const n=Math.ceil(run/.216)
    for(let i=1;i<n;i++){
      const b=(i-1)*run/n,t=i*run/n,h=base+pitch*t+.082
      draw(lead,[u+k*.006,base+pitch*b,-b],[u+k*.006,base+pitch*t,-t],
        [u+k*.006,h,-t],[u+k*.006,h,-b])
    }
    if(!lights)g.box(k*(a-.04),base+lift/2,.009,.08,lift,.083,oak)
  }
  roofPlanes(g,{faces,thickness:.059,colour:tile})
  sweep(g,lights?stone:oak,[[-a-.04,head-.062,.09],[0,head+rise-.026,.09],[a+.04,head-.062,.09]],
    [[-.054,-.11],[-.054,.046],[-.049,.051],[-.021,.051],[-.017,.043],[-.01,.043],[-.006,.051],
      [.04,.051],[.047,.044],[.047,-.11]],{up:[0,0,1],closed:true,caps:true})
  const plan=[[-a,0],[a,0],[a,-run],[0,-end],[-a,-run]].map(p=>q.local(g.survey(...p)))
  return {plan,apron:.091,upstand:.068}
}

// The Hall's Full History, The Buildings, dates the western extension
// of the lodgings to 1826. Geograph 8191794 looking west from the chapel:
// ashlar face of the old part, without the rubble bays added in the 1920s.
function lodgings(){
  const y=9.66
  const q=quadRange([[853,202.47],[846.6532,201.3676],[845.88,204.34],[852.38,205.83]],{
    id:'st-edmund-hall/lodgings',period:1914,eaves:y,wall:ash,
    source:'St Edmund Hall Full History, Geograph 8191794, OS inset party line to the High.',
    inferred:'Extent before addition, parapet and roof treatment, yard elevations and service return.'})
  const {front:f,left:e,rear:r}=q
  // Fold the lead into the channel and back onto the parapet. Carry
  // the true breast plan through both the rolls and the flashing.
  const breast=stack(q.s,-1.16,-2.28,y,3)
  const edge={depth:.283,gutter:.186}
  leadRoof(q.s,{support:q.plan,y:y+.05,lead:material('lead','#777979'),deckThickness:.08,
    rolls:{across:0},edges:[edge,edge,edge,edge],openings:[breast]})
  for(const h of [.39,3.02,6.25,y-.16])q.belt.moulding({y:h,profile:drip,colour:dress})
  const outlet=-2.72
  for(const a of [f,e,r,q.right]){
    const spans=a===f?[[-a.w/2,outlet-.133],[outlet+.133,a.w/2]]:[[-a.w/2,a.w/2]]
    for(const [l,u] of spans)a.box((l+u)/2,y+.222,-.14,u-l,.46,.28,ash)
  }
  f.box(outlet,y+.334,-.14,.266,.236,.28,ash)
  scupper(placed(f,outlet,-.292,0,y+.107),{width:.255,length:.589,colour:lead})
  q.belt.moulding({y:y+.403,profile:[[-.321,0],[.038,0],[.042,.006],[.047,.006],[.05,0],
    [.066,0],[.066,.057],[.059,.064],[-.309,.102],[-.321,.087]],colour:dress})
  for(const [i,x] of [-1.69,1.55].entries()){
    for(const [j,h] of [2.01,4.77,7.85].entries()){
      if(!j&&i)entry(f,'principal',x)
      else light(f,'rooms-'+i+'-'+j,x,h,1.63,j===2?1.64:1.88,3,'square')
    }
  }
  light(e,'landing',0,4.73,1.23,1.58,3,'sash')
  light(e,'stair',0,7.81,1.23,1.58,3,'sash')
  for(const x of [-1.7,1.61])light(r,'garret-'+x,x,8.19,1.24,1.41,3,'sash')
  downpipe(retain(f,'lodgings-pipe'),{path:[[outlet,y-.33,.221],[outlet,.34,.221],[outlet,.21,.307]]})

  // Stop short of the neighbouring shop wing, which runs obliquely
  // across the back of the lodging house on the registered map.
  const back=quadRange([[848.35,208.09],[851.89,208.79],[852.38,205.83],[849.065,205.07]],{
    id:'st-edmund-hall/service',period:1914,eaves:4.85,wall:rubble,
    source:'OS 25-inch inset south-west range, behind the 1826 lodgings.',
    inferred:'Division, height, use and service door. No view of this back survives in the selected plates.'})
  cover(back,4.85,.72,[],[1,3])
  serviceDoor(back.front,'yard',-.78,.98,2.07)
  light(back.front,'scullery',.83,1.43,.97,1.17)
  light(back.front,'store',.12,3.63,1.25,.95)
  light(back.right,'yard-window',0,3.66,.92,1.13)
  rain(back.front,4.85,[1.51])
  back.belt.moulding({y:.291,profile:drip,colour:dress})
}

function serviceDoor(f,id,x,width,height){
  const sill=gradedSill(f,x,width,.143)
  f.door({id,x,width,height,sill,kind:'boarded'})
  approach(f,{x,width:width+.19,sill,threshold:-.025,nose:.297,stone:ash})
}

// Commons St Edmund Hall E range.jpg shows the break after the classical
// library, then two high four-light groups either side of a single gable.
// The later south wing hides the right end. Keep the break in the roof.
function cottage(){
  const y=5.89,pitch=1.17
  const q=quadRange([[881.5996,202.1935],[880.3727,212.7726],[886.005,213.4257],[887.2319,202.8466]],{
    id:'st-edmund-hall/cottage',period:1914,wall:rubble,eaves:y,
    source:'Oxford College Archives group, Gibson pl. XII, E.H. New sketch (1917), Commons St Edmund Hall E range.jpg. OS inset SE return.',
    inferred:'Southern bay behind trees, back and end lights, chimney height, width of the stair doorway and provision for stores.'})
  const {front:f,rear:r,right:e}=q
  // The lantern straddles the raised head of the string at the door.
  const top=entry(f,'cottage',-4.06)
  cottageLantern(f,-4.06,top)
  climbers(f,[[-4.91,.086,3.251],[-3.04,.077,3.131],[-.951,.056,1.83]],
    [[-4.83,1.96,.084,.119,1.51],[-3.02,1.59,.08,.175,1.36],
      [-3.776,3.07,.142,.975,.199],[-.904,1.096,.071,.16,.925]],[.38,2.54])
  chambers(f,.86,1.41,[['ground',.77,4]],false,4)
  chambers(f,3.92,1.46,[['left',-3.18,4],['right',.77,4]],true,4)
  f.moulding({y:2.54,profile:drip,colour:dress,stopAt:[{x:-4.06,width:1.71}]})
  q.belt.moulding({y:.38,profile:drip,colour:dress})
  for(const [i,x] of [-3.63,.22,3.59].entries()){
    if(i===1)serviceDoor(r,'service',x,1.03,2.01)
    else light(r,'room-'+i,x,1.61,1.19,1.33)
    light(r,'upper-'+i,x,4.26,1.25,1.17)
  }
  for(const h of [1.75,4.3])light(e,'south-'+h,0,h,1.44,1.21,3)
  rubbleCorners({front:f,rear:r,ends:{1:e}},rubble,y)
  rain(f,y,[-5.09,2.91])
  rain(r,y,[-4.97,4.96])
  cover(q,y,pitch,[attic(q,f,-1.1,y,pitch,2.64,3),attic(q,r,-2.26,y,pitch,1.49),
    stack(q.s,3.72,-2.835,y+pitch*2.835,2)],[1])
}

// The continuous south range on the later OS mosaic includes Dodd's
// 1934 work. SEH's history puts a shrubbery here before it. Its exact
// depth, species and the low service wall to the High are conjectural.
function shrubbery(ground){
  const end=[880.642,210.46]
  const fence=run(852.38,205.83,...end)
  fence.box(0,.48,0,fence.w,3.4,.414,rubble)
  fence.block(0,0,fence.w,.414)
  segmentedCoping(fence,{path:[[-fence.w/2,2.158,0],[fence.w/2,2.158,0]],joint:.009,
    section:[[-.26,0],[-.238,0],[-.235,.007],[-.229,.007],[-.226,0],[.226,0],[.229,.007],
      [.235,.007],[.238,0],[.26,0],[.267,.007],[.267,.075],[0,.158],[-.267,.075],[-.267,.007]]})
  const bed=[[853,202.47],[881,207.47],end,[852.38,205.83]]
  parcel(bed,{colour:'#867549',height:.18})
  const heights=[1.52,2.09,1.4,2.12,1.67,2.41,2.92,3.15,2.81,2.64,3.33,2.95,1.87,1.53,2.21,2.09,1.57,1.18]
  for(const [i,h] of heights.entries()){
    const x=853.72+i*1.52
    const z=204.43+(x-853)*.176
    shrub(ground,...world(x,z),h)
    if(h>1.7)shrub(ground,...world(x-.63,z-.97),h*.44)
  }
}

export function ranges(ground){
  north()
  lodgings()
  cottage()
  shrubbery(ground)
}
