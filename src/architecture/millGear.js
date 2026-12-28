import {placed} from '../core/placement.js'
import {material} from './materials.js'

const pi=Math.PI,sides=[-1,1]
const masonry=material('rubble','#998971'),cap=material('ashlar','#c2b398')
const soaked=material('rubble','#544f3e'),damp=material('rubble','#796e54')
const iron='#393932',oak='#6e5338',wet='#4b402f'
// Keep the lift mechanism connected in the compact workshop, including
// the narrow collars and crank handles that carry the load.
const gear={ornament:iron},grip={ornament:oak}

// A rack and pinion lift spanning a mill leat. The ends of the
// frame are the two banks, the datum is the local water level.
export function sluiceGate(frame,{water,span=frame.w,bank=1.12}){
  const f=placed(frame,0,0,0,water-frame.datum)
  const sill=bank+.34,shaft=sill+.31,half=span/2
  for(const k of sides){
    const u=k*(half+.31)
    f.box(u,bank/2-1,0,.84,bank+2,2.62,masonry)
    f.box(u,bank+.067,0,.97,.155,2.73,cap)
    f.obstacle(u,0,.91,2.65)
    // Wing walls retain the bank on each side of the gate.
    for(const j of sides){
      const wing=placed(f,u+k*.32,j*2.12,k*j*.31,0)
      wing.box(0,bank/2-1.14,0,.61,bank+1.78,1.98,masonry)
      wing.box(0,bank-.182,0,.69,.153,2.07,cap)
      wing.obstacle(0,0,.61,2)
      f.box(k*(half-.12),.31,.17*j,.161,2.63,.167,oak)
    }
    f.box(u,sill-.17,0,.305,.44,.36,wet)
    f.box(u,shaft-.117,-.134,.24,.224,.226,gear)
    f.cyl(u,shaft,-.134,.106,.106,.248,gear,10,pi/2)
  }
  const width=span-.23
  for(let i=0;i<6;i++)f.box(0,.833-i*.212,0,width,.205,.164,i>2?wet:oak)
  for(const h of [.18,.72])f.box(0,h,.118,width,.11,.097,wet)
  f.box(0,sill,-.07,span+1.56,.25,.34,oak)
  // Shaft and gear bores run along the sill, across the water.
  f.cyl(0,shaft,-.134,.057,.057,span+1.34,iron,10,pi/2)
  for(const k of sides){
    const x=width*.31*k
    for(const j of sides){
      f.box(x+j*.144,shaft-.084,-.128,.06,.31,.26,gear)
      f.cyl(x+j*.144,shaft,-.134,.099,.099,.077,gear,10,pi/2)
    }
    f.box(x,.51,.171,.145,.873,.062,iron)
    const top=shaft+.71
    f.box(x,(top+.85)/2,.105,.105,top-.85,.113,iron)
    for(let y=sill+.17;y<top;y+=.097)f.box(x,y,.034,.111,.038,.063,gear)
    f.cyl(x,shaft,-.134,.167,.167,.139,gear,12,pi/2)
    for(let i=0;i<12;i++){
      const a=i*pi/6
      f.box(x,shaft+.178*Math.cos(a),-.134+.178*Math.sin(a),.119,.041,.044,gear,0,0,a)
    }
    for(const y of [.19,.71])f.cyl(x,y,.217,.043,.043,.058,iron,6,0,pi/2)
    // The crank clears the timber cap at the end bearing.
    const end=k*(half+.67)
    f.box(end,shaft+.196,-.134,.08,.471,.082,gear)
    f.cyl(end+k*.143,shaft+.39,-.134,.041,.041,.32,grip,9,pi/2)
  }
}

