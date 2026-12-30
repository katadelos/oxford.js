import {Group,Vector3} from 'three'
import {coachbuilder,both,iron,brass,silver,patina} from './bullnoseMetal.js'
import {motorGear,plate,paint} from './motorGear.js'
import {lamp} from './bullnoseBonnet.js'
import {handwheel,speedometer,motorControls} from './bullnoseCockpit.js'
import {coachwork} from './grandCoach.js'
import {powerUnit} from './grandBonnet.js'
import {mph,kmh} from './transmission.js'

// Stations along the car measured aft from midway between the axles.
// The front of the dash, top of the seat and its back locate both the
// controls and their operator. The rear occupants face forward.
// Visitor plates, fabrics, dashboard layouts and concealed fittings are
// choices. The comparison cars aren't asserted to have visited Oxford.

// G E Davis, Turl Street, Abingdon Road floods, posted 3 Feb 1911
// (Oxford History, Floods 1910/11). Vinogradoff's C3 number 11458.
// Tall two-light screen above a markedly narrower brass-bound core,
// pale wing tops and raised hood behind. Chose the longer 124 in
// chassis. Depth, side sweep and green enamel inferred.
export const wolseley=design({
  // NZ Motor & Cycle Journal, 25 Feb 1911, 16/20, four speeds.
  // Ratios and speed estimated for the long chassis with open body.
  drive:{cylinders:4,top:46*mph,gears:[14.4,9.2,6.2,4.25],reverse:18},
  make:'Wolseley 16/20',open:true,number:'FC 660',wheelbase:3.15,track:1.37,radius:.431,
  frame:.543,colour:'#324539',panel:'#344d41',wing:'#505c45',lining:'#e6bf7f',
  hide:'#53362b',hood:'#403832',metal:brass,spokes:12,
  dash:-.62,nose:-1.91,bonnet:.302,header:1.241,side:.561,end:2.06,
  driver:[.272,.968,.095],wheelRadius:.202,rear:[.278,.977,1.592],roof:2.207,
  width:1.714,length:4.55
})

// 1913 40/50 hp London to Edinburgh, RM London 2011 lot 194.
// Tapered scuttle, raked divided screen, low cut-outs, cream hood,
// peach leather and bright edging from the restored car. Chassis
// 3,645 mm per catalogue. Luggage and spare arrangement inferred.
export const rollsRoyce=design({
  // Lot 194 specifies three speeds. Take the tall 2.89 axle
  // (Minute Man's list p.158) and the 1911 trial car's 78.2 mph
  // in touring trim (Rolls-Royce, Models of the Marque, 1910s).
  drive:{cylinders:6,top:78.2*mph,gears:[9.8,5.25,2.89],reverse:13},
  make:'Rolls-Royce 40/50',ghost:true,open:true,number:'A 821',wheelbase:3.645,track:1.44,radius:.461,
  frame:.531,colour:'#172622',panel:'#146048',wing:'#191920',lining:'#d2b065',
  hide:'#b07951',hood:'#d9ba99',metal:silver,wire:true,
  dash:-.47,nose:-2.075,bonnet:.347,header:1.278,side:.598,end:2.215,
  driver:[.288,.901,.265],wheelRadius:.219,rear:[.281,.956,1.697],
  width:1.877,length:5.09
})

// Daimler 38 hp landaulette, Commons 9588763471, 1910. Fluted
// silver header, double side lights, fine red lining round the
// turned wing tips, wood-framed screen under the driver's canopy.
// Wheelbase estimated from the 38.20. Rear quarter reconstructed.
export const daimler=design({
  // Christie's 38 hp, 124 x 130 mm, four speeds and worm drive.
  // Estimated ratios and maximum with the heavy landaulette body.
  drive:{cylinders:4,top:55*mph,gears:[12.2,7.85,5.1,3.55],reverse:15.8},
  make:'Daimler 38',fluted:true,number:'BW 394',wheelbase:3.34,track:1.444,radius:.452,
  frame:.559,colour:'#252028',panel:'#30262f',wing:'#29252d',lining:'#a73331',
  hide:'#423839',hood:'#272327',metal:silver,wire:true,
  dash:-.676,nose:-2.024,bonnet:.328,header:1.301,side:.627,end:2.221,
  driver:[.309,1.054,.058],wheelRadius:.217,rear:[.298,1.02,1.714],roof:2.327,
  width:1.865,length:4.781
})

