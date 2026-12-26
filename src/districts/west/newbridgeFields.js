import {Color} from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings,patch} from '../../architecture/nearby.js'
import {parcel,path,surface} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {broadleaf,willow,shrub} from '../../landscape/trees.js'
import {sedgeBank} from '../../landscape/sedges.js'
import {nearestBank} from '../../water/valley.js'
import {approaches} from '../../survey/newbridge.js'
import {mitres} from '../../survey/streetProfile.js'

// Newbridge, 1900. NLS OS 25-inch, SP39/40 01–02 and SU40 99.
// The inset resolves the mill islands, damp hollows and individual trees
// much better than the Vale overview. South of the 5600 join the latter
// gives the field divisions, the Brake and the changing width of the ride.
// Field management, species and cutting dates below are interpretations.
// Put growth below every yard, track, ditch and gate apron.
const {growth,grain,bloom,day}=current
const grass=(colour,h,priority=-8)=>({colour,height:h*growth,priority})
const meadow=grass('#8d9650',.37),grazing=grass('#84954f',.15)
const damp=grass('#708543',.32),rush=grass('#64773f',.54,-4)
const underwood=grass('#67703c',.105),rough=grass('#939151',.29,-4)
const hay=grass('#a39e5b',.47),clover=grass('#7d9347',.29)
const corn={colour:grain>.6?'#a7a24f':'#938952',height:.12+grain*.59,priority:-8}
const cut=day>=173&&day<=201
const swath=cut?grass('#95904f',.095):meadow

// Work from the long side, stopping short of each skew end. Long cuts
// follow a single bearing across the field, with room for the team to turn.
// Only the newly gathered hay has a raised, discontinuous ridge.
const straw=new Color('#aa9951'),tuft=new Color('#c5b365'),dry=new Color('#d1bb72')
function windrow(from,to){
  const f=run(...from,...to),n=Math.ceil(f.w/.87),leaf=mouldings(f,26)
  const rows=[]
  for(let i=0;i<=n;i++){
    const x=f.w*(i/n-.5),phase=x*1.16+from[0],j=Math.sin(phase)
    const z=.17*Math.sin(.32*phase)+.071*Math.cos(phase*1.7)
    const end=Math.min(1,.55*i,.55*(n-i))
    const h=(.227+.072*j+.063*Math.sin(phase*2.1))*end
    const w=(.86+.18*Math.cos(phase*1.5)+.085*j)*(.32+.68*end)
    const y=groundLevel(f,x,z)
    rows.push([[x,y-.05,z-.53*w],[x,y+.84*h,z-.18*w+.06*j],[x,y+h,z+.06*w],
      [x,y+h*.49,z+.33*w],[x,y-.05,z+.48*w]])
    // A few loose ends follow the rake across the swath.
    for(let k=0;k<8&&end>0;k++){
      const t=phase+2.4*k,u=x+.34*Math.sin(t),side=k%2?1:-1
      const v=z+side*w*(.27+.08*Math.cos(t)),tip=v+side*.12
      const lift=y+h*(.86+.2*Math.cos(t))
      leaf(k%3?tuft:dry,[u,y+h*.58,v*.5+z*.5],[u+.016,y+h*.59,v*.5+z*.5],
        [u+.12*Math.cos(t),lift,tip])
    }
  }
  patch(f,185)(straw,rows)
}

