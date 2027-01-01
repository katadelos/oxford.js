// Read from the street, in the direction of each surveyed lease.
// Google Street View, June 2022 unless dated below. Use surviving
// masonry and openings. Paint, earlier glazing divisions, lost houses
// and the spread of repairs within each group are interpretations.
const wedge={head:'wedge',lights:3,rows:4}
const plain={head:'lintel',lights:3,rows:4}
const yellow={head:'red',lights:2,rows:2}
const segment={head:'camber',lights:2,rows:2}
const pair={...yellow,landing:.932,room:1.109}
const narrow={...segment,landing:.504,room:1.048}
const courses={head:'lintel',lights:2,rows:2,band:'thin',room:1.107}
const lease={
  // POX0065580 and 6JqYHUn7Z7NcDEVcX0XPlQ. Pale splayed heads
  // with a high centre block and a thread of darker brick between floors.
  victor:{...wedge,band:'line',room:.986,height:1.443},
  // POX0555407, p2eN97XT1Drzt2991BQ3Lg (Sep 2024) and the
  // Union return. The courses run out at a change of lease.
  cardigan:{...plain,room:1.009,height:1.383},
  'cardigan/union-return':{...wedge,band:'line'},
  'cardigan/bakers':{...wedge,room:1.167},
  'cardigan/king':{...pair,band:'thin'},
  // 4lOcjdBwfDRJV4-D7Jx6cA (May 2026). Deep square reveals and
  // single sashes. A short patterned brick run interrupts the stucco.
  'hart/union-west':{...plain,room:1.093,height:1.53},
  'hart/union-east':{...wedge,room:1.024},
  'hart/lower':{...wedge,band:'line'},
  // Allam, -otdaRMx6TU_kvYKCJeEEw and Allam looking east.
  // Three red bands pass through the yellow work at the paired doors.
  allam:courses,
  'barnabas/middle-stock':{...segment,band:'thin'},
  'barnabas/south-stock':{...segment,band:'thin'},
  'barnabas/middle-red':{...plain,room:.991},
  'barnabas/south-return':{...segment,room:1.037},
  'canal/red':{...segment,room:1.08},
  'canal/single':courses,
  'albert/school-north':{...wedge,room:.96},
  'clarendon/school-east':{...yellow,band:'line'},
  // XD26ojzyDi65LH2KZM3jYA (May 2026). Splayed yellow heads
  // below, shallow red segmental arches immediately under the gutter.
  mount:{...segment,ground:'stock',band:'line',room:1.015,height:1.437},
  // qiJAy6uNFaGRXZN7qVWgSw. Two windows above each ground-floor
  // pair, red jambs on the yellow frontage. Preserve the narrow pier.
  'cranham/bakery':{...pair,band:'thin',jambs:true},
  'cranham/mission-west':pair,
  'cranham/mission-east':{...wedge,room:.984},
  'cranham/allam':{...yellow,band:'thin'},
  'cranham/middle-north':{...plain,lights:2,rows:2,band:'line'},
  'cranham/middle-south':{...courses,landing:.95},
  'cranham/harcourt':narrow,
  'cranham/walton':segment,
  'cranham/long':{...yellow,band:'line'},
  // Canal looking west (Sep 2024). Low raking heads and pointed
  // fanlights at Cardigan give way to segmental work up the street.
  'canal/clarendon':{...segment,band:'thin'},
  'clarendon/yard':{...wedge,band:'line'},
  'clarendon/walton-west':{...wedge,room:1.14},
  'clarendon/walton-east':{...courses,landing:.873},
  'jericho/king':{...yellow,landing:.796,band:'thin'},
  'jericho/albert':{...segment,band:'line'},
  'jericho/east':{...plain,room:.946},
  'jericho/south':{...wedge,room:.965},
  'jericho/gardens-east':courses,
  'cardigan/gardens-west':wedge,
  'cardigan/gardens-east':{...segment,band:'line'}
}
const exceptions={
  'canal/clarendon':{
    5:{head:'stock'},6:{head:'camber'},7:{head:'stock'},
    8:{head:'rake'},9:{head:'rake'},10:{head:'rake'},11:{head:'rake'}
  },
  'hart/union-west':{
    1:{coat:'#d3c8b3',height:1.42},2:{head:'stock',band:'diaper'},3:{head:'stock',band:'diaper'},
    4:{coat:'#dbceba'},5:{coat:'#d8cdb9'},6:{band:'diaper'},7:{band:'diaper'},
    8:{head:'wedge',coat:'#d8c9b3'},9:{head:'stock',band:'thin'},10:{head:'stock',band:'thin'}
  },
  'cardigan/bakers':{3:{head:'lintel',room:.956},4:{head:'lintel',room:.956}},
  'cranham/middle-south':{
    0:{landing:0},1:{landing:0},2:{head:'stock'},3:{head:'stock'},
    4:{landing:0,head:'camber'},5:{landing:0,head:'camber'},6:{landing:0},7:{landing:0}
  },
  'cranham/bakery':{0:{landing:0},1:{landing:0},6:{landing:0,jambs:false}},
  'victor/lower':{4:{head:'lintel',room:.929},5:{head:'lintel',room:.929}},
  'allam/east':{0:{room:1.19},1:{room:1.19},6:{landing:.847}}
}
export function frontage(id,i){
  return {...(lease[id]??lease[id.split('/')[0]]),...exceptions[id]?.[i]}
}
