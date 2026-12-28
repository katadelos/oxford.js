import {eavesGutter} from './roofs/eavesIron.js'
import {workroom,workroomLight} from './workroom.js'
import {stockSection} from './geometry/stock.js'
import {gaugedHead} from './masonry/gaugedHead.js'
import {retain} from '../core/placement.js'
import {material} from './materials.js'
import {run,sides,slate,gradedSill,groundLevel} from './range.js'
import {streetRange} from './stoneRange.js'

const iron=material('iron','#383d3a'),dress=material('ashlar','#c9bca2')
const timber='#554032',stoneFoot=.097

// Taunt's spinning room POX0117025, 1898. The light lining follows
// the slates right up to the ridge. The broad ties carry the pendant
// rail and hang below the inclined struts. Infer the ironwork at the
// king post and size the principals from the actual span and masonry.
function millTrusses(frame,{depth:d,bays,rise,workroom:room,levels},eaves,floor){
  const f=retain(frame,'mill-truss',380),w=frame.w,a=d/2,pitch=rise/a
  const paint=material('paint','#d3cdbb'),lining=material('wood','#aca187')
  const angle=Math.atan(pitch),cos=Math.cos(angle)
  const loft=room.level-frame.datum+(levels-1)*floor
  const plate=eaves-.318,peak=eaves+rise-.235/cos
  // Above the fall beside the upper and cross mills the machinery
  // floor runs high against the eaves. Raise the tie to clear the
  // shaft bearings and joint it to the principals further up the slope.
  const tie=room.shafts?Math.max(plate,loft+3.258):plate
  const joint=tie>plate?.224+(a-.224)*(tie-eaves+.234)/(peak-eaves+.092):.15
  const spacing=w/bays,step=w/Math.ceil(w/.545)
  for(const k of sides){
    const z=-a+k*a/2
    f.box(0,eaves+rise/2-.095/cos,z,w-.31,.041,a/cos,lining,0,0,k*angle)
    for(let i=.5;i*step<w;i++)
      f.box(i*step-w/2,eaves+rise/2-.164/cos,z,.081,.112,a/cos,paint,0,0,k*angle)
    f.box(0,eaves-.14,k*(a-.258)-a,w-.3,.244,.257,paint)
    const n=Math.ceil(a/2.7)
    for(let j=1;j<n;j++)
      f.box(0,eaves+rise*j/n-.296/cos,k*a*(1-j/n)-a,w-.3,.179,.14,paint,0,0,k*angle)
  }
  f.box(0,peak,-a,w-.31,.279,.172,paint)
  for(let i=1;i<bays;i++){
    const x=(i-bays/2)*spacing
    f.box(x,tie,-a,.211,.286,d-2*joint+.084,paint)
    f.box(x,(peak+tie)/2,-a,.194,peak-tie,.204,paint)
    for(const k of sides){
      const outside=k*(a-.224)-a,y=peak-.224*pitch
      // Seat the rafter in the tie, hold the king post with a
      // stirrup under the beam, and splay struts to the purlins.
      f.beam(x,eaves-.234,outside,x,peak-.142,-a,.215,paint)
      f.beam(x,tie+.145,k*.114-a,x,(eaves+y)/2-.165,k*a*.54-a,.143,paint)
      f.box(x+k*.112,tie+.074,-a,.02,.449,.089,iron)
      f.cyl(x+k*.133,tie+.23,-a,.027,.027,.036,iron,6,Math.PI/2)
      // The anchors turn through the plate at the foot of the rafter.
      const wall=(k-1)*a
      if(tie>plate){
        f.box(x,plate,wall-k*.238,.211,.286,.476,paint)
        f.cyl(x,tie,wall-k*joint,.041,.041,.246,iron,6,Math.PI/2)
      }
      f.box(x,plate,wall+k*.019,.244,.285,.056,iron)
      f.cyl(x,plate,wall+k*.061,.053,.053,.058,iron,6,0,Math.PI/2)
    }
    f.box(x,tie-.149,-a,.245,.021,.089,iron)
  }
  // The pendants share a rail at the workroom ceiling datum.
  const top=Math.min(loft+room.ceiling,eaves-.24)
  f.box(0,top+.052,-a,w-.32,.108,.141,paint)
  for(let i=1;i<bays;i++){
    const x=(i-bays/2)*spacing
    if(top+.106<tie-.142)f.box(x,(top+tie)/2,-a,.112,tie-top,.119,paint)
  }
  // The journal plates in textile.shaftLine finish at 2.882 m.
  // Infer continuous whitewashed bearers packed up to each tie,
  // with the short gable trimmer carried by the parallel runs.
  if(room.shafts){
    const {rows,cross}=room.shafts,seat=loft+2.88
    for(const z of rows){
      f.box(0,seat+.105,z,w-.56,.21,.238,paint)
      for(let i=1;i<bays;i++){
        const x=(i-bays/2)*spacing
        if(tie-.143>seat+.21)f.box(x,(seat+tie)/2,z,.191,tie-seat,.199,paint)
        for(const k of sides){
          const u=x+k*.142
          f.box(u,tie+.155,z,.126,.027,.091,iron)
          f.cyl(u,(tie+seat+.149)/2,z,.016,.016,tie-seat+.171,iron,8)
          f.cyl(u,seat-.012,z,.034,.034,.028,iron,6)
        }
      }
    }
    if(rows.length>1){
      let end=rows[0]-.628
      for(const z of rows){
        f.box(cross,seat+.105,(end+z-.119)/2,.238,.21,z-.119-end,paint)
        end=z+.119
      }
      f.box(cross,seat+.105,end+.255,.238,.21,.51,paint)
    }
  }
}

