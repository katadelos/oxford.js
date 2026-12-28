import {hammer,tongs} from '../../architecture/workshopStock.js'
import {run,face,sides,oak,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {openRange,cottage,store,well,slab,slate,board,dress,apron} from './curbridgeRanges.js'
import {parcel,path,gravel,lawn,bed} from '../../landscape/cover.js'
import {dryWall} from './duckWalls.js'

// Curbridge 1910. The smithy leader on the OS 25-inch touches the
// western end of the long hatched building, with a little return partly
// open towards Main Road. The footpath comes up behind the east end.
// Street View May 2025 (-17676.6,-2129.1) shows replacement housing.
// Restrict the forge to one end. No evidence for three garage doors.
const source='OS 25-inch Curbridge SP3308, Smithy by 84, W and F.P.'
const inferred='Division into smithy and house, openings, hearth, tools and materials estimated'
const brick=material('brick','#8b573a'),coal='#36312b'

function forge(s,id){
  const d=5.52,h=3.183,r=2.078
  const hall=openRange(s,id,d,h,r,source,inferred,f=>{
    const foot=roofFootprint({x:2.931,z:-2.943,width:1.024,depth:1.161})
    roofPlanes(f,{wings:[{z:-d/2,width:f.w+.194,depth:d+.352,y:h-.12,rise:r+.12}],
      openings:[{plan:foot}],colour:slab,thickness:.122})
  })
  const {front,rear}=hall
  const x=1.203,w=3.286
  front.cut(x,.978,w,3.418)
  front.part('shoeing-bay',{kind:'passage',x,y:1.344,width:w,height:2.688})
  front.box(x,2.821,-.106,w+.603,.255,.533,oak)
  for(const k of sides){
    const a=x+k*(w/2+.083)
    front.box(a,.998,-.084,.177,3.397,.303,board)
    front.beam(a,1.995,-.118,a-k*.641,2.701,-.118,.14,oak)
    // Doors are folded back into the shop against the two jambs.
    const q=face(front,x+k*(w/2-.08),-.19,k*Math.PI/2)
    for(let i=0;i<9;i++)q.box(k*(i+.5)*.174,1.243,0,.17,2.487,.052,board)
    for(const y of [.358,2.143])q.box(k*.775,y,.043,1.564,.071,.041,iron)
    q.obstacle(k*.78,0,1.576,.085)
  }
  // Keep the party gable to the house blind. Light the bench from
  // the apron and the rear yard, clear of the hood at the free end.
  for(const [f,u] of [[front,-2.174],[rear,.104]]){
    f.opening({id:'bench',x:u,y:1.723,width:1.859,height:1.195,kind:'fixed',lights:4,rows:3},()=>{
      clearPane(f,u,1.723,1.859,1.195)
      for(let j=-2;j<=2;j++)f.box(u+j*.458,1.723,-.083,.037,1.197,.072,iron)
      for(let j=0;j<4;j++)f.box(u,1.131+j*.395,-.081,1.879,.041,.069,iron)
    })
    f.box(u,2.427,-.063,2.124,.197,.364,oak)
    f.box(u,1.08,-.094,2.064,.097,.476,dress)
  }
  hall.finish()
  for(const x of [-2.691,.273,2.845]){
    s.box(x,3.031,-d/2,.168,.195,d-.48,oak)
    for(const k of sides)s.beam(x,3.086,-d/2+k*2.52,x,5.04,-d/2,.171,oak)
  }
  // Hearth, hood and flue share an axis. Put the anvil off the line
  // of entry and the small iron bench vice directly under the window.
  s.box(2.826,.202,-3.07,1.523,1.235,1.994,brick)
  s.box(2.797,.869,-3.086,1.611,.143,2.058,coal)
  s.box(3.425,1.41,-3.062,.298,1.133,1.904,brick)
  for(let i=0;i<5;i++)s.box(2.823+i*.027,1.977+i*.135,-3.04,1.699-i*.152,.144,2.14-i*.202,coal)
  s.box(2.931,4.489,-2.943,1.024,3.998,1.161,brick)
  s.box(2.931,6.374,-2.943,1.219,.192,1.356,brick)
  s.box(2.931,6.487,-2.943,.84,.041,.914,coal)
  s.flue(2.931,6.519,-2.943)
  s.obstacle(2.83,-3.082,1.68,2.108)
  s.cyl(.171,.301,-3.124,.369,.417,.696,oak,10)
  s.box(.171,.772,-3.124,.518,.249,.265,iron)
  s.box(.108,.92,-3.124,.779,.106,.302,'#504e45')
  s.cyl(-.368,.905,-3.124,.021,.131,.32,iron,8,Math.PI/2)
  s.obstacle(.171,-3.124,.82,.859)
  s.box(-2.423,.863,-.853,2.357,.127,.892,oak)
  for(const x of [-3.444,-1.417])s.box(x,.279,-.849,.162,1.198,.698,board)
  // Bench tools inferred. Keep a clear strip of board in front of
  // the window and let the hand screw project under the rear edge.
  s.box(-1.523,.947,-1.193,.242,.225,.348,iron)
  for(const z of [-1.281,-1.21]){
    s.box(-1.523,1.078,z,.214,.091,.042,{ornament:iron})
    s.box(-1.523,1.115,z,.219,.029,.046,{ornament:'#979286'})
  }
  s.cyl(-1.523,1.011,-1.395,.028,.028,.114,{ornament:iron},10,0,Math.PI/2)
  s.beam(-1.651,.899,-1.42,-1.415,1.103,-1.42,.016,{ornament:iron})
  hammer(s,-2.482,.9265,-1.079)
  hammer(s,-2.236,.9265,-.794)
  tongs(s,-3.145,.9265,-1.083)
  tongs(s,-3.129,.9265,-.905)
  s.obstacle(-2.423,-.847,2.38,.895)
  bed(s,0,-2.65,s.w,5.5,{...apron,colour:'#716650'})
  path([s.survey(x,8),s.survey(x,0),s.survey(x,-2.74)],3.394,apron)
}

export function curbridgeSmithy(){
  const s=run(-17673.51,-2114.25,-17680.94,-2118.87)
  forge(s,'curbridge/smithy')
  cottage('forge-house',[-17659.41,-2105.48,-17673.51,-2114.25],5.332,4.41,2.18,
    [-6.939,-.16], [[-6.19,2],[-3.473,0],[-.953,3],[2.214,2],[4.143,0],[6.492,2]],
    [-6.19,-1.43,2.314,6.37],[-3.473,4.143])
  store('forge-return',[-17685.73,-2113.75,-17689.54,-2116.19],2.934,2.65,1.434,[[0,2.984]])
  well(-17673.17,-2104.62,.421)
  dryWall([[-17689.5,-2116.2],[-17684,-2123.72],[-17682,-2122.46]],1.132)
  dryWall([[-17688.9,-2112.22],[-17685.3,-2109.67],[-17688.3,-2104.09],
    [-17669.19,-2091.64],[-17663.1,-2099.25]],1.033)
  parcel([[-17690,-2115],[-17676,-2126],[-17655,-2117],[-17662,-2101],
    [-17672,-2106],[-17687,-2110]],gravel)
  parcel([[-17686,-2104],[-17679,-2102],[-17669,-2093],[-17672,-2093]],lawn)
  // The well on 84 belongs to a separate court. Keep its drive distinct
  // from the worn corner of the smithy and the public footpath.
  cottage('well-row',[-17626.1,-2097.6,-17642.8,-2105.6],5.26,4.68,2.28,[-7.747,.58,7.824],
    [[-7.375,3],[-4.507,0],[-2.441,2],[1.234,2],[3.897,0],[6.558,3]],
    [-7.35,-2.441,1.234,6.55],[-4.51,3.89])
  cottage('corner',[-17604,-2088.5,-17608.7,-2090.7],4.11,4.293,1.712,[1.96],
    [[-1.135,0],[.849,2]],[.663],[-1.134],slate)
  store('court-shed',[-17633.7,-2076.2,-17648.7,-2082],4.16,2.813,1.643,[[-4.427,2.57],[3.984,1.086]],[.22])
  store('court-privy',[-17616.9,-2065.3,-17621.8,-2067.1],3.71,2.32,1.214,[[-1.081,.836],[.553,.867]])
  store('farm-lane',[-17617.17,-2138.24,-17621.28,-2127.68],3.123,2.533,1.272,[[-3.147,1.31],[1.491,2.868]])
  well(-17631.6,-2084.19,.47)
  parcel([[-17658.27,-2091.97],[-17650,-2106],[-17599,-2084],
    [-17601,-2064],[-17622,-2068],[-17647,-2076]],lawn)
  path([[-17647,-2112],[-17652,-2096],[-17644,-2091],[-17623,-2081],[-17606,-2080]],2.47,apron)
  for(const [a,b] of [[-17639,-2098],[-17631,-2094],[-17640,-2079]])path([[a,b],[-17637,-2088]],1.22,apron)
  dryWall([[-17647,-2107],[-17642.8,-2105.6]],.89)
  dryWall([[-17626.1,-2097.6],[-17620,-2095],[-17612.3,-2091.9]],.92)
  dryWall([[-17604,-2088.5],[-17599.17,-2085.1],[-17598.98,-2079.2],
    [-17600.48,-2069.7],[-17604.26,-2065.48],[-17611.1,-2066.67]],1.06)
  dryWall([[-17611.1,-2066.67],[-17632.47,-2073.98],[-17657.9,-2083.86],
    [-17661.39,-2091.11],[-17654.2,-2107.8]],1.124)
}
