import {tint,blend} from './figure.js'
import {complexions,locks} from './rig.js'

const {cos,sin,abs,PI,sqrt,exp,max,min}=Math
const tau=PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=x=>min(1,max(0,x))
const bell=(x,w)=>exp(-x*x/(w*w))
const sides=[-1,1]
const point=(x,y,z,c)=>[x*.001,y*.001,z*.001,c]

// Millimetres in the upright head before fitting. Each section runs
// continuously from the centre of the face over the jaw angle or temple
// and round the occiput. The two eye centres are about 63 mm apart after fit.
// Height, half breadth, front, depth at maximum breadth, back.
const skull=[
 [1489, 0, 65, 65, 65],[1491,18, 84, 57, 35],[1496,32, 90, 42,  4],
 [1504,42, 91, 25,-16],[1514,52, 88, 11,-34],[1522,57, 87,  3,-45],
 [1534,63, 90, -2,-54],[1548,65, 91, -4,-63],[1561,67, 89, -5,-77],
 [1575,71, 88, -6,-92],[1585,72, 88, -7,-99],[1597,72, 88, -8,-103],
 [1615,72, 92, -8,-103],[1634,73, 90, -8,-98],[1653,72, 84, -8,-89],
 [1671,67, 75, -7,-79],[1687,56, 60, -7,-68],[1700,41, 42, -6,-53],
 [1709,25, 22, -6,-34],[1713, 0, -6, -6, -6]
]
function section(y,lady){
 let j=1
 while(j<skull.length-1&&skull[j][0]<y)j++
 const a=skull[j-1],b=skull[j],u=clamp((y-a[0])/(b[0]-a[0]))
 const at=i=>mix(a[i],b[i],u)
 return [at(1)*(lady?.97-.075*bell(y-1518,35):1),at(2),at(3),at(4)]
}

// Local projection of the bridge, tip and wing. The underside returns
// sharply to the philtrum, while the root runs well up between the brows.
const nose=[
 [1546,0,9,0],[1551,6,6,2],[1554,12,7,8],[1558,21,9,13],[1562,25,10,9],
 [1566,25,10,4],[1573,21,10,1],[1585,15,10,0],[1596,9,11,0],[1606,5,12,0],[1616,0,12,0]
]
function projection(x,y){
 if(y<=1546||y>=1616)return 0
 let i=1
 while(nose[i][0]<y)i++
 const a=nose[i-1],b=nose[i],v=(y-a[0])/(b[0]-a[0])
 const at=j=>mix(a[j],b[j],v)
 return at(1)*bell(x,at(2))+at(3)*bell(abs(x)-12.7,5.4)
}

