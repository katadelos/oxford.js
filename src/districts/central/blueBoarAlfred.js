import {benchWing,bakehouse} from './benchLights.js'
import {sheafEnd} from './sheafEnd.js'
import {sheafWorks} from './sheafWorks.js'
import {innYard} from './sheafYard.js'
import {yardPaving} from './sheafWalk.js'
import {facingDepth} from '../../core/facade.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {yardStair} from '../../architecture/yardStair.js'
import {yardGate} from '../../architecture/yardGate.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {run,brickHead,arch,gradedSill,stack,oak,iron,cream,sides,slate} from '../../architecture/range.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'

const stock=material('brick','#af8560'),red=material('brick','#904c3b'),lime=material('render','#dbd1b9')
const dress=material('ashlar','#b6a283'),blue='#494642'
const alfred='OS city plate. Minn POX0100550, POX0100552, 14 Oct 1913. Oxford Heritage Walks 6 pp.29–30. '
function plot(id,from,to,depth,eaves,rise,wall,extra={}){
  return {id,from,to,depth,eaves,wall,period:1913,roof:{kind:'pitched',rise,cover:slate},
    source:alfred+'Kelly’s Oxfordshire p.202, Leicester 307768, earlier property sequence.',
    inferred:'Heights, paint, rear openings and hidden roof slopes.',...extra}
}
function light(f,id,x,y,width,height,lights=3,rows=4,trim=cream,kind='sash'){
  f.opening({id,x,y,width,height,lights,rows,kind,trim:material('paint',trim)})
}
function entry(f,id,x,width,height,paint,fanHeight=0,fanlight='square',kind='panelled'){
  const sill=gradedSill(f,x,width,.116)
  f.door({id,x,width,height,sill,kind,paint,paired:width>1.43,fanHeight,fanlight:fanHeight?fanlight:null})
  f.box(x,sill-.115,.106,width+.24,.206,.421,dress)
}
function spout(f,h,x){
  gutter(f,{path:[[-f.w/2,h,.07],[f.w/2,h,.07]]})
  downpipe(f,{head:false,path:[[x,h,.16],[x,h-.45,.16],[x,h-.56,.108],[x,.22,.108],[x,.095,.243]]})
}
function chambers(f,h){
  const lintel=(x,y,w)=>f.box(x,y,.048,w+.32,.166,.167,dress)
  for(const k of sides){
    const x=k*2.51
    light(f,'parlour-'+k,x,1.74,1.37,1.93)
    lintel(x,2.81,1.37)
    light(f,'attic-'+k,x,8.16,1.17,1.34)
  }
  for(const [i,x] of [-2.51,0,2.51].entries()){
    light(f,'first-'+i,x,5.19,1.34,2.05)
    lintel(x,6.31,1.34)
  }
  entry(f,'door',0,1.32,2.26,oak,.754,'round')
  f.course({y:.28,z:.044,height:.57,depth:.168,material:dress})
  f.course({y:1.88,z:.012,height:2.56,depth:.042,material:lime})
  f.course({y:3.33,z:.052,height:.155,depth:.23,material:dress})
  f.box(0,h+.18,0,f.w,.53,.39,stock)
  f.box(0,h+.49,0,f.w+.08,.105,.51,dress)
  downpipe(f,{path:[[-3.85,h-.46,.16],[-3.85,3.62,.16],[-3.85,3.46,.24],[-3.85,3.17,.24],
    [-3.85,3.04,.143],[-3.85,.23,.143],[-3.85,.077,.31]]})
}

