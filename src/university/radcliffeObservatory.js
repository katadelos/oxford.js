import * as T from 'three'
import {placed} from '../core/placement.js'
import {tree} from '../landscape/trees.js'
import {masonry} from '../districts/west/castle.js'
import {face,sash,arch,pediment,door,stack,pitch,trim,cream,ash,shadow,lead,slate,pane,oak,brick,sides,pi} from '../districts/central/highSouthStone.js'

// Keene and Wyatt, 1772–95, Historic England 1047070. Green Templeton
// College, Radcliffe Observatory Heritage Statement (Sept 2025), pp.5,
// 19, 21–25. The 1896 photograph on p.22 determines the south elevation,
// including the instrument slots lost in the 1960s refacing. Earth L20
// plan and obliques, EA DSM–DTM at N207160–2: 53.3 m front, wing tops
// about 6.7 m, parapet 14.6 m, octagon 27 m, summit 31–32 m.
const pale='#eedbb8',stone='#dac5a0',iron='#3b4140',bronze='#635c43'
const bearing=.01
const oct=pi/8

function steps(g,w,n){
  for(let j=0;j<n;j++){
    const y=(n-j)*.163
    g.box(0,y/2-.42,.27+j*.325,w,y+.84,.34,trim)
  }
}

function column(g,x,z,y,h,r){
  const {box,cyl}=g
  box(x,y+.133,z,r*3.12,.266,r*3.12,trim)
  cyl(x,y+.37,z,r*1.2,r*1.4,.22,pale,16)
  cyl(x,y+(h-.11)/2,z,r*.81,r,h-.98,cream,16)
  cyl(x,y+h-.48,z,r*1.09,r*.89,.24,pale,16)
  for(const k of sides){
    cyl(x+k*r,y+h-.33,z,r*.49,r*.49,r*2.32,trim,12,0,pi/2)
    for(const [v,R,c] of [[1.17,.34,shadow],[1.23,.19,pale]])
      cyl(x+k*r,y+h-.33,z+r*v,r*R,r*R,.053,c,10,0,pi/2)
  }
  box(x,y+h-.096,z,r*3.25,.19,r*2.82,pale)
}

function fan(g,x,y,r){
  g.cyl(x,y,.057,r,r,.104,pane,24,0,pi/2)
  arch(g,x,y,r+.11,r+.11,.18,.21,pale)
  for(let i=1;i<6;i++)
    g.beam(x,y,.138,x+r*Math.cos(i*pi/6),y+r*Math.sin(i*pi/6),.138,.05,trim)
}

function entrance(g,front){
  fan(g,0,4.13,1.12)
  door(g,0,1.72,4.06,oak)
  for(const k of sides)g.box(k*1.27,2.3,.14,.21,3.73,.29,trim)
  steps(g,front?4.01:2.75,5)
  if(!front)return
  for(const k of sides)column(g,k*1.43,1.54,.79,4.19,.258)
  g.box(0,5.15,1,4.18,.49,2.21,cream)
  g.gable(0,5.38,.98,2.31,.94,4.36,stone,pi/2)
  pediment(face(g,0,2.08),0,5.38,4.33,.94)
  for(const k of sides)
    g.box(k*1.14,5.92,.96,2.56,.12,2.48,lead,0,-k*.404)
}

// Individual Coade reliefs are abbreviated. Reclining winged figures
// above each face of the octagon, medallions beneath the platform.
function wind(g,i){
  const {box,ball,beam}=g,k=i%3===0?1:-1
  box(0,25.44,.05,4.12,1.67,.13,shadow)
  box(0,25.44,.128,3.99,1.53,.089,stone)
  ball(.13*k,25.37,.19,.63,.337,.14,pale)
  ball(.81*k,25.78,.24,.239,.256,.151,cream)
  beam(.43*k,25.54,.17,1.06*k,25.26,.29,.192,cream)
  beam(1.06*k,25.26,.29,1.62*k,25.41,.21,.155,pale)
  for(let j=0;j<4;j++){
    beam(-.19*k,25.47,.23,-k*(.87+j*.24),25.94-j*.089,.2,.123,pale)
    beam(-.22*k,25.34,.24,-k*(.87+j*.22),25.11-j*.066,.23,.148,cream)
  }
}

