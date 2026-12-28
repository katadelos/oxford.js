// Generic pelargonium-like foliage and flower trusses. The species,
// spacing and colour are choices, including in the market bouquets.
import {Color} from 'three'
import {mouldings} from './nearby.js'

const greens=['#394c2e','#536632','#647542','#405e39','#728247'].map(c=>new Color(c))
const centre=new Color('#d5a459')
const stem={ornament:'#44542f'}
const tau=2*Math.PI

function blossom(draw,x,y,z,r,c,tilt){
  // Cup individual petals round the eye. The upper ones stand further
  // from the stalk and the low ones tip out towards the pavement.
  const p=(a,t,d)=>[x+r*t*Math.cos(a),y+r*(t*Math.sin(a)*.78+d*tilt),z+r*(d-t*Math.sin(a)*tilt)]
  for(let i=0;i<5;i++){
    const a=tau*i/5
    draw(c,[x,y,z],p(a-.67,.69,.2),p(a-.24,1,.26),p(a+.24,1,.31))
    draw(c,[x,y,z],p(a+.24,1,.31),p(a+.64,.69,.14))
  }
  draw(centre,p(0,.21,.08),p(tau/3,.21,.08),p(tau*2/3,.21,.08))
}

export function spray(f,x,y,z,index,tint,cut=false){
  const draw=mouldings(f,95),colour=new Color(tint)
  const h=(cut?.39:.287)+[.057,.012,.115,.061,0][index%5],lean=.051*Math.cos(index*2.4)
  const start=[x,y,z],head=[x+lean,y+h,z+.057]
  f.beam(...start,...head,.009,stem)
  const leaves=cut?9:12
  for(let i=0;i<leaves;i++){
    const a=index*1.7+2.4*i,u=Math.sin(a),v=Math.cos(a)
    const t=.08+i*.8/leaves,bud=[x+lean*t,y+h*t,z+.057*t]
    const reach=cut?.074:.098+.029*(i%3),drop=i<3&&!cut
    const point=(along,across,d)=>[bud[0]+along*u+across*v,bud[1]+d,bud[2]+along*v-across*u]
    const petiole=point(reach,0,drop?.045:.056)
    f.beam(...bud,...petiole,.006,stem)
    const r=cut?.027:.061,fall=drop?-.063:.047
    const l=point(reach+.033,-r,.069),b=point(reach+.043,r,.068)
    const p=point(reach+.059,0,.083),tip=point(reach+.115,0,fall)
    const edge=greens[(i+index)%5]
    draw(edge,petiole,p,l)
    draw(edge,petiole,b,p)
    draw(greens[(index+i+1)%5],l,p,tip,point(reach+.092,-r*.76,fall+.019))
    draw(edge,p,b,point(reach+.096,r*.69,fall+.016),tip)
  }
  if(!cut&&index%5===3)return
  for(let j=0;j<7;j++){
    const a=j*tau/6,r=j===6?0:.046
    const u=head[0]+Math.sin(a)*r,v=head[1]+(j===6?.069:.037),w=head[2]+Math.cos(a)*r
    f.beam(...head,u,v,w,.004,stem)
    blossom(draw,u,v,w,cut?.041:.033,colour,j===6?.81:.37)
  }
}
