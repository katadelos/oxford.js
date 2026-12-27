import * as T from 'three'
import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,pasture} from '../../landscape/cover.js'
import {run,face,pitch,opening,door,sash,stack,slate,trim,pi,sides,oak,iron} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {barn,boundary,dormer,house,inn,rubble,lime,stoneSlate,thatch,tile,brick} from './wolvercotHouses.js'

const glass='#364046',dress='#d7c5a4'
export function lancet(f,x,y,r,h,louvres=false){
  f.box(x,y+h/2,.028,2*r,h,.066,glass)
  f.gable(x,y+h,.028,.069,1.32*r,2*r,glass,pi/2)
  for(const k of sides){
    f.box(x+k*(r+.061),y+h/2,.05,.122,h,.147,dress)
    f.beam(x+k*(r+.061),y+h,.05,x,y+h+1.48*r,.05,.144,dress)
  }
  f.box(x,y-.09,.064,r*2+.34,.18,.29,trim)
  if(louvres){
    for(let i=.12;i<h;i+=.22)f.box(x,y+i,.088,r*2,.098,.094,oak)
  }else{
    f.box(x,y+h/2,.07,.04,h,.036,'#726954')
    for(let j=.43;j<h;j+=.47)f.box(x,y+j,.07,r*2,.031,.042,'#726954')
  }
}

export function westTower(f,w,h){
  masonry(f,0,h/2-1,0,w,h+2,w,rubble)
  f.block(0,0,w,w)
  for(const y of [.38,h*.59,h-.76])f.box(0,y,0,w+.31,.22,w+.31,dress)
  for(let i=0;i<4;i++){
    const a=i*pi/2,g=face(f,w/2*Math.sin(a),w/2*Math.cos(a),a)
    for(let j=-2;j<=2;j++)g.box(j*(w-.76)/4,h+.32,0,.78,.65,.46,dress)
    for(const k of sides){
      lancet(g,k*.43,h-3.64,.337,1.67,true)
      for(let j=0;j<3;j++){
        const d=.56-.15*j
        masonry(g,k*(w/2-.51),j*h*.22+h*.11-.4,d/2,.81,h*.22+.8,d,rubble)
        g.box(k*(w/2-.51),(j+1)*h*.22,d/2,.92,.18,d+.11,dress,0,0,.24)
      }
    }
    if(i===3){
      door(g,0,1.48,2.56)
      for(let j=-1;j<=1;j++)lancet(g,j*.66,3.75,.26,1.92)
    }
  }
}

// Geometrical tracery and recessed paired lights. The cover of Oxford
// Archaeology WOLVSP09 (Dec 2009) shows the south face, hood moulds,
// belfry, nave and porch. Omit the later war memorial and parish rooms.
function hood(f,x,y,r,rise,z,w,c=dress){
  for(const k of sides){
    let X=x+k*r,Y=y
    for(let i=1;i<=6;i++){
      const t=i/6,u=x+k*r*(1-t*t),v=y+rise*(1.38*t-.38*t*t)
      f.beam(X,Y,z,u,v,z,w,c)
      X=u
      Y=v
    }
  }
}

function roundel(f,x,y,r,foils=0){
  f.cyl(x,y,.068,r+.1,r+.1,.17,dress,16,0,pi/2)
  f.cyl(x,y,.158,r,r,.036,glass,16,0,pi/2)
  for(let i=0;i<foils;i++){
    const a=2*pi*i/foils
    f.ball(x+r*Math.cos(a),y+r*Math.sin(a),.184,r*.214,r*.214,.048,dress)
  }
}

function pairedLights(f,x,sill,h,r,foils=0,bells=false){
  const y=sill+h
  for(const k of sides){
    const X=x+k*r*.5
    lancet(f,X,sill,r*.429,h,bells)
    hood(f,X,y,.46*r,.65*r,.135,.087)
    f.box(x+k*(r+.07),sill+h/2,.089,.14,h,.22,dress)
    f.box(x+k*(r+.16),y,.129,.29,.139,.23,dress)
  }
  roundel(f,x,y+.86*r,r*.413,foils)
  hood(f,x,y,r+.052,1.64*r,.116,.16)
  hood(f,x,y,r+.177,1.81*r,.152,.061,trim)
}

