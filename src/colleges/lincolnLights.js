import {placed,retain} from '../core/placement.js'
import {costs} from '../core/inspection.js'
import {material,reliefColour} from '../architecture/materials.js'
import {sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {piercedTracery} from '../architecture/gothic/tracery.js'
import {cuspedHead} from '../architecture/gothic/traceryLayout.js'
import {section} from '../architecture/profiles.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {cap,loft} from '../architecture/geometry/surfaces.js'

export const stone=material('ashlar','#c5b08e'),trim=material('ashlar','#dac9a9')
const cut=reliefColour(stone),pale=reliefColour(trim),bed=reliefColour('#aa977b','ashlar')
const came=reliefColour('#514e49','lead'),bar=material('iron','#463f35')
const sill=profile(-.137,-.17,.0007).projection(.301).drip(.019,.007).projection(.023)
  .line(.009,.009).fillet(.069).line(-.006,.004).fillet(.004).projection(.006)
  .fillet(.022).weather(.249,.052).projection(-.103).points
const label=[[-.014,-.019],[-.014,.104],[.002,.118],[.012,.118],[.012,.113],[.016,.113],
  [.016,.12],[.024,.135],[.031,.161],[.032,.177],[.028,.182],[.028,.192],[.036,.198],
  [.073,.198],[.088,.178],[.131,.029],[.131,-.018]]

export function dress(f,path,profile,colour=pale){
  const draw=mouldings(f,640)
  section(path,profile,(...points)=>draw(colour,...points),points=>cap(draw,colour,points))
}

export function hood(f,r,y,drop=.345){
  dress(f,[[-r,y-drop],[-r,y],[r,y],[r,y-drop]],label)
  for(const k of sides){
    const x=k*(r+.058)
    course(f,cut,[[x-.09,y-drop-.068,-.014],[x+.09,y-drop-.068,-.014]],
      [[0,0],[.106,0],[.16,.023],[.219,.029],[.219,.068],[.169,.08],[0,.08]])
  }
}

// Taunt POX0104424: a flat transom, repeated cusps below it and small
// glazed shoulders. The inventory (RCHME Oxford, Lincoln, East Range)
// identifies cinquefoils. The rebate section, ties and lead pitch are choices.
function hallPlate(f,h,blocked){
  const draw=mouldings(f,1150),trace=stoneTrace(draw)
  const glass=!blocked&&stoneTrace(glassFaces(f,1151))
  const frame=[[-.97,0],[-.97,h],[.97,h],[.97,0]]
  const holes=[]
  for(const k of sides){
    const x=k*.439,r=.388
    for(const base of blocked?[.102]:[.102,1.987]){
      const spring=base+1.337
      holes.push({mouth:[[x-r,base],...cuspedHead(x,spring,r,.391,5),[x+r,base]],x,base})
      for(const hand of sides){
        const u=hand*k<0?.043:.072
        holes.push({mouth:[[x+hand*u,spring+.413],[x+hand*.381,spring+.413],
          [x+hand*.381,spring+.184],[x+hand*.247,spring+.264],[x+hand*.184,spring+.286],
          [x+hand*.126,spring+.344]]})
      }
    }
  }
  const outline=holes.map(o=>o.mouth)
  trace.plane(cut,-.037,frame,outline)
  trace.plane(bed,-.324,frame,outline)
  for(const {mouth,x,base} of holes){
    const large=x!=null
    const reveal=insetContour(mouth,large?.029:.012)
    const rebate=insetContour(reveal,.007)
    trace.bevel(pale,mouth,-.037,reveal,-.094)
    trace.bevel(cut,reveal,-.094,reveal,-.104)
    trace.bevel(bed,reveal,-.104,rebate,-.108)
    trace.bevel(cut,rebate,-.108,rebate,-.196)
    trace.bevel(came,rebate,-.196,reveal,-.205)
    trace.bevel(bed,reveal,-.205,reveal,-.234)
    trace.bevel(cut,reveal,-.234,mouth,-.324)
    if(blocked){
      trace.plane(bed,-.211,reveal)
      continue
    }
    glass.plane(reliefColour('#414b4c'),-.211,reveal)
    diamondQuarries(f,reveal,{z:-.205,pitch:.179,gauge:.007,range:185})
    if(!large)continue
    const iron=retain(f,'saddle-bars')
    for(const rise of [.474,.938,1.338]){
      const y=base+rise
      iron.box(x,y,-.171,.749,.019,.022,bar)
      for(const dx of [-.191,.191]){
        iron.box(x+dx,y,-.181,.008,.026,.049,came)
        iron.box(x+dx+.006,y+.003,-.153,.017,.006,.009,came)
      }
    }
  }
  // The inner jamb splays into the hall beyond the back of the plate.
  trace.bevel(bed,frame,-.324,[[-1.186,0],[-1.186,h+.19],[1.186,h+.19],[1.186,0]],-.873)
  dress(f,[[-.97,0],[-.97,h],[.97,h],[.97,0]],
    [[0,-.041],[-.016,-.023],[-.016,.012],[.007,.035],[.028,.035],[.033,.03],[.037,.03],
      [.037,.036],[.064,.054],[.095,.063],[.118,.057],[.141,.028],[.154,.028],[.154,-.017]])
  if(!blocked){
    course(f,pale,[[-.968,1.935,-.038],[.968,1.935,-.038]],
      [[-.027,-.048],[.031,-.048],[.047,-.038],[.055,-.017],[.048,-.002],[.047,.009],
        [.061,.017],[.061,.032],[.011,.05],[-.027,.05]])
    for(const [b,t] of [[-.026,1.903],[1.967,h]])dress(f,[[0,b],[0,t]],
      [[-.045,-.039],[-.032,-.005],[-.019,.011],[0,.016],[.019,.011],[.032,-.005],[.045,-.039]],cut)
  }
}

export function hallLight(f,x,id,blocked=false){
  if(costs)f=costs.part(f,id)
  const base=blocked?3.165:1.28,height=5.39-base
  const g=placed(f,x,0,0,base)
  f.opening({id,x,y:base+height/2,width:1.94,height,kind:'tracery',lights:2,rise:0,
    blind:blocked,bars:blocked?0:1},()=>hallPlate(g,height,blocked))
  course(g,pale,[[-1.155,0,0],[1.155,0,0]],sill)
  hood(g,1.126,height+.129,.677)
}

// Labels from the old stone openings survive the insertion of the box
// sashes. Keep the box maker's sill, both sliding planes and staff bead.
export function sash(f,id,x,y,w=1.32,h=1.98,{rows=4,blocked=false,lights=3,lane=false}={}){
  if(costs)f=costs.part(f,id)
  const g=placed(f,x,0,0,y-h/2)
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights,rows,blind:blocked,
    trim:material('paint','#c4b69d')},blocked?()=>{
    g.box(0,h/2,-.112,w,h,.115,stone)
    course(g,cut,[[-w/2-.092,0,0],[w/2+.092,0,0]],sill)
  }:undefined)
  const a=w/2
  if(lane){
    if(!blocked)for(const k of sides)g.box(k*(a+.052),h/2,.006,.111,h+.116,.036,stone)
    return
  }
  dress(g,[[-a,-.019],[-a,h],[a,h],[a,-.019]],
    [[0,blocked?-.057:-.022],[0,.012],[.014,.026],[.031,.026],[.041,.016],[.045,.016],
      [.048,.025],[.063,.045],[.084,.058],[.112,.062],[.124,.056],[.124,-.013]],cut)
  hood(g,a+.137,h+.123,h>2?.451:.283)
}

