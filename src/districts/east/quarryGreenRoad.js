import {belt,outbuilding,reed} from './oldHeadingtonFabric.js'
import {cottages,gardenWall,clay,dark,wash} from './quarryCottages.js'

// OS 25-inch SP55/07, c.1906. Headington History, Green Road,
// 1901 and 1911 census discussion (Seed Piece Lane, Green Edge Lane).
// Picture Oxon POX0122378, 23 July 1957, before demolition. Plain
// brick fronts, one hip between the gables, two-over-two sashes and
// low garden walls. Assignment to the southern group is tentative.
// Omit later infill, keeping the long open pit and the east hedge.
export function quarryGreenRoad(s){
  cottages('green/boundary',[4540.52,-853.58],[4536.86,-861.46],1,4.1,4.45,2.23,
    {wings:[3.51],yard:10.23,ends:[1],central:true})
  cottages('green/well',[4549.34,-837.4],[4545.13,-846.31],1,5.67,5.16,2.45,
    {wall:clay,garden:2.43,central:true,yard:12.23})
  cottages('green/garden',[4539.46,-816.2],[4535.16,-824.55],1,4.65,4.31,2.42,
    {ends:[-1],central:true,wings:[2.11]})
  cottages('green/edge',[4562.87,-809.19],[4559.51,-816.38],1,4.04,4.31,2.36,
    {wall:wash,ends:[-1],yard:7.96})
  cottages('green/north-pair',[4573.69,-785.66],[4569.52,-794.1],2,7.41,5.21,2.58,
    {wall:dark,ends:[-1],yard:12.34})
  gardenWall([[4536.75,-862.01],[4502.38,-844.79],[4517.1,-818.9],[4531.06,-825.92]],1.09)
  gardenWall([[4556.5,-815.42],[4541.2,-807.82],[4528.11,-808.39]],.94)
  gardenWall([[4572.71,-783.14],[4545.85,-770.46],[4524.79,-761.02]],1.17)
  // Across the hachures, the two roads make a sharp triangular
  // garden. Do not carry these walls across the branch to the west.
  cottages('green/pit',[4611.77,-700.79],[4608.07,-708.41],1,8.06,4.83,2.54,
    {central:true,ends:[-1],yard:6.04})
  cottages('green/corner',[4621.9,-681.7],[4617.6,-690.2],1,6.58,4.53,2.49,
    {wall:wash,central:true})
  cottages('green/short-pair',[4631.68,-666.56],[4627.19,-675.19],2,6.18,5.02,2.33,
    {wall:clay,ends:[-1],wings:[0,2.07],hand:-1,yard:7.77})
  gardenWall([[4607.1,-693.78],[4588.49,-685.66],[4574.3,-679.05]],1.04)
  gardenWall([[4634.27,-656.74],[4621.37,-680.5],[4614.97,-677.8]],.87)
  cottages('green/hip',[4654.78,-623.2],[4649.46,-635.16],2,5.41,5.13,1.98,
    {wall:clay,garden:2.65,yard:8.28,hipped:true})
  cottages('green/long-pair',[4666.26,-595.48],[4660.93,-606.65],2,6.46,5.28,2.37,
    {wall:dark,garden:2.89,upperPair:true,ends:[-1],yard:9.63})
  cottages('green/thatched',[4671.58,-587.47],[4668.67,-594.01],1,5.44,4.09,2.85,
    {cover:reed,ends:[-1],garden:2.97})
  cottages('green/turn',[4675.17,-577.34],[4671.42,-585.33],1,4.47,4.54,2.26,
    {wall:wash,central:true})
  outbuilding(4646.49,-604.21,4638.43,-602.42,3.79)
  gardenWall([[4659.43,-574.03],[4643.39,-565.37],[4636.73,-590.81]],.91)
  belt(s,[[4546,-887],[4586,-800],[4619,-730],[4643,-676],[4682,-603],[4715,-549]],6.2,12)

  // The named terrace fronts quite a different way from the lane.
  // Headington History, Six Bells, the 15 September 1883 sale lists
  // four cottages with gardens, outbuildings and a well.
  cottages('beaumont/terrace-west',[4582.21,-593.25],[4596.02,-593.6],2,5.83,5.16,2.37,
    {wall:clay,garden:7.98,ends:[-1]})
  cottages('beaumont/terrace-east',[4596.02,-593.6],[4609.83,-593.95],2,5.83,5.16,2.37,
    {wall:clay,garden:7.98,ends:[1],hand:-1})
  cottages('beaumont/terrace-end',[4616.76,-597.51],[4629.11,-600.44],2,6.07,4.79,2.46,
    {wings:[0,2.33],ends:[1]})
  gardenWall([[4580.41,-600.83],[4580.54,-580.73],[4577.96,-561.29],[4602.91,-562.44]],1.08)
  gardenWall([[4612.47,-596.94],[4615.44,-577.21],[4625.03,-579.65]],1.11)
  // Both sides of the east-west lane between the high street and Green
  // Road. Keep the footpath just west of the terrace clear.
  cottages('beaumont/east-court',[4600.72,-668.94],[4581.42,-660.34],3,5.68,4.74,2.59,
    {wings:[0,2.18],ends:[1]})
  cottages('beaumont/turn',[4565.66,-655.93],[4555.44,-651.05],2,4.48,4.24,2.53,
    {wall:wash})
  cottages('beaumont/west',[4542.74,-646.22],[4528.71,-641.61],2,6.083,4.81,2.73,
    {upperPair:true,ends:[1],yard:6.53})
  cottages('beaumont/footpath',[4498.58,-630.7],[4488.76,-626.76],1,6.36,4.24,2.3,
    {central:true})
  cottages('beaumont/north-return',[4543.18,-671.81],[4550.04,-674.48],1,5.81,4.44,2.55,{ends:[1]})
  outbuilding(4554.3,-597.68,4570.9,-600.37,3.43)
  gardenWall([[4547.76,-641.57],[4567.61,-646.33],[4571.75,-637.18]],1.27)
}
