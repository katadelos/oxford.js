import {standard,shrub} from '../landscape/trees.js'
import {parcel,path} from '../landscape/cover.js'
import {random,treeSeed} from '../landscape/v2/random.js'
import {lamp} from '../districts/central/pavement.js'

// OS XXXIII.15.12 (POX0582097) and north 25-inch. Read the close
// symbols as belts, not a census. Taunt POX0098201 for Trinity's
// open lawn axis, POX0411088 for the roadside strip. Keep the breaks
// opposite the garden gates, Warden's cottage and Marcon's Hall.
// Tree sizes, species, the understory and lamp stations are estimates.
function stand(s,stems){
  for(const [x,z,h,kind,spread=1] of stems)standard(s,x,z,h,kind,{spread})
}

// The taller stools occupy the back of the bank. Break the outer line
// into scallops, with low growth and leaf mould exposed at their feet.
export function shrubbery(s,[x,z],[X,Z],width,height){
  const len=Math.hypot(X-x,Z-z),count=Math.ceil(len/.8)
  const rand=random(treeSeed(x,z)),dx=(z-Z)/len,ds=(X-x)/len
  const point=(u,v)=>[x+u*(X-x)+v*dx,z+u*(Z-z)+v*ds]
  parcel([point(0,-width/2),point(1,-width/2),point(1,width/2),point(0,width/2)],
    {colour:'#595b34',height:.116})
  for(let i=0;i<count;i++){
    const u=(i+.17+.66*rand())/count,reach=Math.sin(u*Math.PI)
    const h=height*(.63+.29*reach)*(.76+.49*rand())
    shrub(s,...point(u,(rand()-.62)*width*.48),h)
    if(width>1&&i%7<5)shrub(s,...point(u,width*(.23+.16*rand())),h*(.44+.28*rand()))
    if(width>1.7&&i%3)shrub(s,...point(u,-.31*width),h*.73)
  }
}

