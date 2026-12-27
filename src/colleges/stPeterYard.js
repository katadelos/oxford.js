// St Peter-in-the-East, 1910. OS 25-inch east plate for the gate and
// path forks. POX0026516 shows ivy overtopping the lane wall, the lamp
// and the arch in the foliage. POX0096080/91 and POX0096146 show the
// yews, cedar and the variety of grave markers on the two approaches.
// POX0096069 looks back to the Hall past the tall cross and table tomb.
import {Color} from 'three'
import {broadleaf,shrub,standard,tree} from '../landscape/trees.js'
import {landmarkTree} from '../landscape/v2/trees.js'
import {ivy} from '../landscape/shoots.js'
import {world} from '../survey/southRoads.js'
import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {run,face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {carving,scroll} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {gate,lamp} from '../architecture/craft/wrought.js'

const stone=material('ashlar','#b8a88b'),ash=new Color('#baa98c'),pale=new Color('#d7c9ad')
const basalt=new Color('#857f70')
const square=(r,y)=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]

// The surviving ball finials and deep moulded caps are clearest on
// Google JbgdzjT-NkALuMJ59_pucQ (July 2022). Open leaf detail inferred.
function entrance(){
  const s=site(0,0,837.9,177.84,pi/2)
  const m=building(s,{id:'st-peter-east/churchyard-gate',period:1910,wall:stone,width:3.58,
    depth:.652,eaves:3.639,base:-.62,source:'OS east plate, POX0026516. Google JbgdzjT-NkALuMJ59_pucQ July 2022.',
    inferred:'Ironwork detail, coping profiles and extent of ivy.'})
  const f=m.elevation('front',s)
  f.part('gate',{kind:'passage',x:0,y:1.22,width:2.3,height:2.44})
  for(const k of sides){
    const pier=face(f,k*1.473,0)
    pier.box(0,.984,0,.646,3.482,.652,stone)
    pier.block(0,0,.646,.652)
    loft(pier,ash,[[2.608,.342],[2.666,.361],[2.716,.412],[2.757,.413],[2.802,.465],
      [2.881,.465],[2.932,.374],[2.971,.249]].map(([y,r])=>square(r,y)),{smooth:false,caps:true})
    revolve(pier,pale,[[2.962,.227],[3.011,.227],[3.043,.146],[3.127,.109],
      [3.161,.142],[3.178,.141]],{steps:12,caps:true})
    pier.ball(0,3.386,0,.258,.258,.258,stone)
    f.obstacle(k*1.15,-.574,.09,1.149)
  }
  gate(f,{width:2.3,open:-pi/2,height:2.27,spacing:.138})
  const post=face(f,-1.993,.618)
  lamp(post,{height:3.972})
  post.obstacle(0,0,.302,.302)
}

function boundary(a,b,c,d,leafy){
  const f=run(a,b,c,d),h=2.197
  f.box(0,(h-.897)/2,0,f.w,h+.897,.482,stone)
  f.obstacle(0,0,f.w,.492)
  course(f,ash,[[-f.w/2,h,0],[f.w/2,h,0]],
    [[-.327,0],[.327,0],[.327,.049],[.171,.218],[-.171,.218],[-.327,.049]])
  if(leafy){
    const n=Math.round(f.w/2.3),patches=[]
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      patches.push([x,h+.127,.204,1.43,.27+.13*Math.cos(i*2.37)])
      if(i%3===1)patches.push([x,h-.436,.231,.403,.753])
    }
    ivy(f,patches)
  }
}

