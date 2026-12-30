import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,run,pi,sides,gradedSill} from '../architecture/range.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {facingDepth} from '../core/facade.js'
import {costs} from '../core/inspection.js'
import {bayDeck,bayEaves} from '../architecture/roofs/bayEaves.js'
import {apron,waltonOriel} from './somervilleWestOriel.js'
import {lights,westSeat} from './somervilleWestLights.js'
import {entry,gutter,peak,drip} from './somervilleWestFabric.js'
import {cantedPlan,projection} from '../architecture/masonry/facetedBay.js'
import {course} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {airBrick} from '../architecture/masonry/terraceMasonry.js'
import {flashing} from '../architecture/roofs/rainwater.js'

// Somerville College Library, Through the decades, 1879–1912 plate 2.
// The photograph gives three return gables, not the extended run in
// the proposal. Below the three oriels read 2 | door + 3 | 3 lights.
// POX0150653 (c.1895) confirms the high transom and sloping stone cill.
const wall=material('brick','#a2624d'),dress=material('ashlar','#d4bd96')
const cover=material('tile','#795247'),paint='#e2d2b7',base=-1.1,eaves=10.21,offset=1.4,depth=9.5-offset
const diningWidth=Math.hypot(6.89,5.33)

// Carry the same canted plan down the hollowed stone apron. The upper
// sash sits tight under its own low, three-sided slate hood.
function oriel(f,x,scale=1){
  const g=face(costs?costs.part(f,'oriel'):f,x,0)
  const crest=.48*scale
  const roof={y:6.52,out:.083,ridge:[[-crest,7.19,0],[crest,7.19,0]],
    colour:bayDeck,lining:'#453c37'}
  f.aperture({part:'oriel',x,width:2.72*scale-.34,base:4.37,top:6.31})
  f.bay({id:'oriel',x,y:5.34,width:2.72*scale,frontWidth:1.66*scale,projection:.66,
    lights:2,columns:3,returnColumns:2,rows:6,height:1.94,base:4.26,top:6.448,
    trim:paint,surround:dress,support:apron(4.37),roof,
    compose(bay){
      bay.band(6.446,material('wood','#564639'),[[0,-.019],[.048,-.019],[.056,-.014],
        [.056,-.01],[.051,-.006],[.051,0],[.078,.024],[.078,.036],[0,.036]])
      bayEaves(g,bay,roof)
    }})
}

// POX0150653, compared with plate 2. Three tall boxes meet a
// single on each splay. The weathering, plinth and oversailing brick
// courses turn on the very same arris as the stone mullions above.
function corner(f){
  const spec={kind:'bay',x:0,width:4.53,projection:1.03,frontWidth:2.84}
  const top=3.56,sill=.55,head=3.18
  f.part('corner',{...spec,y:(base+top)/2,height:top-base})
  const g=costs?costs.part(f,'corner'):f
  const bay=projection(g,cantedPlan(spec))
  const names=['left','front','right']
  const {leaves}=bay.storey(f,{id:'corner',base,top,wall,
    faces:names.map(name=>({id:'corner-'+name}))})
  const station=g.survey(0,spec.projection)
  for(const [i,b] of leaves.entries()){
    const mid=i===1
    lights(b,'tier-1-light-1',0,(sill+head)/2,b.w-(mid?.15:.29),head-sill,mid?3:1,0,
      {seat:false,chamber:{station,turn:Math.abs(b.yaw-g.yaw),shift:(i-1)*(spec.width+spec.frontWidth)/4}})
    b.cut(0,sill-.0585,b.w,.117)
    b.cut(0,head+.24,b.w,.28)
  }
  f.abut(leaves[1],{width:spec.width,base,top})
  f.aperture({part:'corner',x:0,width:spec.width-.39,base:sill,top:head})
  bay.band(sill,dress,westSeat)
  const plinth=material('brick','#8f5140')
  for(const [y,d] of [[.164,.063],[.24,.041],[.316,.021]])
    bay.band(y,plinth,[[0,-.038],[d,-.038],[d,.028],[d-.009,.038],[0,.038]])
  bay.band(head+.1,dress,[[-.16,0],[.026,0],[.026,.126],[.074,.172],[.074,.188],
    [.067,.192],[.067,.199],[.083,.199],[.083,.251],[.05,.28],[-.16,.28]])
  bay.weather({y:top+.006,out:.092,rise:.016,thickness:.034,colour:'#716e6a'})
  bay.deck(top+.022,'#7d756b')
  f.block(0,.515,3.63,1.03)
}

