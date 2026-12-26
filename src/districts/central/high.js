import {crossRoofs,southFloors,passageHead} from './highWheatsheaf.js'
import {alfredRows,alfredBack,depository,fosterReturn,shopIronwork} from './highAlfred.js'
import {francis} from './highFrancis.js'
import {facingDepth} from '../../core/facade.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {webberDress,marketLunette,marketWalk,crown} from './marketJoinery.js'
import {salterBank} from './salterBank.js'
import {marketAngle,marketGrid,portals,salterBearing} from '../../survey/marketSurvey.js'
import {mitre,backElevation,passageFittings,marketRange} from './marketHigh.js'
import {carfax} from './carfax.js'
import {site} from '../../core/site.js'

import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,pi,sides} from '../../architecture/range.js'
import {shopAlphabet} from '../../architecture/shopfront.js'
import {storeyLight} from '../../architecture/streetHouse.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {gillShops,marketShops,westOfWheatsheaf} from './highShops.js'

// The High in 1909. Stephanie Jenkins, Oxford History, The High Nos 1–18:
// Mowbray replaced Standen at No. 9 this year, Johnson and Bradbury share
// No. 13 and Slatter & Rose have moved to 16. Shop displays are inferred.
export const marketHighViews=[
  ['Market Parade',419,303,330,1.78,16],
  ['Market passage',...marketGrid(portals[2],49),347.57,1.67,3],
  ['Mitre Hotel',446,297,14,1.7,13],
  ['Lloyds Bank',330,321,48,1.69,18]
]
const cream='#e1d4b8',stone='#c3ad89',dark='#34302a',gilt='#e6ca86',slate='#505157'
const wood={kind:'sash',lights:2,rows:4,trim:cream,sill:stone}
const marketSource='Oxford History, Covered Market, 1904 photograph and Matthison c.1903. OS city plate.'
const bankSource='Oxford History, 120–122 High Street, Jackson’s Oxford Journal, 19 Oct 1867 and 2018 elevation. NHLE 1047258. Street View July 2026, porch, traceried lights, attic gables and turret.'

// Every frontage, including those looking north, is authored left to right
// from the street. Projected lights have their own plane at the bay front.
function pediment(s,x,y,z,w,h,c){
  s.gable(x,y,z,.24,h,w,c,pi/2)
  for(const d of sides)s.beam(x+d*w/2,y,z+.13,x,y+h,z+.13,.19,cream)
  s.box(x,y,z,w+.18,.19,.44,cream)
}

