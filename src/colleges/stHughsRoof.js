import {retain} from '../core/placement.js'
import {face,groundLevel,sides} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {sashDressings,keyedHead} from '../architecture/masonry/terraceMasonry.js'
import {roofField,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {hallStacks} from './stHughsRoofStacks.js'

const paint=material('paint','#dacfaf'),under=material('wood','#725741')
const lead=material('lead','#73767a'),iron=material('iron','#403b34')
const edge=material('cutSlate','#555960')
const reach=6.09,skin=.108,twinEaves=10.71+skin
const villaEaves=9.50,villaRidge=13.795
const slope=(villaRidge-villaEaves)/reach

// W&W pp.25–26, 31–32. Levels relative to 59.98 m. Read the actual feet
// and tips of the verges on each elevation, preserving the skew between
// them. Codd's steep pair (nominally 61°) have a narrow fascia. The 1894
// pair (54°) have broad boards and no projecting purlin ends on the drawing.
// The little quirk, edge of the slate and fixings are inferred sections.
function rake(f,path,width,overhang,{purlins=false,spire=false}={}){
  const p=retain(f,'bargeboard',800),z=overhang-.031
  const run=(finish,section)=>sweep(f,finish,path,section,{up:[0,0,1],closed:true,caps:true,range:1600})
  // Path climbs from the left. Positive first coordinate points down
  // into the gable. The soffit laps the top of the wall and is housed
  // behind the board. Return the slate under a folded edge at its nose.
  run(under,[[.027,-.031],[.027,z-.021],[.083,z-.021],[.083,-.031]])
  run(paint,[[.003,z-.043],[.003,z],[.024,z],[.028,z-.005],[.032,z],
    [width-.022,z],[width-.019,z-.004],[width-.015,z-.004],[width-.011,z+.002],
    [width-.005,z+.002],[width,z-.004],[width,z-.043]])
  run(edge,[[.002,z-.061],[-.007,z-.041],[-.007,overhang+.003],
    [-.003,overhang+.008],[.006,overhang+.008],[.006,z+.018],[.016,z+.018],[.016,z-.061]])
  if(purlins)for(const i of [0,2]){
    const [x,y]=path[i],[,top]=path[1],length=Math.hypot(x,top-y)
    for(const t of [.32,.88]){
      const a=t*x-x*(width+.056)/length,b=top+(y-top)*t-(top-y)*(width+.056)/length
      p.box(a,b,.066,.165,.107,.157,under,0,-Math.atan(x/(top-y)))
      p.box(a,b,.147,.146,.096,.012,paint,0,-Math.atan(x/(top-y)))
    }
  }
  if(spire){
    const [,top]=path[1]
    p.cyl(0,top+.016,z-.021,.017,.038,.234,iron,12)
    p.cyl(0,top+.132,z-.021,.004,.012,.202,iron,10)
    p.cyl(0,top+.059,z-.021,.038,.038,.017,lead,12)
  }
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[X,Y]=path[i],l=Math.hypot(X-x,Y-y)
    const count=Math.ceil(l/.72)
    for(let j=0;j<=count;j++){
      const t=(.112+j*(l-.224)/count)/l
      p.cyl(x+t*(X-x)+(Y-y)*width*.43/l,y+t*(Y-y)-(X-x)*width*.43/l,
        z+.001,.008,.009,.005,iron,8,0,Math.PI/2)
    }
  }
}

// Stone jambs on the street and a plain, gauged brick head towards the
// garden. The outer arris is dressed right back to the sash box. The sill
// is a single throated stone, including under the shorter attic singles.
function atticLight(g,street,w,base,top,{stone,red}){
  const height=top-base,y=(base+top)/2
  g.opening({id:'attic',kind:'sash',x:0,y,width:w,height,lights:1,rows:2,trim:paint,sill:street?false:stone})
  if(!street){
    keyedHead(g,{x:0,top,width:w,stone:red,flush:true})
    return
  }
  sashDressings(g,{x:0,width:w,base,top,stone,bearing:.184,height:.161})
  const p=retain(g,'attic-jamb',380),h=height/5
  for(const k of sides)for(let i=0;i<5;i++){
    const width=i%2?.121:.203
    const u=k*w/2,v=base+i*h+.003
    loft(p,stone,[v,v+h-.006].map(b=>[
      [u-k*.004,b,-.129],[u-k*.004,b,.011],[u+k*.021,b,.039],
      [u+k*(width-.004),b,.039],[u+k*width,b,.034],[u+k*width,b,-.129]
    ]),{caps:true,smooth:false})
  }
}

