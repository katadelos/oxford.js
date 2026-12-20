import {salterBank} from './salterBank.js'
import {marketAngle,marketGrid,portals} from '../../survey/marketSurvey.js'
import {mitre,backElevation,passageFittings,marketRange} from './marketHigh.js'
import {carfax} from './carfax.js'
import {site} from '../../core/site.js'

import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,pi,sides} from '../../architecture/range.js'
import {shopAlphabet} from '../../architecture/shopfront.js'
import {storeyLight} from '../../architecture/streetHouse.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {gillShops,marketShops,westOfWheatsheaf,eastOfWheatsheaf} from './highShops.js'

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
const bankSource='Oxford History, 120–122 High Street, Jackson’s Oxford Journal, 19 Oct 1867 and 2018 elevation. NHLE 1047258.'

// Every frontage, including those looking north, is authored left to right
// from the street. Projected lights have their own plane at the bay front.
function pediment(s,x,y,z,w,h,c){
  s.gable(x,y,z,.24,h,w,c,pi/2)
  for(const d of sides)s.beam(x+d*w/2,y,z+.13,x,y+h,z+.13,.19,cream)
  s.box(x,y,z,w+.18,.19,.44,cream)
}

function cornerReturn(b,f,{depth,corner:k,shop,returnSign}){
  const bank=shop.trade==='bank'
  const g=b.elevation('return',face(f,k*f.w/2,-depth/2,k*pi/2),{width:depth})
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

// Francis's 1866–68 Gothic range. The banking hall and Russell's music
// warehouse have different entrances. The small tower marks Alfred Street.
function francis(b,f,plot,shopFront){
  const {eaves:h,bays:n,wall,shop}=plot,w=f.w,bank=shop.trade==='bank'
  const bayWidth=w/n
  for(const y of [3.92,6.98,10.03])f.box(0,y,.089,w,.174,.343,stone)
  for(let i=0;i<n;i++){
    const x=bayWidth*(i-(n-1)/2),id='bay-'+(i+1)
    if(bank&&!i)f.bay({id,x,width:2.87,projection:.74,lights:3,surround:stone,joinery:'square',rows:3,
      tiers:[5.53,8.56].map(y=>({y,height:2.06}))})
    else for(const [j,y] of [5.53,8.56].entries()){
      f.opening({id:id+'-'+j,kind:j?'square':'pointed',x,y,width:Math.min(2.32,bayWidth-.35),
        height:2.18,lights:bank?3:2,rows:3,bars:1,trim:cream})
    }
    const r=bank&&i?2.87:1.83
    pediment(f,x,h,-.04,bayWidth,r,wall)
    const g=face(f,x,.124)
    g.box(0,h+.47,-.42,bayWidth*.53,1.36,.84,wall)
    const attic=b.elevation('attic-'+(i+1),g,{width:bayWidth,base:h-.21,top:h+r})
    attic.opening({id:'attic',kind:'pointed',x:0,y:h+.46,width:Math.min(1.29,bayWidth*.47),height:1.21,lights:2,rows:2})
    if(bank&&i)for(const k of sides){
      for(let m=0;m<4;m++)f.box(x+k*bayWidth*(.425-.093*m),h+.36+.45*m,.039,bayWidth*.115,.79,.31,wall)
    }
  }
  if(!bank)return shopFront.shop(shop)
  const entry=-w/4
  shopFront.door({id:'bank',x:entry,width:2.02,height:2.52,sill:.16,kind:'boarded',paired:true,paint:'#4d3026',trim:stone})
  for(const k of sides){
    shopFront.cyl(entry+k*1.28,1.41,.212,.17,.17,2.81,stone,8)
    shopFront.beam(entry+k*1.42,2.68,.22,entry,3.94,.22,.234,cream)
    shopFront.beam(entry+k*1.11,2.67,.17,entry,3.57,.17,.116,stone)
  }
  shopFront.sign('LONDON & COUNTY BANK',entry,2.972,.251,1.56,.278,dark,gilt)
  shopFront.opening({id:'hall',x:w/4,y:2.03,width:3.22,height:2.77,kind:'pointed',lights:4,rows:4,bars:1,trim:cream})
  const x=w/2-.29
  f.cyl(x,7.01,-.21,.57,.57,7.04,wall,8)
  for(const y of [3.66,6.98,10.13,11.52])f.cyl(x,y,-.21,.71,.71,.157,cream,8)
  f.cyl(x,11.02,-.21,.644,.644,1.32,wall,8)
  f.cyl(x,13.04,-.21,.025,.888,2.97,slate,8)
  f.cyl(x,14.61,-.21,.03,.075,.52,dark,8)
  cornerReturn(b,f,plot)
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
      pediment(f,x,9.76,.8,3.22,.72,stone)
    }
  }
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
  const {id,shop:tenant,levels,bays,eaves:h,wall,recess=0}=plot,rise=d*.132
  const source=id==='queen-street/boffin'?'OS city plate. Boffin’s corner, Queen Street.':
    plot.francis?bankSource:plot.market?marketSource:
    'OS city plate. Oxford History, The High, '+id.slice('high-street/'.length)+' High Street, occupier table.'+
    (plot.paired?' Jackson’s Oxford Journal, 16 Oct 1897 and 2026 elevation.':'')
  const b=building(s,{...plot,period:1909,source,
    inferred:'Apportioned plot widths, storey heights, colours, stock and rear joinery.',
    width:w,depth:d,base:-.7,storeys:levels+1,tenant:tenant.name,roof:{kind:'pitched',rise,cover:slate}})
  // At the narrow flags east of Alfred Street the showcases sit beneath
  // the first floor. Recess their backing and the actual collision together.
  // Retain the full-height core behind the display as an occluder.
  // The bank's shallow offset needs a deeper wall to cut its reveals.
  const ledge=recess&&recess<.34?d:recess,core=ledge===d?3.86:h
  if(ledge)s.box(0,(3.86+h)/2,-ledge/2,w,h-3.86,ledge,wall)
  s.box(0,(core-.7)/2,-(d+recess)/2,w,core+.7,d-recess,wall)
  s.block(0,-(d+recess)/2,w,d-recess)
  pitch(s,0,h,-d/2,w,d,rise,slate,wall)
  if(plot.rearWindows)backElevation(b,s,0,-d,w,h)
  const f=b.elevation('front',s)
  for(const k of sides){
    const x=k*(w/2-.43)
    s.box(x,h+1.34,-6,.72,3.15,1.43,'#96573d')
    s.box(x,h+2.94,-6,.84,.19,1.54,stone)
    for(const z of [-6.42,-6,-5.58])s.cyl(x,h+3.28,z,.109,.143,.6,'#ac6547',8)
    s.flue(x,h+3.58,-6)
  }
  const shopFront=recess?b.elevation('shop',face(s,0,-recess),{top:3.86}):f
  if(plot.francis)return francis(b,f,plot,shopFront)
  upperFloors(b,f,plot)
  shopFront.shop(tenant)
}

