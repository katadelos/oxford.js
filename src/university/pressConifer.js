import {Color,Matrix4,Vector3} from 'three'
import {plantForm} from '../landscape/trees.js'
import {sprays,timber} from '../landscape/v2/treeGeometry.js'
import {foliage,hedgeUv} from '../landscape/v2/hedgeLeaves.js'
import {random} from '../landscape/v2/random.js'

// POX0109490 and 9506. Follow the outline from the water. The long
// drooping skirts taper towards the gateway windows but a single
// thin leader continues to the parapet. The species is uncertain.
function specimen(far){
  const rand=random(109490),v=(x,y,z)=>new Vector3(x,y,z)
  const {sweep,limb,finish}=timber()
  const axis=y=>v(.017*y*y+.003*sin(y*14),y,.006*sin(y*11))
  const {sin,cos}=Math
  const levels=[-.05,.01,.09,.27,.47,.61,.78,.91,.963,.998]
  sweep(levels.map(axis),[.044,.031,.023,.019,.014,.011,.008,.005,.002,.0007],far?6:13)
  for(let i=0;i<7;i++){
    const a=i*2.4
    sweep([axis(.071),v(.038*sin(a),.017,.038*cos(a)),v(.126*sin(a),-.02,.126*cos(a))],
      [.014,.013,.004],5)
  }
  const leaves=sprays(.32,.286,add=>{
    // The tiers spread loosely, leaving breaks between whorls. The
    // joint of each hanging fan sits on a secondary lateral.
    for(let j=0;j<96;j++){
      const t=(j+.31*rand())/96,y=.158+.818*t
      const a=j*2.4+.26*rand(),reach=(.257+.086*rand())*(1-.963*t**1.53)
      const rise=.021+.026*rand(),drop=.41*reach+.017*rand()
      const bend=.52*(rand()-.5),arm=[]
      for(let i=0;i<=6;i++){
        const u=i/6,b=a+u*bend,r=reach*u
        const h=rise*u-drop*(1.15*u-.15*u**5)
        arm.push(axis(y).add(v(r*sin(b),h,-r*cos(b))))
      }
      const radius=.0067*(1-.83*t)
      sweep(arm,arm.map((_,i)=>radius*(1-.89*i/6)),far?3:5)
      for(let i=2;i<7;i++)for(const sign of [-1,1]){
        const b=a+sign*(.34+.98*(1-i/7))+.18*(rand()-.5)
        const length=(.023+.063*rand())*(1-.65*t)
        const tip=arm[i].clone().add(v(length*sin(b),length*(.36-.81*rand()),-length*cos(b)))
        if(!far)limb(arm[i],tip,radius*.47,.00039,3)
        for(let k=0;k<4;k++){
          const angle=b+sign*(rand()-.43)*1.41
          const lean=k===3?.13+.84*rand():1.48+1.45*rand()
          const w=(.012+.013*rand())*(1-.47*t),h=w*(.91+.75*rand())
          const p=arm[i].clone().lerp(tip,(k+.75)/4),tone=.75+.62*rand()
          if(far&&k%2)continue
          const scale=far?1.56:1
          const r=h*sin(lean)
          add(p.x+r*sin(angle),p.y+h*cos(lean),p.z-r*cos(angle),w*scale,h*scale,angle,lean,tone,p)
        }
      }
    }
  },!far)
  const {position:p,twigOffset:d,uv}=leaves.attributes
  for(let i=0;i<p.count;i++)hedgeUv(uv,i,p.getX(i)-d.getX(i),p.getY(i)-d.getY(i),p.getZ(i)-d.getZ(i))
  return {leaves,wood:finish()}
}

export function pressConifer(s,x,z){
  const material=foliage('yew'),h=9.92
  const tree={...specimen(false),species:'yew',material,patchSize:48,
    distant:specimen(true),farMaterial:material,farDistance:94}
  s.obstacle(x,z,.55,.55)
  const matrix=new Matrix4().makeScale(h,h,h).setPosition(x,0,z)
  plantForm(s,x,z,h,tree,matrix,new Color(0x655340),new Color(0x466646))
}
