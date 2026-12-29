import {withSite} from '../../core/site.js'
import {run,face,pitch,pi,sides,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {parcel,path,gravel,lawn,pasture} from '../../landscape/cover.js'
import {house,barn} from '../north/ducklington.js'
import {light} from '../north/duckRanges.js'
import {dryWall} from '../north/duckWalls.js'
import {hovel} from '../north/fulbrookPlots.js'
import {chimney,well,stone,dress,board,slab,apron} from '../north/curbridgeRanges.js'
import {estatePlanting} from '../north/blenheimWoods.js'
import {roads} from '../../survey/signet.js'
import {burfordRoadLinks} from '../../survey/burfordRoad.js'
import {signetWoods} from '../../survey/signetFields.js'

// OS 25-inch SP2410, 1913. NHLE 1266324 (amended 2022) fixes the
// listed range in the southern close, SP24710 10156. Its porch faces
// the narrow garden, away from the approach through the working yard.
// Intervals, roof pitch, porch section and disposition of the lights
// within the three openings are inferred.
function southFarm(){
  const f=run(-26295.3,-3649.8,-26280.1,-3658.56),depth=7.46
  const {front,rear}=streetRange({id:'signet/farm-south',period:1913,
    source:'OS 25-inch SP2410, plot 213. NHLE 1266324',
    inferred:'Wall heights, porch section, spacing, joinery and stack pots',
    wall:stone,depth,eaves:5.24,roof:{rise:3.31,cover:slab},gableEnds:sides},f)
  for(const [x,n] of [[-6.07,3],[-1.6,2],[5.97,3]]){
    light(front,'lower-'+x,x,1.46,n*.58,1.29,false,n)
    light(front,'upper-'+x,x,4.13,n*.517,1.16,false,n)
  }
  for(const x of [-6.72,-2.46,1.48,5.94]){
    light(rear,'chamber-'+x,x,4.12,1.12,1.15)
    if(x!==1.48)light(rear,'court-'+x,x,1.46,1.17,1.08)
  }
  rear.door({id:'yard',x:1.48,width:1.02,height:2.01,sill:gradedSill(rear,1.48,1.02),kind:'boarded',paint:board})
  const x=1.6,sill=gradedSill(front,x,1.16)
  front.door({id:'hall',x,width:1.08,height:2.04,sill,paint:'#405043',kind:'boarded'})
  // The rake dies into the blank wall between the two right windows.
  const p=face(f,x,0)
  for(const k of sides){
    const u=k*.918
    p.box(u,1.02,.847,.332,2.98,1.704,stone)
    p.box(u,2.472,.862,.397,.12,1.766,dress)
    p.obstacle(u,.847,.332,1.704)
    p.box(u*.885,1.084,1.637,.141,2.39,.186,dress)
  }
  p.box(0,2.362,1.58,1.742,.281,.246,dress)
  p.box(0,sill-.153,.94,1.515,.286,1.93,dress)
  p.box(0,sill-.245,1.976,1.754,.209,.256,dress)
  pitch(face(p,0,.86,pi/2),0,2.49,0,1.78,2.17,1.078,slab,stone)
  for(const u of [-8.11,-3.57,8.11])chimney(f,u,-depth/2,8.55,u>0,1.06,.76)
  path([p.survey(0,1.96),[-26283,-3647],[-26277,-3649]],1.24,gravel)
  parcel([[-26296,-3649],[-26280,-3658],[-26276,-3650],[-26284,-3645],[-26290,-3644]],lawn)
}

function southYard(){
  // SP2410, 213–214. One range flanks the road, the other turns
  // round the pump. Keep the gap from the ford into the garden.
  southFarm()
  house([-26301.2,-3646.6,-26295.3,-3649.8],4.69,4.08,2.1,'dw','ww',slab,'l')
  barn([-26332.5,-3663.1,-26323.8,-3670.1],4.72,2.64,1.62,slab)
  barn([-26326.6,-3657.2,-26336.8,-3648.4],4.8,3.3,1.75,slab)
  barn([-26308.9,-3675.7,-26301,-3680.9],4.8,3.09,1.89,slab)
  barn([-26298.8,-3670.2,-26294.8,-3664],4.04,2.76,1.72,slab)
  barn([-26310.1,-3647.7,-26299.9,-3635.2],6.71,3.69,2.52,slab)
  house([-26299.9,-3635.2,-26287,-3619.7],7.7,4.89,2.98,'wdwwdw','www',slab,'lcr')
  hovel('signet/road-shed',[-26272,-3638.5,-26258.9,-3613.6],4.61,2.68,1.79,slab,'OS SP2410 plot 214')
  well(-26289,-3628,-.56)
  parcel([[-26326,-3663],[-26307,-3674],[-26298,-3661],[-26316,-3652]],apron)
  parcel([[-26308,-3646],[-26291,-3643],[-26271,-3639],[-26260,-3612],[-26284,-3611]],apron)
  dryWall([[-26324,-3671],[-26316,-3677],[-26310,-3671]],1.31)
  dryWall([[-26335,-3648],[-26340,-3655],[-26336,-3659]],1.18)
  dryWall([[-26327,-3656],[-26320,-3646],[-26314,-3650]],1.36)
  dryWall([[-26280,-3658],[-26275.6,-3650.4],[-26281,-3647.1]],1.09)
  dryWall([[-26286,-3619],[-26283,-3613],[-26273,-3612],[-26259,-3614]],1.28)
  path([[-26277,-3645],[-26291,-3638],[-26307,-3644]],2.95,apron)
}

function northYard(){
  // RCHME BF083637 identifies the north farm separately. SP2410
  // shows two courts at different angles, with the barn returning
  // towards the trees in 212. Elevations here and at the outfarms
  // use Windrush valley analogues, including the open cattle sheds.
  house([-26329.3,-3708.9,-26344.7,-3726.1],9.46,5.42,3.19,'wwdww','wwwww',slab,'lcr')
  house([-26348.6,-3722,-26344.7,-3726.1],5.12,4.93,2.26,'dw','w',slab,'l')
  barn([-26339.2,-3710.7,-26352.4,-3697.4],7.58,4.23,2.63,slab)
  barn([-26351.7,-3698,-26358,-3691.4],5.68,3.29,2.05,slab)
  hovel('signet/long-fold',[-26310.3,-3707.5,-26350.1,-3680],4.02,2.47,1.81,slab,'OS SP2410 north fold')
  barn([-26362.3,-3726.2,-26347.6,-3742.9],5.48,3.6,2.2,slab)
  barn([-26373.4,-3724.4,-26367.1,-3732.1],3.07,2.52,1.33,slab)
  barn([-26387,-3733,-26384.1,-3736.4],2.89,2.27,1.13,slab)
  dryWall([[-26383,-3736],[-26350,-3709],[-26356,-3702],[-26358,-3695]],1.2)
  dryWall([[-26347,-3743],[-26337,-3732],[-26330,-3736],[-26318,-3721]],1.45)
  dryWall([[-26358,-3691],[-26351,-3681]],1.4)
  dryWall([[-26304,-3698],[-26291,-3681]],.91)
  parcel([[-26357,-3689],[-26324,-3719],[-26310,-3706],[-26346,-3680]],apron)
  parcel([[-26409,-3715],[-26384,-3734],[-26354,-3709],[-26367,-3683],[-26385,-3692]],pasture)
}

// The three cottage groups lie on different lines. At the spring the
// barn and two cottages front the footpath rather than the cart lane.
function spring(){
  house([-26480.6,-3938.3,-26461.2,-3938.6],6.15,4.76,2.79,'wdwwdw','wwww',slab,'lcr')
  house([-26448.9,-3937,-26439.1,-3937.3],5.16,4.55,2.74,'wdw','ww',slab)
  dryWall([[-26458,-3935],[-26459,-3923],[-26478,-3920],[-26478,-3937]],1.03)
  dryWall([[-26436.7,-3940],[-26436.7,-3934],[-26438.4,-3934],[-26437.7,-3914]],.93)
  barn([-26430.2,-3863.2,-26424.1,-3869.1],4.12,2.81,1.82,slab)
  house([-26518.7,-3847.2,-26498.9,-3839.9],5.11,4.81,2.64,'wdwwdw','wwww',slab,'lcr')
  barn([-26507,-3854,-26503.2,-3852.7],3.03,2.72,1.76,slab)
  hovel('signet/spring-shed',[-26512,-3831.6,-26524,-3836.1],3.52,2.48,1.28,slab,'OS SP2410 plot 207')
  dryWall([[-26529,-3849.5],[-26521,-3846.8],[-26517,-3858]],.83)
  dryWall([[-26517,-3858],[-26494,-3855],[-26498,-3838]],.91)
  dryWall([[-26482,-3862],[-26458,-3861],[-26455,-3852]],.83)
  // Plot 201, on the other side of the water from the footpath.
  barn([-26633,-3891.5,-26614,-3885.4],5.15,3.13,2.02,slab)
  house([-26632.8,-3891.7,-26640.1,-3877.4],5.56,4.65,2.87,'wdww','www',slab)
  barn([-26640.6,-3872.3,-26628.4,-3866],4.16,2.57,1.7,slab)
  dryWall([[-26629,-3866],[-26621,-3865],[-26615,-3872]],1.34)
  // A small masonry pump house and the narrow approach off the lane.
  // Only the footprint is recorded. The wheel and plumbing are unknown.
  barn([-26421.4,-3840.6,-26417.6,-3843.9],4.28,2.49,1.93,slab)
  path([[-26438,-3846],[-26425,-3846],[-26422,-3844]],1.47)
  parcel([[-26415,-3860],[-26392,-3877],[-26377,-3830],[-26397,-3839]],pasture)
  parcel([[-26479,-3839],[-26455,-3845],[-26460,-3820],[-26473,-3827]],lawn)
  // Paired lines on the east side enclose the allotments. The narrow
  // beds and gaps between them are inferred inside those two boundaries.
  for(let i=0;i<7;i++){
    const a=-26348+i*10.56,b=-3864-i*4.63
    parcel([[a,b],[a+9,-4+b],[a-3,b-31],[a-12,b-27]],
      {...pasture,colour:i%2?'#736344':'#858647',height:i%2?.052:.16})
  }
  for(const side of [
    [[-26369,-3949],[-26370,-3910],[-26368,-3870],[-26364,-3857]],
    [[-26362,-3842],[-26350,-3814],[-26339,-3794]],
    [[-26333,-3784],[-26315,-3750],[-26295,-3719]],
    [[-26383,-3874],[-26378,-3847],[-26365,-3810]],
    [[-26371,-3826],[-26378,-3823],[-26388,-3807]],
    [[-26327,-3761],[-26308,-3728],[-26295,-3707]]
  ])dryWall(side,.92)
}

// SP2510–2709. The two Sturt farms are on separate roads. Preserve
// the nearly square barn with its small side projections beside the
// stream, and the long court and detached house on the high ground.
function farms(){
  house([-25555.8,-3437.5,-25543.8,-3437.2],6.64,5.14,2.78,'wdw','www',slab)
  barn([-25572,-3457,-25572,-3444.2],7.34,4.23,2.86,slab)
  barn([-25571.7,-3450.4,-25565.2,-3450.7],4.17,2.82,1.78,slab)
  barn([-25534.9,-3463.4,-25535.6,-3450],4.11,2.75,1.62,slab)
  hovel('signet/sturt-byre',[-25559.4,-3432.2,-25577.2,-3432.2],4.13,2.37,1.5,slab,'OS SP2509 plot 232')
  barn([-25546.3,-3432.1,-25546.3,-3422],4.08,2.55,1.53,slab)
  dryWall([[-25575,-3441],[-25575,-3485],[-25531,-3471],[-25533,-3464]],1.04)
  dryWall([[-25574,-3428],[-25574,-3413],[-25537,-3416],[-25534,-3450]],1.19)
  path([[-25578,-3436],[-25565,-3435],[-25558,-3437]],3.28,apron)
  // The pump house is tucked into a step on the left bank.
  barn([-25328.5,-3164,-25321.9,-3164.7],3.6,2.44,1.56,slab)
  well(-25326,-3160,.12)
  // SP2609, 243–4. Leave the wider opening opposite the cart shed.
  house([-24753.8,-3477.6,-24759.7,-3488.2],7.51,5.31,3.28,'wdww','www',slab)
  barn([-24746,-3502.4,-24737.4,-3507.6],4.31,2.71,1.68,slab)
  barn([-24762,-3540,-24751,-3515.8],6.12,3.91,2.57,slab)
  hovel('signet/down-shed',[-24772,-3513,-24774,-3520],4.1,2.6,1.81,slab,'OS SP2609 plot 243')
  barn([-24772,-3513,-24766,-3515.7],4.14,2.85,1.64,slab)
  dryWall([[-24781,-3540],[-24761,-3550],[-24752,-3530]],1.37)
  dryWall([[-24780,-3533],[-24777,-3523]],1.32)
  dryWall([[-24775,-3509],[-24770,-3494],[-24760,-3498]],1.12)
  dryWall([[-24768,-3488],[-24764,-3471],[-24749,-3480]],1.12)
  // SP2510, Whitehills Farm at the first milestone.
  house([-25117,-4019.5,-25099.7,-4012],6.46,5.21,2.97,'wwdw','www',slab)
  barn([-25117.4,-4019.6,-25124.6,-4001.2],4.04,3.04,1.68,slab)
  barn([-25118,-4025,-25115.2,-4032.4],6.07,3.62,2.18,slab)
  barn([-25087.8,-4086.7,-25058.2,-4074.2],4.58,2.86,1.64,slab)
  dryWall([[-25125,-4001],[-25114,-3997]],1.23)
  dryWall([[-25109,-3994],[-25104,-3993],[-25097,-4012]],1.03)
  // SP2511, St Andrew's House. The small service range faces the drive.
  house([-25071,-4742.3,-25059.6,-4732.9],7.79,5.58,3.06,'wdw','www',slab)
  barn([-25074.5,-4738.2,-25065.6,-4731.6],3.14,2.68,1.53,slab)
  barn([-25051,-4731.4,-25047.7,-4728.8],3.83,2.75,1.41,slab)
  path([[-25076,-4670],[-25051,-4716],[-25055,-4728]],2.73)
  // The L-shaped shelter in 58 and the smaller open fold in 104.
  barn([-24675.8,-4640.6,-24653.6,-4634],6.41,3.42,2.17,slab)
  hovel('signet/down-fold',[-24678,-4630,-24674,-4640],4.32,2.61,1.34,slab,'OS SP2611 plot 58')
  barn([-24201,-4306,-24205,-4290],2.85,2.5,1.49,slab)
  barn([-24201,-4306,-24190,-4302],3.12,2.6,1.56,slab)
  hovel('signet/field-fold',[-24190,-4302,-24194,-4287],2.94,2.36,1.34,slab,'OS SP2610 plot 104')
  dryWall([[-24194,-4287],[-24201,-4289]],1.31)
  // Stonelands. Two distant clusters on the same field boundary.
  house([-23189,-3369,-23188,-3353],6.37,4.72,2.86,'wwdw','www',slab)
  barn([-23193,-3367,-23193,-3361],3.74,2.58,1.47,slab)
  barn([-23244,-3428,-23225,-3426],5.96,3.72,2.56,slab)
  barn([-23225,-3434,-23224,-3440],3.62,2.61,1.51,slab)
  house([-23339,-3520,-23340,-3509],5.56,4.61,2.81,'wdw','ww',slab)
  barn([-23351,-3510,-23340,-3509.5],3.33,2.73,1.69,slab)
  path([[-23359,-3550],[-23359,-3521],[-23353,-3517]],2.5)
  parcel([[-23188,-3350],[-23138,-3353],[-23154,-3344],[-23193,-3341]],lawn)
}

function planting(s){
  const p=estatePlanting(s,[roads,burfordRoadLinks])
  for(const plot of signetWoods)p.wood(...plot)
  p.line([[-26387,-3801],[-26423,-3834]],11,9,14)
  p.line([[-26337,-3791],[-26287,-3719]],16,10,17)
  p.line([[-26392,-3730],[-26363,-3691]],9,5,8,0,'orchard')
  p.line([[-23175,-3349],[-23140,-3353]],8,9,13)
  for(const [a,b,h] of [[-26201,-5009,18],[-26082,-4949,16],[-26316,-4090,9],
    [-26405,-3856,12],[-26391,-3867,14],[-26384,-3842,11],[-26477,-3854,10],
    [-26392,-3716,8],[-26383,-3699,7],[-26373,-3701,7],[-26365,-3698,6],
    [-26389,-3709,6],[-26374,-3689,7],[-26295,-3742,11],[-26282,-3723,13],
    [-26260,-3687,9],[-26163,-3430,16],[-25960,-3558,13],[-25810,-3487,11],
    [-25589,-3333,10],[-25544,-3412,11],[-25038,-3173,17],[-24957,-3517,9],
    [-24722,-3546,12],[-24655,-3188,13],[-23179,-3344,10]])p.stand(a,b,h)
  p.finish()
}

export function signet(){
  spring()
  northYard()
  southYard()
  farms()
  withSite(null,(_,s)=>planting(s))
}
