import {spatialIndex} from '../core/spatial.js'

// 1912. NLS OS 25-inch Woodstock mosaic, E444900–448000 N214000–216500.
// Edition varies across the mosaic. Field edges may be fences or drains.
// Roadside offsets follow the simplified survey line between bends.
export const woodstockFields=[
  // North of Begbroke, from the lane past the rectory to the Thrupp fork.
  [-3959,-7509,-3983,-7601,-4011,-7677,-4059,-7784,-4156,-8044,-4198,-8139,-4234,-8183],
  [-3944,-7537,-3961,-7608,-3989,-7683,-4037,-7792,-4134,-8052,-4178,-8150,-4212,-8189],
  [-3929,-7495,-3810,-7509,-3656,-7512,-3320,-7564,-3110,-7609,-2940,-7639],
  [-3985,-7835,-3689,-7900,-3439,-7948,-3230,-7987,-3101,-7614],
  [-3689,-7900,-3760,-8042,-3825,-8222,-3870,-8275],
  [-3440,-7948,-3511,-8128,-3558,-8331],
  [-4083,-8232,-4122,-8409,-4147,-8475],
  [-4212,-8176,-4067,-8236,-3892,-8271,-3653,-8288,-3450,-8332],
  [-4210,-8211,-4075,-8257,-3899,-8292,-3658,-8309,-3450,-8352],

  // Campsfield and the open ground between the turnpike and Thrupp.
  [-4231,-8219,-4371,-8430,-4468,-8592],
  [-4245,-8200,-4391,-8418,-4517,-8631,-4552,-8692,-4617,-8747],
  [-4370,-8425,-4201,-8451,-3929,-8493,-4010,-8817,-4477,-8863,-4580,-8744],
  [-4201,-8451,-4210,-8550,-4361,-8532,-4404,-8600,-4446,-8596],
  [-4414,-8525,-4350,-8533],
  [-4295,-8438,-4241,-8230],
  [-4608,-8771,-4870,-8959,-5070,-9131],
  [-4625,-8753,-4883,-8941,-5089,-9118],
  // The double dotted line from Bladon turn towards Thrupp is
  // labelled Foot Path. Keep a crossing through the long north edge.
  [-4595,-8776,-4540,-8844,-4489,-9011],
  [-4486,-9024,-4439,-9311,-4401,-9519,-4344,-9689,-4354,-9962],
  [-4710,-9663,-4401,-9519,-4206,-9488,-3835,-9294,-3644,-9170],
  [-4593,-9856,-4344,-9786,-4097,-9727,-3703,-9612,-3688,-9882],
  [-4380,-9983,-4188,-9940,-3941,-9898,-3669,-9847],

  // Bladon inset 19–23. One southern boundary to the allotments.
  // Shorter village ends, Withy Clump and the pit walk in woodstockMargins.
  [-5554,-8316,-5416,-8339,-5380,-8319,-5185,-8340,-4956,-8417],
  [-5554,-8316,-5596,-8214,-5662,-8120,-5713,-8042,-5740,-8005],
  [-5596,-8214,-5254,-8214,-5191,-8067,-5164,-7919],
  [-5304,-8323,-5279,-8291,-5254,-8214],
  [-5191,-8067,-4668,-8119],
  [-5554,-8316,-5476,-8524,-5729,-8610],
  [-5476,-8524,-5272,-8560,-5048,-8577],
  [-4954,-8427,-4907,-8511,-4799,-8570,-4724,-8616,-4625,-8731],
  [-4901,-8480,-4688,-8601,-4558,-8684],
  [-4824,-8347,-4542,-8577],
  [-4693,-8189,-4403,-8408],
  [-4494,-7956,-4209,-8138],
  [-5450,-9078,-5358,-8878,-5275,-8789],
  [-5262,-8772,-5150,-8654,-4917,-8449],
  [-5516,-9045,-5518,-8899,-5397,-8934],
  [-5442,-9094,-5321,-9110,-5316,-9028,-5433,-9001],
  [-5495,-9072,-5300,-9102,-5127,-9130],

  // North side of the Woodstock road, leaving the park planting separate.
  [-5127,-9174,-5478,-9444,-5612,-9556,-5766,-9705,-5971,-9891],
  [-5498,-9470,-5467,-9549,-5462,-9656,-5457,-9780,-5430,-9946],
  [-5460,-9776,-5719,-9769,-5730,-9693],
  [-5730,-9693,-5778,-9903,-5795,-9996],
  [-5444,-9964,-5263,-9879,-5225,-9990],
  [-5100,-9173,-4899,-9459,-4706,-9745,-4509,-9997],
  [-5078,-9161,-4883,-9448,-4689,-9732,-4500,-9982]
]

