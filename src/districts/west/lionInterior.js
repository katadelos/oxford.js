// Wet trades. Infer the finishes from the work: a washing channel
// between the vessels, a hard glazed dado, and open timber over the
// fermenting floor. Nothing in the plates gives the tile pattern.
import {retain,placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {stockLoft,stockSection} from '../../architecture/geometry/stock.js'
import {lineWall} from '../../architecture/masonry/lining.js'
import {pi,sides} from '../../architecture/range.js'
import {storey} from '../../survey/lionPlant.js'

const iron=material('iron','#353a38'),bright=material('iron','#818178')
const wood=material('wood','#62432e'),deal=material('wood','#896341')
const brass=material('brass','#ad7848'),dado=material('tile','#adad94')
const emerald=material('tile','#415749'),putty=material('render','#c4b69b')
const ring=(y,w)=>[[-w,y,w],[w,y,w],[w,y,-w],[-w,y,-w]]
const paver=stockLoft('lion-paver',[ring(-.5,.5),ring(.28,.5),ring(.5,.49)])
const quarries=['#9c674c','#996248','#a06a4b','#945f46','#a26549'].map(t=>paver(material('tile',t)))
const cap=stockSection('lion-dado-cap',[[-.5,-.5],[.5,-.5],[.5,.5],[-.14,.5],[-.41,.34],[-.5,.07]])(emerald)
const kerb=stockSection('lion-cove',[[-.5,-.5],[.5,-.5],[.5,.5],[.098,.5],[.074,.17],
  [.023,-.056],[-.139,-.227],[-.5,-.318]])(emerald)

// Long axes follow the wall. Saw off the end block in each course
// against the changing margin. The two shoulders of the drain take
// the edges of the short castings, loosely keyed for lifting out.
function paving({s,bed:[a,b,c,d],floor},kind){
  const step=.307,w=step*1.5
  const g=placed(s,0,0,0,floor),channel=kind==='tun'?.22:kind==='brew'?-.53:-.876
  const station=(u,v,z)=>u[0]+(v[0]-u[0])*(z-u[1])/(v[1]-u[1])
  const depth=Math.min(a[1]-d[1],b[1]-c[1])
  for(let i=0;i<depth/step;i++){
    const z=a[1]-step*(i+.5),l=station(a,d,z)+.031,r=station(b,c,z)-.031
    for(const k of sides){
      const span=(k<0?channel-l:r-channel)-.128
      for(let u=0,j=0;u<span;j++){
        const width=Math.min(w*(i%2&&!j?.5:1),span-u)
        if(width>.02)g.box(channel+k*(.128+u+width/2),-.007,z,width-.005,.028,step-.005,
          quarries[(j*17+i*3+(i+j)%3)%quarries.length])
        u+=width
      }
    }
  }
  const n=Math.ceil((depth-.374)/.908)
  for(let i=0;i<n;i++){
    const d=(depth-.374)/n,z=a[1]-.187-d*(i+.5)
    const f=placed(g,channel,z,0,0)
    f.box(0,.002,0,.247,.004,d-.001,'#241e19')
    for(const k of sides){
      f.box(k*.111,.005,0,.029,.01,d-.004,iron)
      f.box(0,.005,k*(d/2-.013),.198,.011,.019,iron)
      f.box(k*.115,.01,0,.005,.003,d-.01,bright)
      for(const j of sides)f.cyl(k*.109,.009,j*(d/2-.041),.009,.009,.006,bright,6)
    }
    f.box(0,.004,0,.017,.009,d-.021,iron)
    const bars=Math.floor(d/.051)
    for(let j=1;j<bars;j++)f.box(0,.006,d*(j/bars-.5),.212,.011,.024,j%4?iron:bright)
  }
}

function washWall(f,base,h){
  const lining=(a,b,d,back,material)=>lineWall(f,{base:base+a,top:base+b,depth:d,back,material})
  lining(0,h,.02,.339,dado)
  lining(0,.137,.089,.405,kerb)
  lining(h-.091,h-.072,.035,.352,emerald)
  lining(h-.028,h+.046,.076,.389,cap)
  for(let y=.151;y<h-.088;y+=.152)lining(y,y+.003,.014,.342,putty)
  // Lift short glazed cuts out of the course wherever a jamb falls.
  f.beforeBatch(()=>{
    const centre=f.facing?(f.facing.left-f.facing.right)/2:0
    for(let x=-f.w/2+.305;x<f.w/2-.195;x+=.305){
      let y=base+.137
      const cuts=f.cut.openings.filter(o=>x>o.left+centre&&x<o.right+centre&&o.head>y&&o.bottom<base+h)
      for(const {bottom,head} of cuts.sort((a,b)=>a.bottom-b.bottom)){
        if(bottom>y+.004)f.box(x,(y+bottom)/2,-.34,.004,bottom-y,.005,putty)
        y=Math.max(y,head)
      }
      if(y<base+h-.008)f.box(x,(y+base+h)/2,-.34,.004,base+h-y,.005,putty)
    }
  })
}

export function finishes(q,kind){
  paving(q,kind)
  for(const wall of [q.front,q.right,q.rear,q.left]){
    washWall(wall,q.floor,kind==='rack'?.913:1.217)
    washWall(wall,q.floor+storey,kind==='tun'?.912:.305)
  }
}

// The ridge drifts off centre over the oblique back wall. Set both
// feet out independently, then divide the distance between the feet.
// Short commons sit between the trusses. Purlins bear on the heavy
// principals and continue through to the inside face of either gable.
export function commonRoof({s,bed:[a,b,c,d]},h,rise,count){
  const g=retain(s,'lion-purlins')
  const along=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]
  const point=(side,t,run)=>{
    const l=along(a,d,t),r=along(b,c,t),[x,z]=along(l,r,(1+side*(1-run))/2)
    return [x,h+rise*run-.113,z]
  }
  for(const k of sides){
    for(const u of [.031,.352,.687]){
      const a=point(k,0,u),b=point(k,1,u)
      a[1]-=.101;b[1]-=.101
      g.beam(...a,...b,u<.1?.169:.15,wood)
    }
    const n=count*8
    for(let j=1;j<n;j++)if(j%8!==4){
      const t=j/n
      g.beam(...point(k,t,0),...point(k,t,1),.076,deal)
    }
  }
  g.beam(...point(1,0,1),...point(1,1,1),.12,wood)
}

