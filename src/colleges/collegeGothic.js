import {stoneWindow} from '../core/sash.js'
import {site} from '../core/site.js'
import {ash,trim,shadow,stone,pane,iron,cream,pi,sides} from '../districts/central/highSouthStone.js'

const buff='#d1bc97',smoke='#575451'
export function range(at,x,z,w,turn=0){
  const f=site(0,0,...at(x,z),at.bearing-turn)
  f.w=w
  return f
}

export function tip(f,x,y,z,h,r){
  f.cyl(x,y+h*.19,z,r,r,h*.38,buff,4,0,0,pi/4)
  f.cyl(x,y+h*.384,z,r*1.18,r*1.18,h*.045,trim,4,0,0,pi/4)
  f.cyl(x,y+h*.69,z,.017,r,h*.596,buff,4,0,0,pi/4)
  for(let j=1;j<6;j++){
    const R=r*(1-j/6)
    f.cyl(x,y+h*(.38+.1*j),z,R,R+r*.23,h*.028,trim,4,0,0,pi/4)
  }
  f.ball(x,y+h,z,r*.19,r*.31,r*.19,cream)
}
export function crest(f,w,y,n){
  f.box(0,y-.16,0,w,.32,.62,shadow)
  f.box(0,y,.04,w+.13,.19,.77,trim)
  f.box(0,y+.37,0,w,.68,.41,ash)
  const pitch=w/(n-.5)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*pitch
    f.box(x,y+.95,0,pitch*.5,.57,.42,buff)
    f.box(x,y+1.26,0,pitch*.55,.12,.49,trim)
  }
}
export function lancet(f,x,y,w,h,n,rise,louvre=false){
  if(!louvre)return stoneWindow(f,x,y+h/2,w,h,n,trim,pane,{kind:'tracery',rows:Math.ceil(h/.41),bars:h>5?2:1,rise})
  const Y=y+h-rise,r=w/2
  f.box(x,(Y+y)/2,.074,w,Y-y,.14,iron)
  for(let j=0;j<9;j++){
    const t=(j+.5)/9
    f.box(x,Y+t*rise,.076,w*(1-t*t),rise/9+.01,.145,iron)
  }
  for(const k of sides){
    const u=t=>x+k*(r+.063)*(1-t*t)
    f.box(u(0),(y+Y)/2,.168,.18,Y-y,.27,trim)
    for(let j=0;j<6;j++)f.beam(u(j/6),Y+j*rise/6,.18,u((j+1)/6),Y+(j+1)*rise/6,.18,.18,trim)
  }
  f.box(x,y-.083,.146,w+.47,.18,.43,trim)
  for(let v=y+.16;v<Y;v+=.236)f.box(x,v,.175,w,.082,.096,smoke,0,0,.32)
  if(n===1)return
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5),height=Y-y+rise*Math.sqrt(1-Math.abs(i*2/n-1))
    f.box(u,y+height/2,.225,.082,height,.118,buff)
    if(i<n)for(const k of sides)f.beam(u+w/n*(k===1?1:0),Y-.59,.24,u+w/n/2,Y-.21,.24,.089,trim)
  }
  for(const v of [.48,.84])f.box(x,y+(Y-y)*v,.226,w,.093,.143,buff)
}

