import {Color} from 'three'
import {facade,facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {prism} from '../../architecture/geometry/solids.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {material} from '../../architecture/materials.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {profiledSupport} from '../../architecture/nearby.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {throughRange} from '../../architecture/passage.js'
import {placed} from '../../core/placement.js'
import {crossGable} from '../../architecture/gable.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {face,sides,pitch,stack,brickHead,groundLevel,gradedSill} from '../../architecture/range.js'

const slate='#51575c',tile='#855443',oak='#47362c',iron='#353632',paint='#dbd4bb',green='#354939'
const render=c=>material('render',c),lime=render('#d1c7af'),stucco=render('#bcae97')
const stone=material('ashlar','#bfae92'),stock=material('brick','#9a624d'),red=material('brick','#9f5037')
const pembroke='Minn POX0107028, POX0149554 (July 1911), POX0107026 (1912). HE 1349032, Oxford Heritage Walks 5 pp.7–8.'
const ebbes='POX0108237 (1913), POX0105789 (1907), earlier sequence in Kelly’s, Leicester 307789. Oxford Heritage Walks 5 pp.5–7.'
function frame(district,[x,z],[X,Z]){
  const a=(X+x)/2,b=(Z+z)/2
  const f=placed(district.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}
function plot(id,from,to,depth,eaves,rise,wall,cover=slate,source=pembroke){
  return {id,from,to,depth,eaves,wall,period:1914,roof:{kind:'pitched',cover,rise},
    source:'OS city 25-inch. '+source,inferred:'Hidden roof pitches, finishes and back elevations. Shop divisions and trades between views.'}
}
function light(f,id,x,y,width,height,lights=3,rows=4,trim=paint,kind='sash'){
  f.opening({id,x,y,width,height,kind,lights,rows,trim:material('paint',trim)})
}
function door(f,x,width,height,c,fanHeight=0,kind='panelled',rise=.112){
  const sill=gradedSill(f,x,width,rise)
  f.door({id:'door',x,width,height,sill,kind,paired:width>1.45,fanlight:fanHeight?'square':null,fanHeight,paint:c,trim:c})
  f.box(x,sill-.107,.109,width+.234,.212,.354,stone)
  if(rise>.21)f.box(x,sill-.253,.231,width+.321,.176,.569,stone)
  return sill+height+fanHeight
}
function rain(f,y,x){
  gutter(f,{path:[[-f.w/2,y,.107],[f.w/2,y,.107]]})
  if(x==null)return
  const ground=groundLevel(f,x)
  downpipe(f,{head:false,path:[[x,y,.175],[x,y-.28,.175],[x,y-.44,.106],
    [x,ground+.23,.106],[x,ground+.074,.232]]})
}

// Lead carried round a timber barrel with the rolled lip just proud of
// the two brackets. The 1911 view catches the underside against the door.
function hood(f,y){
  const barrel=profiledSupport(f,(r,z)=>Array.from({length:17},(_,i)=>{
    const t=(i-8)*.099
    return [r*Math.sin(t),y+r*Math.cos(t)-.924,z]
  }))
  barrel(new Color('#655f55'),[[1.21,-.029],[1.21,.937],[1.261,.937],[1.261,.992],[1.324,.992],[1.324,-.024]])
  barrel(new Color('#99896f'),[[1.21,.916],[1.166,.916],[1.166,.889],[1.121,.889],[1.121,-.02]])
  for(const k of sides){
    const x=k*.821
    f.box(x,y-.088,.433,.194,.138,.929,oak)
    f.box(x,y-.31,.077,.154,.548,.166,oak)
    f.beam(x,y-.5,.081,x,y-.144,.712,.119,oak)
    f.box(x,y-.189,.52,.147,.105,.473,oak)
  }
}

function pembrokeRepository(district,id,from,to){
  const spec=plot(id,from,to,9.01,9.69,2.67,stucco)
  const s=frame(district,from,to),axis=-.74,width=3.42,height=3.86
  function first(f,id,x){
    light(f,id,x,5.569,1.424,2.171)
    f.box(x,6.783,.068,1.764,.146,.259,stone)
    f.box(x,6.896,.121,1.929,.089,.343,stone)
  }
  const {ends:[front,rear]}=throughRange(s,spec,{id:'repository',x:axis,width,height,lintel:oak})
  pitch(s,0,spec.eaves,-spec.depth/2,s.w,spec.depth,spec.roof.rise,slate,stucco)
  s.footprint(axis,-spec.depth/2,width,spec.depth)
  s.box(axis,height-.035,-4.505,width,.082,9.01,lime)
  for(const z of [-.166,-3.05,-5.98,-8.85])s.box(axis,height-.114,z,width,.185,.211,oak)
  for(const k of sides){
    const x=axis+k*(width/2-.051),room=front.flanks[k],back=rear.flanks[k]
    s.box(x,1.91,-.04,.154,3.87,.268,oak)
    s.box(x,.249,-.117,.183,.762,.311,stone)
    s.obstacle(x,-.117,.183,.311)
    const sill=gradedSill(room,0,1.22,.304)
    historicDoor(room,{id:'door',width:1.22,height:2.19,sill,head:'square',paint:green,trim:green,
      kind:'panelled',projection:.062,rows:[.39,.41,.2],columns:2})
    room.box(0,sill-.107,.109,1.453,.212,.354,stone)
    room.box(0,sill-.253,.231,1.539,.176,.569,stone)
    light(room,'fan',0,sill+2.481,1.212,.361,3,1,green,'fixed')
    hood(room,sill+2.818)
    door(back,0,1.079,2.174,oak,.238)
    for(const j of sides){
      const u=j*room.w*.306
      light(room,'ground-'+j,u,2.042,1.359,2.076)
      light(room,'cellar-'+j,u,.259,.889,.524,2,1,iron,'fixed')
      light(back,'yard-'+j,-u,1.663,1.195,1.628)
      const station=k*(s.w-room.w)/2+u
      first(front.upper,'drawing-'+k+'-'+j,station)
      light(rear.upper,'room-'+k+'-'+j,-station,5.233,1.26,1.87)
      light(rear.upper,'attic-'+k+'-'+j,-station,8.053,1.129,1.412)
    }
    for(const i of [-1,0,1])light(front.upper,'second-'+k+'-'+i,k*(s.w-room.w)/2+i*room.w*.31,8.346,1.268,1.447)
    room.moulding({y:.47,profile:[[0,-.72],[.119,-.72],[.119,.078],[.045,.143],[0,.143]],colour:stone})
    stack(s,k*7,12.019,-4.51,4,stock)
  }
  // Five tall boxes below six shorter sashes. The third in each group
  // sits over the house door. A single tall sash spans the gateway.
  const f=front.upper
  first(f,'repository-head',axis)
  f.sign('ARCHER, COWLEY & CO.',axis,4.151,.149,5.309,.46,green,paint)
  f.moulding({y:9.293,colour:stone,profile:[[0,0],[.118,0],[.118,.076],[.193,.127],[.193,.178],[.262,.178],[.262,.247],[0,.291]]})
  f.box(0,9.697,0,s.w,.536,.293,stucco)
  f.box(0,9.992,0,s.w+.055,.106,.409,stone)
  for(const k of sides){
    const x=k*(s.w/2-.192)
    downpipe(f,{path:[[x,9.283,.149],[x,.827,.149],[x,.701,.224],[x,.234,.224],[x,.116,.366]]})
  }
  rain(rear.upper,9.561,-4.87)
}

// The lowest jetty carries the whole face. The second one stops at
// the two boxes under their own smaller rooflets (POX0107028).
function pembrokeJetties(district,west,joint,east){
  for(const [id,from,to,h,wall,z,oriels] of [
    ['pembroke-street/38',west,joint,6.994,render('#ac7e67'),.423,true],
    ['pembroke-street/39',joint,east,7.426,lime,.509,false]
  ]){
    const spec=plot(id,from,to,9.42,h,2.26,stucco,tile)
    const {model,front,rear}=tapered(district,spec,oriels?null:west,oriels?east:null,0)
    const upper=projection(model,'upper',face(front,0,z),{width:front.w,depth:z+.015,base:2.834,top:h,wall})
    upper.box(0,2.821,-z/2,front.w,.195,z+.137,oak)
    const kit=oriels?oak:green
    door(front,-front.w/2+.879,1.029,2.097,kit,.371)
    light(front,'parlour',.76,1.58,2.56,1.516,4,4,kit)
    front.course({y:.194,height:.667,z:.018,depth:.126,material:stone})
    door(rear,1.352,1.021,2.119,oak,0,'boarded')
    light(rear,'kitchen',-1.04,1.501,1.378,1.413,2)
    for(const k of sides){
      const x=k*front.w*.225
      light(upper,'chamber-'+k,x,4.099,1.561,1.59,3,4,kit)
      light(rear,'room-'+k,x,4.116,1.124,1.458,2)
      light(rear,'loft-'+k,x,6.003,.951,.997,2,2)
      for(const d of sides){
        const bracket=k<0?(d<0?.223:1.535)-front.w/2:x+d*.67
        upper.beam(bracket,2.362,-z,bracket,2.77,-.058,.119,oak)
      }
      if(oriels){
        upper.bay({id:'box-'+k,x,width:2.269,y:6.105,height:1.27,lights:4,rows:3,joinery:'casement',
          returnLights:1,projection:.607,surround:oak,trim:paint,base:5.124,top:h,brackets:true})
        crossGable(upper,'cap-'+k,{x,eaves:h,rise:1.411,width:2.468,depth:3.371,wall,cover:tile,z:.679,coping:oak})
      }else light(upper,'second-'+k,x,6.354,1.298,1.271,2,4,kit)
    }
    const top=crossGable(upper,'gable',{x:0,eaves:h,width:front.w,depth:5.416,rise:2.776,wall,cover:tile,coping:oak})
    if(!oriels)light(top,'garret',0,8.317,1.091,1.197,2,3,kit,'casement')
    stack(front,oriels?-1.46:1.68,h+1.989,-5.238,3,stock)
    rain(rear,h-.085,-rear.w/2+.198)
  }
}

function service(district,id,from,to,depth,h,rise,n,right,source){
  const {front:f}=streetRange(plot(id,from,to,depth,h,rise,stock,slate,source),frame(district,from,to))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i===(right?n-1:0))door(f,x,Math.min(1.384,f.w/n-.393),2.135,oak,0,'boarded')
    else light(f,'service-'+i,x,1.503,1.117,1.123,2,3,paint,'casement')
    if(h>4.05)light(f,'loft-'+i,x,h-.982,1.089,1.145,2,2,paint,'casement')
  }
  rain(f,h-.124,f.w/2-.156)
}

