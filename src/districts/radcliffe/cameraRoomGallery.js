import {Color} from 'three'
import {mobile} from '../../core/device.js'
import {placed} from '../../core/placement.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {posedStatue} from '../../architecture/ornament/figureRelief.js'
import {reading,aisle,stepRadius,gallery,south,cut} from './cameraFloor.js'

// Gibbs, Bibliotheca Radcliviana (1747), III–IV, IX, XI–XIV. Two little
// doorways face each other down the annulus. The eighth great arch houses
// Rysbrack's niche and the door from the oval stair. Guide for Visitors
// (1906), pp.79–80 puts the readers' stair behind the Superintendent.
// Minn's later plates and Window in the dome of the Radcliffe Camera
// (2022) are checks on surviving fabric and the drum returns only.
const {sin,cos,asin,sqrt,PI}=Math,half=PI/8,sector=2*half,sides=[-1,1]
const wall=12.92,front=7.32,back=8.38,spring=13.84,arch=2.02,drum=7.25
const centre=7.84,width=1.96,depth=1.58,edge=7.48
const stone='#d8c3a1',pale='#ecdbbe',shade='#bba37f',recess='#927e62',white='#f1e6cf'
const lime='#e4d8c0',oak='#966339',dark='#593924'
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const chord=(r,x)=>sqrt(r*r-x*x)

export function galleryBlocks(f,upper){
  for(let i=0;i<8;i++){
    const a=i*sector,b=a+half
    f.obstacle(centre*sin(b),centre*cos(b),width,depth,b)
    upper.obstacle(centre*sin(b),centre*cos(b),width-.12,depth-.1,b)
    if(i===4)continue
    for(let j=-1;j<=1;j++){
      const t=a+j*.185
      upper.obstacle(edge*sin(t),edge*cos(t),1.48,.19,t)
    }
  }
  for(const k of sides){
    f.obstacle(k*1.59,-7.34,1.66,.29)
    const a=PI+k*half
    for(const level of [f,upper])level.obstacle(10.65*sin(a),10.65*cos(a),.22,4.8,a)
  }
}

// A radial frame for both the straight joinery and the curved shell.
function bay(f,a){
  const g=placed(f,0,0,a,0),c=cos(a),s=sin(a)
  const p=([x,y,z])=>[x*c+z*s,y,z*c-x*s]
  g.quad=(col,A,B,C,D)=>f.quad(col,p(A),p(B),p(C),p(D))
  g.tri=(col,A,B,C)=>f.tri(col,p(A),p(B),p(C))
  return g
}

// The gallery and the drum have different repeat counts. Keep an indexed
// prototype for each, sharing the same interior distance switch.
function relief(f,yaws,emit){
  repeatRelief(f,yaws.map(yaw=>({yaw})),g=>{
    const draw=mouldings(g,48),tint=new Color()
    const face=(paint,...points)=>draw(tint.set(paint),...points)
    emit({tri:face,quad:face})
  })
}

function band(f,col,n,section){
  let [a,b]=section(0)
  for(let i=1;i<=n;i++){
    const [c,d]=section(i/n)
    f.quad(col,a,b,d,c)
    a=c;b=d
  }
}
function turn(f,col,trace,n=64,a=-PI,b=PI){
  for(let i=1;i<trace.length;i++)band(f,col,n,t=>{
    const u=a+(b-a)*t
    return [radial(u,...trace[i-1]),radial(u,...trace[i])]
  })
}