export const westGarden=[-101,-428,-69.17,-453.17]

export function somervilleWest(){
  // North plate, projected ends on the garden line. The void at the
  // south-west rear belongs to the Walton Street gate and lodge.
  const line=run(...westGarden),width=line.w,a=width/2
  const s=face(line,0,-offset)
  const model=building(s,{id:'somerville/west',period:1900,width,base,eaves,depth,wall,
    joins:[{to:'somerville/west-dining',straight:true}],
    source:'Somerville College through the decades, 1879–1912 plate 2. POX0150653. NHLE 1369711. Walton Street, March 2026.',
    inferred:'Garden rhythm from proposal, rear lights, chimney spacing and continuity of tile finish estimated.'})
  s.box(0,(base+eaves)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,wall)
  s.block(0,-depth/2,width,depth)
  const wings=[{y:eaves,z:-depth/2,width,depth,hip:[2.48,2.91],rise:3.89}]
  // The proposal sets three small gables and four stretches of eaves
  // between two wider ends. The built photograph confirms the right
  // end's canted ground bay. Leave the other end paired as drawn.
  const garden=[],left=7,right=7.6,bay=(width-left-right)/7
  for(let i=-4;i<=4;i++){
    const end=Math.abs(i)===4,gable=i%2===0
    const w=end?(i<0?left:right):bay,z=end?offset:gable?.34:0
    const x=end?Math.sign(i)*(a-w/2):i*bay+(left-right)/2
    const f=model.elevation('garden-'+(i+4),face(s,x,z),{width:w,skin:true})
    if(gable){
      // The Walton end has its own cut leaf up to the arris.
      const trim=i===-4?facingDepth:0
      f.box(trim/2,(eaves+base)/2,-z/2-facingDepth,w-trim,eaves-base,z,wall)
      f.block(0,-z/2,w,z)
      const rise=end?3.04:2.36
      peak(f,w,eaves,rise,wall)
      wings.push({x,y:eaves,z:z-2.48,width:4.96,depth:w,rise,yaw:pi/2,hip:[end?1.84:0,0]})
      for(const k of sides){
        if(k===1)garden.push(f)
        if(end&&k===Math.sign(i))continue
        const cheek=face(f,k*w/2,-z/2,k*pi/2)
        garden.push(f.elevation(k<0?'left':'right',cheek,{width:z}))
      }
    }else{
      garden.push(f)
      gutter(f,eaves,-w/2,w/2,-w/2+.218)
    }
    if(i===4)corner(f)
    else if(i===-4){
      for(const k of sides)lights(f,'ground-'+k,k*1.15,1.93,1.55,2.28,2,.14)
    }else if(i===0)entry(f,0,1.08,true)
    else lights(f,'ground',0,1.93,1.68,2.28,2,.16)
    if(gable&&!end)oriel(f,0)
    else lights(f,'first',0,5.36,end?3.04:2.28,2.45)
    lights(f,'upper',0,8.71,end?3.04:2.28,2.02,3,gable&&!end?.19:0)
  }

  const side=face(s,a,-depth/2,pi/2)
  const step=depth/3
  for(const i of [0,1,2]){
    const u=-depth/2+step*(i+.5)
    const f=model.elevation(i===2?'front':'return-'+i,face(side,u,0),{width:step,skin:true})
    peak(f,step,eaves,2.07,wall)
    wings.push({x:a-2.16,z:-depth/2-u,y:eaves,width:4.32,depth:step,rise:2.07,hip:[1.87,0]})
    if(i===1)entry(f,-.77,.84)
    lights(f,'ground',i===1?.56:0,1.93,i===1?1.32:1.83,2.29,i===0?2:3)
    oriel(f,0,.81)
    lights(f,'upper',0,8.71,1.87,1.99,3,.18)
    for(const y of [.38,3.37,7.4])f.moulding({y,profile:drip,colour:dress})
  }
  // The 1895 return survives on Walton Street. The two straight
  // triples flank a double oriel, a much smaller eye in its gable
  // than the glazed one over the arch. Ground floor behind wall inferred.
  const end=model.elevation('west',face(s,-a,(offset-depth)/2,-pi/2),{width:depth+offset,skin:true})
  const rear=model.elevation('yard',face(s,-diningWidth/2,-depth,pi),{width:width-diningWidth,skin:true})
  s.box(a-diningWidth/2,(eaves+base)/2,-depth+facingDepth/2,diningWidth,eaves-base,facingDepth,wall)
  const centre=-.19,span=3.58
  const returnGable=face(end,centre,0)
  peak(returnGable,span,eaves,2,material('brick','#b18663'),true)
  wings.push({x:-a+1.83,y:eaves,z:(offset-depth)/2+centre,width:3.66,depth:span,rise:2,hip:[0,1.44]})
  for(const [j,y] of [5.31,8.54].entries()){
    const height=j?1.74:1.98,id='room-1-'+(j+1)
    end.part(id,{kind:'bay',x:centre,y,width:1.78,height,projection:.725})
    end.aperture({part:id,x:centre,width:1.78,base:y-height/2,top:y+height/2})
  }
  waltonOriel(end,centre)
  gutter(end,eaves,-end.w/2,centre-span/2,-2.14)
  gutter(end,eaves,centre+span/2,end.w/2,4.53)
  for(const [i,x] of [-3.335,centre,3.14].entries()){
    lights(end,'room-'+i+'-0',x,1.93,1.68,2,2,.17)
    if(i===1)continue
    for(const [j,y] of [5.33,8.56].entries()){
      lights(end,'room-'+i+'-'+(1+j),x,y,2.12,j?1.78:2.02,3,0,{columns:2})
      for(const k of sides)end.box(x+k*.711,y-(j?1.09:1.21),.028,.093,.181,.148,dress)
    }
    end.box(x,3.604,.009,.132,1.212,.064,dress)
  }
  // Take the string round each return. The stone plinth alone
  // continues onto the later Walton Street work.
  perimeter([end,...garden],{closed:false}).moulding({y:.38,profile:drip,colour:dress})
  const belt=perimeter(garden,{closed:false})
  for(const y of [3.37,7.4])belt.moulding({y,profile:drip,colour:dress})
  for(const y of [4.143,6.474,7.502])end.moulding({y,profile:drip,colour:wall,stopAt:['oriel']})
  // No courses behind the gate bearing or the lower scullery roof.
  const west=rear.w/2
  // Only the plinth turns onto the scullery gables. The next
  // course dies into their sloping heads above the low eaves.
  const plinth={y:.38,profile:drip,colour:dress}
  rear.moulding({...plinth,to:west-20.8,mitres:[0,-1]})
  rear.moulding({...plinth,from:west-15.6,to:west-5.5,mitres:[-1,0]})
  for(const y of [3.37,7.4])rear.moulding({y,profile:drip,colour:dress,
    to:west-5.5,stopAt:y<4?[{x:west-18.2,width:5.2}]:[]})
  gutter(rear,eaves,-west,west-5.5,west-5.96,west-21.19,west-28.03)
  for(const [j,y] of [1.93,5.36,8.71].entries()){
    // Beyond the gate's bearing, keep the scullery wall blank up
    // to the eaves of the projection (15.60–20.80 from the west).
    for(const [i,u] of [7.36,11.06,14.21,18.12,22.37,26.11,29.88].entries()){
      if(i===3&&j===0)continue
      const landing=i===5
      const x=rear.w/2-u
      if(landing&&!j)entry(rear,x)
      else lights(rear,(landing?'landing-':'yard-')+i+'-'+j,x,landing?y-.7:y,1.62,2,2,0,{use:landing?'landing':undefined})
    }
  }
  const openings=[-15.32,-8.07,0,8.07,13.44].map(x=>roofStack(s,{
    x,z:-depth/2,yaw:pi/2,base:12.47,shoulder:13.37,sill:14.21,top:15.72,
    flues:4,width:1.62,depth:.76,colour:reliefColour(wall)}))
  // The conspicuous four-pot breast belongs to the blank pier
  // between the canted bay and the first oriel, away from the ridge.
  const chimney=face(s,a,.7,pi/2)
  chimney.box(0,4.93,.048,1.66,10.56,.148,wall)
  chimney.block(0,.062,1.66,.124)
  for(const y of [.38,3.37,7.4])course(chimney,reliefColour(dress),
    [[-.83,y,0],[-.83,y,.122],[.83,y,.122],[.83,y,0]],drip)
  openings.push(roofStack(s,{x:a-.27,z:.7,yaw:pi/2,base:9.91,shoulder:11.18,
    sill:13.88,top:15.67,width:1.59,depth:.78,flues:4,colour:reliefColour(wall)}))
  roofPlanes(s,{wings,openings,colour:cover,thickness:.11})
  dining(face(s,a,-depth-3.8,pi/2))
  gymnasium(face(s,a,-depth-7.6))
}

