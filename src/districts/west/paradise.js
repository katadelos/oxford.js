import {run,face,pitch,arch,stack,sash,opening,door,wall,iron,slate,oak,stone,pane,cream,brick,pi,sides} from '../central/highSouthStone.js'
import {masonry} from './castle.js'
import {tree} from '../../landscape/trees.js'

const wash='#dac7a3',tile='#794936',tar='#352b28',paint='#364339',chalk='#e6d9bd'
function casement(f,x,y,w,h,n,rows=4,glazing=tar){
  f.box(x,y,.015,w,h,.04,pane)
  for(const k of sides){
    f.box(x+k*w/2,y,.047,.085,h+.14,.118,tar)
    f.box(x,y+k*h/2,.058,w+.19,.103,.165,tar)
  }
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,.052,.058,h,.092,glazing)
  for(let i=1;i<rows;i++)f.box(x,y+h*(i/rows-.5),.044,w,.027,.032,glazing)
  f.box(x,y-h/2-.086,.078,w+.26,.078,.25,stone)
}

function barDoor(p,x){
  const f=face(p,x,0)
  f.box(0,.078,.09,1.08,.161,.47,stone)
  f.box(0,1.15,-.112,.91,2.06,.109,'#241e1b')
  for(const k of sides){
    f.box(k*.49,1.15,-.051,.092,2.14,.24,tar)
    for(const y of [.59,1.54])f.box(k*.203,y,-.034,.322,.746,.055,oak)
  }
  f.box(0,2.24,.021,1.19,.13,.19,tar)
  f.ball(.32,1.07,.06,.079,.079,.1,'#b59357')
}

