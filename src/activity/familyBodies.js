import {axis,pi,both,row,arc,brass,patina,gold,iron,steel,tar,ash,oak,glass,
  cloth,rubber,welting} from './bullnoseMetal.js'

function shell(b,c){
  const {sides,dash,frame,body,hide,trim}=c
  const bottom=frame+.008,tail=sides.at(-1)[0],width=sides[0][1]
  b.box(0,frame+.014,(dash+tail)/2,width*1.69,.031,tail-dash,iron)
  for(let i=-14;i<=14;i++)
    b.box(i*width*.057,frame+.032,(dash+tail)/2,width*.049,.007,tail-dash,tar)
  for(const k of both){
    // The sill narrows to land on the chassis. Return the inner skin
    // around the rail and roll both ends into the rear seat frame.
    const ribs=sides.map(([z,w,h])=>{
      const d=z-.04*Math.max(0,1-w/.4)
      const edge=Math.max(0,w-.036)
      return [[k*w*.849,bottom,z,.65],[k*w*.88,bottom+.02,z],
        [k*w*.975,bottom+.5*(h-bottom),z],[k*w,h-.036,z],[k*w,h,z],
        [k*edge,h,d],[k*edge,h-.035,d],[k*edge*.86,bottom+.02,d,.42],
        [k*Math.min(width*.84,w*.849),bottom+.02,d,.5]]
    })
    b.sheet(body,ribs.map(r=>r.slice(0,6)))
    b.sheet(hide,ribs.map(r=>r.slice(5)))
    b.sheet(body,ribs.map(r=>[r[8],r[0],[0,bottom-.003,r[0][2]]]))
    b.pipe(ribs.map(r=>r[1]),.007,body)
    b.pipe(ribs.map(r=>r[4]),.012,hide)
    b.pipe(ribs.map(r=>r[3]),.0028,trim)
    if(!c.transverse)b.pipe(ribs.map(r=>[r[3][0],r[3][1]-.011,r[3][2]]),.0015,trim)
    for(const [z,w,h] of sides.slice(1,-2))
      b.turn([k*(w-.014),h+.002,z],axis.y,brass,[[0,.006],[.006,.006],[.007,0]],9)
    // Locate the mouldings and hinges on the ruled side, including
    // the difference in sill and elbow widths at each door jamb.
    function at(z,t,offset=0){
      const i=sides.findIndex(s=>s[0]>=z),a=sides[i-1],d=sides[i]
      const u=(z-a[0])/(d[0]-a[0])
      const w=a[1]+u*(d[1]-a[1]),h=a[2]+u*(d[2]-a[2])
      const x=w*(t>.5?.95+.05*t:.873+.204*t)
      return [k*(x+offset),bottom+(h-bottom)*t,z]
    }
    for(const [a,d] of c.doors){
      if(k>0&&(!c.rearZ||c.transverse&&a<0))continue
      for(const z of [a,d]){
        b.pipe(row(12,t=>at(z,t,.002)),.0031,tar)
        if(z===a)for(const t of [.216,.674]){
          for(const u of both)b.bar(at(z,t,.011),at(z+u*.041,t,.005),.008,body)
          for(const u of both)b.ball(at(z+u*.03,t,.01),.004,steel,8)
          b.bar(at(z,t-.046,.008),at(z,t+.046,.008),.0077,brass)
        }
      }
      b.pipe(row(16,t=>at(a+t*(d-a),.057,.004)),.0026,trim)
      if(c.transverse){
        const [x,y,z]=at(d-.04,1,-.014)
        b.turn([x,y,z],axis.y,iron,[[-.009,.009],[.019,.009],[.021,0]])
        b.bar([x,y+.019,z],[x,y+.019,z-.067],.007,iron)
      }else{
        b.turn(at(d-.04,.846),[k,0,0],brass,[[0,.015],[.007,.015],[.01,.008],
          [.034,.007],[.04,.012],[.044,0]])
        b.bar(at(d-.04,.846,.039),at(d-.114,.832,.04),.0054,brass)
        b.ball(at(d-.114,.832,.04),.007,gold)
      }
      const pocket=u=>{
        const z=a+.057+(d-a-.105)*u,s=Math.sin(pi*u)
        return [at(z,.146,-.058),at(z,.173,-.069-.013*s),
          at(z,.42-.045*s,-.084-.019*s),at(z,.479-.043*s,-.083-.023*s)]
      }
      b.sheet(hide,row(16,pocket))
      b.pipe(row(16,t=>pocket(t)[3]),.005,welting)
      for(const u of [0,1]){
        const edge=pocket(u)
        b.sheet(hide,[edge,edge.map(([x,y,z])=>[x+k*.05,y,z])])
        b.ball(edge.at(-1),.007,brass,8)
      }
    }
  }
}

