import {cutwork} from './kebleTracery.js'
import {Color} from 'three'
import {brickPanel,flatArch} from '../architecture/masonry/brickwork.js'
import {building} from '../architecture/building.js'
import {gableFace} from '../architecture/gable.js'
import {material} from '../architecture/materials.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {pitch} from '../architecture/range.js'
import {portals} from '../architecture/portal.js'
import {facingDepth as leaf} from '../core/facade.js'
import {face,red,blue,stone,buff,slate,stack} from './kebleDetail.js'

const P=Math.PI,R=P/2,sides=[-1,1],eaves=9.98,base=-1.7
const brick=material('brick',red),tile=material('slate',slate)
const cream=new Color(stone),iron='#393537'
const trefoil={rise:.34,cusps:3}

const palette={r:red,c:stone,b:blue}
const diamonds=['crrrbrrr','rcrrrrrc','brcrrrcr','rrrcrcrr','brrrcrrr','rrrcrcrr','brcrrrcr','rcrrrrrc']
const zigzag=['brrrcrrr','rrrcrcrr','brcrrrcr','rcrrrrrc','crrrbrrr']
const check=['ccrr','ccrr','ccrr','rrcc','rrcc','rrcc']

// 76 mm courses, 114 mm headers. Raking beds narrow at each lift,
// keeping the chequers in bond with the eaves below the verge.
function rake(f,y,width,rise,pattern){
  const rows=Math.floor(rise/.076)
  for(let i=0;i<rows;i++){
    const count=Math.floor((width*(1-(i+1)*.076/rise)-.068)/.228)
    if(count<=0)break
    const row=pattern[i%pattern.length]
    const n=(row.length-count%row.length)%row.length
    brickPanel(f,{width:count*.228,rows:1,surface:true,palette,pattern:[row.slice(n)+row.slice(0,n)],
      positions:[{x:0,y:y+i*.076}]})
  }
}

function verge(f,w,y,rise){
  const apex=y+rise
  for(const k of sides)f.beam(k*(w/2+.07),y,.043,0,apex+.12,.043,.162,buff)
  const draw=mouldings(f,190),metal=new Color(iron)
  revolve(f,metal,[[apex,.026],[apex+.59,.021],[apex+.64,.055],[apex+.705,.046],[apex+.74,.002]],
    {z:.043,steps:6,range:190})
  for(const k of sides){
    const path=Array.from({length:21},(_,j)=>{
      const a=j*P/10
      return [k*(.097-.097*Math.cos(a)),apex+.36+.12*Math.sin(a)]
    })
    section(path,[[-.014,.032],[.014,.032],[.014,.057],[-.014,.057],[-.014,.032]],(...q)=>draw(metal,...q))
  }
}

function bands(f,mitres,top=eaves,stopAt=[]){
  for(const y of [.55,1.29,1.89,2.19,3.65,4.29,4.68,5.15,6.41,6.82,8.34])
    if(y<top)f.moulding({y,mitres,stopAt,colour:y===4.68||y===1.89?blue:stone,
      profile:[[-.01,-.046],[.013,-.046],[.013,.046],[-.01,.046]]})
  for(const y of [.48,3.51,6.71,9.81])if(y<top)f.moulding({y,mitres,stopAt,colour:buff,
    profile:[[-.01,-.07],[.105,-.07],[.105,.012],[.023,.076],[-.01,.076]]})
}

function landing(order,f,id,x,sill,width,height){
  // Landow 1d, two stacked trefoils under each small head, with a
  // common eye. Keep the lower transoms through both lights.
  const light={tiers:[{head:1.35},{...trefoil,head:2.88},{head:height-1.79},
    {...trefoil,head:height-1.21,arch:.27},{rise:.3,cusps:3}]}
  cutwork(order,f,{id,x,sill,width,height,lights:2,rise:.96,jamb:.094,mullion:.099,rail:.092,pitch:.235,
    design:{tiers:[{head:height-.625,arch:.424,lights:[light,light]},
      {roundel:{radius:.209,foils:4,y:height-.36}}]},bars:3})
}

