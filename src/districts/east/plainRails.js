import {run,face,groundLevel,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {stockLoft,stockSection} from '../../architecture/geometry/stock.js'
import {mitres} from '../../survey/streetProfile.js'

const stone=material('weatheredAshlar','#bca689'),coping=material('ashlar','#d0bea1')
const dark=material('iron','#343532'),edge=material('iron','#46453f')
const rail=stockSection('plain-flat-bar',[[-.5,-.5],[.5,-.5],[.5,.32],[.42,.5],[-.42,.5],[-.5,.32]])(dark)
const tip=stockLoft('plain-lance',[
  [-.5,.23],[-.44,.339],[-.34,.339],[-.29,.218],[-.22,.218],[-.071,.5],[.5,.018]
].map(([y,r])=>[[r,y,0],[0,y,r],[-r,y,0],[0,y,-r]]))(dark)
const knob=stockLoft('plain-post',[
  [-.5,.256],[-.42,.399],[-.323,.399],[-.297,.252],[-.191,.219],[-.128,.289],
  [.119,.5],[.263,.448],[.39,.344],[.465,.197],[.5,.05]
].map(([y,r])=>samples(12,t=>[r*Math.sin(2*Math.PI*t),y,r*Math.cos(2*Math.PI*t)],true)))(dark)

function pier(g,h,w){
  g.box(0,h/2-.19,0,w,h+.38,w,stone)
  g.box(0,.176,0,w+.075,.364,w+.075,coping)
  g.box(0,.376,0,w+.043,.046,w+.043,coping)
  g.obstacle(0,0,w+.04,w+.04)
  loft(g,coping,[[h-.061,w+.026],[h-.037,w+.026],[h-.015,w+.087],[h+.051,w+.087],
    [h+.058,w+.073],[h+.112,w-.142]].map(([y,b])=>[[-b/2,y,-b/2],[b/2,y,-b/2],[b/2,y,b/2],[-b/2,y,b/2]]),
    {smooth:false,caps:true})
}

// Insall 2.13 (POX0121008, inter-war), 2.23, POX0066453 (1897).
// Keep the fine open bars, separate coping and deep stone corner posts.
// Intermediate stays, lead sockets, cap sections and gate fittings inferred.
function lattice(f,l,r,foot,high,school,gate){
  const mid=(l+r)/2,span=r-l,n=Math.round(span/(school?.153:.126))
  for(const y of [foot+.087,high])f.box(mid,y,0,span,.032,.054,rail)
  for(let j=1;j<n;j++){
    const x=l+span*j/n
    f.box(x,(foot+high+.064)/2,0,.019,high-foot+.064,.019,dark)
    if(!gate)f.box(x,foot+.003,0,.038,.012,.038,edge)
    if(school)f.cyl(x,high+.078,0,.018,.018,.034,dark,8)
    else f.box(x,high+.097,0,.055,.11,.045,tip)
  }
  if(gate){
    for(const x of [l,r])f.box(x,(foot+high)/2,0,.053,high-foot+.081,.048,dark)
    f.beam(l,foot+.113,.027,r,high-.031,.027,.032,dark)
    for(const y of [foot+.148,high-.082]){
      f.box(l+.152,y,0,.34,.043,.035,dark)
      f.cyl(l-.039,y,0,.024,.024,.119,dark,10)
      for(const u of [.046,.276])f.cyl(l+u,y,-.029,.009,.009,.018,edge,8,0,Math.PI/2)
    }
    f.box(r-.073,high-.206,-.034,.182,.124,.024,dark)
    f.box(r-.048,high-.212,-.068,.196,.019,.054,edge)
    f.ball(r-.135,high-.211,-.107,.029,.029,.029,dark)
  }
}

// Bisect the angle in plan before splitting a length into coping stones.
// A slope is taken up by a low step at the standard, never by leaning iron.
export function plainRails(points,school=false){
  const line=school?points:[...points,points[0]]
  const normals=school?mitres(line):mitres([points.at(-1),...line,points[1]]).slice(1,-1)
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],wall=run(...a,...b)
    const w=wall.w,n=Math.ceil(w/(school?2.62:2.33)),pitch=w/n
    const along=j=>-w/2+pitch*j
    const outer=school?-1:1
    const ux=(b[0]-a[0])/w,uz=(b[1]-a[1])/w
    const skew=([u,v])=>u*ux+v*uz
    const width=school?.214:.167
    const entry=!school&&i===line.length-1
    const f=retain(wall,'plain-enclosure')
    for(let j=0;j<n;j++){
      const gate=entry&&j===Math.floor(n/2)
      const l=along(j),r=along(j+1),x=(l+r)/2
      const foot=groundLevel(wall,x,0)+(school?.447:.319)
      const high=foot+(school?.942:1.071)
      if(!gate){
        const end=(at,d)=>at+d*(at===l&&!j?skew(normals[i-1]):at===r&&j===n-1?skew(normals[i]):0)
        const block=(start,stop,colour,section)=>loft(f,colour,[start,stop].map(at=>
          section.map(([d,y])=>[end(at,d),foot+y,d])),{smooth:false,caps:true})
        block(l,r,stone,[[-width,-.87],[width,-.87],[width,-.092],[-width,-.092]])
        for(const k of sides){
          const L=k<0?l:x+.002,R=k<0?x-.002:r
          const front=[[width-.01,-.096],[width+.01,-.084],[width+.031,-.079],
            [width+.031,-.039],[width+.023,-.031],[width-.056,0]]
          block(L,R,coping,[...front,...front.slice().reverse().map(([d,y])=>[-d,y])])
        }
        f.obstacle(x,0,pitch,2*width)
        lattice(f,l,r,foot,high,school,false)
        f.box(l,(foot+high)/2,0,.052,high-foot+.078,.054,dark)
        f.box(l,foot+.042,0,.091,.084,.091,rail)
        f.box(l,high+.095,0,.094,.153,.094,knob)
        const u=l+.084
        f.beam(u,high-.014,outer*.028,u,foot+.015,outer*(width-.034),.022,dark)
        f.box(u,foot+.008,outer*(width-.046),.067,.018,.078,edge)
        f.cyl(u,foot+.025,outer*(width-.053),.012,.012,.019,dark,6)
      }else{
        for(const at of [l,r])pier(face(f,at,0),high+.287,.395)
        lattice(f,l+.265,r-.264,foot-.17,high,false,true)
        f.obstacle(x,0,pitch,.076)
      }
    }
    if(school&&i===1||!school&&i<3)pier(face(wall,-w/2,0),groundLevel(wall,-w/2,0)+(school?1.823:1.562),school?.52:.404)
    if(school&&i===line.length-1)pier(face(wall,w/2,0),groundLevel(wall,w/2,0)+1.823,.52)
  }
}