// Taunt CC51/00425 (1905) catalogue notes ivy on the west face.
// WOLVSP09 fig. 2 shows diagonal buttresses and the path round them.
function peterTower(f){
  const w=5.64,h=12.86
  masonry(f,0,h/2-1,0,w,h+2,w,rubble)
  f.block(0,0,w,w)
  for(const y of [.41,3.51,8.51,12.1])f.box(0,y,0,w+.28,.18,w+.28,dress)
  for(let i=0;i<4;i++){
    const a=i*pi/2,g=face(f,w/2*Math.sin(a),w/2*Math.cos(a),a)
    for(let j=-2;j<=2;j++){
      const x=j*(w-.93)/4
      g.box(x,h+.2,-.21,.89,.41,.44,rubble)
      g.box(x,h+.46,-.21,.97,.12,.52,dress)
    }
    pairedLights(g,0,9.15,1.39,.64,4,true)
    if(i===0){
      g.box(0,7.81,.048,.51,.88,.13,dress)
      g.box(0,7.81,.12,.28,.63,.051,glass)
    }
    if(i!==3)continue
    door(g,0,1.48,2.49)
    g.box(0,2.84,.14,2.32,.16,.31,dress)
    for(const k of sides){
      g.box(k*1.03,1.27,.086,.22,2.96,.24,dress)
      const pier=face(g,k*2.55,-.27,k*pi/4)
      for(let j=0;j<3;j++){
        const d=1.21-j*.24
        masonry(pier,0,2.07*j+.61,d/2,.82,2.9,d,rubble)
        pier.box(0,2.07*(j+1),d/2,.96,.257,d+.14,dress,0,0,.33)
      }
      pier.obstacle(0,.5,.82,1.21)
      for(let j=0;j<12;j++){
        const x=k*(1.68+.35*Math.sin(j*1.7))
        g.ball(x,1.15+j*.52,.11,.51,.86,.27,j%3?'#485031':'#565c32')
      }
    }
    for(let j=-1;j<=1;j++)lancet(g,j*.67,3.72,.267,2.36-Math.abs(j)*.22)
    hood(g,0,5.74,1.11,1.24,.16,.157)
  }
}

function cross(f,x,y,z,h,c){
  f.box(x,y+h/2,z,.098,h,.098,c)
  f.box(x,y+h*.68,z,h*.61,.092,.102,c)
  f.box(x,y+.054,z,.21,.138,.22,c)
}

function southPorch(f){
  // Free passage between the side walls, with the oak doors set back
  // against the nave. Front jambs and three orders of the arch.
  const d=3.17,r=1.02,spring=2.19,rise=1.21
  for(const k of sides){
    masonry(f,k*1.68,.96,-d/2,.66,4.24,d,rubble)
    f.block(k*1.68,-d/2,.66,d)
    masonry(f,k*1.52,.53,-.25,1,3.41,.51,rubble)
    f.obstacle(k*1.52,-.25,1,.51)
    masonry(f,k*1.73,.38,.27,.57,2.81,.55,rubble)
    f.box(k*1.73,1.99,.28,.69,.31,.91,dress,0,0,.55)
    f.box(k*1.23,spring,.13,.56,.17,.46,dress)
  }
  const section=new T.Shape()
  section.moveTo(-2.02,3.03)
  section.lineTo(0,5.74)
  section.lineTo(2.02,3.03)
  section.lineTo(2.02,spring)
  section.lineTo(r,spring)
  section.quadraticCurveTo(r,spring+.8,0,spring+rise)
  section.quadraticCurveTo(-r,spring+.8,-r,spring)
  section.lineTo(-2.02,spring)
  section.closePath()
  const arch=new T.Mesh(new T.ExtrudeGeometry(section,{depth:.53,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:rubble}))
  arch.position.z=-.52
  arch.receiveShadow=arch.castShadow=true
  f.add(arch)
  for(let i=0;i<3;i++){
    const x=r+.04+i*.123,z=.052+i*.06
    for(const k of sides)f.box(k*x,.89,z,.102,2.67,.16,dress)
    hood(f,0,spring,x,rise+i*.152,z,.122,i===1?'#aa987b':dress)
  }
  const roof=face(f,0,-d/2,pi/2)
  for(const k of sides){
    f.beam(0,5.79,.065,k*2.1,3.01,.065,.2,dress)
    roof.box(0,4.405,k*1.012,3.44,.17,3.54,stoneSlate,0,0,k*.92)
  }
  roof.box(0,5.77,0,3.54,.16,.16,dress)
  const entry=face(f,0,-d)
  door(entry,0,1.78,2.54)
  entry.gable(0,2.6,.081,.146,.92,1.87,oak,pi/2)
  hood(entry,0,2.51,1.03,1.17,.19,.168)
  roundel(f,0,4.37,.21,4)
  cross(f,0,5.77,0,.7,dress)
}

