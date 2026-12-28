// The two limbs of each pair are consecutive, negative local X first.
// Local +Z is forward, soles are at y=0 and all distances are metres.
export const pelvis=0,chest=1,head=2,upperArm=3,forearm=5,thigh=7,shin=9,boot=11,
  skirt=13,caseArm=14,caseHand=15,rainArm=16,rainHand=17,parasol=18,bag=19,frontHem=20,coat=21,fingers=23,
  caseFingers=25,rainFingers=26,joints=27

// Nominal travel per step. A complete clip covers two steps.
export const idle=0,stroll=1,walk=2,brisk=3,dress=4,elder=5,turn=6,seated=7,talk=8,quickDress=9,driving=10,waiting=11,pilot=12
export const tend=13,feed=14,liftCloth=15,observe=16,carry=17,hold=18
export const salute=19,gather=20,adjust=21,amble=22,punt=23,puntSeat=24,fielding=25
export const stepLength=[0,.555,.68,.749,.555,.483,0,0,0,.66,0,0,0,0,0,0,0,.555,0,0,0,0,.604,0,0,0]
export const samples=32
export const complexions=['#c38a6a','#deb095'],locks=['#ffffff','#ffffff']
export const paints=['fixed','skin','hair','top','suit','trousers','band','whiskers','beard',
  'hat','hatband','bowler','straw','cap','academic','apron','baker','flowers','rain','strawBand','distantHat',
  'facing','finery','waistcoat','leather','metal','linen','features','breeches','portrait']
// Matches Motion in native.wgsl. One interleaved stream for both renderers.
export const fields={cycle:4,velocity:4,action:4,leftFoot:3,rightFoot:3,incline:2,soleGrade:4}
export const stride=Object.values(fields).reduce((a,b)=>a+b)
export const levels=[205,82,39,15,0]

// Distances measured from the centre line. Boots sit under the hips at
// rest and follow two closer tracks while walking.
export const hipOffset=.092,trackOffset=.062
// Keep the end of support on an atlas sample so interpolation never
// starts bringing the foot forward while the toe is still bearing.
export const toeOff=18/32
export const swingTime=t=>Math.max(0,(t-toeOff)/(1-toeOff))
export function travel(t,length){
  const swing=swingTime(t)
  return length*(.445-2*t+2*swing*swing*(3-2*swing))
}

// Seat contact and palm anchors in the undeformed character mesh.
export const seatHeight=.42,driverTread=-.032
export const palm=side=>[side*.22,.718,.103]
// Aerial screw crossbar in pilot coordinates, forward along +Z.
export const controls={centre:-.62,span:.24,height:1.205,reach:.44}
