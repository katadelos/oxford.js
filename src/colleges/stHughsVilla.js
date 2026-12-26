import {Color} from 'three'
import {placed} from '../core/placement.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {section} from '../architecture/profiles.js'

// Wright & Wright, 17 Norham Gardens, pp.25–26 (street photographs and
// Codd plan), pp.31–32 (north elevation, levels relative to 59.98 m).
// The four-pane replacements on the drawing do not govern the tall lights.
// The alternating stone jambs return into the reveal below the lintel.
function light(f,stone,id,x,y,width,height,keys=true){
  f.opening({id,x,y,width,height,kind:'sash',lights:1,rows:2,sill:stone})
  const head=y+height/2
  f.box(x,head+.086,.013,width+.34,.172,.128,stone)
  if(!keys)return
  const n=2*Math.round(height/.57)+1,h=height/n
  for(const side of [-1,1])for(let i=0;i<n;i++){
    const w=i%2?.133:.219
    f.box(x+side*(width+w)/2,head-(i+.5)*h,.008,w,h-.006,.118,stone)
  }
}

function porch(villa,f,{wall,red,stone,slate}){
  const sill=2.18,width=2.92,depth=1.98,top=4.69,rise=1.99
  const p=placed(f,1.86,depth,0,0)
  p.block(0,-depth/2,width,depth)
  const front=villa.elevation('vestibule',p,{width,top})
  p.box(0,(sill-1)/2,-depth/2,width,sill+1,depth,wall)
  // Both jambs turn the corner into a pair of little side lights on plan.
  // Leave a clear recess for the pointed outer order ahead of the leaf.
  p.box(0,(top+sill)/2,-(depth+.37)/2,width-.32,top-sill,depth-.37,wall)
  for(const side of [-1,1]){
    const q=placed(p,side*width/2,-(depth+.37)/2,side*Math.PI/2,0)
    const face=villa.elevation(side<0?'vestibule-east':'vestibule-west',q,
      {width:depth-.37,base:sill,top,skin:true})
    for(const k of [-1,1])face.opening({id:k<0?'left':'right',x:k*.32,y:3.65,
      width:.49,height:1.28,kind:'sash',lights:1,rows:2,sill:stone})
    face.box(0,4.375,.013,1.43,.17,.128,stone)
    face.box(0,2.32,.02,depth-.37,.115,.14,stone)
  }
  const cut=(width,rise)=>openingContour({width,sill,head:sill+1.69+rise,rise,pointed:true})
  const outer=cut(1.5,.63),rebate=cut(1.25,.53)
  const colour=new Color(stone.tint??stone)
  const {draw}=wallOpening(front,{id:'pointed-head',width,top,base:sill,depth:.37,
    front:new Color(wall.tint??wall),lining:colour,layers:[
      {depth:0,cut:outer},{depth:.085,cut:rebate},{depth:.37,cut:rebate}]})
  // Carry the chamfer round the springers. Only the outer hood stops
  // against the two horizontal imposts, just as on the north elevation.
  section(outer,[[0,0],[.045,.04],[.135,.04],[.14,0]],(...v)=>draw(colour,...v))
  const clay=new Color(red.tint??red)
  section(outer.slice(1,-1),[[.14,0],[.14,.067],[.28,.067],[.3,0]],(...v)=>draw(clay,...v))
  for(const k of [-1,1])p.box(k*.95,sill+1.69,.04,.56,.092,.19,stone)
  front.door({id:'hall-door',sill,z:-.31,width:1.35,height:2.29,paint:'#382c25',paired:true})
  p.gable(0,top,-depth/2,depth,rise,width,wall,Math.PI/2)
  // Pale disc in the street photograph, labelled light on p32. The
  // shallow opal cover and dark rim are inferred, not an attic opening.
  p.cyl(0,5.36,.037,.178,.178,.095,'#494136',20,0,Math.PI/2)
  p.ball(0,5.36,.08,.143,.143,.067,'#ede5ce')
  const slope=Math.atan2(rise,width/2)
  for(const k of [-1,1]){
    p.box(k*width/4,top+rise/2,.11-depth/2,Math.hypot(width/2,rise)+.24,.127,depth+.22,slate,0,-k*slope)
    p.beam(0,top+rise,.226,k*(width/2+.1),top-.137,.226,.125,stone)
    p.box(k*width/2,top-.07,-depth/2,.22,.16,depth+.25,stone)
  }
  // The ground falls away below the landing. Riser count and cheek
  // thickness are estimates, keeping the gate clear of the bottom tread.
  const count=10,tread=.216,landing=.44,run=(count-1)*tread+landing
  front.part('front-steps',{kind:'stair',x:0,y:sill/2,z:run/2,width:2.61,height:sill,depth:run})
  p.block(0,run/2,2.61,run)
  for(let i=0;i<count;i++){
    const d=i?tread:landing,y=sill*(count-i)/count,z=i?landing+(i-.5)*tread:landing/2
    p.box(0,y/2-.25,z,2.22,y+.5,d,stone)
    for(const k of [-1,1])p.box(k*1.195,y/2-.025,z,.17,y+.95,d,wall)
  }
  for(const k of [-1,1]){
    const x=k*1.195
    // Mitre the landing cap and rake at their common vertical bed.
    // The haunch beneath the cap fills the triangles above the steps.
    const cap=[[0,sill+.59],[landing,sill+.59],[run,sill/count+.59]]
    for(const [half,a,b,c] of [[.123,0,.14,colour],[.089,.14,.37,new Color(wall.tint)]]){
      const path=cap.map(([z,y])=>[[x-half,y-a,z],[x+half,y-a,z],[x+half,y-b,z],[x-half,y-b,z]])
      for(let i=1;i<path.length;i++)for(let j=0;j<4;j++){
        const m=(j+1)%4
        draw(c,path[i-1][j],path[i-1][m],path[i][m],path[i][j])
      }
      draw(c,...path.at(-1))
    }
  }
}

