import {yorkPlace} from './plainCourts.js'
import * as T from 'three'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {gradedSill,brickHead,run,face,shell,stack,sash,door,opening,wall,arch,pitch,trim,slate,brick,cream,iron,gilt,sides,pi} from '../../architecture/range.js'
import {oldBurialGround} from './plainBurial.js'
import {streetRange,splayedShop} from '../../architecture/stoneRange.js'
import {throughPassage} from '../../architecture/passage.js'
import {doorway} from '../../architecture/door.js'
import {joinedGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {prism} from '../../architecture/geometry/solids.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {retain} from '../../core/placement.js'
import {roofPlanes,roofWing} from '../../architecture/roofs/roofPlanes.js'
import {pitchSection} from '../../architecture/roofs/cover.js'
import {stackBearing} from '../../architecture/roofs/chimney.js'
import {flags,rain} from './stClementsHouses.js'
import {cherwellLodge,modillions} from './plainCherwellLodge.js'
import {counter,hood,ironmonger,halfMoon,royalOak} from './plainNorthCases.js'

// North side of St Clement's. OS Town Plan and 25-inch revisions, checked
// against the 1890 view from the tower and the two bridge-end postcards
// (Donald Insall, Waynflete, plates 2.20–26). Trades follow Kelly's 1895,
// pp.222–3. Colours, advertising and the smaller yard buildings are inferred.
const pale='#e3d6bd',lime='#d5c4a9',wash='#cdb291',straw='#c7a372',tile='#824739'
const green='#203e30',ink='#302b29',red='#78352a',blue='#2d4052',stock='#a67554'
const bendSource='OS 1880 town plan and 25-inch east. Insall, Waynflete (2024), 2.12, 2.15, 2.21–26, incl. POX0108199 and POX0135595. Kelly 1895 pp.222–3.'
const streetSource='OS 25-inch east. Kelly 1895 pp.222–3 for trades. Lost shopfronts interpreted from surviving cases at 9–13 St Clement’s in Insall, Waynflete (2024), 2.30 and 2.40–44.'
const gardensSource=streetSource+' Oxford CC St Clement’s and Iffley Road conservation area appraisal, Area 2. Street View Aug 2026 E1385,1407,1438 and Sept 2024 E1466,1492,1512. Survival of individual shop fittings from 1900 uncertain.'
const oldSource=bendSource+' Insall pp.21–32 and 2.30, 2.38, 2.40–44, 1954–71 views of surviving shopfronts.'
const halfSource=bendSource+' St Clement’s Street, Google Street View August 2026 from 1313.02,503.50. Surviving upper works and Half Moon bar.'
const inferred='Shop paint, display, lettering, casting sections, heights, rear openings and changeover of tenants around 1900.'

function window(f,x,y,width,height,lights=2,rows=2,paint=cream){
  f.opening({id:'sash-'+y+'-'+x,x,y,width,height,kind:'sash',lights,rows,trim:material('paint',paint)})
}

function northPlot(from,to,depth,eaves,rise,finish,source,{passage,hip,style,ends=[],frontDepth=.947,crescent,flues,party}={}){
  const s=run(...from,...to),w=s.w
  const wall=material([brick,stock,straw].includes(finish)?'brick':'render',finish)
  const id='plain/lot-'+from.map(t=>Math.round(t*100)).join('-')
  const spec={id,from,to,depth,eaves,period:1900,wall,source,inferred,frontDepth,
    roof:{kind:hip?'hipped':'pitched',rise,cover:slate},gableEnds:ends,eavesTrim:!crescent}
  let range
  if(passage){
    // POX0264575. The door is folded into the cut on the west side of
    // no.11, with a second door in the passage, independent of the shop.
    const x=-w/2+.742,width=1.068,height=2.581
    range=throughPassage(s,spec,{id:'passage',x,width,height,clearance:2.416,
      soffit:{thickness:.128,material:material('paint','#b8aa90')},
      reveals:[{id:'east',side:1,doors:[{id:'house',at:2.157,width:.878,height:2.086,paint:green}]}]})
    pitch(s,0,eaves,-depth/2,w,depth,rise,slate,wall)
    flags(s,x,.12,-depth-.816,width)
    s.box(x,height-.072,-.08,width,.163,.284,ink)
    doorway(s,{x,z:-.119,sill:.036,width:width-.112,height:2.353,kind:'panelled',trim:ink,
      paint:green,walkThrough:'left'})
    for(let j=1;j<=6;j++)s.box(x,2.534,-depth*j/7,width,.093,.109,ink)
  }else{
    let gable,buildRoof
    if(style==='gable'||style==='bow'){
      const bow=style==='bow'
      gable=joinedGable(spec,{id:'gable',x:0,width:bow?w-.137:w-.062,rise:rise-.094,base:bow?eaves-.982:eaves})
      if(bow){
        // The four-light attic starts below eaves. Stop the main slate
        // slope behind the gable leaf, including the tail of its last
        // course. An unbroken roll along this street crosses the glass.
        spec.eavesTrim=false
        const {thickness,fall,reach}=pitchSection(depth,rise)
        buildRoof=host=>{
          const slope=overhang=>roofWing({width:w+.061,depth:depth+2*overhang,z:-depth/2,
            y:eaves+thickness/2-overhang*fall,rise:rise+overhang*fall})
          roofPlanes(host,{faces:[slope(reach)[0],slope(-.175)[1]],wings:[gable.wing],thickness,colour:slate})
          stackBearing(host,0,eaves+rise+thickness/2,-depth/2,w,depth,fall)
          for(const k of sides)host.gable(k*(w/2-.096),eaves,-depth/2,.192,rise,depth,wall)
        }
      }
      spec.roof.crossings=[gable.wing]
    }
    range=party?splayedShop(spec,s,party):streetRange(spec,s,buildRoof)
    const {front:f}=range
    if(gable){
      if(style==='bow')f.aperture({width:w-.137,base:eaves-.982,top:eaves})
      const g=gable.build(f)
      if(style==='bow'){
        g.opening({id:'attic',x:0,y:eaves+.199,width:2.325,height:1.982,kind:'fixed',lights:4,rows:2})
        arch(g,0,eaves+1.19,1.28,.231,.129,.18,trim)
      }else window(g,0,eaves+.671,1.226,.994)
    }
    for(const end of Object.values(range.ends??{})){
      for(const y of [1.65,4.511])window(end,0,y,1.135,1.411)
    }
  }
  const {front:f,rear}=range
  const room=passage?-1.521:rear.w>4.65?-rear.w*.245:-.661
  rear.door({id:'service',x:room,sill:gradedSill(rear,room,.886),width:.886,height:2.065,kind:'boarded',paint:green})
  if(!passage)window(rear,-room,1.453,1.037,1.413)
  const n=rear.w>6.367?3:rear.w>4.127?2:1
  for(let i=0;i<n;i++){
    const x=rear.w*((i+.5)/n-.5)
    for(const y of eaves>10.7?[4.388,7.258,eaves-1.332]:eaves>7.68?[4.388,eaves-1.332]:[eaves-1.425])
      window(rear,x,y,.976,1.35,2,4)
  }
  rain(rear,eaves,[rear.w/2-.136])
  if(crescent)modillions(f,[[-w/2,0],[w/2,0]])
  else if(style!=='gable'&&style!=='bow'&&style!=='parapet')rain(f,eaves,[])
  const pots=flues??(w>6.33?3:2)
  if(pots)stack(f,(party?range.ridgeEnd(1):w/2)-.552,eaves+rise-.448,-depth/2,pots,brick)
  return f
}

function pipe(f,x,eaves,foot=3.246){
  const s=retain(f,'downpipe')
  s.cyl(x,(eaves+foot)/2,.078,.044,.044,eaves-foot,iron,12)
  s.cyl(x,eaves-.098,.089,.107,.051,.196,iron,12)
  for(const y of [eaves-.336,foot+.267,(eaves+foot)/2]){
    s.cyl(x,y,.078,.056,.056,.056,iron,12)
    s.box(x,y,.024,.166,.021,.044,iron)
  }
}

// POX0108199. Two tall sashes above the piano warehouse, then a single
// pair above Castle's short front. Three sashes over two broad glazed
// rooms at the ironmongers. No blind across these.
function crescent(){
  cherwellLodge()
  const plots=[
    [[1247.12,481.32],2,{name:'E. PETTY',trade:'frames',colour:'#674533',lights:2,hand:-1,base:.491,bracket:false}],
    [[1250.19,483.21],1,{name:'M. BOUGH',trade:'cloth',colour:green,lights:2,hand:1,stile:.147,splay:.084,fan:.337}],
    [[1255.08,486.19],2,{name:'W. H. REMBRIDGE',trade:'music',colour:'#4c3127',lights:3,hand:-1,arch:true,head:2.812,base:.364}],
    // The two strongest turns narrow the backs. Set the party walls
    // square to the ironmonger's and the grocer's fronts respectively.
    [[1259.18,488.26],1,{name:'J. CASTLE',trade:'boots',colour:'#2a2924',lights:3,hand:-1,fan:.382,head:2.746,base:.476},[1267.01,490.48]],
    [[1267.01,490.48],3,null,[1274.43,491.63]]]
  let from=[1242.51,478.55]
  for(const [to,n,shop,along] of plots){
    const f=northPlot(from,to,8.59,9.138,1.715,shop?pale:lime,bendSource,
      {crescent:true,flues:n===1?4:0,party:along&&{end:1,along}})
    const w=f.w
    if(shop)counter(f,shop)
    else ironmonger(f)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      window(f,x,7.546,1.139,1.66)
      if(shop)window(f,x,4.827,1.215,1.964)
    }
    if(!shop||n===1)pipe(f,-w/2+.141,9.059)
    from=to
  }
}

