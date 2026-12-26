import {Color} from 'three'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {mouldings} from '../../architecture/nearby.js'
import {run,groundLevel,slate,oak,sides,stack} from '../../architecture/range.js'
import {layFlag} from '../../survey/streetProfile.js'
import {angle,world} from '../../survey/southRoads.js'
import {clay,plum,stock,ochre,lime,green,umber,blue,tile,source,housing,light,lintel,
  rain,entry,paving,divide,throughHouse} from './churchSouthFabric.js'

// Short beds splay out from the thresholds to the profiled flagging.
export function apron(f,left,right=left,projection){
  const line=[f.survey(-f.w/2,0),f.survey(f.w/2,0)],n=Math.ceil(f.w/1.12)
  const draw=mouldings(f,380),stone=new Color('#a89c87'),joint=new Color('#756750')
  const at=(x,z)=>[x,groundLevel(f,x,z)+.071,z]
  for(let i=0;i<n;i++){
    const x=f.w*(i/n-.5),u=x+f.w/n
    const a=left+(right-left)*i/n,b=left+(right-left)*(i+1)/n
    draw(stone,at(x,a),at(u-.014,b),at(u-.014,0),at(x,0))
    draw(joint,at(u-.014,b),at(u,b),at(u,0),at(u-.014,0))
    // Flags run under the display cases and the school sills. The
    // usable width starts outside the projecting stone or pilaster.
    const d=Math.min(a,b),start=projection&&u>projection[0]&&x<projection[1]?projection[2]:0
    layFlag(...world(...f.survey((x+u)/2,(start+d)/2)),f.yaw-angle,u-x,d-start,0,line)
  }
}

// Signed widths in frontage order. Sign gives the door hand. An
// abutting workshop interrupts the ground floor only.
function row(name,line,d,h,wall,widths,{end=0,store=-1,blind=[],roof=slate,
    leftBoundary,rightBoundary,casements=false,flags}={}){
  const p=run(...line),rise=d*(roof===tile?.36:.29)
  const spec={id:'church-south/'+name,from:line.slice(0,2),to:line.slice(2),wall,depth:d,eaves:h,
    roof:{rise,cover:roof},period:1907,source,
    inferred:'Heights, doors, colours, trades, stacks and fittings. Some divisions obscured by map lettering.'}
  const {front:f,rear,model,ends}=leftBoundary||rightBoundary?
    mitredRange({...spec,leftBoundary,rightBoundary}):streetRange({...spec,gableEnds:end?[end]:undefined},p)
  let station=-p.w/2,shopSpan
  const scale=p.w/widths.reduce((a,b)=>a+Math.abs(b),0)
  const tall=h>7
  for(const [j,bay] of widths.entries()){
    const w=Math.abs(bay)*scale,k=Math.sign(bay),x=station+w/2,id='plot-'+(j+1)
    const narrow=w<3.1
    const door=x+k*(w/2-(narrow?.756:.88)),window=x-k*.187*w
    const paint=wall===lime?blue:wall===stock?green:umber
    const shop=j===store
    model.part(id,{kind:'house',x,y:h/2,width:w,height:h})
    if(shop){
      shopSpan=[station,station+w,.71]
      f.shop({id:'shop',x,width:w-.19,entry:k,tint:paint,style:'paint',return:'splay',
        lights:3,trade:wall===plum?'cloth':'paper',shelves:1})
    }else{
      const leaf=narrow?.79:.87
      const top=entry(f,id+'-door',door,paint,leaf,casements?'boarded':'panelled',w<3.9?0:.22)
      const width=Math.min(w*.288,1.31)
      light(f,id+'-parlour',window,1.47,width,1.31,casements?'casement':'sash',w<4?2:3,casements?3:4)
      lintel(f,window,2.125,width,wall)
      lintel(f,door,top,leaf,wall)
    }
    const v=shop?x:x-k*w*.105,y=shop?4.69:tall?4.06:h-1.39
    const span=shop?1.42:Math.min(1.15,w*.277)
    light(f,id+'-chamber',v,y,span,1.29,casements?'casement':'sash',w<4?2:3)
    lintel(f,v,y+.645,span,wall)
    if(tall)light(f,id+'-upper',v,h-1.16,span,1.11,'sash',3,2)
    if(w>5.34&&h>5.5&&!shop)light(f,id+'-landing',door,y-.29,.64,1.01,'casement',2,3)
    const ratio=rear.w/p.w
    light(rear,id+'-yard-chamber',-v*ratio,tall?4.04:h-1.4,.978,1.21,'sash',2,4)
    if(tall)light(rear,id+'-yard-upper',-v*ratio,h-1.16,.91,1.06,'casement',2,3)
    if(!blind.includes(j)){
      entry(rear,id+'-back',-door*ratio,green,.816,'boarded',0,1.88)
      light(rear,id+'-kitchen',-window*ratio,1.46,.91,1.02,'casement',2,3)
    }
    if(j%2||j===widths.length-1)stack(p,j%2?station:x-.21,h+rise-.24,-d/2,j%2?3:2,plum)
    station+=w
  }
  if(end){
    const side=ends[end]
    for(const y of tall?[4.13,h-1.28]:[h-1.32])light(side,'end-'+y,.247,y,1.11,1.27)
    if(d>6.8)light(side,'return',-1.34,1.56,1.17,1.28,'fixed',3,3)
    if(d>7.5)light(side,'garret',0,h+.66,.63,.76,'casement',2,2)
  }
  rain(f,h,-p.w/2+.139)
  rain(rear,h,rear.w/2-.126)
  f.course({y:.015,height:.603,z:.013,depth:.069,material:wall.role==='render'?plum:'#674b3e'})
  if(flags)apron(f,...flags,shopSpan)
  return f
}

