import {eavesGutter} from './roofs/eavesIron.js'
import {workroom,workroomLight} from './workroom.js'
import {stockSection} from './geometry/stock.js'
import {gaugedHead} from './masonry/gaugedHead.js'
import {retain} from '../core/placement.js'
import {material} from './materials.js'
import {run,sides,slate,gradedSill,groundLevel} from './range.js'
import {streetRange} from './stoneRange.js'

const iron=material('iron','#383d3a'),dress=material('ashlar','#c9bca2')
const timber='#554032',stoneFoot=.097

// Taunt, POX0116802 (Lion Brewery, 1897) and POX0117058 (Early's,
// 1898). A shallow arch above the iron frame, a much plainer square
// head on the return. Infer the number of headers and breadth of bed.
// Both edges follow the iron light's half ellipse at its .23 m spring.
const header=gaugedHead('works-arch',19,t=>{
  const a=t*Math.PI/2,x=Math.sin(a),y=Math.cos(a)
  return [[.412*x,.59*y-.5],[.5*x,y-.5]]
})
const lintel=stockSection('works-lintel',[
  [-.5,-.5],[.26,-.5],[.29,-.44],[.33,-.5],[.46,-.5],[.5,-.45],[.5,.31],[.14,.5],[-.5,.5]
])
const plinth=stockSection('works-plinth',[
  [-.5,-.5],[.5,-.5],[.5,.43],[.1,.5],[-.5,.5]
])
// The thick lower stage of a working stone mill takes the joist ends.
// Return it through the cut leaf, including both cheeks of an open bay.
// The smaller sheds only need the weathered foot. Dimensions inferred.
function stoneBase({front,rear,ends},spec,base,shoulder,out){
  const foot=base+.21
  function stage(f,wall,mitres){
    if(out){
      f.course({y:(shoulder+foot)/2,height:shoulder-foot,depth:2*out,material:wall})
      f.moulding({y:shoulder,mitres,colour:'#b4a585',profile:[
        [-.01,0],[.046,0],[.05,.012],[.055,0],[.081,0],[.081,.055],[.018,.092],[-.01,.092]
      ]})
    }
    f.moulding({y:foot,mitres,colour:'#968871',profile:[
      [-.01,-1.18],[stoneFoot,-1.18],[stoneFoot,-.148],[.092,-.143],[.092,-.08],[out,0],[-.01,0]
    ]})
  }
  const turns=sides.map(k=>Number(!!ends[k]))
  stage(front,spec.wall,turns)
  stage(rear,spec.wall,turns.slice().reverse())
  for(const k of sides)if(ends[k]){
    stage(ends[k],spec.gableWall??spec.wall,[1,1])
    // A long binder turns into the gable between the two mitred beds.
    if(out)for(const f of [front,rear]){
      const side=f===front?k:-k
      f.box(side*(f.w/2-.126),(foot+shoulder)/2,-.119,.354,shoulder-foot,.338,spec.wall)
    }
  }
}

// A half-brick projection at the truss and beam bearings. Leave the
// intermediate panels flat on low sheds unless they carry a door head.
function brickPiers(f,n,entries,eaves,storeys,wall,ends){
  const pitch=f.w/n
  for(let i=0;i<=n;i++){
    const corner=!i||i===n
    if(corner&&!ends.includes(i?1:-1))continue
    if(!corner&&storeys===1&&!entries.includes(i-1)&&!entries.includes(i))continue
    // Return the corner pier through the gable, leaving room for the
    // case of a wide loading door even in the shortest end bay.
    const axis=pitch*(i-n/2)
    let width=corner?.456:.342
    if(corner)for(const o of f.courseStops(0,eaves)){
      const gap=Math.abs(axis-o.x)-o.width/2
      width=Math.min(width,gap-.02)
    }
    if(width<.114)continue
    const x=axis+(corner?(i?-1:1)*(width-.095)/2:0)
    const bed=groundLevel(f,x)+.36,head=eaves-.197
    f.box(x,(bed+head)/2,corner?-.095:.012,width+(corner?.095:0),head-bed,corner?.399:.183,wall)
    f.box(x,bed-.512,corner?-.092:.026,width+(corner?.095:.114),1.024,corner?.45:.214,plinth(wall))
  }
}

// A short dark lining inside a masonry stack. Register the actual
// bore at its top so the weather system can size the plume. The
// sleeve belongs with the shaft when distant fittings unload.
export function industrialFlue(frame,top,radius,segments,finish=iron){
  frame.cyl(0,top-1,0,radius,radius,2,finish,segments)
  frame.flue(0,top,0)
}

