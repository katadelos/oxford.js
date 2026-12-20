import {site} from '../../core/site.js'
import {face,run,pitch,wall,door,opening,stack,stone,trim,slate,lead,pane,oak,brick,pi,sides} from '../../architecture/range.js'
import {light} from '../north/magdalen.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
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

// West Oxford Council Schools, January 1914. Oxford Journal Illustrated,
// 14 Jan, SW photograph and opening report transcribed by the school
// https://westoxford.greenhousecms.co.uk/Our-School-s-History/
// OS plot 34, Earth plan and obliques (-923,439), EA DSM–DTM ridge ~12.5 m.
// Rear lights, stair positions, arms relief and garden divisions inferred.
function school(){
  const f=run(-918.8,424.1,-927.5,458),red='#9e4e39',iron='#313539',white='#e7dec8'
  const h=8.84,rise=3.54
  function lights(g,x,w=2.28){
    for(const y of [2.48,6.82]){
      opening(g,x,y,w,3.02,4,5,white)
      g.box(x,y+.9,.126,w,.119,.069,white)
      g.box(x,y,.123,.105,3.05,.073,white)
    }
  }
  for(const [x,z,w,d] of [[-14,0,7,11.3],[-7,.43,7,19.24],[4.4,.71,9.4,19.57],[13.3,-.32,8.4,16.32]]){
    const front=face(f,x,z)
    front.w=w
    const rear=range(front,d,h,rise,red,slate,1)
    for(const k of sides){
      if(x<9)lights(front,k*w*.225,2.04)
      lights(rear,k*w*.224,1.91)
      front.beam(k*w/2,h,.115,0,h+rise,.115,.177,white)
      front.cyl(k*(w/2-.114),h/2,.142,.078,.078,h,iron,8)
    }
    if(x>9)lights(front,0,2.54)
    front.box(0,h+1.04,.033,1.13,.3,.13,trim)
    front.box(0,h+1.04,.041,.3,1.17,.15,trim)
    front.cyl(0,h+1.04,.147,.235,.235,.083,red,12,0,pi/2)
  }
  const link=face(f,-1.9,-1.36)
  masonry(link,0,3.66,-7.95,3.2,9.03,15.9,red,0,'brick')
  link.block(0,-7.95,3.2,15.9)
  link.box(0,8.24,-7.95,3.49,.22,16.21,lead)
  for(const entry of [link,face(link,0,-15.9,pi)]){
    door(entry,0,1.94,2.76,oak)
    entry.box(0,3.04,.72,3.22,.17,1.63,lead)
    entry.box(0,3.76,.12,.89,.91,.22,stone)
    entry.cyl(0,3.78,.265,.334,.334,.141,trim,8,0,pi/2)
    opening(entry,0,6.18,1.89,2.62,3,4,white)
  }
  const hall=face(f,17.5,-8.48,pi/2)
  for(let i=-2;i<=2;i++){
    const x=i*3.23
    if(i%2){
      const bay=face(hall,x,.38)
      masonry(bay,0,4.32,-.19,3.39,9.33,.42,red,0,'brick')
      pitch(face(bay,0,-1.85,pi/2),0,8.96,0,3.73,3.41,1.66,slate,red)
      lights(bay,0)
    }else lights(hall,x)
  }
  const north=face(f,-17.5,-5.65,-pi/2)
  for(const x of [-3.64,0,3.64])lights(north,x)
  for(const x of [-7,4.4]){
    const g=face(f,x,-18.86,pi)
    g.box(-2.34,4.33,1,1.81,.17,2.03,iron)
    for(let i=0;i<22;i++){
      const u=i*.215-1.39,y=4.31-i*.196
      g.box(u,y,1.23,.23,.109,1.44,iron)
      if(i%3===0)for(const k of sides)g.cyl(u,y+.49,1.23+k*.7,.027,.027,1,iron,6)
    }
    for(const k of sides)g.beam(-1.47,5.35,1.23+k*.7,3.27,1.03,1.23+k*.7,.065,iron)
    g.block(0,1.22,6.65,1.45,false)
    stack(f,x,11.66,-14.83,3,red)
  }

  // Keep the recreation ground north of the asphalt and both gates open.
  f.box(0,-.075,-7,49,.21,42,'#766f65')
  f.box(-18,.072,8,5.4,.118,4.16,'#cdb17c')
  for(const k of sides){
    const shed=face(f,k*26,-8,-k*pi/2)
    shed.box(0,3.05,0,10,.17,3.89,slate,0,0,.16)
    for(const x of [-4.8,-1.6,1.6,4.8])for(const z of [-1.68,1.68]){
      shed.box(x,1.12,z,.156,3.9,.156,oak)
      shed.block(x,z,.156,.156,false)
    }
    for(let i=0;i<7;i++)f.box(k*21,.07,-25+i*2.34,5.65,.077,1.76,'#59493a')
  }
  for(const line of [[-932,406,-874,424],[-874,424,-888,459],[-891,467,-896,485],
    [-896,485,-954,465],[-932,406,-939,432],[-941,437,-954,465]])wall(...line,1.14,red)
}

export function frideswide(s){
  church()
  vicarage()
  school()
  for(const [a,b,A,B] of [[-875,291,-866,290],[-861,290,-812,287],[-869,300,-872,350],[-872,350,-861,383],[-861,383,-849,367]])wall(a,b,A,B,.92)
  for(const [a,b,h] of [[-867,303,8],[-862,324,9],[-870,343,9],[-864,370,11],[-855,371,12],
    [-844,328,10],[-831,319,8],[-822,306,12],[-819,293,8],[-850,291,8],[-857,297,6],
    [-883,380,10],[-888,355,12],[-896,378,8],[-919,403,9]])tree(s,a,b,h)
}
