import {recordFlag} from '../../survey/streetProfile.js'
import {facade,facingDepth} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {world,angle} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {queensCollege} from '../../colleges/queensCollege.js'

export const highNorthViews=[
  ['The Queen’s College',792.1,242.91,3,1.69,18],
  ['Queen’s Front Quad',792.95,218.12,3.5,1.72,17],
  ['Queen’s Lane',828.15,230.3,4,1.73,10],
  ['High Street Post Office',827.31,243.49,42,1.67,13],
  ['St Edmund Hall',830.33,192,78,1.68,12],
  ['St Peter-in-the-East',831.71,166,16,1.68,18],
  ['Dee’s Passage',897.6,257.18,340,1.69,16],
  ['Queen’s from above',865,296,331,83,-41]
]
export const highNorthRoads=[
  [[[827.5,245.2],[827.5,236.1],[828.53,226.35],[830.66,206.73],[833.35,184.71],[833.83,178.95],[831.78,161.4],[831.33,156.25],[832.61,150.04],[831.55,143.4],[829.89,135.6],[827.25,131.83],[824.4,121.1]],4.66,true],
  [[[824.4,121.1],[807.51,121.23],[783.44,121.17],[762.5,122],[740.1,118.08],[719.41,114.05],[701.2,108.45]],3.27,true],
  [[[791.94,239.06],[792.69,230.4],[793.19,219.62],[795.86,179.48],[796.9,156.2],[797.28,143.56]],2.17,false],
  [[[832.56,194.16],[847.82,197.97],[868.11,199.53]],1.84,false],
  [[[833.83,178.95],[841.32,177.91],[847.65,164.4],[851.42,152.15]],1.61,false],
  [[[841.32,177.91],[853.8,163.26],[867.01,149.7],[875.32,143.12],[873.89,129.23],[871.76,124.61],[866.96,123.82],[844.94,126.98],[843.77,134.76]],1.28,false]
]