// OHC POX0144030 (1875) and AD 62/3/30. Seven arches above the
// string, with the two outside ones bricked in on Parks Road. The
// central three heads over the transom are higher than the flanking two.
function gate(p,portal){
  const width=7.6,depth=12.05,top=13.78,rise=3.06
  const front=face(p,5.2,0,R),rear=face(front,0,-depth,P)
  const b=building(front,{id:'keble/gate',period:1908,width,depth,base,eaves:top,wall:brick,
    source:'POX0144030 (1875), Keble AD 62/3/30, Google Street View July 2026 tTv_D7vW3rRdLJ8qN1GKjA.',
    inferred:'Portal section, inner passage ribs, rear glazing and side returns.',roof:{rise,cover:tile}})
  const order=gothicOrder(front,{stone,trim:buff,style:'decorated'})
  const radius=1.9,spring=2.51,height=4.35
  for(const k of sides){
    front.box(k*2.85,(height+base)/2,-depth/2,1.9,height-base,depth,brick)
    front.block(k*2.85,-depth/2,1.9,depth)
  }
  front.box(0,(height+top)/2,-depth/2,width-2*leaf,top-height,depth-2*leaf,brick)
  pitch(face(front,0,-depth/2,R),0,top,0,depth,width,rise,tile,brick,[])
  const draw=mouldings(front,500)
  const throat=archPath(0,spring,radius,height-spring,true)
  for(const z of [-3,-6,-9]){
    section([[-radius,0],...throat,[radius,0]],
      [[0,z-.145],[-.115,z-.09],[-.115,z+.09],[0,z+.145]],(...q)=>draw(cream,...q))
  }
  front.box(0,4.02,-depth/2,.091,.89,.091,iron)
  front.cyl(0,3.31,-depth/2,.23,.14,.46,{gas:'#f5d6a1'},6)
  front.cyl(0,3.61,-depth/2,.05,.29,.18,iron,6)
  for(const k of sides){
    const f=gableFace(b.elevation(k>0?'road':'quad',k>0?front:rear,{base:height,top:top+rise}),
      {width,base:height,eaves:top,rise,wall:brick})
    if(k>0)portal(f,{id:'passage',width:radius*2,height,depth,spring,gates:true})
    const side=b.elevation(k>0?'north':'south',face(front,k*width/2,-depth/2,k*R),
      {skin:true,width:depth,base:height})
    for(const y of [10.63,11.02,13.43])side.course({y,height:.14,z:.02,depth:.095,material:buff})
    for(const x of [-4.53,4.53])room(order,side,'flank-'+x,x,11.51,1.41,2)
    for(const j of sides){
      const x=j*3.35
      f.box(x,6.55,.208,.9,14.47,.44,brick)
      for(const y of [.56,1.48,2.39,3.6,5.52,7.16,8.95,10.25,10.76,13.32,13.74])
        f.box(x,y,.234,.93,.156,.48,y===5.52||y===10.76?stone:buff)
    }
    for(const y of [10.76,11.21,13.24,13.74])f.course({y,height:.14,z:.042,depth:.146,material:buff})
    const head={tiers:[{head:.97},{...trefoil,rise:.435}]}
    cutwork(order,f,{id:'chamber',x:0,sill:5.87,width:3.72,height:2.51,rise:k>0?.71:.23,
      design:{lights:Array(5).fill(head)},jamb:.105,mullion:.12,rail:.11})
    for(let i=-3;i<=3;i++){
      const x=i*.765,blind=k>0&&Math.abs(i)===3
      if(blind)order.label(f,{x,spring:12.53,width:.67,rise:.48,stops:false,drop:1.13})
      else order.window(f,{id:'arcade-'+i,x,sill:11.42,width:.63,height:1.57,rise:.43,
        design:{},jamb:.059,pitch:.17})
    }
    const d=mouldings(f,730)
    if(k>0){
      const path=[[-2.33,-.36],...archPath(0,7.29,2.33,2.65,true),[2.33,-.36]]
      const profile=[[0,-.012],[0,.12],[.032,.18],[.091,.19],[.136,.148],[.163,.24],
        [.207,.287],[.268,.297],[.319,.247],[.352,.365],[.389,.415],[.449,.415],
        [.489,.381],[.55,.463],[.631,.463],[.668,.407],[.668,-.02]]
      section(path,profile,(...q)=>d(cream,...q))
      const trim=new Color(buff)
      for(const j of sides)for(const r of [.09,.24,.43]){
        const x=j*(2.33+r),z=.142+r*.51
        for(const y of [.54,7.13])revolve(f,trim,
          [[y-.065,.085],[y-.034,.128],[y+.024,.123],[y+.041,.096],[y+.093,.131],[y+.16,.134],[y+.18,.082]],
          {x,z,steps:10,range:265,caps:true})
      }
    }
    brickPanel(f,{width:4.51,rows:13,pattern:diamonds,palette,positions:[{x:0,y:4.78}]})
    if(k>0)rake(f,8.52,3.79,1.29,diamonds)
    rake(f,top,width,rise,diamonds)
    verge(f,width,top,rise)
  }
  order.finish()
}