export function alfredStreet(){
  const one=[461.73,312.43],three=[464.56,324.55],four=[466.42,332.83],stable=[468.24,340.11]
  const split=[463.16,318.55]
  for(const [id,from,to,next,previous,height,wall,k] of [
    ['alfred-street/1',split,one,null,three,10.09,lime,-1],
    ['alfred-street/2',three,split,one,four,9.84,red,1]
  ]){
    const {front,rear}=mitredRange(plot(id,from,to,9.22,height,2.46,wall,{previous,next}))
    for(const j of sides){
      const x=j*1.47
      light(front,'room-'+j,x,5.14,1.3,2.04)
      light(front,'upper-'+j,x,height-1.48,1.21,1.55)
      if(k>0)brickHead(front,x,6.19,1.3)
      light(rear,'yard-'+j,-x,4.87,1.13,1.66,2)
      light(rear,'loft-'+j,-x,height-1.6,.99,1.2,2)
    }
    light(front,'parlour',-k*.95,1.82,1.75,2.12)
    entry(front,'house',k*1.98,1.06,2.22,oak,.43)
    entry(rear,'service',-k*1.76,.96,2.02,oak)
    light(rear,'kitchen',k*1.17,1.55,1.23,1.41,2)
    spout(front,height-.04,-k*(front.w/2-.19))
    front.course({y:.33,z:.03,height:.68,depth:.167,material:dress})
    stack(front,k*2.24,height+2.28,-4.61,3,red)
  }
  const lodging=mitredRange(plot('alfred-street/3',four,three,10.71,9.74,2.53,stock,{previous:stable,next:one}))
  chambers(lodging.front,9.74)
  for(const k of sides){
    for(const y of [4.83,7.98])light(lodging.rear,'bed-'+k+'-'+y,k*2.12,y,1.17,1.61,2)
    stack(lodging.front,k*3.46,12.13,-5.35,3,red)
  }
  entry(lodging.rear,'back',-2.12,1,2.08,oak)
  light(lodging.rear,'kitchen',2.12,1.6,1.27,1.42,2)

  // No. 4 has a bare south gable above the stable and two banks of
  // sashes. The pale headers stop at the deep, dark flat arches.
  const vet=mitredRange(plot('alfred-street/4',stable,four,7.62,9.2,2.03,red,{next:three}))
  const {front:f,rear}=vet
  entry(f,'door',-2.42,1.03,2.16,iron,.45)
  for(const [i,x] of [-1.3,1.75].entries()){
    for(const [j,y,h] of [[1,4.88,1.87],[2,7.89,1.52]]){
      light(f,'sash-'+i+'-'+j,x,y,1.27,h,2,2)
      f.box(x,y+h/2+.132,.035,1.62,.247,.109,blue)
    }
    for(const y of [4.7,7.82])light(rear,'yard-'+i+'-'+y,-x,y,1.14,1.56,2)
  }
  for(const [i,x] of [-.58,1.75].entries()){
    light(f,'lower-'+i,x,1.83,1.29,1.83,2,2)
    f.box(x,2.89,.035,1.66,.263,.109,blue)
  }
  // Each header sits above the centre of a stretcher. Reversing the
  // order alone puts the pale ends a quarter brick out of line.
  for(const j of [0,1]){
    bondRun([{f,left:facingDepth-f.w/2,right:f.w/2-facingDepth}],{
      pattern:['Rp'],palette:{r:'#914e3c',p:'#d6b487'},phase:.068+j*.171,
      beds:Array.from({length:55},(_,i)=>.47+(2*i+j)*.078),course:.078,reveal:.063})
  }
  f.course({y:.209,height:.49,z:.035,depth:.126,material:blue})
  f.box(0,6.319,.047,f.w,.137,.213,dress)
  spout(f,9.18,f.w/2-.163)
  entry(rear,'yard-door',1.75,.96,2.04,oak)
  light(rear,'wash',-1.31,1.64,1.26,1.48,2)
  stack(f,-2.84,11.18,-3.81,3,red)
  stableYard(stable)
  musicRooms()
}

