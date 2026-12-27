import * as T from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {spinney} from '../../survey/widfordPastures.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {parcel,path,surface,oval} from '../../landscape/cover.js'

// 1913. OS 25-inch SP2611–2812 (swinbrook inset). Kelly 1911 pp.331,
// 352, Leicester p16445coll4/52036 and 52057, gives brash over rock,
// cereals and turnips in both parishes. The plate supplies enclosures,
// wood, orchard and drains. Cropping, growth and the progress of the hay
// cut are seasonal choices, not a return for any particular holding.
// Leave the mapped long hedges and their standards to burfordFields.
// Negative priorities keep the ground below every yard, track and gate.
const grass=current.growth
export const bite={colour:'#87954d',height:.108*grass,priority:-9}
export const rough={colour:'#88904b',height:.26*grass,priority:-9}
export const wet={colour:'#748745',height:.33*grass,priority:-5}
const grazing={colour:'#8c984f',height:.157*grass,priority:-9}
const underwood={colour:'#68783d',height:.096*grass,priority:-7}

export function standards(g,trees){
  plantStand(g,trees.map(([species,a,b,height])=>({
    a,b,height,species,seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0
  })))
}

// Lay the passes down the long dimension. The angle belongs to the
// enclosure. A wheel turns on a short grassy headland inside the boundary.
// Both the ground map and the near-eye grass batches read the same cut.
export function till(points,use,angle){
  if(use!=='roots'){
    workedField({points,use:use==='grain'?'arable':use,angle,priority:-9})
    return
  }
  // Kelly's turnips. Keep the earth visible between the raised drills.
  const h=.19*grass,step=2.35
  const x=points.map(p=>p[0]),z=points.map(p=>p[1])
  const a=Math.min(...x),b=Math.min(...z),A=Math.max(...x),B=Math.max(...z)
  const r=Math.hypot(A-a,B-b),bounds=[a,b,A,B]
  parcel(points,{colour:'#92805a',height:.036,priority:-9})
  function clip(g){
    g.beginPath()
    for(const [u,v] of points)g.lineTo(u,v)
    g.closePath()
    g.clip()
  }
  surface(bounds,{colour:'#819040',height:h,priority:-8},g=>{
    clip(g)
    g.translate(a,b)
    g.rotate(angle)
    g.beginPath()
    g.lineWidth=step*.55
    for(let v=-r;v<r;v+=step){
      g.moveTo(-r,v)
      g.quadraticCurveTo(0,v+.92,r,v+.43)
    }
    g.stroke()
  })
  surface(bounds,{colour:'#998e53',height:.155*grass,priority:-7},g=>{
    clip(g)
    g.lineWidth=9.2
    g.stroke()
  })
}

// Thorn mixtures and stage of laying inferred. Leave openings explicitly
// between runs. The brambly bottom is wider than the clipped line.
export function thorn(g,points,height,management='trimmed'){
  const wild=management==='overgrown'
  path(points,wild?3.3:2.15,{colour:'#747e3d',height:(wild?.36:.24)*grass,priority:-4})
  laidHedge(g,points,height,{management,species:wild?
    {blackthorn:4,hawthorn:3,hazel:2}:{hawthorn:8,blackthorn:1,hazel:1}})
}

const straw=new T.Color('#c0ad62'),husk=new T.Color('#bdb465'),reed=new T.Color('#788043')
const leaf=new T.Color('#687837'),sunlit=new T.Color('#92a04c'),stalk=new T.Color('#899750')
const white=new T.Color('#e7dfba'),yellow=new T.Color('#d9bb52')
// Short, irregular drifts above the grass. Keep the open intervals between
// them. Fold the blade away from the stem, especially in the damp swales.
// All stems and seed heads share the local relief batch.
export function drift(line,kind='dry'){
  const rush=kind==='rush',ears=kind==='grain'
  if(ears&&current.grain<.15)return
  const rand=random(Math.imul(line[0][0],4373)^Math.imul(line[0][1],7151))
  for(let i=1;i<line.length;i++){
    const f=run(...line[i-1],...line[i]),draw=mouldings(f,48)
    const height=rush?.67*grass:ears?.12+.76*current.grain:.38*grass
    for(let x=-f.w/2;x<f.w/2;x+=.46+rand()*.74){
      if(!ears&&Math.sin(x*.57+3*i)+rand()<.38)continue
      const z=(rand()-.5)*(rush?1.9:1.2)
      const count=ears?7:rush?10:6
      for(let k=0;k<count;k++){
        const a=k*2.4+x,c=Math.cos(a),s=Math.sin(a)
        const u=x+.23*c,v=z+.23*s,y=groundLevel(f,u,v)
        const h=height*(.73+.35*rand()),r=(rush?.18:.107)*rand()
        const d=ears?.011:rush?.022:.015,U=u+c*r,V=v+s*r
        const tip=[U,y+h,V]
        draw(rush?reed:stalk,[u-d*s,y-.046,v+d*c],[u+d*s,y-.046,v-d*c],tip)
        const m=[u+.41*r*c,y+.52*h,v+.41*r*s]
        const w=rush?.046:.028
        draw(k%2?leaf:sunlit,[u,y-.03,v],[m[0]+s*w,m[1],m[2]-c*w],
          [U+c*.21,y+h*.68,V+s*.21],m)
        if(ears){
          draw(k%2?husk:straw,[U,y+h-.095,V],[U+s*.018,y+h-.033,V-c*.018],
            [U+.021,y+h+.049,V],[U-s*.018,y+h-.033,V+c*.018])
        }else if(!rush&&rand()<current.bloom*.35){
          const w=.023+.019*rand()
          draw(k%3?white:yellow,[U-w,y+h,V],[U,y+h+.018,V+w],
            [U+w,y+h,V],[U,y+h+.01,V-w])
        }
      }
    }
  }
}

