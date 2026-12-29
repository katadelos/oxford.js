import {garagePoint,frontage,southEnd,northEnd} from '../../survey/morris.js'
import {throughPassage} from '../../architecture/passage.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {run,face,pi,sides,groundLevel,brickHead} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft,samples,sweep,revolve} from '../../architecture/geometry/surfaces.js'
import {roundAperture} from '../../architecture/geometry/aperture.js'
import {mouldings} from '../../architecture/nearby.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {retain} from '../../core/placement.js'

// Tollitt & Lee. POX0124660, 1913, is the control for the projecting
// sign, vents, stacks and roof. Count lights rather than dividing the
// seven architectural bays evenly. Oxford History, 21 Long Wall Street
// (21_old_morris_garage.jpg), shows the joinery below the hire cars.
const record={period:1913,source:'POX0124660 (1913), Historic England 1407549, Oxford History 21 Long Wall Street, OS 25-inch east.',
  inferred:'Heights, paint, folded leaves, office fittings and the lost yard face. Side walls follow the old plot.'}
const brick=material('brick','#a25842'),rubbed=material('brick','#914831'),tile=material('tile','#78483b')
const stone=material('ashlar','#bf9f71'),light=material('ashlar','#cdb68f'),white=material('paint','#efe6d1')
const creamWall=material('render','#c3b8a4')
const green=material('paint','#203d36'),iron=material('iron','#343733'),gold=material('brass','#be9656')
const glass=material('glass','#424a48'),oak=material('wood','#684630'),depth=6.45,eaves=7.16,way=4.14
const tip=frontage/2,office=[10.08,11.824,13.568],sales=6.39
const cornice=profile(-.06,0).projection(.192).ovolo(.061,.057).fillet(.043).projection(.161)
  .drip(.036,.014).fillet(.064).projection(-.042).cymaRecta(.093,.104).fillet(.026).points

// A closed, bevel-edged voussoir between two joint lines, in elevation.
function block(f,paint,outline,back,front,bevel=.009){
  const x=outline.reduce((v,p)=>v+p[0]/outline.length,0),y=outline.reduce((v,p)=>v+p[1]/outline.length,0)
  const ring=(z,d)=>outline.map(([u,v])=>[u-d*Math.sign(u-x),v-d*Math.sign(v-y),z])
  loft(f,paint,[ring(back,0),ring(front-bevel,0),ring(front,bevel)],{smooth:false,caps:true})
}
function keys(f,x,y,w){
  for(const j of [-1,0,1]){
    const u=x+j*w*.19,h=j?.326:.414,b=j?y:y-.064
    block(f,j?stone:light,[[u-.091,b],[u+.091,b],[u+.117+j*.045,y+h],[u-.117+j*.045,y+h]],-.045,j?.072:.108)
  }
}
function sash(f,x,y,id,w=1.04,h=1.75){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights:3,rows:4,trim:white,sill:stone})
  brickHead(f,x,y+h/2,w,rubbed)
}
// The two rows above the transom tip about one continuous lower rail.
// Carry the bars and the glass on that rail, leaving the rebate in place.
function officeLight(f,x,id,ajar=false,clear=false){
  const sill=.93,w=1.069,h=2.072
  f.opening({id,x,y:sill+h/2,width:w,height:h,kind:'casement',lights:3,rows:5,trim:white},()=>{
    const g=retain(f,id+'-vents')
    const transom=sill+1.206
    g.box(x,transom,-.042,w,.074,.139,white)
    for(const k of sides)g.box(x+k*(w/2-.028),sill+h/2,-.063,.056,h,.109,white)
    for(const top of [false,true]){
      const theta=top&&ajar?.34:0,c=Math.cos(theta),s=Math.sin(theta),n=top?2:3
      const base=top?transom+.029:sill,rise=top?sill+h-base:transom-.029-base
      function leaf(u,y,z,width,height,d,paint){
        g.box(x+u,base+y*c-z*s,-.052+y*s+z*c,width,height,d,paint,0,0,theta)
      }
      if(clear)clearPane(face(f,x,.058),0,base+rise/2,w-.122,rise-.033)
      else leaf(0,rise/2,-.016,w-.122,rise-.066,.021,glass)
      for(const k of sides){
        leaf(.451*k,rise/2,0,.054,rise,.069,white)
        leaf(.141*k,rise/2,.005,.022,rise-.095,.048,white)
      }
      for(let j=0;j<=n;j++)leaf(0,.024+(rise-.048)*j/n,0,.856,j===0||j===n?.048:.023,.063,white)
      if(theta){
        g.box(x,base+rise/2,-.148,w-.118,rise,.017,'#29251f')
        for(const k of sides)g.beam(x+k*.459,base+.42,-.101,x+k*.459,base+.626,.161,.016,gold)
      }
    }
    course(g,light,[[x-.62,sill-.116,0],[x+.62,sill-.116,0]],[[-.116,0],[.132,0],[.145,.054],[.012,.119]])
  })
  brickHead(f,x,sill+h,w,rubbed)
  keys(f,x,sill+h,w)
}

