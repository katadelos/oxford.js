import * as T from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {widfordPastures} from './widfordPastures.js'
import {swinbrookPastures} from './swinbrookPastures.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {current} from '../../landscape/v2/season.js'
import {parcel,path,oval} from '../../landscape/cover.js'
import {sedgeBank} from '../../landscape/sedges.js'
import {burfordChannels,burfordLevel} from '../../survey/burfordRiver.js'
import {widfordFields,standards,thorn,bite,rough,wet,till,drift} from './widfordFields.js'

// Swinbrook, 1913. OS 25-inch SP2711–12 and SP2811–12, from the
// footbridge below Widford up to the springs above the smithy. The
// enclosures precede the choice of use. Kelly 1911 pp.331–2 records
// the cereals, roots, Manor Farm and water mill, not a crop-by-crop map.
const swale={colour:'#72823e',height:.44*current.growth,priority:-3}
const stubble={colour:'#969350',height:.08*current.growth,priority:-6}
const brash={colour:'#a4895f',height:0,priority:-5}
const straw=new T.Color('#bcab66'),seed=new T.Color('#cfba78')

// A few swaths left to dry on the firmer side above the flood meadow.
// Their cut stops short of the wet ground and turns by the footpath.
// The irregular foot of the row is carried by the ground cover. On a
// low sight line the hay lies over the centre and breaks into wisps.
function swath(start,end){
  const f=run(...start,...end),draw=mouldings(f,90)
  const row=[]
  const n=Math.ceil(f.w/.74)
  let last
  for(let i=0;i<=n;i++){
    const x=f.w*(i/n-.5),z=.14*Math.sin(x*.33)+.45*Math.sin(x*.062)
    const y=groundLevel(f,x,z),h=current.growth*(.21+.036*Math.sin(x*5)+.041*Math.cos(x*.71))
    const width=.48+.11*Math.cos(x*.76),c=i===0||i===n?-.03:h
    const p=[[x,y-.057,z-width],[x,y+c,z+.07],[x,y-.063,z+width]]
    row.push(f.point(x,z))
    if(last){
      draw(straw,last[0],p[0],p[1],last[1])
      draw(i%4?straw:seed,last[1],p[1],p[2],last[2])
      for(const k of [-1,1])draw(seed,[x-.37,y+.7*h,z+.14*k],
        [x-.24,y+h,z+.058*k],[x+.06,y+h*1.24,z+.22*k])
    }
    last=p
  }
  path(row,1.04,{colour:'#b3a453',height:.16*current.growth,priority:-5})
}

// Low ridges of friable earth, with the short, broad leaves still
// separated. Only a few drills at the accessible end require relief.
function drills(){
  const clod=new T.Color('#92704f'),leaf=new T.Color('#738139'),tip=new T.Color('#91a54e')
  for(let j=0;j<7;j++){
    const a=-23638+j*.29,b=-5220+j*.72
    const f=run(a,b,a+29,b-11.68),draw=mouldings(f,48)
    let last
    for(let i=0;i<=66;i++){
      const x=f.w*(i/66-.5),y=groundLevel(f,x,0)
      const p=[[x,y-.049,-.32],[x,y+.083,0],[x,y-.049,.32]]
      if(last){
        draw(clod,last[0],p[0],p[1],last[1])
        draw(clod,last[1],p[1],p[2],last[2])
      }
      last=p
      if(i%17===j)continue
      const h=(.18+.043*Math.sin(5*i+j))*current.growth
      for(let k=0;k<4;k++){
        const t=k*2.4+i,c=Math.cos(t),s=Math.sin(t)
        const u=x+.13*c,v=.13*s
        draw(k%2?tip:leaf,p[1],[u-.063*s,y+h,v+.063*c],
          [x+.21*c,y+h+.027,.21*s],[u+.063*s,y+h,v-.063*c])
      }
    }
  }
}

