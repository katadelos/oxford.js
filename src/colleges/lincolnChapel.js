import {placed,retain} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,slate,iron,gradedSill} from '../architecture/range.js'
import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {gableFace} from '../architecture/gable.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {portals} from '../architecture/portal.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {cuspedHead,piercedTracery,roundel} from '../architecture/gothic/tracery.js'
import {groundSection} from '../architecture/circulation/groundSection.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {roofStack,dormer} from '../architecture/roofs/assembly.js'
import {bed,lawn,surround} from '../landscape/cover.js'

const stone='#c7b28e',bath='#d6c59f',trim='#e1cfad',edge='#a58c69'
const wall=material('ashlar',stone)
const period=1905
const source='OS 25-inch plan. Henry Minn POX0104364, POX0104365, POX0104368 c.1900. POX0141812 Sept 1908. NHLE 1046701.'
const inferred='Levels and stained glass colours approximate. Garden arch depth, rear openings and roof junctions inferred.'
const pitch=rise=>({kind:'pitched',rise,cover:slate})

// POX0141812 shows the Bath stone rebuilding of 1886. Count back from the
// opposite face (Commons, Oxford - Lincoln College - Chapel Quad - Chapel):
// four windows, the west one over the chapel door. The two central head
// lights meet in a pendant point, with a tiny pierced eye on either side.
function sideWindow(order,f,x,id){
  const width=2.86,height=4.53,rise=1.48,spring=height-rise,sill=3.13
  const holes=[]
  for(const i of [-1,0,1]){
    const u=i*.914
    holes.push({mouth:[[u-.399,.124],...cuspedHead(u,2.852,.399,.36,5),[u+.399,.124]],
      glass:['#554b48','#394654','#564945'][1+i],maxBevel:.027})
  }
  for(const k of sides){
    const mirror=path=>path.map(([x,y])=>[k*x,y])
    holes.push({mouth:mirror([[.052,3.31],...cuspedHead(.224,4.035,.172,.237),[.396,3.826],
      [.376,3.672],[.31,3.54],[.212,3.428]]),maxBevel:.017})
    holes.push({mouth:mirror([[.495,3.759],...cuspedHead(.665,3.864,.17,.165),
      [.835,3.683],[.87,3.567],[.961,3.428],[1.12,3.282],[.93,3.335],[.782,3.388],
      [.657,3.458],[.555,3.576]]),maxBevel:.012})
    holes.push({mouth:mirror([[1.122,3.39],[.975,3.559],[.942,3.718],[1.03,3.631],[1.107,3.486]]),maxBevel:.006})
    holes.push({mouth:roundel(k*.457,3.301,.157,4),maxBevel:.011})
  }
  f.opening({id,x,y:sill+height/2,width,height,rise,kind:'tracery',lights:3,bars:0},(_,wall)=>{
    order.repeat(f,x,sill,0,['prophets',wall.tint],g=>{
      piercedTracery(g,{width,height,spring,rise,holes},{stone:bath,trim,glass:'#3a4350',wall,pitch:0})
    })
    // The ferramenta in the 1908 garden plate are level across the three lights.
    for(let i=1;i<=8;i++)f.box(x,sill+.098+i*.327,-.086,2.65,.029,.032,iron)
  })
  order.label(f,{x,spring:sill+spring,width:width+.21,rise:rise+.105,stops:false})
  f.box(x,sill-.078,.084,width+.41,.146,.29,trim)
}

function entry(f,spec){
  const {x,width}=spec,sill=gradedSill(f,x,width+.36,.12,.351)
  // Keep neighbouring stair heads on the same course as the court falls.
  historicDoor(f,{head:'segmental',rise:.28,trim,...spec,sill,height:spec.height-sill})
  const step=groundSection({x,z:-.07,run:.536,count:1,halfWidth:width/2+.183})
  step.masonry(f,sill,sill-.12,{base:sill-.61,wall,stone:edge})
}

function courses(f,mitres=[0,0],to=f.w/2){
  for(const [y,height,depth,c] of [[-.135,1.41,.19,stone],[.58,.094,.275,edge],[.676,.104,.232,trim]])
    f.moulding({y,mitres,to,colour:c,range:740,profile:[[-.026,-height/2],[depth-.026,-height/2],
      [depth-.026,height/2-.04],[depth-.082,height/2],[-.026,height/2]]})
}

function parapet(order,f,h,n){
  order.battlement(f,{from:[-f.w/2,h],to:[f.w/2,h],count:n,low:.627,high:1.174,fraction:.584,trim})
  f.box(0,h-.068,.056,f.w,.124,.232,edge)
  f.box(0,h+.014,.055,f.w,.064,.286,trim)
}

