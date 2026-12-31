import * as T from 'three'

// Culham Station, Oxford Horse Trams, photograph of the car thought to be
// at Cowley Road. A route board on the side, and Taunt POX0103892 shows
// a pale panel on the back. The words, colours and hand are reconstructed.
// Order follows the two lines and direction bit in services/transport.rs.
const ends=[['COWLEY','ROAD'],['RAILWAY','STATIONS'],['NEW','HINKSEY'],['BANBURY','ROAD']]
const ink='#202732',lake='#76252b',ochre='#c19042'

// Condensed signwriter's capitals. Ten units to the cap line. The broad
// stems carry a small square serif, the bowls swell beyond the baseline.
// Contours after the first are counters. Four coordinates turn a curve.
const letters={
  A:['0 0 0 1 1 1 3.5 10 5 10 7.5 1 8.5 1 8.5 0 4.5 0 4.5 1 5.4 1 4.9 3 2.7 3 2.2 1 3.2 1 3.2 0','3 4.2 4.6 4.2 3.8 7.6'],
  B:['0 0 0 1 1 1 1 9 0 9 0 10 4.1 10 Q7.4 10 7.4 7.6 Q7.4 5.8 5.5 5.3 Q7.8 5 7.8 2.8 Q7.8 0 4 0','3 5.8 3.7 5.8 Q5.3 5.8 5.3 7.5 Q5.3 9 3.8 9 3 9','3 1 3.9 1 Q5.6 1 5.6 2.8 Q5.6 4.7 3.7 4.7 3 4.7'],
  C:['7 3 Q6.8 -.2 3.8 -.2 Q0 -.2 0 5 Q0 10.2 4 10.2 Q5 10.2 5.8 9.6 6 10 7 10 7 6.6 5.8 6.6 Q5.6 9.1 4.1 9.1 Q2.2 9.1 2.2 5 Q2.2 1 4.2 1 Q5.7 1 5.8 3'],
  D:['0 0 0 1 1 1 1 9 0 9 0 10 3.7 10 Q8 10 8 5 Q8 0 3.7 0','3 1 3.7 1 Q5.8 1 5.8 5 Q5.8 9 3.7 9 3 9'],
  E:['0 0 0 1 1 1 1 9 0 9 0 10 7 10 7 7 5.9 7 5.6 8.9 3 8.9 3 5.7 4.2 5.7 4.2 6.7 5.2 6.7 5.2 3.5 4.2 3.5 4.2 4.5 3 4.5 3 1.1 5.8 1.1 6.1 3.2 7.2 3.2 7.2 0'],
  F:['0 0 0 1 1 1 1 9 0 9 0 10 7 10 7 7 5.9 7 5.6 8.9 3 8.9 3 5.7 4.2 5.7 4.2 6.7 5.2 6.7 5.2 3.5 4.2 3.5 4.2 4.5 3 4.5 3 1 4.4 1 4.4 0'],
  H:['0 0 0 1 1 1 1 9 0 9 0 10 3.8 10 3.8 9 3 9 3 5.7 5.2 5.7 5.2 9 4.4 9 4.4 10 8.2 10 8.2 9 7.2 9 7.2 1 8.2 1 8.2 0 4.4 0 4.4 1 5.2 1 5.2 4.5 3 4.5 3 1 3.8 1 3.8 0'],
  I:['0 0 0 1 1 1 1 9 0 9 0 10 4 10 4 9 3 9 3 1 4 1 4 0'],
  K:['0 0 0 1 1 1 1 9 0 9 0 10 4 10 4 9 3 9 3 5.5 5.7 9 4.8 9 4.8 10 8.2 10 8.2 9 7.3 9 4.9 6 7.5 1 8.4 1 8.4 0 4.5 0 4.5 1 5.3 1 3.5 4.5 3 3.8 3 1 4 1 4 0'],
  L:['0 0 0 1 1 1 1 9 0 9 0 10 4.3 10 4.3 9 3 9 3 1.1 5.4 1.1 5.8 3.3 7 3.3 7 0'],
  N:['0 0 0 1 1 1 1 9 0 9 0 10 3.1 10 6.1 3.9 6.1 9 5 9 5 10 8.3 10 8.3 9 7.3 9 7.3 0 5.8 0 2.2 7.2 2.2 1 3.2 1 3.2 0'],
  O:['0 5 Q0 10.2 3.9 10.2 Q7.8 10.2 7.8 5 Q7.8 -.2 3.9 -.2 Q0 -.2 0 5','2.2 5 Q2.2 .9 3.9 .9 Q5.6 .9 5.6 5 Q5.6 9.1 3.9 9.1 Q2.2 9.1 2.2 5'],
  R:['0 0 0 1 1 1 1 9 0 9 0 10 4 10 Q7.5 10 7.5 7.4 Q7.5 5.7 5.6 5 Q6.9 4.5 7 3 7.3 1 8.2 1 8.2 0 5.5 0 5 3 Q4.8 4.5 3.6 4.5 3 4.5 3 1 4 1 4 0','3 5.6 3.8 5.6 Q5.3 5.6 5.3 7.3 Q5.3 9 3.8 9 3 9'],
  S:['0 0 0 3.4 1.1 3.4 Q1.5 1 3.4 1 Q5 1 5 2.3 Q5 3.3 2.8 4.1 Q0 5.2 0 7.4 Q0 10.2 3.4 10.2 Q4.5 10.2 5.4 9.6 5.6 10 6.5 10 6.5 6.9 5.4 6.9 Q5 9.1 3.3 9.1 Q1.8 9.1 1.8 7.9 Q1.8 7 4.1 6.1 Q6.9 5 6.9 2.8 Q6.9 -.2 3.5 -.2 Q2 -.2 1.2 .5 1 0'],
  T:['0 7 0 10 7.4 10 7.4 7 6.3 7 6 8.9 4.7 8.9 4.7 1 5.9 1 5.9 0 1.5 0 1.5 1 2.7 1 2.7 8.9 1.4 8.9 1.1 7'],
  U:['0 10 4 10 4 9 3 9 3 3 Q3 1.1 4.5 1.1 Q6.1 1.1 6.1 3 6.1 9 5 9 5 10 8.3 10 8.3 9 7.3 9 7.3 3 Q7.3 -.2 4.2 -.2 Q1 -.2 1 3 1 9 0 9'],
  W:['0 10 3.9 10 3.9 9 3.1 9 4.1 3.6 5.6 10 7.1 10 8.5 3.6 9.7 9 8.7 9 8.7 10 12 10 12 9 11 9 9 0 7.4 0 5.9 6.3 4.4 0 2.9 0 1 9 0 9'],
  X:['0 0 0 1 1 1 3.2 4.8 1 9 0 9 0 10 4 10 4 9 3.3 9 4.5 6.6 5.8 9 5 9 5 10 8.3 10 8.3 9 7.3 9 5.1 5.4 7.4 1 8.4 1 8.4 0 4.5 0 4.5 1 5.2 1 3.8 3.6 2.4 1 3.3 1 3.3 0'],
  Y:['0 10 4 10 4 9 3.2 9 4.7 5.6 6.2 9 5.3 9 5.3 10 8.5 10 8.5 9 7.6 9 5.2 4.4 5.2 1 6.3 1 6.3 0 2.1 0 2.1 1 3.2 1 3.2 4.4 1 9 0 9']
}

