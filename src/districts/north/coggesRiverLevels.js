import {windrushLevel,upperLevel} from '../../survey/windrush.js'

// OS SP3509. Crown Lane crosses the common on two separate footbridges.
// Two smaller FBs upstream by the gas works and the mill meadows.
// Span ends outside the incised banks. Timber details are inferred.
export const coggesSpans=[
  // SP3411, footbridges either side of the New Mill sluice.
  [-16802,-4528,-16784,-4540,1.48],
  [-16816,-4474,-16799,-4489,1.51],
  // SP3410. The two F.B.s north of Apley Barn. Short timber
  // spans above water at 16.6 m, graded to the EA bank heights.
  [-16413.9,-4158.5,-16430.6,-4156.8,1.86,17.55],
  [-16512.1,-4164.2,-16527.7,-4166.9,1.86,17.99],
  // Mount Pleasant F.B., SP3411. The spring-fed drain is at
  // 19.04 here, well above the main river. EA banks 18.35–18.82.
  [-15856,-4362.6,-15844,-4359.2,1.91,19.57],
  [-15913,-4170,-15907,-4184,1.61],
  [-16152,-4162,-16145,-4149,1.52],
  // SP3510. Low plank spans over the mill meadows. EA landings
  // 16.71 and 16.58 here. Crown and headroom are inferred.
  [-15478,-3944,-15499,-3928,1.54,17.09],
  [-15098,-3145,-15068,-3152,2.21],
  [-15022,-3162,-14994,-3167,1.91],
  [-15175,-3267,-15149,-3263,1.54],
  // The two island crossings in 87 and the F.B. to the north.
  // Decks clear water by 0.75–0.84 m at midspan, allowing for
  // 0.33 m of timber below the walking surface. Grade to each bank.
  [-15427,-3844,-15413,-3864,1.53,16.99],
  [-15417,-3797,-15411,-3811,1.54,16.94],
  [-15356,-3777,-15364,-3765,1.52,16.80],
  [-15584.6,-3867.3,-15579.7,-3876.5,1.42],
  [-14734,-3315,-14718,-3300.5,1.42],
  [-14874,-3221,-14878,-3246,1.58]
].map(([a,b,A,B,w,deck])=>{
  const length=Math.hypot(A-a,B-b),c=(A-a)/length,s=(B-b)/length
  // Lengthen the two ramps on the common to the first bank supports.
  const ramp=a===-15022?9.35:a===-15098?7.75:5
  return {a,b,A,B,length,c,s,w,ramp,level:deck??(a< -16300?upperLevel:windrushLevel)((b+B)/2)+1.21}
})
export function spanHeight(span,x){
  const {length,level,west,east,ramp}=span
  if(x<ramp)return west+(level-west)*x/ramp
  if(x>length-ramp)return east+(level-east)*(length-x)/ramp
  return level
}
export function coggesDeck(a,b){
  if(a< -16818||a> -14717||b< -4542||b> -3140)return null
  for(const p of coggesSpans){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(x>=0&&x<=p.length&&Math.abs(v*p.c-u*p.s)<p.w/2)return spanHeight(p,x)
  }
  return null
}
