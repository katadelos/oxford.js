import {Color} from 'three'
import {mobile} from '../core/device.js'
import {face,sides,pi} from '../architecture/range.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {carving} from '../architecture/ornament/relief.js'
import {beastHead,carvedFace} from '../architecture/ornament/sculpture.js'
import {honey,pale,ash,lead} from './schoolsFabric.js'
import {ordersFront} from './fiveOrdersColumns.js'
import {oriel,lights,masks} from './fiveOrdersWindows.js'
import {kingsPanel} from './fiveOrdersJames.js'
import {crest,parapet,spandrel} from './fiveOrdersArms.js'

const {sin,cos}=Math
const stone=new Color(honey),edge=new Color(pale),bed=new Color(ash)
const axis=-25.25,roof=26.04

// c.1905, after Jackson's 1877–84 refacing (Old Bodleian Conservation
// Plan, 2013, pp.30, 52–54). Clark, A Bodleian Guide for
// Visitors (1906), plates II–III. Alden (1903) p.9. RCHME (1939)
// pp.1–2, pl.54. The School Gate-Hall supplies the THROUGH opening.
// Match its spring and all 32 segments exactly on both faces.
function angel(f,x){
  const g=carving(f,{x,y:2.13,z:.24,colour:honey,range:90})
  g.block(0,-.061,-.124,.303,.29,.208,.043)
  carvedFace(g.child(0,.108,.073,.245),{brow:.013})
  for(const k of sides){
    for(let i=0;i<4;i++){
      const a=g.child(k*(.075+i*.023),-.064,.067,1,-k*(.28+.176*i))
      a.skin([[0,-.028,0],[.014,.104,.038],[.037,.19,.021],[.046,.242,0]].map(([x,y,z],i)=>
        [-1,0,1].map(t=>[x+t*(i===3?.002:.038),y,z+(t?.009:.026)])))
    }
    g.tube([[k*.104,.004,.089],[k*.149,-.087,.169],[k*.087,-.103,.213]],.034,{steps:6})
  }
  g.tint(pale).slab([[-.108,.001],[.108,.001],[.094,-.134],[0,-.209],[-.094,-.134]],.116,.09,.019)
}

