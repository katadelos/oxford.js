import {placed,retain} from '../core/placement.js'
import {facade} from '../core/facade.js'
import {material,reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {wallOpening} from '../architecture/masonry/deepOpening.js'
import {clearPane} from '../architecture/plateGlass.js'
import {mouldings} from '../architecture/nearby.js'
import {panel} from '../architecture/craft/oak.js'

export const brick=material('brick','#ae5841'),clay=material('paint','#c88761')
export const mould=material('paint','#db9c74'),shade=material('paint','#974931')
export const plaster=material('paint','#a73c32'),ivory=material('paint','#f7dfb9')
export const oak=material('wood','#8a502c'),elm=material('wood','#ad6935')
export const dark=material('wood','#4e291c'),iron=material('iron','#3b3933')
export const brass=material('brass','#cba466'),sides=[-1,1],pi=Math.PI
const bar=material('lead','#51493b'),frame=material('wood','#644531')
const stone=material('paint','#a2674a')
const cill=stockSection('debating-sill',[
  [-.5,-.5],[.33,-.5],[.35,-.42],[.37,-.4],[.39,-.42],[.41,-.5],[.5,-.5],[.5,.17],[.25,.5],[-.5,.5]])
const rail=stockSection('debating-transom',[
  [-.5,-.34],[-.32,-.5],[.23,-.5],[.5,-.28],[.5,.25],[.31,.5],[-.34,.5],[-.5,.29]])

// A segment rather than half an ellipse. Cole's engraving shows the
// soffit rising a few inches over the flat heads of the end lights.
export function segment(w,y,rise,steps=12){
  const r=(w*w/4+rise*rise)/(2*rise)
  return samples(steps,t=>{
    const x=(t-.5)*w
    return [x,y+rise-r+Math.sqrt(r*r-x*x)]
  })
}

export function leaf(model,id,p,w,top,paint=plaster){
  const f=model.elevation(id,p,{width:w,top,base:-.72})
  f.lining=paint
  f.reserve=facade(f,w,top,-.72,(x,y,z,a,b)=>{
    f.box(x,y,-.218,a,b,.436,brick)
    f.box(x,y,-.458,a,b,.044,paint)
  },.48)
  // Reserve the host only once. Keep the smaller measured light on
  // the elevation, independently of the width needed by the splay.
  f.cut=(x,y,width,height)=>f.reserve(x,y+.055,width+.56,height+.67)
  return f
}

// Square outside arrises, planted roll and hollow, deep cream segmental
// rear arch. The whole thickness of the host is cut, including the lining.
function sash(f,x,b,t,w,n,high){
  const u=placed(f,x,0,0,0),a=retain(u,'window-order'),r=w/2
  const h=t-b,step=w/n,rise=Math.min(.208,w*.106)
  function cut(d,arch){
    const left=-r-d,right=r+d
    const head=arch?segment(w+2*d,t+d-.032,rise):samples(12,v=>[left+v*(w+2*d),t+d])
    return [[left,b-d],...head,[right,b-d]]
  }
  wallOpening(u,{width:w+.56,base:b-.28,top:t+.39,depth:.48,front:brick,back:f.lining,
    endCaps:false,layers:[
      {depth:0,cut:cut(.086,false)},{depth:.108,cut:cut(0,false),colour:clay},
      {depth:.248,cut:cut(0,false),colour:stone},{depth:.48,cut:cut(.105,true),colour:ivory}]})
  const section=[[.085,-.004],[.111,.036],[.14,.046],[.148,.098],[.166,.119],[.193,.119],
    [.209,.096],[.207,.071],[.231,.066],[.231,-.006]]
  sweep(u,clay,[[-r,b-.066,0],[-r,t,0],[r,t,0],[r,b-.066,0]],
    section.map(([d,z])=>[-d,z]),{up:[0,0,1],closed:true,caps:true})
  a.box(0,b-.144,.012,w+.56,.217,.427,cill(mould))
  a.box(0,b-.132,-.38,w+.32,.116,.32,frame)
  a.box(0,t+.245,.041,w+.537,.07,.152,cill(mould))
  const transom=b+h*(high?.639:.596)
  for(let i=0;i<=n;i++){
    const v=-r+i*step,side=i===0||i===n
    a.box(v,b+h/2,-.162,side?.084:.125,h+.026,.231,clay)
    a.box(v,b+h/2,-.253,side?.076:.104,h+.044,.121,frame)
    if(!side)for(const k of sides)a.box(v+k*.036,b+h/2,-.042,.042,h+.044,.123,mould,pi/4)
  }
  a.box(0,transom,-.131,w,.142,.316,rail(clay))
  a.box(0,transom,-.282,w,.127,.098,rail(frame))
  for(const y of [t-.021,b+.022])a.box(0,y,-.179,w,.07,.153,rail(frame))
  // The stippled glass in Cole resolves into a border of small coloured
  // quarries and a red square at every other leading in the modern view.
  const pane=placed(u,0,-.064,0,0),draw=mouldings(u,185)
  for(let i=0;i<n;i++){
    const v=-r+(i+.5)*step,l=v-step/2+.059,right=v+step/2-.059
    clearPane(pane,v,b+h/2,step-.076,h)
    for(const [base,head] of [[b+.054,transom-.061],[transom+.062,t-.047]]){
      const height=head-base,rows=Math.round(height/.215)
      for(const d of sides)for(const trim of [.12,.29])
        a.box(v+d*step*trim,(head+base)/2,-.199,.012,height,.018,bar)
      for(let j=1;j<rows;j++){
        const y=base+j*height/rows
        a.box(v,y,-.201,right-l,.014,.02,bar)
        if(j%2===0)continue
        for(const k of [-1,0,1]){
          const e=v+k*step*.325,d=k?.04:.052,z=-.197
          draw(k?brass:shade,[e-d,y,z],[e,y+d,z],[e+d,y,z],[e,y-d,z])
        }
      }
    }
  }
}

export function lights(f,name,x,base,head,n,step=.784){
  const w=step*n
  // The glazier supplies both skins of this reserved piece of wall.
  f.opening({id:name,kind:'square',x,y:(base+head)/2,width:w,height:head-base,lights:n},()=>
    sash(f,x,base,head,w,n,base>5))
}

// Terracotta tiles beneath the windows. The listing records enrichment
// without a pattern. Use a modest pressed lozenge on a recessed ground.
export function diaper(f,x,n){
  const t=retain(f,'spandrel'),step=.354,w=n*step
  t.box(x,5.185,.02,w,.625,.093,shade)
  for(const side of sides)t.box(x+side*(w+.05)/2,5.185,.037,.067,.652,.131,mould)
  for(let i=0;i<n;i++){
    const u=x+step*(i+.5-n/2)
    t.box(u,5.185,.069,.322,.596,.064,clay)
    for(const s of sides)t.box(u,5.185+s*.137,.091,.174,.174,.062,mould,0,pi/4)
    t.box(u,5.185,.124,.103,.103,.04,shade,0,pi/4)
  }
}

export function dados(f,left,right){
  const mid=(left+right)/2,w=right-left,count=Math.max(1,Math.round(w/.54))
  for(let i=0;i<count;i++){
    const x=left+(i+.5)*w/count
    for(const [y,h] of [[.057,.782],[.839,.493]])
      panel(placed(f,x,-.511,pi,y),{width:w/count,height:h,style:'raised'})
  }
  const run=[[right,0,-.49],[left,0,-.49]]
  course(f,dark,run,profile(0,1.32).projection(.077).ovolo(.063,.056).fillet(.042).points,{range:185})
  f.box(mid,.079,-.562,w,.158,.153,oak)
  retain(f,'dado-rail').box(mid,.84,-.563,w,.07,.094,elm)
}

export function bands(m,plan){
  const lay=(y,col,points)=>course(m,reliefColour(col),plan.map(([x,z])=>[x,y,z]),points,
    {loop:true,caps:false,range:1200})
  const plinth=[[3.6,-10.273],...plan.slice(6),...plan.slice(0,6),[3.6,-7.105]]
  course(m,stone,plinth.map(([x,z])=>[x,.11,z]),profile(-.012).projection(.153).fillet(.236)
    .weather(.089,.1).astragal(.033).points,{range:1200})
  for(const y of [4.666,5.499])lay(y,clay,profile(-.014).projection(.064).cymaRecta(.088,.083)
    .fillet(.061).drip(.034,.018).weather(.113,.054).points)
}

// A deep cove carries the oversailing roof clear of the angled walls.
// Stop the section at the shoulders of the tall garden gable.
export function eaves(m,path,y){
  const rail=path.map(([x,z])=>[x,y,z])
  const run=(colour,section)=>course(m,colour,rail,section.points,{range:1600})
  run(clay,profile(-.08,-.523).projection(.16).astragal(.042).fillet(.046)
    .cavetto(.357,.283).fillet(.054).projection(.063).fillet(.084))
  run(shade,profile(-.09,.026).projection(.618).fillet(.075).weather(.036,.049))
  run(iron,profile(.412,.049).projection(.156).ovolo(.097,.096).fillet(.033).weather(.03,.015))
}
