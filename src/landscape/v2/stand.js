import {spatialIndex} from '../../core/spatial.js'
// Radii, starting height of crown and bole diameter relative to height.
// Shade is the estimated interception under the centre of a summer crown,
// from the light patchwork under ash and birch to the floor under beech.
export const habits={
  oak:    {width:.48,low:.19,diameter:.072,shade:.85,bark:0x74614c,tint:0x758435},
  ash:    {width:.34,low:.31,diameter:.048,shade:.65,bark:0xa49b8d,tint:0x809344},
  beech:  {width:.41,low:.18,diameter:.055,shade:.96,bark:0xaaa498,tint:0x608038},
  alder:  {width:.31,low:.22,diameter:.048,shade:.8,bark:0x665549,tint:0x5b7638},
  willow: {width:.46,low:.21,diameter:.068,shade:.72,bark:0x76624e,tint:0x94a265},
  pollard:{width:.41,low:.29,diameter:.11,shade:.68,bark:0x665943,tint:0x8e9b61},
  birch:  {width:.25,low:.23,diameter:.035,shade:.59,bark:0xd2cbbd,tint:0x8e9f45},
  orchard:{width:.54,low:.23,diameter:.064,shade:.74,bark:0x756353,tint:0x779149},
  hazel:  {width:.42,low:.05,diameter:.024,shade:.82,bark:0x74654b,tint:0x798e39},
  holly:  {width:.33,low:.06,diameter:.042,shade:.94,bark:0x847c6b,tint:0x35592c},
  elm:    {width:.36,low:.25,diameter:.058,shade:.87,bark:0x6c5742,tint:0x657634},
  maple:  {width:.41,low:.18,diameter:.052,shade:.83,bark:0x766449,tint:0x799344},
  lime:   {width:.33,low:.14,diameter:.047,shade:.9,bark:0x776958,tint:0x82953b},
  blackthorn:{width:.52,low:.03,diameter:.029,shade:.78,bark:0x554136,tint:0x647632},
  plane:  {width:.41,low:.26,diameter:.064,shade:.82,bark:0xb4aa8b,tint:0x7a9543},
  pine:   {width:.32,low:.44,diameter:.058,shade:.79,bark:0x645849,tint:0x405d34},
  yew:    {width:.49,low:.13,diameter:.112,shade:.97,bark:0x7d4931,tint:0x34532c},
  cedar:  {width:.53,low:.24,diameter:.073,shade:.85,bark:0x706154,tint:0x405b42},
  sequoia:{width:.23,low:.12,diameter:.082,shade:.91,bark:0x894f37,tint:0x446449},
  chestnut:{width:.45,low:.19,diameter:.069,shade:.91,bark:0x77604a,tint:0x688238},
  poplar: {width:.18,low:.21,diameter:.045,shade:.72,bark:0x807766,tint:0x77884a}
}
const tau=Math.PI*2,n=12
const sectors=Array.from({length:n},(_,i)=>[Math.cos(i*tau/n),Math.sin(i*tau/n)])
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))

// A high fork and a missing lower arm are commoner in a close stand.
// Mix both halves of the inventory number: a row can have consecutive
// numbers, or have a species code in its low byte. Use the same growth
// key for a district specimen and a batched tree under the same light.
export function growthVariant({species,seed,light},slot=0){
  if(species==='orchard'||species==='pollard')return (seed>>>0)%3
  const key=Math.imul(seed^(seed>>>16),0x7feb352d)>>>0
  if(species==='willow')return 3+(key>>>31)
  const high=Number(key/4294967296>.16+.61*light)
  if(species==='ash'||species==='beech')return 2+high
  if(species==='oak'||species==='birch')return high
  return slot
}

