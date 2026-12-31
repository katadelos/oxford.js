import * as T from 'three'
import {building} from '../../architecture/building.js'
import {joinedGable} from '../../architecture/gable.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {ivy} from '../../landscape/shoots.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,groundLevel,stack,iron,trim,slate,pi,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {facingDepth} from '../../core/facade.js'

// Gloucester Green immediately before the new school. OS 1:2500 revision
// 1900, Oxford Archaeology, Worcester Street Car Park, fig.10. The later
// bus station sheet has already lost the buildings on the Red Lion island.
const plan='OS 1900, Worcester Street Car Park, fig.10. '
const rubble=material('rubble','#b7a688'),lime=material('render','#cebea1')
const brick=material('brick','#925640'),stock=material('brick','#aa7453')
const stone=material('ashlar','#c5b69a'),green='#324b40',oak='#564435',tile='#815044'

function light(f,id,x,y,width,height,lights=2,rows=4,kind='sash',paint=trim){
  f.opening({id,x,y,width,height,kind,lights,rows,trim:paint,sill:stone})
}

function gutter(f,h,x){
  eavesGutter(f,f.w,h-.031,.174)
  fallPipe(f,x,h-.031,groundLevel(f,x,.17)+.087,.174)
}

// Honey's account reproduced in Oxford Drinker 129 p.24 describes a blue
// pig in stained glass, framed in wood. The lead lines, ironwork and the
// animal's outline are a reconstruction. Both sides share one glass panel.
function pigSign(f){
  const x=-1.42,y=3.76,z=1.36
  f.part('pig-sign',{kind:'sign',x,y,z,width:.15,height:1.16,projection:2.12})
  f.box(x,4.75,1.05,.066,.087,2.16,iron)
  f.beam(x,5.29,.04,x,4.75,1.93,.05,iron)
  for(const k of sides){
    f.box(x,y+k*.57,z,.136,.106,1.53,oak)
    f.box(x,y,z+k*.71,.136,1.08,.104,oak)
    f.box(x,4.55,z+k*.49,.031,.39,.036,{ornament:iron})
  }
  const quad=mouldings(f),leaded=new T.Color('#33403e'),blue=new T.Color('#305678')
  const pane=new T.Color('#c6caa9'),rim=new T.Color('#aa8b49')
  const at=(u,v)=>[x,y+v,z+u]
  quad(pane,at(-.665,-.529),at(.665,-.529),at(.665,.529),at(-.665,.529))
  for(const k of sides){
    const p=(u,v)=>[x+k*.012,y+v,z+u]
    const bar=(a,b,c,d,w,col)=>{
      const t=w/Math.hypot(c-a,d-b),u=(d-b)*t,v=(a-c)*t
      quad(col,p(a+u,b+v),p(a-u,b-v),p(c-u,d-v),p(c+u,d+v))
    }
    for(const j of sides){
      bar(-.65,j*.462,.65,j*.462,.023,rim)
      bar(j*.605,-.51,j*.605,.51,.021,rim)
      for(const i of sides)bar(i*.604,j*.12,i*.25,j*.46,.009,leaded)
    }
    const hide=[[-.55,-.07],[-.44,.065],[-.38,.17],[-.41,.296],[-.26,.202],
      [-.11,.235],[.147,.218],[.353,.17],[.441,.046],[.398,-.124],[.303,-.162],
      [.17,-.176],[-.151,-.18],[-.329,-.137],[-.526,-.161]]
    for(let i=0;i<hide.length;i++)quad(blue,p(0,0),p(...hide[i]),p(...hide[(i+1)%hide.length]))
    for(const u of [-.26,.26])quad(blue,p(u-.057,-.15),p(u+.062,-.15),p(u+.018,-.295),p(u-.056,-.295))
    bar(.396,.088,.489,.194,.018,blue)
    bar(.487,.207,.553,.139,.016,blue)
    quad(pane,[x+k*.022,y+.034,z-.388],[x+k*.022,y+.054,z-.366],[x+k*.022,y+.008,z-.35])
  }
}