// c.1910. NHLE 1047300, St Peter's. Two-stage medieval west tower,
// 1860 nave, south porch, wide north aisle and Walter chapel. NLS OS
// SP 496 098 and Earth from SE, EA 1 m DSM ridges ~10 m, tower ~13 m.
// Individual glass patterns and memorials are conjectural.
function stPeter(g){
  const f=run(-1327.1,-3322.2,-1310.1,-3334.2)
  const hall=(x,z,w,d,h,r)=>{
    masonry(f,x,h/2-1.3,z-d/2,w,h+2.6,d,rubble)
    f.block(x,z-d/2,w,d)
    pitch(f,x,h,z-d/2,w,d,r,stoneSlate,rubble)
    f.box(x,h-.18,z-d/2,w+.29,.22,d+.29,dress)
  }
  hall(0,0,17,7.7,5.93,4.1)
  hall(12.9,-.57,8.9,6.55,5.31,3.03)
  hall(.23,-7.6,16.5,5.4,4.95,2.44)
  hall(10.73,-7.05,4.55,4.53,4.49,2.07)
  peterTower(face(f,-11.31,-3.94))
  cross(face(f,8.46,-3.85,pi/2),0,10.11,0,.89,iron)
  cross(face(f,17.32,-3.85,pi/2),0,8.42,0,.8,iron)
  for(const [x,z,h] of [[8.46,3.85,10.03],[17.32,3.275,8.34]]){
    for(const k of sides)f.beam(x,h,-3.85,x,x>10?5.31:5.93,-3.85+k*z,.218,dress)
  }
  pairedLights(f,-6.41,1.51,2.07,.93)
  pairedLights(f,1.6,1.52,2.06,.93)
  lancet(f,5.67,1.53,.46,2.74)
  for(const x of [10.42,14.68])pairedLights(face(f,x,-.57),0,1.54,1.88,.81)
  for(const x of [-8.13,3.69,7.89,12.2,16.93]){
    const z=x>8?-.57:0
    masonry(f,x,1.25,z+.39,.67,5.43,.79,rubble)
    f.box(x,4.12,z+.38,.78,.25,1.24,dress,0,0,.78)
    f.box(x,.57,z+.42,.83,.22,.97,dress)
  }
  for(const x of [-4.93,3.11,7.31,12.68]){
    const z=x>8?-.57:0,h=x>8?5.31:5.93
    f.cyl(x,h*.47,z+.149,.061,.061,h,iron,8)
    for(const y of [.39,2.21,4.63])f.box(x,y,z+.093,.16,.041,.23,iron)
  }
  // Five lights and geometrical tracery at the east end.
  const east=face(f,17.35,-3.85,pi/2)
  for(let i=-2;i<=2;i++)lancet(east,i*.718,1.48,.286,3.32-Math.abs(i)*.33)
  for(const k of sides)roundel(east,k*.88,5.09,.423,4)
  roundel(east,0,5.99,.62,6)
  hood(east,0,4.05,1.89,3.1,.142,.19)
  pairedLights(face(f,-8.02,-10.29,-pi/2),0,1.46,1.84,.82,6)
  for(const x of [-6,-2,6.94])lancet(face(f,x,-13,pi),0,1.37,.44,2.28)
  const transept=face(f,3.04,-16.32,pi)
  masonry(transept,0,1.54,-1.66,5.19,6.98,3.32,rubble)
  transept.block(0,-1.66,5.19,3.32)
  pitch(face(transept,0,-2.87,pi/2),0,5.02,0,5.74,5.19,2.61,stoneSlate,rubble)
  pairedLights(transept,0,1.42,2.23,.89,6)
  southPorch(face(f,-2.24,3.17))
  const westPier=f.point(-3.62,4.55),eastPier=f.point(-.78,4.23)
  const yard=[westPier,[-1333.4,-3311.9],[-1350,-3330],[-1312,-3358],[-1295,-3347],
    f.point(18.52,.55),f.point(9.84,2.01),eastPier]
  parcel(yard,lawn)
  boundary(yard,.92)
  const entrance=run(...westPier,...eastPier)
  for(const k of sides){
    const x=k*entrance.w/2
    masonry(entrance,x,.36,0,.53,2.08,.53,rubble)
    entrance.obstacle(x,0,.53,.53)
    entrance.box(x,1.43,0,.69,.15,.69,dress)
    entrance.ball(x,1.54,0,.27,.17,.27,dress)
    for(let j=0;j<8;j++){
      const h=1.1-j*.026
      entrance.box(k*1.21,h*.47,-.28-j*.155,.05,h,.113,trim)
    }
    for(const y of [.19,.8])entrance.box(k*1.24,y,-.81,.075,.087,1.24,trim)
    entrance.obstacle(k*1.23,-.81,.12,1.22)
  }
  path([f.point(-1.65,7.96),entrance.point(0,0),f.point(-2.24,3.33),f.point(-2.24,.14)],1.59)
  path([f.point(-3.44,3.94),f.point(-7.92,3.54),f.point(-14.7,1.43),
    f.point(-16.42,-.36),f.point(-16.6,-3.94),f.point(-14.1,-3.94)],1.15)
  for(let i=0;i<12;i++){
    const x=i%6*2.04-10.6,z=-14.9-Math.floor(i/6)*2.1
    f.box(x,.08,z,.2,1.43,.63,'#a79e87')
    f.ball(x,.77,z,.106,.24,.31,'#a79e87')
  }
  for(const [x,z,h] of [[-11,1.04,.92],[-9.1,1.43,1.23],[-7.53,1.1,1.04],[-5.71,1.22,.82],
    [1.56,1.32,1.07],[4.53,1.76,.83],[6.1,1.14,1.06],[8.68,1.26,.92],[13,.39,1.12]]){
    f.box(x,h*.41-.25,z,.184,h*.82+.5,.68,'#a19d8c')
    f.ball(x,h*.82,z,.091,.198,.34,'#a19d8c')
    f.box(x,h*.45,z,.223,.119,.81,dress)
  }
  for(const [x,z,h] of [[-1346,-3328,10],[-1323,-3347,11],[-1301,-3348,11],[-1338,-3319,6]])tree(g,x,z,h)
}

