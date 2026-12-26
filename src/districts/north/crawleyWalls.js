import {run,face,sides,groundLevel,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {segmentedCoping} from '../../architecture/masonry/jointedStone.js'
import {broadleaf} from '../../landscape/trees.js'
import {path,parcel,oval,gravel,clay,lawn} from '../../landscape/cover.js'
import {millGarden} from './crawleyMillPlots.js'

// SP3311–3412. Stone enclosures along the lanes in VCH XIV fig.60.
// Take the lines and breaks from the OS, not the twentieth-century
// driveways. Wall or fence at back boundaries, heights and gate types
// are local choices. Lower, single weathering at the top of the hill.
const limestone=material('rubble','#b5a78b'),bed=material('rubble','#a29477')
const dress=material('ashlar','#ccbc9e'),oak='#796146',iron='#443c30'
const bare={colour:'#9c835e',height:.009,priority:21}
const greensward={colour:'#889249',height:.14,priority:4}

function wall(points,h=1.04,caps=false){
  for(let j=1;j<points.length;j++){
    const f=run(...points[j-1],...points[j])
    const count=Math.ceil(f.w/3.8),w=f.w/count
    const top=Array.from({length:count+1},(_,i)=>{
      const x=i*w-f.w/2
      return [x,groundLevel(f,x,0)+h,0]
    })
    for(let i=0;i<count;i++){
      const [x,y]=top[i],dy=top[i+1][1]-y,t=Math.atan2(dy,w)
      const length=Math.hypot(w,dy),u=x+w/2,v=y+dy/2
      f.box(u,v-(h+.64)/2,0,length+.049,h+.66,.416,limestone,0,t)
      f.box(u,v-h+.052,0,length+.047,.39,.47,bed,0,t)
      if(!caps)f.box(u,v+.056,0,length+.039,.139,.482,dress,0,t)
    }
    if(caps)segmentedCoping(f,{path:top,span:.43,range:185,
      section:[[-.25,0],[.25,0],[.232,.092],[.097,.191],[-.114,.19],[-.25,.094]]})
    f.obstacle(0,0,f.w,.43)
  }
}

// The heels carry the hanging weight. Turn the leaf into the yard,
// with the bottom rail above the higher end of the sweep.
function gate(a,b,A,B,inward,stone=true){
  const f=run(a,b,A,B),w=f.w,r=stone?.241:.121
  for(const k of sides){
    const x=k*w/2,y=groundLevel(f,x,0)
    f.box(x,y+.47,0,2*r,1.79,2*r,stone?limestone:oak)
    f.obstacle(x,0,2*r,2*r)
    if(stone){
      f.box(x,y+1.34,0,.61,.117,.61,dress)
      f.box(x,y+1.429,0,.472,.079,.472,dress)
    }
    for(const l of [.33,1.09])f.box(x-k*r,y+l,0,.128,.092,.092,iron)
  }
  const span=w-2*r-.12
  const leaf=face(f,-w/2+r+.087,0,-inward*pi/2)
  const y=Math.max(groundLevel(leaf,0,0),groundLevel(leaf,span,0))
  for(const x of [0,span])leaf.box(x,y+.696,0,.127,1.08,.097,oak)
  for(const v of [.25,.43,.64,.856,1.128])leaf.box(span/2,y+v,0,span,.085,.063,oak)
  leaf.beam(0,y+.25,.069,span,y+1.13,.069,.073,oak)
  for(const l of [.33,1.09])leaf.box(.169,y+l,-.065,.55,.056,.034,iron)
  leaf.obstacle(span/2,0,span,.127)
  oval((a+A)/2,(b+B)/2,w*.52,2.2,Math.atan2(B-b,A-a),bare)
}

function stile(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    const x=k*.84,y=groundLevel(f,x,0)
    f.box(x,y+.49,0,.141,k<0?1.94:1.47,.16,oak)
    f.obstacle(x,0,.141,.16)
    for(const v of [.42,.91])f.box(k*1.547,y+v,0,1.34,.095,.081,oak)
    const z=k*.208
    f.box(k*1.21,y+.301,z,.62,.103,.43,oak)
    f.box(k*1.36,y+.056,z,.129,.51,.14,oak)
  }
  path([f.survey(0,-2.49),f.survey(0,2.49)],1.42,bare)
}

