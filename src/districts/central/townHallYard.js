import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {face,groundLevel,pi,sides} from '../../architecture/range.js'
import {sill} from '../../architecture/classical/portico.js'
import {mouldings} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {collar,spear} from '../../architecture/craft/wrought.js'
import {timber} from '../../architecture/craft/timber.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {placed,retain} from '../../core/placement.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {channel,layPaving,pavingColours} from '../../survey/flagstones.js'

const rubble=material('rubble','#bbaa8b'),bed=material('weatheredAshlar','#ae9978')
const dress=material('ashlar','#cebd9b'),brick=material('brick','#8d513f')
const grey=material('slate','#655f56'),iron=material('iron','#343735')
const oak=material('wood','#6c4c35')
const coping=stockSection('town-hall/yard-coping',[
  [-.5,-.443],[-.48,-.5],[-.394,-.5],[-.394,-.438],[-.367,-.438],[-.367,-.5],
  [.367,-.5],[.367,-.438],[.394,-.438],[.394,-.5],[.48,-.5],[.5,-.443],[.5,.183],
  [.471,.246],[.303,.488],[-.303,.488],[-.471,.246],[-.5,.183]])(dress)
const bar=stockSection('town-hall/yard-rail',[
  [-.5,-.5],[.5,-.5],[.5,.244],[.338,.451],[.177,.5],[-.177,.5],[-.338,.451],[-.5,.244]])(iron)

// The 1898 revision leaves the site between the police stair and Ebor
// House blank. Hiller & Wilkinson, Oxoniensia LXII fig 1, pp 147,151:
// Victorian basement, about 2 m below Blue Boar Street in 1995, stair
// against the west wall. No level cart entrance. Use the low wall and
// ironwork seen farther along the street in Bellamy POX0110767 (1899)
// as an analogue only. The original enclosure is uncertain.
const source='OS city inset, Hiller & Wilkinson 1997 fig 1 and pp 147,151. Bellamy POX0110767 for local railing construction.'
const inferred='Court guard, stepped coping, yard paving and lean-to. Ground mesh conceals the cellar and descending steps.'

function pier(f,x,y){
  const g=face(f,x,-.194)
  g.box(0,y-.12,0,.464,1.234,.47,bed)
  g.box(0,y+1.012,0,.401,1.392,.408,dress)
  const courses=[[.269,.246],[.332,.246],[.377,.208],[.389,.208],[.401,.219],[.431,.219],
    [.441,.201],[1.523,.201],[1.537,.214],[1.553,.214],[1.563,.205],[1.645,.205],
    [1.704,.256],[1.725,.256],[1.736,.266],[1.821,.266],[1.831,.25],[1.913,.109]]
  loft(g,dress,courses.map(([h,r])=>[[-r,y+h,r],[r,y+h,r],[r,y+h,-r],[-r,y+h,-r]]),
    {smooth:false,caps:true})
  for(const h of [.743,1.086,1.429])g.box(0,y+h,0,.404,.006,.411,bed)
  g.obstacle(0,0,.47,.47)
}

// The shoe of each upright is leaded into the coping. The top flat
// runs through the staves and ends in a pair of short wall sockets.
function railing(g,l,r,y){
  const width=r-l-.402,x=(l+r)/2,n=Math.ceil(width/.132)
  g.box(x,y-.24,-.195,width+.038,1.468,.348,rubble)
  g.box(x,y+.524,-.195,width+.011,.142,.432,coping)
  for(const h of [.817,1.517]){
    g.box(x,y+h,-.18,width,.039,.049,bar)
    for(const k of sides){
      const u=x+k*(width/2-.031)
      g.box(u,y+h,-.18,.065,.068,.064,iron)
      g.cyl(u,y+h,-.147,.009,.011,.014,iron,8,0,pi/2)
    }
  }
  for(let i=1;i<n;i++){
    const u=x+width*(i/n-.5)
    g.box(u,y+1.101,-.18,.022,1.048,.022,iron)
    g.cyl(u,y+.594,-.18,.023,.028,.013,bed,12)
    collar(g,{x:u,y:y+1.591,z:-.18,r:.024,colour:iron})
    spear(g,{x:u,y:y+1.613,z:-.18,height:.112,colour:iron})
  }
}

function screen(f,w){
  const y=groundLevel(f,0,0)+.074
  const model=building(f,{id:'town-hall/yard',period:1911,source,inferred,width:w,depth:.395,
    base:y-.72,eaves:y+1.913,wall:rubble})
  const front=model.elevation('blue-boar',f)
  const g=retain(front,'area-guard')
  // Step the plinth at the piers while keeping the tops level.
  const end=w/2-.268
  for(let i=0;i<=4;i++){
    const x=(i/2-1)*end
    pier(front,x,y)
    if(i){
      const left=x-end/2
      railing(g,left,x,groundLevel(f,(left+x)/2,0)+.074)
      front.part('guard-'+i,{kind:'railing',x:(left+x)/2,y:y+1.12,width:end/2-.402,height:1.15})
    }
  }
  f.block(0,-.195,w,.39)
}

