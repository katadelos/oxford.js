import {Color} from 'three'
import {mobile} from '../core/device.js'
import {face,pi,sides} from '../architecture/range.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {ash,pale,honey} from './schoolsFabric.js'
import {deck,libraryLevel,stairBase} from './libraryPlan.js'

const oak='#69412c',dark='#41271d',light='#89583a',endGrain='#573321'
const turn=new Color(oak)

// RCHME, Staircase, SW Angle. The square stock remains above and below
// the barley twist. The bottom bead and the neck are turned, not twisted.
function twist(g){
  const n=mobile?7:12
  const square=(y,r,t)=>samples(4,u=>{
    const a=(u+t*.75)*2*pi+pi/4
    return [r*Math.cos(a),y,r*Math.sin(a)]
  },true)
  const rings=samples(n,(t,i)=>square(.263+t*.495,i===0||i===n?.029:.048,t))
  rings.unshift(square(.066,.045,0),square(.198,.045,0),square(.226,.06,0))
  rings.push(square(.779,.045,1),square(.876,.045,1))
  loft(g,turn,rings,{smooth:false,range:24})
}

// The blind work in the SW stair photograph belongs to the earlier
// Arts End front. Follow its 65 mm relief and the Schools string levels.
function stairWall(f){
  const pitch=.405,r=pitch/2,heads=[],stone=new Color(honey)
  for(const [lo,hi] of [[1.52,4.95],[4.95,8.37]]){
    const bottom=lo+.061,top=hi-.081
    for(let i=-5;i<=5;i++){
      f.box(i*pitch,(bottom+top-.32)/2,.029,.049,top-.32-bottom,.072,honey)
      if(i<5)heads.push({x:(i+.5)*pitch,y:top})
    }
    f.box(0,lo,.059,4.162,.14,.155,pale)
  }
  repeatRelief(f,heads,g=>{
    const draw=mouldings(g,24),cut=cuspedHead(0,-.32,r-.024,.29)
    stoneTrace(draw).plane(stone,.065,[...cut,[r,-.32],[r,0],[-r,0],[-r,-.32]])
    for(let i=1;i<cut.length;i++){
      const a=cut[i-1],b=cut[i]
      draw(stone,[...a,.065],[...b,.065],[...b,0],[...a,0])
    }
  })
}

