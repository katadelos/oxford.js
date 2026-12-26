import {Color} from 'three'
import {face,gradedSill,sides,wall} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {quadRange} from '../architecture/masonry/quadRange.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {sill} from '../architecture/classical/portico.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {retain} from '../core/placement.js'
import {parcel} from '../landscape/cover.js'
import {shrub} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'

const rubble=material('rubble','#b7a487'),dress='#d5c19e',ash=material('weatheredAshlar','#c7b495')
const stone=new Color(dress),tile='#746b60',oak='#45362c'
const drip=[[-.01,0],[.085,0],[.085,.031],[.142,.056],[.142,.108],[-.01,.156]]

// A complete light between mullion centrelines. The stairs take two
// and the chambers four, but both use the same small elliptical head.
// Repeat the full rebate and glaze at the one height of each register.
function chambers(f,base,height,stations,label=false){
  const places=[],head=base+height,unit=.518
  for(const [id,x,lights] of stations){
    const width=unit*lights
    f.opening({id,x,width,height,y:base+height/2,kind:'tracery',lights,rise:.151,bars:0},()=>{
      for(let i=0;i<lights;i++)places.push({x:x+unit*(i-(lights-1)/2),y:base})
      const g=retain(f,id+'-frame')
      for(const k of sides)g.box(x+k*(width/2+.067),base+height/2,.028,.134,height,.12,dress)
      g.box(x,head+.046,.028,width+.268,.092,.12,dress)
      sill(f,{x,y:base,width:width+.34,height:.113,projection:.132,colour:dress})
      if(!label)return
      const lip=width/2+.217
      g.box(x,head+.157,.064,2*lip+.072,.086,.206,dress)
      g.box(x,head+.213,.056,2*lip+.118,.041,.237,dress)
      for(const k of sides){
        g.box(x+k*lip,head+.015,.064,.077,.273,.205,dress)
        g.box(x+k*(lip+.052),head-.118,.066,.188,.083,.209,dress)
      }
    })
  }
  repeatRelief(f,places,g=>{
    const a=unit/2,stonework=stoneTrace(mouldings(g,800))
    const cut=openingContour({sill:.068,width:unit-.102,head:height-.061,rise:.151,steps:6})
    stonework.plane(stone,.088,[[-a,0],[-a,height],[a,height],[a,0]],[cut])
    const bevel=insetContour(cut,.034),lip=insetContour(cut,.049)
    stonework.bevel(stone,cut,.088,bevel,.043)
    stonework.bevel(new Color('#bda482'),bevel,.043,lip,.043)
    stonework.bevel(new Color('#927b5e'),lip,.043,lip,-.12)
    glazedLight(g,lip,-.12,{glass:'#738584',grid:{columns:[.5],rows:[.2,.4,.6,.8],gauge:.022}},380)
  })
}

function north(){
  const y=8.14
  const q=quadRange([[850.21,187.1044],[883.27,187.79],[883.402,181.44],[851.7779,180.8169]],{
    id:'st-edmund-hall/north',period:1914,eaves:y,wall:rubble,
    source:'Registered OS inset. Minn POX0145307 (1890), Taunt POX0096069 (1907) from the churchyard. Geograph 7389876, 8191794 and 1951964, surviving court elevation.',
    inferred:'Sills, pitch, stack sections and terminal bays. Positions obscured by planting on both sides.'})
  const {front:f,rear:r}=q
  // West to east, count back from the antechapel. No stair window
  // above the stopped doorway at the change of build under the dial.
  const axes=[-14.78,-11.36,-8.12,-4.23,2.22,5.49,8.55,11.51,14.55]
  const stairs=[0,2,5,7]
  const schedule=level=>axes.map((x,i)=>[level+'-'+(i+1),x,stairs.includes(i)?2:4])
  chambers(f,6.28,1.4,schedule('upper'),true)
  chambers(f,3.62,1.47,schedule('middle'))
  chambers(f,.86,1.49,schedule('lower').filter(([,,n])=>n===4))
  for(const i of stairs)entry(f,'stair-'+i,axes[i])
  entry(f,'stopped',-.91,true)
  sundial(f,-.91)
  for(const y of [2.63,5.3])f.moulding({y,profile:drip,colour:dress})
  q.belt.moulding({y:.36,profile:drip,colour:dress})
  rain(f,y,[-6.53,10.22])
  rain(r,y,[-10.88,-4.39,5.99])
  churchyard(r)

  const pitch=1.142,openings=[]
  for(const x of [-8.12,2.22,8.55,14.55])
    openings.push(attic(q,f,x,y,pitch,2.39))
  // Minn's first dark timber gable has two separate pairs of lights.
  for(const [x,w] of [[-13.7,2.96],[-9.36,2.02],[-4.41,1.41],[1,1.4],[3.93,1.39],[11.7,1.66]])
    openings.push(attic(q,r,x,y,pitch,w))
  for(const [x,n] of [[-12.12,2],[-1.12,2],[6.22,4],[12.67,3]])
    openings.push(stack(q.s,x,-3.17,y+pitch*3.17,n))
  cover(q,y,pitch,openings)
}

