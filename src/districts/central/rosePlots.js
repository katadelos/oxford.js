import {world,angle} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {placed} from '../../core/placement.js'
import {run,face,pitch,shell,stack,opening,sash,door,ash,trim,stone,shadow,slate,iron,oak,brick,sides,pi} from './highSouthStone.js'

const tile='#914d39',green='#314d3c',rubble='#ac9979',gravel='#b4a17d'

// Merton's Garden Buildings date from 1939–40. The earlier OS six-inch
// sheet shows the L at Rose Lane Nursery and St Peter-in-the-East School.
// Fit that sheet to the surviving meadow cottages, gate and garden wall.
// Kelly's gives the order of occupiers. The lost elevations, garden
// planting, minor outbuildings and signs are reconstructions.
export function rosePlots(s){
  nursery(s)
  school()
  meadowCottages()
  meadowGate(s)
  cherwellBanks(s)
}

function path(s,points,width,color=gravel){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i]
    const [x,z]=world((a+A)/2,(b+B)/2)
    s.box(x,-.102,z,Math.hypot(A-a,B-b)+.21,.243,width,color,-angle-Math.atan2(B-b,A-a))
  }
}

// Short, level lengths let the coping step down the fall to the meadow.
function boundary(points,h,c=rubble,d=.43){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i]
    const n=Math.ceil(Math.hypot(A-a,B-b)/9)
    const pt=j=>[a+(A-a)*j/n,b+(B-b)*j/n]
    for(let j=0;j<n;j++){
      const f=run(...pt(j),...pt(j+1))
      f.box(0,h/2-.41,0,f.w,h+.82,d,c)
      f.box(0,h-.02,0,f.w+.017,.16,d+.11,stone)
      f.gable(0,h+.059,0,f.w+.032,.093,d+.115,ash)
      f.obstacle(0,0,f.w,d)
    }
  }
}

function shed(a,b,A,B,d,h,r,c,roof){
  const f=run(a,b,A,B)
  shell(f,d,h,r,c,roof)
  const w=f.w
  f.box(-w*.218,.94,.053,1.28,2.4,.135,oak)
  for(const y of [.33,1.76])f.box(-w*.218,y,.147,1.23,.138,.091,'#70533a')
  f.beam(-w*.218-.49,.386,.137,-w*.218+.49,1.687,.137,.117,'#70533a')
  if(w>4.17)opening(f,w*.192,1.48,Math.min(1.92,w*.262),.888,2,1,shadow)
  if(w>9.5)opening(f,w*.367,1.48,1.29,.888,2,1,shadow)
  return f
}