// Both rims share the same intrados, including its return into the cut.
// Central ring is a circular segment. Flanking heads are half ellipses.
function arch(f,x,w,spring,rise,centre=false,plain=false){
  const g=face(f,x,0),a=w/2,rad=(a*a+rise*rise)/(2*rise),half=Math.asin(a/rad)
  const section=(t,d=0)=>{
    const u=t*(centre?half:pi/2)
    return centre?[(rad+d)*Math.sin(u),spring+rise-rad+(rad+d)*Math.cos(u)]:
      [(a+d)*Math.sin(u),spring+(rise+d)*Math.cos(u)]
  }
  const draw=mouldings(g,800),count=centre?25:33
  const at=(t,z)=>[...section(t),z]
  for(let i=0;i<count;i++){
    const p=i*2/count-1,q=p+2/count,j=i-(count-1)/2
    const [u]=section(p),[v]=section(q),head=spring+rise
    for(const z of [0,-.16]){
      const l=at(p,z),r=at(q,z)
      draw(brick,l,r,[v,head,z],[u,head,z])
    }
    draw(brick,at(p,0),at(q,0),at(q,-.16),at(p,-.16))
    const key=!plain&&Math.abs(j)<2
    const d=(centre?.346:.257)+(key?j?.107:.186:0),b=key&&!j?-.062:0
    const z=key?j?.122:.164:centre?.077:.032
    block(g,key||centre?j?stone:light:rubbed,
      [section(p+.001,b),section(q-.001,b),section(q-.001,d),section(p+.001,d)],-.036,z,.006)
  }
  if(centre){
    const path=samples(44,t=>at(t*2-1,.086))
    sweep(g,light,path,[[-.023,-.024],[.023,-.024],[.034,.012],[.027,.026],[-.023,.031]],
      {closed:true,up:[0,0,1]})
    for(const k of sides){
      const base=groundLevel(f,x+k*a)-.15
      for(let j=0;j<10;j++){
        const y=base+(spring-base)*j/10,l=(spring-base)/10
        const u=k*(a+.174),r=j?.172:.202
        block(g,j%2?stone:light,[[u-r,y],[u+r,y],[u+r,y+l-.006],[u-r,y+l-.006]],-.127,j?.091:.149,.014)
      }
      g.box(k*(a+.02),spring-.065,.04,.111,.13,.235,light)
    }
  }
  return u=>spring+rise*Math.sqrt(Math.max(0,1-(u/a)**2))
}

