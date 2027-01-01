import {loft} from '../geometry/surfaces.js'
import {timber} from './timber.js'
import {boardColour} from '../materials.js'
import {face,sides,pi} from '../range.js'
import {retain} from '../../core/placement.js'

// Late Victorian framed gable. Cut each stud to the underside of its
// rafter. The central one has two slopes. Bargeboards lie on the
// projecting ends of the lookouts, with a narrow planted edge fillet.
export function studdedGable(host,{x,y,width,rise,studs,infill,paint,verge=paint,out=.246}){
  const f=face(host,x,0),j=retain(f,'gable-joints')
  const r=width/2,slope=rise/r,cos=1/Math.hypot(1,slope)
  const joint=.068,plate=.154,top=y+rise,seat=y+.088
  const wood=boardColour(paint,([x,y,z])=>[y,x+z])
  const peg=(u,v,z)=>j.cyl(u,v,z,.009,.009,.011,'#836244',10,0,pi/2)
  f.gable(0,y,-.064,.128,rise,width,infill,pi/2)
  timber(f,[-r,seat-plate/2,.025],[r,seat-plate/2,.025],
    {width:plate,depth:.156,chamfer:.008,colour:paint})
  const count=studs>>1,spacing=(r-.196)/(count+1)
  for(let i=-count;i<=count;i++){
    const u=i*spacing,b=i?.057:.078,cap=x=>top-Math.abs(x)*slope-joint/cos
    const section=[[-b,-.043],[b,-.043],[b,.081],[b-.008,.089],[0,.089],[-b+.008,.089],[-b,.081]]
    const ends=[section.map(([a,z])=>[u+a,seat,z]),section.map(([a,z])=>[u+a,cap(u+a),z])]
    loft(f,wood,ends,{smooth:false,caps:true})
    peg(u,seat-.052,.105)
  }
  for(const k of sides){
    const a=k*r,run=Math.hypot(r,rise)
    const place=(t,d,z)=>[a*t,top-rise*t+d/cos,z]
    // Plumb at the ridge, level at the feet. Cut every bead back to
    // the same horizontal plane, below the underside of the tiles.
    const rake=(z,depth,bottom,height,colour)=>{
      const section=[[bottom,z],[bottom,z+depth-.004],[bottom+.004,z+depth],
        [bottom+height-.004,z+depth],[bottom+height,z+depth-.004],[bottom+height,z]]
      const rings=[0,1].map(t=>section.map(([d,v])=>place(t?(rise+.049+d/cos)/rise:0,d,v)))
      loft(f,boardColour(colour,([x,y,z])=>[x/cos,y+slope*k*x+z]),rings,{caps:true,smooth:false})
    }
    rake(-.05,.153,-joint,joint,paint)
    rake(out,.036,-.161,.159,verge)
    rake(out+.036,.013,-.147,.019,verge)
    rake(out+.035,.017,-.046,.027,verge)
    const n=Math.ceil(run/.693)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const [u,v]=place(t,-.081,0)
      timber(f,[u,v,.099],[u,v,out],{width:.078,depth:.079,chamfer:.005,colour:paint})
      peg(u,v,out+.037)
    }
  }
}
