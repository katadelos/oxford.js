import {site} from '../../core/site.js'
import {Color} from 'three'
import {roundel} from '../../architecture/gothic/tracery.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {hedge,timber} from './minsterMeadows.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {current} from '../../landscape/v2/season.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {minsterLovellRoads} from '../../survey/minsterLovell.js'
import {arch,gradedSill,face,pitch,iron,oak,pi,sides,slate} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {boundary} from './ducklington.js'

// Charterville, c.1905. NLS OS 25 inch SP 310 095–317 110. Follow
// the later holdings and yard plans where they differ from the 1851
// plan in Annmarie Adams, Charterville and the Landscape of Social
// Reform (1991), fig. 2. The Brize Norton road, Upper Crescent and
// Bushey Ground are in the Minster Lovell road survey.
const ashlar='#c7b69b',rubble='#b7a88a',cream='#e1d7c0',sill='#d6c4a4'
const plank='#785b42',tar='#4e4034',clay='#985f48'
const render=['#d6c9ae','#cfbfa2','#e1d6bd','#d8cfb6','#cdbfa7']
const roofs=['#636364','#5b6062','#686560','#5e5d58']
const gates=['#4e5943','#5c4a35','#3e5549','#774836','#625641']

// Adams (1991) figs 2–4. Northern Star, 13 Feb 1847, puts the front
// door straight into the projecting kitchen. One narrow light either
// side, one broad light to each outer room. Fig. 4 shows the low
// centre stack just clearing the ridge. Omit the later glazed porches
// and moved doors at Nos 17 Upper Crescent and 44 Brize Norton Road.
const chalk=material('paint',cream),stone=material('ashlar',sill)
const farmStone=material('rubble',rubble)
const edge=new Color(ashlar),reveal=new Color('#8b8068'),shadow=new Color('#312e29')

function vent(p,double){
  const y=3.69,half=double?.293:.167
  const surround=[[-.154,y-half],[-.154,y+half],[.154,y+half],[.154,y-half]]
  p.aperture({x:0,width:.308,base:y-half,top:y+half,part:'ventilator'})
  const trace=stoneTrace(mouldings(p))
  // POX0130580 (August 1957) shows the two holes one above the other.
  const holes=(double?[-.135,.135]:[0]).map(offset=>roundel(0,y+offset,.108,4))
  trace.plane(edge,.014,surround,holes)
  trace.bevel(edge,surround,.014,surround,-.16)
  for(const hole of holes)trace.bevel(reveal,hole,.014,hole,-.16)
  trace.plane(shadow,-.165,surround)
}

// Grid references distinguish the listed fittings even where numbering
// has changed. Open porches and the verandah are undated. Earlier fabric
// at renewed doors and lights follows the four-opening type at No 44.
const listed={
  'turnpike-2':{id:1300775,stone:true,shafts:'rear',plain:true},
  'turnpike-4':{id:1053466,stone:true,sash:true,porch:'brick',glass:true},
  'turnpike-7':{id:1200407,porch:'trellis',sash:true,glass:true,plain:true},
  'turnpike-9':{id:1200461,porch:'verandah',glass:true,plain:true},
  'turnpike-11':{id:1053469,stone:true,porch:'open',glass:true,plain:true},
  'crescent-5':{id:1200588},
  'crescent-6':{id:1053437,sash:true,plain:true,shafts:'ends'},
  'witney-2':{id:1367733},
  'brize-west-1':{id:1053464},
  'brize-west-10':{id:1053465,pair:true},
  'brize-east-12':{id:1053462,glass:true},
  'brize-east-14':{id:1200233,glass:true},
  'brize-east-15':{id:1053463,pair:true,porch:'open',glass:true},
  'brize-east-18':{id:1200249,porch:'open',glass:true,brick:true},
  'bushey-7':{id:1367734},
  'bushey-10':{id:1200436,shafts:'ends',glass:true,plain:true},
  'brooks-holding':{id:1053467,pair:true,shafts:'right'}
}

function cottagePorch(p,type,roof){
  if(type==='verandah'){
    // Full width over a projecting central kitchen, separate half
    // rafters at the offsets. Keep the path open between the braces.
    for(const x of [-5.809,-2.344,-.971,.971,2.344,5.809]){
      p.box(x,.921,1.023,.116,2.661,.116,chalk)
      p.box(x,.091,1.023,.207,.51,.207,stone)
      p.obstacle(x,1.023,.175,.175)
      for(const k of sides)if(Math.abs(x+k*.449)<6.087)
        p.beam(x,1.832,1.023,x+k*.449,2.276,1.023,.064,chalk)
    }
    p.box(0,2.28,1.023,12.116,.166,.139,chalk)
    p.box(0,2.523,.117,12.243,.104,2.203,roof,0,0,.154)
    p.box(0,2.328,1.18,12.29,.152,.102,chalk)
    for(let j=-8;j<=8;j++)p.beam(j*.723,2.609,-.832,j*.723,2.311,1.212,.074,chalk)
    return
  }
  const lattice=type==='trellis',pier=type==='brick'?material('brick','#9b684f'):chalk
  const w=type==='brick'?.219:.121
  for(const k of sides){
    p.box(k*.763,1.069,.966,w,2.397,w,pier)
    p.obstacle(k*.763,.966,w,w)
    if(!lattice)continue
    p.box(k*.763,1.069,.093,w,2.397,w,chalk)
    for(let j=0;j<4;j++){
      const y=.337+j*.439
      p.beam(k*.763,y,.115,k*.763,y+.439,.943,.039,chalk)
      p.beam(k*.763,y+.439,.115,k*.763,y,.943,.039,chalk)
    }
    p.obstacle(k*.763,.525,.071,.902)
  }
  p.box(0,2.27,.523,1.749,.14,1.109,pier)
  pitch(face(p,0,.571,pi/2),0,2.341,0,1.158,1.755,.47,roof,pier,[-1])
}

function flue(f,x,z,y,wall){
  f.box(x,y-.73,z,.55,2.02,.59,wall)
  f.box(x,y+.214,z,.661,.13,.693,ashlar)
  f.box(x,y+.34,z,.706,.093,.741,wall)
  f.cyl(x,y+.572,z,.136,.167,.394,clay,9)
  f.cyl(x,y+.774,z,.158,.149,.084,clay,9)
  f.flue(x,y+.816,z)
}

