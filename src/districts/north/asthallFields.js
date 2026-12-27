import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {world} from '../../survey/southRoads.js'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {heightAt} from '../../landscape/terrain.js'
import {sedgeBank} from '../../landscape/sedges.js'
import {oval,parcel,path,surface} from '../../landscape/cover.js'
import {shrub} from '../../landscape/trees.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {recordWalk} from '../../landscape/v2/groundRegion.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'

// Asthall, 1908. NLS 25-inch SP2811–2911 and SP2810–2910, registered
// at the manor, bridge, Barrow and Kitesbridge turn. The sheet records
// finds as late as 1917. Use the divisions, not later excavation marks.
// Leicester Historical Directories p.21 (p16445coll4/51726), Asthall:
// stone brash over gravel and rock, wheat, barley, oats and turnips.
// VCH Oxon XV pp.55–64, Economic history, nn.161–164: 60–70% arable
// in 1914, much barley and roots. These are parish proportions. Crop,
// lay, stage of growth and management of each close below are choices.
const {growth,grain,day}=current
const sward=(colour,h)=>({colour,height:h*growth,priority:1})
export const grazing=sward('#87944e',.12),rough=sward('#969550',.27)
export const seep=sward('#73874a',.33),rush=sward('#5e743c',.45)
const brash={colour:'#ae9c75',height:.015,priority:4}
const turning=sward('#978e54',.125)
// Keep the surveyed bearings, bout widths and headlands of the original
// fieldwork. Take the hay by the bridge and in 76 first, before the wider
// closes upstream. The roots and temporary ley have their own drills.
const pitches={barley:3.56,wheat:4.27,oats:3.15,hay:6.37,cut:4.91}
const firstCut=176
const kinds={
  roots:['#937c55','#71853e',.035+.11*growth,2.28,.56],
  ley:['#7d9149','#82964d',.24*growth,5.68,.52]
}

// Clip both colour and growth in the same pass. Keep the turning strip
// on the inside, notably where an arable close backs on to a drain.
export function sow(points,kind,degrees,headland=3.2){
  const angle=degrees*Math.PI/180
  if(pitches[kind]){
    const hay=kind==='hay'||kind==='cut'
    workedField({points,angle,pitch:pitches[kind],head:headland,use:hay?'hay':'arable',
      cutDay:kind==='cut'?firstCut:193})
    return
  }
  const [colour,shade,height,step,fill]=kinds[kind]
  const x=points.map(p=>p[0]),z=points.map(p=>p[1])
  const a=Math.min(...x),b=Math.min(...z),u=Math.max(...x),v=Math.max(...z)
  const radius=Math.hypot(u-a,v-b),bounds=[a,b,u,v]
  const mat={colour,height,priority:1}
  parcel(points,mat)
  function clip(g){
    g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.closePath()
    g.clip()
  }
  surface(bounds,{...mat,colour:shade,height:kind==='roots'?.29*growth:height*.88},g=>{
    clip(g)
    g.translate(a,b)
    g.rotate(angle)
    g.beginPath()
    for(let i=-radius;i<radius;i+=step){
      const end=i+.29*Math.sin(.41*i+b)
      g.moveTo(-radius,i)
      g.quadraticCurveTo(0,i+.39*Math.cos(.19*i+a),radius,end)
    }
    g.lineWidth=step*fill
    g.stroke()
  })
  surface(bounds,kind==='roots'?{...brash,priority:1}:headland>2?turning:grazing,g=>{
    clip(g)
    g.lineWidth=2*headland
    g.stroke()
  })
}

// The narrow cut meadows are reached from one end. Roll the grass up
// into loose rows there, retaining room to turn the hay cart at the gate.
export function windrow(a,b,x,z){
  if(day<firstCut||day>firstCut+9)return
  const f=run(a,b,x,z),draw=mouldings(f,90),line=[]
  const n=Math.ceil(f.w/.71),rand=random(a*79+b*137)
  const stalk=new T.Color('#b4a766'),top=new T.Color('#c6b36b'),skirt=new T.Color('#8b844b')
  let last
  for(let i=0;i<=n;i++){
    const u=f.w*(i/n-.5),v=.26*Math.sin(.38*u+a)+.086*rand()
    const y=groundLevel(f,u,v),h=(.24+.11*rand())*Math.min(1,.29*i,.29*(n-i))
    const w=.42+.15*rand()
    const row=[[u,y-.058,v-w],[u,y+h*.87,v-.14],[u,y+h,v+.11],[u,y-.07,v+w]]
    if(last){
      for(let j=0;j<3;j++)draw(j===1?top:j?skirt:stalk,last[j],row[j],row[j+1],last[j+1])
      draw(stalk,last[2],row[1],[u+.04,y+h+.055,v+.32])
    }
    last=row
    line.push(f.point(u,v))
  }
  path(line,1.06,{colour:'#b8a95e',height:.113,priority:2})
}

