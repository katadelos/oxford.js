import {site} from '../../core/site.js'
import {face,run,pitch,wall,door,opening,stack,stone,trim,slate,lead,pane,oak,brick,pi,sides} from '../central/highSouthStone.js'
import {light} from '../north/magdalen.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from './castle.js'
import {range} from './thomasFabric.js'

const rubble='#b3a385',tile='#765247'
function rose(f,x,y,r){
  const disc=(u,v,z,R,c)=>f.cyl(u,v,z,R,R,.103,c,24,0,pi/2)
  disc(x,y,.088,r+.17,trim)
  disc(x,y,.156,r,pane)
  for(let i=0;i<8;i++){
    const t=i*pi/4,a=x+Math.cos(t)*r*.625,b=y+Math.sin(t)*r*.625
    disc(a,b,.22,r*.305,trim)
    disc(a,b,.28,r*.219,pane)
  }
  disc(x,y,.21,r*.35,trim)
  disc(x,y,.27,r*.246,pane)
}
function pier(f,x,h){
  for(const [bottom,y,d] of [[-.65,.57,.86],[.57,h*.58,.67],[h*.58,h,.45]]){
    f.box(x,(y+bottom)/2,d/2,.62,y-bottom,d,rubble)
    f.box(x,y,d/2,.714,.153,d+.11,trim,0,0,.18)
  }
}
function portal(f){
  light(f,0,.03,1.82,1.93,2)
  f.box(0,1,.32,1.79,2.08,.11,oak)
  for(let i=-5;i<=5;i++)f.box(.159*i,1,.38,.018,2,.021,'#302420')
  for(const y of [.45,1.61])f.box(0,y,.4,1.73,.068,.065,'#282325')
  f.box(0,.052,.57,2.4,.15,1.2,stone)
}
// Teulon's group, 1872. Church Heritage Record 627218, HE 1369349
// and 1047338, Kelly's Oxfordshire p 170. OS footprint, Earth views
// at -847,324 and EA surface heights. The intended belfry was never
// built. The glazing and details of the north porch are interpreted.
function church(){
  const f=site(0,0,-836,306,-.286)
  masonry(f,-14.95,2.65,0,21.5,7.1,9.44,rubble)
  f.block(-14.95,0,21.5,9.44)
  pitch(f,-14.95,6.2,0,21.5,9.44,5.35,'#665b54',rubble)
  for(const k of sides){
    const flank=face(f,-15.05,k*4.72,k<0?pi:0)
    for(const y of [.48,1.76,6.1])flank.box(0,y,.042,21.36,.171,.26,stone)
    for(let j=-2;j<=2;j++){
      if(j===-2*k)continue
      for(const i of sides)light(flank,j*4.25+i*.56,2.03,.81,2.35,1)
    }
    for(let j=-2.5;j<=2.5;j++)pier(flank,j*4.2,5.18)
  }
  const west=face(f,-25.7,0,-pi/2)
  for(let j=-1;j<=1;j++)light(west,2.02*j,1.97,1.58,j?2.93:3.89,2)
  rose(west,0,7.83,.91)
  for(const k of sides){
    pier(west,k*3.59,5.92)
    west.beam(k*4.8,6.22,.05,0,11.65,.05,.24,trim)
  }
  west.box(0,11.94,0,.148,1.26,.155,trim)
  west.box(0,12.17,0,.807,.164,.174,trim)
  const porch=face(f,-23.55,-6.86,pi)
  porch.w=3.89
  range(porch,2.16,3.11,2.27,rubble,tile,1,'rubble')
  portal(porch)
  // The square crossing has a shallow faceted lead cap and short
  // transepts below its north and south rose windows.
  masonry(f,0,5.43,0,8.64,12.69,9.58,rubble)
  f.block(0,0,8.64,13.32)
  f.box(0,11.76,0,8.96,.29,9.88,trim)
  f.cyl(0,13.05,0,.78,5.57,2.46,lead,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const t=(i+.5)*pi/4
    f.beam(.72*Math.sin(t),14.28,.72*Math.cos(t),5.56*Math.sin(t),11.88,5.56*Math.cos(t),.08,'#848587')
  }
  for(const k of sides){
    const tower=face(f,0,k*4.79,k<0?pi:0)
    rose(tower,0,9.84,1.21)
    tower.box(0,8.26,.07,8.96,.2,.29,trim)
    const end=face(tower,0,1.87)
    end.w=7.89
    range(end,1.91,5.56,2.74,rubble,slate,1,'rubble')
    for(let i=-1;i<=1;i++)light(end,1.86*i,1.56,1.42,i?2.24:3.14,2)
    for(const i of sides)pier(end,i*3.47,4.57)
  }
  // Set the tracery on the individual planes of the apse.
  f.cyl(4.24,3.34,0,4.57,4.57,8.22,rubble,10)
  f.cyl(4.24,9.26,0,.11,4.8,3.78,'#62574e',10)
  f.block(6.23,0,4.42,6.52)
  for(let i=-2;i<=2;i++){
    const t=pi/2+i*pi/5
    const end=face(f,4.24+4.35*Math.sin(t),4.35*Math.cos(t),t)
    light(end,0,2.17,1.43,3.1,2)
    for(const y of [.52,1.89,7.28])end.box(0,y,.035,2.9,.22,.26,trim)
    pier(end,1.39,5.66)
  }
  const link=face(f,-23.46,11.3,pi/2)
  link.w=13.24
  range(link,2.3,2.58,1.2,rubble,tile,0,'rubble')
  for(const j of [-4,-1.4,1.4,4])opening(link,j,1.58,1.17,1.02,2)
}

