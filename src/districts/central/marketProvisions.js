// H. Taunt, HT11025, 1909 (Oxford Covered Market Heritage Statement,
// fig 9). Two hams around Clark's placard, a crowded sloping platter,
// and a large upright basket under the facing counter. Cuts, the make
// of the scales and the folds of the printed wrapping are inferred.
import {Color} from 'three'
import {pi,sides,face} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {mouldings} from '../../architecture/nearby.js'
import {links,roast} from '../../architecture/foodDisplay.js'
import {tradePrint} from '../../architecture/tradePrint.js'

const range=48
const brass=material('brass','#c99c56'),iron=material('iron','#323b36')
const bronze=material('brass','#8b613a'),steel=material('iron','#91908a')
const walnut=material('wood','#6c3d23')
const cane=reliefColour('#bf8e58','wood'),willow=reliefColour('#966634','wood')
const blue=new Color('#35516c'),ware=new Color('#e8dfcc'),string=new Color('#ae8150')
const paper={ornament:'#ede2c8'},parchment=new Color('#d1c2a4')
const circle=r=>samples(6,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t)],true)

// The broad pan stands on the same beam as the small weight table. The
// ends of the lower parallel link hide underneath the two uprights.
function scales(f,x,y,z,hand){
  const turn=(c,u,v,profile)=>revolve(f,c,profile.map(([h,r])=>[y+h,r]),
    {x:x+u,z:z+v,steps:16,range,caps:true})
  f.box(x,y+.031,z,.592,.062,.199,iron)
  f.box(x,y+.065,z,.56,.009,.177,bronze)
  for(const k of sides){
    const u=x+k*.209
    f.box(u,y+.074,z,.093,.151,.165,iron)
    f.box(u,y+.183,z,.023,.105,.041,steel)
    for(const l of sides)f.cyl(u,y+.052,z+l*.091,.042,.042,.035,brass,12,0,pi/2)
  }
  f.box(x,y+.119,z,.026,.1,.079,iron)
  f.box(x,y+.169,z,.485,.028,.024,iron)
  f.cyl(x,y+.169,z,.023,.023,.098,brass,12,0,pi/2)
  f.box(x,y+.239,z,.012,.152,.012,brass)
  turn(brass,hand*.209,0,[[.216,.027],[.236,.059],[.242,.113],[.279,.164],[.287,.169],[.29,.161],[.25,.111],[.242,.044]])
  turn(steel,-hand*.209,0,[[.212,.038],[.217,.107],[.226,.108]])
  function weight(u,v,r,h){
    turn(bronze,u,v,[[h,r],[h+.052,.94*r],[h+.059,.51*r],[h+.072,.44*r],[h+.084,.66*r],[h+.094,.58*r]])
  }
  weight(-hand*.209,0,.062,.226)
  for(let i=0;i<3;i++)weight(-hand*(.305-.112*i),.156,.049-i*.006,0)
}

// A thin overhanging flange keeps the setting of the blue line the
// same on the long oval meat dish and the smaller round saucers.
function platter(f,x,y,z,w,d){
  const rim=(h,r)=>samples(22,t=>[x+w*r*Math.sin(2*pi*t),y+h,z+d*r*Math.cos(2*pi*t)],true)
  loft(f,ware,[rim(0,.64),rim(.012,.72),rim(.036,1),rim(.043,.99),rim(.042,.91),rim(.016,.69)],{range,caps:true})
  loft(f,blue,[rim(.037,.998),rim(.041,1)],{range})
  loft(f,blue,[rim(.043,.927),rim(.044,.951)],{range})
}

export function wrapped(f,x,y,z,n,kind){
  const w=.247+.026*(n%2),d=.162,h=.089
  f.box(x,y+h/2,z,w,h,d,paper)
  const draw=mouldings(f,range)
  for(const k of sides){
    const u=x+k*(w/2+.001)
    draw(parchment,[u,y,z-d/2],[u,y,z+d/2],[u,y+h*.67,z])
    draw(parchment,[u,y+h,z-d/2],[u,y+h,z+d/2],[u,y+h*.54,z])
  }
  const cord={ornament:string}
  for(const k of sides){
    f.box(x,y+h+.002,z+k*.04,w+.006,.003,.004,cord)
    for(const s of sides)f.box(x+s*(w/2+.001),y+h/2,z+k*.04,.003,h,.004,cord)
  }
  const label=x+w*.22
  f.box(x-w*.21,y+h+.003,z,.004,.003,d+.004,cord)
  for(const k of sides)f.box(x-w*.21,y+h/2,z+k*(d/2+.001),.004,h,.003,cord)
  if(kind)tradePrint(f,kind,label,y+.046,z+d/2+.001,.122,.068,n)
}