// The Hall's Gravestone Transcriptions identify Hearne's headstone,
// the two Hayes burials under a low table, and a very varied collection
// of footstones, slabs and tomb chests. Positions and cut lettering are
// estimates, not a reconstruction of the modern rearranged cemetery.
const stoneTypes=['#afa58d','#9e9786','#b5ad97','#928772']
function memorial(f,w,h,kind,name,date){
  const r=w/2,shoulder=h-w*.289
  const curve=kind===0?samples(12,t=>[-r*Math.cos(t*pi),shoulder+.289*w*Math.sin(t*pi)]):
    kind===1?[[-r,shoulder],[-.36*w,shoulder+.04*w],[-.289*w,shoulder+.146*w],
      [0,h],[.289*w,shoulder+.146*w],[.36*w,shoulder+.04*w],[r,shoulder]]:
    kind===2?[[-r,shoulder],[-.44*w,shoulder+.08*w],[-.32*w,shoulder+.086*w],
      [-.254*w,h-.072*w],[-.154*w,h],[.154*w,h],[.254*w,h-.072*w],
      [.32*w,shoulder+.086*w],[.44*w,shoulder+.08*w],[r,shoulder]]:
      [[-r,h-.07],[-r+.064,h],[r-.064,h],[r,h-.07]]
  const g=carving(f,{colour:stoneTypes[kind],range:380})
  g.slab([[-r,-.236],...curve,[r,-.236]],-.102,.204,.023)
  f.obstacle(0,0,w,.204)
  if(kind===2||name){
    const x=w*.287
    for(const k of sides)scroll(f,{x:k*x,y:shoulder-.037,z:.097,size:.188*w,range:64,angle:k*pi/2})
    const bloom=g.child(0,shoulder+.035,.099,w*.104,0,1.155)
    bloom.oval(0,0,.18,.63,.65,.314,8)
    for(const k of sides)for(let j=0;j<3;j++)
      bloom.tube([[k*.434,0,.22],[k*1.11,.17-j*.21,.216],[k*1.738,.532-j*.319,.131]],
        .167,{scale:t=>1-t*.766,steps:4})
  }
  if(name){
    for(const [text,y] of [[name,shoulder-.257],[date,shoulder-.423]])
      inscription(f,{x:0,y,z:.104,text,height:.066,colour:'#665d4e',range:48})
  }else{
    const face=g.child(0,shoulder-.178,.102,1,0,.839)
    for(let j=0;j<4;j++)face.block(0,-j*.083,0,w*[.58,.709,.416,.318][j],.014,.004)
  }
}

function chest(x,z,h,style=0){
  const f=site(0,0,x,z,-.236)
  const rim=[[0,1.057,.516],[.141,1.057,.516],[.176,1.01,.48],[.227,.949,.415],
    [h-.206,.949,.415],[h-.162,1.014,.456],[h-.13,1.012,.481],[h-.112,1.093,.526],
    [h-.039,1.093,.526],[h,1.031,.482]]
  loft(f,style===1?basalt:ash,rim.map(([y,a,b])=>[[-a,y,b],[a,y,b],[a,y,-b],[-a,y,-b]]),
    {smooth:false,caps:true,range:380})
  f.obstacle(0,0,2.128,1.062)
  for(const k of sides){
    const flank=face(f,0,k*.412,k<0?pi:0)
    const g=carving(flank,{colour:'#c2b59d',range:110})
    g.block(0,h/2+.023,0,1.484,h-.529,.039,.029)
    for(const j of sides)g.block(j*.839,h/2+.02,-.027,.132,h-.427,.102,.019)
    if(style===2)inscription(flank,{text:'WILLIAM HAYES',height:.069,z:.041,y:h/2,colour:'#6f6757',range:55})
  }
  if(style===1)loft(f,basalt,[[h,1.02,.473],[h+.178,.896,.041]].map(([y,a,b])=>
    [[-a,y,b],[a,y,b],[a,y,-b],[-a,y,-b]]),{smooth:false,caps:true})
}

function yardCross(x,z){
  const f=site(0,0,x,z,-.231)
  const base=[[0,.683],[.137,.683],[.161,.544],[.315,.544],[.334,.418],[.412,.418],
    [.491,.344],[.641,.268],[.671,.291],[.716,.291],[.741,.23]]
  loft(f,pale,base.map(([y,r])=>square(r,y)),{caps:true,smooth:false})
  f.obstacle(0,0,1.369,1.369)
  revolve(f,pale,[[.74,.242],[.822,.235],[.883,.181],[2.697,.124],[2.734,.197],
    [2.777,.207],[2.829,.238],[2.898,.224],[2.953,.189]],{steps:8,faceted:true,caps:true})
  for(let i=0;i<4;i++){
    const g=face(f,0,0,i*pi/2)
    g.box(0,3.199,.099,.256,.573,.134,stone)
    for(const k of sides){
      g.box(.151*k,3.148,.146,.061,.458,.072,stone)
      g.beam(.161*k,3.356,.155,0,3.549,.155,.067,stone)
    }
    const panel=carving(g,{y:3.118,z:.174,range:85})
    panel.oval(0,.119,0,.047,.058,.027,7)
    panel.tube([[0,.066,0],[0,-.141,0]],.058,{scale:t=>.719+t*.37})
  }
  revolve(f,pale,[[3.48,.186],[3.552,.201],[3.67,.062],[3.718,.057]],{steps:8,faceted:true,caps:true})
  f.box(0,3.893,0,.067,.37,.077,stone)
  f.box(0,3.948,0,.242,.073,.073,stone)
}

