import {material} from '../../architecture/materials.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {portals} from '../../architecture/portal.js'
import {sides,stack} from '../../architecture/range.js'

// Ship Street, 1913. England's college rooms (College History, Third
// Quad) and both stages of St Michael's Mansions. Munby et al., Oxoniensia
// 57 (1992), St Michael's Chambers, dates the west rebuilding to 1911–12.
// POX0089580 and POX0102992, 1908, show the east range from both sides.
// Street View, June 2022, yIwLykZhqqaq5shukPvFEw and ErYMUq2uydY-Tc_oinNv8g.
const ash=material('ashlar','#cfb791'),slate=material('slate','#655f59')
const trim='#e1ccaa',weather='#ad916c',iron='#504e47'
const gateEast=[347.71,130.94],gateWest=[341.64,132.65],shops=[320.35,138.6]

function range(id,from,to,eaves,depth,rise=2.81){
  return streetRange({id:'ship-street/'+id,from,to,eaves,depth,wall:ash,period:1913,
    roof:{kind:'pitched',rise,cover:slate},
    source:'POX0089580 & POX0102992 (1908), Munby et al., Oxoniensia 57, and Street View June 2022.',
    inferred:'Heights, yard elevations, shop divisions, stock and stone colours. Shop names unknown.'})
}

function course(f,y,h=.09,d=.209){
  f.course({y,z:.057,height:h,depth:d,material:weather})
}
function battlements(f,h){
  const n=Math.round(f.w/1.65)
  course(f,h-.19,.17,.42)
  f.box(0,h+.18,-.088,f.w,.57,.36,ash)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    f.box(x,h+.74,-.088,.86,.61,.37,ash)
    f.box(x,h+1.058,-.088,.96,.088,.461,trim)
  }
}
function drain(f,x,h){
  f.cyl(x,h/2,.224,.061,.061,h,iron,8)
  f.box(x,h-.36,.238,.358,.345,.28,iron)
  for(let y=.55;y<h;y+=2.27)f.cyl(x,y,.224,.088,.088,.071,iron,8)
}
function casement(f,id,x,y,w,h,n,bars=1){
  // Each light has its own shallow arched head beneath a square label.
  const pitch=w/n
  for(let i=0;i<n;i++)f.opening({id:id+'-'+i,kind:'segmental',x:x+pitch*(i+.5-n/2),y,
    width:pitch-.054,height:h,lights:1,bars,rows:6,rise:.221,trim:ash})
  hoodMould(f,{x,spring:y+h/2+.117,radius:w/2+.17,drop:.223,colour:weather})
}
function oriel(f,x,width,tiers,id){
  const base=tiers[0].y-tiers[0].height/2-.31,top=tiers.at(-1).y+tiers.at(-1).height/2+.29
  f.bay({id,x,width,frontWidth:width-1.01,projection:.64,lights:3,joinery:'square',bars:1,
    base,top,tiers,surround:ash.tint,trim,brackets:true,courses:[base+.11,...tiers.slice(1).map(t=>t.y-t.height/2-.41),top]})
  for(let i=0;i<3;i++){
    const u=x+(i-1)*(width-1.01)/3
    f.box(u,top+.19,.551,(width-1.01)/3,.31,.18,ash)
    f.cyl(u,top+.19,.65,.113,.113,.031,weather,8,0,Math.PI/2)
  }
  f.box(x,top+.368,.57,width-.83,.091,.29,trim)
}

