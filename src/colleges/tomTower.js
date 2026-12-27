import {statue} from '../activity/people/statue.js'
import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {facade} from '../core/facade.js'
import {face,pi,sides,ash,trim,shadow,iron,oak} from '../architecture/range.js'
import {archPath,section} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {tomAngle} from '../survey/tomSurvey.js'

// Tom Tower, 1899, before the 1901 work on the pinnacles. The St Aldate’s
// elevation and shaft divisions follow the LCCN 2002708037 photochrom and
// June 2022 Street View xy75t8XExN34uZXecWv_QA. The court face, including
// its plain roundel, follows Dearmer (1899), Tom Tower, plate on p.44.
const edge=new Color(trim),honey=new Color(ash),deep=new Color('#897358')
const soot=new Color('#564b42'),gilt=new Color('#e6be65'),slate='#52565b'
const leaf=.5,R=pi/2
const pivot=()=>site(0,0,464,508,-tomAngle)
function tower(s){
  const front=face(s,-53.25,2.75,-R)
  const model=building(front,{id:'christ-church/tom-tower',width:13.3,depth:12.5,base:-2.9,
    wall:ash,eaves:32,period:1899,source:'Dearmer 1899 p.44, LCCN 2002708037, St Aldate’s Street View June 2022',
    inferred:'Sculpture, moulding depths, dial hands, louvre and cupola section'})
  return {front,model}
}
function wall({front,model},court){
  const f=model.elevation(court?'court':'front',court?face(front,0,-12.5,pi):front,{base:5.86,top:16.13})
  f.cut=facade(f,f.w,16.13,5.86,ash,leaf)
  return f
}

function loop(n,point){
  return Array.from({length:n},(_,i)=>point(i*2*pi/n,i))
}
function foil(x,y,r,h=r,n=4){
  return loop((r<.25?3:5)*n,t=>{
    const k=.82+.18*Math.cos(t*n)
    return [x+r*k*Math.cos(t),y+h*k*Math.sin(t)]
  })
}
function trefoil(x,b,t,r,h){
  const half=k=>[[1,0],[.96,.23],[.78,.42],[.49,.4],[.57,.63],[.43,.8]].map(([a,c])=>[x+k*a*r,t-h*(1-c)])
  return [[x-r,b],...half(-1),[x,t],...half(1).reverse(),[x+r,b]]
}
function pierce(quad,outline,holes,z,depth,d){
  const {plane,bevel}=stoneTrace(quad)
  plane(honey,z,outline,holes)
  for(const hole of holes){
    const inner=insetContour(hole,d)
    if(z-depth<.12)bevel(deep,hole,z,inner,depth)
    else{
      bevel(edge,hole,z,inner,z-d*1.3)
      bevel(deep,inner,z-d*1.3,inner,depth)
    }
  }
}
function sweep(quad,path,profile,c=honey){
  section(path,profile,(...pts)=>quad(c,...pts))
}
function head(r,b,s,h){
  return [[-r,b],...archPath(0,s,r,h,true,9),[r,b]]
}

