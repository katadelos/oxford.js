import {chequersHead} from './chequersHead.js'
import {boffin} from './queenBoffin.js'
import {marketVaults} from './marketVaults.js'
import {lodgingHouse} from './sheafPassage.js'
import {crossRoofs,southFloors} from './highWheatsheaf.js'
import {alfredBack,depository,fosterReturn,shopIronwork} from './highAlfred.js'
import {francis} from './highFrancis.js'
import {facingDepth} from '../../core/facade.js'
import {webberDress,crown} from './marketJoinery.js'
import {backElevation} from './marketHigh.js'
import {marketSlate} from './marketPassage.js'
import {site} from '../../core/site.js'

import {building} from '../../architecture/building.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {Color} from 'three'
import {face,pi,sides} from '../../architecture/range.js'
import {shopAlphabet,shopHeight} from '../../architecture/shopfront.js'
import {storeyLight} from '../../architecture/streetHouse.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {wyatt,caseDepth,postBoysPair} from './carfaxShops.js'

// The High in 1909. Stephanie Jenkins, Oxford History, The High Nos 1–18:
// Mowbray replaced Standen at No. 9 this year, Johnson and Bradbury share
// No. 13 and Slatter & Rose have moved to 16. Shop displays are inferred.
export const cream='#e1d4b8',stone='#c3ad89',dark='#34302a',gilt='#e6ca86',slate='#505157'
export const wood={kind:'sash',lights:2,rows:4,trim:cream,sill:stone}
export const marketSource='Oxford History, Covered Market, 1904 photograph and Matthison c.1903. OS city plate.'
const bankSource='Oxford History, 120–122 High Street, Jackson’s Oxford Journal, 19 Oct 1867 and 2018 elevation. NHLE 1047258. Street View July 2026, porch, traceried lights, attic gables and turret.'

// Every frontage, including those looking north, is authored left to right
// from the street. Projected lights have their own plane at the bay front.
export function pediment(s,x,y,z,w,h,c){
  s.gable(x,y,z,.24,h,w,c,pi/2)
  for(const d of sides)s.beam(x+d*w/2,y,z+.13,x,y+h,z+.13,.19,cream)
  s.box(x,y,z,w+.18,.19,.44,cream)
}

function cornerReturn(b,f,{depth,corner:k,shop,returnSign}){
  const bank=shop.trade==='bank'
  const g=b.elevation('return',face(f,k*f.w/2,-depth/2,k*pi/2),{width:depth,skin:true})
  const n=Math.round(depth/3)
  for(let j=0;j<n;j++){
    const x=depth*((j+.5)/n-.5)
    for(const [i,y] of (bank?[1.95,5.55,8.55]:[5.55,8.55,11.35]).entries()){
      g.opening({...wood,id:'floor-'+(i+1)+'-'+(j+1),x,y,width:1.13,height:i?1.52:1.97,
        ...(bank?{kind:i?'square':'pointed',rows:3,bars:1,trim:stone}:{})})
    }
    if(!bank){
      g.opening({id:'display-'+(j+1),kind:'fixed',x,y:1.81,width:2.27,height:2.46,lights:4,rows:3,trim:cream})
    }
  }
  for(const y of [3.88,6.91,9.88])g.box(0,y,.11,depth,.18,.39,cream)
  if(returnSign)g.sign(returnSign,0,3.4,.19,depth-.33,.58,shop.tint,gilt,0,
    {font:shop.font??shopAlphabet(shop.name),style:shop.style})
}

