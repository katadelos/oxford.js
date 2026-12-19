import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,pasture,lawn,clay} from '../../landscape/cover.js'
import {house,barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {run,slate,oak,sides} from '../central/highSouthStone.js'

// NLS OS 25-inch, Kidlington plate SP 503 111–513 117. The paired
// lines of the cart drive die away at the west yard. The diagonal FP
// from the turnpike passes south of the long barn and across parcel 14.
export const cuttesloweRoads=[
  [[[-664,-4598],[-622,-4605],[-565,-4617],[-500,-4629],[-435,-4647],
    [-379,-4676],[-333,-4700],[-319,-4705]],3.4,false],
  [[[-655,-4369],[-555,-4387],[-481,-4405],[-429,-4426],[-341,-4512],
    [-249,-4598],[-197,-4637],[-71,-4722],[54,-4878],[164,-5020],
    [330,-5160]],1.35,false]
]

export const cuttesloweViews=[
  ['Cutteslowe Farm',-309,-4732,43,6],
  ['Water Eaton Copse',-446,-4940,79,5]
]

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
  for(const [a,b,h] of [[-343,-4729,9],[-327,-4748,12],[-315,-4756,8],
    [-267,-4753,11],[-223,-4780,9],[-335,-4695,10],[-290,-4667,7]]){
    broadleaf(s,a,b,h,true)
  }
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
  for(const [a,b,h] of [[-721,-4837,13],[-712,-4834,9],[-704,-4793,12]]){
    broadleaf(s,a,b,h)
  }
}

// OS parcels 16 and 23. Trace the two halves of the wood separately
// so the lane keeps its broad clearing. Rows give the two ends of
// each transverse strip. Density and species within each strip inferred.
function copse(s){
  for(const strips of [
    [[-501,-5216,-407,-5238],[-506,-5144,-393,-5182],[-499,-5111,-420,-5156],
      [-457,-5057,-373,-5124],[-428,-4978,-308,-4983],[-425,-4954,-319,-4974]],
    [[-429,-4939,-324,-4960],[-439,-4925,-309,-4934],[-401,-4866,-269,-4870],
      [-355,-4805,-275,-4864]]
  ]){
    parcel([...strips.map(([a,b])=>[a,b]),...strips.map(([, ,a,b])=>[a,b]).reverse()],
      {colour:'#566436',height:.35})
    for(let i=1;i<strips.length;i++){
      const [a,b,c,d]=strips[i-1],[A,B,C,D]=strips[i]
      const rows=Math.ceil((Math.hypot(A-a,B-b)+Math.hypot(C-c,D-d))/23)
      for(let j=0;j<rows;j++){
        const t=(j+.5)/rows,x=a+(A-a)*t,y=b+(B-b)*t
        const dx=c+(C-c)*t-x,dy=d+(D-d)*t-y,n=Math.ceil(Math.hypot(dx,dy)/11)
        for(let k=0;k<n;k++){
          const r=Math.sin(38*j+71*k+a),u=(k+.5+.3*r)/n
          broadleaf(s,x+u*dx,y+u*dy+3*r,12+4*Math.cos(x+13*k))
        }
      }
    }
  }
  parcel([[-354,-4800],[-270,-4862],[-219,-4824],[-317,-4758]],pasture)
  for(let j=0;j<4;j++){
    for(let i=0;i<8+j;i++){
      const a=-344+9*j+10*i,b=-4797+10*j-7*i
      broadleaf(s,a,b,5.1+.72*Math.cos(a),true)
    }
  }
}

function fields(s){
  // OS parcels 14, 15, 17, 19, 24 and 63. Field edges are surveyed,
  // hedge cover, standards and the division between hay and grazing inferred.
  parcel([[-695,-4804],[-447,-4940],[-317,-4760],[-350,-4734],[-338,-4714],
    [-440,-4659],[-509,-4633],[-648,-4607]],pasture)
  parcel([[-512,-4627],[-430,-4647],[-335,-4695],[-311,-4684],[-291,-4626],
    [-470,-4533],[-511,-4576]],{colour:'#9e9c53',height:.36})
  parcel([[-469,-4533],[-291,-4626],[-270,-4635],[-165,-4300],[-396,-4300]],pasture)
  parcel([[-64,-4713],[169,-4782],[200,-4632],[204,-4494],[21,-4432]],
    {colour:'#a99c56',height:.43})
  for(const line of [
    [[-789,-5030],[-765,-5034],[-757,-4995],[-779,-4983]],
    [[-670,-5050],[-625,-5058],[-504,-5105]],
    [[-377,-5127],[-288,-5167],[-251,-5180]],
    [[-116,-5180],[-77,-5123]], [[-67,-5112],[41,-4967],[0,-4952],[-78,-4906],[-125,-4868],[-174,-4856],[-214,-4824]],
    [[110,-5180],[117,-5139],[149,-5044],[161,-5023]],
    [[168,-5015],[189,-4971],[210,-4913],[179,-4838],[169,-4782],[188,-4700],[201,-4646],[198,-4579],[206,-4494],[217,-4390],[257,-4300]],
    [[210,-4913],[247,-5047],[330,-5046]],[[201,-4628],[279,-4644],[330,-4661]],
    [[-446,-4936],[-404,-4866],[-354,-4800],[-270,-4862],[-242,-4846],[-205,-4794],[-267,-4759]],
    [[-354,-4800],[-317,-4758]], [[-174,-4856],[-75,-4725]],
    [[-66,-4718],[-62,-4708],[15,-4738],[169,-4782]],
    [[-62,-4708],[-17,-4597],[21,-4432],[114,-4477],[206,-4494]],
    [[21,-4432],[-165,-4337],[-150,-4300]],
    [[-649,-4605],[-509,-4634],[-442,-4658],[-378,-4694],[-340,-4714]],
    [[-517,-4621],[-517,-4592],[-511,-4576],[-491,-4565],[-470,-4533],[-431,-4431]],
    [[-427,-4420],[-396,-4300]], [[-636,-4429],[-559,-4469],[-470,-4533],[-375,-4588],[-291,-4626],[-270,-4635],[-263,-4613],[-252,-4601]],
    [[-246,-4595],[-238,-4579],[-202,-4448],[-165,-4337]],
    [[-291,-4686],[-270,-4635]], [[-260,-4690],[-242,-4623],[-198,-4646],[-77,-4724]]
  ])hedge(line,1.18)
  for(const [a,b,h] of [[-769,-5023,12],[-758,-5001,11],[-620,-5062,13],
    [-644,-4609,11],[-583,-4625,8],[-502,-4633,10],[-437,-4656,12],[-381,-4688,9],
    [-407,-4462,10],[-480,-4543,14],[-338,-4602,9],[-193,-4637,11],
    [164,-4778,11],[181,-4707,13],[199,-4560,10],[217,-4434,12],[8,-4429,10],
    [-159,-4853,12],[-105,-4878,11],[-84,-4903,8],[110,-5162,10]]){
    broadleaf(s,a,b,h,true)
  }
}

export function cutteslowe(s){
  fields(s)
  copse(s)
  farm(s)
  lodge(s)
}
