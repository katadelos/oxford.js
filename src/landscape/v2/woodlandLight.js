import {habits} from './stand.js'
import {phenology} from './season.js'
import {crownsAt,driftA,driftB,soilNoise} from './groundRegion.js'

// The copse study (tools/oak/woodland.js) integrates one vertical and
// eight oblique paths through the sky. Intersect them with each competed
// crown ellipse. A high ash admits side light even where it sheds leaves.
const directions=Array.from({length:9},(_,i)=>{
  const slope=!i?0:i%2?.31:.59
  return [slope*Math.cos(i*Math.PI/4),slope*Math.sin(i*Math.PI/4)]
})
const summer=new Float64Array(9),today=new Float64Array(9)
const unit=t=>Math.max(0,Math.min(1,t))
export function canopyAt(a,b,site={}){
  const trees=crownsAt(a,b)
  let trunk=Infinity,species,best=0,litter=0,fresh=0,mulch=0,shade=0,shadow=0,overhead=0
  if(trees){
    summer.fill(1)
    today.fill(1)
    for(const t of trees){
      const u=a-t.a,v=b-t.b,d=u*u+v*v
      const {c,s,high,radius,aspect,shift}=t
      if(d>(high*.73+radius*1.9)**2)continue
      trunk=Math.min(trunk,Math.sqrt(d)-t.bole)
      const x=u-shift*c,z=v-shift*s
      const strength=habits[t.species].shade,state=phenology(t.species)
      let direct=0
      for(let i=0;i<9;i++){
        const X=x+high*directions[i][0],Z=z+high*directions[i][1]
        const r=(X*c+Z*s)/radius,q=(Z*c-X*s)/(radius*aspect)
        const rr=r*r+q*q
        if(rr>=1)continue
        const cover=strength*(1-rr*rr)
        if(!i)direct=cover
        summer[i]*=1-cover
        today[i]*=1-cover*state.leaf
      }
      // Integrated descent in the same wind as the free leaves.
      const X=x-high*driftA,Z=z-high*driftB
      const r=(X*c+Z*s)/(radius*1.18),q=(Z*c-X*s)/(radius*aspect*1.18)
      const fall=strength*Math.max(0,1-r*r-q*q)
      mulch+=fall
      litter+=fall*state.litter
      fresh+=fall*state.litter*state.fresh
      const weight=fall+direct*.72
      if(weight>best){best=weight;species=t.species}
    }
    overhead=1-summer[0]
    for(let i=0;i<9;i++){
      shade+=(1-summer[i])*(i?.1:.2)
      shadow+=(1-today[i])*(i?.1:.2)
    }
  }
  site.shade=shade
  site.shadow=shadow
  site.overhead=overhead
  site.species=species
  site.trunk=trunk
  site.fresh=litter?fresh/litter:0
  site.litter=unit(litter)
  site.mulch=unit(mulch)
  return site
}

// The rolling native pages also reach woodland with no painted parcel.
// Under each leaning crown keep the old mould in place year-round. Fresh
// litter drifts from its high centre, across the shadow towards the lee.
// Low green (< .12) on country soil selects humus in surveyCut.
function broadSoil(g,trees){
  const layer=g.createRadialGradient(0,0,0,0,0,1)
  layer.addColorStop(0,'#f214ff')
  layer.addColorStop(.56,'#de14ffda')
  layer.addColorStop(.84,'#b514ff62')
  layer.addColorStop(1,'#aa14ff00')
  for(const t of trees){
    const {species,radius,aspect,shift,c,s,high}=t
    const state=phenology(species),shade=habits[species].shade
    const a=t.a+shift*c,b=t.b+shift*s
    function fall(x,z,scale,opacity){
      g.save()
      g.translate(x,z)
      g.rotate(t.angle)
      g.scale(scale,scale*aspect)
      g.globalAlpha=opacity
      g.fillStyle=layer
      g.fillRect(-1,-1,2,2)
      g.restore()
    }
    fall(a,b,radius*1.07,shade*shade*(.68+.21*state.leaf))
    if(state.litter>.1)fall(a+driftA*high,b+driftB*high,radius*1.18,shade*.52*state.litter)
  }
}

// Within reach use the same half-metre samples as the woodland study.
// The mat persists in winter; the colour and depth of this year's leaves
// follow their own crowns. Extend samples across all four page edges.
let bed,samples
export function woodlandSoil(g,trees,left,top,span){
  if(span>12)return broadSoil(g,trees)
  const pitch=.5,pad=1.5,w=span+2*pad,n=w/pitch
  if(bed?.canvas.width!==n){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=n
    bed=canvas.getContext('2d')
    samples=bed.createImageData(n,n)
  }
  const pixels=samples.data,site={}
  pixels.fill(0)
  let k=0
  for(let j=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
    const a=left-pad+(i+.5)*pitch,b=top-pad+(j+.5)*pitch
    canopyAt(a,b,site)
    const shade=.43*site.shade+.57*site.overhead
    const load=.68*shade+.17*site.mulch+.26*site.litter
    if(load<.025)continue
    const patch=soilNoise(.53*a+.23*b,.38*b-.25*a)+.63*soilNoise(1.31*a,1.28*b)
    pixels[k]=103+132*load+22*patch
    pixels[k+1]=19+8*site.fresh
    pixels[k+2]=255
    pixels[k+3]=255*unit(load*(.93+.09*patch+.12*site.shadow))
  }
  bed.putImageData(samples,0,0)
  g.drawImage(bed.canvas,left-pad,top-pad,w,w)
}
