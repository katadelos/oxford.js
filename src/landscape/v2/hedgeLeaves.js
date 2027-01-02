import * as T from 'three'
import {canopyMaterial} from './treeMaterials.js'
import {random} from './random.js'
import {lamina,hawthorn} from './fieldAssets.js'

// Oxford University, 'Hedgelaying at Harcourt Arboretum' and the
// Wychwood Forest Trust, Witney, describe the Midland method locally.
// OWLS River Meadowlands CW/6 records hawthorn, including gappy old lines.
// The OS locates boundaries. The c.1900 state of each cut is inferred.
export const kinds={
  hawthorn:{tint:0x778b40,blade:17},
  blackthorn:{tint:0x566932,blade:13},
  maple:{tint:0x87923e,blade:21},
  hazel:{tint:0x829044,blade:23},
  ivy:{tint:0x436434,blade:22,evergreen:true},
  // Assume the closely clipped villa privet retains its winter screen.
  privet:{tint:0x4a6234,blade:19,evergreen:true},
  box:{tint:0x556f32,blade:16,evergreen:true},
  yew:{tint:0x324a2b,blade:15,evergreen:true}
}
const materials=new Map()

// Alternate short spurs on a thorn and paired leaves on maples or
// clipped evergreens. Coordinates run from petiole (0,0) to leaf tip.
// Crataegus monogyna, Woodland Trust Nature's Calendar. A deep cleft
// between lobes, the teeth concentrated at the end. The second blade
// is the shallower three-lobed leaf of a flowering spur.
const quick=[
  [[0,0],[13,13],[32,21],[44,29],[42,33],[48,35],[42,38],[45,41],[34,43],[15,39],[12,44],[27,54],[38,58],[34,63],[38,67],[30,68],[31,72],[18,67],[11,61],[14,74],[20,80],[15,82],[15,88],[9,88],[6,95],[3,94],[0,100]],
  [[0,0],[11,11],[21,18],[34,25],[46,41],[39,41],[44,49],[39,50],[39,56],[28,55],[18,51],[14,52],[24,68],[23,77],[18,74],[19,83],[14,82],[12,89],[6,88],[5,95],[0,100]]
]
const maple=[[0,0],[18,-3],[39,9],[50,21],[39,21],[28,28],[46,49],[49,58],[44,57],[48,68],[29,63],[29,68],[17,58],[14,64],[17,85],[11,84],[0,100]]
const shape={
  ivy:[[0,0],[17,-5],[35,-4],[49,-13],[43,7],[27,23],[37,31],[52,47],[26,48],[16,45],[12,69],[0,100]],
  blackthorn:[[0,0],[7,7],[17,21],[27,48],[28,61],[23,74],[14,85],[5,92],[0,100]],
  hazel:[[0,0],[11,-6],[24,-3],[39,12],[44,31],[42,53],[33,68],[12,86],[0,100]],
  privet:[[0,0],[13,17],[18,43],[17,64],[11,83],[0,100]],
  box:[[0,0],[18,15],[28,39],[27,71],[19,91],[10,99],[0,100]],
  yew:[[0,0],[5,11],[6,74],[4,95],[0,100]],
  // Ilex aquifolium, Thomé, Flora von Deutschland (1885). Spine
  // number and the curl of the margins vary on a single branch.
  holly:[[0,0],[8,3],[28,7],[44,1],[39,15],[41,25],[52,31],[43,36],[40,46],
    [46,57],[35,58],[29,66],[31,78],[20,78],[11,84],[0,100]],
  smooth:[[0,0],[16,6],[29,16],[38,33],[39,48],[32,67],[13,90],[0,100]],
  bramble:[[0,0],[13,2],[32,8],[42,25],[43,41],[31,67],[15,85],[0,100]],
  mercury:[[0,0],[16,9],[32,21],[38,37],[34,57],[20,79],[9,90],[0,100]],
  dock:[[0,0],[17,-4],[34,-1],[41,7],[46,22],[40,29],[44,34],[41,46],[34,54],
    [37,58],[32,66],[29,77],[18,87],[14,94],[0,100]]
}

// The first two cuts follow KHD00073885. Each main rib enters a lobe,
// including the long outer ribs running either side of the insect bite.
// At arm's length a light edge beside a darker fold survives reduction
// to a twig. Keep both marks inside the specimen's original silhouette.
function thornVeins(g,i){
  const ribs=[
    [[9,-43,56],[12,44,51],[32,-27,78],[37,26,81],[60,-9,88]],
    [[16,-36,67],[18,34,69],[35,-29,78],[39,27,74],[53,-10,86],[56,13,87]],
    [[9,-43,33],[9,43,33],[33,-33,65],[33,33,65],[56,-14,84],[56,14,84]],
    [[12,-39,41],[12,39,41],[34,-24,71],[34,24,71],[62,-9,87],[62,9,87]]
  ][i]
  const drift=i===0?4:i===1?-3:0
  g.globalCompositeOperation='source-atop'
  for(const shade of [true,false]){
    g.save()
    if(shade)g.translate(1.1,-.83)
    g.strokeStyle=shade?'#433e2fc4':'#fff0afd9'
    g.lineWidth=shade?5.4:2.5
    g.beginPath()
    g.moveTo(0,0);g.quadraticCurveTo(0,55,drift,96)
    g.stroke()
    g.lineWidth=shade?4.15:1.95
    g.beginPath()
    for(const [y,w,h] of ribs){
      g.moveTo(drift*(y/96)**2,y)
      g.quadraticCurveTo(.41*w,y+(h-y)*.54,w,h)
    }
    g.stroke()
    g.restore()
  }
}