function doorPanel(g,x,y,w,h){
  g.box(x,y,.019,w,h,.058,green)
  for(const k of sides){
    g.box(x+k*(w/2-.042),y,.064,.084,h,.083,green)
    g.box(x,y+k*(h/2-.042),.064,w-.164,.084,.083,green)
    g.box(x+k*(w/2-.101),y,.056,.026,h-.167,.032,green)
    g.box(x,y+k*(h/2-.101),.056,w-.201,.026,.032,green)
  }
  g.box(x,y,.042,w-.235,h-.235,.039,green)
}
function tradeArch(f,k){
  const x=sales*k,w=3.71,spring=2.578,rise=.738,sill=k>0?.78:-.08
  f.aperture({x,width:w,base:sill,top:spring+rise})
  f.part(k>0?'sales-room':'paint-shop',{kind:k>0?'shopfront':'door',x,y:(sill+spring+rise)/2,width:w,height:spring+rise-sill})
  const top=arch(f,x,w,spring,rise),g=retain(face(f,x,-.126),'elliptic-fan')
  const n=16
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*w/n,h=top(u)-spring
    g.box(u,spring+h/2,-.014,w/n,h,.022,glass)
    if(i)g.box(u-w/(2*n),(spring+top(u-w/(2*n)))/2,.022,.034,top(u-w/(2*n))-spring,.054,white)
  }
  const rail=samples(48,t=>{const u=w/2*Math.sin(pi*(t-.5));return [u,top(u),.04]})
  sweep(g,green,rail,[[-.011,-.058],[.079,-.058],[.079,.051],[-.011,.051]],{closed:true,up:[0,0,1]})
  g.box(0,spring,.031,w,.112,.169,green)
  for(let i=-2;i<=2;i++)g.box(i*(w-.094)/4,(spring+sill)/2,.026,i%2?.061:.094,spring-sill,.138,green)
  if(k<0){
    for(let i=-1.5;i<=1.5;i++){
      for(let j=0;j<2;j++)doorPanel(g,i*w/4,.35+j*.74,w/4,.74)
      for(const j of [-1,1])g.box(i*w/4+j*.213,2.01,0,.407,1.11,.029,glass)
      g.box(i*w/4,2.01,.025,.03,1.11,.069,green)
      g.box(i*w/4,2.01,.025,w/4,.031,.063,green)
    }
    for(const v of [.4,1.29])for(const t of sides){
      g.box(t*1.593,v,.122,.529,.056,.028,iron)
      g.cyl(t*1.822,v,.139,.024,.024,.164,iron,16)
      for(const u of [1.38,1.56,1.74])g.cyl(t*u,v,.141,.013,.013,.016,iron,6,0,pi/2)
    }
    g.box(0,1.18,.152,.324,.08,.044,iron)
  }else{
    clearPane(f,x,(spring+sill)/2,w,spring-sill)
    f.box(x,sill-.06,.024,w+.21,.127,.29,light)
    // Partition and the clerk's writing slope in the next light.
    const desk=face(f,3.229,0)
    desk.box(.88,2,-1.407,.101,2.77,2.572,creamWall)
    desk.box(0,2,-2.643,1.75,2.8,.103,creamWall)
    desk.box(0,.851,-.71,1.478,.343,.769,oak)
    desk.box(0,1.064,-.686,1.5,.052,.819,oak,0,0,.14)
    desk.box(-.137,1.099,-.583,.482,.03,.31,'#f8edd5',.033,0,.14)
    revolve(desk,iron,[[1.117,.054],[1.189,.055],[1.204,.029],[1.233,.03]],
      {x:.279,z:-.802,caps:true})
    desk.beam(.281,1.226,-.788,.232,1.408,-.831,.009,oak)
    for(const y of [1.133,1.58,1.996]){
      desk.box(0,y,-2.46,1.725,.04,.359,oak)
      for(let i=0;i<11;i++){
        const u=-.681+i*.109,h=.327+(i%3)*.022
        desk.box(u,y+h/2+.021,-2.438,.103,h,.294,i%3?green:oak)
        desk.box(u,y+.274,-2.286,.072,.038,.008,'#dbc99a')
      }
    }
    // A sales-room counter set back from the plate with catalogues,
    // a sample rim, two lamps and the turned rests that hold them.
    g.box(0,.516,-1.62,w,.59,3.12,oak)
    g.box(0,.831,-1.62,w+.044,.062,3.12,'#ad875d')
    g.box(0,1.81,-2.01,w+.42,2.21,.12,'#7d6047')
    for(let i=-3;i<=3;i++)g.box(i*.53,1.67,-1.925,.043,1.66,.059,oak)
    const rim=samples(52,t=>[.477*Math.cos(t*2*pi),1.343+.477*Math.sin(t*2*pi),-.71],true)
    sweep(g,gold,rim,[[0,-.04],[.028,-.04],[.028,.04],[0,.04]],{loop:true,closed:true,up:[0,0,1]})
    for(let i=0;i<12;i++)g.beam(0,1.343,-.747,...rim[Math.round(i*52/12)],.026,oak)
    g.cyl(0,1.343,-.71,.079,.079,.19,gold,20,0,pi/2)
    for(const j of sides){
      const u=j*1.23
      revolve(g,gold,[[.87,.16],[.91,.16],[.938,.062],[1.04,.046],[1.07,.082],[1.16,.094]],{x:u,z:-.694,caps:true})
      g.cyl(u,1.23,-.689,.163,.131,.289,gold,24,0,pi/2)
      g.cyl(u,1.23,-.537,.14,.14,.018,'#ddd2b1',24,0,pi/2)
      g.box(j*.693,.898,-.28,.284,.072,.35,'#eee1be',j*.22)
    }
  }
}

