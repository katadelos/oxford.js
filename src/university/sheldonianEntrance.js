import {placed} from '../core/placement.js'
import {carving,blade,ornamentBand} from '../architecture/ornament/relief.js'
import {stoneVolute} from '../architecture/ornament/scrollwork.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {samples,revolve,loft} from '../architecture/geometry/surfaces.js'
import {reliefColour} from '../architecture/materials.js'
import {both,pi} from './sheldonianFabric.js'
import {arch,horizontal,casing,stone,honey,pale,grey,lead} from './sheldonianStone.js'
import {arms,figure,shell,trophies,festoon} from './sheldonianSculpture.js'

// The long S in the bracket turns between a narrow foot on the jamb
// and a broad roll immediately under the corona. 9JLRB_l0D-gS68p1VAZgBg,
// Aug 2024. Finer profiles and earlier lantern fittings conjectural.
const iron=reliefColour('#3b3932','iron')
export function lantern(f,x,y,z,scale=1){
  const at=placed(f,x,z,0,y),g=carving(at,{colour:iron,size:scale,range:380})
  g.block(0,-.056,-.02,.108,.467,.062,.008)
  for(const v of [-.248,.131])g.oval(0,v,.043,.018,.017,.011)
  for(const k of both)g.tube([[0,k*.192-.055,.03],[0,k*.2-.055,.206],
    [0,k*.153-.068,.272],[0,-.101,.311]],.019)
  g.tube(samples(27,t=>{
    const a=t*pi*2.3,r=.124*(1-.91*t)
    return [0,-.209+r*Math.cos(a),.383+r*Math.sin(a)]
  }),.017)
  g.tube([[0,-.272,.052],[0,-.25,.193],[0,-.092,.307],[0,.011,.399]],.023)
  const trim=([y,r])=>samples(6,t=>[r*Math.sin(2*pi*t+pi/6),y,.393+r*Math.cos(2*pi*t+pi/6)],true)
  g.skin([[0,.13],[.017,.133],[.036,.105],[.056,.106]].map(trim),true,false,true)
  const body=[[.055,.122],[.514,.194]].map(trim)
  g.tint('#c5af7e').skin(body,true,false)
  for(let i=0;i<6;i++)g.tube([body[0][i],body[1][i]],.012,{steps:5})
  g.skin([[.501,.194],[.515,.217],[.54,.216],[.552,.186],[.641,.049],[.648,.024]].map(trim),true,false,true)
  g.oval(0,.657,.393,.033,.041,.033,9)
}

function bracket(f,k,x){
  const at=placed(f,k*x,0,0,0)
  const g=carving(at,{colour:stone,range:380})
  const trace=[[2.902,.097],[2.94,.154],[3.007,.209],[3.128,.175],[3.205,.196],
    [3.299,.248],[3.411,.341],[3.5,.357],[3.556,.312]]
  // Carve both flanks, including the faces that frame the approach.
  const blocks=trace.map(([y,d])=>[[-.094,y,-.141],[-.094,y,d],[.094,y,d],[.094,y,-.141]])
  g.skin(blocks,true,false,true)
  for(const s of both){
    const side=carving(placed(at,s*.096,0,s*pi/2,0),{colour:honey,range:380})
    stoneVolute(side.child(-s*.243,3.448,0,.119),s)
    stoneVolute(side.child(-s*.149,3.064,0,.068),-s)
    g.tube(trace.map(([y,d])=>[s*.072,y,d]),.014)
  }
  for(let i=0;i<3;i++)blade(g.child(0,3.153+i*.091,.173+i*.051,.183,pi),
    {width:.635,curl:.214,lobes:2,veins:false})
}
export function hood(f,royal){
  const w=royal?2.09:1.97
  const g=carving(f,{colour:stone,range:800})
  g.block(0,3.341,-.171,w+.364,.344,.271,.009)
  casing(f,pale,w/2+.076,.031,3.249,-.072,
    [[0,-.027],[0,.009],[.009,.017],[.017,.017],[.024,.008],[.044,.008],
      [.048,.013],[.073,.013],[.082,.022],[.093,.021],[.112,.004],[.112,-.069]])
  for(const k of both){
    bracket(f,k,w/2+.267)
    const work=g.tint(honey)
    work.tube([[k*.133,3.389,.112],[k*1.148,3.389,.112]],.012)
    for(let i=0;i<10;i++)for(const s of both)blade(work.child(k*(.298+i*.084),
      3.396,.118,.123,k*s*.697+(s<0?pi:0)),{width:.508,curl:.088,lobes:1,veins:false})
  }
  horizontal(f,pale,-1.317,1.317,3.474,0,profile(-.126,0).projection(.261)
    .ovolo(.075,.056).fillet(.018).projection(.096).fillet(.064).points)
  ornamentBand(f,{y:3.526,z:.154,count:33,width:2.637,height:.071,depth:.025,colour:pale})
  const path=[[-1.507,3.597,-.143],[1.507,3.597,-.143]]
  if(royal)path.splice(1,0,[-.517,3.597,-.143],[-.517,3.597,.052],[.517,3.597,.052],[.517,3.597,-.143])
  const trace=profile(0,0).projection(.538).fillet(.042).ovolo(.041,.041)
    .projection(.128).drip(.028,.008).projection(.027).fillet(.072)
    .projection(.017).ogee(.044,.062).fillet(.023).points
  // The returned step in the shelf is shallower than the full depth.
  // Take the face as datum so the mitre stops before the next bay.
  course(f,stone,path.map(([x,y,z])=>[x,y,z+.538]),trace.map(([d,h])=>[d-.538,h]))
  course(f,lead,path.map(([x,y,z])=>[x,y+.237,z+.773]),[[-.353,0],[.071,0],[.071,.015],[-.353,.038]])
  if(!royal)lantern(f,0,4.067,-.116)
}