// Intersect each sector's growing tips with neighbouring crown volumes.
// All trees complete a step before any takes up the new space.
export function compete(records){
  const index=spatialIndex(16)
  // Some district rows carry consecutive inventory numbers instead of
  // coordinate seeds. Keep their open-grown arms from lining up.
  const serial=records.length>1&&records.every(t=>(t.seed>>>16)===(records[0].seed>>>16))
  const bearing=seed=>tau*((serial?Math.imul(seed,0x9e3779b1):seed)>>>16)/65536
  const stand=records.map(tree=>{
    const {height,species,a,b,seed}=tree,form=habits[species]
    if(!form||!(height>0)||!Number.isFinite(a+b+seed+height))throw Error('Invalid planting '+JSON.stringify(tree))
    // A district row already has an open-grown crown diameter.
    const reach=tree.width===undefined?height*form.width*(tree.spread??1)*(.92+.16*((seed>>>8)&255)/255):tree.width*.5
    const crown={...tree,reach,rays:new Float32Array(n).fill(.24),base:form.low}
    index.add(crown,a-reach,b-reach,a+reach,b+reach)
    return crown
  })
  for(const tree of stand){
    const {a,b,reach}=tree,near=new Set()
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const p of index.at(a+i*reach,b+j*reach)??[])near.add(p)
    tree.pressure=[]
    for(const p of near){
      if(p===tree)continue
      const x=p.a-a,z=p.b-b,d=Math.hypot(x,z)
      if(d>=p.reach+reach||p.height<tree.height*tree.base)continue
      const k=Math.round((Math.atan2(z,x)/tau+1)*n)%n
      tree.pressure.push({p,x,z,k:(k+n/2)%n})
    }
    tree.next=new Float32Array(n)
  }
  for(let step=0;step<7;step++){
    const growth=.24+.76*(step+1)/7
    for(const t of stand){
      const shadeTolerant=['yew','holly','beech','hazel'].includes(t.species)
      const azimuth=bearing(t.seed)
      for(let k=0;k<n;k++){
        const [dx,dz]=sectors[k]
        // Unimpeded boughs have a persistent major axis even on open turf.
        const vigour=.95+.05*Math.cos(2*(k*tau/n-azimuth))
        let energy=0
        for(const layer of [.16,.52,.84]){
          const h=t.height*(t.base+(1-t.base)*layer)
          const r=t.reach*(t.rays[k]+.1)*Math.sqrt(1-(layer-.42)**2*2.6)
          let flux=1
          for(const {p,x,z,k:back} of t.pressure){
            const level=(h/p.height-p.base)/(1-p.base)
            if(level>=1)continue
            const d=Math.hypot(x-r*dx,z-r*dz)
            const gap=Math.max(0,(level-.49)*1.95)
            const width=p.reach*p.rays[back]*Math.sqrt(1-gap*gap)
            const shade=clamp((width-d+.63)/1.21,0,1)
            flux*=1-shade*(level<0?.51:.92)
          }
          energy+=flux/3
        }
        // Deep shade suppresses low branches, an open edge releases them.
        const light=clamp(energy*(shadeTolerant?1.24:1),0,1)
        t.next[k]=Math.min(growth,t.rays[k]*(light<.13?.92:1)+.109*light*vigour)
      }
    }
    for(const t of stand)[t.rays,t.next]=[t.next,t.rays]
  }
  // Resolve moments to a single planted transform shared by all LODs.
  // Preserve the sector envelope for light and litter at ground level.
  for(const t of stand){
    let x=0,z=0,sum=0
    for(let i=0;i<n;i++){
      x+=sectors[i][0]*t.rays[i];z+=sectors[i][1]*t.rays[i];sum+=t.rays[i]
    }
    const shift=Math.hypot(x,z)/n
    const angle=shift>.019?Math.atan2(z,x):bearing(t.seed)
    const k=Math.round((angle/tau+1)*n)%n
    const span=d=>.5*(t.rays[(k+d)%n]+t.rays[(k+d+n/2)%n])
    const width=.55*span(0)+.45*sum/n
    t.radius=t.reach*clamp(width,.54,1)
    t.aspect=clamp((.53*span(3)+.47*sum/n)/width,.68,1.33)
    t.lean=clamp(shift*.59+.016*(t.seed&255)/255,0,.12)
    t.light=(t.light??1)*sum/n
    t.angle=angle
    delete t.pressure;delete t.next
  }
  return stand
}