function vicarage(){
  const f=run(-861,333,-857,345)
  const rear=range(f,12.38,5.86,3.68,rubble,tile,2,'rubble')
  for(const k of sides){
    for(const j of sides){
      const x=k*3.16+j*1.26
      opening(rear,x,4.22,1.43,1.54,2)
      opening(rear,x,1.6,1.43,1.61,2)
      opening(f,x,4.22,1.44,1.56,2)
      f.beam(k*3.16+j*3.18,5.87,.08,k*3.16,9.57,.08,.18,trim)
    }
    opening(f,k*3.16,6.87,1.25,1.33,2)
    stack(f,k*2.89,9.12,-6.87,4,stone)
  }
  door(f,.42,1.31,2.53)
  opening(f,-4.16,1.56,2.19,1.71,3)
  f.cyl(3.77,1.45,.01,1.97,1.97,3.48,rubble,10,0,0,pi/10)
  f.cyl(3.77,3.66,.01,.4,2.14,1.01,tile,10,0,0,pi/10)
  for(let i=-2;i<=2;i++){
    const t=i*pi/5
    opening(face(f,3.77+1.88*Math.sin(t),1.88*Math.cos(t),t),0,1.65,.87,1.54,2)
  }
  f.block(3.77,.88,3.64,1.86)
  const wing=run(-864.9,361,-850.3,356.6)
  range(wing,5.42,4.08,2.01,rubble,tile,0,'rubble')
  for(const x of [-5,-2.6,0,4.8])opening(wing,x,1.56,1.44,1.65,2)
  door(wing,2.4)
  stack(wing,-4.85,5.98,-2.62,2,stone)
  const join=run(-854.8,345,-851.6,352)
  range(join,6.26,4.76,2.24,rubble,tile,0,'rubble')
  for(const x of sides)opening(join,x*1.7,3.28,1.33,1.29,2)
}

// OS 25-inch. Projections and entrances follow the school plot on the
// Ferry Hinksey Road bend. The classroom elevations are conjectural.
function school(){
  const f=run(-918.3,423.1,-927.34,458.37)
  range(f,16.31,4.52,2.88,brick,slate,4)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*f.w/4
    for(const k of sides){
      light(f,x+k*1.53,1.04,2.04,2.37,3)
      pier(f,x+3.94*k,3.87)
      f.beam(x+k*4.59,4.56,.08,x,7.45,.08,.17,trim)
    }
    rose(f,x,5.42,.52)
  }
  const entry=face(f,-9.12,1.64)
  entry.w=3.92
  range(entry,1.67,2.96,1.84,brick,slate,1)
  portal(entry)
  for(const k of sides){
    const end=face(f,k*f.w/2,-8.16,k*pi/2)
    for(let i=-2;i<=2;i++)opening(end,i*2.98,2.51,1.93,2.84,3,3)
    end.box(0,.81,.079,16.48,.241,.23,stone)
    stack(f,k*9.08,6.72,-10.42,3,brick)
  }
  for(const [a,b,A,B] of [[-933,408,-901,417],[-927,465,-899,471],[-938,408,-942,422],[-949,438,-954,449]])wall(a,b,A,B,1.21,brick)
}

export function frideswide(s){
  church()
  vicarage()
  school()
  for(const [a,b,A,B] of [[-875,291,-866,290],[-861,290,-812,287],[-869,300,-872,350],[-872,350,-861,383],[-861,383,-849,367]])wall(a,b,A,B,.92)
  for(const [a,b,h] of [[-867,303,8],[-862,324,9],[-870,343,9],[-864,370,11],[-855,371,12],
    [-844,328,10],[-831,319,8],[-822,306,12],[-819,293,8],[-850,291,8],[-857,297,6],
    [-883,380,10],[-888,355,12],[-896,378,8],[-919,403,9],[-911,417,7],[-931,447,8],[-902,455,8]])tree(s,a,b,h)
}
