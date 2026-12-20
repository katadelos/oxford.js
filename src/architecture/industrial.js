import {workroom,workroomLight} from './workroom.js'
import {placed} from '../core/placement.js'
import {material} from './materials.js'
import {run,sides,slate,gradedSill} from './range.js'
import {streetRange} from './stoneRange.js'

const iron=material('iron','#383d3a'),dress=material('ashlar','#c9bca2')
const timber='#554032'

// Wheel in the local XY plane. Keep the individual rim segments,
// spokes and nave together when compact scenes omit small fittings.
export function spokedWheel(f,{x,y,z,radius,tyre=iron.tint,spokes=timber}){
  const metal={ornament:tyre},wood={ornament:spokes}
  const r=radius-.03,step=Math.PI/8
  f.cyl(x,y,z,.116,.116,.27,metal,9,0,Math.PI/2)
  for(let i=0;i<16;i++){
    const a=i*step,b=a+step
    f.beam(x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z,.063,metal)
    if(i<8)f.box(x,y,z,2*r,.046,.052,wood,0,a)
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
  const room=spec.workroom
  if(room)range.floorFrame=workroom(range,{...spec,eaves,floor})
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
    if(!arched)f.box(x,y+height/2+.115,.043,width+.32,.23,.17,heads?timber:dress)
  }
  function elevation(f,n,entries,jib){
    const pitch=f.w/n,w=Math.min(windowWidth,pitch-.66)
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5-n/2)
      for(let j=0;j<levels;j++){
        if(!j&&room?.doors.some(d=>d.rear===(f===range.rear)&&d.bay===(d.rear?n-i-1:i)))continue
        const id='bay-'+i+'-'+j
        if((i===jib&&j>=hoistFloor)||(!j&&entries.includes(i))){
          const paired=i===jib||i===entries[0]
          const width=Math.min(paired?2.53:1.23,pitch-.56)
          const sill=graded&&!j?gradedSill(f,x,width):.11+j*floor
          const height=Math.min(floor-.52,(j+1)*floor-.41-sill)
          f.door({id,x,width,height,sill,paired,kind:'boarded',paint:timber})
        }else light(f,id,x,(j+.56)*floor,w,floor*.61,4,5,j)
      }
      if(i===jib){
        const beam=ironHoist?iron:timber
        f.box(x,eaves-.31,.94,.19,.25,2.07,beam)
        f.beam(x,eaves-1.13,.07,x,eaves-.38,1.26,.14,beam)
        f.cyl(x,eaves-.57,1.8,.154,.154,.13,{ornament:iron.tint},10,Math.PI/2)
      }
    }
    f.box(0,eaves-.11,.17,f.w,.14,.16,iron)
    const drains=Math.ceil(f.w/16)
    for(let i=0;i<=drains;i++){
      const x=i===0?.19:i===drains?f.w-.19:Math.round(n*i/drains)*pitch
      // Carry the downpipe past the outer edge of a folded shutter.
      const overLeaf=room?.doors.some(d=>d.rear===(f===range.rear)&&Math.abs(x-f.w/2-(d.rear?-d.x:d.x))<d.width+.07)
      f.cyl(x-f.w/2,eaves/2-.1,overLeaf?.255:.174,.062,.062,eaves,iron.tint,6)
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

// Taunt POX0117058, Early blanket factory (1898): compressed
// canvas-wrapped bales with two ties. Cross ties on the short
// faces and the consignment are inferred.
export function blanketBale(f,x,y,z,yaw=0){
  const b=placed(f,x,z,yaw,y),canvas='#c9bda4',cord='#7e6e55'
  b.box(0,.43,0,1.14,.82,.93,canvas)
  for(const k of sides){
    b.box(0,.43,k*.466,1.02,.71,.057,canvas)
    b.box(k*.572,.43,0,.059,.69,.82,canvas)
    b.box(k*.31,.43,0,.032,.89,1.013,cord)
    b.box(0,.43,k*.23,1.219,.884,.036,cord)
  }
  b.box(0,.84,0,.99,.052,.81,canvas)
}
