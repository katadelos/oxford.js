import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {face,run,pi,sides,stack} from '../../architecture/range.js'
import {facingDepth,facade} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {hip} from '../../architecture/hipped.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {yardGate} from '../../architecture/yardGate.js'
import {path,parcel} from '../../landscape/cover.js'
import {plan,brick,rubble,dress,iron,oak,slate,door,range,skew,boundary,drip} from './tidmarshFabric.js'

const malt=plan+'. Historic England, Maltings Appendices p.27 (Stopes 1883); aerial POX0123301; POX0563849'
const coal=plan+'. Minn POX0110045 and Taunt POX0112583 before rebuilding Pacey’s Bridge'
const lime=material('rubble','#b49b76'),red=material('brick','#97553a')
const paint=material('paint','#cabda0'),dark=material('iron','#45423b')
const low=material('rubble','#766755')
const pitch='#484645'

function vent(f,id,x,y,w=.94,h=.84,trim=paint){
  f.opening({id,kind:'fixed',x,y,width:w,height:h,lights:3,rows:2,bars:0,trim,sill:dress})
  f.box(x,y+h/2+.071,.019,w+.297,.153,.2,dress)
}

// The 1956 fire and conversion make the later drying block a poor
// guide. Use only the low walls and the irregular ventilation pattern
// either side of the turn. POX0563849 has nine middle lights but only
// five above, beginning well back from the stone return.
function growingFloor(south,joint,depth){
  const s=run(...south,...joint),w=s.w,eaves=5.79,rise=3.32,base=-1.54
  const model=building(s,{id:'tidmarsh/malt-floor',period:1907,source:malt,
    inferred:'Surviving vents used for spacing. Roof pitch, northern return and old rear lights provisional.',
    width:w,depth,eaves,base,wall:red,roof:{kind:'hipped',cover:slate,rise}})
  s.block(0,-depth/2,w,depth)
  s.box(0,(base+eaves)/2,-depth/2,w-2*facingDepth,eaves-base,depth-2*facingDepth,lime)
  const plane=face(s,0,0)
  // Split the wall on each side of every vent, so its lower rebates
  // continue into the ragstone. No facing layer in front of a cut.
  plane.cut=facade(plane,w,eaves,base,(x,y,z,b,h,d)=>{
    const bottom=y-h/2,top=y+h/2,bed=1.699
    for(const [lo,hi,wall] of [[bottom,Math.min(top,bed),low],[Math.max(bottom,bed),top,red]])
      if(hi>lo)plane.box(x,(hi+lo)/2,z,b,hi-lo,d,wall)
  })
  const lane=model.elevation('lane',plane)
  const bridge=model.elevation('bridge',face(s,-w/2,-depth/2,-pi/2),{width:depth,skin:true,wall:lime})
  const back=model.elevation('water',face(s,0,-depth,pi),{skin:true,wall:lime})
  const north=model.elevation('yard',face(s,w/2,-depth/2,pi/2),{width:depth,skin:true,wall:lime})
  // Lane and river lengths meet on a long slate ridge. The surviving
  // bridge hip cuts back at a shallower angle than the kiln behind it.
  hip(face(s,0,-depth/2),w,depth,eaves,rise,slate)
  const step=w/9
  for(let i=0;i<9;i++){
    const x=(i-4)*step
    vent(lane,'malt-'+i,x,2.93)
    vent(lane,'barley-'+i,x,1.064,.92,.809)
    if(i===2||i>=4&&i<8)vent(lane,'high-'+i,x-step*.48,4.58,.833,.792)
    if(i!==8)vent(back,'middle-'+i,-x,2.93)
    if(i===5)door(back,'service',-x,1.54,2.16)
    else if(i!==8)vent(back,'low-'+i,-x,1.09)
    if(i===2||i===4||i===7)vent(back,'high-'+i,-x,4.59,.84,.75)
  }
  for(const x of [-4.99,.12,4.78]){
    for(const y of [2.93,4.58])vent(bridge,'vent-'+x+'-'+y,x,y,1.044,.837)
    for(const k of sides)bridge.box(x+k*.608,3.74,.025,.154,2.59,.139,dress)
  }
  for(const k of sides)vent(bridge,'ground-'+k,k*3.47,1.094,1.16,.952)
  door(north,'floor',-5.09,1.71,2.28)
  vent(north,'cart',-5.03,3.8,.99,1.013)
  drip(lane,eaves,-w/2+.192,-step*1.5,step*2.5)
  drip(back,eaves,-w/2+.219,step*1.5,w/2-.17)
  bridge.box(0,eaves-.064,.109,depth,.171,.183,iron)
}

