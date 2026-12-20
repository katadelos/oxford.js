import {building} from '../architecture/building.js'
import {facingDepth} from '../core/facade.js'
import {stoneWindow} from '../core/sash.js'
import {bed,lawn as turf,surround} from '../landscape/cover.js'
import {placed} from '../core/placement.js'
import {masonry,material} from '../architecture/materials.js'
import {tree} from '../landscape/trees.js'

// NLS town plan, EA surface minus terrain and oblique Earth views. The Grove
// retains the open south side shown on the survey. Lincoln College, Buildings,
// dates the hall to 1437 and the chapel to 1631. Carving and planting inferred.
const buff='#c5ae89',trim='#dcc8a4',shadow='#998366',glass='#394347',slate='#656565',oak='#533b2a'
const D=[-1,1],P=Math.PI
function roof(f,w,d,h,r){
  f.gable(0,h,0,w,r,d,buff)
  for(const k of D){
    f.box(0,h+r/2,k*d/4,w+.13,.14,Math.hypot(d/2,r)+.21,slate,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.14,.21,.39,trim)
  }
  f.box(0,h+r,0,w+.23,.16,.24,shadow)
}
function light(f,x,y,w,h,n,pointed=false){
  const rise=pointed?w*.33:0
  stoneWindow(f,x,y+rise/2,w,h+rise,n,trim,glass,{
    kind:pointed?'pointed':'square',rise,bars:h>1.22?1:0,sill:shadow
  })
}
function portal(f,w,h,open){
  if(!open)f.box(0,h/2,.07,w,h,.17,oak)
  for(const k of D){
    f.box(k*(w/2+.12),h/2-.38,.137,.31,h-.46,.51,trim)
    f.beam(k*(w/2+.12),h-.62,.14,k*w*.35,h-.24,.14,.32,trim)
    f.beam(k*w*.35,h-.24,.14,0,h+.055,.14,.32,trim)
    if(!open)for(const y of [.52,h-.96])f.box(k*w*.316,y,.176,w*.36,.086,.06,'#282526')
  }
  f.box(0,h+.42,.11,w+.96,.17,.55,trim)
}
function range(m,x,z,w,d,h,r,bays,turn=false,gate=null,kind='rooms'){
  const f=placed(m,x,z,turn?-P/2:0,0)
  for(const [a,b] of gate===null?[[-w/2,w/2]]:[[-w/2,gate-1.33],[gate+1.33,w/2]]){
    masonry(f,(a+b)/2,h/2-.52,0,b-a,h+1.04,d,buff,0,'ashlar')
    f.block((a+b)/2,0,b-a,d)
    f.box((a+b)/2,.18,0,b-a,1.08,d+.24,shadow)
  }
  if(gate!==null)f.box(gate,(h+3.28)/2,0,2.66,h-3.28,d,buff)
  roof(f,w,d,h,r)
  const sacred=kind==='chapel'||kind==='hall'
  for(const k of D){
    const front=placed(f,0,k*d/2,k===1?0:P,0)
    front.box(0,h-.32,.05,w,.122,.24,shadow)
    if(gate!==null)portal(placed(front,k*gate,0,0,0),2.65,3.26,true)
    if(!sacred)front.box(0,3.68,.02,w,.153,.25,trim)
    for(let j=0;j<bays;j++){
      const u=(j+.5-bays/2)*w/bays
      if(gate!==null&&Math.abs(u-k*gate)<2.15)continue
      if(sacred){
        light(front,u,5.01,2.05,3.85,3,true)
        const a=u-w/bays/2
        front.box(a,3,.22,.5,6.84,.71,buff)
        front.box(a,6.43,.23,.62,.25,.86,trim,0,0,.29)
        front.box(a,1,.31,.67,2.6,.91,buff)
        continue
      }
      if(j%4===1&&kind!=='grove')portal(placed(front,u,0,0,0),1.3,2.57,false)
      else light(front,u,1.98,1.42,1.52,2)
      light(front,u,5.36,1.72,1.71,3)
      if(kind==='grove')light(front,u,8.73,1.51,1.39,2)
      if(k===1&&j%3===0&&kind!=='grove'){
        front.box(u,h+r-.41,-d/2,.86,2.79,.94,shadow)
        front.box(u,h+r+.99,-d/2,1.06,.23,1.14,trim)
      }
      if(kind!=='grove'||j%2===0){
        front.box(u,h+.53,-.91,1.39,1.19,1.94,buff)
        front.gable(u,h+1.12,-.91,1.94,.87,1.61,slate,P/2)
        front.box(u,h+.61,.082,1.07,.86,.09,glass)
        front.box(u,h+.61,.139,.084,.88,.09,trim)
      }
    }
  }
  return f
}
function lawn(g,x,z,w,d,border){
  g.footprint(x,z,w,d)
  bed(g,x,z,w,d,surround)
  const a=w-border*2,b=d-border*2
  bed(g,x,z,a+.36,b+.36,{colour:'#d4c39e',height:0,priority:-1})
  bed(g,x,z,a,b,turf,10)
  for(const k of D){
    g.box(x+k*(a/2+.12),.002,z,.084,.095,b+.24,shadow)
    g.box(x,.002,z+k*(b/2+.12),a+.31,.095,.084,shadow)
  }
}
export function lincoln(s){
  const m=placed(s.level(465,179),442.15,166.33,.288,0)
  const g=placed(s,442.15,166.33,.288,0)
  lawn(g,18.7,17.44,23.25,22.61,3.22)
  lawn(g,18.9,44.55,20.62,20.2,3.17)
  m.footprint(20,31.5,40,63)
  range(m,3.65,17.2,34.4,7.3,7.62,3.02,10,true,.05)
  range(m,21.65,3.16,28.7,6.32,8,3.31,8)
  range(m,18.61,31.54,22.62,6.18,7.31,2.93,7,false,0)
  range(m,34.8,7.82,15.64,9.6,9.2,3.24,4,true,.77)
  range(m,34.8,22.29,13.3,9.6,8.97,4.04,3,true,null,'hall')
  // A high square gate tower straddles the passage, with a low lead roof.
  const t=placed(m,3.65,17.25,-P/2,0)
  t.box(0,9.35,0,5.29,12.06,7.94,buff)
  for(const k of D){
    t.box(k*1.99,1.31,0,1.32,4.05,7.95,buff)
    const f=placed(t,0,k*3.975,k===1?0:P,0)
    portal(f,2.65,3.27,true)
    light(f,0,6.11,2.46,2.2,4,true)
    light(f,0,11.45,1.87,1.98,3,true)
    f.box(0,9.12,0,5.48,.23,.49,trim)
    for(const d of D)f.box(d*2.44,7.65,.08,.51,15.78,.55,trim)
  }
  t.box(0,14.77,0,5.82,.34,8.52,trim)
  t.box(0,15.42,0,5.04,.16,7.61,'#738a76')
  for(let j=0;j<4;j++)for(const k of D){
    t.box((j-1.5)*1.49,15.69,k*3.81,.82,.76,.42,trim)
    t.box(k*2.48,15.69,(j-1.5)*1.91,.42,.76,1,trim)
  }
  range(m,5.14,48.43,28.06,7.55,7.91,3.51,8,true,-7.15)
  range(m,33.84,41.85,25.82,9.64,7.56,3.69,8,true)
  const chapel=range(m,19.11,58.57,20.39,7.62,8.37,3.89,5,false,null,'chapel')
  light(placed(chapel,10.2,0,P/2,0),0,5.02,4.62,4.41,5,true)
  // Grove building, kitchens and projecting service ranges
  const east=placed(s.level(499,168),499,167.16,.245,0)
  range(east,0,0,25.7,8.41,10.66,2.98,8,false,null,'grove')
  range(east,-4.35,-10,16.25,6.35,6.65,2.41,4)
  range(m,43.1,32.13,9,6.38,7.04,3.19,2)
  range(m,43.92,43.81,17.05,5.52,7.1,3.4,5,true)
  lawn(placed(s,500.74,183.32,.24,0),0,0,23.9,22.8,2)
  tree(s,504.4,187.5,13.46)
  const rear=placed(s.level(496,232),495.64,233,0,0)
  range(rear,0,0,24,7.3,7.24,2.89,6,true)
  range(rear,14.09,-22.24,26.47,6.12,5.33,2.09,7,true)
  lawn(placed(s,479.1,235,.077,0),0,0,25.73,24.76,1.64)
  for(const [x,z,h] of [[468.5,241,8],[486,243,7.42],[490,225,6.27],[501.81,210,7.98]])tree(s,x,z,h)
  for(const [x,z,w,a] of [[479.41,248.5,27,.039],[464.12,237.55,22,-1.38],[503.24,220.78,8,.097],[502.38,244,7.4,0]]){
    const f=placed(s.level(x,z),x,z,a,0)
    masonry(f,0,.91,0,w,3.16,.49,shadow)
    f.box(0,2.53,0,w+.15,.18,.64,trim)
    f.block(0,0,w,.49)
  }
  allSaints(s)
}

