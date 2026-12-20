import {branch} from '../../rail/line.js'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {run,face,pi,sides,iron,pitch,trim} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {millHead,lowerPool} from '../../survey/godstow.js'
import {bletchleyCrossing} from '../../survey/canalBanks.js'
import {wolvercot,along} from '../../survey/lockSites.js'
import {railway,firstTurnBridge,toll,godstow,eastDrain,westDrain,leat,wharf} from '../../survey/wolvercot.js'
import {branchStep,minnisCrossing} from '../../survey/yarntonLinks.js'

const limestone='#b4a689',red='#874d3a',grit='#a79a80',rail='#4f4941'
function crossing(axis,flat,width,top,spans,wall=limestone){
  return {...axis,flat,width,top,spans,wall}
}
// The deck axis follows each OS crossing. Lengths include the ramps.
// Godstow: Thacker, The Stripling Thames (1909), and Taunt HT4596.
// Two brick arches above the navigation and two smaller stone arches
// beside the inn. Exact spring levels and skew of the cutwaters inferred.
const crossings=[
  crossing(railway,39,6.15,1.07,[[-22,10.7,-3.99],[22,4.4,-5.74]],red),
  crossing(firstTurnBridge,12,6.36,6.31,[[0,9.7,.19]],red),
  crossing(toll,14,5.32,-3.32,[[-6.3,5,-6.63],[6.3,5,-6.63]]),
  crossing(godstow,22,5.24,-2.31,[[-15.1,3.35,-5.87],[-7.2,3.3,-5.87],
    [2.25,5.34,-5.83,red],[14.35,5.38,-5.83,red]]),
  crossing(eastDrain,6,5.36,-4.34,[[0,4.2,-6.11]]),
  crossing(westDrain,6,5.36,-4.31,[[0,4.2,-6.18]]),
  crossing(leat,6,5.36,-4.53,[[0,4.2,-6.82]]),
  // Ball's Bridge. NHLE 1184763 and Geograph 4527811. Red brick,
  // dark coping and rounded soffit. Rise inferred.
  crossing(wharf,5.9,2.5,-3.04,[[0,4.15,-6.46]],red)
]
function level(bridge,x){
  const {a,b,c,s,top,flat,length}=bridge
  const k=Math.sign(x),t=Math.max(0,(Math.abs(x)-flat)/(length-flat))
  if(!t)return top
  const end=heightAt(...world(a+k*c*length,b+k*s*length))+.047
  // Round the crest and foot of a level-gradient approach.
  const ramp=t<.2?2.5*t*t:t>.8?.8-2.5*(1-t)**2:t-.1
  return top+(end-top)*ramp/.8
}

