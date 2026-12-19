import {site} from '../core/site.js'
import {panels} from '../core/facade.js'
import {grid} from '../survey/southRoads.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {valleyBed} from '../water/valley.js'
import {path,parcel,gravel} from '../landscape/cover.js'
import {tree} from '../landscape/trees.js'
import {face,run,pitch,sash,opening,stack,brick,iron,slate,stone,trim,sides,pi} from '../districts/central/highSouthStone.js'
import {hip} from '../districts/north/woodstockCentre.js'
import {railwayTrack} from '../districts/north/thruppRail.js'
import {hedge} from '../districts/north/duckWest.js'
import {westernLines,yarnton,leigh} from './west.js'

// OS 25-inch SP4711 and SP3908, c.1912. x increases towards Oxford.
// Platform ends, station yard, paths and crossing from the OS, widths
// and heights interpolated. South Leigh BM 236.2 by the cottage.
const stations=[
  {...yarnton,edge:3.58,back:8.05,half:37,platforms:sides},
  {...leigh,edge:1.75,back:6.91,half:46,platforms:[-1]}
]
const cream='#ecdfc1',brown='#593929',green='#354a3f',boards='#d8caaa',metal='#474741'
const clamp=t=>Math.min(1,Math.max(0,t))
const rise=.86,ramp=7
function local(p,a,b){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [(a-p.a)*c+(b-p.b)*s,(b-p.b)*c-(a-p.a)*s]
}
export function westDeck(a,b){
  for(const p of stations){
    if(Math.abs(a-p.a)>65||Math.abs(b-p.b)>39)continue
    const [x,z]=local(p,a,b),d=Math.abs(z),margin=p.half-Math.abs(x)
    if(p.platforms.includes(Math.sign(z))&&d>=p.edge&&d<=p.back&&margin>=-ramp)
      return p.h+rise+(rise+.36)*Math.min(0,margin/ramp)
    if(p.name===yarnton.name){
      if(Math.abs(x+8.5)<1.73&&z< -p.back&&z>=-p.back-2.1)
        return p.h+rise+(rise+.36)*(z+p.back)/2.1
      if(Math.abs(x-46)<1.25&&d<4.5)return p.h-.04
    }
    if(p.name===leigh.name&&Math.abs(x-59)<3.4&&d<2.2)return p.h-.04
  }
  return null
}

export function gradeWestStations(){
  for(const p of stations){
    const {a,b}=p
    gradeTerrain(a-180,b-95,a+180,b+95,(X,Z,h)=>{
      const [x,z]=local(p,...grid(X,Z))
      const yard=p.name===leigh.name
      const across=yard?(z<0?25:17):19
      const mix=clamp((across+10-Math.abs(z))/10)*clamp((165-Math.abs(x))/55)
      // Match the main line gradient where the yard tails off.
      const bed=p.h-.36+(yard?.009*Math.max(0,-x-57):-.0067*Math.max(0,x-60))
      return h+mix*(bed-h)
    })
  }
  // Preserve the waterways beneath the deck and cut any surviving
  // modern embankment out of the span.
  for(const {points,decks} of westernLines)for(const [i,j] of decks){
    const [a,b,y]=points[i],[A,B,Y]=points[j],d=Math.hypot(A-a,B-b)
    gradeTerrain(A-15,Math.min(b,B)-15,a+15,Math.max(b,B)+15,(X,Z,h)=>{
      const [u,v]=grid(X,Z),x=u-a,z=v-b
      const t=(x*(A-a)+z*(B-b))/d,side=(x*(B-b)-z*(A-a))/d
      const mix=clamp(Math.min(t,d-t,14-Math.abs(side))/4)
      return h+Math.min(0,y+(Y-y)*t/d-.92-h)*mix
    })
  }
  // Chil Brook hugs the north toe of the embankment. Restore the bed
  // where the approach slope reaches into the bend behind the abutment.
  gradeTerrain(-7480,-2418,-7435,-2398,(x,z,h)=>Math.min(h,valleyBed(...grid(x,z),h)))
}

