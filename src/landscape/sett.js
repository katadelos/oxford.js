import * as THREE from 'three';
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}

// One repeating 4 m sample. RGB holds dressed setts for the market, bridges
// and tramway. Alpha holds the broken stone in the adjacent road metal.
let stone;
export function setts() {
  if(stone)return stone;
  const n=512,rand=random(1898),data=new Uint8ClampedArray(n*n*4);
  for(let row=0;row<32;row++){
    const count=15+Math.floor(rand()*4),pitch=n/count;
    const start=Math.round((row%2)*pitch*.5+rand()*6);
    let left=start;
    for(let i=1;i<=count;i++){
      const right=start+Math.round(pitch*i+(i===count?0:rand()*7-3.5));
      const base=157+(rand()-.5)*41,warm=(rand()-.43)*18;
      const slant=rand()*1.4-.7;
      for(let y=0;y<16;y++)for(let x=left;x<right;x++){
        const k=4*((row*16+y)*n+(x&511));
        const dx=x-left+.5,dy=y+.5+slant*(dx/(right-left)-.5);
        const a=Math.min(dx,dy),b=Math.min(right-x-.5,16-dy);
        const corner=Math.min(dx,right-x-.5)+Math.min(dy,16-dy);
        const edge=Math.min(a,b,corner*.67-.65)+rand()*.85-.42;
        const grit=rand()-.5;
        let tone=base+grit*39+rand()*15;
        if(edge<.75)tone=83+grit*29;
        else if(edge<2.7)tone+=(a<b?12:-21)*(2.7-edge);
        data[k]=tone+warm+5;
        data[k+1]=tone;
        data[k+2]=tone-warm-9;
        data[k+3]=128+grit*82;
      }
      left=right;
    }
  }
  // Broken flints, from the finest sharp grains to occasional larger chips.
  for(let i=0;i<36000;i++){
    const x=Math.floor(rand()*n),y=Math.floor(rand()*n);
    const r=.66+rand()**3*2.65,h=r*(.52+rand()*.52);
    const tilt=rand()-.5,tone=61+rand()*130;
    for(let j=-3;j<=3;j++)for(let u=-4;u<=4;u++){
      if(Math.abs((u+j*tilt)/r)+Math.abs(j/h)>1.22)continue;
      const k=4*(((y+j)&511)*n+((x+u)&511));
      data[k+3]=tone-17*j/h-11*u/r+13*(rand()-.5);
    }
  }
  stone=new THREE.DataTexture(new Uint8Array(data.buffer),n,n);
  stone.colorSpace=THREE.SRGBColorSpace;
  stone.wrapS=stone.wrapT=THREE.RepeatWrapping;
  stone.anisotropy=8;
  stone.generateMipmaps=true;
  stone.minFilter=THREE.LinearMipmapLinearFilter;
  stone.magFilter=THREE.LinearFilter;
  stone.needsUpdate=true;
  return stone;
}