// Southern slope, on the left of the climb from the mill. Keep the
// southern edges back from Flat Barn Lane and the junction at the Swan.
function southHill(g){
  till([[-23949,-5047],[-23889,-5109],[-23779,-5204],[-23727,-5236],
    [-23722,-5197],[-23720,-5101],[-23902,-4999]],'grain',-.68)
  till([[-23673,-5251],[-23523,-5269],[-23508,-5173],[-23534,-5104],
    [-23717,-5101],[-23722,-5186],[-23673,-5189]],'roots',-.38)
  drills()
  parcel([[-23674,-5263],[-23609,-5315],[-23541,-5367],[-23524,-5270],
    [-23669,-5253]],bite)
  parcel([[-23901,-4996],[-23717,-5099],[-23531,-5102],[-23538,-4999],
    [-23702,-4967],[-23859,-4913]],rough)
  till([[-23859,-4911],[-23702,-4965],[-23538,-4996],[-23533,-4905],
    [-23580,-4897],[-23621,-4760],[-23831,-4744],[-23910,-4845]],'grain',-.21)
  // 31 and 30 share the oblique division up from the turn. Preserve
  // the long open grass slope with an isolated standard beyond the Swan
  // seen behind the inn in Taunt POX0137285 (1897).
  till([[-23533,-5373],[-23473,-5401],[-23401,-5416],[-23351,-5417],
    [-23263,-5409],[-23183,-5383],[-23265,-5059],[-23527,-5115],
    [-23507,-5176],[-23522,-5267]],'grain',1.79)
  parcel([[-23179,-5382],[-23062,-5326],[-22988,-5284],[-22932,-5228],
    [-22878,-5192],[-22918,-5115],[-23056,-5010],[-23262,-5057]],bite)
  standards(g,[['oak',-22975,-5182,9.3]])
  thorn(g,[[-23564,-4898],[-23538,-4902],[-23538,-4959]],1.27,'laid')
  drift([[-23787,-5183],[-23821,-5151],[-23849,-5129]],'grain')
  drift([[-23509,-5364],[-23461,-5390],[-23408,-5404]],'grain')
  drift([[-23357,-5408],[-23284,-5404],[-23242,-5396]],'grain')
  drift([[-23075,-5327],[-23023,-5297]])
}

// 59 and 60 meet at the spring, with a second little enclosure below.
// Keep a damp seam down the fall line rather than cutting the coarse DTM.
// 57 and 58 slope towards the inside of the river bend. The dotted walk
// between churches must stay visible from both ends.
function upperMeadow(g){
  till([[-23601,-5997],[-23484,-5997],[-23407,-5727],[-23536,-5692],
    [-23601,-5824]],'grain',1.12)
  parcel([[-23535,-5689],[-23440,-5721],[-23349,-5733],[-23333,-5711],
    [-23333,-5619],[-23502,-5550]],rough)
  parcel([[-23332,-5734],[-23294,-5739],[-23186,-5730],[-23125,-5716],
    [-23145,-5611],[-23312,-5630],[-23308,-5606],[-23335,-5595]],bite)
  oval(-23344,-5726,8,11,.27,wet)
  path([[-23345,-5729],[-23331,-5709],[-23336,-5693],[-23334,-5678]],4.3,wet)
  path([[-23334,-5672],[-23333,-5628],[-23341,-5613],[-23388,-5598]],3.14,wet)
  drift([[-23338,-5691],[-23340,-5680]],'rush')
  // The path must get through the division east of the Widford
  // homestead. Stop short of the two lettering-obscured approaches.
  thorn(g,[[-23537,-5682],[-23517,-5601]],1.13)
  thorn(g,[[-23513,-5588],[-23503,-5551]],1.23,'laid')
  parcel([[-23502,-5548],[-23333,-5615],[-23313,-5603],[-23309,-5627],
    [-23137,-5609],[-23140,-5595],[-23101,-5584],[-23106,-5544],
    [-23062,-5501],[-23031,-5481],[-23059,-5442],[-23111,-5461],
    [-23225,-5466],[-23271,-5471],[-23317,-5490],[-23379,-5515],
    [-23417,-5486],[-23454,-5494],[-23498,-5527]],rough)
  parcel([[-23332,-5600],[-23300,-5606],[-23147,-5597],[-23109,-5577],
    [-23119,-5537],[-23089,-5502],[-23212,-5473],[-23327,-5499]],stubble)
  if(current.day>=159&&current.day<=212){
    swath([-23310,-5589],[-23157,-5577])
    swath([-23313,-5582],[-23164,-5571])
    swath([-23314,-5575],[-23183,-5566])
    swath([-23318,-5568],[-23225,-5561])
  }
  parcel([[-23137,-5599],[-23128,-5633],[-23054,-5614],[-23063,-5593],
    [-23035,-5587],[-23012,-5593],[-23006,-5582],[-23018,-5548],[-23000,-5544],
    [-23024,-5487],[-23100,-5544],
    [-23095,-5587]],bite)
  // 56 is marked with a small patch of rushes off the lower corner.
  oval(-23046,-5514,22,6,.54,swale)
  drift([[-23063,-5524],[-23031,-5505]],'rush')
  thorn(g,[[-23137,-5597],[-23100,-5584],[-23105,-5546]],1.24)
  drift([[-23471,-5614],[-23417,-5634]])
  drift([[-23235,-5656],[-23181,-5649],[-23146,-5642]])
}