function deck(f,stair){
  const bottom=gallery-.32
  const boards=['#956641','#a16e48','#996941','#9a6942','#a8754d']
  const timber=a=>boards[Math.floor((a+half)*30/sector)%boards.length]
  function floor(a,b,r,R){
    for(const [y,col] of [[gallery,timber((a+b)/2)],[bottom,lime]])f.quad(col,
      radial(a,r,y),radial(b,R,y),radial(b,wall+.035,y),radial(a,wall+.035,y))
  }
  // Intersect radial boards with both sides of the circular opening.
  const limit=stair?asin(cut/south):0
  const hit=a=>{
    const c=chord(cut,Math.min(cut,Math.abs(south*sin(a)))),r=south*cos(a)
    return [r-c,r+c]
  }
  const ends=samples(30,t=>sector*t-half)
  if(stair)ends.push(...samples(24,t=>asin(cut*sin((t-.5)*PI)/south)))
  ends.sort((a,b)=>a-b)
  for(let j=1;j<ends.length;j++){
    const a=ends[j-1],b=ends[j]
    if(b-a<1e-7)continue
    if(!stair||Math.abs((a+b)/2)>limit){
      floor(a,b,stepRadius,stepRadius)
      continue
    }
    const [r,u]=hit(a),[R,v]=hit(b)
    floor(a,b,u,v)
    for(const [y,col] of [[gallery,timber((a+b)/2)],[bottom,lime]])f.quad(col,
      radial(a,stepRadius,y),radial(b,stepRadius,y),radial(b,R,y),radial(a,r,y))
    for(const [x,z] of [[r,R],[u,v]])f.quad(dark,radial(a,x,bottom),
      radial(b,z,bottom),radial(b,z,gallery),radial(a,x,gallery))
  }
  // A narrow timber nosing takes up the joint between the radial boards
  // and the stone landing, whose treads divide the circle differently.
  if(stair){
    const p=(t,r,h)=>[r*sin(t),gallery+h,south+r*cos(t)]
    band(f,'#774b2a',48,t=>[p(2*PI*t,cut-.024,.008),p(2*PI*t,cut+.066,.002)])
    band(f,dark,48,t=>[p(2*PI*t,cut-.024,.008),p(2*PI*t,cut-.024,-.059)])
    band(f,dark,48,t=>[p(2*PI*t,cut-.024,-.059),p(2*PI*t,cut+.012,-.059)])
  }
  turn(f,pale,[[7.52,bottom-.01],[7.31,bottom-.01],[7.31,bottom+.05],[7.36,bottom+.08],
    [7.36,gallery-.11],[7.294,gallery-.048],[7.294,gallery+.006],[7.55,gallery+.006]],10,-half,half)
}

function lining(f,r,base,top,w,v,openings){
  const face=(x,y)=>[x,y,chord(r,x)]
  const skin=(x,X,y,Y,n)=>band(f,stone,n,t=>{
    const u=x+(X-x)*t
    return [face(u,y),face(u,Y)]
  })
  for(const k of sides)skin(k*w,k*r*sin(half),base,top,4)
  let y=base
  for(const [sill,head,rise=0] of openings){
    const nx=rise?8:4,radius=rise?(w*w+rise*rise)/(2*rise):0
    const crown=x=>rise?head+rise-radius+chord(radius,x):head
    const xAt=i=>w*(2*i/nx-1)
    skin(-w,w,y,sill,nx)
    for(const k of sides){
      const x=k*w,h=head-sill
      f.quad(shade,face(x,sill),face(x,head),[x,head,v],[x,sill,v])
      f.box(x,(sill+head)/2,chord(r,x)-.045,.13,h+.14,.14,pale)
    }
    for(let j=0;j<nx;j++){
      const a=xAt(j),b=xAt(j+1),A=crown(a),B=crown(b)
      f.quad(pale,face(a,sill),face(b,sill),[b,sill,v],[a,sill,v])
      f.quad(shade,face(a,A),face(b,B),[b,B,v],[a,A,v])
      if(rise)f.quad(stone,face(a,A),face(b,B),face(b,top),face(a,top))
    }
    f.box(0,sill-.04,r-.091,w*2+.34,.11,.26,pale)
    if(!rise)f.box(0,head+.04,r-.064,w*2+.27,.13,.17,pale)
    y=rise?top:head
  }
  if(y<top)skin(-w,w,y,top,4)
}