function bench(b,c,z,h,w){
  const {hide,body}=c
  b.box(0,(c.frame+h-.113)/2,z-.015,w*1.84,h-c.frame-.11,.454,body)
  // Narrow sewn rolls at the front swell round the knee. Buttoned
  // diamonds across the back, the leather gathering toward each stud.
  const count=Math.round(w/.044)
  const front=z-.317
  b.sheet(hide,row(11,v=>row(8*count,t=>{
    const u=t*2-1,s=Math.cos(t*2*pi*count)
    return [w*u*(1-.053*(1-v)**6),h-.016*u**6+.006*s-.016*(2*v-1)**6,
      front+v*.491,.91+.085*s]
  })))
  b.sheet(hide,row(8*count,t=>{
    const x=(2*t-1)*w*.947,y=h-.016*(2*t-1)**6+.006*Math.cos(t*2*pi*count)
    return [[x,y-.016,front],[x,y-.032,front-.012],[x,y-.094,front-.01],
      [x,y-.115,front+.012],[x,y-.132,front+.114]]
  }))
  b.pipe(row(32,t=>[w*.947*(2*t-1),h-.037-.016*(2*t-1)**6,front-.012]),.004,welting,7,36)
  function seat(t,v){
    const x=2*t-1,l=t*count,r=v*4
    const a=Math.abs(Math.sin(pi*.5*(l+r))),d=Math.abs(Math.sin(pi*.5*(l-r)))
    const gather=.012*(a+d)+.015*Math.min(a,d)
    return [x*w*(1-.081*v),h-.023+v*.405,
      z+.142+.083*v-.06*x**4-gather,.62+.19*(a+d)]
  }
  b.sheet(hide,row(8*count,t=>row(32,v=>seat(t,v))))
  for(let i=1;i<count;i++)for(let j=1;j<4;j++){
    if((i+j)%2===0)b.ball(seat(i/count,j/4).slice(0,3),.01,hide,8)
  }
  b.sheet(hide,row(8*count,t=>{
    const a=seat(t,1),x=a[0],y=a[1],d=a[2]
    return [a,[x,y+.016,d+.021],[x,y+.022,z+.264],[x,y+.006,z+.296],
      [x,h-.104,z+.224],[x,h-.104,z+.153]]
  }))
  b.pipe(row(48,t=>seat(t,1)),.006,welting,8,52)
  if(c.rearZ&&z===c.seatZ){
    const back=(x,t)=>[x*w,h+.352*t,z+.244+.056*t]
    // Hand rail with the two leather loops that hold the folded rug
    // clear of the rear foot-well.
    b.bar(back(-.814,.67),back(.814,.67),.009,brass)
    for(const k of both){
      const p=back(k*.814,.67)
      b.bar(p,[p[0],p[1],p[2]-.046],.009,brass)
      b.turn([p[0],p[1],p[2]-.022],axis.z,brass,[[0,.019],[.009,.017],[.011,.009]])
    }
    b.sheet('#594835',row(48,t=>{
      const x=(t*2-1)*w*.641,q=.009*Math.sin(33*t)
      return [[x,h+.16,z+.266],[x,h+.249,z+.263],[x,h+.258,z+.286],
        [x,h+.248,z+.301],[x,h-.009,z+.311+q],[x,h-.047,z+.312+q]]
    }))
    for(const k of both){
      const x=k*w*.426
      b.sheet(welting,row(44,t=>{
        const y=h+.102+.167*Math.sin(2*pi*t)
        const a=z+.287+.043*Math.cos(2*pi*t)
        return [[x-.012,y,a],[x+.012,y,a]]
      }))
      b.box(x,h+.12,z+.332,.025,.036,.007,brass)
    }
  }
  for(const k of both){
    b.sheet(hide,row(28,v=>{
      const p=seat(k>0?1:0,v),y=p[1],a=p[2]
      return [p,[p[0]+k*.015,y,a+.049],[p[0],y,a+.102],
        [k*w*.918,y,z+.224+.072*v]]
    }))
  }
}

