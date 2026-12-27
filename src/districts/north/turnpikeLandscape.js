import {parcel,path} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {estatePlanting} from './blenheimWoods.js'
import {barnardGateRoads} from '../../survey/barnardGate.js'
import {eynshamParkRoads} from '../../survey/eynshamPark.js'
import {southLeighRoads} from '../../survey/leighFields.js'
import {allotment,barnard,leigh,parkBelt,plantation} from '../../survey/turnpikeLandscape.js'

// Allotment gardens, 152. Follow the head of the field and leave a
// central barrow way in line with its gate. Crop and size of individual
// holdings unrecorded. Let a few beds lie fallow from the previous crop.
function gardens(){
  const [nw,ne,se,sw]=allotment
  const soil={colour:'#89754f',height:0,priority:6}
  const greens=[{colour:'#7b8748',height:.14,priority:7},
    {colour:'#687744',height:.26,priority:7},{colour:'#869150',height:.11,priority:7}]
  const way={colour:'#96865d',height:.03,priority:8}
  const lerp=(p,q,t)=>p.map((a,i)=>a+(q[i]-a)*t)
  const at=(u,v)=>lerp(lerp(nw,ne,u),lerp(sw,se,u),v)
  parcel(allotment,{colour:'#80834a',height:.08,priority:4})
  for(const [a,b] of [[.045,.446],[.55,.96]]){
    const breaks=a<.5?[.048,.225,.41,.692,.845,.967]:[.048,.312,.482,.661,.835,.967]
    for(let i=1;i<breaks.length;i++){
      const n=breaks[i-1]+.006,s=breaks[i]-.006
      parcel([at(a,n),at(b,n),at(b,s),at(a,s)],soil)
      path([at(a,s+.006),at(b,s+.006)],.84,way)
      for(let k=0;k<9;k++){
        const u=a+(b-a)*(k+.5)/9
        if(i===2&&a>.5&&k<4||k===5&&i===3)continue
        path([at(u,n+.009),at(u,s-.009)],1.67,greens[(i+Math.floor(k/3))%3])
      }
    }
  }
}

export function barnardGround(g){
  farmlandV2(g,barnard)
  gardens()
  const p=estatePlanting(g,[barnardGateRoads,eynshamParkRoads])
  for(const {points,width} of barnard.paths)p.reserve(points,width)
  // SP4010: plot 154 has conifer stamps among broadleaves. The last
  // wide crown above the gate is an estimate, clear of the milestone.
  p.close(-10912,-4044,14.8,'oak',7)
  p.close(-10903,-4048,11.5,'pine',5)
  p.close(-10907,-4040,3.2,'hazel',2)
  p.wood(parkBelt,11.5,10,16,.57)
  // The slim roadside plantation in 161, and the narrow tree strip
  // returning behind the cottages at the head of the drain in 146.
  p.wood([[-11315,-3932],[-11230,-3960],[-11226,-3947],[-11311,-3918]],11,8,13,.46)
  for(const [a,b,h] of [[-10609,-3997,9],[-10611,-3982,7.9],[-10616,-3971,10.8]])
    p.stand(a,b,h,false,4,true,'ash')
  p.wood([[-10269,-4004],[-10214,-3975],[-10235,-3944],[-10290,-3971]],11.3,4.5,6.8,0,'orchard')
  p.finish()
}

export function southLeighGround(g){
  farmlandV2(g,leigh)
  const p=estatePlanting(g,[southLeighRoads,barnardGateRoads])
  for(const {points,width} of leigh.paths)p.reserve(points,width)
  // SP4009. Fir symbols run round 174a, with rough grass and scattered
  // deciduous trees inside. The east-west cartway cleaves the plantation.
  const [nw,ne,se,sw]=plantation
  for(const belt of [
    [nw,ne,[-10748,-2965],[-10778,-2974],[-10808,-2968],[-10840,-2976]],
    [ne,se,[-10756,-2762],[-10751,-2838],[-10763,-2890],[-10756,-2950]],
    [se,sw,[-10872,-2790],[-10835,-2782],[-10805,-2786],[-10769,-2776]],
    [sw,nw,[-10847,-2959],[-10843,-2924],[-10858,-2896],[-10852,-2843]]
  ])p.wood(belt,12.5,9.7,16,.86)
  p.wood(plantation,24,7.5,12.8,.16)
  p.stand(-10892,-3014,13.8,false,4,true,'oak')
  // SP3908, Station Farm. Two short rows stand in the strip on the
  // brink of Limb Brook. Fruit standards are an inference from the
  // spacing. The two paths meet in open meadow east of the strip.
  for(const [a,b,h] of [[-11474,-1924,5.3],[-11455,-1925,6.1],[-11474,-1909,5.1],
    [-11455,-1909,5.4],[-11474,-1890,6.3],[-11456,-1888,4.9]])
    p.stand(a,b,h,false,4,true,'orchard')
  // Short stand at the footbridge, leaving the wet bend below it open.
  p.close(-11376,-1895,8.2,'pollard',4)
  p.close(-11381,-1898,5.9,'alder',4)
  p.close(-11383,-1898.8,2.7,'hazel',1.8)
  p.finish()
}
