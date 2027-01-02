// A signwriter supplies the actual outlines at cap height 1. Each ring
// starts at a point. Subsequent knots are either straight endpoints or
// cubic spans [x1,y1,x2,y2,x3,y3]. Inner rings are open counters.
import {cubicPath} from '../geometry/curves.js'
import {carving} from './relief.js'

export function signWriting(f,{letters,text,x=0,y,z,width,height,colour,depth=.002,rake=0,
    slant=0,spacing=.143,space=.5,kern={},tolerance=.00034}){
  const positions=[]
  let pen=0
  for(const [i,c] of [...text].entries()){
    if(c===' '){pen+=space;continue}
    const [advance,...rings]=letters[c]
    pen+=kern[text[i-1]+c]??0
    positions.push({pen,rings})
    pen+=advance+spacing
  }
  const span=pen-spacing,unit=(width-Math.abs(slant)*height)/span
  if(!(unit>0&&depth>0&&height>0))throw Error('Invalid sign dimensions')
  // Cut the counters on the upright cartoon. Raking and shearing
  // belong to the mounting plane, after triangulation.
  const g=carving(f,{x,y,z,colour,transform:([u,v,d])=>[u+slant*(v-y),v,d+(v-y)*Math.tan(rake)]})
  for(const {pen,rings} of positions){
    const point=(u,v)=>[(pen+u-span/2)*unit,(v-.5)*height]
    const [path,...holes]=rings.map(([start,...knots])=>{
      const line=[point(...start)]
      for(const [a,b,c,d,e,h] of knots){
        if(c===undefined)line.push(point(a,b))
        else line.push(...cubicPath(line.at(-1),[[point(a,b),point(c,d),point(e,h)]],tolerance).slice(1))
      }
      if(line.at(-1).every((v,i)=>v===line[0][i]))line.pop()
      return line
    })
    g.contour([{path,holes,z:0},{path,holes,z:depth}])
  }
}