// The street dormer has a pair and a little open timber fan above the
// transom (p.32). Davis gives a single, with plainer infill on the south.
// Work the apron and both cheeks back to the actual pitch of the villa.
function dormer(p,villa,side,x,width,head,top,wings){
  const a=width/2,z=4.55,base=villaRidge-z*slope,street=side<0
  const f=face(p,x,side*z,street?Math.PI:0)
  const g=villa.elevation(street?'street-dormer':'garden-dormer',f,
    {width,base,top:head,wall:paint,skin:true})
  const b=base+.156,h=head-b-.089
  g.opening({id:'light',kind:'casement',x:0,y:b+h/2,width:1.18,height:h,
    lights:street?2:1,rows:street?2:1,trim:paint,sill:paint})
  const r=retain(g,'dormer',800),apron=.178
  r.box(0,head-.039,.028,width,.105,.159,paint)
  const inner=top-head-.19
  if(street){
    const foot=head+.35
    r.box(0,foot,.039,1.08,.077,.134,paint)
    r.box(0,head+inner/2,.037,.077,inner,.126,paint)
    for(const k of sides)r.beam(.069*k,head,.041,.241*k,foot,.041,.063,paint)
  }else r.gable(0,head,-.062,.124,top-head,width,paint,Math.PI/2)
  // Recess the boarding behind the fan, closing the attic at the frame.
  if(street)r.gable(0,head,-.211,.082,top-head,width,under,Math.PI/2)
  const lift=head-base,l=lift/slope
  for(const k of sides){
    const u=k*a
    loft(g,under,[u,u-k*.109].map(v=>[[v,base,0],[v,head,0],[v,head,-l]]),
      {smooth:false,caps:true,range:1600})
    r.box(u,head-.021,-l/2+.061,.092,.143,l+.198,paint)
    r.box(u-k*.055,(base+head)/2,.026,.104,lift,.108,paint)
    // Upstand, welt, chase and the short toe kicked back up the slate.
    const fold=[[0,.109],[.02,.109],[.02,.015],[.167,.015],[.167,.003],[.007,.003],[.007,.093],[0,.093]]
    loft(g,lead,[.017,-l].map(d=>fold.map(([out,h])=>[u+k*out,base-d*slope+h,d])),
      {smooth:false,caps:true})
  }
  const fold=[[-.017,.115],[.016,.115],[.016,.014],[.206,.014],[.206,.002],
    [.008,.002],[.008,.103],[-.017,.103]]
  loft(g,lead,[-a-.133,a+.133].map(u=>fold.map(([out,h])=>[u,base-out*slope+h,out])),
    {smooth:false,caps:true})
  rake(g,[[-a,head+.08,0],[0,top+.08,0],[a,head+.08,0]],.142,apron)
  wings.push({x,z:side*(z+apron)/2,y:head+.08,yaw:Math.PI/2,width:z+apron,depth:width,rise:top-head})
}

// Raised seam at every socket, 6 mm break under the crown. Size each
// bedding to the pitch of this ridge. Short pieces stop at the valley
// or at the lead apron around a chimney, including the skew garden hips.
const cap=stockLoft('st-hughs-angle-ridge',[
  [-.5,.948],[-.478,.948],[-.47,1],[.414,1],[.422,1.043],[.489,1.043],[.5,1]
].map(([x,k])=>[[-.5,-.5],[-.5,-.379],[-.472,-.334],[-.072,.444],[-.041,.5],
  [.041,.5],[.072,.444],[.472,-.334],[.5,-.379],[.5,-.5],[0,.197]]
  .map(([z,y])=>[x,y*k,z*k])))(edge)

function caps(p,joints){
  const f=retain(p,'ridge',1600)
  for(const {a,b,valley} of joints){
    if(valley)continue
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)
    const fall=Math.abs(dx)>Math.abs(dz)?slope:a[0]>4?1.376:1.8
    const n=Math.ceil(l/.464),height=.099+.127*fall
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      f.box(a[0]+dx*t,a[1]+dy*t+.084-height/2,a[2]+dz*t,l/n,height,.254,cap,
        Math.atan2(-dz,dx),Math.asin(dy/l))
    }
  }
}