function locker(b,c){
  const {body,frame,trim}=c
  const start=c.sides.at(-2)[0]-.079,end=c.wheelbase/2+.363
  const w=c.track*.345,h=c.seat+.141,y=frame+.025
  const at=(t,u)=>[w*(1-.118*t)*u,h-.126*t-.036*u**6,start+t*(end-start)]
  b.sheet(body,row(8,t=>row(32,u=>at(t,2*u-1))))
  for(const k of both){
    b.sheet(body,row(8,t=>{
      const p=at(t,k)
      return [p,[p[0]*.986,y,p[2]],[0,y,p[2]]]
    }))
    b.pipe([at(0,k),at(.912,k),at(1,k*.942),at(1,0)],.005,body)
    b.pipe([at(.161,k*.918),at(.854,k*.923),at(.91,k*.878),at(.91,0)],.003,trim)
    const [x,a,z]=at(.802,k*.689)
    b.bar([x,a,z],[x,a+.027,z],.008,brass)
    b.bar([x-.038,a+.028,z],[x+.038,a+.028,z],.006,brass)
    b.bar(at(.168,k*.7),at(.168,k*.479),.006,steel)
  }
  b.sheet(body,row(32,t=>{
    const p=at(1,2*t-1)
    return [p,[p[0]*.986,y,end]]
  }))
}

function hood(b,c){
  const {rearZ,seatZ,seat,sides}=c
  const w=sides.at(-5)[1]+.04,d=rearZ||seatZ,z=sides.at(-1)[0]+.041
  const h=seat+(rearZ?.426:.373)
  function bow(t,i){
    const a=t*pi,u=Math.cos(a),v=Math.max(0,Math.sin(a))
    return [(w+i*.015)*Math.sign(u)*Math.abs(u)**.48,
      h-.074+(.108+.038*i)*v**.58,d+(z+.062*i-d)*v**.6]
  }
  for(let i=0;i<3;i++){
    b.sheet(cloth,row(60,t=>{
      const [x,y,a]=bow(t,i)
      return [[x,y,a],[x*1.012,y+.008,a+.012],[x*1.021,y-.023,a+.034],
        [x*.99,y-.088,a+.03+.012*Math.sin(36*t),.76],[x*.955,y-.117,a-.015,.48]]
    }))
    b.pipe(row(60,t=>bow(t,i)),.007,welting,8,72)
    if(i)b.sheet(cloth,row(64,t=>[bow(t,i-1),bow(t,i)]))
  }
  for(const k of both){
    const pivot=[k*(w+.035),h-.071,d-.028]
    b.bar([k*(w-.09),h-.071,d-.028],pivot,.018,brass)
    for(let i=0;i<3;i++){
      const end=[k*(w+.029),h+.007+i*.041,z-.054]
      b.bar(pivot,end,.012,ash)
      b.bar(end,bow(k<0?.89:.11,i),.01,ash)
      for(const p of [pivot,end])b.turn(p,[k,0,0],brass,[[0,.014],[.015,.015],[.018,0]],12)
    }
    b.bar([k*(w-.05),h-.083,z],[k*(w+.05),h+.096,z+.061],.018,welting)
  }
}

