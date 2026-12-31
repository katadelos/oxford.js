import {facade,facingDepth} from '../../core/facade.js'
import {ivy} from '../../landscape/shoots.js'
import {spray,trailing} from '../../architecture/beddingPlants.js'
import {lobby,light,ledge,putty,fillet,gutter,cornice} from '../../union/streetFabric.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {building} from '../../architecture/building.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {streetHouse,sash,slateRoof,storeyLight,residence} from '../../architecture/streetHouse.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {crossGable} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {arch,brick,face,run,cream,iron,oak,pediment,pi,sides,stack,stone,trim} from '../../architecture/range.js'
import {roadster} from '../central/cornmarketHead.js'

// West side, 1899. Oxford History, St Giles west tour, occupancy tables
// for 57–59, 60–61, 62–64, 65–67 and 68–74. Use Minn's later views for
// the fabric before clearance, not for the lettering or the occupants.
// Survey points run southwards, hence the reversal at each front.
const plaster=material('render','#ded4bc'),buff=material('ashlar','#c5b396')
const brown=material('brick','#955d47'),green='#273e34',wine='#68382e'
const small={...sash,lights:2,rows:2}
function plot(number,to,from,depth,eaves,rise,wall,source){
  return {id:'st-giles/'+number,period:1899,from,to,depth,eaves,wall,frontDepth:.793,rearDepth:.483,
    roof:{...slateRoof,rise,chimney:brick,parapet:false},
    source:'Oxford History, St Giles west tour. '+source,
    inferred:'Lost party divisions, vertical scale, returns, backs, colours, shop lettering and stock.'}
}

function entry(f,x,id='door'){
  lobby(f,x,1.066,2.28,{id,step:.156,setback:.318,fan:.449,paint:green})
  pavedApron(f,x-.717,0,1.434,.48,2,1,.099,.061)
}

function rails(f,a,b,z,y=0){
  const g=placed(f,0,0,0,y),bar={ornament:iron}
  const w=b-a,n=Math.ceil(w/.176)
  for(const y of [.23,.97])g.box((a+b)/2,y,z,w,.051,.054,iron)
  for(let i=0;i<=n;i++){
    const x=a+i*w/n
    g.box(x,.57,z,.026,1.07,.027,bar)
    for(const h of [.274,.929,1.026])g.box(x,h,z,.049,.024,.047,bar)
    g.cyl(x,1.092,z,.004,.036,.112,bar,6)
    if(i%6===0&&i&&i!==n){
      g.box(x,.592,z,.053,1.173,.053,bar)
      g.ball(x,1.183,z,.051,.054,.051,bar)
    }
  }
  if(!y){
    g.box((a+b)/2,.003,z,w,.189,.19,buff)
    g.box((a+b)/2,.105,z,w+.029,.044,.237,stone)
  }
  for(const x of [a,b]){
    g.box(x,.58,z,.079,1.16,.079,iron)
    g.ball(x,1.19,z,.062,.065,.062,iron)
    for(const y of [.23,.97])g.box(x,y,z/2,.05,.05,z,iron)
  }
  if(!y)f.obstacle((a+b)/2,z/2,w,z)
}

