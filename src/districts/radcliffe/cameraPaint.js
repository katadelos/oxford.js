import * as T from 'three'
import {lazyTexture} from '../../core/lazyTextures.js'

const {PI,sin,cos}=Math

// Books share a single strip per shelf. Gilt labels have no legible titles.
// The large folios have the same format throughout the duplicate catalogue.
function paint(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const g=canvas.getContext('2d')
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const calf=['#854a2b','#603425','#7e5735','#49382b','#4b3229','#b58c56','#562624']
  const cloth=['#293d39','#5f2725','#30333e','#715430','#4e4028','#3e2920']
  const gilt='#e6be6c'
  rect('#231912',0,0,1024,512)
  function spine(x,b,w,h,c,label){
    const y=b-h
    rect(c,x,y,w-1,h)
    rect('#ffffff30',x+1,y+1,1.3,h-2)
    rect('#160d0a77',x+w-3,y,2,h)
    rect(label?'#d7bb81':'#331e17',x+1,y+14,w-3,13)
    for(const u of [5,12,28,h-13,h-7]){
      rect('#271711',x,y+u,w-1,2.4)
      rect(gilt,x+1,y+u,w-3,1)
    }
    for(let j=0;j<3;j++)rect(label?'#502f1b':gilt,x+3,y+17+3*j,w-6-j,1)
  }
  let i=0
  for(let row=0;row<4;row++){
    let x=0
    while(x<766){
      const series=(i+row)%7===0,count=series?5:1
      const colours=i%3?calf:cloth,c=colours[(i*13+row*3)%colours.length]
      const w=10+(i*7+row)%12,h=series?83:67+(i*17+row*2)%24
      for(let n=0;n<count&&x<766;n++,x+=w)spine(x,94+row*96,w,h,c,series)
      i++
    }
  }
  for(let k=0;k<33;k++)spine(23*k,510,23,120,k%4?'#663822':'#57311f',true)
  g.save()
  g.translate(770,0)
  portrait(g)
  g.restore()
  return canvas
}

// Reduced painted study of Kneller's 1712 John Radcliffe, Bodleian Poole
// 222 (The Bodleian Library, Oxford, p.9). The portrait
// hung over the Superintendent. The supporting screen is conjectural.
function portrait(g){
  const shape=(c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))}
  const oval=(c,x,y,w,h)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()
  }
  const glow=g.createRadialGradient(126,90,1,126,90,151)
  glow.addColorStop(0,'#906248');glow.addColorStop(1,'#201817')
  g.fillStyle=glow;g.fillRect(0,0,252,284)
  shape('#271b18','M75 116Q42 120 43 181L83 194L103 284H241L216 216Q222 150 168 130Z')
  shape('#573c2b','M62 127Q73 115 101 120L91 145L104 200L151 211L184 265L132 219L105 223L116 278L83 197L70 185Z')
  shape('#38251e','M73 120Q83 140 92 175L70 167L86 195L58 201Q49 182 52 167Z M164 126Q188 135 209 163L194 213L170 190Z')
  shape('#916545','M73 130L83 162Q79 167 66 165Q88 169 93 165Z M174 158Q203 142 204 165Q201 148 174 158Z M116 209Q163 214 179 254Q162 208 116 209Z')
  shape('#b88a61','M58 141Q61 121 90 119Q61 115 58 141Z M166 216L125 196Q152 204 166 216Z M94 211L104 253L101 218Z')
  shape('#9a4931','M0 198L92 207L97 284H0Z')
  shape('#562921','M81 205L73 284H77L86 210L92 284H96L91 206Z')
  shape('#cfab76','M14 195L64 197L72 202L31 201Z')
  for(const [x,y,w,h] of [[122,76,23,24],[141,74,16,23],[112,93,15,24],[142,100,22,40],
    [114,109,16,16],[94,117,15,8],[159,129,19,26],[165,147,14,18]]){
    oval('#80604b',x,y,w,h)
    for(let j=0;j<9;j++){
      const u=x+w*.76*sin(j*4),v=y+h*.72*cos(j*2)
      const r=3.3+sin(j*x)
      oval(y<100?'#d1aa79':'#ae8460',u,v,r,r+1);oval('#89644e',u+1,v+2,r-.7,r)
    }
  }
  const skin=g.createRadialGradient(122,77,2,125,85,21)
  skin.addColorStop(0,'#ffdcad');skin.addColorStop(.8,'#dc9261');skin.addColorStop(1,'#854028')
  oval('#7f4428',125,89,14,20);oval(skin,126,87,13,19)
  for(const x of [117,128]){
    oval('#835034',x,82,3.6,1);oval('#40251b',x,85,1.8,1.2)
  }
  shape('#ad623e','M122 84L118 91L124 92L121 90Z')
  oval('#8e4735',123,96,5,.9)
  shape('#e5d6b6','M119 107L135 106L151 159L135 159Z M87 161L115 166L110 196L87 199Z M184 199L196 202L187 225L174 220Z')
  shape('#a27b53','M126 108L141 156L144 156Z M95 165L103 170L91 195Z M189 204L186 221L181 218Z')
  shape('#fef3d5','M125 109L135 155L129 141Z M109 171Q110 186 92 194Q115 192 109 171Z')
  shape('#edb083','M112 166L128 151L129 158L149 157L151 160L135 163L153 164L153 167L137 168L150 172L146 174L126 174L114 178Z')
  shape('#a46b47','M197 208Q206 205 202 218L210 227L199 224L204 235L192 223Z')
  for(let i=0;i<8;i++)oval('#ce9253',146+i*3.5,182+11*i,2.1,2.6)
}

