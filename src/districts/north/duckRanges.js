import {building} from '../../architecture/building.js'
import {run,face,pi,sides,pitch,gradedSill,groundLevel} from '../../architecture/range.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {flashBreast} from '../../architecture/roofs/chimney.js'
import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {material,masonry} from '../../architecture/materials.js'

const stone=material('rubble','#beae94'),trim=material('ashlar','#d4c1a2')
const slab='#787164',thatch='#978565',oak='#594330',iron='#373633'
const green='#354e41',ivory=material('paint','#e7dcc5')

// OS 25-inch SP3507 and SP3408 establish the ranges and breaks in the
// rows. WODC Ducklington appraisal pp. 3–5 for the local walling, roofs
// and joinery. Unless noted at a plot, the divisions and lights are inferred.
export function villageRange(id,ends,depth,eaves,rise,cover=slab,options={}){
  const f=run(...ends)
  const joined=options.previous||options.next
  const builder=joined?mitredRange:streetRange
  const {model,front,rear,ends:gables}=builder({id:'ducklington/'+id,period:1913,
    source:'OS 25-inch SP3507 / SP3408, WODC Ducklington appraisal pp. 3–5',
    inferred:'Court uses, heights, roof finish and joinery',depth,eaves,
    wall:stone,roof:{rise,cover},...options},f)
  for(const side of [front,rear]){
    // Adjacent fronts meet, but the backs may have a different
    // setback. Return the rear course round the end of its own leaf.
    if(joined&&side===rear)side.moulding({y:.11,profile:[[-.01,-.17],[.055,-.17],
      [.055,.133],[.019,.17],[-.01,.17]],returns:[.116,.116],colour:stone})
    else side.course({y:.11,height:.34,depth:.11,material:stone})
    if(cover===thatch){
      side.box(0,eaves-.067,.13,f.w+.37,.39,.48,thatch)
      side.box(0,eaves-.225,.13,f.w+.31,.145,.39,'#786347')
    }else eavesGutter(side,side.w,eaves-.073)
  }
  if(cover===thatch){
    f.box(0,eaves+rise+.046,-depth/2,f.w+.28,.29,.54,'#af9970')
    for(const k of sides)f.box(0,eaves+rise-.27,-depth/2+k*.38,f.w+.31,.24,.79,
      '#aa9268',0,0,k*Math.atan2(2*rise,depth))
  }
  return {...f,model,front,back:rear,gables}
}

export function stack(f,x,y,z,rock=false){
  masonry(f,x,y-.11,z,.979,2.43,.749,rock?'#b8a07c':'#97583e',0,rock?'rubble':'brick')
  flashBreast(f,x,y,z,.979)
  for(const u of [.69,1.08])f.box(x,y+u,z,1.11,.17,.87,rock?trim:'#7e4435')
  for(const k of sides){
    f.cyl(x+k*.223,y+1.38,z,.127,.159,.52,'#a86b4e',10)
    f.cyl(x+k*.223,y+1.61,z,.157,.157,.098,'#8f5138',10)
    f.cyl(x+k*.223,y+1.661,z,.106,.106,.012,'#342d28',10)
  }
  f.flue(x-.223,y+1.667,z)
}

export function light(f,id,x,y,width=1.27,height=1.06,sash=false,lights=2){
  f.opening({id,kind:sash?'sash':'casement',x,y,width,height,lights,
    rows:sash?4:3,trim:ivory,sill:trim})
  f.box(x,y+height/2+.092,.031,width+.36,.17,.157,oak)
}

export function cottage(id,ends,d,h,r,down,up,roof=slab,stacks='lr',options={}){
  const f=villageRange(id,ends,d,h,r,roof,options)
  const doors=[]
  for(const [tier,y,row] of [['ground',1.43,down],['upper',h-(roof===thatch?1.22:1.1),up]]){
    for(let i=0;i<row.length;i++){
      const bay=f.w/row.length,x=bay*(i+.5)-f.w/2,kind=row[i],name=tier+'-'+(i+1)
      if(kind==='-')continue
      if(kind==='d'){
        const sill=gradedSill(f.front,x,.95,.094)
        f.front.door({id:name,x,width:.95,height:2.02,sill,paint:i%2?green:oak,kind:'boarded'})
        f.box(x,sill-.184,.084,1.19,.309,.396,trim)
        doors.push(x)
      }else{
        const sash=kind==='s'
        light(f.front,name,x,y,Math.min(sash?1.08:1.32,bay-.5),sash?1.41:1.05,sash)
        if(tier==='upper')light(f.back,name,-x,y,.98,.99)
      }
    }
  }
  // Each dwelling opens into its own back plot. Rear coordinates
  // reverse from the street. Keep a clear jamb for the washhouse door.
  for(const [i,x] of doors.entries()){
    const sill=gradedSill(f.back,-x,.89,.066)
    f.back.door({id:'yard-'+i,x:-x,width:.89,height:1.93,sill,paint:oak,kind:'boarded'})
    f.back.box(-x,sill+2.029,.014,1.239,.184,.215,material('wood',oak))
    const left=i?(x+doors[i-1])/2:-f.w/2,right=i+1<doors.length?(x+doors[i+1])/2:f.w/2
    const u=right-x>x-left?(x+right)/2:(x+left)/2
    if(Math.abs(x-u)>1.35)light(f.back,'kitchen-'+i,-u,1.39,1.08,1)
  }
  for(const s of stacks)stack(f,(f.w/2-.57)*(s==='l'?-1:s==='r'?1:0),h+r,-d/2,roof===thatch)
  if(roof!==thatch)for(const plane of [f.front,f.back]){
    const cuts=[...plane.courseStops(0,h)]
    for(const k of sides){
      const edge=plane===f.front?k:-k
      if(edge<0?options.previous:options.next)continue
      const x=k*(plane.w/2-.167)
      if(cuts.some(c=>Math.abs(c.x-x)<c.width/2+.149))continue
      fallPipe(plane,x,h-.073,groundLevel(plane,x))
      if(f.w<11.5)break
    }
  }
  return f
}

