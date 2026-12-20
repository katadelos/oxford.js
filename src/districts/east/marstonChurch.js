import {tree,broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,bed} from '../../landscape/cover.js'
import {masonry} from '../../architecture/materials.js'
import {face,arch,pitch,passage,iron} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {stone,dress,glass,oak,sides,pi,plot,window} from './marstonFabric.js'

// St Nicholas, Old Marston, before 1914. OS 25-inch SP 527 088,
// parcel 72, determines the position relative to Church Lane. The 1 m
// EA surface falls about 5 m north of this plate. Use DSM minus DTM
// for the relative heights, not to shift the church away from its gates.
// HE 1181921. Compare Oxford City Council, Old Marston draft appraisal
// pp.19,36–37, south view and school from SW, and Earth L20 centred on
// [1720,-2375] at 0:90, 30:23, 130:24, 220:20 and 310:25. Omit the
// modern north extension and the Great War memorial.
const lead='#77797a',stoneslate='#817565',pale='#d3c7ad',weathered='#a89b84'
const ashlar='#c0b49b',dark='#303737'
export const marstonChurchViews=[
  ['St Nicholas porch',1719.5,-2357.7,356,12],
  ['St Nicholas chancel',1744,-2369,290,9],
  ['Marston churchyard',1719.5,-2339.5,357,6],
  ['Marston National School',1742.6,-2330.7,49,8]
]

