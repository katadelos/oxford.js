import {groundLevel} from '../architecture/range.js'
import {world,angle} from './southRoads.js'
import {layFlag} from './streetProfile.js'
import {layPaving} from './flagstones.js'

// Butt each closing piece up to the wall. Break the joints of long
// courses while leaving two-stone entrance aprons symmetrical.
function courses(f,w,d,columns,rows,corner,centre,yaw,line,rise,back){
  const data=[],level=j=>rise+(back-rise)*j/rows
  function at(i,j){
    data.push(...corner(w*i/columns,d*j/rows,level(j)))
  }
  for(let j=0;j<rows;j++){
    const offset=columns>=3&&j%2?.5:0
    let left=0
    for(let i=0;i<columns+offset;i++){
      const right=Math.min(columns,i+1-offset)
      at(left,j);at(right,j);at(right,j+1);at(left,j+1)
      data.push((i*5+j*3+Math.floor(i/3))%8)
      const p=centre(w*(left+right)/columns/2,d*(j+.5)/rows)
      layFlag(...p,yaw,w*(right-left)/columns-.012,d/rows,0,line,level(j),level(j+1))
      left=right
    }
  }
  layPaving(f,data)
}

// Site frames need the terrain sampled before placement. Ground
// builders carry their offsets through to the terrain vertex pass.
export function pavedApron(f,x,z,w,d,columns,rows,rise,back=rise){
  const corner=(u,v,y)=>[x+u,groundLevel(f,x+u,z+v)+y,z+v]
  const centre=(u,v)=>world(...f.survey(x+u,z+v))
  courses(f,w,d,columns,rows,corner,centre,f.yaw-angle,[f.survey(x,z),f.survey(x+w,z)],rise,back)
}

export function pavedWalk(g,p,q,width,rise){
  const [x,z]=world(...p),[X,Z]=world(...q),d=Math.hypot(X-x,Z-z)
  const c=(X-x)/d,t=(Z-z)/d
  const point=(u,v)=>[x+u*c-(v-width/2)*t,z+u*t+(v-width/2)*c]
  function corner(u,v,y){
    const [a,b]=point(u,v)
    return [a,y,b]
  }
  courses(g,d,width,Math.max(1,Math.round(d/.93)),Math.ceil(width/1.24),corner,point,-Math.atan2(t,c),[p,q],rise,rise)
}
