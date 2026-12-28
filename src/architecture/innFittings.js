// The counter top is y = 0, with the server on the -z side.
// Compare the George, Southwark four-motion engine (Victorian
// Breweriana, In the Pub). Number of motions and finish inferred.
import {placed} from '../core/placement.js'
import {material,reliefColour} from './materials.js'
import {revolve,samples,sweep} from './geometry/surfaces.js'
import {pi} from './range.js'

const range=95
const brass=material('brass','#b88c4d'),mahogany=material('wood','#6c3421')
const bright=reliefColour(brass),pewter=reliefColour('#a7a598','iron')
const show=c=>({ornament:c.tint,...c})
const section=samples(10,t=>[.012*Math.sin(t*2*pi),.012*Math.cos(t*2*pi)],true)

export function beerEngine(f,x,y,z,count){
  const p=placed(f,x,z,0,y),pitch=.249,w=pitch*count+.112
  p.box(0,.131,.035,w,.262,.212,mahogany)
  p.box(0,.126,.143,w-.085,.183,.015,show(material('wood','#824830')))
  for(const h of [.027,.229])p.box(0,h,.157,w-.053,.019,.018,show(brass))
  p.box(0,.258,.035,w+.049,.037,.261,mahogany)
  p.box(0,.284,.035,w+.026,.016,.239,show(brass))
  p.box(0,.012,-.166,w,.024,.19,show(material('iron','#8b867c')))
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*pitch
    for(let j=-2;j<=2;j++)p.box(x+j*.046,.026,-.166,.027,.006,.154,show(material('iron','#433f35')))
    const turn=(c,trace)=>revolve(p,c,trace,{x,z:.041,steps:16,range,caps:true})
    turn(bright,[[.291,.061],[.306,.059],[.319,.044],[.326,.046],[.337,.022],[.392,.017]])
    turn(reliefColour(i%2?'#e2cfaa':'#36211a','wood'),
      [[.368,.024],[.388,.028],[.415,.02],[.48,.024],[.562,.039],[.594,.037],[.623,.023]])
    turn(bright,[[.621,.025],[.632,.029],[.649,.019],[.662,.031],[.682,.025],[.688,.011]])
    p.cyl(x,.217,-.079,.034,.034,.026,show(brass),12,0,pi/2)
    sweep(p,bright,[[x,.217,-.081],[x,.217,-.14],[x,.213,-.157],[x,.201,-.167],[x,.179,-.167]],
      section,{closed:true,range,up:[1,0,0]})
  }
}

// British footed goblet, Gerardin & Watson, Met 07.43.23. Three
// beads below the flare. Scale from the 110 x 85 mm overall sizes.
export function goblet(f,x,y,z){
  const p=placed(f,x,z,0,y)
  revolve(p,pewter,[[0,.035],[.004,.036],[.007,.031],[.012,.014],[.018,.007],[.022,.012],
    [.031,.026],[.044,.033],[.049,.034],[.05,.0355],[.051,.034],[.052,.0355],[.053,.034],
    [.054,.0355],[.056,.034],[.087,.038],[.108,.0425],[.11,.042],[.109,.04],
    [.083,.036],[.052,.032],[.042,.03],[.029,.018]],{steps:20,range,caps:true,creases:[6,8,15,18]})
}

// Turn the inner wall back under the rim. Leave the bottom visible
// in empty measures on the dresser. The handle is thicker at the bow.
export function tankard(f,x,y,z,full=true,yaw=0){
  const p=placed(f,x,z,yaw,y)
  revolve(p,pewter,[[0,.052],[.006,.054],[.011,.054],[.014,.05],[.018,.05],[.021,.048],
    [.036,.048],[.038,.049],[.04,.048],[.112,.042],[.114,.043],[.116,.042],[.125,.042],
    [.129,.045],[.133,.044],[.133,.04],[.126,.039],[.021,.045],[.012,.042]],
    {steps:20,range,creases:[3,5,12,15],caps:true})
  sweep(p,pewter,[[.04,.11,0],[.053,.117,0],[.068,.117,0],[.078,.107,0],
    [.081,.086,0],[.077,.064,0],[.065,.046,0],[.046,.037,0]],
    [[-.005,-.007],[.005,-.007],[.006,.005],[0,.009],[-.006,.005]],{closed:true,range,up:[0,0,1]})
  if(full)revolve(p,reliefColour('#643718'),[[.094,.042],[.102,.042],[.104,.039]],{steps:20,range,caps:true})
}