function pier(f){
  const block=(y,Y,w,d,col)=>f.box(0,(y+Y)/2,centre,w,Y-y,d,col)
  block(reading,8.04,width,depth,shade)
  block(8.04,8.11,width-.08,depth-.035,pale)
  block(8.11,8.81,1.81,1.51,stone)
  block(8.81,8.87,width-.07,depth,shade)
  block(8.87,8.99,width,depth+.045,pale)
  block(8.99,spring,1.64,1.19,stone)
  for(const s of sides){
    const x=s*.48
    f.box(x,9.067,centre,.62,.154,1.62,shade)
    f.box(x,9.18,centre,.55,.085,1.56,pale)
    f.box(x,11.04,centre,.46,3.64,1.49,pale)
    f.box(x,12.911,centre,.57,.188,1.55,stone)
    // The square pier returns behind the facing pair, leaving a reveal
    // between the pilasters each side of the two radial aisles.
    f.box(s*.867,11.034,centre,.114,3.653,.467,pale)
    f.box(s*.882,9.107,centre,.181,.234,.615,stone)
    f.box(s*.882,12.935,centre,.181,.182,.585,stone)
  }
  block(13,13.118,1.95,1.67,pale)
  block(13.118,13.4,1.85,1.61,stone)
  block(13.4,13.49,2,1.73,shade)
  block(13.49,13.735,2.03,1.77,stone)
  for(let i=-5;i<=5;i++)f.box(i*.19,13.645,centre,.11,.14,1.93,pale)
  block(13.735,spring,2.29,1.99,pale)
}

function archway(f){
  // The head cuts the full thickness of the curved drum. Its fascia
  // follows the cylinder through to the adjacent bay.
  const point=(a,r,v)=>{
    const x=r*sin(a)
    return [x,spring+r*cos(a),chord(v,x)]
  }
  const end=16.68,n=mobile?16:22
  const rings=[[arch,back],[arch,front-.065],[arch+.09,front-.065],
    [arch+.09,front],[arch+.23,front],[arch+.29,front-.09],
    [arch+.39,front-.09],[arch+.39,front]]
  for(let i=1;i<rings.length;i++)band(f,i===1||i===3?shade:i===4?stone:pale,n,t=>{
    const a=PI*(t-.5)
    return [point(a,...rings[i-1]),point(a,...rings[i])]
  })
  for(const [r,v] of [rings.at(-1),rings[0]]){
    band(f,stone,n,t=>{
      const a=PI*(t-.5),p=point(a,r,v)
      return [p,[p[0],end,p[2]]]
    })
    for(const s of sides)band(f,stone,2,t=>{
      const a=s*(asin(r/v)*(1-t)+half*t)
      return [radial(a,v,spring),radial(a,v,end)]
    })
  }
}

function serviceDoors(f){
  for(const k of sides){
    const g=bay(f,PI+k*half)
    g.box(0,12.75,10.65,.19,10,4.83,stone)
    for(const y of [aisle,gallery]){
      g.box(k*.105,y+1.06,10.64,.068,2.12,1.08,dark)
      for(const s of sides){
        g.box(k*.151,y+1.1,10.64+s*.579,.12,2.2,.126,pale)
        for(let j=0;j<3;j++)g.box(k*.151,y+.38+j*.68,10.64+s*.239,.04,.553,.406,oak)
      }
      g.box(k*.18,y+2.199,10.64,.2,.144,1.44,pale)
    }
    // The gallery ceiling dies against an arch over each private door.
    for(const [r,R,d,c] of [[1.63,1.739,.155,pale],[1.739,1.829,.127,shade],[1.829,1.94,.184,lime]])
      band(g,c,16,t=>{
        const a=PI*(t-.5)
        return [r,R].map(v=>[k*d,14.017+cos(a)*v,10.64+sin(a)*v])
      })
    for(const s of sides){
      g.box(k*.138,12.65,10.64+s*1.782,.136,2.727,.298,pale)
      g.box(k*.141,13.974,10.64+s*1.782,.194,.09,.365,shade)
    }
  }
}