// The central bay is a canopied niche. The two glazed pairs on the west
// fork below a reversed drop, the east has a row of short cusped lights.
function greatLight(f,id,court){
  if(costs)f=costs.part(f,id)
  const quad=mouldings(f,250),{plane,bevel}=stoneTrace(quad)
  const b=court?7.6:8.42,s=11.2,r=2.26,h=2.42
  const mouth=head(r,b,s,h),inner=head(r-.18,b+.18,s,h-.18)
  for(const k of sides){
    const half=mouth.slice(1,-1).filter(([x])=>k*x>=0)
    plane(honey,0,[...half,[k*r,s+h]])
  }
  bevel(edge,mouth,0,inner,-.19)
  const holes=[]
  for(const k of sides){
    for(const [x,t] of [[.827,11.83],[1.64,11.58]]){
      holes.push(trefoil(x*k,b+.231,t,.359,.438))
      if(court){
        holes.push(trefoil(k*x,t+.066,t+.425,.231,.216))
        continue
      }
      const v=t+.103
      holes.push([[k*(x-.29),v-.062],[k*x,v+.316],[k*(x+.28),v-.062],[k*x,v+.039]])
    }
    if(court)holes.push(foil(k*1.238,12.429,.141,.231))
    else holes.push([[k*1.256,11.81],[k*1.11,12.078],[k*.98,12.39],[k*1.104,12.432],
      [k*1.185,12.686],[k*1.426,12.45],[k*1.395,12.32],[k*1.53,12.267]])
    holes.push(foil(k*.526,12.78,.269,.304))
  }
  holes.push(foil(0,13.02,.217,.252))
  pierce(quad,inner,holes,-.19,-.38,.04)
  f.opening({id,x:0,y:(b+s+h)/2,width:2*r,height:s+h-b,rise:h,kind:'tracery',lights:5,rows:8},item=>{
    const glass={...item,kind:'square',lights:1,width:4.12,height:item.height-.22,
      rise:0,bars:0,sill:false,record:f.describe&&item}
    f.box(0,item.y,-.249,glass.width,glass.height,.06,{window:glass})
  })
  sweep(quad,mouth,[[0,-.01],[0,.077],[.072,.154],[.127,.151],[.187,.025],
    [.258,.068],[.326,.192],[.425,.204],[.461,.086],[.555,.138],[.625,.22],[.68,-.01]])
  f.box(0,b-.089,.116,5.76,.2,.396,trim)
  for(const k of sides)f.box(k*(r+.34),s,.126,.718,.18,.345,trim)
}
export function towerLight(part){
  const f=wall(tower(pivot()),part==='anne')
  f.box(0,11,-leaf-.25,f.w,10.28,.5,ash)
  greatLight(f,part,part==='anne')
  return leaf
}

function spike(f,x,y,z,r){
  f.cyl(x,y+.39*r,z,.86*r,r,.78*r,{ornament:ash},8)
  f.cyl(x,y+.86*r,z,1.14*r,1.1*r,.26*r,trim,8)
  f.cyl(x,y+2.57*r,z,.11*r,.86*r,3.17*r,{ornament:shadow},8)
  f.ball(x,y+4.23*r,z,.31*r,.5*r,.31*r,trim)
}

// Niche profiles, drapery folds and the pendant hood are interpreted
// at street scale. Historic England HT07314 identifies Wolsey.
function niche(f,court){
  const b=court?7.6:8.42
  const g=face(f,0,.26),pale={ornament:trim},buff={ornament:ash}
  g.box(0,b+1.54,-.237,.766,3.08,.17,'#4f473d')
  for(const [dy,r] of [[-.26,.401],[-.13,.547],[0,.656],[.108,.591],[2.98,.615],[3.11,.641]])
    g.cyl(0,b+dy,.106,r,r*.89,.153,pale,8)
  for(const k of sides){
    g.cyl(k*.421,b+1.46,.094,.054,.078,2.9,pale,8)
    spike(g,k*.437,b+3.18,.122,.123)
  }
  g.cyl(0,b+3.39,.066,.22,.603,.568,buff,8)
  spike(g,0,b+3.67,.067,.117)
  for(let j=-2;j<=2;j++){
    const t=j*pi/5
    const p=face(g,.526*Math.sin(t),.106+.526*Math.cos(t),t)
    sweep(mouldings(p),archPath(0,b+2.647,.176,.26,true,4),[[0,-.053],[0,.076],[.068,.102],[.091,-.075]],edge)
    p.cyl(.17,b+2.83,.037,.055,.013,.542,pale,6)
    spike(p,.17,b+3.19,.053,.067)
  }
  // Dearmer p.44 and HT07314. Crown, staff and hand positions are
  // approximate. The street gesture follows xy75t8XExN34uZXecWv_QA.
  statue(g,court?'anne':'wolsey',0,b+.184,.208,court?2.446:2.381)
  const quad=mouldings(f)
  for(const k of sides)for(let i=1;i<=2;i++){
    const x=k*(i*.738+.447)
    const cut=trefoil(x,b-1.026,b-.264,.313,.34)
    stoneTrace(quad).plane(deep,.023,cut)
    sweep(quad,cut,[[0,.019],[.043,.127],[.086,.018]],edge)
  }
  f.box(0,b-.66,.26,1.21,.795,.458,shadow)
  for(const k of sides)f.beam(-.427*k,b-.947,.521,.42*k,b-.371,.521,.101,trim)
  f.ball(0,b-.606,.533,.187,.183,.13,trim)
}

