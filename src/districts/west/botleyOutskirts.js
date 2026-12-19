// OS 25-inch, Botley plate (2 px/m), south of the turnpike. The sheet
// changes near b=535. Carry the long diagonal through the join but leave
// the fork above 410 open where the model road diverges. Boundary type,
// hedge heights and individual tree sizes are inferred.
export function botleyOutskirts({hedge,standard,rail}){
  // Orchard strips on 463a and 463b, opposite the pound. Keep the
  // southern plots around the house and the turnpike frontage clear.
  for(const [a,b] of [[-2824,436],[-2813,440],[-2800,441],[-2826,450],
    [-2814,453],[-2799,453],[-2820,463],[-2811,465],[-2798,465],[-2829,472]])
    standard(a,b,4.5+Math.abs(a+b)%8*.2)
  hedge([[-2830,430],[-2827,476],[-2825,496]],1.1)
  hedge([[-2798,434],[-2794,469],[-2790,518]],1.2)

  // Existing field boundaries carry the lanes around Botley Pound and
  // both sides of 411. Complete the short roadside enclosure 411b.
  rail([[-2636,501],[-2618,532]])
  standard(-2623,512,6.3)
  standard(-2614,526,5.4)

  // Elms Farm. Garden divisions behind the roadside houses.
  hedge([[-2296,292],[-2291,309],[-2284,321]],1.05)
  rail([[-2374,461],[-2350,447]])
  for(const [a,b] of [[-2386,310],[-2369,300],[-2354,298],[-2339,295],
    [-2384,321],[-2377,332],[-2362,329],[-2344,325],[-2330,310],[-2325,321],
    [-2384,434],[-2378,445],[-2372,455],[-2367,423],[-2361,435],[-2356,445]])
    standard(a,b,4.1+Math.abs(a+b)%10*.18)
  for(const [a,b,h] of [[-2447,362,8],[-2437,353,10],[-2423,350,9],[-2421,337,11],
    [-2404,326,10],[-2396,335,8]])standard(a,b,h)

  // 441 and 432. Leave the path from the mill across the corner.
  hedge([[-2527,777],[-2527,755]])
  hedge([[-2382,609],[-2332,534],[-2301,499]],1.35)
  hedge([[-2249,442],[-2245,468],[-2201,534],[-2180,565]],1.05)

  // 430 (1.819 acres). Small trees follow the groups of orchard symbols
  // around the central lettering rather than a continuous wood.
  for(const [a,b] of [[-2449,836],[-2440,841],[-2430,834],[-2417,820],[-2408,825],
    [-2398,817],[-2407,839],[-2398,845],[-2387,839],[-2466,861],[-2457,866],[-2446,859],
    [-2404,863],[-2394,867],[-2385,861],[-2479,880],[-2469,886],[-2459,880],[-2441,878],
    [-2431,884],[-2421,878],[-2382,877],[-2462,896],[-2435,895],[-2412,890]])
    standard(a,b,4.6+Math.abs(a+b)%10*.22)
}
