import {run,face,pi,sides,groundLevel,gradedSill} from '../../architecture/range.js'
import {segmentedCoping} from '../../architecture/masonry/jointedStone.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {stone,dress,green,timber} from './asthallFabric.js'

// POX0163154, 57 (1904). Upright limestone on the thin courses of
// the garden wall. Reserve the individually jointed crests for short
// runs at eye level. Long field walls keep the same battered section.
export function wall(pts,h=1.05,caps=false){
  for(let i=1;i<pts.length;i++){
    const f=run(...pts[i-1],...pts[i])
    const n=Math.ceil(f.w/3.5),w=f.w/n
    const bed=[]
    for(let j=0;j<=n;j++){
      const x=j*w-f.w/2,y=groundLevel(f,x,0)+h
      bed.push([x,y-.029,0])
      if(!j)continue
      const a=bed[j-1][1]+.029,u=x-w/2,v=(a+y)/2
      const angle=Math.atan2(y-a,w),length=Math.hypot(y-a,w)+.027
      f.box(u,v-(h+.76)/2,0,length,h+.76,.432,stone,0,angle)
      f.box(u,v-.173,0,length,.112,.457,dress,0,angle)
      if(!caps){
        f.box(u,v+.044,0,length,.148,.476,stone,0,angle)
        f.box(u,v+.145,0,length,.08,.361,dress,0,angle)
      }
    }
    f.obstacle(0,0,f.w,.456)
    if(caps)segmentedCoping(f,{path:bed,range:115,span:.209,joint:.017,
      section:[[-.236,0],[.236,0],[.176,.159],[.039,.258],[-.138,.214]]})
  }
}

// Endpoints are centres of hanging and shutting posts. Hinge at left,
// leaf folded into the plot, backstay rising from the bottom strap.
export function gate(a,b,{height=1.21,picket=false,piers=false,reverse=false}={}){
  const f=run(...a,...b),w=f.w,p=piers?.49:.17,h=height
  for(const k of sides){
    const x=k*w/2,y=groundLevel(f,x,0)
    f.box(x,y+h/2-.144,0,p,h+.54,p,piers?stone:timber)
    if(piers){
      f.box(x,y+h+.18,0,.597,.129,.597,dress)
      f.box(x,y+h+.28,0,.5,.104,.5,stone)
    }
    f.obstacle(x,0,p,p)
  }
  const z=reverse?1:-1,len=w-p-.058
  const leaf=face(f,-len/2,0,-z*pi/2)
  const sill=gradedSill(leaf,len/2,len,.055,0)
  const paint=picket?green:timber
  for(const x of [.051,len-.051])leaf.box(x,sill+h/2,0,.102,h,.117,paint)
  for(let j=0;j<(picket?2:5);j++)
    leaf.box(len/2,sill+.135+j*(h-.247)/(picket?1:4),0,len,.088,.062,paint)
  leaf.beam(.08,sill+.145,-.065,len-.085,sill+h-.109,-.065,.073,paint)
  if(picket){
    const n=Math.ceil(len/.122)
    for(let j=1;j<n;j++)leaf.box(len*j/n,sill+h/2,.055,.074,h-.05,.039,paint)
  }
  for(const y of [.135,h-.112]){
    leaf.box(.19,sill+y,.079,.47,.059,.038,'#393830')
    leaf.cyl(-.043,sill+y,.079,.036,.036,.172,'#393830',7)
  }
  leaf.obstacle(len/2,0,len,.16)
  parcel([f.survey(-w*.58,1.34),f.survey(w*.58,1.34),f.survey(w*.44,-1.87),f.survey(-w*.44,-1.87)],gravel)
}

// St Nicholas, plot 59. The garden gate is offset from the line to
// the porch. POX0179872 shows the two lifts at the water's edge,
// and POX0179772 the open pasture gate beyond the boat house.
export function precinct(){
  wall([[-22312,-4907.52],[-22311,-4887],[-22302,-4869],[-22286,-4852],
    [-22280,-4858],[-22271,-4873],[-22266.5,-4886],[-22265.53,-4891.61]],.91,true)
  gate([-22265.53,-4891.61],[-22265.07,-4894.19],{piers:true,height:1.14})
  wall([[-22265.07,-4894.19],[-22265,-4896],[-22269,-4913],[-22275,-4923],[-22290,-4936],
    [-22312.5,-4915.5],[-22312.2,-4910.08]],1.03,true)
  gate([-22312.2,-4910.08],[-22312,-4907.52],{piers:true,height:1.05})
  path([[-22265.3,-4892.9],[-22260,-4895]],1.67)
  wall([[-22345,-4926],[-22344,-4868],[-22352,-4842],[-22351,-4823],[-22326,-4812],
    [-22322.81,-4809.84]],1.29)
  // Set the carriage and cart entrances back from the sweep of the lane.
  gate([-22322.81,-4809.84],[-22319.15,-4808.27],{height:1.31})
  wall([[-22319.15,-4808.27],[-22316,-4807.32],[-22309.1,-4804.16],[-22308.1,-4802.02]],1.26,true)
  gate([-22303.84,-4800.21],[-22308.1,-4802.02],{piers:true,height:1.73,reverse:true})
  wall([[-22303.84,-4800.21],[-22302.3,-4801.3],[-22299,-4800.92],[-22286,-4852]],1.16)
  path([[-22304,-4797],[-22306,-4801]],4.66)
  wall([[-22340,-4980],[-22322,-4970],[-22309,-4962.47]],.44)
  wall([[-22303.4,-4959],[-22294.46,-4951.66],[-22288.1,-4945.7]],.51)
  // The lower sill is on the bank, above the modelled water.
  wall([[-22279.3,-4938.67],[-22268.86,-4930.05],[-22260.77,-4926.99]],.54)
  gate([-22278.81,-4932.21],[-22275.31,-4934.77],{height:1.07})
}