function cornerReturn(b,f,{depth,corner:k,shop,returnSign,south}){
  const bank=shop.trade==='bank'
  const g=b.elevation('return',face(f,k*f.w/2,-depth/2,k*pi/2),{width:depth,skin:!!south})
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

function premises(s,w,plot,d=plot.depth){
  const {id,shop:tenant,levels,bays,eaves:h,wall,recess=0}=plot,rise=plot.rise??d*.132
  const source=id==='queen-street/boffin'?'OS city plate. Boffin’s corner, Queen Street.':
    plot.webber?'Oxford History 10–12, Jackson’s Oxford Journal 13 Oct 1883, large centre plate and added storey. OS city plate.':
    plot.francis?bankSource:plot.market?marketSource+' Frith 1907, Slatter & Rose.':
    'OS city plate. Oxford History, The High, '+id.slice('high-street/'.length)+' High Street, occupier table.'+
    (plot.paired?' Jackson’s Oxford Journal, 16 Oct 1897 and July 2026 elevation.':
      plot.south&&recess?' Bellamy, POX0103632 (1900), sash arrangement.':
      plot.south?' July 2026 Street View for surviving opening groups.':'')
  const b=building(s,{...plot,period:plot.city?1907:1909,source,
    inferred:'Apportioned plot widths, storey heights, colours, stock and rear joinery.',
    width:w,depth:d,base:-.7,storeys:levels+1,tenant:tenant.name,roof:{kind:'pitched',rise,cover:slate}})
  // At the narrow flags east of Alfred Street the showcases sit beneath
  // the first floor. Recess their backing and the actual collision together.
  // Cut the wall on both storeys of the overhang. At the bank and
  // Foster’s the return also has its own full-depth window reveals.
  if(plot.south){
    const end=plot.corner??0,side=end?facingDepth:0
    function core(base,top,inset){
      const start=inset+facingDepth
      const back=d-(plot.city?facingDepth:0)
      s.box(-end*side/2,(base+top)/2,-(back+start)/2,w-side,top-base,back-start,wall)
    }
    if(recess){
      core(-.7,3.86,recess)
      core(3.86,h,0)
    }else core(-.7,h,0)
  }else if(recess){
    s.box(0,(3.86+h)/2,-d/2,w,h-3.86,d,wall)
    s.box(0,1.58,-(d+recess)/2,w,4.56,d-recess,wall)
  }else s.box(0,(h-.7)/2,-d/2,w,h+.7,d,wall)
  s.block(0,-(d+recess)/2,w,d-recess)
  if(plot.city)alfredBack(b,s,w,plot)
  else if(plot.south&&plot.gables)crossRoofs({...s,w},plot)
  else pitch(s,0,h,-d/2,w,d,rise,slate,wall)
  if(plot.rearWindows)backElevation(b,s,0,-d,w,h)
  const f=b.elevation('front',s,{skin:!!plot.south,base:plot.south&&recess?3.86:-.7})
  if(!plot.city)for(const k of sides){
    const x=k*(w/2-.43)
    s.box(x,h+1.34,-6,.72,3.15,1.43,'#96573d')
    s.box(x,h+2.94,-6,.84,.19,1.54,stone)
    for(const z of [-6.42,-6,-5.58])s.cyl(x,h+3.28,z,.109,.143,.6,'#ac6547',8)
    s.flue(x,h+3.58,-6)
  }
  const shopFront=recess?b.elevation('shop',face(s,0,-recess),{top:3.86,skin:!!plot.south}):f
  if(plot.francis)return francis(b,f,plot,shopFront)
  if(plot.south){
    southFloors(b,f,plot)
    if(plot.id==='high-street/124'||plot.id==='high-street/125')shopIronwork(f,plot)
    if(plot.id==='high-street/116')depository(f)
    if(plot.id==='high-street/123')fosterReturn(b,f,plot)
    else if(plot.corner)cornerReturn(b,f,plot)
  }else upperFloors(b,f,plot)
  shopFront.shop(tenant)
}

export const highIds=[
  ...gillShops,...marketShops.flat(),...westOfWheatsheaf.flatMap(row=>row.plots),...alfredRows.flatMap(row=>row.plots)
].map(plot=>plot.id)

export function high(only){
  const structures=!only||only==='other'
  function row({from:[a,b],to:[A,B],plots},side=-1){
    const bearing=Math.atan2(B-b,A-a),length=Math.hypot(A-a,B-b)
    const total=plots.reduce((sum,plot)=>sum+plot.weight,0)
    let edge=0
    for(const plot of plots){
      const width=plot.weight
      const t=(edge+width/2)/total
      edge+=width
      if(only&&plot.id!==only)continue
      const frame=site(0,0,a+t*(A-a),b+t*(B-b),bearing+(side<0?pi:0))
      premises(frame,length*width/total,plot)
    }
  }

  // OS 25-inch city plate, including Salter’s rounded Carfax corner.
  const market=site(0,35,...marketGrid(0,35),marketAngle)
  const front=51.6, shoulder=41.8, depth=front-shoulder
  const [first]=portals
  const [a,b]=marketGrid(first-2,front)
  const bearing=salterBearing
  const yard=site(0,0,340.1,311.2,bearing)
  if(structures)salterBank(yard)
  row({from:[340.1+17.14*Math.cos(bearing),311.2+17.14*Math.sin(bearing)],to:[a,b],plots:gillShops},1)
  if(structures)workrooms(yard)
  for(const [j,plots] of marketShops.entries()){
    const start=portals[j]+2,w=(portals[j+1]-2-start)/plots.length
    plots.forEach((plot,i)=>{
      if(!only||plot.id===only)premises(face(market,start+w*(i+.5),front),w,plot,depth)
    })
  }
  const avenues=structures?portals.map(x=>face(market,x,front)):null
  if(structures)marketFront(market,front,shoulder,avenues)
  for(const line of westOfWheatsheaf)row(line)
  if(structures)wheatsheaf()
  for(const line of alfredRows)row(line)
  if(!structures)return
  marketPortals(avenues,front,depth)
  carfax()
}

function workrooms(yard){
  // Low, long workrooms behind Gill's, with a small light court between.
  const wall=material('brick','#a27155')
  for(const {front,x,...plot} of [
    {id:'high-street/workrooms/gill',x:19.46,front:-12.2,width:4,depth:5.9,eaves:6.2},
    {id:'high-street/workrooms/cleaver',x:27.91,front:-12.2,width:3.9,depth:5.6,eaves:4.3},
    {id:'high-street/workrooms/underhill',x:32.94,front:-14.4,width:6,depth:3.35,eaves:7.4},
    {id:'high-street/workrooms/king',x:39.55,front:-14.9,width:7.1,depth:4.74,eaves:7.7}
  ])marketRange(yard,{...plot,centre:[x,front-plot.depth/2],rise:plot.depth*.132,wall,
    source:'OS city sheet. Rear workshops west of the Covered Market.'})
  // Keep the light well open below the ironmonger's rear windows.
  yard.box(23.72,-.17,-15.48,4.58,.41,6.64,'#958671')
  yard.box(23.72,.82,-18.61,4.72,2.54,.26,'#a47152')
  yard.box(23.72,2.13,-18.61,4.84,.13,.37,stone)
  yard.block(23.72,-18.61,4.72,.26)
  for(const x of [21.54,22.52,23.5]){
    yard.box(x,.51,-17.85,.89,.96,.84,'#815630')
    yard.box(x,.99,-17.85,.93,.07,.9,'#a17545')
    yard.block(x,-17.85,.89,.84,false)
  }
}

function marketFront(market,front,shoulder,avenues){
  const [,,third,fourth]=portals
  mitre(market,fourth+2,front)
  passageFittings(market,portals,shoulder,front,avenues)
  // Oxford History, Market: 1904 photograph and Matthison c.1903.
  // The hotel's upper rooms continue over the two eastern shops.
  inscription(avenues[2],{text:'MITRE HOTEL',x:(fourth-third)/2,y:6.892,z:.036,height:.465,advance:1.21,colour:'#604935',range:480})
  avenues[2].gable(0,10.38,-3,6,3.71,14.78,slate,Math.PI/2)
  marketLunette(avenues[2])
}

function wheatsheaf(){
  const passage=site(0,0,422,312,Math.atan2(-5,30))
  const mouth=face(passage,1.45,0,pi)
  const inn=building(mouth,{id:'high-street/wheatsheaf',period:1909,width:2.9,depth:15,eaves:10.03,
    source:'Oxford History, 127 and 129 High Street. Jackson’s Oxford Journal, 16 Oct 1897. OS city plate.',
    inferred:'Passage height, lining and lettering.',base:3.25,wall:material('ashlar','#c7ae86')})
  const archway=inn.elevation('front',mouth,{skin:true})
  archway.part('passage',{kind:'passage',x:0,y:1.575,width:2.9,height:3.15,depth:15})
  mouth.box(0,6.64,-7.58,2.9,6.78,14.84,material('ashlar','#c7ae86'))
  mouth.box(0,3.24,-7.5,2.94,.18,15,dark)
  pitch(mouth,0,10.03,-7.5,2.9,15,1.923,slate,stone)
  for(let i=0;i<10;i++)mouth.box(0,3.233,-.116-i*1.624,2.92,.162,.178,'#5a4332')
  passageHead(archway)
}

function marketPortals(avenues,front,depth){
  const mid=-depth/2,bays=[-depth+.1,mid,-.22]
  const stonework=material('ashlar','#c9b698')
  const entrances=[
    {id:'high-street/market/avenue-1',eaves:13.19,wall:material('ashlar','#d8cfc0')},
    {id:'high-street/market/avenue-2',eaves:9.9,wall:stonework},
    {id:'high-street/market/avenue-3',eaves:9.9,wall:stonework},
    {id:'high-street/market/avenue-4',eaves:9.9,wall:stonework}
  ]
  for(const [i,s] of avenues.entries()){
    const {eaves:h,wall}=entrances[i]
    const model=building(s,{...entrances[i],period:1909,width:4,depth,
      source:marketSource,inferred:'Pier sections, vault height and rear fittings.',wall,base:3.98,roof:{kind:'pitched',rise:depth*.132}})
    const f=model.elevation('front',s)
    f.part('passage',{kind:'passage',x:0,y:1.6,width:3.29,height:3.2,depth:front-35})
    s.box(0,(h+3.98)/2,mid,4,h-3.98,depth,wall)
    pitch(s,0,h,mid,4,depth,depth*.132,slate,stone)
    s.box(0,h+.31,0,4,.44,.33,stone)
    s.box(0,h+.56,0,4,.1,.46,cream)
    for(const y of [4,h-.2,h+.13])s.box(0,y,.13,4,.18,.38,cream)
    if(i!==0)crown(f,0,h-.168,.095,4,true)
    for(const d of [-1,1]){
      s.box(d*1.9,1.625,mid,.2,4.55,depth,'#a68b70')
      s.block(d*1.9,mid,.2,depth)
      for(const z of bays){
        s.box(1.8*d,1.325,z,.31,3.95,.54,stone)
        s.box(1.8*d,3.26,z,.46,.21,.67,cream)
      }
    }
    for(const z of bays){
      s.box(0,3.79,z,3.92,.46,.51,stone)
      for(let i=0;i<12;i++){
        const a=Math.PI*i/12,b=Math.PI*(i+1)/12
        s.beam(1.76*Math.cos(a),3.21+.48*Math.sin(a),z+.24,1.76*Math.cos(b),3.21+.48*Math.sin(b),z+.24,.22,cream)
      }
    }
    if(i===0){
      f.bay({id:'oriel',x:0,width:3.89,projection:.82,lights:4,surround:cream,
        tiers:[5.51,8.57].map(y=>({y,height:2.23}))})
      for(let j=0;j<16;j++){
        const a=j*Math.PI/16,b=a+Math.PI/16
        s.beam(.86*Math.cos(a),9+.86*Math.sin(a),1,.86*Math.cos(b),9+.86*Math.sin(b),1,.139,cream)
      }
      pediment(s,0,9.93,.82,4.09,.93,stone)
      for(const d of [-1,1]){
        f.opening({...wood,id:d<0?'left':'right',x:d*.9,y:11.75,width:1.13,height:1.59,rows:2})
      }
      s.box(0,13.11,.17,4,.32,.52,cream)
    }else marketWalk(f)
    s.sign('MARKET',0,3.82,.59,3.22,.43,'#233a34',gilt)
  }
}
