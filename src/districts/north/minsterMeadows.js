import {path,parcel,oval} from '../../landscape/cover.js'
import {habits} from '../../landscape/v2/stand.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {current} from '../../landscape/v2/season.js'
import {osier} from './millOsier.js'
import {minsterLovellPaths} from '../../survey/minsterLovell.js'
import {meadows,divisions,millApproach} from '../../survey/minsterMeadows.js'

const growth=current.growth
const rough={colour:'#84904a',height:.29*growth,priority:4}
const bottom={colour:'#66683b',height:.058*growth,priority:5}
const damp={colour:'#71844a',height:.37*growth,priority:3}
const bite={colour:'#85934d',height:.113*growth,priority:3}
const worn={colour:'#948661',height:.024*growth,priority:9}

function seedAt(a,b){
  return (Math.imul(Math.round(a*10),73856093)^Math.imul(Math.round(b*10),19349663))>>>0
}

function record([a,b,height,species]){
  return {a,b,height,species,seed:seedAt(a,b)}
}

export function minsterStand(g,rows){
  plantStand(g,rows.map(record))
}

// Surrounding standards use the same regional crown batches as the
// county. Keep the individual trunks in the district's obstacle survey.
export function timber(g,rows){
  const trees=rows.map(record)
  for(const t of trees){
    const form=habits[t.species],d=t.height*form.diameter
    t.width=2*t.height*form.width
    g.block(t.a,t.b,d,d,false)
  }
  fieldTrees(g,trees,[],{worldSpace:false})
}

// Light cutting inside the holdings, with room for thorn and hazel to
// spread on the field side of a laid hedge. Keep the physical line on
// the old survey axis and short of each gate return.
export function hedge(g,points,height=1.22,management='trimmed',brush=1){
  const width=height<1?.62:management==='overgrown'?1.53:.83
  if(height>=1)path(points,width+1.04,rough)
  path(points,width+.19,bottom)
  laidHedge(g,points,height,{management,width,brush})
}

export function orchard(g,corners,trees){
  parcel(corners,bite)
  minsterStand(g,trees.map(([a,b])=>{
    // Long grass left by the scythe at the heel of a standard.
    oval(a,b,.84,.61,.21,rough)
    return [a,b,4.76+Math.sin(a+b)*1.19,'orchard']
  }))
}

// One or two cut stools where the bank turns. Lean the new rods
// out towards the light. Ages and last cuts are conjectural.
function stool(g,a,b,angle,height){
  oval(a,b,.68,.56,angle,bottom)
  osier(g,a,b,angle,height,seedAt(a,b))
}

// F.J. Hall, POX0119132 (1890–1900): low tangled bank nearest the
// photographer, sky and farm roofs over the three lower arches. Keep
// the river-facing side of the south abutment open below the willow.
export function bridgeBanks(g){
  minsterStand(g,[
    [-19158,-4590,10.41,'willow'],[-19170,-4611,12.19,'alder'],[-19160,-4628,8.08,'pollard'],
    [-19228,-4623.2,9.61,'pollard'],[-19221,-4606,8.91,'willow'],[-19252,-4611,12.21,'alder'],
    [-19192,-4597.2,7.62,'alder'],[-19184,-4593.1,5.93,'pollard'],[-19189,-4594.8,3.83,'hazel'],
    [-19224,-4604.92,6.83,'alder'],[-19169,-4612.6,4.6,'willow']
  ])
  path([[-19275,-4619],[-19252,-4611],[-19225,-4606],[-19211,-4604]],4.69,damp)
  path([[-19174,-4619],[-19167,-4609],[-19157,-4608]],3.72,damp)
  stool(g,-19172,-4617,2.71,1.52)
  stool(g,-19171.6,-4615.5,2.59,.97)
  stool(g,-19218.1,-4605.5,-1.27,1.24)
}

export function millBanks(g){
  // The old middle willow stood in the narrow tail channel. Seat it
  // on the west lip. The opposite side is kept clear for wheel access.
  minsterStand(g,[
    [-19241,-4747,10,'alder'],[-19203,-4717,8.8,'pollard'],[-19215,-4673,12.2,'willow'],
    [-19193,-4691,9.8,'alder'],[-19263,-4774,13,'willow'],[-19296,-4776,11,'alder'],
    [-19257,-4772,4.23,'hazel'],[-19291,-4779,6.48,'pollard']
  ])
  path([[-19308,-4778],[-19286,-4777],[-19266,-4776],[-19251,-4765]],4.21,damp)
  path([[-19202,-4716],[-19198,-4702],[-19209,-4663],[-19210,-4658]],2.9,damp)
  path([[-19228,-4752],[-19231,-4747],[-19228,-4735]],1.29,worn)
  stool(g,-19251,-4778,-.71,1.61)
  stool(g,-19210,-4658,3.24,1.77)
  stool(g,-19209,-4663,3.54,1.1)
}