// The two street views bracket the gate. No arch over it. POX0100553
// (6 October) records the stable loft and outside flight during clearance.
// Keep the court just before demolition rather than the later OS chapel.
function stableYard(stable){
  const gate=[470.31,346.51],garage=[471.59,350.47]
  const shed=streetRange(plot('alfred-street/stable-wall',gate,stable,4.22,4.61,1.61,lime))
  const f=shed.front
  entry(f,'wicket',2.41,.91,2.29,oak,0,null,'boarded')
  light(f,'hatch',1.14,1.97,.66,.82,1,1,oak,'fixed')
  light(f,'vent',-1.99,2.13,.64,.54,2,1,oak,'fixed')
  f.course({y:.22,z:.026,height:.56,depth:.08,material:blue})
  spout(f,4.54,3.15)
  stack(f,1.23,5.79,-2.31,1,red)
  entry(shed.rear,'stall',-1.64,2.1,2.54,oak,0,null,'boarded')
  light(shed.rear,'hay',-1.64,3.62,1.29,.89,3,2,oak,'fixed')
  yardGate(run(...garage,...gate),{clear:3.56,pier:.24,height:1.82,postHeight:2.6,wall:red,cap:dress})
  const motor=mitredRange(plot('alfred-street/motor-works',[474.94,356.54],garage,8.29,8.91,1.73,red,
    {leftBoundary:[466.02,360.14]}))
  const m=motor.front,end=motor.ends[1]
  for(const [i,x] of [-2.08,0,2.08].entries()){
    light(m,'upper-'+i,x,7.46,1.18,1.74,2,4,oak)
    light(m,'shop-'+i,x,4.41,1.88,1.76,4,3,oak,'fixed')
    light(motor.rear,'bench-'+i,x*.89,4.47,1.56,1.63,3,3,oak,'fixed')
  }
  for(const x of [-2.48,.53]){
    entry(m,'carriage-'+x,x,x<0?.99:4.48,2.89,oak,0,null,'boarded')
    light(end,'return-'+x,x,4.51,1.29,1.68,2)
    light(end,'attic-'+x,x,7.46,1.23,1.52,2)
  }
  entry(end,'side',-1.04,3.22,2.9,oak,0,null,'boarded')
  end.sign('GARAGE',-1.04,3.33,.13,3.52,.57,blue,cream)
  for(const y of [3.19,5.62,8.89])m.box(0,y,.13,m.w,.169,.32,blue)
  m.box(0,9.18,.012,m.w,.59,.32,red)
  spout(m,8.85,m.w/2-.12)
  // The stair lands under the projecting timber head, off the line of
  // the gate. The lower shed doors face the yard, never the High.
  const a=[444,343.72],b=[460.148,342.032],c=[447.22,355.99]
  const loft=streetRange(plot('alfred-street/mitre-loft',a,b,4.55,5.12,1.94,lime,
    {source:alfred+'Mitre Stables POX0100553, October 1913. Stair position along yard inferred.'}))
  const l=loft.front
  for(const [i,x] of [-6.54,-3.07].entries()){
    entry(l,'coach-'+i,x,3.02,2.58,oak,0,null,'boarded')
    light(l,'store-'+i,x,3.99,1.67,1.33,3,3,oak,'casement')
  }
  entry(l,'tack',-.73,.95,2.35,oak)
  l.box(0,2.84,.124,l.w,.21,.39,oak)
  for(const x of [-1.33,2.41,6.29]){
    l.box(x,3.95,.074,.148,2.19,.212,oak)
    l.beam(x,2.23,.078,x,2.81,.64,.133,oak)
    l.box(x,2.845,.39,.15,.16,.76,oak)
  }
  l.door({id:'loft',x:5.31,sill:2.95,width:1.12,height:1.93,paint:oak,kind:'boarded'})
  light(l,'loft-light',.47,4,2.78,1.54,4,3,oak,'fixed')
  yardStair(l,{id:'steps',x:5.31,sill:2.95,width:1.12,landing:1.57,paint:oak})
  spout(l,5.06,-l.w/2+.16)
  const back=streetRange(plot('alfred-street/mitre-stalls',c,a,3.497,4.88,2.06,red))
  for(const x of [-4.1,0,4.1]){
    entry(back.front,'stable-'+x,x,2.72,2.56,oak,0,null,'boarded')
    light(back.front,'loft-'+x,x,3.88,1.42,1.23,2,3,oak,'casement')
  }
  spout(back.front,4.85,back.front.w/2-.21)
}

function musicRooms(){
  const start=[469.65,312.1],middle=[472.03,322.69],club=[474.03,330.24],end=[476.43,339.03]
  const piano=mitredRange(plot('alfred-street/piano',start,middle,10.67,10.12,2.51,dress,{next:club}))
  const f=piano.front
  f.shop({id:'showroom',trade:'music',shelves:1,tint:oak,entry:-1,style:'oak',lights:4,return:'square'})
  for(const x of [-3.93,-1.31,1.31,3.93]){
    light(f,'upper-'+x,x,5.36,1.41,2.09)
    light(f,'attic-'+x,x,8.46,1.28,1.61)
    light(piano.rear,'rear-'+x,-x,5.14,1.16,1.66,2)
    f.box(x,6.53,.066,1.68,.184,.249,dress)
  }
  f.box(0,7.04,.073,f.w,.25,.24,dress)
  stack(f,-4.46,12.37,-5.34,3,red)
  spout(piano.rear,10.04,-4.97)
  const billiards=mitredRange(plot('alfred-street/billiards',middle,club,11.25,9.3,2.24,red,
    {previous:start,next:end}))
  const rooms=mitredRange(plot('alfred-street/rooms',club,end,9.64,8.4,2.26,dress,{previous:middle,next:[479.33,346.57]}))
  for(const [house,isClub] of [[billiards,true],[rooms,false]]){
    const {front,rear}=house
    const h=isClub?9.3:8.4
    for(const i of [-1,0,1]){
      const x=i*front.w/3
      if(i)light(front,'ground-'+i,x,1.83,1.47,2.13,2)
      else entry(front,'entrance',x,1.35,2.41,oak,.55)
      light(front,'saloon-'+i,x,5.09,1.52,2.55,3,5,cream,isClub?'fan':'sash')
      if(isClub){
        arch(front,x,5.605,.85,.845,.069,.162,dress)
        light(front,'loft-'+i,x,7.97,1.27,1.31,2,2)
      }
      light(rear,'rear-'+i,-x,4.99,1.41,1.81,2)
      if(i)light(rear,'lower-'+i,-x,1.86,1.31,1.68,2)
      else entry(rear,'yard',0,1.05,2.1,oak)
    }
    front.box(0,3.4,.062,front.w,.186,.234,dress)
    spout(front,h-.06,front.w/2-.153)
    stack(front,-front.w/2+.83,h+2.14,-5,2,red)
  }
  const junior=mitredRange(plot('alfred-street/junior',end,[479.33,346.57],19.64,4.94,1.46,stock,{previous:club}))
  for(const x of [-2.43,0,2.43]){
    if(x)light(junior.front,'fan-'+x,x,2.395,1.4,3.17,2,5,cream,'fan')
    else entry(junior.front,'door',0,1.46,3.14,oak,.75,'round')
    arch(junior.front,x,3.28,.816,.81,.078,.16,dress)
  }
  spout(junior.front,4.87,3.76)
}