// Bays numbered from zero as seen from each elevation. Omit a party
// end from ends to keep the entire gable closed against its neighbour.
// Set endFloor above a lower adjoining roof. A numerical segmental
// counts the storeys under arched heads, starting at ground level.
export function industrialRange(spec){
  const {from,to,depth,levels,bays,rise,roof=slate,floor=3.17,ends=sides,doors=[0],
    rearBays=bays,rearDoors=doors,windowWidth=1.87,hoist,hoistFloor=0,ironHoist=false,
    segmental=false,rearSegmental=segmental,endFloor=0,graded=false}=spec
  const frame=run(...from,...to),eaves=levels*floor+.59
  const range=streetRange({...spec,eaves,roof:{rise,cover:roof},gableEnds:ends},frame)
  const room=spec.workroom,stone=spec.wall.role==='rubble'
  const out=stone&&room?.upstairs ? .038 : 0
  if(room)range.floorFrame=workroom(range,{...spec,eaves,floor,plinthDepth:stone?stoneFoot:0})
  if(stone&&room){
    const base=room.level-frame.datum
    stoneBase(range,spec,base,base+floor-.19,out)
  }
  function light(f,id,x,y,width,height,lights,rows,level){
    const clear=room&&(room.upstairs&&level<levels||!level)
    if(clear){
      const threshold=room.level-frame.datum
      y+=threshold*.5
      if(!level)height=Math.min(height,2*(y-threshold-.43))
    }
    if(graded&&level===0){
      const lift=Math.max(0,gradedSill(f,x,width)+.26-(y-height/2))
      y+=lift/2
      height-=lift
    }
    if(clear)workroomLight(f,{x,y,width,height,rows})
    const heads=f===range.rear?rearSegmental:segmental
    const arched=heads===true||level<heads
    f.opening({id,x,y,width,height,lights,rows,blind:!!clear,kind:arched?'segmental':'fixed',bars:0,trim:iron,sill:dress})
    const top=y+height/2,seat=level?0:out
    if(arched){
      const finish=stone?'#ab977a':'#864331'
      f.box(x,top-.004,seat+.006,(width+.103)/.824,.452,.103,header(finish))
    }else if(heads)f.box(x,top+.115,.043,width+.32,.23,.17,timber)
    else f.box(x,top+.114,seat-.009,width+.38,.228,.237,lintel(dress))
  }
  function elevation(f,n,entries,jib){
    const pitch=f.w/n,w=Math.min(windowWidth,pitch-.66),loadWidth=Math.min(2.53,pitch-.56)
    const back=f===range.rear
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5-n/2)
      for(let j=0;j<levels;j++){
        if(!j&&room?.doors.some(d=>d.rear===(f===range.rear)&&d.bay===(d.rear?n-i-1:i)))continue
        const id='bay-'+i+'-'+j
        if((i===jib&&j>=hoistFloor)||(!j&&entries.includes(i))){
          const paired=i===jib||i===entries[0]
          const width=paired?loadWidth:Math.min(1.23,pitch-.56)
          const sill=graded&&!j?gradedSill(f,x,width):.11+j*floor
          const height=Math.min(floor-.52,(j+1)*floor-.41-sill)
          f.door({id,x,width,height,sill,paired,kind:'boarded',paint:timber})
        }else light(f,id,x,(j+.56)*floor,w,floor*.61,4,5,j)
      }
      if(i===jib){
        // Seat the jib knee over the head of the top loading doors.
        const beam=ironHoist?iron:timber
        f.box(x,eaves-.706,0,loadWidth+.46,.235,.33,beam)
        f.box(x,eaves-.31,.94,.19,.25,2.07,beam)
        f.beam(x,eaves-.703,.105,x,eaves-.38,1.26,.14,beam)
        // Taunt POX0117058. The tackle stands clear of the wall.
        // Infer a sheave held between a pair of straps through the jib.
        const tackle=retain(f,'hoist')
        for(const k of sides){
          tackle.box(x+k*.086,eaves-.462,1.8,.024,.389,.116,iron)
          tackle.cyl(x+k*.064,eaves-.602,1.8,.149,.149,.021,iron,14,Math.PI/2)
        }
        tackle.cyl(x,eaves-.602,1.8,.118,.118,.129,iron,14,Math.PI/2)
        tackle.cyl(x,eaves-.602,1.8,.042,.042,.239,iron,8,Math.PI/2)
        for(const k of sides)tackle.box(x+k*(loadWidth/2+.094),eaves-.847,.077,
          .158,.428,.245,beam)
      }
    }
    if(!stone)brickPiers(f,n,entries,eaves,levels,back?spec.wall:spec.pier??spec.wall,back?ends.map(k=>-k):ends)
    eavesGutter(f,f.w,eaves-.047,.184)
    const drains=Math.ceil(f.w/16)
    const rain=retain(f,'yard-drains')
    for(let i=0;i<=drains;i++){
      const x=(i===0?.19:i===drains?f.w-.19:Math.round(n*i/drains)*pitch)-f.w/2
      // Carry the downpipe past the outer edge of a folded shutter.
      const overLeaf=room?.doors.some(d=>d.rear===back&&Math.abs(x-(back?-d.x:d.x))<d.width+.07)
      const z=overLeaf?.351:.202,foot=groundLevel(f,x)+.2,head=eaves-(overLeaf?.42:.18)
      rain.cyl(x,(head+foot)/2,z,.062,.062,head-foot,iron.tint,8)
      rain.cyl(x,eaves-.21,.202,.096,.067,.135,iron.tint,8)
      if(overLeaf)rain.beam(x,eaves-.23,.202,x,head-.02,z,.109,iron)
      rain.beam(x,foot+.05,z,x,foot-.09,z+.132,.109,iron)
      for(let h=eaves-.48;h>foot+.32;h-=2.27){
        if(overLeaf&&h<room.level-frame.datum+2.6)continue
        rain.box(x,h,z/2,.183,.045,z+.03,iron)
        rain.cyl(x,h,z,.077,.077,.066,iron.tint,8)
      }
    }
  }
  elevation(range.front,bays,doors,hoist)
  elevation(range.rear,rearBays,rearDoors)
  for(const k of ends){
    const end=range.ends[k],n=depth<5?1:2
    for(let j=endFloor;j<levels;j++)for(let i=0;i<n;i++)
      light(end,'end-'+j+'-'+i,(i+.5-n/2)*depth/n,(j+.56)*floor,Math.min(1.52,depth/n-.5),floor*.59,3,4,j)
    if(rise>2.3)light(end,'loft',0,eaves+.82,1.13,1.02,2,2,levels)
  }
  return {...range,frame}
}
