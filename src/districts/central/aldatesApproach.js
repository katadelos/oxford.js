import {mitredRange} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {run,pitch,stack,sides,trim,oak,slate,iron} from '../../architecture/range.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {throughRange} from '../../architecture/passage.js'
import {portals} from '../../architecture/portal.js'

const stone=material('rubble','#c4b292'),ash=material('ashlar','#c9b694')
const plaster=material('render','#ded1ba'),brick=material('brick','#995540'),timber=material('wood','#514943')
const pale='#decda9',green='#28473b'
const source='OS 25-inch college plate and OS 1876, Graham, Oxoniensia 84 (2019), fig. 5. '
const west='Kelly’s Oxfordshire p.222, Oxford Heritage Walks 5 pp.10–17.'
const east='Graham figs.5,8 (Henry Minn 1910, Bodl. G.A. Oxon a.64 p.120), pp.116,120. Kelly’s Oxfordshire p.222.'
const portal=portals({stone:'#baac91',trim:pale})

function plot(id,from,to,depth,eaves,rise,wall,reference,extra={}){
  return {id:'aldates-approach/'+id,period:1907,from,to,depth,eaves,wall,source:source+reference,
    inferred:'Rear openings, joinery colours, stack positions and lost shop fittings.',
    roof:{kind:'pitched',rise,cover:slate},...extra}
}
function sash(f,id,x,y,width=1.26,height=1.81){
  f.opening({id,kind:'sash',x,y,width,height,lights:3,rows:4})
}
function gable(f,id,x,width,eaves,rise,depth,wall,z=.04){
  return crossGable(f,id,{x,width,eaves,rise,depth,wall,cover:slate,z,coping:wall===plaster?oak:pale})
}
function through(site,height,width,x=0){
  const s=run(...site.from,...site.to)
  const {ends}=throughRange(s,site,{id:'passage',x,height,width,lintel:pale})
  pitch(s,0,site.eaves,-site.depth/2,s.w,site.depth,site.roof.rise,slate,site.wall)
  return ends
}

function grocer(){
  const evidence='NHLE 1047154 and Street View, July 2026. Six upper lights and two timber dormers at 82. Five-light oriel and one gable at 83.'
  const from=[405,675],joint=[404.4,666],to=[404,659]
  const [street,back]=through(plot('82',from,joint,12,6.33,3.16,stone,evidence,{
    inferred:'Lower six lights follow the later replacement beneath the surviving cornice. Passage open, gate position uncertain.'}),2.94,1.68,3.31)
  const f=street.upper
  portal(f,{x:3.31,width:1.68,height:2.94,spring:2.01,depth:12})
  stoneLight(street.flanks[-1],'lower',.12,1.84,4.83,1.88,6)
  stoneLight(f,'upper',-1.12,4.79,4.68,1.67,6)
  stoneLight(f,'stair',3.31,4.75,.59,1.19,1,0)
  for(const x of [-2.93,2.58]){
    const dormer=crossGable(f,'dormer-'+x,{x,width:2.72,eaves:8.37,base:6.33,rise:1.49,depth:6.03,
      wall:plaster,cover:slate,coping:oak,z:.11})
    for(const k of sides){
      const cheek=6*2.04/3.16+.11
      dormer.box(k*1.29,7.35,-cheek/2,.14,2.04,cheek,plaster)
    }
    dormer.opening({id:'light',x:0,y:7.71,kind:'casement',lights:3,rows:4,width:1.62,height:1.07})
    for(const k of sides)dormer.beam(k*.79,6.46,.03,k*.79,7.01,.32,.123,oak)
    sash(back.upper,'upper-'+x,x,4.83)
  }
  for(const k of sides)f.box(4.27,9.25,-6+k*.58,.74,4.33,.74,brick,Math.PI/4)
  const {front,rear}=streetRange(plot('83',joint,to,12,6.33,3.16,stone,evidence,{
    inferred:'1907 provision shop. Display contents and red-painted joinery conjectural.'}))
  gable(front,'street-gable',0,front.w,6.33,3.16,6,plaster,.99)
  front.bay({id:'oriel',x:0,width:front.w-.37,frontWidth:4.99,projection:1,
    joinery:'square',lights:5,rows:4,y:5.21,height:1.56,base:3.62,top:6.33,surround:ash})
  front.shop({id:'provisions',entry:1,tint:'#80372b',trade:'jars'})
  for(const k of sides)for(const y of [1.76,4.77])sash(rear,'rear-'+k+'-'+y,1.71*k,y)
}