// On the inner bends follow the water datum at the lip of the graded
// channel. Leave open gaps between the rooted fans.
export function sedges(a,b,x,z,offset){
  const f=run(a,b,x,z)
  for(let u=-f.w/2+1.4;u<f.w/2-3;u+=10.7){
    const end=Math.min(u+6.3,f.w/2-1)
    const [e,n]=f.point((u+end)/2,offset)
    sedgeBank(f,burfordLevel(n,e),offset,u,end)
    const d=offset+Math.sign(offset)*1.65
    path([f.point(u,d),f.point(end,d)],2.37,{...rush,priority:3})
  }
}

// The growth layer carries the continuous sward. On the strips within
// reach of a path add solid folded leaves, flowering culms and ears in
// small draped batches. Each instance is a clump, never a single stalk.
const verdure=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const forms=new Map()
function tuft(kind){
  if(forms.has(kind))return forms.get(kind)
  const verts=[],tones=[],index=[],rand=random(726)
  const broad=kind==='roots',wet=kind==='rush',corn=kind==='grain'
  function point(x,y,z,tone){
    verts.push(x,y,z)
    tones.push(...tone)
    return verts.length/3-1
  }
  for(let i=0;i<(broad?9:14);i++){
    const a=i*2.4,c=Math.cos(a),s=Math.sin(a)
    const r=broad?.032:rand()*.38,h=.58+.44*rand()
    const x=r*c,z=r*s,w=broad?.086:wet?.025:.018
    const lean=(corn?.085:wet?.23:.34)*(.47+.53*rand())
    const u=x+c*lean,v=z+s*lean
    const j=point(x+s*w*.36,-.12,z-c*w*.36,[.25,.3,.19])
    point(x-s*w*.36,-.12,z+c*w*.36,[.25,.29,.2])
    point(x+lean*c*.5+s*w,h*.61,z+lean*s*.5-c*w,[.82,.88,.71])
    point(x+lean*c*.5-s*w,h*.58,z+lean*s*.5+c*w,[.7,.81,.64])
    point(u,h*(broad?.65:1),v,[1.08,1.09,.95])
    index.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4)
    if(broad||i%3===1)continue
    const length=corn?.17:wet?.062:.11
    const hue=wet?[.51,.32,.19]:corn?[1.5,1.27,.95]:[1.36,1.23,.94]
    const k=point(u+s*.016,h+length*.4,v-c*.016,hue)
    point(u-s*.016,h+length*.42,v+c*.016,hue)
    point(u+c*.069,h+length,v+s*.069,hue)
    index.push(j+4,k,k+1,k,k+1,k+2)
    if(kind==='bent'&&i%4===2&&current.bloom>.17){
      const r=.052*current.bloom,cream=[2.33,2.42,3.17]
      for(let j=0;j<5;j++){
        const t=j*1.257,q=t+1.13
        point(u+c*.069+r*Math.cos(t),h+length+.026,v+s*.069+r*Math.sin(t),cream)
        point(u+c*.069+r*Math.cos(q),h+length+.022,v+s*.069+r*Math.sin(q),cream)
        index.push(k+2,k+3+2*j,k+4+2*j)
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  forms.set(kind,geometry)
  return geometry
}

const clumps={
  grain:[.78*grain,'#ada34d',.63],roots:[.34*growth,'#77873d',.51],
  rush:[.77*growth,'#728340',.67],bent:[.46*growth,'#a39d59',.96]
}
export function fringe(kind,points,width=1){
  const [h,colour,pitch]=clumps[kind]
  if(h<.07)return
  const rand=random(points[0][0]*46477+points[0][1]*3151)
  const matrix=new T.Matrix4(),scale=new T.Vector3(),tint=new T.Color()
  const form=tuft(kind)
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,z]=points[j],length=Math.hypot(x-a,z-b)
    const c=(x-a)/length,s=(z-b)/length,n=Math.ceil(length/pitch)
    const mesh=new T.InstancedMesh(form,verdure,n)
    let count=0
    for(let k=0;k<n;k++){
      const along=(k+.2+.6*rand())*length/n,offset=width*(rand()-.5)
      const lush=.5+.29*Math.sin(.47*along+b)+.21*Math.sin(.16*along+a)
      if((kind==='bent'||kind==='rush')&&lush<.45*rand())continue
      const u=a+c*along-s*offset,v=b+s*along+c*offset
      const size=.81+rand()*.42
      matrix.makeRotationY(6.28*rand())
      matrix.scale(scale.set(size,size*h*(.76+.31*lush),size))
      matrix.setPosition(u,heightAt(...world(u,v)),v)
      mesh.setMatrixAt(count,matrix)
      mesh.setColorAt(count++,tint.set(colour).multiplyScalar(.82+.28*rand()+.09*lush))
    }
    if(!count)continue
    mesh.count=count
    mesh.computeBoundingSphere()
    mesh.receiveShadow=true
    mesh.userData.maxRange=65
    addAtLevel(mesh)
  }
}