function chapel(m,order){
  const west=11.385,east=30,mid=(east+west)/2,depth=7.62,eaves=8.12,rise=3.86
  const s=face(m,mid,62.38),width=east-west,dress=material('ashlar',bath)
  const b=building(s,{id:'lincoln/chapel',period,source,inferred,width,depth,eaves,wall:dress,roof:pitch(rise)})
  const garden=b.elevation('front',s,{base:-1,skin:true})
  const quad=b.elevation('rear',face(s,0,-depth,pi),{base:-1,skin:true,wall})
  const plane=face(s,width/2,-depth/2,pi/2)
  gableFace(plane,{base:-1,width:depth,eaves,rise,wall:dress})
  const end=b.elevation('east',plane,{base:-1,width:depth,top:eaves+rise})
  s.box(-facingDepth/2,(eaves-1)/2,-depth/2,width-facingDepth,eaves+1,depth-2*facingDepth,dress)
  s.block(0,-depth/2,width,depth)

  for(const [f,k] of [[garden,1],[quad,-1]]){
    for(const [i,x] of [13.68,18.35,23.02,27.69].entries())
      sideWindow(order,f,k*(x-mid),['west','mid-west','mid-east','east'][i])
    parapet(order,f,eaves,14)
    courses(f,k===1?[0,1]:[1,0])
    for(const u of [-2,-1,0,1,2]){
      const span=Math.abs(u)===2?.796:1.592
      f.box(u*(Math.abs(u)===2?4.455:4.67),6.218,.055,span,.097,.202,trim)
    }
  }
  for(const x of [16.015,20.685,25.355]){
    const a=mid-x
    downpipe(retain(quad,'chapel-pipes'),{path:[[a,8.074,.181],[a,.882,.181],[a,.717,.302],[a,.18,.302],[a,.083,.45]]})
  }
  const axes=[-8.985,-4.677,0,4.662,8.978]
  order.buttresses(garden,{axes,base:-.92,stages:[
    {top:.76,width:.672,depth:1.05},{top:3.23,width:.57,depth:.928},
    {top:5.753,width:.57,depth:.711},{top:7.02,width:.548,depth:.486},
    {top:7.57,width:.435,depth:.446,weather:.078}]})
  const cap=retain(garden,'buttress-heads')
  for(const x of axes){
    cap.gable(x,7.565,.206,.533,.357,.587,trim,pi/2)
    for(const k of sides)cap.beam(x+k*.319,7.561,.479,x,7.956,.479,.081,bath)
    cap.cyl(x,8.028,.334,.047,.077,.284,trim,6)
  }
  const door=mid-13.68
  entry(quad,{id:'chapel-entry',x:door,width:1.621,height:2.58,head:'segmental',rise:.431,
    kind:'panelled',paired:true,trim,hardware:'brass'})

  // POX0104368, west to east. Six principal lights, each splitting in
  // two at the head. The biblical scenes occupy two registers of glass.
  const lights=Array.from({length:6},(_,i)=>({tiers:[
    {head:3.83,cusps:5,rise:.33,glass:['#554441','#424955','#615345'][i%3]},
    {lights:[{},{}],mullion:.077}]}))
  order.window(end,{id:'van-linge',x:0,sill:2.34,width:4.38,height:6.52,rise:2.36,
    design:{lights,mullion:.127},pitch:0,glass:'#3b4349',stone:bath})
  const bars=retain(end,'east-ferramenta')
  for(let i=1;i<=8;i++)bars.box(0,2.47+i*.414,-.087,4.14,i===4?.057:.027,.029,iron)
  order.label(retain(end,'east-stops'),{x:0,spring:6.5,width:4.606,rise:2.473,drop:.25})
  end.box(0,2.238,.09,4.83,.174,.361,trim)
  courses(end,[1,1])
  for(const k of sides)end.beam(k*depth/2,eaves+.095,.042,0,eaves+rise+.118,.042,.259,trim)
  const cross=retain(end,'east-cross')
  cross.box(0,12.483,.04,.093,.954,.11,edge)
  cross.box(0,12.685,.04,.593,.106,.11,edge)

  // The door west of the chapel leads all the way to the Fellows’ Garden.
  const gate=face(m,10.15,54.76,pi)
  gate.w=2.47
  const bridge=building(gate,{id:'lincoln/garden-passage',period,source,inferred,width:gate.w,
    depth,eaves,wall,roof:pitch(rise)})
  const passage=jointedPassage(bridge,gate,{wall,depth,eaves,width:1.62,spring:1.959,rise:.417,
    rear:'garden',ring:{key:false,band:.191,count:9}})
  for(const f of passage){
    parapet(order,f,eaves,2)
    courses(f)
    f.opening({id:'room',x:0,y:5.063,kind:'sash',width:1.106,height:1.668,lights:3,rows:4})
  }
  roofPlanes(m,{wings:[{x:(8.915+east)/2,z:58.57,width:east-8.915,depth,y:eaves,rise}],
    thickness:.094,colour:slate})
}
// The middle range seen in Minn POX0104365: six gabled dormers
// behind the crenels, paired windows west of the arch and narrow stair
// lights to its east. Distances and the reverse inferred from the plan.
function chambers(m,order){
  const mid=18.65,eaves=7.32,depth=6.18,rise=3.26
  const s=face(m,mid,34.63),width=22.7
  const model=building(s,{id:'lincoln/middle',period,source,inferred,width,depth,eaves,wall,roof:pitch(rise)})
  const south=model.elevation('front',s,{base:-1,skin:true})
  const north=model.elevation('rear',face(s,0,-depth,pi),{base:-1,skin:true})
  const axis=18.61-mid
  for(const [a,b] of [[-width/2,axis-1.33],[axis+1.33,width/2]]){
    s.box((a+b)/2,(eaves-1)/2,-depth/2,b-a,eaves+1,depth-2*facingDepth,wall)
    s.block((a+b)/2,-depth/2,b-a,depth)
  }
  s.box(axis,(eaves+3.23)/2,-depth/2,2.66,eaves-3.23,depth-2*facingDepth,wall)
  portals({stone,trim})(south,{id:'quad-arch',rear:north,x:axis,width:2.66,height:3.23,spring:1.979,depth,cut:true})
  const cuts=[]
  for(const [f,k] of [[north,-1],[south,1]]){
    courses(f)
    parapet(order,f,eaves,16)
    f.moulding({y:3.75,colour:trim,profile:[[-.024,0],[.158,0],[.16,.093],[.09,.149],[-.024,.149]]})
    const stations=k<0?[[10.1,2,2],[13.02,2,2],[15.8,0,1],[19.84,0,2],[22.12,1,0],[25.57,1,2],[28.37,1,1]]:
      [[10.29,2,2],[13.42,-1,1],[15.95,1,2],[18.61,0,2],[21.45,1,1],[24.31,2,2],[27.92,2,2]]
    for(const [i,[u,n,p]] of stations.entries()){
      const x=k*(u-mid)
      if(n<0)entry(f,{id:'stair',x,width:1.185,height:2.346,kind:'boarded'})
      else if(n)room(f,'lower-'+i,x,1.951,n)
      if(p)room(f,'upper-'+i,x,5.414,p)
    }
    for(const a of [10.42,13.86,17.16,20.92,24.12,27.669]){
      const cut=dormer(f,{x:k*(a-mid),z:-.956,y:eaves+.956*rise*2/depth,
        pitch:rise*2/depth,opening:1.641,headRise:0,lift:1.299,rise:.697})
      cuts.push({...cut,plan:cut.plan.map(([x,z])=>[k*x,k===1?z:-depth-z])})
    }
  }
  for(const x of [11.97,18.974,26.106]){
    cuts.push(roofStack(retain(s,'middle-stack'),{x:x-mid,z:-depth/2,width:.996,depth:.844,flues:2,base:eaves+.48,
      shoulder:eaves+1.48,sill:eaves+3.51,top:eaves+4.47,pots:false}))
  }
  roofPlanes(s,{wings:[{z:-depth/2,width,depth,y:eaves,rise}],openings:cuts,colour:slate,thickness:.094})
  for(const k of sides)s.gable(k*(width/2-.111),eaves,-depth/2,.222,rise,depth,wall)
}

