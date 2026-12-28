import {Color} from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {path} from '../../landscape/cover.js'
import {wetRoot} from '../../landscape/sedges.js'
import {plantings} from '../../landscape/v2/habitat.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'

// The 1900 view from above the bend (Taunt POX0091306) looks straight
// across 108. Remove the inferred screen of pollards and alders below
// that sight line. Retain the stands along the Horseshoe and both sides
// of the New Mill cut, including the trained fruit trees in 26.
function standards(g){
  const trees=plantings('windrush').filter(({a,b})=>!(a> -17000&&a< -16860&&b< -5220))
  // SP3211–3410. Species, heights and individual stems are inferred.
  // Keep the ridge above the mill broken. No regular avenue beside
  // Crawley Bridge, no second belt through the mapped wood at Tub Hole.
  for(const [species,a,b,height] of [
    // SP3311. Short, spreading fruit trees in Manor Farm 93a.
    ['orchard',-17048,-5497,5.3],['orchard',-17029,-5493,4.6],['orchard',-17013,-5488,5.2],
    ['orchard',-17048,-5482,4.3],['orchard',-17032,-5474,4.7],['orchard',-17051,-5466,4.9],
    ['orchard',-17036,-5463,4.6],['orchard',-17014,-5473,5.4],['orchard',-16998,-5464,5.1],
    ['orchard',-16983,-5460,4.9],['orchard',-16956,-5454,4.6],['orchard',-16964,-5446,4.3],
    ['elm',-17412,-5309,13.4],['elm',-17419,-5315,10.7],
    ['ash',-17313,-5315,11.2],['willow',-17210,-5302,8.3],
    ['alder',-17450,-4937,7.7],['pollard',-17455,-4931,5.8],
    ['alder',-17392,-4993,10.5],['willow',-17315,-5051,8.4],
    ['pollard',-17295,-5106,5.3],['pollard',-17289,-5164,7],
    ['alder',-17285,-5187,7.9],['willow',-17306,-4866,8.4],
    ['elm',-17134,-5388,11.5],['ash',-17107,-5387,8.1],
    ['willow',-17008,-5307,9.8],['pollard',-17001,-5304,7.4],
    ['ash',-16864,-5310,10.3],['hazel',-16861,-5299,3.3],
    ['blackthorn',-16856,-5283,3.1],['ash',-16836,-5038,9.3],
    ['hazel',-16823,-4901,4.5],['blackthorn',-16818,-4915,3.6],
    ['ash',-16527,-4820,10.7],['elm',-16434,-4759,13.6],
    ['ash',-16515,-4576,9.8],['hazel',-16503,-4542,4.4],
    ['oak',-16499,-4467,11.3],['ash',-16496,-4443,9.1],
    ['pollard',-16648,-4401,6.7],['alder',-16636,-4402,9.1],
    ['pollard',-16537,-4334,6.1],['alder',-16472,-4349,8.6],
    ['willow',-16426,-4353,7.5],['pollard',-16397,-4348,5.8],
    ['pollard',-16309,-4347,6.6],['alder',-16273,-4334,8.5],
    ['willow',-16227,-4242,9.5],['pollard',-16290,-4131,5.8],
    // SP3311 broadleaves in the long tapered plantation (111).
    // Start at the pinch, then fan out above the mixed wood.
    ['elm',-17261,-5076,12.4],['ash',-17260,-5062,10.3],
    ['hazel',-17264,-5055,4.8],['oak',-17261,-5042,13.6],
    ['elm',-17264,-5034,11.7],['ash',-17262,-5019,9.8],
    ['ash',-17259,-5008,13.3],['hazel',-17266,-5005,4.4],
    ['oak',-17263,-4994,10.7],['elm',-17266,-4982,14.1],
    ['ash',-17260,-4977,12],['elm',-17269,-4961,11.6],
    ['hazel',-17265,-4950,4.2],['ash',-17271,-4946,13.6],
    ['oak',-17266,-4936,14.3],['ash',-17275,-4925,11.3],
    ['elm',-17273,-4914,12.5],['hazel',-17267,-4905,4.6]
  ])trees.push({species,a,b,height,seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0})
  plantStand(g,trees)
}

