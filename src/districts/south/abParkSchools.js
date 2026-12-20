import {run,face,pitch,door,opening,arch,stack,sides,pi,oak,iron,slate,trim} from '../../architecture/range.js'
import {house,shell,outbuilding,boundary,belt,sash,bay,gable,buff,tile,brick,red,green} from '../east/oldHeadingtonFabric.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {site} from '../../core/site.js'
import {masonry} from '../../architecture/materials.js'

// OS 25-inch Berkshire, SU 49 97. School House 1870 and north wing
// 1880. J Davis's cards of 29 July 1904 and 29 June 1908 show the
// striped west gable, paired lancet heads, four dormers and the two
// different turrets. EA DSM gives ridge heights around 15 to 17 m.
// Abingdon News, summer 2003 p.6, pre-chapel quadrangle and 1902
// scaffold views. The enclosed east chapel was dedicated in June 1903.
const band='#d0b78e',clay='#855342'
function bands(f,w,ys){
  for(const y of ys)f.box(0,y,.031,w,.124,.134,band)
}
function dormer(f,x,h){
  const d=face(f,x,-.18)
  d.box(0,h+.48,-.52,1.67,1.37,1.26,buff)
  opening(face(d,0,.13),0,h+.54,1.17,1.19,2)
  d.cyl(0,h+1.7,-.43,.05,1.48,1.15,slate,4,0,0,pi/4)
}

function schoolHouse(){
  const f=run(-1735,9154.2,-1699.6,9147.5)
  const rear=shell(f,7.6,10.16,5.33,red,slate)
  const end=face(f,-f.w/2,-3.8,-pi/2)
  bands(f,f.w,[.59,4.22,4.58,8.96,9.37])
  bands(end,7.62,[.59,4.22,4.58,8.96,9.37])
  for(const [x,w] of [[-13.4,1.41],[-.72,.86],[.7,.86],[6,.86],[13,.84]])opening(f,x,2.23,w,2.24,2)
  for(let i=0;i<4;i++){
    const x=-.6+i*4.5
    dormer(f,x,10.15)
    lancet(f,x,5.84,1.46,2.83,2,.78)
  }
  lancet(f,-4,1.02,2.39,3.3,3,1.03)
  lancet(end,0,10.3,1.66,2.64,2,.86)
  opening(end,0,6.46,1.58,2.26,2)
  bay(end,0,4.04,4.51)
  for(const k of sides)end.beam(3.93*k,10.05,.14,0,15.58,.14,.22,band)
  for(let i=0;i<9;i++)for(const y of [1.94,6.94])opening(rear,i*3.88-15.5,y,1.36,2.3,2)
  for(const x of [-16.5,-5,6,15]){
    stack(f,x,15.81,-3.8,4,clay)
    if(x<0){
      f.box(x,11.31,-.37,1.24,10.04,.91,red)
      stack(f,x,16.09,-.37,3,clay)
    }
  }
  const g=face(f,-9.4,7.36)
  g.w=7.66
  masonry(g,0,4.1,-3.8,7.64,9.9,7.6,red,0,'brick')
  g.block(0,-3.8,7.64,7.6)
  pitch(face(g,0,-5.35,pi/2),0,9,0,10.77,7.66,4.64,slate,red)
  for(const k of sides)g.beam(k*3.93,8.99,.12,0,13.81,.12,.25,band)
  bands(g,g.w,[.59,4.22,4.58,8.96])
  lancet(g,0,6,3.45,5.52,2,1.73)
  opening(g,0,2.21,3.43,2.46,3)
  const p=face(g,-3.91,0,-pi/2)
  arch(p,1.87,1.98,1.24,1.16,.07,.27)
  for(const x of [.66,3.08]){
    p.box(x,1.1,0,.43,2.48,.69,buff)
    p.obstacle(x,0,.43,.69)
  }
  pitch(p,1.87,3.21,-.62,3.62,3.31,1.91,slate,red)
  door(face(p,1.87,-2.1),0,1.64,2.43,oak)
  const tower=site(0,0,-1697.4,9148,-.16)
  tower.block(0,0,5.02,5.02)
  masonry(tower,0,5.89,0,5.02,13.86,5.02,brick,0,'brick')
  for(let i=0;i<4;i++){
    const side=face(face(tower,0,0,i*pi/2),0,2.51)
    bands(side,5.04,[.59,4.22,4.58,8.96,9.37,10.07,12.39])
    for(let j=-2;j<=2;j++)lancet(side,.78*j,10.69,.34,1.06,1,.28,true)
    if(!i){
      lancet(side,0,.15,2.44,3.66,1,1.22)
      door(face(side,0,.19),0,1.84,2.49,oak)
    }
  }
  tower.cyl(0,16,0,.03,3.89,6.56,slate,4,0,0,pi/4)
  tower.cyl(0,20.6,0,.045,.092,3.6,buff,7)
  tower.ball(0,22.4,0,.098,.13,.098,band)
  const wing=run(-1708.1,9138.2,-1700,9136.8)
  shell(wing,12.78,7.64,3.43,red,slate)
  for(const k of sides){
    const side=face(wing,k*4.12,-6.3,k*pi/2)
    for(const x of [-4.2,0,4.2])for(const y of [2.11,5.99])opening(side,x,y,1.44,1.87,2)
  }
  outbuilding(-1712.4,9124,-1701.8,9122.1,7.47,4.55,2.44,red)
  outbuilding(-1697,9134,-1694,9133.5,19.8,3.3,1.83,brick)
}