function almshouses(){
  const {front,rear,ends}=streetRange(plot('almshouses',[392.13,563.03],[388.93,524.68],8.75,7.19,4.42,ash,
    west+' Underwood, 1834, before the link to the Master’s Lodgings.',{gableEnds:sides}))
  // Distances south of the north corner, including the stair lights.
  for(const [d,lower,upper] of [
    [1.57,0,1],[4.12,2,0],[7.07,2,2],[9.4,0,1],[11.15,2,2],
    [12.82,0,1],[15.2,2,2],[18.34,1,1],[20.27,0,1],[22.24,2,1],
    [24.81,2,2],[28.26,2,2],[31.86,1,2],[34.8,0,2]
  ]){
    const x=front.w/2-d
    if(lower)stoneLight(front,'lower-'+d,x,2.02,.676*lower,1.52,lower,0)
    if(upper)stoneLight(front,'upper-'+d,x,5.56,.658*upper,1.41,upper,0)
  }
  for(const f of [front,rear]){
    for(const y of [.33,3.84,7.09])f.course({y,height:.162,depth:.36,material:y===7.09?trim:stone})
    f.box(0,7.205,.194,f.w,.105,.212,iron)
  }
  for(const x of [-15.02,14.89]){
    stoneLight(gable(front,'gable-'+x,x,7.26,7.19,4.42,4.45,ash),'attic',0,8.52,1.32,1.25,2,0)
  }
  for(const x of [-12.36,.09,8.93]){
    front.cyl(x,3.57,.23,.067,.067,7.21,iron)
    for(const y of [.53,3.86,6.65])front.box(x,y,.234,.22,.123,.154,iron)
  }
  for(const x of [-15.02,9.58]){
    front.door({id:'entry-'+x,x,sill:.22,width:1.54,height:2.63,kind:'boarded',paint:oak})
    for(const k of sides)front.beam(x+k*.88,2.76,.23,x,3.21,.23,.201,trim)
    front.box(x,3.24,.22,2.33,.147,.49,trim)
    front.box(x,.11,.21,1.91,.22,.48,stone)
  }
  for(let i=0;i<6;i++)for(const y of [1.93,5.47])stoneLight(rear,'light-'+i+'-'+y,i*3.65-1.86,y,1.41,1.63,2,0)
  for(const x of [-13.71,5.54]){
    front.cyl(x,12.15,-4.38,.34,.46,2.84,stone)
    for(const y of [12.95,13.49])front.cyl(x,y,-4.38,.51,.51,.17,trim)
  }
  for(const j of sides){
    const f=ends[j]
    for(const k of sides){
      f.beam(k*f.w/2,7.2,.15,0,11.62,.15,.24,trim)
      stoneLight(f,'upper-'+k,k*1.68,5.36,1.26,1.59,2,0)
      if(j>0||k>0)stoneLight(f,'lower-'+k,k*1.68,1.97,1.26,1.57,2,0)
    }
    stoneLight(f,'attic',0,8.69,1.14,1.17,2,0)
  }
}

function lintelled(site,height,levels){
  const w=Math.hypot(site.to[0]-site.from[0],site.to[1]-site.from[1])
  const ends=through(site,height,w-.48)
  for(const end of ends)for(const y of levels)sash(end.upper,'light-'+y,0,y)
}

