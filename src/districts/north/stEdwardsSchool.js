import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {lawn,parcel,bed,path,gravel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {lancet,tip} from '../../colleges/collegeGothic.js'
import {ash,trim,cream,iron,oak,slate,sides,pi,face,shell,pitch,stack,opening,arch,door,passage,wall} from '../central/highSouthStone.js'

// St Edward's, 1914. The two halves of the NLS 25-inch mosaic disagree
// in date at SP 5055 0900. Check against the 1911 six-inch revision in
// The Lodge Heritage Impact Statement (2022), p.10. Grid origin at the
// crossing of the original quad walks. Preserve the Lodge entrance and
// the open south-east corner before the 1925 War Memorial buildings.
// Building of St Edward's, A Chronology (1870–2020), pp.14,17,97.
// TSH, Gatehouse and Quad Side Entrance DAS (June 2024), pp.5,8:
// red brick, stone dressings, clay roofs and the 1882 New Buildings.
const turn=-.464,c=Math.cos(turn),s=Math.sin(turn)
const point=([x,z])=>[-447+c*x-s*z,-2434+s*x+c*z]
const red='#994e3e',tile='#7e4b3d',buff='#c7baa2',band='#73392d'
function range(x,z,w,yaw=0){
  const f=site(0,0,...point([x,z]),turn-yaw)
  f.w=w
  return f
}
export const schoolWalks=[
  [[[-59,0],[-32,0],[-10,0],[0,0],[10,0],[39,0]],4.1],
  [[[-32,0],[-32,-32],[31,-32],[31,30],[-32,30],[-32,0]],3.8],
  [[[-32,30],[-32,52],[-31,73],[1,73],[1,30]],2.7],
  [[[0,-32],[0,0],[0,30],[-12,30],[-12,41]],3.5],
  [[[-32,-32],[-42,-52],[-42,-76],[-33,-80],[-20,-80],[-20,-92]],2.6],
  [Array.from({length:17},(_,i)=>[8*Math.cos(pi*i/8),8*Math.sin(pi*i/8)]),2.6]
].map(([line,w])=>[line.map(point),w,false])

function dormer(f,x,h,w,span,r){
  const g=face(f,x,.32,pi/2)
  pitch(g,span/2,h,0,span,w,r,tile,red)
  for(const k of sides)f.beam(x+k*w/2,h,.45,x,h+r,.45,.19,ash)
  f.cyl(x,h+r+.25,.34,.09,.18,.58,trim,6)
}
function pointed(f,x,y,w,h,n=2){
  opening(f,x,y,w,h,n)
  for(const k of sides)f.beam(x+k*(w/2+.09),y+h/2+.1,.16,x,y+h/2+.65,.16,.17,ash)
}
// HE 1052279. Inspect the surviving gabled ranges against Earth L20
// (-490,-2430), plan, 45° and 185°. EA 1 m DSM–DTM: roofs ~14–16 m,
// Lodge 9 m. Number and pitch of small dormers and rear wings estimated.
function boarding(f,d,n,h,r){
  const rear=shell(f,d,h,r,red,tile)
  for(const g of [f,rear]){
    for(const y of [1,4,7.26,h-.59])g.box(0,y,.05,f.w+.14,.135,.22,band)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(g===f&&i===Math.floor(n/2))door(g,x,1.53,2.81,oak)
      else pointed(g,x,2.18,1.76,2.2)
      opening(g,x,5.6,1.46,1.82,2)
      if(g===f){
        const outer=i===0||i===n-1
        dormer(g,x,h,outer?f.w/n:2.45,4.8,outer?r:2)
        pointed(g,x,9.06,outer?1.8:1.25,1.83)
      }else opening(g,x,8.92,1.33,1.64,2)
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-d*.24,0,d*.24]){
      pointed(end,x,2.15,1.71,2.07)
      opening(end,x,5.61,1.42,1.84,2)
      opening(end,x,8.71,1.35,1.68,2)
    }
    pointed(end,0,11.5,1.49,1.59)
    stack(f,k*(f.w/2-1.37),h+r-.15,-d/2,4,red)
  }
}

