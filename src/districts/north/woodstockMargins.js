import {farmlandV2} from '../../landscape/v2/parcels.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {parcel,path} from '../../landscape/cover.js'
import {woodstockBelts} from '../../survey/woodstockApproach.js'
import {estatePlanting} from './blenheimWoods.js'

// OS 25-inch Woodstock mosaic, 1912. The double dotted line across
// the open ground from Bladon turn is labelled Foot Path.
const thrupp=[[-5106,-9146],[-5092,-9155],[-5080,-9158],[-4487,-9018],
  [-4201,-8958],[-4019,-8933],[-3872,-8928],[-3804,-8900],[-3622,-8893]]

// The other arm of the fork runs between two continuous boundaries.
// Follow their centre to the double line turning in to Campsfield Farm.
// The gravel width and wheel marks at the yard are inferred.
const lane=[thrupp[0],[-5089,-9167],[-4891,-9453],[-4698,-9738],[-4504,-9989],[-4477,-10021]]
const farmTurn=[lane.at(-1),[-4409,-10006],[-4404,-9985]]

// Woodstock OS SP 45–47 14–16. Open ground on both sides of Campsfield,
// before the airfield. Land use, direction of tillage and growth inferred.
// Hedge runs and standards follow the shared traces in woodstockApproach.
const outerFields=[
  {id:'Hensington 26',use:'pasture',points:[[-5770,-9697],[-5729,-9693],
    [-5719,-9769],[-5571,-9774],[-5570,-9524]]},
  {id:'Hensington 25',use:'hay',points:[[-5571,-9774],[-5460,-9776],
    [-5462,-9656],[-5467,-9549],[-5498,-9470],[-5570,-9524]]},
  {id:'Campsfield 12 west',use:'arable',edge:8,points:[[-5429,-9945],[-5263,-9879],
    [-5225,-9990],[-5071,-9998],[-4866,-9900],[-4672,-9890],[-4646,-9853],
    [-4738,-9725],[-5123,-9180],[-5490,-9460],[-5467,-9549],[-5462,-9656],[-5457,-9780]]},
  {id:'Campsfield 12 east',use:'hay',points:[[-4593,-9856],[-4344,-9786],[-4401,-9519],[-4710,-9663]]},
  {id:'Campsfield 11',use:'arable',edge:3,points:[[-4710,-9663],[-4401,-9519],[-4439,-9311],
    [-4487,-9018],[-5080,-9158],[-4883,-9448]]},
  {id:'Campsfield 19',use:'arable',points:[[-5080,-9158],[-4487,-9018],
    [-4540,-8844],[-4595,-8776],[-4870,-8959]]},
  {id:'Campsfield 28',use:'pasture',points:[[-4580,-8744],[-4477,-8863],[-4010,-8817],
    [-3929,-8493],[-4201,-8451],[-4210,-8550],[-4361,-8532],[-4378,-8627],[-4439,-8714]]},
  {id:'Campsfield 34',use:'hay',points:[[-4366,-8420],[-4295,-8438],[-4241,-8230]]},
  {id:'Thrupp lane',use:'pasture',points:[[-4295,-8438],[-4201,-8451],
    [-4147,-8460],[-4122,-8409],[-4083,-8255],[-4210,-8211]]},
  {id:'Begbroke 44',use:'arable',edge:5,points:[[-4212,-8176],[-4067,-8236],[-3892,-8271],
    [-3870,-8275],[-3825,-8222],[-3760,-8042],[-3689,-7900],[-3985,-7835],[-4134,-8052],[-4178,-8150]]},
  {id:'Begbroke 46',use:'hay',points:[[-3985,-7835],[-3689,-7900],[-3656,-7512],
    [-3810,-7509],[-3929,-7495],[-3961,-7608],[-3989,-7683]]},
  {id:'Bladon 7',use:'arable',edge:3,points:[[-5450,-9078],[-5300,-9102],[-5127,-9130],
    [-5089,-9118],[-4883,-8941],[-4625,-8753],[-4724,-8616],[-4799,-8570],
    [-4907,-8511],[-4917,-8449],[-5150,-8654],[-5270,-8785],[-5358,-8878]]},
  {id:'Bladon 10',use:'pasture',points:[[-5625,-8800],[-5605,-8766],[-5455,-8744],
    [-5268,-8778],[-5048,-8577],[-5272,-8560],[-5476,-8524],[-5729,-8610],[-5692,-8744]]},
  {id:'Bladon 20',use:'hay',points:[[-5554,-8316],[-5416,-8339],[-5380,-8319],
    [-5304,-8323],[-5279,-8291],[-5254,-8214],[-5596,-8214]]},
  {id:'Bladon 32',use:'arable',edge:3,points:[[-5304,-8323],[-5185,-8340],[-4956,-8417],
    [-4701,-8115],[-5191,-8067],[-5254,-8214],[-5279,-8291]]},
  {id:'Bladon 53',use:'arable',edge:0,points:[[-5596,-8214],[-5254,-8214],[-5191,-8067],[-5164,-7919],
    [-5472,-7873],[-5532,-7858],[-5660,-7903],[-5740,-8005],[-5713,-8042],[-5662,-8120]]},
  {id:'Bladon 90',use:'pasture',points:[[-5191,-8067],[-4701,-8115],[-4657,-8113],
    [-4621,-8038],[-4526,-7938],[-4500,-7931],[-4501,-7847],[-4916,-7853],[-5043,-7808],[-5123,-7959]]}
]

