// NLS OS 25-inch, South Hinksey, Abingdon connection and Iffley plates.
// Supplement the valley outlines at narrow plots. Some divisions may
// have been fences. Keep the flood meadow and the lock approaches open.
export const southFields=[
  // South Hinksey orchard and the strips below Hinksey Hill.
  [55,2480,94,2436,119,2399,145,2404,137,2450,117,2480,90,2494,55,2480],
  [126,2890,239,2771,323,2689,385,2755],
  // South of Iffley Farm, beside the railway.
  [1809,1961,1848,2055,1957,2022,1997,2001],
  [1892,2071,1939,2163,2018,2150],
  [1792,3758,1831,3814,1899,3904],
  // Berkshire and Oxfordshire valley mosaic, Kennington plots 76–79,
  // east edge of Bagley Wood and the approach to Sandford.
  [1066,4074,1084,4205,1109,4306],
  [996,4257,1036,4265,1106,4274],
  [981,4334,1054,4350,1087,4350],
  [2161,4417,2191,4482,2220,4539],
  [2209,4565,2294,4564,2389,4572],
  [2178,4655,2227,4631,2290,4636,2340,4671]
]

// OS tree marks locate groups, not individual trunks. Fruit, pollarding,
// spacing and heights inferred. Bagley Wood itself belongs to abOutskirts.
const orchards=[
  [76,2473,124,2412,6],[91,2480,130,2428,5],[105,2480,128,2448,4],
  [2228,2467,2293,2483,6],[2227,2482,2291,2498,6],[2226,2497,2288,2513,6],
  [999,4269,1089,4287,8],[993,4286,1084,4304,8],[989,4304,1072,4321,8],
  [985,4321,1057,4335,7],
  [1356,4100,1396,4185,7],[1376,4104,1412,4180,7],
  [2278,3910,2353,3848,7],[2288,3926,2365,3862,7],[2301,3936,2373,3881,7]
]
const woods=[
  // The hooked belt in Iffley fields south of Court Place.
  [1849,3455,1896,3630,20],[1906,3641,1986,3605,11],
  [1901,3624,1984,3588,10],[1991,3593,2100,3503,15],
  [1997,3607,2109,3518,13],[1860,3435,1987,3334,16],
  // Kennington avenue and the tree line towards the golf club.
  [1101,4008,1232,3938,13],[1113,4020,1241,3951,12],
  [1264,4442,1290,4570,8],[1303,4607,1322,4751,9],
  [1334,4798,1374,5071,16],
  [2224,4581,2391,4587,18],[2260,4619,2385,4611,12]
]
const pollards=[
  [946,2709,1031,2737,6],[1511,2661,1559,2752,8],
  [1548,2876,1526,2944,6],[1526,2960,1527,3054,7],
  [1777,4149,1788,4247,7],[1812,4322,1886,4364,6],
  [1877,4384,1931,4451,8],[1934,4466,1941,4572,7],
  [1946,4623,2017,4737,9],[1821,4698,1881,4790,8],
  [1985,4833,1987,4941,7],[2014,4955,1990,5066,8]
]

export function* southTrees(rand){
  for(const [type,rows,jitter,height] of [
    ['orchard',orchards,1.6,5.4],['wood',woods,4,13],['pollard',pollards,3,7]
  ]){
    for(const [a,b,x,z,count] of rows)for(let i=0;i<count;i++){
      const t=i/(count-1),h=height*(.77+.46*rand())
      yield [type,a+(x-a)*t+jitter*(2*rand()-1),b+(z-b)*t+jitter*(2*rand()-1),h,h*(.81+.35*rand())]
    }
  }
}