// Minn POX0108696 and POX0108709, opposite diagonals. At 57 the
// long, almost blank return has a high light. Next door the upper
// floor overhangs BOTH doors, and three gables span the two houses.
function chapelSite(){
  const corner=[161.39,-210.82],joint=[163.93,-202.78],end=[167.93,-189.49]
  const shop=plot(57,corner,joint,12.12,10.41,3.23,brown,'Minn POX0108696, April 1912, POX0108709, July 1911.')
  const frame=run(...shop.from,...shop.to),{depth,eaves}=shop
  const cornerModel=building(frame,{...shop,width:frame.w,base:-1.42,roof:{...shop.roof,kind:'hipped'}})
  frame.cut=facade(frame,frame.w,eaves,-1.42,brown,shop.frontDepth)
  const f=cornerModel.elevation('front',frame)
  f.facing={depth:shop.frontDepth,left:0,right:0}
  const rear=cornerModel.elevation('yard',face(frame,0,-depth,pi),{skin:true})
  const side=cornerModel.elevation('pusey-street',face(frame,frame.w/2,-depth/2,pi/2),{width:depth,skin:true})
  f.box(-facingDepth/2,eaves/2-.71,-(depth+shop.frontDepth-facingDepth)/2,
    frame.w-facingDepth,eaves+1.42,depth-shop.frontDepth-facingDepth,brown)
  f.block(0,-depth/2,f.w,depth)
  f.box(0,eaves-.12,-depth/2,f.w+.18,.21,depth+.16,trim)
  f.gable(0,eaves,-depth+.09,.18,shop.roof.rise,f.w,brown,pi/2)
  roofPlanes(frame,{wings:[{width:depth+.14,depth:f.w+.16,z:-depth/2,y:eaves+.09,
    rise:shop.roof.rise,yaw:pi/2,hip:[3.95,0]}],colour:'#545457',thickness:.13})
  // The corner hips back over the shop. A little flat-topped dormer
  // faces each street in Minn's reverse view.
  for(const [id,plane] of [['street',face(f,.78,-.72)],['return',face(side,-2.43,-.72)]]){
    const d=projection(cornerModel,id+'-dormer',plane,{base:10.83,top:12.37,width:1.67,depth:2.07,wall:plaster})
    d.opening({...small,id:'attic',x:0,y:11.57,width:1.26,height:1.23})
    d.box(0,12.43,-1.04,1.89,.118,2.44,'#545457')
  }
  recessedShop(f,{id:'studio',x:.94,width:f.w-1.88,setback:.469,
    shop:{name:'W. FORSHAW',trade:'photographs',entry:1,return:'splay',tint:oak}})
  entry(f,-f.w/2+.94)
  for(const [i,x] of [-2.65,0,2.65].entries()){
    for(const [j,y] of [5.33,8.56].entries()){
      const width=i?1.71:1.17
      light(f,'room-'+j+'-'+i,x,y,width,2.21,2,'sash',2,putty,{blind:j?.21:.347,lift:i===1?.212:0})
      f.box(x,y+1.23,.056,width+.34,.196,.237,stone)
      rear.opening({...sash,id:'yard-'+j+'-'+i,x,y,width:1.23,height:1.89})
    }
  }
  for(const k of sides)for(let i=0;i<29;i++)
    f.box(k*(f.w/2-.16),.21+i*.351,.047,i%2?.49:.31,.319,.134,stone)
  for(const y of [6.92,10.25])f.box(0,y,.077,f.w,.157,.29,trim)
  side.opening({...sash,id:'stair',x:1,y:7.34,width:.94,height:2.29})
  for(let i=0;i<3;i++)side.opening({...small,id:'office-'+i,x:.1+i*1.46,y:1.94,width:.89,height:1.46})
  side.box(0,6.92,.05,side.w,.157,.203,trim)
  f.box(3.17,11.41,-6.06,1.722,2.29,.736,brick)
  stack(f,3.17,13.77,-6.06,4)
  const pair=plot('58-59',joint,end,11,8.55,2.96,plaster,'Minn POX0108696, POX0108709. Three gables over two entrances.')
  const {front:g,model,rear:court}=streetRange(pair)
  const w=g.w,d=w/3
  for(const k of sides){
    for(const [level,y] of [1.68,4.57,7.16].entries()){
      court.opening({...sash,id:'back-'+k+'-'+level,x:k*d,y,width:1.13,height:level===2?1.31:1.62})
    }
    entry(g,k*.79,k<0?'south':'north')
    light(g,'parlour-'+k,k*d,1.83,2.57,1.89,4,'casement',4,putty,{drape:'#b7a883'})
    rails(g,k<0?-w/2+.14:1.63,k<0?-1.63:w/2-.14,1.03)
    stack(g,k*(w/2-.9),11.52,-5.5,3)
  }
  for(const [y,width] of [[2.94,4.17],[3.11,4.66]])g.box(0,y,.39,width,.158,.91,cream)
  const upper=model.elevation('jetty',face(g,0,.32),{base:5.86,top:8.55,skin:true})
  for(let i=-1;i<=1;i++){
    const x=i*d
    light(g,'first-'+i,x,4.54,1.7,1.81,3,'casement',4,putty,{leaded:true})
    light(upper,'top-'+i,x,7.12,1.57,1.51,3,'casement',4,putty,{leaded:true})
    for(const k of sides){
      const u=x+k*d/2
      g.beam(u,8.564,.401,x,10.831,.401,.096,oak)
      g.beam(u,8.591,.442,x,10.855,.442,.041,cream)
    }
    for(let j=-2;j<=2;j++){
      const u=x+j*d/5
      g.box(u,5.716,.176,.106,.162,.437,oak)
      g.beam(u,5.472,.015,u,5.693,.314,.073,oak)
    }
    crossGable(g,'gable-'+i,{x,width:d,eaves:8.55,rise:2.24,depth:4.31,wall:plaster,cover:'#755548',z:.33,coping:oak})
  }
  for(const k of sides)g.box(k*(w/2-.051),7.19,.12,.102,2.72,.25,plaster)
  g.box(0,5.83,.163,w,.16,.457,oak)
  ledge(g,0,5.862,w,fillet,.327)
  ivy(g,[[-w/2+.327,2.38,.042,.373,2.48],[-w/2+.781,3.091,.056,.64,.982],
    [-d,3.111,.031,1.641,.554],[-d-1.132,4.412,.026,.427,1.192]])
}