function medallion(g,x){
  g.cyl(x,11.67,.103,.76,.76,.123,shadow,24,0,pi/2)
  g.cyl(x,11.67,.182,.68,.68,.076,cream,24,0,pi/2)
  g.ball(x,11.7,.251,.282,.334,.147,stone)
  for(const k of sides)g.beam(x,11.49,.267,x+k*.43,11.41,.244,.117,pale)
}

function summit(f){
  // John Bacon's Atlas and Hercules. The globe and limbs are stylised.
  const {cyl,ball,beam}=f
  cyl(0,29.17,0,1.43,1.75,.54,lead,16)
  for(const k of sides){
    beam(k*1.08,29.45,0,k*.77,30.23,0,.256,bronze)
    beam(k*.77,30.23,0,k*.43,29.74,.49,.246,bronze)
    ball(k*.84,30.36,0,.328,.553,.391,bronze)
    ball(k*1.07,30.89,0,.216,.264,.23,bronze)
    for(const j of sides){
      beam(k*.91,30.63,0,k*1.11,30.77,.49*j,.163,bronze)
      beam(k*1.11,30.77,.49*j,k*.63,31.32,.55*j,.137,bronze)
    }
  }
  ball(0,31.79,0,1.09,1.09,1.09,'#ac9060')
  cyl(0,31.8,0,1.107,1.107,.061,bronze,24)
}

function tower(f){
  const {box,cyl,beam}=f
  function ring(y,r,h,c,R=r){
    cyl(0,y,0,r,R,h,c,8,0,0,oct)
  }
  ring(13.18,5.84,28.32,stone)
  f.block(0,0,10.76,10.76)
  for(const [y,r,h,c] of [[.63,6.01,.44,ash],[5.91,5.99,.28,pale],[13.4,6.19,.47,trim],
    [14.37,6.08,.39,ash],[14.65,6.26,.19,pale],[21.03,5.97,.19,cream],
    [24.42,6.02,.32,trim],[26.53,6.08,.24,pale],[26.87,6.41,.45,cream]])
    ring(y,r,h,c)
  ring(28.14,1.29,2.16,lead,6.32)
  for(let i=0;i<8;i++){
    const a=i*pi/4,u=Math.sin(a),v=Math.cos(a)
    const g=face(f,5.39*u,5.39*v,a)
    if(i%2){
      sash(g,0,17.63,1.68,4.22)
      sash(g,0,22.61,1.17,1.55,2)
      for(const y of [19.92,23.58])g.box(0,y,.17,2.03,.17,.39,pale)
    }else{
      sash(g,0,17.78,2.18,4.92,4)
      for(const k of sides){
        sash(g,k*1.61,17.78,.87,4.92,2)
        column(g,k*1.073,.32,15.13,5.35,.195)
        g.box(k*2.12,17.87,.17,.28,5.28,.49,trim)
      }
      g.box(0,20.63,.28,4.7,.31,.65,pale)
      pediment(face(g,0,.31),0,20.91,4.49,1.09,shadow)
    }
    wind(g,i)
    const t=a+oct
    beam(6.35*Math.sin(t),27.15,6.35*Math.cos(t),1.2*Math.sin(t),29.3,1.2*Math.cos(t),.116,'#8a8376')
    if(i===0)entrance(g,true)
    if(i===0||i===1||i===7){
      if(i)sash(g,0,2.88,1.46,3.12)
      sash(g,0,8.41,1.61,3.25)
      medallion(g,0)
      for(const k of sides)g.box(k*1.97,9.49,.104,.425,6.62,.28,trim)
    }
  }
  summit(f)
  // The north stair projects in a segment of a circle. Each tangent
  // carries its own sash, pilaster and portion of the parapet.
  const drum=new T.Mesh(new T.CylinderGeometry(11.24,11.24,14.26,56,1,false,pi/2,pi),
    new T.MeshLambertMaterial({color:stone}))
  drum.position.y=6.19
  drum.castShadow=drum.receiveShadow=true
  f.add(drum)
  f.block(0,-6.16,18.47,5.63)
  f.block(0,-10.11,9.77,2.31)
  for(let i=-10;i<=10;i++){
    const a=pi+i*pi/24
    const g=face(f,11.19*Math.sin(a),11.19*Math.cos(a),a)
    for(const [y,h,c,z] of [[.62,.54,ash,.11],[5.75,.29,trim,.14],[13.31,.43,trim,.21],
      [13.62,.18,ash,.31],[14.54,.22,pale,.22]])
      g.box(0,y,z,1.62,h,.46,c)
    for(const k of [-1,0,1]){
      g.cyl(k*.47,14.07,.13,.088,.142,.75,trim,7)
      g.cyl(k*.47,14.32,.13,.137,.08,.25,pale,7)
    }
    if(i%4===0){
      if(i)sash(g,0,2.87,1.44,3.04)
      else entrance(g,false)
      arch(g,0,4.16,1.25,1.22,.155,.18,pale)
      for(const k of sides)g.box(k*1.25,2.49,.145,.18,3.46,.18,trim)
      for(const k of [-1,0,1])sash(g,k*.92,8.35,.81,3.33,2)
      for(const k of sides)column(g,k*.46,.28,6.42,3.89,.159)
      g.box(0,10.52,.25,3.21,.24,.55,pale)
      g.box(0,11.92,.088,3.08,1.28,.19,ash)
      medallion(g,0)
    }else if(i%2===0){
      g.box(0,9.41,.107,.73,6.92,.21,cream)
      for(const y of [6.31,12.73])g.box(0,y,.19,.92,.29,.26,pale)
    }
  }
  masonry(f,0,6.16,0,22.21,14.27,6.69,stone,0,'ashlar')
  f.block(0,0,22.21,6.69)
  for(const k of sides){
    const g=face(f,k*7.57,3.35)
    sash(g,0,2.88,1.54,3.08)
    sash(g,0,8.31,1.71,3.21)
    medallion(g,0)
    for(const j of sides)g.box(j*2.63,9.49,.081,.59,6.53,.24,trim)
    for(const [y,h,c] of [[.67,.41,ash],[5.91,.24,pale],[13.25,.42,trim],
      [13.56,.22,ash],[14.49,.28,pale]])box(7.37*k,y,0,7.87,h,7.29,c)
    for(let j=0;j<15;j++)cyl(k*(4.27+j*.453),14.04,3.46,.111,.171,.82,trim)
    for(let j=0;j<14;j++)cyl(k*11.18,14.04,3.31-j*.479,.111,.171,.82,trim)
    for(const j of sides)box(k*11.07,14.05,j*3.36,.54,1.04,.56,trim)
  }
}