// The Ford hood is erected. Two pairs of irons fan out either side,
// a short peak shelters the glass. Hem the single rear light and run
// the tie straps over the front bow out to the foot of the lamps.
function top(b,c){
  const {dash,screen,rearZ}=c
  const start=dash-.191,end=rearZ+.623,y=screen+.288,w=.696
  const ribs=[start,dash+.013,.317,.897,end-.16,end]
  const bow=(x,z,h=0)=>[w*x,y+h-.086*x**6-.096*((z-.458)/1.18)**6,z]
  const rear=(x,h)=>[x,h,1.504+.157*(h-1.246)]
  b.sheet(cloth,ribs.map(z=>row(44,t=>bow(t*2-1,z))))
  for(const d of ribs){
    b.pipe(row(32,t=>bow(2*t-1,d)),.009,welting,8,44)
    b.pipe(row(32,t=>bow(2*t-1,d,-.016)),.012,ash,8,44)
  }
  for(const k of both){
    b.sheet(cloth,ribs.map(z=>[bow(k,z),bow(k,z,-.093)]))
    b.pipe(ribs.map(z=>bow(k,z,-.093)),.007,welting)
    for(let i=1;i<ribs.length;i++){
      const d=ribs[i],foot=i<3?.249:1.195
      const pivot=[k*.622,1.17,foot],elbow=[k*.651,1.501,foot*.56+d*.44]
      b.bar(pivot,elbow,.012,iron)
      b.bar(elbow,bow(k,d,-.016),.012,ash)
      if(i===1||i===3)b.bar([k*.548,1.17,foot],pivot,.014,iron)
      b.turn(elbow,[k,0,0],brass,[[0,.014],[.018,.014],[.02,0]],14)
    }
    b.bar(bow(k*.813,start),[k*.427,.686,-1.407],.007,welting)
    b.sheet(cloth,[[bow(k,end),[k*.557,1.244,1.406]],
      [[k*.66,1.883,end-.263],[k*.57,1.261,1.217]]])
    b.sheet(cloth,[[bow(k,end),[k*.557,1.244,1.406]],
      [rear(k*w,1.709),[k*.519,1.241,1.482]],
      [rear(k*w,1.52),[k*.519,1.241,1.482]]])
  }
  b.sheet(cloth,row(32,t=>{
    const x=t*2-1
    return [bow(x,end),rear(x*w,1.709)]
  }))
  b.sheet(cloth,[[rear(-w,1.52),rear(w,1.52)],[[-.519,1.241,1.482],[.519,1.241,1.482]]])
  for(const k of both){
    b.sheet(cloth,[[rear(k*w,1.709),rear(k*.241,1.709)],[rear(k*w,1.52),rear(k*.241,1.52)]])
    b.sheet(glass,[[rear(0,1.709),rear(k*.241,1.709)],[rear(0,1.52),rear(k*.241,1.52)]])
    b.bar(rear(k*.241,1.709),rear(k*.241,1.52),.014,welting)
    for(const h of [1.52,1.709])b.bar(rear(0,h),rear(k*.241,h),.014,welting)
  }
}