// Type AG1. Renault The Originals AG1_6 and AG1_7, profile and
// controls. Schlumpf / Auta5P 12376 for chassis dimensions. Keep
// the low apron, deep landau joint and radiator behind the engine.
// A hired car in civilian trim, without Paris meter or fleet marks.
export const renault=design({
  // Three speeds (Auta5P 12376). Renault The Originals gives
  // 45 km/h for the AG1 taxi. Ratios estimated.
  drive:{cylinders:2,top:45*kmh,gears:[19,10.4,5.5],reverse:22},
  make:'Renault AG1',small:true,number:'LC 3151',wheelbase:2.62,track:1.32,radius:.4,
  frame:.56,colour:'#dfaa36',panel:'#792b2c',wing:'#232124',lining:'#c79239',
  hide:'#353031',hood:'#332b2a',metal:brass,spokes:12,
  dash:-.703,nose:-1.3,bonnet:.272,header:1.176,side:.534,end:1.608,
  driver:[.247,.973,.052],wheelRadius:.166,rear:[.151,1.004,1.175],roof:2.223,
  width:1.61,length:3.714
})

function design(c){
  c.build=()=>motor(c)
  return c
}

function motor(c){
  const group=new Group(),b=coachbuilder(group)
  const {panel,colour,wing,number,make,wheelbase,width,length,driver,rear,wheelRadius,
    frame,dash,nose,bonnet,header,side,end}=c
  group.name=make
  const {small,fluted,ghost}=c
  paint(panel,colour,wing)
  const rolling=motorGear(group,b,c)
  if(ghost){
    // A detachable wire wheel on the fork behind the tonneau.
    const spare=rolling.wheel.clone()
    spare.position.set(0,1.034,end+.142)
    spare.rotation.y=-Math.PI/2
    group.add(spare)
  }
  powerUnit(b,c)
  coachwork(b,c)
  for(const k of both){
    if(!small){
      const x=k*(bonnet+(ghost?.084:.109)),y=fluted?1.047:.927,z=nose-(ghost?.162:.127),s=ghost?1.54:fluted?1.267:1.205
      lamp(b,k,true,x,y,z,s,ghost?silver:brass)
      b.pipe([[k*.311,frame,nose+.115],[k*.346,frame+.099,z],[x,y-.146*s,z+.018*s]],.016,iron)
      b.pipe([[k*.335,frame,nose+.15],[k*.33,.636,nose-.013],[x,y-.106*s,z]],.0045,patina)
      if(fluted){
        lamp(b,k,false,k*.642,1.284,dash-.187,.748,brass)
        const hinge=[k*.529,1.133,dash-.158]
        b.pipe([hinge,[k*.634,1.127,dash-.168],[k*.642,1.242,dash-.187]],.009,brass)
        b.turn(hinge,[k,0,0],brass,[[-.024,.012],[.064,.012],[.065,.026],[.071,.026],[.071,0]])
      }
    }
    const x=k*(small?.424:side+.039),y=small?1.146:fluted?1.523:1.294,z=dash-(small?.103:.094)
    lamp(b,k,false,x,y,z,small?.58:.818,small?brass:iron)
    const hinge=[k*(small?.355:side-.022),y-.049,dash+.034]
    b.pipe([hinge,[x,y-.135,dash],[x,y-.064,z]],.009,brass)
    b.turn(hinge, [k,0,0],brass,[[-.021,.021],[.021,.021],[.026,.017],[.026,0]],16)
  }
  const front=small?-1.701:nose-.178
  const tail=ghost?end+.304:end+.06
  for(const k of both){
    b.pipe([[k*.235,frame,nose+.129],[k*.21,frame,front+.075],[k*.163,frame-.071,front]],.011,iron)
    b.bar([k*.178,frame+.083,end-.193],[k*.178,frame+.083,tail],.011,iron)
  }
  plate(b,number,-1,frame-.073,front-.008)
  plate(b,number,1,frame+.083,tail+.009)
  // The motor controls use the same timber rim and brass speedometer
  // as the Oxford, with the rim sized to the steering box of each car.
  const [x,h,z]=driver,wheel=[x,h+.461,z-.444]
  const steering=small
    ?handwheel(group,b,wheel,wheelRadius,.902,new Vector3(0,.956,.294).normalize())
    :handwheel(group,b,wheel,wheelRadius,(wheel[2]-dash+.025)/.785)
  const scale=Math.ceil(c.drive.top/(10*mph))*10
  const dial=small?null:speedometer(group,[0,header-.116,dash+.122],scale)
  const passengers=[[-rear[0],rear[1],rear[2]],rear]
  b.finish()
  const controls=motorControls(rolling,steering,dial)
  return {group,...controls,wheelbase,track:c.track,width,length,driver,passengers,wheel,wheelRadius}
}
