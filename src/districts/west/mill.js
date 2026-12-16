import {basin,berth} from '../../water/valley.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from './castle.js'
import {face,sash,pitch} from '../central/highSouthStone.js'
// The Castle Mill was still working in 1897. Its lost elevations and the
// wharf buildings here are interpretations. County Hall follows HE 1047201.
const stone='#b6a589',trim='#decbab',iron='#353633',slate='#514f50',brick='#96563e',glass='#324042'
function range(s,x,z,w,d,h,col,side,bays){
  const {box}=s
  masonry(s,x,h/2-.5,z,w,h+1,d,col,0,col===stone?'rubble':'brick')
  s.block(x,z,w,d)
  const front=z+side*d/2,rise=d*.27
  for(const k of [-1,1]){
    s.gable(x+k*(w/2-.1),h,z,.2,rise,d,col)
    box(x,h+rise/2,z+k*d/4,w+.42,.25,d*.59,slate,0,0,k*.495)
  }
  box(x,h,front,w+.12,.26,.53,trim)
  for(let i=0;i<bays;i++){
    const u=x+w*((i+.5)/bays-.5)
    if(x===-463&&side===-1&&Math.abs(u-x)<2)continue
    if(z< -35&&(w>=15?Math.abs(u-x)<w*.24:i===0))continue
    for(let y=h-1.8;y>1;y-=3.2){
      box(u,y,front,1.44,1.95,.19,trim)
      box(u,y,front+side*.11,1.21,1.74,.09,glass)
      box(u,y,front+side*.18,.06,1.76,.07,stone)
      box(u,y+.18,front+side*.18,1.23,.065,.07,stone)
      for(const v of [-.44,.56])box(u,y+v,front+side*.18,1.2,.043,.066,stone)
      box(u,y-.93,front+side*.15,1.65,.13,.38,trim)
    }
  }
}
// Coordinates in a frontage frame, +v into the plot.
function frontage(s,x,z,bearing){
  const c=Math.cos(bearing),t=Math.sin(bearing)
  const point=(u,v)=>[x+u*c-v*t,z+u*t+v*c]
  const box=(u,y,v,w,h,d,col,a=0,rz=0,rx=0)=>{
    const [X,Z]=point(u,v)
    s.box(X,y,Z,w,h,d,col,a-bearing,rz,rx)
  }
  function body(u,v,w,h,d,col,style='ashlar'){
    const [X,Z]=point(u,v)
    masonry(s,X,h/2-.42,Z,w,h+.84,d,col,-bearing,style)
    s.footprint(X,Z,w,d,-bearing)
    s.obstacle(X,Z,w,d,-bearing)
  }
  function cylinder(u,y,v,...args){
    const [X,Z]=point(u,v)
    s.cyl(X,y,Z,...args)
  }
  function prism(u,y,v,w,h,d,col,angle=0){
    const [X,Z]=point(u,v)
    s.gable(X,y,Z,w,h,d,col,angle-bearing)
  }
  return {builder:s,bearing,point,box,body,cylinder,prism}
}
function countyHall(s){
  // HE 1047201 and Oxfordshire County Council's County Hall commemorative
  // collection, New Road postcard c.1910: two tiers of turreted porch,
  // paired fasces lights, iron enclosure and stone gate standards.
  const {box,body,cylinder,point}=frontage(s,0,0,.55)
  body(0,9,31,10.4,18,stone)
  body(0,-1,7,13.44,3,stone)
  body(0,-3.05,9.04,6.96,1.73,stone)
  for(const y of [.6,1.15,8.95,9.34,10.42])box(0,y,0,31.5,.23,.53,trim)
  box(0,10.45,9,30.2,.15,17.2,slate)
  function arch(u,y,v,r,w){
    for(let i=0;i<23;i++){
      const a=(i+.5)*Math.PI/23
      box(u+r*Math.cos(a),y+r*Math.sin(a),v,w,(r+w/2)*.14,.28,i%2?trim:'#cdbb9a',0,a)
    }
  }
  for(const k of [-1,1]){
    for(const x of [6.62*k,12.55*k]){
      for(let i=-14;i<=14;i++){
        const u=i*.103,h=4.1+Math.sqrt(2.28-u*u)
        box(x+u,1.9+h/2,-.06,.106,h,.19,glass)
      }
      for(const d of [-1,1]){
        box(x+d*1.67,3.94,-.23,.34,4.18,.39,trim)
        box(x+d*1.67,5.94,-.27,.55,.28,.49,trim)
        box(x+d*1.5,3.93,-.24,.13,4.1,.16,iron)
      }
      for(let i=-2;i<=2;i++)box(x+i*.49,3.94,-.19,.05,4.12,.07,'#c1b297')
      for(let i=0;i<=6;i++)box(x,1.93+i*.68,-.21,3,i===3?.12:.055,.09,trim)
      for(let i=1;i<12;i++){
        const a=i*Math.PI/12
        box(x+.73*Math.cos(a),6+.73*Math.sin(a),-.24,1.46,.052,.08,trim,0,a)
      }
      box(x,1.8,-.24,3.93,.25,.59,trim)
      arch(x,6,-.24,1.67,.35)
      arch(x,6,-.18,1.94,.14)
    }
    for(const u of [3.59,9.63,15.28]){
      box(u*k,5,-.13,.83,10,.46,stone)
      box(u*k,6.62,-.38,.12,1.67,.08,iron)
      box(u*k,6.88,-.38,.59,.13,.08,iron)
    }
    for(const [u,v,h,r] of [[3.35,-2.13,14.26,.86],[4.51,-3.36,8.41,1.09],[19.56,-2.42,5.7,1.19]]){
      const x=k*u
      cylinder(x,h/2-.39,v,r,r+.07,h+.78,stone,16)
      cylinder(x,h-.69,v,r+.31,r+.31,1.41,stone,16)
      for(const y of [.5,h-1.48,h-.35,h])cylinder(x,y,v,r+.38,r+.38,.18,trim,16)
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4
        box(x+(r+.14)*Math.sin(a),h+.36,v+(r+.14)*Math.cos(a),.57,.72,.37,stone,a)
        box(x+(r+.09)*Math.sin(a),h-1.81,v+(r+.09)*Math.cos(a),.31,.68,.33,trim,a)
        if(i%2===0)box(x+r*Math.sin(a),h-2.92,v+r*Math.cos(a),.16,1.29,.12,iron,a)
      }
      s.block(...point(x,v),r*2,r*2)
    }
    for(let i=0;i<6;i++){
      const a=i*.172,u=k*(15.15+5.7*Math.sin(a)),v=-5.7*(1-Math.cos(a))
      box(u,2.09,v,1.17,4.69,.69,stone,k*a)
      box(u,4.46,v,1.17,.21,.86,trim,k*a)
      box(u,4.91,v,.56,.72,.71,stone,k*a)
      s.block(...point(u,v),1,.8)
    }
    for(let i=0;i<11;i++){
      const u=(i+.5)*.17,h=3.6+Math.sqrt(3.6-u*u)
      box(k*u,h/2-.31,-3.98,.171,h+.62,.18,i%2?'#614533':'#543d2e')
    }
    for(const y of [.5,2.87])box(k,y,-4.12,1.78,.14,.12,iron)
    for(const r of [2.11,2.45])cylinder(k*r,1.8,-4.12,.17,.2,3.6,trim)
    for(let i=-2;i<=2;i++)cylinder(k*2.84+i*.073,1.69,-4.62,.039,.047,3.64,iron)
    for(const h of [.4,1.5,3.41])cylinder(k*2.84,h,-4.62,.23,.23,.13,'#917547')
    cylinder(k*2.84,3.93,-4.62,.39,.19,.84,'#f3e7bf',6)
    cylinder(k*2.84,4.52,-4.62,.06,.47,.36,iron,6)
  }
  for(const r of [2.11,2.45,2.82])arch(0,3.6,-4.13,r,.278)
  for(let j=-3;j<=3;j++){
    box(j*.91,13.86,-2.27,.55,.91,.59,stone)
    box(j*1.05,7.36,-3.69,.61,.86,.57,stone)
  }
  for(const y of [6.68,6.93])box(0,y,-3.92,8.71,.181,.54,trim)
  for(const y of [12.91,13.38])box(0,y,-2.51,7.08,.23,.57,trim)
  for(const r of [1.52,1.91])arch(0,10.08,-2.71,r,.27)
  for(let j=-7;j<=7;j++){
    const h=2.06+Math.sqrt(2.1-(j*.19)**2)
    box(j*.19,8.02+h/2,-2.55,.19,h,.16,glass)
    if(j%4===0)box(j*.19,8.02+h/2,-2.67,.087,h,.119,trim)
  }
  // The lower offices and record rooms behind the two courts follow
  // POX0582104 and the 25-inch plate. Their roof forms are approximate.
  const hall=face(s,0,0,-.55)
  for(const k of [-1,1]){
    const side=face(hall,k*15.52,9,k*Math.PI/2)
    for(let i=-2;i<=2;i++)sash(side,3.22*i,5.34,1.49,3.58)
    side.box(0,9.89,.07,18.24,.293,.44,trim)
  }
  const back=face(hall,0,18,0)
  for(let i=-4;i<=4;i++)sash(back,i*3.23,8.12,1.36,2.17)
  body(1.66,21.05,26,6.66,6.13,stone)
  pitch(hall,1.66,6.66,21.05,26,6.13,1.61,slate,stone)
  for(let j=-3;j<=3;j++)for(const h of [1.72,4.97])sash(face(hall,1.66,24.13),j*3.47,h,1.25,1.72)
  box(0,10.76,9,5.16,.67,9.23,glass)
  for(let i=-4;i<=4;i++)box(0,11.14,9+i*1.1,5.33,.11,.119,iron)
}
function enclosure(){
  function fence(x,z,X,Z){
    const w=Math.hypot(X-x,Z-z),f=site(0,0,(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x))
    f.box(0,-.18,0,w,1.21,.399,stone)
    f.block(0,0,w,.38)
    for(const y of [.4,1.03,2.08])f.box(0,y,0,w+.07,.089,.125,iron)
    const n=Math.ceil(w/.256)
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*w
      f.box(a,1.39,0,.041,2.04,.051,iron)
      f.cyl(a,2.48,0,.004,.061,.184,iron,4)
    }
  }
  fence(43.41,310.48,60.63,320.63)
  fence(67.45,324.66,72.01,327.26)
  for(const [x,z] of [[43.41,310.48],[60.63,320.63],[67.45,324.66],[72.01,327.26]]){
    const f=site(0,0,x,z,.54)
    f.box(0,.96,0,.69,2.76,.68,stone)
    for(const h of [.24,2.07,2.31])f.box(0,h,0,.82,.153,.82,trim)
    f.cyl(0,2.94,0,.071,.123,1.23,iron,8)
    f.cyl(0,3.97,0,.41,.224,.86,'#ede1bd',6)
    f.cyl(0,4.55,0,.032,.47,.33,iron,6)
    f.block(0,0,.74,.74)
  }
}

