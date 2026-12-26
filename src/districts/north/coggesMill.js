import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,sides,stack,pitch,slate,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {millWheelPit,millWheelRotor,sluiceGate} from '../../architecture/millGear.js'
import {windrushLevel} from '../../survey/windrush.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {boundary,rail} from './coggesWalls.js'

// SP359092 Farm Mill (Corn). SP3509 plot 23 approach and 20 race.
// 1913 interpretation. The footprint steps by 2.4 m under the loft.
// Neither the 1973 Mount Mill views nor the 1896 boiler at Church
// Green shows this mill. Retain the earlier three-floor interpretation,
// its internal wheel and timber lucam. No tenant or trade lettering.
const wall=material('rubble','#b6a68c'),stone=material('ashlar','#c9b998')
const wood='#70523a',oak='#493927',iron='#423e36',roof='#827568'
const spec={period:1913,wall,source:'OS 25-inch SP3509, Farm Mill (Corn), 20, 23',
  inferred:'Floors, wheel machinery, hoist, roofing, loading doors and window positions.'}
function light(f,x,y,w=1.22){
  f.opening({id:'light-'+x+'-'+y,x,y,kind:'fixed',width:w,height:1.49,lights:3,rows:3,
    trim:material('paint','#b2ac94')})
  f.box(x,y+.872,.014,w+.41,.221,.2,oak)
}
function hoist(end){
  for(const [i,sill] of [.12,3.05,5.96].entries()){
    historicDoor(end,{id:'load-'+i,sill,width:1.92,height:2.19,head:'square',paint:wood,
      trim:oak,paired:true,boards:5,projection:.06})
    for(const k of sides)light(end,k*2.584,sill+1.23,.88)
  }
  // The pulley is above the stack of plank doors, its line clear
  // of both the ridge of the hood and the lower loading stage.
  const p=face(end,0,1.11,pi/2)
  pitch(p,0,10.65,0,2.57,2.34,.948,slate,wood)
  for(const k of sides){
    p.box(0,9.682,k*1.111,2.45,1.94,.15,wood)
    for(let j=0;j<11;j++)p.box(-1.092+j*.214,9.68,k*1.19,.026,1.95,.043,oak)
    p.beam(-1.04,7.58,k*1.12,.895,8.73,k*1.12,.153,oak)
    p.box(0,8.72,k*1.11,2.62,.18,.193,oak)
  }
  end.box(0,10.29,1.62,.24,.26,3.28,oak)
  end.cyl(0,10.019,3.061,.192,.192,.117,iron,14,pi/2)
  end.cyl(0,7.891,3.217,.017,.017,4.28,iron,6)
  end.cyl(0,5.77,3.217,.099,.099,.125,iron,9)
}

