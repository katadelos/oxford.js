import {placed} from '../core/placement.js'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'

export const stone='#c8b18d',trim='#e0cda8',shade='#ad926c',lead='#626367',pane='#394449',oak='#55331e'
const pi=Math.PI,D=[-1,1],iron='#3e3834',dark='#6e5d49',gold='#c19b4d'
export const face=(p,x,z,a=0)=>placed(p,x,z,a,0)

export function light(f,x,y,w,h,n=2,transom=false){
  f.box(x,y,.044,w+.27,h+.28,.139,shade)
  f.box(x,y,.117,w+.14,h+.09,.116,dark)
  f.box(x,y,.168,w,h,.054,pane)
  const top=y+h/2
  for(let i=0;i<=n;i++){
    const u=x-w/2+w*i/n
    f.box(u,y,.194,.106,h+.143,.171,trim)
    if(i<n)for(const k of D)f.beam(u+(1+k)*w/(2*n),top-.18,.213,u+w/(2*n),top,.213,.078,trim)
  }
  for(let j=1;j<=3;j++)f.box(x,y+h*(j/4-.5),.206,w,.029,.036,iron)
  if(transom)f.box(x,y+.126,.21,w,.115,.172,trim)
  f.box(x,top+.112,.14,w+.46,.14,.39,trim)
  for(const k of D)f.box(x+k*(w/2+.167),top-.071,.126,.111,.336,.292,trim)
  f.box(x,y-h/2-.086,.109,w+.41,.139,.309,trim)
}

function bud(f,x,y,z,r){
  f.box(x,y,z,r*2.15,r*1.35,r*2.15,shade)
  f.cyl(x,y+r*1.36,z,r*.55,r*.87,r*1.88,trim,7)
  f.ball(x,y+2.7*r,z,.76*r,.92*r,.76*r,stone)
}

// Buckler, BL Add MS 36423 f.37, reproduced in Mardell, Oxoniensia
// 83 (2018) fig.12. Convex crowns over concave shoulders with a
// separate projecting coping. The gablets are blind above the windows.
export function gablets(f,w,y,n,uniform=false){
  const step=w/n
  for(let i=0;i<n;i++){
    const x=step*(i+.5)-w/2,r=step*.458,h=r*(uniform||i%2?1.35:1.17)
    const profile=[[1,0],[1,.18],[.83,.21],[.68,.32],[.61,.49],[.61,.55],[.47,.55],[.43,.72],[.29,.86],[.085,.98],[0,1]]
    for(let j=1;j<profile.length;j++){
      const [u,v]=profile[j-1],[a,b]=profile[j]
      if(b>v)f.box(x,y+h*(v+b)/2,-.034,r*(a+u),h*(b-v)+.012,.35,stone)
      for(const k of D)f.beam(x+k*u*r,y+v*h,.14,x+k*a*r,y+b*h,.14,.135,trim)
    }
    bud(f,x,y+h,.025,.143)
  }
}

function arc(f,x,y,z,r,h,t,c){
  for(let i=0;i<12;i++){
    const pt=j=>[x+r*Math.cos(j*pi/12),y+h*Math.sin(j*pi/12),z]
    f.beam(...pt(i),...pt(i+1),t,c)
  }
}

function arms(f,x,y,z){
  f.box(x,y,z,.69,.68,.143,shade)
  f.ball(x,y-.2,z+.058,.342,.32,.106,shade)
  f.ball(x,y,z+.109,.305,.378,.095,'#883c36')
  for(const k of D)f.beam(x,y+.146,z+.192,x+k*.24,y-.017,z+.192,.073,gold)
  f.box(x,y+.409,z+.048,.813,.08,.21,trim)
  for(const i of [-1,0,1])f.ball(x+i*.238,y+.519,z+.077,.066,.103,.067,gold)
}

export function door(f,x,h=2.46){
  f.box(x,h/2-.17,.072,1.35,h+.38,.16,oak)
  for(let i=-3;i<=3;i++)f.box(x+i*.162,h/2,.168,.026,h,.034,iron)
  for(const y of [.4,h-.31])f.box(x,y,.183,1.28,.063,.047,iron)
  f.ball(x+.39,1.18,.212,.067,.067,.067,gold)
  for(const k of D)f.box(x+k*.76,h/2-.13,.12,.19,h+.32,.34,trim)
  f.box(x,h+.069,.137,1.89,.189,.383,trim)
  arc(f,x,h+.12,.11,.898,.31,.144,stone)
}

