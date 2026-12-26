import {Color} from 'three'
import {run,face,gradedSill,pi,sides,slate} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {hoodMould} from '../../architecture/hood.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes,roofField} from '../../architecture/roofs/roofPlanes.js'
import {dormer,roofStack} from '../../architecture/roofs/assembly.js'

const rubble=material('rubble','#b9ad94'),ashlar=material('ashlar','#d6c7a9')
const stoneSlate='#80796c',wood='#63503b',putty=material('paint','#dbd4be')
const plan='OS 25-inch Crawley SP3311–3412, VCH Oxfordshire XIV pp.171–176'
const estimated='Eaves and ridge levels, openings away from recorded fronts, joinery and colours inferred.'

// The hatching on the inset is broken at the slope changes. The stone
// courses stay level within each holding, thresholds follow the lane.
function range(id,line,d,h,r,{source=plan,inferred=estimated,cover=stoneSlate,
  attics=[],stacks=[],brick=false,wall=rubble,gableEnds=sides,roof,frame=run(...line)}={}){
  const built=streetRange({id,period:1904,source,inferred,depth:d,eaves:h,wall,
    roof:{cover,rise:r},gableEnds,gableBase:-2.55},frame,(s,{width})=>{
    if(roof)return roof(s)
    const z=-d/2,openings=[]
    for(const x of stacks){
      const H=h+r
      openings.push(roofStack(s,{x,z,width:1.02,depth:.64,flues:2,base:H-1.41,
        shoulder:H-.51,sill:H+.11,top:H+1.04,colour:new Color(brick?'#995f42':'#bfb194'),pots:brick}))
    }
    const pitch=2*r/d
    for(const x of attics)openings.push(dormer(s,{x,z:-.43,y:h+.43*pitch,pitch,
      opening:1.62,lift:1.22,rise:.69,lights:2,headRise:0,colour:new Color('#bdae92')}))
    roofPlanes(s,{wings:[{width:width+.22,depth:d+.24,z,y:h-.12*pitch+.09,rise:r+.12*pitch}],
      openings,colour:cover,thickness:.115})
  })
  return built
}

function light(f,id,x,y,w,h,n=2,kind='casement',rows=3){
  f.opening({id,x,y,width:w,height:h,lights:n,kind,rows,trim:putty,sill:ashlar})
  f.box(x,y+h/2+.09,-.027,w+.39,.161,.227,kind==='sash'?ashlar:wood)
}
function door(f,id,x,width=1,height=2.04,kind='boarded',paint=wood){
  const sill=gradedSill(f,x,width,.093)
  f.door({id,x,width,height,sill,kind,paint,paired:width>1.38,trim:wood})
  f.box(x,sill+height+.11,-.036,width+.49,.202,.25,wood)
  f.box(x,sill-.19,.095,width+.25,.38,.49,ashlar)
}
function mullions(f,id,x,y,n,h=1.35){
  const width=.493*n+.109
  f.opening({id,kind:'square',x,y,width,height:h,lights:n,rows:5,bars:0,trim:ashlar})
  hoodMould(f,{x,spring:y+h/2+.146,radius:width/2+.151,drop:.24,thickness:.108,colour:ashlar})
}

// SP33830 12188 checks the middle of the eastern side of fold 71.
// NHLE 1199893 counts the lights from the door, including the stair
// half-light. VCH p.174 gives mullions on both faces. Omit the C20 hood.
export function uphillFarm(){
  const {front,rear,ends}=range('crawley/uphill',[-17167.2,-5682.4,-17168.1,-5698.75],6.76,5.46,3.12,
    {source:plan+', NHLE 1199893',stacks:[-7.42,7.42],attics:[0]})
  for(const [x,n,m] of [[-5.1,4,3],[.41,2,2],[4.86,5,4]]){
    mullions(front,'parlour-'+n,x,1.54,n)
    mullions(front,'chamber-'+m,x,4.06,m,1.19)
  }
  mullions(front,'half-landing',-7.19,2.79,1,.86)
  door(front,'entry',-2.03,1.13,2.1,'panelled','#51473a')
  mullions(rear,'yard-west',-4.48,1.54,5)
  mullions(rear,'yard-east',4.25,1.54,4)
  door(rear,'farm',.33)
  for(const x of [-4.48,.33,4.25])mullions(rear,'upper-'+x,x,4.03,x===.33?2:3,1.18)
  for(const k of sides)light(ends[k],'loft',1.31,5.94,.69,.83,1)
}

