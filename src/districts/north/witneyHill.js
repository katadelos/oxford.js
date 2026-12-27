import {material} from '../../architecture/materials.js'
import {site} from '../../core/site.js'
import {hill} from './witneyHillLevels.js'
import {broadleaf} from '../../landscape/trees.js'
import {angle,world} from '../../survey/southRoads.js'
import {recordFlag} from '../../survey/streetProfile.js'
import {lamp} from '../central/pavement.js'

export function witneyHill(g){
  const {edge,width,levels,steps,run,risers,surface,drop,ground}=hill
  const wall=material('rubble','#948572'),cap='#c3b79f'
  const flags=['#b9ac94','#c1b6a3','#b5a994','#c4b7a4','#c2b39c']
  for(let b=-3229.5;b< -3130;b++){
    const a=edge(b),f=site(0,0,a,b)
    const stair=Math.abs(b-steps)<1
    function slab(l,r,depth,colour,recess=0){
      const d=(l+r)/2,y=surface(b,d)-f.height-recess
      const along=surface(b+.49,d)-surface(b-.49,d)
      const across=(surface(b,l+.01)-surface(b,r-.01))/(r-l-.02)
      f.box(-d,y-depth/2,0,r-l+.003,depth,1.006,colour,0,Math.atan(across),-Math.atan(along))
    }
    if(stair){
      for(let i=0;i<risers;i++)slab(i*run/risers,(i+1)*run/risers,1.23,cap)
      f.obstacle(-run/2,Math.sign(b-steps)*.5,run,.07)
    }else{
      slab(.035,.4,1.52,wall,.13)
      slab(0,.41,.131,cap)
      if(drop(b)>.2)f.obstacle(-.09,0,.18,1)
    }
    const end=width(b)
    if(!stair)slab(.41,run,.27,flags[Math.abs(b-.5)%5])
    const start=stair?run:.41
    recordFlag?.(...world(a-(end+start)/2,b),-angle-Math.PI/2,1,end-start,0,levels)
    for(let i=0;i<6;i++){
      const span=(end-run)/6,d=run+i*span
      slab(d,d+span,.28,flags[Math.abs(b-.5+3*i)%5])
    }
  }
  for(const [b,h] of [[-3219,12.4],[-3202,13.8],[-3180,15.3],[-3166,13.4],[-3148,14.2]]){
    const a=edge(b)-1.28
    broadleaf(g,a,b,h,true)
    site(0,0,a,b).obstacle(0,0,.61,.61)
  }
  lamp([edge(-3190)-.76,-3190],surface(-3190,.76)-ground(edge(-3190)-.76,-3190))
}
