// North Park c.1912. OS 25-inch Oxfordshire XXVI, SP 43 17 and
// SP 44 16. The Blenheim Palace Parkland Management Plan (2014),
// §§3.12.9 and 3.12.15, dates the outer ranks, diamond and roundels on
// the later survey to the 9th Duke. Spacing and heights indicative.
const avenue=(x,z)=>[-7480+.844*x+.537*z,-10495-.537*x+.844*z]

function parkWalks(walk){
  // The north drive leaves the axis above the Column, bends towards
  // Fishery Cottage and comes back by Queen Pool. Widths inferred.
  const fork=[-7717,-10869],fishery=[-7166,-10568],bridge=[-7164,-10002]
  walk([avenue(0,-1100),fork,[-7654,-10880],[-7516,-10939],[-7481,-10917],
    [-7385,-10877],[-7330,-10848],[-7289,-10805],[-7245,-10736],
    [-7210,-10697],[-7162,-10670],[-7118,-10631],[-7100,-10601]],4)
  walk([[-7162,-10670],[-7170,-10627],[-7166,-10593],fishery,[-7173,-10461],
    [-7188,-10320],[-7193,-10231],[-7191,-10146],[-7179,-10075],
    [-7163,-10014],bridge],3.6)
  walk([[-7100,-10601],[-7080,-10554],[-7065,-10542],[-7007,-10527],
    [-6922,-10510],[-6853,-10498],[-6815,-10487],[-6800,-10477]],3)
  walk([[-8100,-10532],[-8006,-10537],[-7803,-10530],[-7550,-10523],
    [-7468,-10521],[-7392,-10530],[-7220,-10553],fishery],1.5)
  walk([[-7801,-10166],[-7735,-10224],[-7550,-10393],[-7504,-10430],
    [-7435,-10458],[-7334,-10505],[-7230,-10542],[-7220,-10553]],1.5)
  // Fork above Fair Rosamond's Well, with one branch on the shore
  // and a second passing behind the well through the trees.
  const bend=[-7266,-10071],join=[-7471,-9940]
  walk([[-7550,-10103],[-7431,-10103],[-7358,-10100],[-7304,-10089],
    bend,[-7234,-10055],[-7210,-10029],[-7178,-10007],bridge],4)
  walk([[-7550,-10020],[-7399,-10044],[-7299,-10060],bend],1.5)
  walk([[-7550,-9726],[-7555,-9766],[-7553,-9809],[-7539,-9855],
    [-7517,-9892],join,[-7435,-9948],[-7340,-9957],[-7299,-9968],
    [-7270,-9987],[-7265,-9996],bend],3.6)
  walk([join,[-7428,-9978],[-7388,-9991],[-7329,-10000],[-7302,-10007],
    [-7285,-10021],bend],2)
  walk([[-6732,-10203],[-6758,-10201],[-6802,-10230],[-6826,-10260],
    [-6827,-10279],[-6795,-10341],[-6774,-10399],[-6774,-10422]],2.8)
}

function grandAvenue({line,close}){
  // Three pairs each side. The narrow central pairs run down to the
  // older blocks framing the Column. The north edge cuts the diamond.
  // The 1977–79 limes replace the 9th Duke's lost elm avenue
  // (Management Plan §10.4.8). Elm in the older blocks is inferred.
  const rank=(points,step,low,high)=>line(points,step,low,high,0,'elm')
  for(const side of [-1,1]){
    const p=(x,z)=>avenue(x*side,z)
    // A footpath crosses through the inner double rank just uphill
    // of the statue. Keep the openings cut by the actual path.
    close(...p(36,-34),12,'elm',6)
    close(...p(46,-36),10.5,'elm',6)
    for(const x of [36,46,83,94,115,126]){
      const end=x>100?141:120
      if(side>0&&x>100){
        rank([p(x,-812),p(x,-512)],12,8,13)
        rank([p(x,-359),p(x,end)],12,8,13)
      }else rank([p(x,x>80?-805:-794),p(x,end)],12,9,14)
    }
    for(const x of [55,64,73])rank([p(x,-60),p(x,100)],10,16,22)
    for(const inset of [0,10]){
      const tip=p(214-2*inset,-995+inset),base=p(37+inset,-824-2*inset)
      rank([base,p(37+inset,-995+inset),tip,base],12,8,12)
      rank([p(89+inset,-811),p(249+inset,-984)],12,8,12)
      rank([p(35+inset,-1100),p(35+inset,-1026-inset),p(203-2*inset,-1026-inset)],12,8,12)
    }
  }
}

