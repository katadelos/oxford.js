import {material} from '../../architecture/materials.js'
import {face,groundLevel} from '../../architecture/range.js'
import {stockLoft,stockSection} from '../../architecture/geometry/stock.js'
import {frontage} from '../../union/streetFabric.js'
import {ivy} from '../../landscape/shoots.js'

// J. H. Willetts and D. J. Hoare, Oxford High School Magazine, Dec
// 1960 (POX0012693–4). Preserve the narrow upright coping stones with
// the roll broken back at the shoulder. A plinth, two courses of
// larger headers and the lower rail of the old door show in the bend.
// Exact bonding and survival of individual courses in 1907 uncertain.
const mortar=material('rubble','#91836e'),shade=material('rubble','#80755f')
const skin=stockLoft('bulwarks-ledger',[-.5,-.469,.471,.5].map(u=>{
  const q=Math.abs(u)===.5?.021:0
  return [[-.476+q,-.431],[-.398,-.5+q],[.446,-.5+q],[.5-q,-.382],
    [.487-q,.332],[.412,.5-q],[-.408,.47-q],[-.5+q,.369]].map(([v,y])=>[u,y,v])
}))
const roll=stockSection('bulwarks-coping',[
  [-.5,-.5],[.5,-.5],[.493,-.204],[.428,.059],[.335,.264],[.181,.45],
  [.029,.5],[-.145,.467],[-.312,.293],[-.457,.021],[-.496,-.248]])
const stones=['#ae9d81','#b6a587','#c1af94','#a59983','#b8ae97','#a89b83'].map(c=>skin(material('rubble',c)))
const foot=['#887b65','#9f9076','#a6977a','#9a8e77'].map(c=>skin(material('rubble',c)))
const cap=['#c6b899','#bbab92','#d2c2a5','#b9ac91'].map(c=>roll(material('rubble',c)))
const lengths=[.463,.297,.381,.593,.413,.241,.372,.534,.357,.286,.626,.415,.281]
const heights=[.234,.306,.207,.174,.278,.199,.183,.225,.189,.144,.238,.217,.194]

// Each station carries a height above local ground. Pitch the backing,
// courses, and cap about the same axis for the full fall to New Road.
export function laneWall(s,points,h,{width=.492,green=[],reverse=false}={}){
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],f=frontage(s,a,b)
    const n=Math.ceil(f.w/5.3),span=f.w/n
    const top=x=>groundLevel(f,x,0)+h+(a[2]??0)*(.5-x/f.w)+(b[2]??0)*(.5+x/f.w)
    f.obstacle(0,0,f.w,width+.061)
    for(let i=0;i<n;i++){
      const c=-f.w/2+span*(i+.5),l=top(c-span/2),r=top(c+span/2)
      const angle=Math.atan2(r-l,span),cos=Math.cos(angle),sin=Math.sin(angle)
      const length=span/cos,y=(l+r)/2
      const lay=(u,v,w,t,d,paint)=>f.box(c+u*cos-v*sin,y+u*sin+v*cos,0,w,t,d,paint,0,angle)
      lay(0,-h/2-.68,length+.085,h+1.36,width-.062,mortar)
      let bottom=-h-.491
      for(let k=0;bottom<-.001;k++){
        const gauge=heights[k%heights.length],t=-bottom<gauge+.117?-bottom:gauge
        let x=-length/2
        const palette=bottom<-h+.417?foot:stones
        for(let m=k*4+i+j;x<length/2-.001;m++){
          const unit=lengths[m%lengths.length],w=length/2-x<unit+.148?length/2-x:unit
          const d=width+(palette===foot?.054:0)+.007*((k+m*3)%5)
          // Two thin beds of rag between the deeper through stones.
          const a=palette[(m*5+k)%palette.length]
          if(t>.207&&(m+2*k)%5<2){
            const lower=t*(m%2?.44:.57)
            lay(x+w/2,bottom+lower/2,w-.005,lower-.005,d,a)
            lay(x+w/2,bottom+(t+lower)/2,w-.005,t-lower-.005,d-.017,palette[(m+k+1)%palette.length])
          }else lay(x+w/2,bottom+t/2,w-.005,t-.005,d,a)
          x+=w
        }
        bottom+=t
      }
      lay(0,.031,length+.017,.078,width+.088,shade)
      lay(0,.184,length+.036,.295,width+.022,roll(mortar))
      const count=Math.round(length/.127),step=length/count
      for(let m=0;m<count;m++)
        lay(-length/2+(m+.5)*step,.205,step-.006,.322+.007*(m%4),width+.119,cap[(m+i+j)%4])
    }
    if(green.includes(j)){
      const u=f.w*.076,t=top(u),w=Math.min(1.96,f.w*.34)
      const g=face(f,u,0,reverse?Math.PI:0)
      ivy(g,[[0,t-.294,width/2+.019,w,.465],[w*.277,t-.92,width/2+.023,w*.455,.696],
        [-w*.183,t+.208,width/2+.041,w*.706,.169],[0,t+.377,.029,w*.704,.104]])
    }
  }
}
