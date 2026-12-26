import * as T from 'three'
import {lazyTexture} from '../../core/lazyTextures.js'
import {retain} from '../../core/placement.js'
import {pi,sides} from '../../architecture/range.js'

// The July 1911 crop (Insall 2.22) cuts through the dark board.
// The line endings look like …GLE / …ILD / …LL’S, despite the more
// general statement on p.36 about the name being absent before 1972.
// Hall's is recorded. The low lines appear to end in …ES and …STOUT.
// Wording, colour and the small device above the lettering inferred.
// POX0600325 (2.30, 1950s) supplies the bird's outspread silhouette
// only. The hanging iron of 1959 and acrylic letters of 1972 are later.
function paintEmblem(){
  const canvas=document.createElement('canvas')
  canvas.width=320
  canvas.height=560
  const g=canvas.getContext('2d')
  g.fillStyle='#32251c'
  g.fillRect(0,0,320,560)
  g.strokeStyle='#bf9855'
  g.lineWidth=3
  g.strokeRect(6,6,308,548)
  g.save()
  g.translate(90,16)
  g.scale(.4375,.4375)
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
  g.restore()
  g.textAlign='center'
  for(const [word,y,size] of [['THE',169,29],['EAGLE',249,79],['& CHILD',326,68],
      ["HALL’S",428,69],['ALES',483,44],['& STOUT',533,43]]){
    g.font='bold '+size+'px Georgia,serif'
    g.fillStyle='#120e0b'
    g.fillText(word,163,y+4,282)
    g.fillStyle=y<350?'#eed7a2':'#daa85e'
    g.fillText(word,160,y,282)
  }
  for(const x of [23,213])g.fillRect(x,157,84,2)
  g.fillRect(31,349,258,3)
  return canvas
}

// Minn shows two bills at the Wellington Place corner. Reconstruct
// the arrangement of light and dark ink only. The copy is illegible.
function bills(){
  const canvas=document.createElement('canvas')
  canvas.width=192
  canvas.height=640
  const g=canvas.getContext('2d')
  g.scale(2,2)
  const paper='#e4d8bf',ink='#423931'
  g.fillStyle=paper
  g.fillRect(0,0,96,320)
  const bands=(y,w,h,c)=>{
    g.fillStyle=c
    for(let i=0;i<w;i+=2)g.fillRect(48-w/2+i,y+Math.sin(i*3)*h*.09,1.38+.53*Math.sin(i),h*(.8+.2*Math.cos(i*2)))
  }
  bands(8,77,3,ink)
  g.fill(new Path2D('M12 68L13 47Q16 20 42 24L58 16L54 25Q82 24 85 58L79 44L66 51L73 36L56 45L48 39L34 53L29 46L30 62Z'))
  bands(37,57,13,ink)
  bands(70,45,5,ink)
  g.fillRect(10,87,76,29)
  bands(82,64,11,ink)
  bands(91,65,8,paper)
  bands(105,53,4,paper)
  bands(123,31,8,ink)
  bands(133,52,3,ink)
  bands(148,48,6,ink)
  g.fillStyle='#bca581'
  g.fillRect(0,162,96,158)
  g.fillStyle='#533f30'
  g.fill(new Path2D('M5 169H91V215L78 202L60 210L34 196L15 208L5 205ZM5 239L32 221L49 219L84 209L91 222V310H5Z'))
  for(const [y,w,h] of [[175,71,10],[193,35,4],[245,58,8],[265,74,3],[273,60,3],[296,39,7]])
    bands(y,w,h,'#d8bf91')
  return canvas
}

const emblem=lazyTexture('eagle',(panel,notices)=>{
  const map=panel.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace
  panel.onBeforeRender=()=>{
    if(map.image)return
    map.image=notices?bills():paintEmblem()
    map.needsUpdate=true
  }
})

export function paintedBoard(front,x){
  const f=retain(front,'st-giles/49/board')
  const w=1.52,h=2.67,y=2.54+h/2
  front.part('board',{kind:'sign',x,y,z:.104,width:w,height:h,depth:.13})
  function painted(x,y,z,w,h,notices){
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial())
    panel.position.set(x,y,z)
    panel.userData.sign=true
    emblem(panel,notices)
    f.add(panel)
  }
  painted(x,y,.108,w-.07,h-.068,false)
  f.box(x,y,.052,w,h,.105,'#392b20')
  for(const k of sides){
    f.box(x+k*(w/2-.021),y,.112,.042,h,.038,'#614b32')
    f.box(x,y+k*(h/2-.023),.114,w-.084,.046,.042,'#614b32')
    for(const j of sides)f.ball(x+k*(w/2-.021),y+j*(h/2-.095),.13,.012,.012,.008,'#a68c54')
  }
  f.box(x,y+h/2+.015,.077,w+.064,.042,.157,'#544538',0,0,.1)
  const u=front.w/2-.414
  f.box(u,1.194,.043,.676,2.352,.086,'#968369')
  painted(u,1.338,.09,.603,1.995,true)
}