const roll=stockSection('green-wall-coping',[
  [-.5,-.5],[.5,-.5],[.5,.014],[.427,.273],[.231,.45],[0,.5],[-.231,.45],[-.427,.273],[-.5,.014]
])(brick)

// Bellamy POX0102986 (1900) places the signed gable behind the little
// washhouse. POX0105586 (1907) resolves the return under its right pitch,
// the upper casement, window box, boards and the brick coping on the left.
// Keep the 1900 enclosure. Infer the garden door and the positions of the
// street doors and hanging sign from the opposite side of the island.
function bluePig(base,depth){
  const spec={id:'gloucester-green/blue-pig',period:1900,depth,eaves:5.713,wall:lime,
    roof:{rise:3.134,cover:slate},gableEnds:[1],
    source:plan+'POX0102986 (1900), POX0105586 (1907), POX0102982 (1913). Oxford Drinker 129 p.24 quoting Honey on the doors and glass pig.',
    inferred:'Court depth, colour and joinery. Reuse the 1907 lettering and fit the second gable to the small 1913 view.'}
  const x=-1.583
  const sign=joinedGable(spec,{id:'yard-gable',x,width:3.97,rise:3.071,coping:stone,z:.116})
  const street=joinedGable(spec,{id:'street-gable',x:.24,width:3.41,rise:2.695,coping:stone,z:.106})
  spec.roof.crossings=[sign.wing,{...street.wing,x:-street.wing.x,z:-depth-street.wing.z}]
  const {front:yard,rear:f,ends}=streetRange(spec,base)
  const g=sign.build(yard)
  light(g,'loft',0,7.098,1.351,.954,3,3,'casement',green)
  g.box(0,7.641,.036,1.47,.103,.181,stone)
  g.cyl(0,8.916,.026,.054,.091,.199,stone,8)
  g.cyl(0,9.026,.026,.018,.132,.092,stone,8)
  // The board masks the sill of the top window. Two cleats project
  // above the gutter line and carry a thin lead cap folded over its rim.
  for(const k of sides){
    g.box(k*.933,6.138,.139,.078,1.397,.144,oak)
    g.box(k*1.633,6.301,.233,.074,1.306,.109,oak)
    g.box(0,6.301+k*.622,.233,3.246,.079,.109,oak)
    for(const y of [5.718,6.876])g.cyl(k*1.636,y,.292,.013,.016,.015,iron,8,0,pi/2)
  }
  g.box(0,6.301,.206,3.208,1.189,.086,green)
  g.box(0,6.998,.224,3.441,.042,.242,iron,0,0,.086)
  for(const [text,y,w] of [['THE BLUE PIG',6.671,3.07],['MORRELLS',6.306,2.671],['ALES & STOUT.',5.931,3.069]])
    g.sign(text,0,y,.254,w,.369,green,'#eddfc1',0,{font:'block',style:'oak'})

  light(yard,'casement',x,4.475,2.169,1.171,4,3,'casement')
  light(yard,'tap',x,1.696,2.116,1.219,6,3,'fixed',green)
  yard.box(x,5.151,.033,2.494,.107,.181,stone)
  yard.box(x,1.087,.227,2.139,.241,.398,oak)
  yard.box(x,1.201,.221,2.199,.047,.46,green)
  yard.obstacle(x,.206,2.139,.424)
  for(const k of sides){
    yard.box(x+k*.826,1.007,.217,.039,.074,.469,iron)
    yard.beam(x+k*.826,.698,.036,x+k*.826,1.003,.397,.042,iron)
  }
  ivy(yard,[[x,1.347,.382,1.868,.216],[x+.61,1.449,.307,.576,.19],[x-.483,1.278,.421,.557,.224]])
  yard.door({id:'yard-door',x:.365,width:1.166,height:2.142,paint:green,kind:'boarded'})
  light(yard,'room',2.792,4.354,1.476,1.511)
  gutter(yard,5.713,x-1.879)

  f.course({y:.187,height:.55,z:.012,depth:.131,material:stone})
  const attic=street.build(f)
  light(attic,'light',0,6.446,1.412,1.013,3,3,'casement')
  for(const k of sides){
    f.door({id:k>0?'north-door':'south-door',x:k*2.959,width:1.022,height:2.16,sill:.116,
      paint:green,trim,kind:'panelled',fanlight:'square',fanHeight:.364})
    light(f,'bar-'+k,k*1.084,1.691,1.875,1.818,4,4,'fixed',green)
    f.box(k*1.084,.47,.025,1.925,.42,.139,green)
    for(let i=-1;i<=1;i++)f.box(k*1.084+i*.617,.47,.101,.548,.292,.046,'#283e35')
    light(f,'chamber-'+k,k*2.627,4.331,1.247,1.315,2,3,'casement')
    stack(f,k*3.311,8.612,-depth/2,2,brick)
  }
  light(f,'middle',.24,4.331,1.472,1.315,3,3,'casement')
  const end=ends[1]
  for(const [i,y] of [1.7,4.39,6.81].entries())
    light(end,'return-'+i,0,y,i===2?.897:1.37,i===2?.99:1.592,2,i===2?2:4)
  gutter(f,5.713,f.w/2-.184)
  pigSign(f)
}