// The two leaves in POX0117058 stand open at the upper loading floor.
// Pivot clear of the scrolls of the tackle. Keep the full width between
// the two cheeks of the lining above the thinner iron-edged sill.
function loadingDoors(f,id,x,sill,w,h){
  const g=retain(f,'hoist-shutters'),oak=material('wood',timber)
  f.aperture({x,base:sill,width:w,top:sill+h,part:id})
  f.part(id,{kind:'loading',x,y:sill+h/2,width:w,height:h})
  g.box(x,sill-.058,-.104,w+.28,.137,.642,dress)
  g.box(x,sill-.012,.226,w+.23,.068,.027,iron)
  for(const k of sides){
    const u=x+k*(w/2+.042),leaf=w/2-.044
    g.box(u,sill+h/2,-.102,.133,h,.581,oak)
    g.box(u,sill+h/2,.216,.121,h-.061,.132,oak)
    const n=Math.ceil(leaf/.226)
    for(let i=0;i<n;i++)
      g.box(u,sill+h/2,.274+leaf*(i+.5)/n,.074,h-.066,leaf/n-.005,oak)
    g.beam(u+k*.047,sill+.294,.322,u+k*.047,sill+h-.294,.234+leaf,.084,oak)
    for(const v of [sill+.271,sill+h-.271]){
      g.box(u+k*.058,v,.274+leaf/2,.067,.141,leaf,oak)
      g.box(u-k*.049,v,.234+leaf*.38,.024,.079,leaf*.8,iron)
      g.cyl(u-k*.06,v,.227,.043,.043,.226,iron,8)
      for(const z of [.36,.241+leaf*.68])g.cyl(u-k*.063,v,z,.022,.022,.034,iron,6,Math.PI/2)
    }
  }
}

