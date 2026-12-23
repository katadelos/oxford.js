import {Color} from 'three'
import {carving} from '../ornament/relief.js'
import {sweep,samples} from '../geometry/surfaces.js'
import {archPath} from '../profiles.js'

const {sin,cos,PI}=Math

// Conch cut into a round-headed opening. The scalloped throat and
// concave ribs share each scallop's angular stations.
export function shellNiche(f,{x=0,y,z,radius:r,depth,base,width,top,colour,flutes=12}){
  const g=carving(f,{x,y,z,colour,range:640}),w=width/2
  const steps=flutes?flutes*3:12
  const hood=archPath(0,0,r,r,false,steps)
  g.slab([...hood,[w,0],[w,top-y],[-w,top-y],[-w,0]],-depth-.106,depth+.106)
  const lip=samples(steps*2,t=>flutes?r*(1-.037*(1+cos(2*flutes*t*PI))):r)
  g.skin(samples(12,t=>lip.map((v,i)=>{
    const a=i*PI/(lip.length-1),d=v*sin((.001+.999*t)*PI/2)
    return [d*cos(a),d*sin(a),-depth*cos(t*PI/2)]
  })))
  // Return the lobes to the true semicircular cut in the wall. The
  // scallops retreat inside the cut at each flute, especially at the feet.
  if(flutes)g.skin([0,1,2].map(j=>lip.map((v,i)=>{
    const a=i*PI/(lip.length-1)
    const d=j===2?r:j===1?v+.014:v
    return [d*cos(a),d*sin(a),j===1?.021:0]
  })))
  g.skin([base-y,0].map(h=>lip.map((v,i)=>{
    const a=i*PI/(lip.length-1)
    return [v*cos(a),h,-depth*sin(a)]
  })))
  if(flutes)for(const k of [-1,1])g.skin([base-y,0].map(h=>[[k*lip[0],h,0],[k*(lip[0]+.014),h,.021],[k*r,h,0]]))
  return hood.map(([a,b])=>[a+x,b+y])
}

// The outer raking cornice breaks back to the narrower scroll at the
// spring of the spiral. Both shoulders can return independently in depth.
export function brokenPediment(f,{x=0,y,z,halfWidth,rise,eye,radius,depth,fold=.24,
    opening,colour,cover='#666869',dentils=6}){
  const stone=new Color(colour)
  const g=carving(f,{colour:stone,range:640})
  for(const k of [-1,1]){
    const at=(u,v,d)=>[x+k*u,y+v,z+d]
    const elbow=eye+radius*1.33
    const slope=samples(10,t=>at(halfWidth-(halfWidth-elbow)*t,rise*(1.34*t-.34*t*t),0))
    const crown=at(eye,rise,-fold)
    const rail=[...slope,at(elbow,rise,-fold),crown]
    const coil=samples(40,t=>{
      const a=PI*(.5+3.1*t),r=radius*(1-.926*t)
      return at(eye+r*cos(a),rise-radius+r*sin(a),-fold)
    })
    const path=[...rail,...coil.slice(1)]
    // Keep the eye open as the raised arris tapers into the last turn.
    const section=[[-.34*k,-depth+fold],[-.34*k,-.071],[-.255*k,-.071],[-.226*k,-.028],[-.161*k,-.007],
      [.041*k,-.007],[.065*k,.026],[.134*k,.026],[.15*k,-depth+fold]]
    sweep(f,stone,path,section.map(([u,d])=>[u*radius,d]),{up:[0,0,1],closed:true,caps:true,mitre:false,
      sectionAt:i=>section.map(([u,d])=>[u*radius*(1-.67*Math.max(0,i-rail.length)/40),i<=10&&d===-depth+fold?-depth:d])})
    const backing=[at(opening,-.082,0),at(halfWidth,-.082,0),...slope,crown,at(opening,rise,0)]
    g.slab(backing.map(([u,v])=>[u,v]),z-depth-.186,.231)
    for(let j=0;j<dentils;j++){
      const t=(j+.5)/dentils
      const angle=-k*Math.atan((1.34-.68*t)*rise/(halfWidth-elbow))
      const [a,b,c]=at(halfWidth-(halfWidth-elbow)*t,rise*(1.34*t-.34*t*t),0)
      f.box(a,b-radius*.344,c-.175,.072,.102,.138,stone,0,angle)
    }
    sweep(f,new Color(cover),slope,[[.112*k,-depth],[.112*k,.046],[.228*k,.046],[.228*k,-depth]]
      .map(([u,d])=>[u*radius,d]),{up:[0,0,1],closed:true,caps:true})
  }
}

// An outward sweep from a vertical abutment into the eye of the scroll.
// The carved face, diminishing edge and full stone return share the turn.
export function sweptWing(f,{x,y,z,side,width,height,depth,colour,trim=colour}){
  const at=(u,v)=>[x+side*u*width,y+v*height]
  const profile=samples(18,t=>at(.09+.83*(1-cos(PI*t/2)),1-.566*sin(PI*t/2)))
  const eye=samples(18,t=>at(.685+.27*cos(PI*(.344-1.067*t)),.23+.195*sin(PI*(.344-1.067*t))))
  const outline=[at(0,0),at(0,1),...profile,...eye,at(.431,0)]
  const g=carving(f,{colour,range:450})
  g.slab(outline,z-depth,depth)
  const rail=[...profile,...eye,...samples(28,t=>{
    const angle=PI*(-.723-1.86*t)
    return at(.685+.27*(1-.878*t)*cos(angle),.23+.195*(1-.878*t)*sin(angle))
  }).slice(1)]
  sweep(f,new Color(trim),rail.map(([u,v])=>[u,v,z]),
    [[-.041,-.014],[-.041,.021],[-.024,.051],[.021,.051],[.038,.033],[.038,-.014]],
    {up:[0,0,1],caps:true,closed:true,range:450,scale:t=>1-.79*t**4})
}
