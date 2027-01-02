// The counter top is y = 0, with the server on the -z side.
// Compare the George, Southwark four-motion engine (Victorian
// Breweriana, In the Pub). Number of motions and finish inferred.
import {placed} from '../core/placement.js'
import {material,reliefColour} from './materials.js'
import {revolve,samples,sweep} from './geometry/surfaces.js'
import {cubicPath} from './geometry/curves.js'
import {pi} from './range.js'

const range=95
const brass=material('brass','#b88c4d'),mahogany=material('wood','#6c3421')
const bright=reliefColour('#caa058','polishedBrass'),pewter=reliefColour('#a7a598','iron')
const oxide=reliefColour('#706e63','iron')
const lacquer=reliefColour('#773d28','polishedWood')
const show=c=>({ornament:c.tint,...c})
const section=samples(20,t=>[.012*Math.sin(t*2*pi),.012*Math.cos(t*2*pi)],true)

// Stationary cheeks and through-pin at the foot of a working motion.
// The tongue between them travels with the handle in activity/beerEngine.
export function motionBearing(f,x,y,z){
  const shaft=show(material('iron','#544838'))
  f.cyl(x,y,z,.007,.007,.089,shaft,14,pi/2)
  for(const k of [-1,1]){
    const u=x+k*.03
    f.box(u,y-.012,z,.014,.026,.036,show(brass))
    f.cyl(u,y,z,.018,.018,.014,show(brass),18,pi/2)
    f.cyl(u+.01*k,y,z,.012,.012,.006,shaft,14,pi/2)
    f.cyl(u+.015*k,y,z,.009,.009,.006,show(brass),6,pi/2)
  }
}

export function beerEngine(f,x,y,z,count,working,trough=.19){
  const p=placed(f,x,z,0,y),pitch=.249,w=pitch*count+.112
  p.box(0,.131,.035,w,.262,.212,mahogany)
  p.box(0,.126,.143,w-.085,.183,.015,show(material('wood','#824830')))
  for(const h of [.027,.229])p.box(0,h,.157,w-.053,.019,.018,show(brass))
  p.box(0,.258,.035,w+.049,.037,.261,mahogany)
  p.box(0,.284,.035,w+.026,.016,.239,show(brass))
  // Size the grille from the back of the case. A narrow serving way
  // still needs a lip beyond the spout, 96 mm out from that face.
  const centre=-.071-trough/2
  p.box(0,.012,centre,w,.024,trough,show(material('iron','#8b867c')))
  // A polished nosing returns round the two ends of the case. On the
  // other side a deep dished lip catches drips off the trough grille.
  const a=w/2+.016
  sweep(p,lacquer,[[-a,.26,-.092],[-a,.26,.156],[a,.26,.156],[a,.26,-.092]],
    [[-.007,-.016],[.004,-.013],[.01,-.006],[.01,0],[.005,.007],[0,.01],[-.007,.012]],
    {closed:true,range,caps:true})
  p.box(0,.024,-.07-trough,w,.021,.007,show(brass))
  for(const side of [-1,1])p.box(side*(w/2-.004),.024,centre,.008,.021,trough,show(brass))
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*pitch
    for(let j=-2;j<=2;j++)p.box(x+j*.046,.026,centre,.027,.006,trough-.036,show(material('iron','#433f35')))
    for(const k of [-1,1])p.box(x,.031,centre+k*trough/6,pitch,.004,.006,show(material('iron','#a59780')))
    // Brass socket plate with a slotted fixing at each corner.
    for(const u of [-.078,.078])for(const z of [-.044,.115]){
      p.cyl(x+u,.295,z,.009,.01,.006,show(brass),10)
      p.box(x+u,.298,z,.013,.0015,.002,show(material('iron','#4d3824')),u*5+z*8)
    }
    for(const y of [.056,.197])p.box(x,y,.154,.214,.006,.011,show(brass))
    for(const side of [-1,1])p.box(x+side*.104,.126,.154,.006,.143,.011,show(brass))
    const turn=(c,trace)=>revolve(p,c,trace,{x,z:.041,tolerance:.00024,range,caps:true})
    if(i===working){
      turn(bright,[[.291,.061],[.306,.059],[.317,.044]])
      motionBearing(p,x,.336,.041)
    }else{
      turn(bright,[[.291,.061],[.306,.059],[.319,.044],[.326,.046],[.337,.022],[.392,.017]])
      turn(reliefColour(i%2?'#f2e2c5':'#39221a','glaze'),
        [[.368,.024],[.388,.028],[.415,.02],[.48,.024],[.562,.039],[.594,.037],[.623,.023]])
      turn(bright,[[.397,.027],[.401,.027],[.405,.024]])
      turn(bright,[[.599,.036],[.602,.036],[.606,.033]])
      turn(bright,[[.621,.025],[.632,.029],[.649,.019],[.662,.031],[.682,.025],[.688,.011]])
    }
    p.cyl(x,.217,-.079,.034,.034,.026,show(brass),12,0,pi/2)
    const elbow=cubicPath([x,.217,-.14],[[[x,.217,-.155],[x,.205,-.167],[x,.19,-.167]]],.00016)
    sweep(p,bright,[[x,.217,-.081],...elbow,[x,.179,-.167]],
      section,{closed:true,smooth:true,range,up:[1,0,0]})
    revolve(p,bright,[[.169,.014],[.176,.017],[.181,.017],[.185,.012]],{x,z:-.167,steps:14,range})
    revolve(p,oxide,[[.17,.009],[.174,.01]],{x,z:-.167,steps:14,range,caps:true})
  }
}

// British footed goblet, Gerardin & Watson, Met 07.43.23. Three
// beads below the flare. Scale from the 110 x 85 mm overall sizes.
export function goblet(f,x,y,z){
  const p=placed(f,x,z,0,y)
  revolve(p,pewter,[[0,.035],[.004,.036],[.007,.031],[.012,.014],[.018,.007],[.022,.012],
    [.031,.026],[.044,.033],[.049,.034],[.05,.0355],[.051,.034],[.052,.0355],[.053,.034],
    [.054,.0355],[.056,.034],[.087,.038],[.108,.0425],[.11,.042],[.109,.04],
    [.083,.036],[.052,.032],[.042,.03],[.029,.018]],{tolerance:.00019,range,caps:true,creases:[6,8,15,18]})
}

export {tankard} from './drinkware.js'