function field(use,points,bearing){
  parcel(points,use)
  if(bearing===undefined)return
  const c=Math.cos(bearing),s=Math.sin(bearing),[a,b]=points[0]
  const xy=points.map(([x,z])=>[(x-a)*c+(z-b)*s,(z-b)*c-(x-a)*s])
  const at=(x,z)=>[a+x*c-z*s,b+x*s+z*c]
  const zs=xy.map(p=>p[1]),last=Math.max(...zs)
  const mowing=cut&&use===swath
  const pitch=mowing?4.35:use===corn?3.62:use===clover?5.41:7.8
  const turn=use===corn?5.6:mowing?3.9:2.5
  const band=mowing?grass('#b3a359',.24,-7):use===corn?
    {...corn,colour:grain>.6?'#999c49':'#827951',height:corn.height*.77,priority:-7}:
    use===clover?grass('#899a4c',.24,-7):{colour:'#969953',height:use.height*.82,priority:-7}
  const strips=[]
  for(let z=Math.min(...zs)+turn;z<last-turn;z+=pitch){
    const ends=[]
    let p=xy.at(-1)
    for(const q of xy){
      if((p[1]>z)!==(q[1]>z))ends.push(p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]))
      p=q
    }
    ends.sort((x,y)=>x-y)
    for(let i=1;i<ends.length;i+=2){
      const left=ends[i-1]+turn,right=ends[i]-turn
      if(right-left<2)continue
      const start=at(left,z),end=at(right,z)
      strips.push([start,end])
      // Bring ears above the moving grass near the two road margins.
      // Continue the actual drill bearing through each bend. Leave the
      // earth of the turning strip visible through the ends of the rows.
      if(use===corn&&grain>.5){
        for(let x=left;x<right;x+=6){
          const stop=Math.min(right,x+6),[a,b]=at((x+stop)/2,z)
          if(stop-x<1||!((b>6446&&b<6518)||(b>6787&&b<6838)||
            (b>6925&&b<6979)||(b>7133&&b<7187)))continue
          const i=road.findIndex(p=>p[1]>b),p=road[i-1],q=road[i]
          const axis=p[0]+(q[0]-p[0])*(b-p[1])/(q[1]-p[1])
          const gap=Math.abs(axis-a)
          if(gap<11||gap>21)continue
          flourish('grain',[at(x,z),at(stop,z)])
        }
      }
      if(mowing){
        // Loose hay raked into short lengths on the mown stubble.
        for(let x=left;x<right-3;){
          const stop=Math.min(right,x+17+6*Math.sin(x+.5*z))
          windrow(at(x,z),at(stop,z))
          x=stop+1.4+.8*Math.sin(z)
        }
      }
    }
  }
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
  function outline(g){
    g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.closePath()
    g.clip()
  }
  surface(box,band,g=>{
    outline(g)
    g.beginPath()
    for(const [a,b] of strips){
      g.moveTo(...a)
      g.lineTo(...b)
    }
    g.lineWidth=mowing?1.05:use===corn?1.22:2.54
    g.stroke()
  })
  surface(box,use===corn?grass('#978252',.088,-6):grass('#888a47',.17,-6),g=>{
    outline(g)
    g.lineWidth=turn*1.7
    g.stroke()
  })
}

// Follow the measured outside of the two verges. Stations refer to
// southing on the road axis, including on the diagonal farm approach.
const road=[...approaches[0],...approaches[1].slice(1)]
const normals=mitres(road)
function edge(side,from,to,recess=0){
  if(from>to)return edge(side,to,from,recess).reverse()
  const points=[]
  for(let i=1;i<road.length;i++){
    const p=road[i-1],q=road[i]
    if(q[1]<=from||p[1]>=to)continue
    function offset(row,[dx,dz]){
      const d=side*(row[2]/2+row[side<0?3:4]+recess)
      return [row[0]+d*dx,row[1]+d*dz]
    }
    const a=offset(p,normals[i-1]),b=offset(q,normals[i])
    const at=z=>a.map((x,k)=>x+(b[k]-x)*(z-p[1])/(q[1]-p[1]))
    if(!points.length)points.push(at(from))
    points.push(at(Math.min(q[1],to)))
  }
  return points
}

