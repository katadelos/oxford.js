import {workedField} from '../../landscape/v2/cultivation.js'
import {parcel,path,surface,oval} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {parcels} from '../../survey/crawleyLandscape.js'
import {cow} from '../../activity/cattle.js'
import {crawleyFlora,rootDrill,cornDrill} from './crawleyFlora.js'

// Crawley, 1904. OS 25-inch SP3210–3412, Crawley inset. Parcel numbers
// start again across the parish line. Keep the meanders, tapering closes,
// diagonal divisions and indentations round buildings. Continue the
// surveyed ploughland 65, 87 and water meadows in crawleyLandscape.
// VCH Oxfordshire XIV, Crawley pp.177–86 nn.119–22 and Hailey pp.236–47
// nn.110–12,121: mixed farming, predominantly arable, barley, wheat,
// oats and a smaller acreage of roots. Sainfoin and turnips are recorded
// earlier at Burycroft. No return here assigns a crop to a 1904 enclosure.
// Kelly 1911 p.112 (Leicester p16445coll4/51817) also names barley
// and Bury Croft. Its general clay description is for Hailey. Follow
// VCH XIV pp.171–6 nn.7–9 here: Forest Marble to the west, limestone
// east of it, alluvium in the floodplain. The distribution, growth,
// working direction and cuts are inferred.
const grazed={colour:'#86934f',height:.123}
const close={colour:'#92954e',height:.195}
const damp={colour:'#718548',height:.32}
const rush={colour:'#737e41',height:.49}
const brash={colour:'#afa270',height:.042}
const cut={colour:'#a19c5c',height:.092}
const worn={colour:'#a09364',height:.013,priority:7}
const grain=current.grain,growth=current.growth
const early={colour:grain>.62?'#ada056':'#949552',height:.14+.57*grain}
const late={colour:grain>.62?'#999c4e':'#889549',height:.13+.47*grain}
const ley={colour:'#829454',height:.28*growth}
const roots={colour:'#998154',height:.036}
const hay={colour:'#9e9e55',height:.41*growth}

// Each line on the cover plan is a pass of the implement or a group of
// drills. The same clipped plan supplies growth heights to the moving
// turf batches. Work from one edge, keep the return strip inside each
// plot, and let the last short pass die out against the skewed boundary.
function field(points,use,along,turn,drills=[]){
  parcel(points,use)
  const crop=use===early||use===late,ridge=use===roots,swath=use===cut
  const spacing=ridge?1.38:swath?5.6:crop?3.42:6.1
  const pass=ridge?{colour:'#798844',height:.26*growth}:
    swath?{colour:'#b2a459',height:.25*growth}:
    crop?{colour:use===early?'#a29953':'#919751',height:use.height*.85}:
    {colour:'#91984f',height:use.height*.77}
  const x=points.map(p=>p[0]),z=points.map(p=>p[1])
  const bounds=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
  const [a,b]=points[0],[u,v]=points[along]
  const angle=Math.atan2(v-b,u-a),c=Math.cos(angle),s=Math.sin(angle)
  const offsets=points.map(([A,B])=>(B-b)*c-(A-a)*s)
  const runs=points.map(([A,B])=>(A-a)*c+(B-b)*s)
  const start=Math.min(...runs),end=Math.max(...runs)
  const first=Math.min(...offsets)+turn,last=Math.max(...offsets)
  const sweep=row=>.56*Math.sin(row*.032)+.12*Math.sin(row*.35)
  for(const [index,count,from,to] of drills)for(let i=index;i<index+count;i++){
    const row=first+i*spacing
    function point(station){
      const t=(station-start)/(end-start)
      const q=row+sweep(row)*t*(2-1.37*t)
      return [a+station*c-q*s,b+station*s+q*c]
    }
    if(ridge)rootDrill(point(from),point(to),i)
    else cornDrill(point(from),point(to),i,use.height)
  }
  function clip(g){
    g.beginPath()
    for(const [A,B] of points)g.lineTo(A,B)
    g.closePath()
    g.clip()
  }
  surface(bounds,pass,g=>{
    clip(g)
    g.translate(a,b)
    g.rotate(angle)
    g.beginPath()
    g.lineWidth=ridge?.82:swath?.98:crop?1.31:2.53
    for(let row=first;row<last;row+=spacing){
      const drift=sweep(row)
      g.moveTo(start,row)
      g.quadraticCurveTo((start+end)*.5,row+drift,end,row+drift*.63)
    }
    g.stroke()
  })
  surface(bounds,crop||ridge?{colour:ridge?'#9d8e60':'#99904e',height:ridge?.068:.22}:close,g=>{
    clip(g)
    g.lineWidth=turn*2
    g.stroke()
  })
}