export const highIds=[
  ...gillShops,...marketShops.flat(),...westOfWheatsheaf.flatMap(row=>row.plots),...eastOfWheatsheaf.flatMap(row=>row.plots)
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
  const bearing=Math.atan2(b-311.2,a-340.1)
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
  for(const line of eastOfWheatsheaf)row(line)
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
  avenues[2].sign('MITRE  HOTEL',(fourth-third)/2,7.11,.09,fourth-third-4.25,.78,'#cab89a','#684e37')
  avenues[2].gable(0,10.38,-3,6,3.71,14.78,slate,Math.PI/2)
  pediment(avenues[2],0,10.54,.1,14.78,3.71,'#cbb997')
  avenues[2].cyl(0,12.08,.28,1.16,1.16,.18,cream,24,0,Math.PI/2)
  avenues[2].cyl(0,12.08,.39,.97,.97,.09,dark,24,0,Math.PI/2)
  avenues[2].box(0,11.57,.49,2.5,1.06,.2,'#cbb997')
  avenues[2].box(0,12.5,.48,.09,.95,.09,cream)
  avenues[2].box(0,12.07,.62,2.49,.11,.23,cream)
}

function wheatsheaf(){
  const passage=site(0,0,422,312,Math.atan2(-5,30))
  const mouth=face(passage,1.45,0,pi)
  const inn=building(mouth,{id:'high-street/wheatsheaf',period:1909,width:2.9,depth:15,eaves:10.03,
    source:'Oxford History, 127 and 129 High Street. Jackson’s Oxford Journal, 16 Oct 1897. OS city plate.',
    inferred:'Passage height, lining and lettering.',base:3.25,wall:material('ashlar','#c7ae86')})
  const archway=inn.elevation('front',mouth)
  archway.part('passage',{kind:'passage',x:0,y:1.575,width:2.9,height:3.15,depth:15})
  mouth.box(0,6.64,-7.5,2.9,6.78,15,'#c7ae86')
  mouth.box(0,3.24,-7.5,2.94,.18,15,dark)
  for(const y of [5.57,8.52])archway.opening({...wood,id:y<7?'first':'second',kind:'fan',x:0,y,width:1.11,height:1.89,rows:2})
  mouth.sign('WHEATSHEAF',0,3.57,.27,2.79,.51,'#30352c',gilt)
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
    if(i!==0)f.opening({...wood,id:'upper',x:0,y:8.36,width:1.26,height:1.75,lights:3})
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
    }else{
      f.bay({id:'oriel',x:0,y:5.56,width:3,height:2.02,projection:.83,lights:3,surround:cream})
      pediment(f,0,6.8,.79,3.22,.72,stone)
      for(let j=-5;j<=5;j++)s.cyl(j*.286,4.25,.98,.076,.076,.49,stone,8)
      s.box(0,4.51,.99,3.36,.105,.17,cream)
      for(const d of [-1,1]){
        s.cyl(d*1.82,1.465,.27,.18,.18,4.23,cream,8)
        for(const y of [.28,3.51])s.cyl(d*1.82,y,.27,.27,.27,.215,stone,8)
      }
    }
    s.sign('MARKET',0,3.82,.59,3.22,.43,'#233a34',gilt)
  }
}
