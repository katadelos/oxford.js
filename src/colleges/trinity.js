import * as T from 'three'
import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'

// Trinity. NLS town plan, EA 1 m heights and oblique Earth views.
// Historic England 1001111: Guilford gates, Fellows' Garden, octagonal
// Durham lawn, Garden Quad before the memorial screen and long east walk.
const ash='#c4ae8a',trim='#dfcda7',grey='#a99576',pane='#394044',slate='#635f5b',oak='#573d2a'
const D=[-1,1],pi=Math.PI,iron='#303837',gold='#bd934e'
function line(s,x,z,X,Z,level=true){
  const a=(x+X)/2,b=(z+Z)/2
  return [placed(level?s.level(a,b):s,a,b,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
}
function glass(f,x,y,w,h,n,arch=false){
  f.box(x,y,.07,w+.28,h+.25,.19,trim)
  f.box(x,y,.178,w,h,.08,pane)
  if(arch){
    f.cyl(x,y+h/2,.182,w/2,w/2,.079,pane,22,0,pi/2)
    for(let j=0;j<11;j++){
      const a=(j+.5)*pi/11
      f.box(x+Math.cos(a)*(w/2+.09),y+h/2+Math.sin(a)*(w/2+.09),.216,.22,w*.178,.24,trim,0,a)
      if(j%2)f.beam(x,y+h/2,.234,x+Math.cos(a)*w/2,y+h/2+Math.sin(a)*w/2,.234,.043,grey)
    }
    f.box(x,y+h/2+w/2+.11,.236,.39,.56,.34,trim)
  }
  f.box(x,y-h/2-.11,.165,w+.47,.17,.43,trim)
  for(let j=1;j<n;j++)f.box(x+w*(j/n-.5),y,.227,.076,h,.079,trim)
  f.box(x,y+h*.041,.232,w,.078,.088,trim)
}
function archway(f,w,h){
  for(const k of D)f.box(k*(w/2+.18),h/2-.25,.17,.42,h+.57,.52,trim)
  for(let j=0;j<15;j++){
    const a=(j+.5)*pi/15
    f.box(Math.cos(a)*(w/2+.16),h+Math.sin(a)*(w/2+.16),.2,.38,w*.136,.54,trim,0,a)
  }
}
function roof(f,w,d,h,r,c=slate){
  f.gable(0,h,0,w,r,d,ash)
  f.box(0,h+r,0,w+.22,.2,.28,grey)
  for(const k of D){
    f.box(0,h+r/2,k*d/4,w+.18,.15,Math.hypot(d/2,r)+.17,c,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.26,.19,.42,trim)
  }
}
function mass(f,w,d,h,gate=null,top=4.32){
  for(const [a,b] of gate===null?[[-w/2,w/2]]:[[-w/2,gate-1.58],[gate+1.58,w/2]]){
    masonry(f,(a+b)/2,h/2-.6,0,b-a,h+1.2,d,ash,0,'ashlar')
    f.block((a+b)/2,0,b-a,d)
    f.box((a+b)/2,.13,0,b-a,1.28,d+.28,grey)
  }
  if(gate!==null){
    f.box(gate,(h+top)/2,0,3.16,h-top,d,ash)
    // The curved soffit continues through the full depth of the passage.
    const vault=new T.Shape()
    vault.moveTo(-1.58,top+.04)
    vault.lineTo(-1.58,top-1.58)
    vault.absarc(0,top-1.58,1.58,pi,0,true)
    vault.lineTo(1.58,top+.04)
    vault.closePath()
    const stonework=new T.Mesh(new T.ExtrudeGeometry(vault,{depth:d,bevelEnabled:false,curveSegments:12}),new T.MeshLambertMaterial({color:ash}))
    stonework.position.set(gate,0,-d/2)
    stonework.receiveShadow=stonework.castShadow=true
    f.add(stonework)
    for(const k of D)archway(placed(f,gate,k*d/2,k===1?0:pi,0),3.16,top-1.58)
  }
}
// The earlier quadrangles have classical sashes. Jackson's Front Quad
// has projecting mullioned bays, tall stacks and alternating gables.
function rooms(f,w,d,h,r,n,type,gate=null){
  mass(f,w,d,h,gate)
  roof(f,w,d,h,r,type==='garden'?'#666872':slate)
  const jac=type==='jackson',small=type==='lodge',classic=type==='garden'
  for(const k of D){
    const a=placed(f,0,k*d/2,k===1?0:pi,0)
    a.box(0,h-.25,0,w,.216,.61,trim)
    if(classic)for(const y of [3.8,7.43,10.06]){
      if(gate===null||y>4.32)a.box(0,y,.085,w,.21,.44,trim)
      else for(const d of D){
        const end=d*w/2,start=gate*k+d*1.78
        a.box((start+end)/2,y,.085,Math.abs(end-start),.21,.44,trim)
      }
    }
    for(let j=0;j<n;j++){
      const b=w/n,x=(j+.5-n/2)*b,door=j%5===1
      const bay=jac&&j%3===0&&k===1
      const q=placed(a,x,bay?.76:0,0,0)
      if(bay){
        a.box(x,h/2,.38,b*.89,h,.84,ash)
        for(const y of [3.68,7.14])a.box(x,y,.4,b*.99,.236,1.14,trim)
      }
      if(gate!==null&&Math.abs(k*gate-x)<2.37)continue
      const width=jac?b*.61:classic?1.1:1.47
      if(door){
        q.box(0,1.26,.088,1.52,2.66,.2,oak)
        q.box(0,2.73,.16,2.05,.22,.44,trim)
        for(const u of D)q.box(u*.82,1.19,.14,.15,2.97,.38,trim)
        q.box(0,.092,.41,1.97,.25,.81,grey)
      }else glass(q,0,1.95,width,1.7,jac?4:2)
      if(!small)glass(q,0,5.48,width,1.86,jac?4:2)
      if(classic)glass(q,0,8.89,1.1,1.49,2)
      if(jac||small){
        const v=bay?b*.91:b*.56,peak=bay?r*.9:r*.63
        q.box(0,h+.21,-.69,v,.67,1.55,ash)
        q.gable(0,h+.51,-.7,1.63,peak,v,ash,pi/2)
        for(const t of D)q.beam(t*v/2,h+.51,.16,0,h+.51+peak,.16,.158,trim)
        glass(q,0,h+.77,v*.4,1.12,2)
        if(bay)q.ball(0,h+.79+peak,.03,.17,.33,.17,trim)
      }
      if(k===1&&j%4===0){
        f.box(x,h+r-.39,0,1.13,3.24,.83,grey)
        f.box(x,h+r+1.23,0,1.33,.25,1.08,trim)
        for(const t of D)f.cyl(x+t*.29,h+r+1.58,0,.137,.163,.54,'#925c47',7)
      }
    }
  }
}
function chapel(m){
  const t=placed(m,0,0,0,0)
  mass(t,6.5,9.92,17.8,0,4.66)
  const nave=placed(m,13.94,0,0,0)
  mass(nave,21.38,9.92,13.18)
  nave.box(0,13.34,0,21.32,.25,9.76,'#78968a')
  for(const k of D){
    const a=placed(nave,0,k*4.96,k===1?0:pi,0)
    for(const y of [3.74,11.66,12.29,13.89])a.box(0,y,.12,21.68,.24,.66,trim)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*5.08
      glass(a,x,7.02,2.59,5.11,3,true)
      for(const y of [5.86,8.28])a.box(x,y,.24,2.57,.067,.063,grey)
      for(let i=-5;i<=5;i++)a.cyl(x+i*.397,13.22,.15,.073,.11,1.21,trim,6)
    }
    for(let j=-2;j<=2;j++){
      const x=j*5.08
      a.box(x,7.6,.18,.59,7.81,.62,trim)
      a.box(x,11.21,.25,.9,.47,.73,trim)
      a.box(x,13.25,.09,.65,1.3,.68,ash)
    }
    const f=placed(t,0,k*4.96,k===1?0:pi,0)
    for(const u of D){
      glass(f,u*.84,7.64,1.17,2.72,2)
      f.box(u*2.67,7.64,.17,.57,8.36,.53,trim)
      f.box(u*2.68,15.23,.18,.69,4.46,.62,trim)
      // Carved corner figures above the parapet
      t.box(u*2.62,18.08,k*4.3,.95,.82,.94,grey)
      t.cyl(u*2.62,19.06,k*4.3,.27,.42,1.38,trim,8)
      t.ball(u*2.62,19.91,k*4.3,.24,.28,.23,trim)
    }
    glass(f,0,14.99,1.64,2.13,2,true)
    for(let j=-5;j<=5;j++)f.box(0,14.97+j*.188,.27,1.56,.091,.18,oak)
    f.cyl(0,11.29,.55,1.04,1.04,.22,trim,20,0,pi/2)
    f.cyl(0,11.29,.69,.843,.843,.13,iron,20,0,pi/2)
    for(let i=0;i<12;i++)f.box(.7*Math.cos(i*pi/6),11.29+.7*Math.sin(i*pi/6),.77,.112,.047,.045,gold,0,i*pi/6)
    f.box(.14,11.44,.798,.053,.75,.044,gold,0,-.7)
  }
  for(const y of [5.31,10.22,12.44,12.74,17.43,17.87])t.box(0,y,0,7.03,.25,10.57,trim)
  t.cyl(0,18.48,0,.43,1.87,1.11,'#799184',8)
  t.cyl(0,19.58,0,.057,.077,1.77,iron)
  t.ball(0,20.36,0,.22,.21,.22,gold)
}
function gate(f){
  for(const k of D){
    const x=k*3.26
    masonry(f,x,1.68,0,1.29,4.68,1.32,ash,0,'ashlar')
    f.block(x,0,1.29,1.32)
    for(const y of [.39,3.78,4.04])f.box(x,y,0,1.65,.24,1.67,trim)
    f.cyl(x,4.37,0,.31,.49,.41,grey)
    f.ball(x,4.96,0,.49,.51,.49,trim)
    const a=placed(f,k*2.53,0,k*pi/2,0)
    for(let j=0;j<13;j++){
      const y=2.81+.59*(j/12)**2
      a.box(k*j*.202,y/2,0,.042,y,.056,iron)
      a.cyl(k*j*.202,y+.11,0,.009,.062,.22,gold,6)
    }
    for(const y of [.19,.46,2.37,2.68])a.box(k*1.22,y,0,2.48,.058,.078,iron)
    for(let j=0;j<7;j++)a.beam(k*j*.35,2.67,0,k*(j+.5)*.35,2.37,0,.042,iron)
  }
}
function wall(s,...pts){
  for(let j=1;j<pts.length;j++){
    const [a,w]=line(s,...pts[j-1],...pts[j])
    masonry(a,0,1.05,0,w+.23,3.64,.51,grey)
    a.box(0,2.88,0,w+.34,.21,.69,trim)
    a.block(0,0,w,.51)
  }
}
function walk(s,w,...pts){
  for(let j=1;j<pts.length;j++){
    const [a,d]=line(s,...pts[j-1],...pts[j],false)
    a.box(0,.056,0,d+.55,.122,w,'#c1af8e')
  }
}
function grass(f,w,d,y=.024){
  f.footprint(0,0,w,d)
  for(let j=0;j<12;j++)f.box((j-5.5)*w/12,y,0,w/12+.009,.127,d,j%2?'#788948':'#728446')
}
export function trinity(s){
  const m=placed(s.level(370,-53),370,-35.9,.406,0)
  const g=placed(s,370,-35.9,.406,0)
  g.footprint(2,-34,49,79)
  chapel(m)
  // Durham Quad and the old library
  rooms(placed(m,-7.63,-15.72,-pi/2,0),23.92,9.03,9.36,3.01,6,'old')
  rooms(placed(m,-12.77,-.23,0,0),19.05,7.07,8.43,3.28,6,'old')
  rooms(placed(m,23.04,-15.86,-pi/2,0),21.8,8.11,7.89,3.28,6,'jackson')
  g.box(7.88,.013,-15.88,22.25,.129,22.32,'#bdaa8e')
  for(const [r,y,c] of [[8.52,.062,trim],[8.12,.102,'#6d8242']])g.cyl(7.9,y,-15.87,r,r,.131,c,8,0,0,pi/8)
  // U-shaped Garden Quad, with a passage through its south range
  rooms(placed(m,3.06,-30.88,0,0),47.86,8.33,10.48,2.71,16,'garden',-3.06)
  rooms(placed(m,-16.78,-53.78,pi/2,0),37.54,8.18,10.53,3.04,13,'garden')
  rooms(placed(m,4.37,-68.19,0,0),34.14,8.73,10.58,3.27,12,'garden')
  g.box(4.32,.017,-49.51,34.19,.126,29.17,'#bca98b')
  // Jackson's lodgings and east range
  rooms(placed(s.level(408,-47),408.42,-47.41,.244,0),20.24,9.77,9.86,4.17,5,'jackson')
  rooms(placed(s.level(440,-18),439.12,-17.37,-1.338,0),51.54,9.52,9.47,4.02,13,'jackson')
  rooms(placed(s.level(420,33),421.57,33.8,.126,0),29.41,6.34,4.57,2.81,8,'lodge')
  for(const x of [417.86,432.61])rooms(placed(s.level(x,28),x,27.6,-pi/2,0),7.75,4.04,5.26,2.3,2,'lodge')
  const lodge=placed(s.level(420,33),421.57,33.8,.126,0)
  for(let i=0;i<30;i++){
    const x=i*.97-14.13
    if(Math.abs(x+9.2)<1.34||Math.abs(x-9.23)<1.25)continue
    lodge.ball(x,4.01,3.36,.72,.54+.21*Math.sin(i),.31,i%3?'#596432':'#697142')
    if(i%4===0)lodge.ball(x+.21,3.07,3.41,.38,.95,.28,'#556633')
  }
  gate(placed(s.level(399,40.6),399,40.6,.127,0))
  wall(s,[395.1,41.1],[388.7,42])
  wall(s,[378.59,2.9],[373,-15.4],[368.17,-29.56])
  wall(s,[402.92,40.1],[407.46,39.53])
  wall(s,[371.6,-15.3],[360.4,-14.5],[355.2,-27.61])
  wall(s,[418.4,-37.76],[429.6,-40.9])
  wall(s,[420,-51.12],[411.4,-80.05],[384.7,-70.91])
  grass(placed(s,404.5,-9.4,.234,0),43.6,48.4)
  grass(placed(s,419,21.15,.137,0),38,24.3,.036)
  grass(placed(s,404,-65,.29,0),23.8,22.8,.041)
  walk(s,5.2,[399,41.6],[383.45,-17.61],[375,-24.31],[370,-35.89])
  walk(s,3.34,[376,-24.8],[422.73,-38.4],[436.1,6.77],[394,16.73])
  walk(s,2.57,[437,7.34],[440.74,26.42],[396,31.96])
  // Yews and perimeter walks. The later library and new quad are absent.
  grass(placed(s,431.45,-102.46,.295,0),124,63)
  grass(placed(s,459.91,-68.83,.318,0),79,34,.033)
  wall(s,[329.55,-99.9],[326.11,-106.99])
  wall(s,[318.92,-105],[368.56,-119.49],[483.86,-152.44],[492.59,-127.64])
  wall(s,[495.02,-120.22],[510.64,-75.8])
  wall(s,[512.13,-71.27],[512.79,-69.87],[436.26,-39.05])
  gate(placed(s.level(511.35,-73.5),511.35,-73.5,-1.248,0))
  gate(placed(s.level(493.84,-123.93),493.84,-123.93,-1.248,0))
  walk(s,3.6,[369.58,-89.53],[493.84,-123.93])
  walk(s,2.63,[368.94,-88.97],[361.28,-113.28],[479.96,-146.84],[488.8,-123.25],[505.27,-75.23],[425.12,-47.25],[414,-87.7])
  walk(s,2.64,[368.96,-89.33],[380.06,-64.78],[412.53,-76.38])
  for(const [x,z,h] of [[394,-17,12.3],[410,-22,8.1],[415,-7,6.6],[402,15,9],[427,10,8.42],[406,29,8.62],[392,35,8.2],[362,-23,9.3],[353,-23,5.79],[396,-91,7.2],[405,-95,9.8],[473,-89,10.2],[482,-84,9.2],[491,-97,11.4],[496,-88,8.7],[505,-81,7.87],[476,-54,9.6],[459,-48,5.82]])tree(s,x,z,h)
  for(let j=0;j<12;j++){
    const x=369+j*9.81,z=-116-j*2.79
    tree(s,x,z,6.77+Math.sin(j)*1.57)
    for(let i=0;i<6;i++)s.ball(x+i*1.58,.63,z-i*.45,1.04,.74,1.17,i%2?'#41542f':'#4c6134')
  }
}
