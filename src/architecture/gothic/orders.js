import {reliefColour} from '../materials.js'
import {face} from '../range.js'
import {mouldings,repeatRelief} from '../nearby.js'
import {reliefForm} from '../forms.js'
import {cutGlass} from '../masonry/deepOpening.js'
import {archPath,section} from '../profiles.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {loft,cap} from '../geometry/surfaces.js'
import {spire} from '../roofs/crowns.js'
import {panelledBattlement} from './battlement.js'
import {cuspedHead,traceryWindow,roundel} from './tracery.js'

const paint=c=>reliefColour(c,'ashlar')
// Representative label sections, in metres. Supply a measured section
// on the individual opening wherever the site departs from the order.
export const gothicProfiles={
  earlyEnglish:[[-.022,-.019],[-.022,.046],[.009,.109],[.043,.132],[.069,.12],[.088,.078],[.143,.048],[.143,-.019]],
  decorated:[[-.026,-.019],[-.026,.073],[.003,.092],[.025,.091],[.043,.067],[.062,.061],
    [.078,.068],[.09,.134],[.114,.16],[.142,.156],[.168,.116],[.168,-.019]],
  perpendicular:[[-.025,-.019],[-.025,.082],[.012,.105],[.042,.16],[.114,.16],[.163,.102],[.163,-.019]]
}

// Each blind panel has a raking splay and a recessed field. Its back
// remains opaque, even when a nearby traceried light uses the same cusp.
export function blindPanel(f,{width,height,depth=.09,margin=.056,cusps=3,
    rise=width*.84,stone='#d3bf9c',recess='#a99073',range=420}){
  const w=width/2,r=w-margin
  if(!(r>0&&rise<height-2*margin&&depth>0))throw Error('Invalid blind panel')
  const front=[[-w,0],[-w,height],[w,height],[w,0]]
  const opening=[[-r,margin],...cuspedHead(0,height-margin-rise,r,rise,cusps),[r,margin]]
  const throat=insetContour(opening,Math.min(.028,margin*.45))
  const trace=stoneTrace(mouldings(f,range)),c=paint(stone)
  trace.plane(c,depth,front,[opening])
  trace.bevel(c,front,depth,front,-.008)
  trace.bevel(c,opening,depth,throat,depth*.25)
  trace.plane(paint(recess),depth*.25,throat)
}

// Join the coping across a complete run, including each vertical step.
// The ends of a sloping parapet remain plumb. from/to are [x,y] beds.
export function battlement(f,{from,to,count,low=.616,high=1.131,depth=.34,fraction=.54,
    stone='#cbb695',trim='#a58f75',panelled=false,pierced=false,foils=4}){
  const [a,b]=from,[u,v]=to
  if(!(a<u&&low>0&&high>low&&depth>0&&fraction>0&&fraction<1&&Number.isInteger(count)&&count>0))
    throw Error('Invalid battlement')
  if(panelled){
    if(pierced)throw Error('Choose a blind or open parapet')
    if(v!==b)throw Error('Panelled battlements need a level bed')
    return panelledBattlement(face(f,(a+u)/2,0),{width:u-a,count,y:b,low,high,depth,fraction,
      colour:stone.tint??stone,trim:trim.tint??trim})
  }
  const rim=[],holes=[],pitch=(u-a)/count
  const station=(x,h)=>[x,b+(v-b)*(x-a)/(u-a)+h]
  rim.push(station(a,low))
  for(let i=0;i<count;i++){
    const x=a+(i+.5)*pitch,r=fraction*pitch/2
    if(pierced){
      // Keep each open foil below the low portion of the coping,
      // including where the bed climbs the rake of a gable.
      const [u,y]=station(x,low/2)
      const radius=Math.min(pitch*.407,low*.397)
      holes.push(roundel(u,y,radius,foils).map(([p,q])=>[p,q+station(p,low/2)[1]-y]))
    }
    rim.push(station(x-r,low),station(x-r,high),station(x+r,high),station(x+r,low))
  }
  rim.push(station(u,low))
  const path=[from,...rim,to],draw=mouldings(f,1300),trace=stoneTrace(draw)
  const c=paint(stone),edge=paint(trim)
  trace.plane(c,0,path,holes)
  trace.plane(c,-depth,path,holes)
  for(const cut of holes){
    const throat=insetContour(cut,Math.min(.033,pitch*.024,low*.042))
    trace.bevel(edge,cut,0,throat,-depth*.17)
    trace.bevel(c,throat,-depth*.17,throat,-depth*.83)
    trace.bevel(edge,throat,-depth*.83,cut,-depth)
  }
  for(const j of [0,path.length-2,path.length-1]){
    const p=path[j],q=path[(j+1)%path.length]
    draw(c,[...p,0],[...p,-depth],[...q,-depth],[...q,0])
  }
  section(rim,[[0,-depth],[.044,-depth-.042],[.079,-depth*.48],[.069,.046],[.008,.046],[0,0]],
    (...q)=>draw(edge,...q))
}