// The covered part is open to the yard over its whole length. Keep
// its slates on the same slope as the short gable beside the entrance.
function tapYard(at,range,length,depth){
  const start=13.399,w=length-start
  const store=range('tap-store',at(start,depth/2,-pi/2),depth,w,2.864,.959,brick,slate,[1])
  const f=store.ends[1]
  f.box(0,3.147,.053,.483,.571,.109,oak)
  f.box(0,3.147,.119,.419,.507,.028,'#8c7960')
  for(const k of sides){
    const x=k*.994
    light(f,'stall-'+k,x,1.842,1.262,1.117,2,2,'casement',oak)
    f.box(x,2.493,.027,1.516,.168,.193,oak)
    f.box(x,1.216,.043,1.472,.117,.242,stone)
  }
  store.front.door({id:'store',width:1.143,height:2.124,paint:green,kind:'boarded'})
  light(store.rear,'vent',0,2.041,1.863,.727,4,2,'fixed')
  const frame=at(start,0)
  const canopy=1.424,slope=2*.959/w,rise=canopy*slope
  frame.box(-canopy/2,2.883-rise/2,-depth/2,Math.hypot(canopy,rise)+.083,.089,depth+.294,slate,0,Math.atan(slope))
  const post=-canopy+.117
  frame.box(post,2.797-(canopy-.117)*slope,-depth/2,.118,.139,depth+.063,oak)
  eavesGutter(store.front,depth+.233,2.237,canopy+.048)
  for(const z of [-.096,-depth/2,-depth+.181]){
    const h=2.773-(canopy-.117)*slope
    frame.box(post,h/2,z,.101,h,.101,oak)
    frame.box(post,.118,z,.159,.302,.159,stone)
    frame.obstacle(post,z,.15,.15)
    for(const k of sides)if(z+.437*k<0&&z+.437*k>-depth)
      frame.beam(post,h-.297,z,post,h,z+.377*k,.052,oak)
  }
  for(let i=0;i<=8;i++){
    const z=-i*depth/8
    frame.beam(.034,2.812,z,-canopy,2.812-rise,z,.061,oak)
  }
  // The front pier and low roll of brick die into the washhouse,
  // leaving a clear view in from the market between pier and posts.
  const wall=at(8.39,0)
  wall.box(0,.511,-.186,2.36,1.498,.372,rubble)
  wall.obstacle(0,-.186,2.36,.372)
  wall.box(0,1.243,-.186,2.36,.062,.406,stone)
  for(let i=0;i<21;i++)wall.box((i-10)*.11,1.368,-.186,.105,.215,.423,roll)
  wall.box(1.16,.641,-.186,.298,1.635,.447,brick)
  wall.box(1.16,1.467,-.186,.331,.081,.482,stone)
  const court=at(10.305,0)
  // Return the paving round the foot of the screen and stop it short
  // of the two barrels beneath the washhouse roof.
  pavedApron(court,-.59,-depth+.482,3.683,depth-.482,5,5,.085,.044)
  pavedApron(court,1.884,-depth,1.209,.482,2,1,.089,.085)
  pavedApron(court,-3.095,-depth+.923,2.505,depth-1.377,3,5,.08,.049)
  for(const x of [-2.211,-1.426]){
    const z=-depth+.511
    for(const k of sides)court.cyl(x,.487+k*.205,z,k===1?.294:.344,k===1?.344:.294,.412,oak,18)
    for(const y of [.142,.331,.647,.843]){
      const r=.354-.121*Math.abs(y-.487)
      court.cyl(x,y,z,r,r,.038,iron,18)
    }
    court.block(x,z,.665,.665,false)
  }
}

