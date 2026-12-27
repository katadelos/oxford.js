// OS 25-inch, Botley plate (2 px/m), south of the turnpike. The sheet
// changes near b=535. Carry the long diagonal through the join but leave
// the fork above 410 open where the model road diverges. Boundary type,
// hedge heights and individual tree sizes are inferred.
export function botleyOutskirts({hedge,standard,rail,field,fruit}){
  // Orchard strips on 463a and 463b, opposite the pound. Keep the
  // southern plots around the house and the turnpike frontage clear.
  field('463b','orchard',[[-2830,430],[-2798,434],[-2794,469],[-2827,476]])
  field('463a','pasture',[[-2817,473],[-2794,469],[-2790,518],[-2813,522]])
  for(const [a,b] of [[-2824,436],[-2813,440],[-2800,441],[-2826,450],
    [-2814,453],[-2799,453],[-2820,463],[-2811,465],[-2798,465],[-2829,472]])
    fruit(a,b,4.5+Math.abs(a+b)%8*.2)
  hedge([[-2830,430],[-2827,476],[-2825,496]],1.1,'laid',-1)
  hedge([[-2798,434],[-2794,469],[-2790,518]],1.2)
  rail([[-2827,476],[-2817,473],[-2808,472]])
  rail([[-2804,471],[-2794,469]])

  // Existing field boundaries carry the lanes around Botley Pound and
  // both sides of 411. Complete the short roadside enclosure 411b.
  rail([[-2636,501],[-2618,532]])
  standard(-2623,512,6.3)
  standard(-2614,526,5.4)

  // Elms Farm. The small enclosure in the L of the barns bears fruit
  // symbols too. Stop at the back wall, well short of the rickyard.
  field('452','orchard',[[-2395,314],[-2347,280],[-2336,277],[-2315,325],
    [-2387,340]])
  field('443','orchard',[[-2390,427],[-2362,413],[-2350,445],[-2374,461]])
  hedge([[-2296,292],[-2291,309],[-2284,321]],1.05)
  rail([[-2374,461],[-2350,447]])
  for(const [a,b] of [[-2386,310],[-2369,300],[-2354,298],[-2339,295],
    [-2384,321],[-2377,332],[-2362,329],[-2344,325],[-2330,310],[-2325,321],
    [-2384,434],[-2378,445],[-2372,455],[-2367,423],[-2361,435],[-2356,445]])
    fruit(a,b,4.1+Math.abs(a+b)%10*.18)
  for(const [a,b,h] of [[-2447,362,8],[-2437,353,10],[-2423,350,9],[-2421,337,11],
    [-2404,326,10],[-2396,335,8]])standard(a,b,h,'elm')

  // 441 and 432. Leave the path from the mill across the corner.
  hedge([[-2527,777],[-2527,755]])
  hedge([[-2249,442],[-2245,468],[-2201,534],[-2180,565]],1.05,'laid')

  // 430 (1.819 acres). Small trees follow the groups of orchard symbols
  // around the central lettering rather than a continuous wood.
  field('430','orchard',[[-2491,869],[-2464,852],[-2459,841],[-2398,804],
    [-2386,816],[-2367,875],[-2443,901],[-2477,905]])
  for(const [a,b] of [[-2449,836],[-2440,841],[-2430,834],[-2417,820],[-2408,825],
    [-2398,817],[-2407,839],[-2398,845],[-2387,839],[-2466,861],[-2457,866],[-2446,859],
    [-2404,863],[-2394,867],[-2385,861],[-2479,880],[-2469,886],[-2459,880],[-2441,878],
    [-2431,884],[-2421,878],[-2382,877],[-2462,896],[-2435,895],[-2412,890]])
    fruit(a,b,4.6+Math.abs(a+b)%10*.22)

  // Berkshire valley sheet, Farmoor c.1910. Seven marks behind the
  // northern farm (555), three in the wedge by the fork. The drain
  // turns below the marked spring. Interpret the short return as
  // a damp, sheltered margin with a single older alder and new poles.
  for(const [a,b,h] of [[-5783,-214,5.8],[-5760,-227,6.3],[-5742,-237,4.8],
    [-5776,-193,5.2],[-5759,-198,4.6],[-5744,-211,6.5],[-5735,-224,5.1],
    [-5701,-108,4.7],[-5685,-102,5.6],[-5688,-75,6.2]])fruit(a,b,h)
  field('539','pasture',[[-5744,-21],[-5709,-36],[-5691,33],[-5723,46]])
  standard(-5738,51,11.3,'alder')
  standard(-5733,54,6.7,'alder')
  standard(-5739,54,3.8,'hazel')
  standard(-5714,65,5.7,'willow')
}
