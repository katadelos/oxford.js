import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {material,reliefColour,boardColour} from '../architecture/materials.js'
import {retain} from '../core/placement.js'
import {rovingLevel} from './canalLevels.js'

// Bridge 243, c.1905. NHLE 1299976, Minn POX0144208 (1924), Crawley
// POX0106276 (1968). Street View -474.65,-132.63 Aug 2013: arches in
// the iron railing, transverse boards, white rail turning into bullnose
// brick. -460.23,-125 Aug 2024: rib, spandrels and straight lower walk.
// Compress both approaches to the OS path turns. Rise, sections, paint,
// board and casting joints inferred. Dimensions in the crown frame.
const iron=reliefColour('#363532','iron'),white=reliefColour('#e1dac5','paint')
const dark=material('iron','#363331'),bed=material('brick','#764e3d')
const stone=material('weatheredAshlar','#b3a284')
const sides=[-1,1]
const cast={smooth:false,caps:true,range:1600}

function parapet(f,r,z,top){
  const n=2*Math.round(r/.178),pitch=2*r/n
  const rail=samples(40,t=>{const x=(2*t-1)*r;return [x,top(x)+.961,z]})
  const section=[[-.056,0],[-.056,.016],[-.051,.024],[-.039,.029],[.039,.029],[.051,.024],[.056,.016],[.056,0]]
  sweep(f,white,rail,section,{closed:true,caps:true,range:1600})
  for(const h of [.011,.938]){
    loft(f,iron,rail.map(([x,y])=>[[-.042,0],[-.042,.035],[.042,.035],[.042,0]]
      .map(([d,u])=>[x,y-.961+h+u,z+d])),cast)
  }
  const offset=Math.sign(z),fix=retain(f,'iron-rail-keys')
  for(let i=0;i<=n;i++){
    const x=i*pitch-r,join=i%(n/2)===0
    f.box(x,top(x)+.49,z,join?.059:.027,.953,.041,dark)
    if(join)for(const y of [.12,.84]){
      fix.box(x,top(x)+y,z,.083,.086,.055,dark)
      fix.cyl(x,top(x)+y,z+offset*.034,.013,.013,.018,dark,6,0,Math.PI/2)
    }
    if(i===n)continue
    // Each opening is cuspless and curves back into its own shank.
    // Sharing the stem leaves a small pierced triangle below the cap.
    for(const k of sides){
      const arc=samples(12,t=>{
        const angle=Math.PI*t,u=x+pitch/2+(pitch/2-.012)*Math.cos(angle)
        const y=top(u)+.49+k*(.32+.131*Math.sin(angle))
        return [[-.012,-.021],[.012,-.021],[.012,.021],[-.012,.021]]
          .map(([a,b])=>[u+a*Math.cos(angle),y+k*a*Math.sin(angle),z+b])
      })
      loft(f,iron,arc,{smooth:true,range:800})
    }
  }
}