// Oxford City Council, Modern Oxford 1800–1950 pp.16–17. The 1856
// National School is west of the church and the 1897 infants' room
// across First Turn. OS plots 143–147 and Earth oblique at 320 degrees
// distinguish the lower hall, two brick gables and paler entrance wing.
// EA DSM ridges 7.4 / 6.8 m. Glazing divisions and door colours inferred.
function firstTurnSchools(){
  function room(f,w,d,h,r,wall){
    masonry(f,0,h/2-1,-d/2,w,h+2,d,wall,0,wall===brick?'brick':'rubble')
    f.block(0,-d/2,w,d)
    pitch(face(f,0,-d/2,pi/2),0,h,0,d+.21,w,r,slate,wall)
    for(const k of sides){
      f.beam(k*(w/2+.1),h-.086,.16,0,h+r+.1,.16,.14,trim)
      f.box(k*(w/2-.21),h*.44,.044,.42,h*1.12,.12,dress)
      f.box(k*(w/2-.21),h-.13,.086,.59,.22,.26,trim)
    }
    f.box(0,.27,.07,w,.22,.19,'#ad967a')
  }
  const old=run(-1351,-3297,-1336,-3309)
  const hall=face(old,2.56,-5.06)
  masonry(hall,0,1.39,-3.29,14.08,6.78,6.58,rubble)
  hall.block(0,-3.29,14.08,6.58)
  pitch(hall,0,4.78,-3.29,14.08,6.58,2.59,slate,rubble)
  const rear=face(hall,0,-6.58,pi)
  for(const x of [-4.6,0,4.6])opening(rear,x,2.61,2.52,2.86,3,3)
  for(const x of [-.96,6.08]){
    const gable=face(old,x,-.52)
    room(gable,7.04,4.54,4.42,2.64,brick)
    gable.box(0,1.09,.044,7.03,.179,.17,dress)
    opening(gable,0,1.99,3.15,1.37,4,1)
    opening(gable,0,4.31,2.14,2.12,3,2)
    gable.box(0,3.11,.074,2.91,.17,.26,trim)
    gable.box(0,5.59,.086,2.74,.184,.27,trim)
    for(const k of sides){
      gable.box(k*1.24,4.31,.061,.22,2.48,.22,dress)
      gable.box(k*1.74,1.99,.063,.21,1.69,.22,dress)
    }
    gable.box(0,6,.052,.59,.27,.144,dress)
  }
  const wing=face(old,-7.04,0)
  room(wing,5.1,14.35,4.52,2.26,rubble)
  door(wing,0,1.38,2.57,'#2a3737')
  opening(wing,0,3.64,1.48,1.36,3,1)
  wing.box(0,2.84,.281,2.15,.145,.72,slate,0,0,.19)
  for(const k of sides)wing.beam(k*.86,2.26,.12,k*.86,2.75,.61,.126,oak)
  for(const z of [-2.3,-6.7,-11.1])opening(face(wing,-2.55,z,-pi/2),0,2.36,2.31,2.6,3,3)
  for(const x of [-4.36,2.56,9.38]){
    old.cyl(x,2.12,-.281,.067,.067,4.51,iron,8)
    old.box(x,4.34,-.39,.28,.19,.35,iron)
  }
  // The long infants' range is set back in its own gravel court.
  const infants=run(-1302,-3309,-1308,-3304)
  room(infants,infants.w,11.64,4.19,2.55,brick)
  for(const end of [infants,face(infants,0,-11.64,pi)]){
    opening(end,0,2.51,4.77,2.71,6,3)
    for(const y of [.93,4.09])end.box(0,y,.072,7.78,.195,.19,dress)
    for(const x of [-2.58,-.8,.8,2.58])end.box(x,2.51,.076,.189,3.05,.223,dress)
    roundel(end,0,5.12,.43)
    for(let j=-2;j<=2;j++)end.box(0,5.12+j*.135,.216,.74-.11*Math.abs(j),.079,.076,oak)
  }
  const vestibule=face(infants,5.29,-3.73)
  room(vestibule,2.72,4.64,2.91,1.17,brick)
  door(vestibule,0,1.1,2.46,'#394432')
  for(const z of [-2.18,-5.82,-9.46])opening(face(infants,-infants.w/2,z,-pi/2),0,2.35,2.36,2.61,3,3)
  path([infants.point(5.29,-3.65),infants.point(5.36,1.73),[-1314,-3315]],1.7)
}

