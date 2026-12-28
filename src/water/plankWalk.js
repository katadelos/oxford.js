import {material,boardColour} from '../architecture/materials.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {retain} from '../core/placement.js'

const boards=['#7c6247','#856c52','#745b43','#80674f']
const spikes=material('iron','#584b3e')

// Boards run across the bearers. Ease the upper arrises and allow
// a little cupping between the spikes. At a dogleg distribute the
// mitre through the bay, keeping the full width of each end plank.
export function boarding(f,w,h,rise,bolt,{start=0,end=0,setback=0}={}){
  const count=Math.ceil(f.w/.225),pitch=f.w/count,d=pitch/2-.0025
  const side=w/2,fixings=retain(f,'plank-spikes')
  function station(x,z){
    const u=x/f.w+.5
    return x+(1-u)*(setback+z*start)+u*z*end
  }
  for(let i=0;i<count;i++){
    const x=(i+.5)*pitch-f.w/2
    const colour=boards[(i+Math.floor(i/5))%boards.length]
    const top=h+rise*x/f.w
    const rings=[-side,-bolt,0,bolt,side].map(z=>{
      const wear=z===0?.004:0
      return [[-d,-.108],[d,-.108],[d,-.013],[d-.005,-.003],[d-.013,0],
        [0,-.001-wear],[.013-d,0],[.004-d,-.004],[-d,-.014]]
        .map(([u,v])=>[station(x+u,z),top+rise*u/f.w+v,z])
    })
    const skew=station(x,1)-station(x,0),scale=Math.hypot(skew,1)
    const finish=boardColour(colour,([u,y,z])=>[
      z*scale+x,(u-station(x,z))/scale+x+y-top
    ])
    loft(f,finish,rings,{smooth:false,caps:true,range:1600})
    for(const z of [-bolt,bolt])fixings.cyl(station(x,z),top-.003,z,.012,.016,.011,spikes,7)
  }
}