// Measured as stations along the churchyard eaves in Minn's 1890 view.
// The lower row of the western half is largely hidden by bushes.
function churchyard(r){
  const u=p=>r.w*((p-15)/610-.5)
  for(const [i,[px,w,h,v]] of [
    [60,1.12,1.12,5.39],[204,1.53,1.04,6.94],[249,1.02,.73,6.91],[289,1.14,.96,6.96],
    ...[359,412,456,498,560,600].map(p=>[p,.86,1.37,6.88])
  ].entries())light(r,'upper-'+i,u(px),v,w,h,w>1?2:1)
  const x=u(136)
  r.aperture({part:'oriel',x,width:2.08,base:5.98,top:7.54})
  r.bay({id:'oriel',x,y:6.76,height:1.56,width:2.3,projection:.46,lights:4,returnLights:1,
    joinery:'square',bars:1,rows:5,surround:oak,trim:'#92816b',brackets:true})
  for(const [i,p] of [62,98,142,179,223,291,360,456,499,560,600].entries()){
    const broad=p===142
    light(r,'middle-'+i,u(p),3.91,broad?1.12:.72,broad?1.35:1.1,broad?2:1)
  }
  for(const [i,p] of [80,222,360,499,560,600].entries())
    light(r,'low-'+i,u(p),1.21,.84,.96,1)
  // The light plaster starts at the first string, stopping at the
  // vertical joint halfway along the north wall.
  r.course({assembly:'render',y:6.51,z:.009,height:2.95,depth:.021,material:material('render','#cebb9b'),to:u(302)})
  r.course({y:5.04,z:.016,height:.084,depth:.11,material:dress,to:u(302)})
}

function light(f,id,x,y,width,height,lights=2,kind='casement'){
  f.opening({id,x,y,width,height,lights,kind,rows:4,trim:material('paint','#b4a990')})
}

function entry(f,id,x,blocked=false){
  const width=1.57,sill=gradedSill(f,x,width,.14),top=sill+2.35
  const g=face(f,x,.052)
  f.aperture({part:id,x,width,base:sill,top})
  f.part(id,{kind:blocked?'recess':'entrance',x,y:sill+1.175,width,height:2.35,sill})
  const cut=d=>openingContour({width:1.19-d,sill,head:top-.17-d/2,rise:.265,pointed:true,steps:6})
  wallOpening(g,{base:sill,width,top,depth:.206,front:stone,lining:stone,
    layers:[{cut:cut(0),depth:0},{cut:cut(.095),depth:.055},{cut:cut(.095),depth:.192}],
    blindColour:new Color(blocked?'#b5a487':oak)})
  if(blocked)g.box(0,sill+1.36,-.186,.13,.57,.024,'#564438')
  else{
    const door=retain(g,id)
    for(let i=-3;i<=3;i++){
      const edge=(Math.abs(i)+.5)*.153
      const h=2.105-.25*edge/.54
      door.box(i*.153,sill+h/2,-.182,.148,h,.023,'#4e392c')
    }
    for(const h of [.37,1.67]){
      door.box(-.237,sill+h,-.156,.61,.042,.053,'#372f25')
      door.ball(.078,sill+h,-.134,.053,.052,.022,'#372f25')
    }
    door.box(.354,sill+1.01,-.15,.088,.171,.059,'#342d22')
    door.ball(.354,sill+1.04,-.078,.054,.054,.069,'#aa8541')
  }
  g.box(0,top+.048,0,width+.18,.097,.208,dress)
  g.box(0,sill-.088,.051,width+.106,.176,.467,ash)
}

