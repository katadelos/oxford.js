import {site} from '../../core/site.js'
import {face,pitch,pi,sides,lead,oak,iron,gilt,opening,arch} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// St Peter and St Paul, c.1902. OS 25-inch SP4212, graveyard 116.
// NHLE 1052991 specifies the openings, porch orders, parapet and roof
// materials. Geograph 8417603 (SW) and 8417606 (SE) show the offset
// stair, hood moulds and the low spire lights. EA 1 m DSM/DTM at
// E442573 N212837 gives 6, 8 and 10 m for aisle, chancel and nave.
// The spire tip is missed by LiDAR. Diocese of Oxford, 'Inspiring
// community rally for church repairs' (2024) gives 143 ft overall.
// Tracery, carvings and the north porch are simplified. The 1902 Taunt
// catalogue entry CC72/02242 describes ivy, extent uncertain.
const stone='#bcb098',dress='#d6c6a9',shade='#817463',roof='#706659'

function body(s,x,z,w,d,h){
  masonry(s,x,h/2-.84,z,w,h+1.68,d,stone)
  s.box(x,.52,z,w+.18,.18,d+.18,dress)
  s.block(x,z,w,d)
}

function nailedDoor(f,w,h){
  f.box(0,h/2-.28,.19,w,h+.56,.106,oak)
  f.box(0,h/2,.253,.041,h,.052,iron)
  for(const k of sides){
    for(let i=1;i<4;i++)f.box(k*i*w/8,h/2,.247,.015,h,.017,iron)
    for(const y of [.32,h-.38]){
      f.box(k*w*.29,y,.271,w*.41,.079,.03,iron)
      for(const p of [.18,.39])f.ball(k*w*p,y,.294,.032,.032,.024,shade)
      for(const j of sides)f.beam(k*w*.18,y,.275,k*w*.115,y+j*.117,.275,.04,iron)
    }
  }
  f.cyl(.151,1.06,.264,.086,.086,.036,iron,12,0,pi/2)
  f.ball(.151,1.06,.306,.048,.048,.067,shade)
}

function tower(s){
  body(s,0,0,5.87,5.87,17.82)
  for(const y of [8.87,16.92,17.86]){
    s.box(0,y,0,6.22,.17,6.22,dress)
    s.box(0,y-.125,0,6.07,.098,6.07,shade)
  }
  for(let i=0;i<4;i++){
    const f=face(face(s,0,0,i*pi/2),0,2.935)
    lancet(f,0,12.77,1.28,3.47,2,.97,true)
    for(const k of sides){
      f.box(2.63*k,13.21,.024,.17,7.33,.134,dress)
      f.beam(.42*k,15.17,.284,.34*k,15.47,.284,.09,dress)
      f.beam(.34*k,15.47,.284,0,15.86,.284,.09,dress)
    }
    f.cyl(0,15.73,.271,.139,.139,.034,iron,9,0,pi/2)
    if(i!==1)lancet(f,0,9.63,.25,.88,1,.13)
    // The continuous frieze has sunken quatrefoils, not battlements.
    for(let j=-4;j<=4;j++){
      const x=j*.62
      f.cyl(x,17.39,.023,.277,.277,.091,dress,12,0,pi/2)
      for(const k of sides){
        f.cyl(x+.116*k,17.39,.079,.103,.103,.03,shade,7,0,pi/2)
        f.cyl(x,17.39+.116*k,.079,.103,.103,.03,shade,7,0,pi/2)
      }
    }
    f.box(2.77,16.81,.27,.28,.29,.76,dress)
    f.ball(2.77,16.81,.61,.18,.18,.21,dress)
    f.box(2.77,16.77,.799,.17,.075,.031,shade)
    for(const k of sides)f.ball(2.77+k*.092,16.88,.751,.036,.039,.06,shade)
    const light=face(f,0,-.55)
    light.box(0,18.86,-.275,1.02,2.11,.65,stone)
    lancet(light,0,18.02,.69,1.82,2,.44,true)
    for(const k of sides)light.beam(0,20.07,.16,.59*k,19.48,.16,.136,dress)
    if(i!==3)continue
    lancet(f,0,3.75,2.54,4.31,3,1.43)
    lancet(f,0,.06,1.87,3.04,1,.92)
    nailedDoor(f,1.85,2.16)
    for(const k of sides){
      const x=k*2.41
      for(const [y,h,d] of [[-1,4.62,1.55],[3.62,3.65,1.16],[7.27,3.89,.78]]){
        masonry(f,x,y+h/2,d/2,.87,h,d,stone)
        f.box(x,y+h,d/2,1,.2,d+.13,dress,0,0,.25)
      }
      f.obstacle(x,.77,.87,1.55)
    }
  }
  // Octagonal spire with a raised roll following each arris.
  s.cyl(0,30.05,0,.065,2.81,24.56,stone,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const t=(i+.5)*pi/4
    s.beam(Math.sin(t)*2.82,17.82,Math.cos(t)*2.82,0,42.35,0,.103,dress)
  }
  s.ball(0,42.35,0,.146,.19,.146,gilt)
  s.cyl(0,42.96,0,.031,.04,1.24,iron,6)
  s.beam(-.53,43.16,0,.48,43.16,0,.053,gilt)
  s.ball(.09,43.27,0,.21,.135,.078,gilt)
  s.ball(.25,43.44,0,.081,.092,.065,gilt)
  s.beam(-.17,43.24,0,-.42,43.48,0,.121,gilt)
}

