import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,run,sides,groundLevel,gradedSill} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {portals} from '../../architecture/portal.js'
import {retain} from '../../core/placement.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {gardenWall,rail,gatePier} from './newRoadEdges.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {facingDepth} from '../../core/facade.js'

const stone='#c7b599',trim='#decdaa',edge='#a18e70',iron='#34312b',cover='#744b3c'
const rubble=material('rubble','#b8a689')
const source='HE 1121996. Oxfordshire Buildings Index, New Rd, JOJ 18 Oct 1862. OS 25-inch city. Street View gYKZaIvx2i9j8Q84cjibNQ, Sept 2024, three gables and opening patterns. Aug 2024 Street View from 115.73 335.66, paired gables facing Bulwarks Lane.'
const inferred='Rear openings, railings, door and side light dates, roof junctions, east wing depth and colour inferred. Original registry before college use.'

// Six lobes, each with a short neck where it opens onto the centre.
// Cut the spandrel back to the same rebate as the paired lights below.
function wheel(f,id,x,y,r,blind=false){
  const w=2.08*r
  const outer=[[-w/2,-w/2],[-w/2,w/2],[w/2,w/2],[w/2,-w/2]]
  f.opening({id,x,y,width:w,height:w,kind:'tracery',lights:1,bars:0},()=>{
    const draw=mouldings(f,620),trace=stoneTrace(draw)
    const ring=roundel(x,y,r),inner=ring.map(([u,v])=>[x+.89*(u-x),y+.89*(v-y)])
    const cuts=[roundel(x,y,r*.791,6,pi/6)]
    const back=insetContour(cuts[0],r*.047)
    const pale=new Color(trim),stonework=new Color(stone)
    trace.plane(stonework,0,outer.map(([u,v])=>[x+u,y+v]),[ring])
    trace.bevel(pale,ring,0,inner,-.075)
    trace.plane(pale,-.075,inner,cuts)
    trace.bevel(stonework,cuts[0],-.075,back,-.118)
    trace.bevel(stonework,back,-.118,back,-.146)
    if(blind)trace.plane(new Color(edge),-.146,back)
    else{
      stoneTrace(glassFaces(f,621)).plane(new Color('#46575a'),-.146,back)
      for(let j=0;j<6;j++){
        const t=(j+.5)*pi/3
        retain(f,'rose-leading').beam(x,y,-.132,x+r*.752*Math.cos(t),y+r*.752*Math.sin(t),-.132,.024,iron)
      }
    }
  })
}

function windows(order,f,foils){
  // Each two-light frame has its own enclosing pointed hood. The
  // transom occurs in the lights, below the little open quatrefoil.
  const light={tiers:[{head:1.44},{rise:.415,cusps:3}]}
  for(const k of sides){
    const x=k*1.075
    const tier={head:2.21,arch:.33,lights:[light,light]}
    order.window(f,{id:'pair-'+k,x,sill:1.06,width:1.81,height:3.24,rise:1.21,pitch:0,
      design:foils?{tiers:[tier,{roundel:{radius:.263,y:2.685,foils:4}}]}:{lights:[light,light]}})
    order.label(f,{x,spring:3.09,width:2.015,rise:1.31,stops:false})
  }
}

function enclosure(f,gate){
  const a=gate-1.08,b=gate+1.08
  for(const [l,r] of [[-f.w/2,a],[b,f.w/2]]){
    const x=(r+l)/2,w=r-l,z=1.52
    f.box(x,-.148,z,w,1.57,.344,rubble)
    f.box(x,.66,z,w,.115,.428,stone)
    f.obstacle(x,z,w,.35)
    rail(f,l+.074,r-.074,.717,z,.796,'probate-front')
  }
  for(const x of [a,b]){
    f.box(x,.27,1.52,.49,2.45,.49,rubble)
    f.box(x,1.53,1.52,.57,.126,.57,stone)
    f.obstacle(x,1.52,.5,.5)
  }
  const sill=Math.max(groundLevel(f,gate,1.35)+.16,.17)
  f.box(gate,sill-.173,.61,1.75,.346,1.24,edge)
}

