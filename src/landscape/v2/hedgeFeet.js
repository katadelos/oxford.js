import {world} from '../../survey/southRoads.js'
import {heightAt} from '../terrain.js'
import {grades} from './boundaryRuns.js'
import {earthRows,quickset,bankWidth,bankRise} from './hedgeBank.js'
import {nearbyLines,soilNoise} from './groundRegion.js'
import {canopyAt} from './woodlandLight.js'
import {random,treeSeed} from './random.js'
import {vergeAt} from './landUse.js'
import {current} from './season.js'

const faces=[0,1,2,3].map(ends=>earthRows(quickset,'near',ends))

// Follow the two triangles between successive stations. Where grazing
// reaches the outer face, a few fans survive in the thorn. The opposite
// shoulder carries patches of taller rough grass and dock. Extent inferred.
function roots(line,clear,eyeA,eyeB,radius){
  const {a,b,x,z,brush,start,end,kind}=line
  const width=bankWidth(line.r*2),points=[[a,b],[a+x,b+z]]
  const result=[],site={}
  grades({management:'bank',width,points},true,(A,y,B,c,s,length,rise,cross,ends)=>{
    if(Math.hypot(A-eyeA,B-eyeB)>radius+length/2+width)return
    ends&=Number(start)+2*Number(end)
    if(brush<0)ends=(ends&1)*2+(ends>>1)
    const rows=faces[ends],rand=random(treeSeed(A,B))
    for(let i=1;i<rows.length;i++){
      const l=rows[i-1].row,r=rows[i].row
      const n=Math.ceil((r[0][0]-l[0][0])*length*1.16)
      for(const side of [-1,1])for(let k=0;k<n;k++){
        // Three tillers share a centre on the rough shoulder. Evaluate
        // the bank, channel and path clearance at each root separately.
        const group=side>0&&kind!=='trimmed'?3:1
        const first=k-k%group,count=Math.min(group,n-first)
        const f=(first+count*(.22+.56*rand()))/n,t=rand(),outside=rand()<.46
        const j=side>0?(outside?5:4):(outside?0:1)
        const at=p=>l[j][p]*(1-Math.max(t,f))+r[j+1][p]*Math.min(t,f)+
          (t>f?l[j+1][p]:r[j][p])*Math.abs(t-f)
        const u=brush*at(0)/10.8,v=brush*at(2)
        const east=A+c*u*length-s*v*width,south=B+s*u*length+c*v*width
        const cover=soilNoise(.57*east+.13*south,.47*south-.21*east)+.51*soilNoise(1.7*east,1.2*south)
        const rank=side>0&&kind!=='trimmed'
        if(rand()>(rank?.77:.46)+.69*cover)continue
        const [X,Z]=world(east,south)
        const Y=y+rise*u+cross*v+bankRise*at(1)
        if(Y<heightAt(X,Z)-.046)continue
        // The obstacle includes a pedestrian's shoulders. Test the
        // accessible verge outside that envelope, then the actual root
        // for a gate, crossing or ditch. Ground cover can hug the stems.
        const pad=Math.max(0,line.r+.28-Math.abs(v*width))*side*brush
        const foot=east-s*pad,toe=south+c*pad
        if(!clear(foot,toe,...world(foot,toe)))continue
        const edge=vergeAt(east,south)
        if(edge.walk<.52||edge.ditch<.3||edge.bed)continue
        canopyAt(east,south,site)
        const size=(rank?1.07:.64)*(.63+.69*rand()+.28*cover)*(1-.36*site.shade)
        const broad=rank&&cover>-.16&&rand()<.18&&current.growth>.41
        const tint=broad?0xffffff:current.growth<.48?0x99865b:cover>.11?0x667733:0x858444
        const light=(.58+.29*Number(outside)+.19*rand())*(1-.48*site.shadow)
        const turn=rand()*6.28
        result.push({X,Y,Z,east,south,size,tint,broad,turn,light})
      }
    }
  })
  return result
}

// Retain only lines crossing the visible window. A streamed line may
// be indexed by several cells, but nearbyLines yields its identity once.
export function hedgeFeet(clear){
  let cache=new Map()
  return (a,b,above,radius,changed,put)=>{
    const next=new Map()
    for(const line of nearbyLines(a,b,radius)){
      if(!line.raised)continue
      const key=line.ref??line
      let bed=changed?null:cache.get(key)
      if(!bed||Math.abs(bed.a-a)>8||Math.abs(bed.b-b)>8)
        bed={a,b,plants:roots(line,clear,a,b,radius+12)}
      next.set(key,bed)
      for(const p of bed.plants){
        const d=Math.hypot(p.east-a,p.south-b,above)
        if(d>=radius)continue
        // Carry the taller tufts down the line. Stagger the last
        // visible patch by a persistent property of each plant.
        const reach=radius*(.65+.35*p.turn/6.28)
        const size=p.size*Math.min(1,(reach-d)*.13)
        if(size>.06)put(p.broad?'dock':'tussock',p.X,p.Y,p.Z,size,p.turn,p.tint,p.light)
      }
    }
    cache=next
  }
}