export function portrait({joint,surface,oval},type,fine){
 const lady=type===1,flesh=complexions[type],hair=locks[type]
 function plane(x,y){
   const [w,front,side]=section(y,lady)
   const p=min(1,abs(x)/w),r=abs(x)
   const flat=1+.28*bell(y-1587,38)+.16*bell(y-1538,31)
   const z=side+(front-side)*sqrt(max(0,1-p**(2*flat)))
   const socket=bell(r-31,22)*bell(y-1596,15)
   const orbit=bell(r-35,22)*bell(y-1611,8)
   const cheek=bell(r-43,23)*bell(y-1573,15)
   const jaw=bell(r-42,14)*bell(y-1535,21)
   const fold=bell(r-18-.43*(1557-y),4)*bell(y-1545,17)
   const orbitalRim=bell(y-1584-.1*(r-31),4)*bell(r-31,14)
   const temple=bell(r-61,9)*bell(y-1605,22)
   return z+((lady?.85:1)*projection(x,y)-8*socket+(lady?2.4:4.9)*orbit+
     4.2*cheek+1.1*orbitalRim-3.5*temple-(lady?.8:2)*jaw-1.9*fold+4*bell(r,21)*bell(y-1536,17)+
     1.7*bell(r-5,3)*bell(y-1546,6)+3*bell(r,22)*bell(y-1506,9))*(1-p**9)
 }
 joint(3,'skin')
 const rows=fine?[1489,1491,1496,1500,1504,1510,1514,1518,1522,1527,1533,1539,1543,1546,1551,1554,1556,1558,1562,
   1566,1569,1573,1580,1584,1587,1591,1596,1602,1607,1613,1620,1634,1653,1671,1687,1700,1709,1713]:
   [1489,1496,1511,1535,1549,1563,1575,1596,1611,1631,1651,1682,1704,1713]
 const xs=fine?[0,3,6,9,12,15,18,21,24,28,32,36,41,46,51,55,59,63,66,69,71,72]:[0,8,14,21,31,44,57,67,72]
 const temple=xs.length-1,back=fine?5:3,half=temple+back
 surface(2*half,rows.length-1,(u,v,i,j)=>{
   const y=rows[j],d=Math.sign(i-half),k=abs(i-half)
   const [w,,side,rear]=section(y,lady)
   if(!w)return point(0,y,side,tint(flesh,.81))
   if(k>temple){
     const a=(k-temple)/back*PI*.5
     return point(w*d*cos(a),y,side+(rear-side)*sin(a),tint(flesh,.81))
   }
   const x=d*xs[k]*w/72,r=abs(x)
   const cheek=bell(r-43,20)*bell(y-1571,19)
   const shade=1-.37*bell(r-31,19)*bell(y-1596,14)-.23*bell(r,18)*bell(y-1551,5)-
     .16*bell(r,20)*bell(y-1524,4)-.20*clamp((y-1610)/43)-.23*clamp((1508-y)/16)-
     .11*bell(r-18-.43*(1557-y),4)*bell(y-1545,17)
   let c=blend(flesh,'#b7594b',.31*cheek+.21*bell(r,18)*bell(y-1559,11))
   c=blend(c,'#794834',.15*bell(r-32,21)*bell(y-1585,6))
   if(!lady)c=blend(c,'#574940',.28*clamp((1564-y)/38)*(.7+.3*bell(r-38,20)))
   return point(x,y,plane(x,y),tint(c,shade*(1-.17*(r/w)**5)))
 },true)
 // The lid rolls over the globe. Its raised rim, lash line and crease
 // share a canthus at either end. Leave part of the iris under the lid.
 for(const d of sides){
   const eye=u=>{
     const r=17+27*u,x=d*r,h=sin(PI*u)**.79,y=1595+1.6*(u-.5)+.42*d
     const top=((lady?5.65:4.93)-1.45*u-.3*d)*h,base=-(2.1+u)*h
     const z=plane(x,y)+.86+4.6*h
     return [x,y,z,h,top,base]
   }
   joint(3)
   surface(fine?24:10,fine?8:4,(u,v)=>{
     const [x,y,z,h,top,base]=eye(u),dy=mix(base,top,v)
     const r=Math.hypot(x-d*30.5+.35,dy-.8)
     const iris=blend('#100d0e','#5a4437',clamp((r-1.9)/1.5)*clamp(6.1-r))
     const c=blend(iris,'#bba99a',clamp(r-5.55)*(.55+.45*h))
     const glint=fine?.49*bell(x-d*30.5+1.65,.84)*bell(dy-2.1,.86):0
     const p=point(x,y+dy,z+1.3*h*sin(v*PI),blend(tint(c,.88-.54*v*v),'#fff6e9',glint))
     return [...p,-1.36*h-dy]
   },false,d<0)
   joint(3,'skin')
   for(const upper of [false,true]){
     const lid=upper?[[0,0,.17],[.61,1.25,.25],[1.36,1.6,.57],[3.8,1.8,.83],[5.4,.3,.57],[7,.32,.72],[11,-1,1]]:
       [[0,0,.53],[.86,.68,.84],[2,.88,.97],[4,.22,.77],[9,-.25,.94]]
     const rows=fine?lid:[lid[0],lid[2],lid.at(-1)]
     surface(fine?24:10,rows.length-1,(u,v,i,j)=>{
       const [x,y,z,h,top,base]=eye(u),[dist,dz,light]=rows[j]
       const X=x+d*(u-.5)*8*v,Y=y+(upper?top+dist*h:base-dist*h)
       const p=point(X,Y,mix(z,plane(X,Y),v)+dz*h-.9*v,tint(flesh,light))
       return [...p,(-1.36*h-(upper?top:base))*(1-v*v)]
     },false,upper?d<0:d>0)
   }
   joint(3,'hair')
   surface(fine?9:5,2,(u,v)=>{
     const x=d*(11+44*u),y=1607+(lady?5:0)+4*sin(3.73*u)+d*1.25+
       (v-.5)*(lady?3.9:5.2)*sin(PI*u)**.5*(1.44-1.04*u)
     return point(x,y,plane(x,y)+.2+sin(v*PI)*.81,tint(hair,.8+.54*v+.13*sin(23*u)))
   },false,d<0)
   joint(3,'skin')
   if(fine)surface(8,4,(u,v)=>{
     const x=d*(4+10*u),y=1554+1.13*sin(PI*u)+1.5*(u-.5)+(v-.5)*3.2*sin(PI*u)
     return point(x,y,plane(x,y)+1.25,tint(flesh,.09+.77*abs(v-.5)))
   },false,d<0)
   // Tilt the pinna towards the face. The helix wraps behind a shallow
   // bowl and turns in to the head below, just above the lobe.
   const ridges=fine?[[0,2,.4],[.32,4,.49],[.53,9,.85],[.7,8,.58],[.85,12,1],[1,9,.81],[.93,-10,.68]]:
     [[0,2,.52],[.65,10,.8],[1,8,.86],[.9,-10,.66]]
   surface(fine?14:7,ridges.length-1,(u,v,i,j)=>{
     const a=u*tau,[r,w,shade]=ridges[j],y=1576+29*r*cos(a)
     const z=-4+15*r*sin(a)*(1+.26*cos(a))-.18*(y-1576)
     const tragus=bell(y-1570,8)*bell(z-6,5)
     const fork=bell(y-1585,5)*bell(z+6,8)
     const x=section(y,lady)[0]+w-.24*z-2+5*tragus-2*bell(y-1599,7)+3*fork
     return point(d*x,y,z,tint(flesh,shade+.16*tragus+.17*fork))
   },true,d>0)
   if(lady){
     joint(3)
     oval('#d9c7a0',d*.067,1.546,.003,.004,.005,.004,12,8)
   }
 }
 // A broken upper contour and fuller lower lip close on a recessed
 // seam. Keep the corners at rest, with a slight bias on one side.
 joint(3,'skin')
 const lip=blend(flesh,'#923d36',lady?.59:.43)
 const lips=fine?[[-8,-1,.95],[-5,1,.94],[-3,2.7,1.06],[-.7,1.6,.64],[0,1,.24],
     [1,2,.55],[3,2.9,.8],[5,.8,.83],[7,-1,.99]]:
   [[-8,-1,.9],[-3,2.7,.93],[0,1,.31],[3,2.9,.72],[7,-1,.98]]
 surface(fine?16:8,lips.length-1,(u,v,i,j)=>{
   const x=(u-.5)*(lady?44:48),h=sin(PI*u)**.64,[dy,dz,shade]=lips[j]
   const bow=1.24*bell(abs(x)-6,3.7)-.43*bell(x,3)
   const y=1536+.8*(2*u-1)-.64*bell(x,4)+.85*h+dy*h+(dy>0?bow:0)
   return point(x,y,plane(x,y)+.35+dz*h,tint(v===0||v===1?flesh:lip,shade))
 })
 coiffure({joint,surface},lady,fine,hair,plane)
}

