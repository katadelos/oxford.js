import {retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,sides,pi} from '../architecture/range.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {mouldings} from '../architecture/nearby.js'
import {clearPane} from '../architecture/plateGlass.js'
import {archPath} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {runMoulding} from '../architecture/geometry/moulding.js'

const brass=material('brass','#b49353'),lead=material('lead','#524f49')
const cill=material('ashlar','#c4b69f'),reveal=material('wood','#493428')
const cream=material('paint','#e7dbbd'),oak=material('wood','#5e4432')
const bead=[[-.022,-.022],[.022,-.022],[.022,.008],[.014,.008],[.009,.019],
  [.004,.023],[-.005,.023],[-.019,.017],[-.022,.012]]
const putty=[[-.015,-.012],[.015,-.012],[.015,.003],[.009,.016],[.006,.022],[-.006,.022],[-.015,.003]]
const wire=samples(10,t=>[.009*Math.cos(2*pi*t),.009*Math.sin(2*pi*t)],true)
function bar(f,colour,rail,section=putty,loop=false){
  sweep(f,reliefColour(colour),rail,section,{range:185,up:[0,0,1],closed:true,loop})
}
function ring(f,colour,x,y,z,rx,ry){
  bar(f,colour,samples(28,t=>[x+rx*Math.cos(2*pi*t),y+ry*Math.sin(2*pi*t),z],true),wire,true)
}

// Heads follow one ellipse from the brick skin to the edge of the glass.
// A narrow timber hub receives the spokes so they don't pile up on the
// central joint. The rectangular door lights catch a pair of crossed bows.
function head(f,x,s,w,r,z,trim,wall,arched,count){
  const l=x-w/2,u=x+w/2
  if(arched){
    const curve=archPath(x,s,w/2,r,false,20),trace=stoneTrace(mouldings(f,320))
    const stone=reliefColour(wall)
    trace.plane(stone,0,[[l,s+r],...curve.slice(0,21)])
    trace.plane(stone,0,[[u,s+r],...curve.slice(20)])
    const draw=mouldings(f,320)
    for(let j=1;j<curve.length;j++){
      const a=curve[j-1],b=curve[j]
      draw(stone,[...a,0],[...b,0],[...b,z],[...a,z])
    }
    bar(f,trim,curve.map(p=>[...p,z]),bead)
    bar(f,trim,archPath(x,s,w*.127,r*.25,false).map(p=>[...p,z]),bead)
    for(let j=1;j<count;j++){
      const a=pi*j/count,v=w/2*Math.cos(a),h=r*Math.sin(a)
      bar(f,trim,[[x+.25*v,s+.25*h,z],[x+v,s+h,z]])
    }
  }else{
    bar(f,trim,[[l,s,z],[l,s+r,z],[u,s+r,z],[u,s,z]],bead)
    for(const k of sides){
      bar(f,trim,samples(18,t=>[x+k*w*(.5*Math.sin(t*pi/2)-.25),s+r*Math.cos(t*pi/2),z]))
      bar(f,trim,[[x+k*w*.376,s,z],[x+k*w*.376,s+r,z]])
    }
    ring(f,brass,x,s+r*.53,z,.078,Math.min(.1,r*.33))
  }
  f.box(x,s,z+.001,w+.04,.061,.077,trim)
}

// The sash actually slides in two grooves. The weight pockets, parting
// beads and inner lining continue below the raised lower rail. Furnishings
// are a reading of domestic use, not a record of the occupants' fabrics.
function furnishing(f,x,b,t,w,z,{drape,blind}){
  if(blind){
    const h=(t-b)*blind
    f.box(x,t-h/2,z,w-.061,h,.016,material('paint','#b8ad91'))
    f.box(x,t-h,z,w-.039,.036,.035,oak)
    f.box(x,t-h-.086,z,.006,.153,.006,cream)
    ring(f,brass,x,t-h-.187,z,.029,.029)
  }
  if(drape)for(const k of sides){
    const panels=[[0,.32],[.11,.264],[.33,.136],[.61,.261],[.93,.39],[1,.409]]
    loft(f,reliefColour(drape,'paint'),panels.map(([y,d])=>samples(25,q=>{
      const u=k===1?1-q:q,a=pi*8*u
      return [x+k*w*(.493-d*u),b+.026+(t-b-.061)*y+.012*Math.cos(a),z-.056+.037*Math.cos(a)]
    })),{closed:false,range:185})
    f.box(x+k*w*.421,b+.33*(t-b),z-.018,w*.145,.032,.038,brass)
  }
}

