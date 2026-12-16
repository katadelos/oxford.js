import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// Oxford History, Broad Street south-side survey and Kelly's 1896–97.
// Before the Baker House and Boswell redevelopments. Frontage divisions
// within the lost plots and the shop displays are interpretations.
const pale='#e3d2b0',stone='#c1ab87',buff='#b69a74',ash='#d4c09c',slate='#545358'
const red='#9d4e37',cream='#e8ddc2',green='#244538',iron='#272e2b',oak='#553123',glass='#36464a',gold='#e0bb77'
const pi=Math.PI,D=[-1,1]
function base(s,x,z,X,Z){
  return [placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
}
function roof(f,w,d,h,r,c=slate){
  for(const k of D){
    f.gable(k*(w/2-.13),h,d/2,.27,r,d,stone)
    f.box(0,h+r/2,d/2+k*d/4,w+.09,.135,Math.hypot(d/2,r)+.19,c,0,0,k*Math.atan2(r,d/2))
  }
  f.box(0,h+r,d/2,w+.17,.16,.21,c)
}
function sash(f,x,y,w,h,n=3,t=cream){
  const b=f.box
  b(x,y,0,w+.24,h+.22,.19,t)
  b(x,y,-.115,w,h,.079,glass)
  for(let i=1;i<n;i++)b(x+w*(i/n-.5),y,-.179,.036,h,.056,t)
  for(let i=-1;i<=1;i++)b(x,y+i*h/4,-.184,w,i?.038:.082,.052,t)
  b(x,y-h/2-.11,-.145,w+.46,.147,.342,ash)
}
function door(f,x,col){
  f.box(x,1.51,-.07,1.44,3.03,.22,pale)
  f.box(x,1.43,-.219,1.21,2.89,.091,col)
  for(const k of D)for(const y of [.69,1.88])f.box(x+k*.268,y,-.286,.424,.96,.059,oak)
  f.box(x,2.66,-.29,1.12,.43,.049,glass)
  f.box(x,3.08,-.15,1.73,.19,.7,ash)
  f.ball(x+.39,1.19,-.348,.065,.068,.061,gold)
}
function peak(f,x,y,w,r){
  f.gable(x,y,.03,.35,r,w,stone,pi/2)
  for(const k of D)f.beam(x+k*w/2,y,-.2,x,y+r,-.2,.19,pale)
}
function display(f,w,name,no){
  const b=f.box,c=[green,'#692f29','#293a47',oak,'#384036'][no%5]
  const k=no%2?1:-1,x=-k*.67,u=k*(w/2-.78),L=w-1.68
  b(0,1.73,-.14,w-.09,3.48,.39,c)
  b(u,1.56,-.36,1.08,2.89,.11,oak)
  b(u,1.95,-.425,.83,1.71,.043,glass)
  b(u,.63,-.432,.84,.63,.052,c)
  b(u-.37*k,1.12,-.5,.06,.46,.084,gold)
  b(x,1.82,-.348,L,2.29,.08,'#283439')
  for(const d of D){
    b(d*(w/2-.155),1.7,-.35,.216,3.39,.39,c)
    for(const y of [.31,2.92])b(d*(w/2-.155),y,-.39,.31,.24,.49,c)
    b(x+d*(L/2-.048),1.91,-.491,.091,2.43,.13,c)
  }
  const n=Math.max(2,Math.round(L/1.12))
  for(let j=1;j<n;j++)b(x+L*(j/n-.5),1.86,-.54,.049,2.29,.082,c)
  for(const y of [.66,2.57])b(x,y,-.5,L,.076,.152,c)
  b(0,3.73,-.33,w+.06,.17,.74,c)
  for(const y of [3.067,3.58])b(0,y,-.584,w-.06,.032,.073,gold)
  f.sign(name,0,3.32,-.603,w-.11,.5,c,'#f5dda3',pi)
  if(no)f.sign(String(no),u,2.825,-.546,.51,.267,c,pale,pi)
  const colours=['#9e5637','#aa9967','#44604e','#653c35','#beb7a4']
  if([7,11,21,23,27].includes(no)){
    for(let j=0;j<3;j++){
      b(x,.78+j*.446,-.433,L,.052,.17,oak)
      for(let i=0;i<(L-.32)/.151;i++)b(x-L/2+.18+i*.151,.96+j*.446,-.426,.132,.291+((i+j)%3)*.043,.086,colours[(i*3+j)%5])
    }
  }else if(no===9){
    for(const d of D)for(let i=0;i<20;i++){
      const a=i*pi/10,A=a+pi/10
      f.beam(x+d*.79+.499*Math.sin(a),1.29+.499*Math.cos(a),-.45,x+d*.79+.499*Math.sin(A),1.29+.499*Math.cos(A),-.45,.046,buff)
    }
    for(const [a,y,A,Y] of [[-.79,1.29,0,1.21],[0,1.21,.54,1.99],[.54,1.99,.79,1.29],[-.79,1.29,-.21,1.94],[-.21,1.94,.54,1.99],[0,1.21,-.21,1.94],[-.52,1.97,.01,1.97],[.54,1.99,.72,2.27]])
      f.beam(x+a,y,-.455,x+A,Y,-.455,.052,gold)
  }else{
    for(let j=0;j<n;j++){
      const v=x+L*((j+.5)/n-.5)
      b(v,.79,-.432,L/n*.81,.23,.16,buff)
      if(no===20){
        f.cyl(v,1.04,-.442,.194,.123,.29,red,8)
        for(let i=0;i<9;i++)f.ball(v+.19*Math.sin(i*5),1.28+i*.04,-.46,.094,.116,.08,i%3?green:colours[i%5])
      }else{
        b(v,1.25,-.436,L/n*.55,.68+.17*(j%3),.081,colours[(j+no)%5])
        b(v,1.17,-.49,L/n*.39,.068,.036,pale)
      }
    }
  }
}
export function broadSouth(s){
  const pts=[[264,92],[268,87.7],[273,85.28],[280,83.2],[287,81.86],[294,80.55],[301,79.88],[307,79.55],[313.4,79],[319.4,78.18],[326.4,77.61],[333,77.43],[340.24,78],[344.58,78.18],[349,78.6],[354.25,78.96],[355.53,79],[360.2,79.13],[365.26,79.24],[369.18,79.23],[373.74,79.16],[378.31,79.08],[382.24,78.87],[386.58,78.5],[390.73,78.04],[394.71,77.71],[396,77.55],[400.8,76.94],[404.47,76.46]]
  // Number, fascia, eaves, storeys above ground, depth and wall finish.
  const plots=[
    [0,'OXFORD DRUG CO.',10.6,2,10.2,ash],[0,'R. BUCKELL',10.6,2,10,stone],[1,'W. BAKER & CO.',11,2,12,cream],
    [2,'E. STANILAND',10.84,2,11,pale],[3,'W. C. GARDNER',10.84,2,10.48,stone],
    [4,'',11.69,2,13,red],[5,'',11.91,2,11.25,ash],[6,'',11.3,2,9.87,cream],
    [7,'WILLIAMS & NORGATE',11.3,2,10.8,cream],[8,'LINDSEY & SONS',11.3,2,12,cream],
    [9,'COXETER & SONS',10.69,2,12,red],[9,'COXETER  •  CYCLES',10.69,2,12,red],
    [11,'J. THORNTON & SON',10.2,2,11,pale],[12,'COURT-COLE',10.51,2,10.74,'#c18b68'],
    [13,'CASTELL & SON',11.13,2,8.41,buff],null,[14,'W. HERMAN',13.36,3,11.14,'#b37769'],
    [15,'BUOL',10.73,2,11,stone],[16,'G. F. WIGGINS',13.44,3,10.81,ash],
    [17,'A. HOLLIDAY',10.56,2,9.86,stone],[18,'ALLEN & YOUNG',10.56,2,10.27,stone],
    [19,'S. E. BERRILL',9.31,2,9.31,pale],[20,'J. T. FILSELL',9.31,2,8.7,pale],
    [21,'H. HARVEY',9.63,2,10.5,'#ad5542'],[22,'BOOKSELLER',9.95,2,10.4,cream],null,
    [23,'T. SHRIMPTON & SON',10.4,2,10.1,ash],[25,'WALKER',10.4,2,10.15,ash]]
  function shop(A,B,[no,name,h,n,d,col]){
    const [f,w]=base(s,...A,...B),b=f.box
    masonry(f,0,h/2-.41,d/2,w,h+.82,d,col,0,col===red?'brick':'ashlar')
    f.block(0,d/2,w,d)
    roof(f,w,d,h,no===26?4.47:2.67)
    b(0,h-.04,0,w+.13,.26,.51,pale)
    b(0,h-.38,0,w,.13,.31,stone)
    const stack=w*.5-.69
    b(stack,h+2.36,d*.5,1.18,3.58,.74,red)
    b(stack,h+4.04,d*.5,1.36,.18,.94,buff)
    for(const k of D)f.cyl(stack+k*.32,h+4.49,d*.5,.15,.18,.8,red)
    if(name)display(f,w,name,no)
    else{
      door(f,-w*.28,green)
      sash(f,w*.16,1.98,Math.min(w*.38,2.22),2.19,3)
      f.sign(no===26?'J. O. SANKEY':['HITCHINGS','BRISCOE','STARK'][no-4],-w*.28,1.62,-.357,1.01,.27,buff,iron,pi)
    }
    const bay=[9,16,17,18,25,26].includes(no)
    const nf=w>5.25&&!bay?Math.round(w/2.34):1
    for(let j=0;j<n;j++){
      const y=3.91+(h-3.91)*(j+.5)/n,H=Math.min(2.15,(h-3.91)/n*.63)
      if(bay){
        const v=w*.71
        b(0,y,-.31,v,(h-3.91)/n,.75,col)
        sash(placed(f,0,-.692,0,0),0,y,v-.38,H,no===9?5:3)
        b(0,y-H/2-.19,-.42,v+.14,.18,1,pale)
      }else for(let i=0;i<nf;i++)sash(f,w*((i+.5)/nf-.5),y,Math.min(1.94,w/nf*.6),H,nf===1?3:2)
    }
    if([9,17,18,26].includes(no)){
      peak(f,0,h,w-.12,2.63)
      sash(f,0,h+.83,Math.min(w*.32,1.46),.83,2)
    }
    if(no===9){
      for(const k of D)for(let j=0;j<5;j++){
        const u=(j-2)*w/5
        f.beam(u-k*w*.095,6.7,-.898,u+k*w*.095,7.9,-.898,.097,cream)
        f.beam(u-k*w*.095,4,-.898,u+k*w*.095,4.77,-.898,.077,cream)
      }
    }
    if(no===26||no===0||no===25){
      const side=placed(f,no===25?w/2:-w/2,d/2,no===25?-pi/2:pi/2,0)
      for(let i=-1;i<=1;i++)for(const y of [2,5.54,8.69])sash(side,i*d*.31,y,1.55,1.98)
      if(no===26)peak(side,0,h,d,4.47)
    }
  }
  plots.forEach((p,i)=>{if(p)shop(pts[i],pts[i+1],p)})
  shop([414.65,71.88],[426,69.12],[26,'',10.11,2,17.64,red])
  shop([426,69.12],[434.43,67.12],[27,'JAMES PARKER & CO.',12.37,3,16.9,ash])
  // Underwood's east range and Scott's west range. Central opening
  // retained through to the narrow yard beside the chapel.
  const [e,W]=base(s,434.43,67.12,479.3,54.9)
  const gate=1.13,d=10.86,h=13.02
  for(const k of D){
    const l=k<0?-W/2:gate+1.42,r=k<0?gate-1.42:W/2,u=(l+r)/2
    masonry(e,u,6.03,d/2,r-l,13.98,d,k===1?stone:ash,0,'ashlar')
    e.block(u,d/2,r-l,d)
    const count=k>0?6:7
    for(let j=0;j<count;j++){
      const x=l+(j+.5)*(r-l)/count
      for(let i=0;i<3;i++){
        const y=[2.54,6.81,10.85][i]
        sash(e,x,y,2.13,2.61,4,stone)
        e.box(x,y+.44,-.206,2.22,.138,.147,pale)
        e.box(x,y,-.21,.113,2.72,.143,pale)
        e.box(x,y+1.54,-.171,2.68,.164,.39,pale)
        sash(placed(e,x,d,pi,0),0,y,1.84,2.19)
      }
      if(j%2===0){
        peak(e,x,h,3.31,2.94)
        sash(e,x,h+.99,1.25,1.39,2)
        e.box(x,h+.88,1.1,2.77,1.83,2.31,stone)
        for(const a of D)e.box(x+a*.87,h+2.32,1.17,2.56,.15,2.68,slate,0,-a*.98)
      }else{
        e.box(x,h+2.91,6.01,1.86,4.24,.84,stone)
        for(let j=-1;j<=1;j++)e.box(x+j*.6,h+5.03,6,.47,1.12,.76,buff)
        e.box(x,h+5.59,6,2.19,.2,1.1,ash)
      }
    }
  }
  roof(e,W,d,h,3.68)
  for(const y of [4.51,8.92,12.87])e.box(0,y,0,W,.224,.66,pale)
  e.box(gate,8.65,d/2,2.87,8.8,d,stone)
  e.box(gate,9.56,-.32,4.39,10.74,.78,stone)
  for(const k of D){
    e.box(gate+1.66*k,2.22,-.21,.53,4.55,.93,pale)
    e.box(gate+k*2.06,7.54,-.43,.32,15.08,.74,ash)
    e.cyl(gate+k*2.06,15.83,-.43,.04,.34,1.78,pale,5)
    for(let j=0;j<12;j++){
      const a=j*pi/24,A=a+pi/24
      e.beam(gate+k*1.43*Math.cos(a),2.8+1.45*Math.sin(a),-.69,gate+k*1.43*Math.cos(A),2.8+1.45*Math.sin(A),-.69,.237,pale)
      const t=(a+A)/2
      e.box(gate+k*1.43*Math.cos(t),3.53+.725*Math.sin(t),-.21,1.44*(Math.cos(a)-Math.cos(A))+.015,1.47-1.45*Math.sin(t),.86,ash)
    }
  }
  for(const y of [6.83,10.96])sash(placed(e,gate,-.73,0,0),0,y,2.68,3.04,4)
  peak(placed(e,gate,-.71,0,0),0,14.88,4.35,3.29)
  e.cyl(gate,15.78,-.97,.53,.53,.23,iron,24,0,pi/2)
  // Martyrs' Cross, flush with the carriageway.
  for(let i=-4;i<=4;i++)for(const k of D){
    if(i===0&&k<0)continue
    s.box(329.85+(k===1?i*.277:0),.081,68.15+(k===-1?i*.277:0),.267,.048,.267,'#514843')
  }
}
