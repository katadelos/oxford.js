import {casements} from '../../core/sash.js'
import {site} from '../../core/site.js'
import {facade,facingDepth} from '../../core/facade.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {run,face,opening,door,stack,pi,pitch,sides,trim,iron,oak,brick} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {hip} from '../north/woodstockCentre.js'
import {boundary,gate} from './woodeatonManor.js'

// OS 25-inch SP 535 117–121, SP 530 121. EA 1 m DSM minus DTM,
// E453000–453850 N211400–212450. Earth L20 plan and west obliques,
// centred on SP 53519 11838 and SP 53535 12011. Retain divided ranges
// where the farm courts have since become housing. Shed use, lost
// roof heights, most doors, rear lights and garden details inferred.
const rubble='#baab92',wash='#d6c9ad',stone='#c4b291',slates='#786c59'
const tiles='#87614b',paint='#e4dac4',thatch='#9c835b',wood='#524235',green='#414f3c'

function range(ends,d,h,r,c=slates,wall=rubble){
  const [a,b,A,B]=ends,w=Math.hypot(A-a,B-b)
  const f=site(0,-d/2,(a+A)/2+(B-b)*d/(2*w),(b+B)/2-(A-a)*d/(2*w),Math.atan2(B-b,A-a))
  const back=face(f,0,-d,pi)
  f.w=w
  f.back=back
  masonry(f,0,h/2-.79,-d/2,f.w,h+1.58,d-2*facingDepth,wall)
  f.block(0,-d/2,f.w,d)
  for(const side of [f,back]){
    side.cut=facade(side,f.w,h,-1.58,(...args)=>masonry(side,...args,wall))
    side.box(0,h-.057,.073,f.w+.188,.146,.167,wood)
  }
  pitch(f,0,h, -d/2,f.w,d,r,c,wall)
  if(c===thatch)for(const k of sides){
    f.box(0,h+r*.52,-d/2+k*d/4,f.w+.47,.35,Math.hypot(r,d/2)+.57,c,0,0,k*Math.atan2(2*r,d))
    f.box(0,h+r+.01,-d/2+k*.17,f.w+.51,.324,.84,'#ac966c',0,0,k*Math.atan2(2*r,d))
  }
  return f
}
function casement(f,x,y,n=3,w=n*.461,h=1.18){
  casements(f.box,x,y,0,w,h,'#394349',paint,trim,n,3,1,f.cut?.(x,y,w,h))
  f.box(x,y+h/2+.089,.021,w+.26,.141,.15,oak)
}
function boarded(f,x,w,h){
  f.cut(x,h/2,w,h)
  const n=Math.round(w/.23)
  for(let i=0;i<n;i++)f.box(x+w*((i+.5)/n-.5),h/2,-.072,w/n-.008,h,.083,wood)
  for(const k of sides){
    f.box(x+k*w/2,h/2,.024,.137,h,.176,oak)
    for(const y of [h-.368,.29])f.box(x+k*w/4,y,.025,w*.45,.088,.053,iron)
    f.beam(x+k*w*.445,.25,.01,x+k*.072*w,h-.39,.01,.089,'#7b6447')
  }
  f.box(x,h+.096,.067,w+.352,.178,.23,oak)
}
function shed(ends,d,h,r,doors,c=slates){
  const f=range(ends,d,h,r,c)
  for(const x of doors)boarded(f,x,Math.min(f.w/doors.length-.61,3.17),h-.44)
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-1,0,1])g.box(x*.536,h-.39,.035,.118,.648,.078,iron)
  }
  return f
}

// Split the post-and-rail fences at each post to follow the slope.
function fence(points){
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[A,B]=points[j],n=Math.ceil(Math.hypot(A-a,B-b)/2.4)
    const dx=(A-a)/n,dz=(B-b)/n
    for(let i=0;i<n;i++){
      const f=run(a+i*dx,b+i*dz,a+(i+1)*dx,b+(i+1)*dz)
      f.box(-f.w/2,.38,0,.121,1.59,.123,wood)
      if(i===n-1)f.box(f.w/2,.38,0,.121,1.59,.123,wood)
      for(const y of [.3,.65,1.01])f.box(0,y,.051,f.w+.07,.099,.069,'#907859')
      f.obstacle(0,0,f.w,.16)
    }
  }
}

