import {face,sash,shell,stack,door,arch,opening,trim,cream,slate,brick,oak,iron,pi,sides} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'
import {lamp} from '../central/pavement.js'

// North Parade Avenue, c.1907. OS 25-inch North Ward inset. Local u runs
// along the shops from the Winchester end, v positive to the south.
// Compare Earth at 34,-1080 and EA composite 1m DSM minus DTM. Retain
// the breaks in the historic rows where later one-storey shops infilled.
// North Oxford Victorian Suburb appraisal fig 35, looking east past the
// Rose & Crown. Oxford Buildings Record 110, p.8 (Kelly 1907), Oxford
// Drinker 61 p.6 and the Rose & Crown's history.
// Street View Dec 2020 mRUL7gcCspjZ3ptS7BKKKg (pink pub, patterned
// brick neighbour), WOyJKSxmy4XnrCP1Z63HNg (Gardener’s Arms at the west
// end), T6CTpk8DH5ZiNT9VCwpFuw (arched doors). Winchester Road Mar 2026
// ARUSW9YbQcz4doW16mqYow and oxwLih15iBnxU790WgeO8g. Contemporary
// signs, street lights, string lights and bollards omitted.
// Timber fronts, paint, yard uses and upper storeys of lost ranges are inferred.
const angle=.3916,c=Math.cos(angle),s=Math.sin(angle)
const point=(u,v)=>[c*u+s*v,-1063-s*u+c*v]
const stock='#b8946d',render='#e0ceb0',rose='#be8e7b',red='#934e38',brown='#715440'
const bottle='#2c4738',claret='#672d2c',blue='#334550'
function range(g,u,v,w,d,h,r,colour,turn=0){
  const [a,b]=point(u,v)
  const f=face(g.level(a,b),a,b,angle+turn)
  f.w=w
  const rear=shell(f,d,h,r,colour,slate)
  return [f,rear]
}
function shop(f,paint,name,hand){
  const w=f.w
  const doorX=hand*(w/2-1.03)
  if(name){
    const pub=name==='ROSE & CROWN'?rose:'#dfd0ae'
    f.box(0,1.42,.07,w,3.91,.19,pub)
    door(face(f,0,.16),doorX,1.02,2.36,paint)
    for(const k of sides)sash(face(f,0,.16),-hand*.87+k*(w-1.7)*.244,1.61,1.37,1.6)
  }else{
    f.box(0,1.35,.083,w-.07,3.21,.215,paint)
    door(face(f,0,.19),doorX,1.05,2.39,paint)
    const glass=face(f,-hand*.87,.22)
    opening(glass,0,1.58,w-2.57,1.82,w>6?4:3,1,paint)
    glass.box(0,.46,.16,w-2.15,.32,.17,paint)
    for(const k of sides){
      const x=k*(w/2-.21)
      f.box(x,1.26,.29,.27,3.22,.32,paint)
      for(const y of [.36,2.63,3.22])f.box(x,y,.34,.38,.17,.42,trim)
    }
  }
  f.box(0,3,.29,w-.05,.55,.33,paint)
  f.box(0,3.32,.31,w,.112,.59,trim)
  if(name){
    f.sign(name,0,3,.477,w-.73,.43,paint,'#f4dd9c')
    const x=-doorX
    f.box(x,4.09,1.01,.064,.082,2.03,iron)
    f.beam(x,3.59,.05,x,4.09,.86,.061,iron)
    for(const z of [1.08,1.81])f.box(x,3.91,z,.053,.36,.054,iron)
    f.box(x,3.37,1.44,.124,.91,1.01,paint)
    for(const k of sides){
      const sign=face(f,x+k*.072,1.44,k*pi/2)
      const words=name.split(' ')
      words.forEach((word,i)=>sign.sign(word,0,3.37+((words.length-1)/2-i)*.23,.01,.93,.24,paint,'#f4dd9c'))
    }
  }
}
function avenue(g){
  // u limits, frontage, depth, eaves, ridge rise, wall and joinery.
  for(const [l,r,v,d,h,rise,wall,paint,name] of [
    [10,20,-5,5.1,3.19,1.18,stock],
    [25,30,-5,8.3,3.34,1.25,red],
    [30,34.4,-5,4.87,3.36,1.19,stock],
    [36.7,41.9,-5,8.5,6.32,2.19,stock,blue],
    [41.9,47.35,-5,9.5,6.17,2.24,render,bottle],
    [47.35,51.13,-5,8.6,5.56,1.62,render,claret],
    [51.13,57.35,-5,9.9,6.14,1.73,rose,claret,'ROSE & CROWN'],
    [57.35,65.05,-5,9.9,9.26,2.38,red,blue],
    [66.2,71.4,-6.9,7.8,3.69,1.57,stock],
    [20.2,25.25,.89,9.1,6.34,1.93,render,bottle,'GARDENERS ARMS'],
    [25.25,30.21,.89,9.1,5.94,1.93,render,bottle],
    [30.21,35,.89,9.1,5.94,1.93,stock],
    [35,40.1,.89,8.6,5.67,1.64,render],
    [40.1,45.25,.89,8.6,5.67,1.64,render,bottle],
    [45.25,50.3,.89,8,5.69,1.46,render,claret],
    [50.3,56.7,.89,8,5.69,1.46,render,blue],
    [56.7,62.23,3.3,17.6,4.11,1.48,red],
    [65.7,70.2,1.4,10,4.25,1.24,stock]
  ]){
    const w=r-l,u=(l+r)/2
    const [f,rear]=range(g,u,v,w,d,h,rise,wall,v>0?pi:0)
    const hand=Math.floor(l)%2?1:-1
    if(l===35){
      f.box(0,1.36,.063,w,3.42,.15,red)
      for(const x of [-1.58,0,1.58]){
        door(face(f,0,.14),x,1.01,2.11,oak)
        arch(f,x,2.19,.65,.29,.39,.119,brown)
      }
    }else if(l===56.7)door(rear,0)
    else if(paint)shop(f,paint,name,name?1:hand)
    else{
      door(f,hand*w*.22,1.19,2.26)
      sash(f,-hand*w*.2,1.59,1.27,1.52,2)
    }
    for(const k of sides){
      sash(rear,k*w*.22,1.58,1.01,1.35,2)
      for(let y=4.52;y<h-.6;y+=3.03){
        sash(f,k*w*.228,y,1.09,1.53,2)
        sash(rear,k*w*.22,y,1.06,1.38,2)
      }
    }
    if(l===57.35){
      for(const y of [3.68,6.12]){
        f.box(0,y,.11,w,.46,.19,trim)
        for(let i=-9;i<=9;i++)f.box(i*.39,y,.231,.233,.233,.08,i%2?blue:red,0,pi/4)
      }
      f.box(0,9.33,.09,w,.86,.34,red)
      f.box(0,9.83,.09,w,.14,.56,trim)
    }
    if(l===56.7){
      for(const k of sides){
        f.cyl(k*(w/2-.28),1.97,.33,.175,.23,4.26,brown,10)
        f.box(k*(w/2-.28),3.93,.33,.48,.28,.49,trim)
      }
      opening(f,0,1.86,w-1.31,2.95,3,1)
      f.box(0,4.44,.13,w,.91,.33,stock)
      f.box(0,4.94,.12,w+.22,.19,.57,trim)
    }
    if(h>5){
      f.box(0,h-.22,.11,w,.16,.28,trim)
      stack(f,w/2-.64,h+rise-.36,-d/2,3,brick)
    }
  }
}