function lodge(){
  // A clear through arch with separate wings. The Cowell gates at the
  // later drive were only erected in 1939 (TSH p.8).
  const gate=range(-49.2,0,19,-pi/2)
  passage(gate,7.5,5.95,2.26,2.94,1.44,red)
  pitch(gate,0,5.95,-3.75,gate.w,7.5,3.21,tile,red)
  for(const f of [gate,face(gate,0,-7.5,pi)]){
    for(const k of sides){
      opening(f,k*6.7,1.95,1.89,1.8,2)
      f.box(k*3.45,2.34,.1,.51,6.42,.57,red)
      f.box(k*3.45,5.58,.15,.68,.19,.79,trim)
    }
    for(const x of [-7.42,-4.96,0,4.96,7.42]){
      dormer(f,x,5.95,x===0?5.9:2.13,3.68,x===0?3.3:1.68)
      opening(f,x,5.41,1.41,1.62,2)
    }
    arch(f,0,2.94,2.51,1.74,.19,.25,band)
    f.box(0,7.13,.45,.77,.86,.18,ash)
  }
  for(const k of sides)stack(gate,k*8.1,8.86,-3.75,3,red)
}

function clock(f){
  f.cyl(0,13.55,.13,1.13,1.13,.22,iron,32,0,pi/2)
  f.cyl(0,13.55,.26,.98,.98,.08,cream,32,0,pi/2)
  for(let i=0;i<12;i++){
    const t=i*pi/6
    f.box(.84*Math.sin(t),13.55+.84*Math.cos(t),.32,.06,.19,.06,iron,0,-t)
  }
  f.beam(-.44,13.87,.35,0,13.55,.35,.098,iron)
  f.beam(0,13.55,.35,.63,13.94,.35,.079,iron)
}
function chapel(){
  // Gibraltar and Bath stone, W. Wilkinson, 1874–77. N Hunter,
  // St Edward's, 150 Years pp.74–75. Earth L20 (-420,-2490) plan,
  // 75° and 210°: apse, off-centre tower, paired lights. EA peaks
  // ~15.4 m and 27.8 m. The clock and carved heads are simplified.
  const nave=range(46,-39,32)
  shell(nave,9.6,9.38,6.05,buff,tile)
  for(const f of [nave,face(nave,0,-9.6,pi)]){
    for(let i=0;i<6;i++){
      const x=(i-2.5)*5.26
      lancet(f,x,2.12,2.31,5.91,2,1.43)
      f.box(x-2.55,3.22,.27,.63,7.92,.93,buff)
      f.box(x-2.55,7.25,.29,.71,.25,1.15,trim,0,0,.35)
    }
    f.box(0,1.21,.15,32,.21,.41,trim)
  }
  nave.cyl(16,4.18,-4.8,4.89,4.89,10.4,buff,10)
  nave.cyl(16,12.35,-4.8,.04,5.12,6.13,tile,10)
  nave.block(17.92,-4.8,4.1,8)
  for(let i=-2;i<=2;i++){
    const a=i*pi/5
    lancet(face(nave,16+4.66*Math.cos(a),-4.8+4.66*Math.sin(a),pi/2-a),0,2.11,1.51,6.09,2,1.04)
  }
  const end=face(nave,-16,-4.8,-pi/2)
  for(const x of [-2.17,0,2.17])lancet(end,x,4.38,1.27,6.61,1,1.21)
  const tower=range(43,-36.4,5.4)
  tower.box(0,10.28,0,5.4,22.94,5.4,buff)
  tower.block(0,0,5.4,5.4)
  tower.cyl(0,25,0,.07,3.92,6.75,'#747576',4,0,0,pi/4)
  for(const y of [1.32,8.4,11.75,15.55,21.17])tower.box(0,y,0,5.91,.24,5.91,trim)
  for(let i=0;i<4;i++){
    const f=face(face(tower,0,0,i*pi/2),0,2.7)
    f.box(-2.42,8.56,.27,.71,19.72,1.03,buff)
    f.box(-2.42,18.44,.26,.82,.27,1.13,ash,0,0,.46)
    tip(f,-2.46,21.27,-.2,3.85,.57)
    if(i%2===0)clock(f)
    lancet(f,0,15.94,2.59,4.5,2,1.45,true)
    lancet(f,0,6.27,1.02,4.4,1,.94)
  }
}

