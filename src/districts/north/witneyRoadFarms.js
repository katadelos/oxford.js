import {coggesShores} from './coggesShores.js'
import {house,barn,boundary} from './ducklington.js'
import {stoneRoof} from './burfordStone.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {standard} from '../../landscape/trees.js'

// NLS OS 25-inch mosaic SP3610–3810, Newland to Hill Farm. Plots and
// orchard extents from the sheet. Roof divisions within continuous hatch,
// elevations, tree spacing and the uses of individual sheds are inferred.
function northfield(s){
  // The double line from Newland runs east of the dotted field path.
  // Infer the last turn round the gable to the house door. A straight
  // continuation of the final bearing would run inside the wall.
  farmTrack([[-14558,-3454],[-14540,-3473],[-14500,-3486],[-14478,-3501],
    [-14469,-3517],[-14469,-3531],[-14454,-3539],[-14435,-3544],
    [-14413,-3592],[-14387,-3630],[-14376,-3661],[-14363,-3679],
    [-14351,-3700],[-14336,-3719],[-14330,-3722],[-14321,-3747],
    [-14306,-3758],[-14272,-3795],[-14261,-3818],[-14244,-3846],
    [-14226,-3867],[-14215,-3875],[-14212,-3899],[-14206,-3902],
    [-14203,-3900.1],[-14198.9,-3902.7]],3.7)
  // Plots 221–224. Two small stock yards east of the long barn.
  house([-14204,-3902,-14196,-3907],12.1,5.23,3.16,'wdw','www',stoneRoof)
  barn([-14192,-3908,-14174,-3897],4.8,2.7,1.6)
  barn([-14180,-3936,-14151,-3956],12,4.8,3.52,stoneRoof)
  barn([-14158,-3940,-14145,-3928],6.2,3.48,2.22)
  barn([-14149,-3961,-14126,-3940],5.6,3.17,2.01,stoneRoof)
  barn([-14178,-3918,-14171,-3925],7,3.4,2.16)
  barn([-14152,-3967,-14136,-3982],5.6,3.2,1.92)
  parcel([[-14196,-3918],[-14148,-3963],[-14125,-3939],[-14172,-3898]],gravel)
  path([[-14226,-3867],[-14201,-3854],[-14191,-3857],[-14170,-3889],
    [-14143,-3917],[-14129,-3920]],3.1,gravel,'track')
  boundary([[-14208,-3976],[-14181,-3961],[-14212,-3922]],1.05)
  for(const [a,b] of [[-14205,-3968],[-14194,-3959],[-14213,-3958],[-14210,-3946],
    [-14221,-3940],[-14232,-3927],[-14245,-3912],[-14255,-3900],[-14264,-3889],
    [-14248,-3881],[-14239,-3891],[-14228,-3903],[-14216,-3914]])
    standard(s,a,b,4.8+.6*Math.cos(a),'orchard',{spread:.47})
}

function shoresGreen(s){
  coggesShores(s)
  // Chosely Farm, plot 203, at the end of the straight approach.
  path([[-12896,-3371],[-12953,-3489],[-12961,-3491],[-12978,-3485]],3.9)
  house([-12994,-3498,-12978,-3503],6.46,5.12,2.94,'wwdww','wwwww',stoneRoof)
  barn([-12989,-3497,-12986,-3488],6.2,3.04,1.89)
  parcel([[-12992,-3498],[-12975,-3504],[-12961,-3485],[-12985,-3483]],gravel)
}

function hillFarm(s){
  // Plots 223 and 209a. The straight eastern drive bypasses Hill Houses.
  path([[-12300,-3599],[-12300,-3722],[-12313,-3745],[-12315,-3768],[-12305,-3849]],3.56)
  path([[-12376,-3587],[-12369,-3615],[-12367,-3634],[-12348,-3678],[-12336,-3687]],2.92)
  parcel([[-12343,-3682],[-12304,-3684],[-12304,-3652],[-12342,-3654]],gravel)
  barn([-12332,-3679,-12305,-3680],9.4,4.12,3.12,stoneRoof)
  barn([-12332,-3689,-12306,-3690],10.6,3.83,2.88,stoneRoof)
  barn([-12340,-3697,-12331,-3697],7.9,3.14,2.1)
  barn([-12339,-3696,-12339,-3682],5.4,2.85,1.85)
  barn([-12329,-3669,-12309,-3670],5.2,2.95,1.95)
  barn([-12339,-3651,-12324,-3650],4.46,2.67,1.56)
  house([-12348,-3642,-12354,-3628],4.7,4.66,2.3,'wddw','wwww',stoneRoof)
  house([-12384,-3627,-12389,-3616],8.8,4.98,2.61,'wdw','www')
  barn([-12380,-3669,-12371,-3667],5.6)
  boundary([[-12377,-3646],[-12401,-3656],[-12415,-3675],[-12413,-3689],[-12402,-3693]])
  for(const [a,b] of [[-12367,-3746],[-12352,-3740],[-12339,-3733],[-12378,-3730],
    [-12360,-3723],[-12345,-3716],[-12386,-3711],[-12370,-3704],[-12354,-3700],
    [-12395,-3695],[-12378,-3687],[-12364,-3681],[-12403,-3680],[-12386,-3673],[-12393,-3657]])
    standard(s,a,b,5.07+.68*Math.sin(b),'orchard',{spread:.47})
}

export function witneyRoadFarms(s){
  northfield(s)
  shoresGreen(s)
  hillFarm(s)
}