export function millQuarter(){
  countyHall(site(0,0,56.93,335.87))
  enclosure()
  for(const [x,z,h] of [[-59,337,9],[-65,391,12],[-57,407,11],[47,317,7],[84,347,10]])
    tree(site(x,z,x,z),x,z,h)
}

export function fisherRow(){
  range(site(-494,60,-129,336,-.48),-494,60,12,20,8.2,brick,1,3)
  range(site(-494,95,-115,362,-.43),-494,95,12,13,6.9,stone,-1,3)
  // Quaking Bridge crosses the stream on the mill's upstream side.
  const s=site(-463,103,-85,356,-.447)
  const {box,block,cyl}=s
  // Hoist above the loading doors, wheel and race against the waterside wall.
  for(const k of [-1,1])range(s,-463,103+k*5.75,13,11.48,12.5,'#af8366',k,4)
  for(const k of [-1,1]){
    const x=-463+k*6.5
    for(const z of [112,109,106,100,97,94]){
      for(const y of [2.5,5.7,8.9,11.3]){
        if(y<5&&z<106&&z>94)continue
        box(x,y,z,.19,1.68,1.21,stone)
        box(x+k*.12,y,z,.11,1.48,1.03,glass)
        box(x+k*.19,y,z,.06,1.5,.054,iron)
        for(const q of [-.29,.29])box(x+k*.19,y+q,z,.06,.054,1.05,trim)
        box(x+k*.08,y-.82,z,.39,.14,1.44,trim)
      }
    }
    for(const z of [114,103,92])cyl(x+k*.22,6.2,z,.095,.095,12.4,iron)
  }
  for(const z of [104.1,95.9]){
    box(-472,1,z,.48,2,.48,'#594638')
    box(-472,1.94,z,.57,.17,.57,iron)
  }
  box(-472,1.22,100,.44,.42,8.53,'#574535')
  for(let i=0;i<8;i++){
    const x=-468+(i%4)*.82,z=90-Math.floor(i/4)*.8
    cyl(x,.51,z,.36,.38,1,'#8e6846',12)
    for(const y of [.18,.8])cyl(x,y,z,.39,.39,.071,iron,12)
  }
  block(-466.8,89.6,3.4,1.65)
  box(-463,4,91.16,3.3,8,.38,'#4b3326')
  for(let i=-6;i<=6;i++)box(-463+i*.24,4,90.94,.207,7.96,.09,'#675043')
  for(const h of [.5,3.7,4.2,7.45])box(-463,h,90.86,3.3,.11,.09,iron)
  box(-463,10,90,2.97,3.2,3.9,'#72523d')
  box(-463,11.7,90,3.32,.22,4.3,slate)
  box(-463,10.2,87.42,.31,.33,2.36,iron)
  cyl(-463,8.2,86.4,.034,.034,4,iron)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12
    box(-471,1.1+3*Math.cos(a),100+3*Math.sin(a),2.4,.32,.74,'#5b4431',0,0,a)
    if(i%3===0)box(-471,1.1,100,.27,6,.24,iron,0,0,a)
  }
  cyl(-471,1.1,100,.44,.44,4,iron,16,Math.PI/2)
  // Hoist weatherboarding, leaded hood, sheaves, rope and diagonal struts.
  for(let j=0;j<17;j++){
    const y=8.53+j*.18
    box(-463,y,88.02,3.07,.161,.09,j%3?'#71543d':'#795d47')
    for(const k of [-1,1])box(-463+k*1.49,y,90,.12,.16,3.91,'#664b38')
  }
  for(const k of [-1,1]){
    const x=-463+1.31*k
    s.beam(x,6.27,90.74,x,8.47,88.22,.2,'#4f3928')
    box(x,10,87.93,.18,3.19,.17,'#44372d')
    box(-463+.71*k,10.05,87.91,1.22,2.48,.12,'#362821')
    for(let j=-2;j<3;j++)box(-463+.71*k+j*.23,10.05,87.82,.21,2.37,.09,'#57402f')
    for(const h of [9.05,10.91])box(-463+.71*k,h,87.76,1.16,.11,.12,iron)
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      box(-471+k*1.19,1.1+2.7*Math.cos(a),100+2.7*Math.sin(a),.15,.23,.74,iron,0,0,a)
    }
    for(const z of [108.75,97.25]){
      for(let j=0;j<14;j++)box(-463+k*6.48,12.59+.22*j,z,.34,.22,11.6-.81*j,stone)
      box(-463+k*6.66,13.46,z,.16,1.47,1.5,iron)
      for(let j=0;j<6;j++)box(-463+k*6.78,12.92+.21*j,z,.12,.09,1.46,'#897b67')
    }
    box(-463+k*6.51,1,103,.25,1.98,23,'#97795d')
    for(let j=0;j<9;j++)box(-463+k*6.56,6.26,114-j*2.74,.31,12.5,.34,'#946349')
  }
  cyl(-463,10.18,86.46,.28,.28,.26,'#6b543b',14,Math.PI/2)
  cyl(-463,6.19,86.4,.18,.18,.22,'#79573a',10,Math.PI/2)
  s.beam(-463,6.11,86.4,-462.93,5.87,86.4,.07,iron)
  s.beam(-462.93,5.87,86.4,-462.78,5.98,86.4,.07,iron)
}
export function parkEnd(s){
  // Curthoys, Oxoniensia 82, pp.140,150,162–3: Taunt's 1919/20 photographs
  // before redevelopment and the earlier OS island plan. The later city sheet
  // anchors the kerb, hotel and Wareham Stream; the garages postdate 1897.
  const plaster='#d0c6ac',clay='#835744',chalk='#e2d7bd'
  // Distances run east from the Rewley Road corner in the registered grid.
  const kerb=[[-328.3,238.6],[-307.8,237.4],[-285.5,235.7],[-233,232],[-190,227.7],[-174,226.5]]
  function point(u){
    const a=u-328.3
    const i=kerb.findIndex(([x])=>a<x),[x,z]=kerb[i-1],[X,Z]=kerb[i]
    return [a,z+(a-x)*(Z-z)/(X-x)]
  }
  function plot(u,w,inset=0){
    const [x,z]=point(u),[X,Z]=point(u+w)
    const angle=Math.atan2(Z-z,w)
    const plotSite=s.level((x+X)/2,(z+Z)/2-inset)
    const frame=frontage(plotSite,(x+X)/2,(z+Z)/2-inset,angle)
    frame.label=(name,a,y,v,width,height,bg,fg)=>{
      const [A,B]=frame.point(a,v)
      plotSite.sign(name,A,y,B,width,height,bg,fg,-angle)
    }
    return frame
  }
  function range(f,w,d,h,col,roof=slate){
    const {box,cylinder}=f,r=d*.247
    if(col===plaster){
      box(0,h/2-.42,-d/2,w,h+.84,d,col)
      f.builder.footprint(...f.point(0,-d/2),w,d,-f.bearing)
      f.builder.obstacle(...f.point(0,-d/2),w,d,-f.bearing)
    }else f.body(0,-d/2,w,h,d,col,'brick')
    for(const k of [-1,1]){
      f.prism(k*(w/2-.09),h,-d/2,.18,r,d,col)
      box(0,h+r/2,-d/2+k*d/4,w+.24,.19,d*.57,roof,0,0,k*.459)
      const a=k*(w/2-.26)
      cylinder(a,h/2,.16,.056,.079,h,iron,7)
      for(const y of [.46,h*.54,h-.34])cylinder(a,y,.16,.098,.098,.13,iron,7)
    }
    box(0,h+r,-d/2,w+.18,.16,.23,'#775b4c')
    box(0,h,.15,w+.1,.14,.26,iron)
    box(0,h-.24,.05,w,.19,.26,stone)
    const a=w*.31
    box(a,h+r,-d/2,1.07,2.86,1.21,brick)
    box(a,h+r+1.36,-d/2,1.23,.23,1.38,stone)
    for(const k of [-1,1])cylinder(a+k*.26,h+r+1.8,-d/2,.14,.21,.74,'#9c5b47',8)
  }
  function sash(f,x,y,n=1){
    const {box}=f,w=n===1?1.21:2.37
    box(x,y,.065,w+.24,1.93,.17,trim)
    box(x,y,.18,w,1.76,.1,glass)
    for(let k=1;k<3;k++)box(x+w*(k/3-.5),y,.26,n===1?.039:.12,1.77,.09,chalk)
    for(const j of [-1,0,1])box(x,y+j*.43,.27,w,j?.035:.075,.07,chalk)
    box(x,y-1,.21,w+.47,.16,.39,stone)
    box(x,y+1.03,.18,w+.42,.15,.37,n===1?stone:chalk)
    if(n===3)for(const k of [-1,1])box(x+k*(w/2+.18),y+.93,.18,.1,.27,.37,chalk)
  }
  function gable(f,x,w,h){
    f.prism(x,h,-.39,1.03,2.76,w,plaster,Math.PI/2)
    for(const k of [-1,1])f.box(x+k*w/4,h+1.38,-.45,Math.hypot(w/2,2.76)+.2,.14,1.43,slate,0,-k*Math.atan2(2.76,w/2))
  }
  // The two unequal gables facing Rewley Road and the Park End entrance.
  const hotel=plot(0,19.6)
  range(hotel,19.5,8,6.97,plaster)
  hotel.box(0,.92,.06,19.5,1.83,.16,'#957f6a')
  for(const a of [-6.9,-2,2.2,6.6]){
    sash(hotel,a,5.25,3)
    if(a!==-2)sash(hotel,a,1.98,3)
  }
  for(const a of [-2,6.6])gable(hotel,a,4.25,6.95)
  hotel.box(-2,1.53,.25,1.94,3.06,.34,'#33433d')
  hotel.box(-2,2.68,.45,1.67,.62,.08,glass)
  hotel.box(-2,3.19,.57,2.58,.21,1.38,stone)
  hotel.label('RAILWAY HOTEL',-2,3.39,1.29,3.83,.46,iron,chalk)
  const end=frontage(hotel.builder,-329.03,226.34,1.511)
  end.body(0,-3.4,8.2,6.43,6.8,stone,'ashlar')
  for(const k of [-1,1])end.box(k*2,7.81,-3.54,5.1,.17,7.09,slate,0,-k*.602)
  end.box(0,9.13,-3.54,.22,.23,7.26,clay)
  end.box(1.29,8.64,-5.61,1.16,3.72,1.02,brick)
  end.box(1.29,10.46,-5.61,1.34,.22,1.21,stone)
  for(const [z,w,h,title] of [[234.4,8.3,6.97,'HOTEL'],[226.14,8.05,6.43,'RAILWAY']]){
    const face=frontage(hotel.builder,-328.3+(z-238.6)*.06,z,1.511)
    face.box(0,h/2,.08,w,h,.24,plaster)
    face.box(0,.88,.22,w,1.76,.14,'#957f6a')
    gable(face,0,w,h)
    for(const y of [2,5.12])sash(face,0,y,3)
    face.box(0,h+1.42,.22,.54,.88,.09,iron)
    const [a,b]=face.point(0,.35)
    hotel.builder.sign(title,a,h+.41,b,w*.64,.65,plaster,iron,-1.511)
  }
  const tap=plot(20,6.74)
  range(tap,6.7,14,8.8,brick)
  for(const x of [-1.37,1.37])for(const y of [1.65,4.69,7.39])sash(tap,x,y)
  tap.label('RAILWAY TAP',0,3.2,.31,6.3,.76,'#513527',chalk)
  // The long garden break on the earlier plan survived between the public
  // house and the small tenements. Individual shop trades are illustrative.
  const garden=plot(27,55)
  garden.box(0,.035,-9,55,.062,18,'#83845a')
  for(const [u,w] of [[-16,23],[13,29]]){
    garden.body(u,-.32,w,1.44,.44,brick,'brick')
    garden.box(u,1.49,-.32,w+.15,.15,.61,stone)
  }
  for(const [u,v,h] of [[-21,-8,9],[-9,-12,13],[1,-9,8],[16,-8,11],[24,-13,9]])
    tree(s,...garden.point(u,v),h,1897)
  const fronts=[
    [82,88.7,10.4,9.18,brick,3],[88.7,94.1,8.3,8.88,brick,2],
    [94.1,99.3,9.2,8.62,'#a16c50',2],[99.3,104,10,6.85,plaster,2],
    [104,109.6,10.1,8.67,brick,2],[109.6,114.5,11.2,6.7,'#ae7554',2],
    [116.8,122.5,9,6.36,brick,2],[122.5,127.2,9.4,6.4,brick,2],
    [127.2,133,10.2,7.34,'#a96c50',2],[133,138.2,11,7.24,'#a56144',2],
    [138.2,143,8.2,6.32,brick,2],[143,153.4,9.1,6.85,plaster,3]
  ]
  for(const [i,[a,b,d,h,col,n]] of fronts.entries()){
    const w=b-a-.035,f=plot(a,w),{box}=f
    range(f,w,d,h,col,i%3?slate:clay)
    for(let j=0;j<n;j++)for(let y=h-1.57;y>3.5;y-=2.69)sash(f,w*((j+.5)/n-.5),y)
    const paint=['#33483e','#4d322c','#3e4750','#63503c'][i%4],door=i%2?-.5*w+1:.5*w-1
    box(0,1.58,.11,w,3.16,.22,paint)
    box(0,1.75,.24,w-.56,2.12,.1,glass)
    for(let j=0;j<=n*2;j++)box((w-.53)*(j/(2*n)-.5),1.73,.32,.074,2.16,.1,paint)
    for(const y of [.63,2.38,2.87])box(0,y,.34,w,.1,.14,paint)
    box(door,1.33,.4,1.24,2.66,.17,paint)
    box(door,1.68,.51,.87,1.38,.08,glass)
    box(door,.14,.6,1.35,.28,.91,stone)
    box(0,3.32,.39,w+.1,.18,.71,paint)
    if([3,5,6,8,10].includes(i)){
      for(let j=0;j<12;j++)box(w*((j+.5)/12-.5),2.88,1.18,w/12,.053,1.94,j%2?chalk:i%3?'#999671':'#915d4a',0,0,.31)
      box(0,2.47,2.1,w,.25,.08,chalk)
      for(const k of [-1,1])box(k*(w/2-.17),2.25,1.19,.052,.052,1.98,iron,0,0,-.28)
    }
  }
}