function westSide(){
  const a=[392.42,568.73],b=[394.64,582.73],c=[395.88,592.79],d=[396.31,596.94]
  const e=[397.03,603.47],f=[397.88,613.37],g=[398.85,626.32]
  const old=streetRange(plot('92-93',b,a,9.04,6.68,2.82,plaster,west))
  old.front.shop({id:'furniture',trade:'chair',tint:oak,entry:0})
  for(const x of [-4.8,-1.65,1.65,4.8]){
    sash(old.front,'upper-'+x,x,4.94,1.43,1.89)
    sash(old.rear,'rear-'+x,x,4.94)
  }
  for(const x of [-3.29,3.29])sash(gable(old.front,'gable-'+x,x,6.28,6.68,3.17,4.63,plaster),'attic',0,7.63,1.11,1.26)
  const {front,rear}=streetRange(plot('91',c,b,10.44,6.65,4.06,timber,west))
  for(const x of [-2.49,2.49]){
    sash(gable(front,'gable-'+x,x,4.97,6.65,4.06,5.3,timber),'attic',0,7.68,1,1.43)
    for(const k of sides)sash(front,'upper-'+x+'-'+k,x+k*1.11,4.91,1.14,1.81)
    front.door({id:'door-'+x,x:x-Math.sign(x)*1.51,width:1.12,height:2.53})
    stoneLight(front,'lower-'+x,x+Math.sign(x)*.64,1.71,2.42,1.59,3,0)
    for(const y of [1.77,4.89])sash(rear,'light-'+x+'-'+y,x,y)
  }
  lintelled(plot('jobmaster',d,c,9.23,6.49,2.51,brick,west),3.41,[4.94])
  for(const site of [plot('90',e,d,12.33,9.43,1.24,plaster,west),plot('89',f,e,12.62,9.88,2.16,plaster,west)]){
    const {front,rear}=streetRange(site)
    front.box(0,9.89,.03,front.w,.88,.37,plaster)
    front.box(0,10.38,.05,front.w,.18,.58,trim)
    for(const y of [3.19,6.51])front.box(0,y,.1,front.w,.19,.31,stone)
    for(const i of [-1,0,1]){
      const x=i*front.w*.314
      for(const y of [4.91,8.21]){
        sash(front,'floor-'+i+'-'+y,x,y,1.28,1.94)
        sash(rear,'floor-'+i+'-'+y,x,y)
      }
      if(i)sash(front,'lower-'+i,x,1.86,1.31,2.07)
      else front.door({id:'entry',width:1.27,height:2.53,fanlight:'square',fanHeight:.39})
    }
    stack(front,front.w/2-.84,site.eaves+site.roof.rise,-site.depth/2,3,brick)
  }
  const eightyEight=streetRange(plot('88',g,f,12.77,9.72,3.39,ash,west+' NHLE 1047156.',{gableEnds:[-1]}))
  const main=eightyEight.front
  for(const k of sides){
    const x=k*3.19
    stoneLight(gable(main,'gable-'+k,x,6.51,9.72,3.67,6.38,ash),'attic',0,10.81,1.81,1.43,3,0)
    if(k===1){
      main.bay({id:'castellated',x,width:4.42,frontWidth:4.42,projection:1.43,lights:4,joinery:'square',
        tiers:[{y:2.21,height:2.18},{y:5.32,height:2.18}],base:-.3,top:7.24,surround:ash})
      for(let j=-3;j<=3;j++)main.box(x+j*.66,7.47,1.24,.37,.47,.38,trim)
      main.obstacle(x,.72,4.42,1.43)
    }else for(const y of [2.21,5.32])sash(main,'lower-'+y,x,y,1.84,2.17)
    sash(main,'upper-'+k,x,8.41,1.46,1.43)
  }
  main.door({id:'entry',sill:.51,width:1.43,height:2.51})
  for(const y of [5.36,8.41])sash(main,'stair-'+y,0,y,1.21,1.62)
  for(let j=0;j<4;j++)main.box(0,.075+j*.13,1.22-j*.29,2.07,.15,.51,stone)
  for(const x of [-4.1,0,4.1])for(const y of [2.21,5.32,8.41])sash(eightyEight.ends[-1],'light-'+x+'-'+y,x,y,1.34,1.67)
  const bay=streetRange(plot('85',[402.76,648.1],[402.47,643.03],12.08,9.13,2.24,plaster,west)).front
  bay.door({id:'entry',x:-1.43,width:1.03,height:2.51})
  sash(bay,'lower',.77,1.73,1.72,1.84)
  bay.bay({id:'oriel',x:0,y:4.98,height:2.07,width:3.43,frontWidth:2.51,projection:.91,
    lights:3,rows:4,brackets:true,surround:timber})
  for(const k of sides)sash(bay,'upper-'+k,k*1.11,7.88,1.16,1.65)
  const shop=streetRange(plot('84',[404,659],[403.46,652.12],11.99,11.54,1.36,plaster,west)).front
  shop.shop({id:'ironmonger',entry:-1,tint:iron})
  for(const [i,y] of [4.84,7.69,10.27].entries()){
    shop.opening({id:'sashes-'+i,x:0,y,width:i===2?2.77:3.53,height:i===2?1.42:1.94,lights:i===2?4:6,kind:'sash'})
    shop.box(0,y+(i===2?.84:1.1),.08,i===2?3.08:3.81,.14,.33,trim)
  }
  shop.box(0,11.71,0,shop.w+.09,.57,.45,plaster)
}