export function trussSeats(g,w,rise){
  // Forked shoe around the suspended centre. The two cheeks clamp
  // the raking braces. Keep the tie passing through in a single piece.
  g.box(0,-.179,0,.279,.047,.23,iron)
  for(const k of sides){
    g.box(0,.094,.091*k,.161,.563,.028,iron)
    g.box(0,rise-.302,.091*k,.141,.436,.024,iron)
    for(const y of [-.083,.144,.297,rise-.434,rise-.21]){
      g.cyl(0,y,.111*k,.034,.034,.019,bright,14,0,pi/2)
      g.cyl(0,y,.13*k,.022,.022,.029,iron,6,0,pi/2)
    }
    for(const j of sides){
      const x=k*(w/2-.409)
      g.beam(x,-.094,j*.088,x-k*.356,rise*.143-.048,j*.088,.047,iron)
      g.cyl(x-k*.337,rise*.143-.058,j*.117,.022,.022,.029,brass,6,0,pi/2)
      g.box(k*w*.251,-.171,j*.037,.153,.024,.086,iron)
      g.beam(k*w*.251,rise*.473-.16,j*.079,k*w*.283,rise*.425-.157,j*.079,.051,iron)
    }
    g.cyl(k*w*.251,-.236,0,.014,.014,.106,bright,10)
    g.cyl(k*w*.251,rise*.475-.172,0,.036,.036,.115,iron,8)
  }
}

// Wash leather, a pair of bung drivers and a hose on the wall hooks.
// Hang it on a blind piece of wall, leaving room to get a shoulder
// under the coil. On the dry floor use a paddle and a grain measure.
export function toolBoard(f,x,y,dry=false){
  const g=placed(f,x,-.398,pi,y)
  for(const k of sides){
    g.box(k*.638,1.544,0,.076,.729,.064,wood)
    g.box(0,1.524+k*.146,.032,1.486,.234,.048,deal)
    for(const j of sides)g.cyl(.638*k,1.492+j*.137,.063,.014,.014,.024,iron,6,0,pi/2)
  }
  for(let i=-2;i<=2;i++){
    const x=i*.266
    g.box(x,1.646,.074,.081,.157,.023,iron)
    g.cyl(x,1.623,.147,.017,.017,.163,bright,10,0,pi/2)
    g.cyl(x,1.65,.221,.014,.014,.076,iron,10)
    for(const a of [1.59,1.702])g.cyl(x,a,.092,.01,.01,.013,brass,6,0,pi/2)
  }
  for(const k of [1,2]){
    const u=.266*k
    g.cyl(u,1.329,.137,.017,.021,.54,deal,12)
    g.cyl(u,1.638,.137,.056,.056,.166,k===1?wood:bright,16,pi/2)
    for(const t of sides)g.cyl(u+t*.069,1.638,.137,.059,.059,.013,iron,14,pi/2)
  }
  if(dry){
    g.cyl(-.413,1.251,.134,.024,.024,1.19,deal,14)
    g.cyl(-.413,1.69,.134,.026,.026,.294,wood,14,pi/2)
    g.box(-.413,.514,.132,.191,.367,.041,deal)
    for(const k of sides)g.box(-.413+k*.081,.563,.157,.019,.47,.036,wood)
    g.box(-.403,.423,.164,.21,.032,.021,iron)
    for(const z of [1.353,1.446])g.cyl(-.013,z,.154,.079,.077,.104,brass,20)
    g.cyl(-.013,1.52,.154,.068,.068,.016,'#492f1e',20)
    g.box(-.013,1.572,.103,.028,.174,.018,iron)
  }else{
    for(let i=0;i<5;i++){
      const z=.103+i*.023,r=.342+.035*(i%2)
      for(let j=0;j<32;j++){
        const pos=n=>[-.28+r*Math.sin(n*pi/16),1.259+r*Math.cos(n*pi/16),z]
        g.beam(...pos(j),...pos(j+1),.036,i%2?'#7e4c33':'#734731')
      }
    }
    g.cyl(-.595,.921,.132,.019,.019,.647,'#734731',12)
    g.cyl(-.595,.586,.132,.027,.036,.137,brass,10)
    for(const a of [.534,.583])g.cyl(-.595,a,.132,.034,.034,.017,bright,10)
  }
}