// The perpendicular gable meets the two hipped roof planes at the
// common ridge. Cut the slate at all three flues. The OS front lines
// measure the wall behind the projecting kitchen, not its threshold.
export function chartist(a,b,angle,type,index,plot){
  const f=site(0,0,a,b,angle),w=12.22,d=5.64,h=2.85,base=-1.27
  const details=listed[plot]||{}
  const kind=details.sash?'sash':'casement'
  const wall=details.stone?farmStone:material('render',render[index%render.length]),roof=roofs[index%roofs.length]
  const source=details.id?'NHLE '+details.id:'NHLE 1053464 type'
  const model=building(f,{id:'minster-lovell/charterville/'+plot,width:w,depth:d,eaves:h,base,
    wall,period:1905,source:'OS 25 inch, Adams figs 2–4, '+source,
    inferred:'Earlier glazing, lean-to openings, uses and heights of surviving yard ranges',
    outline:[[-6.11,0],[-2.175,0],[-2.175,.91],[2.175,.91],[2.175,0],[6.11,0],
      [6.11,-d],[-6.11,-d]].map(p=>f.point(...p))})
  f.box(0,(base+h)/2,-d/2,w,h-base,d-.32,wall)
  f.block(0,-d/2,w,d)
  const front=model.elevation('front',f,{skin:true})
  const projected=face(f,0,.91)
  gableFace(projected,{width:4.35,base,eaves:h,rise:1.51,wall})
  const p=model.elevation('kitchen',projected,{width:4.35,top:4.36})
  p.box(0,(base+h)/2,-.535,4.35,h-base,.75,wall)
  p.block(0,-.455,4.35,.91)
  const level=gradedSill(p,0,1.5,.119)
  p.door({id:'entrance',kind:details.glass?'glazed':'panelled',width:.974,sill:level,height:2.205-level,paint:gates[index%gates.length],trim:cream})
  p.box(0,level-.152,.257,1.47,.274,.632,stone)
  if(details.porch)cottagePorch(p,details.porch,roof)
  if(!details.plain)vent(p,details.pair)
  // Brooks retains only the right end flue. The date of loss of
  // other stacks is uncertain. Keep the full set at Windrush.
  const shafts=[]
  if(!details.shafts||details.shafts==='ends')shafts.push([-5.7,-2.82,4.18])
  if(details.shafts!=='rear')shafts.push([5.7,-2.82,4.18])
  if(!details.shafts||details.shafts==='rear')shafts.push([0,-4.41,4.096])
  const masonry=details.brick?material('brick','#995b45'):details.id===1053464||details.id===1200407?farmStone:wall
  for(const [x,z,y] of shafts)flue(f,x,z,y,masonry)
  roofPlanes(f,{wings:[{width:w+.32,depth:d+.32,z:-d/2,y:h,rise:1.57,hip:d/2+.16},
    {width:d/2+1.043,depth:4.55,z:(1.043-d/2)/2,y:h,rise:1.57,yaw:pi/2}],
    openings:shafts.map(([x,z])=>({plan:roofFootprint({x,z,width:.55,depth:.59}),apron:.08,upstand:.089})),
    thickness:.076,colour:roof,flashing:'#777674'})
  for(const k of sides){
    const side=k<0?'left':'right'
    if(!details.sash)front.box(k*4.243,2.274,.009,1.282,.127,.126,dress)
    p.box(k*1.369,2.274,.009,.686,.127,.126,dress)
    front.opening({id:k<0?'sitting-room':'bedroom',kind,x:k*4.243,y:1.55,
      width:1.096,height:1.283,lights:2,rows:kind==='sash'?2:3,trim:chalk,sill:stone})
    p.opening({id:side,kind,x:k*1.369,y:1.55,width:.529,height:1.283,lights:1,rows:kind==='sash'?2:3,trim:chalk,sill:stone})
    if(![1300775,1053466,1053437].includes(details.id)&&plot!=='crescent-7')for(let j=0;j<7;j++){
      const q=j%2?.224:.361
      p.box(k*(2.187-q/2),.21+.405*j,.009,q,.38,.035,stone)
      p.box(k*2.179,.21+.405*j,-.251+q*.25,.036,.38,.502-q*.5,stone)
      front.box(k*(w/2+.012-q/2),.21+.405*j,.007,q,.38,.035,stone)
    }
    p.beam(k*2.246,2.83,.073,0,4.381,.073,.095,cream)
    f.box(k*4.18,2.741,.055,4.06,.162,.183,cream)
    f.box(k*4.18,2.81,.17,4.13,.087,.12,iron)
    if(details.porch!=='verandah')f.cyl(k*5.78,1.25,.117,.047,.047,3.08,iron,7)
    f.box(k*6.136,2.74,-d/2,.147,.177,d+.167,cream)
  }
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  if(type)yard(f,model,type,index)
  else{
    rear.door({id:'service',sill:gradedSill(rear,0,.94),width:.91,height:2.05,kind:'boarded',paint:plank})
    for(const k of sides){
      // SP3109 plot 26 has only the north stub against the rear wall.
      // A narrow open strip separates it from the detached square shed.
      if(plot==='brize-west-13'&&k<0){
        const wing=face(rear,-4.798,3.071)
        const end=model.elevation('wash-house',wing,{width:2.602,top:2.14,skin:true,wall:farmStone})
        end.box(0,.435,-1.615,2.602,3.41,2.91,farmStone)
        end.block(0,-1.536,2.602,3.071)
        end.door({id:'yard',sill:gradedSill(end,0,.911),width:.911,height:1.84,kind:'boarded',paint:plank})
        pitch(end,0,2.14,-1.536,2.602,3.071,.681,slate,farmStone)
      }else rear.opening({id:k<0?'left':'right',x:k*4.11,y:1.47,
        width:.83,height:1.04,lights:2,rows:2,kind:'casement',trim:chalk})
    }
  }
  return f
}

