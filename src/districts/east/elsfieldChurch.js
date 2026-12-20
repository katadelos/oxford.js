import {site} from '../../core/site.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {face,pitch,arch,pi,sides,iron,trim,oak} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {parcel,lawn} from '../../landscape/cover.js'

// St Thomas of Canterbury, after Street's 1859 restoration. NHLE 1369209,
// OS 25-inch by BM 343.5. EA DSM minus DTM SP540099, Earth plan and
// SW/E obliques give the unequal roof spans and west gable over the
// central buttress. Omit the modern community room on the north.
// Geograph 3931607, 3931602, 3931485 and 2357526 show south, west
// and east tracery, stepped buttresses and bellcote. Bell profiles,
// glass colours and individual memorials are conjectural.
const stone='#c4b697',coping='#e2d5b8',roof='#807360'
function body(f,w,d,h,r){
  masonry(f,0,h/2-1,0,w,h+2,d,stone)
  f.block(0,0,w,d)
  f.box(0,.46,0,w+.23,.185,d+.23,coping)
  pitch(f,0,h,0,w,d,r,roof,stone)
  for(const k of sides){
    f.box(0,h-.15,k*d/2,w,.17,.2,iron)
    for(const end of sides)f.beam(end*w/2,h-.035,k*(d/2+.16),end*w/2,h+r+.13,0,.235,coping)
  }
}

function cross(f,y){
  f.box(0,y+.21,0,.098,.56,.108,coping)
  f.box(0,y+.34,0,.38,.104,.108,coping)
}

function buttress(f,x){
  masonry(f,x,-.1,.44,.82,2.6,.94,stone)
  masonry(f,x,2.03,.37,.69,1.83,.8,stone)
  f.box(x,1.15,.41,.89,.161,1.09,coping,0,0,.16)
  f.box(x,3.2,.35,.73,.168,1.31,stone,0,0,.76)
  f.obstacle(x,.42,.83,.99)
}

function westEnd(f){
  for(const k of sides)lancet(f,k*1.63,1.42,.62,3.19,1,.69)
  for(const [z,h,y,w] of [[.56,2.9,.06,1.16],[.41,2.92,2.92,.96],[.29,2.76,5.91,.78]]){
    masonry(f,0,y,z,w,h,z*2,stone)
    f.box(0,y+h/2,z,w+.105,.16,z*2+.11,coping,0,0,.27)
  }
  f.obstacle(0,.56,1.16,1.1)
  // Paired open arches straddle the ridge. Leave sky between the
  // piers and hang the bells just clear of the sill.
  f.box(0,7.9,0,2.48,.8,.73,stone)
  f.box(0,8.29,0,2.62,.18,.87,coping)
  for(const x of [-1.03,0,1.03])f.box(x,9.1,0,.34,1.63,.69,stone)
  for(const k of sides){
    const x=.515*k
    for(const sign of sides){
      const u=t=>x+sign*.354*(1-t*t)
      for(let i=0;i<6;i++){
        const v=u(i/6),V=u((i+1)/6),Y=9.36+i*.095
        f.box((v+V)/2+sign*.09,Y+.047,0,.19+Math.abs(V-v),.11,.69,stone)
      }
    }
    f.cyl(x,9.12,0,.13,.239,.45,'#544630',12)
    f.cyl(x,8.9,0,.238,.291,.115,'#70613e',12)
    f.cyl(x,9.4,0,.047,.047,.44,iron,8)
    f.ball(x,8.83,0,.066,.091,.066,iron)
    f.beam(k*1.35,9.9,0,0,10.98,0,.23,coping)
  }
  f.gable(0,9.82,0,.72,1.05,2.41,stone,pi/2)
  cross(f,11.05)
}

