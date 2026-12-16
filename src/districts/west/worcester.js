import * as T from 'three'
import {placed} from '../../core/placement.js'
import {masonry} from './castle.js'

// OS 1900, Oxford Archaeology Worcester Street study, figs 8, 10, 28.
// The 1897 junction predates the widening and the later corner shops.
// Elevations of the demolished plots are interpretations.
const stone='#b9ab90',brick='#a05841',dress='#dac8a5',yellow='#b79065'
const slate='#535458',iron='#323a38',timber='#534237',both=[-1,1]
const glass=['#434d4d','#38474d','#515550','#403e39']
const roofMat=new T.MeshLambertMaterial({color:slate,side:T.DoubleSide})

function face(p){
  const {box,cyl}=p
  function wall(u,v,w,h,d,col){
    masonry(p,u,(h-.76)/2,v,w,h+.76,d,col,0,col===stone?'ashlar':'brick')
    p.footprint(u,v,w,d)
    p.obstacle(u,v,w,d)
  }
  function sash(u,y,w=1.28,h=1.86,c=dress,lights=2){
    box(u,y,.036,w+.25,h+.23,.17,c)
    for(let i=0;i<lights;i++){
      const x=u+w*((i+.5)/lights-.5)
      for(const k of both){
        box(x,y+k*h*.25,.146,w/lights-.067,h*.5-.064,.085,glass[(i+k+Math.floor(y)+4)%4])
        box(x,y+k*h*.25,.203,w/lights,.036,.049,c)
      }
    }
    box(u,y+.036,.21,w+.08,.073,.09,c)
    box(u,y-h/2-.1,.119,w+.42,.16,.39,dress)
    box(u,y+h/2+.12,.091,w+.38,.18,.28,c)
  }
  function arch(u,y,r){
    for(let i=0;i<17;i++){
      const a=Math.PI*(i+.5)/17
      const x=u+r*Math.cos(a),dy=r*Math.sin(a)
      box(x,y+dy/2,.136,r*.19*Math.sin(a)+.019,dy,.094,glass[1])
      box(x,y+dy,.2,(r+.15)*.183,i===8?.33:.21,.34,i%2?stone:dress,-a+Math.PI/2)
    }
    for(let j=1;j<8;j++){
      const a=Math.PI*j/8
      box(u+r*.45*Math.cos(a),y+r*.45*Math.sin(a),.21,r*.91,.042,.049,dress,a)
    }
    box(u,y,.21,2*r+.31,.11,.29,dress)
  }
  function entry(u,w,col){
    for(const k of both){
      box(u+k*w*.25,1.33,.08,w*.5-.02,2.73,.18,col)
      box(u+k*(w/2+.12),1.34,.16,.22,2.79,.31,dress)
      for(const h of [.59,1.81])box(u+k*w*.25,h,.174,w*.5-.18,h<1?.77:1.23,.1,timber)
      box(u+k*.13,1.17,.256,.085,.16,.055,'#ba9255')
    }
    arch(u,2.71,w/2+.1)
    box(u,.065,.35,w+.64,.22,.85,stone)
    box(u,.2,.21,w+.45,.17,.55,dress)
  }
  function pipe(u,h){
    cyl(u,h/2,.16,.065,.079,h,iron,8)
    for(const y of [.61,h*.55,h-.43])box(u,y,.14,.19,.093,.23,iron)
    cyl(u,h-.19,.16,.18,.074,.32,iron,8)
  }
  function stack(u,v,y){
    box(u,y,v,.92,2.29,1.16,brick)
    for(const d of [.91,1.16])box(u,y+d,v,1.16,.14,1.41,yellow)
    for(const k of both){
      cyl(u,y+1.61,v+.32*k,.145,.216,.79,brick,9)
      cyl(u,y+2,v+.32*k,.205,.205,.115,'#85462f',9)
    }
  }
  return {...p,wall,sash,arch,entry,pipe,stack}
}

