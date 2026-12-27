import {brick,lights} from './grandpontRanges.js'
import {tree} from '../../landscape/trees.js'
import {facade,facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {prism} from '../../architecture/geometry/solids.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {crossGable} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {brickPanel} from '../../architecture/masonry/brickwork.js'
import {brickHead,face,pi,trim,slate,iron,sides} from '../../architecture/range.js'
import {terraceRange,entrance,garden,partyStack,eaves,pipe,yard,lintel} from './grandpontDomestic.js'

// Grandpont 1911. Kelly's Oxfordshire pp.259–60, Leicester 51964–65.
// Both bakers, the fruiterer at 12, furniture at 2 and the general
// shop at 36 are recorded. Fascia lettering and blind patterns unknown.
// Heading west the even numbers run against local x.
const red='#a05942',stock='#b0946c',straw='#bda67f',brown='#93533e',dark='#7d4033'
const green='#354941',claret='#5b352d',blue='#324148',cream='#d8c6a6'
const westernSource='OS SP 512 054. Kelly 1911 pp.259–260. Crawley POX0110043 June 1966. Street View 431.85 1089.42 and 308.70 1112.22 March 2026.'
const sideSource='OS Grandpont 25-inch. Woolley, Victorian Development, 1879 lots. Street View July 2023, 317.30 1033.25, 397.57 1053.35 and 407.13 1251.67.'

function shop(f,id,x,w,trade,k){
  const fruit=trade==='fruit',tint=fruit?green:trade==='bread'?claret:blue
  f.shop({id:id+'-entry',x,width:w-.214,entry:k,trade,tint,return:'splay',
    shelves:fruit?1:trade==='chair'?1:2,awning:fruit||trade==='bread',awningTint:'#927853'})
  if(fruit){
    const u=x-k*.637
    for(let j=-1;j<=1;j++){
      const a=u+j*.678
      f.box(a,.747,.36,.651,.122,.354,'#986638')
      for(let v=-2;v<=2;v++)for(const z of [.31,.434])
        f.ball(a+v*.113,.856,z,.056,.061,.056,{ornament:['#ab5140','#938349','#b99849'][j+1]})
    }
  }
}

function panes(f,id,x,y,count,width,height,heads=false){
  const step=width/count
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*step,w=step-.133
    lights(f,id+(i?'-'+(i+1):''),u,y,w,height,1,2)
    if(heads)hoodMould(f,{x:u,spring:y+height/2,radius:w/2+.054,rise:.304,pointed:true,thickness:.112})
    else for(const k of sides)f.box(u+k*w*.468,y+height/2-.086,.054,.089,.197,.128,cream)
  }
  f.box(x,y-height/2-.068,.068,width+.093,.123,.233,cream)
  if(!heads)lintel(f,x,y+height/2,width-.114,cream)
}

// The hipped bay soffit is visible from Brook and on the turn off
// Buckingham. Carry the sill and lintel over the full splayed return.
function parlour(f,id,x,width,wall,sill,style){
  const high=style==='double'||style==='kingerlee',cap=high?5.758:sill+1.943
  const tiers=[{y:sill+.762,height:1.524}]
  if(style==='paired')tiers.unshift({y:.822,height:1.1})
  if(high)tiers.push({y:4.638,height:1.53})
  const outer=width-1.076
  const dressed=high||style==='triple'||style==='paired'
  f.bay({id:id+'-bay',x,width,frontWidth:outer,projection:.853,lights:1,columns:2,returnColumns:1,
    base:-.67,top:cap,tiers,surround:dressed?wall:cream,plinth:wall.tint,
    aperture:outer-.284,returnAperture:.556,
    roof:{colour:slate,y:cap+.056,out:.091,ridge:[[-outer*.376,cap+.452,0],[outer*.376,cap+.452,0]]},
    compose:bay=>{
      for(const {y,height} of tiers){
        bay.band(y+height/2,cream,[[0,0],[.047,.029],[.047,.186],[.076,.198],[.076,.238],[0,.238]])
        bay.weather({y:y-height/2-.076,rise:.066,out:.104,thickness:.057,colour:cream})
      }
    }})
  f.obstacle(x,.414,width-.29,.844)
}