// Minn POX0108671 and 672, May 1911. The roof pediment belongs
// to No. 60. The two-storey glazed projection links it visually to
// the much plainer four-window parapeted house at the south end.
function pusey(){
  const north=[167.93,-189.49],split=[170.71,-180.63],south=[173.797,-170.78]
  const source='Minn POX0108671 & POX0108672, May 1911. Before the 1918 rebuilding.'
  const a=plot(60,north,split,12.26,9.74,3.04,buff,source)
  const {front:f}=streetHouse({...a,bays:5,storeys:[{...sash,width:1.11,height:2.01},{...sash,width:1.02,height:1.48}],
    rooms:{bays:5,entrance:2},cornice:true,hoods:true})
  for(const k of sides)f.box(k*.813,1.63,.19,.218,3.17,.352,trim)
  pediment(f,0,3.16,2.04,.54)
  pediment(f,0,9.82,5.46,1.62,buff)
  f.cyl(0,10.47,.25,.314,.314,.12,stone,24,0,pi/2)
  f.cyl(0,10.47,.32,.231,.231,.055,'#695d50',24,0,pi/2)
  const b=plot(61,split,south,12.26,9.79,3.15,brown,source)
  const {front:g,rear}=streetRange(b)
  const x=g.w/2-1.84
  lobby(g,x,2.28,2.34,{step:.141,id:'library',paired:true,fan:.44,setback:.49,paint:oak})
  pavedApron(g,x-1.317,0,2.634,.681,3,1,.091,.044)
  g.bay({id:'library-oriel',x,width:3.5,frontWidth:2.56,projection:.71,lights:3,returnLights:0,
    columns:2,rows:4,base:3.07,top:10.77,surround:buff,courses:[3.53,6.71,10.67],brackets:true,
    tiers:[{y:5.19,height:2.34},{y:8.69,height:3.07}]})
  roofPlanes(g,{wings:[{x,z:-1.18,y:10.81,width:3.85,depth:4.07,rise:1.22,hip:1.925}],thickness:.12})
  stack(g,-g.w/2+.65,13,-6.13,3)
  const w=g.w-3.72,u=i=>-g.w/2+(i+.5)*w/4
  entry(g,u(0))
  for(let i=0;i<4;i++)for(const [j,y] of [1.86,5.12,8.25].entries()){
    if(i%2===0)rear.opening({...sash,id:'rear-'+i+'-'+j,x:-u(i),y,width:1.09,height:j===2?1.38:1.61})
    if(!i&&!j)continue
    light(g,'library-'+i+'-'+j,u(i),y,1.122,j===2?1.44:2.01,3,'sash',4,putty,{blind:j?.183:0})
  }
  for(const [j,y] of [4.36,7.63].entries())rear.opening({...sash,id:'stairs-'+j,x:-x,y,width:1.38,height:2.16})
  entry(rear,-x,'garden')
  rails(g,u(1)-.777,u(3)+.778,.86)
  // Minn POX0108671. Two strong shoots run up the sides of the bay.
  // The shorter trails lie on the projecting string and hang over it.
  const shoots=[]
  for(let i=0;i<4;i++){
    const a=u(i)
    shoots.push([a,3.471,.168,.964,.522],[a+.731,4.331,.046,.261,1.148],
      [a-.483,3.171,.054,.321,.561],[a+.187,3.786,.091,.621,.532])
  }
  for(const k of sides)shoots.push([x+k*1.666,3.563,.148,.243,2.861],
    [x+k*1.524,5.966,.436,.277,1.678],[x+k*1.283,6.739,.741,.464,.317])
  ivy(g,shoots)
  // POX0108692 exposes a full return against a timber gate and
  // ball-capped pier. Width of this separation estimated from the front.
  const gate=run(174.44,-168.73,...south)
  const r=gate.w/2
  for(const k of sides){
    gate.box(k*(r-.199),1.026,0,.417,2.66,.544,buff)
    gate.box(k*(r-.199),2.333,0,.534,.174,.634,trim)
    gate.box(k*(r-.199),2.487,0,.342,.143,.374,stone)
    gate.ball(k*(r-.199),2.768,0,.236,.236,.236,buff)
  }
  const width=gate.w-.817
  for(let i=0;i<10;i++)gate.box((i-4.5)*width/10,.863,0,width/10-.005,2.371,.067,oak)
  for(const y of [.339,1.759]){
    gate.box(0,y,-.074,width,.133,.089,oak)
    gate.box(-width*.223,y,.042,width*.56,.066,.023,iron)
    for(let i=0;i<4;i++)gate.cyl(-width*.413+i*.144,y,.064,.014,.014,.013,iron,8,0,pi/2)
  }
  gate.box(0,2.079,0,width,.072,.168,oak)
  gate.obstacle(0,0,gate.w,.541)
  for(const [y,h,d] of [[3.46,.135,.25],[6.72,.16,.28],[9.65,.15,.48],[10.08,.76,.29],[10.5,.12,.39]])
    g.box(-1.86,y,.035,w,h,d,y===10.08?buff:trim)
}