function bend(){
  crescent()
  // Keep Chamberlain from Kelly 1895 underneath the blind. By 1901
  // Plevin occupies the shop. The recessed double door is visible in
  // the 1954 survey before removal of Biggs's Victorian shop case.
  const grocer=northPlot([1267.01,490.48],[1274.43,491.63],10.57,8.724,2.01,pale,oldSource,{hip:true})
  counter(grocer,{name:'J. CHAMBERLAIN',trade:'fruit',colour:green,leaf:1.49,paired:true,
    arch:true,head:2.881,lights:3,splay:.385,base:.452,blind:true})
  for(const x of [-2.515,0,2.515]){
    window(grocer,x,4.579,1.311,2.039,x>0?3:2,x>0?4:2)
    window(grocer,x,7.492,1.27,1.489,3,4)
    hood(grocer,x,5.608,1.308,trim)
  }
  pipe(grocer,-1.319,8.604,3.405)
  // Follow the yard axis, cutting the wing and both pitches against
  // the grocer's back. The adjoining long shed runs independently.
  const turn=.165,wing=face(grocer,0,-10.57,turn),cut=2.5515*Math.tan(turn)
  const plan=[[-2.5515,-cut],[2.5515,cut],[2.5515,-12.562],[-2.5515,-12.562]]
  masonryAssembly(wing).add('wing',wing,prism(plan,-.893,6.215),material('render',lime)).finish()
  wing.footprintPolygon(plan)
  wing.obstacle(0,-(12.562+cut)/2,5.103,12.562-cut)
  wing.obstacle(0,-.085,5.103/Math.cos(turn),.17,-turn)
  const verge=2.681*Math.tan(turn)
  const l=[-2.681,6.215,-verge],r=[2.681,6.215,verge],L=[-2.681,6.215,-12.71],R=[2.681,6.215,-12.71]
  const u=[0,8.219,0],v=[0,8.219,-10.029]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([l,u,v,l,v,L,r,R,v,r,v,u,L,v,R].flat(),3))
  geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.receiveShadow=roof.castShadow=true
  wing.add(roof)
  const river=face(wing,0,-12.562,pi)
  door(river,0,1.064,2.2,green)
  for(const k of sides){
    sash(river,k*1.193,4.514,1.07,1.581)
    const side=face(wing,k*2.55,-6.28,k*pi/2)
    for(const x of [-4.312,0,4.312])for(const y of [1.632,4.547])sash(side,x,y,1.09,1.504)
  }
  // No.11's Victorian case stands proud of the facade and returns at
  // right angles against the recessed door. The lane takes a full bay.
  const shoe=northPlot([1274.43,491.63],[1279.45,492.62],8.975,8.724,2.01,lime,oldSource,{passage:true})
  counter(shoe,{name:'HORNE & CO.',trade:'boots',colour:ink,x:.697,width:shoe.w-1.394,hand:1,
    leaf:.876,stile:.152,lights:2,head:2.882,splay:.046,projection:.394,setback:.275,bracket:false})
  for(const x of [-1.171,1.113]){
    window(shoe,x,4.621,1.258,1.994,3,4)
    hood(shoe,x,5.62,1.277,trim)
    window(shoe,x,7.479,1.187,1.55,3,4)
  }
  pipe(shoe,.252,8.61,3.408)
  // At Bond's, a closed passage takes the last strip of frontage.
  // The two oriels project over the glass, carrying their own hips.
  const baker=northPlot([1279.45,492.62],[1287.59,493.934],9.07,8.743,2.09,pale,oldSource)
  const width=baker.w-1.124
  counter(baker,{name:'T. BOND',trade:'bread',colour:red,x:-.562,width,lights:[3,3],splay:.314,head:2.867,base:.573,fan:.326})
  baker.door({id:'passage',x:baker.w/2-.574,width:.878,height:2.508,kind:'boarded',paint:'#563d33',
    sill:gradedSill(baker,baker.w/2-.574,.878)})
  for(const k of sides){
    const x=-.492+k*1.913
    baker.bay({id:'oriel-'+k,x,width:2.351,frontWidth:1.439,projection:.61,lights:1,
      columns:2,rows:2,base:2.907,top:5.641,
      surround:material('paint',cream),trim:cream,
      tiers:[{y:4.573,height:1.847,apron:{top:3.524,wall:material('paint',red)}}],
      roof:{ridge:[[0,6.148,0]],colour:slate,out:.071,thickness:.055}})
    window(baker,x,7.336,1.219,1.651,2,2)
  }
  pipe(baker,baker.w/2-1.105,8.65,3.409)
  // 2.44 retains the third pane turning diagonally to the door. The
  // post office belongs to a later tenancy. The unusually deep blank
  // plaster above the short upper sash was taken down in 1977.
  const smoke=northPlot([1287.59,493.934],[1293.24,494.812],8.37,7.849,2.463,lime,oldSource,{style:'parapet'})
  counter(smoke,{name:'F. VILLERS',trade:'cigars',colour:'#554135',hand:1,lights:3,splay:.658,fan:.336,base:.708})
  for(const y of [4.418,6.785]){
    window(smoke,-.387,y,1.356,1.717)
    hood(smoke,-.387,y+.862,1.359,cream)
  }
  smoke.box(0,8.249,-.122,smoke.w,.813,.244,material('render',lime))
  smoke.box(0,8.698,-.094,smoke.w,.106,.417,trim)
  yorkEnd()
}