function pediment(f){
  const base=7.71,axis=base+.742,r=.426,draw=mouldings(f,800)
  const {panels:[field],rim}=roundAperture([[[-2.694,base],[2.694,base],[0,base+2.215]]],
    {centre:[0,axis],radius:r,marks:[0,pi/2,pi,3*pi/2],tolerance:.001})
  for(const tri of field)draw(brick,...tri.map(([x,y])=>[x,y,.163]))
  loft(f,rubbed,[.168,-.22].map(z=>rim.map(([x,y])=>[x,y,z])))
  f.cyl(0,axis,-.113,r,r,.012,glass,48,0,pi/2)
  for(const k of sides){
    const length=2*Math.sqrt(r*r-.134**2)
    f.box(.134*k,axis,-.075,.029,length,.064,white)
    f.box(0,axis+.134*k,-.075,length,.029,.064,white)
    const path=[[k*2.722,base,.146],[0,base+2.247,.146]]
    course(f,white,k<0?path:path.reverse(),cornice,{up:[0,1,0]})
  }
  // Turn the carved annuli as one profile, then seat the four keys.
  const ring=samples(72,t=>[r*Math.cos(2*pi*t),axis+r*Math.sin(2*pi*t),.164],true)
  sweep(f,stone,ring,[[-.024,-.257],[-.024,.036],[.012,.066],[.022,.067],[.041,.033],
    [.074,.031],[.098,.072],[.118,.078],[.127,.054],[.146,.036],[.146,-.064]],
    {loop:true,closed:true,up:[0,0,1]})
  for(let i=0;i<4;i++){
    const a=i*pi/2
    const p=(u,v)=>[v*Math.cos(a)-u*Math.sin(a),axis+v*Math.sin(a)+u*Math.cos(a)]
    block(f,light,[p(-.079,.395),p(-.142,.656),p(.142,.656),p(.079,.395)],.141,.292)
  }
  for(const k of sides)for(let j=0;j<8;j++){
    const d=.26+j*.314
    f.box(k*d,base+2.178-d*.825,.324,.124,.155,.297,white,0,-k*.689)
  }
}
function eave(f,l,r,y){
  const g=retain(f,'modillions'),n=Math.round((r-l)/.386)
  course(f,white,[[l,y-.289,0],[r,y-.289,0]],cornice)
  for(let i=0;i<n;i++){
    const x=l+(r-l)*(i+.5)/n
    g.box(x,y-.287,.162,.103,.142,.309,white)
    g.box(x,y-.223,.174,.144,.043,.324,white)
    g.cyl(x,y-.34,.26,.038,.038,.125,white,10,pi/2)
  }
}
function crown(f){
  const raised=7.736
  f.box(0,(eaves+raised)/2,-depth/2,8.61,raised-eaves,depth,brick)
  roofPlanes(f,{colour:tile,thickness:.125,wings:[
    {width:frontage+.86,depth:depth+.86,y:eaves,z:-depth/2,rise:2.53,hip:3.51},
    {width:9.24,depth:depth+.89,y:raised,z:-depth/2,rise:2.512,hip:3.26},
    {width:4.31,depth:5.51,y:raised,z:-1.59,rise:2.51,yaw:pi/2,hip:[0,1.16]}
  ]})
  for(const k of sides){
    const end=face(f,k*tip,-depth/2,k*pi/2)
    eave(end,-depth/2-.073,depth/2+.073,eaves)
    // A broad corbelled breast rises through the hip, clear of the
    // lower chauffeurs' room. Six short pots seen almost in line.
    const x=k*(tip-.69)
    f.box(x,8.595,-depth/2,.814,3.52,2.04,brick)
    for(const [y,w,h,d] of [[9.884,.92,.08,2.14],[10.034,1.019,.22,2.235],[10.244,1.108,.214,2.331],[10.384,1.264,.071,2.493]])
      f.box(x,y,-depth/2,w,h,d,rubbed)
    for(let j=-4;j<=4;j++)f.box(x,9.84,-depth/2+j*.237,.962,.218,.138,rubbed)
    for(let j=0;j<6;j++){
      const z=-depth/2+(j-2.5)*.329
      revolve(f,'#804330',[[10.394,.132],[10.45,.129],[10.632,.11],[10.657,.13],[10.728,.13],[10.728,.091],[10.42,.091]],
        {x,z,steps:16,creases:[1,2,3,4,5]})
    }
  }
  pediment(f)
}
function entrance(f){
  arch(f,0,way,3.116,1.102,true)
  for(const k of sides){
    // Paired leaves folded back against the reveal. The stops and
    // hinge knuckles sit on the wall side of the clear drive.
    const g=retain(face(f,k*(way/2-.112),-1.25,-k*pi/2),'folded-gates')
    for(const j of [-1.5,-.5,.5,1.5]){
      const x=j*.502
      for(let i=0;i<4;i++)doorPanel(g,x,.346+i*.536,.502,.536)
      g.box(x,2.685,.036,.5,.99,.058,glass)
      for(const s of sides)g.box(x+s*.225,2.685,.069,.052,1.022,.086,green)
      for(let i=0;i<=3;i++)g.box(x,2.214+i*.317,.073,.5,.042,.075,green)
      g.box(x,2.69,.067,.028,.932,.051,green)
    }
    for(const y of [.38,1.93,3.083]){
      g.cyl(0,y,.117,.028,.028,.187,gold,12)
      g.box(0,y,.119,.406,.055,.025,iron)
      for(const u of [-.161,-.064,.064,.161])g.cyl(u,y,.141,.011,.011,.023,gold,6,0,pi/2)
    }
    g.obstacle(0,.03,2.095,.224)
    const guard=groundLevel(f,k*1.916)
    revolve(f,iron,[[guard-.18,.126],[guard+.085,.126],[guard+.127,.102],[guard+.48,.065],[guard+.527,.073],[guard+.579,.04]],
      {x:k*1.916,z:.106,caps:true,steps:16})
    f.obstacle(k*1.916,.106,.246,.263)
  }
  // VR wall box on the north pier and the double-sided hanging board.
  const post=face(f,2.39,.12),red=material('paint','#9d3126')
  post.box(0,1.34,.044,.389,.813,.11,red)
  for(const k of sides)post.box(.178*k,1.34,.106,.038,.84,.056,red)
  post.box(0,1.52,.117,.319,.073,.041,iron)
  post.box(0,1.569,.134,.372,.043,.107,red)
  post.box(0,1.228,.117,.231,.196,.03,white)
  for(const k of sides){
    post.box(.124*k,1.228,.134,.016,.211,.017,red)
    post.box(0,1.228+.102*k,.134,.254,.019,.017,red)
    post.cyl(-.174,1.206+.149*k,.135,.018,.018,.098,red,14)
    post.cyl(.139*k,1.505,.135,.025,.025,.029,iron,18,0,pi/2)
  }
  post.box(0,1.509,.144,.264,.042,.008,'#1c1717')
  post.sign('LETTERS',0,1.567,.189,.232,.031,'#9d3126','#efc782')
  for(let i=-3;i<=3;i++){
    const y=1.228+i*.019
    for(const k of sides)post.box(.054*k,y,.133,.079,.004,.003,'#615545')
  }
  post.sign('V R',0,1.673,.112,.238,.108,'#9d3126','#e4bb6d')
  post.cyl(.117,1.049,.134,.029,.029,.052,gold,12,0,pi/2)
  post.cyl(.117,1.053,.161,.007,.007,.004,iron,12,0,pi/2)
  post.box(.117,1.044,.161,.006,.016,.004,iron)
  const arm=face(f,-2.347,0)
  arm.box(0,5.384,.884,.072,.077,1.782,iron)
  arm.beam(0,4.839,.067,0,5.387,.78,.04,iron)
  for(const z of [.64,1.576])arm.cyl(0,5.226,z,.013,.013,.31,iron,10)
  arm.box(0,4.69,1.11,.117,.789,1.356,green)
  for(const k of sides){
    const sign=face(arm,k*.063,1.11,k*pi/2)
    for(const j of sides){
      sign.box(0,4.69+j*.361,.004,1.322,.018,.015,gold)
      sign.box(j*.649,4.69,.004,.018,.713,.015,gold)
    }
    for(const [y,t] of [[4.84,'MORRIS'],[4.538,'GARAGE']])sign.sign(t,0,y,.004,1.176,.273,'#203d36','#f5e3bd')
  }
}
function elevation(f,rear){
  for(const k of sides){
    for(const [i,u] of office.entries()){
      sash(f,u*k,5.403,'office-'+k+'-'+i)
      if(!rear)officeLight(f,u*k,'lower-'+k+'-'+i,k>0&&i!==2)
      else if(i!==1)sash(f,k*u,1.94,'lower-'+k+'-'+i,1.16,1.7)
      else f.door({id:'yard-'+k,x:u*k,sill:.083,width:1.279,height:2.373,paint:green,trim:white,kind:'boarded'})
    }
    for(let i=-1;i<=1;i++)sash(f,(sales+1.289*i)*k,5.403,'workroom-'+k+'-'+i,.95)
    for(const x of [1.164,3.174])sash(f,k*x,6.114,'central-'+k+'-'+x,x<2?.958:.865,1.639)
    officeLight(f,3.229*k,'clerk-'+k,false,!rear&&k>0)
    if(rear){
      for(const j of sides)sash(f,sales*k+j*.944,1.94,'store-'+k+'-'+j,1.404,1.786)
    }else tradeArch(f,k)
    for(const [u,w,y] of [[2.69,.323,7.68],[4.126,.405,7.68],[8.788,.416,eaves],[tip-.228,.455,eaves]]){
      f.box(k*u,y/2-.24,.031,w,y+.48,.16,brick)
      f.box(k*u,.262,.067,w+.094,.725,.192,rubbed)
      f.box(k*u,.699,.071,w+.088,.134,.21,stone)
      f.box(k*u,y-.466,.07,w+.115,.088,.215,rubbed)
    }
    const l=k<0?-tip-.08:4.306,r=k<0?-4.306:tip+.08
    eave(f,l,r,eaves)
    gutter(f,{path:[[l,eaves-.019,.352],[r,eaves-.019,.352]]})
    const x=8.788*k
    downpipe(f,{path:[[x,6.601,.203],[x,6.342,.203],[x,6.179,.173],[x,.222,.173],[x,.073,.328]]})
    f.sign('1910',x,6.856,.396,.278,.091,'#343733','#bcac8f')
    const [a,b]=rear?[office[1]-.701,office[1]+.701]:k<0?[sales-1.855,sales+1.855]:[tip,tip]
    for(const [lo,hi] of [[way/2,a],[b,tip]])if(hi>lo){
      for(const [y,h,d] of [[.189,.86,.158],[.637,.11,.214],[.747,.063,.177]])
        f.box(k*(lo+hi)/2,y,.008,hi-lo,h,d,y===.637?stone:rubbed)
    }
  }
  sash(f,0,6.114,'centre',.958,1.639)
  if(rear){
    eave(f,-4.387,4.387,7.71)
    arch(f,0,way,3.116,1.102,true,true)
  }else{
    for(const k of sides)eave(f,k<0?-4.39:2.698,k<0?-2.698:4.39,7.71)
    entrance(f)
  }
}
function chauffeurs(from){
  const f=run(...from,...northEnd),w=f.w,d=4.12
  const model=building(f,{...record,id:'longwall/chauffeurs',width:w,depth:d,wall:brick,eaves:4.287,base:-1})
  const front=model.elevation('front',{...f},{skin:true})
  f.box(0,1.637,-(d+.16)/2,w,5.274,d-.16,brick)
  f.block(0,-d/2,w,d)
  for(let i=-1;i<=1;i++)officeLight(front,i*1.177,'chauffeurs-'+i)
  front.course({y:.626,z:.021,depth:.228,height:.127,material:stone})
  f.box(0,4.304,-d/2,w,.099,d,'#625c52')
  for(const k of sides)f.box(k*(w/2-.129),2.151,.059,.259,4.927,.191,rubbed)
  const top=samples(32,t=>[(t-.5)*w,4.279+.443*Math.pow(2*t-1,8),.061])
  loft(f,brick,top.map(([x,y,z])=>[[x,4.07,z],[x,4.07,-.205],[x,y,-.205],[x,y,z]]),{smooth:false,caps:true})
  course(f,rubbed,top,[[-.306,-.031],[.037,-.031],[.053,.047],[.039,.079]])
}

