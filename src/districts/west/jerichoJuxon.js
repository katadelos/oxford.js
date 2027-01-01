import {border,flaggedPath,spearFence} from '../../landscape/townGarden.js'
import {Color} from 'three'
import {standard} from '../../landscape/trees.js'
import {retain} from '../../core/placement.js'
import {facade,facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,pi,sides,slate,iron,pitch,gradedSill} from '../../architecture/range.js'
import {wharfFrame,partyStack,gutter,yardWall,scullery} from './jerichoWharfYards.js'

// OS 25-inch, before Shirley Place. Oxford City Council, Jericho Study
// (2010) pp.53–54 distinguishes the two bay types from the flat-fronted
// range. Keep yellow brick where the later houses are painted. The
// post-war garden fences and new roof lights are omitted throughout.
const buff=material('brick','#bea474'),stock=material('brick','#a48a64')
const red=material('brick','#a9593b'),dress=material('ashlar','#d7c6a5')
const roof=material('slate',slate),paint=['#324d48','#5a3930','#353e48']
const base=-1.16
function house(name,depth,eaves,rise,source,wall=buff){
  return {id:'jericho/juxon/'+name,period:1900,source:'OS 25-inch. Jericho Study (2010) pp.53–54. '+source,
    inferred:'Colour, porch depth, steps, rear elevations, wing heights and garden fittings.',
    wall,base,depth,eaves,storeys:2,roof:{type:'pitched',rise,cover:roof}}
}
function sash(f,id,x,y,w,h,lintel=true){
  f.opening({id,x,y,width:w,height:h,kind:'sash',rows:2,lights:2,sill:dress})
  if(lintel)f.box(x,y+h/2+.099,.007,w+.23,.198,.095,dress)
}

// Rubbed heads across two independent stone lintels. Spring from a
// common course, leaving the slim pier between the recessed porches.
function arch(f,x,y,r,rise,colour=red.tint){
  const draw=mouldings(f,185),body=new Color(colour),shade=body.clone().multiplyScalar(.79)
  const point=(t,d)=>[x-(r+d)*Math.cos(t),y+(rise+d)*Math.sin(t),.037]
  const n=r>.9?25:15
  for(let i=0;i<n;i++){
    const a=pi*(i+.042)/n,b=pi*(i+.958)/n
    draw(i%3===1?shade:body,point(a,0),point(a,.188),point(b,.188),point(b,0))
  }
}
function courses(f,h,w){
  for(const y of [1.56,4.414])f.course({y,height:.085,depth:.044,material:red})
  f.course({y:h-.305,height:.101,depth:.066,material:red})
  f.course({y:h-.208,height:.116,depth:.115,material:stock})
  const q=mouldings(f),c=new Color(buff.tint)
  for(let i=0,n=Math.round(w/.227);i<n;i++){
    const x=(i+.5)*w/n-w/2
    q(c,[x-.051,h-.26,.061],[x+.051,h-.26,.061],[x+.051,h-.15,.061],[x-.051,h-.15,.061])
  }
}
function porch(f,id,x,depth,paint,round=false){
  const sill=gradedSill(f,x,1.15,.197),height=2.28-sill,fanHeight=round?.531:.315
  f.door({id,x,width:1.048,sill,height,fanHeight,paint,z:-depth,trim:'#ded4bb',fanlight:round?'round':'square'})
  if(round)arch(f,x,2.265,.538,.53,dress.tint)
  else f.box(x,2.694,.014,1.316,.198,.135,dress)
  f.box(x,sill-.102,.145-depth/2,1.124,.187,.518+depth,dress)
  f.box(x,sill-.285,.469,1.216,.193,.284,'#a39377')
}
function wing(b,rear,id,x,w,hand,d,h){
  const width=Math.min(2.46,w*.489),win=-x+hand*w*.224
  sash(rear,id+'-up',win,h-1.398,1.067,1.33,false)
  sash(rear,id+'-down',win,1.523,1.055,1.305,false)
  scullery(b,rear,id,-x-hand*(w-width)/2,-hand,width,d,stock)
}