function store(name,line,d,h=2.72,wall=plum,doors=1,leftBoundary){
  const p=run(...line)
  const spec={id:'church-south/'+name,period:1907,source,from:line.slice(0,2),to:line.slice(2),
    inferred:'Service use, joinery and pitch',depth:d,eaves:h,wall,roof:{rise:Math.min(d*.29,1.53),cover:tile}}
  const {front:f}=leftBoundary?mitredRange({...spec,leftBoundary}):streetRange(spec,p)
  const w=p.w/doors
  for(let j=0;j<doors;j++){
    const x=w*(j+.5)-p.w/2
    const top=entry(f,'door-'+j,x+(w>3.2?.91-w/2:0),oak,Math.min(1.35,w*.48),'boarded',0,1.91)
    if(w>3.2)light(f,'vent-'+j,x+.69,top-.49,Math.min(w-2.21,1.71),.67,'fixed',3,2)
  }
  rain(f,h,p.w/2-.11)
  return f
}

// Crossed parcel at the head of the long court opposite the school.
// Read as a rectangular way carrying rooms across the yard entrance.
function courtEntry(){
  const p=run(134.86,472.04,125.05,470.87),d=5.37,h=5.68,x=-.274
  const {front:f,rear}=throughHouse(p,{id:'church-south/yard-entry',depth:d,eaves:h,period:1907,
    source,wall:ochre,roof:{rise:2.06,cover:tile},
    inferred:'Height of covered way and casements at crossed plot'},x,2.15,2.54)
  for(const side of [f,rear]){
    for(const k of sides){
      const u=k*3.77,v=k*2.203
      entry(side,'door-'+k,u,green,.846,'boarded',.19)
      light(side,'small-'+k,v,1.46,1.104,1.18,'casement',2,3)
      light(side,'loft-'+k,3.02*k,4.09,1.19,1.32,'casement',3,4)
    }
    light(side,'over',side===f?x:-x,4.06,1.37,1.11,'casement',3,3)
    rain(side,h,-4.75)
  }
  for(const k of sides)stack(p,k*3.91,h+1.89,-d/2,2,plum)
  apron(f,.94,.88)
  paving(130.43,469.7,128.45,486.81,1.91)
}

export function churchPlots(){
  squareBacks()
  gardens()
  westernCourt()
  easternCourt()
  row('castle-turn',[59.18,461.36,55.91,461],8.39,6.09,clay,[-3.28],{end:1,flags:[3.3,2.8]})
  row('narrow-row',[79.62,463.91,69.85,462.49],6.8,5.51,stock,[3.23,-3.48,-3.12],
    {flags:[2.25,2.91],rightBoundary:[69.14,469.23]})
  row('small-shop',[84.15,464.56,79.62,463.91],4.74,6.26,plum,[4.5],{store:0,flags:[2.03,2.25]})
  row('east-corner',[114.18,469.28,103.83,467.69],5.45,8.21,plum,[5.61,4.84],
    {store:1,end:1,flags:[1.16,1.48]})
  row('school-opposite',[125.05,470.87,114.18,469.28],5.25,6.11,clay,[5.22,-5.77],{roof:tile,flags:[1.06,1.16],blind:[0]})
  courtEntry()
  row('east-pair',[143.05,471.72,134.86,472.04],7.68,6.16,lime,[-4.19,4.03],
    {casements:true,leftBoundary:[141.9,479.66],flags:[1.01,.87]})
  row('paper-shop',[154.91,471.39,144.55,471.68],8.27,7.98,clay,[5.65,-4.72],
    {store:1,end:1,flags:[1.24,1.05]})
  row('church-end',[170.09,471.11,154.91,471.39],8.29,5.77,stock,[-5.67,-4.54,5.12],
    {end:-1,flags:[1.68,1.24],rightBoundary:[155.14,479.66]})
}