function yorkEnd(){
  // Upper walls from the westward view at 1313.02. Four segmental
  // heads in a single run, then the low bow next to the pub. The
  // split at 14/15 and retention of the bow in 1900 are estimates.
  const narrow=northPlot([1293.24,494.812],[1297.612,495.357],8.55,8.812,2.342,lime,halfSource)
  counter(narrow,{name:'W. J. FREEBORN',trade:'butcher',colour:'#3f392e',hand:-1,lights:2,fan:.34})
  for(const y of [4.831,7.314])for(const k of sides)window(narrow,k*.642,y,.998,1.783)
  for(const y of [3.319,6.12])narrow.box(0,y,.029,narrow.w,.095,.149,trim)
  const fruit=northPlot([1297.612,495.357],[1305.88,496.67],8.51,9.781,2.411,brick,halfSource)
  counter(fruit,{name:'E. UNDERHILL',trade:'grocer',colour:green,head:2.946,paired:true,leaf:1.323,
    entry:.616,lights:[3,2],blind:'stripe',base:.423})
  for(const k of sides){
    for(let i=0;i<19;i++)fruit.box(k*(fruit.w/2-.158),3.62+i*.319,.06,i%2?.319:.441,.307,.153,trim)
    for(const x of [k*1.057,k*3.014])for(const y of [4.953,7.943]){
      window(fruit,x,y,1.126,1.939)
      for(const u of sides)fruit.box(x+u*.632,y,.016,.125,2.101,.161,trim)
      arch(fruit,x,y+.951,.626,.091,.053,.123,trim)
    }
  }
  for(const y of [6.413,9.5])fruit.box(0,y,.044,fruit.w,.164,.214,trim)
  const bow=northPlot([1305.88,496.67],[1310.85,497.78],7.92,6.96,3.162,brick,halfSource,{style:'bow'})
  counter(bow,{name:'R. J. GRUBB',trade:'corn',colour:blue,lights:3,hand:-1,base:.474,fan:.479,head:2.696})
  bow.bay({id:'stone-bow',width:3.594,frontWidth:1.925,projection:.424,lights:2,y:4.645,
    height:1.755,base:3.429,top:5.726,trim:ink,surround:material('ashlar','#b9a37d'),
    support:{strips:[[[3.198,.734,.31],[3.276,.834,.625],[3.309,.927,.772],[3.429,1,1]]]}})
  const pub=northPlot([1310.85,497.78],[1316.67,498.76],7.31,8.879,2.22,pale,halfSource,{style:'parapet',frontDepth:3.183})
  halfMoon(pub)
  for(const k of sides)window(pub,k*.557,4.866,1.02,1.591,2,2,ink)
  hood(pub,0,5.721,2.346,ink)
  window(pub,0,7.446,1.27,1.687,3,4,ink)
  pub.box(0,9.199,-.122,pub.w,.674,.25,material('render',pale))
  hood(pub,0,8.658,pub.w-.303,trim)
  pub.box(0,9.568,-.096,pub.w,.096,.32,slate)
  const porter=northPlot([1316.67,498.76],[1320.97,499.406],6.823,8.844,2.373,stock,halfSource,{ends:[1]})
  counter(porter,{name:'H. PORTER',trade:'pork',colour:'#523e32',lights:4,splay:.068,stile:.137,fan:.548,
    projection:.14,base:.907,leaf:.896,bracket:false})
  for(const y of [4.768,7.418]){
    window(porter,0,y,1.219,1.673,3,4)
    brickHead(porter,0,y+.837,1.219)
  }
}