// All Saints became the City Church in 1896 (Oxford History, City Church).
// West tower peak at 468,270 in the one-metre survey.
function allSaints(s){
  const t=placed(s.level(468,270),467.82,269.96,.214,0)
  const f=placed(t,14.4,0,0,0)
  const ash='#d1c1a4',fine='#e0d1b2'
  const wall=material('ashlar',ash)
  const church=building(placed(f,0,7.06,0,0),{id:'high-street/all-saints',period:1900,
    width:23.15,depth:14.12,eaves:14.245,base:-.905,wall,roof:{kind:'pitched',rise:3.64},
    source:'Oxford History, The High, All Saints, 1834 engraving and 2018 south view. OS 25-inch, EA DSM.',
    inferred:'Door panels, glazing bars and belfry louvres.'})
  f.box(-facingDepth/2,6.67,0,23.15-facingDepth,15.15,14.12-2*facingDepth,wall)
  f.block(0,0,23.15,14.12)
  roof(f,23.15,14.12,14.17,3.64)
  f.footprint(-1,0,34,25)
  function arched(a,x,y,w,h,c){
    a.box(x,y,.136,w,h,.26,c)
    a.cyl(x,y+h/2,.136,w/2,w/2,.263,c,20,0,P/2)
    for(const k of D)a.box(x+k*(w/2+.09),y,.194,.16,h,.24,fine)
    for(let j=0;j<10;j++){
      const v=(j+.5)*P/10
      a.box(x+Math.cos(v)*(w/2+.07),y+h/2+Math.sin(v)*(w/2+.07),.211,.18,w*.184,.231,fine,0,v)
    }
    a.box(x,y-h/2,.225,w+.58,.21,.48,fine)
    a.box(x,y+w*.22,.292,.088,h+w*.45,.073,ash)
    a.box(x,y+h/2,.299,w,.095,.071,ash)
  }
  for(const k of D){
    const a=church.elevation(k>0?'street':'north',placed(f,0,k*7.06,k===1?0:P,0),{skin:true})
    for(const y of [.9,9.38,10.13,13.79,14.19,15.43])a.course({y,z:.11,height:.23,depth:.75,material:fine})
    for(let j=0;j<6;j++){
      const x=(j-2.5)*3.8,porch=j===0&&k===1
      if(porch)a.door({id:'portico',x,sill:.47,width:1.97,height:3.03,paired:true,
        kind:'panelled',paint:oak,trim:fine})
      const base=porch?3.88:2.375
      a.opening({id:'nave-'+j,kind:'segmental',x,y:(8.67+base)/2,width:1.97,height:8.67-base,
        rise:.985,lights:2,rows:porch?12:16,bars:1})
      a.box(x,8.675,.084,.245,.39,.21,fine)
      a.opening({id:'attic-'+j,kind:'square',x,y:11.88,width:1.73,height:1.8,lights:2,rows:5})
    }
    for(let j=-3;j<=3;j++){
      for(const [y,h,w] of [[5.08,8.49,.47],[1.16,.61,.76],[9,.49,.82],[12,3.36,.55],[14.85,1.14,.63]])a.box(j*3.8,y,.195,w,h,.58,ash)
      if(j!==3)for(let q=1;q<10;q++)a.cyl((j+q/10)*3.8,14.81,.12,.075,.114,1.12,fine,6)
    }
  }
  const east=church.elevation('east',placed(f,11.575,0,P/2,0),{width:14.12,skin:true})
  for(const [i,x] of [-3.29,0,3.29].entries())
    east.opening({id:'chancel-'+i,kind:'segmental',x,y:6.9175,width:2.43,height:7.835,rise:1.215,lights:3,rows:20,bars:2})
  masonry(t,0,10.83,0,5.82,23.32,5.82,ash,0,'ashlar')
  t.block(0,0,5.82,5.82)
  for(const y of [1,10.89,11.26,14.43,21.53,22.13,23.64])t.box(0,y,0,6.62,.31,6.62,fine)
  for(let j=0;j<4;j++){
    const a=placed(t,0,0,j*P/2,0),b=placed(a,0,2.91,0,0)
    if(j!==1)arched(b,0,5.36,1.72,3.92,glass)
    arched(b,0,17.37,2.13,3.71,shadow)
    for(let i=0;i<12;i++)b.box(0,15.73+i*.32,.31,2,.105,.16,trim)
    b.cyl(0,12.81,.26,1.04,1.04,.31,fine,24,0,P/2)
    b.cyl(0,12.81,.442,.88,.88,.08,shadow,24,0,P/2)
    b.box(.15,12.98,.51,.09,.94,.06,fine,0,-.61)
    for(const k of D){
      b.box(k*2.24,16.52,.14,.53,10.1,.67,fine)
      b.box(k*2.68,23,.05,.78,1.48,.79,ash)
      b.ball(k*2.68,24.15,.05,.39,.57,.39,trim)
    }
    for(let i=-6;i<=6;i++)b.cyl(i*.357,23,.06,.078,.123,1.23,trim,6)
  }
  for(const [y,R,r,h,c] of [[24.3,2.69,2.13,1.25,trim],[27.2,1.52,1.5,4.8,shadow],[29.73,2.63,2.63,.51,fine],[30.52,2.34,1.67,1.22,ash],[36,1.72,.066,10.15,ash]])
    t.cyl(0,y,0,r,R,h,c,12)
  for(let i=0;i<12;i++){
    const a=placed(t,0,0,i*P/6,0)
    a.cyl(0,27.11,2.13,.153,.215,4.75,fine,9)
    for(const y of [24.93,29.25])a.box(0,y,2.13,.53,.41,.56,fine)
  }
  t.cyl(0,41.49,0,.035,.064,1.46,oak)
  t.ball(0,41.12,0,.23,.23,.23,'#b89452')
  const porch=placed(f,-9.5,7.07,0,0)
  porch.box(0,.22,1.25,5.17,.49,2.65,trim)
  for(const x of [-1.91,-1.21,1.21,1.91])porch.cyl(x,4.51,2.09,.19,.289,8.26,fine,10)
  porch.box(0,8.96,1.3,5.21,.78,2.64,ash)
  porch.gable(0,9.35,1.32,2.67,1.38,5.26,fine,P/2)
  for(const k of D)porch.beam(k*2.72,9.32,2.68,0,10.76,2.68,.23,trim)
}
