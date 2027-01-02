// Wheatsheaf Yard, 1913. Worlledge Associates, 11 Blue Boar Street,
// pp 5–9. OS 1900, valuation 1910 and EPW052771 (1937): four gabled
// dormers on the inn, then the higher unbroken ridge of the warehouses.
// Google Earth, 431 337 from east and above, for valleys and stacks.
// August 2024 walk from 127: paired sashes across from green shop doors,
// high vents at the far end. The positions of modern infills, the paint
// and the party divisions behind the windows are uncertain for 1913.
import {streetRange} from '../../architecture/stoneRange.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {placed} from '../../core/placement.js'
import {gableFace} from '../../architecture/gable.js'
import {run,face,pi,sides,pitch,stack,groundLevel} from '../../architecture/range.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {offset,drains,sheafFront,houseRise} from '../../survey/wheatsheaf.js'
import {wheatsheaf} from './wheatsheaf.js'

const brick=material('brick','#9e543c'),tile=material('tile','#934d39')
const paint=material('paint','#214435')
const iron=material('iron','#3d3930')
const cream=material('paint','#e6ddc0')
const source='Worlledge Associates, 11 Blue Boar Street (2024), pp 5–9, 1900 OS, 1910 valuation and EPW052771. Oxford History, High Street 129A. Street View Aug 2024.'
// Riach 1864_003–4 and Worlledge, 21/00345/FUL pp 6,15.
// The middle pair run up to a higher ridge. Stop the southern
// pitch at the line above the single bar light.
const dormers=[-3.79,0,5.01,9.18].map(x=>x+offset)
const eaves=8.36
const reaches=[[-15.39,-5.68,0,[]],[-5.68,2.191,.886,dormers.slice(0,2)],
  [2.191,11.622,.582,dormers.slice(2)]]
function cover(f){
  for(const [a,b,lift,centres] of reaches){
    const crossings=centres.map(x=>({x,z:-1.182,y:eaves-.048,yaw:pi/2,width:3.476,depth:3.02,rise:2.14+lift}))
    pitch(f,(a+b)/2+offset,eaves,-2.635,b-a,5.27,2.192+lift,tile,brick,[],[],crossings)
    if(a===2.191)f.gable(11.516+offset,eaves,-2.635,.211,2.774,5.27,brick)
    if(a===-5.68)f.gable(a+offset-.105,eaves,-2.635,.21,2.192+lift,5.27,brick)
    if(b===2.191)for(const k of sides){
      const slope=(2.192+lift)/2.635,step=lift-.582
      const ring=d=>{
        const z=-2.635+k*d,h=eaves+(2.635-d)*slope,y=h-step*(1-d/2.635),x=b+offset
        return [[x-.023,y-.043,z],[x+.023,y-.043,z],[x+.023,h+.044,z],[x-.023,h+.044,z]]
      }
      loft(f,reliefColour(brick),[ring(0),ring(2.635)],{smooth:false,caps:true})
    }
  }
}
function roof(f){
  for(const [i,x] of dormers.entries()){
    const rise=i<2?2.91:2.606,g=face(f,x,0)
    gableFace(g,{base:eaves,width:3.382,eaves,rise,wall:brick,thickness:.3})
    const cheeks=f.elevation('attic-'+i,g,{width:3.382,base:eaves,top:eaves+rise,wall:brick})
    const w=i<2?1.582:1.629,h=i<2?1.235:1.121
    cheeks.opening({id:'light',kind:'casement',x:0,y:eaves+.122+h/2,width:w,height:h,lights:i<2?3:4,rows:2,trim:cream},o=>{
      const n=i<2?3:4,y=o.y
      for(const k of sides){
        clearPane(face(g,0,-.15+k*.13,k<0?pi:0),0,y,w-.066,h-.064)
        g.box(0,y+k*(h/2-.036),-.159,w,.072,.185,cream)
        g.box(0,y+k*(h/2-.079),-.12,w,.023,.101,paint)
      }
      for(let j=0;j<=n;j++){
        const u=(j/n-.5)*(w-.069)
        g.box(u,y,-.163,.071,h,.149,cream)
        g.box(u,y,-.089,.033,h,.027,paint)
        if(j<n)g.box(u+(w-.069)/n/2,y+h*.153,-.165,(w-.069)/n,.065,.146,cream)
      }
    })
    g.box(0,eaves+.061,.024,w+.19,.122,.231,cream)
    for(const k of sides){
      g.beam(k*1.732,eaves-.046,.113,0,eaves+rise,.113,.142,cream)
      g.beam(k*1.749,eaves+.019,.177,0,eaves+rise+.075,.177,.052,paint)
      g.beam(k*1.596,eaves+.13,.057,k*1.596,eaves-.129,.057,.093,cream)
      g.box(k*1.596,eaves-.166,.066,.126,.081,.124,paint)
    }
  }
  let left=-f.w/2
  for(const right of [...dormers.map(x=>x-1.691),f.w/2]){
    gutter(f,{path:[[left,eaves-.104,.052],[right,eaves-.104,.052]]})
    left=right+3.382
  }
  for(const u of drains){
    const x=u+offset
    downpipe(f,{head:false,radius:.042,path:[[x,8.248,.144],[x,7.81,.144],[x,7.668,.089],
      [x,3.89,.089],[x,3.77,.176],[x,3.3,.176],[x,3.16,.109],[x,1.16,.109]]})
    const y=groundLevel(f,x,.189)
    downpipe(f,{head:false,colour:iron,radius:.046,path:[[x,1.17,.109],[x,y+.172,.109],[x,y+.074,.218]]})
    f.cyl(x,1.16,.109,.057,.057,.067,iron,18)
  }
}

export function innYard(){
  const axis=run(...sheafFront[0],...sheafFront[1])
  const frame=placed(axis,0,0,0,houseRise)
  frame.w=axis.w
  const inn=streetRange({id:'blue-boar/wheatsheaf',period:1913,from:sheafFront[0],to:sheafFront[1],
    wall:brick,eaves,depth:5.27,source:source+' Riach 1864_002 A, 003, 004 (2021). F.H. Benbow, plan as existing 56/05436/A_H. Taunt POX0137284 (1912), lodge interior.',
    inferred:'Bar plan, stairs, assignment of windows, fittings, dormer joinery and colours.',
    roof:{kind:'pitched',cover:tile,rise:2.192},eavesTrim:false,
    frontDepth:.3,rearDepth:.3,gableEnds:sides,endDepth:{'-1':.25,1:.25},workroom:{openRoof:true}},frame,cover)
  wheatsheaf(inn)
  roof(inn.front)
  for(const x of [-12.49,-1.37])stack(inn.front,x+offset,x<-5?9.86:10.79,-4.72,3,brick)
  gutter(inn.rear,{path:[[-13.5,8.25,.056],[13.5,8.25,.056]]})
  for(const x of [-10.9,10.9])downpipe(inn.rear,{head:false,path:[[x,8.06,.146],[x,.246,.146],[x,.132,.252]]})

}
