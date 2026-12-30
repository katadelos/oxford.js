import {retain} from '../core/placement.js'
import {face,sides,groundLevel} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {section} from '../architecture/profiles.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {ironBar} from '../architecture/craft/wrought.js'

const pale='#decca9',bed='#b29a77',deep='#897357',oak='#523727'
const iron=material('iron','#383834'),stone=reliefColour(pale,'ashlar')
const dress=material('ashlar','#ceb994')
const jamb=[[-.092,-.078],[-.092,-.035],[-.062,-.027],[-.048,-.009],
  [-.041,-.009],[-.041,-.015],[-.037,-.015],[-.037,-.009],[-.023,.009],[0,.009]]
const bar=[[-.036,0],[-.036,.011],[-.026,.026],[-.022,.026],[-.022,.021],
  [-.018,.021],[-.018,.029],[.018,.029],[.018,.021],[.022,.021],[.022,.026],[.026,.026],[.036,.011],[.036,0]]
const transom=[[0,-.041],[.012,-.041],[.017,-.036],[.027,-.036],[.027,-.041],[.045,-.041],
  [.045,-.019],[.039,-.013],[.039,.014],[.046,.014],[.046,.027],[.006,.051],[0,.051]]

// Jenkins pl.1 and Taunt POX0122901. The grating ends at the transom.
// The rail is on the street side of the casement. Its two bent ends
// bed into the jambs, each upright into the top of the sill.
function guard(g,{x,width,b,t}){
  const r=width/2+.026,z=.148,y=t-.126,count=Math.max(2,Math.round(width/.142))
  ironBar(g,[[x-r,y,.056],[x-r,y,z],[x+r,y,z],[x+r,y,.056]],{width:.027,depth:.032,up:[0,1,0]})
  const rack=retain(g,'casement-guard')
  for(const k of sides)rack.box(x+k*r,y,.081,.052,.057,.018,iron)
  for(let j=0;j<count;j++){
    const u=x+width*((j+.5)/count-.5)
    rack.box(u,(b+t)/2-.059,z,.017,t-b+.117,.017,iron)
    rack.box(u,y,z,.029,.038,.041,iron)
    rack.box(u,t-.016,z,.022,.012,.022,iron)
  }
}

// The returns have the same quirk and putty as the street lights but
// narrower rebates. Section of the iron and 8 mm bedding inferred.
export function light(f,id,x,y,n=2,{h=1.87,w=n*.674,bars=false,open=false,split=.089,service=false}={}){
  const base=y-h/2,top=y+h/2,small=w/n<.52,barWidth=small?.056:.078
  const grid=(v)=>({columns:small?[.5]:[.25,.5,.75],rows:v,gauge:.009})
  const rows=[{head:top,grid:grid(split===null?[.333,.667]:[.25,.5,.75])}]
  if(split!==null)rows.unshift({head:y+split*h,grid:grid([.2,.4,.6,.8]),cells:open?[{},{casement:-.76}]:[]})
  const d=small?.019:.033
  const rebate=[[.009,.073,'pale'],[d,.047,'pale'],[d,.033,'bed'],[d+.004,.033,'bed'],
    [d+.004,.028,'pale'],[d+.013,.017,'pale'],[d+.013,-.085,'deep'],
    [d+.024,-.085,'iron'],[d+.024,-.107,'iron'],[d+.032,-.115,'putty']]
  const layout=registerWindow(f,{id,x,base,width:w,groups:[n],bar:barWidth,rail:.103,rows,
    glass:'#596467',colours:{pale,bed,deep,iron:iron.tint,putty:'#a69e88'},
    profiles:{surround:service?[[-.036,-.074],[-.036,-.036],[0,.009]]:jamb,rebate,transom,mullion:bar,
      sill:{style:'plain',width:w+(small?.047:.192),projection:.159,height:small?.094:.134,colour:pale}}})
  if(bars)for(const l of layout.lights)guard(face(f,x,0),l.cells[0])
}

