import * as T from 'three'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {run,face,shell,pitch,wall,stack,opening,sash,door,arch,trim,slate,pane,iron,oak,gilt,cream,sides,pi} from '../central/highSouthStone.js'

// Between Cowley and Iffley Roads. The OS plan fixes the streets, setbacks,
// rear wings and plot divisions. The EA surface and oblique Earth views
// distinguish the tall Iffley houses from the low terraces around the mill.
// The shop uses follow Kelly’s 1895, p.208, and the 1893 numbering tables.
// Lettering, stock and some colours are interpretations for 1897.
export const plainSouthViews=[
  ['Cape of Good Hope',1271.56,546.81,126,1.68,8],
  ['Iffley Road',1299.2,595.64,114,1.69,12],
  ['Circus Terrace',1414.4,615.63,134,1.7,8],
  ['Cricketers’ Arms',1369.37,714.96,41,1.7,11],
  ['Temple Street',1484.4,721.75,229,1.7,7],
  ['Cowley Road and Temple Street',1525.89,652.02,249,1.7,10],
  ['The Plain from the southeast',1416.41,679.79,312,97,-32]
]
const red='#a65b45',brick='#985341',terracotta='#904835',brown='#835243'
const straw='#c6a370',buff='#b99161',yellow='#bd995c',stucco='#d7cdb8',light='#e3dac9'
const tile='#7c4539',flashing='#626163',green='#1d3e36',blue='#273846',port='#602c27'

