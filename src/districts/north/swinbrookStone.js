import {Color} from 'three'
import {run,face,pitch,sides,pi,gradedSill,groundLevel,iron} from '../../architecture/range.js'
import {returnWall} from '../../architecture/stoneRange.js'
import {rubbleCorners} from '../../architecture/masonry/rubble.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {hoodMould} from '../../architecture/hood.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {building} from '../../architecture/building.js'
import {panels,facingDepth} from '../../core/facade.js'
import {path,parcel} from '../../landscape/cover.js'

export const rubble=material('rubble','#bcac90'),stone=material('ashlar','#cfbea0')
export const oak='#5d4935',green='#35493e',slab='#7e786c'
const paint=material('paint','#d6ceaf')

// The limestone beds under the raking verges and the corbelled
// chimneys follow Elford POX0165967. Span and ridge vary by range.
export function range(id,line,depth,eaves,rise,options={}){
  const {lights=[],hip=0,cover=slab,wall=rubble,room,
    source='OS 25-inch SP2712 and SP2812, Swinbrook and Widford',
    inferred='Height, internal divisions, joinery and roof pitch estimated'}=options
  const s=run(...line),width=s.w
  const spec={id,period:1913,source,inferred,from:line.slice(0,2),to:line.slice(2),
    depth,eaves,wall,roof:{rise,cover},base:-2.4}
  function cutRoof(f){
    const pitch=2*rise/depth
    const openings=lights.map(([x,w=1.52,lift=1.26])=>dormer(f,{
      x,z:-.57,y:eaves+.57*pitch,pitch,opening:w,lift,rise:.34*w,
      lights:2,headRise:0,colour:new Color(stone.tint)
    }))
    roofPlanes(f,{wings:[{width:width+.16,depth:depth+.28,z:-depth/2,
      y:eaves-.14*pitch+.067,rise:rise+.14*pitch,hip}],openings,colour:cover,thickness:.13})
  }
  // A projecting cornice across the gable would run through the
  // attic panes. Carry the eaves along the long walls only.
  const model=building(s,{...spec,width}),base=spec.base,bottom=room?.ceiling??base
  if(room)s.footprint(0,-depth/2,width,depth)
  else s.block(0,-depth/2,width,depth)
  s.box(0,(eaves+bottom)/2,-depth/2,width-2*facingDepth,eaves-bottom,depth-2*facingDepth,wall)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const ends={}
  for(const k of sides){
    const side=face(s,k*width/2,-depth/2,k*pi/2)
    const facing={depth:facingDepth,left:facingDepth,right:facingDepth}
    returnWall(side,{width:depth,base,eaves,rise:hip?0:rise,wall},facing)
    ends[k]=model.elevation(k>0?'right':'left',side,{width:depth,top:hip?eaves:eaves+rise})
    ends[k].facing=facing
    const z=k<0?-depth:0
    s.box(0,eaves-.079,z,width,.133,.152,stone)
    s.box(0,eaves-.128,z+k*.078,width+.028,.07,.081,'#665d50')
    if(hip)side.box(0,eaves-.105,0,depth+.15,.161,.166,stone)
  }
  if(lights.length||hip)cutRoof(s)
  else pitch(s,0,eaves,-depth/2,width,depth,rise,cover,wall,[])
  const r={model,front,rear,ends}
  rubbleCorners(r,wall,eaves)
  if(room)openRoom(r,room,depth)
  return r
}