// Use a single path for the soffit, orders and ribs. The original
// 5.3 m passage stays open below the spring on both approaches.
const tunnel=archPath(0,3.35,2.65,1.95,true,14)
function vault(f){
  const quad=mouldings(f,380)
  const {plane}=stoneTrace(quad)
  const spandrel=[...tunnel,[2.65,5.86],[-2.65,5.86]]
  for(const z of [0,-12.5])plane(honey,z,spandrel)
  sweep(quad,tunnel,[[0,0],[0,-12.5]])
  for(const z of [-2,-4.8,-7.7,-10.5]){
    sweep(quad,tunnel,[[0,z-.164],[-.117,z-.061],[-.117,z+.061],[0,z+.164]],edge)
    f.cyl(0,5.163,z,.25,.158,.211,shadow,8)
  }
  for(const k of sides){
    const g=face(f,2.65*k,-6.25,-k*R)
    g.box(0,1.52,.057,1.72,3.06,.127,oak)
    sweep(mouldings(g),head(.863,0,2.46,.758),[[0,.045],[0,.231],[.146,.217],[.18,-.01]])
    for(let j=-4;j<=4;j++)g.box(-4.39+j*.31,1.96,.11,.296,3.92,.19,j%2?'#463022':oak)
    for(const y of [.47,3.44])g.box(-4.39,y,.221,2.82,.14,.08,iron)
  }
  f.cyl(0,4.79,-6.25,.023,.023,1.193,{ornament:iron},8)
  for(const y of [3.82,4.4])f.cyl(0,y,-6.25,.217,.243,.081,{ornament:iron},8)
  f.ball(0,4.11,-6.25,.288,.358,.288,'#cfc6ac')
}
function frieze(f,x,y,width,n,z,h){
  const quad=mouldings(face(f,x,z),105),{plane}=stoneTrace(quad)
  const r=width/2,a=width/n
  const border=[[-r,y-h],[r,y-h],[r,y+h],[-r,y+h]]
  const holes=[]
  for(let i=0;i<n;i++){
    const u=(i+.5)*a-r
    holes.push(foil(u,y,.442*a,.731*h))
    if(i)for(const k of sides)holes.push(foil(u-a/2,y+.593*k*h,.178*a,.294*h))
  }
  plane(soot,-.115,border)
  pierce(quad,border,holes,0,-.114,.016)
  for(const k of sides)f.box(x,y+h*k,z-.032,width,.101,.278,trim)
}