export function cameraGallery(f){
  for(let i=0;i<8;i++){
    const g=bay(f,i*sector)
    pier(bay(f,i*sector+half))
    lining(g,drum,18.28,24.22,1.05,7.65,[[19.97,23.25,.17]])
    if(i===4)continue
    deck(g,i===0)
    lining(g,wall,aisle,16.84,.706,13.1,[[8.97,10.37],[12.18,15.06]])
    pediment(g)
  }
  serviceDoors(f)
  balustrade(f)
  niche(f)
  const cornice=profile(0,0,.012).ovolo(.16,.13).fillet(.09).projection(.14)
    .fillet(.99).cymaRecta(.19,.21).fillet(.18)
  turn(f,pale,cornice.points.map(([x,y])=>[front-x,16.68+y]))
  turn(f,stone,[[front-.49,18.28],[drum,18.28]])
  dome(f)
  const axes=samples(8,t=>t*2*PI,true)
  relief(f,axes,g=>{
    archway(g)
    coffers(g)
    order(g)
  })
  relief(f,axes.filter((_,i)=>i!==4),cove)
}

// The rail breaks at two dies. The narrower outer intervals have five
// turned stems each and the middle one nine (Gibbs XIII, Minn POX0065809).
function balustrade(f){
  const spindles=[]
  for(let i=-3;i<=3;i++){
    const a=i*sector,g=bay(f,a)
    const rail=(colour,points)=>turn(g,colour,points.map(([x,y])=>[edge+x,gallery+y]),14,-.284,.284)
    rail(lime,[[.127,0],[-.113,0],[-.113,.093],[-.14,.128],[-.14,.154],[.14,.154],[.14,0]])
    rail(white,[[.116,.774],[-.116,.774],[-.116,.841],[-.16,.878],[-.16,.912],
      [.16,.912],[.16,.878],[.116,.841],[.116,.774]])
    for(const s of sides){
      for(const j of [.106,.264]){
        const angle=s*j
        g.box(...radial(angle,edge,gallery+.467),.243,.628,.241,white,angle)
        for(const t of sides)g.box(...radial(angle,edge+t*.122,gallery+.467),.169,.515,.018,stone,angle)
      }
      const x=s*1.68
      g.box(s*1.888,10.62,edge,.142,.72,.215,pale)
      band(g,shade,8,t=>{
        const X=s*(1.42+.407*t),y=10.98-.62*t**3
        return [[X,y,edge-.11],[X,y,edge+.104]]
      })
      for(const k of sides){
        const z=edge+k*.102
        band(g,lime,8,t=>{
          const X=s*(1.42+.407*t)
          return [[X,10.98,z],[X,10.98-.62*t**3,z]]
        })
        scroll(g,x,10.828,z,.12,-s,k)
      }
    }
    for(const [n,start,end] of [[5,-.247,-.124],[9,-.089,.089],[5,.124,.247]])
      for(let j=0;j<n;j++){
        const yaw=a+start+(end-start)*(j+.5)/n
        spindles.push({x:edge*sin(yaw),y:gallery,z:edge*cos(yaw),yaw})
      }
  }
  repeatRelief(f,spindles,g=>revolve(g,new Color(white),[
    [.151,.067],[.201,.067],[.246,.035],[.363,.074],[.415,.074],[.616,.035],
    [.682,.064],[.724,.052],[.776,.067]
  ],{steps:mobile?5:7,creases:[1,3,6],range:48}))
}

function scroll(f,x,y,z,r,k,s=z>centre?1:-1){
  const rim=a=>[x+r*sin(a),y+r*cos(a),z+s*.028]
  for(let j=0;j<10;j++)f.tri(shade,[x,y,z],rim(j*PI/5),rim((j+1)*PI/5))
  band(f,pale,mobile?10:15,t=>{
    const a=t*PI*3.18,d=r*(1-.86*t)
    return [d,d-.22*r].map(v=>[x+k*v*sin(a),y+v*cos(a),z+s*(.045-.012*t)])
  })
}