// OS 13, 145, 146 and the mill waters. Firth & Firth, Historic Extent of
// Floodplain Meadows (2022), FPM 5 pp.46–47, fig.31, records Lammas
// feeding rights at Achim Mead. A local analogue for hay first, then
// grazing, not an identification of the small mill islands with that mead.
function millGround(){
  field(meadow,[[-11100,4400],...edge(1,4400,4476),
    [-11049,4557],[-11100,4542]])
  field(hay,[[-11100,4544],[-11048,4559],...edge(1,4478,4671),[-11100,4647]],.12)
  field(grazing,[...edge(-1,4400,4438),[-10962,4400]])
  field(swath,[[-10961,4400],...edge(-1,4439,4486),[-10876,4400]],-.79)
  field(meadow,[[-10865,4400],[-10770,4460],[-10792,4499],[-10824,4524],
    [-10851,4528],[-10870,4502],[-10890,4523],[-10912,4522],
    [-10883,4550],[-10866,4598],[-10873,4628],[-10859,4679],
    ...edge(-1,4697,4489)])
  field(grazing,[[-10860,4400],[-10752,4400],[-10769,4457]])
  field(damp,[[-10906,4526],[-10888,4528],[-10869,4508],[-10849,4534],
    [-10827,4536],[-10829,4561],[-10849,4566],[-10858,4596],[-10877,4549]])
  field(grazing,[[-10739,4400],[-10524,4400],[-10587,4528],[-10762,4494]])
  field(hay,[[-10765,4498],[-10585,4533],[-10557,4648],
    [-10789,4599],[-10791,4542]],.21)
  field(meadow,[[-10517,4400],[-10302,4400],[-10440,4680],[-10549,4650],
    [-10578,4535]])
  field(grazing,[[-10299,4400],[-10154,4400],[-10154,4661],
    [-10275,4726],[-10437,4681]])
  // POX0650741 c.1900. A low sweep of grass across 142 to the mill
  // wall, a lighter trodden line on this bank, pollard to the left.
  field(grazing,[[-10858,4622],[-10829,4584],[-10823,4629],[-10826,4654],
    [-10817,4681],[-10809,4717],[-10845,4704],[-10848,4671],[-10860,4640]])
  path([[-10841,4703],[-10842,4690],[-10846,4669],[-10855,4643],
    [-10856,4629]],1.44,grass('#a29e68',.055,-3))
  field(rush,[[-10846,4716],[-10810,4730],[-10814,4748],
    [-10827,4739],[-10852,4733]])
  field(damp,[[-10894,4706],[-10869,4707],[-10853,4744],[-10814,4753],
    [-10806,4761],[-10831,4822],[-10825,4863],[-10831,4893],
    [-10849,4933],[-10862,4920]])
  field(grazing,[[-10875,4706],[-10869,4707],[-10868,4727],[-10881,4731]])
  field(hay,[[-11100,4691],[-11003,4695],[-10976,4951],[-11002,5042],
    [-11100,5062]],1.46)
  field(meadow,[[-10995,4698],[-10891,4709],[-10864,4923],[-10852,4935],
    [-10846,4955],[-10806,4991],[-10748,5017],[-10720,5043],
    [-10772,5034],[-10822,5041],[-10877,5032],[-10962,5038]],1.47)
}

// Below 140 the east bank falls away from the road. Keep the long
// meadow in 133 open through to the junction of the two rivers. On the
// Northmoor side the footpath across 135 runs obliquely over the grass.
function lowerWindrush(){
  field(grazing,[[-10795,4732],...edge(1,4742,4752),[-10784,4773],[-10792,4753]])
  field(meadow,[[-10787,4775],...edge(1,4754,5037),[-10684,5053],[-10711,5031],
    [-10751,5001],[-10796,4980],[-10831,4947],[-10834,4936],[-10811,4886],
    [-10811,4840],[-10815,4822],[-10810,4800],[-10791,4776]])
  field(hay,[[-10761,4608],[-10647,4628],[-10554,4655],[-10507,4751],
    [-10578,4863],[-10640,5003],...edge(-1,5027,4740),[-10773,4697],
    [-10780,4660],[-10762,4656]],.44)
  field(meadow,[[-10546,4657],[-10276,4731],[-10188,4684],[-10168,4906],
    [-10221,4923],[-10413,4943]])
  field(grazing,[[-10502,4758],[-10370,5005],[-10634,5000],[-10577,4867]])
  field(damp,[[-10410,4947],[-10218,4926],[-10154,4906],[-10154,5005],[-10366,5002]])
  field(grazing,[[-10633,5010],[-10393,5012],[-10357,5047],[-10291,5091],
    [-10238,5118],[-10324,5121],[-10402,5148],[-10514,5096],
    [-10587,5085],[-10587,5054],[-10625,5037]])
  field(meadow,[[-10633,5010],[-10537,5011],[-10539,5072],[-10609,5044],[-10626,5047]])
  field(meadow,[[-10386,5012],[-10220,5014],[-10237,5115],[-10303,5080],
    [-10358,5042]])
  field(grazing,[[-10214,5015],[-10154,5015],[-10154,5128],[-10231,5117]])
  field(damp,[[-10215,5126],[-10154,5133],[-10154,5228],[-10196,5204],
    [-10247,5185],[-10342,5167],[-10380,5155],[-10318,5126]])
}

