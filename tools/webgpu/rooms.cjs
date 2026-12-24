// Opaque, non-enterable windows use a set of period room elevations.
// Each row has a back wall, return, floor/ceiling and a freestanding
// layer. Bake the colours and filtering here, leaving the ray to the GPU.
const fs=require('node:fs')
const path=require('node:path')
const {gzipSync}=require('node:zlib')

module.exports=function bake(site){
  const size=128,width=4*size,height=8*size
  const bytes=Buffer.alloc(width*height*4)
  let origin=0
  function rect(x,y,w,h,c){
    for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++){
      bytes.writeUInt32BE((c*256+255)>>>0,origin+(v*width+u)*4)
    }
  }
  const rooms=[0xb19975,0x748371,0x906657,0x788189,0xb4a988,0x977669,0x949973]
  const cloth=[0x6e3727,0x2c4b42,0x6b503a,0x573132,0x3f5042,0x495051,0x63362c]
  for(let i=0;i<rooms.length;i++){
    const wall=rooms[i],wood=0x493226,brass=0xbd995c
    for(let side=0;side<2;side++){
      origin=4*size*(i*width+side)
      rect(0,0,128,128,wall)
      for(let u=0;u<128;u+=8){
        rect(u,0,1,90,wall-0x10100a)
        if(i%2)for(let y=4;y<90;y+=10)rect(u+3,y,2,3,wall-0x131311)
      }
      rect(0,0,128,7,0xd2c6af)
      rect(0,7,128,2,0x695442)
      rect(0,89,128,39,wood)
      for(let u=0;u<128;u+=16)rect(u+2,94,12,29,0x634732)
      rect(0,122,128,6,0x36291f)
      const a=side?17:49
      if(side){
        rect(a,27,37,101,0x412d21)
        rect(a+3,30,31,98,0x714e34)
        for(let x=a+5;x<=a+20;x+=15)for(let y=35;y<110;y+=44)rect(x,y,12,38,0x573825)
        rect(a+29,79,3,3,brass)
      }else if(i%3===1){
        rect(9,24,110,104,wood)
        for(let y=29;y<115;y+=19){
          rect(14,y,100,16,0x261e1a)
          for(let x=15;x<111;x+=4){
            const h=10+(x*y+i)%6
            rect(x,y+16-h,3,h,cloth[(x+y)%7])
            rect(x,y+18-h,3,1,brass)
          }
        }
      }else{
        rect(a-8,28,47,43,wood)
        rect(a-6,30,43,39,brass)
        rect(a-3,33,37,33,0x404036)
        rect(a-3,33,37,13,0x82939a)
        rect(a,77,32,51,0x302826)
        rect(a+5,82,22,46,0x171513)
        rect(a-3,74,38,4,wood)
      }
    }
    origin=4*size*(i*width+2)
    rect(0,0,128,128,0x72513c)
    for(let u=0;u<128;u+=8)rect(u,0,1,128,wood)
    rect(14,25,100,84,cloth[i])
    rect(17,28,94,78,0x907353)
    rect(19,30,90,74,cloth[i])
    origin=4*size*(i*width+3)
    const x=10+(i*13)%50
    rect(x,88,53,6,wood)
    for(const k of [x+3,x+47])rect(k,94,3,34,wood)
    rect(x+10,69,2,19,brass)
    rect(x+6,87,10,1,brass)
    for(let k=0;k<11;k++)rect(x+6-(k>>2),61+k,10+2*(k>>2),1,0xffda91)
    for(let k=0;k<4;k++)rect(x+28+k%2,85-3*k,16,3,cloth[(i+k)%7])
    rect(x+56,78,15,28,wood)
    rect(x+58,80,11,19,cloth[i])
    rect(x+56,106,2,22,wood)
    rect(x+69,106,2,22,wood)
  }
  // Last row stores a height-integrated atmosphere. Each axis is a ray
  // endpoint in metres, with extra resolution in the lowest 100 metres.
  // R is the molecular column, G aerosols and B near-ground mist.
  const columns=width-64
  for(let j=0;j<size;j++)for(let i=0;i<columns;i++){
    const a=2500*(i/(columns-1))**2,b=2500*(j/(size-1))**2
    const k=4*((height-size+j)*width+i)
    for(const [l,h] of [8000,360,38].entries()){
      const depth=a===b?Math.exp(-a/h):h*(Math.exp(-a/h)-Math.exp(-b/h))/(b-a)
      bytes[k+l]=Math.round(255*depth)
    }
    bytes[k+3]=255
  }
  // The clear atmosphere uses the rightmost 64 columns. Sky and
  // geometry sample the same transfer at the horizon.
  const air=require('../../src/lighting/airData.js').default
  for(let y=0;y<32;y++){
    bytes.set(air.subarray(y*256,(y+1)*256),4*((height-size+y)*width+columns))
  }
  const levels=[bytes]
  for(let w=width;w>32;w/=2){
    const src=levels.at(-1),dst=Buffer.alloc(src.length/4)
    for(let y=0;y<w;y++)for(let x=0;x<w/2;x++){
      const j=4*(y*w/2+x),k=8*(y*w+x)
      for(let c=0;c<4;c++){
        const n=k+c
        dst[j+c]=(src[n]+src[n+4]+src[n+4*w]+src[n+4*w+4]+2)>>2
      }
    }
    levels.push(dst)
  }
  fs.writeFileSync(path.join(site,'rooms.bin'),gzipSync(Buffer.concat(levels)))
}