// OS city revision and 33.15.22. No. 127–129 and the Wheatsheaf were
// rebuilt together. The passage turns behind the Blue Boar houses.
export function blueBoarYards(){
  const source='City 25-inch and Oxford Heritage Walks 6 p.30, Ebor House (1896), Boffin bakery site. Minn POX0101141 (1911) for lane character.'
  const yard=(id,from,to,d,h,r,wall,extra)=>streetRange(plot(id,from,to,d,h,r,wall,
    {source,inferred:'Divisions of ovens and workshops, heights, window spacing, colours and service doors.',...extra}))
  innYard()
  sheafWorks()
  benchWing()
  bakehouse()
  sheafEnd()
  yardPaving()
  for(const [id,a,b,d,h,r,wall,axes,door] of [
    ['blue-boar/back-shop',[443.36,338.94],[440.19,323.736],3.66,6.52,1.73,red,[-6.37,-2.89,1.99,6],1],
    ['blue-boar/workshop',[445.7,321.28],[449.022,338.36],3.8,7.24,1.88,stock,[-6.7,-1.99,2.16,6.6],2],
    ['blue-boar/link',[452.77,337.63],[455.59,337.08],10.29,5.53,1.65,lime,[0],0],
    ['alfred-street/east-wing',[486.1,307.89],[489.17,327.38],4.75,7.71,2.08,red,[-8.06,-4.14,0,4.12,7.97],1],
    ['alfred-street/return',[486,334.22],[494.70,330.94],3.85,6.64,1.74,lime,[-3.02,0,3.02],1],
    ['alfred-street/workshop',[501.26,307.1],[505.09,330.72],5.36,7.2,1.83,red,[-9.76,-5.9,-1.4,2.3,6,9.81],3],
    ['alfred-street/store',[499.7,338.49],[505.91,336.93],5.35,5.63,1.81,dress,[-2.12,0,2.12],1],
    ['blue-boar/bear-lane',[508.46,356.37],[513.28,355.68],10.16,7.22,2.19,red,[-1.202,1.217],0]
  ]){
    const {front}=yard(id,a,b,d,h,r,wall)
    for(const [i,x] of axes.entries()){
      if(i===door)entry(front,'service',x,1.71,2.48,oak,0,null,'boarded')
      else light(front,'bench-'+i,x,1.84,1.46,1.37,3,3,oak,'fixed')
      light(front,'store-'+i,x,h-1.63,i===door?1.56:1.17,1.44,2,3,cream,'casement')
    }
    spout(front,h-.07,front.w/2-.21)
  }
  const ovens=yard('blue-boar/ovens',[446.85,369.445],[463.61,364.19],9.83,6.18,2.16,red)
  for(const [i,x] of [-7.29,-4.57,-1.87,.875,4.03,7.338].entries()){
    if(i===4)entry(ovens.front,'delivery',x,2.79,2.6,oak,0,null,'boarded')
    else light(ovens.front,'bake-'+i,x,1.88,1.51,1.21,3,2,iron,'fixed')
    light(ovens.front,'upper-'+i,x,4.65,1.39,1.53,3,3,iron,'casement')
    light(ovens.rear,'north-'+i,-x,4.89,1.18,1.26,2,3,iron,'fixed')
  }
  for(const x of [-6.38,-1.4,6.34]){
    ovens.front.box(x,8.47,-6.2,1.09,6.21,1.09,red)
    for(const y of [11.29,11.69])ovens.front.box(x,y,-6.2,1.32,.214,1.32,blue)
    ovens.front.flue?.(x,11.8,-6.2)
  }
  spout(ovens.front,6.12,ovens.front.w/2-.182)
}