export function villageWalls(){
  wall([[-22282,-4831],[-22245,-4820],[-22220,-4812],[-22211,-4840],[-22209,-4850]],1.01)
  wall([[-22282,-4831],[-22277,-4845],[-22275,-4846]],1.16,true)
  gate([-22275,-4846],[-22273.41,-4849.76],{piers:true,reverse:true})
  wall([[-22273.41,-4849.76],[-22269,-4859],[-22265,-4866],[-22259,-4876],[-22256,-4878],
    [-22243,-4869],[-22239,-4867]],1.02,true)
  wall([[-22215,-4862],[-22211,-4868],[-22210,-4881],[-22230,-4885]],1.08)
  wall([[-22189,-4849.9],[-22187,-4857],[-22184,-4869],[-22172,-4866],[-22167,-4847]],1.09)
  wall([[-22165.1,-4845.5],[-22161.5,-4866],[-22157,-4866]],1.2,true)
  wall([[-22159,-4886],[-22146,-4881],[-22139,-4880],[-22139,-4870]],.92)
  wall([[-22130,-4869],[-22113,-4871],[-22114,-4882]],1.15)
  wall([[-22099,-4847],[-22099,-4865],[-22097,-4877]],1.01)
  wall([[-22157,-4796],[-22162,-4770],[-22159,-4761],[-22155,-4759]],1.28)
  wall([[-22138,-4790],[-22138,-4803],[-22136,-4807]],1.01,true)
  wall([[-22138,-4790],[-22125,-4791],[-22109,-4802],[-22075,-4823],[-22069,-4827],[-22076,-4845]],.96)
  wall([[-22066,-4845],[-22061,-4830],[-22015,-4853],[-22024,-4887]],.91)
  wall([[-22389,-4840],[-22364,-4829],[-22351,-4823]],1.14)
  wall([[-22358,-4818],[-22339,-4810],[-22310,-4796],[-22302,-4789],[-22287,-4770]],1.03)
  wall([[-22294,-4794],[-22276,-4776],[-22249,-4751],[-22206,-4711]],.93)
}

// Dry field entrances and the two meadow turns. Opening widths and
// closing arrangements are estimates, and the apron follows the slope.
export function fieldEntries(){
  for(const [a,b,c,d,w,reverse] of [
    [[-23270,-4644],[-23277.83,-4622.46],[-23279.07,-4618.22],[-23284,-4596],3.26],
    [[-22190,-4624],[-22190,-4600],[-22190,-4596],[-22192,-4576],3.42],
    [[-22169,-4413],[-22169,-4436],[-22169,-4440.4],[-22171,-4463],3.28],
    [[-22105,-4097],[-22116,-4137],[-22117,-4141],[-22126,-4168],2.89],
    [[-22024,-4901],[-22011,-4900.45],[-22006.93,-4900.58],[-21963,-4904.5],3.09],
    [[-21965,-5238],[-21964,-5255.42],[-21964,-5259.36],[-21967,-5271],2],
    [[-22164,-4704],[-22176,-4673.7],[-22174,-4670.16],[-22171,-4642],3.24],
    [[-21066.2,-4183.87],[-21063.7,-4193.19],[-21063.22,-4197.09],[-21061,-4210],2.91,true],
    [[-21063,-4224],[-21066,-4277],[-21066.2,-4279.9],[-21066.7,-4281.6],2.1,true]
  ]){
    wall([a,b],.89)
    wall([c,d],.91)
    gate(b,c,{height:1.08,reverse})
    const f=run(...b,...c)
    path([f.survey(0,4.41),f.survey(0,0),f.survey(.36,-3.06)],w)
  }
  // Two stone treads let a walker step up from the bank beside
  // the folded gate without obstructing the line of the field path.
  for(const [a,b] of [[[-21964,-5259.36],[-21967,-5271]],[[-22006.93,-4900.58],[-21963,-4904.5]]]){
    const f=run(...a,...b)
    for(let i=0;i<2;i++){
      const x=1+i*.37-f.w/2,y=groundLevel(f,x,0)+.277+i*.28
      f.box(x,y,0,.421,.11,1.04,dress)
    }
  }
}
