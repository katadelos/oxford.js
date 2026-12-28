import {Color} from 'three'
import {row,plot,entry,label,light,oval,archHead,fabric} from './burfordStreetsPlots.js'
import {face,stack,wall,gradedSill,pi,sides,trim,oak,iron} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {archPath,section} from '../../architecture/profiles.js'
import {retain} from '../../core/placement.js'
import {spray} from '../../architecture/beddingPlants.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {honey,ashlar,rubble,ochre,wash,blue,green,stoneRoof} from './burfordStone.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

const dress=fabric(ashlar),edge=new Color(trim)

// Each little roof has its own spring and rake. Stop its ridge at
// the main pitch and let the lead valleys follow their intersections.
function gables(id,ends,depth,eaves,rise,tint,peaks,source,cover=stoneRoof){
  const {front:f,rear}=plot(id,ends,depth,eaves,rise,tint,{source,gableEnds:sides,cover,
    roofBuilder:(f,{width})=>{
      const wings=[{width:width+.111,depth,y:eaves,z:-depth/2,rise}]
      for(const [x,w,r] of peaks){
        const run=depth*r/(2*rise)
        wings.push({x,z:-run/2+.022,width:run+.044,depth:w,y:eaves,rise:r,yaw:pi/2})
      }
      roofPlanes(f,{wings,colour:cover,thickness:.093})
    }})
  const attics=peaks.map(([x,width,r],i)=>{
    const g=face(f,x,0)
    gableFace(g,{width,eaves,rise:r,base:eaves,wall:fabric(tint)})
    for(const k of sides)g.beam(k*width/2,eaves+.052,.066,0,eaves+r+.097,.066,.148,trim)
    return f.elevation('gable-'+i,g,{width,base:eaves,top:eaves+r})
  })
  return {f,rear,attics}
}

// Walker POX0063349, NHLE 1266455. The sign faces the approach,
// beside a flower box on the west gable, not over the front door.
// The right-hand bay has its own doorway past the face chimney.
function lamb(){
  const source='Walker POX0063349, NHLE 1266455, SP2412 Lamb Inn'
  const {front:f,rear,ends}=plot('lamb',[-26050.21,-5734.66,-26029.93,-5722.33],
    8.12,5.42,3.64,wash,{gableEnds:[-1],source,inferred:'Wash colour, mounting block, planting, rear windows.'})
  const box=(frame,x)=>{
    const side=retain(frame,'lamb-flower-box')
    side.box(x,3.236,.149,1.448,.226,.337,green)
    side.box(x,3.336,.149,1.492,.043,.369,green)
    side.box(x,3.356,.149,1.395,.012,.295,'#463425')
    for(const k of sides){
      const u=x+k*.527
      side.box(u,3.068,.115,.088,.18,.254,iron)
      side.beam(u,2.913,.004,u,3.121,.303,.052,iron)
    }
    // The plants are sparse and upright in Walker's view, leaving the
    // upper windows open almost down to the meeting rail.
    const n=Math.round(-x*3+23)
    for(const [i,u] of [-.47,-.153,.243,.518].entries()){
      if(i===2&&n%3===0)continue
      spray(frame,x+u,3.36,.177,i+n,i%3?'#bd6960':'#e2cea1')
    }
  }
  for(const [i,x] of [-8.478,-5.341,-2.826,1.299,5.369,9.288].entries()){
    if(i===1||i===5){
      const top=entry(f,'door-'+i,x,1.136,2.161,i===1?green:oak)
      f.box(x,top+.122,.059,1.755,.193,.261,honey)
    }else light(f,'room-'+i,x,1.46,i===3?1.937:1.332,1.357,i===3?3:2,0,'casement')
    light(f,'chamber-'+i,x,4.076,i%2?1.166:1.467,1.357,i%2?2:3,0,'casement')
    light(rear,'rear-'+i,-x,4.14,1.57,1.38,2,0,'casement')
    if(i%2===0)box(f,x)
  }
  const end=ends[-1]
  light(end,'lower',-.337,1.569,1.747,1.49,3,0,'casement')
  light(end,'upper',-.677,4.104,1.161,1.343,2,0,'casement')
  box(end,-.677)
  end.box(1.208,5.557,.109,2.091,1.135,.179,green)
  end.sign('LAMB HOTEL',1.208,5.682,.21,1.951,.339,green,trim)
  end.sign('TROUT FISHING',1.208,5.285,.21,1.818,.192,green,trim)
  for(const k of sides)stack(f,k*11.06,8.52,-4.12,2,ashlar)
  f.box(3.67,3.05,-.54,1.06,7.14,1.58,honey)
  f.box(3.67,7.56,-.71,.84,2.31,1.43,ashlar)
  f.box(3.67,8.71,-.71,1.12,.23,1.6,trim)
  for(let i=0;i<3;i++)f.box(-9.46+i*.32,.134*i-.191,.59,.35,.96+.26*i,.73,ashlar)
  f.obstacle(-9.14,.59,1.01,.73)
  const lane=gables('lamb/lane',[-26028.46,-5766.21,-26045.81,-5741.93],5.64,3.071,2.772,
    rubble,[[-10.87,3.398,2.013],[-4.09,3.271,2.212],[4.014,3.392,2.12],[11.683,3.794,2.382]],source)
  for(const [i,x] of [-10.87,-4.09,4.014,11.683].entries()){
    light(lane.attics[i],'chamber',0,3.724,1.129,.973,2,0,'casement')
    light(lane.f,'room-'+i,x,1.412,i===3?2.383:1.683,1.301,i===3?4:3)
    label(lane.f,x,2.199,i===3?2.77:2.042)
  }
  stack(lane.f,-14,6.22,-2.69,3,honey)
  // North wing, stabling and brewery around two separate courts.
  row('lamb/stables',26031.76,5749.41,26013.52,5740.34,[[5740.34,5.48,3.4,2.38,'ccggd',rubble,'','']])
  row('lamb/brew-house',26021.27,5777.49,25997.83,5768.45,[[5774.53,6.41,4.41,2.58,'dgg',ochre,'','cc'],
    [5768.45,6.54,4.25,2.64,'ggccd',rubble,'','cc']])
  row('lamb/east',26028.84,5721.74,26010.33,5712.58,[[5712.58,8.58,6.28,3.22,'cggdc',rubble,'','cmcc']])
  row('lamb/malt',26005.95,5720.8,25996.92,5742.83,[
    [5731.42,7.22,5.49,3.36,'ccd',honey,'','cc'],[5742.83,7.22,6.07,3.48,'gdc',honey,'','cc']])
  row('lamb/sheds',26004.3,5749.58,25998,5767.49,[[5767.49,5.37,4.17,2.56,'cggc',rubble,'','']])
  parcel([[-26036,-5758],[-26017,-5775],[-25999,-5768],[-26011,-5743]],gravel)
}

