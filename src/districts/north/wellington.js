import {wellingtonHouses} from './wellingtonHouses.js'
import {south} from './rewleySchool.js'
import {clarendonNorth} from './clarendonNorth.js'
import {clarendonSouth} from './clarendonSouth.js'
import {woodstockCorner,instrumentShop,waltonReturn} from './clarendonEnds.js'
import {placed} from '../../core/placement.js'
import {wellingtonGarden} from './wellingtonGarden.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,stack,sash,opening,door,trim,ash,slate,oak,brick,sides,pi} from '../../architecture/range.js'

// OS north sheet; compare the 1876 plan, 1874 OS detail, EPW038403
// (1932) and photographs of the lost northern range in Stanton Williams,
// 32–42 Wellington Square (2025), pp. 2.15–2.18. Earth roof plans and
// obliques, EA 1m DSM minus DTM: west and east ridges c.17 m, southern
// houses 14–15 m. Rear wings and the colour of the stock brick vary.
const stock='#b39a73',buff='#c4a981',red='#9b503f',tile='#75483b',green='#324939'

function range(s,[a,b],[A,B]){
  const x=(a+A)/2,z=(b+B)/2
  const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  f.w=Math.hypot(A-a,B-b)
  return f
}

function shell(f,w,d,h,r,c,roof=slate){
  masonry(f,0,h/2-.53,-d/2,w,h+1.06,d,c,0,'brick')
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,r,roof,c)
  f.box(0,h-.1,0,w,.21,.42,'#595149')
  return face(f,0,-d,pi)
}

function cross(f,w,d,h,r,c,roof=slate){
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,roof,c)
  for(const k of sides)f.beam(k*w/2,h,.079,0,h+r,.079,.141,trim)
}

// Oxford West Area Planning Committee, 14 March 2017, pp.60–65:
// 120–121 Walton's red brick and shops, the school, red brick
// three-storey ranges at 25–31 Little Clarendon and their back wings.
// Individual shop fittings and lost eastern ranges are interpretive.
function display(f,w,paint){
  const u=w-2.07,x=.82
  f.box(0,1.48,.016,w,3.58,.142,paint)
  door(face(f,0,.06),-w/2+.91,1.13,2.69,paint)
  f.box(x,1.51,.133,u,2.21,.088,'#283131')
  for(let j=0;j<2;j++){
    const y=.56+j*.7
    f.box(x,y,.34,u,.062,.32,oak)
    const n=Math.floor(u/.451)
    for(let i=0;i<n;i++){
      const c=[ash,red,'#b69254','#6c7047'][(j+i)%4]
      const a=x+u*((i+.5)/n-.5)
      if(paint===green){
        f.cyl(a,y+.21,.341,.11,.149,.36,c,8)
        f.cyl(a,y+.423,.341,.077,.077,.083,ash,8)
      }else f.box(a,y+.194,.31,.39,.34,.23,c)
    }
  }
  for(let i=0;i<4;i++)f.box(x+u*(i/3-.5),1.57,.53,.094,2.21,.123,paint)
  f.box(x,2.17,.53,u,.071,.1,paint)
  for(const y of [.47,2.65,3.26])f.box(x,y,.3,u+.26,.137,.69,paint)
  f.box(0,2.96,.296,w,.53,.452,paint)
  f.box(0,3.28,.324,w,.145,.708,paint)
}