function range(f,w,d,h,c=stone,fabric='rubble'){
  masonry(f,0,h/2-.59,0,w,h+1.18,d,c,0,fabric)
  f.block(0,0,w,d)
  f.box(0,.31,0,w+.14,.47,d+.14,c)
  f.box(0,.61,0,w+.23,.14,d+.23,pale)
  f.box(0,h-.11,0,w+.19,.19,d+.19,pale)
}
function gableCover(f,w,d,h,r,c=stoneslate){
  pitch(f,0,h,0,w,d,r,c,stone)
  for(const k of sides)for(const j of sides)
    f.beam(k*w/2,h+.05,j*(d/2+.06),k*w/2,h+r+.11,0,.19,pale)
}
function cross(f,h){
  f.box(0,h+.32,0,.12,.87,.14,pale)
  f.box(0,h+.48,0,.58,.13,.14,pale)
}
function surround(f,x,top,w){
  f.box(x,top,.13,w+.35,.112,.23,dress)
  for(const k of sides){
    f.box(x+k*(w/2+.09),top-.17,.12,.105,.4,.22,dress)
    f.box(x+k*(w/2+.09),top-.36,.16,.19,.18,.21,weathered)
    f.ball(x+k*(w/2+.09),top-.36,.26,.067,.074,.076,dress)
  }
}
// Square-headed lights. Small stone cusps on the chancel and a
// separate drip mould above the mullions. Leaded glazing is simplified.
function lights(f,x,y,w,h,n=2,cusps=true,louvre=false){
  const u=w/n,z=.088
  f.box(x,y+h/2,.035,w+.27,h+.23,.13,pale)
  for(let i=0;i<n;i++){
    const a=x+u*(i+.5-n/2),v=u-.1,spring=y+h-.24
    f.box(a,(y+spring)/2,z,v,h-.24,.062,louvre?dark:glass)
    f.gable(a,spring,.093,.067,.24,v,louvre?dark:glass,pi/2)
    if(cusps)for(const j of sides){
      f.ball(a+j*v*.46,spring-.056,.132,.082,.073,.04,pale)
      f.ball(a+j*v*.21,spring+.135,.13,.043,.045,.03,pale)
    }
    if(louvre)for(let t=y+.09;t<spring;t+=.145)f.box(a,t,.135,v,.079,.124,'#544939',0,0,.39)
    else{
      for(let t=y+.37;t<spring;t+=.43)f.box(a,t,.128,v,.029,.049,iron)
      f.box(a,(y+spring)/2,.13,.027,h-.21,.04,iron)
    }
  }
  f.box(x,y-.092,.12,w+.45,.156,.31,dress)
  surround(f,x,y+h+.14,w+.19)
}
function tracery(f,y,w,h){
  lancet(f,0,y,w,h,3,h*.37)
  for(const k of sides){
    const u=k*w*.169
    f.cyl(u,y+.79*h,.164,w*.099,w*.099,.083,dress,12,0,pi/2)
    f.cyl(u,y+.79*h,.215,w*.062,w*.062,.056,glass,12,0,pi/2)
  }
  for(const t of [.14,.28,.46])f.box(0,y+t*h,.179,w,.037,.057,iron)
  f.ball(0,y+h+.093,.21,.13,.12,.14,pale)
}
function ironGate(f,w,h){
  for(const k of sides){
    f.box(k*(w/2-.04),h/2,0,.071,h,.084,iron)
    f.cyl(k*(w/2-.04),h+.045,0,.013,.066,.17,iron,6)
  }
  for(let i=-3;i<=3;i++)f.box(w*i/8,h*.46,0,.032,h*.92,.042,iron)
  for(const y of [.17,h*.7,h*.92])f.box(0,y,0,w,.061,.057,iron)
  arch(f,0,h*.71,w*.38,h*.21,.032,.043,iron)
}
function porch(f){
  // Four-centred outer arch and wrought gates, folded open to the
  // reveals. The inner oak leaves remain closed at the south aisle.
  const p=face(f,-2.08,9.7)
  p.w=3.69
  passage(p,.49,2.71,.99,1.92,.46,ashlar)
  for(const k of sides){
    masonry(p,k*1.61,1,-1.625,.46,3.42,2.27,stone)
    p.block(k*1.61,-1.625,.46,2.27)
    ironGate(face(p,k*1.12,-.99,k*pi/2),.97,1.87)
  }
  gableCover(face(p,0,-1.38,pi/2),2.78,3.73,2.71,1.36)
  p.box(0,2.87,.13,.26,.29,.16,pale)
  const inner=face(p,0,-2.74)
  inner.box(0,.92,.063,1.71,2.18,.13,oak)
  inner.gable(0,2.01,.06,.135,.62,1.74,oak,pi/2)
  for(const k of sides){
    inner.box(.91*k,.91,.13,.15,2.29,.26,dress)
    inner.beam(.91*k,2.02,.14,0,2.7,.14,.18,pale)
  }
  for(let i=-3;i<=3;i++)inner.box(i*.213,1,.14,.026,2,.03,'#342b23')
  for(const y of [.55,1.63])inner.box(0,y,.168,1.69,.08,.064,iron)
  inner.ball(.32,1,.19,.063,.067,.08,'#b59758')
  bed(f,-2.08,8.64,2.73,3.3,gravel)
}
function chancel(f){
  const choir=face(f,10.98,.13)
  range(choir,8.7,5.74,4.28)
  gableCover(choir,8.7,5.74,4.28,2.97)
  const east=face(choir,4.35,0,pi/2)
  tracery(east,1.48,2.44,3.67)
  cross(east,7.4)
  for(const k of sides){
    const flank=face(choir,0,k*2.87,k<0?pi:0)
    lights(flank,-2.54,1.34,1.38,2.19)
    lights(flank,2.46,1.34,1.38,2.19)
    for(const x of [-4.03,4.03])flank.box(x,2.08,.026,.42,4.03,.12,ashlar)
  }
  // The directory transcribed by Old Marston Parish Council describes
  // the priest's door as blocked, with carved spandrels still outside.
  const p=face(choir,-.31,2.87)
  masonry(p,0,.83,.05,1.16,2.43,.17,weathered)
  surround(p,0,2.54,1.39)
  for(const k of sides){
    p.box(k*.65,.93,.145,.19,2.34,.23,pale)
    for(let i=0;i<3;i++)p.ball(k*(.34+.097*i),2.31-.04*i,.181,.072,.1,.079,pale)
  }
  arch(p,0,2,.65,.36,.19,.18,pale)
}
function tower(f){
  const t=face(f,-8.94,0)
  range(t,4.62,5.3,10.49)
  for(const y of [.81,7.34,10.22,10.58])t.box(0,y,0,4.91,.16,5.57,pale)
  // Paired belfry openings, stone spouts and low crenellations. EA
  // resolves the parapet at about 11 m. Clock face inferred for 1914
  // from the appraisal p.19. Its installation date is uncertain.
  for(let i=0;i<4;i++){
    const w=i%2?5.3:4.62,side=face(face(t,0,0,i*pi/2),0,i%2?2.31:2.65)
    lights(side,0,8.47,1.24,1.45,2,true,true)
    if(i===3)tracery(side,1.69,2.09,3.97)
    if(i===0){
      lights(side,0,5.76,.94,1.16,2,false,true)
      side.cyl(0,7.93,.17,.64,.64,.19,pale,24,0,pi/2)
      side.cyl(0,7.93,.28,.55,.55,.088,'#334450',24,0,pi/2)
      for(let j=0;j<12;j++){
        const a=j*pi/6
        side.box(.437*Math.sin(a),7.93+.437*Math.cos(a),.34,.043,.124,.05,dress,0,-a)
      }
      side.beam(0,7.93,.369,-.24,8.08,.369,.053,dress)
      side.beam(0,7.93,.369,.34,8.12,.369,.043,dress)
    }
    for(let j=0;j<4;j++){
      const x=(j/3-.5)*(w-.58)
      masonry(side,x,10.94,-.23,.64,.74,.49,ashlar,0,'ashlar')
      side.box(x,11.34,-.23,.74,.14,.62,pale)
    }
    side.box(0,10.6,-.23,w,.47,.49,stone)
    side.box(0,10.84,-.23,w+.04,.12,.55,dress)
    for(let j=0;j<21;j++){
      const v=j%2?.37:.57
      side.box((w-v)/2,j*.44+.96,.025,v,.414,.073,ashlar)
    }
    const x=w/2-.19
    side.box(x,10.14,.29,.21,.23,.76,weathered)
    side.ball(x,10.13,.66,.192,.18,.22,pale)
    side.box(x,10.09,.85,.15,.069,.042,dark)
  }
}
function church(s){
  const f=plot(s,1721.45,-2375.91,.009)
  range(f,13.26,5.9,6.45)
  gableCover(f,13.26,5.9,6.45,.64,lead)
  for(let j=-6;j<=6;j++){
    for(const k of sides)f.beam(j,7.13,0,j,6.52,k*2.94,.052,'#8f9090')
  }
  const north=face(f,0,-4.73)
  range(north,13.26,3.56,3.94)
  north.box(0,4.35,0,13.53,.14,3.96,lead,0,0,-.234)
  const back=face(north,0,-1.78,pi)
  for(const x of [-4.54,.37,4.54]){
    lights(back,x,1.21,1.24,2.08)
    lights(face(f,0,-2.95,pi),x,5.12,1.16,.93)
  }
  const east=face(north,6.63,0,pi/2)
  for(const i of [-1,0,1])lancet(east,i*.76,1.23,.55,i?1.92:2.62,1,.41)
  // 1562 south aisle has its own steep stone-slate ridge. The traceried
  // eastern light was re-used. The two plainer lights flank the porch.
  const south=face(f,.05,4.95)
  range(south,12.42,4,4.01,ashlar,'ashlar')
  gableCover(south,12.42,4,4.01,2.63)
  const front=face(south,0,2)
  for(const x of [-4.75,1.18])lights(front,x,1.29,1.35,2.06,2,false)
  lights(front,4.43,1.12,1.68,2.29,3)
  for(const k of sides){
    const end=face(south,k*6.21,0,k*pi/2)
    lights(end,0,1.38,1.52,2.19)
    front.box(k*5.92,1.26,.14,.58,3.64,.54,stone)
    front.box(k*5.92,3.13,.17,.65,.15,.61,dress,0,0,.48)
    front.obstacle(k*5.92,.17,.57,.53)
  }
  for(const x of [-4.45,0,4.45])lights(face(f,0,2.95),x,5.16,1.09,.95)
  porch(f)
  chancel(f)
  tower(f)
}

