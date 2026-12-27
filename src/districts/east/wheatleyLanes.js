import {parcel,path,surface} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {planting} from './marstonFieldsGrowth.js'

const baulk={colour:'#8c924f',height:.117*current.growth,priority:5}
const plots=[
  ['earth',{colour:'#886a4a',height:0,priority:7}],
  ['leaf',{colour:'#73804b',height:.145*current.growth,priority:7}],
  ['haulm',{colour:'#64703d',height:.235*current.growth,priority:7}]
]
const distance=([a,b],[x,z])=>Math.hypot(x-a,z-b)
const mix=([x,z],[u,v],t)=>[x+t*(u-x),z+t*(v-z)]

// The OS records the ways between the allotments, not the tenancies.
// Work back from the accessible edge, absorbing the field's taper in
// the strip widths. A few short drill ends resolve beside the gate;
// the long lengths use the ground cover, including unsown soil.
function strips([a,b,c,d],count,seed,rows){
  const rand=random(seed),at=(x,z)=>mix(mix(a,b,x),mix(d,c,x),z)
  parcel([a,b,c,d],baulk)
  for(let i=0;i<count;i++){
    const u=(i+.034)/count,v=(i+.966)/count
    const n=Math.max(1,Math.round(distance(at(u,1),at(u,0))/33))
    for(let j=0;j<n;j++){
      const first=(j+.058)/n,last=(j+.95)/n,middle=first+(.34+.31*rand())*(last-first)
      for(const [p,q] of [[first,middle-.007/n],[middle+.007/n,last]]){
        const [kind,material]=plots[Math.floor(rand()*plots.length)]
        const plot=[at(u,p),at(v,p),at(v,q),at(u,q)]
        parcel(plot,material)
        if(kind!=='earth'){
          const x=plot.map(p=>p[0]),z=plot.map(p=>p[1])
          // Coalesce neighbouring drills on the low-resolution sheet.
          // Leave the paths clear; the cut ends turn with the plot.
          const n=Math.max(2,Math.round(distance(plot[0],plot[1])/2.8))
          const tone=kind==='leaf'?'#828844':'#797c38'
          surface([Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)],
            {...material,colour:tone},g=>{
              g.beginPath()
              g.lineWidth=1.04
              for(let k=0;k<n;k++){
                g.moveTo(...mix(plot[0],plot[1],(k+.5)/n))
                g.lineTo(...mix(plot[3],plot[2],(k+.5)/n))
              }
              g.stroke()
            })
        }
        if(!rows||i>2||j!==0)continue
        const width=distance(at(u,p),at(v,p))
        const drills=Math.max(1,Math.round(width/.78))
        for(let k=0;k<drills;k++){
          const t=u+(v-u)*(k+.5)/drills
          rows.line(kind,at(t,p),at(t,q),width/drills/.78)
        }
      }
    }
  }
}

// Horsepath, SP 56 04. NLS 25-inch, c.1910. Plot 89 (14.030 acres)
// straddles the transverse way. The western track reaches the footpath
// to the farms. Keep the second, older approach along the east side.
export function horspathGardens(s){
  const rows=planting(s)
  strips([[5261,2004],[5401,1991],[5370,1877],[5233,1881]],13,89,rows)
  strips([[5232,1874],[5369,1870],[5411,1808],[5210,1785]],14,890)
  strips([[5250,2005],[5189,2005],[5130,1782],[5198,1781]],6,891)
  rows.finish()
  farmlandV2(s,{
    boundaries:[{id:'horsepath-89',kind:'hedge',management:'laid',brush:1,
      points:[[5166,2009],[5254,2009],[5397,1996]],gaps:[[91,4.8]]}],
    paths:[
      {points:[[5259,2017],[5257,2009],[5228,1877],[5203,1776]],width:2.85},
      {points:[[5228,1877],[5369,1874],[5375,1870]],width:2.35}
    ]
  })
}

// Shotover and Wheatley plates, SP 58–59 05. Preserve the slot beside
// the mill orchard, the NW bank of the railway cutting below Acornwell,
// and the cart lane from the tileworks that separates 70 from 71.
export function littleworthGardens(s){
  const rows=planting(s)
  strips([[7339,848],[7481,826],[7550,926],[7398,989]],11,31)
  strips([[7398,994],[7547,932],[7491,1008],[7432,1074]],8,310)
  strips([[7664,1109],[7841,1227],[7857,1053],[7757,1081]],14,70)
  strips([[7969,1253],[7849,1227],[7865,1056],[8000,1094]],10,701,rows)
  strips([[7996,1260],[8163,1279],[8232,1157],[8018,1101]],15,71)
  strips([[8170,1269],[8304,1178],[8291,1166],[8238,1158]],6,711)
  rows.finish()
  path([[7853,1247],[7845,1226],[7861,1050]],1.78)
  farmlandV2(s,{
    parcels:[{id:'mill-orchard',use:'orchard',
      points:[[7788,1276],[7833,1242],[7861,1249],[7865,1288],[7825,1320]]}],
    boundaries:[
      {id:'mill-lane',kind:'hedge',management:'laid',brush:1,
        points:[[7833,1325],[7874,1282],[7864,1252],[7833,1242],[7788,1276]],gaps:[[46,3.9]]}
    ],
    paths:[{points:[[7660,1095],[7653,1186],[7663,1227],[7738,1318],[7779,1372]],width:1.55}]
  })
}