// Gable presented to the yard. The two return walls stop at the valley.
function crossWing(id,f,depth,eaves,rise,source){
  const width=f.w,base=-2.55
  const model=building(f,{id,period:1904,source,inferred:estimated,width,depth,eaves,
    wall:rubble,base,roof:{rise,cover:stoneSlate}})
  f.box(0,(base+eaves)/2,-(depth+facingDepth)/2,width-2*facingDepth,eaves-base,depth-facingDepth,rubble)
  f.block(0,-depth/2,width,depth)
  f.gable(0,eaves,-.13,.26,rise,width,rubble,pi/2)
  const front=model.elevation('front',f,{skin:true}),ends={}
  for(const k of sides)ends[k]=model.elevation(k<0?'left':'right',face(f,k*width/2,-depth/2,k*pi/2),
    {width:depth,skin:true})
  return {front,ends}
}

// The Lamb, SP34076 12068. NHLE 1053487 distinguishes a ribbed
// double door just short of the change of roof. Plain casements in
// place of the recorded later replacements. No lettering assumed.
export function lambInn(){
  const src=plan+', NHLE 1053487, VCH fig.60 (2003, south gable only)'
  const joint=[-16932.1,-5574.5]
  const old=range('crawley/lamb',[-16917.3,-5559.4,...joint],6.74,5.01,2.98,
    {source:src,stacks:[-9.83,9.76],brick:true})
  // The two street faces turn at the doorway. Keep the old north
  // gable intact. The extension loses nearly a bay on its yard side.
  const end=[-16941.25,-5578.9],f=run(...joint,...end)
  const outline=[joint,end,f.survey(f.w/2,-6.84),old.front.survey(old.front.w/2,-6.74)]
  const h=5.29,r=2.62
  const added=quadRange(outline,{id:'crawley/lamb-1791',period:1904,base:-2.55,eaves:h,wall:rubble,
    source:src,inferred:estimated,party:[3],roof:{rise:r,cover:stoneSlate}})
  const {right,left,plan:corners}=added
  left.gable(0,h,-.09,.18,r,left.w,rubble,pi/2)
  const garret=right.elevation('garret',right,{width:right.w,base:h,top:h+r})
  gableFace(garret,{width:right.w,base:h,eaves:h,rise:r,wall:rubble})
  const [a,b,c,d]=corners.map(([x,z])=>[x,h+.065,z])
  const ridge=(p,q)=>[(p[0]+q[0])/2,h+r+.065,(p[2]+q[2])/2]
  const l=ridge(a,d),u=ridge(b,c)
  roofPlanes(added.s,{faces:[...roofField([a,b,u,l]),...roofField([l,u,c,d])],
    colour:stoneSlate,thickness:.127})
  for(const {front,rear} of [old,added]){
    front.course({y:.14,z:.014,height:.68,depth:.06,material:material('render','#aea18b')})
    const bays=front===old.front?[-7.2,-.5,5.42]:[-2.46,2.29]
    for(const [i,x] of bays.entries()){
      light(front,'bar-'+i,x,front===added.front&&i?1.61:1.37,i?1.39:1.68,1.22,i?2:3)
      light(front,'room-'+i,x,3.86,i?1.14:1.35,1.16)
      light(rear,'rear-'+i,-x,3.89,1.18,1.17)
      if(i)light(rear,'yard-'+i,-x,1.51,1.33,1.24)
      else door(rear,'yard',-x,1.08)
    }
  }
  door(old.front,'entry',8.47,1.58,2.07,'boarded','#483629')
  old.front.box(-4.64,2.39,.04,.32,.32,.15,ashlar)
  added.front.box(0,4.09,.046,.43,.35,.17,ashlar)
  light(garret,'garret',0,5.83,.86,.9,1)
}

function key(f,x,y,width){
  f.box(x,y,.077,.214,.3,.149,ashlar)
  for(const k of sides)f.box(x+k*(width/2+.075),y-.83,.016,.147,1.48,.13,ashlar)
}