// OS SP 4909: the towing bank is hemmed in between the canal and
// railway. The plate does not resolve the vertical connection to
// Godstow Road. Paired flights here are a reconstruction, with a
// short level landing to the west foot of the lock.
const lockLanding=along(wolvercot,16.3,2.8)
const toeX=16.5,headX=5.58,flight=toeX-headX,roadTop=crossings[0].top
const bankLevel=k=>k<0?wolvercot.high+.48:heightAt(...world(-1640.6,-3338))+.044
function stairLevel(x,k){
  const run=Math.max(0,Math.min(1,(x-headX)/flight))
  return roadTop+(bankLevel(k)-roadTop)*run
}
function towSteps(f){
  const top=roadTop-f.height,n=36
  for(const k of sides){
    const z=4.72*k,bottom=bankLevel(k)-f.height
    f.box(4.38,top-.19,z,2.42,.38,2.92,grit)
    f.box(4.38,top-3.8,z,2.36,6.9,2.87,red)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,y=top+t*(bottom-top),x=headX+t*flight
      f.box(x,(y+bottom)/2-1.14,z,flight/n+.01,y-bottom+1.97,2.44,red)
      f.box(x,y-.068,z,flight/n+.02,.136,2.51,limestone)
    }
    f.box(toeX+.48,bottom-.58,z,1.01,1.16,2.55,grit)
    f.beam(3.25,top+.89,z+k*1.22,headX,top+.89,z+k*1.22,.112,iron)
    f.box(3.28,top+.404,z,.13,.99,2.55,iron)
    for(const j of sides){
      const v=z+1.19*j,run=flight-(j===k?.89:0)
      for(let i=0;i<=8;i++){
        const x=headX+i*run/8
        f.box(x,stairLevel(x,k)-f.height+.41,v,.088,.97,.088,iron)
      }
      f.beam(headX,top+.89,v,headX+run,stairLevel(headX+run,k)-f.height+.89,v,.117,iron)
      f.obstacle(headX+run/2,v,run,.12)
    }
  }
  // A level turn on the upstream side, measured from the lock wall.
  const [a,b]=f.point(toeX,-4.95),[A,B]=lockLanding
  const apron=run(a,b,A,B)
  apron.box(0,bankLevel(-1)-apron.height-.65,0,apron.w+.44,1.3,1.91,red)
  apron.box(0,bankLevel(-1)-apron.height-.062,0,apron.w+.44,.124,2.03,grit)
}
// The F.P. from Lower Cassington and the one west of Minnis Farm.
// OS 25-inch SP 46 10 / 48 11. Interpret as planked crossings. Set
// boards below the running surface, leaving the flangeways clear.
// Bearings and rail heads follow the Witney and Birmingham formations.
const fieldSteps=[
  {point:branchStep,bearing:.907,head:-3.395,offset:[0]},
  {point:minnisCrossing,bearing:.016,head:-3.382,offset:[-1.83,1.83]}
]
function fieldStep(p){
  const f=site(0,0,...p.point,p.bearing),y=p.head-.035-f.height
  function boards(start,end){
    const n=Math.ceil((end-start)/.27),w=(end-start)/n
    for(let i=0;i<n;i++)f.box(start+(i+.5)*w,y-.07,0,w-.009,.14,1.55,i%2?'#77654e':'#857354')
  }
  const edge=p.offset.at(-1)+1.46
  let x=-edge
  for(const centre of p.offset){
    boards(x,centre-.8)
    boards(centre-.58,centre+.58)
    x=centre+.8
  }
  boards(x,edge)
  for(const k of sides){
    const h=heightAt(...world(...f.point(k*(edge+1.65),0)))+.052-f.height
    f.box(k*(edge+.825),(y+h)/2-.08,0,Math.hypot(1.65,h-y),.16,1.55,
      '#8d785a',0,k*Math.atan2(h-y,1.65))
  }
}
function fieldStepHeight(u,v){
  for(const p of fieldSteps){
    const a=u-p.point[0],b=v-p.point[1]
    if(Math.abs(a)>6||Math.abs(b)>6)continue
    const c=Math.cos(p.bearing),s=Math.sin(p.bearing),x=a*c+b*s
    const edge=p.offset.at(-1)+1.46
    if(Math.abs(b*c-a*s)>.79||Math.abs(x)>edge+1.65)continue
    const y=p.head-.035
    if(Math.abs(x)<=edge)return y
    const end=Math.sign(x)*(edge+1.65)
    const h=heightAt(...world(p.point[0]+end*c,p.point[1]+end*s))+.052
    return y+(h-y)*(Math.abs(x)-edge)/1.65
  }
  return null
}
export function wolvercotDeck(u,v){
  if(v< -4180)return fieldStepHeight(u,v)
  const x=u+1716,z=v+3372.5
  const across=Math.abs(z*.643-x*.766)
  if(Math.abs(x*.643+z*.766)<44.5&&across>7.46&&across<11.38)return -3.425
  if(u< -3380||u> -1195||v< -3730||v> -2240)return null
  for(const f of crossings){
    const a=u-f.a,b=v-f.b
    if(Math.abs(a)>f.length+6||Math.abs(b)>f.length+6)continue
    const x=a*f.c+b*f.s,z=b*f.c-a*f.s
    if(Math.abs(x)<=f.length&&Math.abs(z)<=f.width/2+.08)return Math.max(level(f,x),heightAt(...world(u,v)))
    if(f.a===railway.a&&x>=3.17&&x<21){
      if(x<=17.51&&Math.abs(z)<6.12)return stairLevel(x,Math.sign(z))
      if(z< -4.65&&z> -10.1&&Math.abs((x-toeX)*.81+(z+4.95)*.59)<1.05)return bankLevel(-1)
    }
  }
  return null
}

