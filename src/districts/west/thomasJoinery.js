import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {face,groundLevel,iron,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {standard,shrub} from '../../landscape/trees.js'

const buff='#c9ad82',plaster='#ccbca2',lead='#635f58'
const clay=new Color('#9d5037'),sand=new Color('#bf9466'),joint=new Color('#8c7059')

// Along The Hamel the two straight lintels share a relieving arch with
// the pier between. Keep a short level bed at either end. Set the brick
// joints out on radii, with cut closers at the springing.
export function relievingArch(f,x,y,w,rise,depth=.219,pale=false){
  const draw=mouldings(f,380),r=w*w/(8*rise)+rise/2,a=Math.asin(w/(2*r))
  const n=2*Math.round(r*a/.076)+1,gap=.004/r
  const at=(t,h,z)=>[x+(r+h)*Math.sin(t),y+rise-r+(r+h)*Math.cos(t),z]
  for(let i=0;i<n;i++){
    const u=a*(i*2/n-1),v=u+2*a/n,L=u+gap,R=v-gap
    const tint=pale?sand:clay
    draw(joint,at(u,0,.026),at(v,0,.026),at(v,depth,.026),at(u,depth,.026))
    draw(tint,at(L,0,.038),at(R,0,.038),at(R,depth,.038),at(L,depth,.038))
    draw(joint,at(L,0,.038),at(R,0,.038),at(R,0,0),at(L,0,0))
    draw(tint,at(L,depth,0),at(R,depth,0),at(R,depth,.038),at(L,depth,.038))
    for(const t of [L,R])draw(joint,at(t,0,.038),at(t,depth,.038),at(t,depth,0),at(t,0,0))
  }
}

// POX0065569. The pale band dies into a joggled lintel. Leave the
// small dropped ends either side of the rebate above the sliding sash.
export function hamelHead(f,x,y,w){
  const draw=mouldings(f,380),colour=new Color(buff),a=w/2
  const path=[[-a-.159,-.046],[-a+.032,-.046],[-a+.066,0],[a-.066,0],[a-.032,-.046],[a+.159,-.046]]
  const point=([u,v],d)=>[x+u,y+v,d]
  for(let i=1;i<path.length;i++){
    const left=path[i-1],right=path[i]
    draw(colour,point(left,.056),point(right,.056),point([right[0],.206],.056),point([left[0],.206],.056))
    draw(joint,point(left,.056),point(right,.056),point(right,-.02),point(left,-.02))
  }
  for(const k of sides)f.box(x+k*(a+.155),y+.079,.012,.008,.254,.084,buff)
  f.box(x,y+.206,.021,w+.316,.011,.07,'#ae946e')
}

// Raised panel, margin fillet and recessed field. Both the central
// shop door and the small pieces between the posts need the quirk.
export function field(f,x,y,z,w,h,c,bead){
  const g=retain(f,'stallboard')
  g.box(x,y,z,w,h,.032,c)
  for(const k of sides){
    g.box(x+k*(w/2-.023),y,z+.023,.046,h,.024,bead)
    g.box(x,y+k*(h/2-.023),z+.023,w-.092,.046,.024,bead)
    g.box(x+k*(w/2-.056),y,z+.021,.011,h-.092,.015,bead)
    g.box(x,y+k*(h/2-.056),z+.021,w-.112,.011,.015,bead)
  }
}

export function spout(f,x,y){
  const g=retain(f,'hopper'),shoe=groundLevel(f,x,.15)+.144
  g.cyl(x,(shoe+y)/2,.147,.044,.044,y-shoe,iron,12)
  for(let j=0;j<Math.ceil(y/2.55);j++){
    const v=y-.314-j*(y-.711)/Math.ceil(y/2.55)
    g.box(x,v,.078,.211,.039,.084,iron)
    g.cyl(x,v,.147,.056,.056,.089,iron,12)
    for(const k of sides){
      g.cyl(x,v+k*.04,.147,.062,.062,.009,lead,12)
      g.cyl(x+k*.086,v,.129,.009,.009,.014,iron,6,0,pi/2)
    }
  }
  g.cyl(x,y-.08,.147,.081,.048,.185,iron,12)
  g.cyl(x,shoe+.021,.199,.043,.048,.152,iron,12,0,-.824)
  g.cyl(x,shoe-.032,.257,.055,.055,.024,iron,12,0,-.824)
  g.cyl(x,shoe-.042,.267,.039,.039,.006,'#191918',12,0,-.824)
}

export function yardPlot(f,x,z,width,length,plant){
  const q=face(f,x,z),w=width/2,d=length/2
  q.box(0,-.032,0,width,.146,length,'#6e553b')
  for(const k of sides){
    q.box(w*k,.018,0,.073,.168,length,'#824d33')
    q.box(0,.018,d*k,width,.169,.073,'#93563b')
  }
  if(plant==='pear')standard(q,0,-d*.14,3.38,'orchard',{spread:.69})
  if(plant==='frame'){
    for(let i=-2;i<=2;i++)for(const k of sides){
      q.beam(k*w*.64,.043,i*d*.38,-k*.045,1.81,i*d*.38,.027,'#a27c50')
      q.cyl(0,1.689,i*d*.38,.043,.04,.032,'#ad8d64',8)
    }
    q.box(0,1.685,0,.03,.034,length,'#775e40')
  }
  for(const [u,v,h] of [[-.46,.52,.548],[.4,.57,.619],[.34,-.52,.73],[-.42,-.478,.37]])
    shrub(q,u*w,v*d,h)
}

// Five courses of quarry tiles within a protected
// threshold. Cast-iron scraper straps are sunk in the two side bricks.
export function porch(f,x,hand,id,datum,colour){
  const depth=.935,w=1.122,r=w/2,y=datum+2.123,rise=.355
  const g=face(f,x,0),draw=mouldings(g,380),head=new Color(buff)
  f.aperture({x,width:w,top:y+rise,through:true})
  const arch=samples(24,t=>{
    const u=t*2-1
    return [u*r,y+rise*(1-.799*Math.abs(u)-.201*u*u)]
  })
  for(let j=1;j<arch.length;j++){
    const [a,b]=arch[j-1],[A,B]=arch[j]
    draw(head,[a,b,.031],[A,B,.031],[A,y+rise+.03,.031],[a,y+rise+.03,.031])
  }
  const path=[[-r,datum],...arch,[r,datum]]
  section(path,[[0,-depth],[0,-.021],[.019,.031],[.123,.031],[.13,.021],[.13,0]],
    (...p)=>draw(head,...p))
  for(const k of sides){
    g.box(k*(r+.032),1.029,-depth/2,.078,2.437,depth,plaster)
    g.box(k*.508,datum+1.15,-depth+.043,.091,2.2,.113,plaster)
  }
  f.door({id,x,z:-depth+.062,width:.934,sill:datum,height:2.076,paint:colour,kind:'panelled',trim:plaster})
  g.box(0,datum-.142,-.39,w,.269,1.126,'#756554')
  g.box(0,datum-.066,.083,w+.01,.124,.231,'#b8a685')
  const tiles=['#914d36','#a0583e','#88432e','#ae6843']
  for(let j=0;j<5;j++)for(let i=0;i<7;i++)
    g.box((i-3)*.16,datum-.006,-.115-.159*j,.156,.013,.155,tiles[(3*i+j)%4])
  const door=retain(g,'scraper')
  for(const k of sides){
    door.cyl(hand*.521,datum+.13,-.32+k*.11,.014,.013,.252,iron,8)
    door.ball(hand*.521,datum+.261,-.32+k*.11,.034,.036,.034,iron)
  }
  door.box(hand*.521,datum+.196,-.32,.008,.056,.218,iron)
}

// A pair of sheets draped over one bowed line. Keep the folds and
// hems attached to the same catenary so the pegs grip both leaves.
export function laundry(g,n){
  const top=x=>1.862+.252*(x*x)/81
  const draw=mouldings(g,185),rail=retain(g,'clothes-pegs')
  const linen=['#d3cbb3','#afa591','#ddd6c3','#c2c1b5'].map(c=>new Color(c))
  for(const k of sides){
    g.box(k*9,1.06,0,.104,2.34,.11,'#705239')
    g.block(k*9,0,.16,.16,false)
    for(const y of [1.945,2.196])rail.box(k*9,y,0,.117,.026,.123,iron)
    rail.cyl(k*9,2.247,0,.009,.075,.08,'#847259',4)
  }
  for(let j=0;j<32;j++){
    const a=-9+j*.5625,b=a+.5625
    rail.beam(a,top(a),0,b,top(b),0,.013,'#806d4f')
  }
  const run=n?[1.47,.45,.46,1.716,1.813,1.611,.654,.614,1.29]:[.71,.64,1.4,1.851,1.654,.881,.814,1.602]
  let start=n?-6.02:-6.77
  for(const [i,w] of run.entries()){
    const h=w<1?.646:i%2?1.162:1.445,c=linen[(i+n)%4]
    const point=(u,t,k)=>{
      const x=start+w*u,fold=Math.sin((5+i%4)*pi*u)
      return [x,top(x)+.009-t*(k<0?h:.231)-.048*t*Math.sin(u*pi),
        .012*k+t*(.074*fold+.084*Math.cos(2.76*t)+.043*Math.sin(8*u))]
    }
    for(const k of sides){
      const cloth=samples(6,t=>samples(25,u=>point(u,t,k)))
      loft(g,c,cloth,{closed:false,range:185})
      for(let j=1;j<26;j++){
        const a=cloth.at(-1)[j-1],b=cloth.at(-1)[j]
        draw(c,a,b,[b[0],b[1]-.018,b[2]-.008],[a[0],a[1]-.018,a[2]-.008])
      }
    }
    for(let j=0;j<25;j++){
      const a=j/25,b=(j+1)/25
      draw(c,point(a,0,-1),point(b,0,-1),point(b,0,1),point(a,0,1))
    }
    for(const u of [.052,.948]){
      const [x,y]=point(u,0,1)
      for(const k of sides)rail.box(x,y+.013,k*.018,.021,.083,.015,'#b9915f',0,0,k*.117)
      rail.cyl(x,y+.062,0,.014,.015,.048,'#b9915f',7)
    }
    start+=w+.19
  }
}

// Cut narrow slips on the rake and stop them against each post. Two
// adjacent files make the arrowhead visible between the bar windows
// in POX0161191. Triangular closers bear against the horizontal rails.
export function herringbone(f,l,r,b,t,count){
  const draw=mouldings(f,380),brick=['#8c543e','#935d45','#845541','#93553f'].map(c=>reliefColour(c,'brick'))
  const width=(r-l)/count,mortar=new Color('#b49876')
  draw(mortar,[l,b,.009],[r,b,.009],[r,t,.009],[l,t,.009])
  for(let i=0;i<count;i++){
    const d=i%2?1:-1
    for(let j=0;j<Math.ceil((t-b+width)/.108);j++){
      const x=l+i*width,z=.014+.0009*((j*17+i)%4),y=b+j*.108-width
      const point=(p,q)=>[x+(d>0?p:width-p),Math.max(b,Math.min(t,y+p+q)),z]
      // The upright ends are shared by adjoining files. Leave the
      // tight joints as a continuous exposed bed between the two.
      const a=Math.max(.004,b-y-.097),A=Math.min(width-.004,t-y)
      if(A-a<.005)continue
      const face=[point(a,0),point(A,0),point(A,.097),point(a,.097)]
      draw(brick[(i+3*j)%4],...face)
      for(const [u,v] of [[0,1],[1,2],[2,3],[3,0]]){
        const p=face[u],q=face[v]
        if(p[1]===q[1])continue
        draw(joint,p,q,[q[0],q[1],.009],[p[0],p[1],.009])
      }
    }
  }
}

// One party wall between neighbours. Return the rear wall on the
// lane's skew, leaving a clear threshold at the end of the flags.
// Wall heights and the open, ledged deal gates are inferred.
export function yardRow(f,bounds,gates){
  const wall=material('brick','#874e3e'),wood=material('wood','#65513e')
  function length([x,z],[u,v]){
    const w=Math.hypot(u-x,v-z)
    if(w<.01)return
    const q=face(f,(x+u)/2,(z+v)/2,-Math.atan2(v-z,u-x))
    const base=groundLevel(q,0,0),h=base+1.309
    q.box(0,h-.868,0,w,1.736,.151,wall)
    q.block(0,0,w,.151,false)
    const n=Math.ceil(w/.231)
    for(let i=0;i<n;i++){
      const a=w*((i+.5)/n-.5)
      q.box(a,h+.041,0,w/n-.004,.082,.199,'#9b5943')
      for(const k of sides)q.box(a,h+.088,k*.049,w/n-.005,.022,.101,'#b06647',0,0,k*.164)
    }
  }
  for(const [x,u,v] of bounds)length([x,0],[u,v])
  for(const [i,[x,hand]] of gates.entries()){
    const [,a,b]=bounds[i],[,c,d]=bounds[i+1]
    const at=u=>[u,b+(u-a)*(d-b)/(c-a)]
    const half=.606
    length([a,b],at(x-half))
    length(at(x+half),[c,d])
    for(const k of sides){
      const [u,v]=at(x+k*half),y=groundLevel(f,u,v)
      f.box(u,y+.678,v,.117,1.594,.117,wood)
      f.box(u,y+1.481,v,.133,.029,.133,wood)
      f.block(u,v,.117,.117,false)
    }
    // Hang into the garden, clear of the public path and its walking
    // mesh. Brace rises from the lower pintle towards the latch.
    const [u,v]=at(x+hand*half),q=face(f,u-hand*.032,v-.075,pi/2),y=groundLevel(q,0,0)
    for(let j=0;j<9;j++){
      q.box(.059+j*.118,y+.727,0,.115,1.247,.024,wood)
      for(const h of [.307,1.113])q.cyl(.059+j*.118,y+h,.013,.005,.005,.004,iron,8,0,pi/2)
    }
    for(const h of [.307,1.113]){
      q.box(.531,y+h,-.029,1.048,.106,.035,wood)
      q.box(.188,y+h,.018,.421,.038,.009,iron)
      q.cyl(-.022,y+h,.019,.014,.014,.096,iron,10)
    }
    q.beam(.057,y+.362,-.045,1.001,y+1.059,-.045,.062,wood)
    q.box(.994,y+.923,.024,.153,.029,.028,iron)
    q.block(.531,-.017,1.064,.089,false)
  }
}