function dashBoard(b,c){
  const {dash,height,sides,transverse,frame,seatZ}=c
  const w=sides[0][1],h=height,z=dash
  const corner=x=>h-.041*x**8
  b.sheet(oak,row(56,t=>{
    const x=t*2-1,y=corner(x)
    return [[x*w,frame,z-.031],[x*w,y,z-.031],[x*w,y,z+.01],[x*w,frame,z+.01]]
  }))
  b.sheet(ash,row(77,t=>row(46,u=>{
    const x=u*2-1
    const stain=.75+.085*Math.sin(146*t+.7*x)+.043*Math.sin(362*t+6*x)
    return [x*w,(corner(x)-.237)+t*.237,z+.011,stain]
  })))
  b.pipe(row(48,t=>[w*(2*t-1),corner(2*t-1),z+.011]),.005,oak,9,52)
  if(transverse){
    b.box(0,h-.156,z+.067,.239,.179,.11,iron)
    b.box(0,h-.064,z+.069,.248,.013,.118,tar)
    for(const x of [-.091,-.03,.03,.091]){
      b.box(x,h-.148,z+.123,.055,.149,.006,oak)
      b.turn([x,h-.105,z+.126],axis.z,brass,[[0,.009],[.006,.009],[.008,0]],10)
    }
    b.turn([0,h-.197,z+.128],axis.z,brass,[[0,.027],[.009,.026],[.012,.014],[.013,0]])
    b.bar([0,h-.197,z+.132],[0,h-.197,z+.165],.004,steel)
    b.ring([0,h-.197,z+.176],axis.y,.012,.002,steel)
  }
  for(const k of both){
    b.slab(oak,[[k*w,frame,z-.031],[k*w,h-.042,z-.031],[k*w,h-.042,z+.01],
      [k*w,frame,z+.01]],[-k*.032,0,0])
    for(const x of [.21,.86])for(const a of [h-.054,h-.204]){
      b.turn([k*x*w,a,z+.011],axis.z,brass,[[0,.005],[.002,.006],[.004,0]],10)
      b.bar([k*x*w-.003,a,z+.014],[k*x*w+.003,a,z+.014],.0007,tar,5)
    }
    if(transverse)continue
    const X=k*w*.574
    b.box(X,h-.136,z+.013,.157,.09,.009,patina)
    b.box(X,h-.136,z+.018,.147,.08,.003,k>0?oak:iron)
    for(const j of both){
      const u=X+j*.041
      b.turn([u,h-.14,z+.019],axis.z,brass,[[0,.015],[.004,.016],[.006,.007],
        [.024,.004],[.026,.006],[.031,0]])
      if(k<0)b.ball([u,h-.14,z+.051],.012,iron)
      else b.bar([u,h-.14,z+.047],[u+.013,h-.119,z+.047],.005,patina)
    }
  }
  for(const d of [-.105,0,.105]){
    const x=w*.527+d
    b.bar([x,frame+.021,z+.109],[x,frame+.122,z+.187],.008,iron)
    b.turn([x,frame+.122,z+.187],[0,1,1],iron,[[-.005,.027],[.005,.027],[.007,0]],18)
    for(const r of [.01,.021])b.ring([x,frame+.127,z+.192],[0,1,1],r,.002,rubber,16)
  }
  // The Ford's epicyclic transmission is foot operated. It has
  // only the handbrake to the driver's right.
  for(const x of transverse?[w*.804]:[.041,-.029]){
    const base=[x,frame+.038,seatZ-.435],tip=[x,frame+.418,seatZ-.379]
    b.turn(base,axis.y,iron,[[0,.036],[.01,.036],[.017,.021],[.03,.012]])
    b.bar(base,tip,.009,steel)
    b.ball(tip,.023,iron)
  }
}