function workshop(){
  // NHLE 1369242. Stairs against the gable. The c.1900 view north
  // from the pound (Flickr 54157152225) shows dense ivy on the tower.
  const f=range([2470.56,-5463.47,2450.56,-5449.56],5.32,4.81,2.09)
  for(const x of [-4.89,4.44]){
    casement(f,x,3.65)
    casement(f,x,1.48)
  }
  boarded(f,-8.57,1.96,2.28)
  door(f,5.97,.96,2.03,wood)
  const g=face(f,f.w/2,-2.66,pi/2)
  g.box(-1.37,3.45,.044,1.11,1.83,.16,'#aa9b81')
  for(let j=0;j<13;j++){
    const h=(13-j)*.192
    g.box(-1.82+j*.312,h/2-.34,.683,.322,h+.68,1.34,stone)
  }
  g.obstacle(-.03,.68,3.98,1.34)
  const t=site(0,0,2472.93,-5456.02,-.61)
  masonry(t,0,3.65,0,4.25,9.44,4.25,rubble)
  t.block(0,0,4.25,4.25)
  for(const y of [3.38,6.66,8.38])t.box(0,y,0,4.59,.195,4.59,trim)
  hip(face(t,0,2.14),4.28,4.28,8.44,1.17,tiles)
  for(let k=0;k<4;k++){
    const b=face(face(t,0,0,k*pi/2),0,2.14)
    for(const x of [-.74,0,.74])b.box(x,7.31,.049,.221,.87,.112,iron)
    if(k===2)continue
    for(let i=0;i<8;i++)for(let j=0;j<10;j++){
      const seed=i*156+j*73
      const x=(i-3.5)*.58+.19*Math.sin(seed),y=1.61+j*.761+.217*Math.cos(seed)
      b.ball(x,y,.077,.61,.697,.316+.149*Math.sin(seed*4),['#4e603c','#445735','#566638'][seed%3])
    }
  }
  const r=range([2452,-5479.8,2465.4,-5460.7],5.28,3.46,2.74,slates)
  for(const x of [-8.59,-4.52,2.81,7.11])casement(r,x,1.57,2)
  boarded(r,-.91,2.42,2.66)
  boundary([[2469,-5455],[2467,-5448],[2461,-5429],[2451,-5430],[2436,-5442]],1.98)
  boundary([[2473.4,-5462.6],[2481.5,-5468.8],[2485.72,-5477.76]],2.25)
  boundary([[2490,-5483],[2492,-5486],[2497,-5500],[2506,-5519]],2.21)
  gate(2487.7,-5480.5,-.94,6.74,2.76)
}
function upperFarm(){
  // Old Upper Farmhouse, NHLE 1183355, four units and a through
  // passage. Stone tiles assumed beneath the modern reroofing.
  const f=range([2518.4,-5520.7,2519.6,-5500.5],7.48,5.01,3.12,slates,stone)
  for(const x of [-7.32,-2.79,1.04,7.21]){
    casement(f,x,1.54,3,1.54)
    casement(f,x,3.85,3,1.54)
  }
  door(f,4.15,1.04,2.16,green)
  door(f.back,-3.71,1.02,2.08,wood)
  for(const x of [-7.47,1.27,7.43]){
    casement(f.back,x,3.78,2)
    casement(f.back,x,1.51)
  }
  for(const x of [2.65,9.67])stack(f,x,7.99,-3.66,2,brick)
  const wing=range([2526.4,-5510.9,2532.6,-5511.4],8.63,4.77,2.92)
  casement(wing,0,3.67,4)
  casement(wing,0,1.64)
  shed([2539,-5514.2,2558,-5519],5.28,3.34,2.12,[-6.18,2.22])
  shed([2554,-5518,2555,-5507],4.3,2.85,1.96,[-3.02,2.2],tiles)
  shed([2544,-5502,2555,-5503],4.22,2.79,2.32,[-2.38,2.38])
  parcel([[2519,-5523],[2559,-5528],[2559,-5506],[2534,-5499],[2520,-5501]],gravel)
  path([[2505,-5493],[2514,-5498],[2535,-5503],[2536,-5515]],3.57)
  // Pair of houses opposite the green. Pale gable end, low gates and
  // stacks at the ends of the ridge in the photograph from the pound.
  const p=range([2517,-5483.2,2524.5,-5461.7],6.32,5.18,2.73,slates,wash)
  for(const x of [-8.84,-1.95,2.31,9.06]){
    casement(p,x,3.86,2,1.15,1.34)
    casement(p,x,1.62,2,1.15,1.39)
    casement(p.back,x,3.86,2)
  }
  for(const x of [-5.29,5.63])door(p,x,1,2.28,wood)
  for(const x of [-10.76,-.16,10.72])stack(p,x,7.75,-3.21,2,stone)
  boundary([[2517,-5483],[2515,-5482.4],[2516.7,-5477.5]],.66)
  boundary([[2517.3,-5475.7],[2520.3,-5467.2]],.66)
  boundary([[2521,-5465.4],[2522.7,-5460.9],[2525,-5461.8]],.66)
  for(const [a,b] of [[2517,-5476.6],[2520.6,-5466.3]]){
    const gate=site(0,0,a,b,1.236)
    for(const x of sides)gate.box(x*.84,.45,0,.14,1.36,.16,wood)
    for(const y of [.23,.51,.81])gate.box(0,y,.04,1.6,.077,.059,wood)
    gate.beam(-.78,.23,.082,.78,.81,.082,.079,wood)
    gate.obstacle(0,0,1.69,.15)
  }
  fence([[2525.8,-5455.4],[2529,-5458],[2547,-5460.6]])
  fence([[2521.1,-5455],[2525.1,-5446.3]])
  fence([[2526.2,-5443.6],[2528,-5437.9],[2532,-5434.8]])
  parcel([[2521,-5455],[2548,-5460],[2555,-5440],[2528,-5433]],lawn)
  path([[2525,-5458],[2524,-5451],[2526,-5445],[2532,-5447]],1.5)
  shed([2553.1,-5482.8,2564.6,-5487.3],4.97,3.32,2.63,[-3.33,3.33])
  shed([2558.4,-5472.7,2568.4,-5476.8],4.28,2.98,1.72,[.54],tiles)
  boundary([[2526,-5460],[2543,-5466],[2545,-5467]],1.02)
  boundary([[2524,-5490],[2539,-5496],[2541,-5493]],1.19)
  const cottage=range([2526.7,-5452.4,2534.6,-5434.1],5.8,4.24,2.81)
  for(const x of [-7.5,.33,7.42]){
    casement(cottage,x,1.32)
    casement(cottage,x,3.36,2,.92,.864)
  }
  for(const x of [-3.2,4.11]){
    door(cottage,x,.91,1.99,green)
    stack(cottage,x,6.91,-2.77,2,brick)
  }
  shed([2554.9,-5449.8,2558,-5441.7],3.6,2.62,1.61,[0],tiles)
  boundary([[2528,-5435],[2519,-5429],[2518,-5426]],1.11)
}
function lodge(){
  const l=range([2517.8,-5615.6,2525.3,-5616.3],6.44,4.03,2.98,slates,stone)
  door(l,0,.96,2.17,green)
  for(const k of sides){
    casement(l,k*2.31,1.47,2)
    const g=face(l,k*l.w/2,-3.21,k*pi/2)
    casement(g,0,4.54,2)
    stack(l,k*2.99,6.82,-3.21,2,stone)
  }
  gate(2520,-5599,-.65+pi/2,6,2.73)
  boundary([[2514,-5609],[2511,-5626],[2525,-5628],[2528,-5609]],1.18)
  const farm=range([2541,-5591,2548.2,-5579.4],9,5.21,3.42,tiles)
  for(const x of [-4.7,4.7]){
    casement(farm,x,3.87)
    casement(farm,x,1.61)
    stack(farm,x,8.42,-4.38,2,brick)
  }
  door(farm,.92,.98,2.19,wood)
  shed([2545.1,-5565,2554.6,-5566.8],6.42,3.07,2.48,[-.7])
  const house=range([2525.6,-5560,2527,-5551.4],5.43,4.46,2.51)
  door(house,2,.99,2.15,green)
  casement(house,-1.86,1.39)
  casement(house,-1.86,3.45,2)
  casement(house,1.92,3.45,2)
  stack(house,-3.81,6.86,-2.61,2,brick)
  shed([2561,-5552.7,2543.1,-5545.6],6.17,3.43,2.59,[-5.95,.25,6.05])
  shed([2527,-5542.9,2537,-5542.2],2.81,2.65,1.32,[.45],tiles)
  boundary([[2515,-5521],[2516,-5501]],1.13)
  boundary([[2526,-5551.4],[2522,-5542],[2539,-5540],[2539,-5553]],1.12)
  path([[2524,-5573],[2530,-5572],[2542,-5574],[2542,-5584]],2.47)
  path([[2530,-5572],[2535,-5557],[2540,-5556],[2548,-5558]],2.56)
}
function rectory(){
  // OS SP 535 119, east gables, chimneys and porch also described in
  // Parker (1845), p.190. The entrance court opens north to the church.
  const r=range([2545.1,-5376.8,2524.5,-5364.8],9.15,5.3,3.63,slates,stone)
  for(const x of [-9.02,-5.35,2.02,8.9]){
    casement(r,x,1.66,3,1.61,1.35)
    casement(r,x,4.02,3,1.59,1.38)
    casement(r.back,x,1.67)
    casement(r.back,x,3.98)
  }
  for(const x of [-10.21,.53,10.57])stack(r,x,8.84,-4.55,4,stone)
  const g=face(r,5.46,1.97)
  masonry(g,0,1.73,-.985,5.53,6.89,1.97,rubble)
  g.block(0,-.985,5.53,1.97)
  pitch(face(g,0,-5.82,pi/2),0,5.19,0,11.64,5.53,3.68,slates,stone)
  for(const y of [1.79,4.34])casement(g,0,y,3,1.91,1.55)
  const p=face(r,-1.48,1.88)
  masonry(p,0,.84,-.96,3.52,3.98,1.92,rubble)
  p.block(0,-.96,3.52,1.92)
  pitch(face(p,0,-.96,pi/2),0,2.83,0,2.1,3.51,1.88,slates,rubble)
  door(p,0,1.14,2.29,oak)
  const court=range([2524,-5363.2,2511,-5354.5],4.87,3.74,2.67)
  boarded(court,-4.92,2.42,2.73)
  for(const x of [.68,5.88])casement(court,x,1.51,2)
  shed([2510,-5348,2510,-5365.4],5.89,3.46,2.21,[-5,1.21,5.63])
  path([[2519,-5373],[2515,-5367],[2518,-5362]],2.71)
  path([[2536,-5384],[2534,-5378],[2535,-5373]],1.99)
  parcel([[2508,-5367],[2520,-5368],[2551,-5374],[2578,-5347],[2512,-5322]],lawn)
  boundary([[2504,-5347],[2504,-5321],[2549,-5327]],1.53)
  boundary([[2504,-5366],[2505,-5371]],1.27)
}
function lowerFarm(){
  const f=range([2502,-5316.7,2499.4,-5295.1],6.3,5.07,3.12)
  for(const x of [-8.44,-2.31,2.21,8.28]){
    casement(f,x,3.84)
    casement(f,x,1.46)
  }
  for(const x of [-5.42,5.38]){
    door(f,x,.96,2.21,green)
    stack(f,x,8.12,-3.14,2,brick)
  }
  const rear=range([2507,-5303,2527.3,-5300.4],7.52,4.61,2.89)
  for(const x of [-7.53,-1.46,6.89])casement(rear,x,1.52)
  boarded(rear,2.72,2.82,2.67)
  stack(rear,-4.51,7.43,-3.61,2,brick)
  // The two northern ranges turn through the angle of the yard.
  shed([2531.8,-5313.9,2545.6,-5315.2],6.36,3.57,2.46,[-3.69,3.69])
  shed([2544,-5315,2549.8,-5305],5.79,3.44,2.61,[1.29])
  shed([2541.4,-5291.4,2559,-5300],6.93,4.08,2.9,[-4.78,4.21])
  shed([2557.2,-5297,2566.3,-5280],5.98,3.82,2.63,[-6.31,1.06,6.52])
  shed([2566.3,-5280,2575.3,-5263],6.75,3.15,2.66,[-6.06,.25,6.5],tiles)
  shed([2575.3,-5263,2582.8,-5247],5.65,3.51,2.09,[-5.34,.54,5.75])
  shed([2538,-5259.3,2556.5,-5269.2],10.26,3.77,3.71,[-4,4])
  shed([2520.6,-5278,2528.3,-5268.1],5.46,2.85,1.88,[-3.42,3.42],tiles)
  parcel([[2501,-5295],[2547,-5319],[2567,-5284],[2539,-5268],[2520,-5281],[2499,-5285]],gravel)
  path([[2494,-5284],[2507,-5285],[2519,-5289],[2534,-5293],[2540,-5303]],3.58)
  path([[2534,-5293],[2541,-5288],[2563,-5276],[2577,-5251]],3.25)
  // NHLE 1369223 Lower Farm Cottage, omit the later rear extension.
  const c=range([2501.3,-5276.6,2500,-5269.7],4.47,4.61,2.45)
  door(c,1.44,.96,2.12,green)
  casement(c,-1.49,1.38)
  casement(c,-1.49,3.53,2)
  stack(c,-2.91,7.12,-2.35,2,brick)
  // Bo Cottage, NHLE 1183270. The four dormers follow the inventory.
  // Positions of the doors before the thatched porch are uncertain.
  const bo=range([2511.6,-5255.2,2510.4,-5236.2],5.8,2.63,3.17,thatch,stone)
  for(const x of [-7.93,-5.34,-2.43,2.44,5.09,7.84])casement(bo,x,1.39,2,1.06,1.13)
  door(bo,.11,.93,2.04,wood)
  for(const x of [-7.19,-2.57,2.57,7.19]){
    const p=face(bo,x,-.58)
    masonry(p,0,3.34,-.71,1.83,1.72,1.42,rubble)
    pitch(face(p,0,-.92,pi/2),0,4.19,0,2.05,1.83,.91,thatch,rubble)
    casement(p,0,3.59,2,1.04,.82)
  }
  for(const x of [-5.2,4.81,8.91])stack(bo,x,5.91,-2.9,2,brick)
  path([[2487,-5250],[2497,-5249],[2511,-5246]],1.49)
  boundary([[2500,-5292],[2500,-5289]],.93)
  boundary([[2500,-5281],[2516,-5281],[2518,-5278]],1.03)
  boundary([[2500,-5268],[2497,-5259],[2518,-5258]],.89)
  fence([[2494,-5259],[2490,-5248]])
  fence([[2489,-5244],[2486,-5232],[2519,-5231],[2518,-5257]])
  fence([[2503,-5280],[2517,-5278],[2523,-5264],[2548,-5229],[2588,-5249]])
}
function homeFarm(){
  // Home Farm west of The Grove and the isolated house on plot 59a.
  // Roof treatments and the elevations of the long open yard are inferred.
  shed([2005,-5650.6,2024.3,-5659.4],7.51,3.88,3.36,[-5.04,4.07])
  shed([2024.2,-5659.4,2040,-5666.9],4.54,3.05,1.76,[-5.1,.16,5.27],tiles)
  shed([2037.1,-5665.5,2045.2,-5648],5.58,3.49,2.39,[-5.18,4.86])
  const farmhouse=range([2018.3,-5622,2039.3,-5632],6.49,4.21,3.55)
  for(const x of [-9.38,-2.86,3.22,9.59]){
    casement(farmhouse,x,1.47)
    casement(farmhouse,x,3.25,2,1.11,.94)
  }
  for(const x of [-5.98,6.14]){
    door(farmhouse,x,.94,2.09,oak)
    stack(farmhouse,x,7.51,-3.29,2,stone)
  }
  const p=range([2009.4,-5575.6,2009.9,-5557.5],8.53,5.56,3.53,slates,stone)
  for(const x of [-6.56,0,6.55]){
    casement(p,x,4.27)
    if(x)casement(p,x,1.78)
  }
  door(p,0,1.05,2.33,green)
  for(const k of sides)stack(p,k*7.73,9.1,-4.33,3,stone)
  path([[1998,-5568],[2009,-5567]],2.41)
  parcel([[2001,-5576],[2026,-5576],[2029,-5551],[2004,-5551]],lawn)
  path([[2000,-5631],[2010,-5648],[2024,-5654],[2031,-5647]],3.57)
  parcel([[2004,-5653],[2037,-5668],[2047,-5647],[2012,-5631]],gravel)
  boundary([[1996,-5623],[1988,-5621],[1977,-5649],[2004,-5662]],1.02)
  fence([[2001,-5624],[2017,-5629]])
  fence([[2001,-5605],[2023,-5612],[2022,-5581],[2002,-5581]])
  shed([2178.2,-5471.6,2196.2,-5483.5],5.74,2.74,1.81,[-5.9,0,5.9])
  shed([2202,-5486,2204,-5473.5],5.32,3.11,2.12,[-2.63,3.55])
  path([[2189,-5404],[2189,-5469],[2194,-5474],[2201,-5475]],2.48)
}
export function woodeatonFarms(g){
  workshop()
  upperFarm()
  lodge()
  rectory()
  lowerFarm()
  homeFarm()
  for(const [a,b,h] of [[2514,-5497,8],[2545,-5493,7],[2553,-5531,10],[2539,-5528,8],
    [2568,-5454,9],[2553,-5429,14],[2511,-5329,9],[2522,-5336,11],[2557,-5331,8],
    [2470,-5412,12],[2472,-5398,11],[2474,-5384,13],[2478,-5372,13],[2480,-5354,12],
    [2477,-5336,11],[2476,-5308,13],[2477,-5294,9],[2474,-5284,11],[2469,-5267,12],
    [2468,-5258,9],[2468,-5247,10],[2470,-5240,10],[2504,-5238,6],[2506,-5262,7],
    [2009,-5605,8],[2013,-5594,8],[2017,-5603,8],[2179,-5644,10],[2193,-5652,13],
    [2505,-5441,11],[2539,-5438,8],[2545,-5453,6],[2550,-5457,7],[2563,-5464,13],
    [2537,-5492,12],[2559,-5499,12],[2582,-5476,15],[2590,-5491,11],[2593,-5507,14],
    [2499,-5504,11],[2507,-5531,15],[2503,-5521,14],[2494,-5511,13],[2491,-5505,15],
    [2477,-5502,10],[2483,-5497,14],[2489,-5498,16],[2490,-5522,15],[2487,-5537,11],
    [2451,-5434,14],[2460,-5448,10],[2464,-5478,12],[2470,-5484,11],[2475,-5484,9],
    [2424,-5523,10],[2416,-5538,15],[2398,-5514,14],[2351,-5522,16],[2334,-5514,14],
    [2506,-5369,7],[2501,-5372,9],[2473,-5379,14],[2465,-5402,16],[2453,-5402,13]])
    tree(g,a,b,h)
}
