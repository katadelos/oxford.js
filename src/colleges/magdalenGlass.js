import {CanvasTexture,SRGBColorSpace} from 'three'

// The college chapel guide, West-window-from-side (January 2025).
// Greenbury's Last Judgement is one sepia scene across three lights.
// Suggest the banks of figures, light centre, clouds and dark lower
// corners at street scale. The smaller windows have quieter grisaille.
// Layout uses the same 1024-unit drawing space as the church glass.
let painting
export function antechapelGlass(){
  if(painting)return painting
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=768
  const g=canvas.getContext('2d')
  g.scale(.75,.75)
  const light='#f5ead5',sepia='#624936',brown='#392f2b'
  function oval(x,y,w,h,colour,a=0){
    g.fillStyle=colour
    g.beginPath()
    g.ellipse(x,y,w,h,a,0,2*Math.PI)
    g.fill()
  }
  function group(x,y,size,i){
    g.save()
    g.translate(x,y)
    g.rotate(.47*Math.sin(i*3.9))
    g.scale(size,size)
    const coat=[sepia,'#978071','#cdbba1','#ada294'][i%4]
    oval(0,0,.37,.817,brown,.29)
    oval(.079,-.099,.278,.784,coat,.24)
    oval(.09,-.83,.228,.255,brown)
    oval(.161,-.79,.147,.204,'#e1c8a8')
    oval(.217,-.073,.081,.502,light,.25)
    oval(-.241,-.349,.127,.485,'#c4ad91',i%2?.993:-.501)
    g.restore()
  }
  const sky=g.createRadialGradient(360,433,30,360,442,522)
  sky.addColorStop(0,light)
  sky.addColorStop(.47,'#c6c1bb')
  sky.addColorStop(.76,'#927960')
  sky.addColorStop(1,brown)
  g.fillStyle=sky
  g.fillRect(0,0,720,940)
  for(let i=0;i<94;i++){
    const x=360+301*Math.sin(i*13.1),y=527+116*Math.cos(i*2.13)
    oval(x,y,28+i%22,11+i%12,i%2?'#60473641':'#ffffff88',.34*Math.sin(i))
  }
  for(const k of [-1,1]){
    for(let i=0;i<12;i++)group(360+k*(47+i*21),156+32*Math.sin(i)+i*5,32,i)
    for(let i=0;i<27;i++)group(360+k*(96+i%9*26),401+Math.floor(i/9)*39+21*Math.cos(i*3),27+i%7,i)
    for(let i=0;i<33;i++)group(360+k*(59+i%9*29+Math.sin(i)*39),725+Math.floor(i/9)*54+49*Math.cos(i*2),45+i%11,i)
  }
  oval(360,353,39,39,'#f9e8b9')
  group(356,399,55,3)
  for(const k of [-1,1])oval(357+k*41,378,8,39,sepia,k*1.09)
  g.fillStyle='#8d8378'
  g.fillRect(731,0,293,832)
  for(let i=0;i<3;i++){
    const x=785+93*i
    for(const y of [345,660]){
      oval(x,y,37,106,sepia)
      oval(x,y,33,98,'#b5a99f')
      group(x,y,57,i)
    }
  }
  // Fine rectangular leading continues up through every pierced panel.
  for(const [x,w,h,cols,rows] of [[0,720,912,33,34],[738,279,798,15,24]]){
    const a=w/cols,b=h/rows
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      g.fillStyle=Math.sin(173*i+63*j)>.23?'#c2cef32b':'#2e190818'
      g.fillRect(x+i*a,j*b,a,b)
    }
    g.fillStyle='#271f1bef'
    for(let i=0;i<=cols;i++)g.fillRect(x+i*a-.85,0,1.7,h)
    for(let i=0;i<=rows;i++)g.fillRect(x,i*b-.775,w,1.55)
  }
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  painting={map,panels:{west:[0,0,3,240,912],choir:[738,0,3,93,798]}}
  return painting
}