// Small public rooms. The same door cuts interrupt both wall leaves
// and the obstacles. Keep the boarded leaf against the inner jamb.
function openRoom({front,rear,ends},{x,width,ceiling,end,stable},depth){
  const entry=end?ends[end]:front
  const h=gradedSill(entry,x,width,.058),w=front.w
  for(const f of [front,rear,...Object.values(ends)]){
    const cuts=[],cut=f.cut
    f.cut=(u,y,b,d)=>{
      const bottom=Math.max(-1.5,y-d/2),head=Math.min(ceiling,y+d/2)
      if(head>bottom)cuts.push({left:u-b/2,right:u+b/2,bottom,head})
      return cut(u,y,b,d)
    }
    f.beforeBatch(()=>panels(f.w,-1.5,ceiling,cuts,(a,y,b,d)=>
      f.box(a,y,-.29,b,d,.26,'#d1c6aa')))
    if(f!==entry)f.obstacle(0,-.21,f.w,.42)
  }
  for(const k of sides){
    const a=x+k*width/2,b=k*entry.w/2
    entry.obstacle((a+b)/2,-.21,Math.abs(a-b),.42)
  }
  entry.part('threshold',{kind:'passage',x,y:h+1.085,width,height:2.17})
  entry.cut(x,h+1.085,width,2.17)
  entry.box(x,h+2.27,-.087,width+.42,.2,.52,stone)
  for(const k of sides)entry.box(x+k*(width/2+.054),h+1.09,-.1,.115,2.18,.35,oak)
  const leaf=face(entry,x-width/2+.054,-.37,pi/2)
  leaf.box(width/2,h+1.06,0,width,2.11,.073,material('paint',green))
  for(const y of [.28,1.81])leaf.box(width*.29,h+y,.043,width*.58,.057,.024,iron)
  leaf.ball(width-.131,h+.96,.068,.047,.047,.036,iron)
  entry.box(x,h-.098,-.08,width+.12,.196,.8,stone)
  if(stable)leaf.box(width/2,h+1.08,.055,width,.08,.11,oak)
  parcel([front.survey(-w/2,0),front.survey(w/2,0),front.survey(w/2,-depth),front.survey(-w/2,-depth)],
    {colour:'#918165',height:0,priority:31})
  // Copied ground slope beneath the floor when a plot rises towards
  // the back. No separate walking level is registered on these plots.
  for(let j=0;j<Math.ceil((depth-.8)/.51);j++){
    const d=(depth-.8)/Math.ceil((depth-.8)/.51),z=-.4-(j+.5)*d
    const a=groundLevel(front,.4-w/2,z),b=groundLevel(front,w/2-.4,z)
    front.box(0,(a+b)/2-.077,z,w-.8,.281,d+.05,'#9a8769',0,Math.atan2(b-a,w-.8))
  }
  front.box(0,ceiling-.046,-depth/2,w-.7,.092,depth-.7,'#d4c8ab')
  for(let u=1.66-w/2;u<w/2-.4;u+=2.34)
    front.box(u,ceiling-.16,-depth/2,.18,.234,depth-.75,oak)
}

export function window(f,id,x,y,width,height,lights=2,style='casement'){
  const cross=style==='cross',stonework=style==='mullion'
  const spec={id,x,y,width,height,lights,kind:stonework?'square':cross?'fixed':style,
    rows:style==='sash'?4:3,bars:cross||stonework?1:0,trim:stonework?stone:paint,sill:stone}
  f.opening(spec)
  if(stonework)hoodMould(f,{x,spring:y+height/2+.137,radius:width/2+.174,drop:.192,thickness:.098,colour:stone})
  else f.box(x,y+height/2+.088,-.028,width+.27,.167,.192,style==='casement'?oak:stone)
}
export function crossLight(f,id,x,y,width,height,lights=2){
  f.opening({id,x,y,width,height,lights,kind:'fixed',rows:3,bars:1,trim:paint},()=>{
    clearPane(f,x,y,width,height)
    for(let i=0;i<=lights;i++){
      const u=x+width*(i/lights-.5)
      f.box(u,y,-.119,i&&i<lights?.082:.097,height,.121,paint)
      if(i<lights)f.box(u+width/(2*lights),y-height*.143,-.122,.023,height*.67,.037,paint)
    }
    for(const t of [-.5,-.18,.158,.5])
      f.box(x,y+height*t,-.119,width,t===-.18?.023:.076,t===-.18?.04:.122,paint)
    f.box(x,y-height/2-.045,-.125,width+.21,.1,.491,stone)
    f.box(x,y+height/2+.09,-.108,width+.34,.175,.342,stone)
  })
}
export function door(f,x,width=1.06,kind='boarded',height=2.04,colour=green){
  const sill=gradedSill(f,x,width,.084)
  f.door({id:'door-'+x,x,sill,width,height,paint:colour,trim:oak,paired:width>1.5,kind})
  f.box(x,sill-.17,.134,width+.21,.34,.45,stone)
  f.box(x,sill+height+.112,-.024,width+.42,.207,.241,width>1.5?oak:stone)
}
export function chimney(f,x,z,ridge,w=1.08,h=1.66){
  f.box(x,ridge+(h-1.36)/2,z,w,h+1.36,.76,rubble)
  for(const [y,out] of [[h-.21,.067],[h,.156]])
    f.box(x,ridge+y,z,w+out,.133,.76+out,stone)
  for(const k of sides)f.box(x+k*w*.23,ridge+h+.068,z,.31*w,.017,.36,iron)
  f.flue(x,ridge+h+.075,z)
}

