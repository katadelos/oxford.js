import {run,sides,face,pi,groundLevel,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {dryWall} from './duckWalls.js'
import {path,parcel,clay} from '../../landscape/cover.js'

const bed=material('rubble','#b1a48a'),cap=material('rubble','#c2b699')
const gate='#725941',post='#584332',scuff={...clay,priority:24,colour:'#a38d6b'}

// Long runs follow the bank between successive terrain samples.
// POX0164348 shows thin beds with a high course of upright stones.
// Use the close racked finish at gateways and by the school.
function bank(points,h){
  for(let i=1;i<points.length;i++){
    const s=run(...points[i-1],...points[i])
    s.obstacle(0,0,s.w,.442)
    const n=Math.ceil(s.w/3.5),w=s.w/n
    let y=groundLevel(s,-s.w/2,0)
    for(let j=0;j<n;j++){
      const x=(j+.5)*w-s.w/2,Y=groundLevel(s,x+w/2,0)
      const a=Math.atan2(Y-y,w),l=Math.hypot(w,Y-y)+.036,m=(Y+y)/2+h
      s.box(x,m-h/2-.37,0,l,h+.424,.451,bed,0,a)
      s.box(x,m-.247,0,l,.092,.475,cap,0,a)
      s.box(x,m-.086,0,l,.211,.38,cap,0,a)
      y=Y
    }
  }
}

// Five-bar gate caught back beside its hedge. The foot of the diagonal
// bears on the heel stile. Both posts stay out of the full cart opening.
export function gateSet(a,b,A,B,side=1){
  const s=run(a,b,A,B)
  const heel=-s.w/2,length=s.w-.16
  for(const k of sides){
    const x=k*s.w/2,y=groundLevel(s,x,0)
    s.box(x,y+.441,0,.19,1.868,.19,post)
    s.gable(x,y+1.375,0,.197,.077,.199,gate)
    s.obstacle(x,0,.199,.199)
    for(const h of [.282,1.025])s.box(x,y+h,0,.207,.071,.204,iron)
  }
  const f=face(s,heel,0,-side*pi/2),y=groundLevel(s,heel,0)
  const slope=Math.atan2(groundLevel(f,length,0)-y,length)
  for(let j=0;j<5;j++)f.box(length/2,y+.237+j*.21+length/2*slope,0,length,j===4?.106:.068,.046,gate,0,slope)
  for(const x of [.158,length*.52,length-.09]){
    f.box(x,y+.652+x*slope,0,.091,1.06,.093,gate)
    for(const v of [.242,1.064])f.cyl(x,y+v+x*slope,.053,.021,.021,.026,iron,6,0,pi/2)
  }
  f.beam(.191,y+.279,.031,length-.104,y+1.045+length*slope,.031,.069,gate)
  f.obstacle(length/2,0,length,.103)
  path([s.survey(0,-2.87),s.survey(0,2.67)],s.w-.55,scuff)
}

// Footpath gaps stay clear beside the stile. The short step crosses
// the fixed rails at the side of the opening.
export function stile(a,b,A,B){
  const f=run(a,b,A,B)
  for(const x of [-1.571,-.774,.774]){
    const y=groundLevel(f,x,0)
    f.box(x,y+.462,0,.143,x< -1?1.912:1.603,.141,post)
    f.obstacle(x,0,.147,.147)
  }
  for(const y of [.276,.66,1.028])f.box(-1.17,y,0,.894,.109,.083,gate)
  for(const k of sides){
    f.box(-1.179,.189,k*.506,.222,.458,.142,post)
    f.box(-1.179,.423,k*.327,.372,.081,.663,gate)
  }
  f.obstacle(-1.17,0,.88,.902)
  path([f.survey(-.25,-1.31),f.survey(-.19,1.29)],2.47,scuff)
}

export function curbridgeWalls(){
  // 76, 51 and 36. Keep the wells, the two early turns into the fold,
  // and the long slanting path beside the inn free of coping and piers.
  bank([[-18001.71,-1859],[-18011.8,-1835],[-18015.4,-1803],[-18018,-1774],[-18019.7,-1764]],.973)
  dryWall([[-18019.7,-1764],[-18020.33,-1759]],1.07)
  dryWall([[-18021.17,-1755],[-18022.7,-1740]],1.08)
  dryWall([[-17988.96,-1861.4],[-17996.56,-1840],[-17997.6,-1834.2]],.944)
  dryWall([[-18000,-1828.5],[-18002.26,-1817.03],[-18003.33,-1793.7]],.942)
  gateSet(-18003.33,-1793.7,-18003.5,-1788.8,-1)
  dryWall([[-18003.5,-1788.8],[-18004.35,-1778.6],[-18004.2,-1767.2]],.956)
  // Leave the mouth of the west lane open between the two returns.
  bank([[-18050.8,-1658],[-18067.1,-1626],[-18082.55,-1597.66]],.986)
  bank([[-18085.55,-1592.33],[-18098.5,-1570]],.986)
  bank([[-18031,-1663],[-18050.7,-1624.1],[-18067.93,-1591.26]],.84)
  gateSet(-18067.93,-1591.26,-18072.11,-1587.98,1)
  bank([[-18072.11,-1587.98],[-18085,-1566],[-18090,-1550.5]],.84)
  // St John stands behind an existing boundary. The next opening is
  // the mouth of the narrow court behind Church Row, before the school.
  bank([[-17919,-2295.7],[-17892,-2276.6],[-17866.93,-2256.72]],1.07)
  dryWall([[-17866,-2240.1],[-17856.43,-2233],[-17839.67,-2220.31]],.892)
  bank([[-17819,-2207],[-17809.33,-2196.18]],.922)
  bank([[-17778.91,-2170.27],[-17757.3,-2156.011],[-17729.2,-2143.41],[-17702.22,-2130]],1.05)
  bank([[-17701,-2129.5],[-17689.77,-2124.19]],.88)
  // Set the field return back from the triangular apron at Charity Farm.
  bank([[-17694.3,-2141.11],[-17662,-2126.14],[-17650.61,-2121.37]],1.017)
  dryWall([[-17650.61,-2121.37],[-17638,-2134.33],[-17636,-2142.7]],1.016)
  bank([[-17609.63,-2102.51],[-17593.6,-2095.6],[-17564.79,-2080.76],[-17556.19,-2080.65]],1.03)
  bank([[-17542.95,-2085],[-17528.29,-2095.89],[-17512.3,-2115.93]],1.03)
  bank([[-17509.924,-2051.83],[-17537.95,-2065.85],[-17545.53,-2068]],.91)
  bank([[-17516.1,-2040.18],[-17556.72,-2062.5],[-17577.31,-2058.27]],.94)
  bank([[-17583,-2053.81],[-17600.69,-2018.68],[-17615.34,-1989.1]],.949)
  bank([[-17604.26,-2065.48],[-17609,-2044.29],[-17610.6,-2032.83]],.937)
  bank([[-17613,-2023.45],[-17627,-1995]],.961)
  parcel([[-17614,-2024],[-17604,-2032],[-17602,-2026],[-17614,-2020]],scuff)
  stile(-17883.84,-1805,-17878.84,-1804)
  stile(-17961,-2071,-17956,-2068)
}
