import {placed} from '../core/placement.js'

// New Inn Hall Street East in Kelly's 1899 directory (south side 21–30).
// The 25-inch plan supplies the plot breaks and both approaches to the
// Union. Sign wording and the finishes of the lost houses are interpretations.
export function unionStreet(s){
  const cream='#ecdfc0',ash='#c5b497',buff='#b19470',brick='#9c5942',stone='#d3c4aa'
  const dark='#393a34',iron='#263634',oak='#603a29',glass='#344045',red='#683936'
  const slate='#545256',lead='#595650',gilt='#efce86',sides=[-1,1]
  // Local x increases towards Cornmarket. The public face looks along -z.
  function plot([x,z],[X,Z]){
    const a=(x+X)/2,b=(z+Z)/2
    return [placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0),Math.hypot(X-x,Z-z)]
  }
  function sash(p,x,y,w,h,z=0,stonework=cream,panes=3){
    const dir=z===0?-1:1
    p.box(x,y,z,w+.25,h+.24,.17,stonework)
    p.box(x,y,z+.099*dir,w,h,.058,glass)
    p.box(x,y-h/2-.11,z+.115*dir,w+.39,.154,.321,ash)
    for(let i=1;i<panes;i++)p.box(x+w*(i/panes-.5),y,z+.14*dir,.034,h,.057,cream)
    for(let i=-1;i<=1;i++)p.box(x,y+h*i/4,z+.15*dir,w,i?.031:.076,.063,cream)
  }
  function roof(p,w,d,h,r,color=slate){
    const half=d/2,L=Math.hypot(half,r)
    for(const k of sides){
      p.box(0,h+r/2,half+k*half/2,w,.16,L+.35,color,0,0,k*Math.atan2(r,half))
      p.gable(k*(w-.17)/2,h,half,.18,r,d,ash)
      p.box(0,h-.03,half+k*half,w,.174,.246,lead)
    }
    p.box(0,h+r,half,w,.2,.21,buff)
  }
  function doorway(p,x,color,number,w=1.16){
    p.box(x,1.48,-.073,w+.38,3.05,.22,ash)
    p.box(x,1.34,-.2,w,2.62,.078,color)
    for(const k of sides)for(const y of [.72,1.78]){
      p.box(x+k*w*.22,y,-.25,.37*w,.916,.073,oak)
      p.box(x+k*w*.22,y,-.3,.31*w,.83,.045,color)
    }
    p.box(x,2.745,-.19,w,.45,.14,glass)
    for(const k of sides)p.box(x+k*w*.16,2.745,-.28,.034,.45,.05,cream)
    p.box(x,3.044,-.2,w+.64,.19,.55,cream)
    p.box(x,.085,-.202,w+.55,.17,.51,buff)
    p.ball(x+.29,1.28,-.36,.055,.06,.049,gilt)
    p.sign(String(number),x,2.27,-.332,.36,.207,color,gilt,Math.PI)
  }
  function stack(p,u,h,z,n){
    p.box(u,h-.57,z,1.38,2.73,.92,brick)
    p.box(u,h+.74,z,1.56,.23,1.11,ash)
    for(let i=0;i<n;i++){
      const x=u+(i-(n-1)/2)*.43
      p.cyl(x,h+1.205,z,.143,.188,.76,'#a26043')
      p.cyl(x,h+1.62,z,.182,.181,.12,'#ab7656')
    }
  }
  function house(left,right,d,h,r,wall){
    const [p,w]=plot(left,right)
    p.box(0,h/2-.48,d/2,w,h+.96,d,wall)
    p.block(0,d/2,w,d)
    roof(p,w,d,h,r)
    p.box(0,.21,-.04,w,.7,.17,buff)
    p.box(0,h-.34,-.074,w,.17,.34,cream)
    for(let i=0;i<Math.floor(w/2.6);i++){
      const u=(i+.5)*w/Math.floor(w/2.6)-w/2
      for(const y of [1.91,4.89,7.52])if(y<h-1)sash(p,u,y,1.09,1.51,d,ash,2)
    }
    stack(p,-w/2+.86,h+r,d/2,Math.min(3,Math.ceil(w/3)))
    for(const k of sides){
      p.cyl(k*(w/2-.15),h/2,-.168,.069,.069,h,lead,8)
      for(const y of [.32,3.4,h-.61])p.cyl(k*(w/2-.15),y,-.168,.094,.094,.09,dark,8)
    }
    return [p,w]
  }
  function board(p,label,x,y,w,color){
    p.box(x,y,-.26,w,.61,.31,color)
    p.sign(label,x,y,-.427,w-.093,.517,color,gilt,Math.PI)
    for(const k of sides)p.box(x,y+.31*k,-.26,w+.09,.064,.39,ash)
  }
  function shop(p,x,w,paint){
    p.box(x,1.67,-.19,w,3.22,.3,paint)
    p.box(x,1.91,-.36,w-.21,2.22,.08,glass)
    for(let i=-2;i<=2;i++){
      p.box(x+i*w*.185,1.93,-.46,.076,2.42,.17,paint)
      p.box(x+i*w*.181,.44,-.391,w*.15,.51,.11,oak)
    }
    p.box(x,2.63,-.435,w,.081,.112,cream)
    p.box(x,.82,-.48,w+.16,.124,.24,buff)
  }
  // Auction office at the corner, with the west return to New Inn Hall.
  const a=[136.53,196.36],b=[142.14,194.04],c=[147.38,191.88],d=[157.84,187.56]
  const e=[163.4,185.26],f=[167.32,183.63],g=[176.75,179.85]
  {
    const [p,w]=house(a,b,12.36,10.97,3.4,stone)
    doorway(p,-1.53,iron,30)
    shop(p,.82,2.72,iron)
    board(p,'WALTER GRAY',0,3.47,w-.22,iron)
    for(const y of [5.48,8.7])for(const k of sides)sash(p,k*1.34,y,1.46,2.01)
    const west=placed(p,-w/2,6.18,Math.PI/2,0)
    for(const x of [-4.65,-1.55,1.55,4.65])for(const y of [1.83,5.39,8.75])sash(west,x,y,1.48,2.11)
    board(west,'AUCTIONEER',0,3.48,5.8,iron)
    p.box(0,11.31,0,w,.95,.42,stone)
    p.box(0,11.83,0,w,.2,.53,cream)
  }
  {
    const [p,w]=house(b,c,10.08,9.14,2.51,'#bda382')
    doorway(p,1.38,red,28)
    sash(p,-.94,1.83,2.18,2.05,0,cream,4)
    for(const k of sides){
      sash(p,k*1.25,4.87,1.23,1.95)
      sash(p,k*1.25,7.59,1.23,1.42)
    }
    p.box(0,9.02,-.14,w,.29,.39,ash)
  }
  {
    const [p,w]=house(c,d,9.7,9.63,2.62,'#d5c7ad')
    doorway(p,-.48,oak,27,1.36)
    p.sign('W. PEPPERCORN',.998,1.7,-.237,1.01,.32,'#b08a4b',dark,Math.PI)
    for(const x of [-3.97,-2.31,2.38,4.16]){
      sash(p,x,1.93,1.18,2.04)
      sash(p,x,5.12,1.27,2.17)
      sash(p,x,8.02,1.19,1.61)
    }
    sash(p,-.48,5.12,1.28,2.17)
    sash(p,-.48,8.02,1.21,1.61)
    for(const y of [3.57,9.28])p.box(0,y,-.09,w,.22,.37,cream)
    for(const k of sides)p.beam(-.48+k*1.32,3.08,-.25,-.48,3.57,-.25,.16,cream)
  }
  // The covered carriageway between Stroud's properties opens into the yard.
  {
    const [p,w]=house(d,e,10.46,8.4,2.43,brick)
    doorway(p,-1.55,iron,26)
    sash(p,.97,1.81,2.14,2,0,ash,4)
    for(const k of sides){
      sash(p,k*1.28,4.62,1.22,1.83)
      sash(p,k*1.28,7.12,1.18,1.36)
      p.box(k*1.28,5.66,-.12,1.61,.22,.2,ash)
    }
    board(p,'VETERINARY SURGEON',0,3.23,w-.31,iron)
    const [gate,span]=plot(e,f)
    gate.box(0,4.64,4.66,span,2.74,9.32,buff)
    roof(gate,span,9.32,6.01,2.04)
    sash(gate,0,4.63,1.43,1.52)
    for(const k of sides){
      const x=k*(span/2-.25)
      gate.box(x,1.45,4.66,.5,3.95,9.32,brick)
      gate.block(x,4.66,.5,9.32)
      gate.box(x-k*.317,1.48,1.58,.115,3.06,2.92,oak)
      for(const y of [.61,2.59])gate.box(x-k*.38,y,1.58,.057,.105,2.62,iron)
    }
    board(gate,'J. R. STROUD',0,3.54,span-.25,oak)
    gate.footprint(0,4.66,span,9.32)
    gate.box(0,3.22,4.66,span,.13,9.32,oak)
  }
  {
    const [p,w]=house(f,g,10.45,9.24,2.75,ash)
    for(const k of sides){
      const x=k*2.89
      p.box(x,2.85,-.35,2.66,5.91,.78,stone)
      const bay=placed(p,x,-.74,0,0)
      for(const y of [1.85,4.59])sash(bay,0,y,2.19,1.88,0,cream,4)
      p.box(x,5.88,-.35,2.86,.14,1.08,lead)
      sash(p,x,7.56,1.38,1.78)
    }
    doorway(p,0,oak,25)
    for(const y of [4.59,7.56])sash(p,0,y,1.33,1.73)
    p.box(0,9.06,-.21,w,.23,.42,cream)
  }
  // No. 24. The OS shows a narrow lodge against the boundary and a long
  // enclosed garden front, with the eastern opening aligned on the path.
  const lodge=[180.82,178.31],end=[193.56,173.64],door=[214.04,166.03],east=[218.22,164.53]
  {
    const [p,w]=plot(lodge,end)
    p.box(0,1.12,1.76,w,3.65,3.52,brick)
    p.block(0,1.76,w,3.52)
    roof(p,w,3.52,2.96,1.43,'#714333')
    for(const x of [-4.61,-1.56,1.56,4.61]){
      sash(p,x,1.61,1.42,1.67,0,buff,2)
      sash(p,x,1.61,1.31,1.6,3.52,buff,2)
    }
    for(const k of sides){
      p.box(k*5.36,3.68,2.13,.83,3.29,.86,brick)
      p.box(k*5.36,5.2,2.13,1.04,.23,1.07,ash)
    }
    const [wall,L]=plot(end,door)
    wall.box(0,.67,0,L,2.46,.56,'#b19877')
    wall.block(0,0,L,.56)
    wall.box(0,1.98,0,L,.19,.71,ash)
    for(let j=0;j<=6;j++){
      const x=L*(j/6-.5)
      wall.box(x,1.03,0,.51,2.63,.77,brick)
      wall.box(x,2.35,0,.69,.14,.92,cream)
    }
    for(const [left,right,main] of [[g,lodge,false],[door,east,true]]){
      const [gate,w]=plot(left,right)
      for(const k of sides){
        const x=k*(w/2-.32),h=main?3.17:2.69
        gate.box(x,h/2-.36,0,.65,h+.72,.86,stone)
        gate.block(x,0,.65,.86)
        for(const y of [.23,h-.31,h])gate.box(x,y,0,.81,.16,1.01,ash)
        gate.cyl(x,h+.24,0,.21,.54,.37,buff,4,0,0,Math.PI/4)
        gate.ball(x,h+.51,0,.171,.199,.171,stone)
        // Folded iron leaves leave both routes open.
        for(let j=0;j<10;j++){
          const u=x-k*.35,v=.16+j*.154
          gate.cyl(u,1.13,v,.019,.019,2.17,iron,6)
          gate.cyl(u,2.31,v,.003,.056,.21,iron,5)
        }
        for(const y of [.34,1.84,2.1])gate.box(x-k*.35,y,.835,.076,.086,1.61,iron)
        if(main){
          gate.sign(k>0?'OXFORD':'UNION',x,1.61,-.45,.59,.246,iron,gilt,Math.PI)
          gate.box(x,2.6,-.75,.075,.074,.71,iron)
          gate.cyl(x,2.34,-1.04,.151,.102,.39,'#efddaa',6)
          gate.cyl(x,2.58,-1.04,.036,.21,.17,iron,6)
        }
      }
    }
  }
  // Lodgings over the cycle business, the finance office and the tailor.
  const h=[227.76,161.38],i=[234.37,159.36],j=[245.44,155.91]
  {
    const [p,w]=house(east,h,11.62,9.74,2.65,'#ae7152')
    doorway(p,-3.82,oak,23)
    shop(p,.98,w-2.58,iron)
    board(p,'OXFORD CYCLE CO.',.98,3.47,w-2.51,iron)
    for(const x of [-3.66,-1.18,1.18,3.66]){
      sash(p,x,5.39,1.38,2.08)
      sash(p,x,8.06,1.33,1.58)
    }
    for(const k of sides){
      const x=.91+k*1.09
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12,b=a+Math.PI/12
        p.beam(x+.55*Math.cos(a),1.64+.55*Math.sin(a),-.51,x+.55*Math.cos(b),1.64+.55*Math.sin(b),-.51,.058,oak)
        if(j%2===0)p.beam(x,1.64,-.51,x+.55*Math.cos(a),1.64+.55*Math.sin(a),-.51,.016,cream)
      }
      p.beam(x,1.64,-.51,.95,1.57,-.51,.055,iron)
      p.beam(x,1.64,-.51,x-k*.39,2.47,-.51,.063,iron)
      p.beam(x-k*.41,2.29,-.51,.95,1.57,-.51,.061,iron)
    }
    p.box(.92,2.27,-.51,1.47,.07,.063,iron)
  }
  {
    const [p,w]=house(h,i,10.5,9.69,2.37,stone)
    doorway(p,1.98,red,22)
    for(const x of [-2.11,.034,2.12]){
      if(x<2)sash(p,x,1.8,1.51,2.23)
      sash(p,x,5.22,1.43,2.18)
      sash(p,x,8.13,1.37,1.7)
    }
    board(p,'FIELDING LTD.',-.99,3.43,4.2,red)
    for(const y of [6.63,9.73,10.12])p.box(0,y,-.098,w,.23,.39,cream)
  }
  {
    const [p,w]=house(i,j,7.57,7.69,2.31,'#c2ab84')
    doorway(p,.48,iron,21)
    for(const k of sides){
      const x=k*3.24
      shop(p,x,3.87,red)
      for(const t of sides){
        sash(p,x+t*.89,5.43,1.19,2.04)
        p.box(x+t*.89,1.71,-.51,.58,1.48,.19,t===k?'#525949':'#635751')
        p.cyl(x+t*.89,2.51,-.53,.21,.21,.18,cream)
      }
    }
    board(p,'J. J. CHENNELL    •    TAILOR',0,3.51,w-.34,red)
    sash(p,0,5.4,1.43,2.08)
    for(const y of [7.11,7.66])p.box(0,y,-.15,w,.21,.46,cream)
  }
  // Last narrow plot before the Plough's return. No further named
  // address in the 1899 list. Treat as an ancillary range with a cart door.
  {
    const [p,w]=house(j,[251.46,154.08],7.58,6.52,1.79,brick)
    for(const k of sides){
      sash(p,k*1.52,4.97,1.29,1.66,0,ash,2)
      p.box(k*.83,1.53,-.11,1.63,3.11,.18,oak)
      for(const y of [.59,2.42])p.box(k*1.15,y,-.23,1.05,.127,.073,iron)
      p.box(k*1.82,1.57,-.12,.32,3.2,.32,buff)
    }
    p.box(0,3.16,-.11,4,.26,.33,ash)
    p.box(0,4.04,-.63,.16,.19,1.33,oak)
    p.beam(0,3.49,-.17,0,4.04,-.98,.134,oak)
  }
}
