import * as T from 'three'
import {face,pi,sides} from '../districts/central/highSouthStone.js'
import {surfaces} from './sheldonianFabric.js'

export const ash='#c1a985',pale='#dfcda9',honey='#cfb589',shade='#887359'
export const oak='#523424',dark='#30231b',gold='#d1a353',lead='#565352'
const glazing={fabric:new T.MeshLambertMaterial({transparent:true,opacity:.47,depthWrite:false}),tint:'#b8c7c9'}
glazing.fabric.defines={CLEAR_QUARRY:1}
glazing.fabric.userData.transmit=true

// Flatten the apex only on the segmental and round heads. A shallow
// point leaves room for the upper tiers of tracery under the label.
export function curve(f,x,y,z,r,h,w,c,point=.38,n=12){
  const path=i=>{
    const a=pi*i/n
    return [x+r*Math.cos(a),y+h*Math.sin(a)*(1-point*Math.abs(Math.cos(a))),z]
  }
  for(let i=0;i<n;i++)f.beam(...path(i),...path(i+1),w,c)
}

// Real opening through the masonry. The face looks along local +z.
// Both sides and the soffit follow the same profile as the mouldings.
export function archHead(f,r,y,rise,top,depth,c,point=.38){
  const shell=surfaces()
  const vertex=(i,z)=>{
    const a=i*pi/20,u=Math.cos(a)
    return [u*r,y+rise*Math.sin(a)*(1-point*Math.abs(u)),z]
  }
  for(let i=0;i<20;i++){
    for(const z of [0,-depth]){
      const p=vertex(i,z),q=vertex(i+1,z)
      shell.face(c,p,q,[q[0],top,z],[p[0],top,z])
    }
    shell.face(honey,vertex(i,0),vertex(i+1,0),vertex(i+1,-depth),vertex(i,-depth))
  }
  shell.finish(f)
}

export function spire(f,x,z,y,h){
  const r=h*.102
  f.box(x,y+h*.09,z,r*1.62,h*.18,r*1.62,honey)
  f.box(x,y+h*.18,z,r*2.14,.13,r*2.14,pale)
  f.cyl(x,y+h*.57,z,.044,r,h*.78,honey,4,0,0,pi/4)
  for(let i=0;i<5;i++){
    const a=.24+.14*i,b=r*(.83-.127*i)
    for(const k of sides){
      f.ball(x+b*k,y+h*a,z,.094,.14,.112,pale)
      f.ball(x,y+h*a,z+b*k,.112,.14,.094,pale)
    }
  }
  f.ball(x,y+h,z,.121,.223,.121,pale)
}

// Shallow blind arcading and perpendicular lights share the same cusps.
export function arcade(f,x,y,z,w,h,n,c=honey){
  const step=w/n
  for(let i=0;i<=n;i++){
    const u=x+step*(i-n/2)
    f.box(u,y+h/2,z,.079,h,.126,c)
    if(i<n)curve(f,u+step/2,y+h-step*.64,z,step/2,step*.59,.075,c,.44,6)
  }
  f.box(x,y,z,w+.12,.122,.21,pale)
}

export function tracery(f,x,y,w,h,n,open=false){
  const step=w/n,top=y+h,head=h*.32
  if(open)f.box(x,y+h/2,-.35,w,h,.027,glazing)
  else f.box(x,y+h/2,.063,w,h,.119,'#344045')
  // Lead cames sit behind the stone mullions on both faces.
  const z=open?-.324:.143
  for(let i=0;i<n;i++)f.box(x+w*((i+.5)/n-.5),y+h*.45,z,.024,h*.9,.037,lead)
  for(let j=1;j<h*2.64;j++)f.box(x,y+j*.37,z,w,.024,.04,lead)
  const faces=open?[face(f,0,-.41),face(f,2*x,-.29,pi)]:[f]
  for(const g of faces){
    for(let i=0;i<=n;i++){
      const u=x+step*(i-n/2),t=Math.abs(2*i/n-1)
      const high=top-head*(1-Math.sqrt(1-t*t)*(1-.33*t))
      g.box(u,(y+high)/2,.16,open?.082:.102,high-y,open?.21:.39,pale)
      if(i===n)continue
      const v=u+step/2,base=top-head-.27
      curve(g,v,base,.209,step*.5,.45,.098,pale,.45,8)
      for(const k of sides)curve(g,v+k*.25*step,base-.03,.21,step*.24,.17,.061,honey,.25,4)
      if(i>0&&i<n-1){
        const l=step*.32
        g.beam(v,base+.45,.205,v-l,base+.89,.205,.079,honey)
        g.beam(v,base+.45,.205,v+l,base+.89,.205,.079,honey)
      }
    }
    curve(g,x,top-head,.195,w/2,head,.19,pale,.33,18)
    curve(g,x,top-head,.141,w/2+.17,head+.2,.106,honey,.33,18)
    g.box(x,y-.074,.217,w+.47,.2,.54,pale)
    g.box(x,y+.43*h,.133,w,.122,.23,honey)
  }
}