// CRSBI 13062, north doorway and commentary on Keyser's 1904
// photograph. A small relief of Peter with the two flanking emblems
// under the chevron orders. The outer porch doors are folded back.
function normanDoor(f){
  nailedDoor(f,1.33,1.95)
  f.cyl(0,1.94,.091,.739,.739,.145,stone,24,0,pi/2)
  f.box(0,2,.204,1.55,.116,.128,dress)
  for(const k of sides){
    f.cyl(k*.776,.97,.162,.101,.104,1.99,dress,10)
    for(const y of [.17,1.82,1.96])f.box(k*.78,y,.147,.303,.116,.34,dress)
    f.ball(k*.436,2.18,.207,.185,.102,.082,dress)
    f.ball(k*.329,2.31,.227,.076,.087,.06,dress)
    f.cyl(k*.329,2.33,.172,.109,.109,.047,shade,12,0,pi/2)
    for(const x of [.34,.53])f.box(k*x,2.099,.207,.044,.141,.085,dress)
    f.box(k*.085,2.226,.232,.053,.29,.072,dress)
  }
  f.cyl(0,2.44,.188,.146,.146,.051,shade,14,0,pi/2)
  f.ball(0,2.441,.246,.091,.113,.072,dress)
  f.cyl(0,2.217,.224,.09,.127,.297,dress,7)
  f.box(.189,2.346,.234,.029,.291,.038,dress)
  f.box(.222,2.465,.234,.083,.047,.038,dress)
  arch(f,0,1.96,.775,.775,.196,.113,dress)
  arch(f,0,1.96,1.041,1.041,.089,.113,dress)
  for(let i=0;i<30;i++){
    const a=pi*i/30,b=pi*(i+1)/30,r=i%2?.84:.976,R=1.816-r
    f.beam(r*Math.cos(a),1.96+r*Math.sin(a),.17,R*Math.cos(b),1.96+R*Math.sin(b),.17,.092,dress)
  }
}

function porch(f,x,north){
  const w=north?3.39:3.56,d=north?2.72:3.17,h=north?3.64:3.07
  const p=face(f,x,d)
  pitch(face(p,0,-d/2,pi/2),0,h,0,d+.17,w,1.77,roof,stone)
  for(const k of sides)p.beam(0,h+1.83,.085,k*w/2,h,.085,.132,dress)
  if(north){
    p.footprint(0,-d/2,w,d)
    normanDoor(face(p,0,-d))
    for(const k of sides){
      const u=k*(w/2-.21)
      masonry(p,u,h/2-.79,-d/2,.42,h+1.58,d,stone)
      p.obstacle(u,-d/2,.42,d)
      masonry(p,k*1.05,.62,-.215,.45,2.98,.43,stone)
      p.obstacle(k*1.05,-.215,.45,.43)
      const leaf=face(p,k*1.23,-.92,-k*pi/2)
      for(let i=-2;i<=2;i++)leaf.box(i*.157,1.02,0,.149,2.04,.1,oak)
      for(const y of [.39,1.72])leaf.box(0,y,.062,.69,.084,.034,iron)
      for(let i=0;i<12;i++){
        const y=2.1+i*.08,inner=.821*(1-(i/12)**2)
        p.box(k*(inner+1.27)/2,y+.04,-.21,1.27-inner,.081,.42,stone)
      }
    }
    p.box(0,3.35,-.21,2.56,.58,.42,stone)
    p.box(0,3.58,-d/2,w-.8,.11,d,oak)
    for(const k of sides)for(let j=0;j<3;j++){
      const u=k*(.89+j*.137)
      p.cyl(u,1.04,.22-j*.075,.076,.076,2.08,dress,8)
      p.box(u,2.06,.157,.19,.133,.295,dress)
      p.beam(u,2.1,.23,u*.69,2.69+j*.11,.23,.115,dress)
      p.beam(u*.69,2.69+j*.11,.23,0,3.03+j*.119,.23,.115,dress)
    }
  }else{
    body(p,0,-d/2,w,d,h)
    p.box(0,2.15,.088,1.93,.19,.23,oak)
    for(const k of sides)p.box(k*.8,1.01,.111,.16,2.07,.18,oak)
    nailedDoor(p,1.42,2.09)
  }
}