// For field batches sample the same twelve bearings against the open
// dimensions once. Outside stems in the cell margin cast shade but do
// not get planted twice. Using open radii keeps the solve independent
// of visit order and of which side of a tile seam owns each neighbour.
export function competeFields(records,neighbours=[]){
  const index=spatialIndex(16),rays=new Float32Array(n)
  let reach=0
  for(const t of records)reach=Math.max(reach,t.width*.5)
  // Accumulate fractional shade in the same order on both sides of
  // a partition, including a run delivered in reverse survey order.
  const candidates=[...records,...neighbours].sort((p,q)=>p.a-q.a||p.b-q.b||p.seed-q.seed)
  for(const t of candidates){
    const {a,b,width,height,species,seed}=t
    if(!habits[species]||!(width>0&&height>0)||!Number.isFinite(a+b+width+height+seed))
      throw Error('Invalid field planting '+JSON.stringify(t))
    const r=reach+width*.5
    index.add(t,a-r,b-r,a+r,b+r)
  }
  return records.map(t=>{
    const {a,b,height,species,seed}=t,form=habits[species]
    const r=.5*t.width,base=height*form.low
    // A sequential inventory must not give every standard the same yaw.
    const turn=(Math.imul(seed,0x9e3779b1)>>>0)/4294967296*tau
    const tolerant=species==='beech'||species==='yew'||species==='holly'||species==='hazel'
    rays.fill(1)
    for(const other of index.at(a,b)){
      if(t===other||other.height<=base)continue
      const dx=other.a-a,dz=other.b-b,d=Math.sqrt(dx*dx+dz*dz)
      const s=other.width*.5
      if(d>=r+s||!d)continue
      const layer=clamp((other.height-base)/(height-base),0,1)
      const shade=habits[other.species].shade*layer*(tolerant?.64:.88)
      const contact=clamp((r+s-d)/Math.min(2*s,r),0,1)
      // The nearest surface, not the neighbour's centre, stops a limb.
      // Against tall close timber several successive bearings lose light.
      const edge=Math.sqrt(Math.max(0,1-(s/d)**2))
      for(let i=0;i<n;i++){
        const [u,v]=sectors[i],facing=(dx*u+dz*v)/d
        const overlap=clamp((facing-edge+.24)/(1.24-edge),0,1)
        rays[i]*=1-contact*shade*overlap
      }
    }
    // First moment leans out into a clearing. Two opposing neighbours
    // cancel the lean but leave a long axis parallel to the open gap.
    let x=0,z=0,xx=0,xz=0,sum=0
    for(let i=0;i<n;i++){
      const [u,v]=sectors[i],q=rays[i]
      x+=q*u;z+=q*v;sum+=q
      xx+=q*(u*u-v*v);xz+=q*2*u*v
    }
    const shift=Math.hypot(x,z)/n,elongation=Math.hypot(xx,xz)/n
    const angle=shift>.016?Math.atan2(z,x):elongation>.012?.5*Math.atan2(xz,xx):turn
    const light=sum/n,axis=(xx*Math.cos(2*angle)+xz*Math.sin(2*angle))/n
    const width=t.width*clamp(light+axis,.5,1)
    const aspect=clamp(t.width*clamp(light-axis,.5,1)/width,.69,1.38)
    const lean=clamp(shift*.58+.019*((seed>>>4)&255)/255,0,.13)
    return {...t,width,radius:width*.5,aspect,angle,lean,light}
  })
}

// Interpolate the growing envelope for understorey and deposition.
export function canopy(records){
  const index=spatialIndex(12)
  for(const t of compete(records)){
    const r=1.66*t.reach
    index.add(t,t.a-r,t.b-r,t.a+r,t.b+r)
  }
  return (a,b,foliage,deposit)=>{
    let light=1,litter=0
    for(const t of index.at(a,b)??[]){
      const x=a-t.a,z=b-t.b,d=Math.hypot(x,z)
      if(d>1.66*t.reach)continue
      const k=(Math.atan2(z,x)/tau+1)*n,i=Math.floor(k),u=k-i
      const spread=t.reach*(t.rays[i%n]*(1-u)+t.rays[(i+1)%n]*u)
      const cover=clamp(1-(d/spread)**2,0,1)
      light*=1-habits[t.species].shade*foliage(t.species)*cover
      const fall=Math.hypot(x-.27*spread,z-.13*spread)
      litter+=(deposit?deposit(t.species):1)*Math.max(0,1-fall/(spread*1.32))
    }
    return {shade:1-light,litter:Math.min(1,litter)}
  }
}
