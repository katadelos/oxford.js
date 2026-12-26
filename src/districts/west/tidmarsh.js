import {maltHouse} from './tidmarshMalt.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {material} from '../../architecture/materials.js'
import {face,run,sides,stack,pi} from '../../architecture/range.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {building} from '../../architecture/building.js'
import {gateTower,projection,stoneLight} from '../../architecture/stoneRange.js'
import {yardGate} from '../../architecture/yardGate.js'
import {ironwork} from '../../architecture/railings.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {gableFace} from '../../architecture/gable.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {plan,rubble,brick,dress,iron,slate,door,range,skew,drip,boundary,flags} from './tidmarshFabric.js'

// c.1907. The 1900 outline sits several metres north of the survey in
// fig 10. Register fig 9a at the Armoury road gate and Quaking approach,
// check the east gable against the city plate. Disregard its replacement
// County Offices and the later shed filling the drill ground.
const minn=plan+'. Minn POX0105802 (Feb 1911), OA fig 39, §3.2.26. OXTL94 pp.5,8 (sold to county 1897)'
const schoolWall=material('brick','#874e3d')
const schoolTrim=material('ashlar','#bcad92')

function school(){
  // Two steep cross-gables, a much smaller central porch, and a third
  // gable *facing the lane*. No evidence the Feb 1911 posters were here
  // in 1907. The unpierced wall beneath them is an inference.
  const from=[-87.64,247.43],to=[-105.14,244.59],depth=7.64,eaves=6.24,rise=4.53
  const width=Math.hypot(to[0]-from[0],to[1]-from[1])
  const cross=5.2,station=(width-cross)/2,top=4.47
  const chimney={x:-2.74,z:-4.05,width:1.334,depth:.736}
  const {front:f,rear,ends}=range('school',from,to,depth,eaves,rise,schoolWall,minn,
    'Central and playground bays, colour and west wall behind advertising',sides,s=>{
      const wings=[{width,depth,y:eaves,z:-depth/2,rise}]
      for(const k of sides)wings.push({x:k*station,y:eaves,z:-depth/4,width:depth/2,
        depth:cross,rise:top,yaw:pi/2})
      roofPlanes(s,{colour:slate,thickness:.101,wings,openings:[{plan:roofFootprint(chimney)}]})
    })
  stack(f,chimney.x,eaves+rise+.09,chimney.z,3,schoolWall)
  // The lamp and the corner plate bracket the transom on Minn's
  // nearest window. Keep it well above half-height, with a ledge
  // in front of the long lights and a second short row above.
  const light=(g,id,x,w)=>{
    stoneLight(g,id,x,3.18,w,3.96,3,0,{trim:schoolTrim,sill:schoolTrim,rows:8})
    g.box(x,4.02,-.069,w+.14,.164,.329,schoolTrim)
    g.box(x,4.096,.078,w+.18,.053,.174,dress,0,0,.137)
    for(const k of sides)g.box(x+k*(w/2+.074),3.156,.039,.151,4.129,.158,schoolTrim)
    g.box(x,1.112,.069,w+.351,.169,.312,schoolTrim,0,0,.071)
  }
  const trimGable=(g,w,h)=>{
    for(const k of sides)g.beam(k*w/2,eaves+.048,.041,0,eaves+h+.117,.041,.176,schoolTrim)
  }
  for(const k of sides){
    const x=k*station,g=face(f,x,0)
    gableFace(g,{width:cross,base:eaves,eaves,rise:top,wall:schoolWall})
    const end=f.elevation(k<0?'east-peak':'west-peak',g,{width:cross,base:eaves,top:eaves+top})
    trimGable(end,cross,top)
    stoneLight(end,'slit',0,eaves+1.42,.414,.892,1,0,{trim:schoolTrim})
    const finial=retain(end,'school-bud')
    finial.cyl(0,eaves+top+.356,0,.067,.141,.642,dress,8)
    finial.ball(0,eaves+top+.679,0,.115,.179,.115,dress)
    for(const j of sides)finial.ball(j*.093,eaves+top+.611,0,.094,.089,.08,dress)
    finial.cyl(0,eaves+top+.874,0,.036,.092,.199,dress,8)
    light(f,k<0?'east-room':'west-room',x,2.79)
    f.box(x,eaves-.45,.035,3.18,.367,.134,schoolTrim)
    f.box(x,eaves-.242,.088,3.28,.076,.186,dress)
  }
  trimGable(ends[1],depth,rise)
  const pinnacle=retain(ends[1],'school-pinnacle')
  pinnacle.cyl(0,eaves+rise+.49,-.13,.181,.228,1.19,schoolWall,10)
  for(const dy of [.32,1.087])pinnacle.cyl(0,eaves+rise+dy,-.13,.24,.24,.128,schoolTrim,10)
  light(ends[-1],'east',0,2.67)
  light(f,'inner-east',-2.694,2.28)
  light(f,'inner-west',2.694,2.28)
  door(f,'door',0,1.43,2.77)
  for(const k of sides){
    f.box(k*.96,1.64,.151,.292,3.27,.453,schoolTrim)
    f.beam(k*1.194,3.19,.245,0,5.944,.245,.214,schoolTrim)
  }
  f.gable(0,3.08,.119,.338,2.77,2.24,schoolWall,pi/2)
  f.box(0,3.12,.183,2.169,.214,.419,schoolTrim)
  stoneLight(rear,'east-room',6.74,3.1,2.81,3.62,3,1,{trim:schoolTrim})
  stoneLight(rear,'west-room',-.52,3.1,2.81,3.62,3,1,{trim:schoolTrim})
  door(rear,'playground',3.12,1.45,2.55)
  drip(rear,eaves,-2.83,8.9)
  for(const k of sides)f.box(k*2.143,6.125,.147,4.286,.134,.165,iron)
  for(const x of [-4.316,4.316])f.cyl(x,3.021,.146,.06,.06,6.13,iron,7)
  perimeter([f,ends[1],rear,ends[-1]]).moulding({y:.39,colour:rubble,
    profile:[[0,-.7],[.102,-.7],[.102,.26],[.034,.315],[0,.315]]})
  schoolLamp()
}