function graveyard(){
  yardCross(856.64,164.464)
  chest(854.12,165.934,1.066)
  chest(841.774,157.892,.898,1)
  chest(843.45,151.859,1.391)
  chest(858.95,154.55,.774,2)
  chest(869.524,156.593,.938)
  chest(876.451,151.419,.843,1)
  chest(864.56,169.344,1.064)
  const hearne=site(0,0,855.38,155.521,pi/2-.211)
  memorial(hearne,.876,1.273,2,'THOMAS HEARNE','1735')
  // Survey axes for the short runs in the photographs. Break the rows
  // at the two gravel forks. Leave the tombs clear of neighbouring kerbs.
  for(const [x,z,n,dx,dz] of [[839.28,156.89,4,.311,1.854],[841.617,160.217,3,.227,1.789],
    [849.146,158.717,4,1.921,-.591],[848.567,161.142,3,1.984,-.484],
    [851.868,150.47,4,1.648,-.331],[862.82,147.498,3,1.734,-.481],
    [873.914,148.774,4,1.644,-.372],[873.39,151.693,4,.316,1.916],
    [876.624,154.434,5,.362,1.93],[865.19,154.398,4,1.733,-.329],
    [861.16,160.399,4,1.94,-.49],[858.784,162.853,7,1.839,-.364],
    [861.613,165.629,6,1.942,-.27],[852.921,168.535,5,1.927,-.29],
    [850.666,171.16,7,1.877,-.297],[847.223,173.097,6,1.917,-.306],
    [845.293,176.882,10,1.871,-.252],[868.644,169.491,4,1.916,-.299]]){
    for(let i=0;i<n;i++){
      const a=x+i*dx+.094*Math.sin(i*8),b=z+i*dz+.143*Math.cos(i*3.88)
      const f=site(0,0,a,b,pi/2-.228+.087*Math.sin(a*2.19))
      const kind=(i+Math.floor(x))%4,h=.991+.272*Math.cos(a*7+b)
      memorial(f,.691+.127*Math.sin(b*4.24),h,kind)
      if(i%3===1){
        f.box(0,.031,.696,.636,.117,1.29,stone)
        f.box(0,.169,1.345,.49,.492,.102,stone)
      }
    }
  }
}

// POX0096080 and POX0096146. The porch cedar carries its branches
// above the gravel. Keep the yews narrow at the fork between the paths.
// Exact positions and the extent of the eastern planting are inferred.
function planting(ground){
  landmarkTree(ground,845.848,157.14,10.944,'cedar',{worldSpace:true,spread:.71})
  for(const [x,z,h] of [[879.37,149.6,8.3],[875.85,175.87,8.4]])
    broadleaf(ground,...world(x,z),h,true)
  for(const [x,z,h] of [[838.99,170.08,6.4],[840.18,172.168,3.8],[842.28,168.791,3.2],
    [845.607,168.916,3.19],[847.839,166.366,3.447],[850.183,164.358,3.1],
    [847.525,163.215,3.32],[851.886,155.643,2.85],[851.486,162.571,2.495],
    [853.256,160.75,2.944],[857.557,155.949,2.572],[865.99,153.119,2.595],
    [877.748,143.788,5],[872.451,172.855,5.36]])
    standard(ground,...world(x,z),h,'yew',{spread:.44})
  for(const [x,z,h] of [[838.66,165.52,1.79],[839.23,167.37,1.38],[840.011,167.999,1.2],
    [859.43,159.31,1.12],[860.14,157.95,1.82],[873.579,163.471,1.669],
    [875.254,163.83,1.229],[865.972,175.377,1.384],[867.531,176.328,1.171],
    [878.51,147.98,1.568],[879.34,146.53,1.111],[879.99,151.769,1.543]])
    shrub(ground,...world(x,z),h)
}

export function churchyard(ground){
  entrance()
  graveyard()
  planting(ground)
  boundary(835.17,149.02,837.9,176.42,true)
  boundary(837.9,179.31,843.98,180.14,false)
  for(const [x,z,h] of [[907,181,11],[917,165,10],[925,124,8]])tree(ground,...world(x,z),h)
}