// The raised stair breaks through a different extent of each elevation.
// Rise from the selected head to a common ridge. The abrupt ends require
// upright cheeks and a folded flashing against the lower slate, not hips.
function stairRoof(p,side,left,right,height,faces){
  const eaves=height+.097,ridge=14.115,z=side*reach
  faces.push([[left,eaves,z],[right,eaves,z],[right,ridge,0],[left,ridge,0]])
  const draw=mouldings(p,1600)
  for(const x of [left,right]){
    const villa=x===left,lower=villa?villaEaves:twinEaves,top=villa?villaRidge:ridge
    draw(lead,[x,lower-.016,z],[x,eaves-.068,z],[x,ridge-.066,0],[x,top-.13,0])
    const out=villa?-1:1
    // Both edges land on the original slope, so the foot cannot lift
    // off at the eaves. Fold back into the cheek above the water line.
    const apron=[[0,.124],[.012,.124],[.012,.017],[.146,.017],[.149,.008],[.005,.008],[.005,.109],[0,.109]]
    const at=(h,d)=>apron.map(([u,v])=>[x+out*u,h+v,d])
    const cut=(reach-5.94)/reach
    loft(p,lead,[at(lower+(top-lower)*cut,z*(1-cut)),at(top,0)],{smooth:false,caps:true})
  }
  if(side>0)draw(lead,[left,villaRidge-.15,0],[left,ridge,0],[2.5,ridge,0],[2.5,villaRidge-.15,0])
}

// The exposed lead narrows between the two gables at the sump, and
// where the inner gable meets the stair. Run each side out at the foot
// before it crosses the next fold. The long runs retain the open welt.
function leadJoint(p,{a,b,valley}){
  if(!valley)return false
  const side=Math.sign(a[2]+b[2]),wall=side>0?4.65:5.46
  const mouth=Math.max(a[0],b[0])>wall+2.5?wall+5:wall
  const lower=side*a[2]>side*b[2]?a:b
  if(Math.abs(lower[2])<5.2||Math.abs(lower[0]-mouth)>.29)return true
  // The two roof planes have the same slope down the valley. The
  // transverse pitch follows the skew of the two measured springings.
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),skew=.81/(2*reach)
  const u=Math.abs(dz)/length,v=-Math.sign(dz)*dx/length
  const pitch=(b[1]-a[1])/(dx+skew*dz)
  const profile=[[-.134,.007],[-.131,.038],[-.114,.012],[0,.009],[.114,.012],[.131,.038],[.134,.007]]
  const end=([x,y,z])=>{
    const mark=mouth===wall?wall:mouth+skew*(side*reach-z)
    const width=Math.min(1,Math.abs(x-mark)/.134,(reach-Math.abs(z))/.134)
    return profile.map(([d,h])=>{
      const w=d*Math.max(.003,width)
      const lift=w*pitch>0?pitch*(u+v*skew):-v*side*(14.115-twinEaves)/reach
      return [x+w*u,y+h*width+w*lift,z+w*v]
    })
  }
  const n=Math.ceil(length/.063),sections=[]
  for(let i=0;i<=n;i++)sections.push(end(a.map((x,j)=>x+(b[j]-x)*i/n)))
  loft(p,lead,sections,{closed:false,smooth:false,range:1600})
  return false
}

const board=stockSection('st-hughs-plate',[
  [-.5,.5],[.5,.5],[.5,-.21],[.473,-.241],[.473,-.27],[.5,-.303],[.5,-.456],
  [.453,-.5],[.227,-.5],[.212,-.45],[.227,-.413],[-.5,-.413]
])(paint)
function eaves(p){
  // The street core is offset from the two windows of the stair on the
  // garden. Garden pipe positions belong to those lights. Locations of
  // the valley sumps and the iron fittings inferred from pp.26 and 31.
  const front=face(p,0,-5.9,Math.PI),rear=face(p,0,5.9)
  for(const [f,left,right,lip] of [
    [front,1.88,7.62,9.41],[rear,-8.6,-3.4,9.41],
    [front,-5.46,-2.5,10.99],[rear,1.5,4.65,11.78]
  ]){
    const n=right-left,x=(left+right)/2
    f.box(x,lip+.036,.057,n,.127,.147,board)
    eavesGutter(f,n,lip,.178,x)
  }
  for(const [x,lip] of [[2.23,9.41],[-5.32,10.99]])
    fallPipe(front,x,lip,groundLevel(front,x),.178,.128)

  // Below the twin valleys the kitchen bay roof and service lancet
  // set different stops. Land the rear spout above the hipped skirt.
  for(const [f,x,y,stop] of [[front,-10.46,10.775,groundLevel(front,-10.22)],[rear,9.65,10.775,3.65]]){
    const u=x+(f===front?.24:0)
    eavesGutter(f,.613,y-.056,.178,(x+u)/2)
    fallPipe(f,u,y-.056,stop,.178,.141)
  }
}

