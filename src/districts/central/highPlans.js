import {marketAngle,marketGrid,portals,salterBearing,highMouth} from '../../survey/marketSurvey.js'
import * as shops from './highShops.js'

// Oxford History, The High, 116–125. 1907, before Bellamy replaced
// Druce, and before the 1911 musical putti and paired shafts at Acott's.
// The Foster auction notice (JOJ 23 Sep 1893, transcribed there) and the
// city OS sheet both put all three shops cheek by jowl west of Alfred St.
// Keep 126 and the corner fixed. The west portion absorbs the uncertainty
// in the plot widths at the change of bearing, not a fictitious lane.
function alfredRows(eastOfWheatsheaf){
  const [west,corner,east]=eastOfWheatsheaf
  const [purnell,dairy,wine,acott]=west.plots
  const [bank,russell,chronicle,druce,smith,press]=east.plots
  const fraction=(purnell.weight+dairy.weight)/west.plots.reduce((n,p)=>n+p.weight,0)
  const join=west.from.map((x,i)=>x+(west.to[i]-x)*fraction)
  function house(plot,settings,shop){
    return {...plot,city:true,...settings,shop:{...plot.shop,...shop}}
  }

  // Eaves of the three former Foster premises meet. Salter gives 125
  // 6 yd 1 ft 6 in. 116 was appreciably wider than 117. The latter pair
  // on Bellamy POX0103632 share a parapet but not the same sash spacing.
  return [
    {...west,to:join,plots:[purnell,dairy]},
    {from:join,to:corner.to,plots:[
      house(wine,{hangingSign:null,weight:6.91,depth:12.31,rise:2.303},{number:125,lights:3,return:'splay'}),
      house(acott,{weight:8.38,depth:11.12,rise:1.86},{number:124,entry:0,lights:2}),
      house(corner.plots[0],{weight:6.27,depth:11.31,rise:1.82,eaves:10.493,levels:2,wall:wine.wall},
        {number:123,lights:2,style:'iron'})]},
    {...east,plots:[
      house(bank,{weight:10.38,depth:14.04,rise:3.741,wall:{role:'brick',tint:'#b39976'}}),
      house(russell,{weight:7.24,depth:13.91,rise:3.741,wall:{role:'brick',tint:'#baa07a'}},
        {number:120,lights:3,arched:true}),
      house(chronicle,{weight:4.48,depth:12.947,rise:1.704},{number:119,font:'egyptian',lights:2}),
      house(druce,{weight:6.09,depth:12.63,rise:1.807},{number:118,name:'G. C. DRUCE',lights:3,shelves:3}),
      house(smith,{weight:4.77,depth:12.51,rise:2.05},{number:117,lights:2,shelves:3}),
      house(press,{weight:6.94,depth:12.51,rise:2.05},{number:116,lights:4,return:'square'})]}
  ]
}

// OS 25-inch city plate, including Salter’s rounded Carfax corner.
// The Covered Market fronts all take their datum from the same surveyed
// station. Keep the local offset instead of resampling the sloping street.
export const marketSite=[0,35,...marketGrid(0,35),marketAngle]
export const salterSite=[0,0,340.1,311.2,salterBearing]
export const front=highMouth,shoulder=41.8

function row({from:[a,b],to:[A,B],plots},side=-1){
  const bearing=Math.atan2(B-b,A-a),length=Math.hypot(A-a,B-b)
  const total=plots.reduce((sum,plot)=>sum+plot.weight,0)
  let edge=0
  return plots.map(plot=>{
    const t=(edge+plot.weight/2)/total
    edge+=plot.weight
    const site=[0,0,a+t*(A-a),b+t*(B-b),bearing+(side<0?Math.PI:0)]
    return {id:plot.id,site,width:length*plot.weight/total,depth:plot.depth,plot}
  })
}

// Resolve shared widths first. Changing one plot's weight moves the party
// lines of its neighbours, while changing its fittings leaves them alone.
export function highRows({gillShops,marketShops,westOfWheatsheaf,eastOfWheatsheaf}=shops){
  const [,,x,z,bearing]=salterSite
  const from=[x+17.14*Math.cos(bearing),z+17.14*Math.sin(bearing)]
  const gill=row({from,to:marketGrid(portals[0]-2,front),plots:gillShops},1)
  const market=marketShops.flatMap((plots,j)=>{
    const start=portals[j]+2,width=(portals[j+1]-2-start)/plots.length
    return plots.map((plot,i)=>({id:plot.id,site:marketSite,offset:[start+width*(i+.5),front],
      width,depth:front-shoulder,plot}))
  })
  const west=westOfWheatsheaf.flatMap(line=>row(line))
  const alfred=alfredRows(eastOfWheatsheaf).flatMap(line=>row(line))
  return {gill,market,west,alfred}
}

export function highPlans(source){
  return Object.values(highRows(source)).flat()
}
