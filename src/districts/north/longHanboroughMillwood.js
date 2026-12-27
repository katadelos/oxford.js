import {estatePlanting} from './blenheimWoods.js'
import {millwoodLand} from './hanboroughLandscape.js'
import {longHanboroughRoads} from '../../survey/longHanborough.js'
import {path,parcel,lawn,gravel,pasture} from '../../landscape/cover.js'
import {run,face,opening,door,stack,slate,sides,oak,iron,trim} from '../../architecture/range.js'
import {house,barn,range,boundary,dormer,inn,rubble,lime,stoneSlate,brick,thatch} from './wolvercotHouses.js'

// NLS 25-inch, SP4114. The Swan at the fork east of 250, the Malt
// House and Millwood Farm further west. The sheds, rear additions and
// cottages follow the plot outlines. Their use, doors and roofs are
// inferred where not noted. EA DSM–DTM suggests 7–8 m at the Swan.
function swan(){
  // NHLE 1367953. Four windows over flat arch heads, a lower C19 bay
  // on the left and a stair projection. Omit the modern porch.
  const f=range(-9367.5,-7888.2,-9359.2,-7873.1,7.6,4.72,3.21)
  for(const x of [-6.38,-2.09,2.09,6.38]){
    opening(f,x,3.72,1.32,1.26,2,2)
    if(x===-2.09)door(f,x,.98,2.2,'#34463b')
    else opening(f,x,1.47,1.57,1.34,3,2)
    opening(f.back,x,3.56,1.21,1.18,2)
  }
  inn(f,'THE SWAN',2.75)
  for(const k of sides)stack(f,k*7.87,7.52,-3.8,2,brick)
  const rear=face(f,0,-8.76)
  rear.box(0,1.7,0,3.06,5.7,2.33,rubble)
  rear.block(0,0,3.06,2.33)
  rear.box(0,4.87,.04,3.33,.19,2.87,stoneSlate,0,0,-.44)
  const bay=range(-9369.7,-7892.1,-9367.5,-7888.2,5.42,2.69,2.08)
  opening(bay,0,1.48,1.61,1.22,3)
  boundary([[-9368.1,-7889.1],[-9375.7,-7904.7],[-9368,-7909]])
  parcel([[-9370,-7891],[-9358,-7867],[-9372,-7861],[-9389,-7882]],gravel)
  barn(-9363,-7899,-9368.5,-7909.2,4.87,3.21)
  house(-9338,-7865.5,-9329,-7872,7.11,1,4.42)
  barn(-9328.3,-7872,-9322,-7876,6.49)
}

function cottages(){
  // Medmarsh Cottage (25), NHLE 1199041. Gabled half dormers,
  // two- and four-light casements, stone stack, rear slate wing.
  const f=range(-9401.1,-7858.4,-9404.6,-7869.6,8.93,3.42,3.76)
  opening(f,-1.72,1.42,2.09,1.24,4,2)
  opening(f,3.4,1.42,1.14,1.19,2,2)
  door(f,-4.42,1,2.12)
  for(const x of [-1.72,3.4])dormer(f,x,3.39,stoneSlate)
  stack(f,.5,6.96,-4.46,2,rubble)
  house(-9420.2,-7862.3,-9413.1,-7865.2,4.66,1,4.72,rubble,slate)
  house(-9402,-7827,-9407.1,-7836.2,8.84,1,4.56,lime)
  house(-9388,-7821,-9395,-7836,9.12,2,4.61)
  barn(-9400,-7820,-9412,-7814,5.48)
  house(-9422.8,-7872,-9410.6,-7883,5.72,1,4.29)
  house(-9421,-7887,-9430.4,-7898.6,7.16,2,4.65,lime)
  house(-9430,-7881.1,-9442,-7890,5.72,2,3.07,rubble,thatch)
  barn(-9450,-7880,-9460,-7887,8.52,3.38,stoneSlate)
  barn(-9446.8,-7907.1,-9435,-7896.9,3.68)
  boundary([[-9391,-7844],[-9393.7,-7869],[-9398,-7868]],.75)
  boundary([[-9386,-7816],[-9392,-7815],[-9385,-7800],[-9379,-7806]],.86)
  boundary([[-9370,-7765],[-9377,-7786],[-9390,-7803]])
  // The Malt House, NHLE 1052964. Three main upper windows and a
  // projecting west wing. The rear C20 extension is outside the plate.
  const malt=range(-9480,-7980,-9463,-7990.3,7.08,4.86,3.3)
  for(const x of [-6.48,0,6.48]){
    opening(malt,x,3.86,1.57,1.24,3,2)
    if(x)opening(malt,x,1.47,1.66,1.33,3,2)
    else door(malt,x,1.04,2.21)
  }
  stack(malt,3,7.78,-3.54,2,rubble)
  house(-9463,-7990.3,-9454,-7995.7,5.11,1,4.35)
  house(-9455.5,-8002.7,-9458.9,-8026,4.72,3,3.81)
  barn(-9489.4,-7994,-9485.2,-7995,6.19)
  house(-9555.1,-7981,-9550.3,-7981,15.66,1,4.56)
  barn(-9526,-7989,-9519,-7989.4,4.77,2.49)
  barn(-9507,-7958.8,-9525,-7962.6,3.7,2.65)
  boundary([[-9484,-7974],[-9472,-7971],[-9455,-7976],[-9461,-7987]])
}