function chapel(){
  const house=run(-1693.7,9155.2,-1688.1,9154.1)
  const side=face(house,-2.83,-10.18,-pi/2)
  side.w=20.36
  shell(side,5.66,10.39,4.17,brick,slate)
  for(const k of sides){
    const t=face(house,2.86*k,-10.18,k*pi/2)
    bands(t,20.36,[.44,3.64,7.12,9.95])
    for(let j=-2;j<=2;j++)for(const y of [2.02,5.43,8.85])opening(t,j*3.71,y,2.11,1.87,3)
  }
  bands(house,house.w,[.44,3.64,7.12,9.95])
  for(const y of [1.98,5.49,8.89,11.7])opening(house,0,y,y>11?1.65:3.81,1.98,y>11?2:4)
  for(const z of [-5.6,-16.2])stack(house,0,14.76,z,4,clay)

  // Cloister behind the playing field. Open to the south between
  // the piers. Its east end is partly screened by the projecting bay.
  const f=run(-1693.8,9134.8,-1669.9,9130.7)
  for(const u of [0,-4.9]){
    f.box(0,6.01,u,f.w,4.75,.38,red)
    bands(face(f,0,u+.19),f.w,[3.91,4.31,7.39])
  }
  f.box(0,3.7,-2.45,f.w,.27,5.3,buff)
  f.box(0,1.43,-4.9,f.w,4.21,.4,red)
  f.block(0,-4.9,f.w,.4)
  f.footprint(0,-2.45,f.w,5.3)
  pitch(f,0,8.39,-2.46,f.w,5.32,3.36,slate,red)
  for(let i=0;i<10;i++){
    const u=f.w/10,x=(i-4.5)*u
    arch(f,x,2.58,u*.46,1.09,.21,.23,band)
    f.box(x-u/2,.95,0,.4,3.32,.61,brick)
    f.obstacle(x-u/2,0,.4,.61)
    for(const k of sides)for(let j=0;j<6;j++){
      const angle=pi*(j+.5)/12
      const h=1.25-1.09*Math.cos(angle)
      f.box(x+k*u*.46*Math.sin(angle),3.82-h/2,0,.31,h,.27,red)
    }
    if(i%2===0){
      for(const k of sides)lancet(face(f,0,.2),x+u*.5+k*.74,5.16,1.18,2,2,.61)
      f.box(x-u/2,2.76,.39,.49,6.31,.74,red)
    }
  }
  const b=site(0,0,-1690.8,9131.6,-.15)
  b.cyl(0,6.3,0,1.53,1.53,14.62,brick,8)
  b.block(0,0,2.84,2.84)
  for(let i=0;i<8;i++){
    const t=face(face(b,0,0,(i+.5)*pi/4),0,1.43)
    lancet(t,0,13.54,.71,1.6,1,.39,true)
    t.box(.56,14.33,.04,.15,2.22,.18,trim)
  }
  b.cyl(0,14.23,0,1.46,1.46,1.99,iron,8)
  for(const y of [13.35,15.26])b.cyl(0,y,0,1.72,1.68,.24,trim,8)
  b.cyl(0,17.81,0,.02,1.85,4.99,slate,8)
  b.cyl(0,20.63,0,.036,.051,1.56,iron,6)
  const range=run(-1675.7,9132.8,-1668.9,9131.7)
  const g=face(range,-range.w/2,-11.08,-pi/2)
  g.w=22.16
  shell(g,range.w,9.15,4.77,brick,slate)
  for(const y of [2.15,6.63,10.17])opening(range,0,y,y>9?2.64:4.7,2.52,y>9?3:5)
  for(const z of [-6,-19])stack(range,0,14.1,z,4,red)
  for(let i=0;i<4;i++)for(const y of [2.16,6.65])opening(g,i*4.06-7.2,y,2.56,2.34,3)
  const c=run(-1669,9129.5,-1650,9126.5)
  const rear=shell(c,10.6,9.8,5.8,red,slate)
  for(const wall of [c,rear]){
    bands(wall,c.w,[.69,4.25,4.61,9.36])
    for(let i=0;i<5;i++){
      const x=(i-2)*3.74
      opening(wall,x,2.14,2.19,2.42,3)
      lancet(wall,x,5.12,2.11,4.18,3,1.37)
      wall.box(x-1.79,3.91,.22,.47,9.34,.66,red)
      wall.box(x-1.79,8.69,.28,.63,.24,.95,band)
    }
  }
  const end=face(c,c.w/2,-5.3,pi/2)
  bands(end,10.62,[.69,4.25,4.61,9.36])
  for(const k of sides)end.beam(k*5.42,9.78,.21,0,15.91,.21,.18,band)
  lancet(end,0,5.17,4.97,7.74,5,2.55)
  bay(end,0,3.89,5.1)
  end.box(0,16.14,.2,.141,1.63,.15,trim)
  end.box(0,16.45,.2,.93,.141,.15,trim)
  for(const [a,b,A,B] of [[-1691,9129,-1687,9128.3],[-1683.6,9116.5,-1678.45,9115.6]])outbuilding(a,b,A,B,10,5.2,2,red)
}