// The dining-room photograph shows a long roof light over TWO curving
// heads, then one steep gable and a low pentice. Its wall must continue
// behind the third oriel. The OS north plate includes later work here.
// Retain the short survey run for the room breadth, infer the length.
function dining(s){
  const w=7.6,d=diningWidth,h=5.74
  const brick=material('brick','#ae7053')
  const model=building(s,{id:'somerville/west-dining',width:w,depth:d,wall:brick,eaves:h,base,
    period:1900,source:'Somerville College through the decades, 1879–1912 plate 2.',
    joins:[{to:'somerville/gymnasium'}],
    inferred:'Length, kitchen return and rear lighting.'})
  s.box(0,(base+h)/2,-d/2,w,h-base,d-2*facingDepth,brick)
  s.block(0,-d/2,w,d)
  const f=model.elevation('front',s,{skin:true})
  const rear=model.elevation('yard',face(s,0,-d,pi),{skin:true})
  // The third, taller light rises behind the pentice. Keep the
  // head course of the pair short of its jamb.
  for(const y of [.46,2.02,5.664])f.moulding({y,profile:drip,colour:dress,to:.95})
  for(const y of [.46,4.02])rear.moulding({y,profile:drip,colour:dress})
  gutter(rear,h,-w/2,w/2,-3.51)
  for(const [i,x] of [-2.6,-.25].entries()){
    lights(f,'table-'+i,x,3.82,1.78,3.27,3,.24,{use:'dining'})
    const g=face(f,x,0)
    // Keep a flat springing bed above the brick pilaster, then
    // turn the hollow back into the round at a common tangent.
    const half=cubicPath([1.105,0],[
      [[1.105,.155],[1.044,.212],[.927,.251]],
      [[.723,.319],[.693,.664],[.662,.82]],
      [[.6,1.132],[.387,1.39],[0,1.39]]],.0008)
    const curve=[...half.slice(0,-1).map(([u,v])=>[-u,v]),...half.slice().reverse()]
    const trace=z=>curve.map(([u,v])=>[u,h+v,z])
    loft(g,reliefColour(brick),[trace(-.285),trace(0)],{caps:true,smooth:false})
    sweep(g,reliefColour(dress),trace(0),[[-.115,-.341],[-.115,.096],[-.104,.109],
      [-.063,.109],[-.057,.103],[-.044,.103],[-.038,.109],[.008,.109],[.02,.097],
      [.02,.061],[.054,.029],[.054,-.325]],{up:[0,0,1],closed:true,caps:true})
    // Three short stone beds are visible in each curved spandrel.
    for(const k of sides){
      const u=k*1.042
      g.box(u,(h+base)/2,.062,.147,h-base,.25,brick)
      g.box(u,h-.084,.108,.22,.164,.213,dress)
      for(const [a,v] of [[.658,.617],[.564,.916],[.345,1.198]])
        g.box(k*a,h+v,.014,.188,.077,.059,dress)
    }
    g.box(0,h+.51,.019,.143,.311,.093,dress)
    g.box(0,h+1.31,.014,.196,.142,.126,dress)
  }
  lights(rear,'yard',0,4.95,1.82,1.14)
  const x=2.375
  lights(f,'high-room',x,4.27,1.96,2.6,3,.19)
  const g=face(f,x,0)
  peak(g,2.85,h,2.45,brick)
  // The pentice stands forward of the high room, its own four narrow lights.
  const porch=face(g,0,1.31)
  const p=model.elevation('pentice',porch,{width:2.62,top:2.28,skin:true})
  p.box(0,(base+2.28)/2,-.735,2.3,2.28-base,1.15,brick)
  p.block(0,-.655,2.62,1.31)
  const cheeks=sides.map(k=>model.elevation('pentice-'+k,face(p,k*1.31,-.655,k*pi/2),
    {width:1.31,top:2.28,skin:true}))
  lights(p,'pantry',.35,1.38,1.53,1.16,4,0,{use:'kitchen'})
  lights(p,'hatch',-.87,1.38,.55,1.16,1,.16,{use:'kitchen'})
  const house=perimeter([cheeks[0],p,cheeks[1]],{closed:false})
  for(const y of [.34,.599,2.121])house.moulding({y,profile:drip,colour:dress})
  // Half of the hip, cut at the high-room wall. The short ridge
  // folds straight into the lead upstand just beneath the sill.
  const a=[-1.41,2.32,.1],b=[1.41,2.32,.1],c=[.24,2.86,-1.31],l=[-.24,2.86,-1.31]
  roofPlanes(p,{faces:[[a,b,c,l],[a,l,[-1.41,2.32,-1.31]],[b,[1.41,2.32,-1.31],c]],
    colour:cover,thickness:.09})
  flashing(g,{path:[[-1.41,2.32,0],[-.24,2.86,0],[.24,2.86,0],[1.41,2.32,0]],width:.097})
  gutter(p,2.32,-1.39,1.39,-1.228)
  for(const cheek of cheeks)gutter(cheek,2.32,-.655,.655)

  // The lantern crosses the main ridge. The rectangular curb owns
  // a real hole in both pitches. The two slopes return a folded apron
  // at its short end instead of continuing through the glass.
  const monitor=face(s,-1.425,-2.86),curb=7.89,lip=8.94
  monitor.box(0,(lip+6.55)/2,-1.49,4.75,lip-6.55,2.66,brick)
  monitor.box(0,(curb+6.55)/2,-1.49,4.75,curb-6.55,2.98,brick)
  for(const k of sides){
    const clerestory=model.elevation(k===1?'lantern':'lantern-yard',face(monitor,0,k===1?0:-2.98,k===1?0:pi),
      {width:4.75,base:curb,top:lip,skin:true})
    for(const [i,u] of [-1.13,1.13].entries())
      clerestory.opening({id:'high-'+i,kind:'fixed',x:u,y:8.429,width:2.1,height:.671,
        lights:5,rows:2,trim:paint,sill:false})
    for(let j=-1;j<=1;j++)
      clerestory.box(j*2.256,8.426,.018,.13,.757,.136,material('paint',paint))
    course(clerestory,reliefColour(dress),[[-2.375,8.094,0],[2.375,8.094,0]],westSeat)
    gutter(clerestory,lip,-2.375,2.375)
  }
  const stack=roofStack(s,{x:2.59,z:-5.23,yaw:pi/2,width:1.08,depth:.65,flues:2,
    base:5.91,shoulder:7.44,sill:8.23,top:9.65,colour:reliefColour(brick)})
  const cut=roofFootprint({x:-1.425,z:-4.35,width:4.75,depth:2.98})
  roofPlanes(s,{openings:[stack,{plan:cut,upstand:.182}],wings:[
    {y:h,z:-d/2,width:w,depth:d,rise:2.37,hip:[0,1.52]},
    {x,z:-d/4,y:h,width:d/2,depth:2.85,rise:2.45,yaw:pi/2,hip:[1.72,0]}],
    colour:cover,thickness:.096})
  roofPlanes(monitor,{wings:[{z:-1.49,y:lip,width:4.82,depth:3.13,rise:1.01,hip:[0,1.22]}],
    colour:cover,thickness:.096})
}

