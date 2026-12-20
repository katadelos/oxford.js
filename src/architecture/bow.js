import {face,trim} from './range.js'
import {material} from './materials.js'

// A Georgian bow follows one circular arc from jamb to jamb. Each
// narrow pane is a chord. The stool, rails and cornice meet on the
// same radii as the glazing bars, including at the wall returns.
export function bowWindow(f,{id,x,width,projection,lights,rows,base,sill,head,top,paint,frame=trim}){
  const radius=width*width/(8*projection)+projection/2
  const sweep=2*Math.asin(width/(2*radius)),angle=sweep/lights
  const distance=radius*Math.cos(angle/2),span=2*radius*Math.sin(angle/2)
  const origin=face(f,x,projection-radius)
  f.part(id,{kind:'bay',x,y:(base+top)/2,width,height:top-base,projection,lights,rows,base,top})
  f.obstacle(x,projection*.38,width*.9,projection*.76)
  const wall=material('wood',paint),border=material('paint',frame)
  for(let i=0;i<lights;i++){
    const a=angle*(i+.5)-sweep/2
    const chord=face(origin,distance*Math.sin(a),distance*Math.cos(a),a)
    const light=f.elevation(id+'-'+i,chord,{width:span,base:sill,top:head,wall,skin:true})
    light.opening({id:'pane',kind:'fixed',x:0,y:(sill+head)/2,width:span-.048,height:head-sill,
      lights:1,rows,trim:border,sill:border})
    chord.box(0,(base+sill)/2,-.082,span,sill-base,.164,wall)
    chord.box(0,(head+top)/2,-.082,span,top-head,.164,wall)
    for(const [y,h,d,c] of [[sill,.086,.112,frame],[head,.083,.09,frame],[top-.076,.148,.176,paint],[top,.057,.207,frame]]){
      chord.box(0,y,d/2-.071,span+2*d*Math.tan(angle/2),h,d+.142,c)
    }
  }
  // Seal the crown and underside back to the wall with short strips.
  const n=Math.ceil(lights/2)
  for(let i=0;i<n;i++){
    const z=projection*(i+.5)/n
    const w=2*Math.sqrt(radius*radius-(radius-projection+z)**2)
    for(const y of [top,base])f.box(x,y,z,w,.051,projection/n+.004,paint)
  }
}