export function royalPortal(f){
  const g=carving(f,{colour:stone,range:800})
  // Replace the middle of the panel with the actual niche. A narrow
  // vault is behind the carved shell, visible between it and the figure.
  g.block(0,4.117,-.729,2.09,1.992,.201)
  g.block(0,3.497,-.621,2.09,.654,.546)
  shell(f,5.073,.029,.496,3.842,.477)
  arch(f,honey,.495,5.073,.027,[[0,-.077],[0,.034],[.019,.049],[.063,.049],
    [.083,.063],[.104,.058],[.115,.034],[.115,-.11]])
  for(const k of both){
    g.block(k*.782,4.423,-.576,.568,1.378,.53,.008)
    g.block(k*.548,4.449,-.055,.12,1.286,.13,.011)
    g.tint(honey).block(k*.869,4.426,-.049,.48,1.124,.073,.009)
    trophies(g.child(k*.868,4.293,.022,.771),k)
    for(let i=0;i<12;i++)blade(g.child(k*.548,3.849+i*.092,.074,.122,k*.431),
      {width:.732,curl:.147,lobes:2,veins:false})
    lantern(f,k*1.59,3.037,.133,.96)
  }
  // Wide scroll below the pedestal, bedded into the lintel. Its nose
  // turns out through the break in the shelf above the laurel spray.
  const block=[[3.167,-.107],[3.213,-.056],[3.252,.003],[3.38,.016],[3.474,.117],
    [3.566,.278],[3.614,.355],[3.683,.422],[3.851,.452]]
  loft(f,stone,block.map(([y,d])=>[[-.351,y,-.24],[-.351,y,d],[.351,y,d],[.351,y,-.24]]),
    {smooth:false,caps:true})
  for(const k of both)g.tube(block.map(([y,d])=>[k*.332,y,d]),.011)
  revolve(f,pale,[[3.851,.366],[3.911,.369],[3.928,.316],[3.981,.322]],
    {z:.114,steps:24,caps:true})
  figure(f,'charles',3.981,.079,1.516)
  arms(f,7.622,.467,1.013,true)
  for(const k of both){
    const leaves=carving(f,{colour:grey,z:.179,range:380})
    festoon(leaves,k*1.134,6.842,1.616,.328,14,.149)
    const x=k*1.846
    leaves.tube([[x,6.834,.075],[x,5.389,.094]],.047)
    for(let j=0;j<11;j++){
      const y=6.766-j*.12
      for(const s of both)blade(leaves.child(x,y,.133,.228,pi+s*.462),
        {width:.483,curl:.205,lobes:2,veins:false})
      leaves.oval(x,y,.129,.078,.066,.065,6)
    }
  }
}