// NHLE 1283156 and VCH p.174. The two broad parlour openings have
// three separate boxes each. The upper floor has short six-pane sashes.
// The kitchen wing shares the northern pitch, behind the stair.
export function springFarm(){
  const source=plan+', NHLE 1283156'
  const base=run(-16868.3,-5590.5,-16853.8,-5587.9)
  const h=7.43,d=7.31
  const a=range('crawley/spring-farm',[],d,h,3.02,{source,frame:base,roof(f){
    const openings=sides.map(k=>roofStack(f,{x:k*6.55,z:-d/2,base:8.82,shoulder:9.86,sill:10.48,
      top:11.71,width:1.1,depth:.68,flues:2,pots:k<0,colour:new Color(k<0?'#8c5740':'#b6aa8e')}))
    roofPlanes(f,{wings:[{width:f.w+.24,depth:d+.27,z:-d/2,y:7.41,rise:3.13},
      {width:10.23,depth:8.04,yaw:pi/2,y:5.49,z:-11.31,x:.73,rise:3.03}],openings,
      thickness:.13,colour:stoneSlate})
  }})
  const f=a.front
  for(const k of sides){
    for(let j=0;j<19;j++)f.box(k*(f.w/2-(j%2?.173:.28)),.195+.379*j,.021,
      j%2?.35:.561,.363,.137,ashlar)
    const x=4.59*k
    for(const i of [-1,0,1])f.opening({id:'parlour-'+k+'-'+i,kind:'sash',x:x+i*.923,y:1.64,
      width:i?.66:1.12,height:1.77,lights:i?2:3,rows:4,trim:putty})
    f.box(x,2.655,.016,3,.248,.18,ashlar)
    key(f,x,2.67,2.54)
  }
  for(const x of [-4.59,0,4.59])for(const y of [4.29,6.48]){
    const height=y<5?1.48:1.04
    light(f,'upper-'+x+'-'+y,x,y,1.09,height,2,'sash',3)
    key(f,x,y+height/2+.1,1.09)
  }
  const sill=gradedSill(f,0,1.18)
  f.door({id:'stair',x:0,width:1.18,height:2.14,sill,fanHeight:.39,fanlight:'square',paint:'#394039'})
  hoodMould(f,{spring:sill+2.61,radius:.88,rise:.58,thickness:.175,colour:ashlar})
  for(const k of sides){
    f.box(k*.79,sill+2.43,.17,.22,.42,.47,ashlar)
    for(const y of [1.56,4.16,6.4])light(a.rear,'return-'+k+'-'+y,k*5.67,y,1.12,1.11)
  }
  const wing=face(base,.73,-16.31,pi)
  wing.w=7.81
  const back=crossWing('crawley/spring-wing',wing,8.99,5.48,2.97,source)
  door(back.front,'yard',-.85,1.18)
  light(back.front,'loft',1.63,4.19,1.25,1.33)
  for(const k of sides)for(const x of [-2.32,1.84])light(back.ends[k],'service-'+x,x,1.47,1.17,1.21)
}

// The east side of Dry Lane, NHLE 1053484. Keep a gap under the
// pediment. The cornice only returns over the two shaped brackets.
export function treeHouse(){
  const {front:f,rear,ends}=range('crawley/tree-house',[-16900.45,-5461.4,-16904.1,-5449.9],
    5.54,5.32,2.68,{source:plan+', NHLE 1053484',cover:slate,stacks:[-5.31,5.31],brick:true})
  for(const x of [-3.91,0,3.91]){
    for(const y of x?[1.49,4.03]:[4.03]){
      const w=y<2?1.51:1.12
      light(f,'casement-'+x+'-'+y,x,y,w,1.36,y<2?3:2)
      f.box(x,y+.76,.03,w+.39,.177,.19,ashlar)
      key(f,x,y+.76,w)
    }
    light(rear,'chamber-'+x,-x,4.02,1.07,1.18)
    if(x)light(rear,'room-'+x,-x,1.54,1.29,1.23)
  }
  door(rear,'back',0)
  door(f,'entry',0,1.09,2.15,'glazed','#42514b')
  const h=gradedSill(f,0,1.09,.093)+2.42
  for(const k of sides){
    f.box(.75*k,h-.08,.29,.3,.14,.77,ashlar)
    f.beam(.75*k,h-.47,.04,.75*k,h-.12,.56,.16,ashlar)
    f.box(.49*k,h+.185,.329,1.14,.147,.81,ashlar,0,-k*.419)
    for(const i of sides)ends[k].box(i*1.39,6.72,0,4.05,.135,.26,ashlar,0,-i*.769)
  }
}