// National School, opened 1851, reopened 1875 (Old Marston Parish
// Council, School). Appraisal p.19: west parapet, long mullioned lights,
// bell over the low south porch. Earth L20 [1760,-2350], bearings
// 25°, 134° and 320°, and the EA section through the 7.3 m hall.
// Take the shorter rear ranges from the period OS, without the later
// rooflights, hardstanding or works at the back. Yard elevations inferred.
const schoolTile='#794d41',tiles='#895a48'
function schoolGable(f,w,h,r){
  f.gable(0,h,.052,.23,r,w,stone,pi/2)
  for(const k of sides){
    f.beam(k*(w/2+.08),h+.06,.084,0,h+r+.14,.084,.21,dress)
    f.box(k*(w/2-.08),h-.22,.066,.39,.74,.36,pale)
    f.box(k*(w/2-.08),h-.43,.1,.53,.16,.44,dress)
  }
  f.box(0,h+r+.19,.08,.22,.41,.24,dress)
}
function schoolLight(f,x,y,w,h,n){
  window(f,x,y,.057,w,h,1,n)
  f.box(x,y+h/2+.18,.132,w+.45,.13,.32,dress)
  f.box(x,y+h*.19,.178,w+.18,.117,.16,dress)
  for(let j=1;j<n;j++)f.box(x+w*(j/n-.5),y,.18,.105,h,.101,dress)
  for(let j=0;j<n;j++)f.box(x+w*((j+.5)/n-.5),y,.183,.026,h,.045,'#aa9778')
  for(let j=1;j<=5;j++)f.box(x,y+h*(j/6-.5),.182,w,.028,.035,'#b4aa93')
  for(const k of sides)f.box(x+k*(w/2+.13),y+h/2+.03,.125,.086,.39,.24,dress)
}
function schoolBell(f){
  f.box(0,5.81,0,1.14,.33,1.09,oak)
  for(const k of sides)for(const j of sides)f.box(k*.393,6.4,j*.39,.114,1.12,.118,'#43392f')
  f.cyl(0,6.43,0,.18,.29,.384,'#716047',14)
  f.cyl(0,6.24,0,.31,.32,.069,'#927f58',14)
  f.ball(0,6.15,0,.066,.08,.066,iron)
  f.box(0,6.95,0,1.17,.16,1.16,oak)
  f.cyl(0,7.66,0,.046,.918,1.36,'#484841',4,0,0,pi/4)
  f.cyl(0,8.37,0,.032,.068,.25,iron,6)
  f.ball(0,8.54,0,.077,.088,.079,iron)
}
function school(s){
  const g=plot(s,1758.12,-2345.68,.027)
  range(g,13.78,7.12,3.91)
  gableCover(g,13.78,7.12,3.91,3.39,schoolTile)
  const front=face(g,0,3.56),west=face(g,-6.89,0,-pi/2)
  schoolGable(west,7.19,3.91,3.39)
  schoolLight(west,0,2.32,2.27,2.91,4)
  west.cyl(0,5.45,.131,.51,.51,.23,dress,16,0,pi/2)
  west.cyl(0,5.45,.261,.387,.387,.096,dark,16,0,pi/2)
  for(let j=-2;j<=2;j++)west.box(0,5.45+j*.13,.317,.72-Math.abs(j)*.09,.066,.106,oak,0,0,.35)
  for(const x of [-5.12,-2.28,.58])schoolLight(front,x,2.17,1.48,2.23,3)
  for(const x of [-6.77,2.01]){
    front.cyl(x,1.67,.13,.063,.063,3.86,iron,7)
    for(const y of [.42,2.47,3.44])front.cyl(x,y,.13,.092,.092,.082,iron,7)
  }
  front.box(0,3.77,.15,13.91,.13,.14,'#594639')
  const east=face(g,8.93,-.39,pi/2)
  range(east,7.87,4.08,4.34)
  gableCover(east,7.87,4.08,4.34,2.24,schoolTile)
  const end=face(east,-3.935,0,-pi/2)
  schoolGable(end,4.13,4.34,2.24)
  schoolLight(end,0,2.33,1.62,2.12,3)
  window(end,0,4.95,.129,.92,1.24,1,2)
  for(const x of [-2.21,1.35])schoolLight(face(east,0,2.04),x,2.18,1.29,1.88,2)
  const entry=face(g,4.51,5.065,pi/2)
  range(entry,3.01,4.17,3.44)
  gableCover(entry,3.01,4.17,3.44,2.29,tiles)
  const porch=face(entry,-1.505,0,-pi/2)
  schoolGable(porch,4.23,3.44,2.29)
  schoolLight(porch,0,2.05,1.36,2.01,2)
  const door=face(entry,0,-2.085,pi)
  door.box(0,.98,.054,1.18,2.67,.145,oak)
  for(let j=-3;j<=3;j++)door.box(j*.144,1.13,.133,.019,2.22,.041,'#30261f')
  for(const k of sides){
    door.box(.68*k,1.01,.122,.18,2.74,.27,pale)
    door.box(0,1.26+k*.67,.18,1.16,.089,.048,iron)
  }
  door.box(0,2.43,.15,1.68,.188,.33,dress)
  door.ball(-.39,1.12,.18,.063,.073,.062,iron)
  schoolBell(face(entry,.48,0))
  for(const [x,w,d,h,r] of [[-1.86,6.52,4.25,3.63,2.81],[3.55,4.3,4.23,3.71,2.15]]){
    const wing=face(g,x,-3.56-d/2,pi/2)
    range(wing,d,w,h)
    gableCover(wing,d,w,h,r,tiles)
    schoolLight(face(wing,d/2,0,pi/2),0,2.05,1.66,2.04,3)
    for(const k of sides)window(wing,0,1.85,k*w/2,1.32,1.69,k,2)
  }
  // Small outbuildings on the northern yard boundary.
  for(const [x,z,w,d] of [[1761.61,-2362.98,3.02,2.53],[1767.89,-2359.35,3.68,3.84]]){
    const f=plot(s,x,z,.041)
    range(f,w,d,2.13)
    gableCover(f,w,d,2.13,.93,tiles)
    for(const k of sides){
      f.box(k*.61,.77,d/2+.066,.91,2.06,.115,'#575949')
      f.box(k*.61,1.96,d/2+.04,.62,.16,.12,dark)
    }
  }
  parcel([[1751.4,-2336.6],[1751,-2343],[1750.13,-2369],[1759,-2369],
    [1760,-2363],[1770,-2362],[1774,-2336.6]],{colour:'#a99c7c',height:0})
  path([[1752.51,-2332],[1753.8,-2337.1],[1755.8,-2339.3],door.point(0,.4)],1.63)
  bed(g,-3.21,4.2,6.49,.93,{colour:'#785d45',height:0})
  for(let j=0;j<6;j++)front.ball(-6.11+j*1.12,.32,.79,.61,.52,.53,j%2?'#52633d':'#465330')
  for(const [a,b,h] of [[1751.34,-2365.4,7],[1753,-2366.5,8],[1771,-2346,6.5]])tree(s,a,b,h)
  const fence=plot(s,1756,-2357.3)
  for(let j=0;j<9;j++)fence.box(-4+j,.81,0,.09,2.6,.09,oak)
  for(const h of [.65,1.44])fence.box(0,h,0,8,.08,.11,oak)
}

