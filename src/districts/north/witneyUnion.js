import {site} from '../../core/site.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {face,run,pi,sides,passage,arch,door,shell,pitch,trim,slate,lead,iron,pane,oak,wall} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {hip} from '../../architecture/hipped.js'

// Witney Union, c.1910. OS Oxfordshire XXXI.8, parcel 234, checked
// against the 1875 plan and north-west aerial at workhouses.org.uk/Witney.
// Wilkinson's elevations and gate plan, V&A E.1448.1 and .4-1977,
// reproduced in Cooper & Morrison, Georgian Group Journal XIV (2004),
// pp.106–7. Set out on the axis of the entrance and octagonal house.
const stone='#bbaa89',dress='#d1bf9b',lime='#e0d8c3',roof='#656261'
const axis=1.011
function window(f,x,y,w=1,h=1.65){
  framedSash(f.box,x,y,0,w,h,pane,lime,dress,3,4,1,.045)
}

// Follow the curve of the dressed stone with individual dark strokes.
function inscription(gate){
  const letters={
    W:[[-3,4,-2,-4,0,1,2,-4,3,4]], I:[[0,4,0,-4]],
    T:[[-3,4,3,4],[0,4,0,-4]], N:[[-3,-4,-3,4,3,-4,3,4]],
    E:[[3,4,-3,4,-3,-4,3,-4],[-3,0,2,0]], Y:[[-3,4,0,0,3,4],[0,0,0,-4]],
    U:[[-3,4,-3,-2,-1,-4,1,-4,3,-2,3,4]],
    O:[[-3,2,-1,4,1,4,3,2,3,-2,1,-4,-1,-4,-3,-2,-3,2]]
  }
  for(const [i,l] of [...'WITNEY UNION'].entries()){
    if(l===' ')continue
    const a=(i-5.5)*.143,c=Math.cos(a),s=Math.sin(a)
    const at=(x,y)=>[s*(1.73+y*.023)+c*x*.023,2.7+c*(1.73+y*.023)-s*x*.023,.338]
    for(const line of letters[l])for(let j=2;j<line.length;j+=2){
      gate.beam(...at(line[j-2],line[j-1]),...at(line[j],line[j+1]),.023,'#574b38')
    }
  }
}