// The 1847 plan sets a cart bay between pony stall and wash house,
// with cow house and dairy outboard. Returns abut the outer doors
// on many of the later OS plans. Set their doors in the returns.
// For short courts keep the troughs and the rear opening clear.
function yard(f,model,type,index){
  const roof=index%4===1?'#885b46':'#746d5d',n=Math.abs(type)
  const back=face(f,0,-8.47,pi),base=-1.28,w=12.18
  const b=model.elevation('service',back,{width:w,base,top:2.27,wall:farmStone,skin:true})
  b.box(0,.495,-1.495,w,3.55,2.67,farmStone)
  b.block(0,-1.415,w,2.83)
  // Close both triangular cheeks under the common pent roof.
  b.box(0,2.54,-1.35,w+.17,.132,3.05,roof,0,0,.223)
  const draw=mouldings(b,1600)
  for(const k of sides){
    const x=k*w/2
    draw(edge,[x,2.26,0],[x,2.26,-2.83],[x,2.843,-2.83])
  }
  function door(p,id,x,w,head,pair=false){
    const sill=gradedSill(p,x,w)
    p.door({id,x,width:w,height:head-sill,sill,kind:'boarded',paired:pair,paint:tar,trim:plank})
    p.box(x,head+.092,.034,w+.248,.154,.161,oak)
  }
  door(b,'cart',.27,1.875,2.045,true)
  door(b,'wash',-2.177,.942,1.97)
  door(b,'stall',2.094,1.022,1.97)
  b.opening({id:'wash-light',kind:'fixed',x:-3.105,y:1.466,width:.561,height:.684,lights:2,rows:2,trim:chalk})
  const enclosed=k=>n>2||n===2&&k===Math.sign(type)
  const rear=n===4?17.75:n===3?15.64:14.55
  parcel([f.point(-5.84,-8.51),f.point(5.84,-8.51),
    f.point(5.84,-rear),f.point(-5.84,-rear)],{...gravel,colour:'#a49171'})
  for(const k of sides){
    if(!enclosed(k)){
      door(b,k<0?'byre':'dairy',-k*4.034,1.047,1.94)
      b.opening({id:k<0?'vent':'dairy-light',kind:'fixed',x:-k*5.284,y:1.526,
        width:.861,height:k<0?.386:.775,lights:2,rows:2,trim:chalk})
      continue
    }
    const length=k===Math.sign(type)?rear-8.47:n===4?7.76:4.64
    const p=face(f,k*3.59,-8.47-length/2,-k*pi/2)
    const s=model.elevation(k<0?'sties':'stores',p,{width:length,base,top:2.03,wall:farmStone,skin:true})
    s.box(0,.375,-1.33,length,3.31,2.34,farmStone)
    s.block(0,-1.25,length,2.5)
    pitch(s,0,2.03,-1.25,length,2.5,.77,roof,farmStone)
    door(s,k<0?'byre':'dairy',k*(length/2-1.07),1.047,1.855)
    door(s,k<0?'sty':'fuel',-k*(length/2-1.165),1.063,k<0?1.34:1.839)
    if(length>5.5)s.opening({id:'high-light',kind:'fixed',x:0,y:1.507,
      width:.657,height:.467,lights:3,rows:1,trim:material('wood',oak)})
    if(k<0&&length>5.5){
      // Low plank hurdles in front of the sty, facing across the yard.
      const x=-k*(length/2-1.25)
      for(const j of sides){
        s.box(x+j*1.089,.28,.87,.074,1.075,1.74,plank)
        s.obstacle(x+j*1.089,.87,.084,1.74)
      }
      for(const y of [.14,.42,.69])s.box(x,y,1.73,2.21,.213,.069,plank)
      for(const u of [-1,0,1])s.box(x+u,.254,1.769,.093,1.325,.099,oak)
      s.obstacle(x,1.73,2.21,.121)
    }
    if(n===4){
      const wall=face(f,0,-rear-.19,pi)
      const short=length<rear-8.47
      wall.box(k*(short?3.67:2.41),.31,0,short?4.87:2.36,1.94,.37,farmStone)
      wall.box(k*(short?3.67:2.41),1.317,0,short?4.9:2.39,.115,.418,ashlar)
      wall.obstacle(k*(short?3.67:2.41),0,short?4.87:2.36,.37)
    }
  }
}

// NHLE 1053438, Nos 19 and 21 Upper Crescent. By 1905 no longer the
// meeting room. POX0130581 (1957), POX0011621 and POX0011622 (1991):
// three short stone porches with pitched caps, the east gable slit,
// tall paired flues behind the cornice and a ridge above the octagon.
// Match the surviving cross-windows of the wings in the altered centre.
const schoolWall=material('ashlar','#b7ac95'),dress=material('ashlar','#d0bea1')
const schoolSlate='#626565'
function schoolPorch(f,centre){
  const w=centre?2.61:2.26,d=centre?1.76:1.57,gate=face(f,0,d)
  const sill=gradedSill(f,0,1.26,.135),r=centre?.743:.666,spring=sill+1.964
  f.door({id:'entrance',width:1.207,height:2.304,sill,kind:'boarded',paint:oak,trim:plank})
  const top=spring+.564
  gate.box(0,sill-.21,-.49,w+.14,.39,2*d-.31,dress)
  for(const k of sides){
    const x=k*(w/2+r)/2
    gate.box(x,(spring-1)/2,-d/2,w/2-r,spring+1,d,schoolWall)
    gate.obstacle(x,-d/2,w/2-r,d)
    for(let j=0;j<6;j++){
      const h=(spring-sill)/6
      gate.box(x,sill+h*(.5+j),.007,w/2-r+.039,h-.018,.124,centre?dress:schoolWall)
    }
    gate.box(x,spring-.04,0,w/2-r+.122,.106,.247,dress)
    gate.beam(k*(w/2+.074),top+.03,.022,0,top+.897,.022,.125,stone)
  }
  const draw=mouldings(gate,640)
  // A shallow elliptical intrados. Each stone runs through to the
  // flat soffit at the back. Keep the joint at the edge of the key.
  const at=(j,lift=0)=>[r*Math.cos(j*pi/13),spring+.286*Math.sin(j*pi/13)+lift]
  for(let j=0;j<13;j++){
    const [x,y]=at(j),[X,Y]=at(j+1),z=j===6?.079:.021
    draw(edge,[x,y,z],[X,Y,z],[X,top,z],[x,top,z])
    draw(reveal,[x,y,z],[X,Y,z],[X,Y,-d],[x,y,-d])
    for(const [a,b] of [[x,y],[X,Y]])draw(reveal,[a,b,z],[a,top,z],[a,top,-d],[a,b,-d])
  }
  for(const k of sides)gate.box(k*(w/2+r)/2,(top+spring)/2,-d/2,w/2-r,top-spring,d,schoolWall)
  pitch(face(gate,0,-d/2,pi/2),0,top,0,d,w,.826,schoolSlate,schoolWall)
}