// C. Buckeridge, 1863. HE's 'round headed' pairs have pointed labels
// and cusps on the standing building. The three gables differ both in
// height and purpose. The third, narrowest one actually sits over the door.
export function probateRegistry(){
  const s=run(91.34,321.31,107.25,330.08),w=s.w,base=-1.36,h=6.38,d=10.43,rise=3.74
  // The rear leaf steps clear of the curve into Bulwarks Lane. The
  // OS notch sits behind the last pair of lights. Its extent and the
  // lower continuation of the roof are deductions from lane clearance.
  const shift=3.358,shallow=6.34,joint=w/2-shift
  const outline=[[-w/2,0],[w/2,0],[w/2,-shallow],[joint,-shallow],[joint,-d],[-w/2,-d]].map(p=>s.survey(...p))
  const model=building(s,{id:'new-road/probate',period:1907,source,inferred,width:w,
    outline,base,depth:d,eaves:h,wall:rubble,roof:{kind:'pitched',rise,cover}})
  const order=gothicOrder(s,{stone,trim,edge,style:'earlyEnglish'})
  const wings=[]
  const front=model.elevation('front',s,{skin:true})
  const widths=[w-shift,shift],depths=[d,shallow]
  for(const i of [0,1]){
    const width=widths[i],depth=depths[i],centre=i?joint+shift/2:-shift/2,peak=rise*depth/d
    if(!i)wings.push({x:centre,width:width+.057,depth,y:h,rise:peak,z:-depth/2})
    s.box(centre,(base+h)/2,-depth/2,width-2*facingDepth,h-base,depth-2*facingDepth,rubble)
    s.block(centre,-depth/2,width,depth)
    const rear=model.elevation(i?'recess':'rear',face(s,centre,-depth,pi),{width,skin:true})
    for(const x of i?[0]:[-5.814,-2.91,0,2.91,5.814]){
      for(const y of [2.18,5.04])rear.opening({id:'records-'+x+'-'+y,x,y,width:1.36,
        height:1.96,lights:2,kind:'square',rows:5,bars:1})
    }
    if(i){
      // The rainhead sits in the valley between the two pitches.
      // The two pairs of cusped lights are not centred alike and
      // only the inner one has a common hood.
      const span=shallow/2,rake=2.214
      for(const j of [0,1]){
        const z=-(j+.5)*span
        wings.push({x:centre,width:width+.049,depth:span+.013,y:h,rise:rake,z})
        for(const k of sides){
          const side=face(s,centre+k*width/2,z,k*pi/2)
          gableFace(side,{width:span,base:k<0?h:base,eaves:h,rise:rake,wall:rubble})
          if(k<0)continue
          const f=model.elevation(j?'lane-back':'lane',side,{width:span,top:h+rake})
          f.opening({id:'slit',x:0,y:7.813,width:.141,height:.661,kind:'fixed',lights:1,rows:1})
          for(const t of sides){
            f.beam(t*span/2,h+.023,.016,0,h+rake+.025,.016,.095,stone)
            f.beam(t*span/2,h+.085,-.061,0,h+rake+.089,-.061,.073,edge)
          }
          const x=j?-.127:.448,light={tiers:[{head:1.197},{rise:.339,cusps:3}]}
          const pair={id:'upper',x,sill:3.921,width:1.323,height:2.157,pitch:.168,
            jamb:.107,design:{lights:[light,light]}}
          if(j){
            order.window(f,{...pair,rise:.645,design:{tiers:[{head:1.904,arch:.172,lights:[light,light]}]}})
            order.label(f,{x,width:1.492,spring:5.433,rise:.741,stops:false})
            for(const n of [-1,0,1])order.window(f,{id:'clerk-'+n,x:n*.668,sill:1.138,
              width:.614,height:1.874,rise:.409,jamb:.068,pitch:.158,design:{tiers:[{head:.995},{rise:.316,cusps:3}]}})
          }else{
            order.window(f,{...pair,rise:.243})
            const sill=gradedSill(f,.074,1.056,.097)
            historicDoor(f,{id:'clerk',x:.074,sill,width:1.056,height:2.657,rise:.664,
              kind:'boarded',boards:7,paint:'#65432d',trim:stone,projection:.09})
            order.label(f,{x:.074,width:1.429,spring:sill+1.993,rise:.857,stops:false})
            f.box(.074,sill-.088,.096,1.411,.176,.383,stone)
          }
        }
      }
      const flank=face(s,w/2,-span,pi/2)
      downpipe(flank,{path:[[0,h-.381,.121],[0,3.423,.121],[0,.24,.121],[0,.17,.242]]})
      downpipe(flank,{radius:.036,path:[[-2.805,3.936,.139],[-2.805,3.776,.139],[-2.641,3.626,.139],
        [2.107,3.382,.139],[2.241,3.048,.139],[2.241,.47,.139],[2.241,.349,.24]]})
      continue
    }
    for(const k of sides){
      const side=face(s,centre+k*width/2,-depth/2,k*pi/2)
      gableFace(side,{width:depth,base,eaves:h,rise:peak,wall:rubble})
      const end=model.elevation(k<0?'garden':'return',side,{width:depth,top:h+peak})
      if(k===1){
        for(const y of [2.22,5.02])end.opening({id:'back-'+y,x:3.192,y,width:1.34,height:1.96,
          lights:2,kind:'square',rows:4,bars:1})
        continue
      }
      for(const x of [-3.4,0,3.4])for(const y of [2.22,5.02]){
        end.opening({id:'side-'+x+'-'+y,x,y,width:1.34,height:1.96,lights:2,kind:'square',rows:4,bars:1})
      }
      end.opening({id:'vent',x:0,y:7.28,width:.66,height:1.34,kind:'pointed',lights:1,bars:0})
      for(const t of sides)end.beam(t*depth/2,h+.065,.052,0,h+peak+.07,.052,.164,trim)
    }
  }
  function gable(id,x,width,r){
    const plane=face(s,x,0)
    front.aperture({x,width,base,top:h})
    gableFace(plane,{width,base,eaves:h,rise:r,wall:rubble})
    const g=model.elevation(id,plane,{width,top:h+r})
    const length=d*r/(rise*2)+.05
    wings.push({x,z:-length/2+.034,y:h,width:length,depth:width+.04,rise:r,yaw:pi/2})
    for(const k of sides)g.beam(k*width/2,h+.061,.023,0,h+r+.069,.023,.157,stone)
    return g
  }
  const left=-w/2+2.365,centre=left+5.21,gate=3.474
  const rose=gable('west',left,4.73,2.33)
  windows(order,rose,true)
  wheel(rose,'rose',0,5.78,1.022)
  order.label(rose,{spring:5.78,width:2.13,rise:1.065,pointed:false,stops:false})
  rose.opening({id:'slit',x:0,y:7.57,width:.137,height:.63,kind:'fixed',lights:1,rows:1})
  const main=gable('middle',centre,5.69,3.41)
  windows(order,main,false)
  const light={tiers:[{head:1.18},{rise:.373,cusps:3}]}
  order.window(main,{id:'triple',x:0,sill:4.72,width:2.92,height:3.28,rise:1.43,pitch:0,
    design:{tiers:[{head:2.08,arch:.35,lights:[light,light,light]},
      {lights:[{roundel:{y:2.456,radius:.242,foils:4}},{roundel:{y:2.456,radius:.242,foils:4}}]}]}})
  order.label(main,{spring:6.57,width:3.08,rise:1.53,stops:false})
  main.opening({id:'slit',x:0,y:8.92,width:.14,height:.64,kind:'fixed',lights:1,rows:1})
  const entry=gable('porch',gate,2.46,1.63)
  portals({stone,trim})(entry,{id:'entrance',width:1.521,height:3.067,spring:2.04,cut:true,gates:true})
  for(const k of sides){
    order.window(front,{id:'clerk-'+k,x:gate+k*1.657,sill:1.09,width:.772,
      height:2.38,rise:.53,pitch:.181,jamb:.085,design:{tiers:[{head:1.32},{rise:.396,cusps:3}]}})
    order.window(entry,{id:'upper-'+k,x:k*.439,sill:4.55,width:.773,height:2.267,rise:.57,pitch:.19,
      jamb:.078,design:{tiers:[{head:1.15},{rise:.378,cusps:3}]}})
  }
  wheel(entry,'upper-boss',0,7.26,.285,true)
  wheel(entry,'lower-boss',0,3.834,.286,true)
  for(const k of sides)order.window(front,{id:'right-'+k,x:6.991+k*.559,sill:1.072,width:.975,
    height:2.614,rise:.54,pitch:.22,design:{tiers:[{head:1.44},{rise:.404,cusps:3}]}})
  front.opening({id:'right-upper',x:6.991,y:5.185,width:.728,height:1.638,kind:'square',lights:1,bars:1})
  order.finish()
  enclosure(front,gate)
  // Set back the rail for the clerk’s gate. Its sweep leaves the
  // entire width of the stair outside the Registry wall.
  const street=front.survey(w/2,1.52),a=[107.221,331.646],b=[108.683,331.728]
  gardenWall([street,a],.609,{rails:.812})
  gardenWall([b,[109.44,331.43],[110.343,330.998],[110.963,330.392],
    [111.326,329.746],[111.49,329.05]],.883,{rails:.633})
  const entryGate=run(...a,...b)
  for(const k of sides)gatePier(entryGate,k*entryGate.w/2,1.16,.334)
  parcel([street,[109.44,331.43],[111.413,329.01],[110.94,324.15],[109.98,321.1],
    [107.31,322.796],[107.25,330.08]],gravel)
  for(const x of [left+2.37,w/2-.15])front.cyl(x,h/2,.093,.056,.056,h,iron,8)
  roofPlanes(s,{wings,thickness:.088,colour:cover})
  for(const [x,n] of [[-6.12,1],[-.91,2]]){
    for(let j=0;j<n;j++){
      const u=x+j*.511
      s.cyl(u,10.16,-d/2,.216,.263,2.89,stone,8)
      for(const y of [10.68,11.23,11.61])s.cyl(u,y,-d/2,.287,.24,.161,trim,8)
      s.cyl(u,11.826,-d/2,.133,.16,.36,'#926345',9)
    }
  }
}
