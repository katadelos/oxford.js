// 17 Victor Street, 1911 census (George F Fryer). Crawley's view
// from the junction, CRAWLEY:2203, looks down Canal on the right.
// Take the low outshot, blind gable below the stair light, brick skirt
// and openings from that later view. Omit the later brewery lettering.
import {building} from '../../architecture/building.js'
import {face,pi,pitch,sides,stack} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {gasStandard} from '../../architecture/lampStandards.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {depth,rise,party} from '../../survey/bookbinders.js'
import {onVictor,onCanal} from './bookbindersFront.js'
import {bookbindersRoom} from './bookbindersRoom.js'

const wash=material('render','#d6c6ac'),plaster=material('render','#eddbb5')
const slate=material('slate','#54565c'),char=material('wood','#423832')
const base=-.68,eaves=5.62,height=2.77,thick=.30

// The ridge continues into the line of Canal Street houses. Stop
// the rake over the narrow window and flatten the roof to the east.
function roof(f,canal){
  const half=f.w/2,span=6.98,wing=f.w-span,centre=half-span/2
  const ridge=-party[1][1]
  const p=face(f,centre,-ridge/2,pi/2)
  pitch(p,0,eaves,0,ridge,span,2.23,slate,wash,sides,[-1])
  stack(p,.19,7.73,-.05,4,material('brick','#975d45'))
  const low=face(f,-half+wing/2,-depth/2,pi/2)
  low.box(0,eaves+.026,0,depth+.105,.141,wing+.08,slate)
  for(const k of sides){
    low.box(k*(depth/2+.021),eaves-.043,0,.074,.146,wing+.076,char)
    low.box(k*(depth/2+.056),eaves+.052,0,.041,.071,wing+.08,material('lead','#766e64'))
  }
  stack(low,-.54,eaves-.073,-wing/2+.384,1,material('brick','#844d3b'))
  const a=depth/2
  const length=-party[0][1]
  canal.box((length-depth)/2,eaves-.063,.046,length+.081,.145,.111,char)
  gutter(canal,{path:[[-a-.047,eaves-.07,.056],[length-a,eaves-.099,.056]]})
  const x=a-.195
  downpipe(canal,{path:[[x,eaves-.143,.148],[x,eaves-.344,.148],[x,eaves-.486,.089],
    [x,.256,.089],[x,.158,.152]],head:false,radius:.041})
  for(let j=0;j<13;j++){
    const u=(j-6)*.63
    canal.box(u,eaves-.139-.003*j,.116,.029,.023,.16,char)
    canal.beam(u,eaves-.142-.003*j,.184,u,eaves-.081-.003*j,.232,.018,char)
  }
}

function boards(f,width){
  const wood=['#926945','#9b734e','#946c4b','#865f42','#99734e'].map(t=>material('floorboard',t))
  const length=depth-2*thick
  f.box(0,-.192,-depth/2,width,.341,length,char)
  // Stagger the board ends on the joists.
  const n=Math.ceil(width/.15)
  for(let i=0;i<n;i++){
    const x=-width/2+(i+.5)*width/n
    const end=[3,5,2,4][i%4]*length/8
    for(const [a,b] of [[0,end],[end,length]]){
      const paint=wood[(i*3+Math.floor(b))%wood.length]
      f.box(x,-.012,-thick-(a+b)/2,width/n-.002,.024,b-a-.003,paint)
    }
  }
}

export function bookbinders(f){
  const w=f.w,h=w/2
  const [[x,z],[u,v]]=party
  const plan=[[-h,0],[h,0],[h,-depth],...party,[u,-depth],[-h,-depth]]
  const house=building(f,{id:'jericho/victor/bookbinders',period:1911,width:w,depth,base,eaves,wall:wash,
    outline:plan.map(([a,b])=>f.survey(a,b)),
    source:'OS Jericho 25-inch. PubWiki Oxford 1911 census, St Thomas district 13, 17 Victor Street. Crawley POX0105523, March 1968, both elevations. CAMRA 157133, two rooms sharing a bar.',
    inferred:'Survival of the openings from 1911, dimensions, colours, signwriting, lighting and the division and furnishing of the rooms.'})
  f.footprintPolygon(plan)
  // The first house down Canal turns by half a degree. Close the
  // 156–230 mm joint without losing its setback behind the pipe.
  masonryAssembly(f).add('party',f,prism(plan.slice(2,6),base,eaves),wash).finish()
  const yaw=Math.atan2(v-z,x-u)
  f.obstacle((x+u)/2,(z+v)/2+.12,x-u,.24,yaw)
  const victor=house.elevation('victor',f,{skin:true})
  const canal=house.elevation('canal',face(f,h,-depth/2,pi/2),{width:depth-.32,skin:true})
  onVictor(victor)
  onCanal(canal)
  for(const wall of [victor,canal]){
    lineWall(wall,{base,top:rise+height,depth:thick-.16,
      width:wall===victor?w-.32:depth-2*thick,material:plaster})
    wallPiers(wall,thick)
  }
  const box=(x,z,width,d)=>{
    f.box(x,(eaves+base)/2,z,width,eaves-base,d,wash)
    f.obstacle(x,z,width,d)
  }
  box(0,-depth+thick/2,w,thick)
  box(-h+thick/2,-depth/2,thick,depth-.32)
  // The cut leaves run into each other above the ceiling. Keep the
  // chambers behind their own sashes and close the ceiling right up
  // to the façade, including the deep recess over the public door.
  f.box(0,(eaves+rise+height)/2,-depth/2,w-.32,eaves-rise-height,depth-.32,plaster)
  roof(f,canal)
  const room=placed(f,0,0,0,rise)
  boards(room,w-2*thick)
  house.part('servery',{x:0,y:rise+.5085,z:-5.96,width:4.36,height:1.017,depth:.586})
  bookbindersRoom(room,height)
  // The flagged walk broadens on Victor. Put the standard back from
  // the corner, leaving the narrow Canal flags clear at the door.
  pavedApron(f,-h,0,w+.5,1.46,12,2,.097,.09)
  gasStandard(face(f,h-.58,1.26,pi/4),{post:'#343933',y:3.741,h:.54,r:.32,base:.202,rest:false})
  f.obstacle(h-.58,1.26,.324,.324)
}