export function villaFront(p,villa,extension,detail){
  const {stone,red,slate}=detail
  const f=villa.elevation('front',placed(p,-5.9,-5.9,Math.PI,0),{width:16.8,top:9.43,skin:true})
  // From the road, three basement lights. Study, WC, raised stair light,
  // vestibule, morning room. Four upstairs with a close central pair.
  for(const [id,x] of [['study',-6.21],['morning',5.06]]){
    light(f,stone,id+'-cellar',x,1.22,1,1.58,false)
    light(f,stone,id,x,4.395,1.23,2.75)
    light(f,stone,id+'-bedroom',x,8.32,1.04,2.06)
  }
  light(f,stone,'hall-cellar',-1.16,1.22,.83,1.58,false)
  light(f,stone,'wc',-3.05,4.835,.79,1.91)
  light(f,stone,'stair',-1.29,5.375,.79,1.59)
  light(f,stone,'upper-wc',-3.05,8.48,.79,1.76)
  light(f,stone,'landing',-1.67,8.48,.79,1.76)
  for(const y of [2.52,6.64])f.course({y,height:.134,depth:.065,material:red})
  porch(villa,f,detail)

  const e=extension.elevation('twins',placed(p,9.88,-5.9,Math.PI,0),{width:8.84,top:10.30,skin:true})
  // W&W p32: single lights below each twin peak, projecting cornice
  // only under the western one. Service entrance joinery inferred.
  for(const [id,x] of [['east',-2.45],['west',1.92]]){
    light(e,stone,id+'-lower',x,4.885,.94,2.29)
    light(e,stone,id+'-upper',x,8.325,.94,2.15)
  }
  e.box(1.92,6.61,.105,4.84,.24,.39,stone)
  e.box(1.92,6.45,.066,4.74,.09,.26,stone)
  e.door({id:'service',x:-2.45,width:1.13,sill:.12,height:1.97})
  e.box(-2.45,.06,.165,1.58,.12,.46,stone)
  for(const k of [-1,1]){
    const x=-2.45+k*.82
    e.box(-2.45+k*.52,2.74,.385,1.61,.103,.79,slate,0,-k*Math.atan2(1.12,1.04))
    e.beam(-2.45,3.26,.786,-2.45+k*1.04,2.14,.786,.115,stone)
    e.box(x,1.24,.038,.15,2.24,.18,stone)
    e.box(x,2.285,.405,.124,.132,.74,stone)
    e.beam(x,1.78,.12,x,2.24,.66,.087,stone)
  }
  light(e,stone,'scullery',2.99,1.65,1,1.83)
  e.opening({id:'service-lancet',x:.92,y:1.64,width:.72,height:1.83,kind:'pointed',lights:1,rows:2})
  // Infill stair between the houses, including the arched light marked
  // partly infilled in 1883 fabric. The short upper pair follows the
  // raised eaves rather than the villa's bedroom heads.
  const link=extension.elevation('front',placed(p,3.98,-5.9,Math.PI,0),{width:2.96,top:10.71,skin:true})
  light(link,stone,'stair-base',.72,1.145,.85,1.31)
  link.opening({id:'stair-arch',x:.72,y:4.21,width:.94,height:2.46,kind:'segmental',lights:2,rows:3})
  light(link,stone,'half-landing',-.72,6.735,.96,1.85,false)
  light(link,stone,'stair-upper',.72,7.655,.94,1.85,false)
  for(const [id,x] of [['east',-.72],['west',.72]])light(link,stone,'attic-'+id,x,10.085,.73,1.14)
  for(const y of [2.52,6.64,9.92])for(const face of [e,link])face.course({y,height:.115,depth:.065,material:red})
}