// The passage under the sacks floor is a true void; the pit cheek
// and bearing, not a blocking centre section, carry the axle.
export function coggesMill(){
  const a=-15020,b=-2723.75,water=windrushLevel(b)
  const f=site(0,0,a,b),base=water+1.21-f.datum
  const p=placed(f,0,0,0,base),d=9.47,h=8.61,r=3.38
  const model=building(p,{...spec,id:'cogges/farm-mill',width:32.44,depth:d,eaves:h,
    roof:{rise:r,cover:roof},outline:[[-15034.44,-2727.8],[-15002,-2727.8],
      [-15002,-2718.33],[-15024.12,-2718.33],[-15024.12,-2720.73],[-15034.44,-2720.73]]})
  for(const [x,X,z,tag] of [[-14.44,-4.12,3.02,'loft'],[-4.12,-2.71,5.42,'pier'],[2.71,18,5.42,'east']]){
    const mid=(x+X)/2,w=X-x,depth=z+4.05
    p.block(mid,z-depth/2,w,depth)
    p.box(mid,h/2-1.56,z-depth/2,w-.32,h+3.12,depth-.32,wall)
    for(const k of sides){
      const q=face(p,mid,k>0?z:-4.05,k>0?0:pi)
      const l=model.elevation(tag+(k>0?'-south':'-north'),q,{width:w,skin:true,base:-3.12})
      const stations=tag==='east'?[-5.54,-1.82,1.98,5.61]:tag==='loft'?[-3.29,0,3.29]:[]
      for(const u of stations)for(const y of [1.37,4.36,7.18]){
        if(k<0&&tag==='east'&&u<2)continue
        light(l,u,y)
      }
      l.box(0,.097,.04,w,.224,.174,stone)
      l.box(0,h-.086,.124,w,.154,.273,oak)
    }
    for(const k of sides){
      const g=face(p,mid+k*w/2,z-depth/2,k*pi/2)
      gableFace(g,{width:depth,eaves:h,base:-3.12,rise:r,wall})
      const end=model.elevation(tag+(k<0?'-left':'-right'),g,{width:depth,base:-3.12,top:h+r})
      if(tag==='loft'&&k<0)hoist(end)
      if(tag==='east'&&k>0)for(const y of [1.43,4.37,7.18])for(const j of sides)light(end,j*2.48,y)
    }
  }
  for(const k of sides){
    const side=face(p,0,k>0?5.42:-4.05,k>0?0:pi)
    const q=model.elevation(k>0?'race':'head',side,{width:5.42,base:4.31,skin:true})
    light(q,0,6.95,1.41)
    q.box(0,4.17,0,5.81,.37,.59,oak)
    for(const j of sides)q.beam(2.69*j,3.08,.03,1.26*j,4.16,.03,.22,oak)
  }
  p.box(0,6.46,.685,5.42,4.3,d-.32,wall)
  pitch(p,6.94,h,.685,22.12,d,r,roof,wall,[])
  pitch(p,-9.28,h,-.515,10.32,7.07,r,roof,wall,[])
  const race=run(a,b-4.27,a,b+4.73)
  const wheel={water,radius:2.68,width:3.23,dip:1.04,drive:3.19,floats:27}
  millWheelPit(race,wheel)
  millWheelRotor(placed(race,0,0,0,water+wheel.radius-wheel.dip-race.datum),wheel)
  sluiceGate(run(-15022,-2734,-15015.97,-2734),{water,bank:1.27})
  annexes()
}

function annexes(){
  for(const [id,x,z,X,Z,d,h] of [['store',-15013.2,-2727.8,-15006.6,-2727.8,7.37,6.33],
    ['return',-14998.9,-2719,-14993.6,-2719,12.71,3.94],['office',-15034.44,-2727.8,-15025.8,-2727.8,2.19,3.51]]){
    const f=run(x,z,X,Z)
    const {front,rear}=streetRange({...spec,id:'cogges/mill-'+id,depth:d,eaves:h,roof:{rise:1.91,cover:slate}},f)
    const door=id==='return'?front:rear
    door.door({id:'yard',x:-f.w*.24,width:1.23,height:2.12,sill:gradedSill(door,-f.w*.24,1.23),kind:'boarded',paint:oak})
    light(door,f.w*.22,1.58)
    if(h>6){
      for(const k of sides)light(rear,k*1.49,4.66)
      stack(f,1.06,h+1.73,-d/2,2,'#995f42')
    }
  }
  parcel([[-15073,-2750],[-15056,-2758],[-15033,-2732],[-15039,-2714],[-15068,-2694]],gravel)
  rail([[-15070,-2748],[-15057,-2754],[-15047,-2741],[-15041,-2731]])
  boundary([[-15034,-2714],[-15023,-2704]],.83)
  path([[-15010,-2744],[-15008,-2736]],1.53)
  const pile=site(0,0,-15040,-2731,-.31)
  for(let i=0;i<7;i++){
    const x=i%4*.74,z=Math.floor(i/4)*.73
    pile.ball(x,.47,z,.409,.562,.368,'#b8a071')
    pile.cyl(x,.968,z,.179,.083,.164,'#a18961',7)
  }
  pile.obstacle(1.11,.36,3.05,1.56)
}
