import {Color} from 'three'
import {face,pi,sides,trim,stone,iron} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {section,archPath} from '../architecture/profiles.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {placed} from '../core/placement.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {vault} from '../architecture/gothic/vaults.js'
import {gargoyle} from '../architecture/ornament/sculpture.js'

// Oxford History's c.1900 postcard. Paired lights and the refaced
// Taynton gables (1891), not a row of triangular dormers. Sections
// from July 2026 views at 729.43/233.78, 749.53/233.63 and 772.03/235.03.
const dress=new Color('#cfbc98'),ash=new Color('#bfaa87'),shade=new Color('#886f52')
const pane=new Color('#75808a'),bar=new Color('#4c4840')
export const wall=material('ashlar','#c5ae87')
const string=profile(-.015,0).projection(.101).ovolo(.044,.047).fillet(.056).weather(.106,.064).points
const bed=profile(-.035,0).projection(.187).cymaReversa(.111,.117).fillet(.052)
  .astragal(.032).cavetto(.115,.099).fillet(.077).weather(.203,.071).points

export function glazing(g,w,h,n,bars,hood=true){
  const draw=mouldings(g,610),trace=stoneTrace(draw),glass=stoneTrace(glassFaces(g,540))
  const cuts=[],pitch=(w-.07)/n,r=pitch/2-.058,top=h/2-.088,b=.08-h/2
  for(let i=0;i<n;i++){
    const x=pitch*(i-(n-1)/2),rise=Math.min(.222,r*.62)
    const outline=d=>openingContour({x,width:2*(r-d),sill:b+d,head:top-d,rise:rise-d*.6,steps:5})
    const outer=outline(0),inner=outline(.037)
    cuts.push(outer)
    trace.bevel(dress,outer,.043,inner,-.028)
    trace.bevel(shade,inner,-.028,inner,-.119)
    glass.plane(pane,-.121,inner)
    const grille=mouldings(g,144),rows=Math.max(2,Math.round(h/.304))
    for(let j=1;j<=rows;j++){
      const y=b+(top-rise-b)*j/rows
      grille(bar,[x-r+.037,y-.012,-.101],[x+r-.037,y-.012,-.101],[x+r-.037,y+.012,-.101],[x-r+.037,y+.012,-.101])
    }
    grille(bar,[x-.012,b,-.106],[x+.012,b,-.106],[x+.012,top-.033,-.106],[x-.012,top-.033,-.106])
  }
  trace.plane(ash,.043,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],cuts)
  const a=w/2+.125,t=h/2+.061
  if(hood)section([[-a,t-.266],[-a,t],[a,t],[a,t-.266]],[[0,-.011],[0,.118],[.043,.169],[.084,.175],[.151,-.01]],
    (...p)=>draw(dress,...p))
  if(bars)course(g,dress,[[-w/2,.154,0],[w/2,.154,0]],string)
}

export function light(f,id,x,y,width,height,n=2,bars=0){
  f.opening({id,kind:'square',x,y,width,height,lights:n,rows:7,bars},()=>glazing(placed(f,x,0,0,y),width,height,n,bars))
}

// Two separate registers of segment-headed lights flank each sculpture.
// The transom is a bed for the upper register, never a stripe over the panes.
function tiers(f,id,x,y,width,lights,height=2.54){
  for(const k of sides){
    const v=y+k*height/4,h=height/2-.018
    f.opening({id:id+(k<0?'-lower':'-upper'),x,y:v,width,height:h,kind:'square',lights,rows:Math.round(h/.304),bars:0},
      ()=>glazing(placed(f,x,0,0,v),width,h,lights,0,k>0))
  }
  f.box(x,y,.046,width+.034,.107,.143,trim)
}

function canopy(f,y,z){
  revolve(f,shade,[[y-.082,.424],[y,.489],[y+.096,.503],[y+.134,.434],
    [y+.293,.302],[y+.379,.091],[y+.523,.032]],{z,steps:14,faceted:true,caps:true})
  for(let j=-5;j<=5;j++){
    const a=pi*j/10,u=Math.sin(a),v=Math.cos(a)
    f.beam(.465*u,y+.101,z+.465*v,.09*u,y+.398,z+.09*v,.041,trim)
    f.cyl(.454*u,y+.193,z+.454*v,.013,.061,.239,trim,5)
  }
}

