import {building} from '../architecture/building.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../architecture/materials.js'
import {cantedPlan} from '../architecture/masonry/facetedBay.js'
import {face,groundLevel,sides} from '../architecture/range.js'
import {bayDeck,bayEaves} from '../architecture/roofs/bayEaves.js'
import {pipeShoe,pipeSocket} from '../architecture/roofs/eavesIron.js'
import {retain} from '../core/placement.js'
import {ashlar,greyBrick,timber} from '../districts/east/cowleyPlace.js'
import {gardenDoor} from './stHildasGardenDoor.js'
import {gardenSteps} from './stHildasGardenSteps.js'
import {pentice} from './stHildasPentice.js'

const wall=material('brick',greyBrick),stone=material('ashlar',ashlar)
const plaster=material('render','#e0d4bf'),paint=material('paint',timber)
const wood=material('paint','#665848'),lead=material('lead','#757674')
const iron=material('iron','#3c3834'),black=reliefColour(iron)
const landing=1.42,top=13.04
const bay={id:'drawing-room',width:4.4,frontWidth:1.62,projection:1.19}

// OXHILD16 figs 11–12. The stair and the cant precede Day. The
// breakfront steps out 301 mm from the old wall. Take its parapet back
// to the leaded channel behind the two lower parapets of Cowley House.
export function riverBay(site,wallLine,{x,width,step}){
  const f=face(site,x,wallLine+step),plan=cantedPlan(bay),half=width/2
  const model=building(f,{id:'st-hildas/garden',width,depth:step,eaves:top,wall,
    outline:[[-half,0],...plan,[half,0],[half,-step],[-half,-step]].map(p=>f.survey(...p)),
    period:'1900',source:'OXHILD16 figs 11–12 (1876, 1900). Taunt POX0150671 (1900), POX0150673 (1911). A Concise History p.9 figs 6–7 (1923, 2015).',
    inferred:'Cant retained from the earlier plan. Rail and hoods read back from 1911 and 1923. Paint, lower door panels, slate cuts, drainage and iron sections inferred.'})
  const front=model.elevation('river',f,{base:-1,skin:true})
  f.box(0,(top-1)/2,-.16-step/2,width,top+1,step,wall)
  front.cut(0,6.62,bay.width-.01,11.16)
  parapet(front)
  // In fig 6 the pale aprons are quite separate. One rises out of the
  // broad hood over the door. The other carries the balcony brackets.
  const roof={colour:bayDeck,lining:wood,y:12.04,out:.32,
    ridge:[[-bay.frontWidth/2,12.8,0],[bay.frontWidth/2,12.8,0]]}
  front.bay({...bay,base:4.42,openBase:true,top:11.96,lights:1,rows:4,trim:paint,
    aperture:1.322,returnAperture:1.393,surround:wood,
    tiers:[{y:7.42,height:3.08,apron:{wall:plaster}},
      {y:10.98,height:1.676,rows:2,apron:{wall:plaster}}],roof,
    compose(section){
      const {leaves,front:entry}=section.storey(model,{id:'landing',base:-1,top:4.42,wall:plaster,
        faces:[{id:'north'},{},{id:'south'}]})
      gardenDoor(entry,landing+.029)
      for(const cheek of [leaves[0],leaves[2]]){
        cheek.opening({id:'side-light',kind:'sash',x:0,y:3.113,width:1.393,height:2.254,
          lights:1,rows:2,trim:paint,sill:false})
        course(cheek,stone,[[-.769,1.986,0],[.769,1.986,0]],sill)
      }
      // An offset sweep ends normal to the cheek, leaving the rail
      // short of its fixing plate. Take every section right back to
      // z=0, including the overhanging ends of the soffit boards.
      const band=(y,finish,profile)=>{
        const rails=profile.map(([d,h])=>section.rail(y+h,d))
        loft(f,finish,plan.map((_,i)=>rails.map(row=>row[i])),{smooth:false})
      }
      joinery(section,band)
      pentice(f,section,band)
      balcony(front,section,band)
      bayEaves(f,section,roof)
      outlet(f,section,roof)
    }})
  f.footprintPolygon(plan)
  f.obstacle(0,bay.projection/2,3.1,bay.projection)
  gardenSteps(front,bay.projection,landing,1.52,8,2.46)
}

