import {face,pitch,opening,passage,door,wall,trim,stone,slate,iron,shadow,sides,pi} from '../districts/central/highSouthStone.js'
import {crest,lancet,tip} from './collegeGothic.js'

// Worthington & Elgood, 1893. OS 25-inch north sheet, EA 1 m DSM minus
// DTM, Historic England 1046676 and Oxford Illustrated, Manchester College.
// Front and court from Wikimedia Harris Manchester College from Mansfield
// Road and Harris-47. Rear lodging elevations and glass colours inferred.
// Leave the west side open to the service buildings, before Arlosh Hall.
export const manchesterViews=[
  ['Manchester College',748.9,-61.8,342,1.7,14],
  ['Manchester quadrangle',703.4,-94.3,91,1.7,14],
  ['Manchester Chapel',748.4,-81.2,279,1.7,17],
  ['Manchester from above',720,-83,0,79,-80]
]

const ashlar='#d1bb95',tile='#575555',R=pi/2
function copings(f,w,y,h){
  for(const k of sides)f.beam(k*w/2,y,.11,0,y+h,.11,.23,trim)
  tip(f,0,y+h,.05,.87,.15)
}
function course(f,w,y){
  f.box(0,y-.1,.076,w,.19,.23,shadow)
  f.box(0,y,.133,w,.137,.312,trim)
}
function lights(f,x,y,w,h,n,bars=1){
  opening(f,x,y,w,h,n,bars)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5),v=y+h/2
    for(const k of sides){
      f.beam(u,v,.223,u+k*w/n*.41,v-.31,.223,.066,trim)
      f.beam(u+k*w/n*.41,v-.31,.223,u+k*w/n*.28,v-.34,.223,.051,trim)
    }
  }
}
function bay(f,y,h,w,n){
  const b=face(f,0,.86)
  f.box(0,y,.33,w,h+.65,.89,ashlar)
  lights(b,0,y,w-.32,h,n)
  for(const k of sides){
    const cheek=face(f,k*(w/2+.41),.422,k*.795)
    cheek.box(0,y,-.18,1.28,h+.65,.345,ashlar)
    lights(cheek,0,y,.82,h,1)
    for(const v of sides)course(cheek,1.21,y+v*(h/2+.31))
  }
  for(const v of sides)course(b,w,y+v*(h/2+.31))
}
function gate(p){
  p.w=7.12
  passage(p,8.71,17.27,1.41,2.32,1.47,ashlar)
  const back=face(p,0,-8.71,pi)
  for(const f of [p,back]){
    for(const y of [4.08,9.42,13.68])course(f,p.w,y)
    for(const k of sides)opening(f,k*1.21,11.58,.68,1.85,1,0)
    crest(f,p.w,17.11,5)
  }
  for(const k of sides)crest(face(p,k*3.56,-4.355,k*R),8.71,17.11,6)
  bay(p,5.52,2.14,2.42,2)
  bay(p,8.21,2.11,2.42,2)
  for(let j=0;j<5;j++)p.box(0,3.74+j*.082,.3+j*.053,1.3+j*.33,.09,.64+j*.105,trim)
  for(const k of sides){
    p.box(k*1.57,1.03,.12,.14,2.63,.32,trim)
    for(let j=0;j<7;j++){
      const x=t=>k*1.57*Math.cos(t*pi/14),y=t=>2.32+1.61*Math.sin(t*pi/14)
      p.beam(x(j),y(j),.24,x(j+1),y(j+1),.24,.13,trim)
    }
  }
  for(const k of sides){
    lancet(p,k*2.33,1.17,.81,1.94,1,.47)
    lancet(back,k*2.29,1.08,.75,1.56,1,.51)
  }
  opening(back,0,6.59,2.31,2.11,3,0)
  opening(back,0,15.42,2.24,1.96,3)
  p.box(0,11.47,.21,.44,3.38,.37,stone)
  tip(p,0,13.08,.24,.82,.31)
  p.cyl(3.12,14.79,-8.17,1,1,8.54,ashlar,8)
  tip(p,3.12,19,-8.17,2.62,.97)
}
function street(p,x,X,n){
  const w=X-x,b=face(p,(x+X)/2,-.32)
  b.box(0,3.72,-4.04,w,10.22,8.08,ashlar)
  b.block(0,-4.04,w,8.08)
  pitch(b,0,8.83,-4.04,w,8.08,3.5,slate,ashlar)
  for(const y of [.67,4.08,8.82])course(b,w,y)
  const rear=face(b,0,-8.08,pi)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5),a=face(b,u,0)
    lights(a,0,2.31,2.47,1.8,3,0)
    opening(rear,-u,2.32,1.47,1.71,2)
    opening(rear,-u,6.88,2.82,3.23,4)
    if(n===1){
      lights(a,0,6.55,2.93,2.67,4)
      continue
    }
    lights(a,0,6.27,2.75,2.32,3)
    lights(a,0,10.36,3.62,2.43,4)
    const g=face(a,0,-2.02,R)
    g.box(0,10.41,0,4.04,3.16,w/n,ashlar)
    pitch(g,0,11.99,0,4.04,w/n,2.95,tile,ashlar)
    copings(a,w/n,11.99,2.95)
    a.box(0,13.11,.085,.51,1.07,.17,stone)
    a.box(w/n/2-.09,5.92,.25,.114,11.86,.118,iron)
  }
}
function wing(p,x,width,length,e,h,chapel){
  // Local positive x runs north along the frontage, positive z faces east.
  const a=face(p,x,-length/2,R)
  a.box(0,e/2-.7,0,length,e+1.4,width,ashlar)
  a.block(0,0,length,width)
  pitch(a,0,e,0,length,width,h,tile,ashlar)
  for(const k of sides){
    const end=face(p,x,k===1?0:-length,k===1?0:pi)
    copings(end,width,e,h)
    if(chapel){
      lancet(end,0,3.37,5.86,9.62,5,3.14)
      for(let i=-2;i<=2;i++)for(let j=0;j<7;j++)
        end.box(i*1.172,3.88+j*.79,.16,.97,.67,.04,['#3f5159','#515059','#354451'][(i+j+3)%3])
      for(let i=-8;i<=8;i++)end.box(i*.422,1.87,.128,.074,2.09,.16,stone)
      course(end,width,3.05)
    }else{
      bay(end,8.88,6.31,4.3,5)
      crest(face(end,0,.82),4.49,12.39,6)
      opening(end,0,2.62,3.55,2.45,4)
    }
    const side=face(a,0,k*width/2,k===1?0:pi)
    const start=k===1?-length/2:8.4-length/2
    const span=length/2-start,n=k===1?6:4
    course(side,length,.77)
    course(side,length,e-.26)
    for(let i=0;i<=n;i++){
      const u=start+span*i/n
      side.box(u,e*.43,.27,.63,e*.94,.69,stone)
      for(const y of [1.2,4.5,e*.89])side.box(u,y,.31,.79,.19,.86,trim)
      if(i===n)break
      const v=u+span/n/2
      if(chapel)lancet(side,v,3.47,2.47,6.48,2,1.53)
      else{
        opening(side,v,2.41,2.37,2.11,3)
        opening(side,v,8.41,3.1,6.21,4,2)
      }
    }
  }
}