export function morrisGarage(){
  const end=garagePoint(tip,0),s=run(...southEnd,...end)
  const at=4.18
  const {front,rear}=throughPassage(s,{...record,id:'longwall/morris-garage',wall:brick,eaves,depth,workroom:true},
    {id:'drive',width:way,height:4.218,clearance:3.116,
      reveals:sides.map(side=>({side,id:side<0?'west-office':'east-office',
        room:side>0?{floor:.67,ceiling:3.42,depth:2.73}:undefined,
        doors:[{id:'office',at,sill:.099,width:1.042,height:2.347,kind:'panelled',trim:white,paint:green}]}))})
  crown(front)
  elevation(front,false)
  elevation(rear,true)
  s.box(0,4.207,-depth/2,way,.035,depth-.38,creamWall)
  for(let i=0;i<6;i++)s.box(0,4.082,-.421-i*1.114,way,.228,.158,oak)
  for(const k of sides){
    const g=face(s,k*(way/2-.007),-depth/2,-k*pi/2)
    for(const [l,r] of [[.08,at-.624],[at+.624,depth-.08]]){
      const u=k*(depth-l-r)/2
      g.box(u,.339,.018,r-l,.664,.046,rubbed)
      g.box(u,.703,.042,r-l,.063,.077,stone)
    }
  }
  chauffeurs(end)
}
