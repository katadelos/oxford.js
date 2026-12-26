import {Color} from 'three'
import {libraryRidge} from './corpusGarden.js'
import {abuttingPassage} from '../architecture/mitredRange.js'
import {building} from '../architecture/building.js'
import {face,groundLevel,pitch,pi,sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {material} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {keyedSurround} from '../architecture/hood.js'
import {carving} from '../architecture/ornament/relief.js'
import {lantern} from './balliolRoofs.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {battlement,gothicOrder} from '../architecture/gothic/orders.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {vaultedWalk} from '../architecture/masonry/cloister.js'
import {entablature,pediment} from '../architecture/classical/portico.js'
import {balustrade} from '../architecture/circulation/stairs.js'
import {facingDepth} from '../core/facade.js'
import {parcel} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'

const wall=material('weatheredAshlar','#c4b08f'),cream='#dccaa6',edge='#a38f72'
const lead=material('lead','#747878'),dress=material('ashlar',cream)
const os='OS 25-inch, SP 516 060. '
const walkSource=os+'OHC POX0112918 and POX0112929, 1909, west return and passage. NHLE 1046712, before the 1962 rebuilding.'
const gardenSource=os+'POX0091405 (1878), POX0251041 (1890s), POX0089537 (1908), POX0112929 (1909). Hollis engravings POX0112522 and POX0112578. NHLE 1046713.'
const base=-1.4

// Preserve the surveyed ridge ends. Each shell has a single cut through
// skins, backing and collision below the lintel. Ends close between skins.
function range(s,id,from,to,depth,eaves,source,inferred,pass,neighbours){
  const [x,z]=from,[X,Z]=to
  const width=Math.hypot(X-x,Z-z),half=width/2
  const centre=face(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  const f=face(centre,0,depth/2)
  const joint=neighbours&&abuttingPassage(centre,{...neighbours,...pass,from,to,depth,eaves,base,wall})
  const b=building(f,{outline:joint?.outline,id:'corpus-christi/'+id,period:1908,width,depth,eaves,source,inferred,wall,base,
    joins:id==='chapel-link'?[{to:'corpus-christi/chapel',axis:true}]:undefined})
  const d=depth-2*facingDepth
  const [front,rear]=[f,face(f,0,-depth,pi)].map((plane,i)=>
    b.elevation(i?'rear':'front',joint?joint.skin(plane,i?-1:1):plane,{skin:!joint}))
  const ends=joint?[]:sides.map(k=>b.elevation(k<0?'left':'right',face(f,k*half,-depth/2,k*pi/2),{skin:true,width:d}))
  const radius=pass?pass.width/2:0
  const axis=pass?.x??0
  if(!joint)for(const k of sides){
    const cheek=half-radius-k*axis,u=axis+k*(radius+cheek/2)
    centre.block(u,0,cheek,depth)
    centre.box(u-k*facingDepth/2,(eaves+base)/2,0,cheek-facingDepth,eaves-base,d,wall)
  }
  if(pass){
    if(!joint)centre.box(axis,(pass.height+eaves)/2,0,pass.width,eaves-pass.height,d,wall)
    if(pass.spring)portals({stone:'#cbb697',trim:cream})(front,{id:'passage',depth,...pass,cut:true,rear,exit:'passage'})
    else for(const g of [front,rear]){
      const x=g===front?axis:-axis
      g.aperture({x,width:pass.width,top:pass.height})
      g.part('passage',{kind:'passage',...pass,x,y:pass.height/2,depth})
    }
  }
  return {front,rear,ends,centre,width,depth,eaves}
}

function sash(f,id,x,y,width,height,rows){
  f.opening({id,kind:'sash',x,y,width,height,rows,lights:3,trim:material('paint','#716450')})
  for(const k of sides)f.box(x+k*(width/2+.068),y,.023,.14,height+.15,.135,dress)
  f.box(x,y-height/2-.06,.06,width+.4,.12,.27,dress)
  f.box(x,y+height/2+.073,.033,width+.286,.15,.159,dress)
}

function chapel(s){
  const [from,previous]=libraryRidge,to=[624.56,460.31],next=[649.42,460.13]
  const passage={width:2.51,height:2.97,spring:2.48}
  const link=range(s,'chapel-link',from,to,9.28,7.62,
    os+'POX0112776, 1908. Crossed passage between library and chapel. Visitor’s Guide to Oxford, IA visitorsguidetoo00oxforich p.54, gallery.',
    'Gallery lights, pointed head, rise and vault section.',passage,{previous,next})
  const order=gothicOrder(s,{stone:'#cbbb9b',trim:cream,edge,style:'perpendicular'})
  for(const f of [link.front,link.rear]){
    stoneLight(f,'gallery',0,5.55,1.19,1.89,2,0)
    f.box(0,6.57,.054,1.43,.1,.22,cream)
    f.box(0,3.26,.012,f.w,.126,.31,cream)
    battlement(f,{from:[-f.w/2,7.61],to:[f.w/2,7.61],count:3,low:.48,high:1.18,stone:wall,trim:cream})
  }
  pitch(link.centre,0,7.62,0,link.width,link.depth,3.07,material('slate','#827665'),wall,[])

  // The external walk hides the feet of the chapel lights. The east
  // opening was already blocked for the altarpiece (Fowler pp.45–46).
  // Payne's glass dates to 1931 (College Hall and Chapel leaflet p.2).
  const c=range(s,'chapel',to,next,9.64,8.85,
    os+'Fowler, Corpus Christi pp.45–46. NHLE 1198987. BLB 131916 and Cliveden Conservation Chapel 008, lateral lights.',
    'Four choir stations each side, blind east end, leading, ante-chapel and roof pitch.')
  pitch(c.centre,0,c.eaves,0,c.width,c.depth,2.65,material('slate','#65666a'),wall)
  for(const g of [c.front,c.rear]){
    const sign=g===c.front?1:-1
    for(const [i,u] of [-5.03,-.17,4.67,9.53].entries()){
      const x=sign*u,sill=3.5
      order.window(g,{id:'choir-'+i,x,sill,width:2.68,height:4.47,rise:1.02,
        glass:'#455155',pitch:.26,jamb:.13,mullion:.128,design:{lights:Array(3).fill({rise:.4,cusps:3})}})
      order.label(g,{x,spring:6.95,width:2.98,rise:1.18,drop:.22})
      g.box(x,sill-.076,.03,3.15,.153,.33,dress)
    }
    g.opening({id:'ante-chapel',kind:'square',x:-9.94*sign,y:5.97,width:1.7,height:2.52,lights:2})
    g.box(0,8.68,.034,g.w,.21,.41,dress)
    if(g===c.rear)order.buttresses(g,{axes:[-7.14,-2.25,2.58,7.46],
      stages:[{top:3.62,width:.76,depth:.55},{top:7.96,width:.58,depth:.35}]})
  }
  // Bell openings and finials break the ridge behind the library
  // in POX0113037. The belfry foot lies behind the crest.
  const bell=face(c.centre,-8.68,0)
  bell.cyl(0,11.41,0,.96,1.01,1.82,wall,8)
  lantern(bell,12.32,.94,.53,{open:true})
  for(const k of sides)for(const t of sides){
    bell.cyl(k*.69,14.18,t*.69,.039,.128,.86,cream,8)
    bell.ball(k*.69,14.61,t*.69,.067,.083,.067,cream)
  }
  const east=c.ends[1]
  order.label(east,{spring:6.43,width:4.64,rise:2.79,drop:.27})
  for(const k of sides)east.box(2.24*k,5.23,.032,.21,2.4,.22,dress)
  east.box(0,4.04,0,4.77,.18,.38,dress)
  order.finish()
  return {chapelFace:c.front,jamb:link.front.survey(passage.width/2,0)}
}

// Diagonal joints in POX0112929. Halve a flag where it meets the
// straight perimeter. Every arris follows the ground under the walk.
function paving(g,left,top,width,depth,n,m){
  const draw=mouldings(g,155),dx=width/n,dz=depth/m
  const colour=new Color('#bfaf98')
  for(let i=0;i<=2*n;i++)for(let j=i%2;j<=2*m;j+=2){
    const slab=[]
    for(const [u,v] of [[-1,0],[0,1],[1,0],[0,-1]]){
      if(i+u<0||i+u>2*n||j+v<0||j+v>2*m)continue
      const x=left+dx*(i+u*.978)/2,z=top+dz*(j+v*.978)/2
      slab.push([x,groundLevel(g,x,z)+.046,z])
    }
    if(slab.length>=3)draw(colour,...slab)
  }
}

function cloister({chapelFace,jamb}){
  // POX0112918 looks west. Two arches turn the corner below the
  // Fellows sash. POX0112929 looks east, windows on the right. Keep
  // the west corner free behind the pier for the late turn from Front Quad.
  const length=28.22,depth=2.54,top=3.81
  const f=face(chapelFace,-1.53,depth)
  const b=building(f,{id:'corpus-christi/cloister',period:1908,width:length,depth,eaves:top,
    wall,source:walkSource,inferred:'Nine longitudinal bays, memorial sizes and vault heights. No invented inscriptions.'})
  const g=b.elevation('front',f)
  const spring=2.05,rise=1.13,section={spring,rise,top,pier:.61,leaf:.45,colour:wall,trim:cream}
  // Project the gallery jamb onto the new bearing. Even the widest
  // course on the respond must land beyond the 2.51 m through passage.
  const [a,b0]=f.survey(0,0),station=(jamb[0]-a)*Math.cos(f.yaw)-(jamb[1]-b0)*Math.sin(f.yaw)
  const start=-length/2,finish=length/2,turn=station+section.pier/2+.096,pitch=(finish-turn)/9
  const xs=[start,...Array.from({length:10},(_,i)=>turn+i*pitch)]
  // The two arms share the corner bay. The gallery and the opening
  // into the west range both discharge into it without a respond.
  const {cells,arcs}=vaultedWalk(g,{...section,xs,zs:[-depth,-section.leaf,2.18,4.81],
    runs:[{from:[0,0],to:[9,0]},{from:[0,0],to:[0,2]}],
    edge:({k,cell:{i,j}})=>j?['threshold','arcade','open','wall'][k]:
      k===0?'arcade':i?'wall':'open'})
  const west=b.elevation('west',face(f,turn+section.leaf,4.81/2,pi/2),{width:4.81})
  g.part('elbow',{kind:'vault',x:(start+turn)/2,y:top/2,z:-depth/2,width:turn-start,depth,height:top})
  // Let the flags follow the fall towards Merton Field.
  const outline=[[start,-depth],[finish,-depth],[finish,0],[turn+.45,0],[turn+.45,4.92],[start,4.92]]
  g.footprintPolygon(outline)
  parcel(outline.map(p=>g.survey(...p)),{colour:'#9d8a73',height:0,priority:21})
  paving(g,start,-depth,length,depth,33,3)
  paving(g,start,0,turn+.45-start,4.92,4,6)
  for(const {i,j,x,z,width,depth:d} of cells){
    g.box(x,top-.19,z,width,.38,d,wall)
    g.box(x,top+.035,z,width,.07,d,lead)
    // Shallow panels at the groin crowns, and alternate bosses.
    const panel=carving(g,{x,y:3.125,z,ceiling:true,colour:cream,range:110})
    panel.tube([[-.49,-.445,0],[.49,-.445,0],[.49,.445,0],[-.49,.445,0]],.044,{loop:true})
    if(i%2)panel.oval(0,0,.014,.18,.18,.103)
    if(j||!i)continue
    const {l,r}=arcs.find(a=>a.a.id===i+',1'&&a.yaw===0)
    const axis=x+(l+r)/2
    g.part('arch-'+i,{kind:'passage',x:axis,y:(spring+rise)/2,height:spring+rise,spring,width:r-l,depth:section.leaf})
    pediment(g,{x:axis,y:3.52,z:.12,width:1.83,rise:.23,depth:.17,round:!!(i%2),colour:cream,stonework:'#ac9879'})
    g.box(axis,3.275,.054,.24,.37,.27,dress)
    const back=face(g,x,-depth)
    const h=i%3===0?1.19:.74
    back.box(0,1.68,.048,.91,h,.136,'#756b60')
    back.box(0,1.68,.127,.76,h-.14,.042,'#d1c8b4')
    back.box(0,1.68+h/2,.075,1,.084,.19,cream)
  }
  perimeter([west,g],{closed:false}).moulding({y:top,colour:dress,
    profile:[[-.19,-.09],[.13,-.09],[.17,-.051],[.212,-.025],[.212,.09],[-.19,.09]]})
  const order=gothicOrder(f,{stone:'#caba9a',trim:cream,edge})
  order.battlement(g,{from:[start,3.88],to:[finish,3.88],low:.3,high:.71,count:26,depth:.29})
  order.finish()
  ivy(g,[[xs[3],2.31,.19,.76,2.55],[xs[3],3.44,.21,2.84,.67],[xs[7],2.57,.2,.58,2.06]])
}

function returns(s){
  // The flat garden opening in POX0113037 aligns with the north walk.
  // Its dark interior leaves the position of the gate uncertain.
  const west=range(s,'cloister-west',[619.89,464.92],[620.12,474.3],2.89,3.84,
    walkSource+' POX0113037, 1908, Garden Quad.',
    'Garden opening assumed accessible. Second door shut.',{x:-3.19,width:1.97,height:2.65})
  west.front.door({id:'garden-door',x:2.32,sill:.06,width:1.14,height:2.15,paint:'#554238',trim:cream,kind:'boarded'})
  for(const g of [west.front,west.rear]){
    g.box(0,3.7,.03,g.w,.13,.29,cream)
    g.box(0,4.14,0,g.w,.59,.33,wall)
    g.box(0,4.46,0,g.w,.11,.42,dress)
  }
  west.centre.box(0,3.87,0,west.width,.084,west.depth,lead)
  const turn=range(s,'cloister-stair',[621.51,473.37],[623.95,473.31],2.04,3.84,
    walkSource,'Step in the west arm on the map. Upper stair arrangement uncertain.')
  sash(turn.ends[1],'stair',0,1.97,1.03,1.7,4)
  turn.centre.box(0,3.88,0,turn.width,.08,turn.depth,lead)
  const east=range(s,'cloister-east',[652.68,473.68],[652.75,466.67],6.05,7.19,
    os+'POX0112929, east end of the walk. NHLE 1046712.',
    'East arm openings, roof, wall against service yard and sash dimensions.')
  pitch(east.centre,0,7.19,0,east.width,east.depth,1.55,lead,wall)
  for(const f of [east.front,east.rear]){
    f.box(0,7.05,.045,f.w,.17,.37,dress)
    for(const x of [-1.73,1.73]){
      sash(f,'upper-'+x,x,5.22,1.26,1.83,4)
      if(x<0&&f===east.rear)
        f.door({id:'walk-door',x:-1.55,sill:.06,width:1.16,height:2.24,paint:'#49372d',trim:cream,kind:'panelled'})
      else sash(f,'lower-'+x,x,1.92,1.26,2.09,5)
    }
  }
}

// 4 | 3 | 4 under a balustrade. POX0251041 gives four hoods to the
// right of the order. POX0089537 shows their plain upper aprons and
// a narrower band set over the attic sash. The cloister face is plainer.
function fellows(s){
  const {front,rear,ends,centre,width,depth}=range(s,'fellows',[618.93,478.83],[655.71,478.24],9.28,12.74,
    gardenSource,'Folded gate leaves, north stair doors, roof deck and stack positions estimated.',
    {width:2.39,height:3.29})
  const bays=[-16.21,-12.94,-9.67,-6.4,-3.26,0,3.26,6.4,9.67,12.94,16.21]
  for(const f of [front,rear,...ends]){
    const garden=f===front,end=ends.includes(f),west=f===ends[0],count=west?4:end?3:11
    const axes=west?[-3.31,-1.12,1.03,3.28]:end?[-2.23,2.23]:bays
    f.box(0,4.36,.064,f.w,.236,.32,dress)
    if(end)f.box(0,.38,0,f.w,.17,.29,wall)
    else for(const k of sides){
      const run=f.w/2-1.195
      f.box(k*(1.195+run/2),.38,0,run,.17,.29,wall)
    }
    for(const [i,x] of axes.entries()){
      // The outer bays at ground level are behind the cross wings.
      if(x!==0&&!(f===rear&&Math.abs(x)>12)){
        if(f===rear&&Math.abs(x)===9.67)
          f.door({id:'stair-'+i,x,sill:.07,width:1.35,height:2.84,kind:'panelled',paint:'#443429',trim:cream})
        else if(garden){
          f.opening({id:'ground-'+i,x,y:2.23,width:1.42,height:2.42,kind:'segmental',rise:.175,
            lights:3,bars:0,rows:5,trim:material('paint','#736653')})
          keyedSurround(f,{x,base:1.02,width:1.42,spring:3.265,rise:.175,thickness:.14,colour:cream})
        }else sash(f,'ground-'+i,x,west&&x>0?2.34:2.16,west?1.18:1.37,2.14,5)
      }
      if(f===rear&&x< -14)continue
      sash(f,'principal-'+i,x,6.72,west?1.25:1.46,2.76,6)
      sash(f,'attic-'+i,x,10.42,west?1.22:1.39,1.8,4)
      if(garden||end){
        f.box(x,8.34,.104,1.99,.144,.314,dress)
        f.box(x,8.455,.138,2.09,.09,.38,cream)
        f.box(x,9.24,.023,1.22,.31,.139,wall)
        f.box(x,9.08,.066,1.44,.104,.191,dress)
      }
    }
    const r=f.w/2
    entablature(f,{width:f.w,y:11.96,depth:.11,height:.78,colour:cream})
    f.box(0,12.78,-.082,f.w,.144,.48,lead)
    for(let i=0;i<=count;i++){
      const x=(i/count-.5)*(f.w-.43)
      if(garden&&Math.abs(x)<4.6)continue
      f.box(x,13.38,-.14,.45,1.11,.47,wall)
      f.box(x,13.98,-.14,.54,.13,.57,cream)
    }
    const rail=(a,b)=>balustrade(f,{path:[[a,12.85,-.14],[b,12.85,-.14]],height:1.07,spacing:.309,colour:cream})
    if(garden){
      rail(-r+.24,-4.96)
      rail(4.96,r-.24)
    }else rail(-r+.24,r-.24)
  }
  for(const x of [-4.96,-1.63,1.63,4.96]){
    front.box(x,8.2,.123,.682,7.57,.32,dress)
    for(const [y,w,h] of [[4.59,.94,.21],[4.77,.793,.15],[11.55,.75,.14],[11.76,.86,.29],[11.93,.99,.106]])
      front.box(x,y,.15,w,h,.42,cream)
  }
  entablature(front,{width:10.92,y:11.96,depth:.363,height:.78,colour:cream,dentils:.29})
  pediment(front,{width:11.22,y:12.91,z:.65,depth:.89,rise:2.21,colour:cream})
  front.part('pediment',{kind:'pediment',x:0,y:14.02,width:11.22,height:2.22})
  centre.box(0,12.79,0,width-.36,.14,depth-.36,lead)
  for(const x of [-15.64,-8.15,0,8.15,15.64]){
    centre.box(x,13.79,-.87,1.48,1.91,.88,wall)
    centre.box(x,14.72,-.87,1.69,.16,1.04,dress)
    for(const k of sides)centre.cyl(x+k*.33,15.11,-.87,.114,.157,.68,'#816450',9)
  }
  // A 1782 iron garden gate (NHLE 1046713). Fold both halves towards
  // the cloister inside the jambs, allowing light down the passage.
  for(const k of sides){
    front.box(k*1.32,1.62,.074,.235,3.44,.27,dress)
    const leaf=face(front,k*1.13,-.81,-k*pi/2)
    const bars=carving(leaf,{colour:'#30332f',range:220})
    for(const y of [.23,.81,2.24,2.41])bars.block(0,y,-.031,1.15,.047,.064)
    for(let i=-4;i<=4;i++)bars.block(i*.137,1.29,-.016,.027,2.31,.033)
  }
  // Hollis shows a radial fan above the leaves. Set its elliptical
  // crown into the head of the passage, below the deep keystone.
  const fan=carving(front,{colour:'#37352e',range:320,z:-.18})
  fan.block(0,2.47,-.04,2.39,.092,.08)
  const spoke=a=>[1.18*Math.cos(a),2.5+.76*Math.sin(a),0]
  fan.tube(Array.from({length:23},(_,j)=>spoke(j*pi/22)),.044)
  for(let j=1;j<10;j++)fan.tube([[0,2.5,0],spoke(j*pi/10)],.022)
  fan.oval(0,2.52,0,.153,.173,.063)
  front.box(0,3.44,.105,2.96,.29,.346,dress)
  front.box(0,3.72,.15,.36,.91,.35,cream)
  ivy(front,[[-7.62,4.13,.28,9.62,.88],[9.61,4.22,.27,12.56,.82],
    [-4.98,2.14,.26,1.31,3.72],[8.17,2.38,.23,1.51,3.98],[-10.93,6.29,.26,1.33,5.71]])
}

export function corpusChapel(ground){
  const s=ground.level(611.32,440.91)
  cloister(chapel(s))
  returns(s)
  fellows(s)
}
