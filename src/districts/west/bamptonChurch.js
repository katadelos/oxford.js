import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {facingDepth} from '../../core/facade.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,iron,lead,oak,pi,pitch,run,sides,stack} from '../../architecture/range.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {cuspedHead,piercedTracery,roundel} from '../../architecture/gothic/tracery.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {drapedStatue} from '../../architecture/ornament/figureRelief.js'
import {clock} from '../../architecture/clock.js'
import {ironwork} from '../../architecture/railings.js'
import {bowWindow} from '../../architecture/bow.js'
import {boundary,buff,lime,stone,tile} from '../east/oldHeadingtonFabric.js'
import {tree,standard} from '../../landscape/trees.js'
import {landmarkTree} from '../../landscape/v2/trees.js'
import {lawn,parcel,path} from '../../landscape/cover.js'

// St Mary, 1905. NHLE 1053559 and H. Taunt, BCA 2025.8021 (plate
// numbers below are PDF pages). Omit the 1908 north chapel window
// and the clerestory removed in Ewan Christian's restoration.
const pale='#d5c6ab',ash='#c1b195',light='#475459'
const rubble=material('rubble','#beaf95'),ashlar=material('ashlar',pale)
const churchSource='NHLE 1053559, BCA 2025.8021, OS SP3103, EA 1 m DSM–DTM'
const spec=(id,depth,eaves,wall=rubble,source=churchSource)=>({
  id:'bampton/'+id,period:1905,source,depth,eaves,wall
})
const trimStone=new Color(pale),fieldStone=new Color(ash),dark=new Color('#302921')
function mould(f,path,profile,colour=trimStone,range=420){
  const draw=mouldings(f,range)
  section(path,profile,(...p)=>draw(colour,...p))
}

// A pair of equal-radius arcs rises from every mullion. Tabulate the
// diamond joints in horizontal travel from the spring. At half a bay
// the first two arcs meet, at one bay the next pair, and so on.
// Taunt pp. 2, 11, 14 and BCA 2023.6143 p.8. Five lights both ends.
function greatWindow(order,f,sill,height,rise){
  const width=4.06,spring=height-rise,r=width/2-.143,step=2*r/5
  const radius=(r*r+(rise-.126)**2)/(2*r),d=.054
  const holes=[]
  for(let n=1;n<=5;n++)for(let i=0;i<=5-n;i++){
    const x=(i+n/2-2.5)*step,mid=(n-1)*step/2,half=step/2-d
    const arc=(from,to,left)=>{
      const a=Math.acos(1-from/radius),b=Math.acos(1-to/radius)
      return Array.from({length:6},(_,j)=>{
        const t=a+(b-a)*j/5,u=radius*(1-Math.cos(t))
        return [x+left*(half-Math.abs(mid-u)),spring+radius*Math.sin(t)]
      })
    }
    const flank=k=>[...(n===1?[[x+k*half,.11]]:arc(mid-half,mid,k).slice(0,-1)),
      ...arc(mid,mid+half,k)]
    const mouth=[...flank(-1),...flank(1).reverse().slice(1,n===1?undefined:-1)]
    holes.push({mouth,maxBevel:.022})
  }
  f.opening({id:'great-window',kind:'tracery',x:0,y:sill+height/2,width,height,rise,
    lights:5,bars:0,pattern:'intersecting'},(_,wall)=>{
    piercedTracery(placed(f,0,0,0,sill),{width,height,rise,spring,holes},
      {wall,stone:ash,trim:pale,depth:.143,pitch:.169,glass:light})
  })
  order.label(f,{width:width+.33,spring:sill+spring,rise:rise+.15})
}

function cross(f,y){
  f.box(0,y+.34,.024,.118,.83,.14,pale)
  f.box(0,y+.49,.024,.55,.104,.14,pale)
  for(const [x,h] of [[-.276,.49],[.276,.49],[0,.769]])f.ball(x,y+h,.024,.086,.086,.078,pale)
}

// Both axial windows carry up past the eaves. Reserve four leaves of
// facing and stop the eaves course at the gables.
function range(f,id,width,depth,eaves,rise=0,wall=rubble,source,roof=tile,base=-1.1){
  const model=building(f,{...spec(id,depth,eaves,wall,source),width,base,roof:{rise,cover:roof}})
  const t=facingDepth
  f.box(0,(base+eaves)/2,-depth/2,width-2*t,eaves-base,depth-2*t,wall)
  if(base<0)f.block(0,-depth/2,width,depth)
  const front=model.elevation('front',f,{skin:true,width:width-2*t})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{skin:true,width:width-2*t})
  const end=k=>{
    const side=face(f,k*width/2,-depth/2,k*pi/2)
    if(rise)gableFace(side,{width:depth,base,eaves,rise,wall})
    return model.elevation(k<0?'left-gable':'right-gable',side,{width:depth,top:eaves+rise,skin:!rise})
  }
  const left=end(-1),right=end(1)
  if(rise&&roof){
    pitch(f,0,eaves,-depth/2,width,depth,rise,roof,wall,[])
    for(const side of [front,rear])side.box(0,eaves-.112,0,width,.196,.178,ash)
  }
  return {model,front,rear,left,right}
}

function lightHead(x,width,h,rise,kind){
  const r=width/2,y=h-rise
  return [[x-r,.068],...(kind==='trefoil'?cuspedHead(x,y,r,rise):archPath(x,y,r,rise,kind==='pointed',9)),[x+r,.068]]
}

// At the aisles each trefoil is cut independently into the rubble,
// while the clerestory and Horde ranges have a common stone lintel.
function lights(order,f,id,x,sill,width,height,n,{kind='trefoil',rise=.36,blind=false}={}){
  const pitch=width/n
  f.opening({id,x,y:sill+height/2,width,height,lights:n,kind:'tracery',bars:0,rise},
    ()=>order.repeat(f,x,sill,0,['mouth',width,height,n,rise,kind,blind],g=>{
      const out=stoneTrace(mouldings(g,980)),glass=blind?null:stoneTrace(glassFaces(g,981))
      const holes=Array.from({length:n},(_,j)=>
        lightHead((j-(n-1)/2)*pitch,pitch-.129,height-.076,rise,kind))
      const r=width/2
      out.plane(trimStone,.011,[[-r,0],[-r,height],[r,height],[r,0]],holes)
      for(const mouth of holes){
        const throat=insetContour(mouth,.035)
        out.bevel(trimStone,mouth,.011,throat,-.048)
        out.bevel(fieldStone,throat,-.048,throat,-.141)
        if(blind)out.plane(fieldStone,-.141,throat)
        else{
          glass.plane(new Color(light),-.141,throat)
          diamondQuarries(g,throat,{z:-.128,pitch:.161,range:135})
        }
      }
    }))
  f.box(x,sill-.034,.019,width+.096,.094,.193,pale)
}

function triplet(order,f,id,x,sill=1.48,height=3.6){
  for(const i of [-1,0,1])lights(order,f,id+'-'+(i+1),x+i*.631,sill,.626,height-(i?.43:0),1,{rise:.439})
}

function naveAndChancel(f,order){
  const nave=range(face(f,-13.82,4.12),'st-mary/nave',20.5,8.24,8.82,4.06)
  const chancel=range(face(f,9.63,3.41),'st-mary/chancel',12.12,6.82,7.02,3.72)
  const west=nave.left,east=chancel.right
  greatWindow(order,west,4.2,6.39,2.8)
  greatWindow(order,east,1.69,6.64,2.87)
  for(const [end,h,rise] of [[west,8.82,4.06],[east,7.02,3.72]]){
    cross(end,h+rise+.09)
    for(const k of sides)end.beam(k*end.w/2,h+.08,.025,0,h+rise+.09,.025,.175,ash)
  }
  return {west,chancel}
}