function eastSide(){
  const stores=streetRange(plot('stores',[414.1,596.9],[416.73,620.88],9.2,6.22,3.32,stone,east,{gableEnds:[-1]}))
  for(let j=-3;j<=3;j++){
    const x=j*3.24
    stoneLight(stores.front,'loft-'+j,x,4.73,1.19,1.31,2,0)
    if(Math.abs(j)===2)stores.front.door({id:'store-'+j,x,width:2.98,height:3.14,paired:true,kind:'boarded'})
    else stoneLight(stores.front,'lower-'+j,x,1.85,1.57,1.46,2,0)
    stoneLight(stores.rear,'loft-'+j,x,4.73,1.19,1.31,2,0)
  }
  for(const y of [2.04,5.07])for(const k of sides)stoneLight(stores.ends[-1],'yard-'+k+'-'+y,2.29*k,y,1.56,1.63,2,0)
  const dragon=streetRange(plot('dragon',[416.73,620.88],[417.55,632.83],9.37,9.35,2.47,plaster,east))
  for(const x of [-3.82,0,3.82])for(const y of [4.95,7.96]){
    sash(dragon.front,'upper-'+x+'-'+y,x,y,1.47,1.93)
    sash(dragon.rear,'upper-'+x+'-'+y,x,y)
  }
  dragon.front.shop({id:'bar',trade:'pub',name:'GREEN DRAGON',entry:0,tint:green})
  for(const k of sides)stack(dragon.front,k*4.79,11.23,-4.76,3,brick)
  const start=z=>[417.89+(z-636.34)*.14,z]
  lintelled(plot('inn-yard',[417.55,632.83],start(636.34),8.39,8.96,2.43,plaster,east),3.54,[4.92,7.67])
  lintelled(plot('arch',start(653.61),start(657.42),6.24,7.06,2.41,brick,east),3.81,[5.46])
  for(const [id,z,Z,h,wall,tint,trade] of [
    ['stables',636.34,642.16,8.78,brick,green],['dining',642.16,648.37,9.63,plaster,oak],
    ['saddler',648.37,653.61,8.96,stone,iron,'saddles'],['chemist',657.42,663.24,9.12,brick,green,'drugs'],
    ['wheatsheaf',663.24,672.64,9.46,plaster,oak,'pub'],['house',672.64,680,7.14,brick,iron]
  ]){
    const depth=427.1-start(Z)[0]
    const {front,rear}=streetRange(plot(id,start(z),Z===680?[424,680]:start(Z),depth,h,2.42,wall,east,{
      inferred:'Openings, colours and fittings south of No.10 from trade order and distant view.'}))
    front.shop({id:'shop',entry:-1,tint,trade})
    for(const k of sides){
      const x=k*front.w*.25
      sash(front,'lower-'+k,x,4.97)
      sash(rear,'lower-'+k,x,4.97)
      if(h>8){
        sash(front,'upper-'+k,x,h-1.32,1.21,1.53)
        sash(rear,'upper-'+k,x,h-1.32,1.11,1.46)
      }
      if(h<9)gable(front,'gable-'+k,x,front.w*.49,h,1.74,depth/2,wall)
    }
    stack(front,front.w*.32,h+2.12,-depth/2,2,brick)
  }
}