function winchester(g){
  // The two terraces straddle the mouth of the lane. The gate and
  // longer wing at the south end follow the bend towards St Denys.
  for(const [u,v,w,d,n,h,r,wall] of [
    [-12.1,-35.1,5.1,13.9,1,9.36,1.37,stock],
    [-13.4,-19.55,19.41,8.15,4,6.61,2.38,brick],
    [-14.15,-7.43,4.87,8.15,1,8.73,1.25,render],
    [-14.1,6.43,9.62,8.48,2,8.87,1.49,render],
    [-14.77,20.06,17.69,8.48,3,6.21,2.06,brick],
    [-12.4,33.95,10.2,14.92,2,7.52,2.69,stock]
  ]){
    const [f,rear]=range(g,u,v,w,d,h,r,wall,-pi/2-.06)
    const step=w/n
    for(let i=0;i<n;i++){
      const x=step*(i-(n-1)/2),k=i%2?1:-1
      door(f,x+k*1.08,1.04,2.43,[bottle,oak,blue,claret,oak][i])
      sash(f,x-k,1.79,1.39,1.84,2)
      for(const side of sides){
        sash(f,x+side*1.11,4.91,1.11,1.58,2)
        sash(rear,x+side*1.08,4.89,1.06,1.51,2)
      }
      if(h>8){
        sash(f,x,7.62,1.12,1.48,2)
        sash(rear,x,7.62,1.09,1.42,2)
      }else if(v<0){
        f.box(x,7.04,-1.18,1.52,1.53,1.64,render)
        f.box(x,7.88,-1.18,1.72,.16,1.85,slate)
        sash(face(f,0,-.36),x,7.16,.94,.92,2)
      }
      sash(rear,x,1.74,1.27,1.54,2)
      if(!(i%2))stack(f,x+1.67,h+r-.27,-d/2,4,brick)
      if(n>2){
        const back=face(rear,x,0)
        const j=k*1.04
        back.box(j,1.26,2.29,2.51,3.89,4.67,brick)
        back.box(j,3.46,2.31,2.72,.17,4.94,slate,0,0,.128)
        back.block(j,2.29,2.51,4.67)
        door(face(back,j,4.63),0,.89,2.12)
      }
    }
    for(const k of sides){
      const end=face(f,k*w/2,-d/2,k*pi/2)
      for(const y of [1.67,4.86])for(const j of sides)sash(end,j*1.88,y,1.04,1.62,2)
    }
    for(let i=0;i<n;i++){
      const x=step*(i-(n-1)/2),gate=x+(i%2?1:-1)*1.08
      f.box(gate,.017,1.47,1.18,.072,2.92,'#baa68b')
      for(const k of sides){
        const a=gate+k*.64,b=x+k*step/2,length=Math.abs(a-b)
        f.box((a+b)/2,.09,2.86,length,1.61,.33,brick)
        f.box((a+b)/2,.92,2.86,length,.12,.41,trim)
        f.box((a+b)/2,1.18,2.54,length,.81,.62,'#47532d')
        f.obstacle((a+b)/2,2.86,length,.33)
      }
    }
  }
}