export function villageSchool(a,b,A,B,n,h=4.45){
  const s=run(a,b,A,B),w=s.w/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*w,f=face(s,x,0)
    masonry(f,0,h*.5-1,-5,w,h+2,10,rubble)
    f.block(0,-5,w,10)
    pitch(face(f,0,-5,pi/2),0,h,0,10.19,w,2.67,slate,rubble)
    opening(f,0,h*.57,w*.58,h*.63,4,3)
    f.box(0,h+.45,.055,.51,.72,.12,trim)
    for(const k of sides){
      f.beam(k*(w/2+.13),h-.1,.11,0,h+2.77,.11,.19,trim)
      masonry(f,k*(w/2-.26),h*.39,.17,.44,h*.97,.39,'#b19776')
    }
    for(let j=0;j<3;j++)opening(face(f,w/2,-2-3*j,pi/2),0,h*.57,1.46,h*.56,2,3)
  }
  return s
}

// Three rails and square standards beside the green, as in the 1905
// Wren's cottage view. Break the fence at each entry to the closes.
function rails(a,b,A,B){
  const n=Math.ceil(Math.hypot(A-a,B-b)/2.53)
  const at=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
  for(let i=0;i<n;i++){
    const f=run(...at(i),...at(i+1))
    f.box(-f.w/2,.32,0,.16,1.66,.16,oak)
    if(i===n-1)f.box(f.w/2,.32,0,.16,1.66,.16,oak)
    for(const y of [.29,.63,.97])f.box(0,y,.088,f.w,.116,.055,'#71604c')
    f.obstacle(0,0,f.w,.15)
  }
}

