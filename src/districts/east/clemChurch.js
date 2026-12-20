import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'

// SP 51000 06500. Graveyard, processional walk and return round the
// church from OS 25-inch. Elevations after NHLE 1369413, heights estimated.
export const churchRoads=[
  [[[1778,232],[1775,239],[1770,238],[1740,225],[1716,214],[1702,209],[1680,208],[1675,206],[1673,201],[1673,190]],3.04,false],
  [[[1716,214],[1716,207],[1738,217],[1740,225]],1.63,false],
  [[[1716,207],[1709.6,204.2],[1717.5,186.4],[1710.6,183.4],[1724.7,151.6],[1705,142.8],[1688.5,179.5],[1692.3,181.2],[1690.4,186.5],[1701,190.8],[1702.6,187.2],[1708.4,189.8],[1710.6,183.4]],2.02,false]
]
const stone='#b8ac93',trim='#d2c5aa',shadow='#746758',slate='#525659',glass='#334044',
  oak='#563d2e',iron='#393936',pi=Math.PI,sides=[-1,1],yaw=-.418

// Each arch lies in a local wall plane looking out along +Z.
function arch(p,x,y,r,z,w,col){
  for(let j=0;j<16;j++){
    const t=(j+.5)*pi/16
    p.box(x+r*Math.cos(t),y+r*Math.sin(t),z,w,2*(r+w/2)*Math.tan(pi/32),w,col,0,t)
  }
}
function opening(p,x,y,h,r,n=2,kind='glass'){
  const door=kind==='door',head=y+h-r,shade=door?oak:kind==='bell'?'#292622':glass
  const R=n*r+(n-1)*.095
  if(n>1){
    p.cyl(x,head,.038,R,R,.1,shadow,32,0,pi/2)
    arch(p,x,head,R+.116,.112,.204,trim)
    for(const k of sides)p.box(x+k*(R+.116),(y+head)/2,.12,.2,head-y,.2,trim)
  }
  for(let j=0;j<n;j++){
    const u=x+(2*j+1-n)*(r+.095)
    p.box(u,(y+head)/2,.129,2*r,head-y,.124,shade)
    p.cyl(u,head,.129,r,r,.124,shade,24,0,pi/2)
    arch(p,u,head,r+.067,.208,.134,stone)
    for(const k of sides){
      p.cyl(u+k*(r+.074),(y+head)/2,.199,.085,.085,head-y,trim,9)
      p.box(u+k*(r+.074),head,.202,.224,.149,.234,trim)
    }
    if(kind==='bell'){
      for(let v=y+.14;v<head+r;v+=.2)
        p.box(u,v,.218,2*Math.sqrt(r*r-Math.max(0,v-head)**2),.096,.125,oak,0,0,.49)
    }else if(door){
      for(let m=-5;m<=5;m++){
        const a=m*r/6,H=head-y+Math.sqrt(r*r-a*a)
        p.box(u+a,y+H/2,.202,.017,H,.027,'#332921')
      }
      for(const v of [.46,1.72])p.box(u,y+v,.226,1.86*r,.069,.037,iron)
      for(const a of [.235,.41]){
        arch(p,u,head,r+a,.23+a*.29,.187,trim)
        for(const k of sides)p.cyl(u+k*(r+a),(head+y)/2,.23+a*.29,.098,.098,head-y,trim,12)
      }
    }else{
      p.box(u,y+h/2,.21,.042,h,.044,shadow)
      for(let v=y+.55;v<head;v+=.55)p.box(u,v,.212,2*r,.037,.043,iron)
    }
  }
  p.box(x,y-.064,.151,2*R+.54,.156,.366,trim)
}