// Taunt, POX0116802 (Lion Brewery, 1897) and POX0117058 (Early's,
// 1898). A shallow arch above the iron frame, a much plainer square
// head on the return. Infer the number of headers and breadth of bed.
// Both edges follow the iron light's half ellipse at its .23 m spring.
export const worksArch=gaugedHead('works-arch',19,t=>{
  const a=t*Math.PI/2,x=Math.sin(a),y=Math.cos(a)
  return [[.412*x,.59*y-.5],[.5*x,y-.5]]
})
const lintel=stockSection('works-lintel',[
  [-.5,-.5],[.26,-.5],[.29,-.44],[.33,-.5],[.46,-.5],[.5,-.45],[.5,.31],[.14,.5],[-.5,.5]
])
const plinth=stockSection('works-plinth',[
  [-.5,-.5],[.5,-.5],[.5,.43],[.1,.5],[-.5,.5]
])
// The thick lower stage of a working stone mill takes the joist ends.
// Return it through the cut leaf, including both cheeks of an open bay.
// The smaller sheds only need the weathered foot. Dimensions inferred.
function stoneBase({front,rear,ends},spec,base,shoulder,out){
  const foot=base+.21,foundation=material('weatheredAshlar','#968871')
  function stage(f,wall,mitres,bind=false){
    if(out){
      f.course({y:(shoulder+foot)/2,height:shoulder-foot,depth:2*out,material:wall})
      f.moulding({y:shoulder,mitres,colour:'#b4a585',profile:[
        [-.01,0],[.046,0],[.05,.012],[.055,0],[.081,0],[.081,.055],[.018,.092],[-.01,.092]
      ]})
    }
    // Over the sloping race bank nearly a metre of this dressed
    // footing is exposed. Carry the long beds through the corner
    // below the thresholds. The top weathering turns at the jambs.
    const [left,right]=bind?mitres.map(k=>k*stoneFoot):[0,0]
    f.box((right-left)/2,base-.503,stoneFoot/2,f.w+left+right,1,stoneFoot,foundation)
    f.moulding({y:foot,mitres,colour:foundation,profile:[
      [-.01,-.213],[stoneFoot,-.213],[stoneFoot,-.148],[.092,-.143],[.092,-.08],[out,0],[-.01,0]
    ]})
  }
  const turns=sides.map(k=>Number(!!ends[k]))
  stage(front,spec.wall,turns,true)
  stage(rear,spec.wall,turns.slice().reverse(),true)
  for(const k of sides)if(ends[k]){
    stage(ends[k],spec.gableWall??spec.wall,[1,1])
    // A long binder turns into the gable between the two mitred beds.
    if(out)for(const f of [front,rear]){
      const side=f===front?k:-k
      f.box(side*(f.w/2-.126),(foot+shoulder)/2,-.119,.354,shoulder-foot,.338,spec.wall)
    }
  }
}

// A half-brick projection at the truss and beam bearings. Leave the
// intermediate panels flat on low sheds unless they carry a door head.
function brickPiers(f,n,entries,eaves,storeys,wall,ends){
  const pitch=f.w/n
  for(let i=0;i<=n;i++){
    const corner=!i||i===n
    if(corner&&!ends.includes(i?1:-1))continue
    if(!corner&&storeys===1&&!entries.includes(i-1)&&!entries.includes(i))continue
    // Return the corner pier through the gable, leaving room for the
    // case of a wide loading door even in the shortest end bay.
    const axis=pitch*(i-n/2)
    let width=corner?.456:.342
    if(corner)for(const o of f.courseStops(0,eaves)){
      const gap=Math.abs(axis-o.x)-o.width/2
      width=Math.min(width,gap-.02)
    }
    if(width<.114)continue
    const x=axis+(corner?(i?-1:1)*(width-.095)/2:0)
    const bed=groundLevel(f,x)+.36,head=eaves-.197
    f.box(x,(bed+head)/2,corner?-.095:.012,width+(corner?.095:0),head-bed,corner?.399:.183,wall)
    f.box(x,bed-.512,corner?-.092:.026,width+(corner?.095:.114),1.024,corner?.45:.214,plinth(wall))
  }
}

// A short dark lining inside a masonry stack. Register the actual
// bore at its top so the weather system can size the plume. The
// sleeve belongs with the shaft when distant fittings unload.
export function industrialFlue(frame,top,radius,segments,finish=iron){
  frame.cyl(0,top-1,0,radius,radius,2,finish,segments)
  frame.flue(0,top,0)
}