// The store and reading room switch independently. Share one lazy upload
// and let the district release the drawing when it leaves the scene.
let atlas
export const bindings=lazyTexture('radcliffe-presses',mesh=>{
  if(!atlas){
    atlas=new T.Texture()
    atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
    atlas.addEventListener('dispose',e=>{if(e.target===atlas)atlas=null})
  }
  const map=mesh.material.map=atlas
  mesh.onBeforeRender=()=>{
    if(!map.image){map.image=paint();map.needsUpdate=true}
  }
})

// W. Monk, Old Clarendon Building, Broad Street. Study after the 1905
// Almanack etching reproduced as the frontispiece to The Oxford University
// Press '1468'-1911. Only the plate is known. Typesetting schematic.
export const almanack=lazyTexture('camera-almanack',mesh=>{
  const texture=mesh.material.map=new T.Texture()
  texture.colorSpace=T.SRGBColorSpace
  mesh.onBeforeRender=()=>{
    if(texture.image)return
    const canvas=texture.image=document.createElement('canvas')
    canvas.width=300
    canvas.height=424
    const g=canvas.getContext('2d')
    const ink='#443b30',half='#988b73',paper='#ebddbd'
    const cut=(c,path)=>{g.fillStyle=c;g.fill(new Path2D(path))}
    g.fillStyle=paper
    g.fillRect(0,0,300,424)
    g.translate(20,20)
    g.strokeStyle=ink
    g.strokeRect(0,0,260,195)
    cut(half,'M0 3L46 32 108 19 137 58 132 59 137 153 0 180Z M132 156L132 109 146 114 155 104 165 115 185 115 202 131 222 121 230 92 260 78 260 154 224 142 189 143Z')
    cut(ink,'M0 0L48 29 101 21 49 35 0 9Z M45 36L80 31 127 58 79 41 45 43Z M85 32L108 22 129 51Z M0 40L39 62 42 155 0 174Z M46 52L75 49 125 68 124 134 47 140Z')
    cut(half,'M0 190Q98 189 174 148L231 153 231 181H115Q46 195 0 192Z')
    g.fillStyle=ink
    for(let i=0;i<9;i++)g.fillRect(3+5*i,13+2.6*i,2.5,12-i*.45)
    for(let i=0;i<5;i++){
      const x=46+20*i,y=45+6*Math.abs(i-1)
      g.fillStyle=half
      g.fillRect(x,y,8,145-y)
      g.fillStyle=paper
      g.fillRect(x,y,2,145-y)
      g.fillRect(x-2,y,11,2)
    }
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      g.fillStyle=ink
      g.fillRect(231+6*i,99-3*i+j*17,3,8+i)
      g.fillRect(140+9*i,119+j*9,3,6)
    }
    for(let i=0;i<140;i++){
      g.fillStyle=i%3?half:ink
      g.fillRect(66+32*Math.cos(i)*Math.sin(3*i),119+25*Math.sin(i),6,3)
    }
    g.stroke(new Path2D('M73 26L75 3 M75 9L80 12 M0 169L159 146 M0 173L162 148 M0 180L166 149 M0 192Q96 189 167 151'))
    g.fillStyle=ink
    g.textAlign='center'
    g.font='15px serif'
    g.fillText('THE OXFORD ALMANACK',130,219)
    g.font='12px serif'
    g.fillText('1905',130,235)
    for(let i=0;i<12;i++){
      const u=i%4*66,v=245+Math.floor(i/4)*49
      g.fillRect(u+14,v,32,2)
      for(let j=0;j<10;j++)g.fillRect(u,v+5+3.7*j,58-j%3*3,.86)
    }
    texture.needsUpdate=true
  }
})