function attic(f,id,u,h,wall,dormer,heads=false){
  const width=dormer?2.289:2.94,eaves=h+(dormer?1.159:-.19)
  const base=dormer?h+.073:h-.641,depth=dormer?2.91:3.78,z=dormer?-.29:.238
  const rise=dormer?.956:1.97
  const g=crossGable(f,id+'-gable',{x:u,width,eaves,rise,base,z,depth,
    wall,cover:slate,coping:dormer?iron:trim})
  if(dormer){
    for(const k of sides)g.box(k*(width/2-.071),(base+eaves)/2,-1.103,.132,eaves-base,2.16,slate)
    lights(g,'light',0,base+.573,1.951,1.004,3,2,{kind:'casement'})
  }else{
    const y=h+.204
    if(heads){
      for(const k of sides)g.opening({id:'light-'+k,kind:'pointed',x:k*.369,y,
        width:.627,height:1.274,rise:.361,lights:1,rows:2,bars:0})
    }else panes(g,'light',0,y,2,1.413,1.104)
    for(const k of sides)g.box(k*(width/2-.06),(base+eaves)/2,-.128,.12,eaves-base,.256,wall)
  }
}

// At each bend use the next gable as the party wall. The bakery at the
// east end instead closes against the back of the Abingdon Road range.
// Keep the same 86 cm lobby cut as on the straight part of the terrace.
function turn(s,id,[a,b,A,B],spec,left,right){
  const x=(a+A)/2,z=(b+B)/2,yaw=Math.atan2(b-B,A-a)
  const p=face(s.level(x,z),x,z,yaw),w=Math.hypot(A-a,B-b)
  const {depth:d,eaves:h,wall,roof}=spec,base=-1.42
  const L=t=>-w/2+t*left,R=t=>w/2+t*right
  const plan=(l,r)=>[[L(l),-l],[R(l),-l],[R(r),-r],[L(r),-r]]
  const outline=plan(0,d),shift=(L(d)+R(d))/2
  const model=building(p,{...spec,id:'grandpont/'+id,width:w,base,outline:outline.map(v=>p.survey(...v))})
  p.footprintPolygon(outline)
  const core=prism(plan(.86,d-facingDepth),base,h)
  masonryAssembly(p).add(id,p,core,wall).finish()
  p.cut=facade(p,w,h,base,wall,.86)
  const front=model.elevation('front',p)
  const rear=model.elevation('rear',face(p,shift,-d,pi),{width:R(d)-L(d),skin:true})
  const tile=masonryFaces(p,{role:'slate',tint:slate}),end=masonryFaces(p,wall)
  const peak=h+roof.rise
  const ridge=[L,R].map(side=>[side(d/2),peak,-d/2])
  for(const [i,side] of [L,R].entries()){
    const u=side(0),v=side(d)
    const eave=[u,h,0],back=[v,h,-d]
    if(i===0)end(back,eave,ridge[i])
    else end(eave,back,ridge[i])
    p.obstacle((u+v)/2,-d/2,.04,Math.hypot(d,v-u),Math.atan2(u-v,d))
  }
  for(const t of [0,d])tile([L(t),h,-t],[R(t),h,-t],ridge[1],ridge[0])
  const l=Math.max(L(0),L(d)),r=Math.min(R(0),R(d))
  p.obstacle((l+r)/2,-d/2,r-l,d)
  p.box(shift/2,peak,-d/2,R(d/2)-L(d/2),.163,.162,slate)
  return {model,front,rear,ground:face(s,x,z,yaw),shift}
}

