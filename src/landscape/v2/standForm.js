import * as T from 'three'
import {treeForm} from './treeForms.js'
import {isConifer} from './season.js'
import {treeShape,treeWood,pendant} from './treeShapes.js'
import {specimen} from './specimen.js'
import {sprigAtlas} from './treeSprigs.js'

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
    const {branch,finish}=treeWood(height,species)
    for(const {path,radii} of axes){
      if(radii[0]<(far?.0028:.0013)*height)continue
      const p=[],r=[]
      if(path[0].y<0&&path.at(-1).y>0){
        const foot=path[0].clone()
        foot.y=Math.min(foot.y-.15,-.055*height)
        p.push(foot)
        r.push(radii[0]*1.03)
      }
      const step=Math.max(1,Math.floor(path.length/(far?3:8)))
      for(let j=0;j<path.length;j++)if(j%step===0||j===path.length-1){
        p.push(path[j]);r.push(radii[j])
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
  return {height,map:sprigAtlas(blade,species),shapes:[...tier(false),...tier(true)]}
}

export function standForm(species,seed){
  return treeForm('stand',species+'/'+seed,()=>
    reduce(specimen(species,seed,new T.Texture(),true),species,seed))
}