// No. 20, about 1905. Museum of Oxford City Stories 920, image 2
// (probably early 1900s), looking SE. Compare image 1 and Street View
// OAgiPmwsm4monl63sgQ-Ag (Sept 2024), 6R4t4FULSTawM1u04hkMEA (Mar 2026).
// NHLE 1111745: the jetty faces NORTH. The west wall has two successive
// gables, rubble under the render and a much lower wall to the yard.
// EA 1 m DSM/DTM at the corner gives ~8 m to the ridge. OS 25-inch PH
// outline takes precedence over the modern mesh. Colours and lettering inferred.
export function jollyFarmers(){
  const p=run(2.08,461.13,-6.62,460.93)
  const w=p.w,h=5.34,d=5.18
  // The bar is recessed behind the bressummer. Two separate thresholds
  // break the ground floor, with a narrower central light between them.
  for(const [l,r,col] of [[-w/2,-2.01,tar],[-1.03,.42,'#63503f'],[1.4,w/2,'#493931']]){
    p.box((l+r)/2,.8,-d/2,r-l,3.28,d,col)
    p.box((l+r)/2,.215,.011,r-l,.36,.07,tar)
  }
  for(const x of [-1.52,.91])p.box(x,.79,-d/2-.15,.98,3.27,d-.3,tar)
  p.block(0,-d/2,w,d)
  for(const x of [-1.52,.91])barDoor(p,x)
  casement(p,-3.21,1.35,1.94,1.21,4)
  casement(p,-.33,1.45,.87,1.14,2)
  casement(p,2.65,1.4,1.47,1.27,3)
  p.box(-3.17,2.08,.11,2.35,.081,.32,oak)
  p.box(0,2.47,-2.39,w+.037,.245,5.74,tar)
  p.box(-2.62,2.41,.483,3.44,.378,.106,oak)
  p.sign('JOLLY  FARMERS',-2.62,2.41,.541,3.39,.344,tar,'#ffe9b6')
  p.box(0,(h+2.58)/2,-2.39,w,h-2.58,5.58,wash)
  // Steep cross roofs, set either side of a deep valley. The left
  // head and sill project a little further than the right.
  // Tuck the front slope inside the cheeks of the cross gables.
  const angle=Math.atan2(2.53,2.83),slope=Math.hypot(2.53,2.83)
  p.box(0,h+1.265,-3.825,w+.14,.146,slope+.15,'#654436',0,0,-angle)
  p.box(0,h+1.265,-.995,w-.05,.146,slope+.15,'#76503d',0,0,angle)
  p.box(0,h+2.53,-2.41,w+.16,.16,.178,tile)
  for(const k of sides)p.gable(k*(w/2-.086),h,-2.41,.18,2.53,5.66,wash)
  for(const [x,span,rise,z] of [[-2.78,3.15,2.39,.59],[2.92,2.86,2.59,.48]]){
    const f=face(p,x,z)
    f.box(0,3.96,-.12,span,2.76,.24,wash)
    pitch(face(f,0,-1.68,pi/2),0,h,0,3.49,span,rise,tile,wash)
    for(const k of sides)f.beam(k*(span/2+.03),h-.07,.115,0,h+rise+.07,.115,.115,tar)
    casement(f,0,4.02,1.34,1.23,3)
    f.box(0,3.27,.062,1.66,.132,.31,oak)
    const attic=face(f,0,.066)
    casement(attic,0,6.12,1.02,.81,3,3)
    attic.box(0,6.64,.09,1.33,.117,.23,oak)
  }
  const centre=face(p,0,.405)
  casement(centre,-.58,4.47,.91,1.28,2)
  centre.box(0,h,.026,2.8,.112,.21,iron)
  // Bracket lamp above the return, visible in the early photograph.
  p.box(3.99,3.4,.811,.062,.068,.86,iron)
  p.beam(3.99,3.04,.48,3.99,3.4,1.12,.048,iron)
  p.cyl(3.99,3.09,1.16,.193,.131,.4,{gas:'#f8d593'},4)
  p.cyl(3.99,3.37,1.16,.045,.25,.177,iron,4)
  for(const k of sides)p.beam(3.99+k*.136,2.88,1.16,3.99+k*.192,3.29,1.16,.03,iron)
  for(const x of [-4.24,4.23])p.cyl(x,2.68,.54,.055,.055,5.36,iron,8)
  stack(p,-1.64,7.69,-2.43,3,'#884b36')
  stack(p,4.02,7.71,-2.42,2,'#844b39')
  // West return and rear range step round the splay into Paradise Square.
  const side=face(p,w/2,-2.59,pi/2)
  masonry(side,0,.66,-.09,5.17,3.52,.27,'#9f8968')
  casement(face(side,0,.05),1.31,3.05,.48,.68,2,2)
  side.cyl(.24,3.88,.094,.072,.072,7.73,iron,8)
  side.box(-.63,1.35,.064,1.64,1.99,.057,'#49362b')
  side.box(-.63,1.35,.096,1.43,1.8,.036,'#b79d72')
  side.sign('ALES',-.63,1.93,.121,1.1,.32,'#b79d72',tar)
  side.box(-.63,1.14,.135,.41,.65,.045,'#68402d')
  for(const y of [.79,1.46])side.box(-.63,y,.14,.47,.068,.052,tar)
  side.box(-.63,1.56,.141,.39,.144,.056,cream)
  side.sign('STOUT',-.63,.59,.13,1.22,.224,'#b79d72',tar)
  const rear=run(-7.52,466.45,-8.34,470.32)
  masonry(rear,0,.78,-3.77,rear.w,3.85,7.54,'#b49b7b')
  rear.box(0,3.83,-3.77,rear.w,2.18,7.54,wash)
  rear.block(0,-3.77,rear.w,7.54)
  pitch(face(rear,0,-3.77,pi/2),0,4.92,0,7.6,rear.w,1.83,tile,wash)
  casement(rear,.14,3.68,.68,.87,2,3)
  rear.cyl(-1.81,2.5,.09,.072,.072,5.03,iron,8)
  // The lower range reaches the old yard entrance behind the return.
  const outhouse=house(-2.94,471.88,-3.28,473.89,2.13,2.43,.94,brick)
  door(outhouse,0,.82,1.94,oak)
  const yard=run(-8.33,470.3,-10.62,481.3)
  masonry(yard,0,.92,0,yard.w,3.18,.35,'#98533b',0,'brick')
  yard.block(0,0,yard.w,.35)
  yard.box(0,2.56,0,yard.w+.1,.15,.45,tile)
  door(yard,-2.8,1.05,2.29,paint)
  for(const [a,b,A,B] of [[-10.62,481.3,-9.98,485.1],[-9.98,485.1,-7.74,488.03],[-7.74,488.03,-3.06,489.98]])wall(a,b,A,B,2.18,brick)
}