function row(s,street,line,n,h,c,back,gate,style,trades={},next){
  const id=street+'-'+line[0],wall=brick(c),kingerlee=style==='kingerlee',double=style==='double'||kingerlee
  const triple=style==='triple'||style==='lancets',raised=style==='paired'
  const d=kingerlee?9:8.2,r=kingerlee?3.287:triple||double?2.918:2.437
  const western=street.startsWith('western')||street==='abingdon'
  const spec={
    depth:d,eaves:h,wall,roof:{rise:r,cover:slate},period:'1911',source:western?westernSource:sideSource,
    inferred:'Handing at party ends, door colours, shop cases, garden depths and height of rear additions'
  }
  const [a,b,A,B]=line
  const right=next?Math.tan(Math.atan2(next[1]-B,next[0]-A)-Math.atan2(B-b,A-a)):0
  const left=a===431.31?.069952:0
  const range=left||right?turn(s,id,line,spec,left,right):terraceRange(s,id,line,spec)
  const {model,front:f,rear,ground}=range,w=f.w/n
  eaves(f,h)
  eaves(rear,h)
  if(double||triple)f.course({y:h-.346,height:.085,depth:.149,material:cream})
  if(!western&&!kingerlee)f.course({y:h-.393,height:.09,depth:.132,material:c===stock?dark:straw})
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),k=i%2?-1:1,window=x-k*w*.158,door=x+k*(w/2-.953)
    const name=(street==='abingdon'?'plot-':'house-')+(i+1)
    const setback=gate[0]+(gate[1]-gate[0])*(i+.5)/n
    const trade=trades[i],pointed=style==='lancets'
    const party=k===1&&i<n-1?x+w/2:null
    model.part(name,{kind:'house',x,y:h/2,width:w,height:h,door,window,party})
    if(trade)shop(f,name,x,w,trade,k)
    else{
      const rise=raised?1.19:triple?.524:western?.34:.212
      entrance(f,name+'-entry',door,k>0?green:claret,setback,rise)
      garden(ground,x,w,door,setback,c,western||kingerlee)
      if(style==='flat'){
        lights(f,name+'-parlour',window,1.632,1.36,1.598,2,2)
        brickHead(f,window,2.431,1.36,dark)
      }else{
        const span=Math.min(w*.557,2.743),sill=raised?1.869:triple?1.174:.907
        parlour(f,name,window,span,wall,sill,style)
      }
    }
    const y=raised?5.367:trade?4.989:h-1.423
    if(triple)panes(f,name+'-room',window,y,3,2.312,1.536,pointed)
    else if(!double||trade){
      lights(f,name+'-room',window,y,1.17,1.48,2,2)
      lintel(f,window,y+.74,1.17)
    }
    lights(f,name+'-box-room',door,y,.857,1.474,1,2)
    if(pointed)hoodMould(f,{x:door,spring:y+.737,radius:.489,rise:.437,pointed:true})
    else lintel(f,door,y+.737,.857)
    if(kingerlee||triple||style==='double'&&!trade)attic(f,name,window,h,wall,kingerlee,pointed)
    if(double||triple){
      brickPanel(f,{width:.684,rows:2,positions:[{x:door,y:h-.29}],
        pattern:['cRcRc','RcRcR'],palette:{c:cream,r:dark},surface:true})
    }
    const l=i===0?left*d:0,t=i===n-1?right*d:0
    const rx=x+(l+t)/2-(range.shift??0),rw=w+t-l
    if(k===1){
      const u=party??x
      partyStack(f,u,h,d,r,c===red?dark:brown)
      pipe(f,party??x-w/2+.164,h)
      pipe(rear,-rx-(party===null?0:rw/2),h)
    }
    const length=Array.isArray(back)?back[i]:back
    lights(rear,name+'-landing',-rx-k*rw*.238,h-1.551,1.026,1.306,2,2)
    yard(range,name,rx,rw,k,d,length,c,double||triple||raised,t/d)
    if(i%3===1&&length>13)tree(s,...ground.point(x+k,-d-length*.69),4.3+i%4)
  }
}

