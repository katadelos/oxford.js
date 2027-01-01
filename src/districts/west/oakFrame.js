import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {face,pi,sides,iron,cream} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {boardColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'

const oak=new Color('#594132'),rail=new Color('#674938'),shade=new Color('#3b2b21')
const chamfer=new Color('#755641'),sap=new Color('#886147'),endGrain=new Color('#60402e')
const bar='#ac9471',lead='#484035',weather='#766049'

// Use the face arrises as the setting-out lines. Taper the chamfer out
// before the shoulder. The irregular ends of a brace are cut square to
// the post and to the rail, independently of its angle of inclination.
export function oakFrame(f,proud=.028){
  const pen=mouldings(f,530),pins=retain(f,'pegs')
  const thickness=.145
  function member(a,b,c,d,tint){
    // a,b run along one long arris and d,c along the opposite one.
    const between=(A,B,r)=>A.map((v,i)=>v+(B[i]-v)*r)
    const dist=(A,B)=>Math.hypot(A[0]-B[0],A[1]-B[1])
    const at=(p,z)=>[p[0],p[1],z]
    const span=Math.min(dist(a,b),dist(d,c))
    const axis=(b[0]-a[0])/dist(a,b),rise=(b[1]-a[1])/dist(a,b)
    const finish=boardColour(tint,([x,y,z])=>[axis*x+rise*y,axis*y-rise*x+z])
    const stop=Math.min(.16,.058/span),ease=Math.min(.14,.029/span)
    const cuts=[0,stop,stop+ease,1-stop-ease,1-stop,1]
    let prev
    for(const [i,t] of cuts.entries()){
      const A=between(a,b,t),B=between(d,c,t)
      const h=(i===2||i===3)?.007:.0013,frac=h/dist(A,B)
      const p=[at(A,-thickness+proud),at(A,proud-h),at(between(A,B,frac),proud),
        at(between(B,A,frac),proud),at(B,proud-h),at(B,-thickness+proud)]
      if(prev)for(let j=0;j<5;j++)
        pen(j===2?finish:j===1||j===3?chamfer:shade,prev[j],p[j],p[j+1],prev[j+1])
      if(i===0||i===5)for(let j=1;j<5;j++)pen(endGrain,p[0],p[j],p[j+1])
      prev=p
    }
  }
  function peg(x,y,r=.012){
    pins.cyl(x,y,proud+.001,r*1.176,r*1.176,.003,'#37291e',9,0,pi/2)
    pins.cyl(x,y,proud+.005,r*.92,r,.009,'#967352',9,0,pi/2)
    pins.box(x,y,proud+.0095,r*1.4,.002,.0015,'#664933',0,.486)
  }
  function upright(x,y,Y,w=.114){
    const u=x-w/2,v=x+w/2
    member([u,y],[u,Y],[v,Y],[v,y],oak)
  }
  function girt(l,r,y,h=.142){
    const b=y-h/2,t=y+h/2
    member([l,b],[r,b],[r,t],[l,t],rail)
  }
  function stud(x,b,t,w=.109){
    upright(x,b,t,w)
    peg(x,b-.044)
    peg(x,t+.044)
  }
  // x and y are the inside faces of the mortised timbers. Target
  // distances include the long points of the two mitres.
  function brace(x,y,dx,dy,w=.106){
    const l=Math.hypot(dx,dy),a=dx-Math.sign(dx)*w*l/Math.abs(dy),b=dy-Math.sign(dy)*w*l/Math.abs(dx)
    member([x+dx,y],[x,y+dy],[x,y+b],[x+a,y],oak)
    peg(x-.044*Math.sign(dx),y+(dy+b)/2)
    peg(x+(dx+a)/2,y-.044*Math.sign(dy))
  }
  function truss(x,y,half,rise,throat,base,head){
    const offset=.136*Math.hypot(half,rise)/half
    const slope=u=>y+rise-u*rise/half-offset
    const seat=half*(1-offset/rise)
    for(const k of sides){
      const X=u=>x+k*u
      member([X(half),y],[x,y+rise],[x,slope(0)],[X(seat),y],oak)
      const left=throat/2,right=left+.107
      member([X(left),y],[X(left),slope(left)],[X(right),slope(right)],[X(right),y],rail)
      peg(X((left+right)/2),slope((left+right)/2)+.064)
      peg(X((left+right)/2),y-.062)
      // Windbrace feet meet the tie beam below the panel. The cut
      // against the stud stops well below the foot of the rafter.
      brace(X(right),y,k*(seat-right-.168),Math.min(.898,slope(right)-y-.293),.108)
      peg(X(seat+.042),y-.047)
    }
    girt(x-throat/2,x+throat/2,base-.056,.112)
    girt(x-throat/2,x+throat/2,head+.052,.104)
    for(const k of sides)for(const v of [base-.056,head+.052])peg(x+k*(throat/2+.059),v,.009)
  }
  return {peg,upright,girt,stud,brace,truss}
}

// Cantilever the floor beyond its plate. Exposed soffit boards run
// across the joists and the outer bressummer bears on every tail.
// A shallow step in each end carries the chamfer underneath the nose.
export function jetty(f,left,right,spring,reach,n){
  const span=right-left,x=(left+right)/2
  const pen=mouldings(f,520),trace=stoneTrace(pen)
  const bottom=spring-.197,lip=reach+.052
  f.box(x,bottom-.055,-.014,span,.11,.138,'#604234')
  f.box(x,bottom-.111,.053,span,.023,.027,'#69503c')
  for(let j=0;j<4;j++){
    const d=reach/4
    f.box(x,spring+.012,(j+.5)*d,span,.024,d-.004,'#846448')
  }
  const stride=(span-.183)/(n-1)
  for(let i=0;i<n;i++){
    const u=left+.0915+i*stride
    const r=(i===0||i===n-1)?.089:.068
    const shape=[[u-r,spring],[u+r,spring],[u+r,bottom+.014],[u+r-.014,bottom],
      [u-r+.014,bottom],[u-r,bottom+.014]]
    trace.bevel(oak,shape,-.027,shape,lip)
    const end=shape.map(([x,y])=>[x+(x>u?-.004:.004),y+(y===spring?-.004:.004)])
    trace.bevel(chamfer,shape,lip,end,lip+.005)
    trace.plane(endGrain,lip+.005,end)
    const checks=3+i%2
    for(let j=0;j<checks;j++){
      let prev
      for(let t=0;t<=14;t++){
        const a=1.355+t*.031,s=.191+.022*j
        const at=d=>[u+(s+d)*Math.cos(a),bottom-.154+(s+d)*Math.sin(a),lip+.0057]
        if(prev)pen(j%2?sap:shade,...prev,at(.0018),at(0))
        prev=[at(0),at(.0018)]
      }
    }
  }
  const frame=oakFrame(face(f,0,reach))
  frame.girt(left,right,spring+.098,.148)
  for(let j=0;j<n;j++)frame.peg(left+.0915+j*stride,spring+.104)
}

// Open a leaf about the line of the wrought pivots. The glass and its
// rebates travel with it. The reveals behind these openings have a
// dark backing and independent curtains, no second closed window.
export function casements(f,id,x,base,w,h,n,rows,{open=[],paint=bar,curtain=false}={}){
  const y=base+h/2,head=base+h
  f.opening({id,x,y,width:w,height:h,kind:'casement',trim:paint,sill:false,lights:n,rows},()=>{
    const frame=retain(face(f,x,0),'casements'),clear=(w-.077)/n
    f.box(x,y,-.148,w,h,.022,{inset:'#39322a'})
    // A half-drawn curtain stays inside the open leaf. Its hem and the
    // return at each side remain visible from the opposite pavement.
    if(open.length&&!curtain){
      for(const i of open){
        const j=i<n/2?-1:1
        const along=(i+.5-n/2)*clear
        const cloth=samples(11,t=>samples(32,v=>[along+j*((clear/2-.035)-v*clear*(.57-.362*Math.sin(t*pi))),
          head-.069-t*(h-.155+.011*Math.cos(v*9*pi)),-.08+.029*Math.sin(v*12*pi+t)]))
        loft(frame,new Color('#a99c88'),cloth,{closed:false,range:265})
        frame.box(along,head-.06,-.077,clear-.039,.021,.02,lead)
      }
    }
    for(const k of sides){
      frame.box(k*(w/2-.019),y,-.062,.041,h,.138,paint)
      frame.box(0,y+k*(h/2-.02),-.066,w-.079,.04,.13,paint)
    }
    const sill=retain(frame,'drip')
    sill.box(0,base-.015,.032,w+.058,.046,.163,weather,0,0,.083)
    sill.box(0,base-.041,.102,w+.059,.012,.013,'#9c8363')
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*clear,hand=j<n/2?1:-1
      const ajar=open.includes(j)
      const pivot=u-hand*(clear-.026)/2
      const leaf=face(frame,pivot,.022,ajar?-hand*(j===0?1.186:1.318):0)
      const l=clear-.033,v=hand*(clear-.026)/2,t=h-.084
      if(j)frame.box(u-clear/2,y,-.054,.034,h-.074,.149,weather)
      clearPane(face(leaf,0,.123),v,y,l-.048,t-.054)
      for(const k of sides){
        leaf.box(v,y+k*(t-.038)/2,0,l,.038,.049,paint)
        leaf.box(v+k*(l-.037)/2,y,0,.037,t-.076,.049,paint)
        leaf.box(v,y+k*(t-.086)/2,.004,l-.068,.011,.019,cream)
        leaf.box(v+k*(l-.083)/2,y,.004,.009,t-.087,.019,cream)
        if(ajar||n===2){
          const height=y+k*h*.342
          frame.cyl(pivot,height,.021,.012,.013,.101,iron,9)
          frame.ball(pivot,height+.055,.021,.015,.013,.015,iron)
          leaf.box(hand*.064,height,.029,.129,.033,.009,iron)
          for(const a of [.041,.104])leaf.cyl(hand*a,height,.037,.005,.006,.008,iron,7,0,pi/2)
        }
      }
      for(let i=1;i<rows;i++){
        const level=y+t*(i/rows-.5)
        leaf.box(v,level,.002,l-.076,.024,.038,paint)
        leaf.box(v,level+.013,.006,l-.075,.006,.018,cream)
      }
      if(ajar){
        leaf.box(hand*(l-.028),y,.029,.031,.139,.014,lead)
        leaf.box(hand*(l-.028),y+.048,.044,.018,.018,.037,lead)
        leaf.box(hand*(l-.028),y+.006,.066,.018,.114,.014,lead)
        frame.beam(pivot+hand*l*.636,base+.06,.009,pivot+hand*l*.168,base+.06,l*.455,.014,iron)
      }
    }
    if(curtain){
      frame.box(0,head-.115,-.084,w-.075,.015,.016,lead)
      for(const k of sides){
        const cloth=samples(9,t=>samples(42,v=>[k*((w/2-.039)-v*w*(.296-.089*Math.sin(t*pi))),
          head-.112-t*(h-.207+.016*Math.cos(v*6*pi)),-.091+.024*Math.sin(v*14*pi+t)]))
        loft(frame,new Color('#cabd9f'),cloth,{closed:false,range:265})
      }
    }
  })
}