// Taunt pp. 1–3, 5, 7: pairs of tall, narrow bell openings and much
// broader, louvred lucarnes. The frieze turns the corner above the
// opaque east dial. No second dial of the 1919 clock on the west.
function belfry(order,f,lucarne){
  const width=lucarne?1.58:1.45,sill=lucarne?20.08:13.14,height=lucarne?4.55:4.42
  const r=width/2
  f.opening({id:'bells',x:0,y:sill+height/2,width,height,lights:2,bars:1,
    kind:'tracery',rise:.538},()=>order.repeat(f,0,sill,0,['bells',lucarne],g=>{
    const trace=stoneTrace(mouldings(g,1150)),openings=[]
    for(const k of sides){
      const x=k*r/2
      openings.push(lightHead(x,r-.118,height-(lucarne?.66:.084),.49,'pointed'))
    }
    if(lucarne)openings.push(roundel(0,height-.442,.304,4))
    trace.plane(fieldStone,.013,[[-r,0],[-r,height],[r,height],[r,0]],openings)
    for(const contour of openings){
      const mouth=insetContour(contour,.035)
      trace.bevel(trimStone,contour,.013,mouth,-.068)
      trace.bevel(fieldStone,mouth,-.068,mouth,-.148)
      trace.plane(dark,-.148,mouth)
    }
  }))
  if(lucarne)for(let i=0;i<9;i++)for(const k of sides)
    f.box(k*r/2,20.32+.376*i,-.067,r-.164,.067,.161,'#83786a',0,0,.38)
  f.box(0,sill+1.79,.013,width+.098,.117,.217,pale)
}

function crossing(f,order){
  // Giles (1848) gives c.65 ft to the bell stage. DSM catches 37.7 m
  // of the needle. Keep the photo estimate over the 170 ft stated
  // in Kelly 1911 p.24. Apex and upper band from Taunt's S view.
  const tower=range(face(f,0,3.57),'st-mary/crossing',7.14,7.14,19.96)
  const stages=[tower.front,tower.right,tower.rear,tower.left]
  for(const [y,w,h] of [[12.78,7.34,.152],[19.81,7.42,.107],[19.94,7.58,.17]])f.box(0,y,0,w,h,w,pale)
  for(const stage of stages)for(const k of sides)stage.box(k*2.1775,17.53,0,2.905,.113,.18,ashlar)
  f.cyl(0,31.32,0,.13,3.79,22.65,ash,8,0,0,pi/8)
  f.cyl(0,35.92,0,1.229,1.263,.205,pale,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    face(f,0,0,(j+.5)*pi/4).beam(0,20,3.792,0,42.62,.13,.059,pale)
  }
  for(const [j,stage] of stages.entries()){
    belfry(order,stage,false)
    for(let i=-7;i<=7;i++){
      const x=i*.458
      order.repeat(stage,x,19.03,0,['frieze'],g=>{
        const head=archPath(0,.423,.194,.251,false,7)
        mould(g,[[-.194,0],...head,[.194,0]],[[0,0],[0,.073],[.056,.092],[.072,0]],trimStone)
      })
    }
    const gable=range(face(stage,-.995,-.776,-pi/2),'st-mary/lucarne-'+j,
      1.556,1.99,24.45,1.11,material('ashlar',ash),churchSource,ash,19.97)
    belfry(order,gable.right,true)
    for(const k of sides)gable.right.beam(k,24.43,.044,0,25.61,.044,.129,pale)
    // Detached quatrefoil shaft, a short flying arch and a statue on
    // the common abacus. St John (SE) fell onto the Horde Chapel.
    // BCA 2023.6143 pp. 8, 15. Posture and missing attributes inferred.
    const pier=face(f,0,0,(j+.5)*pi/2)
    const z=4.6
    for(const k of sides)for(const d of sides)
      pier.cyl(k*.131,21.39,z+d*.131,.148,.18,2.86,pale,8)
    const flight=face(pier,0,(z+3.08)/2,pi/2)
    const curve=archPath(0,22.03,.77,.62,false,12)
    mould(flight,curve,[[0,-.137],[0,.137],[.172,.147],[.172,-.147],[0,-.137]],fieldStone,1100)
    flight.box(0,22.74,0,1.72,.19,.336,pale)
    for(const [y,h,r] of [[20.12,.19,.409],[22.74,.15,.38],[22.87,.142,.46]])
      pier.cyl(0,y,z,r,r,h,pale,8)
    pier.box(0,22.952,z,.602,.364,.602,pale)
    order.repeat(pier,0,23.134,z,['saint',j%2],g=>drapedStatue(g,{x:0,y:0,z:0,
      height:1.53,hands:j%2?[[.023,1.15,.23],[.139,.93,.186]]:[[-.194,1.14,.258],[.041,1.28,.222]],
      colour:pale,step:.045,folds:5,detail:0,range:720}))
  }
  const dial=retain(tower.right,'clock')
  dial.cyl(0,17.83,.189,.068,.103,.419,'#bba275',10,0,pi/2)
  clock(dial,17.83,.17,.731,{rim:ash,face:'#5b6563',marks:'#dac08b'})
  f.cyl(0,43.16,0,.026,.061,1.41,iron,8)
  f.ball(0,42.66,0,.19,.2,.19,buff)
  f.box(0,43.53,0,1.32,.054,.048,iron)
  const vane=stoneTrace(mouldings(f,850))
  vane.plane(new Color('#907341'),.021,[[-.55,43.5],[-.636,43.97],[-.349,43.776],[.081,43.853],
    [.219,44.04],[.421,44.018],[.585,43.924],[.401,43.874],[.321,43.59],[.109,43.46]])
}

// Three types of inner doorway. Cut the tympanum from the same
// curve as the plank heads. Taunt pp. 5,13,14 and BCA 2023.6143 p.16.
function leaf(f,x,type,order){
  const west=type==='west',norman=type==='norman'
  const r=west?.829:norman?.664:.61,spring=west?1.85:norman?1.96:1.69
  const y=gradedSill(f,x,2*r),rise=west?.996:norman?r:.748
  const head=norman||west?archPath(0,spring,r,rise,west,16):cuspedHead(0,spring,r,rise)
  const height=spring+rise,span=r+.049
  f.aperture({x,width:2*span,base:y,top:y+height+.036,part:'inner-door'})
  f.part('inner-door',{kind:'entrance',x,y:y+height/2,width:2*r,height,sill:y})
  const g=placed(f,x,0,0,y)
  const outer=[[-r,0],...head,[r,0]],trace=stoneTrace(mouldings(g,820))
  const oakColour=new Color('#493329')
  trace.plane(fieldStone,0,[[-span,0],...outer,[span,0],[span,height+.036],[-span,height+.036]])
  trace.plane(oakColour,-.127,outer)
  mould(g,outer,[[0,-.137],[0,.01],[.027,.039],[.081,.042],[.102,-.008]],trimStone,820)
  for(let j=-6;j<=6;j++){
    const u=r*j/7,v=head.findIndex(([p])=>p>=u)
    const [a,b]=head[v-1],[c,d]=head[v]
    const h=b+(d-b)*(u-a)/(c-a)
    g.box(u,h/2,-.121,j?.009:.021,h,.009,'#241e1b')
  }
  for(const k of sides){
    for(const h of west?[.39,1.041,1.67]:[.391,1.66]){
      order.repeat(g,0,h,0,['hinge',k,r],part=>{
        const strap=new Color(iron)
        mould(part,[[k*r,0],[k*.1*r,0]],[[-.025,-.109],[-.021,-.076],[.023,-.076],[.025,-.109]],strap,185)
        for(const dir of sides){
          const stem=[]
          for(let j=0;j<=16;j++){
            const a=1.75*pi*j/16,q=.16-.112*j/16
            stem.push([k*(.5*r-q*Math.sin(a)),dir*(.16-q*Math.cos(a))])
          }
          mould(part,stem,[[-.018,-.108],[-.013,-.076],[.013,-.076],[.018,-.108]],strap,185)
        }
      })
    }
  }
  if(west){
    // A small, faceted bell clasped by three petals. Repeat a single
    // near relief across all three orders, including the whole jamb.
    const flower=(x,y)=>order.repeat(g,x,y,.05,['ballflower'],part=>{
      const draw=mouldings(part,107)
      const ring=(i,r,z)=>[r*Math.sin(i*pi/6),r*Math.cos(i*pi/6),z]
      for(let i=0;i<12;i++){
        const petal=j=>ring(j,j%4===0?.059:.039,j%4===0?.046:.029)
        const heart=j=>ring(j,.028,.062)
        draw(fieldStone,ring(i,.054,-.024),ring(i+1,.054,-.024),petal(i+1),petal(i))
        draw(trimStone,petal(i),petal(i+1),heart(i+1),heart(i))
        draw(trimStone,heart(i),heart(i+1),[0,0,.079])
      }
    })
    for(const [i,u] of [.103,.287,.46].entries()){
      mould(g,outer,[[u,.012],[u,.063],[u+.034,.101],[u+.067,.067],
        [u+.103,.044],[u+.141,.096],[u+.176,.09],[u+.188,0]])
      for(const k of sides)for(let j=0;j<10;j++)flower(k*(r+u+.101),.114+j*.176)
      const row=archPath(0,spring,r+u+.101,rise+u+.101,true,10+i*2)
      for(const [a,b] of row)flower(a,b)
    }
  }
  if(norman){
    for(const k of sides)for(const dx of [.16,.383]){
      const a=k*(r+dx)
      g.cyl(a,spring/2,.117,.093,.108,spring,pale,10)
      g.box(a,-.177,.111,.269,.859,.283,ash)
      g.cyl(a,spring-.133,.124,.162,.108,.17,pale,8)
      g.box(a,spring-.028,.11,.297,.102,.314,pale)
    }
    for(const u of [.112,.337]){
      mould(g,head,[[u,-.006],[u,.162],[u+.073,.237],[u+.179,.218],[u+.219,0]])
      const zig=[]
      for(let j=0;j<=40;j++){
        const t=j*pi/40,R=r+u+(j%2?.159:.038)
        zig.push([R*Math.cos(t),spring+R*Math.sin(t)])
      }
      mould(g,zig,[[-.032,.2],[-.025,.259],[.015,.267],[.032,.195]],fieldStone)
    }
  }
  g.box(0,-.41,.083,r*2+.16,.82,.47,ashlar)
}

