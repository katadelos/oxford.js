import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'
import {canalLevel} from '../../survey/lockSites.js'
import {water,east} from './castleMillPlan.js'
import {bearing,millPoint} from './castleMillRace.js'

const foam=['#85988d','#b1c3b3','#7b918b','#c1c9b4'].map(c=>new Color(c))
const sheet=new Color('#889c95'),pool=new Color('#4f6865')
const stone=material('weatheredAshlar','#b9a88f'),brick=material('brick','#885942')

// Broken, converging crests downstream of the sill. Keep intervals of
// reflected sky between them and let each streak die into the main sheet.
function boil(f,draw,x,z,width,length){
  for(let j=0;j<17;j++){
    const u=(j-8)/17,run=length*(.68+.26*Math.cos(j*4.73))
    const point=(k,w)=>[x+u*(width+k*.9)+.066*Math.sin(j+4.8*k)+w,
      .012+.047*(1-k)*(1-k),z+run*k]
    for(let i=0;i<5;i++){
      if((i+3*j)%5===0)continue
      const t=i/5,q=t+.19
      draw(foam[(i+j)%4],point(t,0),point(t,.072*(1-t)),point(q,.029*(1-q)),point(q,0))
    }
  }
}

// POX0150573 (1900), Oxford Archaeology Worcester Street Car Park
// fig.20 and the crescent on the OS 25-inch plate. The curved coping
// turns into squared ends, with a lower lip between the two quoins.
// Infer the culverted feed behind the wall and the shape below water.
export function hytheOutfall(base){
  const [x,z]=east[2],[u,v]=east[3],yaw=Math.atan2(z-v,u-x)
  const f=placed(base,x+.8025*(u-x),z+.8025*(v-z),yaw,water)
  const draw=mouldings(f,185),h=canalLevel-water
  const radius=.1905*Math.hypot(u-x,v-z),w=radius-.37
  const point=(a,d)=>[(radius+d)*Math.sin(a),-(2.44+d)*Math.cos(a)]
  for(let i=0;i<24;i++){
    const t=Math.PI*(i/24-.5),q=t+Math.PI/24
    const [a,b]=point(t,0),[c,d]=point(q,0)
    const angle=Math.atan2(b-d,c-a),len=Math.hypot(c-a,d-b)
    const y=1.48-.43*Math.pow(Math.sin((t+q)/2),4)
    f.box((a+c)/2,(y-.38)/2,(b+d)/2,len+.05,y+.38,.42,brick,angle)
    f.box((a+c)/2,y+.055,(b+d)/2,len-.007,.123,.52,stone,angle)
    f.obstacle((a+c)/2,(b+d)/2,len,.42,angle)
  }
  for(const k of [-1,1]){
    f.box(k*(w+.19),.258,.08,.46,1.04,.96,brick)
    f.box(k*(w+.19),.823,.08,.55,.12,1.03,stone)
    f.box(k*(w+.19),.484,.56,.55,.75,.198,stone)
  }
  const lip=(t,y,z)=>[w*t,y,.32*(1-t*t)+z]
  for(let j=0;j<76;j++){
    const a=j/38-1,b=(j+1)/38-1
    const edge=t=>[w*t,h,-2.46*Math.sqrt(1-(t*w/radius)**2)]
    draw(pool,edge(a),edge(b),lip(b,h,0),lip(a,h,0))
    const curtain=t=>[lip(t,h,0),lip(t,h-.043,.121),lip(t,h-.18,.221),
      lip(t,.064,.31+.064*Math.sin(t*25)),lip(t,.019,.65+.13*Math.sin(t*32))]
    const A=curtain(a),B=curtain(b)
    for(let i=0;i<4;i++)draw(i===0?sheet:foam[(j+i)%4],A[i],B[i],B[i+1],A[i+1])
  }
  boil(f,draw,0,.67,w*2,1.42)
}

// Taunt POX0102483 and POX0102438. The two mouths face south
// at different stations. The projecting loading apron hides the head.
export function millTail(base){
  const f=placed(base,...millPoint(0,0),-bearing,water)
  const draw=mouldings(f,185)
  boil(f,draw,0,4.21,3.3,4.48)
  boil(f,draw,8.5,10.04,2.63,3.48)
}
