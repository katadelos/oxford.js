import {passageHead} from './highWheatsheaf.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {marketLunette,marketWalk,crown} from './marketJoinery.js'
import {marketSlate,marketVault} from './marketPassage.js'
import {salterBank} from './salterBank.js'
import {portals} from '../../survey/marketSurvey.js'
import {mitre,passageFittings,marketRange,walkHead} from './marketHigh.js'
import {carfax} from './carfax.js'
import {site} from '../../core/site.js'
import {facingDepth} from '../../core/facade.js'

import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,pi,sides} from '../../architecture/range.js'
import {constructionUnit} from '../../architecture/constructionUnit.js'
import {highRows,marketSite,salterSite,front,shoulder} from './highPlans.js'
import {cream,stone,dark,gilt,slate,wood,marketSource,pediment,emitPremises} from './highPremises.js'
export {highPlans} from './highPlans.js'
export {emitPremises}

const rows=highRows()
export const highIds=Object.values(rows).flat().map(plan=>plan.id)

export function high(only){
  const structures=!only||only==='other'
  function draw(plans){
    for(const plan of plans){
      if(only&&plan.id!==only)continue
      constructionUnit(plan,()=>emitPremises(plan))
    }
  }
  const market=structures?site(...marketSite):null
  const yard=structures?site(...salterSite):null
  if(structures)salterBank(yard)
  draw(rows.gill)
  if(structures)workrooms(yard)
  draw(rows.market)
  const avenues=structures?portals.map(x=>face(market,x,front)):null
  if(structures)marketFront(market,front,shoulder,avenues)
  draw(rows.west)
  if(structures)wheatsheaf()
  draw(rows.alfred)
  if(!structures)return
  marketPortals(avenues,front,front-shoulder)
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
  const mid=-depth/2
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
    const f=model.elevation('front',s,{skin:true})
    const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
    f.part('passage',{kind:'passage',x:0,y:1.6,width:3.29,height:3.2,depth:front-35})
    s.box(0,(h+3.98)/2,mid,4,h-3.98,depth-2*facingDepth,wall)
    if(i===0)pitch(s,0,h,mid,4,depth,depth*.132,slate,stone)
    else{
      marketSlate(s,portals[i],4,depth,h,depth*.132)
      if(i!==2)s.gable(i===1?-1.91:1.91,h,mid,.18,depth*.132,depth,wall)
    }
    // Leave the ridge of the glazed passage and its apron below the
    // first rear sill. The higher western walk has a third storey.
    for(let j=0;j<(i?2:3);j++)for(const d of sides)
      rear.opening({...wood,id:'walk-'+j+'-'+d,x:d*.899,y:5.853+j*2.636,width:1.044,height:1.522})
    walkHead(rear,h)
    s.box(0,h+.31,0,4,.44,.33,stone)
    s.box(0,h+.56,0,4,.1,.46,cream)
    for(const y of [4,h-.2,h+.13])s.box(0,y,.13,4,.18,.38,cream)
    if(i!==0)crown(f,0,h-.168,.095,4,true)
    marketVault(s,depth)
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
