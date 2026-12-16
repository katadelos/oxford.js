import {tree} from '../../landscape/trees.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// Kelly's 1896–7, Oxford History Broad Street building records and images
// (new_bod_houses, aerial_north, 49_chaundy, oldest_house, postcard_2).
// The OS and elevation rasters include the later New Bodleian. Restore
// 47–35 between the surviving anchors using the relative widths in the
// 1772 survey where reported. Gaps in the record, backs, lettering,
// display stock and colour schemes are interpretive.
export function broadNorth(s){
  const cream='#e6d9be',stone='#c4ae8d',buff='#d4c3a6',brick='#925748',glass='#39454a',oak='#523e2e',iron='#313632',gold='#efce87',slate='#565862',both=[-1,1],pi=Math.PI
  function frame(x,z,X,Z){
    return placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
  }
  function sash(p,x,y,z,w,h,n=3,c=cream){
    p.box(x,y,z+.039,w+.18,h+.2,.16,c)
    p.box(x,y,z+.13,w,h,.06,glass)
    for(let i=1;i<n;i++)p.box(x+w*(i/n-.5),y,z+.18,.042,h,.05,c)
    for(let i of [-1,0,1])p.box(x,y+h*i/4,z+.18,w,i?.032:.075,.05,c)
    p.box(x,y-h/2-.11,z+.13,w+.33,.13,.36,c)
  }
  function door(p,x,z,c=oak){
    p.box(x,1.32,z,1.52,2.81,.31,buff)
    p.box(x,1.27,z+.18,1.23,2.57,.18,c)
    for(let k of both)for(let y of [.61,1.67])p.box(x+k*.277,y,z+.284,.441,.839,.04,'#352c25')
    p.ball(x+.43,1.06,z+.35,.066,.065,.084,gold)
    p.box(x,.057,z+.27,1.6,.17,.73,stone)
  }
  function roof(p,x,h,z,w,d,r,c=slate){
    p.gable(x,h,z,w,r,d,buff)
    for(let k of both)p.box(x,h+r/2,z+k*d/4,w+.08,.147,Math.hypot(d/2,r)+.19,c,0,0,k*Math.atan2(2*r,d))
  }
  function stack(p,x,h,z){
    p.box(x,h,z,1.06,3.52,.79,brick)
    p.box(x,h+1.68,z,1.21,.22,.96,'#764c3b')
    for(let k of [-1,0,1])p.cyl(x+k*.31,h+2.09,z,.101,.141,.65,'#ad6552',8)
  }
  function shop(p,w,label,c,type){
    const dx=-w/2+1,wx=.9,v=w-2.23
    p.box(0,1.56,.045,w-.07,3.17,.27,c)
    door(p,dx,.069,c)
    p.box(wx,1.56,.216,v,2.09,.092,'#1e2424')
    for(let y of [.56,2.63,3.18])p.box(0,y,.28,w,.109,.53,c)
    const n=Math.ceil(v/1.03)
    for(let i=0;i<=n;i++)p.box(wx-v/2+i*v/n,1.57,.419,.073,2.1,.101,c)
    p.box(wx,2.213,.416,v,.052,.09,c)
    const palette=['#bfa36e','#763f32','#415e53','#786148','#443734','#897556']
    for(let j=0;j<3;j++){
      let y=.69+j*.49
      if(j===0||type||label==='T. R. HAYCROFT'||label.includes('POST OFFICE')||label==='ADAMS BIDDICK & CO.')p.box(wx,y,.338,v,.055,.172,oak)
      if(type==='books'){
        for(let i=0;i<v*6-1;i++){
          const h=.21+.037*((i*17+j)%6)
          p.box(wx-v/2+.136+i/6,y+h/2+.03,.334,.142,h,.112,palette[(i*7+j)%6])
        }
      }else if(type==='prints'){
        for(let i=0;i<n*2;i++){
          const u=wx-v/2+(i+.5)*v/(n*2)
          p.box(u,y+.24,.324,v/n*.436,.413,.076,gold)
          p.box(u,y+.24,.367,v/n*.371,.362,.031,cream)
          p.box(u,y+.24,.389,v/n*.272,.25,.015,palette[(i+j*3)%6])
        }
      }else if(type==='pub'){
        for(let i=0;i<v*2;i++)p.cyl(wx-v/2+.18+i*.46,y+.149,.339,.042,.09,.255,'#48523a',7)
      }else if(label==='T. R. HAYCROFT'){
        for(let i=0;i<6;i++)p.ball(wx-v/2+.14+i*.205,y+.107,.34,.096,.093,.091,['#c97e39','#9c4930','#a59953'][j])
      }else if(label==='ADAMS BIDDICK & CO.'){
        for(let i=0;i<6;i++)p.box(wx-v/2+.55+i*.94,y+.146,.337,.856,.201,.136,palette[(i+j)%6])
      }else if(!j&&(label==='H. E. ABRAMS'||label==='B. T. WELLS')){
        p.box(wx,y+.473,.352,v*.78,.856,.11,oak)
        for(let i of [-1,0,1]){
          p.box(wx,y+.48+i*.26,.411,v*.72,.221,.072,'#775239')
          for(let k of both)p.ball(wx+k*.56,y+.48+i*.26,.463,.054,.036,.026,gold)
        }
      }else if(label.includes('POST OFFICE')){
        for(let i=0;i<6;i++)p.cyl(wx-v/2+.223+i*.403,y+.145,.356,.052,.076,.244,palette[(i+j)%6],8)
      }
    }
    if(label)p.sign(label,0,2.904,.357,w-.21,.484,c,gold)
  }
  function dormer(p,x,h,w,r,z,col){
    p.box(x,h+.69,z-.73,w,1.42,1.56,col)
    p.gable(x,h+1.39,z-.73,1.56,r,w,col,pi/2)
    for(let k of both)p.box(x+k*w/4,h+1.39+r/2,z-.73,Math.hypot(w/2,r)+.16,.132,1.82,slate,0,-k*Math.atan2(2*r,w))
    sash(p,x,h+.692,z+.041,Math.min(1.11,w-.32),.997,2)
  }
  function house(x,z,X,Z,d,h,r,col,n,f,label,c,type,pass=0){
    const p=frame(x,z,X,Z),w=Math.hypot(x-X,z-Z),b=pass?3.19:-.82
    if(pass){
      p.box(pass/2,1.175,-d/2,w-pass,4.03,d,col)
      p.block(pass/2,-d/2,w-pass,d)
    }else p.block(0,-d/2,w,d)
    if(col===brick)masonry(p,0,(h+b)/2,-d/2,w,h-b,d,col,0,'brick')
    else p.box(0,(h+b)/2,-d/2,w,h-b,d,col)
    roof(p,0,h,-d/2,w,d,r,n===4?'#726356':slate)
    stack(p,w/2-.62,h+r-.37,-d*.51)
    p.box(0,h-.116,0,w+.05,.264,.53,cream)
    const a=placed(p,pass/2,0,0,0),v=w-pass
    if(label!==null)shop(a,v,label,c,type)
    else door(a,-v/2+v/(2*n),0)
    if(pass)a.box(-v/2,1.32,-.24,.16,3.82,.64,stone)
    for(let j=0;j<f;j++)for(let i=0;i<n;i++){
      if(!j&&(label!==null||!i))continue
      const u=(i+.5)/n-.5,y=(j+.52)*h/f,ww=Math.min(1.43,(j?w:v)/n*.62),hh=j===f-1?1.39:1.882
      if(type==='bay'&&j){
        p.box(u*w,y,.37,ww+.59,h/f,.79,col)
        sash(p,u*w,y,.791,ww,hh)
      }else if(type==='oriel'&&j){
        if(i===0){
          p.box(0,y,.36,w*.695,h/f,.76,col)
          sash(p,0,y,.752,w*.608,hh,6)
        }
      }else{
        sash(p,u*(j?w:v)+(j?0:pass/2),y,0,ww,hh)
        if(type==='books')for(let k of both)p.box(u*w+k*(ww/2+.257),y,.085,.326,hh,.14,'#3e5147')
      }
    }
    const back=placed(p,0,-d,pi,0)
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)sash(back,(i-.5)*w*.49,1.74+j*3.22,0,1,1.57,2)
    return p
  }
  // Recess alongside Trinity and the projecting middle gable of Kettell Hall.
  const fence=frame(439.66,35.43,446.52,34.47)
  fence.box(0,1,0,6.97,3.41,.54,stone)
  fence.box(0,2.68,0,7.05,.21,.72,buff)
  fence.block(0,0,6.97,.54)
  const k=frame(446.52,34.47,458.72,32.83)
  masonry(k,0,4.27,-3.89,12.32,10.14,7.78,stone)
  k.block(0,-3.89,12.32,7.78)
  for(let i of [-1,0,1]){
    let x=i*4.08,z=i?0:1.18
    if(!i){
      k.box(0,4.27,.56,4.13,10.14,1.22,stone)
      k.block(0,.59,4.13,1.18)
      door(k,0,z)
      k.box(0,2.91,z,2.29,.193,.67,cream)
    }
    const a=placed(k,x,z/2-3.89,pi/2,0)
    roof(a,0,9.34,0,7.78+z,4.08,2.78)
    for(let j=i?0:1;j<3;j++){
      let y=1.73+j*3.05
      sash(k,x,y,z,2.13,2.02,3,buff)
      for(let l of both)k.box(x+l*.355,y,z+.199,.107,2.07,.122,buff)
      k.box(x,y+1.19,z+.18,2.72,.163,.37,buff)
    }
    k.box(x,10.076,z,.51,.54,.124,stone)
    k.cyl(x,12.31,z,.061,.138,.49,buff,8)
  }
  stack(k,-4.72,11.75,-5.4)
  const wing=frame(453.76,26.1,460.92,24.6)
  wing.box(0,3.9,-6.46,7.18,9.26,12.92,stone)
  wing.block(0,-6.46,7.18,12.92)
  roof(placed(wing,0,-6.46,pi/2,0),0,8.53,0,12.92,7.18,3.39)
  house(458.72,32.83,465.16,31.82,12,11.94,2.3,'#d6bd9f',2,4,null,null,'bay')
  house(465.16,31.82,469.35,31.07,9,9.46,2.8,buff,1,3,'WHITE HORSE','#532e27','pub')
  let b=house(469.35,31.07,479.21,28.86,9.1,9.81,3.56,cream,5,3,'B. H. BLACKWELL   •   BOOKSELLER','#1d343e','books')
  for(let u of [-3.62,-.67,2.97])dormer(b,u,9.83,1.53,.71,-.92,buff)
  house(479.21,28.86,485.34,27.12,10.91,10.18,2.86,brick,2,3,'J. CHAUNDY','#43312a','prints',1.57)
  b=house(485.34,27.12,490.24,25.49,9.38,9.95,2.74,brick,2,3,'W. B. LONDON   •   POST OFFICE','#5d3028','')
  dormer(b,0,10,1.65,.68,-1.14,brick)
  // Former row looking over the Theatre railings.
  const lost=[
    [6.16,9.3,2,3,buff,null,'',1.52],[6.58,9.62,3,3,cream,null,'twin'],
    [8.77,12.51,4,4,'#bdb09d','ADAMS BIDDICK & CO.',''],
    [6.69,11.83,3,4,'#d4cbb4','H. E. ABRAMS','oriel'],
    [6.74,11.68,2,4,cream,null,'oriel'],[5.13,9.2,3,3,brick,null,'attic'],
    [9.42,10.4,4,3,stone,null,'attic'],[4.96,9.63,2,3,'#d5c7b4',null,''],
    [5.43,11.45,2,4,'#bea785',null,''],[5.39,11.97,2,4,buff,null,''],
    [4.31,8.87,2,3,brick,'B. T. WELLS',''],[5.41,8.69,2,3,cream,'COACH & HORSES','pub']]
  const sum=lost.reduce((a,v)=>a+v[0],0)
  let t=0
  const at=t=>[490.24+60.43*t,25.49-31.69*t+Math.sin(t*pi)*2.1]
  for(const [width,h,n,f,col,label,type,gap] of lost){
    const A=at(t),B=at(t+=width/sum),w=Math.hypot(A[0]-B[0],A[1]-B[1])
    const p=house(...A,...B,10.37,h,type==='twin'?1.28:2.93,col,n,f,label,type==='pub'?'#483023':'#354339',type,gap)
    if(type==='twin'||type==='attic')for(let l of both)dormer(p,l*w*.25,h-.08,type==='twin'?w/2:1.43,type==='twin'?1.67:.87,type==='twin'?.017:-1.3,col)
    if(type==='pub'){
      const side=placed(p,w/2,-5.18,pi/2,0)
      shop(side,9.89,label,'#483023','pub')
      for(let x of [-3,0,3])for(let y of [4.64,7.29])sash(side,x,y,0,1.3,1.53)
    }
  }
  // Oblique pre-demolition photograph looking over the Broad. Back
  // workshops, service courts and boundaries are approximate between
  // the surviving Kettell range, Trinity's south wall and Parks Road.
  function back(x,z,X,Z,d,h,r,col=brick){
    const p=frame(x,z,X,Z),w=Math.hypot(X-x,Z-z)
    masonry(p,0,h/2-.4,-d/2,w,h+.8,d,col,0,col===brick?'brick':'rubble')
    p.block(0,-d/2,w,d)
    roof(p,0,h,-d/2,w,d,r)
    const n=Math.max(2,Math.round(w/3.02))
    for(const k of both){
      const side=placed(p,0,k>0?0:-d,k>0?0:pi,0)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        if(j===0)door(side,u,0,oak)
        else sash(side,u,1.78,0,1.23,1.58)
        if(h>5.4)sash(side,u,h-1.69,0,1.18,1.68)
      }
      side.box(0,h,0,w,.15,.23,iron)
    }
    if(h>5.4)stack(p,w/2-.72,h+r-.38,-d/2)
    return p
  }
  back(460.2,17.28,456.21,1.24,5.63,6.04,2.38,buff)
  back(469.15,19.57,465.03,2.11,5.76,7.31,2.61,stone)
  back(476.3,19,471.18,-3.36,4.31,6.46,2.21)
  back(486,15.74,480.34,-4.18,4.53,6.21,2.22)
  const works=back(459,-7.6,483.8,-15.22,9.38,7.53,3.63,stone)
  for(let i=-1;i<=1;i++){
    const x=i*7.71
    works.gable(x,7.52,-4.69,9.61,3.82,7.48,buff,pi/2)
    sash(works,x,8.48,0,1.52,1.28)
    for(const k of both)works.box(x+k*1.87,9.43,-4.69,5.53,.13,9.81,slate,0,-k*.797)
  }
  back(492.41,11.28,488.28,-1.68,4.09,6.53,2.32)
  back(501.4,7.34,494.46,-10.14,6.32,8.82,2.65,buff)
  back(516.06,-1.2,507.95,-18.13,7.15,6.5,2.94)
  back(524.8,-5.83,519.23,-16.47,4.75,5.69,1.86,stone)
  back(539.96,-14.62,534.52,-25.74,6.63,6.19,2.8)
  back(524.34,-53.77,539.26,-19.68,8.13,7.08,2.93,buff)
  back(482.63,-28.38,502.54,-36.67,6.22,5.82,2.09)
  for(const [[x,z],[X,Z]] of [
    [[450.8,9.15],[438.45,-38.9]],[[463.3,-17.48],[457.4,-46.6]],
    [[478.8,-23.48],[468.08,-50.99]],[[490.87,-13],[491.86,-31.67]],
    [[502,-36.6],[494.56,-61.9]],[[513.6,-16.54],[500.6,-41]],
    [[501.6,-41],[520.6,-49.2]],[[518.86,-16],[533.77,-22.3]],
    [[523,-54.03],[516.11,-68.67]],[[478,-22.9],[451.4,-14.6]]]){
    const p=frame(x,z,X,Z),w=Math.hypot(X-x,Z-z)
    p.box(0,.85,0,w,2.89,.39,buff)
    p.box(0,2.34,0,w+.09,.17,.48,stone)
    p.block(0,0,w,.39,false)
  }
  for(const [x,z,h] of [[454,-24,7.41],[461,-29,8.69],[473,-38,7.14],[484,-48,9.3],[499,-53,9.98],[510,-58,7.8],[510,-29,6.78],[488,-22,6.12],[456,4,5.27]])tree(s,x,z,h)
  // Champneys' Institute, facing Broad and returning onto Holywell.
  const a=frame(566.1,-10.22,574.31,12.1)
  a.box(0,6.53,-9.76,23.81,14.75,19.52,buff)
  a.block(0,-9.76,23.81,19.52)
  roof(a,0,13.91,-5.11,23.82,10.23,2.47)
  roof(a,0,13.91,-14.87,23.82,9.29,2.61)
  function institute(p,w,n,entry){
    for(let y of [.48,1.11,4.85,9.78,13.52,13.91])p.box(0,y,.113,w+.31,.24,.52,cream)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*w/n
      for(let i=0;i<3;i++){
        let y=[2.94,7.31,11.68][i],h=[2.01,3.39,1.88][i],v=i===1?2.64:2.01
        if(entry&&!i&&!j){
          door(p,x,.22)
          for(let k of both)p.cyl(x+k*1.21,2.25,.41,.18,.22,4.48,cream,12)
          p.box(x,4.35,.27,3.34,.34,1,cream)
          p.sign('INDIAN INSTITUTE',x,3.59,.32,2.14,.45,oak,gold)
        }else{
          sash(p,x,y,0,v,h,4)
          for(let k of [-1,0,1])p.box(x+k*v/4,y,.2,.112,h,.117,buff)
          p.box(x,y+h/2+.19,.137,v+.44,.16,.445,cream)
          if(i===1){
            p.box(x,y+.48,.22,v,.146,.213,buff)
            for(let k of both)p.box(x+k*1.52,y,.124,.204,h+.412,.45,stone)
          }
        }
      }
      for(let k of [-1,0,1])p.box(x+k*.93,13.26,.19,.22,.32,.37,stone)
    }
  }
  institute(a,23.77,6,true)
  for(let k of both)institute(placed(a,k*11.9,-9.76,k*pi/2,0),19.52,5,false)
  const turret=placed(a,-11.71,-.31,0,0)
  turret.cyl(0,7.46,0,1.46,1.46,15.69,stone,16)
  for(let y of [1.1,5,9.8,10.4,13.49,14.97,15.38,18.43])turret.cyl(0,y,0,1.69,1.66,.24,cream,16)
  for(let j=0;j<8;j++){
    const f=placed(turret,0,0,j*pi/4,0)
    for(let k of both)f.cyl(k*.55,16.91,1.33,.091,.113,2.89,cream,8)
    f.beam(-.55,17.61,1.33,0,18.21,1.33,.17,buff)
    f.beam(.55,17.61,1.33,0,18.21,1.33,.17,buff)
    f.ball(0,9.95,1.41,.29,.39,.353,stone)
    f.beam(0,10,1.7,0,9.13,1.93,.141,buff)
  }
  turret.ball(0,18.49,0,1.58,1.29,1.58,'#70796f')
  turret.cyl(0,20.06,0,.062,.32,1.21,iron,8)
  turret.ball(0,20.69,0,.153,.175,.153,gold)
  // Smith Gate before Jackson's college extension.
  b=house(574.31,12.1,577.56,18.25,8.14,6.37,3.06,buff,2,2,'',oak,'')
  dormer(b,0,6.43,1.62,.84,-1,buff)
  const oct=placed(s.level(583.32,19.39),583.32,19.39,-1.03,0)
  oct.cyl(0,4.38,0,4.77,4.77,10.26,stone,8,0,0,pi/8)
  oct.cyl(0,11.41,0,.163,4.93,3.82,slate,8,0,0,pi/8)
  oct.block(0,0,8.58,6.79)
  for(let i of [-1,0,1,2]){
    const p=placed(placed(oct,0,0,i*pi/4,0),0,4.38,0,0)
    shop(p,3.71,i===0?'T. R. HAYCROFT':'',oak,'')
    sash(p,0,4.79,0,1.77,2.03)
    sash(p,0,8.02,0,1.34,1.49)
  }
  stack(oct,1.34,12.16,-.77)
  b=house(582.77,24.24,587.71,34.36,10.71,9.13,3.61,'#b7a485',3,3,null,null,'')
  const lane=placed(b,5.64,-5.35,pi/2,0)
  for(let x of [-3.48,-1.19,1.19,3.48])for(let y of [1.75,4.77,7.59])sash(lane,x,y,0,1.31,1.85)
}
