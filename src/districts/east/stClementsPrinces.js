import {cottages,common,stock,red,washed,flags} from './stClementsHouses.js'

// 1905. Headington OS 25-inch, hatched half south of the sheet join.
// The paired skew at the east alley survives. Street View March 2026
// (1770.20,575.29) shows the last house with two thin upper sashes,
// a break and a full-height bay, then square bays in the stock brick.
// Exclude the rooflights, modern paving and altered shop-width windows.
const source='OS 25-inch Headington SP5206. Princes Street, Street View Mar 2026 at 1770.20,575.29 and 1780.87,644.29.'
const inferred='Earlier joinery, heights, plot backs, paint and extent of the bay groups.'
function row(name,from,to,count,depth,eaves,wall,options){
  return cottages({id:'princes-street/'+name,period:1905,from,to,count,depth,eaves,wall,source,inferred,
    garden:2.43,wing:3.18,yard:12,...options})
}
export function princesStreet(){
  row('east-north',[1768.82,535.3],[1774.1,558.65],5,7.44,5.72,common,
    {yard:[4,6,9,12,14],hand:-1,head:'stone'})
  row('east-alley',[1774.41,559.92],[1777.22,572.48],3,7.23,5.86,red,
    {upper:[1,1,2],hand:-1,head:'stone',bays:[null,null,'canted'],ends:[1]})
  const alley=row('east-oriel',[1777.59,574.58],[1780.12,588.32],3,7.28,5.94,stock,
    {bays:['double','square','square'],upper:1,ends:[-1],sideEntry:0,garden:2.83,hand:-1,band:'buff'})
  flags(alley.front,-alley.front.w/2-.976,3.02,-11.32,1.35)
  row('east-stock',[1780.12,588.32],[1781.44,604],3,7.3,5.76,stock,
    {bays:['square','square'],upper:1,band:'buff',hand:1,garden:3.07})
  row('east-bend',[1781.44,604],[1781.32,636.45],7,7.1,5.76,common,
    {garden:[2.76,2.72,2.64,2.51,2.41,2.52,2.79],upper:1,wing:3.76,rails:true})
  row('east-south',[1781.32,636.45],[1773.48,666.1],7,7.64,5.89,red,
    {garden:3.14,bays:['canted','canted'],head:'stone',wing:[3.39,3.39,4.2,4.2,2.9,2.9,2.9]})
  row('east-school',[1773.48,666.1],[1762.34,690.74],6,7.31,5.91,common,
    {garden:3.06,hand:-1,upper:1,band:'buff',wing:3.83})
  row('east-foot',[1762.34,690.74],[1751.24,715.28],6,7.31,5.97,common,
    {garden:2.87,hand:-1,upper:1,band:'buff',ends:[1],yard:10})

  // Long yards fan west behind the outside of the bend. Keep the
  // lateral lane between the two groups, just below the return to Cross.
  row('west-cross',[1758.95,575.03],[1748.47,535.88],9,7.13,5.72,common,
    {garden:2.26,hand:-1,yard:[14,14,14,13,11,9,7,5,3.78],wing:3.04,upper:1})
  row('west-alley',[1762.12,590.97],[1758.95,575.03],4,7.13,5.72,common,
    {garden:2.32,upper:1,wing:3.04,ends:[-1]})
  row('west-return',[1765.63,609],[1762.97,595.48],3,7.34,5.71,stock,
    {garden:2.23,hand:-1,wing:3.52,upper:[1,1,2],ends:[1]})
  row('west-bend',[1765.14,641.53],[1765.63,609],8,7.2,5.82,red,
    {garden:2.17,wing:3.21,head:'stone',yard:16,upper:1})
  row('west-fan',[1756.4,671.39],[1765.14,641.53],8,7.15,5.77,common,
    {garden:2.39,wing:3.08,upper:1,yard:15})
  row('west-school',[1739.18,710.96],[1756.4,671.39],10,7.18,5.88,stock,
    {garden:2.17,wing:2.92,head:'stone',ends:[-1],yard:10})

  // Wingfield Row on the earlier line, before Morrell Avenue.
  // Narrow door-and-single-light cottages. The 2012 panorama at
  // 1734.47,463.53 shows replacements. Do not repeat their elevations.
  const small={period:1899,garden:0,wing:2.1,yard:4.59,rows:4,head:'plain',upper:1}
  row('wingfield-west',[1736.03,492.57],[1729.56,464.35],9,6.1,5.19,common,small)
  row('wingfield-east',[1741.13,459],[1748.81,489.04],10,6.34,5.33,red,small)
  row('wingfield-west-end',[1739.41,505.89],[1736.03,492.57],4,6.08,5.26,common,
    {...small,yard:3.2,ends:[-1]})
  row('wingfield-east-end',[1748.81,489.04],[1752.61,504.66],5,6.21,5.37,red,
    {...small,yard:3.48,ends:[1]})
  // Three houses on the plate. Hold their west gable behind the
  // profiled bend where the road registration differs from the hatching.
  row('cross-return',[1755.51,516.82],[1768.05,513.76],3,7.18,5.72,washed,
    {period:1899,head:'stone',garden:2.41,wing:1.8,yard:2.83,ends:[-1,1]})
}