// A. Clark, A Bodleian Guide for Visitors (1906), pp.33–35. Thirteen
// flights of five, closed Anatomy door after seven, resting places on the
// ledges. RCHME upper & lower plans. Opposite hand and count at the back
// stair inferred. Keep one full 20-riser circuit between column bearings.
export function libraryStairs(f,k){
  const base=k<0?0:stairBase,rise=(libraryLevel-base)/65
  const spindle=[],well=12.25,outer=13.61
  const corners=[[5.25,well,6.72,10.745],[3.05,well,1.51,10.745],
    [3.05,outer,1.51,14.94],[5.25,outer,6.72,14.94]]
  const at=i=>base+5*i*rise
  function landing(x,z,u,v,y){
    f.box((x+u)/2,y-.076,k*(z+v)/2,Math.abs(x-u),.152,Math.abs(z-v),oak)
  }
  function post(x,z,y,column){
    const g=face(f,x,k*z)
    g.box(0,y+.396,0,.17,1.21,.17,endGrain)
    for(const h of [.122,.837,.988])g.box(0,y+h,0,.221,.068,.221,light)
    if(column){
      const top=y+20*rise-.19
      revolve(g,turn,[[y+1,.102],[y+1.061,.102],[y+1.088,.073],[y+1.13,.089],
        [y+1.17,.081],[top-.134,.062],[top-.095,.078],[top-.05,.076],[top,.118]],
      {steps:9,range:24})
    }else g.ball(0,y+1.104,0,.087,.111,.087,light)
  }
  // Faces along a flight have local +x up, ±z out from the well.
  for(let i=0;i<=13;i++){
    const [x,z,u,v]=corners[i%4],y=at(i)
    landing(x,z,u,v,y)
    const dx=Math.sign(u-x),dz=Math.sign(v-z)
    const l=x+dx*.329,r=u-dx*.255,a=z+dz*.329,b=v-dz*.24
    deck(l,k*a,r,k*b,y)
    // An L at each landing returns around the 17 cm newel and meets the
    // full width of the next tread. Avoid a diagonal shortcut through it.
    deck(l,k*z,r,k*a,y)
    deck(x,k*a,l,k*b,y)
    post(x,z,y,i<=9)
    if(i===13)break
    const [X,Z]=corners[(i+1)%4],length=Math.hypot(X-x,Z-z),run=length/5
    const g=face(f,x,k*z,Math.atan2(k*(z-Z),X-x))
    const width=k*(x===X?Math.abs(x-u):Math.abs(z-v))
    for(let j=0;j<5;j++){
      const t=j*run,h=y+(j+1)*rise
      g.box(t+run/2,h-rise/2-.005,width/2,run,rise+.01,Math.abs(width),oak)
      // The nosing faces down the flight. Its upper arris is the deck.
      g.box(t+.009,h-.022,width/2,.067,.044,Math.abs(width),light)
      const [sx,sz]=g.point(t+run/2,0)
      spindle.push({x:sx,z:sz,y:h-rise/2})
      deck(...g.point(t,k*.329),...g.point(t+run,width-k*.24),h)
    }
    const slope=at(i+1)-y
    g.box(length/2,y+slope/2-.134,width/2,Math.hypot(length,slope),.086,Math.abs(width),
      '#876047',0,Math.atan2(slope,length))
    // Continuous mitred handrail section dies into the square of the post.
    const path=h=>[[0,y+h,0],[length,y+h+slope,0]]
    course(g,turn,path(.85),[[-.051,0],[.051,0],[.051,.072],[.071,.089],
      [.068,.114],[.044,.127],[-.044,.127],[-.068,.114],[-.071,.089],[-.051,.072]],{range:24})
    course(g,turn,path(0),[[-.069,-.175],[.069,-.175],[.069,-.143],[.048,-.126],
      [.048,.022],[.072,.056],[.072,.088],[-.072,.088],[-.072,.046],[-.055,.029]],{range:24})
  }
  repeatRelief(f,spindle,twist)
  // Entry under the last flight of the first circuit. A turn here gives
  // a clear view up the first five treads before stepping onto them.
  landing(5.25,well,6.72,13.32,base)
  landing(6.72,11.52,7.52,13.32,base)
  deck(5.579,k*11.8,7.52,k*13,base)
  landing(.37,10.58,1.51,12.15,libraryLevel)
  deck(.12,k*10.995,1.83,k*11.735,libraryLevel)
  f.box(4.115,11.34,k*12.84,5.21,.27,4.21,oak)
  stairWall(face(f,1.51,k*12.84,pi/2))
  for(const i of [2,6,10]){
    f.box(2.25,at(i)+.419,k*14.805,1.34,.074,.266,light)
    f.box(2.25,at(i)+.205,k*14.862,1.24,.41,.152,dark)
  }
  if(k>0){
    const g=face(f,5.973,14.94,pi),y=at(7)
    g.box(0,y+1.076,.055,1.11,2.152,.111,dark)
    for(const j of sides){
      g.box(j*.586,y+1.1,.092,.092,2.2,.184,oak)
      for(let i=0;i<3;i++)g.box(j*.24,y+.37+i*.691,.114,.409,.598,.049,oak)
    }
    g.box(0,y+2.21,.09,1.31,.116,.195,light)
    g.ball(.415,y+1.05,.178,.044,.044,.058,'#b38c50')
  }
  // Square heads and nail-studded panelled leaves folded into the
  // thickness of the reveal. The inner baize faces the reader.
  const top=face(f,.37,k*11.365,-pi/2)
  top.box(0,10.531,-.57,1.57,.638,1.14,ash)
  for(const g of [top,face(top,0,-1.14,pi)]){
    for(const a of sides)g.box(a*.812,9.111,.065,.145,2.222,.206,pale)
    g.box(0,10.243,.068,1.79,.147,.212,pale)
    g.box(0,10.352,.082,1.872,.075,.258,ash)
  }
  for(const a of sides){
    const leaf=face(top,a*.691,-.56,-a*pi/2)
    leaf.box(0,9.078,0,1.055,2.156,.088,dark)
    for(let i=0;i<3;i++){
      leaf.box(0,8.38+i*.699,.056,.883,.585,.045,oak)
      for(const j of sides)leaf.ball(j*.427,8.38+i*.699,.084,.023,.023,.019,pale)
    }
    leaf.box(-a*.49,9.078,.084,.071,2.117,.08,'#33453a')
  }
}
