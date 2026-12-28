import {placed,retain} from '../core/placement.js'
import {masonry,material} from '../architecture/materials.js'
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
  const dark='#413128',iron='#363736',glass='#3c4645',D=[-1,1],pi=Math.PI
  function range(x,z,X,Z,d,h,r,c,finish=roof){
    const w=Math.hypot(X-x,Z-z),a=(x+X)/2,b=(z+Z)/2
    const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
    masonry(f,0,h/2-.43,d/2,w,h+.86,d,c,0,c===brick?'brick':'ashlar')
    f.block(0,d/2,w,d)
    for(const k of D){
      f.gable(k*(w/2-.1),h,d/2,.2,r,d,c)
      f.box(0,h+r/2,d/2+k*d/4,w+.16,.19,Math.hypot(r,d/2)+.28,finish,0,0,k*Math.atan2(2*r,d))
      const v=d*(k+1)/2
      f.box(0,h-.18,v,w,.26,.48,ash)
      f.box(0,h+.03,v+k*.26,w,.119,.16,iron)
      f.box(0,.37,v,w,.71,.19,buff)
    }
    f.box(0,h+r,d/2,w+.28,.139,.24,'#88644e')
    return {f,w,d,h}
  }
  function light(f,x,y,w,h,v=0,arched=false){
    const k=v===0?-1:1
    f.box(x,y,v+k*.056,w+.27,h+.21,.156,ash)
    f.box(x,y,v+k*.152,w,h,.063,glass)
    f.box(x,y-h/2-.13,v+k*.134,w+.49,.174,.34,cream)
    for(const j of D)f.box(x+j*w/6,y,v+k*.2,.041,h,.045,cream)
    for(const j of [-1,0,1])f.box(x,y+j*h/4,v+k*.21,w,j?.04:.072,.057,cream)
    if(arched){
      const r=w/2
      f.cyl(x,y+h/2,v+k*.16,r,r,.09,glass,20,0,pi/2)
      for(let i=0;i<12;i++){
        const a=i*pi/12,b=a+pi/12,t=y+h/2
        f.beam(x+(r+.08)*Math.cos(a),t+(r+.08)*Math.sin(a),v+k*.19,x+(r+.08)*Math.cos(b),t+(r+.08)*Math.sin(b),v+k*.19,.17,ash)
        if(i%3===0)f.beam(x,t,v+k*.23,x+r*Math.cos(a),t+r*Math.sin(a),v+k*.23,.045,cream)
      }
    }else f.box(x,y+h/2+.14,v+k*.1,w+.48,.18,.32,buff)
  }
  function door(f,x,v,w,c){
    const k=v===0?-1:1
    f.box(x,1.52,v+k*.066,w+.42,3.23,.21,buff)
    f.box(x,1.45,v+k*.194,w,2.94,.14,c)
    for(const d of D)for(const y of [.63,1.83]){
      f.box(x+d*w*.244,y,v+k*.278,w*.405,1.04,.055,dark)
      f.box(x+d*w*.244,y,v+k*.317,w*.353,.921,.063,c)
    }
    f.box(x,2.67,v+k*.27,w-.11,.41,.09,glass)
    f.box(x,3.15,v+k*.16,w+.61,.2,.63,cream)
    f.ball(x+w*.084,1.17,v+k*.415,.064,.066,.064,'#be914a')
  }
  function stack({f,h,d},u){
    f.box(u,h+2.5,d/2,1.24,3.92,.91,brick)
    f.box(u,h+4.34,d/2,1.53,.26,1.16,buff)
    for(const j of D)f.cyl(u+j*.29,h+4.79,d/2,.15,.209,.78,'#995738')
  }
  // Three narrow sections between the lodge and the reset 1666 doorway.
  const robing=range(222.65,233.64,232.4,230.38,7.33,7.49,2.12,brick)
  for(const x of [-3.57,-1.24,1.21,3.63]){
    light(robing.f,x,5.31,1.23,1.93)
    if(x===-1.24)door(robing.f,x,0,1.49,'#35433c')
    else light(robing.f,x,1.95,1.22,1.77)
  }
  stack(robing,3.88)
  const wait=range(232.4,230.38,237.55,228.64,8.51,8.33,2.19,ash)
  for(const k of D)for(const y of [2.1,5.94])light(wait.f,k*1.24,y,1.28,2.27)
  const stair=range(237.55,228.64,245.14,226.1,9.09,9.59,2.84,brick)
  door(stair.f,0,0,2.19,dark)
  for(const k of D){
    light(stair.f,k*2.55,2.08,1.03,1.88)
    stair.f.box(k*1.39,1.74,-.29,.33,3.49,.63,ash)
    stair.f.box(k*1.39,3.46,-.34,.56,.21,.71,cream)
  }
  stair.f.sign('FREEMASONS’ HALL',0,3.61,-.46,3.39,.509,'#3e342b',cream,pi)
  for(const x of [-2.56,0,2.56])light(stair.f,x,6.27,1.41,2.99,0,true)
  stair.f.box(0,4.29,-.08,stair.w,.32,.36,ash)
  // Bruton’s 52 by 26 foot vaulted chamber above the hotel accommodation.
  const lodge=range(246.05,225.91,261.53,219.36,8.84,12.05,3.14,brick)
  const g=lodge.f
  for(let i=-2;i<=2;i++){
    const u=i*3.18
    light(g,u,2.02,1.49,2.11)
    light(g,u,8.05,1.71,3.58,0,true)
    for(const y of [4.09,11.35])g.box(u,y,-.16,2.79,.31,.42,buff)
  }
  for(let j=0;j<=5;j++){
    const u=(j-2.5)*3.18
    g.box(u,6.1,-.139,.371,11.82,.43,ash)
    for(const y of [.71,4.22,10.83,11.62])g.box(u,y,-.24,.59,.28,.61,cream)
  }
  g.box(0,4.52,-.28,lodge.w,.36,.42,ash)
  g.box(0,11.71,-.26,lodge.w,.18,.64,cream)
  g.sign('APOLLO   UNIVERSITY   LODGE',0,5.07,-.21,7.41,.53,'#794e36',cream,pi)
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
    depth:11.09,eaves:11.68,wall:material('ashlar',ash),roof:{rise:3.45,cover:roof}},ballroom)
  const dress=retain(assembly,'assembly-jambs')
  for(let j=-4;j<=4;j++){
    const x=j*3.06
    assembly.opening({id:'light-'+j,x,y:8.564,width:1.78,height:3.592,kind:'fan',lights:3,rows:6})
    const spring=9.47
    runMoulding(assembly,{path:archPath(x,spring,.89,.89,false).map(p=>[...p,0]),
      plane:'elevation',section:[[0,-.02],[0,.066],[.045,.066],[.045,.113],[.155,.113],[.155,-.02]],colour:buff})
    for(const k of D){
      dress.box(x+k*.968,8.119,.041,.156,2.702,.138,stone)
      dress.box(x+k*.968,spring,.066,.264,.138,.192,stone)
    }
    dress.box(x,6.654,.069,2.282,.182,.278,stone)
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
      const sill=gradedSill(f,x,1.49)
      f.door({id:'kitchen',x,width:1.49,sill,height:2.31,paired:true,
        fanlight:'square',fanHeight:.521,paint:'#425345',trim:cream})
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
      f.opening({id:'kitchen-'+i,x,y:1.974,width:2.23,height:1.884,kind:'fixed',lights:6,rows:4,trim:cream})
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
        f.opening({id:'stall-'+j,x,y:2.315,width:1.622,height:.866,kind:'fixed',lights:5,rows:2,trim:cream})
        f.opening({id:'hay-'+j,x,y:h-2.38,width:1.182,height:1.547,kind:'sash',lights:3,rows:4,trim:cream})
      }else{
        f.door({id:'stable',x,width:2.29,sill:gradedSill(f,x,2.29),height:2.739,kind:'boarded',
          paired:true,paint:'#594035',trim:dark})
        f.box(x,3.012,.016,2.762,.26,.29,oak)
        f.door({id:'loft',x,width:1.811,sill:4.013,height:2.197,kind:'boarded',paired:true,paint:'#594035',trim:dark})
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
      depth:d,eaves:h,wall:red,frontDepth:.282,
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
      if(open)front.opening({id:'loft-'+i,x:u,y:h-1.47,width:1.12,height:1.44,kind:'sash',lights:3,rows:4,trim:cream})
      if(id==='north'&&i>=4){kitchen(front,u,i);continue}
      const sill=gradedSill(front,u,width,.049)
      front.door({id:'cart-'+i,x:u,z:-.148,width,sill,height:head-sill,kind:'boarded',paired:true,paint:'#684936',trim:dark})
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
    depth:6.115,eaves:5.94,wall:red,roof:{rise:1.39,cover:material('slate',roof)},
    gableEnds:[1],gableBase:3.30,workroom:{level:bridge.datum,ceiling:3.30}},loft)
  for(const u of [-2.203,0,2.203])
    front.opening({id:'loft-'+u,x:u,y:4.608,width:1.102,height:1.51,kind:'sash',lights:3,rows:4,trim:cream})
  for(const u of [-1.319,1.319])
    ends[1].opening({id:'gable-'+u,x:u,y:4.608,width:1.102,height:1.51,kind:'sash',lights:3,rows:4,trim:cream})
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
  for(const [x,z,X,Z,h] of [[208.23,257.53,228.06,250.63,6.14],[209.95,264.61,230.44,257.47,7.51]]){
    const b=range(x,z,X,Z,h>7?6.46:7.25,h,1.89,brick,roof)
    const end=placed(b.f,-b.w/2,3.51,pi/2,0)
    for(const j of D)for(const y of [1.83,4.47])light(end,j*1.61,y,1.16,1.63)
    if(h<7)for(let j=-3;j<=3;j++)light(b.f,j*2.91,h-1.64,1.59,1.87)
    stack(b,7.68)
  }
  const west=range(210.84,271.13,232.56,263.56,13.89,8.67,3.56,brick)
  for(let i=-3;i<=3;i++){
    const x=i*3.25
    light(west.f,x,6.13,1.89,2.51,west.d,true)
    if(i===-2||i===2)door(west.f,x,west.d,2.45,dark)
    else light(west.f,x,2.27,1.83,2.09,west.d)
    west.f.box(x-1.63,4.27,west.d+.08,.37,8.57,.35,buff)
  }
  for(const y of [4.09,8.36])west.f.box(0,y,west.d+.09,west.w,.23,.46,buff)
  stack(west,-9.7)
  service('shoe-west',233.14,265.23,247.31,260.28,11.82,6.97,5)
  service('shoe-east',247.31,260.28,263.74,254.56,11.82,7.61,5)
}
