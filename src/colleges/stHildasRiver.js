import {Color} from 'three'
import {sweep} from '../architecture/geometry/surfaces.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,groundLevel,sides,slate} from '../architecture/range.js'
import {cantedPlan} from '../architecture/masonry/facetedBay.js'

const wall=material('brick','#99785d'),stone=material('ashlar','#cab898')
const paint='#ded9c9',frame='#50443b'

// The outer strings stop against the taller centre. Fig 6 shows three
// separate weatherings, with a little iron balcony under the highest sash.
export function riverBay(site){
  const f=face(site,-.26,-.09),width=7.8
  const bay={id:'drawing-room',width:4.4,frontWidth:1.62,projection:1.19}
  const plan=cantedPlan(bay)
  const model=building(f,{id:'st-hildas/garden',width,depth:.301,eaves:13.04,wall,
    outline:[[-3.9,0],...plan,[3.9,0],[3.9,-.301],[-3.9,-.301]].map(p=>f.survey(...p)),
    period:'1900',source:'Oxford Archaeology OXHILD16 figs 11–12, St Hilda’s A Concise History fig 6 (1923)',
    inferred:'1876 stair and projection retained. Sash divisions, balcony date and flashing pitches estimated.'})
  const front=model.elevation('river',f,{base:-1,skin:true})
  f.box(0,6.02,-.3105,width,14.04,.301,wall)
  f.box(0,13.105,-.14,7.98,.13,.48,stone)
  front.cut(0,6.62,bay.width-.01,11.16)
  // The first hood reaches farther over the landing than the upper two.
  const hood={colour:slate,lining:'#423f3b',thickness:.08}
  front.bay({...bay,base:4.91,openBase:true,top:11.96,lights:1,rows:4,trim:paint,surround:'#d7c9af',
    tiers:[{y:7.35,height:3.16},{y:10.87,height:1.86,rows:2}],
    weatherings:[{...hood,y:4.36,rise:.55,out:.42},{...hood,y:9.01,rise:.22,out:.14}],
    roof:{colour:slate,lining:hood.lining,y:12.04,out:.32,
      ridge:[[-bay.frontWidth/2,12.8,0],[bay.frontWidth/2,12.8,0]]},
    compose(section){
      const {leaves,front}=section.storey(model,{id:'landing',base:-1,top:4.28,wall:stone,
        faces:[{id:'north'},{},{id:'south'}]})
      front.door({id:'garden-door',width:1.29,sill:1.42,height:2.85,kind:'glazed',paired:true,paint:frame,trim:frame})
      for(const cheek of [leaves[0],leaves[2]])
        cheek.opening({id:'side-light',kind:'sash',x:0,y:3.1,width:1.37,height:2.24,lights:1,rows:2,trim:paint})
      balcony(f,section)
    }})
  f.footprintPolygon(plan)
  f.obstacle(0,bay.projection/2,3.1,bay.projection)
  gardenSteps(f,bay.projection,1.42,1.52,8,2.46)
}

function balcony(f,section){
  // Mitre the ironwork round the splays, including the long front
  // stretches that would disappear as thin individual beams on touch.
  const iron=new Color('#393431'),bar=[[-.018,-.018],[.018,-.018],[.018,.018],[-.018,.018]]
  const rail=section.rail(0,.15)
  for(const y of [9.25,9.49,9.72])sweep(f,iron,section.rail(y,.15),bar,{closed:true})
  for(let i=0;i<3;i++){
    const [x,,z]=rail[i],[u,,v]=rail[i+1]
    for(let j=0;j<4;j++){
      const a=x+(u-x)*j/4,b=z+(v-z)*j/4
      sweep(f,iron,[[a,9.02,b],[a,9.72,b]],bar,{closed:true,up:[0,0,1]})
    }
    if(i)for(const k of sides)sweep(f,iron,[[x+k*.084,9.06,z],[x+k*.084,8.83,section.plan[i][1]]],bar,{closed:true})
  }
}

export function gardenSteps(f,start,top,width,count,run){
  const foot=start+run+.46,low=groundLevel(f,0,foot),rise=(top-low)/count
  f.box(0,top/2-.5,start+.23,width,top+1,.46,stone)
  for(let i=0;i<count;i++){
    const h=top-i*rise
    f.box(0,h/2-.5,start+.46+(i+.5)*run/count,width,h+1,run/count,stone)
  }
  for(const k of sides){
    const x=k*(width/2+.145)
    f.beam(x,top+.68,start+.46,x,low+.68,foot,.345,stone)
    f.box(x,(top+.68)/2-.5,start+.23,.32,top+1.68,.46,stone)
    for(let i=0;i<count;i++){
      const h=top+.62-(i+.5)*rise
      f.box(x,h/2-.5,start+.46+(i+.5)*run/count,.286,h+1,run/count,wall)
    }
    f.box(x,(low+.69)/2-.5,foot,.36,low+1.69,.36,stone)
    f.box(x,low+.72,foot,.45,.11,.45,stone)
  }
  f.obstacle(0,(start+foot)/2,width+.61,foot-start)
}