// The corner lantern in fig 39 has a short neck and two thin rising
// struts below the bowl. Infer six sides from the broad skirt.
function schoolLamp(){
  const base=site(0,0,-105.08,243.83,.163),s=retain(base,'corner-lantern')
  s.cyl(0,.216,0,.129,.207,1.01,iron,10)
  s.cyl(0,2.21,0,.057,.091,3.163,iron,10)
  for(const y of [.77,.924,3.592,3.776])s.cyl(0,y,0,.132,.132,.094,iron,10)
  for(const k of sides)s.beam(k*.07,3.63,0,k*.219,3.899,0,.041,iron)
  s.cyl(0,3.906,0,.248,.228,.069,iron,6)
  base.cyl(0,4.19,0,.336,.225,.544,{gas:'#e3dabc'},6)
  for(let i=0;i<6;i++){
    const x=Math.cos(i*pi/3),z=Math.sin(i*pi/3)
    s.beam(.225*x,3.921,.225*z,.342*x,4.452,.342*z,.029,iron)
  }
  s.cyl(0,4.458,0,.392,.392,.05,iron,6)
  s.cyl(0,4.559,0,.113,.412,.182,'#655f52',6)
  s.cyl(0,4.69,0,.079,.12,.149,iron,8)
  s.cyl(0,4.795,0,.099,.085,.089,iron,8)
  base.obstacle(0,0,.36,.36)
}

