import * as T from 'three'
import {panelLength,sleeperCentres} from './trackPanel.js'

// One 3.70 m formation, one 44 ft 6 in panel. Sloping shoulders borrow
// the opposite edge of the same tile. The rails, chairs and timbers are
// underpainted for continuity beyond the last instanced sleeper.
const W=600,H=2200,px=W/3.7
const clamp=x=>Math.max(0,Math.min(1,x))

// Rasterise overlapping chips directly into a shallow height field.
// Each fractured surface has a tilted top, two pairs of flanks and an
// oblique break. Wrap the fragments themselves across the texture seams.
function aggregate(random){
  const relief=new Uint8Array(W*H),tint=new Uint8Array(W*H)
  function layer(count,r0,r1,bed){
    for(let i=0;i<count;i++){
      const x=random()*W,y=random()*H,a=random()*Math.PI
      const radius=(r0+(r1-r0)*random())*px
      const edge=Math.ceil(radius*1.5),aspect=1+.97*random()
      const c=Math.cos(a)/radius,s=Math.sin(a)/radius
      const crown=.31+.48*random(),slope=.36*random()-.18
      const level=bed+random()*26,depth=radius*14
      const rock=random(),colour=rock<.17?57+random()*38:rock<.87?105+random()*55:161+random()*44
      const bite=.72+.48*random()
      for(let j=-edge;j<=edge;j++){
        const row=(Math.floor(y)+j+H)%H*W,dy=j+Math.floor(y)-y
        for(let k=-edge;k<=edge;k++){
          const X=Math.floor(x)+k,dx=X-x
          const u=c*dx+s*dy,v=(c*dy-s*dx)*aspect
          const r=Math.max(Math.abs(u),Math.abs(v),Math.abs(.84*u+.69*v)/bite,
            Math.abs(.79*v-.58*u)*1.13)
          if(r>=1)continue
          const h=level+depth*Math.min(crown+slope*u,1-r)
          const index=row+(X+W)%W
          if(h>relief[index]){
            relief[index]=h
            tint[index]=colour
          }
        }
      }
    }
  }
  layer(74700,.006,.021,6)
  layer(27000,.017,.037,20)
  layer(8600,.007,.016,35)
  return {relief,tint}
}

export function railSurface(){
  let seed=1857
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const image=document.createElement('canvas')
  image.width=W
  image.height=H
  const g=image.getContext('2d'),pixels=g.createImageData(W,H)
  const {relief,tint}=aggregate(random)
  const grain=new Float32Array(H)
  for(let y=0;y<H;y++)grain[y]=random()*11
  let timber=0
  for(let y=0;y<H;y++){
    const row=y*W,above=(y+H-1)%H*W,below=(y+1)%H*W
    const phase=(y+.5)*Math.PI*2/H
    const centre=.046*Math.sin(3*phase)+.025*Math.sin(7*phase)
    const wet=.18+.071*Math.cos(4*phase)+.03*Math.sin(11*phase)
    const z=(y+.5)*panelLength/H
    if(timber+1<sleeperCentres.length&&2*z>sleeperCentres[timber]+sleeperCentres[timber+1])timber++
    const sleeper=Math.abs(z-sleeperCentres[timber])
    const creosote=61+8*Math.sin(timber*4.71)
    for(let x=0;x<W;x++){
      const i=row+x,h=relief[i]
      const l=relief[row+(x+W-1)%W],r=relief[row+(x+1)%W]
      const t=relief[above+x],b=relief[below+x]
      const shade=1+.34*clamp((r+b-l-t)*.023)-.39*clamp((l+t-b-r)*.023)
        -.44*clamp((l+r+t+b-4*h)*.014)
      const u=(x+.5-W/2)/px,w=Math.abs(u),rail=Math.abs(w-.748)
      const grit=14*random()-7
      const oil=clamp(1-Math.abs(u-centre)/(.376+grit*.009))*wet
      const rust=clamp(1-rail/(.341+grit*.007))
      const contact=clamp(1-Math.max(0,w-1.3716,sleeper-.127)/.071)
      const dark=(1-oil-.17*rust-.13*clamp(1-w/1.43))*(1-.52*contact)*(1-.47*clamp(1-rail/.145))
      const value=(tint[i]||68)*shade*dark+grit
      const warmth=rust*13+value*.041+grit*.44
      let R=value+warmth,G=value*.952,B=value*.902-warmth*.68
      if(sleeper<.127&&w<1.3716){
        const streak=grain[(y+Math.round(1.8*Math.sin(u*5+phase*8))+H)%H]
        const v=creosote+streak+grit*.53
        R=v*1.19;G=v*.96;B=v*.79
        if(rail<.161){
          const bolt=Math.abs(rail-.113)<.021&&Math.abs(sleeper-.064)<.018
          R=bolt?98:55;G=bolt?88:49;B=bolt?76:43
        }
      }
      if(rail<.056){
        const v=rail<.028&&z>.004&&panelLength-z>.004?146+grit:53+grit
        R=v*1.06;G=v;B=v*.9
      }
      const j=i*4
      pixels.data[j]=R
      pixels.data[j+1]=G
      pixels.data[j+2]=B
      pixels.data[j+3]=255
    }
  }
  g.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(image)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=8
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