function hill(g){
  // Plots 71, 72. The BM is on the lane side of the chapel.
  // VCH XIV pp.188–90: keep the burial ground inside its pre-1910
  // boundary. Uninscribed markers, number and positions conjectural.
  wall([[-17122.9,-5666.8],[-17124.9,-5661],[-17124.8,-5651.3]],.89,true)
  wall([[-17124.7,-5649.2],[-17124.5,-5643],[-17116.4,-5639.7],[-17105,-5661.3]],.92)
  const close=[[-17124,-5666],[-17106,-5660],[-17116,-5640],[-17124,-5644]]
  parcel(close,lawn)
  path([[-17128,-5650],[-17124.7,-5650.2],[-17120.34,-5651.66],[-17119.33,-5654.17]],1.53)
  path([[-17120.34,-5651.66],[-17113.2,-5648.8],[-17108.3,-5655.4]],1.03,clay)
  for(const [x,z,n] of [[-17122,-5646,4],[-17119,-5647.1,3],[-17113,-5651.8,3]]){
    const f=run(x,z,x+1.79*n,z+.74*n)
    for(let i=0;i<n;i++){
      const u=(i+.5)*f.w/n-f.w/2,y=groundLevel(f,u,0),h=i===1?.65:.82
      f.box(u,y+.09,0,.67,.243,.36,bed)
      f.box(u,y+h/2,0,.52,h,.116,dress)
      if(i!==1)f.cyl(u,y+h-.045,0,.252,.252,.116,dress,12,0,pi/2)
    }
  }

  wall([[-17168,-5703],[-17169,-5706],[-17175,-5706],[-17176,-5701]],1.15)
  wall([[-17166,-5669.9],[-17156.1,-5672.5]],1.03,true)
  gate(-17156.1,-5672.5,-17152,-5674,1)
  wall([[-17152,-5674],[-17144,-5677]],1.03,true)
  wall([[-17174,-5669.5],[-17196,-5670],[-17203,-5669]],1.31)
  wall([[-17211,-5694],[-17212,-5684],[-17206,-5668]],1.24)
  parcel([[-17207,-5694],[-17175,-5695],[-17174,-5670],[-17203,-5670]],clay)
  parcel([[-17169,-5664],[-17133,-5674],[-17132,-5641],[-17169,-5641]],greensward)
  path([[-17152,-5689],[-17154,-5673],[-17154,-5667],[-17171,-5666]],2.83)
  path([[-17164,-5703],[-17175,-5698],[-17178,-5687],[-17196,-5685]],3.41)
  wall([[-17188,-5547],[-17185,-5549],[-17181,-5549]],1)
  wall([[-17154,-5554],[-17128,-5548],[-17112,-5543],[-17114,-5523],[-17134,-5524]],.91)
  wall([[-17131,-5608],[-17099,-5596],[-17102,-5586]],1.04)
  path([[-17177,-5546],[-17176,-5539],[-17173,-5534],[-17160,-5535],[-17152,-5540],[-17143,-5541]],2.49,clay)
  millGarden(-17131,-5527,-17130,-5539,7)
  for(const p of [[-17142,-5663,7.4],[-17165,-5659,5.9],[-17162,-5647,5.3],[-17143,-5648,6.5]])
    broadleaf(g,...p,true)
}

