import * as T from 'three'
import {lazyTexture} from '../../core/lazyTextures.js'
import {placed} from '../../core/placement.js'
import {pitch,face,slate,iron,pi,sides} from '../central/highSouthStone.js'

// Donald Insall Associates, 49–51 St Giles (2024), pp. 29–34, 36, 50–52.
// Pl. 2.20: 18 ft 9 in public house at street level. Pls. 2.21–23:
// Henry Minn c.1910 and July 1911, Picture Oxon POX0108738 c.1915.
// The name in Gothic letters and the projecting bracket postdate 1897.
// The bird and child are an interpretation of the painted board in
// POX0600325 (pl. 2.30). Its 1897 colours and exact design are unknown.
function paintEmblem(){
  const canvas=document.createElement('canvas')
  canvas.width=320
  canvas.height=280
  const g=canvas.getContext('2d')
  g.fillStyle='#453325'
  g.fillRect(0,0,320,280)
  g.fillStyle='#bf9855'
  g.fillRect(7,7,306,266)
  const sky=g.createLinearGradient(0,0,0,260)
  sky.addColorStop(0,'#677b80')
  sky.addColorStop(.8,'#c9b682')
  sky.addColorStop(1,'#b69862')
  g.fillStyle=sky
  g.fillRect(11,11,298,258)
  function oval(x,y,w,h,c,angle=0){
    g.fillStyle=c
    g.beginPath()
    g.ellipse(x,y,w,h,angle,0,2*pi)
    g.fill()
  }
  for(const k of sides){
    g.save()
    g.translate(160,0)
    g.scale(k,1)
    g.fillStyle='#392e21'
    g.fill(new Path2D('M 4 79 Q 46 37 92 57 L 141 32 L 108 65 L 136 59 L 108 82 L 124 86 Q 99 125 24 99 Z'))
    for(let j=0;j<7;j++){
      oval(94-j*3,64+j*8,43-j*2,6,'#332718',-.57+j*.13)
      oval(90-j*3,67+j*8,34-j*2,1.5,'#876439',-.57+j*.13)
      oval(52,67+j*5,31-j*2,6,'#5b4027',-.45+j*.13)
    }
    g.restore()
    oval(160+k*14,139,5,21,'#c39a4a',k*.32)
    for(let j=0;j<9;j++)oval(160+k*(40+j*11),260-j*3,19,8+j*2,'#56543a')
    oval(160+k*98,260,51,8,'#313e2e')
  }
  oval(160,102,31,45,'#47382b')
  oval(153,80,22,19,'#cebe94')
  oval(133,84,13,6,'#d7a442',-.2)
  oval(146,77,3,3,'#232221')
  oval(157,184,47,22,'#b44e36',-.21)
  oval(112,182,17,16,'#e7b486')
  oval(110,172,17,7,'#775336',-.4)
  oval(164,184,29,14,'#efd6ad',-.21)
  oval(137,169,5,21,'#e1b78f',-.54)
  oval(202,158,7,20,'#e1b78f',.55)
  return canvas
}

const emblem=lazyTexture('eagle',panel=>{
  const map=panel.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace
  panel.onBeforeRender=()=>{
    if(map.image)return
    map.image=paintEmblem()
    map.needsUpdate=true
  }
})

function paintedBoard(f){
  const panel=new T.Mesh(new T.PlaneGeometry(1.56,1.36),new T.MeshBasicMaterial())
  panel.position.set(-3.1,3.75,.114)
  panel.userData.sign=true
  emblem(panel)
  f.box(-3.1,3.75,.048,1.63,1.43,.106,'#382c1d')
  f.add(panel)
}