// Artari's ribs spring directly from the piers. Each of the eight wedges
// has three diminishing hexagons. Lay out the mouldings along the meridian
// of the inner cupola rather than on a plan projection (Gibbs XIX, Minn
// POX0065869). Colour of the distemper in 1905 is uncertain.
const springing=24.35,domeRadius=7.11,celadon='#aecabd',gesso='#fff0d7'
function dome(f){
  turn(f,white,samples(14,t=>[domeRadius*cos(t*PI/2),springing+domeRadius*sin(t*PI/2)]),72)
  turn(f,pale,[[drum,23.88],[7.18,23.98],[7.18,24.12],[6.96,24.19],[6.96,24.29],
    [6.86,24.31],[6.86,springing],[domeRadius,springing]],80)
  const y=springing+domeRadius
  turn(f,pale,[[2.23,y-.38],[2.18,y-.471],[2.06,y-.51],[1.95,y-.38],
    [1.85,y-.35],[1.81,y-.45],[1.72,y-.45],[1.66,y-.36],[.9,y-.252],
    [.83,y-.357],[0,y-.357]],48)
  rosette(f,(x,z,d)=>[x,y-.367-d,z],.86,18)
  rosette(f,(x,z,d)=>[x,y-.528-d,z],.53,12)
}

function coffers(g){
  const cap=(u,t,d=0)=>{
    const a=t*PI/2,r=domeRadius-d
    return radial(u*half,r*cos(a),springing+r*sin(a))
  }
  const edges=[[1,0],[.946,.151],[.884,.126],[.871,.071],[.599,.071],[.548,.139],[.49,.109]]
  const colours=[null,stone,gesso,shade,celadon,pale,white]
  for(const [t,h,R] of [[.18,.148,.49],[.449,.114,.367],[.656,.085,.246]]){
    const outline=[[0,-1],[-1,-.5],[-1,.5],[0,1],[1,.5],[1,-.5]]
    for(let j=0;j<6;j++){
      const [x,y]=outline[j],[X,Y]=outline[(j+1)%6]
      const point=(v,k,d)=>cap(.782*(x+(X-x)*v)*k,t+h*(y+(Y-y)*v)*k,d)
      for(let n=1;n<edges.length;n++)band(g,colours[n],3,v=>
        [point(v,...edges[n-1]),point(v,...edges[n])])
      for(let k=0;k<3;k++)g.tri(lime,point(k/3,.49,.109),point((k+1)/3,.49,.109),point(0,0,.15))
    }
    const rose=(x,y,d)=>cap(x/(half*domeRadius*cos(t*PI/2)),t+y/(domeRadius*PI/2),.155+d)
    rosette(g,rose,R,10)
  }
  const rib=(t,k,d)=>cap(1+k/(half*domeRadius*cos(t*PI/2)),t,d)
  for(const k of sides){
    // Triangular fields between the long diagonals. At the head of
    // each tier the next hexagon takes a narrower slice of the dome.
    for(const [y,b,t] of [[.058,.022,.092],[.332,.268,.374],[.56,.522,.599]]){
      const p=(u,v,d)=>cap(k*u,v,d)
      const l=p(.245,y,.105),m=p(.736,b,.105),n=p(.736,t,.105)
      g.tri(celadon,l,m,n)
      const L=p(.183,y,.044),M=p(.784,b-.005,.044),N=p(.784,t+.005,.044)
      g.quad(shade,l,m,M,L)
      g.quad(pale,l,n,N,L)
      g.quad(white,m,n,N,M)
    }
    band(g,pale,16,t=>[rib(t*.806,k*.338,.024),rib(t*.806,k*.31,.141)])
    band(g,gesso,16,t=>[rib(t*.806,k*.31,.141),rib(t*.806,k*.211,.141)])
  }
  band(g,stone,16,t=>[rib(t*.806,.211,.104),rib(t*.806,-.211,.104)])
  for(const t of [.081,.18,.273,.348,.439,.521,.593,.677,.756])
    rosette(g,(x,y,d)=>rib(t+y/11.16,x,d+.12),.169,6)
}

function rosette(f,point,r,n){
  const tip=point(0,0,r*.36)
  for(let i=0;i<n;i++){
    const u=(i+.5)*2*PI/n
    const p=(a,v,h)=>point(r*v*sin(a),r*v*cos(a),r*h)
    const b=p(u,.648,.24),c=p(u,.96,.042)
    const a=p(u-PI/n,.59,-.05),d=p(u+PI/n,.59,-.05)
    f.quad(pale,a,tip,b,c)
    f.quad(shade,c,b,tip,d)
    if(r>.22)f.tri(white,a,c,d)
  }
}

