import * as T from 'three'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {laidEaves} from '../../architecture/roofs/cover.js'
import {retain} from '../../core/placement.js'
import {elevation,sash as measuredSash} from './cornmarket.js'
import {band} from './cornmarketEastJoinery.js'
import {setts} from '../../landscape/sett.js'
import {site} from '../../core/site.js'
import {grid} from '../../survey/southRoads.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {roebuckDrive,roebuckStores} from './cornmarketEastHotel.js'
import {run,face,wall,shell,pitch,sash,opening,stack,door,arch,pi,sides,brick,trim,stone,slate,oak,iron,gilt,pane,groundLevel} from '../../architecture/range.js'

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
  range(359.4,251.91,351.31,254.41,4.36,4.31,2,stone)
  range(369.5,246.3,377.27,243.99,8.11,4.21,3)
  // West wall of the market follows an independent bearing.
  range(376,245.41,377.7,253.81,3.54,4.17,2,stone)
  range(378.5,254,384.52,280.9,1.82,4.28,7)
  // The long outbuilding is the return of the L-shaped stable block.
  // Separate its service court from the enclosed yard behind the High.
  range(365.1,255.98,370.21,254.6,9.18,5.18,2,brick)
  range(370.21,254.6,373.8,267.04,4.07,4.53,3,stone)
  const stable=run(373.8,267.04,377.72,265.91)
  opening(stable,0,2.42,1.27,1.2,3,1,oak)
  wall(377.72,265.91,381.05,265,2.14)
  wall(369.45,272.33,373.8,267.04,2.22)
  wall(369.45,272.33,371.22,280.51,2.22)
  wall(371.22,280.51,372.76,283.14,2.22)
  const court=site(0,0,375.1,274.04,-.28)
  // Paving and a shallow planted bed inside the division. The garden
  // shown on the earlier plan may have been a working yard by 1909.
  court.box(0,-.37,0,8.7,.88,10.4,'#a7957c')
  court.box(0,.18,0,3.5,.33,4.62,stone)
  court.box(0,.34,0,3.18,.063,4.29,'#685437')
  court.block(0,0,3.5,4.62,false)
  for(const k of sides)for(let i=-2;i<=2;i++)
    court.ball(k*.89,.57,i*.82,.59,.33,.48,i%2?'#697541':'#576034')
  roebuckGate()
  range(363.1,283.01,371.22,280.51,4.42,3.94,3)
  range(344.22,286.94,361.8,281.49,2.96,4.07,5,stone)
  wall(372.76,283.14,380,278.92,2.15)
  wall(380,278.92,385.6,281.78,2.15)
  goldenCross()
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