export function parksPlanting(s){
  // Trinity. Grass to the grille and lower branches over the south walk.
  stand(s,[
    [519.6,-64.33,11,'lime'],[511.32,-70.69,15.2,'beech'],[499,-74,12,'yew'],
    [501.24,-92.6,13.1,'lime'],[505.64,-95.97,15.9,'elm'],[502,-103.6,13.6,'maple'],
    [499.16,-111.42,15.9,'lime'],[492.59,-114.7,9.3,'holly'],[486,-104,14,'chestnut'],
    [486.33,-134.7,16.3,'lime'],[480.25,-142.9,15.7,'elm'],[470.5,-140,10.7,'yew'],
    [474,-93.8,10,'maple'],[465.9,-86.76,12.6,'beech'],[459.2,-80.44,12,'yew']
  ])
  shrubbery(s,[501,-110],[505.9,-94.9],2.2,2.5)
  shrubbery(s,[485.4,-137.8],[482.3,-145.1],1.83,2.06)
  shrubbery(s,[507.2,-76.2],[510,-69.5],1.52,1.87)

  // St John's: mature verge trees outside the coping, taller timber
  // backing the enclosed walk. Leave the cross-path at the door unplanted.
  stand(s,[
    [481.28,-162.8,13.3,'lime'],[476.75,-173.23,16.75,'elm'],[473.57,-181.63,13.88,'lime'],
    [468.11,-194.78,15.4,'plane'],[464.7,-203.1,13.8,'lime'],
    [457.96,-219.6,16.45,'elm'],[453.96,-229.3,14.11,'lime'],[449.42,-239.81,17,'plane'],
    [444.44,-251.22,16,'elm'],[441.3,-260.42,15.03,'lime'],[437.34,-270.96,17.4,'plane'],
    [434,-277.5,11.5,'lime'],[466.25,-162.67,14.06,'beech'],[470.2,-169,11.6,'holly'],
    [463.7,-182,18.6,'beech'],[460.6,-194.22,16.9,'elm'],[451.22,-205.11,13.5,'yew'],
    [448.11,-216.7,14.9,'lime'],[447,-224,16.9,'ash'],[442,-233,15.6,'beech'],
    [437.5,-247,17.1,'elm'],[430.7,-252,15.23,'maple'],[426.3,-263,12.4,'holly'],
    [420.7,-272,16.6,'cedar'],[413.2,-268.2,13.5,'beech'],[400.4,-267.38,15.6,'lime']
  ])
  shrubbery(s,[478,-157],[458,-203],2.27,3.56)
  shrubbery(s,[454,-215],[432.58,-267.41],2.14,3.84)

  // Wadham. The high fork over the wicket comes into view between
  // the low dormer and the gable. Keep the wedge before Nos 1–2 open.
  stand(s,[
    [512.7,-149.7,17.4,'oak',1.16],[518.6,-153.7,13.2,'lime'],[516,-163.2,12.9,'yew'],
    [505.49,-158.91,16.1,'beech'],[500.62,-169.8,17.52,'elm'],[495.87,-179.3,14.58,'maple'],
    [493.4,-190.28,16.6,'beech'],[489.3,-194,11.9,'holly'],[503.9,-196.78,14.8,'pine'],
    [510.12,-180.21,12.6,'maple'],[521.7,-169.63,16.3,'elm'],[522.43,-185.4,13.3,'pine'],
    [501.9,-162.34,13.8,'lime'],[497.22,-173.44,12.7,'lime'],[492.24,-185.6,17.2,'plane'],
    [489.4,-192.91,14.8,'elm'],[486.43,-199.36,14.4,'lime'],[480.7,-213.41,8.61,'birch',.78],
    [475.82,-217.63,12.2,'lime'],[471.67,-231.31,13.1,'lime'],[469.28,-237.72,12.77,'elm']
  ])
  shrubbery(s,[507.43,-151.06],[487.71,-198.81],2.02,3.18)
  shrubbery(s,[519.59,-166.88],[512.98,-187.42],2.86,2.57)
  path([[503.1,-152.83],[499.85,-151.56]],1.53)
  path([[477.98,-226.13],[471.43,-223.52]],3.27)

  // Northern part of the Warden's garden, before Rhodes House.
  // Oxford Heritage Walks 3 pp.15–16 and the OS double belt and
  // conifers. The walk to the greenhouses passes between the two rows.
  stand(s,[
    [447.42,-303.71,15.9,'elm'],[451.4,-296.8,17.8,'beech'],[454.98,-288,14.3,'lime'],
    [457.23,-280.98,17.4,'elm'],[461.38,-271.63,14.9,'beech'],[464.12,-263.04,15.2,'lime'],
    [466.17,-254.71,14.32,'elm'],[469.5,-248.33,13.6,'maple'],[476.1,-252.94,11.9,'pine'],
    [456.64,-307.3,11.4,'holly'],[458.64,-299.74,14.3,'yew'],[462.5,-291.66,16.3,'pine'],
    [465.9,-284,13.6,'maple'],[467.75,-277.46,11.3,'holly'],[471.62,-270,12.1,'yew'],
    [473.74,-308.04,16.6,'cedar'],[481.2,-302.49,13.4,'pine'],[480,-291,11.3,'maple'],
    [487,-285,15.1,'lime'],[490.9,-278.21,13.75,'beech'],[499.58,-270.6,14.38,'ash'],
    [486,-244,12.7,'pine'],[478.56,-239.53,15.6,'cedar'],[478.2,-232.5,9.9,'holly'],
    [503.44,-252,13.54,'elm'],[507.7,-240,14.5,'ash'],[515,-225,12,'maple']
  ])
  shrubbery(s,[445.84,-304.73],[464.25,-249.44],2.43,3.11)
  shrubbery(s,[449.1,-308.2],[456.36,-311.21],1.66,2.6)
  shrubbery(s,[464.5,-313.02],[482.51,-318.23],2.41,3.14)
  shrubbery(s,[471.4,-247.29],[480.24,-250.36],1.95,1.9)
  for(const at of [[520.24,-76.2],[501.44,-146.34],[476.88,-179.44],[465.61,-207.48],
    [460.35,-246.43],[438.74,-297.61],[425.88,-329.46],[407.19,-374.31],[390.87,-427.81]])
    lamp(at,.09)
}
