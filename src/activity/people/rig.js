import {Gait,stepLength as steps} from '../../engine/simulation/protocol.js'

// The two limbs of each pair are consecutive, negative local X first.
// Local +Z is forward, soles are at y=0 and all distances are metres.
export const pelvis=0,chest=1,head=2,upperArm=3,forearm=5,thigh=7,shin=9,boot=11,
  skirt=13,caseArm=14,caseHand=15,rainArm=16,rainHand=17,parasol=18,bag=19,frontHem=20,coat=21,fingers=23,
  caseFingers=25,rainFingers=26,apron=27,gown=28,coatHem=29,tips=31,caseTips=33,rainTips=34,joints=35

// Nominal travel per step. A complete clip covers two steps.
export const idle=Gait.IDLE,stroll=Gait.STROLL,walk=Gait.WALK,brisk=Gait.BRISK,dress=Gait.DRESS,elder=Gait.ELDER,turn=Gait.TURN,seated=7,talk=8,quickDress=Gait.QUICK_DRESS,driving=10,waiting=11,pilot=12
export const tend=13,feed=14,liftCloth=15,observe=16,carry=17,hold=18
export const salute=19,gather=20,adjust=21,amble=Gait.AMBLE,punt=23,puntSeat=24,fielding=25
export const offer=26,enquire=27,explain=28,sorting=29,inspect=30,listen=31
export const hurry=Gait.HURRY,childDress=Gait.CHILD_DRESS,purposeful=Gait.PURPOSEFUL,cautious=35,rank=36,cab=37,restless=Gait.RESTLESS,sitWatch=39,slowDress=Gait.SLOW_DRESS
export const tiller=41,motorist=42
export const leadHorse=43,holdHorse=44,rubDown=45,buckle=46,hookTrace=47,bellyBand=48,
  gatherReins=49,liftShaft=50,offerPail=51,boardCab=52,stoop=53,climbBox=54
export const pushPram=Gait.PUSH_PRAM,walkDog=Gait.WALK_DOG,
  pramWait=57,dogWait=58,pramTurn=59,dogTurn=60,rolling=61,sniff=62
// Leading hand and crossbar centres in the walker's frame. Wheel radius
// and stride set the two independent travel clocks in the display.
export const pramGrip={span:.164,height:.951,reach:.432}
export const leadGrip=[.286,.919,.253]
export const tyre=.205,axles=[.734,1.34]
// Each dog has its own pair of pose rows and paw contact stations.
export const dogs=[
  {run:.468,hind:.212,fore:.527}, // spaniel
  {run:.628,hind:.19,fore:.532}, // collie
  {run:.656,hind:.151,fore:.567} // whippet
]
export const companionPieces=2+2*dogs.length,cameraPieces=2
export const fieldCamera=rolling+2*dogs.length,cameraWait=fieldCamera+1,photograph=fieldCamera+2
export const cameraPitches=[.19,.24,.15],exposure=29
export const batting=photograph+cameraPitches.length,batRun=batting+1,keeping=batting+2,
  bowling=batting+3,bowlRun=batting+4,cricketPieces=3
export const knock=bowlRun+1,chop=knock+1,sweep=chop+1,read=sweep+1,hawk=read+1,tea=hawk+1
export const cycling=tea+1,balancing=cycling+1
export const boxDrive=balancing+1,boxWait=boxDrive+1
export const tramDrive=boxWait+1,collectFare=tramDrive+1,tramSeat=collectFare+1,tramWatch=tramSeat+1,tramStep=tramWatch+1
export const seatSip=tramStep+1,seatTalk=seatSip+1,seatListen=seatTalk+1,standSip=seatListen+1
export const lambPull=standSip+1,wipeGlass=lambPull+1,standTalk=wipeGlass+1,standListen=standTalk+1
export const eaglePull=standListen+1,roebuckPull=eaglePull+1,barWait=roebuckPull+1
export const serve=barWait+1,receive=serve+1,barWalk=receive+1,barTurn=barWalk+1
export const sway=Gait.SWAY,stagger=Gait.STAGGER,catchLeft=Gait.CATCH_LEFT,recoverLeft=Gait.RECOVER_LEFT,
  catchRight=Gait.CATCH_RIGHT,recoverRight=Gait.RECOVER_RIGHT
export const stirPan=recoverRight+1,cutFruit=stirPan+1,tiePot=cutFruit+1
export const pushBarrow=tiePot+1,holdBarrow=pushBarrow+1
export const packPot=holdBarrow+1,scoopSugar=packPot+1,passCrate=scoopSugar+1,carryCrate=passCrate+1
export const ledger=carryCrate+1,punchClock=ledger+1,capePull=punchClock+1
export const signalRight=capePull+1,signalLeft=signalRight+1,changeGear=signalLeft+1,motorBrace=changeGear+1
export const cartHold=motorBrace+1,cabHold=cartHold+1,boxHold=cabHold+1,victoriaStop=boxHold+1,
  landauStop=victoriaStop+1,wagonetteStop=landauStop+1,poseClips=wagonetteStop+1