// Plate girders with masonry seats. Openings follow the channel
// crossings, not the present road decks. Widths and depths inferred.
function bridges(){
  for(const line of westernLines)for(const [i,j] of line.decks){
    const [a,b,h]=line.points[i],[A,B,H]=line.points[j]
    const f=run(a,b,A,B),slope=Math.atan2(H-h,f.w),y=(h+H)/2-f.height
    // Duke's Cut carries both pairs of running lines on the same deck.
    const four=line===westernLines[0],w=four?16.37:line.tracks===2?8.61:4.5
    const z=four?3.7:0,depth=line===westernLines[1]?9.5:4.26
    f.box(0,y-.56,z,f.w+.42,.44,w,iron,0,slope)
    for(const k of sides){
      const edge=z+k*(w/2-.1),u=k*(f.w/2-1.51),top=y+u*Math.tan(slope)
      f.box(u,top-depth/2-.69,z,3.38,depth,w+2.43,brick)
      f.obstacle(u,z,3.38,w+2.43)
      f.box(u,top-.85,z,3.63,.33,w+2.64,trim)
      f.box(0,y-.4,edge,f.w+.62,1.32,.17,metal,0,slope)
      for(const t of [-1.08,.27])f.box(0,y+t,edge,f.w+.73,.11,.34,iron,0,slope)
      for(let x=-f.w/2;x<=f.w/2;x+=1.89){
        const level=y+x*Math.tan(slope)
        f.box(x,level-.4,edge,.1,1.38,.27,iron)
        f.box(x,level+.73,edge,.076,.96,.076,metal)
      }
      for(const t of [.66,1.21])f.box(0,y+t,edge,f.w,.069,.07,metal,0,slope)
    }
  }
}
function fence(f,x,X,y,z){
  for(let u=x;u<=X;u+=.2)f.box(u,y+.57,z,.126,1.19,.062,brown)
  for(const t of [.21,.89])f.box((X+x)/2,y+t,z,X-x,.094,.14,brown)
  f.obstacle((x+X)/2,z,X-x,.14)
}
function lamp(f,x,y,z){
  f.cyl(x,y+1.52,z,.045,.093,3.11,green,8)
  f.cyl(x,y+.42,z,.106,.152,.84,green,8)
  f.cyl(x,y+3.35,z,.282,.161,.54,'#fff0c5',4)
  f.cyl(x,y+3.72,z,.065,.382,.23,iron,4)
  f.ball(x,y+3.89,z,.08,.108,.08,iron)
  f.obstacle(x,z,.22,.22)
}
function platform(f,p,y,k){
  const {half,edge,back}=p,w=back-edge,z=k*(back+edge)/2,wall=p===stations[0]?brick:stone
  f.box(0,y-.76,z,half*2,1.32,w,wall)
  f.box(0,y-.074,z,half*2,.148,w,'#a69277')
  for(let x=.5-half;x<half;x++)f.box(x,y-.04,k*(edge+.25),.988,.127,.54,trim)
  for(const side of sides){
    const slope=-side*Math.atan((rise+.36)/ramp),length=Math.hypot(ramp,rise+.36)
    f.box(side*(half+ramp/2-.12),y-1.376,z,length,1.28,w,wall,0,slope)
    f.box(side*(half+ramp/2),y-.687,z,length,.17,w,'#ad9c84',0,slope)
    lamp(f,side*(half-6),y,k*(back-.79))
  }
  const board=face(f,k<0?half-15:-half+14,k*(back-.36),k<0?0:pi)
  for(const side of sides)board.box(2.17*side,y+1.24,0,.14,2.5,.14,cream)
  board.box(0,y+2.21,0,5.22,.9,.17,cream)
  board.sign(p.name.toUpperCase(),0,y+2.21,.097,5.05,.76,green,cream)
  const bench=face(f,k===1?-15:10,k*(back-.68),k<0?0:pi)
  bench.box(0,y+.43,0,3.2,.1,.49,brown)
  for(const h of [.66,.85])bench.box(0,y+h,-.23,3.2,.15,.077,brown)
  for(const dx of [-1.16,1.16]){
    bench.box(dx,y+.23,0,.12,.47,.36,iron)
    bench.box(dx,y+.62,-.21,.09,.68,.09,iron)
  }
  bench.obstacle(0,0,3.2,.5)
}
// Return the weatherboarding at each sash reveal.
function cladding(f,y,w,x=0,h=1.6){
  const windows=(x?[-x,x]:[0]).map(u=>({left:u-.59,right:u+.59,bottom:h-.79,head:h+.79}))
  panels(w,-1.2,3.08,windows,(u,v,width,height)=>{
    for(let j=Math.ceil((v-height/2)/.182);j*.182<v+height/2;j++)
      f.box(u,y+.182*j,.01,width,.024,.025,'#baa683')
  })
}
function office(f,y,w,d){
  f.box(0,y+.78,-d/2,w,4.72,d,boards)
  f.block(0,-d/2,w,d)
  cladding(f,y,w,w*.31,1.64)
  hip(f,w,d,y+3.11,1.46,slate)
  for(const side of sides){
    sash(f,side*w*.31,y+1.64,1.12,1.55)
    const end=face(f,side*w/2,-d/2,side*pi/2)
    sash(end,0,y+1.64,1.12,1.55)
    cladding(end,y,d,0,1.64)
    f.box(side*w*.49,y+1.52,.028,.12,3.16,.12,brown)
  }
  f.box(0,y+1.13,.072,1.24,2.26,.16,brown)
  opening(face(f,0,.16),0,y+1.66,.84,.74,2,1,cream)
  f.box(0,y+2.71,.19,w*.51,.46,.16,brown)
  f.sign('BOOKING OFFICE',0,y+2.71,.278,3.54,.425,brown,cream)
  const rear=face(f,0,-d,pi)
  cladding(rear,y,w,w*.28,.89)
  rear.box(0,y+.08,.056,1.25,2.59,.16,brown)
  opening(face(rear,0,.14),0,y+.77,.83,.72,2,1,cream)
  for(const k of sides)sash(rear,k*w*.28,y+.89,1.12,1.45)
  stack(f,-w*.29,y+4.27,-d*.62,2,brick)
}