function trace(path,text){
  const points=text.split(' ')
  path.moveTo(+points[0],+points[1])
  for(let i=2;i<points.length;){
    const x=points[i++],y=+points[i++]
    if(x[0]==='Q')path.quadraticCurveTo(+x.slice(1),y,+points[i++],+points[i++])
    else path.lineTo(+x,y)
  }
  path.closePath()
  return path
}
const cuts=new Map()
function glyph(ch){
  if(!cuts.has(ch)){
    const [outline,...holes]=letters[ch],shape=trace(new T.Shape(),outline)
    shape.holes=holes.map(h=>trace(new T.Path(),h))
    const g=new T.ShapeGeometry(shape,5)
    g.computeBoundingBox()
    cuts.set(ch,g)
  }
  return cuts.get(ch)
}
function paint(f,text,x,y,width,h,tint){
  const run=Array.from(text,ch=>ch===' '?null:glyph(ch))
  const advance=g=>g?g.boundingBox.max.x+1.1:3.6
  const scale=width/(run.reduce((sum,g)=>sum+advance(g),0)-1.1)
  let at=x-width/2
  for(const g of run){
    if(g)f.surface(g.clone().scale(scale,h/10,1).translate(at,y-h/2,.003),tint)
    at+=scale*advance(g)
  }
}

export function routeBoards(f,route){
  const [upper,lower]=ends[route]
  for(const s of [-1,1]){
    f.placed(s*2.748,3.489,s<0?-.236:0,s*Math.PI/2,()=>{
      paint(f,upper,0,.107,Math.min(.813,.147*upper.length),.154,lake)
      paint(f,lower,0,-.111,Math.min(.858,.149*lower.length),.16,ink)
      for(const k of [-1,1])f.box(k*.204,0,.003,.347,.005,.002,ochre)
      f.box(0,0,.003,.024,.024,.002,lake,0,Math.PI/4)
    })
    f.placed(0,3.247,s*.998,s<0?Math.PI:0,()=>{
      paint(f,route<2?'RAILWAY STATIONS':'BANBURY ROAD',-.991,0,1.375,.136,ink)
      paint(f,'CARFAX',.106,0,.648,.158,lake)
      paint(f,route<2?'COWLEY ROAD':'NEW HINKSEY',1.134,0,1.08,.136,ink)
      for(const x of [-.261,.511])f.box(x,0,.003,.038,.038,.002,ochre,0,Math.PI/4)
    })
  }
}