function chambers(from,to,east){
  const h=10.86,{front:f,rear}=range(east?'england-east':'england-west',from,to,h,8.62)
  battlements(f,h)
  for(const y of [.26,.78,4.19,7.87])course(f,y,y<1?.178:.092)
  const pitch=f.w/5
  for(let i=0;i<5;i++){
    const x=(i-2)*pitch,n=east||i<2?2:3,w=n===2?1.29:2.16
    const flight=east&&(i===1||i===4)
    for(const [j,y,height] of [[0,2.49,2.19],[1,5.947,2.25],[2,9.256,1.89]]){
      const id='bay-'+i+'-'+j
      if(j===1&&i===2)oriel(f,x,2.91,[{y:6.018,height:2.36}],id)
      else casement(f,id,x,y+(flight&&j<2?.66:0),w,height,n,n===2?0:1)
      if(i===1&&!j)rear.door({id:'stair',x:-x,height:2.52,width:1.38,trim})
      else stoneLight(rear,id,-x,y,w,height,n,0)
    }
    if(i===0||i===3)drain(f,x+pitch/2,h)
    if(i===1||i===4)stack(f,x,13.33,-4.31,3,ash)
  }
  f.box(0,.471,.049,f.w,.42,.113,ash)
}

function gate(){
  const h=14.76,{front:f,rear}=range('england-gate',gateEast,gateWest,h,9.65,.59)
  const portal=portals({stone:ash.tint,trim})
  for(const wall of [f,rear]){
    battlements(wall,h)
    portal(wall,{id:'oak',width:3.13,height:4.14,spring:2.91})
    hoodMould(wall,{radius:2.082,spring:4.75,drop:1.84,thickness:.204,colour:weather})
    for(const y of [6.28,9.71,13.91])course(wall,y,.141,.328)
    for(const k of sides)wall.box(k*2.468,.55,.058,1.109,.141,.328,weather)
  }
  oriel(f,0,3.43,[{y:7.92,height:2.738},{y:11.582,height:2.803}],'tower-bay')
  for(const y of [7.92,11.582]){
    stoneLight(rear,'stair-'+y,0,y,2.41,2.604,3)
    for(const k of sides)stoneLight(f,'lancet-'+k+'-'+y,k*2.227,y,.487,2.731,1)
  }
  f.box(0,5.489,.109,1.13,.818,.252,weather)
  for(const k of sides)f.cyl(k*.379,5.57,.26,.237,.237,.109,trim,8,0,Math.PI/2)
  f.box(1.78,14.33,-2.42,2.39,4.43,2.83,ash)
  f.box(1.78,16.59,-2.42,2.54,.18,2.99,weather)
}

function mansions(){
  const {front:f,rear}=range('st-michaels-mansions',shops,[295.61,145.15],13.62,10.12)
  const pitch=f.w/5
  for(const y of [3.83,7.39,10.54,13.52])course(f,y,.128,.284)
  for(let i=0;i<5;i++){
    const x=(i-2)*pitch
    const tier=[{y:5.691,height:2.28},{y:8.995,height:2.174}]
    if(i===2){
      for(const [j,t] of tier.entries())for(const k of sides)
        casement(f,'middle-'+j+'-'+k,x+k*1.082,t.y,1.449,t.height,2)
      f.sign('ST MICHAEL’S    MANSIONS',x,4.184,.068,4.258,.266,ash.tint,'#735735')
    }else oriel(f,x,3.186,tier,'oriel-'+i)
    casement(f,'top-'+i,x,11.981,1.886,1.68,3)
    const attic=crossGable(f,'dormer-'+i,{x,width:2.916,eaves:14.45,base:13.62,rise:1.46,depth:3.11,wall:ash,cover:slate})
    stoneLight(attic,'window',0,14.211,1.39,1.02,2,0)
    if(i!==4)drain(f,x+pitch/2,13.58)
    if(i%2===1)stack(f,x,16.051,-5.06,4,ash)
    for(const y of [2.01,5.61,8.95,12])stoneLight(rear,'rear-'+i+'-'+y,-x,y,1.67,1.81,2)
    f.shop({id:'shop-'+i,x,width:pitch,name:'',trade:['cloth','wool','stationer','prints','parcels'][i],
      style:'oak',tint:'#58402e',entry:[-1,1,0,-1,1][i]})
  }
}

export function shipSouth(){
  mansions()
  chambers([366.52,125.64],gateEast,true)
  gate()
  chambers(gateWest,shops,false)
}