// The later stipple leaves a wedge of cleared land west of the lane.
// Fig.62 still has a diagonal court and a second, very narrow range
// backing on to the west side of the lane. Taunt's long shadow and
// uninterrupted wall to the left of the distant corner favour retention.
function westernCourt(){
  const p=run(93.03,465.97,84.15,464.56)
  const {front:f,rear}=throughHouse(p,{id:'church-south/diagonal-head',period:1907,
    wall:lime,depth:4.24,eaves:5.57,roof:{rise:1.57,cover:tile},source:source+' '+housing,
    inferred:'Retain the pre-clearance wedge. Covered entry and fenestration uncertain.'},.42,1.81,2.37)
  for(const [side,s] of [[f,1],[rear,-1]]){
    entry(side,'east',-1.18*s,blue,.86,'boarded',0)
    entry(side,'west',1.98*s,umber,.82,'boarded',0)
    for(const k of sides){
      light(side,'room-'+k,3.46*k,1.39,1.12,1.16,'casement',2,3)
      light(side,'upper-'+k,2.39*k,4.12,1.18,1.22,'casement',3,3)
    }
    rain(side,5.57,-4.31)
  }
  stack(p,-.53,6.97,-2.13,2,plum)
  apron(f,1.7,2.03)
  row('west-corner',[97.39,466.65,93.03,465.97],8.61,7.69,stock,[4.41],
    {end:-1,blind:[0],flags:[1.35,1.7]})
  row('west-return',[94.18,483.51,96.06,475.16],4.32,5.61,clay,[-4.03,4.53],
    {blind:[0,1],leftBoundary:[89.09,481.34],rightBoundary:[91.7,474.48]})
  row('lane-west',[89.24,495.08,94.18,483.51],5.53,5.32,lime,[4.61,-4.22,3.98],
    {roof:tile,casements:true,blind:[1,2]})
  // The bank rises a metre at the heads of these rows. Step each
  // pair on its party wall instead of sinking the upper yard lights.
  row('diagonal-high',[81.45,475.74,84.49,471.01],3.56,5.03,plum,[-3.6,3.81],
    {blind:[0,1],casements:true,flags:[1.27,1.43]})
  row('diagonal',[77.33,482.15,81.45,475.74],4.09,4.98,plum,[-3.68,3.93],
    {end:-1,blind:[0,1],casements:true,flags:[1.51,1.27]})
  row('diagonal-east-head',[90.08,471.37,87.57,475.57],2.91,5.38,stock,[4.81],
    {blind:[0],leftBoundary:[91.7,474.48],roof:tile,flags:[1.47,1.41]})
  row('diagonal-east',[87.57,475.57,82.13,484.67],3.34,5.22,stock,[-5.08,5.54],
    {blind:[0,1],roof:tile,flags:[1.41,1.67]})
  paving(88.44,463.14,87.57,470.5,1.77)
  paving(87.57,470.5,77.37,485.47,2.36,'#8b795e')
  paving(76.96,485.27,53.47,470.34,1.54)
  store('court-corner',[53.31,476.01,52.69,479.33],3.52)
  row('court-turn',[52.69,479.33,51.94,484.44],7.43,5.05,ochre,[5.2],{end:-1})
  store('court-turn-back',[59.34,485.54,67.91,486.87],3.38,2.57,clay,2,[60.04,480.41])
  store('castle-stair',[57.61,471.5,60.93,473.56],3.14,2.42)
  store('diagonal-wash',[65.11,476.05,68.05,478.04],3.74)
  store('diagonal-stores',[63,481.02,69.83,482.32],2.61,2.48,stock,2)
  store('court-closets',[75.21,485.53,79.64,488.12],1.83,2.37,clay,2)
  for(const [a,b,A,B] of [[60.93,473.56,62.33,468.7],[64.59,475.63,66.87,469.04],
    [69.28,478.8,72.57,470.07],[72.04,480.42,75.32,470.42],[74.44,481.5,81.13,469.07],
    [57.98,492.33,59.34,485.54],[62.4,493.71,63.69,486.06],[67.65,494.26,70.81,482.05],
    [71.13,496.01,74.11,484.99],[76.53,494.89,79.64,488.12]])divide([[a,b],[A,B]])
  // Princes Street. Nine narrow properties turn back to the lane.
  row('princes-west',[48.87,499.3,60.17,501.16],8.09,5.67,clay,[3.62,-3.68,4.12],
    {end:-1,flags:[1.91,1.92]})
  row('princes-mid',[60.17,501.16,69.43,502.79],7.72,6.18,plum,[-4.31,5.05],
    {roof:tile,flags:[1.92,1.61]})
  row('princes-pair',[69.43,502.79,78.19,504.26],6.63,5.4,stock,[4.32,-4.51],
    {flags:[1.61,1.22],leftBoundary:[70.77,495.19],rightBoundary:[78.89,494.37]})
  row('princes-turn',[78.19,504.26,88.08,504.96],9.91,5.78,clay,[5.31,-4.62],
    {end:1,blind:[1],flags:[1.22,1.48]})
}

