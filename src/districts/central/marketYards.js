import {goldenEntrance as coachway} from './goldenEntry.js'
import {goldenCourt} from './goldenCourt.js'
import {goldenNorth} from './goldenNorth.js'
import {goldenSouth} from './goldenSouth.js'
import {goldenEast} from './goldenEast.js'
import {goldenMews} from './goldenMews.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {laidEaves} from '../../architecture/roofs/cover.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {roebuckDrive,roebuckStores} from './cornmarketEastHotel.js'
import {run,face,wall,shell,sash,opening,stack,door,pi,sides,brick,trim,stone,slate,oak,iron,gilt,groundLevel} from '../../architecture/range.js'

const lime='#e0d2b8',tile='#854f39',green='#31433e'

// OS 1873–4 town plan (published 1878), Oxford Archaeology OXGOX19
// fig. 3, compared with the 25-inch City plate. Follow the later back
// ranges but retain the inn yards and the narrow passage off Market St.
// Lost roofs, service doors, stores and yard furniture are inferred.
function range(a,b,A,B,d,h,n,c=brick,{sign,rearFrom=0,above=Infinity}={}){
  const s=run(a,b,A,B)
  const rear=shell(s,d,h,d*.33,c,h>7?slate:tile)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*s.w
    for(let y=4.38;y<h-.48;y+=2.8){
      sash(s,x,y,1.06,1.43,2)
      if(i>=rearFrom||y-.615>above)opening(rear,-x,y,.91,1.23,2)
    }
    if(i===0)door(s,x,Math.min(1.59,s.w/n-.6),2.45,green)
    else opening(s,x,1.62,Math.min(sign?2.27:1.38,s.w/n-.54),sign?2:1.36,3,1,sign?green:oak)
  }
  for(const f of [s,rear]){
    eavesGutter(f,s.w,h-.064)
    const x=s.w/2-.157
    if(!f.cut.openings.some(o=>x>o.left-.16&&x<o.right+.16))
      fallPipe(f,x,h-.064,groundLevel(f,x))
  }
  if(h>5)stack(s,s.w/2-.84,h+d*.32,-d/2,2,brick)
  if(sign){
    s.box(0,3.02,.17,s.w,.79,.43,green)
    s.sign(sign,0,3.02,.42,s.w-.38,.62,green,gilt)
    s.box(0,3.48,.19,s.w+.09,.16,.65,trim)
  }
  return s
}