// The divisions between 30/31 and 35/33 fall on opposite sides of
// the lane. A single rule on the plate gives no material. Use light
// stock rails so the eye still reaches the mill through the meadow.
function rails(g){
  const lines=[
    [[-23181,-5383],[-23262,-5058]],
    [[-22980,-5281],[-22944,-5343]],
    [[-23542,-5365],[-23533,-5312],[-23522,-5272]]
  ]
  farmlandV2(g,{parcels:[],paths:[],boundaries:lines.map((points,i)=>
    ({id:'lower-meadow-'+i,kind:'fence',points,gaps:[]}))})
  for(const line of lines)path(line,1.84,{...rough,priority:-4})
}

// Thin, discontinuous sedge fans on the actual graded channel margins.
// Use the changing surveyed width and fall. Skip bridge seats, mill
// buildings and the footway along the western bank of the footbridge.
function river(g){
  const crossings=[[-23751,-5307],[-23560,-5426],[-23014,-5401],[-22796,-5305],[-22786,-5354]]
  for(const [line,width] of burfordChannels){
    for(let i=1;i<line.length;i++){
      const [x,z,w=width]=line[i-1],[a,b,W=width]=line[i]
      if(Math.min(x,a)< -24488||Math.max(x,a)>-22700)continue
      const f=run(x,z,a,b)
      if(f.w<10)continue
      path([[x,z],[a,b]],(w+W)/2+6.4,wet)
      if(x> -22824&&b< -5346||x> -23775&&x< -23682&&z< -5242&&z> -5290)continue
      for(const k of [-1,1]){
        for(let s=3;s<f.w-4;s+=11.3){
          const u=s/f.w,d=k*((w+(W-w)*u)/2-.21)
          const [e,n]=f.point(s-f.w/2,d)
          if(Math.sin(.074*e+.128*n+k)+.48*Math.sin(s*.36)<.13)continue
          if(crossings.some(([A,B])=>Math.hypot(e-A,n-B)<17))continue
          if(e> -23602&&e< -23557&&n< -5437&&k<0)continue
          const l=s-f.w/2,r=Math.min(l+7.4,f.w/2-1.9)
          sedgeBank(f,burfordLevel(n,e),d,l,r)
          path([f.point(l,d+k*1.35),f.point(r,d+k*1.35)],1.96,swale)
        }
      }
    }
  }
  // The two views of the Swan (POX0090309 and POX0137285, 1897)
  // leave a generous open reach before the first timber rail. Only the
  // flanks carry tall vegetation. Trees against the inn are in its plot.
  standards(g,[['pollard',-24242,-5028,6.4],['pollard',-24023,-5056,5.6],
    ['alder',-23953,-5129,7.3],['pollard',-23877,-5178,5.1],
    ['willow',-23839,-5210,6.6],['pollard',-23628,-5411,5.2],
    ['alder',-23458,-5462,6.4],['alder',-23420,-5488,5.6],
    ['pollard',-23246,-5464,5],['willow',-23161,-5436,7.1],
    ['alder',-23078,-5452,6.3],['pollard',-22967,-5411,5.7],
    ['willow',-22878,-5399,6.4],['pollard',-22850,-5323,4.7],
    ['alder',-22746,-5301,5.3]])
  parcel([[-23291,-5474],[-23230,-5444],[-23155,-5437],[-23109,-5441],
    [-23057,-5421],[-23023,-5386],[-22982,-5381],[-22948,-5343],
    [-22994,-5299],[-23073,-5348],[-23190,-5408],[-23287,-5428]],wet)
  parcel([[-22987,-5410],[-22910,-5384],[-22862,-5380],[-22804,-5357],
    [-22814,-5310],[-22869,-5320],[-22928,-5342],[-22941,-5371]],rough)
  parcel([[-22937,-5328],[-22870,-5304],[-22823,-5300],[-22818,-5281],
    [-22867,-5201],[-22917,-5241],[-22979,-5298]],bite)
}

// The water meadow above the leat and the smaller paddocks on either
// side of the school. POX0579987 and POX0165967 (Elford, May 1906)
// show open short grass and isolated broad crowns above its wall.
function village(g){
  parcel([[-22989,-5429],[-23012,-5464],[-22955,-5572],[-22949,-5537],
    [-22898,-5513],[-22816,-5495],[-22796,-5473],[-22810,-5410],
    [-22837,-5392],[-22915,-5404]],bite)
  parcel([[-22775,-5603],[-22705,-5592],[-22679,-5552],[-22679,-5427],
    [-22740,-5448],[-22763,-5484],[-22804,-5510]],rough)
  parcel([[-22897,-5645],[-22817,-5635],[-22802,-5625],[-22826,-5559],
    [-22870,-5575],[-22909,-5598]],bite)
  parcel([[-22906,-5827],[-22885,-5799],[-22825,-5766],[-22833,-5701],
    [-22897,-5707],[-22917,-5773]],rough)
  parcel([[-22894,-5875],[-22855,-5882],[-22777,-5865],[-22799,-5750],
    [-22825,-5764],[-22884,-5833]],bite)
  till([[-22771,-5861],[-22680,-5841],[-22679,-5601],[-22782,-5625],
    [-22825,-5661],[-22818,-5761],[-22795,-5748]],'grain',1.78)
  thorn(g,[[-22799,-5750],[-22827,-5765],[-22855,-5795]],1.23,'laid')
  drift([[-22764,-5623],[-22729,-5617]])
  drift([[-22919,-5501],[-22876,-5492]])
}