// Stanier, Oxford Sundials p.8. The old, less colourful wooden dial was
// replaced in 1953. Retain the hour scheme, omit the Elizabethan motto.
function sundial(f,x){
  const y=6.99,g=retain(face(f,x,0),'old-dial')
  f.part('sundial',{kind:'sundial',x,y,z:.09,width:1.43,height:1.43})
  g.box(0,y,.071,1.43,1.43,.156,'#545953')
  g.box(0,y,.157,1.24,1.24,.027,'#cdbd9e')
  for(let i=-6;i<=6;i++){
    const a=Math.atan2(.619*Math.sin(i*Math.PI/12),Math.cos(i*Math.PI/12))
    const r=Math.min(.556/Math.abs(Math.sin(a)),.947/Math.cos(a))
    g.beam(0,y+.416,.178,r*Math.sin(a),y+.416-r*Math.cos(a),.178,.015,'#584538')
  }
  g.ball(0,y+.416,.196,.099,.099,.04,'#ba924a')
  g.beam(0,y+.416,.211,0,y-.341,.806,.034,'#413b31')
  g.beam(0,y-.33,.171,0,y-.191,.689,.026,'#413b31')
}

function rain(f,y,pipes){
  f.box(0,y-.074,.031,f.w,.141,.184,dress)
  f=retain(f,'rainwater')
  gutter(f,{path:[[-f.w/2,y,.077],[f.w/2,y,.077]]})
  for(const x of pipes)downpipe(f,{path:[[x,y-.352,.196],[x,.27,.196],[x,.165,.309]]})
}

function stack(f,x,z,ridge,n){
  return roofStack(retain(f,'stack-'+x),{x,z,width:.495*n,depth:.62,flues:n,base:ridge-.74,shoulder:ridge-.15,
    sill:ridge+.68,top:ridge+2.08,colour:new Color('#905743')})
}

function cover(q,y,pitch,openings){
  const end={pitch:Infinity}
  roofOnPlan(q.s,{plan:q.plan,y,pitch,edges:[{},end,{},end],wall:rubble,
    openings,clearance:.035,colour:tile,thickness:.092})
}