// Bellamy POX0102986, left of the Blue Pig. The lower corner
// block has a hip and a blank upper panel over the broad sash.
function corner(f){
  const w=2.8,d=3.24,h=4.86,wall=material('render','#ae9980')
  const b=building(f,{id:'gloucester-green/island-green',period:1900,width:w,depth:d,eaves:h,
    wall,roof:{kind:'hipped',rise:1.15,cover:slate},source:plan+'Bellamy POX0102986, 1900.',
    inferred:'Division from north range, height, colour, yard door and return glazing.'})
  f.block(0,-d/2,w,d)
  f.box(0,(h-.8)/2,-d/2,w-2*facingDepth,h+.8,d-2*facingDepth,wall)
  const front=b.elevation('front',f,{base:-.8,skin:true})
  light(front,'sash',0,1.54,1.56,1.42,3,3)
  for(const k of sides){
    const side=b.elevation(k>0?'yard':'party',face(f,k*w/2,-d/2,k*pi/2),{width:d,base:-.8,skin:true})
    if(k>0)light(side,'upper',0,3.66,.91,1.05)
  }
  const rear=b.elevation('rear',face(f,0,-d,pi),{base:-.8,skin:true})
  rear.door({id:'yard',width:.94,height:2.04,kind:'boarded',paint:green})
  light(rear,'stair',0,3.53,.86,.96)
  front.course({y:2.61,height:.13,z:.044,depth:.125,material:oak})
  gutter(front,h,-1.28)
  const quad=mouldings(f,3200),roof=new T.Color(slate)
  for(const k of sides){
    const a=[-k*(w/2+.12),h,-d/2+k*(d/2+.12)],c=[-a[0],h,a[2]]
    const peak=[0,h+1.15,-d/2+k*(d-w)/2]
    quad(roof,a,c,peak)
    quad(roof,c,[-a[0],h,-d-a[2]],[0,peak[1],-d-peak[2]],peak)
    for(const p of [a,c])f.beam(...p,...peak,.086,iron)
  }
}

