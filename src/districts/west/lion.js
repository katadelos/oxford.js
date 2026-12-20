import * as T from 'three'
import {site} from '../../core/site.js'
import {run,face,passage,pitch,wall,opening,sash,stack,door,slate,brick,cream,iron,stone,pi,sides} from '../../architecture/range.js'
import {frontage} from '../george/georgeSE.js'
import {range,works,worksLight,loading,terrace} from './thomasFabric.js'
import {masonry} from '../../architecture/materials.js'

// Lucy & Co, 1877. Taunt HT181, Woolley, Oxoniensia 2010 fig 8,
// and Oxford History, Morrell's ghost sign, for the surviving ironwork.
function gates(){
  const s=site(0,0,-154,364.45,-.134),gold='#e1b44b'
  const {box,block,cyl,ball,beam}=s
  for(const k of [-1,1]){
    const x=k*3.14
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*.24,t=b*.24
      box(u,1.99,t,.066,3.98,.066,iron)
      beam(u,3.98,t,x+.08*a,4.61,.08*b,.074,iron)
    }
    for(const y of [.17,.66,1.64,2.81,3.96,4.63])box(x,y,0,.61,.085,.61,iron)
    for(let j=0;j<7;j++){
      const v=.49+j*.47
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,b=a+Math.PI/5
        beam(x+.15*Math.cos(a),v+.21*Math.sin(a),-.24,x+.15*Math.cos(b),v+.21*Math.sin(b),-.24,.026,iron)
      }
    }
    ball(x,4.92,0,.169,.264,.16,gold)
    ball(x-.08*k,5.08,0,.13,.213,.15,gold)
    for(const a of sides){
      ball(x-.06*k,5.43,a*.115,.069,.104,.074,gold)
      ball(x+.07*k,4.81,a*.105,.154,.174,.099,gold)
      beam(x-.05*k,5.09,a*.064,x-.25*k,5.19,a*.118,.064,gold)
      ball(x-.26*k,5.19,a*.118,.05,.065,.052,gold)
    }
    beam(x+.14*k,4.82,0,x+.32*k,5.01,0,.052,gold)
    ball(x+.32*k,5.036,0,.055,.097,.058,gold)
    ball(x,5.29,0,.18,.2,.18,gold)
    ball(x-k*.135,5.26,-.085,.14,.09,.105,gold)
    for(const b of [-1,1])beam(x,5.1,b*.068,x-k*.36,4.97,b*.1,.081,gold)
    for(let j=0;j<=17;j++){
      const z=.15*j
      box(x,1.38,z,.04,2.7,.04,iron)
      cyl(x,2.8,z,.008,.059,.19,iron,5)
    }
    for(const y of [.19,1.13,2.52])box(x,y,1.27,.066,.073,2.6,iron)
    block(x,1.27,.5,3)
  }
  const arch=u=>5.14-.152*u*u
  for(let i=-18;i<18;i++){
    const u=i*.16
    for(const y of [0,.32])beam(u,arch(u)+y,0,u+.16,arch(u+.16)+y,0,.054,iron)
    if(!(i%2))cyl(u,arch(u)+.48,0,.007,.064,.29,iron,5)
  }
  // Gilt letters follow the rolled arch. Make one curved fascia so the
  // lettering and the iron webs stay aligned even close up in the passage.
  const canvas=document.createElement('canvas')
  canvas.width=1536
  canvas.height=96
  const g=canvas.getContext('2d')
  g.fillStyle=iron
  g.fillRect(0,0,canvas.width,96)
  g.fillStyle=gold
  g.textAlign='center'
  g.font='bold 86px Georgia'
  const title='THE LION BREWERY'
  for(let i=0;i<title.length;i++)g.fillText(title[i],1536*(i+1.5)/(title.length+2),78)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const geo=new T.PlaneGeometry(5.76,.32,36)
  const v=geo.attributes.position
  for(let i=0;i<v.count;i++)v.setY(i,arch(v.getX(i))+.16+v.getY(i))
  const fascia=new T.Mesh(geo,new T.MeshBasicMaterial({map}))
  fascia.userData.sign=true
  fascia.rotation.y=pi
  fascia.position.z=-.016
  s.add(fascia)
}

