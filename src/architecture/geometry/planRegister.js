// Match one measured direction and scale. A second, independent set of
// stations stays out of the fit. hand=-1 reflects a sheet's vertical axis.
// Correct a known reproduction stretch in scan coordinates before rotation.
export function registerPlan({origin,at,axis,bearing,scale,hand=1,checks=[],correction}){
  const [su,sv]=correction?.stretch??[1,1]
  const k=scale.metres/scale.pixels
  const [a,b]=axis,[x,z]=bearing
  const l=Math.hypot(a*su,b*sv)*Math.hypot(x,z)
  if(![su,sv,l,scale.metres,scale.pixels,k].every(v=>Number.isFinite(v)&&v>0)||
     Math.abs(hand)!==1||![...origin,...at].every(Number.isFinite))throw Error('Invalid plan calibration')
  if(correction&&!correction.reason?.trim())throw Error('Give the evidence for correcting the scan aspect')
  const c=(x*a*su+hand*z*b*sv)/l,s=(z*a*su-hand*x*b*sv)/l
  function point(u,v){
    const i=(u-origin[0])*k*su,j=(v-origin[1])*k*sv*hand
    return [at[0]+c*i-s*j,at[1]+s*i+c*j]
  }
  function pixel(e,n){
    const i=e-at[0],j=n-at[1]
    return [origin[0]+(c*i+s*j)/(k*su),origin[1]+hand*(c*j-s*i)/(k*sv)]
  }
  const residuals=checks.map(({name,pixel,point:target})=>{
    const [u,v]=point(...pixel),delta=[u-target[0],v-target[1]]
    return {name,delta,error:Math.hypot(...delta)}
  })
  return {point,pixel,residuals}
}

// Independent registrations share a site frame. Trace features on the
// original sheets, retaining proposals for comparison without building them.
export function registerSheets(sheets){
  const levels=new Map()
  for(const {name,datum,fit,traces=[]} of sheets){
    if(levels.has(name)||!Number.isFinite(datum))throw Error('Invalid drawing level '+name)
    const lines=traces.map(({phase,id,pixels})=>{
      if(!['existing','demolition','proposed'].includes(phase))throw Error('Unknown drawing phase '+id)
      return {id,phase,points:pixels.map(p=>fit.point(...p))}
    })
    levels.set(name,{...fit,datum,lines})
  }
  function level(name){
    if(!levels.has(name))throw Error('Unregistered sheet '+name)
    return levels.get(name)
  }
  function overlay(name,target,phase='existing'){
    const to=level(target)
    return level(name).lines.filter(t=>t.phase===phase).map(({id,points})=>({
      id,pixels:points.map(p=>to.pixel(...p)),offset:level(name).datum-to.datum
    }))
  }
  // Section coordinates along the cut, above its datum, and signed setback.
  function section(name,start,end){
    const {point,datum}=level(name)
    const [a,b]=point(...start),[x,z]=point(...end)
    const length=Math.hypot(x-a,z-b)
    if(!(length>0))throw Error('Empty section')
    const c=(x-a)/length,s=(z-b)/length
    return {length,project:(u,h,v)=>[c*(u-a)+s*(v-b),h-datum,c*(v-b)-s*(u-a)],
      site:(run,rise,depth=0)=>[a+c*run-s*depth,datum+rise,b+s*run+c*depth]}
  }
  return {level,overlay,section}
}