function yards(g){
  // Returns and workshops in the deep plots. Preserve the side
  // passage at the Rose & Crown and the gap to the Banbury terrace.
  for(const [u,v,w,d,h] of [
    [30.2,-19.6,10.21,9.41,5.98],[37.7,-20.1,4.5,4.91,3.41],
    [41.9,-14.55,4.92,5.34,3.3],[52.1,-15,4.19,5.51,3.48],
    [17.9,5.45,4.27,6.65,3.17],[17.9,17.8,5.37,12.93,3.77],
    [22.34,10.1,4.12,15.73,4.35],[22,25.83,12.47,4.69,3.54],
    [30.8,27.27,4.62,2.85,3.58],[38.6,9.55,3.68,6.78,3.25],
    [45.5,9.51,8.51,6.43,4.23],[61.1,27.95,8.14,3.65,3.34],
    [69.8,30.58,24.49,4.54,3.23],[66.61,19.7,3.19,10.76,3.55],
    [77.45,25.45,11.43,5.87,3.74]
  ]){
    const [f]=range(g,u,v,w,d,h,Math.min(2.07,d*.28),w>7?stock:brick,v>0?pi:0)
    door(f,0,.94,2.05)
    if(w>6)for(const k of sides)sash(f,k*w*.32,1.69,1.19,1.23,2)
    if(h>5)for(const k of sides)sash(f,k*w*.23,4.4,1.37,1.37,2)
  }
  for(const [u,v,U,V] of [
    [-4,-27,19,-27],[-4,-22,19,-22],[-4,-16,19,-16],[-4,-10,19,-10],
    [19,-10,19,-31],[21,-6,21,-30],[21,-30,69,-31],[34,-5,34,-18],
    [-3,4,15,4],[-3,10,15,10],[-3,16,15,16],[-3,22,15,22],[-3,28,15,28],
    [30,11,30,27],[34.5,11,34.5,30],[39.8,17,39.8,30],[45.5,16,45.5,30],
    [50,14,50,30],[55,10,55,30],[70,5,88,5],[70,13,88,13],[70,19,88,19],
    [21,30.7,56,30.7],[-12,40,58,39],[3,54,64,52],[5,68,62,65],
    [8,82,58,78],[9,97,53,91],[49,55,55,89]
  ]){
    const [x,z]=point((u+U)/2,(v+V)/2)
    const yaw=angle-Math.atan2(V-v,U-u),width=Math.hypot(U-u,V-v)
    if(v>36)g.box(x,.39,z,width,1.95,.76,'#545f35',yaw)
    else{
      g.box(x,.32,z,width,2.26,.26,brown,yaw)
      g.box(x,1.48,z,width,.122,.32,trim,yaw)
      g.obstacle(x,z,width,.26,yaw)
    }
  }
  for(const [u,v,h] of [[-17,-6,6],[5,-19,9],[10,-12,7],[14,-24,8],[22,-15,5],[7,8,7],[9,23,8],
    [34,19,6],[53,23,7],[81,9,8],[9,44,11],[26,52,8],[37,63,13],[16,72,9],
    [45,84,10],[24,94,8],[33,91,7],[57,73,8]])tree(g,...point(u,v),h)
}
export function parade(g){
  avenue(g)
  winchester(g)
  yards(g)
  for(const [u,v] of [[5,-4],[34,.06],[66,-4],[86,.1]])lamp(point(u,v))
}