function porch(host,x,west,order){
  leaf(host,x,west?'west':'south',order)
  const depth=west?1.71:3.97,width=west?5.1:4.54,a=width/2
  const h=west?1.85:3.6,rise=west?2.81:.467
  const f=face(host,x,depth),model=building(f,{...spec('st-mary/'+(west?'west':'south')+'-porch',depth,h),width})
  const end=model.elevation('front',f,{base:-.74,top:h+rise})
  const opening=west?3.104:1.81,spring=west?1.77:2.34,r=opening/2
  const archRise=west?1.79:.378,top=spring+archRise,thickness=west?.47:.56
  const arch=archPath(0,spring,r,archRise,true,24)
  const archRing=[[-r,-.74],...arch,[r,-.74]]
  end.part('arch',{kind:'passage',x:0,y:top/2,width:opening,height:top,depth})
  // One continuous soffit through the reveal. The full-height cheeks
  // stand on the lawn and only these and the benches obstruct the walk.
  const roof=[[-a,h],[0,h+rise],[a,h]]
  const faceLine=[[-a,-.74],...roof,[a,-.74],...archRing.slice().reverse()]
  const trace=stoneTrace(mouldings(end,1100))
  trace.plane(fieldStone,0,faceLine)
  trace.plane(fieldStone,-thickness,faceLine)
  trace.bevel(fieldStone,faceLine,0,faceLine,-thickness)
  mould(end,archRing,[[0,-.041],[0,.041],[.031,.083],[.118,.091],[.158,.032],[.19,-.013]])
  if(!west){
    order.label(end,{width:2.314,spring:3.004,drop:.672})
    const niche=archPath(0,3.305,.151,.159,false,9)
    trace.plane(new Color('#84775f'),.014,[[-.151,3.121],...niche,[.151,3.121]])
    mould(end,[[-.151,3.121],...niche,[.151,3.121]],[[0,0],[0,.055],[.058,.068],[.063,0]])
  }
  for(const k of sides){
    const t=west?.626:.525
    const z=-(depth+thickness)/2
    f.box(k*(a-t/2),(h-.74)/2,z,t,h+.74,depth-thickness,rubble)
    f.box(k*(a-t-.128),.131,z,.312,.541,depth-thickness,ashlar)
    f.box(k*(a-t-.173),.414,z,.42,.11,depth-thickness,pale)
    f.block(k*(a-(t+.375)/2),z,t+.375,depth-thickness)
    f.block(k*(a+r)/2,-thickness/2,a-r,thickness)
    f.beam(a*k,h+.059,.022,0,h+rise+.06,.022,.171,pale)
    if(west){
      const side=face(f,k*(a-t),z,-k*pi/2)
      const shade=stoneTrace(mouldings(side))
      const recess=[[-.374,.52],...archPath(0,1.348,.374,.453,true),[.374,.52]]
      shade.plane(new Color('#9b8b72'),.009,recess)
      mould(side,recess,[[0,.005],[0,.121],[.069,.154],[.123,.031],[.123,-.008]])
    }else{
      const corner=model.elevation(k<0?'west-pier':'east-pier',face(f,k*(a-.168),-.17,k*pi/4),{width:.62})
      order.buttresses(corner,{axes:[0],base:-.47,stages:[
        {top:.789,width:.66,depth:1.009},{top:1.626,width:.532,depth:.944},
        {top:3.332,width:.466,depth:.725,weather:.593}]})
      const side=face(f,k*a,-depth/2,k*pi/2)
      order.battlement(side,{from:[-depth/2,h],to:[depth/2,h],count:3,low:.267,high:.518})
      order.battlement(end,{from:roof[k<0?0:1],to:roof[k<0?1:2],count:2,low:.267,high:.518})
    }
  }
  pitch(face(f,0,-depth/2,pi/2),0,h,0,depth,width,rise,west?tile:lead,ash,[])
  if(!west)for(let i=0;i<5;i++){
    const z=-thickness-i*(depth-thickness)/4
    f.box(0,h-.144,z,width-.718,.231,.117,oak)
    for(const k of sides)f.beam(k*(a-.557),h-.682,z,k*.979,h-.195,z,.111,oak)
  }
}

function coping(f,width,y,depth=.31){
  for(const [v,h,p,c] of [[0,.118,.074,pale],[.247,.398,0,ash],[.453,.108,.049,pale]])
    f.box(0,y+v,-depth/2,width+2*p,h,depth+2*p,c)
}

function lean(f,width,depth,eaves,rise,cover=lead){
  const roof=Math.hypot(depth,rise)
  f.box(0,eaves+rise/2,-depth/2,width+.12,.147,roof+.136,cover,0,0,Math.atan2(rise,depth))
  for(const k of sides){
    const u=face(f,k*width/2,-depth/2,k*pi/2),a=depth/2
    const trace=stoneTrace(mouldings(u,1500))
    trace.plane(fieldStone,0,[[-a,eaves],[a,eaves],[k*a,eaves+rise]])
    u.beam(-k*a,eaves+.071,.027,k*a,eaves+rise+.071,.027,.153,pale)
  }
}

function aisles(f,order){
  // Taunt pp. 1, 5 and 11. The last southern bay returns beside the
  // chapel. West jambs and gable cheeks do not carry buttresses.
  for(const k of sides){
    const south=k===1,w=20.385
    const {front,left,right}=range(face(f,-13.8775,k*7.91,south?0:pi),
      'st-mary/'+(south?'south':'north')+'-aisle',w,3.79,5.62)
    lean(front,w,3.79,5.62,1.24)
    coping(front,w,5.55)
    triplet(order,south?left:right,'west',0,1.364,3.703)
    if(south){
      for(const [i,x] of [-21.95,-18.29,-10.35].entries())triplet(order,front,'bay-'+i,x+13.8775)
      porch(front,-.07,false,order)
      for(const x of [-6.243,2.378]){
        front.cyl(x,2.731,.126,.051,.051,5.71,lead,8)
        front.box(x,5.391,.128,.264,.246,.223,lead)
      }
    }else{
      for(const [i,x] of [-7.644,2.548,7.644].entries())triplet(order,front,'bay-'+i,x)
      leaf(front,-2.548,'north',order)
      order.buttresses(front,{axes:[-9.81,-5.096,0,5.096,9.821],base:-.49,
        stages:[{top:2.31,width:.673,depth:.86},{top:4.85,width:.548,depth:.53,weather:.397}]})
    }
  }
  // Small, gabled stair against the NE corner of the nave.
  const stair=range(face(f,-5.083,-4.1),'st-mary/stair',2.774,2.743,12.46,1.65)
  lights(order,stair.left,'slit',0,7.71,.36,.955,1,{kind:'round',rise:.118})
  lights(order,stair.left,'upper',0,11.34,.419,.617,1,{kind:'round',rise:.132})
}

