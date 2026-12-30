import {Color} from 'three'
import {face,run,pitch,sides,iron,oak,gradedSill} from '../../architecture/range.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {section,archPath} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {dryWall} from './duckWalls.js'
import {openRange,slate,dress,store,apron} from './curbridgeRanges.js'

// The 25-inch plate labels the OLD meeting house on 85. OHC NM2/11
// dates rebuilding to 1901 and sale of the old chapel to 1908. The
// dated gable survives up Main Road at Geograph 3077834, SP 3329 0865.
// Curbridge & Lew PC, Parish Hall, confirms the change of use. Omit
// the residential additions around it and the later noticeboard etc.
const source='NM2/11, Geograph 3077834 (2012), EA 1m composite, Street View May 2025 (-17715,-2145 and -17725,-2150)'
const limestone=new Color('#cfbd9d'),cream=new Color('#e5ddc7')
const dark='#544334',chalk='#e3dbc3'

// A dressed arch within a rectangular hole in the coursed rubble. Both
// faces are open. The last splay is on the room side of the iron frame.
function arch(f,id,x,width,sill,head,rise,columns,pointed=false){
  const base=sill-(columns?.126:0),top=head+.169,w=width+.36
  const cut=d=>openingContour({sill,width:width+2*d,head:head+d,rise:rise+d,pointed,steps:9})
  const q=face(f,x,0),outline=cut(0)
  f.aperture({x,width:w,base,top,through:!columns})
  f.part(id,{kind:columns?'window':'entrance',x,y:(head+sill)/2,width,height:head-sill,rise,depth:.41})
  wallOpening(q,{width:w,base,top,depth:.41,front:limestone,layers:[
    {depth:0,cut:cut(.042)},{depth:.056,cut:outline},{depth:.217,cut:outline},
    {depth:.41,cut:cut(.094)}
  ]})
  const draw=mouldings(q,180)
  section(outline,[[-.021,-.136],[-.021,-.102],[.021,-.102],[.021,-.147]],
    (...p)=>draw(cream,...p))
  if(columns){
    // Seat the sheet inside the two identical orders of the reveal.
    // Expose the glazing bars to both the street and the pews.
    clearPane(q,0,(sill+head)/2,width,head-sill)
    const lead=new Color('#434640')
    function bar(a,b){
      section([a,b],[[-.013,-.155],[-.013,-.102],[.013,-.102],[.013,-.155],[-.013,-.155]],
        (...p)=>draw(lead,...p))
    }
    for(let i=1;i<columns;i++){
      const u=width*(i/columns-.5)
      const j=outline.findIndex(([v])=>v>=u)
      const [a,b]=outline[j-1],[c,d]=outline[j]
      bar([u,sill],[u,b+(d-b)*(u-a)/(c-a)])
    }
    for(let i=1;i<=5;i++){
      const y=sill+i*(head-rise-sill)/5
      bar([-width/2,y],[width/2,y])
    }
    q.box(0,base+.052,.009,w+.06,.102,.24,dress)
    if(pointed)for(const k of sides){
      const arc=archPath(k*width/4,head-rise-.028,width/4,.22,false,6)
      section(arc,[[-.012,-.132],[-.012,-.095],[.012,-.095],[.012,-.132]],(...p)=>draw(cream,...p))
    }
  }else{
    const spring=head-rise,wood=new Color(dark),trace=stoneTrace(draw)
    // The fixed tympanum stays behind the stop when the boarded leaf turns.
    trace.plane(wood,-.132,outline.slice(1,-1))
    section(outline,[[-.064,-.15],[-.064,-.074],[-.039,-.052],[0,-.052],[0,-.15]],
      (...p)=>draw(wood,...p))
    q.box(0,(spring+sill)/2,-.116,width-.105,spring-sill,.058,{door:dark,kind:'boarded',walkThrough:'left'})
    q.box(0,sill-.086,-.163,width+.2,.17,.67,dress)
  }
}

function barge(g,eaves,rise){
  const draw=mouldings(g,105),r=g.w/2+.14
  for(const k of sides){
    const n=6
    // Pierced, scalloped barge with a small drop at the foot of each wave.
    const p=(t,h,z)=>[k*r*t,eaves+rise+.085-(rise+.12)*t-h,z]
    let last
    for(let i=0;i<=n*8;i++){
      const t=i/(n*8),drop=.222+.062*Math.cos(t*n*Math.PI*2)
      const a=p(t,0,.128),b=p(t,drop,.128),c=p(t,drop,.054)
      if(last){
        draw(cream,last[0],last[1],b,a)
        draw(cream,last[1],last[2],c,b)
      }
      if(!(i%8)&&i)g.cyl(...p(t-.014,.182,.133),.023,.023,.014,iron,8,0,Math.PI/2)
      last=[a,b,c]
    }
    g.beam(0,eaves+rise,.075,k*r,eaves-.12,.075,.13,chalk)
  }
  g.cyl(0,eaves+rise+.16,0,.043,.094,.29,'#9d5637',8)
  g.ball(0,eaves+rise+.324,0,.076,.088,.076,'#995239')
}