// The projecting octagonal bays have flat central lights and splayed
// returns. The stone aprons of the street gate carry gilded tracery.
function bay(f,x,y,w,h,gate=false){
  const b=face(f,x,0),r=w/2
  for(const j of [-1,0,1]){
    const side=face(b,j*.385*w,w*(j?.207:.322),j*pi/4)
    const width=(j?.326:.54)*w,n=j?2:3,step=width/n
    side.box(0,y+h/2,-.56,width,h,1.13,stone)
    light(side,0,y+h/2,width-.16,h-.43,n,true)
    for(const v of [y,y+h])side.box(0,v,.06,width+.16,.184,.42,trim)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*step,a=gate?y-.421:y+h+.417
      side.box(u,a,.033,step,.619,.168,gate?'#746440':dark)
      for(const k of D){
        side.beam(u,a+.27,.178,u+k*.485*step,a,.178,.074,gate?gold:trim)
        side.beam(u,a-.27,.178,u+k*.485*step,a,.178,.074,gate?gold:trim)
      }
    }
    side.box(0,gate?y-.78:y+h+.76,.065,width+.18,.123,.47,trim)
  }
  if(gate){
    for(let i=0;i<5;i++)b.cyl(0,y-1.43+i*.147,0,r*(.57+.088*i),r*(.46+.088*i),.161,shade,8,0,0,pi/8)
    b.cyl(0,y+h+.36,0,.4,r*.824,1,lead,8,0,0,pi/8)
  }else{
    b.cyl(0,y/2-.44,0,r*.69,r*.69,y+.9,stone,8,0,0,pi/8)
    b.cyl(0,y+h+.09,0,r*.77,r*.79,.22,lead,8,0,0,pi/8)
    const base=face(b,0,r*.644)
    door(base,0,2.15)
    arms(base,0,2.99,.205)
  }
}

// Oriel Street postcard c.1905, Oxford History, and Geograph 8143743.
// Inset arch with the gate leaves open along the passage.
export function gatehouse(f,w,street){
  for(const y of [4.57,9.43,13.39])f.box(0,y,.083,w,.203,.43,trim)
  for(let i=-2;i<=2;i++){
    f.box(i*w/5,14.13,.03,w*.109,.78,.52,stone)
    f.box(i*w/5,14.53,.03,w*.123,.112,.65,trim)
  }
  for(const k of D){
    f.box(k*2.2,2.18,.127,.226,4.62,.298,trim)
    f.box(k*2.25,.436,.18,.59,1.01,.596,shade)
    f.box(k*(w/2-.19),6.93,.116,.385,13.66,.403,stone)
    f.ball(k*(w/2-.28),13.12,.343,.15,.19,.206,shade)
  }
  f.box(0,4.42,.148,4.63,.155,.341,shade)
  arc(f,0,2.61,.223,2.04,1.36,.184,trim)
  arc(f,0,2.61,.126,2.25,1.6,.156,shade)
  if(street)bay(f,0,5.78,3.64,3.04,true)
  else light(f,0,7.08,3.36,2.91,4,true)
  light(f,0,11.36,2.61,2.15,4)
  arms(f,0,4.85,street?1.25:.236)
}

// A continuous outline for both the cut glass and the mouldings.
function pointed(x,y,w,rise,n=6){
  const r=rise*rise/w+w/4,angle=Math.asin(rise/r)
  return Array.from({length:2*n+1},(_,j)=>{
    const t=angle*(1-Math.abs(j-n)/n)
    return [x+Math.sign(j-n)*(w/2-r+r*Math.cos(t)),y+r*Math.sin(t)]
  })
}
export function greatLights(f,centres,y,w,h,glass){
  function mould(pts,z,t,c){
    for(let i=1;i<pts.length;i++)f.beam(...pts[i-1],z,...pts[i],z,t,c)
  }
  const rise=w*.61,spring=y+h-rise,step=w/3
  for(const x of centres){
    const shape=[[x-w/2,y],...pointed(x,spring,w,rise),[x+w/2,y]]
    glass.add({point:(u,v)=>[u,v+.054]},shape,x,y,w,h,'choir')
    mould(shape,.132,.275,dark)
    mould(shape,.233,.154,trim)
    mould(pointed(x,spring,w+.39,rise+.213),.139,.135,shade)
    f.box(x,y-.062,.125,w+.48,.182,.437,trim)
    for(const k of D)f.box(x+k*step/2,(y+spring)/2,.201,.121,spring-y,.158,trim)
    for(let i=-1;i<=1;i++){
      mould(pointed(x+i*step,spring-step*.38,step,step*.613,4),.24,.106,trim)
      for(let j=1;j<(spring-y-.32)/.58;j++)f.box(x+i*step,y+j*.58,.162,step,.036,.03,iron)
    }
    arc(f,x,spring+rise*.32,.217,w*.152,w*.163,.117,trim)
    arc(f,x,spring+rise*.32,.217,w*.152,-w*.163,.117,trim)
  }
}

function figure(f,x,y,z){
  f.cyl(x,y+.62,z,.213,.392,1.24,trim,9)
  f.ball(x,y+1.23,z,.32,.269,.214,trim)
  f.ball(x,y+1.66,z,.195,.255,.208,trim)
  f.cyl(x,y+1.874,z,.235,.174,.136,shade,9)
  for(const k of D)f.beam(x+k*.272,y+1.29,z,x+k*.192,y+.72,z+.118,.132,trim)
  f.box(x,y-.09,z,.972,.189,.72,stone)
  f.cyl(x,y+2.16,z,.448,.565,.255,trim,8)
  f.cyl(x,y+2.48,z,.114,.437,.476,stone,8)
  bud(f,x,y+2.79,z,.11)
}