function gate(f,street){
  const r=1.95,y=2.15,head=archPath(0,y,r,r,false,16),draw=mouldings(f,640)
  const path=[[-r,street?.91:-.21],...head,[r,street?.91:-.21]]
  const profile=street?
    [[0,-.034],[0,.067],[.037,.108],[.073,.109],[.102,.074],[.128,.084],[.143,.131],[.191,.16],[.218,.149],
      [.236,.112],[.282,.111],[.314,.142],[.331,.187],[.375,.208],[.412,.184],[.443,.169],[.473,.207],[.501,.25],
      [.534,.266],[.566,.253],[.599,.19],[.599,-.028]]:
    [[0,-.037],[0,.187],[.032,.208],[.065,.214],[.089,.197],[.131,.23],[.156,.243],[.19,.205],[.209,.156],
      [.253,.136],[.282,.142],[.297,.189],[.329,.211],[.373,.218],[.407,.183],[.444,.129],[.456,-.031]]
  section(path,profile,(a,b,c,d)=>draw(stone,a,b,c,d))
  if(street){
    // The impression of a square head belongs to the label, not to
    // the curve. The left shield bears the University book, right bare.
    section([[-2.573,y],[-2.573,4.723],[2.573,4.723],[2.573,y]],
      [[-.063,-.032],[-.063,.154],[-.027,.207],[-.003,.274],[.059,.279],[.091,.227],[.091,-.037]],
      (a,b,c,d)=>draw(edge,a,b,c,d))
    for(const k of sides){
      f.box(k*2.241,.315,.093,.584,1.216,.221,ash)
      const block=carving(f,{x:k*2.242,y:.918,z:0,colour:honey})
      for(let i=-2;i<=2;i++)block.slab([[i*.109-.076,-.019],[i*.109,.156],[i*.109+.076,-.019],[i*.109,-.133]],.104,.126,.017)
      spandrel(f,k*2.15,4.302,.012,.58,k<0)
      angel(f,2.585*k)
    }
    return
  }
  for(const k of sides){
    course(f,edge,[[k*2.182-.263,y,0],[k*2.182+.263,y,0]],
      [[0,-.12],[.203,-.12],[.257,-.061],[.326,-.018],[.327,.059],[0,.059]])
  }
  // Conservation Plan fig.21.4. Square pyramid cuts alternate with
  // a pair of small studs on the soffit. Spacing beyond the crop inferred.
  section(head,[[.418,.061],[.446,.229],[.485,.278],[.531,.277],[.565,.198],[.571,-.021]],
    (a,b,c,d)=>draw(edge,a,b,c,d))
  const relief=mouldings(f,90)
  for(let i=-7;i<=7;i++){
    const a=i*pi/16
    const p=(x,z,d)=>[(r-d)*sin(a+x/r),y+(r-d)*cos(a+x/r),z]
    const ring=(w,b,t,d)=>[p(-w,b,d),p(-w,t,d),p(w,t,d),p(w,b,d)]
    const base=ring(.109,-.255,.181,-.008),rim=ring(.096,-.247,.169,.018)
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      relief(stone,base[j],base[k],rim[k],rim[j])
      relief(j%2?bed:stone,rim[j],rim[k],p(0,-.039,i%2?.094:.054))
    }
    if(i%2===0)for(const k of sides){
      const z=k*.131-.039
      const points=ring(.061,z-.064,z+.064,.024)
      for(let j=0;j<4;j++)relief(edge,points[j],points[(j+1)%4],p(0,z,.099))
    }
  }
  const key=carving(f,{y:4.233,z:.205,colour:pale})
  key.slab([[-.135,.134],[.135,.134],[.095,-.157],[-.095,-.157]],-.036,.1,.015)
  beastHead(key.child(0,-.046,.099,.367))
}

// Abut the identical short profile on the main ranges. The first band
// ends at the square label and the second turns round the bay itself.
function strings(f,street){
  for(const k of sides){
    const x=street?2.665:4.12
    const run=(l,y,p)=>course(f,stone,[[k<0?-4.65:l,y,0],[k<0?-l:4.65,y,0]],p)
    run(x,.04,[[0,-.48],[.119,-.48],[.119,.499],[.175,.554],[.175,.665],[0,.711]])
    for(const y of [5.14,10.48])run(street?(y<6?1.18:1.674):4.1,y,
      [[-.008,-.121],[.062,-.116],[.084,-.076],[.132,-.048],[.128,-.015],[.168,-.005],[.171,.054],[.154,.065],[.15,.083],[-.008,.124]])
  }
}

export function fiveOrders(s,east,west,facade){
  const court=face(s,35,axis,-pi/2),street=face(s,44.5,axis,pi/2)
  gate(court,false)
  gate(street,true)
  strings(street,true)
  strings(court,false)
  ordersFront(court)
  lights(court,{b:6.866,t:9.245,w:3.33,n:6,bars:[8.13],label:true})
  lights(court,{b:10.976,t:14.34,w:3.41,n:6,bars:[12.17,13.28],paint:'gallery'})
  lights(court,{b:21.99,t:24.81,w:3.49,n:6,bars:[23.39]})
  kingsPanel(court,16,20.22,2.42)
  oriel(street)
  skyline(s,court,street)
}

// One ashlar crocketed edge, curled outwards and folded back over
// itself. The hooked shoulders throw a much longer shadow at the foot.
function hook(f){
  const leaf=carving(f,{colour:honey,range:380})
  const rows=[[0,.059,-.061],[.124,.104,.033],[.141,.14,.183],[.102,.123,.261],
    [.039,.081,.232],[.062,.038,.184]]
  leaf.skin(rows.map(([y,w,z])=>mobile?
    [[0,y-.045,z],[w,y,z],[0,y+.072,z],[-w,y,z]]:
    [[0,y-.045,z],[w,y-.021,z],[w*.87,y+.049,z],[0,y+.072,z],[-w*.87,y+.049,z],[-w,y-.021,z]]
  ),true,true,true)
}