// No. 21 Greyfriars (NHLE 1369431). The three-storey blocks flank a
// walled forecourt. Keep the two garden entrances and avoid bringing the
// later link up to the eaves. Street View kdvmW5vN07tEDiITO12Jhw and
// RVfQSX7VCgvZJwvNIRmzPA, Sept 2024. Rear lights are inferred.
function house(a,b,A,B,d,h,r,c,roof=tile){
  const f=run(a,b,A,B)
  masonry(f,0,h/2-.57,-d/2,f.w,h+1.14,d,c,0,c===brick?'brick':'rubble')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  f.box(0,h-.06,.047,f.w+.13,.119,.19,iron)
  f.cyl(-f.w/2+.126,h*.5,.082,.058,.058,h,iron,7)
  return f
}
function portal(f){
  door(f,0,1.12,2.42,paint)
  for(const k of sides){
    f.box(k*.82,1.39,.18,.227,2.89,.325,chalk)
    f.box(k*.82,2.72,.19,.342,.215,.395,chalk)
  }
  arch(f,0,2.19,.72,.39,.327,.182,chalk)
  f.box(0,2.92,.191,2.21,.19,.51,chalk)
  f.box(0,3.19,.132,1.51,.39,.31,chalk)
  arch(f,0,3.23,.739,.6,.18,.21,chalk)
  f.cyl(0,3.32,.2,.5,.5,.17,chalk,24,0,pi/2)
  f.cyl(0,3.32,.297,.334,.334,.04,stone,24,0,pi/2)
  for(let i=0;i<8;i++)f.ball(.215*Math.cos(i*pi/4),3.32+.215*Math.sin(i*pi/4),.343,.126,.119,.09,chalk)
}
function greyfriars(s){
  const link=house(8.71,461.28,2.19,461.14,6.01,7.91,2.38,'#c9b990')
  for(const x of [-1.55,1.58])for(const y of [4.13,6.82])sash(link,x,y,1.15,1.28)
  sash(link,1.33,1.55,1.08,1.38)
  link.box(0,.22,.02,link.w,.38,.05,tar)
  const west=house(20.29,461.15,8.83,461.28,7.27,8.14,2.82,'#d4c49f')
  for(const y of [4.21,6.85])for(const x of [-3.91,-.65,2.98])sash(west,x,y,1.28,1.42)
  opening(west,2.9,1.71,.68,.71,2,2,cream)
  stack(west,4.83,10.58,-3.69,4,brick)
  const east=house(38.83,459.45,33.19,458.72,11.58,7.95,2.84,'#d8b879')
  for(const [x,y] of [[-1.3,1.66],[1.43,1.66],[1.43,4.46],[-1.3,6.91]])sash(east,x,y,1.11,1.42)
  const garden=face(east,east.w/2,-5.58,pi/2)
  portal(garden)
  for(const x of [-3.61,3.55])for(const y of [1.68,4.38,6.92])sash(garden,x,y,1.2,1.5)
  stack(east,-1.48,10.17,-6.59,4,brick)
  const gate=wall(33.09,459.22,20.31,461.18,3.01,'#d3c09c')
  portal(face(gate,-4.86,.22))
  door(face(gate,5.12,.216),0,.87,2.12,oak)
  wall(19.21,469.1,20.34,461.13,2.32,stone)
  wall(20.29,469.2,31.42,470.78,2.17,stone)
  tree(s,26.45,465.2,7.6)
  paradiseHouse()
}