// The 25-inch polygon and the Plain postcard show Drinkwater's 1892 pub
// already cut back to make space for the road. Its ridge runs around the
// splayed corner to meet the two timbered cross gables towards the rear.
function cape(){
  const base=site(0,0,1295.5,565.5)
  const eaves=7.256
  const corners=[[15.156,1.91],[8.769,-2.561],[2.992,-6.737],[-.91,-8.022],
    [-4.36,-7.643],[-6.661,-4.704],[-6.48,-.626],[-3.074,4.919],[1.206,12.186]]
  const ridges=[[12.013,-.241],[6.916,.63],[1.166,-3.352],[-.474,-3.761],
    [-2.016,-3.326],[-2.708,-2.512],[-2.795,-1.182],[.597,3.821],[-.878,8.461]]
  const points=[]
  function facet(a,b,c,d){
    points.push(...a,...b,...c)
    if(d)points.push(...a,...c,...d)
  }
  const down=([x,z])=>[x,eaves,z],up=([x,z])=>[x,10.872,z]
  for(let i=0;i<corners.length;i++){
    const j=(i+1)%corners.length,[a,b]=corners[i],[A,B]=corners[j]
    const f=face(base,(a+A)/2,(b+B)/2,-Math.atan2(B-b,A-a))
    const w=Math.hypot(A-a,B-b)
    f.box(0,eaves/2-.678,-.325,w+.139,eaves+1.356,.673,red)
    f.block(0,-.361,w,.824)
    for(const y of [.44,3.536,6.998,7.224])f.box(0,y,.039,w+.119,.146,.349,y>6?terracotta:buff)
    if(i>0&&i<7){
      facet(down(corners[i]),down(corners[j]),up(ridges[j]),up(ridges[i]))
      base.beam(...down(corners[i]),...up(ridges[i]),.121,tile)
      base.beam(...up(ridges[i]),...up(ridges[j]),.184,tile)
    }
    if(i===0||i===7){
      const h=3.616
      f.gable(0,eaves,-.119,.291,h,w,light,pi/2)
      f.box(0,eaves,.039,w,.169,.261,oak)
      for(const k of sides){
        f.beam(k*w*.51,eaves,.118,0,eaves+h,.118,.177,tile)
        f.beam(k*w*.401,eaves+.069,.111,k*w*.203,eaves+h*.566,.111,.136,oak)
        f.box(k*w/4,eaves+h/2,-3.219,Math.hypot(w/2,h)+.164,.128,6.552,tile,0,-k*Math.atan2(2*h,w))
        for(let t=1;t<6;t++){
          const u=w*t/12,ht=h*(1-t/6)
          f.box(k*u,eaves+ht/2,.043,.113,ht,.198,oak)
        }
        for(const y of [1.982,5.362])opening(f,k*1.361,y,2.083,2.156,2,1)
      }
      opening(face(f,0,.119),0,8.534,1.093,1.193,2,1)
      continue
    }
    if(i===8){
      for(const y of [1.911,5.159])for(let t=-2;t<=2;t++)sash(f,t*3.024,y,1.198,1.737)
      continue
    }
    f.box(0,.439,.096,w,.793,.191,brown)
    if(i===1||i===6){
      const k=i===1?1:-1
      const entry=k*1.487
      opening(f,-k*1.392,1.973,2.121,1.924,3)
      opening(f,-k*1.442,5.462,2.188,2.065,3)
      opening(f,entry,5.462,2.636,2.065,3)
      door(f,entry,1.655,2.851,oak)
      f.box(entry,2.976,.279,1.861,.362,.124,pane)
      for(const t of sides)f.box(entry+t*1.034,1.589,.183,.247,3.681,.557,trim)
      f.sign(i===1?'COWLEY ROAD':'IFFLEY ROAD',entry,3.317,.296,2.74,.259,green,gilt)
    }else{
      const mid=i===4
      const v=w-.562
      f.box(0,1.713,.073,w,3.654,.171,trim)
      const b0=face(f,0,.164)
      opening(b0,0,1.991,v,2.198,mid?4:3)
      opening(f,0,5.48,v,2.015,mid?4:3)
      const fascia=i===3?'CAPE':i===4?'OF GOOD':i===5?'HOPE':''
      f.box(0,3.692,.14,w+.11,.618,.363,green)
      if(fascia)f.sign(fascia,0,3.699,.325,w-.068,.507,green,gilt)
      if(mid){
        f.gable(0,7.066,-.075,.263,2.319,w,cream,pi/2)
        for(const k of sides){
          f.box(k*w/4,8.216,-1.128,Math.hypot(w/2,2.326)+.088,.126,2.423,tile,0,-k*Math.atan2(4.636,w))
          f.beam(k*w/2,7.06,.154,0,9.422,.154,.162,oak)
          for(const u of [.337,.732,1.124]){
            const h=2.327*(1-u*2/w)
            f.box(k*u,7.072+h/2,.124,.103,h,.139,oak)
          }
        }
        f.box(0,8.208,.117,.133,2.192,.117,oak)
        f.box(0,7.108,.088,w,.148,.166,oak)
      }
    }
  }
  // Fold the inner slopes into the lead valley behind the hips.
  const valley=[.99,7.657,1.142]
  for(let i=1;i<7;i++)facet(up(ridges[i]),up(ridges[i+1]),valley)
  facet(up(ridges[7]),up(ridges[1]),valley)
  facet(up(ridges[7]),up(ridges[1]),up(ridges[0]),up(ridges[8]))
  facet(up(ridges[8]),up(ridges[0]),down(corners[0]),down(corners[8]))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:tile,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  base.add(mesh)
  base.block(1.543,1.091,9.841,9.218)
  for(const [x,z] of [[2.428,-1.211],[4.992,1.756],[.322,2.481]]){
    stack(base,x,10.371,z,4,red)
    base.box(x,11.862,z,1.927,.322,.961,terracotta)
  }
}
function attic(f,x,h,w,r,c,d=3.722){
  f.gable(x,h,-.036,.273,r,w,c,pi/2)
  for(const k of sides){
    f.box(x+k*w*.25,h+r/2,-d/2,Math.hypot(w/2,r)+.13,.119,d+.198,slate,0,-k*Math.atan2(2*r,w))
    f.beam(x+k*w*.518,h,.114,x,h+r+.104,.114,.115,cream)
  }
  if(w>2.843)opening(face(f,0,.119),x,h+r*.322,1.497,1.193,2,0)
  else sash(face(f,0,.119),x,h+r*.302,1.037,1.039,2)
}
function bay(f,x,bottom,n,dy,c){
  const h=dy*n
  f.box(x,bottom+h/2-.427,.437,2.214,h+.851,.939,c)
  f.obstacle(x,.448,2.293,.937)
  for(let j=0;j<n;j++){
    const y=bottom+dy*(j+.51)
    sash(face(f,x,.909),0,y,1.457,dy*.625,2)
    for(const k of sides){
      const s=face(f,x+k*1.096,.53,k*.771)
      s.box(0,y,-.128,.982,dy,.244,c)
      sash(s,0,y,.619,dy*.625,1)
      for(const v of [0,dy])s.box(0,bottom+j*dy+v,.041,1.062,.146,.294,trim)
    }
    f.box(x,bottom+j*dy,.524,1.886,.172,1.036,trim)
  }
  f.box(x,bottom+h,.516,1.976,.171,1.091,trim)
  f.box(x,bottom+h+.219,.433,2.068,.144,1.266,flashing,0,0,.229)
}
function headed(f,x,y,w,h,n,c){
  sash(f,x,y,w,h,n)
  f.box(x,y+h*.5+.149,.138,w+.365,.198,.228,c)
  f.box(x,y+h*.5+.196,.171,.187,.352,.241,trim)
}
function fence(f,w,d,gate){
  for(const k of sides){
    const end=k*w*.5,inner=gate+k*.617
    const span=Math.abs(end-inner),p=(inner+end)/2
    if(span<.152)continue
    f.box(p,-.014,d,span,.646,.232,brown)
    f.box(p,.329,d,span,.096,.294,cream)
    f.box(p,.877,d,span,.052,.074,iron)
    for(const u of [inner,end])f.box(u,.352,d,.131,1.337,.147,iron)
    const n=Math.ceil(span/.204)
    for(let j=1;j<n;j++)f.box(end+(inner-end)*j/n,.684,d,.033,.761,.036,iron)
    f.obstacle(p,d,span,.262)
  }
}
function frontage(f,w,name,paint,trade){
  f.box(0,1.166,.099,w,3.789,.267,paint)
  door(face(f,0,.197),0,1.049,2.449,paint)
  f.box(0,1.713,.468,.784,1.109,.088,pane)
  for(const k of sides){
    const x=k*(w+1.3)/4,v=(w-1.786)/2
    f.box(x,1.491,.29,v+.228,1.999,.226,paint)
    f.box(x,1.491,.433,v,1.797,.106,pane)
    f.box(x,.587,.454,v+.214,.111,.532,paint)
    f.box(x,2.233,.547,v,.056,.092,gilt)
    f.box(x,1.48,.586,.059,1.825,.071,paint)
    for(const a of sides)f.beam(x+a*v/2,1.953,.521,x+a*v*.275,2.236,.521,.07,paint)
    for(const u of [.624,w/2-.132]){
      f.box(k*u,1.182,.277,.196,3.358,.561,paint)
      f.box(k*u,2.534,.344,.358,.169,.601,trim)
      f.box(k*u,.317,.368,.281,.243,.533,paint)
    }
    const count=Math.max(3,Math.floor(v/.284))
    for(let j=0;j<count;j++){
      const u=x+v*((j+.5)/count-.5)
      if(trade==='baker')for(let t=0;t<=j%2;t++)f.ball(u,.74+t*.152,.551,.129,.083,.108,t?buff:straw)
      else if(trade==='milk'||trade==='beer'){
        f.cyl(u,.879,.567,.069,.091,.468,trade==='milk'?light:green,8)
        f.cyl(u,1.153,.568,.054,.048,.147,trade==='milk'?cream:green,8)
      }else if(trade==='fruit'){
        f.box(u,.767,.568,.238,.243,.165,oak)
        for(const a of sides)f.ball(u+a*.048,.906,.589,.071,.063,.069,j%2?'#9a4429':'#c3913f')
      }else if(trade==='cloth')f.cyl(u,1.138,.571,.116,.109,.976,[cream,port,blue,green][j%4],9)
      else if(trade==='meat'){
        f.box(u,2.082,.558,.029,.298,.037,iron)
        f.ball(u,1.792,.568,.119,.226,.107,j%2?'#a96f50':'#985743')
      }else{
        f.box(u,.845,.567,.227,.354,.133,[red,straw,buff,cream][j%4])
        f.box(u,.852,.635,.156,.148,.021,light)
      }
    }
  }
  f.box(0,2.856,.328,w,.536,.596,paint)
  f.box(0,3.168,.363,w+.135,.124,.812,paint)
  f.sign(name,0,2.851,.632,w-.146,.489,paint,gilt)
  f.obstacle(0,.257,w,.568)
}