// The west side is deeply indented on fig.10. Take the east face
// in one straight line, reserving the white notch for the pub yard.
function island(){
  const base=run(84.73,60.79,86.32,78.37)
  // Local distances south along the lane, then east into the plot.
  const at=(south,east,yaw=0)=>face(base,south-base.w/2,-east,yaw)
  const width=8.71,cut=8.288,cap=3.04,depth=4.48
  function range(id,p,w,depth,eaves,rise,wall,cover,gableEnds){
    p.w=w
    return streetRange({id:'gloucester-green/island-'+id,depth,eaves,wall,
      roof:{rise,cover},gableEnds,source:plan+'Island by the PH on Red Lion Square.',
      period:1900,inferred:'Court boundary, tenement divisions, roof forms and joinery.'},p)
  }
  const pub=at((base.w+cut)/2,depth)
  pub.w=base.w-cut
  bluePig(pub,width-depth)
  tapYard(at,range,base.w,depth)

  const north=range('north',at(0,width/2,-pi/2),width,cap,6.12,1.61,brick,slate,sides)
  const n=north.front
  n.door({id:'door',x:2.96,width:1.02,height:2.08,paint:green})
  for(const x of [-2.88,-.96,.91])light(n,'ground-'+x,x,1.64,1.13,1.45)
  for(const x of [-2.88,-.96,.91,2.96])light(n,'upper-'+x,x,4.59,1.04,1.39)
  for(const k of sides)light(north.ends[k],'return',0,4.59,1.08,1.42)
  light(north.rear,'court',-.49,4.63,.69,1.14)
  gutter(n,6.12,-4.09)
  stack(n,-2.16,7.59,-cap/2,2,brick)

  corner(at((cap+5.84)/2,0))
  const shed=range('washhouse',at(7.21,1.02,pi/2),2.04,1.37,2.86,.92,rubble,slate,[-1])
  shed.front.door({id:'washhouse',width:.91,height:1.99,paint:oak,kind:'boarded'})
  shed.ends[-1].course({y:.27,height:.62,z:.011,depth:.091,material:stone})

  const east=range('east',at((cap+cut)/2,width,pi),cut-cap,4.23,6.76,1.94,lime,tile)
  const e=east.front,r=east.rear
  e.door({id:'door',x:-1.47,width:.97,height:2.12,paint:oak,kind:'boarded'})
  light(e,'ground',.837,1.65,1.19,1.46)
  for(const x of [-1.47,.837])light(e,'upper-'+x,x,5.07,1.11,1.48)
  gutter(e,6.76,2.326)
  stack(e,.02,8.52,-2.12,2,brick)
  r.door({id:'court',x:.983,width:.94,height:2.05,paint:green,kind:'boarded'})
  light(r,'scullery',-1.327,1.84,.91,1.06,2,3,'casement')
  for(const x of [-1.327,.983])light(r,'room-'+x,x,5.12,1.06,1.37)
  gutter(r,6.76,-2.32)
}