function nursery(s){
  boundary([[986.08,328.46],[996.83,333.98],[983.58,350.44],[977.82,350.36]],2.54)
  boundary([[983.58,350.44],[973.62,368.58],[965.14,385.49]],2.86,rubble,.54)
  boundary([[963.29,389.16],[948.73,418.07],[944.99,426.55]],2.79,rubble,.54)
  boundary([[943.87,428.82],[940.07,436.24],[937.61,438]],2.31)
  boundary([[925.17,369.55],[935.55,338.1]],2.07)
  boundary([[890.06,360.53],[899.974,362.1],[925.17,369.55]],2.47)
  boundary([[892.6,405.44],[905.55,412.81],[918.46,420.94],[937.61,438]],1.97)
  boundary([[892.6,405.44],[899.58,374.53],[895.57,366.5],[890.06,360.53]],2.21)
  boundary([[937.61,438],[934.57,443.37]],1.87)
  // The nursery's eastern return stands at the lane. Leave a cart
  // entrance at the end of the straight drive to the old city wall.
  const shop=run(961.69,385.69,967.16,374.22)
  shell(shop,5.94,5.69,2.18,ash,tile)
  for(const x of [-4,0,4]){
    sash(shop,x,4.202,1.06,1.547)
    if(x)opening(shop,x,1.624,1.883,1.537)
    else door(shop,0,1.22,2.365,green)
  }
  const side=face(shop,-shop.w/2,-2.97,-pi/2)
  for(const y of [1.646,4.19])sash(side,0,y,1.136,1.546)
  stack(shop,4.921,7.24,-3.182,3,brick)
  shop.sign('BATES   •   ROSE LANE NURSERY',0,2.931,.198,8.26,.533,green,'#f0dbac')
  const range=run(938.09,374.92,956.42,383.18)
  const back=shell(range,5.35,3.41,1.778,rubble,tile)
  for(let j=-3;j<=3;j++){
    const x=j*2.777
    if(j===-2||j===2)door(range,x,1.531,2.37,green)
    else opening(range,x,1.816,1.72,1.37,3,1,'#d0c4a9')
    if(j%2)sash(back,x,1.87,1.079,1.24,2)
  }
  stack(range,-8.81,4.76,-2.563,2,brick)
  for(const [a,b] of [[965.14,385.49],[963.29,389.16],[944.99,426.55],[943.87,428.82]]){
    const f=run(a-.145,b+.286,a+.145,b-.286)
    f.box(0,1.207,0,.64,3.25,.68,stone)
    f.box(0,2.863,0,.8,.177,.79,trim)
    f.gable(0,2.95,0,.74,.207,.754,stone)
    f.obstacle(0,0,.64,.68)
  }
  path(s,[[964.31,387.16],[960.09,388.65],[933.04,377.95],[899.65,365.6]],2.57)
  path(s,[[960.09,388.65],[948.24,412.65],[944.67,414.54]],1.57)
  path(s,[[933.04,377.95],[921.37,403.64],[916.94,415.81]],1.36)
  path(s,[[932.89,358.55],[954.17,366.43],[968.34,372.37]],1.14)
  shed(946.33,347.93,964.51,354.36,3.31,2.75,1.251,brick,slate)
  shed(898.13,367.46,897.11,372.12,3.96,2.814,1.41,stone,tile)
  for(const [a,b,h] of [[909.1,374.1,5.8],[896,401.7,8.2],[901.2,405.1,9.1],[909.6,410.3,5.4],
    [920.7,416.7,5.7],[925.9,399.3,4.8],[936,404.3,8.1],[945,408.1,5.5],[918.4,401.4,5.7],
    [957.5,365.5,7.3],[968.1,368.8,4.2],[940.8,369.4,4.9],[925.9,370,5.2],[933,363.7,7.43],
    [979.6,345.53,8.6],[981.4,334.46,6.8],[906.3,360.35,4],[913.1,362.2,4.8],[920.5,363.4,5.7]])
    tree(s,...world(a,b),h)

  // Seed beds and lines of stock at intervals along the cross paths.
  const foliage=['#53673b','#434e29','#697b44','#798842','#7b814e']
  for(const [a,b,w,n,bearing] of [[926.4,393.97,21.9,5,.392],[902.62,391,19.7,7,.369],[934.51,354.39,18.8,3,.332],[937.11,346.67,7.51,3,.324]]){
    const f=placed(s,...world(a,b),-bearing-angle,0)
    for(let i=0;i<n;i++){
      const z=(i-(n-1)*.5)*2.41
      f.box(w/2,-.056,z,w,.289,1.74,'#705038')
      for(let j=0;j<w-1.49;j+=1.49){
        const r=.62+.14*Math.cos(j+i)
        f.ball(j+.88,.259,z,r,r*(1.13+.47*Math.sin(j+z)),.66,foliage[i%5])
      }
      f.box(.26,.341,z-.678,.041,.761,.05,oak)
      f.box(.26,.731,z-.678,.304,.141,.029,trim)
    }
  }
}

function school(){
  // Two adjacent pitched schoolrooms on the OS enclosure. The Council's
  // Modern Oxford assessment locates the demolished school at SP51930608.
  const f=run(939.22,430.75,945.83,417.13)
  const w=f.w,d=12.09,h=4.92
  f.box(0,h/2-.68,-d/2,w,h+1.36,d,ash)
  f.block(0,-d/2,w,d)
  for(const y of [.61,4.681])f.box(0,y,-d/2,w+.236,.218,d+.234,stone)
  for(const k of sides){
    pitch(f,0,h,-d*(.5+k*.25),w,d/2,2.49,slate,ash)
    const g=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-3.025,3.025]){
      opening(g,x,2.513,2.401,2.99,3,2)
      opening(g,x,5.652,.706,.766,2,0)
      for(const j of sides)g.beam(x,7.443,.083,x+j*3.07,4.91,.083,.19,stone)
    }
    stack(f,k*5.83,6.421,-6.027,2,rubble)
  }
  const back=face(f,0,-d,pi)
  for(let i=-2;i<=2;i++){
    const x=i*2.943
    if(i)opening(f,x,2.697,1.76,2.703,3,2)
    else door(f,x,1.651,2.874,oak)
    opening(back,x,2.69,1.682,2.642,3,2)
    if(i>-2)f.box(x-1.476,1.761,.114,.41,4.426,.517,stone)
  }
  f.sign('ST PETER IN THE EAST',0,3.635,.217,2.591,.341,'#594d3e',trim)
  f.sign('NATIONAL SCHOOL',0,3.325,.217,2.591,.307,'#594d3e',trim)
  for(const [a,b] of [[906.27,413.32],[917.96,421.21],[927.43,429.41]]){
    shed(a,b,a+4.49,b+3.21,2.412,2.036,1.057,brick,tile)
  }
}