export function curbridgeChapel(){
  // Slope and ends follow the surveyed 38.55 degree ridge. The high
  // gable slit, arched date panel and unlike widths of the two lights
  // are visible from the road. The far side and pew layout are estimates.
  const s=run(-17707.86,-2148.22,-17698.93,-2159.47),eaves=3.68,rise=2.91,d=6.9
  const hall=openRange(s,'curbridge/chapel',d,eaves,rise,source,
    'Rear, secondary glazing, railings and seating inferred. No modern hall fittings.',
    (f,{width})=>pitch(f,0,eaves,-d/2,width+.08,d,rise,slate,undefined,[]),0,slate)
  const g=hall.ends[-1],level=gradedSill(g,0,1.14)
  arch(g,'chapel-entry',0,1.075,level,2.69,.459,0,true)
  arch(g,'west-light',-1.867,.655,1.264,3.214,.354,2)
  arch(g,'east-light',1.875,.912,1.264,3.214,.354,3)
  g.opening({id:'loft',kind:'fixed',x:0,y:5.33,width:.295,height:.537,lights:1,rows:2})
  for(const k of sides){
    g.box(k*.204,5.33,.006,.118,.606,.151,dress)
    g.box(0,5.33+k*.34,.019,.636,.117,.211,dress)
  }
  g.box(0,4.107,.028,1.04,.788,.17,dress)
  const draw=mouldings(g,160)
  section(archPath(0,4.015,.457,.367,false),[[0,.11],[0,.168],[.041,.162],[.068,.121],[.068,.096]],
    (...p)=>draw(limestone,...p))
  g.sign('1902',0,4.071,.122,.548,.209,'#d5c5a7','#874634')
  for(const k of sides){
    const end=hall.ends[k]
    barge(end,eaves,rise)
    for(let i=0;i<13;i++)for(const side of sides){
      const w=i%2?.29:.437
      end.box(side*(d-w)/2,.14+i*.278,.001,w,.27,.063,dress)
      s.box(k*(s.w/2-.139),.14+i*.278,side>0?.006:-d-.006,.277,.27,.049,dress)
    }
  }
  for(const f of [hall.front,hall.rear]){
    for(const [i,x] of [-4.89,0,4.89].entries())arch(f,'aisle-'+i,x,.921,1.29,3.159,.427,3,true)
    f.box(0,3.601,.107,s.w+.22,.112,.144,iron)
  }
  hall.finish()
  for(const x of [-4.89,0,4.89]){
    s.box(x,eaves-.11,-d/2,.172,.186,d-.48,dark)
    for(const k of sides)s.beam(x,eaves-.08,-d/2+k*3.23,x,eaves+rise-.135,-d/2,.142,dark)
  }
  parcel([[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]].map(([u,v])=>s.survey(u*s.w,-d/2+v*d)),{...gravel,colour:'#866e54',priority:21})
  for(const k of sides){
    for(let i=0;i<8;i++){
      const x=-4.65+i*1.058
      s.box(x,level+.421,-d/2+k*1.679,.391,.068,1.97,oak)
      s.box(x-.171,level+.633,-d/2+k*1.679,.069,.577,1.97,dark,0,.094)
      for(const v of [.77,2.58])s.box(x,level+.316,-d/2+k*v,.48,.639,.063,oak)
    }
    s.obstacle(-.948,-d/2+k*1.679,7.96,1.97)
  }
  s.box(5.68,level+.107,-d/2,1.71,.218,4.8,'#836749')
  s.box(5.26,level+.679,-d/2,.74,.95,1.37,dark)
  s.box(5.26,level+1.165,-d/2,.856,.094,1.492,oak)
  s.obstacle(5.26,-d/2,.74,1.37)
  parcel([[-4.19,4.2],[4.19,4.2],[4.19,-15],[-4.19,-15]].map(p=>g.survey(...p)),gravel)
  const rail=mouldings(g,95),wrought=new Color(iron)
  for(const k of sides){
    dryWall([g.survey(k*4.24,-14.6),g.survey(k*4.24,4.2)],1.12)
    for(const y of [.198,.948])g.box(k*2.55,y,4.2,3.32,.041,.055,iron)
    for(let i=0;i<23;i++){
      const x=k*(.932+i*.148)
      // Square bars and the forged heads share a single batch at the
      // road. Keep the arris legible from either end of the forecourt.
      for(const [dx,dz] of [[.016,.016],[.016,-.016]]){
        const p=(h,t)=>[x+dx*t,h,4.2+dz*t]
        rail(wrought,p(.017,-1),p(.017,1),p(1.112,1),p(1.112,-1))
        rail(wrought,p(1.108,-2.4),p(1.108,2.4),p(1.209,0))
      }
    }
    g.obstacle(k*2.55,4.2,3.32,.086)
    g.box(k*.842,.56,4.2,.094,1.35,.094,iron)
    g.ball(k*.842,1.273,4.2,.082,.082,.082,iron)
  }
  path([g.survey(0,.18),g.survey(0,7.7)],1.78,apron)
  // Small earlier shell retained unlettered. Its use and demolition
  // date after sale are unknown. Keep the plot 85 return off the road.
  const old=store('former-chapel',[-17617.9,-2028.5,-17612.15,-2026.4],7.72,3.04,2.08,[[0,1.09]],[],slate)
  for(const f of [old.g[1],old.g[-1]])for(const x of [-1.97,1.97])
    f.opening({id:'high-'+x,kind:'fixed',x,y:1.931,width:.78,height:1.19,lights:2,rows:3})
  dryWall([[-17619.6,-2035.4],[-17609,-2032.2],[-17609.8,-2029.3]],.98)
}