// POX0203149 (1971), POX0222163 and POX0222160 (2001). The doors to
// the end houses face Allam and Cranham Terrace. Their cross roofs run
// back from Juxon. Each has a second, shorter gable over its own door.
const endsSource='Picture Oxon POX0203149, POX0222163, POX0222160, POX0222159.'
function bookend(p,k,w,d){
  const x=k*(p.w-w)/2,h=6.471,rise=2.92,g=face(p,x,0)
  const spec=house(k>0?'24':'13',d,h,rise,endsSource,stock)
  const b=building(g,{...spec,width:w})
  const flank=face(g,k*w/2,-d/2,k*pi/2),depth=.426
  g.box(-k*depth/2,(h+base)/2,-d/2,w-depth,h-base,d-2*facingDepth,stock)
  g.block(0,-d/2,w,d)
  const front=b.elevation('front',gableFace(g,{width:w,base,eaves:h,rise,wall:stock}),{top:h+rise})
  const rear=b.elevation('rear',gableFace(face(g,0,-d,pi),{width:w,base,eaves:h,rise,wall:stock}),{top:h+rise})
  for(const i of sides)sash(front,'pair'+i,i*.513,1.689,.827,1.591)
  arch(front,0,2.692,1.104,.173)
  sash(front,'upper',0,4.724,1.032,1.548)
  sash(front,'attic',0,h+.754,.787,1.213)
  for(const y of [1.56,4.414])front.course({y,height:.085,depth:.044,material:red})
  const stop=w/2*(1-.767/rise)
  front.course({y:h+.724,height:.085,depth:.044,material:red,from:-stop,to:stop})
  flank.cut=facade(flank,d,h,base,stock,depth)
  const side=b.elevation('return',flank,{width:d})
  porch(side,'front-door',0,.259,paint[0])
  for(const i of sides){
    const a=i*d*.307
    for(const j of sides)sash(side,'room'+i+'-'+j,a+j*.513,1.689,.827,1.591)
    arch(side,a,2.692,1.104,.173)
    sash(side,'upper'+i,a,4.724,1.031,1.548)
  }
  sash(side,'landing',0,4.724,.917,1.548)
  courses(side,h,d)
  const width=2.984,plane=face(flank,0,0)
  gableFace(plane,{width,base:h,eaves:h,rise:2.212,wall:stock})
  const light=b.elevation('return-gable',plane,{base:h,top:h+2.212,width})
  sash(light,'attic',0,h+.73,.77,1.164)
  roofPlanes(g,{colour:slate,thickness:.096,wings:[
    {z:-d/2,y:h+.073,width:d+.224,depth:w+.217,rise,yaw:pi/2},
    {z:-d/2,x:k*w/4,y:h+.066,width:w/2+.223,depth:width+.117,rise:2.212}
  ]})
  for(const j of sides)gutter(side,h,j<0?-d/2:width/2,j<0?-width/2:d/2,[j*(d/2-.129)])
  sash(rear,'service-up',k*1.357,4.737,.874,1.331)
  sash(rear,'service-down',k*1.357,1.594,.874,1.29)
  kitchen(b,g,k,w,d)
}