// Oxfordshire Photographic Archive, entrance c.1900, looking through
// the lettered arch to the board room. Leave both iron leaves folded
// back. The stable doors and rail spacing are inferred.
function gatehouse(){
  const f=site(0,0,-16418.6,-3448.4,axis)
  const gate=face(f,0,2.49)
  gate.w=5.93
  passage(gate,5.96,5.93,1.52,2.7,1.52,stone)
  hip(face(f,0,-.49),6.24,6.24,5.98,1.69,slate)
  f.box(0,5.88,-.49,6.19,.24,6.21,dress)
  arch(gate,0,2.7,1.74,1.74,.151,.36,dress)
  for(const k of sides){
    const side=face(f,8.92*k,2.46)
    side.w=11.94
    const back=shell(side,4.88,3.18,1.16,stone,slate)
    door(back,k*1.85,1.86,2.53,oak)
    for(const x of [-4.64,4.64])window(back,x,1.97,.82,.89)
    const lodge=face(f,k*4.66,4.05)
    lodge.w=3.41
    lodge.box(0,1.18,-.8,3.41,4.09,1.6,stone)
    lodge.block(0,-.8,3.41,1.6)
    pitch(face(lodge,0,-1.82,pi/2),0,3.22,0,3.64,3.48,1.19,slate,stone)
    for(const x of [-.67,.67]){
      window(lodge,x,1.73,.73,1.67)
      arch(lodge,x,2.56,.423,.29,.083,.14,dress)
      lodge.box(x,2.85,.102,.23,.266,.21,trim)
    }
    for(let j=0;j<7;j++){
      gate.box(k*2.03,j*.386+.2,.037,.83,.213,.143,dress)
      lodge.box(k*1.55,j*.386+.24,.042,.36,.22,.128,dress)
    }
    f.box(k*6.86,4.08,-.12,.67,2.59,.76,stone)
    f.box(k*6.86,5.36,-.12,.85,.18,.94,dress)
    const leaf=face(gate,k*1.38,-.87,pi/2)
    for(let i=-5;i<=5;i++){
      leaf.box(i*.143,1.31,0,.035,2.47,.042,iron)
      leaf.cyl(i*.143,2.6,0,.004,.049,.14,iron,5)
    }
    for(const y of [.18,.92,2.41])leaf.box(0,y,0,1.55,.064,.07,iron)
    leaf.obstacle(0,0,1.57,.14)
    let last=[k*6.34,3.88]
    for(let i=1;i<=6;i++){
      const a=i*pi/12,p=[k*(6.34+3.29*Math.sin(a)),7.16-3.28*Math.cos(a)]
      wall(...f.point(...last),...f.point(...p),2.18,stone)
      last=p
    }
    f.box(k*9.63,.86,7.16,.59,3.47,.59,stone)
    f.box(k*9.63,2.59,7.16,.72,.21,.72,dress)
    wall(...f.point(...last),...f.point(k*15.11,7.16),2.14,stone)
  }
  inscription(gate)
  // Follow the road curve in short lengths on the rising ground.
  for(const line of [
    [f.point(-15.11,7.16),[-16445,-3481],[-16456,-3505],[-16465,-3529],[-16473,-3551]],
    [f.point(15.11,7.16),[-16406,-3415],[-16394,-3400],[-16381,-3386]]
  ])for(let i=1;i<line.length;i++)wall(...line[i-1],...line[i],1.78,stone)
}

