import {Shape,Path,ExtrudeGeometry} from 'three'
import {wallInfill} from '../architecture/gable.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,sides} from '../architecture/range.js'
import {arcSteps,cubicPath} from '../architecture/geometry/curves.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'

export const buff=material('brick','#c39b6c'),red=material('brick','#9c654d')
const trim=material('paint','#e5d3af')
const pale=material('ashlar','#ddc69e'),bath=reliefColour(pale)

// Image-122. All four heads spring ABOVE a rectangular box. Keep the
// small dark space above the head rail. One shallow segment provides
// the cut, underside of the stone and the weathered cover over the box.
export function chamber(f,id,x,y,width=1.21,height=1.97){
  f.opening({id,kind:'sash',x,y,width,height,lights:3,rows:4,trim})
  const a=width/2,h=y+height/2,rise=.107,R=(a*a+rise*rise)/(2*rise),angle=Math.asin(a/R)
  const n=2*arcSteps(R,angle,.0006)
  const arc=Array.from({length:n+1},(_,i)=>{
    const t=angle*(2*i/n-1)
    return [R*Math.sin(t),h+rise-R*(1-Math.cos(t))]
  })
  f.aperture({x,width,base:h,top:h+rise})
  const g=face(f,x,0),trace=stoneTrace(mouldings(g,380))
  const eyebrow=[...arc,[a+.119,h+.024],[a+.119,h+.144],
    ...arc.slice().reverse().map(([u,v])=>[u,v+.159]),[-a-.119,h+.144],[-a-.119,h+.024]]
  trace.plane(bath,.044,eyebrow)
  trace.bevel(bath,eyebrow,.044,eyebrow,-.118)
  trace.plane(reliefColour('#967962','paint'),-.087,arc)
  sweep(g,bath,arc.map(([u,v])=>[u,v,0]),
    [[0,.038],[.006,.045],[.006,.051],[-.006,.055],[-.017,.055],[-.023,.049],[-.023,.043]],
    {closed:true,caps:true,up:[0,0,1]})
  const centre=h+rise
  const key=b=>[[-.057+b,centre+.012+b],[.057-b,centre+.012+b],
    [.077-b,centre+.239-b],[-.077+b,centre+.239-b]]
  trace.bevel(bath,key(0),0,key(0),.064)
  trace.bevel(bath,key(0),.064,key(.006),.07)
  trace.plane(bath,.07,key(.006))
  // The projecting staff cover ends against each lining. Let its foot
  // fall beyond the face of the upper sash, clear of the outer putty.
  g.box(0,h+.004,-.073,width,.028,.042,trim)
}

// The dark dotted lines beneath both upper storeys in image-122 run
// through the corner, including the cant. Cut each end of the row
// short of the mitre, leaving the oversailing beds continuous.
const tooth=stockSection('somerville-house-header',[
  [-.5,-.5],[.39,-.5],[.5,-.4],[.5,.43],[.44,.5],[-.5,.5]
])(red)
export const string=[[0,-.126],[.037,-.126],[.042,-.121],[.042,-.066],
  [.015,-.066],[.015,.008],[.068,.008],[.074,.014],[.074,.076],[.099,.076],
  [.104,.081],[.104,.132],[.069,.144],[0,.144]]
export function dentils(f,y,lo=-f.w/2,hi=f.w/2){
  const count=Math.round((hi-lo)/.213)
  for(let i=0;i<count;i++)f.box(lo+(hi-lo)*(i+.5)/count,y-.029,.045,.111,.074,.079,tooth)
}

export const foot=[[0,-.13],[.066,-.13],[.066,.049],[.061,.055],[0,.088]]
export function bands(f,stop,mitres=[1,1]){
  for(const y of [3.56,7.21]){
    f.moulding({y,profile:string,colour:red,mitres})
    if(stop){
      dentils(f,y,-f.w/2,stop[0])
      dentils(f,y,stop[1],f.w/2)
    }else dentils(f,y)
  }
  f.moulding({y:.39,colour:red,mitres,profile:foot})
}

// The shaped shoulders are visible on both Jackson gables (image-122)
// and at a larger scale on Lane's north end (Library 1918-06-1).
// A stone saddle crosses each upright. Take a separate cut through the
// coping, with throats below both projections including the back one.
export function shapedGable(g,{half,y,rise,neck,spring,colour=buff,vent}){
  const flank=cubicPath([half,y],[
    [[half,y+.61*spring],[neck,y+.38*spring],[neck,y+spring]]
  ],.001)
  const head=y+spring
  const path=[...flank.map(([u,v])=>[-u,v]),[-neck,head+.162],
    [-neck+.191,head+.162],[0,y+rise],[neck-.191,head+.162],[neck,head+.162],...flank.reverse()]
  const rim=z=>path.map(([u,v])=>[u,v,z])
  const shape=new Shape()
  shape.moveTo(...path[0])
  for(const point of path.slice(1))shape.lineTo(...point)
  shape.closePath()
  if(vent){
    const slot=new Path(),r=vent.width/2,a=vent.y-vent.height/2,b=a+vent.height
    slot.moveTo(-r,a)
    slot.lineTo(r,a)
    slot.lineTo(r,b)
    slot.lineTo(-r,b)
    slot.closePath()
    shape.holes.push(slot)
  }
  const {vertices,pose}=wallInfill(g,colour)
  const panel=new ExtrudeGeometry(shape,{depth:.302,bevelEnabled:false})
  panel.translate(0,0,-.275).applyMatrix4(pose)
  vertices.push(...panel.attributes.position.array)
  sweep(g,bath,rim(-.124),[
    [.045,-.224],[.04,-.231],[-.032,-.231],[-.036,-.199],[-.041,-.199],
    [-.041,-.211],[-.067,-.211],[-.082,-.174],[-.082,.174],[-.067,.211],
    [-.041,.211],[-.041,.199],[-.036,.199],[-.032,.231],[.04,.231],[.045,.224],
    [.045,.196],[.037,.191],[.037,.184],[.045,.179],[.045,-.179],[.037,-.184],
    [.037,-.191],[.045,-.196]],{up:[0,0,1],closed:true,caps:true})
  for(const k of sides){
    g.box(k*neck,head+.095,-.111,.22,.174,.438,colour)
    g.box(k*neck,head+.185,-.111,.243,.055,.481,pale)
    g.box(k*(half-.07),y+.047,-.111,.328,.106,.473,pale)
  }
  g.box(0,head+.028,.062,2*neck+.281,.11,.199,colour)
  g.box(0,head+.089,.066,2*neck+.32,.045,.212,pale)
  return head
}