// On the north plateau retain the West Lane and spring-orchard trees.
// Leave the F.P. open behind Uphill Farm, and the gap above the Linch.
function plateau(){
  field([[-18095,-5799],[-18056,-5789],[-17968,-5787],[-17906,-5799],[-17785,-5855],[-17734,-5766],[-17941,-5674],[-18053,-5622],[-18095,-5640]],late,4,4.8)
  field([[-18095,-5629],[-18054,-5613],[-17961,-5460],[-17967,-5425],[-18020,-5408],[-18095,-5361]],hay,1,1.9)
  field([[-18047,-5616],[-17934,-5668],[-17729,-5759],[-17681,-5655],[-17832,-5518],[-17954,-5429],[-17953,-5461]],early,2,5)
  field([[-17774,-5859],[-17732,-5880],[-17676,-5932],[-17612,-6004],[-17550,-6096],[-17440,-6096],[-17419,-6070],[-17336,-5999],[-17432,-5966],[-17483,-5853],[-17521,-5787],[-17672,-5666]],early,4,6.7)
  field([[-17959,-5413],[-17885,-5452],[-17822,-5505],[-17746,-5576],[-17674,-5644],[-17577,-5558],[-17636,-5408],[-17659,-5393],[-17628,-5336],[-17569,-5236],[-17649,-5186],[-17714,-5161],[-17770,-5151]],late,12,5.1)
  field([[-18095,-5338],[-18014,-5395],[-17972,-5408],[-17784,-5149],[-18032,-5143],[-18095,-5234]],ley,2,2.1)
  field([[-16889,-5830],[-16925,-5958],[-16809,-6096],[-16405,-6096],[-16391,-6004],[-16360,-5933],[-16454,-5835],[-16523,-5780],[-16616,-5737],[-16641,-5746],[-16676,-5713]],early,10,6.5)
  field([[-17670,-5651.25],[-17592.5,-5726.25],[-17465,-5668.75],[-17481.25,-5641.25],[-17571.25,-5561.25]],ley,1,2.4)
  field([[-17553.75,-5436.25],[-17402.5,-5631.25],[-17280,-5530],[-17277.5,-5490],[-17445,-5407],[-17481.25,-5391.25],[-17518.75,-5422.5]],early,1,4.3)
  parcel([[-17622.5,-5392.5],[-17582.5,-5393.75],[-17568.75,-5401.25],[-17555,-5428.75],[-17517.5,-5415],[-17483.75,-5382.5],[-17536.25,-5293.75],[-17558.75,-5243.75],[-17601.25,-5297.5]],close)
  field([[-17312.5,-5981.25],[-17174,-5997.5],[-17168,-5916],[-17171,-5845],[-17174,-5781.25],[-17174,-5740],[-17216.25,-5726.25],[-17217.5,-5691.25],[-17202.5,-5636.25],[-17207.5,-5602.5],[-17226.25,-5547.5],[-17276.25,-5535],[-17403.75,-5648.75],[-17373.75,-5775]],late,12,6.8)
  // The diagonal marked F.P. cuts straight through 58. Its two sides
  // share a single working direction. Turn short beside the College.
  field([[-17156,-5996],[-17072,-6007],[-16986,-5991],[-16943,-5967],[-16912,-5869],
    [-16905,-5818],[-16933,-5716],[-16949,-5713],[-16954,-5675],[-16987,-5683],
    [-17001,-5630],[-17100,-5670],[-17139,-5686],[-17153,-5709],[-17160,-5738],
    [-17161,-5784],[-17155,-5909]],hay,16,2.7)
  parcel([[-16883.75,-5808.75],[-16872.5,-5820],[-16683.75,-5706.25],[-16712.5,-5707.5],[-16767.5,-5662.5],[-16778.75,-5662.5],[-16902.5,-5747.5]],grazed)
  field([[-16588.75,-5733.75],[-16516.25,-5770],[-16501.25,-5782.5],[-16426.25,-5723.75],[-16461.25,-5652.5]],cut,4,2.7)
  field([[-16368.75,-5750],[-16203.75,-5706.25],[-16203.75,-5595],[-16242.5,-5472.5],[-16505,-5553.75],[-16448.75,-5647.5]],late,1,4.8)
  parcel([[-16712.5,-5647.5],[-16670,-5702.5],[-16635,-5736.25],[-16617.5,-5726.25],[-16613.75,-5705],[-16653.75,-5668.75],[-16681.25,-5623.75],[-16706.25,-5618.75]],grazed)
  parcel([[-17266.25,-5466.25],[-17163.75,-5515],[-17060,-5503.75],[-17065,-5462.5],[-17131.25,-5462.5],[-17191.25,-5452.5],[-17252.5,-5415],[-17343.75,-5351.25],[-17370,-5331.25],[-17432.5,-5362.5]],grazed)
}

