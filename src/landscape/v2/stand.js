import {spatialIndex} from '../../core/spatial.js'
// Relative to mature height. Pollard denotes cut willow, orchard a
// trained fruit standard. The archive carries the planted transform.
export const habits={
  oak:    {width:.48,low:.19,diameter:.072,bark:0x74614c,tint:0x758435},
  ash:    {width:.34,low:.31,diameter:.048,bark:0x908575,tint:0x809344},
  beech:  {width:.41,low:.18,diameter:.055,bark:0xaaa498,tint:0x608038},
  alder:  {width:.31,low:.22,diameter:.048,bark:0x665549,tint:0x5b7638},
  willow: {width:.46,low:.21,diameter:.068,bark:0x76624e,tint:0x94a265},
  pollard:{width:.41,low:.29,diameter:.11,bark:0x665943,tint:0x8e9b61},
  birch:  {width:.25,low:.23,diameter:.035,bark:0xd2cbbd,tint:0x8e9f45},
  orchard:{width:.54,low:.23,diameter:.064,bark:0x756353,tint:0x779149},
  hazel:  {width:.42,low:.05,diameter:.024,bark:0x74654b,tint:0x798e39},
  holly:  {width:.33,low:.06,diameter:.042,bark:0x847c6b,tint:0x35592c},
  elm:    {width:.36,low:.25,diameter:.058,bark:0x6c5742,tint:0x657634},
  maple:  {width:.41,low:.18,diameter:.052,bark:0x766449,tint:0x799344},
  lime:   {width:.33,low:.14,diameter:.047,bark:0x776958,tint:0x82953b},
  blackthorn:{width:.52,low:.03,diameter:.029,bark:0x554136,tint:0x647632},
  plane:  {width:.41,low:.26,diameter:.064,bark:0xb4aa8b,tint:0x7a9543},
  pine:   {width:.32,low:.44,diameter:.058,bark:0x645849,tint:0x405d34},
  yew:    {width:.49,low:.13,diameter:.112,bark:0x7d4931,tint:0x34532c}
}
const tau=Math.PI*2,n=12
const sectors=Array.from({length:n},(_,i)=>[Math.cos(i*tau/n),Math.sin(i*tau/n)])
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))

// Intersect each sector's growing tips with neighbouring crown volumes.
// All trees complete a step before any takes up the new space.
export function compete(records){
  const index=spatialIndex(16)
  const stand=records.map(tree=>{
    const {height,species,a,b,seed}=tree,form=habits[species]
    if(!form||!(height>0)||!Number.isFinite(a+b+seed+height))throw Error('Invalid planting '+JSON.stringify(tree))
    const reach=height*form.width*(.92+.16*((seed>>>8)&255)/255)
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
      const azimuth=tau*((t.seed>>>16)&65535)/65536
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
    const angle=shift>.019?Math.atan2(z,x):tau*((t.seed>>>16)&65535)/65536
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
      light*=1-.88*foliage(t.species)*cover
      const fall=Math.hypot(x-.27*spread,z-.13*spread)
      litter+=(deposit?deposit(t.species):1)*Math.max(0,1-fall/(spread*1.32))
    }
    return {shade:1-light,litter:Math.min(1,litter)}
  }
}