function portal(f,court){
  const quad=mouldings(f,250)
  sweep(quad,[[-2.65,-.11],...tunnel,[2.65,-.11]],[[0,-.031],[0,.223],[.079,.298],
    [.138,.27],[.204,.156],[.259,.231],[.335,.355],[.427,.366],[.485,.163],[.506,-.012]])
  for(const k of sides){
    f.box(k*2.89,3.35,.176,.535,.143,.428,trim)
    const ring=foil(k*2.197,5.194,.324,.303)
    stoneTrace(quad).plane(deep,.074,ring)
    sweep(quad,[...ring,ring[0]],[[0,.074],[.026,.246],[.091,.041]],edge)
    for(const [x,y,r] of [[1.556,5.45,.124],[2.501,4.623,.129]]){
      const rosette=foil(k*x,y,r)
      stoneTrace(quad).plane(deep,.038,rosette)
      sweep(quad,[...rosette,rosette[0]],[[0,.038],[.032,.144],[.058,.011]],edge)
    }
    f.box(3.131*k,2.851,.118,.203,5.875,.533,shadow)
  }
  f.box(0,5.79,.167,6.53,.224,.57,trim)
  if(!court)frieze(f,0,6.53,6.6,13,.496,.451)
  else f.box(0,6.086,.105,6.56,.189,.516,trim)
  // Two concave curves meet at the finial above the great light.
  const ogee=[[2.954,11.17],[2.82,11.854],[2.54,12.49],[2.147,13.024],[1.642,13.439],
    [1.091,13.78],[.72,14.071],[.381,14.52],[.175,15.003],[0,15.656]]
  for(const k of sides){
    const path=ogee.map(([x,y])=>[x*k,y])
    sweep(quad,path,[[k*-.077,.022],[k*-.077,.284],[k*.034,.349],[k*.129,.25],[k*.151,.012]],edge)
    for(const [x,y] of path.slice(2,-1))f.ball(x,y+.139,.163,.082,.123,.097,ash)
    if(court)for(let j=-1;j<=1;j++){
      const u=k*(3.44+j*.31),top=14.21-j*.53
      f.cyl(u,top/2,.395,.168,.211,top,trim,8)
      for(const y of [.61,6.065,10.502,top])f.cyl(u,y,.395,.256,.269,.154,shadow,8)
      spike(f,u,top,.395,.225)
    }
  }
  spike(f,0,15.283,.296,.229)
}

// July 2026 oblique from 399.44,500.53. The octagonal staircases
// carry a second order of blind panels above the pierced string.
function turret(f,k){
  const g=face(f,4.94*k,1.12)
  g.block(0,0,3.62,3.62)
  g.cyl(0,6.04,0,1.93,1.93,14.75,ash,8,0,0,pi/8)
  for(const y of [.28,2.38,6.72,7.51,13.29])g.cyl(0,y,0,2.02,2.02,.18,trim,8,0,0,pi/8)
  for(let j=-2;j<=2;j++){
    const b=j*pi/4,p=face(g,1.784*Math.sin(b),1.784*Math.cos(b),b)
    const quad=mouldings(p,120),trace=stoneTrace(quad)
    frieze(p,0,7.11,1.41,3,.178,.29)
    for(const [bottom,top,count] of [[2.472,6.611,2],[7.606,13.18,3]]){
      const pitch=(top-bottom)/count
      for(let i=0;i<count;i++){
        const t=bottom+(i+1)*pitch,l=t-pitch
        const holes=[]
        for(const side of sides){
          const x=.284*side
          holes.push(trefoil(x,l+.043,t-.354,.24,.257),foil(x,t-.202,.166,.133))
          if(j===0&&k<0&&i===0){
            p.box(x,(l+t)/2-.139,.044,.512,pitch-.29,.066,'#354043')
            p.box(x,(l+t)/2,.097,.031,pitch-.39,.041,iron)
            p.box(x,(l+t)/2,.097,.491,.041,.043,iron)
          }
        }
        const border=[[-.579,l],[-.579,t],[.579,t],[.579,l]]
        if(j!==0||k>0||i!==0)trace.plane(i===0?deep:honey,.008,border)
        pierce(quad,border,holes,.124,.009,.026)
      }
    }
    p.cyl(.708,7.869,.127,.133,.168,11.39,trim,8)
    for(const y of [2.42,6.62,7.62,10.49,13.24])p.cyl(.708,y,.107,.196,.208,.139,{ornament:shadow},8)
    spike(p,.708,13.369,.107,.131)
  }
  cupola(g,[[13.39,2],[13.841,1.881],[14.202,1.534],[14.451,.998],
    [14.799,.534],[15.182,.277],[15.659,.135]],8)
  spike(g,0,15.61,0,.141)
}