function meadowCottages(){
  // NHLE 1369420. The EA surface rises about 8.1 m above the garden.
  // The four tile-hung gables face the east, with one larger rear gable.
  const f=run(926.57,456.81,934.57,443.37)
  const d=6.817,w=f.w
  const back=shell(f,d,5.265,2.842,rubble,tile)
  for(const [x,n] of [[-5.72,3],[-1.71,0],[1.71,0],[5.72,3]]){
    if(n)opening(f,x,1.41,1.689,1.426,n,1)
    else door(f,x,1.028,2.064,green)
    opening(f,x,3.982,1.127,1.413,2,1)
    const v=face(f,x,-1.578,pi/2)
    pitch(v,0,5.24,0,3.328,3.481,2.684,tile,'#944e3b')
    opening(face(f,x,.112),0,6.035,1.136,1.181,2,1,'#ceb698')
    for(const k of sides)f.beam(x,7.932,.205,x+k*1.815,5.221,.205,.094,'#633a2b')
  }
  pitch(face(back,1.91,-1.552,pi/2),0,5.147,0,3.288,5.536,2.834,tile,tile)
  opening(face(back,1.91,.123),0,6.155,.742,1.023,1,1)
  for(const x of [-5.32,-1.47,1.91,5.48])opening(back,x,3.698,1.246,1.433,2,1)
  for(const x of [-5.32,1.91])opening(back,x,1.393,1.493,1.269,2,1)
  door(back,-1.47,1.053,2.126)
  for(const k of sides){
    const x=k*(w/2-.568),z=-d*.51
    f.box(x,7.878,z,1.121,2.742,.941,ash)
    for(const y of [8.674,9.212])f.box(x,y,z,1.361,.164,1.142,stone)
    f.box(x,9.837,z,.925,1.139,.731,brick)
    f.box(x,10.448,z,1.104,.168,.841,'#88452b')
    for(const j of sides)f.cyl(x+j*.204,10.747,z,.097,.159,.491,'#8c4731',8)
    const end=face(f,k*w/2,-d/2,k*pi/2)
    opening(end,-1.17,3.875,.632,1.154,1,1)
    opening(end,0,6.242,.539,.843,1,1)
  }
  // Cottage gardens backing onto Deadman's Walk and the city wall.
  boundary([[881.24,434.13],[893.44,439.21],[909.71,447.05],[926.57,456.81]],1.76)
  boundary([[893.44,439.21],[908.3,414.7]],1.56)
  boundary([[911.28,447.92],[911.41,437.67],[900.12,428.11]],1.58)
  boundary([[905.74,432.73],[914.4,418.69]],1.42)
  boundary([[909.58,426.63],[925.17,437.22],[921.12,443.61]],1.37)
  boundary([[892.6,405.44],[881.24,434.13]],1.76)
  shed(896.17,436.99,907.98,443.16,3.792,3.091,1.725,stone,tile)
  shed(915.33,447.91,921.61,451.47,2.766,2.621,1.331,brick,slate)
  shed(885.36,434.27,886.52,429.12,2.99,2.289,1.383,stone,tile)
}