// Tanfield House. NHLE 1225264 places the restored hotel and east
// extension after our date. Retain the earlier triple gable, Tudor
// opening and grouped stacks. No modern hotel lettering.
function tanfield(){
  const {f,rear,attics}=gables('tanfield',[-25997.27,-5705.59,-25980.22,-5696.54],7.34,5.66,3.42,honey,
    [[-6.548,6.196,3.32],[-.137,6.619,3.401],[6.38,6.39,3.214]],'SP2412, NHLE 1225264')
  for(const [i,x] of [-6.548,-.137,6.38].entries()){
    light(attics[i],'attic',0,6.774,1.534,1.114)
    light(f,'upper-'+i,x,4.14,2.384,1.389,3,1)
    light(rear,'back-'+i,-x,4.151,1.72,1.311,3)
    if(i!==1)light(f,'lower-'+i,x,1.565,2.863,1.577,4,1)
    else{
      const head=entry(f,'entry',x,1.376,2.343)
      archHead(f,x,head,1.376,.361,true)
    }
    label(f,x,2.664,i===1?2.141:3.278)
    label(f,x,5.048,2.831)
  }
  for(const k of sides)stack(f,k*(f.w/2-.67),8.86,-3.66,k<0?3:2,ashlar)
  // Step the two ranges down into the deep plot. The final bay
  // is more than two metres lower than the road-end chamber.
  row('tanfield/garden',25988.73,5709.96,25978.4,5730.46,[
    [5719.13,6.99,5.42,3.38,'mm',honey,'','cm'],
    [5730.46,6.99,5.94,3.25,'dcm',honey,'','mc']])
  row('tanfield/back',25981.81,5733.38,25972.88,5750.41,[[5740.84,5.64,4.49,2.53,'cd',rubble,'','cc'],[5750.41,5.64,4.02,2.25,'ggd',rubble,'','cc']])
  row('tanfield/west',26010.14,5712.15,26000.11,5707.61,[[5707.61,7.27,4.68,3.12,'gdc',rubble,'','cc']])
  // The lane to the brewery cuts diagonally behind the west jamb.
  row('sheep/north',25971.46,5692.741,25957.12,5685.11,[
    [5689.93,6.33,4.44,2.66,'md',honey,'attic','cc'],
    [5685.11,8.63,5.53,3.19,'mdm',ashlar,'single','cm']])
  row('sheep/store',25956.66,5696.06,25949.31,5709.67,[[5709.67,5.32,4.02,2.36,'ggcd',rubble,'','cc']])
  row('sheep/fold',25943.34,5717.78,25958.27,5724.06,[[5724.06,4.17,3.05,2.07,'gdcg',rubble,'','']])
  // Bank footprint, stone enclosure and narrow wing on its east.
  bank()
  row('sheep/lodge',25927.95,5669.66,25923.81,5667.02,[[5667.02,6.54,4.29,2.33,'cd',rubble,'','c']])
  wall(-25956.89,-5684.88,-25946.41,-5679.82,1.29)
}

