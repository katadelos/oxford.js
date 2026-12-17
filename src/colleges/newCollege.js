import {pendant} from '../districts/central/pavement.js'
import {newCollegeLane} from '../districts/central/newCollegeLane.js'
import {holywellBuildings} from './newCollegeHolywell.js'
import {newCollegeGrounds} from './newCollegeGrounds.js'
import * as T from 'three'
import {wykeham as at} from '../survey/eastSurvey.js'
import {world,angle} from '../survey/southRoads.js'
import {crest,lancet,range,tip} from './collegeGothic.js'
import {face,run,arch,iron,wall,pitch,shell,passage,opening,door,surface,stack,
  ash,trim,shadow,stone,lead,slate,cream,oak,pi,sides} from '../districts/central/highSouthStone.js'

// The west gate, the arch under the east range and the garden share a
// sightline. The chapel and the medieval wall have different alignments.
const span=range.bind(null,at),axis=-23.44
const pale='#d4c19e',dark='#a38d6e',grass='#748043',gravel='#b7a385'
function coping(f,w,y){
  f.box(0,y-.14,.074,w,.14,.44,shadow)
  f.box(0,y,.105,w+.122,.19,.54,trim)
  f.box(0,y+.43,0,w,.68,.32,ash)
  f.box(0,y+.79,.04,w+.08,.127,.439,pale)
}
function rooms(f,n,d,h=11.23,r=1.74,c=stone){
  const rear=shell(f,d,h,r,c,lead),step=f.w/n
  for(const side of [f,rear]){
    coping(side,f.w,h)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*step
      opening(side,u,5.92,1.51,1.93,2)
      opening(side,u,h-1.73,1.43,1.66,2,0)
      if(side===f&&i%3===1)stack(f,u+step*.33,h+r-.1,-d*.47,i%2+2,stone)
      if(i%5===2){
        door(side,u,1.35,2.56)
        arch(side,u,2.49,.748,.449,.178,.17)
        side.box(u,2.59,.135,1.27,.41,.085,oak)
        for(const k of sides)side.box(u+k*.427,2.561,.209,.033,.33,.079,iron)
      }else opening(side,u,2.08,1.48,1.74,2)
      for(const y of [2.08,5.92,h-1.73]){
        if(y===2.08&&i%5===2)continue
        for(const k of sides)side.box(u+k*.367,y,.163,.029,1.61,.048,lead)
      }
    }
    side.box(0,7.87,.07,f.w,.17,.26,pale)
    side.box(0,3.69,.062,f.w,.194,.312,trim)
    side.box(0,.43,.071,f.w,.171,.27,stone)
  }
}
// New College, Our Buildings & Gardens, original entrance. Compare the
// court side in Cornell A.D. White 1813.001/5t1k (c.1890–1925): the three
// figures are repeated, but the wings have a crenellated parapet within.
// Niches and folded robes are schematic. The gates stand open for access.
function images(s){
  s.box(0,8.07,.118,7.43,.196,.47,trim)
  for(const k of sides){
    opening(s,k*1.52,5.8,1.35,2.64,2)
    opening(s,k*1.39,9.28,.65,1.96,1,0)
    s.box(k*1.39,9.26,.19,.035,1.91,.05,lead)
    for(const j of sides)s.box(k*1.52+j*.34,5.8,.19,.033,2.61,.044,lead)
  }
  for(const k of [-1,0,1]){
    const u=k*2.62,y=k?9.12:10.01,h=k?2.02:3.79
    s.box(u,8.15+h/2,.145,1.07,h,.31,dark)
    s.box(u,y-.93,.31,1.19,.202,.79,pale)
    s.cyl(u,y-.18,.471,.211,.396,1.21,cream,8)
    s.ball(u,y+.61,.485,.207,.269,.21,pale)
    for(const j of sides){
      s.beam(u+j*.16,y+.31,.52,u+j*.31,y-.07,.57,.147,cream)
      s.beam(u+j*.31,y-.07,.57,u+j*.09,y+.04,.72,.137,pale)
      s.ball(u+j*.09,y+.04,.72,.093,.112,.098,cream)
      s.box(u+j*.49,8.15+h/2,.35,.132,h,.26,pale)
      s.beam(u+j*.49,y+.71,.45,u,y+1.14,.45,.18,trim)
      s.beam(u+j*.087,y-.02,.703,u+j*.22,y-.79,.773,.077,trim)
      if(!k)tip(s,u+j*.431,y+1.09,.571,1.21,.139)
    }
    if(!k){
      s.cyl(u,y+1.52,.41,.18,.77,.84,trim,6)
      tip(s,u,y+1.94,.34,1.53,.208)
      s.cyl(u,y-.998,.35,.582,.19,1.461,trim,6)
    }
  }
}
function gate(x,z,w,d,h,turn,west=false){
  const f=span(x,z,w,turn),r=west?1.98:1.71
  passage(f,d,h,r,2.83,1.11)
  f.box(0,h-.03,-d*.5,w,.19,d,lead)
  for(const s of [f,face(f,0,-d,pi)]){
    coping(s,w,h)
    s.box(0,4.217,.073,w,.158,.39,trim)
    for(const k of sides){
      s.box(k*(w/2-.19),h*.5,.09,.38,h,.32,pale)
      s.box(k*(r+.166),1.39,.11,.124,2.91,.27,stone)
      s.box(k*(r+.29),1.39,.119,.121,2.91,.32,trim)
      s.box(k*(r+.829),.31,.057,1.06,.36,.257,ash)
    }
    arch(s,0,2.83,r+.237,1.275,.146,.173,trim)
    if(west)images(s)
    else{
      for(const k of sides)opening(s,k*w*.224,5.89,1.45,2.27,2)
      opening(s,0,h-1.91,2.72,2.06,4)
    }
  }
  // Ribs and bosses along the through-vault.
  for(let i=0;i<=3;i++){
    const b=face(f,0,-d*i/3)
    arch(b,0,2.83,r,1.11,0,.146,pale)
    b.ball(0,3.871,0,.176,.121,.177,trim)
  }
  for(const z of [-d/6,-5*d/6])pendant(f,0,3.94,z)
  if(!west)return
  for(const k of sides){
    const leaf=face(f,k*(r-.07),-1.21,-k*pi/2)
    for(let j=-4;j<=4;j++){
      const h=3.17+.056*j*k
      leaf.box(.21*j,h/2,0,.204,h,.11,oak)
      for(const y of [.39,1.45,2.92])leaf.ball(.21*j,y,.104,.031,.031,.032,iron)
    }
    for(const y of [.39,1.45,2.92])leaf.box(0,y,.069,1.89,.083,.058,iron)
  }
}
function lodgings(){
  // 25-inch OS, splayed Queen’s Lane return. The Warden's bridge meets
  // the first three metres of the flank wall. Back windows are inferred.
  const f=span(-8.72,-20,7.36,pi)
  shell(f,3.12,9.43,1.54,stone,lead)
  const flank=run(...at(-12.4,-17),...at(-8.18,-5.62))
  shell(flank,3.47,9.43,1.23,stone,lead)
  const infill=span(-7.19,-16.93,4.31,pi)
  shell(infill,9.07,9.43,1.37,stone,lead)
  coping(flank,flank.w,9.43)
  for(let i=0;i<3;i++){
    opening(flank,-1.47+i*2.97,2.03,1.14,1.64,2)
    opening(flank,-1.47+i*2.97,5.53,1.67,2.31,3)
    opening(flank,-1.47+i*2.97,8.23,1.19,1.26,2,0)
  }
  coping(f,7.36,9.43)
  for(const u of [-2.37,1.8]){
    opening(f,u,1.83,1.23,1.79,2)
    opening(f,u,8.18,1.42,1.53,2,0)
  }
  // Projecting window on the right of the gatehouse.
  const bay=face(f,-1.23,.71)
  f.box(-1.23,5.28,.34,4.04,3.25,.74,ash)
  opening(bay,0,5.43,3.68,2.64,6)
  for(const k of sides){
    opening(face(bay,k*2.02,-.35,k*pi/2),0,5.43,.49,2.64,1)
    f.box(-1.23,5.31+k*1.61,.423,4.42,.206,1.023,trim)
    f.beam(-1.23+k*1.63,3.66,.63,-1.23+k*1.63,2.86,0,.266,stone)
  }
  stack(f,-1.23,11.3,-6.12,4)
  const west=span(8,-10.39,18.76,pi/2)
  rooms(west,5,13.27,12.56,1.14)
  const north=span(8,-30.19,6.16,pi/2)
  rooms(north,3,12.58,12.51,1.11)
  // Narrow north return towards the cloister above its east end.
  const returnEnd=face(north,3.08,-6.29,pi/2)
  coping(returnEnd,12.58,12.51)
  for(const u of [-4.73,-1.72,1.44,4.61])opening(returnEnd,u,10.41,1.42,1.92,2)
  const shoulder=face(west,9.38,-6.635,pi/2)
  for(const u of [-5.94,5.94])opening(shoulder,u,10.47,.97,1.53,2,0)
  for(const [side,w] of [[west,18.76],[north,6.16]])crest(side,w,12.39,Math.ceil(w/1.21))
  const link=span(8,-34.77,3,pi/2)
  passage(link,8.2,12.51,1.162,2.16,1.11)
  pitch(link,0,12.51,-4.1,3,8.2,1.11,lead)
  crest(link,3,12.39,3)
  for(const y of [5.92,10.53])opening(link,0,y,1.37,1.95,2)
  // Octagonal staircase cap above the inner facade.
  const stair=span(5.41,-27.84,3)
  stair.cyl(0,14.47,0,1.37,1.37,3.39,stone,8)
  stair.cyl(0,15.97,0,1.54,1.54,.257,trim,8)
  stair.cyl(0,18.17,0,.08,1.55,4.29,slate,8)
  for(let j=0;j<8;j++)stair.beam(1.55*Math.sin(j*pi/4),16.04,1.55*Math.cos(j*pi/4),0,20.31,0,.096,trim)
}
// The chapel lights split into paired cusped heads, with narrow vertical
// tracery above. Cornell view and the college's Great Quad photograph.
// Lead lines, glazing tone and carved details are interpretive.
function light(f,x,y,w,h,n,rise){
  const spring=y+h-rise,r=w/2
  const head=u=>spring+rise*Math.sqrt((1-u)*(1+.59*u))
  const glass=new T.Shape()
  glass.moveTo(x-r,y)
  glass.lineTo(x+r,y)
  for(let i=16;i>=-16;i--)glass.lineTo(x+i*r/16,head(Math.abs(i)/16))
  const panes=new T.Mesh(new T.ShapeGeometry(glass),new T.MeshLambertMaterial({color:'#383739'}))
  panes.position.z=.095
  f.add(panes)
  for(const k of sides){
    f.box(x+k*(r+.08),(y+spring)/2,.167,.206,spring-y,.342,trim)
    for(let i=0;i<12;i++){
      const a=1-(i/12)**2,b=1-((i+1)/12)**2
      f.beam(x+k*(r+.08)*a,head(a),.167,x+k*(r+.08)*b,head(b),.167,.224,trim)
      f.beam(x+k*(r+.24)*a,head(a)+.129,.156,x+k*(r+.24)*b,head(b)+.129,.156,.098,ash)
    }
  }
  f.box(x,y-.105,.156,w+.49,.237,.393,trim)
  const p=w/n
  for(let i=0;i<n;i++){
    const u=x-r+p*i,v=head(Math.abs(2*i/n-1))
    if(i)f.box(u,(v+y)/2,.196,.116,v-y,.159,trim)
    const top=head(Math.abs(2*(i+.5)/n-1))
    f.box(u+p/2,(top+spring)/2-.134,.163,.071,top-spring+.269,.097,ash)
    for(const k of sides){
      f.beam(u+p/2,spring-.217,.196,u+p/2+k*p*.39,spring-.49,.196,.092,trim)
      f.beam(u+p/2+k*p*.39,spring-.49,.196,u+p/2+k*p*.5,spring-.85,.196,.082,trim)
    }
  }
  for(let v=y+.61;v<spring-.12;v+=.608)f.box(x,v,.122,w,.034,.044,iron)
  if(n>3){
    f.box(x,y+(spring-y)*.459,.207,w,.14,.179,trim)
    for(const k of sides)for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6
      f.beam(x+k*r*Math.pow(a,.63),spring+rise*(.98-a),.213,
             x+k*r*Math.pow(b,.63),spring+rise*(.98-b),.213,.118,trim)
    }
  }
}
function buttress(f,u,height){
  for(const [y,Y,d] of [[-.62,3.05,1.77],[3.05,10.92,1.41],[10.92,height,.996]]){
    f.box(u,(Y+y)/2,d/2-.12,.68+d*.21,Y-y,d,stone)
    f.box(u,Y,.5*d-.111,.817+d*.21,.213,d+.211,trim)
    f.box(u,Y+.207,d-.261,.737+d*.21,.177,.571,ash,0,0,.443)
  }
  for(const k of sides)f.box(u+k*.319,height-1.38,.896,.079,2.74,.132,trim)
  tip(f,u,height+.04,.41,4.26,.719)
  f.obstacle(u,.731,1.042,1.62)
}
function chapel(){
  // T-shaped chapel. EA composite DSM shows a continuous east–west
  // ridge at c.21 m, with lower roofs on the arms of the ante-chapel.
  const west=span(-.2,-50.085,27.63,-pi/2)
  const inner=shell(west,14.53,17.85,1.31,pale,lead)
  const choir=span(30.17,-41.7,31.68)
  const north=shell(choir,12.04,17.85,2.98,pale,lead)
  pitch(choir,-23.104,17.85,-6.02,14.529,12.04,2.98,lead,pale)
  for(const side of [choir,north]){
    coping(side,31.68,17.81)
    for(let i=-2;i<=2;i++)light(side,i*6.27,3.04,4.29,13.51,4,2.97)
    for(let i=-3;i<=2;i++)buttress(side,(i+.5)*6.27,17.96)
    for(const h of [2.87,17.19])side.box(0,h,.091,31.67,.192,.324,ash)
  }
  for(const side of [span(7.065,-36.27,14.53),span(7.065,-63.9,14.53,pi)]){
    light(side,0,3.15,7.63,13.01,6,3.31)
    coping(side,14.53,17.8)
    for(const k of sides)buttress(side,k*5.84,18.31)
  }
  // Three great lights over the cloister, with single returns into court.
  coping(west,27.63,17.81)
  light(west,2.34,8.02,8.66,8.79,7,3.02)
  for(const u of [-7.46,10.08])light(west,u,8.28,4.43,8.16,4,2.32)
  for(const u of [-13.16,-3.69,7.68,13.15])buttress(west,u,18.22)
  for(const u of [-11.09,8.28]){
    light(inner,u,3.14,3.69,13.12,4,2.39)
    buttress(inner,u<0?-13.19:13.19,18.06)
  }
  light(inner,11.68,3.14,2.47,13.12,2,1.93)
  coping(inner,27.63,17.81)
}
function greatQuad(g){
  wall(...at(-8.18,-5.62),...at(-2.63,6.15),4.03)
  wall(...at(-2.63,6.15),...at(43.61,6.48),3.71)
  wall(...at(43.61,6.48),...at(81.04,3.68),3.2)
  lodgings()
  gate(-4.53,axis,7.34,12.62,14.61,-pi/2,true)
  const south=span(38.16,-4.31,62.51,pi)
  rooms(south,16,7.62)
  rooms(span(61.34,-13.09,13.82,-pi/2),3,8.25)
  rooms(span(61.34,-34.94,16.27,-pi/2),4,8.25)
  gate(61.34,axis,6.95,8.25,12.87,-pi/2)
  chapel()
  // Hall above the undercroft and the projecting Muniment Tower.
  const hall=span(59.73,-41.51,27.81)
  const rear=shell(hall,13.59,17.24,2.73,pale,lead)
  for(const side of [hall,rear]){
    coping(side,27.81,17.17)
    side.box(0,5.52,.131,27.81,.239,.381,ash)
    for(let i=-2;i<=2;i++){
      const u=i*5.51
      if(side===hall&&i===1)continue
      light(side,u,6.24,2.73,9.12,3,1.69)
      opening(side,u,2.45,1.47,1.96,2)
      side.box(u-2.75,8.18,.35,.78,18.09,.95,ash)
      for(const y of [5.41,11.56,17.16])side.box(u-2.75,y,.35,.89,.241,1.21,trim)
    }
  }
  const turret=span(64.98,-36.33,7.84)
  turret.box(0,9.61,-3.47,7.84,21.52,6.94,pale)
  turret.block(0,-3.47,7.84,6.94)
  for(let i=0;i<4;i++){
    const a=i*pi/2,f=face(turret,3.92*Math.sin(a),-3.47+3.47*Math.cos(a),a)
    crest(f,i%2?6.94:7.84,20.24,5)
    lancet(f,0,15.39,1.33,2.73,2,.51,true)
    if(i!==2){
      for(const y of [4.07,9.18,14.22])f.box(0,y,.12,i%2?6.94:7.84,.228,.481,trim)
      for(const y of [6.57,11.88])opening(f,0,y,1.34,2.39,2)
    }
    if(i===3)door(f,0,1.84,3.32)
    tip(f,i%2?3.11:3.44,21.36,0,3.61,.56)
  }
  // Sample the same grade on both sides of the turf edge. The long
  // triangles of a simple disc would cut through the sloping gravel.
  const [x,z]=world(...at(34.52,axis))
  function court(geometry,y,color){
    const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color}))
    geometry.rotateX(-pi/2)
    mesh.position.set(x,y,z)
    mesh.rotation.y=-angle-at.bearing
    mesh.receiveShadow=true
    g.add(mesh)
  }
  court(new T.PlaneGeometry(55.21,39.16,36,26),.06,gravel)
  court(new T.RingGeometry(0,1,80,13).scale(19.95,13.99,1),.106,grass)
  for(const x of [8.52,60.82])surface(g,...at(x,axis),1.21,37.29,at.bearing,.077,'#c5b797')
}
export function newCollege(g){
  newCollegeLane(g)
  greatQuad(g)
  newCollegeGrounds(g)
  holywellBuildings(g)
}