function room(f,id,x,y,n){
  const width=n*.689+.137,height=y<3?1.589:1.87
  f.opening({id,x,y,width,height,lights:n,kind:'square',bars:0,rows:5,trim:material('ashlar',trim)})
  f.box(x,y+height/2+.075,.059,width+.309,.116,.224,trim)
  f.box(x,y-height/2-.061,.067,width+.272,.112,.276,edge)
}

// The OS shows the back stepping in by nearly five metres short of
// the chapel. Keep the court line continuous across this change.
function eastRange(m){
  const start=28.45,end=54.76,step=42.86,mid=(start+end)/2,eaves=7.43
  const s=face(m,30,mid,-pi/2),width=end-start,depth=9.6
  const outline=[[30,start],[39.6,start],[39.6,step],[35,step],[35,end],[30,end]].map(p=>m.survey(...p))
  const b=building(s,{id:'lincoln/chapel-east',period,source,inferred,width,depth,eaves,wall,outline,roof:pitch(3.38)})
  const court=b.elevation('front',s,{base:-1,skin:true})
  for(const [a,c,d] of [[start,step,depth],[step,end,5]]){
    const z=(a+c)/2
    m.box(30+d/2,(eaves-1)/2,z,d-2*facingDepth,eaves+1,c-a,wall)
    m.block(30+d/2,z,d,c-a)
    const back=b.elevation(a===start?'service':'yard',face(m,30+d,z,pi/2),{width:c-a,base:-1,skin:true})
    if(a===step){
      courses(back)
      entry(back,{id:'yard-door',x:3.969,width:1.144,height:2.326,kind:'boarded'})
      for(const [i,x] of [-3.862,-.177,3.764].entries()){
        room(back,'upper-'+i,x,5.458,2)
        if(i!==2)room(back,'lower-'+i,x,1.963,i+1)
      }
    }
  }
  courses(court,[0,0],width/2-.248)
  court.moulding({y:3.699,colour:trim,profile:[[-.01,0],[.156,0],[.12,.11],[-.01,.135]]})
  // Surviving sequence from NGS garden 47195 (02), checked against the
  // east corner in Lincoln JCR 3.jpg. Read from the north stair to the
  // chapel. Stair heads and two shared four-light groups interrupt the
  // spacing. The 1905 casements and widths before refacing are inferred.
  const stations=[[35.396,2,2],[36.842,3,3],[38.459,2,2],[40.195,-1,2],
    [42.94,4,4],[45.987,1,1],[48.069,-1,1],[50.693,4,4],[53.695,-1,2]]
  for(const [i,[z,n,p]] of stations.entries()){
    const x=z-mid
    const light=(id,y,count,h)=>court.opening({id,x,y,width:count*.478+.14,height:h,
      lights:count,kind:'square',bars:0,rows:5,trim:material('ashlar',trim)})
    if(n<0){
      entry(court,{id:'stair-'+i,x,width:1.104,height:2.277,head:'pointed',rise:.254,hardware:'strap',trim})
      light('landing-'+i,3.34,1,.664)
    }else{
      light('lower-'+i,2.106,n,1.793)
      if(n===4)court.box(x,3.126,.051,2.468,.132,.234,edge)
    }
    light('upper-'+i,5.759,p,1.655)
  }
  const openings=[]
  for(const z of [35.924,38.239,40.695,43.172,45.665,48.141,50.705,53.32]){
    const cut=dormer(court,{x:z-mid,z:-.93,y:eaves+.93,pitch:1,opening:1.648,lift:1.242,headRise:0,rise:.789})
    openings.push({...cut,plan:cut.plan.map(([u,v])=>[30-v,mid+u])})
  }
  for(const z of [34.891,39.739,46.849,52.125])openings.push(roofStack(retain(m,'east-stack'),{
    x:33.38,z,yaw:-pi/2,width:.917,depth:.667,flues:2,
    base:eaves+.27,shoulder:eaves+1.54,sill:eaves+3.514,top:eaves+4.21,pots:false}))
  roofPlanes(m,{wings:[
    {x:32.5,z:mid,y:eaves,width,depth:5,offset:-.88,yaw:-pi/2,rise:3.38},
    {x:37.3,z:(start+step)/2,y:eaves,width:step-start,depth:4.6,yaw:-pi/2,rise:2.66}],
    openings,colour:slate,thickness:.093})
  for(const z of [start,step])m.gable(37.3,eaves,z+(z===start?.094:-.094),.188,2.66,4.6,wall,pi/2)
  for(const z of [start,end]){
    mouldings(m,1600)(new Color(stone),[30,eaves,z],[33.38,eaves+3.38,z],[35,eaves,z])
  }
  gutter(court,{path:[[34.63-mid,eaves-.033,.01],[end-mid,eaves-.033,.01]]})
  for(const z of [41.337,49.216]){
    const u=z-mid
    downpipe(retain(court,'east-pipe'),{path:[[u,eaves-.22,.178],[u,.91,.178],[u,.7,.276],[u,.16,.276]]})
  }
}
export function lincolnChapel(s){
  const m=placed(s.level(465,179),442.15,166.33,.288,0)
  const order=gothicOrder(m,{stone,trim,edge})
  chapel(m,order)
  chambers(m,order)
  eastRange(m)
  const court=placed(s,442.15,166.33,.288,0)
  court.footprint(19.4575,44.695,21.085,20.13)
  bed(court,19.4575,44.695,21.085,20.13,surround)
  bed(court,19.4575,44.695,14.78,14.02,{colour:'#d4c39e',height:0,priority:-1})
  bed(court,19.4575,44.695,14.42,13.66,lawn,10)
  bed(court,10.15,58.57,1.62,7.62,surround)
  bed(court,18.61,31.54,2.66,6.18,surround)
  order.finish()
}
