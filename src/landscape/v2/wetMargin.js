import {world} from '../../survey/southRoads.js'
import {bankSurface,bankHeight,shoreAt} from '../../water/bankSurface.js'
import {heightAt,carriagewayHeight} from '../terrain.js'
import {growthAt} from '../cover.js'
import {landUse} from '../ground.js'
import {habitat} from './habitat.js'
import {clearance} from './landUse.js'
import {wetBed} from './wetBed.js'
import {bankRows,reachesV2} from './channel.js'
import {current} from './season.js'
import {random,treeSeed} from './random.js'

const tau=2*Math.PI

// SP3311, the Horseshoe between the turn at -16844,-5100 and the
// return to the straight at -16865,-5049. The narrow toe misses most
// of a square-metre sampling grid. Take the actual paired sections,
// keeping a separate line of sedges above the loose shingle. The open
// grazing by the mill (Taunt, POX0117005, 1891–1901) stays short.
function horseshoe(){
  const cells=new Map()
  for(const segment of reachesV2[0].segments){
    if(segment.s.b< -5100||segment.e.b> -5049)continue
    for(const side of [-1,1]){
      const rows=bankRows(segment,side)
      for(let i=1;i<rows.length;i++){
        const p=rows[i-1]?.points,q=rows[i]?.points
        if(!p||!q)continue
        const rand=random(treeSeed(p[1][0],p[1][1]))
        for(const j of [1,5]){
          // Stations 1–3 run from water to the foot, 5–6 rise from
          // the wet step to the turf. Stagger the two vegetative bands.
          if(rand()>(j===1?.41:.56))continue
          const k=j===1?3:6,t=.08+.84*rand(),u=.13+.74*rand()
          const along=(r,d)=>p[r][d]+t*(q[r][d]-p[r][d])
          const at=d=>(1-u)*along(j,d)+u*along(k,d)
          const a=at(0),b=at(1)
          const key=5*Math.floor(a/5)+65536*5*Math.floor(b/5)
          if(!cells.has(key))cells.set(key,[])
          cells.get(key).push({a,b,seed:treeSeed(a,b)})
        }
      }
    }
  }
  return cells
}