// The north plateau already has OS divisions through burfordFields.
// Floodplain ditches and fences are set out in crawleyLandscape. These
// are the remaining single lines interpreted as laid or cut thorn. Keep
// the two cart openings on the Bury Croft side, and leave the F.P. and
// the gap to the fold completely open. Management and width are choices.
const thorn={hawthorn:7,blackthorn:2,hazel:1}
const scrub={blackthorn:5,hazel:3,hawthorn:2}
const bottom={colour:'#757d42',height:.27,priority:3}
const fringe={colour:'#858c46',height:.37,priority:2}
function hedges(g){
  for(const [height,management,brush,species,points] of [
    [1.07,'laid',-1,thorn,[[-16454.3,-4965.6],[-16459.8,-4954.4]]],
    [1.12,'laid',1,thorn,[[-16495.8,-4398],[-16495.1,-4390]]],
    [1.07,'laid',-1,thorn,[[-16462,-4950],[-16499,-4878],[-16531,-4812]]],
    [1.36,'trimmed',-1,thorn,[[-16531,-4812],[-16470,-4783],[-16394,-4747]]],
    [1.12,'laid',1,thorn,[[-16623,-4608],[-16553,-4584],[-16526,-4576],[-16504,-4574],[-16501,-4537],[-16496,-4403]]],
    [1.64,'overgrown',-1,scrub,[[-17006,-5384],[-17134,-5388],[-17194,-5360],[-17247,-5335]]],
    [1.18,'laid',1,thorn,[[-17274,-5349],[-17204,-5396],[-17130,-5438],[-17062,-5441]]],
    [1.14,'trimmed',1,thorn,[[-16571,-5031],[-16630,-4936],[-16680,-4859]]]
  ]){
    path(points,3.05,fringe)
    path(points,1.52,bottom)
    laidHedge(g,points,height,{management,brush,species})
  }
}

const palette=colours=>colours.map(c=>new Color(c))
const sedge=palette(['#65793b','#798944','#8d9647','#939244'])
const fescue=palette(['#929748','#9d9b56','#b4a360','#808d45'])
const heads=palette(['#705435','#957640','#ccb272','#cfbe7c'])
const flowers=palette(['#d1bcca','#bf99a6','#dfc76c','#d9d7ac'])

// The channel already has a graded fringe and in-stream rushes upstream
// of New Mill. Grow the taller fans on the damp landward side of breaks
// in the turf. Fold the drying blades back towards the ground. On the
// quarry lip use fine tufts and the occasional flower among seed heads.
export function margin(points,wet){
  const rand=random(points[0][0]*149+points[0][1]),tones=wet?sedge:fescue
  path(points,wet?2.1:1.68,wet?{colour:'#798848',height:.36}:{colour:'#9f995a',height:.22})
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),blade=mouldings(f,90)
    for(let x=-f.w/2+.6;x<f.w/2-.5;x+=.61+rand()*.91){
      const phase=2.9*rand(),z=.43*Math.sin(x*.67)+.53*rand()-.27
      const extent=.56+.38*Math.sin(x*.93+phase*.44)+.19*rand()
      if(extent<.43)continue
      const bank=wet?wetRoot(...f.survey(x,z)):undefined
      // At Witney only the marked pockets below the path retain a
      // little short growth. Keep the wheel cheek and the tread clear.
      if(bank?.tread>.04||bank?.firm&&bank.distance<.68)continue
      const y=bank?bank.height-f.datum-.038:groundLevel(f,x,z)
      const short=bank?.firm
      const h=(short?.32:wet?.86:.48)*extent*(.47+.53*current.growth)
      for(let j=0;j<(wet?14:9);j++){
        const a=j*2.4+phase,s=Math.sin(a),c=Math.cos(a)
        const spread=(.13+rand()*.22)*extent,H=h*(.68+.32*rand())
        const width=short?.009:wet?.018:.016,base=wet?.018+rand()*.024:.08+rand()*.084
        function at(r,height,side=0){
          return [x+c*(base+spread*r)+side*s,y+H*height,z+s*(base+spread*r)-side*c]
        }
        const colour=tones[j%4]
        const left=at(.24,.74,-width*.68),right=at(.24,.74,width*.68)
        blade(colour,at(0,-.21,-width),at(0,-.21,width),right,left)
        blade(colour,left,right,at(1,.85+rand()*.45-spread))
        if(j%5===0){
          const ear=at(.37,1.13)
          blade(tones[1],at(.03,.44,-.008),at(.03,.44,.008),ear)
          if(wet||rand()>current.bloom*.42)
            blade(heads[wet?j%2:2+j%2],ear,at(.36,1.04,.025),at(.43,1.27))
          else for(let k=0;k<4;k++){
            const r=k*Math.PI*.5
            const petal=q=>[ear[0]+.038*Math.cos(q),ear[1]+.016,ear[2]+.038*Math.sin(q)]
            blade(flowers[(i+j)%4],ear,petal(r),petal(r+1.52))
          }
        }
      }
    }
  }
}