// A stage ends at its weathering. The upper ring of that weathering
// is the foot of the next shaft, including the sloping head of a spur.
function stagedPier(f,stages,base,stone,edge){
  const ring=(y,w,d)=>[[-w/2,y,-.045],[-w/2,y,d],[w/2,y,d],[w/2,y,-.045]]
  let level=base
  for(const [j,{top,width:w,depth:d,weather=.19,overhang=.054}] of stages.entries()){
    const next=stages[j+1]
    if(!(top>level+weather&&w>0&&d>0&&weather>0))throw Error('Invalid buttress stage '+j)
    const foot=ring(level,w,d),head=ring(top-weather,w,d)
    const stoneAt=paint(stages[j].stone??stone),splay=paint(edge)
    loft(f,stoneAt,[foot,head],{smooth:false,range:1450})
    const lip=w+overhang*2
    loft(f,splay,[head,ring(top-weather,lip,d+overhang),
      ring(top-weather*.64,lip,d+overhang),ring(top,next?.width??w,next?.depth??d)],
      {smooth:false,range:1450})
    if(!next)cap(mouldings(f,1450),splay,ring(top,w,d))
    level=top
  }
}

// Collect like stonework across the measured faces of one site. Only
// the carvings are shared. Cuts, bearings and obstacles stay per face.
export function gothicOrder(host,{stone='#cbb695',trim='#dbc9a9',edge='#9e8c74',style='perpendicular'}={}){
  if(!Object.hasOwn(gothicProfiles,style))throw Error('Unknown Gothic profile '+style)
  const patterns=new Map(),[a,b]=host.survey(0,0),s=Math.sin(host.yaw),c=Math.cos(host.yaw)
  function repeat(f,x,y,z,key,draw,distant,inputs){
    const [u,v]=f.survey(x,z),id=JSON.stringify(key)
    if(!patterns.has(id)){
      // Bespoke drawers can close over arbitrary state. Only registered
      // local drawings supply every input missing from their site key.
      const form=import.meta.worldCompiler&&inputs&&reliefForm('architecture/gothic/orders#gothic',[key,inputs,!!distant],cutGlass)
      patterns.set(id,{placements:[],draw,distant,form})
    }
    patterns.get(id).placements.push({x:(u-a)*c-(v-b)*s,y:y+(f.datum-host.datum),
      z:(u-a)*s+(v-b)*c,yaw:f.yaw-host.yaw})
  }
  function label(f,{x=0,spring,width,rise=0,pointed=true,drop=0,profile=gothicProfiles[style],stops=true}){
    const r=width/2
    const path=rise?archPath(0,0,r,rise,pointed):[[-r,0],[r,0]]
    if(drop){
      path.unshift([-r,-drop])
      path.push([r,-drop])
    }
    repeat(f,x,spring,0,['label',width,rise,pointed,drop,profile],g=>{
      const draw=mouldings(g,520),colour=paint(trim)
      section(path,profile,(...q)=>draw(colour,...q))
    },undefined,{trim})
    if(stops)for(const k of [-1,1])f.box(x+k*(r+.107),spring-drop-.045,.082,.238,.13,.243,edge)
  }
  function pinnacle(f,{x=0,y,z=0,width=.433,shaft=1.54,height=2.17,crockets=5,sides=4,panel=true}){
    if(!(width>0&&shaft>0&&height>0&&Number.isInteger(crockets)&&crockets>=0))
      throw Error('Invalid pinnacle')
    f.box(x,y+shaft/2,z,width,shaft,width,trim)
    f.box(x,y+shaft,z,width*1.178,.12,width*1.178,edge)
    // The square stage meets the octagon through four inclined
    // broaches. Match the square at the collar's outside arris.
    const broach=sides===8,stem=shaft+.06,radius=width*(broach?.589:.836)
    const crown=(g,n)=>spire(g,{y:stem,height,radius,sides,broach,crockets:n})
    repeat(f,x,y,z,['pinnacle',width,shaft,height,crockets,sides,panel],g=>{
      if(panel)for(const k of [0,1,-1]){
        const h=face(face(g,0,0,k*Math.PI/2),0,width/2)
        blindPanel(h,{width,height:shaft-.062,stone:trim,recess:stone})
      }
      crown(g,crockets)
    },g=>crown(g,0),{stone,trim})
  }
  function buttresses(f,{axes,base=0,stages,pinnacle:tip,collision=true,id='buttress'}){
    if(!stages.length)throw Error('Expected a buttress schedule')
    const top=stages.at(-1).top,first=stages[0]
    return axes.map((x,i)=>{
      const part=f.part(id+'-'+i,{kind:'pier',x,width:first.width,height:top-base,
        y:(top+base)/2,projection:first.depth})
      repeat(f,x,0,0,['pier',base,stages],g=>stagedPier(g,stages,base,stone,edge),undefined,{stone,edge})
      if(collision)f.obstacle(x,first.depth/2,first.width,first.depth)
      if(tip)pinnacle(f,{...tip,x,y:top})
      return part.id
    })
  }
  function window(f,options){
    const {id,x,sill,...key}=options
    return traceryWindow(f,{stone,trim,...options,place:(g,u,y,draw,wall)=>
      repeat(g,u,y,0,['window',key],draw,undefined,{stone,trim,wall})})
  }
  function finish(){
    for(const {placements,draw,distant,form} of patterns.values())repeatRelief(host,placements,draw,distant,form)
    patterns.clear()
  }
  return {label,pinnacle,buttresses,window,finish,repeat,
    battlement:(f,spec)=>battlement(f,{stone,trim:edge,...spec})}
}