// Taunt, POX0095846, Balliol, 7 Aug 1909 and POX0311808, New College,
// c. 1900–10. Swept-up sides, short parted hair, full whiskers and clipped
// moustaches. The fastening under the hat and individual cuts are inferred.
function coiffure({joint,surface},lady,fine,hair,plane){
 joint(3,'hair')
 const steps=fine?12:5
 surface(fine?128:28,steps+1,(u,_,i,j)=>{
   if(j>steps)return point(0,1716,-6,hair)
   const a=(u-.5)*tau,side=abs(a),front=clamp((cos(a)+.12)*1.16)
   const fringe=cos(43*a+.61*sin(22*a))
   const hairline=1640-(lady?1:9)*bell(side-.72,.23)+4*sin(3*a+.3)+1.8*cos(13*a)+1.22*sin(23*a)+1.2*fringe
   const edge=mix(1524+84*bell(side-1.56,.63),hairline,front)-(lady?10:22)*bell(side-1.25,.135)
   const v=clamp((j-1)/steps)**1.29
   const y=mix(edge,1713,v)
   const [w,f,t,b]=section(y,lady)
   const part=bell(a+.47+v*.32,.11),wave=cos(18*a+7*v+3*sin(3*a+v))
   const roll=(lady?17:4)*bell(y-(lady?1626:1641),lady?34:52)
   // Allow for the wider chords across the nape at street distance.
   const fit=fine?2:2+3*clamp(-2*cos(a))
   const strand=cos(49*a+11*v+2*wave)
   const thickness=j?fit+sin(PI*v)**.56*(roll+3+2*wave-4*part+.71*strand):-5
   const x=(w+thickness)*sin(a)
   const z=t+cos(a)*((cos(a)>=0?f-t:t-b)+thickness+2*front)
   return point(x,y+(j?0:4),z,tint(hair,.93+.26*wave-.38*part-.19*(1-v)**6+.18*strand))
 },true)
 if(lady){
   // The roll at the back is drawn up towards the hat rather than
   // projecting as a separate sphere at the nape.
   surface(fine?22:12,fine?8:5,(u,v)=>{
     const t=(u-.5)*tau,a=(v-.5)*PI
     const strand=sin(9*t+2*a)
     const r=cos(a)*(1+.035*strand)
     return point((60+10*sin(a))*r*sin(t),1589+52*sin(a),-96+34*r*cos(t)-13*sin(a),
       tint(hair,.82+.16*strand+.16*sin(a)))
   },true)
   return
 }
 joint(3,'whiskers')
 for(const d of sides){
   surface(fine?12:7,fine?5:3,(u,v)=>{
     const x=d*(.3+32*u),y=1546-13*u*u+(v-.5)*(10+4*u)*sin(PI*u)**.47
     const strand=cos(31*u+3*v)
     const z=plane(x,y)-.9+(4+4*sin(v*PI)+strand)*sin(PI*u)**.45
     return point(x,y,z,tint(hair,.77+.16*strand+.22*v))
   },false,d<0)
 }
 joint(3,'beard')
 // Turn the underside back to the neck. The outside edge tapers up
 // to the sideburn, immediately in front of the ear.
 const beard=fine?[[1499,44,9],[1480,45,47],[1474,48,73],[1479,53,95],
   [1496,58,106],[1511,61,105],[1521,64,101],[1527,64,91],[1530,60,84]]:
   [[1499,44,9],[1474,48,73],[1496,58,106],[1521,64,101],[1530,60,84]]
 surface(fine?22:12,beard.length-1,(u,v,i,j)=>{
   const t=(u-.5)*PI,r=sin(t),[base,w,front]=beard[j],strand=cos(31*t+3*v)
   const y=mix(base,1509+96*v,abs(r)**3.5),side=section(y,false)[0]
   const length=sin(PI*v)**.7*(10+1.6*strand)-2
   const x=r*(max(side,w)+length-6*r**24*(1-v*v))
   const z=mix(30*v-5,front+strand,cos(t)**.95)
   return point(x,y,z,tint(hair,.73+.16*strand+.18*v))
 })
}
