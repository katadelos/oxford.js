// The camber falls into the setted channel. Let the crown die into
// the street's own three metre transition at the two bearings.
export function camber(kerb,across,run){
  const r=Math.abs(across)/kerb
  if(r>=1)return 0
  const t=Math.min(1,Math.max(0,run/3))
  return kerb*.016*(1-r*r)*t*t*(3-2*t)
}