// The Engineer, 27 August 1909 p.214, view east along the Up platform
// and interior. Hipped cabin overhangs a two-storey brick base. Culham
// Ticket Office, Lines north of Oxford, Yarnton Junction (1911 revision).
function powerBox(f,y){
  f.box(0,y+2.1,0,8.43,5.43,2.72,brick)
  f.block(0,0,8.43,2.72)
  f.box(-4.23,y+1.08,0,.13,2.31,1.09,brown)
  for(const k of sides)f.box(-4.31,y+1.63,k*.22,.07,.76,.29,'#363b3f')
  f.box(0,y+6.22,0,8.92,2.89,4.19,boards)
  for(const side of sides){
    const end=face(f,4.46*side,0,pi*side/2)
    opening(end,side*.5,y+6.72,2.53,1.52,5,2,cream)
    for(const h of [4.81,5.87,7.59])end.box(0,y+h,.05,4.21,.112,.14,brown)
    for(const x of [-3.89,-1.3,1.3,3.89])
      f.beam(x,y+3.91,side*1.29,x,y+4.77,side*2.04,.134,iron)
  }
  const front=face(f,0,-2.095,pi)
  for(const x of [-2.85,0,2.85])opening(front,x,y+6.72,2.63,1.52,5,2,cream)
  for(const h of [4.81,5.87,7.59])front.box(0,y+h,.041,8.98,.117,.19,brown)
  front.sign('YARNTON',0,y+5.37,.073,3.7,.53,brown,cream)
  hip(face(f,0,2.1),8.95,4.2,y+7.66,1.48,slate)
  f.cyl(2.66,y+9.26,1.29,.065,.088,2.63,iron,8)
  for(const x of [-1.92,1.92]){
    f.cyl(x,y+9.34,0,.181,.126,.56,cream,8)
    f.cyl(x,y+9.74,0,.022,.218,.28,slate,8)
  }
  // External stair along the rear to the eastern door.
  for(let j=0;j<25;j++)f.box(4.7-.26*j,y+4.87-.214*j,2.65,.28,.114,.95,brown)
  for(const z of [2.21,3.08]){
    for(const h of [4.61,5.86])f.beam(4.78,y+h,z,-1.58,y+h-5.24,z,.097,brown)
    for(let j=0;j<13;j++)f.box(4.7-.52*j,y+5.31-.428*j,z,.08,1.13,.08,brown)
  }
}
function junction(f,y,g){
  office(face(f,-32,-6.64),y,11.16,6.48)
  const room=face(f,8,5.81,pi)
  room.box(0,y+.8,-1.54,8.45,4.56,3.08,boards)
  room.block(0,-1.54,8.45,3.08)
  cladding(room,y,8.45,2.88)
  pitch(room,0,y+3.08,-1.54,8.72,3.24,1.4,slate,boards)
  for(const k of sides){
    const end=face(room,k*4.225,-1.54,k*pi/2)
    cladding(end,y,3.08)
    sash(end,0,y+1.6,1.07,1.37)
  }
  for(const x of [-2.88,2.88])sash(room,x,y+1.6,1.07,1.37)
  room.box(0,y+1.05,.066,2.16,2.23,.18,brown)
  room.sign('WAITING ROOM',0,y+2.57,.068,3.38,.438,brown,cream)
  fence(f,-21,-11,y,-8)
  fence(f,-6,31,y,-8)
  fence(f,-33,2,y,8)
  powerBox(face(f,79,6.12),y-rise-.13)
  path([f.point(-66,-17),f.point(89,-17)],4.8,gravel)
  // Footpath to Mead Farm and the lime avenue north of the railway.
  for(let i=0;i<7;i++)f.box(-8.5,y-.14-i*(rise+.36)/7,-8.2-i*.3,3.46,.28,.31,stone)
  // Timber barrow crossing in the 1909 photograph.
  for(let i=-15;i<=15;i++)f.box(46,y-.98,i*.29,2.5,.16,.28,brown)
  path([f.point(-8,-8),f.point(-8,-19),[-3430,-4942],[-3310,-5025],
    [-3224,-5087],[-3113,-5015]],2.04)
  for(let i=-8;i<=8;i++)if(i!==-1)tree(g,...f.point(i*10,-21),8+1.1*Math.cos(i),i)
}