export function motorHands(actor,grip,motion){
  actor.restCycle=actor.cycle=Math.min(grip,1-.00001)
  const signal=motion.gaze
  actor.clip=signal>0?signalRight:signal<0?signalLeft:motion.weight?changeGear:motorBrace
  actor.weight=signal?Math.abs(signal):motion.weight||Math.min(1,Math.max(0,motion.surge*22))
}

const brakeClips={victoria:victoriaStop,landau:landauStop,wagonette:wagonetteStop}
export function coachHands(p,kind,hold){
  const hansom=kind==='hansom'
  p.clip=hansom?cab:kind?boxDrive:driving
  p.rest=hansom?rank:kind?boxWait:waiting
  if(!hold)return
  if(p.weight>.5){
    p.rest=p.clip
    p.restCycle=p.cycle
  }
  p.clip=brakeClips[kind]??(hansom?cabHold:kind?boxHold:cartHold)
  p.weight=hold
}
// Town task and hand-prop order in services/town.rs. The empty cart
// and clock-out play the original clip backwards in both viewers.
export const townClips=[idle,talk,explain,listen,sorting,offer,inspect,enquire,hawk,knock,sorting,chop,sweep,tea,salute,read,
  seatSip,seatTalk,seatListen,standSip,lambPull,wipeGlass,standTalk,standListen,eaglePull,roebuckPull,barWait,serve,receive,
  stirPan,cutFruit,tiePot,pushBarrow,holdBarrow,pushBarrow,packPot,scoopSugar,passCrate,carryCrate,ledger,passCrate,punchClock,
  capePull]
export const townPieces=33
export const stepLength=Array.from({length:poseClips},(_,i)=>
  i===batRun||i===bowlRun?.86:i===fieldCamera?steps[walk]:i===barWalk?steps[dress]:
  i===pushBarrow||i===carryCrate?steps[pushPram]:steps[i]??0)
export const samples=32,headTypes=5,portraits=2*headTypes,headLevels=2
export const complexions=['#c38a6a','#deb095'],locks=['#ffffff','#ffffff']
export const paints=['fixed','skin','hair','top','suit','trousers','band','whiskers','beard',
  'hat','hatband','bowler','straw','cap','academic','apron','baker','flowers','rain','strawBand','distantHat',
  'facing','finery','waistcoat','leather','metal','linen','features','breeches','portrait','build',
  // Slots 31–37 share the animal and vehicle finishes.
  'oilskin','tack','horsehair','eye','lip','horn','wheel',
  'storm','stud','garter','fichu','edging','knickers','sailor','longCoat','sleeve','neckerchief',
  'enamel','fur','spectacles','sideburns','board','bonnet','country','helmet','peaked','tunic',
  'shawl','braces','satchel','frock','commoner','bow']
// Matches Motion in native.wgsl. One interleaved stream for both renderers.
export const fields={cycle:4,velocity:4,action:4,leftFoot:3,rightFoot:3,incline:2,soleGrade:4}
export const stride=Object.values(fields).reduce((a,b)=>a+b)
export const levels=[205,72,27,15,0]

// Distances measured from the centre line. Boots sit under the hips at
// rest and follow two closer tracks while walking.
export const hipOffset=.092,trackOffset=.062
// Keep the end of support on an atlas sample so interpolation never
// starts bringing the foot forward while the toe is still bearing.
export const toeOff=18/32
export const swingTime=t=>Math.max(0,(t-toeOff)/(1-toeOff))
// Time from the bracing heel strike, in strides. Left and right land
// half a stride apart. The pressure on the sole spans the clip boundary.
export function brace(clip,t){
  const recover=clip===recoverLeft||clip===recoverRight
  return t+(recover?1:0)-(clip===catchLeft||clip===recoverLeft?1:.5)
}
export function extraTrack(clip,t,side){
  if(clip===sway)return .016
  if(clip<stagger||clip>recoverRight)return 0
  if(clip===stagger||side!==(clip<=recoverLeft?-1:1))return .03
  const u=brace(clip,t)
  // Move across only during the two swings either side of support.
  const k=Math.min(1,Math.max(0,1-Math.max(-u,u-toeOff)/(1-toeOff)))
  return .03+.084*k*k*(3-2*k)
}
export function travel(t,length){
  const swing=swingTime(t)
  return length*(.445-2*t+2*swing*swing*(3-2*swing))
}

// Seat contact and palm anchors in the undeformed character mesh.
export const seatHeight=.42,driverTread=-.032
export const palm=side=>[side*.22,.718,.103]
export const reinGrip=side=>[side*.204,.694,.103]
// At the tram step the supporting boot is directly below the hip.
export const tramArrival=.445/2
export function tramRise(t){
  const rise=(a,b)=>{
    const x=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return x*x*(3-2*x)
  }
  const step=rise(.185,.46),deck=rise(.55,.89)
  return {y:.438*step+.306*deck,z:-1.414+.334*step+.393*deck}
}
// Transfer the weight to the outside step before clearing the shaft.
// Both the baked shoes and the passenger root follow this same transfer.
export function cabStep(t){
  const rise=(a,b)=>{
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  const step=rise(.15,.39),over=rise(.45,.84)
  return {y:.42*step+.3*over,z:1.109-.347*step-.562*over}
}
// Aerial screw crossbar in pilot coordinates, forward along +Z.
export const controls={centre:-.62,span:.24,height:1.205,reach:.44}
