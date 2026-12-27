import {parcel,path,lawn,clay} from '../../landscape/cover.js'
import {house,barn,boundary} from './ducklington.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {cuttesloweEdges,copse} from '../../survey/eatonCloses.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {timber,coppice,northRide,southRide} from './eatonWoods.js'
import {run,slate,oak,sides} from '../../architecture/range.js'

// SP 507 112. The house looks across the yards from the orchard.
// The Soden purchase dates to 1918 (Oxford History, St Sepulchre's,
// Joseph Soden, “Cutteslowe Farm”). Preserve the earlier isolated farm.
// Roofs, lost elevations, use of individual ranges and lodge bays inferred.
function farm(s){
  parcel([[-346,-4734],[-328,-4752],[-305,-4764],[-281,-4750],[-270,-4725],[-334,-4717]],lawn)
  parcel([[-338,-4715],[-272,-4731],[-261,-4694],[-284,-4688],[-265,-4634],
    [-292,-4627],[-319,-4688],[-331,-4687]],clay)
  path([[-337,-4710],[-325,-4719],[-302,-4721],[-278,-4731],[-281,-4755]],3.1)
  path([[-319,-4705],[-304,-4695],[-295,-4678],[-281,-4637]],3.8,clay)
  house([-284,-4755,-264,-4770],8.3,5.61,3.12,'ssdss','sssss',slate)
  house([-288.7,-4762,-282.7,-4766.5],9.3,4.58,2.82,'dc','cc','#82614e','l')
  boundary([[-344,-4720],[-349,-4734],[-329,-4755],[-312,-4763]])
  boundary([[-280,-4750],[-271,-4755],[-265,-4735]])
  barn([-342,-4735,-336,-4741],4.3)
  barn([-298,-4744,-294,-4745],5.2)
  // Two courts sharing a cross range. The entrance on its west end
  // and the passage beside the east barn both lead into the stackyard.
  barn([-266,-4710,-269,-4728],7.7,4.21,3.33,slate)
  barn([-271,-4720,-305,-4708],5.43,3.22,2.07)
  barn([-266,-4694,-268,-4707],4.7,2.8,1.74)
  barn([-289,-4691,-300,-4700],4.05)
  barn([-278,-4693,-289,-4691],4.05)
  barn([-329,-4689,-318,-4693],3.8)
  barn([-303,-4678,-308,-4689],5.38,3.05,1.81)
  barn([-292,-4653,-298,-4670],6.31,3.32,2.39,slate)
  barn([-285,-4629,-292,-4650],6.17,3.87,2.66)
  timber(s,[
    ['maple',-343,-4729,9],['oak',-327,-4748,12],['ash',-315,-4756,8],
    ['elm',-267,-4753,11],['maple',-223,-4780,9],['ash',-335,-4695,10],
    ['maple',-290,-4667,7]
  ])
}

// Water Eaton Lodge sits on the north side of the splay. Keep the
// drive open between the gateposts and the small enclosure opposite.
function lodge(s){
  parcel([[-730,-4846],[-721,-4855],[-699,-4833],[-700,-4822],[-718,-4815]],lawn)
  house([-714,-4817,-700,-4822],5.7,3.28,2.75,'ccdc','',slate,'lr')
  boundary([[-719,-4814],[-728,-4845],[-723,-4851]])
  boundary([[-716,-4799],[-701,-4805],[-700,-4783],[-709,-4780]])
  const gate=run(-714,-4816,-710,-4808)
  for(const k of sides){
    gate.box(k*3,.46,0,.55,2.64,.55,'#b4a581')
    gate.box(k*3,1.84,0,.71,.21,.71,'#d0c09c')
    gate.obstacle(k*3,0,.55,.55)
    for(let j=0;j<5;j++)gate.box(k*3,.29+j*.245,1.86,.09,.106,3.09,oak)
    gate.beam(k*3,.29,.34,k*3,1.26,3.4,.09,oak)
  }
  timber(s,[
    ['oak',-721,-4837,13],['ash',-712,-4834,9],['oak',-704,-4793,12]
  ])
}

// OS parcels 16 and 23. Trace the two halves of the wood separately
// so the lane keeps its broad clearing. The regular symbols south of
// the copse belong to orchard 23. Retain the four staggered ranks.
function orchard(s){
  coppice(s,copse[0],50716,[[-448,-5154,19,26],[-381,-4981,13,21]],northRide)
  coppice(s,copse[1],50723,[[-338,-4901,23,18]],southRide)
  const fruit=[]
  workedField({points:[[-354,-4800],[-270,-4862],[-219,-4824],[-317,-4758]],use:'orchard'})
  for(let j=0;j<4;j++){
    for(let i=0;i<8+j;i++){
      const a=-344+9*j+10*i,b=-4797+10*j-7*i
      fruit.push(['orchard',a,b,5.1+.72*Math.cos(a)])
    }
  }
  timber(s,fruit)
}

function fields(s){
  // OS parcels 14, 15, 17, 19, 24 and 63. Field edges are surveyed,
  // hedge cover, standards and the division between hay and grazing inferred.
  workedField({points:[[-695,-4804],[-447,-4940],[-317,-4760],[-350,-4734],[-338,-4714],
    [-440,-4659],[-509,-4633],[-648,-4607]],use:'pasture'})
  workedField({points:[[-512,-4627],[-430,-4647],[-335,-4695],[-311,-4684],[-291,-4626],
    [-470,-4533],[-511,-4576]],use:'hay'})
  workedField({points:[[-469,-4533],[-291,-4626],[-270,-4635],[-165,-4300],[-396,-4300]],use:'pasture'})
  workedField({points:[[-64,-4713],[169,-4782],[200,-4632],[204,-4494],[21,-4432]],use:'hay'})
  timber(s,[[-769,-5023,12],[-758,-5001,11],[-620,-5062,13],
    [-644,-4609,11],[-583,-4625,8],[-502,-4633,10],[-437,-4656,12],[-381,-4688,9],
    [-407,-4462,10],[-480,-4543,14],[-338,-4602,9],[-193,-4637,11],
    [164,-4778,11],[181,-4707,13],[199,-4560,10],[217,-4434,12],[8,-4429,10],
    [-159,-4853,12],[-105,-4878,11],[-84,-4903,8],[110,-5162,10]]
    .map(([a,b,h])=>[h>=12?'oak':h<10?'maple':'ash',a,b,h]))
}

export function cutteslowe(s){
  farmlandV2(s,{boundaries:cuttesloweEdges})
  fields(s)
  orchard(s)
  farm(s)
  lodge(s)
}