function cupola(g,profile,n){
  const quad=mouldings(g,380)
  for(let i=1;i<profile.length;i++){
    const [y,r]=profile[i],[t,b]=profile[i-1]
    g.cyl(0,(y+t)/2,0,r,b,y-t,slate,n,0,0,pi/n)
    for(let j=0;j<n;j++){
      const a=(2*j+1)*pi/n
      function rib(h,d,w){
        return [d*Math.sin(a)+w*Math.cos(a),h,d*Math.cos(a)-w*Math.sin(a)]
      }
      for(const k of sides)quad(deep,rib(y,r,.039*k),rib(y,r+.055,0),rib(t,b+.055,0),rib(t,b,.039*k))
    }
  }
}

// Preserve the gilt dial on touch by drawing the numerals, tracks and
// hands in one relief mesh. The small cross strokes are individually set.
function clock(f,j){
  const quad=mouldings(face(f,0,.13),250),{plane}=stoneTrace(quad),y=18.724
  const ring=r=>loop(60,a=>[r*Math.sin(a),y+r*Math.cos(a)])
  f.box(0,y,.092,3.777,3.786,.282,trim)
  for(const k of sides){
    f.box(k*2.224,y,.191,.596,4.229,.56,ash)
    f.box(k*2.224,16.484,.309,.944,.215,.736,trim)
    f.box(k*2.224,20.81,.309,.944,.215,.736,trim)
    f.cyl(k*2.224,16.02,.354,.432,.131,.657,shadow,8)
  }
  f.box(0,y,.251,3.506,3.506,.119,j===0?'#334053':shadow)
  function rule([x,a],[u,b],w,z=.24){
    const d=w/(2*Math.hypot(x-u,a-b)),h=d*(b-a),v=d*(x-u)
    quad(gilt,[x+h,a+v,z],[x-h,a-v,z],[u-h,b-v,z],[u+h,b+v,z])
  }
  if(j!==0){
    plane(j===4?honey:soot,.21,ring(1.591))
    plane(deep,.216,ring(.576))
    plane(edge,.23,ring(1.627),[ring(1.482)])
    if(j!==4)for(const p of ring(1.51).filter((_,i)=>i%6===0))rule([0,y],p,.098)
    return
  }
  for(const r of [.988,1.488,1.617])plane(gilt,.211,ring(r),[ring(r-.037)])
  for(let i=0;i<60;i++){
    const a=i*pi/30,c=Math.cos(a),s=Math.sin(a)
    const point=(x,r)=>[x*c+r*s,y-x*s+r*c]
    rule(point(0,1.502),point(0,1.59),i%5?.016:.036)
    if(i%5)continue
    const glyphs=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][i/5]
    for(let m=0;m<glyphs.length;m++){
      const x=(m-(glyphs.length-1)/2)*.156
      if(glyphs[m]==='I'){
        rule(point(x,1.061),point(x,1.394),.047)
        for(const h of [1.061,1.394])rule(point(x-.049,h),point(x+.049,h),.022)
      }else for(const k of sides)
        rule(point(x+(glyphs[m]==='X'?-k*.068:0),1.061),point(x+k*.068,1.394),.032)
    }
  }
  rule([.23,y-.17],[-1.082,y+.811],.064,.274)
  rule([-.18,y-.09],[.81,y+.405],.098,.283)
  plane(gilt,.29,ring(.113))
}

