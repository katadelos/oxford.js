import {masonry} from './castle.js'

// British National Grid, metres east and south of SP 51000 06500.
// Baselines are the front edges on the OS sheet; positive v faces out.
// Roof heights use the surviving ranges in the EA surface minus terrain.
export function newRoad(lots){
  const stone='#c6b393',light='#ddcbaa',dark='#645848',slate='#49494b',timber='#43362b'
  const glass='#37484e',brick='#98543e',iron='#313932',red='#843f32'
  function face(x,z,X,Z){
    const s=lots.level((x+X)/2,(z+Z)/2)
    const w=Math.hypot(X-x,Z-z),c=(X-x)/w,t=(Z-z)/w,a=-Math.atan2(t,c)
    const at=(u,v)=>[(x+X)/2+c*u-t*v,(z+Z)/2+t*u+c*v]
    function b(u,y,v,W,H,D,col,roll=0,pitch=0){
      const [p,q]=at(u,v)
      s.box(p,y,q,W,H,D,col,a,roll,pitch)
    }
    function cyl(u,y,v,...args){
      const [p,q]=at(u,v)
      s.cyl(p,y,q,...args)
    }
    function wall(h,d,col,style='ashlar'){
      const [p,q]=at(0,-d/2)
      masonry(s,p,h/2-.15,q,w,h+.3,d,col,a,style)
      s.footprint(p,q,w,d,a)
      // Keep the angled lane edges open alongside the buildings.
      const n=Math.ceil(w),m=Math.ceil(d)
      for(let i=0;i<n;i++)for(let j=0;j<m;j++)
        s.block(...at(w*((i+.5)/n-.5),-d*(j+.5)/m),w/n,d/m,false)
    }
    function roof(h,d,r,col){
      for(const k of [-1,1]){
        b(0,h+r/2,-d/2+k*d/4,w+.32,.19,Math.hypot(d/2,r)+.26,col,0,k*Math.atan2(2*r,d))
        const [p,q]=at(k*(w/2-.11),-d/2)
        s.gable(p,h,q,.22,r,d,stone,a)
      }
      b(0,h+r,-d/2,w+.4,.17,.21,col)
      b(0,h,.05,w+.21,.21,.39,light)
    }
    function sash(u,y,W,H,v=0,trim=light){
      b(u,y,v+.04,W+.24,H+.26,.18,trim)
      b(u,y,v+.14,W,H,.065,glass)
      b(u,y-H/2-.12,v+.15,W+.4,.14,.34,trim)
      b(u,y+.01,v+.21,W,.078,.075,trim)
      for(const k of [-1,1]){
        b(u+k*W/6,y,v+.19,.036,H,.045,trim)
        b(u,y+k*H/4,v+.19,W,.038,.049,trim)
      }
    }
    function round(u,y,r,h,v=0,col=glass){
      b(u,y-h/2,v+.05,2*r+.35,h,.19,light)
      b(u,y-h/2,v+.17,2*r,h,.09,col)
      cyl(u,y,v+.15,r,r,.12,col,28,0,Math.PI/2,a)
      for(let j=0;j<15;j++){
        const f=(j+.5)*Math.PI/15
        b(u+(r+.08)*Math.cos(f),y+(r+.08)*Math.sin(f),v+.17,.2,(r+.08)*.208,.26,light,f)
      }
      b(u,y,v+.24,2*r+.29,.14,.29,stone)
      b(u,y-h,v+.2,2*r+.51,.14,.42,light)
      if(col===glass){
        for(const k of [-1,1])b(u+k*r/3,y-h/2,v+.25,.052,h,.07,light)
        for(let j=1;j<4;j++)b(u,y-j*h/4,v+.25,r*2,.048,.08,light)
        for(let j=1;j<6;j++){
          const f=j*Math.PI/6
          b(u+r*.5*Math.cos(f),y+r*.5*Math.sin(f),v+.24,r,.035,.05,light,f)
        }
      }
    }
    function portal(y,span,columns){
      b(0,1.63,.09,2.37,3.26,.25,timber)
      for(const k of [-1,1])for(const j of [.64,1.84])b(k*.53,j,.24,.83,1.05,.08,'#544739')
      b(0,2.89,.24,2.09,.53,.08,glass)
      for(let i=0;i<columns;i++){
        const u=(span-1)*(i/(columns-1)-.5)
        cyl(u,y/2,1.71,.248,.32,y,light,16)
        for(const v of [.34,y-.21])b(u,v,1.71,.81,.28,.81,light)
        cyl(u,y-.41,1.71,.37,.31,.153,stone,16)
        s.block(...at(u,1.71),.59,.59)
      }
      b(0,y+.33,1.01,span,.7,2.29,stone)
      b(0,y+.72,1.05,span+.45,.16,2.48,light)
      pediment(0,y+.79,1.91,span,1.45,.44,stone)
      for(const k of [-1,1])b(k*span/4,y+1.52,2.16,Math.hypot(span/2,1.45)+.29,.17,.36,light,-k*Math.atan2(2.9,span))
      for(let i=0;i<3;i++)b(0,.08+i*.13,1.4-i*.17,span+.44-i*.18,.16,3.02-i*.34,stone)
    }
    function pediment(u,y,v,width,height,depth,color){
      const [p,q]=at(u,v)
      s.gable(p,y,q,depth,height,width,color,a+Math.PI/2)
    }
    return {at,w,b,cyl,wall,roof,sash,round,portal,pediment}
  }

  // Canal House, Richard Tawney, 1827–29. HE 1046618. The portico
  // faces north-west into the wharf, away from the five-bay elevation.
  const canal=face(74.8,273.8,88.2,287.4)
  canal.wall(10.65,8.8,stone)
  const end=face(81.07,267.62,74.8,273.8)
  for(const f of [canal,end]){
    for(let i=1;i<8;i++)f.b(0,i*.41,.028,f.w,.035,.072,dark)
    for(const y of [.4,3.37,7.28,7.62,10.53])f.b(0,y,.07,f.w+.23,.19,.38,light)
  }
  for(let j=-2;j<=2;j++){
    for(const [y,h] of [[1.91,1.67],[5.27,2.26],[8.97,1.32]])canal.sash(j*3.63,y,1.34,h)
  }
  for(let j=-2.5;j<=2.5;j++)canal.b(j*3.63,5.34,.14,.46,3.74,.31,light)
  end.portal(6.17,8.35,4)
  for(const k of [-1,1])end.sash(k*2.73,8.99,1.13,1.48)
  end.cyl(0,8.94,.17,.78,.78,.24,light,24,0,Math.PI/2,-Math.atan2(6.18,-6.27))
  for(let j=0;j<24;j++){
    const f=(j+.5)/24
    canal.b(0,10.71+2.31*f,-4.4,canal.w+.47-8.8*f,.124,9.22*(1-f),slate)
  }
  for(const k of [-1,1])canal.b(k*6.33,12.07,-4.42,.98,3.37,1.57,stone)

  // C. Buckeridge's Probate Registry (1863), HE 1121996.
  const court=face(91.3,321.45,107.1,330.16)
  court.wall(6.91,10.5,'#b4a185','rubble')
  court.roof(6.91,10.5,3.08,red)
  court.b(0,.43,.085,court.w,.75,.29,stone)
  court.b(0,3.89,.12,court.w,.16,.35,light)
  for(const u of [-6.48,-2.33]){
    for(const k of [-1,1])court.round(u+k*.75,2.72,.548,1.65)
    court.b(u,3.52,.2,3.36,.125,.43,light)
  }
  const a=-Math.atan2(8.71,15.8)
  for(const [r,v,col] of [[1.37,.12,light],[1.11,.24,glass],[.32,.34,stone]])
    court.cyl(-6.48,5.36,v,r,r,.17,col,28,0,Math.PI/2,a)
  for(let j=0;j<8;j++){
    const f=j*Math.PI/4
    court.b(-6.48+.61*Math.cos(f),5.36+.61*Math.sin(f),.35,1.02,.092,.1,light,f)
  }
  for(let j=-1;j<=1;j++)court.round(-2.33+j*.94,5.81,.358,1.4)
  court.b(2.07,1.43,.14,2.18,2.86,.31,timber)
  court.pediment(2.07,2.84,.11,2.18,1.03,.29,timber)
  for(const k of [-1,1]){
    court.b(2.07+k*1.2,1.38,.26,.26,2.76,.37,light)
    court.b(2.07+k*.61,3.36,.25,1.79,.26,.42,light,-k*.78)
    court.sash(2.07+k*2.02,1.96,.64,1.69)
    court.sash(2.07+k*.6,5.36,.84,1.74)
  }
  for(const y of [2.02,5.36])court.sash(6.49,y,1.55,1.86)
  court.b(-6.44,8.81,-5.2,.89,4.37,1.62,brick)
  court.b(-6.44,11.01,-5.2,1.17,.18,1.89,light)

  // Short return along Bulwarks Lane; the little ranges follow the
  // separate plots on the sheet. Their joinery and colours are inferred.
  for(const [z,Z,d,h,col] of [[303.5,307.3,5.3,5.18,brick],[307.3,311,5.64,5.86,stone],
    [311,315.6,6.18,6.22,brick],[315.6,326.6,6.47,6.43,'#aa7860']]){
    const f=face(112+(z-303.5)*.118,z,112+(Z-303.5)*.118,Z)
    f.wall(h,d,col,col===stone?'rubble':'brick')
    f.roof(h,d,d*.32,slate)
    const n=Math.round(f.w/2.45)
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*f.w
      f.sash(u,h-1.44,.97,1.32)
      if(i)f.sash(u,1.68,1.05,1.51)
      else f.b(u,1.17,.09,1.11,2.34,.16,timber)
    }
    f.b(f.w/2-.54,h+1.14,-d/2,.74,2.99,.92,brick)
  }
  const returnWall=face(116.1,333.65,137.05,344.53)
  returnWall.wall(2.12,.55,stone,'rubble')
  returnWall.b(0,2.18,-.24,returnWall.w,.18,.76,light)
  const lane=face(113.9,330.9,111,302)
  lane.b(0,.037,-1.73,lane.w,.074,3.45,'#998875')

  // New Road Baptist Chapel, HE 1047202. South front faces the old
  // churchyard. No Tirah monument in 1897.
  // The porch steps lie within the surveyed envelope, clear of the railings.
  const chapel=face(150.06,341.41,163.64,335.72)
  chapel.wall(10.21,15.15,stone)
  chapel.roof(10.21,15.15,3.3,slate)
  chapel.portal(4.66,6.21,2)
  for(const k of [-1,1]){
    chapel.round(k*4.94,3.45,1.05,2.39)
    chapel.round(k*4.94,7.69,.87,2.16,0,'#96886f')
    chapel.b(k*6.82,5.03,.1,.62,10.04,.32,light)
    chapel.b(k*6.82,9.48,.2,.86,.39,.43,light)
    chapel.sash(k*1.45,7.89,1.51,1.89)
  }
  for(const y of [.59,5,9.8,10.26])chapel.b(0,y,.14,chapel.w+.25,.21,.49,light)
  const wing=face(121.09,325.42,142.26,317.77)
  wing.wall(5.85,5.07,'#aa7356','brick')
  wing.roof(5.85,5.07,1.94,slate)
  for(let i=-3;i<=3;i++)wing.sash(i*2.84,3.17,1.24,2.53)
}