// OS 94–96, 98 and 214. The wet tongue narrows against the road east of
// Whitehill. The F.P. on its north side does not run along the river bed.
function whitehill(g){
  parcel([[-24487,-4945],[-24407,-4935],[-24392,-4852],[-24482,-4859]],rough)
  parcel([[-24487,-4858],[-24391,-4850],[-24383,-4786],[-24475,-4765]],bite)
  parcel([[-24405,-4936],[-24297,-5009],[-24250,-4858],[-24389,-4849]],grazing)
  parcel([[-24485,-5012],[-24484,-5416],[-24357,-5417],[-24304,-5351],
    [-24303,-5291],[-24265,-5194],[-24205,-5087],[-24324,-5044],[-24438,-5025]],rough)
  till([[-24142,-4865],[-24106,-4897],[-24074,-4938],[-24035,-4965],
    [-23991,-5001],[-23971,-5020],[-23903,-4991],[-23862,-4910],
    [-23917,-4855],[-23859,-4771],[-24064,-4747]],'grain',-.49)
  // Quartering the damp mead at the foot of the steep parcel 38.
  till([[-24195,-5076],[-23954,-5277],[-23893,-5320],[-23868,-5298],
    [-24003,-5188],[-24096,-5102],[-24164,-5063]],'hay',-.68)
  parcel([[-24298,-5012],[-24224,-5014],[-24144,-5075],[-24086,-5014],
    [-24167,-4895],[-24257,-4858]],wet)
  path([[-24482,-4959],[-24401,-4942],[-24297,-5018],[-24168,-5014],[-24097,-5002],
    [-24060,-5011]],2.75,{...bite,priority:-3})
  thorn(g,[[-24382,-4790],[-24390,-4843],[-24394,-4853]],1.08,'laid')
  drift([[-24369,-4790],[-24319,-4804]])
  drift([[-24138,-4863],[-24103,-4884],[-24079,-4897]],'grain')
  standards(g,[['willow',-24401,-4956,5.8],['ash',-24213,-5042,8.5],
    ['willow',-24140,-5069,6.7]])
}