// Pale and shaded sides of four scanned blades. Shape the lamina
// separately, so its veins run all the way into the individual lobes.
function blades(name){
  const teeth=name==='hazel'||name==='blackthorn'||name==='bramble'||name==='mercury'
  const veins=name==='hawthorn'||name==='maple'
  return lamina.map((pixels,i)=>{
    const canvas=document.createElement('canvas')
    canvas.width=64
    canvas.height=64
    const g=canvas.getContext('2d'),image=g.createImageData(64,64)
    const specimen=name==='hawthorn'&&i<2
    const data=atob(specimen?hawthorn[i]:pixels)
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){
      if(specimen){
        const grey=data.charCodeAt((x>>1)+32*(39-Math.floor(y*.625)))
        if(grey>57){
          const l=grey*1.48+15
          image.data.set([l,l,l*.89,255],4*(x+64*y))
        }
        continue
      }
      const xx=Math.min(31,Math.max(0,Math.floor(16+(x-32)*(teeth?.52:.43))))
      const yy=Math.max(0,Math.min(39,Math.floor(41-y*.61)))
      const light=data.charCodeAt(xx+32*yy)*(x>32?.83:1)*(i%2?.87:1.09)
      image.data.set([light*(i===1?1.08:.96),light,light*(i===1?.79:.97),255],4*(x+64*y))
    }
    g.putImageData(image,0,0)
    if(specimen){
      g.translate(32,1)
      g.scale(.62,.62)
      thornVeins(g,i)
      return canvas
    }
    g.translate(32,5)
    g.scale(.56,.56)
    g.globalCompositeOperation='destination-in'
    g.beginPath()
    g.moveTo(0,0)
    for(const side of [1,-1]){
      const contour=veins?(name==='maple'?maple:quick[i%2]):shape[name]
      const points=[]
      let [x,y]=contour[0]
      for(const [u,v] of contour.slice(1)){
        const n=teeth?Math.ceil(Math.hypot(u-x,v-y)/5):1
        for(let j=1;j<=n;j++){
          const t=j/n
          if(n>1)points.push([(x+(u-x)*t+1.7)*side,y+(v-y)*t+1.5])
          points.push([(x+(u-x)*t)*side,y+(v-y)*t])
        }
        x=u;y=v
      }
      if(side<0)points.reverse()
      for(const p of points)g.lineTo(...p)
    }
    g.closePath()
    g.fill()
    if(name==='hawthorn'){
      thornVeins(g,i)
      return canvas
    }
    g.globalCompositeOperation='source-atop'
    g.lineWidth=2.5
    g.beginPath()
    g.moveTo(0,0);g.lineTo(0,98)
    if(name!=='yew')for(const side of [-1,1]){
      const ribs=name==='maple'?[[1,43,18],[5,41,58],[32,14,76]]:
        [[8,36,28],[19,36,44],[32,41,59],[45,36,67],[59,33,78],[72,23,87]]
      for(const [y,w,h] of ribs){
        g.moveTo(0,y)
        g.quadraticCurveTo(.54*w*side,y+(h-y)*.44,w*side,h)
      }
    }
    g.strokeStyle='#fdf5af9b'
    g.stroke()
    return canvas
  })
}

// Single leaves for close understory. The fourth cell stays solid
// for the timber and petioles. The other three have their stems at the
// upper edge, so a common midrib can carry the fold of any of them.
export function groundLeaves(name){
  if(name==='rosette')name='dock'
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const g=canvas.getContext('2d'),samples=blades(name)
  if(name==='holly')samples[2]=blades('smooth')[2]
  for(let i=0;i<3;i++){
    const x=64*(i%2),y=64*(i>>1)
    g.drawImage(samples[i],x,y)
    g.strokeStyle='#bdb798'
    g.lineWidth=1.35
    g.beginPath()
    g.moveTo(x+32,y);g.lineTo(x+32,y+8)
    g.stroke()
  }
  g.fillStyle='white'
  g.fillRect(74,74,44,44)
  return new T.CanvasTexture(canvas)
}