function bellFace(model,g,j){
  const a=pi*j/4,r=5.99,w=2*r*Math.tan(pi/8)
  const p=face(g,r*Math.sin(a),r*Math.cos(a),a)
  const f=model.elevation('bell-'+j,p,{width:w,base:21.5,top:32})
  f.cut=facade(f,w,32,21.5,ash,leaf)
  const quad=mouldings(f,250)
  const b=23.833,t=28.884,mouth=head(1.485,b,t,1.975)
  const holes=[]
  for(const k of sides){
    const x=k*.681
    holes.push([ [x-.594,b+.107],[x-.594,t-.762],[x+.594,t-.762],[x+.594,b+.107] ],
      trefoil(x,t-.593,t+.334,.574,.568))
    for(let i=0;i<12;i++)f.box(x,b+.267+i*.341,-.148,1.218,.127,.224,shadow,0,0,.32)
  }
  holes.push(foil(0,t+.869,.489,.511))
  for(const k of sides){
    const half=mouth.slice(1,-1).filter(([x])=>x*k>=0)
    stoneTrace(quad).plane(honey,0,[...half,[k*1.485,t+1.975]])
  }
  pierce(quad,mouth,holes,0,-.382,.059)
  f.opening({id:'louvres',kind:'tracery',width:2.97,height:t+1.975-b,rise:1.975,
    x:0,y:(b+t+1.975)/2,lights:2,rows:12},()=>{
    f.box(0,(b+t+1.975)/2,-.412,2.97,t+1.975-b,.064,'#2e2924')
  })
  sweep(quad,mouth,[[0,-.016],[.034,.16],[.098,.179],[.182,.058],[.253,.218],[.364,.22],[.458,-.013]])
  for(const k of sides){
    f.box(k*(w/2-.261),26.75,.083,.503,10.5,.512,ash)
    f.box(k*(w/2-.261),31.76,.141,.608,.212,.701,trim)
    f.beam(0,31.977,.221,k*1.827,30.15,.238,.154,trim)
    f.beam(.44*k,22.22,.133,-.44*k,23.036,.133,.131,trim)
  }
  stoneTrace(quad).plane(deep,.035,foil(0,22.64,.59))
  spike(f,w/2-.08,31.772,.172,.421)
  spike(f,0,31.842,.284,.206)
  if(!(j%2))clock(p,j)
  else for(const k of sides){
    const x=k*1.143,path=trefoil(x,17.048,20.119,.789,.789)
    stoneTrace(quad).plane(deep,.158,path)
    sweep(quad,path,[[0,.121],[.087,.296],[.211,.138]],edge)
    stoneTrace(quad).plane(deep,.147,foil(x,20.431,.263))
  }
}

export function buildTomTower(s){
  const t=tower(s),{front:f,model}=t
  for(const k of sides){
    f.block(k*4.65,-6.25,4,12.5)
    f.box(k*4.65,1.489,-6.25,4,8.78,12.5,ash)
    turret(f,k)
  }
  f.box(0,10.995,-6.25,13.3,10.27,12.5-2*leaf,ash)
  vault(f)
  for(const court of [false,true]){
    const p=wall(t,court)
    greatLight(p,court?'anne':'wolsey',court)
    portal(p,court)
    niche(p,court)
  }
  for(const y of [15.794,16.126])f.box(0,y,-6.25,13.67,.247,12.96,trim)
  const g=face(f,0,-6.25)
  g.cyl(0,18.791,0,6.512,6.512,5.46,ash,8,0,0,pi/8)
  for(const y of [16.479,20.874,21.419])g.cyl(0,y,0,6.881,6.881,.268,trim,8,0,0,pi/8)
  g.cyl(0,26.75,0,5.951,5.951,10.5,shadow,8,0,0,pi/8)
  for(let j=0;j<8;j++)bellFace(model,g,j)
  g.cyl(0,31.982,0,6.626,6.626,.247,trim,8,0,0,pi/8)
  cupola(g,[[32,6.22],[32.63,6.194],[33.231,5.968],[33.943,5.464],[34.672,4.555],
    [35.484,3.18],[36.421,1.537],[37.028,.821],[37.529,.538],[38,.313]],16)
  g.cyl(0,39,0,.073,.11,3,iron)
  g.ball(0,38.534,0,.388,.458,.388,'#728776')
  g.box(0,40,0,1.85,.169,.148,'#6a8079')
  for(const k of sides)g.beam(-.543,40,0,-.97,40+k*.24,0,.108,iron)
}

export function tomTower(){buildTomTower(pivot())}
