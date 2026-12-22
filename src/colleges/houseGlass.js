import {CanvasTexture,SRGBColorSpace} from 'three'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'

// Dearmer (1899), Glass in the Transepts, Glass in the Aisles, and
// pp.105–108. Interpret the principal colour masses, canopies and
// separate narrative tiers at exterior scale, not individual portraits.
let painting
function paint(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d')
  const ink='#1b1d2a',gold='#d6aa55',ivory='#e5dac0',blue='#2b5284',ruby='#932e39'
  const colours=[blue,ruby,'#428071','#685183',gold,'#497799']
  g.fillStyle=ink
  g.fillRect(0,0,1024,1024)
  g.strokeStyle=ink
  g.lineWidth=1.6
  function fill(c){
    g.fillStyle=c
    g.fill()
    g.stroke()
  }
  function disk(x,y,r,c){
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    fill(c)
  }
  function lozenge(x,y,a,b,c){
    g.beginPath()
    g.moveTo(x-a,y)
    g.lineTo(x,y-b)
    g.lineTo(x+a,y)
    g.lineTo(x,y+b)
    g.closePath()
    fill(c)
  }
  function flower(x,y,r,c){
    for(let i=0;i<6;i++)disk(x+r*.64*Math.cos(i*Math.PI/3),y+r*.64*Math.sin(i*Math.PI/3),r*.34,c)
    disk(x,y,r*.34,gold)
  }
  // Ten radial sectors. Keep the lead lines concentric with the stone
  // hub and the outer rosettes inside the lobes of the wheel.
  g.save()
  g.translate(224,224)
  g.rotate(Math.PI/10)
  for(let i=0;i<10;i++){
    for(let j=0;j<7;j++){
      const a=35+20*j
      for(let k=-2;k<2;k++){
        g.beginPath()
        g.arc(0,0,a,k*Math.PI/20,(k+1)*Math.PI/20)
        g.arc(0,0,a+20,(k+1)*Math.PI/20,k*Math.PI/20,true)
        g.closePath()
        fill(j===0||j===6?ruby:[blue,'#23456b','#396d90'][(i+j+k+2)%3])
      }
    }
    disk(98,0,24,gold)
    disk(98,0,21,ruby)
    flower(98,0,17,ivory)
    flower(147,0,14,gold)
    g.rotate(Math.PI/5)
  }
  disk(0,0,34,blue)
  flower(0,0,28,ivory)
  g.restore()
  const panels={wheel:[0,0,1,448,448],latin:[448,0,3,92,504],frideswide:[724,0,4,75,504],
    lady:[0,514,4,62,510],north:[248,514,5,59,510],choir:[543,514,3,65,510],
    lancet:[738,514,1,54,510],pair:[792,514,2,41,510],clerestory:[874,514,1,46,510],
    hall:[920,514,4,26,510]}
  function figure(x,y,r,c){
    disk(x,y-r*1.59,.52*r,gold)
    disk(x,y-r*1.51,.32*r,'#ecd4a6')
    g.beginPath()
    g.moveTo(x,y-1.23*r)
    g.lineTo(x+.61*r,y-.82*r)
    g.lineTo(x+.81*r,y+1.59*r)
    g.lineTo(x-.85*r,y+1.59*r)
    g.lineTo(x-.55*r,y-.8*r)
    g.closePath()
    fill(c)
    lozenge(x-r*.19,y+.22*r,.31*r,1.17*r,ivory)
    disk(x+.19*r,y-.37*r,.15*r,ivory)
  }
  for(const [kind,[x,y,n,w,h]] of Object.entries(panels)){
    if(kind==='wheel')continue
    for(let i=0;i<n;i++){
      const u=x+w*(i+.5),pale=kind==='latin'||kind==='clerestory'
      g.save()
      g.beginPath()
      g.rect(u-w/2,y,w,h)
      g.clip()
      const tones=pale?['#b8bfaf','#979f94','#bcb495']:['#263d60','#294264','#36516d']
      const spacing=w/7
      g.lineWidth=1
      for(let j=-1;j<44;j++)for(let k=-4;k<=4;k++){
        const a=u+k*spacing,b=y+j*12+(k%2)*6
        lozenge(a,b,spacing/2,6,tones[(j+k+6)%3])
        if(pale&&!(j%3))lozenge(a,b,1.2,2.7,'#526459')
      }
      for(let j=0;j<33;j++)for(const k of [-1,1])disk(u+k*w*.414,y+8+j*16,5,j%2?ruby:gold)
      if(kind==='hall'){
        // Pale quarried glass behind a small register of heraldic colour.
        // Shield tinctures and divisions are conjectural.
        g.fillStyle='#9eaaa6'
        g.fillRect(u-w/2,y,w,h)
        g.lineWidth=1
        for(let j=0;j<34;j++)for(let k=-1;k<=1;k++)
          lozenge(u+k*w/2,y+j*15+Math.abs(k)*7.5,w/2,7.5,(j+k)%3?'#9eaaac':'#b4b9ae')
        g.beginPath()
        g.moveTo(u-10,y+319)
        g.lineTo(u+10,y+319)
        g.quadraticCurveTo(u+11,y+342,u,y+348)
        g.quadraticCurveTo(u-11,y+342,u-10,y+319)
        fill(i%2?blue:ruby)
        lozenge(u,y+331,6,9,gold)
        g.restore()
        continue
      }
      g.lineWidth=1.6
      const rows=kind==='frideswide'?4:kind==='lady'?2:1
      for(let j=0;j<rows;j++){
        const v=y+h*(.339+.624*(j+.5)/rows),r=w*(rows===4?.297:.391)
        const tall=rows===1?2.23:1
        g.save()
        g.translate(u,v)
        g.scale(1,tall)
        g.translate(-u,-v)
        lozenge(u,v,.404*w,r*1.66,gold)
        lozenge(u,v,.358*w,r*1.5,i%2?blue:ruby)
        disk(u,v-r*.7,r*.61,blue)
        figure(u,v,r*.702,colours[(i+j+2)%6])
        g.restore()
      }
      flower(u,y+h*.224,w*.29,ivory)
      g.fillStyle=ink
      for(let j=1;j<9;j++)g.fillRect(u-w/2,y+j*h/9,w,2)
      g.restore()
    }
  }
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return {map,panels}
}

// Each elevation is a child of the same front frame. churchGlass uses
// its point() transform once when batching all the panes of this range.
export function glazed(g){
  const atlas=churchGlass(painting??=paint())
  for(const f of [g.front,g.rear,g.left,g.right])f.paint=atlas
  g.front.beforeBatch(()=>g.front.add(atlas.mesh()))
  return g
}