// Millwood Farm, 253. Yard opens to the west. The bowed north
// boundary is a second lane, not a long building against the road.
function farm(p){
  const f=range(-9633.1,-7959.2,-9645.3,-7959.1,11.2,5.35,3.93)
  for(const x of [-4,0,4]){
    if(!x)door(f,x,1.13,2.29)
    else opening(f,x,1.59,1.67,1.41,3,2)
    opening(f,x,4.17,1.47,1.33,3,2)
  }
  for(const k of sides)stack(f,k*5.4,9.03,-5.6,2,brick)
  house(-9633.1,-7948,-9640.6,-7948,9.11,1,4.92)
  const stables=barn(-9616.7,-7956.4,-9591.3,-7956.4,6.39,4.08,stoneSlate)
  for(const k of sides){
    for(const x of [3.24,6.31,10.39]){
      stables.box(k*x,1.14,.04,1.56,2.34,.14,oak)
      for(const y of [.57,1.73]){
        stables.box(k*x,y,.137,1.43,1.06,.096,'#6b5641')
        stables.beam(k*x-.67,y-.47,.203,k*x+.67,y+.46,.203,.084,oak)
        stables.box(k*x-.53,y,.224,.42,.061,.056,iron)
      }
      stables.box(k*x,2.4,.061,1.88,.183,.262,trim)
      stables.box(k*x,3.29,.046,.72,.66,.12,iron)
      for(const u of [-.2,0,.2])stables.box(k*x+u,3.29,.12,.045,.66,.053,oak)
    }
    stables.box(k*7,3.53,.55,10.86,.157,1.36,stoneSlate,0,0,.27)
    for(const x of [2.2,8,11.75])stables.beam(k*x,2.66,.09,k*x,3.36,1.04,.14,oak)
  }
  barn(-9582,-7961.2,-9582,-7927,4.87,3.38,slate)
  barn(-9585,-7926,-9619,-7926,6.11,4.04,stoneSlate)
  barn(-9607,-7919.9,-9607,-7906,5.48,3.63)
  barn(-9609,-7899.4,-9608.3,-7885.6,4.18,2.74)
  barn(-9638.4,-7920,-9638.4,-7934.3,5.29,2.96)
  parcel([[-9631,-7958],[-9581,-7956],[-9581,-7925],[-9631,-7925]],gravel)
  path([[-9629,-7965],[-9629,-7944],[-9603,-7943]],4.11)
  parcel([[-9654,-7947],[-9645,-7947],[-9645,-7922],[-9650,-7922]],lawn)
  boundary([[-9656,-7960],[-9646,-7960]])
  boundary([[-9643,-7921],[-9650,-7921],[-9656,-7947],[-9646,-7947]])
  boundary([[-9640,-7934],[-9624,-7935],[-9624,-7958]])
  house(-9667.2,-8004,-9630,-8000.3,6.4,6,4.48,rubble,slate)
  barn(-9708,-8001,-9703,-8007,6.5,2.69)
  house(-9774,-8027,-9790,-8030,6.55,2,4.41)
  house(-9792,-8030,-9810,-8030,7.18,2,4.46,lime)
  house(-9737,-8040,-9723,-8034,5.76,1,4.72)
  barn(-9751,-8053,-9747,-8065,5.18,3.38)
  barn(-9843,-8032,-9849,-8032,5.31,3.81)
  house(-9905.6,-8050,-9880,-8051.9,7.44,4,4.35)
  house(-9919.4,-8068,-9902,-8065,6.32,2,4.6,lime)
  boundary([[-9880,-8051],[-9881,-8060],[-9913,-8060],[-9912,-8067]])
  parcel([[-9900,-8074],[-9846,-8069],[-9850,-8051],[-9880,-8052]],pasture)
  // Orchard symbols on plots 201–203 and 209–211.
  for(const [x,z] of [[-9888,-8083],[-9883,-8073],[-9853,-8057],[-9866,-8067],[-9851,-8079],[-9836,-8070],
    [-9825,-8058],[-9817,-8081],[-9812,-8068],[-9803,-8083],[-9798,-8061],[-9779,-8054],[-9767,-8068],
    [-9643,-7901],[-9651,-7933],[-9530,-7991],[-9504,-8002],[-9509,-7990],[-9486,-8017],[-9481,-8033],
    [-9460,-8031],[-9452,-8044],[-9445,-8033],[-9421,-8018],[-9419,-8052],[-9405,-8026],
    [-9418,-7988],[-9435,-7953],[-9404,-7925],[-9373,-7925]])p.stand(x,z,5.65+Math.sin(z)*1.1,false,4,true,'orchard')
}

