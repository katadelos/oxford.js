// Raster inputs used by shared geometry modules. Compiler workers have their
// own globals and can release the canvas backing stores when the stage ends.
const {createCanvas,Image,ImageData,Path2D,loadImage,Canvas}=require('../.cache/oxford/node_modules/@napi-rs/canvas')

function install({elements={},root=process.cwd()}={}){
  const baseURI=require('node:url').pathToFileURL(root+'/').href
  function canvas(width=300,height=150){
    const surface=createCanvas(width,height)
    // Texture packers distinguish raw pixels from canvases by image.data.
    // The native canvas exposes a method with the same name.
    surface.data=undefined
    return surface
  }
  const document={
    baseURI,
    getElementById:id=>elements[id]??null,
    createElementNS(_,tag){
      // Three.ImageLoader registers one handler of each kind before
      // assigning the source. Keep a real Image for Canvas.drawImage.
      if(tag!=='img')throw Error('Unexpected compiler element: '+tag)
      const image=new Image()
      image.addEventListener=(type,listener)=>{image['on'+type]=listener}
      image.removeEventListener=type=>{image['on'+type]=null}
      return image
    },
    createElement(tag){
      if(tag==='canvas')return canvas()
      throw Error('Unexpected compiler element: '+tag)
    }
  }
  async function createImageBitmap(source,options={}){
    const image=source instanceof Blob?await loadImage(Buffer.from(await source.arrayBuffer())):source
    const w=options.resizeWidth??image.width,h=options.resizeHeight??image.height
    const target=canvas(w,h)
    const ctx=target.getContext('2d')
    ctx.imageSmoothingQuality=options.resizeQuality??'high'
    if(image instanceof ImageData)ctx.putImageData(image,0,0)
    else ctx.drawImage(image,0,0,w,h)
    target.close=()=>{target.width=target.height=1}
    return target
  }
  Object.assign(globalThis,{self:globalThis,location:new URL(baseURI),document,OffscreenCanvas:canvas,HTMLCanvasElement:Canvas,
    Image,ImageData,Path2D,createImageBitmap})
}
module.exports={install,createCanvas,loadImage}