// Paradise House, H.G.W. Drinkwater 1892. Oxford Heritage Walks 5,
// ch.5 n.241. Castle Tavern photographs (OpenTable 84559081 east and
// 86795698-1 corner) give the framing, basement and recessed entrance.
// OS PH range, EA surface 9–10 m with stacks to 11 m. Omit the modern
// terrace, signs and lamps. Glazing, lettering and porch lamps are inferred.
function paradiseHouse(){
  const p=run(45.11,460.18,38.94,459.16),w=p.w,d=13.1,h=6.44
  const dark='#302729',plaster='#e2d4b9',red='#9f563a'
  // Two returns enclose the lobby under the projecting corner.
  for(const [x,z,width,depth] of [[.77,-d/2,w-1.54,d],[-w/2+.77,-d/2-.77,1.54,d-1.54]]){
    masonry(p,x,.06,z,width,2.78,depth,red,0,'brick')
    p.box(x,2.49,z,width,2.08,depth,plaster)
    p.block(x,z,width,depth)
  }
  const lobby=face(p,-w/2+.77,-.77,-pi/4)
  lobby.box(0,1.64,0,2.17,3.85,.11,dark)
  door(face(lobby,0,.08),0,1.17,2.49,paint)
  for(const k of sides){
    lobby.box(k*.97,1.43,.095,.18,4.11,.24,dark)
    lobby.beam(k*.93,2.65,.19,k*.27,3.38,.19,.14,dark)
    lobby.cyl(k*.89,2.29,.33,.137,.096,.33,{gas:'#ffd58a'},4)
    lobby.cyl(k*.89,2.52,.33,.033,.188,.14,iron,4)
  }
  opening(lobby,0,2.91,1.12,.44,3,0,cream)
  for(let i=0;i<3;i++)lobby.box(0,.04+i*.086,.45-i*.15,1.56,.16,.36,stone)
  p.box(0,4.97,-d/2,w,2.98,d,plaster)
  pitch(face(p,0,-d/2,pi/2),0,h,0,d,w,2.84,tile,plaster)
  const east=face(p,-w/2,-d/2,-pi/2)
  function frame(f,width,corner){
    const cut=corner*1.54
    for(const y of [1.39,3.33])f.box(-cut/2,y,.067,width-1.54,.17,.16,dark)
    for(let i=0;i<=8;i++)f.box(-cut/2+(i/8-.5)*(width-1.54),2.37,.043,.089,1.87,.117,dark)
    for(const y of [3.54,4.38,6.41])f.box(0,y,.086,width+.04,.141,.21,dark)
    const n=Math.round(width/.49)
    for(let i=0;i<=n;i++){
      const x=width*(i/n-.5)
      f.box(x,4.96,.046,.104,2.96,.121,dark)
      if(i%2===0)f.beam(x,3.23,.02,x,3.52,.34,.107,dark)
    }
    f.box(corner*(width/2-.86),2.99,.082,.164,1.86,.206,dark,0,corner*-.81)
  }
  frame(p,w,-1)
  frame(east,d,1)
  const bar=(f,x,y,width,height,n)=>casement(face(f,x,.13),0,y,width,height,n,4,chalk)
  for(const x of [-.59,1.66])bar(p,x,2.21,.96,1.21,3)
  for(const x of [-5.39,-3.08,-.21,3.67])bar(east,x,2.21,1.05,1.21,3)
  for(const x of [-5.39,-3.08])bar(east,x,.66,1.03,.46,4)
  bar(east,-.64,5.33,1.46,1.32,4)
  // Close-studded cross gable with a two-tier oriel above the bar.
  function gable(f,width,rise){
    for(let i=-4;i<=4;i++){
      const top=rise*(1-Math.abs(i)/5)
      f.box(i*width/10,h+top/2,.084,.126,top,.18,dark)
    }
    for(const k of sides){
      f.beam(k*width/2,h,.15,0,h+rise,.15,.181,dark)
      f.beam(k*.82,h+rise*.63,.15,0,h+rise*.29,.15,.11,dark)
    }
    f.box(0,h+rise*.29,.118,width*.71,.14,.23,dark)
  }
  gable(p,w,2.84)
  bar(p,1.54,5.33,2,1.56,4)
  const bay=face(east,4.25,.36)
  bay.box(0,4.97,-.33,4.55,2.98,.66,plaster)
  pitch(face(bay,0,-1.81,pi/2),0,h,0,3.75,4.55,2.72,tile,plaster)
  gable(bay,4.55,2.72)
  for(const y of [3.55,4.39,6.39])bay.box(0,y,.047,4.61,.15,.191,dark)
  for(let i=-5;i<=5;i++){
    bay.box(i*.439,4.97,.046,.112,2.89,.139,dark)
    bay.beam(i*.439,3.17,-.39,i*.439,3.54,.08,.117,dark)
  }
  bar(bay,0,5.38,2.33,1.66,6)
  for(const z of [-3.95,-10.85])stack(p,.29,9.17,z,3,red)
  stack(p,-2.34,8.73,-4.67,2,red)
  east.cyl(1.88,3.26,.19,.072,.072,6.67,iron,8)
  east.box(-3.93,5.51,.198,3.87,.75,.18,paint)
  east.sign('PARADISE  HOUSE',-3.93,5.51,.297,3.67,.57,paint,chalk)
}

// OS 25-inch Baths. First-edition layout in Hassall et al., Oxoniensia
// 49 (1984), p.274 fig.62 has an open garden here. Adopt the later plan.
// Roof lanterns, masonry, service buildings and the garden wall are inferred.
function baths(){
  const f=house(3.16,468.48,-1.59,490.1,6.27,4.48,1.94,brick,slate)
  for(const k of sides){
    const side=face(f,0,k<0?-6.27:0,k<0?pi:0)
    for(let i=-3;i<=3;i++){
      opening(side,i*3.03,3.05,1.46,.91,4,2,cream)
      side.box(i*3.03+1.39,2.07,.07,.283,4.62,.2,brick)
    }
  }
  f.box(0,6.41,-3.14,14.74,1.21,1.73,pane)
  for(let i=-10;i<=10;i++)for(const k of sides)f.box(i*.72,6.54,-3.14+k*.89,.08,.96,.085,iron)
  pitch(f,0,7,-3.14,14.95,2.01,.43,slate,brick)
  const entrance=face(f,f.w/2,-3.14,pi/2)
  door(entrance,0,1.37,2.42,paint)
  entrance.sign('B A T H S',0,3.12,.155,2.56,.46,paint,cream)
  const store=house(31,474.88,12.89,471.86,7.12,3.14,1.72,brick,slate)
  for(let i=-2;i<=2;i++)opening(store,i*3.42,1.81,1.43,1.22,3,1,cream)
  house(35.34,478.34,32.75,491.49,4.34,3.57,1.43,brick)
  wall(5.02,491.62,32.4,495.8,1.98,brick)
  wall(39.5,475.34,36.13,495.72,2.13,brick)
}