// Taunt POX0117550 (1891) resolves the asymmetric gables and side
// light of the projecting bay. Exclude the later west extension.
function bank(){
  const {f,attics,rear}=gables('sheep/bank',[-25945.44,-5679.41,-25928.24,-5670.48],
    6.18,6.82,3.691,ashlar,[[-3.34,5.465,3.11],[6.61,5.928,3.587]],
    'POX0117550, NHLE 1225249, OS SP2512 Bank','#745950')
  for(const [i,x] of [-7.822,-3.34,.738].entries()){
    light(f,'upper-'+i,x,5.143,i===1?2.626:1.82,1.721,i===1?4:3,1)
    light(rear,'court-'+i,-x,4.982,1.597,1.811,2,1)
    if(i===2)continue
    light(f,'office-'+i,x,1.881,i?2.438:1.889,2.042,i?4:3,1)
    label(f,x,3.086,i?2.895:2.356)
  }
  const x=1.929,sill=gradedSill(f,x,1.671,.156)
  f.door({id:'bank-door',x,width:1.671,height:2.372,sill,paired:true,paint:blue})
  f.box(x,sill-.159,.143,2.084,.318,.438,ashlar)
  light(f,'tympanum',x,sill+3.134,1.698,1.348,1,0,'pointed',{rise:1.217})
  const draw=mouldings(f,380)
  section(archPath(x,sill+2.591,.886,1.273,true),[[0,.069],[.061,.178],[.121,.143],[.171,.187],[.253,.097],[.253,0]],
    (...p)=>draw(edge,...p))
  for(const k of sides){
    f.cyl(x+k*1.003,sill+1.204,.158,.107,.128,2.449,trim,10)
    f.box(x+k*1.003,sill+2.467,.154,.353,.251,.337,ashlar)
    for(const j of sides)f.ball(x+k*1.003+j*.101,sill+2.449,.331,.077,.109,.079,trim)
    light(attics[k<0?0:1],'loft',0,7.763,1.001,1.41,2)
  }
  f.bay({id:'bank-bay',x:6.61,width:4.244,frontWidth:2.977,projection:1.126,joinery:'square',
    base:-.817,top:6.618,lights:3,returnLights:1,bars:1,trim:dress,surround:dress,
    tiers:[{y:1.91,height:2.17},{y:5.338,height:1.996}],courses:[.631,3.22,4.036,6.553],
    roof:{ridge:[[0,7.336,0]],out:.137,colour:stoneRoof,thickness:.081}})
  f.obstacle(6.61,.557,3.479,1.112)
  f.sign('BANK COUNTY OF GLOUCESTER',6.61,3.714,1.134,2.812,.197,ashlar,oak)
  f.sign('(LIMITED) BRANCH',6.61,3.481,1.134,2.011,.157,ashlar,oak)
  for(const k of sides)stack(f,k*7.339,10.089,-3.08,2,ashlar)
}