// OS 1–14. The farm lane cuts back across 5 between the close and
// the stackyard. Keep the wet triangular strip below 13 out of the cut.
function farmGround(){
  field(meadow,[[-11100,5104],[-11039,5093],[-10962,5070],[-10883,5067],
    [-10822,5077],[-10772,5067],[-10746,5079],[-10704,5126],[-10711,5160],
    [-10781,5153],[-10802,5160],[-10825,5188],[-10855,5182],[-10899,5168],
    [-10942,5155],[-10954,5227],[-10935,5263],[-10936,5345],[-11100,5350]])
  field(damp,[[-10943,5154],[-10899,5170],[-10857,5186],[-10875,5260],
    [-10935,5261],[-10955,5227]])
  field(grazing,[[-10853,5188],[-10822,5192],[-10802,5164],[-10783,5157],
    [-10717,5165],[-10729,5215],[-10762,5244],[-10782,5287],
    [-10867,5287],[-10870,5261]])
  field(hay,[[-10865,5294],[-10783,5295],[-10817,5405],
    [-10827,5452],[-10862,5453],[-10884,5340],[-10866,5340]],1.71)
  field(grazing,[[-10707,5132],[-10693,5130],[-10693,5151],...edge(1,5151,5199),
    [-10717,5179]])
  field(meadow,[[-10715,5184],...edge(1,5204,5298),[-10735,5291],[-10777,5287],
    [-10757,5245],[-10727,5220]])
  field(swath,[[-10776,5298],[-10745,5301],...edge(1,5308,5367,3),
    [-10809,5411]],1.88)
  field(grazing,[[-10806,5414],...edge(1,5375,5432,3),
    [-10781,5450],[-10789,5450]])
  field(rush,[[-10810,5416],[-10791,5450],[-10818,5451]])
  field(meadow,[[-11100,5354],[-10887,5348],[-10865,5450],[-11100,5455]])
  field(grazing,[[-11100,5457],[-10830,5455],[-10851,5565],[-10885,5715],
    [-11002,5730],[-11100,5733]])
  field(grazing,[[-10632,5151],[-10614,5144],[-10590,5118],[-10537,5128],
    [-10471,5156],[-10476,5201],...edge(-1,5201,5186)])
  field(meadow,[...edge(-1,5206,5278),[-10640,5284],[-10511,5359],
    [-10458,5375],[-10437,5236],[-10461,5225],[-10475,5204]])
  field(hay,[...edge(-1,5283,5449),[-10472,5447],[-10459,5380],[-10512,5363],
    [-10643,5291]],.53)
  field(grazing,[[-10470,5160],[-10303,5206],[-10279,5259],[-10275,5299],
    [-10249,5316],[-10255,5333],[-10443,5291],[-10435,5235],[-10464,5219]])
  field(hay,[[-10445,5296],[-10270,5336],[-10276,5412],[-10454,5393]],.17)
  field(meadow,[[-10457,5395],[-10277,5414],[-10283,5445],[-10468,5447]])
}