// South bank of the turn towards Swan Bridge. The passage into the
// narrow court is kept between the two ranges, as in the OS town plan.
function court(s){
  const bend=house(-27.92,453.77,-41.52,444.08,7.17,5.64,2.38,'#c3ae8d',slate)
  for(let i=0;i<3;i++){
    const f=face(bend,(i-1)*5.86,0)
    sash(f,-1.23,1.44,1.09,1.33)
    door(f,1.18,1.06,2.24,i?paint:tar)
    sash(f,-.87,4.18,1.17,1.31)
    stack(f,1.99,7.77,-3.71,2,brick)
  }
  const wing=house(-46.42,449.73,-53.95,457.68,4.76,4.32,2.13,brick)
  for(const x of [-4.2,0,4.2])opening(wing,x,2.23,1.42,1.58,3,2,cream)
  const lane=house(-20.46,456.94,-30.26,463.9,4.96,5.31,2.21,'#a99a80',slate)
  for(const x of [-3.88,.3,4.1]){
    sash(lane,x,4.04,1.08,1.34)
    door(lane,x-.7,.92,2.3,oak)
    sash(lane,x+.81,1.49,1.05,1.2)
  }
  stack(lane,3.02,7.24,-2.3,3,brick)
  const corner=face(lane,-lane.w/2,-2.48,-pi/2)
  sash(corner,0,3.96,1.07,1.28)
  opening(corner,.34,1.34,.93,1.04,3,4,cream)
  const square=house(-18.79,489.17,-16.89,471.17,6.51,5.67,2.21,brick,slate)
  for(let i=0;i<4;i++){
    const f=face(square,(i-1.5)*4.63,0)
    door(f,1.11,1,2.24,paint)
    sash(f,-.82,1.49,1.12,1.36)
    sash(f,-.82,4.18,1.12,1.36)
    if(i%2)stack(f,-2.16,7.5,-3.32,2,brick)
  }
  // Shallow service ranges on the backs of the Castle Ditch plots.
  const bake=house(6.09,441.67,5.89,447.07,2.79,3.28,1.56,brick,slate)
  door(bake,0,.98,2.29,oak)
  house(15.31,445.97,15.47,440.95,3.58,3.14,1.53,brick)
  house(19.72,444.34,19.67,440.41,2.74,2.88,1.29,stone)
  for(const [a,b,A,B] of [[6.2,441.8,6.14,447.29],[9.58,441.56,9.45,447.32],
    [22.9,439.28,23.1,448.34],[25.51,437.59,26.44,445.14],[30.13,434.69,31.62,439.55],
    [35.74,431.78,38.71,437.49],[39.85,429.46,43.11,436.38]])wall(a,b,A,B,1.72,stone)
  const river=house(-42.48,443.17,-61.41,431.32,5.07,4.95,1.91,brick,slate)
  for(let i=-2;i<=2;i++){
    const f=face(river,i*4.42,0)
    door(f,1.02,.96,2.29,paint)
    sash(f,-.85,1.46,1.06,1.27)
    sash(f,-.68,3.79,1.07,1.16)
    if(i%2===0)stack(f,-1.57,6.54,-2.47,2,brick)
  }
  // Close the court on the mill-stream side. The short washhouse
  // and the brick partitions follow the OS property's dog-leg.
  const laundry=house(-55.37,458.58,-56.36,455.81,6.71,2.75,1.21,brick)
  opening(laundry,0,1.65,1.21,.88,3,2,cream)
  wall(-52.7,458.94,-50.91,463.76,1.61,stone)
  wall(-50.91,463.76,-57.31,469.18,1.61,stone)
  wall(-57.31,469.18,-57.49,477.98,1.64,brick)
  wall(-36.9,453.23,-30.94,460.32,1.72,brick)
  tree(s,-42.2,464.1,6.37)
}

export function paradise(s){
  jollyFarmers()
  greyfriars(s)
  baths()
  court(s)
}