export function pondBanks(g){
  // OS 137 is reed-marked and ringed by trees. Keep the eastern
  // pond (133) open. The F.B. by the Hall looks across its long axis.
  minsterStand(g,[
    [-18655,-4813,9.7,'ash'],[-18628,-4821,8,'alder'],[-18601,-4837,8.2,'ash'],
    [-18587,-4821,7.6,'alder'],[-18582,-4798,7,'pollard'],[-18604,-4789,8.5,'willow'],
    [-18624,-4775,7.9,'alder'],[-18643,-4774,9.3,'ash'],[-18636,-4780,5.5,'hazel'],
    [-18589,-4805,4.1,'hazel'],[-18476,-4845,6.7,'alder'],[-18422,-4763,5.6,'pollard'],
    [-18633,-4807,5.8,'pollard'],[-18646,-4784,7.7,'willow'],[-18486,-4811,6.2,'alder'],
    [-18445,-4777,7.4,'willow'],[-18387,-4762,6.2,'pollard']
  ])
  path([[-18442,-4781],[-18436,-4789],[-18419,-4788]],3.1,damp)
  path([[-18421,-4764],[-18407,-4763],[-18392,-4762]],2.83,damp)
  stool(g,-18438,-4786,1.56,.94)
  stool(g,-18481,-4833,-2.86,1.46)
  stool(g,-18261,-4768,-1.35,1.22)
}

export function minsterMeadows(g){
  farmlandV2(g,{parcels:meadows,boundaries:divisions,paths:[{points:millApproach,width:2.95}]})
  // The old F.P. itself belongs to the street survey. Flatten a narrow
  // shoulder in the meadow and keep the higher banks off the bridge decks.
  const [walk,width]=minsterLovellPaths[0]
  path(walk.slice(1,12),width+1.07,bite)
  path(walk.slice(19,26),width+.81,bite)
  path(walk.slice(27),width+.84,bite)
  path([[-18728,-4761],[-18724,-4726],[-18736,-4712],[-18773,-4700]],5.23,damp)
  path([[-19466,-5213],[-19482,-5199],[-19487,-5148],[-19477,-5074]],6.82,damp)
  path([[-20272,-4711],[-20247,-4706],[-20226,-4692]],4.27,damp)
  // SP3011, 108–110. Groups at changes in bank, long open stretches
  // between them. Leave Lower Field Farm's timber to burfordFarms.
  minsterStand(g,[
    [-20347,-4623,6.7,'pollard'],[-20338,-4634,8.88,'alder'],[-20254,-4705,5.84,'pollard'],
    [-20174,-4715,8.8,'willow'],[-20103,-4866,6.66,'alder'],[-19975,-4895,7.11,'pollard'],
    [-19852,-4934,9.78,'alder'],[-19735,-5139,8.2,'willow'],[-19436,-5208,8.83,'alder'],
    [-19369,-5157,7.1,'pollard'],[-19356,-5169,8.67,'alder'],[-19302,-4723,7.66,'pollard'],
    [-18725,-4759,6.73,'pollard'],[-18964,-4595,9.6,'willow']
  ])
}

// OS 191. A deciduous river end opens into a narrow conifer strip
// against the high road. The clear part of 165 below the wood frames
// the roofs of the mill. Underwood and species are interpretive.
export function groveWood(g){
  const floor={colour:'#697640',height:.093*growth,priority:2}
  parcel([[-19371,-5196],[-19359,-5218],[-19316,-5172],[-19291,-5136],
    [-19289,-5066],[-19285,-4971],[-19310,-4964],[-19322,-5094]],floor)
  const trees=[]
  for(const [x,z,n,dx,dz,species] of [
    [-19353,-5206,8,6.73,8.79,'ash'],[-19336,-5205,7,5.18,8.73,'oak'],
    [-19348,-5186,7,4.52,9.88,'alder'],[-19319,-5157,6,4.71,8.22,'ash'],
    [-19312,-5112,12,.43,12.06,'elm'],[-19300,-5044,7,1.18,11.12,'ash']
  ]){
    for(let i=0;i<n;i++){
      const a=x+i*dx+3.41*Math.sin(i+x),b=z+i*dz+2.73*Math.cos(z-i)
      trees.push([a,b,12.19+3.74*Math.sin(1.82*i+z),species])
    }
  }
  for(let i=0;i<14;i++)trees.push([-19291+2.75*Math.sin(i),-5089+i*8.21,
    12.53+3.1*Math.cos(i*2.19),'pine'])
  timber(g,trees)
  minsterStand(g,[
    [-19313,-5148,4.79,'hazel'],[-19315,-5152,3.31,'hazel'],[-19322,-5164,4.67,'holly'],
    [-19289,-5041,4.51,'holly'],[-19288,-5038,3.81,'hazel'],[-19287,-5031,2.4,'blackthorn'],
    [-19291,-4975,3.16,'hazel'],[-19293,-4971,4.74,'hazel'],[-19302,-4969,4.72,'holly']
  ])
  // Little Minster 156. Fruit symbols along the bend of the Cot Farm
  // track, ending at a small group of conifers. Keep the lane open.
  orchard(g,[[-19776,-4989],[-19738,-5049],[-19705,-5086],[-19690,-5077],[-19753,-4978]],[
    [-19767,-4988],[-19760,-5001],[-19751,-5015],[-19740,-5032],[-19731,-5044],
    [-19723,-5055],[-19756,-4984],[-19747,-5002],[-19738,-5016],[-19727,-5032]
  ])
  timber(g,[[-19712,-5069,10.5,'pine'],[-19702,-5071,12.4,'pine'],[-19697,-5079,8.9,'pine']])
}