function meadowGate(s){
  // NHLE 1047152. A pair of broad leaves and a pedestrian leaf on each
  // side. Leave the pedestrian opening usable from the end of Rose Lane.
  const gate=run(937.61,438,949.24,445.13)
  const post=[-gate.w/2,-3.841,-2.488,2.488,3.841,gate.w/2]
  for(const x of post){
    gate.cyl(x,1.061,0,.092,.117,3.262,iron,8)
    gate.cyl(x,2.671,0,.146,.146,.117,iron,8)
    gate.cyl(x,2.861,0,.008,.121,.318,iron,6)
    gate.obstacle(x,0,.222,.222)
  }
  function panel(f,w){
    const n=Math.round(w/.154)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      f.cyl(x,1.198,0,.025,.025,2.429,iron,6)
      f.cyl(x,2.481,0,.002,.065,.238,iron,4)
    }
    for(const y of [.163,1.942,2.223])f.box(0,y,0,w,.081,.071,iron)
    f.obstacle(0,0,w,.074)
  }
  for(let j=1;j<post.length;j++){
    const l=post[j-1],r=post[j]
    if(j===4)panel(face(gate,r,(r-l)/2,pi/2),r-l)
    else panel(face(gate,(l+r)/2,0),r-l)
  }
  gate.sign('CHRIST CHURCH MEADOW',1.50,1.441,-.081,1.855,.261,green,trim,pi)
  path(s,[[949.78,436.69],[946.124,443.218],[942.34,448.21],[933.36,460.65]],1.733)
  path(s,[[933.36,460.65],[942.52,466.15],[945.18,477.5],[946.25,495.63],[947.98,520.19],[941.17,555.6]],2.876)
  path(s,[[942.34,448.21],[936.81,453.29],[930.28,449.6]],1.127)
  for(const [a,b,h] of [[894.36,426.51,6.98],[901.18,421.77,6.52],[911.57,430.73,4.82],
    [918.41,439.65,5.3],[942.27,433.84,7.47],[951.28,449.39,17.64],[935.91,464.68,10.81],
    [940.53,475.23,10.46],[942.31,486.7,11.43],[949.23,481.26,9.4],[951.06,491.74,8.13],
    [937.54,453.61,5.82],[952.31,467.55,7.43],[970,491,8.83]])
    tree(s,...world(a,b),h)
}

function cherwellBanks(s){
  // The meadow inside the two arms is open on both OS editions. Keep
  // the two lines by Addison's Walk, and a smaller group below the bridge.
  for(const [a,b,h] of [[1166.93,380.66,9.31],[1177.53,376.75,11.97],[1191.53,372.65,8.34],
    [1201.61,367.32,9.69],[1212.03,363.56,11.74],[1224.87,357.56,10.12],[1237.21,353.08,8.74],
    [1166.35,369.17,8.91],[1171.83,349.77,8.84],[1178.04,361.43,9.71],[1193.49,351.52,11.33],
    [1210.28,345.37,10.81],[1222.48,340.58,8.76],[1236.25,334.87,10.09],
    [1195.37,389.54,11.86],[1217.11,382.37,12.81],[1235.98,376.59,11.51],
    [1196.72,442.57,7.16],[1206.68,433.13,9.71],[1216.47,430.81,6.81],[1236.97,424.41,9.27],
    [1215.36,495.43,8.41],[1200.07,508.6,7.04],[1188.09,520.77,6.93]])
    tree(s,...world(a,b),h)
  path(s,[[1167.43,332.27],[1154.86,354.62],[1145.92,369.22],[1144.81,375.22],[1148.01,378.24],[1155.44,376.04],[1182.69,366.44],[1214.47,355.77],[1242.6,344.17]],2.881)
  path(s,[[1202.11,478.71],[1190.22,487.23],[1181.62,498.12],[1176.06,510.71],[1172.48,528.31]],1.741)
  // Low banks of reeds break up the meadow edges without closing off
  // the open view from the middle of the bridge across the river arms.
  for(const [a,b,A,B] of [[1130.33,406.78,1123.59,425.71],[1117.95,439,1114.23,461.41],
    [1114.39,465.46,1115.12,487.56],[1120.29,491.01,1137.23,504.84],[1150.56,507.41,1156.23,491.86],
    [1161.14,487.86,1170.83,473.4],[1173.31,470.42,1181.16,460.95],[1166.54,404.3,1186.27,397.95],
    [1186.46,447.66,1208.72,432.71],[1211.46,432.86,1238.9,418.07]]){
    const w=Math.hypot(A-a,B-b)
    const f=placed(s,...world(a,b),-angle-Math.atan2(B-b,A-a),0)
    for(let j=.41;j<w;j+=1.13){
      const r=.67+.39*Math.sin(j*7.79+b)
      f.ball(j,-.071,Math.sin(j*3)*.64,.91,r,.522,j%3>1?'#777946':'#556031')
    }
  }
}