// OS 25-inch plots 97–99, 203. NHLE 1047308, RCHM 287 (SP49531
// 10026). The farmhouse faces west across its forecourt, with the
// short end on the lane. EA DSM ridges ~9 m. The listing records later
// tiling, stacks and glazing, so the stone slates, chimney colour, sash
// spacing and treatment of the working ranges c.1910 are interpretive.
function manorFarm(g){
  const f=run(-1480,-3532,-1468,-3516),wall='#d3c7b0'
  f.box(0,1.73,-3.8,20,7.46,7.6,wall)
  f.block(0,-3.8,20,7.6)
  pitch(f,0,5.46,-3.8,20,7.6,3.52,stoneSlate,wall)
  masonry(f,0,-.28,-3.8,20.16,1.45,7.74,rubble)
  const rear=face(f,0,-7.6,pi)
  for(const k of sides){
    const x=k*3.68
    // Twin cross gables, alternating three-light and single sashes,
    // and a lower dormer outside each gable.
    f.gable(x,5.46,-1.71,3.82,3.19,5.56,wall,pi/2)
    const gable=face(f,x,-1.77,pi/2)
    for(const side of sides){
      gable.box(0,7.08,side*1.39,4.19,.164,4.37,stoneSlate,0,0,side*.855)
      f.beam(x,8.71,.287,x+side*2.89,5.39,.287,.175,trim)
    }
    f.box(x,8.69,-1.76,.2,.206,4.23,dress)
    sash(face(f,x,.205),0,6.62,1.13,1.46)
    dormer(f,k*7.67,5.46,stoneSlate)
    for(const y of [1.54,4.09]){
      for(const j of [-1,0,1])sash(f,x+j*.86,y,j?.66:.86,y>3?1.49:1.72)
      f.box(x,y+.94,.135,2.91,.167,.28,dress)
      sash(f,k*7.64,y,1.15,1.56)
      for(const u of [3.71,7.63])opening(rear,k*u,y,1.71,1.28,3,1)
    }
    const end=face(f,k*10,-3.8,k*pi/2)
    for(const y of [1.57,4.09])opening(end,.96,y,1.51,1.27,3,1)
    for(const side of sides)end.beam(side*3.88,5.43,.082,0,9.04,.082,.203,dress)
    if(k<0){
      // Re-used stone head recorded on the north gable.
      end.box(0,6.71,.095,.57,.19,.31,dress)
      end.ball(0,6.98,.178,.185,.25,.166,dress)
      end.box(0,7.17,.164,.417,.091,.33,trim)
    }else opening(end,0,6.65,.72,1.09,1,2)
    stack(f,k*7.36,8.81,-3.8,3,'#a57855')
    f.cyl(k*6.74,2.69,.153,.063,.063,5.52,iron,8)
  }
  door(f,0,1.24,2.43,'#35473c')
  sash(f,0,4.09,1.09,1.51)
  f.box(0,2.78,.4,2.17,.15,1.01,stoneSlate,0,0,.2)
  for(const k of sides)f.beam(k*.79,2.05,.13,k*.79,2.66,.74,.118,oak)
  const porch=face(rear,0,1.86)
  masonry(porch,0,1,-.93,2.59,3.55,1.86,brick,0,'brick')
  porch.block(0,-.93,2.59,1.86)
  pitch(face(porch,0,-.93,pi/2),0,2.77,0,2.09,2.59,1.19,stoneSlate,brick)
  door(porch,0,1.12,2.32)
  // Keep the turn from Second Turn into the folds and a separate
  // pedestrian entrance through the low forecourt wall.
  parcel([f.point(-10,0),f.point(-10,12.6),f.point(10,12.6),f.point(10,0)],lawn)
  boundary([f.point(-10,0),f.point(-10,12.6),f.point(-1.13,12.6)],.81)
  boundary([f.point(1.13,12.6),f.point(10,12.6),f.point(10,0)],.81)
  path([f.point(0,.16),f.point(0,12.6),[-1492,-3501],[-1497,-3488]],1.62)
  for(const k of sides){
    masonry(f,k*1.16,.26,12.6,.52,1.98,.53,rubble)
    f.obstacle(k*1.16,12.6,.52,.53)
    f.box(k*1.16,1.31,12.6,.68,.164,.69,dress)
    rails(...f.point(k*1.21,12.6),...f.point(k*1.21,10.29))
  }
  for(const row of [[-1480,-3559,-1441,-3581,6,4.1],[-1441,-3581,-1433,-3567,7,4.7],
    [-1460,-3561,-1454,-3550,5.7],[-1480,-3543,-1484,-3549,5],
    [-1431,-3511,-1422,-3519,9],[-1436,-3497,-1427,-3506,4]])barn(...row)
  for(const [a,b,A,B,d,h] of [[-1460,-3521,-1452,-3527,5,3.42],
    [-1468,-3493,-1450,-3505,6,3.74],[-1499,-3469,-1477,-3487,5,3.2],[-1477,-3487,-1458,-3464,4.3,3.32]]){
    const s=barn(a,b,A,B,d,h,stoneSlate)
    const yard=face(s,0,-d,pi)
    for(const k of sides){
      const end=face(s,k*s.w/2,-d/2,k*pi/2)
      end.box(0,h+.49,.058,1.26,1.43,.142,oak)
      for(const i of [-1,0,1])end.box(i*.38,h+.49,.141,.344,1.28,.063,'#766047')
      for(const y of [h+.07,h+.94])end.box(0,y,.19,1.28,.088,.059,iron)
      for(const j of sides){
        end.box(j*1.17,h*.59,.043,.169,.75,.11,iron)
        end.beam(0,h+d*.41+.04,.11,j*(d/2+.13),h-.1,.11,.151,dress)
      }
      opening(yard,k*s.w*.307,1.99,1.19,1.21,2,2)
    }
    door(yard,0,1.32,2.38,'#4b5141')
  }
  boundary([[-1500,-3513],[-1492,-3520],f.point(-10,12.6),[-1484,-3545],[-1509,-3569]])
  boundary([[-1480,-3559],[-1471,-3545],[-1454,-3550]],1.27)
  boundary([[-1433,-3567],[-1425,-3553],[-1440,-3543]],1.16)
  rails(-1453,-3549,-1447,-3553)
  rails(-1433,-3566,-1442,-3559)
  path([[-1446,-3528],[-1449,-3543],[-1445,-3557],[-1452,-3569]],3.14)
  // Timber rails follow the cartway. Keep the turning space at the
  // fold open between the trough and the front of the east range.
  rails(-1444,-3535,-1442,-3543)
  rails(-1451,-3531,-1454,-3544)
  const trough=run(-1454,-3546,-1450,-3547)
  for(const k of sides){
    trough.box(0,.14,k*.41,3.24,1.04,.14,'#a49a80')
    trough.box(k*1.55,.14,0,.14,1.04,.68,'#a49a80')
  }
  trough.box(0,.42,0,3,.085,.72,'#51625b')
  trough.obstacle(0,0,3.24,.96)
  for(const [x,z,h] of [[-1499,-3517,7.1],[-1488,-3536,5.4],[-1467,-3543,6.6],
    [-1446,-3513,5.2],[-1443,-3508,4.6],[-1488,-3490,5.1],[-1477,-3496,4.6]])broadleaf(g,x,z,h,true)
}