function chops(f,x,y,z,n){
  const lean=new Color(n%2?'#864034':'#994839'),fat=new Color('#e4c498')
  const bone=new Color('#e9d6b2'),seam=new Color('#c37557')
  for(let j=0;j<6;j++){
    const a=x+(j-2.5)*.089,thin=j===5
    // Lay the rib bones towards the back of the dish, overlapping
    // the next cut. The near edge of each chop rests on the enamel.
    const point=(u,v,w)=>[a+u,y+.033+v+.31*u,z+w]
    const shape=[[0,-.078],[.02,-.059],[.063,.005],[.058,.067],
      [.025,.11],[-.034,.111],[-.058,.08],[-.062,.028],[-.028,-.033]]
    const ring=(h,s)=>shape.map(([u,w])=>point(u*s,h,w*s))
    loft(f,lean,[ring(-.013,1),ring(.018,1),ring(.023,.79)],{range,caps:true})
    loft(f,fat,[ring(-.014,1.03),ring(.02,1.03),ring(.024,.82)].map(r=>r.slice(2,8)),{range,closed:false})
    const draw=mouldings(f,range)
    draw(seam,point(-.033,.024,.04),point(.02,.024,.027),point(.047,.024,.009),point(-.016,.024,.042))
    if(!thin)draw(bone,point(-.026,.023,-.039),point(-.011,.023,-.13),point(.007,.023,-.139),point(-.007,.023,-.02))
  }
}

// Keep the rib ends joined in a single rack on the block. Each bone
// emerges from the rolled lean, narrowing above the short chine.
function ribs(f,x,y,z){
  const lean=new Color('#8a392c'),fat=new Color('#e1b693'),bone=new Color('#f0d3a5')
  const section=[[0,.81],[.09,.98],[.43,1],[.81,.91],[1,.77]]
  const rib=(t,a,lift=0)=>{
    const u=t-.5,r=.113-.028*t
    return [x+u*.527,y+(r+lift)*Math.sin(a)+r,z+u*.066+(r+lift)*Math.cos(a)]
  }
  const row=([t,s])=>samples(16,a=>{
    const [u,v,w]=rib(t,2*pi*a)
    return [u,Math.max(y,v*s-.006),w]
  },true)
  loft(f,lean,section.map(row),{range,caps:true})
  loft(f,fat,section.map(([t,s])=>samples(5,tick=>{
    const [u,v,w]=rib(t,.39+tick*1.36,.004)
    return [u,v*s-.006,w]
  })),{range,closed:false})
  for(let i=0;i<7;i++){
    const [u,v,w]=rib(.13+.119*i,1.89)
    sweep(f,bone,[[u,v-.056,w],[u+.011,v+.014,w-.041],[u+.032,v+.063,w-.132]],
      circle(.011),{up:[1,0,0],range,closed:true,caps:true})
  }
}

function block(f,x,y,z){
  const timber=material('wood','#975833')
  revolve(f,timber,[[0,.153],[.023,.169],[.184,.169],[.192,.16]].map(([h,r])=>[y+h,r]),
    {x,z,steps:18,range,caps:true})
  for(const h of [.018,.139])revolve(f,iron,[[y+h,.171],[y+h+.024,.171]],{x,z,steps:18,range})
  // Cleaver laid flat. The rivets pass through both scales of the handle.
  f.box(x-.054,y+.195,z,.15,.006,.113,steel)
  f.box(x-.054,y+.196,z+.054,.15,.007,.006,material('iron','#d4cfbb'))
  f.box(x+.089,y+.205,z-.041,.136,.026,.033,walnut)
  for(const u of [.048,.123])f.cyl(x+u,y+.219,z-.041,.005,.005,.004,brass,8)
}