// The passage to the river separates the two shops with paired oriels
// from the two with full-height bays. At no.36 the fascia also covers
// the upper house door. The two end houses either side of the lane
// are deliberately different in height, material and number of lights.
function pensonsGardens(){
  function paired(from,to,k){
    const e=k?9.563:9.371
    const f=northPlot(from,to,9.358,e,2.679,brick,gardensSource,{ends:k?[1]:[]})
    const trim=k?'#393c32':'#303345',side=1.075*(k?1:-1)
    counter(f,{x:-side/2,width:f.w-1.075,name:'KEMP & CO.',trade:'cloth',colour:trim,
      lights:[2,2],base:k?.651:.454,splay:.351,leaf:1.117,head:2.812,bracket:false})
    const u=Math.sign(side)*(f.w-1.075)/2
    f.door({id:'house',x:u,width:.831,sill:gradedSill(f,u,.831),height:2.28,
      fanlight:'square',fanHeight:.384,paint:trim})
    for(const j of sides){
      const x=j*f.w*.255
      f.bay({id:'oriel-'+j,x,width:2.11,frontWidth:1.255,projection:.677,lights:1,columns:k?1:2,
        base:3.331,top:6.126,trim,surround:material('paint',trim),
        tiers:[{y:k?4.965:4.733,height:k?1.852:2.074}],
        roof:{ridge:[[0,6.36,0]],colour:slate,out:.081,thickness:.049}})
      for(let i=-4;i<=4;i++)f.box(x+.145*i,6.042,.682,.086,.091,.068,trim)
      if(k)for(const i of [-1,0,1]){
        f.box(x+.372*i,3.688,.679,.335,.451,.035,cream)
        f.box(x+.372*i,3.688,.698,.267,.391,.016,trim)
      }
    }
    for(const y of [6.527,e-.339])f.box(0,y,.031,f.w,.082,.129,lime)
    for(const x of k?[-2.068,-1.014,1.014,2.068]:[-1.847,0,1.847]){
      window(f,x,7.935,k?.876:1.025,1.632)
      for(const j of sides)f.box(x+j*(k?.483:.564),7.935,.018,.094,1.709,.102,lime)
      hood(f,x,8.751,k?.879:1.029,lime)
    }
    pipe(f,(k?-1:1)*(f.w/2-.061),e-.152)
  }
  paired([1402.18,499.901],[1408.16,497.978],false)
  paired([1408.16,497.978],[1414.17,495.76],true)

  function upper(from,to,first){
    const f=northPlot(from,to,9.22,9.127,2.996,brick,gardensSource,{style:first?'gable':'parapet'})
    const width=first?3.144:2.479,x=first?-.16:.253,span=first?1.784:1.054
    counter(f,{name:first?'W. SLAUGHTER':'T. HELLEN',trade:first?'grocer':'butcher',
      colour:first?green:ink,lights:[2,2],head:2.763,fan:first?0:.374,base:first?.622:.784})
    f.bay({id:'upper',x,width,frontWidth:span,projection:.765,base:3.231,top:8.886,lights:1,
      columns:2,trim:cream,surround:material('paint',cream),
      tiers:[{y:4.604,height:2.134},{y:7.69,height:1.908}],
      roof:{ridge:[[0,9.263,0]],colour:slate,out:.078,thickness:.046}})
    for(const j of [-1,0,1]){
      f.box(x+j*span*.31,6.211,.777,.287*span,.744,.032,cream)
      f.box(x+j*span*.31,6.211,.798,.245*span,.662,.021,lime)
    }
    if(!first)f.box(0,9.061,.021,f.w,.228,.216,trim)
  }
  upper([1431.32,490.79],[1437.75,489.7],true)
  upper([1437.75,489.7],[1442.94,488.74],false)
}

