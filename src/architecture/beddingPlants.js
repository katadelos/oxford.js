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

// A runner roots behind the rim, arches over the rail and folds back.
// The young leaves at the end hang edge-on. The older blades above it
// show their shallow cups, veins radiating into five scalloped lobes.
export function trailing(f,x,y,z,rail,drop,lean,tint){
  const draw=mouldings(f,95)
  const path=[[x,y,z],[x+lean*.19,y+.173,z+.109],[x+lean*.31,y+.235,rail+.015],
    [x+lean*.68,y+.181,rail+.101],[x+lean*.93,y+.065,rail+.139],
    [x+lean,y-.43*drop,rail+.118],[x+lean*.71,y-drop,rail+.097]]
  for(let i=1;i<path.length;i++){
    const base=path[i]
    f.beam(...path[i-1],...base,.008,stem)
    for(const k of [-1,1]){
      const r=i===6?.041:i===5?.061:.079
      const a=k*(i%2?.64:1.11),c=Math.cos(a),s=Math.sin(a)
      const eye=[base[0]+k*.083,base[1]+.036-i*.009,base[2]+.066]
      f.beam(...base,...eye,.004,stem)
      const v=(t,u)=>{
        const d=t*r*Math.cos(u),b=t*r*Math.sin(u)
        return [eye[0]+b*c+d*s,eye[1]+(b*s-d*c)*(.15+i*.14),
          eye[2]+d*(.91-i*.131)-t*t*.018+.008*Math.cos(5*u)]
      }
      for(let j=-2;j<=2;j++){
        const a=j*1.03,mid=v(.57,a),l=v(.71,a-.515),h=v(.71,a+.515)
        const col=greens[(j+2+i)%5]
        draw(col,eye,l,mid)
        draw(col,eye,mid,h)
        draw(col,l,v(.99,a-.202),v(1.06,a),mid)
        draw(greens[(j+3+i)%5],mid,v(1.06,a),v(.96,a+.244),h)
      }
    }
    if(i===3||i===5&&drop>.29){
      const u=base[0]-.07,v=base[1]+.073,w=base[2]+.129
      f.beam(...base,u,v,w,.006,stem)
      for(let j=0;j<5;j++){
        const a=tau*j/5
        const bud=[u+.041*Math.cos(a),v+.037*Math.sin(a),w+.026]
        f.beam(u,v,w,...bud,.003,stem)
        blossom(draw,...bud,.031,new Color(tint),.22)
      }
    }
  }
}