// Oxford Archaeology, Worcester Street Car Park (2008), figs 8–10 and
// 21–22. The 1900 OS retains the Goods Wharf basin missing on later maps.
// All points in this section are BNG metres relative to E451000 N206500.
export function wharf(s){
  const timber='#604a36',coping='#c4bba8',coal='#343334'
  const {box,cyl,block}=s
  function span(x,z,X,Z){
    const length=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
    return {...frontage(s,(x+X)/2,(z+Z)/2,a),length}
  }
  function bank(points,h){
    for(let i=1;i<points.length;i++){
      const f=span(...points[i-1],...points[i])
      f.box(0,h/2,0,f.length+.18,h,.51,h>1?'#988871':'#857967')
      f.box(0,h+.065,0,f.length+.2,.13,.63,coping)
      const n=Math.ceil(f.length/1.6)
      for(let j=0;j<n;j++){
        const u=f.length*((j+.5)/n-.5)
        f.box(u,h+.14,0,f.length/n-.034,.056,.61,j%3?stone:trim)
        if(h>1)block(...f.point(u,0),f.length/n,.54)
      }
    }
  }
  // Berths widened at the Y junction north of Worcester Street bridge.
  function channel(points,width){
    for(let i=1;i<points.length;i++){
      const f=span(...points[i-1],...points[i])
      s.footprints.push([f.point(-f.length/2,-width/2),f.point(f.length/2,-width/2),
        f.point(f.length/2,width/2),f.point(-f.length/2,width/2)])
      for(let j=1;j<f.length;j+=2){
        const u=j-f.length/2
        // Leave a clear path over the canal at Bridge 245.
        const [x,z]=f.point(u,0)
        if(Math.abs(x+103+.74*(z-206))<7&&Math.abs(z-206)<12)continue
        for(let v=1-width/2;v<width/2;v+=2)block(...f.point(u,v),2,2,false)
      }
    }
  }
  channel(basin,10)
  channel(berth,8)
  bank([[-149,162],[-139,181],[-106,210],[-90,220],[-61,231],[-30,238],[4.5,250],[7.5,240],[-28,228],[-59,221],[-86,210],[-100,202],[-124,182],[-117,182],[-102,179]],.37)
  bank([[-102,171],[-119,174],[-131,174],[-140,158]],.37)
  // New Road boundary wall, the merchant yards and rear of George Street Mews.
  bank([[-100,225],[-79,231],[-50,242],[-12,260],[24,279],[38,287]],2.15)
  bank([[-51,203],[-11,209],[18,218],[40,230]],2.48)
  bank([[50,247],[62,256],[69,267],[74,282],[81,304]],2.25)
  bank([[56,298],[70,306]],1.84)

  const bridge=frontage(s,-103,206,-.84)
  bridge.box(0,.35,0,16,.68,11,'#9c907b')
  for(const k of [-1,1]){
    bridge.box(0,1.19,k*5.27,16,1.1,.57,stone)
    bridge.box(0,1.8,k*5.27,16,.19,.71,trim)
    for(let j=-7;j<=7;j++){
      block(...bridge.point(j,k*5.27),1,.59)
      bridge.box(j,.51,k*5.59,.87,.28,.12,trim,0,-.055*j)
    }
    for(let i=0;i<6;i++)bridge.box(k*(8.5+i),.33-i*.058,0,1.02,.66-i*.116,10.4,'#9c907b')
  }

  // Canal-side warehouses. Loading doors occupy both floors. The post-1900
  // warehouse adjoining the north side of Bridge 245 is absent.
  function store(x,z,w,d,a,h,bays){
    const f=frontage(s.level(x,z),x,z,a)
    f.body(0,0,w,h,d,'#aa7857','brick')
    for(const k of [-1,1]){
      f.prism(k*(w/2-.14),h,0,.28,d*.258,d,brick)
      f.box(0,h+d*.129,k*d/4,w+.49,.21,d*.58,slate,0,0,k*.477)
      f.box(0,h,k*d/2,w+.42,.22,.36,iron)
      for(let j=0;j<bays;j++){
        const u=((j+.5)/bays-.5)*w,v=k*d/2
        for(let l=0;l<2;l++){
          const y=(l+.5)*h/2
          if(j===1||j===bays-2){
            f.box(u,y,v,2.33,h*.49,.24,'#48392d')
            for(let p=-4;p<=4;p++)f.box(u+p*.24,y,v+k*.17,.22,h*.47,.09,timber)
            for(const t of [-1,1])f.box(u,y+t*h*.16,v+k*.23,2.18,.1,.072,iron)
          }else{
            f.box(u,y,v,1.36,1.64,.18,glass)
            for(let p=-1;p<=1;p++)f.box(u+p*.35,y,v+k*.12,.053,1.65,.07,iron)
            for(const t of [-1,1])f.box(u,y+t*.31,v+k*.12,1.36,.059,.07,iron)
            f.box(u,y-.86,v,1.56,.16,.44,trim)
          }
        }
      }
    }
    f.box(0,h+.258*d,0,w+.42,.2,.31,'#75655d')
  }
  // Warehouses west of Tidmarsh Lane. Leave the crossing clear at both ends.
  store(-125.8,257,27,11,1.11,9.4,8)
  store(-101.8,310,47,14,1.14,8.8,13)
  store(-121.1,278,24,8,-.39,6.1,6)
  store(-77,207.7,18,7.4,.389,7.3,6)
  store(-92,174,24,12,-.19,8.1,7)
  store(-120,158.8,29,7,-.17,6.82,8)
  store(-151.8,177,20,7,1.29,7.3,5)
  store(-143.7,201,26,7,1.24,7.1,7)
  store(-129.4,217,16,7,.29,6.33,5)
  // Terraced houses bounding the wharf on the north, with garden divisions.
  for(let i=0;i<10;i++){
    const x=-46+i*5.75,z=195.4+i*.93,h=5.9+i%3*.46
    const f=frontage(s.level(x,z),x,z,.16)
    f.body(0,0,5.73,h,8.4,i%3?'#ab6747':'#b99168','brick')
    for(const k of [-1,1]){
      f.box(0,h+1.09,k*2.1,5.76,.2,4.92,slate,0,0,k*.477)
      for(const u of [-1.3,1.3])for(const y of [1.69,4.47]){
        if(u<0&&y<2){
          f.box(u,1.22,k*4.2,1.35,2.44,.29,timber)
          f.box(u,2.15,k*4.36,1.13,.36,.09,glass)
        }else{
          f.box(u,y,k*4.2,1.27,1.58,.29,stone)
          f.box(u,y,k*4.35,1.08,1.42,.08,glass)
          f.box(u,y,k*4.41,.05,1.42,.055,trim)
          f.box(u,y,k*4.41,1.08,.07,.055,trim)
        }
      }
    }
    f.box(2.34,h+2,0,.89,2.43,1.08,brick)
    f.box(2.8,.68,5.77,.14,1.36,3.14,timber)
  }
  // Coal staithes and stacks of timber face onto the open cart way.
  for(const [x,z,a,n] of [[-62,214,.32,2],[-32,217,.19,4],[2,227,.25,4],[25,245,.42,3],[-22,249,.42,2]]){
    const f=frontage(s,x,z,a)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*4.2
      f.box(u,.86,-1.98,4.24,1.72,.24,timber)
      for(const k of [-1,1]){
        f.box(u+k*2.06,.85,0,.13,1.7,4.1,timber)
        f.box(u+k*2.06,1.01,1.93,.23,2.02,.23,iron)
      }
      block(...f.point(u,0),4.1,4)
      f.box(u,.47,0,3.95,.92,3.82,coal)
      for(let j=0;j<36;j++){
        const du=(j%6-2.5)*.58,dv=(Math.floor(j/6)-2.5)*.6
        const y=1.85-.42*Math.hypot(du,dv)+((j*7+i)%11)*.029
        f.box(u+du,y,dv,.82,.76,.85,['#343435','#373436','#292828'][j%3],j*.74,j*.42,j*.67)
      }
    }
  }
  for(let j=0;j<9;j++)box(38,.21+j*.19,260,10-j*.12,.17,2.24,j%2?'#916847':'#b88858',-.43)
  block(38,260,10,4)
  // Weighbridge and small brick office beside the New Road entrance.
  const scales=frontage(s.level(48,281),48,281,.48)
  scales.body(-5,0,4.4,3.43,4.1,brick,'brick')
  for(const k of [-1,1])scales.box(-5,3.96,k,4.85,.19,2.53,slate,0,0,.48*k)
  scales.box(-5,2,2.09,2.94,1.42,.16,glass)
  for(let i=-2;i<=2;i++)scales.box(-5+i*.53,2,2.2,.07,1.42,.07,trim)
  scales.box(0,.1,0,3.1,.18,6.5,iron)
  for(let i=-8;i<=8;i++)scales.box(0,.21,i*.36,2.89,.065,.32,'#63584a')
  for(const x of [41,54]){
    const z=288+(x-41)*.55
    box(x,1.47,z,.95,2.94,.95,stone)
    box(x,3,z,1.21,.24,1.21,trim)
    block(x,z,.95,.95)
  }
  // Narrowboat moored at the head of the arm as in the c.1900 views.
  const boat=frontage(s,-8,237.2,.33)
  boat.box(0,.48,0,18.9,.8,2.01,'#372e29')
  for(const k of [-1,1]){
    boat.box(0,.98,k*.99,18.9,.29,.11,'#5a3627')
    boat.box(0,1.15,k*.99,19,.09,.15,'#c8a66b')
    for(let j=0;j<5;j++)boat.box(k*(9.52+j*.21),.58,0,.26,1.04,1.99-j*.32,iron)
  }
  boat.box(-6.8,1.63,0,4.14,1.5,1.96,'#854438')
  boat.box(-6.8,2.4,0,4.36,.19,2.2,'#d6c7ad')
  boat.cylinder(-7.9,2.96,0,.15,.15,1.15,iron)
  for(let i=-4;i<8;i++)boat.box(i,.91,0,1.22,.62,1.74,coal,0,i*.14)
  for(const [x,z] of [[-90,210],[-51,222],[-28,227],[-8,234],[6,238]]){
    cyl(x,.69,z,.15,.21,.82,iron)
    cyl(x,1.09,z,.28,.28,.12,iron)
  }
}