// From Caroline Street. No.53's five arched plates include a pair
// at either side of the recessed door. No.55 projects above the lower
// parapets on both sides. The white heads of the sashes diminish with
// each storey. Kelly 1895 and 1903 give Alfred Judd at the Royal Oak.
function caroline(){
  const house=(from,to,d,e,r,c,options)=>northPlot(from,to,d,e,r,c,gardensSource,options)
  const baker=house([1484.52,479.02],[1488.85,478.07],8.648,7.625,2.416,wash,{style:'gable',ends:[-1]})
  counter(baker,{name:'H. CHAPMAN',trade:'bread',colour:ink,blind:true,hand:1,head:2.613,lights:2})
  for(const k of sides)window(baker,k*.544,4.874,.966,1.647,2,4)
  const post=house([1488.85,478.07],[1494.56,476.61],9.271,8.37,2.33,brick,{style:'parapet'})
  counter(post,{name:'POST & TELEGRAPH OFFICE',trade:'post',colour:ink,lights:[2,2],splay:.078,
    leaf:1.009,head:2.863,arch:'round',bracket:false,stile:.147,base:.574,setback:.714})
  post.bay({id:'square-bay',x:0,width:2.224,projection:.653,base:3.371,top:5.64,lights:1,aperture:1.069,
    columns:3,rows:6,trim:ink,surround:material('wood','#57372c'),
    tiers:[{y:4.493,height:1.984}],roof:{ridge:[[0,6.034,0]],colour:slate,out:.105,thickness:.058}})
  for(const k of sides){
    for(let j=0;j<14;j++)post.box(k*.827,3.453+j*.156,.658,.503,.152,.023,'#5c372d')
    window(post,k*1.194,7.232,.973,1.217,3,4)
  }
  const boots=house([1494.56,476.61],[1500.37,475.23],9.361,8.78,2.25,stock,{style:'parapet'})
  counter(boots,{x:.601,width:boots.w-1.202,name:'W. MATHEWS',trade:'boots',colour:green,
    hand:-1,lights:2,base:.425,head:2.634,projection:.189})
  const u=-boots.w/2+.601
  boots.door({id:'house',x:u,sill:gradedSill(boots,u,.917),width:.917,height:2.234,fanHeight:.329,fanlight:'square',paint:green})
  for(const y of [4.66,7.42])window(boots,-.693,y,1.304,y<5?1.82:1.366,3,6)
  const oak=house([1500.37,475.23],[1506.16,473.94],9.168,11.421,2.11,brick,{style:'parapet',frontDepth:3.123})
  royalOak(oak)
  for(const [y,h] of [[4.89,1.924],[7.725,1.637],[10.281,1.266]]){
    window(oak,-.077,y,1.318,h,3,6)
    for(let j=0;j<4;j++)oak.box(-.077,y+h/2+.034+j*.067,.013,1.339+.09*j,.066,.128,cream)
  }
  const kirby=house([1506.16,473.94],[1512.7,472.01],9.328,8.543,2.577,brick)
  counter(kirby,{name:'J. KIRBY',trade:'boots',colour:ink,hand:-1,base:.659,head:2.523,fan:.32,lights:3})
  kirby.bay({id:'upper',x:.394,width:3.566,frontWidth:2.264,projection:.742,base:3.079,top:6.144,lights:2,
    columns:2,trim:cream,surround:material('paint',cream),tiers:[{y:4.584,height:2.042}]})
  window(kirby,.394,7.36,2.103,1.256,3,2)
}