// Oxford Archaeology conservation statement (2013) p.21 records
// rebuilding in 1897. Country Life, "A royal foundation", east range,
// and Victorian Web Oriel 3.jpg. Figure carving and inscription simplified.
function portico(f){
  f.box(0,12.09,.11,3.49,4.36,.68,stone)
  f.cyl(0,14.19,.049,1.468,1.468,.38,stone,18,0,pi/2)
  arc(f,0,14.18,.366,1.68,1.21,.196,trim)
  arc(f,0,14.18,.236,1.529,1.08,.538,stone)
  f.box(0,14.16,.24,3.94,.226,.844,trim)
  arms(f,0,14.65,.464)
  f.box(0,11.73,.461,1.42,2.59,.182,dark)
  figure(f,0,10.36,.86)
  f.box(0,10.23,.646,1.72,.298,1.22,trim)
  f.box(0,3.12,.308,2.8,3.89,.42,oak)
  for(let i=-6;i<=6;i++)f.box(i*.199,3.16,.524,.024,3.78,.025,iron)
  for(const y of [1.86,3.54])f.box(0,y,.555,2.76,.092,.055,iron)
  for(const k of D)f.ball(k*.234,2.75,.617,.089,.089,.082,gold)
  for(let i=0;i<7;i++){
    const y=.194*i
    f.box(0,y+.017,3.55-i*.177,5.47,.264,1.64-i*.166,stone)
    f.box(0,y+.115,4.34-i*.26,5.49,.101,.132,trim)
  }
  f.box(0,.58,1.34,5.51,1.54,2.75,shade)
  f.block(0,1.96,5.54,3.89)
  for(const k of D){
    f.box(k*1.375,3.26,2.41,.392,3.94,.575,trim)
    f.box(k*1.375,1.69,2.41,.54,.654,.68,stone)
    const wing=face(f,k*2.11,2.08,k*.62)
    wing.box(0,3.25,-.062,1.82,3.83,.37,stone)
    wing.box(0,3.11,.148,.968,2.38,.12,shade)
    arc(wing,0,4.14,.266,.511,.31,.14,trim)
    f.box(k*2.78,3.26,.817,.394,3.86,1.77,stone)
    figure(f,k*.953,6.21,2.16)
  }
  for(let i=0;i<14;i++){
    const t=(i+.5)*pi/14,u=Math.cos(i*pi/14),v=Math.cos((i+1)*pi/14)
    const y=4.16+.743*Math.sin(t)
    f.box((u+v)*.61,(y+5.08)/2,2.412,(u-v)*1.22+.023,5.08-y,.451,stone)
  }
  arc(f,0,4.16,2.58,1.22,.743,.189,trim)
  for(const y of [5.02,5.79,6.24])f.box(0,y,1.32,5.76,.173,2.82,trim)
  f.box(0,5.42,1.32,5.65,.72,2.75,shade)
  f.sign('REGNANTE CAROLO',0,5.43,2.709,5.34,.53,stone,dark)
  for(let i=-6;i<=6;i++)f.cyl(i*.427,6.01,2.59,.08,.097,.45,stone,6)
  f.cyl(0,4.71,1.37,.036,.036,.69,iron,6)
  f.cyl(0,4.21,1.37,.156,.112,.36,{gas:'#e3c888'},6)
}

export function hall(f){
  const glass=churchGlass()
  greatLights(f,[-9.12,-5.55,-1.98,1.98,5.55,9.12],3.79,2.73,4.66,glass)
  f.add(glass.mesh())
  f.box(0,10.53,.14,29.44,.23,.56,trim)
  for(let i=-7;i<=7;i++)f.box(i*1.911,10.251,.215,.237,.39,.491,shade)
  for(const k of D){
    gablets(face(f,k*8.32,0),12.98,10.64,4,true)
    bay(f,k*12.643,3.72,3.68,5.6)
    for(const x of [4.42,8.67])light(f,k*x,1.101,1.21,1.26)
    f.cyl(k*7.36,5.34,.326,.081,.081,10.47,iron,8)
    f.box(k*7.36,9.972,.302,.347,.489,.428,iron)
    const x=k*6.01
    f.cyl(x,13.89,-4.98,.876,1.12,2.18,lead,8)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      f.cyl(x+.88*Math.sin(a),15.46,-4.98+.88*Math.cos(a),.091,.096,1.21,trim,6)
    }
    for(const y of [14.91,16.03])f.cyl(x,y,-4.98,1.09,1.09,.174,lead,8)
    f.cyl(x,16.49,-4.98,.08,1.17,.846,lead,8)
    f.cyl(x,17.27,-4.98,.031,.058,.961,iron,6)
  }
  portico(f)
}