function bigSchool(){
  // The five bays of HE 1052279 and the open arcaded lower level.
  // Compare Gaudy Day 1904 looking SE (glio.me.uk/Photos/SES,
  // J M S Culbertson collection), at the foot of the south gable.
  const f=range(42.7,-4,30,-pi/2)
  const rear=face(f,0,-10,pi)
  f.box(0,7.2,-5,30,6.82,10,red)
  f.box(0,1.51,-6.71,30,5.18,6.58,red)
  f.block(0,-6.71,30,6.58)
  pitch(f,0,10.61,-5,30,10,5.38,tile,red)
  for(let i=-2;i<=2;i++){
    const x=i*6
    if(i===0){
      const middle=face(f,0,4.43)
      middle.w=6
      shell(middle,4.44,10.43,1.1,red,tile)
      dormer(middle,0,10.42,6,8.85,4.38)
      lancet(middle,0,4.8,3.68,6.11,3,1.98)
      door(middle,0,2.03,2.84)
    }else{
      const arcade=face(f,x,0)
      arcade.w=6
      passage(arcade,3.44,4.08,2.35,2.08,1.59,red)
      dormer(f,x,10.61,3.53,4.79,2.44)
      lancet(f,x,5.67,2.54,4.44,2,1.19)
      door(face(arcade,0,-3.41),0,1.32,2.39)
    }
    lancet(rear,x,5.65,2.55,4.49,2,1.34)
  }
  const end=face(f,15,-5,pi/2)
  lancet(end,0,5.11,4.1,7.61,3,2.19)
  // The ground-floor lancets, pale lacing across the buttresses and
  // sloping offsets can also be seen at left in the 1904 photograph.
  for(const x of [-2.46,-.82,.82,2.46])lancet(end,x,1.13,1.11,2.72,1,.62)
  for(const h of [.81,4.34,8.81])end.box(0,h,.09,9.31,.17,.25,band)
  for(const k of sides){
    end.box(k*4.72,3.87,.41,.82,9.61,1.33,red)
    for(const h of [1.1,4.34,8.81])end.box(k*4.72,h,.42,1,.28,1.44,trim)
    end.box(k*4.72,9.24,.44,.91,.21,1.41,ash,0,0,.56)
    end.beam(k*5,10.73,.11,0,16.08,.11,.24,ash)
  }
  for(let i=0;i<4;i++){
    const bay=range(40,-32+i*3.72,3.72,-pi/2)
    passage(bay,3.12,3.46,1.5,1.93,1.32,red)
    pitch(bay,0,3.46,-1.56,3.72,3.12,.95,tile,red)
  }
}