function tracery(order,f,x,sill,width,height,rise,n){
  const designLight=n===4?{tiers:[{head:height-rise-.19,rise:.41,arch:.391,cusps:3},
    {lights:[{rise:.206,cusps:3},{rise:.206,cusps:3}],mullion:.076}]}:{rise:.681,cusps:3}
  const design={lights:Array(n).fill(designLight)}
  if(n===3)design.lights[1]={tiers:[
    {head:height-.893,arch:.588,rise:.588,cusps:3},
    {roundel:{y:height-.511,radius:.219,foils:4}}
  ]}
  order.window(f,{id:'tracery',x,sill,width,height,rise,design,glass:light,depth:.14,pitch:.184})
  order.label(f,{x,width:width+.25,spring:sill+height-rise,rise:rise+.153})
}

function transepts(f,order){
  for(const k of sides){
    const south=k>0,arm=range(face(f,3.685,k*8.72,pi/2),
      'st-mary/'+(south?'south':'north')+'-transept',10.3,7.37,9.446,1.421,rubble,churchSource,lead)
    const end=south?arm.left:arm.right
    leaf(end,0,south?'norman':'north',order)
    if(south)tracery(order,end,0,4.215,2.833,3.911,.964,4)
    else tracery(order,end,0,3.631,2.831,4.532,1.565,3)
    for(const k of sides){
      end.beam(k*3.72,9.337,.078,0,10.773,.078,.627,ash)
      end.beam(k*3.74,9.721,.08,0,11.153,.08,.157,pale)
    }
    cross(end,11.159)
    for(const side of [arm.front,arm.rear]){
      coping(side,10.3,9.172)
      side.box(0,7.007,.014,10.33,.362,.219,ash)
      side.box(0,7.231,.063,10.35,.111,.249,pale)
      for(const sign of sides){
        const x=sign*2.462
        lights(order,side,'clerestory-'+sign,x,7.45,1.804,1.422,3)
        order.label(side,{x,width:1.977,spring:8.94,drop:.304})
      }
      side.box(0,9.067,.266,.327,.311,.641,buff)
      side.ball(0,9.042,.613,.152,.147,.114,ash)
      side.box(0,9.113,.695,.151,.111,.156,'#897862')
      side.cyl(0,8.034,.138,.049,.049,1.722,lead,8)
    }
    if(!south)triplet(order,arm.rear,'west',-3.02)
  }
  // South chapel on the *west* side of the Norman doorway, joining
  // the aisle. The return has two small, unequal two-light windows.
  const chapel=range(face(f,-6.1475,13.87),'st-mary/south-chapel',4.925,5.96,6.402)
  chapel.front.box(0,6.404,-2.98,4.889,.086,5.947,lead)
  coping(chapel.front,4.925,6.398)
  coping(chapel.left,5.96,6.398)
  triplet(order,chapel.front,'south',0,1.534,3.912)
  for(const i of sides)lights(order,chapel.left,'pair-'+i,i*1.366,1.705,1.121,i>0?1.822:2.334,2)
  const panel=chapel.front
  lights(order,panel,'niche',0,5.61,.399,.631,1,{blind:true,rise:.229})
}

function eastChapels(f,order,chancel){
  // Oxford Archaeology BAMSM02 fig.2 and Taunt pp. 2, 3, 8. The Horde
  // chapel is narrower than the projection of the transept. Its blocked
  // east pair is partly hidden behind a separate small lean-to porch.
  const horde=range(face(f,6.36,10.041),'st-mary/horde',5.35,6.631,5.619)
  horde.front.box(0,5.629,-3.32,5.33,.092,6.6,lead)
  coping(horde.front,5.35,5.572)
  coping(horde.right,6.631,5.572)
  lights(order,horde.front,'arcade',0,1.74,4.343,2.946,6,{kind:'round',rise:.312})
  lights(order,horde.right,'blocked',-1.414,1.46,1.819,2.58,2,{kind:'round',blind:true,rise:.472})
  horde.front.box(0,4.913,.041,5.402,.297,.206,pale)
  horde.front.box(0,5.119,.075,5.431,.108,.279,ash)
  const entry=range(face(f,10.006,7.487),'st-mary/priest-porch',1.942,4.077,2.945)
  entry.front.door({id:'priest',width:1.063,height:2.157,kind:'boarded',sill:gradedSill(entry.front,0,1.063)})
  lean(face(f,10.977,5.448,pi/2),4.077,1.942,2.945,1.536)
  tracery(order,chancel.front,3.714,1.504,2.335,4.506,1.515,3)
  for(let j=-7;j<=7;j++){
    const x=j*.774
    chancel.front.box(x,6.678,.034,.213,.312,.264,ash)
    chancel.front.ball(x,6.614,.148,.126,.142,.1,pale)
    chancel.front.box(x,6.637,.24,.058,.096,.068,buff)
  }
  const vestry=range(face(f,9.688,-7.204,pi),'st-mary/vestry',12.006,3.794,4.517)
  lean(vestry.front,12.006,3.794,4.517,1.546)
  lights(order,vestry.left,'east',.398,1.171,1.46,1.964,2,{kind:'round',rise:.313})
  lights(order,vestry.front,'lancet',-2.541,1.582,.544,1.788,1,{kind:'pointed',rise:.469})
  vestry.front.box(-.278,4.87,-.317,.479,2.138,.466,ashlar)
  vestry.front.box(-.278,5.946,-.317,.642,.136,.623,buff)
  vestry.front.cyl(-.278,6.211,-.317,.063,.386,.438,buff,4,0,0,pi/4)
  const eye=vestry.left
  eye.opening({id:'quatrefoil',x:.43,y:3.834,width:1.108,height:1.108,rise:.554,kind:'tracery',
    lights:1,bars:0},()=>{
    const out=stoneTrace(mouldings(eye,850)),mouth=roundel(.43,3.834,.463,4)
    out.plane(fieldStone,.012,[[-.124,3.28],[-.124,4.388],[.984,4.388],[.984,3.28]],[mouth])
    out.bevel(trimStone,mouth,.012,insetContour(mouth,.045),-.128)
    stoneTrace(glassFaces(eye,850)).plane(new Color(light),-.128,mouth)
    diamondQuarries(eye,mouth,{z:-.123,pitch:.176,range:135})
  })
  const north=range(face(f,6.483,-13.816,pi),'st-mary/north-chapel',5.596,6.612,6.391)
  north.front.box(0,6.401,-3.306,5.591,.089,6.611,lead)
  coping(north.front,5.596,6.344)
  coping(north.left,6.612,6.344)
  north.left.box(-1.06,3.444,.027,.876,.514,.124,buff)
  north.left.box(-1.06,3.77,.042,1,.112,.169,pale)
}

function stMary(){
  const f=site(0,0,-19733.74,3173.03,-.156)
  const order=gothicOrder(f,{stone:ash,trim:pale,edge:buff,style:'earlyEnglish'})
  const {west,chancel}=naveAndChancel(f,order)
  porch(west,0,true,order)
  crossing(f,order)
  aisles(f,order)
  transepts(f,order)
  eastChapels(f,order,chancel)
  order.finish()
}

function gatePier(a,b,h=1.5){
  const f=site(0,0,a,b)
  f.box(0,h/2-.31,0,.542,h+.62,.542,ashlar)
  f.box(0,h-.056,0,.667,.147,.667,buff)
  f.cyl(0,h+.077,0,.139,.422,.164,pale,4,0,0,pi/4)
  f.ball(0,h+.205,0,.128,.154,.128,ash)
  f.obstacle(0,0,.572,.572)
}

