import {run,face,groundLevel,iron,oak,sides,trim,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {parcel,path,oval,gravel} from '../../landscape/cover.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {mitres} from '../../survey/streetProfile.js'
import {northBank,rise,westRoad,westhall,schoolHill} from '../../survey/fulbrook.js'
import {fieldWall,clumps,quick} from './fulbrookFieldsBanks.js'
import {dryWall} from './duckWalls.js'
import {rubble,ashlar} from './burfordStone.js'

const growth=current.growth
const short={colour:'#838947',height:.114*growth,priority:6}
const grass={colour:'#838440',height:.252*growth,priority:5}
const wheel={colour:'#ac986e',height:0,priority:17}
const chalk={colour:'#c5b592',height:0,priority:18}
const scuff={colour:'#967e5a',height:.019,priority:19}
const stone=material('rubble',rubble),dress=material('ashlar',ashlar)

// Both edges follow their own OS offsets. Outside the worn strip the
// long grass returns to the bank. Keep the bottom of a drain on the
// actual terrain, with the two lips standing above it.
function margins(rows){
  const normals=mitres(rows)
  for(const k of sides){
    const edge=rows.map(([x,z,w,l,r],i)=>{
      const [u,v]=normals[i],d=k<0?l:r
      const mark=t=>[x+k*u*t,z+k*v*t]
      return [mark(w/2-.15),mark(w/2+Math.min(.64,.39*d)),mark(w/2+.66*d),mark(w/2+d)]
    })
    for(let i=1;i<edge.length;i++){
      const a=edge[i-1],b=edge[i]
      for(const [j,finish] of [wheel,short,grass].entries())parcel([a[j],b[j],b[j+1],a[j+1]],finish)
    }
  }
}

// A gate is held back against its own return. Keep the whole span
// between posts and the flared apron below them free of collision.
function gate(a,b,kind='field'){
  const f=run(...a,...b),w=f.w,foot=kind==='foot',garden=kind==='garden',p=foot?.12:garden?.29:.22
  for(const k of sides){
    const x=k*w/2,y=groundLevel(f,x,0)
    f.box(x,y+.473,0,p,1.524,p,garden?stone:oak)
    if(garden){
      f.box(x,y+1.244,0,.377,.113,.377,dress)
      f.box(x,y+1.323,0,.303,.064,.303,dress)
    }else f.box(x,y+1.247,0,p*.74,.071,p,oak)
    f.obstacle(x,0,p,p)
  }
  const x=-w/2,v=w-p-.15,y=groundLevel(f,x),end=groundLevel(f,x-v)
  if(foot){
    // A tread across the low return beside the open wicket.
    f.box(x-.469,y+.34,0,.337,.115,1.175,'#77644e')
    for(const k of sides)f.box(x-.469,y+.112,k*.425,.144,.49,.16,oak)
    f.obstacle(x-.469,0,.345,1.17)
  }else{
    const z=-.463
    for(const h of [.251,.486,.717,.937,1.114])f.beam(x,y+h,z,x-v,end+h,z,.074,'#89714d')
    for(const [u,l] of [[x,y],[x-v,end]])f.box(u,l+.701,z,.097,1.053,.126,oak)
    f.beam(x,y+.263,z-.041,x-v,end+1.105,z-.041,.079,oak)
    for(const h of [.254,1.104])f.box(x,y+h,z/2,.06,.049,.564,iron)
    f.obstacle(x-v/2,z,v,.141)
  }
  const u=foot?.87:w*.49
  parcel([f.survey(-u-1,3.07),f.survey(u+1,3.07),f.survey(u,-.46),f.survey(-u,-.46)],wheel)
  path([f.survey(0,-3.21),f.survey(0,2.45)],foot?1.18:w-.36,scuff)
}

function trough(x,z,a){
  const f=run(x-Math.cos(a),z-Math.sin(a),x+Math.cos(a),z+Math.sin(a))
  f.box(0,.037,0,2.21,.798,1.04,stone)
  for(const k of sides){
    f.box(0,.507,k*.456,2.21,.293,.128,dress)
    f.box(k*1.04,.507,0,.13,.293,.784,dress)
    f.box(0,.654,k*.453,2.13,.031,.093,trim)
    f.box(k*1.04,.654,0,.089,.031,.838,trim)
  }
  f.box(0,.534,0,1.955,.052,.784,'#63756b')
  f.obstacle(0,0,2.21,1.04)
  oval(x,z,2.092,1.23,a,scuff)
}

// SP2412, bridge fork to the quarry and the allotments. POX0117523
// and POX0189383 give the contrast of low stone, high thorn and open
// ground. Wall/hedge attribution away from the views is provisional.
function approach(g){
  const boundaries=[
    {kind:'ditch',points:[[-25867,-6145],[-25932,-6149.5],[-26039,-6155],[-26079,-6155]],gaps:[[73,3.71]]},
    {kind:'ditch',points:[[-26145,-6158],[-26244,-6170],[-26278,-6176],[-26306,-6185]],gaps:[[111,6.47]]},
    {kind:'hedge',management:'laid',points:[[-25865,-6132],[-25922,-6139],[-26046,-6145],
      [-26144,-6149],[-26269,-6164],[-26298,-6172]],gaps:[[134,3.63],[353,4.41]]},
    {kind:'hedge',management:'overgrown',points:[[-26300,-6173],[-26343,-6194],[-26367,-6216],
      [-26411,-6271],[-26442,-6303],[-26491,-6341]],gaps:[[105,3.74]]},
    {kind:'hedge',management:'trimmed',points:[[-26100,-6160],[-26103,-6238],[-26110,-6301],
      [-26111,-6357],[-26104,-6383]],gaps:[[49,3.42],[166,3.89]]},
    {kind:'hedge',management:'laid',points:[[-26078,-6157],[-26083,-6191],[-26090,-6253],[-26100,-6325]],gaps:[[26,3.41]]}
  ]
  farmlandV2(g,{parcels:[],paths:[],boundaries:boundaries.map((b,i)=>({...b,id:'west-'+i}))})
  fieldWall([[-26101,-6157],[-26142,-6159],[-26252,-6175]],.89)
  gate([-26256,-6175.46],[-26252,-6175])
  fieldWall([[-26256,-6175.46],[-26282,-6178],[-26307,-6187],[-26336,-6203],[-26358,-6223],
    [-26404,-6280],[-26433,-6310],[-26455,-6328]],.94)
  fieldWall([[-26483,-6349],[-26511,-6371],[-26583,-6411],[-26600,-6424],[-26638,-6470],
    [-26660,-6491],[-26692,-6505]],.91)
  fieldWall([[-26492,-6341],[-26517,-6360],[-26590,-6400],[-26609,-6416],[-26646,-6464]],.82)
  fieldWall([[-26102,-6390],[-26049,-6550]],1.04)
  fieldWall([[-26098,-6341],[-26098,-6352],[-26074,-6448],[-26040,-6553]],.91)
  gate([-26102,-6390],[-26104,-6385])
  path([[-26105,-6388],[-26181,-6400],[-26265,-6412]],2.12,wheel)
  path([[-26254,-6176],[-26183,-6402]],1.73,wheel)
  laidHedge(g,[[-25844,-6151],[-25822,-6163],[-25764,-6186],[-25717,-6194],
    [-25693,-6198]],1.36,{management:'laid',species:{hawthorn:.61,hazel:.21,blackthorn:.18}})
  fieldWall([[-25686,-6200],[-25644,-6212],[-25585,-6259]],.81)
  gate([-25585,-6259],[-25580.86,-6261.68])
  fieldWall([[-25580.86,-6261.68],[-25549,-6280.2]],.872)
  laidHedge(g,[[-25548,-6280.6],[-25508,-6307],[-25474,-6328.8],[-25425,-6360],[-25393,-6381.23]],
    1.32,{management:'trimmed',brush:-1,species:{hawthorn:.67,blackthorn:.27,hazel:.06}})
  fieldWall([[-25821,-6152],[-25795,-6163],[-25761,-6175],[-25711,-6183],[-25668,-6191],
    [-25639,-6202],[-25627,-6211]],.94)
  fieldWall([[-25622,-6215],[-25579,-6246],[-25554,-6263]],.887)
  // The old lane passes the farm on the uphill side of the orchard.
  fieldWall([[-26095,-6338],[-26057,-6335],[-26030,-6338],[-26005,-6372],[-25997,-6378]],.81)
  fieldWall([[-26094,-6330],[-26061,-6327],[-26027,-6329]],.77)
  quick([[-26021,-6331],[-26003,-6361],[-25991,-6372],[-25950,-6378]],1.04)
  gate([-25946,-6378],[-25943,-6378],'foot')
  fieldWall([[-25942,-6379],[-25907,-6374],[-25856,-6365],[-25834,-6362],
    [-25798,-6376],[-25765,-6387],[-25615,-6424],[-25530,-6415],[-25412,-6401],[-25382,-6397]],.79)
  fieldWall([[-25868,-6376],[-25836,-6370],[-25799,-6385],[-25770,-6395],[-25617,-6432],
    [-25552,-6426]],.98)
  fieldWall([[-25547,-6425],[-25412,-6409],[-25372,-6404],[-25353,-6400],[-25339,-6398],[-25227,-6423]],1.07)
  quick([[-25383,-6397],[-25384,-6389],[-25393,-6381.23]],1.07)
  path([[-25851,-6142],[-25838,-6155],[-25821,-6162]],1.02,scuff)
  clumps([-25628,-6224],[-25595,-6250])
  clumps([-26099,-6250],[-26107,-6318])
}

// EA DTM centre levels (world metres) 39.73 at the T, 41.15 at
// 6 m uphill, 44.47 at 36 m. Fit the brow between them. Keep the
// last five metres, the through road and the smithy yard untouched.
function finalDescent(){
  const [a,b]=northBank.at(-2),[A,B]=northBank.at(-1)
  const w=Math.hypot(A-a,B-b),c=(A-a)/w,s=(B-b)/w
  gradeTerrain(a-1,b-8,A,B+8,(x,z,y)=>{
    const [u,v]=grid(x,z),d=(A-u)*c+(B-v)*s,t=(v-B)*c-(u-A)*s
    const r=Math.max(0,(Math.abs(t)-3.1)/4.21,(d-25)/11,(10-d)/5)
    if(r>=1)return y
    const level=39.73+.256*d-.00347*d*d-.046*t
    return y+(level-y)*(1-r*r*(3-2*r))
  })
}

// SP2612–2813. No second hedge over the generated southern
// divisions in burfordFields. Open strips opposite Beech Grove and
// the pound, wall turns at Handley Plain. Width under the G.P. label
// and the short final approach to the shared T are interpolated.
function upland(g){
  fieldWall([[-24993,-6478.4],[-24900,-6489],[-24867,-6490],[-24823,-6485.44]],.937)
  gate([-24823,-6485.44],[-24818.4,-6484.91])
  fieldWall([[-24818.4,-6484.91],[-24749,-6476],[-24707,-6466],[-24628,-6445.1],
    [-24533,-6416.37],[-24515.81,-6410.54]],.91)
  gate([-24507.16,-6408.28],[-24502.69,-6407.55])
  fieldWall([[-24479.7,-6400],[-24403,-6376]],1.02)
  fieldWall([[-24398,-6374.2],[-24313,-6348],[-24214,-6318],[-24181,-6306]],.99)
  fieldWall([[-24176,-6304],[-24150,-6302],[-24031,-6296],[-23933,-6292],[-23863,-6293.1],
    [-23818,-6296],[-23803,-6298]],.82)
  quick([[-23797,-6298],[-23725,-6306],[-23661,-6312],[-23601,-6325],[-23576,-6329],
    [-23503,-6328]],1.06,1.04)
  fieldWall([[-23488,-6328],[-23412,-6329],[-23396,-6326],[-23279,-6292],
    [-23220,-6275],[-23211,-6269],[-23164,-6199],[-23127,-6117]],.979)
  laidHedge(g,[[-23124,-6110],[-23110,-6086],[-23096,-6076],[-23032,-6053],[-22965,-6029]],
    1.49,{management:'overgrown',species:{hazel:.34,hawthorn:.39,blackthorn:.27}})
  // Pit and pound, marked W and T.H. Treated as a small enclosed
  // pound and a draw point. No watercourse is added across the road.
  dryWall([[-23832,-6284.7],[-23832,-6270.2],[-23806,-6272],[-23807,-6286.45],[-23820,-6285.32]],1.18)
  dryWall([[-23824,-6285.09],[-23832,-6284.7]],1.18)
  gate([-23824,-6285.09],[-23820,-6285.32])
  path([[-23822,-6292],[-23822,-6276]],2.83,scuff)
  const plain=[[-23496,-6323],[-23485,-6340],[-23469,-6359],[-23418,-6407],
    [-23369,-6449],[-23324,-6478],[-23284,-6509],[-23270,-6512],[-23100,-6512],[-23022,-6512]]
  farmlandV2(g,{parcels:[],paths:[{points:plain,width:3.23}],boundaries:[
    {id:'cartway',kind:'fence',points:[[-23489,-6328],[-23465,-6356],[-23366,-6445],
      [-23320,-6475],[-23282,-6503]],gaps:[[74,3.8],[174,4.35]]},
    {id:'plain',kind:'ditch',points:[[-23276,-6517],[-23202,-6518],[-23114,-6517]],gaps:[[119,3.23]]}
  ]})
  fieldWall([[-23504,-6328],[-23490,-6344],[-23473,-6363],[-23422,-6410],
    [-23372,-6453],[-23327,-6483],[-23285,-6515]],.828)
  const normal=mitres(plain)
  for(const side of sides){
    const rut=plain.map(([x,z],i)=>[x+side*.716*normal[i][0],z+side*.716*normal[i][1]])
    path(rut,.386,{colour:'#948060',height:0,priority:21})
  }
  path([[-23496,-6324],[-23488,-6336]],5.36,wheel)
  path([[-24904,-6483],[-24904,-6472],[-24910,-6446]],2.36,wheel)
  for(const [a,b] of [[[-24750,-6474],[-24629,-6443]],[[-24311,-6346],[-24218,-6315]],
    [[-23804,-6290],[-23683,-6301]],[[-23389,-6322],[-23250,-6282]],[[-23115,-6079],[-23055,-6051]]])clumps(a,b)
}

function gardens(){
  // Plots 128, 126 and 122. The bottom path leaves the road just
  // uphill of the first cottage. Keep each break wide enough for a cart.
  dryWall([[-25554,-6263],[-25551,-6234],[-25548,-6207],[-25531,-6201]],.842)
  quick([[-25526,-6200],[-25523,-6211],[-25530,-6255]],1.24)
  dryWall([[-25535,-6277],[-25516,-6288],[-25512,-6276],[-25474,-6286]],.91)
  dryWall([[-25470,-6287],[-25464,-6290],[-25462,-6307]],.927)
  path([[-25469,-6320],[-25466,-6312],[-25468,-6306],[-25468,-6289]],2.43,wheel)
  path([[-25540,-6274],[-25539,-6250],[-25535,-6221]],2.35,gravel)
  dryWall([[-25456,-6327],[-25424,-6348],[-25390,-6370],[-25364,-6380],[-25355,-6383]],.83)
  dryWall([[-25350,-6384],[-25328,-6389],[-25325,-6381]],1.019)
  dryWall([[-25362,-6379],[-25356,-6366],[-25354,-6352],[-25345,-6349]],.88)
  gate([-25355,-6383],[-25350,-6384],'garden')
  path([[-25353,-6390],[-25351,-6377],[-25331,-6378],[-25319,-6378],[-25305,-6370]],2.14)
  path([[-25356,-6366],[-25349,-6364],[-25329,-6365],[-25329,-6357]],2.06)
  dryWall([[-25319,-6390],[-25309,-6393.25]],.82)
  dryWall([[-25304,-6394],[-25297,-6395.89],[-25297,-6373]],.885)
  path([[-25307,-6399],[-25306,-6390],[-25305,-6370]],2.62,wheel)
  path([[-25286,-6401],[-25289,-6388],[-25289,-6378]],2.63,gravel)
  dryWall([[-25283,-6399],[-25276,-6400.2],[-25268,-6402],[-25266,-6395]],.82)
  quick([[-25224,-6411],[-25212,-6380],[-25204,-6357],[-25197,-6328]],1.216)
  dryWall([[-25240,-6406],[-25239,-6380],[-25238,-6352]],.91)
  // Plot 105 and the west branch of Church Lane. Each garden
  // has a return towards the service entrance instead of a closed ring.
  dryWall([[-25222,-6514],[-25223,-6476],[-25223,-6426]],.976)
  dryWall([[-25215,-6513.3],[-25208,-6514.12],[-25208,-6501]],.825)
  dryWall([[-25215,-6489],[-25215.8,-6481],[-25209,-6481.8]],.951)
  dryWall([[-25205,-6482.6],[-25201,-6483.2],[-25203,-6492]],.823)
  path([[-25207,-6477],[-25207,-6486],[-25211,-6489]],1.41)
  dryWall([[-25216,-6457],[-25215,-6426],[-25208,-6427],[-25198,-6430],[-25199,-6444]],1.02)
  quick([[-25207,-6460],[-25204,-6434],[-25199,-6436]],1.17,.91)
  dryWall([[-25194.65,-6431],[-25175,-6436.4],[-25177,-6443]],.82)
  dryWall([[-25162,-6441],[-25155,-6443],[-25146,-6447],[-25151.7,-6465]],.929)
  dryWall([[-25169,-6506],[-25165.5,-6503],[-25161.7,-6492.2],[-25167,-6491]],1.16)
  dryWall([[-25190,-6513],[-25189,-6491],[-25188,-6485]],.91)
  dryWall([[-25195,-6474],[-25194,-6453],[-25192,-6435]],.939)
  dryWall([[-25193,-6474],[-25179,-6475.85]],.81)
  dryWall([[-25175,-6476.2],[-25160,-6477],[-25156,-6473],[-25151.7,-6465]],.9)
  path([[-25177,-6479],[-25177,-6464],[-25169,-6453],[-25168,-6448]],1.46)
  dryWall([[-25159,-6508],[-25156,-6501],[-25153,-6493],[-25148,-6494],[-25129,-6499]],.918)
  path([[-25153,-6482],[-25148,-6489],[-25124,-6496],[-25118,-6499]],2.174)
  dryWall([[-25139.4,-6451],[-25142,-6461],[-25142.6,-6469]],1.019)
  path([[-25141.7,-6450],[-25137.1,-6460.1],[-25115.3,-6462.4]],3.27)
  dryWall([[-25136.5,-6439],[-25154,-6435],[-25190,-6424.2],[-25214,-6417.5]],.914)
  quick([[-25214,-6417.5],[-25203,-6396],[-25185,-6380],[-25145,-6371]],.96)
  dryWall([[-25147.2,-6413.4],[-25157,-6409],[-25164,-6407]],.78)
  path([[-25133,-6384],[-25134.8,-6395],[-25134,-6407],[-25138,-6415]],1.29)
}

function exits(){
  // School, W.T., milestone and field corners on the Chipping Norton
  // climb. The parallel west track joins above the water point.
  dryWall([[-25064.9,-6490],[-25059.51,-6510],[-25055.4,-6533.9],[-25053,-6557.1]],1.101)
  dryWall([[-25053,-6561],[-25052,-6575.23],[-25059,-6581]],1.037)
  path([[-25045,-6559],[-25051,-6574],[-25047,-6602],[-25040,-6615],[-25023,-6647]],2.34,wheel)
  dryWall([[-25043,-6530.6],[-25042.14,-6537.79]],1.461)
  dryWall([[-25041.57,-6540.67],[-25040.2,-6547.1],[-25013.7,-6545.9],[-25013.2,-6543]],1.432)
  dryWall([[-25043,-6530.6],[-25017,-6530.04],[-25013,-6530.1],[-25013.2,-6536.2]],1.295)
  dryWall([[-25024.99,-6536.56],[-25015.91,-6536.32]],1.27)
  gate([-25042.14,-6537.79],[-25041.57,-6540.67],'garden')
  path([[-25046,-6539],[-25042,-6539],[-25038,-6539],[-25038,-6533.37],[-25036.56,-6531.25],
    [-25020,-6531.23],[-25019,-6534.34]],1.36)
  fieldWall([[-25040,-6547],[-25037,-6574],[-25035,-6593.65]],.913)
  fieldWall([[-25018,-6629],[-25004,-6645]],.913)
  path([[-25039,-6591],[-25035.9,-6595.5],[-25030.9,-6606.1],[-25021,-6626]],1.276,gravel)
  quick([[-25041,-6525],[-25035,-6496],[-25030,-6488]],1.33)
  dryWall([[-25047.4,-6522],[-25045,-6524],[-25039,-6523]],.914)
  dryWall([[-25049.4,-6503],[-25049,-6494],[-25049,-6480]],.834)
  path([[-25059,-6490],[-25049,-6498],[-25039,-6503],[-25035,-6507]],3.47,gravel)
  dryWall([[-25049,-6472],[-25036,-6473],[-25029,-6473.7]],.87)
  quick([[-25034,-6488],[-25002,-6494],[-24996,-6484]],1.31)
  path([[-25023,-6472],[-25018,-6485],[-25008,-6486]],1.67)
  dryWall([[-25010,-6474],[-25004,-6475]],.926)
  // North edge of 95, paired exits to the farm and to the orchard.
  dryWall([[-25091,-6446],[-25076,-6455],[-25047,-6464]],.958)
  dryWall([[-25042,-6464.75],[-25005,-6468]],.929)
  gate([-25047,-6464],[-25042,-6464.75])
  path([[-25045,-6468],[-25044,-6459],[-25047,-6447]],2.57,wheel)
  dryWall([[-25115,-6436],[-25112,-6424],[-25108,-6414],[-25096,-6407],[-25080,-6401]],.89)
  path([[-25128,-6410],[-25123,-6409],[-25114,-6407],[-25103,-6406],[-25099,-6405],[-25098.7,-6395],[-25089,-6394]],2.11,wheel)
  path([[-25089,-6394],[-25075,-6390],[-25058,-6383],[-25063,-6341],[-25070,-6244],[-25073,-6225]],2.57,wheel)
  parcel([[-25104,-6396],[-25078,-6393],[-25076,-6355],[-25105,-6351]],{colour:'#958253',height:.054,priority:8})
  quick([[-25110,-6360],[-25109,-6335],[-25099,-6332],[-25069,-6324]],1.316,.93)
  dryWall([[-25126,-6356],[-25123,-6332],[-25121,-6320]],.81)
  dryWall([[-25140,-6356],[-25140,-6349],[-25141,-6342],[-25139,-6310]],.912)
  dryWall([[-25139,-6310],[-25127,-6309],[-25127,-6318]],.91)
  quick([[-25192,-6331],[-25187,-6332],[-25180,-6335.7]],.9)
  path([[-25166,-6338],[-25175,-6335],[-25180,-6330]],1.327)
  quick([[-25158,-6314],[-25137,-6310]],.92)
  quick([[-25108,-6323],[-25104,-6290],[-25091,-6270],[-25069,-6273]],1.08)
  dryWall([[-25118,-6305],[-25112,-6294],[-25110,-6286],[-25115,-6285]],.874)
  path([[-25121,-6294],[-25128,-6290],[-25142,-6297],[-25149,-6284]],1.62,scuff)
  quick([[-25129,-6291],[-25149,-6300],[-25160,-6278]],.91)
}

// Mapped guide post and water points. The directions can be read from
// the plan, not the legends on the boards. The troughs are hollowed
// blocks, each with a wet lip and a bare oval in the trampled grass.
export function fulbrookLanes(g){
  finalDescent()
  for(const rows of [northBank,westRoad,rise,westhall,schoolHill])margins(rows)
  approach(g)
  upland(g)
  gardens()
  exits()
  for(const p of [[-25136.7,-6447.93,-.093],[-25075,-6459,-.41],
    [-25052.37,-6559,1.82],[-25125.4,-6358,-.11]])trough(...p)
  for(const [x,z,a] of [[-25072,-6472.39,-.114],[-23494.87,-6330.34,.019]]){
    const f=run(x-Math.cos(a),z-Math.sin(a),x+Math.cos(a),z+Math.sin(a))
    f.box(0,1.293,0,.162,3.29,.162,trim)
    f.ball(0,3.023,0,.116,.155,.116,iron)
    for(const [i,t] of [pi,1.132,0].entries()){
      const u=face(f,0,0,t),h=2.82-i*.245
      u.box(.676,h,0,1.3,.214,.063,trim)
      u.box(.107,h,0,.061,.241,.089,iron)
    }
    f.obstacle(0,0,.17,.17)
    oval(x,z,.72,.68,0,scuff)
  }
  // Gravel flares, with no raised kerb on the lanes.
  for(const [x,z,w,d,a] of [[-25142,-6444,4.27,3.36,-.26],[-25074,-6465,5.43,4.33,-.69],
    [-25152,-6481,3.46,2.49,-.13],[-25131,-6363,3.4,2.26,-.47],[-25217,-6421.2,4.31,3.41,-.16],
    [-25349,-6391,5.79,3.93,-.03],[-25850,-6136,6.93,5.71,-.27],[-26089,-6150,6.53,5.12,-.195],
    [-26106,-6334,4.21,3.27,0],[-22902,-6011,4.11,3.21,.15]])oval(x,z,w,d,a,chalk)
}