// Taunt CC72/02242 (1902), ivy at the east end. Leave the lancets
// clear and let the tips trail across the sill course in short fans.
function ivy(f,x,height,lean){
  for(let i=0;i<height*3;i++){
    const t=i/(height*3),u=x+lean*t+.094*Math.sin(i*.73)
    const spread=.21+.15*Math.sin(i*1.76)+.29*t
    for(const k of sides){
      f.ball(u+k*spread*.69,.14+i/3,.095,spread,.36+.078*k,.191,
        ['#414b28','#586431','#314524','#4c5927'][(i+k+1)%4])
      f.ball(u+k*spread*1.58,.19+i/3,.148,.143,.181,.114,'#596835')
    }
  }
}

function hood(f,x,y,w){
  f.box(x,y,.184,w,.142,.311,dress)
  for(const k of sides){
    f.box(x+k*(w/2-.053),y-.218,.168,.111,.436,.251,dress)
    f.ball(x+k*(w/2-.053),y-.45,.219,.114,.139,.132,dress)
  }
}

function parishChurch(){
  const s=site(0,0,-8428.15,-6336.75,-.229)
  tower(s)
  body(s,8.94,0,12.01,5.83,9.8)
  pitch(s,8.94,9.8,0,12.01,5.83,.56,lead,stone)
  for(const k of sides){
    // Aisles extend west beside the tower and east past the chancel arch.
    body(s,7.69,k*4.91,20.89,3.98,6.19)
    s.box(7.68,6.39,k*4.94,20.99,.13,4.19,lead,0,0,k*.108)
    const aisle=face(s,0,k*6.9,k<0?pi:0)
    const nave=face(s,0,k*2.915,k<0?pi:0)
    for(const [f,y,w,x] of [[aisle,6.49,20.99,7.69],[nave,10.22,12.05,8.94]]){
      f.box(k*x,y,0,w,.76,.33,stone)
      for(const dy of [-.36,.36])f.box(k*x,y+dy,.04,w+.13,.146,.51,dress)
    }
    for(const x of [4.59,7.51,10.43,13.35]){
      opening(nave,k*x,8.34,1.68,1.54,3,0,dress)
      hood(nave,k*x,9.27,2.24)
      for(const u of [-.56,0,.56])for(const j of sides)
        nave.beam(k*x+u+j*.222,8.78,.108,k*x+u,9.018,.108,.069,dress)
    }
    lancet(aisle,k*-.68,1.78,1.31,3.26,2,.76)
    lancet(aisle,k*2.39,2.13,.81,2.77,1,.7)
    lancet(aisle,k*9.73,1.94,1.72,2.96,k===1?3:2,.41)
    lancet(aisle,k*13.37,1.94,1.73,2.96,3,.38)
    lancet(aisle,k*16.49,2.27,.46,1.68,1,.36)
    for(const u of [9.73,13.37])hood(aisle,k*u,5.09,2.19)
    for(const x of [7.76,11.58,15.32])aisle.cyl(x*k,2.87,.135,.052,.052,6.18,iron,7)
    porch(aisle,k*5.93,k<0)
    const west=face(s,-2.755,k*4.91,-pi/2)
    lancet(west,0,1.94,.51,1.85,1,.35)
  }
  s.cyl(-2.83,3.85,4.07,1.04,1.04,9.55,stone,8)
  s.cyl(-2.83,8.97,4.07,.06,1.14,.78,lead,8)
  for(const y of [2.4,5.71,8.53])s.cyl(-2.83,y,4.07,1.099,1.099,.132,dress,8)
  for(const y of [2.98,7.87])s.box(-2.83,y,5.06,.143,.619,.121,iron)
  s.obstacle(-2.83,4.07,1.75,1.75)
  body(s,18.92,0,7.95,5.84,8.24)
  pitch(s,18.92,8.24,0,7.95,5.84,.71,lead,stone)
  body(s,20.52,-4.07,4.76,2.3,6.16)
  s.box(20.52,6.32,-4.07,4.84,.17,2.39,lead,0,0,-.13)
  const east=face(s,22.895,0,pi/2)
  lancet(east,0,2.03,3.08,4.41,3,1.54)
  for(const k of sides){
    east.beam(0,9.07,.01,k*3.01,8.318,.01,.19,dress)
    east.box(k*1.724,4.76,.19,.181,.49,.29,dress)
    east.ball(k*1.724,4.54,.29,.149,.21,.154,dress)
    east.cyl(k*1.724,4.735,.284,.201,.156,.083,shade,10)
    east.beam(k*1.73,4.94,.214,k*1.32,5.92,.214,.143,dress)
    east.beam(k*1.32,5.92,.214,0,6.729,.214,.143,dress)
  }
  for(const [x,y,r] of [[0,5.62,.315],[-.715,5.17,.224],[.715,5.17,.224]]){
    east.cyl(x,y,.287,r,r,.071,dress,16,0,pi/2)
    for(const k of sides){
      east.cyl(x+k*r*.4,y,.333,r*.35,r*.35,.037,iron,9,0,pi/2)
      east.cyl(x,y+k*r*.4,.333,r*.35,r*.35,.037,iron,9,0,pi/2)
    }
  }
  east.box(0,1.81,.09,5.93,.13,.19,dress)
  east.box(0,9.37,0,.105,.97,.13,dress)
  east.box(0,9.54,0,.57,.113,.14,dress)
  const south=face(s,0,2.92)
  south.box(20.55,1.81,.064,4.72,.136,.172,dress)
  for(const x of [19.46,21.7])lancet(south,x,1.98,.59,3.09,1,.58)
  lancet(east,4.06,1.91,1.32,2.68,2,.9)
  ivy(east,-2.8,6.37,.16)
  ivy(east,2.52,7.86,.23)
  ivy(east,4.94,5.64,.11)
  ivy(south,22.65,4.53,-.064)
  ivy(face(s,20.52,-5.22,pi),-.43,5.55,-.56)
}