// Kelly's Berkshire, Kingston Bagpuize p.107 (Leicester 226878, post-1911
// census), lists clover and grain on mixed brash, loam, sand and clay.
// Preserve grass at river level. The higher fields illustrate those uses,
// without assigning a named crop, rotation or soil analysis to any plot.
function hillGround(){
  field(meadow,[[-10820,5472],[-10797,5465],[-10772,5495],[-10752,5643],
    [-10720,5845],[-10715,5920],[-10879,5871],[-10841,5694]])
  field(underwood,[[-10772,5496],...edge(1,5496,5905),[-10714,5901],[-10749,5817],
    [-10763,5659]])
  field(rough,[...edge(-1,5454,5702),[-10514,5702],[-10471,5452]])
  field(underwood,[[-10468,5453],[-10287,5448],[-10299,5540],
    [-10360,5521],[-10474,5491]])
  field(grazing,[[-10473,5494],[-10301,5547],[-10310,5703],[-10510,5703]])
  field(clover,[...edge(-1,5710,5960),[-10529,5953],[-10325,5909],
    [-10310,5710]],-.13)
  field(underwood,[[-10526,5958],[-10349,5924],[-10359,6118],[-10485,6380]])
  field(grazing,[...edge(-1,5974,6330),[-10504,6330],[-10531,5960]])
  field(rough,[...edge(1,5907,6422),[-10573,6358],[-10615,6273],[-10712,6081]])
  field(hay,[[-11100,5919],[-10919,5886],[-10881,5874],[-10722,5923],
    [-10716,6072],[-10839,6086],[-10915,6127],[-11100,6182]],-.23)
  field(grazing,[[-10910,6128],[-10836,6090],[-10715,6078],[-10611,6275],
    [-10855,6496],[-10918,6515],[-11018,6259]])
  field(clover,[[-10608,6281],[-10568,6360],[-10512,6424],[-10686,6504],
    [-10810,6477]],-.75)
  field(rough,[[-10349,5929],[-10201,5906],[-10217,6148],
    [-10353,6156],[-10374,6162],[-10355,6120]])
  field(meadow,[[-10380,6172],[-10265,6163],[-10239,6331],
    [-10336,6353],[-10311,6455],[-10339,6505],[-10332,6554],
    ...edge(-1,6604,6399),[-10476,6381]])
  field(grazing,[[-10300,6454],[-10329,6362],[-10245,6344],
    [-10243,6413],[-10272,6456],[-10259,6528],[-10313,6551],[-10325,6543],[-10332,6510]])
  field(corn,[[-10836,6484],[-10688,6513],[-10519,6440],...edge(1,6434,6571),
    [-10492,6621],[-10506,6891],[-10628,6923],[-10866,7042],
    [-10939,6914],[-10717,6667],[-10681,6524]],1.83)
  field(grazing,[[-10918,6522],[-10844,6503],[-10689,6521],[-10723,6662],
    [-10838,6759],[-10916,6655]])
  field(hay,[...edge(1,6581,6878),[-10486,6890],[-10488,6629]],1.32)
  field(corn,[...edge(-1,6625,7220),[-10154,7182],[-10154,6565],[-10248,6570]],1.45)
  field(clover,[[-10484,6899],...edge(1,6894,7201),[-10439,7218],[-10434,7272],
    [-10488,7289],[-10528,7146],[-10505,7090]],1.6)
  field(meadow,[[-10865,7054],[-10620,6931],[-10516,6901],[-10495,7083],
    [-10536,7143],[-10495,7328],[-10634,7390],[-10851,7399]])
  field(grazing,[[-10481,7295],[-10430,7277],[-10431,7253],[-10366,7244],
    [-10355,7283],[-10456,7316]])
  field(grazing,[...edge(-1,7224,7399),[-10154,7399],[-10154,7186]])
  field(clover,[[-10618,7399],[-10450,7325],...edge(1,7294,7399)])
}