function bridge(f){
  const {a,b,length,flat,width,angle,top,spans,wall}=f
  const s=site(0,0,a,b,angle),y=top-s.height
  for(const k of sides){
    const n=Math.ceil(length/1.6),step=length/n
    for(let i=0;i<n;i++){
      const x=k*(i+.5)*step,h=level(f,x)-s.height
      const slope=(level(f,x+step/2)-level(f,x-step/2))/step
      const tilt=Math.atan(slope),w=Math.hypot(step,slope*step)+.012
      s.box(x,h-.21,0,w,.42,width+.72,grit,0,tilt)
      if(a===railway.a&&x>step*2&&x<step*4)continue
      for(const j of sides){
        const z=j*(width/2+.17)
        masonry(s,x,h+.14,z,step+.02,1.29,.36,wall,0,wall===red?'brick':'rubble')
        s.box(x,h+.817,z,w,.17,.49,a===wharf.a?'#4b4240':trim,0,tilt)
      }
      if(Math.abs(x)>flat){
        const base=heightAt(...world(...s.point(x,0)))-s.height
        if(h>base+.1)masonry(s,x,(h+base)/2-.55,0,step+.015,h-base+.65,width+.47,wall)
      }
    }
    if(a===railway.a){
      for(const [left,right] of [[-length,2*step],[4*step,length]])
        s.obstacle((left+right)/2,k*(width/2+.17),right-left,.36)
    }else s.obstacle(0,k*(width/2+.17),length*2,.36)
  }
  if(a===railway.a)towSteps(s)
  let edge=-flat
  for(const [x,r,start,col=wall] of spans){
    const spring=start-s.height,rise=y-.75-spring
    const w=x-r-edge
    if(w>0)masonry(s,edge+w/2,y-3.95,0,w,7.1,width+.46,col)
    if(edge> -flat&&w>.8&&w<3){
      // Cutwaters between the river arches. Two sloping faces project
      // beyond the springing, capped below the string course.
      const half=w*.46
      for(const k of sides){
        const z=k*(width/2+.26)
        s.box(edge+w/2,spring-.42,z,half*1.41,3.25,half*1.41,col,pi/4)
        s.cyl(edge+w/2,spring+1.52,z,.08,half,.65,trim,4)
      }
    }
    edge=x+r
    // Segmental barrel and continuous extrados up to the roadway.
    for(let j=0;j<26;j++){
      const round=a===wharf.a,t=(j+.5)/13-1,u=x+t*r
      const curve=round?Math.sqrt(1-t*t):1-t*t,h=spring+rise*curve
      const slope=round?-rise*t/(r*curve):-2*rise*t/r
      s.box(u,(h+y-.37)/2,0,2*r/26+.014,y-.37-h,width+.49,col)
      const w=round?r/13*Math.hypot(1,slope)+.015:r/13+.055
      for(const k of sides)s.box(u,h+.139,k*(width/2+.28),w,.34,.21,round?'#633b2f':trim,0,Math.atan(slope))
    }
    if(a===wharf.a)for(const k of sides){
      s.cyl(0,y+.07,k*1.46,.296,.296,.08,'#242828',16,0,pi/2)
      s.sign('236',0,y+.07,k*1.51,.42,.223,'#242828','#e5dcca',k>0?0:pi)
    }
  }
  masonry(s,(edge+flat)/2,y-3.95,0,flat-edge,7.1,width+.46,wall)
}

function lock(a,b,angle,up,down,length,width){
  const f=site(0,0,a,b,angle),h=up-f.height
  for(const k of sides){
    const z=k*(width/2+.23)
    masonry(f,0,h-.87,z,length+2,2.87,.63,limestone)
    f.box(0,h+.56,z,length+2.23,.18,.89,trim)
    for(const j of sides){
      const x=j*length/2
      f.box(x,h-.58,k*width/4,.26,2.54,width*.53,rail,.34*k)
      f.box(x+.4,h+.88,z+k*1.28,.23,.24,3.7,rail,.34*k)
      f.box(x+.97,h+.887,z+k*2.82,.249,.248,.62,trim,.34*k)
      f.cyl(x*.7,h+.82,z,.096,.141,.46,iron,8)
      const hinge=face(f,x+.38,z-k*.28,.34*k)
      hinge.cyl(0,h+.11,0,.156,.17,2.31,iron,9)
      hinge.box(-.32,h+.91,-k*.63,.092,1.47,.12,iron)
      hinge.cyl(-.32,h+1.58,-k*.63,.275,.275,.087,iron,8,pi/2)
      hinge.box(-.49,h+1.54,-k*.86,.35,.067,.073,iron)
      for(const y of [-.64,.24])hinge.box(.14,h+y,-k*width*.254,.068,.154,width*.54,iron)
    }
  }
  f.box(length/2,h+(down-up)/2,0,.17,up-down,width,'#655e4a')
}