// Bladon 25-inch inset SP 44 14. Orchard 15b is a narrow slanting strip,
// clear of both cottages and pit. The double dotted lines divide the
// allotments into working blocks. Individual beds and rotations are choices.
const orchard=[[-6004,-8524],[-5988,-8537],[-5905,-8597],[-5887,-8572],[-5966,-8515]]
const head=[[-6101,-8415],[-6019,-8391],[-5944,-8370],[-5898,-8366],[-5796,-8357],[-5725,-8349]]
const top=[[-6036,-8532],[-5973,-8514],[-5860,-8482],[-5764,-8455],[-5708,-8437]]
const withy=[[-5839,-8057],[-5804,-8109],[-5769,-8091],[-5733,-8140],[-5686,-8111],
  [-5711,-8077],[-5744,-8026],[-5777,-8029],[-5805,-8040]]
// The higher F.P. passes through 88, 4 and 5 on the Begbroke inset.
// The double dotted line ends at the western corner of the church fields.
const spur=[[-5800,-7926],[-5790,-7936],[-5779,-7933],[-5670,-7897],
  [-5540,-7857],[-5450,-7838],[-5220,-7783],[-4900,-7725],[-4650,-7643],
  [-4578,-7612],[-4464,-7557],[-4373,-7509],[-4339,-7494],[-4233,-7441]]

const village=[
  {id:'15b',use:'orchard',points:orchard},
  {id:'19 west',use:'pasture',points:[head[0],[-6041,-8533],top[1],head[1]]},
  {id:'19 middle',use:'pasture',points:[head[1],top[1],top[2],head[3],head[2]]},
  {id:'19 east',use:'pasture',points:[head[3],top[2],top[3],head[4]]},
  {id:'19 end',use:'arable',points:[head[4],top[3],top[4],[-5742,-8349]]},
  {id:'21',use:'hay',points:[[-5787,-8352],[-5554,-8316],[-5596,-8214],[-5662,-8120],
    [-5713,-8042],[-5740,-8005],[-5744,-8026],[-5711,-8077],[-5686,-8111],
    [-5733,-8140],[-5769,-8091],[-5804,-8109]]},
  {id:'22',use:'wood',points:withy},
  {id:'23',use:'pasture',points:[[-5975,-8255],[-5943,-8367],[-5787,-8352],
    [-5804,-8109],[-5839,-8057],[-5937,-8126],[-5899,-8228]]},
  {id:'52',use:'pasture',points:[[-5976,-8133],[-5937,-8126],[-5839,-8057],[-5805,-8040],
    [-5777,-8029],[-5744,-8026],[-5790,-7936],[-5863,-7957],[-5848,-7980],[-5973,-8089]]}
]
const paths=[
  {points:[[-6152,-8440],[-6136,-8424],[-6123,-8414],head[0]],width:1.58},
  {points:head,width:2.4},{points:top,width:2.15},
  {points:[top[1],head[1]],width:2.55},{points:[top[2],head[3]],width:2.4},
  {points:[top[3],head[4]],width:2.1},{points:spur,width:1.35},
  {points:[[-5740,-8005],[-5754,-7978],[-5772,-7954],[-5790,-7936]],width:2.91},
  {points:[[-5605,-8766],[-5455,-8744],[-5268,-8778]],width:1.42}
]

