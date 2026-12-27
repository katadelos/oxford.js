import {CanvasTexture,Color,Matrix4,Vector3} from 'three'
import {fieldTree,plantForm,sprays,timber} from '../../landscape/trees.js'
import {random,radial,tau,up} from '../../landscape/v2/wood.js'

// Shoots left on an old cut close to the ground. The fan leans out
// towards light over the water. Height is the age of the regrowth in
// this interpretation, not a change of scale to the entire stool.
const forms=new Map()
let foliage
function blades(){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  canvas.width=canvas.height=256
  const rand=random(2319)
  c.translate(128,245)
  c.strokeStyle='#a69552'
  c.lineWidth=3
  c.beginPath()
  c.moveTo(0,0)
  c.quadraticCurveTo(-11,-99,9,-224)
  c.stroke()
  for(let j=0;j<13;j++){
    const t=j/13
    c.save()
    c.translate(9*t*t-22*t*(1-t),-180*t)
    c.rotate((j%2?1:-1)*(1.47-.94*t+.36*rand()))
    c.scale(.68+rand()*.32,1-.39*t)
    for(const side of [-1,1]){
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(21*side,-62,11,-112)
      c.quadraticCurveTo(4,-59,0,0)
      c.fillStyle=side<0?'#d8dfaf':'#aeb895'
      c.fill()
    }
    c.restore()
  }
  const material=fieldTree.foliage.clone()
  material.map=new CanvasTexture(canvas)
  material.defines={...fieldTree.foliage.defines,LANDSCAPE_V2:1,DECIDUOUS:1}
  return material
}

function stool(age,variant){
  const rand=random(7021+variant*739),{sweep,finish}=timber()
  const leaves=sprays(.5,.52,add=>{
    for(let i=0;i<5;i++){
      const a=i*2.4+rand()*.24,foot=radial(a).multiplyScalar(.053)
      const head=radial(a).multiplyScalar(.13).addScaledVector(up,.13+rand()*.083)
      const knuckle=head.clone().multiplyScalar(.82)
      sweep([foot.addScaledVector(up,-.2),knuckle,head],[.096,.062,.045],7)
      // Short cut ends are visible between generations of rods.
      if(i===variant)continue
      for(let j=0;j<3+variant;j++){
        const angle=a+1.65*(rand()-.5),spread=.12+.35*rand(),h=(age-.19)*(.57+rand()*.49)
        const axis=radial(angle),rod=[]
        for(let k=0;k<=8;k++){
          const t=k/8
          const p=knuckle.clone().addScaledVector(axis,h*spread*t*(1.57-.57*t)).addScaledVector(up,h*t)
          p.x+=h*.19*t*t
          rod.push(p)
          if(k<3)continue
          const phase=rand()*tau,tilt=.21+rand()*.74
          add(p.x/age,p.y/age,p.z/age,.114/age,.15/age,phase,tilt,.87+.23*rand())
          if(k>5)add(p.x/age,p.y/age,p.z/age,.101/age,.13/age,phase+1.59,-tilt,.95)
        }
        sweep(rod,rod.map((_,k)=>.002+.014*(1-k/8)),4)
      }
    }
  })
  return {wood:finish().scale(1/age,1/age,1/age),leaves,material:foliage??=blades(),stool:true,patchSize:24}
}

export function osier(g,a,b,bearing,height,seed){
  const age=height<1.6?1.25:2.4,variant=seed%3,key=age+':'+variant
  if(!forms.has(key))forms.set(key,stool(age,variant))
  const matrix=new Matrix4().makeRotationY(-bearing).setPosition(a,0,b)
  matrix.scale(new Vector3(age,height,age))
  plantForm(g,a,b,height,forms.get(key),matrix,new Color(0x84643e),new Color(0x92a65a))
}