// GWR platform north of Godstow Road, open 1908–16. Wolvercote
// History Society, Railway1 (1910) and Culham Ticket Office, Lines
// north of Oxford (OS revised 1911). Timber huts, lamps and nameboards
// by the outside running lines. Colours and platform lengths inferred.
function platform(){
  const f=run(-1745,-3407,-1687,-3338)
  const y=-3.48-f.height
  for(const k of sides){
    const z=k*9.42
    f.box(0,y-.61,z,89,1.18,3.86,rail)
    f.box(0,y,z,89,.11,3.91,grit)
    f.box(0,y+.04,k*7.57,89,.096,.24,trim)
    f.obstacle(0,k*11.27,88,.12)
    f.obstacle(20,k*10.13,7.04,2.46)
    const hut=face(f,20,k*10.13,k>0?pi:0)
    hut.box(0,y+1.23,0,7.04,2.45,2.46,'#a0835d')
    pitch(hut,0,y+2.42,0,7.3,2.72,.71,rail,'#a0835d')
    for(const x of [-2.4,2.4])hut.box(x,y+1.47,1.25,1.16,.91,.088,'#444a49')
    hut.box(0,y+1,1.25,2.01,2,.089,'#302d2a')
    for(let i=-43;i<45;i+=3)f.box(i,y+.53,k*11.27,.1,1.26,.107,rail)
    for(const h of [.58,1.07])f.box(0,y+h,k*11.27,89,.096,.093,rail)
    for(const x of [-34,-3,33]){
      f.cyl(x,y+1.57,k*10.6,.049,.11,3.14,iron,8)
      f.box(x,y+3.35,k*10.6,.39,.52,.39,'#dcd5b8')
      f.cyl(x,y+3.72,k*10.6,.07,.39,.28,iron,4)
    }
    for(const x of [-21,9]){
      f.sign('WOLVERCOT PLATFORM',x,y+1.93,k*10.42,5.36,.68,'#342f29','#fff4cd',k>0?pi:0)
      for(const j of sides)f.box(x+j*2.53,y+1,k*10.54,.15,2.24,.14,iron)
    }
  }
}
// The LNWR's separate Wolvercote Halt lay SOUTH of First Turn.
// Culham Ticket Office, Lines north of Oxford, opened 9 October 1905.
// OS cutting end hachures locate the short tunnel below Second Turn.
// Platform construction and the portal arch profiles are inferred.
function halt(){
  const f=run(-1226.6,-3401,-1217.3,-3343)
  const y=1.23-f.height
  for(const k of sides){
    const z=k*4.91
    f.box(0,y-.56,z,58,1.11,2.84,red)
    f.box(0,y,z,58,.14,2.92,grit)
    f.obstacle(0,z,58,2.8)
    const hut=face(f,7,k*5.28,k>0?pi:0)
    hut.box(0,y+1.18,0,5,2.39,1.88,'#807265')
    hut.box(0,y+1.14,.95,3.79,2.28,.05,'#373530')
    hut.box(0,y+2.51,0,5.45,.18,2.43,iron,0,0,-.13)
    for(const j of sides)f.box(-10+j*2,y+1.07,z,.11,2.14,.11,rail)
    f.sign('WOLVERCOTE HALT',-10,y+1.9,z,4.43,.67,'#273942',trim,k>0?pi:0)
  }
  for(const [b,k] of [[-3720,-1],[-3620,1]]){
    const {x,slope,y}=branch(b)
    const s=site(0,0,x+1.86,b,-Math.atan(slope)+(k<0?pi:0)),h=y-s.height
    for(const j of sides){
      masonry(s,j*6.7,h+2,0,3.4,9,2.5,red,0,'brick')
      masonry(s,j*7.91,h+1,5,1.03,6,10,red,0,'brick')
    }
    s.box(0,h+2.9,-1,10,6.7,.44,'#262426')
    for(let i=0;i<24;i++){
      const x=(i-11.5)/2.4,r=2.3*(1-x*x/25)
      s.box(x,h+4.92+r/2,0,.43,3.5-r,2.58,red)
      s.box(x,h+3.33+r,1.34,.58,.42,.28,trim,0,Math.atan(-.184*x))
    }
    s.box(0,h+6.73,0,17,.34,2.92,limestone)
  }
}

export function wolvercotBridges(){
  for(const p of fieldSteps)fieldStep(p)
  halt()
  for(const f of crossings)bridge(f)
  platform()
  lock(-2493.3,-2448,1.413,millHead,lowerPool,30,8.2)
  // Branch plate girders over the towpath, canal and eastern bank.
  const [,b]=bletchleyCrossing,{x,slope,y:railbed}=branch(b)
  const f=site(0,0,x+1.85,b,Math.atan2(1,slope)),y=railbed-f.height
  f.box(0,y-.29,0,48,.54,8.84,rail)
  for(const k of sides){
    f.box(0,y+.12,k*4.34,48,.99,.218,iron)
    f.box(0,y+.66,k*4.34,48,.125,.37,rail)
    for(let j=-11;j<=11;j++)f.box(j*2,y+.09,k*4.45,.13,1.05,.16,rail)
    masonry(f,k*22,y-2.54,0,3,4.6,9.11,red,0,'brick')
  }
}
