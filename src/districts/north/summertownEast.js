import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {banburyExtension,hamilton,portland,lonsdale,victoria} from '../../survey/summertown.js'
import {eastHouses} from './summertownEastHouses.js'
import {tree} from '../../landscape/trees.js'
import {lamp} from '../central/pavement.js'
import {run,trim,oak,brick,sides} from '../../architecture/range.js'
import {summerFields} from './summerFields.js'
import {summertownGardens} from './summertownGardens.js'
import {stMichael} from './summertownMichael.js'

export const eastViews=[
  ['Lonsdale Road',-205,-2719,75,1.7,5],
  ['St Michael and All Angels',-149,-2731,344,1.7,16],
  ['Portland Road',-162,-2839,69,1.7,6],
  ['Hamilton Road',-119,-2956,249,1.7,6],
  ['Sunnymead',-143,-3216,95,1.7,6],
  ['Harpes Road',15,-3227,256,1.7,5],
  ['Islip Road',-131,-3299,92,1.7,5],
  ['Hernes Road',-287,-3149,278,1.7,5],
  ['Summer Fields',-50,-2506,31,1.7,9],
  ['Mayfield Road',-178,-2601,69,1.7,6]
]
const red='#a4533f',stock='#ad9164'

// EA 1 m DSM–DTM ~9 m over Lonsdale gables. Kelly 1911 p.244
// (Leicester 51949) places the odd side east of the church and the
// even run on the south. Its western plots belong to summertownCentre.
// The registered 25-inch sheet here still shows Hawkswell Farm.
// The 1911 six-inch revision on p.10 of The Lodge Heritage Impact
// Statement (2022) shows short broken ranges, with far more open plots
// along Victoria and Hamilton than on Portland. Earth SP 50884 09310
// plan and 24/35 oblique for surviving ridges. Each pair of eastings
// locates one straight run against the kerb. Depth, rear sculleries,
// garden treatment and individual divisions are estimates.
function estate(g,street,side,plots){
  const [line,,,sections]=street
  const name=street===lonsdale?'lonsdale':street===portland?'portland':street===hamilton?'hamilton':'victoria'
  function front(x,setback){
    const j=line.findIndex(([a])=>a>=x)
    const [a,b]=line[j-1],[A,B]=line[j],t=(x-a)/(A-a)
    const edge=p=>p.width/2+(side<0?p.left:p.right)
    const offset=setback+.56+edge(sections[j-1])*(1-t)+edge(sections[j])*t
    const len=Math.hypot(A-a,B-b)
    return [x-side*offset*(B-b)/len,b+t*(B-b)+side*offset*(A-a)/len]
  }
  for(const [a,A,n,d,z,style,c] of plots){
    const p=front(a,z),q=front(A,z)
    eastHouses(g,side<0?run(...p,...q):run(...q,...p),n,d,z,style,c,name)
  }
}
function hawkswell(g){
  estate(g,lonsdale,-1,[
    [-128,-116,2,10,6.4,'church',red],[-113,-101,2,9.8,6.3,'church',red],
    [-100,-87,2,10,6.2,'church',red],[-84,-66,3,9.7,5.8,'gable',brick],
    [-64,-45,3,9.2,5.8,'bay',brick],[-42,-17,4,9.3,5.7,'gable',red],
    [-15,9,4,9.7,5.4,'bay',red],[12,24,2,9.5,5.4,'gable',red]
  ])
  estate(g,lonsdale,1,[
    [-166,-142,4,9.7,3.4,'bay',stock],[-141,-117,4,9.6,3.6,'slate',brick],
    [-115,-90,4,9.4,3.6,'slate',brick],[-88,-63,4,9.6,3.6,'bay',red],
    [-60,-35,4,9.5,3.5,'bay',stock],[-32,-7,4,9.3,3.3,'bay',brick],
    [-4,19,4,9.5,3.4,'bay',red],[21,32,2,9,3.4,'bay',brick]
  ])
  // Portland, Google March 2026 SP50870 09344. Keep the white
  // gabled group on both sides. The exact extent of roughcast
  // before later alterations is uncertain.
  estate(g,portland,-1,[
    [-215,-192,4,8.9,3.7,'bay',red],[-190,-166,4,9.3,3.6,'bay',stock],
    [-164,-140,4,9.4,3.7,'bay',brick],[-138,-120,3,9.1,3.5,'gable',red],
    [-110,-87,4,9.2,3.1,'bay',brick],[-85,-61,4,9.25,3.4,'bay',red],
    [-59,-37,4,9.15,3.2,'bay',brick],[-35,-13,4,9.2,3.2,'bay',stock]
  ])
  estate(g,portland,1,[
    [-166,-143,4,9,3.2,'bay',stock],[-142,-118,4,9,3.3,'gable',red],
    [-116,-92,4,9.5,3.3,'bay',brick],[-58,-35,4,9.2,3.7,'bay',stock],
    [-33,-10,4,9.4,3.7,'bay',red]
  ])
  estate(g,hamilton,-1,[
    [-232,-220,1,11,7,'villa',red],[-201,-189,1,10.5,6,'villa',stock],
    [-169,-158,1,11,7,'villa',red],[-139,-128,1,10,6.6,'villa',brick],
    [-107,-96,1,11,6.9,'villa',red],[-82,-70,1,10.1,6.8,'villa',red],
    [-46,-34,1,10.5,7,'villa',stock],[60,73,2,9.5,3.4,'gable',brick],
    [77,89,2,9.5,3.4,'gable',red],[93,105,2,9.5,3.4,'gable',brick]
  ])
  estate(g,hamilton,1,[
    [-231,-213,3,9.5,4.3,'gable',red],[-209,-199,2,9,4.2,'bay',red],
    [-182,-170,2,9.3,4.1,'bay',brick],[-164,-152,2,9.3,4.3,'gable',brick],
    [-127,-116,1,10,4.8,'villa',red],[-82,-71,1,9.9,5.3,'villa',brick],
    [-53,-42,2,9.3,4.5,'bay',red]
  ])
  estate(g,victoria,-1,[[-270,-258,1,11,6.5,'villa',red],[-95,-84,1,10,7,'villa',brick],
    [-40,-27,2,9.3,5.5,'gable',stock],[12,26,2,9.5,5.5,'gable',brick]])
  estate(g,victoria,1,[[-195,-184,1,11,6.7,'villa',red],[-53,-42,1,10,7.2,'villa',brick]])
  stMichael(g)
}