// St Andrew's cross. Hipped outer ends, three floors and the lantern
// above the master's quarters follow the elevation. Lost heights scaled
// against the five-bay front. The inner yard doors are conjectural.
function wards(){
  const f=site(0,0,-16368.75,-3480,axis)
  f.cyl(0,5.13,0,6.96,6.96,13.16,stone,8,0,0,pi/8)
  f.cyl(0,11.58,0,7.21,7.21,.34,dress,8,0,0,pi/8)
  f.cyl(0,13.61,0,.91,7.39,3.93,roof,8,0,0,pi/8)
  f.cyl(0,15.63,0,1.28,1.25,.22,lead,8)
  f.cyl(0,18.11,0,1.18,1.31,.25,dress,8)
  f.ball(0,18.24,0,1.1,.87,1.1,lead)
  f.cyl(0,19.55,0,.044,.061,1.71,iron,7)
  f.box(.47,19.94,0,.91,.32,.042,iron)
  f.block(0,0,12.86,5.34)
  f.block(0,0,5.34,12.86)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    f.cyl(Math.sin(a)*.87,16.89,Math.cos(a)*.87,.094,.13,2.47,dress,7)
    if(j%2)continue
    const bay=face(f,0,0,a)
    for(const x of [-1.09,1.09])window(face(bay,x,6.44),0,10.32,.96,1.46)
  }
  for(const k of sides)for(const j of sides){
    const wing=face(f,0,0,Math.atan2(-j*20,k*28.9)),length=29.12
    const body=face(wing,20.74,0)
    body.box(0,3.72,0,length,10.89,6.21,stone)
    body.block(0,0,length,6.21)
    body.box(0,9.07,0,length+.14,.27,6.46,dress)
    hip(body,length,6.38,9.2,2.16,roof)
    for(const side of sides){
      const front=face(body,0,3.106*side,side===1?0:pi)
      for(let i=-4;i<=4;i++)for(let floor=0;floor<3;floor++){
        const x=i*3.19
        if(!floor&&i===-3*side)door(front,x,1.11,2.37,oak)
        else window(front,x,1.61+floor*2.99,.94,1.56)
      }
    }
    const end=face(body,length/2,0,pi/2)
    for(const y of [1.61,4.6,7.59])for(const x of [-1.42,1.42])window(end,x,y)
    body.box(-9.13,11.57,0,.84,3.27,.72,stone)
    body.box(-9.13,13.24,0,1.09,.24,.97,dress)
  }
  // Board room and connecting range, followed by the dining hall.
  const front=face(f,0,30.38)
  front.box(0,3.29,-3.71,14.31,9.14,7.42,stone)
  front.block(0,-3.71,14.31,7.42)
  hip(face(front,0,-3.71),14.67,7.64,7.91,2.37,roof)
  front.box(0,4.04,-3.71,14.54,.24,7.74,dress)
  for(let i=-2;i<=2;i++){
    window(front,i*2.67,5.96,1.13,2.05)
    if(i)window(front,i*2.67,2.08,1.14,1.86)
  }
  door(front,0,1.44,2.65,oak)
  front.box(0,2.99,.29,2.56,.22,.78,dress)
  for(const k of sides){
    front.beam(k*.89,2.53,.04,k*.89,2.91,.59,.135,dress)
    const side=face(front,k*7.16,-3.71,k*pi/2)
    for(const x of [-1.5,1.5])for(const y of [2.08,5.96])window(side,x,y,1.17,1.86)
    const yard=face(f,k*16.09,26.57)
    yard.w=17.86
    shell(yard,3.37,2.98,1.03,stone,roof)
  }
  for(const [u,v,w,h] of [[6.36,22.98,6.32,4.29],[-27.23,-6.39,4.96,3.87]]){
    const hall=face(f,0,(u+v)/2,pi/2)
    hall.box(0,h/2-.74,0,v-u,h+1.48,w,stone)
    hall.block(0,0,v-u,w)
    pitch(hall,0,h,0,v-u,w,1.71,slate,stone)
    for(const k of sides)for(let i=-2;i<=2;i++)window(face(hall,0,k*w/2,k>0?0:pi),i*3.01,2.27,1.06,1.98)
  }
  for(const [x,z,w,d,h,r,a] of [[-33,1.6,32.9,4.41,3.31,1.62,pi/2],
    [34.4,.87,29.2,4.39,3.39,1.76,pi/2],[-13.62,-26.92,21.6,4.74,3.4,1.64,0],
    [13.55,-26.92,21.9,4.43,3.71,1.74,0],[-13.55,-34.16,12.53,9.7,5.15,2.37,0]]){
    const back=face(f,x,z,a)
    const side=face(back,0,d/2)
    side.w=w
    shell(side,d,h,r,stone,roof)
    for(let i=1;i<Math.floor(w/3);i++){
      const u=i*w/Math.floor(w/3)-w/2
      if(i%4===1)door(side,u,1.26,2.17,oak)
      else window(side,u,1.92,.87,1.18)
    }
  }
  // Outer yard walls stop at the ranges, leaving the perimeter walk.
  for(const [a,b,A,B] of [[-16405,-3484,-16408,-3488],[-16408,-3488,-16405,-3494],
    [-16374,-3516,-16363,-3515],[-16363,-3515,-16360,-3513],
    [-16337,-3472,-16340,-3462],[-16362,-3445,-16377,-3445]]){
    wall(a,b,A,B,2.32,stone)
  }
  parcel([[-16409,-3491],[-16373,-3518],[-16350,-3515],[-16331,-3480],[-16338,-3457],
    [-16365,-3442],[-16382,-3447]],gravel)
}