// SP34029 11968. The presence of rear and end doors follows NHLE
// 1283148. VCH pp.176–7 fig.62 governs the stepped gables, single
// dormer and off-centre stack. Omit the modern cement tiles. The span
// of the cross wing gives the western stop of the hall roof.
export function manorFarm(){
  const source='OS 25-inch plot 94, NHLE 1283148, VCH Oxfordshire XIV fig.62'
  const s=run(-16958.9,-5473.1,-16973.1,-5477.2),d=7.09
  const a=range('crawley/manor-hall',[],d,5.37,3.27,{frame:s,source,gableEnds:[-1],roof(f){
    const stack=roofStack(f,{x:-4.16,z:-3.55,width:1.1,depth:.67,flues:2,pots:false,
      base:7.21,shoulder:8.09,sill:8.83,top:9.63,colour:new Color('#98664c')})
    const light=dormer(face(f,0,-d,pi),{x:1.18,z:-.59,y:6.0,pitch:.92,lift:1.27,rise:.76,
      opening:1.8,headRise:0,lights:2,colour:new Color('#c6b79d')})
    light.plan=light.plan.map(([x,z])=>[-x,-d-z])
    f.gable(3.94,5.59,-.13,.26,3.4,6.58,rubble,pi/2)
    f.box(3.94,5.47,-.13,6.58,.34,.26,rubble)
    roofPlanes(f,{wings:[{x:-1.9,z:-3.545,width:f.w-3.56,depth:7.35,y:5.34,rise:3.39},
      {x:3.94,z:-7.66,width:15.62,depth:6.82,yaw:pi/2,y:5.63,rise:3.43}],
      openings:[stack,light],colour:stoneSlate,thickness:.131})
  }})
  for(const [x,y,n] of [[-4.82,1.65,3],[-.54,1.53,2],[4.15,1.52,2],[-4.57,4.01,2],[.17,4.14,2],[4.25,4.01,3]])
    light(a.front,'hall-'+x,x,y,n*.52,1.22,n)
  door(a.ends[-1],'passage',-1.73)
  light(a.ends[-1],'chamber',.4,4.02,1.08,1.27)
  light(a.rear,'south',2.3,1.41,1.51,1.42,2)
  door(a.rear,'yard',-.03)
  for(let j=0;j<6;j++)a.rear.box(-.31+j*.115,1.52,.019,.052,.47,.066,wood)
  const end=face(s,3.94,-15.35,pi)
  end.w=6.58
  const wing=crossWing('crawley/manor-cross',end,8.26,5.59,3.4,source)
  light(wing.front,'loft',-1.39,4.36,1.06,1.45)
  light(wing.front,'low',1.48,1.04,1.35,.74,3)
  const side=wing.ends[1]
  light(side,'first',.25,4.13,1.74,1.23,3)
  door(side,'kitchen',.28)
}

// OS divisions give house widths, not a window schedule. Set out
// each household between the party lines. The pair with neighbouring
// doors leaves a wider run of wall between successive bedroom lights.
function cottages(id,line,d,h,r,widths,{attics=[],cover,source=plan,brick=true}={}){
  const f=run(...line),scale=f.w/widths.reduce((sum,w)=>sum+Math.abs(w),0)
  const stacks=[]
  let at=-f.w/2
  const bays=widths.map((span,i)=>{
    const w=Math.abs(span)*scale,left=at
    at+=w
    if(!i||span<0&&widths[i-1]>0)stacks.push(left+(i?0:.64))
    return [left+w/2,w,Math.sign(span)]
  })
  if(widths.length>1&&stacks.at(-1)<at-4.5)stacks.push(at-.64)
  const {front,rear,ends}=range(id,line,d,h,r,{source,frame:f,stacks,attics,cover,brick})
  for(const [i,[x,w,k]] of bays.entries()){
    const u=x-k*w*.179,v=x+k*(w/2-1.02)
    door(front,'door-'+i,v,.938,1.99,'boarded',i%2?'#5c5747':'#454d41')
    light(front,'lower-'+i,u,1.4,w>5.4?1.49:1.13,1.23,w>5.4?3:2)
    light(front,'upper-'+i,u,h-1.12,1.08,1.13)
    door(rear,'rear-'+i,-v,.89,1.93)
    light(rear,'scullery-'+i,-u,1.36,1.04,1.04)
    if(w>4.6)light(rear,'room-'+i,-u,h-1.16,.91,1.02)
  }
  if(f.w>11)light(ends[-1],'attic',0,h+.71,.76,.91,1)
}