export function hamper(f,x,y,z){
  const ring=(h,r,course=0)=>samples(28,(t,j)=>{
    const a=2*pi*t,radius=r+(j%2?1:-1)*course
    return [x+.261*radius*Math.sin(a),y+h,z+.201*radius*Math.cos(a)]
  },true)
  loft(f,willow,[ring(0,.75),ring(.435,1),ring(.435,.947),ring(.019,.708)],{range,caps:true})
  // Alternate the rod over and under each upright.
  for(let i=0;i<14;i++){
    const h=i*.031,r=.757+h*.57,step=i%2?.029:-.029
    loft(f,i%3?cane:willow,[ring(h,r,step),ring(h+.019,r+.019,step),ring(h+.029,r+.011,step)],{range})
  }
  for(let i=0;i<14;i++){
    const a=pi*i/7,u=Math.sin(a),v=Math.cos(a)
    f.beam(x+.2*u,y,z+.153*v,x+.265*u,y+.434,z+.204*v,.016,walnut)
  }
  loft(f,cane,[ring(.419,1.025),ring(.445,1.031),ring(.454,.947),ring(.431,.924)],{range})
  for(const k of sides){
    const loop=samples(9,t=>[x+k*.25,y+.427+.098*Math.sin(pi*t),z+.073*Math.cos(pi*t)])
    sweep(f,willow,loop,circle(.012),{range,closed:true,smooth:true,up:[1,0,0]})
  }
}

// The returned empties sit in pairs on the low shelf. On a lidded
// case keep the battens proud of the boards to take the next tier.
export function fruitCase(f,x,y,z,closed){
  const deal=material('wood','#b68959'),rail=material('wood','#8e5d37')
  f.box(x,y+.01,z,.435,.02,.392,deal)
  for(const k of sides){
    const u=x+k*.196
    for(const l of sides)f.box(u,y+.107,z+l*.162,.039,.174,.032,rail)
    for(let j=0;j<3;j++){
      const v=y+.046+j*.061
      f.box(x,v,z+k*.188,.435,.051,.018,deal)
      f.box(x+k*.226,v,z,.017,.051,.39,deal)
    }
    if(closed)f.box(u,y+.225,z,.037,.022,.38,rail)
  }
  if(closed)for(const j of [-1,0,1])f.box(x,y+.204,z+j*.13,.458,.02,.125,deal)
}

export function flowerPots(f,x,y,z,count){
  const clay=new Color('#ae6444'),rim=new Color('#c8825d')
  for(let j=0;j<count;j++){
    const base=y+j*.047
    revolve(f,clay,[[0,.063],[.122,.085],[.127,.091],[.155,.092],[.155,.08],[.014,.056]]
      .map(([v,r])=>[v+base,r]),{x,z,steps:10,range,caps:true})
    revolve(f,rim,[[base+.128,.092],[base+.142,.093]],{x,z,steps:10,range})
  }
}

// A separate run of links hangs from the back rail at the sausage
// shop. Throw a loop across the hook, then let the two ends fall short
// of the clear space needed for packing on the board below.
export function sausageRack(f,x,y,z,n){
  f.beam(x,y+.03,z-.174,x,y,z-.174,.017,iron)
  f.beam(x,y,z-.174,x,y,z,.017,iron)
  f.beam(x,y,z,x,y+.065,z,.017,iron)
  const casing=new Color(n%2?'#99513b':'#bd7762')
  const path=samples(11,t=>[x-.051*Math.cos(pi*t),y+.011*Math.sin(pi*t),z-.019])
  sweep(f,string,path,circle(.004),{up:[0,0,1],closed:true,range,smooth:true})
  for(const k of sides){
    const length=k>0?.36:.48
    for(let j=0;j<(k>0?3:4);j++){
      const ring=t=>samples(8,u=>{
        const a=2*pi*u,r=.005+.026*Math.min(1,t*4,(1-t)*4)
        return [x+k*(.051+.012*Math.sin(pi*t))+r*Math.cos(a),y-(j+t)*.12,z-.019+r*Math.sin(a)]
      },true)
      loft(f,casing,[0,.13,.32,.7,.9,1].map(ring),{range})
    }
    f.beam(x+k*.051,y-length,z-.019,x+k*.052,y-length-.028,z-.008,.006,paper)
  }
}