function monuments(){
  // Rows along the south aisle and the eastern boundary. Individual
  // graves and the precise breaks in the rows are conjectural.
  for(let i=0;i<9;i++)for(let j=0;j<3;j++){
    if((i<4&&j>0)||(i===5&&j===1))continue
    const a=-8429+i*2.69+.09*j,b=-6327.8-i*.62+j*1.58
    const f=site(0,0,a,b,-.229)
    if(i===7&&!j){
      masonry(f,.63,.15,0,1.78,1.4,.94,stone)
      f.box(.63,.92,0,1.96,.18,1.06,dress)
      f.obstacle(.63,0,1.9,1.05)
    }else{
      const h=.57+((i*13+j*7)%9)*.056
      f.box(0,h/2-.19,0,.143,h+.38,.62,stone)
      f.cyl(0,h,0,.311,.311,.142,stone,11,pi/2)
      f.box(0,.07,0,.369,.22,.788,dress)
      f.obstacle(0,0,.32,.72)
    }
  }
}

export function hanboroughParish(g){
  parishChurch()
  monuments()
  parcel([[-8449,-6356],[-8408,-6393],[-8394,-6380],[-8385,-6360],
    [-8401,-6325],[-8425,-6311],[-8434,-6317]],lawn)
  path([[-8423,-6349],[-8424.33,-6346.68]],1.38)
  // Dense tree line north of the nave on the EA DSM. Evergreens inferred.
  for(const [x,z,h] of [[-8436,-6358,5.8],[-8433,-6361,8.4],[-8426,-6366,6.3],
    [-8418,-6377,13.7],[-8411,-6386,8.3],[-8433,-6349,7.1],[-8441,-6351,5.7]]){
    tree(g,x,z,h,x+z,true)
  }
  for(const [a,b,h] of [[-8440,-6353,14],[-8431,-6365,11],[-8425,-6370,16],[-8411,-6390,11],
    [-8428,-6359,9],[-8408,-6371,7.6],[-8436,-6334,6],[-8400,-6323,7.8]])tree(g,a,b,h)
}