// The service wings in POX0222163 and the May 2026 Cranham return
// have their own gable. Its light straddles the eaves. The shorter
// pitch is set back from the public face of the end house.
const wingLength=4.58
function kitchen(model,g,k,w,d){
  const eaves=3.637,rise=2.236,width=wingLength,depth=2.713
  const flank=face(g,k*(w/2-.546),-d-width/2,k*pi/2)
  const front=model.elevation('kitchen',gableFace(flank,{width,base,eaves,rise,wall:buff}),
    {width,top:eaves+rise,wall:buff})
  const back=model.elevation('kitchen-yard',face(flank,0,-depth,pi),{width,top:eaves,wall:buff,skin:true})
  flank.box(0,(base+eaves)/2,-depth/2,width,eaves-base,depth-2*facingDepth,buff)
  flank.block(0,-depth/2,width,depth)
  pitch(face(flank,0,-depth/2,pi/2),0,eaves,0,depth,width,rise,slate,buff,[1])
  sash(front,'loft',0,3.831,1.129,1.549)
  const door=k*1.264
  front.door({id:'service',x:door,width:.898,height:1.982,kind:'boarded',sill:gradedSill(front,door,1,.125),
    paint:'#4d4239',trim:'#cdbd98'})
  sash(front,'wash',-k*.661,1.519,1.376,1.342)
  sash(back,'work',k*.887,1.563,1.079,1.166)
  back.door({id:'yard',x:-door,width:.84,height:1.982,kind:'boarded',sill:gradedSill(back,-door,1,.118),paint:'#5a4936'})
  gutter(face(flank,-k*width/2,-depth/2,-k*pi/2),eaves,-depth/2,depth/2,[0])
}

function south(p){
  const d=7.83,h=5.942,w=p.w/12,rise=2.486
  for(const k of sides){
    bookend(p,k,w,d)
    const x=k*p.w/2
    yardWall(p.ground,x,0,x,3.49,.763)
    yardWall(p.ground,x,3.49,x-k*w,3.49,.763)
    const a=k*(p.w-w)/2
    garden(p,a,w,d,k<0?11.4:17.77,k<0?11.4:17.77,k,k>0,true)
  }
  const mid=face(p,0,0),width=10*w
  const spec=house('14-23',d,h,rise,endsSource,stock)
  const b=building(mid,{...spec,width})
  const deep=.421
  mid.box(0,(h+base)/2,(facingDepth-d-deep)/2,width,h-base,d-deep-facingDepth,stock)
  mid.block(0,-d/2,width,d)
  mid.cut=facade(mid,width,h,base,stock,deep)
  const front=b.elevation('front',mid),rear=b.elevation('rear',face(mid,0,-d,pi),{skin:true})
  const span=4.949,gable=face(mid,0,0)
  gableFace(gable,{width:span,base:h,eaves:h,rise,wall:stock})
  const dormer=b.elevation('central-gable',gable,{width:span,base:h,top:h+rise})
  roofPlanes(mid,{colour:slate,thickness:.107,wings:[
    {z:-d/2,width,depth:d+.244,y:h+.065,rise},
    {z:-d/4,width:d/2+.244,depth:span+.191,y:h+.065,rise,yaw:pi/2}
  ]})
  for(const k of sides){
    sash(dormer,'attic'+k,k*.464,h+.939,.705,1.037)
    gutter(front,h,k<0?-width/2:span/2,k<0?-span/2:width/2,[k*w,k*3*w])
  }
  gutter(rear,h,-width/2,width/2,[-3*w,-w,w,3*w])
  for(let i=0;i<10;i++){
    const x=w*(i-4.5),id=String(i+14),hand=i%2?-1:1
    const door=x+hand*(w/2-.711),window=x-hand*.822
    porch(front,id+'-door',door,.242,paint[hand+1])
    forecourt(p,x,w,door,hand,3.49,['box','box','roses','box','roses','roses','box','roses','box','box'][i])
    const yard=i=>i<3?11.4:14.96+(i-3)*.4
    garden(p,x,w,d,yard(i),yard(i+1),hand,false)
    sash(front,id+'-room',window,1.618,1.037,1.549)
    sash(front,id+'-upper',window,4.397,1.037,1.423)
    if(i===4||i===5)sash(front,id+'-landing',door,4.397,.916,1.423)
    else{
      front.opening({id:id+'-landing',x:door,y:4.397,kind:'fan',width:.832,height:1.511,lights:2,rows:2,sill:dress})
      arch(front,door,4.737,.432,.432)
    }
    if(hand>0)arch(front,x+w/2,2.794,1.34,.194)
    wing(b,rear,id,x,w,hand,[3.89,3.77,3.99,3.71,3.03,3.05,3.46,3.47,3.44,3.72][i],h)
  }
  courses(front,h,width)
  for(const a of [-5,-3,-1,1,3,5])partyStack(mid,a*w,h+rise,-d/2)
}