// NHLE 1266408. The second jetty has a deeper bearing. Keep the
// lime coat over the frame where its 1912–28 exposure date is unknown.
function calendars(){
  const {front:f}=plot('sheep/calendars',[-25962.1,-5663.59,-25973.3,-5668.06],
    8.47,5.73,3.25,ashlar,{source:'SP2512, NHLE 1266408, Jourdain 1922 p.85'})
  f.bay({id:'east',x:-3.697,width:3.611,projection:.596,frontWidth:2.408,joinery:'sash',
    lights:2,columns:3,returnColumns:2,rows:4,y:1.499,height:1.678,base:-.599,top:2.644,surround:oak})
  f.obstacle(-3.697,.285,3.023,.583)
  const y=entry(f,'shop',.084,1.224,2.273,green,'glazed')
  archHead(f,.084,y,1.224,.291,true)
  light(f,'slider',3.573,1.476,2.593,1.441,6,0,'fixed',{rows:5})
  for(const k of sides){
    const w=f.w/2,z=k===1?.613:.339
    const plane=face(f,k*w/2,z)
    plane.box(0,4.156,-(z+.154)/2,w,2.88,z-.149,fabric(wash))
    const upper=f.elevation('jetty-'+k,plane,{width:w,base:2.704,top:5.73,wall:fabric(wash),skin:true})
    upper.box(0,2.704,-z/2,w,.219,z+.192,oak)
    for(let i=0;i<6;i++)upper.box(w*((i+.5)/6-.5),2.548,-z/2,.157,.175,z+.083,oak)
    light(upper,'sash',0,4.143,1.519,1.827,3,0,'sash')
    upper.box(0,5.73,-z/2,w,.145,z+.119,stoneRoof)
  }
  stack(f,-5.173,8.721,-4.112,2,'#97573e')
}

// Gretton pl.XIV. The three small gables belong to the house west of
// Roche. Its outer bays have hips of their own and the central segment
// encloses two pointed heads already in place when photographed.
function wychwood(){
  const source='Gretton 1920 pl.XIV, NHLE 1225335, OS SP2512'
  const {f,attics}=gables('sheep/wychwood',[-25990.63,-5675.812,-26005.79,-5682.574],
    8.46,5.564,3.532,rubble,[[-5.233,5.956,3.421],[0,4.487,2.581],[5.235,5.967,3.387]],source)
  for(const [i,x] of [-5.233,0,5.235].entries()){
    light(attics[i],'loft',0,x?6.477:6.346,x?1.832:1.166,x?1.287:1.064,x?3:2)
    if(!x)continue
    f.bay({id:'stone-'+i,x,width:4.666,frontWidth:3.244,projection:.836,base:-.72,top:5.382,
      lights:4,returnLights:1,joinery:'square',bars:0,trim:dress,surround:dress,
      tiers:[{y:1.589,height:1.618,rows:5},{y:4.292,height:1.666,rows:6}],courses:[2.61,5.33],
      roof:{ridge:[[0,6.052,0]],out:.148,colour:stoneRoof,thickness:.087}})
    f.obstacle(x,.413,3.876,.822)
  }
  light(f,'middle',0,4.228,2.549,1.321,4)
  label(f,0,5.044,2.898)
  for(const k of sides){
    const x=k*.708
    const top=entry(f,'door-'+k,x,1.19,2.426,oak,'panelled')
    archHead(f,x,top,1.19,.557,true)
    f.box(k*2.818,2.666,.063,1.094,.117,.259,trim)
    for(const j of sides)f.beam(x,top-.609,.049,x+j*.428,top-.271,.049,.053,oak)
  }
  const draw=mouldings(f,380)
  section(archPath(0,1.988,1.506,1.112,false),[[0,0],[0,.126],[.062,.166],[.161,.167],[.161,0]],
    (...p)=>draw(edge,...p))
  stack(f,-7.534,8.854,-4.112,3,rubble)
  stack(f,6.924,8.911,-4.087,2,ashlar)

  // NHLE 1225377, court wing and oculus to the south.
  const lodge=plot('sheep/lodge-court',[-25994.28,-5663.54,-25989.07,-5651.36],5.68,4.724,2.975,rubble,
    {source:'SP2512, NHLE 1225377',gableEnds:[1]})
  const end=lodge.ends[1]
  oval(end,'oculus',0,5.563,1.224,1.224)
  const h=entry(end,'arch',0,1.763,2.66)
  archHead(end,0,h,1.763,.633)
  for(const x of [-4.616,-.927,3.832])light(lodge.front,'court-'+x,x,3.269,1.133,1.41)
}