// Slots cut through both roof and parapet, with dark shutter reveals
// each side. P.22 gives separate positions for the mural instruments
// and transit rooms. Their removable shutters are reconstructed.
function wing(f,k){
  const x=k*18.88
  const g=face(f,x,0)
  g.block(0,0,15.55,6.62)
  masonry(g,0,2.48,0,15.55,6.94,6.62,stone,0,'ashlar')
  g.box(0,.64,0,15.73,.45,6.93,ash)
  g.box(0,5.93,0,15.76,.18,6.86,lead)
  for(const side of sides){
    const h=face(g,0,side*3.31,side===1?0:pi)
    if(side===1)entrance(h,false)
    else sash(h,0,2.83,1.41,3.04)
    for(const j of sides){
      sash(h,j*3.47,2.83,1.34,3.01)
      arch(h,j*6.24,4.2,.984,1.03,.17,.15,trim)
      h.box(j*6.24,2.58,.06,1.92,3.37,.14,ash)
    }
    for(const [u,w] of [[0,11.66],[-7.23,1.18],[7.23,1.18]]){
      h.box(u,6.23,0,w,.79,.38,cream)
      h.box(u,6.66,0,w,.154,.53,pale)
      h.box(u,5.87,.07,w,.19,.59,trim)
    }
  }
  for(const j of sides){
    const u=j*6.24
    for(const side of sides){
      g.box(u,4.47,side*3.43,.69,3.09,.14,iron)
      g.box(u,4.39,side*3.54,.47,3.13,.11,lead)
      g.box(u+side*.45,6.26,0,.132,.95,6.99,trim)
    }
    g.box(u,6.04,0,.82,.091,6.99,iron)
    g.box(u+.22,6.12,0,.41,.099,6.92,lead)
  }
  g.box(k*7.63,6.27,0,.38,.82,6.67,trim)
  if(k<0){
    const west=face(g,-7.77,0,-pi/2)
    sash(west,0,2.85,1.83,3.1)
    pediment(west,0,4.58,2.28,.57)
  }
}