const pi=Math.PI,both=[-1,1]
const ash='#bfad8d',stone='#d6c5a5',trim='#e1d6bd',old='#a9977a',brick='#965f48',roof='#5c5954'
const oak='#553929',dark='#342e27',pane='#39474d',gilt='#d5b577',red='#71362d',green='#294439'
function line(a,b,A,B){
  const w=Math.hypot(A-a,B-b)
  return {...site(w/2,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a)),w}
}
function wall(a,b,A,B,h){
  const {box,w,obstacle}=line(a,b,A,B)
  box(w/2,h/2-.38,0,w+.18,h+.76,.53,old)
  box(w/2,h,0,w+.19,.23,.71,stone)
  obstacle(w/2,0,w,.57)
}
function sash(s,x,y,z,w,h,n=2,col=trim){
  const depth=z===0?s.cut?.(x-s.w/2,y,w,h):undefined
  framedSash(s.box,x,y,z,w,h,pane,col,col,n,h>2.08?4:2,1,depth)
}
function bay(s,x,y,w,h,z=.55){
  s.box(x,y,z*.5,w,h+.25,z,ash)
  for(const k of both){
    s.box(x+k*w*.5,y,z*.56,.07,h,z*.73,pane)
    s.box(x,y+k*(h/2+.14),z*.57,w+.32,.15,z+.4,stone)
  }
  sash(s,x,y,z,w-.13,h,4)
}
function gable(s,x,eave,z,w,h,c){
  s.gable(x,eave,z-1.71,3.82,h,w,c,pi/2)
  const L=Math.hypot(w/2,h)
  for(const k of both){
    s.box(x+k*w/4,eave+h/2,z-1.7,L+.17,.134,3.91,roof,0,-k*Math.atan2(2*h,w))
    s.beam(x+k*w/2,eave,z+.26,x,eave+h,z+.26,.174,stone)
  }
}
function pitched(s,d,h,r,c,slate=roof){
  for(const k of both){
    s.gable(s.w/2+k*(s.w/2-.12),h,-d/2,.24,r,d,c)
    s.box(s.w/2,h+r/2,(k-2)*d/4,s.w+.085,.17,Math.hypot(d/2,r)+.24,slate,0,0,k*Math.atan2(2*r,d))
  }
}
function shell(s,d,h,r,c,slate){
  s.box(s.w/2,h/2-.52,-(d+facingDepth)/2,s.w,h+1.04,d-facingDepth,c)
  s.cut=facade(placed(s,s.w/2,0,0,0),s.w,h,-1.04,c)
  s.block(s.w/2,-d/2,s.w,d)
  pitched(s,d,h,r,c,slate)
}
function stack(s,x,d,y,c){
  s.box(x,y-.33,-d,.74,2.94,1.25,c)
  s.box(x,y+1.19,-d,.91,.19,1.36,stone)
  for(const k of both)s.cyl(x,y+1.58,-d+k*.35,.155,.197,.68,brick,8)
}
function passage(s,x,d,h,r,spring,rise){
  const crown=spring+rise
  s.box(s.w/2,(h+crown)/2,-d/2,s.w,h-crown,d,ash)
  for(const k of both){
    const w=(k<0?x:s.w-x)-r,u=x+k*(r+w/2)
    s.box(u,crown/2-.48,-d/2,w,crown+.96,d,ash)
    s.block(u,-d/2,w,d)
    s.box(x+k*r,spring/2-.27,0,.3,spring+.54,.47,stone)
    for(let i=0;i<8;i++){
      const a=pi*i/16,b=a+pi/16,v=x+k*r*Math.cos(a),V=x+k*r*Math.cos(b)
      const y=spring+rise*Math.sin(a),Y=spring+rise*Math.sin(b)
      s.box((v+V)/2,(crown+(y+Y)/2)/2,-d/2,Math.abs(v-V)+.009,crown-(y+Y)/2+.012,d,ash)
      for(const z of [0,-d])s.beam(v,y,z,V,Y,z,.19,trim)
    }
  }
}
function range(a,b,A,B,d,h,r,n,levels=2,c=ash){
  const s=line(a,b,A,B)
  shell(s,d,h,r,c)
  const back=placed(s,s.w,-d,pi,0)
  for(const f of [s,back]){
    f.box(s.w/2,h-.16,.047,s.w,.21,.31,stone)
    f.box(s.w/2,.57,.057,s.w,.18,.28,old)
    for(let i=0;i<n;i++){
      const x=s.w*(i+.5)/n
      for(let j=0;j<levels;j++){
        const y=h*(j+.55)/levels
        if(j===0&&i===1)f.box(x,1.21,.074,1.19,2.63,.2,oak)
        else sash(f,x,y,0,Math.min(1.72,s.w/n*.51),Math.min(2.21,h/levels*.53),2,stone)
      }
    }
  }
  for(let i=2;i<n;i+=4)stack(s,s.w*i/n,d*.49,h+r,old)
  return s
}
function yard(ground,x,z,bearing,w,d){
  const [u,v]=world(x,z)
  ground.box(u,.019,v,w,.084,d,'#ae997e',-angle-bearing)
  ground.box(u,.066,v,w-4.95,.084,d-4.95,'#707d47',-angle-bearing)
}

// West of Queen's. The Warden's 1876–7 refacing has six first-floor
// windows. The garden gate separates No. 32 from the bookshop at 33.
function allSoulsEast(ground){
  const s=line(690.52,225.92,715.5,223.91)
  shell(s,12.72,10.98,1.62,stone)
  for(let y of [.64,1.57,6.1,10.53,10.88])s.box(s.w/2,y,.083,s.w,.24,.49,trim)
  for(let y=2;y<5.93;y+=.53)s.box(s.w/2,y,.028,s.w,.032,.1,old)
  for(let i=0;i<6;i++){
    const x=2.18+i*3.95
    sash(s,x,8.26,0,1.75,2.94,3,trim)
    if(i===3){
      s.box(x,3.42,.195,2.29,4.4,.27,oak)
      s.box(x,5.64,.44,3.11,.33,.93,trim)
      for(let j=0;j<6;j++)s.box(x,.113+j*.21,1.65-j*.259,3.09,.23,.4,old)
      s.obstacle(x,1,3.07,1.7)
    }else{
      sash(s,x,3.82,0,1.74,3.29,3,stone)
      s.box(x,.64,.24,1.26,.63,.09,dark)
    }
    if(i%2===0)stack(s,x,7.19,12.28,ash)
  }
  const gate=line(715.5,223.91,727.5,222.47)
  gate.box(gate.w/2,1.34,0,gate.w,3.93,.61,ash)
  gate.box(gate.w/2,3.32,0,gate.w,.24,.75,trim)
  gate.box(5.2,1.77,.31,3.14,4.29,.19,oak)
  gate.obstacle(gate.w/2,0,gate.w,.6)
  for(const u of [3.54,6.86]){
    gate.box(u,1.76,.17,.62,4.53,.98,stone)
    gate.ball(u,4.23,.16,.33,.4,.33,trim)
  }
  range(721.8,205.69,713.59,163.11,6.59,7.14,2.37,10)
  range(716.22,167.38,686.4,172.53,7.46,7.12,2.41,8)
  range(692.07,183.17,714.95,178.69,6.01,7.4,1.97,6)
  range(693.19,166.24,699.19,165.33,5.37,4.63,1.49,2,1)
  range(700.57,149.47,704.14,165.93,7.65,7.79,2.49,4)
  range(719.61,153.92,721.11,132.02,5.93,7.43,1.58,5)
  range(703.06,132.02,708.87,132.08,9.41,5.91,1.84,2)
  range(704.44,139.86,714.25,139.95,4.66,5.24,1.98,2)
  for(const [a,b,A,B] of [[682.73,149.45,701.09,148.65],[701.09,148.65,703.49,115.01],
    [703.49,115.01,759.97,125.31],[759.97,125.31,766.87,125.32],[710.4,158.92,740.42,152.25],
    [740.42,152.25,765.73,157.57],[728.77,154.32,733.18,207.92],[729.22,210.13,725.55,188.92],
    [729.99,182.69,749.68,183.93],[749.68,183.93,756.84,193.41],[756.84,193.41,756.95,217.8]])
    wall(a,b,A,B,3.24)
  range(725.16,189.33,727.2,206.55,6.66,6.42,2.04,4)
  for(const [x,z,h] of [[719.28,214.72,14.6],[732.18,130.93,13.64],[754.58,178.8,11.82],[732.16,168,8.21]])
    tree(ground,...world(x,z),h)
}