function roche(){
  const {front:f}=plot('sheep/roche',[-25982.524,-5672.254,-25990.597,-5675.779],
    8.79,6.68,3.17,ashlar,{source:'Gretton pl.XIV, NHLE 1225268',gableEnds:sides,
      roofBuilder:(s,{width,depth,eaves:y,rise})=>{
        const pitch=2*rise/depth
        const openings=[-2.824,.235].map(x=>dormer(s,{x,z:-.506,y:y+.506*pitch,pitch,lift:1.212,
          opening:1.527,headRise:0,rise:.78}))
        roofPlanes(s,{wings:[{width,depth,y,rise,z:-depth/2}],openings,colour:stoneRoof,thickness:.083})
      }})
  for(const x of [-2.824,.235]){
    for(const y of [1.713,4.883]){
      light(f,'sash-'+x+'-'+y,x,y,1.433,2.191,3,0,'sash',{rows:6})
      f.box(x,y+1.206,.072,1.781,.139,.273,dress)
    }
  }
  light(f,'narrow',2.806,4.689,.739,2.201,1,0,'sash')
  const y=entry(f,'door',2.853,1.19,2.41,blue,'panelled')
  f.sign('1696',2.853,y+.457,.101,.644,.227,ashlar,oak)
  stack(f,3.644,9.469,-4.344,2,ashlar)
  // The iron forecourt ends at the doorway. The later cast-iron
  // grille in the passage is absent.
  f.box(-1.265,.042,.911,5.855,.376,.242,ashlar)
  f.box(-1.265,1.124,.911,5.855,.039,.055,iron)
  f.obstacle(-1.265,.911,5.855,.242)
  for(let i=0;i<39;i++)f.box(-4.126+i*.15,.674,.911,.018,1.152,.023,iron)
}

function south(g){
  row('sheep/south-east',25928.94,5650.57,25940.56,5654.59,[[5654.59,9.58,5.76,3.34,'scdm',rubble,'attic','mcc']])
  row('sheep/south',25942.87,5655.83,25959.21,5662.42,[
    [5659.16,7.51,5.21,1.92,'sds',honey,'slate','ss',blue],
    [5662.42,7.06,4.96,2.51,'cds',wash,'','sc']])
  calendars()
  const waynes=gables('sheep/waynes',[-25973.54,-5668.11,-25982.497,-5672.223],
    7.231,5.532,3.217,honey,[[-2.522,4.78,3.142],[2.401,4.942,3.214]],'NHLE 1266456')
  for(const [i,x] of [-2.522,2.401].entries()){
    light(waynes.attics[i],'loft',0,6.553,1.173,1.077)
    light(waynes.f,'upper-'+i,x,4.037,2.046,1.41,3)
    if(i)entry(waynes.f,'original',x,1.059,2.097)
    else light(waynes.f,'lower',x,1.473,2.459,1.467,4,1)
  }
  stack(waynes.f,3.941,8.729,-3.584,2,ashlar)
  roche()
  wychwood()
  row('sheep/west',26005.841,5682.612,26047.6,5702.83,[
    [5684.51,6.71,5.37,2.91,'cmd',ochre,'','mc'],
    [5689.91,6.31,4.93,2.54,'cdcd',rubble,'','ccc'],
    [5696.17,6.44,4.62,2.76,'mdcm',honey,'attic','ccc'],
    [5702.83,7.42,5.51,3.27,'mcmd',rubble,'','cmc']])
  row('western',26047.94,5703.05,26078.77,5716.92,[
    [5708.66,7.11,4.89,2.92,'cmdc',honey,'','mcc'],
    [5713.43,6.28,4.47,2.87,'cdc',rubble,'attic','cc'],
    [5716.92,4.83,3.38,2.07,'gc',ochre,'','']])
  for(const [a,b,A,B,d,h] of [[25941.3,5641,25936.1,5628,6.4,4.4],
    [25966.1,5655,25960.3,5639,6.2,4.8],
    [26004,5667,25997.1,5649,5.47,4.82],[26012,5674,26006.8,5661,5.31,4.7],
    [26036,5688,26031,5676,4.46,3.64]])
    row('back'+a,a,b,A,B,[[B,d,h,2.57,'cgdc',rubble,'','cc']])
  broadleaf(g,-26002,-5683.96,6.37,true)
  broadleaf(g,-25983,-5675.52,5.69,true)
}

export function sheepStreet(g){
  lamb()
  tanfield()
  south(g)
  // Cottage Hospital and entrance at the western end of Sheep Street.
  row('hospital',26117.01,5739.73,26143.76,5749.76,[[5749.76,7.95,5.71,3.62,'mmmdmmm',honey,'attic','mmmm']])
  path([[-26137,-5762],[-26134,-5754],[-26131,-5746]],2.83)
  parcel([[-26143,-5754],[-26111,-5742],[-26118,-5718],[-26151,-5733]],lawn)
  row('hospital/lodge',26095.04,5724.16,26089.45,5734.37,[[5734.37,9.01,4.39,3.07,'cdm',rubble,'','mc']])
}