// Rotated OS cuts. The stationing runs away from the Plain, positive
// offsets towards the south-west side of either carriageway.
function axis(x,z,X,Z){
  const l=Math.hypot(X-x,Z-z),c=(X-x)/l,t=(Z-z)/l
  return (u,v)=>[x+c*u-t*v,z+t*u+c*v]
}
const cowley=axis(1310,567,1448,634),east=axis(1458,639,1574,678)
const iffley=axis(1297,578,1378,712),south=axis(1386,724,1439,808)

function wing(f,x,depth,length,width,h,c=brick){
  const r=face(f,x,-depth-length/2,pi/2)
  r.box(0,h/2-.674,0,length,h+1.348,width,c)
  pitch(r,0,h,0,length,width,1.053,slate,c)
  r.block(0,0,length,width)
  if(h>3.9){
    const end=face(r,length/2,0,pi/2)
    sash(end,0,h-1.227,.942,1.263,2)
  }
}
// The shared pair wall takes the main stack. Gate openings line up
// with recessed doors, with the bay projecting inside the little garden.
function dwelling(f,d,h,r,n,c,kind,k=1,front=0,business=null){
  const w=f.w,rear=shell(f,d,h,r,c)
  const step=h/n,tall=n>=3
  const group=w>7.086?3:2
  const gate=group===3?0:k*(w/2-1.041)
  const x=group===3?-w/3:-k*.901
  const lintel=c===buff||c===yellow||c===straw?terracotta:trim
  const bow=kind==='oriel'||kind==='gabled'||kind==='bay'?Math.min(n-1,2):kind==='canted'?1:0
  if(bow)bay(f,x,0,bow,step,kind==='gabled'?cream:light)
  f.box(0,.274,.026,w,.197,.158,brown)
  if(kind==='pair'||kind==='oriel'||kind==='gabled'){
    for(let j=1;j<n;j++)f.box(0,j*step+.031,.046,w,.138,.142,lintel)
    for(const t of sides)f.box(t*(w/2-.092),h/2,.026,.204,h,.136,lintel)
  }
  if(business)frontage(f,w,...business)
  else{
    door(f,gate,.913,tall?2.335:2.246,k===1?green:port)
    if(front>0)fence(f,w,front,gate)
    if(tall){
      f.cyl(gate,2.337,.136,.481,.481,.097,pane,16,0,pi/2)
      arch(f,gate,2.343,.563,.484,.226,.123,lintel)
      for(const t of sides)f.beam(gate,2.329,.223,gate+t*.26,2.712,.223,.041,trim)
    }
  }
  for(let j=0;j<n;j++){
    const y=step*(j+.555),ht=step*(tall&&j===n-1?.504:.601)
    if(j||!business){
      if(j>=bow)headed(f,x,y,Math.min(1.398,w*.286),ht,2,lintel)
      if(j)headed(f,gate,y,1.039,ht,2,lintel)
      if(group===3)headed(f,-x,y,1.432,ht,2,lintel)
    }
    if(j)sash(rear,-x,y,1.143,ht,2)
  }
  if(kind==='gabled'){
    attic(f,x,h-.042,Math.min(w-.119,4.318),r+.268,cream)
    f.box(x,h-.098,.141,3.713,.123,.317,cream)
  }else if(kind==='dormer'){
    const b=face(f,-k*.367,-.468)
    b.box(0,h+.337,-.703,1.683,.893,1.449,c)
    attic(b,0,h+.758,1.697,1.162,c,2.378)
    opening(b,0,h+.413,1.122,1.243,2)
  }else if(kind==='flat'){
    f.box(0,h+.269,.007,w,.652,.393,c)
    f.box(0,h+.611,.052,w+.014,.15,.492,trim)
  }
  if(k===1||group===3)stack(f,-w/2+.418,h+r-.243,-d/2,3,c===red?brick:brown)
  return f
}
function shopfronts(){
  // The old house numbers ran back towards the Plain. These are the
  // even numbers assigned in 1891–92 and used in Kelly's 1893 directory.
  const shops={
    8:['BOOT MAKER',green,'cloth'],36:['E. HERMAN',port,'baker'],38:['R. W. MATTINGLY',green,'meat'],
    48:['W. MILLIN & SON',green,'cloth'],52:['W. LEE',blue,'grocer'],54:['T. BIRT & SON',port,'grocer'],
    56:['W. WIXON',port,'meat'],64:['W. E. ANDREWS',oak,'milk'],66:['C. CRIPPS',blue,'cloth'],
    70:['FRUITERER',green,'fruit'],72:['A. GRAHAM',port,'baker'],74:['BAUGHAN & HICKS',blue,'grocer'],
    76:['HAIR DRESSER',green,'milk'],78:['W. BARRINGTON',port,'beer'],
    82:['JESSE JONES',oak,'meat'],84:['E. RADBONE & SON',green,'grocer'],86:['G. W. TURNER',port,'cloth'],
    88:['DRAPERY',port,'cloth'],90:['G. W. TURNER',port,'cloth'],92:['W. H. BRAKSPEAR & SONS',green,'beer']
  }
  // One measured span for each party wall. Successive ranges advance
  // to the footway, leaving the earlier cottage gardens behind the shops.
  function group(line,n,edges,v,V,d,h,r,levels,c,kind,front=0,out=0){
    const start=edges[0],end=edges.at(-1)
    const p=u=>line(u,v+(V-v)*(u-start)/(end-start))
    let last
    for(let j=1;j<edges.length;j++){
      const a=edges[j-1],b=edges[j],no=n+2*(j-1),k=j%2===1?-1:1
      const f=run(...p(b),...p(a))
      const style=Array.isArray(kind)?kind[j-1]:kind
      const finish=Array.isArray(c)?c[j-1]:c
      dwelling(f,d,h,r,levels,finish,style,k,front,shops[no])
      if(out)wing(f,k*(f.w/2-1.158),d,out,2.311,h-.242,finish)
      last=f
    }
    return last
  }
  group(cowley,2,[4.435,15.374],.392,1.551,6.112,7.163,3.242,2,brown,'gabled')
  group(cowley,4,[16.146,20.45,24.742],1.582,1.887,7.15,5.551,2.188,2,red,'plain')
  group(cowley,8,[24.742,29.198,33.567],1.887,2.226,8.621,5.697,2.335,2,brick,'plain')
  group(cowley,12,[33.567,37.818,42.041,46.424],2.226,2.524,8.225,8.467,2.863,3,straw,'dormer')
  group(cowley,18,[46.424,54.431,59.813,64.569,69.376,74.028,78.983],7.101,7.932,7.721,5.839,2.046,2,
    [brick,red,brick,brown,red,brick],'plain',3.692,3.895)
  group(cowley,30,[78.983,84.62,89.677,95.174],7.932,8.077,7.609,6.127,2.182,2,
    [brick,red,stucco],['plain','plain','canted'],3.471,3.445)
  group(cowley,36,[95.174,100.524,106.024,111.947],8.077,7.357,8.464,6.082,2.26,2,[stucco,brick,light],'plain')
  group(cowley,42,[111.947,117.493,123.206],7.357,7.902,8.124,5.752,2.278,2,stucco,'plain',2.256)
  group(cowley,46,[123.206,128.622,133.745],7.902,7.121,8.447,6.075,2.118,2,[stucco,brown],['canted','plain'])
  group(cowley,50,[133.745,139.808,144.968,155.281],5.574,4.533,10.228,6.317,2.039,2,[cream,light,brick],['bay','plain','plain'])
  group(east,56,[.551,5.444,10.152,15.506],1.116,.934,9.161,6.331,2.387,2,buff,'plain',0,3.221)
  group(east,62,[15.506,20.314,24.744,30.138],.934,.935,9.713,6.437,2.478,2,[brick,red,brick],'plain')
  const corner=group(east,68,[33.191,38.631,42.862,47.728,52.371,57.181,63.002],1.225,1.175,9.409,5.866,2.257,2,
    [brick,brick,red,brown,brick,brick],'plain',0,3.23)
  const flank=face(corner,-corner.w/2,-4.706,-pi/2)
  for(const u of [-2.661,.214]){
    sash(flank,u,4.441,1.289,1.673,2)
    sash(flank,u,1.581,1.286,1.718,2)
  }
  door(flank,2.997,1.105,2.243,port)
  // The Prince of Wales on Temple Street shared the site with the
  // volunteer brigade. Its stables occupy the long strip behind.
  const inn=run(...east(89.487,5.159),...east(78.757,4.822))
  shell(inn,9.752,6.824,2.241,stucco)
  frontage(inn,inn.w,'PRINCE OF WALES',green,'beer')
  const side=face(inn,inn.w/2,-4.865,pi/2)
  for(let i=-1;i<=1;i++){
    sash(inn,i*3.338,5.172,1.506,1.914)
    sash(side,i*2.67,5.188,1.364,1.755)
    if(i)sash(side,i*2.67,1.817,1.429,1.949)
  }
  door(side,0,1.368,2.573,green)
  side.sign('PRINCE OF WALES',0,3.298,.391,6.875,.506,green,gilt)
  stack(inn,3.981,8.482,-5.119,4,brick)
  group(east,82,[89.487,94.422,100.497],2.546,3.534,11.843,6.8,2.519,2,[stucco,red],'flat')
  group(east,86,[100.497,105.872,112.276,118.747,124.846],3.534,6.153,14.896,10.03,2.937,3,[straw,buff,brick,red],'pair')
}
function villas(){
  function line(p,first,edges,v,V,d,h,r,n,colors,types,setback){
    const start=edges[0],end=edges.at(-1)
    const at=u=>p(u,v+(V-v)*(u-start)/(end-start))
    for(let j=1;j<edges.length;j++){
      const no=first+2*(j-1),f=run(...at(edges[j-1]),...at(edges[j]))
      const c=Array.isArray(colors)?colors[j-1]:colors
      const style=Array.isArray(types)?types[j-1]:types,k=j%2?1:-1
      const bar=no===43
      dwelling(f,d,h,r,n,c,style,k,bar?0:setback,bar?['CRICKETERS’ ARMS',green,'beer']:null)
      if([1,3,5,7,11,13,19,21,23,27,29,31,33,35,39,41,55,57,59,61,67,69,73].includes(no))
        wing(f,k*(f.w/2-1.094),d,3.294,2.171,h-1.869,c)
      if(no===17||no===43||no===45){
        const t=no===43?1:-1,ret=face(f,t*f.w/2,-d/2,t*pi/2)
        for(let i=0;i<n;i++)for(const a of sides)sash(ret,a*d*.231,(i+.559)*h/n,1.266,1.792,2)
        if(bar){
          door(ret,0,1.277,2.667)
          ret.sign('CRICKETERS’ ARMS',0,3.107,.374,7.776,.459,green,gilt)
        }
        if(no===17)f.sign('IVY DENE',0,2.947,.357,1.731,.276,green,gilt)
      }
    }
  }
  // Eight late Victorian houses, Ivy Dene and Portland Terrace,
  // Rose Cottage, the two pairs of villas, then the Cricketers' Arms.
  line(iffley,1,[13.402,18.925,24.371,29.961,35.867],-3.141,-3.373,9.076,9.464,3.356,3,straw,['gabled','gabled','oriel','gabled'],2.97)
  line(iffley,9,[35.867,40.843,45.921,51.234,55.617],-3.373,-3.68,8.588,8.752,3.227,3,[brick,red,red,brick],['oriel','oriel','gabled','oriel'],2.865)
  line(iffley,17,[62.597,75.541],-4.098,-4.06,7.262,6.614,3.811,2,buff,'gabled',3.419)
  line(iffley,19,[77.978,83.328,88.952,94.488,100.047],-3.354,-3.431,7.711,8.784,2.919,3,brick,'pair',2.735)
  line(iffley,27,[100.047,105.386],-3.431,-3.486,7.643,5.853,2.293,2,stucco,'plain',2.656)
  line(iffley,29,[105.386,110.847,116.199],-3.486,-3.623,7.768,8.734,2.916,3,brown,'bay',2.747)
  line(iffley,33,[121.851,127.172,132.695],-6.64,-6.703,11.291,8.493,3.658,3,red,'oriel',5.356)
  line(iffley,37,[138.167,143.652,149.382,154.745,160.854],-4.838,-4.813,10.482,10.151,3.315,3,
    [brick,red,brick,brown],['oriel','oriel','oriel','plain'],3.813)
  line(south,45,[-1.312,4.992,10.014,15.185,20.676,26.316],-5.097,-5.196,13.067,11.732,3.344,4,red,'oriel',3.541)
  line(south,55,[26.316,31.654,37.119,41.795,47.817],-5.196,-5.417,9.581,6.564,2.72,2,[stucco,brick,brick,red],'canted',3.528)
  line(south,63,[59.238,67.612,73.394],-5.048,-5.147,9.435,6.792,2.987,2,red,['plain','pair'],4.11)
  line(south,67,[73.394,78.919,83.244,88.077,93.124],-5.147,-5.089,8.406,6.658,2.812,2,brick,'pair',3.588)
  line(south,75,[95.127,103.211],-3.111,-3.068,13.621,7.381,3.026,2,brown,'plain',2.506)
}
export function plainSouth(s){
  cape()
  shopfronts()
  villas()
  sideStreets(s)
}