export function manchester(s){
  const p=face(s.level(738.25,-94.81),738.25,-94.81,R-.023)
  gate(p)
  street(p,-7.08,-3.56,1)
  street(p,3.56,21.86,3)
  wing(p,-12.32,10.48,25.05,10.87,5.68,true)
  wing(p,29.61,15.5,27.06,12.21,5.98,false)

  const vestry=face(p,-19.96,-21.9)
  vestry.box(0,2.81,0,4.83,7.21,6.3,ashlar)
  vestry.block(0,0,4.83,6.3)
  pitch(vestry,0,6.42,0,4.83,6.3,2.85)
  lancet(face(vestry,0,3.15),0,1.73,2.32,3.68,3,1.08)
  door(face(vestry,-2.415,0,-R),0)
  // Surveyed lane and cross path to the chapel garden.
  const gravel='#bcac8e'
  s.box(719.27,.019,-94.37,39.29,.054,2.6,gravel,-.023)
  s.box(711.48,.012,-74.62,2.44,.057,37.5,gravel,-.023)
  s.box(725.02,.015,-56.31,26,.055,2.1,gravel,.033)
  wall(738.69,-77.3,738.35,-54.44,2.13)
  wall(739,-45.83,738.35,-54.44,2.11)
  wall(709.1,-53.32,709.47,-72.77,2.22)
  wall(699.37,-140.76,699.67,-91.58,2.01)
  wall(699.37,-140.76,727.34,-138.87,2.04)
  wall(727.34,-138.87,735.67,-137.01,2.04)
  wall(735.67,-137.01,735.86,-131.41,2.04)
  // Rear range and the smaller house behind Holywell Street.
  for(const [x,z,w,d,e,n] of [[707.63,-109.4,6.53,23.42,6.56,6],[703.68,-68.13,10.22,25.44,8.66,5],[709.53,-129.48,3.32,21.83,6.51,4]]){
    const b=face(s.level(x,z),x,z,R-.021)
    b.box(0,e/2-.64,0,d,e+1.28,w,stone)
    b.block(0,0,d,w)
    pitch(b,0,e,0,d,w,w*.39)
    for(const k of sides){
      const f=face(b,0,k*w/2,k===1?0:pi)
      for(let j=0;j<n;j++){
        const u=d*((j+.5)/n-.5)
        if(j===1)door(f,u)
        else opening(f,u,1.92,1.57,1.73,2)
        opening(f,u,5.14,1.64,1.81,2)
      }
    }
  }
}