// The two inclined stones shed water onto the face of the next stage.
// Return each bed round the entire projection, keeping the outer drip open.
export function buttress(f,x,i){
  const id='buttress-'+i
  f.part(id,{kind:'buttress',x,width:.886,y:2.89,height:6.35,projection:.943})
  const g=retain(placed(f,x,0,0,0),id)
  const ring=(a,d,y)=>[[-a,y,-.028],[-a,y,d],[a,y,d],[a,y,-.028]]
  for(const [base,top,w,d,W,D,rise] of [
    [-.59,.518,.886,.943,.675,.837,.124],[.642,2.258,.675,.837,.567,.528,.49],
    [2.748,5.698,.567,.528,.5,.005,.669]]){
    g.box(0,(base+top)/2,(d-.023)/2,w,top-base,d+.023,stone)
    const a=w/2
    course(g,pale,[[-a,top,-.01],[-a,top,d],[a,top,d],[a,top,-.01]],
      [[-.011,-.092],[.028,-.092],[.031,-.087],[.039,-.087],[.044,-.092],[.056,-.092],
        [.061,-.085],[.061,-.034],[.045,-.034],[.045,-.03],[.062,-.024],[.062,0],[-.011,0]])
    loft(g,cut,[ring(a+.06,d+.06,top),ring(a+.06,d+.06,top+.031),ring(W/2,D,top+rise)],
      {smooth:false,caps:true})
    if(rise>.3){
      // A narrow mortar bed across the sloping weathering, parallel to
      // the wall. Its ends die against the two bevelled sides.
      const bedRing=t=>ring(a+.06+(W/2-a-.06)*t,d+.063+(D-d-.06)*t,top+.031+(rise-.031)*t)
      loft(g,bed,[bedRing(.488).slice(1,3),bedRing(.5).slice(1,3)],{closed:false,smooth:false})
    }
  }
  f.block(x,.48,.916,1.004)
}

// Street View nhKTX7fFqS_CfsL-vqpaqA, Aug 2018. RCHME records
// the stair foil as blocked externally. Keep the square cutoff above
// the glass here. The western ground-floor pair retains both cusps.
export function doublet(f,x){
  const id='lane-0',w=1.312,h=1.768,base=1.119
  const g=placed(f,x,0,0,base)
  const holes=sides.map(k=>{
    const a=k*.298,r=.251
    return {mouth:[[a-r,.074],...cuspedHead(a,h-.429,r,.358,3),[a+r,.074]],maxBevel:.025}
  })
  f.opening({id,x,y:base+h/2,width:w,height:h,kind:'tracery',lights:2,bars:0,rise:0},()=>{
    piercedTracery(g,{holes,width:w,height:h,spring:h-.045,rise:.045},{stone,trim,wall:stone,depth:.14,pitch:.145})
  })
  course(g,cut,[[-.781,0,0],[.781,0,0]],sill)
}