// The turn in each street has its own measured bearing. Short rows allow
// the end walls to step independently where the former plots narrowed.
function sideStreets(g){
  const circus=axis(1375,721,1417,692),bend=axis(1417,692,1454,632)
  const temple=axis(1406,771,1488,720),corner=axis(1488,720,1524,656)
  const stock=axis(1434,819,1538,751),last=axis(1538,751,1578,680)
  function row(ref,a,b,A,B,n,d,h,c,r,off=0){
    const at=i=>ref(a+(A-a)*i/n,b+(B-b)*i/n)
    for(let j=0;j<n;j++){
      const f=run(...at(j),...at(j+1)),k=j%2?1:-1
      const material=Array.isArray(c)?c[j]:c
      const rear=shell(f,d,h,r,material)
      const x=k*(f.w/2-.897),u=-k*.717
      door(f,x,.917,2.218,k===1?port:green)
      headed(f,u,1.686,1.279,1.628,2,material===red?buff:trim)
      for(const i of [u,x])sash(f,i,h-1.471,1.057,1.529,2)
      sash(rear,u,h-1.473,1.061,1.496,2)
      if(j%2===0)stack(f,k*(f.w/2-.514),h+r-.282,-d/2,3,brown)
      if(off)wing(f,x,-.082+d,off,1.968,h-.782,material)
    }
  }
  // Circus Street narrows against the former circus yard. Only the short
  // runs marked as built on the early OS occupy the outside of the bend.
  row(circus,40.111,-1.618,56.496,-4.887,3,7.716,5.847,[red,brick,brick],2.09)
  row(circus,54.792,4.916,37.213,7.019,4,7.071,6.238,[brown,red,red,brick],2.131,2.475)
  row(bend,33.761,9.581,1.593,5.493,7,6.572,5.966,brick,2.175,3.006)
  wall(...circus(25.412,-1.542),...circus(40.036,-1.419),2.122,brick)
  wall(...circus(24.047,7.246),...circus(37.086,7.104),1.899,brick)
  wall(...bend(14.411,-2.433),...bend(50.316,.137),1.921,brown)
  wall(...bend(39.102,9.878),...bend(55.451,8.499),2.074,brown)
  row(temple,35.561,-6.046,50.802,-5.641,3,7.284,6.174,[red,brown,red],2.011,3.253)
  row(temple,50.802,-5.641,76.841,-5.668,6,7.841,5.924,brick,2.272,2.316)
  row(temple,76.841,-5.668,92.787,-6.931,3,7.107,6.563,[red,red,brick],2.774,3.116)
  row(temple,99.002,4.074,83.706,7.134,3,8.212,5.891,[brick,stucco,brown],2.252,2.193)
  row(corner,15.746,-4.276,38.986,-4.937,5,7.227,6.319,[stucco,brick,red,brown,brick],2.096,2.297)
  row(corner,31.424,5.331,5.644,5.269,5,8.103,6.191,[brown,red,brick,brick,red],2.644,3.112)
  row(stock,93.115,-5.516,114.621,-5.732,5,7.178,5.936,[red,brick,brick,stucco,brick],2.131,3.541)
  row(stock,114.621,-5.732,124.338,-7.114,2,6.954,5.691,red,2.321,3.041)
  row(last,8.734,-4.896,26.847,.179,4,7.502,6.251,[red,brown,brick,red],1.909,2.619)
  // Small stock yards trailing back from the shop rows.
  function shed(p,q,d,h,r,c=brick,roof=slate){
    const f=run(...p,...q)
    const back=shell(f,d,h,r,c,roof)
    const n=Math.max(1,Math.floor(f.w/4.5))
    for(const s of [f,back])for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      if(j===0)door(s,x,1.984,2.286)
      else opening(s,x,h*.556,1.818,1.474,3,1)
    }
    return f
  }
  shed([1300.131,577.772],[1303.644,575.399],1.865,2.967,1.312,brown,tile)
  shed([1330.348,618.321],[1336.772,608.747],3.813,3.319,1.342)
  shed([1380.349,640.112],[1378.412,644.676],5.262,3.686,1.147)
  shed([1420.312,670.093],[1438.112,642.153],3.489,3.011,1.182,brown)
  shed([1496.461,686.221],[1477.459,679.867],3.277,3.621,1.33,brick,tile)
  const fire=shed([1519.585,686.142],[1525.382,673.218],4.82,4.923,2.148)
  fire.sign('VOLUNTEER FIRE BRIGADE',0,3.664,.254,8.774,.651,port,gilt)
  shed([1540.623,709.47],[1546.362,700.757],4.643,3.356,1.247,brown)
  shed([1485.904,733.626],[1496.554,747.781],4.129,3.924,1.327,brick,tile)
  // Victoria Saw Mill. The hatching encloses a long works range along
  // the east side of the empty yard. Industrial fittings are inferred.
  const works=shed(stock(80.43,-7.085),stock(81.643,-38.336),10.442,5.968,2.992,brown)
  const end=face(works,-works.w/2,-5.221,-pi/2)
  end.sign('VICTORIA SAW MILL',0,4.273,.316,8.316,.652,green,gilt)
  door(end,0,3.149,3.564)
  works.cyl(7.132,6.39,-1.469,.508,.914,14.693,brick,12)
  works.cyl(7.132,13.711,-1.469,.657,.682,.329,terracotta,12)
  for(const [u,v] of [[55,-18],[66,-24],[57,-36],[69,-31],[55,-27]]){
    const pile=site(0,0,...stock(u,v),-.571)
    for(let j=0;j<6;j++)pile.box(0,j*.197+.135,0,6.141-j*.26,.172,1.821,j%2?buff:straw)
    pile.obstacle(0,0,6.14,1.821)
  }
  // Side and back fences at the changes of axis. Each has a separate
  // datum and a buried foot to follow the measured fall of these plots.
  for(const [ref,a,b,A,B,n] of [
    [iffley,80,-13,113,-25.6,6],[iffley,123,-18,155,-32,5],
    [south,4,-19,46,-36,7],[south,65,-16,95,-39,5],
    [cowley,54,19,77,24,4],[cowley,108,23,130,35,4],
    [east,7,14,36,27,5],[east,90,23,120,34,4],
    [temple,40,-16,86,-28,8],[corner,19,-16,38,-27,4],
    [stock,94,-15,114,-26,4]
  ])for(let j=0;j<=n;j++){
    const u=a+(A-a)*j/n
    wall(...ref(u,b),...ref(u,B),1.747,j%2?brick:brown)
  }
  for(const [ref,u,v,U,V] of [
    [temple,16.193,-5.562,35.91,-6.117],[temple,28.91,6.955,80.661,7.329],
    [stock,28.38,-5.557,43.831,-5.771],[stock,51.212,-5.824,77.31,-6.231],
    [stock,45.473,-5.772,46.56,-46.026],[corner,38.315,8.194,52.986,9.213],
    [corner,38.626,-5.684,53.772,-6.707],[last,26.812,.348,60.933,.235]
  ])wall(...ref(u,v),...ref(U,V),1.783,brown)
  for(const [x,z,h] of [[1356,646,6],[1386,669,8],[1381,661,6],[1406,660,7],[1416,689,6],[1406,714,8],
    [1428,732,7],[1444,724,6],[1451,698,9],[1455,689,5],[1471,703,7],[1483,686,6],[1507,732,9],[1522,738,6],
    [1536,714,7],[1548,711,8],[1457,769,9]])tree(g,...world(x,z),h)
}
