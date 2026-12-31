import {anatomy} from './anatomy.js'
import {building} from '../architecture/building.js'
import {pittRivers} from './pittRivers.js'
import {bath,elevation,lower,windows} from './museumLights.js'
import {mouldings} from '../architecture/nearby.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {museumWest} from './museumWest.js'
import {placed} from '../core/placement.js'
import {masonry,material,reliefColour} from '../architecture/materials.js'
import {face} from '../architecture/range.js'

// Deane and Woodward's University Museum, with the 1880s Pitt Rivers
// extension. West front and iron roofs measured on the EA ridge profile.
// University Museum c.1907. Earth at 500,-438 (plan, 190:33 and 55:27),
// EA 1m DSM minus DTM. Frith 1922 west front for the north turret,
// upper gable lights, tower vents and ridge guard.
export function universityMuseum(s){
  const m=placed(s.level(448,-416),448,-416,-1.208,0)
  const pi=Math.PI,D=[-1,1],ash='#cba874',pale='#d9bb86',shadow='#9d7f58'
  const slate='#53535a',lead='#605c54'
  // Return along the two transverse wings. Bay spacing here remains
  // inferred. Omit the western pair where the stair meets each flank.
  function range(f,w,d,h,r,wing){
    const depth=wing?.43:0
    masonry(f,0,h/2-.52,-depth/2,w,h+1.04,d-depth,ash,0,'ashlar')
    f.block(0,0,w,d)
    if(wing){
      const g=face(f,0,d/2),name=wing<0?'north':'south'
      const model=building(g,{id:'university-museum/'+name,period:1907,width:w,depth:d,eaves:h,
        wall:bath,source:'OS north plate and Earth plan. Side openings inferred where concealed.'})
      const wall=elevation(model,name,g,w,h),row=windows(wall)
      const lights={...lower,r:.482,offset:.723,cusps:false}
      for(let i=-5;i<=5;i++){
        if(i*wing===-5)continue
        for(const y of [2.32,7.45])row.place((y<4?'lower-':'upper-')+(i+6),i*3.84,y,lights)
      }
      row.finish()
      for(const y of [2.252,7.383])wall.box(0,y,.037,w,.137,.161,bath)
      eavesGutter(wall,w,13.066,.268)
      for(const x of [-17.28,-1.92,17.28])fallPipe(wall,x,13.066,0,.268,.127)
    }
    for(const k of D){
      f.gable(k*(w/2-.14),h,0,.29,r,d,ash)
      f.box(0,h+r/2,k*d/4,w+.22,.179,Math.hypot(d/2,r)+.33,material('slate',slate),0,0,k*Math.atan2(2*r,d))
      f.box(0,h-.16,k*d/2,w+.21,.29,.47,pale)
    }
    f.box(0,h+r,0,w+.44,.197,.21,lead)
  }
  const stone='#d3bd92',iron='#3f4141'
  const cap=museumWest(m)
  cap.box(0,21.73,0,8.87,.31,10.96,lead)
  function hip(f,w,d,y,r,ridge,c){
    const draw=mouldings(f,2000),h=y+r,roof=reliefColour(c,c===slate?'slate':'lead')
    for(const k of D){
      draw(roof,[-w,y,k*d],[w,y,k*d],[0,h,k*ridge])
      draw(roof,[k*w,y,-d],[k*w,y,d],[0,h,ridge],[0,h,-ridge])
    }
  }
  const base=21.88,spireRise=12.67
  hip(cap,4.42,5.46,base,spireRise,1.14,slate)
  for(const k of D){
    for(const t of D){
      cap.beam(k*4.42,base,t*5.46,0,base+spireRise,t*1.14,.102,lead)
      // Rows of small dark vents, each sheltered by an oversailing
      // slate hood. Step the centres inwards along the hip irons.
      for(let i=1;i<=4;i++){
        const u=i/5,y=base+u*spireRise
        for(const [x,z,yaw] of [[k*1.83*(1-u),t*(5.46-4.32*u),t>0?0:pi],
          [k*4.42*(1-u),t*(2.43-1.41*u),k*pi/2]]){
          const g=face(cap,x,z,yaw)
          g.box(0,y,.109,.264,.18,.087,iron)
          g.box(0,y+.116,.099,.319,.036,.315,lead,0,0,.228)
          for(const j of D)g.box(.127*j,y,.083,.026,.181,.143,lead)
        }
      }
    }
    cap.cyl(0,34.82,k*1.12,.041,.078,1.47,lead,8)
    cap.ball(0,35.57,k*1.12,.107,.136,.107,lead)
  }
  cap.box(0,34.61,0,.171,.221,2.38,lead)
  cap.box(0,35.04,0,.066,.084,2.27,iron)
  for(let j=-4;j<=4;j++)cap.box(0,34.83,j*.217,.062,.521,.065,iron)
  cap.cyl(-2.13,24.39,-4.38,.338,.456,6.66,stone,10)
  for(const y of [25.25,27.46])cap.cyl(-2.13,y,-4.38,.47,.5,.242,pale,10)
  // Glazed court, transverse wings and Pitt Rivers galleries.
  for(const k of D){
    const side=placed(m,k*25.97,-34.19,k*pi/2,0)
    range(side,44.46,8.03,13.24,k<0?6.32:4.08,k)
  }
  // Earth plan: all three iron-and-glass spans return in hips against
  // the two cross ranges. Glazing bars die into the diagonal hip irons.
  for(const j of [-1,0,1]){
    const f=face(m,j*14.52,-32.5),r=j?4.74:7.41
    const y=11.45,w=7.26,d=20.46,ridge=d-w
    // The east return takes the ends of the sloping glass. Stop
    // the court core at its near face (56.10 - 9.38/2).
    const end=56.1-9.38/2-32.5
    f.box(0,y/2-.5,(d-end)/2,w*2,y+1,d+end,shadow)
    f.block(0,(d-end)/2,w*2,d+end)
    hip(f,w,d,y,r,ridge,j?'#798c93':'#87969c')
    f.box(0,y+r,0,.24,.23,ridge*2+.18,lead)
    for(const k of D){
      for(const t of D)f.beam(k*w,y,t*d,0,y+r,t*ridge,.179,lead)
      for(let i=-18;i<=18;i++){
        const z=d*i/19,q=Math.min(1,(d-Math.abs(z))/w)
        f.beam(k*w,y,z,k*w*(1-q),y+r*q,z,.068,iron)
      }
      for(let i=-6;i<=6;i++){
        const x=w*i/7,q=1-Math.abs(x)/w
        f.beam(x,y,k*d,x,y+r*q,k*(d-w*q),.07,iron)
      }
      for(let i=0;i<5;i++){
        const t=i/5,x=w*(1-t),z=d-w*t
        f.box(k*x,y+r*t,0,.105,.15,2*z,lead)
        f.box(0,y+r*t,k*z,2*x,.15,.105,lead)
      }
    }
  }
  range(placed(m,0,-56.1,0,0),44.11,9.38,12.67,3.79)
  pittRivers(m)
  anatomy(m)
}