// Ribs lie on the same curved shell as the webs. Four radiating
// clusters meet a central diamond in each bay, with bosses at the nodes.
export function vault(f,w,d,base,rise,bays,style='lierne'){
  // The passage soffits meet the round heads above the iron fans.
  const transverse=style==='passage'?.98:.74,pendants=style==='pendants'
  const web=surfaces(),pitch=w/bays,r=d/2,span=pendants?r*.54:r
  const y=(u,v)=>{
    const t=Math.abs(v/r),a=Math.abs(u)*2/pitch
    return base+rise*(transverse*Math.sqrt(Math.max(0,1-t*t))+(1-transverse)*Math.sqrt(Math.max(0,1-a*a)))
  }
  for(let j=0;j<bays;j++){
    const x=pitch*(j-(bays-1)/2)
    function rib(a,b,A,B,thick=.098,c=pale){
      const point=t=>[x+a+(A-a)*t,y(a+(A-a)*t,b+(B-b)*t)-.044,b+(B-b)*t]
      const n=Math.ceil(Math.hypot(A-a,B-b)*2)
      for(let i=0;i<n;i++)f.beam(...point(i/n),...point((i+1)/n),thick,c)
    }
    function boss(a,b,size){
      const h=y(a,b)-.11
      f.cyl(x+a,h,b,size,size*.78,size*.97,honey,8)
      f.ball(x+a,h-size*.48,b,size*.72,size*.57,size*.72,pale)
      if(pendants&&size>.12){
        for(let j=0;j<6;j++){
          const t=pi*j/3
          f.ball(x+a+size*.8*Math.cos(t),h-size*.48,b+size*.8*Math.sin(t),size*.41,size*.43,size*.41,ash)
        }
        f.cyl(x+a,h-size,b,size*.4,size*.29,size*.26,shade,6)
      }
    }
    const point=(i,k)=>{
      const a=pitch*(i/10-.5),b=r*(k/7-1)
      return [x+a,y(a,b),b]
    }
    for(let i=0;i<10;i++)for(let k=0;k<14;k++)
      web.face((i+k)%3?'#bda281':'#b99e7d',point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1))
    const h=pitch/2
    for(const a of sides){
      rib(0,0,h*a,0,.127)
      rib(0,0,0,r*a,.117)
      boss(.49*h*a,0,.141)
      boss(0,.49*span*a,.141)
      for(const b of sides){
        rib(a*h,b*span,0,0)
        rib(a*h,b*span,a*h*.49,0)
        rib(a*h,b*span,0,b*span*.49)
        rib(a*h*.49,0,0,b*span*.49,.083,honey)
        if(!pendants)continue
        // Liernes between the main diagonals and edge of the square.
        rib(a*h*.5,b*span*.5,a*h,0,.081)
        rib(a*h*.5,b*span*.5,0,b*span,.081)
        rib(a*h*.5,b*span*.5,a*h*.49,0,.071,honey)
        rib(a*h*.5,b*span*.5,0,b*span*.49,.071,honey)
        rib(a*h,b*r,0,b*span,.149)
        rib(a*h,b*span,0,b*span)
        rib(a*h,b*span,0,b*r)
        rib(a*h,b*r,0,b*r,.128)
        boss(a*h*.5,b*span*.5,.135)
        boss(a*h*.5,b*(span+r)*.5,.119)
      }
    }
    boss(0,0,.238)
  }
  web.finish(f)
  for(let j=0;j<=bays;j++){
    const x=pitch*j-w/2
    for(const k of sides){
      const g=face(f,x,k*r,k>0?pi:0)
      for(const u of [-.18,0,.18]){
        g.cyl(u,base*.5,0,.113,.15,base,pale,8)
        g.cyl(u,.38,0,.18,.2,.74,ash,8)
        g.cyl(u,base-.12,0,.195,.119,.26,honey,8)
      }
      if(!pendants)continue
      const h=y(pitch/2,span)-.18
      f.cyl(x,h-.23,k*span,.24,.175,.62,honey,8)
      f.cyl(x,h-.61,k*span,.216,.041,.28,pale,8)
      for(let i=0;i<6;i++){
        const a=i*pi/3
        f.ball(x+.19*Math.cos(a),h-.263,k*span+.19*Math.sin(a),.076,.208,.076,pale)
      }
    }
    for(let i=0;i<20;i++){
      const pt=i=>[x,base-.095+rise*transverse*Math.sin(pi*i/20),r*Math.cos(pi*i/20)]
      f.beam(...pt(i),...pt(i+1),pendants?.242:.16,pale)
      if(pendants)for(const k of sides){
        const [u,y,z]=pt(i),[U,Y,Z]=pt(i+1)
        f.beam(u+k*.16,y+.032,z,U+k*.16,Y+.032,Z,.115,honey)
      }
    }
  }
}