function parcels(f,x,y,z){
  for(let i=0;i<2;i++){
    const v=face(f,x+.142*(i?1:-1),z,i?.08:-.1)
    wrapped(v,0,y,0,i,'sausage')
    if(!i)wrapped(v,.009,y+.089,0,0,'sausage')
  }
}

// Set out a beam and board by where the shopkeeper works. Keep the
// exposed end of a cutting table clear instead of repeating a full lot.
export function butchersCounter(f,bay,{bays,pitch,offset,deep,stations}){
  const {id,d,z}=bay,clark=id==='clark',opposite=id==='butcher'
  const longSide=d>0,near=longSide?0:bays-1,centre=Math.floor(bays/2)
  for(const [i,lot] of stations.entries()){
    const station=offset+(i+.5-bays/2)*pitch
    const x=station+(clark||opposite?0:lot==='block'?-.127:lot==='balance'?d*.118:0)
    const t=.106-deep/2+(deep>.6&&!clark&&!opposite&&lot==='chops'?.112:0)
    const board=clark||opposite||lot==='balance'||lot==='rib'||lot==='joints'
    const y=board?1.0145:.9515
    if(board)f.box(x,.983,t,Math.min(pitch-.15,.916),.063,Math.min(deep-.03,.599),walnut)
    if(lot==='balance'){
      scales(f,x,y,t,d)
    }else if(lot==='links'){
      const dish=t-.078
      platter(f,x,y,dish,.414,.19)
      links(f,x,y+.016,dish)
      if(i===near)parcels(f,x,y,t+.211)
      else{
        wrapped(f,x-.117,y,t+.207,0,'sausage')
        wrapped(f,x+.145,y,t+.207,0,'sausage')
      }
    }else if(lot==='block'){
      block(f,x-.156,y,t)
      wrapped(f,x+.16,y,t,0)
    }else if(lot==='chops'){
      platter(f,x,y,t,.381,.21)
      chops(f,x,y+.016,t,i)
    }else if(lot==='rib'){
      ribs(f,x,y,t)
    }else if(lot==='parcel'){
      wrapped(f,x+.162*d,y,t,1)
      plateStack(f,x-.197*d,y,t,2)
    }else if(lot==='parcels'){
      for(const k of sides){
        const bundle=face(f,x+.153*k,t+k*.064,k*.105)
        wrapped(bundle,0,y,0,i)
        if(k===d)wrapped(bundle,-.017,y+.089,0,i+1)
      }
    }else{
      const n=lot==='joints'?3:2
      for(let j=0;j<n;j++)roast(face(f,x+(j-(n-1)/2)*.25,t,.15*(j-1)),0,y,0,j+i)
    }
    if((opposite||z<0&&longSide)&&i===centre)hamper(f,x,.025,t)
  }
}

export function cheese(f,x,y,z,n){
  const rind=new Color(n%3?'#be7b36':'#935038'),curd=new Color('#f1d587')
  const angle=n%3?.93:1.54,start=.33-angle/2
  const trace=[[0,.147],[.01,.168],[.12,.168],[.131,.15]].map(([h,r])=>[y+h,r])
  const arc=revolve(f,rind,trace,{x,z,steps:19,range,start:start+angle,angle:2*pi-angle})
  const draw=mouldings(f,range)
  for(const i of [0,-1])for(let j=1;j<arc.length;j++){
    const p=arc[j-1].at(i),q=arc[j].at(i)
    draw(curd,[x,p[1],z],p,q,[x,q[1],z])
  }
  for(const i of [0,-1])for(let j=1;j<arc.at(i).length;j++)
    draw(rind,[x,trace.at(i)[0],z],arc.at(i)[j-1],arc.at(i)[j])
  if(n%2)wrapped(f,x,y+.131,z,0,'cheese')
}

export function plateStack(f,x,y,z,n){
  for(let i=0;i<n;i++)platter(f,x,y+.018*i,z,.167,.167)
}