function room(order,f,id,x,sill,height,n,transom=false){
  const width=n*.59+.19
  const light=transom?{tiers:[{head:.86},trefoil]}:trefoil
  order.window(f,{id,x,sill,width,height,rise:.142,jamb:.084,mullion:.105,rail:.095,
    design:{lights:Array(n).fill(light)},pitch:.255})
  f.box(x,sill-.051,.024,width+.236,.104,.217,stone)
  if(n>1){
    f.box(x,sill+height+.059,.028,width+.215,.124,.166,stone)
    if(sill<6)flatArch(f,{width,field:red,brick:blue,camber:.058,
      positions:[{x,y:sill+height+.124}]})
  }
}

function rooms(order,f,id,x,n,transom=false){
  room(order,f,id+'-ground',x,1.02,1.86,n,transom)
  room(order,f,id+'-first',x,4.02,1.91,n,transom)
  room(order,f,id+'-second',x,7.56,1.71,n,transom)
}

function chequers(f,y,width,rise){
  rake(f,y,width,rise,check)
  verge(f,width,y,rise)
}

// A true return at either end takes the floor strings back to the host.
// The little quad door gables stop below the upper room windows.
function projection(b,host,id,x,width,y,rise,depth){
  const f=gableFace(b.elevation(id,face(host,x,depth),{width,top:y+rise}),{width,base,eaves:y,rise,wall:brick})
  f.box(0,(y+base)/2,-(depth+leaf)/2,width,y-base,depth-leaf,brick)
  f.block(0,-depth/2,width,depth)
  const length=y<eaves?depth:depth+3.73
  pitch(face(f,0,-length/2,R),0,y,0,length,width,rise,tile,brick,[])
  f.gable(0,y,-(length+leaf)/2,length-leaf,rise,width,brick,R)
  bands(f,[1,1],y,y<eaves?[{x:0,y:1.3,width:1.98,height:3}]:[])
  for(const k of sides){
    const turn=b.elevation(id+'-return-'+k,face(f,k*width/2,-depth/2,k*R),{width:depth,top:y})
    bands(turn,k>0?[1,0]:[0,1],y)
  }
  if(y===eaves)chequers(f,y,width,rise)
  return f
}

// A: lower two-light landing and an independent head. B: two tall
// arches with a common pier. C and D: three and four lights respectively.
function stair(b,host,order,id,x,type){
  const width={A:2.88,B:3.86,C:3.21,D:3.52}[type]
  const f=projection(b,host,id,x,width,eaves,1.72,.71)
  if(type==='A'){
    order.window(f,{id:'landing',x:0,sill:2.24,width:1.68,height:3.74,rise:.165,
      design:{lights:Array(2).fill({tiers:[{head:1.86,...trefoil},trefoil]})}})
    cutwork(order,f,{id:'upper',lights:2,x:0,sill:7.1,width:1.66,height:2.9,rise:1.03,
      design:{tiers:[{head:2.23,arch:.43,lights:[trefoil,trefoil]},
        {roundel:{radius:.232,foils:4,y:2.53}}]}})
  }else if(type==='B'){
    for(const k of sides)landing(order,f,'landing-'+k,k*.772,2.24,1.34,7.44)
  }else{
    const light={tiers:[{head:1.46,...trefoil},{head:3.04},{head:4.55,...trefoil},{head:5.85},trefoil]}
    order.window(f,{id:'landing',x:0,sill:2.24,width:width-.91,height:7.43,rise:.22,
      design:{lights:Array(type==='C'?3:4).fill(light)},jamb:.105,mullion:.096})
  }
  f.box(0,2.15,.055,width-.6,.153,.25,stone)
}

