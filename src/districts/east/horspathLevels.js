export const garsington={a:4504,b:2922,turn:-.586,bed:7.63,road:1.86,r:4.3}
export const horsepath={a:6270,b:1816,turn:-.715,bed:26.56,road:19.49,r:4.28}
export const butts={a:6460,b:1609,turn:.663,bed:36.64,road:29.94,r:4.1}

export function local(p,a,b){
  const c=Math.cos(p.turn),s=Math.sin(p.turn)
  return [(a-p.a)*c+(b-p.b)*s,(b-p.b)*c-(a-p.a)*s]
}

// Both timber halts are on the Oxford side. Steps rise outside the
// north-west abutments. The running lines do not span a public path.
export const platformTop=(p,x)=>p.bed+1.04+(x+19)*.013
export function horspathDeck(a,b){
  if(a<4420||a>6490||b>3010||b<1579)return null
  if(Math.abs(a-butts.a)<22){
    const [x,z]=local(butts,a,b)
    if(Math.abs(z)<3.55&&Math.abs(x)<18)return butts.bed
  }
  for(const p of [horsepath,garsington]){
    if(Math.abs(a-p.a)>80||Math.abs(b-p.b)>80)continue
    const [x,z]=local(p,a,b)
    if(x>=-66&&x<=-12&&z>=-5.55&&z<=-1.74)return platformTop(p,x)
    if(Math.abs(x+14)<1.08&&z< -5.55&&z>=-23.55)
      return p.road+(platformTop(p,-14)-p.road)*(z+23.55)/18
  }
  return null
}