// West of the mill. The woods round the tumulus, their stile and the
// Minster approach are built by windrushOutskirts. Leave a strip between
// the old river and mill leat and follow the notch in 184 at the well.
function west(){
  field([[-18095,-5125],[-17839,-5134],[-17778,-5138],[-17779,-5084],[-17792,-5080],[-17829,-5071],[-17996,-5076],[-18095,-5071]],ley,1,2.3)
  // 180 follows the footway from the Minster boundary to the fork.
  // Work the broad part, then turn short above the old river.
  field([[-17763,-5138],[-17709,-5149],[-17647,-5176],[-17565,-5224],[-17491,-5104],
    [-17437,-4980],[-17448,-4937],[-17502,-4896],[-17533,-4867],[-17638,-4928],
    [-17723,-5004],[-17772,-5089]],early,3,5)
  parcel([[-17824,-5066],[-17791,-5076],[-17767,-5069],[-17730,-5003],[-17647,-4926],
    [-17596,-4887],[-17628,-4819],[-17699,-4882],[-17791,-4828],[-17852,-4828],[-17901,-4892]],close)
  parcel([[-18092,-5060],[-17850,-5065],[-17874,-5008],[-17894,-4972],[-17908,-4900],[-18022,-4835],[-18094,-4836]],damp)
  parcel([[-17580,-4870],[-17533,-4851],[-17492,-4882],[-17438,-4925],[-17432,-4956],[-17401,-4991],[-17361,-5019],[-17350,-5045],[-17302,-5034],[-17313,-4951],[-17334,-4865],[-17380,-4820],[-17425,-4864],[-17462,-4787],[-17490,-4806],[-17553,-4784]],damp)
  parcel([[-17592,-4768],[-17548,-4764],[-17489,-4786],[-17455,-4743],[-17420,-4837],[-17383,-4804],[-17316,-4850],[-17286,-4940],[-17271,-5036],[-17268,-5070],[-17275,-4981],[-17298,-4880],[-17322,-4820],[-17377,-4754],[-17427,-4705],[-17486,-4670],[-17593,-4676]],grazed)
  parcel([[-17474,-5371],[-17441,-5354],[-17465,-5321],[-17499,-5293],[-17538,-5262]],close)
  // 65, 66, 67 descend to the cut, 68 crosses the sheet seam. The
  // dotted line to the bridge in 109 is a boundary, not a hedge.
  parcel([[-17548,-5225],[-17526,-5238],[-17478,-5164],[-17443,-5119],[-17457,-5068]],close)
  field([[-17519,-5236],[-17489,-5252],[-17477,-5268],[-17415,-5196],[-17438,-5124],[-17472,-5165]],hay,5,1.8)
  parcel([[-17474,-5275],[-17450,-5317],[-17389,-5275],[-17413,-5203]],grazed)
  parcel([[-17454,-5055],[-17420,-5120],[-17405,-5199],[-17384,-5258],[-17381,-5192],
    [-17299,-5101],[-17302,-5054],[-17357,-5059],[-17411,-5008],[-17432,-4988]],damp)
  parcel([[-17364,-5309],[-17322,-5318],[-17282,-5312],[-17365,-5196]],grazed)
  parcel([[-17358,-5187],[-17273,-5310],[-17234,-5291],[-17267,-5256],[-17287,-5213],[-17296,-5119]],grazed)
  parcel([[-17259,-5113],[-17257,-5147],[-17241,-5177],[-17212,-5192],[-17186,-5163],[-17123,-5140],[-17154,-5101],[-17178,-5058],[-17248,-4820],[-17265,-4777],[-17296,-4727],[-17266,-4824],[-17248,-4932]],close)
  // 111 broadleaves run down to the mixed wood at the tumulus.
  parcel([[-17264,-5086],[-17258,-5085],[-17255,-4991],[-17261,-4910],[-17269,-4895],
    [-17274,-4866],[-17305,-4821],[-17282,-4891],[-17269,-4955]],{colour:'#647844',height:.18})
  field([[-17337,-4581],[-17302,-4653],[-17235,-4639],[-17142,-4628],[-17094,-4628],[-17083,-4598],
    [-17057,-4536],[-17022,-4475],[-16924,-4256],[-17043,-4261],[-17200,-4284],[-17192,-4364],
    [-17404,-4396]],late,8,5.5,[[27,3,59,66],[32,3,62,69]])
  field([[-17180,-4272],[-17042,-4240],[-16914,-4239],[-16864,-4082],[-17185,-4097]],early,2,5.9)
}