export function marketYards(){
  // North side up to the narrow strip beside the west range of Jesus.
  range(318,219.82,325,217.4,11.8,8.47,3,lime)
  range(325,217.4,330,215.7,9.3,6.2,2)
  range(330,215.7,339.3,212.45,12.5,9.8,3,stone)
  range(339.3,212.45,348,209.45,16.3,8.61,3,lime,{rearFrom:3})
  range(348,209.45,354.9,207.1,10.6,6.23,2,stone)
  // Stop at the party walls of the Bell and the Star & Garter.
  range(313.98,206.91,321.3,204.46,9.91,5.82,3,brick,{rearFrom:3})
  // The deep east house on Market Street takes the last three metres
  // of this wing. Turn the service openings onto its exposed gable.
  range(321.3,204.46,334.917,199.838,9.956,7.24,5,stone,{rearFrom:5})
  const store=run(333.96,197.019,341.143,194.581)
  const end=streetRange({id:'market-street/north-store',period:1911,depth:6.969,eaves:7.24,
    wall:material('ashlar',stone),roof:{kind:'pitched',rise:2.297,cover:slate},gableEnds:[1],
    source:'OS city plate, stores between the Bell Inn and Jesus College.',
    inferred:'Internal party line, door into the narrow court and gable fenestration.'},store).ends[1]
  end.door({id:'store',x:1.379,width:1.436,height:2.285,kind:'boarded',paint:green,sill:.1,paired:true})
  end.opening({id:'workroom',kind:'fixed',x:-1.397,y:1.58,width:1.283,height:1.433,lights:3,rows:2,trim:oak})
  for(const side of sides)end.opening({id:'room-'+side,kind:'sash',x:1.397*side,y:4.716,width:1.101,height:1.625,lights:2})
  range(312.19,197,342.1,186.9,9.06,6.1,9,brick)
  range(341.7,185.9,347,184.1,9.7,5.9,2,lime)
  range(342.5,188.8,348.2,186.84,2.995,3.52,2)
  wall(354.9,207.1,350,192,2.15)

  // South side. The irregular gap beyond the vaults extends into
  // the former coaching yard. Oxford History, Inns and hotels, Roebuck.
  range(332.2,224.44,322.3,228,13.7,8.4,3,lime,{rearFrom:2,above:5.79})
  range(339.5,221.9,332.2,224.44,10.3,6.12,2)
  range(350.3,218.06,339.5,221.9,8.35,8.22,4,stone,{sign:'ROEBUCK VAULTS'})
  range(357.2,215.63,353.2,217.04,8.4,5.5,1,brick)
  range(370.7,210.98,360.1,214.73,10.35,6.37,3,lime)
  roebuckStores()
  range(367.1,224.7,372.7,223.1,2.6,4.86,2)
  range(367.9,237.5,374.85,235.9,12.16,5.17,2)
  range(360.4,240.1,369.4,237.4,5.54,6.29,3,stone)
  range(360.2,240.7,345.3,246.1,4.86,5.91,4)
  roebuckDrive()
  range(342.5,257.14,331.74,260.47,3.83,4.53,3,brick)
  range(369.5,246.3,377.27,243.99,8.11,4.21,3)
  // West wall of the market follows an independent bearing.
  range(376,245.41,377.7,253.81,3.54,4.17,2,stone)
  range(378.5,254,384.52,280.9,1.82,4.28,7)
  wall(371.22,280.51,372.76,283.14,2.22)
  roebuckGate()
  range(363.1,283.01,371.22,280.51,4.42,3.94,3)
  range(344.22,286.94,361.8,281.49,2.96,4.07,5,stone)
  wall(372.76,283.14,380,278.92,2.15)
  wall(380,278.92,385.6,281.78,2.15)
}

// JOJ, 26 August 1854, back entrance into Market Street. Set the
// pintles 3.6 m down the measured returns of the Vaults and its eastern
// neighbour. Re-use of the gated passage after 1866 and ironwork inferred.
function roebuckGate(){
  const s=run(351.506,221.452,354.397,220.435),g=retain(s,'vaults-gate')
  const timber=material('wood','#654835'),metal=material('iron',iron)
  const half=s.w/2,leaf=half-.168
  for(const k of sides){
    const x=k*leaf,post=k*(half-.102)
    const bottom=Math.max(groundLevel(s,x,.023),groundLevel(s,x,leaf))+.076
    g.box(post,1.181,-.112,.216,3.116,.236,timber)
    g.box(post,.116,-.112,.296,.593,.312,material('ashlar',stone))
    g.box(post,2.719,-.112,.271,.115,.312,timber)
    s.obstacle(post,-.112,.296,.312)
    const n=9,pitch=leaf/n
    for(let i=0;i<n;i++)g.box(x,bottom+1.206,(i+.5)*pitch,.078,2.412,pitch-.004,timber)
    for(const z of [.057,leaf-.057])g.box(x-k*.062,bottom+1.205,z,.072,2.409,.108,timber)
    for(const y of [.248,2.183]){
      g.box(x-k*.06,bottom+y,leaf/2,.082,.161,leaf-.119,timber)
      g.box(x-k*.116,bottom+y,.52,.032,.062,1.125,metal)
      g.box(x-k*.061,bottom+y,-.033,.132,.091,.113,metal)
      g.cyl(x-k*.111,bottom+y,-.019,.039,.039,.206,metal,10)
      for(const z of [.183,.574,1.021])g.cyl(x-k*.135,bottom+y,z,.016,.017,.041,metal,8,pi/2)
    }
    g.beam(x-k*.062,bottom+.296,.11,x-k*.062,bottom+2.124,leaf-.11,.096,timber)
    s.obstacle(x-k*.045,leaf/2,.191,leaf)
  }
}