// burfordFields already plants the long divisions to the south and
// east. The low headlands above meet those lines. Add only omitted
// boundaries with local breaks at field gates and through paths.
export function thorn(g,points,h,management='laid'){
  path(points,2.55,{colour:'#737b3f',height:.28*growth,priority:3})
  path(points,.9,{colour:'#554d33',height:.03,priority:4})
  laidHedge(g,points,h,{management,species:management==='overgrown'?
    {blackthorn:.51,hazel:.29,hawthorn:.2}:{hawthorn:.77,hazel:.07,blackthorn:.16}})
}

// The broad pasture west of the manor drive.
// Keep the large southern plot (69) open around the buildings of 70,
// Akeman Street and the hollow in the western boundary. The orchard
// across the Barrow lane is planted by burfordFarms, on plot 94.
function barrowSlope(g){
  sow([[-22520,-4784],[-22462,-4810],[-22455,-4846],[-22439,-4893],
    [-22406,-4845],[-22393,-4831],[-22372,-4821],[-22380,-4782],[-22341,-4761],
    [-22307,-4774],[-22293,-4771],[-22206,-4688],[-22200,-4671],[-22249,-4632],
    [-22391,-4604],[-22516,-4612],[-22525,-4684]],'ley',17,1.8)
  parcel([[-22368,-4816],[-22328,-4799],[-22310,-4785],[-22315,-4774],
    [-22340,-4764],[-22377,-4781]],grazing)
  thorn(g,[[-22361,-4773],[-22339,-4764],[-22315,-4774],[-22311,-4787]],1.18)
  thorn(g,[[-22443,-4898],[-22454,-4870],[-22460,-4845],[-22461,-4816]],1.24,'overgrown')
  fringe('bent',[[-22446,-4892],[-22454,-4866],[-22458,-4843]],2.2)
  parcel([[-22279,-4827],[-22224,-4808],[-22147,-4795],[-22153,-4775],
    [-22175,-4772],[-22166,-4747],[-22184,-4707],[-22192,-4691],
    [-22242,-4742],[-22291,-4788]],grazing)
  fringe('bent',[[-22271,-4764],[-22247,-4740]],1.3)
  // Plot 71 and odd triangular end to 53 either side of the Akeman path.
  parcel([[-22378,-4488],[-22278,-4561],[-22260,-4557],[-22190,-4565],
    [-22186,-4433],[-22221,-4420],[-22375,-4399]],grazing)
  parcel([[-22518,-4607],[-22394,-4602],[-22383,-4496],[-22481,-4435],
    [-22501,-4428],[-22545,-4474],[-22516,-4521],[-22522,-4581]],rough)
  parcel([[-22387,-4601],[-22262,-4631],[-22382,-4499]],grazing)
  sow([[-22585,-4392],[-22468,-4434],[-22384,-4483],[-22379,-4204],
    [-22564,-4234],[-22568,-4314]],'oats',89,4.1)
  thorn(g,[[-22377,-4368],[-22379,-4232],[-22378,-4211]],1.06,'trimmed')
  // Brashy fields 23, 18, 51 and 24. Keep the loaded crop behind the
  // established hedge, which cuts the broadest close in two.
  sow([[-22568,-4229],[-22380,-4201],[-22382,-3969],[-22604,-4019]],'wheat',-81,4.5)
  sow([[-22605,-4014],[-22383,-3965],[-22385,-3732],[-22623,-3801]],'roots',96,3.5)
  sow([[-22372,-4364],[-22185,-4383],[-22174,-4323],[-22120,-4127],
    [-22086,-4000],[-22376,-3968]],'barley',87,4.5)
  sow([[-22377,-3959],[-22111,-3946],[-22064,-3949],[-22040,-3863],
    [-22031,-3767],[-22176,-3697],[-22223,-3714],[-22286,-3710],
    [-22380,-3736]],'wheat',-4,4.2)
  // East face of the descent. The OS shows a close just over 90 m
  // deep below the orchard, two rising narrower divisions and a quarry
  // bitten out of the final long flank beside parcel 31.
  sow([[-22178,-4578],[-22044,-4586],[-21851,-4599],[-21846,-4505],
    [-22172,-4486],[-22173,-4530]],'ley',-3,2)
  parcel([[-22044,-4656],[-21978,-4660],[-21879,-4672],[-21854,-4604],[-22041,-4589]],grazing)
  sow([[-22173,-4478],[-21844,-4499],[-21825,-4367],[-22160,-4342],
    [-22170,-4400]],'barley',-4.3,3.7)
  sow([[-22159,-4338],[-21822,-4363],[-21799,-4203],[-22107,-4149],
    [-22141,-4247]],'roots',-7.9,3.2)
  sow([[-22104,-4144],[-21800,-4196],[-21724,-4218],[-21653,-4184],
    [-21631,-3986],[-21648,-3943],[-22039,-3930],[-22071,-4006]],'wheat',-6.6,4.1)
  sow([[-22039,-3926],[-21649,-3939],[-21698,-3674],[-21911,-3687],
    [-21953,-3704],[-21975,-3785],[-22014,-3773],[-22018,-3838],
    [-22018,-3874],[-22007,-3885],[-22013,-3901],[-22028,-3903]],'barley',-3,4.7)
  path([[-22041,-3927],[-21811,-3938],[-21655,-3943]],2.7,rough)
  parcel([[-22030,-3901],[-22012,-3899],[-22010,-3885],[-22023,-3877]],brash)
  path([[-22016,-3899],[-22010,-3886],[-22018,-3879]],3.4,rough)
  shrub(g,-22013,-3890,1.54)
  shrub(g,-22013.6,-3895,1.19)
  // Short faces beyond the gate piers. Leave the view from the crest
  // right down to the church open. Dry grasses precede the first drill.
  // The ruled east edge of 93 continues from the orchard. Opposite,
  // the line comes in from 70, then breaks at the little house in 71.
  // Stone on the exposed side and laid quick on the west are inferred.
  fieldHedges(g,[
    {points:[[-22175.2,-4585],[-22173.4,-4528],[-22174,-4480]],management:'wall',height:.88},
    {points:[[-22192,-4576],[-22186,-4554],[-22184,-4500],[-22182.8,-4440]],management:'laid',height:1.17,brush:1},
    {points:[[-22160,-4344],[-22159,-4326],[-22141,-4247],[-22106,-4150]],management:'wall',height:.84}
  ])
  thorn(g,[[-22174,-4480],[-22171,-4463]],.99)
  thorn(g,[[-22169,-4413],[-22160,-4344]],1.08)
  fringe('grain',[[-22166,-4468],[-22164,-4444]],1.6)
  fringe('grain',[[-22163,-4433],[-22165,-4413],[-22156,-4352]],1.6)
  fringe('bent',[[-22173,-4436],[-22172,-4417]],.8)
  fringe('roots',[[-22150,-4330],[-22136,-4248],[-22106,-4158]],1.2)
  fringe('grain',[[-22088,-4101],[-22059,-4005],[-22037,-3945]],1.6)
  fringe('bent',[[-22039,-3928],[-22026,-3895],[-22015,-3834]],1.6)
}