// The small surviving south-east rotunda, not the twin refractor dome
// shown on the later OS at the south-west edge. The latter's building
// papers date from 1898–1903 (GTC Heritage Statement, bibliography).
// Bodleian photograph c.1860 and south lawn 1922, reproduced on p.24.
function heliometer(s){
  const f=face(s.level(-66.9,-642.6),-66.9,-642.6)
  const {cyl,box,beam}=f
  f.block(0,0,6.54,6.54)
  cyl(0,2.41,0,4,4,6.78,ash,8,0,0,oct)
  for(const [y,r,h] of [[.3,4.13,.37],[5.36,4.1,.19],[5.81,4.19,.36]])
    cyl(0,y,0,r,r,h,cream,8,0,0,oct)
  for(let i=0;i<8;i++){
    const a=i*pi/4,g=face(f,3.69*Math.sin(a),3.69*Math.cos(a),a)
    if(i===5)door(g,0,1.35,2.78)
    else sash(g,0,3.87,1.09,.73,2)
    g.box(0,6.73,-.23,.74,.32,.15,pane)
  }
  cyl(0,6.61,0,3.46,3.52,1.37,stone,32)
  cyl(0,7.28,0,3.71,3.71,.23,cream,32)
  const dome='#64736b'
  for(let i=0;i<10;i++){
    const a=i*pi/20,b=a+pi/20
    cyl(0,7.31+1.58*(Math.sin(a)+Math.sin(b)),0,3.58*Math.cos(b),3.58*Math.cos(a),3.16*(Math.sin(b)-Math.sin(a)),dome,32)
    for(const k of sides)
      beam(k*.37,7.31+3.22*Math.sin(a),3.62*Math.cos(a),k*.37,7.31+3.22*Math.sin(b),3.62*Math.cos(b),.13,iron)
  }
  box(0,10.56,0,.83,.16,.29,iron)
  // The neighbouring 10-foot telescope house appears on OS 1873–76.
  // Its survival to 1897 and the low timber shuttering are uncertain.
  const t=face(s.level(-73.26,-642.42),-73.26,-642.42)
  t.block(0,0,3.14,2.36)
  t.box(0,.59,0,3.14,2.56,2.36,'#92826b')
  pitch(t,0,1.87,0,3.14,2.36,.44,lead,ash)
  for(let j=-5;j<=5;j++)t.box(j*.271,.95,1.21,.059,1.86,.088,trim)
  door(face(t,-1.57,0,-pi/2),0,.94,1.8)
}

// The curved link follows the radius between the end of the transit
// wing and the Observer's House. Estimate joinery from Earth 180:20
// and the 1896 south view. EA surface reaches 11–12 m on the house.
function residence(s,f){
  const centre=face(f,38.4,3.06)
  for(let i=0;i<13;i++){
    const a=pi/2+(i+.5)*pi/26
    const g=face(centre,-11.74*Math.sin(a),11.74*Math.cos(a),-a)
    g.block(0,0,1.44,2.17)
    g.box(0,1.54,0,1.64,4.91,2.11,stone)
    g.box(0,4.05,0,1.76,.18,2.37,lead)
    g.box(0,3.81,0,1.73,.21,2.38,cream)
    if(i%2){
      const h=face(g,0,-1.06,pi)
      sash(h,0,1.89,1.08,2.04,2)
      arch(h,0,2.83,.63,.58,.14,.133,pale)
      column(h,.98,.18,.47,3.1,.13)
    }
  }
  const h=face(s.level(-50.4,-671.1),-50.4,-664.9,bearing)
  masonry(h,0,4.14,-6.21,13.12,10.79,12.42,'#bfaa85',0,'ashlar')
  h.block(0,-6.21,13.12,12.42)
  for(const y of [.67,4.38,9.16,9.69])h.box(0,y,-6.21,13.48,.23,12.81,cream)
  // Slopes with a short ridge, parapet and a pair of stacks.
  const a=6.46,b=12.22,y=9.6,r=11.74
  const p=[-a,y,-.2],q=[a,y,-.2],u=[a,y,-b],v=[-a,y,-b]
  const l=[-1.64,r,-6.21],m=[1.64,r,-6.21]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([p,q,m,p,m,l,q,u,m,u,v,l,u,l,m,v,p,l].flat(),3))
  geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  h.add(roof)
  for(const [P,Q] of [[p,l],[q,m],[u,m],[v,l],[l,m]])h.beam(...P,...Q,.146,lead)
  for(const k of sides){
    stack(h,k*4.71,10.77,-6.37,4,ash)
    const g=face(h,k*6.56,-6.21,k*pi/2)
    for(let j=-1;j<=1;j++){
      if(k===1||j!==0)sash(g,j*3.63,2.29,1.37,2.16)
      sash(g,j*3.63,6.62,1.43,2.46)
    }
  }
  for(const x of [-4.17,0,4.17]){
    if(x)sash(h,x,2.42,1.66,2.62)
    else{
      door(h,0,1.49,3.02)
      pediment(h,0,3.27,2.68,.64)
      steps(h,2.39,3)
    }
    sash(h,x,6.74,1.58,2.37)
  }
}