// The school yard pinches behind the two returns. The little middle
// door and high vent are legible at the break in the bill posting.
function schoolYard(){
  const a=[-106.364,252.131],b=[-101.29,252.934],c=[-103.48,258.19],d=[-99.36,257.4]
  const east=[-97.26,263.87],west=[-100.34,265.01]
  const side=skew('school-entry',[a,c,d,b],5.59,1.12,schoolWall,minn,'Return depth and yard glazing',[0,2])
  door(side.front,'entry',.47,1.11,2.34)
  stoneLight(side.front,'vent',.47,4.22,.87,1.11,2,0,{trim:schoolTrim})
  stoneLight(side.rear,'upper',0,3.44,1.52,2.24,2,0)
  side.front.cyl(1.65,2.78,.141,.067,.067,5.78,iron,7)
  const last=skew('school-return',[c,west,east,d],5.02,.88,schoolWall,minn,
    'Outline after the OS revision, billboard wall and service lights',[0,2])
  door(last.right,'rear',-.57,1.08,2.18)
  stoneLight(last.rear,'upper',0,3.35,1.41,1.71,2,0)
  boundary([west,[-98.78,268.47]],1.89,brick)
  boundary([[-89.78,262.87],[-83.13,259.01],[-78.75,250.86]],1.89,brick)
  boundary([[-78.75,250.86],[-87.64,247.43]],1.97,brick)
  boundary([[-89.78,262.87],[-93.81,255.67],[-96.43,254]],1.59,brick)
  parcel([a,west,[-98.78,268.47],[-83.13,259.01],[-78.75,250.86],[-87.64,247.43],b],gravel)
}

// The eastward view of the end wall (OA fig 40) is after clearance of
// the school. Look back from the coal wharf (fig 22) for the *front*:
// low arched bays either side of a much narrower projected gable.
const police=plan+'. OA figs 22 (c.1900), 40 (Minn, 1911), POX0105803, §3.2.26'
const hallWall=material('rubble','#b1a388')
const stackStone=material('ashlar','#b5a489')
function arched(f,id,x,y,width,height,lights=1){
  f.opening({id,x,y,width,height,kind:'segmental',lights,rows:4,bars:0,
    rise:Math.min(width*.48,.67),trim:dress,sill:dress})
}

function portal(s){
  const depth=15.68,eaves=8.71,rise=2.34
  const model=building(s,{id:'tidmarsh/drill-hall',width:s.w,depth,eaves,
    wall:hallWall,roof:{rise,cover:slate},period:1907,source:police,
    inferred:'Clear width and vault section. Passage follows the 1878 corridor, yard access conjectural.'})
  const [front,back]=gateTower(model,s,{depth,eaves,radius:1.24,spring:2.39,rise:1.19,wall:hallWall})
  for(const g of [front,back]){
    arched(g,'landing',0,5.91,1.44,2.25,2)
    g.box(0,3.97,.036,s.w+.056,.152,.159,dress)
    g.gable(0,eaves,-.15,.297,rise,s.w,hallWall,pi/2)
    for(const k of sides)g.beam(k*s.w/2,eaves+.079,.028,0,eaves+rise+.126,.028,.151,dress)
  }

  // Recessed gate leaves are folded back off the walking line.
  for(const k of sides){
    const x=k*1.156
    for(let i=0;i<8;i++)s.box(x,1.18,-.44-i*.149,.089,2.35,.142,'#4e3d2e')
    for(const y of [.39,1.97])s.box(k*1.091,y,-.964,.058,.094,1.25,iron)
    s.obstacle(x,-.96,.202,1.26)
    s.box(k*2.19,4.16,-depth/2,.223,8.38,depth-.039,hallWall)
    s.box(k*2.24,8.65,-depth/2,.306,.19,depth+.11,dress)
  }
  return {width:depth,depth:s.w,z:-depth/2,y:eaves,rise,yaw:pi/2}
}

function flue(f,x,z,base,top,paired=false){
  const w=paired?1.22:.72
  f.box(x,(base+top)/2,z,w,top-base,.831,stackStone)
  for(const [d,thick] of [[.98,.159],[.168,.207],[0,.132]])
    f.box(x,top-d,z,w+.184,thick,.964,dress)
  for(const off of paired?[-.285,.285]:[0]){
    f.cyl(x+off,top+.32,z,.13,.169,.573,'#8b6650',8)
    f.flue(x+off,top+.604,z)
  }
}