// Street furniture inferred along dotted kerbs. Old Oxford, Summertown
// c.1905, looking north towards Twining's. The conspicuous pole on the
// west footway carries staggered arms above the brick garden walls.
function avenue(){
  const [line,,,sections]=banburyExtension
  for(let i=1;i<line.length-1;i++){
    const [x,z]=line[i],[a,b]=line[i+1],side=i%2?-1:1
    const length=Math.hypot(a-x,b-z)
    if(length<24||z<=-3266)continue
    const r=side*((sections[i].width+sections[i+1].width)/4+.21)
    lamp([(x+a)/2-r*(b-z)/length,(z+b)/2+r*(a-x)/length])
  }
  for(const [x,z] of [[-203,-2526],[-211.4,-2573],[-224,-2618],[-235.5,-2662]]){
    const f=site(0,0,x,z,-.243)
    f.cyl(0,3.75,0,.116,.175,8.7,'#674c36',9)
    for(let i=0;i<6;i++){
      const w=i===5?1.13:1.78,y=5.81+.41*i
      f.box(0,y,0,w,.092,.123,oak)
      for(const k of sides)f.cyl(k*(w/2-.11),y+.11,0,.075,.058,.14,trim,6)
    }
    f.obstacle(0,0,.32,.32)
  }
}
// Sunnymead, SP 507 096 to SP 511 099. Follow the gaps as well as
// the hatching. The 1911 revision retains the two arms of Hernes Road,
// Harpes cottages, the detached plots on the north of Islip and the
// field gate onto Water Eaton Road. Earth SP 50938 09718, plan and
// south oblique, shows later infill and the surviving yellow brick row.
// Small wings, greenhouse, outbuildings and colours beyond it inferred.
function sunnymead(g){
  for(const [a,b,A,B,d,z,c] of [
    [-341,-3080,-350,-3075,10,6,stock],[-366,-3112,-355,-3118,11,9,red],
    [-341,-3121,-323,-3128,11,12,brick],[-372,-3161,-386,-3154,10,9,red],
    [-381,-3193,-369,-3193,16,10,stock],[-269,-3118,-283,-3113,10,8,red],
    [-217,-3158,-229,-3152,11,7,red],
    [-136,-3153,-147,-3148,10,8,stock],
    [-217,-3198,-206,-3204,10,7,red],[-190,-3211,-178,-3217,11,6,brick],
    [-250,-3230,-239,-3235,7,13,red],[-232,-3239,-225,-3243,7,14,brick],
    [-26,-3231,-16,-3233,10,6,brick]
  ])eastHouses(g,run(a,b,A,B),1,d,z,'villa',c,'sunnymead')
  for(const [a,b,A,B,n,d,z,c] of [
    [-204,-3167,-213,-3163,1,11,7,red],[-190,-3173,-202,-3168,2,11,7,brick],
    [-210,-3114,-221,-3109,1,8,4,stock],[-192,-3122,-201,-3118,1,10,4,red],
    [-154,-3307,-146,-3310,1,7,3,stock],[-144,-3310,-135,-3311,1,7,4,red],
    [-131,-3311,-121,-3311,1,9,4,stock],[-118,-3310,-100,-3309,3,10,4,red],
    [-98,-3309,-90,-3309,1,11,4,stock],[-90,-3287,-98,-3287,1,11,4,brick],
    [-64,-3286,-72,-3286,1,9,4,stock],[-47,-3285,-62,-3286,2,11,5,red],
    [-36,-3285,-44,-3285,1,11,4,brick],[-9,-3284,-22,-3284,2,11,4,brick],
    [-14,-3306,1,-3306,2,10,4,red],[3,-3306,23,-3308,3,10,4,red],
    [50,-3315,58,-3317,1,11,4,brick],[144,-3334,144,-3321,2,10,6,stock],
    [151,-3217,151,-3206,1,10,7,red]
  ])eastHouses(g,run(a,b,A,B),n,d,z,'bay',c,b< -3200?'islip':'hernes')

  // SP509098, L.B. and two pump courts. South from west: a short
  // building then six, two, four, two, four and four, with a narrow
  // way to the yards between groups. The party line in the first
  // building is inferred. Google March 2026 from SP50922 09709,
  // SP50942 09714 and SP51001 09726: low hipped bays alternate
  // with flush sashes. Omit recent rendered fronts and parking.
  for(const [a,b,A,B,n,style,c] of [
    [-92,-3196.5,-105,-3193.8,2,'plain',brick],
    [-60.4,-3202.1,-88,-3196.9,6,'post',stock],
    [-49.7,-3204,-58.8,-3202.4,2,'plain',stock],
    [-27.8,-3208.1,-47.7,-3204.4,4,'cottage',stock],
    [-18.1,-3209.9,-26.1,-3208.5,2,'plain',brick],
    [3,-3214,-16.1,-3210.4,4,'cottage',stock],
    [24.6,-3218.4,4.8,-3214.5,4,'cottage',stock],
    [-92,-3220,-82.3,-3222,2,'plain',stock],
    [-81.2,-3222.2,-71.5,-3224.1,2,'cottage',stock],
    [-70.3,-3224.2,-55,-3227,2,'plain',brick]
  ])eastHouses(g,run(a,b,A,B),n,9,3,style,c,'harpes')
  for(const [x,z,h] of [[-385,-3131,10],[-365,-3098,11],[-307,-3146,8],[-241,-3134,10],
    [-213,-3136,11],[-188,-3138,9],[-111,-3250,10],[-31,-3254,11],[37,-3294,8],
    [111,-3278,9],[121,-3276,13],[-43,-3183,9],[-176,-3155,11],[-227,-3231,8],
    [-333,-3054,12],[-343,-3074,9],[-276,-3093,11],[-175,-3103,8]])tree(g,...world(x,z),h)
  for(const p of [[-153,-3214],[-123,-3295],[-59,-3210],[17,-3231],[-215,-3180]])lamp(p)
}

export function summertownEast(g){
  hawkswell(g)
  sunnymead(g)
  summerFields(g)
  summertownGardens(g)
  avenue()
}