function pembrokeYards(district){
  service(district,'pembroke-street/repository-west',[273.81,450.001],[267.6,450.211],2.698,6.46,1.26,3,false,pembroke)
  service(district,'pembroke-street/repository-east',[289.09,449.98],[284.96,450.13],3.882,4.16,1.21,2,true,pembroke)
  service(district,'pembroke-street/yard-east',[299.71,454.367],[299.64,449.93],3.68,4.72,1.48,2,true,pembroke)
}

// The dotted eastern kerb pinches against the shops at the brewery.
// Set the shop back into the structural wall. Neither the plate nor the
// outer edge of the pilasters should take another foot off the pavement.
const north=[[195.7,384.7],[196.9,388.1],[198.2,392.2],[199.6,396.7],[201.1,401.2],
  [202.4,405.4],[203.9,410.1],[206.9,419.7]]
const south=[[208.6,424.6],[210.7,430],[214.5,439.8],[216.8,446.1]]
const bearing=([x,z],[X,Z])=>Math.atan2(Z-z,X-x)
function shop(district,id,row,i,depth,eaves,rise,wall,cover,casework){
  const spec=plot(id,row[i],row[i+1],depth,eaves,rise,wall,cover,ebbes)
  const recess=row===south?.783:.672
  const {model,front:f,rear,ridge}=tapered(district,spec,row[i-1],row[i+2],recess)
  const width=f.w-.389
  f.aperture({width,base:-1,top:3.724,part:'shop'})
  const display=model.elevation('shop',face(f,0,-recess),{width,base:-1,top:3.724,skin:true})
  display.shop(casework)
  const count=rear.w>7?3:2
  for(let j=0;j<count;j++){
    const x=rear.w*((j+.5)/count-.5)
    if(j===0)door(rear,x,Math.min(1.24,rear.w*.256),2.071,oak,0,'boarded')
    else light(rear,'service-'+j,x,1.515,1.111,1.214,2,3,paint,'casement')
    light(rear,'room-'+j,x,4.791,1.077,1.376,2)
    if(eaves>8)light(rear,'bed-'+j,x,eaves-1.313,.986,1.169,2)
  }
  const flues=rear.w<4?2:3
  stack(f,ridge-.253-.194*flues,eaves+rise-.151,-depth/2,flues,stock)
  rain(rear,eaves-.063,rear.w/2-.166)
  rain(f,eaves-.061,.116-f.w/2)
  return f
}