// William Wilkinson, 1860–61. Saint, Oxoniensia XXXV p.70 and the
// 2000 chapel photograph at workhouses.org.uk/Witney. Retain the short
// east projection seen on the OS and in the photo. No extended chancel.
// Janet Gimber, Witney workhouse chapel (2023), single and paired
// lancets and gabled return. Omit the modern glazing and canopy.
// EA 1 m DSM minus DTM gives a ridge about 9 m above ground.
function chapel(){
  const f=run(-16426.5,-3468.08,-16410.65,-3476.32)
  shell(f,7.34,4.72,4.11,stone,slate)
  for(const k of sides){
    const side=face(f,0,3.67*k-3.67,k>0?0:pi)
    for(const x of [-5.95,-2,2,5.95]){
      if(k<0&&x===5.95)continue
      if(x<0)lancet(side,x,1.56,.71,2.16,1,.56)
      else for(const j of sides)lancet(side,x+.49*j,1.56,.71,2.16,1,.56)
      side.box(x-1.95,1.02,.22,.54,3.2,.73,stone)
      side.box(x-1.95,2.69,.21,.61,.17,.88,dress,0,0,-.55)
    }
    if(k<0){
      const wing=face(side,6.06,1.21)
      wing.box(0,1.88,-.61,3.52,5.33,1.22,stone)
      wing.block(0,-.61,3.52,1.22)
      pitch(face(wing,0,-1.43,pi/2),0,4.49,0,3.07,3.67,2.16,slate,stone)
      lancet(wing,0,1.35,.68,2.14,1,.54)
      for(const j of sides){
        wing.beam(j*1.84,4.52,.16,0,6.73,.16,.2,dress)
        arch(wing,.49*j,4.19,.43,.48,.065,.12,dress)
        wing.box(1.52*j,1.11,.26,.42,3.03,.62,stone)
      }
      wing.cyl(0,5.39,.17,.13,.13,.15,iron,8,0,pi/2)
    }
    const end=face(f,k*f.w/2,-3.67,k*pi/2)
    for(const j of sides)end.beam(j*3.93,4.68,.07,0,9.12,.07,.22,dress)
    if(k<0){
      door(end,0,1.57,2.49,oak)
      for(const j of sides)lancet(end,1.62*j,2.49,.77,2.63,1,.75)
      for(const j of sides)end.box(.61*j,9.04,-.1,.32,2.71,.81,stone)
      end.cyl(0,9.49,0,.15,.38,.65,iron,12)
      pitch(face(end,0,-.1,pi/2),0,10.39,0,1.04,1.82,1.15,slate,stone)
    }else{
      end.cyl(0,1.49,0,2.41,2.41,4.67,stone,8,0,0,pi/8)
      end.cyl(0,4.94,0,.08,2.57,2.35,slate,8,0,0,pi/8)
      end.block(0,1.03,4.21,2.08)
      for(const a of [-pi/4,0,pi/4])lancet(face(face(end,0,0,a),0,2.23),0,1.24,.69,1.93,1,.46)
    }
  }
}

export function witneyUnion(g){
  wards()
  gatehouse()
  chapel()
  parcel([[-16476,-3551],[-16325,-3562],[-16281,-3452],[-16383,-3386],[-16435,-3452]],lawn)
  path([[-16413,-3452],[-16403,-3465],[-16410,-3481],[-16406,-3497],
    [-16384,-3511],[-16362,-3523],[-16345,-3522],[-16334,-3502],[-16327,-3479],
    [-16333,-3459],[-16364,-3437],[-16394,-3445],[-16413,-3452]],2.3)
  path([[-16412,-3454],[-16418,-3462],[-16430,-3470],[-16429,-3475]],1.65)
  for(const [a,b,h] of [[-16447,-3473,13],[-16440,-3469,10],[-16437,-3462,12],
    [-16430,-3485,9],[-16415,-3497,11],[-16389,-3516,10],[-16378,-3520,13],
    [-16349,-3443,10],[-16358,-3438,12],[-16370,-3435,13],[-16395,-3438,8],
    [-16402,-3441,9],[-16408,-3435,11],[-16398,-3420,13]])tree(g,a,b,h)
}