// The narrow plantation above Manor Farm (32), and the much smaller
// rough copse 37 below it. Place the trees within the mapped edges.
// The broken, staggered fruit-tree symbols continue into the farm at 51.
function manor(g){
  till([[-24415,-5864],[-24273,-5902],[-24191,-5996],[-24137,-5995],
    [-24055,-5756],[-24402,-5628]],'grain',-.34)
  parcel([[-24417,-5610],[-24055,-5751],[-23988,-5633],[-24047,-5556],
    [-24165,-5503],[-24354,-5420]],grazing)
  till([[-24346,-5417],[-24173,-5497],[-23954,-5288],[-24198,-5085],
    [-24259,-5194],[-24298,-5293],[-24300,-5356]],'grain',1.05)
  parcel([[-24165,-5499],[-23991,-5573],[-23945,-5491],[-24098,-5396]],rough)
  parcel([[-24037,-5446],[-23960,-5481],[-23913,-5405],[-23888,-5429],
    [-23834,-5378],[-23946,-5290]],bite)
  parcel([[-23888,-5329],[-23830,-5367],[-23764,-5309],[-23829,-5245]],grazing)
  till([[-24129,-5998],[-23778,-5998],[-23816,-5753],[-23931,-5649],
    [-23981,-5624],[-24054,-5751]],'grain',1.21)
  parcel([[-23922,-5629],[-23822,-5684],[-23807,-5641],[-23857,-5554],
    [-23891,-5581]],rough)
  // Canopy of 32 supplied to the county via widfordTrees. Keep 37
  // lower and more open towards the meadow, thickening at the thorn.
  parcel(spinney,underwood)
  parcel([[-24100,-5396],[-24037,-5445],[-24002,-5370],[-24073,-5352]],underwood)
  standards(g,[['ash',-24085,-5396,8.7],['ash',-24070,-5403,8.4],
    ['maple',-24062,-5387,7.3],['ash',-24039,-5416,9.1],['oak',-24026,-5392,8.3],
    ['hazel',-24077,-5400,4.5],['hazel',-24062,-5406,3.2],['hazel',-24037,-5411,3.6],
    ['blackthorn',-24040,-5377,3.4],['blackthorn',-24045,-5376,3.2],
    ['hazel',-24024,-5396,4.4],['holly',-24021,-5395,3.7]])
  // Orchard 54, between the two arms of the access track. The closer
  // group south of the house belongs to the yard builder.
  parcel([[-23966,-5609],[-23929,-5632],[-23894,-5581],[-23917,-5552],[-23936,-5558]],bite)
  const orchard=[[-23958,-5606,4.2],[-23943,-5614,4.8],[-23928,-5625,4.5],
    [-23949,-5591,5],[-23933,-5601,4.9],[-23918,-5610,4.7],[-23940,-5577,4.1],
    [-23925,-5586,5.2],[-23910,-5596,4.4],[-23932,-5564,4.8],[-23917,-5575,4.6],[-23902,-5584,4.2]]
  standards(g,orchard.map(p=>['orchard',...p]))
  for(const [x,z,h] of orchard){
    oval(x,z,.56*h,.42*h,x+z,{colour:'#798344',height:.085*grass,priority:-7})
    oval(x,z,.77,.62,x+z,{...rough,priority:-6})
  }
  thorn(g,[[-23928,-5631],[-23900,-5590]],1.39)
  thorn(g,[[-23996,-5466],[-24055,-5425],[-24085,-5404]],1.48,'overgrown')
}

// POX0132447, Taunt, 1897, south-west view. Short, flower-flecked
// grazing right up to the graveyard. Preserve the open ground between
// the two paths. The row marked Oak is further up the slope, on the
// parish line. The trees against the church belong to the churchyard.
function churchMead(g){
  parcel([[-23888,-5485],[-23853,-5549],[-23807,-5641],[-23816,-5754],
    [-23733,-5724],[-23689,-5674],[-23667,-5614],[-23690,-5597],
    [-23669,-5567],[-23634,-5581],[-23623,-5531],[-23744,-5465],[-23828,-5386]],bite)
  parcel([[-23780,-5775],[-23738,-5997],[-23606,-5998],[-23604,-5828],
    [-23542,-5690],[-23685,-5676],[-23728,-5727],[-23810,-5757]],grazing)
  parcel([[-23685,-5674],[-23546,-5686],[-23517,-5546],[-23586,-5522],[-23619,-5526],
    [-23633,-5580],[-23651,-5612],[-23669,-5611]],grazing)
  // The church path crosses this bite. Do not bring a hedge down it.
  standards(g,[['ash',-23628,-5568,7.7],['oak',-23614,-6031,13.1],
    ['oak',-23607,-5970,14],['oak',-23592,-5799,13.7],
    ['oak',-23582,-5773,12.3],['oak',-23568,-5752,14.5]])
  path([[-23606,-5996],[-23605,-5851],[-23593,-5801],[-23566,-5751],[-23547,-5694]],
    3.1,{...rough,priority:-4})
  thorn(g,[[-23794,-5751],[-23768,-5742],[-23732,-5724]],1.06,'laid')
  drift([[-23697,-5582],[-23683,-5564],[-23658,-5553]])
  drift([[-23819,-5475],[-23787,-5507]])
  drift([[-23641,-5598],[-23626,-5571]])
  parcel([[-23815,-5379],[-23742,-5449],[-23613,-5520],[-23594,-5509],
    [-23634,-5409],[-23660,-5331],[-23726,-5333],[-23748,-5316]],rough)
  parcel([[-23644,-5369],[-23625,-5397],[-23567,-5402],[-23544,-5386],
    [-23599,-5352],[-23675,-5284]],wet)
  parcel([[-23540,-5417],[-23567,-5428],[-23587,-5493],[-23502,-5508],
    [-23451,-5472],[-23424,-5436],[-23501,-5415]],grazing)
  drift([[-23670,-5331],[-23661,-5362]],'rush')
  standards(g,[['willow',-23678,-5325,5.5],['willow',-23584,-5431,5.8]])
}

export function widfordFields(g){
  whitehill(g)
  manor(g)
  churchMead(g)
}