// Gaudy Day 1904, looking past the gable of Big School. Raised borders
// stand against the clipped hedge, with larger trees behind. Keep the
// quad itself as mown grass. Flower colours, bed widths and tree species
// are conjectural. The memorial buildings do not yet close this corner.
function gardens(g){
  const court=range(0,0,0)
  for(const x of [-19,19])for(const z of [-19,18])bed(court,x,z,19,17,lawn,9)
  for(const [x,z,w,angle] of [[22,34,38,0],[58,34,18,0],[42,23,21,pi/2],
    [-16,-35,18,0],[19,-34,14,0],[63,8,39,pi/2]]){
    const f=range(x,z,w,angle),h=z>0?2.04:1.39
    f.box(0,h/2-.64,0,w,h+1.28,1.23,'#425631')
    f.obstacle(0,0,w,1.21)
    const side=z===34||angle?-1:1
    bed(f,0,side*1.22,w,1.19,{colour:'#655342',height:0})
    for(let j=.92-w/2;j<w/2;j+=1.79){
      f.ball(j,h,0,1.18,.27,.73,'#536436')
      f.ball(j,.26,side*1.18,1,.51,.61,'#5c6e39')
      const i=Math.floor(j+w/2)
      for(const k of sides)f.ball(j+k*.42,.71+(i%3)*.028,side*1.27,.24,.14,.19,
        ['#ddc9ab','#af6559','#d5a94b','#976d77'][i%4])
    }
  }
  for(const [x,z,h] of [[-46,-75,13],[-47,-61,8],[-46,-39,15],[-44,-27,12],[-47,-17,8],
    [-47,19,14],[-44,33,9],[-42,46,12],[-47,57,9],[-45,70,14],[64,54,9],[55,49,11],
    [64,-24,11],[65,22,12],[22,52,14],[46,55,12],[-8,-36,6],[-41,-68,13],[-45,-53,9],
    [10,41,9],[16,43,12],[23,40,10],[29,40,14],[35,39,11],[39,43,9],[56,39,13],[62,45,10],
    [52,68,11],[58,72,9],[63,69,15],[39,71,12],[24,72,10],[7,71,9],[6,65,14],[59,-12,11],
    [58,4,9],[57,16,13],[52,23,8],[59,28,12]])tree(g,...world(...point([x,z])),h)
  for(const [x,z] of [[45,24],[47,28],[-42,-35],[12,48],[62,60]])tree(g,...world(...point([x,z])),14,0,true)
  // Flowering shrubs round the Lodge drive and the south dormitory.
  for(const [x,z,n] of [[-46,12,5],[-44,50,8],[-42,-36,6],[6,36,9],[39,48,6]]){
    for(let i=0;i<n;i++)court.ball(x+Math.sin(i)*.7,.58,z+i*1.48,1.68,1.12+.22*(i%3),1.52,i%2?'#445932':'#536434')
  }
  path([[-32,30],[-37,35],[-39,45],[-39,61],[-36,65],[-31,67]].map(point),1.67)
  path([[-32,-32],[-37,-25],[-38,-10],[-35,-5],[-32,0],[-37,6],[-38,20],[-35,28],[-32,30]].map(point),1.6)
  bed(court,44,22,5,18,gravel)
}

export function stEdwardsSchool(g){
  parcel([[-50,-85],[64,-86],[65,79],[-50,80]].map(point),lawn)
  lodge()
  chapel()
  bigSchool()
  boarding(range(-2.5,-46,28),10,7,10.7,4.67)
  boarding(range(-23.5,-37,13.8),19,3,10.32,4.58)
  boarding(range(19,-35,13.7),26,3,10.49,4.75)
  boarding(range(-15,41.6,23.4,pi),20.2,5,10.07,4.57)
  // South return and lodge lean-to on the 25-inch sheet.
  for(const [x,z,w,d,h] of [[-1.53,49.8,5.62,1.77,6.52],[-41.86,11.92,4.84,5.04,3.34]]){
    const f=range(x,z,w,pi/2)
    shell(f,d,h,1.09,red,tile)
    door(f,0,1.22,2.39)
    if(h>4)opening(f,0,4.61,1.92,1.62,2)
  }
  // Rear playground and workshops behind the Warden’s House.
  for(const [x,z,w,d,h] of [[-14,-56,11,15.8,7.6],[12,-79.7,24,8,5],[6,-61,12,6,4.12]]){
    const f=range(x,z,w)
    shell(f,d,h,2.21,red,slate)
    for(let i=-1;i<=1;i++)opening(f,i*w*.3,2.25,1.81,1.54,3)
    door(f,-w*.16,1.35,2.32)
  }
  // Boundary wall and original drive. Leave the grass and gravel walks
  // of the quad uninterrupted, before the central memorial.
  for(const [a,b] of [[[-50,-85],[-50,-48]],[[-50,-48],[-50,-3.6]],[[-50,3.6],[-50,39]],[[-50,39],[-50,80]],
    [[-50,80],[-3,79]],[[1,79],[68,78]],[[68,78],[68,35]],[[68,35],[68,-37]]])wall(...point(a),...point(b),1.6,buff)
  for(const z of [-3.65,3.65]){
    const f=range(-50,z,1)
    f.box(0,.68,0,.77,3.05,.77,ash)
    f.box(0,2.29,0,.89,.24,.89,cream)
    f.box(0,2.48,0,.71,.19,.71,trim)
  }
  gardens(g)
}