// Oxford History, Queen Mary & Queen Anne, University College. Anne's
// raised hand and orb face the High. James II and Dr Radcliffe face in.
function effigy(f,west,court){
  const y=5.868,z=.236,colour=court&&!west?'#827865':'#bfae92'
  const recess=openingContour({width:.874,sill:y,head:8.217,rise:.396})
  stoneTrace(mouldings(f,780)).plane(shade,.011,recess)
  section(recess,[[0,.013],[0,.106],[.047,.147],[.092,.125],[.112,.012]],mouldings(f,680).bind(null,dress))
  f.box(0,5.607,.079,.84,.521,.582,stone)
  f.box(0,y-.053,.095,.927,.106,.761,trim)
  if(!court)revolve(f,dress,[[y-.52,.132],[y-.31,.327],[y-.216,.412],[y-.102,.356],[y,.428]],
    {z:.148,steps:12,caps:true})
  const shift=west?.042:-.05
  const hands=court?[[-.301,.794,.114],[.282,1.058,.236]]:
    west?[[-.367,1.732,.286],[.287,.875,.217]]:[[-.225,1.031,.192],[.316,1.219,.251]]
  drapedStatue(f,{x:0,y,z,height:1.991,colour,hands,lady:!court,look:west?.135:-.235,
    shift,step:west?.085:-.092,twist:.113,folds:13,cope:!court?.96:.785})
  if(!court){
    const gild=carving(f,{x:shift,y,z,colour,range:220})
    for(let i=0;i<3;i++)gild.tube([[-.19,1.48-i*.05,.091],[-.126,1.388-i*.056,.177],
      [.02,1.31-i*.064,.202],[.144,1.174-i*.071,.172],[.197,1.133-i*.079,.089]],.017)
    revolve(f,dress,[[y+1.884,.114],[y+1.934,.151],[y+1.967,.164],[y+2.028,.141],[y+2.071,.034]],
      {x:shift*1.151,z,steps:10,caps:true})
    if(west)f.ball(.335,y+.891,z+.234,.133,.133,.133,trim)
  }
  if(!west&&court)f.beam(-.349,y,.353,-.329,y+1.016,.357,.055,stone)
  canopy(f,8.112,.145)
}

// The main quadrangle has flat walling to the inner tower. The other
// three faces have canted oriels with glazed cheeks. Carr 1902 pl.144.
function sculptureStage(f,west,court){
  const flat=court&&west
  let centre=f
  if(!flat){
    const plan=[[-2.126,0],[-1.408,1.021],[1.408,1.021],[2.126,0]]
    const path=y=>plan.map(([x,z])=>[x,y,z])
    f.part('oriel',{kind:'bay',x:0,y:6.663,width:4.252,height:3.567,projection:1.021,lights:4})
    loft(f,ash,[[4.982,.52],[5.093,.84],[5.271,1],[5.492,1]].map(([y,t])=>
      plan.map(([x,z])=>[x*t,y,z*t])),{caps:true,smooth:false})
    for(const y of [5.081,5.314,5.529,8.301])course(f,dress,path(y),bed)
    f.box(0,6.89,.396,2.501,2.91,.824,wall)
    centre=f.elevation('oriel',face(f,0,1.021),{width:2.816,base:5.477,top:8.351,skin:true,wall})
    for(const k of sides){
      const side=f.elevation(k<0?'left-cheek':'right-cheek',face(f,k*1.767,.5105,k*Math.atan2(1.021,.718)),
        {width:Math.hypot(.718,1.021),base:5.477,top:8.351,skin:true,wall})
      tiers(side,'return',0,6.838,.866,1)
    }
    for(let i=-10;i<=10;i++)f.box(i*.139,8.432,1.122,.079,.104,.197,stone)
  }
  for(const k of sides){
    tiers(centre,k<0?'left':'right',k*(flat?1.247:.902),6.838,flat?1.422:.765,flat?2:1)
    centre.box(k*.477,6.86,.034,.096,2.832,.163,trim)
  }
  effigy(centre,west,court)
}

const radius=1.835,spring=2.74,rise=1.602
const head=Array.from({length:37},(_,i)=>{
  const t=(i-18)*pi/36,u=Math.sin(t)
  return [radius*u,spring+rise*Math.cos(t)*(1-.317*Math.abs(u))]
})
const portal=[[-radius,-.2],...head,[radius,-.2]]

// Keep the through opening clear between the two actual reveals. The
// fan conoids of Radcliffe spring inside the pointed external orders.
export function collegePassage(model,s,d,h,west){
  const top=spring+rise+.04,w=s.w/2-radius
  for(const k of sides){
    const x=k*(radius+w/2)
    s.box(x,top/2-.62,-d/2,w,top+1.24,d,wall)
    s.block(x,-d/2,w,d)
  }
  const arch=[...head,[radius,top],[-radius,top]]
  const trace=stoneTrace(mouldings(s,740))
  const lip=.393
  for(const z of [0,-d]){
    trace.plane(ash,z,arch)
    const inner=z?z+lip:-lip
    loft(s,ash,[z,inner].map(v=>head.map(([x,y])=>[x,y,v])),{closed:false,range:740})
    const ellipse=archPath(0,spring,radius,rise,false,18)
    loft(s,ash,[head,ellipse].map(path=>path.map(([x,y])=>[x,y,inner])),{closed:false})
  }
  const n=west?2:3,depth=(d-2*lip)/n
  for(let j=0;j<n;j++){
    const bay=face(s,0,-lip-depth*(j+.5))
    vault(bay,{style:west?'barrel':'fan',width:2*radius,depth,y:spring,rise,colour:ash,trim:dress,
      fanRadii:[radius,depth/2],count:6,ribWidth:.078,bosses:[[0,0]]})
    for(const k of sides){
      const side=face(bay,k*radius,0,-k*pi/2)
      side.box(0,.303,.042,depth,.626,.091,stone)
      side.box(0,.633,.07,depth,.128,.146,trim)
      side.box(0,spring,.061,depth,.14,.148,trim)
      if(j===1){
        side.box(0,1.31,.023,1.321,2.622,.073,iron)
        for(let i=-3;i<=3;i++)side.box(i*.174,1.249,.067,.166,2.461,.067,'#553b29')
        for(const y of [.39,1.99])side.box(0,y,.117,1.183,.08,.047,iron)
      }
    }
  }
  s.box(0,(top+h)/2,-d/2,s.w-.319,h-top,d-.32,wall)
  model.part('passage',{kind:'passage',x:0,y:(top-.04)/2,width:2*radius,height:top-.04,spring,rise})
  return [model.elevation('street',s,{base:top,skin:true}),
    model.elevation('court',face(s,0,-d,pi),{base:top,skin:true})]
}