function northClumps({wood,line,stand}){
  // OS enclosed roundels, including the two large ones west of
  // Queen Pool. Keep the open grass between these and Icehouse Clump.
  for(const [a,b,r] of [[-7653,-11106,22],[-7600,-10966,28],[-7510,-10993,13],
    [-7416,-10948,13],[-7475,-10861,19],[-7353,-10837,13],[-7332,-10770,17],
    [-7266,-10630,13],[-7184,-10581,12],[-7250,-10351,25],[-7243,-10250,23]]){
    const ring=[]
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6
      ring.push([a+r*Math.cos(t),b+r*Math.sin(t)])
    }
    wood(ring,11,r>22?15:9,r>22?22:15,0,'beech')
  }
  wood([[-7248,-10844],[-7220,-10888],[-7182,-10895],[-7142,-10869],
    [-7119,-10813],[-7165,-10774],[-7214,-10793]],14,16,24)
  wood([[-7206,-10891],[-7134,-10980],[-7025,-11068],[-6999,-11040],
    [-7095,-10963],[-7158,-10903]],19,12,19,.42)
  // Shelter along the park side of the Old Woodstock road.
  wood([[-7186,-11492],[-7126,-11492],[-7023,-11378],[-6980,-11294],
    [-6964,-11039],[-7006,-11037],[-7028,-11309],[-7064,-11374]],17,15,23)
  line([[-6969,-11029],[-6955,-10889],[-6939,-10752],[-6925,-10638]],17,14,21)
  // Irregular groups among the new beech plantations approaching
  // the fishery and a scattering of evergreens on the open slopes.
  for(const [a,b] of [[-7470,-10942],[-7361,-10904],[-7297,-10880],[-7476,-10747],
    [-7385,-10717],[-7326,-10683],[-7350,-10599],[-7298,-10567],[-7130,-10615]]){
    wood([[a-15,b-4],[a+9,b-13],[a+16,b+8],[a-8,b+12]],14,16,22)
  }
  line([[-7227,-10495],[-7216,-10518]],13,12,18,1)
  line([[-7175,-10539],[-7150,-10529]],14,17,23)
  line([[-7150,-10485],[-7156,-10454]],13,15,23)
  line([[-7133,-10440],[-7132,-10430]],11,14,20,1)
  line([[-7136,-10402],[-7139,-10337]],10,12,19)
  line([[-7174,-10359],[-7180,-10308]],10,17,23)
  line([[-7199,-10348],[-7188,-10330]],12,15,22)
  for(const [a,b] of [[-7178,-10402],[-7159,-10371],[-7140,-10321],
    [-7162,-10299],[-7149,-10294],[-7161,-10262],[-7152,-10270],[-7140,-10259]]){
    stand(a,b,15,true)
  }
}

function rosamond({wood,line,stand}){
  // Parkland Management Plan, viewpoints 14–15. Keep the palace
  // visible across the water from the spring, before the later holly.
  line([[-7550,-10133],[-7489,-10127],[-7455,-10128]],17,16,23)
  line([[-7550,-10086],[-7519,-10082],[-7484,-10099],[-7415,-10080]],18,14,21)
  line([[-7348,-10141],[-7318,-10146],[-7305,-10120],[-7343,-10116]],15,16,21,1)
  line([[-7290,-10095],[-7267,-10094],[-7242,-10081]],12,18,23)
  wood([[-7433,-9985],[-7420,-10024],[-7401,-10042],[-7350,-10054],
    [-7278,-10055],[-7293,-10016],[-7329,-9980],[-7373,-9967]],12,16,26)
  wood([[-7536,-9954],[-7517,-9974],[-7464,-9946],[-7473,-9911],
    [-7496,-9883],[-7536,-9921]],14,16,23)
  line([[-7540,-9724],[-7518,-9724]],11,15,21)
  for(const [a,b] of [[-7508,-9850],[-7484,-9856],[-7478,-9844],[-7456,-9924],
    [-7433,-9910],[-7290,-10002],[-7288,-9965],[-7273,-9974],[-7255,-9995]]){
    stand(a,b,16,true)
  }
}