function chest(a,b,rails=false){
  const f=site(0,0,a,b,-.156)
  f.box(0,.038,0,2.039,.533,.934,buff)
  f.box(0,.573,0,1.948,.77,.86,ashlar)
  for(const [y,w,d] of [[.216,2.113,1.02],[.906,2.068,.96],[1.026,2.176,1.043]])
    f.box(0,y,0,w,.12,d,pale)
  for(const k of sides)for(const j of sides)f.box(k*.879,.531,j*.426,.184,.713,.092,pale)
  if(rails)for(const k of sides){
    for(const [side,w] of [[face(f,0,k*.939,k>0?0:pi),3.119],[face(f,k*1.56,0,k*pi/2),1.878]]){
      const bars=retain(side,'tomb-rails')
      for(const y of [.237,1.188])bars.box(0,y,0,w,.041,.044,iron)
      const n=Math.round(w/.167)
      for(let i=0;i<n;i++){
        const x=w*(i/n-.5)
        bars.box(x,.482,0,.026,1.63,.026,iron)
        bars.cyl(x,1.345,0,.003,.049,.134,iron,4)
      }
    }
  }
  f.obstacle(0,0,rails?3.12:2.18,rails?1.88:1.049)
}

function churchyard(s){
  // OS SP3103 plot 354, OA BAMSM02 fig.2, BCA 2022.3438 horse fair.
  // The west path goes around the porch and out towards the Deanery.
  parcel([[-19809,3156],[-19707,3146],[-19695,3205],[-19702,3246],[-19724,3218],[-19805,3236]],lawn)
  parcel([[-19719,3213],[-19693,3206],[-19696,3245],[-19707,3248]],lawn)
  path([[-19693,3246],[-19702,3231],[-19705,3214],[-19710,3206]],1.83)
  path([[-19707,3227],[-19705,3214],[-19692,3207]],1.49)
  path([[-19710,3206],[-19731.04,3190.22],[-19731.57,3186.84]],1.87)
  path([[-19710,3206],[-19732,3195],[-19745.06,3190.83],[-19746.24,3183.25]],1.67)
  path([[-19745.06,3190.83],[-19756,3187],[-19762,3184],[-19764.33,3177.84],[-19768,3165],[-19768,3151]],1.56)
  path([[-19764.33,3177.84],[-19757.66,3176.78]],1.83)
  path([[-19768,3165],[-19792,3172],[-19808.7,3176.1],[-19810,3174],[-19818,3171]],1.54)
  path([[-19704,3143],[-19717,3148],[-19736.54,3155.21],[-19735.91,3159.25]],1.73)
  path([[-19710,3206],[-19712,3175],[-19717,3148]],1.28)
  boundary([[-19708,3150],[-19702,3176],[-19701,3203],[-19708.29,3205.5]],1.08)
  boundary([[-19711.72,3206.79],[-19717.2,3209],[-19724,3215],[-19772,3222],[-19811,3227]],.97)
  gatePier(-19708.29,3205.5)
  gatePier(-19711.72,3206.79)
  const gate=run(-19711.72,3206.79,-19708.29,3205.5)
  for(const k of sides)ironwork(gate,{x:k*(gate.w/2-.243),width:1.531,height:1.227,
    rails:[.217,1.033],fold:k<0?1.34:.66})
  boundary([[-19715,3145.4],[-19758,3151],[-19763,3152]],1.29)
  boundary([[-19771,3153],[-19809,3157],[-19806,3174]],1.13)
  // Kelly 1911 p.24 records a recumbent effigy below the east
  // window. Show only the broad worn folds; dress and station inferred.
  const effigy=site(0,0,-19716.591,3170.173,-.156)
  effigy.box(0,.073,0,.834,.547,2.144,ashlar)
  effigy.box(0,.38,0,.916,.088,2.233,pale)
  effigy.ball(0,.449,-.744,.171,.153,.168,buff)
  effigy.ball(0,.44,.144,.245,.174,.762,buff)
  for(const k of sides)effigy.ball(k*.112,.553,.244,.073,.072,.658,buff)
  effigy.obstacle(0,0,.916,2.233)
  // Taunt pp.1–3,5,7–8,11 show railed chest tombs flanking both
  // approaches. Listed groups NW, SE; ordinary grave stations inferred.
  for(const pos of [[-19743,3158],[-19747,3159],[-19725,3191],[-19719,3185,true],
    [-19718,3164,true],[-19750,3194,true],[-19738,3189],[-19765,3184,true],[-19769,3182]])chest(...pos)
  for(const [a,b,n] of [[-19782,3188,6],[-19782,3191.6,7],[-19781,3195.2,7],[-19780,3198.8,7],
    [-19779,3202.4,7],[-19778,3206,6],[-19774,3210,8],[-19753,3208,5],[-19746,3205,5],
    [-19738,3202,4],[-19756,3161,2],[-19759,3166,2],[-19755,3167,2],[-19730,3156,4],
    [-19728,3159,3],[-19717,3168,1],[-19716,3171,1],[-19715,3175,1],[-19722,3189,2],
    [-19774,3174,3],[-19772,3179,2],[-19755,3191,2],[-19752,3200,4]]){
    for(let i=0;i<n;i++){
      const h=.708+((i+n)%4)*.128,slab=site(0,0,a+i*3.37,b-i*.538,-.156)
      slab.box(0,h*.5-.267,0,.171,h+.534,.708,buff)
      if(i%3!==1)slab.ball(0,h,0,.086,.226,.354,buff)
      else slab.box(0,h,0,.219,.094,.792,pale)
      if(i%3===2)slab.box(.914,.004,0,1.88,.188,.79,ash)
      slab.obstacle(0,0,.183,.734)
    }
  }
  for(const p of [[-19778,3176,11.4],[-19757,3209,9.7],[-19718,3181,5.1],
    [-19716,3156,5.6],[-19793,3213,11.1]])tree(s,...p)
  landmarkTree(s,-19710,3232,14.7,'oak',{spread:.76})
  landmarkTree(s,-19701,3220,8.2,'beech',{spread:.77})
}

// The three former vicarages and school are separate plots. OS
// 25-inch (1899, BCA 2022.3832), checked against SP3103. Inferred
// back doors and lights confined to the garden or service side.
function entry(f,x,width,height,{id='door',kind='panelled',steps=1,fan=false,paint=oak}={}){
  const sill=gradedSill(f,x,width,.124*steps)
  f.door({id,x,width,height,sill,kind,paint,trim:pale,fanlight:fan?'round':undefined,fanHeight:fan?width/2:0})
  for(let j=0;j<steps;j++){
    const span=width+.291+.183*j,z=.173+j*.252
    f.box(x,sill-.423-j*.124,z,span,.74,.359,ashlar)
    f.box(x,sill-.069-j*.124,z,span+.047,.067,.411,pale)
  }
}

function sash(f,id,x,y,w=1.16,h=1.629,n=3){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:n,rows:4,trim:material('paint',lime)})
  f.box(x,y+h/2+.088,.011,w+.324,.129,.145,ash)
}

function flues(f,x,y,z,n){
  f.box(x,y-.687,z,n*.52+.163,2.713,.758,ashlar)
  f.box(x,y+.681,z,n*.52+.258,.149,.854,pale)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.524
    f.box(u,y+1.402,z,.429,1.432,.529,ashlar)
    f.box(u,y+2.072,z,.51,.122,.639,pale)
  }
  f.flue?.(x,y+2.133,z)
}

function gableCap(f,eaves,rise){
  for(const k of sides){
    f.beam(k*f.w/2,eaves+.068,.012,0,eaves+rise+.11,.012,.194,pale)
    f.box(k*f.w/2,eaves-.054,.012,.318,.273,.211,ashlar)
  }
}