function church(s){
  const p=placed(s.level(1706.6,166),1706.6,166,yaw,0)
  function body(x,z,w,d,h){
    masonry(p,x,h/2-.55,z,w,h+1.1,d,stone,0,'ashlar')
    p.box(x,.24,z,w+.19,.49,d+.19,shadow)
    p.box(x,.55,z,w+.27,.14,d+.27,trim)
    p.box(x,h,z,w+.31,.2,d+.31,trim)
    p.block(x,z,w,d)
  }
  body(0,0,16.84,35.5,7.56)
  body(0,0,9.28,35.5,9.22)
  body(0,-18.29,6.15,1.12,8.98)
  for(const k of sides){
    p.box(k*6.51,8.16,0,4.28,.143,35.34,slate,0,-k*.396)
    p.box(k*2.36,10.35,0,5.36,.154,35.56,slate,0,-k*.475)
    const side=placed(p,k*8.42,0,k*pi/2,0)
    side.box(0,6.99,0,35.5,.17,.25,trim)
    for(let j=0;j<48;j++)side.box((j-23.5)*.74,6.8,.118,.192,.284,.23,stone)
    for(let j=0;j<6;j++){
      const x=k*(j-2.5)*35.5/6,entry=j===0||j===5&&k===1
      if(entry)opening(side,x,.26,2.59,.76,1,'door')
      opening(side,x,entry?3.54:1.52,entry?2.05:4.07,.562)
    }
    const end=placed(p,0,k*17.75,k===1?0:pi,0)
    end.gable(0,9.2,0,.24,2.42,9.64,stone,pi/2)
    for(const t of sides){
      end.beam(t*4.8,9.22,.09,0,11.7,.09,.21,trim)
      opening(end,t*6.45,1.7,4,.694,1)
    }
  }
  p.box(0,11.59,0,.259,.183,35.66,shadow)
  opening(placed(p,0,-18.85,pi,0),0,2,5.22,.962)
  // Offset of the porch from the nave centre follows the mapped projection.
  body(-1.39,18.7,7.04,7.12,17.53)
  const tower=placed(p,-1.39,18.7,0,0)
  for(const x of sides)for(const z of sides)
    tower.box(x*3.3,8.55,z*3.34,.79,17.69,.79,trim)
  for(const y of [5.18,11.72,16.61,17.57])
    tower.box(0,y,0,7.66,.21,7.7,trim)
  for(let i=0;i<4;i++){
    const f=placed(tower,0,0,i*pi/2,0),face=placed(f,0,3.56,0,0)
    opening(face,0,12.59,2.86,.614,i%2?1:3,'bell')
    for(let j=-5;j<=5;j++)face.box(j*.589,16.38,.145,.178,.34,.29,trim)
    if(!i){
      opening(face,0,.74,3.55,1.12,1,'door')
      opening(face,0,6.38,3.91,.72)
      for(let j=0;j<5;j++)face.box(0,j*.151-.09,1.07-j*.18,4.17-j*.154,.48,2.02-j*.35,stone)
    }
  }
}

export function clemChurch(s){
  church(s)
  function wall(line,h){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],d=Math.hypot(x-a,z-b)
      const f=placed(s,a,b,Math.atan2(b-z,x-a),0)
      f.box(d/2,h/2-.28,0,d+.12,h+.56,.362,stone)
      f.box(d/2,h,0,d+.13,.123,.453,trim)
      f.obstacle(d/2,0,d,.38)
    }
  }
  wall([[1773.8,235.2],[1797.7,177.6],[1693.7,129.3],[1666.6,187],[1665,196],[1668,205],[1677,213],[1701,215],[1766,245],[1771.2,240.9]],1.22)
  wall([[1666.6,187],[1708.1,203.8]],.84)
  wall([[1711.4,202.8],[1774,231.4]],.84)
  for(const [a,b,angle,r] of [[1772.52,238.04,1.145,3.13],[1709.62,203.31,yaw,1.8]]){
    const p=placed(s,a,b,angle,0)
    for(const k of sides){
      p.box(k*r,.87,0,.7,2.62,.7,stone)
      p.box(k*r,2.18,0,.86,.189,.86,trim)
      p.ball(k*r,2.48,0,.237,.237,.237,trim)
      p.obstacle(k*r,0,.72,.72)
      const g=placed(p,k*(r-.32),0,-k*pi/2,0)
      for(const y of [.28,1.48])g.box(k*(r-.4)/2,y,0,r-.4,.083,.072,iron)
      for(let j=0;j<14;j++)g.cyl(k*j*(r-.4)/13,.93,0,.024,.024,1.67,iron,6)
    }
  }
  // Individual monuments are representative, with the perimeter walks clear.
  const q=placed(s,1706.6,166,yaw,0)
  for(let i=0;i<22;i++)for(let j=0;j<20;j++){
    const x=15+i*3.46,z=-21.2+j*2.34,t=(i*47+j*13+i*j*7)%37
    if(t<11||x>81||z>16&&x<23)continue
    const h=.77+t*.021,col=[stone,trim,'#908c80','#ada596'][t%4]
    q.box(x,.087,z,.94,.23,.482,col)
    if(t%7===0){
      q.box(x,h*.61,z,.157,h*1.24,.19,col)
      q.box(x,h*.94,z,.82,.164,.19,col)
    }else{
      q.box(x,h/2,z,.68,h,.194,col)
      q.cyl(x,h,z,.34,.34,.188,col,16,0,pi/2)
    }
    q.obstacle(x,z,.72,.21)
  }
  for(const [a,b] of [[1671,196],[1672,208],[1684,209],[1695,210],[1708,213],[1719,220],[1722,207],
    [1731,210],[1732,225],[1742,228],[1743,216],[1752,232],[1756,222],[1764,237],[1765,227]])
    tree(s,a,b,9+4*Math.sin(a))
}
