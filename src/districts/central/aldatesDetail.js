import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,pi,sides} from '../../architecture/range.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {goods} from '../../architecture/shopStock.js'
import {panel} from '../../architecture/craft/oak.js'

export const bath=material('ashlar','#cfbc99'),rag=material('weatheredAshlar','#b39e7c')
export const chalk=material('render','#e2d3b7'),red=material('brick','#9d5541'),clay=material('tile','#814735')
export const bone=material('paint','#e1d6b9'),iron=material('iron','#363434'),lead=material('lead','#656665')
export const oak=material('wood','#503727'),brass=material('brass','#ad8148')
export const slate=material('slate','#555860')

// The southern district has its own survey builder. Do not add these
// plots to the site collection after the latter has already been drawn.
export function plane(s,[x,z],[X,Z]){
  const a=(x+X)/2,b=(z+Z)/2
  const g=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  g.w=Math.hypot(X-x,Z-z)
  return g
}

const fillet=profile(-.012).projection(.079).astragal(.006).fillet(.014).ogee(.024,.023)
  .fillet(.015).projection(.033).drip(.018,.008).fillet(.037).weather(.152,.023).points
const cornice=profile(-.018).projection(.093).ovolo(.026,.032).fillet(.012)
  .projection(.039).astragal(.008).cymaRecta(.052,.058).fillet(.018)
  .projection(.061).drip(.025,.011).fillet(.064).weather(.307,.034).points
export function band(f,x,y,w,paint=bath,z=0,bold=false){
  runMoulding(f,{path:[[x-w/2,y,z],[x+w/2,y,z]],section:bold?cornice:fillet,colour:paint,returns:[.024,.024]})
}

export function coping(f,h,wall,rise=.62){
  f.box(0,h+rise/2,-.145,f.w,rise,.293,wall)
  band(f,0,h-.241,f.w,bath,0,true)
  f.box(0,h+rise-.018,-.174,f.w,.085,.443,rag)
  band(f,0,h+rise-.057,f.w)
}
export function spout(f,h,x,head=false){
  const y=h-(head?.38:.038)
  if(!head)gutter(f,{path:[[-f.w/2,h-.039,.077],[f.w/2,h-.039,.077]]})
  downpipe(f,{head,radius:.046,path:[[x,y,.17],[x,y-.293,.17],[x,y-.475,.103],
    [x,.26,.103],[x,.158,.212],[x,.092,.212]]})
}

export function sash(f,id,x,y,width=1.23,height=1.73,lights=3,rows=4,trim=bone){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows,trim,sill:bath})
}
export function entry(f,id,x,width,height,paint,fanHeight=0,kind='panelled'){
  const sill=gradedSill(f,x,width,.115)
  f.door({id,x,width,height,paint,kind,sill,fanlight:fanHeight?'square':null,fanHeight,paired:width>1.49})
  f.box(x,sill-.112,.107,width+.22,.215,.419,rag)
  f.box(x,sill-.037,.332,width+.245,.074,.057,bath)
}

const bead=stockSection('aldates-case-putty',[[-.5,-.5],[.14,-.5],[.31,-.302],[.31,-.24],[.45,-.24],
  [.5,-.174],[.5,.174],[.45,.24],[.31,.24],[.31,.302],[.14,.5],[-.5,.5]])
const post=stockSection('aldates-case-post',[[-.5,-.5],[.28,-.5],[.28,-.44],[.4,-.44],
  [.47,-.38],[.47,-.32],[.4,-.27],[.4,.27],[.47,.32],[.47,.38],[.4,.44],[.28,.44],[.28,.5],[-.5,.5]])

// Taunt POX0106100. The photographer's shallow, high-stalled case and
// the deep cases next door have different heads. Make the mitred light
// at the entrance as a separate plane. Its jamb owns the return of the
// plinth, putty and top rail. Joinery sizes and merchandise inferred.
function caseFace(g,width,base,head,paint,lights,fan,boards){
  const y=(head+base)/2,h=head-base
  const mould=bead(paint)
  clearPane(face(g,0,.113),0,y,width,h)
  g.box(0,base/2,-.055,width,base,.117,paint)
  g.box(0,base-.028,-.018,width+.014,.071,.159,paint)
  g.box(0,.102,-.045,width,.163,.157,rag)
  for(const k of sides)g.box(0,y+k*(h/2-.032),0,width,.064,.087,mould)
  if(fan){
    g.box(0,head-fan,0,width,.071,.101,mould)
    for(let j=1;j<2*lights;j+=2)g.box(width*(j/(2*lights)-.5),head-fan/2,-.003,fan-.036,.025,.059,mould,0,pi/2)
  }
  for(let i=0;i<=lights;i++){
    const x=width*(i/lights-.5)
    g.box(x,y,0,h,.061,.092,post(paint),0,pi/2)
    if(i===lights||width/lights<.33)continue
    const u=x+width/(2*lights)
    if(boards){
      const n=Math.ceil(width/lights/.112),w=width/lights/n
      for(let j=0;j<n;j++)g.box(x+w*(j+.5),base/2+.042,.011,base-.185,w-.002,.023,mould,0,pi/2)
    }else panel(placed(g,u,.011,0,.162),{width:width/lights-.073,height:base-.234,colour:paint})
  }
}