// South of the main aisle. The inner rectangle and outer pen boundary on
// the 1900 plan match the long, top-lit room and lower skirt in Aerofilms
// EPW024628 (1928). Leave the covered walk outside the core accessible.
function settlingRoom(){
  const f=run(20.44,89.79,31.35,90.63),w=f.w,d=7.34,h=4.97,rise=2.22
  const b=building(f,{id:'gloucester-green/settling-room',period:1900,width:w,depth:d,eaves:h,
    wall:stock,source:plan+'Taunt POX0116265 (1890–1900), POX0087580, east hip and verandah. Oxford Civic Society, Changing Oxford, p.35, settling room.',
    inferred:'Height from east bay proportions, other elevations, lantern construction, paint and doors.',
    roof:{kind:'hipped',rise,cover:slate}})
  f.box(0,(h-.62)/2,-d/2,w-2*facingDepth,h+.62,d-2*facingDepth,stock)
  const a=8.18,c=5.75
  // The OS hatch extends to the covered perimeter. Only the room
  // and the individual posts below obstruct the public walk.
  f.footprint(0,-d/2,2*a,2*c)
  f.block(0,-d/2,w,d,false)
  b.part('canopy',{kind:'canopy',x:0,y:2.96,width:a*2,depth:c*2,height:.57})
  // Open hipped apron and four upper roof pitches. The two rings meet at
  // the wall, leaving a band of fixed lights above the canopy on all sides.
  const quad=mouldings(f,3200),roof=new T.Color(slate),edge=new T.Color(iron)
  function ring(x,z,y){
    return [[-x,y,-d/2+z],[x,y,-d/2+z],[x,y,-d/2-z],[-x,y,-d/2-z]]
  }
  const edgeLow=ring(a,c,2.675),edgeHigh=ring(a,c,2.786)
  const neck=ring(w/2-.03,d/2-.03,3.24)
  const eaves=ring(w/2+.22,d/2+.22,h+.07)
  f.box(0,h+.027,-d/2,w+.44,.093,d+.44,green)
  const ridge=ring((w-d)/2,0,h+rise)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(edge,edgeLow[i],edgeLow[j],edgeHigh[j],edgeHigh[i])
    quad(roof,edgeHigh[i],edgeHigh[j],neck[j],neck[i])
    if(i%2)quad(roof,eaves[i],eaves[j],ridge[j])
    else quad(roof,eaves[i],eaves[j],ridge[j],ridge[i])
    f.beam(...eaves[i],...ridge[i],.107,iron)
    f.beam(...edgeHigh[i],...neck[i],.079,iron)
  }
  f.box(0,h+rise,-d/2,w-d+.1,.132,.154,iron)
  // The short end faces the camera across the eastern pens. A little
  // triangular vent breaks the near hip below the ridge lantern.
  const end=w/2-1.12,base=h+.07+(rise-.07)*1.34/(d/2+.22)
  const toe=[end,base,-d/2-.54],heel=[end,base,-d/2+.54]
  const apex=[end,base+.49,-d/2],back=[end-.49*(d/2+.22)/(rise-.07),base+.49,-d/2]
  quad(edge,toe,heel,apex)
  for(const point of [toe,heel]){
    quad(roof,point,apex,back)
    f.beam(...point,...apex,.077,green)
  }
  f.beam(...toe,...heel,.067,green)
  const y=h+rise,z=-d/2
  b.part('lantern',{kind:'lantern',x:0,y:y+.91,z,width:1.21,depth:1.21,height:1.82})
  f.box(0,y+.035,z,1.03,.77,1.03,green)
  f.box(0,y+.407,z,1.15,.102,1.15,iron)
  f.box(0,y+.775,z,.92,.65,.92,'#3d4543')
  for(const k of sides){
    for(const j of sides)f.box(k*.46,y+.775,z+j*.46,.087,.68,.087,green)
    f.box(0,y+.775,z+k*.47,.046,.68,.051,green)
    f.box(k*.47,y+.775,z,.051,.68,.046,green)
  }
  f.box(0,y+1.142,z,1.19,.11,1.19,green)
  // Batch the cap and pointer with the roof. Retain the fine ironwork
  // at close range even on mobile.
  const rim=ring(.643,.643,y+1.197),peak=[0,y+1.94,z]
  for(let i=0;i<4;i++)quad(roof,rim[i],rim[(i+1)%4],peak)
  const vane={ornament:iron}
  f.box(0,y+2.39,z,.048,1.12,.048,vane)
  f.box(0,y+2.72,z,1.04,.037,.039,vane)
  f.box(-.39,y+2.72,z,.237,.166,.042,vane)
  quad(edge,[.36,y+2.62,z],[.62,y+2.72,z],[.36,y+2.82,z])
  const faces=[]
  for(const k of sides){
    const g=k===1?f:face(f,0,-d,pi)
    const side=face(f,k*w/2,-d/2,k*pi/2)
    for(const [name,p,width,n] of [[k===1?'south':'front',g,w,5],[k===1?'east':'west',side,d,3]]){
      const s=b.elevation(name,p,{width,base:-.62,skin:true})
      faces.push(s)
      s.box(0,h-.061,.077,width+.27,.129,.232,green)
      const bays=n===3?6:8,spacing=(width-.3)/bays
      for(let i=0;i<bays;i++){
        const x=(i-(bays-1)/2)*spacing
        light(s,'clerestory-'+i,x,3.987,spacing-.186,1.052,2,2,'fixed',green)
      }
      // The pale tablet is legible as a shape only.
      if(name==='east')s.box(0,4.722,.081,.715,.346,.121,stone)
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*(width-.3)/n
        if(i===2&&n===5){
          s.door({id:'entry',width:1.62,height:2.327,sill:.087,paired:true,kind:'glazed',paint:green})
          s.box(0,2.525,.045,1.985,.139,.248,stone)
        }else light(s,'sash-'+i,x,1.644,1.281,1.531,3,4,'sash',green)
      }
    }
    // Posts sit inside the drip line. Corners belong to the long sides.
    for(const [p,half,z,n] of [[g,a-.28,c-d/2-.27,5],[side,c-.27,a-w/2-.28,3]]){
      p.box(0,2.649,z,half*2+.13,.183,.154,green)
      const start=n===5?0:1
      for(let i=start;i<=n-start;i++){
        const x=(2*i/n-1)*half
        p.cyl(x,1.284,z,.066,.094,2.646,green,8)
        p.cyl(x,.124,z,.135,.152,.347,iron,8)
        p.cyl(x,2.465,z,.165,.078,.208,green,8)
        for(const [y,r,t] of [[.284,.142,.024],[.314,.115,.033],[2.362,.098,.017],
          [2.391,.112,.021],[2.526,.159,.019]])p.cyl(x,y,z,r,r,t,green,16)
        p.box(x,2.559,z,.293,.041,.209,green)
        p.obstacle(x,z,.235,.235)
        for(const j of sides)if(i+j>=0&&i+j<=n){
          p.beam(x,2.107,z,x+.537*j,2.59,z,.068,{ornament:green})
          for(const [u,y] of [[.127,2.224],[.401,2.469]])
            p.cyl(x+j*u,y,z,.016,.016,.094,iron,8,0,pi/2)
        }
      }
    }
  }
  perimeter(faces).moulding({y:.172,colour:stone,profile:[
    [0,-.372],[.079,-.372],[.079,.171],[.068,.197],[.068,.216],[.082,.218],[.082,.243],[0,.271]]})
}