// Octagonal attic opening with two glazed leaves, set in the cut gable.
function atticLight(f){
  const y=7.097,r=.596
  const loop=radius=>Array.from({length:8},(_,i)=>[radius*Math.cos((i+.5)*pi/4),
    y+radius*Math.sin((i+.5)*pi/4)])
  const outer=loop(r),pane=loop(.48),h=r*Math.cos(pi/8)
  const surround=[[-h,y-h],[-h,y+h],[h,y+h],[h,y-h]]
  f.opening({id:'octagon',kind:'casement',width:2*h,x:0,y,height:2*h,lights:2,rows:1},()=>{
    const trace=stoneTrace(mouldings(f,640))
    trace.plane(edge,.016,surround,[pane])
    trace.bevel(edge,outer,.062,outer,.016)
    trace.plane(new Color(sill),.062,outer,[pane])
    trace.bevel(reveal,pane,.062,pane,-.105)
    stoneTrace(glassFaces(f,640)).plane(new Color('#414b55'),-.11,pane)
    f.box(0,y,-.061,.068,.879,.058,cream)
    f.box(0,y-h-.069,.061,1.043,.112,.176,dress)
  })
}

function school(s){
  const f=site(0,0,-19806.4,-4388.1,3.032),w=9.6,h=7.497,d=7.44
  const model=building(f,{id:'minster-lovell/charterville/school',width:w,depth:d,eaves:h,
    wall:schoolWall,base:-1.47,period:1905,source:'NHLE 1053438, POX0130581, POX0011621–2',
    inferred:'Central windows, chimney backs, yard doors',
    outline:[[-4.8,0],[4.8,0],[4.8,-.76],[15.8,-.76],[15.8,-6.73],[4.8,-6.73],
      [4.8,-d],[-4.8,-d],[-4.8,-6.73],[-15.8,-6.73],[-15.8,-.76],[-4.8,-.76]].map(p=>f.point(...p))})
  function window(p,id,x,y,wing=false){
    const width=wing?1.421:1.234
    p.opening({id,x,y,width,height:1.763,kind:'casement',lights:2,rows:3,sill:stone,trim:chalk})
    p.box(x,y+1.003,.015,width+.29,.214,.184,dress)
    p.box(x,y+.998,.033,.204,.28,.213,stone)
    p.box(x,y+.284,.001,width,.081,.096,cream)
  }
  function quoins(p,w,h){
    for(const k of sides)for(let j=0;j<h/.411-1;j++){
      const width=j%2?.26:.422
      p.box(k*(w-width)/2,.228+j*.411,.024,width,.392,.115,dress)
      p.box(k*w/2,.228+j*.411,-.153,.046,.392,.33,dress)
    }
  }
  const central=face(f,0,0)
  gableFace(central,{width:w,base:-1.47,eaves:h,rise:3.49,wall:schoolWall})
  const front=model.elevation('front',central,{top:h+3.49})
  const rear=model.elevation('yard',face(f,0,-d,pi),{skin:true})
  f.box(0,(h-1.47)/2,-d/2,w,h+1.47,d-.32,schoolWall)
  f.block(0,-d/2,w,d)
  f.box(0,3.29,-d/2,w+.123,.143,d+.152,dress)
  f.box(0,6.196,-d/2,w+.123,.162,d+.152,dress)
  roofPlanes(f,{wings:[{width:d+.09,depth:w+.128,y:h,z:-d/2,rise:3.533,yaw:pi/2},
    {width:w+.116,depth:4.49,y:h,z:-5.49,rise:1.597,hip:1.96}],colour:schoolSlate,thickness:.107})
  f.gable(0,h,-d+.085,.17,3.49,w,schoolWall,pi/2)
  window(front,'upper-centre',0,4.919)
  schoolPorch(front,true)
  atticLight(front)
  quoins(front,w,h)
  rear.door({id:'back',width:1.064,height:2.12,sill:gradedSill(rear,0,1.26),kind:'boarded'})
  for(const k of sides){
    const id=k<0?'east':'west'
    f.beam(0,11.078,.052,k*4.837,h+.022,.052,.147,dress)
    for(const [y,floor] of [[1.67,'lower'],[4.919,'upper']]){
      window(front,id+'-'+floor,k*3.179,y)
      window(rear,id+'-'+floor,k*2.763,y)
    }
    const wing=face(f,k*10.3,-.76)
    wing.w=11
    const {front:street,rear:yard,ends}=streetRange({id:'minster-lovell/charterville/school-'+id,
      period:1905,source:'NHLE 1053438, POX0130581, POX0011622',inferred:'Rear lights and entrance',
      depth:5.97,eaves:4.11,wall:schoolWall,gableEnds:[k],roof:{rise:1.97,cover:schoolSlate}},wing)
    quoins(street,11,4.11)
    schoolPorch(street,false)
    yard.door({id:'back',width:.972,height:2.053,sill:gradedSill(yard,0,1.083),kind:'boarded'})
    for(const j of sides){
      window(street,'room-'+j,j*3.39,1.81,true)
      window(yard,'room-'+j,j*3.39,1.634,true)
      wing.beam(k*5.515,6.169,-2.985,k*5.515,4.112,-2.985+j*3.091,.174,dress)
    }
    ends[k].opening({id:'slit',kind:'fixed',x:0,y:4.828,width:.22,height:.688,rows:1,lights:1,trim:dress})
    // The band returns round the foot of each gable, below its slit.
    wing.box(0,4.117,.012,11,.314,.31,schoolWall)
    wing.box(0,4.295,.012,11.08,.116,.386,dress)
    const x=k*3.93,z=-4.586
    f.box(x,9.031,z,.674,4.415,1.067,schoolWall)
    f.box(x,11.226,z,.837,.174,1.209,dress)
    for(const j of sides){
      f.box(x,11.605,z+j*.265,.421,.633,.429,'#7e5b47')
      f.box(x,11.893,z+j*.265,.482,.129,.482,'#8d6c54')
      f.flue(x,11.956,z+j*.265)
    }
    path([wing.survey(0,1.59),wing.survey(0,9.38)],1.274)
  }
  parcel([f.point(-16.7,1.16),f.point(16.7,1.16),f.point(16.7,8.41),f.point(-16.7,8.41)],lawn)
  path([f.point(0,1.52),f.point(0,9.89)],1.984)
  // POX0130581: hedges rather than a single continuous wall across the
  // three porch axes. Use a low return on the east, per POX0011622.
  for(const [x,X] of [[-15.78,-11.57],[-9.18,-2.031],[1.79,9.18],[11.57,15.78]])
    hedge(s,[f.point(x,5.87),f.point(X,5.87)],.91)
  boundary([f.point(-15.944,5.87),f.point(-15.944,-.32),f.point(-15.944,-.71)],1.063)
  shed('school-coal',[-19790.5,-4385.1],[-19783.4,-4386],3.57,2.44)
  shed('school-yard',[-19797.4,-4372.65],[-19789.3,-4373.3],5.81,2.64)
}