function highStreet(){
  // York Place to Caroline Street. Party walls fan out around the bend.
  function row(start,lots){
    for(const [x,z,d,e,r,c,n,label,kind,paint,style,side] of lots){
      const f=northPlot(start,[x,z],d,e,r,c,gardensSource,{style})
      const storeys=e>7.68?2:1,step=(e-3.48)/storeys
      for(let i=0;i<n;i++)for(let j=0;j<storeys;j++){
        const u=f.w*((i+.5)/n-.5),y=3.48+step*(j+.479)
        const width=Math.min(1.272,f.w/n*.589),height=Math.min(step*.655,j?1.419:1.826)
        window(f,u,y,width,height,2,j?2:4)
        if(c===brick||c===stock||c===straw)brickHead(f,u,y+height/2,width)
      }
      if(label===undefined){
        const u=f.w/2-.914
        f.door({id:'door',x:u,sill:gradedSill(f,u,1.02),width:1.02,height:2.105,
          fanlight:'square',fanHeight:.344,paint})
        window(f,-.732,1.459,1.548,1.687,3,4)
      }else{
        const wide=f.w>6.02,produce=kind==='fruit',lit=kind==='papers'||kind==='herbs'
        const meat=kind==='butcher'||kind==='pork',bar=kind==='beer'
        const trade=kind==='herbs'?'drugs':kind==='papers'?'paper':kind
        const order=kind==='cloth'&&paint===ink
        counter(f,{name:label,trade,colour:paint,hand:wide?0:side??-1,entry:wide?(side??-1)*.314:0,
          projection:produce?.359:lit?.31:meat?.376:bar?.142:.212,splay:wide?.389:f.w<3.78?.089:.223,
          head:order?2.931:e>8?2.843:2.692,base:produce?.442:bar?.814:lit?.658:meat?.793:.565,
          arch:bar||kind==='boots',fan:lit?.393:order?.419:bar?.554:kind==='cloth'?.279:0,
          leaf:wide?1.412:.992,paired:wide,blind:produce?'stripe':kind==='bread'||kind==='confectioner',
          bracket:e>7.741,lights:kind==='clock'?1:order?3:bar?2:undefined})
      }
      if(style==='band')f.box(0,3.586,.059,f.w,.158,.217,trim)
      start=[x,z]
    }
  }
  row([1326.63,500.38],[
    [1332.24,500.88,7.58,7.79,2.61,pale,2,'E. COOLE','hats',blue],
    [1340.26,501.19,8.624,8.948,2.428,straw,3,'RICHARD HATTON','cloth',ink,'band',1],
    [1346.36,501.41,9.18,8.948,2.512,straw,2,'DRAPER','cloth',ink],
    [1352.79,501.61,8.19,8.836,2.764,straw,2,'R. HATTON','cloth',ink,'',1],
    [1357.99,501.83,8.63,7.536,2.541,brick,2,undefined,'',green],
    [1363.59,501.7,7.3,7.224,2.275,wash,2,'H. GARDINER','cloth',green],
    [1369.12,501.03,8.87,8.264,2.29,pale,2,'J. BUTT','boots',ink,'',1]])
  row([1374.84,503.97],[
    [1379.36,504.272,10.51,7.79,2.345,lime,1,'R. HOW  ·  CHEMIST','herbs',blue],
    [1383.51,504.55,9.987,8.057,2.88,lime,1,'J. KEMPSON','fruit',green,'gable',1]])
  // Burton Ale Stores (1883 Drink Map). The four upper sashes and
  // two side doors survive. Sherratt at 30 and Webb at 39 in the
  // 1903 beer retailers list. No later mural or bar extension.
  const ale=northPlot([1383.51,504.55],[1394.76,502.11],9.783,9.119,2.169,brick,gardensSource,
    {party:{end:-1,along:[1379.36,504.272]}})
  counter(ale,{name:'J. H. SHERRATT',trade:'beer',width:ale.w-3.044,colour:green,head:2.931,
    leaf:1.389,paired:true,lights:[3,3],blind:true,base:.946,fan:.346,stile:.218})
  for(const k of sides){
    const x=k*(ale.w/2-.761)
    ale.door({id:'side-'+k,x,width:1.055,height:2.24,sill:gradedSill(ale,x,1.055),
      paint:green,fanlight:'square',fanHeight:.45})
    arch(ale,x,2.738,.617,.425,.111,.182,trim)
    for(const u of [1.384,4.191])for(const y of [4.938,7.724])window(ale,u*k,y,1.266,1.806,3,4)
  }
  ale.box(0,9.358,-.177,ale.w,.524,.355,material('brick',brick))
  ale.box(0,9.647,-.157,ale.w,.108,.459,trim)
  row([1394.76,502.11],[
    [1398.09,501.116,9.51,8.153,2.37,stock,1,'E. ENGLISH','papers',red],
    [1402.18,499.901,10.886,9.425,2.729,brick,1,'L. CROOK','chair',ink,'gable']])
  pensonsGardens()
  row([1418.94,492.63],[
    [1425.73,491.71,9.223,8.492,2.342,brick,2,'P. WEBB','beer',red,'',1],
    [1431.32,490.79,9.373,8.528,2.331,pale,2,'W. J. KEMPSON','fruit',blue]])
  row([1442.94,488.74],[
    [1446.32,487.97,9.244,8.932,2.424,lime,1,'F. WILSON','barber',green],
    [1449.47,487.28,9.27,8.72,2.41,pale,1,'KEMP & CO.','cloth',green],
    [1453.03,486.58,8.779,8.766,2.16,wash,1,'TIMBS & SON','butcher',ink],
    [1456.57,485.84,8.655,8.468,2.198,brick,1,'D. PETHER','pork',red],
    [1460.63,485.02,8.645,8.43,2.147,lime,1,'W. VENABLES','cloth',blue],
    [1464.17,484.27,7.739,8.541,2.274,pale,1,'L. WITHERS','beer',red],
    [1468.09,483.46,8.135,8.421,2.198,wash,1,'G. HEELEY','clock',ink],
    [1472.14,482.58,8.126,8.383,2.214,pale,1,'T. HOUNSLOW','grocer',green,'',1],
    [1476.06,481.63,8.1,8.492,2.218,brick,1,undefined,'',green]])
  caroline()
  row([1544.47,463.48],[
    [1550.76,461.84,8.48,8.524,2.233,stock,2,'H. SMITH','chair',green],
    [1556.62,460.21,8.514,8.341,2.517,brick,2,'D. DAVIDSON','grocer',ink],
    [1564.74,457.78,9.01,8.724,2.677,lime,3,'E. HARBRIDGE','confectioner',blue]])
}