// North bank. Set the small tilted four-sided close inside the much
// larger outline at Ninety Cut Hill. The east and west limits here
// are survey cuts, without hedges. Never fence the edge of the inset.
function ninetyCut(g){
  parcel([[-22672,-5537],[-22662,-5573],[-22456,-5533],[-22518,-5383],
    [-22580,-5421],[-22643,-5437],[-22672,-5445]],rough)
  parcel([[-22674,-5440],[-22584,-5417],[-22520,-5378],[-22545,-5302],
    [-22611,-5223],[-22674,-5296]],grazing)
  sow([[-22450,-5531],[-22290,-5502],[-22294,-5434],[-22278,-5365],
    [-22260,-5298],[-22255,-5221],[-22401,-5192],[-22534,-5296]],'barley',-70,4.1)
  sow([[-22287,-5501],[-22206,-5506],[-22165,-5404],[-22277,-5371],
    [-22290,-5434]],'roots',-12,2.8)
  sow([[-22276,-5366],[-22162,-5402],[-22204,-5506],[-22052,-5544],
    [-21942,-5569],[-21930,-5523],[-21955,-5440],[-21985,-5354],
    [-21968,-5265],[-22075,-5245],[-22252,-5213],[-22258,-5299]],'oats',-10,3.9)
  path([[-22455,-5530],[-22291,-5504],[-22250,-5499],[-22205,-5507],
    [-22052,-5545],[-21947,-5569]],2.86,rough)
  thorn(g,[[-22282,-5369],[-22292,-5415],[-22294,-5438],[-22289,-5500]],1.19)
  path([[-22279,-5369],[-22163,-5403],[-22206,-5508]],2.9,rough)
  parcel([[-21938,-5580],[-21923,-5592],[-21913,-5590],[-21927,-5569]],brash)
  // Two paths meet above the old gravel pit. Keep both threads open,
  // including the one that descends to the north end of the bridge.
  parcel([[-22538,-5292],[-22402,-5187],[-22256,-5216],[-22232,-5093],
    [-22326,-5092],[-22375,-5077],[-22419,-5120],[-22464,-5102],
    [-22496,-5142],[-22519,-5146],[-22543,-5107],[-22570,-5094],[-22655,-5152]],grazing)
  sow([[-22250,-5201],[-22098,-5227],[-21966,-5255],[-21968,-5228],
    [-21994,-5224],[-22081,-5093],[-22136,-5072],[-22142,-5057],
    [-22175,-5010],[-22185,-5034],[-22232,-5046],[-22222,-5086]],'hay',-13,1.7)
  const turf={colour:'#948952',height:.04,priority:11}
  for(const line of [
    [[-22665,-5392],[-22543,-5294],[-22400,-5189]],
    [[-22666,-5351],[-22543,-5294]],
    [[-22400,-5189],[-22350,-5171],[-22234,-5119],[-22134,-5072],[-22077,-5054],[-22044,-5014],[-22026,-5008]]
  ]){
    recordWalk(line,1.36)
    path(line,1.36,turf)
  }
  thorn(g,[[-22252,-5194],[-22245,-5157],[-22236,-5126]],1.08)
  thorn(g,[[-22232,-5108],[-22227,-5093]],1.25,'overgrown')
  thorn(g,[[-22027,-5251],[-21984,-5259],[-21966,-5262]],1.19)
  fringe('bent',[[-22024,-5242],[-21984,-5249]],1.5)
  for(const p of [[-22234,-5130,1.85],[-22220,-5119,1.17],[-22536,-5183,1.94],
    [-22509,-5184,1.58],[-22489,-5157,2.06],[-21921,-5590,1.24]])shrub(g,...p)
  oval(-22220,-5118,9,5,.15,brash)
  path([[-22545,-5181],[-22528,-5189],[-22511,-5180],[-22496,-5165],[-22476,-5157]],4.3,brash)
}