// The range runs down the centreline of the race. Site both bearing
// seats and the paddles from the same axle and local water level.
export function millWheelPit(frame,{water,radius,width,dip,drive}){
  const f=placed(frame,0,0,0,water-frame.datum)
  const clear=width+.61,h=radius-dip
  // The foot projects under the wash. Step back at the damp course,
  // then oversail both faces with jointed coping, including the splays.
  function cheek(wall,length,thickness,top){
    wall.box(0,-1,0,length,2.24,thickness+.09,soaked)
    wall.box(0,.228,0,length,.224,thickness+.036,damp)
    wall.box(0,(top+.334)/2,0,length,top-.334,thickness,masonry)
    const n=Math.ceil(length/.96),pitch=(length+.06)/n
    for(let i=0;i<n;i++)
      wall.box((i+.5-n/2)*pitch,top+.064,0,pitch-.009,.145,thickness+.1,cap)
  }
  for(const k of sides){
    const z=k*(clear/2+.34)
    cheek(placed(f,0,z,0,0),frame.w,.68,1.159)
    f.obstacle(0,z,frame.w,.72)
    // Turn the retaining walls into the banks where the race widens.
    // Splays are inferred. Keep the southern path clear.
    for(const j of sides){
      const reach=1.7,runout=k<0?1.25:.91
      const length=Math.hypot(reach,runout)
      const end=placed(f,j*(frame.w/2-.24+reach/2),z+k*(runout/2-.17),
        -j*k*Math.atan2(runout,reach),0)
      cheek(end,length,.62,1.096)
      end.box(0,-.61,0,length+.12,1.54,.81,soaked)
      end.obstacle(0,0,length+.12,.81)
    }
    f.box(0,(1.29+h)/2-.1,z,1.29,h-1.48,.71,masonry)
    f.box(0,h-.19,z,1.46,.17,.85,oak)
    f.cyl(0,h,z,.255,.255,.41,iron,12,0,pi/2)
    for(const side of sides)f.box(side*.36,h-.036,z,.091,.36,.38,iron)
  }
  // A single shaft runs from the outer journal into the mill at
  // local -drive. Carry it on a third bearing just outside the wall.
  const outer=clear/2+.73,inner=drive+.18
  f.cyl(0,h,(outer-inner)/2,.16,.16,inner+outer,iron,12,0,pi/2)
  const seat=-drive+.6
  f.box(0,(h-2.38)/2,seat,1.19,h+1.62,.91,masonry)
  f.box(0,h-.31,seat,1.27,.17,1.03,cap)
  f.box(0,h-.196,seat,.83,.101,.57,iron)
  f.cyl(0,h,seat,.26,.26,.47,iron,12,0,pi/2)
  for(const k of sides){
    f.box(k*.29,h-.054,seat,.102,.31,.42,iron)
    f.cyl(k*.319,h-.122,seat,.038,.038,.14,iron,6)
  }
  f.cyl(0,h,-drive+.027,.394,.394,.16,iron,16,0,pi/2)
  f.obstacle(0,seat,1.27,1.03)
  // A low timber guard covers the transmission across the bank.
  // Stop short of the pit bearing and return the cap onto the wall.
  const bank=clear/2+.66,length=drive-bank,mid=-(drive+bank)/2
  for(const k of sides){
    f.box(k*.391,h-.026,mid,.078,.697,length,oak)
    f.box(k*.216,h+.411,mid,.496,.076,length+.072,wet,0,-k*.36)
  }
  f.box(0,h+.517,mid,.091,.057,length+.114,iron)
  for(const z of [-bank-.084,mid,-drive+.132]){
    for(const k of sides){
      f.box(k*.427,h-.012,z,.039,.716,.089,iron)
      f.box(k*.218,h+.45,z,.486,.038,.089,iron,0,-k*.36)
    }
  }
  f.obstacle(0,mid,.92,length)
}

// Both shrouds, spokes, paddles and bosses turn about local +Z.
// The axle centre is the pivot, fixed bearings remain in the pit.
export function millWheelRotor(f,{floats,radius,width,dip},plank){
  const step=2*pi/floats,r=radius-.19
  for(let i=0;i<floats;i++){
    const a=i*step,x=Math.cos(a),y=Math.sin(a)
    // Two oak planks bolted to radial cleats. Leave a fine joint
    // between them and keep their ends inside the iron shrouds.
    for(const side of sides){
      const u=r+side*.095
      if(plank)plank(u,a,.187,.069,width-.26)
      else f.box(x*u,y*u,0,.187,.069,width-.26,dip&&y*u<=dip-radius+.32?wet:oak,0,a)
    }
    for(const k of sides){
      const z=k*(width/2-.065)
      f.beam(r*x,r*y,z,r*Math.cos(a+step),r*Math.sin(a+step),z,.129,iron)
      f.box(r*x+.055*y,r*y-.055*x,z-k*.086,.344,.044,.151,iron,0,a)
      for(const side of sides){
        const u=r+side*.095
        f.box(u*x-.041*y,u*y+.041*x,z-k*.113,.043,.021,.043,iron,0,a)
      }
      if(i%3===0)f.beam(0,0,z,r*x,r*y,z,.136,oak)
    }
  }
  for(const k of sides)f.cyl(0,0,k*(width/2-.12),.35,.35,.234,iron,14,0,pi/2)
}
