import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from './castle.js'
import {face,door,sash,pitch,opening,arch,trim,iron,slate,oak,pane,pi,sides} from '../central/highSouthStone.js'

// OS Oxford 25-inch, Blackfriars and Folly Bridge. Treadwell's plots
// around Speedwell bend with the old Overee Lane. Clark's Row remains
// a narrow path. The wharf street ends before the bank, and the branch
// off Thames Street leads to the open yards above the retaining wall.
const way=(width,...points)=>[points,width,true]
export const friarsRoads=[
  way(6.1,[218,461],[221,498],[222,502],[222.47,521],[219,543],[219.4,549.83],[217.43,565],[212,616],[210,631],[186,638]),
  way(3.4,[219.4,549.83],[232,551]),
  way(6.4,[186,638],[189,676],[195,731],[198,768],[204,817]),
  way(5.2,[211.07,623.34],[226,626],[245,624.2],[250.6,631],[251.5,654],[253,689],[256.5,721.7],[262.6,798.9]),
  way(5.1,[251.5,654],[285.6,651],[313,648.1],[316,647.32]),
  way(5.8,[285.6,651],[294.3,716],[301.8,793.4]),
  way(7.2,[195,731],[216,726.6],[256.5,721.7],[294.3,716],[336.8,711],[370,702],[412,694],[415.1,694]),
  way(4.7,[336.8,711],[341,739.3],[344,766],[348,788.3]),
  way(4.7,[262.6,798.9],[301.8,793.4],[348,788.3]),
  way(3.2,[341,739.3],[387,729],[399,727]),
  way(3.3,[421,751],[383,755.3],[343.2,762]),
  way(4.6,[427.7,803],[395,805],[362,803.7],[347,804]),
  way(5.4,[431,863],[385,864.5],[348,865.5],[319,866],[290,847.4]),
  way(3.9,[432.6,906],[396,908],[340,911]),
  way(2.7,[316,647.32],[320,669],[325.5,688])
]
const brick='#9d5943',red='#a6694d',clay='#895242',stock='#b49b71',pale='#dbcaa9',stone='#b9a784',tile='#874e3f'
const paints=['#474a39','#634030','#383938','#653735','#2d4343']
function front(s,x,z,X,Z){
  const u=(x+X)/2,v=(z+Z)/2,t=Math.atan2(z-Z,X-x)
  const f=placed(s.level(u,v),u,v,t,0)
  f.site=placed(s,u,v,t,0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}
function range(f,w,d,h,t,c,roof=slate){
  if(c===pale)f.box(0,h/2-.42,-d/2,w,h+.84,d,c)
  else masonry(f,0,h/2-.42,-d/2,w,h+.84,d,c,0,c===stone?'rubble':'brick')
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,t,roof,c)
  f.box(0,h-.09,.03,w,.134,.24,iron)
}
function light(f,x,y,w,h,small=false){
  f.box(x,y,.046,w+.141,h+.152,.135,trim)
  f.box(x,y,.124,w,h,.046,pane)
  f.box(x,y,.162,.048,h,.046,trim)
  f.box(x,y,.162,w,.069,.046,trim)
  if(small)for(const k of sides)f.box(x,y+k*h/4,.163,w,.035,.045,trim)
  f.box(x,y-h/2-.106,.121,w+.321,.118,.326,trim)
}
function shop(f,w,label,col){
  f.box(0,1.34,.087,w,3.44,.192,col)
  const n=Math.max(3,Math.round((w-1.65)/.87))
  for(let j=0;j<n;j++){
    const d=(w-1.65)/n,x=(j+.5)*d-w/2+.21
    f.box(x,1.62,.211,d-.063,1.82,.067,pane)
    f.box(x,2.06,.265,d,.056,.081,trim)
    f.box(x-d*.5,1.62,.24,.067,1.96,.134,col)
    if(label==='WHARF HOUSE'){
      f.box(x,1.23,.255,d-.063,.78,.027,'#acafa1')
      f.box(x,1.74,.255,d-.063,.061,.027,trim)
    }else{
      f.box(x,.84,.254,d-.105,.28,.14,j%2?stock:trim)
      for(const k of sides){
        const bottle=j%2?oak:'#607769'
        f.cyl(x+k*.128,1.096,.281,.069,.092,.24,bottle,6)
        f.cyl(x+k*.128,1.259,.281,.036,.041,.11,bottle,6)
      }
    }
  }
  const x=w/2-.707
  f.box(x,1.34,.231,1.06,2.71,.112,oak)
  f.box(x,1.79,.315,.867,1.32,.09,pane)
  for(const k of sides){
    f.box(k*(w/2-.106),1.37,.217,.198,3.4,.29,col)
    f.box(k*(w/2-.106),2.72,.218,.311,.195,.392,trim)
  }
  f.box(0,3.16,.293,w+.11,.153,.467,trim)
  if(label&&label!=='WHARF HOUSE')f.sign(label,0,2.868,.23,w-.37,.44,col,'#f5ddaa')
  else f.box(0,2.89,.218,w-.58,.032,.052,stock)
}
function yard(f,x,w,d,length,i){
  const p=face(f.site,x,-d,pi)
  p.box(0,-.074,length/2,w,.186,length,i%3?'#a39579':'#8d865b')
  p.box(w/2,.49,length/2,.137,1.87,length,clay)
  p.box(w/2,1.45,length/2,.191,.093,length,stone)
  p.obstacle(w/2,length/2,.137,length)
  p.box(0,.49,length,w,1.74,.17,brick)
  p.obstacle(0,length,w,.17)
  if(length>5){
    const k=i%2?1:-1
    p.box(k*.244*w,.814,length-.933,1.68,2.49,1.87,clay)
    p.box(k*.244*w,2.12,length-.942,1.84,.13,2.1,slate,0,0,-.168)
    p.box(k*.244*w,.88,length-1.91,.79,1.76,.093,oak)
    p.obstacle(k*.244*w,length-.933,1.68,1.87)
    if(i%4===2&&length>9)tree(p,-.52,length*.59,4.61)
    if(i%2&&length>8)p.box(-.42,.034,length*.61,1.68,.128,length*.4,'#705a44')
  }
}
// Short, level groups of houses share a ridge. Exterior doors at paired
// party walls, two-pot or four-pot stacks, narrow return lights and
// back sculleries. House divisions, paint, shop joinery and the lost
// roof heights are estimates, particularly in the cleared lower streets.
function row(s,x,z,X,Z,n,d,h,c,depth=0,style='',trade){
  const f=front(s,x,z,X,Z),w=f.w/n,t=d*(style==='old'?.414:.291),levels=h>7.68?3:2
  range(f,f.w,d,h,t,c,style==='old'?tile:slate)
  const back=face(f,0,-d,pi)
  for(let i=0;i<n;i++){
    const a=w*(i+.5-n/2),p=face(f,a,0),k=i%2?-1:1,b=-k*w*.166
    if(i%2===0){
      const u=a+(i===n-1?-.416:.423)*w
      f.box(u,h+t-.234,-d/2,.78,2.43,1.261,clay)
      f.box(u,h+t+.93,-d/2,.944,.17,1.42,brick)
      for(const j of sides)f.cyl(u,h+t+1.283,-d/2+j*.293,.105,.157,.54,red,6)
      f.cyl(a-w*.46,h*.461,.17,.059,.059,h*1.05,iron,6)
    }
    if(trade&&trade[i]!==undefined)shop(p,w-.08,trade[i],trade[i]==='WHARF HOUSE'?paints[0]:paints[(n+i)%5])
    else{
      const u=k*w*.278
      p.box(u,1.1,.075,1.117,2.52,.15,trim)
      p.box(u,.996,.159,.951,2.189,.094,paints[(n+i)%5])
      p.box(u,2.2,.179,.91,.216,.102,pane)
      for(const j of sides)p.box(u+j*.218,1.181,.215,.317,1.473,.057,'#342d27')
      p.box(u,.023,.221,1.216,.176,.491,stone)
      if(style==='band'||style==='old')arch(p,u,2.321,.59,.352,.149,.129,style==='band'?red:trim)
      light(p,b,1.581,w>5?1.49:1.173,1.467,c!==brick&&c!==red)
    }
    for(let j=1;j<levels;j++){
      const y=h-1.211-(levels-1-j)*2.551
      light(p,b,y,1.13,j===2?1.24:1.481,c!==brick&&c!==red)
      if(w>4.73)light(p,k*w*.262,y,.878,1.31)
      light(back,-a,y,1,1.28)
    }
    if(style==='old'){
      const g=face(p,0,.124)
      pitch(face(g,0,0,pi/2),d*.249,h-.23,0,d*.505,w-.14,t*.94,slate,c)
      light(g,0,h+.724,1.03,1.25)
      for(const j of sides)g.beam(j*w/2,h-.19,.146,0,h+t*.94,.146,.176,oak)
    }
    if(style==='band'){
      p.box(b,2.467,.097,1.47,.146,.211,red)
      p.box(b,h-.337,.097,1.47,.142,.197,red)
    }
    if(c===clay||c===stock||style==='old'){
      const lintel=c===stock?clay:trim
      for(const y of [h-1.211,1.581]){
        if(y<2&&trade&&trade[i]!==undefined)continue
        p.box(b,y+.881,.077,w>5?1.76:1.48,.167,.242,lintel)
        p.box(b,y+.869,.14,.204,.247,.151,trim)
      }
      if(!trade||trade[i]===undefined)p.box(k*w*.278,2.442,.148,1.316,.153,.321,lintel)
    }
    if(depth)yard(f,a,w,d,depth,i)
    if(depth>5&&i%3!==2){
      const q=face(back,-a+k*w*.219,3.21)
      range(q,w*.536,3.21,3.08,.76,c)
      light(q,0,1.47,.89,1.13)
    }else light(back,-a,1.58,1.01,1.326)
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const y of [1.634,h-1.29])light(g,.171*d,y,.94,1.23)
    if(d>6.8)light(g,-.196*d,h-1.29,.95,1.23,true)
    g.box(0,h-.159,.058,d,.144,.14,c===stock?clay:stone)
    if(t>1.9){
      g.box(0,h+.553,.036,.48,.51,.128,oak)
      for(const j of [-1,0,1])g.box(0,h+.553+j*.129,.102,.49,.064,.099,clay)
    }
  }
  if(style==='band')f.box(0,2.936,.044,f.w,.19,.157,red)
  if(c===stock)for(const y of [.41,2.916,h-.527])f.box(0,y,.038,f.w,.095,.104,clay)
  return f
}
function wall(s,x,z,X,Z,h=1.74){
  const p=front(s,x,z,X,Z)
  p.site.box(0,h/2-.28,0,p.w,h+.56,.271,clay)
  p.site.box(0,h,0,p.w,.129,.34,stone)
  p.site.obstacle(0,0,p.w,.271)
}
function warehouse(s,x,z,X,Z,d,h,c){
  const f=front(s,x,z,X,Z)
  range(f,f.w,d,h,d*.32,c)
  const n=Math.round(f.w/3.42)
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*f.w/n
    if(i===0||i%4===2){
      f.box(u,1.36,.085,2.35,3.12,.162,oak)
      for(let j=-3;j<=3;j++)f.box(u+j*.294,1.44,.176,.035,2.93,.048,'#725944')
    }else light(f,u,1.67,1.54,1.56)
    if(h>5)light(f,u,h-1.24,1.43,1.32)
  }
  return f
}
// Graham, Oxford Heritage Walks 5, pp.13–14,18–20, and nn.132,137,
// 178,198. Keep the gabled shops near Beef Lane, Del Nevo's fried fish
// shop (1894), and No.10 with its projecting porch. The medieval
// arch behind the later wall was concealed until the 1960s restoration.
function littleGate(s){
  row(s,245.41,468.36,223.36,466.78,4,10.47,7.06,pale,0,'old',{1:'',3:''})
  row(s,272.03,470.12,245.41,468.36,5,8.96,7.99,stock,11.9,'band')
  row(s,287.3,471.26,272.03,470.12,3,11.33,7.14,pale)
  row(s,320.79,473.55,287.3,471.26,6,8.57,8.46,brick,0,'',{1:'',4:''})
  row(s,224.4,478.24,225.76,494.59,3,8.78,6.2,pale,0,'old',{0:'',2:''})
  warehouse(s,234.32,496.46,247.4,495.6,5.53,4.7,brick)
  row(s,281.68,495.91,311.36,495.27,6,5.6,5.92,stock)
  warehouse(s,318.63,494.92,325.26,494.51,11.18,5.34,red)
  row(s,226.77,505.1,227.38,518.47,3,7.22,6.01,pale,0,'old',{0:'GROCER'})
  warehouse(s,230.62,521.64,230.64,531.28,10.19,5.87,stone)
  wall(s,230.64,531.28,227.4,547.38,2.34)
  row(s,225.97,554.74,223.29,569.47,3,8.74,6.02,stone)
  row(s,223.29,569.47,220.42,591.46,4,8.51,6.14,pale,0,'',{3:'FRIED FISH'})
  row(s,220.42,591.46,218.57,612.79,4,9.28,6.39,brick,0,'band')
  warehouse(s,235.43,613.75,237.46,593,5.81,4.72,brick)
  const house=row(s,241.37,630.43,218.59,629.65,3,7.46,5.97,stone)
  const porch=face(house,-2.11,1.51)
  porch.box(0,1.11,-.8,2.08,3.9,1.71,stone)
  door(porch,0,1.1,2.08)
  pitch(face(porch,0,0,pi/2),.81,3.06,0,1.83,2.35,1.14,tile,stone)
  row(s,227.19,646.4,235.37,646.2,2,2.45,5.79,brick)
  wall(s,223.57,639.31,222.19,646.27)
  wall(s,235.7,646.24,236.23,638.35)
}
// W. Fisher's Adullam Chapel (1832). Earth 93° west oblique
// and 1 m EA DSM minus DTM, E451190–220 N205830–860: two ranks
// of windows under the slate roof. School and manse plan from OS.
function chapel(s){
  const f=front(s,192.26,650.77,193.92,666.67)
  const w=f.w,d=19.86,h=7.62
  masonry(f,0,h/2-.49,-d/2,w,h+.98,d,stone,0,'rubble')
  f.block(0,-d/2,w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,3.07,slate,stone)
  for(const k of sides){
    const p=face(f,k*w/2,-d/2,k*pi/2)
    for(let j=-2;j<=2;j++)for(const y of [2.21,5.77])sash(p,j*3.62,y,1.36,1.87)
    for(const x of [3.39,6.14])for(const y of [2.31,5.71])opening(f,k*x,y,1.33,1.89,2,2)
    f.beam(k*w/2,h,.16,0,h+3.07,.16,.22,trim)
  }
  door(f,0,2.03,2.88)
  arch(f,0,3,1.25,.81,.223,.26)
  opening(f,0,5.76,2.03,2.26,3,2)
  f.box(0,h,.122,w,.23,.35,trim)
  f.cyl(0,h+1.07,.116,.677,.677,.132,trim,18,0,pi/2)
  f.cyl(0,h+1.07,.204,.535,.535,.137,pane,18,0,pi/2)
  f.sign('BAPTIST CHAPEL',0,4.12,.24,4.48,.45,oak,trim)
  row(s,193.46,645.58,193.25,650.49,1,13.2,5.29,stone)
  row(s,224.17,649.37,213.62,650.61,2,9.98,5.4,stone)
  warehouse(s,193.94,666.67,194.63,676.93,7.58,4.91,brick)
  wall(s,202.3,676.64,225.4,674.84)
}
function speedwell(s){
  // The old alignment of Albert Street and the turning at Albion.
  row(s,246.68,656.66,245.75,637.61,4,4.13,5.94,stock)
  row(s,249.06,689.71,246.68,656.66,7,8.27,5.62,clay,8.87)
  row(s,249.29,709.29,247.39,693,3,6.56,6.04,brick)
  row(s,255.96,663.6,258.03,692.67,6,6.13,5.81,red,5.41)
  row(s,286.68,690.51,282.89,660.47,6,5.89,5.73,stock,5.43,'band')
  // The Church Army hostel was on this north side by 1894/95
  // (Kelly's Oxford Directory p.133, via Graham p.17).
  row(s,254.36,647.85,280.07,645.22,5,7.1,6.09,pale)
  row(s,280.07,645.22,311.67,644.41,6,8.19,6.21,brick)
  row(s,280.92,655.14,258.78,657.91,4,4.46,5.33,stock)
  row(s,291.39,660.14,293.42,686.52,5,6.16,5.53,brick,12.75)
  row(s,312.35,651.94,291.03,653.72,4,4.78,6.04,stone)
  row(s,317.32,666.61,315.14,652.86,3,5.67,5.43,stock)
  // Three-storey Union Place, approached through square posts.
  row(s,335.55,657.91,341.03,697.11,8,5.76,8.17,pale)
  for(const x of [330.92,334.52]){
    s.box(x,.91,650.44,.61,2.73,.61,stone)
    s.box(x,2.31,650.44,.73,.173,.73,trim)
  }
  row(s,349.17,694.7,344.9,661.69,6,4.91,5.83,brick)
  warehouse(s,395.58,659.23,365.09,658.07,5.64,5.03,red)
  warehouse(s,365.93,669.29,383.05,682.17,5.93,4.29,stock)
  wall(s,352.73,664.12,359.67,696.81)
  // Speedwell on both sides. The reverse curves in the eastern
  // half leave access to the close behind the St Aldate's fronts.
  row(s,199.67,722.91,229.23,719.46,6,7.61,5.58,clay,11.47)
  row(s,229.23,719.46,251.08,718.08,4,9.07,6.17,stock,0,'band',{3:''})
  row(s,261.43,714.9,288.78,711.66,6,7.3,5.72,red,9.85)
  row(s,299.84,710.86,332.71,706.73,7,8.41,5.97,brick,13.16)
  row(s,332.71,706.73,364.24,698.42,6,7.68,6.38,stock)
  row(s,371.41,696.34,396.01,689.68,5,7.69,6.03,pale)
  row(s,251.54,728.66,213.49,733.02,8,7.45,5.53,brick,6.92)
  row(s,289.87,723.69,262.09,726.95,6,6.72,5.89,clay)
  row(s,333.04,717.06,299.78,720.93,7,8.34,5.52,stock,7.14)
  row(s,366.71,709.72,341.59,716.02,5,7.94,6.37,brick)
  row(s,396.61,702.3,371.07,708.48,5,8.17,6.13,red)
}
function wharf(s){
  // The former wharf house became a public house. The OS marks it
  // at the corner of the cul-de-sac beside the earlier dock.
  const pub=row(s,213.49,733.02,201.31,734.3,2,8.58,6.1,stone,0,'',{0:'WHARF HOUSE',1:'WHARF HOUSE'})
  pub.sign('WHARF HOUSE',0,2.87,.43,9.46,.477,paints[0],trim)
  const side=face(pub,pub.w/2,-4.31,pi/2)
  shop(side,8.37,'WHARF HOUSE',paints[0])
  side.sign('WHARF HOUSE',0,6.12,.216,5.48,.74,paints[0],trim)
  side.box(2.82,4.11,.64,.103,.107,1.39,iron)
  side.beam(2.82,3.69,0,2.82,4.11,.74,.077,iron)
  side.cyl(2.82,3.59,1.22,.28,.178,.62,'#e0cb91',4)
  side.cyl(2.82,3.97,1.22,.08,.362,.218,iron,4)
  row(s,201.91,742.89,203.83,770.06,6,6.36,5.61,red,11.59)
  row(s,203.83,770.06,207.38,799.45,6,7.83,5.52,stock,14.7)
  warehouse(s,247.31,805.76,224.02,808.14,6.02,5.38,clay)
  warehouse(s,226.73,803.46,256.43,801.51,4.39,4.31,red)
  wall(s,234.31,745.1,237.74,790.61)
  wall(s,216.24,799.14,222.74,798.14)
  wall(s,215.33,755.83,232.92,754.47)
  warehouse(s,231.19,774.4,232.49,786.34,4.82,3.41,red)
  row(s,252.43,754.87,251.27,743.71,2,7.01,5.97,stock)
  row(s,258.22,799.13,253.83,762.81,8,7.47,5.83,brick,8.06)
  row(s,262.3,733.87,267.91,797.25,14,6.39,5.79,red,5.91)
  row(s,297.16,797.13,290.21,733.69,14,6.07,5.77,clay,6.03)
  row(s,303.12,755.82,307.31,798,9,6.88,5.68,stock,11.45)
  // Cromwell Street widens into the timber courts off Luther.
  row(s,339.02,773.49,333.22,735.37,8,6.48,5.94,brick)
  row(s,342.12,786.76,339.83,776.98,2,7.91,5.71,stock)
  row(s,342.53,724.91,346.36,734.03,2,5.98,5.31,red)
  row(s,346.61,742.38,348.77,767.51,5,8.41,6.07,stock)
  row(s,373.81,722.43,397.48,717.32,5,5.7,5.37,clay)
  row(s,398.27,730.87,362.29,738.44,7,5.78,5.71,pale)
  row(s,364.46,754.16,401.13,747.28,7,7.79,6.17,red)
  row(s,403.24,758.73,363.15,765.74,8,6.21,5.61,stock)
  warehouse(s,402.42,773.19,365.64,779.34,7.15,5.33,clay)
  row(s,403.22,787.42,370.18,790.1,6,4.23,5.32,red)
  row(s,368.24,800.46,409.02,798.93,8,5.46,5.8,brick)
  row(s,402.83,810.08,365.1,809.91,7,5.65,5.87,stock)
  row(s,342.98,794.78,307.12,799.39,7,7.23,5.98,red,6.41)
  row(s,307.12,799.39,270.19,804.68,8,6.94,5.53,clay,7.7)
  warehouse(s,267.11,811.62,244.39,814.66,6.52,4.63,stock)
  wall(s,346.52,809.11,360.79,807.62)
  wall(s,361.3,804.75,362.84,838.07)
}
function thames(s){
  // Thames Street, Isis Street and the tight yards along the river.
  row(s,320.13,861,353.91,860.18,7,7.56,5.63,red)
  row(s,353.91,860.18,389.1,859.55,7,8.19,5.84,stock,8.41)
  row(s,389.1,859.55,410.55,859.04,4,8.43,6.2,brick)
  warehouse(s,318.64,853.03,333.84,852.72,8.93,5.8,brick)
  warehouse(s,412.25,822.19,398.16,822.81,5.11,5.18,stock)
  wall(s,319.28,838.56,360.71,838.28)
  wall(s,383.42,844.81,393.28,813.78)
  row(s,410.72,869.72,385.81,870.03,5,8.27,7.51,stock)
  row(s,385.81,870.03,353.05,870.59,7,8.81,5.92,clay,11.88)
  row(s,353.05,870.59,319.49,871.18,7,8.84,6.07,red,8.13,'band')
  row(s,340.94,906.34,398.78,903.16,12,6.81,5.67,stock)
  row(s,416.32,911.44,358.29,915.32,12,8.05,5.45,brick,7.59)
  row(s,352.96,915.58,340.92,916.11,2,7.55,5.54,red)
  warehouse(s,316.49,869.57,288.59,851.1,7.11,6.46,brick)
  warehouse(s,315.73,884.51,300.32,874.31,4.5,4.51,clay)
  warehouse(s,316.22,887.11,330.32,886.34,4.92,4.03,red)
  warehouse(s,338.39,892.96,338.9,908.22,5.92,3.88,clay)
  wall(s,296,873,309,883.6)
  wall(s,309,883.6,325,916)
  for(const [x,z,h] of [[281,837,8],[306,829,7],[370,822,6],[393,839,6],[330,899,6],[386,887,5],[261,833,6],[231,757,6]])tree(s,x,z,h)
}
export function friars(s){
  littleGate(s)
  chapel(s)
  speedwell(s)
  wharf(s)
  thames(s)
}
