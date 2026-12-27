import {path,parcel,oval} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {run,groundLevel} from '../../architecture/range.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {deanWalk,quarryTrack} from '../../survey/widfordPastures.js'
import {standards,till,drift,thorn,rough} from './widfordFields.js'
import {fieldWall,gate} from './swinbrookWalls.js'

const chalk={colour:'#b4a583',height:0,priority:13}

// SP2712, plots 32–33. Four tree signs in the lower roundel, four
// further up the walk in Fulbrook. Keep the opening below Poulten's
// Walk Spinney. The two fields meet at a kink just above St Oswald's.
// The wall, stile and hinge side are readings of the line, not surveyed
// materials. The gate opens towards the uncut side of the meadow.
function deanBottom(g){
  standards(g,[['beech',-23729,-5968,13.7],['ash',-23716,-5963,12.8],
    ['beech',-23724,-5956,15.6],['ash',-23733,-5963,13.3],
    ['hazel',-23731,-5956,3.5],['holly',-23713,-5967,4.2]])
  oval(-23723,-5963,14.1,14.7,.21,{colour:'#646d39',height:.097*current.growth,priority:-6})
  farmTrack(deanWalk,1.08)
  const west=[-23621.7,-5684],east=[-23616.8,-5684.28]
  const edge=[[-23689,-5674],[-23645,-5682],west]
  fieldWall(edge,.88)
  fieldWall([east,[-23564,-5685],[-23539,-5687]],.91)
  gate(west,east,-1)
  drift([[-23684,-5676],[-23658,-5680],[-23640,-5684]])
  // Short steps beside the ground-level opening.
  const f=run(-23627,-5683.6,...west)
  // Each tread goes right through the wall to bear the opposite end.
  for(const [x,d,h] of [[.39,1.44,.28],[.08,.97,.55]]){
    f.box(x,groundLevel(f,x,0)+h-.078,0,.72,.156,d,'#b9a786')
  }
  f.obstacle(.24,0,1.04,1.44)
  // The FW survey mark follows the division up towards the high road.
  // Keep the oaks individually legible instead of merging their crowns
  // into a continuous line of hedge standards.
  thorn(g,[[-23601,-5829],[-23597,-5815],[-23584,-5785]],1.04,'laid')
  thorn(g,[[-23564,-5743],[-23552,-5719],[-23539,-5687]],.98)
  drift([[-23591,-5791],[-23586,-5781],[-23565,-5742]])
}

// OS SP2711, 71 and 72. The cart road runs PAST the little quarry on
// the east. No assumed excavation below the height field. Indicate the
// exposed ledges only along the hachures, fading to turf on the west.
function quarry(){
  const lip=[[-23805,-4731],[-23803,-4743],[-23790,-4746],
    [-23784,-4753],[-23764,-4755],[-23763,-4745]]
  parcel(lip,{...rough,priority:1})
  path(lip,2.61,chalk)
  for(let i=1;i<lip.length;i++){
    const f=run(...lip[i-1],...lip[i]),n=Math.ceil(f.w/1.8)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5),w=f.w/n
      const y=groundLevel(f,x,0),h=.32+.21*Math.sin(i+j*.63)
      const tilt=Math.atan2(groundLevel(f,x+w/2,0)-groundLevel(f,x-w/2,0),w)
      f.box(x,y+h-.34,0,w+.08,.62,.81,'#a28e6e',0,tilt)
      f.box(x,y+h,.07,w+.03,.133,.72,'#b9a788',0,tilt)
    }
  }
  path([[-23759,-4732],[-23767,-4735],[-23779,-4733]],3.13,chalk)
  drift([[-23818,-4726],[-23803,-4731],[-23792,-4729]])
}

function millLand(g){
  // The stepped boundary on the east comes down from the parish line.
  // Opposite it, keep the rising drive clear between two stone cheeks.
  till([[-23830,-4719],[-23762,-4731],[-23624,-4754],[-23633,-4688],
    [-23656,-4597],[-23662,-4552],[-23680,-4553],[-23686,-4533],[-23699,-4534],
    [-23743,-4405],[-23843,-4449]],'grain',1.77)
  till([[-23574,-4827],[-23219,-4787],[-23272,-4667],[-23291,-4627],[-23309,-4554],
    [-23652,-4570],[-23628,-4684],[-23612,-4756],[-23594,-4757]],'pasture')
  till([[-23527,-5096],[-23268,-5052],[-23067,-5009],[-23111,-4938],
    [-23215,-4793],[-23574,-4834],[-23575,-4893],[-23527,-4896]],'grain',.104)
  till([[-23694,-4524],[-23659,-4547],[-23309,-4538],[-23312,-4372],
    [-23292,-4208],[-23303,-4110],[-23414,-4190],[-23534,-4283],[-23734,-4399]],'grain',.049)
  till([[-24030,-4674],[-23949,-4716],[-23854,-4758],[-23836,-4722],[-23859,-4457],
    [-23976,-4493],[-24064,-4528]],'pasture')
  farmTrack(quarryTrack,2.85)
  quarry()
  const p=[-23759.8,-4734.1],q=[-23754.7,-4734.9]
  fieldWall([[-23796,-4729],p],.81)
  fieldWall([q,[-23735,-4738]],.81)
  gate(p,q,-1)
  drift([[-23764,-4704],[-23767,-4659]],'grain')
  // The mill pond side of the lane and the angled bank just above the
  // old sluice (SP2711, 40–42). Keep the bridge bearings in clear sight.
  standards(g,[['alder',-23980,-5074,9.1],['pollard',-23965,-5094,6.2],
    ['willow',-23939,-5119,7.6],['pollard',-23788,-5314,5.9],
    ['alder',-23773,-5305,8.4],['hazel',-23777,-5308,3.6]])
}

export function widfordPastures(g){
  deanBottom(g)
  millLand(g)
}