function mortuary(){
  const {front:f,rear,ends}=streetRange({
    id:'gloucester-green/mortuary',period:1900,from:[18.92,104.27],to:[29.74,105.31],
    depth:7.01,eaves:3.91,wall:brick,roof:{rise:2.27,cover:slate},gableEnds:sides,
    source:plan+'Mortuary label and hatching on the south boundary of the pens.',
    inferred:'Gabled roof, vents, high-level windows, materials and boarded doors.'})
  f.door({id:'double',sill:.068,width:2.29,height:2.838,paint:oak,kind:'boarded',paired:true,trim:stone})
  f.box(0,3.058,.029,2.78,.233,.261,stone)
  for(const k of sides){
    for(const wall of [f,rear])light(wall,'high-'+k,k*3.37,2.52,1.359,1.139,3,3,'casement',green)
    const end=ends[k]
    light(end,'high',0,2.52,1.359,1.139,3,3,'casement',green)
    end.part('vent',{kind:'vent',x:0,y:4.63,width:1.324,height:.856})
    end.cut(0,4.63,1.324,.856)
    end.box(0,4.63,-.131,1.323,.855,.024,iron)
    for(let i=-3;i<=3;i++)end.box(0,4.63+i*.116,-.028,1.328,.04,.192,oak,0,0,.49)
    for(const j of sides)end.beam(j*3.537,3.85,.084,0,6.135,.084,.131,trim)
  }
  for(const s of [f,rear]){
    s.course({y:.123,z:.016,height:.484,depth:.118,material:stone})
    s.box(0,3.46,.019,s.w,.117,.178,stock)
    gutter(s,3.91,-s.w/2+.19)
  }
}

export function greenFront(){
  island()
  settlingRoom()
  mortuary()
}