export function rovingBridge(f,p){
  const r=p.w/2,edge=p.d/2,top=x=>rovingLevel(p,x)-p.y
  const n=Math.ceil(p.w/.164),span=p.w/n,half=span/2-.002
  const fix=retain(f,'roving-bridge')
  for(let i=0;i<n;i++){
    const x=(i+.5)*span-r
    const rings=sides.map(k=>[[-half,-.12],[-half,-.006],[.005-half,0],
      [half-.005,0],[half,-.006],[half,-.12]].map(([u,h])=>[x+u,top(x+u)+h,k*edge]))
    loft(f,boardColour(['#927755','#947d60','#866c51'][i%3],([u,y,z])=>[z,u-x+y]),rings,cast)
    for(const k of sides)fix.cyl(x,top(x)-.004,k*(edge-.14),.014,.019,.014,dark,8)
  }
  // Elliptical intrados. At the boat's full beam the underside clears
  // a 2.04 m air draught even with the lower casting lip in place.
  const arch=samples(44,t=>{
    const a=Math.PI*(t-.5),x=r*Math.sin(a)
    return [x,-.326-1.219*(1-Math.cos(a))]
  })
  for(const k of sides){
    const z=k*edge
    const web=arch.map(([x,y])=>[[x,y,z],[x,top(x)-.04,z],
      [x,top(x)-.04,z-k*.176],[x,y,z-k*.176]])
    loft(f,iron,web,cast)
    for(const flange of [false,true]){
      const lip=arch.map(([x,y])=>{
        const a=flange?top(x)-.038:y
        return [[-.031,.001],[.024,.001],[.027,.008],[.027,.03],[-.031,.03]]
          .map(([u,v])=>[x,a+v,z+k*u])
      })
      loft(f,white,lip,cast)
    }
    for(let i=-6;i<=6;i++){
      const x=r*i/6
      fix.cyl(x,top(x)-.089,z+k*.006,.019,.019,.021,dark,8,0,Math.PI/2)
    }
    parapet(f,r,z,top)
    const end=r+p.ramp,toe=top(end)
    f.box(k*(end+.615),toe-1.106,0,1.23,1.96,p.d,bed)
    for(const side of sides)f.box(k*(end+.615),toe-.065,side*edge/2,1.223,.13,edge-.005,stone)
    // Recess the arch spring into a full brick pier. The cheek on
    // each side dies short of the turn to the second bridge.
    const slope=(top(r)-toe)/p.ramp,angle=-k*Math.atan(slope),scale=Math.hypot(1,slope)
    const run=p.ramp-.33
    for(const side of sides){
      const v=side*(edge+.093)
      // Carry the brick outer face down past the deck to the mud.
      // The standing end is vertical and the rowlocks cut the slope.
      const units=Math.ceil(run*scale/.084)
      for(let i=0;i<units;i++){
        const x=r+(i+.5)*run/units
        const height=top(x)+.844+4.15
        f.box(k*x,height/2-4.15,v,run/units+.001,height,.243,bed)
        const clay=reliefColour(i%4?'#64483a':'#785340','brick')
        const rings=sides.map(h=>{
          const u=x+h*(run/units-.004)/2,y=top(u)+.797
          return [[k*u,y,v-.126],[k*u,y,v+.126],
            ...samples(8,t=>[k*u,y+.068+.117*Math.sin(Math.PI*t),v+.126*Math.cos(Math.PI*t)])]
        })
        loft(f,clay,rings,cast)
      }
      f.box(k*(r+.098),top(r)+.409,v,.195,1.004,.267,bed)
      f.box(k*(r+.094),top(r)+.93,v,.219,.07,.296,stone)
      f.box(k*(r+run-.095),top(r+run)+.43,v,.196,.884,.262,bed)
      // Flush bearing for the white coping where the cast rail ends.
      f.box(k*(r+.047),top(r)+.951,side*(edge+.022),.154,.061,.171,dark)
      f.box(k*(r+.046),top(r)+.983,side*(edge+.025),.141,.011,.128,'#e1dac5')
      f.obstacle(k*(r+run/2),v,run,.244)
    }
    // Brick paving follows the ramp, distinct from the ring of the arch.
    const courses=Math.ceil(p.ramp*scale/.122)
    f.box(k*(r+p.ramp/2),top(r+p.ramp/2)-.17,0,p.ramp*scale,.202,p.d,bed,0,angle)
    for(let i=0;i<courses;i++){
      const u=r+p.ramp*(i+.5)/courses
      f.box(k*u,top(u)-.039,0,p.ramp*scale/courses-.004,.067,p.d,
        i%3?'#71574a':'#795d4e',0,angle)
      const height=top(u)-.226+4.15
      f.box(k*u,height/2-4.15,0,p.ramp/courses+.001,height,p.d,bed)
    }
    f.obstacle(0,z,p.w,.093)
  }
}
