import {site} from '../../core/site.js'
import {lancet,crest} from '../../colleges/collegeGothic.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {landmarkTree} from '../../landscape/v2/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,arch,trim,pane,iron,oak,pi,sides} from '../../architecture/range.js'
import {boundary,stone,tile,buff} from './oldHeadingtonFabric.js'

// St Mary the Virgin. Taunt's view from Church Way (1880s, Oxford
// City Council, Iffley Village appraisal pp.7,33–34), CRSBI west and
// south portals. Earth SP 52712 03455, plan and 90°/25° obliques.
// EA 1 m surface minus ground gives 11.6 m at the nave, 17.4 at the
// central tower and 10.9 on the east ridge. Repeating chevrons suggest
// the carved orders, without attempting the individual beakheads.
const wall='#ccbc9f',dark='#756952'
function round(f,x,y,r,h,glass=pane){
  const spring=y+h-r
  f.box(x,(spring+y)/2,.045,2*r,spring-y,.125,glass)
  f.cyl(x,spring,.045,r,r,.124,glass,20,0,pi/2)
  for(const k of sides)f.box(x+k*(r+.074),(spring+y)/2,.14,.154,spring-y,.21,trim)
  arch(f,x,spring,r+.074,r+.074,.14,.154)
  f.box(x,y-.061,.126,2*r+.53,.154,.38,trim)
}
function portal(f,r,h,n){
  const R=r+.24*n+.17
  masonry(f,0,h/2+R/2-.22,.13,2*R,h+R+.55,.36,buff,0,'ashlar')
  f.box(0,h+R+.074,.13,2*R+.18,.23,.56,trim)
  round(face(f,0,.31),0,-.12,r,h+r+.12,oak)
  for(let j=-4;j<=4;j++){
    const x=r*j/5,H=h+Math.sqrt(r*r-x*x)
    f.box(x,H/2,.424,.017,H,.021,iron)
  }
  for(const y of [.32,h-.28])f.box(0,y,.451,r*1.62,.087,.052,iron)
  f.box(.34,1.08,.47,.126,.17,.076,iron)
  for(let i=0;i<n;i++){
    const a=r+i*.24+.14,z=.49+i*.067
    for(const k of sides){
      f.cyl(k*a,h*.5,z,.094,.105,h,i===1?dark:trim,10)
      for(const y of [.17,h-.14])f.box(k*a,y,z,.247,.31,.24,buff)
      f.box(k*a,h,z,.31,.12,.32,trim)
    }
    arch(f,0,h,a,a,z,.245,i%2?wall:stone)
    const count=2*Math.ceil(9*a)
    for(let j=0;j<count;j++){
      const t=j*pi/count,T=(j+1)*pi/count
      const b=a+(j%2?.085:-.085),c=2*a-b
      f.beam(Math.cos(t)*b,h+Math.sin(t)*b,z+.132,
        Math.cos(T)*c,h+Math.sin(T)*c,z+.132,.077,trim)
    }
  }
}
function west(s){
  const f=face(s,0,0,-pi/2)
  portal(f,.78,2.15,4)
  for(const y of [4.35,7.33])f.box(0,y,.095,8.65,.172,.32,trim)
  for(const k of sides){
    masonry(f,k*3.89,3.1,.14,.75,8.33,.38,wall,0,'ashlar')
    for(const x of [2.31,3.28]){
      for(const [y,h] of [[.5,3.41],[4.46,2.44]]){
        f.box(k*x,y+h/2,.072,.71,h,.15,buff)
        arch(f,k*x,y+h,.39,.32,.18,.14,trim)
        for(const i of sides)f.cyl(k*x+i*.39,y+h/2,.176,.06,.068,h,trim,8)
      }
    }
    f.beam(k*4.39,7.26,.12,0,11.71,.12,.195,trim)
    round(f,k*1.82,7.69,.259,1.32)
  }
  round(f,0,7.67,.429,1.79)
  // The restored wheel window, in place by 1860.
  for(const [r,z,c] of [[1.16,.08,stone],[1.05,.15,trim],[.91,.21,dark],[.854,.23,pane]])
    f.cyl(0,5.83,z,r,r,.11,c,32,0,pi/2)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.beam(0,5.83,.32,.842*Math.cos(a),5.83+.842*Math.sin(a),.32,.076,trim)
  }
  f.cyl(0,5.83,.356,.18,.18,.124,trim,16,0,pi/2)
}
function tower(s){
  const f=face(s,18.13,0)
  masonry(f,0,7.32,0,8.14,17.38,8.14,wall)
  f.block(0,0,8.14,8.14)
  for(let j=0;j<4;j++){
    const a=face(face(f,0,0,j*pi/2),0,4.07)
    for(const y of [7.33,11.19,15.64])a.box(0,y,.089,8.32,.19,.29,trim)
    for(const k of sides){
      a.box(k*3.75,7.38,.073,.56,17.11,.23,buff)
      round(a,k*1.64,11.87,.414,2.91,iron)
      for(let i=0;i<10;i++)a.box(k*1.64,12.04+i*.234,.131,.754,.067,.154,dark,0,0,.3)
    }
    for(let i=-7;i<=7;i++)a.box(i*.51,15.31,.117,.21,.34,.25,stone)
    crest(a,8.21,16.13,5)
    // Kelly's Oxfordshire, Iffley, p.119. The small carved ox
    // stands over the central merlon on the north side.
    if(j===2){
      a.ball(0,17.81,0,.42,.19,.145,buff)
      a.ball(.388,17.9,.038,.154,.165,.117,trim)
      for(const k of sides){
        a.box(k*.285,17.58,0,.104,.33,.18,buff)
        a.beam(.39,17.96,k*.075,.366,18.13,k*.164,.051,trim)
      }
    }
    if(j%2===0){
      lancet(a,0,2.26,2.26,3.03,3,.84)
      round(a,-.32,8.14,.129,.96)
    }
  }
}
function ranges(s){
  for(const [x,w,d,h,r] of [[7.03,14.06,8.49,7.3,4.24],[28.03,11.66,7.83,6.98,4.01]]){
    masonry(s,x,h/2-.95,0,w,h+1.9,d,wall)
    s.block(x,0,w,d)
    pitch(s,x,h,0,w,d,r,tile,wall)
    for(const k of sides){
      const f=face(s,x,k*d/2,k>0?0:pi)
      for(const y of [1.88,h-.17])f.box(0,y,.086,w,.197,.31,trim)
      const n=Math.floor(w/.45)
      for(let j=0;j<n;j++)f.box(w*((j+.5)/n-.5),h-.43,.116,.19,.32,.281,stone)
      if(x<10){
        round(f,-5.05*k,3.96,.341,2.26)
        portal(face(f,-2.44*k,0),.612,1.95,3)
        lancet(f,2.65*k,2.84,2.04,3.29,3,.79)
      }else{
        lancet(f,-3.63*k,2.39,1.62,3.21,2,.89)
        for(const X of [-.16,3.39])round(f,X*k,2.55,.37,3.08)
        for(const X of [-1.78,1.78,5.53]){
          masonry(f,X*k,2.16,.325,.64,6.87,.82,buff)
          f.box(X*k,5.57,.31,.71,.18,.996,trim,0,0,.47)
          f.obstacle(X*k,.32,.65,.81)
        }
      }
    }
  }
  const east=face(s,33.86,0,pi/2)
  for(const k of sides){
    east.beam(k*4,6.97,.091,0,11.09,.091,.2,trim)
    masonry(east,k*3.42,2.66,.26,.73,7.95,.59,wall)
  }
  for(let j=-1;j<=1;j++)lancet(east,j*1.46,2.44,.91,j?3.91:4.92,1,.89)
  tower(s)
  west(s)
}
function yard(g){
  parcel([[1680,3031],[1723,3023],[1747,3021],[1750,3074],[1684,3087]],lawn)
  boundary([[1730,3019],[1747,3019],[1749,3075],[1684,3087],[1678,3036],[1700,3033]],1.14)
  boundary([[1710,3031],[1716,3030],[1728,3023]],.85)
  path([[1733,3016],[1713,3027],[1692,3038],[1693,3047],[1696,3047]],1.55)
  path([[1693,3047],[1697,3057],[1700,3084]],1.45)
  path([[1693,3047],[1693,3054],[1702,3052]],1.32)
  // Ancient yew and churchyard cross. Smaller graves are representative.
  landmarkTree(g,1724,3057,11,'yew')
  // The chestnut stands outside the wall on the gravel bend in Church Way.
  landmarkTree(g,1741,3012,15,'chestnut')
  for(const [a,b,h] of [[1740,3032,14],[1743,3065,9],[1686,3066,12],[1685,3050,9],[1731,3071,12]])
    tree(g,a,b,h)
  const cross=site(0,0,1712,3058)
  for(let i=0;i<3;i++)cross.box(0,.18*i-.14,0,1.67-.3*i,.58,1.67-.3*i,buff)
  cross.cyl(0,2.03,0,.107,.173,3.2,stone,8)
  cross.box(0,3.68,0,.183,1.05,.178,buff)
  cross.box(0,3.77,0,.89,.173,.179,buff)
  cross.obstacle(0,0,1.69,1.69)
  const font=site(0,0,1694,3049)
  font.cyl(0,.35,0,.237,.346,.95,stone,8)
  font.cyl(0,.789,0,.454,.35,.469,buff,12)
  font.cyl(0,1.03,0,.327,.327,.03,dark,12)
  font.obstacle(0,0,.83,.83)
  for(const [a,b,n] of [[1690,3061,2],[1703,3057,2],[1703,3063,6],[1704,3068,5],
    [1713,3073,4],[1732,3042,4],[1732,3049,3],[1734,3057,2],[1695,3034,2]]){
    for(let i=0;i<n;i++){
      const f=site(0,0,a+3.2*i,b-.42*i,pi/2-.13)
      const h=.7+.46*Math.abs(Math.sin(a*i+b))
      f.box(0,h*.5-.255,0,.67,h+.51,.132,buff)
      f.cyl(0,h,0,.332,.332,.13,buff,12,0,pi/2)
      f.box(0,h-.257,.069,.44,.388,.02,'#ac9f84')
      f.obstacle(0,0,.68,.155)
    }
  }
}
export function iffleyChurch(g){
  const s=site(0,0,1696.46,3046.72,-.123)
  ranges(s)
  yard(g)
}
