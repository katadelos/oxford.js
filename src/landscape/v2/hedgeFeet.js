import {landUse} from '../ground.js'
import {growthAt} from '../cover.js'
import {bankSurface} from '../../water/bankSurface.js'
import {world,C,S} from '../../survey/southRoads.js'
import {heightAt} from '../terrain.js'
import {grades} from './boundaryRuns.js'
import {builtUp} from './fieldMap.js'
import {earthRows,quickset,bankWidth,bankRise} from './hedgeBank.js'
import {nearbyLines,soilNoise} from './groundRegion.js'
import {canopyAt} from './woodlandLight.js'
import {random,treeSeed} from './random.js'
import {vergeAt} from './landUse.js'
import {current} from './season.js'

const faces=[0,1,2,3].map(ends=>earthRows(quickset,'near',ends))

// At Crawley the two shoulders differ. The plough keeps one narrow,
// while coarse growth spreads down the stock face in patches. The
// length of these colonies and where cattle have eaten in are inferred.
function roots(line,clear,reach,eyeA,eyeB,radius){
  const {a,b,x,z,brush,start,end,kind,raised,c,s}=line
  const width=bankWidth(line.r*2),points=[[a,b],[a+x,b+z]]
  const result=[],site={}
  const dx=C*c-S*s,dz=S*c+C*s
  const rough=side=>kind==='overgrown'||side>0&&kind==='laid'
  function plant(east,south,side,outside,rand,level,along,across,inner=false){
    const rank=rough(side)
    // A broad patch straddles several stations. A second set of smaller
    // gaps permits bare earth, tucked-in rosettes and dry grass to show.
    const cover=soilNoise(.25*east+.18*south,.33*south-.09*east)
      +.47*soilNoise(1.17*east,1.44*south)
    if(rand()>Math.max(rank?.32:.23,(rank?.81:.69)+.46*cover))return
    const [X,Z]=world(east,south)
    const h=heightAt(X,Z),Y=raised?Math.max(h,level):h
    const u=east-a,v=south-b,distance=u*c+v*s,offset=v*c-u*s
    if((start&&distance<.54)||(end&&distance>line.length-.54))return
    // The obstacle includes a pedestrian's shoulders. Check street,
    // bed, water and stone at the root as well as access at the toe.
    const pad=Math.max(0,line.r+.28-Math.abs(offset))*side*brush
    const foot=east-s*pad,toe=south+c*pad
    if(!clear(foot,toe,...world(foot,toe)))return
    // The coarse arable fill reaches the hedge axis. The last narrow
    // strip under the thorn is outside the drill, even on a ploughed
    // field. Keep the actual paving, town, garden and path cuts.
    if(landUse(X,Z,east,south)===2||!raised&&(growthAt(east,south)===0||builtUp(east,south)))return
    const edge=vergeAt(east,south)
    if(edge.walk<.68||edge.ditch<.41||edge.wall<.42||edge.bed||edge.lawn||bankSurface(east,south,h))return
    canopyAt(east,south,site)
    if(site.trunk<.28)return
    const chance=rand(),colony=soilNoise(.26*east-.32*south,.23*south)
    const summer=current.growth>.52
    const bramble=kind==='overgrown'&&cover>.13&&colony>.03&&chance<.22
    const nettle=rank&&summer&&colony<-.17&&chance<.23&&cover>-.3&&edge.walk>1.12&&edge.wall>.75
    const parsley=summer&&current.day>91&&current.day<219&&colony>.25&&chance<(rank?.42:.22)
    const dock=rank&&summer&&cover>-.2&&chance>.87
    // The short shoulder is a refuge between the heel and the last
    // furrow. Its small clumps stay tight against the unploughed lip.
    const rosette=!rank&&summer&&(inner?chance>.59+.26*colony:chance>.73&&colony<.28)
    const tall=rank?cover>-.31&&chance<.63:!outside&&!inner&&chance<.29+.21*colony
    let form,scale=1,tint=0xffffff
    if(bramble){form='bramble';scale=.91}
    else if(nettle){form='nettle';scale=.81}
    else if(parsley)form='cowParsley'
    else if(dock)form='dock'
    else if(rosette){form='rosette';scale=inner?1.04:1.19}
    else{
      form=tall?'cocksfoot':'tussock'
      scale=inner?.83:tall?(rank?1.04:.68):rank?1.31:1.12
      tint=!summer?0x988257:tall?0x75874b:cover>.16?0x627e48:0x7b8e4b
    }
    // Keep the swept tips inside the planted shoulder.
    const room=Math.min(edge.walk,edge.ditch,edge.wall,site.trunk,
      start?distance:Infinity,end?line.length-distance:Infinity)-.06
    const size=Math.min(room/reach(form),scale*(.78+.46*rand()+.21*cover)*(1-.36*site.shade))
    const light=((inner?.51:outside?.9:.68)+.28*rand())*(1-.48*site.shadow)
    const turn=rand()*6.28
    const seated=raised&&level>=h
    const slopeX=seated?dx*along-dz*across:heightAt(X+.5,Z)-heightAt(X-.5,Z)
    const slopeZ=seated?dz*along+dx*across:heightAt(X,Z+.5)-heightAt(X,Z-.5)
    result.push({X,Y,Z,east,south,size,tint,form,turn,light,slopeX,slopeZ})
  }
  if(!raised){
    // Work both feet of the hedge. Keep the shorter strip tight against
    // the cut face. On the rough side let the taller clumps spread.
    const here=(eyeA-a)*c+(eyeB-b)*s
    const seed=treeSeed(a,b)
    for(const side of [-1,1]){
      const rank=rough(side),density=rank?4:3
      const lo=Math.max(0,Math.floor((here-radius)*density))
      const hi=Math.min(line.length,here+radius)*density
      for(let i=lo;i<hi;i++){
        const rand=random(seed^Math.imul(2*i+(side>0?1:0),7919))
        const u=(i+rand())/density
        if(u<.83||u>line.length-.83)continue
        const offset=.06+(rank?.54:.32)*rand(),v=brush*side*(line.r+offset)
        plant(a+c*u-s*v,b+s*u+c*v,side,offset>.31,rand)
      }
    }
    return result
  }
  grades({management:'bank',width,points},true,(A,y,B,c,s,length,rise,cross,ends)=>{
    if(Math.hypot(A-eyeA,B-eyeB)>radius+length/2+width)return
    ends&=Number(start)+2*Number(end)
    if(brush<0)ends=(ends&1)*2+(ends>>1)
    const seed=treeSeed(A,B),rows=faces[ends],rand=random(seed),heel=random(seed^0x66d4a53b)
    for(let i=1;i<rows.length;i++){
      const l=rows[i-1].row,r=rows[i].row
      const span=(r[0][0]-l[0][0])*length/10.8
      function settle(j,f,t,rand){
        const at=p=>l[j][p]*(1-Math.max(t,f))+r[j+1][p]*Math.min(t,f)+
          (t>f?l[j+1][p]:r[j][p])*Math.abs(t-f)
        const u=brush*at(0)/10.8,v=brush*at(2)
        const east=A+c*u*length-s*v*width,south=B+s*u*length+c*v*width
        // Follow the actual triangle of the bank, including the
        // small skew of its crest. Every tiller sits on that plane.
        const row=t>f?l:r,m=t>f?j+1:j
        const pitch=(row[j+1][1]-row[j][1])/(row[j+1][2]-row[j][2])
        const across=(cross+bankRise*brush*pitch)/width
        const along=rise/length+bankRise*brush*((r[m][1]-l[m][1])-pitch*(r[m][2]-l[m][2]))/span
        plant(east,south,j<3?-1:1,j===0||j===5,rand,y+rise*u+cross*v+bankRise*at(1),along,across,j===2)
      }
      for(const side of [-1,1]){
        const n=Math.ceil(span*(side>0?10:9))
        for(let k=0;k<n;k++){
          const f=rand(),outside=rand()<.52
          const j=side>0?(outside?5:4):(outside?0:1)
          const t=outside?(side>0?.94*rand():1-.94*rand()):rand()
          settle(j,f,t,rand)
        }
      }
      // The protected side of an old heel can hold a small colony
      // above the shoulder. Stop short of the axis and keep some
      // exposed roots between colonies. Leave the outer growth alone.
      if(kind==='laid'&&heel()<.82){
        const centre=.22+.56*heel(),n=Math.floor(span*6.2+heel())
        for(let k=0;k<n;k++)settle(2,centre+.44*(heel()-.5),.04+.37*heel(),heel)
      }
    }
  })
  return result
}