// The little marsh ticks on both sides of the relief and around 131
// are more informative than the field tint. Seat the fringe at the
// actual water level and break it around bends, cuts and landings.
// POX0200419 (1930s caption, not the Gaunt Mill photograph) names
// withies, reeds and willowherb at the Windrush mouth.
function waterside(g){
  for(const line of [
    [[-10748,4440],[-10762,4468],[-10776,4493]],
    [[-10786,4508],[-10800,4536]],
    [[-10866,4505],[-10855.5,4519]],
    [[-10910.5,4529.5],[-10905,4534.4],[-10887,4547.7]],
    [[-10874.5,4572.5],[-10872.5,4575.5],[-10859,4581]],
    [[-10865,4613],[-10870,4625],[-10870,4638]],
    [[-10856,4659],[-10850,4677],[-10849,4690]],
    [[-10857,4716],[-10863,4736],[-10857,4744]],
    [[-10850,4718],[-10855,4734],[-10854,4738],[-10847,4739],[-10830,4740]],
    [[-10846,4746],[-10829,4746],[-10813,4752]],
    [[-10809,4734],[-10812,4744]],
    [[-10794,4775],[-10807,4795],[-10815,4820]],
    [[-10823,4863],[-10828,4890]],
    [[-10833,4929],[-10836,4935],[-10832,4949]],
    [[-10757,5012],[-10719,5041]],
    [[-10746,5045],[-10730,5053],[-10718,5061]],
    [[-10701,5075],[-10691,5083.5],[-10680,5086],[-10664,5084]],
    [[-10690,5064.5],[-10672,5075.5]],
    [[-10548,5091.5],[-10522,5095.5]],
    [[-10510,5136],[-10472,5152]],
    [[-10859,5184.5],[-10854,5187],[-10837,5189.6]],
    [[-10756,5157.3],[-10724,5161.1]],
    [[-10709,5163],[-10716,5176]],
    [[-10814,5458.5],[-10808,5455.2],[-10804,5454.4]]
  ]){
    path(line,3.75,damp)
    path(line,1.78,rush)
    for(let i=1;i<line.length;i++){
      const f=run(...line[i-1],...line[i]),bank=nearestBank(...f.point(0,0))
      if(bank&&growth>.45)sedgeBank(f,bank.y,0,-f.w/2,f.w/2)
    }
  }
  for(const p of [[-10758,4417,7.4],[-10785,4480,8],[-10838,4565,6.7],
    [-10876,4559,7.9],[-10865,4669,6.6],[-10862,4675,5.3],
    [-10868,4730,7],[-10822,4752,4.9],[-10835,4818,6.2],[-10838,4828,8.1],
    [-10810,4887,8.5],[-10850,4949,6.4],[-10774,4984,6.8],[-10709,5052,5.8],
    [-10718,5058,6.9],[-10687,5082,4.6],[-10812,5467,6.7]])willow(g,...p)
  for(const p of [[-10864,4672,2.5],[-10866,4666,1.8],[-10861,4681,2.3],
    [-10829,4853,1.9],[-10842,4891,2.4],[-10718,5058,2.6],[-10714,5054,1.7],
    [-10817,5458,1.9]])shrub(g,...p)
}

// Tufts, flower heads and the first ears rising above the drill edge.
// The moving ground instances supply the continuous sward. These short
// runs share the opaque near-detail batches, including the folded blades.
const greens=['#839443','#657835','#95a255','#898248'].map(c=>new Color(c))
const flower={
  rush:new Color('#845c37'),willowherb:new Color('#bf749d'),
  umbel:new Color('#e8e3bd'),clover:new Color('#c78096'),grain:new Color('#dec46a')
}
function flourish(kind,line){
  const wet=kind==='rush'||kind==='willowherb',ears=kind==='grain',low=kind==='clover'
  for(let j=1;j<line.length;j++){
    const f=run(...line[j-1],...line[j]),leaf=mouldings(f,ears?48:90)
    for(let x=-f.w/2+.24;x<f.w/2;x+=ears?.56:wet?.54:.86){
      const phase=1.17*x+line[j][0],u=Math.sin(phase)
      if(!ears&&u+.52*Math.sin(phase*.31)<-.27)continue
      const z=(ears?.11:wet?.48:.35)*Math.cos(phase*.78)
      for(let i=0;i<(ears?4:wet?11:6);i++){
        const a=i*2.4+phase,c=Math.cos(a),s=Math.sin(a)
        const X=x+.24*c,Z=z+(wet?.39:.24)*s,y=groundLevel(f,X,Z)
        const h=ears?(.14+.73*grain)*(.96+.075*s+.063*u):
          (.87+.23*Math.sin(a*6.3)+.11*u)*(wet?.74:low?.35:.58)*growth
        const v=greens[i%greens.length],r=wet?.034:ears?.015:.019
        const tip=wet?.27+.13*Math.sin(a*3.5):ears?.048:.12
        const point=(d,t,w)=>[X+c*d-s*w,y+t*h,Z+s*d+c*w]
        const elbow=wet?.49*tip:.065
        leaf(v,point(0,-.1,-r),point(0,-.1,r),point(elbow,.64,r),point(elbow,.64,-r))
        leaf(v,point(elbow,.64,-r),point(elbow,.64,r),point(tip,.91,0))
        if(wet)leaf(greens[(i+2)%4],point(0,-.1,-r),point(0,-.1,r),point(-tip,.54,.14))
        if(!ears&&(i%3||!wet&&bloom<.3))continue
        leaf(v,point(.021,.27,-.009),point(.021,.27,.009),point(.071,1.04,0))
        if(kind==='umbel'){
          for(let k=-2;k<=2;k++){
            const t=1.076-.012*k*k
            leaf(v,point(.055,.83,-.004),point(.055,.83,.004),point(.071,t,.037*k))
            leaf(flower.umbel,point(.071,t,.037*k-.023),point(.071,t,.037*k+.023),point(.114,t+.016,.037*k))
          }
        }else if(kind==='willowherb'){
          if(bloom>.3)for(let k=0;k<4;k++){
            const t=.81+.066*k
            leaf(flower[kind],point(.062,t,-.025),point(.062,t+.051,0),point(.062,t,.027))
          }
        }else{
          const r=ears?.012:.027,t=ears?1.084:1.05
          leaf(flower[kind],point(.06,.943,0),point(.063,.98,-r),point(.083,t,0),point(.063,.98,r))
          leaf(flower[kind],point(.06,.943,0),point(.064-r,.98,0),point(.083,t,0),point(.064+r,.98,0))
        }
      }
    }
  }
}

