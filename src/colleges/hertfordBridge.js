import * as T from 'three'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'

// Jackson, west elevation no. 7 (1913), Hertford College Magazine 2016–17
// p.80. His construction notes, HCM no.9 (1914) p.13, identify Clipsham
// stone, rubbed brick soffit and lead over oak. The OS inset fixes the
// abutments; the 1 m DSM and Earth plan supply the rise and roof width.
const stone='#d1ba93',light='#e4d2ac',aged='#b29b79',lead='#5b5855',oak='#564138'
const sides=[-1,1],pi=Math.PI
const span=Math.hypot(1.62,10.15),half=span/2,depth=1.44
const crown=4.87,rise=2.29,radius=(half*half+rise*rise)/(2*rise)
const arch=x=>crown-radius+Math.sqrt(radius*radius-x*x)
const sill=x=>6.17-Math.max(0,Math.abs(x)-1.37)*.336
const eave=x=>8.26-Math.max(0,Math.abs(x)-1.37)*.336

// Collect the curved masonry into one rigid mesh. Each stone gets flat
// faces, including the returns into the windows and the skew north joint.
function masonry(s){
  const points=[],colors=[]
  function face(a,b,c,d,color){
    points.push(...a,...b,...c,...a,...c,...d)
    const tint=new T.Color(color)
    for(let i=0;i<6;i++)colors.push(tint.r,tint.g,tint.b)
  }
  function profile(shape,z,d,color){
    const g=new T.ExtrudeGeometry(shape,{depth:d,curveSegments:12,bevelEnabled:false})
    const p=g.attributes.position,tint=new T.Color(color)
    for(let i=0;i<p.count;i++){
      points.push(p.getX(i),p.getY(i),z+p.getZ(i))
      colors.push(tint.r,tint.g,tint.b)
    }
    g.dispose()
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    mesh.castShadow=mesh.receiveShadow=true
    s.add(mesh)
  }
  return {face,profile,finish}
}

function vault(s,m){
  // Three concentric orders of voussoirs frame the barrel. Carry the
  // brickwork into both walls without a solid footprint in the lane.
  const run=half+.34,n=48
  const point=(i,y,z)=>{
    const x=run*(2*i/n-1)
    return [x,arch(x)+y,z]
  }
  for(let j=0;j<n;j++){
    for(const d of sides){
      for(const [low,high,f,color] of [[0,.11,.05,light],[.11,.33,.014,stone],[.33,.53,.047,light],[.53,.61,.096,aged]]){
        const z=d*(depth+f)
        const at=(i,h)=>point(i,h,z)
        m.face(at(j,low),at(j+1,low),at(j+1,high),at(j,high),color)
        m.face(at(j,low),at(j+1,low),point(j+1,low,d*1.07),point(j,low,d*1.07),color)
        if(!(j%2))m.face(point(j,low,z+d*.003),point(j+.034,low,z+d*.003),
          point(j+.034,high,z+d*.003),point(j,high,z+d*.003),aged)
      }
    }
    m.face(point(j,0,-1.09),point(j+1,0,-1.09),point(j+1,0,1.09),point(j,0,1.09),'#73412e')
    for(let k=0;k<18;k++){
      const z=(k-9)*.12,offset=(k%2)*.5
      const brick=['#a3573c','#97432e','#a44e34','#984830'][(j*7+k*k+j*k)%4]
      m.face(point(j+offset,-.007,z),point(j+offset+.97,-.007,z),
        point(j+offset+.97,-.007,z+.115),point(j+offset,-.007,z+.115),brick)
    }
  }
  const deck=new T.Shape()
  for(let i=0;i<=n;i++){
    const x=run*(2*i/n-1)
    if(i)deck.lineTo(x,arch(x)+.02)
    else deck.moveTo(x,arch(x)+.02)
  }
  for(const x of [run,1.37,-1.37,-run])deck.lineTo(x,sill(x)-.19)
  m.profile(deck,-depth,depth*2,stone)
  for(const d of sides){
    s.box(d*(half-.08),2.67,0,.47,.42,2.96,stone)
    s.box(d*(half-.045),2.43,0,.34,.14,2.9,aged)
    for(let i=0;i<9;i++){
      const x=1.37+(i+.5)*.445
      s.box(d*x,sill(x)-.09,0,.46,.18,2.64,'#70645b')
    }
  }
  s.box(0,6.07,0,2.76,.21,2.68,'#70645b')
}