// Rysbrack's Radcliffe, plate XII. The short edge of the open gown falls
// from his left hand. The other arm reaches down with the rolled paper.
function founder(f){
  const y=11.435,z=-7.106
  const figure=posedStatue(f,{x:0,y,z,height:1.88,look:-.18,bow:.083,
    hands:[[-.388,.921,.193],[.154,1.029,.263]],stance:{twist:-.14,shift:.037},
    colour:'#f9efdc',range:48,dress({joint,loft,line,oval}){
      joint(0,1)
      for(const k of sides){
        oval(white,k*.098,.045,.053,.07,.054,.135)
        loft([[.07,.057,.064,.012,.1*k],[.42,.079,.085,.001,.116*k]],white,14)
      }
      loft([[.163,.25,.153],[.24,.255,.163],[.471,.22,.168,.039,.018],
        [.754,.199,.149],[1.082,.168,.127],[1.27,.191,.136],[1.361,.216,.117],
        [1.414,.117,.081],[1.469,.061,.054]],white,68,(p,a,i)=>{
        const pleat=.015*cos(8*a+.42*i)
        p[0]+=pleat*sin(a)
        p[2]+=pleat*cos(a)
        p[1]+=i<2?.06*sin(a):0
      })
      joint(0,.89)
      loft([[.51,.264,.194],[.62,.257,.188],[.734,.249,.176],[.823,.239,.165]],
        white,62,(p,a,j)=>{p[1]+=.34*sin(a)+.022*cos(a*6+j)})
      for(const k of sides){
        line(white,.044,[[k*.077,1.432,.076],[k*.17,1.316,.091],[k*.13,1.169,.131],[.136,.997,.199]])
        line(white,.016,[[k*.033,1.407,.092],[k*.036,1.328,.122],[k*.018,1.282,.147]])
        for(let j=0;j<6;j++)oval(white,k*(.084+j*.011),1.641-.046*j,-.01,.044,.056,.09)
      }
      for(let j=0;j<3;j++)line(white,.019,[[.151,1.032,.227],[.139,.898-j*.093,.221],
        [-.147,.622-.112*j,.164],[-.224,.593-.143*j,.053]])
    }})
  const [x,h,v]=figure.hands[0]
  f.beam(x-.099,h-.092,v,x+.091,h+.09,v,.047,white)
}

function niche(f){
  for(const k of sides){
    const x=k*1.15
    f.box(k*1.58,reading+1.37,-7.427,1.64,2.74,.055,stone)
    f.box(k*.847,reading+1.37,-7.282,.173,2.74,.249,pale)
    f.box(x,reading+.05,-7.176,.437,.1,.44,shade)
    revolve(f,new Color(pale),[[7.72,.202],[7.76,.213],[7.82,.185],[7.851,.158],
      [10.241,.132],[10.26,.17],[10.325,.164]],{x,z:-7.176,steps:14,range:48})
    f.box(x,10.384,-7.176,.457,.147,.443,pale)
    for(const s of sides)scroll(f,x+s*.161,10.306,-6.995,.059,s,1)
  }
  f.box(0,13.52,-7.427,4.8,6.32,.055,stone)
  for(const [y,w,h,d,c] of [[10.44,1.86,.16,.26,pale],[10.594,2.705,.27,.457,stone],
    [10.78,2.92,.102,.517,pale],[10.955,3.98,.253,.351,stone],
    [11.13,4.097,.098,.558,pale],[11.27,1.74,.182,.456,shade],[11.398,.748,.074,.617,pale]])
    f.box(0,y,-7.407+d*.5,w,h,d,c)
  const r=.567,head=13.036
  const arch=(t,r,z)=>[sin(t)*r,head+cos(t)*r,z]
  for(let i=0;i<14;i++){
    const a=PI*(i/14-.5),b=a+PI/14
    const base=(a,h)=>[r*sin(a),h,-7.076-.31*cos(a)]
    f.quad(recess,base(a,11.329),base(b,11.329),base(b,head),base(a,head))
    for(let j=0;j<5;j++){
      const point=(u,v)=>[r*sin(u)*cos(v),head+r*sin(v),-7.076-.31*cos(u)*cos(v)]
      const U=j*PI/10,V=U+PI/10
      f.quad(shade,point(a,U),point(a,V),point(b,V),point(b,U))
    }
    const trace=[[r,-7.076],[r,-7.037],[.61,-7.037],[.635,-7.023],[.698,-7.023],[.698,-7.41]]
    for(let j=1;j<trace.length;j++)
      f.quad(j%2?stone:pale,arch(a,...trace[j-1]),arch(b,...trace[j-1]),arch(b,...trace[j]),arch(a,...trace[j]))
  }
  f.box(0,13.773,-7.247,2.24,.102,.461,pale)
  f.tri(stone,[-1.23,13.784,-7.078],[0,14.302,-7.078],[1.23,13.784,-7.078])
  for(const k of sides){
    f.box(k*.655,12.184,-7.206,.176,1.768,.356,pale)
    f.box(k*.853,12.517,-7.215,.217,2.446,.314,stone)
    f.box(k*.885,13.614,-7.175,.31,.181,.427,pale)
    f.box(k*.636,14.061,-7.182,1.435,.092,.459,pale,0,-k*.401)
    scroll(f,k*1.09,12.079,-7.282,.157,k,1)
    band(f,pale,7,t=>{
      const x=k*(.945+.226*(1-t)**3),y=12.16+.726*t
      return [[x,y,-7.232],[x+k*.057,y,-7.315]]
    })
    f.box(k*1.45,11.906,-7.327,1.273,.087,.212,pale)
  }
  f.box(0,14.95,-7.283,1.486,.662,.235,white)
  f.box(0,15.299,-7.228,1.623,.058,.367,pale)
  f.sign('IOHANNES RADCLIFFE M.D.\nHUIUS BIBLIOTHECÆ\nFundator',0,14.95,-7.163,1.464,.642,'#ede0c8','#564538')
  founder(f)
}