function margins(g){
  // The automatic Vale trace already supplies most of the perimeter
  // hedges and standards. Fill the missing lengths beside the ditch,
  // stopping on both sides of the 4499 gate and at each farm track.
  const whitethorn={hawthorn:8,hazel:1,blackthorn:1}
  const thicket={blackthorn:6,hawthorn:3,hazel:1}
  for(const [line,height,management,species] of [
    // Frank Wood, POX0071342, June 1903. Low, continuous trimmed
    // stretches on the flooded Northmoor road, grass rising through
    // them. Use the inset for the breaks at plots 129, 127 and 123.
    // Position of the photograph along the lane is unresolved.
    [[[-10634.67,5009.21],[-10604,5009.3],[-10541,5010]],1.13,'trimmed',whitethorn],
    [[[-10534,5010],[-10466,5011],[-10391,5011.6]],1.29,'trimmed',whitethorn],
    [[[-10380,5012],[-10329,5013],[-10241,5013.6]],1.18,'trimmed',thicket],
    [[[-10442,5003.4],[-10420,5003.7]],1.27,'trimmed',whitethorn],
    [[[-10399,5004],[-10390,5004]],1.32,'trimmed',thicket],
    [[[-10379,5004],[-10343,5004.5]],1.19,'trimmed',whitethorn],
    [edge(1,4442,4468,2.07),1.23,'laid',whitethorn],
    [edge(1,4481,4489,2.15),1.15,'laid',whitethorn],
    [[[-10966.33,4506.54],[-10964.56,4509.27],[-10960.83,4515.22]],1.17,'laid',whitethorn],
    [[[-10726.02,4900.71],[-10724.44,4904.43]],1.08,'laid',thicket],
    [edge(1,4619,4656,2.18),1.36,'trimmed',whitethorn],
    [edge(1,4796,4818,2.16),1.14,'laid',whitethorn],
    [edge(-1,5220,5237,.93),1.18,'laid',whitethorn],
    [edge(1,5321,5358,2.41),1.23,'laid',whitethorn],
    [edge(1,5368,5403,2.25),1.47,'trimmed',thicket],
    [[[-10806,5413],[-10785,5400],[-10760,5385]],1.12,'laid',whitethorn],
    [edge(-1,5766,5801,.74),1.32,'trimmed',whitethorn],
    [edge(-1,6045,6084,.61),1.43,'trimmed',thicket],
    [edge(1,7079,7122,.73),1.36,'trimmed',thicket]
  ]){
    laidHedge(g,line,height,{management,species})
    path(line,2.34,rough)
  }
  broadleaf(g,-10575,5011.6,10.6)
  broadleaf(g,-10365,5002,9.2)
  path([[-10412,4948],[-10383,5003]],7.25,rush)
  flourish('rush',[[-10394,4991],[-10387,5001]])
  flourish('umbel',[[-10613,5008],[-10565,5008.7]])
  for(const line of [edge(1,4413,4438,.46),edge(1,4453,4482,.63),
    edge(1,4540,4572,.22),edge(1,4781,4815,.69),edge(1,4847,4881,.51),
    edge(1,4916,4940,.33),edge(1,5247,5273,.74),edge(1,5341,5361,.61),
    [[-10806,5429],[-10801,5448]], [[-10811,5433],[-10814,5450]],
    [[-10865,4712],[-10869,4747]], [[-10848,4721],[-10845,4735],[-10821,4737]],
    [[-10845,4689],[-10847,4675]]])flourish('rush',line)
  for(const line of [[[-10867,4658],[-10860,4678]], [[-10871,4738],[-10860,4750]],
    [[-10712,5050],[-10701,5063]], [[-10684,5085],[-10670,5089]],
    [[-10815,5448],[-10808,5450]]])flourish('willowherb',line)
  for(const [side,a,b] of [[-1,4410,4433],[1,4508,4542],[-1,4597,4636],
    [-1,4757,4792],[-1,4980,5013],[1,5217,5240],[-1,5342,5381],
    [-1,5522,5544],[1,5743,5778],[-1,6015,6054],[1,6222,6248],
    [1,6341,6383],[-1,6487,6555],[1,6671,6715],[-1,6994,7033],
    [1,7150,7170],[-1,7282,7327]])flourish('umbel',edge(side,a,b,-1.24))
  for(const [a,b] of [[5760,5789],[5859,5898]])flourish('clover',edge(-1,a,b,7.8))
  // Exposed strip where the team turns in the higher arable fields.
  for(const [side,a,b] of [[1,6459,6514],[-1,6792,6834],[-1,6933,6972],[-1,7136,7180]]){
    path(edge(side,a,b,2.7),3.15,grass('#866947',0,-5))
    path(edge(side,a+2,b-4,3.6),1.13,grass('#755b3e',0,-4))
  }
}

