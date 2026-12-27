import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {oval,parcel,path} from '../../landscape/cover.js'
import {shrub} from '../../landscape/trees.js'
import {current} from '../../landscape/v2/season.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {habits} from '../../landscape/v2/stand.js'
import {recordMargins,recordWalk} from '../../landscape/v2/groundRegion.js'
import {bridle92} from '../../survey/asthallPastures.js'
import {copse146,highVerge} from '../../survey/worshamPastures.js'
import {fringe,grazing,rough,rush,sedges,seep,sow,thorn,windrow} from './asthallFields.js'

// Worsham, 1908. OS 25-inch SP2910–3011. Field numbers restart at
// the parish boundary. Compare the EA 1 m DTM E429300–430020,
// N210400–211120 with the two outfalls, Cleeve, spring and mill head.
// Floodplain Meadows Partnership, Windrush Quick Guide (2024), p.7,
// suggests the beds beside this mill may be the 1814 In Meadow.
// Their continued operation in 1908 is uncertain. Model the surviving
// form in the hay, not a second body of water or modern ponds.
const mud={colour:'#625a38',height:.035,priority:6}
const silt={colour:'#464933',height:.018,priority:7}
const bank=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})

// The little grips end short of the bridle path and the open river.
// Cut low in the grass, with two turf lips above the damp bottom.
// Carry the lips together in a single mesh along each surveyed run.
function grip(points,width=1.4){
  recordMargins([{points,width,kind:'ditch'}])
  path(points,width+3.41,{...rush,priority:4})
  path(points,width+.48,mud)
  path(points,width,silt)
  const p=[],tone=[],indices=[]
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,z]=points[j],length=Math.hypot(x-a,z-b)
    const c=(x-a)/length,s=(z-b)/length,n=Math.ceil(length/1.9)
    for(let i=0;i<=n;i++){
      const u=a+(x-a)*i/n,v=b+(z-b)*i/n
      const h=.16+.056*Math.sin(u*.9+v*.34)
      for(const side of [-1,1]){
        const k=p.length/3
        for(const [d,y,r,g,f] of [
          [-.09,-.084,.063,.045,.022],[.23,h,.137,.153,.046],
          [.64,h*.72,.178,.203,.068],[1.24,-.085,.093,.122,.031]
        ]){
          const offset=(width/2+d)*side,A=u-s*offset,B=v+c*offset
          p.push(A,heightAt(...world(A,B))+y,B)
          tone.push(r,g,f)
        }
        if(i)for(let l=k;l<k+3;l++){
          if(side>0)indices.push(l-8,l-7,l,l,l-7,l+1)
          else indices.push(l-8,l,l-7,l,l+1,l-7)
        }
      }
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(tone,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  const lips=new T.Mesh(shape,bank)
  lips.receiveShadow=true
  addAtLevel(lips)
}

// The feeder turns near the mill head. Two fans of beds diverge,
// with short ridges at the acute corners. Endpoints inferred from
// surviving relief. No repeated runs on the drier slope above 49.
function waterMeadow(g){
  parcel([[-21484,-4312],[-21333,-4388],[-21320,-4346],[-21307,-4328],
    [-21289,-4316],[-21274,-4299],[-21275,-4253],[-21295,-4244],
    [-21398,-4084],[-21446,-4129],[-21464,-4156],[-21482,-4236]],seep)
  sow([[-21394,-4081],[-21291,-4240],[-21268,-4228],[-21216,-4164],
    [-21294,-4018],[-21353,-4050]],'hay',120,1.63)
  parcel([[-21288,-4015],[-21210,-4158],[-21177,-4135],[-21152,-4118],
    [-21117,-4128],[-21108,-4126],[-21125,-4087],[-21152,-3994],
    [-21175,-3979],[-21207,-3982]],grazing)
  parcel([[-21141,-3993],[-21107,-4109],[-21094,-4099],[-21095,-4057],
    [-21076,-4036],[-21027,-4041],[-21027,-4000]],seep)
  // DTM trace W of the sluice, approx. 9–11 m crest intervals.
  for(const [a,b,x,z] of [
    [-21480,-4307,-21460,-4261],[-21473,-4312,-21451,-4265],
    [-21464,-4316,-21443,-4269],[-21455,-4320,-21434,-4273],
    [-21446,-4324,-21425,-4277],[-21437,-4328,-21416,-4282],
    [-21428,-4332,-21407,-4286],[-21419,-4336,-21398,-4290],
    [-21410,-4340,-21389,-4294],[-21401,-4344,-21380,-4298],
    [-21475,-4241,-21467,-4200],[-21467,-4244,-21457,-4207],
    [-21458,-4248,-21449,-4219],[-21449,-4252,-21441,-4233],
    [-21461,-4161,-21420,-4108],[-21461,-4179,-21409,-4110],
    [-21456,-4192,-21402,-4121],[-21448,-4203,-21396,-4133],
    [-21441,-4217,-21388,-4145],[-21434,-4229,-21381,-4156],
    [-21426,-4243,-21372,-4170],[-21417,-4257,-21363,-4183],
    [-21410,-4268,-21355,-4195],[-21399,-4274,-21347,-4207],
    [-21389,-4280,-21339,-4218],[-21378,-4286,-21330,-4227],
    [-21366,-4291,-21319,-4239],[-21354,-4292,-21310,-4248]
  ]){
    const line=[[a,b],[x,z]]
    path(line,6.7,{colour:'#909c58',height:.39*current.growth,priority:2})
    path(line,1.36,{...rush,priority:3})
  }
  grip([[-21480,-4248],[-21442,-4264],[-21395,-4287],[-21358,-4302]],1.16)
  grip([[-21468,-4171],[-21427,-4241],[-21406,-4277]],.83)
  grip([[-21396,-4087],[-21352,-4151],[-21292,-4242]],1.33)
  grip([[-21290,-4020],[-21251,-4094],[-21213,-4166]],1.05)
  fringe('rush',[[-21391,-4092],[-21356,-4144],[-21339,-4172]],2.43)
  fringe('rush',[[-21471,-4245],[-21418,-4273]],1.88)
  fringe('rush',[[-21286,-4025],[-21266,-4065]],1.71)
  fringe('rush',[[-21194,-4149],[-21158,-4122],[-21110,-4127]],1.8)
  fringe('bent',[[-21434,-4118],[-21400,-4087],[-21353,-4055]],2.2)
  fringe('bent',[[-21273,-4009],[-21218,-3987]],1.47)
  sedges(-21265,-4246,-21225,-4200,4.21)
  sedges(-21156,-4128,-21115,-4137,4.24)
  sedges(-21081,-4117,-21081,-4081,-4.27)
  // Keep the raised road itself clear for the eight mapped standards.
  plantStand(g,[[-21340,-4313,6.44],[-21321,-4290,6.92],[-21271,-4251,6.18],
    [-21172,-4127,6.5],[-21193,-4153,5.44],[-21089,-4047,6.7]]
    .map(([a,b,height])=>({a,b,height,species:'pollard',seed:fieldSeed(a,b)})))
  for(const p of [[-21413,-4270,1.16],[-21300,-4250,1.66],[-21292,-4246,1.23],
    [-21158,-4120,1.89],[-21146,-4124,1.2]])shrub(g,...p)
}

// From the former Roman road to the slope of The Cleeve. Keep the
// copse on the narrow east bank (88). burfordFarms already places the
// opposite line of pollards. The lobe of 102 is explicitly floodable.
function cleeve(g){
  parcel([[-21769,-4998],[-21640,-5029],[-21557,-4993],[-21655,-4900],
    [-21676,-4916],[-21719,-4909],[-21767,-4890]],grazing)
  sow([[-21651,-4897],[-21545,-4986],[-21522,-5019],[-21503,-5016],
    [-21473,-4941],[-21408,-4864],[-21372,-4807],[-21345,-4728],
    [-21354,-4627],[-21524,-4544],[-21544,-4645],[-21567,-4746],
    [-21590,-4807]],'hay',66,1.91)
  sow([[-21767,-4885],[-21682,-4911],[-21656,-4892],[-21604,-4825],
    [-21579,-4767],[-21537,-4540],[-21708,-4495],[-21760,-4700],
    [-21786,-4770],[-21812,-4867]],'ley',67,1.87)
  parcel([[-21523,-4528],[-21350,-4606],[-21333,-4539],[-21345,-4531],
    [-21506,-4469]],seep)
  sow([[-21500,-4452],[-21329,-4525],[-21324,-4466],[-21328,-4395],
    [-21485,-4318],[-21485,-4372]],'cut',-24,1.9)
  windrow(-21477,-4354,-21407,-4386)
  windrow(-21478,-4359,-21433,-4379)
  windrow(-21469,-4368,-21385,-4406)
  sedges(-21760,-5004,-21641,-5036,4.27)
  sedges(-21400,-4871,-21363,-4813,4.21)
  sedges(-21344,-4620,-21316,-4547,-4.24)
  sedges(-21314,-4470,-21319,-4397,4.22)
  parcel([[-21553,-5094],[-21401,-5078],[-21328,-5061],[-21308,-5014],
    [-21302,-4757],[-21323,-4730],[-21352,-4817],[-21392,-4883],
    [-21451,-4953],[-21502,-5042]],grazing)
  sow([[-21321,-5053],[-21279,-5052],[-21181,-5070],[-21150,-4841],
    [-21134,-4642],[-21121,-4578],[-21276,-4552],[-21295,-4760],
    [-21291,-4910],[-21300,-5026]],'wheat',83,4.47)
  sow([[-21276,-4546],[-21116,-4571],[-21099,-4465],[-21080,-4310],
    [-21177,-4248],[-21238,-4310],[-21268,-4363]],'barley',80,3.79)
  parcel([[-21323,-4721],[-21302,-4753],[-21284,-4642],[-21332,-4635]],rough)
  parcel([[-21304,-4627],[-21285,-4633],[-21274,-4510],[-21270,-4370],
    [-21285,-4365],[-21299,-4462]],{colour:'#62723f',height:.134})
  path([[-21317,-4634],[-21320,-4602],[-21303,-4541],[-21303,-4474],
    [-21308,-4400],[-21294,-4344]],5.61,rush)
  thorn(g,[[-21280,-4552],[-21226,-4559],[-21163,-4568],[-21127,-4573]],1.15)
  thorn(g,[[-21287,-4692],[-21298,-4754],[-21295,-4921]],1.32,'overgrown')
  fringe('rush',[[-21510,-4526],[-21470,-4543]],1.63)
  fringe('grain',[[-21164,-4923],[-21153,-4841],[-21141,-4705]],1.49)
  fringe('bent',[[-21118,-4505],[-21110,-4461],[-21104,-4415]],1.3)
  hillsideTimber(g)
}

function hillsideTimber(g){
  // The Cleeve (88). Retain the individual stations. Give the high
  // east edge to ash and oak, the strip along the wet bottom to alder.
  // Short stools share the crown calculation with the standards.
  const records=[]
  function stem(species,a,b,height){
    const {width,diameter}=habits[species]
    records.push({a,b,height,width:2*height*width,species,seed:fieldSeed(a,b)})
    if(height>3)g.block(a,b,height*diameter,height*diameter,false)
  }
  for(const [a,b,h] of [[-21289,-4622,8.9],[-21298,-4612,11.34],[-21291,-4593,9.7],
    [-21298,-4584,10.8],[-21288,-4567,8.2],[-21291,-4558,9.77],
    [-21285,-4541,8.42],[-21294,-4524,9.1],[-21288,-4500,10.76],
    [-21294,-4492,12.2],[-21281,-4482,9.94],[-21287,-4476,10.7],
    [-21292,-4460,8.83],[-21284,-4450,9.8],[-21278,-4436,10.7],
    [-21282,-4425,9.45],[-21280,-4412,10.18],[-21288,-4403,8.04],
    [-21277,-4381,9.14],[-21288,-4360,8.93]]){
    const edge=-21292+(b+4622)*.052
    stem(a<edge?'alder':h>10?'oak':'ash',a,b,h)
  }
  for(const p of [[-21294,-4598,2.13],[-21293,-4520,2.8],[-21282,-4505,2.29],
    [-21282,-4462,2.83],[-21284,-4416,2.6],[-21287,-4397,1.67]])
    stem(p[2]>2?'hazel':'blackthorn',...p)

  // Above B.M. 393.9 the narrow end of 146 is the first bit of
  // shade on the climb. Follow the two groups of broadleaf signs,
  // keeping light in the middle. The plot number interrupts the
  // symbols, so the actual stocking and the underwood are estimates.
  parcel(copse146,{colour:'#707643',height:.128*current.growth,priority:3})
  path(highVerge,7.16,{...rough,priority:7})
  path(highVerge,4.1,{colour:'#b7a580',height:0,priority:15},'track')
  for(const p of [
    ['ash',-21181,-5260,14],['beech',-21173,-5266,16.2],
    ['beech',-21168,-5254,17.1],['ash',-21183,-5247,11.8],
    ['ash',-21175,-5248,15.4],['oak',-21163,-5244,14.6],
    ['ash',-21181,-5235,14.1],['beech',-21171,-5238,17.8],
    ['oak',-21182,-5219,15.1],['ash',-21157,-5218,13.3],
    ['ash',-21176,-5209,12.5],['beech',-21164,-5209,16],
    ['beech',-21177,-5197,15.3],['ash',-21165,-5199,12.4],
    ['ash',-21170,-5188,14.8],['oak',-21176,-5181,13],['ash',-21169,-5178,11.6],
    ['holly',-21173,-5256,4.1],['holly',-21179,-5241,3.2],['hazel',-21164,-5232,3.6],
    ['hazel',-21177,-5221,3.2],['hazel',-21157,-5211,2.6],['holly',-21170,-5204,3.5],
    ['blackthorn',-21165,-5185,2.7],['hazel',-21174,-5176,3.4]
  ])stem(...p)
  fringe('bent',[[-21159,-5230],[-21153,-5214],[-21158,-5195]],1.8)
  fieldTrees(g,records,[],{worldSpace:false})
}

// The lower edge of plot 49 follows the bend in the bridle path. Its
// south corner meets the long division between 40 and 34. Keep lusher
// growth up to the spring where the dotted path turns back to the road.
function aboveSpring(g){
  // The double rule of 92 wraps the corner of 75. The northern
  // hedge belongs to burfordFields. Let a horse turn on the turf,
  // then narrow the worn strip where it joins the dotted path.
  recordWalk(bridle92,1.86,'track')
  path(bridle92,5.71,{...grazing,priority:7})
  path(bridle92,1.86,{colour:'#a69768',height:.035,priority:12})
  thorn(g,[[-21703,-4486],[-21596,-4515],[-21560,-4525]],1.03,'trimmed')
  fringe('bent',[[-21592,-4517],[-21560,-4526.6]],1.21)
  sow([[-21843,-4577],[-21778,-4590],[-21746,-4604],[-21717,-4501],
    [-21697,-4395],[-21658,-4207],[-21722,-4223],[-21795,-4205],
    [-21819,-4364]],'barley',82,3.9)
  sow([[-21706,-4487],[-21547,-4523],[-21512,-4411],[-21496,-4357],
    [-21496,-4279],[-21491,-4236],[-21588,-4226],[-21648,-4206],
    [-21686,-4403]],'roots',80,3.54)
  sow([[-21646,-4197],[-21581,-4216],[-21493,-4225],[-21473,-4148],
    [-21452,-4120],[-21403,-4076],[-21362,-4045],[-21428,-3907],
    [-21619,-4029]],'ley',30,2.38)
  sow([[-21355,-4041],[-21296,-4008],[-21247,-3987],[-21203,-3971],
    [-21171,-3967],[-21154,-3980],[-21147,-3897],[-21149,-3787],
    [-21272,-3802],[-21341,-3851],[-21422,-3903]],'wheat',28,4.19)
  sow([[-21625,-4020],[-21433,-3903],[-21349,-3846],[-21396,-3662],
    [-21554,-3696],[-21691,-3681]],'oats',103,4.74)
  sow([[-21342,-3841],[-21277,-3797],[-21150,-3779],[-21153,-3670],
    [-21184,-3648],[-21232,-3640],[-21222,-3701],[-21236,-3733],
    [-21265,-3727],[-21279,-3703],[-21266,-3685],[-21256,-3639],
    [-21314,-3642],[-21389,-3660]],'barley',11,4.23)
  path([[-21619,-4025],[-21425,-3902],[-21343,-3846],[-21283,-3809],
    [-21155,-3786]],3.43,rough)
  thorn(g,[[-21616,-4020],[-21521,-3960],[-21432,-3904]],1.16)
  thorn(g,[[-21428,-3904],[-21359,-4037]],1.01)
  thorn(g,[[-21342,-3846],[-21368,-3742],[-21389,-3663]],1.24,'trimmed')
  fringe('roots',[[-21544,-4485],[-21527,-4422],[-21510,-4367]],1.2)
  fringe('grain',[[-21751,-4589],[-21727,-4507],[-21713,-4400]],1.7)
  fringe('grain',[[-21339,-4030],[-21294,-4003]],1.66)
  fringe('bent',[[-21549,-4220],[-21497,-4223]],1.19)
  path([[-21260,-3992],[-21250,-3988],[-21239,-3984]],3.17,seep)
  oval(-21253,-3990,2.43,.97,.42,silt)
  fringe('rush',[[-21263,-3994],[-21244,-3986]],1.61)
  // Quarry by the turnpike (37). Retain the splayed access, the
  // three close crop turns and the irregular, exposed stone floor.
  parcel([[-21265,-3724],[-21239,-3729],[-21223,-3725],[-21220,-3716],
    [-21223,-3697],[-21230,-3678],[-21253,-3685],[-21266,-3688],
    [-21271,-3702]],{colour:'#b5a27d',height:.027,priority:3})
  path([[-21247,-3643],[-21236,-3671],[-21230,-3697]],3.22,
    {colour:'#b4a27e',height:.019,priority:4})
  path([[-21266,-3691],[-21271,-3708],[-21262,-3724],[-21243,-3729],
    [-21224,-3726]],3.49,{...rough,priority:4})
  for(const p of [[-21260,-3723,2.2],[-21269,-3706,1.65],[-21230,-3727,1.37]])shrub(g,...p)
  fringe('bent',[[-21266,-3691],[-21272,-3708],[-21261,-3725]],2.15)
}

export function worshamFields(g){
  cleeve(g)
  aboveSpring(g)
  waterMeadow(g)
}