function spandrels(f){
  const draw=mouldings(f,760)
  section(portal,[[0,.002],[0,.224],[.043,.273],[.108,.271],[.154,.168],[.222,.137],[.287,.242],
    [.334,.271],[.392,.194],[.484,.107],[.537,.223],[.588,.241],[.654,.166],[.68,-.011]],(...p)=>draw(dress,...p))
  f.box(0,4.993,.074,5.134,.126,.206,trim)
  for(const k of sides){
    const stem=carving(f,{x:k*1.977,y:4.557,z:.11,colour:trim,range:145})
    stem.tube(Array.from({length:17},(_,i)=>[.246*Math.sin(i*pi/8),.246*Math.cos(i*pi/8),0]),.029)
    stem.oval(0,0,.019,.171,.171,.071)
    for(let j=0;j<4;j++){
      const t=j*.162
      stem.tube([[k*(.221+t*.311),-.17-t,-.02],[k*(.309+t*.176),-.112-t,.042],
        [k*(.209+t*.307),-.081-t,.068]],.026)
    }
  }
  for(const k of sides){
    f.box(k*2.49,3.865,.069,.119,2.196,.207,trim)
    f.box(k*2.17,.371,.13,.749,.882,.382,stone)
    rosette(f,{x:k*1.977,y:4.557,z:.18,size:.341,colour:trim})
    for(let i=0;i<4;i++)rosette(f,{x:k*(1.727-.227*i),y:4.689+i*.051,z:.082,size:.239-i*.034,colour:trim})
  }
}

export function towerFace(f,h,west,court){
  const w=f.w
  for(const y of [8.61,h-.327])course(f,dress,[[-w/2,y,0],[w/2,y,0]],string)
  sculptureStage(f,west,court)
  const offset=west?0:.474
  for(const k of sides){
    tiers(f,k<0?'upper-left':'upper-right',k*1.203,10.416+offset,1.436,2,3.061+2*offset)
    f.box(k*(w/2-.104),h/2,.033,.225,h,.237,stone)
    for(const y of [1.11,3.411,4.544,8.393,12.053,h-.336])
      f.box(k*(w/2-.112),y,.087,.288,.166,.302,trim)
  }
  // The upper niche has an empty shell on the street and in both courts.
  const rim=archPath(0,11.737+2*offset,.448,.455,false)
  const niche=[...rim,...rim.map(([x,y])=>[-x,21.919+2*offset-y])]
  stoneTrace(mouldings(f,740)).plane(shade,.011,niche)
  section([...niche,niche[0]],[[0,0],[0,.071],[.079,.132],[.108,.002]],mouldings(f,740).bind(null,dress))
  canopy(f,12.107+2*offset,.107)
  repeatRelief(f,Array.from({length:6},(_,i)=>({x:(i-2.5)*(w-.29)/5,y:h-.371,z:.114})),
    g=>gargoyle(g,{length:.72,size:.476,colour:stone}))
  spandrels(f)
  if(court)return
  // Fold the timber leaves inwards against the reveals.
  for(const k of sides){
    const leaf=face(f,k*1.782,-1.24,-k*pi/2)
    leaf.box(0,1.562,0,1.773,3.168,.094,'#493528')
    leaf.obstacle(0,0,1.773,.095)
    for(const x of [-.813,0,.813])leaf.box(x,1.552,.061,.096,3.117,.072,'#301f17')
    for(const y of [.144,1.111,2.092,3.033])leaf.box(0,y,.091,1.747,.09,.081,'#36261e')
    for(const x of [-.401,.401])for(const y of [.613,1.59,2.562]){
      const ironwork=carving(leaf,{x,y,z:.066,colour:iron,range:87})
      ironwork.tube([[0,.37,0],[.278,0,0],[0,-.37,0],[-.278,0,0]],.039,{loop:true,steps:4})
    }
  }
}