// BCA 2019.2211 drawing and 2022.3795 road view. NHLE 1053565.
// Kelly 1911 p.25 dates the reopening to 1906. Retain the blocked
// right attic light, chimney, board door and gate, omit roof dormer.
function freeSchool(){
  const f=run(-19718.4,3268,-19700.1,3263.9),w=f.w
  const source='NHLE 1053565, BCA 2019.2211, 2022.3795, Kelly 1911 p.25'
  const order=gothicOrder(f,{stone:ash,trim:pale,edge:buff})
  const school=range(f,'grammar-school',w,7.36,4.113,3.917,ashlar,source,null)
  const {front,left,right,rear}=school
  const mullion=(g,id,x,y,n,h,p=.751,blind=false)=>{
    lights(order,g,id,x,y,n*p,h,n,{rise:.204,kind:'round',blind})
    order.label(g,{x,width:n*p+.205,spring:y+h+.084,drop:.266})
  }
  for(const x of [-6.22,0,6.22])mullion(front,'schoolroom-'+(x+6.22),x,.981,3,2.156,.862)
  entry(front,-3.23,1.09,2.16,{kind:'boarded'})
  front.course({y:.465,height:.169,depth:.214,material:ashlar})
  const wings=[{x:0,z:-3.68,width:w+.117,depth:7.592,y:4.169,rise:3.917}]
  for(const k of sides){
    const g=face(f,3.06*k,.013)
    const gable=front.elevation(k<0?'attic':'chimney',gableFace(g,
      {width:4.457,eaves:4.113,base:4.113,rise:2.647,wall:ashlar}),{width:4.457,base:4.113,top:6.76})
    mullion(gable,'attic-pair',0,4.357,2,1.17,.718,k>0)
    gableCap(gable,4.113,2.647)
    wings.push({x:3.06*k,z:-1.314,width:2.74,depth:4.516,y:4.175,rise:2.647,yaw:pi/2})
    flues(f,3.06*k,6.971,-1.411,2)
  }
  mullion(right,'church-view',0,1.039,4,2.093)
  mullion(right,'attic',0,4.36,3,1.636,.674)
  for(const k of sides){
    mullion(left,'room-'+k,1.574*k,1.01,2,2.109,.728)
    const x=1.086*k
    left.aperture({x,width:.604,base:4.524,top:5.81,part:'boarded-'+k})
    left.part('boarded-'+k,{kind:'panel',x,y:5.167,width:.604,height:1.286})
    for(let i=-1;i<=1;i++)left.box(x+i*.2,5.167,-.101,.193,1.287,.108,oak)
    order.label(left,{x,width:.79,spring:5.914,drop:.191})
  }
  for(const g of [left,right])gableCap(g,4.113,3.917)
  // Three-storey stair rises against the north face. The catslide
  // closes the NE angle and dies into its east wall.
  const stair=range(face(rear,-2.335,1.755,-pi/2),'grammar-school/stair',3.51,4.67,
    5.812,2.32,ashlar,source,null)
  wings.push({x:0,z:-7.616,width:6.641,depth:4.781,y:5.864,rise:2.32,yaw:pi/2})
  entry(stair.right,0,1.166,2.199,{kind:'boarded'})
  order.label(stair.right,{width:1.394,spring:2.259,rise:.213})
  mullion(stair.right,'stair',0,3.134,2,1.612)
  mullion(stair.right,'loft',0,6.035,1,1.031,.556)
  gableCap(stair.right,5.812,2.32)
  const leanTo=range(face(rear,-5.853,2.03),'grammar-school/catslide',7.036,2.03,2.229,0,rubble,source)
  lean(leanTo.front,7.036,2.03,2.229,1.872,tile)
  mullion(leanTo.front,'rear-pair',0,.741,2,1.064)
  roofPlanes(f,{wings,colour:tile,thickness:.122})
  order.finish()
  const gate=run(-19702.16,3254.69,-19703.11,3250.841)
  const wall=building(gate,{...spec('grammar-school/gate',.47,2.911,rubble,source),width:gate.w})
  const mouth=wall.elevation('front',gate,{base:-.421})
  const u=gate.w/2
  for(const k of sides){
    gate.box(k*(u+.707)/2,.852,-.232,u-.707,2.539,.464,rubble)
    gate.block(k*(u+.707)/2,-.232,u-.707,.464)
    gate.box(k*(u+.801)/2,2.152,-.228,u-.801,.135,.588,pale)
  }
  const door=archPath(0,1.896,.709,.384,true)
  const cut=[[-.707,-.417],...door,[.707,-.417],[.824,-.417],[.824,2.661],[0,2.82],[-.824,2.661],[-.824,-.417]]
  const trace=stoneTrace(mouldings(gate,950))
  for(const z of [0,-.467])trace.plane(trimStone,z,cut)
  trace.bevel(fieldStone,cut,0,cut,-.467)
  mould(gate,[[-.707,-.416],...door,[.707,-.416]],[[0,-.011],[0,.048],[.041,.098],[.095,.081],[.129,-.014]])
  mouth.part('gate',{kind:'passage',width:1.414,x:0,y:1.14,height:2.28,depth:.467})
  boundary([[-19703.11,3250.841],[-19706,3241],[-19712,3243]],1.66)
  path([[-19692,3250],[-19702.64,3252.769],[-19709,3254]],1.48)
  path([[-19704,3266],[-19690,3263]],1.45)
}

// Churchgate House, the old Lew vicarage. Read the bow against the
// wall to the Green. Side openings pre-1950s inferred, as are the
// rear roof covering and blocked arch. Taunt p.3 for wall and gates.
function churchgate(){
  const f=run(-19720.75,3235.86,-19725.19,3221.62)
  const source='NHLE 1283810, OS SP3103, BCA 2022.3434 and 2025.8021 p.3'
  const {front,left,right,rear}=range(f,'churchgate',f.w,13.21,6.585,0,rubble,source)
  roofPlanes(f,{wings:[{z:-6.605,y:6.648,width:f.w+.357,depth:13.537,rise:3.527,hip:5.47}],colour:tile,thickness:.146})
  for(const x of [-4.676,0,4.676])sash(front,'chamber-'+(x+4.676),x,4.841,1.433,1.914,2)
  sash(front,'parlour',4.676,1.824,1.468,2.133,2)
  entry(front,0,1.298,2.234,{fan:true,steps:2,paint:'#38453d'})
  bowWindow(front,{id:'stone-bow',x:-4.676,width:4.152,projection:1.278,lights:9,rows:5,
    base:-.09,sill:.367,head:2.924,top:3.451,paint:pale,frame:lime})
  for(const side of [front,left,right,rear]){
    side.box(0,6.556,.024,side.w+.32,.193,.278,pale)
    side.box(0,3.324,.021,side.w+.262,.184,.186,ashlar)
    side.box(0,.244,.004,side.w+.303,.287,.147,buff)
  }
  for(const [i,side] of [left,right].entries()){
    for(const x of [-4.733,2.933]){
      sash(side,'ground-'+x,x,1.877,1.319,1.774)
      sash(side,'first-'+x,x,4.841,1.304,1.78)
    }
    stack(f,(i?1:-1)*4.397,9.62,-6.592,3,stone)
  }
  const kitchen=range(face(rear,4.015,6.749,pi/2),'churchgate/kitchen',8.03,6.128,5.107,3.098,rubble,source)
  entry(kitchen.front,0,1.075,2.04,{kind:'boarded'})
  for(const x of [-2.53,2.53])sash(kitchen.front,'store-'+x,x,3.841,1.157,1.379)
  sash(kitchen.right,'court',0,3.901,1.12,1.614)
  boundary([[-19720,3217],[-19717.33,3226]],1.61)
  boundary([[-19716.31,3229.36],[-19712,3243],[-19738,3250],[-19755,3255]],1.69)
  for(const p of [[-19717.33,3226],[-19716.31,3229.36]])gatePier(...p,1.964)
  path([[-19723,3228.74],[-19716.8,3227.68],[-19706,3224]],1.941)
  const stable=run(-19743.35,3241.78,-19737.05,3240.25)
  const yard=range(stable,'churchgate/coach-house',stable.w,3.989,2.827,2.111,rubble,source)
  yard.front.door({id:'gates',width:2.622,paired:true,height:2.459,kind:'boarded',sill:gradedSill(yard.front,0,2.622)})
  yard.right.opening({id:'loft',x:0,y:3.416,width:.784,height:.672,kind:'fixed',lights:2,rows:2})
}