function tapered(district,spec,previous,next,recess){
  const {from,to,depth,eaves,wall,id,roof:{cover,rise}}=spec
  const a=bearing(from,to),s=frame(district,from,to)
  const left=previous?Math.tan((a-bearing(previous,from))/2):0
  const right=next?Math.tan((bearing(to,next)-a)/2):0
  const half=s.w/2,l=d=>-half-left*d,r=d=>half+right*d
  const plan=[[-half,0],[half,0],[r(depth),-depth],[l(depth),-depth]]
  const model=building(s,{...spec,width:s.w,outline:plan.map(p=>s.survey(...p))})
  const back=depth-facingDepth,core=recess+facingDepth
  masonryAssembly(s).add(id,s,prism([[-half,-core],[half,-core],[r(back),-back],[l(back),-back]],-1,eaves),wall).finish()
  s.footprintPolygon(plan)
  s.obstacle((r(depth)+l(depth))/2,-depth+.09,r(depth)-l(depth),.18)
  for(const k of sides){
    const v=k<0?l(depth):r(depth),dx=v-k*half
    s.obstacle(k*half+dx/2,-depth/2,.088,Math.hypot(dx,depth),-Math.atan2(dx,depth))
  }
  s.cut=facade(s,s.w,eaves,-1,wall,core)
  const f=model.elevation('front',s,{base:-1})
  const rear=model.elevation('yard',face(s,(r(depth)+l(depth))/2,-depth,Math.PI),
    {width:r(depth)-l(depth),skin:true,base:-1})
  const [A,B,C,D]=plan.map(([x,z])=>[x,eaves+.046,z])
  const L=[l(depth/2),eaves+rise,-depth/2],R=[r(depth/2),eaves+rise,-depth/2]
  roofPlanes(s,{faces:[...roofField([A,B,R,L]),...roofField([L,R,C,D])],colour:cover,thickness:.099})
  s.beam(...L,...R,.14,cover)
  for(const [peak,end] of [[L,l(depth)+half],[R,r(depth)-half]])
    s.gable(peak[0],eaves,peak[2],.153,rise,Math.hypot(end,depth),wall,-Math.atan2(end,depth))
  return {model,front:f,rear,ridge:R[0]}
}