// Plot 15 has isolated deciduous standards on rough grass. In 16 the
// symbols mass together above the diagonal division. Use the marked
// groups for density, rather than turning 15 into a second wood.
// The west-side belt beginning at 5515, Kingston Brake and both hill
// farmsteads are already planted by kingstonHill in west/vale.
function kingston(g){
  for(const p of [
    [-10731,5485,10],[-10700,5477,13],[-10674,5464,9],[-10646,5489,12],
    [-10565,5514,11],[-10714,5524,12],[-10656,5525,14],[-10528,5529,10],
    [-10720,5566,8],[-10676,5558,9],[-10611,5576,12],[-10564,5557,14],
    [-10525,5578,11],[-10707,5597,10],[-10627,5611,12],[-10679,5632,11],
    [-10538,5639,10],[-10639,5664,9],[-10695,5686,12],[-10572,5680,14]
  ])broadleaf(g,...p,true)
  for(const [z,row] of [
    [5457,[-10459,-10439,-10417,-10404,-10386,-10346,-10330,-10310,-10294]],
    [5469,[-10448,-10423,-10406,-10379,-10359,-10323,-10300]],
    [5481,[-10462,-10433,-10412,-10393,-10352,-10339,-10318,-10299]],
    [5493,[-10419,-10403,-10376,-10351,-10304]],
    [5503,[-10384,-10358,-10341,-10318,-10303]],
    [5512,[-10367,-10346,-10322,-10304]],
    [5523,[-10346,-10311]], [5532,[-10306]]
  ])for(const a of row)broadleaf(g,a,z+3*Math.sin(a),10.9+3.6*Math.cos(a+z))
  for(const p of [[-10754,5518,9.1],[-10759,5538,9.8],[-10754,5558,10.4],
    [-10753,5583,8.7],[-10753,5596,10.4],[-10696,5925,9.8],[-10657,6013,8.2],
    [-10632,6094,11.4],[-10596,6227,10.3],[-10565,6288,11.1]])broadleaf(g,...p)
  // Short dark runs beneath the standards at the end of the ride.
  for(const p of [[-10755,5531,2.1],[-10751,5580,2.6],[-10752,5584,2.2],
    [-10746,5668,2.4],[-10749,5671,3.1],[-10726,5826,2.6],[-10727,5831,2.9],
    [-10676,5967,2.1],[-10661,5998,3.2],[-10657,6001,2.7],
    [-10646,6042,3.1],[-10576,6258,2.7],[-10572,6263,2.4]])shrub(g,...p)
}

export function newbridgeFields(g){
  millGround()
  lowerWindrush()
  farmGround()
  hillGround()
  waterside(g)
  margins(g)
  kingston(g)
}
