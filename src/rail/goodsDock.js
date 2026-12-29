import {yardLevel} from './sidings.js'
import {placed,retain} from '../core/placement.js'
import {pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {sweep,samples,revolve,loft} from '../architecture/geometry/surfaces.js'
import {sacks} from '../architecture/farmStock.js'

// Great Western transfer bank, Becket Street, c.1912. Existing OS
// 25-inch Osney alignment and crane centres. Bring the lip up to the
// wagon deck and keep the hoists outside the standing goods stock.
// Construction, cargo and the different jib positions are inferred.
const deck=1.383,tau=2*pi
const iron=material('iron','#373734'),steel=material('iron','#69665d'),dark=material('iron','#242322'),
  rust=material('iron','#734831'),red=material('paint','#8d4231'),earth=material('brick','#785542'),
  blue=material('brick','#514949'),flag=material('ashlar','#968a76'),brass=material('brass','#b18949')
const oak=material('wood','#755239'),tar=material('wood','#4a362a')
const boards=['#996c49','#a67853','#9d7150','#865b3b','#986f52'].map(t=>material('wood',t))
const section=(r,n=8)=>samples(n,t=>[r*Math.sin(t*tau),r*Math.cos(t*tau)],true)
const curve=(f,tint,path,r,up=[1,0,0])=>sweep(f,tint,path,section(r),{closed:true,smooth:true,range:185,up})

function bank(f){
  f.block(0,0,69,3.61)
  f.box(0,.353,0,69,1.677,3.413,earth)
  f.box(0,1.198,0,69,.202,3.451,blue)
  for(let i=0;i<69;i++){
    const x=i-34
    for(let j=-1;j<=1;j++)f.box(x,deck-.046,j*1.021,.997,.092,1.016,flag)
    for(const k of sides){
      if(i%3===0){
        f.box(x,.531,k*1.712,.17,1.453,.176,tar)
        f.box(x,1.128,k*1.716,.205,.072,.184,iron)
        f.cyl(x,.943,k*1.809,.035,.035,.028,iron,8,0,pi/2)
      }
      if(i%3===1){
        f.box(x,1.29,k*1.665,2.993,.194,.28,oak)
        for(const j of [-1,0,1])f.cyl(x+j,deck+.005,k*1.681,.023,.023,.009,dark,6)
      }
    }
  }
  for(const x of [-32,-24,-12,-2,6,15,27,32])for(const k of sides){
    f.box(x,1.301,k*1.815,.211,.131,.028,rust)
    f.cyl(x,1.287,k*1.843,.026,.026,.084,iron,12,pi/2)
    sweep(f,iron,samples(16,t=>[x+.076*Math.cos(t*tau),1.221+.082*Math.sin(t*tau),k*1.851],true),
      section(.013,6),{up:[0,0,1],loop:true,closed:true,smooth:true,range:185})
  }
}

// Keep the diagonals on the packing case itself, including its far
// side, so they pass behind the chains when viewed from the yard gate.
function packing(frame,w,d,h,style){
  const f=retain(frame,'packing-case')
  for(const k of sides){
    f.box(k*w*.326,.057,0,.102,.114,d+.049,tar)
    f.box(k*(w/2-.033),(h+.104)/2,0,.065,h-.1,d,boards[style])
    f.box(0,(h+.104)/2,k*(d/2-.026),w-.049,h-.1,.05,boards[style])
    for(const j of sides){
      f.box(j*(w/2-.067),(h+.097)/2,k*(d/2+.024),.106,h-.078,.057,oak)
      f.box(k*(w/2+.021),(h+.097)/2,j*(d/2-.048),.052,h-.078,.097,oak)
    }
    for(const y of [.151,h-.048]){
      f.box(0,y,k*(d/2+.024),w-.194,.082,.055,oak)
      f.box(k*(w/2+.027),y,0,.053,.082,d-.168,oak)
      for(const j of sides)f.cyl(j*(w/2-.063),y,k*(d/2+.061),.012,.012,.017,dark,6,0,pi/2)
    }
    f.beam(-w/2+.119,.178,k*(d/2+.024),w/2-.119,h-.072,k*(d/2+.024),.076,oak)
    for(let j=1;j<7;j++)f.box(k*(w/2+.002),(h+.104)/2,d*(j/7-.5),.007,h-.189,.008,tar)
    f.box(k*(w/2+.007),h*.695,.06,.011,.166,.219,'#d2bd95',0,0,.071)
    for(let j=0;j<4;j++)f.box(k*(w/2+.015),h*.729-.021*j,.06,.006,.006,.124-j*.012,oak,0,0,.071)
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*w/8
    f.box(x,h,0,w/8-.005,.053,d,boards[(i+style)%5])
    for(const k of sides)f.box(x,(h+.094)/2,k*(d/2+.002),.006,h-.224,.005,tar)
  }
}

function cask(f,i){
  const profile=[[0,.274],[.047,.284],[.253,.314],[.467,.326],[.659,.316],[.864,.284],[.909,.274]]
  revolve(f,boards[i%5],profile,{steps:18,faceted:true,range:380})
  for(const [y,r] of [[.056,.289],[.186,.307],[.375,.327],[.549,.326],[.727,.311],[.859,.291]])
    f.cyl(0,y,0,r+.004,r+.004,.041,i%2?rust:iron,18)
  f.cyl(0,.888,0,.269,.269,.028,oak,18)
  f.cyl(0,.903,0,.24,.24,.009,boards[(i+2)%5],18)
  f.cyl(.146,.912,.07,.031,.031,.019,tar,10)
  for(let j=-2;j<=2;j++)f.box(j*.085,.909,0,.006,.004,Math.sqrt(.23**2-(j*.085)**2)*2,oak)
}

function consignment(g){
  for(const [a,b,n] of [[-21,-.14,4],[-6,-.42,3],[18,.11,5]]){
    for(let i=0;i<n;i++){
      packing(placed(g,a+1.52*i,b,0,0),1.33,1.111,.966+i%3*.201,(i+n)%5)
      if(a>0&&i<2)packing(placed(g,a+1.52*i,b,0,.996+i%3*.201),1.14,.951,.829,i+1)
    }
  }
  for(const k of sides)for(let i=0;i<4;i++)
    cask(placed(g,-12.936+.682*i,k*.351-.528,i*.337,0),i+(k+1))
  for(const x of [1.452,28.99])sacks(placed(g,x,.387,0,-1.005))
}

export function goodsDock(s){
  const datum=s.level(-457.33,321)
  const bankFrame=placed(datum,-457.33,321,1.576,-4.89-datum.height)
  bank(bankFrame)
  const top=placed(bankFrame,0,0,0,deck)
  consignment(top)
  hoist(placed(top,-28,0,.831,0),false)
  hoist(placed(top,9,0,1.397,0),true)
  waterColumn(s)
}

// WAMRC, April 2010, p.20 "Goods Yard Cranes". Standard three-ton
// hand jib with 14 ft 6 in reach and maximum hook lift 20 ft above
// rail. Timber cheeks, spur drive, hook block and stays interpreted.
const reach=14.5*.3048,head=5.617
const links=[0,1].map(k=>stockLoft('dock-chain-'+k,samples(12,t=>
  [[.5,.5,-.5],[.5,.5,.5],[.22,.33,.5],[.22,.33,-.5]].map(([a,b,d])=>
    k?[a*Math.cos(t*tau),b*Math.sin(t*tau),d]:[d,b*Math.sin(t*tau),a*Math.cos(t*tau)])
))(dark))
function chain(f,path,pitch=.072){
  let i=0
  for(let j=1;j<path.length;j++){
    const [y,z]=path[j-1],dy=path[j][0]-y,dz=path[j][1]-z
    const length=Math.hypot(dy,dz),count=Math.max(1,Math.round(length/pitch))
    for(let n=0;n<count;n++){
      const t=(n+.5)/count,turned=i++%2
      f.box(0,y+dy*t,z+dz*t,turned?.724*pitch:.201*pitch,
        length/count+.354*pitch,turned?.201*pitch:.724*pitch,links[turned],0,0,Math.atan2(dz,dy))
    }
  }
}

function rim(f,x,y,z,r,width,depth,tint){
  const profile=[[-width/2,-depth/2],[-width/2,depth/2],[width/2,depth/2],[width/2,-depth/2]]
  sweep(f,tint,samples(32,t=>[x,y+r*Math.sin(t*tau),z+r*Math.cos(t*tau)],true),
    profile,{up:[1,0,0],closed:true,loop:true,range:380})
}

function pulley(f,y,z,r){
  const hub=r*.28
  rim(f,0,y,z,r-.02,.034,.108,steel)
  f.cyl(0,y,z,hub,hub,.187,iron,14,pi/2)
  f.cyl(0,y,z,hub*.58,hub*.58,.731,steel,14,pi/2)
  for(let i=0;i<4;i++)f.box(0,y,z,.054,.031,2*r-.046,iron,0,0,i*pi/4)
  for(const k of sides){
    rim(f,k*.06,y,z,r,.044,.025,iron)
    f.cyl(k*.344,y,z,hub*.9,hub*.9,.033,dark,8,pi/2)
    f.cyl(k*.376,y,z,hub*.54,hub*.54,.031,rust,6,pi/2)
  }
}

function gear(f,x,y,z,r,count){
  rim(f,x,y,z,r-.023,.056,.048,iron)
  for(let j=0;j<3;j++)f.box(x,y,z,.034,.045,2*r-.038,iron,0,0,j*pi/3)
  f.cyl(x,y,z,.061,.061,.091,steel,12,pi/2)
  for(let i=0;i<count;i++){
    const a=tau*i/count
    f.box(x,y+r*Math.cos(a),z+r*Math.sin(a),.045,.039,.023,steel,0,0,a)
  }
}

function winch(f){
  const h=1.421,z=-.59
  for(const k of sides){
    f.box(k*.309,1.246,-.367,.074,.593,.852,iron)
    f.beam(k*.309,.559,-.09,k*.309,1.015,-.742,.077,iron)
    f.cyl(k*.221,h,z,.218,.218,.036,steel,18,pi/2)
    for(const mark of [h,h-.42]){
      f.cyl(0,mark,z,.038,.038,.996,iron,16,pi/2)
      f.cyl(k*.327,mark,z,.076,.076,.061,rust,12,pi/2)
      for(const u of [-.095,.095])f.cyl(k*.354,mark,z+u,.019,.019,.045,steel,6,pi/2)
    }
    f.beam(k*.492,h-.42,z,k*.494,h-.42+k*.167,z-k*.214,.042,steel)
    f.cyl(k*.582,h-.42+k*.167,z-k*.214,.033,.033,.22,oak,10,pi/2)
    f.cyl(k*.693,h-.42+k*.167,z-k*.214,.041,.041,.019,steel,10,pi/2)
  }
  f.cyl(0,h,z,.152,.152,.447,iron,24,pi/2)
  const wraps=samples(140,t=>[-.197+.394*t,h+.165*Math.sin(14*pi*t),z+.165*Math.cos(14*pi*t)])
  curve(f,dark,wraps,.017)
  gear(f,.407,h,z,.305,32)
  gear(f,.407,h-.42,z,.116,12)
  // Ratchet wheel and the arm of the band brake alongside the drum.
  gear(f,-.403,h,z,.195,21)
  f.beam(-.417,1.56,-.327,-.417,1.26,-.873,.035,rust)
  f.beam(-.42,1.563,-.339,-.423,1.763,-.79,.042,steel)
  f.cyl(-.422,1.76,-.79,.032,.032,.168,oak,10,pi/2)
}

function hook(f,y){
  const z=reach
  f.cyl(0,y+.063,z,.047,.081,.164,iron,12)
  f.cyl(0,y,z,.094,.094,.046,rust,14)
  f.cyl(0,y-.065,z,.041,.041,.124,steel,12)
  const points=[[0,-.117],[-.068,-.167],[-.103,-.215],[-.114,-.277],[-.093,-.331],
    [-.051,-.358],[.025,-.363],[.089,-.333],[.116,-.273],[.109,-.219]]
  sweep(f,steel,points.map(([u,h])=>[0,y+h,z+u]),section(.041,10),{
    up:[1,0,0],closed:true,smooth:true,caps:true,scale:t=>t>.68?1-(t-.68)*2.63:1,range:185})
}

function hoist(frame,loaded){
  const f=retain(frame,'hand-crane',380),radius=.251,nose=reach-radius
  revolve(f,iron,[[0,.68],[.044,.68],[.09,.589],[.193,.553],[.254,.477],[.312,.453],
    [.351,.53],[.423,.53],[.449,.413],[.583,.307],[.658,.287],[.702,.311],[.761,.319],
    [.793,.241],[2.858,.157],[2.888,.202],[2.96,.209],[3.19,.148],[3.56,.14]],
    {steps:24,creases:[1,2,4,6,7,9,11,13,14,15,16],caps:true,range:380})
  for(let i=0;i<12;i++){
    const s=Math.sin(tau*i/12),c=Math.cos(tau*i/12)
    f.cyl(.634*s,.083,.634*c,.044,.044,.083,rust,6)
    f.cyl(.481*s,.431,.481*c,.022,.022,.023,steel,6)
    f.beam(.532*s,.171,.532*c,.424*s,.321,.424*c,.066,iron)
  }
  winch(f)
  const angle=Math.atan2(nose-.099,head-.685)
  for(const k of sides){
    const x=k*.198
    f.beam(x,.685,.099,x,head,nose,.215,oak)
    f.beam(k*.268,3.533,-.123,k*.268,head,nose,.056,steel)
    f.beam(k*.153,2.89,-.066,k*.153,3.94,-.154,.096,iron)
    f.box(k*.203,3.704,-.134,.074,.664,.317,iron)
    for(const h of [.693,head]){
      const z=h===head?nose:.099
      f.box(k*.311,h,z,.048,.662,.249,iron,0,0,angle)
      for(const j of sides)f.cyl(k*.344,h+j*.217*Math.cos(angle),z+j*.217*Math.sin(angle),
        .034,.034,.031,rust,6,pi/2)
    }
    for(const t of [.19,.333,.556,.759,.904]){
      const h=.685+t*(head-.685),z=.099+t*(nose-.099)
      f.box(x,h,z,.241,.078,.241,iron,0,0,angle)
      f.cyl(k*.335,h,z,.027,.027,.043,steel,6,pi/2)
    }
    f.beam(k*.223,1.872,1.075,k*.233,2.985,.044,.054,iron)
    f.beam(k*.23,3.447,2.373,k*.249,4.435,1.753,.043,iron)
  }
  for(const [h,z] of [[.685,.099],[1.874,1.079],[3.471,2.425]])
    f.cyl(0,h,z,.042,.042,.693,steel,12,pi/2)
  pulley(f,3.949,-.119,.196)
  pulley(f,head,nose,radius)
  const level=loaded?2.424:3.846
  chain(f,[[1.42,-.761],[3.976,-.311],[4.068,-.27],[4.135,-.17],[4.148,-.109],
    [head+.233,nose-.094],[head+.249,nose+.043],[head+.199,nose+.159],
    [head+.105,nose+.228],[head,reach],[level+.127,reach]])
  hook(f,level)
  if(loaded){
    const load=placed(frame,0,reach,0,.147)
    packing(load,1.021,.937,.914,2)
    for(const k of sides){
      const z=reach+k*.313
      curve(f,tar,[[0,level-.309,reach],[-.552,1.066,z],[-.552,.196,z],[-.491,.122,z],
        [.491,.122,z],[.552,.196,z],[.552,1.066,z],[0,level-.309,reach]],.021,[0,0,1])
    }
  }
}

// Straight eight-inch arm, before the later raised elbows. Ferris,
// Warwickshire Railways misc_equip193 (GWR diagram 2918) and gwrsa1739.
// The parked arm runs parallel to the engine road. Lay the six-foot
// leather bag flat above a grate. Omit the later raised drain hopper.
// The precise Oxford position and the valve casting are inferred.
function waterColumn(s){
  const a=-663.27,b=-216,base=s.level(a,b)
  const f=retain(placed(base,a,b,-.094,yardLevel(a,b)-base.height),'yard-water-crane',380)
  const reach=3.555,h=4.251
  f.block(0,0,.872,.896)
  f.box(0,-.078,0,1.053,.322,1.061,flag)
  revolve(f,iron,[[.043,.411],[.134,.411],[.153,.326],[.241,.264],[.729,.253],
    [.787,.278],[.843,.278],[.879,.226],[.941,.209],[1.135,.187],[1.189,.146],
    [2.784,.141],[2.81,.173],[2.906,.173],[2.945,.132],[h-.12,.127],[h-.084,.176],
    [h+.074,.176],[h+.153,.127],[h+.198,.079],[h+.222,.025]],
    {steps:20,creases:[1,3,4,5,6,7,10,11,13,14,15,16,17],caps:true,range:380})
  for(let i=0;i<8;i++){
    const x=Math.cos(tau*i/8),z=Math.sin(tau*i/8)
    f.cyl(x*.367,.149,z*.367,.025,.025,.054,rust,6)
    f.cyl(x*.151,2.91,z*.151,.017,.017,.038,steel,6)
  }
  const elbow=samples(8,t=>[0,h-.221+.221*Math.cos(pi*t/2),reach-.221+.221*Math.sin(pi*t/2)])
  sweep(f,iron,[[0,h,.091],...elbow,[0,h-.399,reach]],section(.108,16),
    {closed:true,smooth:true,range:380,up:[1,0,0]})
  for(const z of [.177,.237,1.693,3.181]){
    f.cyl(0,h,z,.147,.147,.053,steel,14,0,pi/2)
    for(let i=0;i<6;i++)f.cyl(.129*Math.cos(i*pi/3),h+.129*Math.sin(i*pi/3),z,
      .016,.016,.074,dark,6,0,pi/2)
  }
  for(const k of sides){
    f.beam(k*.081,2.994,.111,k*.081,h-.076,1.694,.045,steel)
    f.box(k*.083,h-.126,1.689,.037,.153,.149,iron)
    f.cyl(k*.106,h-.151,1.697,.026,.026,.022,rust,6,pi/2)
  }
  f.cyl(0,3.021,0,.151,.151,.106,iron,14)
  f.cyl(0,h-.343,reach,.128,.128,.089,steel,16)
  // The seam falls to one side as the empty leather flattens.
  const bag=reliefColour('#493830','wood'),seam=[]
  const rings=samples(24,t=>{
    const x=.049*Math.sin(t*5),y=h-.377-1.813*t,z=reach+.063*Math.sin(t*9)-.073*t
    const depth=.107-.079*Math.min(1,t*4)
    const row=samples(16,s=>{
      const a=tau*s
      return [x+(.101+.031*(1-(1-t)**5))*Math.sin(a),y,z+depth*Math.cos(a)+.009*Math.cos(5*a+t*18)]
    },true)
    seam.push(row[4])
    return row
  })
  loft(f,bag,rings,{range:185})
  const copper=material('iron','#95664d')
  for(const [i,p] of seam.entries()){
    if(i)f.beam(...seam[i-1],...p,.013,tar)
    f.cyl(...p,.009,.009,.022,copper,8,pi/2)
  }
  f.box(0,.013,reach,.782,.079,.807,flag)
  f.box(0,.054,reach,.602,.018,.639,dark)
  for(let i=-5;i<=5;i++)f.box(i*.052,.067,reach,.021,.023,.621,steel)
  // Swing chain stowed on the column, locking rod on the other side.
  const sag=samples(9,t=>[1.34+(h-1.46)*t-.479*Math.sin(pi*t),.213+2.951*t])
  chain(f,sag,.057)
  f.cyl(0,1.335,.188,.017,.017,.161,rust,10,0,pi/2)
  f.cyl(-.188,2.093,0,.017,.017,1.623,steel,10)
  for(const y of [1.356,2.55,2.832])f.box(-.159,y,0,.115,.075,.056,iron)
  f.beam(-.188,1.369,0,-.188,1.093,-.378,.036,red)
  f.cyl(.232,.659,0,.078,.078,.276,iron,14,pi/2)
  f.cyl(.358,.659,0,.053,.053,.092,brass,12,pi/2)
  rim(f,.387,.659,0,.262,.023,.033,red)
  for(let i=0;i<3;i++)f.box(.387,.659,0,.025,.025,.52,red,0,0,i*pi/3)
  f.cyl(.447,.659,.248,.019,.019,.134,brass,10,pi/2)
}