// Plots 27 and 64 are between two arms of the river. The second
// bridge path cuts the long strip of grass across, west to east.
// Retain the clear northward opening through the belt behind the farm.
function betweenStreams(g){
  parcel([[-22560,-5082],[-22532,-5094],[-22513,-5130],[-22497,-5129],[-22469,-5088],
    [-22420,-5107],[-22382,-5061],[-22333,-5076],[-22234,-5077],[-22243,-5039],
    [-22196,-5026],[-22182,-4990],[-22110,-5048],[-22084,-5044],[-22053,-4992],
    [-22067,-4992],[-22089,-4982],[-22121,-4957],[-22136,-4957],[-22165,-4936],
    [-22212,-4926],[-22270,-4942],[-22304,-4971],[-22362,-5000],[-22408,-5012],
    [-22446,-5043],[-22475,-5081],[-22521,-5052],[-22541,-5050],[-22555,-5057]],seep)
  path([[-22360,-5011],[-22323,-5026],[-22287,-5027],[-22255,-5025]],5.6,rush)
  path([[-22324,-5067],[-22246,-5070],[-22252,-5047]],4.1,rush)
  path([[-22169,-4998],[-22114,-5039],[-22091,-5036],[-22071,-4995]],3.3,rush)
  // Packer, POX0179772 (1910–40), across the low pasture to the
  // boat house. Carry that later view back cautiously. The taller
  // rushes in POX0179872 are confined here to bends of the bank.
  parcel([[-22333,-4994],[-22302,-5014],[-22222,-5016],[-22185,-4980],
    [-22214,-4930],[-22273,-4947],[-22302,-4972]],grazing)
  for(const line of [
    [[-22402,-5013],[-22371,-5005]], [[-22345,-5005],[-22320,-4992]],
    [[-22319,-5051],[-22288,-5058]], [[-22264,-4944],[-22245,-4939]],
    [[-22107,-5043],[-22090,-5040],[-22073,-5012]], [[-22059,-4991],[-22037,-4989]]
  ])fringe('rush',line,1.88)
  plantStand(g,[[-22521,-5083,6.02],[-22492,-5105,6.75],[-22444,-5071,5.03],
    [-22385,-5052,6.68],[-22256,-5061,5.4],[-22138,-5018,5.94],[-22093,-5034,7.19]]
    .map(([a,b,height])=>({a,b,height,species:'pollard',seed:fieldSeed(a,b)})))
  sedges(-22569,-5085,-22561,-5053,4.16)
  sedges(-22166,-4930,-22133,-4951,-4.26)
  sedges(-22087,-4976,-22068,-4986,4.26)
  // Three small closes from the foot of the bridge to the cottages.
  parcel([[-22019,-4966],[-22015,-4973],[-21943,-4990],[-21935,-4908],[-22016,-4901]],grazing)
  sow([[-21937,-4989],[-21906,-4984],[-21871,-5019],[-21848,-4999],[-21839,-4954],
    [-21861,-4947],[-21868,-4920],[-21933,-4910]],'cut',83,1.25)
  windrow(-21918,-4976,-21911,-4921)
  windrow(-21913,-4974,-21907,-4924)
  windrow(-21894,-4981,-21887,-4927)
  thorn(g,[[-21937,-4988],[-21933,-4948],[-21933,-4910]],1.19)
  thorn(g,[[-21998,-4969],[-21998,-4935],[-21999,-4906]],1.07,'trimmed')
  path([[-22014,-4972],[-21996,-4977],[-21956,-4988]],4.49,seep)
  fringe('rush',[[-22007,-4972],[-21980,-4978],[-21956,-4987]],1.46)
  fringe('bent',[[-22001,-4907],[-21939,-4914]])
  // The wedge between the old inn back gardens and the orchard.
  parcel([[-22137,-4790],[-22111,-4770],[-22053,-4804],[-22033,-4820],
    [-21904,-4863],[-21853,-4875],[-21861,-4906],[-21959,-4896],
    [-22030,-4889],[-22074,-4848],[-22089,-4835]],grazing)
  sow([[-22170,-4676],[-22146,-4735],[-22054,-4796],[-21903,-4851],
    [-21850,-4869],[-21810,-4739],[-21767,-4624],[-21850,-4617],
    [-21870,-4677],[-21994,-4661],[-22144,-4657]],'barley',-10,3.5)
  fringe('grain',[[-22164,-4681],[-22145,-4728],[-22125,-4739]],1.3)
  thorn(g,[[-21904,-4857],[-21869,-4867],[-21850,-4870]],1.32)
}