function goldenCross(){
  // Keep one level through the carriage entrance and across the flags.
  const bearing=-.3,c=Math.cos(bearing),t=Math.sin(bearing)
  const yard=site(0,0,327,278.5,bearing)
  gradeTerrain(316,250,374,293,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const u=c*(a-327)+t*(b-278.5),v=c*(b-278.5)-t*(a-327)
    const d=Math.max(0,-u-2,u-38,Math.abs(v)-7)
    return yard.height+(h-yard.height)*Math.min(1,d/6)
  })
  const b=yard.box
  // Ground, wheel courses and drainage channel in the carriageway.
  const stones=new T.PlaneGeometry(36,8.66)
  const uv=stones.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*9,uv.getY(i)*2.165)
  const paving=new T.Mesh(stones,new T.MeshLambertMaterial({map:setts()}))
  paving.rotation.x=-Math.PI/2
  paving.position.set(18,.052,0)
  paving.receiveShadow=true
  yard.add(paving)
  for(const k of sides)for(let i=0;i<38;i++)
    b((i+.5)*.92,.047,k*.93,.90,.039,.3,i%3?'#a49b8a':'#afa490')
  b(17.5,.056,0,35,.016,.11,'#675e4e')
  innRanges(yard)
  // Tether rails and mounting block along the enclosed yard.
  for(const x of [16.25,27.41]){
    for(const k of sides){
      b(x+k*1.81,.54,-3.02,.19,1.31,.19,oak)
      b(x+k*1.81,1.21,-3.02,.24,.09,.24,iron)
    }
    b(x,1,-3.02,3.94,.13,.13,oak)
    yard.block(x,-3.02,3.94,.19,false)
  }
  for(let i=0;i<3;i++)b(11.4+i*.38,.13+i*.104,2.53,.39,.33+i*.21,.91,stone)
  yard.block(11.78,2.53,1.14,.91,false)
  for(const [x,z] of [[33.62,2.75],[32.78,2.74],[33.4,1.96],[11.42,-2.92]]){
    for(const k of sides){
      yard.cyl(x,.56+k*.23,z,k>0?.32:.389,k<0?.32:.389,.46,'#805631',12)
      for(const dy of [.17,.38])yard.cyl(x,.56+k*dy,z,.4-dy*.14,.4-dy*.14,.058,iron,12)
    }
    yard.block(x,z,.71,.71,false)
  }
  for(const x of [10.95,23.88,34.35]){
    b(x,3.41,-3.61,.074,.074,1.21,iron)
    b(x,3.06,-3.08,.35,.46,.35,{gas:'#ebc585'})
    for(const k of sides)b(x,3.06+k*.26,-3.08,.44,.09,.44,iron)
    yard.cyl(x,3.43,-3.08,.063,.34,.21,iron,4)
  }
}
// The 25-inch City sheet gives a short projection at the south-west
// corner of the cross wing. OXGOX19 figs 3–4 bracket the change between
// the garden in 1878 and room 20 in 1955. Take the later OS outline
// for 1909. The use, roof section and closure of the garden are inferred.
const outshutHead=stockSection('golden-cross-outshut',[[-.5,-.5],[.5,-.5],[-.5,.5]])
function gardenStore(yard,west,back){
  const east=39.9,line=6.67,depth=line-back,eaves=2.97,rise=1.73
  const s=face(yard,(west+east)/2,line)
  s.w=east-west
  const clay=material('tile',tile),body=material('brick',brick),lead=material('lead','#696865')
  const {front}=streetRange({id:'golden-cross/garden-store',period:1909,depth,eaves,wall:body,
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
  wall(...yard.survey(east,line),369.45,272.33,2.22)
}

function innRanges(yard){
  // Gill, OXGOX19 (2020) §§2.2.5–7, 3.1–2 and plates 1–3.
  // Surviving ridges checked in Earth at 346,262 and EA 1 m DSM–DTM.
  // Enclosed northern range, no modern passage to the Covered Market.
  const north=face(yard,22.6,-4.1)
  north.w=25.4
  const rear=shell(north,7.88,6.29,3.41,lime,tile)
  for(let i=-4;i<=4;i++){
    const x=i*2.76
    opening(north,x,4.51,1.78,1.48,3,1,oak)
    sash(rear,x,4.46,1.13,1.36,2)
    if(i===-3||i===1||i===4)door(north,x)
    else opening(north,x,1.67,1.63,1.55,3,1,oak)
    north.box(x-1.32,4.61,.06,.16,3.26,.2,oak)
    if(i%3===0)stack(north,x,9.44,-3.91,2,brick)
  }
  for(const y of [3.02,6.08])north.box(0,y,.091,25.47,.19,.23,oak)
  const west=35.1,south=3.67,centre=(south-9.28)/2
  const end=face(yard,west,centre,-pi/2)
  end.w=south+9.28
  shell(end,7.05,5.79,2.55,stone,slate)
  // Only the two bays between the returns look into the court.
  const entry=-1.65-centre,room=1.29-centre
  for(const x of [entry,room])sash(end,x,4.22,1.2,1.53)
  door(end,entry,2.25,2.63)
  sash(end,room,1.62,1.17,1.45)
  gardenStore(yard,west,south)
  for(const [x,w,h] of [[14.08,8.36,8.78],[20.78,5.04,8.27],[25.82,5.04,8.27],[30.24,3.8,7.86]]){
    const s=face(yard,x,3.67,pi)
    s.box(0,h/2-.42,-3.41,w,h+.84,6.82,lime)
    s.block(0,-3.41,w,6.82)
    const g=face(s,0,-3.41,pi/2)
    pitch(g,0,h,0,6.84,w,w*.39,tile,lime)
    for(const k of sides)s.beam(k*w/2,h,.11,0,h+w*.39,.11,.18,oak)
    const u=x<16?-1.34:0
    if(x<16){
      sash(s,1.56,10.03,1.23,1.26)
      door(s,2.44)
      for(const y of [4.36,7.13])sash(s,2.44,y,1.12,1.66)
    }
    for(const y of [4.36,7.13]){
      if(w<4){sash(s,0,y,1.19,1.56);continue}
      s.box(u,y,.32,2.38,2.25,.66,lime)
      const bay=face(s,u,.65)
      opening(bay,0,y,2.08,1.69,3,1,oak)
      arch(bay,0,y+.45,.35,.38,.23,.074,trim)
      for(const k of sides){
        s.box(u+k*1.21,y,.33,.06,1.56,.48,pane)
        s.box(u,y+k*1.14,.39,2.58,.16,.88,oak)
      }
    }
    const ground=face(s,u,x<22?.45:0)
    if(x<22)s.box(u,1.38,.21,3.52,3.12,.45,lime)
    sash(ground,0,1.71,2.32,1.99,4)
    stack(s,w/2-.71,h+.97,-4.63,2,brick)
  }
  const link=face(yard,33.62,south,pi)
  link.w=2.96
  shell(link,6.7,5.53,1.91,brick)
  door(link,0);sash(link,0,4.28,1.04,1.46)
}

// POX0104085 (1907) shows the plain plaster above the Golden Cross
// carriageway and the small Billiards board in its shade. Oxford History
// 4, view north past City Restaurant: upper parapet still continuous.
// Keep the older blind bay when Wilkins rebuilds the adjoining shops.
export function goldenEntrance(){
  const plane=run(326.5,276.9,327.6,280.2)
  const w=plane.w,d=10.54,h=10.088,base=3.474
  const model=building(plane,{id:'cornmarket/5',period:1908,width:w,depth:d,eaves:h,roof:{rise:2.432},
    wall:material('render',lime),source:'POX0104085 (1907), Oxford History 4 and 5, OS 1873–4, OXGOX19 fig. 3.',
    inferred:'Bents and door boards, roof intersection, courtyard windows, paint and position of the suspended board.'})
  const front=elevation(model,'front',plane,{base,skin:true})
  const rear=elevation(model,'yard',face(plane,0,-d,pi),{base,skin:true})
  const frame=retain(front,'golden-cross-coachway',380),b=frame.box
  model.part('carriageway',{kind:'passage',width:2.62,height:3.16,x:0})
  b(0,(h+base)/2,-d/2,w,h-base,d-.32,lime)
  front.footprint(0,-d/2,w,d)
  pitch(front,0,h,-d/2,w,d,2.432,slate,lime)
  for(const y of [5.313,8.426])measuredSash(rear,0,y,1.311,1.769,2)
  b(0,10.191,-.104,w,.381,.226,lime)
  band(front,10.335)
  // Jointed oak bressummer and boards under the rooms. The light
  // stone bases leave the wheel courses free all the way to the court.
  for(let j=-7;j<=7;j++)b(j*.196,3.447,-d/2,.192,.079,d,j%3?'#684a35':'#73523b')
  for(const k of sides){
    const thick=w/2-1.474
    b(k*(1.474+thick/2),1.243,-d/2,thick,4.454,d,stone)
    front.block(k*(1.474+thick/2),-d/2,thick,d,false)
    for(const y of [.249,.751,2.822,3.274])b(k*1.485,y,-d/2,.1,.091,d,oak)
    b(k*1.512,1.621,.024,.277,3.484,.334,oak)
    for(const y of [.372,2.717,2.86,3.227])b(k*1.517,y,.064,.354,.142,.417,green)
    for(let j=0;j<10;j++){
      const z=-.28-j*.226
      b(k*1.418,1.422,z,.074,2.587,.221,green)
    }
    for(const y of [.476,2.244]){
      b(k*1.365,y,-1.259,.052,.085,2.219,iron)
      for(let j=0;j<7;j++)frame.ball(k*1.324,y,-.287-j*.304,.021,.027,.026,gilt)
    }
    frame.cyl(k*1.465,.333,.176,.107,.162,.716,iron,10)
    frame.ball(k*1.465,.694,.176,.109,.063,.109,iron)
  }
  for(let j=0;j<5;j++){
    const z=-.128-j*(d-.256)/4
    b(0,3.306,z,3.06,.244,.256,oak)
    for(const k of sides){
      b(k*1.444,1.632,z,.178,3.473,.244,oak)
      b(k*1.45,.442,z,.276,.824,.355,stone)
      frame.beam(k*1.431,2.538,z,k*.876,3.232,z,.141,oak)
      b(k*1.379,2.614,z,.206,.216,.262,oak)
      front.obstacle(k*1.45,z,.276,.355)
    }
  }
  b(0,3.443,.131,w,.524,.354,green)
  for(const y of [3.168,3.71])b(0,y,.201,w+.022,.075,.438,oak)
  front.sign('GOLDEN CROSS HOTEL',0,3.443,.313,w-.209,.391,green,gilt,0,{style:'oak',font:'roman'})
  // Set the board on the north side, outside the clear central headroom.
  b(-.799,2.992,.189,1.079,.281,.086,green)
  for(const x of [-1.245,-.353])b(x,3.193,.189,.029,.185,.029,iron)
  front.sign('BILLIARDS',-.799,2.992,.236,.991,.243,green,trim)
}
