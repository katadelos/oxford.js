import {placed} from '../core/placement.js'

// Old Ashmolean. North elevation looks over the basement area onto Broad.
// Five-bay rhythm with the two orders of pediments reversed at the cornice.
export function oldAsh(s){
  const P=Math.PI,D=[-1,1],p=placed(s.level(487,53),488,58.7,P+.235,0)
  const wall='#cbb08a',trim='#e4cba0',shadow='#9f805c',glass='#30373a',oak='#533324',iron='#322e28'
  p.box(0,6.19,-7.28,16.28,15.36,14.56,wall)
  p.block(0,-7.28,16.28,14.56)
  p.box(0,14,-7.28,16.37,.22,14.65,'#767772')
  p.box(0,14.4,-7.28,14.12,.79,12.46,'#73726b')
  function pediment(b,x,y,w,round){
    b.box(x,y,.215,w,.14,.41,shadow)
    b.box(x,y+.107,.249,w+.08,.093,.49,trim)
    if(round){
      for(let i=0;i<12;i++){
        const pt=j=>[x+w*(j/12-.5),y+.17+.61*Math.sin(P*j/12),.26]
        b.beam(...pt(i),...pt(i+1),.16,trim)
      }
    }else for(const k of D)b.beam(x+k*w/2,y+.173,.26,x,y+.74,.26,.16,trim)
  }
  function elevation(b,w,n,main){
    for(const h of [2.76,8.58,9.81,13.61,13.91])b.box(0,h,.049,w+.19,.149,h>13?.54:.31,h===13.61?shadow:trim)
    for(const k of D){
      b.box(k*(w/2-.41),7.46,.079,.66,12.22,.23,wall)
      for(const y of [2.91,8.4,13.46])b.box(k*(w/2-.41),y,.105,.89,.29,.47,trim)
    }
    const dx=(w-1.59)/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*dx
      for(const top of [false,true]){
        if(!top&&main&&j===2)continue
        const h=top?3.03:3.96,y=top?11.45:5.64
        b.box(x,y,.069,2.01,h+.38,.219,trim)
        b.box(x,y,.202,1.73,h,.089,glass)
        b.box(x,y,.282,.119,h,.121,wall)
        b.box(x,y+h*.183,.28,1.74,.122,.13,wall)
        for(let i=1;i<8;i++)b.box(x,y-h/2+i*h/8,.252,1.72,.024,.034,iron)
        for(const k of D)b.box(x+k*.435,y,.251,.024,h,.033,iron)
        b.box(x,y-h/2-.14,.155,2.27,.146,.47,shadow)
        if(main)pediment(b,x,top?13.79:7.93,2.47,top?j%2===1:j%2===0)
      }
    }
    for(let i=0;i<=n;i++){
      const x=dx*(i-n/2)
      b.box(x,14.51,.02,.62,1.16,.56,wall)
      b.box(x,15.08,.04,.77,.19,.64,trim)
      if(i===n)break
      for(let j=1;j<9;j++){
        const u=x+.28+(dx-.56)*j/9
        b.cyl(u,14.46,.024,.078,.105,.77,trim,7)
        b.ball(u,14.35,.024,.12,.162,.12,trim)
      }
    }
    b.box(0,14.96,0,w,.19,.46,shadow)
  }
  elevation(p,16.28,5,true)
  elevation(placed(p,0,-14.56,P,0),16.28,5,false)
  for(const k of D)elevation(placed(p,k*8.14,-7.28,k*P/2,0),14.56,4,false)
  p.box(0,4.59,.16,2.53,4.13,.37,oak)
  p.box(0,4.48,.362,1.87,3.59,.1,'#352620')
  for(const k of D){
    p.box(k*1.31,4.83,.34,.38,4.17,.54,shadow)
    for(const y of [3.59,5.22])p.box(k*.45,y,.426,.68,1.24,.09,oak)
    p.ball(k*.13,4.33,.505,.066,.069,.076,'#b99851')
    p.box(k*1.3,6.87,.31,.61,.24,.74,trim)
  }
  pediment(p,0,7.02,3.21,true)
  p.box(0,9.18,.248,1.56,.88,.31,shadow)
  p.ball(0,9.21,.487,.36,.45,.158,'#7c3425')
  for(const k of D)p.beam(k*.21,9.43,.66,-k*.21,9,.66,.073,'#e1bc54')
  for(let i=0;i<15;i++){
    const h=2.74-i*.18
    p.box(0,h/2-.4,1.04+i*.301,2.48,h+.8,.317,shadow)
    p.box(0,h,1.04+i*.301,2.54,.084,.344,trim)
  }
  p.box(0,.75,.44,2.48,3.94,.91,shadow)
  p.block(0,2.91,2.49,5.84,false)
  function rail(b,w){
    b.box(0,.28,0,w,2.08,.47,wall)
    b.box(0,1.33,0,w,.172,.59,shadow)
    for(const h of [1.58,2.89])b.box(0,h,0,w,.069,.085,iron)
    for(let i=.15;i<w;i+=.165){
      b.box(i-w/2,2.28,0,.039,1.83,.042,iron)
      b.cyl(i-w/2,3.25,0,0,.077,.23,iron,5)
    }
  }
  for(const k of D){
    rail(placed(p,k*4.82,5.77,0,0),6.46)
    rail(placed(p,k*8.05,2.88,P/2,0),5.78)
    p.block(k*4.82,2.88,6.46,5.78,false)
    for(const x of [1.55,6.86]){
      p.box(k*x,1.18,5.77,.71,4.07,.76,wall)
      p.box(k*x,3.13,5.77,.84,.19,.92,shadow)
      p.ball(k*x,3.42,5.77,.48,.26,.33,shadow)
      p.ball(k*x,3.88,5.77,.29,.42,.31,shadow)
      p.ball(k*x,3.88,6,.23,.31,.19,wall)
      p.ball(k*x,3.81,6.19,.057,.105,.085,shadow)
      p.ball(k*x,3.65,6.09,.188,.15,.15,shadow)
    }
  }
}
