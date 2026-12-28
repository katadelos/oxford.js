// +X is the line of draught. The same distance clock drives road teams,
// canal horses and the four individual shoe impacts.
const {sin,cos,PI}=Math
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const legs=[-1,1].flatMap(side=>[true,false].map(hind=>({
  side,hind,z:side*(hind?.205:.184),
  hip:hind?2.29:3.45,knee:hind?2.088:3.48,ankle:hind?2.197:3.465
})))
export const shoeJoint=13,neckJoint=shoeJoint+legs.length,jointCount=neckJoint+1
export const stride=2.14
export const trot=pace=>ease((pace-1.84)/.79)
export function contact(leg,run){
  // Hind, then fore on each side at a walk. The forefoot moves towards
  // the opposite hind at a trot, leaving a slight separation of impacts.
  return (leg.side>0?.5:0)+(leg.hind?0:.238+.219*run)
}
export function landing(leg,run,weight){
  const rest=leg.side*(leg.hind?.062:-.044)
  return leg.ankle+rest*(1-weight)+weight*stride*(.29-.076*run)
}

// Fit a model-space limb segment to its two moving endpoints. Preserve
// its cross-section and let only the long axis take up the extension.
function fit(m,x,y,u,v,X,Y,U,V){
  const a=u-x,b=v-y,r=Math.hypot(a,b),dx=U-X,dy=V-Y,h=Math.hypot(dx,dy)
  const c=(a*dx+b*dy)/(h*r),s=(a*dy-b*dx)/(h*r),k=(h/r-1)/(r*r)
  const xx=1+k*a*a,xy=k*a*b,yy=1+k*b*b
  const A=c*xx-s*xy,B=c*xy-s*yy,C=s*xx+c*xy,D=s*xy+c*yy
  m.set(A,B,0,X-A*x-B*y,C,D,0,Y-C*x-D*y,0,0,1,0,0,0,0,1)
}

// Solve at the planted shoe, after the carriage has taken up the
// crossfall. Keep the swing height above the local ground through a bend.
function footLevel(floor,frame,x,z){
  const m=frame.elements
  const y=m[1]*x+m[9]*z+m[13]
  const h=floor(m[0]*x+m[8]*z+m[12],m[2]*x+m[10]*z+m[14])
  return Math.max(-.18,Math.min(.18,(h-y)/m[5]))
}

export function stepHorse(bones,travel,pace,centre=0,floor,frame=bones[0]){
  const run=trot(pace),weight=ease(pace/.76),support=.58-.152*run
  for(let i=0;i<4;i++){
    const leg=legs[i],{hind}=leg
    const t=travel/stride-contact(leg,run),phase=t-Math.floor(t)
    const swing=Math.max(0,(phase-support)/(1-support)),lift=Math.sin(PI*swing)**2*weight
    const foot=landing(leg,run,weight)-centre+stride*weight*(ease(swing)-phase)
    const rise=floor?footLevel(floor,frame,foot+.034,leg.z):0
    const y=.136+rise+lift*(hind?.142:.169)*(1+.32*run)
    const hip=leg.hip-centre,knee=leg.knee-centre,ankle=leg.ankle-centre
    const bend=hind?-.113-.112*lift:.018+.203*lift
    // Follow the loaded limb up into the moving shoulder. Absorb
    // weight there without changing the planted shoe's trajectory.
    const load=weight*sin(PI*Math.min(1,phase/support))**2
    const shoulder=hip+(hind?.044:.109)*(foot-ankle)
    const top=1.24-.028*load+.017*lift
    const u=shoulder+(foot-shoulder)*.61+bend,v=.58+.46*rise+lift*.155+(hind?.036:-.028)*(foot-ankle)-.023*load
    const j=2+i*2
    fit(bones[j],hip,1.24,knee,.58,shoulder,top,u,v)
    fit(bones[j+1],knee,.58,ankle,.136,u,v,foot,y)
    const roll=lift*(-.38-.62*cos(PI*swing))
    bones[shoeJoint+i].makeRotationZ(roll).setPosition(foot-ankle*cos(roll)+.136*sin(roll),
      y-ankle*sin(roll)-.136*cos(roll),0)
  }
}

// Lower the whole crest from the withers, then flex the poll a fraction
// of a beat later. The bit belongs to the head, the collar to the chest.
export function carriage(bones,time,travel,pace,centre=0,turn=0){
  const weight=ease(pace/1.24),phase=4*PI*travel/stride,t=time+.23*travel
  const rest=1-weight,dip=Math.max(0,sin(.73*t))**6
  const load=centre?.081:.042
  const reach=weight*(.064*sin(phase)-load)+rest*(.017*sin(1.64*t)-.25*dip)
  const nod=weight*.045*sin(phase-.61)+rest*(.028*sin(1.95*t)-.118*dip)
  const look=rest*.083*sin(.84*t)+.23*turn
  const neck=bones[neckJoint].makeRotationZ(reach),head=bones[10]
  const x=3.43-centre,y=1.58
  neck.setPosition(x*(1-cos(reach))+y*sin(reach),y*(1-cos(reach))-x*sin(reach),0)
  const u=3.986-centre,v=2.084,a=cos(look),b=sin(look),c=cos(nod),s=sin(nod)
  const dx=u*c-v*s
  head.set(a*c,-a*s,b,u-a*dx, s,c,0,v-u*s-v*c, -b*c,b*s,a,b*dx, 0,0,0,1).premultiply(neck)
}