export function hallRoof(p,villa,extension,detail){
  const {wall,slate}=detail,faces=[],wings=[]
  for(const [left,right,y,ridge] of [[-14.42,2.5,villaEaves,villaRidge],[2.5,14.42,twinEaves,14.115]]){
    wings.push({x:(left+right)/2,width:right-left,depth:2*reach,y,rise:ridge-y})
    const east=left>0
    const end=face(p,east?14.3:-14.3,0,east?Math.PI/2:-Math.PI/2)
    const point=u=>[u,ridge-Math.abs(u)*(ridge-y)/reach,0]
    const runs=east?[[-reach,0,reach]]:[[-reach,-3.45],[-1.99,0,1.99],[3.45,reach]]
    for(const run of runs)rake(end,run.map(point),.186,.12)
  }
  stairRoof(p,-1,2.5,5.46,10.99,faces)
  stairRoof(p,1,1.5,4.65,11.78,faces)

  function peak(model,id,side,x,width,base,eaves,top,w,sill,head){
    const f=face(p,x,side*5.9,side<0?Math.PI:0)
    gableFace(f,{width,base,eaves,rise:top-eaves,wall,thickness:.24})
    const g=model.elevation(id,f,{width,base,top})
    atticLight(g,side<0,w,sill,head,detail)
    const twin=model===extension
    const arris=[-1,0,1].map(k=>[k*width/2,(k?eaves:top)+skin,0])
    rake(g,arris,twin?.253:.143,reach-5.9,{purlins:!twin,spire:!twin})
    return arris.map(([u,y])=>[x+u,y,side*reach])
  }
  function cross(model,id,a,b){
    const front=peak(model,'street-'+id,-1,...a)
    const rear=peak(model,'garden-'+id,1,...b)
    if(model===villa&&id==='east'){
      // The two sills are level to within a course, the rakes are not.
      // Run both back to the measured lower ridge. A diagonal joining
      // the unequal slopes twists the valley lead at the bottom.
      const centre=[(a[0]+b[0])/2,villaRidge,0]
      for(const end of [front,rear]){
        const back=end.map(v=>v.map((d,i)=>d+centre[i]-end[1][i]))
        for(let i=0;i<2;i++)faces.push([end[i],end[i+1],back[i+1],back[i]])
        // Exposed cheek up to the point where the main slates catch
        // the short verge. Wrap the lower edge onto the main pitch.
        const [x,y,z]=end[0],height=y-villaEaves
        const t=height/(height+villaRidge-back[0][1])
        const apron=(x,b,h)=>[[-.132,b+.009],[-.132,b+.018],[-.012,b+.018],
          [-.012,h-.041],[.022,h-.041],[.022,b-.009]].map(([u,v])=>[x+u,v])
        const section=r=>{
          const u=x+(back[0][0]-x)*r,b=villaEaves+(villaRidge-villaEaves)*r
          return apron(u,b,b+Math.max(.079,height*(1-r/t))).map(q=>[...q,z*(1-r)])
        }
        loft(p,lead,[section(0),section(.8*t),section(t)],{smooth:false,caps:true})
      }
    }else for(let i=0;i<2;i++)
      faces.push(...roofField([front[i],front[i+1],rear[i+1],rear[i]]))
  }
  // Codd's four peaks followed by the twins. Paired with the opposite
  // measurement, not mirrored. Attic heads and sills come from p.32.
  cross(villa,'west',[-10.96,6.68,9.43,9.43,15.24,.87,10.47,12.16],
    [-11.45,5.7,9.43,9.43,15.21,.86,10.38,12.02])
  cross(villa,'east',[.31,4.38,9.43,9.81,13.89,.88,10.48,12.18],
    [-.95,4.9,9.43,9.9,13.92,.88,10.39,12.03])
  cross(extension,'inner',[7.96,5,10.3,10.71,14.32,1.09,10.46,12.01],
    [7.15,5,10.3,10.71,14.28,1.12,10.41,11.97])
  cross(extension,'outer',[12.38,3.84,10.3,10.71,13.18,.92,10.42,12.01],
    [11.975,4.65,10.3,10.71,13.13,.96,10.41,11.97])
  dormer(p,villa,-1,-4.74,1.68,11.96,13.41,wings)
  dormer(p,villa,1,-7,1.59,12.07,13.66,wings)
  const openings=hallStacks(p,detail)
  const {joints}=roofPlanes(p,{wings,faces,openings,colour:slate,thickness:skin,
    seams:joint=>leadJoint(p,joint),valleyWidth:.268})
  caps(p,joints)
  eaves(p)
}
