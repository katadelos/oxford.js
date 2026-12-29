import * as T from 'three'
import {stable} from './coats.js'
import {stepHorse,carriage,stride,legs,shoeJoint,jointCount} from './horse.js'
import {looseHorseBatches,tackBatch} from './horseSkin.js'
import {halterRing,bit} from './harness.js'
import {figures,nextInstance} from './figures.js'

const tilt=new T.Matrix4(),contact=new T.Vector3(),white=new T.Color()

// NT 272938.1. Without the driver the hansom is nose-heavy. It stands
// on the gravel irons under its steps, at (.859,.127) in the model.
// Keep both tyres still as the groom lifts the shafts over the tugs.
export function tipHansom(frame,lift){
  const a=lift*(lift<0?.157:.228)
  frame.multiply(tilt.makeRotationZ(a).setPosition(.73*Math.sin(a),.73*(1-Math.cos(a)),0))
}

export function shoeShadows(bones,elevation,yaw,shade){
  for(const [i,leg] of legs.entries()){
    contact.set(leg.ankle+.034,.002,leg.z).applyMatrix4(bones[shoeJoint+i]).applyMatrix4(bones[0])
    const floor=elevation(contact.x,contact.z)
    const weight=1-T.MathUtils.smoothstep(contact.y-floor,.018,.165)
    if(weight>.05)shade(contact.x,floor,contact.z,.247*weight,.181*weight,yaw)
  }
}

function show(batch,horse){
  const {mesh}=batch,i=nextInstance(mesh)
  batch.pose(i,horse.bones)
  mesh.setMatrixAt(i,horse.bones[0])
  mesh.setColorAt(i,white)
  mesh.motionActors??=[]
  mesh.motionActors[i]=horse
}

// Reading Museum H46 p.4, halter weights. Stewart, Stable Economy,
// pp.144–5. The wooden ball takes up the line through the manger ring.
// The ball's dimensions and the length of this rein are inferred.
function tethers(batches){
  const identity=new T.Matrix4(),{rod,part}=figures(batches,identity)
  const a=new T.Vector3(),b=new T.Vector3(),hemp=0x9c8054
  return (lead,tie)=>{
    const {x,y,z}=tie,span=lead.distanceTo(tie)
    a.copy(lead)
    for(let j=1;j<=5;j++){
      const t=j/5
      b.lerpVectors(lead,tie,t)
      b.y-=span*.072*t*(1-t)
      rod(hemp,a.x,a.y,a.z,b.x,b.y,b.z,.009)
      a.copy(b)
    }
    const h=y-(1.32-span)
    rod(hemp,x,y,z,x,h-.071,z,.009)
    part(identity,0,0x895027,x,h,z,.061,.065,.061)
    part(identity,1,0x453831,x,h+.062,z,.021,.012,.021)
    part(identity,0,hemp,x,h-.071,z,.017,.015,.018)
  }
}

export function stableHorses(batches,elevation,roadHorse){
  const coats=new Map(),tack={}
  for(const coat of new Set(stable)){
    const loose=looseHorseBatches(roadHorse(coat,false).batch.geometry)
    coats.set(coat,loose)
    batches.push(...loose)
  }
  for(const part of ['halter','collar','saddle','bridle','tugs','nearTrace','offTrace',
    'nearHold','offHold','nearLoop','offLoop','bellyband']){
    tack[part]=tackBatch(part)
    batches.push(tack[part])
  }
  const tether=tethers(batches)
  function draw(horse,time,shade,distance){
    const {x,z,yaw,coat,odometer,phase,feed,harness,hitch}=horse
    const y=elevation(x,z),pace=Math.abs(horse.pace),travel=odometer+phase*stride
    const bones=horse.bones??=Array.from({length:jointCount},()=>new T.Matrix4())
    // Express the saddle position in the road rig's frame so each shoe
    // plants on the same spot when the driver takes the reins.
    bones[0].makeRotationY(yaw).setPosition(x-2.91*Math.cos(yaw),y,z+2.91*Math.sin(yaw))
    stepHorse(bones,travel,pace,0,elevation,bones[0],horse)
    carriage(bones,time+phase*11,travel,pace,0,horse.turn?Math.sin(horse.turn):0,feed,horse.drink)
    show(coats.get(stable[coat])[distance>46?1:0],horse)
    const bridled=harness>=.86
    show(bridled?tack.bridle:tack.halter,horse)
    const lead=horse.lead??=new T.Vector3()
    const [u,v,w]=bridled?bit:halterRing
    lead.set(u,v,-w).applyMatrix4(bones[10]).applyMatrix4(bones[0])
    if(horse.tie)tether(lead,horse.tie)
    if(harness>=.2)show(tack.collar,horse)
    if(harness>=.55){
      show(tack.saddle,horse)
      // Armatage, The Horse (1896), Harnessing and Putting-to.
      // Lower the shafts, hook each trace, then secure the holdbacks.
      if(hitch>=.1)show(tack.tugs,horse)
      show(hitch>=.35?tack.nearTrace:tack.nearLoop,horse)
      show(hitch>=.55?tack.offTrace:tack.offLoop,horse)
      if(hitch>=.72)show(tack.nearHold,horse)
      if(hitch>=.86)show(tack.offHold,horse)
      if(hitch>=.95)show(tack.bellyband,horse)
    }
    shade(x,y,z,1.71,.79,yaw)
    if(distance<24)shoeShadows(bones,elevation,yaw,shade)
  }
  return {draw}
}