function bays(p,name,n,d,h,cantedFrom,firstHand,lengths,frontage,start,end=start){
  const back=i=>start+(end-start)*i/n
  const span=p.w/n,rise=d*.288
  const spec=house(name,d,h,rise,'Picture Oxon POX0221983, POX0221985 (1879), POX0147521, POX0203148, POX0222162.')
  const {model,front,rear}=streetRange({...spec,frontDepth:.697},p)
  const drains=[]
  for(let i=0;i<n;i++){
    const cant=i>=cantedFrom
    const hand=i%2?-firstHand:firstHand,x=span*(i-(n-1)/2),id='plot-'+(i+1)
    const door=x+hand*(span/2-.767),win=x-hand*span*.17
    porch(front,id+'-door',door,.522,paint[hand+1],cant)
    const top=2.699
    front.bay({id:id+'-parlour',x:win,width:cant?2.509:2.32,frontWidth:cant?1.247:2.32,
      projection:cant?.928:.91,lights:cant?1:2,columns:2,returnColumns:1,returnLights:1,
      base:-.54,y:1.695,height:1.577,top,plinth:buff.tint,surround:cant?dress:buff,
      weatherings:[{y:top,rise:.055,out:.096,thickness:.095,colour:dress}],
      roof:{y:top+.095,out:.126,colour:cant?'#676661':slate,thickness:.068,
        ridge:[[-.397,cant?3.057:3.318,0],[.397,cant?3.057:3.318,0]]}})
    front.obstacle(win,.42,cant?2.27:2.32,.851)
    for(const k of sides)sash(front,id+'-up'+k,x+k*1.121,h-1.466,1.049,1.42)
    forecourt(p,x,span,door,hand,frontage,cant?'roses':i===1||i===2||i===5?'box':'shrubs')
    garden(p,x,span,d,back(i),back(i+1),hand,i===n-1)
    if(i===0&&hand>0)partyStack(p,-p.w/2+.368,h+rise,-d/2,false)
    if(hand<0){
      const edge=x-hand*span/2,shared=i+1<n
      partyStack(p,shared?edge:edge+hand*.368,h+rise,-d/2,shared)
      drains.push(shared?edge:edge+hand*.15)
    }
    wing(model,rear,id,x,span,hand,lengths[Math.floor(i/2)],h)
  }
  yardWall(p.ground,p.w/2,0,p.w/2,frontage,.455)
  gutter(front,h,-p.w/2,p.w/2,drains)
  gutter(rear,h,-p.w/2,p.w/2,drains.map(x=>-x))
  courses(front,h,p.w)
}

