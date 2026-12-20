import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'
import {hallFront} from './hallFront.js'

// Leonard Stokes, Central Girls’ School at its opening in January 1901.
// Rutherford's 1900 street perspective and ground plan, The Builder,
// 18 May 1901, reproduced at oxfordhistory.org.uk/schools/central_girls.html.
// Fit the drawn proportions to the 25-inch plot. EA 1 m roof profiles
// give 10–11 m over the wings and 14 m over the hall. Rear lights inferred.
export function centralGirls(p){
  const stone='#d2bf9e',trim='#e3d2af',ash='#b49d7b',slates='#736f61',iron='#343534',oak='#473127'
  const sides=[-1,1],pi=Math.PI
  function range(f,w,d,h,r){
    masonry(f,0,h/2-.38,d/2+.08,w,h+.76,d-.16,stone,0,'ashlar')
    f.block(0,d/2,w,d)
    for(const k of sides){
      f.gable(k*(w/2-.12),h,d/2,.24,r,d,stone)
      f.box(0,h+r/2,d/2+k*d/4,w+.13,.17,Math.hypot(r,d/2)+.28,slates,0,0,k*Math.atan2(2*r,d))
    }
    f.box(0,h+r,d/2,w+.22,.19,.25,ash)
  }
  const front=placed(p,0,6.51,0,0)
  range(front,16.33,8.31,7.37,2.97)
  const court=hallFront(front,16.33,7.37,stone)
  for(const x of [-5.39,0,5.39]){
    court.light(x,2.27,4.67,3.02,6,1,true)
    court.light(x,5.86,2.91,1.36,4,0,true)
  }
  for(const x of [-8,-2.695,2.695,8]){
    for(let i=0;i<16;i++)front.box(x,.24+i*.462,-.131,.53,.428,.39,ash)
    front.ball(x,7.71,-.126,.231,.295,.231,trim)
  }
  for(const y of [.54,4.22,7.29])front.box(0,y,-.149,16.38,.192,.51,trim)
  const hall=placed(p,0,14.82,0,0)
  range(hall,13.68,14.91,9.83,4.36)
  const rear=hallFront(hall,13.68,9.83,ash)
  for(const x of [-4.4,0,4.4])rear.light(x,8.43,2.86,1.63,4,1,true)
  for(const k of sides){
    const wing=placed(p,k*9.67,0,0,0)
    // The corridors connect each street pavilion with the central hall.
    const corridor=placed(p,k*8.17,7.66,k*pi/2,0)
    range(corridor,14.92,3,7.61,1.63)
    const side=hallFront(corridor,14.92,7.61,stone)
    for(const y of [2.36,5.94])side.light(k*5.77,y,2.11,1.49,3,0,true)
    // The pupils' entrances turn off the forecourt, separate from the
    // two street doors to the pupil teachers' centre (Stokes's plan).
    const entry=placed(corridor,k*2.83,0,0,0)
    entry.box(0,1.51,-.081,2.12,3.18,.24,ash)
    for(const j of sides){
      entry.box(j*.439,1.36,-.231,.85,2.79,.17,oak)
      entry.box(j*.439,1.98,-.33,.69,1.11,.066,'#364245')
      entry.box(j*.439,.78,-.33,.61,1.03,.08,'#342822')
    }
    entry.box(0,3.21,-.162,2.53,.22,.55,trim)
    if(k<0)side.light(k*2.83,5.94,1.87,1.49,3,0,true)
    else{
      entry.cyl(0,5.87,-.083,.98,.98,.21,ash,28,0,pi/2)
      entry.cyl(0,5.87,-.188,.79,.79,.07,stone,28,0,pi/2)
      for(const [label,y] of [['GIRLS’',6.18],['CENTRAL',5.87],['SCHOOL',5.56]])entry.sign(label,0,y,-.246,1.21,.28,stone,'#79664c',pi)
    }
    const end=hallFront(wing,3,8.79,stone)
    end.light(0,4.57,1.92,.85,3,0,true)
    end.light(0,6.92,1.92,1.31,3,0,true)
    for(const y of [3.71,8.02,8.83])wing.box(0,y,-.09,3.39,.19,.53,trim)
    for(const j of sides)wing.box(j*1.25,8.98,.01,.49,.38,.41,ash)
    wing.box(0,5.57,-.096,2.06,.76,.26,ash)
    // Radiating voussoirs and a glazed fanlight over paired timber doors.
    for(const j of sides){
      for(let i=0;i<8;i++)wing.box(j*1.234,.145+i*.303,-.083,.56,.279,.24,ash)
      wing.box(j*.416,1.15,-.132,.818,2.33,.19,oak)
      for(const y of [.62,1.68])wing.box(j*.416,y,-.25,.586,.788,.081,'#302824')
    }
    wing.cyl(0,2.29,-.081,.849,.849,.146,'#30383b',24,0,pi/2)
    for(let i=0;i<13;i++){
      const a=(i+.5)*pi/13
      wing.box(Math.cos(a)*1.153,2.29+Math.sin(a)*1.153,-.131,.603,.25,.285,trim,0,a)
      if(i%2)wing.beam(0,2.29,-.17,.839*Math.cos(a),2.29+.839*Math.sin(a),-.17,.035,iron)
    }
    wing.box(0,2.33,-.191,1.83,.121,.146,trim)
    wing.box(0,.063,-.29,2.06,.19,.59,ash)
    const rail=placed(p,k*4.68,0,0,0)
    rail.box(0,-.11,0,6.98,.97,.47,ash)
    rail.block(0,0,6.98,.45)
    for(const y of [.48,1.62])rail.box(0,y,0,6.98,.061,.073,iron)
    for(let i=-17;i<=17;i++){
      rail.cyl(i*.201,1,0,.022,.022,1.47,iron,5)
      rail.cyl(i*.201,1.79,0,.001,.053,.184,iron,5)
    }
  }
  const bell=placed(front,0,4.13,0,0)
  bell.box(0,10.31,0,1.59,1.56,1.59,trim)
  for(const y of [10.98,12.39])bell.box(0,y,0,1.97,.156,1.97,trim)
  for(const k of sides)for(const j of sides)bell.cyl(k*.65,11.67,j*.65,.108,.135,1.41,trim,8)
  bell.cyl(0,11.56,0,.19,.44,.58,iron)
  bell.ball(0,12.39,0,.93,.94,.93,'#bcb99f')
  bell.cyl(0,13.66,0,.033,.046,1.21,iron)
  bell.box(.18,14.01,0,.87,.12,.066,iron)
}