// Above the V2 drill fields the changing grass height gives the body of
// the crop. At first sight across the headland, carry the flag leaves and
// the bowed heads a little higher, stopping in the same short bout.
const corn=palette(['#96984b','#8a9144','#a2a555','#7c8c42'])
const ears=palette(['#b1aa59','#ceb96d','#b8b967','#b1ae61'])
export function cornDrill(from,to,seed,height){
  if(current.grain<.22)return
  const f=run(...from,...to),draw=mouldings(f,48),rand=random(seed*103)
  for(let i=-1;i<=1;i++){
    for(let x=-f.w/2;x<f.w/2;x+=.095+rand()*.092){
      const z=i*.27+.09*rand(),y=groundLevel(f,x,z)-.04,H=height*(.98+rand()*.3)
      const lean=.068+.052*rand(),a=rand()*6.28,s=Math.sin(a),c=Math.cos(a)
      function stalk(t,w=0){
        return [x+t*t*lean+s*w,y+H*t,z+.038*t*c-c*w]
      }
      const tint=corn[(i+seed+1)%4]
      draw(tint,stalk(0,-.008),stalk(0,.008),stalk(1,.005),stalk(1,-.005))
      const tip=stalk(.8)
      draw(tint,stalk(.54),[tip[0]+.051*c,tip[1],tip[2]+.051*s],
        [tip[0]+.16*c,tip[1]+.032,tip[2]+.16*s])
      const husk=ears[Math.floor(rand()*ears.length)]
      const end=stalk(1.13)
      draw(husk,stalk(.96),stalk(1.045,-.016),end,stalk(1.045,.016))
      draw(husk,stalk(1.08,-.009),end,[end[0]+.083,end[1]+.043,end[2]+.018*c])
    }
  }
}

// Broad-leaved root crop. Continue a few paired drills into view where
// the field can be seen end-on from the lane. Reuse the survey bearing
// and offsets of the cover strokes, in one local batch per 24 m cell.
const brassica=palette(['#7b8b4d','#647e42','#94a358','#879553'])
export function rootDrill(from,to,seed){
  const f=run(...from,...to),leaf=mouldings(f,55),rand=random(seed)
  for(const side of [-1,1]){
    for(let x=-f.w/2;x<f.w/2;x+=.31+.12*rand()){
      if(rand()<.16)continue
      const z=.22*side+.04*rand(),y=groundLevel(f,x,z)-.025
      const scale=(.62+rand()*.53)*current.growth
      for(let i=0;i<6;i++){
        const a=i*2.4+x,c=Math.cos(a),s=Math.sin(a)
        const h=scale*(.19+rand()*.12),r=scale*(.1+rand()*.09)
        const p=(u,v,w)=>[x+u*r*c+w*s,y+h*v,z+u*r*s-w*c]
        const left=p(.57,.71,-.047*scale),right=p(.57,.71,.047*scale)
        const mid=p(.6,.61,0),base=p(0,0,0),tip=p(1,.9+.23*rand(),0)
        leaf(brassica[i%4],base,left,tip,mid)
        leaf(brassica[(i+1)%4],base,mid,tip,right)
      }
    }
  }
}

export function crawleyFlora(g){
  standards(g)
  hedges(g)
  // SP3410. Rush symbols fill the wedge immediately above the boards.
  // Leave the transverse F.B.s, subsidiary crossings and paths open.
  for(const line of [
    [[-16580,-4193],[-16569,-4190],[-16554,-4187],[-16544,-4186]],
    [[-16530,-4187],[-16519,-4188],[-16503,-4186]],
    [[-16481,-4175],[-16470,-4174],[-16459,-4172],[-16442,-4171]],
    [[-16442,-4181],[-16437,-4191],[-16432,-4201]],
    [[-16371,-4144],[-16353,-4140],[-16342,-4138]],
    [[-16622,-4378],[-16637,-4382],[-16652,-4383]],
    [[-16521,-4325],[-16512,-4324],[-16502,-4324]],
    [[-16481,-4350],[-16457,-4348],[-16433,-4350]],
    [[-16882,-4313],[-16875,-4309],[-16868,-4305]],
    [[-17001,-5432],[-16994,-5421],[-16978,-5415]],
    [[-16981,-5400],[-16989,-5394],[-16993,-5392]],
    [[-16963,-5251],[-16938,-5256],[-16922,-5259]],
    [[-16913,-5336],[-16898,-5316],[-16885,-5292]],
    [[-17296,-5162],[-17294,-5149],[-17294,-5130]],
    [[-17481,-4780],[-17474,-4770],[-17464,-4756]]
  ])margin(line,true)
  for(const line of [
    [[-16804,-4944],[-16813,-4925],[-16824,-4891]],
    [[-16837,-5023],[-16843,-5010],[-16850,-4994]],
    [[-16845,-5317],[-16832,-5295],[-16812,-5263]],
    [[-16545,-5016],[-16560,-4992],[-16574,-4969]],
    [[-16464,-4941],[-16474,-4921],[-16479,-4911]],
    [[-16332,-4810],[-16348,-4792],[-16364,-4772]],
    [[-16556,-4397],[-16539,-4392],[-16517,-4385]],
    [[-17188,-5025],[-17196,-5002],[-17206,-4970]],
    [[-17295,-4743],[-17283,-4756],[-17276,-4771]]
  ])margin(line,false)
}