function pediment(f){
  const y=15.316,z=12.734,w=1.94,h=.352
  f.box(0,y-.048,z,w,.109,.42,pale)
  f.box(0,15.196,12.79,1.681,.152,.31,stone)
  f.tri(stone,[-w/2,y,z-.076],[0,y+h,z-.076],[w/2,y,z-.076])
  for(const s of sides)f.box(s*w/4,y+h/2+.044,z,Math.hypot(w/2,h)+.088,.098,.42,
    pale,0,-s*Math.atan2(h,w/2))
}

function order(f){
  const g=bay(f,half)
  for(const s of sides)for(const k of sides)for(const t of sides)
    scroll(g,s*.48+.211*k,12.88,centre+t*.78,.094,k)
  cartouche(g)
  drumPier(g)
  for(let j=0;j<6;j++)modillion(f,j*sector/6)
}

function cove(f){
  turn(f,pale,[[wall,16.139],[12.73,16.162],[12.73,16.518],[12.64,16.58],[12.64,16.683]],
    10,-half,half)
  turn(f,lime,[[back,16.68],[8.574,16.698],[8.807,17.185],[9.276,17.556],
    [9.77,17.688],[11.59,17.688],[12.19,17.522],[12.641,17.097],[12.8,16.68],[wall,16.68]],12,-half,half)
  // The plan of the ceiling panels follows the annulus, with a small
  // circular centre between the two tails of relief (Minn POX0065843).
  for(const [r,s] of [[9.804,1],[11.55,-1]])
    turn(f,pale,[[r,17.688],[r+s*.06,17.615],[r+s*.113,17.688]],12,-.272,.272)
  for(const k of sides){
    const t=k*.272
    f.quad(shade,radial(t,9.804,17.68),radial(t,11.55,17.68),
      radial(t-k*.006,11.55,17.614),radial(t-k*.006,9.804,17.614))
    for(const s of sides){
      const x=k*.73
      band(f,stone,8,v=>{
        const a=x*(1+2.2*v)
        return [[a,17.681,10.68+s*(.25+.21*sin(v*PI*2))],[a,17.571,10.68+s*(.111+.211*sin(v*PI*2))]]
      })
    }
  }
  rosette(f,(x,y,d)=>[x,17.68-d,10.68+y],.588,12)
}