// Before the fire. Twin draught heads, shutters and the hooded loading
// doors are deduced from the work, not the replacement office windows.
function dryingHouse(joint,gate){
  const s=run(...joint,...gate),d=8.34,h=8.27,rise=3.658
  const draw=[-3.87,3.87]
  const kiln=range('kilns',joint,gate,d,h,rise,red,malt,
    'Kiln roof above the old walls and louvred terminals reconstructed from function.',sides,
    f=>roofPlanes(f,{wings:[{y:h,z:-d/2,width:s.w,depth:d,rise}],colour:pitch,
      openings:draw.map(x=>({plan:roofFootprint({x,z:-d/2,width:2.24,depth:1.56})})),thickness:.13}))
  const {front:f,rear}=kiln
  for(const x of draw){
    const z=-d/2,y=h+rise
    f.box(x,y-.024,z,2.251,1.51,1.566,pitch)
    for(const k of sides){
      for(const j of sides)f.box(x+k*1.109,y+.287,z+j*.763,.114,2.144,.114,oak)
      for(let i=0;i<5;i++){
        f.box(x,y+.041+.155*i,z+k*.793,2.16,.074,.167,'#756753',0,0,-k*.345)
        f.box(x+k*1.124,y+.041+.155*i,z, .158,.073,1.497,'#756753',0,k*.345)
      }
    }
    hip(face(f,x,z),2.51,1.81,y+.855,.684,pitch)
  }
  for(const [i,x] of [-7.86,-4.34,2.31,5.36,8.23].entries()){
    vent(f,'air-'+i,x,2.01,.631,1.116,dark)
    if(i!==2)vent(f,'upper-'+i,x,5.71,.768,1.274,dark)
  }
  for(const k of sides){
    const x=k*6.1
    f.box(x,h/2-.198,.043,.374,h+.299,.187,red)
    f.box(x,h-.18,.093,.618,.296,.334,dress)
  }
  // The sack hoist is on the court, clear of the street wall.
  const x=-2.51
  for(const [i,y] of [.19,3.13,5.79].entries())
    rear.door({id:'taking-in-'+i,x,width:1.95,height:2.109,paired:true,kind:'boarded',sill:y,trim:oak,paint:'#47382d'})
  const hoist=retain(rear,'malt-hoist')
  hoist.box(x,8.017,1.16,.213,.239,2.81,oak)
  // Put the braces under the ends of the crosshead. The upper
  // doors must open their full width between them.
  hoist.box(x,7.841,1.64,2.66,.21,.205,oak)
  for(const k of sides){
    const u=x+1.19*k
    hoist.beam(u,6.73,.041,u,7.797,1.64,.161,oak)
    hoist.box(u,7.933,.834,.165,.184,1.761,oak)
    hoist.box(x+k*.106,7.871,2.252,.05,.496,.179,iron)
  }
  hoist.cyl(x,7.689,2.252,.194,.194,.132,iron,12,pi/2)
  hoist.cyl(x,7.689,2.252,.052,.052,.346,oak,8,pi/2)
  hoist.cyl(x,5.745,2.436,.014,.014,3.934,'#917252',5)
  hoist.cyl(x,3.772,2.436,.07,.055,.197,iron,7)
  hoist.beam(x,3.701,2.436,x-.084,3.579,2.436,.046,iron)
  hoist.beam(x-.084,3.579,2.436,x+.096,3.549,2.436,.046,iron)
  hoist.beam(x+.096,3.549,2.436,x+.122,3.685,2.436,.046,iron)
  for(const y of [2.21,4.19,6.37]){
    for(const x of [-7.85,-5.55,.54])vent(rear,'intake-'+x+'-'+y,x,y,.824,.94,dark)
    for(const k of sides)vent(kiln.ends[1],'end-'+k+'-'+y,k*2.42,y,.891,.881,dark)
  }
  door(kiln.ends[1],'entry',0,1.34,2.32)
  drip(f,h,-9.77,9.71)
  drip(rear,h,-9.76,9.682)
}