// Martin Loader collection, Museum of Thin Objects, Along the Fairford
// Branch (9 Apr 2013), South Leigh looking west and east, c.1960–70.
// Retain the low hipped timber office and curved-roof lock-up. Exclude
// the wartime buffer depot. Paint, garden and cottage elevation inferred.
function southLeigh(f,y,g){
  office(face(f,-14,-4.76),y,8.95,4.97)
  fence(f,-44,-23,y,-6.9)
  fence(f,-6,45,y,-6.9)
  for(const x of [-4,1,5,15,20,25,35]){
    f.box(x,y+.064,-6.29,3.69,.18,.72,brown)
    for(let j=-3;j<=3;j++){
      const h=.22+.12*Math.cos(x*j)
      f.ball(x+j*.5,y+h,-6.29,.37,h,.36,j%2?'#536237':'#636b3a')
      f.ball(x+j*.5,y+h*2,-6.12,.087,.091,.09,j%2?'#ae4841':'#e8c679')
    }
  }
  // Corrugated parcels shed, beyond the western lamp.
  const shed=face(f,-36,-7.07)
  shed.box(0,y+.46,-2,5.31,3.93,4,metal)
  shed.block(0,-2,5.31,4)
  for(let i=-5;i<=5;i++){
    const t=i*.087
    shed.box(0,y-1.99+4.93*Math.cos(t),-2+4.93*Math.sin(t),5.54,.097,.45,slate,0,0,t)
  }
  shed.box(0,y+1.07,.06,2.04,2.12,.14,brown)
  opening(face(shed,-2.655,-2,-pi/2),0,y+1.31,1.11,1.01,3,1,cream)
  for(let i=-6;i<=6;i++)shed.box(.15*i,y+1.07,.15,.031,2.05,.063,iron)
  const lane=[[-11456,-1780],[-11400,-1754],[-11361,-1734],[-11319,-1723],
    f.point(59,-17),f.point(59,0),f.point(59,7),[-11245,-1687],[-11177,-1672]]
  path(lane,4.62)
  path([[-11319,-1723],[-11269,-1735],[-11166,-1772],[-11119,-1797],[-11090,-1821]],4.78)
  parcel([[-11383,-1698],[-11334,-1720],[-11300,-1723],[-11326,-1703],[-11377,-1682]],gravel)
  for(const k of sides){
    const post=face(f,59+k*3.48,k*2.11)
    for(const x of [0,3.34*k])post.box(x,y+.05,0,.19,1.82,.19,cream)
    for(const h of [-.49,.57])post.box(1.67*k,y+h,0,3.36,.12,.1,cream)
    post.beam(0,y-.52,0,3.34*k,y+.56,0,.11,cream)
    post.cyl(1.7*k,y+.08,.084,.22,.22,.06,'#9c4433',18,0,pi/2)
    post.obstacle(1.67*k,0,3.55,.19)
  }
  for(let i=-7;i<=7;i++)f.box(59,y-.98,i*.29,6.72,.16,.28,brown)
  const cottage=face(f,49,5.31,pi)
  cottage.box(0,y+1.17,-3.23,9.06,4.83,6.46,stone)
  cottage.block(0,-3.23,9.06,6.46)
  pitch(cottage,0,y+3.58,-3.23,9.33,6.75,1.76,slate,stone)
  for(const x of [-3,3])sash(cottage,x,y+.62,1.17,1.53)
  for(const k of sides){
    const end=face(cottage,k*4.53,-3.23,k*pi/2)
    sash(end,0,y+2.76,1.07,1.29)
    sash(end,0,y+.62,1.17,1.53)
  }
  cottage.box(0,y-.01,.064,1.08,2.43,.16,brown)
  stack(cottage,-3.06,y+5.29,-3.27,2,brick)
  // Short loop west of the ramp. The ground frames flank the points.
  railwayTrack([[-57,0],[-89,-4.2],[-117,-4.2],[-156,2.2]].map(([x,z])=>[
    ...f.point(x,z),leigh.h-.224+.0077*(-x-57)]),false)
  for(const [x,z] of [[-57,3.3],[-156,5.7]]){
    const frame=face(f,x,z,pi),top=y+1.24+.0077*(-x-57)
    frame.box(0,top-1.26,-.91,2.22,2.52,1.82,boards)
    frame.block(0,-.91,2.22,1.82)
    pitch(frame,0,top,-.91,2.41,2.04,.61,slate,boards)
    opening(frame,0,top-.57,1.67,.72,4,1,brown)
  }
  for(const x of [-78,-50,-22,6,34,79]){
    f.cyl(x,y+2.55,-11.36,.095,.158,8.03,brown,8)
    for(let j=0;j<3;j++){
      const h=y+6.21-.37*j
      f.box(x,h,-11.36,.1,.119,1.65,brown)
      for(const k of sides)f.cyl(x,h+.12,-11.36+.59*k,.058,.058,.16,cream,6)
    }
  }
  hedge([f.point(-133,8.4),f.point(-68,6.5),f.point(-47,6),f.point(40,6),f.point(41,15)],1.58)
  hedge([f.point(-41,-24),f.point(20,-24),f.point(51,-21)],1.21)
  for(let i=-5;i<=5;i++)tree(g,...f.point(i*13,-26),7.7+.88*Math.cos(i),i)
}
export function westStations(g){
  bridges()
  for(const p of stations){
    const f=site(0,0,p.a,p.b,p.angle),y=p.h+rise-f.height
    for(const k of p.platforms)platform(f,p,y,k)
    if(p===stations[0])junction(f,y,g)
    else southLeigh(f,y,g)
  }
}
