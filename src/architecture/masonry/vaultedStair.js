import {retain} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'
import {reliefColour} from '../materials.js'
import {patch,mouldings} from '../nearby.js'
import {section} from '../profiles.js'

// Distances run inwards from a portal mouth. The first flight begins
// there, the rake of the vault at the back of the straight throat. Both
// become level at the same landing. The host owns the floor over the vault.
export function vaultedStair(f,mouth,{id,count,going,landing,end,spring,turn=0,
    side,base=-.56,ceiling,wall,tread,web,rib,ribs=[],drop=.63}){
  const {x,width,height,intrados,depth}=mouth
  const run=count*going,r=width/2,crown=height+spring-mouth.spring
  if(!(Number.isInteger(count)&&count>0&&going>0&&landing>0&&side>0&&depth>0&&
    depth<run&&run<end&&spring>landing&&ceiling>Math.max(crown,height)&&
    [-1,0,1].includes(turn)&&ribs.every(d=>d>depth&&d<end)))throw Error('Invalid vaulted stair '+id)
  const lift=d=>(spring-mouth.spring)*Math.min(1,Math.max(0,(d-depth)/(run-depth)))
  const stations=[...new Set([0,depth,...ribs,run,end])].sort((a,b)=>a-b).map(distance=>({
    distance,spring:mouth.spring+lift(distance),crown:height+lift(distance),
    floor:landing*Math.min(count,1+Math.floor(distance/going))/count
  }))
  f.part(id,{kind:'vault',x,y:crown/2,z:-end/2,width,height:crown,depth:end,stations,intrados})
  for(let i=0;i<count;i++){
    const y=landing*(i+1)/count
    f.box(x,(base+y)/2,-(i+.5)*going,width,y-base,going,tread)
  }
  const extra=turn?side:0
  f.box(x+turn*extra/2,(base+landing)/2,-(run+end)/2,width+extra,landing-base,end-run,wall)
  for(const k of [-1,1]){
    const z=turn===k?run:end
    f.box(x+k*(r+side/2),(base+ceiling)/2,-(z+facingDepth)/2,side,ceiling-base,z-facingDepth,wall)
    if(turn===k)f.box(x+k*(r+side/2),(spring+ceiling)/2,-(run+end)/2,side,ceiling-spring,end-run,wall)
  }
  const stone=reliefColour(web,'ashlar'),lines=patch(f),draw=mouldings(f)
  const row=d=>intrados.map(([u,y])=>[x+u,y+lift(d),-d])
  const rows=[depth,run,end].map(row)
  lines(stone,rows)
  // A transverse rib bears on the same intrados at every depth through
  // its section, even where the rear half sits under the level landing.
  const trim=reliefColour(rib,'ashlar'),stops=retain(f,id)
  const profile=[[.01,-.1],[-.034,-.1],[-.056,-.056],[-.088,-.044],[-.112,0],
    [-.088,.044],[-.056,.056],[-.034,.1],[.01,.1]]
  const path=[[-r,mouth.spring-drop],...intrados,[r,mouth.spring-drop]]
  for(const d of ribs){
    section(path,profile,(...points)=>draw(trim,...points.map(([u,y,z])=>[x+u,y+lift(d-z),z-d])))
    for(const k of [-1,1])stops.box(x+k*(r-.036),mouth.spring+lift(d)-drop-.035,-d,.19,.145,.254,rib)
  }
  return stations
}
