import {Color} from 'three'
import {face,pi,sides,trim,stone,iron} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {placed} from '../core/placement.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {shield} from '../architecture/ornament/sculpture.js'

// Oxford History's c.1900 postcard. Paired lights and the refaced
// Taynton gables (1891), not a row of triangular dormers. Sections
// from July 2026 views at 729.43/233.78, 738.82/233.65 and 772.03/235.03.
const dress=new Color('#cfbc98'),ash=new Color('#bfaa87'),shade=new Color('#886f52')
const pane=new Color('#75808a'),bar=new Color('#4c4840')
const wall=material('ashlar','#c5ae87')
const string=profile(-.015,0).projection(.101).ovolo(.044,.047).fillet(.056).weather(.106,.064).points
const bed=profile(-.035,0).projection(.187).cymaReversa(.111,.117).fillet(.052)
  .astragal(.032).cavetto(.115,.099).fillet(.077).weather(.203,.071).points

function glazing(g,w,h,n,bars){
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
    const grille=mouldings(g,144)
    for(let j=1;j<8;j++){
      const y=b+(top-rise-b)*j/7
      grille(bar,[x-r+.037,y-.012,-.101],[x+r-.037,y-.012,-.101],[x+r-.037,y+.012,-.101],[x-r+.037,y+.012,-.101])
    }
    grille(bar,[x-.012,b,-.106],[x+.012,b,-.106],[x+.012,top-.033,-.106],[x-.012,top-.033,-.106])
  }
  trace.plane(ash,.043,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],cuts)
  const a=w/2+.125,t=h/2+.061
  section([[-a,t-.266],[-a,t],[a,t],[a,t-.266]],[[0,-.011],[0,.118],[.043,.169],[.084,.175],[.151,-.01]],
    (...p)=>draw(dress,...p))
  if(bars)course(g,dress,[[-w/2,.154,0],[w/2,.154,0]],string)
}

function light(f,id,x,y,width,height,n=2,bars=0){
  f.opening({id,kind:'square',x,y,width,height,lights:n,rows:7,bars},()=>glazing(placed(f,x,0,0,y),width,height,n,bars))
}

// One stone and glazing drawing shared by the lights on both storeys.
export function streetRooms(model,f,n,step,h){
  const positions=[],peaks=[],width=1.734,height=2.139
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    const attic=model.elevation('front-'+i,face(f,x,.358),{width:2.028,base:7.68,top:10.261,wall,skin:true})
    f.box(x,8.97,.084,2.028,2.58,.225,wall)
    for(const [j,y] of [2.205,5.56,8.942].entries()){
      const id=j===2?'attic':(j?'upper-':'lower-')+i
      const host=j===2?attic:f
      host.opening({id,kind:'square',x:j===2?0:x,y,width,height,lights:2,rows:7,bars:0},()=>positions.push({x,y,z:j===2?.358:0}))
    }
    peaks.push({x,y:h})
    f.part('gable-'+i,{x,y:h+1.38,width:3.02,height:2.316,kind:'gable'})
    f.gable(x,h+.361,-.189,.481,1.662,2.64,stone,pi/2)
    for(const k of sides)f.box(x+k*.683,h+1.168,-1.172,2.173,.134,2.273,'#746f66',0,-k*.891)
  }
  repeatRelief(f,positions,g=>glazing(g,width,height,2,false))
  repeatRelief(f,peaks,g=>{
    const draw=mouldings(g,710)
    const edge=[[1.469,.318],[1.463,.513],[1.36,.685],[1.231,.814],[.89,1.078],[.616,1.356],[.449,1.614],[.358,1.93],[.314,2.144]]
    const path=[...edge.map(([x,y])=>[-x,y]),...edge.slice().reverse()]
    const trace=stoneTrace(draw)
    const outline=[[-1.469,-.251],...path,[1.469,-.251]]
    trace.plane(ash,.051,outline)
    trace.bevel(ash,outline,.051,outline,-.32)
    section(path,[[0,-.278],[0,.108],[.041,.159],[.106,.159],[.155,.08],[.155,-.297]],(...p)=>draw(dress,...p))
    revolve(g,dress,[[2.116,.341],[2.221,.368],[2.25,.221],[2.349,.186],[2.467,.057]],
      {steps:8,faceted:true,caps:true})
  })
  for(const y of [.623,3.674,7.198])course(f,dress,[[-f.w/2,y,0],[f.w/2,y,0]],string)
  f.box(0,-.138,.043,f.w,1.522,.248,stone)
}

