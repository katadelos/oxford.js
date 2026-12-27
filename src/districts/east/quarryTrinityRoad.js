import {belt,outbuilding,reed} from './oldHeadingtonFabric.js'
import {path} from '../../landscape/cover.js'
import {cottages,wash,clay,gardenWall} from './quarryCottages.js'

// The school, the old churchyard and the fork agree on OS SP54/06
// and SP55/06. Elford POX0580820 and POX0580822 (c.1906) confirm the
// clear junction and separate school yards. Keep the facing rows off
// the road in their own narrow courts. The roof coverings and the
// allocation of the thin secondary ranges to stores are conjectural.
export function quarryTrinityRoad(s){
  cottages('trinity/junction',[4477.87,-474.46],[4459.18,-463.86],3,4.68,4.32,2.37,
    {ends:[-1],wings:[0,2.37],upperPair:true})
  cottages('trinity/east-yard',[4482.2,-439.72],[4492.88,-441.45],2,4.77,4.38,2.42,
    {ends:[-1],hand:-1})
  cottages('trinity/school-bend',[4481.68,-399.65],[4475.34,-419.48],3,5.08,4.29,2.28,
    {wall:wash,ends:[-1,1],wings:[0,2.64,2.64]})
  gardenWall([[4473.61,-425.97],[4461.31,-439.07],[4457.76,-442.98]],.885)
  // The court has two entrances and a particularly narrow waist by
  // the right return. Stretch the path between them, not through the
  // well enclosure. The northern house runs on into a lower range.
  cottages('trinity/yard-head',[4501.73,-429.2],[4509.85,-429.39],1,5.72,4.29,2.82,
    {cover:reed,ends:[-1],central:true})
  cottages('trinity/yard-north',[4509.85,-429.39],[4523.97,-430.22],3,3.76,4.03,2.39,
    {cover:reed,hand:-1})
  cottages('trinity/yard-south',[4511.64,-424.94],[4502.21,-423.72],2,3.93,4.33,2.06,
    {wings:[2.68],ends:[1]})
  cottages('trinity/yard-tail',[4537.81,-430.1],[4513.04,-425.05],4,3.96,4.24,2.09,
    {ends:[-1],upperPair:true})
  path([[4479.48,-429.92],[4496.36,-428.1],[4507,-426.77],[4525.89,-429.63],[4541.72,-434.47],[4556.81,-436.79]],1.46)
  gardenWall([[4496.8,-424.23],[4498.06,-411.17],[4505.62,-408.74],[4517.56,-410.48]],.927)
  outbuilding(4522.45,-413.44,4531.97,-416.53,2.85,2.31)
  cottages('trinity/upper-corner',[4551.42,-448.02],[4561.25,-452.2],2,5.82,4.69,2.58,
    {ends:[1],hand:-1})
  // Face the southern ranges uphill, towards the lane. The long
  // side plot at the eastern end falls away to the low outbuilding.
  cottages('trinity/south-east',[4535.3,-400.93],[4521.52,-398.39],2,4.69,4.63,2.19,
    {wall:wash,ends:[-1],garden:3.22,wings:[2.82]})
  cottages('trinity/south-west',[4521.52,-398.39],[4507.74,-395.85],2,4.69,4.55,2.16,
    {wall:wash,garden:3.22,ends:[1]})
  outbuilding(4539.21,-394.86,4531.92,-391.32,3.14,2.26)
  gardenWall([[4546.91,-414.66],[4548.76,-381.66],[4548.98,-376.96]],1.187)
  gardenWall([[4530.77,-391.94],[4534.34,-380.31],[4540.29,-381.15]],.782)
  // Triangular close immediately above the churchyard. Don't close
  // off either branch of the footpath running down to the farm.
  cottages('trinity/close-head',[4502.3,-382.73],[4494.34,-388.44],2,4.14,4.02,2.66,
    {cover:reed,hand:-1})
  cottages('trinity/close-foot',[4518.17,-374.75],[4510.14,-381.36],2,4.46,4.4,2.24,
    {ends:[-1]})
  cottages('trinity/lower-west',[4494.41,-348.34],[4491.28,-358.91],2,4.74,4.13,2.81,
    {cover:reed,ends:[1]})
  cottages('trinity/lower-east',[4500.87,-358.76],[4503.74,-348.57],2,4.63,4.45,2.68,
    {hand:-1})
  path([[4496.8,-366.21],[4496.25,-360.74],[4498.11,-349.41]],1.46)
  cottages('trinity/diagonal-west',[4532.45,-343.87],[4518.42,-359.52],3,5.03,4.26,2.61,
    {ends:[1],wings:[0,2.81]})
  cottages('trinity/diagonal-east',[4531.68,-364.21],[4545.73,-350.68],3,4.68,4.4,2.44,
    {wall:wash,ends:[-1]})
  path([[4527.14,-371.99],[4524.57,-361.44],[4537.53,-348.21]],1.59)
  cottages('trinity/pasture',[4569.31,-377.22],[4566.22,-385.36],1,5.38,4.23,2.62,
    {central:true,ends:[1],wings:[2.79]})
  belt(s,[[4505,-340],[4486,-334],[4467,-328]],10,10)
}

export function quarryHollow(){
  // OS SP54/06. Retain the walled yards and the chapel forecourts.
  cottages('hollow/farm',[4412,-376],[4426,-380],1,6,5.12,2.74,
    {central:true,ends:[1],wings:[3.19]})
  outbuilding(4394,-373,4391,-381,6)
  outbuilding(4382,-393,4398,-396,5.4)
  cottages('hollow/pasture-west',[4364,-418],[4371,-410],2,7.1,4.35,3.07,
    {ends:[-1],hand:-1})
  cottages('hollow/pasture-east',[4372,-409],[4381,-399],2,7.1,4.67,2.9,
    {ends:[1],upperPair:true})
  cottages('hollow/chapel',[4313,-455],[4319,-466],2,5.32,4.67,2.22,
    {hand:-1,ends:[-1]})
  cottages('hollow/chapel-back',[4297,-452],[4306,-467],3,4.1,4.16,2.4,
    {wall:wash,ends:[-1]})
  cottages('hollow/school',[4313.2,-419.53],[4326.2,-421.53],2,7.69,5.47,2.88,
    {wall:clay,ends:[1],wings:[0,2.67]})
}