// The outer openings rise with the stairs. Build the lead cames against
// both faces of real openings so that the opposite lights remain visible.
function windowHead(x,base,w,top,arched){
  const r=w/2,h=arched?top-r:top,p=new T.Path()
  p.moveTo(x-r,base);p.lineTo(x+r,base);p.lineTo(x+r,h)
  if(arched)p.absarc(x,h,r,0,pi,false)
  else p.lineTo(x-r,h)
  p.closePath()
  return p
}
function gallery(s,m){
  const lights=[[0,6.26,.81,8.41,true]]
  for(const d of sides){
    lights.push([d*.94,6.26,.43,7.91,false])
    for(const u of [2.02,3.2,4.39])lights.push([u*d,sill(u)+.08,.82,eave(u)-.34,true])
  }
  const wall=new T.Shape()
  wall.moveTo(-5.52,sill(5.52)-.3)
  for(const x of [-1.37,1.37,5.52])wall.lineTo(x,sill(x)-.3)
  wall.lineTo(5.52,eave(5.52))
  wall.lineTo(1.37,8.26);wall.lineTo(0,8.94);wall.lineTo(-1.37,8.26);wall.lineTo(-5.52,eave(5.52))
  wall.closePath()
  for(const light of lights)wall.holes.push(windowHead(...light))
  const panes=new T.ShapeGeometry(lights.map(args=>new T.Shape(windowHead(...args).getPoints())))
  const glass=new T.MeshLambertMaterial({color:'#50627a',transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false})
  for(const d of sides){
    m.profile(wall,d>0?depth-.24:-depth,.24,stone)
    const pane=new T.Mesh(panes,glass)
    pane.position.z=d*(depth-.12)
    s.add(pane)
    const f=placed(s,0,d*depth,d===1?0:pi,0)
    for(const [x,y,w,top,arched] of lights){
      const r=w/2,h=arched?top-r:top
      for(const k of sides){
        f.box(x+k*(r+.033),(h+y)/2,.04,.078,h-y,.12,light)
        f.box(x+k*r,(h+y)/2,-.063,.031,h-y,.052,lead)
      }
      if(arched){
        for(let i=0;i<18;i++){
          const a=i*pi/18,b=(i+1)*pi/18
          for(const [u,z,t,c] of [[r+.042,.038,.097,light],[r+.111,.072,.053,aged],[r-.013,-.08,.029,lead]]){
            f.beam(x+u*Math.cos(a),h+u*Math.sin(a),z,x+u*Math.cos(b),h+u*Math.sin(b),z,t,c)
          }
        }
        f.box(x,top+.104,.09,.118,.198,.139,light)
      }
      const bar=(u,v,U,V)=>f.beam(x+u,v,-.10,x+U,V,-.10,.018,'#39383b')
      const pitch=(h-y)/5
      for(let i=1;i<5;i++)bar(-r,y+pitch*i,r,y+pitch*i)
      for(const k of sides){
        const u=k*(r-.105)
        bar(u,y,u,h+(arched?Math.sqrt(r*r-u*u):0))
        for(let i=0;i<5;i++){
          const v=y+i*pitch
          bar(u,v,k*r,v+pitch/2)
          bar(k*r,v+pitch/2,u,v+pitch)
        }
      }
      if(arched){
        bar(0,y,0,top)
        bar(-r,h,r,h)
        for(const k of sides)bar(0,h,k*r*.707,h+r*.707)
      }
    }
    front(f,d===1)
  }
}

// Stephanie Jenkins, Oxford History, Hertford Bridge: west cartouche and
// date stone. Compare the east face (Geograph 4634164). The relief and
// lettering are simplified, especially the small quarterings and foliage.
function heraldry(f,west){
  const y=5.83
  f.ball(0,y,.167,.315,.345,.16,aged)
  f.box(0,y+.046,.275,.46,.34,.106,light)
  f.ball(0,y-.093,.271,.231,.176,.065,light)
  f.box(0,y,.341,.023,.411,.024,aged)
  f.box(0,y+.033,.345,.441,.021,.024,aged)
  for(const d of sides){
    f.ball(d*.123,y+.115,.337,.053,.063,.032,stone)
    f.ball(d*.123,y-.072,.337,.046,.049,.032,aged)
    f.beam(d*.173,6.053,.31,d*.214,6.156,.31,.061,light)
  }
  f.box(0,6.093,.302,.361,.074,.139,stone)
  for(let j=-2;j<=2;j++)f.ball(j*.084,6.146,.306,.036,.049,.043,light)
  for(const d of sides){
    for(let j=0;j<4;j++)f.ball(d*(.045+j*.046),5.54-j*.071,.201,.082,.118,.088,stone)
    if(!west)continue
    f.ball(d*4.56,4.58,.05,.19,.213,.083,stone)
    f.box(d*4.56,4.655,.1,.363,.195,.096,light)
    for(const k of [-1,0,1])f.ball(d*4.56+k*.097,4.62,.16,.035,.049,.026,aged)
    // Winged supporters, turned inwards under the shield.
    const limb=(x,h,X,H,w)=>f.beam(d*x,h,.305,d*X,H,.305,w,light)
    f.ball(d*.424,5.597,.258,.108,.125,.109,light)
    f.ball(d*.448,5.677,.247,.127,.077,.105,stone)
    f.ball(d*.509,5.379,.22,.134,.193,.123,light)
    limb(.484,5.462,.341,5.425,.073)
    limb(.341,5.425,.173,5.536,.064)
    limb(.544,5.302,.722,5.224,.106)
    limb(.722,5.224,.824,5.073,.079)
    f.ball(d*.84,5.061,.306,.06,.048,.04,light)
    for(let j=0;j<4;j++)limb(.544,5.438-j*.039,.894-j*.047,5.585-j*.087,.056)
    const x=d*.929
    f.ball(x,5.842,.073,.169,.198,.05,stone)
    f.sign(d<0?'HENRICUS':'A.D.',x,5.892,.13,.289,.083,stone,'#796349')
    f.sign(d<0?'BOYD':'1913',x,5.803,.13,.25,.083,stone,'#796349')
    if(d<0)f.sign('PRINCIPALIS',x,5.717,.13,.31,.064,stone,'#796349')
  }
}