function attic(b,host,order,id,x,n){
  const width=n*.62+1.1,rise=1.21,y=eaves+1.51
  const f=gableFace(b.elevation(id,face(host,x,.06),{width,base:eaves,top:y+rise}),
    {width,base:eaves,eaves:y,rise,wall:brick})
  f.box(0,(y+eaves)/2,-1.39,width,y-eaves,2.78-2*leaf,brick)
  f.gable(0,y,-2.16,4,rise,width,brick,R)
  pitch(face(f,0,-2.16,R),0,y,0,4,width,rise,tile,brick,[])
  room(order,f,'attic',0,eaves+.145,1.195,n)
  chequers(f,y,width,rise)
}

// The twin roofs run across the main ridge. AD 62/3/30 shows
// the pair facing Liddon, and the outer faces survive on Parks Road.
function twinGables(b,f,order,x,span,depth,northEnd){
  const width=span/2,top=northEnd?12.33:11.77,rise=northEnd?1.83:1.62
  f.box(x,(top+eaves)/2,-depth/2,span,top-eaves,depth-2*leaf,brick)
  for(const j of sides){
    const u=x+j*width/2
    pitch(face(f,u,-depth/2,R),0,top,0,depth,width,rise,tile,brick,[])
    for(const k of sides){
      const g=gableFace(b.elevation('twin-'+j+'-'+k,face(f,u,k>0?0:-depth,k>0?0:P),
        {width,base:eaves,top:top+rise}),{width,base:eaves,eaves:top,rise,wall:brick})
      const n=j>0?(northEnd?1:3):2
      room(order,g,'attic',0,eaves+.25,top-eaves-.52,n)
      g.course({y:eaves+.093,height:.116,z:.025,depth:.145,material:buff})
      chequers(g,top,width,rise)
    }
  }
}

function doorway(b,quad,order,portal,id,x){
  const f=projection(b,quad,id,x,3.67,6.32,1.13,.85)
  f.cut(0,1.29,1.64,2.78)
  portal(f,{id:'door',width:1.64,height:2.68,spring:1.89})
  room(order,f,'over-door',0,3.97,1.79,2)
  order.window(f,{id:'eye',x:0,sill:6.33,width:.93,height:.802,rise:.54,jamb:.063,
    design:{lights:[{rise:.21},{rise:.21}]}})
  verge(f,3.67,6.32,1.13)
}

// From the gate outwards. July 2026 panoramas along Parks Road,
// compared with POX0144030 (1875) and POX0144031 (1880). The low
// three-light transomed groups beside the stairs are separate cuts.
// AD 62/3/30 and the May 2010 Commons Keble panorama read from north
// to south on Liddon: three low entrance gables, two high triples.
const north={
  id:'north',start:-62,end:-3.8,back:-5.1,rise:2.39,
  road:[[5.9,2],[8.61,1],[11.24,'A'],[13.53,1],[16.74,3],[20.99,2],[23.65,1],
    [26.5,'B'],[29.77,2],[32.44,1],[35.25,1],[38.68,3],[42.51,2],[45.4,1],[48.31,'T'],
    [51.44,'C'],[55.53,3],[58.52,1],[60.52,1]],
  quad:[[-60.32,2],[-57.39,1],[-55.71,1],[-53.64,1],[-50.45,'E'],[-47.25,1],[-45.51,1],
    [-43.46,1],[-40.42,2],[-35.71,'G'],[-32.49,1],[-29.56,1],[-26.68,2],[-23.16,'E'],
    [-20.28,1],[-18.31,2],[-15.06,'G'],[-12.17,1],[-10.52,1],[-8.58,2],[-5.67,'E']],
  flues:[-56,-42,-27,-12]
}
const south={
  id:'south',start:3.8,end:56.7,back:-6.61,rise:3.39,
  road:[[5.33,1],[8.41,3],[11.74,2],[14.01,1],[16.55,'B'],[19.51,'T'],[23.26,2],[26.21,1],
    [28.96,1],[32.47,3],[36.94,2],[39.54,1],[42.57,'D'],[45.37,1],[47.29,1],[49.22,1],
    [51.39,1],[54.77,2]],
  quad:[[5.82,2],[8.6,1],[11.62,3],[16.55,'E'],[20.14,2],[23.13,1],[26.23,2],
    [29.51,1],[32.47,'G'],[36.32,2],[39.18,1],[42.57,'E'],[46.17,1],[49.15,2],[52.18,1],[54.84,2]],
  flues:[11,27,43,54]
}