function upperFloors(b,f,plot){
  if(plot.id==='high-street/143')return wyatt(b,f,plot)
  if(plot.id==='high-street/139'||plot.id==='high-street/140')return postBoysPair(f,plot)
  const {levels:floors,bays,eaves:h,wall,paired,webber,gables,market,shop}=plot,w=f.w
  for(const y of [3.94,h-.2,h+.12])f.box(0,y,.12,w,.18,.42,cream)
  if(!paired){
    f.box(0,h+.31,0,w,.44,.33,wall)
    f.box(0,h+.56,0,w,.1,.46,cream)
  }
  if(plot.corner)cornerReturn(b,f,plot)
  if(plot.roofPediment)pediment(f,0,h+.56,0,w*.61,1.19,stone)
  if(plot.firstPediment)pediment(f,0,6.8,.22,2.31,.57,stone)
  if(webber){
    for(const k of sides){
      for(let i=0;i<19;i++)f.box(k*(w/2-.21),4.18+i*.46,.11,i%2?.46:.72,.39,.29,cream)
      const x=k*w*.241
      f.bay({id:k<0?'left':'right',x,width:3,projection:.84,lights:3,surround:cream,brackets:true,
        tiers:[5.56,8.51].map(y=>({y,height:2.02}))})
    }
    webberDress(f)
  }
  if(market)crown(f,0,h-.168,.095,w,true)
  if(gables){
    const n=gables
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),rise=paired?3.21:w/n*.58
      pediment(f,x,h+.28,0,w/n,rise,wall)
      for(const k of sides)f.beam(x+k*w/(2*n),h+.3,.32,x,h+rise+.31,.32,.185,dark)
      if(gables===1)for(const k of sides){
        for(const r of [.24,.53,.81])f.beam(x,h+rise*r,.19,x+w*k*(1-r)*.29,h+rise*(r+.1),.19,.14,dark)
      }
    }
    for(const y of gables===2?[3.86,h+.28]:[3.89,6.91,9.86,h+.31])f.box(0,y,.19,w,.19,.21,dark)
    for(const k of sides)f.box(k*(w/2-.13),(h+3.88)/2,.148,.19,h-3.88,.21,dark)
    if(gables===1&&!paired)f.box(0,h+1.63,.13,.18,2.83,.22,dark)
    if(paired)f.bay({id:'attic',x:0,y:h+.71,width:2.17,height:1.07,projection:.49,lights:4,
      joinery:'casement',rows:2,trim:dark,surround:dark,brackets:true})
  }
  if(plot.dormers){
    for(let k=-1;k<=1;k++){
      const x=k*w*.33
      f.box(x,h+1.11,-1.03,1.51,1.73,1.67,wall)
      const g=b.elevation('dormer-'+(k+2),face(f,x,-.195),{width:1.51,base:h+.245,top:h+1.975})
      g.opening({...wood,id:'light',x:0,y:h+1.12,width:1.12,height:1.3,rows:2})
      pediment(f,x,h+1.99,-.19,1.69,.76,slate)
    }
  }
  if(plot.dentils)for(let j=0;j<12;j++)f.box((j-5.5)*w/12,h-.37,.31,.17,.34,.36,cream)
  if(plot.hangingSign){
    const x=-w*.31
    f.box(x,4.52,.99,.073,.075,1.99,dark)
    for(const k of sides)f.sign(plot.hangingSign,x+k*.06,3.84,1.4,1.01,.76,shop.tint,gilt,k*pi/2)
    f.box(x,4.23,1.4,.055,.58,.055,dark)
  }
  if(plot.oriels){
    const tiers=Array.from({length:plot.oriels},(_,i)=>({y:Math.min(5.57+i*2.95,h-1.27),height:1.99}))
    f.bay({id:'oriel',x:0,width:paired?Math.min(w-.5,3.29):2.38,projection:.81,brackets:true,tiers,
      lights:paired?4:3,joinery:gables?'casement':'sash',rows:2,trim:gables?dark:cream,surround:gables?dark:stone})
  }
  for(let row=0;row<floors;row++){
    const height=row?1.52:1.97,y=Math.min(5.57+row*2.95,h-height/2-.32)
    if(webber&&row<2)continue
    for(let k=0;k<bays;k++){
      if(row<plot.oriels&&k===(bays-1)/2)continue
      const x=w*((k+.5)/bays-.5)
      if(plot.upperAwning&&row===0)shopBlind(f,{id:'window-blind-'+k,x,width:1.81,
        head:[6.747,.154],rail:[4.893,1.524],pivot:[4.445,.049],drop:.104})
      const width=paired?Math.min(w-.82,3.34):plot.lightWidth??1.13
      const lights=paired?4:market?3:plot.lights??2
      storeyLight(f,row,k,{...wood,x,y,width,height,lights,
        kind:paired?'casement':'sash',rows:paired?2:4})
      f.box(x,y+height/2+.087,.055,width+.29,.17,.162,market?cream:stone)
    }
  }
}