// Stable court, attached service ranges, gate lodge and west outbuilding
// traced against the OS Jericho plate. Heights outside the surviving
// kitchen range, door spacing, roof materials and gate design conjectural.
function outbuilding(s,[a,b],[A,B],d,h,r,n,stalls=false){
  const x=(a+A)/2,z=(b+B)/2,w=Math.hypot(A-a,B-b)
  const g=face(s.level(x,z),x,z,Math.atan2(b-B,A-a))
  g.block(0,-d/2,w,d)
  masonry(g,0,h/2-.57,-d/2,w,h+1.14,d,stalls?'#bc9273':'#bda57f',0,'brick')
  pitch(g,0,h,-d/2,w,d,r,slate,ash)
  g.box(0,h-.15,0,w+.25,.27,.34,trim)
  for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    if(stalls&&j%2===0){
      g.box(u,1.39,.048,2.46,3.75,.16,oak)
      for(const k of sides){
        g.box(u+k*.61,1.58,.152,1.16,3.14,.072,'#4c5746')
        g.beam(u+k*.11,.37,.211,u+k*1.11,2.84,.211,.096,oak)
      }
      g.box(u,3.34,.1,2.76,.21,.28,trim)
    }else if(j===Math.floor(n/2))door(g,u,1.19,2.67)
    else sash(g,u,stalls?2.17:1.96,1.21,stalls?1.06:1.76)
    if(h>5.3)sash(g,u,h-1.44,1.14,1.55)
  }
  if(!stalls)stack(g,.26*w,h+r-.44,-d/2,2,ash)
  return g
}

function boundaries(s,line,h=1.92){
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[A,B]=line[i]
    const w=Math.hypot(A-a,B-b),n=Math.ceil(w/8)
    for(let j=0;j<n;j++){
      const x=a+(A-a)*(j+.5)/n,z=b+(B-b)*(j+.5)/n
      const g=face(s.level(x,z),x,z,Math.atan2(b-B,A-a))
      masonry(g,0,(h-.84)/2,0,w/n+.06,h+.84,.38,'#b49d7b')
      g.box(0,h,0,w/n+.09,.163,.49,trim)
      g.block(0,0,w/n,.38,false)
    }
  }
}

