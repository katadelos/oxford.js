// A panel in the upholsterer's frame. The origin is the centre of the
// board face. Positive v goes away from the sitter on a seat, upwards
// on a back. Rake tilts the back towards -Z, keeping the roll normal
// to the panel. Dimensions in metres, thickness to the foot of the crown.
import {reliefColour} from './materials.js'
import {mouldings,patch} from './nearby.js'
import {cap,arcSteps,samples,sweep} from './geometry/surfaces.js'

const pi=Math.PI
function stations(half,buttons){
  const stops=samples(Math.ceil(2*half/.037),t=>half*(2*t-1))
  for(const x of new Set(buttons)){
    for(const d of [0,.008,.016,.028,.043,.066,.088]){
      for(const k of [-1,1])if(Math.abs(x+k*d)<half)stops.push(x+k*d)
    }
  }
  stops.sort((a,b)=>a-b)
  return stops.filter((x,i)=>!i||x===half||x-stops[i-1]>.001)
}

export function upholsteredPanel(p,{origin:[x,y,z],width,depth,thickness,crown,roll,
    buttons=[],colour,back=false,rake=0,welt=.0027}){
  const a=width/2-roll,b=depth/2-roll
  if(Math.min(a,b)<=0||roll>=thickness||roll<=welt*2)throw Error('Bad upholstery section')
  const c=Math.cos(rake),s=Math.sin(rake),skin=reliefColour(colour.tint??colour,'leather')
  const point=(u,v,h)=>back?[x+u,y+v*c+h*s,z+h*c-v*s]:[x+u,y+h,z-v]
  const us=stations(a,buttons.map(([u])=>u)),vs=stations(b,buttons.map(([,v])=>v))
  function face(u,v){
    const tension=Math.max(0,1-(u/a)**2)*Math.max(0,1-(v/b)**2)
    let draw=0
    for(const [X,Y] of buttons){
      const dx=u-X,dy=v-Y,d2=dx*dx+dy*dy
      if(d2>.0144)continue
      // The tying cord pulls the skin down and leaves little diagonal
      // folds running out of each hollow. Run them out before the roll.
      const fold=Math.abs(Math.abs(dx)-Math.abs(dy))
      draw+=.023*Math.exp(-d2/.0017)+.0048*Math.exp(-fold*fold/.00023-d2/.003)
    }
    return thickness+crown*tension-draw*Math.min(1,tension*3)
  }
  const skinPatch=patch(p,95)
  skinPatch(skin,vs.map(v=>us.map(u=>point(u,v,face(u,v)))))
  // Carry straight edges over a quarter circle down to the boxing.
  // Each corner starts at a single vertex and opens into a spherical
  // octant. Small corner fans avoid collapsed cells at the four poles.
  const stops=arcSteps(roll,pi/2,.00019),ring=(r,h)=>{
    const row=[]
    for(let j=0;j<4;j++){
      const du=j===0||j===3?1:-1,dv=j<2?1:-1
      const U=du*a,V=dv*b
      for(let i=0;i<=(r?stops:0);i++){
        const angle=(j+i/stops)*pi/2
        row.push(point(U+r*Math.cos(angle),V+r*Math.sin(angle),h))
      }
      const axis=j%2?vs:us
      for(let i=1;i<axis.length-1;i++){
        const q=j<2?axis.at(-1-i):axis[i]
        row.push(j%2?point(du*(a+r),q,h):point(q,dv*(b+r),h))
      }
    }
    return row
  }
  const flat=ring(0,thickness)
  const rolls=samples(stops,t=>ring(roll*Math.sin(pi/2*t),thickness-roll*(1-Math.cos(pi/2*t))))
  const edge=rolls[1],draw=mouldings(p,95)
  let m=0,n=0
  for(let j=0;j<4;j++){
    for(let i=0;i<stops;i++)draw(skin,flat[m],edge[n],edge[++n])
    for(let i=1;i<(j%2?vs:us).length;i++){
      draw(skin,flat[m],edge[n],edge[(n+1)%edge.length],flat[(m+1)%flat.length])
      m++
      n++
    }
  }
  const seam=thickness-roll
  rolls.push(ring(roll-welt*.6,seam-welt),ring(roll*.93,seam*.52),
    ring(roll*.79,seam*.13),ring(roll*.65,0))
  skinPatch(skin,rolls.slice(1).reverse(),{wrap:true})
  cap(draw,skin,rolls.at(-1).slice().reverse())
  // A welt set into the shoulder casts its own little line of shadow.
  const piping=skin.clone().multiplyScalar(.63)
  sweep(p,piping,ring(roll*.8,seam+roll*.6),samples(10,t=>[welt*Math.sin(2*pi*t),welt*Math.cos(2*pi*t)],true),
    {closed:true,loop:true,range:95,smooth:true,up:back?[0,s,c]:[0,1,0]})
  for(const [u,v] of buttons){
    const h=face(u,v)
    const rows=[[0,.009],[.005,.0102],[.008,.009],[.01,.005],[.0106,.001]]
      .map(([offset,r])=>samples(14,t=>point(u+r*Math.cos(2*pi*t),v+r*Math.sin(2*pi*t),h+offset),true))
    skinPatch(piping,rows,{wrap:true})
    cap(draw,piping,rows.at(-1))
  }
}
