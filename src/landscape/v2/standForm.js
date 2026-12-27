import * as T from 'three'
import {treeForm} from './treeForms.js'
import {isConifer} from './season.js'
import {treeShape,treeWood,pendant} from './treeShapes.js'
import {specimen} from './specimen.js'
import {random} from './random.js'

// Project the same leaf blades used within reach into small groups for
// middle distance. Each cluster is positioned on actual terminal shoots.
function clusterMap(blade,seed,species){
  const rand=random(seed),canvas=document.createElement('canvas')
  canvas.width=canvas.height=192
  const g=canvas.getContext('2d')
  const narrow=species==='pollard'||species==='willow'
  const needles=isConifer(species)
  for(let i=0;i<9;i++){
    g.save()
    g.translate(96+rand()*15-7.5,96+rand()*15-7.5)
    g.rotate(2.4*i+.36*rand())
    const l=39+rand()*30
    g.beginPath();g.moveTo(0,0);g.lineTo(0,l);g.strokeStyle='white';g.lineWidth=1.35;g.stroke()
    for(let k=0;k<11;k++){
      g.save()
      g.translate(0,l*(.06+.94*k/12))
      g.rotate((.41+rand())*(k%2?1:-1))
      const h=14+rand()*14,w=h*(narrow?.34:needles?.87:.71)
      g.drawImage(blade.image,k%2*512,(k>>1)%2*512,512,512,-w*.5,0,w,h)
      g.restore()
    }
    g.restore()
  }
  g.globalCompositeOperation='source-in'
  g.fillStyle='white'
  g.fillRect(0,0,192,192)
  return new T.CanvasTexture(canvas)
}
function reduce(tree,species,seed){
  const axes=[],buds=[]
  let height=0,blade
  for(const m of tree.children){
    if(m.axes)axes.push(...m.axes)
    if(!m.isInstancedMesh)continue
    blade=m.material.map
    const matrix=m.instanceMatrix.array,col=m.instanceColor
    for(let i=0;i<m.count;i++){
      const j=i*16
      const x=matrix[j+12]+.12*matrix[j+4],y=matrix[j+13]+.12*matrix[j+5],z=matrix[j+14]+.12*matrix[j+6]
      height=Math.max(y,height)
      buds.push({x,y,z,t:col.getY(i)})
    }
  }
  if(!height||!axes.length)throw Error('Empty tree '+species)
  // A conifer atlas tile is a shoot of widely spaced needles. Preserve
  // its projected cover as the gaps between needles drop below a pixel.
  // Opposite compound leaves share a bud and young willow rods bear
  // several sprays. Allow the gaps between these groups to survive the
  // change from individual leaves to the middle crown.
  const ash=species==='ash'&&seed>2174
  const rods=pendant(species,seed)
  const nearRadius=species==='yew'?.035:isConifer(species)?.029:ash||species==='birch'?.0155:rods?.017:.0205
  const farRadius=species==='yew'?.057:isConifer(species)?.051:.041
  function tier(far){
    const {branch,finish}=treeWood(height)
    for(const {path,radii} of axes){
      if(radii[0]<(far?.0028:.0013)*height)continue
      const p=[],r=[]
      const root=path.at(-1).y<=0
      const step=Math.max(1,Math.floor(path.length/(far?3:8)))
      for(let j=0;j<path.length;j++)if(j%step===0||j===path.length-1){
        const point=root?path[j].clone():path[j]
        // The shared reduced mesh never gets an individual terrain fit.
        // Turn each long root back under the bank beyond the buttress.
        if(root)point.y-=.034*height*(j/(path.length-1))**2
        p.push(point);r.push(radii[j])
      }
      branch(p,r,far?4:radii[0]>.16?10:5)
    }
    const size=height*(far?.072:.027),cloud=new Map()
    for(const {x,y,z,t} of buds){
      const key=Math.floor(x/size)+256*Math.floor(y/size)+65536*Math.floor(z/size)
      if(!cloud.has(key))cloud.set(key,{x:0,y:0,z:0,t:0,n:0})
      const cell=cloud.get(key)
      cell.x+=x;cell.y+=y;cell.z+=z;cell.t+=t;cell.n++
    }
    const crown={kind:'stand',species,seed,radius:far?farRadius:nearRadius}
    const clusters=new Float64Array(cloud.size*5)
    let j=0
    for(const {x,y,z,t,n} of cloud.values()){
      clusters.set([x/n/height,y/n/height,z/n/height,Math.min(1.08,.42+1.59*t/n),n],j)
      j+=5
    }
    return [finish(),treeShape(crown,clusters)]
  }
  return {height,map:clusterMap(blade,seed,species),shapes:[...tier(false),...tier(true)]}
}

export function standForm(species,seed){
  return treeForm('stand',species+'/'+seed,()=>
    reduce(specimen(species,seed,new T.Texture(),true),species,seed))
}