function easternCourt(){
  row('lane-east',[103,473.08,101.53,484.91],4.15,5.34,ochre,[5.42,-6.5],
    {casements:true,flags:[.81,1.12],leftBoundary:[113.35,474.67]})
  row('lane-stair',[101.53,484.91,100.16,489.45],5.02,5.41,clay,[-4.66],{flags:[1.12,1.36]})
  // Step the ridge on the party line. The ground climbs 0.85 m
  // across the older, blind part of the yard behind the upper house.
  row('lane-bend-upper',[100.16,489.45,98.62,494.57],8.02,5.49,clay,[5.32],
    {blind:[0],flags:[1.36,1.63]})
  row('lane-bend',[98.62,494.57,97.06,499.74],8.02,5.49,clay,[-5.38],
    {end:1,flags:[1.63,1.92]})
  store('school-yard-wall',[97.06,499.74,95.76,505.62],7.8,3.32,plum,1,[104.74,502.05])
  store('school-yard-end',[103.99,505.63,111.66,507.3],2.58,2.94,stock,2)
  divide([[95.76,505.62],[94.99,512.39]],2.57)
  divide([[110.05,511.64],[111.66,507.3],[116.4,507.3]])
  // The long thin range has its doors in the enclosed yard, facing
  // west. Leave the strip east of it clear from the crossed plot.
  row('inner-west',[113.05,481.99,114.27,475.04],4.68,5.18,plum,[-3.6,3.51],{blind:[0,1]})
  row('inner-elbow',[118.91,484.27,122.43,484.91],8.66,5.36,clay,[-3.61],{blind:[0]})
  row('inner-long',[122.43,484.91,120.71,495.96],3.89,5.37,stock,[5.4,-5.77],{blind:[0,1]})
  row('inner-south',[120.71,495.96,119.19,506.39],3.78,5.02,lime,[-5.35,5.19],
    {end:1,blind:[0,1],casements:true})
  store('inner-byre',[110.19,487.24,116.71,488.42],3.41,2.64,plum,2)
  store('inner-shed',[109.4,495.53,116.88,496.73],2.69)
  store('inner-store',[108.74,501.85,112.71,502.52],4.67)
  row('kings-head',[129.88,488.62,128.12,497.93],10.48,5.04,clay,[3.27,-3.01,3.19],
    {casements:true,blind:[0]})
  store('workshop',[130.05,506.52,143.35,506.47],4.81,3.18,clay,2)
  store('long-yard',[140.31,494.3,145.18,495],9.32,3.14)
  store('east-stable',[145.18,495,149.55,495.46],5.87,2.72,plum,1,[146.51,485.77])
  store('east-coachhouse',[149.55,495.46,164.77,496.79],4.82,2.88,stock,3,[150.16,489.62])
  store('east-close',[164.91,492.35,169.11,492.87],6.17)
  for(const line of [[[106.84,481.48],[111.64,482.13],[113.33,474.74]],
    [[126.73,506.49],[130.05,506.52]],[[134.27,477.33],[133.17,488.73]],
    [[139.48,479.54],[138.27,490.17]],[[141.9,479.66],[139.04,497.88]],
    [[149.17,479.71],[148.62,489.52]],[[153.6,479.74],[153.13,490.94]],
    [[159.57,479.64],[159.47,491.48]],[[165.44,479.51],[165.04,486.32]]])divide(line,1.55,clay)
  paving(143.82,470.54,142.37,483.6,1.51)
  paving(128.45,486.81,125.98,505.4,1.84)
}