const sill=[[-.14,-.106],[.062,-.106],[.064,-.099],[.072,-.099],[.075,-.106],
  [.1,-.106],[.106,-.1],[.106,-.031],[.101,-.025],[0,-.003],[-.14,0]]

// Follow the sash box round the arris. Planted covers protect the end
// grain of both linings. The exterior faces die into the horizontal beds.
function joinery(bay,band){
  const section=[[-.011,-.006],[.011,-.006],[.015,0],[.023,0],[.028,.005],
    [.028,.01],[.023,.015],[.017,.015],[.017,.019],[0,.019],[-.011,.015]]
  for(const [i,{plane:p,width:w}] of bay.facets.entries()){
    const edge=i===1?.661:.6965
    const g=retain(p,'cant-posts')
    for(const [sill,head] of [[i===1?landing:1.986,4.29],[5.88,8.96],[10.142,11.818]]){
      const a=i===1&&sill===landing?.645:edge
      for(const k of sides){
        const x=k*(a+w/2)/2
        g.box(x,(sill+head)/2,.008,w/2-a-.009,head-sill,.027,wood)
        const u=k*(a+.032)
        sweep(p,wood,[[u,sill,.021],[u,head,.021]],section.map(([d,v])=>[k*d,v]),
          {up:[0,0,1],closed:true,caps:true})
      }
    }
  }
  for(const h of [5.88,10.142]){
    band(h-.052,wood,[[-.009,-.054],[.032,-.054],[.042,-.044],[.068,-.044],
      [.07,-.037],[.078,-.037],[.08,-.044],[.102,-.044],[.105,-.04],[.105,.021],
      [.099,.026],[.011,.048],[-.009,.048]])
  }
}

// Thin rolled handrail and two horizontal flats. Taunt POX0150673 and
// fig 6 show open stretches of iron with close pairs of brackets at the
// angles. The deck is at the foot of the upper sash, above the middle hood.
function balcony(f,bay,band){
  const deck=9.951,out=.331
  f.part('balcony',{kind:'balcony',x:0,y:deck+.26,z:1.35,width:5.38,height:.63,depth:out})
  bay.weather({y:9.172,rise:.207,out:.248,thickness:.081,colour:'#757675',lining:'#493f37'})
  band(9.172,lead,[[.218,-.033],[.259,-.033],[.259,-.026],[.253,-.026],
    [.253,.005],[.241,.013],[.146,.089],[.146,.079],[.24,0],[.218,0]])
  band(9.091,wood,[[0,-.048],[.181,-.048],[.186,-.042],[.19,-.042],
    [.19,-.032],[.218,-.032],[.225,-.016],[.248,-.016],[.248,.012],[0,.012]])
  band(deck,iron,[[-.016,-.086],[.297,-.086],[.309,-.077],[.324,-.077],
    [.33,-.066],[.364,-.066],[.364,-.013],[-.016,0]])
  band(deck,lead,[[0,-.003],[.369,-.016],[.369,-.041],[.377,-.041],[.377,-.009],
    [.362,-.003],[.012,.009],[.012,.073],[0,.073]])
  const rail=bay.rail(deck,out),p=retain(f,'balcony-iron')
  for(const h of [.155,.382])band(deck+h,iron,[[out-.012,-.01],[out+.012,-.01],[out+.012,.01],[out-.012,.01]])
  band(deck+.602,iron,[[out-.026,-.012],[out+.026,-.012],[out+.026,.002],
    [out+.021,.009],[out+.009,.014],[out-.009,.014],[out-.021,.009],[out-.026,.002]])
  for(const [i,[x,,z]] of rail.entries()){
    const middle=i===1||i===2
    const v=middle?z:.016
    revolve(p,black,[[deck-.01,.033],[deck+.02,.033],[deck+.031,.023],[deck+.047,.023],
      [deck+.054,.016],[deck+.542,.014],[deck+.562,.022],[deck+.592,.022]],
      {x,z:v,steps:12,creases:[1,3,4,5,6]})
    if(!middle){
      p.box(x,deck+.31,.012,.086,.664,.027,iron)
      for(const dy of [.063,.539])for(const k of sides)
        p.cyl(x+k*.029,deck+dy,.029,.007,.008,.009,iron,6,0,Math.PI/2)
      continue
    }
    // Paired knee irons let into the two planes flanking the corner post.
    for(const j of [i-1,i]){
      const {plane,width}=bay.facets[j],g=retain(plane,'balcony-brackets')
      const a=(i===j?-1:1)*(width/2-.058)
      g.box(a,deck-.291,.021,.049,.446,.046,iron)
      g.box(a,deck-.106,.176,.045,.047,.35,iron)
      g.beam(a,deck-.422,.042,a,deck-.13,.305,.033,iron)
      for(const h of [-.477,-.195])g.cyl(a,deck+h,.05,.013,.013,.018,iron,6,0,Math.PI/2)
    }
  }
}