// Drinkwater's 1901 drawing and surviving shaft (Woolley pl 7). The
// footprint is measured from the retained stack, height scaled from the plate.
function chimney(){
  const s=site(0,0,-197,414.5),buff='#c59962',red='#934534'
  masonry(s,0,3.52,0,4.58,8.16,4.58,buff,0,'brick')
  s.block(0,0,4.58,4.58)
  for(const y of [3.94,7.38,7.7])s.box(0,y,0,4.81,.24,4.81,red)
  for(let k=0;k<4;k++){
    const f=face(s,0,0,k*pi/2)
    f.box(2.17,3.68,2.21,.25,7.53,.23,red)
    for(const side of sides){
      f.box(0,5.7+side*1.23,2.306,1.63,.157,.12,red)
      f.box(side*1.2,5.7,2.306,.16,1.7,.12,red)
      for(const j of sides)f.beam(side*.79,5.7+j*1.23,2.31,side*1.2,5.7+j*.84,2.31,.16,red)
    }
  }
  const radius=y=>1.99-(y-7.8)*.042
  s.cyl(0,19.4,0,radius(31),radius(7.8),23.2,buff,8)
  for(let i=0;i<8;i++){
    const f=face(s,0,0,i*pi/4)
    f.beam(0,7.8,radius(7.8),0,31,radius(31),.16,red)
    for(let y=8;y<31;y+=.44)f.box(0,y,radius(y)-.036,.296,.111,.105,red)
  }
  for(const y of [10,14,18,22,25,27,28.5,30,30.47,30.87])
    s.cyl(0,y,0,radius(y)+.119,radius(y)+.119,y<30?.094:.26,iron,8)
  s.cyl(0,31.06,0,1.28,1.17,.34,'#56483c',8)
  s.cyl(0,31.24,0,.93,.93,.05,'#251f1e',8)
}