// Small rectangular voids in the plinth on both streets, seen close to
// the paving in POX0122901. Bar spacing and the dark sill return inferred.
export function vent(f,x){
  const g=face(f,x,0),b=groundLevel(f,x)+.037,t=Math.min(.389,b+.286)
  if(t-b<.095)return
  f.aperture({x,width:.422,base:b,top:t})
  const grille=retain(g,'cellar-grille')
  g.box(0,(b+t)/2,-.145,.423,t-b,.033,'#252421')
  for(const k of sides){
    grille.box(.219*k,(b+t)/2,-.02,.046,t-b+.041,.093,dress)
    grille.box(0,k===1?t:b,-.028,.425,.033,.077,dress)
  }
  for(let i=-3;i<=3;i++)grille.box(.055*i,(t+b)/2,-.011,.014,t-b,.019,iron)
  grille.box(0,(t+b)/2,-.03,.423,.017,.021,iron)
}

// The paired upper lights above the lane door are separate from its
// round head. Continue the spring right through the recessed jamb.
export function entrance(f,x){
  const g=face(f,x,0),spring=2.057,r=.5815,head=spring+.499
  const grade=groundLevel(f,x,.237),step=Math.max(.112,grade+.071)
  const cut=(w,h)=>openingContour({width:w,sill:step,head:h,rise:h-spring,steps:15})
  const opening=cut(1.351,head+.076)
  f.aperture({x,width:1.579,base:step,top:2.736})
  wallOpening(g,{width:1.579,base:step,top:2.736,depth:.262,
    layers:[{depth:0,cut:opening},{depth:.066,cut:cut(1.25,head+.033),colour:stone},
      {depth:.089,cut:cut(1.164,head),colour:stone},{depth:.262,cut:cut(1.164,head)}]})
  const draw=mouldings(g,640),trace=stoneTrace(draw)
  section(opening,[[0,0],[.014,.023],[.027,.023],[.027,.017],[.033,.017],[.033,.024],
    [.057,.058],[.091,.058],[.103,.04],[.103,-.003]],(...p)=>draw(stone,...p))
  // There is no masonry backing above the lintel. The boarded tympanum
  // follows the same arc as the inner soffit, behind the stop.
  const board=reliefColour(oak,'wood'),arch=cut(2*r,head).slice(1,-1)
  trace.plane(board,-.192,arch)
  for(let j=-3;j<=3;j++){
    const u=j*2*r/8,v=spring+.499*Math.sqrt(1-(u/r)**2)
    g.box(u,(spring+v)/2,-.189,.005,v-spring,.008,'#37281f')
  }
  section(arch,[[0,-.238],[0,-.155],[-.012,-.148],[-.028,-.148],[-.039,-.159],[-.039,-.203]],
    (...p)=>draw(board,...p))
  f.door({id:'entry',x,z:-.206,width:r*2,height:spring-step,sill:step,kind:'boarded',paint:oak,trim:oak})
  light(f,'entry-lights',x,3.048,2,{w:1.318,h:.585,split:null})
  const cap=profile(-.026).projection(.122).drip(.017,.006).projection(.034)
    .fillet(.035).ovolo(.03,.025).fillet(.023).weather(.207,.038).points
  for(const k of sides){
    const u=.76*k
    g.box(u,(step+3.354)/2,.026,.103,3.354-step,.134,pale)
    for(const h of [step+.189,spring-.079,3.233])
      course(g,stone,[[u-.11,h,0],[u+.11,h,0]],cap)
  }
  const count=Math.ceil((step-grade)/.179),rise=(step-grade)/count
  for(let i=0;i<count;i++){
    const reach=.328+.261*i,top=step-i*rise
    const sill=profile(-.109,top-rise-.079).projection(.109+reach).fillet(rise+.037)
      .line(-.012,.012).weather(.097+reach,.03).points
    course(g,stone,[[-.906,0,0],[.906,0,0]],sill)
  }
}