// Moore's Mission Room, girls' school above it, and the earlier club on
// Boulter Street. The 1892 account gives a 15 ft clear hall. The listing
// records the continuous stone head and the three arched classroom lights.
function parish(){
  const hall=run(1512.7,472.01,1526.27,468.71),w=hall.w,d=19.76,h=8.947
  hall.box(0,h/2-.68,-d/2,w,h+1.36,d,brick)
  hall.block(0,-d/2,w,d)
  pitch(face(hall,0,-d/2,pi/2),0,h,0,d,w,4.47,tile,brick)
  for(const k of sides){
    hall.beam(k*w*.514,h,.129,0,h+4.562,.129,.281,trim)
    hall.box(k*(w/2-.392),4.182,.183,.715,9.31,.778,brick)
    for(const y of [.56,4.895,8.622])hall.box(k*(w/2-.392),y,.209,.871,.255,.91,trim)
    opening(hall,k*4.184,2.979,3.118,2.827,3,1)
    hall.box(k*2.604,3.513,.235,.287,2.05,.417,trim)
    hall.beam(k*2.604,2.549,.201,k*2.604,4.53,.538,.175,trim)
  }
  const oak='#362721'
  hall.box(0,1.067,.116,2.36,2.37,.161,oak)
  hall.ball(0,2.138,.146,1.179,.693,.098,oak)
  for(const k of sides){
    hall.box(k*1.323,.936,.203,.28,2.439,.36,trim)
    hall.box(k*1.323,1.269,.233,.431,.196,.421,trim)
    hall.box(k*.572,1.013,.211,1.075,2.064,.078,'#402f24')
    hall.ball(k*.152,1.103,.282,.047,.047,.052,gilt)
  }
  arch(hall,0,2.111,1.31,.847,.23,.271,trim)
  opening(hall,0,3.813,4.591,1.201,5,0)
  hall.box(0,4.647,.198,w-.619,.239,.464,trim)
  function tracery(x,y,d){
    for(const k of sides){
      hall.beam(x+k*d,y,.244,x+k*d*.743,y+.291,.244,.089,trim)
      hall.beam(x+k*d*.743,y+.291,.244,x,y+.512,.244,.089,trim)
    }
  }
  for(const side of sides)for(const j of [-1,0,1])tracery(side*4.184+j*1.039,3.826,.489)
  for(const k of [-1,0,1]){
    const x=k*3.565,y=8.142
    hall.ball(x,y,.086,1.614,.756,.082,'#404648')
    hall.box(x,7.095,.112,3.226,2.146,.091,'#404648')
    for(const side of sides){
      hall.box(x+side*1.685,7.097,.173,.203,2.181,.291,trim)
      hall.box(x+side*.535,7.288,.18,.115,2.55,.182,trim)
    }
    arch(hall,x,y,1.691,.792,.188,.205,trim)
    for(const j of [-1,0,1])tracery(x+j*1.071,j?7.978:8.211,.492)
    hall.box(x,7.247,.19,3.246,.077,.155,cream)
    hall.box(x,5.95,.193,3.555,.167,.316,trim)
  }
  hall.box(0,11.269,.073,.573,.605,.183,trim)
  hall.box(0,11.269,.171,.318,.389,.047,iron)
  const end=face(hall,-w/2,-d/2,-pi/2)
  for(let i=-2;i<=2;i++){
    const x=i*3.61
    for(const y of [2.652,6.884])opening(end,x,y,2.198,2.571,3,1)
    end.box(x+1.794,4.19,.078,.36,9.211,.47,brick)
  }
  const from=[1526.27,468.71],to=[1535.88,465.15]
  const coffee=run(...from,...to)
  // The older club has the shorter back wall. Keep the school square
  // to its own gable as far as the playground.
  splayedShop({id:'plain/victoria-coffee-house',from,to,period:1900,depth:10.34,eaves:7.24,
    wall:material('brick',brick),roof:{kind:'pitched',rise:3.671,cover:tile},
    source:'OS 25-inch east and Oxford History, St Clement’s parish buildings and club house.',
    inferred:'Roof pitch, western party return, paint and rear openings.'},coffee,{end:-1,along:[1512.7,472.01]})
  coffee.box(0,1.29,.113,coffee.w-.117,4.27,.306,green)
  for(const k of sides)opening(face(coffee,0,.179),k*2.71,1.686,3.12,2.512,3,1)
  door(coffee,0,1.578,2.854,green)
  coffee.sign('VICTORIA  COFFEE  HOUSE',0,3.441,.389,coffee.w-.365,.672,green,gilt)
  for(const y of [3.907,6.688])coffee.box(0,y,.166,coffee.w,.225,.339,trim)
  for(let k=-1;k<=1;k++){
    const x=k*3.026
    opening(coffee,x,5.316,2.078,2.018,2,1,cream)
    for(const side of sides)coffee.box(x+side*.52,5.316,.182,.042,2.018,.066,cream)
    for(const j of [-2,-1,1,2])coffee.box(x,5.316+j*.335,.194,2.078,.034,.055,cream)
  }
  const dormer=face(coffee,0,-1.256,pi/2)
  dormer.box(0,7.664,0,2.837,1.991,2.926,brick)
  pitch(dormer,0,8.661,0,3.027,3.144,1.379,tile,brick)
  opening(face(coffee,0,.191),0,7.911,2.293,1.251,4,2,cream)
  stack(coffee,-3.794,10.831,-4.66,4,brick)
  const flank=face(coffee,coffee.w/2,-5.17,pi/2)
  for(let j=-1;j<=1;j++)for(const y of [1.975,5.491])opening(flank,j*3.131,y,1.981,2.019,3,1)
  for(let j=0;j<13;j++)flank.box(0,7.299+j*.241,.112,10.24-j*.674,.252,.184,j%2?tile:'#914f3a')
  opening(face(flank,0,.171),0,8.334,2.684,1.533,3,1)
}

