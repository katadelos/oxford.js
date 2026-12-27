import {world,C,S} from '../../survey/southRoads.js'
import {heightAt} from '../terrain.js'

// Project only the ends beyond a change of bearing. Straight splices
// share an end plane. A cut for a gate always ends on its own station.
function mitre(points,i,closed,width){
  const a=points[i-1]??(closed&&points.at(-2)),b=points[i],c=points[i+1]??(closed&&points[1])
  if(!a||!c)return 0
  const angle=Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0])
  return .5*width*Math.min(1,Math.abs(Math.tan(.5*angle)))
}

// Work in the caller's horizontal frame, but measure soil in world space
// even for a district workshop. Use rise as shear: stakes stay plumb and
// binders either side of a crest meet at the same height. Subdivide only
// where the terrain strays from the chord through the two measured feet.
export function grades(run,local,emit){
  const {points,width,management,gateStart,gateEnd}=run
  const first=points[0],last=points.at(-1)
  const closed=first[0]===last[0]&&first[1]===last[1]
  const earth=management==='bank'||management==='ditch'
  const wall=management==='wall'||management==='mortared'
  const tolerance=earth?.055:.086
  let begin=mitre(points,0,closed,width)
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i]
    const length=Math.hypot(u-a,v-b)
    if(!length)throw Error('Empty boundary segment '+run.id)
    const end=mitre(points,i,closed,width)
    const c=(u-a)/length,s=(v-b)/length
    const [x,z]=world(a,b),dx=C*c-S*s,dz=S*c+C*s
    const sample=t=>heightAt(x+t*dx,z+t*dz)
    const crossfall=t=>{
      const X=x+t*dx,Z=z+t*dz
      return heightAt(X-dz*width*.5,Z+dx*width*.5)-heightAt(X+dz*width*.5,Z-dx*width*.5)
    }
    function fit(l,r,h,k){
      const span=r-l,mid=(l+r)*.5,y=(h+k)*.5
      const cross=wall?0:crossfall(mid)
      // The outside lip of Crawley drain 190 crosses the river terrace.
      // The bed can be level while the shoulder drops under it.
      if(span>(earth?1.5:2.7)){
        const m=sample(mid)
        if(Math.abs(m-y)>tolerance||
          Math.abs(sample(l+span*.25)-(h+y)*.5)>tolerance||
          Math.abs(sample(r-span*.25)-(k+y)*.5)>tolerance||
          earth&&(Math.abs(crossfall(l)-cross)>.12||Math.abs(crossfall(r)-cross)>.12)){
          fit(l,mid,h,m)
          fit(mid,r,m,k)
          return
        }
      }
      const start=i===1&&l===-begin,endmost=i===points.length-1&&r===length+end
      const cheek=Number(start&&(earth&&!closed||wall&&!!gateStart))+
        2*Number(endmost&&(earth&&!closed||wall&&!!gateEnd))
      emit(local?a+c*mid:x+dx*mid,y,local?b+s*mid:z+dz*mid,local?c:dx,local?s:dz,span,k-h,cross,cheek)
    }
    const count=Math.max(1,Math.round((length+begin+end)/10.8))
    let l=-begin,h=sample(l)
    for(let j=1;j<=count;j++){
      const r=j===count?length+end:(length+begin+end)*j/count-begin,k=sample(r)
      fit(l,r,h,k)
      l=r
      h=k
    }
    begin=end
  }
}