// The exposed walls change level with the lane. Keep the copings on
// individually bedded sections and a passage through both yard gates.
function wall(s,line,h){
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[A,B]=line[j]
    const length=Math.hypot(A-a,B-b),n=Math.ceil(length/4),w=length/n
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const f=plot(s,a+(A-a)*t,b+(B-b)*t,Math.atan2(b-B,A-a))
      masonry(f,0,h/2-.4,0,w+.017,h+.8,.46,stone)
      f.box(0,h,0,w+.024,.098,.52,pale)
      const count=Math.ceil(w/.51)
      for(let k=0;k<count;k++)f.box(w*((k+.5)/count-.5),h+.129,0,w/count-.014,.18,.48,
        (k+i)%3?weathered:ashlar,0,.033*Math.sin(i+k))
      f.obstacle(0,0,w,.48)
    }
  }
}
function boundary(s){
  // The lower wall on Elsfield Road and its carved timber lintel,
  // appraisal pp.36–37. Floral relief and gate leaf details conjectural.
  const ground=[[1707.31,-2335.91],[1707.12,-2366.5],[1706.94,-2389],
    [1712.64,-2394],[1709.71,-2402.39],[1712,-2402.63],[1728.44,-2399.66]]
  const east=[[1731.72,-2397.4],[1736.7,-2389.5],[1738.27,-2381.4],
    [1738.92,-2361],[1739.61,-2336.93],[1738.25,-2336.49],[1721.08,-2335.96]]
  parcel([...ground,...east],lawn)
  wall(s,[[1717.91,-2335.73],...ground],1.06)
  wall(s,east,.92)
  const gate=plot(s,1719.5,-2335.85,.048)
  gate.box(0,2.63,0,3.83,.31,.29,oak)
  gate.box(0,2.81,0,3.92,.099,.38,'#674d36')
  for(const k of sides){
    gate.box(1.56*k,1.01,0,.26,3.16,.31,oak)
    gate.obstacle(k*1.56,0,.28,.32)
    gate.beam(1.56*k,1.82,0,.92*k,2.59,0,.149,oak)
    gate.box(1.79*k,.42,0,.55,1.99,.58,pale)
    gate.box(1.79*k,1.49,0,.63,.175,.67,dress)
    ironGate(face(gate,1.39*k,-.73,k*pi/2),1.36,1.18)
    for(let i=0;i<3;i++){
      const x=k*(.31+i*.52)
      for(let j=0;j<5;j++)gate.ball(x+.062*Math.sin(j*2*pi/5),2.63+.062*Math.cos(j*2*pi/5),.151,.044,.044,.021,'#876647')
      gate.ball(x,2.63,.17,.032,.032,.024,'#ae8651')
    }
  }
  const back=plot(s,1730,-2399.4,-.48)
  for(const k of sides){
    back.box(k*2.1,.41,0,.422,2.14,.422,stone)
    back.box(k*2.1,1.54,0,.53,.188,.53,dress)
    back.obstacle(k*2.1,0,.44,.44)
  }
  ironGate(face(back,-1.91,1.01,-pi/2),1.97,1.19)
  // School entrance opens onto the chamfer at the corner. Rounded
  // return at Church Lane, rear wall following the irregular yard.
  wall(s,[[1752.73,-2336.9],[1751.8,-2337.26],[1751.13,-2338.09],[1751.01,-2341.97]],.9)
  wall(s,[[1755.13,-2336.7],[1770.51,-2336.24],[1774.6,-2336]],.91)
  wall(s,[[1750.91,-2348.14],[1750.54,-2358.74],[1750.13,-2369.1],
    [1759.3,-2369.1],[1759.85,-2363.23]],1.18)
  wall(s,[[1763.27,-2361.87],[1766.21,-2361.84],[1770.04,-2361.93],[1773.14,-2336.2]],1.09)
  for(const x of [1752.73,1755.13]){
    const f=plot(s,x,-2336.79)
    f.box(0,.44,0,.47,1.91,.43,stone)
    f.box(0,1.43,0,.58,.16,.57,dress)
    f.obstacle(0,0,.47,.43)
  }
  ironGate(plot(s,1755.11,-2337.87,pi/2),1.99,1.09)
}

