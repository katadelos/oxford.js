import {Color} from 'three'
import {material} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {mouldings} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {ash,shadow,trim} from '../architecture/range.js'

// Follow the exposed edge left to right. The two chamfers turn the
// corners with the coping, leaving the centre of each merlon in ashlar.
export function battlementBorder(f,path,z,width=.123,colour='#706456'){
  const quad=mouldings(f),paint=new Color(colour)
  const profile=[[.032-width,z-.008],[.032-width,z+.035],
    [.032-width*.79,z+.078],[.032-width*.32,z+.083],[.032,z+.017],[.032,z-.035]]
  section(path,profile,(a,b,c,d)=>quad(paint,a,b,c,d))
  // Close the cut ends where a run stops against a dormer or pier.
  for(const i of [0,path.length-1]){
    const [x,y]=path[i],[u,v]=path[i?i-1:1]
    const length=Math.hypot(x-u,y-v)*(i?-1:1)
    const cap=profile.map(([d,t])=>[x+(y-v)*d/length,y+(u-x)*d/length,t])
    if(i)cap.reverse()
    for(let j=2;j<cap.length;j++)quad(paint,cap[0],cap[j-1],cap[j])
  }
}

// Stages are [height, distance to flat, tint of the course below].
// Every facet has its own four vertices, including the sloping offsets.
export function octagon(f,stages){
  let bottom
  for(const [y,r,tint=ash] of stages){
    const a=r*(Math.SQRT2-1)
    const ring=[[-a,y,r],[a,y,r],[r,y,a],[r,y,-a],[a,y,-r],[-a,y,-r],[-r,y,-a],[-r,y,a]]
    if(bottom){
      const quad=masonryFaces(f,material('ashlar',tint))
      for(let i=0;i<8;i++){
        const j=(i+1)%8
        quad(bottom[i],bottom[j],ring[j],ring[i])
      }
    }
    bottom=ring
  }
}

export function crest(f,w,y,n){
  f.box(0,y-.16,0,w,.32,.62,shadow)
  f.box(0,y,.04,w+.13,.19,.77,trim)
  const step=w/(n-.5),path=[],seat=y+.71,top=y+1.32
  f.box(0,y+.37,0,w,.68,.41,ash)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*step
    f.box(x,(seat+top)/2,0,step*.5,top-seat,.41,ash)
    if(i)path.push([x-step*.25,seat])
    path.push([x-step*.25,top],[x+step*.25,top])
    if(i+1<n)path.push([x+step*.25,seat])
  }
  battlementBorder(f,path,.205,Math.min(.132,.108*step),'#80715e')
}