function porch(s){
  const f=face(s,-1.41,5.65)
  masonry(f,0,.95,-.91,3.25,3.84,1.84,stone)
  f.block(0,-.91,3.25,1.84)
  pitch(face(f,0,-.91,pi/2),0,2.87,0,1.91,3.25,1.38,roof,stone)
  f.cyl(0,1.82,.055,.707,.707,.126,oak,24,0,pi/2)
  arch(f,0,1.82,.8,.8,.156,.19,coping)
  for(let i=0;i<3;i++){
    const a=i*2*pi/3
    f.cyl(.097*Math.sin(a),3.23+.097*Math.cos(a),.063,.086,.086,.16,iron,8,0,pi/2)
  }
  for(const k of sides)f.box(k*.8,.93,.15,.19,1.86,.3,coping)
  for(let i=-4;i<=4;i++){
    const h=1.82+Math.sqrt(.71**2-(i*.155)**2)
    f.box(i*.155,h/2,.091,.15,h,.11,oak)
    for(const y of [.36,1.02,1.68,2.09])f.ball(i*.155,y,.16,.026,.026,.021,iron)
  }
  for(const y of [.36,1.68])f.box(-.2,y,.162,.98,.075,.03,iron)
  f.cyl(.39,1.06,.185,.087,.087,.057,iron,14,0,pi/2)
}

export function elsfieldChurch(){
  const s=site(0,0,3050.4,-3477.65,-.211)
  body(s,18.1,7.82,4.53,4.06)
  westEnd(face(s,-9.05,0,-pi/2))
  porch(s)
  const front=face(s,0,3.91),back=face(s,0,-3.91,pi)
  for(const x of [-5.73,5.21]){
    for(const dx of [-.62,0,.62])lancet(front,x+dx,1.52,.49,2.06,1,.45)
    front.box(x,3.73,.136,2.33,.178,.392,coping)
    for(const k of sides)front.box(x+k*1.014,2.54,.135,.16,2.2,.33,coping)
    lancet(back,-x,1.27,.73,2.67,1,.61)
  }
  const east=face(s,13.04,0)
  body(east,8.05,6.26,4.21,3.64)
  const end=face(east,4.025,0,pi/2)
  cross(end,7.98)
  lancet(end,0,1.4,2.81,4.04,3,1.97)
  for(let i=0;i<4;i++){
    const a=i*pi/2,x=.225*Math.sin(a),y=4.78+.225*Math.cos(a)
    end.cyl(x,y,.283,.217,.217,.063,trim,16,0,pi/2)
    end.cyl(x,y,.325,.146,.146,.048,'#353337',16,0,pi/2)
  }
  for(const k of sides){
    buttress(face(s,0,k*3.91,k===1?0:pi),-k*8.61)
    buttress(face(s,0,k*3.91,k===1?0:pi),k*8.61)
    const side=face(east,0,k*3.13,k===1?0:pi)
    buttress(side,k*3.67)
    for(const x of [-2.38,0,2.38]){
      const low=k>0&&x<0
      lancet(side,x,low?.94:1.52,.61,low?2.9:2.32,1,.57)
    }
    arch(end,k*.73,3.46,.62,.71,.294,.087,trim)
  }
  const vestry=face(s,6.48,-5)
  body(vestry,4.13,2.4,2.89,1.37)
  lancet(face(vestry,0,-1.2,pi),0,1.07,.75,1.44,1,.46)
  parcel([[3029,-3490],[3086,-3483],[3081,-3452],[3032,-3465]],lawn)
  for(const [x,z,count] of [[-14,-5,4],[-12,-4,4],[3,-10,4],[12,-7,3],[18,-4,9],[21,-3,9],[25,-2,7],[28,1,6],[-6,6.6,2],[3.5,6.4,3],[7,7,3],[10,7.7,4],[15,6.1,3]]){
    for(let i=0;i<count;i++){
      const [a,b]=s.point(x+.31*Math.sin(3*i),z+1.69*i)
      if(Math.abs(b+3467)<1.5&&a<3046||b< -3490+(a-3029)*.13)continue
      const f=site(0,0,a,b,-.211),h=.82+.27*Math.sin(a)
      if(i===2&&x>18){
        f.box(0,.28,0,1.91,1.06,.91,stone)
        f.box(0,.84,0,2.04,.16,1.04,coping)
        f.obstacle(0,0,1.91,.91)
      }else{
        f.box(0,h/2-.18,0,.16,h+.36,.58,stone)
        f.cyl(0,h,0,.29,.29,.16,stone,16,pi/2)
        f.box(0,.089,0,.32,.19,.71,stone)
        f.obstacle(0,0,.32,.71)
      }
    }
  }
}