function pembrokeCorner(){
  const refs='Oxford Heritage Walks 6 pp.53–55. Lost shop divisions estimated before rebuilding.'
  // Shallow houses between Ledenporch Hall and the chamfer. The
  // eastern return clears the low postal courtyard at the rear.
  const divisions=[[342.32,468.46],[347.34,469],[353.64,469.49],[359.81,470.02],[367.51,470.74]]
  for(const [i,h] of [8.37,7.23,7.88,8.41].entries()){
    const wall=i===2?ash:brick
    const {front,rear}=streetRange(plot('pembroke-'+(i+1),divisions[i],divisions[i+1],
      i===2?4.47:6.21,h,2.19,wall,refs,{roof:{rise:2.19,cover:'#855141'}}))
    for(const k of sides){
      sash(front,'street-'+k,k*1.28,h-1.48,1.15,1.59)
      sash(rear,'rear-'+k,k*1.28,h-1.48,1.05,1.44)
    }
    front.door({id:'entry',x:1.28,width:1.09,height:2.26,fanlight:'square',fanHeight:.32,paint:oak})
    sash(front,'room',-1.28,1.64,1.39,1.77)
    stack(front,-1.83,h+2.27,i===2?-2.23:-3.1,2,brick)
  }
  for(const [id,from,to,wall,h,bays] of [
    ['black',[373.3,453.1],[371.55,448.4],timber,11.45,1],
    ['shops',[375.6,459],[373.3,453.1],plaster,9.48,2]
  ]){
    const {front,rear}=streetRange(plot(id,from,to,12,h,2.17,wall,refs))
    front.shop({id:'shop',tint:bays===1?iron:green,entry:-1})
    for(let i=0;i<bays;i++)for(let j=0;j<(bays===1?3:2);j++){
      const x=bays===1?0:(i-.5)*front.w/2,y=4.91+j*(bays===1?2.56:2.99)
      sash(front,'street-'+i+'-'+j,x,y,bays===1?2.52:1.25,1.73)
      sash(rear,'yard-'+i+'-'+j,x,y,1.22,1.65)
    }
  }
  // Both glazed faces share one hip. The bevel of the plot follows
  // Pembroke Street back to the measured shop division at 367.51.
  const from=[380.8,472.4],to=[375.6,459],leftBoundary=[367.51,470.74]
  const depth=(13.29*13.4-1.66*5.2)/Math.hypot(13.4,5.2)
  const {front,rear,ends}=mitredRange(plot('corner',from,to,depth,10.62,2.71,ash,refs,{
    leftBoundary,leftReturn:true,rightBoundary:[364.42,463.36]}))
  for(const [f,n] of [[front,5],[ends[-1],4]]){
    f.shop({id:'shop',tint:iron,entry:0,width:f.w-.67,x:f===front?.33:-.33})
    for(let i=0;i<n;i++)for(const y of [5.35,8.67]){
      const x=f.w*((i+.5)/n-.5)
      sash(f,'window-'+i+'-'+y,x,y,1.42,2.13)
      f.box(x,y+1.18,.09,1.81,.23,.31,pale)
    }
    f.box(0,10.83,.05,f.w,.61,.46,ash)
  }
  for(const k of sides)for(const y of [5.35,8.67])sash(rear,'yard-'+k+'-'+y,k*1.86,y)
}

export function aldatesApproach(){
  pembrokeCorner()
  almshouses()
  westSide()
  grocer()
  eastSide()
}