function armoury(lots){
  // One axis governs the entry, its wing divisions, rear door and
  // gravel path. At the rear the path turns into the drill ground.
  const road=run(-52.11,262.99,-70.3,254.93),at=road.survey
  const gate=run(...at(-2.26,0),...at(2.26,0))
  const wings=[portal(gate)],openings=[]
  const rise=4.08
  for(const k of sides){
    const west=k>0,a=west?2.26:-road.w/2,b=west?14.43:-2.26
    const eaves=7.69+gate.datum-run(...at(a,-3.18),...at(b,-3.18)).datum
    const {model,front:f,rear,ends}=range(west?'armoury':'police',at(a,-3.18),at(b,-3.18),
      10.54,eaves,rise,hallWall,police,'Upper floor proportions and rear distribution. Shafts cut into roof.',[k],()=>{
        // Carry both slopes through to the passage axis. The valley in
        // each quadrant is the intersection with its transverse roof.
        const end=west?b:a
        wings.push({width:Math.abs(end),x:end/2,z:-8.45,y:7.69,depth:10.54,rise})
      })
    const bays=west?[-3.88,0,3.88]:[-1.82,1.82]
    for(const [i,x] of bays.entries()){
      arched(f,'office-'+i,x,1.92,1.41,1.94,2)
      arched(f,'upper-'+i,x,5.94,west&&i===1?.68:1.23,1.92,west&&i===1?1:2)
      arched(rear,'upper-'+i,-x,5.97,1.22,1.97,2)
      if(i===0)door(rear,'back',-x,1.37,2.41)
      else arched(rear,'lower-'+i,-x,1.87,1.14,1.77,2)
    }
    const end=ends[k],around=[]
    // The west gable has a pair of narrow lights and a third isolated
    // slit, with an unusually tall round-headed window below it.
    if(west){
      // The narrow shadow left of the paired lights in fig 40 falls
      // from a projecting shaft. Depth and parapet joints inferred.
      const x=-4.171,width=1.84,depth=1.461
      const shaft=projection(model,'shaft',face(end,x,depth),{width,depth,base:-1.43,top:8.391,wall:hallWall})
      around.push({x,width,projection:depth})
      end.block(x,depth/2,width,depth)
      arched(shaft,'slit',0,6.13,.428,1.675)
      end.box(x,8.369,depth/2,width+.127,.149,depth+.128,dress)
      for(const j of sides){
        for(const z of [.21,depth-.213]){
          end.box(x+j*.691,8.61,z,.452,.393,.429,hallWall)
          end.box(x+j*.691,8.844,z,.542,.108,.511,dress)
        }
      }
      for(const [i,x] of [-2.74,-2.04,.76].entries())arched(end,'light-'+i,x,5.88,.468,2.03)
      arched(end,'stairs',.77,2.34,1.96,3.28,2)
      end.door({id:'yard',x:-2.36,width:1.32,height:2.16,sill:.124,
        fanHeight:.69,fanlight:'round',paint:'#40372d',trim:dress,kind:'boarded'})
    }else{
      for(const [i,x] of [-2.37,.21,2.79].entries()){
        arched(end,'room-'+i,x,5.86,.634,1.84)
        arched(end,'cell-'+i,x,2.32,.69,1.13)
      }
    }
    perimeter(west?[f,{face:end,around},rear]:[rear,end,f],{closed:false}).moulding({y:4.01,colour:dress,
      profile:[[0,-.106],[.126,-.106],[.126,.022],[.06,.098],[0,.098]]})
    for(const j of sides)end.beam(j*5.334,7.76,.032,0,11.9,.032,.151,dress)
    for(const g of [f,rear])drip(g,eaves,k*(g.w/2-.29))
    for(const x of west?[-4.91,4.34]:[-2.94,2.92]){
      flue(f,x,-5.788,9.05,13.37,true)
      openings.push({plan:roofFootprint({x:x+(a+b)/2,z:-8.968,width:1.22,depth:.831})})
    }
  }
  roofPlanes(gate,{wings,openings,thickness:.105,colour:slate})
  // The stair turret carries a short slate cap with a
  // louvred lantern below it. The lower shaft beside it stops square.
  const x=2.128,z=-13.847
  gate.cyl(x,6.19,z,.872,.978,13.67,hallWall,12)
  gate.obstacle(x,z,1.84,1.84)
  for(const y of [4.01,9.02,12.75,13.11])gate.cyl(x,y,z,.983,1.012,.188,dress,12)
  const lantern=retain(gate,'armoury-lantern')
  lantern.cyl(x,13.58,z,.761,.761,.98,'#413830',12)
  for(let i=0;i<8;i++){
    const a=pi*i/4
    lantern.cyl(x+.798*Math.sin(a),13.58,z+.798*Math.cos(a),.079,.079,1.06,dress,6)
  }
  lantern.cyl(x,15.08,z,.051,1.087,2.21,slate,12)
  lantern.cyl(x,16.17,z,.032,.071,.538,iron,8)
  flue(gate,6.93,-13.62,-.76,12.64,true)
  gate.obstacle(6.93,-13.62,1.23,.84)

  // Keep's motte wall commences beyond the narrow mouth east of
  // the police wing. A low rail encloses each of the two forecourts.
  for(const [a,b] of [[-road.w/2,-2.26],[2.26,19.14]]){
    const r=run(...at(a,0),...at(b,0))
    boundary([at(a,0),at(b,0)],.53)
    ironwork(r,{x:-r.w/2,width:r.w,height:1.62,rails:[.65,1.39,1.53],spacing:.196})
    for(const k of sides){
      const u=k*(r.w/2-.198)
      r.box(u,.873,0,.379,1.928,.48,rubble)
      r.box(u,1.877,0,.473,.146,.587,dress)
    }
  }
  boundary([at(-road.w/2,0),at(-road.w/2,-3.18)],1.92)
  parcel([at(-road.w/2,3.67),at(-road.w/2,-14.19),at(0,-18),at(17,-18),at(19.14,3.67)],gravel)
  flags(lots,[at(0,4.34),at(0,-16.84)],2.143)
  drillGround(at)
}