// Primitive Methodist chapel on Brize Norton Road, BM 388.7. OS SP312
// 101, Methodist 1940 inventory (Minster East End), Geograph 308095
// dates it to 1893. Stone hall only. The narrow ridge survives at
// about 6 m. The round heads and division of the glazing are inferred.
function chapel(){
  const g=site(0,0,-19782.2,-3606.4,2.226),w=5.36,d=10.09,h=4.19
  const f=face(g,w/2,-d/2,pi/2)
  f.w=d
  const {front,rear,ends}=streetRange({id:'minster-lovell/charterville/primitive',period:1905,
    source:'OS 25 inch BM 388.7, Methodist Inventory 1940, Geograph 308095',
    inferred:'Arched joinery, south return and gate',wall:farmStone,depth:w,eaves:h,
    roof:{cover:slate,rise:2.016},gableEnds:sides},f)
  const entry=ends[-1]
  const sill=gradedSill(entry,0,1.627,.116)
  historicDoor(entry,{id:'door',width:1.384,height:2.795,sill,paint:'#554336',paired:true,
    head:'round',trim:ashlar,hardware:'strap',rise:.692})
  entry.box(0,sill-.169,.29,1.921,.32,.764,dress)
  for(const k of sides){
    entry.beam(0,6.262,.049,k*2.8,4.184,.049,.153,dress)
    entry.box(k*2.528,1.57,.029,.313,5.261,.161,dress)
    entry.opening({id:'side-'+k,kind:'fan',x:k*1.681,y:2.187,width:.624,height:1.762,
      lights:2,rows:3,trim:chalk})
  }
  entry.aperture({x:0,width:.87,base:4.027,top:4.897,part:'vent'})
  const trace=stoneTrace(mouldings(entry,380)),outer=roundel(0,4.462,.414),inner=roundel(0,4.462,.319)
  trace.plane(edge,.006,[[-.435,4.027],[-.435,4.897],[.435,4.897],[.435,4.027]],[inner])
  trace.bevel(edge,outer,.076,outer,.006)
  trace.plane(edge,.076,outer,[inner])
  trace.bevel(reveal,inner,.076,inner,-.138)
  trace.plane(shadow,-.144,inner)
  for(let j=-2;j<=2;j++)entry.box(0,4.462+.101*j,-.054,.607-.073*Math.abs(j),.048,.07,plank,0,0,.4)
  for(const p of [front,rear])for(const x of [-3.042,0,3.042]){
    p.opening({id:'light-'+x,x,y:2.28,width:1.115,height:2.402,lights:3,rows:4,
      kind:'fan',trim:chalk,sill:stone})
    arch(p,x,2.924,.629,.628,.103,.119,ashlar)
  }
  path([entry.survey(0,.27),entry.survey(0,9.92)],1.773)
}

// Each frontage is taken separately, including abandoned and rebuilt
// returns of the original court. The last pair, where given, locates
// an OS well or pump. Street numbers have changed as plots were split.
const crescent=[
  [-20007.5,-4385.5,3.169,3],[-19955.8,-4381.2,3.14,4],
  [-19901.9,-4380.3,3.127,3],[-19851.3,-4384.2,3.094,4],
  [-19764.1,-4397.8,2.937,4],[-19712.9,-4414.4,2.894,-2],
  [-19662.9,-4433.3,2.817,-2],[-19607.7,-4459.4,2.41,2]
]
const witneyRoad=[
  [-19481.4,-4472.7,-2.965,4],[-19424.1,-4458.6,-2.945,2],
  [-19380.7,-4448.6,-2.919,3]
]
const east=[
  [-19538.2,-4337.6,2.058,1],[-19559.8,-4297.3,2.016,1],
  [-19577.3,-4263.7,2.03,2],[-19593.4,-4225.5,2.013,2],
  [-19615.1,-4184.5,1.979,3],[-19642.6,-4126.1,1.936,2],
  [-19652.2,-4088.3,1.939,3,-19659,-4078],
  [-19676.2,-4043.7,1.938,4,-19681,-4040],
  [-19698.4,-3997.5,1.937,3,-19696,-3990],
  [-19706.6,-3953.7,1.648,3,-19711.1,-3944.6],
  [-19707.1,-3901.4,1.551,4,-19698,-3893],
  [-19705.6,-3837.1,1.57,3,-19697.4,-3828.8],
  [-19711.9,-3780.9,1.684,3,-19708.2,-3768.6],
  [-19719,-3727.4,1.664,3,-19710.3,-3717.3],
  [-19722.2,-3678.3,1.638,4,-19729,-3701],
  [-19733.6,-3634,1.809,4,-19724,-3625.1],
  [-19759.6,-3570.3,1.963,4],[-19784.5,-3508.6,1.702,2],
  [-19799.9,-3439.3,1.774,2],[-19819.3,-3375.3,1.896,2],
  [-19844.6,-3315.6,1.923,3],[-19873.2,-3257,1.941,3],
  [-19896.1,-3208.2,1.966,3],[-19918.5,-3164.9,1.993,2],
  [-19942.9,-3115.5,2.042,4],[-19966.9,-3075,2.273,3]
]
const west=[
  [-19685.1,-4215.3,-1.139,-3],[-19709.7,-4167.4,-1.131,4],
  [-19734.4,-4117.8,-1.184,-2],[-19755.4,-4061.1,-1.156,2,-19751.9,-4070.7],
  [-19783.8,-4010.7,-1.191,3],[-19794.8,-3951.6,-1.592,3],
  [-19790.7,-3893.9,-1.61,4],[-19788.6,-3839.2,-1.584,2],
  [-19793.4,-3780,-1.46,4],[-19799.6,-3724.8,-1.508,2],
  [-19829.2,-3620.6,-1.254,3],[-19848.8,-3565.8,-1.413,3],
  [-19862.9,-3516.9,-1.429,0],[-19876.2,-3462.4,-1.326,2],
  [-19890.7,-3409.6,-1.332,3],[-19912.3,-3355.9,-1.238,2],
  [-19939.8,-3297.4,-1.247,2],[-19964,-3227.9,-1.253,1],
  [-20006.9,-3136,-1.109,-2]
]
const bushey=[
  [-19610.6,-3238.8,2.869,3,-19607,-3211],[-19563.8,-3257.5,2.853,1,-19574,-3244.7],
  [-19527.2,-3335.7,-.319,-2,-19520,-3357],[-19500.3,-3276.3,2.843,-2,-19507,-3261],
  [-19461.1,-3288.7,2.856,-2],[-19452.6,-3359.1,-.265,4],
  [-19425.8,-3299.5,2.864,3,-19441,-3291],[-19384.8,-3312.9,2.862,0,-19376,-3311],
  [-19373.8,-3386.1,-.328,3,-19364,-3394],[-19343.2,-3328.6,2.854,2,-19353,-3318],
  // At the end of the spur the path turns across the cottage gable.
  [-19319.1,-3405.8,.621,-2,-19309.4,-3407.6,-.298]
]