function farms(){
  // 74 and 75 behind The College. Keep a narrow passage along the
  // backs to the two distinct hatches at the end of the garden.
  wall([[-16944,-5650],[-16941.9,-5646],[-16941.4,-5638]],.97)
  wall([[-16941.3,-5670],[-16973,-5674],[-16984,-5650]],1.13)
  wall([[-16932.1,-5638],[-16931.1,-5622],[-16932.3,-5621],[-16954,-5618]],1.02,true)
  wall([[-16954,-5618],[-16954,-5589]],1.19)
  millGarden(-16945,-5646,-16945,-5626,4)
  path([[-16927,-5619],[-16934,-5617.5],[-16947,-5614],[-16946,-5599]],1.86,clay)

  // Fold 83. The dotted circuit passes both sides of the spring.
  // Its hollow is damp turf with a stone lip, no new water plane.
  const ring=[[-16879,-5543],[-16883,-5551],[-16881,-5568],[-16876,-5578],
    [-16867,-5584],[-16859,-5581],[-16856,-5567],[-16860,-5554],[-16874,-5544],[-16879,-5543]]
  parcel([[-16891,-5541],[-16899,-5555],[-16875,-5588],[-16844,-5579],[-16842,-5555]],greensward)
  path(ring,1.39,clay)
  path([[-16838,-5548],[-16841,-5560],[-16843,-5582],[-16859,-5586],[-16870,-5587],[-16885,-5589]],3.14)
  path([[-16843,-5564],[-16853,-5561],[-16857,-5561]],1.35)
  wall([[-16843,-5551.2],[-16844,-5557],[-16846,-5589],[-16853.5,-5590.4]],1.04,true)
  wall([[-16868,-5590],[-16883,-5593]],1.32)
  wall([[-16887,-5590],[-16892,-5577],[-16899,-5570]],1.17)
  wall([[-16894,-5558.5],[-16885,-5547],[-16883,-5539.9]],.96,true)
  const spring=run(-16854,-5561,-16850,-5561)
  oval(-16852,-5561,2.04,1.81,0,{colour:'#627144',height:.26,priority:8})
  for(let i=0;i<13;i++){
    const a=pi*(.23+i*.119),x=Math.cos(a)*1.25,z=Math.sin(a)*1.25
    spring.box(x,groundLevel(spring,x,z)+.146,z,.51,.44,.317,bed,-a-pi/2)
  }

  // Lamb backs and the route down to Farm Lane between 81 and 82.
  parcel([[-16962,-5572],[-16946,-5574],[-16931,-5565],[-16938,-5553],[-16965,-5564]],clay)
  path([[-16913,-5561],[-16923,-5556],[-16934,-5561],[-16938,-5563],[-16942,-5566],[-16951,-5569]],2.42)
  path([[-16936,-5562],[-16940,-5549],[-16946,-5533],[-16950,-5515]],2.04,clay)
  wall([[-16914.4,-5553],[-16928,-5546],[-16939,-5550]],1.09,true)
  wall([[-16914,-5523],[-16933,-5521],[-16942,-5520]],1.11,true)
  wall([[-16953,-5519],[-16977,-5516.5],[-17009,-5512.5]],1.16,true)
  wall([[-16968,-5559],[-16973,-5542],[-16980,-5517]],1.28)
  millGarden(-16965,-5539,-16952,-5538,6)

  // 94. Leave the view across the east side of Manor Farm open.
  wall([[-16982,-5508.5],[-16987,-5508],[-17006,-5505]],1.06,true)
  wall([[-16981,-5479],[-17008,-5487],[-17007,-5504]],1.26)
  wall([[-16973,-5460],[-16981,-5454],[-17006,-5459],[-17008,-5483]],1.02)
  wall([[-16951,-5470],[-16960,-5444],[-16976,-5456]],1.03)
  wall([[-16950,-5509.6],[-16946,-5509.6]],1.14,true)
  gate(-16954.8,-5509.2,-16950,-5509.6,1)
  parcel([[-16974,-5504],[-16949,-5506],[-16945,-5476],[-16974,-5482]],clay)
  path([[-16952,-5515],[-16952,-5507],[-16953,-5496],[-16959,-5483],[-16961,-5477]],3.12)
  parcel([[-17056,-5505],[-17008,-5496],[-17010,-5486],[-16981,-5478],[-16974,-5452],[-17061,-5458]],greensward)
}

