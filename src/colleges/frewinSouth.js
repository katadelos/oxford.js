import {placed,retain} from '../core/placement.js'
import {frewinLodge,gardenService} from './frewinLodge.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {light,lobby,ledge,fillet,cornice,ridge,gutter} from '../union/streetFabric.js'
import {material} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {archPath} from '../architecture/profiles.js'
import {runMoulding} from '../architecture/geometry/moulding.js'
import {face,gradedSill,groundLevel,stack as ridgeStack} from '../architecture/range.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {carriagewayHeight} from '../landscape/terrain.js'
import {parcel,gravel} from '../landscape/cover.js'
import {world} from '../survey/southRoads.js'
import {pitchedCobbles} from '../survey/pitchedCobbles.js'

// South side of the passage. Jackson's Oxford Journal, 14 October 1865
// (Oxford History, Frewin Court) gives the lodge and banquet room sizes.
// Lost elevations, roof finishes and service doors are interpretations.
export function frewinSouth(s){
  const ash='#ceb994',buff='#b39770',brick='#965840',cream='#ead9b8',roof='#575253'
  const dark='#413128',iron='#363736',D=[-1,1],pi=Math.PI
  frewinLodge(s)
  // Clarendon, 1911. Both grooms and a large kitchen staff in the
  // census (Oxford History, 52 Cornmarket). Keep the kitchens against
  // the banquet rooms. The allocation of bays to each use is inferred.
  const red=material('brick',brick),stone=material('ashlar',buff)
  const oak=material('wood',dark),lead=material('lead','#72716b')
  const strap=material('iron',iron),tiles=material('tile','#70514a')
  const source='OS city plate. Oxford History, 52 Cornmarket, 1876 plan, 1878 livery advertisement and 1911 census.'
  // The nine round heads are visible over the kitchen roof. Its rear
  // eave crosses the southern face of the banquet rooms on a slight
  // skew, leaving up to 0.49 m for a lead-lined valley. Keep the
  // sill course above the upstand, the lower party wall blind.
  const banqueting=placed(s.level(252.225,232.665),252.225,232.665,Math.atan2(8.49,26.85),0)
  const ballroom=face(banqueting,0,11.09)
  ballroom.w=Math.hypot(26.85,8.49)
  const {front:assembly}=streetRange({id:'clarendon/assembly',period:1911,source,
    inferred:'Upper fenestration, fan sashes, stack heights and junction above the cart houses.',
    depth:11.09,frontDepth:.464,eaves:11.68,wall:material('ashlar',ash),roof:{rise:3.45,cover:roof}},ballroom)
  const dress=retain(assembly,'assembly-jambs')
  for(let j=-4;j<=4;j++){
    const x=j*3.06
    light(assembly,'light-'+j,x,8.564,1.78,3.592,3,'fan',6,cream,{drape:'#764140'})
    const spring=9.47
    runMoulding(assembly,{path:archPath(x,spring,.89,.89,false).map(p=>[...p,0]),
      plane:'elevation',section:[[0,-.02],[0,.066],[.045,.066],[.045,.113],[.155,.113],[.155,-.02]],colour:buff})
    for(const k of D){
      dress.box(x+k*.968,8.119,.041,.156,2.702,.138,stone)
      dress.box(x+k*.968,spring,.066,.264,.138,.192,stone)
    }
    ledge(assembly,x,6.546,2.282,fillet,.06,stone,.139)
  }
  const width=ballroom.w
  assembly.box(0,6.275,.424,width,.064,.962,lead,0,0,.295)
  assembly.box(0,6.466,.021,width,.171,.073,lead)
  assembly.box(0,11.345,.052,width,.166,.206,stone)
  eavesGutter(assembly,width,11.602)
  for(const k of D){
    fallPipe(assembly,k*13.679,11.602,6.395)
    ridgeStack(ballroom,k*11.98,15.13,-5.545,2,red)
  }
  function kitchen(f,x,i){
    if(i===5){
      lobby(f,x,1.49,2.31,{id:'kitchen',paired:true,fan:.521,step:.086,setback:.291,
        paint:'#425345',trim:cream})
      // A turned-up lead edge against the brick and two hanging
      // brackets keep the landing clear for a handbarrow.
      f.box(x,3.217,.02,2.43,.224,.061,lead)
      f.box(x,3.087,.49,2.43,.08,1.12,lead,0,0,.196)
      f.box(x,2.881,.978,2.41,.145,.123,oak)
      for(const k of D){
        const u=x+k*.968
        f.box(u,2.667,.061,.131,.887,.157,oak)
        f.box(u,2.935,.516,.131,.15,.971,oak,0,0,.196)
        f.beam(u,2.316,.101,u,2.882,.779,.094,oak)
      }
    }else{
      light(f,'kitchen-'+i,x,1.974,2.23,1.884,6,'fixed',4,cream)
      f.box(x,3.049,.015,2.693,.198,.302,stone)
      const grille=retain(f,'kitchen-bars')
      for(const k of D)grille.box(x,2.002+k*.573,.039,2.324,.045,.053,strap)
      for(let j=-5;j<=5;j++)grille.cyl(x+j*.19,2.002,.062,.012,.012,1.148,strap,6)
    }
  }
  function stables(f,bay,h){
    // A high headlight against each stall. The central bay takes the
    // wider pair of doors and a boarded loft hatch directly above.
    for(let j=-2;j<=2;j++){
      const x=bay*j
      if(j){
        light(f,'stall-'+j,x,2.315,1.622,.866,5,'fixed',2,cream)
        light(f,'hay-'+j,x,h-2.38,1.182,1.547,3,'sash',4,cream)
      }else{
        historicDoor(f,{head:'square',hardware:'strap',z:-.174,id:'stable',x,width:2.29,sill:gradedSill(f,x,2.29),height:2.739,kind:'boarded',
          paired:true,paint:'#594035',trim:dark})
        f.box(x,3.012,.016,2.762,.26,.29,oak)
        historicDoor(f,{head:'square',hardware:'strap',z:-.174,id:'loft',x,width:1.811,sill:4.013,height:2.197,kind:'boarded',paired:true,paint:'#594035',trim:dark})
        f.box(x,6.414,.013,2.262,.259,.32,oak)
        f.box(x,3.904,.067,2.16,.149,.49,stone)
        // Tie the lifting beam back through the loft head. The
        // strop hangs outside the outward swing of the closed hatch.
        f.box(x,6.674,.692,.202,.261,2.064,oak)
        for(const k of D)f.beam(k*1.01,6.422,.078,k*.054,6.643,1.336,.092,oak)
        const wheel=retain(f,'stable-sheave')
        wheel.box(x,6.635,1.53,.225,.362,.082,strap)
        for(const k of D)wheel.box(k*.089,6.368,1.53,.032,.226,.079,strap)
        wheel.cyl(x,6.271,1.53,.108,.108,.153,strap,14,pi/2)
        wheel.cyl(x,6.271,1.53,.033,.033,.22,strap,8,pi/2)
      }
    }
    eavesGutter(f,f.w,h-.063)
    for(const k of D)fallPipe(f,k*bay*1.5,h-.063,groundLevel(f,k*bay*1.5))
  }
  // Kitchens, stabling and loading bays flanking the coach yard.
  function service(id,x,z,X,Z,d,h,n){
    const side=id!=='west'
    const a=(x+X)/2,b=(z+Z)/2,w=Math.hypot(X-x,Z-z)
    const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
    const yard=face(f,0,side?d:0,side?0:pi)
    yard.w=w
    const {front,rear}=streetRange({id:'clarendon/'+id,period:1911,source,
      depth:d,eaves:h,wall:red,frontDepth:.493,rearDepth:.396,
      inferred:'Stable and kitchen divisions, cart and delivery doors, loft lights, bearing stones and drainage.',
      roof:{rise:d*.263,cover:tiles}},yard)
    const bay=w/n
    if(id==='shoe-east')stables(rear,bay,h)
    // Two western bays face under the bridge. The loft abuts them
    // above the beam ends, leaving room only for the lower leaves.
    const covered=side?0:2*bay
    eavesGutter(front,w-covered,h-.063,.162,covered/2)
    for(let i=0;i<n;i++){
      const u=bay*(i+.5-n/2),width=bay-.48
      const open=i*bay>=covered,head=open?3.165:2.79
      if(open)light(front,'loft-'+i,u,h-1.47,1.12,1.44,3,'sash',4,cream)
      if(id==='north'&&i>=4){kitchen(front,u,i);continue}
      const sill=gradedSill(front,u,width,.049)
      historicDoor(front,{head:'square',hardware:'strap',boards:8,id:'cart-'+i,x:u,z:-.148,width,sill,height:head-sill,kind:'boarded',paired:true,paint:'#684936',trim:dark})
      front.box(u,head+.125,.009,width+.331,.25,.264,oak)
      if(open)front.box(u,head+.266,.059,width+.39,.051,.294,stone)
      for(const k of D){
        const post=u+k*(width/2+.081)
        front.box(post,(head+.415)/2,-.021,.162,head-.415,.217,oak)
        const bed=groundLevel(front,post)-.126
        front.box(post,(bed+.415)/2,.005,.188,.415-bed,.261,stone)
        front.box(post,.386,.014,.211,.069,.293,stone)
      }
    }
    for(const i of [side?1:3,n-1]){
      const u=bay*(i-n/2)
      fallPipe(front,u,h-.063,groundLevel(front,u),.162,.131)
    }
    ridgeStack(yard,(side?1:-1)*w*.37,h+d*.263,-d/2,id==='north'?4:2,red)
  }
  // Clarendon Hotel and Shoe Lane, 25-inch OS. The south flank of
  // the assembly room meets a shallow kitchen range, then a cart yard,
  // then the long row on the north edge of the lane. No surviving hotel
  // backs here on the Earth plan. The looser roof divisions, stacks,
  // lanterns and use of the western buildings are inferred.
  service('west',232.24,238.63,240.59,262.63,7.63,7.13,7)
  service('north',241.99,248.05,269.24,238.57,5.97,5.97,7)

  // The hatched end of the narrow court is covered, with the open
  // through-way below the loft. Keep both passages clear of obstacles.
  const bridge=placed(s.level(242.2,258.25),242.2,258.25,.335,0)
  // Stop at the cart-house face on the west and Shoe Lane wall on
  // the south. Only the east eaves and north gable can take lights.
  const centre=-.066,loft=face(bridge,3.155,centre,pi/2)
  loft.w=7.346
  const {front,ends}=streetRange({id:'clarendon/over-drive',period:1911,source,
    inferred:'Loft, north lights, timber floor and braced carriage entry on masonry responds.',
    depth:6.115,eaves:5.94,frontDepth:.473,endDepth:{1:.457},wall:red,roof:{rise:1.39,cover:material('slate',roof)},
    gableEnds:[1],gableBase:3.30,workroom:{level:bridge.datum,ceiling:3.30}},loft)
  for(const u of [-2.203,0,2.203])
    light(front,'loft-'+u,u,4.608,1.102,1.51,3,'sash',4,cream)
  for(const u of [-1.319,1.319])
    light(ends[1],'gable-'+u,u,4.608,1.102,1.51,3,'sash',4,cream)
  eavesGutter(front,loft.w,5.877)
  fallPipe(front,-3.321,5.877,groundLevel(front,-3.321))
  front.box(0,3.369,.048,loft.w,.143,.183,stone)
  bridge.box(.107,3.269,centre,6.125,.067,loft.w,oak)
  // Set the beams on a ledger above both cart-door heads. Turn the
  // bressummer onto the stone jambs, leaving 4.25 m for the drive.
  bridge.box(-2.853,3.144,centre,.282,.246,loft.w,oak)
  for(let j=-5;j<=5;j++)bridge.box(.056,3.165,centre+j*.693,5.952,.148,.143,oak)
  const shoe=retain(bridge,'beam-iron')
  for(const k of D){
    const z=centre+k*2.899
    bridge.box(2.936,1.173,z,.438,3.196,1.548,material('ashlar',ash))
    bridge.block(2.936,z,.438,1.548)
    bridge.box(2.936,2.795,z,.533,.188,1.659,stone)
    bridge.box(2.936,.178,centre+k*2.344,.597,.79,.589,stone)
    bridge.beam(2.936,2.206,centre+k*2.172,2.936,2.946,centre+k*1.373,.189,oak)
    shoe.box(3.164,3.077,centre+k*2.374,.038,.432,.128,strap)
    for(const y of [2.947,3.206])shoe.cyl(3.192,y,centre+k*2.374,.023,.023,.031,strap,8,pi/2)
  }
  bridge.box(2.936,3.063,centre,.441,.352,loft.w,oak)
  const yard=placed(s.level(258.63,252.42),258.63,252.42,.335,0)
  yard.footprint(0,0,28.48,7.41)
  // Continue the hoggin to the actual rear wall, then between the
  // cheeks of the 2.72 m drive in frewinGate. The back of No. 52
  // lies 5.3 m beyond the last cart bay. The paired drains are
  // inferred. Their fall is cut in wheelways.js.
  parcel([[-20,-3.75],[19.51,-3.75],[19.55,-1.46],[37.48,-1.79],
    [37.53,1.11],[19.6,1.44],[19.65,3.72],[-20,3.72]]
    .map(([x,z])=>yard.survey(x,z)),gravel)
  for(const k of D){
    const drain=placed(yard,0,k*1.47,pi/2,0)
    const bed=(x,z)=>carriagewayHeight(...world(...drain.survey(x,z)))-drain.datum
    pitchedCobbles(drain,-.18,.18,-13.63,13.81,
      (x,z)=>bed(x,z)+.009+.004*Math.abs(x)/.18,1907+k)
  }

  // Twin ranges step with Frewin Hall's garden boundary. The shorter,
  // deeper west return follows the bend opposite the end of the lane.
  gardenService(s)
  const axis=placed(s.level(221.7,267.345),221.7,267.345,Math.atan2(7.57,21.72),0)
  const lane=face(axis,0,13.89)
  lane.w=Math.hypot(21.72,7.57)
  const {front:west}=streetRange({id:'clarendon/west-return',period:1911,source,
    inferred:'Paired cart entrances and fan sashes on the lane, use of the upper rooms.',
    depth:13.89,eaves:8.67,wall:red,frontDepth:.655,roof:{rise:3.56,cover:roof}},lane)
  for(let i=-3;i<=3;i++){
    const x=i*3.25
    light(west,'round-'+i,x,6.6025,1.89,3.455,3,'fan',6,cream,{blind:.24})
    runMoulding(west,{path:archPath(x,7.385,.945,.945,false).map(p=>[...p,0]),
      plane:'elevation',section:[[0,-.02],[0,.061],[.042,.061],[.042,.099],[.137,.099],[.154,-.02]],colour:stone})
    if(Math.abs(i)===2){
      const top=lobby(west,x,2.371,2.469,{id:'coach-'+i,paint:dark,trim:oak,step:.112,
        paired:true,fan:.41,setback:.451})
      ledge(west,x,top+.441,2.963,fillet,.109,stone,.207)
    }else light(west,'sash-'+i,x,2.27,1.83,2.09,3,'sash',4,cream)
  }
  for(let i=-3.5;i<=3.5;i++){
    const x=i*3.25
    west.box(x,4.105,.057,.297,8.68,.315,stone)
    for(const y of [.322,3.937,7.277])ledge(west,x,y,.433,fillet,.181,stone,.214)
  }
  ledge(west,0,4.059,west.w+.097,fillet,.188,stone,.353)
  ledge(west,0,8.416,west.w+.097,cornice,.121,stone,.301)
  gutter(west,8.67,10.99)
  ridge(west,-9.7,12.23,-6.945,2)
  service('shoe-west',233.14,265.23,247.31,260.28,11.82,6.97,5)
  service('shoe-east',247.31,260.28,263.74,254.56,11.82,7.61,5)
}