// SP3411. The south edge of each enclosure breaks at the narrow cart
// road to New Mill. The nearer 69 is only a sliver beside the footpath.
// Leave both the orchard and the working fold of Bury Croft clear.
function drySlope(){
  field([[-16868,-5397],[-16767,-5498],[-16692,-5567],[-16644,-5572],[-16719,-5452],[-16813,-5304]],hay,2,2.4)
  field([[-16810,-5290],[-16756,-5370],[-16670,-5305],[-16564,-5227],[-16622,-5110],
    [-16722,-5165]],early,1,4.2,[[7,3,1,8]])
  field([[-16749,-5378],[-16702,-5460],[-16675,-5439],[-16612,-5540],[-16533,-5545],[-16668,-5317]],roots,1,4.7)
  field([[-16662,-5313],[-16519,-5540],[-16394,-5492],[-16615,-5113],[-16553,-5222]],late,1,5.4)
  field([[-16608,-5103],[-16381,-5493],[-16208,-5444],[-16209,-5361],[-16289,-5184],
    [-16354,-5120],[-16416,-5142],[-16494,-5012]],early,1,6.1,[[18,3,1,8]])
  field([[-16484,-5008],[-16410,-5129],[-16353,-5105],[-16273,-5172],[-16206,-5336],[-16205,-4888],[-16286,-4870],[-16320,-4904],[-16378,-4939]],late,1,5.3)
  field([[-16532,-5010],[-16517,-5000],[-16469,-4970],[-16549,-4818],[-16580,-4751],
    [-16652,-4819]],late,5,4.2,[[9,3,6,15],[23,3,36,45]])
  field([[-16447,-4958],[-16383,-4926],[-16324,-4887],[-16287,-4851],[-16336,-4808],[-16372,-4761],[-16387,-4739],[-16530,-4809]],ley,7,2.3)
  field([[-16532,-4800],[-16391,-4729],[-16369,-4688],[-16347,-4681],[-16337,-4705],[-16215,-4644],[-16209,-4448],[-16324,-4409],[-16385,-4386],[-16469,-4384],[-16492,-4395],[-16501,-4579],[-16550,-4583],[-16623,-4607],[-16545,-4723]],early,13,6.7)
  field([[-16626,-4599],[-16549,-4577],[-16509,-4570],[-16500,-4395],[-16571,-4416],[-16684,-4458]],roots,5,4.6,
    [[8,7,129,136],[129,5,116,126]])
  parcel([[-16337,-4718],[-16303,-4765],[-16273,-4793],[-16247,-4756],[-16229,-4742],[-16228,-4714],[-16215,-4654]],close)
}

