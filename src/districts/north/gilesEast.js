import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'
import {tree} from '../../landscape/trees.js'

// Oxford History, St Giles' east tour, 1–30. Street endpoints in survey metres.
// Surviving facades guide the lost bays and the pre-restoration face of 11.
export function gilesEast(s){
  const ash='#bfaa89',cream='#ded2bc',trim='#e6d7b8',red='#9b604d',slate='#515354',green='#273e35',gold='#ecd194',glass='#384041'
  function edge(x,z,X,Z){
    const a=(x+X)/2,b=(z+Z)/2
    return [placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
  }
  function roof(f,w,h,d,r,c){
    f.gable(0,h,-d/2,w,r,d,c)
    for(const k of [-1,1])f.box(0,h+r/2,-d/2+k*d/4,w+.08,.14,Math.hypot(r,d/2)+.25,slate,0,0,k*Math.atan2(2*r,d))
    f.box(0,h+r,-d/2,w+.11,.16,.25,slate)
  }
  function light(f,x,y,z,w,h,n=3,stone=false){
    f.box(x,y,z+.009,w,h,.034,glass)
    for(const k of [-1,1])f.box(x,y+k*h/2,z+.038,w+.23,k>0?.13:.16,.219,trim)
    for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y,z+.032,stone?.108:i===0||i===n?.077:.029,h,stone||i===0||i===n?.11:.038,trim)
    f.box(x,y,z+.036,w,.067,.054,trim)
    if(!stone)for(const k of [-1,1])f.box(x,y+k*h/4,z+.035,w,.029,.038,cream)
  }
  function house(x,z,X,Z,d,h,r,c,bays,floors,kind=''){
    const [f,w]=edge(x,z,X,Z),step=w/bays,storey=h/floors
    masonry(f,0,h/2-.44,-d/2,w,h+.88,d,c,0,c===red?'brick':c===ash?'rubble':'ashlar')
    f.block(0,-d/2,w,d)
    roof(f,w,h,d,r,c)
    f.box(0,h-.16,0,w,.26,.52,trim)
    f.box(0,.27,0,w,.53,.3,ash)
    const pub=kind==='LAMB & FLAG'||kind==='PHEASANT INN',twin=kind==='twin'||kind==='PHEASANT INN'
    const door=Math.floor(bays/2)
    for(let i=0;i<bays;i++){
      const a=(i-door+(bays%2?0:.5))*step
      const bay=(kind==='oriel'&&i===door)||(kind==='bow'&&i===0)||(kind==='LAMB & FLAG'&&i!==door)
      for(let j=0;j<floors;j++){
        const y=(j+.53)*storey
        if(!j&&i===door){
          f.box(a,1.29,.115,1.39,2.58,.24,green)
          for(const k of [-1,1]){
            f.box(a+k*.74,1.32,.178,.145,2.64,.32,trim)
            for(const v of [.61,1.58])f.box(a+k*.275,v,.247,.46,.78,.052,'#425249')
          }
          f.box(a,2.41,.25,1.18,.31,.09,glass)
          f.box(a,2.73,.27,1.96,.22,.79,trim)
          if(kind==='judge'||kind==='hall'){
            for(const k of [-1,1])f.cyl(a+k*.99,1.51,.89,.139,.18,3,ash,10)
            f.box(a,3.05,.59,2.68,.28,1.62,trim)
            f.gable(a,3.17,.59,1.52,.68,2.64,ash,Math.PI/2)
          }
        }else{
          const depth=bay&&j<2?.82:0
          if(depth){
            f.box(a,y-.03,.4,step*.79,storey,.85,c)
            f.box(a,y+storey*.45,.43,step*.84,.16,1,trim)
            for(const k of [-1,1])light(placed(f,a+k*step*.395,.43,k*Math.PI/2,0),0,y,0,.53,storey*.55,1,true)
          }
          const stone=twin||kind==='hall'||kind==='oriel'
          light(f,a,y,depth,Math.min(step*(bay||stone?.68:.49),stone?2.99:2.18),storey*(j===floors-1?.51:.61),stone?4:3,stone)
        }
        if(bays>1)light(placed(f,a,-d,Math.PI,0),0,y,0,Math.min(1.32,step*.49),storey*.51,2,true)
      }
      if((twin||kind==='judge')&&(i===0||i===bays-1)){
        const u=twin?step*.97:1.92,m=placed(f,a,.106,Math.PI/2,0)
        f.box(a,h+.47,-.87,u,1.37,2,c)
        roof(placed(m,1,.5*u,0,0),2.1,h+1.15,u,u*.49,c)
        light(f,a,h+.73,.139,u*.64,1.22,3,true)
      }
    }
    if(kind==='judge'){
      f.gable(0,h,0,.65,1.91,w*.58,ash,Math.PI/2)
      for(const k of [-1,1])f.beam(0,h+1.94,.37,k*w*.296,h,.37,.23,trim)
    }
    if(kind==='hall'){
      for(const y of [h/3,2*h/3,h+.76])f.box(0,y,.068,w,.17,.39,trim)
      for(let i=0;i<42;i++)f.box((i/41-.5)*(w-.19),h+.36,0,.16,.8,.19,ash)
    }
    if(pub){
      f.sign(kind,0,storey,.98,w*.91,.62,green,gold)
      f.box(-w*.39,4.47,1.14,.091,.105,2.38,green)
      for(const k of [-1,1])f.sign(kind,-w*.39+k*.06,3.87,1.75,1.19,.94,green,gold,k*Math.PI/2)
    }
    for(const k of w>9?[-1,1]:[1]){
      const a=k*(w/2-.64)
      f.box(a,h+r,-d/2,.92,2.18,1.19,red)
      f.box(a,h+r+1,-d/2,1.07,.19,1.31,ash)
      for(const j of [-1,1])f.cyl(a,h+r+1.36,-d/2+j*.31,.15,.18,.56,red,8)
    }
  }
  house(243.7,-108,247,-94,11,9.82,2.72,red,5,3)
  house(247,-94,249,-85,12,10.36,2.63,cream,3,3,'bow')
  house(214,-258,216.5,-244,10,7.82,3.13,ash,3,2,'twin')
  house(210,-273.1,214,-258,16,10.78,2.9,ash,5,3,'hall')
  house(206,-288,208.6,-280.1,12,6.86,3.06,'#a67c5f',3,2,'LAMB & FLAG')
  house(204.5,-293.7,206,-288,11,8.75,2.58,cream,2,3)
  house(202,-301.6,204.5,-293.7,11,7.14,3.26,ash,3,2)
  house(199.5,-328.8,204,-312,14,8.73,3.87,'#b69e80',7,2,'judge')
  house(196,-345,199.5,-328.8,12,10.27,2.81,ash,5,3,'oriel')
  house(193,-361,196,-345,13,10.83,2.6,'#c1a987',5,3,'bow')
  // Black Hall around its own service court
  house(186,-385,189,-370,17,7.32,3.26,ash,5,2)
  house(183,-399,186,-385,3.8,4.12,1.49,ash,4,1)
  house(181,-413,183,-399,9,6.14,2.57,ash,4,2)
  house(196,-413,201,-388,4,4.52,1.93,red,6,1)
  house(181,-424,181,-413,13,9.91,2.35,cream,4,3)
  house(181,-439,181,-424,10,10.1,3,cream,5,3,'oriel')
  for(let i=0;i<6;i++){
    const a=181-i*.3
    house(a-.3,-444.5-5.5*i,a,-439-5.5*i,9+i%3,8.97-i%3*.63,2.34,i%3===0?red:i%2?cream:ash,2,3)
  }
  house(179,-482,179.2,-472,9,7,3.18,cream,3,2,'PHEASANT INN')
  // Back wings and stables. Keep the passage south of the inn open.
  for(const [x,z,X,Z,d,h] of [
    [221,-281.9,239,-287.4,4.8,4.12],[216,-294,235,-300,4.6,5.67],
    [217,-314,230,-318,4.7,5.38],[211,-341,221,-344,4.81,5.6],
    [193,-418,200,-420,3.48,3.94],[191,-442,215,-449,3.8,4.71],
    [189,-456,205,-461,3.23,3.95],[189,-470,209,-476,4.57,4.81],
    [207,-485,210,-476,4.17,4.38]
  ]){
    const [f,w]=edge(x,z,X,Z)
    masonry(f,0,h/2-.37,-d/2,w,h+.74,d,ash)
    f.block(0,-d/2,w,d)
    roof(f,w,h,d,1.86,ash)
    f.box(-w*.27,1.26,.059,2.15,2.52,.16,'#65483a')
    for(const k of [-1,0,1])f.box(-w*.27,1.28+k,.153,2.16,.11,.07,'#413428')
    for(let i=0;i<w*.4;i+=3.16)light(f,i,1.97,0,1.26,1.46,3,true)
  }
  for(const ab of [[181,-482,208,-490],[208,-490,218,-450],[218,-450,226,-437],[191,-439,226,-449],[191,-424,231,-437],[191,-418,239,-429],[202,-373,262,-400],[201,-363,270,-390],[211,-341,285,-370],[218,-312,270,-335],[221,-282,242,-290],[221,-276,239,-281.9],[211,-271,210,-277]]){
    const [f,w]=edge(...ab)
    masonry(f,0,.78,0,w,2.47,.39,ash)
    f.box(0,2.05,0,w,.15,.53,trim)
    f.block(0,0,w,.39)
  }
  for(const [x,z,h] of [[201,-457,9],[215,-431,7],[216,-407,13],[232,-416,11],[246,-399,9],[220,-385,10],[231,-361,9],[256,-370,13],[225,-328,8],[238,-337,10],[188,-152,12],[215,-172,10],[176,-189,11],[165,-228,12],[200,-247,10],[155,-288,10],[192,-299,12],[181,-339,11],[137,-355,10],[153,-396,12],[138,-428,10],[154,-456,12],[121,-450,9],[405,-360,10],[456,-267,11],[468,-193,12]])tree(s,x,z,h)
}