function upperStore(){
  // One sash over a completely open bay on the river face, with a
  // projecting boarded discharge box. Compare POX0112583 to the
  // block north of the coal yard on OA fig 10.
  const s=run(-139.49,256.81,-133.65,256.17),w=s.w,d=14.31,h=5.73,y=2.581
  const model=building(s,{id:'tidmarsh/bridge-loft',width:w,depth:d,eaves:h,base:y,period:1907,source:coal,
    inferred:'Under-loft staging, number of river windows, use of sluice box and depth',
    wall:brick,roof:{kind:'hipped',rise:1.31,cover:slate}})
  s.footprint(0,-d/2,w,d)
  s.box(0,y-.113,-d/2,w,.224,d,oak)
  s.box(0,(y+h)/2,-d/2,w-2*facingDepth,h-y,d-2*facingDepth,brick)
  const front=model.elevation('yard',s,{skin:true})
  const river=model.elevation('stream',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true})
  const road=model.elevation('road',face(s,0,-d,pi),{skin:true})
  const side=model.elevation('coal',face(s,w/2,-d/2,pi/2),{width:d,skin:true})
  const light=(f,id,x)=>f.opening({id,kind:'sash',lights:3,rows:4,x,y:4.181,width:1.116,height:1.476,trim:paint})
  light(front,'sash',0)
  for(const j of sides)light(road,'by-bridge-'+j,j*1.433)
  for(const x of [-4.82,-.716,3.867])light(side,'yard-'+x,x)
  for(const x of [-4.21,.31])light(river,'river-'+x,x)
  hip(face(s,0,-d/2),w,d,h,1.31,slate)
  s.box(0,.947,-d+.19,w,3.05,.38,brick)
  s.obstacle(0,-d+.19,w,.38)
  const u=river.w/2-1.61
  for(const z of [-1.61+1.177,-1.61-1.177,-6.47,-10.22,-d+.391]){
    s.box(0,y-.293,z,w,.269,.259,oak)
    for(const k of sides){
      const x=k*(w/2-.188)
      s.box(x,.647,z,.237,3.21,.237,oak)
      s.box(x,.075,z,.395,.59,.395,rubble)
      s.beam(x,1.59,z,x-k*.689,2.286,z,.154,oak)
      s.obstacle(x,z,.391,.391)
    }
  }
  for(const k of sides){
    const t=u+k*1.177
    river.box(t,3.89,.941,.139,2.83,2.14,oak)
    river.beam(t,1.63,-.188,t,2.546,1.463,.167,oak)
  }
  for(let i=0;i<13;i++)river.box(u,2.589+i*.206,1.927,2.57,.197,.091,'#665749')
  river.box(u,5.277,.94,2.711,.164,2.247,slate,0,0,.063)
  for(const k of sides)river.box(u+k*.814,3.892,2.016,.117,2.642,.137,iron)
  return s.survey(w/2,-d)
}

// Working assumption for the two bins along the river fence. Neither
// stock level nor partitions are surveyed. Keep the triangular turn
// to the loading doors clear of the stops and their raking props.
function bins(){
  const frame=run(-135.42,271.37,-138.17,258.74),draw=mouldings(frame,265)
  const shade=['#262527','#393836','#343438','#46423c'].map(t=>new Color(t))
  for(const x of [-5.72,0,5.72]){
    for(const z of [.45,1.79,3.25])frame.box(x,.592,z,.171,1.982,.169,oak)
    for(let j=0;j<6;j++)frame.box(x+.142,.093+j*.246,1.89,.127,.235,3.19,'#685343')
  }
  for(const k of sides){
    const x=k*2.854,h=k<0?1.19:.817
    for(let j=0;j<6;j++)frame.box(x,.093+j*.246,.421,5.709,.24,.152,'#554336')
    const crest=[.54,.83,1.03,.99,1.09,.7,.87,.61],toe=[2.88,3.29,3.72,3.51,3.42,3.78,3.41,2.92]
    let prev
    for(let j=0;j<crest.length;j++){
      const u=x-2.679+j*.765,hj=h*crest[k===1?7-j:j]
      const row=[[u,hj,.469],[u,hj+.129,1.056],[u,.43*hj,2.51],[u,-.22, toe[j]]]
      if(j>0)for(let q=1;q<row.length;q++){
        draw(shade[(j+q)%4],prev[q-1],prev[q],row[q])
        draw(shade[(j+2*q)%4],prev[q-1],row[q],row[q-1])
      }
      prev=row
      frame.box(u,.042,toe[j]-.111,.317,.272,.292,shade[j%4],j,.284)
    }
  }
  frame.obstacle(0,2,11.74,3.49)
}