// 25-inch sheet SP3412. The College was a row of cottages (VCH
// p.175). The short buildings behind its fourth division stand apart.
export function villageHouses(){
  cottages('crawley/college',[-16933.7,-5640.7,-16934.6,-5665.2],6.38,4.97,2.76,[5,-4.7,4.6,-4.4,5.8])
  cottages('crawley/college-north',[-16946.8,-5703.2,-16929.4,-5702],6.16,5.32,2.77,[7,-5,5])
  cottages('crawley/hill',[-16931,-5597.1,-16943.4,-5596.4],7.53,5.27,2.76,[-6,6])
  // VCH fig.60 looks north from Dry Lane. Two different gable
  // heights and a walled break opposite the inn. No later extension.
  cottages('crawley/bend',[-16911.9,-5572,-16904.3,-5564.2],5.84,5.47,2.93,[5.4,-5.6])
  cottages('crawley/spring-close',[-16900.9,-5564.8,-16893.7,-5559.7],6.65,5.13,2.63,[-8.4])
  cottages('crawley/foxburrow',[-16856.4,-5532.9,-16841,-5537.6],4.76,4.56,2.47,[5,-5,5])
  cottages('crawley/foxburrow-fold',[-16831.9,-5527.9,-16835.4,-5543.5],6.09,5.41,2.69,[5,-5.5,5])
  cottages('crawley/foxburrow-end',[-16809.6,-5539,-16811.7,-5549.8],5.17,5.07,2.69,[-5.4,5.4])
  cottages('crawley/dry-upper',[-16902.9,-5484.8,-16912.1,-5470.5],5.25,5.1,2.64,[5,-4.77,6.31])
  cottages('crawley/dry-middle',[-16912.2,-5470.1,-16917.68,-5461.49],5.09,4.99,2.69,[5,-5])
  cottages('crawley/dry-lower',[-16918.4,-5460.5,-16929,-5444.1],5.98,5.23,2.81,[6,-6,7],{attics:[-8,8]})
  cottages('crawley/dry-tail',[-16929.5,-5443.7,-16936.5,-5432.7],5.72,4.76,2.54,[-6.5,6.5])
  cottages('crawley/croft',[-16910.6,-5411.2,-16932.9,-5425.5],6.15,4.72,2.64,[5,-5,5,-5,5])
  cottages('crawley/witney-turn',[-16889.5,-5409,-16898.8,-5407.8],5.35,5.33,2.71,[9])
  cottages('crawley/farm-lane',[-16944.5,-5509.4,-16924.2,-5511.4],5.16,5.01,2.68,[6.4,-6.6,7.3])
  cottages('crawley/linch',[-17157.9,-5523.6,-17134.9,-5524.3],4.9,4.91,2.51,[6,-5,5,-5])
  cottages('crawley/linch-return',[-17162,-5550.2,-17174.5,-5540.2],4.48,4.72,2.31,[-5.6,5.2,-5.2])
  cottages('crawley/linch-bank',[-17133.5,-5607.1,-17136.3,-5598.6],5.62,4.69,2.44,[8.8])
  newInn()
  cottages('crawley/hailey',[-16603.3,-5554.4,-16597.3,-5576.2],5.45,4.96,2.51,[5,-5,6,-6])
}

