import {farmlandV2} from '../../landscape/v2/parcels.js'
import {random} from '../../landscape/v2/wood.js'
import {fieldPath,hill} from '../../survey/begbroke.js'
import {meadDrains,meadCloses} from '../../survey/yarntonApproach.js'
import {begbrokeCloses,collegeCloses,doltonDrain,elmsBank} from '../../survey/yarntonFields.js'

// NLS OS 25-inch Begbroke and Yarnton insets, c.1910. The fruit
// symbols give the extent, not a count. Work from the long side of
// each close. Short rows leave turning space by the folds and sheds.
function orchard(trees,id,points,a,b,angle,pitch,rows){
  const c=Math.cos(angle)*pitch,s=Math.sin(angle)*pitch
  const rand=random(Math.imul(a,73856093)^Math.imul(b,19349663))
  for(const [j,[start,n]] of rows.entries()){
    for(let i=start;i<start+n;i++){
      const age=rand()
      if(age<.079)continue
      const x=a+c*i-s*j,z=b+s*i+c*j
      trees.stand(x,z,3.8+2.9*age,false,4,false,'orchard')
    }
  }
  return {id,use:'orchard',points}
}

// The F.P. crosses 25 obliquely with no hedge alongside it. The
// drain beyond the junction follows the high side of the Dolton path.
export function begbrokeMargins(g,trees){
  // Plot 42. The spring feeds a belt above the stream. Woodland
  // symbols stop at the bank. Fields 2 and 5 are open to the church.
  const spring=[[-4468,-7847],[-4086,-7847],[-4072,-7804],[-4102,-7802],[-4144,-7806],
    [-4201,-7796],[-4233,-7805],[-4278,-7798],[-4321,-7803],[-4395,-7796],[-4428,-7792],[-4468,-7810]]
  trees.wood(spring,11.4,10,18,0,'ash')
  trees.line([[-4211,-7801],[-4173,-7804],[-4132,-7807]],16,5,10,0,'alder')
  // Three of the scattered trees in 26 stand over the turn of the
  // path. Their height follows The Elms planting in the village.
  trees.close(-4138,-7284,12,'elm')
  trees.close(-4128,-7274,11,'ash')
  trees.close(-4096,-7295,13,'elm')
  const parcels=[...begbrokeCloses,{id:'42',use:'wood',points:spring},
    orchard(trees,'11',[[-4223,-7382],[-4179,-7384],[-4166,-7385],[-4163,-7342],[-4208,-7323],[-4217,-7339]],
      -4217,-7376,-.058,10,[[0,4],[0,4],[0,4],[1,4],[1,3]]),
    orchard(trees,'14',[[-4317,-7389],[-4227,-7393],[-4217,-7339],[-4263,-7332],[-4318,-7383]],
      -4305,-7384,-.045,10,[[0,8],[1,7],[2,6],[3,5],[4,5]]),
    orchard(trees,'17',[[-4398,-7332],[-4343,-7397],[-4323,-7389],[-4291,-7350],[-4347,-7296],[-4366,-7297]],
      -4340,-7387,.716,10,[[0,2],[0,4],[0,6],[0,6],[0,6],[0,6],[0,5],[0,4]]),
    orchard(trees,'19',[[-4424,-7302],[-4394,-7281],[-4365,-7243],[-4429,-7200],[-4457,-7232],[-4431,-7265],[-4443,-7270]],
      -4427,-7286,.79,10,[[0,7],[1,6],[3,4],[3,4],[3,3],[4,2]]),
    orchard(trees,'40',[[-3144,-7043],[-3149,-7069],[-3055,-7083],[-3031,-6993],[-3102,-6982],[-3110,-7049]],
      -3142,-7063,-.17,9.2,[[0,10],[0,10],[4,6],[4,6],[4,6],[4,6],[4,6],[4,6],[4,6],[4,6]])
  ]
  const paths=[{points:fieldPath.slice(3),width:1.05},{points:hill.slice(1,-2),width:2.96}]
  farmlandV2(g,{parcels,cropAngle:.93,paths,boundaries:[
    {id:'elms',kind:'hedge',points:elmsBank,management:'laid',brush:1,gaps:[[63,3.9]]},
    {id:'dolton',kind:'ditch',points:doltonDrain,gaps:[]}
  ]})
}

export function yarntonMargins(g,trees){
  // Plot 69, immediately west of the old angled Red Lion yard.
  // Picture Oxon POX0131292 (1920–30) records Joan Roe's memory
  // of the feast under apple trees. The sheet fixes this short
  // orchard. The gap in the south side and individual ages are ours.
  const lion=[[-3512,-5505],[-3502,-5446],[-3449,-5466],[-3453,-5510]]
  for(const [a,b,h] of [[-3494,-5498,5.7],[-3474,-5507,6.4],[-3459,-5501,4.8],
    [-3489,-5461,6.1],[-3473,-5470,5.8],[-3456,-5476,5.3]])trees.close(a,b,h,'orchard')
  const parcels=[...collegeCloses,{id:'69',use:'orchard',points:lion},
    orchard(trees,'90',[[-3496,-5681],[-3409,-5686],[-3374,-5681],[-3362,-5621],[-3491,-5604]],
      -3489,-5672,-.09,12.3,[[0,9],[0,9],[0,10],[0,10],[0,10]]),
    orchard(trees,'85',[[-3290,-5579],[-3176,-5607],[-3167,-5552],[-3288,-5532]],
      -3282,-5576,-.204,13,[[0,8],[0,8],[0,9],[0,9]]),
    orchard(trees,'84',[[-3253,-5538],[-3131,-5559],[-3129,-5510],[-3171,-5512],[-3178,-5490],[-3251,-5503]],
      -3247,-5532,-.152,14,[[0,8],[0,8],[1,4]]),
    orchard(trees,'81',[[-3125,-5506],[-3116,-5558],[-3105,-5590],[-3022,-5571],[-3087,-5499]],
      -3106,-5578,.196,15,[[0,6],[0,5],[0,4],[0,3],[0,2]]),
    orchard(trees,'50',[[-3399,-5212],[-3270,-5267],[-3284,-5195],[-3375,-5151]],
      -3388,-5207,-.402,14,[[0,9],[0,8],[0,7],[0,6]])
  ]
  farmlandV2(g,{parcels,boundaries:[
    {id:'lion',kind:'hedge',points:lion.slice(0,3),management:'laid',brush:1,gaps:[[101,3.8]]},
    {id:'college',kind:'hedge',points:[[-3705,-5665],[-3598,-5662],[-3582,-5666]],
      management:'trimmed',brush:-1,gaps:[[96,4.1]]},
    {id:'croft',kind:'hedge',points:[[-3691,-5515],[-3661,-5510],[-3650,-5527],[-3620,-5524]],
      management:'laid',brush:-1,gaps:[[21,3.6]]}
  ]})

  // The path comes into the light at the last pollard. Hold the
  // two stools clear of the bend, with a much lower second cut.
  trees.close(-3294,-4455,7.8,'pollard')
  trees.close(-3284,-4435,4.6,'pollard')
  trees.close(-3258,-4427,9.2,'alder')
  farmlandV2(g,{parcels:meadCloses,boundaries:meadDrains.map((points,i)=>({
    id:'mead-'+i,kind:'ditch',points,gaps:[]
  }))})
}