function pump(a,b){
  const f=site(0,0,a,b)
  f.cyl(0,.04,0,.751,.789,.25,ashlar,12)
  f.cyl(0,.686,0,.11,.159,1.186,'#435144',9)
  f.cyl(0,1.31,0,.167,.173,.14,iron,9)
  f.beam(0,.86,0,.39,.842,0,.096,iron)
  f.beam(.39,.842,0,.39,.707,0,.102,iron)
  f.beam(.02,1.29,0,-.49,.96,0,.04,iron)
  f.beam(-.49,.96,0,-.54,.63,0,.055,plank)
  f.obstacle(0,0,.36,.36)
}

// Intersect the approach from the front door with the lane, using
// its true bearing at the gate, not that of the cottage. Set back
// from the carriageway where the path symbols disappear into the verge.
function entrance([points,width],a,b,angle){
  const dx=-Math.sin(angle),dz=Math.cos(angle)
  let gate
  for(let j=1;j<points.length;j++){
    const [u,v]=points[j-1],[U,V]=points[j],x=U-u,z=V-v
    const den=x*dz-z*dx
    if(Math.abs(den)<.01)continue
    const t=((u-a)*dz-(v-b)*dx)/-den
    if(t<0||t>1)continue
    const A=u+x*t,B=v+z*t,d=(A-a)*dx+(B-b)*dz
    if(d<=0||d>84||gate&&d>gate.d)continue
    const turn=Math.atan2(z,x)+(den>0?pi:0)
    const setback=width/2+(width<4?1.42:2.48)
    gate={A,B,d,turn,x:A-Math.sin(turn)*setback,z:B+Math.cos(turn)*setback}
  }
  return gate
}

function gate(s,g,index,trees){
  const f=site(0,0,g.x,g.z,g.turn),colour=index%3===0?gates[index%5]:plank
  for(const k of sides){
    f.box(k*1.159,.372,0,.188,1.719,.193,oak)
    f.box(k*1.159,1.243,0,.22,.098,.217,colour)
    f.obstacle(k*1.159,0,.197,.203)
    for(const y of [.34,.93])f.box(k*1.159,y,0,.201,.096,.207,iron)
    // Short rails flank the opening. Grade each length separately
    // on the rise from the chapel towards the foot of the allotments.
    const run=g.d<13?2:4
    for(let j=0;j<run;j++){
      const p=site(0,0,...f.point(k*(2.19+2.06*j),0),g.turn)
      p.box(k*1.03,.303,0,.092,1.486,.096,tar)
      for(const y of [.45,.855])p.box(0,y,0,2.079,.082,.057,plank)
      p.obstacle(0,0,2.06,.068)
      // A cropped thorn hedge grows behind portions of the post and
      // rail, leaving the gate leaf and the line of sight open.
      if(run>2&&(index+k+j*3)%5!==0){
        const h=.756+.134*((index+j)%5)
        // Collision stays on the rail, including the break at its post.
        laidHedge(s,[p.point(-1.03,.512),p.point(1.03,.512)],h,
          {management:'trimmed',width:.69,obstacle:false})
      }
    }
    if(g.d>24&&(index+2*k)%3===0)trees.push([...f.point(k*8.92,2.02),5.73+index%5,index%2?'ash':'elm'])
  }
  // Hang each leaf open into the holding, clear of the road and path.
  const k=index%2?-1:1,leaf=face(f,k*1.086,.11,k*.211)
  for(const y of [.282,.524,.746,.998])leaf.box(0,y,.989,.082,.091,2.07,colour)
  for(const z of [.063,.974,1.978])leaf.box(0,.621,z,.097,.942,.109,colour)
  leaf.beam(0,.26,.055,0,.999,1.976,.081,colour)
  leaf.box(0,1.073,1.943,.121,.063,.416,iron)
  leaf.cyl(0,1.157,1.789,.038,.039,.18,iron,7)
  leaf.obstacle(0,.992,.093,2.031)
}