function parapet(f){
  const half=f.w/2
  f.box(0,12.66,-.5345,f.w,.76,.147,wall)
  const path=[[-half,top,-.608],[-half,top,0],[half,top,0],[half,top,-.608]]
  course(f,stone,path,[[-.14,-.055],[.014,-.055],[.017,-.047],[.023,-.047],
    [.023,-.03],[.046,-.012],[.056,-.012],[.056,0],[-.14,0]])
  course(f,stone,[[-half-.064,top,0],[half+.064,top,0]],
    [[-.654,0],[.045,0],[.048,.008],[.056,.008],[.06,0],[.086,0],[.086,.081],
      [.076,.091],[-.041,.118],[-.654,.079]])
  // Narrow folded cappings in the bed joints. Leave both flanks plain
  // between the string courses of the wings and the projecting hoods.
  for(let i=-3;i<=3;i++)course(f,lead,[[i*1.13-.008,top,0],[i*1.13+.008,top,0]],
    [[-.654,.074],[.083,.074],[.083,.095],[-.041,.122],[-.654,.083]])
}

// Return the upper eaves trough to the south side of the breakfront.
// The toe clears the lower hood and ends over a trapped gully in the lawn.
function outlet(f,bay,roof){
  const x=bay.rail(0,roof.out+.049).at(-1)[0],ground=groundLevel(f,x,.296)
  const p=retain(f,'garden-rainwater'),toe=ground+.201,z=.123,r=.041
  const barrel=Array.from({length:18},(_,i)=>[r*Math.cos(i*Math.PI/9),r*Math.sin(i*Math.PI/9)])
  // Sweep the two offsets between sockets. The lower one passes
  // outside the hip of the tiled hood. The open shoe has its own bore.
  sweep(f,black,[[x-.119,roof.y-.079,z],[x-.119,roof.y-.21,z],[x,roof.y-.372,z],
    [x,5.308,z],[x+.205,5.036,z],[x+.205,4.116,z],[x,3.845,z],[x,toe,z]],
    barrel,{up:[0,0,1],closed:true,smooth:true})
  p.cyl(x-.119,roof.y-.119,z,.068,.044,.078,iron,18)
  for(const h of [11.56,9.834,8.12,6.418,5.369,3.782,1.921,toe])pipeSocket(p,x,h,z,r,iron)
  pipeShoe(p,x,toe,z,r,iron)
  p.box(x,ground-.074,.284,.31,.187,.324,stone)
  p.box(x,ground+.022,.284,.214,.006,.218,iron)
  for(let j=-4;j<=4;j++)p.box(x+.022*j,ground+.027,.284,.009,.009,.218,lead)
}
