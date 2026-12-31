// The two Worcester entrances on either side of the street are not
// interchangeable. Use a complete public-road circuit between them.
// OS 1900 (OXWOCPBA fig.10), Oxford Canal Co. yards and W.M. on the
// New Road approach. The rounds, consignments and times are illustrative.
// Positions are axle centres. The simulation averages the trace over
// 5.4 m, then aims the horse along the following 2.91 m chord.
export const wharfRounds=[
  {name:'Coal Wharf',vehicle:'coal-cart',speed:1.806,
    line:[
      [-74.87,201.78,'Coal store',24,1],[-77.83,200.493],[-79.376,198.94],
      [-79.342,197.093],[-77.64,195.194],[-75.732,193.683],[-73.952,191.303],
      [-73.763,189.515],[-74.57,188.25],[-76.303,187.735],[-79.421,188.845],
      [-84.238,192.015],[-98.95,201.395],
      [-104.401,205.111],[-110.61,212.683],[-115.963,220.273],[-115.71,228.636],
      [-114.04,232.119],[-110.81,234.049],[-99.089,232.723],[-80.485,236.491],
      [-58.042,245.951],[-44.441,250.671],[-25.226,260.965],[-4.986,270.958],
      [15.851,283.049],[34.261,293.217],[39.088,294.386],[42.742,293.657],
      [45.291,292.004],[47.205,289.21],[50.09,282.67,'Wharf scales',12,0],
      [53.226,276.694],[53.527,272.074],[51.41,268.766],[46.411,266.791],
      [37,266.707],[29.28,270.727],[22.706,270.023],[17.341,268.122],
      [14.801,265.358],[14.642,261.436],[16.21,256.58,'Terminal store',22,-1],
      [18.261,250.248],[18.704,245.431],[16.173,241.744],[9.79,239.044],
      [3.993,236.149],[-7.954,231.261],[-21.347,226.581],[-32.319,222.006],
      [-44.126,214.112],[-55.91,209.368],[-65.799,205.705],[-74.87,201.78]
    ]},
  {name:'Merchandise Wharf',vehicle:'goods-cart',speed:1.657,
    line:[
      [-97.44,164.42,'Goods warehouse',26,1],[-104.63,166.018],[-111.464,166.889],
      [-117.743,167.659],[-122.234,167.41],[-123.849,165.672],[-123.049,163.804],
      [-120.218,162.634],[-114.457,161.997,'Stables',23,-1],[-103.89,160.673],
      [-95.183,159.303],[-86.286,157.719],[-82.398,156.783],[-81.152,154.581],
      [-81.13,152],[-81.153,149.048],[-80.321,146.282],[-78.043,143.824],
      [-74.83,142.503],[-69.932,141.87],[-66.635,142.878],[-64.21,145.703],
      [-63.852,151.991],[-63.865,175.635],[-64.706,181.413],[-66.79,184.261],
      [-70.243,186.152],[-74.186,187.384],[-78.049,186.454],[-79.793,183.771],
      [-80.11,179.103],[-80.215,174.836],[-80.531,166.125],[-82.633,162.992],
      [-85.887,161.993],[-89.48,162.65],[-97.44,164.42]
    ]}
]

// Bake a named berth into the same mileage as the axle route. Heights
// come from the walkable decks and the public-road grade at each station.
export function wharfRoute(round,level){
  const points=[],lengths=[],stops=[]
  let distance=0
  for(const [a,b,name,seconds,direction] of round.line){
    const x=Math.round(1000*a),z=Math.round(1000*b),last=points.at(-1)
    if(last){
      // Short samples follow the rise onto Worcester Bridge, the timber
      // weighing deck and the fall across the warehouse apron. Measure
      // mileage on the surveyed segments, before snapping to millimetres.
      const dx=x-last[0],dz=z-last[1],span=Math.hypot(dx,dz),count=Math.ceil(span/550)
      for(let j=1;j<count;j++){
        const u=Math.round(last[0]+dx*j/count),v=Math.round(last[1]+dz*j/count)
        points.push([u,v,Math.round(1000*level(u/1000,v/1000))])
        lengths.push(Math.round(distance+span*j/count))
      }
      distance+=span
    }
    const at=Math.round(distance)
    points.push([x,z,Math.round(1000*level(a,b))])
    lengths.push(at)
    if(name)stops.push({name,at,wait:seconds*60,direction})
  }
  return {kind:'wharf',name:round.name,points,lengths,stops,start:0,speed:Math.round(round.speed*1000)}
}