function garden(s,f,entry,index,angle,approach,trees){
  const end=Math.min(21,entry.d-6.52)
  const walk=[f.point(0,1.01),[entry.x,entry.z],[entry.A,entry.B]]
  path(walk,1.51,{...gravel,colour:'#b3a07d'})
  if(end<3.76)return
  const side=index%2?-1:1
  parcel([f.point(-6.95,1.23),f.point(6.95,1.23),f.point(6.95,end),
    f.point(-6.95,end)],lawn)
  const last=Math.min(11.75,end-1)
  if(last>4){
    const soil={colour:index%2?'#937448':'#836c4f',height:.042,priority:6}
    const row={colour:index%3?'#637742':'#73804a',height:.28*current.growth,priority:7}
    const bed=(x,X,material)=>parcel([f.point(x,2.6),f.point(X,2.6),f.point(X,last),f.point(x,last)],material)
    bed(side*1.64,side*5.79,soil)
    for(let i=0;i<6;i++)bed(side*(1.76+i*.678),side*(2.13+i*.678),row)
    if(index%3!==0)trees.push([...f.point(-side*5.3,last),4.37+(index%5)*.43,'orchard'])
    const shrub=site(0,0,...f.point(-side*2.19,3.46))
    for(let j=0;j<4;j++){
      shrub.ball(j*.42*side,.368,j*.174,.42,.492,.54,j%2?'#636c38':'#4c6137')
      shrub.ball(j*.42*side,.746,j*.174,.13,.089,.128,index%2===0?'#d6c290':'#af7164')
    }
  }
  if(entry.d<24||angle!==approach)return
  // Adams fig. 4: a long straight path with beds and shrubs set
  // back from the entrance. Vegetable ridges, bean poles, fences
  // and their state of cultivation are interpretations.
  const length=entry.d-8.77
  const point=(x,z)=>f.point(x,z)
  for(const k of sides){
    const left=k*1.258,right=k*2.171
    parcel([point(left,12.43),point(right,12.43),point(right,length),point(left,length)],
      {colour:'#927758',height:.042,priority:4})
    for(let j=13.51;j<length;j+=4.16){
      const shrub=site(0,0,...point(k*1.733,j))
      const c=(index+Math.floor(j))%4
      shrub.ball(0,.311,0,.429,.413,.546,c%2?'#546c3a':'#667537')
      if(c!==0){
        const petal=c===1?'#a95d53':c===2?'#c18a66':'#dcc095'
        for(const m of sides)shrub.ball(.134*m,.626,m*.153,.108,.105,.125,petal)
      }
    }
    if(index%3!==1||k===side){
      hedge(s,[point(k*8.99,3.25),point(k*8.99,length)],.765+.1*(index%4))
    }
  }
  if(index%4!==3){
    const row=site(0,0,...point(side*4.1,13.74),angle)
    for(let j=0;j<5;j++)for(const k of sides)
      row.beam(.829*j-1.66,0,k*.52,.829*j-1.66,1.875,-k*.1,.037,plank)
    row.box(0,1.579,0,3.95,.049,.054,oak)
  }
  if(index%3===2)trees.push([...point(-side*5.31,length-2.3),5.83,'orchard'])
}

// Detached buildings read independently of the lean-to. POX0065318
// (1971) shows a framed gable and open cart entrance beside the house.
// Use this as a type only. Individual joinery is conjectural.
function shed(plot,from,to,depth,eaves){
  const {front,ends}=streetRange({id:'minster-lovell/charterville/'+plot,from,to,
    period:1905,source:'OS SP3110, SP3109, POX0065318',inferred:'Use and carpentry',
    depth,eaves,wall:farmStone,roof:{rise:depth*.352,cover:slate},gableEnds:[-1]})
  const x=front.w*.116,w=Math.min(2.66,front.w*.516)
  const sill=gradedSill(front,x,w)
  front.door({id:'cart',x,width:w,height:eaves-.314-sill,sill,kind:'boarded',paired:true,paint:plank,trim:oak})
  front.box(x,eaves-.217,.01,w+.297,.208,.208,oak)
  if(front.w>5.98)front.opening({id:'light',kind:'fixed',x:-front.w*.33,y:1.453,width:.831,
    height:.713,lights:3,rows:2,trim:material('wood',plank)})
  ends[-1].opening({id:'vent',kind:'fixed',x:0,y:eaves-.04,width:.203,height:.613,rows:1,lights:1,trim:stone})
}

function holdings(s,plots,road,offset,street){
  const trees=[]
  for(const [i,[a,b,angle,type,x,z,approach=angle]] of plots.entries()){
    const index=i+offset,f=chartist(a,b,angle,type,index,street+'-'+(i+1))
    const entry=entrance(road,a,b,approach)
    if(entry){
      gate(s,entry,index,trees)
      garden(s,f,entry,index,angle,approach,trees)
    }
    if(x)pump(x,z)
  }
  timber(s,trees)
}

// Orchard outlines from tree symbols, particularly 17k west of the
// Brize road and the fruit rows in 26a–c. Keep the open centre of
// each cottage approach and leave the much longer arable plots bare.
function orchards(s){
  const trees=[]
  for(const [a,b,n,m,dx,dz] of [
    [-20017,-3825,12,9,16.09,-1.91],
    [-19991,-3477,7,3,16.43,-.65],[-19998,-3426,6,2,16.58,.28],
    [-19837,-3393,9,3,16.01,1.2],[-19866,-3342,4,1,15.6,2.98]
  ]){
    const corner=(i,j)=>[a+dx*i-dz*j,b+dz*i+dx*j]
    workedField({points:[corner(-.46,-.46),corner(n-.54,-.46),corner(n-.54,m-.54),corner(-.46,m-.54)],
      use:'orchard',priority:-1})
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const [x,z]=corner(i,j),seed=i*97+j*37
      if(x< -19848&&x> -19895&&z> -3408&&z< -3347)continue
      if(x> -19900&&z> -3475&&z< -3454)continue
      if(x> -19832&&x< -19790&&z> -3389&&z< -3359)continue
      trees.push([x+.84*Math.sin(seed),z+1.02*Math.cos(seed),4.24+seed%7*.49,'orchard'])
    }
  }
  for(const [x,z] of [
    [-19704,-4055],[-19691,-4049],[-19716,-4038],[-19704,-4035],[-19690,-4031],
    [-19778,-3917],[-19767,-3919],[-19778,-3890],[-19759,-3888],
    [-19820,-3815],[-19797,-3819],[-19779,-3821],[-19763,-3810],
    [-19793,-3793],[-19779,-3797],[-19762,-3793],[-19801,-3759],[-19786,-3759],
    [-19746,-3734],[-19732,-3726],[-19750,-3715],[-19729,-3707],[-19711,-3716],
    [-19745,-3699],[-19708,-3698],[-19744,-3686],[-19730,-3670],[-19717,-3661],
    [-19693,-3668],[-19756,-3651],[-19733,-3653],[-19711,-3650],[-19749,-3624],
    [-19758,-3605],[-19743,-3611],[-19715,-3605],[-19732,-3607],[-19779,-3587],
    [-19764,-3583],[-19744,-3581],[-19723,-3583],[-19707,-3587],
    [-19793,-3563],[-19779,-3561],[-19762,-3558],[-19616,-3261],[-19605,-3252],
    [-19628,-3223],[-19633,-3209],[-19594,-3226],[-19514,-3292],[-19501,-3299],
    [-19514,-3272],[-19379,-3361],[-19366,-3369],[-19360,-3341],[-19344,-3343],
    [-19357,-3324],[-19348,-3337],[-19332,-3336]
  ])trees.push([x,z,4.1+Math.abs(x*7+z)%6*.61,'orchard'])
  timber(s,trees)
}