function backQuad(ground){
  // The northernmost ranges turn independently along the lane.
  range(766.96,125.29,765.43,159.46,11.59,13.54,2.39,8,2,stone)
  range(765.43,159.46,763.04,177.67,12.35,13.91,2.13,4,3,stone)
  const north=range(780.48,129.91,814.15,130.97,5.35,10.7,2.39,9,3)
  // OS east plate, Queen’s Lane. The inner elevation is the return
  // of the same east range. The lane wall splays out to the south.
  const east=range(830.37,165.78,824.24,124.04,12.38,11.49,3.01,10,3,stone)
  for(const [s,n,h] of [[north,9,10.7],[east,10,11.49]]){
    for(let i=0;i<n;i++){
      const x=(i+.5)*s.w/n
      gable(s,x,h-.19,.11,1.72,1.64,stone)
      sash(s,x,h+.23,.31,.98,.9)
    }
  }
  for(const [a,b,A,B,n] of [[779.31,157.32,795.49,158.08,4],[798.46,158.25,815.71,159.03,4]]){
    const f=range(A,B,a,b,6.56,10.6,2.43,n,3)
    for(let i=0;i<n;i++)gable(f,(i+.5)*f.w/n,10.35,0,1.87,1.66,stone)
  }
  yard(ground,795.79,144.31,.035,35.67,26.77)
}