// Hanborough Parish Appraisal p.21, Machinery and Threshing. A later
// recollection of Millwood describes six horses and local thatched ricks
// secured with hazel pegs. Stable fit-out and the ricks on the open
// south side are interpretations, not dated positions.
function rickyard(p){
  for(const [a,b,r] of [[-9632,-7914,2.8],[-9625,-7910,2.6],[-9630,-7904,2.91],[-9621,-7901,2.73]]){
    const s=run(a-1,b,a+1,b+.12)
    s.cyl(0,1.13,0,r,r*.83,2.94,'#b99454',14)
    s.cyl(0,2.57,0,r+.12,r+.15,.19,'#c3a26a',14)
    s.cyl(0,3.91,0,.45,r+.12,2.56,thatch,14)
    s.ball(0,5.13,0,.46,.21,.46,thatch)
    s.obstacle(0,0,1.55*r,1.54*r)
    for(let i=0;i<14;i++){
      const u=Math.sin(i*Math.PI/7),v=Math.cos(i*Math.PI/7)
      s.beam((r+.15)*u,2.67,(r+.15)*v,.4*u,5.21,.4*v,.044,'#77613f')
    }
  }
  parcel([[-9641,-7919],[-9613,-7916],[-9611,-7888],[-9634,-7884]],pasture)
  for(const line of [
    [[-9938,-8051],[-9927,-8053],[-9922,-8080],[-9874,-8069]],
    [[-9871,-8050],[-9842,-8051],[-9821,-8052],[-9808,-8057]],
    [[-9855,-8037],[-9864,-8002],[-9802,-8000],[-9796,-8020]],
    [[-9772,-8025],[-9777,-8002],[-9754,-8001],[-9747,-8026]],
    [[-9717,-8028],[-9704,-8058]],[[-9675,-8017],[-9663,-8022],[-9632,-8014]],
    [[-9651,-7944],[-9644,-7902],[-9637,-7882],[-9627,-7882]],
    [[-9581,-7919],[-9580,-7896],[-9584,-7890],[-9599,-7888]],
    [[-9510,-7970],[-9495,-7966],[-9484,-7963],[-9469,-7957]],
    [[-9450,-7943],[-9434,-7931],[-9418,-7919]],
    [[-9407,-7910],[-9382,-7921],[-9368,-7917]],
    [[-9374,-7852],[-9364,-7807],[-9356,-7779],[-9342,-7743]]
  ])p.hedge(line,1.23,1.07,'trimmed')
  for(const [x,z] of [[-9950,-8053],[-9937,-8055],[-9922,-8061],[-9903,-8074],
    [-9864,-8056],[-9843,-8060],[-9835,-8054],[-9812,-8058],[-9789,-8054],[-9772,-8051],
    [-9757,-8028],[-9713,-8030],[-9688,-8014],[-9660,-7979],[-9651,-7964],
    [-9635,-7987],[-9623,-7974],[-9560,-7979],[-9522,-7979],[-9501,-7972],
    [-9499,-7991],[-9493,-8012],[-9487,-8004],[-9474,-8023],[-9469,-8009],
    [-9451,-8032],[-9439,-8024],[-9435,-8003],[-9443,-7996],[-9436,-7966],
    [-9424,-7954],[-9417,-7940],[-9409,-7931],[-9391,-7920],[-9385,-7906],
    [-9375,-7847],[-9369,-7824],[-9389,-7809],[-9363,-7801],[-9353,-7762]])
    p.stand(x,z,7.8+2.64*Math.cos(.75*z))
}

export function millwoodEnd(g){
  const p=estatePlanting(g,[longHanboroughRoads])
  millwoodLand(g,p)
  swan()
  cottages()
  farm(p)
  rickyard(p)
  p.finish()
}