function field(s){
  parcel([[-1758,9118],[-1599,9094],[-1575,9222],[-1581,9250],[-1642,9244],[-1737,9260]],lawn)
  boundary([[-1760,9160],[-1740,9259],[-1656,9245],[-1638,9243],[-1615,9245],[-1582,9250]],.99)
  boundary([[-1766,9122],[-1763,9142]],1.02)
  boundary([[-1571,9250],[-1576,9202],[-1584,9173],[-1592,9143],[-1598,9097]],1.22)
  const lodge=house(-1573,9252.9,-1563.3,9254,10.8,5.13,3.21,brick)
  gable(lodge,-2.4,4.2,5.02,3.34,brick)
  bay(lodge,-3.25,2.67,2.09)
  path([[-1571,9254],[-1576,9259]],2.6)
  // A small shelter in front of the school, as on the June 1908 card.
  const f=run(-1646.9,9155.4,-1641,9156)
  f.box(0,1.33,-2.43,5.91,3.76,.19,oak)
  f.box(0,2.4,-1.12,6.24,.16,3.17,tile,0,0,-.19)
  f.block(0,-1.16,5.9,2.64)
  for(const k of sides)f.box(k*2.84,.99,-1.1,.16,2.94,2.49,oak)
  for(const p of [[-1717,9162],[-1700,9158],[-1683,9155],[-1666,9152],[-1616,9165],[-1603,9164]])broadleaf(s,...p,13.6)
  belt(s,[[-1595,9110],[-1594,9153],[-1587,9194],[-1581,9237]],10.3,13)
}