// Baseline runs left to right in plan. Positive local z faces the street.
function plot(s,x,z,X,Z,d,h,r,col,hip=0){
  const w=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x)
  const a=(x+X)/2,b=(z+Z)/2
  const p=placed(s.level(a,b),a,b,yaw,0),f=face(p)
  f.wall(0,-d/2,w,h,d,col)
  f.box(0,.33,.021,w,.82,.24,'#908270')
  f.box(0,h-.17,0,w+.14,.26,.42,dress)
  f.box(0,h,.19,w+.26,.12,.19,iron)
  for(const k of both)f.pipe(k*(w/2-.22),h)
  if(hip){
    const u=w/2+.19,l=[-u,h,.19],rgt=[u,h,.19],m=[-u,h,-d-.19],n=[u,h,-d-.19]
    const A=[-u+hip,h+r,-d/2],B=[u-hip,h+r,-d/2]
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([l,rgt,B,l,B,A,rgt,n,B,n,m,A,n,A,B,m,l,A].flat(),3))
    geo.computeVertexNormals()
    const roof=new T.Mesh(geo,roofMat)
    roof.castShadow=roof.receiveShadow=true
    p.add(roof)
    for(const [a,b] of [[l,A],[m,A],[rgt,B],[n,B]])p.beam(...a,...b,.123,'#786d60')
  }else{
    p.gable(0,h,-d/2,w,r,d,col)
    for(const k of both)p.box(0,h+r/2,-d/2+k*d/4,w+.27,.16,Math.hypot(d/2,r)+.43,slate,0,0,k*Math.atan2(2*r,d))
  }
  p.box(0,h+r,-d/2,w+.28-2*hip,.19,.26,'#77685b')
  return {...f,w,side:k=>face(placed(p,k*w/2,-d/2,k*Math.PI/2,0))}
}

function danielHouse(s){
  // The Daniel Press was at Worcester House from 1878 to 1903.
  // The front range, court and garden return follow the pre-widening plan.
  const f=plot(s,-73.35,134.62,-71.69,109.62,9.37,8.17,3.09,stone,4.27)
  for(const x of [-10.27,-6.93,-3.65,0,3.65,6.93,10.27]){
    f.sash(x,5.94,1.36,2.11,dress,3)
    if(x)f.sash(x,2.24,1.44,2.25,dress,3)
    f.box(x,7.21,.084,1.82,.17,.29,dress)
  }
  for(const y of [.69,3.96,4.22,7.69])f.box(0,y,0,25.14,.15,.41,dress)
  f.entry(0,1.65,'#394438')
  for(const k of both){
    f.cyl(k*1.35,1.93,1.03,.156,.22,3.72,dress,12)
    for(const y of [.26,3.69])f.box(k*1.35,y,1.03,.59,.26,.59,stone)
    f.stack(k*8.63,-4.75,11.37)
    for(let i=0;i<17;i++)f.box(k*12.27,.44*i+.37,.075,i%2?.61:.39,.39,.29,dress)
  }
  f.box(0,3.97,.7,3.83,.32,1.71,dress)
  f.gable(0,4.13,.68,1.68,.79,3.81,stone,Math.PI/2)
  for(const k of both)f.box(.95*k,4.53,1.51,2.18,.15,.26,dress,0,-k*.395)
  const end=f.side(-1)
  for(const u of [-3,0,3])for(const y of [2.22,5.83])end.sash(u,y,1.41,2.06,dress,3)
  end.box(0,3.99,0,9.46,.23,.38,dress)
  const garden=plot(s,-99.06,123.08,-82.15,123.39,12.21,6.62,3.33,yellow,4.72)
  for(const u of [-6.43,-3.36,0,3.36,6.43]){
    garden.sash(u,5,1.33,1.76)
    if(u)garden.sash(u,1.94,1.49,2.06)
  }
  garden.entry(0,1.32,iron)
  garden.stack(-5.11,-6,10.03)
  for(const [x,z,X,Z] of [[-101,135.04,-83.37,134.63],[-83.37,134.63,-82.76,124.46],[-101,135.04,-99.18,123.06]]){
    const a=(x+X)/2,b=(z+Z)/2,w=Math.hypot(X-x,Z-z)
    const run=face(placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0))
    run.wall(0,0,w,1.22,.43,stone)
    run.box(0,1.27,0,w+.11,.18,.61,dress)
    for(let j=.11;j<w;j+=.224)run.box(j-w/2,1.83,0,.032,1.11,.043,iron)
    for(const y of [1.47,2.19])run.box(0,y,0,w,.066,.067,iron)
    for(const k of both)run.box(k*w/2,1.21,0,.69,2.53,.73,stone)
  }
}