// OS timber marks give the outline and broadleaf/conifer distinction.
// Species, age classes and the patchiness of the old pits are estimates.
// Leave the steep eastern lip unplanted and the Beeches garden separate.
const pits=['ash','birch','ash','oak','hazel','blackthorn']
const mixed=['ash','pine','beech','pine','oak','hazel']
const shelter=['elm','oak','ash','beech','ash']
export const woodstockBelts=[
  [pits,[[-5789,-8779],[-5729,-8870],[-5661,-8884],[-5578,-8875],
    [-5583,-8831],[-5625,-8800],[-5638,-8764],[-5757,-8782]]],
  [pits,[[-5853,-8699],[-5814,-8751],[-5784,-8777],[-5692,-8744],
    [-5739,-8666],[-5752,-8634],[-5807,-8666]]],
  [pits,[[-5809,-8635],[-5746,-8618],[-5759,-8565],[-5794,-8573],[-5816,-8601]]],
  // The diagonal plantation pinches down to a single thin spur.
  [mixed,[[-4948,-8428],[-4916,-8445],[-4879,-8403],[-4657,-8119],
    [-4500,-7931],[-4526,-7938],[-4621,-8038],[-4657,-8113],[-4701,-8115]]],
  // The transverse broadleaf strip at the foot belongs to Begbroke.
  [mixed,[[-4497,-7928],[-4374,-8005],[-4348,-7847],[-4501,-7847]]],
  // The north-east fork at Bladon turn. Keep timber on the west side.
  [shelter,[[-5123,-9180],[-4738,-9725],[-4646,-9853],[-4612,-9855],
    [-4722,-9717],[-5106,-9168]]],
  [mixed,[[-5054,-9998],[-5013,-9998],[-4850,-9932],[-4569,-9913],
    [-4621,-9851],[-4672,-9890],[-4866,-9900]]]
]

// Sample each compartment in plan. A short stool can occupy the
// opening between two crowns, a second mature stem needs more space.
export function* woodstockTrees(rand){
  const stems=spatialIndex(16)
  for(const [mix,points] of woodstockBelts){
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
    const x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,d=Math.max(...zs)-z
    for(let i=0;i<w*d/112;i++){
      const a=x+rand()*w,b=z+rand()*d
      let [u,v]=points.at(-1),inside=false
      for(const [e,s] of points){
        if((v>b)!==(s>b)&&a<u+(b-v)*(e-u)/(s-v))inside=!inside
        u=e;v=s
      }
      if(!inside)continue
      const species=mix[Math.floor(rand()*mix.length)]
      const stool=species==='blackthorn'||species==='hazel'
      const h=stool?2.1+rand()*3.3:(mix===pits?7:12)+rand()*8.7
      const r=stool?2.6:h*.26
      if(stems.at(a,b)?.some(([e,s,t])=>(e-a)**2+(s-b)**2<(t+r)**2))continue
      stems.add([a,b,r],a-r-6,b-r-6,a+r+6,b+r+6)
      const width=species==='pine'||species==='birch'?.55:species==='oak'?.94:.78
      yield [species,a,b,h,h*width*(.87+.26*rand())]
    }
  }
}
