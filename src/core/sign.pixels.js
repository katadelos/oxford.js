export function signPainter(signWidth){
  let letterBrush
  return function paintSign(){
    const {map}=this.material
    if(!import.meta.webgpu&&map.image)return
    const [,text,width,bg,fg,style]=this.userData.lazyTexture
    // The native atlas copies this surface immediately. Match the source
    // width exactly so filtering at a short sign's ends clamps to its ink.
    if(!letterBrush){
      const canvas=document.createElement('canvas')
      canvas.width=import.meta.webgpu?width:signWidth;canvas.height=64
      letterBrush=canvas.getContext('2d',{willReadFrequently:true})
    }
    const g=letterBrush
    if(import.meta.webgpu&&g.canvas.width!==width)g.canvas.width=width
    g.save()
    g.clearRect(0,0,width,64)
    g.fillStyle=bg;g.fillRect(0,0,width,64)
    if(style)shopLettering(g,text,width,fg,style)
    else{
      g.fillStyle=g.strokeStyle=fg;g.strokeRect(4,4,width-8,56)
      g.textAlign='center'
      const lines=String(text).split('\n'),step=56/lines.length
      g.font='bold '+40/lines.length+'px Georgia, serif'
      lines.forEach((line,i)=>g.fillText(line,width/2,4+(i+.75)*step,width-20))
    }
    g.restore()
    if(import.meta.webgpu)return g.canvas
    const {data}=g.getImageData(0,0,width,64)
    map.image={width,height:64,data:new Uint8Array(data.buffer)}
    map.needsUpdate=true
  }
}

// Local faces stand in for signwriters' alphabets. The lettering and
// house numbers share the same small texture as the shaded fascia.
const alphabets={
  roman:'bold 44px "Times New Roman", serif',
  egyptian:'bold 41px Rockwell, "American Typewriter", Georgia, serif',
  grotesque:'bold 42px "Arial Narrow", "Helvetica Neue", sans-serif',
  italic:'italic bold 43px "Baskerville", Georgia, serif',
  block:'900 44px "Arial Black", "Helvetica Neue", sans-serif'
}

function shopLettering(g,text,width,fg,{style,font,number}){
  const gilded=style==='oak'||style==='iron'
  const coat=g.createLinearGradient(0,0,0,64)
  coat.addColorStop(0,'#0006')
  coat.addColorStop(.24,'#fff1')
  coat.addColorStop(.8,'#0000')
  coat.addColorStop(1,'#0005')
  g.fillStyle=coat
  g.fillRect(0,0,width,64)
  const leaf=g.createLinearGradient(0,12,0,52)
  leaf.addColorStop(0,gilded?'#fff0aa':'#fff1ce')
  leaf.addColorStop(.46,gilded?'#f4d797':'#f4e4bf')
  leaf.addColorStop(.55,gilded?'#bc8847':'#e3cea8')
  leaf.addColorStop(1,gilded?'#e9c481':fg)
  g.textAlign='center'
  g.font=alphabets[font]
  const flank=number?Math.min(width*.19,145):0
  const span=width-2*flank,room=span-g.measureText(text).width
  const ends=!number&&room>90
  g.letterSpacing=Math.min(font==='italic'?3:8,Math.max(0,(room-68)/text.length))+'px'
  function paint(label,x,w){
    g.fillStyle='#140e0b'
    g.fillText(label,x+2,50,w)
    g.fillStyle=g.strokeStyle=leaf
    if(font==='egyptian'||font==='block'){
      g.lineWidth=font==='egyptian'?1.2:1.8
      g.strokeText(label,x,47,w)
    }
    g.fillText(label,x,47,w)
  }
  paint(text,width/2,span-(ends?68:20))
  if(number){
    g.letterSpacing='1px'
    for(const x of [flank/2,width-flank/2])paint(number,x,flank*.74)
  }
  g.lineWidth=1
  if(gilded)g.strokeRect(4.5,3.5,width-9,57)
  if(ends)for(const x of [19,width-19]){
    g.beginPath()
    g.moveTo(x,22);g.lineTo(x+6,32);g.lineTo(x,42);g.lineTo(x-6,32)
    g.closePath();g.fill()
  }
}