// Two neighbouring campaigns continue round the corner. Keep these in
// the Abingdon builder for the original survey ownership.
export function westernEnds(s){
  row(s,'abingdon',[419.79,1086.28,438.02,1084.01],4,6.48,stock,6,[2.9,3.86],'triple',{3:'chair'})
  row(s,'abingdon',[431.31,1103.4,420.15,1104.92],2,6.25,red,[1.47,4.31],[1.42,1.96],'bay',{0:'bread'})
}

export function westernRoad(s){
  // Western north, Marlborough House to Buckingham. The basement
  // houses on the higher ground keep deep paired steps.
  row(s,'western',[270,1113,290,1109.4],4,6.47,stock,11,[2.36,2.96],'triple')
  row(s,'western',[290,1109.4,317.7,1104.3],6,6.91,stock,11,[2.96,2.97],'paired')
  // Twelve addresses, 14–36, between Brook and Buckingham. At the
  // narrow west end allow less width for the in-line bay and shop.
  row(s,'western',[344,1100.31,366,1096],6,6.35,stock,9,[2.09,2.24],'flat',{0:'jars'},[393.2,1091.5])
  row(s,'western',[366,1096,393.2,1091.5],6,6.31,straw,10,[2.24,2.51],'bay')
  row(s,'western',[408,1090,420,1088],2,6.492,stock,6,[2.27,2.9],'lancets',{0:'fruit'})
  // Westbound on the south side. Keep the lane beside the bakehouse.
  row(s,'western',[400,1107,366,1111.5],7,6.179,stock,18,[.91,1.37],'flat',{},[336,1118])
  row(s,'western-south',[366,1111.5,336,1118],6,6.633,red,20,[1.37,1.81],'double',{},[301,1124.3])
  row(s,'western',[336,1118,301,1124.3],7,6.284,stock,23,[1.81,1.47],'bay',{},[265.5,1130])
  // The two narrow yards close against the first Marlborough boundary.
  row(s,'western',[301,1124.3,265.5,1130],7,6.121,red,[15,15,15,15,15,1.15,1.15],[1.47,1.45],'flat',{6:'bread'})
}

// The low slate line on Buckingham is unbroken by the gables across
// Western. Original stock brick inferred under later painted fronts.
// Shorter sculleries meet the back of the plots turning onto Western.
// Between the inherited house and kerb lines the forecourts contract
// to 1.1 m at the bend. Keep the paths open past the base of the bay.
export function buckinghamBrook(s){
  row(s,'buckingham',[319,1010,324.8,1040],6,5.896,straw,22,[1.81,1.38],'bay')
  row(s,'buckingham',[324.8,1040,331,1074],7,6.043,stock,22,[1.38,1.08],'bay')
  row(s,'buckingham',[331.7,1076,335.5,1098],4,6.198,straw,[10,8,5,5],[1.29,1.79],'flat')
  row(s,'buckingham',[318.3,1082,313.4,1050],7,5.98,brown,18,[2.04,1.21],'bay',{},[304.4,1007.9])
  row(s,'buckingham',[313.4,1050,304.4,1007.9],9,6.077,stock,18,[1.19,1.37],'bay')
  row(s,'brook',[390,1066,386,1046],4,5.866,stock,6,[3.08,2.74],'bay')
}

// Roundabout Close, Salter to Kingerlee, May 1900. The returned
// cornice under the hipped slate shuts against every dormer cheek.
export function whiteHouseRoad(s){
  row(s,'white-house',[347,1280,321,1286],5,6.37,red,11,[2.81,2.81],'kingerlee')
  row(s,'white-house',[441,1254,363,1276],16,6.37,red,12,[2.81,2.81],'kingerlee')
}