// Field gates set back from the dotted headland. Keep the longer southern
// side of 19 a single managed edge, with no cross hedge through the beds.
const boundaries=[
  {id:'19',kind:'hedge',management:'trimmed',height:1.08,brush:1,
    points:[[-6088,-8407],[-6020,-8387],[-5943,-8367],[-5787,-8352],[-5554,-8316]],
    gaps:[[69,4.2],[293,4.7]]},
  {id:'21',kind:'hedge',management:'laid',brush:1,points:[[-5787,-8352],[-5804,-8109]],gaps:[[205,4.6]]},
  {id:'23',kind:'hedge',management:'overgrown',brush:-1,
    points:[[-5975,-8255],[-5899,-8228],[-5937,-8126],[-5839,-8057]],gaps:[[207,4.5]]},
  {id:'52',kind:'hedge',management:'laid',brush:1,
    points:[[-5839,-8057],[-5805,-8040],[-5777,-8029],[-5744,-8026],[-5754,-8008],[-5765,-7978],
      [-5780,-7956],[-5787,-7942]],gaps:[[148,4.7]]}
]

// Run the holdings in from the two access paths. The lower strip tapers
// toward the pits. Infer the shorter working lengths inside the large
// labelled plot and leave grass balks between neighbours.
function allotments(nw,ne,sw,se,widths){
  const towards=([a,b],[x,z],t)=>[a+t*(x-a),b+t*(z-b)]
  const span=widths.reduce((sum,w)=>sum+w)
  const at=(u,v)=>towards(towards(nw,ne,u/span),towards(sw,se,u/span),v)
  let offset=0
  for(const [i,width] of widths.entries()){
    const l=offset+.68,r=offset+width-.68
    const split=i<4?.37:.54
    for(const [start,end,use] of [
      [.045,split-.008,i===2||i===6?'plough':i%3?'arable':'stubble'],
      [split+.008,.961,i===3||i===8?'hay':i%4?'arable':'plough']
    ])workedField({
      points:[at(l,start),at(r,start),at(r,end),at(l,end)],
      use,edge:1,head:1.2,pitch:1.68,priority:2
    })
    offset+=width
  }
}

export function woodstockMargins(g){
  path(lane,5.1,{colour:'#ae9e7e',height:0,priority:16})
  farmlandV2(g,{parcels:outerFields,paths:[{points:thrupp,width:1.25},{points:farmTurn,width:3.1}],
    cropAngle:.23})
  for(const [,points] of woodstockBelts)parcel(points,{colour:'#686d43',height:.13,priority:3})
  farmlandV2(g,{parcels:village,paths,boundaries,cropAngle:-1.27})
  allotments(top[1],top[2],head[1],head[3],[10,10,13,11,11,17,12,13,9,13])
  allotments(top[2],top[3],head[3],head[4],[14,10,12,12,16,10,11,13])
  const planting=estatePlanting(g)
  for(const {points,width} of paths)planting.reserve(points,width)
  for(const [a,b,h] of [
    [-5985,-8532,5.2],[-5975,-8519,4.4],[-5971,-8543,4.6],[-5959,-8529,4.7],
    [-5953,-8552,5.5],[-5943,-8540,4.1],[-5936,-8566,5.3],[-5925,-8554,6.1],
    [-5920,-8579,4.9],[-5907,-8566,4.8],[-5905,-8589,5.4]
  ])planting.stand(a,b,h,false,4,true,'orchard')
  // Mixed timber fills the notched outline of Withy Clump. On the
  // separate sliver above the track the inset marks conifers and a
  // single broadleaf. The thorn rising beside the gap is conjectural.
  for(const [a,b,h,species] of [
    [-5752,-8007,14,'pine'],[-5747,-8015,17,'pine'],[-5739,-8028,13.4,'ash'],
    [-5730,-8041,16,'pine'],[-5713,-8064,12,'pine'],[-5755,-8034,5.1,'hazel'],
    [-5769,-8036,16.2,'oak'],[-5780,-8041,11.8,'birch'],[-5776,-8046,8.9,'birch'],
    [-5769,-7984,2.7,'blackthorn']
  ])planting.close(a,b,h,species,4.8)
  planting.wood(withy,13,11,19,.42)
  planting.finish()
}