function range(p,s,portal){
  const {start,end,back,rise,id}=s,width=end-start,depth=4.73-back,z=(start+end)/2
  const f=face(p,4.73,z,R),northEnd=id==='north',dir=northEnd?-1:1
  const b=building(f,{id:'keble/parks-'+id,period:1908,width,depth,base,eaves,wall:brick,
    source:'Keble AD 62/3/30, OHC POX0144030 and 31, Victorian Web Butterfield 1d and 1f, Google Parks Road July 2026.',
    inferred:'Stair widths and tiers, inner Pusey windows and entries, chimney axes, dormer returns.',roof:{rise,cover:tile}})
  const order=gothicOrder(f,{stone,trim:buff})
  f.box(dir*leaf/2,(eaves+base)/2,-depth/2,width-leaf,eaves-base,depth-2*leaf,brick)
  f.block(0,-depth/2,width,depth)
  const atticWidth=northEnd?8.9:7
  pitch(f,dir*atticWidth/2,eaves,-depth/2,width-atticWidth,depth,rise,tile,brick,[dir])
  const road=b.elevation('road',f,{skin:true}),quad=b.elevation('quad',face(f,0,-depth,P),{skin:true})
  // The side towards the chapel is unpierced below the upper
  // storey. Plain brick faces the garden beyond the paired gables.
  const endFace=b.elevation('end',face(f,-dir*width/2,-depth/2,-dir*R),
    {width:depth,top:eaves,skin:true})
  const turn=northEnd?[0,1]:[1,0]
  bands(road,turn)
  bands(quad,turn.slice().reverse())
  if(northEnd)bands(endFace,[1,1])
  else{
    for(const k of sides){
      const stop=b.elevation('corner-'+k,face(endFace,k*(depth/2-.46),0),{width:.92})
      bands(stop,k===1?[0,1]:[1,0])
    }
  }
  twinGables(b,f,order,-dir*(width-atticWidth)/2,atticWidth,depth,northEnd)
  let stairs=0
  for(const [station,n] of s.road){
    const x=z-dir*station
    if(typeof n==='string'&&n!=='T')stair(b,road,order,'stair-'+(++stairs),x,n)
    else{
      rooms(order,road,'bay-'+station,x,n==='T'?3:n,n==='T')
      if(!northEnd&&[8.41,11.74,23.26,32.47,36.94].includes(station))
        attic(b,road,order,'dormer-'+station,x,n===1?3:n)
    }
  }
  for(const [station,n] of s.quad){
    const x=station-z
    if(n==='E')doorway(b,quad,order,portal,'entry-'+station,x)
    else if(n==='G'){
      const g=projection(b,quad,'gable-'+station,x,3.91,eaves,1.91,.45)
      rooms(order,g,'room',0,3)
    }else rooms(order,quad,'bay-'+station,x,n)
  }
  for(const a of northEnd?[road,quad,endFace]:[road,quad]){
    // Both runs stand clear of the lights and are bedded into the leaf.
    brickPanel(a,{width:a.w,rows:5,pattern:zigzag,palette,positions:[{x:0,y:6.94}]})
    brickPanel(a,{width:a.w,rows:4,pattern:['CrBr','RrRr','rCrB','RrRr'],palette,
      positions:[{x:0,y:9.41},{x:0,y:.614}]})
  }
  for(const u of s.flues)stack(p,(4.73+back)/2,u,eaves+rise+(Math.abs(u)>52?1.14:-.1))
  order.finish()
}

export function kebleParks(p){
  const portal=portals({stone,trim:buff})
  range(p,north,portal)
  gate(p,portal)
  range(p,south,portal)
}