// POX0108692, looking south past the ball finial. Long plain heads
// on 62, then much heavier lintels, then a break down to the dormers.
function blackfriarsSite(){
  let north=[174.44,-168.73]
  for(const [number,south,depth,h,rise,wall,bays,entrance] of [
    [62,[177.48,-158.94],12.1,10.32,2.79,buff,4,3],
    [63,[181.35,-148.35],12.18,10.34,2.76,brown,3,0],
    [64,[188.33,-136.22],11.22,9.56,3.12,plaster,4,0]
  ]){
    const a=plot(number,north,south,depth,h,rise,wall,'Minn POX0108692, July 1911. Southern plot division uncertain.')
    a.roof.parapet=number!==64
    if(number===64)a.roof.dormers=[-3.34,0,3.34]
    const {front:f}=streetHouse({...a,bays,storeys:[sash,{...sash,height:1.48}],cornice:true,
      hoods:number===63,rooms:{bays,entrance}})
    const end=f.w/2-.09,gap=f.w/bays
    rails(f,entrance?-end:-end+gap,entrance?end-gap:end,.88)
    if(number===62){
      const flank=face(f,f.w/2,-depth/2,pi/2)
      for(let i=-3;i<=3;i++){
        const x=i*1.616
        ivy(flank,[[x,2.431,.038,1.028,2.539],[x-.171,6.198,.031,1.152,2.631],
          [x+.366,8.841,.052,.783,1.086]])
      }
      ivy(f,[[end-.17,3.025,.039,.283,3.126],[end-.327,7.178,.037,.464,1.614],
        [end-.711,6.311,.039,.914,.585],[end-1.382,3.433,.112,1.711,.568],
        [end-2.42,2.113,.034,.379,2.188],[end-2.559,5.196,.048,.411,1.949]])
    }
    if(number===63)for(let j=0;j<3;j++){
      const x=(j-1)*gap
      f.box(x,6.66,.106,1.79,.143,.381,stone)
      for(const k of sides)f.box(x+k*.65,6.52,.097,.156,.193,.234,stone)
    }
    if(number===64)for(let i=0;i<bays;i++){
      const x=(i-1.5)*gap
      f.box(x,4.02,.224,1.39,.157,.46,oak)
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.26,tint=j%2?'#bf5952':'#f2cca3'
        spray(f,u,4.074,.23,5*i+j,tint)
        if(j%2)trailing(f,u,4.06,.24,.442,.374,.141,tint)
      }
    }
    north=south
  }
}