// Front office, store and the two sides of the dray yard, c.1912.
// Oxford Heritage Walks IV pp 22–23, Woolley fig 8. The vents below the
// tun-room ridge predate the glazed penthouse in the modern survey.
function drayYard(){
  const red='#a14e37',dark='#603b34'
  const office=run(-157.14,364.9,-168.8,366.16)
  range(office,10.7,6.92,2.67,red,'#805143',2)
  for(const k of sides){
    const x=k*office.w/4
    opening(office,x,5.22,3.27,1.96,4)
    office.gable(x,6.94,.09,.22,2.6,5.66,cream,pi/2)
    for(let i=-3;i<=3;i++){
      const h=2.37-Math.abs(i)*.54
      office.box(x+i*.58,6.94+h/2,.22,.125,h,.095,iron)
    }
    office.box(x,6.95,.247,5.72,.17,.147,iron)
    for(const j of sides)office.beam(x,9.67,.3,x+j*3,6.87,.3,.19,cream)
    if(k>0)opening(office,x,1.94,3.58,1.94,5)
    else{
      door(office,x-1.55,1.11,2.71)
      opening(office,x+.86,1.92,2.28,1.81)
    }
  }
  stack(office,0,8.98,-6.83,4,red)
  const side=face(office,-office.w/2,-5.35,-pi/2)
  for(const x of [-3.27,0,3.27]){
    opening(side,x,5.01,1.84,2.09,3)
    if(x<3)opening(side,x,1.93,1.84,1.88,3)
    else door(side,x)
    side.box(x,3.52,.08,3.32,.2,.27,dark)
  }
  for(const k of sides){
    const g=face(office,k*2.92,-10.7,pi)
    opening(g,0,5.22,3.16,1.86,4)
    opening(g,0,1.93,3.14,1.84,4)
  }
  works(-168.85,366.24,-183,365.71,11.5,8.98,4,'#8e4935')
  const tun=run(-142.36,361.94,-150.94,363.96)
  range(tun,37.2,10.58,2.93,'#a95439',slate,1)
  for(const k of sides){
    worksLight(tun,k*2.13,2.24,1.64,2.38,iron)
    tun.box(k*4.06,5.24,.108,.4,10.48,.31,red)
    const f=face(tun,k*tun.w/2,-18.6,k*pi/2)
    for(let i=-4;i<=4;i++){
      const x=i*4.03
      f.box(x-1.98,5.23,.04,.37,10.46,.37,red)
      f.box(x,7.45,.077,4.02,.21,.28,dark)
      for(const y of [2,5.55,8.89]){
        if(y===2&&i===-2)loading(f,x,0,2.74,3.1)
        else worksLight(f,x,y,y>8?2.96:2.34,y>8?1.66:2.18,iron)
      }
    }
  }
  worksLight(tun,0,7.09,2.07,1.86,iron)
  for(let i=-2;i<=2;i++){
    const h=2.94-Math.abs(i)*.83
    tun.box(i*1.48,9.72+h/2,.09,1.39,h,.21,iron)
    for(let j=0;j<h/.186;j++)tun.box(i*1.48,9.66+j*.186,.223,1.36,.067,.118,'#695248')
  }
  // The corner projection breaks the long side of the brewhouse in HT181.
  const bay=run(-145.69,379.6,-148.79,380.27)
  range(bay,7.14,7.86,1.3,brick)
  for(const y of [1.96,5.68]){
    worksLight(bay,0,y,1.72,2.22)
    for(const j of sides)worksLight(face(bay,bay.w/2,-3.59,pi/2),1.68*j,y,1.81,2.22)
  }
  works(-158.3,400.3,-159.15,376.6,15.6,11.15,6,'#91452f',true)
  works(-175.26,399.5,-175.1,378.1,8.24,7.48,5,brick)
  works(-187.3,409.3,-187.9,365,7.5,6.66,10,'#ac6345')
  works(-195.8,363.82,-204.87,361.1,13.8,6.8,3)
  // Enclosed timber gallery seen beyond the barrels. Clearance for drays.
  const link=run(-141.6,392,-158.8,392)
  link.box(0,6.43,-1.42,17.25,3.11,2.91,'#815643')
  pitch(link,0,7.97,-1.42,17.54,3.12,.9)
  for(let j=-3;j<=3;j++)sash(link,j*2.31,6.73,1.74,1.41,3)
  for(const k of sides)link.box(0,4.91,-1.42+k*1.36,17.52,.42,.26,iron)
  for(const [a,b,n] of [[-156.6,380,5],[-145.5,388,3],[-166,405,6],[-136,402,4]]){
    const f=site(0,0,a,b,-.12)
    for(let j=0;j<n;j++)for(let i=0;i<2;i++){
      const z=j*1.11
      for(const k of sides)f.cyl(i,.58+.29*k,z,k>0?.395:.474,k>0?.474:.395,.58,'#976637',12)
      for(const y of [.12,.49,.71,1.04]){
        const r=y<.2||y>1?.428:.481
        f.cyl(i,y,z,r,r,.074,iron,12)
      }
      f.cyl(i,1.16,z,.348,.348,.03,'#b18652',12)
    }
    f.block(.5,(n-1)*.555,2,n*1.11,false)
  }
}

function backStream(s){
  // OS 25-inch, with breaks under the road and the footbridge. The
  // small undershot wheel follows Woolley pl 8, its diameter inferred.
  for(const course of [
    [[-181,244],[-177,270],[-183,285],[-180,298],[-175,305],[-164,311],[-153,324],[-142,353.25]],
    [[-139,361],[-130,393],[-121,427],[-118,439]],
    [[-117,443],[-111,458],[-103,470],[-91,479],[-77,485]]]){
    for(let i=1;i<course.length;i++){
      const [x,z]=course[i-1],[X,Z]=course[i],w=Math.hypot(X-x,Z-z)
      const a=Math.atan2(Z-z,X-x)
      s.box((x+X)/2,.057,(z+Z)/2,w+.24,.104,4.86,'#48645e',-a)
      s.obstacle((x+X)/2,(z+Z)/2,w,4.84,-a)
      s.footprint((x+X)/2,(z+Z)/2,w,4.84,-a)
      if(i>1)s.cyl(x,.055,z,2.43,2.43,.101,'#48645e',16)
      for(const k of sides){
        const u=(x+X)/2-k*2.42*Math.sin(a),v=(z+Z)/2+k*2.42*Math.cos(a)
        s.box(u,.21,v,w+.98,.56,.38,'#8e785d',-a)
        s.box(u,.52,v,w+1,.107,.5,stone,-a)
      }
    }
  }
  wall(-146.3,354.5,-138,352.1,1.06)
  wall(-142.91,362.1,-134.48,359.85,2.91,brick)
  wall(-123.3,440.3,-113,437.67,1.04)
  wall(-122,444.6,-112.1,441.8,1.04)
  const f=site(0,0,-126.57,408.8,-.26)
  f.cyl(0,1.91,0,.17,.17,6.25,iron,12,pi/2)
  for(let i=0;i<24;i++){
    const a=i*pi/12,y=1.91+1.94*Math.cos(a),z=1.94*Math.sin(a)
    f.box(0,y,z,1.82,.42,.084,'#71523d',0,0,a)
    for(const k of sides){
      const x=k*.82
      f.beam(x,y,z,x,1.91+1.94*Math.cos(a+pi/12),1.94*Math.sin(a+pi/12),.135,iron)
      if(i%3===0)f.beam(x,y,z,x,1.91,0,.137,'#83352d')
    }
  }
}