function stEdmund(ground){
  // Hall range and the small pedimented gate with the oriel on its right,
  // as in the early Queen’s Lane drawing reproduced by the Victorian Web.
  const s=line(843.98,180.14,836.04,211.98),d=7.73,g=16.38
  passage(s,g,d,10.35,1.07,2.51,.58)
  pitched(s,d,10.35,3.23,ash)
  for(const y of [.57,6.16,10.24])s.box(s.w/2,y,.04,s.w,.16,.37,stone)
  for(const x of [1.91,5.55,9.56,13.38,18.66,21.42,25.46,29.99]){
    sash(s,x,8.21,0,1.82,1.76,3)
    if(x<10)sash(s,x,3.74,0,1.67,3.94,3,stone)
    else{
      sash(s,x,4.49,0,1.76,1.74,3,stone)
      sash(s,x,1.96,0,1.21,1.34,2)
    }
  }
  for(let i=0;i<7;i++){
    const x=s.w*(i+.5)/7
    gable(s,x,10.26,.07,2.72,2.54,ash)
    sash(s,x,11.01,.28,1.43,1.21,3)
    if(i%2===0)stack(s,x,4.4,13.41,old)
  }
  s.gable(g,3.69,.07,.57,1.29,3.61,ash,pi/2)
  for(const k of both){
    s.beam(g+1.87*k,3.69,.36,g,5.11,.36,.16,trim)
    s.box(g+1.37*k,1.74,.15,.36,3.81,.39,stone)
    s.box(g+1.37*k,2.42,.2,.57,.21,.55,trim)
  }
  s.box(g,3.52,.21,3.39,.27,.39,trim)
  s.ball(g,4.15,.43,.27,.39,.17,red)
  s.box(g,4.21,.62,.49,.081,.063,gilt)
  s.box(g,4.15,.62,.081,.46,.063,gilt)
  bay(s,20.86,5.28,2.74,2.37,.93)
  const north=range(848.76,186.69,883.42,187.72,6.93,7.13,3.22,9,2)
  for(let i=0;i<6;i++){
    const x=(i+.5)*north.w/6
    gable(north,x,7.04,0,2.86,2.13,ash)
    sash(north,x,7.9,.2,1.31,1.21)
  }
  range(881.23,207.51,843.29,200.74,5.94,7.62,2.51,9)
  const chapel=range(883.27,187.79,880.99,207.45,5.67,8.52,2.03,5,2)
  range(888.23,199.28,898.93,201.12,7.57,7.93,2.67,3,1)
  for(const k of both)chapel.cyl(6.72+1.31*k,1.97,.39,.23,.27,4.18,stone,10)
  chapel.gable(6.72,4.01,.36,.98,1.22,3.85,stone,pi/2)
  yard(ground,864.46,195.46,.09,36.45,16.56)
  // Vicarage garden wall, before the 1960s and 1970s college additions.
  wall(829.33,117.71,868.87,116.93,2.15)
  wall(868.87,116.93,889.35,122.37,2.15)
  wall(889.35,122.37,879.97,180.78,2.27)
  wall(895.5,195.61,933.84,200.16,2.41)
  wall(837.88,179.58,842.83,179.91,2.55)
  wall(835.17,149.02,837.88,176.09,2.55)
  for(const z of [176.12,179.56]){
    const f=site(0,0,837.9,z)
    f.box(0,1.42,0,.79,3.72,.77,ash)
    f.ball(0,3.51,0,.34,.35,.34,old)
  }
  stPeter(ground)
}
function gothic(s,x,y,z,w,h,n){
  s.box(x,y+h/2,z+.06,w,h,.15,pane)
  s.gable(x,y+h,z+.06,.15,w*.51,w,pane,pi/2)
  for(const k of both){
    s.box(x+k*w/2,y+h/2,z+.16,.168,h,.24,stone)
    s.beam(x+k*w*.5,y+h,z+.17,x,y+h+.51*w,z+.17,.172,stone)
  }
  for(let j=1;j<n;j++){
    const u=j/n-.5,H=h+w*(.5-Math.abs(u))
    s.box(x+u*w,y+H/2,z+.16,.108,H,.099,stone)
  }
  s.box(x,y-.08,z+.17,w+.48,.24,.36,stone)
}
function stPeter(ground){
  const s=line(837.61,149.56,873.29,140.28)
  shell(s,11.51,9.17,2.07,old,'#89898a')
  s.box(s.w/2,9.34,.08,s.w,.67,.32,ash)
  for(const [x,w,n] of [[3.19,1.29,2],[15.56,1.15,2],[20.12,2.61,3],[27.73,2.01,3],[34.08,1.05,1]])
    gothic(s,x,3.15,0,w,3.16,n)
  for(const x of [6.37,24.34,31.66]){
    s.box(x,3.74,.31,.88,8.72,.81,ash)
    s.box(x,7.82,.39,.99,.26,.92,stone)
  }
  const west=placed(s,0,-5.76,-pi/2,0)
  gothic(west,0,2.71,0,4.31,4.16,4)
  for(const k of both)west.box(k*3.62,4.35,.31,.79,9.47,.91,ash)
  const porch=line(846.52,150.87,851.02,149.77)
  shell(porch,4.18,5.08,.87,ash)
  porch.box(2.24,1.61,.17,1.93,3.46,.29,oak)
  sash(porch,2.24,4.14,0,1.52,.89,3)
  const tower=site(0,0,838.96,138.29,-.253)
  tower.box(0,10.03,0,6.31,21.61,6.25,ash)
  tower.block(0,0,6.31,6.25)
  for(let y of [10.77,19.54,20.87])tower.box(0,y,0,6.59,.24,6.56,stone)
  for(let j=0;j<4;j++){
    const f=placed(tower,0,0,j*pi/2,0)
    gothic(f,0,14.8,3.16,1.58,2.97,2)
    for(let x=-2.65;x<3;x+=.49)f.box(x,20.21,3.14,.34,.34,.08,old,0,.785)
  }
  // Positions within the churchyard are interpretive.
  for(const [x,z,h] of [[857,175,9],[876,161,8],[841,158,5],[878,150,10],[880,177,12],[907,181,11],[917,165,10],[925,124,8]])
    tree(ground,...world(x,z),h)
  for(const [x,z] of [[861,157],[868,152],[871,162],[865,159],[871,170],[853,171],[861,169],[846,156]]){
    const m=site(0,0,x,z,-.13)
    m.box(0,.44,0,.77,1.15,.19,old)
    m.cyl(0,.95,0,.38,.38,.18,old,16,0,pi/2)
    m.box(0,.03,.72,.91,.19,1.83,ash)
  }
}