// Early 1907. Pantin figs 15–16 give the two passages, the shared
// gallery above the inner arch, the skew end wall and the stair positions.
// Whole court on one datum, including the stable entrance behind the bar.
export function goldenEntrance(){
  const yard=site(0,0,327,278.5,-.3)
  goldenCourt(yard)
  coachway()
  goldenNorth(yard)
  goldenSouth(yard)
  goldenEast(yard)
  goldenMews(yard)
  gardenStore(yard,31.5,3.43)
}

// The 25-inch City sheet gives a short projection at the south-west
// corner of the cross wing. OXGOX19 figs 3–4 bracket the change between
// the garden in 1878 and room 20 in 1955. Take the later OS outline
// for 1907. The use, roof section and closure of the garden are inferred.
const outshutHead=stockSection('golden-cross-outshut',[[-.5,-.5],[.5,-.5],[-.5,.5]])
function gardenStore(yard,west,back){
  const east=35.64,line=6.67,depth=line-back,eaves=2.97,rise=1.73
  const s=face(yard,(west+east)/2,line)
  s.w=east-west
  const clay=material('tile',tile),body=material('brick',brick),lead=material('lead','#696865')
  const {front}=streetRange({id:'golden-cross/garden-store',period:1907,depth,eaves,wall:body,
    roof:{kind:'lean-to',rise,cover:clay},eavesTrim:false,
    source:'OS 25-inch City sheet, southern projection. OXGOX19 figs 3–4.',
    inferred:'Brickwork, tiled outshut, boarded yard door and fixed work light.'},s,f=>{
    const w=f.w,fall=rise/depth,slope=Math.atan(fall),cos=Math.cos(slope)
    const top=eaves+.13/cos,edge=.09,run=depth+edge
    f.box(0,eaves+rise/2,-depth/2,w,rise,depth,outshutHead(body))
    f.box(.034,top+rise-run*fall/2-.065*cos,edge-run/2-.065*Math.sin(slope),
      w+.068,.13,run/cos,clay,0,0,slope)
    const drip=top-edge*fall
    laidEaves(f,[-w/2,drip,edge],[w/2+.068,drip,edge],fall,clay)
    // Back chase below the stone gable, stepped soakers against the
    // taller brick link. Discharge at this end clear of the garden wall.
    f.box(0,top+rise+.062,-depth+.016,w,.224,.042,lead)
    f.box(0,top+rise-.052,-depth+.112,w,.032,.25,lead,0,0,slope)
    f.box(-w/2+.079,top+rise/2+.013,-depth/2,.16,.032,depth/cos,lead,0,0,slope)
    const n=Math.round(rise/.146),step=depth/n
    for(let i=0;i<n;i++)f.box(-w/2+.016,top+(i+.8)*rise/n,-(i+.5)*step,.039,.295,step+.016,lead)
    f.box(0,eaves-.081,.025,w,.177,.063,material('wood',oak))
    const pipe=-w/2+.29
    eavesGutter(f,w,eaves-.028)
    fallPipe(f,pipe,eaves-.028,groundLevel(f,pipe))
  })
  front.door({id:'yard',x:.81,width:1.59,height:2.27,sill:.1,kind:'boarded',paired:true,paint:green})
  front.opening({id:'work',x:-1.11,y:1.694,width:1.164,height:1.078,kind:'fixed',lights:3,rows:2,trim:material('wood',oak)})
  front.box(.81,2.458,.012,2.01,.176,.252,material('ashlar',trim))
  front.box(-1.11,2.318,.012,1.54,.17,.245,material('wood',oak))
}