// OS stipple gives the returns and openings of the courts. Bay use,
// ventilation, cart widths and the back lights of houses are choices.
export function shed(id,line,d,h,r,cart=0){
  const host=range(id,line,d,h,r),{front:f,ends}=host
  const width=cart?Math.min(f.w*.53,2.73):Math.min(1.22,f.w*.5)
  const x=cart===-1?-f.w*.148:cart===1?f.w*.148:0
  door(f,x,width,'boarded',Math.min(h-.45,cart?2.61:2.01),oak)
  if(f.w>8.3)for(const k of sides){
    const u=k*(f.w/2-1.32)
    if(Math.abs(u-x)>width/2+.64)window(f,'vent-'+k,u,h-.8,.47,.59,1,'fixed')
    if(Math.abs(u-x)>12){
      const post=x+(u-x)*.62
      door(f,post,1.27,'boarded',2.02,oak)
      path([f.survey(post,0),f.survey(post,2.31)],1.45)
      for(const t of [.21,.39])window(f,'stall-'+k+'-'+t,x+t*(u-x),h-.93,.88,.7,2,'fixed')
    }
  }
  if(cart&&d>4.2){
    const g=ends[cart]
    g.opening({id:'loft',x:0,y:h+.34,width:.81,height:1.06,kind:'fixed',lights:1},()=>{
      g.box(0,h+.34,-.087,.81,1.06,.08,oak)
      for(const v of [h-.032,h+.712])g.box(-.128,v,-.041,.55,.048,.02,iron)
    })
  }
  path([f.survey(x,0),f.survey(x,cart?3.63:1.83)],width+.52)
  return host
}
export function cottage(id,line,d,h,r,bays,lights=[],stonework=false){
  const {front:f,rear,ends}=range(id,line,d,h,r,{lights})
  for(const [x,n,top=n] of bays){
    if(!n)door(f,x,1.04,stonework?'panelled':'boarded')
    else window(f,'lower-'+x,x,1.36,n*.55,1.31,n,stonework?'mullion':'casement')
    if(top)window(f,'upper-'+x,x,h-.86,top*.49,1.12,top,stonework?'mullion':'casement')
  }
  for(let i=0;i<2;i++){
    const x=(i?1:-1)*f.w*.263
    window(rear,'rear-'+i,x,1.26,1.02,1.06)
    window(rear,'chamber-'+i,x-.31,h-.9,.85,1.01)
  }
  door(rear,0,.94)
  if(r>1.71)window(ends[1],'attic',0,h+.46,.73,.91,1)
  chimney(f,.58-f.w/2,-d/2,h+r)
  if(f.w>12)chimney(f,f.w/2-.58,-d/2,h+r,.91,1.31)
  return f
}