function queenPool({wood,line,stand,close}){
  // OS site of King's Palace and the Fishery Cottage side of the
  // pool. The east shore is deliberately open below Woodstock Gate.
  wood([[-7175,-10238],[-7155,-10235],[-7127,-10199],[-7067,-10169],
    [-7032,-10126],[-7100,-10147],[-7165,-10189]],14,15,23,.18)
  wood([[-7163,-10140],[-7085,-10137],[-7100,-10065],[-7145,-10024],
    [-7174,-10084]],17,14,24)
  line([[-7055,-10107],[-7021,-10090],[-7034,-10076]],14,13,20,1)
  line([[-7103,-10055],[-7063,-10038],[-7069,-10021]],16,13,19,1)
  wood([[-7078,-10528],[-7033,-10514],[-7021,-10477],[-7065,-10467]],11,14,22,.8)
  line([[-7066,-10574],[-7024,-10577],[-6998,-10593]],14,16,23)
  line([[-6992,-10481],[-6972,-10499],[-6964,-10486]],10,15,21,1)
  line([[-6932,-10493],[-6906,-10482]],11,13,18,1)
  wood([[-6889,-10508],[-6838,-10490],[-6827,-10461],[-6868,-10472]],12,14,23)
  line([[-6881,-10581],[-6873,-10553],[-6849,-10510]],13,14,22)
  // Seven Arches, Chaucer's House and the wall to St Mary's.
  line([[-6796,-10409],[-6825,-10365],[-6853,-10321]],11,14,21)
  wood([[-6774,-10440],[-6759,-10400],[-6765,-10356],[-6763,-10289],
    [-6816,-10270],[-6846,-10293],[-6833,-10328],[-6791,-10355]],12,15,23)
  line([[-6804,-10245],[-6777,-10214],[-6754,-10200]],11,13,19)
  line([[-6706,-10175],[-6687,-10135]],12,14,20)
  line([[-6876,-10232],[-6864,-10205],[-6812,-10195]],15,14,21,1)
  line([[-6774,-10042],[-6755,-10034],[-6774,-10008]],13,15,20,1)
  wood([[-6747,-10009],[-6717,-9996],[-6736,-9947],[-6772,-9919],
    [-6772,-9961]],15,14,22)
  wood([[-6849,-9890],[-6819,-9905],[-6782,-9874],[-6818,-9832],
    [-6845,-9850]],14,15,22)
  // Queen Elizabeth's Island, plot 73. Mixed symbols on the OS.
  // EA 1 m DSM minus DTM reaches c.29 m here and c.24–27 m by
  // the southern abutment. These give a modern reference for scale.
  for(const [a,b,h,pine] of [[-6936,-9962,18],[-6929,-9956,22,true],[-6923,-9962,17],
    [-6933,-9950,14],[-6922,-9945,13,true],[-6914,-9952,20,true],[-6903,-9946,16],
    [-6911,-9936,19],[-6900,-9934,24,true],[-6892,-9940,13,true]])stand(a,b,h,pine)
  // NMR 4768/25 c.1900 (Parkland Management Plan, viewpoint 1).
  // Brown's beech clumps frame all four corners of the Grand Bridge
  // (§4.2.17). The trees step away on the pool side of the north end.
  // Preserve the clear flanks of the causeway and the gap to the next
  // group on the Rosamond drive. Individual bole heights estimated.
  line([[-7182,-9994],[-7185,-10016],[-7223,-10045]],13,18,24,0,'beech')
  for(const [a,b,h] of [
    [-7181,-9968,21],[-7175,-9958,24],[-7169,-9964,22],
    [-7118,-9977,24],[-7111,-9985,21],[-7104,-9994,23],[-7118,-10006,19],
    [-7102,-9851,20],[-7091,-9846,24],[-7094,-9831,22],[-7105,-9839,19],
    [-7055,-9880,21],[-7041,-9880,24],[-7037,-9865,23],[-7051,-9868,20]
  ])close(a,b,h,'beech')
}

export function northPark(planting){
  parkWalks(planting.walk)
  grandAvenue(planting)
  northClumps(planting)
  rosamond(planting)
  queenPool(planting)
}