// Short byres keep the lower leaf and have no glazed lights in the
// slit vents. Cut the stone plinth through both jambs, with a worn
// stone wheel runner under each heavy paired gate. Details inferred.
export function store(id,ends,d,h=2.67,r=1.46,roof='#86543e',options={}){
  const f=villageRange(id,ends,d,h,r,roof,options)
  const count=Math.ceil(f.w/6.42),bay=f.w/count
  const doors=retain(f,'barn-frames'),timber=material('wood',oak)
  for(let i=0;i<count;i++){
    const x=bay*(i+.5)-f.w/2,width=Math.min(bay-.65,h>3?2.79:1.58)
    const sill=Math.max(options.gableBase??-1.42,gradedSill(f,x,width,.046)),head=h-.365
    f.front.door({id:'yard-'+i,x,width,height:head-sill,sill,paint:oak,trim:oak,kind:'boarded',paired:width>1.31})
    f.box(x,head+.146,.026,width+.43,.235,.247,timber)
    f.box(x,sill-.143,.027,width+.291,.241,.459,trim)
    for(const k of sides){
      const u=x+k*(width/2+.049)
      doors.box(u,(head+sill)/2,-.019,.119,head-sill,.211,timber)
      doors.box(u,sill+.116,.011,.173,.31,.245,trim)
      if(width>2)doors.box(x+k*width*.263,sill-.137,.326,.341,.246,.55,trim,0,0,.083)
    }
    if(bay>4.1){
      const key='vent-'+i,top=h-.343,base=top-.716
      f.back.aperture({x:-x,width:.189,base,top,part:key})
      f.back.part(key,{kind:'vent',x:-x,y:(base+top)/2,width:.189,height:top-base})
      f.back.box(-x,(base+top)/2,-.141,.189,top-base,.051,material('wood','#29251f'))
      f.back.box(-x,top+.061,.01,.483,.122,.214,trim)
    }
  }
  if(roof!==thatch)for(const plane of [f.front,f.back]){
    const x=plane.w/2-.163
    fallPipe(plane,x,h-.073,groundLevel(plane,x))
  }
  return f
}

// Open front. Only the stone returns, rear bearing wall, posts and cart
// block a walker. The wheels occupy the last bay.
export function cartShed(id,ends,d,h,source='OS 25-inch SP3507 / SP3408'){
  const f=run(...ends),n=Math.ceil(f.w/3.97)
  const model=building(f,{id:'ducklington/'+id,period:1913,source,
    inferred:'Open side, bay divisions, wall plate, struts and farm implements',
    width:f.w,depth:d,eaves:h,wall:stone,roof:{rise:d*.41,cover:slab}})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true,base:-1.1})
  for(const k of sides)rear.opening({id:'vent-'+k,kind:'fixed',x:k*f.w*.32,y:2.19,width:.46,height:.61,lights:1,rows:2})
  masonry(f,0,h/2-.55,-d+.24,f.w,h+1.1,.16,stone)
  f.obstacle(0,-d+.16,f.w,.32)
  f.footprint(0,-d/2,f.w,d)
  for(const k of sides){
    masonry(f,k*(f.w/2-.16),h/2-.55,-d/2,.32,h+1.1,d,stone)
    f.obstacle(k*(f.w/2-.16),-d/2,.32,d)
  }
  for(let i=1;i<n;i++){
    const x=f.w*(i/n-.5)
    f.box(x,.034,-.18,.42,.68,.46,trim)
    f.box(x,h/2,-.18,.201,h,.202,oak)
    for(const k of sides)f.beam(x,h-.91,-.18,x+k*.93,h-.11,-.18,.144,oak)
    f.obstacle(x,-.18,.42,.46)
  }
  f.box(0,h-.101,-.18,f.w,.224,.242,oak)
  pitch(f,0,h,-d/2,f.w,d,d*.41,slab,stone)
  const cart=face(f,f.w*(.5-.5/n),-d*.57)
  for(const k of sides){
    const flank=face(cart,.895*k,0,k*pi/2)
    for(let j=0;j<12;j++){
      const t=j*pi/6
      flank.box(.676*Math.cos(t),.704+.676*Math.sin(t),0,.097,.377,.094,iron,0,t)
      flank.beam(0,.704,0,.657*Math.cos(t),.704+.657*Math.sin(t),0,.058,oak)
    }
    flank.cyl(0,.704,0,.13,.13,.31,oak,10,0,pi/2)
    cart.box(.54*k,.66,.401,.092,.099,3.42,oak)
    for(let j=0;j<3;j++)cart.box(.728*k,.853+.18*j,0,.084,.162,1.84,'#795335')
  }
  cart.box(0,.748,0,1.54,.122,1.84,oak)
  cart.obstacle(0,.42,1.88,3.37)
}
