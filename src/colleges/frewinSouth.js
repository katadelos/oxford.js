import {placed} from '../core/placement.js'
import {masonry,material} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {face,groundLevel} from '../architecture/range.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {flashBreast} from '../architecture/roofs/chimney.js'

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
  // The assembly and banqueting rooms face the inn yard to the south.
  const ballroom=range(238.8,236.91,265.65,228.42,11.09,11.68,3.45,ash)
  for(let j=-4;j<=4;j++){
    const u=j*3.06
    light(ballroom.f,u,7.55,1.78,3.64,ballroom.d,true)
    if(j===-3||j===2)door(ballroom.f,u,ballroom.d,1.84,dark)
    else light(ballroom.f,u,2.24,1.41,2.42,ballroom.d)
  }
  ballroom.f.box(0,4.62,ballroom.d,ballroom.w,.26,.41,buff)
  stack(ballroom,-11.98);stack(ballroom,11.98)
  // Kitchens, stabling and loading bays flanking the coach yard.
  function service(id,x,z,X,Z,d,h,n){
    const side=id!=='west'
    const a=(x+X)/2,b=(z+Z)/2,w=Math.hypot(X-x,Z-z)
    const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
    const yard=face(f,0,side?d:0,side?0:pi)
    yard.w=w
    const {front}=streetRange({id:'clarendon/'+id,period:1911,
      depth:d,eaves:h,wall:material('brick',brick),frontDepth:.282,
      source:'OS city plate. Oxford History, 52 Cornmarket, 1876 plan and 1878 livery advertisement.',
      inferred:'Stable divisions, paired cart doors, loft lights, bearing stones and drainage.',
      roof:{rise:d*.263,cover:material('tile','#70514a')}},yard)
    const bay=w/n,stone=material('ashlar',buff)
    // Two western bays face under the bridge. The loft abuts them
    // above the beam ends, leaving room only for the lower leaves.
    const covered=side?0:2*bay
    eavesGutter(front,w-covered,h-.063,.162,covered/2)
    for(let i=0;i<n;i++){
      const u=bay*(i+.5-n/2),width=bay-.48
      const open=i*bay>=covered,head=open?3.165:2.79
      if(open)front.opening({id:'loft-'+i,x:u,y:h-1.47,width:1.12,height:1.44,kind:'sash',lights:3,rows:4,trim:cream})
      front.door({id:'cart-'+i,x:u,z:-.148,width,sill:.075,height:head-.075,kind:'boarded',paired:true,paint:'#684936',trim:dark})
      front.box(u,head+.125,.009,width+.331,.25,.264,material('wood',dark))
      if(open)front.box(u,head+.266,.059,width+.39,.051,.294,stone)
      for(const k of D){
        const post=u+k*(width/2+.081)
        front.box(post,(head+.415)/2,-.021,.162,head-.415,.217,material('wood',dark))
        front.box(post,.17,.005,.188,.528,.261,stone)
      }
    }
    for(const i of [side?1:3,n-1]){
      const u=bay*(i-n/2)
      fallPipe(front,u,h-.063,groundLevel(front,u),.162,.131)
    }
    stack({f,h,d},w*.37)
    flashBreast(yard,(side?1:-1)*w*.37,h+d*.263,-d/2,1.24)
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
  masonry(bridge,0,4.62,0,6.36,2.64,8.05,brick,0,'brick')
  bridge.footprint(0,0,6.36,8.05)
  for(const k of D){
    bridge.box(k*1.56,6.59,0,3.57,.178,8.31,roof,0,-k*.422)
    bridge.gable(0,5.94,k*3.95,.19,1.39,6.31,brick,pi/2)
    light(bridge,k*1.4,4.61,1.04,1.53,4.06)
    // The carriage drive enters from Cornmarket on the east. Leave
    // the middle of that wall open as well as the north passage.
    bridge.box(3.02,1.46,k*3.08,.32,3.79,1.91,ash)
    bridge.block(3.02,k*3.08,.32,1.91)
    bridge.box(3.02,.28,k*2.33,.46,.77,.53,buff)
    bridge.beam(3.02,2.29,k*2.11,3.02,3.02,k*1.39,.19,dark)
  }
  bridge.box(3.02,3.14,0,.35,.32,4.42,dark)
  // The western cart sheds themselves close this side at x = -2.96.
  bridge.block(-3.02,0,.26,8.06)
  bridge.box(0,7.34,0,.21,.17,8.32,buff)
  for(let j=-3;j<=3;j++)bridge.box(0,3.18,j*1.12,6.23,.22,.19,dark)
  const yard=placed(s.level(258.63,252.42),258.63,252.42,.335,0)
  yard.box(0,-.021,0,28.48,.134,7.41,'#aa9378')
  yard.footprint(0,0,28.48,7.41)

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