// Kitesbridge track (plot 141 and the lower edge of 145), SP2911.
// Twin wheel marks in a grass bottom. The wide band to the south is
// a different feature, a back drain turning towards the Windrush.
function kitesbridge(g){
  sow([[-21715,-5589],[-21661,-5593],[-21539,-5576],[-21628,-5417],
    [-21633,-5315],[-21641,-5268],[-21667,-5243],[-21746,-5267]],'oats',96,3.94)
  sow([[-21967,-5349],[-21888,-5352],[-21827,-5348],[-21750,-5330],
    [-21754,-5263],[-21834,-5282],[-21955,-5291]],'roots',5,2.85)
  sow([[-21936,-5465],[-21902,-5574],[-21720,-5600],[-21749,-5336],
    [-21827,-5351],[-21888,-5355],[-21969,-5353]],'wheat',100,4.35)
  parcel([[-21954,-5283],[-21843,-5273],[-21756,-5249],[-21767,-5222],
    [-21787,-5218],[-21881,-5231],[-21954,-5238]],grazing)
  sow([[-21954,-5224],[-21796,-5188],[-21728,-5152],[-21780,-5123],
    [-21842,-5073],[-21875,-5073],[-21918,-5056],[-21958,-5011],
    [-22015,-5004],[-22026,-5068],[-22004,-5162]],'hay',-31,1.3)
  parcel([[-21943,-5008],[-21916,-5042],[-21872,-5060],[-21829,-5054],
    [-21748,-5118],[-21648,-5144],[-21563,-5081],[-21564,-5041],
    [-21642,-5042],[-21761,-5009],[-21847,-5012],[-21870,-5037],
    [-21910,-4999]],seep)
  const drain=[[-21943,-5012],[-21914,-5052],[-21881,-5068],[-21868,-5067],
    [-21834,-5060],[-21811,-5080],[-21757,-5119],[-21676,-5146],[-21642,-5151],
    [-21607,-5133],[-21554,-5097],[-21550,-5047],[-21530,-5036]]
  path(drain,7.6,rush)
  path(drain,2.2,{colour:'#525e37',height:.055,priority:2})
  fringe('rush',[[-21934,-5021],[-21908,-5051],[-21880,-5066]],2.17)
  fringe('rush',[[-21730,-5129],[-21677,-5145],[-21640,-5149]],2.58)
  sow([[-21614,-5250],[-21624,-5385],[-21617,-5418],[-21512,-5520],
    [-21474,-5547],[-21410,-5186],[-21546,-5215]],'barley',78,4.2)
  sow([[-21588,-5232],[-21409,-5179],[-21395,-5087],[-21464,-5108],
    [-21612,-5169]],'ley',23,1.86)
  sow([[-21444,-5394],[-21227,-5404],[-21185,-5080],[-21285,-5064],
    [-21391,-5085]],'oats',80,4.2)
  const fork=[-21660,-5231]
  const west=[[-21964,-5287],[-21836,-5276],[-21751,-5259],[-21721,-5247],
    [-21694,-5236],[-21681,-5233],[-21670,-5236],fork]
  const south=[fork,[-21647,-5221.5],[-21635,-5212],[-21631,-5203],[-21624,-5180],[-21620,-5164],
    [-21513,-5112],[-21403,-5080],[-21273,-5058],[-21222,-5062],[-21172,-5074]]
  const north=[fork,[-21646,-5255],[-21635,-5276],[-21626,-5307],[-21627,-5388],[-21626,-5408]]
  for(const line of [west,south,north]){
    recordWalk(line,2.73,'cart')
    path(line,5.7,{colour:'#85884d',height:.123,priority:5})
    path(line,2.73,{colour:'#a3926c',height:.017,priority:6})
    path(line,.94,{colour:'#8a904d',height:.084,priority:7})
  }
  thorn(g,[[-21944,-5290],[-21845,-5281]],1.14)
  thorn(g,[[-21771,-5221],[-21814,-5227],[-21886,-5234],[-21948,-5238]],1.31,'overgrown')
  thorn(g,[[-21620,-5275],[-21621,-5306],[-21624,-5365]],1.19)
  thorn(g,[[-21401,-5085],[-21319,-5068],[-21275,-5062]],1.12)
  fringe('roots',[[-21946,-5295],[-21878,-5289],[-21831,-5283]],1.07)
  fringe('grain',[[-21392,-5089],[-21316,-5070],[-21279,-5069]])
  // Four marks in the narrow garden south of 142, distinct from
  // the two trees above the turn. Fruit is inferred from the spacing.
  plantStand(g,[['orchard',-21760,-5213,6.8],['orchard',-21746,-5205,6.05],
    ['orchard',-21734,-5199,5.94],['orchard',-21722,-5192,5.7],
    ['alder',-21665,-5109,8.75],['ash',-21961,-5340,7.8],['elm',-21964,-5323,8.15]]
    .map(([species,a,b,height])=>({a,b,height,species,seed:fieldSeed(a,b)})))
}

export function asthallFields(g){
  barrowSlope(g)
  ninetyCut(g)
  betweenStreams(g)
  kitesbridge(g)
}
