import {leadedGlass} from '../../architecture/craft/leaded.js'
import {costs} from '../../core/inspection.js'
import * as T from 'three'

// Oxfordshire Historic Churches Trust, "Stained Glass: The Oxfordshire
// Legacy" (2016), Bartley memorials, 1841–42 and 1848. University Church
// of St Mary the Virgin, "Stained glass" (Wikipedia) locates the Pugin
// windows at the east end and in the south aisle, Kempe's (1891) at the
// west end. Figures, lead lines, choir colours and lighting are interpretive.
const panels={
  east:[0,0,7,96,448],
  choir:[676,0,3,112,448],
  west:[0,452,7,96,320],
  aisle:[676,452,4,86,320],
  clerestory:[0,776,4,112,244],
  south:[452,776,4,112,244]
}

// Each strip spans the full opening. The stone mullions sit over the
// joins, and the existing pointed outline cuts the glass to its tracery.
export function* prepareGlass(){
  if(glassMap)return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d',{willReadFrequently:true})
  const pixels=new Uint8Array(1024*1024*4)
  const lead='#231d28',gold='#ffcd66',pearl='#f1ebce',ruby='#ce2441',blue='#376ed5',green='#4daf9c'
  function fill(path,colour,width=2){
    g.fillStyle=colour
    g.fill(path)
    g.strokeStyle=lead
    g.lineWidth=width
    g.stroke(path)
  }
  function disk(x,y,r,colour){
    const p=new Path2D()
    p.arc(x,y,r,0,2*Math.PI)
    fill(p,colour)
  }
  function diamond(x,y,w,h,colour){
    const p=new Path2D()
    p.moveTo(x,y-h);p.lineTo(x+w,y);p.lineTo(x,y+h);p.lineTo(x-w,y);p.closePath()
    fill(p,colour,1.35)
  }
  function figure(y,height,robe,mantle){
    g.save()
    g.translate(0,y)
    g.scale(1,height/156)
    // Crocketed canopy, nimbus, face and folded mantle.
    fill(new Path2D('M12 57L12 21L22 35L50 2L78 35L88 21V57L50 21Z'),pearl)
    diamond(50,20,7,13,gold)
    disk(50,53,20,gold)
    disk(50,54,12,'#edb078')
    fill(new Path2D('M38 53Q36 31 57 43L63 55L53 49L44 46Z'),lead)
    fill(new Path2D('M25 139L30 81Q32 65 50 65Q68 65 70 81L76 139Z'),robe)
    fill(new Path2D('M29 75L43 67L58 97L73 80L65 126L40 106L35 135L19 126Z'),mantle)
    fill(new Path2D('M31 79L47 94L69 83L55 103Z'),pearl)
    fill(new Path2D('M18 139H82L88 150H12Z'),gold)
    g.restore()
  }
  for(const [kind,[left,top,n,w,h]] of Object.entries(panels))for(let i=0;i<n;i++){
    g.save()
    g.translate(left+w*i,top)
    g.scale(w/100,1)
    g.beginPath();g.rect(0,0,100,h);g.clip()
    const pale=kind==='clerestory'||kind==='choir'
    const colours=pale?['#dac69a','#b5b7a9','#fecf80','#e5debd','#a4bdc4']:[ruby,blue,'#173778','#8a193e',green]
    const j=i+kind.length
    g.fillStyle=lead
    g.fillRect(0,0,100,h)
    for(let row=0;row<h/16+1;row++)for(let col=0;col<=4;col++){
      diamond(col*24+(row%2)*12,row*16,12,16,colours[(row*row+j*3+col*7+row*col)%5])
    }
    for(const x of [11,89]){
      g.fillStyle=gold;g.fillRect(x-4,0,8,h)
      for(let y=6;y<h;y+=23)diamond(x,y,6,10,(i+y)%2?ruby:blue)
    }
    const colour=[ruby,blue,green,pearl,ruby,green,blue]
    if(kind==='east'){
      figure(122,116,pearl,colour[i])
      figure(244,187,colour[6-i],colour[i])
    }else if(!pale)figure(h*.32,h*.63,kind==='west'?pearl:colour[i+1],colour[(i+2)%7])
    for(const y of pale?[h*.28,h*.68]:[h*.19]){
      disk(50,y,24,gold)
      disk(50,y,20,colour[(i+1)%7])
      for(const [x,v] of [[0,10],[0,-10],[10,0],[-10,0]])disk(50+x,y+v,7,pearl)
      disk(50,y,6,ruby)
    }
    // Dark head, warmer lower register and a little shadow at each jamb.
    const shade=g.createRadialGradient(49,h*.69,4,50,h*.65,h*.73)
    shade.addColorStop(0,'#19092400')
    shade.addColorStop(1,'#100e25cf')
    g.fillStyle=shade;g.fillRect(0,0,100,h)
    g.restore()
    // Resolve each painted light while its paths are still local. Leaving
    // the whole canvas deferred makes WebKit rasterise it during flight.
    const strip=g.getImageData(left+w*i,top,w,h).data
    for(let row=0;row<h;row++){
      pixels.set(strip.subarray(row*w*4,(row+1)*w*4),((top+row)*1024+left+w*i)*4)
    }
    yield
  }
  canvas.width=0
  const map=new T.DataTexture(pixels,1024,1024)
  map.generateMipmaps=map.flipY=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  glassMap=map
}

let glassMap
export function churchGlass(painting){
  const positions=[],uv=[],colours=[],openings=[]
  // One mesh serves the church. Keep each painted strip with its own
  // aperture for workshop sections, including isolated tracery studies.
  const panes=costs&&{vertices:positions,indices:[]}
  if(costs&&!painting)for(const _ of prepareGlass()){}
  function add(f,outline,x,y,w,h,kind,triplet,depth=.035){
    if(costs)costs.slice(panes,f,'painted')
    const [left,top,n,pitch,height]=(painting?.panels??panels)[kind]
    const strength=kind==='clerestory'?.56:kind==='choir'?.87:1.18
    const power=strength*(.84+.16*Math.cos(x*1.7))
    // Reuse a triplet of the painted lights between the paler choir
    // bays. The three lights line up with the same transom and mullions.
    const u0=triplet===undefined?left:triplet*panels.east[3]
    const width=n*(triplet===undefined?pitch:panels.east[3])
    for(let i=1;i<outline.length-1;i++)for(const j of [0,i,i+1]){
      const [u,v]=outline[j],[a,b]=f.point(u,depth)
      positions.push(a,v,b)
      uv.push((u0+(.5+(u-x)/w)*width)/1024,1-(top+(1-(v-y)/h)*height)/1024)
      colours.push(power,power,power)
    }
    // Use the same oriented opening for the pool of light on the stone.
    const [a,b]=f.point(x,depth),[c,d]=f.point(x+1,depth)
    openings.push({centre:new T.Vector3(a,y+h*.42,b),along:new T.Vector3(c-a,0,d-b),w,h,power})
  }
  function mesh(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geometry.computeVertexNormals()
    const material=leadedGlass(painting?.map??glassMap)
    const windows=new T.Mesh(geometry,material)
    windows.userData.openings=openings
    windows.receiveShadow=true
    if(costs)costs.merged(windows,panes)
    return windows
  }
  return {add,mesh}
}
