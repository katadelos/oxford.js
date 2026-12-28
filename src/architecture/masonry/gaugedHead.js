import {stockLoft} from '../geometry/stock.js'

// Each station gives the intrados and extrados of one joint in the
// unit head, from left springer (-1) to right (+1). Recess the face
// along the joint while keeping a continuous bearing behind the arch.
export function gaugedHead(name,count,station){
  const rings=[]
  function joint(t,out){
    const [a,b]=station(t)
    // Stop the rubbing short of the soffit. The small cut on each
    // arris turns into the recessed joint and catches the side light.
    const edge=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,out]
    const d=out===.5?.013:.028
    rings.push([[...a,-.5],[...a,out-.065],edge(d),edge(1-d),[...b,out-.065],[...b,-.5]])
  }
  joint(-1,.5)
  for(let i=1;i<count;i++){
    const t=2*i/count-1
    joint(t-.105/count,.5)
    joint(t,.34)
    joint(t+.105/count,.5)
  }
  joint(1,.5)
  return stockLoft(name,rings)
}