// HE 1047078, Wyatt's pair. Minn POX0108693, July 1911, shows
// the short colonnettes meeting the shop heads and the iron guards.
// The division of the oriels between plots and the paint are estimates.
function wyatt(number,north,south){
  const wall=material('rubble','#bfa884'),tile=material('tile','#735049')
  const a=plot(number,north,south,12.36,10.71,3.54,wall,'Historic England 1047078. Minn POX0108693, July 1911.')
  a.roof.cover=tile
  // The end wall of 66 sets out the diagonal party line through
  // 67. Use its actual rear corner instead of splitting the turn.
  const {front:f,rear}=number===66?streetRange(a):
    mitredRange({...a,rightBoundary:[180.432202,-119.327304]})
  const hand=number===66?1:-1,x=hand*1.22,u=-hand*1.64
  const trade=number===66?{name:'T. THURLAND',trade:'drugs',tint:green}:{name:'G. WYATT & SON',trade:'iron',tint:oak}
  recessedShop(f,{id:'case',setback:.342,shop:{...trade,entry:hand,style:'stone',return:'square',lights:3}})
  const span=f.w-1.554,capital={ornament:cream}
  for(let i=0;i<=3;i++){
    const v=hand*(-f.w/2+.235+(span-.235)*i/3)
    f.cyl(v,1.79,.399,.078,.095,2.31,{ornament:'#784a40'},10)
    for(const y of [.68,2.76])f.cyl(v,y,.385,.138,.142,.19,capital,10)
    for(const k of sides){
      f.beam(v,2.71,.369,v+.253*k,2.965,.369,.127,capital)
      f.ball(v+k*.095,2.85,.381,.075,.109,.074,capital)
    }
  }
  for(const y of [3.88,7.09,10.49]){
    f.box(0,y,.066,f.w,.144,.271,trim)
    f.box(0,y+.127,.025,f.w,.094,.134,'#905744')
  }
  f.bay({id:'oriel',x,width:3.43,frontWidth:1.76,projection:.71,lights:2,rows:2,
    surround:buff,brackets:true,base:3.82,top:10.37,courses:[4.05,7.09,10.29],
    tiers:[{y:5.49,height:2.26},{y:8.86,height:1.98}]})
  const peak=[x,11.89,-.12],l=[x-1,10.44,.86],r=[x+1,10.44,.86]
  roofPlanes(f,{faces:[[[x-1.97,10.44,-.12],l,peak],[l,r,peak],[r,[x+1.97,10.44,-.12],peak]],
    colour:tile,thickness:.083})
  for(const [j,y] of [5.49,8.86].entries()){
    const h=j?1.99:2.29
    f.opening({...small,id:'arch-'+j,kind:'fan',x:u,y,width:1.31,height:h})
    arch(f,u,y+h/2-.655,.77,.758,.102,.132,capital)
    for(const k of sides)f.ball(u+k*.77,y+h/2-.68,.135,.111,.158,.113,{ornament:stone})
    f.box(u,y-h/2+.339,.184,1.44,.058,.062,iron)
    for(let i=-4;i<=4;i++)f.box(u+i*.152,y-h/2+.165,.184,.042,.336,.046,{ornament:iron})
    for(const k of sides)rear.opening({...sash,id:'rear-'+j+'-'+k,x:k*1.44,y,width:1.19,height:h-.27})
  }
  const g=crossGable(f,'dormer',{x:u,width:2.65,base:10.71,eaves:12.16,rise:1.41,depth:4.68,wall,cover:tile,z:-.26})
  for(const k of sides){
    g.opening({id:'light-'+k,kind:'fan',lights:1,rows:2,x:k*.421,y:11.76,width:.693,height:1.57})
    f.box(u+k*1.25,11.43,-1.59,.134,1.44,2.41,wall)
  }
  stack(f,hand*(f.w/2-.67),14.57,-6.18,3)
}