// Oxford Archaeology OXSCW17 §1.3.18 separates the 1886–87 dining
// room from the 1890 gym projecting NE. Assign the narrow projection
// on the north plate to the latter. The depth under the later library
// junction, roof and high side lights are conjectural.
function gymnasium(origin){
  const exposed=7.94,d=4.67,w=diningWidth+exposed,h=5.34
  const s=face(origin,(exposed-diningWidth)/2,0)
  const brick=material('brick','#9b533f')
  const model=building(s,{id:'somerville/gymnasium',width:w,depth:d,wall:brick,eaves:h,base,
    period:1900,source:'OS north plate, OXSCW17 §1.3.18.',
    inferred:'Extent, high lights, north opening rhythm and hipped roof.'})
  s.box(0,(base+h)/2,-d/2,w-2*facingDepth,h-base,d-2*facingDepth,brick)
  s.box(-exposed/2,(base+h)/2,-facingDepth/2,diningWidth,h-base,facingDepth,brick)
  s.block(0,-d/2,w,d)
  const f=model.elevation('front',face(s,diningWidth/2,0),{width:exposed,skin:true})
  const end=model.elevation('east',face(s,w/2,-d/2,pi/2),{width:d,skin:true})
  const rear=model.elevation('north',face(s,0,-d,pi),{skin:true})
  const west=model.elevation('west',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true})
  const door=exposed/3
  const high=Math.max(3.77,gradedSill(f,door,1.16)+3.91)
  for(const [plane,n] of [[f,3],[end,2],[rear,6]]){
    for(let i=0;i<n;i++){
      const x=plane.w*((i+.5)/n-.5)
      lights(plane,'high-'+i,x,high,1.56,1.84,2,.18)
    }
  }
  entry(f,door)
  // Keep the low wall below the games-room glazing clear. The plain
  // subfloor grilles, shoe stations and maintenance door are conjectural.
  const belt=perimeter([f,end,rear,west],{closed:false})
  for(const y of [.351,2.614,5.115])belt.moulding({y,profile:drip,colour:y>3?dress:brick})
  for(const plane of [f,end,rear,west]){
    const a=plane.w/2,pipes=plane===rear?[-a+.194,a-.194]:plane===f?[-a+.198]:[]
    gutter(plane,h,-a,a,...pipes)
    for(const k of sides)airBrick(plane,k*(a-.693),.617)
  }
  roofPlanes(s,{wings:[{y:h,width:w+.2,depth:d+.2,z:-d/2,rise:2.19,hip:2.34}],
    colour:'#56505a',thickness:.13})
}