// Hailey 131. The west room returns across the bottom of the yard.
// VCH XIV p.174 nn.70–71, 1783 datestone. End the range before its
// 1977 lengthening. Side lights and stone position are inferred.
function newInn(){
  const {front,rear,ends}=range('crawley/new-inn',[-16677.9,-5599.8,-16675.18,-5581.84],7.24,5.51,3.42,
    {source:plan+', VCH XIV p.174, OS plot 131',stacks:[-7.78,2.17,8.27]})
  const gable=ends[-1]
  for(const x of [-1.62,1.61]){
    light(gable,'north-'+x,x,4.03,1.18,1.32)
    light(gable,'floor-'+x,x,1.53,1.53,1.24,3)
  }
  gable.box(0,5.26,.042,.513,.356,.177,ashlar)
  light(gable,'attic',0,6.42,.84,1.08)
  for(const x of [-6.23,-1.96,3.09,6.52]){
    light(rear,'chamber-'+x,-x,4.21,1.12,1.21)
    if(x!==3.09)light(rear,'lower-'+x,-x,1.41,1.31,1.26)
    if(x>4)continue
    light(front,'west-'+x,x,4.19,1.17,1.21)
    light(front,'parlour-'+x,x,1.52,1.63,1.37,3)
  }
  door(front,'yard-door',.42,1.14,2.11,'panelled')
  door(rear,'service',-3.09)
}

// The small apertures on exposed backs are vents. Individual uses
// in these yards are inferred from the size of the ranges.
function shed([id,line,d,h,r,pattern,cover]){
  const {front,rear,ends}=range(id,line,d,h,r,{cover})
  const step=front.w/pattern.length
  for(const [i,t] of [...pattern].entries()){
    const x=step*(i+.5-pattern.length/2)
    if(t==='v')light(front,'vent-'+i,x,h-.81,.26,.81,1,'fixed',1)
    if(t==='s')light(front,'stable-'+i,x,h-.99,1.07,.91,2,'fixed',2)
    if(t==='D'||t==='d'){
      const width=t==='D'?Math.min(2.79,step-.44):1.08
      const clear=h-gradedSill(front,x,width,.093)-.28
      door(front,'yard-'+i,x,width,Math.min(clear,t==='D'?2.92:2.05))
    }
    if(i%2===1)light(rear,'back-'+i,-x,h-.86,.24,.76,1,'fixed',1)
  }
  if(r>2.2)light(ends[1],'hay',0,h+.48,1.01,1.13,2,'fixed',2)
}

export function farmBuildings(){
  // Fold 71 turns from a square barn to a splayed pair of sheds.
  const farms=[
    ['crawley/uphill-south',[-17167.15,-5671,-17167.15,-5682.18],6.43,4.54,2.46,'sDd'],
    ['crawley/uphill-barn',[-17211.2,-5695.2,-17178.9,-5695.1],6.12,4.32,3.05,'vDvvDv'],
    ['crawley/uphill-byre',[-17204,-5670.6,-17208,-5683.8],3.62,3.05,1.86,'sds'],
    ['crawley/uphill-fold',[-17204,-5656,-17208.3,-5669],4.47,3.32,2.13,'Dd'],
    ['crawley/uphill-stable',[-17174.6,-5664.9,-17193,-5664.2],5.54,3.43,2.22,'dsds'],
    ['crawley/linch-west',[-17187,-5537.8,-17191,-5545.6],5.34,3.21,1.97,'Dd'],
    ['crawley/linch-cart',[-17154,-5550,-17137,-5546],4.33,3.19,1.81,'Dvd'],
    ['crawley/linch-end',[-17136.3,-5545,-17137.4,-5532.5],3.36,2.98,1.61,'ssd'],
    ['crawley/college-wash',[-16945,-5651.8,-16945,-5659],3.74,2.76,1.38,'ds'],
    ['crawley/college-stores',[-16956,-5650,-16955,-5659],2.96,2.74,1.32,'dd'],
    ['crawley/college-fold',[-16946,-5614,-16938,-5615],4.46,3.39,1.94,'sD'],
    ['crawley/spring-barn',[-16837.5,-5575,-16838.2,-5560.6],6.93,4.61,3.2,'vDv'],
    ['crawley/spring-store',[-16891.6,-5593,-16886,-5590.7],5.38,3.16,2.13,'D'],
    ['crawley/spring-upper',[-16819,-5600.6,-16804,-5610.6],4.32,3.32,2.04,'dsD'],
    ['crawley/lamb-west',[-16967.7,-5562,-16961.6,-5576],4.39,3.14,1.93,'dsD'],
    ['crawley/lamb-north',[-16959.5,-5576.5,-16947.6,-5574.7],5.49,3.81,2.41,'sDd'],
    ['crawley/lamb-backs',[-16942,-5554.6,-16950.8,-5559.1],4.36,3.39,2.06,'sd'],
    ['crawley/lamb-stable',[-16947,-5522.3,-16944.4,-5529.7],3.66,2.74,1.76,'ds'],
    ['crawley/manor-ne',[-16936.4,-5501,-16944.9,-5475.5],7.22,4.05,2.76,'vDsvD'],
    ['crawley/manor-north',[-16979.6,-5503.6,-16954.6,-5506.3],4.11,3.42,2.02,'DdsD'],
    ['crawley/manor-shed',[-16975,-5490.7,-16975,-5503],4.43,2.93,1.78,'dsd'],
    ['crawley/manor-yard',[-16979,-5486.9,-16967.7,-5486.1],3.91,3.04,1.81,'Dsd'],
    ['crawley/manor-west',[-16981.3,-5478.6,-16973.5,-5476.3],4.82,3.46,2.08,'vd'],
    ['crawley/foxburrow-yard',[-16867,-5522.9,-16841,-5531.8],5.05,3.57,1.93,'DvdDs'],
    ['crawley/foxburrow-wing',[-16860.7,-5515.2,-16857,-5505.6],4.39,2.93,1.65,'ds'],
    ['crawley/tree-back',[-16908,-5472.6,-16902,-5467.2],3.61,3.03,1.7,'ds'],
    ['crawley/new-inn-west',[-16676,-5585.86,-16685.11,-5584.48],4.06,4.86,2.21,'sd'],
    ['crawley/new-inn-yard',[-16674,-5611.1,-16661.5,-5606.5],2.97,2.96,1.8,'sD'],
    ['crawley/new-inn-east',[-16654,-5590.6,-16639.4,-5584],3.14,3.31,1.87,'dssD'],
    ['crawley/hailey-wash',[-16592,-5564,-16589,-5573],3.55,2.75,1.73,'ds'],
    ['crawley/old-pit',[-16647,-5518,-16635,-5512],4.13,3.24,2.11,'vD'],
    ['crawley/west-lane',[-17649,-5393,-17642,-5394],4.12,3.27,2.13,'d']
  ]
  farms.forEach(shed)
}