// Bays numbered from zero as seen from each elevation. Omit a party
// end from ends to keep the entire gable closed against its neighbour.
// Set endFloor above a lower adjoining roof. A numerical segmental
// counts the storeys under arched heads, starting at ground level.
export function industrialRange(spec,buildRoof){
  const {from,to,depth,levels,bays,rise,roof=slate,floor=3.17,ends=sides,doors=[0],
    rearBays=bays,rearDoors=doors,windowWidth=1.87,hoist,hoistFloor=0,ironHoist=false,
    segmental=false,rearSegmental=segmental,endFloor=0,graded=false}=spec
  const frame=run(...from,...to),eaves=levels*floor+.59
  const range=streetRange({...spec,eaves,roof:{rise,cover:roof},gableEnds:ends},frame,buildRoof)
  const room=spec.workroom,stone=spec.wall.role==='rubble'
  const out=stone&&room?.upstairs ? .038 : 0
  if(room)range.floorFrame=workroom(range,{...spec,eaves,floor,plinthDepth:stone?stoneFoot:0})
  if(room?.openRoof)millTrusses(frame,spec,eaves,floor)
  if(stone&&room){
    const base=room.level-frame.datum
    stoneBase(range,spec,base,base+floor-.19,out)
  }
  function light(f,id,x,y,width,height,lights,rows,level){
    const clear=room&&(room.openRoof||room.upstairs&&level<levels||!level)
    if(clear){
      const threshold=room.level-frame.datum
      if(level<levels)y+=threshold*.5
      if(!level)height=Math.min(height,2*(y-threshold-.43))
    }
    if(graded&&level===0){
      const lift=Math.max(0,gradedSill(f,x,width)+.26-(y-height/2))
      y+=lift/2
      height-=lift
    }
    if(clear){
      workroomLight(f,{x,y,width,height,rows})
      // The exterior case is one-sided. Return the uprights past the
      // pane to the inside bars, as in the clear openings of POX0117025.
      const inside=retain(f,'iron-casement')
      for(let i=0;i<=lights;i++){
        const post=i===0||i===lights
        inside.box(x+(width-.058)*(i/lights-.5),y,-.178,post?.058:.031,height,post?.103:.049,iron)
      }
    }
    const heads=f===range.rear?rearSegmental:segmental
    const arched=heads===true||level<heads
    const chamber=clear?undefined:{station:f.survey(x,0),use:spec.roomUse??'works'}
    f.opening({id,x,y,width,height,lights,rows,blind:!!clear,chamber,kind:arched?'segmental':'fixed',bars:0,trim:iron,sill:dress})
    const top=y+height/2,seat=level?0:out
    if(arched){
      const finish=stone?material('ashlar','#ab977a'):material('brick','#864331')
      f.box(x,top-.004,seat+.006,(width+.103)/.824,.452,.103,worksArch(finish))
    }else if(heads)f.box(x,top+.115,.043,width+.32,.23,.17,material('wood',timber))
    else f.box(x,top+.114,seat-.009,width+.38,.228,.237,lintel(dress))
  }
  function elevation(f,n,entries,jib){
    const pitch=f.w/n,w=Math.min(windowWidth,pitch-.66),loadWidth=Math.min(2.53,pitch-.56)
    const back=f===range.rear
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5-n/2)
      for(let j=0;j<levels;j++){
        if(!j&&room?.doors.some(d=>d.rear===(f===range.rear)&&d.bay===(d.rear?n-i-1:i)))continue
        const id='bay-'+i+'-'+j
        if((i===jib&&j>=hoistFloor)||(!j&&entries.includes(i))){
          const paired=i===jib||i===entries[0]
          const width=paired?loadWidth:Math.min(1.23,pitch-.56)
          const sill=graded&&!j?gradedSill(f,x,width):.11+j*floor
          const height=Math.min(floor-.52,(j+1)*floor-.41-sill)
          if(i===jib&&j&&room?.upstairs)
            loadingDoors(f,id,x,room.level-frame.datum+j*floor,width,height)
          else f.door({id,x,width,height,sill,paired,kind:'boarded',paint:timber})
        }else light(f,id,x,(j+.56)*floor,w,floor*.61,4,5,j)
      }
      if(i===jib){
        // Seat the jib knee over the head of the top loading doors.
        const beam=ironHoist?iron:timber
        f.box(x,eaves-.706,0,loadWidth+.46,.235,.33,beam)
        f.box(x,eaves-.31,.94,.19,.25,2.07,beam)
        f.beam(x,eaves-.703,.105,x,eaves-.38,1.26,.14,beam)
        // Taunt POX0117058. The tackle stands clear of the wall.
        // Infer a sheave held between a pair of straps through the jib.
        const tackle=retain(f,'hoist')
        for(const k of sides){
          tackle.box(x+k*.086,eaves-.462,1.8,.024,.389,.116,iron)
          tackle.cyl(x+k*.064,eaves-.602,1.8,.149,.149,.021,iron,14,Math.PI/2)
        }
        tackle.cyl(x,eaves-.602,1.8,.118,.118,.129,iron,14,Math.PI/2)
        tackle.cyl(x,eaves-.602,1.8,.042,.042,.239,iron,8,Math.PI/2)
        for(const k of sides)tackle.box(x+k*(loadWidth/2+.094),eaves-.847,.077,
          .158,.428,.245,beam)
      }
    }
    if(!stone)brickPiers(f,n,entries,eaves,levels,back?spec.wall:spec.pier??spec.wall,back?ends.map(k=>-k):ends)
    const gable=back?0:spec.frontGableBays??0
    eavesGutter(f,f.w-gable*pitch,eaves-.047,.184,gable*pitch/2)
    const drains=Math.ceil((n-gable)*pitch/16)
    const rain=retain(f,'yard-drains')
    for(let i=0;i<=drains;i++){
      const x=(i===0?gable*pitch+.19:i===drains?f.w-.19:(gable+Math.round((n-gable)*i/drains))*pitch)-f.w/2
      // Carry the downpipe past the outer edge of a folded shutter.
      const overLeaf=room?.doors.some(d=>d.rear===back&&Math.abs(x-(back?-d.x:d.x))<d.width+.07)
      const z=overLeaf?.351:.202,foot=groundLevel(f,x)+.2,head=eaves-(overLeaf?.42:.18)
      rain.cyl(x,(head+foot)/2,z,.062,.062,head-foot,iron.tint,8)
      rain.cyl(x,eaves-.21,.202,.096,.067,.135,iron.tint,8)
      if(overLeaf)rain.beam(x,eaves-.23,.202,x,head-.02,z,.109,iron)
      rain.beam(x,foot+.05,z,x,foot-.09,z+.132,.109,iron)
      for(let h=eaves-.48;h>foot+.32;h-=2.27){
        if(overLeaf&&h<room.level-frame.datum+2.6)continue
        rain.box(x,h,z/2,.183,.045,z+.03,iron)
        rain.cyl(x,h,z,.077,.077,.066,iron.tint,8)
      }
    }
  }
  elevation(range.front,bays,doors,hoist)
  elevation(range.rear,rearBays,rearDoors)
  for(const k of ends){
    const end=range.ends[k],n=depth<5?1:2
    for(let j=spec.endFloors?.[k]??endFloor;j<levels;j++)for(let i=0;i<n;i++)
      light(end,'end-'+j+'-'+i,(i+.5-n/2)*depth/n,(j+.56)*floor,Math.min(1.52,depth/n-.5),floor*.59,3,4,j)
    if(rise>2.3&&!spec.blindLoft)light(end,'loft',0,eaves+.82,1.13,1.02,2,2,levels)
  }
  return {...range,frame}
}