// Five separately listed monuments, names and offsets per Old Marston
// Conservation Area Appraisal (2016), appendix to Elsfield Road. Use
// the church itself as datum. Carving and all unlisted stones inferred.
function chest(s,x,z,panel){
  const f=plot(s,x,z,.07)
  f.box(0,.03,0,1.89,.45,.93,weathered)
  f.box(0,.54,0,1.71,.73,.8,stone)
  f.obstacle(0,0,1.93,.95)
  f.box(0,.91,0,1.84,.096,.91,dress)
  f.box(0,1.06,0,1.98,.24,.96,ashlar)
  if(panel){
    for(const i of sides){
      f.box(i*.387,.55,.414,.654,.51,.06,pale)
      f.box(i*.387,.55,.451,.533,.39,.055,weathered)
    }
    f.box(-.871,.55,0,.07,.5,.65,dress)
    f.box(-.91,.55,0,.05,.4,.55,stone)
  }
}
function memorial(s,x,z,bannester=false){
  const f=plot(s,x,z,pi/2)
  f.box(0,.24,0,.74,1.17,.18,ashlar)
  f.obstacle(0,0,.76,.2)
  f.ball(0,.81,0,.36,.24,.094,ashlar)
  for(const k of sides){
    f.cyl(k*.319,.835,0,.106,.106,.21,pale,10,0,pi/2)
    f.cyl(k*.319,.835,.116,.046,.046,.053,weathered,10,0,pi/2)
    if(!bannester)for(let j=0;j<4;j++)f.ball(k*(.307+.015*Math.sin(j)),.66-.09*j,.103,.055,.069,.024,pale)
  }
  // John Bannester, HE 1369205, SP 52722 08854. Keep uncertain names
  // off the two c.1700 scrolled headstones with skulls and bayleaf drops.
  if(bannester){
    f.sign('1663',0,.815,.109,.38,.16,ashlar,'#6d6150')
    f.sign('JOHN BANNESTER',0,.56,.107,.66,.091,ashlar,'#70624e')
  }else{
    f.ball(0,.785,.097,.135,.132,.07,dress)
    f.box(0,.683,.113,.157,.103,.093,dress)
    for(const k of sides)f.ball(k*.064,.787,.159,.036,.034,.019,'#695f50')
  }
}
function graves(s){
  chest(s,1724.59,-2367.3,true)
  chest(s,1711.64,-2359.27,false)
  memorial(s,1714.7,-2362.83)
  memorial(s,1723.58,-2363.4)
  memorial(s,1722,-2354,true)
  // Irregular clusters with unoccupied strips between families. The
  // oldest stones lean at different angles. Keep the route to the
  // tower clear and reserve the gaps occupied by the listed monuments.
  for(const [a,b,rows,n] of [[1709.24,-2356,11,3],[1725,-2364.61,14,4],
    [1710,-2372,1,2],[1711,-2388,2,3],[1724,-2392,4,4]]){
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const seed=Math.round(a)+i*11+j*7
      if(seed%6===1||rows===14&&j===1&&i===0||b===-2392&&i===3&&j===0)continue
      const x=a+3.17*i+.27*Math.sin(seed),z=b+1.73*j+.19*Math.cos(seed)
      const f=plot(s,x,z,pi/2+.143*Math.sin(i*3+j))
      const h=.59+.103*(seed%6),c=[stone,ashlar,weathered,pale][seed%4],w=.55+.037*(seed%5)
      const lean=.089*Math.cos(seed*2)
      if(seed%8===2){
        f.box(0,0,0,.66,.46,.61,c)
        f.box(0,.25,0,.43,.12,.4,c)
        f.box(0,.73,0,.129,1.12,.144,pale,0,lean)
        f.box(-lean*.19,.95,0,.56,.131,.144,pale,0,lean)
        f.obstacle(0,0,.62,.6)
      }else{
        f.box(0,h/2-.18,0,w,h+.36,.142,c,0,lean)
        f.obstacle(0,0,w,.174)
        if(seed%4===0)f.box(-lean*h*.54,h,0,w+.092,.119,.22,dress,0,lean)
        else f.ball(-lean*h*.59,h-.038,0,w/2,.186,.074,c)
        if(seed%5===0){
          f.box(0,.038,.91,w+.14,.192,1.83,c)
          for(const k of sides)f.box(k*w*.5,.129,.91,.099,.18,1.79,ashlar)
        }
      }
    }
  }
}
function planting(s){
  // The parish history describes ancient yews, and the village school
  // history records Rothwell's 1887 burial by one. Appraisal p.36 and
  // Earth plan show the flanking columns. Layer evergreen crowns
  // around each trunk to keep a dense profile from the path.
  for(const [a,b,h] of [[1715.1,-2359.63,9.2],[1722.95,-2358.16,8.54],
    [1713.89,-2348.49,8.2],[1725.98,-2350.37,9.51],[1733.52,-2387.7,8.66]]){
    const f=plot(s,a,b)
    tree(s,a,b,h,0,true)
    for(const k of sides)tree(s,a+k*.66,b+k*.29,h*(.79+.067*k),1,true)
    f.obstacle(0,0,.78,.78)
  }
  for(const [a,b,h] of [[1712,-2393,11],[1735.2,-2384.04,12.2],[1735.62,-2366.69,12],
    [1710.4,-2342.8,9.3],[1736.13,-2343.62,10.19]])broadleaf(s,a,b,h)
  for(const [x,z,n] of [[1707.65,-2361,12],[1737.96,-2376,10],[1733.21,-2337.34,4],[1713.13,-2337.6,4]]){
    const f=plot(s,x,z,n>4?-pi/2:0)
    for(let j=0;j<n;j++)f.ball(j*1.22,.34,0,.84,.52+.35*Math.sin(j*.93)**2,.65,j%2?'#586238':'#486037')
  }
  for(const [x,z] of [[1712,-2389],[1732,-2392],[1736,-2354],[1716,-2346],[1723,-2341],[1711,-2361]]){
    const f=plot(s,x,z)
    for(let j=0;j<9;j++)f.ball(Math.sin(j*3)*.52,.17+.07*Math.sin(j),Math.cos(j*5)*.42,.097,.111,.103,j%3?'#d2ba63':'#d4d2a6')
  }
}

export function marstonChurch(s){
  church(s)
  school(s)
  boundary(s)
  graves(s)
  planting(s)
}
