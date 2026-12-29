import * as T from 'three'

// The Chapel, St Peter’s College (chapel-ceiling-1440x961.jpg).
// Holiday's 1874 east glass survives in the west window. Two tiers of
// figures under gold canopies on a much larger field of clear quarries.
// Interpret the robes and iconography. Omit the later shields and keep
// the panels in their original window.
function light(g,n){
  const lead='#35272a',gold='#d6a43c',ivory='#f4e3b6',ruby='#91322d'
  const blue='#425474',teal='#437b74',flesh='#e4b47f'
  const robe=[blue,ruby,ivory,ruby,teal,ivory,teal,blue,gold,ruby][n]
  const coat=[ivory,gold,ruby,ivory,ivory,ruby,gold,ivory,blue,ivory][n]
  const poly=(col,...points)=>{
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    g.closePath()
    g.fillStyle=col;g.fill();g.stroke()
  }
  const disk=(x,y,r,c)=>{
    g.beginPath();g.arc(x,y,r,0,Math.PI*2)
    g.fillStyle=c;g.fill();g.stroke()
  }
  g.strokeStyle=lead;g.lineWidth=2.1
  g.fillStyle='#e3dab9';g.fillRect(5,93,150,218)
  for(const k of [-1,1]){
    g.save();g.translate(80,0);g.scale(k,1)
    poly(ivory,[48,284],[48,98],[65,98],[65,284])
    poly(gold,[45,106],[58,84],[69,106],[65,119],[47,119])
    poly(gold,[43,292],[46,279],[66,279],[70,292])
    poly(gold,[46,99],[57,38],[68,99])
    for(const h of [55,69,83])disk(57,h,5,ivory)
    poly(ivory,[0,26],[57,89],[52,96],[0,44])
    for(let i=0;i<5;i++)disk(i*10+7,42+i*11,5,gold)
    poly(blue,[0,77],[23,58],[49,91],[25,85],[0,97])
    g.restore()
  }
  poly(gold,[66,30],[76,26],[80,5],[85,26],[94,30],[81,43])
  poly(gold,[9,289],[151,289],[154,302],[6,302])
  g.save()
  g.translate(80,0)
  if(n%5>2)g.scale(-1,1)
  disk(0,125,29,n===2?ruby:gold)
  disk(0,124,23,n===2?gold:ivory)
  disk(0,125,18,lead)
  poly(flesh,[-11,117],[2,120],[14,117],[15,132],[9,144],[-2,145],[-10,136])
  disk(1,126,1.2,lead);disk(11,125,1,lead)
  poly(lead,[-8,134],[6,138],[14,135],[5,151],[-8,143])
  poly(robe,[-11,145],[-26,155],[-23,204],[-33,282],[34,282],[22,213],[24,151],[13,143],[1,153])
  poly(coat,[-15,143],[-31,153],[-42,194],[-36,213],[-30,268],[7,240],[28,189],[31,159],
    [19,148],[11,188],[-8,204],[-17,176])
  poly(flesh,[-29,188],[-18,179],[-3,195],[-7,200],[-21,198])
  poly(flesh,[12,185],[28,182],[33,194],[18,201],[10,195])
  poly(gold,[-24,262],[-13,211],[-17,249],[3,226])
  for(const x of [-23,-7,13])poly(ivory,[x,279],[x+9,236],[x+5,277])
  if(n%3===1)poly(ivory,[-3,172],[23,168],[32,196],[5,202])
  if(n===2){
    poly(gold,[0,154],[-4,180],[4,180])
    disk(-9,195,10,blue)
  }
  g.restore()
}

export function holiday(f,width,spring){
  const canvas=document.createElement('canvas')
  canvas.width=800;canvas.height=640
  const g=canvas.getContext('2d')
  const xyz=[],uv=[],indices=[]
  const pitch=width/5,w=pitch-.17
  for(let i=0;i<10;i++){
    const j=i%5,k=Math.floor(i/5)
    g.save();g.translate(160*j,320*k)
    light(g,i)
    g.restore()
    const x=(2-j)*pitch,y=spring-.012-w-2.223*k
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      xyz.push(x+(.5-u)*w,y+(v-.5)*2*w,-.214)
      uv.push((j+u)/5,(1-k+v)/2)
    }
    const a=i*4
    indices.push(a,a+1,a+2,a,a+2,a+3)
  }
  const geo=new T.BufferGeometry(),map=new T.CanvasTexture(canvas)
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  f.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.4})))
}