// The survey distinguishes solid boundaries from lightly dotted
// divisions. Reserve hedges for the former. Draw the long strips of
// tillage across the contours, using turf and soil as field colours.
function strips(s){
  for(const [a,b,A,B] of [
    [-20040,-4381,-20040,-4146],[-20040,-4146,-19654,-4195],
    [-19700,-4394,-19712,-4184],[-19832,-4362,-19840,-4103],
    [-19840,-4103,-19847,-3995],[-19847,-3995,-19849,-3912],
    [-19849,-3912,-19843,-3818],[-20030,-3835,-20012,-3669],
    [-20012,-3669,-19847,-3691],[-19847,-3691,-19829,-3658],
    [-19821,-3648,-19823,-3623],[-19823,-3614,-19825,-3592],[-19825,-3592,-19809,-3595],
    [-19995,-3491,-19836,-3497],[-20005,-3395,-19899,-3385],
    [-19836,-3402,-19602,-3391],[-19856,-3353,-19708,-3341],
    [-19554,-4362,-19330,-4319],[-19330,-4319,-19488,-3661],
    [-19488,-3661,-19412,-3500],[-19412,-3500,-19364,-3470],
    [-19364,-3470,-19305,-3435],[-19305,-3435,-19232,-3299],
    [-19232,-3299,-19373,-3186],[-19373,-3186,-19507,-3105],
    [-19718,-4044,-19728,-4021],[-19770,-3883,-19787,-3888],
    [-19746,-3646,-19758,-3646],[-19774,-3615,-19756,-3613],
    [-19756,-3613,-19770,-3598],[-19366,-3341,-19362,-3309]
  ])hedge(s,[[a,b],[A,B]],1.04+Math.abs(b)%6*.11,'laid')
  // Plot ends taken at the old outer hedge, not the post-war roads.
  const bands=[
    [-19560,-4356,-19334,-4316],[-19580,-4319,-19348,-4261],
    [-19597,-4283,-19357,-4223],[-19617,-4246,-19366,-4181],
    [-19637,-4209,-19378,-4134],[-19666,-4156,-19390,-4086],
    [-19682,-4117,-19403,-4037],[-19698,-4073,-19417,-3984],
    [-19722,-4029,-19433,-3924],[-19738,-3983,-19447,-3867],
    [-19742,-3940,-19460,-3813],[-19739,-3874,-19473,-3745],
    [-19738,-3806,-19485,-3680],[-19747,-3754,-19488,-3658]
  ]
  for(let j=1;j<bands.length;j++){
    const [a,b,A,B]=bands[j-1],[x,z,X,Z]=bands[j]
    const strip=(u,v)=>[[a+(A-a)*u,b+(B-b)*u],[a+(A-a)*v,b+(B-b)*v],
      [x+(X-x)*v,z+(Z-z)*v],[x+(X-x)*u,z+(Z-z)*u]]
    // Keep each working direction on its own strip. The dotted
    // divisions have no physical hedge between the tilled holdings.
    workedField({points:strip(.335,.993),use:j===4||j===10?'hay':'arable',edge:0,priority:-2})
    for(let i=0;i<6;i++)parcel(strip(.34+i*.036,.36+i*.036),
      {colour:j%2?'#817347':'#758248',height:.202*current.growth,priority:-1})
  }
}

export function charterville(s){
  const brize=minsterLovellRoads.find(([line])=>line.at(-1)[0]===-20030)
  const upper=minsterLovellRoads.find(([line])=>line[0][0]===-20040)
  const spur=minsterLovellRoads.find(([line])=>line[0][0]===-19899)
  holdings(s,crescent,upper,0,'crescent')
  holdings(s,witneyRoad,minsterLovellRoads[0],8,'witney')
  holdings(s,east,brize,11,'brize-east')
  holdings(s,west,brize,37,'brize-west')
  holdings(s,bushey,spur,56,'bushey')
  school(s)
  chapel()
  pump(-19817,-4376.3)
  shed('witney-yard',[-19456,-4490.5],[-19440.8,-4487.4],3.722,2.67)
  shed('bushey-yard',[-19600.3,-3317.4],[-19590.1,-3320.3],3.45,2.36)
  // NHLE 1053467 SP31708 09843. The little roof beyond the end of
  // the track is a house, turned a quarter turn to face the path.
  const end=chartist(-19290.05,-3340.18,1.598,1,68,'brooks-holding')
  path([end.point(0,1.01),[-19300.4,-3341.09],[-19313.4,-3368]],1.44)
  pump(-19285.1,-3333.67)
  shed('bushey-east',[-19290,-3396.5],[-19295.6,-3407.5],4.71,2.61)
  // Detached working ranges in 17k, 26, 16d and 22d.
  shed('orchard-west',[-19822,-3787],[-19810.1,-3785.8],3.84,2.32)
  shed('orchard-south',[-19819,-3766.8],[-19808.2,-3768.1],3.55,2.25)
  shed('allotment-26',[-19878,-3510.7],[-19871.6,-3509.1],4.97,2.44)
  shed('allotment-16d',[-19551.5,-4258.1],[-19545.9,-4256],3.13,2.347)
  shed('allotment-22d',[-19904.3,-3110.4],[-19899.9,-3108.8],5.42,2.46)
  pump(-19852.6,-4381.43)
  orchards(s)
  strips(s)
}