function royalCarving(f,west){
  // The 1791 directory records Queen Anne at the west entrance and
  // Mary II at the east. Mantle folds, crowns and gestures inferred.
  const y=5.914,z=1.326
  revolve(f,dress,[[y-.282,.428],[y-.187,.467],[y-.123,.359],[y,.422]],{z,steps:12,caps:true})
  figureRelief(f,{x:0,y:y+1.702,z,scale:1.078,compression:.75,range:220,lady:true,look:west?.118:-.09,
    hands:[[-.264,west?1.23:1.013,.238],[.241,west?.937:1.182,.251]],
    dress:({joint,loft})=>{
      joint(0,.82)
      loft([[.019,.366,.223],[.103,.368,.22],[.667,.251,.167],[.982,.173,.138],[1.342,.232,.138],[1.449,.117,.093]],
        'white',32,(p,t,i)=>{
          const r=.031*Math.sin(t*9+.26*i)
          p[0]+=r*Math.sin(t);p[2]+=r*Math.cos(t)
        })
    }})
  const g=carving(f,{y,z,colour:trim,range:160})
  for(let i=0;i<4;i++)g.tube([[-.19,1.417-i*.053,.137],[.02,1.263-i*.063,.184],[.204,1.091-i*.087,.127]],.023)
  revolve(f,dress,[[y+1.864,.136],[y+1.928,.171],[y+1.991,.136],[y+2.041,.024]],{z,steps:10,caps:true})
  revolve(f,shade,[[8.105,.428],[8.172,.531],[8.294,.539],[8.416,.339]],{z,steps:10,faceted:true,caps:true})
  for(let i=-3;i<=3;i++){
    const a=i*pi/7
    f.cyl(.49*Math.sin(a),8.341,z+.49*Math.cos(a),.021,.086,.357,trim,5)
  }
}

function oriel(model,f,west){
  const path=y=>[[-1.95,y,0],[-1.277,y,1.022],[1.277,y,1.022],[1.95,y,0]]
  f.part('street-oriel',{kind:'bay',x:0,y:6.746,width:3.9,height:3.454,projection:1.022,lights:4})
  for(const y of [4.695,5.109,8.173])course(f,dress,path(y),bed)
  f.box(0,6.64,.345,2.554,3.018,.697,stone)
  const centre=model.elevation('street-oriel',face(f,0,1.022),{width:2.554,base:5.431,top:8.224,skin:true,wall})
  const w=Math.hypot(.673,1.022)
  for(const k of sides){
    const side=model.elevation(k<0?'east-cheek':'west-cheek',face(f,k*1.6135,.511,k*Math.atan2(1.022,.673)),
      {width:w,base:5.431,top:8.224,skin:true,wall})
    light(side,'return',0,6.806,.889,2.268,1,1)
    light(centre,k<0?'east':'west',k*.811,6.806,.746,2.268,1,1)
    centre.box(k*.409,6.789,.041,.124,2.814,.239,trim)
  }
  royalCarving(f,west)
}

// Keep the tangent vertical at the jamb, then ease the shoulders into
// the low point. Use the same curve at both ends of the vaulted passage.
const radius=1.835,spring=2.74,rise=1.602
const head=Array.from({length:37},(_,i)=>{
  const t=(i-18)*pi/36,u=Math.sin(t)
  return [radius*u,spring+rise*Math.cos(t)*(1-.317*Math.abs(u))]
})
export function collegePassage(model,s,d,h){
  const top=spring+rise+.04,w=s.w/2-radius
  for(const k of sides){
    const x=k*(radius+w/2)
    s.box(x,top/2-.62,-d/2,w,top+1.24,d,wall)
    s.block(x,-d/2,w,d)
  }
  const arch=[...head,[radius,top],[-radius,top]]
  const trace=stoneTrace(mouldings(s,740))
  for(const z of [0,-d])trace.plane(ash,z,arch)
  loft(s,ash,[0,-d].map(z=>head.map(([x,y])=>[x,y,z])),{closed:false,range:740})
  s.box(0,(top+h)/2,-d/2,s.w,h-top,d-.32,wall)
  model.part('passage',{kind:'passage',x:0,y:(top-.04)/2,width:2*radius,height:top-.04,spring,rise})
  const front=model.elevation('street',s,{base:top,skin:true})
  const rear=model.elevation('court',face(s,0,-d,pi),{base:top,skin:true})
  const draw=mouldings(rear,570)
  section(portal,[[0,0],[0,.161],[.071,.227],[.211,.227],[.284,-.01]],(...p)=>draw(dress,...p))
  return [front,rear]
}
const portal=[[-radius,-.2],...head,[radius,-.2]]

export function towerFace(model,f,h,west){
  const w=f.w
  for(const y of [4.54,8.391,h-1.641,h-.327])course(f,dress,[[-w/2,y,0],[w/2,y,0]],string)
  oriel(model,f,west)
  for(const k of sides){
    light(f,k<0?'upper-east':'upper-west',k*1.153,10.575,1.442,2.631,2,1)
    f.box(k*(w/2-.071),h/2,.033,.243,h,.237,stone)
    for(const y of [1.11,3.411,4.544,8.393,12.053,h-.336])
      f.box(k*(w/2-.071),y,.087,.371,.166,.302,trim)
  }
  shield(f,{y:10.529,z:.068,size:.911,colour:'#b39a78'})
  for(let i=-2;i<=2;i++){
    f.box(i*1.29,h-.58,.271,.253,.259,.672,stone)
    f.cyl(i*1.29,h-.586,.619,.076,.079,.157,'#584931',8,pi/2)
  }
  const draw=mouldings(f,760)
  section(portal,[[0,.002],[0,.224],[.043,.273],[.108,.271],[.154,.168],[.222,.137],[.287,.242],
    [.334,.271],[.392,.194],[.484,.107],[.537,.223],[.588,.241],[.654,.166],[.68,-.011]],(...p)=>draw(dress,...p))
  for(const k of sides){
    rosette(f,{x:k*2.071,y:4.221,z:.123,size:.419,colour:trim})
    f.box(k*2.17,.371,.13,.749,.882,.382,stone)
  }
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