function casement(f,{x,y,width:w,height:h,lights,rows,trim,kind,rise},wall,detail){
  const g=retain(f,'window-lining'),b=y-h/2,t=b+h-rise
  const colour=material('paint',trim.tint??trim),a=w/2
  const deep=f.cut.leaf>.34,z=deep?-.144:-.055,back=deep?-.336:-.146
  const slider=kind==='sash',n=slider&&w>1.83?2:1
  const shadow=material('glass',detail.glass??(deep?'#292725':'#394547'))
  g.box(x,y,back,w-.002,h-.002,.016,shadow)
  if(deep)furnishing(g,x,b,t,w,-.229,detail)
  for(const k of sides){
    g.box(x+k*(a-.042),(t+b)/2,z-.023,.085,t-b,.125,slider?colour:reveal)
    g.box(x+k*(a-.073),(t+b)/2,z-.02,.019,t-b,.066,slider?oak:colour)
  }
  if(rise){
    head(g,x,t,w,rise,z,colour,wall,true,kind==='fan'?10:6)
    if(deep)clearPane(face(f,0,z+.124),x,t+rise/2,w,rise)
  }else g.box(x,t-.028,z-.022,w,.056,.12,colour)
  if(n===2){
    g.box(x,(t+b)/2,z-.015,.132,t-b,.154,colour)
    for(const k of sides)bar(f,colour,[[x+k*.039,b,z+.061],[x+k*.039,t,z+.061]],bead)
  }
  function leaf(u,width,low,high,d,columns,tiers){
    const w=width-.043,l=u-w/2,r=u+w/2,b=low+.021,t=high-.021
    bar(f,colour,[[l,b,d],[l,t,d],[r,t,d],[r,b,d]],bead,true)
    if(deep)clearPane(face(f,0,d+.126),u,(t+b)/2,w,t-b)
    if(detail.leaded){
      diamondQuarries(f,[[l,b],[l,t],[r,t],[r,b]],{pitch:.184,z:d+.001})
      for(const q of [.36,.72])g.box(u,b+(t-b)*q,d+.012,w,.025,.027,lead)
    }else{
      for(let i=1;i<columns;i++){
        const a=l+w*i/columns
        bar(f,colour,[[a,b,d],[a,t,d]],!slider&&kind==='fixed'?bead:putty)
      }
      for(let i=1;i<tiers;i++){
        const a=b+(t-b)*i/tiers
        bar(f,colour,[[l,a,d-.002],[r,a,d-.002]])
      }
    }
    g.box(u,low+.027,d-.008,width,.053,.053,colour)
  }
  if(slider){
    const pitch=(w-.15)/n
    for(let i=0;i<n;i++){
      const u=x+pitch*(i-(n-1)/2),v=pitch-(n===1?0:.065)
      const lift=i?0:detail.lift??0,m=(t+b)/2,d=z-.048
      leaf(u,v,m-.022,t-.035,z,lights/n,Math.ceil(rows/2))
      leaf(u,v,b+.035+lift,m+.017+lift,d,lights/n,Math.floor(rows/2))
      for(const k of sides){
        const side=u+k*(v/2-.022)
        g.box(side,m-.04,z,.039,.091,.042,colour)
        g.ball(side,m-.083,z,.02,.023,.021,colour)
        if(lift)g.box(side,b+lift/2,z-.012,.011,lift,.012,cream)
        const p=u+k*v*.29,y=b+lift+.096
        g.box(p,y-.016,d+.023,.092,.046,.021,brass)
        bar(g,brass,[[p-.033,y,d+.023],[p-.033,y+.015,d+.05],
          [p+.033,y+.015,d+.05],[p+.033,y,d+.023]],wire)
      }
      g.box(u,m+lift+.021,d+.008,.099,.033,.061,brass)
      g.ball(u+.024,m+lift+.046,d+.027,.037,.012,.018,brass)
    }
  }else if(detail.slide){
    const v=(w-.111)/2
    for(const k of sides)
      leaf(x+k*(v-.036)/2,v,b+.023,t-.024,z-.024*(1+k),lights/2,rows)
    g.box(x+.027,(b+t)/2,z+.028,.065,.044,.019,brass)
  }else{
    leaf(x,w-.147,b+.019,t-.019,z,lights,rows-(rise?1:0))
    if(kind==='casement')for(const k of sides){
      for(const q of [.17,.82])g.cyl(x+k*(a-.069),b+(t-b)*q,z+.025,.013,.013,.116,lead,8)
    }
  }
  runMoulding(f,{path:[[x-a-.067,b-.115,0],[x+a+.067,b-.115,0]],colour:cill,
    section:[[-.123,0],[.087,0],[.099,.019],[.119,.019],[.126,0],[.154,0],[.154,.068],
      [.142,.077],[.066,.089],[-.041,.124],[-.123,.124]]})
}
export function light(f,id,x,y,width,height,lights=3,kind='sash',rows=4,trim=cream,detail={}){
  f.opening({id,x,y,width,height,lights,kind,rows,trim},(item,wall)=>casement(f,item,wall,detail))
}