function clarendon(s){
  function line(a,b,h=1.72){
    const f=range(s,a,b)
    f.box(0,h/2-.59,0,f.w,h+1.18,.295,stock)
    f.box(0,h,0,f.w,.138,.39,ash)
    f.block(0,0,f.w,.295,false)
  }
  function row(a,b,n,d,h,r,c,shops='',peaks='',wings=[],roof=slate){
    const f=range(s,a,b),w=f.w/n
    shell(f,f.w,d,h,r,c,roof)
    const floors=h>8?3:2
    for(let i=0;i<n;i++){
      const p=face(f,(i+.5-n/2)*w,0)
      const back=face(p,0,-d,pi)
      const col={g:green,b:'#413c4d',o:oak,r:'#702e28'}[shops[i]]
      if(col)display(p,w,col)
      else{
        door(p,-w*.241,1.14,2.47,i%2?oak:green)
        opening(p,w*.167,1.8,Math.min(w*.416,2.42),1.81,2)
      }
      for(let j=1;j<floors;j++){
        for(const k of sides){
          const x=k*w*.205,y=h*(j+.532)/floors
          sash(p,x,y,1.14,1.67,2)
          if(c===red)p.box(x,y+.97,.087,1.51,.214,.22,trim)
        }
        sash(back,0,h*(j+.48)/floors,1.18,1.64,2)
        p.box(0,h*j/floors,.083,w,.144,.204,c===red?buff:ash)
      }
      if(peaks[i]==='g'){
        cross(face(p,0,.22),w-.05,d/2+.39,h,r,c,roof)
        p.box(0,h+.82,.32,.57,.359,.13,trim)
      }
      if(peaks[i]==='d'){
        const attic=face(p,0,-.67)
        attic.box(0,h+.786,-1.24,1.78,1.61,2.48,c)
        cross(attic,2,2.5,h+1.53,.81,c,roof)
        sash(attic,0,h+.92,1.17,1.12,2)
      }
      stack(p,w/2-.31,h+r-.34,-d/2,3,c)
      if(wings[i]){
        const wing=face(back,(i%2?1:-1)*(w-3.56)/2,0)
        const end=shell(face(wing,0,0,pi),3.56,wings[i],5.97,1.31,stock)
        sash(end,0,4.67,1.09,1.44,2)
        door(end,0,1.17,2.43)
        const side=face(wing,1.78,wings[i]/2,pi/2)
        for(let j=0;j<Math.floor(wings[i]/3);j++)sash(side,j*3-wings[i]/2+1.84,4.62,1.18,1.54,2)
      }
    }
    return f
  }
  // Oxford History, Bedford House School photograph and Jackson’s
  // Oxford Journal, 16 Oct 1875: Tollit's new school north of No.123.
  // The school and its flanking ranges face west along Walton Street.
  waltonReturn()
  const school=range(s,[-73.18,-373.76],[-70.23,-365.52])
  const hall=face(school,0,-9.8,pi/2)
  shell(face(hall,0,school.w/2),19.6,school.w,4.87,4.24,buff,tile)
  for(const x of [-2.79,-1.72,-.36,.72]){
    opening(school,x,3.03,.724,2.21,2,3)
    school.gable(x,4.1,.109,.185,.714,1.263,red,pi/2)
    school.gable(x,4.1,.184,.129,.532,.761,'#363e42',pi/2)
  }
  for(const k of sides)school.beam(k*school.w/2,4.91,.17,0,9.22,.17,.18,ash)
  for(const [x,y,r] of [[0,6.61,.61],[3.08,2.19,.81]]){
    school.cyl(x,y,.11,r,r,.21,red,22,0,pi/2)
    school.cyl(x,y,.22,r-.23,r-.23,.12,'#3d352b',22,0,pi/2)
  }
  school.box(3.08,1,.17,1.14,2.46,.29,'#3d352b')
  school.box(3.08,3.58,.11,.99,.57,.27,ash)
  for(const k of sides){
    const flank=face(hall,0,k*school.w/2,k===1?0:pi)
    for(let j=-2;j<=2;j++)opening(flank,j*3.57,3.09,1.24,2.2,2,3)
  }
  school.box(0,1.34,.07,school.w,.16,.14,red)
  row([-80.62,-385.1],[-76.01,-373.88],2,10.19,9.49,2.74,red,'or','',[3,5])
  row([-85.57,-393.27],[-81.14,-385.9],2,9.36,8.54,2.89,stock,'o')
  // Oxford Archaeology OXSCW17 §§1.3.20–21 and Oxford History,
  // Woodstock Road number changes: 28 cottages in 1891, ten by 1899.
  // The 1897 extent of clearance along Radcliffe Row is uncertain.
  row([-75.9,-397.72],[-45.65,-416.08],8,5.93,5.15,2.06,stock)
  row([-11.08,-435.54],[27.82,-458.44],10,5.61,5.04,1.94,brick)
  for(const [a,b] of [[[-85,-394],[24,-454]],[[24,-454],[91,-479.16]]]){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    s.box(x,-.067,z,Math.hypot(b[0]-a[0],b[1]-a[1]),.22,1.78,'#baaa8f',Math.atan2(a[1]-b[1],b[0]-a[0]))
  }
  // 1911 directory sequence. The 1876 town plan XXXIII.15.11
  // (POX0582096) locates the square and approaches.
  // Plot divisions use the later OS north inset and the building plates.
  clarendonNorth()
  woodstockCorner()
  // Oxford History, Woodstock Road numbering, 1876 and 1891, odd
  // numbers 1–23. The through passage is between 17 and 19.
  // The 1935 college chapel and 1927 Penrose do not belong here.
  row([95.36,-456.79],[90.53,-476.78],6,9.88,9.14,2.72,stock,'ogg rb','',[5,0,4])
  row([89.42,-481.41],[84.13,-502.51],3,9.51,9.51,3.19,red,'ob','',[7,5,9])
  clarendonSouth()
  instrumentShop()
  for(const [a,b] of [
    [[-76,-389],[-20,-418]],[[-20,-418],[39,-454]],
    [[39,-454],[45,-443]],[[45,-443],[81,-460]],
    [[-60,-355],[-67,-369]],[[-55,-356],[-64,-377]],
    [[-22,-381],[-33,-411]],[[-8,-391],[-20,-418]],
    [[5.05,-384.51],[-13.15,-423]],[[26,-402],[10,-436]],
    [[51,-414],[37,-452]],[[77,-442],[72,-456]]
  ])line(a,b)
  for(const [x,z,h] of [[-54,-378,6],[-50,-371,5],[-32,-397,8],[-25,-401,5],[-10,-403,7],
    [-2,-409,8],[8,-414,6],[18,-419,5],[38,-441,8],[52,-462,6],[65,-475,9]])tree(s,x,z,h)
}

export function wellington(s){
  wellingtonHouses(s)
  south(s)
  wellingtonGarden(s)
  clarendon(s)
}