function ebbesBreweryApproach(district,id){
  const bay=shop(district,id,north,2,13,7.02,2.28,render('#d3c2a0'),slate,
    {tint:'#59392e',entry:1,trade:'confectioner',lights:3,return:'splay'})
  bay.bay({id:'oriel',x:0,width:3.69,frontWidth:2.436,projection:.614,lights:2,columns:2,rows:4,
    y:5.153,height:1.961,base:3.812,top:6.468,brackets:true,surround:paint,trim:paint})
}

function attic(f,eaves,width,rise,depth,wall,cover,z=.166){
  const g=crossGable(f,'gable',{x:0,eaves,width,rise,depth,z,wall,cover,coping:oak})
  light(g,'loft',0,eaves+.904,Math.min(width*.337,1.374),1.085,2,3,oak,'casement')
}
function upper(f,x,y,width,height,head,lights=3){
  light(f,'sash-'+x+'-'+y,x,y,width,height,lights)
  const top=y+height/2
  if(head===red)brickHead(f,x,top+.026,width)
  else if(head)f.box(x,top+.116,.072,width+.298,.171,.231,head)
}
function sillBand(f,y){
  f.moulding({y,colour:stone,profile:[[0,-.087],[.124,-.087],[.151,-.034],[.151,.05],[0,.096]]})
}