// The panel case and its matching transom sit inside a cut lobby.
// The outer doorposts, scraper, lamp and any masonry order belong to
// the individual house. A second step sits forward of the stone sill.
export function doorcase(f,x,width,height,{sill,paint,fan,round,setback,wall,id,paired,kind,trim}){
  const base=sill-.191,t=sill+height,top=t+fan,w=width+.242,depth=f.cut.leaf
  if(depth<setback+.125||!(f.aperture({part:id,x,width:w,base,top})<0))
    throw Error('Invalid lobby cut at '+id)
  const frame=face(f,x,-setback)
  const g=retain(frame,'doorcase'),colour=material('paint',trim.tint??trim)
  const p=material('paint',paint.tint??paint)
  g.box(0,base+.095,(setback+.119)/2,w,.19,setback+.169,cill)
  g.box(0,(top+sill)/2,-.125,w,top-sill,.021,reveal)
  for(const k of sides){
    const a=k*(width/2+.058)
    g.box(a,(top+sill)/2,-.061,.122,top-sill,.121,wall)
    g.box(a,sill+height/2,.018,.112,height,.094,colour)
    for(const j of [-1,0,1])bar(g,colour,[[a+j*.031,sill,.059],[a+j*.031,t,.059]],wire)
  }
  const z=-.064
  historicDoor(frame,{id:'leaves',head:'square',sill,width,height,paired,kind,paint:p,trim:colour,
    rows:paired?[.37,.48,.15]:[.29,.22,.49],columns:paired?1:2,z,
    profile:[[-.011,z-.014],[-.011,-.011],[.009,.019],[.039,.019],[.046,.042],[.082,.042],[.096,.022]]})
  if(fan){
    g.box(0,t+fan/2,z-.032,width,fan,.026,material('glass','#364142'))
    head(g,0,t,width,fan,z,colour,wall,round,paired?10:8)
    runMoulding(g,{path:[[-w/2,t-.061,0],[w/2,t-.061,0]],colour,
      section:[[-.093,0],[.059,0],[.059,.033],[.076,.047],[.089,.051],[.089,.078],[-.093,.078]]})
  }
  if(kind==='panelled'&&!paired){
    const v=sill+.642*height
    g.ball(0,v,z+.034,.054,.077,.029,brass)
    ring(g,brass,0,v-.085,z+.083,.071,.088)
    g.ball(0,v-.169,z+.046,.023,.024,.039,brass)
    g.box(0,sill+.29*height,z+.027,.279,.083,.019,brass)
    g.box(0,sill+.29*height,z+.039,.224,.032,.01,reveal)
    g.box(0,sill+.29*height+.011,z+.054,.239,.028,.016,brass,0,0,-.27)
    g.ball(width/2+.058,sill+1.359,.102,.033,.033,.053,brass)
  }
  f.part(id,{kind:'entrance',x,y:(sill+top)/2,z:z-setback,width,height:top-sill,
    leaf:kind,leafHeight:height,sill,fanHeight:fan,paired,paint:p,trim:colour,depth:-setback})
  return t
}