function dispensary(s){
  // Jackson's Oxford Journal, 17 Feb 1894, records the 1887 dispensary.
  // Lost elevations are inferred; the 1980s redevelopment is excluded.
  const f=plot(s,-55.63,110.06,-37.23,111.83,12.48,8.61,3.53,brick)
  for(const y of [.63,3.78,4.22,7.92])f.box(0,y,.05,f.w+.2,.15,.43,dress)
  for(const x of [-7.42,-4.37,4.37,7.42]){
    f.sash(x,2.19,1.62,1.96,stone)
    f.arch(x,3.13,.86,dress)
    f.sash(x,6.16,1.58,2.43)
  }
  for(const k of both){
    f.box(k*2.37,4.39,.19,.45,8.83,.55,brick)
    for(const y of [1.01,3.83,7.91,8.76])f.box(k*2.37,y,.27,.61,.21,.66,dress)
    for(let i=0;i<17;i++)f.box(k*8.92,.53+i*.457,.16,i%2?.52:.76,.35,.31,yellow)
  }
  f.entry(0,1.97,'#2c4742')
  f.sash(0,6.25,3.25,2.03,dress,4)
  f.gable(0,8.57,-2.78,6.22,3.99,5.14,brick,Math.PI/2)
  for(const k of both){
    f.box(k*1.285,10.57,-2.7,4.91,.15,6.54,slate,-k*.999)
    f.box(k*1.285,10.57,.48,5.11,.19,.24,dress,-k*.999)
  }
  f.cyl(0,9.87,.4,.78,.78,.21,dress,24,0,Math.PI/2)
  f.cyl(0,9.87,.54,.58,.58,.19,iron,24,0,Math.PI/2)
  for(let j=-2;j<=2;j++)f.box(0,9.87+j*.19,.66,1.12-.1*Math.abs(j),.064,.07,yellow)
  f.sign('CUTLER BOULTER PROVIDENT DISPENSARY',0,4.37,.38,8.86,.71,'#464536','#f2deaa')
  f.sign('1887',0,8.33,.43,1.37,.54,dress,'#66513b')
  const west=f.side(-1)
  for(const u of [-4.46,-1.5,1.5,4.46]){
    west.sash(u,2.14,1.45,1.96)
    west.arch(u,3.09,.78)
    west.sash(u,6.21,1.37,2.33)
  }
  for(const y of [.63,3.78,4.22,7.92])west.box(0,y,0,12.5,.15,.43,dress)
  for(const k of both)f.stack(k*6.11,-6.1,12.35)
  // The public house on Worcester Street and the shorter adjoining plots.
  const pub=plot(s,-51.89,88.97,-52.69,97.06,11.6,7.42,2.71,'#ad714d')
  pub.box(0,1.64,.14,pub.w,3.57,.28,'#473629')
  for(const k of both){
    pub.sash(k*2.66,1.83,2.41,1.91,'#92714c',4)
    pub.sash(k*2.54,5.59,1.53,1.94)
  }
  pub.entry(0,1.42,'#334238')
  pub.sign('ALES  •  PORTER',0,3.79,.34,pub.w-.51,.56,'#513328','#e9cb88')
  pub.stack(2.94,-5.64,10.11)
  for(const [x,z,w,d,h,col] of [[-50.85,78.8,4.91,12,6.12,'#ac805e'],[-51.39,83.93,4.79,9.51,6.67,brick]]){
    const g=plot(s,x,z,x-.45,z+w,d,h,2.27,col)
    g.entry(-1.13,1.28,iron)
    g.sash(1.09,1.81,1.39,1.72)
    for(const k of both)g.sash(k*1.06,h-1.53,1.29,1.61)
    g.stack(-1.45,-d/2,h+2.49)
  }
}

function wharfOffice(s){
  // Wharfinger's house and office on the Worcester Street edge of the
  // goods yard. The rear and the low hipped roof appear in fig 28.
  const f=plot(s,-72.57,179.53,-72.72,153.99,5.41,6.42,2.04,stone,2.72)
  for(const u of [-11.7,-8.72,-5.79,-2.93,0,2.93,5.79,8.72,11.7]){
    f.sash(u,4.74,1.24,1.63)
    if(Math.abs(u)===8.72)f.entry(u,1.23,'#39473d')
    else f.sash(u,1.83,1.29,1.79)
  }
  const rear=f.side(1)
  for(const k of both)for(const h of [1.78,4.74])rear.sash(k*1.24,h,1.03,1.63)
  for(const k of both)f.stack(k*6.92,-2.7,8.57)
  f.sign('OXFORD CANAL COMPANY',8.72,3.56,.3,5.49,.53,'#40473b','#eed8ad')
  const back=face(placed(f,0,-5.41,Math.PI,0))
  for(let j=-4;j<=4;j++)for(const y of [1.82,4.76])back.sash(j*2.84,y,1.2,1.67)
  const gate=face(placed(s.level(-77,152),-77,152,0,0))
  for(const k of both){
    gate.wall(k*3.82,0,.82,2.29,.82,brick)
    gate.box(k*3.82,2.29,0,1.04,.23,1.04,stone)
    for(let j=0;j<14;j++)gate.box(k*(.13+j*.26),.9,0,.23,1.8,.13,timber)
    for(const y of [.34,1.51])gate.box(k*1.87,y,0,3.57,.13,.19,iron)
  }
  gate.obstacle(0,0,7.23,.2)
}

export function worcester(s){
  danielHouse(s)
  dispensary(s)
  wharfOffice(s)
}