function lanes(g){
  // 95, Foxburrow Lane. The short south return divides the two
  // yards. South of this group the footpath crosses an open croft.
  wall([[-16877,-5531.9],[-16871,-5534.1],[-16865,-5535.9]],.96,true)
  wall([[-16861,-5537],[-16857,-5538.7],[-16856,-5533]],.94)
  wall([[-16840,-5531],[-16836,-5520],[-16852,-5509]],1.07)
  wall([[-16858,-5505],[-16887.5,-5483.5],[-16890,-5494]],1.01)
  wall([[-16892,-5500],[-16892,-5507],[-16890,-5520]],.98,true)
  path([[-16861,-5542],[-16863,-5534],[-16870,-5524],[-16867,-5518],[-16858,-5517]],2.57)
  path([[-16840,-5548],[-16839,-5542],[-16838,-5533]],1.82,clay)
  wall([[-16883,-5483],[-16823,-5523],[-16809,-5525]],.86)
  for(const p of [[-16882,-5479,7],[-16880,-5464,9.37],[-16879,-5447,10.1],
    [-16878,-5434,8.8],[-16877,-5419,8.7]])broadleaf(g,...p)

  // Plot 98, narrow gardens under the Dry Lane row. The cottages
  // shoulder one another at the front and open on individual strips.
  wall([[-16912,-5478],[-16916,-5472]],.72)
  wall([[-16895,-5467],[-16891,-5447],[-16890,-5424],[-16896,-5415]],1.06,true)
  wall([[-16911,-5451],[-16892,-5447]],.92)
  wall([[-16924,-5439],[-16918,-5435],[-16910,-5448]],.76)
  wall([[-16936,-5428],[-16936,-5401],[-16931,-5395],[-16911,-5385]],1.05)
  wall([[-16941,-5436],[-16946,-5428]],.79)
  path([[-16939,-5427],[-16930,-5421],[-16910,-5408],[-16901,-5408]],1.69,clay)
  path([[-16885,-5420],[-16894,-5418],[-16902,-5426],[-16912,-5431]],1.78)
  millGarden(-16922,-5439,-16917,-5446,3)
  millGarden(-16908,-5444,-16896,-5441,6)
  millGarden(-16934,-5417,-16917,-5406,4)
  wall([[-16932,-5506],[-16934,-5501],[-16909,-5501],[-16907,-5507]],1.04)
  path([[-16920,-5518],[-16920,-5507],[-16923,-5495]],1.49,clay)

  // The narrow ground opposite 131 runs back to the three
  // outbuildings on the edge of the old pit. Keep the fork open.
  wall([[-16697,-5590],[-16696,-5574],[-16672,-5577],[-16659,-5576],[-16639,-5565]],.94)
  wall([[-16608,-5575],[-16624,-5541],[-16639,-5524]],1.06)
  path([[-16690,-5607],[-16691,-5597],[-16687,-5591],[-16679,-5588]],2.8)
  path([[-16654,-5599],[-16657,-5594],[-16639,-5585],[-16632,-5583]],2.28,clay)
  path([[-16617,-5584],[-16632,-5552],[-16647,-5525],[-16659,-5503]],2.67,clay)
  millGarden(-16597,-5551,-16589,-5568,4)

  // Raking returns to the bridge. Leave the upstream view to
  // the white cloths on 107 and the low pasture opposite open.
  wall([[-17023,-5307],[-17031.83,-5291.2]],.91,true)
  wall([[-17016,-5305.6],[-17026.07,-5288.3]],.93,true)
  wall([[-17048.81,-5257.23],[-17055.5,-5245.6],[-17069,-5244]],.92,true)
  wall([[-17043.2,-5254.4],[-17046.4,-5246],[-17052.5,-5234.3]],.93,true)
  wall([[-17061.6,-5234.8],[-17067,-5235.1],[-17073.8,-5235.3]],1.11)
  wall([[-17076,-5235.4],[-17104,-5234.9]],1.11)
}

// SP3410, 205. The hard division between the two open pens
// dies into the short west range. Keep the middle gateway clear.
function apley(){
  wall([[-16644,-4186],[-16644,-4167],[-16628,-4166]],1.19)
  wall([[-16644,-4167],[-16643,-4143],[-16629.6,-4142.63]],1.11)
  wall([[-16622,-4165.5],[-16601.5,-4161.7],[-16599.4,-4170.5]],1.08)
  wall([[-16601.5,-4161.7],[-16602.1,-4140]],1.06)
  wall([[-16616,-4135],[-16603,-4134]],1.03)
  gate(-16622,-4165.5,-16628,-4166,-1,false)
  // A separate W lies inside the pumping-station boundary.
  wall([[-16582.5,-4063],[-16567.1,-4066.4],[-16561.3,-4040],
    [-16576.9,-4036.74],[-16580.1,-4052]],.95)
  const well=run(-16576,-4056.8,-16572,-4056.8)
  well.cyl(0,.25,0,1.41,1.43,1.43,limestone,16)
  well.cyl(0,.981,0,1.51,1.51,.17,dress,16)
  well.cyl(0,1.08,0,1.17,1.17,.054,iron,16)
  well.obstacle(0,0,2.91,2.91)
}

export function crawleyWalls(g){
  apley()
  hill(g)
  farms()
  lanes(g)
  // Align the field entrances with the breaks in the thorn on
  // 90 and 26. Gates drawn back along the headland for cart access.
  gate(-16459.8,-4954.4,-16462,-4950,-1,false)
  path([[-16469.9,-4955],[-16460.9,-4952.2],[-16455,-4950]],2.8,bare)
  gate(-16496,-4403,-16495.8,-4398,-1,false)
  path([[-16498,-4386],[-16499,-4395],[-16502,-4401],[-16496,-4400.5],[-16490,-4400]],2.41,bare)
  // Splay on the Witney side of Bury Croft. Its orchard and the
  // pens off this drive belong to buryCroft.
  wall([[-16284.6,-4844.1],[-16292,-4839],[-16310,-4824]],.93)
  wall([[-16281,-4838.8],[-16286,-4835],[-16295,-4827]],.88)
  gate(-16292,-4839,-16289,-4835.3,1)
  stile(-17276,-5490,-17272,-5490)
  stile(-17131.21,-5686.08,-17128.79,-5682.89)
  stile(-17290,-4654.6,-17287.1,-4657.4)
  stile(-16883,-4207,-16879,-4210)
}