// SP3410, Apley Barn 205 and Witney U.D.C. waterworks. Use 1904
// throughout Crawley, after the deep well at Apley and before the
// chapel yard extension. Hind (2014) pp.246–7, WO071 to WO062. Door and
// engine-house glazing inferred. The F.P. skirts the northern eaves.
export function apleyBarn(){
  for(const item of [
    ['crawley/apley-west',[-16644.41,-4186.06,-16630.06,-4181.87],4.46,3.98,2.23,'vDv',slate],
    ['crawley/apley-east',[-16619.08,-4177.53,-16599.41,-4170.53],4.72,3.52,2.43,'DsvD'],
    ['crawley/apley-south',[-16622.91,-4142.51,-16629.64,-4142.63],7.41,3.96,2.68,'Dd',slate],
    ['crawley/apley-return',[-16616.53,-4138.78,-16622.81,-4138.93],3.72,2.91,1.71,'ds',slate],
    ['crawley/well-store',[-16571.7,-4034.07,-16566.74,-4035.28],3.04,2.79,1.64,'d',slate],
    ['crawley/gravel-pit',[-16853,-4216,-16844,-4220],5.13,3.11,1.84,'Ds'],
    ['crawley/pit-fold',[-16837,-4225,-16830,-4217],4.16,3.04,1.66,'dv']
  ])shed(item)
  // The large rectangle is the well enclosure. Take the small
  // hatched rectangle south of the open circle for the engine house.
  const {front,rear,ends}=range('crawley/waterworks',[-16576.42,-4052.51,-16574.18,-4042.6],7.57,5.25,2.96,
    {cover:slate,wall:material('brick','#a06449'),source:'OS SP3410, Pumping Station (Witney U.D.C. Water Works)'})
  for(const x of [-3.3,0,3.3]){
    if(!x)door(front,'plant',0,2.85,3.74)
    else light(front,'engine-'+x,x,2.79,1.68,3.12,3,'fixed',6)
    light(rear,'light-'+x,-x,3.18,1.49,2.37,3,'fixed',5)
  }
  for(const k of sides)light(ends[k],'fan',0,5.72,1.81,1.31,3,'fixed',3)
}
