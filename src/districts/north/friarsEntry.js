import {stableGate} from './redLionCourt.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import * as T from 'three'
import {material} from '../../architecture/materials.js'
import {stack,wall,slate,oak,run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {streetHouse,sash} from '../../architecture/streetHouse.js'

const red=material('brick','#985742'),soot=material('brick','#805744')
const buff=material('brick','#af805c'),lime=material('render','#d1c5ad')
const green='#293f38',iron='#363531'
const lane='OS 25-inch, Minn POX0102767 (August 1911) and POX0102768 (June 1913)'
const court='OS 25-inch, Minn POX0102770 and POX0102771 (7–8 July 1913), standing buildings only'
const inferred='Heights, colours, party lines and rear openings estimated. Eastern service ranges provisional.'
const roof=(rise,stacks=[],cover=slate)=>({kind:'pitched',rise,cover:material('slate',cover),stacks,chimney:red})

function lights(f,y,xs,width=1.12,height=1.46,kind='sash'){
  xs.forEach((x,i)=>f.opening({id:'light-'+y+'-'+i,x,y,width,height,kind,
    lights:kind==='casement'?2:3,rows:height>1.3?4:3}))
}
function door(f,x,paint=oak,paired=false){
  f.door({id:'entrance',x,width:paired?1.88:1.03,height:paired?2.49:2.13,paired,paint,trim:paint})
}

// Only cut the exposed gable. The opposed end often disappears into a
// taller party wall. Positions on a return run from left to right outside.
function range(id,from,to,depth,eaves,finish,rise,end,source=lane){
  const {front,rear,ends}=streetRange({id:'friars-entry/'+id,period:1907,source,inferred,
    from,to,depth,eaves,wall:finish,roof:roof(rise),gableEnds:end?[end]:undefined})
  for(const f of [front,rear]){
    eavesGutter(f,f.w,eaves-.068)
    fallPipe(f,-f.w/2+.184,eaves-.068,groundLevel(f,-f.w/2+.184,.181))
  }
  return {front,rear,side:ends?.[end],chimney:(x,n=2)=>stack(front,x,eaves+rise-.28,-depth/2,n,red)}
}

function shops(){
  // The view from the Green gives the dark cases, taller plain front, pair of
  // attic gables and the much lower shop beyond. Divisions approximate.
  const corner=[98.87,51.12],first=[105.75,50.22],second=[111.44,50.14]
  const third=[117.13,50.08],fourth=[124.66,49.62],last=[130.75,49.25]
  const west=range('gloucester-corner',corner,first,9.45,8.45,soot,2.29,-1)
  west.front.shop({tint:green,entry:1,lights:3,trade:'parcels',shelves:2})
  for(const y of [4.96,7.26]){
    lights(west.front,y,[-2.28,.1,2.43])
    lights(west.side,y,[-3,0,3])
  }
  door(west.side,-3,green)
  lights(west.side,1.69,[0,3],1.53,1.78)
  lights(west.rear,5,[-1.9,1.9])
  west.chimney(2.72,4)
  const common={period:1907,source:lane,inferred,bays:2}
  streetHouse({...common,id:'friars-entry/narrow-shop',from:first,to:second,
    depth:8.3,eaves:7.99,wall:red,roof:roof(2.08),storeys:[sash,{...sash,width:.98}],
    shop:{entry:-1,tint:'#4e342a',lights:2}})
  const tall=range('lodgings',second,third,8.15,8.74,lime,2.34)
  door(tall.front,-1.8,iron)
  lights(tall.front,1.64,[.87],2.05,1.81,'fixed')
  lights(tall.front,4.37,[-1.45,1.45],1.22,1.78)
  lights(tall.front,7.23,[-1.45,1.45])
  lights(tall.rear,4.37,[0])
  tall.chimney(1.98,3)
  streetHouse({...common,id:'friars-entry/attics',from:third,to:fourth,
    depth:8.07,eaves:6.28,wall:soot,roof:{...roof(2.63,[1]),dormers:'per-bay'},
    storeys:[{...sash,width:1.47}],shop:{entry:-1,tint:iron,lights:4}})
  const low=range('low-case',fourth,last,7.7,5.91,red,2.21,1,
    lane+'; Kelly’s Oxfordshire p.301 (Leicester p16445coll4/52009), Underhill’s Hide & Skin Market, 22 Friar’s Entry.')
  // Treat the light patches inside the case as posted market notices.
  low.front.shop({entry:1,tint:green,lights:3,name:'UNDERHILL’S',number:'22',
    font:'egyptian',trade:'agent',shelves:1,spacing:.78})
  lights(low.front,4.77,[-1.86,0,1.86],1.04,1.41)
  lights(low.rear,4.41,[-1.48,1.48])
  lights(low.side,4.42,[.9])
  low.chimney(1.98)
  // POX0102767 identifies No.22 on the right looking west. Interpret the
  // three lines on the projecting board using the directory, leaving
  // the other fascias unnamed. The exact boundary of No.22 is uncertain.
  const f=low.front,x=f.w/2-.29
  f.part('underhills',{kind:'sign',x,y:4.57,width:.12,height:1.14,projection:1.75})
  f.box(x,5.41,.86,.084,.09,1.83,iron)
  f.beam(x,5.91,.03,x,5.41,1.08,.054,{ornament:iron})
  for(const z of [.43,1.58])f.box(x,5.24,z,.049,.33,.047,{ornament:iron})
  f.box(x,4.57,1,.12,1.14,1.47,oak)
  for(const k of [-1,1])f.sign('UNDERHILL’S\nHIDE & SKIN\nMARKET',x+k*.063,4.57,1,1.39,1.06,green,'#f3e4c8',k*Math.PI/2)
}

function north(){
  // The inset behind the west shops is visible on the 25-inch sheet.
  // Beyond it follow the lane bend, omitting the later cinema.
  const inset=range('inset', [131.25,46.75],[140.15,45.83],6.34,8.63,buff,1.87,-1)
  for(const y of [1.71,4.44,7.17]){
    lights(inset.front,y,[-2.9,0,2.9],1.31,1.72)
    lights(inset.side,y,[1.48],1.29,1.7)
  }
  lights(inset.rear,4.44,[-2.92,0,2.92])
  lights(inset.rear,7.17,[-2.92,0,2.92])
  inset.chimney(-3.47,3)
  const yard=range('yard-house',[140.15,45.83],[145.75,45.25],6.13,5.42,lime,2.08,1)
  door(yard.front,-1.47)
  lights(yard.front,1.47,[1.34])
  lights(yard.front,4,[0],1.57,1.25,'casement')
  lights(yard.side,4.02,[.84],1.18,1.26,'casement')
  door(yard.rear,.96)
  yard.chimney(1.82)
  wall(145.75,45.25,148.25,46.75,2.55,red)
  const bend=range('bend',[148.25,46.75],[158.8,45.53],8.21,7.88,soot,2.37,-1)
  door(bend.front,3.55,green,true)
  lights(bend.front,1.55,[-3.9,-1.43])
  for(const y of [4.21,6.67])lights(bend.front,y,[-3.9,-1.43,1.38,3.55])
  lights(bend.side,4.21,[-1.61])
  lights(bend.rear,4.21,[-2.65,2.65])
  bend.chimney(-4.11,4)
  const close=range('close',[158.8,45.53],[167.45,44.08],6.38,5.62,red,1.78)
  door(close.front,-3.08,oak,true)
  lights(close.front,4.06,[-3.08,.32,3.24],1.37,1.17,'casement')
  lights(close.rear,4.06,[-2,2])
  wall(167.45,44.08,168.53,43.9,2.43,soot)
  const gate=range('east-yard',[168.53,43.9],[179.7,40.02],7.26,6.26,buff,2.34,1)
  door(gate.front,1.92,iron,true)
  lights(gate.front,1.68,[-4.1,-1.22])
  lights(gate.front,4.57,[-4.1,-1.22,1.92,4.29])
  lights(gate.side,4.57,[0])
  lights(gate.rear,4.57,[-3.6,.31,3.46])
  door(gate.rear,.31)
  gate.chimney(-4.56)
  stableGate()
  // Plain east fire wall faces the narrow seam against the Randolph rear.
  const end=range('randolph-yard',[184.3,38.31],[191.45,35.42],5.89,4.36,red,1.58,-1)
  door(end.front,-1.94,green,true)
  lights(end.front,2.61,[1.82],1.59,1.19,'casement')
  lights(end.rear,2.61,[-1.46,1.46],1.23,1.08,'casement')
  lights(end.side,2.61,[0],1.32,1.19,'casement')
}

// Low segmental heads in the boundary wall, POX0102767. The underside
// and both faces share an arc. Leave both openings clear into the yard.
function yardWall(){
  const wallLine=run(159.58,50.04,151.09,50.95)
  const quad=mouldings(wallLine),brick=new T.Color(soot.tint),shade=new T.Color('#594035')
  const half=wallLine.w/2,d=.207,spring=2.11,rise=.17,head=spring+rise+.18
  wallLine.box(0,(3.12+head)/2,0,wallLine.w,3.12-head,2*d,soot)
  const pitch=wallLine.w/17
  for(let j=-8;j<=8;j++){
    wallLine.box(j*pitch,3.147,0,pitch-.007,.121,.51,red)
    wallLine.box(j*pitch,3.208,0,pitch-.008,.038,.479,'#935944')
  }
  let left=-half
  function pier(right){
    const centre=(left+right)/2
    wallLine.box(centre,(head-.49)/2,0,right-left,head+.49,2*d,soot)
    wallLine.block(centre,0,right-left,2*d)
  }
  for(const [centre,r] of [[2.75-half,.635],[6.45-half,.643]]){
    pier(centre-r)
    const radius=(r*r+rise*rise)/(2*rise),sweep=Math.asin(r/radius)
    // Turn each header through the arc. Separate the soffit from the
    // reveal with a narrow radial mortar bed on both faces.
    for(let j=-6;j<=6;j++){
      const a=2*sweep*j/13,rr=radius+.091
      for(const k of [-1,1])wallLine.box(centre+rr*Math.sin(a),spring+rise-radius+rr*Math.cos(a),
        k*.205,2*radius*sweep/13-.005,.177,.048,red,0,-a)
    }
    for(const k of [-1,1]){
      const u=centre+k*(r+.068)
      wallLine.box(u,.203,0,.161,.497,.464,'#938069')
      for(const y of [.543,1.731]){
        wallLine.cyl(u,y,.251,.018,.018,.087,iron,9)
        wallLine.box(u,y,.226,.033,.161,.041,iron)
      }
    }
    let x=centre-r,y=spring
    for(let i=1;i<=12;i++){
      const t=sweep*(i/6-1),u=centre+radius*Math.sin(t),v=spring+rise+radius*(Math.cos(t)-1)
      quad(shade,[x,y,d],[u,v,d],[u,v,-d],[x,y,-d])
      for(const z of [-d,d])quad(brick,[x,y,z],[u,v,z],[u,head,z],[x,head,z])
      x=u
      y=v
    }
    left=centre+r
  }
  pier(half)
}

function south(){
  // The south wall at the Green is high and nearly blind in POX0102768.
  // Turn the cut gable onto the lane, with the entrance on Gloucester St.
  const corner=range('south-corner',[100.5,56.12],[101.72,63.67],6.69,6.47,buff,1.78,-1)
  door(corner.front,-2.51,green)
  lights(corner.front,1.68,[.1,2.52])
  lights(corner.front,4.74,[-2.51,.1,2.52])
  door(corner.side,-1.82)
  lights(corner.side,5.17,[-1.82],.89,1.22,'casement')
  corner.chimney(2.87)
  const shed=range('green-store',[113.06,54.69],[107.62,55.17],5.92,4.59,soot,1.39)
  // Leave the lane face blind as in the west view.
  door(shed.rear,-1.45)
  lights(shed.rear,2.42,[.98],1.61,1.21,'casement')
  const high=range('court-head',[123.74,53.77],[113.06,54.69],5.4,8.35,red,1.84,-1,court)
  door(high.front,3.89,green)
  for(const y of [1.59,4.43,7.05]){
    lights(high.front,y,y<2?[-3.88,-1.24]:[-3.88,-1.24,1.42,3.89],1.17,1.58)
    lights(high.side,y,[-1.18,1.29],1.01,1.52)
  }
  lights(high.rear,4.43,[-3.47,-.62,2.75])
  lights(high.rear,7.05,[-3.47,-.62,2.75])
  high.chimney(-4.21,3)
  // Keep the whole opening at 123.74–129.01 and the oblique path south.
  const little=range('court-return',[133.61,52.42],[129.01,52.806],7.44,5.48,lime,2.11,1,court)
  door(little.front,-1.16)
  lights(little.front,1.57,[1.02])
  lights(little.front,4.13,[0],1.58,1.29,'casement')
  door(little.side,1.85)
  lights(little.side,1.46,[-1.33])
  lights(little.side,4.06,[-1.33,1.85],1.25,1.36,'casement')
  lights(little.rear,4.06,[0],1.38,1.35,'casement')
  little.chimney(-1.51)
  const middle=range('middle',[141.45,51.76],[133.61,52.42],5.31,6.7,lime,1.84)
  door(middle.front,.28)
  lights(middle.front,1.68,[-2.43,2.56],1.32,1.72)
  lights(middle.front,4.95,[-2.43,.28,2.56])
  lights(middle.rear,4.74,[-2.16,2.16])
  middle.chimney(-2.94)
  const brick=range('tall-brick',[151.09,50.95],[141.45,51.76],6.23,8.12,soot,1.94,-1)
  door(brick.front,2.86,iron)
  lights(brick.front,1.58,[.49,-2.48])
  for(const y of [4.18,6.79]){
    lights(brick.front,y,[2.86,.49,-2.48],1.13,1.51)
    lights(brick.side,y,[-.91],1.14,1.48)
    lights(brick.rear,y,[2.43,-2.43])
  }
  brick.chimney(-3.65,4)
  // Looking west in POX0102767: a low yard boundary with two doorways,
  // then the three-storey brick gable. Wall length and position estimated.
  const yard=range('south-yard',[159.91,53.72],[151.42,54.63],4.01,4.85,red,1.5)
  door(yard.front,-1.6,oak,true)
  lights(yard.front,2.34,[1.99],1.6,1.19,'casement')
  lights(yard.rear,2.73,[-2.51,2.12],1.23,1.07,'casement')
  yardWall()
  // The turn into the stores leaves only a tapered seam between the
  // two party walls. Neither gable has room for a usable entrance.
  const east=range('yard-end',[165.36,49.32],[159.58,50.04],6.58,5.88,red,2.16,1)
  lights(east.front,4.42,[-1.51,1.51])
  door(east.side,.6,iron)
  lights(east.side,4.16,[.6])
  lights(east.rear,4.21,[0])
  east.chimney(1.85)
}

function east(){
  const stores=range('stores',[175.72,45.88],[165.36,49.32],6.2,6.14,buff,1.78)
  door(stores.front,-2.66,oak,true)
  lights(stores.front,4.36,[-2.66,.5,3.74],1.31,1.18,'casement')
  lights(stores.rear,4.36,[-2,2])
  const upper=range('east-lodgings',[184.82,42.85],[175.72,45.88],6.46,7.68,red,1.94)
  door(upper.front,3.24)
  lights(upper.front,1.58,[.31,-2.96])
  for(const y of [4,6.38])lights(upper.front,y,[3.24,.31,-2.96])
  lights(upper.rear,4,[2.43,-2.43])
  upper.chimney(-3.48,3)
  const cross=range('cross-store',[194.62,40.69],[184.82,44.1],6.24,5.41,soot,1.98)
  door(cross.front,.48,iron,true)
  lights(cross.front,4.01,[-3.23,3.46],1.53,1.14,'casement')
  lights(cross.rear,3.54,[-2.76,2.76])
  const back=range('magdalen-return',[206.93,35.81],[194.62,40.69],6.75,6.88,red,2.01,-1)
  door(back.front,4.26,green,true)
  lights(back.front,1.89,[-4.96,-1.97,1.08],1.17,1.8)
  lights(back.front,4.94,[-4.96,-1.97,1.08,4.26],1.17,1.8)
  lights(back.rear,4.94,[-4.2,0,4.2])
  lights(back.side,4.94,[-1.6,1.6])
  door(back.side,-1.6)
  back.chimney(-5.34)
}

export function friarsEntry(){
  shops()
  north()
  south()
  east()
  const wing=range('red-lion-wing',[125.84,72.11],[123.68,59.29],3.89,5.41,lime,1.79,-1,court)
  door(wing.front,-2.54)
  lights(wing.front,1.48,[-5.03,1.4,4.77],1.23,1.34,'casement')
  lights(wing.front,4.02,[-5.03,-1.96,1.4,4.77],1.21,1.26,'casement')
  lights(wing.side,4.02,[0],1.53,1.28,'casement')
  lights(wing.rear,4.02,[-4.77,0,4.77],1.12,1.26,'casement')
  wing.chimney(4.85)
}