function front(f,west){
  for(const d of sides){
    // Fluted piers, archivolts and the two raking string courses.
    for(const u of [2.61,3.79,4.965]){
      const h=sill(u)+.66
      f.box(d*u,h,.041,.227,1.28,.119,stone)
      for(const k of [-1,0,1])f.box(d*u+k*.062,h,.105,.027,1.19,.026,light)
      f.box(d*u,h+.628,.071,.268,.099,.177,light)
    }
    for(const [at,w,c] of [[sill,.115,light],[eave,.19,aged]]){
      f.beam(d*1.36,at(1.36),.073,d*5.49,at(5.49),.073,w,c)
      f.beam(d*1.36,at(1.36)-.095,.102,d*5.49,at(5.49)-.095,.102,.05,light)
    }
    for(const u of [.59,1.291]){
      const x=d*u
      f.cyl(x,7.089,.158,.088,.115,1.65,light,12)
      for(const y of [6.218,7.933]){
        f.box(x,y,.143,.3,.099,.393,light)
        f.cyl(x,y<7?y+.08:y-.085,.133,.14,.134,.069,stone,12)
      }
      for(const k of [-1,0,1]){
        f.ball(x+k*.086,7.822,.228,.056,.101,.054,light)
        f.beam(x+k*.088,6.12,.222,x+k*.034,5.671,.121,.087,stone)
        for(let j=0;j<4;j++)f.ball(x+k*(.102-j*.015),6.04-j*.11,.237-j*.025,.041,.092,.052,light)
      }
    }
    for(const [y,w,h,c] of [[8.043,1,.131,light],[8.151,.953,.076,aged],[8.236,1.022,.104,light]]){
      f.box(d*.929,y,.129,w,h,.359,c)
    }
    for(let j=0;j<10;j++){
      const x=t=>.32+1.167*t,y=t=>8.9-.63*t*t*(3-2*t)
      const a=j/10,b=(j+1)/10
      f.beam(d*x(a),y(a),.074,d*x(b),y(b),.074,.108,light)
      f.beam(d*x(a),y(a)+.078,.076,d*x(b),y(b)+.078,.076,.091,lead)
    }
    f.cyl(d*.331,8.71,.128,.194,.194,.205,stone,20,0,pi/2)
    for(let j=0;j<25;j++){
      const point=i=>[d*(.331+(.182-.006*i)*Math.cos(.482*i)),8.71+(.182-.006*i)*Math.sin(.482*i),.248]
      f.beam(...point(j),...point(j+1),.034,light)
    }
  }
  f.box(0,6.184,.138,2.89,.111,.351,light)
  f.box(0,6.097,.078,2.803,.076,.231,aged)
  f.box(0,8.72,.13,.151,.58,.193,light)
  f.box(0,8.982,.12,.315,.094,.299,stone)
  for(let i=-3;i<=3;i++)f.beam(0,9.016,.12,.042*i,9.291-.05*Math.abs(i),.11,.062,light)
  heraldry(f,west)
}

export function hertfordBridge(){
  // Positive local x runs south, positive z faces Catte Street. Inset
  // the north end into the oblique frontage, leaving the clear lane below.
  const s=site(0,0,608.49,40.175,Math.atan2(10.15,1.62))
  const m=masonry(s)
  vault(s,m)
  gallery(s,m)
  m.finish()
  for(const d of sides){
    const pitch=-d*Math.atan(.336)
    s.box(d*3.445,7.623,0,4.427,.167,3.145,lead,0,pitch)
    s.box(d*.702,8.629,0,1.647,.142,3.223,lead,0,-d*.468)
    for(let j=-2;j<=2;j++){
      const z=j*.634
      s.box(d*3.445,7.719,z,4.427,.041,.043,'#756f66',0,pitch)
      s.box(d*.702,8.714,z,1.649,.037,.039,'#756f66',0,-d*.468)
    }
    for(let i=0;i<7;i++){
      const x=d*(1.42+i*.62)
      s.box(x,eave(x)-.127,0,.106,.149,2.86,oak)
    }
  }
  s.box(0,9.031,0,.112,.108,3.24,lead)
}