// SP2812. The quarry track cuts the south corner of 107, above Manor
// Farm. 112 is a worked scar, not an open pit of known depth.
function quarry(g){
  till([[-23469,-5993],[-23318,-5994],[-22994,-5965],[-23015,-5822],
    [-23172,-5856],[-23441,-5917]],'grain',.216)
  till([[-23439,-5914],[-23168,-5853],[-23121,-5840],[-23136,-5721],
    [-23347,-5741],[-23404,-5731]],'hay',.182)
  parcel([[-23119,-5838],[-23054,-5826],[-23065,-5756],[-23134,-5722]],rough)
  till([[-23050,-5826],[-23019,-5820],[-23021,-5762],[-23061,-5761]],'roots',1.7)
  parcel([[-23019,-5789],[-23017,-5879],[-22967,-5993],[-22911,-5972],
    [-22899,-5934],[-22914,-5889],[-22952,-5785]],bite)
  parcel([[-23233,-5934],[-23206,-5940],[-23186,-5938],[-23170,-5940],
    [-23169,-5897],[-23157,-5893],[-23156,-5868],[-23211,-5870],
    [-23213,-5893],[-23231,-5912]],brash)
  path([[-23161,-5871],[-23122,-5854],[-23064,-5842],[-23021,-5832],[-23012,-5825],
    [-23010,-5794]],3.1,{colour:'#a79268',height:.04,priority:-3})
  standards(g,[['blackthorn',-23236,-5928,2.8],['hazel',-23228,-5903,3.8],
    ['blackthorn',-23191,-5935,2.7],['blackthorn',-23155,-5885,3.1]])
  thorn(g,[[-23063,-5759],[-23055,-5815]],1.04)
  drift([[-22913,-5966],[-22907,-5933]])
}

// 121/128. The spring below the word 'Park' feeds a narrow race, with
// a marked footbridge at the pump house and a hydraulic ram below. Keep
// the trough of the drain at grade. Its shoulders alone rise out of it.
// The flow rate and state of the mechanism in 1913 are unknown.
function springs(g){
  const race=[[-22919,-6292],[-22922,-6280],[-22919,-6260],[-22915,-6257],
    [-22920,-6252],[-22921,-6234],[-22919,-6207],[-22930,-6170],
    [-22927,-6156],[-22918,-6147],[-22916,-6137],[-22922,-6115],[-22923,-6108]]
  const spring=[[-23009,-6363],[-22990,-6354],[-22955,-6342],[-22938,-6341],
    [-22930,-6327],[-22914,-6316],[-22906,-6314]]
  farmlandV2(g,{parcels:[],paths:[],boundaries:[spring,race].map((points,i)=>
    ({id:'swinbrook-'+i,kind:'ditch',points,gaps:[]}))})
  path(spring,7.6,wet)
  path(race,6.4,wet)
  drift([[-22972,-6345],[-22946,-6337]],'rush')
  drift([[-22924,-6228],[-22923,-6211],[-22932,-6176]],'rush')
  standards(g,[['pollard',-22929,-6273,4.9],['alder',-22935,-6203,9.6]])
  parcel([[-22845,-6327],[-22785,-6434],[-22702,-6421],[-22680,-6359],
    [-22680,-6171],[-22839,-6211],[-22843,-6132],[-22862,-6125],
    [-22878,-6197],[-22872,-6272]],rough)
  till([[-22840,-6210],[-22679,-6167],[-22681,-5860],[-22855,-5903],
    [-22827,-5997],[-22830,-6050],[-22840,-6153]],'grain',1.54)
  thorn(g,[[-22842,-6185],[-22845,-6151],[-22829,-6053]],1.44,'overgrown')
  drift([[-22866,-6297],[-22874,-6252]])
}

export function swinbrookFields(g){
  widfordFields(g)
  widfordPastures(g)
  swinbrookPastures(g)
  southHill(g)
  upperMeadow(g)
  river(g)
  rails(g)
  village(g)
  quarry(g)
  springs(g)
}