// POX0108237 looks south along the lower pair of shop windows, the
// blocked front and the steep gable behind the projecting bay. The
// division of the earlier directory trades is less certain than the
// form of this group, so the small fascias remain unlettered.
function ebbesNorthShops(district){
  const first=shop(district,'pembroke-street/north-gable',north,0,12.128,6.56,2.31,lime,tile,
    {tint:oak,entry:-1,trade:'barber',return:'square',lights:2,shelves:1})
  upper(first,0,5.118,1.911,1.727,oak,4)
  attic(first,6.56,first.w,3.01,7.14,lime,tile)
  const second=shop(district,'pembroke-street/north-counter',north,1,10.5,9.57,2.37,stock,slate,
    {tint:green,entry:1,trade:'jars',lights:3})
  for(const x of [-.969,.969]){
    upper(second,x,5.057,1.111,1.814,red)
    upper(second,x,7.997,1.033,1.444,red,2)
  }
  sillBand(second,6.586)
  const fourth=shop(district,'pembroke-street/steep-gable',north,3,13.792,9.44,2.463,lime,tile,
    {tint:iron,entry:-1,style:'iron',lights:2,return:'square'})
  for(const k of sides){
    upper(fourth,k*1.081,5.215,1.255,1.846,stone,2)
    upper(fourth,k*1.081,8.046,1.164,1.458,null,2)
  }
  attic(fourth,9.44,fourth.w,3.58,7.52,lime,tile)
  const fifth=shop(district,'pembroke-street/brick-shop',north,4,13.859,8.55,2.303,red,slate,
    {tint:green,entry:1,trade:'dairy',lights:3,awning:true})
  for(const k of sides){
    upper(fifth,k*.983,4.961,1.121,1.707,red)
    upper(fifth,k*.983,7.361,1.036,1.268,red,2)
  }
  const sixth=shop(district,'pembroke-street/short-gable',north,5,14.6,6.47,2.87,stucco,tile,
    {tint:oak,entry:-1,lights:3,shuttered:true,return:'square'})
  for(const x of [-1.06,1.06])upper(sixth,x,5.017,1.232,1.736,oak)
  attic(sixth,6.47,sixth.w,3.316,7.613,stucco,tile)
}

function ebbesGateShops(district){
  const last=shop(district,'pembroke-street/gate-north',north,6,16.3,9.42,2.27,stock,slate,
    {tint:oak,trade:'chair',entry:0,lodging:true,lights:3,return:'square'})
  for(const x of [-3.163,0,3.163]){
    upper(last,x,5.24,1.503,1.914,red)
    upper(last,x,7.982,1.353,1.517,red)
  }
  sillBand(last,6.704)
  last.box(0,9.549,-.062,last.w,.694,.363,stock)
  last.box(0,9.923,-.071,last.w+.099,.115,.461,stone)
  // The long south cheek looks into the brewery. Keep it blind,
  // including the part above the open gate leaves.
  const plain=shop(district,'pembroke-street/gate-south',south,0,15.6,6.21,2.971,lime,slate,
    {tint:green,entry:1,return:'splay',lights:3,awning:true})
  for(const x of [-1.394,1.394])upper(plain,x,4.942,1.372,1.627,iron)
  const dormer=crossGable(plain,'dormer',{x:.34,eaves:8.023,rise:1.107,width:2.155,depth:5.393,
    wall:lime,cover:slate,coping:paint,base:6.639,z:-.808})
  light(dormer,'attic',0,7.38,1.598,1.072,3,3,paint,'casement')
  for(const k of sides)plain.box(.34+k*1.005,7.283,-3.251,.139,1.467,4.83,lime)
  const broad=shop(district,'pembroke-street/south-bays',south,1,15.4,9.19,2.27,render('#c8b69a'),slate,
    {tint:iron,style:'oak',trade:'chair',entry:0,lights:3,awning:true,return:'bow'})
  for(const k of sides){
    broad.bay({id:'sitting-'+k,x:k*2.556,projection:.512,width:3.311,frontWidth:2.192,
      lights:2,columns:2,rows:4,y:5.149,height:1.937,base:3.857,top:6.382,trim:paint,surround:paint,brackets:true})
    for(const j of sides)upper(broad,k*2.556+j*1.071,7.778,1.32,1.534,stone,2)
  }
  const end=shop(district,'pembroke-street/blenheim-neighbour',south,2,12.4,7.3,2.28,stock,tile,
    {tint:'#57362a',entry:-1,trade:'boots',lights:4,awning:true})
  for(const x of [-1.586,1.586])upper(end,x,5.303,1.472,1.974,red)
  attic(end,7.3,end.w,3.588,6.937,stock,tile)
}

// Separate narrow stores follow the retained Queen Street tails. Leave
// the brewery turning court between these backs and the covered dock.
function ebbesBacks(district){
  service(district,'pembroke-street/north-store',[210.29,384.388],[211.4,389],2.72,4.32,1.12,2,true,ebbes)
  service(district,'pembroke-street/workroom',[215.216,384.09],[217.566,393.965],2.2,4.86,.916,3,false,ebbes)
  service(district,'pembroke-street/long-rooms',[219.73,382.897],[222.88,396],6.93,7.14,2.04,5,true,ebbes)
  service(district,'pembroke-street/yard-end',[215.837,398.81],[221.26,397.58],3.902,4.39,1.71,2,true,ebbes)
}

export {pembrokeRepository,pembrokeJetties,pembrokeYards,
  ebbesNorthShops,ebbesBreweryApproach,ebbesGateShops,ebbesBacks}