// The street bends away on the approach to Webb's and again near
// the last two doors. Keep the public axes. Follow the party walls
// of 64, 66 and 73 back to their yard corners and divide the shorter
// rear on its own chord. The dormers remain on the street axes.
function taper(site,bays,storeys,hoods){
  const {front:f,rear,model,ridge}=mitredRange(site)
  const {eaves:h,depth,roof}=site,step=(h-3.61)/2
  for(const [j,window] of storeys.entries()){
    const height=step*.696*(j?.844:1),y=3.61+(j+.5)*step
    for(let i=0;i<bays;i++){
      const station=(i+.5)/bays-.5
      storeyLight(f,j,i,{...window,x:station*f.w,y,width:window.width??1.314,height},hoods)
      storeyLight(rear,j,i,{...sash,x:station*rear.w,y,width:1.113,height:height*.871,lights:2})
    }
  }
  if(roof.dormers){
    const lights=roof.dormers.map(x=>streetDormer(x,site))
    roofPlanes(f,{wings:lights.map(d=>d.wing),colour:roof.cover,thickness:.082})
    lights.forEach((light,i)=>light.build(model,f,i))
  }
  stack(f,ridge[1]-.521,h+roof.rise-.278,-depth/2,3,roof.chimney)
  ledge(f,0,h-.364,f.w,cornice)
  gutter(f,h-.29)
  gutter(rear,h)
  return f
}

function shops(){
  const north=[188.33,-136.22],webb=[190.49,-129.29],party=[192.34,-122.64]
  const a=plot(65,north,webb,11.62,10.18,3.21,plaster,'Oxford History 65–67, sale particulars and commercial use. POX0108693.')
  a.roof.dormers=[-1.5,1.5]
  const webbCase=taper({...a,leftBoundary:[178.582202,-125.977304],rightBoundary:[178.605131,-130.623991]},
    3,[sash,small],true)
  recessedShop(webbCase,{id:'silver',x:.017,width:webbCase.w-.034,setback:.381,shop:{name:'F. E. WEBB',trade:'silver',entry:-1,tint:oak}})
  wyatt(66,webb,party)
  wyatt(67,party,[193.47,-116.18])

  // POX0108693 and POX0108694: broad top lights over the cycle
  // showroom, a canted bay among the narrow shops, two stacked
  // sashes on the last house before the entrance to Wyatt's Yard.
  let start=[195.46,-109.61]
  const oriel={kind:'bay',width:2.96,frontWidth:1.74,projection:.55,lights:1,columns:3,
    rows:4,brackets:true,surround:plaster}
  for(const [number,end,d,h,r,wall,bays,storeys,shop] of [
    [68,[196.73,-104.16],11.53,9.66,2.68,plaster,2,[{...sash,width:1.57},{...small,width:1.54}],
      {trade:'cycles',tint:wine,entry:1}],
    [69,[197.68,-99.52],10.41,9.57,2.77,buff,2,[small,sash],
      {name:'J. VINCENT',trade:'stationer',tint:green,entry:-1}],
    [70,[198.39,-95.37],10.59,8.92,2.12,plaster,1,[{...sash,width:1.66},sash],
      {trade:'boots',tint:oak,entry:1}],
    [71,[199.17,-91.69],9.41,8.48,2.26,brown,1,[oriel,sash],null],
    [72,[199.88,-87.85],9.83,8.49,2.34,plaster,1,[{...small,width:1.61},sash],null],
    [73,[200.46,-83.34],10.34,8.62,2.51,buff,1,[sash,{...sash,width:1.02}],
      {trade:'boots',tint:oak,entry:0}]
  ]){
    const b=plot(number,start,end,d,h,r,wall,'Minn POX0108693 and POX0108694, July 1911. Individual shop boundaries uncertain.')
    b.roof.parapet=number===69||number===73
    if(number===71)b.roof.dormers=[0]
    if(number===72){
      const front=taper({...b,leftBoundary:[189.624459,-86.531106]},bays,storeys,false)
      residence(front,{bays:2,entrance:1})
      start=end
      continue
    }
    const {front:f}=streetHouse({...b,bays,storeys,rooms:shop?null:{bays:2,entrance:0},
      cornice:true,hoods:number===69||number===73})
    const display=shop&&recessedShop(f,{id:'shop',setback:.413,shop})
    if(number===68){
      roadster({
        box:(x,y,z,w,h,d,c,...r)=>display.box(x,y,z,w,h,d,{display:c},...r),
        cyl:(x,y,z,r,R,h,c,...args)=>display.cyl(x,y,z,r,R,h,{display:c},...args)
      },-.64)
      f.sign('OXFORD CYCLE CO.',0,6.83,.079,f.w-.51,.43,plaster.tint,oak)
      rails(f,-f.w/2+.14,f.w/2-.14,.79,3.72)
    }
    start=end
  }
}

export function gilesSouth(){
  chapelSite()
  pusey()
  blackfriarsSite()
  shops()
}
