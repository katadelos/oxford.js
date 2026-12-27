import * as T from 'three'
import {strip,binding,bookHeight} from './humfreyBindings.js'
import {paintCeiling} from './humfreyCeilingPaint.js'

// The warm ground and blocked-in shoulders can be seen before the
// theatre portraits load, and in workshops without the theatre assets.
function underpaint(g,x,y,i){
  g.save()
  g.translate(x+128,y+96)
  g.scale(i%2?-1:1,1)
  const light=g.createRadialGradient(-30,-42,8,0,0,122)
  light.addColorStop(0,'#775438');light.addColorStop(1,'#32231b')
  g.fillStyle=light;g.fillRect(-116,-84,232,168)
  g.fillStyle=['#502d25','#2a2421','#382b22','#242025'][i]
  g.fill(new Path2D('M-102 84Q-97 13 -37 13Q-67 -4 -58 -36Q-58 -70 -7 -69Q41 -70 46 -43Q65 -21 37 12Q103 22 101 84Z'))
  g.fillStyle='#997453'
  g.fill(new Path2D('M-42 -33Q-10 -35 -3 -53Q21 -44 22 -17L9 7L-12 14Q-34 13 -42 -33'))
  g.fillStyle='#cdb991'
  g.fill(new Path2D(i%2?'M-39 6L-8 16L29 4L13 27L-26 31Z':'M-35 7L-4 17L20 11L5 46L-26 42Z'))
  g.restore()
}

// One lazy atlas and indexed draw for the three interiors. The upper
// half holds the roof, gallery soffits and portraits. Bindings below.
export function paint(map){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d')
  function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect('#241813',0,0,1024,1024)
  paintCeiling(g)
  paintBooks(g)

  // Period likenesses already packed with the theatre stand in for
  // the hanging. Neither their subjects nor their order is exact.
  const art=document.getElementById('sheldonian')?.dataset
  const portraits=new T.ImageLoader(new T.LoadingManager(()=>{map.needsUpdate=true}))
  for(const [i,key] of ['wren','sheldon','ormonde','crewe'].entries()){
    const x=512+i%2*256,y=Math.floor(i/2)*192
    rect('#daab54',x+4,y+4,248,184)
    rect('#43281a',x+8,y+8,240,176)
    underpaint(g,x,y,i)
    if(art?.[key])portraits.load(art[key],image=>g.drawImage(image,x+12,y+12,232,168))
  }
  return canvas
}

// c.1905. A. Clark, A Bodleian Guide for Visitors (1906), pp.36–7, 47–9.
// Unchained in 1757–61. The folios show their backs. Detached chains were
// exhibited in Arts End. Colour and tooling after D. Iliff, Interior 1 & 2
// (2014), sets and individual bindings conjectural.
const calf=['#884928','#ac7643','#603628','#805038','#512c22','#ab865c',
  '#97552d','#654031','#45332a','#ae7853','#713e28','#c6ab76']

// Four courses of eight complete strips in the lower half of the heraldry
// atlas. Each strip ends at a board joint, even on the narrow aisle ends.
function paintBooks(g){
  function fill(c,x,y,w,h){
    g.fillStyle=c
    g.fillRect(x,y,w,h)
  }
  for(let t=0;t<32;t++){
    let x=t%8*128
    for(const [j,w] of strip(t).entries()){
      const mark=binding(t,j),h=bookHeight(mark),y=638+128*Math.floor(t/8)-h
      fill(calf[(mark+Math.floor(t/4))%calf.length],x+1,y,w-1,h)
      const roll=g.createLinearGradient(x,y,x+w,y)
      for(const [p,c] of [[0,'#1a0f0aaf'],[.14,'#f1c99844'],[.51,'#edbc840d'],[1,'#170e0cc0']])
        roll.addColorStop(p,c)
      fill(roll,x,y,w,h)
      // Raised cords, paired fillets, leather label and occasional paper ticket.
      const gilt=mark%3?'#d6a652':'#a5774a',label=['#60231b','#2f3125','#402218'][mark%3]
      const pitch=(h-16)/5
      for(let k=0;k<=5;k++){
        const line=y+6+Math.round(k*pitch)
        fill('#25150f9c',x+1,line,w-1,4)
        fill(gilt,x+2,line-1,w-4,1)
        fill('#f0c4788a',x+2,line+1,w-4,1)
        if(w>20&&k>1&&k<5&&mark%2){
          fill(gilt,x+w/2-1,line+pitch/2-1,2,5)
          fill(gilt,x+w/2-3,line+pitch/2+1,6,1)
        }
      }
      if(mark%4||t%5===2){
        fill(label,x+2,y+10+pitch,w-3,pitch-5)
        for(let k=0;k<3;k++)fill(gilt,x+4+k,y+13+pitch+3*k,w-8-k*2,1)
      }
      if(mark%7===0||mark%11===0)fill('#d5bd8b',x+3,y+h-23,w-6,11)
      x+=w
    }
  }
}