// St Helen's School, Faringdon Road, before the modern wings.
// 7 July 1907 and 21 April 1908 views, south front from the lodge.
// Distinct quoined end blocks, central run of arched sashes, gabled
// projections, tall stacks and the boarded roadside fence. North and
// east returns beyond the photographed garden are inferred from the OS.
function stHelen(s){
  const f=run(-2291.9,8759.4,-2252.6,8783)
  // The OS frontage includes both 8.36 m projecting end pavilions.
  f.w-=2*8.36
  const rear=shell(f,10.73,7.95,4.04,red,slate)
  for(const t of [f,rear]){
    bands(t,f.w,[.68,3.95,4.33,7.7])
    for(let i=0;i<11;i++){
      const x=(i-5)*2.62
      for(const y of [2.17,5.99]){
        if(t===f&&(i===1||i===9||i===5&&y<3))continue
        sash(t,x,y,1.32,2.07)
        arch(t,x,y+1.05,.84,.47,.09,.26)
        t.box(x,y+1.49,.14,.28,.34,.27,trim)
      }
    }
  }
  for(const k of sides){
    const g=face(f,k*(f.w/2+4.18),2.31)
    g.w=8.36
    shell(g,15.56,8.65,4.5,brick,slate,true)
    const end=face(g,k*g.w/2,-7.78,k*pi/2)
    bands(g,g.w,[.56,4.26,8.33])
    bands(end,15.56,[.56,4.26,8.33])
    for(const j of sides){
      for(let i=0;i<12;i++){
        g.box(j*(g.w/2-.37),.52+i*.68,.041,.78,.32,.18,trim)
        end.box(j*7.37,.52+i*.68,.041,.79,.35,.18,trim)
      }
      for(const y of [2.19,6.26])sash(g,j*2.15,y,1.28,2.12)
    }
    for(const z of [-4.71,0,4.71])for(const y of [2.19,6.26])sash(end,z,y,1.39,2)
    for(const z of [-3.16,-10.26]){
      stack(g,0,13.64,z,4,red)
      g.box(0,11.43,z,1.58,4.44,.79,brick)
    }
    dormer(g,0,8.81)
    const projecting=face(f,k*10.41,1.22)
    projecting.w=4.4
    masonry(projecting,0,3.44,-.62,4.4,9.16,1.32,brick,0,'brick')
    projecting.block(0,-.63,4.41,1.28)
    gable(projecting,0,4.41,7.96,2.84,brick,4.94)
    opening(projecting,0,8.88,1.08,1.24,2)
    for(const y of [2.11,6.13])for(const j of sides)sash(projecting,.91*j,y,1.26,1.97)
    for(const j of [-1,1])dormer(f,k*5.19+j*2.14,8.17)
  }
  const entry=face(f,0,.17)
  lancet(entry,0,.13,2.51,3.55,1,1.24)
  door(face(entry,0,.21),0,1.84,2.26,green)
  const wing=run(-2249.3,8779.9,-2209.8,8803.9)
  shell(wing,8.88,6.28,4.19,brick,slate)
  for(const x of [-18,-14,-10,-6,-2,2,6,10,14,18]){
    lancet(wing,x,1.12,2.47,2.99,3,.83)
    opening(wing,x,5.24,2.11,1.41,3)
  }
  for(const x of [-18,-4,14]){
    gable(wing,x,7.77,6.28,3.98,brick,5.48)
    opening(face(wing,0,.2),x,7.31,2.23,1.67,3)
    stack(wing,x+3.7,10.61,-4.4,4,red)
  }
  outbuilding(-2235.7,8772.4,-2219.5,8781.8,8.69,5.35,3.49,brick)
  outbuilding(-2209.8,8803.9,-2205.1,8806.8,12.99,4.19,3.13,brick)
  outbuilding(-2189.4,8807,-2185.3,8806.5,14.44,3.11,1.9,brick)
  const lodge=house(-2204.7,8838.4,-2196.4,8843.3,6.5,5.08,3.03,brick)
  gable(lodge,-2.56,3.14,4.83,2.77,brick)
  for(const p of [[-2347,8754,-2272,8806],[-2272,8806,-2218,8841],[-2211,8845,-2189,8857]]){
    const f=run(...p)
    f.box(0,.26,0,f.w,2.19,.15,'#9b8165')
    f.obstacle(0,0,f.w,.16)
    const n=Math.ceil(f.w/2.5)
    for(let j=0;j<n;j++)f.box(f.w*(j/n-.5),.56,0,.18,1.88,.2,oak)
  }
  parcel([[-2345,8754],[-2296,8688],[-2185,8724],[-2180,8834],[-2214,8842]],lawn)
  path([[-2274,8772],[-2278,8780]],2.3)
  belt(s,[[-2320,8764],[-2277,8792],[-2222,8825]],7,11)
  belt(s,[[-2222,8808],[-2209,8818],[-2196,8816]],6.8,9)
}

export function parkSchools(s){
  field(s)
  schoolHouse()
  chapel()
  stHelen(s)
}
