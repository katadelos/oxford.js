import {building} from '../../architecture/building.js'
import {run,face,pi,sides,pitch} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material,masonry} from '../../architecture/materials.js'

const stone=material('rubble','#beae94'),trim=material('ashlar','#d4c1a2')
const slab='#787164',thatch='#978565',oak='#594330',iron='#373633'
const green='#354e41',ivory=material('paint','#e7dcc5')

// OS 25-inch SP3507 and SP3408 establish the ranges and breaks in the
// rows. WODC Ducklington appraisal pp. 3–5 for the local walling, roofs
// and joinery. Unless noted at a plot, the divisions and lights are inferred.
export function villageRange(id,ends,depth,eaves,rise,cover=slab,options={}){
  const f=run(...ends)
  const {model,front,rear,ends:gables}=streetRange({id:'ducklington/'+id,period:1913,
    source:'OS 25-inch SP3507 / SP3408, WODC Ducklington appraisal pp. 3–5',
    inferred:'Court uses, heights, roof finish and joinery',depth,eaves,
    wall:stone,roof:{rise,cover},...options},f)
  for(const side of [front,rear]){
    side.course({y:.11,height:.34,depth:.11,material:stone})
    if(cover===thatch){
      side.box(0,eaves-.067,.13,f.w+.37,.39,.48,thatch)
      side.box(0,eaves-.225,.13,f.w+.31,.145,.39,'#786347')
    }else side.box(0,eaves-.11,.121,f.w+.12,.11,.123,iron)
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
  for(const u of [.69,1.08])f.box(x,y+u,z,1.11,.17,.87,rock?trim:'#7e4435')
  for(const k of sides){
    f.cyl(x+k*.223,y+1.38,z,.127,.159,.52,'#a86b4e',10)
    f.cyl(x+k*.223,y+1.61,z,.157,.157,.098,'#8f5138',10)
  }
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
        f.front.door({id:name,x,width:.95,height:2.02,paint:i%2?green:oak,kind:'boarded'})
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
    f.back.door({id:'yard-'+i,x:-x,width:.89,height:1.93,paint:oak,kind:'boarded'})
    const left=i?(x+doors[i-1])/2:-f.w/2,right=i+1<doors.length?(x+doors[i+1])/2:f.w/2
    const u=right-x>x-left?(x+right)/2:(x+left)/2
    if(Math.abs(x-u)>1.35)light(f.back,'kitchen-'+i,-u,1.39,1.08,1)
  }
  for(const s of stacks)stack(f,(f.w/2-.57)*(s==='l'?-1:s==='r'?1:0),h+r,-d/2,roof===thatch)
  if(roof!==thatch)for(const k of sides){
    const x=k*(f.w/2-.23)
    f.cyl(x,(h-.18)/2,.153,.049,.049,h-.18,iron,7)
    f.cyl(x,h-.25,.153,.102,.058,.218,iron,7)
  }
  return f
}

export function store(id,ends,d,h=2.67,r=1.46,roof='#86543e'){
  const f=villageRange(id,ends,d,h,r,roof)
  const count=Math.ceil(f.w/6.42),bay=f.w/count
  for(let i=0;i<count;i++){
    const x=bay*(i+.5)-f.w/2,width=Math.min(bay-.65,h>3?2.79:1.58)
    f.front.door({id:'yard-'+i,x,width,height:h-.36,sill:.04,paint:oak,kind:'boarded',paired:true})
    for(const y of [.43,h-.67])f.box(x,y,.017,width,.072,.06,iron)
    f.box(x,h-.212,.048,width+.36,.178,.211,oak)
    if(bay>4.1)f.back.opening({id:'vent-'+i,x:-x,y:h-.72,width:.29,height:.58,
      kind:'fixed',lights:1,rows:1,trim:stone,glass:material('glass','#242522')})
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