// Oxford History's north-side addresses, Salter's frontage widths fitted to
// the 25-inch plot group boundaries, the 1834 engraving and Jackson's Oxford
// Journal, November 1899. Colours, shop lettering and stock are interpretive.
// The modern Coffee House, Minty replacement, Besse Building, Masonic Hall
// and rebuilt Longwall corner do not describe this street in 1897.
const ink='#283337',blue='#284856',brown='#704530',plaster='#d6c9b4'
// Address, width weight, depth, eaves, bays, upper floors, plaster, joinery,
// fascia, display, roof and projecting-light arrangement.
const westShops=[
  [33,6.37,13.9,9.32,2,2,'#d6d2c7',green,'JAMES THORNTON','books'],
  [34,7.32,13.71,12.21,3,3,'#b9b49c',ink,'H. W. TAUNT & CO.','photos'],
  [35,6.76,14.35,11.46,2,3,'#cda997',brown,'J. PEATTIE','paint','bow'],
  [37,4.47,15.16,6.64,1,1,plaster,ink,'JOHN ROGERS','clocks','pair'],
  [38,4.37,15.41,6.64,1,1,plaster,green,'J. MITCHELL & CO.','wine','pair']
]
const postOffice=[
  [39,4.26,9.24,8.87,2,2,'#d9d3bf',red,'HIGH STREET POST OFFICE','post'],
  [40,4.28,9.24,8.87,2,2,'#d9d3bf',green,'','shut'],
  [41,6.45,9.24,8.87,3,2,'#d9d3bf',brown,'M. C. BICKMORE','antiques']
]
const linkLodgings=[
  [42,4.14,16.53,9.01,1,2,plaster,green,'J. H. HILL','chemist','gable'],
  [0,1.17,13.21,9.01,0,2,plaster],
  [43,5.23,13.21,9.01,1,2,plaster,red,'E. BEESLEY','paper','gable']
]
const minty=[
  [44,5.27,17.67,10.56,2,2,ash,blue,'N. E. MINTY','chair'],
  [45,5.04,19.01,11.43,2,3,stone,blue,'CABINET MAKER','chair'],
  [46,7.49,14.28,11.62,3,3,'#c3bca8',ink,'','shut'],
  [47,2.01,11.93,11.62,1,3,'#c3bca8',oak,'','lodgings'],
  [48,9.52,12.16,12.01,4,3,plaster,oak,'','house']
]
// The two breaks in this row led to the Coach & Horses and the
// Lighthorseman court. No. 49A lay behind No. 49.
const oldHouses=[
  [49,3.92,14.03,9.37,2,2,plaster,green,'J. GODDARD','antiques','low'],
  [0,1.52,10.83,9.37,0,2,plaster],
  [50,3.58,11.16,9.49,1,2,'#cbb9a0',red,'F. W. JEFFS','barber','low'],
  [51,4.61,10.12,9.55,1,2,'#d7ccb6',ink,'HINE & SON','tailor','low'],
  [0,1.53,9.97,9.55,0,2,'#d7ccb6'],
  [52,4.66,12.86,9.67,1,2,plaster,red,'LIGHT HORSEMAN','pub','low'],
  [53,4.52,11.22,8.62,1,2,ash,green,'T. FENEMORE','iron','short'],
  [54,8.46,13.41,9.96,2,2,'#c7ad94',oak,'','lodgings','double']
]
const eastGate=[
  [55,5.56,14.29,10.11,2,2,plaster,green,'','lodgings'],
  [56,5.69,12.05,10.46,2,2,'#b19d87',red,'A. E. STEW','cloth'],
  [0,1.61,10.14,10.46,0,2,'#b19d87'],
  [57,5.35,11.49,11.58,1,3,ash,ink,'A. W. BRAZIER','chair'],
  [58,6.24,11.86,11.62,2,3,stone,brown,'','lodgings'],
  [59,7.4,11.86,11.62,3,3,stone,brown,'','house'],
  [60,4.45,12.73,10.43,1,2,'#beab90',blue,'W. R. BOWDEN','paper']
]
function display(s,kind,x,w){
  const b=(u,y,z,W,H,D,c)=>s.box(x+u,y,z,W,H,D,c)
  const colors=[red,green,'#a27846','#776879',brown,'#c6aa82']
  if(kind==='shut'){
    for(let i=0;i<10;i++)b(w*((i+.5)/10-.5),1.56,.179,w/10-.018,2.61,.062,i%2?old:ash)
  }else if(kind==='books'||kind==='paper'||kind==='photos'){
    for(let j=0;j<3;j++){
      const y=.86+.49*j
      b(0,y-.04,.228,w,.059,.23,oak)
      const n=Math.max(2,Math.floor(w/(kind==='books'?.108:.46)))
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(kind==='books'){
          const h=.246+.057*((i+3*j)%4)
          b(u,y+h/2,.196,w/n-.012,h,.175,colors[(i*5+2*j)%6])
        }else{
          b(u,y+.233,.17,.41,.419,.134,kind==='paper'?oak:gilt)
          b(u,y+.233,.249,.347,.364,.023,plaster)
          b(u,y+.238,.27,.252,.278,.022,kind==='photos'?'#715b48':'#aaa686')
        }
      }
    }
  }else if(kind==='chair'||kind==='antiques'){
    for(const k of both){
      b(k*.29,1.31,.22,.065,1.21,.066,brown)
      b(k*.29,.937,.44,.065,.55,.067,brown)
    }
    for(const y of [1.5,1.67,1.85])b(0,y,.21,.61,.091,.072,oak)
    b(0,1.22,.311,.72,.153,.54,kind==='chair'?red:'#8a693a')
    if(kind==='antiques')s.ball(x,1.46,.29,.152,.231,.15,'#b7bcab')
  }else if(kind==='clocks'){
    s.cyl(x,1.77,.219,.48,.48,.11,gilt,32,0,pi/2)
    s.cyl(x,1.77,.289,.413,.413,.06,trim,32,0,pi/2)
    b(-.093,1.86,.33,.224,.044,.041,dark)
    b(.013,1.96,.33,.042,.361,.041,dark)
    for(let i=-1;i<=1;i++)s.cyl(x+i*.38,1.03,.21,.133,.133,.11,gilt,16,0,pi/2)
  }else if(kind==='tailor'||kind==='cloth'||kind==='paint'){
    for(let j=0;j<7;j++)b(0,.88+j*.135,.19,w*.76,.118,.261,colors[(4+j)%6])
    for(const k of both)b(k*w*.26,2.12,.164,w*.41,.584,.134,k===1?stone:blue)
  }else if(kind==='wine'||kind==='chemist'||kind==='pub'){
    for(const y of [.87,1.58]){
      b(0,y-.061,.222,w,.099,.287,oak)
      const n=Math.floor(w/.26)
      for(let i=0;i<n;i++){
        const X=x+w*((i+.5)/n-.5),c=kind==='chemist'?i%2?blue:'#9a4e31':i%2?green:brown
        s.cyl(X,y+.186,.24,.087,.079,.372,c,8)
        s.cyl(X,y+.427,.24,.042,.047,.148,c,8)
        s.box(X,y+.19,.327,.13,.118,.028,trim)
      }
    }
  }else if(kind==='post'){
    b(0,1.63,.19,w*.64,.96,.11,trim)
    for(let i=0;i<7;i++)b(0,1.96-i*.102,.26,w*.52,.019,.041,old)
    b(0,1.22,.31,w*.64,.32,.17,red)
    b(0,1.26,.41,w*.44,.068,.074,dark)
  }else if(kind==='iron'){
    for(let i=-1;i<=1;i++){
      s.cyl(x+i*.34,1.23,.24,.132,.154,.466,dark,10)
      s.cyl(x+i*.34,1.52,.24,.019,.138,.13,old,10)
    }
  }
}
function streetDoor(s,x,paint){
  s.box(x,1.29,.093,1.07,2.76,.19,paint)
  s.box(x,1.85,.216,.79,1.34,.072,pane)
  s.box(x,.56,.201,.71,.69,.069,oak)
  s.ball(x+.37,1.045,.263,.048,.054,.073,gilt)
  s.box(x,.031,.271,1.17,.14,.65,old)
}
function trade(s,no,paint,name,kind){
  const {box,w}=s,m=w/2
  if(kind==='lodgings'||kind==='house'){
    streetDoor(s,Math.min(1,m),oak)
    const n=Math.floor((w-2)/1.79)
    for(let j=0;j<n;j++)sash(s,2+(w-2)*(j+.5)/n,1.91,0,1.18,1.87,2,stone)
    box(m,3.18,.094,w,.2,.32,stone)
    return
  }
  const door=no===33?w-.83:no===35||no===48||no===34?m:.78
  box(m,1.41,.046,w,3.91,.138,paint)
  streetDoor(s,door,paint)
  for(const [a,b] of [[.16,door-.66],[door+.66,w-.16]]){
    if(b-a<.6)continue
    const n=Math.max(1,Math.round((b-a)/1.91)),d=(b-a)/n
    box((a+b)/2,1.71,.151,b-a,1.96,.06,pane)
    for(let j=0;j<n;j++){
      display(s,kind,a+d*(j+.5),d-.118)
      box(a+d*j,1.71,.391,.074,2.14,.101,paint)
    }
    box(b,1.71,.39,.071,2.14,.094,paint)
    box((a+b)/2,.71,.323,b-a,.159,.68,paint)
    box((a+b)/2,2.48,.371,b-a,.065,.11,paint)
  }
  for(const x of [.119,w-.119,door-.598,door+.598]){
    box(x,1.59,.27,.174,3.32,.34,paint)
    for(const y of [.3,2.84])box(x,y,.28,.267,.29,.48,paint)
  }
  box(m,3.45,.29,w,.143,.65,paint)
  if(name)s.sign(name,m,3.13,.51,w-.17,.48,paint,gilt)
  if(no===39){
    box(.125,3.67,.698,.126,.118,1.43,dark)
    s.sign('POST OFFICE',.099,3.24,.94,1.13,.59,red,trim,-pi/2)
    s.sign('POST OFFICE',.161,3.24,.94,1.13,.59,red,trim,pi/2)
  }
  if(no===50){
    s.cyl(.27,1.97,.56,.118,.118,1.61,trim,10)
    for(let i=0;i<5;i++)s.cyl(.27,1.41+i*.28,.56,.126,.126,.102,red,10)
    s.ball(.27,2.89,.56,.153,.153,.153,gilt)
  }
  if([34,37,38,39,44,45,51,56].includes(no)){
    box(m,2.79,1.07,w-.22,.055,1.81,no===51?green:'#c6b187',0,0,.266)
    box(m,2.45,1.93,w-.22,.267,.081,no===51?green:'#c6b187')
    for(const k of both)s.beam(m+k*(m-.21),1.95,.34,m+k*(m-.21),2.55,1.94,.041,dark)
  }
}
function parade(a,b,A,B,plots){
  const total=plots.reduce((sum,p)=>sum+p[1],0)
  let u=0
  for(const [no,width,d,h,n,levels,c,paint,name,kind,style] of plots){
    const v=u+width/total,s=line(a+(A-a)*u,b+(B-b)*u,a+(A-a)*v,b+(B-b)*v)
    u=v
    const {box,w}=s
    if(no===0){
      box(w/2,(h+3.01)/2,-d/2,w,h-3.01,d,c)
      pitched(s,d,h,2.14,c)
      box(w/2,2.96,-d/2,w,.139,d,old)
      if(plots===oldHouses&&width===1.52)s.sign('COACH & HORSES',w/2,3.4,.21,w+.81,.47,red,gilt)
      continue
    }
    const r=style==='pair'?3.11:style?2.51:Math.min(2.36,d*.137)
    shell(s,d,h,r,c,no===37||no===38?'#76624f':roof)
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n,W=w/n
      for(let level=0;level<levels;level++){
        const y=3.54+(level+.47)*(h-3.54)/levels,H=(h-3.54)/levels*.62
        if(style==='bow'||style==='double'||style==='pair'||style==='gable')
          bay(s,x,y,Math.min(2.51,W*.73),H,style==='bow'?.39:.61)
        else sash(s,x,y,0,Math.min(1.38,W*.56),H,2,no===57?ash:trim)
      }
      if(style&&style!=='bow'&&style!=='short'){
        const rise=style==='pair'?3.64:style==='gable'?3.44:2.63
        gable(s,x,h-.08,.04,W-.12,rise,c)
        if(style==='pair')bay(s,x,h+.89,2.17,1.61,.48)
        else sash(s,x,h+.75,.31,Math.min(1.84,W*.46),1.21,3,stone)
      }
    }
    if(!style||style==='bow'||style==='short'){
      box(w/2,h,.017,w,.37,.38,stone)
      box(w/2,h+.226,.12,w+.042,.104,.51,trim)
    }
    stack(s,w-.55,d*.55,h+r,brick)
    trade(s,no,paint,name,kind)
    if(no===39||no===60){
      const f=placed(s,no===39?0:w,-d/2,no===39?-pi/2:pi/2,0)
      for(let i=-1;i<=1;i++){
        sash(f,i*2.37,5.09,0,1.06,1.79)
        sash(f,i*2.37,7.55,0,1.06,1.48)
      }
      if(no===60)streetDoor(f,-2.32,paint)
    }
  }
}
function eastHigh(){
  parade(727.5,222.47,757.59,222.82,westShops)
  parade(831.05,232.52,846.04,236.22,postOffice)
  parade(846.04,236.22,855.89,238.82,linkLodgings)
  parade(855.89,238.82,885.27,246.77,minty)
  parade(885.27,246.77,917.21,255.83,oldHouses)
  parade(917.21,255.83,949.55,264.3,eastGate)
  range(836.22,211.67,833.13,223.9,8.21,7.97,1.99,4)
  range(842.69,210.43,847.52,211.57,6.71,6.46,2.25,2)
  range(855.4,216.61,858.27,208.53,3.05,5.81,1.16,2)
  range(862.04,221.96,864.73,211.62,7.53,7.01,2.08,3,2,brick)
  range(874.49,226.05,879.01,214.93,4.52,5.28,1.47,3,2,old)
  // The two inn yards survive at this date. The rear ranges are conjectural
  // where the later Masonic Buildings (1906) cover the plots on the OS sheet.
  const inn=range(885.79,223.53,899.18,227.38,7.59,6.23,2.34,4)
  inn.sign('THE COACH & HORSES',inn.w/2,3.07,.3,7.43,.55,red,gilt)
  range(902.19,225.44,906.36,208.47,6.35,6.11,2.59,5,2,brick)
  range(897.59,205.93,919.04,211.89,5.71,5.94,1.96,6,2,old)
  range(916.97,231.08,920.84,216.45,6.12,6.11,1.91,4,2,brick)
  range(927.91,240.78,930.38,223.74,6.53,7.26,2.19,5)
  range(952.6,244.4,942.35,241.82,9.73,8.89,2.33,3,2,ash)
  wall(940.08,221.37,936.31,248.73,2.6)
}
// Follow each frontage independently. The paving stops at both sides of
// Queen's Lane and narrows against St Peter's churchyard.
function footways(ground){
  const stonework=['#b0a18e','#b9ad94','#c5b69e','#b7ac98','#b2a692']
  for(const [a,b,A,B,w] of [
    [643.33,237.96,690.88,227.54,2.76],[690.88,227.54,727.42,224.25,3.48],
    [727.42,224.25,758.76,224.69,3.62],[758.76,224.69,825.35,228.95,3.54],
    [831.18,233.98,855.65,240.26,2.79],[855.65,240.26,885.12,248.21,2.71],
    [885.12,248.21,917.07,257.14,2.58],[917.07,257.14,949.21,265.38,2.11],
    [826.24,228.67,829,181.23,1.04],[830.82,166.11,828.47,147.04,.91],
    [828.47,147.04,824.63,123.77,.93],[830.44,233.17,836.74,206.13,.99],
    [836.74,206.13,842.97,180.09,1.06]
  ]){
    const d=Math.hypot(A-a,B-b),yaw=-angle-Math.atan2(B-b,A-a)
    const n=Math.round(d/.93),rows=Math.ceil(w/1.47)
    for(let j=0;j<rows;j++){
      const side=w*((j+.5)/rows-.5)
      for(let i=0;i<n;i++){
        const t=(i+.5)/n
        const [x,z]=world(a+(A-a)*t-(B-b)*side/d,b+(B-b)*t+(A-a)*side/d)
        recordFlag?.(x,z,yaw,d/n-.014,w/rows-.017,0,stonework)
        ground.box(x,-.063,z,d/n-.014,.27,w/rows-.017,stonework[(i+3*j)%5],yaw)
      }
    }
  }
}
export function highNorth(ground){
  footways(ground)
  queensCollege(ground)
  backQuad(ground)
  allSoulsEast(ground)
  stEdmund(ground)
  eastHigh()
}