// Taunt POX0091306 (1900), also POX0117005: open turf right up to
// Crawley Bridge, taller tufts left standing on the cattle side. Keep
// the cattle on the low south bank between the first two ditches.
function bridgeMeads(g){
  parcel([[-17322,-5326],[-17277,-5385],[-17128,-5435],[-17053,-5434],[-17007,-5392],[-17009,-5383],[-17133,-5391],[-17259,-5334]],grazed)
  parcel([[-17249,-5331],[-17131,-5385],[-17006,-5376],[-17022,-5345],[-17034,-5303],[-17085,-5319],[-17126,-5293],[-17180,-5296],[-17227,-5290]],grazed)
  parcel([[-17016,-5287],[-16962,-5396],[-16917,-5366],[-16867,-5259],[-16926,-5260],[-16966,-5248],[-16994,-5257]],grazed)
  parcel([[-16916,-5425],[-16892,-5401],[-16865,-5354],[-16808,-5256],[-16856,-5257],[-16898,-5349]],close)
  // Plot 92. Reed marks stop at the line of the foot of the
  // orchard. Keep the steep lip on the road side in shorter turf.
  parcel([[-17010,-5442],[-17000,-5443],[-16995,-5430],[-16989,-5429],
    [-16984,-5434],[-16961,-5425],[-16989,-5377],[-16995,-5387]],damp)
  for(const [x,z,r] of [[-17002,-5431,3.2],[-16976,-5413,4.4],[-16988,-5394,2.9]])
    oval(x,z,r,r*.56,.14,rush)
  // SP3311/3411 parcels 104 and 106. Mark the low channel to the
  // sluice with damp turf, retaining the shared river bed and levels.
  path([[-17015,-5299],[-16994,-5293],[-16954,-5333],[-16931,-5308],[-16876,-5271],[-16861,-5254]],3.5,damp)
  path([[-16858,-5289],[-16839,-5257]],4.9,brash)
  workedField({points:parcels.find(p=>p.id==='108').points,use:'pasture',priority:3})
  for(const [a,b,heading] of [
    [-17001,-5237,.45],[-16994,-5219,2.36],[-16985,-5217,2.82],[-16983,-5214,3.03],
    [-16971,-5206,1.62],[-16955,-5219,5.43],[-16934,-5213,.43]
  ])cow(g,a,b,heading,Math.abs(a),.7*b)
  // Worn drinking place and clumps rejected by the grazing animals.
  oval(-16991,-5238,3.1,1.7,.53,worn)
  for(const [a,b,span] of [[-16997,-5213,19],[-16961,-5206,32],[-16917,-5218,44],[-16882,-5213,22]]){
    for(let i=0;i<span;i++){
      const x=a+Math.sin(i*4.7)*span*.56,z=b+Math.cos(i*7.5)*17
      oval(x,z,1.37+.66*Math.cos(i*3.2),.88+.29*Math.sin(i*.5),.27,{...damp,priority:3})
    }
  }
}

// The long narrow parcel 24 is between the mill lane and the water.
// 194 stays open down to the rush marks north of Apley Barn (194a).
function lowerMeads(g){
  parcel([[-16696,-4449],[-16577,-4405],[-16470,-4369],[-16378,-4370],[-16322,-4392],[-16219,-4429],[-16225,-4272],[-16278,-4347],[-16289,-4376],[-16331,-4359],[-16386,-4347],[-16519,-4343],[-16555,-4381],[-16594,-4372],[-16605,-4400],[-16669,-4402]],grazed)
  parcel([[-16825,-4462],[-16770,-4419],[-16741,-4398],[-16661,-4381],[-16614,-4376],[-16596,-4343],[-16560,-4355],[-16530,-4327],[-16446,-4326],[-16458,-4256],[-16605,-4283],[-16618,-4248],[-16656,-4261],[-16842,-4345]],damp)
  parcel([[-16439,-4326],[-16348,-4334],[-16339,-4160],[-16400,-4172],[-16412,-4217],[-16454,-4235]],grazed)
  parcel([[-16341,-4337],[-16296,-4352],[-16291,-4316],[-16258,-4288],[-16232,-4240],[-16209,-4229],[-16211,-4132],[-16328,-4155]],close)
  parcel([[-16842,-4336],[-16660,-4254],[-16617,-4243],[-16623,-4202],[-16717,-4249],[-16839,-4309]],grazed)
  parcel([[-16840,-4291],[-16732,-4243],[-16649,-4196],[-16636,-4165],[-16614,-4120],[-16622,-4077],[-16842,-4093],[-16878,-4209]],ley)
  for(const [a,b,w,d] of [[-16910,-4551,17,9],[-16941,-4492,23,11],[-16973,-4506,18,9],
    [-16724,-4357,21,7],[-16641,-4324,12,6],[-16488,-4195,14,4],[-16438,-4193,8,4]])
    oval(a,b,w,d,.26,rush)
  for(const [a,b,heading] of [[-16387,-4273,2.4],[-16368,-4260,.96],[-16378,-4251,3.87],
    [-16381,-4239,1.6],[-16372,-4248,5.2],[-16367,-4247,4.9]])
    cow(g,a,b,heading,Math.abs(b),.21*a)
}

export function crawleyFields(g){
  plateau()
  west()
  drySlope()
  bridgeMeads(g)
  lowerMeads(g)
  crawleyFlora(g)
}