export function lion(s){
  backStream(s)
  gates()
  drayYard()
  chimney()
  // Maltings and engine yard. Rear roof breaks and service doors inferred.
  works(-199.21,415,-218,415,12.6,7.27,4)
  works(-194.75,410.9,-194.75,427.55,18.8,8.56,4,'#964d3b',true)
  works(-137.1,410.86,-176,410.86,16.75,9.47,9,'#9d5637',true)
  works(-141,402,-134.59,427.5,8.25,7.36,6,brick)
  works(-188,432.31,-217,432.31,14.76,6.56,6,'#93513a')
  works(-127.3,440.1,-174.33,447.6,16.6,5.41,10,'#905a42',true)
  wall(-210,413.6,-196.02,406.76,2,brick)
  // Dray loading shelter on the service range.
  const canopy=run(-158.43,400.68,-182.73,400.16)
  canopy.box(0,4.69,-2.04,24.6,.169,4.58,slate,0,0,-.27)
  canopy.box(0,4.03,-4.14,24.6,.27,.18,iron)
  for(let i=-2;i<=2;i++){
    const x=i*5.96
    canopy.cyl(x,1.99,-4.14,.09,.137,4.18,iron)
    canopy.block(x,-4.14,.22,.22,false)
    for(const k of sides)canopy.beam(x,3.01,-4.14,x+.99*k,4.03,-4.14,.11,iron)
  }
  // The tap, horse hospital and stables on the far side of the road.
  const tap=run(-125.61,357.09,-134.2,359.65)
  range(tap,10.7,6.94,3.58,brick,'#804a37',1)
  frontage(tap,[-4.32,0],[4.32,0]).shop('MARLBOROUGH ARMS','grocer','#473026',-2.49)
  for(const x of [-2.4,0,2.4])sash(tap,x,5.09,1.56,1.96,3)
  opening(tap,0,7.93,1.49,1.39,2)
  stack(tap,3.7,8.41,-5,3,brick)
  works(-120.9,369.1,-130.8,372.37,7.71,4.03,3)
  const stable=run(-174.5,357.6,-158.6,357)
  passage(stable,7,4.77,1.82,2.79,1.18,'#baa98b')
  pitch(stable,0,4.77,-3.5,16,7,2.27,slate,stone)
  for(const k of sides){
    loading(stable,k*5.4,0,2.71,2.69)
    opening(stable,k*5.4,3.65,1.16,.76,2)
  }
  works(-163,349.8,-169.4,328.9,6.42,4.44,5,'#ab977b')
  terrace(-207.97,351.74,-187.9,356.16,4,7.69,5.7,'#b98e69',{yard:8})
  terrace(-187.9,356.16,-174.73,357.57,3,11.64,6.39,brick)
  wall(-158.6,357,-146.5,354.6,1.72,brick)
  works(-185.6,339,-181.6,317.44,4.63,4.2,4)
  wall(-201.7,343,-193.72,305,1.65)
  wall(-193.72,305,-166.46,313.66,1.65)
}