// Putty rather than a lead mesh over the small fixed lights. The iron
// grilles on the cell side sit clear of both glass and frame.
export function serviceLight(f,id,x,y,width,height,columns,rows,trim=iron){
  const tint=trim===iron?'#3e494d':'#465553'
  f.opening({id,x,y,width,height,lights:columns,rows,kind:'fixed',trim,
    glass:material('glass',tint),sill:bed},o=>{
    const g=retain(f,'service-light'),draw=mouldings(g,276),frame=reliefColour(trim)
    const left=x-width/2,right=x+width/2,b=y-height/2,t=y+height/2
    const l=left+.056,r=right-.056,low=b+.051,high=t-.051
    o.reveal=.134
    glazedLight(g,[[l,low],[l,high],[r,high],[r,low]],-.134,
      {glass:tint,device:'clear'},410)
    for(const k of sides){
      g.box(x+k*(width/2-.031),y,-.111,.062,height,.093,trim)
      g.box(x,y+k*(height/2-.029),-.112,width-.124,.058,.092,trim)
    }
    const bead=[[-.021,-.139],[-.021,-.132],[-.012,-.119],[-.012,-.099],
      [-.009,-.096],[.009,-.096],[.012,-.099],[.012,-.119],[.021,-.132],[.021,-.139]]
    for(let i=1;i<columns;i++){
      const u=l+(r-l)*i/columns
      section([[u,low],[u,high]],bead,(...p)=>draw(frame,...p))
    }
    for(let i=1;i<rows;i++){
      const v=low+(high-low)*i/rows
      for(let j=0;j<columns;j++){
        const u=l+(r-l)*j/columns
        section([[u+.006,v],[u+(r-l)/columns-.006,v]],bead,(...p)=>draw(frame,...p))
      }
    }
    sill(g,{x,y:b,width:width+.16,height:.109,projection:.102,colour:bed})
  })
}

// A thin return is marked along the east boundary behind Ebor House.
// The roof and boarded store below it are conjectural. Leave the whole
// court to its west and the access to Kemp Hall east of the return clear.
function store(f,w){
  const length=7.61,depth=2.18
  const s=face(f,w/2-depth,-11.64-length/2,-pi/2)
  const floor=groundLevel(s,0,.12),eaves=floor+2.87,rise=.985
  const model=building(s,{id:'town-hall/store',period:1911,source,inferred,width:length,
    depth,base:floor-.76,eaves,wall:brick,roof:{kind:'lean-to',rise,cover:grey}})
  s.block(0,-depth/2,length,depth)
  s.box(0,floor+1.055,-depth/2-.08,length,3.63,depth-.16,brick)
  const front=model.elevation('court',s,{skin:true})
  const sill=groundLevel(s,-1.95)+.154
  front.door({id:'work-door',x:-1.95,sill,width:1.92,height:2.21,paired:true,kind:'boarded',paint:oak})
  front.box(-1.95,sill-.152,.115,2.11,.272,.366,bed)
  for(const [i,x] of [.53,2.59].entries()){
    serviceLight(front,'bench-'+i,x,floor+1.745,1.44,1.137,4,3,oak)
    timber(s,[x-.855,floor+2.391,.017],[x+.855,floor+2.391,.017],{width:.153,depth:.192,chamfer:.011})
  }
  const run=depth+.196,angle=Math.atan2(rise,depth)
  s.box(0,eaves+.433,.196-run/2,length+.19,.135,run/Math.cos(angle),grey,0,0,angle)
  s.box(0,eaves+.931,-depth+.044,length+.19,.228,.125,material('lead','#736f67'))
  for(const k of sides){
    const x=k*(length/2-.07)
    const ends=[x-.07,x+.07].map(u=>[[u,eaves,0],[u,eaves,-depth],[u,eaves+rise,-depth]])
    loft(s,brick,ends,{smooth:false,caps:true})
  }
  s.box(0,eaves-.148,.069,length+.177,.184,.083,oak)
  eavesGutter(s,length+.19,eaves-.126,.198)
  fallPipe(s,3.411,eaves-.126,groundLevel(s,3.411)+.078,.198)
  s.box(3.411,groundLevel(s,3.411,.236)+.076,.236,.314,.042,.296,iron)
  for(let i=-3;i<=3;i++)s.box(3.411+i*.041,groundLevel(s,3.411,.236)+.1,.236,.019,.018,.287,'#726d62')
}

// The last course against the Assembly follows its skew. Dish the
// stones beneath the downpipes, then bring the bigger flags up to the
// store jambs and round its corner, leaving its floor clear.
function yardFloor(f,w){
  const west=-w/2,storeFace=w/2-2.18,wall=w/2-.378
  const flags=[]
  function point(i,front){
    const x=-7.04+(wall+7.04)*i/28,z=front?-20.47:-20.893-.00955*x
    flags.push(x,groundLevel(f,x,z)+.048,z)
  }
  for(let i=0;i<28;i++){
    point(i,false);point(i+1,false);point(i+1,true);point(i,true)
    flags.push(pavingColours.indexOf(channel))
  }
  layPaving(f,flags)
  pavedApron(f,-7.04,-20.47,storeFace+7.04,8.13,13,12,.054)
  pavedApron(f,storeFace,-20.47,wall-storeFace,1.22,2,2,.054)
  pavedApron(f,west,-12.34,storeFace-west,.7,11,1,.054)
  pavedApron(f,west,-11.64,w-.2,11.25,13,17,.054)
}

export function policeYard(level){
  const w=Math.hypot(10.75,1.31)
  const f=placed(level,416.25,389.79,Math.atan2(1.31,10.75),0,-w/2,0)
  screen(f,w)
  store(f,w)
  // The wall runs between Ebor's rear house line and the assembly hall.
  const end=face(f,w/2-.215,-16.445,-pi/2)
  end.box(0,.38,0,9.64,4.988,.326,brick)
  end.box(0,2.941,0,9.66,.161,.449,coping)
  end.block(0,0,9.64,.326)
  yardFloor(f,w)
}