// Taunt, BCA 2025.8022 and 2024.7714 (1890): six lights on the
// projecting west wing, four over; a lower pair opens to the return
// below the stair. Keep this recessed entrance and the exposed W end
// of the five-shaft stack. Omit the C20 porch and hipped dormers.
function deanery(){
  const f=run(-19833.212,3190.38,-19810.746,3184.92)
  const source='NHLE 1053558, BCA 2025.8022, 2024.7714, OS 1899'
  const {front,right,rear,left}=range(f,'deanery',f.w,8.26,6.152,4.165,rubble,source,null)
  const order=gothicOrder(f,{stone:ash,trim:pale,edge:buff})
  const window=(g,id,x,y,n,h,w=.633,bars=1)=>{
    const width=w*n
    stoneLight(g,id,x,y,width,h,n,bars)
    order.label(g,{x,width:width+.19,spring:y+h/2+.132,drop:.232})
  }
  const wings=[{width:f.w+.153,depth:8.571,z:-4.13,y:6.147,rise:4.297}]
  const southGable=(name,x,width,d,rise)=>{
    const g=range(face(f,x-width/2,(d-.046)/2,-pi/2),'deanery/'+name,
      d+.046,width,6.152,rise,rubble,source,null)
    wings.push({x,z:(d-4.13)/2,width:d+4.255,depth:width+.217,y:6.182,rise:rise+.105,yaw:pi/2})
    gableCap(g.right,6.152,rise)
    return g
  }
  const west=southGable('west',-5.136,7.776,4.99,4.159)
  const east=southGable('east',5.527,6.163,.547,3.713)
  window(west.right,'hall',0,3.056,6,1.981,.586)
  window(west.right,'chamber',0,6.406,4,1.899,.627)
  window(west.right,'cellar',0,.524,2,.699,.491,0)
  window(west.rear,'hall',0,3.042,3,1.813,.565)
  window(west.rear,'undercroft',0,.534,2,.831,.601,0)
  window(east.right,'room',0,2.78,4,1.988)
  window(east.right,'upper',0,6.178,4,1.983)
  window(right,'chapel',0,2.773,5,2.121,.614)
  window(right,'chamber',0,6.435,4,2.016)
  for(const k of sides)lights(order,right,'blocked-'+k,k*1.204,.347,1.117,.73,2,
    {kind:'round',rise:.196,blind:true})
  order.buttresses(right,{axes:[-3.706,3.706],base:-.786,stages:[
    {top:2.184,width:.615,depth:.837},{top:5.583,width:.578,depth:.614,weather:.346}]})
  gableCap(right,6.152,4.165)
  const sill=gradedSill(front,.338,1.113,1.102)
  front.door({id:'stairs',x:.338,sill,width:1.113,height:2.18,paint:oak})
  for(let j=0;j<7;j++)front.box(.338,(sill-1.073)/2-.079*j,.18+.281*j,
    1.693+j*.059,sill+1.073-.158*j,.298,ashlar)
  front.obstacle(.338,.931,1.861,1.934)
  window(front,'stair-head',.338,4.986,3,.863,.462,0)
  for(const x of [-2.109,2.109])window(left,'room-'+x,x,3.038,3,1.812)
  window(rear,'north-hall',-6.113,2.677,4,1.91)
  window(rear,'north-room',-6.113,5.29,4,1.504)
  const north=range(face(f,-6.555,-11.865,-pi/2),'deanery/north',7.279,6.77,5.96,3.804,rubble,source,null)
  wings.push({x:-3.17,z:-9.844,y:5.982,width:11.433,depth:6.984,rise:3.911,yaw:pi/2})
  window(north.left,'kitchen',0,1.784,4,1.907)
  window(north.left,'upper',0,4.879,3,1.691)
  entry(north.front,-1.675,1.051,2.364,{kind:'boarded'})
  window(north.front,'service',.879,1.921,3,1.771,.534)
  window(north.rear,'stair',0,3.623,2,2.371,.529)
  for(const k of sides){
    const pier=north.left.elevation('pier-'+k,face(north.left,k*3.159,-.131,k*pi/4),{width:.63})
    order.buttresses(pier,{axes:[0],base:-.87,stages:[
      {top:2.439,width:.696,depth:1.111},{top:5.25,width:.551,depth:.793,weather:.362}]})
  }
  const shafts=[[-7.973,-3.76,5],[6.936,-4.169,2]]
  const openings=shafts.map(([x,z,n])=>({plan:roofFootprint({x,z,width:n*.52+.163,depth:.758})}))
  roofPlanes(f,{wings,openings,colour:tile,thickness:.134})
  for(const [x,z,n] of shafts)flues(f,x,10.266,z,n)
  order.finish()
  path([[-19821,3190],[-19820,3197],[-19830,3200],[-19841,3195]],2.119)
  boundary([[-19803,3156],[-19800,3170]],1.381)
  boundary([[-19799,3177],[-19796,3192],[-19783,3222]],1.161)
}

// OS 1899: inward-facing cart yards with high blank field returns.
// BCA 2022.3878 shows a low tiled farm range, timber gates and fencing.
// Doors, hatch positions and partitioning of these back ranges inferred.
function service(id,from,to,d,h,r,{gates=[],door,vent=[],loft,roof=tile}={}){
  const f=run(...from,...to)
  const source='OS 1899 BCA 2022.3832; yard openings inferred, BCA 2022.3878'
  const shed=streetRange({...spec(id,d,h,rubble,source),roof:{rise:r,cover:roof},gableEnds:[-1,1]},f)
  if(door!==undefined)entry(shed.front,door,.976,2.021,{kind:'boarded'})
  for(const x of gates){
    const y=gradedSill(f,x,2.673)
    shed.front.door({id:'cart-'+x,x,width:2.673,height:h-.527,sill:y,paired:true,kind:'boarded'})
    f.box(x,h-.427+y,.037,3.019,.214,.181,oak)
  }
  for(const x of vent)shed.front.opening({id:'vent-'+x,x,y:h*.614,width:1.196,height:.869,lights:2,rows:2,kind:'fixed'})
  if(loft)shed.ends[loft].opening({id:'hayloft',x:0,y:h+.563,width:.936,height:.836,lights:2,rows:2,kind:'fixed'})
  return shed
}

function farm(s){
  service('deanery/barn',[-19857,3198],[-19861,3178],8.8,4.06,3.54,
    {gates:[-4.96,2.196],vent:[-8.138,6.91],door:-1.021,loft:1})
  service('deanery/byre',[-19871,3180],[-19878,3182],7.93,2.682,2.585,{door:-1.886,vent:[1.513]})
  service('deanery/carts',[-19863,3171],[-19844,3166],6.5,3.394,2.829,
    {gates:[-6.691,-3.168,1.312],vent:[7.096],door:4.34})
  service('deanery/stable',[-19841,3158.92],[-19846,3140],6.1,3.211,2.665,
    {door:-3.439,gates:[3.135],vent:[-7.391,-.736,7.465],loft:1})
  service('deanery/fold',[-19853,3148],[-19864,3150],8.28,2.882,2.799,
    {door:-2.932,vent:[.514,3.697]})
  service('deanery/tool-house',[-19838,3199],[-19839.42,3193.4],3.158,2.473,1.398,
    {door:-.747})
  service('churchgate/garden-store',[-19778.24,3229.3],[-19770.9,3227.5],4.841,2.643,2.117,
    {door:1.485,vent:[-1.549]})
  path([[-19814,3160],[-19833,3164],[-19839,3176],[-19849,3178],[-19853,3192]],2.772)
  path([[-19838,3166],[-19839,3151],[-19833,3136]],2.51)
  boundary([[-19811,3227],[-19819,3211],[-19843,3206],[-19856,3211],[-19878,3188]],1.138)
  // Orchard in plot 353. Space between the rows follows the OS
  // symbols. Individual crown sizes and the rails to the fold inferred.
  for(const [a,b,n] of [[-19838,3235,5],[-19835,3246,6],[-19831,3257,6],[-19826,3266,6]]){
    for(let i=0;i<n;i++)standard(s,a+i*10.153,b-i*2.489,5.154+.467*(i%3),'orchard')
  }
  parcel([[-19855,3232],[-19775,3222],[-19762,3256],[-19843,3268]],lawn)
  boundary([[-19838,3207],[-19805,3218],[-19791,3224],[-19771,3257],[-19792,3263]],1.179)
  for(const ends of [[-19846,3198,-19839,3202],[-19848,3176,-19857,3171]]){
    const fence=run(...ends)
    const n=Math.ceil(fence.w/1.921)
    for(let i=0;i<=n;i++)fence.box(fence.w*(i/n-.5),.362,0,.127,1.621,.119,'#69533e')
    for(const y of [.211,.574,.984])fence.box(0,y,.079,fence.w,.127,.081,'#826e58')
    fence.obstacle(0,0,fence.w,.206)
  }
  boundary([[-19849,3143],[-19833,3139],[-19830,3147],[-19816,3143]],1.374)
}