// Four off-centre, asymmetric forks. Keep their actual attachment at
// (0,0) even where the old wood turns down. Numbers in hundredths of
// the projected reach. Darker lower twigs show through the clear tips.
const fans=[
  [[-32,-40,-39,-72],[21,-41,58,-48],[44,14,77,18],[-37,5,-74,28],[11,37,-14,76],[-30,33,-60,58],[41,42,53,72]],
  [[34,-34,70,-41],[-29,-27,-55,-59],[-34,21,-78,27],[9,36,49,56],[-7,41,7,75],[-21,35,-51,65],[38,5,74,22]],
  [[-38,-19,-72,-39],[24,-34,56,-65],[42,7,68,43],[34,36,37,71],[-27,26,-43,64],[-40,5,-69,38],[7,32,-11,70]],
  [[-36,-30,-38,-68],[-42,-19,-77,-11],[41,-12,72,-37],[43,17,67,41],[34,32,42,73],[-14,39,1,74],[-37,26,-64,54]]
]

export function hedgeSprays(species){
  const {blade}=species==='mixed'?kinds.hawthorn:kinds[species]
  const rand=random(773*blade)
  const canvas=document.createElement('canvas')
  // Carry roughly thirty texels along a thorn blade at the stile.
  const cell=species==='hawthorn'||species==='mixed'?256:128
  canvas.width=canvas.height=2*cell
  const g=canvas.getContext('2d')
  const samples=new Map()
  for(let f=0;f<4;f++){
    g.save()
    g.translate(cell*(.5+f%2),cell*(.5+(f>>1)))
    g.scale(cell/200,-cell/200)
    g.beginPath()
    g.rect(-98,-98,196,196)
    g.clip()
    for(const [i,[u,v,x,y]] of fans[f].entries()){
      const name=species==='mixed'?(i===f?'blackthorn':i===6&&f===1?'hazel':i===3&&f===2?'maple':'hawthorn'):species
      if(!samples.has(name))samples.set(name,blades(name))
      const source=samples.get(name)
      const paired=name==='maple'||name==='privet'||name==='box'||name==='yew'
      const size=kinds[name].blade*(name==='yew'?1.63:name==='blackthorn'?1.86:name==='hazel'?1.31:1.49)
      const n=name==='yew'?31:name==='box'?13:paired?7:11
      // Only three axes meet at the cut. The side shoots attach part
      // way out along an existing curve, on alternating sides.
      const parent=fans[f][[3,-1,1,-1,-1,3,4][i]]
      const ax=parent?.48*parent[0]+.16*parent[2]:0
      const ay=parent?.48*parent[1]+.16*parent[3]:0
      const angle=Math.atan2(y-ay,x-ax)-Math.PI/2
      function leaf(a,b,t,s){
        const canvas=source[Math.floor(4*rand())]
        g.save()
        g.translate(a,b)
        g.rotate(t)
        g.strokeStyle=name==='hawthorn'?'#dba683':'#cbbc8c'
        g.lineWidth=1.19
        g.beginPath()
        g.moveTo(0,0);g.lineTo(0,s*.21);g.stroke()
        const w=s*(.73+.35*rand())
        g.drawImage(canvas,-w*.5,s*.058,w,s)
        g.restore()
      }
      g.strokeStyle=i<3?'#785433':'#af8861'
      g.lineWidth=2.13
      g.beginPath()
      g.moveTo(ax,ay);g.quadraticCurveTo(u,v,x,y);g.stroke()
      for(let j=1;j<=n;j++){
        const t=j/n,h=1-t,a=h*h*ax+2*h*t*u+t*t*x,b=h*h*ay+2*h*t*v+t*t*y
        const side=j%2?1:-1
        const scale=size*(.77+.32*rand())*(i<2?.91:1)
        const dir=angle+(.84+.52*rand())*side
        leaf(a,b,dir,scale)
        if(paired)leaf(a,b,angle-side*(.86+.41*rand()),scale)
        else if(j===4||j===7||j===9){
          // Bunched leaves on short lateral spurs, beside a bare spine.
          leaf(a,b,dir-.69*side,scale*.79)
          leaf(a,b,dir+.78*side,scale*.92)
        }
      }
      leaf(x,y,angle-.15,.81*size)
    }
    g.restore()
  }
  return canvas
}

// Mirrors swap whole forks, never the attachment point. The far and
// close meshes select independently. Preserve the same atlas and alpha.
export function hedgeUv(uv,i,x,y,z){
  const n=Math.round(x*73+y*193+z*37)
  const u=uv.getX(i),v=uv.getY(i)
  uv.setXY(i,.5*((n&1)+(n&4?1-u:u)),.5*((n>>1&1)+v))
}

export function foliage(name){
  if(materials.has(name))return materials.get(name)
  const {evergreen}=name==='mixed'?kinds.hawthorn:kinds[name]
  const map=new T.CanvasTexture(hedgeSprays(name))
  map.userData.spray=name
  map.anisotropy=2
  const material=canopyMaterial(map,!evergreen,evergreen||name==='blackthorn'?.26:.3)
  materials.set(name,material)
  return material
}