function attic(q,f,x,y,pitch,w){
  const broad=w>2.13,z=broad?-.09:-.49,lift=broad?1.59:1.08,rise=.439*w
  const g=retain(face(f,x,z),'attic-'+x),base=y-z*pitch,head=base+lift
  const cut=dormer(f,{x,y:base,z,pitch,opening:w,lift,rise,colour:new Color('#d7bf9e'),
    headRise:0,lights:broad?4:2})
  for(const k of sides){
    g.beam(k*(w/2+.057),head-.093,.162,0,head+rise+.037,.162,.103,oak)
    g.box(k*(w/2-.067),base+lift/2,.024,.128,lift,.132,oak)
  }
  for(const v of [head-.064,base+.102])g.box(0,v,.054,w,.105,.177,oak)
  return {...cut,plan:cut.plan.map(p=>q.local(f.survey(...p)))}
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
  leadRoof(q.s,{support:q.plan,y:y+.05,deckThickness:.08,rolls:{across:0}})
  for(const h of [.39,3.02,6.25,y-.16])q.belt.moulding({y:h,profile:drip,colour:dress})
  for(const a of [f,e,r])a.box(0,y+.222,-.148,a.w,.46,.3,ash)
  q.belt.moulding({y:y+.403,profile:drip,colour:dress})
  for(const [i,x] of [-1.69,1.55].entries()){
    for(const [j,h] of [2.01,4.77,7.85].entries()){
      if(!j&&i)entry(f,'principal',x)
      else light(f,'rooms-'+i+'-'+j,x,h,1.63,j===2?1.64:1.88,3,'square')
    }
  }
  light(e,'landing',0,4.73,1.23,1.58,3,'sash')
  light(e,'stair',0,7.81,1.23,1.58,3,'sash')
  for(const x of [-1.7,1.61])light(r,'garret-'+x,x,8.19,1.24,1.41,3,'sash')
  downpipe(retain(f,'lodgings-pipe'),{path:[[-2.83,9.52,.206],[-2.83,.34,.206],[-2.83,.21,.293]]})
  stack(q.s,-1.16,-2.44,y,3)

  // Stop short of the neighbouring shop wing, which runs obliquely
  // across the back of the lodging house on the registered map.
  const back=quadRange([[848.35,208.09],[851.89,208.79],[852.38,205.83],[849.065,205.07]],{
    id:'st-edmund-hall/service',period:1914,eaves:4.85,wall:rubble,
    source:'OS 25-inch inset south-west range, behind the 1826 lodgings.',
    inferred:'Division, height, use and service door. No view of this back survives in the selected plates.'})
  cover(back,4.85,.72,[])
  back.front.door({id:'yard',x:-.78,width:.98,height:2.07,kind:'boarded',sill:gradedSill(back.front,-.78,.98,.15)})
  light(back.front,'scullery',.83,1.43,.97,1.17)
  light(back.front,'store',.12,3.63,1.25,.95)
  light(back.right,'yard-window',0,3.66,.92,1.13)
  rain(back.front,4.85,[1.58])
}

// Commons St Edmund Hall E range.jpg shows the break after the classical
// library, then two high four-light groups either side of a single gable.
// The later south wing hides the right end. Keep the break in the roof.
function cottage(){
  const y=5.89,pitch=1.17
  const q=quadRange([[881.5996,202.1935],[880.3727,212.7726],[886.005,213.4257],[887.2319,202.8466]],{
    id:'st-edmund-hall/cottage',period:1914,wall:rubble,eaves:y,
    source:'SEH Full History of the Hall, Commons St Edmund Hall E range.jpg. OS inset SE return.',
    inferred:'Hidden southern bay, back and end lights, chimney height and provision for stores.'})
  const {front:f,rear:r,right:e}=q
  entry(f,'cottage',-4.06)
  chambers(f,.86,1.41,[['ground',.77,4]])
  chambers(f,3.92,1.46,[['left',-3.18,4],['right',.77,4]],true)
  f.moulding({y:2.54,profile:drip,colour:dress})
  q.belt.moulding({y:.38,profile:drip,colour:dress})
  for(const [i,x] of [-3.63,.22,3.59].entries()){
    if(i===1)r.door({id:'service',kind:'boarded',width:1.03,x,height:2.01,sill:gradedSill(r,x,1.03,.137)})
    else light(r,'room-'+i,x,1.61,1.19,1.33)
    light(r,'upper-'+i,x,4.26,1.25,1.17)
  }
  for(const h of [1.75,4.3])light(e,'south-'+h,0,h,1.44,1.21,3)
  rain(f,y,[-5.09,2.91])
  rain(r,y,[-4.97,4.96])
  cover(q,y,pitch,[attic(q,f,-1.1,y,pitch,2.32),attic(q,r,-2.26,y,pitch,1.49),
    stack(q.s,3.72,-2.835,y+pitch*2.835,2)])
}

// The continuous south range on the later OS mosaic includes Dodd's
// 1934 work. SEH's history puts a shrubbery here before it. Its exact
// depth, species and the low service wall to the High are conjectural.
function shrubbery(ground){
  const end=[880.642,210.46]
  wall(852.38,205.83,...end,2.18,rubble)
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