// XXXIX.3 resumes immediately below the join. The two plots above the
// shop have separate closes. Nos.4 and 5 share one, accessed by the arch.
// The lower kitchens stop at the north face of the returning houses.
function gardens(){
  row('gardens-west',[96.78,541.29,109.14,544.51],4.56,5.45,clay,[4.15,-4.56,4.54],
    {end:-1,flags:[.99,.94]})
  row('gardens-east',[109.14,544.51,121.95,547.91],6.16,5.15,stock,[-4.16,4.59,-4.51],
    {end:1,casements:true,flags:[.94,1.13]})
  row('kings-west',[123.84,535.99,127.63,521.56],6.03,5.11,plum,[-4.7,4.79,-5.42],
    {end:-1,roof:tile})
  store('shared-wash',[102.18,531.86,107.29,533.13],2.54,2.44)
  store('shared-closets',[108.26,537.55,109.37,533.99],2.44,2.36,clay,2)
  store('north-kitchen',[101.05,523.61,108.62,525.42],2.66,2.65)
  store('kings-closets',[126.33,518.67,130.07,519.6],2.01,2.28,stock,2)
  store('east-shelter',[113.87,539.13,117.68,540.12],3.16)
  divide([[110,516.31],[104.64,538.68]],1.67)
  divide([[100.07,525.26],[107.49,527.06]],1.54)
  divide([[99.11,529.03],[107.13,530.91]],1.57)
  divide([[117.92,537.47],[116.46,540.07],[122.38,541.56]],1.43)
  divide([[110.56,513.37],[126.33,517.42]],1.44)
  divide([[111.35,518.13],[121.66,520.74]],1.54)
  for(const [x,b] of [[110.24,522.97],[109.26,527.24],[108.32,531.53]])
    divide([[x,b],[x+9.41,b+2.23]],1.39)
  paving(111.31,539.47,115.81,519.61,1.21)
  // King’s Terrace is narrower than the turn at Penson's Gardens.
  // Hold the existing 2.1 m walking line all the way up to the lane.
  row('kings-north',[139.51,520.11,137.02,530.89],6.63,5.89,stock,[3.51,-3.43,4.14],
    {end:-1,casements:true})
  row('kings-south',[137.02,530.89,132.46,550.39],6.63,5.9,clay,[4.91,-5.13,4.92,-5.08],
    {end:1,roof:tile})
  store('kings-tail',[143.12,539.37,140.51,549.14],2.81,2.49,plum,2)
  store('charles-stores',[146.64,547.56,151.28,548.93],6.18,3.65)
  divide([[130.84,536.21],[135.57,536.89]],1.48)
  divide([[128.66,548.97],[132.46,550.39]],1.58)
  divide([[136.37,517.74],[139.51,520.11]],1.3)
  divide([[146,547.65],[151.73,549.18]],1.58)
}

function squareBacks(){
  // Endpoints are shared with the first five back plots in paradiseSquareRows.
  for(const [a,b,x,z] of [[57.85,513.33,77.17,517.94],[56.73,517.97,76.06,522.21],
    [55.41,522.62,74.81,527.06],[54.39,527.34,73.43,531.62],[54,532.61,72.16,536.63],
    [55.08,543.08,67.49,546.36]])divide([[a,b],[x,z]],1.56)
  divide([[77.17,517.94],[74.81,527.06],[72.16,536.63],[69.98,537.71]],1.49)
  store('square-byre',[66.46,515.22,72.33,516.51],3.04)
  store('place-byre',[72.33,516.51,77.17,517.94],3.16)
  store('square-tail',[73.85,523.41,72.04,530.45],1.72,2.36,plum,3)
  store('forge-coal',[69.16,534.73,72.33,535.51],3.16)
  paving(80.01,511.16,72.63,539.98,1.51,'#8c7c68')
  paving(69.04,540.79,82.58,544.06,2.86,'#94836a')
}
