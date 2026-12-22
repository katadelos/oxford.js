import {samples} from '../geometry/surfaces.js'

// A volute cut into a solid boss. The fillet and the falling hollow
// share the same spiral. Both die into the field at the eye.
export function stoneVolute(g,hand=1){
  const circle=r=>samples(28,t=>[r*Math.sin(t*2*Math.PI),r*Math.cos(t*2*Math.PI)],true)
  g.contour([{z:-.19,path:circle(1)},{z:.024,path:circle(1)},{z:.113,path:circle(.91)}])
  const lip=[[-.17,.061],[-.17,.19],[-.1,.242],[.063,.242],[.114,.19],[.153,.131],[.265,.095],[.265,.06]]
  g.skin(samples(36,t=>{
    const a=t*2.58*Math.PI,r=.815-.752*t,q=1-.69*t
    return lip.map(([u,v])=>[hand*(r+u*q)*Math.sin(a),(r+u*q)*Math.cos(a),.05+q*(v-.05)])
  }),true,false,true)
}

// Solid, elliptic bolection with a recessed field. Every step includes
// the inner reveal, including the return into the bed of the carving.
export function ovalFrame(g,rx,ry,depth){
  const ring=r=>samples(36,t=>[rx*r*Math.sin(2*Math.PI*t),ry*r*Math.cos(2*Math.PI*t)],true)
  g.contour([[0,1,.61],[.36,1,.61],[.48,.946,.63],[.77,.919,.665],
    [.98,.85,.692],[1,.788,.72]].map(([z,r,h])=>({path:ring(r),holes:[ring(h)],z:z*depth})))
}