// Set the actual depth in the masonry. The entrance is cut once with
// the whole case, so the reveal runs past the hinge to the inner lining.
export function shopCase(f,{id='case',x=0,width=f.w,head,stall=.66,tint,entry=1,lights=2,
    depth=.64,splay=.29,fan=.332,name,trade,shelves=1,boards=false,blind=false,display=false,screen}){
  const l=Math.max(x-width/2,-f.w/2+f.facing.left),r=Math.min(x+width/2,f.w/2-f.facing.right)
  width=r-l
  x=(l+r)/2
  const paint=material('paint',tint),a=width/2,door=1.098,cap=head+.407
  const top=cap+.137,z=.113-depth
  const sill=gradedSill(f,x+entry*(a-.139-door/2),door,.094)
  const cut=f.aperture({x,width,base:-.37,top,part:id})
  if(cut>=0||depth+.05>f.cut.leaf)throw Error(id+' case outside facing')
  f.part(id,{kind:'shopfront',x,width,y:top/2,height:top,projection:.175,trade,stall,fan,lights,depth,entry:display?null:entry})
  f.solid?.(id,{group:'shop recesses',x,y:(top-.37)/2,z:-depth/2,width,height:top+.37,depth})
  const p=face(f,x,0),g=retain(p,'aldates-shop')
  g.box(0,(top-.37)/2,z-.112,width,top+.37,.115,paint)
  for(const k of sides){
    const u=k*(a-.076)
    g.box(u,(head-.26)/2,z+depth/2,head+.26,.15,depth+.071,post(paint),0,pi/2)
    g.box(u,.223,.044,.158,.446,.227,paint)
    for(const y of [.445,head-.11])band(g,u,y,.15,paint,.081)
  }
  g.box(0,head+.206,z+depth/2,width,.417,depth+.036,paint)
  band(g,0,cap,width,paint,.11)
  g.box(0,top,.092,width,.018,.366,lead)
  g.box(0,head+.027,.143,width,.042,.061,bead(brass))
  if(name)g.sign(name,0,head+.214,.143,width-.303,.318,tint,'#ead7a7')
  function show(l,r,atLeft,atRight,n){
    const start=l+(atLeft?splay:0),end=r-(atRight?splay:0),w=end-start,u=(start+end)/2
    caseFace(face(g,u,.107),w,stall,head,paint,n,fan,boards)
    g.box((l+r)/2,(head+stall)/2,z-.036,r-l,head-stall,.048,'#2e2723')
    for(const k of sides)if(k<0?atLeft:atRight){
      const dx=k*splay,dz=-depth
      const edge=k<0?start:end
      const side=face(g,edge+dx/2,.107+dz/2,Math.atan2(-k*dz,splay))
      caseFace(side,Math.hypot(dx,dz),stall,head,paint,1,fan,boards)
    }
    g.obstacle(u,z+depth/2,w,depth+.052)
    // Cloth is hung inside the plate on a brass rod. The frosted
    // half-lights of No.101 instead sit directly in the glazing rebate.
    if(screen==='frost'){
      g.box(u,stall+.422,.087,w,.846,.006,'#a59f88')
      g.box(u,stall+.843,.106,w,.017,.021,bead(brass))
    }else if(screen){
      const bottom=stall+.026,top=head-fan-.05
      g.box(u,top,-.036,w+.061,.017,.017,brass)
      const n=2*Math.round(w/.079),step=w/n
      for(let i=0;i<n;i++){
        const x=start+(i+.5)*step,a=(i%2?1:-1)*Math.atan2(.028,step)
        const span=Math.hypot(step,.028)+.001
        g.box(x,(top+bottom)/2,-.036,span,top-bottom,.006,screen,a)
        g.box(x,bottom+.02,-.034,span,.023,.009,screen,a)
        if(i%2)g.cyl(x,top,-.036,.006,.006,.051,brass,8,0,pi/2)
      }
    }
    for(let j=0;j<shelves;j++){
      const y=stall+.047+j*.61
      g.box(u,y-.023,z+depth/2,w,.043,depth-.095,oak)
      g.box(u,y-.033,.022,w,.048,.046,bead(paint))
      if(j)for(const k of sides){
        const X=u+k*(w/2-.044)
        g.box(X,y-.076,z+depth/2,.023,.062,depth-.128,iron)
        g.beam(X,y-.304,z+.032,X,y-.088,.014,.018,iron)
        for(const dx of [-.012,.012])g.cyl(X+dx,y-.034,.048,.0035,.0035,.007,brass,8,0,pi/2)
      }
      const count=Math.max(1,Math.floor((w-.053)/(trade==='chair'?.89:.598)))
      if(trade)for(let i=0;i<count;i++)goods(face(p,0,-.534),u+w*((i+.5)/count-.5),y,i,j,{trade,spacing:w/count,shelves})
    }
  }
  const edge=a-.146
  if(display)show(-edge,edge,false,false,lights)
  else{
    const u=entry*(edge-door/2)
    if(entry>=0)show(-edge,u-door/2,false,true,lights)
    if(entry<=0)show(u+door/2,edge,true,false,lights)
    const h=Math.min(2.324,head-sill-.278),clear=door-.104
    const lobby=f.elevation(id+'-lobby',face(f,x+u,z),{width:clear,base:-.37,top:head,wall:paint})
    lobby.door({id:'leaf',width:clear,z:0,height:h,sill,paint:tint,trim:tint,kind:'glazed',
      fanlight:'square',fanHeight:head-h-sill-.127})
    g.box(u,head-.054,z,door,.148,.132,bead(paint))
    for(const k of sides)g.box(u+k*(door+clear)/4,(head+sill)/2,z,head-sill,.052,.115,post(paint),0,pi/2)
    g.box(u,sill-.115,z+depth/2,door,.224,depth+.078,rag)
    g.box(u,sill-.023,.118,door+.034,.046,.081,bath)
  }
  if(blind)shopBlind(f,{id:id+'-blind',x,width:width-.094,tint,striped:blind==='striped',
    head:[head+.074,.223],rail:[Math.min(head-.308,2.594),1.766],pivot:[1.98,.145],drop:.146})
}