function windscreen(b,c){
  const {screen,dash,height,sides,transverse,scuttle}=c
  const w=sides[0][1],rim=transverse?iron:brass
  const point=(x,h)=>[x,h,dash+(transverse?.147*Math.min(h-height,.533*(screen-height)):.119*(h-height))]
  const levels=[height]
  if(transverse||scuttle)levels.push(height+(screen-height)*.533)
  levels.push(screen)
  for(const h of levels){
    b.bar(point(-w,h),point(w,h),.012,rim)
    b.bar(point(-w,h+.011),point(w,h+.011),.0037,steel)
  }
  for(let j=1;j<levels.length;j++)b.sheet(glass,[levels[j-1],levels[j]].map(
    a=>[point(-w,a),point(w,a)]))
  for(const k of both){
    b.bar(point(k*w,height-.064),point(k*w,levels[1]),.013,rim)
    if(levels.length===3)b.bar(point(k*w,levels[1]),point(k*w,screen),.013,rim)
    b.bar(point(k*w,height+.159),[k*(w+.049),sides[3][2],sides[3][0]],.0054,patina)
    for(const h of levels.slice(0,-1)){
      b.turn(point(k*w,h),[k,0,0],brass,[[-.01,.019],[.024,.019],[.028,.012],[.046,.009],[.047,0]])
      for(const j of both){
        const end=[k*(w+.043),h+.019*j,point(k*w,h)[2]+j*.012]
        b.bar([end[0],h,point(k*w,h)[2]],end,.004,brass)
        b.ball(end,.006,gold,8)
      }
    }
  }
  const x=w+.037,y=height-.017
  b.pipe([[x,y,dash-.064],[x,y,dash+.05],[x+.045,y-.045,dash+.138],
    [x+.052,y-.042,dash+.227]],.009,patina,10,24)
  b.turn([x,y,dash-.057],axis.z,transverse?iron:brass,[[-.186,.064],[-.121,.028],[-.061,.017],[-.038,.011],
    [0,.009]],36)
  b.turn([x,y,dash-.057],axis.z,iron,[[-.185,.061],[-.122,.026],[-.062,.014],[-.06,0]],32)
  b.ring([x,y,dash-.243],axis.z,.063,.003,gold)
  b.turn([x+.052,y-.042,dash+.226],axis.z,rubber,[[0,.011],[.016,.029],
    [.042,.046],[.066,.051],[.082,.047],[.107,.031],[.119,0]])
  b.bar([w,height,dash],[x,y,dash-.077],.008,brass)
  const mirror=[-w-.095,height+.078,dash-.034],normal=[.351,0,.938]
  b.bar([-w,height,dash],mirror,.0054,rim)
  b.turn(mirror,normal,rim,[[-.017,.012],[-.004,.052],[.005,.052],[.005,.047]])
  b.turn(mirror,normal,steel,[[.004,.049],[.004,0]])
}

function spareWheel(b,c,group,rolling){
  const {track,seatZ,frame,transverse,radius}=c
  const x=track/2,y=frame-.198+radius,z=seatZ-.241
  if(transverse){
    const origin=[x,y,z]
    b.turn(origin,axis.x,rubber,arc(25,t=>[.043*Math.cos(t),radius-.044+.044*Math.sin(t)]).concat([[.043,radius-.044]]),72)
    for(const dx of [-.019,-.001,.017])b.ring([x+dx,y,z],axis.x,radius-.003,.003,tar,72)
    for(const k of both){
      b.bar([.495,y-.121,z+.29*k],[x,y-.121,z+.29*k],.006,iron)
      b.ring([x,y-.121,z+.314*k],[0,.92,.36*k],.047,.008,welting)
    }
  }else{
    const spare=rolling.wheel.clone()
    spare.position.set(x,y,z)
    group.add(spare)
    b.turn([x,y,z],axis.x,iron,[[-.198,.057],[-.184,.049],[-.167,.026],[-.028,.024]])
    for(const k of both)b.bar([x-.146,frame,z+.177*k],[x-.058,y,z],.009,steel)
  }
  const tail=c.wheelbase/2+.391
  for(const k of both){
    const X=k*.297
    b.bar([X,frame-.02,tail],[X,frame+.103,tail],.008,iron)
    b.turn([X,frame+.086,tail],axis.z,brass,[[-.049,0],[-.036,.037],[.029,.04],[.032,.035]])
    b.turn([X,frame+.086,tail],axis.z,'#a82514',[[.031,.034],[.04,.028],[.044,0]])
    b.ring([X,frame+.086,tail+.031],axis.z,.035,.002,gold)
  }
}

export function body(b,c,group,rolling){
  shell(b,c)
  bench(b,c,c.seatZ,c.seat,c.sides[0][1]*.966)
  if(c.rearZ)bench(b,c,c.rearZ,c.seat+.05,.513)
  else locker(b,c)
  if(c.roof)top(b,c)
  else hood(b,c)
  dashBoard(b,c)
  windscreen(b,c)
  spareWheel(b,c,group,rolling)
}