// Fig 9a labels the south building Stores. POX0105803 shows the
// paired lights in its otherwise severe west end and a lower lean-to
// in the gap. The west end sits clear of access from the passage.
function drillGround(at){
  const store=range('stores',at(-4.41,-18.98),at(12.08,-18.98),7.39,7.98,4.86,rubble,
    police,'Stair and hoisting doors, yard side and rear lights estimated')
  for(const [i,x] of [-.311,.311].entries())arched(store.ends[1],'pair-'+i,x,6.31,.449,1.73)
  arched(store.ends[1],'low',1.54,2.21,.47,.99)
  for(const k of sides){
    const g=store.ends[k]
    for(const j of sides)g.beam(j*3.77,8.02,.03,0,12.92,.03,.134,dress)
    arched(store.ends[-1],'loft-'+k,k*.347,5.91,.51,1.76)
  }
  for(const [i,x] of [-6.52,-3.78,.13,3.61,6.63].entries()){
    if(i===1)door(store.front,'loading',x,2.48,2.98)
    else arched(store.front,'store-'+i,x,2.15,.86,1.21)
    arched(store.front,'light-'+i,x,5.61,1.11,2.04,2)
    arched(store.rear,'drill-'+i,-x,5.61,1.13,2.07,2)
  }
  door(store.rear,'yard',-2.46,1.76,2.61)
  drip(store.front,7.98,-7.77,7.79)
  drip(store.rear,7.98,-7.77,7.79)
  // Rear return at the east end of the stores, south of the stair.
  const annexe=range('stores-end',at(-.84,-29.26),at(-4.41,-29.26),2.74,3.12,1.32,
    rubble,plan,'Height and low service window')
  stoneLight(annexe.front,'service',.07,1.88,1.1,1.24,2,0)

  const state='Openings, joinery and heights inferred. Guard room and south guard plot from first edition.'
  const guard=range('guard-room',[-89.78,262.87],[-98.78,268.47],5.11,4.33,3.03,rubble,plan,state)
  stoneLight(guard.ends[1],'lane',0,2.17,1.72,2.09,2,0)
  door(guard.rear,'guard',-2.96,1.18,2.35)
  for(const [i,x] of [.12,3.13].entries())stoneLight(guard.rear,'yard-'+i,x,2.03,1.29,1.72,2,0)
  stack(guard.front,-3.28,6.72,-2.77,2,brick)
  const wing=range('guard-wing',guard.rear.survey(-guard.rear.w/2,0),[-93.11,278.67],4.02,
    3.32,1.71,rubble,plan,state,[1])
  stoneLight(wing.front,'lane',-.14,1.82,1.37,1.53,2,0)
  door(wing.ends[1],'watch',.16)
  arched(wing.rear,'yard',.07,1.96,1,1.33)
  const start=[-93.11,278.67],end=[-90.97,286.51],gate=run(...start,...end)
  yardGate(retain(gate,'drill-gate'),{clear:3.09,height:1.97,wall:rubble,cap:dress})
  const south=[-76.36,317.87]
  boundary([end,[-85.06,301.12],south],1.97)
  const house=range('south-guard',south,[-72.13,327.74],5.54,5.67,2.94,rubble,plan,state)
  door(house.front,'entry',1.67,1.27,2.41)
  for(const [i,x] of [-3.34,-.72,2.98].entries()){
    stoneLight(house.front,'room-'+i,x,4.24,1.16,1.48,2,0)
    if(i<2)stoneLight(house.front,'office-'+i,x,1.72,1.16,1.62,2,0)
    stoneLight(house.rear,'back-'+i,-x,4.18,.99,1.37,2,0)
  }
  stoneLight(house.ends[1],'stair',-.23,2.9,1.15,2.24,2,1)
  stack(house.front,-2.96,8.18,-2.8,2,brick)
  // Stop at the Castle Hill enclosure; magazine and all the length
  // towards St George's Tower belong to the castle.
  const wall=[-59.99,316.02]
  boundary([house.rear.survey(house.front.w/2,0),wall],1.97)
  parcel([[-98.78,268.47],[-89.78,262.87],[-77.64,262.35],[-54.54,272.62],
    [-60.61,289.53],wall,south,end,start],{colour:'#a89676',priority:19,height:0})
  path([at(0,-15.12),at(0,-17.22),at(15.03,-17.22),[-87.27,275.87],[-88.6,281.63],gate.survey(0,0)],2.56)
  path([[-88.6,281.63],[-83.61,291.87],[-74.12,314.89]],2.17)
}

export function tidmarsh(lots){
  school()
  schoolYard()
  armoury(lots)
  maltHouse()
  // Short, uneven footways inside the dotted lines on the large-scale
  // sheet. Leave their cart crossings and the school corner lamp clear.
  // Inside the bend in New Road, successive courses widen and taper
  // again towards the school gate. Set the narrow end off its lamp.
  flags(lots,[[-104.44,243.94],[-99.19,244.03],[-87.93,246.08]],[1.25,2.54,2.069])
  flags(lots,[[-106.04,244.39],[-107.23,252.24],[-104.29,258.5],[-101.08,265.31],
    [-99.53,268.79],[-96.98,273.21],[-93.92,279.11]],1.05)
  flags(lots,[[-91.8,286.84],[-85.98,301.43],[-77.17,318.23],[-72.99,328.16]],1.21)
  flags(lots,[[-117.91,242.6],[-115.84,246.81],[-105.96,269.8],[-102.9,276.7]],1.13)
  flags(lots,[[-100.82,282.68],[-92.96,301.05],[-81.68,327.5]],1.13)
}