function grounds(s){
  outbuilding(s,[-49.17,-696.8],[-49.17,-677.13],6.05,6.65,1.91,5)
  outbuilding(s,[-43.11,-697.21],[-35.78,-697.21],5.16,5.18,1.69,2)
  outbuilding(s,[-34.56,-694.93],[-13.73,-704.42],5.68,4.21,2.05,5,true)
  outbuilding(s,[-49.34,-703.82],[-39.59,-708.01],4.38,3.28,1.37,3)
  outbuilding(s,[-139.9,-662.75],[-127.81,-667.21],8.06,4.18,1.87,3,true)
  const lodge=outbuilding(s,[18.1,-659.71],[21.39,-652.22],6.34,4.57,1.86,3)
  sash(face(lodge,4.09,-3.17,pi/2),0,2.12,1.36,1.91)
  boundaries(s,[[-170,-600],[-164,-629],[-154,-651]])
  boundaries(s,[[-151,-654],[-139.9,-662.75]])
  boundaries(s,[[-127.81,-667.21],[-135.43,-687]])
  boundaries(s,[[-71.41,-745.3],[-71.41,-709.28],[-49.3,-709.28],[-10.15,-727.38]])
  boundaries(s,[[-45.22,-765.2],[-25.34,-760.91],[-10.92,-727.29]])
  boundaries(s,[[-8.99,-722.84],[.51,-707.35],[18.1,-659.71]])
  boundaries(s,[[-170,-600],[-160,-594],[-151,-593.3],[-139,-597.52],[-65,-635.2],[25,-644]],1.46)
  for(const [x,z] of [[21.56,-651.86],[24.98,-644.08],[-10.92,-727.29],[-8.99,-722.84]]){
    s.box(x,1.07,z,.77,3.02,.77,ash)
    s.box(x,2.61,z,.97,.21,.97,cream)
    s.ball(x,2.92,z,.266,.29,.266,trim)
  }
  // Keep the meridian open. The 1873–76 plan shows an uninterrupted
  // lawn, perimeter drive and shrubs, before the Infirmary's expansion.
  function walk(line,w){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[A,B]=line[i]
      s.box((a+A)/2,-.054,(b+B)/2,Math.hypot(A-a,B-b)+.57,.19,w,'#c7b18a',Math.atan2(b-B,A-a))
    }
  }
  walk([[29,-650],[20,-647],[13,-649],[7,-657],[3,-668],[-3,-676],[-11,-679],
    [-20,-678],[-32,-674],[-39,-663],[-46,-657],[-53,-652],[-65,-649],[-117,-649],
    [-130,-647],[-141,-641],[-146,-633],[-149,-622],[-147,-612],[-143,-605],
    [-133,-602],[-123,-603],[-80,-625],[-63,-632],[3,-637],[13,-641],[20,-647]],3.08)
  walk([[-38,-665],[-43,-660],[-53,-657],[-61,-658],[-67,-661]],2.03)
  walk([[-50,-665],[-50,-657]],1.84)
  walk([[-122,-661],[-126,-654],[-131,-647]],2.24)
  walk([[-131,-647],[-143,-649],[-153,-652]],2.22)
  walk([[-126,-669],[-132,-685],[-130,-691],[-120,-699],[-89,-721],[-81,-727],
    [-77,-727],[-76,-722],[-77,-710],[-69,-701],[-62,-679],[-65,-673],
    [-71,-672],[-89,-679],[-99,-682],[-109,-680],[-126,-669]],1.61)
  walk([[-97,-671],[-97,-681]],1.94)
  walk([[-49,-682],[-54,-680],[-62,-679]],1.56)
  walk([[-69,-701],[-54,-701],[-54,-708]],1.52)
  walk([[-9,-725],[-30,-716],[-39,-709]],2.63)
  // Enclosed garden north of the stables. The four walks on the
  // 1873–76 plan radiate from a circular junction. Crop rows inferred.
  walk([[-68,-742],[-47,-758],[-34,-759],[-29,-757],[-16,-731],[-52,-714],[-68,-714],[-68,-742]],1.42)
  walk([[-57,-750],[-48,-734],[-39,-720]],1.3)
  walk([[-68,-725],[-48,-734],[-23,-744]],1.3)
  for(let j=0;j<12;j++){
    const point=t=>[-48+3.2*Math.cos(t*pi/6),-734+3.2*Math.sin(t*pi/6)]
    walk([point(j),point(j+1)],1.36)
  }
  for(let j=0;j<7;j++){
    const x=-41.6+j*2.11,z=-740-j*.91
    for(const side of sides){
      const X=x+side*3.65,Z=z+side*8.46
      s.box(X,-.093,Z,1.35,.26,11.31,'#82674c',.406)
      s.box(X,.052,Z,.69,.3,10.71,j%2?'#819049':'#687439',.406)
    }
  }
  for(const [x,z] of [[-64,-741],[-61,-744],[-57,-738],[-60,-735],[-65,-720],[-59,-722],[-54,-725]])
    tree(s,x,z,3.41+.56*Math.sin(z))
  for(const [x,z,h] of [[-137,-657,8],[-144,-654,6],[-154,-637,11],[-156,-632,7],
    [-159,-626,8],[-161,-616,9],[-161,-609,6],[-155,-599,4],[-131,-664,6],
    [-121,-689,6],[-108,-698,5],[-94,-710,6],[-82,-716,4],[-77,-689,5],
    [-15,-690,8],[-22,-685,7],[-31,-683,7],[-8,-692,8],[2,-686,6],[7,-671,7],
    [13,-664,5],[7,-647,6],[-2,-641,4]])tree(s,x,z,h)
}

export function radcliffeObservatory(s){
  const f=face(s.level(-95.35,-660.8),-95.35,-660.8,bearing)
  tower(f)
  for(const k of sides)wing(f,k)
  residence(s,f)
  heliometer(s)
  grounds(s)
}