// Long workshops and small yards follow the plot lines down to the river.
// Keep the two stepped rows of York Place distinct from the main street.
function riverside(s){
  const returns=[
    [1239.25,462.9,1242.17,466.01,5.86,5.88],[1249.23,462.28,1252.17,465.35,4.43,5.74],
    [1251.9,472.69,1256.72,474.75,5.834,5.71],[1258.22,467.64,1262.21,466.36,9.602,4.21],
    [1255.287,458.497,1259.277,457.217,8.984,5.78],[1276.41,479.44,1278.57,479.22,12.19,6.14],
    [1279.54,482.99,1283.68,482.43,24.23,4.92],[1285.31,484.97,1290.28,484.47,16.01,5.22],
    [1291.84,485.73,1295.05,485.46,7.06,4.04],[1295.67,488.07,1300.75,487.57,18.27,5.84],
    [1301.58,470.66,1305.16,470.01,26.49,5.566],[1292.61,439.12,1299.86,437.41,8.58,4.71],
    [1309.03,453.82,1313.91,452.92,22.41,5.18],[1339.67,491.34,1343.12,490.96,8.96,4.61],
    [1354.26,492.17,1359.39,492.03,10.57,5.87],[1362.47,493.59,1366.48,493.06,14.23,5.76],
    [1357.42,445.26,1367.21,445.13,17.96,4.81]]
  for(const [i,[x,z,X,Z,d,h]] of returns.entries()){
    const f=run(x,z,X,Z)
    const rear=shell(f,d,h,Math.min(2.366,d*.29),i%2?stock:brick,i%3?slate:tile)
    // The two sheds beside the grocer share an end wall. Only their
    // courtyard and riverside faces have doors.
    const entry=i===3?f:rear
    door(entry,0,1.25,2.165,green)
    if(h>4.4)sash(entry,0,h-1.2,1.085,1.292)
    for(const j of sides){
      const wing=face(f,j*f.w/2,-d/2,j*pi/2)
      const n=Math.floor(d/3.86)
      for(let k=0;k<n;k++)sash(wing,d*((k+.5)/n-.5),h-1.35,1.077,1.275)
    }
  }
  yorkPlace()
  for(const p of [[1221.7,454.03,1234.15,472.96],[1234.15,472.96,1243.44,451.21],
    [1256.82,475.69,1248.24,444.31],[1269.19,478.03,1257.78,440.37],[1279.29,457.17,1273,437.9],
    [1291.46,477.83,1283.4,436.5],[1328.85,493.65,1326.61,461.1],[1349.89,492.7,1347.47,455.74]])
    wall(...p,1.523,'#ac9271')
  for(const [x,z,h] of [[1215,452,12],[1227,449,13],[1234,447,11.9],[1251,438.1,13.5],
    [1265.5,434.2,12],[1283,432.3,9.5],[1291.1,430.6,14],[1301.6,427.6,11],[1310,425.5,12.3],
    [1316.8,424.6,10],[1330,420.4,12.7],[1343,418.9,9.5],[1359.7,418.2,13.9],
    [1245.5,460.4,7.5],[1284,446,6.3],[1321,470,7.2],[1345,466,8.4],[1365,467,9.4]])
    tree(s,...world(x,z),h)
}
export function plainNorth(s){
  oldBurialGround(s)
  bend()
  highStreet()
  parish()
  riverside(s)
}