function merchant(loft){
  // Narrow gabled pair beside the office yard. The corner follows
  // the lane, but the southern block turns across it to the river.
  const from=[-106.81,269.92],to=[-116.73,246.81],end=[-103.73,277.09]
  const use='Divisions and bay count provisional. Side and yard elevations interpreted from OS only.'
  const row=range('coal-store',from,to,8.34,5.76,3.12,brick,coal,use,[1])
  for(const [i,x] of [-10.68,-7.63,-4.39,-.39,3.36,7.04,10.66].entries()){
    if(i===2||i===6)door(row.front,'doors-'+i,x,2.44,2.612)
    else if(i!==1)vent(row.front,'low-'+i,x,1.66,1.14,1.243,dark)
    vent(row.front,'top-'+i,x,4.372,1.241,1.34,dark)
    if(i===0||i===4)door(row.rear,'loading-'+i,-x,2.582,2.73)
    else vent(row.rear,'yard-'+i,-x,1.84,1.264,1.402,dark)
    if(i%2===1)vent(row.rear,'upper-'+i,-x,4.46,1.237,1.198,dark)
  }
  drip(row.front,5.76,-11.63,5.364)
  drip(row.rear,5.76,-8.86,8.994)
  const corner=skew('coal-office',[[-118.82,241.76],[-126.27,242.02],[-124.39,250.10],to],
    6.39,.842,brick,coal,'Two sashes and office door inferred. Gable after Minn 1922.',[0,2])
  for(const x of [-1.39,1.39])corner.front.opening({id:'upper-'+x,kind:'sash',x,y:4.701,width:1.147,height:1.692})
  corner.front.opening({id:'office',kind:'sash',x:-1.39,y:1.739,width:1.253,height:1.774})
  door(corner.front,'door',1.39,1.184,2.397)
  for(const g of [corner.right,corner.left]){
    for(const k of sides)g.opening({id:'upper-'+k,kind:'sash',x:k*.234*g.w,y:4.79,width:1.16,height:1.59})
    vent(g,'ground',-.09,1.84,1.26,1.634)
  }
  stack(corner.front,0,9.11,-5.311,2,brick)
  const gate=run(-126.27,242.02,...loft)
  yardGate(retain(gate,'coal-gate'),{clear:3.766,height:1.927,wall:brick,cap:dress})
  path([gate.survey(0,.52),[-128.44,252.08],[-123.85,267.16],[-121.1,275.58]],3.11)
  bins()
  const arm=skew('cross-store',[[-126.94,287.44],end,from,[-131.49,280.51]],5.73,.68,rubble,plan,use,[1,3])
  for(const x of [-3.91,-.45,3.11,6.95,10.24]){
    if(x===-.45)door(arm.front,'doors',x,2.11,2.56)
    else vent(arm.front,'low-'+x,x,1.71,1.02,1.113,dark)
    vent(arm.front,'top-'+x,x,4.23,1.07,1.19,dark)
  }
  for(const x of [-2.48,1.51,9.802])vent(arm.rear,'yard-'+x,x,3.98,1.141,1.45)
  door(arm.rear,'coal',5.48,2.36,2.53)
  vent(arm.right,'lane',0,3,1.09,1.833)
  const rear=skew('stream-store',[[-126.94,287.44],[-117.01,302.42],[-112.93,299.34],[-120.62,284.624]],
    4.78,.74,brick,plan,use,[1,3])
  for(const x of [-5.514,-1.852,1.594,5.776])vent(rear.front,'water-'+x,x,3.592,1.234,1.143,dark)
  door(rear.rear,'double',1.458,2.34,2.883)
  vent(rear.rear,'loft',-2.78,3.51,1.21,1.24,dark)
  const shed=skew('south-shed',[[-117.01,302.42],[-112.71,308.97],[-109.31,306.38],[-112.93,299.34]],
    3.21,.584,rubble,plan,'Yard doors and vent. Lower roof abuts the wider store.',[3])
  door(shed.rear,'yard',-.661,1.774,2.28)
  vent(shed.front,'water',1.41,1.947,1.34,1.09,dark)
  // Gangway behind the coal store to the side of the house.
  const gap=run(-101.78,282.86,...end)
  yardGate(retain(gap,'malt-gate'),{clear:3.239,height:1.678,wall:rubble,cap:dress})
  boundary([[-139.49,256.81],[-136.85,269.36],[-131.49,280.51]],1.57,brick)
}

export function maltHouse(){
  const south=[-82.51,327.81],joint=[-93.842,301.377],gate=[-101.78,282.86]
  growingFloor(south,joint,14.71)
  dryingHouse(joint,gate)
  merchant(upperStore())
  parcel([[-141.08,242.01],[-118.81,241.76],[-103.73,277.09],gate,south,[-96.03,333.606],
    [-109.11,314.31],[-117.01,302.42],[-131.49,280.51],[-136.85,269.36],[-139.49,256.81]],
    {colour:'#877760',height:0,priority:19})
  path([[-102.755,279.975],[-114.53,285.16],[-110.1,296.34],[-108,305]],3.04)
}
