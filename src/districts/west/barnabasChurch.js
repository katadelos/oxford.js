import {face,pitch,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {light,roundel,pierced,archOrder,leadLight,bifora,plankDoors} from '../../architecture/lombard.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {laidEaves} from '../../architecture/roofs/cover.js'
import {campanile} from './barnabasTower.js'

// St Barnabas, 1910. NLS 25-inch and the EA surface minus local ground
// fix the axes, main spans and ridges. NHLE 1299646 controls the blind
// sanctuary, Lady Chapel and west entrances. Omit the 1919 St George apse.
// Google Street View Jun 2022, Cardigan St (-492.15,-322.08), first
// doorway (-504.33,-308.82), vestry (-483.90,-327.21), Canal St
// (-481.90,-350.49). POX0335601 (1974–75) also shows the close pair at
// the east end of the clerestory. Infer the obscured north aisle from
// the south and estimate the pane divisions, fixings and painted finishes.
const render=material('render','#caba9e'),dress=material('render','#deceae')
const red=material('brick','#92503c'),buff=material('brick','#c59f74')
const blue=material('brick','#644e44'),iron=material('iron','#383332')
const slate=material('slate','#54535a'),lead=material('lead','#716e6b')
const end=17.93,aisle=9.695,half=5.355,depth=.363

// Stop the brick bands on the reveals and turn each jamb detail
// independently. Each window station is read from the outside face.
function band(f,y,w,c=red,height=.074,stops=[]){
  let start=-w/2
  for(const [a,b] of [...stops,[w/2,w/2]]){
    if(a>start)f.box((a+start)/2,y,.002,a-start,height,.026,c)
    start=b
  }
}
function slit(f,x,sill,spring,width){
  const r=width/2
  leadLight(f,x,sill,width,spring,r,-depth+.024)
  archOrder(f,x,spring,r,.112,.03,[red,blue,red],{count:23})
  archOrder(f,x,spring,r+.117,.282,.022,[red,buff,buff],{count:33})
  archOrder(f,x,spring,r+.4,.074,.049,[red],{count:35,depth:.062})
  for(const k of sides){
    f.box(x+k*(r+.053),(spring+sill)/2,.004,.106,spring-sill,.054,red)
    for(let j=1;j<5;j++)f.box(x+k*(r+.382),sill+(spring-sill)*j/5,.005,.554,.071,.027,red)
  }
  f.box(x,sill-.231,.006,width+.092,.463,.048,dress)
  f.box(x,sill-.462,.019,width+.144,.074,.074,blue)
  f.box(x,sill-.009,-.095,width+.102,.112,.46,dress,0,0,.196)
  return light(x,sill,width,spring,r)
}
function clerestory(m,k){
  const f=face(m,0,k*half,k>0?0:pi),width=.954
  const xs=[-13.95,-9.237,-4.525,.187,4.18,6.087].map(x=>x*k).sort((a,b)=>a-b)
  const cuts=xs.map(x=>slit(f,x,7.936,10.519,width))
  pierced(f,light(0,-1.4,2*end,11.96),cuts,render,depth)
  for(const y of [8.14,9.857,10.153]){
    band(f,y,2*end,y===10.153?blue:red,.076,xs.map(x=>[x-.582,x+.582]))
  }
  for(const y of [11.519,11.611,11.702])band(f,y,2*end,y===11.611?buff:red)
  for(const j of sides)for(let i=0;i<11;i++){
    const w=i%2?.704:1.035
    f.box(j*(end-w/2),7.245+i*.408,.007,w,.074,.023,red)
  }
  eavesGutter(f,2*end,11.913)
  for(const x of [-15.946,-8.323,-2.307,5.16,16.88])fallPipe(f,x*k,11.913,6.63)
}

function cross(f,y){
  f.box(0,y+.18,0,.278,.36,.266,dress)
  f.cyl(0,y+.447,0,.074,.149,.224,dress,8)
  f.box(0,y+.78,0,.096,.694,.083,iron)
  f.box(0,y+.915,0,.499,.074,.08,iron)
  f.box(0,y+.92,0,.302,.302,.098,dress,0,pi/4)
  f.cyl(0,y+.92,0,.081,.081,.131,iron,16,0,pi/2)
}

// A triple overlight belongs to the first south aisle bay. The brick
// elbows project above the meeting stiles, clear of the hinge pintles.
function southDoor(f,x){
  const openings=[light(x,.175,1.393,2.538)]
  plankDoors(f,x,.175,1.393,2.363,-.253)
  f.box(x,.09,-.025,1.507,.176,.693,dress)
  f.box(x,2.601,.013,1.99,.126,.155,dress)
  for(let i=-1;i<=1;i++){
    openings.push(light(x+i*.534,2.691,.295,3.152))
    leadLight(f,x+i*.534,2.691,.295,3.152,0,-.267)
    f.box(x+i*.534,3.197,.007,.42,.09,.056,dress)
  }
  for(const k of sides){
    f.box(x+k*.724,1.278,-.134,.067,2.321,.331,dress)
    for(let j=0;j<11;j++){
      const d=j%3===0?.218:.153
      f.box(x+k*.979,1.716+.076*j,d/2,.571,.069,d,j%2?red:buff)
    }
    f.box(x+k*1.074,.938,.048,.787,.079,.173,red)
    f.box(x+k*.854,2.824,.009,.333,.073,.061,red)
    f.box(x+k*.854,3.014,.009,.333,.073,.061,red)
  }
  return openings
}
function aisleRange(m,k){
  const w=25.11,centre=-5.375
  const f=face(m,centre,k*aisle,k>0?0:pi),holes=[]
  const starts=k>0?[-1,0,1,2]:[-2,-1,0,1,2]
  for(const i of starts){
    const x=5.022*i
    holes.push(bifora(f,x,2.223,1.805,1.103,{depth}))
    for(const j of sides)f.box(x+j*1.023,2.421,.006,.242,.074,.033,red)
  }
  if(k>0)holes.push(...southDoor(f,-10.044))
  pierced(f,light(0,-1.29,w,4.104),holes,render,depth)
  const stops=k>0?[[-10.744,-9.344]]:[]
  for(const y of [1.887,2.044,3.547])band(f,y,w,red,.075,stops)
  band(f,-.363,w,red,1.929,stops)
  const run=aisle-half+.164,angle=Math.atan2(2.598,run)
  f.box(0,5.403,.164-run/2,w+.146,.15,Math.hypot(run,2.598),slate,0,0,angle)
  laidEaves(f,[-w/2,4.188,.178],[w/2,4.188,.178],Math.tan(angle),slate)
  f.box(0,6.713,-run+.208,w,.22,.119,lead)
  eavesGutter(f,w,4.068,.205)
  for(const x of [-7.531,7.461])fallPipe(f,k*x,4.068,.058,.205)
  for(const j of sides){
    const g=face(f,j*w/2,-(aisle-half)/2,j*pi/2),a=(aisle-half)/2
    const top=[[a,4.104+(1+j)*1.28],[-a,4.104+(1-j)*1.28]]
    pierced(g,[[-a,-1.35],[a,-1.35],...top],[],render,depth)
  }
  f.block(0,-(aisle-half)/2,w,aisle-half)
}

// POX0026519, Hills & Saunders album 1870–80. The west gable has
// two small square lights between the porches and the baptismal apse.
// The broad ring stops on the springing of the oculus. Towpath view
// Aug 2024 at -560.56,-301.09 confirms this upper section. The colour
// and exact number of medallions in the glass are uncertain.
function westPorch(west,x){
  const g=face(west,x,1.114),w=4.31
  const cut=light(0,.165,2.031,2.478,1.0155)
  pierced(g,[[-w/2,-1.37],[w/2,-1.37],[w/2,3.867],[0,5.535],[-w/2,3.867]],[cut],render,1.13)
  g.block(0,-.557,w,1.114)
  plankDoors(g,0,.165,2.031,2.313,-.72)
  leadLight(g,0,2.478,2.031,2.479,1.0155,-.736)
  g.box(0,2.477,-.404,2.168,.149,.766,dress)
  for(const [r,d,z,c,n] of [[1.0155,.109,.052,[red],39],[1.135,.152,.104,[buff],43],
      [1.296,.218,.122,[red,buff],46],[1.522,.081,.159,[red],53]]){
    archOrder(g,0,2.478,r,d,z,c,{count:n,depth:z+.029})
    for(const k of sides)g.box(k*(r+d/2),1.319,z/2,d,2.317,z+.021,c[0])
  }
  for(const k of sides){
    for(let i=0;i<10;i++)g.box(k*1.346,.248+.216*i,.112,.491,.079,.127,red)
    for(let i=0;i<3;i++)g.box(k*1.315,2.31+.074*i,.112,.647+i*.079,.073,.219+i*.041,dress)
    for(let i=0;i<6;i++){
      const a=.274+i*.342,y=5.531-a*.773
      g.box(k*a,y-.176,.039,.159,.311,.156,red)
    }
    g.box(k*1.104,4.711,-.524,2.872,.133,1.459,slate,0,-k*.658)
    g.beam(k*2.224,3.841,.159,0,5.615,.159,.154,dress)
  }
  g.box(0,.087,-.134,2.153,.165,1.265,dress)
  g.box(0,.029,.593,2.371,.071,.332,dress)
}

function westEnd(m){
  const g=face(m,-end,0,-pi/2)
  const y=9.986,r=1.782,eyes=[roundel(0,y,r)]
  for(const k of sides){
    const x=k*4.129
    eyes.push(light(x,1.321,.728,2.465))
    leadLight(g,x,1.321,.728,2.465,0,-.348)
    g.box(x,2.552,.022,.984,.157,.147,dress)
    g.box(x,1.246,.039,1.005,.151,.233,dress)
    for(const t of [.642,1.117,2.809,3.167])g.box(k*4.163,t,.025,2.383,.085,.102,red)
  }
  pierced(g,light(0,-1.38,half*2,11.96),eyes,render,.432)
  // The top of the eye just clears the gable. Its archivolt springs
  // on the same centre, with a square ended brick string at either end.
  const glass=material('paint','#46505b'),came=material('lead','#393335')
  pierced(g,roundel(0,y,r),[],glass,.041,-.373)
  for(let i=0;i<12;i++){
    const a=i*pi/6,u=1.141*Math.cos(a),v=y+1.141*Math.sin(a)
    archOrder(g,u,v,.243,.025,-.353,[came],{angle:2*pi,depth:.024})
    archOrder(g,u,v,.271,.013,-.352,[dress],{angle:2*pi,depth:.024})
  }
  for(const a of [.314,.481,.768,1.533,1.706])
    archOrder(g,0,y,a,.029,-.355,[came],{angle:2*pi,depth:.024})
  for(let i=-12;i<=12;i++){
    const t=.146*i,d=2*Math.sqrt(r*r-t*t)
    g.box(t,y,-.363,.011,d,.025,iron)
    g.box(0,y+t,-.356,d,.012,.024,iron)
    if(i%5===0)g.box(0,y+t,-.338,d,.034,.033,iron)
  }
  archOrder(g,0,y,r,.124,.041,[red],{angle:2*pi,count:147,depth:.142})
  archOrder(g,0,y,r+.13,.311,.063,[buff,red,buff],{angle:2*pi,count:156,depth:.142})
  archOrder(g,0,y,r+.45,.108,.064,[red],{angle:2*pi,count:164,depth:.104})
  archOrder(g,0,y,r+.56,.143,.096,[dress],{depth:.117})
  for(const t of [7.639,8.281,9.119])for(const k of sides){
    g.box(k*2.425,t,.005,.861,.083,.046,red)
    g.box(k*1.984,t+.296,.013,.083,.594,.047,red)
  }
  for(const t of [13.535,13.857]){
    const w=2*(14.865-t)/.623
    g.box(0,t,.009,w,.082,.039,red)
  }
  for(const k of sides){
    westPorch(g,k*7.525)
    for(let i=0;i<11;i++){
      const w=i%2?.74:1.084
      g.box(k*(half-w/2),7.245+i*.408,.004,w,.075,.034,red)
    }
    for(const v of [9.91,10.118])g.box(k*3.874,v,.004,2.964,.082,.048,red)
    g.beam(k*half,11.983,.086,0,15.322,.086,.209,dress)
    g.beam(k*4.92,11.798,.031,0,14.863,.031,.079,red)
  }
  cross(face(g,0,.045),15.274)
  const c=face(g,0,.015),radius=3.01
  const step=pi/5,n=12
  for(let j=-2;j<=2;j++){
    // Spread the render over the true half cylinder. One narrow flat
    // per light takes the stepped plaster returns and the projecting sill.
    const b=face(c,0,0,j*step),p=face(b,0,radius)
    const alpha=Math.asin(.4/radius)
    for(const k of sides){
      const from=k<0?-step/2:alpha
      revolve(b,render,[[-1.26,radius],[6.151,radius]],{start:from,angle:step/2-alpha,steps:n,range:3200})
      p.box(k*.311,4.823,-.096,.183,2.656,.192,dress)
      for(let i=0;i<3;i++)p.box(k*(.223+i*.038),4.832,-.141+i*.061,.051,1.699,.17,dress)
    }
    p.box(0,1.312,-.115,.808,5.331,.235,render)
    p.box(0,5.916,-.115,.806,.469,.235,render)
    p.box(0,3.965,-.056,.551,.116,.408,dress,0,0,.248)
    leadLight(p,0,3.965,.443,5.685,0,-.19)
  }
  for(const y of [.53,1.228,1.913,2.151,3.484,5.329,5.958]){
    const a=y===5.329?.137:0
    if(a)for(let i=-2;i<=2;i++)for(const k of sides){
      revolve(c,red,[[y-.036,radius+.015],[y+.036,radius+.015]],
        {start:i*step+(k>0?a:-step/2),angle:step/2-a,steps:9})
    }
    else revolve(c,red,[[y-.036,radius+.015],[y+.036,radius+.015]],{start:-pi/2,angle:pi})
  }
  revolve(c,slate,[[6.099,3.178],[6.243,3.174],[7.782,.018]],{start:-pi/2,angle:pi,creases:[1],range:3200})
  halfRoundBlock(c,radius)
}

function halfRoundBlock(c,r){
  const n=16
  c.footprintPolygon(samples(n,t=>[r*Math.sin((t-.5)*pi),r*Math.cos((t-.5)*pi)]))
  for(let i=0;i<n;i++){
    const a=(i+.5)*pi/n-pi/2
    c.obstacle(r*Math.sin(a)/2,r*Math.cos(a)/2,2*r*Math.sin(pi/(2*n)),r,a)
  }
}

// The east wall is blind. Three stepped brick crosses rise off the same
// bond line. Carry the corbelling around a continuous semicircular shell.
function sanctuary(m){
  const c=face(m,end,0,pi/2),r=5.21
  c.box(0,5.29,-.234,half*2,13.34,.468,render)
  function belt(paint,profile){
    revolve(c,paint,profile,{start:-pi/2,angle:pi,steps:114,range:3200,
      creases:profile.slice(1,-1).map((_,i)=>i+1)})
  }
  belt(render,[[-1.38,r],[11.347,r]])
  for(const y of [2.955,3.277,4.836,6.219,8.916,9.117,10.13,10.28,10.856,11.122]){
    const d=y>10.8?.19:y>9?.095:.045
    belt(y===9.117||y===10.856?blue:red,[[y-.043,r-.007],[y-.043,r+d],[y+.036,r+d],[y+.036,r-.009]])
  }
  for(let j=-23;j<=23;j++){
    const f=face(c,0,0,j*pi/47)
    f.box(0,10.545,r+.071,.169,.416,.196,j%2?red:buff)
    f.box(0,10.745,r+.103,.207,.116,.226,blue)
  }
  belt(blue,[[10.936,r],[11.063,r+.237],[11.249,r+.237],[11.264,r+.313]])
  belt(lead,[[11.226,r+.301],[11.336,r+.304],[13.017,.014]])
  for(let i=-10;i<=10;i++){
    const a=face(c,0,0,i*pi/21)
    a.beam(0,11.344,r+.309,0,13.022,0,.052,lead)
  }
  for(const j of [-1,0,1]){
    const f=face(c,0,0,j*.396)
    f.box(0,7.31,r+.004,.143,2.1,.052,red)
    f.box(0,7.934,r+.003,.903,.121,.057,red)
    for(const k of sides)for(let i=1;i<=6;i++)
      f.box(k*i*.079,6.796-i*.079,r+.014,.119,.081,.116,blue)
  }
  halfRoundBlock(c,r)
}

// The chapel runs a little beyond the sanctuary. The blind gable takes
// the end of the pavement. Only its last south light faces Canal Street.
function ladyChapel(m){
  const west=7.18,east=23.764,w=east-west,d=5.722
  const p=face(m,(east+west)/2,-half-d/2)
  p.block(0,0,w,d)
  pitch(p,0,6.518,0,w,d,2.412,slate,render)
  for(const k of sides){
    const a=face(p,0,k*d/2,k>0?0:pi)
    const xs=k>0?[5.912]:[-6.628,-4.69,-1.769,.169,3.092,5.03,6.901]
    pierced(a,light(0,-1.33,w,6.518),xs.map(x=>slit(a,x,2.004,4.964,.884)),render,depth)
    const stops=xs.map(x=>[x-.549,x+.549])
    for(const y of [1.367,1.626,4.313,4.595,6.006,6.136])band(a,y,w,red,.079,stops)
    eavesGutter(a,w,6.472)
    for(const x of [-7.512,6.784])fallPipe(a,k*x,6.472,.034)
    const g=face(p,k*w/2,0,k*pi/2)
    g.box(0,2.583,-.192,d,7.87,.384,render)
    for(const y of [1.367,1.626,4.313,4.595])band(g,y,d,red)
    band(g,-.517,d,red,1.668)
  }
  cross(face(p,w/2,0,pi/2),9.027)
}

function vestry(m){
  const w=5.84,d=7.75,x=8.655-w/2
  const p=face(m,x,17.445)
  p.block(0,-d/2,w,d)
  const cuts=[]
  for(let j=-1;j<=1;j++)cuts.push(bifora(p,j*1.663,2.651,1.178,.869,{depth}))
  pierced(p,light(0,-1.335,w,4.216),cuts,render,depth)
  for(const y of [2.213,2.39,3.716,3.914,4.086])band(p,y,w,red)
  for(let i=0;i<24;i++)p.box((i-11.5)*w/24,4.014,.018,w/24-.009,.093,.087,i%2?red:blue)
  for(const k of sides){
    const g=face(p,k*w/2,-d/2,k*pi/2)
    const openings=[]
    if(k<0){
      openings.push(light(-1.143,.137,1.396,2.528))
      plankDoors(g,-1.143,.137,1.396,2.391,-.284)
      g.box(-1.143,2.686,0,1.854,.317,.16,dress)
      g.box(-1.143,.083,.068,1.511,.163,.868,dress)
      openings.push(bifora(g,1.416,2.651,1.179,.869,{depth}))
      fallPipe(g,-2.766,4.089,.042)
    }
    pierced(g,light(0,-1.29,d,4.217),openings,render,depth)
    for(const y of [2.213,2.39,3.716,3.914,4.086])band(g,y,d,red,.074,k<0?[[-1.843,-.444]]:[])
    band(g,-.221,d,red,1.771,k<0?[[-1.843,-.444]]:[])
    g.box(0,4.238,-.181,d+.151,.109,.584,lead)
  }
  band(p,-.221,w,red,1.771)
  p.box(0,2.028,.023,w,.14,.199,dress,0,0,.131)
  p.box(0,4.238,-.181,w+.132,.111,.595,lead)
  p.box(0,4.021,-d/2,w,.147,d,lead)
  for(let i=-4;i<=4;i++)p.box(i*.576,4.091,-d/2,.052,.073,d-.74,lead)
}

function southWing(m){
  const w=10.223,d=5.834,a=face(m,7.18+w/2,half+d/2)
  a.block(0,0,w,d)
  pitch(a,0,10.68,0,w,d,.54,lead,render)
  for(const k of sides){
    const f=face(a,0,k*d/2,k>0?0:pi)
    f.box(0,4.646,-.177,w,12.066,.354,render)
    const g=face(a,k*w/2,0,k*pi/2)
    const holes=[]
    if(k===1){
      holes.push(roundel(.41,9.293,.399))
      archOrder(g,.41,9.293,.399,.176,.037,[red,buff,red],{count:34,angle:2*pi,depth:.083})
      pierced(g,roundel(.41,9.293,.399),[],iron,.086,-.306)
      for(const x of [-1.363,1.189])holes.push(bifora(g,x,3.163,1.301,1.503,{depth}))
    }
    pierced(g,light(0,-1.305,d,10.68),holes,render,depth)
    for(const y of [5.142,6.774,8.36,10.103,10.211]){
      band(f,y,w,red)
      band(g,y,d,red)
    }
    eavesGutter(g,d,10.664)
    fallPipe(g,k*2.517,10.664,k>0?.077:4.208)
  }
}

export function church(plot){
  const m=face(plot,-4.33,0)
  m.block(0,0,2*end,half*2)
  pitch(m,0,11.96,0,2*end,half*2,3.3,slate,render)
  for(const k of sides){
    clerestory(m,k)
    aisleRange(m,k)
  }
  westEnd(m)
  sanctuary(m)
  ladyChapel(m)
  southWing(m)
  vestry(m)
  campanile(face(m,11.78,14.32))
}