function pinnacle(f,b,t,r,trim,stair=false){
  const n=stair?6:4,rise=t-b-.47,rows=stair?9:5
  const opt={start:pi/n,steps:n,faceted:true}
  const foot=r/cos(pi/n)
  revolve(f,stone,[[b-.145,foot*.97],[b-.063,foot*1.125],[b+.014,foot*1.125],[b+.08,foot],
    [b+rise,foot*.162]],opt)
  for(let i=0;i<n;i++){
    const a=(i*2+1)*pi/n
    const p=(h,d)=>[d*sin(a),b+h,d*cos(a)]
    sweep(f,edge,[p(.049,foot),p(rise,foot*.162)],[[0,-.065],[.061,0],[0,.065],[-.056,0]],
      {up:[cos(a),0,-sin(a)],closed:true,range:640})
    for(let j=0;j<rows;j++){
      const v=j/rows,d=foot*(1-v*.838)
      trim.crocket(f,d*sin(a),b+v*rise,d*cos(a),a)
    }
  }
  const top=t-.5
  if(!stair){
    const g=carving(f,{y:top,colour:pale,range:380})
    for(let i=0;i<4;i++){
      const a=pi/4+i*pi/2
      g.tube([[.073,0],[.185,.019],[.252,.111],[.172,.199],[.051,.293]].map(
        ([d,h])=>[d*sin(a),h,d*cos(a)]),.032,{steps:4})
    }
  }
  revolve(f,edge,[[top,.095],[top+.044,.182],[top+.095,.18],[top+.116,.112],[top+.21,.137],
    [top+.236,.192],[top+.304,.175],[top+.417,.061],[t,.009]],{steps:8,faceted:true,caps:true})
}

function pinnacleBase(f,b,t,r){
  const width=2*r
  const gable=t-.49
  f.box(0,(b+t)/2,0,width,t-b,width,honey)
  for(let i=0;i<4;i++){
    const g=face(f,0,0,pi*i/2),draw=mouldings(g,380)
    for(const k of sides){
      g.box(k*r,(b+gable)/2,r,.082,gable-b,.092,pale)
      for(const y of [b,(b+gable)/2]){
        const h=(gable-b)/2
        const path=archPath(k*r/2,y+h-.23,r*.398,.177,true,mobile?2:4)
        section([[k*r/2-r*.398,y],...path,[k*r/2+r*.398,y]],
          [[-.021,r-.008],[-.021,r+.046],[.009,r+.061],[.036,r+.022],[.036,r]],
          (a,b,c,d)=>draw(edge,a,b,c,d))
      }
    }
    section([[-r-.04,gable],[0,t+.08],[r+.04,gable]],
      [[-.028,r],[0,r+.084],[.053,r+.079],[.061,r]],(a,b,c,d)=>draw(edge,a,b,c,d))
  }
}

// Clark calls out the six-sided stair at the NW corner. Its slit
// windows mark the climb above the Archive Room. The freestanding
// pinnacle at the opposite end of the front is much narrower.
function stair(s,trim){
  const f=face(s,35.82,axis-3.98,-pi/2)
  const r=1.355,flat=r*cos(pi/6)
  const opt={steps:6,start:pi/6,faceted:true}
  revolve(f,bed,[[15.52,.81],[15.74,1.136],[15.96,r],[29.62,r]],opt)
  for(const y of [16,21.06,26.04,29.62]){
    revolve(f,edge,[[y-.176,r],[y-.088,r+.087],[y-.042,r+.121],[y+.042,r+.121],[y+.093,r]],opt)
  }
  for(let i=-3;i<=0;i++){
    const yaw=i*pi/3+pi/6
    for(const y of [21.06,26.04,29.62])trim.stop(f,r*sin(yaw),y,r*cos(yaw),yaw)
  }
  // The north-west facet is blank even above the parapet (7389304).
  const wall=face(f,0,flat)
  for(const v of [16.59,18.86,22.19,24.43,27.38]){
    const path=[[-.125,v],...archPath(0,v+.655,.125,.125,false,6),[.125,v]]
    const draw=mouldings(wall,380)
    section(path,[[0,.032],[.039,.061],[.082,.062],[.09,-.01]],(a,b,c,d)=>draw(stone,a,b,c,d))
    const g=carving(wall,{colour:'#393933',range:380})
    g.slab(path,0,.036)
    wall.box(0,v-.033,.037,.409,.061,.119,pale)
  }
  pinnacle(f,29.64,34.31,flat,trim,true)
}

