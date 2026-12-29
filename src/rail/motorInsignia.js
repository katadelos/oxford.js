import * as T from 'three'
import {roll} from './motorBody.js'

// No 93 at Didcot, citytransport.info/Steam-MU.htm, P1260255a and
// S1300042. See also The Seaxe, Feb 1986, pp.15–16 for the two blazons.
// Reconstruct the transfers in paint. Sizes, scrolls, colours and the
// placement of the supporters on these particular cars are inferred.
const ink='#322124',vermilion='#ae2925',silver='#fff4d6',leaf='#ffe6a1',brass='#af6a23'
function transfers(){
  const canvas=document.createElement('canvas')
  canvas.width=768
  canvas.height=512
  const g=canvas.getContext('2d')
  g.lineCap=g.lineJoin='round'
  function path(d,fill,line=ink,width=2){
    const p=new Path2D(d)
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke(p)}
  }
  function ring(x,y,r,paint){
    g.fillStyle=paint;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function wreath(colour){
    path('M-81 68Q0 55 81 68Q91 80 78 86Q0 78 -78 86Q-92 80 -81 68Z',colour,ink,4)
    for(let i=-3;i<=3;i++){
      const x=i*22,y=62+i*i*.61
      path(`M${x-11} ${y}q7 0 19 17l-11 1q-3 -7 -13 -15Z`,vermilion)
    }
  }
  // Dragon's sinister wing, silver with the cross of St George.
  function wing(){
    path('M-48 62C-62 24 -21 -6 -42 -33Q-57 -55 -79 -40C-73 -69 -33 -108 79 -111L66 -97L88 -94L63 -71L88 -72L57 -41L81 -39L44 -9L62 -5L27 17L43 20Q15 34 12 62Z',silver,ink,5)
    for(let i=0;i<5;i++){
      const x=79-i*i*2,y=-99+i*28
      path(`M${x} ${y}Q${x-48} ${y+29} -19 ${y+31}`,null,'#817373',3)
    }
    path('M-43 63Q-39 21 -13 3Q-6 -16 -26 -42Q-39 -63 -69 -50Q-41 -85 62 -102Q4 -82 2 -60Q17 -21 12 -1Q-18 28 -19 62Z','#bfb7a8')
    path('M-28 -85L-6 -92L12 -41L70 -62L55 -36L19 -22L32 13L14 26L0 -15L-31 -4L-32 -25L-6 -34Z',vermilion)
    path('M-18 -79L17 13M-23 -19L52 -47',null,'#f77847',3)
    wreath(silver)
  }
  // Bristol. Two forearms rising from clouds, one with a serpent and
  // the other holding the beam of a small balance by its suspension.
  function scales(){
    path('M-85 58Q-112 33 -77 28Q-70 7 -41 17Q-15 6 -4 37Q23 6 47 24Q85 9 88 34Q114 55 79 65Z','#ccc5b2',ink,4)
    path('M-61 55Q-73 32 -44 33Q-22 14 -12 48M9 58Q42 31 78 53',null,silver,7)
    path('M29 54C92 30 36 -14 -28 -58L-28 -71L-40 -78L-57 -69L-52 -45L-32 -37Q-5 -8 19 10L0 40Z','#d99159',ink,5)
    path('M-45 44Q-81 7 -39 -11L20 -52L26 -72L41 -79L53 -68L49 -42L33 -35Q19 -12 -20 10L-12 44Z','#edb57c',ink,5)
    path('M-43 25Q-57 5 -24 -8L28 -45M-22 -44L-6 -28',null,'#ffe1a1',6)
    for(const k of [-1,1])for(let j=0;j<3;j++)
      path(`M${k*(33+j*6)} -68l3 11`,null,'#6a3424',2)
    const snake='M-88 -70Q-60 -111 -53 -81Q-42 -47 -77 -47Q-95 -36 -72 -26Q-30 -16 -70 14'
    path(snake,null,ink,14)
    path(snake,null,'#28865d',9)
    path(snake,null,'#87c75f',2)
    ring(-87,-70,7,'#4f9849');ring(-89,-71,2,ink)
    const beam='M41 -59L41 -91M4 -84L88 -90M7 -84L-8 -52H20L7 -84M85 -90L70 -57H101L85 -90'
    path(beam,null,ink,6);path(beam,null,leaf,3)
    path('M-10 -52H22Q6 -24 -10 -52M67 -57H104Q86 -30 67 -57',leaf)
    wreath(leaf)
  }
  function stamp(draw,x,y,size){
    g.save();g.translate(x,y);g.scale(size,size);draw();g.restore()
  }
  function shields(){
    // London, with the sword of St Paul in the first quarter.
    path('M-117 -24H-4V43Q-5 76 -61 98Q-116 76 -117 43Z',silver)
    path('M-71 -23H-50V12H-5V33H-50V92L-61 97L-71 92V33H-116V12H-71Z',vermilion,null)
    path('M-95 7V2H-103V-2H-97L-94 -20L-91 -2H-85V2H-92V7Z',vermilion,null)
    // Bristol, ship sailing out of the castle gate.
    path('M4 -24H117V43Q116 76 61 98Q5 76 4 43Z',vermilion)
    path('M19 70Q68 62 101 70L61 96Z','#38687c')
    path('M88 61L113 52L102 69H86L75 79L57 71Z','#437346')
    path('M66 61V10L64 8V-1H81V13H94V-5H111V56L93 65L89 55Q79 37 75 62Z',silver)
    for(const x of [73,102]){
      path(`M${x-8} -3q7 -18 16 0Z`,leaf)
      path(`M${x} -9v-11h10v6h-10`,silver)
      path(`M${x} 8v8m0 8v8`,null,ink,4)
    }
    path('M10 48Q42 62 82 47L65 66H25Z',leaf)
    path('M35 54V-12L21 -8L35 -5M52 53V3L61 7H52',null,leaf,3)
    path('M16 2H37Q28 22 39 41H17Q7 22 16 2ZM44 14H61Q55 32 63 43H43Z',silver)
    path('M34 72L59 76M48 83L70 82',null,silver)
    stamp(wing,-61,-69,.47)
    stamp(scales,61,-69,.47)
    for(const k of [-1,1]){
      g.save();g.translate(k*54,99);g.rotate(-k*.39)
      path('M-54 -9L-48 -1L-55 7H55L48 -1L54 -9Z',leaf)
      g.fillStyle=ink
      g.font='bold 9px Georgia,serif';g.textAlign='center'
      g.fillText(k<0?'DOMINE DIRIGE NOS':'VIRTUTE ET INDUSTRIA',0,2,93)
      g.restore()
    }
  }
  function garter(){
    const gold=g.createLinearGradient(-100,-186,40,230)
    for(const [v,c] of [[0,leaf],[.3,'#c98837'],[.49,leaf],[.67,'#d99f40'],[.89,brass],[1,leaf]])gold.addColorStop(v,c)
    // Strap, turned back below the buckle.
    path('M-88 158Q-64 221 -107 255L-63 272Q-15 239 -27 184Z',gold,ink,5)
    path('M-77 172Q-60 217 -94 251L-64 263Q-32 233 -33 184Z','#982929')
    for(const [x,y] of [[-55,211],[-60,229],[-69,244]]){
      ring(x,y,5,leaf);ring(x,y,3,ink)
    }
    for(const [r,c] of [[212,ink],[207,gold],[201,ink],[198,vermilion],[193,'#842024'],
      [155,ink],[152,gold],[145,ink],[141,'#6393a3']])ring(0,0,r,c)
    shields()
    g.textAlign='center'
    g.textBaseline='middle'
    g.font='bold 37px Georgia,serif'
    const letters='GREAT WESTERN RAILWAY COMPANY'
    const widths=[...letters].map(c=>g.measureText(c).width+7)
    const arc=5.56,step=arc/widths.reduce((a,b)=>a+b)
    let angle=-arc/2
    for(let i=0;i<letters.length;i++){
      const w=widths[i]*step
      g.save();g.rotate(angle+w/2)
      g.fillStyle=ink;g.fillText(letters[i],1,-171)
      g.fillStyle=leaf;g.fillText(letters[i],0,-174)
      g.restore()
      angle+=w
    }
    path('M-42 145L37 144Q48 144 48 155V203Q48 217 36 217H-38Q-52 217 -52 204V157Z',null,ink,16)
    path('M-42 145L37 144Q48 144 48 155V203Q48 217 36 217H-38Q-52 217 -52 204V157Z',null,gold,10)
    path('M-45 174L25 180L-43 186Z',gold)
    ring(22,180,6,leaf)
  }
  stamp(garter,256,226,1)
  stamp(wing,640,132,1)
  stamp(scales,640,386,1)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

// A transfer follows the tumblehome, including every joint between
// strips of the parent plating. Atlas cutouts allow the car enamel to
// show through and share its lighting without sorting translucent faces.
let map
const materials=new Map(),sides=new Map()
export function insignia(f,k,brown){
  if(!materials.has(brown)){
    map??=transfers()
    materials.set(brown,new T.MeshLambertMaterial({
      map,alphaTest:.32,color:brown?'#f3e2c6':'#ffefd9'}))
  }
  if(!sides.has(k)){
    const positions=[],uv=[],index=[]
    function badge(x,size,u,v,pixels){
      const base=positions.length/3
      const top=1.49+size/2,bottom=top-size
      const levels=[bottom]
      for(let i=1;i<12;i++){
        const y=1.152+.904*i/12
        if(y>bottom&&y<top)levels.push(y)
      }
      levels.push(top)
      for(const [i,y] of levels.entries()){
        for(let j=0;j<2;j++){
          positions.push(k*(roll(y)+.0009),y,3.18-k*(x+(j-.5)*size))
          uv.push((u+j*pixels)/768,1-(v+(top-y)/size*pixels)/512)
        }
        if(i){
          const n=base+2*i
          index.push(n-2,n-1,n,n,n-1,n+1)
        }
      }
    }
    badge(0,.43,0,0,512)
    badge(-1.03,.213,512,0,256)
    badge(1.03,.213,512,256,256)
    const side=new T.BufferGeometry()
    side.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    side.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    side.setIndex(index)
    side.computeVertexNormals()
    sides.set(k,side)
  }
  const mesh=new T.Mesh(sides.get(k),materials.get(brown))
  mesh.receiveShadow=true
  f.add(mesh)
}