// NHLE 1198307, BCA 2023.6143 p.13. The rubble has a roughcast
// finish in this period. Late C18 block presents only two bays to the
// lane but four to the garden. West timber porch of uncertain date omitted.
function cobbHouse(){
  const f=run(-19795.54,3139.42,-19784.83,3137.66)
  const source='OS 1899, NHLE 1198307, BCA 2023.6143 p.13'
  const roughcast=material('render','#c8bda8')
  const {front,left,right,rear}=range(f,'cobb-house',f.w,13.519,6.331,0,roughcast,source)
  const wings=[{width:f.w+.31,depth:13.931,z:-6.7595,rise:3.52,hip:5.033,y:6.399}]
  const south=-2.479
  for(const x of [south,2.512])sash(front,'upper-'+x,x,4.704,1.482,1.879)
  for(const k of [-1,0,1])sash(front,'tripartite-'+k,south+k*1.067,1.674,k?.67:1.343,1.91,k?1:3)
  sash(front,'east',2.512,1.674,1.435,1.91)
  for(const x of [-4.786,-1.568,1.568,4.786]){
    sash(right,'garden-'+x,x,1.387,1.393,2.532)
    sash(right,'bedroom-'+x,x,4.693,1.372,1.915)
  }
  entry(left,.847,1.395,2.319,{steps:2})
  for(const x of [-4.294,3.93])sash(left,'side-'+x,x,1.794)
  sash(left,'landing',.847,4.784,1.364,1.61)
  const north=range(face(rear,-3.648,6.576,-pi/2),'cobb-house/north',13.152,
    7.19,5.681,0,roughcast,source)
  for(const x of [-4.174,0,4.174]){
    sash(north.front,'upper-'+x,x,4.091,1.302,1.481)
    sash(north.front,'service-'+x,x,1.682,1.302,1.547)
  }
  entry(north.right,-1.714,1.086,2.1,{kind:'boarded'})
  sash(north.right,'upper',-1.714,4.137,1.274,1.46)
  const west=range(face(f,-7.723,-14.331),'cobb-house/west',8.328,6.43,5.122,3.416,roughcast,source,null)
  for(const [i,y] of [0,2.698].entries())bowWindow(west.left,{id:'leaded-bow-'+i,x:0,width:3.314,
    projection:1.071,lights:7,rows:5,base:y-.247,sill:y+.603,head:y+1.998,top:y+2.439,paint:ash,frame:oak})
  sash(west.left,'loft',0,6.305,.973,1.234,2)
  sash(west.front,'study',-1.467,1.475,1.776,1.42)
  sash(west.front,'bedroom',-1.467,3.947,1.337,1.432)
  wings.push({x:0,z:-19.899,width:14.133,depth:7.572,y:5.737,rise:3.03,hip:3.427,yaw:pi/2},
    {x:-5.815,z:-17.546,width:12.321,depth:6.755,y:5.184,rise:3.528})
  roofPlanes(f,{wings,colour:tile,thickness:.135})
  for(const [x,y,z] of [[0,9.961,-5.812],[-.757,8.591,-20.46],[-7.058,8.731,-17.544]])
    stack(f,x,y,z,3,'#935e48')
  boundary([[-19803,3145],[-19808,3120],[-19813,3102]],1.741)
  boundary([[-19797.516,3144],[-19780,3140],[-19779,3136]],1.48)
  path([[-19800.34,3148],[-19800.61,3136],[-19797.405,3132.71]],2.046)
}

function churchClose(){
  // Plot 356 on the 1899 sheet. Successive stables, house and
  // cottages turn the corner into the lane. Elevations inferred.
  const source='OS 25-inch 1899, BCA 2022.3832 and BCA 2022.3839, inferred openings'
  const main=run(-19741.91,3125.063,-19727.616,3121.346)
  const {front,rear,left}=range(main,'church-close/garden-house',main.w,9.117,6.091,3.636,rubble,source)
  for(const [j,x] of [-5.393,-1.418,1.769,5.406].entries()){
    sash(front,'upper-'+j,x,4.659,1.19,1.479)
    if(j===1)entry(front,x,1.072,2.283,{fan:true})
    else sash(front,'lower-'+j,x,1.723,1.254,1.71)
  }
  stack(main,-5.937,9.719,-4.613,3,buff)
  stack(main,1.92,9.726,-4.613,2,buff)
  sash(rear,'back',2.755,1.645)
  sash(rear,'stair',-2.145,3.356,1.117,2.074)
  stoneLight(left,'garden',.573,1.689,2.365,1.478,3,0)
  stoneLight(left,'upper',.376,4.702,1.865,1.363,3,0)
  const north=range(face(rear,1.818,3.207,-pi/2),'church-close/rear',6.414,5.346,5.302,2.925,rubble,source)
  entry(north.front,.683,1.014,2.036,{kind:'boarded'})
  sash(north.front,'loft',-.396,4.106,1.14,1.253,2)
  const cottages=run(-19722.319,3135.5,-19708.85,3127.026)
  const row=range(cottages,'church-close/cottages',cottages.w,5.852,4.964,3.071,rubble,source)
  for(const [j,x] of [-5.947,.991,4.121].entries()){
    const w=j===1?1.271:1.437
    row.front.opening({id:'casement-'+j,x,y:1.386,width:w,height:1.184,kind:'casement',lights:2,rows:3})
    row.front.opening({id:'upper-'+j,x,y:3.839,width:w,height:1.077,kind:'casement',lights:2,rows:3})
    entry(row.front,[-3.457,-1.421,6.407][j],.927,1.921,{id:'door-'+j,kind:'boarded',paint:j===0?'#294339':oak})
    row.rear.opening({id:'rear-'+j,x:-x,y:1.541,width:1.13,height:.914,kind:'casement',lights:2,rows:2})
  }
  stack(cottages,-2.497,8.023,-2.921,3,stone)
  stack(cottages,6.953,8.024,-2.922,2,buff)
  service('church-close/cart-house',[-19719.107,3119.278],[-19712.445,3114.777],5.84,2.994,2.342,
    {gates:[1.369],door:-2.614})
  service('church-close/yard',[-19722.398,3110.576],[-19719.816,3109.147],5.214,2.482,1.569,
    {door:-.452})
  service('church-close/stable',[-19751.86,3111.73],[-19749.816,3121.611],6.024,2.814,2.384,
    {gates:[-2.194],vent:[2.681]})
  boundary([[-19779,3136],[-19749,3133],[-19742,3131]],1.59)
  boundary([[-19738,3130],[-19728,3129],[-19722.319,3135.5]],1.618)
  boundary([[-19708.85,3127.026],[-19703,3123],[-19712,3106]],1.86)
  path([[-19740,3145],[-19740,3130],[-19736,3124]],1.672)
}

export function bamptonChurch(s){
  stMary()
  churchyard(s)
  freeSchool()
  churchgate()
  deanery()
  farm(s)
  cobbHouse()
  churchClose()
}