function skyline(s,court,street){
  // The turret, intermediate pinnacles and plain returns are all
  // immediate children of the Schools frame. Share their two patterns.
  const hooks=[],stops=[]
  const place=group=>(f,u,y,v,turn=0)=>{
    const [x,z]=f.point(u,v)
    group.push({x,y,z,yaw:f.yaw-s.yaw+turn})
  }
  const trim={crocket:place(hooks),stop:place(stops)}
  stair(s,trim)
  // The plan (p.53) counts eight pinnacles. In Minn and Taunt the
  // west middle station is the strapwork finial. Keep the sky clear
  // behind it. Lead falls both ways from a low ridge, as in
  // the central strip of the EA 1 m composite (about 26–27 m).
  const metal=new Color(lead)
  loft(s,metal,[35.16,44.34].map(x=>[[x,roof,axis-4.49],[x,26.91,axis],[x,roof,axis+4.49]]),
    {closed:false,smooth:false,caps:true})
  s.box(39.75,26.932,axis,9.19,.064,.128,lead)
  for(const x of [35,44.5])for(const k of sides){
    if(k<0&&x===35)continue
    const g=face(s,x===35?35.29:44.21,axis+4.36*k)
    pinnacleBase(g,25.86,29.73,.361)
    pinnacle(g,29.73,33.18,.372,trim)
    if(x===44.5){
      pinnacleBase(g,15.92,20.16,.334)
      pinnacle(g,20.16,22.44,.335,trim)
    }
  }
  for(const g of [street,face(s,39.75,axis-4.65,pi),face(s,39.75,axis+4.65)]){
    const e=g===street,w=e?4.65:4.75
    for(const y of [21.06,roof,...(e?[15.96]:[])]){
      for(const [l,r] of y===15.96?[[-w,-1.71],[1.71,w]]:[[-w,w]]){
        course(g,stone,[[l,y,0],[r,y,0]],[[-.011,-.347],[.09,-.325],[.156,-.281],[.181,-.246],
          [.135,-.192],[.152,-.149],[.217,-.119],[.23,-.05],[-.011,0]])
      }
      for(const x of (y===15.96?[-4.24,-2.46,2.46,4.24]:[-4.22,-2.11,0,2.11,4.22]))
        trim.stop(g,x,y-.159,.181)
    }
    lights(g,{b:e?17.16:18.07,t:20.593,n:4,w:2.38,bars:e?[18.4,19.53]:[19.46]})
    lights(g,{b:22.594,t:25.171,n:4,w:2.38,bars:[23.919]})
    parapet(g,roof,e?3.894:4.07)
    if(e)for(const k of sides)g.box(k*3.986,roof+.723,-.022,.129,1.446,.317,honey)
    pinnacleBase(g,roof,27.82,.268)
    pinnacle(g,27.82,31.46,.287,trim)
  }
  masks(s,stops)
  repeatRelief(s,hooks,hook)
  for(const k of sides){
    street.box(k*3.327,16.884,.024,.072,.601,.063,'#504539')
    street.box(k*3.332,20.21,.024,.418,.052,.057,'#504539')
  }
  crest(court,roof,3.84)
}