// Spandrel shields, six sunk roses to a bay, then the long pendant
// following the drum pier. Gibbs XVIII and Minn's axial dome view.
function cartouche(g){
  const h=15.787
  const shield=(t,s,d)=>{
    const x=.385*s*sin(t)*(1+.26*cos(t))
    return [x,h+s*.44*cos(t),chord(front-d,x)]
  }
  const edge=[[1.28,0],[1.173,.094],[1.044,.052],[.902,.146],[.812,.066]]
  for(let i=1;i<edge.length;i++)band(g,i%2?pale:shade,16,t=>
    [shield(t*2*PI,...edge[i-1]),shield(t*2*PI,...edge[i])])
  for(let j=0;j<16;j++)g.tri(stone,[0,h,front-.117],
    shield(j*PI/8,...edge.at(-1)),shield((j+1)*PI/8,...edge.at(-1)))
  for(const s of sides){
    const tail=[[.129,.435],[.279,.534],[.532,.358],[.721,.529],[1.081,.541],[1.3,.61]]
    const p=([x,y],u)=>[s*x,h+y+u,chord(front-.088+u,s*x)]
    for(let i=1;i<tail.length;i++)g.quad(pale,p(tail[i-1],-.048),p(tail[i],-.048),p(tail[i],.058),p(tail[i-1],.058))
    scroll(g,.741*s,h+.425,7.21,.13,s)
    scroll(g,.389*s,h-.128,7.235,.13,-s)
    g.tri(pale,[s*.25,h-.322,7.208],[0,h-.586,7.126],[0,h-1.097,7.276])
    g.tri(shade,[s*.25,h-.322,7.208],[s*.09,h-.607,7.18],[0,h-.586,7.126])
  }
  rosette(g,(x,y,d)=>[x,h+.462+y,7.138-d],.175,7)
}

function modillion(f,a){
  const section=[[6.785,17.874],[6.789,17.727],[6.892,17.691],[6.941,17.573],
    [6.953,17.246],[6.922,17.184],[6.958,17.064],[7.033,17.069]]
  const p=(k,i)=>radial(a+k*.011,...section[i])
  for(let i=1;i<section.length;i++){
    f.quad(pale,p(-1,i-1),p(-1,i),p(1,i),p(1,i-1))
    for(const k of sides)f.quad(stone,p(k,i-1),p(k,i),
      radial(a+k*.011,7.025,section[i][1]),radial(a+k*.011,7.025,section[i-1][1]))
  }
  const rose=(x,y,d)=>radial(a+sector/12+x/7,7.012-d,17.435+y)
  rosette(f,rose,.262,8)
  for(const k of sides)f.quad(pale,rose(-.325,k*.307,0),rose(.325,k*.307,0),
    rose(.325,k*.27,.056),rose(-.325,k*.27,.056))
}

function drumPier(g){
  for(const s of sides){
    g.quad(shade,[s*.703,18.28,7.23],[s*.703,23.98,7.23],[s*.703,23.98,7.03],[s*.703,18.28,7.03])
    g.quad(pale,[s*.703,18.28,7.03],[s*.703,23.98,7.03],[s*.402,23.98,7.03],[s*.402,18.28,7.03])
    g.quad(white,[s*.405,19.317,7.028],[s*.405,23.513,7.028],[s*.374,23.513,6.987],[s*.374,19.317,6.987])
  }
  g.quad(stone,[-.402,18.28,7.03],[.402,18.28,7.03],[.402,23.98,7.03],[-.402,23.98,7.03])
  g.quad(shade,[-.375,19.317,7.023],[.375,19.317,7.023],[.375,23.513,7.023],[-.375,23.513,7.023])
  for(let i=0;i<8;i++){
    const y=23.104-.471*i,r=.281-i*.018
    rosette(g,(x,h,d)=>[x,y+h,7.021-d],r,6)
    for(const k of sides){
      g.tri(stone,[0,y,7.025],[0,y-.552,7.02],[k*r,y-.164,6.926])
      g.tri(pale,[0,y-.401,6.957],[k*r,y-.164,6.926],[k*.59*r,y-.159,6.875])
    }
  }
}