// The City Engineer's half-plan (POX0221983) shows paths tight against
// the pair boundary, open ground in front of the square bays and a
// narrow stair and wash-house side. POX0221985 (1879) has low railings.
// The precise heads of the bars are unknown (Jericho Study p.53).
function forecourt(p,x,w,door,hand,z,plant){
  const g=p.ground
  const left=x-w/2,right=x+w/2
  const from=hand>0?left:door+.687,to=hand>0?door-.687:right
  flaggedPath(p,door,.412,z+.071,1.084,.097,.096)
  yardWall(g,left,0,left,z,.455)
  yardWall(g,from,z,to,z,.464)
  const railing=retain(g,'court-rail',185)
  const gate=door-hand*.671
  g.box(gate,.366,z,.206,1.21,.22,stock)
  g.box(gate,.999,z,.259,.075,.266,dress)
  const mid=(from+to)/2,len=to-from
  spearFence(g,mid,z,len,.532,.512,iron)
  // One gate folded back inside the path, with a clear line to the step.
  for(const y of [.25,.836])railing.box(gate,y,z-.594,.051,.054,1.049,iron)
  for(let i=0;i<7;i++)railing.box(gate,.542,z-.162-i*.14,.032,.821,.025,iron)
  border(p.scene,g,mid,(z+.95)/2,len-.46,z-1.39,plant,hand)
}
function garden(p,x,w,d,left,right,hand,last,corner=false){
  const g=p.ground
  const l=x-w/2,r=x+w/2,yard=Math.min(left,right)
  yardWall(g,l,corner&&hand<0?-d-wingLength:-d,l,-d-left,1.29)
  if(last)yardWall(g,r,corner?-d-wingLength:-d,r,-d-right,1.29)
  if(corner){
    const edge=hand>0?r:l
    yardWall(g,edge,-d-wingLength,edge-hand*.546,-d-wingLength,1.29)
  }
  yardWall(g,l,-d-left,r,-d-right,1.56)
  g.box(x,-.073,-d-3.42,w,.183,6.84,'#a68c69')
  const path=x-hand*(corner?w/2-.771:w*.252)
  flaggedPath(p,path,-d-7,-d-.031,corner?.837:.975,.043,.079)
  g.box(path,-.045,-d-(yard+6.76)/2,.863,.156,yard-7.24,'#ac916b')
  if(yard>14){
    const length=yard-10,bed=x+hand*.624
    border(p.scene,g,bed,-d-7.43-length/2,w*.517,length,yard>21?'fruit':hand>0?'box':'shrubs',hand)
    if(yard>22&&hand<0)standard(p.scene,...g.survey(bed,-d-yard+1.331),5.32,'hazel',{spread:.76})
    if(yard>28)standard(p.scene,...g.survey(bed,-d-8.76),5.84,'orchard',{spread:.82})
  }
}

// The three narrow gaps inside long runs measure 1.7–2.1 m on the
// 25-inch print. Use a separate datum at each break in the slate.
// Kelly's 1911 p.242 (Leicester 51947) brackets Allam and the ink
// works. The demolished western plots are inferred from POX0104301,
// POX0104298 and the six-house drawing. Their numbering is uncertain.
// Wing lengths per pair, forecourt and back boundary at either end.
export function jerichoJuxon(s,point){
  const row=(a,b,A,B)=>Object.assign(wharfFrame(s,point(a,b),point(A,B)),{scene:s})
  south(row(165.28,-185.46,107.33,-185.12))
  bays(row(64.1,-201.1,95.9,-201.1),'north-wharf',6,8.27,5.91,6,1,[4.69,4.51,4.68],2.08,15.1)
  bays(row(101,-201.9,131.26,-202),'works-to-40',6,8.4,5.91,1,1,[5.03,5.48,5.26],2.89,22.13)
  bays(row(133.1,-202,162,-202.1),'41-46',6,8.4,5.91,6,1,[4.88,5.12,4.55],2.91,32.4,30.76)
  bays(row(164.4,-202.1,194.56,-202.29),'47-52',6,8.72,5.75,6,1,[4.96,5.32,4.89],2.92,30.49,27.15)
  bays(row(196.36,-202.3,226.38,-202.5),'53-58',6,8.72,5.75,6,1,[4.67,4.64,4.54],2.92,26.82,22.87)
  bays(row(230.3,-203.21,270,-203.23),'59-66',8,8.72,5.85,8,-1,[4.81,4.77,4.77,4.81],3.33,21.91,19.52)
  bays(row(96.5,-185.29,66.6,-185.29),'south-wharf',6,7.8,5.72,6,-1,[6.28,5.56,5.8],3.35,21.1,15.13)
  bays(row(238,-185.27,206.94,-185.2),'1-6',6,8.04,5.83,6,1,[4.91,5.14,4.83],3.49,24)
  bays(row(205.19,-185.2,174.47,-185.14),'7-12',6,8.04,5.83,6,1,[5.61,4.9,5.65],3.49,24)
}