// Retain only lines crossing the visible window. A streamed line may
// be indexed by several cells, but nearbyLines yields its identity once.
export function hedgeFeet(clear,span){
  let cache=new Map()
  return (a,b,above,radius,changed,put)=>{
    const next=new Map()
    for(const line of nearbyLines(a,b,radius)){
      if(line.kind!=='laid'&&line.kind!=='overgrown'&&line.kind!=='trimmed')continue
      if(!line.raised&&(line.length<7||line.r<.39))continue
      const key=line.ref??line
      let bed=changed?null:cache.get(key)
      if(!bed||Math.abs(bed.a-a)>8||Math.abs(bed.b-b)>8)
        bed={a,b,plants:roots(line,clear,span,a,b,radius+12)}
      next.set(key,bed)
      for(const p of bed.plants){
        const d=Math.hypot(p.east-a,p.south-b,above)
        if(d>=radius)continue
        // Carry the taller tufts down the line. Stagger the last
        // visible patch by a persistent property of each plant.
        const reach=radius*(.65+.35*p.turn/6.28)
        if(p.size>.06&&d<reach)put(p.form,p.X,p.Y,p.Z,p.size,p.turn,p.tint,p.light,reach,Infinity,p.slopeX,p.slopeZ)
      }
    }
    cache=next
  }
}