// Inferred post-and-rail along the open ground, OS east inset. Sink the
// arrised rails into mortices and pin them through the broad face. Each
// bay follows its own fall while the shoulder of the post stays plumb.
const oak=material('wood','#745338'),chestnut=material('wood','#907153')
const stake=stockLoft('plain-oak-stake',[
  [-.5,.5],[.434,.5],[.498,.103],[.5,.08]
].map(([y,r])=>[[-r,y,-r],[r,y,-r],[r,y,r],[-r,y,r]]))(oak)
const spar=stockSection('plain-chestnut',[
  [-.5,-.44],[-.381,-.5],[.381,-.5],[.5,-.44],[.5,.37],[.285,.5],[-.285,.5],[-.5,.37]
])(chestnut)
export function fieldRails(points){
  for(let i=1;i<points.length;i++){
    const beam=run(...points[i-1],...points[i]),w=beam.w,n=Math.ceil(w/2.44)
    const f=retain(beam,'plain-paddock')
    let left=-w/2,base=groundLevel(beam,left,0)
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5),h=groundLevel(beam,x,0)
      const post=j>0||i===1
      const broad=j===0||j===n,t=broad?.174:.138
      if(post)f.box(x,h+.473,0,t,1.593,t,stake)
      for(const y of [.347,.714,1.081]){
        if(post)for(const side of sides){
          f.cyl(x,h+y,side*(t/2+.003),.01,.011,.009,chestnut,8,0,Math.PI/2)
        }
        if(!j)continue
        const pitch=Math.atan2(h-base,x-left)
        f.box((x+left)/2,(base+h)/2+y,0,Math.hypot(x-left,h-base)-.108,.121,.064,spar,0,pitch)
      }
      left=x
      base=h
    }
    f.obstacle(0,0,w,.148)
  }
}