export function upperWolvercot(g){
  stPeter(g)
  firstTurnSchools()
  barn(-1284,-3277,-1280,-3274,5.65)
  house(-1376,-3317,-1362,-3324,6.8,2,5.1,lime,slate)
  house(-1300,-3358,-1292,-3366,8.5,1,6.1)
  house(-1259,-3346,-1253,-3341,9,1,5.65,brick,slate)
  house(-1199,-3426,-1189,-3417,6,1,5.4)
  // OS plot 94. The garden path comes up to the southwest face.
  house(-1198,-3488,-1189,-3478,8.9,1,5.5,brick,slate)
  house(-1396,-3269,-1377,-3280,6,2,4.62)
  house(-1372,-3283,-1363,-3289,6.9,1,4.49,lime)
  barn(-1373,-3291,-1378,-3300,5)
  house(-1384,-3248,-1397,-3265,6.7,2,4.57,rubble,tile)
  barn(-1378,-3308,-1372,-3312,4,3.5)
  house(-1312,-3276,-1344,-3250,7.5,7,5.92,brick,slate)
  house(-1353,-3260,-1362,-3252,5.1,2,4.59,lime,slate)
  house(-1356,-3248,-1371,-3230,4.6,3,4.73,lime,slate)
  barn(-1349,-3261,-1332,-3276,3.4,2.5)
  house(-1374,-3223,-1382,-3212,6.2,1,4.48)
  barn(-1375,-3207,-1367,-3201.5,3.6,2.64)
  barn(-1335,-3201,-1316,-3218,5)
  barn(-1327,-3196,-1309,-3210,4)
  house(-1297,-3174,-1276,-3190,8,2,5.82)
  const plough=house(-1412,-3182,-1420,-3176,12,1,4.7,lime,stoneSlate)
  inn(plough,'THE PLOUGH',2.93)
  barn(-1405,-3172,-1399,-3163,4.5)
  path([[-1421,-3194],[-1416,-3179]],5.8)
  // The Green, OS 25-inch plots 143–146. Wren's cottage (Wolvercote
  // History Society 1905) shows thatch, a recessed stone pair, limewash,
  // a small dormer and a cut trunk with a close fan of upright rods.
  // The pollards are in survey/wolvercotFields. Door positions uncertain.
  house(-1520,-3389,-1508,-3396,4.2,1,2.69,lime,thatch)
  house(-1516,-3383,-1503,-3366,6.4,2,5.12)
  const pair=house(-1502,-3365,-1494,-3355,6.5,1,4.61,lime,tile)
  dormer(pair,2.4,4.61,tile)
  house(-1489,-3349,-1463,-3365,5.5,3,4.44,lime)
  house(-1486,-3339,-1470,-3345.6,5.3,2,4.26)
  house(-1469.7,-3345.7,-1453,-3352.5,4.7,2,4.44)
  house(-1481,-3335,-1475,-3317,5.3,3,4.97,rubble,slate)
  barn(-1470,-3324,-1456,-3329,4)
  barn(-1466,-3332,-1469,-3339,5)
  house(-1473,-3309,-1452,-3316,4.75,3,4.52,lime)
  house(-1478,-3296,-1469,-3299.5,4.5,1,3.37,rubble,thatch)
  house(-1462,-3308,-1456,-3288,6.2,2,4.62,rubble)
  house(-1473,-3275,-1466,-3255,7.5,3,5.34,brick,slate)
  house(-1464,-3251,-1460,-3240,4.1,2,4.64,lime,slate)
  barn(-1464,-3276,-1445,-3283,4.5)
  barn(-1441,-3237,-1431,-3241,2.5)
  barn(-1406,-3334,-1400,-3337,7)
  rails(-1518,-3387,-1504,-3364)
  rails(-1501,-3359,-1493,-3341)
  rails(-1487,-3327,-1482,-3312)
  rails(-1477,-3293,-1469,-3277)
  path([[-1485,-3298],[-1473,-3298]],1.85)
  manorFarm(g)
  boundary([[-1426,-3205],[-1445,-3213],[-1456,-3239]],.71)
  boundary([[-1456,-3239],[-1430,-3247],[-1445,-3284]],.79)
  boundary([[-1362,-3262],[-1346,-3286],[-1340,-3292]],.76)
  boundary([[-1358,-3315],[-1378,-3300]],.84)
  boundary([[-1351,-3293],[-1364,-3275],[-1374,-3267]],1.18)
  boundary([[-1336,-3299],[-1319,-3282],[-1294,-3251]],.97)
  boundary([[-1310,-3320],[-1301,-3327],[-1283,-3307],[-1297,-3292]],1.16)
  boundary([[-1348,-3262],[-1321,-3285]],.72)
  boundary([[-1303,-3331],[-1283,-3355],[-1263,-3379]],.98)
  boundary([[-1383,-3231],[-1373,-3253]],.64)
  for(const [x,z,h] of [[-1357,-3309,8],[-1369,-3290,7],[-1341,-3273,8],[-1325,-3286,7],
    [-1300,-3319,7],[-1294,-3333,11],[-1286,-3341,9],[-1325,-3363,9],[-1393,-3244,6],
    [-1375,-3227,8],[-1408,-3218,9],[-1306,-3297,7]])broadleaf(g,x,z,h,true)
  parcel([[-1546,-3383],[-1522,-3360],[-1478,-3233],[-1444,-3181],[-1487,-3135],[-1594,-3326]],pasture)
  for(const [a,b,h] of [[-1440,-3213,7],[-1452,-3225,8],[-1467,-3256,6],[-1484,-3308,7],[-1451,-3282,7],
    [-1429,-3273,7],[-1436,-3286,8],[-1449,-3300,7],[-1410,-3278,7],[-1416,-3289,8],[-1420,-3328,12],
    [-1320,-3358,11],[-1279,-3328,10],[-1299,-3221,10],[-1379,-3170,9],[-1490,-3546,9],[-1402,-3543,12]])
    broadleaf(g,a,b,h,true)
  parcel([[-1325,-3307],[-1306,-3322],[-1288,-3300],[-1302,-3286]],gravel)
}