// Taunt, POX0091306 (Crawley, 1900), cattle have an open run right to
// the water. Preserve the grazed approach, sluice and mill returns. Out
// on the Horseshoe the height follows the low shelf between gravel and
// grazed turf. The lengths and associations of the stands are inferred.
function colony(roots,a,b,rand,clear,runner=0,shelf=false){
  const shore=shoreAt(a,b)
  if(!shore)return
  const upper=shore.depth!==undefined
  if(upper){
    if(shore.distance< -1.65||shore.distance>2.64||a< -17012||
      b> -4585&&a> -16862&&!(b< -4543&&a< -16809))return
  }else if(shore.distance<-.42||shore.distance>1.55)return
  const [x,z]=world(a,b),h=heightAt(x,z),bank=bankSurface(a,b,h,shore)
  if(!bank||bank.firm||bank.tread>.08||bank.distance<-.36||bank.distance>1.55||
    bank.moisture<.075||bank.height<bank.water-.15)return
  if(shelf&&(!upper||bank.turf>=.68||bank.gravel>.58))return
  const cut=growthAt(a,b)
  if(cut===0||cut>.54)return
  // Keep the towing line, bridge seats and quays clear. Along the open
  // Summertown offside the width narrows below 8 m at swing bridges.
  const canal=shore.margin==='cut'
  const offside=canal&&shore.side<0&&b> -3325&&b< -952&&shore.width>=8
  if(canal&&!offside&&!(cut>.22))return
  // Christ Church Meadow. Carry the broken fringe in meadow.js up the
  // western bank below Bank Walk (cf. POX0101610). The coarse urban
  // mask spans the stream here. Keep the actual pavement and yard tests
  // in clear() on both this reach and the narrow canal offside.
  const meadow=shore.margin==='river'&&shore.side>0&&a>895&&a<1065&&b>578&&b<1014
  if(cut===undefined&&!meadow&&!offside&&landUse(x,z,a,b))return
  const {bed,patch,hold:cover}=wetBed(a,b,bank)
  const hold=cover+(shelf?.085:offside||meadow?.17:0)
  if(hold<.25||rand()>hold*(runner?1.44:1.1))return
  const s=habitat(a,b,h,heightAt)
  if(!s||s.walk<.4||s.wear>.47||s.use==='bed'||s.use==='walk'||s.use==='arable')return
  const space=Math.min(s.trunk,s.walk,clearance(a,b))
  if(space<.2||carriagewayHeight(x,z,h)!==h||!clear(a,b,x,z,true))return
  // channelBank already returned the exact uppermost intersected
  // triangle on the fair reach. Other streams share the bank mesh grid.
  const y=upper?Math.max(h,bank.height):bankHeight(x,z,h,a,b,heightAt,carriagewayHeight)
  const rise=y-bank.water
  if(rise<-.13||rise>.51)return
  const wet=meadow?rise<.24&&bank.distance<.75:rise<.17&&bank.distance<.56
  // A worked parcel extends to the drawn river line. Its centimetre
  // height describes the grass above the step, not the flooded shelf
  // underneath it. Leave isolated runs where the stock can still drink.
  const grazed=cut<=.11||s.use==='pasture'&&cut<=.15
  const managed=s.use==='garden'||s.use==='lawn'||grazed&&(shelf?hold<.46:!wet||hold<.58)
  if(managed&&rand()>.46)return
  const {growth,day}=current
  const pocket=shelf&&shore.speed<.65&&bank.gravel<.3&&hold>.72
  const shelter=pocket||meadow||offside||shore.margin==='pond'||s.use==='marsh'||s.ditch<1.6
  const reed=wet&&!managed&&s.shade<.52&&space>1.5&&
    hold>(shelter?.55:.86)&&!(shore.speed>1.1)&&rand()<(shelter?.91:.68)
  const lip=1-Math.abs(bank.distance-.31)/1.32
  const vigour=(.64+.39*rand())*Math.min(1.27,.57+.55*hold)*(.67+.33*lip)
  const light=(.82+.31*rand())*(1-.49*s.shadow)
  let kind='sedge',size=vigour*(managed?.34:runner?.76:1)*(.66+.34*growth)
  if(reed){
    kind=hold>.84&&!runner&&rand()<.75?'reed':'reedEdge'
    size=(1.43+.48*rand())*(runner?.81:1)*(.7+.3*growth)
  }else if(day>86&&day<298&&rise>-.012){
    // Water mint creeps through the drawdown zone. Taller, branched
    // meadowsweet shoulders it on the damp bank above the waterline.
    if(!managed&&rise>.105&&space>.82&&hold>.46&&patch>-.04&&rand()<.63){
      kind='meadowsweet'
      size=vigour*growth
    }else if(rise<.26&&patch<.29&&rand()<(runner?.77:.49)){
      kind='waterMint'
      size=vigour*(managed?.61:1.15)*growth
    }
  }
  const tint=bed>.18?0xfff8de:patch<-.12?0xe9f5f1:0xffffff
  roots.push({a,b,x,z,y,size,turn:rand()*tau,tint,kind,light,space})
  // A rhizome runs across the slope, often splitting at the softer
  // end. Recheck each crown independently against the physical surface.
  if(!shelf&&!runner&&!managed&&hold>.48){
    const direction=rand()*tau
    const n=hold>.76?4:2
    for(let j=0;j<n;j++){
      const t=direction+(j%2)*Math.PI+.81*(rand()-.5)
      const r=.19+.19*rand()+(j>1?.34:0)
      colony(roots,a+r*Math.cos(t),b+r*Math.sin(t),rand,clear,1)
    }
  }
}

// shoreAt reaches six metres beyond a bank. A five-metre square can
// therefore reject its entire contents with one centre query. Retain
// empty cells too, and only sample fresh ones as the walker moves.
export function wetMargin(radius,clear){
  let previous=new Map(),next=new Map(),fringe
  const visible=[]
  return (a,b,above,changed)=>{
    if(changed)previous.clear()
    visible.length=0
    if(above>=radius)return visible
    for(let i=5*Math.floor((a-radius)/5);i<a+radius;i+=5){
      for(let j=5*Math.floor((b-radius)/5);j<b+radius;j+=5){
        const key=i+65536*j
        let roots=previous.get(key)
        if(roots===undefined){
          const bank=shoreAt(i+2.5,j+2.5)
          roots=null
          if(bank&&bank.distance> -5.6){
            roots=[]
            if(bank.depth!==undefined){
              fringe??=horseshoe()
              for(const p of fringe.get(key)??[])colony(roots,p.a,p.b,random(p.seed),clear,0,true)
            }
            for(let u=i;u<i+5;u++)for(let v=j;v<j+5;v++){
              const rand=random(treeSeed(u,v))
              colony(roots,u+rand(),v+rand(),rand,clear)
            }
          }
        }
        next.set(key,roots)
        if(roots)for(const root of roots){
          const d=Math.hypot(root.a-a,root.b-b,above)
          const edge=radius*(root.kind==='waterMint'?.68:root.kind==='sedge'?.88:1)
          const fade=Math.min(1,(edge-d)*.094)
          if(fade<=.04)continue
          root.scale=root.size*fade*fade*(3-2*fade)
          visible.push(root)
        }
      }
    }
    previous.clear()
    const old=previous
    previous=next
    next=old
    return visible
  }
}