export function eagleAndChild(s){
  // North jamb is the origin. Left on the elevation is towards Beaumont.
  // OS 1878 & 1899 (pls. 2.24–25), EA 1 m DSM/DTM ridge about 9 m.
  const f=placed(s.level(150.8,-258.7),150.03,-262.89,Math.atan2(8.47,-1.65),0)
  const plaster='#f2ede1',stone='#d6d2c7',brick='#955a43',base='#716657'
  const w=8.63,d=6.82,h=6.62
  const {box,cyl}=f
  for(const [x,width] of [[-2.855,5.71],[-7.75,1.76]]){
    box(x,1.04,-d/2,width,3.32,d,plaster)
    box(x,.21,-d/2,width+.024,1.63,d+.046,base)
    f.block(x,-d/2,width,d)
  }
  box(-w/2,(h+2.69)/2,-d/2,w,h-2.69,d,plaster)
  pitch(f,-w/2,h,-d/2,w,d,2.52,slate,plaster)
  // Three wall dormers interrupt the eaves. The lower lights stand on
  // either side of the entrance, leaving the passage completely open.
  function pair(p,x,y,H){
    p.box(x,y,.015,1.09,H+.1,.067,'#51493a')
    for(const k of sides){
      const a=x+k*.281
      p.box(a,y,.052,.474,H,.045,'#344045')
      p.box(a,y,.083,.023,H,.038,'#8a806c')
      for(let i=1;i<6;i++)p.box(a,y+H*(i/6-.5),.084,.47,.024,.04,'#a99d85')
    }
    p.box(x,y,.086,.099,H+.12,.162,stone)
    p.box(x,y-H/2-.063,.072,1.21,.109,.219,stone)
  }
  for(const x of [-7.33,-4.84,-1.52]){
    pair(f,x,4.88,1.44)
    if(x>-6)pair(f,x,1.83,1.49)
    const g=face(f,x,.055,pi/2)
    g.box(1.03,6.98,0,2.06,1.09,1.88,plaster)
    pitch(g,1.03,7.51,0,2.06,1.88,.99,slate,plaster)
    pair(face(f,x,.06),0,6.82,1.23)
    for(const k of sides)f.beam(x+k*.99,7.47,.115,x,8.55,.115,.081,stone)
  }
  for(const [x,width] of [[-8.435,.39],[-6.08,.59],[-3.18,1.36],[-.29,.58]]){
    box(x,6.59,.08,width,.101,.152,iron)
  }
  box(-w/2,5.96,.074,w,.102,.148,iron)
  for(const x of [-4.02,-.13]){
    cyl(x,2.94,.124,.05,.05,6.02,iron)
    cyl(x,5.82,.127,.132,.067,.23,iron)
    for(const y of [.56,2.82,5.24])box(x,y,.125,.16,.057,.137,iron)
  }
  for(const [x,z] of [[-6.04,-3.33],[-.29,-2.19],[-.29,-4.88]]){
    box(x,9.01,z,.56,2.65,1.13,x< -1?brick:plaster)
    box(x,10.28,z,.71,.21,1.29,brick)
    for(const k of [-1,0,1])cyl(x,10.66,z+k*.364,.101,.125,.59,'#986144',9)
  }
  const door=-3.1
  box(door,1.16,.056,.914,2.37,.15,'#1a211e')
  for(const k of sides){
    for(const [y,H] of [[.54,.7],[1.36,.64],[1.99,.39]]){
      box(door+k*.204,y,.141,.332,H,.04,'#42392c')
      box(door+k*.204,y,.165,.276,H-.063,.026,'#242924')
    }
    box(door+k*.486,1.18,.073,.081,2.41,.18,stone)
  }
  box(door,2.4,.089,1.09,.094,.19,stone)
  f.ball(door+.339,1.11,.214,.064,.064,.065,'#b39456')
  box(door,.027,.213,1.16,.194,.44,stone)
  paintedBoard(f)

  // The gate folds back against the south reveal. No 50's extra door
  // occupies the narrow strip to its left beneath the same roof.
  box(-7.74,1.25,.051,1.19,2.57,.15,'#443a31')
  box(-7.74,2.24,.14,.99,.42,.061,'#363e3c')
  for(const k of sides)box(-7.74+k*.258,1.05,.139,.403,1.7,.086,'#584b38')
  for(let i=0;i<9;i++)box(-6.811,1.12,-.11-i*.122,.036,2.19,.03,iron)
  for(const y of [.26,1.94,2.16])box(-6.81,y,-.594,.069,.05,1.08,iron)
  cyl(-6.29,2.41,-2.61,.129,.116,.32,'#d3ba83',6)
  cyl(-6.29,2.61,-2.61,.06,.171,.125,iron,6)
  const rear=face(f,0,-d,pi)
  pair(rear,1.42,4.62,1.27)
  pair(rear,4.07,4.47,1.91)
  rear.box(4.07,4.47,.11,1.12,.086,.11,stone)
  // Stepped rear range, dairy and wash house along Wellington Place.
  // The northern boundary bends away from the street block, following
  // the lane. Narrow the dairy to keep the yard passage beside it.
  const yard=face(f,0,-d,.14)
  for(const [z,W,D,H] of [[-1.92,4.05,3.89,3.24],[-6.5,3.31,5.32,2.89],[-11.78,3.55,5.3,2.56]]){
    const g=face(yard,-W/2,z,-pi/2)
    g.box(0,H/2-.38,0,D,H+.76,W,'#b7a486')
    g.block(0,0,D,W)
    pitch(g,0,H,0,D,W,1.22,'#786252',stone)
    pair(face(g,0,W/2),0,1.54,1.05)
  }
}