// The long stacks sit across the pitch. Retain the six metre station
// from the street and fold the lead over the ridge where it crosses
// the breast. Flaunching, offsets and flue sections are inferred.
function shopRoof(s,w,d,h,rise,wall,marketStation){
  const openings=[]
  for(const k of sides){
    const x=k*(w/2-.43)
    const fit=roofStack(s,{x,z:-6,yaw:pi/2,width:1.43,depth:.72,flues:3,
      base:h-.25,shoulder:h+.24,sill:h+1.98,top:h+2.64,colour:new Color('#96573d')})
    openings.push({...fit,apron:.068,upstand:.143})
    s.flue(x,h+3.58,-6)
    s.gable(k*(w/2-.096),h,-d/2,.2,rise,d,wall)
  }
  if(marketStation!==undefined)return marketSlate(s,marketStation,w,d,h,rise,openings)
  roofPlanes(s,{wings:[{width:w+.12,depth:d+.21,y:h+.042,z:-d/2,rise}],
    thickness:.142,openings,colour:slate})
}

export function emitPremises({site:location,offset,width:w,depth:d,plot}){
  const frame=site(...location)
  const s=offset?face(frame,...offset):frame
  const {id,shop:tenant,levels,bays,eaves:h,wall,recess=0}=plot,rise=plot.rise??d*.132
  if(id==='high-street/131'||id==='high-street/132'||id==='high-street/chequers-passage')return chequersHead(s,w,plot)
  if(plot.paired)return lodgingHouse(s,w,plot)
  if(id==='queen-street/boffin')return boffin(s,w,d)
  if(id==='high-street/134')return marketVaults(s,w,d,plot)
  const source=plot.webber?'Oxford History 10–12, Jackson’s Oxford Journal 13 Oct 1883, large centre plate and added storey. OS city plate.':
    plot.francis?bankSource:plot.market?marketSource+' Frith 1907, Slatter & Rose.':
    'OS city plate. Oxford History, The High, '+id.slice('high-street/'.length)+' High Street, occupier table.'+
    (plot.south&&recess?' Bellamy, POX0103632 (1900), sash arrangement.':
      plot.south?' July 2026 Street View for surviving opening groups.':'')
  const b=building(s,{...plot,period:plot.city?1907:1909,source:source+(plot.plate?' '+plot.plate:''),
    inferred:'Apportioned plot widths, storey heights, colours, stock and rear joinery.',
    width:w,depth:d,base:-.7,storeys:levels+1,tenant:tenant.name,roof:{kind:'pitched',rise,cover:slate}})
  // At the narrow flags east of Alfred Street the showcases sit beneath
  // the first floor. Recess their backing and the actual collision together.
  // Cut the wall on both storeys of the overhang. At the bank and
  // Foster’s the return also has its own full-depth window reveals.
  const end=plot.corner??0,side=end?facingDepth:0
  function core(base,top,inset,edge=side){
    const start=inset+facingDepth
    const back=d-(plot.city||plot.rearWindows?facingDepth:0)
    s.box(-end*edge/2,(base+top)/2,-(back+start)/2,w-edge,top-base,back-start,wall)
  }
  if(id==='high-street/143'){
    core(-.7,shopHeight,0,caseDepth)
    core(shopHeight,h,0)
  }else if(recess){
    core(-.7,3.86,recess)
    core(3.86,h,0)
  }else core(-.7,h,0)
  s.block(0,-(d+recess)/2,w,d-recess)
  if(plot.city)alfredBack(b,s,w,plot)
  else if(plot.south&&plot.gables)crossRoofs({...s,w},plot)
  else shopRoof(s,w,d,h,rise,wall,plot.market?offset[0]:undefined)
  if(plot.rearWindows)backElevation(b,s,0,-d,w,h,plot.market||plot.webber?4.51:0)
  const f=b.elevation('front',s,{skin:true,base:recess?3.86:-.7})
  if(plot.south&&plot.gables&&!plot.city)for(const k of sides){
    const x=k*(w/2-.43)
    s.box(x,h+1.34,-6,.72,3.15,1.43,'#96573d')
    s.box(x,h+2.94,-6,.84,.19,1.54,stone)
    for(const z of [-6.42,-6,-5.58])s.cyl(x,h+3.28,z,.109,.143,.6,'#ac6547',8)
    s.flue(x,h+3.58,-6)
  }
  const shopFront=recess?b.elevation('shop',face(s,0,-recess),{top:3.86,skin:true}):f
  if(plot.francis)return francis(b,f,plot,shopFront)
  if(plot.south){
    southFloors(b,f,plot)
    if(plot.id==='high-street/124'||plot.id==='high-street/125')shopIronwork(f,plot)
    if(plot.id==='high-street/116')depository(f)
    if(plot.id==='high-street/123')fosterReturn(b,f,plot)
    else if(plot.corner)cornerReturn(b,f,plot)
  }else upperFloors(b,f,plot)
  if(id!=='high-street/139')shopFront.shop(tenant)
}
